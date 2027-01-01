import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AudioLines,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ChevronUp,
  Eye,
  Loader2,
  Minus,
  Moon,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SkipForward,
  Volume2,
  X,
} from 'lucide-react';
import type { ReaderPaperMode } from '../../types/vade';
import {
  MAX_PACER_WPM,
  MIN_PACER_WPM,
  type PacerChunkSize,
  type WordPacerConfig,
} from '../../lib/bionicReading';
import {
  adjustSpeechRate,
  FINE_SPEECH_RATE_PRESETS,
  formatSpeechRate,
  MAX_SPEECH_RATE,
  MIN_SPEECH_RATE,
  SPEECH_RATE_FINE_STEP,
  type SpeechPreferences,
  type WordGlowDockMode,
} from '../../lib/speechPreferences';
import {
  setActiveSpeechSleepTimer,
  subscribeSpeechSleepTimer,
  type SleepTimerMode,
  type SpeechEngineSource,
  type SpeechPlaybackStatus,
} from '../../lib/hybridSpeechEngine';
import { formatSleepTimerLabel } from '../../lib/speechListeningExtras';
import { useBackHandler } from '../../lib/backNavigation';

type DockMenuKind = 'none' | 'mode' | 'speed' | 'sleep';

const SLEEP_TIMER_OPTIONS: ReadonlyArray<{ mode: SleepTimerMode; label: string }> = [
  { mode: null, label: 'Off' },
  { mode: 15, label: '15 min' },
  { mode: 30, label: '30 min' },
  { mode: 45, label: '45 min' },
  { mode: 60, label: '60 min' },
  { mode: 'chapter', label: 'End of section' },
];

const DESCENDING_SPEED_PRESETS = [...FINE_SPEECH_RATE_PRESETS].sort((a, b) => b - a);

interface ReaderWordPacerDockProps {
  config: WordPacerConfig;
  paperMode: ReaderPaperMode;
  isPlaying: boolean;
  chromeVisible: boolean;
  activePage: number;
  totalPages: number;
  activePageWordCount: number;
  hasScannedNoWords: boolean;
  // Smart Medical Speech state & controls
  dockMode: WordGlowDockMode;
  speechPrefs: SpeechPreferences;
  speechStatus: SpeechPlaybackStatus;
  speechActiveSource: SpeechEngineSource | null;
  onChangeDockMode: (mode: WordGlowDockMode) => void;
  onToggleSpeechPlay: () => void;
  onSpeechStepPrevWord: () => void;
  onSpeechStepNextWord: () => void;
  onSpeechStepPrevSentence: () => void;
  onSpeechStepNextSentence: () => void;
  onSpeechRewind?: () => void;
  onSetSpeechRate: (rate: number) => void;
  onOpenRuleComposer?: () => void;
  onTogglePlay: () => void;
  onStepPrev: () => void;
  onStepNext: () => void;
  onStepPrevSentence: () => void;
  onStepNextSentence: () => void;
  onAdjustWpm: (delta: number) => void;
  onCycleChunkSize: () => void;
  onSkipToNextReadablePage: () => void;
  onClose: () => void;
  contextLabel?: 'book' | 'note';
  inline?: boolean;
  zClassName?: string;
}

/**
 * Unified thumb-zone Follow & Listen Dock supporting silent Visual Pace (Follow) and
 * Smart Medical Read Aloud (Listen) with upward vertical Mode and Speed menus plus
 * dedicated word (< >) and sentence (<< >>) skip controls across all 4 themes.
 */
export const ReaderWordPacerDock: React.FC<ReaderWordPacerDockProps> = ({
  config,
  paperMode,
  isPlaying,
  chromeVisible,
  activePage,
  totalPages,
  activePageWordCount,
  hasScannedNoWords,
  dockMode,
  speechPrefs,
  speechStatus,
  onChangeDockMode,
  onToggleSpeechPlay,
  onSpeechStepPrevWord,
  onSpeechStepNextWord,
  onSpeechStepPrevSentence,
  onSpeechStepNextSentence,
  onSpeechRewind,
  onSetSpeechRate,
  onOpenRuleComposer,
  onTogglePlay,
  onStepPrev,
  onStepNext,
  onStepPrevSentence,
  onStepNextSentence,
  onAdjustWpm,
  onCycleChunkSize,
  onSkipToNextReadablePage,
  onClose,
  contextLabel = 'book',
  inline = false,
  zClassName = 'z-40',
}) => {
  const [openMenu, setOpenMenu] = useState<DockMenuKind>('none');
  const [speedMenuRightPx, setSpeedMenuRightPx] = useState<number>(0);
  const [sleepTimer, setSleepTimer] = useState<{ mode: SleepTimerMode; remainingSec: number | null }>({
    mode: null,
    remainingSec: null,
  });
  const dockWrapperRef = useRef<HTMLDivElement>(null);
  const speedBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    return subscribeSpeechSleepTimer(setSleepTimer);
  }, []);

  const isEinkLight = paperMode === 'eink';
  const isEinkDark = paperMode === 'eink-dark';
  const isNight = paperMode === 'night';
  const isSpeechMode = dockMode === 'speech';
  const speechActive = speechStatus === 'playing' || speechStatus === 'loading';

  const closeMenus = useCallback(() => setOpenMenu('none'), []);

  useBackHandler(
    () => {
      if (openMenu !== 'none') {
        setOpenMenu('none');
        return true;
      }
      return false;
    },
    config.enabled && openMenu !== 'none',
    { dismissOnEscape: true }
  );

  useEffect(() => {
    if (!config.enabled) {
      setOpenMenu('none');
    }
  }, [config.enabled]);

  useEffect(() => {
    if (!isSpeechMode && (openMenu === 'speed' || openMenu === 'sleep')) {
      setOpenMenu('none');
    }
  }, [isSpeechMode, openMenu]);

  useEffect(() => {
    if (openMenu === 'none') return;
    const handleOutside = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (dockWrapperRef.current?.contains(target)) return;
      setOpenMenu('none');
    };
    document.addEventListener('pointerdown', handleOutside);
    return () => document.removeEventListener('pointerdown', handleOutside);
  }, [openMenu]);

  const syncSpeedMenuAnchor = useCallback(() => {
    const wrapperEl = dockWrapperRef.current;
    const btnEl = speedBtnRef.current;
    if (!wrapperEl || !btnEl) return;
    const wrapperRect = wrapperEl.getBoundingClientRect();
    const btnRect = btnEl.getBoundingClientRect();
    const rawRight = Math.max(0, Math.round(wrapperRect.right - btnRect.right));
    const maxSafeRight = Math.max(0, Math.round(wrapperRect.width - 180));
    setSpeedMenuRightPx(Math.min(rawRight, maxSafeRight));
  }, []);

  useEffect(() => {
    if (openMenu !== 'speed') return;
    syncSpeedMenuAnchor();
    window.addEventListener('resize', syncSpeedMenuAnchor);
    return () => window.removeEventListener('resize', syncSpeedMenuAnchor);
  }, [openMenu, syncSpeedMenuAnchor]);

  if (!config.enabled) return null;

  const surfaceClass = isEinkDark
    ? 'bg-black text-white border-[1.5px] border-white'
    : isEinkLight
    ? 'bg-white text-black border-[1.5px] border-black'
    : isNight
    ? 'vade-pacer-dock-surface bg-[#14191F]/95 text-slate-100 border border-[#2B3540] shadow-xl backdrop-blur-md'
    : 'vade-pacer-dock-surface bg-white/95 text-slate-900 border border-slate-200/90 shadow-xl backdrop-blur-md';

  const popoverSurfaceClass = isEinkDark
    ? 'bg-black text-white border-[1.5px] border-white'
    : isEinkLight
    ? 'bg-white text-black border-[1.5px] border-black'
    : isNight
    ? 'vade-pacer-dock-popover bg-[#14191F]/98 text-slate-100 border border-[#2B3540] shadow-2xl backdrop-blur-md'
    : 'vade-pacer-dock-popover bg-white/98 text-slate-900 border border-slate-200 shadow-2xl backdrop-blur-md';

  const ghostBtnClass = isEinkDark
    ? 'text-white hover:bg-white/15 active:bg-white/25'
    : isEinkLight
    ? 'text-black hover:bg-black/10 active:bg-black/15'
    : isNight
    ? 'vade-pacer-dock-ghost text-slate-200 hover:bg-[#212A34] active:bg-[#28333F]'
    : 'vade-pacer-dock-ghost text-slate-700 hover:bg-slate-100 active:bg-slate-200/80';

  const subtleBtnClass = isEinkDark
    ? 'text-white border border-white/75 bg-black hover:bg-white/15'
    : isEinkLight
    ? 'text-black border border-black/75 bg-white hover:bg-black/10'
    : isNight
    ? 'vade-pacer-dock-subtle text-slate-200 border border-[#2B3540] bg-[#1B222B]/85 hover:bg-[#232C37]'
    : 'vade-pacer-dock-subtle text-slate-700 border border-slate-200/90 bg-slate-50/90 hover:bg-slate-100';

  const segmentTrackClass = isEinkDark
    ? 'border border-white/75 bg-black text-white'
    : isEinkLight
    ? 'border border-black/75 bg-white text-black'
    : isNight
    ? 'vade-pacer-dock-segment border border-[#2B3540] bg-[#1B222B]/85 text-slate-100'
    : 'vade-pacer-dock-segment border border-slate-200/90 bg-slate-50/95 text-slate-800';

  const dividerClass = isEinkDark
    ? 'bg-white/35'
    : isEinkLight
    ? 'bg-black/25'
    : isNight
    ? 'vade-pacer-dock-divider bg-[#2B3540]'
    : 'vade-pacer-dock-divider bg-slate-200';

  const menuDivideClass = isEinkDark
    ? 'divide-white/20 border-white/25'
    : isEinkLight
    ? 'divide-black/15 border-black/20'
    : isNight
    ? 'vade-pacer-dock-menu-divide divide-[#232C37] border-[#232C37]'
    : 'vade-pacer-dock-menu-divide divide-slate-100 border-slate-200/80';

  const playBtnClass = isEinkDark
    ? 'bg-white text-black border border-white'
    : isEinkLight
    ? 'bg-black text-white border border-black'
    : isNight
    ? 'vade-pacer-dock-primary bg-[#4DA897] text-[#0B0E11] hover:bg-[#5DBBA9]'
    : 'vade-pacer-dock-primary bg-[#1E4D45] text-white hover:bg-[#173D37]';

  const activeRowClass = isEinkDark
    ? 'bg-white text-black font-semibold'
    : isEinkLight
    ? 'bg-black text-white font-semibold'
    : isNight
    ? 'vade-pacer-dock-active-row bg-[#22323A] text-[#7CD0BF] font-semibold'
    : 'vade-pacer-dock-active-row bg-[#1E4D45]/10 text-[#1E4D45] font-semibold';

  const triggerOpenClass = isEinkDark
    ? 'bg-white text-black border-white'
    : isEinkLight
    ? 'bg-black text-white border-black'
    : isNight
    ? 'vade-pacer-dock-trigger-open bg-[#26323F] text-white border-[#4DA897]/60'
    : 'vade-pacer-dock-trigger-open bg-[#1E4D45]/10 text-[#1E4D45] border-[#1E4D45]/40';

  const bottomOffsetClass = chromeVisible
    ? 'bottom-[calc(64px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]'
    : 'bottom-[max(0.75rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px))]';

  const chunkLabel: Record<PacerChunkSize, string> = {
    1: '1W',
    2: '2W',
    3: '3W',
  };

  const atBookStart = activePage <= 1 && activePageWordCount === 0;
  const atBookEnd = activePage >= totalPages && activePageWordCount === 0;
  const formattedRate = formatSpeechRate(speechPrefs.rate);
  const canSlowDown = speechPrefs.rate > MIN_SPEECH_RATE + 0.005;
  const canSpeedUp = speechPrefs.rate < MAX_SPEECH_RATE - 0.005;
  const placement = inline
    ? 'sticky top-[calc(4rem+env(safe-area-inset-top,0px))]'
    : `fixed inset-x-2 sm:inset-x-4 ${bottomOffsetClass}`;
  const menuPosition = inline ? 'top-[calc(100%+8px)]' : 'bottom-[calc(100%+8px)]';

  return (
    <div
      role="region"
      aria-label={
        isSpeechMode
          ? 'Follow & Listen read aloud controls'
          : 'Follow & Listen reading pacer controls'
      }
      data-testid="reader-word-pacer-dock"
      data-paper-mode={paperMode}
      onClick={(e) => e.stopPropagation()}
      className={`pointer-events-none ${placement} ${zClassName} flex flex-col items-center gap-2`}
    >
      {hasScannedNoWords && (
        <div
          data-testid="pacer-no-text-banner"
          className={`pointer-events-auto max-w-full inline-flex flex-wrap items-center justify-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium ${surfaceClass}`}
        >
          <span className="truncate">
            {contextLabel === 'note'
              ? 'No readable text in this note'
              : `No selectable text on page ${activePage}`}
          </span>
          {contextLabel !== 'note' && activePage < totalPages && (
            <button
              type="button"
              onClick={onSkipToNextReadablePage}
              className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] px-3 py-1 rounded-lg inline-flex items-center gap-1.5 text-[11px] font-semibold whitespace-nowrap shrink-0 ${playBtnClass}`}
            >
              <SkipForward className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Skip to Text</span>
            </button>
          )}
        </div>
      )}

      {/* Outer relative wrapper keeps upward vertical pop-ups unclipped by horizontal scroll */}
      <div ref={dockWrapperRef} className="pointer-events-auto relative w-fit max-w-full">
        {/* Vertical Mode Pop-Up Menu */}
        {openMenu === 'mode' && (
          <div
            role="menu"
            aria-label="Follow or Listen mode"
            data-testid="pacer-mode-menu"
            className={`absolute ${menuPosition} left-0 z-50 min-w-[176px] max-w-[calc(100vw-16px)] rounded-xl p-1.5 overflow-hidden ${popoverSurfaceClass} ${
              isEinkLight || isEinkDark ? '' : 'vade-popover-in'
            }`}
          >
            <div className={`flex flex-col divide-y ${menuDivideClass}`}>
              <button
                type="button"
                role="menuitemradio"
                aria-checked={!isSpeechMode}
                data-testid="pacer-mode-visual-btn"
                onClick={() => {
                  onChangeDockMode('pacer');
                  closeMenus();
                }}
                className={`min-h-[38px] w-full px-3.5 py-2 rounded-lg flex items-center justify-between gap-2.5 text-left text-xs transition-colors whitespace-nowrap ${
                  !isSpeechMode ? activeRowClass : ghostBtnClass
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Follow (Visual)</span>
                </span>
                {!isSpeechMode && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
              </button>

              <button
                type="button"
                role="menuitemradio"
                aria-checked={isSpeechMode}
                data-testid="pacer-mode-speech-btn"
                onClick={() => {
                  onChangeDockMode('speech');
                  closeMenus();
                }}
                className={`min-h-[38px] w-full px-3.5 py-2 rounded-lg flex items-center justify-between gap-2.5 text-left text-xs transition-colors whitespace-nowrap ${
                  isSpeechMode ? activeRowClass : ghostBtnClass
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Listen (Voice)</span>
                </span>
                {isSpeechMode && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
              </button>
            </div>
          </div>
        )}

        {/* Vertical Fine Speed Pop-Up Menu */}
        {openMenu === 'speed' && isSpeechMode && (
          <div
            role="dialog"
            aria-label="Playback speed controls"
            data-testid="speech-rate-menu"
            style={{ right: `${speedMenuRightPx}px` }}
            className={`absolute ${menuPosition} z-50 w-[178px] max-w-[calc(100vw-16px)] rounded-xl overflow-hidden flex flex-col ${popoverSurfaceClass} ${
              isEinkLight || isEinkDark ? '' : 'vade-popover-in'
            }`}
          >
            {/* Fine 0.05x Stepper Header */}
            <div className={`p-1.5 border-b ${menuDivideClass} flex items-center justify-between gap-1`}>
              <button
                type="button"
                data-testid="speech-rate-fine-down"
                aria-label="Decrease speed by 0.05x"
                disabled={!canSlowDown}
                onClick={() =>
                  onSetSpeechRate(adjustSpeechRate(speechPrefs.rate, -SPEECH_RATE_FINE_STEP))
                }
                className={`min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg transition-colors disabled:opacity-30 ${ghostBtnClass}`}
              >
                <Minus className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              <div className="flex flex-col items-center justify-center leading-none select-none px-1">
                <span
                  data-testid="speech-rate-fine-value"
                  className="font-mono-num tabular-nums text-xs font-bold leading-none"
                >
                  {formattedRate}
                </span>
                <span className="text-[9px] opacity-65 mt-1 leading-none whitespace-nowrap">
                  ±0.05× step
                </span>
              </div>

              <button
                type="button"
                data-testid="speech-rate-fine-up"
                aria-label="Increase speed by 0.05x"
                disabled={!canSpeedUp}
                onClick={() =>
                  onSetSpeechRate(adjustSpeechRate(speechPrefs.rate, SPEECH_RATE_FINE_STEP))
                }
                className={`min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg transition-colors disabled:opacity-30 ${ghostBtnClass}`}
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Vertical Speed Presets */}
            <div
              role="radiogroup"
              aria-label="Speed presets"
              className={`max-h-[min(248px,calc(var(--vade-vv-height,100dvh)-160px))] overflow-y-auto overscroll-contain p-1.5 divide-y ${menuDivideClass}`}
            >
              {DESCENDING_SPEED_PRESETS.map((preset) => {
                const isSelected = Math.abs(speechPrefs.rate - preset) < 0.02;
                return (
                  <button
                    key={preset}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    data-testid={`speech-rate-preset-${preset}`}
                    onClick={() => {
                      onSetSpeechRate(preset);
                      closeMenus();
                    }}
                    className={`min-h-[36px] w-full px-3.5 py-1.5 rounded-lg flex items-center justify-between gap-2 font-mono-num tabular-nums text-xs transition-colors whitespace-nowrap ${
                      isSelected ? activeRowClass : ghostBtnClass
                    }`}
                  >
                    <span>{formatSpeechRate(preset)}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Vertical Sleep Timer Pop-Up Menu */}
        {openMenu === 'sleep' && isSpeechMode && (
          <div
            role="menu"
            aria-label="Sleep timer"
            data-testid="speech-sleep-menu"
            className={`absolute ${menuPosition} right-0 z-50 w-[168px] max-w-[calc(100vw-16px)] rounded-xl p-1.5 overflow-hidden ${popoverSurfaceClass} ${
              isEinkLight || isEinkDark ? '' : 'vade-popover-in'
            }`}
          >
            <div className={`flex flex-col divide-y ${menuDivideClass}`}>
              {SLEEP_TIMER_OPTIONS.map((opt) => {
                const isSelected = sleepTimer.mode === opt.mode;
                return (
                  <button
                    key={String(opt.mode)}
                    type="button"
                    role="menuitemradio"
                    aria-checked={isSelected}
                    data-testid={`speech-sleep-opt-${String(opt.mode ?? 'off')}`}
                    onClick={() => {
                      setActiveSpeechSleepTimer(opt.mode);
                      closeMenus();
                    }}
                    className={`min-h-[36px] w-full px-3 py-1.5 rounded-lg flex items-center justify-between gap-2 text-left text-xs transition-colors whitespace-nowrap ${
                      isSelected ? activeRowClass : ghostBtnClass
                    }`}
                  >
                    <span>{opt.label}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Main Horizontal Floating Dock Bar */}
        <div
          className={`w-fit max-w-full overflow-x-auto vade-no-scrollbar flex items-center gap-0.5 sm:gap-1.5 px-1.5 py-1.5 sm:px-2 sm:py-1.5 rounded-xl ${surfaceClass} ${
            isEinkLight || isEinkDark ? '' : 'vade-popover-in'
          }`}
        >
          {/* Compact Mode Trigger (opens vertical Follow / Listen menu) */}
          <button
            type="button"
            data-testid="pacer-mode-menu-btn"
            aria-haspopup="menu"
            aria-expanded={openMenu === 'mode'}
            aria-label={
              isSpeechMode
                ? 'Mode: Listen (Read Aloud). Tap to switch mode'
                : 'Mode: Follow (Visual Pace). Tap to switch mode'
            }
            onClick={() => setOpenMenu((prev) => (prev === 'mode' ? 'none' : 'mode'))}
            className={`h-9 min-h-[36px] min-w-[40px] px-2.5 py-1.5 flex items-center justify-center gap-1 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              openMenu === 'mode' ? `border ${triggerOpenClass}` : subtleBtnClass
            }`}
          >
            {isSpeechMode ? (
              <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <ChevronUp
              className={`w-3 h-3 opacity-70 transition-transform shrink-0 ${
                openMenu === 'mode' ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          <div aria-hidden="true" className={`w-px h-5 mx-0.5 shrink-0 ${dividerClass}`} />

          {/* Unified 5-Button Transport: << Prev Sentence | < Prev Word | Play/Pause | Next Word > | Next Sentence >> */}
          <div className="flex items-center gap-0 sm:gap-0.5 shrink-0">
            <button
              type="button"
              data-testid={
                isSpeechMode ? 'speech-prev-sentence-btn' : 'pacer-prev-sentence-btn'
              }
              aria-label="Skip back one sentence"
              title="Previous sentence"
              onClick={() => {
                closeMenus();
                if (isSpeechMode) onSpeechStepPrevSentence();
                else onStepPrevSentence();
              }}
              disabled={atBookStart}
              className={`h-9 min-h-[36px] min-w-[28px] sm:min-w-[34px] flex items-center justify-center rounded-lg transition-colors disabled:opacity-35 whitespace-nowrap shrink-0 ${ghostBtnClass}`}
            >
              <ChevronsLeft className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              data-testid={isSpeechMode ? 'speech-prev-word-btn' : 'pacer-step-prev-btn'}
              aria-label="Previous word"
              title="Previous word"
              onClick={() => {
                closeMenus();
                if (isSpeechMode) onSpeechStepPrevWord();
                else onStepPrev();
              }}
              disabled={atBookStart}
              className={`h-9 min-h-[36px] min-w-[28px] sm:min-w-[34px] flex items-center justify-center rounded-lg transition-colors disabled:opacity-35 whitespace-nowrap shrink-0 ${ghostBtnClass}`}
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>

            {isSpeechMode ? (
              <button
                type="button"
                data-testid="speech-play-pause-btn"
                aria-label={speechActive ? 'Pause read aloud' : 'Start read aloud'}
                aria-pressed={speechActive}
                onClick={() => {
                  closeMenus();
                  onToggleSpeechPlay();
                }}
                className={`h-9 min-h-[36px] min-w-[40px] sm:min-w-[44px] mx-0.5 px-3 sm:px-3.5 py-1.5 flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${playBtnClass}`}
              >
                {speechStatus === 'loading' ? (
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                ) : speechStatus === 'playing' ? (
                  <Pause className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">
                  {speechStatus === 'loading'
                    ? 'Loading'
                    : speechStatus === 'playing'
                    ? 'Pause'
                    : 'Listen'}
                </span>
              </button>
            ) : (
              <button
                type="button"
                data-testid="pacer-play-pause-btn"
                aria-label={isPlaying ? 'Pause word pacer' : 'Play word pacer'}
                aria-pressed={isPlaying}
                onClick={() => {
                  closeMenus();
                  onTogglePlay();
                }}
                className={`h-9 min-h-[36px] min-w-[40px] sm:min-w-[44px] mx-0.5 px-3 sm:px-3.5 py-1.5 flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${playBtnClass}`}
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">{isPlaying ? 'Pause' : 'Read'}</span>
              </button>
            )}

            <button
              type="button"
              data-testid={isSpeechMode ? 'speech-next-word-btn' : 'pacer-step-next-btn'}
              aria-label="Next word"
              title="Next word"
              onClick={() => {
                closeMenus();
                if (isSpeechMode) onSpeechStepNextWord();
                else onStepNext();
              }}
              disabled={atBookEnd}
              className={`h-9 min-h-[36px] min-w-[28px] sm:min-w-[34px] flex items-center justify-center rounded-lg transition-colors disabled:opacity-35 whitespace-nowrap shrink-0 ${ghostBtnClass}`}
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              data-testid={
                isSpeechMode ? 'speech-next-sentence-btn' : 'pacer-next-sentence-btn'
              }
              aria-label="Skip forward one sentence"
              title="Next sentence"
              onClick={() => {
                closeMenus();
                if (isSpeechMode) onSpeechStepNextSentence();
                else onStepNextSentence();
              }}
              disabled={atBookEnd}
              className={`h-9 min-h-[36px] min-w-[28px] sm:min-w-[34px] flex items-center justify-center rounded-lg transition-colors disabled:opacity-35 whitespace-nowrap shrink-0 ${ghostBtnClass}`}
            >
              <ChevronsRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div aria-hidden="true" className={`w-px h-5 mx-0.5 shrink-0 ${dividerClass}`} />

          {isSpeechMode ? (
            <>
              {onSpeechRewind && (
                <button
                  type="button"
                  data-testid="speech-rewind-10s-btn"
                  aria-label="Rewind 10 seconds"
                  title="Zone-out rewind (−10s)"
                  disabled={atBookStart}
                  onClick={() => {
                    closeMenus();
                    onSpeechRewind();
                  }}
                  className={`h-9 min-h-[36px] min-w-[34px] sm:min-w-[40px] px-1.5 flex flex-col items-center justify-center rounded-lg transition-colors disabled:opacity-35 whitespace-nowrap shrink-0 ${subtleBtnClass}`}
                >
                  <RotateCcw className="w-3.5 h-3.5 leading-none" aria-hidden="true" />
                  <span className="font-mono-num text-[9px] font-bold leading-none mt-0.5">
                    -10s
                  </span>
                </button>
              )}

              {/* Playback Speed Trigger (opens vertical fine speed menu) */}
              <button
                ref={speedBtnRef}
                type="button"
                data-testid="speech-rate-btn"
                aria-haspopup="dialog"
                aria-expanded={openMenu === 'speed'}
                aria-label={`Playback speed ${formattedRate}. Tap for speed menu`}
                onClick={() => setOpenMenu((prev) => (prev === 'speed' ? 'none' : 'speed'))}
                className={`h-9 min-h-[36px] min-w-[42px] px-2 sm:px-3 py-1.5 flex items-center justify-center gap-0.5 sm:gap-1 rounded-lg font-mono-num tabular-nums text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  openMenu === 'speed' ? `border ${triggerOpenClass}` : subtleBtnClass
                }`}
              >
                <span>{formattedRate}</span>
                <ChevronUp
                  className={`w-3 h-3 opacity-65 transition-transform shrink-0 ${
                    openMenu === 'speed' ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                data-testid="speech-sleep-btn"
                aria-haspopup="menu"
                aria-expanded={openMenu === 'sleep'}
                aria-label={
                  sleepTimer.mode !== null
                    ? `Sleep timer active: ${formatSleepTimerLabel(sleepTimer.remainingSec, sleepTimer.mode)}`
                    : 'Set sleep timer'
                }
                title="Sleep timer"
                onClick={() => setOpenMenu((prev) => (prev === 'sleep' ? 'none' : 'sleep'))}
                className={`h-9 min-h-[36px] min-w-[32px] sm:min-w-[36px] px-1.5 flex items-center justify-center gap-1 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  openMenu === 'sleep' || sleepTimer.mode !== null
                    ? `border ${triggerOpenClass}`
                    : subtleBtnClass
                }`}
              >
                <Moon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {sleepTimer.mode !== null && (
                  <span className="font-mono-num tabular-nums text-[10px] font-semibold">
                    {sleepTimer.mode === 'chapter'
                      ? 'Sec'
                      : formatSleepTimerLabel(sleepTimer.remainingSec, sleepTimer.mode)}
                  </span>
                )}
              </button>

              {onOpenRuleComposer && (
                <button
                  type="button"
                  data-testid="dock-add-speech-rule-btn"
                  aria-label="Add pronunciation reading rule"
                  title="Add pronunciation rule"
                  onClick={() => {
                    closeMenus();
                    onOpenRuleComposer();
                  }}
                  className={`h-9 min-h-[36px] min-w-[32px] sm:min-w-[36px] flex items-center justify-center rounded-lg transition-colors whitespace-nowrap shrink-0 ${subtleBtnClass}`}
                >
                  <AudioLines className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
              )}
            </>
          ) : (
            <>
              {/* Unified WPM Speed Segmented Control */}
              <div
                className={`h-9 flex items-center rounded-lg overflow-hidden shrink-0 ${segmentTrackClass}`}
              >
                <button
                  type="button"
                  data-testid="pacer-wpm-down-btn"
                  aria-label="Decrease reading speed"
                  disabled={config.wpm <= MIN_PACER_WPM}
                  onClick={() => {
                    closeMenus();
                    onAdjustWpm(-25);
                  }}
                  className={`h-full min-w-[28px] sm:min-w-[34px] px-1 flex items-center justify-center transition-colors disabled:opacity-30 shrink-0 ${ghostBtnClass}`}
                >
                  <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>

                <div
                  data-testid="pacer-wpm-readout"
                  className="px-1 sm:px-2 flex flex-col items-center justify-center leading-none select-none shrink-0 min-w-[32px] sm:min-w-[40px]"
                >
                  <span className="font-mono-num tabular-nums text-[11px] sm:text-xs font-bold leading-none">
                    {config.wpm}
                  </span>
                  <span className="text-[8px] sm:text-[9px] font-medium uppercase tracking-wider opacity-65 leading-none mt-0.5">
                    WPM
                  </span>
                </div>

                <button
                  type="button"
                  data-testid="pacer-wpm-up-btn"
                  aria-label="Increase reading speed"
                  disabled={config.wpm >= MAX_PACER_WPM}
                  onClick={() => {
                    closeMenus();
                    onAdjustWpm(25);
                  }}
                  className={`h-full min-w-[28px] sm:min-w-[34px] px-1 flex items-center justify-center transition-colors disabled:opacity-30 shrink-0 ${ghostBtnClass}`}
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                data-testid="pacer-chunk-cycle-btn"
                aria-label={`Words per step: ${config.chunkSize}. Tap to change`}
                onClick={() => {
                  closeMenus();
                  onCycleChunkSize();
                }}
                className={`h-9 min-h-[36px] min-w-[38px] px-2.5 py-1.5 flex items-center justify-center rounded-lg font-mono-num tabular-nums text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${subtleBtnClass}`}
              >
                {chunkLabel[config.chunkSize]}
              </button>
            </>
          )}

          <button
            type="button"
            data-testid="pacer-close-btn"
            aria-label="Turn off Follow & Listen dock"
            onClick={() => {
              closeMenus();
              onClose();
            }}
            className={`h-9 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg transition-colors shrink-0 ${ghostBtnClass}`}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
