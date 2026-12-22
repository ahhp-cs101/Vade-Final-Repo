/**
 * Cross-Device Incremental Sync Engine (WebDAV + Sync Folder Manifest).
 *
 * Uses deterministic updatedAt timestamps + SHA-style FNV-1a checksums to sync
 * Vade lightweight payloads (annotations, flashcards, study notes, logs, book metadata)
 * incrementally without bundling gigabytes of PDF binaries.
 */

import {
  buildVadeBackupPayload,
  mergeVadeBackup,
  parseAndValidateVadeBackup,
  serializeLightweightSyncPackage,
  type VadeBackupPayload,
} from './backupRestore';

const SYNC_CONFIG_STORAGE_KEY = 'vade_sync_provider_config_v1';

export type SyncProviderMode = 'none' | 'webdav';
export type SyncConflictStrategy = 'prefer_newest' | 'prefer_local' | 'prefer_remote';
export type SyncEntityType =
  | 'book'
  | 'annotation'
  | 'card'
  | 'log'
  | 'notebook'
  | 'folder'
  | 'note';

export interface SyncConflictItem {
  entityType: SyncEntityType;
  id: string;
  label: string;
  localUpdatedAt: number;
  remoteUpdatedAt: number;
  resolution: 'local' | 'remote';
}

export interface SyncMergeSummary {
  addedCount: number;
  updatedCount: number;
  unchangedCount: number;
  conflictCount: number;
  conflicts: SyncConflictItem[];
}

export interface SyncProviderConfig {
  mode: SyncProviderMode;
  endpointUrl: string;
  username: string;
  /** Stored only locally on the user's device when explicitly opted in */
  password: string;
  rememberCredentials: boolean;
  conflictStrategy?: SyncConflictStrategy;
  lastSyncedAt?: number;
  lastSyncChecksum?: string;
  lastSyncError?: string;
}

export interface SyncManifest {
  version: 1;
  deviceId: string;
  updatedAt: number;
  checksum: string;
  counts: {
    books: number;
    annotations: number;
    cards: number;
    logs: number;
    studyNotes: number;
  };
}

export const DEFAULT_SYNC_CONFIG: SyncProviderConfig = {
  mode: 'none',
  endpointUrl: '',
  username: '',
  password: '',
  rememberCredentials: false,
  conflictStrategy: 'prefer_newest',
};

function sanitizeConflictStrategy(raw: unknown): SyncConflictStrategy {
  if (raw === 'prefer_local' || raw === 'prefer_remote') return raw;
  return 'prefer_newest';
}

export function loadSyncProviderConfig(): SyncProviderConfig {
  try {
    const raw = localStorage.getItem(SYNC_CONFIG_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SYNC_CONFIG };
    const parsed = JSON.parse(raw) as Partial<SyncProviderConfig>;
    return {
      mode: parsed.mode === 'webdav' ? 'webdav' : 'none',
      endpointUrl: typeof parsed.endpointUrl === 'string' ? parsed.endpointUrl.trim() : '',
      username: typeof parsed.username === 'string' ? parsed.username : '',
      password:
        parsed.rememberCredentials && typeof parsed.password === 'string'
          ? parsed.password
          : '',
      rememberCredentials: Boolean(parsed.rememberCredentials),
      conflictStrategy: sanitizeConflictStrategy(parsed.conflictStrategy),
      lastSyncedAt: typeof parsed.lastSyncedAt === 'number' ? parsed.lastSyncedAt : undefined,
      lastSyncChecksum:
        typeof parsed.lastSyncChecksum === 'string' ? parsed.lastSyncChecksum : undefined,
      lastSyncError: typeof parsed.lastSyncError === 'string' ? parsed.lastSyncError : undefined,
    };
  } catch {
    return { ...DEFAULT_SYNC_CONFIG };
  }
}

export function saveSyncProviderConfig(config: SyncProviderConfig): SyncProviderConfig {
  const sanitized: SyncProviderConfig = {
    ...config,
    endpointUrl: config.endpointUrl.trim(),
    password: config.rememberCredentials ? config.password : '',
    conflictStrategy: sanitizeConflictStrategy(config.conflictStrategy),
  };
  try {
    localStorage.setItem(SYNC_CONFIG_STORAGE_KEY, JSON.stringify(sanitized));
  } catch {
    // Ignore storage quota issues
  }
  return sanitized;
}

function getOrCreateDeviceId(): string {
  const key = 'vade_sync_device_id';
  try {
    const existing = localStorage.getItem(key);
    if (existing) return existing;
    const created = `dev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem(key, created);
    return created;
  } catch {
    return 'dev_local';
  }
}

/**
 * Computes a fast deterministic 64-bit hex digest (dual FNV-1a) for sync diffing.
 */
export function computeSyncChecksum(payloadText: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b1;
  for (let i = 0; i < payloadText.length; i++) {
    const c = payloadText.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c ^ (i & 0xff);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

export function buildSyncManifest(payload: VadeBackupPayload, serializedJson: string): SyncManifest {
  return {
    version: 1,
    deviceId: getOrCreateDeviceId(),
    updatedAt: Date.now(),
    checksum: computeSyncChecksum(serializedJson),
    counts: {
      books: payload.books.length,
      annotations: payload.annotations.length,
      cards: payload.cards.length,
      logs: payload.logs.length,
      studyNotes: payload.studyNotes?.length ?? 0,
    },
  };
}

function buildAuthHeaders(config: SyncProviderConfig): HeadersInit {
  const headers: Record<string, string> = {};
  if (config.username.trim() || config.password) {
    const raw = `${config.username}:${config.password}`;
    const encoded =
      typeof btoa === 'function'
        ? btoa(unescape(encodeURIComponent(raw)))
        : Buffer.from(raw, 'utf8').toString('base64');
    headers.Authorization = `Basic ${encoded}`;
  }
  return headers;
}

function validateSyncEndpointUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    throw new Error('Enter a valid HTTPS WebDAV URL (for example, your Nextcloud or Syncthing folder URL).');
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error('Sync endpoint must be a valid URL starting with https:// or http://localhost.');
  }
  const isLocal = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
  if (parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && isLocal)) {
    throw new Error('For security, remote WebDAV sync endpoints must use HTTPS.');
  }
  return parsed.toString().replace(/\/+$/, '');
}

function stableEntitySignature(item: unknown): string {
  try {
    if (!item || typeof item !== 'object') return String(item);
    const obj = item as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(obj).sort()) {
      // Ignore device-local SAF handles and volatile sync counters during content diffing
      if (key === 'nativeSafUri' || key === 'nativeSafWritable' || key === 'unsavedAnnotationCount') {
        continue;
      }
      sorted[key] = obj[key];
    }
    return JSON.stringify(sorted);
  } catch {
    return '';
  }
}

function mergeEntityCollection<T extends { id: string }>(opts: {
  entityType: SyncEntityType;
  localItems: ReadonlyArray<T>;
  remoteItems: ReadonlyArray<T>;
  getTimestamp: (item: T) => number;
  getLabel: (item: T) => string;
  strategy: SyncConflictStrategy;
  lastSyncedAt?: number;
  preserveLocalFields?: (localItem: T, winner: T) => T;
  summary: SyncMergeSummary;
}): T[] {
  const {
    entityType,
    localItems,
    remoteItems,
    getTimestamp,
    getLabel,
    strategy,
    lastSyncedAt,
    preserveLocalFields,
    summary,
  } = opts;
  const map = new Map<string, T>(localItems.map((item) => [item.id, item]));

  for (const remoteItem of remoteItems) {
    const localItem = map.get(remoteItem.id);
    if (!localItem) {
      map.set(remoteItem.id, remoteItem);
      summary.addedCount += 1;
      continue;
    }

    const localSig = stableEntitySignature(localItem);
    const remoteSig = stableEntitySignature(remoteItem);
    if (localSig === remoteSig) {
      summary.unchangedCount += 1;
      continue;
    }

    const localTs = getTimestamp(localItem);
    const remoteTs = getTimestamp(remoteItem);

    // Pick winner deterministically based on configured strategy + per-item timestamp
    let winnerSide: 'local' | 'remote';
    if (strategy === 'prefer_local') {
      winnerSide = 'local';
    } else if (strategy === 'prefer_remote') {
      winnerSide = 'remote';
    } else {
      winnerSide = remoteTs >= localTs ? 'remote' : 'local';
    }

    const bothModifiedSinceSync =
      typeof lastSyncedAt === 'number' &&
      lastSyncedAt > 0 &&
      localTs > lastSyncedAt &&
      remoteTs > lastSyncedAt;
    const isAmbiguousTie = localTs === remoteTs;

    if (bothModifiedSinceSync || isAmbiguousTie) {
      summary.conflicts.push({
        entityType,
        id: remoteItem.id,
        label: getLabel(winnerSide === 'remote' ? remoteItem : localItem),
        localUpdatedAt: localTs,
        remoteUpdatedAt: remoteTs,
        resolution: winnerSide,
      });
    }

    const chosen = winnerSide === 'remote' ? remoteItem : localItem;
    map.set(remoteItem.id, preserveLocalFields ? preserveLocalFields(localItem, chosen) : chosen);
    if (winnerSide === 'remote') {
      summary.updatedCount += 1;
    } else {
      summary.unchangedCount += 1;
    }
  }

  return Array.from(map.values());
}

/**
 * Performs a deterministic, per-entity sync merge across notes, folders, notebooks,
 * highlights/annotations, flashcards, reading logs, and textbook metadata without
 * overwriting non-conflicting edits from either device.
 */
export function mergeVadePayloadsWithConflicts(
  local: VadeBackupPayload,
  remote: VadeBackupPayload,
  strategy: SyncConflictStrategy = 'prefer_newest',
  lastSyncedAt?: number
): { merged: VadeBackupPayload; summary: SyncMergeSummary } {
  const summary: SyncMergeSummary = {
    addedCount: 0,
    updatedCount: 0,
    unchangedCount: 0,
    conflictCount: 0,
    conflicts: [],
  };

  // Start from mergeVadeBackup to inherit speech rules, cardImages, noteMedia, and unsaved count reconciliation
  const baseMerged = mergeVadeBackup(local, remote, 'merge');

  const books = mergeEntityCollection({
    entityType: 'book',
    localItems: local.books,
    remoteItems: remote.books,
    getTimestamp: (b) => b.lastOpenedAt ?? b.addedAt ?? 0,
    getLabel: (b) => b.title || b.fileName || b.id,
    strategy,
    lastSyncedAt,
    preserveLocalFields: (localBook, winner) =>
      localBook.nativeSafUri
        ? {
            ...winner,
            nativeSafUri: localBook.nativeSafUri,
            nativeSafWritable: localBook.nativeSafWritable,
          }
        : winner,
    summary,
  });

  const annotations = mergeEntityCollection({
    entityType: 'annotation',
    localItems: local.annotations,
    remoteItems: remote.annotations,
    getTimestamp: (a) => a.updatedAt ?? a.createdAt ?? 0,
    getLabel: (a) => (a.noteText || a.selectedText || `Page ${a.pageNumber}`).slice(0, 60),
    strategy,
    lastSyncedAt,
    summary,
  });

  const cards = mergeEntityCollection({
    entityType: 'card',
    localItems: local.cards,
    remoteItems: remote.cards,
    getTimestamp: (c) => c.lastReviewedAt ?? c.createdAt ?? 0,
    getLabel: (c) => (c.front || c.id).slice(0, 60),
    strategy,
    lastSyncedAt,
    summary,
  });

  const logs = mergeEntityCollection({
    entityType: 'log',
    localItems: local.logs,
    remoteItems: remote.logs,
    getTimestamp: (l) => l.completedAt ?? 0,
    getLabel: (l) => `${l.topicTitle || l.bookTitle} (${l.pageRange})`,
    strategy,
    lastSyncedAt,
    summary,
  });

  const studyNotebooks = mergeEntityCollection({
    entityType: 'notebook',
    localItems: local.studyNotebooks ?? [],
    remoteItems: remote.studyNotebooks ?? [],
    getTimestamp: (nb) => nb.updatedAt ?? nb.createdAt ?? 0,
    getLabel: (nb) => nb.name || nb.id,
    strategy,
    lastSyncedAt,
    summary,
  });

  const studyNoteFolders = mergeEntityCollection({
    entityType: 'folder',
    localItems: local.studyNoteFolders ?? [],
    remoteItems: remote.studyNoteFolders ?? [],
    getTimestamp: (f) => f.updatedAt ?? f.createdAt ?? 0,
    getLabel: (f) => f.name || f.id,
    strategy,
    lastSyncedAt,
    summary,
  });

  const studyNotes = mergeEntityCollection({
    entityType: 'note',
    localItems: local.studyNotes ?? [],
    remoteItems: remote.studyNotes ?? [],
    getTimestamp: (n) => n.updatedAt ?? n.createdAt ?? 0,
    getLabel: (n) => n.title || n.id,
    strategy,
    lastSyncedAt,
    summary,
  });

  summary.conflictCount = summary.conflicts.length;

  const merged = buildVadeBackupPayload({
    ...baseMerged,
    books,
    annotations,
    cards,
    logs,
    ...(studyNotebooks.length > 0 ? { studyNotebooks } : {}),
    ...(studyNoteFolders.length > 0 ? { studyNoteFolders } : {}),
    ...(studyNotes.length > 0 ? { studyNotes } : {}),
  });

  return { merged, summary };
}

export interface SyncRunResult {
  ok: boolean;
  action: 'pushed' | 'pulled_and_merged' | 'up_to_date' | 'error';
  message: string;
  mergedPayload?: VadeBackupPayload;
  mergeSummary?: SyncMergeSummary;
  checksum?: string;
  syncedAt?: number;
}

/**
 * Performs an incremental pull -> checksum compare -> per-entity timestamp merge -> push cycle
 * against a user-configured WebDAV endpoint (`vade-sync.json` + `vade-sync-manifest.json`).
 */
export async function runWebDavIncrementalSync(
  config: SyncProviderConfig,
  localPayload: VadeBackupPayload,
  fetchImpl: typeof fetch = fetch
): Promise<SyncRunResult> {
  try {
    const baseUrl = validateSyncEndpointUrl(config.endpointUrl);
    const headers = buildAuthHeaders(config);
    const dataUrl = `${baseUrl}/vade-sync.json`;
    const manifestUrl = `${baseUrl}/vade-sync-manifest.json`;
    const strategy = sanitizeConflictStrategy(config.conflictStrategy);

    const localJson = serializeLightweightSyncPackage(localPayload);
    const localChecksum = computeSyncChecksum(localJson);

    let remoteManifest: SyncManifest | null = null;
    try {
      const mRes = await fetchImpl(manifestUrl, { method: 'GET', headers });
      if (mRes.ok) {
        remoteManifest = (await mRes.json()) as SyncManifest;
      }
    } catch {
      // Proceed to direct payload check if manifest does not exist yet
    }

    if (remoteManifest && remoteManifest.checksum === localChecksum) {
      return {
        ok: true,
        action: 'up_to_date',
        message: 'Workspace is already in sync with remote folder.',
        checksum: localChecksum,
        syncedAt: Date.now(),
      };
    }

    let finalPayload: VadeBackupPayload = localPayload;
    let mergeSummary: SyncMergeSummary | undefined;
    let mergedFromRemote = false;

    const getRes = await fetchImpl(dataUrl, { method: 'GET', headers });
    if (getRes.ok) {
      const remoteText = await getRes.text();
      if (remoteText.trim().length > 0) {
        const remotePayload = parseAndValidateVadeBackup(remoteText);
        const mergeResult = mergeVadePayloadsWithConflicts(
          localPayload,
          remotePayload,
          strategy,
          config.lastSyncedAt
        );
        finalPayload = mergeResult.merged;
        mergeSummary = mergeResult.summary;
        mergedFromRemote = true;
      }
    } else if (getRes.status === 401 || getRes.status === 403) {
      return {
        ok: false,
        action: 'error',
        message: 'WebDAV authentication failed. Check username and app password.',
      };
    } else if (getRes.status !== 404) {
      return {
        ok: false,
        action: 'error',
        message: `WebDAV returned HTTP ${getRes.status} while checking remote sync file.`,
      };
    }

    const outgoingJson = serializeLightweightSyncPackage(finalPayload);
    const outgoingManifest = buildSyncManifest(finalPayload, outgoingJson);

    const putDataRes = await fetchImpl(dataUrl, {
      method: 'PUT',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: outgoingJson,
    });
    if (!putDataRes.ok) {
      return {
        ok: false,
        action: 'error',
        message: `Could not upload sync snapshot (HTTP ${putDataRes.status}).`,
      };
    }

    await fetchImpl(manifestUrl, {
      method: 'PUT',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify(outgoingManifest),
    }).catch(() => undefined);

    const conflictNote =
      mergeSummary && mergeSummary.conflictCount > 0
        ? ` · resolved ${mergeSummary.conflictCount} conflict${mergeSummary.conflictCount === 1 ? '' : 's'} (${strategy.replace('prefer_', '')})`
        : '';

    return {
      ok: true,
      action: mergedFromRemote ? 'pulled_and_merged' : 'pushed',
      message: mergedFromRemote
        ? `Synced & merged (${finalPayload.studyNotes?.length ?? 0} notes, ${finalPayload.cards.length} cards, ${finalPayload.annotations.length} highlights${conflictNote}).`
        : `Uploaded initial sync snapshot (${finalPayload.studyNotes?.length ?? 0} notes, ${finalPayload.cards.length} cards).`,
      mergedPayload: mergedFromRemote ? finalPayload : undefined,
      mergeSummary,
      checksum: outgoingManifest.checksum,
      syncedAt: outgoingManifest.updatedAt,
    };
  } catch (err) {
    return {
      ok: false,
      action: 'error',
      message: err instanceof Error ? err.message : 'Incremental sync failed.',
    };
  }
}
