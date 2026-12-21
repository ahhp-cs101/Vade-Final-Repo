import React from 'react';
import { AlignJustify, BookOpen, Minus, Plus, Type } from 'lucide-react';
import type { ReaderTool } from './highlightPalette';

export interface ReflowTypographyBarProps {
  tool: ReaderTool;
  fontSize: number;
  fontFamily: 'serif' | 'sans';
  lineSpacing: 'compact' | 'normal' | 'airy';
  seamlessFlow: boolean;
  isEinkDark: boolean;
  isEinkLight: boolean;
  isNight: boolean;
  toolbarBgClass: string;
  onDecreaseFontSize: () => void;
  onIncreaseFontSize: () => void;
  onToggleFontFamily: () => void;
  onCycleLineSpacing: () => void;
  onToggleSeamlessFlow: () => void;
}

/**
 * Memoized compact Reading Mode typography bar so high-frequency selection,
 * scroll, and TTS updates inside ReaderReflowView skip re-rendering controls.
 */
export const ReflowTypographyBar: React.FC<ReflowTypographyBarProps> = React.memo(
  ({
    tool,
    fontSize,
    fontFamily,
    lineSpacing,
    seamlessFlow,
    isEinkDark,
    isEinkLight,
    isNight,
    toolbarBgClass,
    onDecreaseFontSize,
    onIncreaseFontSize,
    onToggleFontFamily,
    onCycleLineSpacing,
    onToggleSeamlessFlow,
  }) => (
    <div
      className={`shrink-0 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-5 py-2 text-xs ${toolbarBgClass}`}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center gap-1.5 min-w-0">
        <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span className="font-semibold whitespace-nowrap">Reading Mode</span>
        <span className="hidden sm:inline opacity-65 text-[11px] truncate">
          {tool === 'highlight'
            ? '· Highlight active'
            : tool === 'underline'
            ? '· Underline active'
            : '· Text Reflow'}
        </span>
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        <div className="inline-flex items-center rounded-lg border border-current/25 overflow-hidden">
          <button
            type="button"
            data-testid="reflow-font-dec"
            onClick={onDecreaseFontSize}
            aria-label="Decrease reading font size"
            className="relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] min-w-[34px] px-2 flex items-center justify-center hover:bg-current/10"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span className="px-2 py-0.5 font-mono-num text-[11px] font-medium">
            {fontSize}px
          </span>
          <button
            type="button"
            data-testid="reflow-font-inc"
            onClick={onIncreaseFontSize}
            aria-label="Increase reading font size"
            className="relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] min-w-[34px] px-2 flex items-center justify-center hover:bg-current/10"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          data-testid="reflow-font-family-btn"
          onClick={onToggleFontFamily}
          className="relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] rounded-lg border border-current/25 px-3 py-1 text-[11px] font-medium hover:bg-current/10 whitespace-nowrap"
          title="Switch font family"
        >
          <Type className="w-3 h-3" />
          {fontFamily === 'serif' ? 'Serif' : 'Sans'}
        </button>

        <button
          type="button"
          data-testid="reflow-spacing-btn"
          onClick={onCycleLineSpacing}
          className="relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] rounded-lg border border-current/25 px-3 py-1 text-[11px] font-medium hover:bg-current/10 capitalize whitespace-nowrap"
          title="Cycle line spacing"
        >
          <AlignJustify className="w-3 h-3" />
          {lineSpacing}
        </button>

        <button
          type="button"
          data-testid="reflow-seamless-flow-btn"
          aria-pressed={seamlessFlow}
          onClick={onToggleSeamlessFlow}
          className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] rounded-lg border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
            seamlessFlow
              ? isEinkDark
                ? 'border-white bg-white text-black'
                : isEinkLight
                ? 'border-black bg-black text-white'
                : isNight
                ? 'border-[var(--vade-pacer-night-accent,#4DA897)]/60 bg-[var(--vade-pacer-night-accent,#4DA897)]/15 text-[var(--vade-pacer-night-accent,#7CD0BF)]'
                : 'border-[var(--vade-accent-border)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)]'
              : 'border-current/25 hover:bg-current/10 opacity-80'
          }`}
          title={
            seamlessFlow
              ? 'Seamless cross-page paragraph flow ON'
              : 'Show visual breaks at every page boundary'
          }
        >
          <BookOpen className="w-3 h-3 shrink-0" aria-hidden="true" />
          <span>{seamlessFlow ? 'Flow' : 'Breaks'}</span>
        </button>
      </div>
    </div>
  )
);
ReflowTypographyBar.displayName = 'ReflowTypographyBar';
