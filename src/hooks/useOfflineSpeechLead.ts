import { useEffect } from 'react';
import type { BookAbbreviationEntry } from '../types/vade';
import type { PacerWordTokenLike } from '../lib/bionicReading';
import type { PacerCursorStore } from '../lib/pacerCursorStore';
import type { SpeechPreferences } from '../lib/speechPreferences';
import { buildPageSpeechChunks, planAndroidNarration } from '../lib/clinicalSpeechNormalizer';
import { discoverReaderEngine, prepareOfflineLead, usesMultiTts } from '../lib/hybridSpeechEngine';

/** Only use tokens already available in the idle Follow & Listen dock. */
export function useOfflineSpeechLead(
  idleDock: boolean,
  page: number,
  words: readonly PacerWordTokenLike[] | undefined,
  cursor: PacerCursorStore,
  prefs: SpeechPreferences,
  abbreviations?: readonly BookAbbreviationEntry[],
) {
  useEffect(() => {
    if (!idleDock || prefs.dockMode !== 'speech' || !words?.length) return;
    const kokoro = prefs.voiceProvider === 'kokoro';
    if (!kokoro && (prefs.voiceProvider !== 'device' || prefs.offlineSynthesisMode === 'stream')) return;
    if (!kokoro && !prefs.multiTtsPrime) return;
    const engine = kokoro ? null : discoverReaderEngine();
    let cancelled = false;
    // Don't do speculative work while the reader is quickly turning pages.
    const timer = window.setTimeout(async () => {
      if (!kokoro && (!await engine || !usesMultiTts(prefs))) return;
      if (cancelled || document.hidden) return;
      const snap = cursor.getSnapshot();
      if (snap.activePage !== page || (snap.wordIndex ?? 0) >= 128) return;
      const chunks = buildPageSpeechChunks(page, words.slice(0, 128), {
        voiceProvider: prefs.voiceProvider,
        expandClinicalNotation: prefs.expandClinicalNotation,
        cleanNarration: prefs.cleanNarration,
        naturalPauses: prefs.naturalPauses,
        tableFigureMode: prefs.tableFigureMode,
        customRules: prefs.customPronunciations,
        bookAbbreviations: abbreviations,
      });
      const lead = kokoro ? chunks[0] : planAndroidNarration(chunks, { ...prefs, multiTts:true })[0];
      if (lead && (snap.wordIndex ?? 0) <= lead.endWordIndex && lead.endWordIndex < 127) {
        prepareOfflineLead(lead, prefs, abbreviations);
      }
    }, 350);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [idleDock, page, words, cursor, prefs, abbreviations]);
}
