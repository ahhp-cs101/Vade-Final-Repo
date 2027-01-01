import React, { useCallback } from 'react';
import type { ReaderScrollMode } from '../types/vade';
import { type ColumnSnapState } from '../lib/pdfSmartViewport';
import { type ReaderTool } from '../components/reader/highlightPalette';

interface ReaderLayoutControlsOptions {
  setTwoPageSpread: React.Dispatch<React.SetStateAction<boolean>>;
  setTool: React.Dispatch<React.SetStateAction<ReaderTool>>;
  setColumnSnap: React.Dispatch<React.SetStateAction<ColumnSnapState>>;
  setZoom: React.Dispatch<React.SetStateAction<number>>;
  zoomRef: React.RefObject<number>;
  flashNotice: (
    msg: string,
    opts?: { canUndo?: boolean; actionLabel?: string; onAction?: () => void },
  ) => void;
  setShowOverflowMenu: React.Dispatch<React.SetStateAction<boolean>>;
  keepChromeAwake: () => void;
  setReflowMode: React.Dispatch<React.SetStateAction<boolean>>;
  setScrollMode: React.Dispatch<React.SetStateAction<ReaderScrollMode>>;
  reflowMode: boolean;
  setPageNumber: React.Dispatch<React.SetStateAction<number>>;
}

export function useReaderLayoutControls({
  setTwoPageSpread,
  setTool,
  setColumnSnap,
  setZoom,
  zoomRef,
  flashNotice,
  setShowOverflowMenu,
  keepChromeAwake,
  setReflowMode,
  setScrollMode,
  reflowMode,
  setPageNumber,
}: ReaderLayoutControlsOptions) {
  const handleToggleTwoPageSpread = useCallback(() => {
    setTwoPageSpread((prev) => {
      const next = !prev;
      if (next) {
        setTool('read');
        setColumnSnap('full');
        setZoom(1.0);
        zoomRef.current = 1.0;
        flashNotice('2-Page Landscape Spread ON');
      } else {
        flashNotice('Single-Page View ON');
      }
      return next;
    });
    setShowOverflowMenu(false);
    keepChromeAwake();
  }, [flashNotice, keepChromeAwake]);

  const handleToggleReflowMode = useCallback(() => {
    setReflowMode((prev) => {
      const next = !prev;
      if (next) {
        setTool((cur) => (cur === 'pen' || cur === 'snip' ? 'read' : cur));
        setTwoPageSpread(false);
        flashNotice('Reading Mode ON — semantic text, inline figures & annotations');
      } else {
        flashNotice('Returned to PDF Page Layout');
      }
      return next;
    });
    setShowOverflowMenu(false);
    keepChromeAwake();
  }, [flashNotice, keepChromeAwake]);

  const handleChangeScrollMode = useCallback(
    (nextMode: ReaderScrollMode) => {
      setScrollMode(nextMode);
      if (nextMode === 'vertical') {
        setTwoPageSpread(false);
        setTool((cur) => (cur === 'pen' || cur === 'snip' ? 'read' : cur));
        flashNotice('Continuous Vertical Scroll ON');
      } else {
        flashNotice('Horizontal Page Flip ON');
      }
      setShowOverflowMenu(false);
      keepChromeAwake();
    },
    [flashNotice, keepChromeAwake],
  );

  const handleSelectReadingMode = useCallback(
    (mode: 'vertical' | 'horizontal' | 'reflow') => {
      if (mode === 'reflow') {
        if (!reflowMode) {
          handleToggleReflowMode();
        } else {
          setShowOverflowMenu(false);
        }
        return;
      }
      if (reflowMode) {
        setReflowMode(false);
      }
      handleChangeScrollMode(mode);
    },
    [reflowMode, handleToggleReflowMode, handleChangeScrollMode],
  );

  const handleOpenPageInLayout = useCallback(
    (pg: number) => {
      setPageNumber(pg);
      setReflowMode(false);
      flashNotice(`Opened p. ${pg} in Page View`);
    },
    [flashNotice],
  );

  return {
    handleOpenPageInLayout,
    handleSelectReadingMode,
    handleToggleTwoPageSpread,
  };
}
