import React from 'react';
import type { NoteAppearanceSettings } from '../../types/vade';
import { getNoteStyledCanvasPresentation } from '../../lib/noteAppearance';

interface NoteStyledCanvasProps {
  appearance: NoteAppearanceSettings;
  compact?: boolean;
  headerLabel?: string;
  headerMeta?: string;
  className?: string;
  children: React.ReactNode;
}

/**
 * Renders live note prose inside the user's selected typography, spacing, measure,
 * and hairline/header-strip visual card frame across Read, Split, and Focus views.
 */
export const NoteStyledCanvas: React.FC<NoteStyledCanvasProps> = ({
  appearance,
  compact = false,
  headerLabel,
  headerMeta,
  className = '',
  children,
}) => {
  const pres = getNoteStyledCanvasPresentation(appearance, compact);

  if (!pres.isCardFramed) {
    return (
      <div
        dir="auto"
        data-note-card-style={appearance.cardStyle}
        data-note-font-preset={appearance.fontPreset}
        style={pres.typographyStyle}
        className={`${pres.measureClass} ${pres.fontClass} min-w-0 ${className}`}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      data-note-card-style={appearance.cardStyle}
      data-note-font-preset={appearance.fontPreset}
      style={pres.typographyStyle}
      className={`${pres.measureClass} ${pres.fontClass} ${pres.cardFrameClass} min-w-0 ${className}`}
    >
      {pres.hasHeaderStrip && (
        <div
          className={`${pres.headerBandClass} ${
            compact ? 'px-3 py-1.5' : 'px-4 py-2'
          } flex items-center justify-between gap-2 text-[11px] font-medium`}
        >
          <span className="truncate">{headerLabel || 'Study Note'}</span>
          {headerMeta && (
            <span className="font-mono-num opacity-80 shrink-0">{headerMeta}</span>
          )}
        </div>
      )}
      <div dir="auto" className={compact ? 'p-3' : 'p-4 sm:p-5'}>{children}</div>
    </div>
  );
};
