import React, { lazy, Suspense } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import type {
  BookBookmark,
  ConfidenceLevel,
  DisplayTheme,
  ImageOcclusionMask,
  PdfAnnotation,
  StudyCard,
  StudyNote,
  StudyNoteFolder,
  StudyNoteMediaMeta,
  StudyNotebook,
  TextbookMeta,
  TopicSection,
} from '../../types/vade';
import type { CrossBookReturnEntry } from '../PdfReaderView';
import type { OcclusionCardMode } from '../../lib/imageOcclusion';
import type { IndexedPageTextEntry } from '../../lib/searchIndexEngine';
import { pushJumpHistory, type PdfJumpHistoryEntry } from '../../lib/pdfInternalLinks';
import { findTopicForPage } from '../../lib/topicEngine';
import type { CustomPronunciationRule, SpeechPreferences } from '../../lib/speechPreferences';
import type { SendToStudyNotePayload } from '../SendToStudyNoteModal';
import { loadOrGetNoteMediaUrl } from '../../lib/noteMediaCache';
import {
  ReaderCardComposerModal,
  ReaderCompleteSectionModal,
  ReaderSavePdfModal,
  ReaderSnipDestinationModal,
  type ReaderSnipDraft,
} from './ReaderOverlays';
import type { SaveBookmarkInput } from './ReaderBookmarksDrawer';

const ReaderBookmarksDrawer = lazy(() =>
  import('./ReaderBookmarksDrawer').then((m) => ({
    default: m.ReaderBookmarksDrawer,
  }))
);
const ReaderCrossLookupDrawer = lazy(() =>
  import('./ReaderCrossLookupDrawer').then((m) => ({
    default: m.ReaderCrossLookupDrawer,
  }))
);
const ReaderStudyNoteDrawer = lazy(() =>
  import('./ReaderStudyNoteDrawer').then((m) => ({
    default: m.ReaderStudyNoteDrawer,
  }))
);
const ReaderSpeechRuleModal = lazy(() =>
  import('./ReaderSpeechRuleModal').then((m) => ({
    default: m.ReaderSpeechRuleModal,
  }))
);
const TocEditorModal = lazy(() =>
  import('../TocEditorModal').then((m) => ({ default: m.TocEditorModal }))
);

export interface SnipDestinationState {
  draft: ReaderSnipDraft;
  pageNumber: number;
  caption?: string;
  noteText: string;
}

export interface ReaderModalHostProps {
  book: TextbookMeta;
  pageNumber: number;
  activeTopicId?: string;
  currentTopic?: TopicSection;
  pdfDoc: PDFDocumentProxy | null;
  reflowMode: boolean;
  displayTheme: DisplayTheme;
  allBooks?: TextbookMeta[];
  annotations: PdfAnnotation[];
  allAnnotations?: PdfAnnotation[];
  topicCards: StudyCard[];
  allCards?: StudyCard[];
  indexedPagesByBook?: Record<string, IndexedPageTextEntry[]>;
  bookBookmarks: BookBookmark[];
  unsavedVadeAnnotsCount: number;
  studyNotes: StudyNote[];
  studyNotebooks: StudyNotebook[];
  studyNoteFolders: StudyNoteFolder[];
  noteMediaMeta: StudyNoteMediaMeta[];
  effectiveSpeechPrefs: SpeechPreferences;

  // Drawer/modal visibility & state
  showBookmarksDrawer: boolean;
  setShowBookmarksDrawer: Dispatch<SetStateAction<boolean>>;
  showCrossLookupDrawer: boolean;
  setShowCrossLookupDrawer: Dispatch<SetStateAction<boolean>>;
  crossLookupInitialQuery: string;
  showStudyNoteDrawer: boolean;
  setShowStudyNoteDrawer: Dispatch<SetStateAction<boolean>>;
  activeDrawerNoteId: string | null;
  setActiveDrawerNoteId: Dispatch<SetStateAction<string | null>>;
  drawerEditRequestNonce: number;
  selectionDraftText?: string;
  reflowSelectionActive: boolean;

  snipDestination: SnipDestinationState | null;
  setSnipDestination: Dispatch<SetStateAction<SnipDestinationState | null>>;
  snipDestSaving: boolean;
  setSnipDestSaving: Dispatch<SetStateAction<boolean>>;

  showCardModal: boolean;
  setShowCardModal: Dispatch<SetStateAction<boolean>>;
  snipDraft: ReaderSnipDraft | null;
  snipTargetPage: number | null;
  occlusionMasks: ImageOcclusionMask[];
  setOcclusionMasks: Dispatch<SetStateAction<ImageOcclusionMask[]>>;
  occlusionCardMode: OcclusionCardMode;
  setOcclusionCardMode: Dispatch<SetStateAction<OcclusionCardMode>>;
  cardFront: string;
  setCardFront: Dispatch<SetStateAction<string>>;
  cardBack: string;
  setCardBack: Dispatch<SetStateAction<string>>;
  cardError: string;
  setCardError: Dispatch<SetStateAction<string>>;
  cardSaving: boolean;

  showCompleteSheet: boolean;
  setShowCompleteSheet: Dispatch<SetStateAction<boolean>>;
  quickPearlFront: string;
  setQuickPearlFront: Dispatch<SetStateAction<string>>;
  quickPearlBack: string;
  setQuickPearlBack: Dispatch<SetStateAction<string>>;
  selectedConfidence: ConfidenceLevel;
  setSelectedConfidence: Dispatch<SetStateAction<ConfidenceLevel>>;
  completeError: string;
  setCompleteError: Dispatch<SetStateAction<string>>;

  showSaveSheet: boolean;
  setShowSaveSheet: Dispatch<SetStateAction<boolean>>;
  saveBusy: boolean;

  showSpeechRuleModal: boolean;
  setShowSpeechRuleModal: Dispatch<SetStateAction<boolean>>;
  speechRuleInitialTerm: string;

  showTocEditor: boolean;
  setShowTocEditor: Dispatch<SetStateAction<boolean>>;

  // Actions / callbacks
  setJumpHistory: Dispatch<SetStateAction<PdfJumpHistoryEntry[]>>;
  setPageNumber: Dispatch<SetStateAction<number>>;
  keepChromeAwake: () => void;
  flashNotice: (message: string) => void;
  handleSaveBookmark: (input: SaveBookmarkInput) => void;
  handleDeleteBookmark: (bookmarkId: string) => void;
  onOpenIndexSettings?: () => void;
  onCrossBookJump?: (
    target: { bookId: string; pageNumber: number; topicId?: string },
    origin: CrossBookReturnEntry
  ) => void;
  onSaveStudyNoteImmediate?: (note: StudyNote) => void;
  onScheduleStudyNoteAutosave?: (note: StudyNote) => void;
  onOpenOrCreateDailyStudyNote?: () => StudyNote;
  onOpenStudyNote?: (noteId: string) => void;
  onSendToStudyNote?: (payload: SendToStudyNotePayload) => void;
  onSaveNoteMediaAsset?: (
    blob: Blob,
    options: { fileName: string; mimeType?: string; vaultPath?: string }
  ) => Promise<StudyNoteMediaMeta>;
  insertSnipDraftIntoFloatingStudyNote: (params: {
    draft: ReaderSnipDraft;
    targetPage: number;
    caption?: string;
    noteText?: string;
  }) => Promise<boolean>;
  saveSnipDraftToMediaAsset: (
    draft: ReaderSnipDraft,
    targetPage: number,
    caption?: string
  ) => Promise<StudyNoteMediaMeta>;
  clearSnipDestination: (revokeUrl: boolean) => void;
  openSnipDraftInOcclusionEditor: (
    draft: ReaderSnipDraft,
    targetPage: number,
    caption?: string,
    noteText?: string
  ) => void;
  handleSaveSnipToNote: () => Promise<void>;
  clearSnipDraft: () => void;
  handleSaveCard: (e: React.FormEvent) => void;
  handleConfirmComplete: () => void;
  handleEmbedAndExportPdf: () => Promise<void>;
  handleExportXfdf: () => Promise<void>;
  onOpenBookAbbreviations?: (bookId: string) => void;
  handleSaveSpeechRule: (rule: Omit<CustomPronunciationRule, 'id'>) => void;
  handleDeleteSpeechRule: (ruleId: string) => void;
  onGetPdfSource?: (
    book: TextbookMeta
  ) => Promise<Blob | { safUri: string; fileSizeBytes: number } | null>;
  onUpdateBook: (updated: TextbookMeta) => void;
}

/**
 * Centralized overlay host rendering reader drawers and modals (Bookmarks, Cross-Lookup,
 * Study Notes, Snip Destination, Card Composer, Topic Completion, Save PDF, Speech Rules, TOC Editor).
 */
export const ReaderModalHost: React.FC<ReaderModalHostProps> = ({
  book,
  pageNumber,
  activeTopicId,
  currentTopic,
  pdfDoc,
  reflowMode,
  displayTheme,
  allBooks,
  annotations,
  allAnnotations,
  topicCards,
  allCards,
  indexedPagesByBook,
  bookBookmarks,
  unsavedVadeAnnotsCount,
  studyNotes,
  studyNotebooks,
  studyNoteFolders,
  noteMediaMeta,
  effectiveSpeechPrefs,
  showBookmarksDrawer,
  setShowBookmarksDrawer,
  showCrossLookupDrawer,
  setShowCrossLookupDrawer,
  crossLookupInitialQuery,
  showStudyNoteDrawer,
  setShowStudyNoteDrawer,
  activeDrawerNoteId,
  setActiveDrawerNoteId,
  drawerEditRequestNonce,
  selectionDraftText,
  reflowSelectionActive,
  snipDestination,
  setSnipDestination,
  snipDestSaving,
  setSnipDestSaving,
  showCardModal,
  setShowCardModal,
  snipDraft,
  snipTargetPage,
  occlusionMasks,
  setOcclusionMasks,
  occlusionCardMode,
  setOcclusionCardMode,
  cardFront,
  setCardFront,
  cardBack,
  setCardBack,
  cardError,
  setCardError,
  cardSaving,
  showCompleteSheet,
  setShowCompleteSheet,
  quickPearlFront,
  setQuickPearlFront,
  quickPearlBack,
  setQuickPearlBack,
  selectedConfidence,
  setSelectedConfidence,
  completeError,
  setCompleteError,
  showSaveSheet,
  setShowSaveSheet,
  saveBusy,
  showSpeechRuleModal,
  setShowSpeechRuleModal,
  speechRuleInitialTerm,
  showTocEditor,
  setShowTocEditor,
  setJumpHistory,
  setPageNumber,
  keepChromeAwake,
  flashNotice,
  handleSaveBookmark,
  handleDeleteBookmark,
  onOpenIndexSettings,
  onCrossBookJump,
  onSaveStudyNoteImmediate,
  onScheduleStudyNoteAutosave,
  onOpenOrCreateDailyStudyNote,
  onOpenStudyNote,
  onSendToStudyNote,
  onSaveNoteMediaAsset,
  insertSnipDraftIntoFloatingStudyNote,
  saveSnipDraftToMediaAsset,
  clearSnipDestination,
  openSnipDraftInOcclusionEditor,
  handleSaveSnipToNote,
  clearSnipDraft,
  handleSaveCard,
  handleConfirmComplete,
  handleEmbedAndExportPdf,
  handleExportXfdf,
  onOpenBookAbbreviations,
  handleSaveSpeechRule,
  handleDeleteSpeechRule,
  onGetPdfSource,
  onUpdateBook,
}) => {
  const handleJumpToCitation = (
    targetBookId: string,
    targetPage: number,
    targetTopicId?: string
  ) => {
    if (targetBookId === book.id) {
      setJumpHistory((prev) =>
        pushJumpHistory(prev, {
          pageNumber,
          scrollTop: 0,
          scrollLeft: 0,
          fromLabel: `p. ${pageNumber}`,
        })
      );
      setPageNumber(targetPage);
      keepChromeAwake();
      return;
    }
    onCrossBookJump?.(
      { bookId: targetBookId, pageNumber: targetPage, topicId: targetTopicId },
      {
        bookId: book.id,
        bookTitle: book.title,
        pageNumber,
        topicId: currentTopic?.id ?? activeTopicId,
        reflowMode,
      }
    );
  };

  return (
    <>
      {/* Quick Bookmarks & Pinned Protocols Drawer */}
      {showBookmarksDrawer && (
        <Suspense fallback={null}>
          <ReaderBookmarksDrawer
            open={showBookmarksDrawer}
            bookTitle={book.title}
            currentPage={pageNumber}
            currentTopicTitle={currentTopic?.title}
            bookmarks={bookBookmarks}
            onClose={() => setShowBookmarksDrawer(false)}
            onSaveBookmark={handleSaveBookmark}
            onDeleteBookmark={handleDeleteBookmark}
            onJumpToPage={(pg) => {
              setPageNumber(pg);
              keepChromeAwake();
            }}
          />
        </Suspense>
      )}

      {/* In-Reader Cross-Textbook Lookup Drawer */}
      {showCrossLookupDrawer && (
        <Suspense fallback={null}>
          <ReaderCrossLookupDrawer
            open={showCrossLookupDrawer}
            initialQuery={crossLookupInitialQuery}
            activeBook={book}
            activeTopic={currentTopic ?? null}
            allBooks={allBooks && allBooks.length > 0 ? allBooks : [book]}
            annotations={allAnnotations ?? annotations}
            cards={allCards ?? topicCards}
            indexedPagesByBook={indexedPagesByBook}
            onClose={() => setShowCrossLookupDrawer(false)}
            onOpenIndexSettings={onOpenIndexSettings}
            onJumpToLocation={handleJumpToCitation}
          />
        </Suspense>
      )}

      {/* In-Reader Quick Study Note Drawer: Modal slide-over on Phones, Docked Right Split-Pane on Tablets/Desktop */}
      {showStudyNoteDrawer &&
        onSaveStudyNoteImmediate &&
        onScheduleStudyNoteAutosave &&
        onOpenOrCreateDailyStudyNote && (
          <Suspense fallback={null}>
            <ReaderStudyNoteDrawer
              open={showStudyNoteDrawer}
              book={book}
              currentPage={pageNumber}
              currentTopicId={currentTopic?.id ?? activeTopicId}
              currentTopicTitle={currentTopic?.title}
              selectionText={
                selectionDraftText ||
                (reflowSelectionActive && typeof window !== 'undefined'
                  ? window.getSelection()?.toString() ?? ''
                  : '')
              }
              displayTheme={displayTheme}
              notes={studyNotes}
              notebooks={studyNotebooks}
              folders={studyNoteFolders}
              noteMediaMeta={noteMediaMeta}
              activeNoteId={activeDrawerNoteId}
              onSelectNoteId={setActiveDrawerNoteId}
              onSaveNoteImmediate={onSaveStudyNoteImmediate}
              onScheduleNoteAutosave={onScheduleStudyNoteAutosave}
              onOpenOrCreateDailyNote={onOpenOrCreateDailyStudyNote}
              onOpenBookCitation={handleJumpToCitation}
              onOpenNoteInTab={onOpenStudyNote}
              onFlashNotice={flashNotice}
              onClose={() => setShowStudyNoteDrawer(false)}
              openEditRequestNonce={drawerEditRequestNonce}
            />
          </Suspense>
        )}

      {/* Snip Destination Chooser: Floating Study Note vs. Image Occlusion Editor */}
      <ReaderSnipDestinationModal
        open={Boolean(snipDestination)}
        bookTitle={book.title}
        topicTitle={
          snipDestination
            ? findTopicForPage(book.topics, snipDestination.pageNumber, activeTopicId)?.title
            : undefined
        }
        pageNumber={snipDestination?.pageNumber ?? pageNumber}
        snipDraft={snipDestination?.draft ?? null}
        noteText={snipDestination?.noteText ?? ''}
        saving={snipDestSaving}
        onChangeNoteText={(nextText) =>
          setSnipDestination((prev) => (prev ? { ...prev, noteText: nextText } : null))
        }
        onSendToStudyNote={() => {
          if (!snipDestination) return;
          void (async () => {
            setSnipDestSaving(true);
            try {
              const inserted = await insertSnipDraftIntoFloatingStudyNote({
                draft: snipDestination.draft,
                targetPage: snipDestination.pageNumber,
                caption: snipDestination.caption,
                noteText: snipDestination.noteText,
              });
              if (inserted) {
                clearSnipDestination(false);
              } else {
                flashNotice('Study Note storage is unavailable.');
              }
            } catch {
              flashNotice('Could not insert figure crop into Study Notes.');
            } finally {
              setSnipDestSaving(false);
            }
          })();
        }}
        onChooseDifferentNote={
          onSendToStudyNote && onSaveNoteMediaAsset
            ? () => {
                if (!snipDestination) return;
                void (async () => {
                  setSnipDestSaving(true);
                  try {
                    const targetPage = snipDestination.pageNumber;
                    const savedMeta = await saveSnipDraftToMediaAsset(
                      snipDestination.draft,
                      targetPage,
                      snipDestination.caption
                    );
                    const previewUrl = await loadOrGetNoteMediaUrl(savedMeta.id);
                    const targetTopic = findTopicForPage(
                      book.topics,
                      targetPage,
                      activeTopicId
                    );
                    const noteText = snipDestination.noteText.trim() || undefined;
                    clearSnipDestination(true);
                    onSendToStudyNote({
                      bookId: book.id,
                      bookTitle: book.title,
                      pageNumber: targetPage,
                      topicId: targetTopic?.id,
                      topicTitle: targetTopic?.title,
                      existingNoteText: noteText,
                      mediaEmbed: {
                        mediaId: savedMeta.id,
                        fileName: savedMeta.fileName,
                        kind: savedMeta.kind,
                        caption: snipDestination.caption ?? `${book.title} (p. ${targetPage})`,
                        previewUrl,
                      },
                    });
                  } catch {
                    flashNotice('Could not save snipped image to Study Notes.');
                  } finally {
                    setSnipDestSaving(false);
                  }
                })();
              }
            : undefined
        }
        onOpenOcclusionEditor={() => {
          if (!snipDestination) return;
          const { draft, pageNumber: destPage, caption, noteText } = snipDestination;
          clearSnipDestination(false);
          openSnipDraftInOcclusionEditor(draft, destPage, caption, noteText);
        }}
        onClose={() => clearSnipDestination(true)}
      />

      {/* Create Card / Snipped Diagram Pearl: Modal on Phones, Docked Right Split-Pane on Tablets */}
      <ReaderCardComposerModal
        open={showCardModal}
        bookTitle={book.title}
        currentTopicTitle={
          (snipDraft && snipTargetPage !== null
            ? findTopicForPage(book.topics, snipTargetPage, activeTopicId)?.title
            : undefined) ?? currentTopic?.title
        }
        pageNumber={snipDraft && snipTargetPage !== null ? snipTargetPage : pageNumber}
        snipDraft={snipDraft}
        occlusionMasks={occlusionMasks}
        onChangeOcclusionMasks={setOcclusionMasks}
        occlusionCardMode={occlusionCardMode}
        onChangeOcclusionCardMode={setOcclusionCardMode}
        cardFront={cardFront}
        onChangeCardFront={setCardFront}
        cardBack={cardBack}
        onChangeCardBack={setCardBack}
        cardError={cardError}
        onClearCardError={() => setCardError('')}
        cardSaving={cardSaving}
        onSaveSnipToNote={
          onSaveNoteMediaAsset &&
          (onSendToStudyNote || (onSaveStudyNoteImmediate && onOpenOrCreateDailyStudyNote))
            ? () => {
                void handleSaveSnipToNote();
              }
            : undefined
        }
        onClose={() => {
          setShowCardModal(false);
          clearSnipDraft();
        }}
        onSubmit={handleSaveCard}
      />

      {/* Gentle Active-Recall Topic Completion Sheet */}
      <ReaderCompleteSectionModal
        open={showCompleteSheet}
        currentTopic={currentTopic}
        topicCardsCount={topicCards.length}
        quickPearlFront={quickPearlFront}
        onChangeQuickPearlFront={setQuickPearlFront}
        quickPearlBack={quickPearlBack}
        onChangeQuickPearlBack={setQuickPearlBack}
        selectedConfidence={selectedConfidence}
        onSelectConfidence={setSelectedConfidence}
        completeError={completeError}
        onClearCompleteError={() => setCompleteError('')}
        onClose={() => setShowCompleteSheet(false)}
        onConfirm={handleConfirmComplete}
      />

      {/* Save Annotated PDF / XFDF Sheet */}
      <ReaderSavePdfModal
        open={showSaveSheet}
        book={book}
        unsavedAnnotCount={unsavedVadeAnnotsCount}
        saveBusy={saveBusy}
        onClose={() => setShowSaveSheet(false)}
        onEmbedAndExportPdf={() => void handleEmbedAndExportPdf()}
        onExportXfdf={() => void handleExportXfdf()}
      />

      {/* Quick In-Reader Pronunciation Rule Composer */}
      {showSpeechRuleModal && (
        <Suspense fallback={null}>
          <ReaderSpeechRuleModal
            open={showSpeechRuleModal}
            initialPattern={speechRuleInitialTerm}
            speechPrefs={effectiveSpeechPrefs}
            bookTitle={book.title}
            bookAbbreviations={book.abbreviations}
            bookAbbreviationCount={(book.abbreviations ?? []).filter((a) => a.enabled).length}
            onOpenBookAbbreviations={
              onOpenBookAbbreviations ? () => onOpenBookAbbreviations(book.id) : undefined
            }
            onSaveRule={handleSaveSpeechRule}
            onDeleteRule={handleDeleteSpeechRule}
            onClose={() => setShowSpeechRuleModal(false)}
          />
        </Suspense>
      )}

      {showTocEditor && (
        <Suspense fallback={null}>
          <TocEditorModal
            open={showTocEditor}
            book={book}
            pdfDoc={pdfDoc}
            onGetPdfSource={onGetPdfSource}
            onApplyBook={(updated) => {
              onUpdateBook(updated);
            }}
            onNotify={(opts) => flashNotice(opts.message)}
            onClose={() => setShowTocEditor(false)}
          />
        </Suspense>
      )}
    </>
  );
};
