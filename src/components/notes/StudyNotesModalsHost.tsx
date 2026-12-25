import React, { Suspense, lazy } from 'react';
import type {
  DisplayTheme,
  NoteAppearanceSettings,
  NoteTextbookCitation,
  PdfAnnotation,
  StudyNote,
  StudyNoteFolder,
  StudyNoteMediaMeta,
  StudyNotebook,
  TextbookMeta,
} from '../../types/vade';
import type { FolderTreeNode, NoteLinkGraph } from '../../lib/studyNotesVault';
import type { ObsidianImportPlan } from '../../lib/obsidianImporter';
import type { BionicReadingConfig, PacerWordTokenLike, WordPacerConfig } from '../../lib/bionicReading';
import type { PacerCursorStore } from '../../lib/pacerCursorStore';
import type { ReadingRulerConfig } from '../../lib/readingRuler';
import type { SpeechEngineSource, SpeechPlaybackStatus } from '../../lib/hybridSpeechEngine';
import type { SpeechPreferences, WordGlowDockMode } from '../../lib/speechPreferences';
import type { ReaderHandedness } from '../../lib/ergonomicsPreferences';
import type { EnqueueToastOptions } from '../../lib/toastQueue';
import type { DetectedMarkdownTable, TableDraft } from '../../lib/markdownTableBuilder';
import type { NoteOutlineHeading } from '../../lib/studyNoteWorkflow';
import type { ClinicalNoteTemplate } from '../../lib/studyNoteTemplates';
import { saveWorkspaceNoteAppearance } from '../../lib/noteAppearance';
import { TextbookCitationPickerModal } from '../StudyNoteCitationsAndBacklinks';
import type { EmbeddedNoteContent } from '../MarkdownRichText';
import type { CitationPeekTarget } from '../CitationPeekPopover';

const StudyNoteOverflowSheet = lazy(() =>
  import('../StudyNoteOverflowSheet').then((m) => ({ default: m.StudyNoteOverflowSheet }))
);
const StudyVaultDrawerSheet = lazy(() =>
  import('../StudyVaultDrawerSheet').then((m) => ({ default: m.StudyVaultDrawerSheet }))
);
const ObsidianImportModal = lazy(() =>
  import('../ObsidianImportModal').then((m) => ({ default: m.ObsidianImportModal }))
);
const HighlightPickerModal = lazy(() =>
  import('../HighlightPickerModal').then((m) => ({ default: m.HighlightPickerModal }))
);
const TableBuilderPopover = lazy(() =>
  import('../noteEditor/TableBuilderPopover').then((m) => ({ default: m.TableBuilderPopover }))
);
const CalloutPickerPopover = lazy(() =>
  import('../noteEditor/CalloutPickerPopover').then((m) => ({ default: m.CalloutPickerPopover }))
);
const NoteAppearancePopover = lazy(() =>
  import('../noteEditor/NoteAppearancePopover').then((m) => ({ default: m.NoteAppearancePopover }))
);
const StudyNoteFocusReadModal = lazy(() =>
  import('./StudyNoteFocusReadModal').then((m) => ({ default: m.StudyNoteFocusReadModal }))
);
const StudyNoteTemplatesModal = lazy(() =>
  import('./StudyNoteFocusReadModal').then((m) => ({ default: m.StudyNoteTemplatesModal }))
);
const CitationPeekPopover = lazy(() =>
  import('../CitationPeekPopover').then((m) => ({ default: m.CitationPeekPopover }))
);

export interface StudyNotesModalsHostProps {
  activeNote: StudyNote | null;
  books: TextbookMeta[];
  annotations: PdfAnnotation[];
  notebooks: StudyNotebook[];
  folders: StudyNoteFolder[];
  notes: StudyNote[];
  noteMediaMeta: StudyNoteMediaMeta[];
  folderTree: FolderTreeNode[];
  tagStats: Array<{ tag: string; count: number }>;
  dailyNoteCount: number;
  unfiledNoteCount: number;
  noteCountsByNotebook: Map<string, number>;
  activeNotebookId: string;
  setActiveNotebookId: (id: string) => void;
  activeFolderId: string;
  setActiveFolderId: (id: string) => void;
  activeTag: string | null;
  setActiveTag: (tag: string | null) => void;
  setIncludeSubfolderNotes: (v: boolean) => void;
  setExpandedFolderIds: React.Dispatch<React.SetStateAction<Set<string>>>;
  setActiveNoteId: (id: string | null) => void;
  setNoteMode: (mode: 'read' | 'edit' | 'split') => void;
  setMobilePane: (pane: 'browse' | 'editor') => void;
  openExistingNoteInReadMode: (noteId: string) => void;

  showOverflowSheet: boolean;
  setShowOverflowSheet: (v: boolean) => void;
  availableFoldersForActiveNote: Array<{ id: string; pathLabel: string }>;
  bionicConfig: BionicReadingConfig;
  rulerConfig: ReadingRulerConfig;
  noteDockOpen: boolean;
  canCreateFlashcard: boolean;
  copiedNoteId: string | null;
  handleUpdateActiveNote: (patch: Partial<StudyNote>, immediate?: boolean) => void;
  handleToggleBionicNotes: () => void;
  handleUpdateRulerConfig: (updater: (prev: ReadingRulerConfig) => ReadingRulerConfig) => void;
  handleToggleFollowListenDock: () => void;
  setFocusHistoryIds: React.Dispatch<React.SetStateAction<string[]>>;
  setFocusReadOpen: (v: boolean) => void;
  setFindBarOpen: (v: boolean) => void;
  findInputRef: React.RefObject<HTMLInputElement | null>;
  handleCreateFlashcardFromActiveNote: () => void;
  handleCopyActiveNoteMarkdown: () => Promise<void>;
  handleExportActiveNoteMarkdown: () => Promise<void>;
  mediaInputRef: React.RefObject<HTMLInputElement | null>;
  onSaveNoteMediaAsset?: (
    blob: Blob,
    options?: { id?: string; fileName?: string; vaultPath?: string; mimeType?: string }
  ) => Promise<StudyNoteMediaMeta>;
  onDeleteNote: (noteId: string) => void;
  onDeleteNotebook: (notebookId: string) => void;
  onNotify?: (toast: EnqueueToastOptions) => void;

  showVaultDrawer: boolean;
  setShowVaultDrawer: (v: boolean) => void;
  showNewNotebookForm: boolean;
  setShowNewNotebookForm: React.Dispatch<React.SetStateAction<boolean>>;
  newNotebookName: string;
  setNewNotebookName: (v: string) => void;
  newNotebookColor: StudyNotebook['color'];
  setNewNotebookColor: (v: StudyNotebook['color']) => void;
  handleCreateNotebookSubmit: (e: React.FormEvent) => void;
  showNewFolderForm: boolean;
  setShowNewFolderForm: (v: boolean) => void;
  newFolderParentId: string | null;
  setNewFolderParentId: (v: string | null) => void;
  newFolderName: string;
  setNewFolderName: (v: string) => void;
  handleCreateFolderSubmit: (e: React.FormEvent) => void;
  renderFolderTreeNodes: (nodes: FolderTreeNode[], closeDrawerOnSelect?: boolean) => React.ReactNode;
  setShowObsidianImport: (v: boolean) => void;
  onImportVault?: (plan: ObsidianImportPlan) => void | Promise<void>;
  handleExportVaultCollection: () => Promise<void>;
  handleExportVaultZip: () => Promise<void>;

  showCitePicker: boolean;
  setShowCitePicker: (v: boolean) => void;
  handleAddCitation: (citation: NoteTextbookCitation, alsoInsertIntoBody: boolean) => void;
  showHighlightPicker: boolean;
  setShowHighlightPicker: (v: boolean) => void;
  handleInsertPickedHighlight: (params: {
    markdown: string;
    citation: Omit<NoteTextbookCitation, 'id'>;
  }) => void;
  showObsidianImport: boolean;

  focusReadOpen: boolean;
  displayTheme?: DisplayTheme;
  activeNotebookMeta?: StudyNotebook | null;
  activeFolderLabel: string | null;
  wordCount: number;
  activeFolderSegments: string[];
  noteFontSize: number;
  readerHandedness: ReaderHandedness;
  effectiveNoteAppearance: NoteAppearanceSettings;
  noteOutline: NoteOutlineHeading[];
  showFocusOutlineMenu: boolean;
  setShowFocusOutlineMenu: React.Dispatch<React.SetStateAction<boolean>>;
  focusOutlineMenuRef: React.RefObject<HTMLDivElement | null>;
  focusOutlineDropdownRef: React.RefObject<HTMLDivElement | null>;
  focusPreviewRef: React.RefObject<HTMLElement | null>;
  focusHistoryIds: string[];
  handleSelectOutlineItem: (item: NoteOutlineHeading, inFocusModal?: boolean) => void;
  handleAdjustNoteFontSize: (delta: number) => void;
  handleTopListenButtonClick: () => void;
  setAppearanceOpen: (v: boolean) => void;
  isNoteDockActive: boolean;
  isSpeechActive: boolean;
  isSpeakingThisNote: boolean;
  pacerIsPlaying: boolean;
  pacerConfig: WordPacerConfig;
  pacerCursorStore: PacerCursorStore;
  noteWordsCount: number;
  localSpeechPrefs: SpeechPreferences;
  noteSpeechStatus: SpeechPlaybackStatus;
  noteSpeechSource: SpeechEngineSource | null;
  handleChangeNoteDockMode: (mode: WordGlowDockMode) => void;
  handleToggleNoteSpeechPlay: () => void;
  handleNoteSpeechRewindSeconds: (sec: number) => void;
  handleNoteSpeechStepWord: (delta: 1 | -1) => void;
  handleNoteSpeechStepSentence: (delta: 1 | -1) => void;
  updateNoteSpeechPrefs: (updater: (prev: SpeechPreferences) => SpeechPreferences) => void;
  handleToggleNotePacerPlay: () => void;
  handleStepNotePacer: (delta: 1 | -1) => void;
  handleStepNotePacerSentence: (delta: 1 | -1) => void;
  handleAdjustNotePacerWpm: (delta: number) => void;
  handleCycleNotePacerChunkSize: () => void;
  handleCloseNoteDock: () => void;
  handleNotePacerWordsChange: (words: ReadonlyArray<PacerWordTokenLike>) => void;
  handleNoteSelectWord: (wordIndex: number) => void;
  handleRelinkMissingMedia?: (missingTarget: string, file: File) => Promise<void>;
  onImportMediaPdfToLibrary?: (media: StudyNoteMediaMeta) => void | Promise<void>;
  resolveEmbedNoteForReader: (target: string) => EmbeddedNoteContent | null;
  linkGraph: NoteLinkGraph;
  handleToggleChecklistAtLine: (lineIndex: number) => void;
  handleFocusOpenWikilink: (rawTarget: string) => void;
  findBarOpen: boolean;
  findQuery: string;
  findMatchIdx: number;
  handlePeekBookCitation: (bookId: string, pageNumber: number, topicId?: string) => void;

  citationPeekTarget: CitationPeekTarget | null;
  setCitationPeekTarget: (target: CitationPeekTarget | null) => void;
  onOpenLocation: (bookId: string, pageNumber: number, topicId?: string) => void;
  onOpenLocationWithNoteContext?: (
    bookId: string,
    pageNumber: number,
    topicId: string | undefined,
    ctx: { noteId: string; noteTitle: string }
  ) => void;

  tableBuilderOpen: boolean;
  setTableBuilderOpen: (v: boolean) => void;
  detectedTable: DetectedMarkdownTable | null;
  setDetectedTable: (t: DetectedMarkdownTable | null) => void;
  handleConfirmTableBuilder: (draft: TableDraft) => void;
  calloutPickerOpen: boolean;
  setCalloutPickerOpen: (v: boolean) => void;
  calloutInitialBody: string;
  handleInsertCustomCallout: (calloutMd: string) => void;
  appearanceOpen: boolean;
  setWorkspaceDefaultAppearance: (next: NoteAppearanceSettings) => void;
  templatesModalOpen: boolean;
  setTemplatesModalOpen: (v: boolean) => void;
  handleApplyTemplateToActiveNote: (template: ClinicalNoteTemplate) => void;
}

export const StudyNotesModalsHost: React.FC<StudyNotesModalsHostProps> = (props) => {
  const {
    activeNote,
    books,
    annotations,
    notebooks,
    folders,
    notes,
    noteMediaMeta,
    folderTree,
    tagStats,
    dailyNoteCount,
    unfiledNoteCount,
    noteCountsByNotebook,
    activeNotebookId,
    setActiveNotebookId,
    activeFolderId,
    setActiveFolderId,
    activeTag,
    setActiveTag,
    setIncludeSubfolderNotes,
    setExpandedFolderIds,
    setActiveNoteId,
    setNoteMode,
    setMobilePane,
    openExistingNoteInReadMode,
    showOverflowSheet,
    setShowOverflowSheet,
    availableFoldersForActiveNote,
    bionicConfig,
    rulerConfig,
    noteDockOpen,
    canCreateFlashcard,
    copiedNoteId,
    handleUpdateActiveNote,
    handleToggleBionicNotes,
    handleUpdateRulerConfig,
    handleToggleFollowListenDock,
    setFocusHistoryIds,
    setFocusReadOpen,
    setFindBarOpen,
    findInputRef,
    handleCreateFlashcardFromActiveNote,
    handleCopyActiveNoteMarkdown,
    handleExportActiveNoteMarkdown,
    mediaInputRef,
    onSaveNoteMediaAsset,
    onDeleteNote,
    onDeleteNotebook,
    onNotify,
    showVaultDrawer,
    setShowVaultDrawer,
    showNewNotebookForm,
    setShowNewNotebookForm,
    newNotebookName,
    setNewNotebookName,
    newNotebookColor,
    setNewNotebookColor,
    handleCreateNotebookSubmit,
    showNewFolderForm,
    setShowNewFolderForm,
    newFolderParentId,
    setNewFolderParentId,
    newFolderName,
    setNewFolderName,
    handleCreateFolderSubmit,
    renderFolderTreeNodes,
    setShowObsidianImport,
    onImportVault,
    handleExportVaultCollection,
    handleExportVaultZip,
    showCitePicker,
    setShowCitePicker,
    handleAddCitation,
    showHighlightPicker,
    setShowHighlightPicker,
    handleInsertPickedHighlight,
    showObsidianImport,
    focusReadOpen,
    displayTheme,
    activeNotebookMeta,
    activeFolderLabel,
    wordCount,
    activeFolderSegments,
    noteFontSize,
    readerHandedness,
    effectiveNoteAppearance,
    noteOutline,
    showFocusOutlineMenu,
    setShowFocusOutlineMenu,
    focusOutlineMenuRef,
    focusOutlineDropdownRef,
    focusPreviewRef,
    focusHistoryIds,
    handleSelectOutlineItem,
    handleAdjustNoteFontSize,
    handleTopListenButtonClick,
    setAppearanceOpen,
    isNoteDockActive,
    isSpeechActive,
    isSpeakingThisNote,
    pacerIsPlaying,
    pacerConfig,
    pacerCursorStore,
    noteWordsCount,
    localSpeechPrefs,
    noteSpeechStatus,
    noteSpeechSource,
    handleChangeNoteDockMode,
    handleToggleNoteSpeechPlay,
    handleNoteSpeechRewindSeconds,
    handleNoteSpeechStepWord,
    handleNoteSpeechStepSentence,
    updateNoteSpeechPrefs,
    handleToggleNotePacerPlay,
    handleStepNotePacer,
    handleStepNotePacerSentence,
    handleAdjustNotePacerWpm,
    handleCycleNotePacerChunkSize,
    handleCloseNoteDock,
    handleNotePacerWordsChange,
    handleNoteSelectWord,
    handleRelinkMissingMedia,
    onImportMediaPdfToLibrary,
    resolveEmbedNoteForReader,
    linkGraph,
    handleToggleChecklistAtLine,
    handleFocusOpenWikilink,
    findBarOpen,
    findQuery,
    findMatchIdx,
    handlePeekBookCitation,
    citationPeekTarget,
    setCitationPeekTarget,
    onOpenLocation,
    onOpenLocationWithNoteContext,
    tableBuilderOpen,
    setTableBuilderOpen,
    detectedTable,
    setDetectedTable,
    handleConfirmTableBuilder,
    calloutPickerOpen,
    setCalloutPickerOpen,
    calloutInitialBody,
    handleInsertCustomCallout,
    appearanceOpen,
    setWorkspaceDefaultAppearance,
    templatesModalOpen,
    setTemplatesModalOpen,
    handleApplyTemplateToActiveNote,
  } = props;

  return (
    <>
      {activeNote && showOverflowSheet && (
        <Suspense fallback={null}>
          <StudyNoteOverflowSheet
            open={showOverflowSheet}
            onClose={() => setShowOverflowSheet(false)}
            note={activeNote}
            notebooks={notebooks}
            availableFolders={availableFoldersForActiveNote}
            bionicEnabled={bionicConfig.enabled}
            rulerEnabled={rulerConfig.enabled}
            followListenOpen={noteDockOpen}
            canCreateFlashcard={canCreateFlashcard}
            copiedJustNow={copiedNoteId === activeNote.id}
            onChangeNotebook={(nextNbId) => {
              const curFolder = activeNote.folderId
                ? folders.find((f) => f.id === activeNote.folderId)
                : undefined;
              const keepFolder =
                curFolder && (!curFolder.notebookId || curFolder.notebookId === nextNbId);
              handleUpdateActiveNote(
                {
                  notebookId: nextNbId,
                  folderId: keepFolder ? activeNote.folderId : undefined,
                },
                true
              );
            }}
            onChangeFolder={(nextFolderId) =>
              handleUpdateActiveNote({ folderId: nextFolderId }, true)
            }
            onToggleBionic={handleToggleBionicNotes}
            onToggleRuler={() =>
              handleUpdateRulerConfig((prev) => ({ ...prev, enabled: !prev.enabled }))
            }
            onToggleFollowListen={handleToggleFollowListenDock}
            onOpenFocusRead={() => {
              setFocusHistoryIds([]);
              setFocusReadOpen(true);
            }}
            onOpenFind={() => {
              setFindBarOpen(true);
              window.setTimeout(() => {
                findInputRef.current?.focus();
                findInputRef.current?.select();
              }, 35);
            }}
            onCreateFlashcard={handleCreateFlashcardFromActiveNote}
            onTogglePin={() => handleUpdateActiveNote({ pinned: !activeNote.pinned }, true)}
            onCopyMarkdown={() => void handleCopyActiveNoteMarkdown()}
            onExportMarkdown={() => void handleExportActiveNoteMarkdown()}
            onAttachMedia={
              onSaveNoteMediaAsset ? () => mediaInputRef.current?.click() : undefined
            }
            onDeleteNote={() => {
              const toDelete = activeNote.id;
              onDeleteNote(toDelete);
              setActiveNoteId(null);
              setMobilePane('browse');
              onNotify?.({ tone: 'info', message: 'Deleted study note.' });
            }}
          />
        </Suspense>
      )}

      {showVaultDrawer && (
        <Suspense fallback={null}>
          <StudyVaultDrawerSheet
            open={showVaultDrawer}
            onClose={() => setShowVaultDrawer(false)}
            notebooks={notebooks}
            folders={folders}
            folderTree={folderTree}
            tagStats={tagStats}
            totalNotesCount={notes.length}
            dailyNoteCount={dailyNoteCount}
            unfiledNoteCount={unfiledNoteCount}
            noteCountsByNotebook={noteCountsByNotebook}
            activeNotebookId={activeNotebookId}
            activeFolderId={activeFolderId}
            activeTag={activeTag}
            onSelectNotebook={(nbId) => {
              setActiveNotebookId(nbId);
              setActiveFolderId('all');
            }}
            onSelectFolder={(fldId) => setActiveFolderId(fldId)}
            onSelectTag={(tag) => setActiveTag(tag)}
            onDeleteNotebook={(nbId) => {
              onDeleteNotebook(nbId);
              if (activeNotebookId === nbId) setActiveNotebookId('all');
            }}
            showNewNotebookForm={showNewNotebookForm}
            onToggleNewNotebookForm={() => setShowNewNotebookForm((v) => !v)}
            newNotebookName={newNotebookName}
            onChangeNewNotebookName={setNewNotebookName}
            newNotebookColor={newNotebookColor}
            onChangeNewNotebookColor={setNewNotebookColor}
            onSubmitNewNotebook={handleCreateNotebookSubmit}
            showNewFolderForm={showNewFolderForm}
            newFolderParentId={newFolderParentId}
            onStartNewFolder={(parentId) => {
              setNewFolderParentId(parentId);
              setShowNewFolderForm(true);
            }}
            onCancelNewFolder={() => {
              setShowNewFolderForm(false);
              setNewFolderParentId(null);
            }}
            newFolderName={newFolderName}
            onChangeNewFolderName={setNewFolderName}
            onSubmitNewFolder={handleCreateFolderSubmit}
            renderFolderTree={renderFolderTreeNodes(folderTree, true)}
            onOpenObsidianImport={onImportVault ? () => setShowObsidianImport(true) : undefined}
            onExportVaultCollection={() => void handleExportVaultCollection()}
            onExportVaultZip={() => void handleExportVaultZip()}
            canExportNotes={notes.length > 0}
          />
        </Suspense>
      )}

      <TextbookCitationPickerModal
        open={showCitePicker}
        books={books}
        onClose={() => setShowCitePicker(false)}
        onAddCitation={handleAddCitation}
      />

      {showHighlightPicker && (
        <Suspense fallback={null}>
          <HighlightPickerModal
            open={showHighlightPicker}
            annotations={annotations}
            books={books}
            onClose={() => setShowHighlightPicker(false)}
            onInsertHighlight={handleInsertPickedHighlight}
          />
        </Suspense>
      )}

      {onImportVault && showObsidianImport && (
        <Suspense fallback={null}>
          <ObsidianImportModal
            open={showObsidianImport}
            existingNotebooks={notebooks}
            existingFolders={folders}
            existingNotes={notes}
            existingMedia={noteMediaMeta}
            onClose={() => setShowObsidianImport(false)}
            onConfirmImport={async (plan) => {
              await onImportVault(plan);
              const importedNotes = [...plan.notesToCreate, ...plan.notesToUpdate];
              const count = importedNotes.length;
              const mediaCount = plan.mediaToSave?.length ?? 0;
              const folderCount = plan.foldersToCreate.length;
              onNotify?.({
                tone: 'success',
                message:
                  mediaCount > 0
                    ? `Imported ${count} note${count === 1 ? '' : 's'} across ${folderCount} folder${folderCount === 1 ? '' : 's'} and ${mediaCount} attachment${mediaCount === 1 ? '' : 's'}.`
                    : folderCount > 0
                      ? `Imported ${count} note${count === 1 ? '' : 's'} across ${folderCount} folder${folderCount === 1 ? '' : 's'}.`
                      : `Imported ${count} note${count === 1 ? '' : 's'} from Obsidian vault.`,
              });

              if (plan.foldersToCreate.length > 0) {
                setExpandedFolderIds((prev) => {
                  const next = new Set(prev);
                  for (const f of plan.foldersToCreate) next.add(f.id);
                  return next;
                });
              }

              const targetNotebookIds = new Set(
                importedNotes.map((n) => n.notebookId).filter((id): id is string => Boolean(id))
              );
              if (targetNotebookIds.size === 1) {
                setActiveNotebookId(Array.from(targetNotebookIds)[0]);
              } else if (targetNotebookIds.size > 1) {
                setActiveNotebookId('all');
              }
              setActiveFolderId('all');
              setIncludeSubfolderNotes(false);

              const openedNote = plan.notesToCreate[0] ?? plan.notesToUpdate[0];
              if (openedNote && count === 1 && folderCount === 0) {
                openExistingNoteInReadMode(openedNote.id);
              } else {
                if (openedNote) {
                  setActiveNoteId(openedNote.id);
                  setNoteMode('read');
                }
                setMobilePane('browse');
              }
            }}
          />
        </Suspense>
      )}

      {activeNote && focusReadOpen && (
        <Suspense fallback={null}>
          <StudyNoteFocusReadModal
            open={focusReadOpen}
            note={activeNote}
            displayTheme={displayTheme}
            activeNotebookMeta={activeNotebookMeta}
            activeFolderLabel={activeFolderLabel}
            wordCount={wordCount}
            noteMediaMeta={noteMediaMeta}
            activeFolderSegments={activeFolderSegments}
            noteFontSize={noteFontSize}
            bionicConfig={bionicConfig}
            rulerConfig={rulerConfig}
            readerHandedness={readerHandedness}
            effectiveNoteAppearance={effectiveNoteAppearance}
            noteOutline={noteOutline}
            showFocusOutlineMenu={showFocusOutlineMenu}
            setShowFocusOutlineMenu={setShowFocusOutlineMenu}
            focusOutlineMenuRef={focusOutlineMenuRef}
            focusOutlineDropdownRef={focusOutlineDropdownRef}
            focusPreviewRef={focusPreviewRef}
            focusHistoryIds={focusHistoryIds}
            onPopHistory={() => {
              const prevId = focusHistoryIds[focusHistoryIds.length - 1];
              setFocusHistoryIds((h) => h.slice(0, -1));
              if (prevId) setActiveNoteId(prevId);
            }}
            onClose={() => setFocusReadOpen(false)}
            onSelectOutlineItem={handleSelectOutlineItem}
            onAdjustNoteFontSize={handleAdjustNoteFontSize}
            onToggleBionicNotes={handleToggleBionicNotes}
            onUpdateRulerConfig={handleUpdateRulerConfig}
            onTopListenButtonClick={handleTopListenButtonClick}
            onOpenAppearance={() => setAppearanceOpen(true)}
            onCreateFlashcard={canCreateFlashcard ? handleCreateFlashcardFromActiveNote : undefined}
            isNoteDockActive={isNoteDockActive}
            noteDockOpen={noteDockOpen}
            isSpeechActive={isSpeechActive}
            isSpeakingThisNote={isSpeakingThisNote}
            pacerIsPlaying={pacerIsPlaying}
            pacerConfig={pacerConfig}
            pacerCursorStore={pacerCursorStore}
            noteWordsCount={noteWordsCount}
            localSpeechPrefs={localSpeechPrefs}
            noteSpeechStatus={noteSpeechStatus}
            noteSpeechSource={noteSpeechSource}
            onChangeNoteDockMode={handleChangeNoteDockMode}
            onToggleNoteSpeechPlay={handleToggleNoteSpeechPlay}
            onNoteSpeechRewind={() => handleNoteSpeechRewindSeconds(10)}
            onNoteSpeechStepWord={handleNoteSpeechStepWord}
            onNoteSpeechStepSentence={handleNoteSpeechStepSentence}
            onUpdateNoteSpeechPrefs={updateNoteSpeechPrefs}
            onToggleNotePacerPlay={handleToggleNotePacerPlay}
            onStepNotePacer={handleStepNotePacer}
            onStepNotePacerSentence={handleStepNotePacerSentence}
            onAdjustNotePacerWpm={handleAdjustNotePacerWpm}
            onCycleNotePacerChunkSize={handleCycleNotePacerChunkSize}
            onCloseNoteDock={handleCloseNoteDock}
            onNotePacerWordsChange={handleNotePacerWordsChange}
            onNoteSelectWord={handleNoteSelectWord}
            onRelinkMissingMedia={onSaveNoteMediaAsset ? handleRelinkMissingMedia : undefined}
            onImportMediaPdfToLibrary={onImportMediaPdfToLibrary}
            resolveEmbedNote={resolveEmbedNoteForReader}
            wikilinkExists={(normalizedKey) => linkGraph.byNormalizedTitle.has(normalizedKey)}
            onToggleChecklistAtLine={handleToggleChecklistAtLine}
            onFocusOpenWikilink={handleFocusOpenWikilink}
            onSelectTagFromFocus={(tag) => {
              setActiveTag(tag);
              setFocusReadOpen(false);
              setMobilePane('browse');
            }}
            findBarOpen={findBarOpen}
            findQuery={findQuery}
            findMatchIdx={findMatchIdx}
            onOpenLocation={handlePeekBookCitation}
          />
        </Suspense>
      )}

      {citationPeekTarget && (
        <Suspense fallback={null}>
          <CitationPeekPopover
            target={citationPeekTarget}
            books={books}
            annotations={annotations}
            onOpenInReader={(bookId, pageNumber, topicId) => {
              if (activeNote && onOpenLocationWithNoteContext) {
                onOpenLocationWithNoteContext(bookId, pageNumber, topicId, {
                  noteId: activeNote.id,
                  noteTitle: activeNote.title || 'Study Note',
                });
              } else {
                onOpenLocation(bookId, pageNumber, topicId);
              }
            }}
            onClose={() => setCitationPeekTarget(null)}
          />
        </Suspense>
      )}

      {tableBuilderOpen && (
        <Suspense fallback={null}>
          <TableBuilderPopover
            open={tableBuilderOpen}
            initialDraft={detectedTable?.draft ?? null}
            isEditingExisting={Boolean(detectedTable)}
            onClose={() => {
              setTableBuilderOpen(false);
              setDetectedTable(null);
            }}
            onConfirm={handleConfirmTableBuilder}
          />
        </Suspense>
      )}

      {calloutPickerOpen && (
        <Suspense fallback={null}>
          <CalloutPickerPopover
            open={calloutPickerOpen}
            initialBody={calloutInitialBody}
            onClose={() => setCalloutPickerOpen(false)}
            onInsert={handleInsertCustomCallout}
          />
        </Suspense>
      )}

      {activeNote && appearanceOpen && (
        <Suspense fallback={null}>
          <NoteAppearancePopover
            open={appearanceOpen}
            appearance={effectiveNoteAppearance}
            hasPerNoteOverride={Boolean(activeNote.appearance)}
            onChange={(next) => handleUpdateActiveNote({ appearance: next }, true)}
            onSaveAsWorkspaceDefault={(next) => {
              const saved = saveWorkspaceNoteAppearance(next);
              setWorkspaceDefaultAppearance(saved);
              onNotify?.({ tone: 'success', message: 'Saved default note styling.' });
            }}
            onResetToDefault={() => handleUpdateActiveNote({ appearance: undefined }, true)}
            onClose={() => setAppearanceOpen(false)}
          />
        </Suspense>
      )}

      {activeNote && templatesModalOpen && (
        <Suspense fallback={null}>
          <StudyNoteTemplatesModal
            open={templatesModalOpen}
            onClose={() => setTemplatesModalOpen(false)}
            onSelectTemplate={handleApplyTemplateToActiveNote}
          />
        </Suspense>
      )}
    </>
  );
};
