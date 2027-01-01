import { modalFocusRef } from '../../lib/focusManagement';
import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertOctagon,
  AlertTriangle,
  Check,
  CheckCircle2,
  FileText,
  FlaskConical,
  HelpCircle,
  Info,
  Lightbulb,
  MessageSquareQuote,
  Sparkles,
  X,
} from 'lucide-react';
import {
  buildCalloutMarkdown,
  CALLOUT_VISUAL_PRESETS,
  type CalloutFoldOption,
  type SemanticCalloutId,
} from '../../lib/noteAppearance';
import { useKeyboardViewport } from '../../lib/keyboardViewport';
import { useScrollLock } from '../../lib/scrollLock';
import { useBackHandler } from '../../lib/backNavigation';

interface CalloutPickerPopoverProps {
  open: boolean;
  initialBody?: string;
  onClose: () => void;
  onInsert: (calloutMarkdown: string) => void;
}

const CALLOUT_ICONS: Record<
  SemanticCalloutId,
  React.FC<{ className?: string; 'aria-hidden'?: boolean }>
> = {
  clinical: Sparkles,
  note: Info,
  tip: Lightbulb,
  warning: AlertTriangle,
  question: HelpCircle,
  failure: AlertOctagon,
  abstract: FileText,
  success: CheckCircle2,
  example: FlaskConical,
};

export const CalloutPickerPopover: React.FC<CalloutPickerPopoverProps> = ({
  open,
  initialBody = '',
  onClose,
  onInsert,
}) => {
  const [selectedType, setSelectedType] = useState<SemanticCalloutId>('clinical');
  const [customTitle, setCustomTitle] = useState('Clinical Pearl');
  const [fold, setFold] = useState<CalloutFoldOption>('static');
  const [bodyDraft, setBodyDraft] = useState('');

  useEffect(() => {
    if (!open) return;
    setSelectedType('clinical');
    setCustomTitle('Clinical Pearl');
    setFold('static');
    setBodyDraft(initialBody.trim());
  }, [open, initialBody]);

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

  const activePreset =
    CALLOUT_VISUAL_PRESETS.find((p) => p.id === selectedType) ??
    CALLOUT_VISUAL_PRESETS[0];
  const ActiveIcon = CALLOUT_ICONS[activePreset.id];

  const handleSelectType = (nextId: SemanticCalloutId) => {
    const prevDefault = activePreset.defaultHeading;
    const nextPreset =
      CALLOUT_VISUAL_PRESETS.find((p) => p.id === nextId) ?? CALLOUT_VISUAL_PRESETS[0];
    setSelectedType(nextId);
    if (!customTitle.trim() || customTitle.trim() === prevDefault) {
      setCustomTitle(nextPreset.defaultHeading);
    }
  };

  return createPortal(
    <div
      role="dialog"
      ref={modalFocusRef}
      aria-modal="true"
      aria-label="Color-Coded Callout Picker"
      data-testid="callout-picker-popover"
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
        className="vade-dialog-surface vade-sheet-up sm:vade-modal-in w-full sm:max-w-lg vade-vv-modal-max-h sm:max-h-[85dvh] flex flex-col rounded-t-3xl sm:rounded-2xl overflow-hidden pb-safe"
      >
        <div className="sm:hidden pt-2.5 pb-0.5 flex justify-center shrink-0" aria-hidden="true">
          <span className="vade-sheet-handle" />
        </div>
        <div className="vade-dialog-header px-4 py-3">
          <div className="flex items-center gap-2 min-w-0">
            <MessageSquareQuote
              className="w-4 h-4 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white shrink-0"
              aria-hidden="true"
            />
            <h3 className="font-display text-sm sm:text-base font-semibold text-[var(--vade-ink)] truncate">
              Insert Semantic Callout
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close callout picker"
            className="vade-icon-btn shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div data-vade-scroll-container="true" className="vade-dialog-body p-4 space-y-3.5">
          {/* Color-coded Preset Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {CALLOUT_VISUAL_PRESETS.map((preset) => {
              const Icon = CALLOUT_ICONS[preset.id];
              const isSelected = preset.id === selectedType;
              return (
                <button
                  key={preset.id}
                  type="button"
                  data-testid={`callout-picker-option-${preset.id}`}
                  aria-pressed={isSelected}
                  onClick={() => handleSelectType(preset.id)}
                  className={`min-h-[54px] px-2.5 py-2 rounded-xl border text-left transition-all flex flex-col justify-between gap-1 ${
                    preset.cardPreviewClass
                  } ${
                    isSelected
                      ? 'ring-2 ring-[var(--vade-accent)] eink:ring-black eink-dark:ring-white'
                      : 'opacity-85 hover:opacity-100'
                  }`}
                >
                  <div className={`flex items-center gap-1.5 text-xs font-semibold ${preset.titleClass}`}>
                    <span
                      className={`w-2 h-2 rounded-full ${preset.swatchClass} eink:bg-black eink-dark:bg-white shrink-0`}
                      aria-hidden="true"
                    />
                    <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden={true} />
                    <span className="truncate">{preset.label}</span>
                  </div>
                  <p className="text-[10px] text-[var(--vade-ink-muted)] eink:text-neutral-700 eink-dark:text-neutral-300 line-clamp-1">
                    {preset.shortDesc}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Live Callout Card Preview */}
          <div className={`rounded-xl border px-3.5 py-2.5 space-y-1 ${activePreset.cardPreviewClass}`}>
            <div className={`flex items-center justify-between gap-2 text-xs font-semibold ${activePreset.titleClass}`}>
              <span className="inline-flex items-center gap-1.5 min-w-0">
                <ActiveIcon className="w-4 h-4 shrink-0" aria-hidden={true} />
                <span className="truncate">{customTitle.trim() || activePreset.defaultHeading}</span>
              </span>
              {fold !== 'static' && (
                <span className="font-mono-num text-[10px] opacity-75 shrink-0">
                  {fold === 'open' ? 'Expanded' : 'Collapsed'}
                </span>
              )}
            </div>
            <p className="text-xs text-[var(--vade-ink)] eink:text-black eink-dark:text-white opacity-85 whitespace-pre-wrap break-words">
              {bodyDraft.trim() || activePreset.shortDesc}
            </p>
          </div>

          {/* Custom Heading & Fold Behavior */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <label
                htmlFor="callout-custom-title"
                className="block text-[11px] font-medium text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white"
              >
                Callout Title
              </label>
              <input
                id="callout-custom-title"
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder={activePreset.defaultHeading}
                className="w-full min-h-[38px] px-3 rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black text-xs text-[var(--vade-ink)] eink:text-black eink-dark:text-white"
              />
            </div>

            <div className="space-y-1 min-w-0">
              <span className="block text-[11px] font-medium text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white">
                Folding
              </span>
              <div className="vade-segmented-track grid grid-cols-3 gap-0.5">
                {(
                  [
                    { id: 'static', label: 'Static' },
                    { id: 'open', label: 'Open' },
                    { id: 'closed', label: 'Folded' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFold(opt.id)}
                    aria-pressed={fold === opt.id}
                    className={`w-full min-h-[34px] min-w-0 px-1.5 rounded-lg text-[11px] font-semibold overflow-hidden truncate transition-colors ${
                      fold === opt.id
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

          <div className="space-y-1">
            <label
              htmlFor="callout-body-text"
              className="block text-[11px] font-medium text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white"
            >
              Callout Content (optional)
            </label>
            <textarea
              id="callout-body-text"
              rows={2}
              value={bodyDraft}
              onChange={(e) => setBodyDraft(e.target.value)}
              placeholder="Write the pearl, warning, or diagnostic criteria…"
              className="w-full px-3 py-2 rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black text-xs text-[var(--vade-ink)] eink:text-black eink-dark:text-white resize-y"
            />
          </div>
        </div>

        <div className="px-4 py-3 border-t border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-end gap-2 shrink-0 bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black">
          <button type="button" onClick={onClose} className="vade-btn-secondary text-xs">
            Cancel
          </button>
          <button
            type="button"
            data-testid="callout-picker-insert-btn"
            onClick={() =>
              onInsert(
                buildCalloutMarkdown({
                  calloutType: selectedType,
                  title: customTitle,
                  fold,
                  body: bodyDraft,
                })
              )
            }
            className="vade-btn-primary text-xs"
          >
            <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Insert Callout</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
