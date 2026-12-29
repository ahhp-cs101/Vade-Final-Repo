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
 * Ignore stale non-English selections and request English even before voices load.
 */
export function resolveWebSpeechVoiceAndLang<T extends WebVoiceLike>(
  voices: ReadonlyArray<T>,
  preferredVoiceId: string | null | undefined,
  navigatorLang?: string | null
): { voice: T | null; lang: string } {
  voices = voices.filter(v=>/^en(?:[-_]|$)/i.test(v.lang));
  const cleanNavLang = /^en(?:-|$)/i.test(navigatorLang ?? '') ? navigatorLang!.trim() : 'en-US';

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
