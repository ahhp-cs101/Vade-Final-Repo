export interface WebVoiceLike {
  voiceURI?: string;
  name: string;
  lang: string;
  localService?: boolean;
  default?: boolean;
}

export function formatAndroidVoiceDisplayLabel(name: string, languageLabel: string, locale: string): string {
  const cleanLoc = locale || languageLabel || '';
  const suffix = cleanLoc ? ` (${cleanLoc})` : '';
  // Turn cryptic Google TTS names like "en-us-x-sfg-local" into readable tags while preserving uniqueness
  const cleanName = name
    .replace(/-local$/i, '')
    .replace(/-network$/i, ' · Online');
  if (cleanLoc && cleanName.toLowerCase().startsWith(cleanLoc.toLowerCase())) {
    return `${languageLabel || cleanLoc} · ${cleanName}`;
  }
  return `${cleanName}${suffix}`;
}

/**
 * Resolves the best Web SpeechSynthesis voice & BCP-47 language tag, falling back beyond US English
 * to device default locale, other English variants, or any installed voice.
 */
export function resolveWebSpeechVoiceAndLang<T extends WebVoiceLike>(
  voices: ReadonlyArray<T>,
  preferredVoiceId: string | null | undefined,
  navigatorLang?: string | null
): { voice: T | null; lang: string } {
  const cleanNavLang = (navigatorLang ?? '').trim();

  if (preferredVoiceId) {
    const exact = voices.find(
      (v) => (v.voiceURI && v.voiceURI === preferredVoiceId) || v.name === preferredVoiceId
    );
    if (exact) {
      return { voice: exact, lang: exact.lang || cleanNavLang || 'en-US' };
    }
  }

  if (voices.length === 0) {
    return { voice: null, lang: cleanNavLang || 'en-US' };
  }

  const candidates: string[] = [];
  if (cleanNavLang && /^en(?:-|$)/i.test(cleanNavLang)) {
    candidates.push(cleanNavLang);
  }
  candidates.push('en-US', 'en-GB', 'en-AU', 'en-CA', 'en-IN', 'en');
  if (cleanNavLang && !/^en(?:-|$)/i.test(cleanNavLang)) {
    candidates.push(cleanNavLang);
  }

  // Sort offline/local voices ahead of remote voices within same match tier
  const localFirst = [...voices].sort((a, b) => {
    const aLocal = a.localService !== false ? 0 : 1;
    const bLocal = b.localService !== false ? 0 : 1;
    if (aLocal !== bLocal) return aLocal - bLocal;
    if (a.default !== b.default) return a.default ? -1 : 1;
    return a.name.localeCompare(b.name);
  });

  for (const tag of candidates) {
    const lowerTag = tag.toLowerCase();
    const base = lowerTag.split('-')[0];
    const exactMatch = localFirst.find((v) => (v.lang ?? '').toLowerCase() === lowerTag);
    if (exactMatch) {
      return { voice: exactMatch, lang: exactMatch.lang || tag };
    }
    const prefixMatch = localFirst.find((v) => {
      const vl = (v.lang ?? '').toLowerCase();
      return vl === base || vl.startsWith(`${base}-`) || vl.startsWith(`${base}_`);
    });
    if (prefixMatch) {
      return { voice: prefixMatch, lang: prefixMatch.lang || tag };
    }
  }

  const defVoice = localFirst.find((v) => v.default) ?? localFirst[0];
  return {
    voice: defVoice ?? null,
    lang: defVoice?.lang || cleanNavLang || 'en-US',
  };
}

const ARABIC_LANG_TAG_RE = /^ar(?:a|b)?(?:-|_| |$)/i;
const ARABIC_VOICE_NAME_RE =
  /(?:\barabic\b|العربية|\bmajed\b|\bmaged\b|\btarik\b|\blaila\b|\bzeina\b|\bhoda\b|\bnaayf\b|\bshakir\b|\bsalma\b|\bzariyah\b|\bhamed\b)/i;
export const MULTILINGUAL_VOICE_NAME_RE = /\bmulti[- ]?lingual\b/i;

function isArabicVoice<T extends WebVoiceLike>(voice: T | null | undefined): boolean {
  if (!voice) return false;
  const lang = (voice.lang ?? '').trim();
  if (ARABIC_LANG_TAG_RE.test(lang)) return true;
  // Some browsers/WebViews omit or use non-standard lang tags for Arabic voices
  if ((!lang || /^und$/i.test(lang)) && ARABIC_VOICE_NAME_RE.test(voice.name ?? '')) {
    return true;
  }
  return false;
}

/**
 * Returns installed Arabic voices ordered with an exact preferred Arabic voice first,
 * followed by offline/local Arabic voices, then remote/online Arabic voices.
 */
export function listArabicVoiceCandidates<T extends WebVoiceLike>(
  voices: ReadonlyArray<T>,
  preferredVoiceId: string | null | undefined
): T[] {
  const exactPreferred = preferredVoiceId
    ? voices.find(
        (v) => (v.voiceURI && v.voiceURI === preferredVoiceId) || v.name === preferredVoiceId
      )
    : undefined;
  const arVoices = voices.filter((v) => isArabicVoice(v));
  arVoices.sort((a, b) => {
    const aPref = exactPreferred && a === exactPreferred ? 0 : 1;
    const bPref = exactPreferred && b === exactPreferred ? 0 : 1;
    if (aPref !== bPref) return aPref - bPref;
    const aLocal = a.localService !== false ? 0 : 1;
    const bLocal = b.localService !== false ? 0 : 1;
    if (aLocal !== bLocal) return aLocal - bLocal;
    return a.name.localeCompare(b.name);
  });
  return arVoices;
}

/**
 * Resolves the best voice for an Arabic or English segment inside a bilingual passage.
 * If the segment is Arabic and the user's preferred voice is non-Arabic, automatically
 * selects an installed local-first Arabic (`ar-*`) voice when available.
 */
export function resolveVoiceForBidiSegment<T extends WebVoiceLike>(
  voices: ReadonlyArray<T>,
  segmentLang: 'ar' | 'en',
  preferredVoiceId: string | null | undefined,
  navigatorLang?: string | null
): { voice: T | null; lang: string } {
  if (segmentLang === 'ar') {
    const arVoice = listArabicVoiceCandidates(voices, preferredVoiceId)[0];
    if (arVoice) {
      return { voice: arVoice, lang: arVoice.lang || 'ar-SA' };
    }
    return { voice: null, lang: 'ar-SA' };
  }

  if (preferredVoiceId) {
    const exact = voices.find(
      (v) => (v.voiceURI && v.voiceURI === preferredVoiceId) || v.name === preferredVoiceId
    );
    if (isArabicVoice(exact)) {
      return resolveWebSpeechVoiceAndLang(voices, undefined, navigatorLang);
    }
  }
  return resolveWebSpeechVoiceAndLang(voices, preferredVoiceId, navigatorLang);
}
