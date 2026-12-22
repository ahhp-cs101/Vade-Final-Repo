import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  evaluateEinkTapZone,
  getAppIconSrc,
  getDefaultReaderPaperMode,
  getEinkHighlightStyle,
  getThemeHtmlClasses,
  getThemeMetaColor,
  isAnyEinkTheme,
  isLikelyEinkHardware,
  isStrictEinkMotion,
  mapHardwareKeyToPageAction,
  parseSavedDisplayTheme,
  parseSavedEinkSmoothMotion,
} from './displayTheme';
import type { HighlightColor } from '../types/vade';

test('parseSavedDisplayTheme restores light, dark, eink, and eink-dark and falls back cleanly', () => {
  assert.equal(parseSavedDisplayTheme('eink', true), 'eink');
  assert.equal(parseSavedDisplayTheme('eink-dark', false), 'eink-dark');
  assert.equal(parseSavedDisplayTheme('light', true), 'light');
  assert.equal(parseSavedDisplayTheme('dark', false), 'dark');
  assert.equal(parseSavedDisplayTheme(null, true), 'dark');
  assert.equal(parseSavedDisplayTheme(null, false), 'light');
  assert.equal(parseSavedDisplayTheme('unknown-theme', false), 'light');
});

test('getThemeHtmlClasses maps light, dark, eink, and eink-dark deterministically', () => {
  assert.deepEqual(getThemeHtmlClasses('light'), { dark: false, eink: false, einkDark: false });
  assert.deepEqual(getThemeHtmlClasses('dark'), { dark: true, eink: false, einkDark: false });
  assert.deepEqual(getThemeHtmlClasses('eink'), { dark: false, eink: true, einkDark: false });
  assert.deepEqual(getThemeHtmlClasses('eink-dark'), { dark: true, eink: false, einkDark: true });
  assert.equal(isAnyEinkTheme('eink'), true);
  assert.equal(isAnyEinkTheme('eink-dark'), true);
  assert.equal(isAnyEinkTheme('dark'), false);
  assert.equal(getThemeMetaColor('eink'), '#FFFFFF');
  assert.equal(getThemeMetaColor('eink-dark'), '#000000');
  assert.equal(getDefaultReaderPaperMode('eink'), 'eink');
  assert.equal(getDefaultReaderPaperMode('eink-dark'), 'eink-dark');
  assert.equal(getDefaultReaderPaperMode('dark'), 'night');
  assert.equal(getDefaultReaderPaperMode('light'), 'paper');
  assert.equal(getAppIconSrc('light'), '/vade-icon-light.png');
  assert.equal(getAppIconSrc('dark'), '/vade-icon-dark.png');
  assert.equal(getAppIconSrc('eink'), '/vade-icon-light.png');
  assert.equal(getAppIconSrc('eink-dark'), '/vade-icon-dark.png');
});

test('getEinkHighlightStyle provides crisp monochrome grayscale steps for light and dark E-Ink', () => {
  const colors: HighlightColor[] = ['amber', 'sage', 'slate', 'rose', 'violet', 'peach'];
  for (const col of colors) {
    const lightStyle = getEinkHighlightStyle(col, false);
    assert.match(lightStyle.fill, /^#[0-9A-F]{6}$/);
    assert.match(lightStyle.stroke, /^#[0-9A-F]{6}$/);
    assert.equal(lightStyle.fill.slice(1, 3), lightStyle.fill.slice(3, 5));
    assert.equal(lightStyle.fill.slice(3, 5), lightStyle.fill.slice(5, 7));
    assert.ok(lightStyle.opacity >= 0.55 && lightStyle.opacity <= 0.8);

    const darkStyle = getEinkHighlightStyle(col, true);
    assert.match(darkStyle.fill, /^#[0-9A-F]{6}$/);
    assert.match(darkStyle.stroke, /^#[0-9A-F]{6}$/);
    assert.equal(darkStyle.fill.slice(1, 3), darkStyle.fill.slice(3, 5));
    assert.equal(darkStyle.fill.slice(3, 5), darkStyle.fill.slice(5, 7));
    assert.ok(darkStyle.opacity >= 0.7 && darkStyle.opacity <= 0.85);
  }
});

test('evaluateEinkTapZone maps left/right margins to page turns and center to chrome toggle', () => {
  assert.equal(evaluateEinkTapZone(0.1, true), 'prev');
  assert.equal(evaluateEinkTapZone(0.22, true), 'prev');
  assert.equal(evaluateEinkTapZone(0.5, true), 'center');
  assert.equal(evaluateEinkTapZone(0.78, true), 'next');
  assert.equal(evaluateEinkTapZone(0.95, true), 'next');
  // When disabled, all taps fall back to center
  assert.equal(evaluateEinkTapZone(0.05, false), 'center');
  assert.equal(evaluateEinkTapZone(0.95, false), 'center');
});

test('mapHardwareKeyToPageAction supports E-Ink hardware volume and page keys', () => {
  assert.equal(mapHardwareKeyToPageAction('PageDown'), 'next');
  assert.equal(mapHardwareKeyToPageAction('AudioVolumeDown'), 'next');
  assert.equal(mapHardwareKeyToPageAction('ArrowRight'), 'next');
  assert.equal(mapHardwareKeyToPageAction(' '), 'next');
  assert.equal(mapHardwareKeyToPageAction('PageUp'), 'prev');
  assert.equal(mapHardwareKeyToPageAction('AudioVolumeUp'), 'prev');
  assert.equal(mapHardwareKeyToPageAction('ArrowLeft'), 'prev');
  assert.equal(mapHardwareKeyToPageAction('Enter'), null);
});

test('isLikelyEinkHardware distinguishes standard Android phones/tablets from E-Ink panels', () => {
  const pixelUa =
    'Mozilla/5.0 (Linux; Android 15; Pixel 9 Pro) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
  const galaxyTabUa =
    'Mozilla/5.0 (Linux; Android 14; SM-X910) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36';
  const booxUa =
    'Mozilla/5.0 (Linux; Android 12; BOOX NoteAir3C) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
  const bigmeUa =
    'Mozilla/5.0 (Linux; Android 11; Bigme inkNote) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/116.0.0.0 Safari/537.36';
  const supernoteUa = 'Mozilla/5.0 (Linux; Android 11; Supernote A5 X2) AppleWebKit/537.36';

  assert.equal(isLikelyEinkHardware(pixelUa), false);
  assert.equal(isLikelyEinkHardware(galaxyTabUa), false);
  assert.equal(isLikelyEinkHardware(booxUa), true);
  assert.equal(isLikelyEinkHardware(bigmeUa), true);
  assert.equal(isLikelyEinkHardware(supernoteUa), true);
});

test('parseSavedEinkSmoothMotion defaults smoothly on LCD/OLED devices and honors overrides', () => {
  const phoneUa = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36';
  const booxUa = 'Mozilla/5.0 (Linux; Android 12; ONYX BOOX Go 10.3) AppleWebKit/537.36';

  assert.equal(parseSavedEinkSmoothMotion(null, phoneUa), true);
  assert.equal(parseSavedEinkSmoothMotion(undefined, phoneUa), true);
  assert.equal(parseSavedEinkSmoothMotion(null, booxUa), false);

  // Explicit user overrides always win
  assert.equal(parseSavedEinkSmoothMotion('false', phoneUa), false);
  assert.equal(parseSavedEinkSmoothMotion('0', phoneUa), false);
  assert.equal(parseSavedEinkSmoothMotion('true', booxUa), true);
  assert.equal(parseSavedEinkSmoothMotion('1', booxUa), true);

  assert.equal(isStrictEinkMotion('eink', true), false);
  assert.equal(isStrictEinkMotion('eink-dark', true), false);
  assert.equal(isStrictEinkMotion('eink', false), true);
  assert.equal(isStrictEinkMotion('eink-dark', false), true);
  assert.equal(isStrictEinkMotion('light', false), false);
  assert.equal(isStrictEinkMotion('dark', false), false);
});

test('index.css scopes 0ms animation suppression strictly to html.eink-strict and GPU-promotes filtered PDF canvases', () => {
  const css = readFileSync(new URL('../index.css', import.meta.url), 'utf8');
  const flatMatch = css.match(/html\.eink,[\s\S]*?\{([\s\S]*?)\}/);
  assert.ok(flatMatch, 'expected flat E-Ink rule block');
  assert.ok(flatMatch[1].includes('box-shadow: none !important'));
  assert.ok(flatMatch[1].includes('backdrop-filter: none !important'));
  assert.equal(flatMatch[1].includes('transition-duration: 0ms'), false);
  assert.equal(flatMatch[1].includes('animation-duration: 0ms'), false);

  const strictMatch = css.match(/html\.eink-strict,[\s\S]*?\{([\s\S]*?)\}/);
  assert.ok(strictMatch, 'expected html.eink-strict rule block');
  assert.ok(strictMatch[1].includes('transition-duration: 0ms !important'));
  assert.ok(strictMatch[1].includes('animation-duration: 0ms !important'));
  assert.ok(strictMatch[1].includes('scroll-behavior: auto !important'));

  const einkPaperMatch = css.match(/\.vade-pdf-eink-paper\s*\{([\s\S]*?)\}/);
  assert.ok(einkPaperMatch && einkPaperMatch[1].includes('transform: translateZ(0)'));
  const einkDarkPaperMatch = css.match(/\.vade-pdf-eink-dark-paper\s*\{([\s\S]*?)\}/);
  assert.ok(einkDarkPaperMatch && einkDarkPaperMatch[1].includes('transform: translateZ(0)'));
});
