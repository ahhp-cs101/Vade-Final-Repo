import type { HighlightColor, PdfAnnotation, TextbookMeta } from '../types/vade';
import { findTopicForPage } from './topicEngine';

export type NotebookGroupBy = 'book' | 'chapter' | 'color';
export type NotebookKindFilter = 'all' | 'highlight' | 'underline' | 'note' | 'ink';

export interface HighlightSemanticMeta {
  color: HighlightColor;
  label: string;
  shortLabel: string;
  obsidianTag: string;
  swatchHex: string;
}

export const HIGHLIGHT_SEMANTIC_META: Record<HighlightColor, HighlightSemanticMeta> = {
  amber: {
    color: 'amber',
    label: 'Core Clinical Concepts',
    shortLabel: 'Core Concept',
    obsidianTag: '#core-concept',
    swatchHex: '#EBC454',
  },
  rose: {
    color: 'rose',
    label: 'Red Flags & Critical Doses',
    shortLabel: 'Red Flag / Dose',
    obsidianTag: '#red-flag',
    swatchHex: '#E57A8D',
  },
  sage: {
    color: 'sage',
    label: 'Physiology & Mechanisms',
    shortLabel: 'Physiology',
    obsidianTag: '#physiology',
    swatchHex: '#63B89A',
  },
  slate: {
    color: 'slate',
    label: 'Guidelines & Thresholds',
    shortLabel: 'Guideline',
    obsidianTag: '#guideline',
    swatchHex: '#73A6D9',
  },
  violet: {
    color: 'violet',
    label: 'Pharmacology & Drugs',
    shortLabel: 'Pharmacology',
    obsidianTag: '#pharmacology',
    swatchHex: '#A688E3',
  },
  peach: {
    color: 'peach',
    label: 'Bedside Pearls & Tips',
    shortLabel: 'Bedside Pearl',
    obsidianTag: '#bedside-pearl',
    swatchHex: '#F09D67',
  },
};

export const HIGHLIGHT_COLOR_LIST: HighlightColor[] = [
  'amber',
  'rose',
  'sage',
  'slate',
  'violet',
  'peach',
];

export interface NotebookEntry {
  annotation: PdfAnnotation;
  bookId: string;
  bookTitle: string;
  chapterTitle: string;
  topicId?: string;
  pageNumber: number;
  excerpt: string;
  noteText: string;
  colorMeta: HighlightSemanticMeta;
}

export interface NotebookGroup {
  id: string;
  title: string;
  subtitle?: string;
  minPage?: number;
  maxPage?: number;
  entries: NotebookEntry[];
}

export interface TextbookHighlightSummary {
  bookId: string;
  bookTitle: string;
  totalCount: number;
  highlightCount: number;
  underlineCount: number;
  stickyNoteCount: number;
  withNoteCount: number;
  topicCount: number;
  colorCounts: Record<HighlightColor, number>;
  latestCreatedAt: number;
  firstPageNumber: number;
}

export interface NotebookQueryParams {
  chapter?: string;
  since?: string;
  until?: string;
  annotations: PdfAnnotation[];
  books: TextbookMeta[];
  bookId?: string | 'all';
  color?: HighlightColor | 'all';
  kind?: NotebookKindFilter;
  query?: string;
  groupBy?: NotebookGroupBy;
}

export function filterAndGroupNotebookEntries(params: NotebookQueryParams): {
  entries: NotebookEntry[];
  groups: NotebookGroup[];
} {
  const {
    annotations,
    books,
    bookId = 'all',
    color = 'all',
    kind = 'all',
    query = '',
    groupBy = 'book',
  } = params;

  const bookMap = new Map<string, TextbookMeta>();
  for (const b of books) {
    bookMap.set(b.id, b);
  }

  const normalizedQuery = query.trim().toLowerCase();

  const entries: NotebookEntry[] = [];
  for (const ann of annotations) {
    // Notebook focuses on textual clinical pearls (highlights, underlines, sticky notes)
    if (ann.kind === 'ink' && !ann.noteText?.trim() && kind !== 'ink') continue;
    if (params.since && ann.createdAt < new Date(`${params.since}T00:00`).getTime()) continue;
    if (params.until && ann.createdAt > new Date(`${params.until}T23:59:59.999`).getTime()) continue;
    if (bookId !== 'all' && ann.bookId !== bookId) continue;
    if (color !== 'all' && ann.color !== color) continue;
    if (kind !== 'all' && ann.kind !== kind) continue;

    const book = bookMap.get(ann.bookId);
    const bookTitle = book?.title ?? 'Imported Textbook';
    const topic = book ? findTopicForPage(book.topics, ann.pageNumber) : null;
    if (params.chapter && topic?.id !== params.chapter) continue;
    const chapterTitle = topic?.title ?? `Page ${ann.pageNumber}`;
    const excerpt = (ann.selectedText ?? (ann.kind === 'ink' ? 'Handwriting' : '')).trim();
    const noteText = (ann.noteText ?? '').trim();

    if (normalizedQuery) {
      const haystack = `${bookTitle} ${chapterTitle} ${excerpt} ${noteText} ${HIGHLIGHT_SEMANTIC_META[ann.color].label}`.toLowerCase();
      if (!haystack.includes(normalizedQuery)) continue;
    }

    entries.push({
      annotation: ann,
      bookId: ann.bookId,
      bookTitle,
      chapterTitle,
      topicId: topic?.id,
      pageNumber: ann.pageNumber,
      excerpt,
      noteText,
      colorMeta: HIGHLIGHT_SEMANTIC_META[ann.color] ?? HIGHLIGHT_SEMANTIC_META.amber,
    });
  }

  // Sort deterministically: page order inside books, newest first across same page
  entries.sort((a, b) => {
    if (a.bookTitle !== b.bookTitle) return a.bookTitle.localeCompare(b.bookTitle);
    if (a.pageNumber !== b.pageNumber) return a.pageNumber - b.pageNumber;
    return b.annotation.createdAt - a.annotation.createdAt;
  });

  const groupMap = new Map<string, NotebookGroup>();
  for (const entry of entries) {
    let key: string;
    let title: string;
    let subtitle: string | undefined;

    if (groupBy === 'color') {
      key = `color:${entry.colorMeta.color}`;
      title = entry.colorMeta.label;
      subtitle = entry.colorMeta.obsidianTag;
    } else if (groupBy === 'chapter') {
      key = `chapter:${entry.bookId}:${entry.chapterTitle}`;
      title = entry.chapterTitle;
      subtitle = entry.bookTitle;
    } else {
      key = `book:${entry.bookId}`;
      title = entry.bookTitle;
    }

    const existing = groupMap.get(key);
    if (existing) {
      existing.entries.push(entry);
      existing.minPage = Math.min(existing.minPage ?? entry.pageNumber, entry.pageNumber);
      existing.maxPage = Math.max(existing.maxPage ?? entry.pageNumber, entry.pageNumber);
    } else {
      groupMap.set(key, {
        id: key,
        title,
        subtitle,
        minPage: entry.pageNumber,
        maxPage: entry.pageNumber,
        entries: [entry],
      });
    }
  }

  return {
    entries,
    groups: Array.from(groupMap.values()),
  };
}

/**
 * Aggregates filtered clinical notebook entries into per-textbook shelf summaries
 * for low-fatigue shelf browsing before drilling into a single volume.
 */
export function buildTextbookHighlightSummaries(
  entries: NotebookEntry[],
  books: TextbookMeta[]
): TextbookHighlightSummary[] {
  const bookById = new Map<string, TextbookMeta>(books.map((b) => [b.id, b]));
  const buckets = new Map<
    string,
    {
      summary: TextbookHighlightSummary;
      topicKeys: Set<string>;
    }
  >();

  for (const entry of entries) {
    let bucket = buckets.get(entry.bookId);
    if (!bucket) {
      const book = bookById.get(entry.bookId);
      bucket = {
        summary: {
          bookId: entry.bookId,
          bookTitle: book?.title ?? entry.bookTitle,
          totalCount: 0,
          highlightCount: 0,
          underlineCount: 0,
          stickyNoteCount: 0,
          withNoteCount: 0,
          topicCount: 0,
          colorCounts: {
            amber: 0,
            rose: 0,
            sage: 0,
            slate: 0,
            violet: 0,
            peach: 0,
          },
          latestCreatedAt: 0,
          firstPageNumber: entry.pageNumber,
        },
        topicKeys: new Set<string>(),
      };
      buckets.set(entry.bookId, bucket);
    }

    const s = bucket.summary;
    s.totalCount += 1;
    if (entry.annotation.kind === 'underline') {
      s.underlineCount += 1;
    } else if (entry.annotation.kind === 'note') {
      s.stickyNoteCount += 1;
    } else if (entry.annotation.kind === 'highlight') {
      s.highlightCount += 1;
    }
    if (entry.noteText.length > 0) {
      s.withNoteCount += 1;
    }
    s.colorCounts[entry.colorMeta.color] = (s.colorCounts[entry.colorMeta.color] ?? 0) + 1;
    s.latestCreatedAt = Math.max(s.latestCreatedAt, entry.annotation.createdAt || 0);
    s.firstPageNumber = Math.min(s.firstPageNumber, entry.pageNumber);
    bucket.topicKeys.add(entry.topicId ?? entry.chapterTitle);
    s.topicCount = bucket.topicKeys.size;
  }

  return Array.from(buckets.values())
    .map((b) => b.summary)
    .sort((a, b) => {
      if (b.latestCreatedAt !== a.latestCreatedAt) {
        return b.latestCreatedAt - a.latestCreatedAt;
      }
      return a.bookTitle.localeCompare(b.bookTitle);
    });
}

/**
 * Smart default accordion expansion: auto-expand small topic sets (<= 3) or active searches;
 * for larger volumes, open only the first topic so the chapter outline fits comfortably.
 */
export function getDefaultExpandedTopicGroupIds(
  groups: NotebookGroup[],
  searchActive: boolean
): string[] {
  if (groups.length === 0) return [];
  if (searchActive || groups.length <= 3) {
    return groups.map((g) => g.id);
  }
  return [groups[0].id];
}

/**
 * Generates clean Obsidian / Logseq compatible Markdown with YAML frontmatter,
 * semantic tags, blockquote excerpts, and page citations.
 */
export function exportNotebookToMarkdown(
  groups: NotebookGroup[],
  options?: {
    exportedAtMs?: number;
    filterSummary?: string;
  }
): string {
  const exportedDate = new Date(options?.exportedAtMs ?? Date.now()).toISOString().slice(0, 10);
  const totalCount = groups.reduce((sum, g) => sum + g.entries.length, 0);

  const lines: string[] = [
    '---',
    'source: Vade Clinical Reader',
    `exported: ${exportedDate}`,
    `highlights: ${totalCount}`,
    'tags:',
    '  - vade',
    '  - clinical-notes',
    '---',
    '',
    '# Vade Clinical Pearls & Highlight Notebook',
    '',
  ];

  if (options?.filterSummary) {
    lines.push(`> Filter: ${options.filterSummary} · Exported ${exportedDate}`, '');
  }

  if (totalCount === 0) {
    lines.push('_No highlights or notes match the current filter._', '');
    return lines.join('\n');
  }

  for (const group of groups) {
    lines.push(`## ${group.title}`);
    if (group.subtitle) {
      lines.push(`_${group.subtitle}_`);
    }
    lines.push('');

    for (const entry of group.entries) {
      const kindTag =
        entry.annotation.kind === 'underline'
          ? 'Underline'
          : entry.annotation.kind === 'note'
          ? 'Note'
          : 'Highlight';
      const metaLine = `- **${entry.chapterTitle}** · \`p. ${entry.pageNumber}\` · ${kindTag} · ${entry.colorMeta.obsidianTag}`;
      lines.push(metaLine);
      if (entry.excerpt) {
        lines.push(`  > ${entry.excerpt.replace(/\r?\n/g, '\n  > ')}`);
      }
      if (entry.noteText) {
        if (entry.noteText.includes('\n')) {
          const indentedNote = entry.noteText
            .replace(/\r\n?/g, '\n')
            .split('\n')
            .map((line) => (line.trim() ? `    ${line}` : ''))
            .join('\n');
          lines.push('  - **Clinical note:**', '', indentedNote);
        } else {
          lines.push(`  - **Clinical note:** ${entry.noteText}`);
        }
      }
      lines.push('');
    }
  }

  return lines.join('\n');
}
