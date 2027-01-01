import { checkArchiveSize, checkJsonSize, decodeArchive, MAX_WORKSPACE_EXPANDED, readCompressedWorkspace } from './archiveInput';
import type {
  BookAbbreviationEntry,
  PdfAnnotation,
  ReadingSessionLog,
  StudyCard,
  StudyNote,
  StudyNoteFolder,
  StudyNotebook,
  StudyNoteMediaMeta,
  TextbookMeta,
  TopicSection,
} from '../types/vade';
import { mergeBookBookmarks } from './readerBookmarks';
import {
  validateIndexBackupBooks,
  type VadeIndexBackupBook,
} from './searchIndexBackup';
import {
  CURRENT_INDEX_VERSION,
  type IndexedPageTextEntry,
} from './searchIndexEngine';
import {
  mergeCustomPronunciationLists,
  sanitizeCustomPronunciationRules,
  type CustomPronunciationRule,
} from './speechPreferences';
import { normalizeNoteAppearance } from './noteAppearance';
import { validateStudy, type PortableStudy } from './portableStudy';
import {
  mergeOcrCorrections,
  validateOcrCorrections,
  type DurableOcrCorrection,
} from './ocrCorrections';

export interface VadeWorkspaceSnapshot {
  studyPreferences?: PortableStudy;
  books: TextbookMeta[];
  annotations: PdfAnnotation[];
  cards: StudyCard[];
  logs: ReadingSessionLog[];
  /** Optional custom color-coded standalone study notebooks. */
  studyNotebooks?: StudyNotebook[];
  /** Optional nested study note folders. */
  studyNoteFolders?: StudyNoteFolder[];
  /** Optional Obsidian-style standalone personal study notes & daily logs. */
  studyNotes?: StudyNote[];
  /** Optional metadata records for embedded Study Note media assets. */
  noteMediaMeta?: StudyNoteMediaMeta[];
  /** Optional map of `noteMediaId` -> base64 data URL for offline backup/restore of note attachments. */
  noteMedia?: Record<string, string>;
  /** Optional map of `imageBlobId` -> base64 data URL (image/webp or image/png) for lossless backup of diagram cards. */
  cardImages?: Record<string, string>;
  /** Optional portable offline search index books (opt-in on full backups; omitted from lightweight sync packages). */
  searchIndex?: VadeIndexBackupBook[];
  /** Optional custom medical pronunciation overrides from Voice & Read Aloud preferences. */
  speechCustomRules?: CustomPronunciationRule[];
  /** Durable user-approved OCR corrections & rollback snapshots (independent of optional `searchIndex`). */
  ocrCorrections?: DurableOcrCorrection[];
}

export interface VadeBackupPayload extends VadeWorkspaceSnapshot {
  app: 'vade';
  schemaVersion: 1;
  exportedAt: number;
}

/** Sync already reconciled the records, but does not own local binary stores or indexes. */
export type RestoreMode = 'merge' | 'replace' | 'sync';

/**
 * Formats a local filesystem-safe timestamp (`YYYY-MM-DD_HH-mm-ss`) for backup filenames
 * so multiple exports on the same day are distinguishable by exact date and time.
 */
export function formatBackupTimestampSlug(nowMs: number = Date.now()): string {
  const d = new Date(nowMs);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${y}-${m}-${day}_${hh}-${mm}-${ss}`;
}

export function buildVadeBackupPayload(
  snapshot: VadeWorkspaceSnapshot,
  nowMs: number = Date.now()
): VadeBackupPayload {
  return {
    app: 'vade',
    schemaVersion: 1,
    exportedAt: nowMs,
    ...(snapshot.studyPreferences && {studyPreferences:validateStudy(snapshot.studyPreferences)}),
    books: snapshot.books,
    annotations: snapshot.annotations,
    cards: snapshot.cards,
    logs: snapshot.logs,
    ...(snapshot.studyNotebooks && snapshot.studyNotebooks.length > 0
      ? { studyNotebooks: snapshot.studyNotebooks }
      : {}),
    ...(snapshot.studyNoteFolders && snapshot.studyNoteFolders.length > 0
      ? { studyNoteFolders: snapshot.studyNoteFolders }
      : {}),
    ...(snapshot.studyNotes && snapshot.studyNotes.length > 0
      ? { studyNotes: snapshot.studyNotes }
      : {}),
    ...(snapshot.noteMediaMeta && snapshot.noteMediaMeta.length > 0
      ? { noteMediaMeta: snapshot.noteMediaMeta }
      : {}),
    ...(snapshot.noteMedia && Object.keys(snapshot.noteMedia).length > 0
      ? { noteMedia: snapshot.noteMedia }
      : {}),
    ...(snapshot.cardImages && Object.keys(snapshot.cardImages).length > 0
      ? { cardImages: snapshot.cardImages }
      : {}),
    ...(snapshot.searchIndex && snapshot.searchIndex.length > 0
      ? { searchIndex: snapshot.searchIndex }
      : {}),
    ...(snapshot.speechCustomRules && snapshot.speechCustomRules.length > 0
      ? { speechCustomRules: sanitizeCustomPronunciationRules(snapshot.speechCustomRules) }
      : {}),
    ...(snapshot.ocrCorrections && snapshot.ocrCorrections.length > 0
      ? { ocrCorrections: snapshot.ocrCorrections }
      : {}),
  };
}

export function serializeVadeBackup(
  snapshot: VadeWorkspaceSnapshot,
  nowMs: number = Date.now()
): string {
  const payload = buildVadeBackupPayload(snapshot, nowMs);
  // Pretty-printing 15,000+ indexed pages doubles string size & memory; keep compact when searchIndex is included
  const text = JSON.stringify(payload, null, payload.searchIndex?.length ? undefined : 2);
  checkJsonSize(text);
  return text;
}

/**
 * Streams a Full Workspace Backup or Cross-Device Sync Package (including diagram `cardImages`
 * and optional per-book `searchIndex`) directly into a UTF-8 chunk sink without ever loading
 * all indexed pages or allocating one giant JSON string.
 */
export async function streamSerializeVadeBackupToSink(
  snapshot: Omit<VadeWorkspaceSnapshot, 'searchIndex'>,
  onChunk: (chunk: Uint8Array) => Promise<void> | void,
  options?: {
    nowMs?: number;
    stripDeviceSafFields?: boolean;
    streamCardImages?: {
      blobs: Record<string, Blob>;
      encodeBlob: (blob: Blob) => Promise<string>;
      onImageProgress?: (done: number, total: number) => void;
    };
    streamNoteMedia?: {
      blobs: Record<string, Blob>;
      encodeBlob: (blob: Blob) => Promise<string>;
      onMediaProgress?: (done: number, total: number) => void;
    };
    loadBookPages?: (bookId: string) => Promise<IndexedPageTextEntry[]>;
    pagesPerChunk?: number;
    expandedLimit?: number;
    onIndexProgress?: (booksDone: number, totalBooks: number, pagesExported: number) => void;
  }
): Promise<{ bytesWritten: number; exportedIndexPages: number; exportedIndexBooks: number }> {
  const encoder = new TextEncoder();
  let bytesWritten = 0;
  const emit = async (text: string) => {
    if (!text) return;
    const bytes = encoder.encode(text);
    bytesWritten += bytes.byteLength;
    checkArchiveSize(bytesWritten, options?.expandedLimit);
    await onChunk(bytes);
  };

  const nowMs = options?.nowMs ?? Date.now();
  const exportBooks = options?.stripDeviceSafFields
    ? snapshot.books.map((book) => {
        const { nativeSafUri: _uri, nativeSafWritable: _writable, ...portable } = book;
        return portable;
      })
    : snapshot.books;

  // Emit core workspace metadata and arrays incrementally
  await emit(`{"app":"vade","schemaVersion":1,"exportedAt":${nowMs},"books":`);
  await emit(JSON.stringify(exportBooks));
  await emit(',"annotations":');
  await emit(JSON.stringify(snapshot.annotations));
  await emit(',"cards":');
  await emit(JSON.stringify(snapshot.cards));
  await emit(',"logs":');
  await emit(JSON.stringify(snapshot.logs));
  if (snapshot.studyNotebooks && snapshot.studyNotebooks.length > 0) {
    await emit(',"studyNotebooks":');
    await emit(JSON.stringify(snapshot.studyNotebooks));
  }
  if (snapshot.studyNoteFolders && snapshot.studyNoteFolders.length > 0) {
    await emit(',"studyNoteFolders":');
    await emit(JSON.stringify(snapshot.studyNoteFolders));
  }
  if (snapshot.studyNotes && snapshot.studyNotes.length > 0) {
    await emit(',"studyNotes":');
    await emit(JSON.stringify(snapshot.studyNotes));
  }
  if (snapshot.noteMediaMeta && snapshot.noteMediaMeta.length > 0) {
    await emit(',"noteMediaMeta":');
    await emit(JSON.stringify(snapshot.noteMediaMeta));
  }
  if (snapshot.studyPreferences) {
    await emit(',"studyPreferences":');
    await emit(JSON.stringify(validateStudy(snapshot.studyPreferences)));
  }
  if (snapshot.speechCustomRules && snapshot.speechCustomRules.length > 0) {
    await emit(',"speechCustomRules":');
    await emit(JSON.stringify(sanitizeCustomPronunciationRules(snapshot.speechCustomRules)));
  }
  if (snapshot.ocrCorrections && snapshot.ocrCorrections.length > 0) {
    await emit(',"ocrCorrections":');
    await emit(JSON.stringify(snapshot.ocrCorrections));
  }

  // Stream diagram cardImages one entry at a time so base64 payloads never accumulate in a single string
  if (options?.streamCardImages) {
    const entries = Object.entries(options.streamCardImages.blobs);
    let openedImages = false;
    for (let i = 0; i < entries.length; i++) {
      const [id, blob] = entries[i];
      checkArchiveSize(bytesWritten + 4 * Math.ceil(blob.size / 3), options.expandedLimit);
      const dataUrl = await options.streamCardImages.encodeBlob(blob);
      if (!openedImages) {
        await emit(',"cardImages":{');
        openedImages = true;
      } else {
        await emit(',');
      }
      await emit(`${JSON.stringify(id)}:${JSON.stringify(dataUrl)}`);
      options.streamCardImages.onImageProgress?.(i + 1, entries.length);
    }
    if (openedImages) {
      await emit('}');
    }
  } else if (snapshot.cardImages && Object.keys(snapshot.cardImages).length > 0) {
    const entries = Object.entries(snapshot.cardImages);
    await emit(',"cardImages":{');
    for (let i = 0; i < entries.length; i++) {
      const [id, dataUrl] = entries[i];
      await emit(`${i > 0 ? ',' : ''}${JSON.stringify(id)}:${JSON.stringify(dataUrl)}`);
    }
    await emit('}');
  }

  // Stream noteMedia blobs incrementally so large study attachments do not create a single giant string
  if (options?.streamNoteMedia) {
    const entries = Object.entries(options.streamNoteMedia.blobs);
    let openedMedia = false;
    for (let i = 0; i < entries.length; i++) {
      const [id, blob] = entries[i];
      checkArchiveSize(bytesWritten + 4 * Math.ceil(blob.size / 3), options.expandedLimit);
      const dataUrl = await options.streamNoteMedia.encodeBlob(blob);
      if (!openedMedia) {
        await emit(',"noteMedia":{');
        openedMedia = true;
      } else {
        await emit(',');
      }
      await emit(`${JSON.stringify(id)}:${JSON.stringify(dataUrl)}`);
      options.streamNoteMedia.onMediaProgress?.(i + 1, entries.length);
    }
    if (openedMedia) {
      await emit('}');
    }
  } else if (snapshot.noteMedia && Object.keys(snapshot.noteMedia).length > 0) {
    const entries = Object.entries(snapshot.noteMedia);
    await emit(',"noteMedia":{');
    for (let i = 0; i < entries.length; i++) {
      const [id, dataUrl] = entries[i];
      await emit(`${i > 0 ? ',' : ''}${JSON.stringify(id)}:${JSON.stringify(dataUrl)}`);
    }
    await emit('}');
  }

  let exportedIndexBooks = 0;
  let exportedIndexPages = 0;

  if (options?.loadBookPages) {
    const pagesPerChunk = Math.max(25, options.pagesPerChunk ?? 150);
    let openedArray = false;

    for (let bi = 0; bi < snapshot.books.length; bi++) {
      const book = snapshot.books[bi];
      const rawEntries = await options.loadBookPages(book.id);
      if (!rawEntries || rawEntries.length === 0) {
        options.onIndexProgress?.(bi + 1, snapshot.books.length, exportedIndexPages);
        continue;
      }

      if (!openedArray) {
        await emit(',"searchIndex":[');
        openedArray = true;
      } else {
        await emit(',');
      }

      const sorted = [...rawEntries].sort((a, b) => a.pageNumber - b.pageNumber);
      let minVersion = CURRENT_INDEX_VERSION;
      for (let i = 0; i < sorted.length; i++) {
        const v = sorted[i].indexVersion ?? 1;
        if (v < minVersion) minVersion = v;
      }

      await emit(
        `{"bookId":${JSON.stringify(book.id)},"title":${JSON.stringify(book.title)},"fileName":${JSON.stringify(book.fileName)},"fileSizeBytes":${Number.isFinite(book.fileSizeBytes) ? book.fileSizeBytes : 0},"totalPages":${Number.isFinite(book.totalPages) ? book.totalPages : sorted.length},"indexVersion":${minVersion},"pages":[`
      );

      for (let pi = 0; pi < sorted.length; pi += pagesPerChunk) {
        const end = Math.min(sorted.length, pi + pagesPerChunk);
        let sliceStr = '';
        for (let j = pi; j < end; j++) {
          const entry = sorted[j];
          const compact = {
            p: entry.pageNumber,
            t: entry.text ?? '',
            ...(entry.isReferencePage ? { r: 1 as const } : {}),
            ...(entry.ocr ? { o: 1 as const } : {}),
            ...(entry.correctedAt && {correctedAt:entry.correctedAt}),
          };
          if (j > 0) sliceStr += ',';
          sliceStr += JSON.stringify(compact);
        }
        await emit(sliceStr);
      }

      await emit(']}');
      exportedIndexBooks++;
      exportedIndexPages += sorted.length;
      options.onIndexProgress?.(bi + 1, snapshot.books.length, exportedIndexPages);
    }

    if (openedArray) {
      await emit(']');
    }
  }

  await emit('}');

  return { bytesWritten, exportedIndexPages, exportedIndexBooks };
}

/**
 * Streams a combined workspace + optional search-index backup through `CompressionStream('gzip')`
 * directly into `onChunk`, producing a compact `.vade.json.gz` archive (~70-75% smaller than JSON)
 * without holding the entire uncompressed payload in JS or Android Java heap. Falls back cleanly
 * to uncompressed UTF-8 `.json` only if `CompressionStream` is unavailable.
 */
export async function streamSerializeVadeBackupToGzipSink(
  snapshot: Omit<VadeWorkspaceSnapshot, 'searchIndex'>,
  onChunk: (chunk: Uint8Array) => Promise<void> | void,
  options?: Parameters<typeof streamSerializeVadeBackupToSink>[2] & {
    preferGzip?: boolean;
  }
): Promise<{
  bytesWritten: number;
  exportedIndexPages: number;
  exportedIndexBooks: number;
  compressed: boolean;
  mimeType: string;
  extension: string;
}> {
  const wantGzip = (options?.preferGzip ?? true) && typeof CompressionStream === 'function';
  let gzipStream: CompressionStream | null = null;
  if (wantGzip) {
    try {
      gzipStream = new CompressionStream('gzip');
    } catch {
      gzipStream = null;
    }
  }

  if (gzipStream) {
    const cs = gzipStream;
    const writer = cs.writable.getWriter();
    const reader = cs.readable.getReader();
    let bytesWritten = 0;
    let stats = { bytesWritten: 0, exportedIndexPages: 0, exportedIndexBooks: 0 };

    const pumpInput = (async () => {
      try {
        stats = await streamSerializeVadeBackupToSink(
          snapshot,
          async (chunk) => {
            if (chunk.byteLength > 0) {
              await writer.write(chunk as unknown as BufferSource);
            }
          },
          {...options, expandedLimit: MAX_WORKSPACE_EXPANDED}
        );
        await writer.close();
      } catch (err) {
        await writer.abort(err).catch(() => {});
        throw err;
      }
    })();

    const pumpOutput = (async () => {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value && value.byteLength > 0) {
          bytesWritten += value.byteLength;
          checkArchiveSize(bytesWritten);
          await onChunk(value);
        }
      }
    })();

    try {
      await Promise.all([pumpInput, pumpOutput]);
    } catch (error) {
      void reader.cancel(error).catch(() => {});
      throw error;
    }

    return {
      bytesWritten,
      exportedIndexPages: stats.exportedIndexPages,
      exportedIndexBooks: stats.exportedIndexBooks,
      compressed: true,
      mimeType: 'application/gzip',
      extension: '.vade.json.gz',
    };
  }

  const rawStats = await streamSerializeVadeBackupToSink(snapshot, onChunk, options);
  return {
    bytesWritten: rawStats.bytesWritten,
    exportedIndexPages: rawStats.exportedIndexPages,
    exportedIndexBooks: rawStats.exportedIndexBooks,
    compressed: false,
    mimeType: 'application/json;charset=utf-8',
    extension: '.json',
  };
}

const SAFE_RASTER_IMAGE_DATA_URL_RE = /^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i;
const SAFE_NOTE_MEDIA_DATA_URL_RE =
  /^data:(?:image\/(?:png|jpeg|jpg|webp|gif|svg\+xml|bmp|avif)|audio\/(?:mpeg|mp3|wav|x-wav|mp4|ogg|aac|flac|webm)|video\/(?:mp4|webm|quicktime|ogg)|application\/pdf);base64,[A-Za-z0-9+/=\s]+$/i;
const FORBIDDEN_OBJECT_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function validId(value: unknown): value is string {
  return typeof value === 'string' && !!value.trim() &&
    !FORBIDDEN_OBJECT_KEYS.has(value) && !Object.hasOwn(Object.prototype, value);
}

function checkRecords(records: unknown, label: string) {
  if (!Array.isArray(records)) throw new Error(`Backup contains an invalid ${label} section.`);
  const seen = new Set<string>();
  for (const record of records) {
    if (!validId(record?.id) || seen.has(record.id)) {
      throw new Error(`Backup contains an invalid ${label} ID or duplicate record.`);
    }
    seen.add(record.id);
    for (const key of ['addedAt', 'createdAt', 'updatedAt', 'lastOpenedAt', 'lastReviewedAt', 'completedAt']) {
      if (record[key] != null && !Number.isFinite(record[key])) {
        throw new Error(`Backup contains an invalid ${label} timestamp.`);
      }
    }
  }
}

function sanitizeHttpSources(
  sources: unknown
): Array<{ title: string; uri: string }> | undefined {
  if (!Array.isArray(sources)) return undefined;
  return sources.filter((entry): entry is { title: string; uri: string } => {
    if (!entry || typeof entry !== 'object') return false;
    const rec = entry as { title?: unknown; uri?: unknown };
    if (typeof rec.title !== 'string' || typeof rec.uri !== 'string') return false;
    try {
      const parsed = new URL(rec.uri);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      return false;
    }
  });
}

/**
 * Parses and validates a JSON backup file produced by Vade.
 * Throws a human-readable Error if the file is corrupted or from an incompatible format.
 */
export function parseAndValidateVadeBackup(rawJson: string): VadeBackupPayload {
  if (typeof rawJson === 'string') checkJsonSize(rawJson);
  const cleaned = typeof rawJson === 'string' ? rawJson.replace(/^\uFEFF/, '').trim() : '';
  if (!cleaned) {
    throw new Error('Selected backup file is empty.');
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error('This file is not valid JSON.');
  }

  return validateVadeBackup(parsed);
}

export function validateVadeBackup(parsed: unknown): VadeBackupPayload {
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Backup file is empty or malformed.');
  }

  const obj = parsed as Record<string, unknown>;
  if (obj.app === 'vade-index') {
    throw new Error(
      'This is a standalone Search Index Backup. Use Restore Index in Search Index & Storage instead.'
    );
  }
  if (obj.app !== 'vade' || (obj.schemaVersion !== 1 && obj.schemaVersion !== '1')) {
    throw new Error('Unsupported backup format. Please select a Vade backup JSON file.');
  }
  const rawLogs = obj.logs === undefined ? [] : obj.logs;
  if (
    !Array.isArray(obj.books) ||
    !Array.isArray(obj.annotations) ||
    !Array.isArray(obj.cards) ||
    !Array.isArray(rawLogs)
  ) {
    throw new Error('Backup file is missing required library, annotation, card, or log sections.');
  }

  checkRecords(obj.books, 'textbook');
  checkRecords(obj.annotations, 'annotation');
  checkRecords(obj.cards, 'flashcard');
  checkRecords(rawLogs, 'reading log');
  for (const section of ['studyNotebooks', 'studyNoteFolders', 'studyNotes', 'noteMediaMeta']) {
    if (obj[section] !== undefined) checkRecords(obj[section], section);
  }
  for (const section of ['noteMedia', 'cardImages']) {
    const value = obj[section];
    if (value !== undefined && (!value || typeof value !== 'object' || Array.isArray(value))) {
      throw new Error(`Backup contains an invalid ${section} section.`);
    }
  }
  const sanitizedBooks: TextbookMeta[] = [];
  for (const b of obj.books) {
    if (
      !b ||
      typeof b !== 'object' ||
      typeof b.fileName !== 'string' ||
      !Number.isSafeInteger(b.fileSizeBytes) || b.fileSizeBytes < 0 ||
      !Number.isSafeInteger(b.totalPages) || b.totalPages < 0 ||
      typeof (b as TextbookMeta).title !== 'string' ||
      !Array.isArray((b as TextbookMeta).topics)
    ) {
      throw new Error('Backup contains an invalid textbook entry.');
    }
    // Only the device's local library or an explicit picker can grant access to a file.
    const { nativeSafUri: _uri, nativeSafWritable: _writable, ...book } = b as TextbookMeta;
    checkRecords(book.topics, 'topic');
    for (const topic of book.topics) {
      if (typeof topic.title !== 'string' || !Number.isSafeInteger(topic.startPage) ||
          !Number.isSafeInteger(topic.endPage) || topic.startPage < 1 || topic.endPage < topic.startPage) {
        throw new Error('Backup contains an invalid topic range or title.');
      }
    }
    if (book.visitedPages !== undefined && (!Array.isArray(book.visitedPages) ||
        book.visitedPages.some((page) => !Number.isSafeInteger(page) || page < 1))) {
      throw new Error('Backup contains invalid visited pages.');
    }
    if (book.bookmarks !== undefined) checkRecords(book.bookmarks, 'bookmark');
    if (book.abbreviations !== undefined) checkRecords(book.abbreviations, 'abbreviation');
    for (const tags of [book.subjects, book.rotationTags]) {
      if (tags !== undefined && (!Array.isArray(tags) || tags.some((tag) => typeof tag !== 'string'))) {
        throw new Error('Backup contains invalid textbook tags.');
      }
    }
    if (book.bookInfo && typeof book.bookInfo === 'object') {
      const safeSources = sanitizeHttpSources(book.bookInfo.sources);
      book.bookInfo = {
        ...book.bookInfo,
        sources: safeSources ?? [],
      };
    }
    if (book.aiProfile && typeof book.aiProfile === 'object') {
      const safeSources = sanitizeHttpSources(book.aiProfile.sources);
      book.aiProfile = {
        ...book.aiProfile,
        sources: safeSources ?? [],
      };
    }
    sanitizedBooks.push(book);
  }
  for (const a of obj.annotations) {
    if (
      !a ||
      typeof a !== 'object' ||
      !validId(a.bookId) || !Number.isSafeInteger(a.pageNumber) || a.pageNumber < 1 ||
      !['highlight', 'underline', 'ink', 'note'].includes(a.kind) ||
      !Array.isArray(a.rects) || a.rects.some((rect: PdfAnnotation['rects'][number]) =>
        !rect || ![rect.x1, rect.x2, rect.y1, rect.y2].every(Number.isFinite)) ||
      (a.strokes !== undefined && (!Array.isArray(a.strokes) ||
        a.strokes.some((stroke: unknown) => !Array.isArray(stroke) ||
          stroke.some((point) => !Number.isFinite(point?.x) || !Number.isFinite(point?.y))))) ||
      (a.strokeWidth !== undefined && (!Number.isFinite(a.strokeWidth) || a.strokeWidth <= 0)) ||
      (a.noteText != null && typeof a.noteText !== 'string') ||
      (a.selectedText != null && typeof a.selectedText !== 'string')
    ) {
      throw new Error('Backup contains an invalid annotation entry.');
    }
  }
  for (const c of obj.cards) {
    if (typeof c.front !== 'string' || typeof c.back !== 'string' ||
        (c.imageBlobId != null && !validId(c.imageBlobId))) {
      throw new Error('Backup contains an invalid flashcard entry.');
    }
  }
  for (const l of rawLogs) {
    if (
      !l ||
      typeof l !== 'object' ||
      !validId(l.bookId)
    ) {
      throw new Error('Backup contains an invalid reading log entry.');
    }
  }

  let cardImages: Record<string, string> | undefined;
  if (obj.cardImages && typeof obj.cardImages === 'object' && !Array.isArray(obj.cardImages)) {
    const cleanImages: Record<string, string> = Object.create(null) as Record<string, string>;
    for (const [key, val] of Object.entries(obj.cardImages as Record<string, unknown>)) {
      if (
        typeof key === 'string' &&
        key.length > 0 &&
        !FORBIDDEN_OBJECT_KEYS.has(key) &&
        typeof val === 'string' &&
        SAFE_RASTER_IMAGE_DATA_URL_RE.test(val)
      ) {
        cleanImages[key] = val;
      } else if (obj.cards.some((card) => card.imageBlobId === key)) {
        throw new Error('Backup contains an invalid referenced card image.');
      }
    }
    if (Object.keys(cleanImages).length > 0) {
      cardImages = cleanImages;
    }
  }

  let searchIndex: VadeIndexBackupBook[] | undefined;
  if (obj.searchIndex !== undefined) {
    searchIndex = validateIndexBackupBooks(obj.searchIndex);
  }

  const speechCustomRules = sanitizeCustomPronunciationRules(obj.speechCustomRules);
  let ocrCorrections: DurableOcrCorrection[] | undefined;
  if (obj.ocrCorrections !== undefined) {
    ocrCorrections = validateOcrCorrections(obj.ocrCorrections);
  }

  const studyNotebooks: StudyNotebook[] | undefined = Array.isArray(obj.studyNotebooks)
    ? obj.studyNotebooks.filter(
        (nb): nb is StudyNotebook =>
          Boolean(nb) &&
          typeof nb === 'object' &&
          typeof (nb as StudyNotebook).id === 'string' &&
          typeof (nb as StudyNotebook).name === 'string'
      )
    : undefined;

  const studyNoteFolders: StudyNoteFolder[] | undefined = Array.isArray(obj.studyNoteFolders)
    ? obj.studyNoteFolders.filter(
        (f): f is StudyNoteFolder =>
          Boolean(f) &&
          typeof f === 'object' &&
          typeof (f as StudyNoteFolder).id === 'string' &&
          typeof (f as StudyNoteFolder).name === 'string'
      )
    : undefined;

  if (Array.isArray(obj.studyNotes)) {
    for (const note of obj.studyNotes) {
      if (typeof note.content !== 'string' || (note.bookCitations !== undefined &&
          (!Array.isArray(note.bookCitations) || note.bookCitations.some((c: StudyNote['bookCitations'][number]) =>
            !c || !validId(c.bookId) || typeof c.bookTitle !== 'string' || !Number.isSafeInteger(c.pageNumber) ||
            (c.source !== undefined && (!c.source || typeof c.source.fileName!=='string' ||
              !Number.isSafeInteger(c.source.bytes) || !Number.isSafeInteger(c.source.capturedAt) ||
              (c.source.edition!==undefined && typeof c.source.edition!=='string') ||
              (c.source.ocr!==undefined && typeof c.source.ocr!=='boolean'))))))) {
        throw new Error('Backup contains invalid study note content or citation.');
      }
    }
  }
  const studyNotes: StudyNote[] | undefined = Array.isArray(obj.studyNotes)
    ? obj.studyNotes
        .filter(
          (n): n is StudyNote =>
            Boolean(n) &&
            typeof n === 'object' &&
            typeof (n as StudyNote).id === 'string' &&
            typeof (n as StudyNote).title === 'string'
        )
        .map((n) => ({
          ...n,
          content: n.content,
          tags: Array.isArray(n.tags)
            ? n.tags.filter((t): t is string => typeof t === 'string')
            : [],
          bookCitations: Array.isArray(n.bookCitations) ? n.bookCitations : [],
          ...(n.appearance && typeof n.appearance === 'object'
            ? { appearance: normalizeNoteAppearance(n.appearance) }
            : { appearance: undefined }),
          createdAt: n.createdAt ?? 0,
          updatedAt: n.updatedAt ?? n.createdAt ?? 0,
        }))
    : undefined;

  let noteMedia: Record<string, string> | undefined;
  if (obj.noteMedia && typeof obj.noteMedia === 'object' && !Array.isArray(obj.noteMedia)) {
    const cleanMedia: Record<string, string> = Object.create(null) as Record<string, string>;
    for (const [key, val] of Object.entries(obj.noteMedia as Record<string, unknown>)) {
      if (
        typeof key === 'string' &&
        key.length > 0 &&
        !FORBIDDEN_OBJECT_KEYS.has(key) &&
        typeof val === 'string' &&
        SAFE_NOTE_MEDIA_DATA_URL_RE.test(val)
      ) {
        cleanMedia[key] = val;
      } else if (Array.isArray(obj.noteMediaMeta) && obj.noteMediaMeta.some((m) => m.id === key)) {
        throw new Error('Backup contains an invalid referenced note attachment.');
      }
    }
    if (Object.keys(cleanMedia).length > 0) {
      noteMedia = cleanMedia;
    }
  }

  const noteMediaMeta: StudyNoteMediaMeta[] | undefined = Array.isArray(obj.noteMediaMeta)
    ? obj.noteMediaMeta.filter(
        (m): m is StudyNoteMediaMeta =>
          Boolean(m) &&
          typeof m === 'object' &&
          typeof (m as StudyNoteMediaMeta).id === 'string' &&
          typeof (m as StudyNoteMediaMeta).fileName === 'string' &&
          ((m as StudyNoteMediaMeta).kind === 'image' ||
            (m as StudyNoteMediaMeta).kind === 'audio' ||
            (m as StudyNoteMediaMeta).kind === 'video' ||
            (m as StudyNoteMediaMeta).kind === 'pdf')
      )
    : undefined;

  // Silently filtering a bad row would turn a replace or WebDAV upload into a deletion.
  for (const [key, clean] of Object.entries({ studyNotebooks, studyNoteFolders, studyNotes, noteMediaMeta })) {
    if (Array.isArray(obj[key]) && obj[key].length !== clean?.length) {
      throw new Error(`Backup contains an invalid ${key} record.`);
    }
  }
  return {
    app: 'vade',
    schemaVersion: 1,
    exportedAt: typeof obj.exportedAt === 'number' ? obj.exportedAt : Date.now(),
    ...(obj.studyPreferences !== undefined && {studyPreferences:validateStudy(obj.studyPreferences)}),
    books: sanitizedBooks,
    annotations: obj.annotations as PdfAnnotation[],
    cards: obj.cards as StudyCard[],
    logs: rawLogs as ReadingSessionLog[],
    ...(studyNotebooks && studyNotebooks.length > 0 ? { studyNotebooks } : {}),
    ...(studyNoteFolders && studyNoteFolders.length > 0 ? { studyNoteFolders } : {}),
    ...(studyNotes && studyNotes.length > 0 ? { studyNotes } : {}),
    ...(noteMediaMeta && noteMediaMeta.length > 0 ? { noteMediaMeta } : {}),
    ...(noteMedia ? { noteMedia } : {}),
    ...(cardImages ? { cardImages } : {}),
    ...(searchIndex ? { searchIndex } : {}),
    ...(speechCustomRules.length > 0 ? { speechCustomRules } : {}),
    ...(ocrCorrections && ocrCorrections.length > 0 ? { ocrCorrections } : {}),
  };
}

/**
 * Parses and validates either a plain UTF-8 `.json` Vade backup or a gzip-compressed
 * `.vade.json.gz` combined workspace archive.
 */
export async function parseAndValidateVadeBackupInput(
  input: string | Uint8Array | ArrayBuffer
): Promise<VadeBackupPayload> {
  if (typeof input !== 'string') {
    const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
    if (bytes[0] === 0x1f && bytes[1] === 0x8b) {
      return validateVadeBackup(await readCompressedWorkspace(bytes));
    }
  }
  return parseAndValidateVadeBackup(await decodeArchive(input));
}

/**
 * Reads a browser File as UTF-8 text with a FileReader fallback for older Android/HarmonyOS WebViews.
 */
export async function readFileAsUtf8Text(file: File): Promise<string> {
  if (typeof file.text === 'function') {
    try {
      return await file.text();
    } catch {
      // Fall back to FileReader below
    }
  }
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(reader.error ?? new Error('Unable to read selected file.'));
    reader.readAsText(file, 'utf-8');
  });
}

/**
 * Triggers a reliable browser JSON download by mounting the anchor to document.body
 * and deferring Blob URL revocation so Safari, Firefox, and mobile Chrome finish reading the blob.
 */
export function triggerWebJsonDownload(fileName: string, jsonText: string): void {
  const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 15_000);
}

function mergeTopicSections(existing: TopicSection[], incoming: TopicSection[]): TopicSection[] {
  const incomingById = new Map(incoming.map((t) => [t.id, t]));
  const merged = existing.map((cur) => {
    const inc = incomingById.get(cur.id);
    if (!inc) return cur;
    incomingById.delete(cur.id);

    const curLast = cur.lastReadAt ?? 0;
    const incLast = inc.lastReadAt ?? 0;
    const useIncomingProgress =
      (inc.status === 'completed' && cur.status !== 'completed') ||
      incLast > curLast;

    const mergedTopicTags = Array.from(
      new Set([...(cur.rotationTags ?? []), ...(inc.rotationTags ?? [])])
    );

    const mergedAiBrief =
      (inc.aiBrief?.fetchedAt ?? 0) > (cur.aiBrief?.fetchedAt ?? 0)
        ? inc.aiBrief
        : cur.aiBrief ?? inc.aiBrief;

    const mergedMedicalContext =
      (inc.medicalContext?.fetchedAt ?? 0) > (cur.medicalContext?.fetchedAt ?? 0)
        ? inc.medicalContext
        : cur.medicalContext ?? inc.medicalContext;

    const mergedPassages =
      (inc.passages?.length ?? 0) > (cur.passages?.length ?? 0)
        ? inc.passages
        : cur.passages ?? inc.passages;

    const mergedSubSections =
      (inc.subSections?.length ?? 0) > (cur.subSections?.length ?? 0)
        ? inc.subSections
        : cur.subSections ?? inc.subSections;

    const mergedBreadcrumb =
      (cur.contextBreadcrumb?.length ?? 0) >= (inc.contextBreadcrumb?.length ?? 0)
        ? cur.contextBreadcrumb
        : inc.contextBreadcrumb;

    const mergedConcepts = Array.from(
      new Set([...(cur.keyConcepts ?? []), ...(inc.keyConcepts ?? [])])
    );

    return {
      ...cur,
      ...(mergedTopicTags.length > 0 ? { rotationTags: mergedTopicTags } : {}),
      ...(mergedBreadcrumb && mergedBreadcrumb.length > 0
        ? { contextBreadcrumb: mergedBreadcrumb }
        : {}),
      ...(cur.subject || inc.subject ? { subject: inc.subject ?? cur.subject } : {}),
      ...(cur.summary || inc.summary ? { summary: inc.summary ?? cur.summary } : {}),
      ...(mergedConcepts.length > 0 ? { keyConcepts: mergedConcepts } : {}),
      ...(mergedSubSections && mergedSubSections.length > 0
        ? { subSections: mergedSubSections }
        : {}),
      ...(mergedPassages && mergedPassages.length > 0 ? { passages: mergedPassages } : {}),
      ...(mergedMedicalContext ? { medicalContext: mergedMedicalContext } : {}),
      ...(mergedAiBrief ? { aiBrief: mergedAiBrief } : {}),
      ...(cur.localExcerpt || inc.localExcerpt
        ? { localExcerpt: cur.localExcerpt ?? inc.localExcerpt }
        : {}),
      ...(typeof cur.clinicalDensityScore === 'number' || typeof inc.clinicalDensityScore === 'number'
        ? { clinicalDensityScore: inc.clinicalDensityScore ?? cur.clinicalDensityScore }
        : {}),
      ...(cur.aimedPickReason || inc.aimedPickReason
        ? { aimedPickReason: inc.aimedPickReason ?? cur.aimedPickReason }
        : {}),
      ...(typeof cur.aiPriorityScore === 'number' || typeof inc.aiPriorityScore === 'number'
        ? { aiPriorityScore: inc.aiPriorityScore ?? cur.aiPriorityScore }
        : {}),
      ...(cur.aiPickReason || inc.aiPickReason
        ? { aiPickReason: inc.aiPickReason ?? cur.aiPickReason }
        : {}),
      ...(useIncomingProgress
        ? {
            status: inc.status,
            confidence: inc.confidence ?? cur.confidence,
            lastReadAt: inc.lastReadAt ?? cur.lastReadAt,
            nextDueAt: inc.nextDueAt ?? cur.nextDueAt,
            readCount: Math.max(cur.readCount, inc.readCount),
          }
        : {
            readCount: Math.max(cur.readCount, inc.readCount),
          }),
    };
  });

  for (const extra of incomingById.values()) {
    merged.push(extra);
  }
  return merged;
}

function mergeBookAbbreviations(
  existing?: BookAbbreviationEntry[],
  incoming?: BookAbbreviationEntry[]
): BookAbbreviationEntry[] {
  const byKey = new Map<string, BookAbbreviationEntry>();
  const keyOf = (entry: BookAbbreviationEntry) =>
    `${entry.matchCase ? entry.abbr : entry.abbr.toLowerCase()}::${entry.wholeWord ? '1' : '0'}`;

  for (const item of existing ?? []) {
    if (item && item.abbr && item.expansion) {
      byKey.set(keyOf(item), item);
    }
  }
  for (const item of incoming ?? []) {
    if (!item || !item.abbr || !item.expansion) continue;
    const key = keyOf(item);
    if (!byKey.has(key)) {
      byKey.set(key, item);
    }
  }
  return Array.from(byKey.values());
}

function mergeBookRecords(existing: TextbookMeta, incoming: TextbookMeta): TextbookMeta {
  const visitedSet = new Set<number>([
    ...(existing.visitedPages ?? []),
    ...(incoming.visitedPages ?? []),
  ]);
  const visitedPages = Array.from(visitedSet).sort((a, b) => a - b);
  const mergedBookTags = Array.from(
    new Set([...(existing.rotationTags ?? []), ...(incoming.rotationTags ?? [])])
  );
  const mergedSubjects = Array.from(
    new Set([...(existing.subjects ?? []), ...(incoming.subjects ?? [])])
  );
  const mergedAbbreviations = mergeBookAbbreviations(existing.abbreviations, incoming.abbreviations);
  const mergedBookmarks = mergeBookBookmarks(existing.bookmarks, incoming.bookmarks);
  const mergedAiProfile =
    (incoming.aiProfile?.fetchedAt ?? 0) > (existing.aiProfile?.fetchedAt ?? 0)
      ? incoming.aiProfile
      : existing.aiProfile ?? incoming.aiProfile;
  const mergedBookInfo =
    (incoming.bookInfo?.fetchedAt ?? 0) > (existing.bookInfo?.fetchedAt ?? 0)
      ? incoming.bookInfo
      : existing.bookInfo ?? incoming.bookInfo;
  const mergedEnrichmentMeta =
    (incoming.enrichmentMeta?.importedAt ?? 0) > (existing.enrichmentMeta?.importedAt ?? 0)
      ? incoming.enrichmentMeta
      : existing.enrichmentMeta ?? incoming.enrichmentMeta;

  return {
    ...existing,
    lastOpenedAt: Math.max(existing.lastOpenedAt ?? 0, incoming.lastOpenedAt ?? 0) || undefined,
    lastViewedPage:
      (incoming.lastOpenedAt ?? 0) > (existing.lastOpenedAt ?? 0)
        ? incoming.lastViewedPage ?? existing.lastViewedPage
        : existing.lastViewedPage ?? incoming.lastViewedPage,
    visitedPages,
    ...(mergedBookmarks.length > 0 ? { bookmarks: mergedBookmarks } : {}),
    topics: mergeTopicSections(existing.topics, incoming.topics),
    ...(mergedBookTags.length > 0 ? { rotationTags: mergedBookTags } : {}),
    ...(mergedSubjects.length > 0 ? { subjects: mergedSubjects } : {}),
    ...(mergedAbbreviations.length > 0 ? { abbreviations: mergedAbbreviations } : {}),
    ...(mergedEnrichmentMeta ? { enrichmentMeta: mergedEnrichmentMeta } : {}),
    ...(mergedBookInfo ? { bookInfo: mergedBookInfo } : {}),
    ...(mergedAiProfile ? { aiProfile: mergedAiProfile } : {}),
    nativeSafUri: existing.nativeSafUri ?? incoming.nativeSafUri,
    nativeSafWritable: existing.nativeSafWritable ?? incoming.nativeSafWritable,
  };
}

/**
 * Recomputes each textbook's `unsavedAnnotationCount` from the authoritative annotations array
 * so backup restores, cross-device merges, and deletions never leave stale counts.
 */
export function reconcileBookUnsavedCounts(
  books: TextbookMeta[],
  annotations: PdfAnnotation[]
): TextbookMeta[] {
  const unsavedByBook = new Map<string, number>();
  for (const ann of annotations) {
    if (ann.source === 'vade' && !ann.syncedToPdf) {
      unsavedByBook.set(ann.bookId, (unsavedByBook.get(ann.bookId) ?? 0) + 1);
    }
  }
  return books.map((book) => {
    const actual = unsavedByBook.get(book.id) ?? 0;
    return book.unsavedAnnotationCount === actual
      ? book
      : { ...book, unsavedAnnotationCount: actual };
  });
}

function mergeByUpdatedAt<T extends { id: string; updatedAt: number }>(
  existingList: T[],
  incomingList: T[]
): T[] {
  const map = new Map<string, T>(existingList.map((item) => [item.id, item]));
  for (const inc of incomingList) {
    const existing = map.get(inc.id);
    if (!existing || (inc.updatedAt ?? 0) >= (existing.updatedAt ?? 0)) {
      map.set(inc.id, inc);
    }
  }
  return Array.from(map.values());
}

/**
 * Merges or replaces workspace state cleanly without losing study progress.
 */
export function mergeVadeBackup(
  current: VadeWorkspaceSnapshot,
  incoming: VadeWorkspaceSnapshot,
  mode: RestoreMode
): VadeWorkspaceSnapshot {
  if (mode === 'replace' || mode === 'sync') {
    const existingById = new Map(current.books.map((b) => [b.id, b]));
    const existingByFileName = new Map(
      current.books
        .filter((b) => b.nativeSafUri)
        .map((b) => [b.fileName.trim().toLowerCase(), b])
    );
    const preservedBooks = incoming.books.map((incBook) => {
      const localMatch =
        existingById.get(incBook.id) ??
        (mode === 'replace' ? existingByFileName.get(incBook.fileName.trim().toLowerCase()) : undefined);
      if (localMatch && (localMatch.nativeSafUri || mode === 'sync')) {
        return {
          ...incBook,
          // A remote save can change its PDF length without transferring any PDF bytes.
          fileName: localMatch.fileName,
          fileSizeBytes: localMatch.fileSizeBytes,
          lastPdfSavedAt: localMatch.lastPdfSavedAt,
          nativeSafUri: localMatch.nativeSafUri,
          nativeSafWritable: localMatch.nativeSafWritable,
        };
      }
      return incBook;
    });
    const replacedAnnots = [...incoming.annotations];
    const replacedSpeechRules = sanitizeCustomPronunciationRules(incoming.speechCustomRules ?? []);
    const replacedNotebooks = [...(incoming.studyNotebooks ?? [])];
    const replacedFolders = [...(incoming.studyNoteFolders ?? [])];
    const replacedNotes = [...(incoming.studyNotes ?? [])];
    const replacedNoteMediaMeta = [...(incoming.noteMediaMeta ?? [])];
    const replacedOcrCorrections = incoming.ocrCorrections ? [...incoming.ocrCorrections] : [];
    return {
      books: reconcileBookUnsavedCounts(preservedBooks, replacedAnnots),
      annotations: replacedAnnots,
      cards: [...incoming.cards],
      logs: [...incoming.logs],
      ...(replacedNotebooks.length > 0 ? { studyNotebooks: replacedNotebooks } : {}),
      ...(replacedFolders.length > 0 ? { studyNoteFolders: replacedFolders } : {}),
      ...(replacedNotes.length > 0 ? { studyNotes: replacedNotes } : {}),
      ...(replacedNoteMediaMeta.length > 0 ? { noteMediaMeta: replacedNoteMediaMeta } : {}),
      noteMedia: mode === 'replace' && incoming.noteMedia ? { ...incoming.noteMedia } : undefined,
      cardImages: mode === 'replace' && incoming.cardImages ? { ...incoming.cardImages } : undefined,
      ...(replacedSpeechRules.length > 0 ? { speechCustomRules: replacedSpeechRules } : {}),
      ...(replacedOcrCorrections.length > 0 ? { ocrCorrections: replacedOcrCorrections } : {}),
    };
  }

  // Merge books
  const booksMap = new Map<string, TextbookMeta>(current.books.map((b) => [b.id, b]));
  for (const incBook of incoming.books) {
    const existing = booksMap.get(incBook.id);
    booksMap.set(incBook.id, existing ? mergeBookRecords(existing, incBook) : incBook);
  }

  // Merge annotations by id using last-write-wins via updatedAt ?? createdAt
  const annMap = new Map<string, PdfAnnotation>(current.annotations.map((a) => [a.id, a]));
  for (const incAnn of incoming.annotations) {
    const existing = annMap.get(incAnn.id);
    if (!existing) {
      annMap.set(incAnn.id, incAnn);
    } else {
      const existingTs = existing.updatedAt ?? existing.createdAt;
      const incomingTs = incAnn.updatedAt ?? incAnn.createdAt;
      if (incomingTs > existingTs) {
        annMap.set(incAnn.id, { ...existing, ...incAnn });
      } else if (incomingTs === existingTs && !existing.noteText && incAnn.noteText) {
        annMap.set(incAnn.id, { ...existing, noteText: incAnn.noteText });
      }
    }
  }

  // Merge cards by id (keep whichever was reviewed more recently)
  const cardMap = new Map<string, StudyCard>(current.cards.map((c) => [c.id, c]));
  for (const incCard of incoming.cards) {
    const existing = cardMap.get(incCard.id);
    if (!existing || (incCard.lastReviewedAt ?? 0) > (existing.lastReviewedAt ?? 0)) {
      cardMap.set(incCard.id, incCard);
    }
  }

  // Merge logs by id
  const logMap = new Map<string, ReadingSessionLog>(current.logs.map((l) => [l.id, l]));
  for (const incLog of incoming.logs) {
    if (!logMap.has(incLog.id)) {
      logMap.set(incLog.id, incLog);
    }
  }

  const mergedNotebooks = mergeByUpdatedAt(
    current.studyNotebooks ?? [],
    incoming.studyNotebooks ?? []
  ).sort((a, b) => a.createdAt - b.createdAt);

  const mergedFolders = mergeByUpdatedAt(
    current.studyNoteFolders ?? [],
    incoming.studyNoteFolders ?? []
  ).sort((a, b) => a.name.localeCompare(b.name));

  const mergedNotes = mergeByUpdatedAt(
    current.studyNotes ?? [],
    incoming.studyNotes ?? []
  ).sort((a, b) => b.updatedAt - a.updatedAt);

  const mergedImages: Record<string, string> = {
    ...(current.cardImages ?? {}),
    ...(incoming.cardImages ?? {}),
  };

  const noteMediaMetaMap = new Map<string, StudyNoteMediaMeta>(
    (current.noteMediaMeta ?? []).map((m) => [m.id, m])
  );
  for (const inc of incoming.noteMediaMeta ?? []) {
    const existing = noteMediaMetaMap.get(inc.id);
    if (!existing || (inc.createdAt ?? 0) >= (existing.createdAt ?? 0)) {
      noteMediaMetaMap.set(inc.id, inc);
    }
  }
  const mergedNoteMediaMeta = Array.from(noteMediaMetaMap.values()).sort(
    (a, b) => b.createdAt - a.createdAt
  );
  const mergedNoteMedia: Record<string, string> = {
    ...(current.noteMedia ?? {}),
    ...(incoming.noteMedia ?? {}),
  };

  const mergedAnnotations = Array.from(annMap.values());
  const mergedBooks = reconcileBookUnsavedCounts(
    Array.from(booksMap.values()).sort((a, b) => b.addedAt - a.addedAt),
    mergedAnnotations
  );

  const mergedSpeechRules = mergeCustomPronunciationLists(
    current.speechCustomRules ?? [],
    incoming.speechCustomRules ?? []
  );

  const mergedOcrCorrections = mergeOcrCorrections(
    current.ocrCorrections ?? [],
    incoming.ocrCorrections ?? []
  );

  return {
    books: mergedBooks,
    annotations: mergedAnnotations,
    cards: Array.from(cardMap.values()).sort((a, b) => a.dueAt - b.dueAt),
    logs: Array.from(logMap.values()).sort((a, b) => b.completedAt - a.completedAt),
    ...(mergedNotebooks.length > 0 ? { studyNotebooks: mergedNotebooks } : {}),
    ...(mergedFolders.length > 0 ? { studyNoteFolders: mergedFolders } : {}),
    ...(mergedNotes.length > 0 ? { studyNotes: mergedNotes } : {}),
    ...(mergedNoteMediaMeta.length > 0 ? { noteMediaMeta: mergedNoteMediaMeta } : {}),
    ...(Object.keys(mergedNoteMedia).length > 0 ? { noteMedia: mergedNoteMedia } : {}),
    ...(Object.keys(mergedImages).length > 0 ? { cardImages: mergedImages } : {}),
    ...(mergedSpeechRules.length > 0 ? { speechCustomRules: mergedSpeechRules } : {}),
    ...(mergedOcrCorrections.length > 0 ? { ocrCorrections: mergedOcrCorrections } : {}),
  };
}

/**
 * Serializes a compact Cross-Device Sync Package (reading progress, highlights, bookmarks,
 * standalone study notes, and FSRS cards) stripped of device-specific Android SAF URIs
 * and optionally without diagram blobs for ultra-fast transfer via AirDrop, Nearby Share,
 * Syncthing, or Drive.
 */
export function serializeLightweightSyncPackage(
  snapshot: VadeWorkspaceSnapshot,
  nowMs: number = Date.now()
): string {
  const text = JSON.stringify(buildLightweightSyncPackage(snapshot, nowMs), null, 2);
  checkJsonSize(text);
  return text;
}

export function buildLightweightSyncPackage(
  snapshot: VadeWorkspaceSnapshot,
  nowMs: number
): VadeBackupPayload {
  const portableBooks = snapshot.books.map((book) => {
    const { nativeSafUri: _uri, nativeSafWritable: _writable, ...portable } = book;
    return portable;
  });
  return buildVadeBackupPayload(
    {
      books: portableBooks,
      annotations: snapshot.annotations,
      cards: snapshot.cards,
      logs: snapshot.logs,
      studyNotebooks: snapshot.studyNotebooks,
      studyNoteFolders: snapshot.studyNoteFolders,
      studyNotes: snapshot.studyNotes,
      noteMediaMeta: snapshot.noteMediaMeta,
      noteMedia: snapshot.noteMedia,
      cardImages: snapshot.cardImages,
      speechCustomRules: snapshot.speechCustomRules,
      ocrCorrections: snapshot.ocrCorrections,
    },
    nowMs
  );
}
