import type { StudyNote, StudyNoteFolder, StudyNotebook } from '../types/vade';
import {
  NOTEBOOK_COLOR_ORDER,
  createVaultEntityId,
  mergeTagsWithInlineContent,
  normalizeNoteTitleKey,
} from './studyNotesVault';

export interface ObsidianVaultFileEntry {
  relativePath: string;
  name: string;
  content: string;
  lastModified: number;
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

export interface ObsidianImportPlan {
  notebooksToCreate: StudyNotebook[];
  foldersToCreate: StudyNoteFolder[];
  notesToCreate: StudyNote[];
  notesToUpdate: StudyNote[];
  skippedDuplicateCount: number;
  skippedEmptyCount: number;
  totalMarkdownFiles: number;
  previewSummary: {
    notebookNames: string[];
    folderCount: number;
    newNoteCount: number;
    updatedNoteCount: number;
  };
}

export interface DirectoryImportCollection {
  vaultName: string;
  markdownFiles: ObsidianVaultFileEntry[];
  skippedBinaryCount: number;
  skippedHiddenCount: number;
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

function isHiddenPath(relativePath: string): boolean {
  const parts = relativePath.replace(/\\/g, '/').split('/').filter(Boolean);
  return parts.some((part) => part.startsWith('.'));
}

function isMarkdownFileName(name: string): boolean {
  return /\.(?:md|markdown)$/i.test(name);
}

/**
 * Normalizes browser `FileList` (either from `<input webkitdirectory>` or multi-`.md` file picker)
 * into clean Markdown entries while counting hidden (`.obsidian/`, `.trash/`) & binary files.
 */
export async function readObsidianFilesFromFileList(
  fileList: FileList | File[]
): Promise<DirectoryImportCollection> {
  const files = Array.from(fileList);
  const markdownFiles: ObsidianVaultFileEntry[] = [];
  let skippedBinaryCount = 0;
  let skippedHiddenCount = 0;
  let detectedVaultName = '';

  for (const file of files) {
    const rawRel =
      ((file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name)
        .replace(/\\/g, '/');
    const segments = rawRel.split('/').filter(Boolean);
    if (!detectedVaultName && segments.length > 1) {
      detectedVaultName = segments[0];
    }

    // Strip the outer picked directory root when webkitRelativePath is present
    const innerPath = segments.length > 1 ? segments.slice(1).join('/') : file.name;
    if (isHiddenPath(innerPath)) {
      skippedHiddenCount += 1;
      continue;
    }
    if (!isMarkdownFileName(file.name)) {
      skippedBinaryCount += 1;
      continue;
    }

    const content = await file.text();
    markdownFiles.push({
      relativePath: innerPath,
      name: file.name,
      content,
      lastModified: file.lastModified || Date.now(),
    });
  }

  return {
    vaultName: detectedVaultName || 'Imported Obsidian Vault',
    markdownFiles,
    skippedBinaryCount,
    skippedHiddenCount,
  };
}

/**
 * Walks a picked `FileSystemDirectoryHandle` recursively (Chrome / Android Chromium / Edge),
 * skipping `.obsidian`, `.trash`, `.git` and non-Markdown attachments cleanly.
 */
export async function readObsidianDirectoryHandle(
  rootHandle: FileSystemDirectoryHandle
): Promise<DirectoryImportCollection> {
  const markdownFiles: ObsidianVaultFileEntry[] = [];
  let skippedBinaryCount = 0;
  let skippedHiddenCount = 0;

  async function walk(
    dirHandle: FileSystemDirectoryHandle,
    prefix: string
  ): Promise<void> {
    const iterable = dirHandle as unknown as {
      values: () => AsyncIterable<FileSystemHandle>;
    };
    for await (const entry of iterable.values()) {
      if (entry.name.startsWith('.')) {
        skippedHiddenCount += 1;
        continue;
      }
      const relPath = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.kind === 'directory') {
        await walk(entry as FileSystemDirectoryHandle, relPath);
      } else if (entry.kind === 'file') {
        if (!isMarkdownFileName(entry.name)) {
          skippedBinaryCount += 1;
          continue;
        }
        const file = await (entry as FileSystemFileHandle).getFile();
        const content = await file.text();
        markdownFiles.push({
          relativePath: relPath,
          name: file.name,
          content,
          lastModified: file.lastModified || Date.now(),
        });
      }
    }
  }

  await walk(rootHandle, '');

  return {
    vaultName: rootHandle.name || 'Imported Obsidian Vault',
    markdownFiles,
    skippedBinaryCount,
    skippedHiddenCount,
  };
}

/**
 * Pure planner converting Obsidian Markdown vault entries into Vade notebooks,
 * recursively nested folders, and study notes with conflict resolution and duplicate avoidance.
 */
export function planObsidianVaultImport(params: {
  entries: ObsidianVaultFileEntry[];
  existingNotebooks: StudyNotebook[];
  existingFolders: StudyNoteFolder[];
  existingNotes: StudyNote[];
  fallbackNotebookName?: string;
  duplicateResolution?: ObsidianDuplicateResolution;
  nowMs?: number;
}): ObsidianImportPlan {
  const nowMs = params.nowMs ?? Date.now();
  const duplicateMode = params.duplicateResolution ?? 'skip';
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

  // Existing notes keyed by normalized `(notebookId, title)` and fallback `(title)`
  const existingNoteByScopedTitle = new Map<string, StudyNote>();
  const existingNoteByTitle = new Map<string, StudyNote>();
  for (const note of params.existingNotes) {
    const normTitle = normalizeNoteTitleKey(note.title);
    if (!normTitle) continue;
    existingNoteByScopedTitle.set(`${note.notebookId ?? ''}::${normTitle}`, note);
    if (!existingNoteByTitle.has(normTitle)) {
      existingNoteByTitle.set(normTitle, note);
    }
  }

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
    // Priority: YAML `notebook` + YAML `folder`, else first directory segment -> Notebook and remaining -> nested folders
    let targetNotebookName = parsed.notebookName || dirParts[0] || fallbackName;
    let folderSegments: string[] = [];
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

    const mergedTags = mergeTagsWithInlineContent(parsed.tags, finalContent);
    const normTitle = normalizeNoteTitleKey(title);
    const existingMatch =
      existingNoteByScopedTitle.get(`${notebook.id}::${normTitle}`) ??
      existingNoteByTitle.get(normTitle);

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
    existingNoteByScopedTitle.set(`${notebook.id}::${normalizeNoteTitleKey(uniqueTitle)}`, createdNote);
    if (!existingNoteByTitle.has(normalizeNoteTitleKey(uniqueTitle))) {
      existingNoteByTitle.set(normalizeNoteTitleKey(uniqueTitle), createdNote);
    }
  }

  return {
    notebooksToCreate,
    foldersToCreate,
    notesToCreate,
    notesToUpdate,
    skippedDuplicateCount,
    skippedEmptyCount,
    totalMarkdownFiles: params.entries.length,
    previewSummary: {
      notebookNames: Array.from(touchedNotebookNames),
      folderCount: foldersToCreate.length,
      newNoteCount: notesToCreate.length,
      updatedNoteCount: notesToUpdate.length,
    },
  };
}
