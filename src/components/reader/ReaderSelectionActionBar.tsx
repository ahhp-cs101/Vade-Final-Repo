import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  AudioLines,
  Check,
  ChevronLeft,
  Copy,
  Highlighter,
  Library,
  List,
  MessageSquarePlus,
  NotebookPen,
  Square,
  StickyNote,
  Table2,
  Underline as UnderlineIcon,
  Volume2,
  X,
} from 'lucide-react';
import type { HighlightColor } from '../../types/vade';
import { HIGHLIGHT_STYLES } from './highlightPalette';
import {
  applyMarkdownSnippetToValue,
  type MarkdownInsertKind,
} from '../MarkdownFormatToolbar';
import { PROSE_IME_PROPS, useKeyboardViewport } from '../../lib/keyboardViewport';

interface ReaderSelectionActionBarProps {
  selectedText: string;
  anchorRect?: DOMRect | null;
  highlightColor: HighlightColor;
  isSelectionDragging: boolean;
  chromeVisible?: boolean;
  wordPacerEnabled?: boolean;
  isSpeaking?: boolean;
  onSelectColor: (col: HighlightColor) => void;
  onHighlight: (noteText?: string) => void;
  onUnderline: (noteText?: string) => void;
  onCreateCard: () => void;
  onSendToStudyNote?: () => void;
  onCompare: () => void;
  onListen?: () => void;
  onAddSpeechRule?: () => void;
  onCopy: () => void;
  onDismiss: () => void;
}

const VIEWPORT_MARGIN = 10;
const ANCHOR_GAP = 12;

/**
 * Context-anchored floating selection popover with 6 color swatches, instant Highlight/Underline,
 * inline + Note capture (auto-switching to a keyboard-cleared Docked Note Bar in phone landscape),
 * + Card, Compare, Listen, + Rule, and Copy.
 */
export const ReaderSelectionActionBar: React.FC<ReaderSelectionActionBarProps> = ({
  selectedText,
  anchorRect,
  highlightColor,
  isSelectionDragging,
  chromeVisible = true,
  wordPacerEnabled = false,
  isSpeaking = false,
  onSelectColor,
  onHighlight,
  onUnderline,
  onCreateCard,
  onSendToStudyNote,
  onCompare,
  onListen,
  onAddSpeechRule,
  onCopy,
  onDismiss,
}) => {
  const barRef = useRef<HTMLDivElement>(null);
  const noteInputRef = useRef<HTMLTextAreaElement>(null);
  const [showNoteComposer, setShowNoteComposer] = useState(false);
  const [noteDraft, setNoteDraft] = useState('');
  const [coords, setCoords] = useState<{ left: number; top: number } | null>(null);
  const {
    visualWidth,
    visualHeight,
    visualOffsetTop,
    bottomInset,
    isCompactLandscape,
    isKeyboardOpen,
  } = useKeyboardViewport();

  const useLandscapeDockedNote = showNoteComposer && isCompactLandscape;

  // Reset note composer whenever selected text changes
  useEffect(() => {
    setShowNoteComposer(false);
    setNoteDraft('');
  }, [selectedText]);

  useEffect(() => {
    if (showNoteComposer) {
      window.setTimeout(() => noteInputRef.current?.focus(), 20);
    }
  }, [showNoteComposer, useLandscapeDockedNote]);

  useLayoutEffect(() => {
    if (typeof window === 'undefined' || useLandscapeDockedNote) {
      setCoords(null);
      return;
    }
    const vw = visualWidth || window.innerWidth;
    const vh = visualHeight || window.innerHeight;
    const vTop = visualOffsetTop || 0;
    const el = barRef.current;
    const barW = el ? el.offsetWidth : Math.min(vw - 20, 360);
    const barH = el ? el.offsetHeight : showNoteComposer ? 176 : 92;

    if (
      !anchorRect ||
      anchorRect.width <= 0 ||
      anchorRect.bottom < vTop ||
      anchorRect.top > vTop + vh
    ) {
      setCoords(null);
      return;
    }

    const centerX = anchorRect.left + anchorRect.width / 2;
    const left = Math.max(
      VIEWPORT_MARGIN,
      Math.min(vw - barW - VIEWPORT_MARGIN, Math.round(centerX - barW / 2))
    );

    const aboveTop = anchorRect.top - barH - ANCHOR_GAP;
    const belowTop = anchorRect.bottom + ANCHOR_GAP + 22; // extra clearance below teardrop handles
    const topSafeMin = vTop + (isKeyboardOpen ? 8 : chromeVisible ? 62 : 16);
    const bottomClearance = isKeyboardOpen
      ? 10
      : wordPacerEnabled
      ? chromeVisible
        ? 140
        : 86
      : chromeVisible
      ? 76
      : 20;
    const bottomSafeMax = vTop + vh - barH - bottomClearance;

    let top: number;
    if (aboveTop >= topSafeMin) {
      top = Math.round(aboveTop);
    } else if (belowTop <= bottomSafeMax) {
      top = Math.round(belowTop);
    } else {
      top = Math.max(topSafeMin, Math.min(bottomSafeMax, Math.round(aboveTop)));
    }

    setCoords({ left, top });
  }, [
    anchorRect,
    showNoteComposer,
    useLandscapeDockedNote,
    selectedText,
    chromeVisible,
    wordPacerEnabled,
    visualWidth,
    visualHeight,
    visualOffsetTop,
    isKeyboardOpen,
  ]);

  const handleSaveNoteHighlight = (e?: React.FormEvent) => {
    e?.preventDefault();
    const cleaned = noteDraft.trim();
    onHighlight(cleaned || undefined);
    setShowNoteComposer(false);
    setNoteDraft('');
  };

  const handleInsertMarkdown = (kind: MarkdownInsertKind) => {
    const el = noteInputRef.current;
    const selStart = el ? (el.selectionStart ?? noteDraft.length) : noteDraft.length;
    const selEnd = el ? (el.selectionEnd ?? noteDraft.length) : noteDraft.length;
    const res = applyMarkdownSnippetToValue(noteDraft, kind, selStart, selEnd);
    setNoteDraft(res.nextValue);
    window.setTimeout(() => {
      const target = noteInputRef.current;
      if (!target) return;
      target.focus();
      target.setSelectionRange(res.nextCursorStart, res.nextCursorEnd);
    }, 15);
  };

  // Docked Landscape Note Bar: full-width ergonomic bar anchored cleanly above the Android soft keyboard
  if (useLandscapeDockedNote) {
    const dockedBottom = isKeyboardOpen ? bottomInset + 6 : chromeVisible ? 64 : 10;
    return (
      <div
        ref={barRef}
        data-testid="landscape-docked-note-bar"
        data-dragging-hidden={isSelectionDragging ? 'true' : 'false'}
        aria-hidden={isSelectionDragging || undefined}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        style={{ bottom: `${dockedBottom}px` }}
        className="fixed left-2 right-2 z-50 mx-auto max-w-4xl vade-vv-sheet-max-h overflow-y-auto overscroll-contain rounded-2xl bg-[#14191F]/97 dark:bg-[#1C242E]/97 eink:bg-white eink-dark:bg-black text-white eink:text-black eink-dark:text-white shadow-2xl border border-slate-700/90 eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white backdrop-blur-md px-3 py-2.5 space-y-2 vade-popover-in"
      >
        {/* Compact Header: Back + Passage Context + Color Swatches + Dismiss */}
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setShowNoteComposer(false)}
              aria-label="Back to selection actions"
              className="relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1 min-h-[34px] px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 eink:bg-white eink:border eink:border-black eink:text-black eink-dark:bg-black eink-dark:border eink-dark:border-white eink-dark:text-white text-[11px] font-medium whitespace-nowrap shrink-0"
            >
              <ChevronLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Actions</span>
            </button>
            <p className="text-[11px] text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-300 truncate min-w-0">
              {selectedText}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {(Object.keys(HIGHLIGHT_STYLES) as HighlightColor[]).map((col) => (
              <button
                key={col}
                type="button"
                aria-label={`Select ${HIGHLIGHT_STYLES[col].label} highlight color`}
                onClick={() => onSelectColor(col)}
                className={`w-5 h-5 rounded-full ${HIGHLIGHT_STYLES[col].swatch} transition-transform ${
                  highlightColor === col
                    ? 'ring-2 ring-white ring-offset-1 ring-offset-[#14191F] eink:ring-black eink:ring-offset-white eink-dark:ring-white eink-dark:ring-offset-black scale-110'
                    : 'opacity-75 hover:opacity-100'
                }`}
              />
            ))}
            <button
              type="button"
              aria-label="Dismiss selection actions"
              onClick={onDismiss}
              className="relative before:content-[''] before:absolute before:-inset-1 min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-slate-300 eink:text-black eink-dark:text-white hover:bg-white/10 hover:text-white eink:hover:bg-neutral-100 eink:hover:text-black eink-dark:hover:bg-neutral-900 eink-dark:hover:text-white shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Two-part horizontal editor row: textarea on left, Markdown chips + Save on right */}
        <form onSubmit={handleSaveNoteHighlight} className="grid grid-cols-12 gap-2 items-stretch">
          <div className="col-span-8 min-w-0">
            <textarea
              ref={noteInputRef}
              {...PROSE_IME_PROPS}
              rows={2}
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                  e.preventDefault();
                  handleSaveNoteHighlight();
                }
              }}
              placeholder="Write clinical note (Gboard suggestions & Markdown supported)…"
              className="w-full h-full min-h-[60px] rounded-lg px-3 py-2 text-sm bg-white/10 dark:bg-black/40 eink:bg-white eink-dark:bg-black text-white eink:text-black eink-dark:text-white placeholder:text-slate-400 eink:placeholder:text-neutral-500 eink-dark:placeholder:text-neutral-400 border border-white/20 eink:border-black eink-dark:border-white focus:outline-hidden focus:ring-2 focus:ring-[var(--vade-pacer-night-accent,#4DA897)]"
            />
          </div>
          <div className="col-span-4 flex flex-col justify-between gap-1.5 min-w-0">
            <div className="grid grid-cols-2 gap-1">
              <button
                type="button"
                data-testid="selection-note-insert-list"
                onClick={() => handleInsertMarkdown('list')}
                aria-label="Insert bullet list in note"
                className="relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center justify-center gap-1 min-h-[32px] px-3 py-1 rounded-lg bg-white/12 hover:bg-white/20 eink:bg-white eink:border eink:border-black eink:text-black eink-dark:bg-black eink-dark:border eink-dark:border-white eink-dark:text-white text-[11px] font-medium whitespace-nowrap"
              >
                <List className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>List</span>
              </button>
              <button
                type="button"
                data-testid="selection-note-insert-table"
                onClick={() => handleInsertMarkdown('table')}
                aria-label="Insert Markdown table in note"
                className="relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center justify-center gap-1 min-h-[32px] px-3 py-1 rounded-lg bg-white/12 hover:bg-white/20 eink:bg-white eink:border eink:border-black eink:text-black eink-dark:bg-black eink-dark:border eink-dark:border-white eink-dark:text-white text-[11px] font-medium whitespace-nowrap"
              >
                <Table2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>Table</span>
              </button>
            </div>
            <button
              type="submit"
              data-testid="selection-save-note-btn"
              className="relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 w-full inline-flex items-center justify-center gap-1.5 min-h-[36px] px-4 py-1.5 rounded-lg bg-[var(--vade-pacer-night-accent,#4DA897)] eink:bg-black eink-dark:bg-white text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold hover:opacity-90"
            >
              <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Save Note</span>
            </button>
          </div>
        </form>
      </div>
    );
  }

  const positionStyle: React.CSSProperties | undefined = coords
    ? { left: `${coords.left}px`, top: `${coords.top}px` }
    : isKeyboardOpen
    ? { bottom: `${bottomInset + 8}px`, left: '50%', transform: 'translateX(-50%)' }
    : undefined;

  const fallbackBottomClass = wordPacerEnabled
    ? chromeVisible
      ? 'bottom-[calc(134px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] left-1/2 -translate-x-1/2'
      : 'bottom-[calc(80px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] left-1/2 -translate-x-1/2'
    : chromeVisible
    ? 'bottom-[calc(72px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] left-1/2 -translate-x-1/2'
    : 'bottom-[calc(18px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] left-1/2 -translate-x-1/2';

  return (
    <div
      ref={barRef}
      data-testid="text-selection-action-bar"
      data-dragging-hidden={isSelectionDragging ? 'true' : 'false'}
      aria-hidden={isSelectionDragging || undefined}
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      style={positionStyle}
      className={`fixed z-50 max-w-[calc(100vw-20px)] vade-vv-modal-max-h overflow-y-auto flex flex-col gap-1.5 px-2.5 py-2 rounded-2xl bg-[#14191F]/96 dark:bg-[#1C242E]/96 eink:bg-white eink-dark:bg-black text-white eink:text-black eink-dark:text-white shadow-2xl border border-slate-700/85 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white backdrop-blur-md vade-popover-in transition-[opacity,transform] duration-150 ease-out ${
        positionStyle ? '' : fallbackBottomClass
      } ${
        isSelectionDragging
          ? 'opacity-0 translate-y-1.5 pointer-events-none'
          : 'opacity-100 translate-y-0'
      }`}
    >
      {/* Row 1: 6 Clinical Swatches + Dismiss */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {(Object.keys(HIGHLIGHT_STYLES) as HighlightColor[]).map((col) => (
            <button
              key={col}
              type="button"
              aria-label={`Select ${HIGHLIGHT_STYLES[col].label} highlight color`}
              onClick={() => onSelectColor(col)}
              className={`w-7 h-7 rounded-full ${HIGHLIGHT_STYLES[col].swatch} transition-transform ${
                highlightColor === col
                  ? 'ring-2 ring-white ring-offset-2 ring-offset-[#14191F] eink:ring-black eink:ring-offset-white eink-dark:ring-white eink-dark:ring-offset-black scale-105'
                  : 'opacity-80 hover:opacity-100'
              }`}
            />
          ))}
        </div>
        <button
          type="button"
          aria-label="Dismiss selection actions"
          onClick={onDismiss}
          className="relative before:content-[''] before:absolute before:-inset-1 min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-slate-300 eink:text-black eink-dark:text-white hover:bg-white/10 hover:text-white eink:hover:bg-neutral-100 eink:hover:text-black eink-dark:hover:bg-neutral-900 eink-dark:hover:text-white shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Row 2: Action Controls */}
      <div className="flex items-center gap-1 flex-wrap">
        <button
          type="button"
          onClick={() => onHighlight()}
          className="relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded-lg bg-white/12 hover:bg-white/20 eink:bg-white eink:border eink:border-black eink:text-black eink:hover:bg-black eink:hover:text-white eink-dark:bg-black eink-dark:border eink-dark:border-white eink-dark:text-white eink-dark:hover:bg-white eink-dark:hover:text-black text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
        >
          <Highlighter
            className="w-3.5 h-3.5 text-[#F5D142] eink:text-current eink-dark:text-current"
            aria-hidden="true"
          />
          <span>Highlight</span>
        </button>

        <button
          type="button"
          onClick={() => onUnderline()}
          className="relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded-lg bg-white/12 hover:bg-white/20 eink:bg-white eink:border eink:border-black eink:text-black eink:hover:bg-black eink:hover:text-white eink-dark:bg-black eink-dark:border eink-dark:border-white eink-dark:text-white eink-dark:hover:bg-white eink-dark:hover:text-black text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
        >
          <UnderlineIcon
            className="w-3.5 h-3.5 text-[#7DD3FC] eink:text-current eink-dark:text-current"
            aria-hidden="true"
          />
          <span>Underline</span>
        </button>

        <button
          type="button"
          data-testid="selection-inline-note-btn"
          aria-expanded={showNoteComposer}
          onClick={() => setShowNoteComposer((open) => !open)}
          className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
            showNoteComposer
              ? 'bg-amber-400/25 text-amber-200 eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black'
              : 'bg-white/12 hover:bg-white/20 eink:bg-white eink:border eink:border-black eink:text-black eink:hover:bg-black eink:hover:text-white eink-dark:bg-black eink-dark:border eink-dark:border-white eink-dark:text-white eink-dark:hover:bg-white eink-dark:hover:text-black'
          }`}
        >
          <StickyNote className="w-3.5 h-3.5 text-amber-300 eink:text-current eink-dark:text-current" aria-hidden="true" />
          <span>+ Note</span>
        </button>

        <button
          type="button"
          onClick={onCreateCard}
          className="relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded-lg bg-[var(--vade-pacer-night-accent,#4DA897)] eink:bg-black eink-dark:bg-white text-[#0B0E11] eink:text-white eink-dark:text-black hover:opacity-90 text-xs font-semibold whitespace-nowrap shrink-0 transition-opacity"
        >
          <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>+ Card</span>
        </button>

        {onSendToStudyNote && (
          <button
            type="button"
            data-testid="page-select-send-to-note"
            aria-label="Send selected passage and citation to Study Note"
            onClick={onSendToStudyNote}
            className="relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded-lg bg-white/12 hover:bg-white/20 eink:bg-white eink:border eink:border-black eink:text-black eink:hover:bg-black eink:hover:text-white eink-dark:bg-black eink-dark:border eink-dark:border-white eink-dark:text-white eink-dark:hover:bg-white eink-dark:hover:text-black text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
          >
            <NotebookPen
              className="w-3.5 h-3.5 text-[var(--vade-pacer-night-accent,#7CD0BF)] eink:text-current eink-dark:text-current"
              aria-hidden="true"
            />
            <span>Study Note</span>
          </button>
        )}

        <button
          type="button"
          data-testid="page-select-compare"
          onClick={onCompare}
          className="relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded-lg bg-white/12 hover:bg-white/20 eink:bg-white eink:border eink:border-black eink:text-black eink:hover:bg-black eink:hover:text-white eink-dark:bg-black eink-dark:border eink-dark:border-white eink-dark:text-white eink-dark:hover:bg-white eink-dark:hover:text-black text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
        >
          <Library
            className="w-3.5 h-3.5 text-[var(--vade-pacer-night-accent,#7CD0BF)] eink:text-current eink-dark:text-current"
            aria-hidden="true"
          />
          <span>Compare</span>
        </button>

        {onListen && (
          <button
            type="button"
            data-testid="page-select-listen"
            aria-label={isSpeaking ? 'Stop reading selection aloud' : 'Read selection aloud'}
            aria-pressed={isSpeaking}
            onClick={onListen}
            className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              isSpeaking
                ? 'bg-[var(--vade-pacer-night-accent,#4DA897)]/25 text-[var(--vade-pacer-night-accent,#7CD0BF)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black'
                : 'bg-white/12 hover:bg-white/20 eink:bg-white eink:border eink:border-black eink:text-black eink:hover:bg-black eink:hover:text-white eink-dark:bg-black eink-dark:border eink-dark:border-white eink-dark:text-white eink-dark:hover:bg-white eink-dark:hover:text-black'
            }`}
          >
            {isSpeaking ? (
              <Square className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <Volume2
                className="w-3.5 h-3.5 text-[var(--vade-pacer-night-accent,#7CD0BF)] eink:text-current eink-dark:text-current shrink-0"
                aria-hidden="true"
              />
            )}
            <span>{isSpeaking ? 'Stop' : 'Listen'}</span>
          </button>
        )}

        {onAddSpeechRule && (
          <button
            type="button"
            data-testid="page-select-add-rule"
            aria-label="Add pronunciation reading rule for selected text"
            onClick={onAddSpeechRule}
            className="relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded-lg bg-white/12 hover:bg-white/20 eink:bg-white eink:border eink:border-black eink:text-black eink:hover:bg-black eink:hover:text-white eink-dark:bg-black eink-dark:border eink-dark:border-white eink-dark:text-white eink-dark:hover:bg-white eink-dark:hover:text-black text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
          >
            <AudioLines
              className="w-3.5 h-3.5 text-[var(--vade-pacer-night-accent,#7CD0BF)] eink:text-current eink-dark:text-current shrink-0"
              aria-hidden="true"
            />
            <span>+ Rule</span>
          </button>
        )}

        <button
          type="button"
          aria-label="Copy selected text"
          onClick={onCopy}
          className="relative before:content-[''] before:absolute before:-inset-1 inline-flex items-center justify-center min-h-[34px] min-w-[34px] rounded-lg text-slate-300 eink:border eink:border-black eink:text-black eink:hover:bg-black eink:hover:text-white eink-dark:border eink-dark:border-white eink-dark:text-white eink-dark:hover:bg-white eink-dark:hover:text-black hover:bg-white/10 hover:text-white shrink-0 transition-colors"
        >
          <Copy className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Inline Clinical Note Composer (Portrait & Desktop) */}
      {showNoteComposer && (
        <form
          onSubmit={handleSaveNoteHighlight}
          className="pt-1.5 border-t border-white/15 eink:border-black eink-dark:border-white/40 flex flex-col gap-1.5"
        >
          <textarea
            ref={noteInputRef}
            {...PROSE_IME_PROPS}
            rows={noteDraft.includes('\n') ? 3 : 2}
            value={noteDraft}
            onChange={(e) => setNoteDraft(e.target.value)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                e.preventDefault();
                handleSaveNoteHighlight();
              }
            }}
            placeholder="Add takeaway (Markdown & | tables | supported)…"
            className="w-full min-w-[min(240px,100%)] rounded-lg px-2.5 py-2 text-xs bg-white/10 dark:bg-black/35 eink:bg-white eink-dark:bg-black text-white eink:text-black eink-dark:text-white placeholder:text-slate-400 eink:placeholder:text-neutral-500 eink-dark:placeholder:text-neutral-400 border border-white/15 eink:border-black eink-dark:border-white focus:outline-hidden focus:ring-1 focus:ring-[var(--vade-pacer-night-accent,#4DA897)]"
          />
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 min-w-0">
              <button
                type="button"
                data-testid="selection-note-insert-list"
                onClick={() => handleInsertMarkdown('list')}
                aria-label="Insert bullet list in note"
                className="relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1 min-h-[32px] px-3 py-1 rounded-lg bg-white/12 hover:bg-white/20 eink:bg-white eink:border eink:border-black eink:text-black eink-dark:bg-black eink-dark:border eink-dark:border-white eink-dark:text-white text-[11px] font-medium whitespace-nowrap"
              >
                <List className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>List</span>
              </button>
              <button
                type="button"
                data-testid="selection-note-insert-table"
                onClick={() => handleInsertMarkdown('table')}
                aria-label="Insert Markdown table in note"
                className="relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1 min-h-[32px] px-3 py-1 rounded-lg bg-white/12 hover:bg-white/20 eink:bg-white eink:border eink:border-black eink:text-black eink-dark:bg-black eink-dark:border eink-dark:border-white eink-dark:text-white text-[11px] font-medium whitespace-nowrap"
              >
                <Table2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>Table</span>
              </button>
            </div>
            <button
              type="submit"
              data-testid="selection-save-note-btn"
              className="relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[36px] px-4 py-1.5 rounded-lg bg-[var(--vade-pacer-night-accent,#4DA897)] eink:bg-black eink-dark:bg-white text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold hover:opacity-90 shrink-0"
            >
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Save Note</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
