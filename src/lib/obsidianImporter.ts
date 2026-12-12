import { inflateSync, strFromU8, strToU8, unzipSync, zipSync } from 'fflate';
import type {
  NoteMediaKind,
  StudyNote,
  StudyNoteFolder,
  StudyNotebook,
  StudyNoteMediaMeta,
} from '../types/vade';
import {
  NOTEBOOK_COLOR_ORDER,
  createVaultEntityId,
  exportStudyNoteToMarkdown,
  getFolderBreadcrumbPath,
  mergeTagsWithInlineContent,
  normalizeNoteTitleKey,
  toSafeMarkdownFileName,
} from './studyNotesVault';
import {
  MAX_NOTE_MEDIA_FILE_BYTES,
  MAX_OBSIDIAN_ZIP_WITH_MEDIA_BYTES,
  classifyNoteMediaFile,
  createNoteMediaId,
  normalizeAttachmentLookupPath,
  parseObsidianEmbedDimensions,
  resolveAttachmentTarget,
  rewriteMarkdownMediaForArchiveExport,
  sanitizeNoteMediaFileName,
} from './noteMedia';

export interface ObsidianVaultFileEntry {
  relativePath: string;
  name: string;
  content: string;
  lastModified: number;
}

export interface ObsidianMediaFileEntry {
  relativePath: string;
  name: string;
  kind: NoteMediaKind;
  mimeType: string;
  sizeBytes: number;
  lastModified: number;
  blob: Blob;
}

export interface ParsedObsidianFrontmatter {
  title?: string;
  tags: string[];
  aliases: string[];
  dateIso?: string;
  notebookName?: string;
  folderPath?: string;
  pinned?: boolean;
  body: string;
}

export type ObsidianDuplicateResolution = 'skip' | 'update_newer' | 'copy';

export type ObsidianVaultStructureMode = 'preserve_folders' | 'top_dir_as_notebook';

export interface ObsidianImportPlan {
  notebooksToCreate: StudyNotebook[];
  foldersToCreate: StudyNoteFolder[];
  notesToCreate: StudyNote[];
  notesToUpdate: StudyNote[];
  mediaToSave?: Array<{ meta: StudyNoteMediaMeta; blob: Blob }>;
  skippedDuplicateCount: number;
  skippedEmptyCount: number;
  totalMarkdownFiles: number;
  previewSummary: {
    notebookNames: string[];
    folderCount: number;
    newNoteCount: number;
    updatedNoteCount: number;
    attachmentCount: number;
  };
}

export interface DirectoryImportCollection {
  vaultName: string;
  markdownFiles: ObsidianVaultFileEntry[];
  mediaFiles?: ObsidianMediaFileEntry[];
  skippedBinaryCount: number;
  skippedHiddenCount: number;
  skippedErrorCount?: number;
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function stripQuotes(raw: string): string {
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function normalizeTagToken(raw: string): string {
  return stripQuotes(raw).replace(/^#+/, '').trim().toLowerCase();
}

function parseYamlInlineList(rawValue: string, asTags = true): string[] {
  const format = (part: string) => (asTags ? normalizeTagToken(part) : stripQuotes(part));
  const trimmed = rawValue.trim();
  if (!trimmed) return [];
  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    const inner = trimmed.slice(1, -1);
    return inner.split(',').map(format).filter(Boolean);
  }
  if (trimmed.includes(',')) {
    return trimmed.split(',').map(format).filter(Boolean);
  }
  const single = format(trimmed);
  return single ? [single] : [];
}

/**
 * Parses Obsidian-style YAML frontmatter (`--- ... ---`) at the very top of a Markdown file,
 * supporting scalar `title`, `date`, `notebook`, `folder`, `pinned`, plus `tags` / `aliases`
 * in both inline bracket arrays (`[a, b]`) and YAML bullet lists (`- a`).
 */
export function parseObsidianFrontmatter(rawMarkdown: string): ParsedObsidianFrontmatter {
  const normalized = rawMarkdown.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
  if (!match) {
    return {
      tags: [],
      aliases: [],
      body: normalized,
    };
  }

  const yamlBlock = match[1];
  const body = normalized.slice(match[0].length);
  const lines = yamlBlock.split('\n');

  let title: string | undefined;
  let dateIso: string | undefined;
  let notebookName: string | undefined;
  let folderPath: string | undefined;
  let pinned: boolean | undefined;
  const tags: string[] = [];
  const aliases: string[] = [];

  let activeListKey: 'tags' | 'aliases' | null = null;

  for (const line of lines) {
    const bulletMatch = line.match(/^\s*-\s+(.+)$/);
    if (bulletMatch && activeListKey) {
      if (activeListKey === 'tags') {
        const cleanTag = normalizeTagToken(bulletMatch[1]);
        if (cleanTag && !tags.includes(cleanTag)) tags.push(cleanTag);
      } else if (activeListKey === 'aliases') {
        const cleanAlias = stripQuotes(bulletMatch[1]);
        if (cleanAlias && !aliases.includes(cleanAlias)) aliases.push(cleanAlias);
      }
      continue;
    }

    const kvMatch = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kvMatch) {
      if (line.trim() === '') activeListKey = null;
      continue;
    }

    const key = kvMatch[1].toLowerCase();
    const rawVal = kvMatch[2].trim();
    activeListKey = null;

    if (key === 'title') {
      const val = stripQuotes(rawVal);
      if (val) title = val;
    } else if (key === 'date' || key === 'daily_date') {
      const val = stripQuotes(rawVal).slice(0, 10);
      if (ISO_DATE_RE.test(val)) dateIso = val;
    } else if (key === 'notebook') {
      const val = stripQuotes(rawVal);
      if (val) notebookName = val;
    } else if (key === 'folder') {
      const val = stripQuotes(rawVal);
      if (val) folderPath = val;
    } else if (key === 'pinned') {
      const val = stripQuotes(rawVal).toLowerCase();
      if (val === 'true' || val === 'yes') pinned = true;
      else if (val === 'false' || val === 'no') pinned = false;
    } else if (key === 'tags' || key === 'tag') {
      if (!rawVal) {
        activeListKey = 'tags';
      } else {
        for (const t of parseYamlInlineList(rawVal, true)) {
          if (!tags.includes(t)) tags.push(t);
        }
      }
    } else if (key === 'aliases' || key === 'alias') {
      if (!rawVal) {
        activeListKey = 'aliases';
      } else {
        for (const a of parseYamlInlineList(rawVal, false)) {
          if (!aliases.includes(a)) aliases.push(a);
        }
      }
    }
  }

  return {
    ...(title ? { title } : {}),
    tags,
    aliases,
    ...(dateIso ? { dateIso } : {}),
    ...(notebookName ? { notebookName } : {}),
    ...(folderPath ? { folderPath } : {}),
    ...(pinned !== undefined ? { pinned } : {}),
    body,
  };
}

function stripMarkdownExt(fileName: string): string {
  return fileName.replace(/\.(?:md|markdown)$/i, '').trim() || 'Untitled Note';
}

export type ObsidianFolderPickerCapability =
  | 'native_saf'
  | 'directory_picker'
  | 'iframe_blocked'
  | 'webkitdirectory'
  | 'unsupported_mobile_web';

export interface ObsidianPickerEnvironment {
  isNativeAndroid?: boolean;
  hasShowDirectoryPicker?: boolean;
  isCrossOriginIframe?: boolean;
  isMobileBrowser?: boolean;
  supportsWebkitDirectory?: boolean;
}

/**
 * Determines whether folder-tree picking works on the current platform without silently doing nothing
 * (mobile browsers ignore `<input webkitdirectory>`, and cross-origin iframes throw SecurityError).
 */
export function getObsidianFolderPickerCapability(
  env?: ObsidianPickerEnvironment
): ObsidianFolderPickerCapability {
  const isNative = env?.isNativeAndroid ?? false;
  if (isNative) return 'native_saf';

  let hasDirPicker = env?.hasShowDirectoryPicker;
  let inEmbeddedFrame = env?.isCrossOriginIframe;
  let isMobile = env?.isMobileBrowser;
  let supportsWebkitDir = env?.supportsWebkitDirectory;

  if (typeof window !== 'undefined') {
    if (hasDirPicker === undefined) {
      hasDirPicker =
        typeof (window as unknown as { showDirectoryPicker?: unknown }).showDirectoryPicker ===
        'function';
    }
    if (inEmbeddedFrame === undefined) {
      try {
        inEmbeddedFrame = window.self !== window.top;
      } catch {
        inEmbeddedFrame = true;
      }
    }
    if (isMobile === undefined && typeof navigator !== 'undefined') {
      const ua = navigator.userAgent || '';
      const isIpadDesktopUa = navigator.maxTouchPoints > 1 && /Macintosh/i.test(ua);
      const isWebView = /\bwv\b|; wv\)/i.test(ua);
      isMobile =
        /Android|iPhone|iPad|iPod|Mobile|Tablet/i.test(ua) || isIpadDesktopUa || isWebView;
    }
  }

  if (supportsWebkitDir === undefined && typeof document !== 'undefined') {
    const probe = document.createElement('input');
    supportsWebkitDir = 'webkitdirectory' in probe;
  }

  if (inEmbeddedFrame) {
    return 'iframe_blocked';
  }
  if (isMobile) {
    return 'unsupported_mobile_web';
  }
  if (hasDirPicker) {
    return 'directory_picker';
  }
  if (supportsWebkitDir) {
    return 'webkitdirectory';
  }
  return 'unsupported_mobile_web';
}

function isHiddenPath(relativePath: string): boolean {
  const parts = relativePath.replace(/\\/g, '/').split('/').filter(Boolean);
  return parts.some(
    (part) => part.startsWith('.') || part === 'node_modules' || part === '__MACOSX'
  );
}

function isMarkdownFileCandidate(name: string, mimeType?: string): boolean {
  if (/\.(?:md|markdown)$/i.test(name)) return true;
  if (/\.[A-Za-z0-9]{1,10}$/.test(name.trim())) return false;
  if (mimeType) {
    const lowerMime = mimeType.toLowerCase();
    if (lowerMime.includes('markdown')) return true;
  }
  return false;
}

function isMarkdownFileName(name: string): boolean {
  return /\.(?:md|markdown)$/i.test(name);
}

export function isZipFileCandidate(name: string, mimeType?: string): boolean {
  if (/\.zip$/i.test(name.trim())) return true;
  if (/\.[A-Za-z0-9]{1,10}$/.test(name.trim())) return false;
  if (mimeType) {
    const lowerMime = mimeType.toLowerCase();
    if (
      lowerMime === 'application/zip' ||
      lowerMime === 'application/x-zip-compressed' ||
      lowerMime === 'multipart/x-zip'
    ) {
      return true;
    }
  }
  return false;
}

export const MAX_OBSIDIAN_MARKDOWN_FILE_BYTES = 2 * 1024 * 1024;
export const MAX_OBSIDIAN_ZIP_FILE_BYTES = MAX_OBSIDIAN_ZIP_WITH_MEDIA_BYTES;
export const MAX_OBSIDIAN_ZIP_IN_MEMORY_BYTES = 512 * 1024 * 1024;
export const MAX_OBSIDIAN_TREE_DEPTH = 12;
export const MAX_OBSIDIAN_FILES = 3000;
export const OBSIDIAN_FILE_READ_TIMEOUT_MS = 4_000;
export const OBSIDIAN_ZIP_READ_TIMEOUT_MS = 15_000;

async function readFileBlobSafely(
  file: File,
  mimeType: string,
  options?: { timeoutMs?: number; maxBytes?: number; signal?: AbortSignal }
): Promise<Blob> {
  const maxBytes = options?.maxBytes ?? MAX_NOTE_MEDIA_FILE_BYTES;
  const timeoutMs = options?.timeoutMs ?? OBSIDIAN_ZIP_READ_TIMEOUT_MS;

  if (options?.signal?.aborted) {
    throw new Error('Import cancelled');
  }
  if (typeof file.size === 'number' && file.size > maxBytes) {
    throw new Error(`Attachment exceeds ${(maxBytes / (1024 * 1024)).toFixed(0)} MB limit`);
  }

  let timer: ReturnType<typeof setTimeout> | undefined;
  let abortListener: (() => void) | undefined;
  try {
    const readViaReader = () =>
      new Promise<ArrayBuffer>((resolve, reject) => {
        if (typeof FileReader === 'undefined') {
          reject(new Error('FileReader unavailable'));
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          if (reader.result instanceof ArrayBuffer) {
            resolve(reader.result);
          } else {
            reject(new Error('Failed to read attachment bytes'));
          }
        };
        reader.onerror = () =>
          reject(reader.error ?? new Error(`Failed to read ${file.name || 'attachment'}`));
        reader.onabort = () => reject(new Error('Import cancelled'));
        reader.readAsArrayBuffer(file);
      });

    const readPromise = (async () => {
      if (typeof file.arrayBuffer === 'function') {
        try {
          return await file.arrayBuffer();
        } catch {
          return await readViaReader();
        }
      }
      if (typeof FileReader !== 'undefined') {
        return await readViaReader();
      }
      return await new Response(file).arrayBuffer();
    })();

    const timeoutPromise = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        reject(new Error(`Timed out reading ${file.name || 'attachment'}`));
      }, timeoutMs);
    });

    const racers: Promise<ArrayBuffer>[] = [readPromise, timeoutPromise];
    if (options?.signal) {
      const sig = options.signal;
      racers.push(
        new Promise<never>((_, reject) => {
          abortListener = () => reject(new Error('Import cancelled'));
          if (sig.aborted) {
            abortListener();
          } else {
            sig.addEventListener('abort', abortListener, { once: true });
          }
        })
      );
    }

    const buf = await Promise.race(racers);
    if (buf.byteLength > maxBytes) {
      throw new Error(`Attachment exceeds ${(maxBytes / (1024 * 1024)).toFixed(0)} MB limit`);
    }
    return new Blob([buf], { type: mimeType });
  } finally {
    if (timer !== undefined) clearTimeout(timer);
    if (options?.signal && abortListener) {
      options.signal.removeEventListener('abort', abortListener);
    }
  }
}

async function readViaFileReader(file: File): Promise<string> {
  return await new Promise<string>((resolve, reject) => {
    if (typeof FileReader === 'undefined') {
      reject(new Error('FileReader unavailable'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(reader.error ?? new Error(`Failed to read ${file.name || 'file'}`));
    reader.onabort = () => reject(new Error('File read aborted'));
    reader.readAsText(file, 'utf-8');
  });
}

async function readFileTextSafely(
  file: File,
  options?: { timeoutMs?: number; maxBytes?: number; signal?: AbortSignal }
): Promise<string> {
  const maxBytes = options?.maxBytes ?? MAX_OBSIDIAN_MARKDOWN_FILE_BYTES;
  const timeoutMs = options?.timeoutMs ?? OBSIDIAN_FILE_READ_TIMEOUT_MS;

  if (options?.signal?.aborted) {
    throw new Error('Import cancelled');
  }
  if (typeof file.size === 'number' && file.size > maxBytes) {
    throw new Error(`Markdown file exceeds ${(maxBytes / (1024 * 1024)).toFixed(0)} MB limit`);
  }

  let timer: ReturnType<typeof setTimeout> | undefined;
  let abortListener: (() => void) | undefined;
  try {
    const readPromise = (async () => {
      if (typeof file.text === 'function') {
        try {
          return await file.text();
        } catch {
          return await readViaFileReader(file);
        }
      }
      if (typeof FileReader !== 'undefined') {
        return await readViaFileReader(file);
      }
      return await new Response(file).text();
    })();

    const timeoutPromise = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        reject(new Error(`Timed out reading ${file.name || 'file'}`));
      }, timeoutMs);
    });

    const racers: Promise<string>[] = [readPromise, timeoutPromise];
    if (options?.signal) {
      const sig = options.signal;
      racers.push(
        new Promise<never>((_, reject) => {
          abortListener = () => reject(new Error('Import cancelled'));
          if (sig.aborted) {
            abortListener();
          } else {
            sig.addEventListener('abort', abortListener, { once: true });
          }
        })
      );
    }

    const raw = await Promise.race(racers);
    return raw.startsWith('\uFEFF') ? raw.slice(1) : raw;
  } finally {
    if (timer !== undefined) {
      clearTimeout(timer);
    }
    if (options?.signal && abortListener) {
      options.signal.removeEventListener('abort', abortListener);
    }
  }
}

/**
 * Normalizes browser `FileList` (either from `<input webkitdirectory>` or multi-`.md` file picker)
 * into clean Markdown entries while counting hidden (`.obsidian/`, `.trash/`) & binary files,
 * and tolerating individual unreadable/stalled files without hanging the UI thread.
 */
export async function readObsidianFilesFromFileList(
  fileList: FileList | File[],
  options?: {
    onProgress?: (processed: number, total: number) => void;
    timeoutMs?: number;
    maxFileBytes?: number;
    signal?: AbortSignal;
    concurrency?: number;
  }
): Promise<DirectoryImportCollection> {
  const rawFiles = Array.from(fileList);
  const candidateFiles: File[] = [];
  const markdownFiles: ObsidianVaultFileEntry[] = [];
  const mediaFiles: ObsidianMediaFileEntry[] = [];
  let skippedBinaryCount = 0;
  let skippedHiddenCount = 0;
  let skippedErrorCount = 0;
  let detectedVaultName = '';

  for (const file of rawFiles) {
    const rawRel =
      ((file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name)
        .replace(/\\/g, '/');
    const segments = rawRel.split('/').filter(Boolean);
    const vaultCandidate = segments.length > 1 ? segments[0] : '';
    if (!detectedVaultName && vaultCandidate) {
      detectedVaultName = vaultCandidate;
    }
    const innerPath = segments.length > 1 ? segments.slice(1).join('/') : file.name;
    if (isHiddenPath(innerPath)) {
      skippedHiddenCount += 1;
      continue;
    }
    candidateFiles.push(file);
    if (candidateFiles.length >= MAX_OBSIDIAN_FILES) break;
  }

  const total = candidateFiles.length;
  const batchSize = Math.max(1, Math.min(8, options?.concurrency ?? 4));
  let processed = 0;

  for (let start = 0; start < total; start += batchSize) {
    if (options?.signal?.aborted) {
      throw new Error('Import cancelled');
    }
    const batch = candidateFiles.slice(start, Math.min(total, start + batchSize));
    const batchResults = await Promise.all(
      batch.map(async (file) => {
        const rawRel =
          ((file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name)
            .replace(/\\/g, '/');
        const segments = rawRel.split('/').filter(Boolean);
        const vaultCandidate = segments.length > 1 ? segments[0] : '';
        const innerPath = segments.length > 1 ? segments.slice(1).join('/') : file.name;

        if (!isMarkdownFileCandidate(file.name, file.type)) {
          const mediaClass = classifyNoteMediaFile(file.name, file.type);
          if (!mediaClass) {
            return { kind: 'binary' as const, vaultCandidate };
          }
          try {
            const blob = await readFileBlobSafely(file, mediaClass.mimeType, {
              timeoutMs: options?.timeoutMs ? Math.max(options.timeoutMs, 8000) : undefined,
              maxBytes: MAX_NOTE_MEDIA_FILE_BYTES,
              signal: options?.signal,
            });
            return {
              kind: 'media' as const,
              vaultCandidate,
              entry: {
                relativePath: innerPath,
                name: file.name,
                kind: mediaClass.kind,
                mimeType: mediaClass.mimeType,
                sizeBytes: blob.size,
                lastModified: file.lastModified || Date.now(),
                blob,
              },
            };
          } catch {
            return { kind: 'error' as const, vaultCandidate };
          }
        }
        try {
          const content = await readFileTextSafely(file, {
            timeoutMs: options?.timeoutMs,
            maxBytes: options?.maxFileBytes,
            signal: options?.signal,
          });
          const normalizedName = isMarkdownFileName(file.name)
            ? file.name
            : `${file.name || 'Imported Note'}.md`;
          const normalizedPath = isMarkdownFileName(innerPath)
            ? innerPath
            : `${innerPath || 'Imported Note'}.md`;
          return {
            kind: 'markdown' as const,
            vaultCandidate,
            entry: {
              relativePath: normalizedPath,
              name: normalizedName,
              content,
              lastModified: file.lastModified || Date.now(),
            },
          };
        } catch {
          return { kind: 'error' as const, vaultCandidate };
        }
      })
    );

    for (const item of batchResults) {
      if (!detectedVaultName && item.vaultCandidate) {
        detectedVaultName = item.vaultCandidate;
      }
      if (item.kind === 'binary') {
        skippedBinaryCount += 1;
      } else if (item.kind === 'error') {
        skippedErrorCount += 1;
      } else if (item.kind === 'media') {
        mediaFiles.push(item.entry);
      } else {
        markdownFiles.push(item.entry);
      }
    }

    processed += batch.length;
    options?.onProgress?.(processed, total);
    if (processed < total) {
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
  }

  return {
    vaultName: detectedVaultName || 'Imported Obsidian Vault',
    markdownFiles,
    mediaFiles,
    skippedBinaryCount,
    skippedHiddenCount,
    skippedErrorCount,
  };
}

/**
 * Walks a picked `FileSystemDirectoryHandle` recursively (Chrome / Android Chromium / Edge),
 * collecting Markdown notes and supported embedded media attachments while skipping `.obsidian`, `.trash`, `.git`.
 */
export async function readObsidianDirectoryHandle(
  rootHandle: FileSystemDirectoryHandle,
  options?: {
    onProgress?: (collected: number) => void;
    timeoutMs?: number;
    maxFileBytes?: number;
  }
): Promise<DirectoryImportCollection> {
  const markdownFiles: ObsidianVaultFileEntry[] = [];
  const mediaFiles: ObsidianMediaFileEntry[] = [];
  let skippedBinaryCount = 0;
  let skippedHiddenCount = 0;
  let skippedErrorCount = 0;
  let visitedCount = 0;

  async function walk(
    dirHandle: FileSystemDirectoryHandle,
    prefix: string,
    depth: number
  ): Promise<void> {
    if (
      depth > MAX_OBSIDIAN_TREE_DEPTH ||
      markdownFiles.length + mediaFiles.length >= MAX_OBSIDIAN_FILES
    ) {
      return;
    }
    const iterable = dirHandle as unknown as {
      values: () => AsyncIterable<FileSystemHandle>;
    };
    for await (const entry of iterable.values()) {
      if (markdownFiles.length + mediaFiles.length >= MAX_OBSIDIAN_FILES) break;
      if (entry.name.startsWith('.')) {
        skippedHiddenCount += 1;
        continue;
      }
      const relPath = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.kind === 'directory') {
        await walk(entry as FileSystemDirectoryHandle, relPath, depth + 1);
      } else if (entry.kind === 'file') {
        if (!isMarkdownFileName(entry.name)) {
          const mediaClass = classifyNoteMediaFile(entry.name);
          if (!mediaClass) {
            skippedBinaryCount += 1;
            continue;
          }
          try {
            const file = await (entry as FileSystemFileHandle).getFile();
            const blob = await readFileBlobSafely(file, mediaClass.mimeType, {
              timeoutMs: options?.timeoutMs ? Math.max(options.timeoutMs, 8000) : undefined,
              maxBytes: MAX_NOTE_MEDIA_FILE_BYTES,
            });
            mediaFiles.push({
              relativePath: relPath,
              name: file.name,
              kind: mediaClass.kind,
              mimeType: mediaClass.mimeType,
              sizeBytes: blob.size,
              lastModified: file.lastModified || Date.now(),
              blob,
            });
            visitedCount += 1;
            if (visitedCount % 12 === 0) {
              options?.onProgress?.(markdownFiles.length + mediaFiles.length);
              await new Promise((resolve) => setTimeout(resolve, 0));
            }
          } catch {
            skippedErrorCount += 1;
          }
          continue;
        }
        try {
          const file = await (entry as FileSystemFileHandle).getFile();
          const content = await readFileTextSafely(file, {
            timeoutMs: options?.timeoutMs,
            maxBytes: options?.maxFileBytes,
          });
          markdownFiles.push({
            relativePath: relPath,
            name: file.name,
            content,
            lastModified: file.lastModified || Date.now(),
          });
          visitedCount += 1;
          if (visitedCount % 12 === 0) {
            options?.onProgress?.(markdownFiles.length + mediaFiles.length);
            await new Promise((resolve) => setTimeout(resolve, 0));
          }
        } catch {
          skippedErrorCount += 1;
        }
      }
    }
  }

  await walk(rootHandle, '', 0);
  options?.onProgress?.(markdownFiles.length + mediaFiles.length);

  return {
    vaultName: rootHandle.name || 'Imported Obsidian Vault',
    markdownFiles,
    mediaFiles,
    skippedBinaryCount,
    skippedHiddenCount,
    skippedErrorCount,
  };
}

function rewriteImportedNoteMediaLinks(
  markdown: string,
  noteFolderSegments: ReadonlyArray<string>,
  mediaList: ReadonlyArray<StudyNoteMediaMeta>
): string {
  if (!markdown || mediaList.length === 0) return markdown;

  // 1. Rewrite Obsidian embeds `![[target|dimsOrCaption]]` when `target` matches an imported/existing media asset
  let out = markdown.replace(/!\[\[([^[\]\n]+?)\]\]/g, (full, rawInner: string) => {
    const inner = rawInner.trim();
    if (!inner) return full;
    const pipeIdx = inner.indexOf('|');
    const rawTarget = (pipeIdx >= 0 ? inner.slice(0, pipeIdx) : inner).trim();
    const tailRaw = pipeIdx >= 0 ? inner.slice(pipeIdx + 1).trim() : '';
    if (!rawTarget) return full;
    const resolved = resolveAttachmentTarget(rawTarget, mediaList, noteFolderSegments);
    if (!resolved) return full;

    const dims = tailRaw ? parseObsidianEmbedDimensions(tailRaw) : {};
    const sizeSuffix = dims.width
      ? dims.height
        ? `|${dims.width}x${dims.height}`
        : `|${dims.width}`
      : '';
    const captionBase = dims.caption || resolved.meta.fileName;
    const safeLabel = `${captionBase}${sizeSuffix}`.replace(/[\[\]\r\n]/g, ' ').trim();
    const pageFrag =
      resolved.meta.kind === 'pdf' && resolved.pageNumber
        ? `#page=${resolved.pageNumber}`
        : '';
    return `![${safeLabel}](vade-media://${resolved.meta.id}${pageFrag})`;
  });

  // 2. Rewrite Markdown attachment embeds `![alt](relative/path/file.ext#page=N)`
  out = out.replace(/!\[([^\]\n]*)\]\(([^)\n]+)\)/g, (full, alt: string, rawHref: string) => {
    const trimmedHref = rawHref.trim();
    if (/^vade-media:\/\//i.test(trimmedHref) || /^https?:\/\//i.test(trimmedHref)) {
      return full;
    }
    const resolved = resolveAttachmentTarget(trimmedHref, mediaList, noteFolderSegments);
    if (!resolved) return full;
    const pageFrag =
      resolved.meta.kind === 'pdf' && resolved.pageNumber
        ? `#page=${resolved.pageNumber}`
        : '';
    const cleanAlt = alt.trim() || resolved.meta.fileName;
    return `![${cleanAlt}](vade-media://${resolved.meta.id}${pageFrag})`;
  });

  return out;
}

/**
 * Pure planner converting Obsidian Markdown vault entries and attachment media files into
 * Vade notebooks, recursively nested folders, media assets, and study notes with duplicate resolution.
 */
export function planObsidianVaultImport(params: {
  entries: ObsidianVaultFileEntry[];
  mediaFiles?: ObsidianMediaFileEntry[];
  existingNotebooks: StudyNotebook[];
  existingFolders: StudyNoteFolder[];
  existingNotes: StudyNote[];
  existingMedia?: StudyNoteMediaMeta[];
  fallbackNotebookName?: string;
  duplicateResolution?: ObsidianDuplicateResolution;
  structureMode?: ObsidianVaultStructureMode;
  nowMs?: number;
}): ObsidianImportPlan {
  const nowMs = params.nowMs ?? Date.now();
  const duplicateMode = params.duplicateResolution ?? 'skip';
  const structureMode: ObsidianVaultStructureMode =
    params.structureMode ?? 'preserve_folders';
  const fallbackName = (params.fallbackNotebookName || 'Imported Obsidian Vault').trim();

  const notebooksByName = new Map<string, StudyNotebook>();
  for (const nb of params.existingNotebooks) {
    notebooksByName.set(nb.name.trim().toLowerCase(), nb);
  }
  const notebooksToCreate: StudyNotebook[] = [];
  let colorCursor = params.existingNotebooks.length;

  const ensureNotebook = (rawName: string): StudyNotebook => {
    const clean = rawName.trim() || fallbackName;
    const key = clean.toLowerCase();
    const existing = notebooksByName.get(key);
    if (existing) return existing;
    const created: StudyNotebook = {
      id: createVaultEntityId('nb'),
      name: clean,
      color: NOTEBOOK_COLOR_ORDER[colorCursor % NOTEBOOK_COLOR_ORDER.length],
      createdAt: nowMs,
      updatedAt: nowMs,
    };
    colorCursor += 1;
    notebooksByName.set(key, created);
    notebooksToCreate.push(created);
    return created;
  };

  // Folder lookup keyed by `${notebookId}::${parentId ?? ''}::${name.toLowerCase()}`
  const folderByCompositeKey = new Map<string, StudyNoteFolder>();
  for (const folder of params.existingFolders) {
    const key = `${folder.notebookId ?? ''}::${folder.parentId ?? ''}::${folder.name
      .trim()
      .toLowerCase()}`;
    folderByCompositeKey.set(key, folder);
  }
  const foldersToCreate: StudyNoteFolder[] = [];

  const ensureFolderChain = (
    notebookId: string,
    segments: string[]
  ): string | undefined => {
    let parentId: string | undefined;
    for (const seg of segments) {
      const cleanName = seg.trim();
      if (!cleanName) continue;
      const key = `${notebookId}::${parentId ?? ''}::${cleanName.toLowerCase()}`;
      let folder = folderByCompositeKey.get(key);
      if (!folder) {
        folder = {
          id: createVaultEntityId('fld'),
          name: cleanName,
          notebookId,
          ...(parentId ? { parentId } : {}),
          createdAt: nowMs,
          updatedAt: nowMs,
        };
        folderByCompositeKey.set(key, folder);
        foldersToCreate.push(folder);
      }
      parentId = folder.id;
    }
    return parentId;
  };

  // Existing notes keyed by normalized `(notebookId, folderId, title)` plus unscoped fallbacks for root notes
  const existingNoteByLocationAndTitle = new Map<string, StudyNote>();
  const existingNoteByScopedTitle = new Map<string, StudyNote>();
  const existingNoteByTitle = new Map<string, StudyNote>();
  for (const note of params.existingNotes) {
    const normTitle = normalizeNoteTitleKey(note.title);
    if (!normTitle) continue;
    existingNoteByLocationAndTitle.set(
      `${note.notebookId ?? ''}::${note.folderId ?? ''}::${normTitle}`,
      note
    );
    existingNoteByScopedTitle.set(`${note.notebookId ?? ''}::${normTitle}`, note);
    if (!existingNoteByTitle.has(normTitle)) {
      existingNoteByTitle.set(normTitle, note);
    }
  }

  const existingMedia = params.existingMedia ?? [];
  const existingMediaByVaultPath = new Map<string, StudyNoteMediaMeta>();
  for (const m of existingMedia) {
    if (m.vaultPath) {
      existingMediaByVaultPath.set(normalizeAttachmentLookupPath(m.vaultPath), m);
    }
  }

  const mediaToSave: Array<{ meta: StudyNoteMediaMeta; blob: Blob }> = [];
  const importedMediaMetas: StudyNoteMediaMeta[] = [];
  const replacedMediaIds = new Set<string>();
  for (const mf of params.mediaFiles ?? []) {
    if (isHiddenPath(mf.relativePath)) continue;
    const normVaultPath = normalizeAttachmentLookupPath(mf.relativePath);
    const incomingSize = mf.sizeBytes || mf.blob.size;
    const existingMatch =
      duplicateMode !== 'copy' && normVaultPath
        ? existingMediaByVaultPath.get(normVaultPath)
        : undefined;
    if (existingMatch) {
      const sameSize = existingMatch.sizeBytes === incomingSize;
      const isSkip = duplicateMode === 'skip';
      const isUnchangedUpdate =
        duplicateMode === 'update_newer' &&
        sameSize &&
        (!mf.lastModified || mf.lastModified <= existingMatch.createdAt);
      if (isSkip || isUnchangedUpdate) {
        continue;
      }
      replacedMediaIds.add(existingMatch.id);
    }
    const id = existingMatch?.id || createNoteMediaId();
    const meta: StudyNoteMediaMeta = {
      id,
      kind: mf.kind,
      fileName: sanitizeNoteMediaFileName(mf.name, mf.kind, mf.mimeType),
      mimeType: mf.mimeType,
      sizeBytes: incomingSize,
      createdAt:
        Number.isFinite(mf.lastModified) && mf.lastModified > 0 ? mf.lastModified : nowMs,
      vaultPath: mf.relativePath,
    };
    mediaToSave.push({ meta, blob: mf.blob });
    importedMediaMetas.push(meta);
  }

  const allAvailableMedia: StudyNoteMediaMeta[] = [
    ...importedMediaMetas,
    ...existingMedia.filter((m) => !replacedMediaIds.has(m.id)),
  ];

  const notesToCreate: StudyNote[] = [];
  const notesToUpdate: StudyNote[] = [];
  const updatedNoteIds = new Set<string>();
  const touchedNotebookNames = new Set<string>();
  let skippedDuplicateCount = 0;
  let skippedEmptyCount = 0;

  for (const entry of params.entries) {
    if (isHiddenPath(entry.relativePath) || !isMarkdownFileName(entry.name)) {
      continue;
    }
    const parsed = parseObsidianFrontmatter(entry.content);
    const bodyTrimmed = parsed.body.trim();
    const rawFileBase = stripMarkdownExt(entry.name);
    const title = (parsed.title || rawFileBase).trim();
    if (!title && !bodyTrimmed) {
      skippedEmptyCount += 1;
      continue;
    }

    const relParts = entry.relativePath
      .replace(/\\/g, '/')
      .split('/')
      .filter(Boolean);
    const dirParts = relParts.length > 1 ? relParts.slice(0, -1) : [];

    // Resolve Notebook + nested Folder segments:
    // - 'preserve_folders' (default): keep the vault unified inside one Vault Notebook (`fallbackName`,
    //   or explicit YAML `notebook:` if set) and preserve every directory level as nested folders.
    // - 'top_dir_as_notebook': split first-level directories into separate Notebooks and map remaining
    //   subdirectories to nested folders.
    let targetNotebookName: string;
    let folderSegments: string[] = [];
    if (structureMode === 'top_dir_as_notebook') {
      targetNotebookName = parsed.notebookName || dirParts[0] || fallbackName;
      if (parsed.folderPath) {
        folderSegments = parsed.folderPath
          .split('/')
          .map((s) => s.trim())
          .filter(Boolean);
      } else if (!parsed.notebookName && dirParts.length > 1) {
        folderSegments = dirParts.slice(1);
      } else if (parsed.notebookName && dirParts.length > 0) {
        folderSegments = dirParts;
      }
    } else {
      targetNotebookName = parsed.notebookName || fallbackName;
      if (parsed.folderPath) {
        folderSegments = parsed.folderPath
          .split('/')
          .map((s) => s.trim())
          .filter(Boolean);
      } else if (dirParts.length > 0) {
        folderSegments = dirParts;
      }
    }

    const notebook = ensureNotebook(targetNotebookName);
    touchedNotebookNames.add(notebook.name);
    const folderId = ensureFolderChain(notebook.id, folderSegments);

    const fileTimestamp =
      Number.isFinite(entry.lastModified) && entry.lastModified > 0
        ? entry.lastModified
        : nowMs;
    const inferredDailyIso =
      parsed.dateIso ?? (ISO_DATE_RE.test(title) ? title : undefined);
    const isDailyNote = Boolean(inferredDailyIso);

    // Strip redundant leading `# Title` heading if identical to note title so preview isn't doubled
    let finalContent = bodyTrimmed;
    const firstLineBreak = finalContent.indexOf('\n');
    const firstLine = (firstLineBreak >= 0 ? finalContent.slice(0, firstLineBreak) : finalContent).trim();
    if (
      firstLine.startsWith('# ') &&
      normalizeNoteTitleKey(firstLine.slice(2)) === normalizeNoteTitleKey(title)
    ) {
      finalContent = (firstLineBreak >= 0 ? finalContent.slice(firstLineBreak + 1) : '').trimStart();
    }

    // Rewrite matching embedded media targets (`![[ecg.png]]` or `![alt](../attachments/ecg.png)`)
    // to deterministic `vade-media://<id>` links while leaving unresolved references intact for relinking.
    if (allAvailableMedia.length > 0) {
      finalContent = rewriteImportedNoteMediaLinks(finalContent, dirParts, allAvailableMedia);
    }

    const mergedTags = mergeTagsWithInlineContent(parsed.tags, finalContent);
    const normTitle = normalizeNoteTitleKey(title);
    const exactLocationMatch = existingNoteByLocationAndTitle.get(
      `${notebook.id}::${folderId ?? ''}::${normTitle}`
    );
    const existingMatch =
      exactLocationMatch ??
      (!folderId
        ? existingNoteByScopedTitle.get(`${notebook.id}::${normTitle}`) ??
          existingNoteByTitle.get(normTitle)
        : undefined);

    if (existingMatch && duplicateMode === 'skip') {
      skippedDuplicateCount += 1;
      continue;
    }

    if (existingMatch && duplicateMode === 'update_newer') {
      if (fileTimestamp <= existingMatch.updatedAt) {
        skippedDuplicateCount += 1;
        continue;
      }
      if (!updatedNoteIds.has(existingMatch.id)) {
        const updated: StudyNote = {
          ...existingMatch,
          title,
          content: finalContent,
          notebookId: existingMatch.notebookId ?? notebook.id,
          ...(folderId ? { folderId } : existingMatch.folderId ? { folderId: existingMatch.folderId } : {}),
          tags: Array.from(new Set([...existingMatch.tags, ...mergedTags])),
          ...(parsed.pinned !== undefined ? { pinned: parsed.pinned } : {}),
          ...(inferredDailyIso ? { isDailyNote: true, dailyDateIso: inferredDailyIso } : {}),
          updatedAt: Math.max(fileTimestamp, nowMs),
        };
        notesToUpdate.push(updated);
        updatedNoteIds.add(existingMatch.id);
      }
      continue;
    }

    const uniqueTitle =
      existingMatch && duplicateMode === 'copy' ? `${title} (Imported)` : title;

    const createdNote: StudyNote = {
      id: createVaultEntityId('note'),
      title: uniqueTitle,
      content: finalContent,
      notebookId: notebook.id,
      ...(folderId ? { folderId } : {}),
      tags: mergedTags,
      bookCitations: [],
      ...(isDailyNote ? { isDailyNote: true, dailyDateIso: inferredDailyIso } : {}),
      pinned: Boolean(parsed.pinned),
      createdAt: fileTimestamp,
      updatedAt: fileTimestamp,
    };

    notesToCreate.push(createdNote);
    const createdNormTitle = normalizeNoteTitleKey(uniqueTitle);
    existingNoteByLocationAndTitle.set(
      `${notebook.id}::${folderId ?? ''}::${createdNormTitle}`,
      createdNote
    );
    if (!folderId) {
      existingNoteByScopedTitle.set(`${notebook.id}::${createdNormTitle}`, createdNote);
      if (!existingNoteByTitle.has(createdNormTitle)) {
        existingNoteByTitle.set(createdNormTitle, createdNote);
      }
    }
  }

  return {
    notebooksToCreate,
    foldersToCreate,
    notesToCreate,
    notesToUpdate,
    mediaToSave,
    skippedDuplicateCount,
    skippedEmptyCount,
    totalMarkdownFiles: params.entries.length,
    previewSummary: {
      notebookNames: Array.from(touchedNotebookNames),
      folderCount: foldersToCreate.length,
      newNoteCount: notesToCreate.length,
      updatedNoteCount: notesToUpdate.length,
      attachmentCount: mediaToSave.length,
    },
  };
}

function normalizeArchiveEntryPath(rawPath: string): string | null {
  const normalized = rawPath.replace(/\\/g, '/').trim();
  if (!normalized || normalized.endsWith('/')) return null;
  const parts = normalized.split('/').filter((seg) => seg !== '' && seg !== '.');
  if (parts.length === 0) return null;
  if (parts.some((seg) => seg === '..')) return null;
  return parts.join('/');
}

function isArchiveSystemHiddenPath(normPath: string): boolean {
  const parts = normPath.split('/');
  if (parts[0] === '__MACOSX') return true;
  return parts.some(
    (part) => part.startsWith('.') || part === 'node_modules' || part === '__MACOSX'
  );
}

function stripZipExt(fileName: string): string {
  return fileName.replace(/\.zip$/i, '').trim() || 'Imported Obsidian Vault';
}

async function readBlobBytesSafely(
  blob: Blob,
  label: string,
  options?: { timeoutMs?: number; maxBytes?: number; signal?: AbortSignal }
): Promise<Uint8Array> {
  const maxBytes = options?.maxBytes ?? MAX_OBSIDIAN_ZIP_IN_MEMORY_BYTES;
  const timeoutMs = options?.timeoutMs ?? OBSIDIAN_ZIP_READ_TIMEOUT_MS;

  if (options?.signal?.aborted) {
    throw new Error('Import cancelled');
  }
  if (typeof blob.size === 'number' && blob.size > maxBytes) {
    throw new Error(
      `Vault archive exceeds ${(maxBytes / (1024 * 1024)).toFixed(0)} MB limit.`
    );
  }

  let timer: ReturnType<typeof setTimeout> | undefined;
  let abortListener: (() => void) | undefined;
  try {
    const readViaBufferReader = () =>
      new Promise<ArrayBuffer>((resolve, reject) => {
        if (typeof FileReader === 'undefined') {
          reject(new Error('FileReader unavailable'));
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          if (reader.result instanceof ArrayBuffer) {
            resolve(reader.result);
          } else {
            reject(new Error('Failed to read archive bytes'));
          }
        };
        reader.onerror = () =>
          reject(reader.error ?? new Error(`Failed to read ${label}`));
        reader.onabort = () => reject(new Error('Import cancelled'));
        reader.readAsArrayBuffer(blob);
      });

    const readPromise = (async () => {
      if (typeof blob.arrayBuffer === 'function') {
        try {
          return await blob.arrayBuffer();
        } catch {
          return await readViaBufferReader();
        }
      }
      if (typeof FileReader !== 'undefined') {
        return await readViaBufferReader();
      }
      return await new Response(blob).arrayBuffer();
    })();

    const timeoutPromise = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        reject(new Error(`Timed out reading ${label}`));
      }, timeoutMs);
    });

    const racers: Promise<ArrayBuffer>[] = [readPromise, timeoutPromise];
    if (options?.signal) {
      const sig = options.signal;
      racers.push(
        new Promise<never>((_, reject) => {
          abortListener = () => reject(new Error('Import cancelled'));
          if (sig.aborted) {
            abortListener();
          } else {
            sig.addEventListener('abort', abortListener, { once: true });
          }
        })
      );
    }

    const buf = await Promise.race(racers);
    return new Uint8Array(buf);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
    if (options?.signal && abortListener) {
      options.signal.removeEventListener('abort', abortListener);
    }
  }
}

/**
 * Extracts Markdown notes and nested subfolder structure directly from an offline `.zip` archive
 * (mobile browsers, iframes, desktop, and Android), skipping `.obsidian`, `__MACOSX`, and binaries
 * before decompression.
 */
export async function readObsidianZipBytes(
  zipBytes: Uint8Array,
  archiveFileName = 'Obsidian Vault.zip',
  options?: {
    onProgress?: (processed: number, total: number) => void;
    maxFileBytes?: number;
    maxFiles?: number;
    signal?: AbortSignal;
  }
): Promise<DirectoryImportCollection> {
  if (options?.signal?.aborted) {
    throw new Error('Import cancelled');
  }
  if (zipBytes.byteLength === 0) {
    throw new Error('Selected .zip archive is empty.');
  }
  if (zipBytes.byteLength > MAX_OBSIDIAN_ZIP_IN_MEMORY_BYTES) {
    throw new Error(
      `Vault archive exceeds ${(MAX_OBSIDIAN_ZIP_IN_MEMORY_BYTES / (1024 * 1024)).toFixed(0)} MB in-memory limit.`
    );
  }

  const maxFileBytes = options?.maxFileBytes ?? MAX_OBSIDIAN_MARKDOWN_FILE_BYTES;
  const maxFiles = options?.maxFiles ?? MAX_OBSIDIAN_FILES;

  let skippedBinaryCount = 0;
  let skippedHiddenCount = 0;
  let skippedErrorCount = 0;
  let acceptedCount = 0;

  const entryMetaByRawName = new Map<
    string,
    {
      normPath: string;
      mtimeMs: number;
      entryType: 'markdown' | 'media';
      mediaClass?: { kind: NoteMediaKind; mimeType: string };
    }
  >();

  let unzipped: Record<string, Uint8Array>;
  try {
    unzipped = unzipSync(zipBytes, {
      filter: (info) => {
        const norm = normalizeArchiveEntryPath(info.name);
        if (!norm) return false;
        if (isArchiveSystemHiddenPath(norm)) {
          skippedHiddenCount += 1;
          return false;
        }
        const parts = norm.split('/');
        const baseName = parts[parts.length - 1] || '';
        const isMd = isMarkdownFileName(baseName);
        const mediaClass = isMd ? null : classifyNoteMediaFile(baseName);
        if (!isMd && !mediaClass) {
          skippedBinaryCount += 1;
          return false;
        }
        const entryLimit = isMd ? maxFileBytes : MAX_NOTE_MEDIA_FILE_BYTES;
        if (typeof info.originalSize === 'number' && info.originalSize > entryLimit) {
          skippedErrorCount += 1;
          return false;
        }
        if (acceptedCount >= maxFiles) {
          return false;
        }
        acceptedCount += 1;
        const mtimeMs =
          info.mtime instanceof Date && Number.isFinite(info.mtime.getTime())
            ? info.mtime.getTime()
            : Date.now();
        entryMetaByRawName.set(info.name, {
          normPath: norm,
          mtimeMs,
          entryType: isMd ? 'markdown' : 'media',
          ...(mediaClass ? { mediaClass } : {}),
        });
        return true;
      },
    });
  } catch {
    throw new Error(
      'Could not open this .zip archive. Make sure it is a valid, unencrypted .zip file.'
    );
  }

  const rawEntries = Object.entries(unzipped);
  const resolvedList = rawEntries
    .map(([rawName, bytes]) => {
      const meta = entryMetaByRawName.get(rawName);
      const normPath = meta?.normPath ?? normalizeArchiveEntryPath(rawName);
      if (!normPath) return null;
      return {
        normPath,
        bytes,
        mtimeMs: meta?.mtimeMs ?? Date.now(),
        entryType: meta?.entryType ?? (isMarkdownFileName(normPath) ? 'markdown' : 'media'),
        mediaClass: meta?.mediaClass ?? classifyNoteMediaFile(normPath) ?? undefined,
      };
    })
    .filter(
      (
        item
      ): item is {
        normPath: string;
        bytes: Uint8Array;
        mtimeMs: number;
        entryType: 'markdown' | 'media';
        mediaClass: { kind: NoteMediaKind; mimeType: string } | undefined;
      } => item !== null
    );

  // Unwrap a single shared outer directory (e.g., Android/macOS "Compress Folder" -> `VaultName/...`)
  let commonRoot = '';
  if (resolvedList.length > 0) {
    const firstParts = resolvedList[0].normPath.split('/');
    if (firstParts.length >= 2) {
      const candidateRoot = firstParts[0];
      const allShareRoot = resolvedList.every((item) => {
        const segs = item.normPath.split('/');
        return segs.length >= 2 && segs[0] === candidateRoot;
      });
      if (allShareRoot) {
        commonRoot = candidateRoot;
      }
    }
  }

  const markdownFiles: ObsidianVaultFileEntry[] = [];
  const mediaFiles: ObsidianMediaFileEntry[] = [];
  const total = resolvedList.length;
  const decodeBatchSize = 40;

  for (let start = 0; start < total; start += decodeBatchSize) {
    if (options?.signal?.aborted) {
      throw new Error('Import cancelled');
    }
    const end = Math.min(total, start + decodeBatchSize);
    for (let i = start; i < end; i++) {
      const item = resolvedList[i];
      const segs = item.normPath.split('/');
      const innerPath = commonRoot ? segs.slice(1).join('/') : item.normPath;
      const baseName = segs[segs.length - 1] || 'Untitled';

      if (item.entryType === 'media' && item.mediaClass) {
        if (item.bytes.byteLength > MAX_NOTE_MEDIA_FILE_BYTES) {
          skippedErrorCount += 1;
          continue;
        }
        const blob = new Blob([new Uint8Array(item.bytes)], { type: item.mediaClass.mimeType });
        mediaFiles.push({
          relativePath: innerPath,
          name: baseName,
          kind: item.mediaClass.kind,
          mimeType: item.mediaClass.mimeType,
          sizeBytes: item.bytes.byteLength,
          lastModified: item.mtimeMs,
          blob,
        });
        continue;
      }

      if (item.bytes.byteLength > maxFileBytes) {
        skippedErrorCount += 1;
        continue;
      }
      let content = strFromU8(item.bytes);
      if (content.startsWith('\uFEFF')) {
        content = content.slice(1);
      }
      markdownFiles.push({
        relativePath: innerPath,
        name: baseName || 'Untitled.md',
        content,
        lastModified: item.mtimeMs,
      });
    }
    options?.onProgress?.(end, total);
    if (end < total) {
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
  }

  return {
    vaultName: commonRoot || stripZipExt(archiveFileName),
    markdownFiles,
    mediaFiles,
    skippedBinaryCount,
    skippedHiddenCount,
    skippedErrorCount,
  };
}

function readZipU16LE(bytes: Uint8Array, offset: number): number {
  return bytes[offset] | (bytes[offset + 1] << 8);
}

function readZipU32LE(bytes: Uint8Array, offset: number): number {
  return (
    (bytes[offset] |
      (bytes[offset + 1] << 8) |
      (bytes[offset + 2] << 16) |
      (bytes[offset + 3] << 24)) >>>
    0
  );
}

function readZipU64LE(bytes: Uint8Array, offset: number): number {
  return readZipU32LE(bytes, offset) + readZipU32LE(bytes, offset + 4) * 4294967296;
}

function decodeZipDosDateTime(dosTime: number, dosDate: number): number {
  const year = ((dosDate >> 9) & 127) + 1980;
  const month = ((dosDate >> 5) & 15) - 1;
  const day = dosDate & 31;
  const hour = (dosTime >> 11) & 31;
  const minute = (dosTime >> 5) & 63;
  const second = (dosTime & 31) * 2;
  const ms = new Date(year, month, day, hour, minute, second).getTime();
  return Number.isFinite(ms) ? ms : Date.now();
}

const zipUtf8FatalDecoder =
  typeof TextDecoder !== 'undefined'
    ? new TextDecoder('utf-8', { fatal: true })
    : null;

function decodeZipEntryFilename(nameBytes: Uint8Array, isUtf8Flag: boolean): string {
  if (isUtf8Flag) {
    return strFromU8(nameBytes);
  }
  if (zipUtf8FatalDecoder) {
    try {
      return zipUtf8FatalDecoder.decode(nameBytes);
    } catch {
      // Non-UTF-8 OEM/Latin-1 legacy ZIP filename
    }
  }
  return strFromU8(nameBytes, true);
}

interface StreamedZipEntry {
  normPath: string;
  compression: number;
  mtimeMs: number;
  compSize: number;
  uncompSize: number;
  localHeaderOffset: number;
  entryType: 'markdown' | 'media';
  mediaClass?: { kind: NoteMediaKind; mimeType: string };
}

const INVALID_ZIP_ERROR_MSG =
  'Could not open this .zip archive. Make sure it is a valid, unencrypted .zip file.';
const MAX_ZIP_CENTRAL_DIR_BYTES = 128 * 1024 * 1024;
const STREAM_ZIP_BATCH_MAX_ENTRIES = 12;
const STREAM_ZIP_BATCH_MAX_BYTES = 8 * 1024 * 1024;
const LOCAL_HEADER_PREFETCH_EXTRA = 256;

/**
 * Streams an offline `.zip` vault directly from a `File` via `Blob.slice()` Central-Directory
 * random access, never loading the entire compressed archive or skipped binaries/videos into RAM.
 * Supports Zip64 archives up to `MAX_OBSIDIAN_ZIP_FILE_BYTES` (2 GB).
 */
export async function readObsidianZipFile(
  file: File,
  options?: {
    onProgress?: (processed: number, total: number) => void;
    timeoutMs?: number;
    maxFileBytes?: number;
    maxFiles?: number;
    signal?: AbortSignal;
  }
): Promise<DirectoryImportCollection> {
  if (options?.signal?.aborted) {
    throw new Error('Import cancelled');
  }
  if (file.size === 0) {
    throw new Error('Selected .zip archive is empty.');
  }
  if (file.size > MAX_OBSIDIAN_ZIP_FILE_BYTES) {
    throw new Error(
      `Vault archive exceeds ${(MAX_OBSIDIAN_ZIP_FILE_BYTES / (1024 * 1024 * 1024)).toFixed(0)} GB limit.`
    );
  }

  // Fallback for non-sliceable File polyfills
  if (typeof file.slice !== 'function') {
    const bytes = await readBlobBytesSafely(file, file.name || 'archive', {
      timeoutMs: options?.timeoutMs,
      maxBytes: MAX_OBSIDIAN_ZIP_IN_MEMORY_BYTES,
      signal: options?.signal,
    });
    return readObsidianZipBytes(bytes, file.name, options);
  }

  const label = file.name || 'Obsidian Vault.zip';
  const readSlice = (start: number, end: number) =>
    readBlobBytesSafely(file.slice(start, end), label, {
      timeoutMs: options?.timeoutMs,
      maxBytes: MAX_ZIP_CENTRAL_DIR_BYTES,
      signal: options?.signal,
    });

  if (file.size < 22) {
    throw new Error(INVALID_ZIP_ERROR_MSG);
  }

  const tailSize = Math.min(file.size, 65_558 + 22);
  const tailStart = file.size - tailSize;
  const tailBytes = await readSlice(tailStart, file.size);

  let eocdPos = -1;
  for (let pos = tailBytes.length - 22; pos >= 0; pos--) {
    if (readZipU32LE(tailBytes, pos) === 0x06054b50) {
      const commentLen = readZipU16LE(tailBytes, pos + 20);
      if (pos + 22 + commentLen <= tailBytes.length) {
        eocdPos = pos;
        break;
      }
    }
  }

  if (eocdPos < 0) {
    throw new Error(INVALID_ZIP_ERROR_MSG);
  }

  let totalEntries = readZipU16LE(tailBytes, eocdPos + 10);
  let cdSize = readZipU32LE(tailBytes, eocdPos + 12);
  let cdOffset = readZipU32LE(tailBytes, eocdPos + 16);

  // Check for Zip64 End of Central Directory Locator (`PK\x06\x07`) right before EOCD
  if (eocdPos >= 20 && readZipU32LE(tailBytes, eocdPos - 20) === 0x07064b50) {
    const zip64EocdOffset = readZipU64LE(tailBytes, eocdPos - 12);
    if (zip64EocdOffset >= 0 && zip64EocdOffset + 56 <= file.size) {
      const z64 =
        zip64EocdOffset >= tailStart &&
        zip64EocdOffset + 56 <= tailStart + tailBytes.length
          ? tailBytes.subarray(
              zip64EocdOffset - tailStart,
              zip64EocdOffset - tailStart + 56
            )
          : await readSlice(zip64EocdOffset, zip64EocdOffset + 56);
      if (z64.length >= 56 && readZipU32LE(z64, 0) === 0x06064b50) {
        totalEntries = readZipU64LE(z64, 32);
        cdSize = readZipU64LE(z64, 40);
        cdOffset = readZipU64LE(z64, 48);
      }
    }
  }

  if (totalEntries === 0) {
    return {
      vaultName: stripZipExt(file.name),
      markdownFiles: [],
      mediaFiles: [],
      skippedBinaryCount: 0,
      skippedHiddenCount: 0,
      skippedErrorCount: 0,
    };
  }

  if (
    !Number.isFinite(cdOffset) ||
    !Number.isFinite(cdSize) ||
    cdOffset < 0 ||
    cdSize <= 0 ||
    cdSize > MAX_ZIP_CENTRAL_DIR_BYTES ||
    cdOffset + cdSize > file.size
  ) {
    throw new Error(INVALID_ZIP_ERROR_MSG);
  }

  const cdBytes = await readSlice(cdOffset, cdOffset + cdSize);

  const maxFileBytes = options?.maxFileBytes ?? MAX_OBSIDIAN_MARKDOWN_FILE_BYTES;
  const maxFiles = options?.maxFiles ?? MAX_OBSIDIAN_FILES;

  let skippedBinaryCount = 0;
  let skippedHiddenCount = 0;
  let skippedErrorCount = 0;
  let encryptedEntryCount = 0;

  const acceptedEntries: StreamedZipEntry[] = [];
  let cdCursor = 0;

  for (let i = 0; i < totalEntries; i++) {
    if (cdCursor + 46 > cdBytes.length || readZipU32LE(cdBytes, cdCursor) !== 0x02014b50) {
      throw new Error(INVALID_ZIP_ERROR_MSG);
    }

    const flags = readZipU16LE(cdBytes, cdCursor + 8);
    const compression = readZipU16LE(cdBytes, cdCursor + 10);
    const dosTime = readZipU16LE(cdBytes, cdCursor + 12);
    const dosDate = readZipU16LE(cdBytes, cdCursor + 14);
    let compSize = readZipU32LE(cdBytes, cdCursor + 20);
    let uncompSize = readZipU32LE(cdBytes, cdCursor + 24);
    const fnLen = readZipU16LE(cdBytes, cdCursor + 28);
    const extraLen = readZipU16LE(cdBytes, cdCursor + 30);
    const commentLen = readZipU16LE(cdBytes, cdCursor + 32);
    let localHeaderOffset = readZipU32LE(cdBytes, cdCursor + 42);

    const nextCursor = cdCursor + 46 + fnLen + extraLen + commentLen;
    if (nextCursor > cdBytes.length) {
      throw new Error(INVALID_ZIP_ERROR_MSG);
    }

    const rawName = decodeZipEntryFilename(
      cdBytes.subarray(cdCursor + 46, cdCursor + 46 + fnLen),
      (flags & 0x0800) !== 0
    );

    if (
      extraLen > 0 &&
      (uncompSize === 0xffffffff || compSize === 0xffffffff || localHeaderOffset === 0xffffffff)
    ) {
      const extraStart = cdCursor + 46 + fnLen;
      const extraEnd = extraStart + extraLen;
      let exPos = extraStart;
      while (exPos + 4 <= extraEnd) {
        const headerId = readZipU16LE(cdBytes, exPos);
        const dataSize = readZipU16LE(cdBytes, exPos + 2);
        const fieldEnd = Math.min(extraEnd, exPos + 4 + dataSize);
        if (headerId === 0x0001) {
          let zPos = exPos + 4;
          if (uncompSize === 0xffffffff && zPos + 8 <= fieldEnd) {
            uncompSize = readZipU64LE(cdBytes, zPos);
            zPos += 8;
          }
          if (compSize === 0xffffffff && zPos + 8 <= fieldEnd) {
            compSize = readZipU64LE(cdBytes, zPos);
            zPos += 8;
          }
          if (localHeaderOffset === 0xffffffff && zPos + 8 <= fieldEnd) {
            localHeaderOffset = readZipU64LE(cdBytes, zPos);
          }
          break;
        }
        exPos += 4 + dataSize;
      }
    }

    cdCursor = nextCursor;

    const norm = normalizeArchiveEntryPath(rawName);
    if (!norm) continue;

    if (isArchiveSystemHiddenPath(norm)) {
      skippedHiddenCount += 1;
      continue;
    }

    const parts = norm.split('/');
    const baseName = parts[parts.length - 1] || '';
    const isMd = isMarkdownFileName(baseName);
    const mediaClass = isMd ? null : classifyNoteMediaFile(baseName);
    if (!isMd && !mediaClass) {
      skippedBinaryCount += 1;
      continue;
    }

    if ((flags & 1) !== 0) {
      encryptedEntryCount += 1;
      skippedErrorCount += 1;
      continue;
    }

    if (compression !== 0 && compression !== 8) {
      skippedErrorCount += 1;
      continue;
    }

    const entryLimit = isMd ? maxFileBytes : MAX_NOTE_MEDIA_FILE_BYTES;
    if (
      uncompSize > entryLimit ||
      (compression === 8 && compSize > 0 && uncompSize > compSize * 1032) ||
      localHeaderOffset + 30 + compSize > file.size
    ) {
      skippedErrorCount += 1;
      continue;
    }

    if (acceptedEntries.length >= maxFiles) {
      continue;
    }

    acceptedEntries.push({
      normPath: norm,
      compression,
      mtimeMs: decodeZipDosDateTime(dosTime, dosDate),
      compSize,
      uncompSize,
      localHeaderOffset,
      entryType: isMd ? 'markdown' : 'media',
      ...(mediaClass ? { mediaClass } : {}),
    });
  }

  if (acceptedEntries.length === 0 && encryptedEntryCount > 0) {
    throw new Error(INVALID_ZIP_ERROR_MSG);
  }

  // Unwrap a single shared outer directory (e.g., `VaultName/...`)
  let commonRoot = '';
  if (acceptedEntries.length > 0) {
    const firstParts = acceptedEntries[0].normPath.split('/');
    if (firstParts.length >= 2) {
      const candidateRoot = firstParts[0];
      const allShareRoot = acceptedEntries.every((item) => {
        const segs = item.normPath.split('/');
        return segs.length >= 2 && segs[0] === candidateRoot;
      });
      if (allShareRoot) {
        commonRoot = candidateRoot;
      }
    }
  }

  // Read sequentially by offset in bounded batches so peak RAM stays tiny even for GB archives
  const sortedEntries = [...acceptedEntries].sort(
    (a, b) => a.localHeaderOffset - b.localHeaderOffset
  );

  const markdownFiles: ObsidianVaultFileEntry[] = [];
  const mediaFiles: ObsidianMediaFileEntry[] = [];
  const total = sortedEntries.length;
  let processed = 0;

  let cursor = 0;
  while (cursor < total) {
    if (options?.signal?.aborted) {
      throw new Error('Import cancelled');
    }

    const batch: StreamedZipEntry[] = [];
    let batchEstimatedBytes = 0;
    while (cursor < total && batch.length < STREAM_ZIP_BATCH_MAX_ENTRIES) {
      const next = sortedEntries[cursor];
      const est = next.compSize + next.uncompSize;
      if (batch.length > 0 && batchEstimatedBytes + est > STREAM_ZIP_BATCH_MAX_BYTES) {
        break;
      }
      batch.push(next);
      batchEstimatedBytes += est;
      cursor += 1;
    }

    const batchResults = await Promise.all(
      batch.map(async (entry) => {
        try {
          const singleReadEnd = Math.min(
            file.size,
            entry.localHeaderOffset + 30 + LOCAL_HEADER_PREFETCH_EXTRA + entry.compSize
          );
          const prefetched = await readSlice(entry.localHeaderOffset, singleReadEnd);
          if (prefetched.length < 30 || readZipU32LE(prefetched, 0) !== 0x04034b50) {
            return { ok: false as const };
          }
          const lfnLen = readZipU16LE(prefetched, 26);
          const lexLen = readZipU16LE(prefetched, 28);
          const dataOffset = 30 + lfnLen + lexLen;

          let compressed: Uint8Array;
          if (entry.compSize === 0) {
            compressed = new Uint8Array(0);
          } else if (dataOffset + entry.compSize <= prefetched.length) {
            compressed = prefetched.subarray(dataOffset, dataOffset + entry.compSize);
          } else {
            const absDataStart = entry.localHeaderOffset + dataOffset;
            if (absDataStart + entry.compSize > file.size) {
              return { ok: false as const };
            }
            compressed = await readSlice(absDataStart, absDataStart + entry.compSize);
          }

          let uncompressed: Uint8Array;
          if (entry.compression === 0) {
            uncompressed = compressed;
          } else if (entry.compSize === 0 && entry.uncompSize === 0) {
            uncompressed = new Uint8Array(0);
          } else {
            try {
              uncompressed =
                entry.uncompSize > 0
                  ? inflateSync(compressed, { out: new Uint8Array(entry.uncompSize) })
                  : inflateSync(compressed);
            } catch {
              uncompressed = inflateSync(compressed);
            }
          }

          const entryLimit =
            entry.entryType === 'markdown' ? maxFileBytes : MAX_NOTE_MEDIA_FILE_BYTES;
          if (uncompressed.byteLength > entryLimit) {
            return { ok: false as const };
          }

          const segs = entry.normPath.split('/');
          const innerPath = commonRoot ? segs.slice(1).join('/') : entry.normPath;
          const baseName = segs[segs.length - 1] || 'Untitled';

          if (entry.entryType === 'media' && entry.mediaClass) {
            const blob = new Blob([new Uint8Array(uncompressed)], {
              type: entry.mediaClass.mimeType,
            });
            return {
              ok: true as const,
              type: 'media' as const,
              entry: {
                relativePath: innerPath,
                name: baseName,
                kind: entry.mediaClass.kind,
                mimeType: entry.mediaClass.mimeType,
                sizeBytes: blob.size,
                lastModified: entry.mtimeMs,
                blob,
              },
            };
          }

          let content = strFromU8(uncompressed);
          if (content.startsWith('\uFEFF')) {
            content = content.slice(1);
          }
          return {
            ok: true as const,
            type: 'markdown' as const,
            entry: {
              relativePath: innerPath,
              name: baseName || 'Untitled.md',
              content,
              lastModified: entry.mtimeMs,
            },
          };
        } catch {
          return { ok: false as const };
        }
      })
    );

    for (const res of batchResults) {
      if (!res.ok) {
        skippedErrorCount += 1;
      } else if (res.type === 'media') {
        mediaFiles.push(res.entry);
      } else {
        markdownFiles.push(res.entry);
      }
    }

    processed += batch.length;
    options?.onProgress?.(processed, total);
    if (cursor < total) {
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
  }

  return {
    vaultName: commonRoot || stripZipExt(file.name),
    markdownFiles,
    mediaFiles,
    skippedBinaryCount,
    skippedHiddenCount,
    skippedErrorCount,
  };
}

export function sanitizeArchiveSegment(raw: string, fallback = 'Untitled'): string {
  const cleaned = raw
    .trim()
    .replace(/[\\/:*?"<>|\u0000-\u001F]+/g, '-')
    .replace(/\.+$/g, '')
    .replace(/\s+/g, ' ')
    .slice(0, 80)
    .trim();
  if (!cleaned || cleaned === '.' || cleaned === '..') return fallback;
  return cleaned;
}

/**
 * Serializes study notes and referenced offline media attachments into an Obsidian-compatible
 * `.zip` vault preserving Notebook -> Subfolder -> `<Note Title>.md`, `attachments/*`,
 * rewritten relative media links, frontmatter, tags, and wikilinks.
 */
export async function buildObsidianVaultZipBytes(params: {
  notes: StudyNote[];
  notebooks: StudyNotebook[];
  folders: StudyNoteFolder[];
  noteMediaMeta?: ReadonlyArray<StudyNoteMediaMeta>;
  mediaBlobsById?: Record<string, Blob>;
  loadMediaBlob?: (mediaId: string) => Promise<Blob | undefined>;
  rootFolderName?: string;
  dateStamp?: string;
}): Promise<{
  zipBytes: Uint8Array;
  fileCount: number;
  folderCount: number;
  attachmentCount: number;
  fileName: string;
}> {
  const rootFolder = sanitizeArchiveSegment(params.rootFolderName || 'Vade Study Vault', 'Vade Study Vault');
  const notebooksById = new Map(params.notebooks.map((nb) => [nb.id, nb]));
  const zipFiles: Record<string, Uint8Array> = {};
  const usedNotePaths = new Set<string>();
  const usedAttachmentPaths = new Set<string>();
  const archiveRelPathByMediaId = new Map<string, string>();
  const referencedMediaById = new Map<string, StudyNoteMediaMeta>();
  const uniqueFolderPaths = new Set<string>();
  const mediaList = params.noteMediaMeta ?? [];

  const getArchivePathForMedia = (meta: StudyNoteMediaMeta): string => {
    const existing = archiveRelPathByMediaId.get(meta.id);
    if (existing) return existing;
    const cleanName = sanitizeNoteMediaFileName(meta.fileName, meta.kind, meta.mimeType);
    const dotIdx = cleanName.lastIndexOf('.');
    const stem = dotIdx > 0 ? cleanName.slice(0, dotIdx) : cleanName;
    const ext = dotIdx > 0 ? cleanName.slice(dotIdx) : '';
    let candidate = `attachments/${cleanName}`;
    let collision = 2;
    while (usedAttachmentPaths.has(candidate.toLowerCase())) {
      candidate = `attachments/${stem} (${collision})${ext}`;
      collision += 1;
    }
    usedAttachmentPaths.add(candidate.toLowerCase());
    archiveRelPathByMediaId.set(meta.id, candidate);
    return candidate;
  };

  for (const note of params.notes) {
    const nbName = note.notebookId
      ? notebooksById.get(note.notebookId)?.name
      : note.isDailyNote
        ? 'Daily Study Logs'
        : 'Unfiled';
    const topFolder = sanitizeArchiveSegment(nbName || 'Unfiled', 'Unfiled');
    const subFolders = getFolderBreadcrumbPath(note.folderId, params.folders).map((seg) =>
      sanitizeArchiveSegment(seg, 'Folder')
    );
    const dirSegments = [rootFolder, topFolder, ...subFolders];
    const dirPath = dirSegments.join('/');
    uniqueFolderPaths.add(`${topFolder}${subFolders.length > 0 ? `/${subFolders.join('/')}` : ''}`);

    const baseFile = toSafeMarkdownFileName(note.title || 'Untitled Note', 'Untitled Note');
    const stem = baseFile.replace(/\.md$/i, '');
    let candidatePath = `${dirPath}/${baseFile}`;
    let collisionIdx = 2;
    while (usedNotePaths.has(candidatePath.toLowerCase())) {
      candidatePath = `${dirPath}/${stem} (${collisionIdx}).md`;
      collisionIdx += 1;
    }
    usedNotePaths.add(candidatePath.toLowerCase());

    let markdown = exportStudyNoteToMarkdown(note, {
      notebooks: params.notebooks,
      folders: params.folders,
    });

    if (mediaList.length > 0) {
      const rewritten = rewriteMarkdownMediaForArchiveExport({
        markdown,
        mediaList,
        noteDepthFromVaultRoot: 1 + subFolders.length,
        getArchivePathForMedia,
      });
      markdown = rewritten.markdown;
      for (const m of rewritten.referencedMedia) {
        referencedMediaById.set(m.id, m);
      }
    }

    zipFiles[candidatePath] = strToU8(markdown);
  }

  let attachmentCount = 0;
  for (const meta of referencedMediaById.values()) {
    const relPath = archiveRelPathByMediaId.get(meta.id);
    if (!relPath) continue;
    const blob =
      params.mediaBlobsById?.[meta.id] ?? (await params.loadMediaBlob?.(meta.id));
    if (!blob) continue;
    const bytes = new Uint8Array(await blob.arrayBuffer());
    zipFiles[`${rootFolder}/${relPath}`] = bytes;
    attachmentCount += 1;
  }

  const stamp = params.dateStamp || new Date().toISOString().slice(0, 10);
  const zipBytes = zipSync(zipFiles, { level: 6 });

  return {
    zipBytes,
    fileCount: usedNotePaths.size,
    folderCount: uniqueFolderPaths.size,
    attachmentCount,
    fileName: `vade-study-vault-${stamp}.zip`,
  };
}
