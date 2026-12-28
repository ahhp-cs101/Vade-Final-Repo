import { useEffect } from 'react';
import type { Dispatch, MutableRefObject, RefObject, SetStateAction } from 'react';
import { mapHardwareKeyToPageAction } from '../lib/displayTheme';
import { stepPdfZoom } from '../lib/pdfZoom';
import { stepSpreadPage } from '../lib/readerSpread';
import type { ColumnSnapState } from '../lib/pdfSmartViewport';
import type { PdfJumpHistoryEntry } from '../lib/pdfInternalLinks';
import type { SpeechPreferences } from '../lib/speechPreferences';

export interface UseReaderKeyboardShortcutsParams {
  setShowDocSearch: Dispatch<SetStateAction<boolean>>;
  keepChromeAwake: () => void;
  docSearchInputRef: RefObject<HTMLInputElement | null>;
  showCardModal: boolean;
  showCompleteSheet: boolean;
  showSaveSheet: boolean;
  showDocSearch: boolean;
  wordPacerEnabled: boolean;
  undoAnnotRef: MutableRefObject<() => void>;
  redoAnnotRef: MutableRefObject<() => void>;
  jumpHistoryRef: MutableRefObject<PdfJumpHistoryEntry[]>;
  handleJumpBack: () => void;
  zoomRef: MutableRefObject<number>;
  applyZoomKeepingFocalPoint: (nextZoom: number, focalX?: number, focalY?: number) => void;
  setColumnSnap: Dispatch<SetStateAction<ColumnSnapState>>;
  speechPrefsRef: MutableRefObject<SpeechPreferences>;
  toggleSpeechPlayRef: MutableRefObject<() => void>;
  togglePacerPlayRef: MutableRefObject<() => void>;
  stepSpeechSentenceRef: MutableRefObject<(delta: 1 | -1) => void>;
  stepPacerRef: MutableRefObject<(delta: 1 | -1) => void>;
  totalPagesRef: MutableRefObject<number>;
  effectiveTwoPageSpreadRef: MutableRefObject<boolean>;
  setPageNumber: Dispatch<SetStateAction<number>>;
}

/**
 * Keyboard shortcuts for the PDF reader (Ctrl/Cmd+F search, undo/redo, Alt+ArrowLeft back,
 * + / - / 0 zoom, Space & Arrow keys for pacer/TTS or page turns).
 */
export function useReaderKeyboardShortcuts({
  setShowDocSearch,
  keepChromeAwake,
  docSearchInputRef,
  showCardModal,
  showCompleteSheet,
  showSaveSheet,
  showDocSearch,
  wordPacerEnabled,
  undoAnnotRef,
  redoAnnotRef,
  jumpHistoryRef,
  handleJumpBack,
  zoomRef,
  applyZoomKeepingFocalPoint,
  setColumnSnap,
  speechPrefsRef,
  toggleSpeechPlayRef,
  togglePacerPlayRef,
  stepSpeechSentenceRef,
  stepPacerRef,
  totalPagesRef,
  effectiveTwoPageSpreadRef,
  setPageNumber,
}: UseReaderKeyboardShortcutsParams): void {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (document.querySelector('[aria-modal="true"]')) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setShowDocSearch(true);
        keepChromeAwake();
        window.setTimeout(() => docSearchInputRef.current?.focus(), 40);
        return;
      }
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        if (!showCardModal && !showCompleteSheet && !showSaveSheet) {
          e.preventDefault();
          if (e.shiftKey) {
            redoAnnotRef.current();
          } else {
            undoAnnotRef.current();
          }
          return;
        }
      }
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === 'y') {
        if (!showCardModal && !showCompleteSheet && !showSaveSheet) {
          e.preventDefault();
          redoAnnotRef.current();
          return;
        }
      }
      if (e.altKey && e.key === 'ArrowLeft' && jumpHistoryRef.current.length > 0) {
        e.preventDefault();
        handleJumpBack();
        return;
      }
      if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        applyZoomKeepingFocalPoint(stepPdfZoom(zoomRef.current, 'in'));
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        applyZoomKeepingFocalPoint(stepPdfZoom(zoomRef.current, 'out'));
      } else if (e.key === '0') {
        e.preventDefault();
        setColumnSnap('full');
        applyZoomKeepingFocalPoint(1.0);
      } else if (!showCardModal && !showCompleteSheet && !showSaveSheet) {
        if (wordPacerEnabled && !showDocSearch) {
          const inVoiceMode = speechPrefsRef.current.dockMode === 'speech';
          if (
            e.key === ' ' &&
            !(target?.tagName === 'BUTTON' || target?.tagName === 'A' || target?.tagName === 'SELECT')
          ) {
            e.preventDefault();
            if (inVoiceMode) {
              toggleSpeechPlayRef.current();
            } else {
              togglePacerPlayRef.current();
            }
            return;
          }
          if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !e.altKey && !e.shiftKey) {
            e.preventDefault();
            if (inVoiceMode) {
              stepSpeechSentenceRef.current(e.key === 'ArrowRight' ? 1 : -1);
            } else {
              stepPacerRef.current(e.key === 'ArrowRight' ? 1 : -1);
            }
            return;
          }
        }
        const pageAction = mapHardwareKeyToPageAction(e.key);
        if (pageAction === 'next') {
          e.preventDefault();
          setPageNumber((p) =>
            stepSpreadPage(p, 1, totalPagesRef.current, effectiveTwoPageSpreadRef.current)
          );
        } else if (pageAction === 'prev') {
          e.preventDefault();
          setPageNumber((p) =>
            stepSpreadPage(p, -1, totalPagesRef.current, effectiveTwoPageSpreadRef.current)
          );
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    applyZoomKeepingFocalPoint,
    docSearchInputRef,
    effectiveTwoPageSpreadRef,
    handleJumpBack,
    jumpHistoryRef,
    keepChromeAwake,
    redoAnnotRef,
    setColumnSnap,
    setPageNumber,
    setShowDocSearch,
    showCardModal,
    showCompleteSheet,
    showDocSearch,
    showSaveSheet,
    speechPrefsRef,
    stepPacerRef,
    stepSpeechSentenceRef,
    togglePacerPlayRef,
    toggleSpeechPlayRef,
    totalPagesRef,
    undoAnnotRef,
    wordPacerEnabled,
    zoomRef,
  ]);
}
