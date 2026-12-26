/**
 * Cross-Device Incremental Sync Engine (WebDAV + Sync Folder Manifest).
 *
 * Uses record timestamps, checksums and conditional WebDAV writes to sync
 * Vade lightweight payloads (annotations, flashcards, study notes, logs, book metadata)
 * incrementally without bundling gigabytes of PDF binaries.
 */

import {
  buildVadeBackupPayload,
  validateVadeBackup,
  buildLightweightSyncPackage,
  type VadeBackupPayload,
} from './backupRestore';
import { checkJsonSize, readSyncResponse } from './archiveInput';

import { mergeVadePayloadsWithConflicts, type SyncConflictStrategy, type SyncMergeSummary } from './syncMerge';
import { loadSyncTombstones, mergeTombstones, recordSyncTombstones } from './syncTombstones';
export * from './syncMerge';
export { clearSyncTombstone, loadSyncTombstones, recordSyncTombstone, recordSyncTombstones } from './syncTombstones';

const SYNC_CONFIG_STORAGE_KEY = 'vade_sync_provider_config_v1';

export type SyncProviderMode = 'none' | 'webdav';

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
  // The caller needs the session password even when it may not be persisted.
  const session: SyncProviderConfig = {
    ...config,
    endpointUrl: config.endpointUrl.trim(),
    conflictStrategy: sanitizeConflictStrategy(config.conflictStrategy),
  };
  try {
    localStorage.setItem(SYNC_CONFIG_STORAGE_KEY, JSON.stringify({
      ...session,
      password: config.rememberCredentials ? config.password : '',
    }));
  } catch {
    // Ignore storage quota issues
  }
  return session;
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
  if (parsed.username || parsed.password || parsed.search || parsed.hash) {
    throw new Error('Use a WebDAV folder URL without embedded credentials, query or fragment.');
  }
  if (parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && isLocal)) {
    throw new Error('For security, remote WebDAV sync endpoints must use HTTPS.');
  }
  return parsed.toString().replace(/\/+$/, '');
}

export interface SyncRunResult {
  ok: boolean;
  action: 'pushed' | 'pulled_and_merged' | 'up_to_date' | 'error';
  message: string;
  mergedPayload?: VadeBackupPayload;
  mergeSummary?: SyncMergeSummary;
  checksum?: string;
  syncedAt?: number;
  warning?: string;
}

// A picker choice is relative to a specific snapshot. Never reapply it blindly
// to a later revision, even if another writer changed an unrelated record.
export function pushWebDavSnapshot(
  config: SyncProviderConfig,
  payload: VadeBackupPayload,
  fetchImpl: typeof fetch = fetch
): Promise<SyncRunResult> {
  return syncWebDav(config, payload, fetchImpl, true);
}

export function runWebDavIncrementalSync(
  config: SyncProviderConfig,
  localPayload: VadeBackupPayload,
  fetchImpl: typeof fetch = fetch
): Promise<SyncRunResult> {
  return syncWebDav(config, localPayload, fetchImpl, false);
}

async function syncWebDav(
  config: SyncProviderConfig,
  localPayload: VadeBackupPayload,
  fetchImpl: typeof fetch,
  resolving: boolean
): Promise<SyncRunResult> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 60_000);
  const request = (url: string, init: RequestInit) =>
    fetchImpl(url, { ...init, redirect: 'error', credentials: 'omit', signal: controller.signal });
  try {
    const baseUrl = validateSyncEndpointUrl(config.endpointUrl);
    const headers = buildAuthHeaders(config);
    const dataUrl = `${baseUrl}/vade-sync.json`;
    const manifestUrl = `${baseUrl}/vade-sync-manifest.json`;
    const strategy = sanitizeConflictStrategy(config.conflictStrategy);

    const changed = 'WebDAV changed on another device. Run Sync Now again before resolving conflicts.';
    const jsonHeaders = { ...headers, 'Content-Type': 'application/json' };
    // The data file is authoritative. A separate manifest can lag a successful PUT.
    for (let attempt = 0; attempt < 3; attempt++) {
      const response = await request(dataUrl, { method: 'GET', headers, cache: 'no-store' });
      if (response.status === 401 || response.status === 403) {
        throw new Error('WebDAV authentication failed. Check username and app password.');
      }
      const creating = response.status === 404;
      if (!creating && response.status !== 200) {
        throw new Error(`WebDAV returned HTTP ${response.status} while checking remote sync file.`);
      }
      const text = creating ? '' : await readSyncResponse(response);
      if (resolving && (creating || computeSyncChecksum(text) !== config.lastSyncChecksum)) {
        throw new Error(changed);
      }
      const raw = creating ? undefined : JSON.parse(text.replace(/^\uFEFF/, ''));
      const remote = creating ? undefined : validateVadeBackup(raw);
      const tombstones = mergeTombstones(loadSyncTombstones(), raw?.tombstones ?? []);
      const result = !resolving && (remote || tombstones.length)
        ? mergeVadePayloadsWithConflicts(
            localPayload, remote ?? buildVadeBackupPayload({ books: [], annotations: [], cards: [], logs: [] }),
            strategy, config.lastSyncedAt, tombstones
          )
        : undefined;
      const payload = result?.merged ?? localPayload;
      // Keep any legacy remote attachments intact without uploading local binaries.
      const wire = {
        ...buildLightweightSyncPackage({
          ...payload, noteMedia: remote?.noteMedia, cardImages: remote?.cardImages,
        }, Date.now()),
        tombstones,
      };
      // Compare content at the remote timestamp so unchanged devices don't
      // continually generate new revisions and invalidate each other's ETags.
      const needsWrite = !remote ||
        JSON.stringify({ ...wire, exportedAt: remote.exportedAt }) !== JSON.stringify(raw);
      const body = needsWrite ? JSON.stringify(wire) : text;
      if (needsWrite) {
        checkJsonSize(body);
        const etag = response.headers.get('ETag');
        if (!creating && (!etag || !/^"[^"]*"$/.test(etag))) {
          throw new Error('WebDAV must expose a strong ETag to update safely. No changes uploaded.');
        }
        const put = await request(dataUrl, {
          method: 'PUT',
          headers: creating
            ? { ...jsonHeaders, 'If-None-Match': '*' }
            : { ...jsonHeaders, 'If-Match': etag! },
          body,
        });
        if (put.status === 412) {
          if (resolving) throw new Error(changed);
          continue;
        }
        if (!put.ok) throw new Error(`Could not upload sync snapshot (HTTP ${put.status}).`);
      }

      if (tombstones.length) recordSyncTombstones(tombstones);
      const manifest = buildSyncManifest(payload, body);
      let warning: string | undefined;
      try {
        let repair = needsWrite;
        if (!needsWrite) {
          const current = await request(manifestUrl, { method: 'GET', headers, cache: 'no-store' });
          repair = !current.ok || (await readSyncResponse(current, 64 * 1024)
            .then((json) => JSON.parse(json)).catch(() => null))?.checksum !== manifest.checksum;
        }
        if (repair) {
          const put = await request(manifestUrl, {
            method: 'PUT', headers: jsonHeaders, body: JSON.stringify(manifest),
          });
          if (!put.ok) throw new Error(`HTTP ${put.status}`);
        }
      } catch {
        warning = 'Workspace synced, but its WebDAV manifest could not be updated. Run Sync Now to retry.';
      }
      const summary = result?.summary;
      const apply = summary && (summary.addedCount || summary.updatedCount ||
        summary.deletedCount || summary.conflictCount ||
        JSON.stringify(payload.noteMediaMeta) !== JSON.stringify(localPayload.noteMediaMeta) ||
        JSON.stringify(payload.speechCustomRules) !== JSON.stringify(localPayload.speechCustomRules));
      const action = apply ? 'pulled_and_merged' : needsWrite ? 'pushed' : 'up_to_date';
      return {
        ok: true, action, warning,
        message: action === 'up_to_date' ? 'Workspace is already in sync with remote folder.'
          : `Synced ${payload.studyNotes?.length ?? 0} notes, ${payload.cards.length} cards and ${payload.annotations.length} highlights.`,
        mergedPayload: apply ? payload : undefined,
        mergeSummary: summary,
        checksum: manifest.checksum,
        syncedAt: manifest.updatedAt,
      };
    }
    throw new Error('WebDAV changed repeatedly during sync. Please retry.');
  } catch (err) {
    return {
      ok: false,
      action: 'error',
      message: controller.signal.aborted ? 'WebDAV timed out. Run Sync Now to reconcile changes.'
        : err instanceof Error ? err.message : 'Incremental sync failed.',
    };
  } finally {
    clearTimeout(timeout);
  }
}
