import { modalFocusRef } from '../../lib/focusManagement';
import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Palette, RotateCcw, X } from 'lucide-react';
import type { NoteAppearanceSettings } from '../../types/vade';
import { useKeyboardViewport } from '../../lib/keyboardViewport';
import { useScrollLock } from '../../lib/scrollLock';
import { useBackHandler } from '../../lib/backNavigation';
import {
  DEFAULT_NOTE_APPEARANCE,
  NOTE_ACCENT_TONES,
  NOTE_CARD_STYLE_OPTIONS,
  NOTE_FONT_OPTIONS,
  NOTE_MEASURE_OPTIONS,
  NOTE_SIZE_OPTIONS,
  NOTE_SPACING_OPTIONS,
} from '../../lib/noteAppearance';

interface NoteAppearancePopoverProps {
  open: boolean;
  appearance: NoteAppearanceSettings;
  hasPerNoteOverride?: boolean;
  onChange: (next: NoteAppearanceSettings) => void;
  onSaveAsWorkspaceDefault?: (next: NoteAppearanceSettings) => void;
  onResetToDefault?: () => void;
  onClose: () => void;
}

export const NoteAppearancePopover: React.FC<NoteAppearancePopoverProps> = ({
  open,
  appearance,
  hasPerNoteOverride = false,
  onChange,
  onSaveAsWorkspaceDefault,
  onResetToDefault,
  onClose,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, onClose]);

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

  const { bottomInset } = useKeyboardViewport();

  if (!open || typeof document === 'undefined') return null;

  const update = (patch: Partial<NoteAppearanceSettings>) => {
    onChange({ ...appearance, ...patch });
  };

  return createPortal(
    <div
      role="dialog"
      ref={modalFocusRef}
      aria-modal="true"
      aria-label="Note Typography and Card Styling"
      data-testid="note-appearance-popover"
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget) onClose();
      }}
      onPointerDown={(e) => e.stopPropagation()}
      style={bottomInset > 0 ? { paddingBottom: `${bottomInset}px` } : undefined}
      className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center vade-dialog-backdrop vade-backdrop-in px-0 sm:px-4 pt-[calc(0.5rem+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="vade-dialog-surface vade-sheet-up sm:vade-modal-in w-full sm:max-w-md vade-vv-modal-max-h sm:max-h-[85dvh] flex flex-col rounded-t-3xl sm:rounded-2xl overflow-hidden pb-safe"
      >
        <div className="sm:hidden pt-2.5 pb-0.5 flex justify-center shrink-0" aria-hidden="true">
          <span className="vade-sheet-handle" />
        </div>
        <div className="vade-dialog-header px-4 py-3">
          <div className="flex items-center gap-2 min-w-0">
            <Palette
              className="w-4 h-4 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white shrink-0"
              aria-hidden="true"
            />
            <h3 className="font-display text-sm sm:text-base font-semibold text-[var(--vade-ink)] truncate">
              Note Typography &amp; Card Style
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close appearance studio"
            className="vade-icon-btn shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div data-vade-scroll-container="true" className="vade-dialog-body p-4 space-y-4">
          {/* Typeface Pairing */}
          <div className="space-y-1.5">
            <span className="block text-[11px] font-medium text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white">
              Typeface Pairing
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {NOTE_FONT_OPTIONS.map((opt) => {
                const active = appearance.fontPreset === opt.id;
                const fontCls =
                  opt.id === 'serif'
                    ? '[font-family:var(--font-display)]'
                    : opt.id === 'mono'
                      ? '[font-family:var(--font-mono)]'
                      : '[font-family:var(--font-sans)]';
                return (
                  <button
                    key={opt.id}
                    type="button"
                    data-testid={`note-style-font-${opt.id}`}
                    aria-pressed={active}
                    onClick={() => update({ fontPreset: opt.id })}
                    className={`min-h-[54px] px-2.5 py-2 rounded-xl border text-center transition-colors flex flex-col items-center justify-center gap-0.5 ${
                      active
                        ? 'border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:border-2 eink:border-black eink:bg-black eink:text-white eink-dark:border-2 eink-dark:border-white eink-dark:bg-white eink-dark:text-black'
                        : 'border-[var(--vade-border)] eink:border-black eink-dark:border-white text-[var(--vade-ink)] eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]'
                    }`}
                  >
                    <span className={`text-base font-semibold ${fontCls}`}>
                      {opt.previewText}
                    </span>
                    <span className="text-[11px] font-medium truncate max-w-full">
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Text Size + Line Spacing (full-width stacked rows prevent pill crowding at all widths) */}
          <div className="grid grid-cols-1 gap-3.5">
            <div className="space-y-1.5 min-w-0">
              <span className="block text-[11px] font-medium text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white">
                Text Size
              </span>
              <div className="vade-segmented-track grid grid-cols-3 gap-1">
                {NOTE_SIZE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    data-testid={`note-style-size-${opt.id}`}
                    aria-pressed={appearance.fontSize === opt.id}
                    onClick={() => update({ fontSize: opt.id })}
                    className={`w-full min-h-[36px] min-w-0 px-2 rounded-lg text-xs font-semibold overflow-hidden truncate transition-colors ${
                      appearance.fontSize === opt.id
                        ? 'bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs'
                        : 'text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 min-w-0">
              <span className="block text-[11px] font-medium text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white">
                Line Spacing
              </span>
              <div className="vade-segmented-track grid grid-cols-3 gap-1">
                {NOTE_SPACING_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    data-testid={`note-style-spacing-${opt.id}`}
                    aria-pressed={appearance.lineSpacing === opt.id}
                    onClick={() => update({ lineSpacing: opt.id })}
                    className={`w-full min-h-[36px] min-w-0 px-2 rounded-lg text-xs font-semibold overflow-hidden truncate transition-colors ${
                      appearance.lineSpacing === opt.id
                        ? 'bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs'
                        : 'text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Reading Width */}
          <div className="space-y-1.5 min-w-0">
            <span className="block text-[11px] font-medium text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white">
              Reading Measure
            </span>
            <div className="vade-segmented-track grid grid-cols-3 gap-1">
              {NOTE_MEASURE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`note-style-measure-${opt.id}`}
                  aria-pressed={appearance.measure === opt.id}
                  onClick={() => update({ measure: opt.id })}
                  className={`w-full min-h-[36px] min-w-0 px-2 rounded-lg text-xs font-semibold overflow-hidden truncate transition-colors ${
                    appearance.measure === opt.id
                      ? 'bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs'
                      : 'text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Visual Note Card Frame */}
          <div className="space-y-1.5">
            <span className="block text-[11px] font-medium text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white">
              Note Card Frame
            </span>
            <div className="grid grid-cols-1 gap-1.5">
              {NOTE_CARD_STYLE_OPTIONS.map((opt) => {
                const active = appearance.cardStyle === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    data-testid={`note-style-card-${opt.id}`}
                    aria-pressed={active}
                    onClick={() => update({ cardStyle: opt.id })}
                    className={`min-h-[46px] px-3 py-2 rounded-xl border text-left transition-colors flex items-center justify-between gap-2 ${
                      active
                        ? 'border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:border-2 eink:border-black eink:bg-black eink:text-white eink-dark:border-2 eink-dark:border-white eink-dark:bg-white eink-dark:text-black'
                        : 'border-[var(--vade-border)] eink:border-black eink-dark:border-white text-[var(--vade-ink)] eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold">{opt.label}</p>
                      <p className="text-[11px] opacity-75">{opt.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Card Accent Tone (used for Framed & Accent Header cards) */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="text-[11px] font-medium text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white">
              Card Accent Tone
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {NOTE_ACCENT_TONES.map((tone) => {
                const active = appearance.accentTone === tone.id;
                return (
                  <button
                    key={tone.id}
                    type="button"
                    data-testid={`note-style-tone-${tone.id}`}
                    title={tone.label}
                    aria-label={`Select ${tone.label} card accent`}
                    aria-pressed={active}
                    onClick={() => update({ accentTone: tone.id })}
                    className={`w-6 h-6 rounded-full ${tone.swatchClass} border border-black/15 dark:border-white/25 transition-transform ${
                      active
                        ? 'ring-2 ring-[var(--vade-ink)] ring-offset-2 ring-offset-[var(--vade-surface-card)] scale-110'
                        : 'opacity-80 hover:opacity-100'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>

        <div className="px-4 py-3 border-t border-[var(--vade-border)] eink:border-black eink-dark:border-white flex flex-wrap items-center justify-between gap-2 shrink-0 bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black">
          <div className="flex items-center gap-1.5">
            {onResetToDefault ? (
              <button
                type="button"
                onClick={onResetToDefault}
                className="vade-btn-ghost text-xs"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{hasPerNoteOverride ? 'Use Default' : 'Reset'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onChange({ ...DEFAULT_NOTE_APPEARANCE })}
                className="vade-btn-ghost text-xs"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
            {onSaveAsWorkspaceDefault && (
              <button
                type="button"
                data-testid="note-style-set-default-btn"
                onClick={() => onSaveAsWorkspaceDefault(appearance)}
                className="vade-btn-secondary text-xs"
              >
                <span>Set Default</span>
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="vade-btn-primary text-xs"
          >
            Done
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
