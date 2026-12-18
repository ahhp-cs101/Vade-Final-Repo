import React from 'react';
import { StickyNote } from 'lucide-react';
import type {
  HighlightColor,
  PdfAnnotation,
  ReaderPaperMode,
} from '../../types/vade';
import {
  segmentRunsWithAnnotations,
  type ReflowInlineSpan,
} from '../../lib/pdfReflowEngine';
import {
  computeBionicSplit,
  splitTextIntoWordTokens,
  type BionicReadingConfig,
  type SpeechWordBlockKind,
} from '../../lib/bionicReading';
import { HIGHLIGHT_STYLES } from './highlightPalette';

export interface ReflowWordBlockMeta {
  blockId?: string;
  blockKind?: SpeechWordBlockKind;
  calloutGroupId?: string;
  visualLabel?: string;
}

export interface ReflowPageWordTracker {
  pageNumber: number;
  words: Array<{
    text: string;
    blockId?: string;
    blockKind?: SpeechWordBlockKind;
    calloutGroupId?: string;
    visualLabel?: string;
    joinedWithNext?: boolean;
  }>;
}

export interface ReflowSearchTracker {
  query: string;
  activeMatchIndex: number | null;
  seenCount: number;
  isNight: boolean;
  isEinkDark: boolean;
  isEinkLight: boolean;
}

export function getInlineAnnotationStyle(
  kind: PdfAnnotation['kind'],
  color: HighlightColor,
  paperMode: ReaderPaperMode
): React.CSSProperties {
  const spec = HIGHLIGHT_STYLES[color] ?? HIGHLIGHT_STYLES.amber;
  if (kind === 'underline') {
    const stroke =
      paperMode === 'eink-dark'
        ? '#FFFFFF'
        : paperMode === 'eink'
        ? '#000000'
        : paperMode === 'night'
        ? spec.nightStroke
        : spec.daylightStroke;
    return {
      backgroundColor: 'transparent',
      color: 'inherit',
      textDecorationLine: 'underline',
      textDecorationStyle: 'solid',
      textDecorationColor: stroke,
      textDecorationThickness: '2px',
      textUnderlineOffset: '3px',
      textDecorationSkipInk: 'auto',
    };
  }

  if (paperMode === 'eink-dark') {
    return {
      backgroundColor: '#262626',
      color: '#FFFFFF',
      borderBottom: '1.5px solid #FFFFFF',
      borderRadius: '2px',
      padding: '0 1px',
    };
  }
  if (paperMode === 'eink') {
    return {
      backgroundColor: '#E5E5E5',
      color: '#000000',
      borderBottom: '1.5px solid #000000',
      borderRadius: '2px',
      padding: '0 1px',
    };
  }
  if (paperMode === 'night') {
    return {
      backgroundColor: `${spec.nightFill}BF`,
      color: '#F4F7FA',
      borderRadius: '3px',
      padding: '0 1.5px',
    };
  }
  return {
    backgroundColor: `${spec.daylightFill}8C`,
    color: '#1A1F24',
    borderRadius: '3px',
    padding: '0 1.5px',
  };
}

export function adaptTextbookAccentColor(
  hex: string | undefined,
  paperMode: ReaderPaperMode
): { text?: string; bannerBg?: string; bannerBorder?: string } {
  if (paperMode === 'eink' || paperMode === 'eink-dark') {
    return {};
  }
  if (!hex || hex.length !== 7) {
    return {};
  }
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  if (!Number.isFinite(r) || !Number.isFinite(g) || !Number.isFinite(b)) {
    return {};
  }

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max - min < 18 && max < 95) {
    return {};
  }

  if (paperMode === 'night') {
    // Lift dark saturated textbook hues so they stay vivid and readable on #12161B
    const lift = (v: number) => Math.min(242, Math.round(v + (245 - v) * 0.42));
    const lr = lift(r);
    const lg = lift(g);
    const lb = lift(b);
    return {
      text: `rgb(${lr}, ${lg}, ${lb})`,
      bannerBg: `rgba(${lr}, ${lg}, ${lb}, 0.14)`,
      bannerBorder: `rgba(${lr}, ${lg}, ${lb}, 0.85)`,
    };
  }

  // Daylight paper: ensure light pastel fills yield dark accessible text while preserving textbook hue
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  const darken = (v: number, factor: number) => Math.max(18, Math.round(v * factor));
  const textFactor = lum > 0.62 ? 0.48 : lum > 0.45 ? 0.68 : 0.88;
  const tr = darken(r, textFactor);
  const tg = darken(g, textFactor);
  const tb = darken(b, textFactor);
  return {
    text: `rgb(${tr}, ${tg}, ${tb})`,
    bannerBg: `rgba(${r}, ${g}, ${b}, 0.14)`,
    bannerBorder: `rgb(${tr}, ${tg}, ${tb})`,
  };
}

export function renderTextWithSearchHighlights(
  text: string,
  searchTracker?: ReflowSearchTracker
): React.ReactNode {
  if (!searchTracker || searchTracker.query.length < 2 || !text) {
    return text;
  }
  const lowerText = text.toLowerCase();
  const lowerNeedle = searchTracker.query.toLowerCase();
  const firstIdx = lowerText.indexOf(lowerNeedle);
  if (firstIdx === -1) return text;

  const parts: React.ReactNode[] = [];
  let cursor = 0;
  let idx = firstIdx;
  while (idx !== -1) {
    if (idx > cursor) {
      parts.push(text.slice(cursor, idx));
    }
    const matchText = text.slice(idx, idx + searchTracker.query.length);
    const matchOrdinal = searchTracker.seenCount++;
    const isActive = searchTracker.activeMatchIndex === matchOrdinal;
    const cls = searchTracker.isEinkDark
      ? isActive
        ? 'bg-white text-black px-0.5 rounded font-semibold ring-2 ring-white'
        : 'bg-white/30 text-white px-0.5 rounded'
      : searchTracker.isEinkLight
      ? isActive
        ? 'bg-black text-white px-0.5 rounded font-semibold ring-2 ring-black'
        : 'bg-black/15 text-black px-0.5 rounded'
      : searchTracker.isNight
      ? isActive
        ? 'bg-amber-400 text-[#0B0E11] px-0.5 rounded font-semibold ring-2 ring-amber-300'
        : 'bg-amber-400/30 text-amber-100 px-0.5 rounded'
      : isActive
      ? 'bg-amber-300 text-slate-950 px-0.5 rounded font-semibold ring-2 ring-amber-500'
      : 'bg-amber-200/80 text-slate-900 px-0.5 rounded';

    parts.push(
      <mark
        key={`srch-${idx}`}
        data-reflow-search-match="true"
        data-reflow-search-active={isActive ? 'true' : undefined}
        className={cls}
      >
        {matchText}
      </mark>
    );
    cursor = idx + searchTracker.query.length;
    idx = lowerText.indexOf(lowerNeedle, cursor);
  }
  if (cursor < text.length) {
    parts.push(text.slice(cursor));
  }
  return parts;
}

export function renderStyledLeaf(
  text: string,
  seg: {
    bold?: boolean;
    italic?: boolean;
    sup?: boolean;
    sub?: boolean;
    sans?: boolean;
    colorHex?: string;
  },
  paperMode: ReaderPaperMode,
  bionicReading: BionicReadingConfig | undefined,
  pacerEnabled: boolean,
  wordTracker: ReflowPageWordTracker | undefined,
  searchTracker: ReflowSearchTracker | undefined,
  suppressInlineColor = false,
  wordBlockMeta?: ReflowWordBlockMeta
): React.ReactNode {
  const { bold, italic, sup, sub, sans, colorHex } = seg;
  const adaptedColor =
    !suppressInlineColor && colorHex ? adaptTextbookAccentColor(colorHex, paperMode).text : undefined;
  const styleProps: React.CSSProperties | undefined =
    sans || adaptedColor
      ? {
          ...(sans ? { fontFamily: 'var(--font-sans)' } : undefined),
          ...(adaptedColor ? { color: adaptedColor } : undefined),
        }
      : undefined;

  const wrapScript = (node: React.ReactNode): React.ReactNode => {
    if (sup) {
      return (
        <sup className="text-[0.72em] align-super leading-none font-medium" style={styleProps}>
          {node}
        </sup>
      );
    }
    if (sub) {
      return (
        <sub className="text-[0.72em] align-sub leading-none font-medium" style={styleProps}>
          {node}
        </sub>
      );
    }
    if (styleProps) {
      return <span style={styleProps}>{node}</span>;
    }
    return node;
  };

  const bionicEnabled = Boolean(bionicReading?.enabled);
  if (!bionicEnabled && !pacerEnabled) {
    const highlighted = renderTextWithSearchHighlights(text, searchTracker);
    if (bold && italic) {
      return wrapScript(<strong className="font-bold italic">{highlighted}</strong>);
    }
    if (bold) {
      return wrapScript(<strong className="font-bold">{highlighted}</strong>);
    }
    if (italic) {
      return wrapScript(<em className="italic">{highlighted}</em>);
    }
    return wrapScript(highlighted);
  }

  const tokens = splitTextIntoWordTokens(text);
  const strength = bionicReading?.strength ?? 'balanced';

  return wrapScript(
    tokens.map((tok, idx) => {
      if (tok.isSpace) {
        return <React.Fragment key={idx}>{tok.text}</React.Fragment>;
      }

      let wordIdx: number | undefined;
      if (pacerEnabled && wordTracker) {
        wordIdx = wordTracker.words.length;
        wordTracker.words.push({
          text: tok.text,
          ...(wordBlockMeta?.blockId ? { blockId: wordBlockMeta.blockId } : undefined),
          ...(wordBlockMeta?.blockKind ? { blockKind: wordBlockMeta.blockKind } : undefined),
          ...(wordBlockMeta?.calloutGroupId
            ? { calloutGroupId: wordBlockMeta.calloutGroupId }
            : undefined),
          ...(wordBlockMeta?.visualLabel ? { visualLabel: wordBlockMeta.visualLabel } : undefined),
        });
      }

      let inner: React.ReactNode = renderTextWithSearchHighlights(tok.text, searchTracker);
      if (bionicEnabled && tok.isReadable && !searchTracker?.query) {
        const split = computeBionicSplit(tok.text, strength);
        if (split.isReadable && split.segments.length > 0) {
          inner = (
            <>
              {split.leading}
              {split.segments.map((sPart, segIdx) => (
                <React.Fragment key={segIdx}>
                  {sPart.prefix && (
                    <strong className={bold ? 'font-extrabold' : 'font-bold'}>
                      {sPart.prefix}
                    </strong>
                  )}
                  {sPart.suffix && (
                    <span
                      className={`vade-bionic-suffix ${
                        bold ? 'font-normal' : ''
                      }`}
                    >
                      {sPart.suffix}
                    </span>
                  )}
                  {sPart.sep}
                </React.Fragment>
              ))}
              {split.trailing}
            </>
          );
        }
      } else if (bold) {
        inner = <strong className="font-bold">{inner}</strong>;
      }

      return (
        <span
          key={idx}
          data-reflow-word="true"
          data-pacer-page={pacerEnabled && wordTracker ? wordTracker.pageNumber : undefined}
          data-pacer-word-idx={wordIdx}
          className={`${pacerEnabled ? 'vade-pacer-word cursor-pointer' : ''} ${
            italic ? 'italic' : ''
          }`.trim()}
        >
          {inner}
        </span>
      );
    })
  );
}

export function renderAnnotatedRuns(
  runs: ReflowInlineSpan[] | undefined,
  fallbackText: string,
  pageAnnotations: PdfAnnotation[],
  paperMode: ReaderPaperMode,
  onInspectAnnotation?: (ann: PdfAnnotation) => void,
  bionicReading?: BionicReadingConfig,
  pacerEnabled = false,
  wordTracker?: ReflowPageWordTracker,
  searchTracker?: ReflowSearchTracker,
  blockMeta?: {
    blockYFraction?: number;
    pageHeight?: number;
    suppressInlineColor?: boolean;
    blockId?: string;
    blockKind?: SpeechWordBlockKind;
    calloutGroupId?: string;
    visualLabel?: string;
  }
): React.ReactNode {
  const effectiveRuns: ReflowInlineSpan[] =
    runs && runs.length > 0 ? runs : [{ text: fallbackText }];
  const segments = segmentRunsWithAnnotations(effectiveRuns, pageAnnotations, {
    blockYFraction: blockMeta?.blockYFraction,
    pageHeight: blockMeta?.pageHeight,
  });
  const annotById = new Map(pageAnnotations.map((a) => [a.id, a]));
  const wordBlockMeta: ReflowWordBlockMeta | undefined =
    blockMeta?.blockId || blockMeta?.blockKind || blockMeta?.calloutGroupId || blockMeta?.visualLabel
      ? {
          blockId: blockMeta.blockId,
          blockKind: blockMeta.blockKind,
          calloutGroupId: blockMeta.calloutGroupId,
          visualLabel: blockMeta.visualLabel,
        }
      : undefined;

  return segments.map((seg, idx) => {
    const startWordCount = pacerEnabled && wordTracker ? wordTracker.words.length : 0;
    const content = renderStyledLeaf(
      seg.text,
      seg,
      paperMode,
      bionicReading,
      pacerEnabled,
      wordTracker,
      searchTracker,
      blockMeta?.suppressInlineColor,
      wordBlockMeta
    );
    if (pacerEnabled && wordTracker && wordTracker.words.length > startWordCount) {
      const nextSeg = segments[idx + 1];
      if (
        nextSeg &&
        !seg.sup &&
        !nextSeg.sup &&
        !seg.sub &&
        !nextSeg.sub &&
        !/\s$/.test(seg.text) &&
        !/^\s/.test(nextSeg.text) &&
        /[A-Za-z\u00DF-\u00FF-]$/.test(seg.text) &&
        /^[A-Za-z\u00DF-\u00FF]/.test(nextSeg.text)
      ) {
        wordTracker.words[wordTracker.words.length - 1].joinedWithNext = true;
      }
    }
    if (!seg.annotation) {
      return <React.Fragment key={idx}>{content}</React.Fragment>;
    }
    const fullAnn = annotById.get(seg.annotation.id);
    const isUnderline = seg.annotation.kind === 'underline';
    const markStyle = getInlineAnnotationStyle(
      seg.annotation.kind,
      seg.annotation.color,
      paperMode
    );
    const labelPreview = (seg.annotation.selectedText ?? seg.text).slice(0, 60);

    const handleActivate = (e: React.MouseEvent | React.KeyboardEvent) => {
      const sel = window.getSelection();
      if (sel && !sel.isCollapsed && sel.toString().trim().length >= 2) {
        return;
      }
      e.stopPropagation();
      if (fullAnn && onInspectAnnotation) {
        onInspectAnnotation(fullAnn);
      }
    };

    const commonProps = {
      role: 'button' as const,
      tabIndex: 0,
      'data-testid': 'reflow-annotation-mark',
      'data-annotation-id': seg.annotation.id,
      'data-annotation-kind': seg.annotation.kind,
      'data-annotation-color': seg.annotation.color,
      'aria-label': `Inspect ${seg.annotation.kind}: ${labelPreview}`,
      style: markStyle,
      className:
        'cursor-pointer transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-current',
      onClick: handleActivate,
      onKeyDown: (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleActivate(e);
        }
      },
    };

    if (isUnderline) {
      return (
        <span key={idx} {...commonProps}>
          {content}
          {seg.showNoteIcon && (
            <StickyNote
              data-testid="reflow-annotation-note-icon"
              className="inline-block w-3 h-3 ml-1 -mt-0.5 align-baseline opacity-80"
              aria-hidden="true"
            />
          )}
        </span>
      );
    }

    return (
      <mark key={idx} {...commonProps}>
        {content}
        {seg.showNoteIcon && (
          <StickyNote
            data-testid="reflow-annotation-note-icon"
            className="inline-block w-3 h-3 ml-1 -mt-0.5 align-baseline opacity-80"
            aria-hidden="true"
          />
        )}
      </mark>
    );
  });
}

export function splitRunsAtCharOffset(
  runs: ReflowInlineSpan[] | undefined,
  fallbackText: string,
  splitCharIndex: number
): { leftRuns: ReflowInlineSpan[]; rightRuns: ReflowInlineSpan[]; leftText: string; rightText: string } {
  const source = runs && runs.length > 0 ? runs : [{ text: fallbackText }];
  const leftRuns: ReflowInlineSpan[] = [];
  const rightRuns: ReflowInlineSpan[] = [];
  let cursor = 0;

  for (const r of source) {
    const len = r.text.length;
    if (cursor + len <= splitCharIndex) {
      leftRuns.push(r);
    } else if (cursor >= splitCharIndex) {
      rightRuns.push(r);
    } else {
      const cut = Math.max(0, splitCharIndex - cursor);
      const lPart = r.text.slice(0, cut);
      const rPart = r.text.slice(cut);
      if (lPart) leftRuns.push({ ...r, text: lPart });
      if (rPart) rightRuns.push({ ...r, text: rPart });
    }
    cursor += len;
  }

  // Trim pure leading whitespace on the right side without dropping any non-space word tokens
  while (rightRuns.length > 0 && /^\s+$/.test(rightRuns[0].text)) {
    rightRuns.shift();
  }
  if (rightRuns.length > 0 && /^\s+/.test(rightRuns[0].text)) {
    rightRuns[0] = { ...rightRuns[0], text: rightRuns[0].text.replace(/^\s+/, '') };
  }

  return {
    leftRuns,
    rightRuns,
    leftText: leftRuns.map((r) => r.text).join(''),
    rightText: rightRuns.map((r) => r.text).join(''),
  };
}

export function trimTrailingHyphenFromRuns(
  runs: ReflowInlineSpan[] | undefined,
  fallbackText: string
): { runs: ReflowInlineSpan[]; text: string } {
  const source = (runs && runs.length > 0 ? runs : [{ text: fallbackText }]).map((r) => ({ ...r }));
  for (let i = source.length - 1; i >= 0; i--) {
    const trimmed = source[i].text.replace(/-\s*$/, '');
    if (trimmed !== source[i].text) {
      source[i].text = trimmed;
      break;
    }
    if (source[i].text.trim().length > 0) break;
  }
  return {
    runs: source,
    text: source.map((r) => r.text).join(''),
  };
}

export function countQueryMatchesInText(text: string, query: string): number {
  if (!text || query.length < 2) return 0;
  const lower = text.toLowerCase();
  const needle = query.toLowerCase();
  let count = 0;
  let pos = lower.indexOf(needle);
  while (pos !== -1) {
    count++;
    pos = lower.indexOf(needle, pos + needle.length);
  }
  return count;
}

export function renderFormattedCaptionLabel(label: string): React.ReactNode {
  const m = label.match(
    /^((?:Table|Tab\.?|Figure|Fig\.?|Box|Algorithm|Diagram|Flowchart|Chart|Scheme|ECG|Graph)\s+\d*(?:[.-]\d+)?(?:[a-z])?)([:.\s\-–—]+.*)?$/i
  );
  if (!m) return label;
  return (
    <>
      <strong className="font-semibold">{m[1]}</strong>
      {m[2] ?? ''}
    </>
  );
}
