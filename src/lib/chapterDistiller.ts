import type {
  BookBookmark,
  HighlightColor,
  NoteTextbookCitation,
  PdfAnnotation,
  StudyNote,
  TextbookMeta,
} from '../types/vade';
import { HIGHLIGHT_SEMANTIC_META } from './clinicalNotebook';
import {
  createVaultEntityId,
  formatTextbookCitationMarkdown,
  mergeTagsWithInlineContent,
} from './studyNotesVault';
import { findTopicForPage } from './topicEngine';

export interface DistillChapterParams {
  book: TextbookMeta;
  annotations: PdfAnnotation[];
  topicId?: string;
  topicTitle?: string;
  currentPage?: number;
}

export interface DistillChapterResult {
  noteDraft: StudyNote;
  chapterTitle: string;
  pageRangeLabel: string;
  annotationCount: number;
  bookmarkCount: number;
  sectionCount: number;
}

const DISTILL_SECTION_ORDER: { color: HighlightColor; heading: string }[] = [
  { color: 'rose', heading: 'Red Flags & Critical Doses' },
  { color: 'amber', heading: 'Core Clinical Concepts' },
  { color: 'violet', heading: 'Pharmacology & Drugs' },
  { color: 'sage', heading: 'Physiology & Mechanisms' },
  { color: 'slate', heading: 'Guidelines & Thresholds' },
  { color: 'peach', heading: 'Bedside Pearls & Tips' },
];

function slugifyTag(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36);
}

function getAnnotationTopY(ann: PdfAnnotation): number {
  if (!ann.rects || ann.rects.length === 0) return -1;
  return Math.max(...ann.rects.map((r) => Math.max(r.y1, r.y2)));
}

export function distillChapterToStudyNote(params: DistillChapterParams): DistillChapterResult {
  const { book, annotations, topicId, topicTitle, currentPage } = params;

  const matchedTopic =
    (topicId ? book.topics.find((t) => t.id === topicId) : undefined) ??
    (typeof currentPage === 'number' ? findTopicForPage(book.topics, currentPage) : null) ??
    (topicTitle ? book.topics.find((t) => t.title === topicTitle) : undefined) ??
    null;

  const startPage = matchedTopic ? matchedTopic.startPage : 1;
  const endPage = matchedTopic ? matchedTopic.endPage : Math.max(1, book.totalPages);
  const resolvedChapterTitle =
    matchedTopic?.title || topicTitle?.trim() || `${book.title} Summary`;
  const pageRangeLabel =
    startPage === endPage ? `p. ${startPage}` : `pp. ${startPage}–${endPage}`;

  const chapterAnnotations = annotations
    .filter((ann) => {
      if (ann.bookId !== book.id) return false;
      if (ann.pageNumber < startPage || ann.pageNumber > endPage) return false;
      if (ann.kind === 'ink' && !(ann.noteText ?? '').trim()) return false;
      return Boolean((ann.selectedText ?? '').trim() || (ann.noteText ?? '').trim());
    })
    .sort((a, b) => {
      if (a.pageNumber !== b.pageNumber) return a.pageNumber - b.pageNumber;
      const yDiff = getAnnotationTopY(b) - getAnnotationTopY(a);
      if (Math.abs(yDiff) > 4) return yDiff;
      return a.createdAt - b.createdAt;
    });

  const chapterBookmarks: BookBookmark[] = (book.bookmarks ?? [])
    .filter((bm) => bm.pageNumber >= startPage && bm.pageNumber <= endPage)
    .sort((a, b) => a.pageNumber - b.pageNumber || a.createdAt - b.createdAt);

  const citationsByPage = new Map<number, NoteTextbookCitation>();
  const ensureCitationMarkdown = (pageNumber: number): string => {
    let cit = citationsByPage.get(pageNumber);
    if (!cit) {
      cit = {
        id: createVaultEntityId('cit'),
        bookId: book.id,
        bookTitle: book.title,
        pageNumber,
        topicId: matchedTopic?.id ?? topicId,
        topicTitle: resolvedChapterTitle,
      };
      citationsByPage.set(pageNumber, cit);
    }
    return formatTextbookCitationMarkdown(cit);
  };

  const blocks: string[] = [
    `# ${resolvedChapterTitle} — Distilled Study Summary`,
    `> Source: **${book.title}** (${pageRangeLabel}) · ${chapterAnnotations.length} highlight${
      chapterAnnotations.length === 1 ? '' : 's'
    }${
      chapterBookmarks.length > 0
        ? ` · ${chapterBookmarks.length} pinned protocol${chapterBookmarks.length === 1 ? '' : 's'}`
        : ''
    }`,
  ];

  let sectionCount = 0;

  if (chapterBookmarks.length > 0) {
    sectionCount += 1;
    const lines = ['## Pinned Protocols & Bookmarks', ''];
    for (const bm of chapterBookmarks) {
      const cite = ensureCitationMarkdown(bm.pageNumber);
      const kindBadge =
        bm.category === 'crisis'
          ? 'Crisis Protocol'
          : bm.category === 'dosing'
          ? 'Dosing'
          : bm.category === 'table'
          ? 'Table'
          : 'Bookmark';
      lines.push(`- **${kindBadge}:** ${bm.label} ${cite}`);
    }
    blocks.push(lines.join('\n'));
  }

  for (const section of DISTILL_SECTION_ORDER) {
    const items = chapterAnnotations.filter((ann) => ann.color === section.color);
    if (items.length === 0) continue;
    sectionCount += 1;
    const meta = HIGHLIGHT_SEMANTIC_META[section.color];
    const lines = [`## ${section.heading}`, ''];

    for (const ann of items) {
      const cite = ensureCitationMarkdown(ann.pageNumber);
      const excerpt = (ann.selectedText ?? '').trim();
      const noteText = (ann.noteText ?? '').trim();

      if (excerpt) {
        const quoted = excerpt.replace(/\r?\n/g, '\n> ');
        lines.push(`> ${quoted}`);
        if (noteText) {
          lines.push(`- **Margin Note:** ${noteText} · ${meta.obsidianTag} ${cite}`);
        } else {
          lines.push(`- ${meta.obsidianTag} ${cite}`);
        }
        lines.push('');
      } else if (noteText) {
        lines.push(`- **Note:** ${noteText} · ${meta.obsidianTag} ${cite}`);
      }
    }

    blocks.push(lines.join('\n').trimEnd());
  }

  if (chapterAnnotations.length === 0 && chapterBookmarks.length === 0) {
    const cite = ensureCitationMarkdown(startPage);
    blocks.push(
      `## Key Takeaways\n\n- No highlights or pinned protocols captured yet for ${pageRangeLabel}. ${cite}`
    );
  }

  const content = blocks.join('\n\n').trim();
  const baseTags = [
    'chapter-summary',
    slugifyTag(book.title),
    matchedTopic ? slugifyTag(matchedTopic.title) : '',
  ].filter(Boolean);

  const now = Date.now();
  const noteDraft: StudyNote = {
    id: createVaultEntityId('note'),
    title: `${resolvedChapterTitle} — Summary`,
    content,
    tags: mergeTagsWithInlineContent(baseTags, content),
    bookCitations: Array.from(citationsByPage.values()),
    pinned: false,
    createdAt: now,
    updatedAt: now,
  };

  return {
    noteDraft,
    chapterTitle: resolvedChapterTitle,
    pageRangeLabel,
    annotationCount: chapterAnnotations.length,
    bookmarkCount: chapterBookmarks.length,
    sectionCount,
  };
}
