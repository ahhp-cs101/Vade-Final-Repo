import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeftRight, Pencil, RefreshCw, X } from 'lucide-react';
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
import { MarkdownRichText } from '../MarkdownRichText';
import { MarkdownFormatToolbar } from '../MarkdownFormatToolbar';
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
  onRefreshToc?: () => void;
  onEditToc?: () => void;
  refreshingToc?: boolean;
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
  onRefreshToc,
  onEditToc,
  refreshingToc = false,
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
        className="w-full max-w-sm lg:max-w-none h-full rounded-l-2xl lg:rounded-l-none lg:rounded-r-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border-l lg:border-l-0 lg:border-r border-slate-200 dark:border-[#232B35] eink:border-black eink-dark:border-white flex flex-col overflow-hidden vade-drawer-right lg:vade-drawer-left"
      >
        <div className="pt-safe border-b border-slate-200 dark:border-[#232B35] eink:border-black eink-dark:border-white">
          <div className="px-5 pt-4 pb-2.5 flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white truncate pr-1">
              Contents · {book.title}
            </h2>
            <button
              type="button"
              aria-label="Close table of contents"
              onClick={onClose}
              className="min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1E2630] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          {(bookProgress.totalTopics > 0 || onRefreshToc || onEditToc) && (
            <div className="px-5 pb-3.5 space-y-2.5">
              {bookProgress.totalTopics > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300">
                    <span className="font-mono-num">
                      {bookProgress.completedCount} / {bookProgress.totalTopics} topics completed
                    </span>
                    <span className="font-mono-num font-medium text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white">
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
                      className="h-full rounded-full bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white transition-all duration-300"
                      style={{ width: `${bookProgress.overallPercent}%` }}
                    />
                  </div>
                </div>
              )}
              {(onRefreshToc || onEditToc) && (
                <div className="flex flex-wrap items-center justify-end gap-2">
                  {onEditToc && (
                    <button
                      type="button"
                      data-testid="edit-toc-btn"
                      onClick={onEditToc}
                      className="min-h-[44px] px-3 shrink-0 whitespace-nowrap inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#192028] eink:bg-white eink-dark:bg-black text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#212A34] transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Edit TOC</span>
                    </button>
                  )}
                  {onRefreshToc && (
                    <button
                      type="button"
                      data-testid="refresh-toc-btn"
                      disabled={refreshingToc}
                      onClick={onRefreshToc}
                      className="min-h-[44px] px-3 shrink-0 whitespace-nowrap inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#192028] eink:bg-white eink-dark:bg-black text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#212A34] disabled:opacity-60 transition-colors"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 shrink-0 ${refreshingToc ? 'animate-spin' : ''}`}
                        aria-hidden="true"
                      />
                      <span>{refreshingToc ? 'Refreshing…' : 'Refresh TOC'}</span>
                    </button>
                  )}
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
          <div className="p-4 pb-[calc(1rem+max(0px,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] border-t border-slate-200 dark:border-[#232B35] eink:border-black eink-dark:border-white">
            <button
              type="button"
              onClick={() => {
                onExcludeTopic(book.id, currentTopic.id);
                if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                  onClose();
                }
                onNotice(`Excluded "${currentTopic.title}" from future recommendations`);
              }}
              className="w-full min-h-[44px] rounded-xl border border-rose-200 dark:border-rose-900/60 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-xs font-medium text-rose-700 dark:text-rose-400 eink:text-black eink-dark:text-white hover:bg-rose-50 dark:hover:bg-rose-950/30 eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 transition-colors"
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
  onClose,
  onSubmit,
}) => {
  const isCompactViewport = useIsCompactViewport();
  const { isCompactLandscape, isKeyboardOpen, bottomInset } = useKeyboardViewport();
  const formRef = useRef<HTMLFormElement>(null);
  const frontTextareaRef = useRef<HTMLTextAreaElement>(null);
  const backTextareaRef = useRef<HTMLTextAreaElement>(null);
  const [previewFront, setPreviewFront] = useState(false);
  const [previewBack, setPreviewBack] = useState(false);
  useScrollLock(open && isCompactViewport);
  useDialogFocus(open && isCompactViewport, { containerRef: formRef });

  useEffect(() => {
    if (!open) {
      setPreviewFront(false);
      setPreviewBack(false);
    }
  }, [open]);

  if (!open) return null;

  const frontField = (
    <div className="space-y-1.5 min-w-0">
      <label
        htmlFor="reader-card-front"
        className="block text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"
      >
        Question / Clinical Prompt
      </label>
      <MarkdownFormatToolbar
        textareaRef={frontTextareaRef}
        value={cardFront}
        onChange={(next) => {
          onChangeCardFront(next);
          onClearCardError();
        }}
        preview={previewFront}
        onTogglePreview={() => setPreviewFront((p) => !p)}
        compact
        testIdPrefix="reader-card-front-md"
      />
      {previewFront ? (
        <div className="min-h-[68px] rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white">
          {cardFront.trim() ? (
            <MarkdownRichText text={cardFront} variant="compact" clozeMode="masked" />
          ) : (
            <p className="text-xs text-slate-400 dark:text-slate-500 eink:text-neutral-700 eink-dark:text-neutral-400 italic">Nothing to preview yet.</p>
          )}
        </div>
      ) : (
        <textarea
          id="reader-card-front"
          ref={frontTextareaRef}
          {...PROSE_IME_PROPS}
          rows={isCompactLandscape ? 3 : cardFront.includes('\n') ? 4 : 2}
          value={cardFront}
          onChange={(e) => {
            onChangeCardFront(e.target.value);
            onClearCardError();
          }}
          placeholder="Prompt (supports Markdown, {{c1::cloze}}, & | tables |)..."
          className="w-full rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-[#1E4D45]/40 dark:focus:ring-[#4DA897]/40 eink:focus:ring-black eink-dark:focus:ring-white"
        />
      )}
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
      <MarkdownFormatToolbar
        textareaRef={backTextareaRef}
        value={cardBack}
        onChange={(next) => {
          onChangeCardBack(next);
          onClearCardError();
        }}
        preview={previewBack}
        onTogglePreview={() => setPreviewBack((p) => !p)}
        compact
        testIdPrefix="reader-card-back-md"
      />
      {previewBack ? (
        <div className="min-h-[76px] rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white">
          {cardBack.trim() ? (
            <MarkdownRichText text={cardBack} variant="compact" clozeMode="plain" />
          ) : (
            <p className="text-xs text-slate-400 dark:text-slate-500 eink:text-neutral-700 eink-dark:text-neutral-400 italic">Nothing to preview yet.</p>
          )}
        </div>
      ) : (
        <textarea
          id="reader-card-back"
          ref={backTextareaRef}
          {...PROSE_IME_PROPS}
          rows={isCompactLandscape ? 3 : cardBack.includes('\n') ? 4 : snipDraft ? 2 : 3}
          value={cardBack}
          onChange={(e) => {
            onChangeCardBack(e.target.value);
            onClearCardError();
          }}
          placeholder={
            snipDraft && occlusionMasks.length > 0
              ? 'Optional Markdown pearl or table shown on reveal...'
              : 'Key dose, Markdown list, or | comparison | table |...'
          }
          className="w-full rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-[#1E4D45]/40 dark:focus:ring-[#4DA897]/40 eink:focus:ring-black eink-dark:focus:ring-white"
        />
      )}
    </div>
  );

  const actionButtons = (
    <div className="flex items-center justify-between gap-2 pt-1">
      <button
        type="button"
        onClick={() => {
          const prevFront = cardFront;
          onChangeCardFront(cardBack);
          onChangeCardBack(prevFront);
        }}
        className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900"
      >
        <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Swap</span>
      </button>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onClose}
          className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={cardSaving}
          className="min-h-[44px] px-5 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink:hover:bg-neutral-800 eink-dark:bg-white eink-dark:hover:bg-neutral-200 text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold transition-colors disabled:opacity-50 eink:disabled:opacity-100 eink:disabled:bg-white eink:disabled:text-neutral-700 eink:disabled:border-[1.5px] eink:disabled:border-dashed eink:disabled:border-black eink-dark:disabled:opacity-100 eink-dark:disabled:bg-black eink-dark:disabled:text-neutral-300 eink-dark:disabled:border-[1.5px] eink-dark:disabled:border-dashed eink-dark:disabled:border-white"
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
        } lg:max-w-none lg:h-full lg:max-h-none lg:px-6 lg:pt-6 lg:pb-6 lg:space-y-4 rounded-t-3xl sm:rounded-2xl lg:rounded-r-none lg:rounded-l-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#232B35] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white lg:border-0 lg:border-l shadow-2xl lg:shadow-none vade-vv-modal-max-h overflow-y-auto overscroll-contain vade-sheet-up sm:vade-modal-in lg:vade-drawer-right`}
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
              } font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white truncate`}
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
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 shrink-0"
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
      <div className="rounded-xl bg-[#1E4D45]/8 dark:bg-[#4DA897]/12 eink:bg-white eink-dark:bg-black border border-[#1E4D45]/20 dark:border-[#4DA897]/25 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-4 text-xs text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white">
        <span className="font-semibold">Active recall satisfied:</span> {topicCardsCount}{' '}
        clinical pearl{topicCardsCount === 1 ? '' : 's'} captured for this topic.
      </div>
    ) : (
      <div className="space-y-2.5 rounded-xl bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-3.5">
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
            className="mt-1 w-full min-h-[42px] px-3 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400"
          />
        </div>
        <div>
          <label
            htmlFor="quick-pearl-back"
            className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300"
          >
            Takeaway / Answer
          </label>
          <textarea
            id="quick-pearl-back"
            {...PROSE_IME_PROPS}
            rows={2}
            value={quickPearlBack}
            onChange={(e) => {
              onChangeQuickPearlBack(e.target.value);
              onClearCompleteError();
            }}
            placeholder="e.g. FiO2 1.0 and verify DLT position with fiberoptic bronchoscopy."
            className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400"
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
              className={`min-h-[54px] px-2 py-2 rounded-xl border text-center transition-colors ${
                selectedConfidence === opt.id
                  ? 'border-[#1E4D45] bg-[#1E4D45]/10 text-[#1E4D45] dark:border-[#4DA897] dark:bg-[#4DA897]/15 dark:text-[#7CD0BF] eink:border-2 eink:border-black eink:bg-black eink:text-white eink-dark:border-2 eink-dark:border-white eink-dark:bg-white eink-dark:text-black'
                  : 'border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white'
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
        className="w-full min-h-[48px] rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink:hover:bg-neutral-800 eink-dark:bg-white eink-dark:hover:bg-neutral-200 text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-sm font-semibold transition-colors"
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
        } rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#232B35] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl vade-vv-modal-max-h overflow-y-auto overscroll-contain vade-sheet-up sm:vade-modal-in`}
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
              } font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white`}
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
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 shrink-0"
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
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#232B35] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white px-6 pt-6 pb-safe-sheet space-y-4 shadow-2xl vade-vv-modal-max-h overflow-y-auto overscroll-contain vade-sheet-up sm:vade-modal-in"
      >
        <div className="sm:hidden flex justify-center -mt-3 pb-1 shrink-0" aria-hidden="true">
          <span className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600 eink:bg-black eink-dark:bg-white" />
        </div>

        <div className="flex items-start justify-between gap-3 shrink-0">
          <div>
            <h2
              id="save-pdf-title"
              className="font-display text-lg font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white"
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
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 shrink-0"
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
            className="w-full min-h-[48px] px-4 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink:hover:bg-neutral-800 eink-dark:bg-white eink-dark:hover:bg-neutral-200 text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-sm font-semibold transition-colors disabled:opacity-50 eink:disabled:opacity-100 eink:disabled:bg-white eink:disabled:text-neutral-700 eink:disabled:border-[1.5px] eink:disabled:border-dashed eink:disabled:border-black eink-dark:disabled:opacity-100 eink-dark:disabled:bg-black eink-dark:disabled:text-neutral-300 eink-dark:disabled:border-[1.5px] eink-dark:disabled:border-dashed eink-dark:disabled:border-white"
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
            className="w-full min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 transition-colors"
          >
            Export .XFDF Sidecar (Instant sync for 400+ MB PDFs in Xodo/Adobe)
          </button>
        </div>
      </div>
    </div>
  );
};
