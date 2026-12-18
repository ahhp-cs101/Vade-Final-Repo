import type { StudyNote, StudyNoteFolder, StudyNotebook } from '../types/vade';
import { getFolderBreadcrumbPath, mergeTagsWithInlineContent } from './studyNotesVault';
import {
  buildPageTextEntryId,
  CURRENT_INDEX_VERSION,
  type IndexedPageTextEntry,
} from './searchIndexEngine';

/**
 * Reserved synthetic container ID used to index Study Notes & Obsidian Vaults
 * inside the same BM25 inverted index and native Android SQLite FTS5 tables
 * as textbooks, while remaining isolated from textbook page counts and exports.
 */
export const STUDY_VAULT_BOOK_ID = '__study_vault__';
export const STUDY_VAULT_BOOK_TITLE = 'Study Notes & Vault';
export const STUDY_VAULT_SLOTS_META_ID = 'study_vault_slots';

export interface StudyVaultSlotRecord {
  noteId: string;
  slotPage: number;
  fingerprint: string;
  updatedAt: number;
}

export interface StudyVaultSlotMap {
  id: typeof STUDY_VAULT_SLOTS_META_ID;
  nextSlotPage: number;
  slotsByNoteId: Record<string, StudyVaultSlotRecord>;
  noteIdBySlotPage: Record<number, string>;
  updatedAt: number;
}

export interface StudyVaultIndexPlan {
  changedEntries: IndexedPageTextEntry[];
  deletedSlotPages: number[];
  nextMap: StudyVaultSlotMap;
  activeNoteCount: number;
  changedCount: number;
  removedCount: number;
  needsFullRebuild: boolean;
}

export function createEmptyStudyVaultSlotMap(nowMs = Date.now()): StudyVaultSlotMap {
  return {
    id: STUDY_VAULT_SLOTS_META_ID,
    nextSlotPage: 1,
    slotsByNoteId: {},
    noteIdBySlotPage: {},
    updatedAt: nowMs,
  };
}

/**
 * Fast deterministic non-cryptographic hash (two 32-bit FNV-1a lanes) so incremental
 * vault indexing only re-tokenizes notes whose title, content, tags, folder, or citations changed.
 */
export function hashVaultIndexString(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= ch + (i & 0xff);
    h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
  }
  return `${input.length}:${h1.toString(36)}-${h2.toString(36)}`;
}

/**
 * Strips common Markdown/Obsidian formatting syntax while keeping clinical terms,
 * callout titles, wikilink targets, inline `#tags`, formulas, and table values searchable.
 */
export function stripMarkdownForIndex(rawMarkdown: string): string {
  if (!rawMarkdown) return '';
  let text = rawMarkdown.replace(/\r\n?/g, '\n');

  // Remove YAML frontmatter delimiters while keeping key/value words searchable
  text = text.replace(/^---\n([\s\S]*?)\n---\n?/, '$1\n');

  // Unwrap Obsidian embeds ![[file.png|caption]] -> file caption (skip raw noisy extensions)
  text = text.replace(/!\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_m, target: string, alias?: string) => {
    if (alias && alias.trim()) return alias.trim();
    const clean = target.trim().replace(/\.[^.]{2,5}$/, '').replace(/[-_]+/g, ' ');
    return clean;
  });

  // Unwrap [[Target|Alias]] -> Target Alias
  text = text.replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$1 $2');
  text = text.replace(/\[\[([^\]]+)\]\]/g, '$1');

  // Unwrap Markdown links [Label](url) -> Label
  text = text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');

  // Drop Obsidian block IDs (`^abc123`)
  text = text.replace(/\s+\^[a-zA-Z0-9_-]+\s*$/gm, '');

  // Unwrap callout headers `> [!clinical] Title` -> `Title`
  text = text.replace(/^\s*>\s*\[!\s*([a-zA-Z0-9_-]+)\s*\][+-]?\s*/gm, '$1 ');

  // Remove blockquote markers, checklist markers, code fences, heading hashes, emphasis delimiters
  text = text
    .replace(/^\s*>\s?/gm, '')
    .replace(/^\s*[-*+]\s+\[[ xX/\-><!?*]\]\s*/gm, '')
    .replace(/^\s*#{1,6}\s+/gm, '')
    .replace(/```[a-zA-Z0-9_-]*\n?/g, '\n')
    .replace(/~~~/g, '\n')
    .replace(/==([^=\n]+)==/g, '$1')
    .replace(/\*\*([^*\n]+)\*\*/g, '$1')
    .replace(/__([^_\n]+)__/g, '$1')
    .replace(/~~([^~\n]+)~~/g, '$1')
    .replace(/`([^`\n]+)`/g, '$1')
    .replace(/\|/g, ' ')
    .replace(/^\s*:?-{3,}:?\s*$/gm, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return text;
}

/**
 * Formats a StudyNote into a structured document string for BM25/FTS5 indexing.
 * Places Title, `#tags`, notebook/folder breadcrumb, and cited textbook names on the
 * opening lines so `tokenizePageForInvertedIndex` grants them the heading boost (1.25x).
 */
export function formatStudyNoteForSearchIndex(
  note: StudyNote,
  notebookName?: string,
  folderPath?: string
): string {
  const title = (note.title || 'Untitled Note').trim();
  const tags = mergeTagsWithInlineContent(note.tags, note.content);
  const metaParts: string[] = [];
  if (notebookName?.trim()) metaParts.push(notebookName.trim());
  if (folderPath?.trim()) metaParts.push(folderPath.trim());
  if (note.isDailyNote && note.dailyDateIso) metaParts.push(`Daily ${note.dailyDateIso}`);

  const citations = (note.bookCitations ?? [])
    .map((c) => [c.bookTitle, c.topicTitle, c.label].filter(Boolean).join(' '))
    .filter(Boolean);

  const headerLines = [
    title,
    tags.length > 0 ? tags.map((t) => `#${t}`).join(' ') : '',
    metaParts.length > 0 ? metaParts.join(' / ') : '',
    citations.length > 0 ? citations.join(' · ') : '',
  ].filter(Boolean);

  const cleanBody = stripMarkdownForIndex(note.content);
  if (!cleanBody) {
    return headerLines.join('\n');
  }
  return `${headerLines.join('\n')}\n\n${cleanBody}`;
}

export function computeStudyNoteFingerprint(
  note: StudyNote,
  notebookName?: string,
  folderPath?: string
): string {
  const payload = formatStudyNoteForSearchIndex(note, notebookName, folderPath);
  return hashVaultIndexString(payload);
}

/**
 * Builds an incremental sync plan between the current `StudyNote[]` workspace state
 * and the persisted `StudyVaultSlotMap`. Preserves stable `slotPage` integers (`1..999_999`)
 * so `scorePostingsBM25` stays well below its 1,000,000 page stride per book.
 */
export function buildStudyVaultIndexPlan(
  notes: StudyNote[],
  notebooks: StudyNotebook[],
  folders: StudyNoteFolder[],
  existingMap?: StudyVaultSlotMap | null,
  nowMs = Date.now(),
  options?: { forceRebuild?: boolean }
): StudyVaultIndexPlan {
  const forceRebuild = Boolean(options?.forceRebuild);
  const baseMap = forceRebuild || !existingMap ? createEmptyStudyVaultSlotMap(nowMs) : existingMap;
  const notebookById = new Map(notebooks.map((nb) => [nb.id, nb.name]));

  const prevSlots = baseMap.slotsByNoteId;
  const nextSlots: Record<string, StudyVaultSlotRecord> = {};
  const nextNoteIdBySlot: Record<number, string> = {};
  const changedEntries: IndexedPageTextEntry[] = [];
  const activeIds = new Set<string>();

  // Assign next available slot monotonically when creating fresh entries, recycling gap only near limit
  let nextSlotPage = Math.max(1, baseMap.nextSlotPage || 1);
  if (nextSlotPage >= 990_000) {
    nextSlotPage = 1;
  }

  const usedSlots = new Set<number>();
  for (const note of notes) {
    activeIds.add(note.id);
    const existing = prevSlots[note.id];
    if (existing && existing.slotPage >= 1 && existing.slotPage < 999_999 && !usedSlots.has(existing.slotPage)) {
      usedSlots.add(existing.slotPage);
    }
  }

  const allocateSlot = (): number => {
    while (usedSlots.has(nextSlotPage) && nextSlotPage < 999_999) {
      nextSlotPage++;
    }
    const chosen = nextSlotPage;
    usedSlots.add(chosen);
    nextSlotPage++;
    return chosen;
  };

  for (const note of notes) {
    const notebookName = note.notebookId ? notebookById.get(note.notebookId) : undefined;
    const folderPath = note.folderId ? getFolderBreadcrumbPath(note.folderId, folders).join(' / ') : undefined;
    const formattedText = formatStudyNoteForSearchIndex(note, notebookName, folderPath);
    const fingerprint = hashVaultIndexString(formattedText);
    const existing = prevSlots[note.id];

    const slotPage =
      existing && existing.slotPage >= 1 && existing.slotPage < 999_999
        ? existing.slotPage
        : allocateSlot();

    const changed = forceRebuild || !existing || existing.fingerprint !== fingerprint;
    if (changed) {
      changedEntries.push({
        id: buildPageTextEntryId(STUDY_VAULT_BOOK_ID, slotPage),
        bookId: STUDY_VAULT_BOOK_ID,
        pageNumber: slotPage,
        text: formattedText,
        updatedAt: nowMs,
        indexVersion: CURRENT_INDEX_VERSION,
      });
    }

    nextSlots[note.id] = {
      noteId: note.id,
      slotPage,
      fingerprint,
      updatedAt: changed ? nowMs : existing.updatedAt,
    };
    nextNoteIdBySlot[slotPage] = note.id;
  }

  const deletedSlotPages: number[] = [];
  if (existingMap && !forceRebuild) {
    for (const [oldNoteId, rec] of Object.entries(existingMap.slotsByNoteId)) {
      if (!activeIds.has(oldNoteId)) {
        deletedSlotPages.push(rec.slotPage);
      }
    }
  }

  const needsFullRebuild = forceRebuild || deletedSlotPages.length > 0;

  return {
    changedEntries,
    deletedSlotPages,
    nextMap: {
      id: STUDY_VAULT_SLOTS_META_ID,
      nextSlotPage,
      slotsByNoteId: nextSlots,
      noteIdBySlotPage: nextNoteIdBySlot,
      updatedAt: nowMs,
    },
    activeNoteCount: notes.length,
    changedCount: changedEntries.length,
    removedCount: deletedSlotPages.length,
    needsFullRebuild,
  };
}

/**
 * Extracts explicit `#tag` filters from a Global Search query while returning the
 * remaining free-text portion (e.g. `"#pharma airway edema"` -> `{ tags: ['pharma'], textQuery: 'airway edema' }`).
 */
export function extractTagFilterFromQuery(rawQuery: string): {
  tags: string[];
  textQuery: string;
} {
  const tags: string[] = [];
  const textParts: string[] = [];
  const tokens = rawQuery.trim().split(/\s+/).filter(Boolean);

  for (const token of tokens) {
    const m = token.match(/^#([a-zA-Z0-9_/-]{1,48})$/);
    if (m) {
      const normalized = m[1].toLowerCase();
      if (!tags.includes(normalized)) tags.push(normalized);
    } else {
      textParts.push(token);
    }
  }

  return {
    tags,
    textQuery: textParts.join(' '),
  };
}
