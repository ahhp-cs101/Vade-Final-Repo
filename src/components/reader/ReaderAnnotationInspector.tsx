import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  GripHorizontal,
  MessageSquarePlus,
  NotebookPen,
  StickyNote,
  Trash2,
  X,
} from 'lucide-react';
import type { HighlightColor, PdfAnnotation } from '../../types/vade';
import { HIGHLIGHT_STYLES } from './highlightPalette';
import { MarkdownRichText } from '../MarkdownRichText';
import { MarkdownFormatToolbar } from '../MarkdownFormatToolbar';
import { PROSE_IME_PROPS, useKeyboardViewport } from '../../lib/keyboardViewport';
import { useFloatingWindowDrag } from '../../lib/floatingWindowDrag';

interface ReaderAnnotationInspectorProps {
  annotation: PdfAnnotation | null;
  resolvedText: string;
  autoEditNote?: boolean;
  chromeVisible?: boolean;
  wordPacerEnabled?: boolean;
  onClose: () => void;
  onUpdateAnnotation: (updated: PdfAnnotation) => void;
  onDeleteAnnotation: (id: string) => void;
  onCreateFlashcard: (text: string, pageNumber: number) => void;
  onSendToStudyNote?: (
    annotation: PdfAnnotation,
    resolvedText: string,
    draftNote?: string
  ) => void;
}

export const ReaderAnnotationInspector: React.FC<ReaderAnnotationInspectorProps> = React.memo(
  ({
    annotation,
    resolvedText,
    autoEditNote = false,
    chromeVisible = true,
    wordPacerEnabled = false,
    onClose,
    onUpdateAnnotation,
    onDeleteAnnotation,
    onCreateFlashcard,
    onSendToStudyNote,
  }) => {
    const [noteDraft, setNoteDraft] = useState('');
    const [editingNote, setEditingNote] = useState(false);
    const [previewNote, setPreviewNote] = useState(false);
    const inspectorRef = useRef<HTMLDivElement>(null);
    const noteInputRef = useRef<HTMLTextAreaElement>(null);
    const {
      visualWidth,
      visualHeight,
      visualOffsetTop,
      isCompactLandscape,
      isKeyboardOpen,
      bottomInset,
    } = useKeyboardViewport();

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
      containerRef: inspectorRef,
      isOpen: Boolean(annotation),
      resetKey: annotation?.id ?? '',
      viewport: {
        visualWidth,
        visualHeight,
        visualOffsetTop,
        isKeyboardOpen,
      },
      margin: 10,
      topClearance,
      bottomClearance,
    });

    useEffect(() => {
      if (!annotation) return;
      setNoteDraft(annotation.noteText ?? '');
      setEditingNote(Boolean(autoEditNote && annotation.source === 'vade'));
      setPreviewNote(false);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [annotation?.id, autoEditNote]);

    useEffect(() => {
      if (!annotation) return;
      setNoteDraft(annotation.noteText ?? '');
    }, [annotation?.noteText]);

    useEffect(() => {
      if (editingNote && !previewNote) {
        const timer = window.setTimeout(() => noteInputRef.current?.focus(), 30);
        return () => window.clearTimeout(timer);
      }
    }, [editingNote, previewNote]);

    if (!annotation) return null;

    const kindLabel =
      annotation.kind === 'underline'
        ? 'underline'
        : annotation.kind === 'ink'
        ? 'pen drawing'
        : annotation.kind === 'note'
        ? 'clinical note'
        : 'highlight';

    const canEdit = annotation.source === 'vade';

    const handleRecolor = (nextColor: HighlightColor) => {
      if (!canEdit || nextColor === annotation.color) return;
      onUpdateAnnotation({
        ...annotation,
        color: nextColor,
        updatedAt: Date.now(),
        syncedToPdf: false,
      });
    };

    const handleSaveNote = (e: React.FormEvent) => {
      e.preventDefault();
      if (!canEdit) return;
      const trimmed = noteDraft.trim();
      onUpdateAnnotation({
        ...annotation,
        noteText: trimmed.length > 0 ? trimmed : undefined,
        updatedAt: Date.now(),
        syncedToPdf: false,
      });
      setEditingNote(false);
    };

    const handleSendToStudy = (draftOverride?: string) => {
      if (!onSendToStudyNote) return;
      const resolvedDraft = draftOverride !== undefined ? draftOverride.trim() : annotation.noteText;
      onSendToStudyNote(annotation, resolvedText, resolvedDraft || undefined);
    };

    const summaryText =
      annotation.kind === 'ink'
        ? `Freehand pen annotation on page ${annotation.pageNumber}`
        : annotation.kind === 'note' && !annotation.selectedText?.trim()
        ? `Clinical note on page ${annotation.pageNumber}`
        : resolvedText || `Annotated passage on page ${annotation.pageNumber}`;

    const sourceLabel =
      annotation.source === 'imported_pdf'
        ? `Embedded PDF ${kindLabel}`
        : annotation.syncedToPdf
        ? `Saved inside PDF · ${kindLabel}`
        : `Local ${kindLabel} · p. ${annotation.pageNumber}`;

    const studyChipClass =
      "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[32px] px-2.5 py-1 rounded-lg bg-[var(--vade-surface-subtle)] hover:bg-[var(--vade-surface-hover)] text-[var(--vade-ink)] border border-[var(--vade-border)] eink:bg-white eink:border-black eink:text-black eink:hover:bg-black eink:hover:text-white eink-dark:bg-black eink-dark:border-white eink-dark:text-white eink-dark:hover:bg-white eink-dark:hover:text-black text-xs font-medium whitespace-nowrap transition-colors";

    // Side-by-side two-column layout in phone landscape so context + editor stay usable above Gboard
    if (isCompactLandscape) {
      const landscapeBottom = isKeyboardOpen
        ? bottomInset + 6
        : wordPacerEnabled
        ? chromeVisible
          ? 126
          : 74
        : chromeVisible
        ? 64
        : 10;

      const landscapeStyle: React.CSSProperties = manualCoords
        ? { left: `${manualCoords.left}px`, top: `${manualCoords.top}px` }
        : { bottom: `${landscapeBottom}px` };

      return (
        <div
          ref={inspectorRef}
          data-testid="highlight-inspector"
          data-annotation-color={annotation.color}
          data-floating-moved={manualCoords ? 'true' : 'false'}
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          style={landscapeStyle}
          className={`fixed ${
            manualCoords ? 'w-[min(896px,calc(100vw-20px))]' : 'left-2 right-2 mx-auto max-w-4xl'
          } z-50 vade-vv-sheet-max-h overflow-y-auto overscroll-contain rounded-2xl bg-[var(--vade-surface-card)]/96 eink:bg-white eink-dark:bg-black text-[var(--vade-ink)] eink:text-black eink-dark:text-white border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white px-3.5 pt-1.5 pb-3.5 shadow-xl backdrop-blur-md eink:shadow-none eink-dark:shadow-none ${
            isDragging ? 'transition-none select-none' : 'vade-popover-in'
          }`}
        >
          {/* Drag Handle Strip */}
          <div
            role="group"
            aria-label="Drag to move floating annotation window"
            title="Drag to move window (double-tap to re-anchor)"
            data-testid="inspector-window-drag-handle"
            onPointerDown={handleDragPointerDown}
            onDoubleClick={resetPosition}
            className="flex items-center justify-center gap-2 py-1 mb-1.5 cursor-grab active:cursor-grabbing touch-none select-none"
          >
            <span className="w-9 h-1 rounded-full bg-[var(--vade-border-strong)] eink:bg-black eink-dark:bg-white opacity-70" />
          </div>

          <div className="grid grid-cols-12 gap-3 items-start">
            {/* Left Column: Passage Context, Color Swatches, Quick Actions */}
            <div className="col-span-5 space-y-2.5 min-w-0">
              <div
                onPointerDown={handleDragPointerDown}
                onDoubleClick={resetPosition}
                className="flex items-start gap-1.5 cursor-grab active:cursor-grabbing touch-none"
              >
                <GripHorizontal
                  className="w-3.5 h-3.5 mt-0.5 text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white shrink-0"
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-medium text-[var(--vade-ink-muted)] eink:text-neutral-700 eink-dark:text-white/75 truncate">
                    {sourceLabel}
                  </p>
                  <p className="mt-1 text-xs text-[var(--vade-ink)] eink:text-black eink-dark:text-white line-clamp-3 leading-relaxed">
                    {summaryText}
                  </p>
                </div>
              </div>

              {canEdit && (
                <div className="flex items-center gap-1.5 flex-wrap">
                  {(Object.keys(HIGHLIGHT_STYLES) as HighlightColor[]).map((col) => {
                    const selected = annotation.color === col;
                    return (
                      <button
                        key={col}
                        type="button"
                        data-testid={`inspector-color-${col}`}
                        aria-label={`Change color to ${HIGHLIGHT_STYLES[col].label}`}
                        aria-pressed={selected}
                        onClick={() => handleRecolor(col)}
                        className={`w-6 h-6 rounded-full ${HIGHLIGHT_STYLES[col].swatch} border border-black/15 dark:border-white/20 eink:border-black/40 eink-dark:border-white/50 transition-transform ${
                          selected
                            ? 'ring-2 ring-offset-2 ring-[var(--vade-ink)] ring-offset-[var(--vade-surface-card)] eink:ring-black eink:ring-offset-white eink-dark:ring-white eink-dark:ring-offset-black scale-110'
                            : 'opacity-75 hover:opacity-100'
                        }`}
                      />
                    );
                  })}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white/40">
                {canEdit && !editingNote && (
                  <button
                    type="button"
                    data-testid="inspector-edit-note-btn"
                    onClick={() => setEditingNote(true)}
                    className="relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15 whitespace-nowrap"
                  >
                    <StickyNote className="w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-current eink-dark:text-current" aria-hidden="true" />
                    <span>{annotation.noteText ? 'Edit Note' : 'Add Note'}</span>
                  </button>
                )}
                {annotation.kind !== 'ink' && (
                  <button
                    type="button"
                    onClick={() => {
                      onCreateFlashcard(
                        annotation.noteText
                          ? `${resolvedText}\n\nNote: ${annotation.noteText}`
                          : resolvedText,
                        annotation.pageNumber
                      );
                      onClose();
                    }}
                    className="relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15 whitespace-nowrap"
                  >
                    <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Make Card</span>
                  </button>
                )}
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteAnnotation(annotation.id);
                      onClose();
                    }}
                    className="relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 eink:text-black eink-dark:text-white hover:bg-rose-50 dark:hover:bg-rose-950/30 eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15 whitespace-nowrap"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                )}
              </div>
            </div>

            {/* Right Column: Unified Clinical Note + Study Note + Close */}
            <div className="col-span-7 min-w-0 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white">
                  Clinical Note
                </span>
                <div className="flex items-center gap-1.5">
                  {onSendToStudyNote && !editingNote && (
                    <button
                      type="button"
                      data-testid="inspector-send-to-note-btn"
                      onClick={() => handleSendToStudy()}
                      className={studyChipClass}
                    >
                      <NotebookPen className="w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-current eink-dark:text-current" aria-hidden="true" />
                      <span>Study Note</span>
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label="Close annotation detail"
                    onClick={onClose}
                    className="vade-icon-btn shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {editingNote && canEdit ? (
                <form onSubmit={handleSaveNote} className="space-y-2">
                  <MarkdownFormatToolbar
                    textareaRef={noteInputRef}
                    value={noteDraft}
                    onChange={setNoteDraft}
                    preview={previewNote}
                    onTogglePreview={() => setPreviewNote((p) => !p)}
                    compact
                    testIdPrefix="inspector-note-md"
                  />
                  {previewNote ? (
                    <div className="min-h-[72px] max-h-32 overflow-y-auto overscroll-contain rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black px-3 py-2 text-xs text-[var(--vade-ink)] eink:text-black eink-dark:text-white">
                      {noteDraft.trim() ? (
                        <MarkdownRichText text={noteDraft} variant="note" />
                      ) : (
                        <p className="text-[var(--vade-ink-muted)] eink:text-neutral-700 eink-dark:text-neutral-400 italic">
                          Nothing to preview yet.
                        </p>
                      )}
                    </div>
                  ) : (
                    <textarea
                      ref={noteInputRef}
                      {...PROSE_IME_PROPS}
                      rows={3}
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      placeholder="Add clinical pearl, Markdown list, or | comparison | table |..."
                      aria-label="Clinical note for highlight"
                      data-testid="inspector-note-input"
                      className="w-full rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black px-3 py-2 text-sm text-[var(--vade-ink)] eink:text-black eink-dark:text-white placeholder:text-[var(--vade-ink-muted)] eink:placeholder:text-neutral-600 eink-dark:placeholder:text-white/50 focus:outline-hidden focus:ring-2 focus:ring-[var(--vade-accent-ring)] eink-dark:focus:ring-white/40"
                    />
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      {onSendToStudyNote && (
                        <button
                          type="button"
                          data-testid="inspector-send-to-note-btn"
                          onClick={() => handleSendToStudy(noteDraft)}
                          className={studyChipClass}
                        >
                          <NotebookPen className="w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-current eink-dark:text-current" aria-hidden="true" />
                          <span>Study Note</span>
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setNoteDraft(annotation.noteText ?? '');
                          setPreviewNote(false);
                          setEditingNote(false);
                        }}
                        className="vade-btn-ghost text-xs"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        data-testid="inspector-note-save"
                        className="vade-btn-primary text-xs"
                      >
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Save Note</span>
                      </button>
                    </div>
                  </div>
                </form>
              ) : annotation.noteText ? (
                <div
                  data-testid="inspector-saved-note"
                  className="rounded-xl bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-black eink-dark:border-white px-3 py-2 text-xs text-[var(--vade-ink)] eink:text-black eink-dark:text-white max-h-36 overflow-y-auto overscroll-contain space-y-1"
                >
                  <MarkdownRichText text={annotation.noteText} variant="note" />
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-[var(--vade-border)] eink:border-black eink-dark:border-white px-3 py-3 text-xs text-[var(--vade-ink-muted)] eink:text-neutral-800 eink-dark:text-neutral-300">
                  {canEdit
                    ? 'Tap Add Note on the left to attach a clinical pearl or send it to a Study Note.'
                    : 'Embedded PDF highlight (read-only).'}
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    const bottomStyle: React.CSSProperties | undefined = manualCoords
      ? { left: `${manualCoords.left}px`, top: `${manualCoords.top}px` }
      : isKeyboardOpen
      ? { bottom: `${bottomInset + 8}px` }
      : undefined;

    const bottomPositionClass = bottomStyle
      ? ''
      : wordPacerEnabled
      ? chromeVisible
        ? 'bottom-[calc(132px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]'
        : 'bottom-[calc(78px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]'
      : chromeVisible
      ? 'bottom-[calc(68px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]'
      : 'bottom-[calc(16px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]';

    return (
      <div
        ref={inspectorRef}
        data-testid="highlight-inspector"
        data-annotation-color={annotation.color}
        data-floating-moved={manualCoords ? 'true' : 'false'}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        style={bottomStyle}
        className={`fixed ${bottomPositionClass} ${
          manualCoords
            ? 'w-[min(28rem,calc(100vw-20px))]'
            : 'left-4 right-4 sm:left-1/2 sm:-translate-x-1/2 sm:w-full sm:max-w-md'
        } z-50 vade-vv-modal-max-h overflow-y-auto overscroll-contain rounded-2xl bg-[var(--vade-surface-card)]/96 eink:bg-white eink-dark:bg-black text-[var(--vade-ink)] eink:text-black eink-dark:text-white border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white px-4 pt-1.5 pb-4 shadow-xl backdrop-blur-md eink:shadow-none eink-dark:shadow-none space-y-3 ${
          isDragging ? 'transition-none select-none' : 'vade-popover-in'
        }`}
      >
        {/* Drag Handle + Passage Header */}
        <div
          role="group"
          aria-label="Drag to move floating annotation window"
          title="Drag to move window (double-tap to re-anchor)"
          data-testid="inspector-window-drag-handle"
          onPointerDown={handleDragPointerDown}
          onDoubleClick={resetPosition}
          className="space-y-1 cursor-grab active:cursor-grabbing touch-none select-none"
        >
          <div className="flex justify-center pt-0.5" aria-hidden="true">
            <span className="w-9 h-1 rounded-full bg-[var(--vade-border-strong)] eink:bg-black eink-dark:bg-white opacity-70" />
          </div>
          <div className="flex items-start justify-between gap-2.5">
            <GripHorizontal
              className="w-3.5 h-3.5 mt-0.5 text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-medium text-[var(--vade-ink-muted)] eink:text-neutral-700 eink-dark:text-white/75">
                {sourceLabel}
              </p>
              <p className="mt-1 text-sm text-[var(--vade-ink)] eink:text-black eink-dark:text-white line-clamp-3">
                {summaryText}
              </p>
            </div>
            <button
              type="button"
              aria-label="Close annotation detail"
              onClick={onClose}
              className="vade-icon-btn shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 1-Tap Recolor Palette */}
        {canEdit && (
          <div className="flex items-center justify-between gap-2 pt-0.5">
            <span className="text-[11px] font-medium text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white">
              Color
            </span>
            <div className="flex items-center gap-2">
              {(Object.keys(HIGHLIGHT_STYLES) as HighlightColor[]).map((col) => {
                const selected = annotation.color === col;
                return (
                  <button
                    key={col}
                    type="button"
                    data-testid={`inspector-color-${col}`}
                    aria-label={`Change color to ${HIGHLIGHT_STYLES[col].label}`}
                    aria-pressed={selected}
                    onClick={() => handleRecolor(col)}
                    className={`w-7 h-7 rounded-full ${HIGHLIGHT_STYLES[col].swatch} border border-black/15 dark:border-white/20 eink:border-black/40 eink-dark:border-white/50 transition-transform ${
                      selected
                        ? 'ring-2 ring-offset-2 ring-[var(--vade-ink)] ring-offset-[var(--vade-surface-card)] eink:ring-black eink:ring-offset-white eink-dark:ring-white eink-dark:ring-offset-black scale-110'
                        : 'opacity-75 hover:opacity-100'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* Unified Clinical Note Display / Editor (+ Study Note) */}
        {editingNote && canEdit ? (
          <form onSubmit={handleSaveNote} className="space-y-2">
            <MarkdownFormatToolbar
              textareaRef={noteInputRef}
              value={noteDraft}
              onChange={setNoteDraft}
              preview={previewNote}
              onTogglePreview={() => setPreviewNote((p) => !p)}
              compact
              testIdPrefix="inspector-note-md"
            />
            {previewNote ? (
              <div className="min-h-[76px] max-h-48 overflow-y-auto overscroll-contain rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black px-3 py-2 text-xs text-[var(--vade-ink)] eink:text-black eink-dark:text-white">
                {noteDraft.trim() ? (
                  <MarkdownRichText text={noteDraft} variant="note" />
                ) : (
                  <p className="text-[var(--vade-ink-muted)] eink:text-neutral-700 eink-dark:text-neutral-400 italic">
                    Nothing to preview yet.
                  </p>
                )}
              </div>
            ) : (
              <textarea
                ref={noteInputRef}
                {...PROSE_IME_PROPS}
                rows={3}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder="Add clinical pearl, Markdown list, or | comparison | table |..."
                aria-label="Clinical note for highlight"
                data-testid="inspector-note-input"
                className="w-full rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black px-3 py-2 text-xs text-[var(--vade-ink)] eink:text-black eink-dark:text-white placeholder:text-[var(--vade-ink-muted)] eink:placeholder:text-neutral-600 eink-dark:placeholder:text-white/50 focus:outline-hidden focus:ring-2 focus:ring-[var(--vade-accent-ring)] eink-dark:focus:ring-white/40"
              />
            )}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                {onSendToStudyNote && (
                  <button
                    type="button"
                    data-testid="inspector-send-to-note-btn"
                    onClick={() => handleSendToStudy(noteDraft)}
                    className={studyChipClass}
                  >
                    <NotebookPen className="w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-current eink-dark:text-current" aria-hidden="true" />
                    <span>Study Note</span>
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setNoteDraft(annotation.noteText ?? '');
                    setPreviewNote(false);
                    setEditingNote(false);
                  }}
                  className="vade-btn-ghost text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  data-testid="inspector-note-save"
                  className="vade-btn-primary text-xs"
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Save Note</span>
                </button>
              </div>
            </div>
          </form>
        ) : annotation.noteText ? (
          <div
            data-testid="inspector-saved-note"
            className="rounded-xl bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-black eink-dark:border-white px-3 py-2 text-xs text-[var(--vade-ink)] eink:text-black eink-dark:text-white max-h-52 overflow-y-auto overscroll-contain space-y-1.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white">
                Clinical Note
              </span>
              {onSendToStudyNote && (
                <button
                  type="button"
                  data-testid="inspector-send-to-note-btn"
                  onClick={() => handleSendToStudy()}
                  className={studyChipClass}
                >
                  <NotebookPen className="w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-current eink-dark:text-current" aria-hidden="true" />
                  <span>Study Note</span>
                </button>
              )}
            </div>
            <MarkdownRichText text={annotation.noteText} variant="note" />
          </div>
        ) : null}

        {/* Action Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white/40">
          <div className="flex items-center gap-1.5 flex-wrap">
            {canEdit && !editingNote && (
              <button
                type="button"
                data-testid="inspector-edit-note-btn"
                onClick={() => setEditingNote(true)}
                className="relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] eink-dark:hover:bg-white/15 whitespace-nowrap"
              >
                <StickyNote className="w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-current eink-dark:text-current" aria-hidden="true" />
                <span>{annotation.noteText ? 'Edit Note' : 'Add Note'}</span>
              </button>
            )}
            {!canEdit && onSendToStudyNote && (
              <button
                type="button"
                data-testid="inspector-send-to-note-btn"
                onClick={() => handleSendToStudy()}
                className={studyChipClass}
              >
                <NotebookPen className="w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-current eink-dark:text-current" aria-hidden="true" />
                <span>Study Note</span>
              </button>
            )}
            {annotation.kind !== 'ink' && (
              <button
                type="button"
                onClick={() => {
                  onCreateFlashcard(
                    annotation.noteText
                      ? `${resolvedText}\n\nNote: ${annotation.noteText}`
                      : resolvedText,
                    annotation.pageNumber
                  );
                  onClose();
                }}
                className="relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] eink-dark:hover:bg-white/15 whitespace-nowrap"
              >
                <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Make Flashcard</span>
              </button>
            )}
          </div>
          {canEdit && (
            <button
              type="button"
              onClick={() => {
                onDeleteAnnotation(annotation.id);
                onClose();
              }}
              className="relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 eink:text-black eink-dark:text-white hover:bg-rose-50 dark:hover:bg-rose-950/30 eink-dark:hover:bg-white/15 whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Remove</span>
            </button>
          )}
        </div>
      </div>
    );
  }
);

ReaderAnnotationInspector.displayName = 'ReaderAnnotationInspector';
