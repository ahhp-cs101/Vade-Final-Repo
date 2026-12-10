import React, { useEffect, useRef, useState } from 'react';
import { Check, MessageSquarePlus, NotebookPen, StickyNote, Trash2, X } from 'lucide-react';
import type { HighlightColor, PdfAnnotation } from '../../types/vade';
import { HIGHLIGHT_STYLES } from './highlightPalette';
import { MarkdownRichText } from '../MarkdownRichText';
import { MarkdownFormatToolbar } from '../MarkdownFormatToolbar';
import { PROSE_IME_PROPS, useKeyboardViewport } from '../../lib/keyboardViewport';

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
  onSendToStudyNote?: (annotation: PdfAnnotation, resolvedText: string) => void;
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
    const noteInputRef = useRef<HTMLTextAreaElement>(null);
    const { isCompactLandscape, isKeyboardOpen, bottomInset } = useKeyboardViewport();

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

      return (
        <div
          data-testid="highlight-inspector"
          data-annotation-color={annotation.color}
          onClick={(e) => e.stopPropagation()}
          style={{ bottom: `${landscapeBottom}px` }}
          className="fixed left-2 right-2 mx-auto max-w-4xl z-50 vade-vv-sheet-max-h overflow-y-auto overscroll-contain rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-3.5 shadow-xl eink:shadow-none eink-dark:shadow-none vade-popover-in"
        >
          <div className="grid grid-cols-12 gap-3 items-start">
            {/* Left Column: Passage Context, Color Swatches, Quick Actions */}
            <div className="col-span-5 space-y-2.5 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-white/75 truncate">
                    {sourceLabel}
                  </p>
                  <p className="mt-1 text-xs text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white line-clamp-3 leading-relaxed">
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
                        className={`w-6 h-6 rounded-full ${HIGHLIGHT_STYLES[col].swatch} eink:border eink:border-black/40 eink-dark:border eink-dark:border-white/50 transition-transform ${
                          selected
                            ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-[#14191F] eink:ring-black eink-dark:ring-white eink-dark:ring-offset-black scale-110'
                            : 'opacity-75 hover:opacity-100'
                        }`}
                      />
                    );
                  })}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white/40">
                {canEdit && !editingNote && (
                  <button
                    type="button"
                    data-testid="inspector-edit-note-btn"
                    onClick={() => setEditingNote(true)}
                    className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15 whitespace-nowrap"
                  >
                    <StickyNote className="w-3.5 h-3.5" aria-hidden="true" />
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
                    className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15 whitespace-nowrap"
                  >
                    <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Make Card</span>
                  </button>
                )}
                {onSendToStudyNote && (
                  <button
                    type="button"
                    data-testid="inspector-send-to-note-btn"
                    onClick={() => onSendToStudyNote(annotation, resolvedText)}
                    className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15 whitespace-nowrap"
                  >
                    <NotebookPen className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>To Study</span>
                  </button>
                )}
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteAnnotation(annotation.id);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 eink:text-black eink-dark:text-white hover:bg-rose-50 dark:hover:bg-rose-950/30 eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15 whitespace-nowrap"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                )}
              </div>
            </div>

            {/* Right Column: Note Editor / Preview + Close */}
            <div className="col-span-7 min-w-0 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white">
                  Clinical Note
                </span>
                <button
                  type="button"
                  aria-label="Close annotation detail"
                  onClick={onClose}
                  className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white eink:text-black eink:hover:bg-neutral-100 eink-dark:text-white eink-dark:hover:bg-white/15 shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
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
                    <div className="min-h-[72px] max-h-32 overflow-y-auto overscroll-contain rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black px-3 py-2 text-xs text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white">
                      {noteDraft.trim() ? (
                        <MarkdownRichText text={noteDraft} variant="note" />
                      ) : (
                        <p className="text-slate-400 dark:text-slate-500 eink:text-neutral-700 eink-dark:text-neutral-400 italic">Nothing to preview yet.</p>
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
                      className="w-full rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black px-3 py-2 text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 eink-dark:placeholder:text-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#1E4D45]/35 eink-dark:focus:ring-white/40"
                    />
                  )}
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setNoteDraft(annotation.noteText ?? '');
                        setPreviewNote(false);
                        setEditingNote(false);
                      }}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white/80 hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15 whitespace-nowrap"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      data-testid="inspector-note-save"
                      className="inline-flex items-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-lg bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold whitespace-nowrap"
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Save Note</span>
                    </button>
                  </div>
                </form>
              ) : annotation.noteText ? (
                <div
                  data-testid="inspector-saved-note"
                  className="rounded-xl bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200/80 dark:border-[#232B35] eink:border-black eink-dark:border-white px-3 py-2 text-xs text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white max-h-36 overflow-y-auto overscroll-contain space-y-1"
                >
                  <MarkdownRichText text={annotation.noteText} variant="note" />
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white px-3 py-3 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300">
                  {canEdit
                    ? 'Tap Add Note on the left to attach a clinical pearl or Markdown table.'
                    : 'Embedded PDF highlight (read-only).'}
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    const bottomStyle: React.CSSProperties | undefined = isKeyboardOpen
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
        data-testid="highlight-inspector"
        data-annotation-color={annotation.color}
        onClick={(e) => e.stopPropagation()}
        style={bottomStyle}
        className={`fixed ${bottomPositionClass} left-4 right-4 sm:left-1/2 sm:-translate-x-1/2 sm:w-full sm:max-w-md z-50 vade-vv-modal-max-h overflow-y-auto overscroll-contain rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-4 shadow-xl eink:shadow-none eink-dark:shadow-none space-y-3 vade-popover-in`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-white/75">
              {sourceLabel}
            </p>
            <p className="mt-1 text-sm text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white line-clamp-3">
              {summaryText}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close annotation detail"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:min-w-[38px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white eink:text-black eink:hover:bg-neutral-100 eink:hover:text-black eink-dark:text-white eink-dark:hover:bg-white/15 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 1-Tap Recolor Palette */}
        {canEdit && (
          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white">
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
                    className={`w-7 h-7 rounded-full ${HIGHLIGHT_STYLES[col].swatch} eink:border eink:border-black/40 eink-dark:border eink-dark:border-white/50 transition-transform ${
                      selected
                        ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-[#14191F] eink:ring-black eink-dark:ring-white eink-dark:ring-offset-black scale-110'
                        : 'opacity-75 hover:opacity-100'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* Inline Clinical Note Display / Editor */}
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
              <div className="min-h-[76px] max-h-48 overflow-y-auto overscroll-contain rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black px-3 py-2 text-xs text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white">
                {noteDraft.trim() ? (
                  <MarkdownRichText text={noteDraft} variant="note" />
                ) : (
                  <p className="text-slate-400 dark:text-slate-500 eink:text-neutral-700 eink-dark:text-neutral-400 italic">Nothing to preview yet.</p>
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
                className="w-full rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black px-3 py-2 text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 eink-dark:placeholder:text-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#1E4D45]/35 eink-dark:focus:ring-white/40"
              />
            )}
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setNoteDraft(annotation.noteText ?? '');
                  setPreviewNote(false);
                  setEditingNote(false);
                }}
                className="min-h-[40px] sm:min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white/80 hover:bg-slate-100 dark:hover:bg-[#1D252F] eink-dark:hover:bg-white/15 whitespace-nowrap"
              >
                Cancel
              </button>
              <button
                type="submit"
                data-testid="inspector-note-save"
                className="inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-[38px] px-4 py-2 rounded-lg bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold whitespace-nowrap"
              >
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Save Note</span>
              </button>
            </div>
          </form>
        ) : annotation.noteText ? (
          <div
            data-testid="inspector-saved-note"
            className="rounded-xl bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200/80 dark:border-[#232B35] eink:border-black eink-dark:border-white px-3 py-2 text-xs text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white max-h-52 overflow-y-auto overscroll-contain space-y-1"
          >
            <span className="block font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white">
              Note
            </span>
            <MarkdownRichText text={annotation.noteText} variant="note" />
          </div>
        ) : null}

        {/* Action Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white/40">
          <div className="flex items-center gap-1.5">
            {canEdit && !editingNote && (
              <button
                type="button"
                data-testid="inspector-edit-note-btn"
                onClick={() => setEditingNote(true)}
                className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink-dark:hover:bg-white/15 whitespace-nowrap"
              >
                <StickyNote className="w-3.5 h-3.5" aria-hidden="true" />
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
                className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink-dark:hover:bg-white/15 whitespace-nowrap"
              >
                <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Make Flashcard</span>
              </button>
            )}
            {onSendToStudyNote && (
              <button
                type="button"
                data-testid="inspector-send-to-note-btn"
                onClick={() => onSendToStudyNote(annotation, resolvedText)}
                className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink-dark:hover:bg-white/15 whitespace-nowrap"
              >
                <NotebookPen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Study Note</span>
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
              className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 eink:text-black eink-dark:text-white hover:bg-rose-50 dark:hover:bg-rose-950/30 eink-dark:hover:bg-white/15 whitespace-nowrap"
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
