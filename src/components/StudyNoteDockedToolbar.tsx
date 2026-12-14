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
  LayoutTemplate,
  Link2,
  List,
  ListChecks,
  ListOrdered,
  MessageSquareQuote,
  Minus,
  Palette,
  Paperclip,
  Quote,
  Redo2,
  Sigma,
  Sparkles,
  Strikethrough,
  Table2,
  Undo2,
} from 'lucide-react';
import type { ActiveMarkdownFormatState, MarkdownEditKind } from '../lib/markdownEditActions';
import { CALLOUT_PRESETS, type CalloutPreset } from '../lib/studyNoteTemplates';
import { CALLOUT_VISUAL_PRESETS } from '../lib/noteAppearance';

interface StudyNoteDockedToolbarProps {
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onFormat: (kind: MarkdownEditKind) => void;
  activeFormats?: Partial<ActiveMarkdownFormatState>;
  onInsertCalloutPreset?: (preset: CalloutPreset) => void;
  onOpenCalloutPicker?: () => void;
  onOpenTableBuilder?: () => void;
  onOpenTemplates?: () => void;
  onOpenAppearance?: () => void;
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
  activeFormats,
  onInsertCalloutPreset,
  onOpenCalloutPicker,
  onOpenTableBuilder,
  onOpenTemplates,
  onOpenAppearance,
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

  const iconBtnCls = (active = false) =>
    `relative min-h-[36px] min-w-[36px] px-2 inline-flex items-center justify-center rounded-lg border transition-colors disabled:opacity-35 disabled:pointer-events-none shrink-0 touch-manipulation before:content-[""] before:absolute before:-inset-y-1 before:inset-x-0 active:scale-[0.96] ${
      active
        ? 'border-[var(--vade-accent-border)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black font-semibold'
        : 'border-transparent text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-white/[0.08] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900'
    }`;

  const labelBtnCls = (active = false) =>
    `vade-btn-secondary !min-h-[36px] !px-3 !py-1.5 text-xs ${
      active
        ? '!border-[var(--vade-accent-border)] !bg-[var(--vade-accent-soft)] !text-[var(--vade-accent-text)]'
        : ''
    }`;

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
            className={iconBtnCls(false)}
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
            className={iconBtnCls(false)}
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
            aria-pressed={Boolean(activeFormats?.h1)}
            title="Heading 1"
            className={iconBtnCls(Boolean(activeFormats?.h1))}
          >
            <Heading1 className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
          <button
            type="button"
            data-testid="study-note-md-h2"
            onMouseDown={preventBlur}
            onClick={() => onFormat('h2')}
            aria-label="Heading 2"
            aria-pressed={Boolean(activeFormats?.h2)}
            title="Heading 2"
            className={iconBtnCls(Boolean(activeFormats?.h2))}
          >
            <Heading2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
          <button
            type="button"
            data-testid="study-note-md-h3"
            onMouseDown={preventBlur}
            onClick={() => onFormat('h3')}
            aria-label="Heading 3"
            aria-pressed={Boolean(activeFormats?.h3)}
            title="Heading 3"
            className={iconBtnCls(Boolean(activeFormats?.h3))}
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
            aria-pressed={Boolean(activeFormats?.bold)}
            title="Bold (**text**)"
            className={iconBtnCls(Boolean(activeFormats?.bold))}
          >
            <Bold className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
          <button
            type="button"
            data-testid="study-note-md-italic"
            onMouseDown={preventBlur}
            onClick={() => onFormat('italic')}
            aria-label="Italic"
            aria-pressed={Boolean(activeFormats?.italic)}
            title="Italic (*text*)"
            className={iconBtnCls(Boolean(activeFormats?.italic))}
          >
            <Italic className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
          <button
            type="button"
            data-testid="study-note-md-strike"
            onMouseDown={preventBlur}
            onClick={() => onFormat('strike')}
            aria-label="Strikethrough"
            aria-pressed={Boolean(activeFormats?.strike)}
            title="Strikethrough (~~text~~)"
            className={iconBtnCls(Boolean(activeFormats?.strike))}
          >
            <Strikethrough className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
          <button
            type="button"
            data-testid="study-note-md-highlight"
            onMouseDown={preventBlur}
            onClick={() => onFormat('highlight')}
            aria-label="Highlight text"
            aria-pressed={Boolean(activeFormats?.highlight)}
            title="Highlight (==text==)"
            className={iconBtnCls(Boolean(activeFormats?.highlight))}
          >
            <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
          <button
            type="button"
            data-testid="study-note-md-code"
            onMouseDown={preventBlur}
            onClick={() => onFormat('code')}
            aria-label="Code formatting"
            aria-pressed={Boolean(activeFormats?.code)}
            title="Inline or block code"
            className={iconBtnCls(Boolean(activeFormats?.code))}
          >
            <Code2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
          <button
            type="button"
            data-testid="study-note-md-math"
            onMouseDown={preventBlur}
            onClick={() => onFormat('math')}
            aria-label="Insert MathJax equation"
            aria-pressed={Boolean(activeFormats?.math)}
            title="MathJax formula ($...$ / $$...$$)"
            className={iconBtnCls(Boolean(activeFormats?.math))}
          >
            <Sigma className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
          <button
            type="button"
            data-testid="study-note-md-blockquote"
            onMouseDown={preventBlur}
            onClick={() => onFormat('blockquote')}
            aria-label="Blockquote"
            aria-pressed={Boolean(activeFormats?.blockquote)}
            title="Blockquote (>)"
            className={iconBtnCls(Boolean(activeFormats?.blockquote))}
          >
            <Quote className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>

          <div ref={calloutMenuRef} className="relative inline-flex items-center shrink-0">
            <button
              type="button"
              data-testid="study-note-md-callout"
              onMouseDown={preventBlur}
              onClick={() => {
                if (onOpenCalloutPicker) onOpenCalloutPicker();
                else onFormat('callout');
              }}
              aria-label="Color-coded callout picker"
              aria-pressed={Boolean(activeFormats?.callout)}
              title="Color-Coded Callout Picker"
              className={iconBtnCls(Boolean(activeFormats?.callout))}
            >
              <MessageSquareQuote className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
            {onInsertCalloutPreset && (
              <button
                type="button"
                data-testid="study-note-callout-preset-trigger"
                onMouseDown={preventBlur}
                onClick={() => setCalloutMenuOpen((v) => !v)}
                aria-label="Choose quick callout preset"
                aria-expanded={calloutMenuOpen}
                aria-haspopup="menu"
                title="Quick Callout Presets"
                className="relative min-h-[36px] w-6 inline-flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-white/[0.08] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 shrink-0 -ml-1 before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0"
              >
                <ChevronDown className="w-3 h-3 shrink-0" aria-hidden="true" />
              </button>
            )}
          </div>

          <button
            type="button"
            data-testid="study-note-md-hr"
            onMouseDown={preventBlur}
            onClick={() => onFormat('hr')}
            aria-label="Insert horizontal divider"
            title="Divider (---)"
            className={iconBtnCls(false)}
          >
            <Minus className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>

          {divider}

          {/* Lists, Checklists & Indentation */}
          <button
            type="button"
            data-testid="study-note-md-list"
            onMouseDown={preventBlur}
            onClick={() => onFormat('list')}
            aria-label="Insert bullet list"
            aria-pressed={Boolean(activeFormats?.list)}
            title="Bullet list (- )"
            className={iconBtnCls(Boolean(activeFormats?.list))}
          >
            <List className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
          <button
            type="button"
            data-testid="study-note-md-numbered"
            onMouseDown={preventBlur}
            onClick={() => onFormat('numbered_list')}
            aria-label="Insert numbered list"
            aria-pressed={Boolean(activeFormats?.numbered_list)}
            title="Numbered list (1. )"
            className={iconBtnCls(Boolean(activeFormats?.numbered_list))}
          >
            <ListOrdered className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
          <button
            type="button"
            data-testid="study-note-md-checklist"
            onMouseDown={preventBlur}
            onClick={() => onFormat('checklist')}
            aria-label="Insert checklist item"
            aria-pressed={Boolean(activeFormats?.checklist)}
            title="Checklist (- [ ])"
            className={iconBtnCls(Boolean(activeFormats?.checklist))}
          >
            <ListChecks className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
          <button
            type="button"
            data-testid="study-note-md-outdent"
            onMouseDown={preventBlur}
            onClick={() => onFormat('outdent')}
            aria-label="Decrease indentation"
            title="Outdent line"
            className={iconBtnCls(false)}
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
            className={iconBtnCls(false)}
          >
            <IndentIncrease className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>

          {divider}

          {/* Vade Table Builder, Knowledge Graph, Templates & Styling */}
          <button
            type="button"
            data-testid="study-note-md-table"
            onMouseDown={preventBlur}
            onClick={() => {
              if (onOpenTableBuilder) onOpenTableBuilder();
              else onFormat('table');
            }}
            aria-label="Interactive table builder"
            aria-pressed={Boolean(activeFormats?.table)}
            className={labelBtnCls(Boolean(activeFormats?.table))}
          >
            <Table2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Table</span>
          </button>

          {onOpenTemplates && (
            <button
              type="button"
              data-testid="study-note-md-templates"
              onMouseDown={preventBlur}
              onClick={onOpenTemplates}
              aria-label="Insert clinical template"
              className={labelBtnCls(false)}
            >
              <LayoutTemplate className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Templates</span>
            </button>
          )}

          {onOpenAppearance && (
            <button
              type="button"
              data-testid="study-note-md-appearance"
              onMouseDown={preventBlur}
              onClick={onOpenAppearance}
              aria-label="Typography, spacing, and card style"
              className={labelBtnCls(false)}
            >
              <Palette className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Style</span>
            </button>
          )}

          <button
            type="button"
            data-testid="study-note-md-wikilink"
            onMouseDown={preventBlur}
            onClick={onInsertWikilink}
            aria-label="Insert note wikilink"
            className={labelBtnCls(false)}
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
            className={labelBtnCls(false)}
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
            className={labelBtnCls(false)}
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
              className={labelBtnCls(false)}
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
                ? 'absolute right-2.5 bottom-full mb-1.5 lg:bottom-auto lg:top-full lg:mt-1.5 lg:mb-0 z-50 w-[min(15.5rem,calc(100vw-1.5rem))]'
                : 'absolute right-2.5 top-full mt-1.5 z-50 w-[min(15.5rem,calc(100vw-2rem))]'
            } rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-xl py-1 overflow-hidden`}
          >
            {onOpenCalloutPicker && (
              <button
                type="button"
                role="menuitem"
                data-testid="callout-preset-custom-builder"
                onMouseDown={preventBlur}
                onClick={() => {
                  setCalloutMenuOpen(false);
                  onOpenCalloutPicker();
                }}
                className="w-full min-h-[38px] px-3 py-1.5 flex items-center justify-between gap-2 text-left text-xs font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white border-b border-[var(--vade-border-subtle)] hover:bg-[var(--vade-surface-hover)] transition-colors"
              >
                <span className="inline-flex items-center gap-1.5">
                  <MessageSquareQuote className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Custom Callout Picker…</span>
                </span>
              </button>
            )}
            {CALLOUT_PRESETS.map((preset) => {
              const visual = CALLOUT_VISUAL_PRESETS.find((v) => v.id === preset.id);
              return (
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
                  <span className="inline-flex items-center gap-2 min-w-0">
                    {visual && (
                      <span
                        className={`w-2.5 h-2.5 rounded-full shrink-0 border border-black/15 eink:bg-black eink-dark:bg-white ${visual.swatchClass}`}
                        aria-hidden="true"
                      />
                    )}
                    <span className="truncate">{preset.label}</span>
                  </span>
                  <span className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 shrink-0">
                    [!{preset.id}]
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
