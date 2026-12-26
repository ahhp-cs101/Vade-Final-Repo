import { Capacitor, registerPlugin, SystemBars, SystemBarsStyle } from '@capacitor/core';
import { checkArchiveSize, MAX_ARCHIVE_BYTES } from './archiveInput';

export interface SafPickedPdf {
  uri: string;
  fileName: string;
  fileSizeBytes: number;
  writable: boolean;
}

export interface SafBackupFolder {
  uri: string;
  folderName: string;
}

export interface SafScannedTextbookFolder {
  treeUri: string;
  folderName: string;
  files: SafPickedPdf[];
}

import type { ObsidianMediaFileEntry } from './obsidianImporter';
import { MAX_NOTE_MEDIA_FILE_BYTES, classifyNoteMediaFile } from './noteMedia';

export interface SafObsidianFileEntry {
  uri?: string;
  name: string;
  relativePath: string;
  fileSizeBytes: number;
  lastModified: number;
  content?: string | null;
}

export interface SafObsidianMediaEntry {
  uri: string;
  name: string;
  relativePath: string;
  mimeType?: string;
  fileSizeBytes: number;
  lastModified: number;
}

export interface SafObsidianCollection {
  vaultName: string;
  markdownFiles: SafObsidianFileEntry[];
  mediaFiles?: SafObsidianMediaEntry[];
  skippedBinaryCount: number;
  skippedHiddenCount: number;
  skippedErrorCount?: number;
}

export interface StudyWidgetSnapshot {
  topicTitle: string;
  bookSubtitle: string;
  dueCount: number;
  streakDays: number;
}

export type ReaderOrientationMode = 'auto' | 'portrait' | 'landscape';

interface SafPdfPluginInterface {
  pickPdfDocument(): Promise<SafPickedPdf>;
  pickPdfDocuments(): Promise<{ files: SafPickedPdf[] }>;
  pickTextbookFolderAndScan(): Promise<SafScannedTextbookFolder>;
  scanSavedTextbookFolder(options: { treeUri: string }): Promise<SafScannedTextbookFolder>;
  checkUriAccessible(options: { uri: string }): Promise<{ accessible: boolean }>;
  pickBackupFolder(): Promise<SafBackupFolder>;
  writeFileToBackupFolder(options: {
    treeUri: string;
    fileName: string;
    content: string;
  }): Promise<{ uri: string; bytesWritten: number }>;
  saveBackupDocument(options: {
    fileName: string;
    content: string;
  }): Promise<{ uri: string; fileName: string; bytesWritten: number }>;
  pickBackupDocument(): Promise<{ fileName: string; content: string; bytesRead: number }>;
  pickBackupDocumentMeta(): Promise<{ uri: string; fileName: string; fileSizeBytes: number }>;
  getPendingExternalPdf(): Promise<{ pdf?: SafPickedPdf }>;
  getPendingLaunchTab(): Promise<{ tab?: string }>;
  updateStudyWidget(options: StudyWidgetSnapshot): Promise<void>;
  readRange(options: {
    uri: string;
    offset: number;
    length: number;
    cancelGroup?: string;
  }): Promise<{ base64: string; bytesRead: number }>;
  cancelReadGroup?(options: { cancelGroup: string }): Promise<{ cancelled: boolean }>;
  beginWriteSession(options: { uri: string }): Promise<{ sessionId: string }>;
  appendWriteChunk(options: { sessionId: string; base64: string }): Promise<void>;
  commitWriteSession(options: {
    sessionId: string; uri: string; originalSize: number; newSize: number;
  }): Promise<{ bytesWritten: number }>;
  commitWriteSessionToBackupFolder(options: {
    sessionId: string;
    treeUri: string;
    fileName: string;
    mimeType?: string;
    maxRetainedFiles?: number;
    prunePrefix?: string;
  }): Promise<{ uri: string; bytesWritten: number; prunedCount?: number }>;
  saveWriteSessionAsDocument(options: {
    sessionId: string;
    fileName: string;
    mimeType?: string;
  }): Promise<{ uri: string; fileName: string; bytesWritten: number }>;
  abortWriteSession(options: { sessionId: string }): Promise<void>;
  setOrientation(options: { mode: ReaderOrientationMode }): Promise<{ mode: string }>;
  setPdfReaderActive(options: { active: boolean }): Promise<void>;
  deleteImportedPdfFile?(options: { uri: string }): Promise<{ deleted: boolean }>;
  pickObsidianVaultFolder?(): Promise<SafObsidianCollection>;
  pickObsidianMarkdownFiles?(): Promise<SafObsidianCollection>;
}

const SafPdfPlugin = registerPlugin<SafPdfPluginInterface>('SafPdf');

export interface NativeMd3Scheme {
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  onSecondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  tertiary: string;
  tertiaryContainer: string;
  onTertiaryContainer: string;
  surface: string;
  surfaceContainerLowest: string;
  surfaceContainerLow: string;
  surfaceContainer: string;
  surfaceContainerHigh: string;
  surfaceContainerHighest: string;
  onSurface: string;
  onSurfaceVariant: string;
  outline: string;
  outlineVariant: string;
}

export interface NativeDynamicThemePalette {
  supported: boolean;
  isSystemDark: boolean;
  light?: NativeMd3Scheme;
  dark?: NativeMd3Scheme;
}

interface NativeThemePluginInterface {
  getDynamicPalette(): Promise<NativeDynamicThemePalette>;
  setSystemBarAppearance(options: {
    statusBarColor?: string;
    navigationBarColor?: string;
    isDarkIcons: boolean;
  }): Promise<void>;
}

const NativeThemePlugin = registerPlugin<NativeThemePluginInterface>('NativeTheme');

const CHUNK_SIZE_BYTES = 1024 * 1024; // 1 MB chunks to stay well under WebView bridge payload limits

export function isNativeAndroid(): boolean {
  try {
    return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
  } catch {
    return false;
  }
}

export async function syncNativeSystemBarsStyle(isDark: boolean): Promise<void> {
  if (!isNativeAndroid()) return;
  try {
    await SystemBars.setStyle({
      style: isDark ? SystemBarsStyle.Dark : SystemBarsStyle.Light,
    });
  } catch {
    // Fallback gracefully on older runtimes
  }
}

export async function getNativeDynamicThemePalette(): Promise<NativeDynamicThemePalette | null> {
  if (!isNativeAndroid()) return null;
  try {
    const res = await NativeThemePlugin.getDynamicPalette();
    if (!res || !res.supported || !res.light || !res.dark) {
      return null;
    }
    return res;
  } catch {
    return null;
  }
}

export async function syncNativeMd3SystemBars(options: {
  statusBarColor: string;
  navigationBarColor: string;
  isDark: boolean;
}): Promise<void> {
  if (!isNativeAndroid()) return;
  try {
    await NativeThemePlugin.setSystemBarAppearance({
      statusBarColor: options.statusBarColor,
      navigationBarColor: options.navigationBarColor,
      isDarkIcons: !options.isDark,
    });
  } catch {
    // Fallback cleanly on web or older APK builds
  }
}

export async function setNativeSystemBarsVisible(visible: boolean): Promise<void> {
  if (!isNativeAndroid()) return;
  try {
    if (visible) {
      await SystemBars.show();
    } else {
      await SystemBars.hide();
    }
  } catch {
    // Fallback gracefully on unsupported runtimes
  }
}

export async function setReaderOrientation(mode: ReaderOrientationMode): Promise<void> {
  if (isNativeAndroid()) {
    try {
      await SafPdfPlugin.setOrientation({ mode });
    } catch {
      // Ignore if activity is transitioning
    }
    return;
  }

  // Progressive web fallback where Screen Orientation Lock API is supported
  try {
    const orientation = typeof screen !== 'undefined'
      ? (screen.orientation as ScreenOrientation & {
          lock?: (orientation: string) => Promise<void>;
        })
      : undefined;
    if (!orientation) return;
    if (mode === 'auto') {
      orientation.unlock?.();
    } else if (typeof orientation.lock === 'function') {
      await orientation.lock(mode);
    }
  } catch {
    // Browsers restrict orientation.lock outside fullscreen; ignore safely
  }
}

export async function setNativePdfReaderActive(active: boolean): Promise<void> {
  if (!isNativeAndroid()) return;
  try {
    await SafPdfPlugin.setPdfReaderActive({ active });
  } catch {
    // Ignore on unsupported environments
  }
}

export function uint8ArrayToBase64(bytes: Uint8Array): string {
  let binary = '';
  const sliceSize = 0x8000;
  for (let i = 0; i < bytes.length; i += sliceSize) {
    const chunk = bytes.subarray(i, Math.min(bytes.length, i + sliceSize));
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

export function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

export async function pickPdfViaNativeSaf(): Promise<SafPickedPdf> {
  return SafPdfPlugin.pickPdfDocument();
}

export async function pickPdfsViaNativeSaf(): Promise<SafPickedPdf[]> {
  try {
    const res = await SafPdfPlugin.pickPdfDocuments();
    if (Array.isArray(res.files) && res.files.length > 0) {
      return res.files;
    }
  } catch (err) {
    // Re-throw user cancellation cleanly; fallback to single picker only if plugin method unavailable
    if (isUserCancelledSafError(err)) throw err;
    const msg = err instanceof Error ? err.message : '';
    if (/not implemented|unimplemented/i.test(msg)) {
      const single = await SafPdfPlugin.pickPdfDocument();
      return [single];
    }
    throw err;
  }
  return [];
}

export async function pickTextbookFolderAndScanViaNativeSaf(): Promise<SafScannedTextbookFolder> {
  return SafPdfPlugin.pickTextbookFolderAndScan();
}

export async function scanSavedTextbookFolderViaNativeSaf(
  treeUri: string
): Promise<SafScannedTextbookFolder> {
  return SafPdfPlugin.scanSavedTextbookFolder({ treeUri });
}

export async function checkNativeSafUriAccessible(uri: string): Promise<boolean> {
  if (!isNativeAndroid() || !uri) return false;
  try {
    const res = await SafPdfPlugin.checkUriAccessible({ uri });
    return Boolean(res.accessible);
  } catch {
    return false;
  }
}

export async function readPdfRangeFromNativeSaf(
  uri: string,
  offset: number,
  length: number,
  cancelGroup?: string
): Promise<Uint8Array> {
  const res = await SafPdfPlugin.readRange(
    cancelGroup ? { uri, offset, length, cancelGroup } : { uri, offset, length }
  );
  return base64ToUint8Array(res.base64);
}

/**
 * Cooperatively cancels any queued or in-flight Android SAF byte-range reads
 * associated with the given transport group ID so aborted scans free SAF threads immediately.
 */
export async function cancelSafReadGroup(cancelGroup: string): Promise<boolean> {
  if (!cancelGroup || !isNativeAndroid()) return false;
  try {
    if (typeof SafPdfPlugin.cancelReadGroup !== 'function') return false;
    const res = await SafPdfPlugin.cancelReadGroup({ cancelGroup });
    return Boolean(res?.cancelled);
  } catch {
    return false;
  }
}

/**
 * Reads an entire PDF from a persistable Android SAF URI in 1 MB chunks
 * so pdf-lib can embed ISO 32000 annotations without crossing WebView bridge limits.
 */
export async function readFullPdfBytesFromNativeSaf(
  uri: string,
  fileSizeBytes: number,
  onProgress?: (pct: number) => void
): Promise<Uint8Array> {
  if (!Number.isSafeInteger(fileSizeBytes) || fileSizeBytes <= 0) {
    throw new Error('Unknown PDF size. Relink the document before saving.');
  }
  const out = new Uint8Array(fileSizeBytes);
  let offset = 0;
  while (offset < fileSizeBytes) {
    const len = Math.min(CHUNK_SIZE_BYTES, fileSizeBytes - offset);
    const chunk = await readPdfRangeFromNativeSaf(uri, offset, len);
    if (chunk.byteLength === 0) break;
    out.set(chunk, offset);
    offset += chunk.byteLength;
    onProgress?.(Math.min(100, Math.round((offset / fileSizeBytes) * 100)));
  }
  if (offset !== fileSizeBytes) throw new Error('Incomplete PDF read. Relink the document before saving.');
  return out;
}

/**
 * Writes modified PDF bytes directly back into the original Android SAF document URI
 * using chunked staging and a native rollback copy for document providers.
 */
export async function writePdfBytesInPlaceToNativeSaf(
  uri: string,
  bytes: Uint8Array,
  originalSize: number,
  onProgress?: (pct: number) => void
): Promise<number> {
  const { sessionId } = await SafPdfPlugin.beginWriteSession({ uri });
  try {
    let offset = 0;
    while (offset < bytes.byteLength) {
      const slice = bytes.subarray(offset, Math.min(bytes.byteLength, offset + CHUNK_SIZE_BYTES));
      await SafPdfPlugin.appendWriteChunk({
        sessionId,
        base64: uint8ArrayToBase64(slice),
      });
      offset += slice.byteLength;
      onProgress?.(Math.min(99, Math.round((offset / bytes.byteLength) * 100)));
    }
    const result = await SafPdfPlugin.commitWriteSession({ sessionId, uri, originalSize, newSize: bytes.byteLength });
    if (result.bytesWritten !== bytes.byteLength) throw new Error('Incomplete PDF write.');
    onProgress?.(100);
    return result.bytesWritten;
  } catch (err) {
    try {
      await SafPdfPlugin.abortWriteSession({ sessionId });
    } catch {
      // Ignore cleanup errors
    }
    throw err;
  }
}

/**
 * Stages a modified PDF in 1 MB chunks and saves it via Android's native SAF
 * ACTION_CREATE_DOCUMENT Save-As picker without exceeding WebView bridge payload limits.
 */
export async function savePdfBytesAsNewDocumentViaNativeSaf(
  fileName: string,
  bytes: Uint8Array,
  onProgress?: (pct: number) => void
): Promise<{ uri: string; fileName: string; bytesWritten: number }> {
  const { sessionId } = await SafPdfPlugin.beginWriteSession({ uri: '' });
  try {
    let offset = 0;
    while (offset < bytes.byteLength) {
      const slice = bytes.subarray(offset, Math.min(bytes.byteLength, offset + CHUNK_SIZE_BYTES));
      await SafPdfPlugin.appendWriteChunk({
        sessionId,
        base64: uint8ArrayToBase64(slice),
      });
      offset += slice.byteLength;
      onProgress?.(Math.min(95, Math.round((offset / bytes.byteLength) * 95)));
    }
    const result = await SafPdfPlugin.saveWriteSessionAsDocument({
      sessionId,
      fileName,
      mimeType: 'application/pdf',
    });
    onProgress?.(100);
    return result;
  } catch (err) {
    try {
      await SafPdfPlugin.abortWriteSession({ sessionId });
    } catch {
      // Ignore cleanup errors
    }
    throw err;
  }
}

export async function pickBackupFolderViaNativeSaf(): Promise<SafBackupFolder> {
  return SafPdfPlugin.pickBackupFolder();
}

export async function writeBackupFileToNativeSafFolder(
  treeUri: string,
  fileName: string,
  content: string
): Promise<{ uri: string; bytesWritten: number }> {
  return SafPdfPlugin.writeFileToBackupFolder({ treeUri, fileName, content });
}

const BACKUP_BRIDGE_CHUNK_BYTES = 512 * 1024; // 512 KB chunks keep Android WebView & ART heap usage tiny
const INLINE_BACKUP_THRESHOLD_BYTES = 256 * 1024;

export interface NativeChunkedWriteSession {
  write: (chunk: Uint8Array) => Promise<void>;
  commitAsDocument: (
    fileName: string,
    mimeType: string
  ) => Promise<{ uri: string; fileName: string; bytesWritten: number }>;
  commitToBackupFolder: (
    treeUri: string,
    fileName: string,
    options?: {
      mimeType?: string;
      maxRetainedFiles?: number;
      prunePrefix?: string;
    }
  ) => Promise<{ uri: string; bytesWritten: number; prunedCount?: number }>;
  abort: () => Promise<void>;
}

/**
 * Opens a chunked native Android file staging session (`beginWriteSession` -> 512 KB
 * `appendWriteChunk` -> `saveWriteSessionAsDocument`) so 10–150 MB backup/index exports
 * never cross Android WebView bridge limits or spike Java heap.
 */
export async function openNativeChunkedWriteSession(): Promise<NativeChunkedWriteSession> {
  const { sessionId } = await SafPdfPlugin.beginWriteSession({ uri: '' });
  let closed = false;
  let pendingParts: Uint8Array[] = [];
  let pendingLen = 0;

  const flushPending = async () => {
    if (pendingLen === 0) return;
    let combined: Uint8Array;
    if (pendingParts.length === 1) {
      combined = pendingParts[0];
    } else {
      combined = new Uint8Array(pendingLen);
      let off = 0;
      for (const p of pendingParts) {
        combined.set(p, off);
        off += p.byteLength;
      }
    }
    pendingParts = [];
    pendingLen = 0;

    for (let offset = 0; offset < combined.byteLength; offset += BACKUP_BRIDGE_CHUNK_BYTES) {
      const slice = combined.subarray(
        offset,
        Math.min(combined.byteLength, offset + BACKUP_BRIDGE_CHUNK_BYTES)
      );
      await SafPdfPlugin.appendWriteChunk({
        sessionId,
        base64: uint8ArrayToBase64(slice),
      });
    }
  };

  return {
    async write(chunk: Uint8Array): Promise<void> {
      if (closed || chunk.byteLength === 0) return;
      // Copy defensively in case caller reuses the underlying buffer
      const copy = chunk.slice();
      pendingParts.push(copy);
      pendingLen += copy.byteLength;
      if (pendingLen >= BACKUP_BRIDGE_CHUNK_BYTES) {
        await flushPending();
      }
    },
    async commitAsDocument(
      fileName: string,
      mimeType: string
    ): Promise<{ uri: string; fileName: string; bytesWritten: number }> {
      if (closed) throw new Error('Write session already closed');
      await flushPending();
      closed = true;
      return SafPdfPlugin.saveWriteSessionAsDocument({
        sessionId,
        fileName,
        mimeType,
      });
    },
    async commitToBackupFolder(
      treeUri: string,
      fileName: string,
      options?: {
        mimeType?: string;
        maxRetainedFiles?: number;
        prunePrefix?: string;
      }
    ): Promise<{ uri: string; bytesWritten: number; prunedCount?: number }> {
      if (closed) throw new Error('Write session already closed');
      await flushPending();
      closed = true;
      return SafPdfPlugin.commitWriteSessionToBackupFolder({
        sessionId,
        treeUri,
        fileName,
        mimeType: options?.mimeType ?? 'application/json',
        maxRetainedFiles: options?.maxRetainedFiles ?? 10,
        prunePrefix: options?.prunePrefix ?? 'vade-autobackup-',
      });
    },
    async abort(): Promise<void> {
      pendingParts = [];
      pendingLen = 0;
      if (closed) return;
      closed = true;
      try {
        await SafPdfPlugin.abortWriteSession({ sessionId });
      } catch {
        // Ignore cleanup errors
      }
    },
  };
}

export async function saveBackupFileViaNativeSaf(
  fileName: string,
  content: string,
  mimeType = 'application/json'
): Promise<{ uri: string; fileName: string; bytesWritten: number }> {
  // For large backups (>256 KB), ALWAYS use chunked disk staging instead of sending one huge string
  // across the Capacitor WebView bridge (which triggers OOM crashes on Android).
  if (content.length > INLINE_BACKUP_THRESHOLD_BYTES) {
    const encoder = new TextEncoder();
    const session = await openNativeChunkedWriteSession();
    try {
      const charStep = 128 * 1024;
      for (let i = 0; i < content.length; i += charStep) {
        await session.write(encoder.encode(content.slice(i, i + charStep)));
      }
      return await session.commitAsDocument(fileName, mimeType);
    } catch (err) {
      await session.abort();
      throw err;
    }
  }
  return SafPdfPlugin.saveBackupDocument({ fileName, content });
}

export async function pickBackupFileViaNativeSaf(): Promise<{
  fileName: string;
  content: string;
  bytesRead: number;
}> {
  // Prefer chunked binary read so 20–100+ MB JSON backups never OOM the WebView bridge
  const picked = await pickBackupBytesViaNativeSaf();
  const content = new TextDecoder('utf-8').decode(picked.bytes);
  return {
    fileName: picked.fileName,
    content,
    bytesRead: picked.bytes.byteLength,
  };
}

/**
 * Picks a backup or `.vade-index.gz` archive via Android SAF and streams it in 1 MB chunks
 * via `readRange` so binary gzip files aren't corrupted by UTF-8 string conversion and large
 * index archives never crash the WebView bridge. Falls back cleanly to `pickBackupDocument`
 * on older APK builds.
 */
export async function pickBackupBytesViaNativeSaf(
  onProgress?: (pct: number) => void
): Promise<{ fileName: string; bytes: Uint8Array }> {
  try {
    const meta = await SafPdfPlugin.pickBackupDocumentMeta();
    const fileSize = Math.max(0, meta.fileSizeBytes || 0);
    const chunks: Uint8Array[] = [];
    let offset = 0;
    checkArchiveSize(fileSize);

    while (offset <= MAX_ARCHIVE_BYTES) {
      const readLen =
        fileSize > 0
          ? Math.min(CHUNK_SIZE_BYTES, Math.max(0, fileSize - offset))
          : Math.min(CHUNK_SIZE_BYTES, MAX_ARCHIVE_BYTES + 1 - offset);
      if (fileSize > 0 && readLen === 0) break;
      const chunk = await readPdfRangeFromNativeSaf(meta.uri, offset, readLen);
      if (chunk.byteLength === 0) break;
      offset += chunk.byteLength;
      checkArchiveSize(offset);
      chunks.push(chunk);
      if (fileSize > 0) {
        onProgress?.(Math.min(100, Math.round((offset / fileSize) * 100)));
        if (offset >= fileSize) break;
      }
    }
    if (fileSize && offset !== fileSize) throw new Error('Incomplete backup file read.');

    const totalBytes = new Uint8Array(offset);
    let pos = 0;
    for (const c of chunks) {
      totalBytes.set(c, pos);
      pos += c.byteLength;
    }
    return {
      fileName: meta.fileName || 'vade-backup',
      bytes: totalBytes,
    };
  } catch (err) {
    if (isUserCancelledSafError(err)) throw err;
    const msg = err instanceof Error ? err.message : '';
    if (/not implemented|unimplemented/i.test(msg)) {
      const legacy = await SafPdfPlugin.pickBackupDocument();
      return {
        fileName: legacy.fileName || 'vade-backup.json',
        bytes: new TextEncoder().encode(legacy.content),
      };
    }
    throw err;
  }
}

export function isUserCancelledSafError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : typeof err === 'string' ? err : '';
  return /\bcancel(?:led|ed)\b/i.test(msg) || (err instanceof DOMException && err.name === 'AbortError');
}

export async function consumePendingExternalPdfFromNative(): Promise<SafPickedPdf | null> {
  if (!isNativeAndroid()) return null;
  try {
    const res = await SafPdfPlugin.getPendingExternalPdf();
    return res.pdf ?? null;
  } catch {
    return null;
  }
}

export async function consumePendingLaunchTabFromNative(): Promise<string | null> {
  if (!isNativeAndroid()) return null;
  try {
    const res = await SafPdfPlugin.getPendingLaunchTab();
    return res.tab ?? null;
  } catch {
    return null;
  }
}

export async function syncNativeStudyWidget(snapshot: StudyWidgetSnapshot): Promise<void> {
  if (!isNativeAndroid()) return;
  try {
    await SafPdfPlugin.updateStudyWidget(snapshot);
  } catch {
    // Ignore on unsupported runtimes
  }
}

/**
 * Deletes an app-private imported PDF copy (`file://.../imported_pdfs/...`) when its
 * textbook entry is removed on Android so internal storage does not leak.
 */
export async function deleteNativeImportedPdfFile(uri: string): Promise<boolean> {
  if (!isNativeAndroid() || !uri || !uri.startsWith('file://')) return false;
  if (typeof SafPdfPlugin.deleteImportedPdfFile !== 'function') return false;
  try {
    const res = await SafPdfPlugin.deleteImportedPdfFile({ uri });
    return Boolean(res?.deleted);
  } catch {
    return false;
  }
}

/**
 * Exports a UTF-8 text or Markdown file reliably across both Android WebView (using native SAF
 * Save-As picker) and desktop/mobile web browsers (`<a download>`).
 */
export async function saveTextFileWithAndroidSafFallback(
  fileName: string,
  content: string,
  mimeType = 'text/markdown'
): Promise<{ method: 'saf' | 'download'; fileName: string; cancelled?: boolean }> {
  if (isNativeAndroid()) {
    try {
      const saved = await saveBackupFileViaNativeSaf(fileName, content, mimeType);
      return { method: 'saf', fileName: saved.fileName || fileName };
    } catch (err) {
      if (isUserCancelledSafError(err)) {
        return { method: 'saf', fileName, cancelled: true };
      }
      throw err;
    }
  }

  const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  try {
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  } finally {
    URL.revokeObjectURL(url);
  }
  return { method: 'download', fileName };
}

/**
 * Exports a binary archive (such as a `.zip` Obsidian vault) reliably across both
 * Android WebView (via chunked SAF write session) and mobile/desktop browsers (`<a download>`).
 */
export async function saveBinaryFileWithAndroidSafFallback(
  fileName: string,
  bytes: Uint8Array,
  mimeType = 'application/zip'
): Promise<{ method: 'saf' | 'download'; fileName: string; cancelled?: boolean }> {
  if (isNativeAndroid()) {
    const session = await openNativeChunkedWriteSession();
    try {
      const chunkBytes = 128 * 1024;
      for (let i = 0; i < bytes.byteLength; i += chunkBytes) {
        await session.write(bytes.subarray(i, Math.min(bytes.byteLength, i + chunkBytes)));
      }
      const saved = await session.commitAsDocument(fileName, mimeType);
      return { method: 'saf', fileName: saved.fileName || fileName };
    } catch (err) {
      await session.abort();
      if (isUserCancelledSafError(err)) {
        return { method: 'saf', fileName, cancelled: true };
      }
      throw err;
    }
  }

  const blob = new Blob([new Uint8Array(bytes)], { type: mimeType });
  const url = URL.createObjectURL(blob);
  try {
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  } finally {
    URL.revokeObjectURL(url);
  }
  return { method: 'download', fileName };
}

const OBSIDIAN_MAX_HYDRATE_BYTES = 2 * 1024 * 1024;

async function readBinaryUriViaNativeRange(
  uri: string,
  expectedSize: number,
  maxBytes = MAX_NOTE_MEDIA_FILE_BYTES
): Promise<Uint8Array> {
  const maxTotal = expectedSize > 0 ? Math.min(expectedSize, maxBytes) : maxBytes;
  const chunks: Uint8Array[] = [];
  let offset = 0;

  while (offset < maxTotal) {
    const remaining = maxTotal - offset;
    const readLen = Math.min(CHUNK_SIZE_BYTES, remaining);
    const chunk = await readPdfRangeFromNativeSaf(uri, offset, readLen);
    if (chunk.byteLength === 0) break;
    chunks.push(chunk);
    offset += chunk.byteLength;
    if (expectedSize > 0 && offset >= expectedSize) break;
    if (chunk.byteLength < readLen) break;
  }

  const totalBytes = new Uint8Array(offset);
  let pos = 0;
  for (const c of chunks) {
    totalBytes.set(c, pos);
    pos += c.byteLength;
  }
  return totalBytes;
}

async function readUtf8UriViaNativeRange(uri: string, expectedSize: number): Promise<string> {
  const totalBytes = await readBinaryUriViaNativeRange(
    uri,
    expectedSize,
    OBSIDIAN_MAX_HYDRATE_BYTES
  );
  let text = new TextDecoder('utf-8', { fatal: false }).decode(totalBytes);
  if (text.startsWith('\uFEFF')) {
    text = text.slice(1);
  }
  return text;
}

export async function hydrateNativeObsidianCollection(
  raw: SafObsidianCollection,
  onProgress?: (done: number, total: number) => void
): Promise<{
  vaultName: string;
  files: { relativePath: string; name: string; content: string; lastModified: number }[];
  mediaFiles: ObsidianMediaFileEntry[];
  skippedBinaryCount: number;
  skippedHiddenCount: number;
  skippedErrorCount: number;
}> {
  const entries = Array.isArray(raw.markdownFiles) ? raw.markdownFiles : [];
  const rawMediaEntries = Array.isArray(raw.mediaFiles) ? raw.mediaFiles : [];
  const total = entries.length + rawMediaEntries.length;
  const files: { relativePath: string; name: string; content: string; lastModified: number }[] = [];
  const mediaFiles: ObsidianMediaFileEntry[] = [];
  let skippedErrorCount = raw.skippedErrorCount ?? 0;

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    try {
      let content = typeof entry.content === 'string' ? entry.content : null;
      if (content === null && entry.uri) {
        content = await readUtf8UriViaNativeRange(entry.uri, entry.fileSizeBytes || 0);
      }
      if (typeof content !== 'string') {
        skippedErrorCount += 1;
      } else {
        files.push({
          relativePath: entry.relativePath || entry.name,
          name: entry.name,
          content,
          lastModified: Number.isFinite(entry.lastModified) ? entry.lastModified : Date.now(),
        });
      }
    } catch {
      skippedErrorCount += 1;
    }
    if ((i + 1) % 10 === 0 || i + 1 === total) {
      onProgress?.(i + 1, total);
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
  }

  for (let j = 0; j < rawMediaEntries.length; j++) {
    const m = rawMediaEntries[j];
    const doneIdx = entries.length + j + 1;
    try {
      const classified = classifyNoteMediaFile(m.name, m.mimeType);
      if (!classified || !m.uri || (m.fileSizeBytes || 0) > MAX_NOTE_MEDIA_FILE_BYTES) {
        skippedErrorCount += 1;
      } else {
        const bytes = await readBinaryUriViaNativeRange(
          m.uri,
          m.fileSizeBytes || 0,
          MAX_NOTE_MEDIA_FILE_BYTES
        );
        const blob = new Blob([new Uint8Array(bytes)], { type: classified.mimeType });
        mediaFiles.push({
          relativePath: m.relativePath || m.name,
          name: m.name,
          kind: classified.kind,
          mimeType: classified.mimeType,
          sizeBytes: blob.size,
          lastModified: Number.isFinite(m.lastModified) ? m.lastModified : Date.now(),
          blob,
        });
      }
    } catch {
      skippedErrorCount += 1;
    }
    if (doneIdx % 6 === 0 || doneIdx === total) {
      onProgress?.(doneIdx, total);
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
  }

  return {
    vaultName: raw.vaultName || 'Obsidian Vault',
    files,
    mediaFiles,
    skippedBinaryCount: raw.skippedBinaryCount ?? 0,
    skippedHiddenCount: raw.skippedHiddenCount ?? 0,
    skippedErrorCount,
  };
}

export async function pickObsidianVaultFolderViaNativeSaf(
  onProgress?: (done: number, total: number) => void
) {
  if (!isNativeAndroid() || typeof SafPdfPlugin.pickObsidianVaultFolder !== 'function') {
    throw new Error('Native Android vault picker is unavailable on this platform.');
  }
  const raw = await SafPdfPlugin.pickObsidianVaultFolder();
  return hydrateNativeObsidianCollection(raw, onProgress);
}

export async function pickObsidianMarkdownFilesViaNativeSaf(
  onProgress?: (done: number, total: number) => void
) {
  if (!isNativeAndroid() || typeof SafPdfPlugin.pickObsidianMarkdownFiles !== 'function') {
    throw new Error('Native Android markdown picker is unavailable on this platform.');
  }
  const raw = await SafPdfPlugin.pickObsidianMarkdownFiles();
  return hydrateNativeObsidianCollection(raw, onProgress);
}



