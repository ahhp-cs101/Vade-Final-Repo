/**
 * Client-side Paragraph Audio Memory & Studio Neural TTS client for Vade.
 *
 * Calls the server-side `/api/tts` proxy (Gemini TTS) and caches synthesized WAV clips
 * locally in IndexedDB with LRU eviction so revisited textbook paragraphs play back
 * instantaneously offline and without redundant synthesis calls.
 */

import type { NeuralTtsVoice } from './speechPreferences';

const DB_NAME = 'vade_neural_tts_cache_v1';
const DB_VERSION = 1;
const STORE_NAME = 'clips';
const MAX_CACHE_ENTRIES = 120;
const MAX_CACHE_BYTES = 48 * 1024 * 1024; // ~48 MB cap for WAV paragraph audio memory

interface CachedNeuralAudioRecord {
  key: string;
  voice: NeuralTtsVoice;
  isHeading: boolean;
  mimeType: string;
  bytes: Uint8Array;
  sizeBytes: number;
  lastUsedAt: number;
}

export interface NeuralAudioCacheStats {
  count: number;
  totalBytes: number;
}

export interface NeuralTtsClipResult {
  blob: Blob;
  fromCache: boolean;
  mimeType: string;
}

const memoryClipCache = new Map<string, { blob: Blob; mimeType: string; lastUsedAt: number }>();
const inflightRequests = new Map<string, Promise<NeuralTtsClipResult>>();

let serverAvailabilityCache: { checkedAt: number; configured: boolean } | null = null;

/**
 * Deterministic 64-bit FNV-1a double-hash key so cached audio stays compact and collision-free.
 */
export function buildNeuralTtsCacheKey(params: {
  text: string;
  voice: NeuralTtsVoice;
  isHeading?: boolean;
}): string {
  const normalized = params.text.replace(/\s+/g, ' ').trim();
  const payload = `${params.voice}|${params.isHeading ? 'H' : 'P'}|${normalized}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < payload.length; i++) {
    const code = payload.charCodeAt(i);
    h1 ^= code;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= code + ((i + 1) & 0xff);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `tts_${params.voice}_${params.isHeading ? 'h' : 'b'}_${(h1 >>> 0).toString(36)}_${(h2 >>> 0).toString(36)}_${normalized.length}`;
}

export function decodeBase64ToBytes(base64: string): Uint8Array {
  const clean = base64.replace(/\s+/g, '');
  if (typeof atob === 'function') {
    const binary = atob(clean);
    const out = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      out[i] = binary.charCodeAt(i);
    }
    return out;
  }
  if (typeof Buffer !== 'undefined') {
    return new Uint8Array(Buffer.from(clean, 'base64'));
  }
  throw new Error('Base64 decoding is unavailable in this environment.');
}

function openAudioMemoryDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'key' });
          store.createIndex('lastUsedAt', 'lastUsedAt', { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function readClipFromIndexedDb(key: string): Promise<CachedNeuralAudioRecord | null> {
  const db = await openAudioMemoryDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const getReq = store.get(key);
      getReq.onsuccess = () => {
        const record = getReq.result as CachedNeuralAudioRecord | undefined;
        if (record && record.bytes instanceof Uint8Array) {
          record.lastUsedAt = Date.now();
          try {
            store.put(record);
          } catch {
            // Ignore timestamp update failure
          }
          resolve(record);
        } else {
          resolve(null);
        }
      };
      getReq.onerror = () => resolve(null);
      tx.oncomplete = () => db.close();
      tx.onabort = () => db.close();
    } catch {
      try {
        db.close();
      } catch {
        // Ignore
      }
      resolve(null);
    }
  });
}

async function writeClipToIndexedDb(record: CachedNeuralAudioRecord): Promise<void> {
  const db = await openAudioMemoryDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(record);

      // Enforce LRU count & byte limits
      const allReq = store.getAll();
      allReq.onsuccess = () => {
        const items = (allReq.result as CachedNeuralAudioRecord[] | undefined) ?? [];
        if (items.length <= MAX_CACHE_ENTRIES) {
          let totalBytes = 0;
          for (const item of items) totalBytes += item.sizeBytes || 0;
          if (totalBytes <= MAX_CACHE_BYTES) return;
        }
        items.sort((a, b) => (a.lastUsedAt || 0) - (b.lastUsedAt || 0));
        let remainingCount = items.length;
        let remainingBytes = items.reduce((sum, item) => sum + (item.sizeBytes || 0), 0);
        for (const candidate of items) {
          if (remainingCount <= MAX_CACHE_ENTRIES && remainingBytes <= MAX_CACHE_BYTES) {
            break;
          }
          if (candidate.key === record.key) continue;
          store.delete(candidate.key);
          remainingCount -= 1;
          remainingBytes -= candidate.sizeBytes || 0;
        }
      };

      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
      tx.onabort = () => {
        db.close();
        resolve();
      };
    } catch {
      try {
        db.close();
      } catch {
        // Ignore
      }
      resolve();
    }
  });
}

function setMemoryClip(key: string, blob: Blob, mimeType: string): void {
  if (memoryClipCache.has(key)) {
    memoryClipCache.delete(key);
  }
  memoryClipCache.set(key, { blob, mimeType, lastUsedAt: Date.now() });
  while (memoryClipCache.size > 40) {
    const oldest = memoryClipCache.keys().next().value;
    if (!oldest) break;
    memoryClipCache.delete(oldest);
  }
}

/**
 * Checks whether the backend `/api/tts` route is configured with a server API key.
 */
export async function checkNeuralTtsServerConfigured(forceRefresh = false): Promise<boolean> {
  if (
    !forceRefresh &&
    serverAvailabilityCache &&
    Date.now() - serverAvailabilityCache.checkedAt < 60_000
  ) {
    return serverAvailabilityCache.configured;
  }
  if (typeof fetch !== 'function') return false;
  try {
    const res = await fetch('/api/health', { method: 'GET' });
    if (!res.ok) return false;
    const data = (await res.json()) as { neuralTtsConfigured?: boolean };
    const configured = data?.neuralTtsConfigured === true;
    serverAvailabilityCache = { checkedAt: Date.now(), configured };
    return configured;
  } catch {
    return false;
  }
}

/**
 * Fetches or loads a studio neural WAV clip for a textbook chunk, persisting it in
 * IndexedDB ("Audio Memory") for instant offline replay on future visits.
 */
export async function fetchOrLoadNeuralTtsWav(params: {
  text: string;
  voice: NeuralTtsVoice;
  isHeading?: boolean;
  signal?: AbortSignal;
}): Promise<NeuralTtsClipResult> {
  const cleanText = params.text.replace(/\s+/g, ' ').trim();
  if (!cleanText) {
    throw new Error('Cannot synthesize empty speech chunk.');
  }

  const key = buildNeuralTtsCacheKey({
    text: cleanText,
    voice: params.voice,
    isHeading: params.isHeading,
  });

  // 1. Hot in-memory check
  const memHit = memoryClipCache.get(key);
  if (memHit) {
    setMemoryClip(key, memHit.blob, memHit.mimeType);
    return {
      blob: memHit.blob,
      fromCache: true,
      mimeType: memHit.mimeType,
    };
  }

  // 2. Persistent IndexedDB Audio Memory check
  const idbHit = await readClipFromIndexedDb(key);
  if (idbHit) {
    const mimeType = idbHit.mimeType || 'audio/wav';
    const copy = new Uint8Array(idbHit.bytes.byteLength);
    copy.set(idbHit.bytes);
    const blob = new Blob([copy.buffer], { type: mimeType });
    setMemoryClip(key, blob, mimeType);
    return {
      blob,
      fromCache: true,
      mimeType,
    };
  }

  // 3. Coalesce concurrent identical synthesis calls
  const existingInflight = inflightRequests.get(key);
  if (existingInflight) {
    return existingInflight;
  }

  const requestPromise = (async (): Promise<NeuralTtsClipResult> => {
    if (typeof fetch !== 'function') {
      throw new Error('Network fetch is unavailable for neural speech.');
    }

    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: cleanText,
        voice: params.voice,
        isHeading: params.isHeading === true,
      }),
      signal: params.signal,
    });

    if (!res.ok) {
      let errMsg = `Neural TTS request failed (${res.status})`;
      try {
        const errBody = (await res.json()) as { error?: string };
        if (errBody?.error) errMsg = errBody.error;
      } catch {
        // Keep status message
      }
      throw new Error(errMsg);
    }

    const payload = (await res.json()) as {
      audioBase64?: string;
      mimeType?: string;
    };
    if (!payload?.audioBase64) {
      throw new Error('Neural TTS returned empty audio.');
    }

    const mimeType = payload.mimeType || 'audio/wav';
    const bytes = decodeBase64ToBytes(payload.audioBase64);
    const bufferCopy = new Uint8Array(bytes.byteLength);
    bufferCopy.set(bytes);
    const blob = new Blob([bufferCopy.buffer], { type: mimeType });

    setMemoryClip(key, blob, mimeType);
    await writeClipToIndexedDb({
      key,
      voice: params.voice,
      isHeading: params.isHeading === true,
      mimeType,
      bytes: bufferCopy,
      sizeBytes: bufferCopy.byteLength,
      lastUsedAt: Date.now(),
    });

    return {
      blob,
      fromCache: false,
      mimeType,
    };
  })();

  inflightRequests.set(key, requestPromise);
  try {
    return await requestPromise;
  } finally {
    inflightRequests.delete(key);
  }
}

/**
 * Quietly warms Audio Memory for an upcoming paragraph/sentence chunk without throwing.
 */
export function prefetchNeuralTtsClip(params: {
  text: string;
  voice: NeuralTtsVoice;
  isHeading?: boolean;
}): void {
  const cleanText = params.text.replace(/\s+/g, ' ').trim();
  if (!cleanText) return;
  void fetchOrLoadNeuralTtsWav({
    text: cleanText,
    voice: params.voice,
    isHeading: params.isHeading,
  }).catch(() => {
    // Silent best-effort lookahead prefetch
  });
}

export async function getNeuralAudioCacheStats(): Promise<NeuralAudioCacheStats> {
  const db = await openAudioMemoryDb();
  if (!db) {
    let memBytes = 0;
    for (const entry of memoryClipCache.values()) {
      memBytes += entry.blob.size;
    }
    return { count: memoryClipCache.size, totalBytes: memBytes };
  }
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const items = (req.result as CachedNeuralAudioRecord[] | undefined) ?? [];
        const totalBytes = items.reduce((sum, item) => sum + (item.sizeBytes || 0), 0);
        resolve({ count: items.length, totalBytes });
      };
      req.onerror = () => resolve({ count: 0, totalBytes: 0 });
      tx.oncomplete = () => db.close();
      tx.onabort = () => db.close();
    } catch {
      try {
        db.close();
      } catch {
        // Ignore
      }
      resolve({ count: 0, totalBytes: 0 });
    }
  });
}

export async function clearNeuralAudioCache(): Promise<void> {
  memoryClipCache.clear();
  const db = await openAudioMemoryDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
      tx.onabort = () => {
        db.close();
        resolve();
      };
    } catch {
      try {
        db.close();
      } catch {
        // Ignore
      }
      resolve();
    }
  });
}
