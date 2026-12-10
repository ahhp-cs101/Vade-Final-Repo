import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isMobileOrTabletViewport,
  MD3_COLOR_PRESETS,
  parseSavedMd3Preset,
  resolveActiveMd3Tokens,
} from './md3Theme';
import { getThemeMetaColor } from './displayTheme';
import type { NativeDynamicThemePalette } from './nativeSafBridge';

const MOCK_DYNAMIC: NativeDynamicThemePalette = {
  supported: true,
  isSystemDark: false,
  light: {
    primary: '#77536D',
    onPrimary: '#FFFFFF',
    primaryContainer: '#FFD7F1',
    onPrimaryContainer: '#2D1127',
    secondary: '#695963',
    onSecondary: '#FFFFFF',
    secondaryContainer: '#F2DDE8',
    onSecondaryContainer: '#23171F',
    tertiary: '#825245',
    tertiaryContainer: '#FFDBD1',
    onTertiaryContainer: '#331108',
    surface: '#FFF7F9',
    surfaceContainerLowest: '#FFFFFF',
    surfaceContainerLow: '#FBF1F5',
    surfaceContainer: '#F5EBEF',
    surfaceContainerHigh: '#EFE5E9',
    surfaceContainerHighest: '#EAE0E4',
    onSurface: '#1F1A1D',
    onSurfaceVariant: '#4E444A',
    outline: '#7F747B',
    outlineVariant: '#D0C3CA',
  },
  dark: {
    primary: '#E6B9D8',
    onPrimary: '#45263D',
    primaryContainer: '#5E3C55',
    onPrimaryContainer: '#FFD7F1',
    secondary: '#D5C1CC',
    onSecondary: '#392C35',
    secondaryContainer: '#51424B',
    onSecondaryContainer: '#F2DDE8',
    tertiary: '#F5B8A7',
    tertiaryContainer: '#673B2F',
    onTertiaryContainer: '#FFDBD1',
    surface: '#171215',
    surfaceContainerLowest: '#110D10',
    surfaceContainerLow: '#1F1A1D',
    surfaceContainer: '#231E21',
    surfaceContainerHigh: '#2E282B',
    surfaceContainerHighest: '#393337',
    onSurface: '#EAE0E4',
    onSurfaceVariant: '#D0C3CA',
    outline: '#998D94',
    outlineVariant: '#4E444A',
  },
};

test('resolveActiveMd3Tokens always returns null for E-Ink modes even on mobile/tablet', () => {
  assert.equal(
    resolveActiveMd3Tokens({
      displayTheme: 'eink',
      preset: 'system',
      nativeDynamicPalette: MOCK_DYNAMIC,
      isMobileOrTablet: true,
    }),
    null
  );
  assert.equal(
    resolveActiveMd3Tokens({
      displayTheme: 'eink-dark',
      preset: 'indigo',
      nativeDynamicPalette: MOCK_DYNAMIC,
      isMobileOrTablet: true,
    }),
    null
  );
  assert.equal(getThemeMetaColor('eink', '#F5EBEF'), '#FFFFFF');
  assert.equal(getThemeMetaColor('eink-dark', '#231E21'), '#000000');
});

test('resolveActiveMd3Tokens returns null on non-touch desktop viewports', () => {
  assert.equal(
    resolveActiveMd3Tokens({
      displayTheme: 'light',
      preset: 'indigo',
      nativeDynamicPalette: null,
      isMobileOrTablet: false,
    }),
    null
  );
  assert.equal(
    isMobileOrTabletViewport({ nativeAndroid: false, innerWidth: 1440, coarsePointer: false }),
    false
  );
  assert.equal(
    isMobileOrTabletViewport({ nativeAndroid: false, innerWidth: 768, coarsePointer: true }),
    true
  );
  assert.equal(
    isMobileOrTabletViewport({ nativeAndroid: true, innerWidth: 1440, coarsePointer: false }),
    true
  );
});

test('resolveActiveMd3Tokens applies native Android dynamic palette when preset is system', () => {
  const light = resolveActiveMd3Tokens({
    displayTheme: 'light',
    preset: 'system',
    nativeDynamicPalette: MOCK_DYNAMIC,
    isMobileOrTablet: true,
  });
  assert.ok(light);
  assert.equal(light.usesSystemDynamic, true);
  assert.equal(light.tokens.primary, '#77536D');

  const dark = resolveActiveMd3Tokens({
    displayTheme: 'dark',
    preset: 'system',
    nativeDynamicPalette: MOCK_DYNAMIC,
    isMobileOrTablet: true,
  });
  assert.ok(dark);
  assert.equal(dark.usesSystemDynamic, true);
  assert.equal(dark.tokens.primary, '#E6B9D8');
});

test('resolveActiveMd3Tokens uses curated presets and falls back gracefully when dynamic unavailable', () => {
  const fallback = resolveActiveMd3Tokens({
    displayTheme: 'light',
    preset: 'system',
    nativeDynamicPalette: null,
    isMobileOrTablet: true,
  });
  assert.ok(fallback);
  assert.equal(fallback.usesSystemDynamic, false);
  assert.equal(fallback.tokens.primary, '#0E6B5C');

  const amberDark = resolveActiveMd3Tokens({
    displayTheme: 'dark',
    preset: 'amber',
    nativeDynamicPalette: MOCK_DYNAMIC,
    isMobileOrTablet: true,
  });
  assert.ok(amberDark);
  assert.equal(amberDark.usesSystemDynamic, false);
  assert.equal(amberDark.tokens.primary, '#FFB869');
  assert.equal(MD3_COLOR_PRESETS.length, 6);
  assert.equal(parseSavedMd3Preset('rose'), 'rose');
  assert.equal(parseSavedMd3Preset('invalid-preset'), 'system');
});
