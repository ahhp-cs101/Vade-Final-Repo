import React from 'react';
import { type ReaderTool } from './highlightPalette';

interface ReaderCaptureOverlayProps {
  tool: ReaderTool;
  dragOverlayRef: React.RefObject<HTMLDivElement | null>;
  handleOverlayPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void;
  handleOverlayPointerMove: (e: React.PointerEvent<HTMLDivElement>) => void;
  handleOverlayPointerUp: (e: React.PointerEvent<HTMLDivElement>) => void;
  palmRejection: boolean;
  isActiveAnnotationStroke: boolean;
  dragBox: { x1: number; y1: number; x2: number; y2: number } | null;
  isEinkDark: boolean;
  isEinkLight: boolean;
}

export function ReaderCaptureOverlay({
  tool,
  dragOverlayRef,
  handleOverlayPointerDown,
  handleOverlayPointerMove,
  handleOverlayPointerUp,
  palmRejection,
  isActiveAnnotationStroke,
  dragBox,
  isEinkDark,
  isEinkLight,
}: ReaderCaptureOverlayProps) {
  if (tool === 'read') return null;
  return (
    <div
      ref={dragOverlayRef}
      data-testid="pdf-drag-overlay"
      onPointerDown={handleOverlayPointerDown}
      onPointerMove={handleOverlayPointerMove}
      onPointerUp={handleOverlayPointerUp}
      onPointerCancel={handleOverlayPointerUp}
      className={`absolute inset-0 z-20 cursor-crosshair ${
        palmRejection && !isActiveAnnotationStroke ? 'touch-pan-x touch-pan-y' : 'touch-none'
      }`}
    >
      {dragBox && (
        <div
          className={`absolute border-2 ${
            tool === 'snip'
              ? isEinkDark
                ? 'border-white bg-white/15'
                : isEinkLight
                  ? 'border-black bg-black/10'
                  : 'border-[var(--vade-accent)] bg-[var(--vade-accent-soft)]'
              : tool === 'underline'
                ? isEinkDark
                  ? 'border-b-2 border-t-0 border-x-0 border-white bg-transparent'
                  : isEinkLight
                    ? 'border-b-2 border-t-0 border-x-0 border-black bg-transparent'
                    : 'border-b-2 border-t-0 border-x-0 border-[#0F766E] bg-transparent'
                : isEinkDark
                  ? 'border-white bg-white/20'
                  : isEinkLight
                    ? 'border-black bg-black/15'
                    : 'border-amber-600 bg-amber-400/20'
          }`}
          style={{
            left: `${Math.min(dragBox.x1, dragBox.x2)}px`,
            top: `${Math.min(dragBox.y1, dragBox.y2)}px`,
            width: `${Math.abs(dragBox.x2 - dragBox.x1)}px`,
            height: `${Math.abs(dragBox.y2 - dragBox.y1)}px`,
          }}
        />
      )}
    </div>
  );
}
