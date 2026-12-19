import type {
  BookBookmark,
  HighlightColor,
  NoteTextbookCitation,
  PdfAnnotation,
  StudyNote,
  TextbookMeta,
  TopicSection,
} from '../types/vade';
import { createVaultEntityId } from './studyNotesVault';

const HIGHLIGHT_COLOR_LABELS: Record<HighlightColor, string> = {
  amber: 'Key Concept',
  sage: 'Pearl / Safe',
  slate: 'Reference',
  rose: 'Critical / Red Flag',
  violet: 'Mechanism',
  peach: 'Dosing / Action',
};

const BOOKMARK_CATEGORY_LABELS: Record<BookBookmark['category'], string> = {
  dosing: 'Dosing',
  crisis: 'Crisis Protocol',
  table: 'Table',
  general: 'Bookmark',
};

export interface DistillChapterInput {
  book: TextbookMeta;
  topic?: TopicSection | null;
  annotations: ReadonlyArray<PdfAnnotation>;
  /** Override page range when distilling an arbitrary range or single chapter */
  startPage?: number;
  endPage?: number;
  notebookId?: string;
  folderId?: string;
  nowMs?: number;
}

export interface DistillChapterStats {
  pageRangeLabel: string;
  highlightCount: number;
  underlineCount: number;
  noteCount: number;
  bookmarkCount: number;
  totalItems: number;
}

export interface DistillChapterResult {
  note: StudyNote;
  stats: DistillChapterStats;
}

function normalizeInlineText(raw: string | undefined): string {
  if (!raw) return '';
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function quoteMarkdownBlock(text: string): string {
  const lines = text.split('\n');
  return lines.map((line) => `> ${line}`).join('\n');
}

function slugTag(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
}

/**
 * Collects all highlights, underlines, margin notes, and pinned protocols/bookmarks
 * for a textbook chapter/topic and distills them into a structured Markdown Study Note
 * with page citations ready for active synthesis and spaced recall.
 */
export function distillChapterToStudyNote(input: DistillChapterInput): DistillChapterResult {
  const nowMs = input.nowMs ?? Date.now();
  const { book, topic } = input;
  const startPage = Math.max(1, Math.round(input.startPage ?? topic?.startPage ?? 1));
  const endPage = Math.max(
    startPage,
    Math.round(input.endPage ?? topic?.endPage ?? book.totalPages ?? startPage)
  );
  const pageRangeLabel = startPage === endPage ? `p. ${startPage}` : `pp. ${startPage}–${endPage}`;

  const chapterTitle = topic?.title?.trim() || `${book.title} (${pageRangeLabel})`;
  const noteTitle = `${chapterTitle} — Distilled Notes`;

  const chapterAnnotations = input.annotations
    .filter(
      (a) =>
        a.bookId === book.id &&
        a.pageNumber >= startPage &&
        a.pageNumber <= endPage &&
        (normalizeInlineText(a.selectedText).length > 0 ||
          normalizeInlineText(a.noteText).length > 0)
    )
    .sort((a, b) => a.pageNumber - b.pageNumber || a.createdAt - b.createdAt);

  const chapterBookmarks = (book.bookmarks ?? [])
    .filter((b) => !b.isFolder && b.pageNumber >= startPage && b.pageNumber <= endPage)
    .sort((a, b) => a.pageNumber - b.pageNumber || a.createdAt - b.createdAt);

  const highlights = chapterAnnotations.filter((a) => a.kind === 'highlight');
  const underlines = chapterAnnotations.filter((a) => a.kind === 'underline');
  const standaloneNotes = chapterAnnotations.filter(
    (a) => a.kind === 'note' || (a.kind === 'ink' && normalizeInlineText(a.noteText).length > 0)
  );
  const attachedNoteCount = chapterAnnotations.filter(
    (a) => a.kind !== 'note' && a.kind !== 'ink' && normalizeInlineText(a.noteText).length > 0
  ).length;

  const sections: string[] = [];

  sections.push(
    `> [!info] Source\n> **${book.title}** · ${chapterTitle} (${pageRangeLabel})`
  );

  if (chapterBookmarks.length > 0) {
    const lines = chapterBookmarks.map((bm) => {
      const catLabel = BOOKMARK_CATEGORY_LABELS[bm.category] ?? 'Bookmark';
      return `- **${catLabel}:** ${bm.label.trim() || 'Pinned page'} (p. ${bm.pageNumber})`;
    });
    sections.push(`## Pinned Protocols & Bookmarks\n\n${lines.join('\n')}`);
  }

  if (highlights.length > 0) {
    const byColor = new Map<HighlightColor, PdfAnnotation[]>();
    for (const h of highlights) {
      const list = byColor.get(h.color) ?? [];
      list.push(h);
      byColor.set(h.color, list);
    }

    const highlightBlocks: string[] = ['## Highlights'];
    const orderedColors: HighlightColor[] = ['rose', 'peach', 'amber', 'violet', 'sage', 'slate'];
    for (const color of orderedColors) {
      const group = byColor.get(color);
      if (!group || group.length === 0) continue;
      highlightBlocks.push(`### ${HIGHLIGHT_COLOR_LABELS[color]}`);
      for (const ann of group) {
        const selected = normalizeInlineText(ann.selectedText);
        const noteText = normalizeInlineText(ann.noteText);
        if (selected) {
          highlightBlocks.push(`${quoteMarkdownBlock(selected)}\n— *p. ${ann.pageNumber}*`);
        }
        if (noteText) {
          highlightBlocks.push(`- **Note (p. ${ann.pageNumber}):** ${noteText}`);
        }
      }
    }
    sections.push(highlightBlocks.join('\n\n'));
  }

  if (underlines.length > 0) {
    const lines: string[] = [];
    for (const ann of underlines) {
      const selected = normalizeInlineText(ann.selectedText);
      const noteText = normalizeInlineText(ann.noteText);
      if (selected) {
        lines.push(`- ${selected} *(p. ${ann.pageNumber})*`);
      }
      if (noteText) {
        lines.push(`  - *Note:* ${noteText}`);
      }
    }
    if (lines.length > 0) {
      sections.push(`## Underlined Key Lines\n\n${lines.join('\n')}`);
    }
  }

  if (standaloneNotes.length > 0) {
    const lines = standaloneNotes.map((ann) => {
      const noteText = normalizeInlineText(ann.noteText) || normalizeInlineText(ann.selectedText);
      return `- **p. ${ann.pageNumber}:** ${noteText}`;
    });
    sections.push(`## Margin Notes\n\n${lines.join('\n')}`);
  }

  const totalItems =
    highlights.length + underlines.length + standaloneNotes.length + chapterBookmarks.length;

  if (totalItems === 0) {
    sections.push(
      `## Key Takeaways\n\n- No highlights or bookmarks captured in ${pageRangeLabel} yet. Add key concepts here as you read.`
    );
  }

  sections.push(
    `## Active Recall Checklist\n\n- [ ] Summarize core mechanisms in your own words\n- [ ] Verify high-yield thresholds & doses from ${pageRangeLabel}\n- [ ] Convert fragile concepts into spaced-recall cards`
  );

  // Deduplicate cited pages while keeping up to 24 clean structured citations
  const citedPages = new Set<number>();
  for (const bm of chapterBookmarks) citedPages.add(bm.pageNumber);
  for (const ann of chapterAnnotations) citedPages.add(ann.pageNumber);
  if (citedPages.size === 0) citedPages.add(startPage);

  const bookCitations: NoteTextbookCitation[] = [...citedPages]
    .sort((a, b) => a - b)
    .slice(0, 24)
    .map((pageNumber) => ({
      id: createVaultEntityId('cit'),
      bookId: book.id,
      bookTitle: book.title,
      pageNumber,
      topicId: topic?.id,
      topicTitle: topic?.title,
      label: topic?.title ? `${topic.title} · p. ${pageNumber}` : `p. ${pageNumber}`,
    }));

  const tags = new Set<string>(['distilled']);
  const bookTag = slugTag(book.title.split(/[:—-]/)[0] || book.title);
  if (bookTag) tags.add(bookTag);
  for (const t of topic?.rotationTags ?? book.rotationTags ?? []) {
    const clean = slugTag(t);
    if (clean) tags.add(clean);
  }

  const note: StudyNote = {
    id: createVaultEntityId('note'),
    title: noteTitle,
    content: sections.join('\n\n'),
    notebookId: input.notebookId,
    folderId: input.folderId,
    tags: [...tags],
    bookCitations,
    createdAt: nowMs,
    updatedAt: nowMs,
  };

  return {
    note,
    stats: {
      pageRangeLabel,
      highlightCount: highlights.length,
      underlineCount: underlines.length,
      noteCount: standaloneNotes.length + attachedNoteCount,
      bookmarkCount: chapterBookmarks.length,
      totalItems,
    },
  };
}
