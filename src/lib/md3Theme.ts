import type { DisplayTheme, Md3ColorPreset } from '../types/vade';
import { isAnyEinkTheme } from './displayTheme';
import {
  isNativeAndroid,
  type NativeDynamicThemePalette,
  type NativeMd3Scheme,
} from './nativeSafBridge';

export type Md3PaletteTokens = NativeMd3Scheme;

export interface Md3PresetDefinition {
  id: Md3ColorPreset;
  label: string;
  description: string;
  light: Md3PaletteTokens;
  dark: Md3PaletteTokens;
}

export interface ResolvedMd3Theme {
  preset: Md3ColorPreset;
  isDark: boolean;
  usesSystemDynamic: boolean;
  tokens: Md3PaletteTokens;
}

export const MD3_PRESET_STORAGE_KEY = 'vade_md3_preset_v1';

const TEAL_LIGHT: Md3PaletteTokens = {
  primary: '#0E6B5C',
  onPrimary: '#FFFFFF',
  primaryContainer: '#A0F2E0',
  onPrimaryContainer: '#00201B',
  secondary: '#4A635D',
  onSecondary: '#FFFFFF',
  secondaryContainer: '#CCE8E0',
  onSecondaryContainer: '#06201B',
  tertiary: '#436278',
  tertiaryContainer: '#C8E6FF',
  onTertiaryContainer: '#001E2F',
  surface: '#F5FAF8',
  surfaceContainerLowest: '#FFFFFF',
  surfaceContainerLow: '#EFF5F2',
  surfaceContainer: '#E9EFEC',
  surfaceContainerHigh: '#E3EAE6',
  surfaceContainerHighest: '#DDE4E1',
  onSurface: '#171D1B',
  onSurfaceVariant: '#3F4946',
  outline: '#6F7976',
  outlineVariant: '#BFC9C5',
};

const TEAL_DARK: Md3PaletteTokens = {
  primary: '#7CD6C4',
  onPrimary: '#00372E',
  primaryContainer: '#005044',
  onPrimaryContainer: '#A0F2E0',
  secondary: '#B1CCC4',
  onSecondary: '#1C352F',
  secondaryContainer: '#334B45',
  onSecondaryContainer: '#CCE8E0',
  tertiary: '#ACCBE4',
  tertiaryContainer: '#2B4A5F',
  onTertiaryContainer: '#C8E6FF',
  surface: '#0E1513',
  surfaceContainerLowest: '#090F0E',
  surfaceContainerLow: '#161D1B',
  surfaceContainer: '#1A211F',
  surfaceContainerHigh: '#242B29',
  surfaceContainerHighest: '#2F3634',
  onSurface: '#DDE4E1',
  onSurfaceVariant: '#BFC9C5',
  outline: '#89938F',
  outlineVariant: '#3F4946',
};

const INDIGO_LIGHT: Md3PaletteTokens = {
  primary: '#3B5BA9',
  onPrimary: '#FFFFFF',
  primaryContainer: '#DAE2FF',
  onPrimaryContainer: '#001848',
  secondary: '#575E71',
  onSecondary: '#FFFFFF',
  secondaryContainer: '#DCE2F9',
  onSecondaryContainer: '#141B2C',
  tertiary: '#715573',
  tertiaryContainer: '#FBD7FC',
  onTertiaryContainer: '#29132D',
  surface: '#FAF8FF',
  surfaceContainerLowest: '#FFFFFF',
  surfaceContainerLow: '#F3F3FA',
  surfaceContainer: '#EDEDFA',
  surfaceContainerHigh: '#E7E8F2',
  surfaceContainerHighest: '#E1E2EC',
  onSurface: '#191B23',
  onSurfaceVariant: '#44464F',
  outline: '#757780',
  outlineVariant: '#C5C6D0',
};

const INDIGO_DARK: Md3PaletteTokens = {
  primary: '#B2C5FF',
  onPrimary: '#002B72',
  primaryContainer: '#20428F',
  onPrimaryContainer: '#DAE2FF',
  secondary: '#C0C6DC',
  onSecondary: '#293042',
  secondaryContainer: '#404659',
  onSecondaryContainer: '#DCE2F9',
  tertiary: '#DFBCDF',
  tertiaryContainer: '#583E5A',
  onTertiaryContainer: '#FBD7FC',
  surface: '#11131A',
  surfaceContainerLowest: '#0C0E14',
  surfaceContainerLow: '#191B23',
  surfaceContainer: '#1D2027',
  surfaceContainerHigh: '#282A31',
  surfaceContainerHighest: '#32353C',
  onSurface: '#E2E2EC',
  onSurfaceVariant: '#C5C6D0',
  outline: '#8F909A',
  outlineVariant: '#44464F',
};

const AMBER_LIGHT: Md3PaletteTokens = {
  primary: '#865300',
  onPrimary: '#FFFFFF',
  primaryContainer: '#FFDCBA',
  onPrimaryContainer: '#2B1700',
  secondary: '#715A42',
  onSecondary: '#FFFFFF',
  secondaryContainer: '#FCDEBE',
  onSecondaryContainer: '#281806',
  tertiary: '#56633B',
  tertiaryContainer: '#D9E9B6',
  onTertiaryContainer: '#141F02',
  surface: '#FFF8F4',
  surfaceContainerLowest: '#FFFFFF',
  surfaceContainerLow: '#FAF2EC',
  surfaceContainer: '#F4ECE6',
  surfaceContainerHigh: '#EEE6E0',
  surfaceContainerHighest: '#E8E0DA',
  onSurface: '#211A14',
  onSurfaceVariant: '#50453A',
  outline: '#827568',
  outlineVariant: '#D4C4B6',
};

const AMBER_DARK: Md3PaletteTokens = {
  primary: '#FFB869',
  onPrimary: '#472A00',
  primaryContainer: '#663E00',
  onPrimaryContainer: '#FFDCBA',
  secondary: '#DFC2A3',
  onSecondary: '#3F2D18',
  secondaryContainer: '#58432C',
  onSecondaryContainer: '#FCDEBE',
  tertiary: '#BDCD9C',
  tertiaryContainer: '#3E4B25',
  onTertiaryContainer: '#D9E9B6',
  surface: '#18120C',
  surfaceContainerLowest: '#120D08',
  surfaceContainerLow: '#211A14',
  surfaceContainer: '#251E18',
  surfaceContainerHigh: '#302922',
  surfaceContainerHighest: '#3B332C',
  onSurface: '#EEE0D5',
  onSurfaceVariant: '#D4C4B6',
  outline: '#9C8E81',
  outlineVariant: '#50453A',
};

const SAGE_LIGHT: Md3PaletteTokens = {
  primary: '#356940',
  onPrimary: '#FFFFFF',
  primaryContainer: '#B7F1BE',
  onPrimaryContainer: '#00210B',
  secondary: '#516351',
  onSecondary: '#FFFFFF',
  secondaryContainer: '#D4E8D2',
  onSecondaryContainer: '#0F1F12',
  tertiary: '#39656D',
  tertiaryContainer: '#BCEBF4',
  onTertiaryContainer: '#001F25',
  surface: '#F6FBF4',
  surfaceContainerLowest: '#FFFFFF',
  surfaceContainerLow: '#F0F5EE',
  surfaceContainer: '#EAEFE8',
  surfaceContainerHigh: '#E5EAE3',
  surfaceContainerHighest: '#DFE4DD',
  onSurface: '#181D18',
  onSurfaceVariant: '#424940',
  outline: '#727970',
  outlineVariant: '#C1C9BE',
};

const SAGE_DARK: Md3PaletteTokens = {
  primary: '#9CD5A4',
  onPrimary: '#003917',
  primaryContainer: '#1B502A',
  onPrimaryContainer: '#B7F1BE',
  secondary: '#B8CCB7',
  onSecondary: '#243425',
  secondaryContainer: '#3A4B3B',
  onSecondaryContainer: '#D4E8D2',
  tertiary: '#A1CFD8',
  tertiaryContainer: '#1E4D55',
  onTertiaryContainer: '#BCEBF4',
  surface: '#101510',
  surfaceContainerLowest: '#0B0F0B',
  surfaceContainerLow: '#181D18',
  surfaceContainer: '#1C211C',
  surfaceContainerHigh: '#262B26',
  surfaceContainerHighest: '#313630',
  onSurface: '#DFE4DD',
  onSurfaceVariant: '#C1C9BE',
  outline: '#8C9389',
  outlineVariant: '#424940',
};

const ROSE_LIGHT: Md3PaletteTokens = {
  primary: '#974056',
  onPrimary: '#FFFFFF',
  primaryContainer: '#FFD9DF',
  onPrimaryContainer: '#3E0017',
  secondary: '#75565C',
  onSecondary: '#FFFFFF',
  secondaryContainer: '#FFD9DF',
  onSecondaryContainer: '#2B151A',
  tertiary: '#7A5833',
  tertiaryContainer: '#FFDCBA',
  onTertiaryContainer: '#2B1700',
  surface: '#FFF8F8',
  surfaceContainerLowest: '#FFFFFF',
  surfaceContainerLow: '#FBF1F2',
  surfaceContainer: '#F5EBEC',
  surfaceContainerHigh: '#EFE5E6',
  surfaceContainerHighest: '#E9DFE0',
  onSurface: '#22191B',
  onSurfaceVariant: '#524346',
  outline: '#847376',
  outlineVariant: '#D6C2C4',
};

const ROSE_DARK: Md3PaletteTokens = {
  primary: '#FFB1C1',
  onPrimary: '#5D1129',
  primaryContainer: '#7A293F',
  onPrimaryContainer: '#FFD9DF',
  secondary: '#E4BDC3',
  onSecondary: '#43292F',
  secondaryContainer: '#5B3F45',
  onSecondaryContainer: '#FFD9DF',
  tertiary: '#ECC092',
  tertiaryContainer: '#60411E',
  onTertiaryContainer: '#FFDCBA',
  surface: '#191113',
  surfaceContainerLowest: '#140C0E',
  surfaceContainerLow: '#22191B',
  surfaceContainer: '#261D1F',
  surfaceContainerHigh: '#312829',
  surfaceContainerHighest: '#3C3234',
  onSurface: '#EFE0E1',
  onSurfaceVariant: '#D6C2C4',
  outline: '#9E8C8F',
  outlineVariant: '#524346',
};

export const MD3_COLOR_PRESETS: readonly Md3PresetDefinition[] = [
  {
    id: 'system',
    label: 'System Dynamic',
    description: 'Follows Android wallpaper colors',
    light: TEAL_LIGHT,
    dark: TEAL_DARK,
  },
  {
    id: 'teal',
    label: 'Clinical Teal',
    description: 'Balanced surgical green-teal',
    light: TEAL_LIGHT,
    dark: TEAL_DARK,
  },
  {
    id: 'indigo',
    label: 'Indigo Atlas',
    description: 'Cool slate-indigo contrast',
    light: INDIGO_LIGHT,
    dark: INDIGO_DARK,
  },
  {
    id: 'amber',
    label: 'Warm Amber',
    description: 'Low-blue nocturnal ochre',
    light: AMBER_LIGHT,
    dark: AMBER_DARK,
  },
  {
    id: 'sage',
    label: 'Botanical Sage',
    description: 'Calm forest green',
    light: SAGE_LIGHT,
    dark: SAGE_DARK,
  },
  {
    id: 'rose',
    label: 'Anatomical Rose',
    description: 'Warm rosewood & clay',
    light: ROSE_LIGHT,
    dark: ROSE_DARK,
  },
];

const MD3_CSS_VAR_KEYS: ReadonlyArray<keyof Md3PaletteTokens> = [
  'primary',
  'onPrimary',
  'primaryContainer',
  'onPrimaryContainer',
  'secondary',
  'onSecondary',
  'secondaryContainer',
  'onSecondaryContainer',
  'tertiary',
  'tertiaryContainer',
  'onTertiaryContainer',
  'surface',
  'surfaceContainerLowest',
  'surfaceContainerLow',
  'surfaceContainer',
  'surfaceContainerHigh',
  'surfaceContainerHighest',
  'onSurface',
  'onSurfaceVariant',
  'outline',
  'outlineVariant',
];

function toCssVarName(tokenKey: keyof Md3PaletteTokens): string {
  return `--md-sys-color-${tokenKey.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}`;
}

export function parseSavedMd3Preset(raw: string | null | undefined): Md3ColorPreset {
  if (
    raw === 'system' ||
    raw === 'teal' ||
    raw === 'indigo' ||
    raw === 'amber' ||
    raw === 'sage' ||
    raw === 'rose'
  ) {
    return raw;
  }
  return 'system';
}

export function loadMd3ColorPreset(): Md3ColorPreset {
  try {
    const raw =
      typeof localStorage !== 'undefined' ? localStorage.getItem(MD3_PRESET_STORAGE_KEY) : null;
    return parseSavedMd3Preset(raw);
  } catch {
    return 'system';
  }
}

export function saveMd3ColorPreset(preset: Md3ColorPreset): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(MD3_PRESET_STORAGE_KEY, preset);
    }
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Material Design 3 + Android dynamic color applies exclusively on phones & tablets
 * (native Android Capacitor shell, touch/coarse-pointer tablets <= 1366px, or < 1024px viewports).
 */
export function isMobileOrTabletViewport(params?: {
  nativeAndroid?: boolean;
  innerWidth?: number;
  coarsePointer?: boolean;
}): boolean {
  const native = params?.nativeAndroid ?? isNativeAndroid();
  if (native) return true;
  if (typeof window === 'undefined' && params?.innerWidth === undefined) return false;
  const width = params?.innerWidth ?? window.innerWidth;
  if (width < 1024) return true;
  const coarse =
    params?.coarsePointer ??
    Boolean(typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)')?.matches);
  return coarse && width <= 1366;
}

/**
 * Resolves active MD3 color tokens for non-E-Ink mobile/tablet surfaces.
 * Always returns `null` in E-Ink modes (`eink`, `eink-dark`) and on desktop viewports.
 */
export function resolveActiveMd3Tokens(params: {
  displayTheme: DisplayTheme;
  preset: Md3ColorPreset;
  nativeDynamicPalette?: NativeDynamicThemePalette | null;
  isMobileOrTablet: boolean;
}): ResolvedMd3Theme | null {
  const { displayTheme, preset, nativeDynamicPalette, isMobileOrTablet } = params;
  if (isAnyEinkTheme(displayTheme) || !isMobileOrTablet) {
    return null;
  }

  const isDark = displayTheme === 'dark';
  if (
    preset === 'system' &&
    nativeDynamicPalette?.supported &&
    nativeDynamicPalette.light &&
    nativeDynamicPalette.dark
  ) {
    return {
      preset,
      isDark,
      usesSystemDynamic: true,
      tokens: isDark ? nativeDynamicPalette.dark : nativeDynamicPalette.light,
    };
  }

  const def = MD3_COLOR_PRESETS.find((p) => p.id === preset) ?? MD3_COLOR_PRESETS[0];
  return {
    preset,
    isDark,
    usesSystemDynamic: false,
    tokens: isDark ? def.dark : def.light,
  };
}

export function applyMd3ThemeToDocument(resolved: ResolvedMd3Theme | null): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (!resolved) {
    root.removeAttribute('data-md3');
    root.removeAttribute('data-md3-preset');
    for (const key of MD3_CSS_VAR_KEYS) {
      root.style.removeProperty(toCssVarName(key));
    }
    return;
  }

  root.setAttribute('data-md3', 'true');
  root.setAttribute('data-md3-preset', resolved.preset);
  for (const key of MD3_CSS_VAR_KEYS) {
    root.style.setProperty(toCssVarName(key), resolved.tokens[key]);
  }
}

export function getMd3PresetPreviewSwatch(
  preset: Md3ColorPreset,
  isDark: boolean,
  nativeDynamicPalette?: NativeDynamicThemePalette | null
): { primary: string; container: string; surface: string } {
  if (
    preset === 'system' &&
    nativeDynamicPalette?.supported &&
    nativeDynamicPalette.light &&
    nativeDynamicPalette.dark
  ) {
    const scheme = isDark ? nativeDynamicPalette.dark : nativeDynamicPalette.light;
    return {
      primary: scheme.primary,
      container: scheme.primaryContainer,
      surface: scheme.surfaceContainer,
    };
  }
  const def = MD3_COLOR_PRESETS.find((p) => p.id === preset) ?? MD3_COLOR_PRESETS[0];
  const scheme = isDark ? def.dark : def.light;
  return {
    primary: scheme.primary,
    container: scheme.primaryContainer,
    surface: scheme.surfaceContainer,
  };
}
