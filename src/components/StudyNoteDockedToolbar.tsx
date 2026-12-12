import React, { useEffect, useRef, useState } from 'react';
import {
  Bold,
  BookOpen,
  ChevronDown,
  Code2,
  Heading1,
  Heading2,
  Heading3,
  Highlighter,
  IndentDecrease,
  IndentIncrease,
  Italic,
  Link2,
  List,
  ListChecks,
  MessageSquareQuote,
  Minus,
  Paperclip,
  Quote,
  Redo2,
  Sigma,
  Sparkles,
  Strikethrough,
  Table2,
  Undo2,
} from 'lucide-react';
import type { MarkdownEditKind } from '../lib/markdownEditActions';
import { CALLOUT_PRESETS, type CalloutPreset } from '../lib/studyNoteTemplates';

interface StudyNoteDockedToolbarProps {
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onFormat: (kind: MarkdownEditKind) => void;
  onInsertCalloutPreset?: (preset: CalloutPreset) => void;
  onInsertWikilink: () => void;
  onInsertBookCitation: () => void;
  onInsertHighlight: () => void;
  onInsertMedia?: () => void;
  isKeyboardOpen?: boolean;
  bottomInset?: number;
  dockedOnMobile?: boolean;
}

export const StudyNoteDockedToolbar: React.FC<StudyNoteDockedToolbarProps> = ({
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onFormat,
  onInsertCalloutPreset,
  onInsertWikilink,
  onInsertBookCitation,
  onInsertHighlight,
  onInsertMedia,
  isKeyboardOpen = false,
  bottomInset = 0,
  dockedOnMobile = true,
}) => {
  const [calloutMenuOpen, setCalloutMenuOpen] = useState(false);
  const calloutMenuRef = useRef<HTMLDivElement>(null);
  const calloutDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!calloutMenuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (
        calloutMenuRef.current &&
        target &&
        !calloutMenuRef.current.contains(target) &&
        !calloutDropdownRef.current?.contains(target)
      ) {
        setCalloutMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCalloutMenuOpen(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [calloutMenuOpen]);

  const preventBlur = (e: React.MouseEvent | React.PointerEvent) => {
    // Keeps soft keyboard open and preserves textarea cursor selection while tapping toolbar tools
    e.preventDefault();
  };

  const iconBtnCls =
    'relative min-h-[36px] min-w-[36px] px-2 inline-flex items-center justify-center rounded-lg text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-white/[0.08] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 active:scale-[0.96] transition-colors disabled:opacity-35 disabled:pointer-events-none shrink-0 touch-manipulation before:content-[""] before:absolute before:-inset-y-1 before:inset-x-0';

  const labelBtnCls =
    'vade-btn-secondary !min-h-[36px] !px-3 !py-1.5 text-xs';

  const divider = (
    <span
      aria-hidden="true"
      className="h-4 w-px bg-slate-200 dark:bg-[#26303B] eink:bg-black/40 eink-dark:bg-white/40 mx-1 shrink-0"
    />
  );

  const mobileBottomStyle =
    dockedOnMobile && bottomInset > 0
      ? ({ bottom: `${bottomInset}px` } as React.CSSProperties)
      : undefined;

  return (
    <div
      role="toolbar"
      aria-label="Markdown formatting toolbar"
      data-testid="study-note-format-toolbar"
      style={mobileBottomStyle}
      className={
        dockedOnMobile
          ? `fixed left-0 right-0 bottom-0 z-40 lg:static lg:z-auto border-t border-[var(--vade-border)] eink:border-t-[1.5px] eink:border-black eink-dark:border-t-[1.5px] eink-dark:border-white lg:border lg:rounded-xl bg-white/98 dark:bg-[#11161C]/98 eink:bg-white eink-dark:bg-black backdrop-blur-md ${
              isKeyboardOpen ? 'pb-1' : 'pb-safe lg:pb-0'
            }`
          : 'border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white rounded-xl bg-white dark:bg-[#11161C] eink:bg-white eink-dark:bg-black'
      }
    >
      <div className="relative">
        {dockedOnMobile && (
          <div
            aria-hidden="true"
            className="pointer-events-none lg:hidden eink:hidden eink-dark:hidden absolute right-0 top-0 bottom-0 w-7 z-10 bg-gradient-to-l from-white/95 dark:from-[#11161C]/95 to-transparent"
          />
        )}
        <div className="flex flex-nowrap lg:flex-wrap items-center gap-1 px-2.5 pr-6 lg:pr-2.5 py-1.5 overflow-x-auto lg:overflow-visible overscroll-x-contain vade-no-scrollbar">
        {/* Undo / Redo */}
        <button
          type="button"
          data-testid="study-note-md-undo"
          disabled={!canUndo}
          onMouseDown={preventBlur}
          onClick={onUndo}
          aria-label="Undo edit"
          title="Undo (Ctrl+Z)"
          className={iconBtnCls}
        >
          <Undo2 className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
        <button
          type="button"
          data-testid="study-note-md-redo"
          disabled={!canRedo}
          onMouseDown={preventBlur}
          onClick={onRedo}
          aria-label="Redo edit"
          title="Redo (Ctrl+Shift+Z)"
          className={iconBtnCls}
        >
          <Redo2 className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>

        {divider}

        {/* Headings H1 / H2 / H3 */}
        <button
          type="button"
          data-testid="study-note-md-h1"
          onMouseDown={preventBlur}
          onClick={() => onFormat('h1')}
          aria-label="Heading 1"
          title="Heading 1"
          className={iconBtnCls}
        >
          <Heading1 className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
        <button
          type="button"
          data-testid="study-note-md-h2"
          onMouseDown={preventBlur}
          onClick={() => onFormat('h2')}
          aria-label="Heading 2"
          title="Heading 2"
          className={iconBtnCls}
        >
          <Heading2 className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
        <button
          type="button"
          data-testid="study-note-md-h3"
          onMouseDown={preventBlur}
          onClick={() => onFormat('h3')}
          aria-label="Heading 3"
          title="Heading 3"
          className={iconBtnCls}
        >
          <Heading3 className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>

        {divider}

        {/* Inline Emphasis & Syntax */}
        <button
          type="button"
          data-testid="study-note-md-bold"
          onMouseDown={preventBlur}
          onClick={() => onFormat('bold')}
          aria-label="Bold"
          title="Bold (**text**)"
          className={iconBtnCls}
        >
          <Bold className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
        <button
          type="button"
          data-testid="study-note-md-italic"
          onMouseDown={preventBlur}
          onClick={() => onFormat('italic')}
          aria-label="Italic"
          title="Italic (*text*)"
          className={iconBtnCls}
        >
          <Italic className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
        <button
          type="button"
          data-testid="study-note-md-strike"
          onMouseDown={preventBlur}
          onClick={() => onFormat('strike')}
          aria-label="Strikethrough"
          title="Strikethrough (~~text~~)"
          className={iconBtnCls}
        >
          <Strikethrough className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
        <button
          type="button"
          data-testid="study-note-md-code"
          onMouseDown={preventBlur}
          onClick={() => onFormat('code')}
          aria-label="Code formatting"
          title="Inline or block code"
          className={iconBtnCls}
        >
          <Code2 className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
        <button
          type="button"
          data-testid="study-note-md-math"
          onMouseDown={preventBlur}
          onClick={() => onFormat('math')}
          aria-label="Insert MathJax equation"
          title="MathJax formula ($...$ / $$...$$)"
          className={iconBtnCls}
        >
          <Sigma className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
        <button
          type="button"
          data-testid="study-note-md-blockquote"
          onMouseDown={preventBlur}
          onClick={() => onFormat('blockquote')}
          aria-label="Blockquote"
          title="Blockquote (>)"
          className={iconBtnCls}
        >
          <Quote className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
        <div ref={calloutMenuRef} className="relative inline-flex items-center shrink-0">
          <button
            type="button"
            data-testid="study-note-md-callout"
            onMouseDown={preventBlur}
            onClick={() => onFormat('callout')}
            aria-label="Obsidian Callout"
            title="Obsidian Callout (> [!note])"
            className={iconBtnCls}
          >
            <MessageSquareQuote className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
          {onInsertCalloutPreset && (
            <button
              type="button"
              data-testid="study-note-callout-preset-trigger"
              onMouseDown={preventBlur}
              onClick={() => setCalloutMenuOpen((v) => !v)}
              aria-label="Choose callout preset"
              aria-expanded={calloutMenuOpen}
              aria-haspopup="menu"
              title="Callout styles"
              className="relative min-h-[36px] w-6 inline-flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-white/[0.08] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 shrink-0 -ml-1 before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0"
            >
              <ChevronDown className="w-3 h-3 shrink-0" aria-hidden="true" />
            </button>
          )}
        </div>
        <button
          type="button"
          data-testid="study-note-md-highlight"
          onMouseDown={preventBlur}
          onClick={() => onFormat('highlight')}
          aria-label="Highlight text"
          title="Highlight (==text==)"
          className={iconBtnCls}
        >
          <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
        <button
          type="button"
          data-testid="study-note-md-hr"
          onMouseDown={preventBlur}
          onClick={() => onFormat('hr')}
          aria-label="Insert horizontal divider"
          title="Divider (---)"
          className={iconBtnCls}
        >
          <Minus className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>

        {divider}

        {/* Lists, Checklists & Indentation */}
        <button
          type="button"
          data-testid="study-note-md-checklist"
          onMouseDown={preventBlur}
          onClick={() => onFormat('checklist')}
          aria-label="Insert checklist item"
          title="Checklist (- [ ])"
          className={iconBtnCls}
        >
          <ListChecks className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
        <button
          type="button"
          data-testid="study-note-md-list"
          onMouseDown={preventBlur}
          onClick={() => onFormat('list')}
          aria-label="Insert bullet list"
          title="Bullet list (- )"
          className={iconBtnCls}
        >
          <List className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
        <button
          type="button"
          data-testid="study-note-md-outdent"
          onMouseDown={preventBlur}
          onClick={() => onFormat('outdent')}
          aria-label="Decrease indentation"
          title="Outdent line"
          className={iconBtnCls}
        >
          <IndentDecrease className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
        <button
          type="button"
          data-testid="study-note-md-indent"
          onMouseDown={preventBlur}
          onClick={() => onFormat('indent')}
          aria-label="Increase indentation"
          title="Indent line"
          className={iconBtnCls}
        >
          <IndentIncrease className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>

        {divider}

        {/* Vade Knowledge Graph & Study Inserts */}
        <button
          type="button"
          data-testid="study-note-md-table"
          onMouseDown={preventBlur}
          onClick={() => onFormat('table')}
          aria-label="Insert Markdown table"
          className={labelBtnCls}
        >
          <Table2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Table</span>
        </button>
        <button
          type="button"
          data-testid="study-note-md-wikilink"
          onMouseDown={preventBlur}
          onClick={onInsertWikilink}
          aria-label="Insert note wikilink"
          className={labelBtnCls}
        >
          <Link2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>[[Link]]</span>
        </button>
        <button
          type="button"
          data-testid="study-note-md-cite-book"
          onMouseDown={preventBlur}
          onClick={onInsertBookCitation}
          aria-label="Cite a textbook page"
          className={labelBtnCls}
        >
          <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Cite Book</span>
        </button>
        <button
          type="button"
          data-testid="study-note-md-pull-highlight"
          onMouseDown={preventBlur}
          onClick={onInsertHighlight}
          aria-label="Insert highlight from textbook"
          className={labelBtnCls}
        >
          <Highlighter className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Highlight</span>
        </button>
        {onInsertMedia && (
          <button
            type="button"
            data-testid="study-note-md-media"
            onMouseDown={preventBlur}
            onClick={onInsertMedia}
            aria-label="Attach image, audio, video, or PDF"
            className={labelBtnCls}
          >
            <Paperclip className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Media</span>
          </button>
        )}
        </div>

        {onInsertCalloutPreset && calloutMenuOpen && (
          <div
            ref={calloutDropdownRef}
            role="menu"
            aria-label="Callout presets"
            data-testid="study-note-callout-preset-menu"
            className={`${
              dockedOnMobile
                ? 'absolute right-2.5 bottom-full mb-1.5 lg:bottom-auto lg:top-full lg:mt-1.5 lg:mb-0 z-50 w-[min(14rem,calc(100vw-1.5rem))]'
                : 'absolute right-2.5 top-full mt-1.5 z-50 w-[min(14rem,calc(100vw-2rem))]'
            } rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-xl py-1 overflow-hidden`}
          >
            {CALLOUT_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                role="menuitem"
                data-testid={`callout-preset-${preset.id}`}
                onMouseDown={preventBlur}
                onClick={() => {
                  setCalloutMenuOpen(false);
                  onInsertCalloutPreset(preset);
                }}
                className="w-full min-h-[38px] px-3 py-1.5 flex items-center justify-between gap-2 text-left text-xs font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 transition-colors"
              >
                <span className="truncate">{preset.label}</span>
                <span className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 shrink-0">
                  [!{preset.id}]
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
