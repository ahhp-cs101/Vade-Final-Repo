import type { NoteMediaKind, StudyNote, StudyNoteMediaMeta } from '../types/vade';

export const MAX_NOTE_MEDIA_FILE_BYTES = 25 * 1024 * 1024;
export const MAX_OBSIDIAN_ZIP_WITH_MEDIA_BYTES = 2 * 1024 * 1024 * 1024;

export const NOTE_MEDIA_FILE_ACCEPT =
  '.png,.jpg,.jpeg,.webp,.gif,.svg,.bmp,.avif,.mp3,.wav,.m4a,.ogg,.oga,.opus,.aac,.flac,.weba,.mp4,.m4v,.webm,.mov,.ogv,.pdf,image/*,audio/*,video/*,application/pdf';

const EXTENSION_MEDIA_MAP: Record<string, { kind: NoteMediaKind; mimeType: string }> = {
  png: { kind: 'image', mimeType: 'image/png' },
  jpg: { kind: 'image', mimeType: 'image/jpeg' },
  jpeg: { kind: 'image', mimeType: 'image/jpeg' },
  webp: { kind: 'image', mimeType: 'image/webp' },
  gif: { kind: 'image', mimeType: 'image/gif' },
  svg: { kind: 'image', mimeType: 'image/svg+xml' },
  bmp: { kind: 'image', mimeType: 'image/bmp' },
  avif: { kind: 'image', mimeType: 'image/avif' },
  mp3: { kind: 'audio', mimeType: 'audio/mpeg' },
  wav: { kind: 'audio', mimeType: 'audio/wav' },
  m4a: { kind: 'audio', mimeType: 'audio/mp4' },
  ogg: { kind: 'audio', mimeType: 'audio/ogg' },
  oga: { kind: 'audio', mimeType: 'audio/ogg' },
  opus: { kind: 'audio', mimeType: 'audio/opus' },
  aac: { kind: 'audio', mimeType: 'audio/aac' },
  flac: { kind: 'audio', mimeType: 'audio/flac' },
  weba: { kind: 'audio', mimeType: 'audio/webm' },
  mp4: { kind: 'video', mimeType: 'video/mp4' },
  m4v: { kind: 'video', mimeType: 'video/mp4' },
  webm: { kind: 'video', mimeType: 'video/webm' },
  mov: { kind: 'video', mimeType: 'video/quicktime' },
  ogv: { kind: 'video', mimeType: 'video/ogg' },
  pdf: { kind: 'pdf', mimeType: 'application/pdf' },
};

const MIME_TO_KIND_AND_EXT: Record<string, { kind: NoteMediaKind; ext: string }> = {
  'image/png': { kind: 'image', ext: 'png' },
  'image/jpeg': { kind: 'image', ext: 'jpg' },
  'image/jpg': { kind: 'image', ext: 'jpg' },
  'image/webp': { kind: 'image', ext: 'webp' },
  'image/gif': { kind: 'image', ext: 'gif' },
  'image/svg+xml': { kind: 'image', ext: 'svg' },
  'image/bmp': { kind: 'image', ext: 'bmp' },
  'image/avif': { kind: 'image', ext: 'avif' },
  'audio/mpeg': { kind: 'audio', ext: 'mp3' },
  'audio/mp3': { kind: 'audio', ext: 'mp3' },
  'audio/wav': { kind: 'audio', ext: 'wav' },
  'audio/x-wav': { kind: 'audio', ext: 'wav' },
  'audio/wave': { kind: 'audio', ext: 'wav' },
  'audio/mp4': { kind: 'audio', ext: 'm4a' },
  'audio/x-m4a': { kind: 'audio', ext: 'm4a' },
  'audio/ogg': { kind: 'audio', ext: 'ogg' },
  'audio/opus': { kind: 'audio', ext: 'opus' },
  'audio/aac': { kind: 'audio', ext: 'aac' },
  'audio/flac': { kind: 'audio', ext: 'flac' },
  'audio/webm': { kind: 'audio', ext: 'weba' },
  'video/mp4': { kind: 'video', ext: 'mp4' },
  'video/webm': { kind: 'video', ext: 'webm' },
  'video/quicktime': { kind: 'video', ext: 'mov' },
  'video/ogg': { kind: 'video', ext: 'ogv' },
  'application/pdf': { kind: 'pdf', ext: 'pdf' },
};

function getLowerExtension(fileName: string): string {
  const clean = fileName.trim().split(/[?#]/)[0] ?? '';
  const base = clean.split(/[\\/]/).filter(Boolean).pop() ?? '';
  const dot = base.lastIndexOf('.');
  if (dot <= 0 || dot === base.length - 1) return '';
  return base.slice(dot + 1).toLowerCase();
}

export function classifyNoteMediaFile(
  fileName: string,
  mimeType = ''
): { kind: NoteMediaKind; mimeType: string } | null {
  const ext = getLowerExtension(fileName);
  const normMime = mimeType.trim().toLowerCase().split(';')[0]?.trim() ?? '';

  if (ext) {
    const byExt = EXTENSION_MEDIA_MAP[ext];
    if (byExt) {
      return {
        kind: byExt.kind,
        mimeType: normMime && MIME_TO_KIND_AND_EXT[normMime]?.kind === byExt.kind ? normMime : byExt.mimeType,
      };
    }
    return null;
  }

  if (normMime && MIME_TO_KIND_AND_EXT[normMime]) {
    return {
      kind: MIME_TO_KIND_AND_EXT[normMime].kind,
      mimeType: normMime,
    };
  }
  return null;
}

export function isSupportedNoteMediaFile(fileName: string, mimeType = ''): boolean {
  return classifyNoteMediaFile(fileName, mimeType) !== null;
}

export function createNoteMediaId(): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `nmed_${Date.now()}_${rand}`;
}

export function sanitizeNoteMediaFileName(
  rawName: string,
  fallbackKind: NoteMediaKind,
  mimeType = ''
): string {
  const base = rawName
    .trim()
    .split(/[\\/]/)
    .filter(Boolean)
    .pop()
    ?.replace(/[\\/:*?"<>|\u0000-\u001F]/g, '-')
    .trim();

  if (base && base !== '.' && base !== '..') {
    return base;
  }

  const normMime = mimeType.trim().toLowerCase().split(';')[0]?.trim() ?? '';
  const mimeInfo = normMime ? MIME_TO_KIND_AND_EXT[normMime] : undefined;
  const fallbackExt =
    mimeInfo?.ext ??
    (fallbackKind === 'image'
      ? 'png'
      : fallbackKind === 'audio'
        ? 'mp3'
        : fallbackKind === 'video'
          ? 'mp4'
          : 'pdf');

  const prefix =
    fallbackKind === 'image'
      ? 'clinical-image'
      : fallbackKind === 'audio'
        ? 'clinical-audio'
        : fallbackKind === 'video'
          ? 'clinical-video'
          : 'clinical-document';

  return `${prefix}.${fallbackExt}`;
}

export function extractTargetPathAndPage(rawTarget: string): {
  cleanTarget: string;
  pageNumber?: number;
} {
  const trimmed = rawTarget.trim();
  const pageMatch = trimmed.match(/#page=(\d+)(?:[&#].*)?$/i);
  if (!pageMatch) {
    return { cleanTarget: trimmed };
  }
  const cleanTarget = trimmed.slice(0, pageMatch.index).trim();
  const parsedPage = Number.parseInt(pageMatch[1], 10);
  if (Number.isFinite(parsedPage) && parsedPage >= 1) {
    return { cleanTarget, pageNumber: parsedPage };
  }
  return { cleanTarget };
}

export function parseVadeMediaUrl(rawHref: string): {
  mediaId: string;
  pageNumber?: number;
} | null {
  const trimmed = rawHref.trim();
  if (!/^vade-media:\/\//i.test(trimmed)) return null;
  const { cleanTarget, pageNumber } = extractTargetPathAndPage(trimmed);
  const match = cleanTarget.match(/^vade-media:\/\/([A-Za-z0-9_-]+)(?:#.*)?$/i);
  if (!match || !match[1]) return null;
  if (pageNumber !== undefined) {
    return { mediaId: match[1], pageNumber };
  }
  return { mediaId: match[1] };
}

export function formatNoteMediaMarkdown(params: {
  mediaId: string;
  fileName: string;
  caption?: string;
  kind?: NoteMediaKind;
  pageNumber?: number;
}): string {
  const rawLabel = (params.caption?.trim() || params.fileName.trim() || 'Attachment')
    .replace(/[\[\]\r\n]/g, ' ')
    .trim();
  const pageFrag =
    params.pageNumber !== undefined && Number.isFinite(params.pageNumber) && params.pageNumber >= 1
      ? `#page=${Math.floor(params.pageNumber)}`
      : '';
  return `![${rawLabel}](vade-media://${params.mediaId}${pageFrag})`;
}

export function parseObsidianEmbedDimensions(rawPipeOrAlt?: string): {
  caption?: string;
  width?: number;
  height?: number;
} {
  const trimmed = rawPipeOrAlt?.trim();
  if (!trimmed) return {};

  const parseDimsToken = (token: string): { width?: number; height?: number } | null => {
    const m = token.trim().match(/^(\d{2,4})(?:x(\d{2,4}))?$/i);
    if (!m) return null;
    const width = Math.max(24, Math.min(2400, Number.parseInt(m[1], 10)));
    const height = m[2] ? Math.max(24, Math.min(2400, Number.parseInt(m[2], 10))) : undefined;
    return height !== undefined ? { width, height } : { width };
  };

  const pipeIdx = trimmed.lastIndexOf('|');
  if (pipeIdx >= 0) {
    const left = trimmed.slice(0, pipeIdx).trim();
    const right = trimmed.slice(pipeIdx + 1).trim();
    const rightDims = parseDimsToken(right);
    if (rightDims) {
      return {
        ...(left ? { caption: left } : {}),
        ...rightDims,
      };
    }
  }

  const standaloneDims = parseDimsToken(trimmed);
  if (standaloneDims) {
    return standaloneDims;
  }

  return { caption: trimmed };
}

export function normalizeAttachmentLookupPath(rawPath: string): string {
  let decoded = rawPath.trim();
  try {
    decoded = decodeURIComponent(decoded);
  } catch {
    // keep raw path if malformed URI sequence
  }
  const normalized = decoded.replace(/\\/g, '/').replace(/^\/+/, '');
  const parts: string[] = [];
  for (const seg of normalized.split('/')) {
    const clean = seg.trim();
    if (!clean || clean === '.') continue;
    if (clean === '..') {
      if (parts.length > 0) parts.pop();
      continue;
    }
    parts.push(clean.toLowerCase());
  }
  return parts.join('/');
}

export function resolveAttachmentTarget(
  rawTarget: string,
  mediaList: ReadonlyArray<StudyNoteMediaMeta>,
  noteFolderSegments?: ReadonlyArray<string>
): { meta: StudyNoteMediaMeta; pageNumber?: number } | null {
  if (!rawTarget || mediaList.length === 0) return null;

  const vadeRef = parseVadeMediaUrl(rawTarget);
  if (vadeRef) {
    const meta = mediaList.find((m) => m.id === vadeRef.mediaId);
    if (!meta) return null;
    return vadeRef.pageNumber !== undefined ? { meta, pageNumber: vadeRef.pageNumber } : { meta };
  }

  const { cleanTarget, pageNumber } = extractTargetPathAndPage(rawTarget);
  if (!cleanTarget || /^(?:https?:|javascript:|data:|blob:|file:)/i.test(cleanTarget)) {
    return null;
  }

  const wrapResult = (meta: StudyNoteMediaMeta) =>
    pageNumber !== undefined ? { meta, pageNumber } : { meta };

  const normalizedDirect = normalizeAttachmentLookupPath(cleanTarget);
  if (!normalizedDirect) return null;

  // 1. Resolve relative to note folder segments if present
  if (noteFolderSegments && noteFolderSegments.length > 0 && !cleanTarget.startsWith('/')) {
    const rawRel = `${noteFolderSegments.join('/')}/${cleanTarget.replace(/\\/g, '/')}`;
    const resolvedFromNote = normalizeAttachmentLookupPath(rawRel);
    if (resolvedFromNote) {
      const folderMatch = mediaList.find(
        (m) => m.vaultPath && normalizeAttachmentLookupPath(m.vaultPath) === resolvedFromNote
      );
      if (folderMatch) return wrapResult(folderMatch);
    }
  }

  // 2. Direct vaultPath match (even when ../ climbs above virtual noteFolderSegments)
  const exactVaultMatch = mediaList.find(
    (m) => m.vaultPath && normalizeAttachmentLookupPath(m.vaultPath) === normalizedDirect
  );
  if (exactVaultMatch) return wrapResult(exactVaultMatch);

  // 3. Suffix match on normalized vaultPath
  const suffixMatch = mediaList.find((m) => {
    if (!m.vaultPath) return false;
    const norm = normalizeAttachmentLookupPath(m.vaultPath);
    return norm === normalizedDirect || norm.endsWith(`/${normalizedDirect}`);
  });
  if (suffixMatch) return wrapResult(suffixMatch);

  // 4. Shortest Obsidian basename match
  const baseName = normalizedDirect.split('/').pop() ?? '';
  if (baseName) {
    const baseMatch = mediaList.find((m) => m.fileName.trim().toLowerCase() === baseName);
    if (baseMatch) return wrapResult(baseMatch);
  }

  return null;
}

export function rewriteMarkdownMediaForArchiveExport(params: {
  markdown: string;
  mediaList: ReadonlyArray<StudyNoteMediaMeta>;
  noteDepthFromVaultRoot: number;
  getArchivePathForMedia: (media: StudyNoteMediaMeta) => string;
}): { markdown: string; referencedMedia: StudyNoteMediaMeta[] } {
  const { markdown, mediaList, noteDepthFromVaultRoot, getArchivePathForMedia } = params;
  const referencedById = new Map<string, StudyNoteMediaMeta>();
  const prefix = noteDepthFromVaultRoot > 0 ? '../'.repeat(noteDepthFromVaultRoot) : '';

  const encodeArchiveRelPath = (archivePath: string): string =>
    archivePath
      .replace(/\\/g, '/')
      .split('/')
      .filter(Boolean)
      .map((seg) => encodeURIComponent(seg))
      .join('/');

  let out = markdown.replace(/!\[([^\]\n]*)\]\(([^)\n]+)\)/g, (full, alt: string, rawHref: string) => {
    const parsed = parseVadeMediaUrl(rawHref);
    if (!parsed) {
      const resolvedRel = resolveAttachmentTarget(rawHref, mediaList);
      if (resolvedRel) referencedById.set(resolvedRel.meta.id, resolvedRel.meta);
      return full;
    }
    const meta = mediaList.find((m) => m.id === parsed.mediaId);
    if (!meta) return full;
    referencedById.set(meta.id, meta);
    const relPath = encodeArchiveRelPath(getArchivePathForMedia(meta));
    const pageFrag = parsed.pageNumber !== undefined ? `#page=${parsed.pageNumber}` : '';
    return `![${alt}](${prefix}${relPath}${pageFrag})`;
  });

  // Track ![[...]] embeds so binary files are still bundled cleanly while keeping native Obsidian syntax
  out.replace(/!\[\[([^\]\n]+)\]\]/g, (full, rawInner: string) => {
    const pipeIdx = rawInner.indexOf('|');
    const rawTarget = (pipeIdx >= 0 ? rawInner.slice(0, pipeIdx) : rawInner).trim();
    if (rawTarget) {
      const resolved = resolveAttachmentTarget(rawTarget, mediaList);
      if (resolved) {
        referencedById.set(resolved.meta.id, resolved.meta);
      }
    }
    return full;
  });

  return {
    markdown: out,
    referencedMedia: Array.from(referencedById.values()),
  };
}

export function collectReferencedNoteMediaIds(
  notes: ReadonlyArray<StudyNote>,
  mediaList: ReadonlyArray<StudyNoteMediaMeta>
): Set<string> {
  const kept = new Set<string>();
  if (notes.length === 0 || mediaList.length === 0) return kept;

  for (const note of notes) {
    const content = note.content || '';
    if (!content) continue;

    // 1. Standard Markdown images & embeds `![alt](href)`
    content.replace(/!\[[^\]\n]*\]\(([^)\n]+)\)/g, (full, rawHref: string) => {
      const titleMatch = rawHref.trim().match(/^(.+?)\s+(?:"[^"]*"|'[^']*')\s*$/);
      const cleanHref = titleMatch ? titleMatch[1].trim() : rawHref.trim();
      const vadeRef = parseVadeMediaUrl(cleanHref);
      if (vadeRef) {
        kept.add(vadeRef.mediaId);
        return full;
      }
      const resolved = resolveAttachmentTarget(cleanHref, mediaList);
      if (resolved) kept.add(resolved.meta.id);
      return full;
    });

    // 2. Obsidian embeds `![[target|opts]]`
    content.replace(/!\[\[([^\]\n]+)\]\]/g, (full, rawInner: string) => {
      const pipeIdx = rawInner.indexOf('|');
      const target = (pipeIdx >= 0 ? rawInner.slice(0, pipeIdx) : rawInner).trim();
      if (target) {
        const resolved = resolveAttachmentTarget(target, mediaList);
        if (resolved) kept.add(resolved.meta.id);
      }
      return full;
    });
  }

  return kept;
}

export interface NoteMediaUrlCacheOptions {
  maxEntries?: number;
  loadBlob: (mediaId: string) => Promise<Blob | null | undefined>;
  createObjectUrl?: (blob: Blob) => string;
  revokeObjectUrl?: (url: string) => void;
}

export interface NoteMediaUrlCache {
  getCachedUrl: (mediaId: string | undefined | null) => string | undefined;
  loadOrGetUrl: (mediaId: string | undefined | null) => Promise<string | undefined>;
  evict: (mediaId: string | undefined | null) => void;
  deleteEntry: (mediaId: string | undefined | null) => void;
  clear: () => void;
  size: () => number;
}

export function createNoteMediaUrlCache(options: NoteMediaUrlCacheOptions): NoteMediaUrlCache {
  const maxEntries = Math.max(1, options.maxEntries ?? 36);
  const createUrl =
    options.createObjectUrl ??
    ((blob: Blob) => URL.createObjectURL(blob));
  const revokeUrl =
    options.revokeObjectUrl ??
    ((url: string) => {
      try {
        URL.revokeObjectURL(url);
      } catch {
        // Ignore invalid object URL revocation errors
      }
    });

  const entries = new Map<string, string>();
  const inflight = new Map<string, Promise<string | undefined>>();

  const touch = (mediaId: string, url: string) => {
    entries.delete(mediaId);
    entries.set(mediaId, url);
    while (entries.size > maxEntries) {
      const oldestKey = entries.keys().next().value;
      if (oldestKey === undefined) break;
      const oldestUrl = entries.get(oldestKey);
      entries.delete(oldestKey);
      if (oldestUrl) revokeUrl(oldestUrl);
    }
  };

  const getCachedUrl = (mediaId: string | undefined | null): string | undefined => {
    if (!mediaId) return undefined;
    const hit = entries.get(mediaId);
    if (hit !== undefined) {
      entries.delete(mediaId);
      entries.set(mediaId, hit);
    }
    return hit;
  };

  const loadOrGetUrl = async (
    mediaId: string | undefined | null
  ): Promise<string | undefined> => {
    if (!mediaId) return undefined;
    const existing = getCachedUrl(mediaId);
    if (existing) return existing;

    const pending = inflight.get(mediaId);
    if (pending) return pending;

    const promise = (async () => {
      try {
        const blob = await options.loadBlob(mediaId);
        if (!blob) return undefined;
        const freshUrl = createUrl(blob);
        touch(mediaId, freshUrl);
        return freshUrl;
      } finally {
        inflight.delete(mediaId);
      }
    })();

    inflight.set(mediaId, promise);
    return promise;
  };

  const evict = (mediaId: string | undefined | null): void => {
    if (!mediaId) return;
    const existing = entries.get(mediaId);
    if (existing !== undefined) {
      entries.delete(mediaId);
      revokeUrl(existing);
    }
  };

  const clear = (): void => {
    for (const url of entries.values()) {
      revokeUrl(url);
    }
    entries.clear();
  };

  return {
    getCachedUrl,
    loadOrGetUrl,
    evict,
    deleteEntry: evict,
    clear,
    size: () => entries.size,
  };
}

export function formatCompactByteSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb >= 100 ? Math.round(kb) : kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb >= 100 ? Math.round(mb) : mb.toFixed(1)} MB`;
  return `${(mb / 1024).toFixed(1)} GB`;
}

export function formatMediaKindLabel(kind: NoteMediaKind): string {
  switch (kind) {
    case 'image':
      return 'Image';
    case 'audio':
      return 'Audio';
    case 'video':
      return 'Video';
    case 'pdf':
      return 'PDF';
  }
}
