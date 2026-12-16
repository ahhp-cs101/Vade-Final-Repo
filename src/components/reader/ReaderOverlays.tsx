import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeftRight, Crop, ListTree, NotebookPen, X } from 'lucide-react';
import type {
  ConfidenceLevel,
  ImageOcclusionMask,
  TextbookMeta,
  TopicSection,
} from '../../types/vade';
import type { OcclusionCardMode } from '../../lib/imageOcclusion';
import { isNativeAndroid } from '../../lib/nativeSafBridge';
import { useDialogFocus } from '../../lib/focusManagement';
import { useScrollLock } from '../../lib/scrollLock';
import { VirtualizedTocList } from '../VirtualizedTocList';
import { ImageOcclusionEditor } from '../ImageOcclusionEditor';
import { UnifiedMarkdownEditor } from '../noteEditor/UnifiedMarkdownEditor';
import { PROSE_IME_PROPS, useKeyboardViewport } from '../../lib/keyboardViewport';

function useIsCompactViewport(): boolean {
  const [compact, setCompact] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1024 : true
  );
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const onResize = () => setCompact(window.innerWidth < 1024);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return compact;
}

export interface ReaderSnipDraft {
  blob: Blob;
  previewUrl: string;
  mimeType: string;
  sizeBytes: number;
}

export interface ReaderTocPanelProps {
  open: boolean;
  book: TextbookMeta;
  currentTopic: TopicSection | undefined;
  bookProgress: {
    completedCount: number;
    totalTopics: number;
    overallPercent: number;
  };
  onClose: () => void;
  onSelectTopic: (topic: TopicSection) => void;
  onToggleTopicComplete?: (topic: TopicSection) => void;
  onMarkTopicUnread?: (topic: TopicSection) => void;
  onExcludeTopic: (bookId: string, topicId: string) => void;
  onEditToc?: () => void;
  onNotice: (msg: string) => void;
}

export const ReaderTocPanel: React.FC<ReaderTocPanelProps> = ({
  open,
  book,
  currentTopic,
  bookProgress,
  onClose,
  onSelectTopic,
  onToggleTopicComplete,
  onMarkTopicUnread,
  onExcludeTopic,
  onEditToc,
  onNotice,
}) => {
  const isCompactViewport = useIsCompactViewport();
  const panelRef = useRef<HTMLDivElement>(null);
  useScrollLock(open && isCompactViewport);
  useDialogFocus(open && isCompactViewport, { containerRef: panelRef });

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal={isCompactViewport ? 'true' : undefined}
      aria-label="Textbook Table of Contents"
      data-testid="reader-toc-panel"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs overscroll-none lg:static lg:inset-auto lg:z-20 lg:w-80 lg:shrink-0 lg:bg-transparent lg:backdrop-blur-none lg:block vade-backdrop-in lg:animate-none"
    >
      <div
        ref={panelRef}
        className="w-full max-w-sm lg:max-w-none h-full rounded-l-2xl lg:rounded-l-none lg:rounded-r-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border-l lg:border-l-0 lg:border-r border-[var(--vade-border)] eink:border-black eink-dark:border-white flex flex-col overflow-hidden vade-drawer-right lg:vade-drawer-left"
      >
        <div className="pt-safe border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white">
          <div className="px-5 pt-4 pb-2.5 flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate pr-1">
              Contents · {book.title}
            </h2>
            <button
              type="button"
              aria-label="Close table of contents"
              onClick={onClose}
              className="vade-icon-btn shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          {(bookProgress.totalTopics > 0 || onEditToc) && (
            <div className="px-5 pb-3.5 space-y-2.5">
              {bookProgress.totalTopics > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300">
                    <span className="font-mono-num">
                      {bookProgress.completedCount} / {bookProgress.totalTopics} topics completed
                    </span>
                    <span className="font-mono-num font-medium text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white">
                      {bookProgress.overallPercent}% complete
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label="Overall textbook completion"
                    aria-valuenow={bookProgress.overallPercent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="h-1.5 w-full rounded-full bg-slate-200/80 dark:bg-[#1E252D] eink:bg-white eink:border eink:border-black eink-dark:bg-black eink-dark:border eink-dark:border-white overflow-hidden"
                  >
                    <div
                      className="h-full rounded-full bg-[var(--vade-accent)] eink:bg-black eink-dark:bg-white transition-all duration-300"
                      style={{ width: `${bookProgress.overallPercent}%` }}
                    />
                  </div>
                </div>
              )}
              {onEditToc && (
                <div className="flex items-center justify-end">
                  <button
                    type="button"
                    data-testid="edit-toc-btn"
                    onClick={onEditToc}
                    className="vade-btn-secondary text-xs"
                  >
                    <ListTree className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Detect / Edit TOC</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
        <VirtualizedTocList
          topics={book.topics}
          visitedPages={book.visitedPages}
          activeTopicId={currentTopic?.id}
          onToggleTopicComplete={onToggleTopicComplete}
          onMarkTopicUnread={onMarkTopicUnread}
          onSelectTopic={(t) => {
            onSelectTopic(t);
            if (typeof window !== 'undefined' && window.innerWidth < 1024) {
              onClose();
            }
          }}
        />
        {currentTopic && !currentTopic.excluded && (
          <div className="p-4 pb-[calc(1rem+max(0px,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] border-t border-[var(--vade-border)] eink:border-black eink-dark:border-white">
            <button
              type="button"
              onClick={() => {
                onExcludeTopic(book.id, currentTopic.id);
                if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                  onClose();
                }
                onNotice(`Excluded "${currentTopic.title}" from future recommendations`);
              }}
              className="w-full min-h-[38px] px-3.5 py-2 rounded-lg border border-rose-200 dark:border-rose-900/60 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-xs font-medium text-rose-700 dark:text-rose-400 eink:text-black eink-dark:text-white hover:bg-rose-50 dark:hover:bg-rose-950/30 eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 transition-colors"
            >
              Not a study topic — Exclude &ldquo;{currentTopic.title}&rdquo;
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export interface ReaderCardComposerModalProps {
  open: boolean;
  bookTitle: string;
  currentTopicTitle: string | undefined;
  pageNumber: number;
  snipDraft: ReaderSnipDraft | null;
  occlusionMasks: ImageOcclusionMask[];
  onChangeOcclusionMasks: (next: ImageOcclusionMask[]) => void;
  occlusionCardMode: OcclusionCardMode;
  onChangeOcclusionCardMode: (mode: OcclusionCardMode) => void;
  cardFront: string;
  onChangeCardFront: (value: string) => void;
  cardBack: string;
  onChangeCardBack: (value: string) => void;
  cardError: string;
  onClearCardError: () => void;
  cardSaving: boolean;
  onSaveSnipToNote?: () => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const ReaderCardComposerModal: React.FC<ReaderCardComposerModalProps> = ({
  open,
  bookTitle,
  currentTopicTitle,
  pageNumber,
  snipDraft,
  occlusionMasks,
  onChangeOcclusionMasks,
  occlusionCardMode,
  onChangeOcclusionCardMode,
  cardFront,
  onChangeCardFront,
  cardBack,
  onChangeCardBack,
  cardError,
  onClearCardError,
  cardSaving,
  onSaveSnipToNote,
  onClose,
  onSubmit,
}) => {
  const isCompactViewport = useIsCompactViewport();
  const { isCompactLandscape, isKeyboardOpen, bottomInset } = useKeyboardViewport();
  const formRef = useRef<HTMLFormElement>(null);
  useScrollLock(open && isCompactViewport);
  useDialogFocus(open && isCompactViewport, { containerRef: formRef });

  if (!open) return null;

  const frontField = (
    <div className="space-y-1.5 min-w-0">
      <label
        htmlFor="reader-card-front"
        className="block text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"
      >
        Question / Clinical Prompt
      </label>
      <UnifiedMarkdownEditor
        editorKey={`reader-card-front:${pageNumber}:${currentTopicTitle || ''}`}
        density="compact"
        defaultMode="edit"
        textareaId="reader-card-front"
        value={cardFront}
        onChange={(next) => {
          onChangeCardFront(next);
          onClearCardError();
        }}
        rows={isCompactLandscape ? 3 : cardFront.includes('\n') ? 4 : 2}
        renderVariant="compact"
        clozeMode="masked"
        noteTitle="Question / Clinical Prompt"
        placeholder="Prompt (supports Markdown, {{c1::cloze}}, / commands & | tables |)..."
        ariaLabel="Question or clinical prompt"
        testIdPrefix="reader-card-front-md"
      />
    </div>
  );

  const backField = (
    <div className="space-y-1.5 min-w-0">
      <label
        htmlFor="reader-card-back"
        className="block text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"
      >
        {snipDraft && occlusionMasks.length > 0
          ? 'Additional Pearl / Notes (Optional)'
          : 'Answer / Pearl'}
      </label>
      <UnifiedMarkdownEditor
        editorKey={`reader-card-back:${pageNumber}:${currentTopicTitle || ''}`}
        density="compact"
        defaultMode="edit"
        textareaId="reader-card-back"
        value={cardBack}
        onChange={(next) => {
          onChangeCardBack(next);
          onClearCardError();
        }}
        rows={isCompactLandscape ? 3 : cardBack.includes('\n') ? 4 : snipDraft ? 2 : 3}
        renderVariant="compact"
        clozeMode="plain"
        noteTitle="Answer / Pearl"
        placeholder={
          snipDraft && occlusionMasks.length > 0
            ? 'Optional Markdown pearl, / callout, or table shown on reveal...'
            : 'Key dose, Markdown list, / commands, or | comparison | table |...'
        }
        ariaLabel="Answer or pearl"
        testIdPrefix="reader-card-back-md"
      />
    </div>
  );

  const actionButtons = (
    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
      <button
        type="button"
        onClick={() => {
          const prevFront = cardFront;
          onChangeCardFront(cardBack);
          onChangeCardBack(prevFront);
        }}
        className="vade-btn-ghost text-xs shrink-0"
      >
        <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Swap</span>
      </button>
      <div className="flex flex-wrap items-center justify-end gap-2">
        {snipDraft && onSaveSnipToNote && (
          <button
            type="button"
            disabled={cardSaving}
            onClick={onSaveSnipToNote}
            data-testid="reader-snip-send-to-note-btn"
            className="vade-btn-secondary text-xs shrink-0"
          >
            <NotebookPen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Save to Note</span>
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          className="vade-btn-secondary text-xs shrink-0"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={cardSaving}
          className="vade-btn-primary text-xs shrink-0 eink:disabled:opacity-100 eink:disabled:bg-white eink:disabled:text-neutral-700 eink:disabled:border-[1.5px] eink:disabled:border-dashed eink:disabled:border-black eink-dark:disabled:opacity-100 eink-dark:disabled:bg-black eink-dark:disabled:text-neutral-300 eink-dark:disabled:border-[1.5px] eink-dark:disabled:border-dashed eink-dark:disabled:border-white"
        >
          {cardSaving
            ? 'Saving...'
            : snipDraft && occlusionMasks.length >= 2 && occlusionCardMode === 'one_per_mask'
              ? `Save ${occlusionMasks.length} Cards`
              : 'Save to Deck'}
        </button>
      </div>
    </div>
  );

  return (
    <div
      role="dialog"
      aria-modal={isCompactViewport ? 'true' : undefined}
      aria-labelledby="create-card-title"
      data-testid="reader-card-composer"
      onClick={(e) => {
        if (e.target === e.currentTarget && isCompactViewport) onClose();
      }}
      style={isCompactViewport && isKeyboardOpen && bottomInset > 0 ? { paddingBottom: `${bottomInset}px` } : undefined}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs overscroll-none p-0 sm:p-3 lg:static lg:inset-auto lg:z-20 lg:w-96 lg:shrink-0 lg:bg-transparent lg:backdrop-blur-none lg:p-0 lg:block lg:h-full vade-backdrop-in lg:animate-none"
    >
      <form
        ref={formRef}
        onSubmit={onSubmit}
        className={`w-full ${
          isCompactLandscape ? 'sm:max-w-4xl px-4 pt-3 pb-3 space-y-2.5' : 'sm:max-w-lg px-6 pt-6 pb-safe-sheet space-y-4'
        } lg:max-w-none lg:h-full lg:max-h-none lg:px-6 lg:pt-6 lg:pb-6 lg:space-y-4 rounded-t-3xl sm:rounded-2xl lg:rounded-r-none lg:rounded-l-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white lg:border-0 lg:border-l shadow-2xl lg:shadow-none vade-vv-modal-max-h overflow-y-auto overscroll-contain vade-sheet-up sm:vade-modal-in lg:vade-drawer-right`}
      >
        {!isCompactLandscape && (
          <div className="sm:hidden flex justify-center -mt-3 pb-1" aria-hidden="true">
            <span className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600 eink:bg-black eink-dark:bg-white" />
          </div>
        )}

        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2
              id="create-card-title"
              className={`font-display ${
                isCompactLandscape ? 'text-base' : 'text-lg'
              } font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate`}
            >
              {snipDraft ? 'Diagram & Image Occlusion Card' : 'Capture Clinical Pearl'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate">
              {bookTitle} · {currentTopicTitle ?? `Page ${pageNumber}`} · p. {pageNumber}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close card modal"
            onClick={onClose}
            className="vade-icon-btn shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isCompactLandscape ? (
          snipDraft ? (
            <div className="grid grid-cols-12 gap-3.5 items-start">
              <div className="col-span-5 min-w-0">
                <ImageOcclusionEditor
                  imageUrl={snipDraft.previewUrl}
                  imageSizeBytes={snipDraft.sizeBytes}
                  imageMimeType={snipDraft.mimeType}
                  masks={occlusionMasks}
                  onChangeMasks={(next) => {
                    onChangeOcclusionMasks(next);
                    onClearCardError();
                  }}
                  cardMode={occlusionCardMode}
                  onChangeCardMode={onChangeOcclusionCardMode}
                />
              </div>
              <div className="col-span-7 min-w-0 space-y-2.5">
                {frontField}
                {backField}
                {cardError && (
                  <p className="text-xs text-rose-600 dark:text-rose-400 eink:text-black eink-dark:text-white font-semibold">
                    {cardError}
                  </p>
                )}
                {actionButtons}
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-3.5 items-start">
                {frontField}
                {backField}
              </div>
              {cardError && (
                <p className="text-xs text-rose-600 dark:text-rose-400 eink:text-black eink-dark:text-white font-semibold">
                  {cardError}
                </p>
              )}
              {actionButtons}
            </div>
          )
        ) : (
          <>
            {snipDraft && (
              <ImageOcclusionEditor
                imageUrl={snipDraft.previewUrl}
                imageSizeBytes={snipDraft.sizeBytes}
                imageMimeType={snipDraft.mimeType}
                masks={occlusionMasks}
                onChangeMasks={(next) => {
                  onChangeOcclusionMasks(next);
                  onClearCardError();
                }}
                cardMode={occlusionCardMode}
                onChangeCardMode={onChangeOcclusionCardMode}
              />
            )}

            {frontField}
            {backField}

            {cardError && (
              <p className="text-xs text-rose-600 dark:text-rose-400 eink:text-black eink-dark:text-white font-semibold">
                {cardError}
              </p>
            )}

            {actionButtons}
          </>
        )}
      </form>
    </div>
  );
};

export interface ReaderCompleteSectionModalProps {
  open: boolean;
  currentTopic: TopicSection | undefined;
  topicCardsCount: number;
  quickPearlFront: string;
  onChangeQuickPearlFront: (val: string) => void;
  quickPearlBack: string;
  onChangeQuickPearlBack: (val: string) => void;
  selectedConfidence: ConfidenceLevel;
  onSelectConfidence: (level: ConfidenceLevel) => void;
  completeError: string;
  onClearCompleteError: () => void;
  onClose: () => void;
  onConfirm: () => void;
}

export const ReaderCompleteSectionModal: React.FC<ReaderCompleteSectionModalProps> = ({
  open,
  currentTopic,
  topicCardsCount,
  quickPearlFront,
  onChangeQuickPearlFront,
  quickPearlBack,
  onChangeQuickPearlBack,
  selectedConfidence,
  onSelectConfidence,
  completeError,
  onClearCompleteError,
  onClose,
  onConfirm,
}) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const { isCompactLandscape, isKeyboardOpen, bottomInset } = useKeyboardViewport();
  useScrollLock(Boolean(open && currentTopic));
  useDialogFocus(Boolean(open && currentTopic), { containerRef: panelRef });

  if (!open || !currentTopic) return null;

  const takeawayBlock =
    topicCardsCount > 0 ? (
      <div className="rounded-xl bg-[var(--vade-accent-soft)] eink:bg-white eink-dark:bg-black border border-[var(--vade-accent-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-4 text-xs text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white">
        <span className="font-semibold">Active recall satisfied:</span> {topicCardsCount}{' '}
        clinical pearl{topicCardsCount === 1 ? '' : 's'} captured for this topic.
      </div>
    ) : (
      <div className="space-y-2.5 rounded-xl bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-3.5">
        <p className="text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white">
          Optional takeaway flashcard (leave blank to mark complete directly):
        </p>
        <div>
          <label
            htmlFor="quick-pearl-front"
            className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300"
          >
            Question / Clinical Cue
          </label>
          <input
            id="quick-pearl-front"
            type="text"
            {...PROSE_IME_PROPS}
            value={quickPearlFront}
            onChange={(e) => {
              onChangeQuickPearlFront(e.target.value);
              onClearCompleteError();
            }}
            placeholder="e.g. First-line step for sudden desaturation during OLV?"
            className="mt-1 w-full min-h-[42px] px-3 rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400"
          />
        </div>
        <div className="space-y-1.5 min-w-0">
          <label
            htmlFor="quick-pearl-back"
            className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300"
          >
            Takeaway / Answer
          </label>
          <UnifiedMarkdownEditor
            editorKey={`quick-pearl-back:${currentTopic.id || currentTopic.title}`}
            density="compact"
            defaultMode="edit"
            textareaId="quick-pearl-back"
            value={quickPearlBack}
            onChange={(next) => {
              onChangeQuickPearlBack(next);
              onClearCompleteError();
            }}
            rows={2}
            renderVariant="compact"
            clozeMode="plain"
            noteTitle="Takeaway / Answer"
            placeholder="e.g. FiO2 1.0 and verify DLT position with fiberoptic bronchoscopy."
            ariaLabel="Takeaway or answer"
            testIdPrefix="quick-pearl-back-md"
          />
        </div>
      </div>
    );

  const confidenceBlock = (
    <div className="space-y-3">
      <div>
        <p className="text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white">
          How solid does this section feel?
        </p>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {(
            [
              { id: 'shaky', label: 'Shaky', sub: 'Revisit in ~3d' },
              { id: 'solid', label: 'Solid', sub: 'Revisit in ~14d' },
              { id: 'mastered', label: 'Mastered', sub: 'Revisit in ~45d' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSelectConfidence(opt.id)}
              className={`min-h-[48px] px-3 py-2 rounded-lg border text-center transition-colors ${
                selectedConfidence === opt.id
 ? 'border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:border-2 eink:border-black eink:bg-black eink:text-white eink-dark:border-2 eink-dark:border-white eink-dark:bg-white eink-dark:text-black'
                  : 'border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white'
              }`}
            >
              <div className="text-xs font-semibold">{opt.label}</div>
              <div className="text-[11px] opacity-75 font-mono-num">{opt.sub}</div>
            </button>
          ))}
        </div>
      </div>

      {completeError && (
        <p className="text-xs font-semibold text-rose-600 dark:text-rose-400 eink:text-black eink-dark:text-white">
          {completeError}
        </p>
      )}

      <button
        type="button"
        onClick={onConfirm}
        className="vade-btn-primary w-full !min-h-[40px] text-sm"
      >
        Mark Section Studied
      </button>
    </div>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="complete-topic-title"
      onClick={onClose}
      style={isKeyboardOpen && bottomInset > 0 ? { paddingBottom: `${bottomInset}px` } : undefined}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs overscroll-none p-0 sm:p-3 vade-backdrop-in"
    >
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${
          isCompactLandscape ? 'sm:max-w-3xl px-4 pt-3 pb-3 space-y-3' : 'sm:max-w-lg px-6 pt-6 pb-safe-sheet space-y-5'
        } rounded-t-3xl sm:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl vade-vv-modal-max-h overflow-y-auto overscroll-contain vade-sheet-up sm:vade-modal-in`}
      >
        {!isCompactLandscape && (
          <div className="sm:hidden flex justify-center -mt-3 pb-1" aria-hidden="true">
            <span className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600 eink:bg-black eink-dark:bg-white" />
          </div>
        )}

        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2
              id="complete-topic-title"
              className={`font-display ${
                isCompactLandscape ? 'text-base' : 'text-lg'
              } font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white`}
            >
              Complete Section
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate">
              {currentTopic.title} · pp. {currentTopic.startPage}–{currentTopic.endPage}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close completion dialog"
            onClick={onClose}
            className="vade-icon-btn shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isCompactLandscape ? (
          <div className="grid grid-cols-12 gap-3.5 items-start">
            <div className="col-span-7 min-w-0">{takeawayBlock}</div>
            <div className="col-span-5 min-w-0">{confidenceBlock}</div>
          </div>
        ) : (
          <>
            {takeawayBlock}
            {confidenceBlock}
          </>
        )}
      </div>
    </div>
  );
};

export interface ReaderSavePdfModalProps {
  open: boolean;
  book: TextbookMeta;
  unsavedAnnotCount: number;
  saveBusy: boolean;
  onClose: () => void;
  onEmbedAndExportPdf: () => void;
  onExportXfdf: () => void;
}

export const ReaderSavePdfModal: React.FC<ReaderSavePdfModalProps> = ({
  open,
  book,
  unsavedAnnotCount,
  saveBusy,
  onClose,
  onEmbedAndExportPdf,
  onExportXfdf,
}) => {
  const panelRef = useRef<HTMLDivElement>(null);
  useScrollLock(open);
  useDialogFocus(open, { containerRef: panelRef });

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="save-pdf-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs overscroll-none p-0 sm:p-4 vade-backdrop-in"
    >
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white px-6 pt-6 pb-safe-sheet space-y-4 shadow-2xl vade-vv-modal-max-h overflow-y-auto overscroll-contain vade-sheet-up sm:vade-modal-in"
      >
        <div className="sm:hidden flex justify-center -mt-3 pb-1 shrink-0" aria-hidden="true">
          <span className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600 eink:bg-black eink-dark:bg-white" />
        </div>

        <div className="flex items-start justify-between gap-3 shrink-0">
          <div>
            <h2
              id="save-pdf-title"
              className="font-display text-lg font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white"
            >
              Save Annotations into PDF
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300">
              Writes standard ISO 32000 <code className="font-mono-num">/Highlight</code>,{' '}
              <code className="font-mono-num">/Underline</code>,{' '}
              <code className="font-mono-num">/Ink</code> &amp;{' '}
              <code className="font-mono-num">/Text</code> annotations directly into{' '}
              <strong className="font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white">
                {book.fileName}
              </strong>{' '}
              so Xodo, Adobe, and Preview show every mark natively.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close save PDF dialog"
            onClick={onClose}
            className="vade-icon-btn shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200 space-y-1">
          <p>
            Pending annotations to embed:{' '}
            <strong className="font-mono-num">{unsavedAnnotCount}</strong>
          </p>
          {book.fileSizeBytes > 150 * 1024 * 1024 && (
            <p className="text-amber-700 dark:text-amber-400 eink:text-black eink-dark:text-white">
              Large textbook detected ({Math.round(book.fileSizeBytes / (1024 * 1024))} MB). For
              instant zero-RAM sync into Xodo or Adobe, you can also export a tiny .xfdf annotation
              sidecar below.
            </p>
          )}
        </div>

        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            disabled={saveBusy}
            onClick={onEmbedAndExportPdf}
            className="vade-btn-primary w-full !min-h-[40px] text-sm eink:disabled:opacity-100 eink:disabled:bg-white eink:disabled:text-neutral-700 eink:disabled:border-[1.5px] eink:disabled:border-dashed eink:disabled:border-black eink-dark:disabled:opacity-100 eink-dark:disabled:bg-black eink-dark:disabled:text-neutral-300 eink-dark:disabled:border-[1.5px] eink-dark:disabled:border-dashed eink-dark:disabled:border-white"
          >
            {saveBusy
              ? 'Embedding ISO PDF Annotations...'
              : isNativeAndroid() && book.nativeSafUri
                ? 'Save Highlights Directly to Original PDF'
                : 'Embed & Share / Save Annotated PDF'}
          </button>

          <button
            type="button"
            onClick={onExportXfdf}
            className="vade-btn-secondary w-full !min-h-[38px] text-xs"
          >
            Export .XFDF Sidecar (Instant sync for 400+ MB PDFs in Xodo/Adobe)
          </button>
        </div>
      </div>
    </div>
  );
};

export interface ReaderSnipDestinationModalProps {
  open: boolean;
  bookTitle: string;
  topicTitle?: string;
  pageNumber: number;
  snipDraft: ReaderSnipDraft | null;
  noteText: string;
  saving?: boolean;
  onChangeNoteText: (value: string) => void;
  onSendToStudyNote: () => void;
  onChooseDifferentNote?: () => void;
  onOpenOcclusionEditor: () => void;
  onClose: () => void;
}

export const ReaderSnipDestinationModal: React.FC<ReaderSnipDestinationModalProps> = ({
  open,
  bookTitle,
  topicTitle,
  pageNumber,
  snipDraft,
  noteText,
  saving = false,
  onChangeNoteText,
  onSendToStudyNote,
  onChooseDifferentNote,
  onOpenOcclusionEditor,
  onClose,
}) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const { isCompactLandscape, isKeyboardOpen, bottomInset } = useKeyboardViewport();
  useScrollLock(Boolean(open && snipDraft));
  useDialogFocus(Boolean(open && snipDraft), { containerRef: panelRef });

  if (!open || !snipDraft) return null;

  const kbLabel = Math.max(1, Math.round(snipDraft.sizeBytes / 1024));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="snip-dest-title"
      data-testid="reader-snip-destination-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
      style={
        isKeyboardOpen && bottomInset > 0
          ? { paddingBottom: `${bottomInset}px` }
          : undefined
      }
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs overscroll-none p-0 sm:p-4 vade-backdrop-in"
    >
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${
          isCompactLandscape
            ? 'sm:max-w-2xl px-4 pt-3 pb-3 space-y-2.5'
            : 'sm:max-w-md px-5 pt-5 pb-safe-sheet space-y-4'
        } rounded-t-3xl sm:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl vade-vv-modal-max-h overflow-y-auto overscroll-contain vade-sheet-up sm:vade-modal-in`}
      >
        {!isCompactLandscape && (
          <div className="sm:hidden flex justify-center -mt-2 pb-0.5 shrink-0" aria-hidden="true">
            <span className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600 eink:bg-black eink-dark:bg-white" />
          </div>
        )}

        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2
              id="snip-dest-title"
              className="font-display text-base sm:text-lg font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate"
            >
              Use Snipped Figure
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate">
              {bookTitle} · {topicTitle ?? `Page ${pageNumber}`} · p. {pageNumber} · {kbLabel} KB WebP
            </p>
          </div>
          <button
            type="button"
            disabled={saving}
            aria-label="Discard snipped crop"
            onClick={onClose}
            className="vade-icon-btn shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black p-2 flex items-center justify-center overflow-hidden">
          <img
            src={snipDraft.previewUrl}
            alt={`Snipped region from page ${pageNumber}`}
            referrerPolicy="no-referrer"
            className={`${
              isCompactLandscape ? 'max-h-[34dvh]' : 'max-h-[28dvh]'
            } w-auto max-w-full rounded-lg object-contain`}
          />
        </div>

        <div>
          <label
            htmlFor="snip-dest-caption"
            className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white mb-1"
          >
            Optional label or clinical note
          </label>
          <input
            id="snip-dest-caption"
            type="text"
            {...PROSE_IME_PROPS}
            value={noteText}
            onChange={(e) => onChangeNoteText(e.target.value)}
            placeholder="e.g. Interscalene plexus Sonoanatomy or ACLS bradycardia algorithm…"
            className="w-full min-h-[40px] px-3 rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface)] eink:bg-white eink-dark:bg-black text-sm text-[var(--vade-ink)] eink:text-black eink-dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-0.5">
          <button
            type="button"
            disabled={saving}
            data-testid="snip-dest-study-note"
            onClick={onSendToStudyNote}
            className="vade-btn-primary w-full !min-h-[44px] text-xs whitespace-nowrap"
          >
            <NotebookPen className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{saving ? 'Inserting…' : 'Send to Study Note'}</span>
          </button>

          <button
            type="button"
            disabled={saving}
            data-testid="snip-dest-occlusion"
            onClick={onOpenOcclusionEditor}
            className="vade-btn-secondary w-full !min-h-[44px] text-xs whitespace-nowrap"
          >
            <Crop className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Image Occlusion Card</span>
          </button>
        </div>

        {onChooseDifferentNote && (
          <div className="flex items-center justify-between gap-2 pt-0.5">
            <button
              type="button"
              disabled={saving}
              data-testid="snip-dest-other-note"
              onClick={onChooseDifferentNote}
              className="vade-btn-ghost text-xs whitespace-nowrap"
            >
              Choose Different Note…
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="vade-btn-ghost text-xs whitespace-nowrap"
            >
              Discard
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
