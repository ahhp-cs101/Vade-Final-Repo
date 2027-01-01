import React from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import type {
  HighlightColor,
  PdfAnnotation,
  ReaderPaperMode,
  TextbookMeta,
} from '../../types/vade';
import type { BionicReadingConfig, PacerChunkSize } from '../../lib/bionicReading';
import type { WordHighlightStyle } from '../../lib/speechPreferences';
import type { PacerCursorStore } from '../../lib/pacerCursorStore';
import type { PageWordSpatialIndex } from '../../lib/pdfWordSelection';
import type { ColumnSnapState } from '../../lib/pdfSmartViewport';
import { findTopicForPage } from '../../lib/topicEngine';
import type { ReaderTool } from './highlightPalette';
import { ReaderAnnotationLayer, type PageViewportMetrics } from './ReaderAnnotationLayer';
import { ReaderCaptureOverlay } from './ReaderCaptureOverlay';
import { ReaderPassageMarker } from './ReaderPassageMarker';
import { ReaderPdfBionicOverlay } from './ReaderPdfBionicOverlay';
import { ReaderPdfWordGlowOverlay } from './ReaderPdfWordGlowOverlay';
import {
  ReaderSelectionOverlay,
  type ReaderSelectionOverlayHandle,
} from './ReaderSelectionOverlay';
import { ReaderSpreadSecondaryPage } from './ReaderSpreadSecondaryPage';

type AnnotationLayerProps = React.ComponentProps<typeof ReaderAnnotationLayer>;
type PassageMarkerProps = React.ComponentProps<typeof ReaderPassageMarker>;
type CaptureOverlayProps = React.ComponentProps<typeof ReaderCaptureOverlay>;
type SpreadSecondaryProps = React.ComponentProps<typeof ReaderSpreadSecondaryPage>;
type SelectionOverlayProps = React.ComponentProps<typeof ReaderSelectionOverlay>;
type BionicOverlayProps = React.ComponentProps<typeof ReaderPdfBionicOverlay>;

export interface ReaderHorizontalSurfaceProps {
  pageFlipContainerRef: React.RefObject<HTMLDivElement | null>;
  pageContainerRef: React.RefObject<HTMLDivElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  textLayerRef: React.RefObject<HTMLDivElement | null>;
  selectionOverlayRef: React.RefObject<ReaderSelectionOverlayHandle | null>;
  liveInkPathRef: AnnotationLayerProps['liveInkPathRef'];
  dragOverlayRef: CaptureOverlayProps['dragOverlayRef'];
  pdfDoc: PDFDocumentProxy | null;
  book: TextbookMeta;
  activeTopicId?: string;
  primaryDisplayPage: number;
  spreadPair: { isSpreadActive: boolean; rightPage: number | null };
  displayPageViewport: PageViewportMetrics | null;
  autoCropMargins: boolean;
  columnSnap: ColumnSnapState;
  lastRenderCacheHit: boolean;
  cachedPagesList: number[];
  nativeAndroid: boolean;
  isSelectionDragging: boolean;
  isActiveAnnotationStroke: boolean;
  isEinkReader: boolean;
  isEinkDark: boolean;
  isEinkLight: boolean;
  nightPaper: boolean;
  paperMode: ReaderPaperMode;
  tool: ReaderTool;
  bionicReading: BionicReadingConfig;
  primaryPageWords: BionicOverlayProps['words'];
  bitmapVersion: number;
  pacerEnabled: boolean;
  pacerCursorStore: PacerCursorStore;
  effectiveWordPacerChunkSize: PacerChunkSize;
  wordHighlightStyle: WordHighlightStyle;
  sentenceTrack: boolean;
  headingMarkerFrac: number | null;
  markerDismissed: boolean;
  activeLinkLanding: PassageMarkerProps['activeLinkLanding'];
  pageNumber: number;
  initialPage: number;
  targetYFraction?: number;
  targetPassageLabel?: string;
  setMarkerDismissed: PassageMarkerProps['setMarkerDismissed'];
  visiblePageAnnots: PdfAnnotation[];
  allAnnotations: PdfAnnotation[];
  pageDocSearchMatches: AnnotationLayerProps['searchMatches'];
  secondaryDocSearchMatches: SpreadSecondaryProps['searchMatches'];
  activeSearchMatchId: string | null;
  pageLinks: AnnotationLayerProps['pageLinks'];
  liveInkStroke: AnnotationLayerProps['liveInkStroke'];
  highlightColor: HighlightColor;
  penStrokeWidth: number;
  containerWidth: number;
  zoom: number;
  activeSelectionPage: number | null;
  selectionClearNonce: number;
  palmRejection: CaptureOverlayProps['palmRejection'];
  dragBox: CaptureOverlayProps['dragBox'];
  getPageSpatialIndex: SelectionOverlayProps['getSpatialIndex'];
  onTextSelectionCheck: () => void;
  onPageSurfacePointerDown: React.PointerEventHandler<HTMLDivElement>;
  onPageSurfacePointerMove: React.PointerEventHandler<HTMLDivElement>;
  onPageSurfacePointerUp: React.PointerEventHandler<HTMLDivElement>;
  onToggleSelectAnnotationById: (id: string) => void;
  onActivatePdfLink: AnnotationLayerProps['onActivatePdfLink'];
  onPrimarySelectionCommit: (
    draft: Parameters<SelectionOverlayProps['onSelectionCommit']>[0]
  ) => void;
  onExternalPageSelectionCommit: SpreadSecondaryProps['onSelectionCommit'];
  onSwipeAnnotationCommit: SelectionOverlayProps['onSwipeAnnotationCommit'];
  onSelectionDraggingChange: (dragging: boolean) => void;
  onOverlayPointerDown: CaptureOverlayProps['handleOverlayPointerDown'];
  onOverlayPointerMove: CaptureOverlayProps['handleOverlayPointerMove'];
  onOverlayPointerUp: CaptureOverlayProps['handleOverlayPointerUp'];
  onFocusSpreadPage: SpreadSecondaryProps['onFocusPage'];
  onSecondaryEmbeddedAnnotsChange: SpreadSecondaryProps['onEmbeddedAnnotsChange'];
  onPacerPageWordsChange: SpreadSecondaryProps['onPacerPageWordsChange'];
  onPacerSelectWord: SpreadSecondaryProps['onPacerSelectWord'];
}

export const ReaderHorizontalSurface: React.FC<ReaderHorizontalSurfaceProps> = ({
  pageFlipContainerRef,
  pageContainerRef,
  canvasRef,
  textLayerRef,
  selectionOverlayRef,
  liveInkPathRef,
  dragOverlayRef,
  pdfDoc,
  book,
  activeTopicId,
  primaryDisplayPage,
  spreadPair,
  displayPageViewport,
  autoCropMargins,
  columnSnap,
  lastRenderCacheHit,
  cachedPagesList,
  nativeAndroid,
  isSelectionDragging,
  isActiveAnnotationStroke,
  isEinkReader,
  isEinkDark,
  isEinkLight,
  nightPaper,
  paperMode,
  tool,
  bionicReading,
  primaryPageWords,
  bitmapVersion,
  pacerEnabled,
  pacerCursorStore,
  effectiveWordPacerChunkSize,
  wordHighlightStyle,
  sentenceTrack,
  headingMarkerFrac,
  markerDismissed,
  activeLinkLanding,
  pageNumber,
  initialPage,
  targetYFraction,
  targetPassageLabel,
  setMarkerDismissed,
  visiblePageAnnots,
  allAnnotations,
  pageDocSearchMatches,
  secondaryDocSearchMatches,
  activeSearchMatchId,
  pageLinks,
  liveInkStroke,
  highlightColor,
  penStrokeWidth,
  containerWidth,
  zoom,
  activeSelectionPage,
  selectionClearNonce,
  palmRejection,
  dragBox,
  getPageSpatialIndex,
  onTextSelectionCheck,
  onPageSurfacePointerDown,
  onPageSurfacePointerMove,
  onPageSurfacePointerUp,
  onToggleSelectAnnotationById,
  onActivatePdfLink,
  onPrimarySelectionCommit,
  onExternalPageSelectionCommit,
  onSwipeAnnotationCommit,
  onSelectionDraggingChange,
  onOverlayPointerDown,
  onOverlayPointerMove,
  onOverlayPointerUp,
  onFocusSpreadPage,
  onSecondaryEmbeddedAnnotsChange,
  onPacerPageWordsChange,
  onPacerSelectWord,
}) => (
  <div
    ref={pageFlipContainerRef}
    className={
      spreadPair.isSpreadActive && spreadPair.rightPage !== null
        ? 'mx-auto flex items-start justify-center gap-3 w-fit'
        : 'w-fit mx-auto'
    }
  >
    <div
      ref={pageContainerRef}
      data-testid="pdf-page-surface"
      data-auto-crop={autoCropMargins ? 'on' : 'off'}
      data-column-snap={columnSnap}
      data-prerender-cache-hit={lastRenderCacheHit ? 'true' : 'false'}
      data-prerender-cached-pages={cachedPagesList.join(',')}
      data-native-custom-selection={nativeAndroid ? 'true' : 'false'}
      onMouseUp={nativeAndroid ? undefined : onTextSelectionCheck}
      onTouchEnd={nativeAndroid ? undefined : onTextSelectionCheck}
      onContextMenu={(e) => {
        if (nativeAndroid || selectionOverlayRef.current?.isActive()) {
          e.preventDefault();
        }
      }}
      onPointerDown={onPageSurfacePointerDown}
      onPointerMove={onPageSurfacePointerMove}
      onPointerUp={onPageSurfacePointerUp}
      onPointerCancel={onPageSurfacePointerUp}
      className={`relative isolate ${
        spreadPair.isSpreadActive && spreadPair.rightPage !== null ? 'shrink-0' : 'mx-auto'
      } rounded-sm ${nativeAndroid ? 'select-none' : 'select-text'} ${
        isSelectionDragging || isActiveAnnotationStroke ? 'touch-none' : ''
      } ${
        isEinkDark
          ? 'box-content bg-black border border-white'
          : isEinkLight
          ? 'box-content bg-white border border-black'
          : nightPaper
          ? 'bg-[#1C1F22] shadow-md'
          : 'bg-white shadow-md'
      }`}
      style={
        displayPageViewport
          ? {
              width: `${displayPageViewport.width}px`,
              height: `${displayPageViewport.height}px`,
            }
          : { minHeight: '72dvh', width: 'min(92vw, 680px)' }
      }
    >
      <canvas
        ref={canvasRef}
        className={`block w-full h-full ${
          isEinkDark
            ? 'vade-pdf-eink-dark-paper'
            : isEinkLight
            ? 'vade-pdf-eink-paper'
            : nightPaper
            ? 'vade-pdf-night-paper'
            : ''
        }`}
      />

      {/* Selectable transparent PDF text layer (disabled DOM user-select on native Android in favor of custom word-snap handles) */}
      <div
        ref={textLayerRef}
        className={`vade-pdf-text-layer ${
          nativeAndroid ? 'vade-pdf-text-layer--native-custom' : ''
        } ${tool !== 'read' ? 'pointer-events-none' : ''}`}
      />

      {/* Bionic Reading Overlay (Darkened Stems + Softened Endings) on Horizontal Flip Primary Page */}
      {displayPageViewport &&
        bionicReading.enabled &&
        primaryPageWords.length > 0 && (
          <ReaderPdfBionicOverlay
            pageViewport={displayPageViewport}
            pdfCanvasRef={canvasRef}
            words={primaryPageWords}
            bionicConfig={bionicReading}
            paperMode={paperMode}
            bitmapRevision={bitmapVersion}
            pacerEnabled={pacerEnabled}
            pacerCursorStore={pacerCursorStore}
            pageNumber={primaryDisplayPage}
            pacerChunkSize={effectiveWordPacerChunkSize}
          />
        )}

      <ReaderPassageMarker
        headingMarkerFrac={headingMarkerFrac}
        markerDismissed={markerDismissed}
        displayPageViewport={displayPageViewport}
        activeLinkLanding={activeLinkLanding}
        pageNumber={pageNumber}
        initialPage={initialPage}
        targetYFraction={targetYFraction}
        targetPassageLabel={targetPassageLabel}
        setMarkerDismissed={setMarkerDismissed}
      />

      {/* Isolated Memoized SVG Highlights, Search Matches, Underlines, Pen Ink, Note Dots & PDF Links */}
      {displayPageViewport && (
        <ReaderAnnotationLayer
          pageViewport={displayPageViewport}
          annotations={visiblePageAnnots}
          searchMatches={pageDocSearchMatches}
          activeSearchMatchId={activeSearchMatchId}
          pageLinks={pageLinks}
          liveInkStroke={liveInkStroke}
          liveInkPathRef={liveInkPathRef}
          highlightColor={highlightColor}
          penStrokeWidth={penStrokeWidth}
          tool={tool}
          isEinkReader={isEinkReader}
          isDarkEink={isEinkDark}
          nightPaper={nightPaper}
          onSelectAnnotation={onToggleSelectAnnotationById}
          onActivatePdfLink={onActivatePdfLink}
        />
      )}

      {/* Word-by-Word Glow Pacer Overlay on Horizontal Page Flip Primary Page */}
      {displayPageViewport &&
        pacerEnabled &&
        primaryPageWords.length > 0 && (
          <ReaderPdfWordGlowOverlay
            pageViewport={displayPageViewport}
            words={primaryPageWords}
            pacerCursorStore={pacerCursorStore}
            pageNumber={primaryDisplayPage}
            enabled={pacerEnabled}
            chunkSize={effectiveWordPacerChunkSize}
            highlightStyle={wordHighlightStyle}
            sentenceTrack={sentenceTrack}
            paperMode={paperMode}
          />
        )}

      {/* 60fps Imperative Direct-DOM Selection Handles + 1-Swipe Highlight/Underline + 1.65x Canvas Loupe */}
      {displayPageViewport && (
        <ReaderSelectionOverlay
          ref={selectionOverlayRef}
          pageViewport={displayPageViewport}
          pageContainerRef={pageContainerRef}
          pdfCanvasRef={canvasRef}
          getSpatialIndex={getPageSpatialIndex}
          highlightColor={highlightColor}
          isEinkReader={isEinkReader}
          isDarkEink={isEinkDark}
          nightPaper={nightPaper}
          onSelectionCommit={onPrimarySelectionCommit}
          onSwipeAnnotationCommit={onSwipeAnnotationCommit}
          onDraggingChange={onSelectionDraggingChange}
        />
      )}

      <ReaderCaptureOverlay
        tool={tool}
        dragOverlayRef={dragOverlayRef}
        handleOverlayPointerDown={onOverlayPointerDown}
        handleOverlayPointerMove={onOverlayPointerMove}
        handleOverlayPointerUp={onOverlayPointerUp}
        palmRejection={palmRejection}
        isActiveAnnotationStroke={isActiveAnnotationStroke}
        dragBox={dragBox}
        isEinkDark={isEinkDark}
        isEinkLight={isEinkLight}
      />
    </div>

    {/* Optional Companion Right-Hand Page in 2-Page Landscape Spread Mode */}
    {pdfDoc && spreadPair.isSpreadActive && spreadPair.rightPage !== null && (
      <ReaderSpreadSecondaryPage
        pdfDoc={pdfDoc}
        bookId={book.id}
        bookTitle={book.title}
        topicTitle={
          findTopicForPage(book.topics, spreadPair.rightPage, activeTopicId)?.title
        }
        pageNumber={spreadPair.rightPage}
        targetWidth={Math.max(260, Math.min(Math.floor((containerWidth - 40) / 2), 680))}
        zoom={zoom}
        annotations={allAnnotations}
        searchMatches={secondaryDocSearchMatches}
        activeSearchMatchId={activeSearchMatchId}
        highlightColor={highlightColor}
        penStrokeWidth={penStrokeWidth}
        tool={tool}
        activeSelectionPage={activeSelectionPage}
        selectionClearNonce={selectionClearNonce}
        isEinkReader={isEinkReader}
        isDarkEink={isEinkDark}
        nightPaper={nightPaper}
        bionicReading={bionicReading}
        pacerEnabled={pacerEnabled}
        pacerChunkSize={effectiveWordPacerChunkSize}
        wordHighlightStyle={wordHighlightStyle}
        sentenceTrack={sentenceTrack}
        pacerCursorStore={pacerCursorStore}
        onSelectAnnotation={onToggleSelectAnnotationById}
        onActivatePdfLink={onActivatePdfLink}
        onFocusPage={onFocusSpreadPage}
        onEmbeddedAnnotsChange={onSecondaryEmbeddedAnnotsChange}
        onPacerPageWordsChange={onPacerPageWordsChange}
        onPacerSelectWord={onPacerSelectWord}
        onSelectionCommit={onExternalPageSelectionCommit}
        onSwipeAnnotationCommit={onSwipeAnnotationCommit}
        onSelectionDraggingChange={onSelectionDraggingChange}
      />
    )}
  </div>
);
