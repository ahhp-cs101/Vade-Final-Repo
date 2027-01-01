import React from 'react';
import type { ReaderPaperMode } from '../../types/vade';
import type { SpeechEngineSource, SpeechPlaybackStatus } from '../../lib/hybridSpeechEngine';
import type { SpeechPreferences } from '../../lib/speechPreferences';
import type { WordPacerConfig } from '../../lib/bionicReading';
import { ReaderScannedPageOcrBanner } from './ReaderScannedPageOcrBanner';
import { ReaderWordPacerDock } from './ReaderWordPacerDock';

interface ReaderFloatingAidsProps {
  loadError: string | null;
  hasPdfDoc: boolean;
  bionicHasScannedNoWords: boolean;
  showOverflowMenu: boolean;
  hasSelectionDraft: boolean;
  hasActiveAnnotNote: boolean;
  reflowSelectionActive: boolean;
  pageNumber: number;
  totalPages: number;
  nativeSafUri?: string;
  effectiveChromeVisible: boolean;
  isEinkDark: boolean;
  isEinkLight: boolean;
  nightPaper: boolean;
  paperMode: ReaderPaperMode;
  wordPacer: WordPacerConfig;
  pacerIsPlaying: boolean;
  pacerActivePage: number;
  activePageWordCount: number;
  pacerHasScannedNoWords: boolean;
  effectiveSpeechPrefs: SpeechPreferences;
  speechStatus: SpeechPlaybackStatus;
  speechActiveSource: SpeechEngineSource | null;
  flashNotice: (msg: string) => void;
  onReviewOcr: () => void;
  onSkipToNextReadablePage: () => void;
  onChangeDockMode: (mode: SpeechPreferences['dockMode']) => void;
  onToggleSpeechPlay: () => void;
  onSpeechRewind: () => void;
  onSpeechStepPrevWord: () => void;
  onSpeechStepNextWord: () => void;
  onSpeechStepPrevSentence: () => void;
  onSpeechStepNextSentence: () => void;
  onSetSpeechRate: (rate: number) => void;
  onOpenRuleComposer: () => void;
  onTogglePacerPlay: () => void;
  onStepPacerPrev: () => void;
  onStepPacerNext: () => void;
  onStepPacerPrevSentence: () => void;
  onStepPacerNextSentence: () => void;
  onAdjustPacerWpm: (delta: number) => void;
  onCyclePacerChunkSize: () => void;
  onCloseWordPacer: () => void;
}

export const ReaderFloatingAids: React.FC<ReaderFloatingAidsProps> = ({
  loadError,
  hasPdfDoc,
  bionicHasScannedNoWords,
  showOverflowMenu,
  hasSelectionDraft,
  hasActiveAnnotNote,
  reflowSelectionActive,
  pageNumber,
  totalPages,
  nativeSafUri,
  effectiveChromeVisible,
  isEinkDark,
  isEinkLight,
  nightPaper,
  paperMode,
  wordPacer,
  pacerIsPlaying,
  pacerActivePage,
  activePageWordCount,
  pacerHasScannedNoWords,
  effectiveSpeechPrefs,
  speechStatus,
  speechActiveSource,
  flashNotice,
  onReviewOcr,
  onSkipToNextReadablePage,
  onChangeDockMode,
  onToggleSpeechPlay,
  onSpeechRewind,
  onSpeechStepPrevWord,
  onSpeechStepNextWord,
  onSpeechStepPrevSentence,
  onSpeechStepNextSentence,
  onSetSpeechRate,
  onOpenRuleComposer,
  onTogglePacerPlay,
  onStepPacerPrev,
  onStepPacerNext,
  onStepPacerPrevSentence,
  onStepPacerNextSentence,
  onAdjustPacerWpm,
  onCyclePacerChunkSize,
  onCloseWordPacer,
}) => {
  if (loadError || !hasPdfDoc) return null;

  return (
    <>
      {bionicHasScannedNoWords &&
        !showOverflowMenu &&
        !hasSelectionDraft &&
        !hasActiveAnnotNote &&
        !reflowSelectionActive && (
          <ReaderScannedPageOcrBanner
            onReviewOcr={onReviewOcr}
            pageNumber={pageNumber}
            totalPages={totalPages}
            nativeSafUri={nativeSafUri}
            effectiveChromeVisible={effectiveChromeVisible}
            isEinkDark={isEinkDark}
            isEinkLight={isEinkLight}
            nightPaper={nightPaper}
            flashNotice={flashNotice}
            onSkipToNextReadablePage={onSkipToNextReadablePage}
          />
        )}

      <ReaderWordPacerDock
        config={wordPacer}
        paperMode={paperMode}
        isPlaying={pacerIsPlaying}
        chromeVisible={effectiveChromeVisible}
        activePage={pacerActivePage}
        totalPages={totalPages}
        activePageWordCount={activePageWordCount}
        hasScannedNoWords={pacerHasScannedNoWords}
        dockMode={effectiveSpeechPrefs.dockMode}
        speechPrefs={effectiveSpeechPrefs}
        speechStatus={speechStatus}
        speechActiveSource={speechActiveSource}
        onChangeDockMode={onChangeDockMode}
        onToggleSpeechPlay={onToggleSpeechPlay}
        onSpeechRewind={onSpeechRewind}
        onSpeechStepPrevWord={onSpeechStepPrevWord}
        onSpeechStepNextWord={onSpeechStepNextWord}
        onSpeechStepPrevSentence={onSpeechStepPrevSentence}
        onSpeechStepNextSentence={onSpeechStepNextSentence}
        onSetSpeechRate={onSetSpeechRate}
        onOpenRuleComposer={onOpenRuleComposer}
        onTogglePlay={onTogglePacerPlay}
        onStepPrev={onStepPacerPrev}
        onStepNext={onStepPacerNext}
        onStepPrevSentence={onStepPacerPrevSentence}
        onStepNextSentence={onStepPacerNextSentence}
        onAdjustWpm={onAdjustPacerWpm}
        onCycleChunkSize={onCyclePacerChunkSize}
        onSkipToNextReadablePage={onSkipToNextReadablePage}
        onClose={onCloseWordPacer}
      />
    </>
  );
};
