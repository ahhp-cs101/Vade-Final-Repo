import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  AudioLines,
  Check,
  ChevronLeft,
  Copy,
  GripHorizontal,
  Highlighter,
  Library,
  MessageSquarePlus,
  NotebookPen,
  Square,
  StickyNote,
  Underline as UnderlineIcon,
  Volume2,
  X,
} from 'lucide-react';
import type { HighlightColor } from '../../types/vade';
import { HIGHLIGHT_STYLES } from './highlightPalette';
import { UnifiedMarkdownEditor } from '../noteEditor/UnifiedMarkdownEditor';
import { useKeyboardViewport } from '../../lib/keyboardViewport';
import {
  computeAnchoredFloatingPosition,
  useFloatingWindowDrag,
  type FloatingCoords,
} from '../../lib/floatingWindowDrag';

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
  onSendToStudyNote?: (draftNote?: string) => void;
  onCompare: () => void;
  onListen?: () => void;
  onAddSpeechRule?: () => void;
  onCopy: () => void;
  onDismiss: () => void;
}

const SECONDARY_BTN_CLASS =
  'relative before:content-[\'\'] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded-lg bg-[var(--vade-surface-subtle)] hover:bg-[var(--vade-surface-hover)] text-[var(--vade-ink)] border border-[var(--vade-border)] eink:bg-white eink:border-black eink:text-black eink:hover:bg-black eink:hover:text-white eink-dark:bg-black eink-dark:border-white eink-dark:text-white eink-dark:hover:bg-white eink-dark:hover:text-black text-xs font-medium whitespace-nowrap shrink-0 transition-colors';

const ACTIVE_BTN_CLASS =
  'relative before:content-[\'\'] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded-lg bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] border border-[var(--vade-accent-border)] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors';

const PRIMARY_BTN_CLASS =
  'relative before:content-[\'\'] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] px-3.5 py-1.5 rounded-lg bg-[var(--vade-accent)] hover:bg-[var(--vade-accent-hover)] text-[var(--vade-on-accent)] border border-transparent eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors';

const SUBTLE_CHIP_CLASS =
  'relative before:content-[\'\'] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center justify-center gap-1 min-h-[32px] px-3 py-1 rounded-lg bg-[var(--vade-surface-subtle)] hover:bg-[var(--vade-surface-hover)] text-[var(--vade-ink)] border border-[var(--vade-border)] eink:bg-white eink:border-black eink:text-black eink:hover:bg-black eink:hover:text-white eink-dark:bg-black eink-dark:border-white eink-dark:text-white eink-dark:hover:bg-white eink-dark:hover:text-black text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors';

/**
 * Floating, movable, theme-matched selection & unified note window with 6 highlight swatches,
 * instant Highlight/Underline, unified inline Note + Study Note capture, + Card, Compare,
 * Listen, + Rule, and Copy.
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
  const [anchoredCoords, setAnchoredCoords] = useState<FloatingCoords | null>(null);
  const {
    visualWidth,
    visualHeight,
    visualOffsetTop,
    safeAreaTop,
    bottomInset,
    isCompactLandscape,
    isKeyboardOpen,
  } = useKeyboardViewport();

  const useLandscapeCompactComposer = showNoteComposer && isCompactLandscape;
  const topClearance = isKeyboardOpen ? 8 : chromeVisible ? 62 : 12;
  const bottomClearance = isKeyboardOpen
    ? 8
    : wordPacerEnabled
    ? chromeVisible
      ? 136
      : 82
    : chromeVisible
    ? 72
    : 16;

  const {
    manualCoords,
    isDragging,
    handleDragPointerDown,
    resetPosition,
  } = useFloatingWindowDrag({
    containerRef: barRef,
    isOpen: Boolean(selectedText),
    resetKey: selectedText,
    viewport: {
      visualWidth,
      visualHeight,
      visualOffsetTop,
      safeAreaTop,
      isKeyboardOpen,
    },
    margin: 10,
    topClearance,
    bottomClearance,
  });

  // Reset note composer whenever selected text changes
  useEffect(() => {
    setShowNoteComposer(false);
    setNoteDraft('');
  }, [selectedText]);

  useEffect(() => {
    if (showNoteComposer) {
      window.setTimeout(() => noteInputRef.current?.focus(), 20);
    }
  }, [showNoteComposer, useLandscapeCompactComposer]);

  useLayoutEffect(() => {
    if (typeof window === 'undefined' || useLandscapeCompactComposer || manualCoords) {
      setAnchoredCoords(null);
      return;
    }
    const vw = visualWidth || window.innerWidth;
    const vh = visualHeight || window.innerHeight;
    const vTop = visualOffsetTop || 0;
    const el = barRef.current;
    const barW = el ? el.offsetWidth : Math.min(vw - 20, 360);
    const barH = el ? el.offsetHeight : showNoteComposer ? 210 : 108;

    const next = computeAnchoredFloatingPosition({
      anchorRect,
      boxWidth: barW,
      boxHeight: barH,
      viewport: {
        visualWidth: vw,
        visualHeight: vh,
        visualOffsetTop: vTop,
        safeAreaTop,
      },
      chromeVisible,
      wordPacerEnabled,
      isKeyboardOpen,
      margin: 10,
      anchorGap: 12,
    });
    setAnchoredCoords(next);
  }, [
    anchorRect,
    showNoteComposer,
    useLandscapeCompactComposer,
    manualCoords,
    selectedText,
    chromeVisible,
    wordPacerEnabled,
    visualWidth,
    visualHeight,
    visualOffsetTop,
    safeAreaTop,
    isKeyboardOpen,
  ]);

  const handleSaveNoteHighlight = (e?: React.FormEvent) => {
    e?.preventDefault();
    const cleaned = noteDraft.trim();
    onHighlight(cleaned || undefined);
    setShowNoteComposer(false);
    setNoteDraft('');
  };

  const handleSendDraftToStudyNote = () => {
    if (!onSendToStudyNote) return;
    const cleaned = noteDraft.trim();
    onSendToStudyNote(cleaned || undefined);
    setShowNoteComposer(false);
    setNoteDraft('');
  };

  const activeCoords = manualCoords ?? anchoredCoords;

  const positionStyle: React.CSSProperties | undefined = activeCoords
    ? { left: `${activeCoords.left}px`, top: `${activeCoords.top}px` }
    : useLandscapeCompactComposer
    ? {
        bottom: `${isKeyboardOpen ? bottomInset + 6 : chromeVisible ? 64 : 10}px`,
        left: '50%',
        transform: 'translateX(-50%)',
      }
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
      data-testid={useLandscapeCompactComposer ? 'landscape-docked-note-bar' : 'text-selection-action-bar'}
      data-floating-moved={manualCoords ? 'true' : 'false'}
      data-dragging-hidden={isSelectionDragging ? 'true' : 'false'}
      aria-hidden={isSelectionDragging || undefined}
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      style={positionStyle}
      className={`fixed z-50 ${
        useLandscapeCompactComposer
          ? 'w-[min(680px,calc(100vw-16px))] px-3 py-2'
          : showNoteComposer
            ? 'w-[min(32rem,calc(100vw-20px))] px-2.5 pt-1.5 pb-2.5'
            : 'max-w-[calc(100vw-20px)] px-2.5 pt-1.5 pb-2.5'
      } vade-vv-modal-max-h overflow-y-auto overscroll-contain flex flex-col gap-1.5 rounded-2xl bg-[var(--vade-surface-card)]/96 eink:bg-white eink-dark:bg-black text-[var(--vade-ink)] eink:text-black eink-dark:text-white shadow-xl eink:shadow-none eink-dark:shadow-none border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white backdrop-blur-md vade-popover-in ${
        isDragging ? 'transition-none select-none' : 'transition-[opacity,transform] duration-150 ease-out'
      } ${positionStyle ? '' : fallbackBottomClass} ${
        isSelectionDragging
          ? 'opacity-0 translate-y-1.5 pointer-events-none'
          : 'opacity-100 translate-y-0'
      }`}
    >
      {/* Drag Handle + Header Row */}
      <div
        role="group"
        aria-label="Drag to move floating selection window"
        title="Drag to move window (double-tap to re-anchor)"
        data-testid="selection-window-drag-handle"
        onPointerDown={handleDragPointerDown}
        onDoubleClick={resetPosition}
        className="flex flex-col gap-1 cursor-grab active:cursor-grabbing touch-none select-none"
      >
        <div className="flex justify-center pt-0.5" aria-hidden="true">
          <span className="w-9 h-1 rounded-full bg-[var(--vade-border-strong)] eink:bg-black eink-dark:bg-white opacity-70" />
        </div>

        <div className="flex items-center justify-between gap-2 min-w-0">
          {useLandscapeCompactComposer ? (
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <GripHorizontal
                className="w-3.5 h-3.5 text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white shrink-0"
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={() => setShowNoteComposer(false)}
                aria-label="Back to selection actions"
                className={SUBTLE_CHIP_CLASS}
              >
                <ChevronLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Actions</span>
              </button>
              <p
                dir="auto"
                className="text-[11px] text-[var(--vade-ink-muted)] eink:text-neutral-800 eink-dark:text-neutral-300 truncate min-w-0 text-start"
              >
                {selectedText}
              </p>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 min-w-0">
              <GripHorizontal
                className="w-3.5 h-3.5 text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white shrink-0 mr-0.5"
                aria-hidden="true"
              />
              {(Object.keys(HIGHLIGHT_STYLES) as HighlightColor[]).map((col) => (
                <button
                  key={col}
                  type="button"
                  aria-label={`Select ${HIGHLIGHT_STYLES[col].label} highlight color`}
                  onClick={() => onSelectColor(col)}
                  className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full ${HIGHLIGHT_STYLES[col].swatch} border border-black/15 dark:border-white/20 eink:border-black/60 eink-dark:border-white/70 transition-transform ${
                    highlightColor === col
                      ? 'ring-2 ring-[var(--vade-ink)] ring-offset-2 ring-offset-[var(--vade-surface-card)] eink:ring-black eink:ring-offset-white eink-dark:ring-white eink-dark:ring-offset-black scale-105'
                      : 'opacity-85 hover:opacity-100'
                  }`}
                />
              ))}
            </div>
          )}

          <div className="flex items-center gap-1.5 shrink-0">
            {useLandscapeCompactComposer &&
              (Object.keys(HIGHLIGHT_STYLES) as HighlightColor[]).map((col) => (
                <button
                  key={col}
                  type="button"
                  aria-label={`Select ${HIGHLIGHT_STYLES[col].label} highlight color`}
                  onClick={() => onSelectColor(col)}
                  className={`w-5 h-5 rounded-full ${HIGHLIGHT_STYLES[col].swatch} border border-black/15 dark:border-white/20 transition-transform ${
                    highlightColor === col
                      ? 'ring-2 ring-[var(--vade-ink)] ring-offset-1 ring-offset-[var(--vade-surface-card)] eink:ring-black eink:ring-offset-white eink-dark:ring-white eink-dark:ring-offset-black scale-110'
                      : 'opacity-80 hover:opacity-100'
                  }`}
                />
              ))}
            <button
              type="button"
              aria-label="Dismiss selection actions"
              onClick={onDismiss}
              className="relative before:content-[''] before:absolute before:-inset-1 min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[var(--vade-ink-muted)] hover:text-[var(--vade-ink)] hover:bg-[var(--vade-surface-hover)] eink:text-black eink:hover:bg-neutral-100 eink-dark:text-white eink-dark:hover:bg-neutral-900 shrink-0 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Landscape Compact Note Composer vs Standard Actions + Note */}
      {useLandscapeCompactComposer ? (
        <form onSubmit={handleSaveNoteHighlight} className="space-y-1.5">
          <UnifiedMarkdownEditor
            editorKey={`pdf-sel-${selectedText.slice(0, 32)}`}
            density="floating"
            defaultMode="edit"
            value={noteDraft}
            onChange={setNoteDraft}
            textareaRef={noteInputRef}
            autoFocus
            rows={2}
            onSubmitShortcut={() => handleSaveNoteHighlight()}
            testIdPrefix="selection-note-md"
            placeholder="Write note or clinical pearl (/ for templates & callouts)…"
          />
          <div className="flex items-center justify-end gap-1.5">
            {onSendToStudyNote && (
              <button
                type="button"
                data-testid="page-select-send-to-note"
                aria-label="Send note and citation to Study Note"
                onClick={handleSendDraftToStudyNote}
                className={`${SUBTLE_CHIP_CLASS} min-h-[34px]`}
              >
                <NotebookPen
                  className="w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-current eink-dark:text-current shrink-0"
                  aria-hidden="true"
                />
                <span>Study Note</span>
              </button>
            )}
            <button
              type="submit"
              data-testid="selection-save-note-btn"
              className={`${PRIMARY_BTN_CLASS} justify-center min-h-[34px]`}
            >
              <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Save Note</span>
            </button>
          </div>
        </form>
      ) : (
        <>
          {/* Row 2: Unified Action Controls (single horizontal strip while editing note to avoid vertical cramming) */}
          <div
            className={
              showNoteComposer
                ? 'flex items-center gap-1.5 flex-nowrap overflow-x-auto overscroll-x-contain vade-no-scrollbar py-0.5'
                : 'flex items-center gap-1.5 flex-wrap'
            }
          >
            <button
              type="button"
              onClick={() => onHighlight()}
              className={SECONDARY_BTN_CLASS}
            >
              <Highlighter
                className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 eink:text-current eink-dark:text-current shrink-0"
                aria-hidden="true"
              />
              <span>Highlight</span>
            </button>

            <button
              type="button"
              onClick={() => onUnderline()}
              className={SECONDARY_BTN_CLASS}
            >
              <UnderlineIcon
                className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 eink:text-current eink-dark:text-current shrink-0"
                aria-hidden="true"
              />
              <span>Underline</span>
            </button>

            <button
              type="button"
              data-testid="selection-inline-note-btn"
              aria-expanded={showNoteComposer}
              onClick={() => setShowNoteComposer((open) => !open)}
              className={showNoteComposer ? ACTIVE_BTN_CLASS : SECONDARY_BTN_CLASS}
            >
              <StickyNote
                className="w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-current eink-dark:text-current shrink-0"
                aria-hidden="true"
              />
              <span>+ Note</span>
            </button>

            <button
              type="button"
              onClick={onCreateCard}
              className={PRIMARY_BTN_CLASS}
            >
              <MessageSquarePlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>+ Card</span>
            </button>

            <button
              type="button"
              data-testid="page-select-compare"
              onClick={onCompare}
              className={SECONDARY_BTN_CLASS}
            >
              <Library
                className="w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-current eink-dark:text-current shrink-0"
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
                className={isSpeaking ? ACTIVE_BTN_CLASS : SECONDARY_BTN_CLASS}
              >
                {isSpeaking ? (
                  <Square className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Volume2
                    className="w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-current eink-dark:text-current shrink-0"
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
                className={SECONDARY_BTN_CLASS}
              >
                <AudioLines
                  className="w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-current eink-dark:text-current shrink-0"
                  aria-hidden="true"
                />
                <span>+ Rule</span>
              </button>
            )}

            <button
              type="button"
              aria-label="Copy selected text"
              onClick={onCopy}
              className="relative before:content-[''] before:absolute before:-inset-1 inline-flex items-center justify-center min-h-[34px] min-w-[34px] rounded-lg text-[var(--vade-ink-muted)] hover:text-[var(--vade-ink)] hover:bg-[var(--vade-surface-hover)] border border-transparent eink:border-black eink:text-black eink:hover:bg-black eink:hover:text-white eink-dark:border-white eink-dark:text-white eink-dark:hover:bg-white eink-dark:hover:text-black shrink-0 transition-colors"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Unified Floating Note Composer (Highlight Margin Note OR Study Note) */}
          {showNoteComposer && (
            <form
              onSubmit={handleSaveNoteHighlight}
              className="pt-1.5 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white/40 flex flex-col gap-2"
            >
              <UnifiedMarkdownEditor
                editorKey={`pdf-sel-${selectedText.slice(0, 32)}`}
                density="floating"
                defaultMode="edit"
                value={noteDraft}
                onChange={setNoteDraft}
                textareaRef={noteInputRef}
                autoFocus
                onSubmitShortcut={() => handleSaveNoteHighlight()}
                testIdPrefix="selection-note-md"
                placeholder="Add note, / for callouts & templates, or build a table…"
              />
              <div className="flex flex-wrap items-center justify-end gap-1.5">
                {onSendToStudyNote && (
                  <button
                    type="button"
                    data-testid="page-select-send-to-note"
                    aria-label="Send selected passage and note draft to Study Note"
                    onClick={handleSendDraftToStudyNote}
                    className={`${SUBTLE_CHIP_CLASS} min-h-[34px]`}
                  >
                    <NotebookPen
                      className="w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-current eink-dark:text-current shrink-0"
                      aria-hidden="true"
                    />
                    <span>Study Note</span>
                  </button>
                )}
                <button
                  type="submit"
                  data-testid="selection-save-note-btn"
                  className={PRIMARY_BTN_CLASS}
                >
                  <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Save Note</span>
                </button>
              </div>
            </form>
          )}
        </>
      )}
    </div>
  );
};
