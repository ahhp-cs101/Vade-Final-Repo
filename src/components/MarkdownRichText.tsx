import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  FileText,
  FlaskConical,
  HelpCircle,
  Info,
  Lightbulb,
  ListTodo,
  Quote as QuoteIcon,
  SlidersHorizontal,
} from 'lucide-react';
import {
  clampTableColWidth,
  clampTableRowHeight,
  parseInlineMarkdown,
  parseMarkdownDocument,
  type InlineNode,
  type MarkdownBlock,
  type MarkdownFrontmatter,
  type MarkdownListItem,
  type TableAlign,
} from '../lib/markdownEngine';
import { latexToSpokenText } from '../lib/mathSpeech';
import {
  computeBionicSplit,
  resolveReadableWordRange,
  resolveSentenceWordRange,
  splitTextIntoWordTokens,
  type BionicReadingConfig,
  type PacerChunkSize,
  type PacerWordTokenLike,
  type SpeechWordBlockKind,
} from '../lib/bionicReading';
import { createGlidingHighlightController } from '../lib/glidingHighlightOverlay';
import type { WordHighlightStyle } from '../lib/speechPreferences';
import type { PacerCursorStore } from '../lib/pacerCursorStore';
import { isStrictEinkActiveInDom } from '../lib/displayTheme';
import type { DisplayTheme, ReaderPaperMode, StudyNoteMediaMeta } from '../types/vade';
import { MathJaxFormula } from './MathJaxFormula';
import { NoteMediaRenderer } from './NoteMediaRenderer';
import { NoteMediaLightbox, type ActiveNoteMediaLightbox } from './NoteMediaLightbox';

export type MarkdownRenderVariant = 'default' | 'prompt' | 'note' | 'compact';
export type MarkdownClozeMode = 'none' | 'masked' | 'revealed' | 'plain';

export interface EmbeddedNoteContent {
  title: string;
  content: string;
}

interface MarkdownInlineCallbacks {
  onWikilinkClick?: (target: string, e: React.MouseEvent) => void;
  onTagClick?: (tag: string, e: React.MouseEvent) => void;
  onBookCitationClick?: (
    bookId: string,
    pageNumber: number,
    topicId?: string,
    e?: React.MouseEvent
  ) => void;
  onToggleTaskLine?: (lineIndex: number) => void;
  wikilinkExists?: (target: string) => boolean;
  resolveEmbedNote?: (target: string) => EmbeddedNoteContent | null;
  bionicConfig?: BionicReadingConfig;
  wordTracker?: {
    enabled: boolean;
    pageNumber: number;
    words: PacerWordTokenLike[];
    onSelectWord?: (wordIndex: number) => void;
    lastEndedWithLetterOrHyphen?: boolean;
    activeMeta?: {
      blockId?: string;
      blockKind?: SpeechWordBlockKind;
      visualLabel?: string;
    };
  };
  footnoteIndexMap?: Map<string, number>;
  inlineFootnotes?: InlineNode[][];
  embedDepth?: number;
  embedVisited?: ReadonlySet<string>;
  noteMediaList?: ReadonlyArray<StudyNoteMediaMeta>;
  noteFolderSegments?: ReadonlyArray<string>;
  compactMedia?: boolean;
  onOpenMediaLightbox?: (media: ActiveNoteMediaLightbox) => void;
  onRelinkMissingMedia?: (missingTarget: string, file: File) => Promise<void> | void;
  onImportMediaPdfToLibrary?: (media: StudyNoteMediaMeta) => Promise<void> | void;
  searchTracker?: {
    query: string;
    activeIndex: number;
    count: number;
  };
  calloutTracker?: {
    expandedOverrides: Record<string, boolean>;
    ranges: Array<{ key: string; startIdx: number; endIdx: number; expanded: boolean }>;
    onToggle: (calloutKey: string, defaultExpanded: boolean) => void;
  };
  onResizeTable?: (
    tableIndex: number,
    colWidths: (number | null)[],
    rowHeights: (number | null)[]
  ) => void;
}

interface MarkdownRichTextProps {
  text: string;
  variant?: MarkdownRenderVariant;
  clozeMode?: MarkdownClozeMode;
  className?: string;
  'data-testid'?: string;
  onWikilinkClick?: (target: string, e: React.MouseEvent) => void;
  onTagClick?: (tag: string, e: React.MouseEvent) => void;
  onBookCitationClick?: (
    bookId: string,
    pageNumber: number,
    topicId?: string,
    e?: React.MouseEvent
  ) => void;
  onToggleTaskLine?: (lineIndex: number) => void;
  onResizeTable?: (
    tableIndex: number,
    colWidths: (number | null)[],
    rowHeights: (number | null)[]
  ) => void;
  wikilinkExists?: (target: string) => boolean;
  resolveEmbedNote?: (target: string) => EmbeddedNoteContent | null;
  bionicConfig?: BionicReadingConfig;
  showFrontmatterProperties?: boolean;
  wordPacerEnabled?: boolean;
  pacerPageNumber?: number;
  pacerCursorStore?: PacerCursorStore;
  pacerChunkSize?: PacerChunkSize;
  wordHighlightStyle?: WordHighlightStyle;
  sentenceTrack?: boolean;
  isEinkMode?: boolean;
  displayTheme?: DisplayTheme;
  noteMediaList?: ReadonlyArray<StudyNoteMediaMeta>;
  noteFolderSegments?: ReadonlyArray<string>;
  embedDepth?: number;
  embedVisited?: ReadonlySet<string>;
  onRelinkMissingMedia?: (missingTarget: string, file: File) => Promise<void> | void;
  onImportMediaPdfToLibrary?: (media: StudyNoteMediaMeta) => Promise<void> | void;
  onPacerWordsChange?: (words: ReadonlyArray<PacerWordTokenLike>) => void;
  onPacerSelectWord?: (wordIndex: number) => void;
  spotlightActive?: boolean;
  highlightQuery?: string;
  activeHighlightIndex?: number;
}

const ALIGN_CLASS: Record<TableAlign, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

function renderTokenTextContent(
  tokenText: string,
  bionic: BionicReadingConfig | undefined,
  keyPrefix: string
): React.ReactNode {
  if (!bionic?.enabled) return tokenText;
  const split = computeBionicSplit(tokenText, bionic.strength);
  if (!split.isReadable || split.segments.length === 0) {
    return tokenText;
  }
  return (
    <>
      {split.leading}
      {split.segments.map((seg, sIdx) => (
        <React.Fragment key={`${keyPrefix}-b-${sIdx}`}>
          {seg.prefix && <strong className="font-semibold text-inherit">{seg.prefix}</strong>}
          {seg.suffix && (
            <span className={bionic.dimSuffix ? 'vade-bionic-suffix opacity-70' : ''}>
              {seg.suffix}
            </span>
          )}
          {seg.sep}
        </React.Fragment>
      ))}
      {split.trailing}
    </>
  );
}

function renderWordTokensForRun(
  text: string,
  keyPrefix: string,
  tracker: MarkdownInlineCallbacks['wordTracker'],
  bionic: BionicReadingConfig | undefined,
  allowWordClick: boolean
): React.ReactNode {
  if (!tracker?.enabled && !bionic?.enabled) {
    return text;
  }

  const tokens = splitTextIntoWordTokens(text);
  return tokens.map((tok, idx) => {
    const tokKey = `${keyPrefix}-t-${idx}`;
    if (tok.isSpace) {
      if (tracker) tracker.lastEndedWithLetterOrHyphen = false;
      return <React.Fragment key={tokKey}>{tok.text}</React.Fragment>;
    }

    if (tracker?.enabled) {
      if (
        idx === 0 &&
        tracker.lastEndedWithLetterOrHyphen &&
        tracker.words.length > 0 &&
        /^[A-Za-z\u00DF-\u00FF]/.test(tok.text)
      ) {
        tracker.words[tracker.words.length - 1].joinedWithNext = true;
      }
      const wordIdx = tracker.words.length;
      tracker.words.push({
        text: tok.text,
        isBodyContent: tok.isReadable,
        ...(tracker.activeMeta?.blockId ? { blockId: tracker.activeMeta.blockId } : undefined),
        ...(tracker.activeMeta?.blockKind ? { blockKind: tracker.activeMeta.blockKind } : undefined),
        ...(tracker.activeMeta?.visualLabel
          ? { visualLabel: tracker.activeMeta.visualLabel }
          : undefined),
      });
      tracker.lastEndedWithLetterOrHyphen = /[A-Za-z\u00DF-\u00FF-]$/.test(tok.text);
      const canClickWord = allowWordClick && tok.isReadable && Boolean(tracker.onSelectWord);
      return (
        <span
          key={tokKey}
          data-pacer-page={tracker.pageNumber}
          data-pacer-word-idx={wordIdx}
          onClick={
            canClickWord
              ? (e) => {
                  e.stopPropagation();
                  tracker.onSelectWord!(wordIdx);
                }
              : undefined
          }
          className={`vade-pacer-word ${canClickWord ? 'cursor-pointer' : ''}`}
        >
          {renderTokenTextContent(tok.text, bionic, tokKey)}
        </span>
      );
    }

    if (!tok.isReadable) {
      return <React.Fragment key={tokKey}>{tok.text}</React.Fragment>;
    }
    return (
      <span key={tokKey}>{renderTokenTextContent(tok.text, bionic, tokKey)}</span>
    );
  });
}

function renderInteractiveWordsRun(
  text: string,
  keyPrefix: string,
  callbacks?: MarkdownInlineCallbacks,
  allowWordClick = true
): React.ReactNode {
  const tracker = callbacks?.wordTracker;
  const bionic = callbacks?.bionicConfig;
  const search = callbacks?.searchTracker;
  const needle = search?.query ? search.query.toLowerCase() : '';

  if (!needle) {
    return renderWordTokensForRun(text, keyPrefix, tracker, bionic, allowWordClick);
  }

  const lower = text.toLowerCase();
  const firstHit = lower.indexOf(needle);
  if (firstHit === -1) {
    return renderWordTokensForRun(text, keyPrefix, tracker, bionic, allowWordClick);
  }

  const parts: React.ReactNode[] = [];
  let cursor = 0;
  let hitIdx = firstHit;
  let segmentSeq = 0;

  while (hitIdx !== -1) {
    if (hitIdx > cursor) {
      const plainSlice = text.slice(cursor, hitIdx);
      parts.push(
        <React.Fragment key={`${keyPrefix}-seg-${segmentSeq++}`}>
          {renderWordTokensForRun(
            plainSlice,
            `${keyPrefix}-p-${segmentSeq}`,
            tracker,
            bionic,
            allowWordClick
          )}
        </React.Fragment>
      );
    }

    const matchSlice = text.slice(hitIdx, hitIdx + needle.length);
    const matchIndex = search!.count;
    search!.count += 1;
    const isActive = matchIndex === search!.activeIndex;

    parts.push(
      <mark
        key={`${keyPrefix}-m-${matchIndex}`}
        data-testid="note-search-match"
        data-match-index={matchIndex}
        data-active={isActive ? 'true' : 'false'}
        className={
          isActive
            ? 'px-0.5 rounded bg-amber-400 text-slate-950 ring-2 ring-amber-500/80 dark:bg-amber-300 dark:text-slate-950 eink:bg-black eink:text-white eink:ring-black eink-dark:bg-white eink-dark:text-black eink-dark:ring-white font-semibold [unicode-bidi:isolate]'
            : 'px-0.5 rounded bg-amber-200/80 dark:bg-amber-500/35 eink:bg-neutral-300 eink-dark:bg-neutral-700 text-inherit [unicode-bidi:isolate]'
        }
      >
        {renderWordTokensForRun(
          matchSlice,
          `${keyPrefix}-ms-${matchIndex}`,
          tracker,
          bionic,
          allowWordClick
        )}
      </mark>
    );

    cursor = hitIdx + needle.length;
    hitIdx = lower.indexOf(needle, cursor);
  }

  if (cursor < text.length) {
    const tailSlice = text.slice(cursor);
    parts.push(
      <React.Fragment key={`${keyPrefix}-seg-${segmentSeq++}`}>
        {renderWordTokensForRun(
          tailSlice,
          `${keyPrefix}-tail`,
          tracker,
          bionic,
          allowWordClick
        )}
      </React.Fragment>
    );
  }

  return parts;
}

function renderInlineNodes(
  nodes: InlineNode[],
  clozeMode: MarkdownClozeMode,
  keyPrefix: string,
  callbacks?: MarkdownInlineCallbacks
): React.ReactNode {
  const tracker = callbacks?.wordTracker;

  return nodes.map((node, idx) => {
    const key = `${keyPrefix}-${idx}`;
    switch (node.type) {
      case 'text':
        return (
          <React.Fragment key={key}>
            {renderInteractiveWordsRun(node.text, key, callbacks)}
          </React.Fragment>
        );
      case 'break':
        if (tracker) tracker.lastEndedWithLetterOrHyphen = false;
        return <br key={key} />;
      case 'strong':
        return (
          <strong key={key} className="font-semibold text-inherit">
            {renderInlineNodes(node.children, clozeMode, key, callbacks)}
          </strong>
        );
      case 'em':
        return (
          <em key={key} className="italic text-inherit">
            {renderInlineNodes(node.children, clozeMode, key, callbacks)}
          </em>
        );
      case 'del':
        return (
          <del key={key} className="line-through opacity-75">
            {renderInlineNodes(node.children, clozeMode, key, callbacks)}
          </del>
        );
      case 'mark':
        return (
          <mark
            key={key}
            className="px-1 py-0.5 rounded bg-amber-200/75 dark:bg-amber-400/25 eink:bg-neutral-200 eink-dark:bg-neutral-800 text-inherit [unicode-bidi:isolate]"
          >
            {renderInlineNodes(node.children, clozeMode, key, callbacks)}
          </mark>
        );
      case 'code': {
        if (tracker?.enabled) {
          const wordIdx = tracker.words.length;
          tracker.words.push({
            text: node.text,
            isBodyContent: true,
            ...(tracker.activeMeta?.blockId ? { blockId: tracker.activeMeta.blockId } : undefined),
            ...(tracker.activeMeta?.blockKind
              ? { blockKind: tracker.activeMeta.blockKind }
              : undefined),
            ...(tracker.activeMeta?.visualLabel
              ? { visualLabel: tracker.activeMeta.visualLabel }
              : undefined),
          });
          return (
            <code
              key={key}
              dir="ltr"
              data-pacer-page={tracker.pageNumber}
              data-pacer-word-idx={wordIdx}
              className="vade-pacer-word font-mono-num text-[0.88em] px-1.5 py-0.5 rounded-md bg-[var(--vade-surface-elevated)] eink:bg-neutral-100 eink-dark:bg-neutral-900 text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white border border-slate-200/70 dark:border-[#2A333E] eink:border-black/40 eink-dark:border-white/40 break-words [unicode-bidi:isolate]"
            >
              {node.text}
            </code>
          );
        }
        return (
          <code
            key={key}
            dir="ltr"
            className="font-mono-num text-[0.88em] px-1.5 py-0.5 rounded-md bg-[var(--vade-surface-elevated)] eink:bg-neutral-100 eink-dark:bg-neutral-900 text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white border border-slate-200/70 dark:border-[#2A333E] eink:border-black/40 eink-dark:border-white/40 break-words [unicode-bidi:isolate]"
          >
            {node.text}
          </code>
        );
      }
      case 'math': {
        if (tracker?.enabled) {
          const spokenTex = latexToSpokenText(node.tex) || 'formula';
          const wordIdx = tracker.words.length;
          tracker.words.push({
            text: spokenTex,
            isBodyContent: true,
            ...(tracker.activeMeta?.blockId ? { blockId: tracker.activeMeta.blockId } : undefined),
            ...(tracker.activeMeta?.blockKind
              ? { blockKind: tracker.activeMeta.blockKind }
              : undefined),
            ...(tracker.activeMeta?.visualLabel
              ? { visualLabel: tracker.activeMeta.visualLabel }
              : undefined),
          });
          const canClickWord = Boolean(tracker.onSelectWord);
          return (
            <span
              key={key}
              data-pacer-page={tracker.pageNumber}
              data-pacer-word-idx={wordIdx}
              onClick={
                canClickWord
                  ? (e) => {
                      e.stopPropagation();
                      tracker.onSelectWord!(wordIdx);
                    }
                  : undefined
              }
              className={`vade-pacer-word ${node.display ? 'block' : 'inline'} ${
                canClickWord ? 'cursor-pointer' : ''
              }`}
            >
              <MathJaxFormula tex={node.tex} display={node.display} />
            </span>
          );
        }
        return <MathJaxFormula key={key} tex={node.tex} display={node.display} />;
      }
      case 'link':
        return (
          <a
            key={key}
            href={node.href}
            target={node.href.startsWith('#') ? undefined : '_blank'}
            rel={node.href.startsWith('#') ? undefined : 'noopener noreferrer'}
            className="underline decoration-slate-400/70 dark:decoration-slate-500 underline-offset-2 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white hover:opacity-80 break-words"
          >
            {renderInlineNodes(node.children, clozeMode, key, callbacks)}
          </a>
        );
      case 'citation': {
        const renderedLabel = renderInteractiveWordsRun(
          node.label,
          key,
          callbacks,
          false
        );
        if (callbacks?.onBookCitationClick) {
          return (
            <button
              key={key}
              type="button"
              data-testid="inline-book-citation"
              onClick={(e) =>
                callbacks.onBookCitationClick!(node.bookId, node.pageNumber, node.topicId, e)
              }
              title={`Open textbook page ${node.pageNumber}`}
              className="inline-flex items-center gap-1 mx-0.5 px-1.5 py-0.5 rounded-md border border-[var(--vade-accent-border)] eink:border-black eink-dark:border-white bg-[var(--vade-accent-soft)] eink:bg-white eink-dark:bg-black text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white text-[0.88em] font-medium align-baseline hover:bg-[var(--vade-accent-tint)] transition-colors break-words text-start [unicode-bidi:isolate]"
            >
              <BookOpen className="w-3 h-3 shrink-0" />
              <span className="font-mono-num">{renderedLabel}</span>
            </button>
          );
        }
        return (
          <span
            key={key}
            className="inline-flex items-center gap-1 mx-0.5 px-1.5 py-0.5 rounded-md border border-slate-300/80 dark:border-[#2E3845] eink:border-black eink-dark:border-white text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white text-[0.88em] font-medium align-baseline [unicode-bidi:isolate]"
          >
            <BookOpen className="w-3 h-3 shrink-0" />
            <span className="font-mono-num">{renderedLabel}</span>
          </span>
        );
      }
      case 'wikilink': {
        const noteTarget = node.noteTarget ?? node.target;
        const defaultDisplay = node.heading
          ? noteTarget
            ? `${noteTarget} › ${node.heading}`
            : `#${node.heading}`
          : node.blockId
            ? noteTarget || `#^${node.blockId}`
            : node.target;
        const display = node.label ?? defaultDisplay;
        const renderedDisplay = renderInteractiveWordsRun(
          display,
          key,
          callbacks,
          false
        );
        const clickTarget = noteTarget || node.target;
        const resolved =
          !noteTarget
            ? true
            : callbacks?.wikilinkExists
              ? callbacks.wikilinkExists(noteTarget)
              : true;

        const handleAnchorScroll = () => {
          if (typeof document === 'undefined') return;
          if (node.blockId) {
            document
              .getElementById(`vade-block-${node.blockId}`)
              ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          } else if (node.heading) {
            const slug = node.heading.trim().toLowerCase().replace(/\s+/g, '-');
            document
              .getElementById(`vade-heading-${slug}`)
              ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        };

        if (callbacks?.onWikilinkClick || !noteTarget) {
          const activateWikilink = (
            e: React.MouseEvent | React.KeyboardEvent
          ) => {
            if (!noteTarget) {
              handleAnchorScroll();
              return;
            }
            callbacks?.onWikilinkClick?.(
              clickTarget,
              e as unknown as React.MouseEvent
            );
          };
          return (
            <span
              key={key}
              role="button"
              tabIndex={0}
              onClick={activateWikilink}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  activateWikilink(e);
                }
              }}
              title={
                !noteTarget
                  ? `Jump to ${display}`
                  : resolved
                    ? `Open note: ${clickTarget}`
                    : `Create note: ${clickTarget}`
              }
              className={`inline cursor-pointer font-medium underline underline-offset-2 transition-opacity hover:opacity-80 break-words [unicode-bidi:isolate] ${
                resolved
                  ? 'text-[var(--vade-accent-text)] decoration-[var(--vade-accent-border)] eink:text-black eink-dark:text-white'
                  : 'text-slate-600 dark:text-slate-400 decoration-dashed decoration-slate-400 dark:decoration-slate-500 eink:text-neutral-700 eink-dark:text-neutral-300'
              }`}
            >
              {node.embed ? `[Embed: ` : null}
              {renderedDisplay}
              {node.embed ? `]` : null}
            </span>
          );
        }
        return (
          <span
            key={key}
            className="inline font-medium underline underline-offset-2 decoration-[var(--vade-accent-border)] text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white break-words [unicode-bidi:isolate]"
          >
            {node.embed ? `[Embed: ` : null}
            {renderedDisplay}
            {node.embed ? `]` : null}
          </span>
        );
      }
      case 'hashtag': {
        const renderedTag = renderInteractiveWordsRun(node.tag, key, callbacks, false);
        if (callbacks?.onTagClick) {
          return (
            <span
              key={key}
              role="button"
              tabIndex={0}
              onClick={(e) => callbacks.onTagClick!(node.tag.toLowerCase(), e)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  callbacks.onTagClick!(
                    node.tag.toLowerCase(),
                    e as unknown as React.MouseEvent
                  );
                }
              }}
              className="inline cursor-pointer font-mono-num text-[0.92em] font-medium text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white hover:underline underline-offset-2 break-words [unicode-bidi:isolate]"
            >
              #{renderedTag}
            </span>
          );
        }
        return (
          <span
            key={key}
            className="font-mono-num text-[0.92em] font-medium text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white break-words [unicode-bidi:isolate]"
          >
            #{renderedTag}
          </span>
        );
      }
      case 'footnoteRef': {
        const numLabel = callbacks?.footnoteIndexMap?.get(node.id) ?? node.id;
        return (
          <sup key={key} className="ml-0.5 align-super text-[0.72em] font-mono-num">
            <a
              href={`#vade-fn-${encodeURIComponent(node.id)}`}
              onClick={(e) => {
                const target = document.getElementById(`vade-fn-${node.id}`);
                if (target) {
                  e.preventDefault();
                  target.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
              }}
              className="font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white hover:underline"
            >
              [{numLabel}]
            </a>
          </sup>
        );
      }
      case 'inlineFootnote': {
        const baseCount = callbacks?.footnoteIndexMap?.size ?? 0;
        const idxPos = callbacks?.inlineFootnotes
          ? callbacks.inlineFootnotes.indexOf(node.children) + 1
          : 0;
        const displayNum = idxPos > 0 ? String(baseCount + idxPos) : '*';
        const anchorId = `inline-${idxPos || idx}`;
        return (
          <sup key={key} className="ml-0.5 align-super text-[0.72em] font-mono-num">
            <a
              href={`#vade-fn-${anchorId}`}
              onClick={(e) => {
                const target = document.getElementById(`vade-fn-${anchorId}`);
                if (target) {
                  e.preventDefault();
                  target.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
              }}
              className="font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white hover:underline"
            >
              [{displayNum}]
            </a>
          </sup>
        );
      }
      case 'cloze': {
        const answerContainsMath = /\$|\\\(|\\\[/.test(node.answer);
        const renderAnswerContent = () =>
          answerContainsMath
            ? renderInlineNodes(
                parseInlineMarkdown(node.answer, { parseCloze: false }),
                'none',
                `${key}-cloze`,
                callbacks
              )
            : node.answer;

        if (clozeMode === 'plain') {
          return <React.Fragment key={key}>{renderAnswerContent()}</React.Fragment>;
        }
        if (clozeMode === 'none') {
          return (
            <React.Fragment key={key}>
              {`{{c${node.index}::${node.answer}${node.hint ? `::${node.hint}` : ''}}}`}
            </React.Fragment>
          );
        }
        const revealed = clozeMode === 'revealed';
        return (
          <span
            key={key}
            dir="auto"
            data-testid={revealed ? 'cloze-revealed-blank' : 'cloze-hidden-blank'}
            className={`inline-block mx-0.5 px-2 py-0.5 rounded-lg font-mono-num text-[0.88em] font-semibold align-baseline [unicode-bidi:isolate] ${
              revealed
                ? 'bg-[var(--vade-accent-tint)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black'
                : 'bg-slate-200/80 dark:bg-[#232C37] eink:bg-neutral-200 eink-dark:bg-neutral-800 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white'
            }`}
          >
            {revealed
              ? renderAnswerContent()
              : node.hint
                ? `[ ${node.hint} ]`
                : '[ … ]'}
          </span>
        );
      }
      case 'media':
        return (
          <NoteMediaRenderer
            key={key}
            src={node.src}
            alt={node.alt}
            width={node.width}
            height={node.height}
            pageNumber={node.pageNumber}
            noteMediaList={callbacks?.noteMediaList}
            noteFolderSegments={callbacks?.noteFolderSegments}
            compact={callbacks?.compactMedia}
            standalone={false}
            onOpenLightbox={callbacks?.onOpenMediaLightbox}
            onRelinkMissingMedia={callbacks?.onRelinkMissingMedia}
            onImportToLibrary={callbacks?.onImportMediaPdfToLibrary}
          />
        );
    }
  });
}

function getExtendedTaskGlyph(mark: string | undefined, checked: boolean | undefined): string {
  if (checked || mark === 'x') return '✓';
  switch (mark) {
    case '/':
      return '◐';
    case '-':
      return '—';
    case '>':
      return '→';
    case '<':
      return '←';
    case '!':
      return '!';
    case '?':
      return '?';
    case '*':
      return '★';
    default:
      return '';
  }
}

function renderListItems(
  items: MarkdownListItem[],
  ordered: boolean,
  clozeMode: MarkdownClozeMode,
  keyPrefix: string,
  callbacks?: MarkdownInlineCallbacks
): React.ReactNode {
  return items.map((item, idx) => {
    const key = `${keyPrefix}-li-${idx}`;
    const isTask = typeof item.checked === 'boolean';
    const isCancelled = item.taskMark === '-';
    const isMarkedImportant = item.taskMark === '!' || item.taskMark === '*';
    const canToggleTask =
      isTask && typeof callbacks?.onToggleTaskLine === 'function' && typeof item.lineIndex === 'number';
    const glyph = getExtendedTaskGlyph(item.taskMark, item.checked);

    const checkboxVisual = (
      <span
        aria-hidden="true"
        className={`inline-flex items-center justify-center w-4 h-4 rounded border text-[10px] font-bold shrink-0 transition-colors ${
          item.checked
 ? 'border-[var(--vade-accent)] bg-[var(--vade-accent)] text-[var(--vade-on-accent)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black'
            : isMarkedImportant
              ? 'border-amber-500 text-amber-700 bg-amber-50 dark:border-amber-400 dark:text-amber-300 dark:bg-amber-950/30 eink:border-black eink:text-black eink-dark:border-white eink-dark:text-white'
              : 'border-slate-300 dark:border-slate-600 eink:border-black eink-dark:border-white bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white'
        }`}
      >
        {glyph}
      </span>
    );

    return (
      <li
        key={key}
        dir="auto"
        id={item.blockId ? `vade-block-${item.blockId}` : undefined}
        className={isTask ? 'list-none -ms-4 flex items-start gap-1.5 text-start' : 'leading-relaxed text-start'}
      >
        {isTask ? (
          <>
            {canToggleTask ? (
              <button
                type="button"
                role="checkbox"
                aria-checked={item.checked}
                aria-label={item.checked ? 'Mark task incomplete' : 'Mark task complete'}
                onClick={(e) => {
                  e.stopPropagation();
                  callbacks!.onToggleTaskLine!(item.lineIndex!);
                }}
                className="-ml-2 -my-1.5 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-[var(--vade-surface-hover)]/80 shrink-0"
              >
                {checkboxVisual}
              </button>
            ) : (
              <span className="mt-1 shrink-0">{checkboxVisual}</span>
            )}
            <div className="min-w-0 flex-1">
              <span className={item.checked || isCancelled ? 'line-through opacity-70' : ''}>
                {renderInlineNodes(item.children, clozeMode, key, callbacks)}
              </span>
              {item.subItems && item.subItems.length > 0 && (
                <ul className="mt-1 ml-4 list-disc space-y-0.5">
                  {renderListItems(item.subItems, false, clozeMode, `${key}-sub`, callbacks)}
                </ul>
              )}
            </div>
          </>
        ) : (
          <>
            <span>{renderInlineNodes(item.children, clozeMode, key, callbacks)}</span>
            {item.subItems && item.subItems.length > 0 && (
              <ul
                className={`mt-1 ml-4 space-y-0.5 ${
                  ordered ? 'list-disc' : 'list-[circle]'
                }`}
              >
                {renderListItems(item.subItems, false, clozeMode, `${key}-sub`, callbacks)}
              </ul>
            )}
          </>
        )}
      </li>
    );
  });
}

interface CalloutStyleSpec {
  containerCls: string;
  titleCls: string;
  Icon: React.FC<{ className?: string; 'aria-hidden'?: boolean }>;
}

function getCalloutStyle(calloutType: string): CalloutStyleSpec {
  const kind = calloutType.toLowerCase();
  const baseEink =
    'eink:border-[1.5px] eink:border-black eink:bg-white eink-dark:border-[1.5px] eink-dark:border-white eink-dark:bg-black';
  const titleEink = 'eink:text-black eink-dark:text-white';

  if (kind === 'tip' || kind === 'hint' || kind === 'important') {
    return {
      containerCls: `border-[var(--vade-accent-border)] bg-[var(--vade-accent-soft)] ${baseEink}`,
      titleCls: `text-[var(--vade-accent-text)] ${titleEink}`,
      Icon: Lightbulb,
    };
  }
  if (kind === 'success' || kind === 'check' || kind === 'done') {
    return {
      containerCls: `border-emerald-300/80 dark:border-emerald-700/50 bg-emerald-50/75 dark:bg-emerald-950/25 ${baseEink}`,
      titleCls: `text-emerald-800 dark:text-emerald-300 ${titleEink}`,
      Icon: CheckCircle2,
    };
  }
  if (kind === 'warning' || kind === 'caution' || kind === 'attention' || kind === 'question' || kind === 'help' || kind === 'faq') {
    return {
      containerCls: `border-amber-300/85 dark:border-amber-700/55 bg-amber-50/75 dark:bg-amber-950/25 ${baseEink}`,
      titleCls: `text-amber-900 dark:text-amber-300 ${titleEink}`,
      Icon: kind === 'question' || kind === 'help' || kind === 'faq' ? HelpCircle : AlertTriangle,
    };
  }
  if (kind === 'failure' || kind === 'fail' || kind === 'missing' || kind === 'danger' || kind === 'error' || kind === 'bug') {
    return {
      containerCls: `border-rose-300/85 dark:border-rose-800/60 bg-rose-50/75 dark:bg-rose-950/25 ${baseEink}`,
      titleCls: `text-rose-800 dark:text-rose-300 ${titleEink}`,
      Icon: AlertOctagon,
    };
  }
  if (kind === 'example') {
    return {
      containerCls: `border-violet-300/80 dark:border-violet-800/55 bg-violet-50/65 dark:bg-violet-950/25 ${baseEink}`,
      titleCls: `text-violet-800 dark:text-violet-300 ${titleEink}`,
      Icon: FlaskConical,
    };
  }
  if (kind === 'quote' || kind === 'cite') {
    return {
      containerCls: `border-[var(--vade-border)] bg-slate-50/75 dark:bg-[#0E1217]/80 ${baseEink}`,
      titleCls: `text-slate-700 dark:text-slate-200 ${titleEink}`,
      Icon: QuoteIcon,
    };
  }
  if (kind === 'todo') {
    return {
      containerCls: `border-sky-300/80 dark:border-sky-800/55 bg-sky-50/70 dark:bg-sky-950/25 ${baseEink}`,
      titleCls: `text-sky-800 dark:text-sky-300 ${titleEink}`,
      Icon: ListTodo,
    };
  }
  if (kind === 'abstract' || kind === 'summary' || kind === 'tldr') {
    return {
      containerCls: `border-cyan-300/80 dark:border-cyan-800/55 bg-cyan-50/70 dark:bg-cyan-950/25 ${baseEink}`,
      titleCls: `text-cyan-800 dark:text-cyan-300 ${titleEink}`,
      Icon: FileText,
    };
  }
  // 'note' / 'info' / custom callouts
  return {
    containerCls: `border-slate-200/90 dark:border-[#293542] bg-slate-50/85 dark:bg-[#11171F]/85 ${baseEink}`,
    titleCls: `text-[var(--vade-accent-text)] ${titleEink}`,
    Icon: Info,
  };
}

const ObsidianCalloutShell: React.FC<{
  calloutType: string;
  foldable: boolean;
  expanded: boolean;
  hasBody: boolean;
  isCompact: boolean;
  titleNode: React.ReactNode;
  bodyNode: React.ReactNode;
  onToggle: () => void;
}> = ({
  calloutType,
  foldable,
  expanded,
  hasBody,
  isCompact,
  titleNode,
  bodyNode,
  onToggle,
}) => {
  const spec = getCalloutStyle(calloutType);
  const { Icon } = spec;

  return (
    <div
      data-testid={`obsidian-callout-${calloutType}`}
      className={`rounded-xl border ${spec.containerCls} ${
        isCompact ? 'px-3 py-2' : 'px-3.5 py-2.5'
      }`}
    >
      {foldable ? (
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={expanded}
          className={`w-full flex items-center justify-between gap-2 text-left font-semibold text-xs sm:text-[13px] ${spec.titleCls}`}
        >
          <span className="inline-flex items-center gap-2 min-w-0">
            <Icon className="w-4 h-4 shrink-0" aria-hidden={true} />
            <span dir="auto" className="break-words text-start">{titleNode}</span>
          </span>
          {expanded ? (
            <ChevronDown className="w-3.5 h-3.5 shrink-0 opacity-75" aria-hidden="true" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-75" aria-hidden="true" />
          )}
        </button>
      ) : (
        <div
          className={`flex items-center gap-2 font-semibold text-xs sm:text-[13px] ${spec.titleCls}`}
        >
          <Icon className="w-4 h-4 shrink-0" aria-hidden={true} />
          <span dir="auto" className="break-words text-start">{titleNode}</span>
        </div>
      )}

      {hasBody && (!foldable || expanded) && (
        <div
          dir="auto"
          className="mt-1.5 space-y-1.5 text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-neutral-200 text-start"
        >
          {bodyNode}
        </div>
      )}
      {hasBody && foldable && !expanded && bodyNode !== null && (
        <div className="hidden" aria-hidden="true">
          {bodyNode}
        </div>
      )}
    </div>
  );
};

const ObsidianFrontmatterCard: React.FC<{
  frontmatter: MarkdownFrontmatter;
  onTagClick?: (tag: string, e: React.MouseEvent) => void;
}> = ({ frontmatter, onTagClick }) => {
  const [open, setOpen] = useState(false);

  if (frontmatter.properties.length === 0) return null;

  return (
    <div
      data-testid="obsidian-properties-card"
      className="rounded-xl border border-slate-200/85 dark:border-[#242D37] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/60 dark:bg-[#0E1319]/80 eink:bg-white eink-dark:bg-black overflow-hidden"
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="w-full min-h-[40px] px-3.5 py-2 flex items-center justify-between gap-2 text-left text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100/70 dark:hover:bg-[#192029]/70 transition-colors"
      >
        <span className="inline-flex items-center gap-2 min-w-0">
          <SlidersHorizontal className="w-3.5 h-3.5 shrink-0 opacity-75" aria-hidden="true" />
          <span className="truncate">Properties ({frontmatter.properties.length})</span>
        </span>
        {open ? (
          <ChevronDown className="w-3.5 h-3.5 shrink-0 opacity-70" aria-hidden="true" />
        ) : (
          <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-70" aria-hidden="true" />
        )}
      </button>

      {open && (
        <dl className="border-t border-slate-200/80 dark:border-[#242D37] eink:border-black eink-dark:border-white divide-y divide-slate-200/60 dark:divide-[#202832] eink:divide-black/30 eink-dark:divide-white/30 text-xs">
          {frontmatter.properties.map((prop, idx) => {
            const isTagProp = prop.key.toLowerCase() === 'tags' || prop.key.toLowerCase() === 'tag';
            const values = Array.isArray(prop.value) ? prop.value : [prop.value];
            return (
              <div
                key={`${prop.key}-${idx}`}
                className="grid grid-cols-[minmax(88px,auto)_1fr] gap-3 px-3 py-2 items-baseline"
              >
                <dt
                  dir="auto"
                  className="font-mono-num text-[11px] font-medium text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate text-start"
                >
                  {prop.key}
                </dt>
                <dd
                  dir="auto"
                  className="min-w-0 text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white break-words text-start"
                >
                  {isTagProp && onTagClick ? (
                    <div className="flex flex-wrap gap-x-2.5 gap-y-1">
                      {values.map((v, vi) => {
                        const clean = v.replace(/^#+/, '').trim();
                        if (!clean) return null;
                        return (
                          <button
                            key={`${clean}-${vi}`}
                            type="button"
                            onClick={(e) => onTagClick(clean.toLowerCase(), e)}
                            className="font-mono-num text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white hover:underline"
                          >
                            #{clean}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <span>{values.filter(Boolean).join(', ') || '—'}</span>
                  )}
                </dd>
              </div>
            );
          })}
        </dl>
      )}
    </div>
  );
};

type MarkdownTableBlock = Extract<MarkdownBlock, { type: 'table' }>;

const ResizableMarkdownTableBlock: React.FC<{
  block: MarkdownTableBlock;
  blockKey: string;
  isCompact: boolean;
  clozeMode: MarkdownClozeMode;
  callbacks?: MarkdownInlineCallbacks;
  renderedHeaders?: React.ReactNode[];
  renderedRows?: React.ReactNode[][];
}> = ({
  block,
  blockKey,
  isCompact,
  clozeMode,
  callbacks = {},
  renderedHeaders,
  renderedRows,
}) => {
  const onResizeTable = callbacks.onResizeTable;
  const tableIndex = block.tableIndex;
  const canResize = Boolean(onResizeTable && typeof tableIndex === 'number');
  const colCount = block.headers.length;
  const rowCount = 1 + block.rows.length;

  const [previewColWidths, setPreviewColWidths] = useState<(number | null)[] | null>(null);
  const [previewRowHeights, setPreviewRowHeights] = useState<(number | null)[] | null>(null);
  const [activeDragLabel, setActiveDragLabel] = useState<string | null>(null);

  const thRefs = useRef<Array<HTMLTableCellElement | null>>([]);
  const trRefs = useRef<Array<HTMLTableRowElement | null>>([]);
  const dragCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      dragCleanupRef.current?.();
      dragCleanupRef.current = null;
    };
  }, []);

  const baseColWidths = useMemo(
    () => Array.from({ length: colCount }, (_, c) => block.colWidths?.[c] ?? null),
    [colCount, block.colWidths]
  );
  const baseRowHeights = useMemo(
    () => Array.from({ length: rowCount }, (_, r) => block.rowHeights?.[r] ?? null),
    [rowCount, block.rowHeights]
  );

  const effectiveColWidths = previewColWidths ?? baseColWidths;
  const effectiveRowHeights = previewRowHeights ?? baseRowHeights;
  const hasColWidths = effectiveColWidths.some((w) => typeof w === 'number' && w > 0);
  const allColsExplicit =
    hasColWidths && effectiveColWidths.every((w) => typeof w === 'number' && w > 0);
  const totalExplicitWidth = allColsExplicit
    ? effectiveColWidths.reduce<number>((sum, w) => sum + (w ?? 0), 0)
    : 0;
  const headerHeight = effectiveRowHeights[0] ?? null;

  const commitDimensions = (nextCols: (number | null)[], nextRows: (number | null)[]) => {
    if (!onResizeTable || typeof tableIndex !== 'number') return;
    onResizeTable(tableIndex, nextCols, nextRows);
  };

  const handleStartColResize = (colIdx: number, e: React.PointerEvent<HTMLElement>) => {
    if (!canResize) return;
    if (e.pointerType === 'touch') return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    e.stopPropagation();

    dragCleanupRef.current?.();

    const thEl = thRefs.current[colIdx];
    const measuredWidth = thEl ? Math.round(thEl.getBoundingClientRect().width) : 0;
    const initialWidth = effectiveColWidths[colIdx] ?? (measuredWidth > 0 ? measuredWidth : 120);
    const startX = e.clientX;
    let latestCols = [...effectiveColWidths];
    const latestRows = [...effectiveRowHeights];

    setActiveDragLabel(`${initialWidth}px`);

    const onMove = (ev: PointerEvent) => {
      const clamped = clampTableColWidth(initialWidth + (ev.clientX - startX));
      if (clamped === null) return;
      latestCols = latestCols.map((w, idx) => (idx === colIdx ? clamped : w));
      setPreviewColWidths(latestCols);
      setActiveDragLabel(`${clamped}px`);
    };

    const cleanup = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      dragCleanupRef.current = null;
    };

    const onUp = () => {
      cleanup();
      setPreviewColWidths(null);
      setActiveDragLabel(null);
      commitDimensions(latestCols, latestRows);
    };

    const onCancel = () => {
      cleanup();
      setPreviewColWidths(null);
      setActiveDragLabel(null);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    dragCleanupRef.current = cleanup;
  };

  const handleStartRowResize = (rowIdx: number, e: React.PointerEvent<HTMLElement>) => {
    if (!canResize) return;
    if (e.pointerType === 'touch') return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    e.stopPropagation();

    dragCleanupRef.current?.();

    const trEl = trRefs.current[rowIdx];
    const measuredHeight = trEl ? Math.round(trEl.getBoundingClientRect().height) : 0;
    const initialHeight = effectiveRowHeights[rowIdx] ?? (measuredHeight > 0 ? measuredHeight : 36);
    const startY = e.clientY;
    const latestCols = [...effectiveColWidths];
    let latestRows = [...effectiveRowHeights];

    setActiveDragLabel(`${initialHeight}px`);

    const onMove = (ev: PointerEvent) => {
      const clamped = clampTableRowHeight(initialHeight + (ev.clientY - startY));
      if (clamped === null) return;
      latestRows = latestRows.map((h, idx) => (idx === rowIdx ? clamped : h));
      setPreviewRowHeights(latestRows);
      setActiveDragLabel(`${clamped}px`);
    };

    const cleanup = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      dragCleanupRef.current = null;
    };

    const onUp = () => {
      cleanup();
      setPreviewRowHeights(null);
      setActiveDragLabel(null);
      commitDimensions(latestCols, latestRows);
    };

    const onCancel = () => {
      cleanup();
      setPreviewRowHeights(null);
      setActiveDragLabel(null);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    dragCleanupRef.current = cleanup;
  };

  const handleColKeyDown = (colIdx: number, e: React.KeyboardEvent<HTMLElement>) => {
    if (!canResize) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      const thEl = thRefs.current[colIdx];
      const measured = thEl ? Math.round(thEl.getBoundingClientRect().width) : 0;
      const cur = effectiveColWidths[colIdx] ?? (measured > 0 ? measured : 120);
      const next = clampTableColWidth(cur + (e.key === 'ArrowRight' ? 16 : -16));
      if (next !== null) {
        commitDimensions(
          effectiveColWidths.map((w, i) => (i === colIdx ? next : w)),
          effectiveRowHeights
        );
      }
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
      e.preventDefault();
      commitDimensions(
        effectiveColWidths.map((w, i) => (i === colIdx ? null : w)),
        effectiveRowHeights
      );
    }
  };

  const handleRowKeyDown = (rowIdx: number, e: React.KeyboardEvent<HTMLElement>) => {
    if (!canResize) return;
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const trEl = trRefs.current[rowIdx];
      const measured = trEl ? Math.round(trEl.getBoundingClientRect().height) : 0;
      const cur = effectiveRowHeights[rowIdx] ?? (measured > 0 ? measured : 36);
      const next = clampTableRowHeight(cur + (e.key === 'ArrowDown' ? 12 : -12));
      if (next !== null) {
        commitDimensions(
          effectiveColWidths,
          effectiveRowHeights.map((h, i) => (i === rowIdx ? next : h))
        );
      }
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
      e.preventDefault();
      commitDimensions(
        effectiveColWidths,
        effectiveRowHeights.map((h, i) => (i === rowIdx ? null : h))
      );
    }
  };

  return (
    <div
      data-testid="markdown-table-wrap"
      style={{touchAction:'pan-x pan-y pinch-zoom'}}
      className="relative max-w-full overflow-x-auto overscroll-x-contain rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black"
    >
      {activeDragLabel && (
        <div
          aria-live="polite"
          className="pointer-events-none absolute right-2 top-2 z-20 rounded-md bg-slate-900/90 dark:bg-slate-100/95 eink:bg-black eink-dark:bg-white px-2 py-0.5 font-mono-num text-[10px] font-semibold text-white dark:text-slate-900 eink:text-white eink-dark:text-black shadow-sm"
        >
          {activeDragLabel}
        </div>
      )}
      <table
        style={
          allColsExplicit
            ? {
                width: `${totalExplicitWidth}px`,
                minWidth: `${totalExplicitWidth}px`,
                tableLayout: 'fixed',
              }
            : undefined
        }
        className={`${allColsExplicit ? '' : 'w-full'} border-collapse tabular-nums ${
          isCompact ? 'text-[11px] sm:text-xs' : 'text-xs sm:text-[13px]'
        }`}
      >
        {hasColWidths && (
          <colgroup>
            {block.headers.map((_, colIdx) => {
              const colW = effectiveColWidths[colIdx];
              return (
                <col
                  key={`${blockKey}-col-${colIdx}`}
                  style={colW ? { width: `${colW}px`, minWidth: `${colW}px` } : undefined}
                />
              );
            })}
          </colgroup>
        )}
        <thead>
          <tr
            ref={(el) => {
              trRefs.current[0] = el;
            }}
            style={headerHeight ? { height: `${headerHeight}px` } : undefined}
            className="bg-slate-50/95 dark:bg-[#192029] eink:bg-neutral-100 eink-dark:bg-neutral-900 border-b border-[var(--vade-border)] eink:border-b-[1.5px] eink:border-black eink-dark:border-b-[1.5px] eink-dark:border-white"
          >
            {block.headers.map((hdr, colIdx) => {
              const colW = effectiveColWidths[colIdx] ?? null;
              return (
                <th
                  key={`${blockKey}-h-${colIdx}`}
                  dir="auto"
                  ref={(el) => {
                    thRefs.current[colIdx] = el;
                  }}
                  scope="col"
                  style={
                    colW || headerHeight
                      ? {
                          ...(colW ? { width: `${colW}px`, minWidth: `${colW}px` } : {}),
                          ...(headerHeight ? { height: `${headerHeight}px` } : {}),
                        }
                      : undefined
                  }
                  className={`relative ${ALIGN_CLASS[block.alignments[colIdx] ?? 'left']} ${
                    isCompact ? 'px-2.5 py-1.5' : 'px-3 py-2'
                  } font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white border-r last:border-r-0 border-slate-200/75 dark:border-[#26303B] eink:border-black/45 eink-dark:border-white/45 align-bottom`}
                >
                  {renderedHeaders
                    ? renderedHeaders[colIdx]
                    : renderInlineNodes(hdr, clozeMode, `${blockKey}-h-${colIdx}`, callbacks)}
                  {canResize && (
                    <>
                      <span
                        role="separator"
                        aria-orientation="vertical"
                        aria-label={`Resize column ${colIdx + 1}`}
                        data-testid={`table-col-resize-${colIdx}`}
                        tabIndex={0}
                        title="Drag to resize column (double-click to auto-fit)"
                        onPointerDown={(e) => handleStartColResize(colIdx, e)}
                        onDoubleClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          commitDimensions(
                            effectiveColWidths.map((w, i) => (i === colIdx ? null : w)),
                            effectiveRowHeights
                          );
                        }}
                        onKeyDown={(e) => handleColKeyDown(colIdx, e)}
                        className="group/colresize absolute -right-1.5 top-0 bottom-0 z-10 w-3 cursor-col-resize select-none flex items-center justify-center focus-visible:outline-none pointer-events-none [@media(hover:hover)_and_(pointer:fine)]:pointer-events-auto"
                      >
                        <span className="h-4 w-[2px] rounded-full bg-slate-300/70 dark:bg-slate-600/70 eink:bg-black/40 eink-dark:bg-white/45 group-hover/colresize:bg-[var(--vade-accent)] group-active/colresize:bg-[var(--vade-accent)] group-focus-visible/colresize:bg-[var(--vade-accent)] transition-colors" />
                      </span>
                      <span
                        role={colIdx === 0 ? 'separator' : undefined}
                        aria-orientation={colIdx === 0 ? 'horizontal' : undefined}
                        aria-label={colIdx === 0 ? 'Resize header row' : undefined}
                        data-testid={colIdx === 0 ? 'table-row-resize-0' : undefined}
                        tabIndex={colIdx === 0 ? 0 : undefined}
                        title="Drag to resize row (double-click to auto-fit)"
                        onPointerDown={(e) => handleStartRowResize(0, e)}
                        onDoubleClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          commitDimensions(
                            effectiveColWidths,
                            effectiveRowHeights.map((h, i) => (i === 0 ? null : h))
                          );
                        }}
                        onKeyDown={colIdx === 0 ? (e) => handleRowKeyDown(0, e) : undefined}
                        className="group/rowresize absolute left-0 right-0 -bottom-1 z-10 h-2 cursor-row-resize select-none flex items-center justify-center focus-visible:outline-none pointer-events-none [@media(hover:hover)_and_(pointer:fine)]:pointer-events-auto"
                      >
                        <span className="h-[2px] w-full opacity-0 group-hover/rowresize:opacity-100 group-active/rowresize:opacity-100 group-focus-visible/rowresize:opacity-100 bg-[var(--vade-accent)] transition-opacity" />
                      </span>
                    </>
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--vade-border-subtle)] eink:divide-black/40 eink-dark:divide-white/40">
          {block.rows.map((row, bodyRowIdx) => {
            const rowSizeIdx = bodyRowIdx + 1;
            const rowH = effectiveRowHeights[rowSizeIdx] ?? null;
            return (
              <tr
                key={`${blockKey}-r-${bodyRowIdx}`}
                ref={(el) => {
                  trRefs.current[rowSizeIdx] = el;
                }}
                style={rowH ? { height: `${rowH}px` } : undefined}
                className={
                  bodyRowIdx % 2 === 1
                    ? 'bg-slate-50/45 dark:bg-[#121820]/60 eink:bg-white eink-dark:bg-black'
                    : 'bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black'
                }
              >
                {row.map((cell, colIdx) => {
                  const colW = effectiveColWidths[colIdx] ?? null;
                  return (
                    <td
                      key={`${blockKey}-r-${bodyRowIdx}-c-${colIdx}`}
                      dir="auto"
                      style={
                        colW || rowH
                          ? {
                              ...(colW ? { width: `${colW}px`, minWidth: `${colW}px` } : {}),
                              ...(rowH ? { height: `${rowH}px` } : {}),
                            }
                          : undefined
                      }
                      className={`relative ${ALIGN_CLASS[block.alignments[colIdx] ?? 'left']} ${
                        isCompact ? 'px-2.5 py-1.5' : 'px-3 py-2'
                      } text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white border-r last:border-r-0 border-slate-200/65 dark:border-[#232B35] eink:border-black/35 eink-dark:border-white/35 align-top break-words`}
                    >
                      {renderedRows
                        ? renderedRows[bodyRowIdx]?.[colIdx]
                        : renderInlineNodes(
                            cell,
                            clozeMode,
                            `${blockKey}-r-${bodyRowIdx}-c-${colIdx}`,
                            callbacks
                          )}
                      {canResize && (
                        <span
                          role={colIdx === 0 ? 'separator' : undefined}
                          aria-orientation={colIdx === 0 ? 'horizontal' : undefined}
                          aria-label={
                            colIdx === 0 ? `Resize row ${bodyRowIdx + 1}` : undefined
                          }
                          data-testid={
                            colIdx === 0 ? `table-row-resize-${rowSizeIdx}` : undefined
                          }
                          tabIndex={colIdx === 0 ? 0 : undefined}
                          title="Drag to resize row (double-click to auto-fit)"
                          onPointerDown={(e) => handleStartRowResize(rowSizeIdx, e)}
                          onDoubleClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            commitDimensions(
                              effectiveColWidths,
                              effectiveRowHeights.map((h, i) => (i === rowSizeIdx ? null : h))
                            );
                          }}
                          onKeyDown={
                            colIdx === 0 ? (e) => handleRowKeyDown(rowSizeIdx, e) : undefined
                          }
                          className="group/rowresize absolute left-0 right-0 -bottom-1 z-10 h-2 cursor-row-resize select-none flex items-center justify-center focus-visible:outline-none pointer-events-none [@media(hover:hover)_and_(pointer:fine)]:pointer-events-auto"
                        >
                          <span className="h-[2px] w-full opacity-0 group-hover/rowresize:opacity-100 group-active/rowresize:opacity-100 group-focus-visible/rowresize:opacity-100 bg-[var(--vade-accent)] transition-opacity" />
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

function renderBlock(
  block: MarkdownBlock,
  idx: number,
  variant: MarkdownRenderVariant,
  clozeMode: MarkdownClozeMode,
  singleParagraphPrompt: boolean,
  callbacks?: MarkdownInlineCallbacks,
  keyPrefix = 'root'
): React.ReactNode {
  const key = `${keyPrefix}-blk-${idx}`;
  const isCompact = variant === 'note' || variant === 'compact';

  switch (block.type) {
    case 'heading': {
      const sizeCls =
        block.depth === 1
          ? isCompact
            ? 'text-sm font-semibold'
            : 'font-display text-lg sm:text-xl font-semibold'
          : block.depth === 2
            ? isCompact
              ? 'text-[13px] font-semibold'
              : 'font-display text-base sm:text-lg font-semibold'
            : isCompact
              ? 'text-xs font-semibold'
              : 'text-sm sm:text-base font-semibold';
      const Tag = block.depth <= 2 ? 'h3' : 'h4';
      const plainHeadingText = block.children
        .map((c) => (c.type === 'text' ? c.text : ''))
        .join('')
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '-');
      const headingId = block.blockId
        ? `vade-block-${block.blockId}`
        : plainHeadingText
          ? `vade-heading-${plainHeadingText}`
          : undefined;
      return (
        <Tag
          key={key}
          dir="auto"
          id={headingId}
          className={`${sizeCls} text-[var(--vade-ink)] eink:text-black eink-dark:text-white leading-snug break-words text-start`}
        >
          {renderInlineNodes(block.children, clozeMode, key, callbacks)}
        </Tag>
      );
    }

    case 'paragraph': {
      // Transclude standalone Obsidian Embed `![[Target]]` when resolver exists & embed depth < 2
      if (
        block.children.length === 1 &&
        block.children[0].type === 'wikilink' &&
        block.children[0].embed &&
        callbacks?.resolveEmbedNote &&
        (callbacks.embedDepth ?? 0) < 2
      ) {
        const embedNode = block.children[0];
        const targetNoteTitle = embedNode.noteTarget ?? embedNode.target;
        const normalizedTargetKey = targetNoteTitle.trim().replace(/\s+/g, ' ').toLowerCase();
        const isCyclicEmbed = Boolean(
          normalizedTargetKey && callbacks.embedVisited?.has(normalizedTargetKey)
        );
        const embedded =
          !isCyclicEmbed && targetNoteTitle ? callbacks.resolveEmbedNote(targetNoteTitle) : null;
        if (embedded) {
          const nextVisited = new Set(callbacks.embedVisited);
          if (normalizedTargetKey) nextVisited.add(normalizedTargetKey);
          const embeddedTitleKey = embedded.title.trim().replace(/\s+/g, ' ').toLowerCase();
          if (embeddedTitleKey) nextVisited.add(embeddedTitleKey);
          return (
            <div
              key={key}
              data-testid="obsidian-embed-card"
              className="rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217]/85 eink:bg-white eink-dark:bg-black px-3.5 py-2.5 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2 border-b border-slate-200/75 dark:border-[#232B35] eink:border-black/40 eink-dark:border-white/40 pb-1.5">
                {callbacks.onWikilinkClick ? (
                  <button
                    type="button"
                    onClick={(e) => callbacks.onWikilinkClick!(targetNoteTitle, e)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white hover:underline text-left"
                  >
                    <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{embedNode.label ?? embedded.title}</span>
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white">
                    <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{embedNode.label ?? embedded.title}</span>
                  </span>
                )}
              </div>
              <MarkdownRichText
                text={embedded.content}
                variant="compact"
                clozeMode={clozeMode}
                showFrontmatterProperties={false}
                onWikilinkClick={callbacks.onWikilinkClick}
                onTagClick={callbacks.onTagClick}
                onBookCitationClick={callbacks.onBookCitationClick}
                wikilinkExists={callbacks.wikilinkExists}
                resolveEmbedNote={callbacks.resolveEmbedNote}
                bionicConfig={callbacks.bionicConfig}
                noteMediaList={callbacks.noteMediaList}
                embedDepth={(callbacks.embedDepth ?? 0) + 1}
                embedVisited={nextVisited}
                onRelinkMissingMedia={callbacks.onRelinkMissingMedia}
                onImportMediaPdfToLibrary={callbacks.onImportMediaPdfToLibrary}
              />
            </div>
          );
        }
      }

      if (block.children.length === 1 && block.children[0].type === 'media') {
        const mediaNode = block.children[0];
        return (
          <div
            key={key}
            id={block.blockId ? `vade-block-${block.blockId}` : undefined}
          >
            <NoteMediaRenderer
              src={mediaNode.src}
              alt={mediaNode.alt}
              width={mediaNode.width}
              height={mediaNode.height}
              pageNumber={mediaNode.pageNumber}
              noteMediaList={callbacks?.noteMediaList}
              noteFolderSegments={callbacks?.noteFolderSegments}
              compact={isCompact}
              standalone={true}
              onOpenLightbox={callbacks?.onOpenMediaLightbox}
              onRelinkMissingMedia={callbacks?.onRelinkMissingMedia}
              onImportToLibrary={callbacks?.onImportMediaPdfToLibrary}
            />
          </div>
        );
      }

      if (singleParagraphPrompt) {
        return (
          <p
            key={key}
            dir="auto"
            id={block.blockId ? `vade-block-${block.blockId}` : undefined}
            className="font-display text-xl sm:text-2xl leading-snug text-[var(--vade-ink)] eink:text-black eink-dark:text-white break-words text-start"
          >
            {renderInlineNodes(block.children, clozeMode, key, callbacks)}
          </p>
        );
      }
      return (
        <p
          key={key}
          dir="auto"
          id={block.blockId ? `vade-block-${block.blockId}` : undefined}
          className="leading-relaxed break-words text-start"
        >
          {renderInlineNodes(block.children, clozeMode, key, callbacks)}
        </p>
      );
    }

    case 'blockquote':
      return (
        <blockquote
          key={key}
          dir="auto"
          className={`rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/75 dark:bg-[#0E1217]/80 eink:bg-white eink-dark:bg-black ${
            isCompact ? 'px-3 py-2 space-y-1.5' : 'px-3.5 py-2.5 space-y-2'
          } text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200 text-start`}
        >
          {block.blocks.map((inner, innerIdx) =>
            renderBlock(inner, innerIdx, variant, clozeMode, false, callbacks, `${key}-bq`)
          )}
        </blockquote>
      );

    case 'callout': {
      const foldable = block.fold === 'open' || block.fold === 'closed';
      const defaultExpanded = block.fold !== 'closed';
      const hasBody = block.blocks.length > 0;
      const calloutKey = `${key}:${block.calloutType}:${block.title}`;
      const calloutTracker = callbacks?.calloutTracker;
      const expanded = foldable
        ? (calloutTracker?.expandedOverrides[calloutKey] ?? defaultExpanded)
        : true;
      const titleNode = renderInlineNodes(
        parseInlineMarkdown(block.title, { parseCloze: clozeMode !== 'none' }),
        clozeMode,
        `${key}-title`,
        callbacks
      );
      const wordTracker = callbacks?.wordTracker;
      const bodyStartIdx = wordTracker?.enabled ? wordTracker.words.length : 0;
      const shouldRenderBody =
        hasBody && (!foldable || expanded || Boolean(wordTracker?.enabled));
      const bodyNode = shouldRenderBody
        ? block.blocks.map((inner, innerIdx) =>
            renderBlock(inner, innerIdx, variant, clozeMode, false, callbacks, `${key}-co`)
          )
        : null;
      const bodyEndIdx = wordTracker?.enabled ? wordTracker.words.length : 0;
      if (calloutTracker && foldable && hasBody && wordTracker?.enabled && bodyEndIdx > bodyStartIdx) {
        calloutTracker.ranges.push({
          key: calloutKey,
          startIdx: bodyStartIdx,
          endIdx: bodyEndIdx,
          expanded,
        });
      }
      return (
        <ObsidianCalloutShell
          key={key}
          calloutType={block.calloutType}
          foldable={foldable}
          expanded={expanded}
          hasBody={hasBody}
          isCompact={isCompact}
          titleNode={titleNode}
          bodyNode={bodyNode}
          onToggle={() => calloutTracker?.onToggle(calloutKey, defaultExpanded)}
        />
      );
    }

    case 'code':
      return (
        <pre
          key={key}
          dir="ltr"
          className={`max-w-full overflow-x-auto overscroll-x-contain rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50 dark:bg-[#0B0E11] eink:bg-neutral-50 eink-dark:bg-black ${
            isCompact ? 'px-3 py-2 text-[11px]' : 'px-3.5 py-2.5 text-xs'
          } font-mono-num text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white leading-relaxed text-left`}
        >
          <code>{block.code}</code>
        </pre>
      );

    case 'math': {
      const tracker = callbacks?.wordTracker;
      if (tracker?.enabled) {
        const spokenTex = latexToSpokenText(block.tex) || 'formula';
        const wordIdx = tracker.words.length;
        tracker.words.push({ text: spokenTex, isBodyContent: true });
        const canClickWord = Boolean(tracker.onSelectWord);
        return (
          <div
            key={key}
            data-pacer-page={tracker.pageNumber}
            data-pacer-word-idx={wordIdx}
            onClick={
              canClickWord
                ? (e) => {
                    e.stopPropagation();
                    tracker.onSelectWord!(wordIdx);
                  }
                : undefined
            }
            className={`vade-pacer-word block rounded-lg ${canClickWord ? 'cursor-pointer' : ''}`}
          >
            <MathJaxFormula
              tex={block.tex}
              display={true}
              compact={isCompact}
            />
          </div>
        );
      }
      return (
        <MathJaxFormula
          key={key}
          tex={block.tex}
          display={true}
          compact={isCompact}
        />
      );
    }

    case 'hr':
      return (
        <hr
          key={key}
          className="border-0 border-t border-[var(--vade-border)] eink:border-black eink-dark:border-white/50 my-2"
        />
      );

    case 'list':
      if (block.ordered) {
        return (
          <ol
            key={key}
            dir="auto"
            start={block.start}
            className={`ps-5 list-decimal space-y-1 ${isCompact ? 'text-xs' : ''}`}
          >
            {renderListItems(block.items, true, clozeMode, key, callbacks)}
          </ol>
        );
      }
      return (
        <ul
          key={key}
          dir="auto"
          className={`ps-5 list-disc space-y-1 ${isCompact ? 'text-xs' : ''}`}
        >
          {renderListItems(block.items, false, clozeMode, key, callbacks)}
        </ul>
      );

    case 'table': {
      const tracker = callbacks?.wordTracker;
      let renderedHeaders: React.ReactNode[] | undefined;
      let renderedRows: React.ReactNode[][] | undefined;
      if (tracker?.enabled) {
        const extractPlain = (nodes: InlineNode[]): string =>
          nodes
            .map((n) => {
              if ('text' in n && typeof n.text === 'string') return n.text;
              if ('children' in n && Array.isArray(n.children)) return extractPlain(n.children);
              if (n.type === 'math') return latexToSpokenText(n.tex);
              return '';
            })
            .join('');
        const headerPreview = block.headers
          .map((h) => extractPlain(h).trim())
          .filter(Boolean)
          .slice(0, 4)
          .join(', ');
        const prevMeta = tracker.activeMeta;
        tracker.activeMeta = {
          blockId: `${key}-tbl`,
          blockKind: 'table',
          visualLabel: headerPreview || undefined,
        };
        try {
          renderedHeaders = block.headers.map((hdr, colIdx) => {
            tracker.lastEndedWithLetterOrHyphen = false;
            return renderInlineNodes(hdr, clozeMode, `${key}-h-${colIdx}`, callbacks);
          });
          renderedRows = block.rows.map((row, rIdx) =>
            row.map((cell, cIdx) => {
              tracker.lastEndedWithLetterOrHyphen = false;
              return renderInlineNodes(cell, clozeMode, `${key}-r-${rIdx}-c-${cIdx}`, callbacks);
            })
          );
          tracker.lastEndedWithLetterOrHyphen = false;
        } finally {
          tracker.activeMeta = prevMeta;
        }
      }
      return (
        <ResizableMarkdownTableBlock
          key={key}
          block={block}
          blockKey={key}
          isCompact={isCompact}
          clozeMode={clozeMode}
          callbacks={callbacks}
          renderedHeaders={renderedHeaders}
          renderedRows={renderedRows}
        />
      );
    }
  }
}

function collectInlineFootnotesFromBlocks(blocks: MarkdownBlock[]): InlineNode[][] {
  const out: InlineNode[][] = [];
  const walkInline = (nodes: InlineNode[]) => {
    for (const n of nodes) {
      if (n.type === 'inlineFootnote') {
        out.push(n.children);
      } else if ('children' in n && Array.isArray(n.children)) {
        walkInline(n.children);
      }
    }
  };
  const walkBlocks = (list: MarkdownBlock[]) => {
    for (const b of list) {
      if (b.type === 'heading' || b.type === 'paragraph') walkInline(b.children);
      else if (b.type === 'blockquote' || b.type === 'callout') walkBlocks(b.blocks);
      else if (b.type === 'list') {
        for (const it of b.items) {
          walkInline(it.children);
          if (it.subItems) {
            for (const sub of it.subItems) walkInline(sub.children);
          }
        }
      } else if (b.type === 'table') {
        for (const h of b.headers) walkInline(h);
        for (const r of b.rows) for (const c of r) walkInline(c);
      }
    }
  };
  walkBlocks(blocks);
  return out;
}

export const MarkdownRichText: React.FC<MarkdownRichTextProps> = React.memo(
  ({
    text,
    variant = 'default',
    clozeMode = 'none',
    className = '',
    'data-testid': testId,
    onWikilinkClick,
    onTagClick,
    onBookCitationClick,
    onToggleTaskLine,
    onResizeTable,
    wikilinkExists,
    resolveEmbedNote,
    bionicConfig,
    showFrontmatterProperties,
    wordPacerEnabled = false,
    pacerPageNumber = 1,
    pacerCursorStore,
    pacerChunkSize = 1,
    wordHighlightStyle = 'pill',
    sentenceTrack = true,
    isEinkMode = false,
    displayTheme,
    noteMediaList,
    noteFolderSegments,
    embedDepth = 0,
    embedVisited,
    onRelinkMissingMedia,
    onImportMediaPdfToLibrary,
    onPacerWordsChange,
    onPacerSelectWord,
    spotlightActive = false,
    highlightQuery,
    activeHighlightIndex,
  }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const [activeLightboxMedia, setActiveLightboxMedia] =
      useState<ActiveNoteMediaLightbox | null>(null);
    const [calloutExpandedOverrides, setCalloutExpandedOverrides] = useState<
      Record<string, boolean>
    >({});
    const calloutRangesRef = useRef<
      Array<{ key: string; startIdx: number; endIdx: number; expanded: boolean }>
    >([]);
    const lastAutoExpandedWordRef = useRef<number | null>(null);

    const handleToggleCallout = React.useCallback(
      (calloutKey: string, defaultExpanded: boolean) => {
        setCalloutExpandedOverrides((prev) => ({
          ...prev,
          [calloutKey]: !(prev[calloutKey] ?? defaultExpanded),
        }));
      },
      []
    );

    const parsedDoc = useMemo(
      () =>
        parseMarkdownDocument(text, {
          parseCloze: clozeMode !== 'none',
        }),
      [text, clozeMode]
    );

    const { frontmatter, blocks, footnotes } = parsedDoc;

    const footnoteIndexMap = useMemo(() => {
      const m = new Map<string, number>();
      footnotes.forEach((fn, i) => m.set(fn.id, i + 1));
      return m;
    }, [footnotes]);

    const inlineFootnotes = useMemo(
      () => collectInlineFootnotesFromBlocks(blocks),
      [blocks]
    );

    // Collect rendered word tokens synchronously for Follow & Listen synchronization
    const wordTracker = useMemo(
      () => ({
        enabled: wordPacerEnabled,
        pageNumber: pacerPageNumber,
        words: [] as PacerWordTokenLike[],
        onSelectWord: onPacerSelectWord,
        lastEndedWithLetterOrHyphen: false,
      }),
      [wordPacerEnabled, pacerPageNumber, onPacerSelectWord]
    );
    // Reset array cleanly before each render pass
    wordTracker.words = [];
    wordTracker.lastEndedWithLetterOrHyphen = false;

    const trimmedHighlightQuery = (highlightQuery ?? '').trim();
    const searchTracker = useMemo(
      () => ({
        query: trimmedHighlightQuery,
        activeIndex: Math.max(0, activeHighlightIndex ?? 0),
        count: 0,
      }),
      [trimmedHighlightQuery, activeHighlightIndex]
    );
    searchTracker.count = 0;

    const calloutTracker = useMemo(
      () => ({
        expandedOverrides: calloutExpandedOverrides,
        ranges: [] as Array<{
          key: string;
          startIdx: number;
          endIdx: number;
          expanded: boolean;
        }>,
        onToggle: handleToggleCallout,
      }),
      [calloutExpandedOverrides, handleToggleCallout]
    );
    calloutTracker.ranges = [];

    const callbacks = useMemo<MarkdownInlineCallbacks>(
      () => ({
        onWikilinkClick,
        onTagClick,
        onBookCitationClick,
        onToggleTaskLine,
        onResizeTable,
        wikilinkExists,
        resolveEmbedNote,
        bionicConfig,
        wordTracker,
        footnoteIndexMap,
        inlineFootnotes,
        embedDepth,
        embedVisited,
        noteMediaList,
        noteFolderSegments,
        compactMedia: variant === 'note' || variant === 'compact',
        onOpenMediaLightbox: setActiveLightboxMedia,
        onRelinkMissingMedia,
        onImportMediaPdfToLibrary,
        searchTracker: trimmedHighlightQuery ? searchTracker : undefined,
        calloutTracker,
      }),
      [
        onWikilinkClick,
        onTagClick,
        onBookCitationClick,
        onToggleTaskLine,
        onResizeTable,
        wikilinkExists,
        resolveEmbedNote,
        bionicConfig,
        wordTracker,
        footnoteIndexMap,
        inlineFootnotes,
        embedDepth,
        embedVisited,
        noteMediaList,
        noteFolderSegments,
        variant,
        onRelinkMissingMedia,
        onImportMediaPdfToLibrary,
        trimmedHighlightQuery,
        searchTracker,
        calloutTracker,
      ]
    );

    const showProps =
      Boolean(frontmatter && frontmatter.properties.length > 0) &&
      (showFrontmatterProperties ?? variant === 'default');

    const singleParagraphPrompt =
      variant === 'prompt' && blocks.length === 1 && blocks[0].type === 'paragraph';

    const renderedFootnotes = [
      ...footnotes.map((fn, i) => ({
        key: `fn-${fn.id}-${i}`,
        domId: `vade-fn-${fn.id}`,
        label: String(i + 1),
        blocks: fn.blocks,
        inlineChildren: null as InlineNode[] | null,
      })),
      ...inlineFootnotes.map((children, i) => ({
        key: `ifn-${i}`,
        domId: `vade-fn-inline-${i + 1}`,
        label: String(footnotes.length + i + 1),
        blocks: [] as MarkdownBlock[],
        inlineChildren: children,
      })),
    ];

    // Evaluate block & footnote JSX BEFORE hashing wordTracker.words so TTS/Follow always
    // receives the complete document token list in exact top-to-bottom reading order
    // (including non-collapsible and collapsed callout titles & bodies).
    const renderedBlocks = blocks.map((blk, idx) =>
      renderBlock(blk, idx, variant, clozeMode, singleParagraphPrompt, callbacks, 'root')
    );

    const renderedFootnoteNodes =
      renderedFootnotes.length > 0 && variant !== 'compact' && variant !== 'note'
        ? renderedFootnotes.map((fn) => (
            <li
              key={fn.key}
              id={fn.domId}
              className="flex items-start gap-2 leading-relaxed"
            >
              <span className="font-mono-num font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white shrink-0">
                [{fn.label}]
              </span>
              <div className="min-w-0 flex-1 space-y-1">
                {fn.inlineChildren
                  ? renderInlineNodes(fn.inlineChildren, clozeMode, fn.key, callbacks)
                  : fn.blocks.map((b, bi) =>
                      renderBlock(b, bi, 'compact', clozeMode, false, callbacks, fn.key)
                    )}
              </div>
            </li>
          ))
        : null;

    calloutRangesRef.current = calloutTracker.ranges;

    const pacerWordsRef = useRef<PacerWordTokenLike[]>([]);
    const lastEmittedSigRef = useRef<string>('');
    const renderedWords = wordTracker.words;
    pacerWordsRef.current = renderedWords;

    const wordsSignature = (() => {
      if (!wordPacerEnabled) return '';
      let h = 2166136261;
      for (let i = 0; i < renderedWords.length; i++) {
        const w = renderedWords[i];
        const t = w.text;
        for (let j = 0; j < t.length; j++) {
          h ^= t.charCodeAt(j);
          h = Math.imul(h, 16777619);
        }
        h ^= w.isBodyContent === false ? 0 : 1;
        h = Math.imul(h, 16777619);
        if (w.blockKind) {
          for (let j = 0; j < w.blockKind.length; j++) {
            h ^= w.blockKind.charCodeAt(j);
            h = Math.imul(h, 16777619);
          }
        }
        if (w.blockId) {
          for (let j = 0; j < w.blockId.length; j++) {
            h ^= w.blockId.charCodeAt(j);
            h = Math.imul(h, 16777619);
          }
        }
      }
      return `${renderedWords.length}:${h >>> 0}`;
    })();

    useEffect(() => {
      if (!onPacerWordsChange) return;
      if (!wordPacerEnabled) {
        if (lastEmittedSigRef.current !== '') {
          lastEmittedSigRef.current = '';
          onPacerWordsChange([]);
        }
        return;
      }
      if (wordsSignature !== lastEmittedSigRef.current) {
        lastEmittedSigRef.current = wordsSignature;
        onPacerWordsChange(pacerWordsRef.current);
      }
    }, [wordPacerEnabled, wordsSignature, onPacerWordsChange]);

    const resolvedPaperMode: ReaderPaperMode =
      displayTheme === 'eink'
        ? 'eink'
        : displayTheme === 'eink-dark'
        ? 'eink-dark'
        : displayTheme === 'dark'
        ? 'night'
        : isEinkMode
        ? 'eink'
        : 'paper';

    const glidingHighlightRef = useRef<ReturnType<typeof createGlidingHighlightController> | null>(
      null
    );

    useEffect(() => {
      return () => {
        glidingHighlightRef.current?.destroy();
        glidingHighlightRef.current = null;
      };
    }, []);

    // Zero-rerender imperative DOM Word Tracking + Gliding Track sync subscribed to pacerCursorStore
    useEffect(() => {
      const root = containerRef.current;
      if (!root) return;
      if (!glidingHighlightRef.current) {
        glidingHighlightRef.current = createGlidingHighlightController();
      }

      const clearAll = () => {
        root.querySelectorAll('[data-pacer-active="true"]').forEach((el) => {
          el.removeAttribute('data-pacer-active');
        });
        root.querySelectorAll('[data-speech-spotlight-focus="true"]').forEach((el) => {
          el.removeAttribute('data-speech-spotlight-focus');
        });
        glidingHighlightRef.current?.clear();
      };

      if (!wordPacerEnabled || !pacerCursorStore) {
        clearAll();
        lastAutoExpandedWordRef.current = null;
        return;
      }

      let lastFocusNonce = -1;

      const syncHighlight = (allowScroll = true) => {
        root.querySelectorAll('[data-pacer-active="true"]').forEach((el) => {
          el.removeAttribute('data-pacer-active');
        });
        root.querySelectorAll('[data-speech-spotlight-focus="true"]').forEach((el) => {
          el.removeAttribute('data-speech-spotlight-focus');
        });

        const snap = pacerCursorStore.getSnapshot();
        if (snap.activePage !== pacerPageNumber || snap.wordIndex === null) {
          glidingHighlightRef.current?.clear();
          lastAutoExpandedWordRef.current = null;
          return;
        }

        // Auto-expand collapsed callouts when Follow/TTS steps into their body
        if (lastAutoExpandedWordRef.current !== snap.wordIndex) {
          lastAutoExpandedWordRef.current = snap.wordIndex;
          const hitCollapsed = calloutRangesRef.current.filter(
            (r) => !r.expanded && snap.wordIndex! >= r.startIdx && snap.wordIndex! < r.endIdx
          );
          if (hitCollapsed.length > 0) {
            setCalloutExpandedOverrides((prev) => {
              const next = { ...prev };
              for (const r of hitCollapsed) next[r.key] = true;
              return next;
            });
          }
        }

        const activeIndices = resolveReadableWordRange(
          pacerWordsRef.current,
          snap.wordIndex,
          pacerChunkSize
        );
        const activeElements: HTMLElement[] = [];
        for (const wIdx of activeIndices) {
          const matches = root.querySelectorAll(`[data-pacer-word-idx="${wIdx}"]`);
          for (let mIdx = 0; mIdx < matches.length; mIdx++) {
            const el = matches[mIdx];
            el.setAttribute('data-pacer-active', 'true');
            if (el instanceof HTMLElement) {
              activeElements.push(el);
            }
          }
        }

        const sentenceElements: HTMLElement[] = [];
        if (sentenceTrack && activeElements.length > 0) {
          const sentenceIndices = resolveSentenceWordRange(
            pacerWordsRef.current,
            snap.wordIndex
          );
          for (const wIdx of sentenceIndices) {
            const matches = root.querySelectorAll(`[data-pacer-word-idx="${wIdx}"]`);
            for (let mIdx = 0; mIdx < matches.length; mIdx++) {
              const el = matches[mIdx];
              if (el instanceof HTMLElement) {
                sentenceElements.push(el);
              }
            }
          }
        }

        glidingHighlightRef.current?.sync({
          hostEl: root,
          activeElements,
          sentenceElements,
          paperMode: resolvedPaperMode,
          highlightStyle: wordHighlightStyle,
          sentenceTrack,
        });

        const activeTargetEl: HTMLElement | null = activeElements[0] ?? null;
        if (spotlightActive && activeTargetEl) {
          let blockChild: HTMLElement | null = activeTargetEl;
          while (blockChild && blockChild.parentElement !== root) {
            blockChild = blockChild.parentElement;
          }
          if (blockChild) {
            blockChild.setAttribute('data-speech-spotlight-focus', 'true');
          }
        }
        const isHiddenAncestor =
          activeTargetEl !== null && activeTargetEl.closest('.hidden') !== null;
        const shouldScroll =
          allowScroll &&
          !isHiddenAncestor &&
          (snap.focusNonce !== lastFocusNonce ||
            (activeTargetEl !== null &&
              (activeTargetEl.getBoundingClientRect().top < 84 ||
                activeTargetEl.getBoundingClientRect().bottom >
                  (window.innerHeight || 800) - 132)));
        lastFocusNonce = snap.focusNonce;
        if (shouldScroll && activeTargetEl) {
          activeTargetEl.scrollIntoView({
            block: 'center',
            behavior: isEinkMode && isStrictEinkActiveInDom() ? 'auto' : 'smooth',
          });
        }
      };

      const handleCursorTick = () => syncHighlight(true);
      handleCursorTick();
      const unsub = pacerCursorStore.subscribe(handleCursorTick);

      let ro: ResizeObserver | null = null;
      if (typeof ResizeObserver !== 'undefined') {
        ro = new ResizeObserver(() => syncHighlight(false));
        ro.observe(root);
      }

      return () => {
        unsub();
        ro?.disconnect();
      };
    }, [
      wordPacerEnabled,
      pacerCursorStore,
      pacerPageNumber,
      pacerChunkSize,
      wordHighlightStyle,
      sentenceTrack,
      resolvedPaperMode,
      spotlightActive,
      isEinkMode,
      wordsSignature,
      calloutExpandedOverrides,
    ]);

    if (blocks.length === 0 && !showProps && footnotes.length === 0) return null;

    const spacingClass =
      variant === 'compact'
        ? 'space-y-1.5 text-xs sm:text-sm'
        : variant === 'note'
          ? 'space-y-2 text-xs leading-relaxed'
          : variant === 'prompt'
            ? 'space-y-2.5 text-[15px] sm:text-base'
            : 'space-y-2.5 text-[15px] leading-relaxed';

    return (
      <div
        ref={containerRef}
        data-testid={testId}
        data-paper-mode={resolvedPaperMode}
        data-pacer-highlight-style={wordHighlightStyle}
        data-md-spotlight="true"
        data-speech-spotlight={spotlightActive && wordPacerEnabled ? 'true' : undefined}
        className={`relative min-w-0 ${spacingClass} ${className}`.trim()}
      >
        {showProps && frontmatter && (
          <ObsidianFrontmatterCard frontmatter={frontmatter} onTagClick={onTagClick} />
        )}

        {renderedBlocks}

        {renderedFootnoteNodes && (
          <section
            aria-label="Footnotes"
            data-testid="obsidian-footnotes-section"
            className="mt-4 pt-3 border-t border-slate-200/85 dark:border-[#242D37] eink:border-black eink-dark:border-white/50 space-y-1.5 text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200"
          >
            <ol className="space-y-1.5 list-none pl-0">{renderedFootnoteNodes}</ol>
          </section>
        )}

        {activeLightboxMedia && (
          <NoteMediaLightbox
            media={activeLightboxMedia}
            displayTheme={displayTheme}
            onImportToLibrary={onImportMediaPdfToLibrary}
            onClose={() => setActiveLightboxMedia(null)}
          />
        )}
      </div>
    );
  }
);

MarkdownRichText.displayName = 'MarkdownRichText';
