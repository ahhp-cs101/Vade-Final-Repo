import { modalFocusRef } from '../../lib/focusManagement';
import { useScrollLock } from '../../lib/scrollLock';
import { useBackHandler } from '../../lib/backNavigation';
import React from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  BookOpen,
  Eye,
  Layers,
  LayoutTemplate,
  ListTree,
  Palette,
  Ruler,
  Volume2,
  X,
} from 'lucide-react';
import type {
  DisplayTheme,
  NoteAppearanceSettings,
  ReaderPaperMode,
  StudyNote,
  StudyNoteMediaMeta,
  StudyNotebook,
} from '../../types/vade';
import type {
  BionicReadingConfig,
  PacerWordTokenLike,
  WordPacerConfig,
} from '../../lib/bionicReading';
import type { PacerCursorStore } from '../../lib/pacerCursorStore';
import type { ReadingRulerConfig } from '../../lib/readingRuler';
import type { SpeechEngineSource, SpeechPlaybackStatus } from '../../lib/hybridSpeechEngine';
import { clampSpeechRate, type SpeechPreferences, type WordGlowDockMode } from '../../lib/speechPreferences';
import { normalizeNoteTitleKey } from '../../lib/studyNotesVault';
import type { NoteOutlineHeading } from '../../lib/studyNoteWorkflow';
import { CLINICAL_NOTE_TEMPLATES, type ClinicalNoteTemplate } from '../../lib/studyNoteTemplates';
import { MarkdownRichText, type EmbeddedNoteContent } from '../MarkdownRichText';
import { ReaderFocusRuler } from '../reader/ReaderFocusRuler';
import { ReaderWordPacerDock } from '../reader/ReaderWordPacerDock';
import { NoteStyledCanvas } from '../noteEditor/NoteStyledCanvas';

function toPaperMode(theme: DisplayTheme | undefined): ReaderPaperMode {
  if (theme === 'dark') return 'night';
  if (theme === 'eink') return 'eink';
  if (theme === 'eink-dark') return 'eink-dark';
  return 'paper';
}

interface StudyNoteFocusReadModalProps {
  open: boolean;
  note: StudyNote;
  displayTheme?: DisplayTheme;
  activeNotebookMeta?: StudyNotebook | null;
  activeFolderLabel?: string | null;
  wordCount: number;
  noteMediaMeta: StudyNoteMediaMeta[];
  activeFolderSegments: string[];
  noteFontSize: number;
  bionicConfig: BionicReadingConfig;
  rulerConfig: ReadingRulerConfig;
  readerHandedness?: 'right' | 'left';
  effectiveNoteAppearance: NoteAppearanceSettings;
  noteOutline: NoteOutlineHeading[];
  showFocusOutlineMenu: boolean;
  setShowFocusOutlineMenu: React.Dispatch<React.SetStateAction<boolean>>;
  focusOutlineMenuRef: React.RefObject<HTMLDivElement | null>;
  focusOutlineDropdownRef: React.RefObject<HTMLDivElement | null>;
  focusPreviewRef: React.RefObject<HTMLElement | null>;
  focusHistoryIds: string[];
  onPopHistory: () => void;
  onClose: () => void;
  onSelectOutlineItem: (item: NoteOutlineHeading, fromFocusModal?: boolean) => void;
  onAdjustNoteFontSize: (delta: number) => void;
  onToggleBionicNotes: () => void;
  onUpdateRulerConfig: (updater: (prev: ReadingRulerConfig) => ReadingRulerConfig) => void;
  onTopListenButtonClick: () => void;
  onOpenAppearance: () => void;
  onCreateFlashcard?: () => void;
  isNoteDockActive: boolean;
  noteDockOpen: boolean;
  isSpeechActive: boolean;
  isSpeakingThisNote: boolean;
  pacerIsPlaying: boolean;
  pacerConfig: WordPacerConfig;
  pacerCursorStore: PacerCursorStore;
  noteWordsCount: number;
  localSpeechPrefs: SpeechPreferences;
  noteSpeechStatus: SpeechPlaybackStatus;
  noteSpeechSource: SpeechEngineSource | null;
  onChangeNoteDockMode: (nextMode: WordGlowDockMode) => void;
  onToggleNoteSpeechPlay: () => void;
  onNoteSpeechRewind?: () => void;
  onNoteSpeechStepWord: (dir: 1 | -1) => void;
  onNoteSpeechStepSentence: (dir: 1 | -1) => void;
  onUpdateNoteSpeechPrefs: (updater: (prev: SpeechPreferences) => SpeechPreferences) => void;
  onToggleNotePacerPlay: () => void;
  onStepNotePacer: (dir: 1 | -1) => void;
  onStepNotePacerSentence: (dir: 1 | -1) => void;
  onAdjustNotePacerWpm: (delta: number) => void;
  onCycleNotePacerChunkSize: () => void;
  onCloseNoteDock: () => void;
  onNotePacerWordsChange: (words: ReadonlyArray<PacerWordTokenLike>) => void;
  onNoteSelectWord: (wordIndex: number) => void;
  onRelinkMissingMedia?: (missingTarget: string, file: File) => Promise<void> | void;
  onImportMediaPdfToLibrary?: (media: StudyNoteMediaMeta) => Promise<void> | void;
  resolveEmbedNote: (target: string) => EmbeddedNoteContent | null;
  wikilinkExists: (target: string) => boolean;
  onToggleChecklistAtLine: (lineIndex: number) => void;
  onFocusOpenWikilink: (target: string) => void;
  onSelectTagFromFocus: (tag: string) => void;
  findBarOpen: boolean;
  findQuery: string;
  findMatchIdx: number;
  onOpenLocation: (bookId: string, pageNumber: number, topicId?: string) => void;
}

export const StudyNoteFocusReadModal: React.FC<StudyNoteFocusReadModalProps> = ({
  open,
  note,
  displayTheme,
  activeNotebookMeta,
  activeFolderLabel,
  wordCount,
  noteMediaMeta,
  activeFolderSegments,
  noteFontSize,
  bionicConfig,
  rulerConfig,
  readerHandedness,
  effectiveNoteAppearance,
  noteOutline,
  showFocusOutlineMenu,
  setShowFocusOutlineMenu,
  focusOutlineMenuRef,
  focusOutlineDropdownRef,
  focusPreviewRef,
  focusHistoryIds,
  onPopHistory,
  onClose,
  onSelectOutlineItem,
  onAdjustNoteFontSize,
  onToggleBionicNotes,
  onUpdateRulerConfig,
  onTopListenButtonClick,
  onOpenAppearance,
  onCreateFlashcard,
  isNoteDockActive,
  noteDockOpen,
  isSpeechActive,
  isSpeakingThisNote,
  pacerIsPlaying,
  pacerConfig,
  pacerCursorStore,
  noteWordsCount,
  localSpeechPrefs,
  noteSpeechStatus,
  noteSpeechSource,
  onChangeNoteDockMode,
  onToggleNoteSpeechPlay,
  onNoteSpeechRewind,
  onNoteSpeechStepWord,
  onNoteSpeechStepSentence,
  onUpdateNoteSpeechPrefs,
  onToggleNotePacerPlay,
  onStepNotePacer,
  onStepNotePacerSentence,
  onAdjustNotePacerWpm,
  onCycleNotePacerChunkSize,
  onCloseNoteDock,
  onNotePacerWordsChange,
  onNoteSelectWord,
  onRelinkMissingMedia,
  onImportMediaPdfToLibrary,
  resolveEmbedNote,
  wikilinkExists,
  onToggleChecklistAtLine,
  onFocusOpenWikilink,
  onSelectTagFromFocus,
  findBarOpen,
  findQuery,
  findMatchIdx,
  onOpenLocation,
}) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      ref={modalFocusRef}
      aria-modal="true"
      aria-label={`Focus reading: ${note.title || 'Study Note'}`}
      data-testid="study-note-focus-read-modal"
      data-paper-mode={toPaperMode(displayTheme)}
      data-bionic-dim={bionicConfig.dimSuffix ? 'true' : 'false'}
      className="fixed inset-0 z-50 flex flex-col bg-[var(--vade-surface-canvas)] eink:bg-white eink-dark:bg-black text-[var(--vade-ink)] eink:text-black eink-dark:text-white overscroll-none"
    >
      <header className="relative px-4 sm:px-6 py-2.5 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white flex flex-wrap items-center justify-between gap-2 bg-[var(--vade-surface-bar)] eink:bg-white eink-dark:bg-black backdrop-blur-md pt-safe">
        <div className="flex items-center gap-2 min-w-0">
          {focusHistoryIds.length > 0 && (
            <button
              type="button"
              onClick={onPopHistory}
              className="vade-btn-secondary min-h-[34px] px-3.5 text-xs"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back</span>
            </button>
          )}
          <div className="min-w-0">
            <h2 className="font-display text-base sm:text-lg font-semibold truncate">
              {note.title || 'Untitled Note'}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-1.5 min-w-0 max-w-full">
          <div className="flex items-center gap-1.5 overflow-x-auto vade-no-scrollbar min-w-0 py-1">
            {noteOutline.length > 0 && (
              <div ref={focusOutlineMenuRef} className="relative shrink-0">
                <button
                  type="button"
                  data-testid="study-note-focus-outline-btn"
                  onClick={() => setShowFocusOutlineMenu((v) => !v)}
                  aria-expanded={showFocusOutlineMenu}
                  aria-haspopup="menu"
                  className={
                    showFocusOutlineMenu
                      ? 'vade-btn-primary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs'
                      : 'vade-btn-secondary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs'
                  }
                >
                  <ListTree className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Outline</span>
                </button>
              </div>
            )}

            <div className="inline-flex items-center rounded-lg border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white overflow-hidden shrink-0">
              <button
                type="button"
                onClick={() => onAdjustNoteFontSize(-1)}
                aria-label="Decrease note font size"
                disabled={noteFontSize <= 14}
                className="min-h-[38px] sm:min-h-[34px] px-3 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-[#1A2129] disabled:opacity-40"
              >
                A-
              </button>
              <span className="px-2 font-mono-num text-[11px] text-slate-500 dark:text-slate-400">
                {noteFontSize}px
              </span>
              <button
                type="button"
                onClick={() => onAdjustNoteFontSize(1)}
                aria-label="Increase note font size"
                disabled={noteFontSize >= 22}
                className="min-h-[38px] sm:min-h-[34px] px-3 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-[#1A2129] disabled:opacity-40"
              >
                A+
              </button>
            </div>

            <button
              type="button"
              onClick={onToggleBionicNotes}
              aria-pressed={bionicConfig.enabled}
              className={
                bionicConfig.enabled
                  ? 'vade-btn-primary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs'
                  : 'vade-btn-secondary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs'
              }
            >
              <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Bionic</span>
            </button>

            <button
              type="button"
              onClick={() =>
                onUpdateRulerConfig((prev) => ({ ...prev, enabled: !prev.enabled }))
              }
              aria-pressed={rulerConfig.enabled}
              className={
                rulerConfig.enabled
                  ? 'vade-btn-primary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs'
                  : 'vade-btn-secondary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs'
              }
            >
              <Ruler className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Ruler</span>
            </button>

            <button
              type="button"
              onClick={onTopListenButtonClick}
              aria-pressed={noteDockOpen}
              className={
                noteDockOpen || isSpeakingThisNote
                  ? 'vade-btn-primary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs'
                  : 'vade-btn-secondary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs'
              }
            >
              <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {isSpeechActive
                  ? 'Pause'
                  : pacerIsPlaying
                    ? 'Following'
                    : isSpeakingThisNote
                      ? 'Resume'
                      : 'Listen'}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenAppearance}
              aria-label="Typography and card style"
              className="vade-btn-secondary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs"
            >
              <Palette className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Style</span>
            </button>

            {onCreateFlashcard && (
              <button
                type="button"
                onClick={onCreateFlashcard}
                className="vade-btn-secondary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs text-[var(--vade-accent-text)]"
              >
                <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>+ Card</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Exit focus reading"
            data-testid="close-focus-read-btn"
            className="vade-icon-btn shrink-0 min-w-[44px] min-h-[44px]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {showFocusOutlineMenu && noteOutline.length > 0 && (
          <div
            ref={focusOutlineDropdownRef}
            role="menu"
            aria-label="Headings in this note"
            className="absolute end-4 sm:end-6 top-full mt-1.5 z-[70] w-[min(17rem,calc(100vw-2rem))] max-h-72 overflow-y-auto rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-2xl py-1.5 divide-y divide-[var(--vade-border-subtle)]/60"
          >
            {noteOutline.map((item) => (
              <button
                key={`focus-${item.lineIndex}-${item.domId}`}
                type="button"
                role="menuitem"
                onClick={() => onSelectOutlineItem(item, true)}
                style={{ paddingInlineStart: `${Math.min(item.depth - 1, 3) * 12 + 12}px` }}
                className="w-full min-h-[38px] pe-3 py-2 text-start text-xs text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] flex items-center justify-between gap-2"
              >
                <span className="truncate">{item.text}</span>
                <span className="font-mono-num text-[10px] text-slate-400 shrink-0">
                  H{item.depth}
                </span>
              </button>
            ))}
          </div>
        )}
      </header>

      <div className="relative flex-1 min-h-0 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto overscroll-contain">
          <article
            ref={focusPreviewRef}
            style={{ fontSize: `${noteFontSize}px`, lineHeight: 1.7 }}
            className={`mx-auto max-w-[74ch] px-4 sm:px-8 py-8 space-y-5 ${
              isNoteDockActive ? 'pb-32' : 'pb-24'
            }`}
          >
            <NoteStyledCanvas
              appearance={effectiveNoteAppearance}
              headerLabel={activeNotebookMeta?.name}
              headerMeta={activeFolderLabel || `${wordCount} words`}
            >
              <header className="space-y-1.5 pb-4 mb-4 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white">
                <h1 className="font-display text-2xl sm:text-3xl font-semibold leading-tight">
                  {note.title || 'Untitled Note'}
                </h1>
                {note.tags.length > 0 && (
                  <p className="font-mono-num text-xs text-slate-500 dark:text-slate-400">
                    {note.tags.map((t) => `#${t}`).join(' · ')}
                  </p>
                )}
              </header>

              {note.content.trim() ? (
                <MarkdownRichText
                  key={note.id}
                  text={note.content}
                  variant="default"
                  displayTheme={displayTheme}
                  noteMediaList={noteMediaMeta}
                  noteFolderSegments={activeFolderSegments}
                  onRelinkMissingMedia={onRelinkMissingMedia}
                  onImportMediaPdfToLibrary={onImportMediaPdfToLibrary}
                  bionicConfig={bionicConfig}
                  resolveEmbedNote={resolveEmbedNote}
                  wordPacerEnabled={isNoteDockActive && open}
                  spotlightActive={Boolean(
                    isNoteDockActive &&
                      open &&
                      localSpeechPrefs.spotlightMode &&
                      (localSpeechPrefs.dockMode === 'pacer'
                        ? pacerIsPlaying
                        : noteSpeechStatus === 'playing' ||
                          noteSpeechStatus === 'paused' ||
                          noteSpeechStatus === 'loading')
                  )}
                  pacerPageNumber={1}
                  pacerCursorStore={pacerCursorStore}
                  pacerChunkSize={pacerConfig.chunkSize}
                  wordHighlightStyle={localSpeechPrefs.wordHighlightStyle}
                  sentenceTrack={localSpeechPrefs.sentenceTrack}
                  isEinkMode={displayTheme === 'eink' || displayTheme === 'eink-dark'}
                  onPacerWordsChange={open ? onNotePacerWordsChange : undefined}
                  onPacerSelectWord={onNoteSelectWord}
                  wikilinkExists={(target) => Boolean(wikilinkExists(normalizeNoteTitleKey(target)))}
                  onToggleTaskLine={onToggleChecklistAtLine}
                  onWikilinkClick={(target) => onFocusOpenWikilink(target)}
                  onTagClick={(tag) => onSelectTagFromFocus(tag)}
                  highlightQuery={findBarOpen ? findQuery : ''}
                  activeHighlightIndex={findMatchIdx}
                  onBookCitationClick={(bookId, pageNumber, topicId) => {
                    onClose();
                    onOpenLocation(bookId, pageNumber, topicId);
                  }}
                />
              ) : (
                <p className="text-sm italic text-slate-500 dark:text-slate-400">
                  Nothing written in this note yet.
                </p>
              )}

              {note.bookCitations.length > 0 && (
                <footer className="mt-6 pt-6 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white space-y-2">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Linked Textbook Pages
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {note.bookCitations.map((cite) => (
                      <button
                        key={cite.id}
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenLocation(cite.bookId, cite.pageNumber, cite.topicId);
                        }}
                        className="vade-btn-secondary"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-[var(--vade-accent-text)]" />
                        <span>{cite.bookTitle}</span>
                        <span className="font-mono-num text-slate-500">p. {cite.pageNumber}</span>
                      </button>
                    ))}
                  </div>
                </footer>
              )}
            </NoteStyledCanvas>
          </article>
        </div>

        {rulerConfig.enabled && (
          <ReaderFocusRuler
            config={rulerConfig}
            paperMode={toPaperMode(displayTheme)}
            readerHandedness={readerHandedness ?? 'right'}
            reflowMode={true}
            zoom={1}
            reflowMetrics={{ fontSize: noteFontSize, lineHeight: 1.7 }}
            topInset={16}
            bottomInset={isNoteDockActive ? 92 : 16}
            onChangeConfig={onUpdateRulerConfig}
          />
        )}
      </div>

      {isNoteDockActive && (
        <ReaderWordPacerDock
          config={{ ...pacerConfig, enabled: true }}
          paperMode={toPaperMode(displayTheme)}
          isPlaying={pacerIsPlaying}
          chromeVisible={false}
          activePage={1}
          totalPages={1}
          activePageWordCount={noteWordsCount}
          hasScannedNoWords={noteWordsCount === 0}
          dockMode={localSpeechPrefs.dockMode}
          speechPrefs={localSpeechPrefs}
          speechStatus={noteSpeechStatus}
          speechActiveSource={noteSpeechSource}
          onChangeDockMode={onChangeNoteDockMode}
          onToggleSpeechPlay={onToggleNoteSpeechPlay}
          onSpeechRewind={onNoteSpeechRewind}
          onSpeechStepPrevWord={() => onNoteSpeechStepWord(-1)}
          onSpeechStepNextWord={() => onNoteSpeechStepWord(1)}
          onSpeechStepPrevSentence={() => onNoteSpeechStepSentence(-1)}
          onSpeechStepNextSentence={() => onNoteSpeechStepSentence(1)}
          onSetSpeechRate={(nextRate) =>
            onUpdateNoteSpeechPrefs((prev) => ({ ...prev, rate: clampSpeechRate(nextRate) }))
          }
          onTogglePlay={onToggleNotePacerPlay}
          onStepPrev={() => onStepNotePacer(-1)}
          onStepNext={() => onStepNotePacer(1)}
          onStepPrevSentence={() => onStepNotePacerSentence(-1)}
          onStepNextSentence={() => onStepNotePacerSentence(1)}
          onAdjustWpm={onAdjustNotePacerWpm}
          onCycleChunkSize={onCycleNotePacerChunkSize}
          onSkipToNextReadablePage={() => {}}
          onClose={onCloseNoteDock}
          contextLabel="note"
          zClassName="z-[60]"
        />
      )}
    </div>
  );
};

interface StudyNoteTemplatesModalProps {
  open: boolean;
  onClose: () => void;
  onSelectTemplate: (tpl: ClinicalNoteTemplate) => void;
}

export const StudyNoteTemplatesModal: React.FC<StudyNoteTemplatesModalProps> = ({
  open,
  onClose,
  onSelectTemplate,
}) => {
  useScrollLock(open);
  useBackHandler(
    () => {
      if (open) {
        onClose();
        return true;
      }
      return false;
    },
    open,
    { dismissOnEscape: true }
  );

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      role="dialog"
      ref={modalFocusRef}
      aria-modal="true"
      aria-label="Insert Clinical Template"
      data-testid="study-note-templates-modal"
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget) onClose();
      }}
      onPointerDown={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center vade-dialog-backdrop vade-backdrop-in px-0 sm:px-4 pt-[calc(0.5rem+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="vade-dialog-surface vade-sheet-up sm:vade-modal-in w-full sm:max-w-md vade-vv-modal-max-h sm:max-h-[80dvh] flex flex-col rounded-t-3xl sm:rounded-2xl overflow-hidden pb-safe"
      >
        <div className="sm:hidden pt-2.5 pb-0.5 flex justify-center shrink-0" aria-hidden="true">
          <span className="vade-sheet-handle" />
        </div>
        <div className="vade-dialog-header px-4 py-3">
          <div className="flex items-center gap-2 min-w-0">
            <LayoutTemplate
              className="w-4 h-4 text-[var(--vade-accent-text)] shrink-0"
              aria-hidden="true"
            />
            <h3 className="font-display text-sm sm:text-base font-semibold text-[var(--vade-ink)] truncate">
              Clinical Templates
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close templates"
            className="vade-icon-btn"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div data-vade-scroll-container="true" className="vade-dialog-body p-3 divide-y divide-[var(--vade-border-subtle)] eink:divide-black/30 eink-dark:divide-white/30">
          {CLINICAL_NOTE_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => {
                onClose();
                onSelectTemplate(tpl);
              }}
              className="w-full px-3 py-3 text-start hover:bg-[var(--vade-surface-hover)] rounded-xl transition-colors"
            >
              <p className="text-xs font-semibold text-[var(--vade-ink)] eink:text-black eink-dark:text-white">
                {tpl.label}
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--vade-ink-muted)] eink:text-neutral-700 eink-dark:text-neutral-300">
                {tpl.shortDesc}
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>,
    document.body
  );
};
