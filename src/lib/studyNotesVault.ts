import type {
  HighlightColor,
  NoteTextbookCitation,
  StudyNote,
  StudyNoteFolder,
  StudyNotebook,
} from '../types/vade';
import { HIGHLIGHT_SEMANTIC_META } from './clinicalNotebook';
import {
  parseMarkdownFrontmatter,
  resolveWikilinkParts,
  stripObsidianComments,
} from './markdownEngine';
import { extractTargetPathAndPage, isSupportedNoteMediaFile } from './noteMedia';

export const NOTEBOOK_COLOR_ORDER: HighlightColor[] = [
  'amber',
  'sage',
  'slate',
  'rose',
  'violet',
  'peach',
];

export const STUDY_NOTEBOOK_COLOR_META: Record<
  HighlightColor,
  { color: HighlightColor; label: string; swatchHex: string }
> = {
  amber: { color: 'amber', label: 'Amber', swatchHex: HIGHLIGHT_SEMANTIC_META.amber.swatchHex },
  rose: { color: 'rose', label: 'Rose', swatchHex: HIGHLIGHT_SEMANTIC_META.rose.swatchHex },
  sage: { color: 'sage', label: 'Sage', swatchHex: HIGHLIGHT_SEMANTIC_META.sage.swatchHex },
  slate: { color: 'slate', label: 'Slate', swatchHex: HIGHLIGHT_SEMANTIC_META.slate.swatchHex },
  violet: { color: 'violet', label: 'Violet', swatchHex: HIGHLIGHT_SEMANTIC_META.violet.swatchHex },
  peach: { color: 'peach', label: 'Peach', swatchHex: HIGHLIGHT_SEMANTIC_META.peach.swatchHex },
};

export interface WikilinkOccurrence {
  raw: string;
  target: string;
  noteTarget?: string;
  heading?: string;
  blockId?: string;
  label?: string;
  embed?: boolean;
}

export interface BacklinkEntry {
  sourceNote: StudyNote;
  snippets: string[];
}

export interface NoteLinkGraph {
  byNoteId: Map<
    string,
    {
      outgoing: Array<{ target: string; label?: string; resolvedNote: StudyNote | null }>;
      backlinks: BacklinkEntry[];
    }
  >;
  byNormalizedTitle: Map<string, StudyNote>;
}

export interface FolderTreeNode {
  folder: StudyNoteFolder;
  depth: number;
  directNoteCount: number;
  recursiveNoteCount: number;
  children: FolderTreeNode[];
}

export type NotebookScopeFilter = 'all' | 'daily' | 'unfiled' | string;

export function createVaultEntityId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`;
}

export function normalizeNoteTitleKey(title: string): string {
  return title.trim().replace(/\s+/g, ' ').toLowerCase();
}

/**
 * Strips YAML frontmatter, Obsidian comments, fenced code blocks, and inline code spans
 * before scanning for inline Obsidian `#tags` or `[[wikilinks]]`.
 */
function stripCodeFromMarkdown(raw: string): string {
  const fm = parseMarkdownFrontmatter(raw);
  const body = stripObsidianComments(fm ? fm.body : raw);
  return body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`\n]+`/g, ' ');
}

/**
 * Extracts inline `#tags` from Markdown prose (case-insensitive deduped lowercase,
 * preserving order, allowing hyphens/underscores/slashes like `#icu/rounds`).
 */
export function extractInlineHashtags(markdown: string): string[] {
  if (!markdown) return [];
  const cleaned = stripCodeFromMarkdown(markdown);
  // Ignore URLs containing `#fragment` so `#anchor` isn't treated as a vault tag
  const withoutUrls = cleaned.replace(/https?:\/\/\S+/gi, ' ');
  const seen = new Set<string>();
  const tags: string[] = [];
  const re = /(?:^|[\s(>])#([a-zA-Z][a-zA-Z0-9_/-]{0,48})/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(withoutUrls)) !== null) {
    const tag = match[1].toLowerCase().replace(/\/+$/, '');
    if (!tag || seen.has(tag)) continue;
    seen.add(tag);
    tags.push(tag);
  }
  return tags;
}

/**
 * Extracts Obsidian-style `[[Target]]`, `[[Target#Heading|Alias]]`, `[[Target#^block-id]]`,
 * and `![[Embedded Note]]` wikilinks.
 */
export function extractWikilinks(markdown: string): WikilinkOccurrence[] {
  if (!markdown) return [];
  const cleaned = stripCodeFromMarkdown(markdown);
  const results: WikilinkOccurrence[] = [];
  const re = /(!?)\[\[([^[\]\n]+?)\]\]/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(cleaned)) !== null) {
    const isEmbed = match[1] === '!';
    const inner = match[2].trim();
    if (!inner) continue;
    const pipeIdx = inner.indexOf('|');
    const rawTarget = (pipeIdx >= 0 ? inner.slice(0, pipeIdx) : inner).trim();
    const label = pipeIdx >= 0 ? inner.slice(pipeIdx + 1).trim() || undefined : undefined;
    if (!rawTarget) continue;
    const parts = resolveWikilinkParts(rawTarget);
    // Skip same-note `#Heading` / `#^block` anchors when building inter-note links
    if (!parts.noteTarget) continue;
    // Skip Obsidian media file embeds (`![[ecg.png]]`, `![[slides.pdf#page=2]]`)
    if (isEmbed) {
      const { cleanTarget } = extractTargetPathAndPage(rawTarget);
      if (cleanTarget && isSupportedNoteMediaFile(cleanTarget)) continue;
    }
    results.push({
      raw: match[0],
      target: parts.noteTarget,
      noteTarget: parts.noteTarget,
      ...(parts.heading ? { heading: parts.heading } : {}),
      ...(parts.blockId ? { blockId: parts.blockId } : {}),
      ...(label ? { label } : {}),
      ...(isEmbed ? { embed: true } : {}),
    });
  }
  return results;
}

/**
 * Extracts unique normalized note targets linked via `[[...]]` or `![[...]]`.
 */
export function extractWikilinkTargets(markdown: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const link of extractWikilinks(markdown)) {
    const targetName = link.noteTarget ?? link.target;
    const key = normalizeNoteTitleKey(targetName);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(targetName);
  }
  return out;
}

/**
 * Merges explicitly pinned tags with YAML frontmatter tags and inline `#tags` extracted from note content.
 */
export function mergeTagsWithInlineContent(
  explicitTags: string[],
  content: string
): string[] {
  const fm = parseMarkdownFrontmatter(content);
  const yamlTags = fm?.tags ?? [];
  const inline = extractInlineHashtags(content);
  const merged = new Set<string>();
  const ordered: string[] = [];
  for (const raw of [...explicitTags, ...yamlTags, ...inline]) {
    const clean = raw.trim().replace(/^#+/, '').toLowerCase();
    if (!clean || merged.has(clean)) continue;
    merged.add(clean);
    ordered.push(clean);
  }
  return ordered;
}

/**
 * Builds an incremental in-memory graph mapping normalized note titles -> resolved
 * outgoing links and incoming backlinks with surrounding line context snippets.
 */
export function resolveNoteLinkGraph(notes: StudyNote[]): NoteLinkGraph {
  const byNormalizedTitle = new Map<string, StudyNote>();
  // Prefer pinned or more recently updated note if duplicate titles exist
  const sortedForTitleIndex = [...notes].sort(
    (a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || b.updatedAt - a.updatedAt
  );
  for (const note of sortedForTitleIndex) {
    const key = normalizeNoteTitleKey(note.title);
    if (key && !byNormalizedTitle.has(key)) {
      byNormalizedTitle.set(key, note);
    }
  }

  const byNoteId = new Map<
    string,
    {
      outgoing: Array<{ target: string; label?: string; resolvedNote: StudyNote | null }>;
      backlinks: BacklinkEntry[];
    }
  >();

  for (const note of notes) {
    byNoteId.set(note.id, { outgoing: [], backlinks: [] });
  }

  const backlinkBuckets = new Map<string, Map<string, Set<string>>>();

  for (const source of notes) {
    const links = extractWikilinks(source.content);
    const seenTargetsForOutgoing = new Set<string>();
    const sourceEntry = byNoteId.get(source.id)!;

    const lines = source.content.split(/\r?\n/);

    for (const occ of links) {
      const targetName = occ.noteTarget ?? occ.target;
      const normKey = normalizeNoteTitleKey(targetName);
      if (!normKey) continue;
      const targetNote = byNormalizedTitle.get(normKey) ?? null;

      if (!seenTargetsForOutgoing.has(normKey)) {
        seenTargetsForOutgoing.add(normKey);
        sourceEntry.outgoing.push({
          target: targetName,
          ...(occ.label ? { label: occ.label } : {}),
          resolvedNote: targetNote && targetNote.id !== source.id ? targetNote : targetNote,
        });
      }

      if (targetNote && targetNote.id !== source.id) {
        let perTarget = backlinkBuckets.get(targetNote.id);
        if (!perTarget) {
          perTarget = new Map<string, Set<string>>();
          backlinkBuckets.set(targetNote.id, perTarget);
        }
        let snippetSet = perTarget.get(source.id);
        if (!snippetSet) {
          snippetSet = new Set<string>();
          perTarget.set(source.id, snippetSet);
        }
        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed) continue;
          if (trimmed.includes(occ.raw)) {
            snippetSet.add(
              trimmed.length > 150 ? `${trimmed.slice(0, 147).trimEnd()}…` : trimmed
            );
          }
        }
      }
    }
  }

  const noteById = new Map(notes.map((n) => [n.id, n]));
  for (const [targetId, sourceMap] of backlinkBuckets.entries()) {
    const entry = byNoteId.get(targetId);
    if (!entry) continue;
    const list: BacklinkEntry[] = [];
    for (const [sourceId, snippets] of sourceMap.entries()) {
      const sourceNote = noteById.get(sourceId);
      if (!sourceNote) continue;
      list.push({
        sourceNote,
        snippets: Array.from(snippets).slice(0, 3),
      });
    }
    list.sort((a, b) => b.sourceNote.updatedAt - a.sourceNote.updatedAt);
    entry.backlinks = list;
  }

  return { byNoteId, byNormalizedTitle };
}

/**
 * Returns a folder ID plus all nested child folder IDs (guards against cycles).
 */
export function getDescendantFolderIds(
  rootFolderId: string,
  folders: StudyNoteFolder[]
): Set<string> {
  const result = new Set<string>([rootFolderId]);
  const childrenByParent = new Map<string, string[]>();
  for (const folder of folders) {
    if (!folder.parentId) continue;
    const list = childrenByParent.get(folder.parentId) ?? [];
    list.push(folder.id);
    childrenByParent.set(folder.parentId, list);
  }
  const queue: string[] = [rootFolderId];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    for (const childId of childrenByParent.get(cur) ?? []) {
      if (!result.has(childId)) {
        result.add(childId);
        queue.push(childId);
      }
    }
  }
  return result;
}

/**
 * Resolves a human-readable folder path string (e.g. "ICU / Ventilation / ARDS").
 */
export function getFolderBreadcrumbPath(
  folderId: string | undefined,
  folders: StudyNoteFolder[]
): string[] {
  if (!folderId) return [];
  const byId = new Map(folders.map((f) => [f.id, f]));
  const parts: string[] = [];
  const visited = new Set<string>();
  let cur: StudyNoteFolder | undefined = byId.get(folderId);
  while (cur && !visited.has(cur.id)) {
    visited.add(cur.id);
    parts.unshift(cur.name);
    cur = cur.parentId ? byId.get(cur.parentId) : undefined;
  }
  return parts;
}

/**
 * Builds a nested folder tree scoped either to a specific notebook or to all/unfiled folders.
 */
export function buildFolderTree(params: {
  folders: StudyNoteFolder[];
  notes: StudyNote[];
  notebookScope?: NotebookScopeFilter;
}): FolderTreeNode[] {
  const scope = params.notebookScope ?? 'all';
  const relevantFolders = params.folders.filter((folder) => {
    if (scope === 'all' || scope === 'daily') return true;
    if (scope === 'unfiled') return !folder.notebookId;
    return folder.notebookId === scope;
  });

  const folderIdSet = new Set(relevantFolders.map((f) => f.id));
  const directCounts = new Map<string, number>();
  for (const note of params.notes) {
    if (note.folderId && folderIdSet.has(note.folderId)) {
      directCounts.set(note.folderId, (directCounts.get(note.folderId) ?? 0) + 1);
    }
  }

  const childrenMap = new Map<string | null, StudyNoteFolder[]>();
  for (const folder of relevantFolders) {
    const parentKey =
      folder.parentId && folderIdSet.has(folder.parentId) ? folder.parentId : null;
    const bucket = childrenMap.get(parentKey) ?? [];
    bucket.push(folder);
    childrenMap.set(parentKey, bucket);
  }

  const visited = new Set<string>();
  const buildNodes = (parentKey: string | null, depth: number): FolderTreeNode[] => {
    const rawList = (childrenMap.get(parentKey) ?? [])
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name));
    const nodes: FolderTreeNode[] = [];
    for (const folder of rawList) {
      if (visited.has(folder.id)) continue;
      visited.add(folder.id);
      const children = buildNodes(folder.id, depth + 1);
      const directNoteCount = directCounts.get(folder.id) ?? 0;
      const recursiveNoteCount =
        directNoteCount + children.reduce((sum, child) => sum + child.recursiveNoteCount, 0);
      nodes.push({
        folder,
        depth,
        directNoteCount,
        recursiveNoteCount,
        children,
      });
    }
    return nodes;
  };

  return buildNodes(null, 0);
}

/**
 * Collects all unique `#tags` across study notes with frequency counts, sorted by frequency desc.
 */
export function collectStudyNoteTagStats(
  notes: StudyNote[]
): Array<{ tag: string; count: number }> {
  const counts = new Map<string, number>();
  for (const note of notes) {
    const combined = mergeTagsWithInlineContent(note.tags, note.content);
    for (const tag of combined) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

/**
 * Filters study notes by notebook scope, nested folder tree, `#tag`, and free-text query.
 */
export function filterStudyNotes(params: {
  notes: StudyNote[];
  folders: StudyNoteFolder[];
  notebooks: StudyNotebook[];
  notebookScope?: NotebookScopeFilter;
  folderId?: string | 'all';
  includeSubfolders?: boolean;
  tag?: string | null;
  query?: string;
}): StudyNote[] {
  const notebookScope = params.notebookScope ?? 'all';
  const folderId = params.folderId ?? 'all';
  const includeSubfolders = params.includeSubfolders ?? true;
  const targetTag = params.tag ? params.tag.replace(/^#+/, '').toLowerCase() : null;
  const normalizedQuery = (params.query ?? '').trim().toLowerCase();
  const folderIdsFilter =
    includeSubfolders && folderId !== 'all'
      ? getDescendantFolderIds(folderId, params.folders)
      : null;
  const notebookById = new Map(params.notebooks.map((nb) => [nb.id, nb]));

  return params.notes
    .filter((note) => {
      if (notebookScope === 'daily') {
        if (!note.isDailyNote && !note.dailyDateIso) return false;
      } else if (notebookScope === 'unfiled') {
        if (note.notebookId) return false;
      } else if (notebookScope !== 'all') {
        if (note.notebookId !== notebookScope) return false;
      }

      if (!includeSubfolders) {
        if (folderId === 'all') {
          if (note.folderId) return false;
        } else {
          if (note.folderId !== folderId) return false;
        }
      } else if (folderIdsFilter) {
        if (!note.folderId || !folderIdsFilter.has(note.folderId)) return false;
      }

      if (targetTag) {
        const noteTags = mergeTagsWithInlineContent(note.tags, note.content);
        if (!noteTags.includes(targetTag)) return false;
      }

      if (normalizedQuery) {
        const nbName = note.notebookId ? notebookById.get(note.notebookId)?.name ?? '' : '';
        const folderPath = getFolderBreadcrumbPath(note.folderId, params.folders).join(' / ');
        const citationsText = note.bookCitations
          .map((c) => `${c.bookTitle} p.${c.pageNumber} ${c.topicTitle ?? ''} ${c.label ?? ''}`)
          .join(' ');
        const tagsText = mergeTagsWithInlineContent(note.tags, note.content)
          .map((t) => `#${t}`)
          .join(' ');
        const haystack = `${note.title}\n${nbName}\n${folderPath}\n${tagsText}\n${citationsText}\n${note.content}`.toLowerCase();
        if (!haystack.includes(normalizedQuery)) return false;
      }

      return true;
    })
    .slice()
    .sort((a, b) => {
      const pinDiff = Number(Boolean(b.pinned)) - Number(Boolean(a.pinned));
      if (pinDiff !== 0) return pinDiff;
      return b.updatedAt - a.updatedAt;
    });
}

export function formatLocalDateIso(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const DAILY_STUDY_NOTEBOOK_NAME = 'Daily Study Logs';

export function buildDailyStudyNoteTemplate(dateIso: string): string {
  return [
    `## Key Findings`,
    `- `,
    ``,
    `## Cases & Procedures`,
    `- `,
    ``,
    `## Follow-Up Questions`,
    `- [ ] `,
    ``,
    `#daily-log`,
  ].join('\n');
}

/**
 * Finds today's Daily Study Log note (by `dailyDateIso`) or constructs a ready-to-persist
 * Daily Study Log note alongside a default `Daily Study Logs` sage notebook if missing.
 */
export function ensureDailyStudyLogNote(params: {
  notes: StudyNote[];
  notebooks: StudyNotebook[];
  dateIso?: string;
  nowMs?: number;
}): {
  note: StudyNote;
  createdNote: boolean;
  createdNotebook: StudyNotebook | null;
} {
  const nowMs = params.nowMs ?? Date.now();
  const dateIso = params.dateIso ?? formatLocalDateIso(new Date(nowMs));

  const existing = params.notes.find(
    (n) => n.dailyDateIso === dateIso || (n.isDailyNote && normalizeNoteTitleKey(n.title) === dateIso)
  );
  if (existing) {
    return { note: existing, createdNote: false, createdNotebook: null };
  }

  let dailyNotebook =
    params.notebooks.find(
      (nb) => nb.name.trim().toLowerCase() === DAILY_STUDY_NOTEBOOK_NAME.toLowerCase()
    ) ?? null;
  let createdNotebook: StudyNotebook | null = null;
  if (!dailyNotebook) {
    dailyNotebook = {
      id: createVaultEntityId('nb'),
      name: DAILY_STUDY_NOTEBOOK_NAME,
      color: 'sage',
      createdAt: nowMs,
      updatedAt: nowMs,
    };
    createdNotebook = dailyNotebook;
  }

  const content = buildDailyStudyNoteTemplate(dateIso);
  const note: StudyNote = {
    id: createVaultEntityId('note'),
    title: dateIso,
    content,
    notebookId: dailyNotebook.id,
    tags: ['daily-log'],
    bookCitations: [],
    isDailyNote: true,
    dailyDateIso: dateIso,
    pinned: false,
    createdAt: nowMs,
    updatedAt: nowMs,
  };

  return { note, createdNote: true, createdNotebook };
}

/**
 * Builds an inline clickable `vade-cite://` Markdown link for a textbook page citation.
 */
export function buildInlineBookCitationMarkdown(citation: {
  bookId: string;
  bookTitle: string;
  pageNumber: number;
  topicId?: string;
  topicTitle?: string;
  label?: string;
}): string {
  const safeBookId = encodeURIComponent(citation.bookId);
  const safePage = Math.max(1, Math.floor(citation.pageNumber || 1));
  const topicSuffix = citation.topicId
    ? `?topic=${encodeURIComponent(citation.topicId)}`
    : '';
  const cleanTitle = (citation.bookTitle || 'Textbook').replace(/[[\]]/g, '').trim();
  const displayLabel = citation.label?.trim() || `${cleanTitle} · p. ${safePage}`;
  return `[${displayLabel}](vade-cite://${safeBookId}/${safePage}${topicSuffix})`;
}

/**
 * Formats a textbook page citation line ready to insert into Markdown prose.
 */
export function formatTextbookCitationMarkdown(citation: NoteTextbookCitation): string {
  const link = buildInlineBookCitationMarkdown(citation);
  const topicSuffix = citation.topicTitle ? ` — ${citation.topicTitle}` : '';
  return `> Source: ${link}${topicSuffix}`;
}

/**
 * Formats a captured textbook excerpt or saved highlight + optional takeaway note
 * alongside a clickable inline `vade-cite://` link.
 */
export function formatHighlightSnippetForNote(params: {
  bookId: string;
  bookTitle: string;
  pageNumber: number;
  topicId?: string;
  topicTitle?: string;
  excerpt?: string;
  noteText?: string;
}): string {
  const citeLink = buildInlineBookCitationMarkdown(params);
  const topicSuffix = params.topicTitle ? ` · ${params.topicTitle}` : '';
  const cleanExcerpt = params.excerpt?.replace(/\r\n?/g, '\n').trim();
  const cleanNote = params.noteText?.replace(/\r\n?/g, '\n').trim();
  const lines: string[] = [];

  if (cleanExcerpt) {
    const quoted = cleanExcerpt
      .split('\n')
      .map((line) => `> ${line}`)
      .join('\n');
    lines.push(quoted);
  }
  if (cleanNote) {
    lines.push(cleanExcerpt ? `> **Note:** ${cleanNote}` : `> ${cleanNote}`);
  }
  lines.push(`— ${citeLink}${topicSuffix}`);
  return lines.join('\n');
}

/**
 * Sanitizes a note title into a portable `.md` filename.
 */
export function toSafeMarkdownFileName(title: string, fallback = 'study-note'): string {
  const base = title
    .trim()
    .replace(/[\\/:*?"<>|]+/g, '-')
    .replace(/\s+/g, ' ')
    .slice(0, 80)
    .trim();
  return `${base || fallback}.md`;
}

/**
 * Exports a single `StudyNote` with Obsidian-compatible YAML frontmatter, textbook citations,
 * and preserved `[[wikilinks]]` + `#tags`.
 */
export function exportStudyNoteToMarkdown(
  note: StudyNote,
  context: {
    notebooks: StudyNotebook[];
    folders: StudyNoteFolder[];
  }
): string {
  const notebook = note.notebookId
    ? context.notebooks.find((nb) => nb.id === note.notebookId)
    : undefined;
  const folderParts = getFolderBreadcrumbPath(note.folderId, context.folders);
  const allTags = mergeTagsWithInlineContent(note.tags, note.content);

  const frontmatter: string[] = [
    '---',
    `title: ${JSON.stringify(note.title || 'Untitled Note')}`,
    ...(notebook ? [`notebook: ${JSON.stringify(notebook.name)}`] : []),
    ...(folderParts.length > 0 ? [`folder: ${JSON.stringify(folderParts.join('/'))}`] : []),
    ...(note.dailyDateIso ? [`date: ${note.dailyDateIso}`] : []),
    ...(allTags.length > 0 ? [`tags: [${allTags.map((t) => JSON.stringify(t)).join(', ')}]`] : []),
    `updated: ${new Date(note.updatedAt).toISOString()}`,
    '---',
    '',
  ];

  const bodyLines: string[] = [`# ${note.title || 'Untitled Note'}`, ''];
  if (note.content.trim()) {
    bodyLines.push(note.content.trimEnd(), '');
  }

  if (note.bookCitations.length > 0) {
    bodyLines.push('## Textbook Citations');
    for (const cite of note.bookCitations) {
      const topicPart = cite.topicTitle ? ` — ${cite.topicTitle}` : '';
      bodyLines.push(`- **${cite.bookTitle}** (p. ${cite.pageNumber}${topicPart})`);
    }
    bodyLines.push('');
  }

  return [...frontmatter, ...bodyLines].join('\n').trimEnd() + '\n';
}

/**
 * Exports a filtered collection or entire personal study vault to a combined Obsidian Markdown file.
 */
export function exportStudyNotesCollectionToMarkdown(
  notes: StudyNote[],
  context: {
    notebooks: StudyNotebook[];
    folders: StudyNoteFolder[];
    scopeLabel?: string;
  }
): string {
  const nowIso = new Date().toISOString();
  const header = [
    '---',
    `title: ${JSON.stringify(context.scopeLabel ? `Vade Study Vault — ${context.scopeLabel}` : 'Vade Study Vault')}`,
    `exported_at: ${nowIso}`,
    `note_count: ${notes.length}`,
    '---',
    '',
    `# Vade Personal Study Notes${context.scopeLabel ? ` · ${context.scopeLabel}` : ''}`,
    '',
  ];

  const sections = notes.map((note) => {
    const nb = note.notebookId
      ? context.notebooks.find((item) => item.id === note.notebookId)
      : undefined;
    const folderPath = getFolderBreadcrumbPath(note.folderId, context.folders).join(' / ');
    const tags = mergeTagsWithInlineContent(note.tags, note.content);

    const metaParts: string[] = [];
    if (nb) metaParts.push(`Notebook: ${nb.name}`);
    if (folderPath) metaParts.push(`Folder: ${folderPath}`);
    metaParts.push(`Updated: ${new Date(note.updatedAt).toISOString().slice(0, 10)}`);

    const block: string[] = [
      `## ${note.title || 'Untitled Note'}`,
      `_${metaParts.join(' · ')}_`,
      '',
      ...(note.content.trim() ? [note.content.trimEnd(), ''] : []),
    ];

    if (note.bookCitations.length > 0) {
      block.push('**Textbook Citations:**');
      for (const cite of note.bookCitations) {
        const topicPart = cite.topicTitle ? ` — ${cite.topicTitle}` : '';
        block.push(`- ${cite.bookTitle} (p. ${cite.pageNumber}${topicPart})`);
      }
      block.push('');
    }

    if (tags.length > 0) {
      block.push(tags.map((t) => `#${t}`).join(' '), '');
    }

    block.push('---', '');
    return block.join('\n');
  });

  return [...header, ...sections].join('\n').trimEnd() + '\n';
}
