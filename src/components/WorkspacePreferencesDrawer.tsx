import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Contrast,
  Database,
  FileText,
  FolderOpen,
  Hand,
  Moon,
  Palette,
  Plus,
  ShieldCheck,
  SlidersHorizontal,
  Square,
  Sun,
  Trash2,
  Type,
  Volume2,
  X,
} from 'lucide-react';
import type { DisplayTheme, Md3ColorPreset } from '../types/vade';
import { isAnyEinkTheme } from '../lib/displayTheme';
import { getMd3PresetPreviewSwatch, MD3_COLOR_PRESETS } from '../lib/md3Theme';
import type { NativeDynamicThemePalette } from '../lib/nativeSafBridge';
import { useBackHandler } from '../lib/backNavigation';
import { useDialogFocus } from '../lib/focusManagement';
import { useScrollLock } from '../lib/scrollLock';
import { PROSE_IME_PROPS } from '../lib/keyboardViewport';
import {
  UI_TEXT_SCALE_OPTIONS,
  type ReaderHandedness,
  type UiTextScale,
} from '../lib/ergonomicsPreferences';
import {
  adjustSpeechRate,
  formatSpeechRate,
  MAX_SPEECH_RATE,
  MIN_SPEECH_RATE,
  SPEECH_PITCH_OPTIONS,
  SPEECH_RATE_FINE_STEP,
  SPEECH_RATE_OPTIONS,
  loadSpeechPreferences,
  saveSpeechPreferences,
  type CustomPronunciationRule,
  type SpeechPreferences,
} from '../lib/speechPreferences';
import { normalizeClinicalTextForSpeech } from '../lib/clinicalSpeechNormalizer';
import {
  getDeviceSpeechCapabilities,
  openAndroidTtsSettings,
  speakClinicalPassage,
  stopAllActiveVadeSpeech,
  subscribeDeviceVoicesChanged,
  type DeviceSpeechCapabilities,
  type SpeechSessionHandle,
} from '../lib/hybridSpeechEngine';

interface WorkspacePreferencesDrawerProps {
  open: boolean;
  onClose: () => void;
  displayTheme: DisplayTheme;
  onChangeDisplayTheme: (theme: DisplayTheme) => void;
  md3ColorPreset?: Md3ColorPreset;
  onChangeMd3ColorPreset?: (preset: Md3ColorPreset) => void;
  nativeDynamicPalette?: NativeDynamicThemePalette | null;
  isMobileOrTablet?: boolean;
  uiTextScale: UiTextScale;
  onChangeUiTextScale: (scale: UiTextScale) => void;
  readerHandedness: ReaderHandedness;
  onChangeReaderHandedness: (handedness: ReaderHandedness) => void;
  autoBackupDue: boolean;
  speechPreferences?: SpeechPreferences;
  onChangeSpeechPreferences?: (
    next: SpeechPreferences | ((prev: SpeechPreferences) => SpeechPreferences)
  ) => void;
  onOpenBackup: () => void;
  onOpenStorageHealth: () => void;
  onOpenSetup?: () => void;
}

export const WorkspacePreferencesDrawer: React.FC<WorkspacePreferencesDrawerProps> = ({
  open,
  onClose,
  displayTheme,
  onChangeDisplayTheme,
  md3ColorPreset = 'system',
  onChangeMd3ColorPreset,
  nativeDynamicPalette = null,
  isMobileOrTablet = false,
  uiTextScale,
  onChangeUiTextScale,
  readerHandedness,
  onChangeReaderHandedness,
  autoBackupDue,
  speechPreferences,
  onChangeSpeechPreferences,
  onOpenBackup,
  onOpenStorageHealth,
  onOpenSetup,
}) => {
  const drawerRef = useRef<HTMLDivElement>(null);
  const previewSessionRef = useRef<SpeechSessionHandle | null>(null);
  const previewNonceRef = useRef<number>(0);
  const [localSpeechPrefs, setLocalSpeechPrefs] = useState<SpeechPreferences>(() =>
    loadSpeechPreferences()
  );
  const [isPreviewingVoice, setIsPreviewingVoice] = useState(false);
  const [speechCaps, setSpeechCaps] = useState<DeviceSpeechCapabilities | null>(null);
  const [loadingSpeechCaps, setLoadingSpeechCaps] = useState(false);
  const [systemTtsNote, setSystemTtsNote] = useState<string | null>(null);
  const [speechPreviewError, setSpeechPreviewError] = useState<string | null>(null);
  const [newRulePattern, setNewRulePattern] = useState('');
  const [newRuleSpoken, setNewRuleSpoken] = useState('');
  const [newRuleMatchCase, setNewRuleMatchCase] = useState(true);
  const [ruleError, setRuleError] = useState('');

  const activeSpeechPrefs = speechPreferences ?? localSpeechPrefs;

  const updateSpeechPrefs = (
    updater: SpeechPreferences | ((prev: SpeechPreferences) => SpeechPreferences)
  ) => {
    if (onChangeSpeechPreferences) {
      onChangeSpeechPreferences(updater);
    } else {
      setLocalSpeechPrefs((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        return saveSpeechPreferences(next);
      });
    }
  };

  const refreshDeviceSpeechCapabilities = async () => {
    setLoadingSpeechCaps(true);
    try {
      const caps = await getDeviceSpeechCapabilities();
      setSpeechCaps(caps);
    } finally {
      setLoadingSpeechCaps(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    setSpeechPreviewError(null);
    setSystemTtsNote(null);
    if (
      activeSpeechPrefs.voiceId !== null ||
      activeSpeechPrefs.androidEnginePackage !== null
    ) {
      updateSpeechPrefs((prev) => ({
        ...prev,
        voiceId: null,
        androidEnginePackage: null,
      }));
    }
    void refreshDeviceSpeechCapabilities();
    const unsub = subscribeDeviceVoicesChanged(() => {
      void refreshDeviceSpeechCapabilities();
    });
    const onFocusOrVisible = () => {
      if (document.visibilityState === 'visible') {
        void refreshDeviceSpeechCapabilities();
      }
    };
    window.addEventListener('focus', onFocusOrVisible);
    document.addEventListener('visibilitychange', onFocusOrVisible);
    return () => {
      unsub();
      window.removeEventListener('focus', onFocusOrVisible);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
    };
  }, [open]);

  useEffect(() => {
    previewSessionRef.current?.updatePreferences(activeSpeechPrefs);
  }, [activeSpeechPrefs]);

  useEffect(() => {
    if (!open && previewSessionRef.current) {
      previewNonceRef.current += 1;
      previewSessionRef.current.stop();
      previewSessionRef.current = null;
      setIsPreviewingVoice(false);
    }
  }, [open]);

  useEffect(() => {
    return () => {
      previewNonceRef.current += 1;
      if (previewSessionRef.current) {
        previewSessionRef.current.stop();
        previewSessionRef.current = null;
      }
    };
  }, []);

  useScrollLock(open);
  useDialogFocus(open, { containerRef: drawerRef });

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

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="workspace-preferences-title"
      data-testid="preferences-drawer"
      className="fixed inset-0 z-50 flex items-end md:items-stretch md:justify-end bg-black/50 backdrop-blur-xs overscroll-none vade-backdrop-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={drawerRef}
        className="vade-md3-sheet w-full md:max-w-md vade-vv-sheet-max-h md:max-h-none md:h-full flex flex-col rounded-t-3xl md:rounded-tr-none md:rounded-l-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border-t md:border-t-0 md:border-l border-slate-200 dark:border-[#232B35] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe vade-sheet-up md:vade-drawer-right"
      >
        {/* Mobile Sheet Grab Handle */}
        <div className="md:hidden pt-2.5 pb-1 flex justify-center shrink-0" aria-hidden="true">
          <span className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700 eink:bg-black eink-dark:bg-white" />
        </div>

        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-200/80 dark:border-[#1E252D] eink:border-black eink-dark:border-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <SlidersHorizontal
              className="w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <h2
                id="workspace-preferences-title"
                className="font-display text-base sm:text-lg font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white truncate"
              >
                Display &amp; Settings
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300 truncate">
                Themes, reading ergonomics &amp; backups
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close display and settings"
            data-testid="preferences-drawer-close"
            className="vade-icon-btn shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div
          data-vade-scroll-container="true"
          className="flex-1 overflow-y-auto overscroll-contain px-5 py-4 space-y-6"
        >
          {/* 1. Display Mode */}
          <section aria-labelledby="pref-display-heading" className="space-y-2.5">
            <h3
              id="pref-display-heading"
              className="text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"
            >
              Display Mode
            </h3>
            <div
              role="radiogroup"
              aria-label="Display mode"
              data-testid="display-theme-switcher"
              className="grid grid-cols-2 gap-2"
            >
              {(
                [
                  { id: 'light', label: 'Daylight', sub: 'Calm paper', Icon: Sun },
                  { id: 'dark', label: 'Night Call', sub: 'Low-glare OLED', Icon: Moon },
                  { id: 'eink', label: 'E-Ink Paper', sub: 'High-contrast mono', Icon: FileText },
                  { id: 'eink-dark', label: 'E-Ink Dark', sub: 'Inverted mono', Icon: Contrast },
                ] as const
              ).map(({ id, label, sub, Icon }) => {
                const active = displayTheme === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    data-testid={`theme-btn-${id}`}
                    onClick={() => onChangeDisplayTheme(id)}
                    className={`min-h-[48px] px-3.5 py-2 rounded-lg border text-left flex items-center gap-2.5 transition-colors ${
                      active
                        ? 'border-[#1E4D45] dark:border-[#4DA897] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white bg-[#1E4D45]/[0.07] dark:bg-[#4DA897]/15 eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black'
                        : 'border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#192029]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold truncate">{label}</span>
                      <span className="block text-[10px] opacity-75 truncate">{sub}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Material Design 3 Color Palette (Phones & Tablets only; E-Ink stays pure monochrome) */}
            {isMobileOrTablet && onChangeMd3ColorPreset && (
              <div className="pt-3 space-y-2" data-testid="md3-theme-section">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-200">
                    <Palette className="w-3.5 h-3.5 vade-md3-accent" aria-hidden="true" />
                    <span>Material 3 Color Theme</span>
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {nativeDynamicPalette?.supported ? 'Material You ready' : 'Mobile & Tablet'}
                  </span>
                </div>

                {isAnyEinkTheme(displayTheme) ? (
                  <p className="rounded-xl border border-black dark:border-white px-3 py-2 text-[11px] leading-snug text-black dark:text-white">
                    Color palettes pause automatically in E-Ink mode to preserve crisp monochrome contrast.
                  </p>
                ) : (
                  <div
                    role="radiogroup"
                    aria-label="Material Design 3 color theme"
                    data-testid="md3-preset-grid"
                    className="grid grid-cols-2 gap-2"
                  >
                    {MD3_COLOR_PRESETS.map((preset) => {
                      const active = md3ColorPreset === preset.id;
                      const swatch = getMd3PresetPreviewSwatch(
                        preset.id,
                        displayTheme === 'dark',
                        nativeDynamicPalette
                      );
                      const subtitle =
                        preset.id === 'system'
                          ? nativeDynamicPalette?.supported
                            ? 'Matches wallpaper'
                            : 'Default teal fallback'
                          : preset.description;

                      return (
                        <button
                          key={preset.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          data-testid={`md3-preset-${preset.id}`}
                          onClick={() => onChangeMd3ColorPreset(preset.id)}
                          style={
                            active
                              ? {
                                  borderColor: swatch.primary,
                                  backgroundColor: `${swatch.container}55`,
                                }
                              : undefined
                          }
                          className={`min-h-[48px] px-3 py-2 rounded-2xl border text-left flex items-center gap-2.5 transition-colors ${
                            active
                              ? 'text-slate-950 dark:text-white font-semibold'
                              : 'border-slate-200 dark:border-[#26303B] bg-white/80 dark:bg-[#10151B] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#192029]'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className="w-7 h-7 rounded-full shrink-0 border border-black/10 dark:border-white/15 flex items-center justify-center relative overflow-hidden"
                            style={{ backgroundColor: swatch.container }}
                          >
                            <span
                              className="w-3.5 h-3.5 rounded-full flex items-center justify-center"
                              style={{ backgroundColor: swatch.primary }}
                            >
                              {active && (
                                <Check
                                  className="w-2.5 h-2.5 text-white dark:text-black stroke-[3]"
                                  aria-hidden="true"
                                />
                              )}
                            </span>
                          </span>
                          <span className="min-w-0">
                            <span className="block text-xs font-semibold truncate">
                              {preset.label}
                            </span>
                            <span className="block text-[10px] opacity-75 truncate">
                              {subtitle}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* 2. Reading Ergonomics */}
          <section
            aria-labelledby="pref-ergonomics-heading"
            className="pt-5 border-t border-slate-200/80 dark:border-[#1E252D] eink:border-black eink-dark:border-white space-y-4"
          >
            <h3
              id="pref-ergonomics-heading"
              className="text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"
            >
              Reading Ergonomics
            </h3>

            {/* UI Text Scale */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Type
                    className="w-3.5 h-3.5 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white"
                    aria-hidden="true"
                  />
                  <span>UI Comfort Size</span>
                </span>
                <span className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                  {UI_TEXT_SCALE_OPTIONS.find((o) => o.id === uiTextScale)?.percent ?? 100}%
                </span>
              </div>
              <div
                role="radiogroup"
                aria-label="Interface text size"
                data-testid="ui-scale-switcher"
                className="vade-segmented-track grid grid-cols-3 gap-1"
              >
                {UI_TEXT_SCALE_OPTIONS.map((opt) => {
                  const active = uiTextScale === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      data-testid={`ui-scale-${opt.id}`}
                      onClick={() => onChangeUiTextScale(opt.id)}
                      className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white eink:hover:text-black eink-dark:hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Reader Handedness */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Hand
                    className="w-3.5 h-3.5 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white"
                    aria-hidden="true"
                  />
                  <span>Reader Thumb Dock</span>
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                  Mirrors bottom tools
                </span>
              </div>
              <div
                role="radiogroup"
                aria-label="Reader thumb dock handedness"
                data-testid="reader-handedness-switcher"
                className="vade-segmented-track grid grid-cols-2 gap-1"
              >
                {(
                  [
                    { id: 'right', label: 'Right-Handed' },
                    { id: 'left', label: 'Left-Handed' },
                  ] as const
                ).map((opt) => {
                  const active = readerHandedness === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      data-testid={`reader-handedness-${opt.id}`}
                      onClick={() => onChangeReaderHandedness(opt.id)}
                      className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white eink:hover:text-black eink-dark:hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 3. Backups & Search Index */}
          <section
            aria-labelledby="pref-data-heading"
            className="pt-5 border-t border-slate-200/80 dark:border-[#1E252D] eink:border-black eink-dark:border-white space-y-2.5"
          >
            <h3
              id="pref-data-heading"
              className="text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"
            >
              Offline Data &amp; Search
            </h3>

            <button
              type="button"
              data-testid="pref-open-backup-btn"
              onClick={() => {
                onClose();
                onOpenBackup();
              }}
              className="w-full min-h-[48px] px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black hover:bg-slate-50 dark:hover:bg-[#192029] flex items-center justify-between gap-3 text-left transition-colors"
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Database
                  className="w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0"
                  aria-hidden="true"
                />
                <span className="min-w-0">
                  <span className="block text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate">
                    Backup &amp; Restore
                  </span>
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate">
                    Export notes, highlights, flashcards &amp; scheduled backups
                  </span>
                </span>
              </span>
              {autoBackupDue && (
                <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400 eink:text-black eink-dark:text-white shrink-0">
                  Due
                </span>
              )}
            </button>

            <button
              type="button"
              data-testid="pref-open-health-btn"
              onClick={() => {
                onClose();
                onOpenStorageHealth();
              }}
              className="w-full min-h-[46px] px-3.5 py-2 rounded-lg border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black hover:bg-slate-50 dark:hover:bg-[#192029] flex items-center gap-2.5 text-left transition-colors"
            >
              <ShieldCheck
                className="w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0"
                aria-hidden="true"
              />
              <span className="min-w-0">
                <span className="block text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate">
                  Search Index &amp; Storage
                </span>
                <span className="block text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate">
                  Full-text indexing, PDF relinking &amp; local storage cleanup
                </span>
              </span>
            </button>

            {onOpenSetup && (
              <button
                type="button"
                data-testid="pref-open-setup-btn"
                onClick={() => {
                  onClose();
                  onOpenSetup();
                }}
                className="w-full min-h-[46px] px-3.5 py-2 rounded-lg border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black hover:bg-slate-50 dark:hover:bg-[#192029] flex items-center gap-2.5 text-left transition-colors"
              >
                <FolderOpen
                  className="w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0"
                  aria-hidden="true"
                />
                <span className="min-w-0">
                  <span className="block text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate">
                    Setup &amp; Folder Permissions
                  </span>
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate">
                    Persistent storage, textbook folder, alerts &amp; initial restore
                  </span>
                </span>
              </button>
            )}
          </section>

          {/* 4. Voice & Read Aloud */}
          <section
            aria-labelledby="pref-voice-heading"
            className="pt-5 border-t border-slate-200/80 dark:border-[#1E252D] eink:border-black eink-dark:border-white space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h3
                id="pref-voice-heading"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"
              >
                <Volume2
                  className="w-3.5 h-3.5 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white"
                  aria-hidden="true"
                />
                <span>Voice &amp; Read Aloud</span>
              </h3>
                    <button
                type="button"
                data-testid="pref-voice-preview-btn"
                onClick={() => {
                  if (isPreviewingVoice) {
                    previewNonceRef.current += 1;
                    previewSessionRef.current?.stop();
                    previewSessionRef.current = null;
                    stopAllActiveVadeSpeech();
                    setIsPreviewingVoice(false);
                    return;
                  }
                  previewNonceRef.current += 1;
                  const runNonce = previewNonceRef.current;
                  previewSessionRef.current?.stop();
                  setSpeechPreviewError(null);
                  const sampleText =
                    newRulePattern.trim() && newRuleSpoken.trim()
                      ? `${newRulePattern.trim()}. Administer 0.5–1.5 mcg/kg/min IV q4h PRN.`
                      : 'Start norepinephrine at 0.5–1.5 mcg/kg/min IV q4h for refractory septic shock.';
                  setIsPreviewingVoice(true);
                  previewSessionRef.current = speakClinicalPassage({
                    text: sampleText,
                    prefs: activeSpeechPrefs,
                    mediaContext: {
                      title: 'Vade Voice Preview',
                      subtitle: 'On-Device Medical Voice',
                    },
                    onSpeechUnavailable: (info) => {
                      if (previewNonceRef.current !== runNonce) return;
                      setSpeechPreviewError(info.message);
                      setIsPreviewingVoice(false);
                    },
                    onComplete: () => {
                      if (previewNonceRef.current !== runNonce) return;
                      previewSessionRef.current = null;
                      setIsPreviewingVoice(false);
                    },
                  });
                }}
                className="vade-btn-secondary !min-h-[32px] !px-3 !py-1 text-[11px] font-semibold text-[#1E4D45] dark:text-[#7CD0BF]"
              >
                {isPreviewingVoice ? (
                  <Square className="w-3 h-3 shrink-0" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                )}
                <span>{isPreviewingVoice ? 'Stop Preview' : 'Test Voice'}</span>
              </button>
            </div>

            {/* Missing Android TTS Setup Prompt */}
            {(speechCaps?.needsTtsSetup || speechPreviewError) && (
              <div
                role="alert"
                data-testid="android-tts-setup-banner"
                className="rounded-xl border border-amber-300 dark:border-amber-700/70 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-amber-50/80 dark:bg-amber-950/30 eink:bg-white eink-dark:bg-black p-3 space-y-2"
              >
                <p className="text-xs font-medium text-amber-950 dark:text-amber-100 eink:text-black eink-dark:text-white">
                  {speechPreviewError ||
                    (speechCaps?.errorReason === 'missing_engine'
                      ? 'No Android text-to-speech engine was detected on this device.'
                      : speechCaps?.errorReason === 'missing_voice_data'
                      ? 'No usable speech voice pack is installed on this device yet.'
                      : 'On-device speech synthesis needs system TTS setup.')}
                </p>
                {speechCaps?.platform === 'android' && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      data-testid="open-android-tts-settings-btn"
                      onClick={() => {
                        void openAndroidTtsSettings();
                      }}
                      className="vade-btn-primary text-xs"
                    >
                      Open Android TTS Settings
                    </button>
                    <button
                      type="button"
                      data-testid="refresh-android-tts-btn"
                      onClick={() => {
                        setSpeechPreviewError(null);
                        void refreshDeviceSpeechCapabilities();
                      }}
                      className="vade-btn-secondary text-xs"
                    >
                      Refresh
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Delegate Speech Engine & Voice selection to OS System TTS Settings */}
            <div className="rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-3 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white">
                    System Speech Engine &amp; Voice
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 leading-relaxed">
                    Choose your preferred TTS engine and voice pack in your device&apos;s system settings.
                    {speechCaps && !loadingSpeechCaps && speechCaps.activeLocale
                      ? ` Active locale: ${speechCaps.activeLocale}.`
                      : ''}
                  </p>
                </div>
              </div>

              <button
                type="button"
                data-testid="open-system-tts-settings-btn"
                onClick={async () => {
                  setSpeechPreviewError(null);
                  setSystemTtsNote(null);
                  if (
                    activeSpeechPrefs.voiceId !== null ||
                    activeSpeechPrefs.androidEnginePackage !== null
                  ) {
                    updateSpeechPrefs((prev) => ({
                      ...prev,
                      voiceId: null,
                      androidEnginePackage: null,
                    }));
                  }
                  const opened = await openAndroidTtsSettings();
                  if (!opened) {
                    setSystemTtsNote(
                      'This browser cannot open OS settings directly. Choose your default voice in your device Accessibility or Text-to-Speech settings.'
                    );
                  }
                }}
                className="vade-btn-secondary w-full !min-h-[38px] text-xs font-semibold text-[#1E4D45] dark:text-[#7CD0BF]"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Open System TTS Settings</span>
              </button>

              {systemTtsNote && (
                <p
                  role="status"
                  className="text-[11px] text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-200 leading-relaxed"
                >
                  {systemTtsNote}
                </p>
              )}
            </div>

            {/* Playback Speed */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white">
                <span className="font-medium">Default Read Speed</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Decrease default speed by 0.05x"
                    disabled={activeSpeechPrefs.rate <= MIN_SPEECH_RATE + 0.005}
                    onClick={() =>
                      updateSpeechPrefs((prev) => ({
                        ...prev,
                        rate: adjustSpeechRate(prev.rate, -SPEECH_RATE_FINE_STEP),
                      }))
                    }
                    className="relative before:content-[''] before:absolute before:-inset-1.5 min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg border border-slate-200 dark:border-[#232B35] eink:border-black eink-dark:border-white font-mono-num text-[11px] font-semibold disabled:opacity-35 hover:bg-slate-100 dark:hover:bg-[#1E252D] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15"
                  >
                    −
                  </button>
                  <span className="font-mono-num tabular-nums text-[11px] min-w-[44px] text-center font-semibold">
                    {formatSpeechRate(activeSpeechPrefs.rate)}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase default speed by 0.05x"
                    disabled={activeSpeechPrefs.rate >= MAX_SPEECH_RATE - 0.005}
                    onClick={() =>
                      updateSpeechPrefs((prev) => ({
                        ...prev,
                        rate: adjustSpeechRate(prev.rate, SPEECH_RATE_FINE_STEP),
                      }))
                    }
                    className="relative before:content-[''] before:absolute before:-inset-1.5 min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg border border-slate-200 dark:border-[#232B35] eink:border-black eink-dark:border-white font-mono-num text-[11px] font-semibold disabled:opacity-35 hover:bg-slate-100 dark:hover:bg-[#1E252D] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15"
                  >
                    +
                  </button>
                </div>
              </div>
              <div
                role="radiogroup"
                aria-label="Read aloud playback speed"
                className="vade-segmented-track grid grid-cols-6 gap-1"
              >
                {SPEECH_RATE_OPTIONS.map((rate) => {
                  const active = Math.abs(activeSpeechPrefs.rate - rate) < 0.025;
                  return (
                    <button
                      key={rate}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => updateSpeechPrefs((prev) => ({ ...prev, rate }))}
                      className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] px-1.5 py-1 rounded-lg font-mono-num text-[11px] font-semibold transition-colors ${
                        active
                          ? 'bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white eink:hover:text-black eink-dark:hover:text-white'
                      }`}
                    >
                      {rate}×
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Voice Pitch */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white">
                <span className="font-medium">Voice Pitch</span>
                <span className="font-mono-num text-[11px]">{activeSpeechPrefs.pitch.toFixed(2)}</span>
              </div>
              <div
                role="radiogroup"
                aria-label="Read aloud voice pitch"
                data-testid="speech-pitch-selector"
                className="vade-segmented-track grid grid-cols-6 gap-1"
              >
                {SPEECH_PITCH_OPTIONS.map((pitch) => {
                  const active = Math.abs(activeSpeechPrefs.pitch - pitch) < 0.03;
                  return (
                    <button
                      key={pitch}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      data-testid={`speech-pitch-${pitch}`}
                      onClick={() => updateSpeechPrefs((prev) => ({ ...prev, pitch }))}
                      className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] px-1.5 py-1 rounded-lg font-mono-num text-[11px] font-semibold transition-colors ${
                        active
                          ? 'bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white eink:hover:text-black eink-dark:hover:text-white'
                      }`}
                    >
                      {pitch === 1 ? '1.0' : pitch}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Behavior Toggles */}
            <div className="space-y-2">
              {(
                [
                  {
                    key: 'expandClinicalNotation' as const,
                    label: 'Expand clinical abbreviations & dosing',
                    sub: 'Reads mcg/kg/min, q4h, 0.5–1.5, and labs naturally',
                  },
                  {
                    key: 'autoAdvancePages' as const,
                    label: 'Auto-advance textbook pages',
                    sub: 'Turns pages cleanly during hands-free listening',
                  },
                  {
                    key: 'autoReadReviewCards' as const,
                    label: 'Auto-read Spaced Recall prompts',
                    sub: 'Speaks front prompt when a flashcard appears (clozes stay hidden)',
                  },
                ] as const
              ).map((item) => {
                const enabled = activeSpeechPrefs[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    data-testid={`speech-toggle-${item.key}`}
                    onClick={() =>
                      updateSpeechPrefs((prev) => ({
                        ...prev,
                        [item.key]: !prev[item.key],
                      }))
                    }
                    className="w-full min-h-[46px] px-3.5 py-2 rounded-lg border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black hover:bg-slate-50 dark:hover:bg-[#192029] flex items-center justify-between gap-3 text-left transition-colors"
                  >
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white">
                        {item.label}
                      </span>
                      <span className="block text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                        {item.sub}
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className={`shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                        enabled
                          ? 'bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black'
                          : 'bg-slate-100 dark:bg-[#1D252F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#2B3542] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white'
                      }`}
                    >
                      {enabled ? 'On' : 'Off'}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Custom Pronunciation Dictionary */}
            <div className="pt-2 space-y-2.5">
              <div>
                <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white">
                  Custom Pronunciation Dictionary
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                  Teach Vade institution-specific acronyms, trials, or drug names. Synced inside workspace backups.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-3 space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={newRulePattern}
                    onChange={(e) => {
                      setNewRulePattern(e.target.value);
                      setRuleError('');
                    }}
                    placeholder="Written term (e.g. ROTEM)"
                    aria-label="Written clinical term"
                    data-testid="custom-pron-pattern-input"
                    className="min-h-[36px] rounded-lg border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black px-3 text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white focus:outline-hidden"
                  />
                  <input
                    type="text"
                    {...PROSE_IME_PROPS}
                    value={newRuleSpoken}
                    onChange={(e) => {
                      setNewRuleSpoken(e.target.value);
                      setRuleError('');
                    }}
                    placeholder="Spoken as (e.g. row-tem)"
                    aria-label="Spoken pronunciation"
                    data-testid="custom-pron-spoken-input"
                    className="min-h-[36px] rounded-lg border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black px-3 text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white focus:outline-hidden"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setNewRuleMatchCase((v) => !v)}
                    aria-pressed={newRuleMatchCase}
                    className="relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] px-3 py-1 rounded-lg border border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"
                  >
                    {newRuleMatchCase ? 'Case-sensitive: On' : 'Case-sensitive: Off'}
                  </button>
                  <div className="flex items-center gap-1.5">
                    {newRulePattern.trim() && newRuleSpoken.trim() && (
                      <button
                        type="button"
                        onClick={() => {
                          previewNonceRef.current += 1;
                          const runNonce = previewNonceRef.current;
                          previewSessionRef.current?.stop();
                          const tempRule: CustomPronunciationRule = {
                            id: 'preview',
                            pattern: newRulePattern.trim(),
                            spoken: newRuleSpoken.trim(),
                            matchCase: newRuleMatchCase,
                            wholeWord: true,
                          };
                          const normalized = normalizeClinicalTextForSpeech(
                            newRulePattern.trim(),
                            {
                              expandClinicalNotation: activeSpeechPrefs.expandClinicalNotation,
                              customRules: [tempRule, ...activeSpeechPrefs.customPronunciations],
                            }
                          );
                          setIsPreviewingVoice(true);
                          previewSessionRef.current = speakClinicalPassage({
                            text: normalized || newRuleSpoken.trim(),
                            prefs: {
                              ...activeSpeechPrefs,
                              customPronunciations: [
                                tempRule,
                                ...activeSpeechPrefs.customPronunciations,
                              ],
                            },
                            onComplete: () => {
                              if (previewNonceRef.current !== runNonce) return;
                              previewSessionRef.current = null;
                              setIsPreviewingVoice(false);
                            },
                          });
                        }}
                        className="vade-btn-secondary !min-h-[32px] !px-3 !py-1 text-[11px] font-semibold"
                      >
                        Hear
                      </button>
                    )}
                    <button
                      type="button"
                      data-testid="custom-pron-add-btn"
                      onClick={() => {
                        const pattern = newRulePattern.trim();
                        const spoken = newRuleSpoken.trim();
                        if (!pattern || !spoken) {
                          setRuleError('Enter both a written term and how it should sound.');
                          return;
                        }
                        const id = `pron_${Date.now().toString(36)}_${Math.random()
                          .toString(36)
                          .slice(2, 6)}`;
                        updateSpeechPrefs((prev) => ({
                          ...prev,
                          customPronunciations: [
                            {
                              id,
                              pattern,
                              spoken,
                              matchCase: newRuleMatchCase,
                              wholeWord: true,
                            },
                            ...prev.customPronunciations.filter(
                              (r) =>
                                !(
                                  (newRuleMatchCase ? r.pattern : r.pattern.toLowerCase()) ===
                                  (newRuleMatchCase ? pattern : pattern.toLowerCase())
                                )
                            ),
                          ],
                        }));
                        setNewRulePattern('');
                        setNewRuleSpoken('');
                        setRuleError('');
                      }}
                      className="vade-btn-primary !min-h-[32px] !px-3 !py-1 text-[11px]"
                    >
                      <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Add Rule</span>
                    </button>
                  </div>
                </div>
                {ruleError && (
                  <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400 eink:text-black eink-dark:text-white">
                    {ruleError}
                  </p>
                )}
              </div>

              {activeSpeechPrefs.customPronunciations.length > 0 && (
                <div className="divide-y divide-slate-200/80 dark:divide-[#1E252D] eink:divide-black eink-dark:divide-white rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white overflow-hidden">
                  {activeSpeechPrefs.customPronunciations.map((rule) => (
                    <div
                      key={rule.id}
                      className="px-3 py-2 bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <span className="font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white break-all">
                          {rule.pattern}
                        </span>
                        <span className="mx-1.5 text-slate-400 dark:text-slate-500 eink:text-black eink-dark:text-white" aria-hidden="true">
                          →
                        </span>
                        <span className="text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-200 break-words">
                          {rule.spoken}
                        </span>
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove pronunciation rule for ${rule.pattern}`}
                        onClick={() =>
                          updateSpeechPrefs((prev) => ({
                            ...prev,
                            customPronunciations: prev.customPronunciations.filter(
                              (item) => item.id !== rule.id
                            ),
                          }))
                        }
                        className="vade-icon-btn !w-8 !h-8 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
