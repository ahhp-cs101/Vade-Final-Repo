import type {
  PdfAnnotation,
  ReadingSessionLog,
  StudyCard,
  StudyNote,
  StudyNoteFolder,
  StudyNotebook,
  StudyNoteMediaMeta,
  TextbookMeta,
} from '../types/vade';
import {
  mergeVadeBackup,
  parseAndValidateVadeBackupInput,
  streamSerializeVadeBackupToGzipSink,
  type RestoreMode,
  type VadeBackupPayload,
  type VadeWorkspaceSnapshot,
} from './backupRestore';
import {
  isNativeAndroid,
  openNativeChunkedWriteSession,
  pickBackupBytesViaNativeSaf,
  writeBackupFileToNativeSafFolder,
} from './nativeSafBridge';
import { blobToDataUrl } from './cardImageCodec';
import { loadSpeechPreferences } from './speechPreferences';
import { getAllCardImageBlobs, getAllNoteMediaBlobs } from './vadeStorage';

export type SyncProviderKind = 'none' | 'webdav' | 'folder';

export interface SyncDirectoryHandle {
  name: string;
  getFileHandle: (
    name: string,
    options?: { create?: boolean }
  ) => Promise<{
    getFile?: () => Promise<File>;
    createWritable: () => Promise<{
      write: (data: string | Uint8Array | Blob) => Promise<void>;
      close: () => Promise<void>;
    }>;
  }>;
}

export interface CrossDeviceSyncConfig {
  provider: SyncProviderKind;
  webdavUrl: string;
  webdavFolder: string;
  webdavUsername: string;
  webdavPassword: string;
  rememberCredentials: boolean;
  folderName: string | null;
  lastSyncedAt: number | null;
  lastSyncedHash: string | null;
  lastSyncDirection?: 'push' | 'pull' | 'merge' | 'in_sync';
  lastError?: string;
}

export const SYNC_MANIFEST_FILENAME = 'vade-sync-manifest.json';
export const SYNC_SNAPSHOT_FILENAME = 'vade-sync-snapshot.vade.json.gz';
export const SYNC_SNAPSHOT_JSON_FALLBACK = 'vade-sync-snapshot.json';

const SYNC_CONFIG_STORAGE_KEY = 'vade_sync_config_v1';
const SYNC_DEVICE_ID_KEY = 'vade_sync_device_id_v1';

export interface SyncManifest {
  app: 'vade';
  schemaVersion: 1;
  deviceId: string;
  updatedAt: number;
  snapshotHash: string;
  counts: {
    books: number;
    annotations: number;
    cards: number;
    notes: number;
    logs: number;
  };
}

export type SyncResolutionAction = 'in_sync' | 'push_local' | 'pull_remote' | 'merge_both';

export const DEFAULT_SYNC_CONFIG: CrossDeviceSyncConfig = {
  provider: 'none',
  webdavUrl: '',
  webdavFolder: 'VadeSync',
  webdavUsername: '',
  webdavPassword: '',
  rememberCredentials: false,
  folderName: null,
  lastSyncedAt: null,
  lastSyncedHash: null,
};

export function getOrCreateSyncDeviceId(): string {
  try {
    const existing = localStorage.getItem(SYNC_DEVICE_ID_KEY);
    if (existing && existing.trim()) return existing.trim();
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `vade-dev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem(SYNC_DEVICE_ID_KEY, generated);
    return generated;
  } catch {
    return 'vade-browser-device';
  }
}

export function loadCrossDeviceSyncConfig(): CrossDeviceSyncConfig {
  try {
    const raw = localStorage.getItem(SYNC_CONFIG_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SYNC_CONFIG };
    const parsed = JSON.parse(raw) as Partial<CrossDeviceSyncConfig>;
    return {
      ...DEFAULT_SYNC_CONFIG,
      ...parsed,
      provider:
        parsed.provider === 'webdav' || parsed.provider === 'folder' ? parsed.provider : 'none',
      rememberCredentials: Boolean(parsed.rememberCredentials),
      webdavPassword:
        parsed.rememberCredentials && typeof parsed.webdavPassword === 'string'
          ? parsed.webdavPassword
          : '',
    };
  } catch {
    return { ...DEFAULT_SYNC_CONFIG };
  }
}

export function saveCrossDeviceSyncConfig(config: CrossDeviceSyncConfig): void {
  try {
    const toPersist: CrossDeviceSyncConfig = {
      ...config,
      webdavPassword: config.rememberCredentials ? config.webdavPassword : '',
    };
    localStorage.setItem(SYNC_CONFIG_STORAGE_KEY, JSON.stringify(toPersist));
  } catch {
    // Ignore storage quota / private-browsing failures
  }
}

export function buildWebDavTargetUrls(
  rawBaseUrl: string,
  rawFolder: string
): {
  folderUrl: string;
  manifestUrl: string;
  snapshotUrl: string;
  snapshotFallbackUrl: string;
  folderSegments: string[];
} {
  const trimmed = rawBaseUrl.trim();
  if (!trimmed) {
    throw new Error('Enter a WebDAV server URL first.');
  }
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  let parsed: URL;
  try {
    parsed = new URL(withScheme);
  } catch {
    throw new Error('Invalid WebDAV server URL.');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('WebDAV server URL must use http:// or https://.');
  }

  const basePathParts = parsed.pathname
    .split('/')
    .map((p) => p.trim())
    .filter(Boolean);
  const folderParts = (rawFolder || 'VadeSync')
    .split('/')
    .map((p) => p.trim())
    .filter((p) => p.length > 0 && p !== '.' && p !== '..');

  const combined = [...basePathParts, ...folderParts];
  const encodedPath = combined.map((seg) => encodeURIComponent(decodeSafe(seg))).join('/');
  const baseOrigin = `${parsed.protocol}//${parsed.host}`;
  const folderUrl = encodedPath ? `${baseOrigin}/${encodedPath}/` : `${baseOrigin}/`;

  return {
    folderUrl,
    manifestUrl: `${folderUrl}${SYNC_MANIFEST_FILENAME}`,
    snapshotUrl: `${folderUrl}${SYNC_SNAPSHOT_FILENAME}`,
    snapshotFallbackUrl: `${folderUrl}${SYNC_SNAPSHOT_JSON_FALLBACK}`,
    folderSegments: combined,
  };
}

function decodeSafe(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

export function buildWebDavAuthHeaders(username: string, password: string): Record<string, string> {
  if (!username && !password) return {};
  const raw = `${username}:${password}`;
  let encoded = '';
  if (typeof TextEncoder !== 'undefined' && typeof btoa === 'function') {
    const bytes = new TextEncoder().encode(raw);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) {
      bin += String.fromCharCode(bytes[i]);
    }
    encoded = btoa(bin);
  } else if (typeof Buffer !== 'undefined') {
    encoded = Buffer.from(raw, 'utf8').toString('base64');
  }
  return encoded ? { Authorization: `Basic ${encoded}` } : {};
}

export function parseWebDavPropfindXml(xmlText: string): {
  exists: boolean;
  contentLength?: number;
  lastModified?: string;
} {
  if (!xmlText || !/<(?:\w+:)?multistatus\b/i.test(xmlText)) {
    return { exists: false };
  }
  const hasResponse = /<(?:\w+:)?response\b/i.test(xmlText);
  if (!hasResponse) return { exists: false };

  const statusMatch = xmlText.match(/<(?:\w+:)?status[^>]*>([^<]+)<\/(?:\w+:)?status>/i);
  if (statusMatch && /\b404\b/.test(statusMatch[1])) {
    return { exists: false };
  }

  const lenMatch = xmlText.match(
    /<(?:\w+:)?getcontentlength[^>]*>(\d+)<\/(?:\w+:)?getcontentlength>/i
  );
  const modMatch = xmlText.match(
    /<(?:\w+:)?getlastmodified[^>]*>([^<]+)<\/(?:\w+:)?getlastmodified>/i
  );

  return {
    exists: true,
    contentLength: lenMatch ? Number(lenMatch[1]) : undefined,
    lastModified: modMatch ? modMatch[1].trim() : undefined,
  };
}

function fnv1a64Hex(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c ^ (i & 0xff);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
}

export function computeWorkspaceFingerprint(snapshot: {
  books: TextbookMeta[];
  annotations: PdfAnnotation[];
  cards: StudyCard[];
  logs: ReadingSessionLog[];
  studyNotes?: StudyNote[];
  studyNotebooks?: StudyNotebook[];
  studyNoteFolders?: StudyNoteFolder[];
  noteMediaMeta?: StudyNoteMediaMeta[];
}): {
  hash: string;
  latestChangeAt: number;
  counts: SyncManifest['counts'];
} {
  let latestChangeAt = 0;
  const bookParts = [...snapshot.books]
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((b) => {
      latestChangeAt = Math.max(latestChangeAt, b.lastOpenedAt ?? b.addedAt ?? 0);
      return `${b.id}:${b.lastViewedPage ?? 1}:${b.lastOpenedAt ?? b.addedAt}:${b.bookmarks?.length ?? 0}`;
    });
  const annParts = [...snapshot.annotations]
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((a) => {
      const ts = a.updatedAt ?? a.createdAt;
      latestChangeAt = Math.max(latestChangeAt, ts);
      return `${a.id}:${ts}:${a.noteText?.length ?? 0}`;
    });
  const cardParts = [...snapshot.cards]
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((c) => {
      const ts = c.lastReviewedAt ?? c.createdAt;
      latestChangeAt = Math.max(latestChangeAt, ts);
      return `${c.id}:${ts}:${c.reps}:${c.dueAt}`;
    });
  const noteParts = [...(snapshot.studyNotes ?? [])]
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((n) => {
      latestChangeAt = Math.max(latestChangeAt, n.updatedAt);
      return `${n.id}:${n.updatedAt}:${n.content.length}`;
    });
  const logParts = [...snapshot.logs]
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((l) => {
      latestChangeAt = Math.max(latestChangeAt, l.completedAt);
      return `${l.id}:${l.completedAt}`;
    });
  const metaParts = [
    ...(snapshot.studyNotebooks ?? []).map((n) => `${n.id}:${n.updatedAt}`),
    ...(snapshot.studyNoteFolders ?? []).map((f) => `${f.id}:${f.updatedAt}`),
    ...(snapshot.noteMediaMeta ?? []).map((m) => `${m.id}:${m.createdAt}`),
  ].sort();

  const digestSource = [
    `b(${bookParts.join(',')})`,
    `a(${annParts.join(',')})`,
    `c(${cardParts.join(',')})`,
    `n(${noteParts.join(',')})`,
    `l(${logParts.join(',')})`,
    `m(${metaParts.join(',')})`,
  ].join('|');

  return {
    hash: fnv1a64Hex(digestSource),
    latestChangeAt,
    counts: {
      books: snapshot.books.length,
      annotations: snapshot.annotations.length,
      cards: snapshot.cards.length,
      notes: snapshot.studyNotes?.length ?? 0,
      logs: snapshot.logs.length,
    },
  };
}

export function compareSyncManifests(params: {
  localHash: string;
  localUpdatedAt: number;
  remoteManifest: SyncManifest | null;
  lastSyncedAt: number | null;
  lastSyncedHash: string | null;
}): SyncResolutionAction {
  const { localHash, localUpdatedAt, remoteManifest, lastSyncedAt, lastSyncedHash } = params;
  if (!remoteManifest) return 'push_local';
  if (remoteManifest.snapshotHash === localHash) return 'in_sync';

  const prevHash = lastSyncedHash ?? null;
  const prevAt = lastSyncedAt ?? 0;

  if (!prevHash) {
    // First sync between two existing workspaces: always non-destructive merge unless one side is empty
    return 'merge_both';
  }

  const remoteChanged =
    remoteManifest.snapshotHash !== prevHash || remoteManifest.updatedAt > prevAt;
  const localChanged = localHash !== prevHash || localUpdatedAt > prevAt;

  if (remoteChanged && localChanged) return 'merge_both';
  if (remoteChanged) return 'pull_remote';
  return 'push_local';
}

function parseSyncManifestJson(raw: string): SyncManifest | null {
  try {
    const parsed = JSON.parse(raw) as Partial<SyncManifest>;
    if (parsed?.app !== 'vade' || parsed.schemaVersion !== 1 || !parsed.snapshotHash) {
      return null;
    }
    return {
      app: 'vade',
      schemaVersion: 1,
      deviceId: parsed.deviceId || 'unknown',
      updatedAt: Number.isFinite(parsed.updatedAt) ? Number(parsed.updatedAt) : Date.now(),
      snapshotHash: String(parsed.snapshotHash),
      counts: {
        books: Number(parsed.counts?.books ?? 0),
        annotations: Number(parsed.counts?.annotations ?? 0),
        cards: Number(parsed.counts?.cards ?? 0),
        notes: Number(parsed.counts?.notes ?? 0),
        logs: Number(parsed.counts?.logs ?? 0),
      },
    };
  } catch {
    return null;
  }
}

async function encodeSnapshotToGzipBytes(
  snapshot: Omit<VadeWorkspaceSnapshot, 'searchIndex'>,
  nowMs: number
): Promise<{ bytes: Uint8Array; compressed: boolean }> {
  const imageBlobMap = await getAllCardImageBlobs();
  const noteMediaBlobMap = await getAllNoteMediaBlobs();
  const speechPrefs = loadSpeechPreferences();

  const fullSnapshot: Omit<VadeWorkspaceSnapshot, 'searchIndex'> = {
    ...snapshot,
    speechCustomRules: snapshot.speechCustomRules ?? speechPrefs.customPronunciations,
  };

  const chunks: Uint8Array[] = [];
  const res = await streamSerializeVadeBackupToGzipSink(
    fullSnapshot,
    (chunk) => {
      chunks.push(chunk);
    },
    {
      nowMs,
      stripDeviceSafFields: true,
      ...(Object.keys(imageBlobMap).length > 0
        ? {
            streamCardImages: {
              blobs: imageBlobMap,
              encodeBlob: blobToDataUrl,
            },
          }
        : {}),
      ...(Object.keys(noteMediaBlobMap).length > 0
        ? {
            streamNoteMedia: {
              blobs: noteMediaBlobMap,
              encodeBlob: blobToDataUrl,
            },
          }
        : {}),
    }
  );

  const totalLen = chunks.reduce((sum, c) => sum + c.byteLength, 0);
  const out = new Uint8Array(totalLen);
  let off = 0;
  for (const part of chunks) {
    out.set(part, off);
    off += part.byteLength;
  }
  return { bytes: out, compressed: res.compressed };
}

export async function testWebDavConnection(
  config: CrossDeviceSyncConfig
): Promise<{ ok: boolean; status: number; message: string }> {
  try {
    const urls = buildWebDavTargetUrls(config.webdavUrl, config.webdavFolder);
    const authHeaders = buildWebDavAuthHeaders(config.webdavUsername, config.webdavPassword);
    const res = await fetch(urls.folderUrl, {
      method: 'PROPFIND',
      headers: {
        ...authHeaders,
        Depth: '0',
      },
    });
    if (res.status === 401 || res.status === 403) {
      return {
        ok: false,
        status: res.status,
        message: `Authentication failed (HTTP ${res.status}). Check your username/app password.`,
      };
    }
    if (res.status === 404) {
      return {
        ok: true,
        status: res.status,
        message: `Server reachable — folder "${config.webdavFolder || 'VadeSync'}" will be created on first sync.`,
      };
    }
    if (res.ok || res.status === 207) {
      const xml = await res.text().catch(() => '');
      const prop = parseWebDavPropfindXml(xml);
      return {
        ok: true,
        status: res.status,
        message: prop.exists
          ? 'Connected to WebDAV folder.'
          : `Connected (HTTP ${res.status}).`,
      };
    }
    return {
      ok: false,
      status: res.status,
      message: `WebDAV returned HTTP ${res.status} (${res.statusText || 'unexpected response'}).`,
    };
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : 'Network error';
    const corsHint = /failed to fetch|networkerror|cors/i.test(rawMsg)
      ? ' (If testing from a web browser, ensure your WebDAV server allows browser CORS or use Synced Folder / Android app.)'
      : '';
    return {
      ok: false,
      status: 0,
      message: `${rawMsg}${corsHint}`,
    };
  }
}

async function ensureWebDavFolder(
  baseUrl: string,
  folder: string,
  authHeaders: Record<string, string>
): Promise<void> {
  const parsed = new URL(/^https?:\/\//i.test(baseUrl.trim()) ? baseUrl.trim() : `https://${baseUrl.trim()}`);
  const origin = `${parsed.protocol}//${parsed.host}`;
  const baseParts = parsed.pathname.split('/').map((p) => p.trim()).filter(Boolean);
  const subParts = (folder || 'VadeSync')
    .split('/')
    .map((p) => p.trim())
    .filter((p) => p.length > 0 && p !== '.' && p !== '..');

  let acc = baseParts.map((s) => encodeURIComponent(decodeSafe(s))).join('/');
  for (const part of subParts) {
    acc = acc ? `${acc}/${encodeURIComponent(decodeSafe(part))}` : encodeURIComponent(decodeSafe(part));
    const dirUrl = `${origin}/${acc}/`;
    const check = await fetch(dirUrl, {
      method: 'MKCOL',
      headers: authHeaders,
    }).catch(() => null);
    if (check && check.status >= 400 && check.status !== 405 && check.status !== 409 && check.status !== 301) {
      // Tolerate servers that block MKCOL if folder already exists; next PUT will verify access
    }
  }
}

export async function runWebDavSync(params: {
  config: CrossDeviceSyncConfig;
  snapshotCore: Omit<VadeWorkspaceSnapshot, 'searchIndex'>;
  onRestoreBackup: (payload: VadeBackupPayload, mode: RestoreMode) => Promise<unknown>;
}): Promise<{
  ok: boolean;
  config: CrossDeviceSyncConfig;
  action: SyncResolutionAction;
  message: string;
}> {
  const { config, snapshotCore, onRestoreBackup } = params;
  const now = Date.now();
  try {
    const urls = buildWebDavTargetUrls(config.webdavUrl, config.webdavFolder);
    const authHeaders = buildWebDavAuthHeaders(config.webdavUsername, config.webdavPassword);

    await ensureWebDavFolder(config.webdavUrl, config.webdavFolder, authHeaders);

    let remoteManifest: SyncManifest | null = null;
    const manifestRes = await fetch(urls.manifestUrl, {
      method: 'GET',
      headers: authHeaders,
    });
    if (manifestRes.ok) {
      remoteManifest = parseSyncManifestJson(await manifestRes.text());
    } else if (manifestRes.status !== 404) {
      throw new Error(`WebDAV manifest check failed (HTTP ${manifestRes.status}).`);
    }

    const localFp = computeWorkspaceFingerprint(snapshotCore);
    const action = compareSyncManifests({
      localHash: localFp.hash,
      localUpdatedAt: localFp.latestChangeAt,
      remoteManifest,
      lastSyncedAt: config.lastSyncedAt,
      lastSyncedHash: config.lastSyncedHash,
    });

    if (action === 'in_sync') {
      const nextCfg: CrossDeviceSyncConfig = {
        ...config,
        lastSyncedAt: now,
        lastSyncedHash: localFp.hash,
        lastSyncDirection: 'in_sync',
        lastError: undefined,
      };
      return {
        ok: true,
        config: nextCfg,
        action,
        message: 'Workspace already matches remote WebDAV snapshot.',
      };
    }

    let snapshotToPush: Omit<VadeWorkspaceSnapshot, 'searchIndex'> = snapshotCore;
    let pulledNotes = 0;

    if (action === 'pull_remote' || action === 'merge_both') {
      let snapRes = await fetch(urls.snapshotUrl, {
        method: 'GET',
        headers: authHeaders,
      });
      if (snapRes.status === 404) {
        snapRes = await fetch(urls.snapshotFallbackUrl, {
          method: 'GET',
          headers: authHeaders,
        });
      }
      if (!snapRes.ok) {
        throw new Error(`Could not download remote sync snapshot (HTTP ${snapRes.status}).`);
      }
      const remoteBytes = new Uint8Array(await snapRes.arrayBuffer());
      const remotePayload = await parseAndValidateVadeBackupInput(remoteBytes);
      await onRestoreBackup(remotePayload, 'merge');
      pulledNotes = remotePayload.studyNotes?.length ?? 0;

      if (action === 'pull_remote') {
        const merged = mergeVadeBackup(snapshotCore, remotePayload, 'merge');
        const mergedFp = computeWorkspaceFingerprint(merged);
        const nextCfg: CrossDeviceSyncConfig = {
          ...config,
          lastSyncedAt: now,
          lastSyncedHash: mergedFp.hash,
          lastSyncDirection: 'pull',
          lastError: undefined,
        };
        return {
          ok: true,
          config: nextCfg,
          action,
          message: `Pulled & merged remote workspace (${remotePayload.books.length} books, ${pulledNotes} notes).`,
        };
      }

      snapshotToPush = mergeVadeBackup(snapshotCore, remotePayload, 'merge');
    }

    const { bytes, compressed } = await encodeSnapshotToGzipBytes(snapshotToPush, now);
    const bodyCopy = new ArrayBuffer(bytes.byteLength);
    new Uint8Array(bodyCopy).set(bytes);
    const snapUrl = compressed ? urls.snapshotUrl : urls.snapshotFallbackUrl;
    const putSnapRes = await fetch(snapUrl, {
      method: 'PUT',
      headers: {
        ...authHeaders,
        'Content-Type': compressed ? 'application/gzip' : 'application/json',
      },
      body: new Blob([bodyCopy], {
        type: compressed ? 'application/gzip' : 'application/json',
      }),
    });
    if (!putSnapRes.ok) {
      throw new Error(`Failed uploading WebDAV sync snapshot (HTTP ${putSnapRes.status}).`);
    }

    const pushedFp = computeWorkspaceFingerprint(snapshotToPush);
    const manifest: SyncManifest = {
      app: 'vade',
      schemaVersion: 1,
      deviceId: getOrCreateSyncDeviceId(),
      updatedAt: now,
      snapshotHash: pushedFp.hash,
      counts: pushedFp.counts,
    };
    const putManifestRes = await fetch(urls.manifestUrl, {
      method: 'PUT',
      headers: {
        ...authHeaders,
        'Content-Type': 'application/json; charset=utf-8',
      },
      body: JSON.stringify(manifest, null, 2),
    });
    if (!putManifestRes.ok) {
      throw new Error(`Failed updating WebDAV sync manifest (HTTP ${putManifestRes.status}).`);
    }

    const nextCfg: CrossDeviceSyncConfig = {
      ...config,
      lastSyncedAt: now,
      lastSyncedHash: pushedFp.hash,
      lastSyncDirection: action === 'merge_both' ? 'merge' : 'push',
      lastError: undefined,
    };
    return {
      ok: true,
      config: nextCfg,
      action,
      message:
        action === 'merge_both'
          ? `Merged remote (${pulledNotes} notes) & pushed updated workspace to WebDAV.`
          : `Pushed workspace snapshot to WebDAV (${pushedFp.counts.books} books, ${pushedFp.counts.notes} notes).`,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'WebDAV sync failed.';
    return {
      ok: false,
      config: { ...config, lastError: msg },
      action: 'push_local',
      message: msg,
    };
  }
}

export async function runSyncedFolderSync(params: {
  config: CrossDeviceSyncConfig;
  dirHandle?: SyncDirectoryHandle | null;
  androidFolderUri?: string | null;
  snapshotCore: Omit<VadeWorkspaceSnapshot, 'searchIndex'>;
  onRestoreBackup: (payload: VadeBackupPayload, mode: RestoreMode) => Promise<unknown>;
}): Promise<{
  ok: boolean;
  config: CrossDeviceSyncConfig;
  action: SyncResolutionAction;
  message: string;
}> {
  const { config, dirHandle, androidFolderUri, snapshotCore, onRestoreBackup } = params;
  const now = Date.now();

  try {
    if (dirHandle) {
      let remoteManifest: SyncManifest | null = null;
      try {
        const mHandle = await dirHandle.getFileHandle(SYNC_MANIFEST_FILENAME);
        if (typeof mHandle.getFile === 'function') {
          const mFile = await mHandle.getFile();
          remoteManifest = parseSyncManifestJson(await mFile.text());
        }
      } catch {
        remoteManifest = null;
      }

      const localFp = computeWorkspaceFingerprint(snapshotCore);
      const action = compareSyncManifests({
        localHash: localFp.hash,
        localUpdatedAt: localFp.latestChangeAt,
        remoteManifest,
        lastSyncedAt: config.lastSyncedAt,
        lastSyncedHash: config.lastSyncedHash,
      });

      if (action === 'in_sync') {
        return {
          ok: true,
          config: {
            ...config,
            folderName: dirHandle.name,
            lastSyncedAt: now,
            lastSyncedHash: localFp.hash,
            lastSyncDirection: 'in_sync',
            lastError: undefined,
          },
          action,
          message: `Synced folder "${dirHandle.name}" is already up to date.`,
        };
      }

      let snapshotToPush = snapshotCore;
      if (action === 'pull_remote' || action === 'merge_both') {
        let remoteFile: File | null = null;
        try {
          const sHandle = await dirHandle.getFileHandle(SYNC_SNAPSHOT_FILENAME);
          if (typeof sHandle.getFile === 'function') {
            remoteFile = await sHandle.getFile();
          }
        } catch {
          const fallbackHandle = await dirHandle.getFileHandle(SYNC_SNAPSHOT_JSON_FALLBACK);
          if (typeof fallbackHandle.getFile === 'function') {
            remoteFile = await fallbackHandle.getFile();
          }
        }
        if (!remoteFile) {
          throw new Error('Selected browser folder handle does not allow reading remote sync files.');
        }
        const remotePayload = await parseAndValidateVadeBackupInput(await remoteFile.arrayBuffer());
        await onRestoreBackup(remotePayload, 'merge');

        if (action === 'pull_remote') {
          const merged = mergeVadeBackup(snapshotCore, remotePayload, 'merge');
          const mergedFp = computeWorkspaceFingerprint(merged);
          return {
            ok: true,
            config: {
              ...config,
              folderName: dirHandle.name,
              lastSyncedAt: now,
              lastSyncedHash: mergedFp.hash,
              lastSyncDirection: 'pull',
              lastError: undefined,
            },
            action,
            message: `Pulled & merged changes from "${dirHandle.name}".`,
          };
        }

        snapshotToPush = mergeVadeBackup(snapshotCore, remotePayload, 'merge');
      }

      const { bytes, compressed } = await encodeSnapshotToGzipBytes(snapshotToPush, now);
      const targetName = compressed ? SYNC_SNAPSHOT_FILENAME : SYNC_SNAPSHOT_JSON_FALLBACK;
      const snapHandle = await dirHandle.getFileHandle(targetName, { create: true });
      const snapWriter = await snapHandle.createWritable();
      try {
        const snapCopy = new Uint8Array(bytes.byteLength);
        snapCopy.set(bytes);
        await snapWriter.write(snapCopy);
      } finally {
        await snapWriter.close();
      }

      const pushedFp = computeWorkspaceFingerprint(snapshotToPush);
      const manifest: SyncManifest = {
        app: 'vade',
        schemaVersion: 1,
        deviceId: getOrCreateSyncDeviceId(),
        updatedAt: now,
        snapshotHash: pushedFp.hash,
        counts: pushedFp.counts,
      };
      const manifestHandle = await dirHandle.getFileHandle(SYNC_MANIFEST_FILENAME, { create: true });
      const manifestWriter = await manifestHandle.createWritable();
      try {
        await manifestWriter.write(JSON.stringify(manifest, null, 2));
      } finally {
        await manifestWriter.close();
      }

      return {
        ok: true,
        config: {
          ...config,
          folderName: dirHandle.name,
          lastSyncedAt: now,
          lastSyncedHash: pushedFp.hash,
          lastSyncDirection: action === 'merge_both' ? 'merge' : 'push',
          lastError: undefined,
        },
        action,
        message:
          action === 'merge_both'
            ? `Merged remote folder & wrote updated snapshot to "${dirHandle.name}".`
            : `Synced workspace snapshot to "${dirHandle.name}".`,
      };
    }

    if (isNativeAndroid() && androidFolderUri) {
      const { bytes, compressed } = await encodeSnapshotToGzipBytes(snapshotCore, now);
      const targetName = compressed ? SYNC_SNAPSHOT_FILENAME : SYNC_SNAPSHOT_JSON_FALLBACK;
      const session = await openNativeChunkedWriteSession();
      try {
        for (let off = 0; off < bytes.byteLength; off += 512 * 1024) {
          await session.write(bytes.subarray(off, Math.min(bytes.byteLength, off + 512 * 1024)));
        }
        await session.commitToBackupFolder(androidFolderUri, targetName, {
          mimeType: compressed ? 'application/gzip' : 'application/json',
        });
      } catch (err) {
        await session.abort();
        throw err;
      }

      const fp = computeWorkspaceFingerprint(snapshotCore);
      const manifest: SyncManifest = {
        app: 'vade',
        schemaVersion: 1,
        deviceId: getOrCreateSyncDeviceId(),
        updatedAt: now,
        snapshotHash: fp.hash,
        counts: fp.counts,
      };
      await writeBackupFileToNativeSafFolder(
        androidFolderUri,
        SYNC_MANIFEST_FILENAME,
        JSON.stringify(manifest, null, 2)
      );

      return {
        ok: true,
        config: {
          ...config,
          lastSyncedAt: now,
          lastSyncedHash: fp.hash,
          lastSyncDirection: 'push',
          lastError: undefined,
        },
        action: 'push_local',
        message: `Pushed sync snapshot to folder "${config.folderName ?? 'SAF Folder'}". Use Pull from Synced Folder to merge changes from another device.`,
      };
    }

    throw new Error('Choose a synced folder first (Syncthing, Nextcloud, iCloud Drive, or Drive).');
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Folder sync failed.';
    return {
      ok: false,
      config: { ...config, lastError: msg },
      action: 'push_local',
      message: msg,
    };
  }
}

export async function pullSyncedSnapshotViaPicker(params: {
  onRestoreBackup: (payload: VadeBackupPayload, mode: RestoreMode) => Promise<unknown>;
}): Promise<{ ok: boolean; message: string }> {
  const { onRestoreBackup } = params;
  if (isNativeAndroid()) {
    const picked = await pickBackupBytesViaNativeSaf();
    const payload = await parseAndValidateVadeBackupInput(picked.bytes);
    await onRestoreBackup(payload, 'merge');
    return {
      ok: true,
      message: `Merged snapshot "${picked.fileName}" (${payload.books.length} books, ${payload.studyNotes?.length ?? 0} notes).`,
    };
  }
  throw new Error('Select a sync file using Restore Backup on web browsers without directory access.');
}
