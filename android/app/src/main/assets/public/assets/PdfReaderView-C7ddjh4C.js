const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/ReaderBookmarksDrawer-DSlxd65E.js","assets/rolldown-runtime-CdJHXlWv.js","assets/react-vendor-EPqYEHRJ.js","assets/ui-vendor-CY2dek4P.js","assets/readerBookmarks-C0lBJw07.js","assets/backNavigation-Dy65qZnq.js","assets/focusManagement-CwK6rY44.js","assets/scrollLock-DQ9Cnjho.js","assets/keyboardViewport-CfAlrmqE.js","assets/ReaderCrossLookupDrawer-CBGEqydI.js","assets/crossTextbookLookup-YucU343H.js","assets/clinicalNotebook-ZF-Smmrl.js","assets/topicEngine-DOO-oYna.js","assets/searchIndexEngine-Cub6ymz7.js","assets/bidiText-CWnxhQDj.js","assets/ReaderStudyNoteDrawer-B5zaD24d.js","assets/studyNotesVault-hZbDwfho.js","assets/markdownEngine-V6dI1S59.js","assets/noteMedia-B0nIVLRh.js","assets/NoteStyledCanvas-4Eg_penR.js","assets/vadeStorage-BiyJNgSw.js","assets/displayTheme-DLCqsuDr.js","assets/nativeSafBridge-Cyzr51NX.js","assets/dist-BsfMueFZ.js","assets/pdfReaderEngine-B62OsR3d.js","assets/pdfjs-vendor-CyAl2OoX.js","assets/reflowWorkerClient-ZePPRkBs.js","assets/bionicReading-x2NHrMGH.js","assets/preload-helper-DCCMlpyX.js","assets/bookMetadata-CndXFhVS.js","assets/pdfCoordinateTransform-Bvs0MCFC.js","assets/pdfZoom-DqzX4K-s.js","assets/noteAppearance-B46F5IEj.js","assets/noteMediaCache-pAp2dHWw.js","assets/glidingHighlightOverlay-VURcYQ89.js","assets/chapterDistiller-5NW1UWgj.js","assets/UnifiedMarkdownEditor-Djb7PDEZ.js","assets/studyNoteWorkflow-CyFS3um6.js","assets/markdownTableBuilder-EvEvHkxe.js","assets/TableBuilderPopover-C8mFmck7.js","assets/CalloutPickerPopover-DCxnazJU.js","assets/NoteAppearancePopover-DqMCCPyb.js","assets/ReaderSpeechRuleModal-CUtD4dl2.js","assets/hybridSpeechEngine-B-Yg2XAI.js","assets/speechPreferences-DyIPaLSp.js","assets/TocEditorModal-DGFhaIr1.js","assets/ReaderAnnotationInspector-Cp6-7DBj.js","assets/highlightPalette-CRCLIDvY.js","assets/floatingWindowDrag-K_IqUHqK.js","assets/ReaderReflowView-4jdoawnm.js","assets/ReaderTopicDivider-CsyHplwF.js","assets/annotationGeometry-awbS-uSb.js","assets/clipboard-ZbRLLtnZ.js","assets/ReaderVerticalScrollView-CnGX_1Av.js","assets/pdfEngineAdapter-BWxLnv-h.js","assets/ReaderPdfWordGlowOverlay-HCKacRQ_.js","assets/pacerCursorStore-C2Tb6-X9.js","assets/cardImageCodec-B2cUNiXE.js","assets/ReaderToolsSheet-D8YxUQhm.js","assets/readingRuler-DrGgAGIk.js","assets/pdfAnnotationWriter-B2PlnvQm.js","assets/pdf-lib-vendor-CgfxAwsg.js"])))=>i.map(i=>d[i]);
import { r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { i as require_react, t as require_jsx_runtime } from "./react-vendor-EPqYEHRJ.js";
import { An as ArrowLeftRight, At as GripHorizontal, B as Plus, Bt as FilePlus2, Ct as Highlighter, Gt as Eraser, I as RotateCcw, K as PenTool, N as ScanLine, R as Redo2, S as Square, T as SkipForward, Ut as EyeOff, Vt as FileDown, Yt as Crop, Z as NotebookPen, Zt as Copy, _n as Bookmark, _t as Library, bn as BookOpen, c as Undo2, ct as List, dn as ChevronRight, et as Minus, f as Trash2, fn as ChevronLeft, k as Search, kn as ArrowLeft, kt as Hand, l as Underline, lt as ListTree, mn as Check, o as Volume2, on as CircleCheck, pn as ChevronDown, r as X, rn as Circle, rt as MessageSquarePlus, tt as Minimize2, w as SlidersHorizontal, wn as AudioLines, x as StickyNote, yt as Layers } from "./ui-vendor-CY2dek4P.js";
import { f as mapHardwareKeyToPageAction, i as getDefaultReaderPaperMode, l as isStrictEinkActiveInDom } from "./displayTheme-DLCqsuDr.js";
import { A as pdfTopYToFraction, N as pushJumpHistory, P as resolveNamedAction, S as openPdfDocumentFromSafUri, c as extractPdfPageReflowContent, f as persistPassivePageIndex, h as renderPdfPageRegionDataUrl, j as popJumpHistory, m as readPageInternalLinks, p as readEmbeddedPdfAnnotations, u as findHeadingYFraction, x as openPdfDocumentFromBlob } from "./pdfReaderEngine-B62OsR3d.js";
import { F as getIndexedPagesForBook, R as getPdfBlob, Y as saveCardImageBlob, et as savePageTextEntries, nt as savePdfBlob } from "./vadeStorage-BiyJNgSw.js";
import { A as writePdfBytesInPlaceToNativeSaf, C as setNativePdfReaderActive, T as setReaderOrientation, _ as readFullPdfBytesFromNativeSaf, s as isNativeAndroid, w as setNativeSystemBarsVisible } from "./nativeSafBridge-Cyzr51NX.js";
import { t as copyTextWithFallback } from "./clipboard-ZbRLLtnZ.js";
import { c as findTopicForPage, d as hasTopicReadingActivity, o as computeBookProgress, s as computeTopicProgress } from "./topicEngine-DOO-oYna.js";
import { c as computeSmartDoubleTapZoom, d as buildTopicBreakIndex, l as evaluatePageSwipe, n as buildPageWordSpatialIndex, o as hitTestWordAtPdfPoint, t as ReaderTopicDivider, u as evaluateReaderTapZone } from "./ReaderTopicDivider-CsyHplwF.js";
import { t as useBackHandler } from "./backNavigation-Dy65qZnq.js";
import { a as computeSafeCanvasDpr, i as computePinchZoom, n as clampPdfZoom, o as formatZoomPercent, r as computeFocalScrollPosition, s as stepPdfZoom } from "./pdfZoom-DqzX4K-s.js";
import { a as extractCanonicalPositionedTextItems, l as rawPdfTextItemToCanonicalBox } from "./pdfCoordinateTransform-Bvs0MCFC.js";
import { a as shouldAcceptAnnotationPointer, i as normalizeHighlightRects, o as simplifyInkStroke, t as computeInkStrokeBounds } from "./annotationGeometry-awbS-uSb.js";
import { i as imageUrlToWebpDraft, n as canvasToWebpBlob } from "./cardImageCodec-B2cUNiXE.js";
import { l as removeBookmark, n as addOrUpdateBookmark, o as findBookmarkForPage, r as applyBookmarksToBook } from "./readerBookmarks-C0lBJw07.js";
import { A as withTimeout, D as isOnDeviceOcrAvailable, O as runScannedPageOcr, r as terminateReflowWorker, x as extractReflowPageWordTokens } from "./reflowWorkerClient-ZePPRkBs.js";
import { a as normalizeArabicPresentationForms } from "./bidiText-CWnxhQDj.js";
import { a as matchesPageTextQuery, c as normalizeSearchQuery, d as sharedPageTextLruCache, i as detectReferenceOrIndexPage, t as buildCleanIndexedPageTextFromSpans } from "./searchIndexEngine-Cub6ymz7.js";
import { a as sharedPdfDocumentPool, i as triggerNativePdfPrerender, n as getPdfEnginePreference, r as renderNativePdfPageToCanvas } from "./pdfEngineAdapter-BWxLnv-h.js";
import { n as PEN_WIDTH_OPTIONS, t as HIGHLIGHT_STYLES } from "./highlightPalette-CRCLIDvY.js";
import { i as ReaderAnnotationLayer, n as ReaderPdfBionicOverlay, r as ReaderSelectionOverlay, t as ReaderPdfWordGlowOverlay } from "./ReaderPdfWordGlowOverlay-HCKacRQ_.js";
import { t as UnifiedMarkdownEditor } from "./UnifiedMarkdownEditor-Djb7PDEZ.js";
import { n as useKeyboardViewport, t as PROSE_IME_PROPS } from "./keyboardViewport-CfAlrmqE.js";
import { n as useFloatingWindowDrag, t as computeAnchoredFloatingPosition } from "./floatingWindowDrag-K_IqUHqK.js";
import { n as ReaderFocusRuler, t as ReaderWordPacerDock } from "./ReaderWordPacerDock-Dsh1KLoI.js";
import { d as formatNoteMediaMarkdown } from "./noteMedia-B0nIVLRh.js";
import { i as loadOrGetNoteMediaUrl } from "./noteMediaCache-pAp2dHWw.js";
import { a as createVaultEntityId, f as formatTextbookCitationMarkdown, h as mergeTagsWithInlineContent } from "./studyNotesVault-hZbDwfho.js";
import { t as distillChapterToStudyNote } from "./chapterDistiller-5NW1UWgj.js";
import { t as useDialogFocus } from "./focusManagement-CwK6rY44.js";
import { n as useScrollLock } from "./scrollLock-DQ9Cnjho.js";
import { i as getTocAncestorIds, n as computeInitialExpandedParentIds, r as computeVisibleTocRows, t as buildTocTreeIndex } from "./tocTree-DmCi9Z9l.js";
import { t as __vitePreload } from "./preload-helper-DCCMlpyX.js";
import { l as saveReadingRulerConfig, s as loadReadingRulerConfig, t as DEFAULT_READING_RULER_CONFIG } from "./readingRuler-DrGgAGIk.js";
import { _ as resolveReadableWordRange, a as computePacerChunkDwellMs, b as saveWordPacerConfig, c as findLastReadableChunkStartIndex, d as findNextSentenceStartWordIndex, g as loadWordPacerConfig, h as loadBionicConfig, l as findLastSentenceStartWordIndex, r as clampPacerWpm, s as findFirstReadableWordIndex, u as findNextReadableWordIndex, y as saveBionicConfig } from "./bionicReading-x2NHrMGH.js";
import { t as createPacerCursorStore } from "./pacerCursorStore-C2Tb6-X9.js";
import { d as clampSpeechRate, g as saveSpeechPreferences, p as loadSpeechPreferences } from "./speechPreferences-DyIPaLSp.js";
import { a as startHybridSpeechSession, f as buildPageSpeechChunks, i as speakClinicalPassage, o as stopAllActiveVadeSpeech, r as openAndroidTtsSettings } from "./hybridSpeechEngine-B-Yg2XAI.js";
// src/lib/pdfTextExtract.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
function rectsOverlap(a, b, pad = 2) {
	const bx1 = Math.min(b.x1, b.x2) - pad;
	const bx2 = Math.max(b.x1, b.x2) + pad;
	const by1 = Math.min(b.y1, b.y2) - pad;
	const by2 = Math.max(b.y1, b.y2) + pad;
	const overlapX = Math.min(a.x2, bx2) - Math.max(a.x1, bx1);
	const overlapY = Math.min(a.y2, by2) - Math.max(a.y1, by1);
	if (overlapX <= 0 || overlapY <= 0) return false;
	const itemW = Math.max(1, a.x2 - a.x1);
	return overlapY / Math.max(1, a.y2 - a.y1) >= .3 && overlapX / itemW >= .15;
}
/**
* Extracts readable passage text from positioned PDF text items intersecting
* one or more highlight rectangles, ordered top-to-bottom then left-to-right.
*/
function extractTextForPdfRects(items, rects) {
	if (!items.length || !rects.length) return "";
	const matched = [];
	for (const item of items) {
		if (!item.str || !item.str.trim()) continue;
		if (rects.some((rc) => rectsOverlap(item, rc))) matched.push(item);
	}
	if (matched.length === 0) return "";
	matched.sort((a, b) => {
		const aMidY = (a.y1 + a.y2) / 2;
		const bMidY = (b.y1 + b.y2) / 2;
		const lineTol = Math.max(4, Math.min(a.y2 - a.y1, b.y2 - b.y1) * .55);
		if (Math.abs(aMidY - bMidY) > lineTol) return bMidY - aMidY;
		return a.x1 - b.x1;
	});
	let out = "";
	let prev = null;
	for (const cur of matched) {
		const piece = cur.str.replace(/\s+/g, " ");
		if (!prev) out = piece.trimStart();
		else if (Math.abs((cur.y1 + cur.y2) / 2 - (prev.y1 + prev.y2) / 2) <= Math.max(4, (prev.y2 - prev.y1) * .6)) {
			const needsSpace = cur.x1 - prev.x2 > 1.5 && !out.endsWith(" ") && !piece.startsWith(" ");
			out += (needsSpace ? " " : "") + piece;
		} else if (out.endsWith("-")) out = out.slice(0, -1) + piece.trimStart();
		else out += " " + piece.trimStart();
		prev = cur;
	}
	return out.replace(/\s+/g, " ").trim();
}
// src/lib/annotationHistory.ts
var EMPTY_ANNOTATION_HISTORY = {
	undo: [],
	redo: []
};
function pushAnnotationAction(history, action, maxEntries = 50) {
	const cap = Math.max(1, maxEntries);
	const nextUndo = [...history.undo, action];
	return {
		undo: nextUndo.length > cap ? nextUndo.slice(nextUndo.length - cap) : nextUndo,
		redo: []
	};
}
function popUndoAnnotationAction(history, maxEntries = 50) {
	if (history.undo.length === 0) return {
		action: null,
		next: history
	};
	const cap = Math.max(1, maxEntries);
	const action = history.undo[history.undo.length - 1];
	const nextRedo = [...history.redo, action];
	return {
		action,
		next: {
			undo: history.undo.slice(0, -1),
			redo: nextRedo.length > cap ? nextRedo.slice(nextRedo.length - cap) : nextRedo
		}
	};
}
function popRedoAnnotationAction(history, maxEntries = 50) {
	if (history.redo.length === 0) return {
		action: null,
		next: history
	};
	const cap = Math.max(1, maxEntries);
	const action = history.redo[history.redo.length - 1];
	const nextUndo = [...history.undo, action];
	return {
		action,
		next: {
			undo: nextUndo.length > cap ? nextUndo.slice(nextUndo.length - cap) : nextUndo,
			redo: history.redo.slice(0, -1)
		}
	};
}
function getKindNoun(ann) {
	switch (ann.kind) {
		case "underline": return "underline";
		case "ink": return "pen stroke";
		case "note": return "note";
		default: return ann.noteText ? "highlight & note" : "highlight";
	}
}
function describeAnnotationHistoryStep(action, direction) {
	if (action.type === "add") {
		const noun = getKindNoun(action.ann);
		return direction === "undo" ? `Undid ${noun}` : `Restored ${noun}`;
	}
	if (action.type === "add-batch") {
		const first = action.anns[0];
		const noun = first ? `cross-page ${getKindNoun(first)}` : "cross-page annotation";
		return direction === "undo" ? `Undid ${noun}` : `Restored ${noun}`;
	}
	if (action.type === "delete") {
		const noun = getKindNoun(action.ann);
		return direction === "undo" ? `Restored removed ${noun}` : `Removed ${noun}`;
	}
	const colorChanged = action.before.color !== action.after.color;
	const noteChanged = (action.before.noteText ?? "") !== (action.after.noteText ?? "");
	if (colorChanged && !noteChanged) return direction === "undo" ? "Undid color change" : "Redid color change";
	if (noteChanged) return direction === "undo" ? "Undid note edit" : "Redid note edit";
	return direction === "undo" ? "Undid annotation change" : "Redid annotation change";
}
// src/lib/imageOcclusion.ts
var MIN_MASK_FRACTION = .025;
/**
* Converts a drag rectangle in container pixel coordinates into a clamped normalized
* 0..1 ImageOcclusionMask. Returns null if the drag is too tiny to be intentional.
*/
function normalizeOcclusionRect(x1, y1, x2, y2, containerWidth, containerHeight, id) {
	if (containerWidth <= 0 || containerHeight <= 0) return null;
	const left = Math.max(0, Math.min(x1, x2));
	const right = Math.min(containerWidth, Math.max(x1, x2));
	const top = Math.max(0, Math.min(y1, y2));
	const bottom = Math.min(containerHeight, Math.max(y1, y2));
	const normX = left / containerWidth;
	const normY = top / containerHeight;
	const normW = (right - left) / containerWidth;
	const normH = (bottom - top) / containerHeight;
	if (normW < MIN_MASK_FRACTION || normH < MIN_MASK_FRACTION) return null;
	return {
		id: id ?? `occ_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
		x: Number(normX.toFixed(4)),
		y: Number(normY.toFixed(4)),
		width: Number(normW.toFixed(4)),
		height: Number(normH.toFixed(4))
	};
}
/**
* Builds one or more StudyCard drafts from a cropped diagram + occlusion masks:
* - `all_in_one`: 1 interactive card containing all masks (tap individual boxes or Show Answer).
* - `one_per_mask`: Anki-style Image Occlusion generating 1 card per mask with that mask highlighted as target.
*/
function buildOcclusionStudyCards(params) {
	const { baseDraft, masks, mode } = params;
	if (masks.length === 0) return [{
		...baseDraft,
		occlusionMasks: void 0,
		activeOcclusionMaskId: void 0
	}];
	if (mode === "all_in_one" || masks.length === 1) {
		const cleanedFront = baseDraft.front.trim();
		const cleanedBack = baseDraft.back.trim() || `Tap the ${masks.length} occluded label${masks.length === 1 ? "" : "s"} on the diagram to verify your recall.`;
		return [{
			...baseDraft,
			front: cleanedFront,
			back: cleanedBack,
			occlusionMasks: masks.map((m) => ({ ...m })),
			activeOcclusionMaskId: masks.length === 1 ? masks[0].id : void 0
		}];
	}
	return masks.map((mask, index) => {
		const labelHint = mask.label?.trim();
		const maskNumber = index + 1;
		const front = `${baseDraft.front.trim()} [Mask #${maskNumber} of ${masks.length}]`;
		const back = labelHint ? `Mask #${maskNumber}: ${labelHint}${baseDraft.back.trim() ? `\n\n${baseDraft.back.trim()}` : ""}` : baseDraft.back.trim() || `Reveal Mask #${maskNumber} on the clinical diagram.`;
		return {
			...baseDraft,
			front,
			back,
			occlusionMasks: masks.map((m) => ({ ...m })),
			activeOcclusionMaskId: mask.id
		};
	});
}
// src/lib/pdfSmartViewport.ts
/**
* Fast, deterministic bounding-box margin detector over raw RGBA pixel data
* from a rendered PDF canvas. Automatically trims wide textbook margins
* (e.g. Miller, Morgan & Mikhail, Marino) while preserving breathing padding.
*/
function detectContentBoundsFromRgba(rgba, width, height, options) {
	const defaultCrop = {
		left: 0,
		right: 0,
		top: 0,
		bottom: 0,
		effectiveWidthRatio: 1
	};
	if (width <= 8 || height <= 8 || rgba.length < width * height * 4) return defaultCrop;
	const lumThreshold = options?.luminanceThreshold ?? 242;
	const padFrac = options?.paddingFraction ?? .025;
	const maxTrim = options?.maxTrimFraction ?? .28;
	const stepX = Math.max(1, Math.floor(width / 180));
	const stepY = Math.max(1, Math.floor(height / 240));
	let minX = width;
	let maxX = -1;
	let minY = height;
	let maxY = -1;
	for (let y = 0; y < height; y += stepY) {
		const rowOffset = y * width * 4;
		for (let x = 0; x < width; x += stepX) {
			const idx = rowOffset + x * 4;
			if (rgba[idx + 3] < 16) continue;
			if ((rgba[idx] * 299 + rgba[idx + 1] * 587 + rgba[idx + 2] * 114) / 1e3 < lumThreshold) {
				if (x < minX) minX = x;
				if (x > maxX) maxX = x;
				if (y < minY) minY = y;
				if (y > maxY) maxY = y;
			}
		}
	}
	if (maxX <= minX || maxY <= minY) return defaultCrop;
	const left = Math.max(0, Math.min(maxTrim, minX / width - padFrac));
	const right = Math.max(0, Math.min(maxTrim, 1 - maxX / width - padFrac));
	const top = Math.max(0, Math.min(maxTrim, minY / height - padFrac));
	const bottom = Math.max(0, Math.min(maxTrim, 1 - maxY / height - padFrac));
	const effectiveWidthRatio = Math.max(.44, 1 - left - right);
	return {
		left: Number(left.toFixed(4)),
		right: Number(right.toFixed(4)),
		top: Number(top.toFixed(4)),
		bottom: Number(bottom.toFixed(4)),
		effectiveWidthRatio: Number(effectiveWidthRatio.toFixed(4))
	};
}
/**
* Computes smart 2-column zoom target for multi-column medical reference PDFs.
* Double-tapping the left or right column zooms cleanly to fit that column to screen width;
* tapping the same column again returns to full-page width.
*/
function computeColumnSnapTarget(params) {
	const { tapXRatio, currentlySnapped, autoCropWidthRatio = 1, maxZoom = 3 } = params;
	const desiredColumn = tapXRatio < .5 ? "left" : "right";
	if (currentlySnapped === desiredColumn) return {
		column: "full",
		targetZoom: 1,
		scrollLeftFraction: 0
	};
	const rawZoom = 1.88 * Math.min(1, Math.max(.65, autoCropWidthRatio));
	return {
		column: desiredColumn,
		targetZoom: Math.min(maxZoom, Math.max(1.45, Number(rawZoom.toFixed(2)))),
		scrollLeftFraction: desiredColumn === "left" ? 0 : 1
	};
}
/**
* Computes shortest Euclidean distance from point P to line segment AB.
*/
function pointToSegmentDistance(px, py, ax, ay, bx, by) {
	const dx = bx - ax;
	const dy = by - ay;
	const lenSq = dx * dx + dy * dy;
	if (lenSq <= 1e-9) return Math.hypot(px - ax, py - ay);
	const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
	const projX = ax + t * dx;
	const projY = ay + t * dy;
	return Math.hypot(px - projX, py - projY);
}
/**
* Single-stroke hit-tester for the Freehand Pen Eraser tool.
* Returns the ID of the topmost Vade `ink` annotation on `pageNumber` whose
* stroke passes within `tolerancePts` PDF user-space points of `point`.
*/
function findHitInkStrokeAnnotation(annotations, pageNumber, point, tolerancePts = 14) {
	for (let i = annotations.length - 1; i >= 0; i--) {
		const ann = annotations[i];
		if (ann.kind !== "ink" || ann.source !== "vade" || ann.pageNumber !== pageNumber) continue;
		const strokes = ann.strokes ?? [];
		const hitRadius = Math.max(tolerancePts, (ann.strokeWidth ?? 2) * 3.5);
		for (const stroke of strokes) {
			if (stroke.length === 1) {
				if (Math.hypot(point.x - stroke[0].x, point.y - stroke[0].y) <= hitRadius) return ann.id;
				continue;
			}
			for (let j = 1; j < stroke.length; j++) if (pointToSegmentDistance(point.x, point.y, stroke[j - 1].x, stroke[j - 1].y, stroke[j].x, stroke[j].y) <= hitRadius) return ann.id;
		}
	}
	return null;
}
/**
* Straight-line highlighter helper: snaps a free drag box to a crisp horizontal
* single-line band centered on the starting Y coordinate (with configurable height).
*/
function buildStraightLineHighlightBox(params) {
	const height = Math.max(10, params.lineHeightPx ?? 16);
	const x = Math.min(params.startX, params.currentX);
	const width = Math.abs(params.currentX - params.startX);
	return {
		x,
		y: params.startY - height / 2,
		width,
		height
	};
}
/**
* Returns true when the viewport is wide enough (tablet/desktop landscape) to display
* two textbook pages side by side cleanly without cramped typography.
*/
function canUseTwoPageSpread(viewportWidth, viewportHeight) {
	if (!Number.isFinite(viewportWidth) || viewportWidth < 900) return false;
	if (typeof viewportHeight === "number" && Number.isFinite(viewportHeight) && viewportHeight > 0) return viewportWidth >= viewportHeight;
	return true;
}
/**
* Computes the visible [leftPage, rightPage] pair for the active page.
* Keeps page 1 as cover/opening left page and pairs subsequent pages cleanly
* so jumping directly to any page always keeps that page visible on screen.
*/
function computeSpreadPages(currentPage, totalPages, spreadActive) {
	const safeTotal = Math.max(1, Math.floor(totalPages));
	const clamped = Math.max(1, Math.min(safeTotal, Math.floor(currentPage)));
	if (!spreadActive || safeTotal < 2) return {
		leftPage: clamped,
		rightPage: null,
		isSpreadActive: false
	};
	const leftPage = clamped % 2 === 1 ? clamped : Math.max(1, clamped - 1);
	return {
		leftPage,
		rightPage: leftPage + 1 <= safeTotal ? leftPage + 1 : null,
		isSpreadActive: true
	};
}
/**
* Steps forward or backward by 2 pages in 2-Page Spread mode (or 1 page in single-page mode).
*/
function stepSpreadPage(currentPage, direction, totalPages, spreadActive) {
	const safeTotal = Math.max(1, Math.floor(totalPages));
	const clamped = Math.max(1, Math.min(safeTotal, Math.floor(currentPage)));
	if (!spreadActive || safeTotal < 2) return Math.max(1, Math.min(safeTotal, clamped + direction));
	const nextLeft = computeSpreadPages(clamped, safeTotal, true).leftPage + direction * 2;
	if (nextLeft < 1) return 1;
	if (nextLeft > safeTotal) return safeTotal % 2 === 1 ? safeTotal : Math.max(1, safeTotal - 1);
	return nextLeft;
}
/**
* Formats the folio label for either single-page or 2-page spread display.
*/
function formatSpreadPageLabel(pair, totalPages) {
	if (pair.isSpreadActive && pair.rightPage !== null) return `pp. ${pair.leftPage}–${pair.rightPage} / ${totalPages}`;
	return `p. ${pair.leftPage} / ${totalPages}`;
}
/**
* Partitions page-keyed items (such as in-document search matches) accurately between
* the primary left canvas and optional companion right canvas in 2-Page Spread mode.
*/
function partitionSpreadMatches(items, pair) {
	const primary = [];
	const secondary = [];
	for (const item of items) if (item.pageNumber === pair.leftPage) primary.push(item);
	else if (pair.isSpreadActive && pair.rightPage !== null && item.pageNumber === pair.rightPage) secondary.push(item);
	return {
		primary,
		secondary
	};
}
// src/lib/pagePrerenderCache.ts
/**
* Bounded LRU + adjacent-window pre-render cache for PDF pages.
* Keeps strictly `[currentPage - radius .. currentPage + radius]` AND at most `maxEntries`
* cached entries in memory for a given `(bookId, zoom, containerWidth)` render key, invoking
* `onEvict` on discarded entries so offscreen canvases release GPU backing stores (`width = 0;
* height = 0`) immediately on 1,000+ page textbooks in Android WebView.
*/
var PagePrerenderCache = class {
	constructor(options) {
		this.currentRenderKey = null;
		this.entries = /* @__PURE__ */ new Map();
		this.radius = Math.max(1, options?.radius ?? 1);
		this.maxEntries = Math.max(1, options?.maxEntries ?? this.radius * 2 + 1);
		this.onEvict = options?.onEvict;
	}
	getRenderKey() {
		return this.currentRenderKey;
	}
	/**
	* Invalidates all cached bitmaps whenever the book, zoom level, or target width changes.
	*/
	ensureRenderKey(renderKey) {
		if (this.currentRenderKey !== renderKey) {
			this.clear();
			this.currentRenderKey = renderKey;
		}
	}
	get(renderKey, pageNumber) {
		if (this.currentRenderKey !== renderKey) return void 0;
		const entry = this.entries.get(pageNumber);
		if (entry !== void 0) {
			this.entries.delete(pageNumber);
			this.entries.set(pageNumber, entry);
		}
		return entry;
	}
	has(renderKey, pageNumber) {
		return this.currentRenderKey === renderKey && this.entries.has(pageNumber);
	}
	set(renderKey, pageNumber, value, anchorPage) {
		this.ensureRenderKey(renderKey);
		const existing = this.entries.get(pageNumber);
		if (existing !== void 0) {
			this.entries.delete(pageNumber);
			if (existing !== value) this.onEvict?.(existing);
		}
		this.entries.set(pageNumber, value);
		this.pruneAround(anchorPage);
		this.enforceMaxEntries(anchorPage);
	}
	/**
	* Evicts any pages outside `[anchorPage - radius, anchorPage + radius]`.
	*/
	pruneAround(anchorPage) {
		const evicted = [];
		for (const [page, entry] of Array.from(this.entries.entries())) if (Math.abs(page - anchorPage) > this.radius) {
			this.entries.delete(page);
			this.onEvict?.(entry);
			evicted.push(page);
		}
		return evicted;
	}
	/**
	* Strictly enforces `maxEntries` using LRU order, never evicting `anchorPage` if avoidable.
	*/
	enforceMaxEntries(anchorPage) {
		if (this.entries.size <= this.maxEntries) return;
		for (const [page, entry] of Array.from(this.entries.entries())) {
			if (this.entries.size <= this.maxEntries) break;
			if (page === anchorPage && this.entries.size > 1) continue;
			this.entries.delete(page);
			this.onEvict?.(entry);
		}
	}
	/**
	* Returns adjacent page numbers (forward first, then backward) that are not yet cached.
	*/
	getAdjacentTargetsToPrerender(renderKey, currentPage, totalPages) {
		if (this.currentRenderKey !== renderKey) return [];
		const targets = [];
		for (let offset = 1; offset <= this.radius; offset++) {
			const next = currentPage + offset;
			if (next <= totalPages && !this.entries.has(next)) targets.push(next);
			const prev = currentPage - offset;
			if (prev >= 1 && !this.entries.has(prev)) targets.push(prev);
		}
		return targets;
	}
	getCachedPages(renderKey) {
		if (this.currentRenderKey !== renderKey) return [];
		return Array.from(this.entries.keys()).sort((a, b) => a - b);
	}
	size() {
		return this.entries.size;
	}
	clear() {
		for (const entry of this.entries.values()) this.onEvict?.(entry);
		this.entries.clear();
	}
};
// src/lib/inDocSearch.ts
var ARABIC_DIACRITIC_RE = /[\u064B-\u065F\u0670\u0640]/;
function normalizeCharForInDocSearch(ch) {
	if (ch === "ﬀ") return "ff";
	if (ch === "ﬁ") return "fi";
	if (ch === "ﬂ") return "fl";
	if (ch === "ﬃ") return "ffi";
	if (ch === "ﬄ") return "ffl";
	if (ch === "ﬅ" || ch === "ﬆ") return "st";
	if (ARABIC_DIACRITIC_RE.test(ch)) return "";
	const form = normalizeArabicPresentationForms(ch);
	if (form === "آ" || form === "أ" || form === "إ" || form === "ٱ") return "ا";
	if (form === "ى") return "ي";
	if (form === "ة") return "ه";
	return form.toLowerCase();
}
function buildNormalizedSearchString(raw) {
	let text = "";
	const origStart = [];
	const origEnd = [];
	for (let i = 0; i < raw.length; i++) {
		const norm = normalizeCharForInDocSearch(raw[i]);
		for (let j = 0; j < norm.length; j++) {
			text += norm[j];
			origStart.push(i);
			origEnd.push(i + 1);
		}
	}
	return {
		text,
		origStart,
		origEnd
	};
}
/**
* Finds all case-insensitive (and ligature / Arabic-variant tolerant) occurrences of `query`
* inside a page's PDF text spans and returns exact PDF user-space highlight bounding rectangles.
*/
function findMatchesInPageTextItems(spans, query, pageNumber) {
	const needle = buildNormalizedSearchString(query.trim()).text;
	if (needle.length < 2 || spans.length === 0) return [];
	const segments = [];
	let fullText = "";
	for (const span of spans) {
		if (!span.str) continue;
		if (fullText.length > 0 && !/\s$/.test(fullText) && !/^\s/.test(span.str)) fullText += " ";
		const startChar = fullText.length;
		fullText += span.str;
		const endChar = fullText.length;
		segments.push({
			span,
			startChar,
			endChar
		});
	}
	const normalized = buildNormalizedSearchString(fullText);
	const normFull = normalized.text;
	const matches = [];
	let cursor = 0;
	let matchIndexInPage = 0;
	while (cursor < normFull.length) {
		const foundAt = normFull.indexOf(needle, cursor);
		if (foundAt < 0) break;
		const foundEnd = foundAt + needle.length;
		const origFoundAt = normalized.origStart[foundAt] ?? foundAt;
		const origFoundEnd = normalized.origEnd[foundEnd - 1] ?? Math.min(fullText.length, origFoundAt + needle.length);
		const rects = [];
		for (const seg of segments) {
			if (seg.endChar <= origFoundAt || seg.startChar >= origFoundEnd) continue;
			const segLen = Math.max(1, seg.endChar - seg.startChar);
			const overlapStart = Math.max(origFoundAt, seg.startChar) - seg.startChar;
			const overlapEnd = Math.min(origFoundEnd, seg.endChar) - seg.startChar;
			const fracStart = overlapStart / segLen;
			const fracEnd = overlapEnd / segLen;
			const x1 = seg.span.x + seg.span.width * fracStart;
			const x2 = Math.max(x1 + 2, seg.span.x + seg.span.width * fracEnd);
			const h = Math.max(8, seg.span.height);
			const y1 = seg.span.y - h * .18;
			const y2 = seg.span.y + h * 1.02;
			rects.push({
				x1,
				y1,
				x2,
				y2
			});
		}
		if (rects.length > 0) {
			const ctxStart = Math.max(0, origFoundAt - 32);
			const ctxEnd = Math.min(fullText.length, origFoundEnd + 42);
			const excerpt = fullText.slice(ctxStart, ctxEnd).replace(/\s+/g, " ").trim();
			matches.push({
				id: `m-${pageNumber}-${matchIndexInPage}`,
				pageNumber,
				matchIndexInPage,
				excerpt,
				rects
			});
			matchIndexInPage++;
		}
		cursor = foundEnd;
	}
	return matches;
}
// src/lib/pageFlipPerf.ts
function isPageFlipDebugEnabled() {
	if (typeof window === "undefined") return false;
	if (window.__VADE_PAGE_FLIP_DEBUG__ === true) return true;
	if (window.__VADE_PAGE_FLIP_DEBUG__ === false) return false;
	try {
		if (localStorage.getItem("vade_page_flip_debug") === "1") return true;
	} catch {}
	return false;
}
function nowPerfMs() {
	return typeof performance !== "undefined" && typeof performance.now === "function" ? performance.now() : Date.now();
}
function logPageFlipTiming(metrics) {
	if (typeof window !== "undefined") window.__VADE_LAST_PAGE_FLIP_METRICS__ = metrics;
	if (!isPageFlipDebugEnabled()) return;
	const r = (n) => Number(n.toFixed(1));
	console.log(`[Vade PageFlip] p.${metrics.pageNumber} (${metrics.cacheHit ? "CACHE" : metrics.rapidFlip ? "PREVIEW" : "FULL"} @${r(metrics.dpr)}x) reactCommitMs=${r(metrics.reactCommitMs)} pdfGetPageMs=${r(metrics.pdfGetPageMs)} canvasRenderMs=${r(metrics.canvasRenderMs)} textLayerMs=${r(metrics.textLayerMs)} activeCacheCount=${metrics.activeCacheCount}`);
}
// src/hooks/usePdfDocumentLifecycle.ts
var RAPID_FLIP_WINDOW_MS = 380;
var NON_VISUAL_SETTLE_DELAY_MS = 280;
var PRERENDER_IDLE_DELAY_MS = 420;
function usePdfDocumentLifecycle({ book, initialPage, pageNumber, setPageNumber, pageNumberRef, pageFlipRequestedAtRef, effectiveTwoPageSpread, zoom, containerWidth, currentTopic, autoCropMargins, columnSnap, targetYFraction, isEinkReader, reflowMode, scrollMode, canvasRef, textLayerRef, scrollContainerRef, pageTextItemsRef, pendingScrollRestoreRef, lastScrollTopRef, ignoreScrollHideUntilRef, lastAutoScrolledKeyRef, activeLinkLandingRef, setActiveLinkLanding, eagerTextHydration = false, onPassivePageIndexed }) {
	const sourceKey = `${book.nativeSafUri ?? "idb"}|${book.fileSizeBytes}`;
	const [pdfDoc, setPdfDoc] = (0, import_react.useState)(() => {
		const warm = sharedPdfDocumentPool.getEntry(book.id);
		return warm && warm.sourceKey === sourceKey ? warm.pdfDoc : null;
	});
	const [loadError, setLoadError] = (0, import_react.useState)(null);
	const [pageViewport, setPageViewport] = (0, import_react.useState)(null);
	const [embeddedPageAnnots, setEmbeddedPageAnnots] = (0, import_react.useState)([]);
	const [pageLinks, setPageLinks] = (0, import_react.useState)([]);
	const [headingMarkerFrac, setHeadingMarkerFrac] = (0, import_react.useState)(null);
	const [marginCrop, setMarginCrop] = (0, import_react.useState)(null);
	const totalPages = pdfDoc?.numPages ?? book.totalPages;
	const spreadPair = (0, import_react.useMemo)(() => computeSpreadPages(pageNumber, totalPages, effectiveTwoPageSpread), [
		pageNumber,
		totalPages,
		effectiveTwoPageSpread
	]);
	const primaryDisplayPage = spreadPair.isSpreadActive ? spreadPair.leftPage : pageNumber;
	const nativeAndroid = (0, import_react.useMemo)(() => isNativeAndroid(), []);
	const currentTopicRef = (0, import_react.useRef)(currentTopic);
	currentTopicRef.current = currentTopic;
	const eagerTextHydrationRef = (0, import_react.useRef)(eagerTextHydration);
	eagerTextHydrationRef.current = eagerTextHydration;
	const [lastRenderCacheHit, setLastRenderCacheHit] = (0, import_react.useState)(false);
	const [cachedPagesList, setCachedPagesList] = (0, import_react.useState)([]);
	const [textItemsVersion, setTextItemsVersion] = (0, import_react.useState)(0);
	const [textHydratedPage, setTextHydratedPage] = (0, import_react.useState)(null);
	const [bitmapVersion, setBitmapVersion] = (0, import_react.useState)(0);
	const prerenderCacheRef = (0, import_react.useRef)(null);
	if (!prerenderCacheRef.current) prerenderCacheRef.current = new PagePrerenderCache({
		radius: 1,
		maxEntries: nativeAndroid ? 3 : 5,
		onEvict: (entry) => {
			entry.canvas.width = 0;
			entry.canvas.height = 0;
		}
	});
	const renderGenerationRef = (0, import_react.useRef)(0);
	const lastRenderTriggerAtRef = (0, import_react.useRef)(0);
	const lastRenderedPageRef = (0, import_react.useRef)(null);
	const activeRenderTaskRef = (0, import_react.useRef)(null);
	const bgRenderTaskRef = (0, import_react.useRef)(null);
	const knownPageDimsRef = (0, import_react.useRef)(/* @__PURE__ */ new Map());
	const [showDocSearch, setShowDocSearch] = (0, import_react.useState)(false);
	const [docSearchQuery, setDocSearchQuery] = (0, import_react.useState)("");
	const [docSearchMatches, setDocSearchMatches] = (0, import_react.useState)([]);
	const [docSearchIdx, setDocSearchIdx] = (0, import_react.useState)(0);
	const [docSearchScanning, setDocSearchScanning] = (0, import_react.useState)(false);
	const docSearchInputRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (!pdfDoc || pageNumber < 1 || pageNumber > pdfDoc.numPages) return;
		let cancelled = false;
		const timer = window.setTimeout(() => {
			persistPassivePageIndex(book.id, pdfDoc, pageNumber).then((saved) => {
				if (!cancelled && saved) onPassivePageIndexed?.(book.id, pageNumber);
			});
		}, 1500);
		return () => {
			cancelled = true;
			window.clearTimeout(timer);
		};
	}, [
		pdfDoc,
		book.id,
		pageNumber,
		onPassivePageIndexed
	]);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		const warm = sharedPdfDocumentPool.getEntry(book.id);
		if (warm && warm.sourceKey === sourceKey) {
			setPdfDoc(warm.pdfDoc);
			setLoadError(null);
			return;
		}
		setPdfDoc(null);
		setLoadError(null);
		const openTask = async () => {
			if (isNativeAndroid() && book.nativeSafUri) return openPdfDocumentFromSafUri(book.nativeSafUri, book.fileSizeBytes);
			const blob = await getPdfBlob(book.id);
			if (!blob) throw new Error("Local PDF file not found in offline storage.");
			return openPdfDocumentFromBlob(blob);
		};
		sharedPdfDocumentPool.acquire(book.id, sourceKey, openTask).then((entry) => {
			if (!cancelled) setPdfDoc(entry.pdfDoc);
		}).catch((err) => {
			if (!cancelled) setLoadError(err instanceof Error ? err.message : "Unable to open PDF.");
		});
		return () => {
			cancelled = true;
		};
	}, [
		book.id,
		sourceKey,
		book.nativeSafUri,
		book.fileSizeBytes
	]);
	(0, import_react.useEffect)(() => {
		return () => {
			activeRenderTaskRef.current?.cancel();
			bgRenderTaskRef.current?.cancel();
			prerenderCacheRef.current?.clear();
			const liveCanvas = canvasRef.current;
			if (liveCanvas) {
				liveCanvas.width = 0;
				liveCanvas.height = 0;
			}
		};
	}, [canvasRef]);
	(0, import_react.useEffect)(() => {
		if (!pdfDoc || reflowMode || scrollMode === "vertical") return;
		const effectStartMs = nowPerfMs();
		const flipRequestedAt = pageFlipRequestedAtRef?.current ?? effectStartMs;
		const reactCommitMs = Math.max(0, effectStartMs - flipRequestedAt);
		const pageChanged = lastRenderedPageRef.current !== primaryDisplayPage;
		lastRenderedPageRef.current = primaryDisplayPage;
		const prevTriggerAt = lastRenderTriggerAtRef.current;
		if (pageChanged) lastRenderTriggerAtRef.current = effectStartMs;
		const isRapidFlip = pageChanged && prevTriggerAt > 0 && effectStartMs - prevTriggerAt < RAPID_FLIP_WINDOW_MS;
		activeRenderTaskRef.current?.cancel();
		activeRenderTaskRef.current = null;
		bgRenderTaskRef.current?.cancel();
		bgRenderTaskRef.current = null;
		const abortController = new AbortController();
		const signal = abortController.signal;
		const myGen = ++renderGenerationRef.current;
		let settleTimer = null;
		let bgTimer = null;
		const isStale = () => signal.aborted || renderGenerationRef.current !== myGen;
		const populateTextLayerDom = (hydratedPg, items, viewportHeight, effectiveScale) => {
			const textLayer = textLayerRef.current;
			pageTextItemsRef.current = items;
			setTextItemsVersion((v) => v + 1);
			setTextHydratedPage(hydratedPg);
			if (!textLayer) return;
			textLayer.replaceChildren();
			if (items.length === 0) return;
			const frag = document.createDocumentFragment();
			for (const item of items) {
				const span = document.createElement("span");
				span.textContent = item.str;
				const fontHeight = Math.max(6, (item.y2 - item.y1) / 1.15);
				const scaledFont = fontHeight * effectiveScale;
				const left = item.x1 * effectiveScale;
				const top = viewportHeight - (item.y1 + fontHeight * .2) * effectiveScale - scaledFont * .85;
				span.style.left = `${left}px`;
				span.style.top = `${top}px`;
				span.style.fontSize = `${scaledFont}px`;
				const w = item.x2 - item.x1;
				if (w > 0) span.style.width = `${w * effectiveScale}px`;
				frag.appendChild(span);
			}
			textLayer.appendChild(frag);
		};
		const blitToVisibleCanvas = (entry) => {
			const canvas = canvasRef.current;
			if (!canvas) return;
			const ctx = canvas.getContext("2d");
			if (!ctx) return;
			canvas.width = entry.canvas.width;
			canvas.height = entry.canvas.height;
			ctx.setTransform(1, 0, 0, 1, 0, 0);
			ctx.clearRect(0, 0, canvas.width, canvas.height);
			ctx.drawImage(entry.canvas, 0, 0);
			setBitmapVersion((v) => v + 1);
		};
		/**
		* Renders ONLY the visual page bitmap (no getTextContent / links / embedded annotations)
		* so canvas paint completes as fast as possible and never blocks on non-visual metadata.
		*/
		const renderVisualPageOnly = async (targetPageNum, targetWidth, options) => {
			const offscreen = document.createElement("canvas");
			let ownershipTransferred = false;
			let page = null;
			let pdfGetPageMs = 0;
			try {
				if (isStale()) return null;
				if (Boolean(book.nativeSafUri) && nativeAndroid && getPdfEnginePreference() !== "web") {
					const cachedDims = knownPageDimsRef.current.get(targetPageNum);
					const fallbackAspect = sharedPdfDocumentPool.getBookAspectRatio(book.id) ?? 1.294;
					const estPdfW = cachedDims?.width ?? 612;
					const estPdfH = cachedDims?.height ?? Math.round(estPdfW * fallbackAspect);
					const estCssWidth = estPdfW * Math.max(.5, targetWidth / Math.max(1, estPdfW)) * zoom;
					const tRender0 = nowPerfMs();
					const nativeRendered = await renderNativePdfPageToCanvas({
						nativeSafUri: book.nativeSafUri,
						pageNumber: targetPageNum,
						targetWidthCss: estCssWidth,
						estAspectRatio: estPdfH / Math.max(1, estPdfW),
						isPreview: options.preview,
						targetCanvas: offscreen,
						signal
					});
					if (isStale()) return null;
					if (nativeRendered) {
						const canvasRenderMs = nowPerfMs() - tRender0;
						const pdfWidth = nativeRendered.pdfWidthPts;
						const pdfHeight = nativeRendered.pdfHeightPts;
						knownPageDimsRef.current.set(targetPageNum, {
							width: pdfWidth,
							height: pdfHeight
						});
						if (pdfWidth > 0 && pdfHeight > 0) sharedPdfDocumentPool.setBookAspectRatio(book.id, pdfHeight / pdfWidth);
						const effectiveScale = Math.max(.5, targetWidth / Math.max(1, pdfWidth)) * zoom;
						const viewportWidth = pdfWidth * effectiveScale;
						const viewportHeight = pdfHeight * effectiveScale;
						const dpr = Math.max(.5, nativeRendered.pixelWidth / Math.max(1, viewportWidth));
						ownershipTransferred = true;
						return {
							entry: {
								pageNumber: targetPageNum,
								canvas: offscreen,
								viewportWidth,
								viewportHeight,
								pdfWidth,
								pdfHeight,
								scale: effectiveScale,
								dpr,
								isPreview: options.preview,
								hydrated: false,
								positionedItems: [],
								embeddedAnnots: [],
								links: []
							},
							pdfGetPageMs: 0,
							canvasRenderMs
						};
					}
				}
				const tGet0 = nowPerfMs();
				page = await pdfDoc.getPage(targetPageNum);
				pdfGetPageMs = nowPerfMs() - tGet0;
				if (isStale()) return null;
				const baseViewport = page.getViewport({ scale: 1 });
				knownPageDimsRef.current.set(targetPageNum, {
					width: baseViewport.width,
					height: baseViewport.height
				});
				if (baseViewport.width > 0 && baseViewport.height > 0) sharedPdfDocumentPool.setBookAspectRatio(book.id, baseViewport.height / baseViewport.width);
				const effectiveScale = Math.max(.5, targetWidth / baseViewport.width) * zoom;
				const viewport = page.getViewport({ scale: effectiveScale });
				const dpr = computeSafeCanvasDpr(viewport.width, viewport.height, window.devicePixelRatio || 1, nativeAndroid ? 6e6 : 8e6, {
					preview: options.preview,
					maxDpr: 2
				});
				offscreen.width = Math.max(1, Math.floor(viewport.width * dpr));
				offscreen.height = Math.max(1, Math.floor(viewport.height * dpr));
				const tRender0 = nowPerfMs();
				const offCtx = offscreen.getContext("2d");
				if (!offCtx) return null;
				offCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
				offCtx.clearRect(0, 0, viewport.width, viewport.height);
				const task = page.render({
					canvasContext: offCtx,
					viewport,
					canvas: offscreen
				});
				if (options.isBackground) bgRenderTaskRef.current = task;
				else activeRenderTaskRef.current = task;
				await task.promise;
				const canvasRenderMs = nowPerfMs() - tRender0;
				if (options.isBackground && bgRenderTaskRef.current === task) bgRenderTaskRef.current = null;
				else if (!options.isBackground && activeRenderTaskRef.current === task) activeRenderTaskRef.current = null;
				if (isStale()) return null;
				ownershipTransferred = true;
				return {
					entry: {
						pageNumber: targetPageNum,
						canvas: offscreen,
						viewportWidth: viewport.width,
						viewportHeight: viewport.height,
						pdfWidth: baseViewport.width,
						pdfHeight: baseViewport.height,
						scale: effectiveScale,
						dpr,
						isPreview: options.preview,
						hydrated: false,
						positionedItems: [],
						embeddedAnnots: [],
						links: []
					},
					pdfGetPageMs,
					canvasRenderMs
				};
			} finally {
				if (!ownershipTransferred) {
					offscreen.width = 0;
					offscreen.height = 0;
				}
				page?.cleanup();
			}
		};
		/**
		* Runs non-visual metadata extraction (text layer, embedded annotations, internal links,
		* topic heading marker) ONLY after the user settles on a page (~280 ms).
		*/
		const hydrateSettledPageMetadata = async (safePage, entry, renderKey) => {
			if (isStale()) return 0;
			const tText0 = nowPerfMs();
			if (!entry.hydrated) {
				const page = await pdfDoc.getPage(safePage);
				try {
					if (isStale()) return 0;
					const baseViewport = page.getViewport({ scale: 1 });
					const textContent = await page.getTextContent();
					if (isStale()) return 0;
					const positionedItems = extractCanonicalPositionedTextItems(baseViewport, textContent.items);
					const [embeddedAnnots, links] = await Promise.all([readEmbeddedPdfAnnotations(page, book.id, safePage), readPageInternalLinks(pdfDoc, page, safePage)]);
					if (isStale()) return 0;
					entry.positionedItems = positionedItems;
					entry.embeddedAnnots = embeddedAnnots;
					entry.links = links;
					entry.hydrated = true;
					const topic = currentTopicRef.current;
					const linkLanding = activeLinkLandingRef.current;
					if ((!linkLanding || linkLanding.pageNumber !== safePage) && !(safePage === initialPage && typeof targetYFraction === "number") && topic && safePage === topic.startPage) {
						const frac = await findHeadingYFraction(page, topic.title);
						if (!isStale()) {
							setHeadingMarkerFrac(frac);
							const autoScrollKey = `${book.id}_${safePage}_${topic.id}`;
							if (frac !== null && frac > .12 && scrollContainerRef.current && lastAutoScrolledKeyRef.current !== autoScrollKey) {
								lastAutoScrolledKeyRef.current = autoScrollKey;
								ignoreScrollHideUntilRef.current = Date.now() + 750;
								scrollContainerRef.current.scrollTo({
									top: Math.max(0, frac * entry.viewportHeight - 24),
									behavior: isEinkReader && isStrictEinkActiveInDom() ? "auto" : "smooth"
								});
							}
						}
					}
				} finally {
					page.cleanup();
				}
			}
			if (isStale()) return 0;
			setEmbeddedPageAnnots(entry.embeddedAnnots);
			setPageLinks(entry.links);
			populateTextLayerDom(safePage, entry.positionedItems, entry.viewportHeight, entry.scale);
			setCachedPagesList(prerenderCacheRef.current?.getCachedPages(renderKey) ?? []);
			return nowPerfMs() - tText0;
		};
		const scheduleIdlePrerender = (renderKey, safePage, targetWidth) => {
			const cache = prerenderCacheRef.current;
			const adjacentTargets = cache.getAdjacentTargetsToPrerender(renderKey, safePage, pdfDoc.numPages);
			if (adjacentTargets.length === 0 || isStale()) return;
			bgTimer = window.setTimeout(() => {
				(async () => {
					for (const adjPage of adjacentTargets) {
						if (isStale()) return;
						if (cache.has(renderKey, adjPage)) continue;
						try {
							const pre = await renderVisualPageOnly(adjPage, targetWidth, {
								isBackground: true,
								preview: false
							});
							if (pre && !isStale()) {
								cache.set(renderKey, adjPage, pre.entry, safePage);
								setCachedPagesList(cache.getCachedPages(renderKey));
							} else if (pre) {
								pre.entry.canvas.width = 0;
								pre.entry.canvas.height = 0;
							}
						} catch {}
					}
				})();
			}, PRERENDER_IDLE_DELAY_MS);
		};
		async function renderCurrentPageAndDeferNonVisual() {
			try {
				const safePage = Math.max(1, Math.min(pdfDoc.numPages, primaryDisplayPage));
				const measuredWidth = scrollContainerRef.current ? scrollContainerRef.current.clientWidth : containerWidth;
				const targetWidth = spreadPair.isSpreadActive && spreadPair.rightPage !== null ? Math.max(260, Math.min(Math.floor((measuredWidth - 40) / 2), 680)) : Math.max(260, Math.min(measuredWidth - 24, 1020));
				const renderKey = `${book.id}|${zoom.toFixed(3)}|${Math.round(targetWidth)}`;
				const cache = prerenderCacheRef.current;
				cache.ensureRenderKey(renderKey);
				if (pageChanged) {
					pageTextItemsRef.current = [];
					setTextItemsVersion((v) => v + 1);
					setTextHydratedPage(null);
					textLayerRef.current?.replaceChildren();
					setEmbeddedPageAnnots([]);
					setPageLinks([]);
				}
				let entry = cache.get(renderKey, safePage);
				const wasCacheHit = Boolean(entry);
				let pdfGetPageMs = 0;
				let canvasRenderMs = 0;
				if (!entry) {
					const rendered = await renderVisualPageOnly(safePage, targetWidth, {
						isBackground: false,
						preview: isRapidFlip
					});
					if (!rendered || isStale()) {
						if (rendered) {
							rendered.entry.canvas.width = 0;
							rendered.entry.canvas.height = 0;
						}
						return;
					}
					entry = rendered.entry;
					pdfGetPageMs = rendered.pdfGetPageMs;
					canvasRenderMs = rendered.canvasRenderMs;
					if (!entry.isPreview) cache.set(renderKey, safePage, entry, safePage);
					else cache.pruneAround(safePage);
				} else cache.pruneAround(safePage);
				if (isStale()) return;
				const tBlit0 = nowPerfMs();
				blitToVisibleCanvas(entry);
				if (wasCacheHit) canvasRenderMs = nowPerfMs() - tBlit0;
				const paintedEntry = entry;
				if (paintedEntry.isPreview) {
					paintedEntry.canvas.width = 0;
					paintedEntry.canvas.height = 0;
				}
				if (autoCropMargins && !paintedEntry.isPreview) try {
					const sampleW = 160;
					const sampleH = Math.max(16, Math.round(paintedEntry.canvas.height / Math.max(1, paintedEntry.canvas.width) * sampleW));
					const probe = document.createElement("canvas");
					probe.width = sampleW;
					probe.height = sampleH;
					const pctx = probe.getContext("2d");
					if (pctx) {
						pctx.drawImage(paintedEntry.canvas, 0, 0, sampleW, sampleH);
						const detected = detectContentBoundsFromRgba(pctx.getImageData(0, 0, sampleW, sampleH).data, sampleW, sampleH);
						setMarginCrop(detected);
						if (detected.left > .02 && !pendingScrollRestoreRef.current && scrollContainerRef.current && columnSnap === "full") {
							const targetLeft = Math.round(detected.left * paintedEntry.viewportWidth);
							requestAnimationFrame(() => {
								if (scrollContainerRef.current) scrollContainerRef.current.scrollLeft = targetLeft;
							});
						}
					}
					probe.width = 0;
					probe.height = 0;
				} catch {}
				else if (!autoCropMargins) setMarginCrop(null);
				setLastRenderCacheHit(wasCacheHit);
				setCachedPagesList(cache.getCachedPages(renderKey));
				setPageViewport({
					width: paintedEntry.viewportWidth,
					height: paintedEntry.viewportHeight,
					pdfWidth: paintedEntry.pdfWidth,
					pdfHeight: paintedEntry.pdfHeight,
					scale: paintedEntry.scale
				});
				if (pendingScrollRestoreRef.current && scrollContainerRef.current) {
					const targetScroll = pendingScrollRestoreRef.current;
					pendingScrollRestoreRef.current = null;
					ignoreScrollHideUntilRef.current = Date.now() + 600;
					requestAnimationFrame(() => {
						if (scrollContainerRef.current) {
							scrollContainerRef.current.scrollLeft = targetScroll.scrollLeft;
							scrollContainerRef.current.scrollTop = targetScroll.scrollTop;
							lastScrollTopRef.current = targetScroll.scrollTop;
						}
					});
				}
				const linkLanding = activeLinkLandingRef.current;
				if (linkLanding && linkLanding.pageNumber === safePage) {
					const computedFrac = pdfTopYToFraction(linkLanding.destTopPdfY, paintedEntry.pdfHeight) ?? linkLanding.yFraction ?? null;
					if (!isStale()) {
						setHeadingMarkerFrac(computedFrac);
						const autoScrollKey = `${book.id}_link_${safePage}_${linkLanding.nonce}`;
						if (computedFrac !== null && computedFrac > .06 && scrollContainerRef.current && lastAutoScrolledKeyRef.current !== autoScrollKey) {
							lastAutoScrolledKeyRef.current = autoScrollKey;
							ignoreScrollHideUntilRef.current = Date.now() + 750;
							scrollContainerRef.current.scrollTo({
								top: Math.max(0, computedFrac * paintedEntry.viewportHeight - 36),
								behavior: isEinkReader && isStrictEinkActiveInDom() ? "auto" : "smooth"
							});
						}
					}
				} else {
					if (linkLanding && linkLanding.pageNumber !== safePage && !isStale()) {
						setActiveLinkLanding(null);
						activeLinkLandingRef.current = null;
					}
					if (safePage === initialPage && typeof targetYFraction === "number") {
						if (!isStale()) {
							setHeadingMarkerFrac(targetYFraction);
							const autoScrollKey = `${book.id}_${safePage}_y_${targetYFraction.toFixed(3)}`;
							if (targetYFraction > .08 && scrollContainerRef.current && lastAutoScrolledKeyRef.current !== autoScrollKey) {
								lastAutoScrolledKeyRef.current = autoScrollKey;
								ignoreScrollHideUntilRef.current = Date.now() + 750;
								scrollContainerRef.current.scrollTo({
									top: Math.max(0, targetYFraction * paintedEntry.viewportHeight - 36),
									behavior: isEinkReader && isStrictEinkActiveInDom() ? "auto" : "smooth"
								});
							}
						}
					} else if (!isStale()) setHeadingMarkerFrac(null);
				}
				if (paintedEntry.isPreview) logPageFlipTiming({
					pageNumber: safePage,
					cacheHit: wasCacheHit,
					rapidFlip: true,
					dpr: paintedEntry.dpr,
					reactCommitMs,
					pdfGetPageMs,
					canvasRenderMs,
					textLayerMs: 0,
					activeCacheCount: cache.size()
				});
				const settleDelay = paintedEntry.hydrated && !isRapidFlip ? 16 : eagerTextHydrationRef.current && !isRapidFlip ? 16 : NON_VISUAL_SETTLE_DELAY_MS;
				settleTimer = window.setTimeout(() => {
					(async () => {
						if (isStale()) return;
						let activeEntry = paintedEntry;
						let finalPdfGetPageMs = pdfGetPageMs;
						let finalCanvasRenderMs = canvasRenderMs;
						if (activeEntry.isPreview) {
							const upgraded = await renderVisualPageOnly(safePage, targetWidth, {
								isBackground: false,
								preview: false
							});
							if (!upgraded || isStale()) {
								if (upgraded) {
									upgraded.entry.canvas.width = 0;
									upgraded.entry.canvas.height = 0;
								}
								return;
							}
							activeEntry = upgraded.entry;
							finalPdfGetPageMs += upgraded.pdfGetPageMs;
							finalCanvasRenderMs += upgraded.canvasRenderMs;
							cache.set(renderKey, safePage, activeEntry, safePage);
							blitToVisibleCanvas(activeEntry);
						}
						if (isStale()) return;
						const textLayerMs = await hydrateSettledPageMetadata(safePage, activeEntry, renderKey);
						if (isStale()) return;
						logPageFlipTiming({
							pageNumber: safePage,
							cacheHit: wasCacheHit,
							rapidFlip: false,
							dpr: activeEntry.dpr,
							reactCommitMs,
							pdfGetPageMs: finalPdfGetPageMs,
							canvasRenderMs: finalCanvasRenderMs,
							textLayerMs,
							activeCacheCount: cache.size()
						});
						scheduleIdlePrerender(renderKey, safePage, targetWidth);
						triggerNativePdfPrerender({
							nativeSafUri: book.nativeSafUri,
							centerPage: safePage,
							radius: 2,
							targetWidthCss: activeEntry.viewportWidth,
							estAspectRatio: activeEntry.pdfHeight / Math.max(1, activeEntry.pdfWidth)
						});
					})();
				}, settleDelay);
			} catch (err) {
				if (!isStale() && err?.name !== "RenderingCancelledException") setLoadError("Could not render this page.");
			}
		}
		renderCurrentPageAndDeferNonVisual();
		return () => {
			abortController.abort();
			if (settleTimer !== null) window.clearTimeout(settleTimer);
			if (bgTimer !== null) window.clearTimeout(bgTimer);
			activeRenderTaskRef.current?.cancel();
			activeRenderTaskRef.current = null;
			bgRenderTaskRef.current?.cancel();
			bgRenderTaskRef.current = null;
		};
	}, [
		pdfDoc,
		primaryDisplayPage,
		spreadPair.isSpreadActive,
		spreadPair.rightPage,
		zoom,
		containerWidth,
		book.id,
		autoCropMargins,
		columnSnap,
		initialPage,
		targetYFraction,
		isEinkReader,
		reflowMode,
		scrollMode,
		nativeAndroid,
		activeLinkLandingRef,
		canvasRef,
		ignoreScrollHideUntilRef,
		lastAutoScrolledKeyRef,
		lastScrollTopRef,
		pageFlipRequestedAtRef,
		pageTextItemsRef,
		pendingScrollRestoreRef,
		scrollContainerRef,
		setActiveLinkLanding,
		textLayerRef
	]);
	(0, import_react.useEffect)(() => {
		const query = docSearchQuery.trim();
		if (!showDocSearch || !pdfDoc || query.length < 2) {
			setDocSearchMatches([]);
			setDocSearchIdx(0);
			setDocSearchScanning(false);
			return;
		}
		let cancelled = false;
		setDocSearchScanning(true);
		const timer = window.setTimeout(() => {
			(async () => {
				const collected = [];
				const pageCount = pdfDoc.numPages;
				const { normalized, terms } = normalizeSearchQuery(query);
				const persistedByPage = /* @__PURE__ */ new Map();
				try {
					const persisted = await getIndexedPagesForBook(book.id);
					for (const entry of persisted) persistedByPage.set(entry.pageNumber, entry.text);
				} catch {}
				const pendingPersist = [];
				for (let p = 1; p <= pageCount; p++) {
					if (cancelled) return;
					let page = null;
					try {
						const cachedText = persistedByPage.get(p) ?? sharedPageTextLruCache.get(book.id, p);
						if (cachedText !== void 0 && !matchesPageTextQuery(cachedText, normalized, terms)) continue;
						page = await withTimeout(pdfDoc.getPage(p), 1e4, `In-doc search page ${p} load timed out`);
						const vp = page.getViewport({ scale: 1 });
						const tc = await withTimeout(page.getTextContent(), 1e4, `In-doc search page ${p} text read timed out`);
						if (cancelled) return;
						const spans = [];
						const indexSpans = [];
						for (const rawItem of tc.items) {
							if (!("str" in rawItem) || !rawItem.str) continue;
							const tx = rawItem.transform;
							const rawWidth = typeof rawItem.width === "number" && Number.isFinite(rawItem.width) ? rawItem.width : 0;
							const canonicalBox = rawPdfTextItemToCanonicalBox(vp, {
								str: rawItem.str,
								transform: tx,
								width: rawWidth > 0 ? rawWidth : void 0,
								height: "height" in rawItem ? rawItem.height : void 0
							});
							const canonicalH = Math.max(4, canonicalBox.y2 - canonicalBox.y1);
							spans.push({
								str: rawItem.str,
								x: canonicalBox.x1,
								y: canonicalBox.y1 + canonicalH * .18,
								width: Math.max(1, canonicalBox.x2 - canonicalBox.x1),
								height: canonicalH / 1.15
							});
							indexSpans.push({
								str: rawItem.str,
								x: canonicalBox.x1,
								y: canonicalBox.y1,
								width: Math.max(0, canonicalBox.x2 - canonicalBox.x1),
								height: canonicalH
							});
						}
						if (cachedText === void 0) {
							const cleaned = buildCleanIndexedPageTextFromSpans(indexSpans, vp.width);
							const isReferencePage = detectReferenceOrIndexPage(cleaned);
							sharedPageTextLruCache.set(book.id, p, cleaned);
							pendingPersist.push({
								id: `${book.id}::${p}`,
								bookId: book.id,
								pageNumber: p,
								text: cleaned,
								updatedAt: Date.now(),
								indexVersion: 2,
								...isReferencePage ? { isReferencePage: true } : {}
							});
							if (pendingPersist.length >= 16) {
								const batch = pendingPersist.splice(0, pendingPersist.length);
								savePageTextEntries(batch).catch(() => {});
							}
						}
						const pageMatches = findMatchesInPageTextItems(spans, query, p);
						if (pageMatches.length > 0) collected.push(...pageMatches);
					} catch {} finally {
						try {
							page?.cleanup();
						} catch {}
					}
					if (p % 8 === 0) await new Promise((r) => setTimeout(r, 0));
				}
				if (pendingPersist.length > 0) savePageTextEntries(pendingPersist).catch(() => {});
				if (cancelled) return;
				setDocSearchMatches(collected);
				setDocSearchScanning(false);
				if (collected.length > 0) {
					const cur = pageNumberRef.current;
					const firstOnOrAfter = collected.findIndex((m) => m.pageNumber >= cur);
					const nextIdx = firstOnOrAfter >= 0 ? firstOnOrAfter : 0;
					setDocSearchIdx(nextIdx);
					if (collected[nextIdx].pageNumber !== cur) setPageNumber(collected[nextIdx].pageNumber);
				} else setDocSearchIdx(0);
			})();
		}, 180);
		return () => {
			cancelled = true;
			window.clearTimeout(timer);
		};
	}, [
		showDocSearch,
		docSearchQuery,
		pdfDoc,
		book.id,
		pageNumberRef,
		setPageNumber
	]);
	const activeDocSearchMatch = docSearchMatches[docSearchIdx] ?? null;
	const { primary: pageDocSearchMatches, secondary: secondaryDocSearchMatches } = (0, import_react.useMemo)(() => showDocSearch ? partitionSpreadMatches(docSearchMatches, spreadPair) : {
		primary: [],
		secondary: []
	}, [
		showDocSearch,
		docSearchMatches,
		spreadPair
	]);
	return {
		pdfDoc,
		totalPages,
		spreadPair,
		primaryDisplayPage,
		loadError,
		pageViewport,
		embeddedPageAnnots,
		pageLinks,
		headingMarkerFrac,
		setHeadingMarkerFrac,
		marginCrop,
		setMarginCrop,
		lastRenderCacheHit,
		cachedPagesList,
		showDocSearch,
		setShowDocSearch,
		docSearchQuery,
		setDocSearchQuery,
		docSearchMatches,
		docSearchIdx,
		docSearchScanning,
		docSearchInputRef,
		activeDocSearchMatch,
		pageDocSearchMatches,
		secondaryDocSearchMatches,
		searchMatchesByPage: (0, import_react.useMemo)(() => {
			const map = /* @__PURE__ */ new Map();
			if (!showDocSearch) return map;
			for (const m of docSearchMatches) {
				const arr = map.get(m.pageNumber);
				if (arr) arr.push(m);
				else map.set(m.pageNumber, [m]);
			}
			return map;
		}, [showDocSearch, docSearchMatches]),
		handleStepDocSearchMatch: (0, import_react.useCallback)((delta) => {
			if (docSearchMatches.length === 0) return;
			const nextIdx = (docSearchIdx + delta + docSearchMatches.length) % docSearchMatches.length;
			setDocSearchIdx(nextIdx);
			const match = docSearchMatches[nextIdx];
			if (match && match.pageNumber !== pageNumberRef.current) setPageNumber(match.pageNumber);
		}, [
			docSearchMatches,
			docSearchIdx,
			pageNumberRef,
			setPageNumber
		]),
		handleSelectDocSearchMatch: (0, import_react.useCallback)((index) => {
			if (index < 0 || index >= docSearchMatches.length) return;
			setDocSearchIdx(index);
			const match = docSearchMatches[index];
			if (match && match.pageNumber !== pageNumberRef.current) setPageNumber(match.pageNumber);
		}, [
			docSearchMatches,
			pageNumberRef,
			setPageNumber
		]),
		textItemsVersion,
		textHydratedPage,
		bitmapVersion
	};
}
// src/components/reader/ReaderSearchBar.tsx
var import_jsx_runtime = require_jsx_runtime();
function renderHighlightedExcerpt(excerpt, query) {
	const needle = query.trim();
	if (needle.length < 2) return excerpt;
	const lowerExcerpt = excerpt.toLowerCase();
	const lowerNeedle = needle.toLowerCase();
	const parts = [];
	let cursor = 0;
	let key = 0;
	while (cursor < excerpt.length) {
		const idx = lowerExcerpt.indexOf(lowerNeedle, cursor);
		if (idx < 0) {
			parts.push(excerpt.slice(cursor));
			break;
		}
		if (idx > cursor) parts.push(excerpt.slice(cursor, idx));
		parts.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("mark", {
			className: "rounded-xs bg-amber-200/85 dark:bg-amber-400/35 eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black text-slate-950 dark:text-amber-100 font-semibold px-0.5 [unicode-bidi:isolate]",
			children: excerpt.slice(idx, idx + needle.length)
		}, key++));
		cursor = idx + needle.length;
	}
	return parts;
}
var ReaderSearchBar = import_react.memo(({ inputRef, query, scanning, matchCount, activeMatchIdx, matches = [], topics = [], onChangeQuery, onStepMatch, onSelectMatch, onClose, isBottomRow = true }) => {
	const [showResultsList, setShowResultsList] = (0, import_react.useState)(false);
	const activeRowRef = (0, import_react.useRef)(null);
	const prevQueryRef = (0, import_react.useRef)("");
	const hasQueryableText = query.trim().length >= 2;
	(0, import_react.useEffect)(() => {
		const trimmed = query.trim();
		if (trimmed.length < 2) {
			setShowResultsList(false);
			prevQueryRef.current = trimmed;
			return;
		}
		if (trimmed !== prevQueryRef.current && matches.length > 0) {
			setShowResultsList(true);
			prevQueryRef.current = trimmed;
		}
	}, [query, matches.length]);
	(0, import_react.useEffect)(() => {
		if (!showResultsList) return;
		activeRowRef.current?.scrollIntoView({ block: "nearest" });
	}, [activeMatchIdx, showResultsList]);
	const uniquePageCount = (0, import_react.useMemo)(() => {
		if (matches.length === 0) return 0;
		const seen = /* @__PURE__ */ new Set();
		for (const m of matches) seen.add(m.pageNumber);
		return seen.size;
	}, [matches]);
	const topicByPage = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		if (topics.length === 0 || matches.length === 0) return map;
		for (const m of matches) if (!map.has(m.pageNumber)) {
			const hit = findTopicForPage(topics, m.pageNumber);
			if (hit?.title) map.set(m.pageNumber, hit.title);
		}
		return map;
	}, [matches, topics]);
	const handleRowClick = (index) => {
		onSelectMatch?.(index);
		if (typeof window !== "undefined" && window.innerWidth < 768) setShowResultsList(false);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-testid": "in-doc-search-bar",
		className: `bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border-t border-[var(--vade-border-subtle)] eink:border-t-[1.5px] eink:border-black eink-dark:border-t-[1.5px] eink-dark:border-white ${isBottomRow ? "" : ""}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "px-3 sm:px-4 py-2 flex items-center gap-1.5 sm:gap-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
					className: "w-4 h-4 text-slate-400 dark:text-slate-500 eink:text-black eink-dark:text-white shrink-0",
					"aria-hidden": "true"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					ref: inputRef,
					type: "search",
					value: query,
					onChange: (e) => onChangeQuery(e.target.value),
					onKeyDown: (e) => {
						if (e.key === "Enter") {
							e.preventDefault();
							onStepMatch(e.shiftKey ? -1 : 1);
						} else if (e.key === "Escape") {
							e.preventDefault();
							if (showResultsList) setShowResultsList(false);
							else onClose();
						}
					},
					placeholder: "Find term inside this textbook...",
					"aria-label": "Find term inside this textbook",
					className: "flex-1 min-w-[84px] min-h-[36px] px-3 rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-[var(--vade-accent-ring)] eink:focus:ring-black eink-dark:focus:ring-white"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"data-testid": "in-doc-search-count",
					className: "font-mono-num text-[11px] text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white whitespace-nowrap max-w-[78px] truncate shrink-0",
					children: scanning ? "Searching..." : matchCount > 0 ? `${activeMatchIdx + 1}/${matchCount}` : hasQueryableText ? "0 matches" : ""
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1 shrink-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: !hasQueryableText,
							"aria-expanded": showResultsList,
							"aria-label": showResultsList ? "Hide all search results" : "Show all search results",
							title: showResultsList ? "Hide all results" : "Show all results",
							"data-testid": "in-doc-search-list-toggle",
							onClick: () => setShowResultsList((open) => !open),
							className: `vade-icon-btn border transition-colors ${showResultsList ? "border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white" : "border-[var(--vade-border)] bg-[var(--vade-surface-card)]"} disabled:opacity-40`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(List, { className: "w-4 h-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: matchCount === 0,
							onClick: () => onStepMatch(-1),
							"aria-label": "Previous search match",
							className: "vade-icon-btn border border-[var(--vade-border)] bg-[var(--vade-surface-card)]",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "w-4 h-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: matchCount === 0,
							onClick: () => onStepMatch(1),
							"aria-label": "Next search match",
							className: "vade-icon-btn border border-[var(--vade-border)] bg-[var(--vade-surface-card)]",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-4 h-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onClose,
							"aria-label": "Close in-document search",
							className: "vade-icon-btn",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})
					]
				})
			]
		}), showResultsList && hasQueryableText && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			"data-testid": "in-doc-search-results-list",
			role: "region",
			"aria-label": "All search results",
			className: "border-t border-[var(--vade-border-subtle)] eink:border-t-[1.5px] eink:border-black eink-dark:border-t-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-3 sm:px-4 py-1.5 flex items-center justify-between gap-2 border-b border-[var(--vade-border-subtle)] eink:border-black/20 eink-dark:border-white/25 text-[11px] text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-mono-num truncate",
					children: scanning ? `Scanning pages… (${matchCount} found so far)` : matchCount > 0 ? `${matchCount} ${matchCount === 1 ? "result" : "results"} · ${uniquePageCount} ${uniquePageCount === 1 ? "page" : "pages"}` : `No matches found for "${query.trim()}"`
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setShowResultsList(false),
					className: "text-[11px] font-medium text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white hover:underline whitespace-nowrap shrink-0",
					children: "Hide list"
				})]
			}), matches.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "max-h-[42dvh] sm:max-h-[320px] overflow-y-auto overscroll-contain divide-y divide-[var(--vade-border-subtle)] eink:divide-black/20 eink-dark:divide-white/25",
				children: matches.map((match, idx) => {
					const isActive = idx === activeMatchIdx;
					const topicTitle = topicByPage.get(match.pageNumber);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						ref: isActive ? activeRowRef : null,
						type: "button",
						"data-testid": `in-doc-search-result-${idx}`,
						"aria-current": isActive ? "true" : void 0,
						onClick: () => handleRowClick(idx),
						className: `w-full text-left px-3 sm:px-4 py-2.5 flex flex-col gap-0.5 transition-colors cursor-pointer ${isActive ? "bg-[var(--vade-accent-soft)] eink:bg-black/10 eink-dark:bg-white/15" : "hover:bg-slate-50 dark:hover:bg-slate-800/50 eink:hover:bg-black/5 eink-dark:hover:bg-white/10"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5 min-w-0 text-[11px]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: `font-mono-num font-semibold whitespace-nowrap shrink-0 ${isActive ? "text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white" : "text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"}`,
								children: ["p. ", match.pageNumber]
							}), topicTitle && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								className: "text-slate-300 dark:text-slate-600 eink:text-black/40 eink-dark:text-white/40",
								children: "·"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								dir: "auto",
								className: "text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate text-start",
								children: topicTitle
							})] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							dir: "auto",
							className: "text-xs leading-relaxed text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white line-clamp-2 break-words text-start",
							children: [
								"…",
								renderHighlightedExcerpt(match.excerpt, query),
								"…"
							]
						})]
					}, match.id);
				})
			}) : !scanning ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "px-4 py-5 text-center text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
				children: "Try a shorter term or check spelling."
			}) : null]
		})]
	});
});
ReaderSearchBar.displayName = "ReaderSearchBar";
// src/components/reader/ReaderTopBar.tsx
var ReaderTopBar = import_react.memo(({ visible, activeBookId, bookTitle, currentTopic, spreadPair, totalPages, autoCropMargins, columnSnap, reflowMode, showDocSearch, showToc, unsavedAnnotCount, openTabs, allBooks, onSwitchTab, onAddTab, onCloseTab, docSearchInputRef, docSearchQuery, docSearchScanning, docSearchMatchCount, docSearchIdx, docSearchMatches, docSearchTopics, onChangeDocSearchQuery, onStepDocSearchMatch, onSelectDocSearchMatch, onCloseDocSearch, tool, highlightColor, straightLineHighlight, penSubTool, penStrokeWidth, palmRejection, canUndoAnnot, canRedoAnnot, onBack, onToggleDocSearch, onToggleToc, onOpenSaveSheet, onSelectColor, onToggleStraightLineHighlight, onSelectPenSubTool, onSelectPenStrokeWidth, onUndoAnnot, onRedoAnnot, onTogglePalmRejection, onFinishTool, onMeasuredHeightChange }) => {
	const [showVolumePicker, setShowVolumePicker] = (0, import_react.useState)(false);
	const headerRef = (0, import_react.useRef)(null);
	const pickerRef = (0, import_react.useRef)(null);
	const pickerBtnRef = (0, import_react.useRef)(null);
	const openTabIds = (0, import_react.useMemo)(() => new Set(openTabs.map((t) => t.bookId)), [openTabs]);
	const availableVolumes = (0, import_react.useMemo)(() => allBooks.filter((b) => !openTabIds.has(b.id)), [allBooks, openTabIds]);
	const showTabStrip = Boolean(onSwitchTab) && (openTabs.length > 1 || availableVolumes.length > 0);
	(0, import_react.useEffect)(() => {
		const node = headerRef.current;
		if (!node || !onMeasuredHeightChange) return;
		const reportHeight = () => {
			const heightPx = Math.round(node.getBoundingClientRect().height);
			if (heightPx > 0) onMeasuredHeightChange(heightPx);
		};
		reportHeight();
		if (typeof ResizeObserver === "undefined") {
			window.addEventListener("resize", reportHeight);
			return () => window.removeEventListener("resize", reportHeight);
		}
		const ro = new ResizeObserver(reportHeight);
		ro.observe(node);
		return () => ro.disconnect();
	}, [onMeasuredHeightChange]);
	(0, import_react.useEffect)(() => {
		if (!visible && showVolumePicker) setShowVolumePicker(false);
	}, [visible, showVolumePicker]);
	(0, import_react.useEffect)(() => {
		if (!showVolumePicker) return;
		const onPointerDown = (e) => {
			const target = e.target;
			if (!target) return;
			if (pickerRef.current?.contains(target) || pickerBtnRef.current?.contains(target)) return;
			setShowVolumePicker(false);
		};
		document.addEventListener("pointerdown", onPointerDown);
		return () => document.removeEventListener("pointerdown", onPointerDown);
	}, [showVolumePicker]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
		ref: headerRef,
		"aria-hidden": !visible,
		className: `absolute top-0 inset-x-0 z-30 pt-safe bg-[var(--vade-surface-bar)] eink:bg-white eink-dark:bg-black backdrop-blur-md border-b border-[var(--vade-border-subtle)] eink:border-b-[1.5px] eink:border-black eink-dark:border-b-[1.5px] eink-dark:border-white transition-transform duration-200 ease-out ${visible ? "translate-y-0" : "-translate-y-full pointer-events-none"}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "h-[52px] px-2 sm:px-4 flex items-center justify-between gap-1.5 sm:gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1 min-w-0 flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onBack,
						"aria-label": "Return to reading desk",
						className: "vade-icon-btn shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-5 h-5" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate leading-tight",
							children: currentTopic ? currentTopic.title : bookTitle
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							"data-testid": "reader-folio-label",
							className: "text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300 font-mono-num truncate leading-tight mt-0.5",
							children: [
								formatSpreadPageLabel(spreadPair, totalPages),
								reflowMode ? " · Reflow" : "",
								autoCropMargins ? " · Cropped" : "",
								columnSnap !== "full" ? ` · ${columnSnap === "left" ? "Left col" : "Right col"}` : "",
								currentTopic ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "hidden md:inline",
									children: currentTopic.endPage > currentTopic.startPage ? ` · pp. ${currentTopic.startPage}–${currentTopic.endPage}` : ` · p. ${currentTopic.startPage}`
								}) : null
							]
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1 shrink-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": "annot-undo-btn",
							disabled: !canUndoAnnot,
							onClick: onUndoAnnot,
							"aria-label": "Undo last annotation",
							title: "Undo annotation",
							className: "vade-icon-btn",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Undo2, { className: "w-4 h-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": "annot-redo-btn",
							disabled: !canRedoAnnot,
							onClick: onRedoAnnot,
							"aria-label": "Redo annotation",
							title: "Redo annotation",
							className: "vade-icon-btn",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Redo2, { className: "w-4 h-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onToggleDocSearch,
							"aria-label": "Search inside this textbook",
							"aria-pressed": showDocSearch,
							className: `vade-icon-btn ${showDocSearch ? "!bg-[var(--vade-accent-tint)] !text-[var(--vade-accent-text)] eink:!bg-black eink:!text-white eink-dark:!bg-white eink-dark:!text-black" : ""}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": "reader-toc-btn",
							onClick: onToggleToc,
							"aria-label": "Open textbook table of contents",
							"aria-pressed": showToc,
							className: `vade-icon-btn ${showToc ? "!bg-[var(--vade-accent-tint)] !text-[var(--vade-accent-text)] eink:!bg-black eink:!text-white eink-dark:!bg-white eink-dark:!text-black" : ""}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(List, { className: "w-4 h-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: onOpenSaveSheet,
							"aria-label": unsavedAnnotCount > 0 ? `Save ${unsavedAnnotCount} highlights into PDF` : "Save highlights into PDF",
							className: `vade-btn-secondary w-9 sm:w-auto !px-0 sm:!px-3.5 text-xs ${unsavedAnnotCount > 0 ? "!bg-amber-700/12 !text-amber-800 dark:!bg-amber-500/18 dark:!text-amber-300 !border-amber-600/35 eink:!bg-black eink:!text-white eink:!border-black eink-dark:!bg-white eink-dark:!text-black eink-dark:!border-white font-semibold" : ""}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileDown, {
								className: "w-4 h-4 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden sm:inline",
								children: unsavedAnnotCount > 0 ? `Save (${unsavedAnnotCount})` : "Save PDF"
							})]
						})
					]
				})]
			}),
			showTabStrip && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				"data-testid": "reader-volume-tabs",
				className: "relative min-h-[40px] h-[40px] px-2 sm:px-4 py-1 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white/40 flex items-center gap-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					role: "tablist",
					"aria-label": "Open textbook volumes",
					className: "flex-1 min-w-0 flex items-center gap-1.5 overflow-x-auto vade-no-scrollbar h-full",
					children: openTabs.map((tab) => {
						const isActive = tab.bookId === activeBookId;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `group relative h-full inline-flex items-center gap-1 max-w-[200px] sm:max-w-[230px] shrink-0 rounded-lg border transition-colors ${isActive ? "border-[var(--vade-accent-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-slate-900 dark:text-white eink:text-white eink-dark:text-black" : "border-transparent text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15 hover:text-slate-900 dark:hover:text-slate-100"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								role: "tab",
								"aria-selected": isActive,
								"data-testid": `reader-tab-${tab.bookId}`,
								onClick: () => {
									if (!isActive) onSwitchTab?.(tab.bookId);
								},
								className: "h-full pl-2.5 pr-1.5 py-1 flex items-center gap-1.5 min-w-0 text-left text-[11px] font-medium",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `truncate ${isActive ? "font-semibold" : ""}`,
									children: tab.title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono-num text-[10px] opacity-65 shrink-0",
									children: ["p.", tab.pageNumber]
								})]
							}), openTabs.length > 1 && onCloseTab && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-label": `Close ${tab.title} tab`,
								onClick: (e) => {
									e.stopPropagation();
									onCloseTab(tab.bookId);
								},
								className: "relative w-6 h-6 mr-0.5 rounded-md flex items-center justify-center opacity-70 hover:opacity-100 hover:bg-slate-200/70 dark:hover:bg-white/10 eink:hover:bg-neutral-200 eink-dark:hover:bg-white/15 shrink-0 before:content-[''] before:absolute before:-inset-y-1.5 before:-inset-x-1",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
									className: "w-3 h-3",
									"aria-hidden": "true"
								})
							})]
						}, tab.bookId);
					})
				}), availableVolumes.length > 0 && onAddTab && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						ref: pickerBtnRef,
						type: "button",
						"data-testid": "reader-add-volume-tab-btn",
						"aria-label": "Open another textbook volume in a tab",
						"aria-expanded": showVolumePicker,
						onClick: () => setShowVolumePicker((o) => !o),
						className: `vade-btn-ghost !min-h-[30px] !px-2.5 !py-1 text-[11px] ${showVolumePicker ? "!bg-[var(--vade-accent-tint)] !text-[var(--vade-accent-text)] eink:!bg-black eink:!text-white eink-dark:!bg-white eink-dark:!text-black" : ""}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
							className: "w-3.5 h-3.5 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hidden sm:inline",
							children: "Volume"
						})]
					}), showVolumePicker && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						ref: pickerRef,
						role: "menu",
						"aria-label": "Open textbook volume",
						"data-testid": "reader-volume-picker-menu",
						className: "absolute right-0 top-[calc(100%+6px)] z-50 w-72 max-w-[calc(100vw-20px)] max-h-[min(300px,calc(var(--vade-vv-height,100dvh)-120px))] overflow-y-auto rounded-xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white shadow-2xl p-1.5 vade-popover-in",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 eink:text-neutral-700 eink-dark:text-neutral-300",
							children: "Open Textbook in Tab"
						}), availableVolumes.map((vol) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							role: "menuitem",
							onClick: () => {
								setShowVolumePicker(false);
								onAddTab(vol.id);
							},
							className: "w-full min-h-[40px] px-3.5 py-2 rounded-lg flex items-center gap-2.5 text-left hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15 transition-colors",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
								className: "w-4 h-4 shrink-0 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-medium text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate",
									children: vol.title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[10px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
									children: [
										"p. ",
										vol.lastViewedPage ?? vol.coreStartPage,
										" / ",
										vol.totalPages
									]
								})]
							})]
						}, vol.id))]
					})]
				})]
			}),
			showDocSearch && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderSearchBar, {
				inputRef: docSearchInputRef,
				query: docSearchQuery,
				scanning: docSearchScanning,
				matchCount: docSearchMatchCount,
				activeMatchIdx: docSearchIdx,
				matches: docSearchMatches,
				topics: docSearchTopics,
				onChangeQuery: onChangeDocSearchQuery,
				onStepMatch: onStepDocSearchMatch,
				onSelectMatch: onSelectDocSearchMatch,
				onClose: onCloseDocSearch,
				isBottomRow: tool === "read"
			}),
			tool !== "read" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				"data-testid": "pdf-tool-subbar",
				className: "px-3 sm:px-4 py-2 bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white flex flex-wrap items-center justify-between gap-2 text-xs",
				children: [tool === "highlight" || tool === "underline" || tool === "pen" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5 flex-wrap",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center gap-1.5",
							children: Object.keys(HIGHLIGHT_STYLES).map((col) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"data-testid": `subbar-color-${col}`,
								"aria-label": `${tool === "pen" ? "Pen" : tool === "underline" ? "Underline" : "Highlight"} color ${HIGHLIGHT_STYLES[col].label}`,
								"aria-pressed": highlightColor === col,
								onClick: () => onSelectColor(col),
								className: `w-7 h-7 rounded-full ${HIGHLIGHT_STYLES[col].swatch} eink:border eink:border-black/40 eink-dark:border eink-dark:border-white/50 transition-transform ${highlightColor === col ? "ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-[#14191F] eink:ring-black eink-dark:ring-white eink-dark:ring-offset-black scale-105" : "opacity-75 hover:opacity-100"}`
							}, col))
						}),
						reflowMode && (tool === "highlight" || tool === "underline") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white/85 whitespace-nowrap",
							children: tool === "underline" ? "Select text to underline" : "Select text to highlight"
						}),
						!reflowMode && tool === "highlight" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"aria-pressed": straightLineHighlight,
							"data-testid": "straight-line-hl-toggle",
							onClick: onToggleStraightLineHighlight,
							className: `relative before:content-[''] before:absolute before:-inset-y-1.5 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[32px] px-3 py-1 rounded-lg border text-[11px] font-medium transition-colors whitespace-nowrap ${straightLineHighlight ? "border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white" : "border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, {
								className: "w-3 h-3",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Straight Line" })]
						}),
						tool === "pen" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1 pl-1.5 border-l border-[var(--vade-border)] eink:border-black eink-dark:border-white/50 flex-wrap",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"aria-pressed": penSubTool === "draw",
									"aria-label": "Pen draw mode",
									onClick: () => onSelectPenSubTool("draw"),
									className: `relative before:content-[''] before:absolute before:-inset-y-1.5 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[32px] px-3 py-1 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap ${penSubTool === "draw" ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black" : "text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenTool, {
										className: "w-3 h-3",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Draw" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"aria-pressed": penSubTool === "erase",
									"data-testid": "pen-eraser-toggle",
									"aria-label": "Single-stroke eraser",
									onClick: () => onSelectPenSubTool(penSubTool === "erase" ? "draw" : "erase"),
									className: `relative before:content-[''] before:absolute before:-inset-y-1.5 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[32px] px-3 py-1 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap ${penSubTool === "erase" ? "bg-rose-600 text-white eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black" : "text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eraser, {
										className: "w-3 h-3",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Eraser" })]
								}),
								penSubTool === "draw" && PEN_WIDTH_OPTIONS.map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-label": `Pen stroke ${opt.label}`,
									"aria-pressed": penStrokeWidth === opt.widthPdf,
									onClick: () => onSelectPenStrokeWidth(opt.widthPdf),
									className: `relative before:content-[''] before:absolute before:-inset-y-1.5 before:inset-x-0 min-h-[32px] px-3 py-1 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap ${penStrokeWidth === opt.widthPdf ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black" : "text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]"}`,
									children: opt.label
								}, opt.id))
							]
						}),
						!reflowMode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"aria-pressed": palmRejection,
							"data-testid": "palm-rejection-toggle",
							onClick: onTogglePalmRejection,
							className: `relative before:content-[''] before:absolute before:-inset-y-1.5 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[32px] px-3 py-1 rounded-lg border text-[11px] font-medium transition-colors whitespace-nowrap ${palmRejection ? "border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white" : "border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hand, {
								className: "w-3 h-3",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: palmRejection ? "Stylus Only" : "Palm Guard" })]
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-medium text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white",
					children: "Drag a box over any figure, ECG, or algorithm to send to Study Note or Occlusion."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"data-testid": "tool-subbar-done",
					onClick: onFinishTool,
					className: "vade-btn-secondary !min-h-[32px] !px-3.5 !py-1 text-xs font-semibold",
					children: "Done"
				})]
			})
		]
	});
});
ReaderTopBar.displayName = "ReaderTopBar";
// src/components/reader/ReaderSelectionActionBar.tsx
var SECONDARY_BTN_CLASS = "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded-lg bg-[var(--vade-surface-subtle)] hover:bg-[var(--vade-surface-hover)] text-[var(--vade-ink)] border border-[var(--vade-border)] eink:bg-white eink:border-black eink:text-black eink:hover:bg-black eink:hover:text-white eink-dark:bg-black eink-dark:border-white eink-dark:text-white eink-dark:hover:bg-white eink-dark:hover:text-black text-xs font-medium whitespace-nowrap shrink-0 transition-colors";
var ACTIVE_BTN_CLASS = "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded-lg bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] border border-[var(--vade-accent-border)] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors";
var PRIMARY_BTN_CLASS = "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] px-3.5 py-1.5 rounded-lg bg-[var(--vade-accent)] hover:bg-[var(--vade-accent-hover)] text-[var(--vade-on-accent)] border border-transparent eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors";
var SUBTLE_CHIP_CLASS = "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center justify-center gap-1 min-h-[32px] px-3 py-1 rounded-lg bg-[var(--vade-surface-subtle)] hover:bg-[var(--vade-surface-hover)] text-[var(--vade-ink)] border border-[var(--vade-border)] eink:bg-white eink:border-black eink:text-black eink:hover:bg-black eink:hover:text-white eink-dark:bg-black eink-dark:border-white eink-dark:text-white eink-dark:hover:bg-white eink-dark:hover:text-black text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors";
/**
* Floating, movable, theme-matched selection & unified note window with 6 highlight swatches,
* instant Highlight/Underline, unified inline Note + Study Note capture, + Card, Compare,
* Listen, + Rule, and Copy.
*/
var ReaderSelectionActionBar = ({ selectedText, anchorRect, highlightColor, isSelectionDragging, chromeVisible = true, wordPacerEnabled = false, isSpeaking = false, onSelectColor, onHighlight, onUnderline, onCreateCard, onSendToStudyNote, onCompare, onListen, onAddSpeechRule, onCopy, onDismiss }) => {
	const barRef = (0, import_react.useRef)(null);
	const noteInputRef = (0, import_react.useRef)(null);
	const [showNoteComposer, setShowNoteComposer] = (0, import_react.useState)(false);
	const [noteDraft, setNoteDraft] = (0, import_react.useState)("");
	const [anchoredCoords, setAnchoredCoords] = (0, import_react.useState)(null);
	const { visualWidth, visualHeight, visualOffsetTop, safeAreaTop, bottomInset, isCompactLandscape, isKeyboardOpen } = useKeyboardViewport();
	const useLandscapeCompactComposer = showNoteComposer && isCompactLandscape;
	const { manualCoords, isDragging, handleDragPointerDown, resetPosition } = useFloatingWindowDrag({
		containerRef: barRef,
		isOpen: Boolean(selectedText),
		resetKey: selectedText,
		viewport: {
			visualWidth,
			visualHeight,
			visualOffsetTop,
			safeAreaTop,
			isKeyboardOpen
		},
		margin: 10,
		topClearance: isKeyboardOpen ? 8 : chromeVisible ? 62 : 12,
		bottomClearance: isKeyboardOpen ? 8 : wordPacerEnabled ? chromeVisible ? 136 : 82 : chromeVisible ? 72 : 16
	});
	(0, import_react.useEffect)(() => {
		setShowNoteComposer(false);
		setNoteDraft("");
	}, [selectedText]);
	(0, import_react.useEffect)(() => {
		if (showNoteComposer) window.setTimeout(() => noteInputRef.current?.focus(), 20);
	}, [showNoteComposer, useLandscapeCompactComposer]);
	(0, import_react.useLayoutEffect)(() => {
		if (typeof window === "undefined" || useLandscapeCompactComposer || manualCoords) {
			setAnchoredCoords(null);
			return;
		}
		const vw = visualWidth || window.innerWidth;
		const vh = visualHeight || window.innerHeight;
		const vTop = visualOffsetTop || 0;
		const el = barRef.current;
		const barW = el ? el.offsetWidth : Math.min(vw - 20, 360);
		const barH = el ? el.offsetHeight : showNoteComposer ? 210 : 108;
		const next = computeAnchoredFloatingPosition({
			anchorRect,
			boxWidth: barW,
			boxHeight: barH,
			viewport: {
				visualWidth: vw,
				visualHeight: vh,
				visualOffsetTop: vTop,
				safeAreaTop
			},
			chromeVisible,
			wordPacerEnabled,
			isKeyboardOpen,
			margin: 10,
			anchorGap: 12
		});
		setAnchoredCoords(next);
	}, [
		anchorRect,
		showNoteComposer,
		useLandscapeCompactComposer,
		manualCoords,
		selectedText,
		chromeVisible,
		wordPacerEnabled,
		visualWidth,
		visualHeight,
		visualOffsetTop,
		safeAreaTop,
		isKeyboardOpen
	]);
	const handleSaveNoteHighlight = (e) => {
		e?.preventDefault();
		onHighlight(noteDraft.trim() || void 0);
		setShowNoteComposer(false);
		setNoteDraft("");
	};
	const handleSendDraftToStudyNote = () => {
		if (!onSendToStudyNote) return;
		onSendToStudyNote(noteDraft.trim() || void 0);
		setShowNoteComposer(false);
		setNoteDraft("");
	};
	const activeCoords = manualCoords ?? anchoredCoords;
	const positionStyle = activeCoords ? {
		left: `${activeCoords.left}px`,
		top: `${activeCoords.top}px`
	} : useLandscapeCompactComposer ? {
		bottom: `${isKeyboardOpen ? bottomInset + 6 : chromeVisible ? 64 : 10}px`,
		left: "50%",
		transform: "translateX(-50%)"
	} : isKeyboardOpen ? {
		bottom: `${bottomInset + 8}px`,
		left: "50%",
		transform: "translateX(-50%)"
	} : void 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: barRef,
		"data-testid": useLandscapeCompactComposer ? "landscape-docked-note-bar" : "text-selection-action-bar",
		"data-floating-moved": manualCoords ? "true" : "false",
		"data-dragging-hidden": isSelectionDragging ? "true" : "false",
		"aria-hidden": isSelectionDragging || void 0,
		onClick: (e) => e.stopPropagation(),
		onPointerDown: (e) => e.stopPropagation(),
		style: positionStyle,
		className: `fixed z-50 ${useLandscapeCompactComposer ? "w-[min(680px,calc(100vw-16px))] px-3 py-2" : showNoteComposer ? "w-[min(32rem,calc(100vw-20px))] px-2.5 pt-1.5 pb-2.5" : "max-w-[calc(100vw-20px)] px-2.5 pt-1.5 pb-2.5"} vade-vv-modal-max-h overflow-y-auto overscroll-contain flex flex-col gap-1.5 rounded-2xl bg-[var(--vade-surface-card)]/96 eink:bg-white eink-dark:bg-black text-[var(--vade-ink)] eink:text-black eink-dark:text-white shadow-xl eink:shadow-none eink-dark:shadow-none border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white backdrop-blur-md vade-popover-in ${isDragging ? "transition-none select-none" : "transition-[opacity,transform] duration-150 ease-out"} ${positionStyle ? "" : wordPacerEnabled ? chromeVisible ? "bottom-[calc(134px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] left-1/2 -translate-x-1/2" : "bottom-[calc(80px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] left-1/2 -translate-x-1/2" : chromeVisible ? "bottom-[calc(72px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] left-1/2 -translate-x-1/2" : "bottom-[calc(18px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] left-1/2 -translate-x-1/2"} ${isSelectionDragging ? "opacity-0 translate-y-1.5 pointer-events-none" : "opacity-100 translate-y-0"}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			role: "group",
			"aria-label": "Drag to move floating selection window",
			title: "Drag to move window (double-tap to re-anchor)",
			"data-testid": "selection-window-drag-handle",
			onPointerDown: handleDragPointerDown,
			onDoubleClick: resetPosition,
			className: "flex flex-col gap-1 cursor-grab active:cursor-grabbing touch-none select-none",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex justify-center pt-0.5",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-9 h-1 rounded-full bg-[var(--vade-border-strong)] eink:bg-black eink-dark:bg-white opacity-70" })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2 min-w-0",
				children: [useLandscapeCompactComposer ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 min-w-0 flex-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GripHorizontal, {
							className: "w-3.5 h-3.5 text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white shrink-0",
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setShowNoteComposer(false),
							"aria-label": "Back to selection actions",
							className: SUBTLE_CHIP_CLASS,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, {
								className: "w-3.5 h-3.5 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Actions" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							dir: "auto",
							className: "text-[11px] text-[var(--vade-ink-muted)] eink:text-neutral-800 eink-dark:text-neutral-300 truncate min-w-0 text-start",
							children: selectedText
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GripHorizontal, {
						className: "w-3.5 h-3.5 text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white shrink-0 mr-0.5",
						"aria-hidden": "true"
					}), Object.keys(HIGHLIGHT_STYLES).map((col) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-label": `Select ${HIGHLIGHT_STYLES[col].label} highlight color`,
						onClick: () => onSelectColor(col),
						className: `w-6 h-6 sm:w-7 sm:h-7 rounded-full ${HIGHLIGHT_STYLES[col].swatch} border border-black/15 dark:border-white/20 eink:border-black/60 eink-dark:border-white/70 transition-transform ${highlightColor === col ? "ring-2 ring-[var(--vade-ink)] ring-offset-2 ring-offset-[var(--vade-surface-card)] eink:ring-black eink:ring-offset-white eink-dark:ring-white eink-dark:ring-offset-black scale-105" : "opacity-85 hover:opacity-100"}`
					}, col))]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5 shrink-0",
					children: [useLandscapeCompactComposer && Object.keys(HIGHLIGHT_STYLES).map((col) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-label": `Select ${HIGHLIGHT_STYLES[col].label} highlight color`,
						onClick: () => onSelectColor(col),
						className: `w-5 h-5 rounded-full ${HIGHLIGHT_STYLES[col].swatch} border border-black/15 dark:border-white/20 transition-transform ${highlightColor === col ? "ring-2 ring-[var(--vade-ink)] ring-offset-1 ring-offset-[var(--vade-surface-card)] eink:ring-black eink:ring-offset-white eink-dark:ring-white eink-dark:ring-offset-black scale-110" : "opacity-80 hover:opacity-100"}`
					}, col)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-label": "Dismiss selection actions",
						onClick: onDismiss,
						className: "relative before:content-[''] before:absolute before:-inset-1 min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[var(--vade-ink-muted)] hover:text-[var(--vade-ink)] hover:bg-[var(--vade-surface-hover)] eink:text-black eink:hover:bg-neutral-100 eink-dark:text-white eink-dark:hover:bg-neutral-900 shrink-0 transition-colors",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				})]
			})]
		}), useLandscapeCompactComposer ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: handleSaveNoteHighlight,
			className: "space-y-1.5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UnifiedMarkdownEditor, {
				editorKey: `pdf-sel-${selectedText.slice(0, 32)}`,
				density: "floating",
				defaultMode: "edit",
				value: noteDraft,
				onChange: setNoteDraft,
				textareaRef: noteInputRef,
				autoFocus: true,
				rows: 2,
				onSubmitShortcut: () => handleSaveNoteHighlight(),
				testIdPrefix: "selection-note-md",
				placeholder: "Write note or clinical pearl (/ for templates & callouts)…"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-end gap-1.5",
				children: [onSendToStudyNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					"data-testid": "page-select-send-to-note",
					"aria-label": "Send note and citation to Study Note",
					onClick: handleSendDraftToStudyNote,
					className: `${SUBTLE_CHIP_CLASS} min-h-[34px]`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
						className: "w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-current eink-dark:text-current shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Study Note" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "submit",
					"data-testid": "selection-save-note-btn",
					className: `${PRIMARY_BTN_CLASS} justify-center min-h-[34px]`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
						className: "w-3.5 h-3.5 shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Save Note" })]
				})]
			})]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: showNoteComposer ? "flex items-center gap-1.5 flex-nowrap overflow-x-auto overscroll-x-contain vade-no-scrollbar py-0.5" : "flex items-center gap-1.5 flex-wrap",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => onHighlight(),
					className: SECONDARY_BTN_CLASS,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Highlighter, {
						className: "w-3.5 h-3.5 text-amber-600 dark:text-amber-400 eink:text-current eink-dark:text-current shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Highlight" })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => onUnderline(),
					className: SECONDARY_BTN_CLASS,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Underline, {
						className: "w-3.5 h-3.5 text-sky-600 dark:text-sky-400 eink:text-current eink-dark:text-current shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Underline" })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					"data-testid": "selection-inline-note-btn",
					"aria-expanded": showNoteComposer,
					onClick: () => setShowNoteComposer((open) => !open),
					className: showNoteComposer ? ACTIVE_BTN_CLASS : SECONDARY_BTN_CLASS,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StickyNote, {
						className: "w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-current eink-dark:text-current shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "+ Note" })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: onCreateCard,
					className: PRIMARY_BTN_CLASS,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquarePlus, {
						className: "w-3.5 h-3.5 shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "+ Card" })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					"data-testid": "page-select-compare",
					onClick: onCompare,
					className: SECONDARY_BTN_CLASS,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Library, {
						className: "w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-current eink-dark:text-current shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Compare" })]
				}),
				onListen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					"data-testid": "page-select-listen",
					"aria-label": isSpeaking ? "Stop reading selection aloud" : "Read selection aloud",
					"aria-pressed": isSpeaking,
					onClick: onListen,
					className: isSpeaking ? ACTIVE_BTN_CLASS : SECONDARY_BTN_CLASS,
					children: [isSpeaking ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, {
						className: "w-3.5 h-3.5 shrink-0",
						"aria-hidden": "true"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {
						className: "w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-current eink-dark:text-current shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isSpeaking ? "Stop" : "Listen" })]
				}),
				onAddSpeechRule && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					"data-testid": "page-select-add-rule",
					"aria-label": "Add pronunciation reading rule for selected text",
					onClick: onAddSpeechRule,
					className: SECONDARY_BTN_CLASS,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AudioLines, {
						className: "w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-current eink-dark:text-current shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "+ Rule" })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-label": "Copy selected text",
					onClick: onCopy,
					className: "relative before:content-[''] before:absolute before:-inset-1 inline-flex items-center justify-center min-h-[34px] min-w-[34px] rounded-lg text-[var(--vade-ink-muted)] hover:text-[var(--vade-ink)] hover:bg-[var(--vade-surface-hover)] border border-transparent eink:border-black eink:text-black eink:hover:bg-black eink:hover:text-white eink-dark:border-white eink-dark:text-white eink-dark:hover:bg-white eink-dark:hover:text-black shrink-0 transition-colors",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-3.5 h-3.5" })
				})
			]
		}), showNoteComposer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: handleSaveNoteHighlight,
			className: "pt-1.5 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white/40 flex flex-col gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UnifiedMarkdownEditor, {
				editorKey: `pdf-sel-${selectedText.slice(0, 32)}`,
				density: "floating",
				defaultMode: "edit",
				value: noteDraft,
				onChange: setNoteDraft,
				textareaRef: noteInputRef,
				autoFocus: true,
				onSubmitShortcut: () => handleSaveNoteHighlight(),
				testIdPrefix: "selection-note-md",
				placeholder: "Add note, / for callouts & templates, or build a table…"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-end gap-1.5",
				children: [onSendToStudyNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					"data-testid": "page-select-send-to-note",
					"aria-label": "Send selected passage and note draft to Study Note",
					onClick: handleSendDraftToStudyNote,
					className: `${SUBTLE_CHIP_CLASS} min-h-[34px]`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
						className: "w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-current eink-dark:text-current shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Study Note" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "submit",
					"data-testid": "selection-save-note-btn",
					className: PRIMARY_BTN_CLASS,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
						className: "w-3.5 h-3.5 shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Save Note" })]
				})]
			})]
		})] })]
	});
};
// src/hooks/useReaderAnnotationHistory.ts
/**
* Manages the PDF reader's undo/redo annotation stack, keeping mutation
* replay, selection cleanup, and toast feedback encapsulated outside PdfReaderView.
*/
function useReaderAnnotationHistory({ onAddAnnotation, onUpdateAnnotation, onDeleteAnnotation, setActiveAnnotNoteId, setReflowSelectedAnnot, flashNotice }) {
	const [annotHistory, setAnnotHistory] = (0, import_react.useState)(EMPTY_ANNOTATION_HISTORY);
	const annotHistoryRef = (0, import_react.useRef)(annotHistory);
	annotHistoryRef.current = annotHistory;
	const pushHistoryAction = (0, import_react.useCallback)((action) => {
		setAnnotHistory((prev) => {
			const next = pushAnnotationAction(prev, action);
			annotHistoryRef.current = next;
			return next;
		});
	}, []);
	const resetAnnotationHistory = (0, import_react.useCallback)(() => {
		annotHistoryRef.current = EMPTY_ANNOTATION_HISTORY;
		setAnnotHistory(EMPTY_ANNOTATION_HISTORY);
	}, []);
	const applyAnnotationHistoryMutation = (0, import_react.useCallback)((action, direction) => {
		if (action.type === "add") {
			if (direction === "undo") {
				onDeleteAnnotation(action.ann.id);
				setActiveAnnotNoteId((prev) => prev === action.ann.id ? null : prev);
				setReflowSelectedAnnot((prev) => prev?.id === action.ann.id ? null : prev);
			} else onAddAnnotation(action.ann);
		} else if (action.type === "add-batch") {
			const ids = new Set(action.anns.map((a) => a.id));
			if (direction === "undo") {
				for (const ann of action.anns) onDeleteAnnotation(ann.id);
				setActiveAnnotNoteId((prev) => prev && ids.has(prev) ? null : prev);
				setReflowSelectedAnnot((prev) => prev && ids.has(prev.id) ? null : prev);
			} else for (const ann of action.anns) onAddAnnotation(ann);
		} else if (action.type === "delete") {
			if (direction === "undo") onAddAnnotation(action.ann);
			else {
				onDeleteAnnotation(action.ann.id);
				setActiveAnnotNoteId((prev) => prev === action.ann.id ? null : prev);
				setReflowSelectedAnnot((prev) => prev?.id === action.ann.id ? null : prev);
			}
		} else {
			const targetAnn = direction === "undo" ? action.before : action.after;
			onUpdateAnnotation(targetAnn);
			setReflowSelectedAnnot((prev) => prev?.id === targetAnn.id ? targetAnn : prev);
		}
		flashNotice(describeAnnotationHistoryStep(action, direction));
	}, [
		onAddAnnotation,
		onDeleteAnnotation,
		onUpdateAnnotation,
		setActiveAnnotNoteId,
		setReflowSelectedAnnot,
		flashNotice
	]);
	const handleUndoAnnotation = (0, import_react.useCallback)(() => {
		const { action, next } = popUndoAnnotationAction(annotHistoryRef.current);
		if (!action) return;
		annotHistoryRef.current = next;
		setAnnotHistory(next);
		applyAnnotationHistoryMutation(action, "undo");
	}, [applyAnnotationHistoryMutation]);
	const handleRedoAnnotation = (0, import_react.useCallback)(() => {
		const { action, next } = popRedoAnnotationAction(annotHistoryRef.current);
		if (!action) return;
		annotHistoryRef.current = next;
		setAnnotHistory(next);
		applyAnnotationHistoryMutation(action, "redo");
	}, [applyAnnotationHistoryMutation]);
	const undoAnnotRef = (0, import_react.useRef)(handleUndoAnnotation);
	undoAnnotRef.current = handleUndoAnnotation;
	const redoAnnotRef = (0, import_react.useRef)(handleRedoAnnotation);
	redoAnnotRef.current = handleRedoAnnotation;
	return {
		annotHistory,
		setAnnotHistory,
		annotHistoryRef,
		canUndoAnnot: annotHistory.undo.length > 0,
		canRedoAnnot: annotHistory.redo.length > 0,
		pushHistoryAction,
		resetAnnotationHistory,
		handleUndoAnnotation,
		handleRedoAnnotation,
		undoAnnotRef,
		redoAnnotRef
	};
}
// src/components/reader/ReaderSpreadSecondaryPage.tsx
/**
* Renders the companion right-hand page in Optional 2-Page Landscape Spread mode on tablets/desktops,
* with full custom word-snap selection (double-tap, 320ms long-press + loupe, 1-swipe Highlight/Underline).
*/
var ReaderSpreadSecondaryPage = import_react.memo(({ pdfDoc, bookId, bookTitle, topicTitle, pageNumber, targetWidth, zoom, annotations, searchMatches, activeSearchMatchId, highlightColor, penStrokeWidth, tool = "read", activeSelectionPage = null, selectionClearNonce = 0, isEinkReader, isDarkEink = false, nightPaper, bionicReading, pacerEnabled = false, pacerChunkSize = 1, wordHighlightStyle = "pill", sentenceTrack = true, pacerActiveWordIndex = null, pacerCursorStore, onSelectAnnotation, onActivatePdfLink, onFocusPage, onEmbeddedAnnotsChange, onPacerPageWordsChange, onPacerSelectWord, onSelectionCommit, onSwipeAnnotationCommit, onSelectionDraggingChange }) => {
	const containerRef = (0, import_react.useRef)(null);
	const canvasRef = (0, import_react.useRef)(null);
	const swipeOverlayRef = (0, import_react.useRef)(null);
	const selectionOverlayRef = (0, import_react.useRef)(null);
	const [viewport, setViewport] = (0, import_react.useState)(null);
	const viewportRef = (0, import_react.useRef)(null);
	viewportRef.current = viewport;
	const [embeddedAnnots, setEmbeddedAnnots] = (0, import_react.useState)([]);
	const [links, setLinks] = (0, import_react.useState)([]);
	const [textVersion, setTextVersion] = (0, import_react.useState)(0);
	const [bitmapRevision, setBitmapRevision] = (0, import_react.useState)(0);
	const [pacerWords, setPacerWords] = (0, import_react.useState)([]);
	const eagerHydrateRef = (0, import_react.useRef)(Boolean(pacerEnabled || bionicReading?.enabled));
	eagerHydrateRef.current = Boolean(pacerEnabled || bionicReading?.enabled);
	const pageTextItemsRef = (0, import_react.useRef)([]);
	const spatialIndexCacheRef = (0, import_react.useRef)(null);
	const longPressTimerRef = (0, import_react.useRef)(null);
	const longPressOriginRef = (0, import_react.useRef)(null);
	const activeSwipePointerRef = (0, import_react.useRef)(null);
	const suppressNextTapUntilRef = (0, import_react.useRef)(0);
	const suppressNextDoubleClickUntilRef = (0, import_react.useRef)(0);
	const lastTapRef = (0, import_react.useRef)(null);
	const nativeAndroid = (0, import_react.useMemo)(() => isNativeAndroid(), []);
	const cancelPendingLongPress = (0, import_react.useCallback)(() => {
		if (longPressTimerRef.current !== null) {
			window.clearTimeout(longPressTimerRef.current);
			longPressTimerRef.current = null;
		}
		longPressOriginRef.current = null;
	}, []);
	(0, import_react.useEffect)(() => {
		return () => {
			cancelPendingLongPress();
			const c = canvasRef.current;
			if (c) {
				c.width = 0;
				c.height = 0;
			}
		};
	}, [cancelPendingLongPress]);
	(0, import_react.useEffect)(() => {
		if (activeSelectionPage !== pageNumber && selectionOverlayRef.current?.isActive()) selectionOverlayRef.current.clear();
	}, [
		activeSelectionPage,
		pageNumber,
		selectionClearNonce
	]);
	const visibleAnnots = (0, import_react.useMemo)(() => {
		const local = annotations.filter((a) => a.pageNumber === pageNumber);
		return [...embeddedAnnots, ...local];
	}, [
		annotations,
		embeddedAnnots,
		pageNumber
	]);
	const getSpatialIndex = (0, import_react.useCallback)(() => {
		const vp = viewportRef.current;
		const pdfWidth = vp?.pdfWidth ?? 612;
		const pdfHeight = vp?.pdfHeight ?? 792;
		const items = pageTextItemsRef.current;
		const cached = spatialIndexCacheRef.current;
		if (cached && cached.itemsRef === items && cached.pdfWidth === pdfWidth && cached.pdfHeight === pdfHeight && cached.bookTitle === bookTitle && cached.topicTitle === topicTitle) return cached.index;
		const index = buildPageWordSpatialIndex(items, pdfWidth, {
			pdfHeight,
			bookTitle,
			topicTitle
		});
		spatialIndexCacheRef.current = {
			itemsRef: items,
			pdfWidth,
			pdfHeight,
			bookTitle,
			topicTitle,
			index
		};
		return index;
	}, [bookTitle, topicTitle]);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		let renderTask = null;
		let hydrateTimer = null;
		setEmbeddedAnnots([]);
		setLinks([]);
		setTextVersion(0);
		setPacerWords([]);
		pageTextItemsRef.current = [];
		spatialIndexCacheRef.current = null;
		selectionOverlayRef.current?.clear();
		onEmbeddedAnnotsChange?.([]);
		(async () => {
			let page = null;
			try {
				page = await pdfDoc.getPage(pageNumber);
				if (cancelled) return;
				const baseViewport = page.getViewport({ scale: 1 });
				const effectiveScale = Math.max(.45, targetWidth / baseViewport.width) * zoom;
				const vp = page.getViewport({ scale: effectiveScale });
				const dpr = computeSafeCanvasDpr(vp.width, vp.height, window.devicePixelRatio || 1, nativeAndroid ? 6e6 : 8e6, { maxDpr: 2 });
				const canvas = canvasRef.current;
				if (!canvas || cancelled) return;
				canvas.width = Math.max(1, Math.floor(vp.width * dpr));
				canvas.height = Math.max(1, Math.floor(vp.height * dpr));
				canvas.style.width = `${vp.width}px`;
				canvas.style.height = `${vp.height}px`;
				const ctx = canvas.getContext("2d");
				if (!ctx) return;
				ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
				ctx.clearRect(0, 0, vp.width, vp.height);
				renderTask = page.render({
					canvasContext: ctx,
					viewport: vp,
					canvas
				});
				await renderTask.promise;
				if (cancelled) return;
				setBitmapRevision((v) => v + 1);
				setViewport({
					width: vp.width,
					height: vp.height,
					scale: effectiveScale,
					pdfWidth: baseViewport.width,
					pdfHeight: baseViewport.height
				});
				hydrateTimer = window.setTimeout(() => {
					(async () => {
						if (cancelled) return;
						let metaPage = null;
						try {
							metaPage = await pdfDoc.getPage(pageNumber);
							if (cancelled) return;
							const metaBaseVp = metaPage.getViewport({ scale: 1 });
							const [emb, pageLinks, textContent] = await Promise.all([
								readEmbeddedPdfAnnotations(metaPage, bookId, pageNumber),
								readPageInternalLinks(pdfDoc, metaPage, pageNumber),
								metaPage.getTextContent()
							]);
							if (cancelled) return;
							setEmbeddedAnnots(emb);
							setLinks(pageLinks);
							pageTextItemsRef.current = extractCanonicalPositionedTextItems(metaBaseVp, textContent.items);
							spatialIndexCacheRef.current = null;
							setTextVersion((v) => v + 1);
							onEmbeddedAnnotsChange?.(emb);
						} catch {} finally {
							metaPage?.cleanup();
						}
					})();
				}, eagerHydrateRef.current ? 16 : 280);
			} catch {} finally {
				page?.cleanup();
			}
		})();
		return () => {
			cancelled = true;
			if (hydrateTimer !== null) window.clearTimeout(hydrateTimer);
			renderTask?.cancel();
		};
	}, [
		pdfDoc,
		bookId,
		pageNumber,
		targetWidth,
		zoom,
		nativeAndroid,
		onEmbeddedAnnotsChange
	]);
	(0, import_react.useEffect)(() => {
		if (!(pacerEnabled || Boolean(bionicReading?.enabled)) || !viewport) {
			setPacerWords([]);
			return;
		}
		if (textVersion === 0) return;
		const words = getSpatialIndex().words;
		setPacerWords(words);
		if (pacerEnabled || bionicReading?.enabled) onPacerPageWordsChange?.(pageNumber, words);
	}, [
		pacerEnabled,
		bionicReading?.enabled,
		textVersion,
		viewport,
		pageNumber,
		getSpatialIndex,
		onPacerPageWordsChange
	]);
	(0, import_react.useEffect)(() => {
		const el = containerRef.current;
		if (!el) return;
		const onTouchMove = (e) => {
			if (e.touches.length === 1 && selectionOverlayRef.current?.isDragging()) e.preventDefault();
		};
		el.addEventListener("touchmove", onTouchMove, { passive: false });
		return () => el.removeEventListener("touchmove", onTouchMove);
	}, []);
	const isSwipeTool = tool === "highlight" || tool === "underline";
	(0, import_react.useEffect)(() => {
		const overlay = swipeOverlayRef.current;
		if (!overlay || !isSwipeTool) return;
		const preventTouch = (e) => {
			if (e.touches.length === 1) e.preventDefault();
		};
		overlay.addEventListener("touchstart", preventTouch, { passive: false });
		overlay.addEventListener("touchmove", preventTouch, { passive: false });
		return () => {
			overlay.removeEventListener("touchstart", preventTouch);
			overlay.removeEventListener("touchmove", preventTouch);
		};
	}, [isSwipeTool]);
	const handleSelectionCommit = (0, import_react.useCallback)((draft) => {
		onSelectionCommit?.(draft ? {
			...draft,
			pageNumber
		} : null);
	}, [onSelectionCommit, pageNumber]);
	const handleSwipeCommit = (0, import_react.useCallback)((kind, draft) => {
		onSwipeAnnotationCommit?.(kind, {
			...draft,
			pageNumber
		});
	}, [onSwipeAnnotationCommit, pageNumber]);
	const handleDraggingChange = (0, import_react.useCallback)((dragging) => {
		if (!dragging) suppressNextTapUntilRef.current = Date.now() + 420;
		onSelectionDraggingChange?.(dragging);
	}, [onSelectionDraggingChange]);
	const handleSurfacePointerDown = (e) => {
		if (tool !== "read" || !viewportRef.current) return;
		if (e.target?.closest("button, a, input, textarea, [data-selection-handle]")) return;
		if (e.pointerType === "mouse" && e.button !== 0) return;
		cancelPendingLongPress();
		const pointerId = e.pointerId;
		const startX = e.clientX;
		const startY = e.clientY;
		longPressOriginRef.current = {
			pointerId,
			clientX: startX,
			clientY: startY
		};
		longPressTimerRef.current = window.setTimeout(() => {
			longPressTimerRef.current = null;
			const origin = longPressOriginRef.current;
			longPressOriginRef.current = null;
			if (!origin || origin.pointerId !== pointerId) return;
			const rect = containerRef.current?.getBoundingClientRect();
			if (!rect) return;
			if (selectionOverlayRef.current?.startLongPressWordSelection(pointerId, origin.clientX, origin.clientY, rect)) suppressNextTapUntilRef.current = Date.now() + 550;
		}, 320);
	};
	const handleSurfacePointerMove = (e) => {
		const origin = longPressOriginRef.current;
		if (!origin || origin.pointerId !== e.pointerId) return;
		if (Math.hypot(e.clientX - origin.clientX, e.clientY - origin.clientY) > 10) cancelPendingLongPress();
	};
	const handleSurfacePointerEnd = (e) => {
		if (longPressOriginRef.current?.pointerId === e.pointerId) cancelPendingLongPress();
	};
	const activateWordSnapOrFocus = (clientX, clientY) => {
		cancelPendingLongPress();
		if (tool === "read" && viewportRef.current && containerRef.current) {
			const rect = containerRef.current.getBoundingClientRect();
			const relX = Math.max(0, Math.min(rect.width, clientX - rect.left));
			const relY = Math.max(0, Math.min(rect.height, clientY - rect.top));
			const pdfX = relX / viewportRef.current.scale;
			const pdfY = viewportRef.current.pdfHeight - relY / viewportRef.current.scale;
			if (selectionOverlayRef.current?.selectWordAtPdfPoint(pdfX, pdfY, 22)) {
				suppressNextTapUntilRef.current = Date.now() + 450;
				return;
			}
		}
		onFocusPage(pageNumber);
	};
	const handleDoubleClick = (e) => {
		e.stopPropagation();
		if (e.target?.closest("button, a, [data-selection-handle]")) return;
		if (Date.now() < suppressNextDoubleClickUntilRef.current) return;
		lastTapRef.current = null;
		activateWordSnapOrFocus(e.clientX, e.clientY);
	};
	const handleSurfaceClick = (e) => {
		if (Date.now() < suppressNextTapUntilRef.current) {
			e.stopPropagation();
			return;
		}
		if (e.target?.closest("button, a, [data-selection-handle]")) {
			e.stopPropagation();
			return;
		}
		const now = Date.now();
		const prevTap = lastTapRef.current;
		if (prevTap !== null && now - prevTap.time <= 320 && Math.hypot(e.clientX - prevTap.x, e.clientY - prevTap.y) <= 44) {
			e.stopPropagation();
			lastTapRef.current = null;
			suppressNextDoubleClickUntilRef.current = now + 450;
			activateWordSnapOrFocus(e.clientX, e.clientY);
			return;
		}
		lastTapRef.current = {
			time: now,
			x: e.clientX,
			y: e.clientY
		};
		if (selectionOverlayRef.current?.isActive()) {
			e.stopPropagation();
			selectionOverlayRef.current.clear();
			onSelectionCommit?.(null);
			return;
		}
		if (pacerEnabled && tool === "read" && onPacerSelectWord && viewportRef.current && containerRef.current && pacerWords.length > 0) {
			const rect = containerRef.current.getBoundingClientRect();
			const relX = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
			const relY = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
			const pdfX = relX / viewportRef.current.scale;
			const pdfY = viewportRef.current.pdfHeight - relY / viewportRef.current.scale;
			const hit = hitTestWordAtPdfPoint(pacerWords, pdfX, pdfY, { maxDistancePt: 22 });
			if (hit) {
				e.stopPropagation();
				onPacerSelectWord(pageNumber, hit.index);
			}
		}
	};
	const handleSwipePointerDown = (e) => {
		if (!isSwipeTool || !containerRef.current) return;
		if (e.pointerType === "mouse" && e.button !== 0) return;
		e.stopPropagation();
		e.preventDefault();
		const rect = containerRef.current.getBoundingClientRect();
		if (selectionOverlayRef.current?.startSwipeSelection(tool, e.pointerId, e.clientX, e.clientY, rect)) {
			activeSwipePointerRef.current = e.pointerId;
			try {
				e.currentTarget.setPointerCapture(e.pointerId);
			} catch {}
		}
	};
	const handleSwipePointerMove = (e) => {
		if (activeSwipePointerRef.current !== e.pointerId) return;
		e.stopPropagation();
		e.preventDefault();
		selectionOverlayRef.current?.updateSwipeSelection(e.pointerId, e.clientX, e.clientY);
	};
	const handleSwipePointerEnd = (e) => {
		if (activeSwipePointerRef.current !== e.pointerId) return;
		e.stopPropagation();
		activeSwipePointerRef.current = null;
		try {
			if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
		} catch {}
		selectionOverlayRef.current?.finishSwipeSelection(e.pointerId);
		suppressNextTapUntilRef.current = Date.now() + 450;
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: containerRef,
		"data-testid": "pdf-spread-secondary-page",
		"data-page-number": pageNumber,
		onPointerDown: handleSurfacePointerDown,
		onPointerMove: handleSurfacePointerMove,
		onPointerUp: handleSurfacePointerEnd,
		onPointerCancel: handleSurfacePointerEnd,
		onDoubleClick: handleDoubleClick,
		onClick: handleSurfaceClick,
		onContextMenu: (e) => {
			if (nativeAndroid || selectionOverlayRef.current?.isActive()) e.preventDefault();
		},
		className: `relative isolate shrink-0 rounded-sm select-none ${isDarkEink ? "box-content bg-black border border-white" : isEinkReader ? "box-content bg-white border border-black" : nightPaper ? "bg-[#1C1F22] shadow-md" : "bg-white shadow-md"}`,
		style: viewport ? {
			width: `${viewport.width}px`,
			height: `${viewport.height}px`
		} : {
			minHeight: "72dvh",
			width: `${Math.max(320, Math.floor(targetWidth))}px`
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
				ref: canvasRef,
				className: `block ${isDarkEink ? "vade-pdf-eink-dark-paper" : isEinkReader ? "vade-pdf-eink-paper" : nightPaper ? "vade-pdf-night-paper" : ""}`
			}),
			viewport && bionicReading?.enabled && pacerWords.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderPdfBionicOverlay, {
				pageViewport: viewport,
				pdfCanvasRef: canvasRef,
				words: pacerWords,
				bionicConfig: bionicReading,
				paperMode: isDarkEink ? "eink-dark" : isEinkReader ? "eink" : nightPaper ? "night" : "paper",
				bitmapRevision,
				pacerEnabled,
				pacerActiveWordIndex,
				pacerCursorStore,
				pageNumber,
				pacerChunkSize
			}),
			viewport && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderAnnotationLayer, {
				pageViewport: viewport,
				annotations: visibleAnnots,
				searchMatches,
				activeSearchMatchId,
				pageLinks: links,
				liveInkStroke: null,
				highlightColor,
				penStrokeWidth,
				tool,
				isEinkReader,
				isDarkEink,
				nightPaper,
				onSelectAnnotation,
				onActivatePdfLink
			}),
			viewport && pacerEnabled && pacerWords.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderPdfWordGlowOverlay, {
				pageViewport: viewport,
				words: pacerWords,
				activeWordIndex: pacerActiveWordIndex,
				pacerCursorStore,
				pageNumber,
				enabled: pacerEnabled,
				chunkSize: pacerChunkSize,
				highlightStyle: wordHighlightStyle,
				sentenceTrack,
				paperMode: isDarkEink ? "eink-dark" : isEinkReader ? "eink" : nightPaper ? "night" : "paper"
			}),
			viewport && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderSelectionOverlay, {
				ref: selectionOverlayRef,
				pageViewport: viewport,
				pageContainerRef: containerRef,
				pdfCanvasRef: canvasRef,
				getSpatialIndex,
				highlightColor,
				isEinkReader,
				isDarkEink,
				nightPaper,
				onSelectionCommit: handleSelectionCommit,
				onSwipeAnnotationCommit: handleSwipeCommit,
				onDraggingChange: handleDraggingChange
			}),
			isSwipeTool && viewport && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				ref: swipeOverlayRef,
				"data-testid": "pdf-spread-secondary-drag-overlay",
				onPointerDown: handleSwipePointerDown,
				onPointerMove: handleSwipePointerMove,
				onPointerUp: handleSwipePointerEnd,
				onPointerCancel: handleSwipePointerEnd,
				onClick: (e) => e.stopPropagation(),
				className: "absolute inset-0 z-20 cursor-crosshair touch-none"
			})
		]
	});
});
ReaderSpreadSecondaryPage.displayName = "ReaderSpreadSecondaryPage";
// src/components/reader/ReaderBottomDock.tsx
/**
* Slim auto-hiding 56px Reader Bottom Action Bar:
* Dedicates full width to high-frequency clinical study actions
* (Highlight, Pen, Focus Ruler, Mark Topic Done, Compare, Bookmarks, Tools).
*/
var ReaderBottomDock = import_react.memo(({ visible, tool, readerHandedness = "right", bookmarkCount = 0, isCurrentPageBookmarked = false, readingRulerEnabled, hasCurrentTopic, isCurrentTopicCompleted, showToolsSheet, toolsTriggerRef, isEinkReader, isDarkEink, totalPages, spreadPair, onQuickToggleAnnotate, onQuickTogglePen, onToggleReadingRuler, onToggleCompleteCurrentTopic, onOpenCrossLookup, studyNotesDrawerOpen = false, onToggleStudyNotesDrawer, onToggleBookmarks, onToggleToolsSheet }) => {
	const safeTotal = Math.max(1, totalPages);
	const isLeftHanded = readerHandedness === "left";
	const isHighlighting = tool === "highlight" || tool === "underline" || tool === "snip";
	const isPenActive = tool === "pen";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [isEinkReader && !visible && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		"data-testid": "eink-minimal-folio",
		className: `pointer-events-none fixed bottom-[calc(0.5rem+max(0px,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] right-3 z-20 px-2.5 py-0.5 rounded-lg text-[11px] font-mono-num border ${isDarkEink ? "bg-black border-white text-white" : "bg-white border-black text-black"}`,
		children: formatSpreadPageLabel(spreadPair, safeTotal)
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
		"aria-hidden": !visible,
		"data-testid": "pdf-bottom-toolbar",
		"data-handedness": readerHandedness,
		className: `absolute bottom-0 inset-x-0 z-30 px-2.5 sm:px-4 pt-1.5 pb-safe bg-[var(--vade-surface-bar)] eink:bg-white eink-dark:bg-black backdrop-blur-md border-t border-[var(--vade-border-subtle)] eink:border-t-[1.5px] eink:border-black eink-dark:border-t-[1.5px] eink-dark:border-white overflow-hidden transition-transform duration-200 ease-out ${visible ? "translate-y-0" : "translate-y-full pointer-events-none"}`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
			"aria-label": "Reader quick actions",
			className: `mx-auto max-w-4xl min-h-[44px] flex items-center gap-1.5 sm:gap-2 ${isLeftHanded ? "flex-row-reverse" : "flex-row"}`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 min-w-0 overflow-x-auto vade-no-scrollbar touch-pan-x flex items-center gap-1 sm:gap-1.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"aria-label": isHighlighting ? "Exit highlight mode" : "Highlight tool",
						"aria-pressed": isHighlighting,
						"data-testid": "dock-annotate-btn",
						onClick: onQuickToggleAnnotate,
						className: `shrink-0 sm:flex-1 min-h-[40px] sm:min-h-[36px] min-w-[58px] px-2.5 sm:px-3.5 py-1.5 rounded-lg flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-medium whitespace-nowrap transition-colors ${isHighlighting ? "bg-amber-500/20 text-amber-900 dark:text-amber-300 eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black font-semibold" : "text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Highlighter, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "leading-none",
							children: "Highlight"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"aria-label": isPenActive ? "Exit pen tool" : "Freehand pen tool",
						"aria-pressed": isPenActive,
						"data-testid": "dock-pen-btn",
						onClick: onQuickTogglePen,
						className: `shrink-0 sm:flex-1 min-h-[40px] sm:min-h-[36px] min-w-[56px] px-2.5 sm:px-3.5 py-1.5 rounded-lg flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-medium whitespace-nowrap transition-colors ${isPenActive ? "bg-[var(--vade-accent-tint)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black font-semibold" : "text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenTool, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "leading-none",
							children: "Pen"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"aria-label": readingRulerEnabled ? "Turn off focus reading ruler" : "Turn on focus reading ruler",
						"aria-pressed": readingRulerEnabled,
						"data-testid": "dock-ruler-btn",
						onClick: onToggleReadingRuler,
						className: `shrink-0 sm:flex-1 min-h-[40px] sm:min-h-[36px] min-w-[56px] px-2.5 sm:px-3.5 py-1.5 rounded-lg flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-medium whitespace-nowrap transition-colors ${readingRulerEnabled ? "bg-[var(--vade-accent-tint)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black font-semibold" : "text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanLine, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "leading-none",
							children: "Ruler"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: !hasCurrentTopic,
						"aria-label": !hasCurrentTopic ? "No mapped study topic on this page" : isCurrentTopicCompleted ? "Topic marked complete. Tap to mark unread" : "Mark current topic complete",
						"aria-pressed": hasCurrentTopic ? isCurrentTopicCompleted : void 0,
						"data-testid": "dock-complete-topic-btn",
						onClick: onToggleCompleteCurrentTopic,
						className: `shrink-0 sm:flex-1 min-h-[40px] sm:min-h-[36px] min-w-[60px] px-2.5 sm:px-3.5 py-1.5 rounded-lg flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-medium whitespace-nowrap transition-colors disabled:opacity-35 ${hasCurrentTopic && isCurrentTopicCompleted ? "bg-[var(--vade-accent)] text-[var(--vade-on-accent)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black font-semibold" : "text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "leading-none",
							children: hasCurrentTopic && isCurrentTopicCompleted ? "Done" : "Complete"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-testid": "reader-bookmarks-btn",
						onClick: onToggleBookmarks,
						"aria-label": bookmarkCount > 0 ? `Bookmarks and pinned protocols (${bookmarkCount})` : "Bookmark this page",
						className: `shrink-0 sm:flex-1 min-h-[40px] sm:min-h-[36px] min-w-[64px] px-2.5 sm:px-3.5 py-1.5 rounded-lg flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-medium whitespace-nowrap transition-colors ${isCurrentPageBookmarked ? "bg-[var(--vade-accent-tint)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black font-semibold" : "text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-1 shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookmark, {
								className: `w-4 h-4 shrink-0 ${isCurrentPageBookmarked ? "fill-current" : ""}`,
								"aria-hidden": "true"
							}), bookmarkCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono-num text-[10px] sm:text-[11px] leading-none font-semibold",
								children: bookmarkCount
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "leading-none",
							children: "Bookmarks"
						})]
					}),
					onToggleStudyNotesDrawer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-testid": "dock-study-notes-btn",
						"aria-pressed": studyNotesDrawerOpen,
						"aria-label": studyNotesDrawerOpen ? "Close Quick Study Notes" : "Open Quick Study Notes",
						onClick: onToggleStudyNotesDrawer,
						className: `shrink-0 sm:flex-1 min-h-[40px] sm:min-h-[36px] min-w-[56px] px-2.5 sm:px-3.5 py-1.5 rounded-lg flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-medium whitespace-nowrap transition-colors ${studyNotesDrawerOpen ? "bg-[var(--vade-accent-tint)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black font-semibold" : "text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "leading-none",
							children: "Notes"
						})]
					}),
					onOpenCrossLookup && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-testid": "dock-cross-lookup-btn",
						onClick: onOpenCrossLookup,
						"aria-label": "Compare across textbooks",
						title: "Cross-Textbook Lookup",
						className: "shrink-0 sm:flex-1 min-h-[40px] sm:min-h-[36px] min-w-[60px] px-2.5 sm:px-3.5 py-1.5 rounded-lg flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-medium whitespace-nowrap text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15 transition-colors",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Library, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "leading-none",
							children: "Compare"
						})]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `shrink-0 ${isLeftHanded ? "pr-1.5 border-r border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white" : "pl-1.5 border-l border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white"}`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					ref: toolsTriggerRef,
					type: "button",
					"data-testid": "reader-tools-trigger",
					"aria-label": "Reader tools and display settings",
					"aria-haspopup": "dialog",
					"aria-expanded": showToolsSheet,
					onClick: onToggleToolsSheet,
					className: `shrink-0 min-h-[40px] sm:min-h-[36px] min-w-[58px] sm:min-w-[80px] px-3 sm:px-3.5 py-1.5 rounded-lg flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-colors ${showToolsSheet ? "bg-[var(--vade-accent)] text-[var(--vade-on-accent)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black" : "bg-slate-100/90 dark:bg-[#1B222B] eink:bg-white eink:border eink:border-black eink-dark:bg-black eink-dark:border eink-dark:border-white text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-slate-200/80 dark:hover:bg-[#232C37]"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, {
						className: "w-4 h-4 shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "leading-none",
						children: "Tools"
					})]
				})
			})]
		})
	})] });
});
ReaderBottomDock.displayName = "ReaderBottomDock";
// src/lib/virtualList.ts
/**
* Pure O(1) virtual scrolling range calculation for large textbook TOC outlines (500+ items).
*/
function computeVirtualWindow(input) {
	const totalCount = Math.max(0, Math.floor(input.totalCount));
	const itemHeight = Math.max(1, input.itemHeight);
	const containerHeight = Math.max(itemHeight, input.containerHeight);
	const overscan = Math.max(0, Math.floor(input.overscan ?? 4));
	const totalHeight = totalCount * itemHeight;
	if (totalCount === 0) return {
		startIndex: 0,
		endIndex: 0,
		offsetTop: 0,
		totalHeight: 0,
		visibleCount: 0
	};
	const clampedScroll = Math.max(0, Math.min(totalHeight, input.scrollTop));
	const rawStart = Math.floor(clampedScroll / itemHeight);
	const itemsInView = Math.ceil(containerHeight / itemHeight);
	const startIndex = Math.max(0, rawStart - overscan);
	const endIndex = Math.min(totalCount, rawStart + itemsInView + overscan + 1);
	return {
		startIndex,
		endIndex,
		offsetTop: startIndex * itemHeight,
		totalHeight,
		visibleCount: Math.max(0, endIndex - startIndex)
	};
}
// src/components/VirtualizedTocList.tsx
var ITEM_HEIGHT = 72;
var OVERSCAN = 4;
var VirtualizedTocList = ({ topics, visitedPages, activeTopicId, onSelectTopic, onToggleTopicComplete, onMarkTopicUnread }) => {
	const scrollRef = (0, import_react.useRef)(null);
	const [filterQuery, setFilterQuery] = (0, import_react.useState)("");
	const [scrollTop, setScrollTop] = (0, import_react.useState)(0);
	const [containerHeight, setContainerHeight] = (0, import_react.useState)(520);
	const tocIndex = (0, import_react.useMemo)(() => buildTocTreeIndex(topics), [topics]);
	const [expandedParentIds, setExpandedParentIds] = (0, import_react.useState)(() => computeInitialExpandedParentIds(tocIndex, activeTopicId));
	const treeSignatureRef = (0, import_react.useRef)("");
	const currentTreeSignature = `${topics[0]?.bookId ?? ""}:${topics.length}:${tocIndex.anyHasChildren}`;
	(0, import_react.useEffect)(() => {
		if (treeSignatureRef.current !== currentTreeSignature) {
			treeSignatureRef.current = currentTreeSignature;
			setExpandedParentIds(computeInitialExpandedParentIds(tocIndex, activeTopicId));
		}
	}, [
		currentTreeSignature,
		tocIndex,
		activeTopicId
	]);
	(0, import_react.useEffect)(() => {
		if (!activeTopicId || !tocIndex.anyHasChildren) return;
		const ancestors = getTocAncestorIds(activeTopicId, tocIndex.byId);
		if (ancestors.length === 0) return;
		setExpandedParentIds((prev) => {
			if (ancestors.every((id) => prev.has(id))) return prev;
			const next = new Set(prev);
			for (const id of ancestors) next.add(id);
			return next;
		});
	}, [activeTopicId, tocIndex]);
	const visibleRows = (0, import_react.useMemo)(() => computeVisibleTocRows(tocIndex, expandedParentIds, filterQuery), [
		tocIndex,
		expandedParentIds,
		filterQuery
	]);
	const toggleBranchExpanded = (parentId) => {
		setExpandedParentIds((prev) => {
			const next = new Set(prev);
			if (next.has(parentId)) next.delete(parentId);
			else next.add(parentId);
			return next;
		});
	};
	(0, import_react.useEffect)(() => {
		const el = scrollRef.current;
		if (!el) return;
		const measure = () => {
			if (el.clientHeight > 0) setContainerHeight(el.clientHeight);
		};
		measure();
		if (typeof ResizeObserver !== "undefined") {
			const ro = new ResizeObserver(measure);
			ro.observe(el);
			return () => ro.disconnect();
		}
	}, []);
	const lastScrolledTopicRef = (0, import_react.useRef)(void 0);
	(0, import_react.useEffect)(() => {
		if (!activeTopicId || filterQuery.trim()) return;
		if (lastScrolledTopicRef.current === activeTopicId) return;
		const el = scrollRef.current;
		if (!el) return;
		const idx = visibleRows.findIndex((r) => r.topic.id === activeTopicId);
		if (idx < 0) return;
		lastScrolledTopicRef.current = activeTopicId;
		const targetTop = Math.max(0, idx * ITEM_HEIGHT - Math.floor(el.clientHeight / 3));
		el.scrollTop = targetTop;
		setScrollTop(targetTop);
	}, [
		activeTopicId,
		filterQuery,
		visibleRows
	]);
	const virtualWindow = (0, import_react.useMemo)(() => computeVirtualWindow({
		totalCount: visibleRows.length,
		itemHeight: ITEM_HEIGHT,
		containerHeight,
		scrollTop,
		overscan: OVERSCAN
	}), [
		visibleRows.length,
		containerHeight,
		scrollTop
	]);
	const renderedRows = (0, import_react.useMemo)(() => visibleRows.slice(virtualWindow.startIndex, virtualWindow.endIndex), [
		visibleRows,
		virtualWindow.startIndex,
		virtualWindow.endIndex
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex-1 min-h-0 flex flex-col",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "px-4 py-2.5 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217]/70 eink:bg-white eink-dark:bg-black",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative flex items-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
						className: "w-3.5 h-3.5 text-slate-400 dark:text-slate-500 eink:text-black eink-dark:text-white absolute left-3 pointer-events-none",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "text",
						enterKeyHint: "search",
						value: filterQuery,
						onChange: (e) => {
							setFilterQuery(e.target.value);
							if (scrollRef.current) scrollRef.current.scrollTop = 0;
							setScrollTop(0);
						},
						placeholder: `Filter ${topics.length} sections...`,
						"aria-label": "Filter table of contents",
						className: "w-full min-h-[38px] pl-8 pr-9 rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-xs text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-[var(--vade-accent-ring)]"
					}),
					filterQuery && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-label": "Clear table of contents filter",
						onClick: () => {
							setFilterQuery("");
							if (scrollRef.current) scrollRef.current.scrollTop = 0;
							setScrollTop(0);
						},
						className: "absolute right-1 vade-icon-btn !w-7 !h-7",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" })
					})
				]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			ref: scrollRef,
			onScroll: (e) => setScrollTop(e.currentTarget.scrollTop),
			"data-testid": "virtualized-toc-list",
			"data-virtual-rendered-count": renderedRows.length,
			"data-virtual-total-count": visibleRows.length,
			className: "flex-1 min-h-0 overflow-y-auto overscroll-contain",
			children: visibleRows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-5 py-10 text-center text-xs text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-neutral-300",
				children: [
					"No sections match “",
					filterQuery,
					"”."
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				style: {
					height: `${virtualWindow.totalHeight}px`,
					position: "relative",
					width: "100%"
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					style: {
						transform: `translateY(${virtualWindow.offsetTop}px)`,
						position: "absolute",
						top: 0,
						left: 0,
						right: 0
					},
					children: renderedRows.map((row) => {
						const t = row.topic;
						const completionTarget = row.singleLeaf ?? (!t.isContainerNode ? t : null);
						const progressTarget = completionTarget ?? t;
						const progress = computeTopicProgress(progressTarget, visitedPages);
						const isCompleted = completionTarget !== null ? progress.state === "completed" : row.leafCount > 0 && row.completedLeafCount === row.leafCount;
						const hasActivity = completionTarget !== null ? hasTopicReadingActivity(completionTarget, visitedPages) : row.completedLeafCount > 0;
						const isInProgress = !isCompleted && hasActivity;
						const isActive = activeTopicId === t.id || row.singleLeaf !== null && activeTopicId === row.singleLeaf.id;
						const pageRangeLabel = t.endPage > t.startPage ? `pp. ${t.startPage}–${t.endPage}` : `p. ${t.startPage}`;
						const baseStatusLabel = t.excluded ? "Quarantined boilerplate" : t.isContainerNode && !row.singleLeaf && row.leafCount > 0 ? `${row.leafCount} ${row.leafCount === 1 ? "topic" : "topics"}${row.completedLeafCount > 0 ? ` · ${row.completedLeafCount} completed` : ""}` : isCompleted ? `Completed${progressTarget.confidence ? ` · ${progressTarget.confidence}` : ""}` : isInProgress ? `In progress · ${progress.totalPages} ${progress.totalPages === 1 ? "page" : "pages"}` : `${progress.totalPages} ${progress.totalPages === 1 ? "page" : "pages"}`;
						const displaySubject = t.subject ?? row.singleLeaf?.subject;
						const displaySubSections = t.subSections && t.subSections.length > 0 ? t.subSections : row.singleLeaf?.subSections;
						const statusSuffix = [displaySubject, displaySubSections && displaySubSections.length > 0 ? `${displaySubSections.length} subtopics` : void 0].filter(Boolean).join(" · ");
						const statusLabel = statusSuffix ? `${baseStatusLabel} · ${statusSuffix}` : baseStatusLabel;
						const indentPx = tocIndex.anyHasChildren ? Math.min(row.depth, 5) * 12 : 0;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							"data-testid": `toc-row-${t.id}`,
							"data-depth": row.depth,
							style: {
								height: `${ITEM_HEIGHT}px`,
								paddingLeft: `${12 + indentPx}px`
							},
							className: `w-full pr-3 sm:pr-4 flex items-center gap-1.5 border-b border-[var(--vade-border-subtle)] eink:border-black/40 eink-dark:border-white/30 transition-colors hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 ${t.excluded ? "opacity-50" : ""} ${isActive ? "bg-[var(--vade-accent-soft)] eink:bg-neutral-100 eink-dark:bg-neutral-900 font-semibold" : ""}`,
							children: [
								tocIndex.anyHasChildren && (row.hasChildren ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"data-testid": `toc-branch-toggle-${t.id}`,
									"aria-label": row.isExpanded ? `Collapse ${t.title}` : `Expand ${t.title}`,
									"aria-expanded": row.isExpanded,
									onClick: (e) => {
										e.stopPropagation();
										toggleBranchExpanded(t.id);
									},
									className: "vade-icon-btn !w-8 !h-8 shrink-0",
									children: row.isExpanded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
										className: "w-4 h-4",
										"aria-hidden": "true"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
										className: "w-4 h-4",
										"aria-hidden": "true"
									})
								}) : row.depth > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									className: "w-4 shrink-0 self-stretch border-l border-[var(--vade-border)] eink:border-black/35 eink-dark:border-white/35 ml-2"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									className: "w-2 shrink-0"
								})),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => onSelectTopic(row.singleLeaf ?? t),
									className: "min-w-0 flex-1 h-full py-2.5 pl-1 text-left flex flex-col justify-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2 min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-sm font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white truncate leading-snug",
											children: [isActive ? "▸ " : "", t.title]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "shrink-0 font-mono-num text-[11px] text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white",
											children: pageRangeLabel
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: `mt-0.5 text-xs truncate ${t.excluded ? "text-slate-400 dark:text-slate-500 eink:text-neutral-600 eink-dark:text-neutral-400" : isCompleted ? "text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white font-medium" : isInProgress ? "text-amber-700 dark:text-amber-400 eink:text-black eink-dark:text-white font-medium" : "text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300"}`,
										children: statusLabel
									})]
								}),
								!t.excluded && completionTarget && (isInProgress || isCompleted) && onMarkTopicUnread && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": `toc-unread-btn-${t.id}`,
									"aria-label": `Mark ${completionTarget.title} unread`,
									title: "Mark unread",
									onClick: (e) => {
										e.stopPropagation();
										onMarkTopicUnread(completionTarget);
									},
									className: "vade-btn-secondary !min-h-[30px] !px-2.5 !py-1 shrink-0 text-[11px]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Unread" })]
								}),
								!t.excluded && completionTarget && onToggleTopicComplete && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"data-testid": `toc-complete-toggle-${t.id}`,
									"aria-label": isCompleted ? `Mark ${completionTarget.title} unread` : `Mark ${completionTarget.title} complete`,
									"aria-pressed": isCompleted,
									onClick: (e) => {
										e.stopPropagation();
										onToggleTopicComplete(completionTarget);
									},
									className: `vade-icon-btn shrink-0 ${isCompleted ? "!text-[var(--vade-accent-muted)] eink:!text-black eink-dark:!text-white bg-[var(--vade-accent-soft)] eink:bg-neutral-100 eink-dark:bg-neutral-900" : "!text-slate-300 dark:!text-slate-600 eink:!text-neutral-500 eink-dark:!text-neutral-500 hover:!text-[var(--vade-accent-text)] eink:hover:!text-black eink-dark:hover:!text-white"}`,
									children: isCompleted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
										className: "w-5 h-5",
										"aria-hidden": "true"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Circle, {
										className: "w-5 h-5",
										"aria-hidden": "true"
									})
								})
							]
						}, t.id);
					})
				})
			})
		})]
	});
};
// src/components/ImageOcclusionEditor.tsx
var ImageOcclusionEditor = ({ imageUrl, imageSizeBytes, imageMimeType, masks, onChangeMasks, cardMode, onChangeCardMode }) => {
	const stageRef = (0, import_react.useRef)(null);
	const originRef = (0, import_react.useRef)(null);
	const [draftRect, setDraftRect] = (0, import_react.useState)(null);
	const getRelativePoint = (e) => {
		const rect = stageRef.current?.getBoundingClientRect();
		if (!rect) return {
			x: 0,
			y: 0,
			width: 0,
			height: 0
		};
		return {
			x: Math.max(0, Math.min(rect.width, e.clientX - rect.left)),
			y: Math.max(0, Math.min(rect.height, e.clientY - rect.top)),
			width: rect.width,
			height: rect.height
		};
	};
	const handlePointerDown = (e) => {
		if (e.target?.closest("button")) return;
		try {
			e.currentTarget.setPointerCapture(e.pointerId);
		} catch {}
		const pt = getRelativePoint(e);
		originRef.current = {
			x: pt.x,
			y: pt.y
		};
		setDraftRect({
			x1: pt.x,
			y1: pt.y,
			x2: pt.x,
			y2: pt.y
		});
	};
	const handlePointerMove = (e) => {
		if (!originRef.current) return;
		const pt = getRelativePoint(e);
		setDraftRect({
			x1: originRef.current.x,
			y1: originRef.current.y,
			x2: pt.x,
			y2: pt.y
		});
	};
	const handlePointerUp = (e) => {
		if (!originRef.current || !draftRect) {
			originRef.current = null;
			setDraftRect(null);
			return;
		}
		const pt = getRelativePoint(e);
		const mask = normalizeOcclusionRect(originRef.current.x, originRef.current.y, pt.x, pt.y, pt.width, pt.height);
		originRef.current = null;
		setDraftRect(null);
		if (mask) onChangeMasks([...masks, mask]);
	};
	const formatLabel = imageMimeType === "image/webp" ? "WebP" : "PNG";
	const sizeKb = typeof imageSizeBytes === "number" && imageSizeBytes > 0 ? `${Math.max(1, Math.round(imageSizeBytes / 1024))} KB` : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2.5",
		"data-testid": "image-occlusion-editor",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2 text-xs",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, {
						className: "w-3.5 h-3.5 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Drag over labels to occlude" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5",
					children: [sizeKb && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-mono-num text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
						children: [
							formatLabel,
							" · ",
							sizeKb
						]
					}), masks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => onChangeMasks([]),
						className: "vade-btn-ghost !min-h-[30px] !px-2.5 !py-1 text-[11px] text-rose-600 dark:text-rose-400",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
							className: "w-3 h-3",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							"Clear (",
							masks.length,
							")"
						] })]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-xl overflow-hidden border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-100 dark:bg-[#0B0E11] eink:bg-white eink-dark:bg-black flex justify-center p-1",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					ref: stageRef,
					"data-testid": "occlusion-draw-stage",
					onPointerDown: handlePointerDown,
					onPointerMove: handlePointerMove,
					onPointerUp: handlePointerUp,
					onPointerCancel: () => {
						originRef.current = null;
						setDraftRect(null);
					},
					className: "relative inline-block max-w-full select-none touch-none cursor-crosshair",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: imageUrl,
							alt: "Snipped clinical diagram for occlusion masking",
							draggable: false,
							referrerPolicy: "no-referrer",
							className: "block max-w-full max-h-56 w-auto h-auto rounded-lg pointer-events-none"
						}),
						masks.map((mask, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							"data-testid": "occlusion-editor-mask",
							style: {
								left: `${mask.x * 100}%`,
								top: `${mask.y * 100}%`,
								width: `${mask.width * 100}%`,
								height: `${mask.height * 100}%`
							},
							className: "absolute rounded-lg bg-[#D97706]/92 border border-amber-200/90 eink:bg-black eink:border-white eink-dark:bg-white eink-dark:border-black shadow-xs flex items-center justify-center group",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono-num text-[11px] font-bold text-white eink:text-white eink-dark:text-black drop-shadow-xs select-none",
								children: idx + 1
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-label": `Remove occlusion mask ${idx + 1}`,
								onClick: (e) => {
									e.stopPropagation();
									onChangeMasks(masks.filter((m) => m.id !== mask.id));
								},
								className: "absolute -top-2 -right-2 w-5 h-5 after:content-[''] after:absolute after:-inset-2 rounded-full bg-[#14191F] eink:bg-white eink-dark:bg-black text-white eink:text-black eink-dark:text-white border border-white/25 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white flex items-center justify-center shadow-sm hover:bg-rose-600 eink:hover:bg-neutral-200 eink-dark:hover:bg-neutral-800 transition-colors",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3 h-3" })
							})]
						}, mask.id)),
						draftRect && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							style: {
								left: `${Math.min(draftRect.x1, draftRect.x2)}px`,
								top: `${Math.min(draftRect.y1, draftRect.y2)}px`,
								width: `${Math.abs(draftRect.x2 - draftRect.x1)}px`,
								height: `${Math.abs(draftRect.y2 - draftRect.y1)}px`
							},
							className: "absolute rounded-lg border-2 border-dashed border-amber-400 bg-amber-500/35 eink:border-black eink:bg-black/20 eink-dark:border-white eink-dark:bg-white/25 pointer-events-none"
						})
					]
				})
			}),
			masks.length >= 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-2",
				role: "radiogroup",
				"aria-label": "Image occlusion card generation mode",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					role: "radio",
					"aria-checked": cardMode === "all_in_one",
					onClick: () => onChangeCardMode("all_in_one"),
					className: `min-h-[42px] px-3.5 py-2 rounded-lg border text-left transition-colors ${cardMode === "all_in_one" ? "border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] eink:border-2 eink:border-black eink:bg-black eink-dark:border-2 eink-dark:border-white eink-dark:bg-white" : "border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink:bg-white eink-dark:border-[1.5px] eink-dark:border-white eink-dark:bg-black"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: `text-xs font-semibold ${cardMode === "all_in_one" ? "text-slate-900 dark:text-slate-100 eink:text-white eink-dark:text-black" : "text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"}`,
						children: "1 Interactive Card"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: `text-[11px] ${cardMode === "all_in_one" ? "text-slate-500 dark:text-slate-400 eink:text-neutral-200 eink-dark:text-neutral-700" : "text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300"}`,
						children: [
							"Tap each of the ",
							masks.length,
							" boxes to reveal"
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					role: "radio",
					"aria-checked": cardMode === "one_per_mask",
					onClick: () => onChangeCardMode("one_per_mask"),
					className: `min-h-[42px] px-3.5 py-2 rounded-lg border text-left transition-colors ${cardMode === "one_per_mask" ? "border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] eink:border-2 eink:border-black eink:bg-black eink-dark:border-2 eink-dark:border-white eink-dark:bg-white" : "border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink:bg-white eink-dark:border-[1.5px] eink-dark:border-white eink-dark:bg-black"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: `inline-flex items-center gap-1 text-xs font-semibold ${cardMode === "one_per_mask" ? "text-slate-900 dark:text-slate-100 eink:text-white eink-dark:text-black" : "text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, {
							className: `w-3 h-3 ${cardMode === "one_per_mask" ? "text-[var(--vade-accent-muted)] eink:text-white eink-dark:text-black" : "text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white"}`,
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [masks.length, " Cards (1 per Mask)"] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: `text-[11px] ${cardMode === "one_per_mask" ? "text-slate-500 dark:text-slate-400 eink:text-neutral-200 eink-dark:text-neutral-700" : "text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300"}`,
						children: "Anki-style individual FSRS scheduling"
					})]
				})]
			})
		]
	});
};
// src/components/reader/ReaderOverlays.tsx
function useIsCompactViewport() {
	const [compact, setCompact] = (0, import_react.useState)(() => typeof window !== "undefined" ? window.innerWidth < 1024 : true);
	(0, import_react.useEffect)(() => {
		if (typeof window === "undefined") return void 0;
		const onResize = () => setCompact(window.innerWidth < 1024);
		window.addEventListener("resize", onResize);
		return () => window.removeEventListener("resize", onResize);
	}, []);
	return compact;
}
var ReaderTocPanel = ({ open, book, currentTopic, bookProgress, onClose, onSelectTopic, onToggleTopicComplete, onMarkTopicUnread, onExcludeTopic, onEditToc, onNotice }) => {
	const isCompactViewport = useIsCompactViewport();
	const panelRef = (0, import_react.useRef)(null);
	useScrollLock(open && isCompactViewport);
	useDialogFocus(open && isCompactViewport, { containerRef: panelRef });
	if (!open) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": isCompactViewport ? "true" : void 0,
		"aria-label": "Textbook Table of Contents",
		"data-testid": "reader-toc-panel",
		onClick: (e) => {
			if (e.target === e.currentTarget) onClose();
		},
		className: "fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs overscroll-none lg:static lg:inset-auto lg:z-20 lg:w-80 lg:shrink-0 lg:bg-transparent lg:backdrop-blur-none lg:block vade-backdrop-in lg:animate-none",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: panelRef,
			className: "w-full max-w-sm lg:max-w-none h-full rounded-l-2xl lg:rounded-l-none lg:rounded-r-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border-l lg:border-l-0 lg:border-r border-[var(--vade-border)] eink:border-black eink-dark:border-white flex flex-col overflow-hidden vade-drawer-right lg:vade-drawer-left",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pt-safe border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-5 pt-4 pb-2.5 flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "font-display text-base font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate pr-1",
							children: ["Contents · ", book.title]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": "Close table of contents",
							onClick: onClose,
							className: "vade-icon-btn shrink-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})]
					}), (bookProgress.totalTopics > 0 || onEditToc) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-5 pb-3.5 space-y-2.5",
						children: [bookProgress.totalTopics > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono-num",
									children: [
										bookProgress.completedCount,
										" / ",
										bookProgress.totalTopics,
										" topics completed"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono-num font-medium text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white",
									children: [bookProgress.overallPercent, "% complete"]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								role: "progressbar",
								"aria-label": "Overall textbook completion",
								"aria-valuenow": bookProgress.overallPercent,
								"aria-valuemin": 0,
								"aria-valuemax": 100,
								className: "h-1.5 w-full rounded-full bg-slate-200/80 dark:bg-[#1E252D] eink:bg-white eink:border eink:border-black eink-dark:bg-black eink-dark:border eink-dark:border-white overflow-hidden",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-full rounded-full bg-[var(--vade-accent)] eink:bg-black eink-dark:bg-white transition-all duration-300",
									style: { width: `${bookProgress.overallPercent}%` }
								})
							})]
						}), onEditToc && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center justify-end",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": "edit-toc-btn",
								onClick: onEditToc,
								className: "vade-btn-secondary text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListTree, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Detect / Edit TOC" })]
							})
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VirtualizedTocList, {
					topics: book.topics,
					visitedPages: book.visitedPages,
					activeTopicId: currentTopic?.id,
					onToggleTopicComplete,
					onMarkTopicUnread,
					onSelectTopic: (t) => {
						onSelectTopic(t);
						if (typeof window !== "undefined" && window.innerWidth < 1024) onClose();
					}
				}),
				currentTopic && !currentTopic.excluded && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-4 pb-[calc(1rem+max(0px,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] border-t border-[var(--vade-border)] eink:border-black eink-dark:border-white",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							onExcludeTopic(book.id, currentTopic.id);
							if (typeof window !== "undefined" && window.innerWidth < 1024) onClose();
							onNotice(`Excluded "${currentTopic.title}" from future recommendations`);
						},
						className: "w-full min-h-[38px] px-3.5 py-2 rounded-lg border border-rose-200 dark:border-rose-900/60 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-xs font-medium text-rose-700 dark:text-rose-400 eink:text-black eink-dark:text-white hover:bg-rose-50 dark:hover:bg-rose-950/30 eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 transition-colors",
						children: [
							"Not a study topic — Exclude “",
							currentTopic.title,
							"”"
						]
					})
				})
			]
		})
	});
};
var ReaderCardComposerModal = ({ open, bookTitle, currentTopicTitle, pageNumber, snipDraft, occlusionMasks, onChangeOcclusionMasks, occlusionCardMode, onChangeOcclusionCardMode, cardFront, onChangeCardFront, cardBack, onChangeCardBack, cardError, onClearCardError, cardSaving, onSaveSnipToNote, onClose, onSubmit }) => {
	const isCompactViewport = useIsCompactViewport();
	const { isCompactLandscape, isKeyboardOpen, bottomInset } = useKeyboardViewport();
	const formRef = (0, import_react.useRef)(null);
	useScrollLock(open && isCompactViewport);
	useDialogFocus(open && isCompactViewport, { containerRef: formRef });
	if (!open) return null;
	const frontField = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-1.5 min-w-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
			htmlFor: "reader-card-front",
			className: "block text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
			children: "Question / Clinical Prompt"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UnifiedMarkdownEditor, {
			editorKey: `reader-card-front:${pageNumber}:${currentTopicTitle || ""}`,
			density: "compact",
			defaultMode: "edit",
			textareaId: "reader-card-front",
			value: cardFront,
			onChange: (next) => {
				onChangeCardFront(next);
				onClearCardError();
			},
			rows: isCompactLandscape ? 3 : cardFront.includes("\n") ? 4 : 2,
			renderVariant: "compact",
			clozeMode: "masked",
			noteTitle: "Question / Clinical Prompt",
			placeholder: "Prompt (supports Markdown, {{c1::cloze}}, / commands & | tables |)...",
			ariaLabel: "Question or clinical prompt",
			testIdPrefix: "reader-card-front-md"
		})]
	});
	const backField = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-1.5 min-w-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
			htmlFor: "reader-card-back",
			className: "block text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
			children: snipDraft && occlusionMasks.length > 0 ? "Additional Pearl / Notes (Optional)" : "Answer / Pearl"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UnifiedMarkdownEditor, {
			editorKey: `reader-card-back:${pageNumber}:${currentTopicTitle || ""}`,
			density: "compact",
			defaultMode: "edit",
			textareaId: "reader-card-back",
			value: cardBack,
			onChange: (next) => {
				onChangeCardBack(next);
				onClearCardError();
			},
			rows: isCompactLandscape ? 3 : cardBack.includes("\n") ? 4 : snipDraft ? 2 : 3,
			renderVariant: "compact",
			clozeMode: "plain",
			noteTitle: "Answer / Pearl",
			placeholder: snipDraft && occlusionMasks.length > 0 ? "Optional Markdown pearl, / callout, or table shown on reveal..." : "Key dose, Markdown list, / commands, or | comparison | table |...",
			ariaLabel: "Answer or pearl",
			testIdPrefix: "reader-card-back-md"
		})]
	});
	const actionButtons = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-wrap items-center justify-between gap-2 pt-1",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: () => {
				const prevFront = cardFront;
				onChangeCardFront(cardBack);
				onChangeCardBack(prevFront);
			},
			className: "vade-btn-ghost text-xs shrink-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeftRight, {
				className: "w-3.5 h-3.5",
				"aria-hidden": "true"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Swap" })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center justify-end gap-2",
			children: [
				snipDraft && onSaveSnipToNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					disabled: cardSaving,
					onClick: onSaveSnipToNote,
					"data-testid": "reader-snip-send-to-note-btn",
					className: "vade-btn-secondary text-xs shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
						className: "w-3.5 h-3.5 shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Save to Note" })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					className: "vade-btn-secondary text-xs shrink-0",
					children: "Cancel"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "submit",
					disabled: cardSaving,
					className: "vade-btn-primary text-xs shrink-0 eink:disabled:opacity-100 eink:disabled:bg-white eink:disabled:text-neutral-700 eink:disabled:border-[1.5px] eink:disabled:border-dashed eink:disabled:border-black eink-dark:disabled:opacity-100 eink-dark:disabled:bg-black eink-dark:disabled:text-neutral-300 eink-dark:disabled:border-[1.5px] eink-dark:disabled:border-dashed eink-dark:disabled:border-white",
					children: cardSaving ? "Saving..." : snipDraft && occlusionMasks.length >= 2 && occlusionCardMode === "one_per_mask" ? `Save ${occlusionMasks.length} Cards` : "Save to Deck"
				})
			]
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": isCompactViewport ? "true" : void 0,
		"aria-labelledby": "create-card-title",
		"data-testid": "reader-card-composer",
		onClick: (e) => {
			if (e.target === e.currentTarget && isCompactViewport) onClose();
		},
		style: isCompactViewport && isKeyboardOpen && bottomInset > 0 ? { paddingBottom: `${bottomInset}px` } : void 0,
		className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs overscroll-none p-0 sm:p-3 lg:static lg:inset-auto lg:z-20 lg:w-96 lg:shrink-0 lg:bg-transparent lg:backdrop-blur-none lg:p-0 lg:block lg:h-full vade-backdrop-in lg:animate-none",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			ref: formRef,
			onSubmit,
			className: `w-full ${isCompactLandscape ? "sm:max-w-4xl px-4 pt-3 pb-3 space-y-2.5" : "sm:max-w-lg px-6 pt-6 pb-safe-sheet space-y-4"} lg:max-w-none lg:h-full lg:max-h-none lg:px-6 lg:pt-6 lg:pb-6 lg:space-y-4 rounded-t-3xl sm:rounded-2xl lg:rounded-r-none lg:rounded-l-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white lg:border-0 lg:border-l shadow-2xl lg:shadow-none vade-vv-modal-max-h overflow-y-auto overscroll-contain vade-sheet-up sm:vade-modal-in lg:vade-drawer-right`,
			children: [
				!isCompactLandscape && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "sm:hidden flex justify-center -mt-3 pb-1",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600 eink:bg-black eink-dark:bg-white" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "create-card-title",
							className: `font-display ${isCompactLandscape ? "text-base" : "text-lg"} font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate`,
							children: snipDraft ? "Diagram & Image Occlusion Card" : "Capture Clinical Pearl"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
							children: [
								bookTitle,
								" · ",
								currentTopicTitle ?? `Page ${pageNumber}`,
								" · p. ",
								pageNumber
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-label": "Close card modal",
						onClick: onClose,
						className: "vade-icon-btn shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				isCompactLandscape ? snipDraft ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-12 gap-3.5 items-start",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "col-span-5 min-w-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageOcclusionEditor, {
							imageUrl: snipDraft.previewUrl,
							imageSizeBytes: snipDraft.sizeBytes,
							imageMimeType: snipDraft.mimeType,
							masks: occlusionMasks,
							onChangeMasks: (next) => {
								onChangeOcclusionMasks(next);
								onClearCardError();
							},
							cardMode: occlusionCardMode,
							onChangeCardMode: onChangeOcclusionCardMode
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "col-span-7 min-w-0 space-y-2.5",
						children: [
							frontField,
							backField,
							cardError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-rose-600 dark:text-rose-400 eink:text-black eink-dark:text-white font-semibold",
								children: cardError
							}),
							actionButtons
						]
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-3.5 items-start",
							children: [frontField, backField]
						}),
						cardError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-rose-600 dark:text-rose-400 eink:text-black eink-dark:text-white font-semibold",
							children: cardError
						}),
						actionButtons
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					snipDraft && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageOcclusionEditor, {
						imageUrl: snipDraft.previewUrl,
						imageSizeBytes: snipDraft.sizeBytes,
						imageMimeType: snipDraft.mimeType,
						masks: occlusionMasks,
						onChangeMasks: (next) => {
							onChangeOcclusionMasks(next);
							onClearCardError();
						},
						cardMode: occlusionCardMode,
						onChangeCardMode: onChangeOcclusionCardMode
					}),
					frontField,
					backField,
					cardError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-rose-600 dark:text-rose-400 eink:text-black eink-dark:text-white font-semibold",
						children: cardError
					}),
					actionButtons
				] })
			]
		})
	});
};
var ReaderCompleteSectionModal = ({ open, currentTopic, topicCardsCount, quickPearlFront, onChangeQuickPearlFront, quickPearlBack, onChangeQuickPearlBack, selectedConfidence, onSelectConfidence, completeError, onClearCompleteError, onClose, onConfirm }) => {
	const panelRef = (0, import_react.useRef)(null);
	const { isCompactLandscape, isKeyboardOpen, bottomInset } = useKeyboardViewport();
	useScrollLock(Boolean(open && currentTopic));
	useDialogFocus(Boolean(open && currentTopic), { containerRef: panelRef });
	if (!open || !currentTopic) return null;
	const takeawayBlock = topicCardsCount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl bg-[var(--vade-accent-soft)] eink:bg-white eink-dark:bg-black border border-[var(--vade-accent-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-4 text-xs text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "font-semibold",
				children: "Active recall satisfied:"
			}),
			" ",
			topicCardsCount,
			" ",
			"clinical pearl",
			topicCardsCount === 1 ? "" : "s",
			" captured for this topic."
		]
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2.5 rounded-xl bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-3.5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
				children: "Optional takeaway flashcard (leave blank to mark complete directly):"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
				htmlFor: "quick-pearl-front",
				className: "block text-[11px] font-medium text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
				children: "Question / Clinical Cue"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				id: "quick-pearl-front",
				type: "text",
				...PROSE_IME_PROPS,
				value: quickPearlFront,
				onChange: (e) => {
					onChangeQuickPearlFront(e.target.value);
					onClearCompleteError();
				},
				placeholder: "e.g. First-line step for sudden desaturation during OLV?",
				className: "mt-1 w-full min-h-[42px] px-3 rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-1.5 min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					htmlFor: "quick-pearl-back",
					className: "block text-[11px] font-medium text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
					children: "Takeaway / Answer"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UnifiedMarkdownEditor, {
					editorKey: `quick-pearl-back:${currentTopic.id || currentTopic.title}`,
					density: "compact",
					defaultMode: "edit",
					textareaId: "quick-pearl-back",
					value: quickPearlBack,
					onChange: (next) => {
						onChangeQuickPearlBack(next);
						onClearCompleteError();
					},
					rows: 2,
					renderVariant: "compact",
					clozeMode: "plain",
					noteTitle: "Takeaway / Answer",
					placeholder: "e.g. FiO2 1.0 and verify DLT position with fiberoptic bronchoscopy.",
					ariaLabel: "Takeaway or answer",
					testIdPrefix: "quick-pearl-back-md"
				})]
			})
		]
	});
	const confidenceBlock = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
				children: "How solid does this section feel?"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-2 grid grid-cols-3 gap-2",
				children: [
					{
						id: "shaky",
						label: "Shaky",
						sub: "Revisit in ~3d"
					},
					{
						id: "solid",
						label: "Solid",
						sub: "Revisit in ~14d"
					},
					{
						id: "mastered",
						label: "Mastered",
						sub: "Revisit in ~45d"
					}
				].map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => onSelectConfidence(opt.id),
					className: `min-h-[48px] px-3 py-2 rounded-lg border text-center transition-colors ${selectedConfidence === opt.id ? "border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:border-2 eink:border-black eink:bg-black eink:text-white eink-dark:border-2 eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs font-semibold",
						children: opt.label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-[11px] opacity-75 font-mono-num",
						children: opt.sub
					})]
				}, opt.id))
			})] }),
			completeError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold text-rose-600 dark:text-rose-400 eink:text-black eink-dark:text-white",
				children: completeError
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: onConfirm,
				className: "vade-btn-primary w-full !min-h-[40px] text-sm",
				children: "Mark Section Studied"
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "complete-topic-title",
		onClick: onClose,
		style: isKeyboardOpen && bottomInset > 0 ? { paddingBottom: `${bottomInset}px` } : void 0,
		className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs overscroll-none p-0 sm:p-3 vade-backdrop-in",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: panelRef,
			onClick: (e) => e.stopPropagation(),
			className: `w-full ${isCompactLandscape ? "sm:max-w-3xl px-4 pt-3 pb-3 space-y-3" : "sm:max-w-lg px-6 pt-6 pb-safe-sheet space-y-5"} rounded-t-3xl sm:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl vade-vv-modal-max-h overflow-y-auto overscroll-contain vade-sheet-up sm:vade-modal-in`,
			children: [
				!isCompactLandscape && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "sm:hidden flex justify-center -mt-3 pb-1",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600 eink:bg-black eink-dark:bg-white" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "complete-topic-title",
							className: `font-display ${isCompactLandscape ? "text-base" : "text-lg"} font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white`,
							children: "Complete Section"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-0.5 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
							children: [
								currentTopic.title,
								" · pp. ",
								currentTopic.startPage,
								"–",
								currentTopic.endPage
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-label": "Close completion dialog",
						onClick: onClose,
						className: "vade-icon-btn shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				isCompactLandscape ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-12 gap-3.5 items-start",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "col-span-7 min-w-0",
						children: takeawayBlock
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "col-span-5 min-w-0",
						children: confidenceBlock
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [takeawayBlock, confidenceBlock] })
			]
		})
	});
};
var ReaderSavePdfModal = ({ open, book, unsavedAnnotCount, saveBusy, onClose, onEmbedAndExportPdf, onExportXfdf }) => {
	const panelRef = (0, import_react.useRef)(null);
	useScrollLock(open);
	useDialogFocus(open, { containerRef: panelRef });
	if (!open) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "save-pdf-title",
		onClick: onClose,
		className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs overscroll-none p-0 sm:p-4 vade-backdrop-in",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: panelRef,
			onClick: (e) => e.stopPropagation(),
			className: "w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white px-6 pt-6 pb-safe-sheet space-y-4 shadow-2xl vade-vv-modal-max-h overflow-y-auto overscroll-contain vade-sheet-up sm:vade-modal-in",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "sm:hidden flex justify-center -mt-3 pb-1 shrink-0",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600 eink:bg-black eink-dark:bg-white" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between gap-3 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "save-pdf-title",
						className: "font-display text-lg font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white",
						children: "Save Annotations into PDF"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300",
						children: [
							"Writes standard ISO 32000 ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
								className: "font-mono-num",
								children: "/Highlight"
							}),
							",",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
								className: "font-mono-num",
								children: "/Underline"
							}),
							",",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
								className: "font-mono-num",
								children: "/Ink"
							}),
							" &",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
								className: "font-mono-num",
								children: "/Text"
							}),
							" annotations directly into",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
								children: book.fileName
							}),
							" ",
							"so Xodo, Adobe, and Preview show every mark natively."
						]
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-label": "Close save PDF dialog",
						onClick: onClose,
						className: "vade-icon-btn shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200 space-y-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Pending annotations to embed:",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "font-mono-num",
							children: unsavedAnnotCount
						})
					] }), book.fileSizeBytes > 0x9600000 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-amber-700 dark:text-amber-400 eink:text-black eink-dark:text-white",
						children: [
							"Large textbook detected (",
							Math.round(book.fileSizeBytes / 1048576),
							" MB). For instant zero-RAM sync into Xodo or Adobe, you can also export a tiny .xfdf annotation sidecar below."
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2.5 pt-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: saveBusy,
						onClick: onEmbedAndExportPdf,
						className: "vade-btn-primary w-full !min-h-[40px] text-sm eink:disabled:opacity-100 eink:disabled:bg-white eink:disabled:text-neutral-700 eink:disabled:border-[1.5px] eink:disabled:border-dashed eink:disabled:border-black eink-dark:disabled:opacity-100 eink-dark:disabled:bg-black eink-dark:disabled:text-neutral-300 eink-dark:disabled:border-[1.5px] eink-dark:disabled:border-dashed eink-dark:disabled:border-white",
						children: saveBusy ? "Embedding ISO PDF Annotations..." : isNativeAndroid() && book.nativeSafUri ? "Save Highlights Directly to Original PDF" : "Embed & Share / Save Annotated PDF"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onExportXfdf,
						className: "vade-btn-secondary w-full !min-h-[38px] text-xs",
						children: "Export .XFDF Sidecar (Instant sync for 400+ MB PDFs in Xodo/Adobe)"
					})]
				})
			]
		})
	});
};
var ReaderSnipDestinationModal = ({ open, bookTitle, topicTitle, pageNumber, snipDraft, noteText, saving = false, onChangeNoteText, onSendToStudyNote, onChooseDifferentNote, onOpenOcclusionEditor, onClose }) => {
	const panelRef = (0, import_react.useRef)(null);
	const { isCompactLandscape, isKeyboardOpen, bottomInset } = useKeyboardViewport();
	useScrollLock(Boolean(open && snipDraft));
	useDialogFocus(Boolean(open && snipDraft), { containerRef: panelRef });
	if (!open || !snipDraft) return null;
	const kbLabel = Math.max(1, Math.round(snipDraft.sizeBytes / 1024));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "snip-dest-title",
		"data-testid": "reader-snip-destination-modal",
		onClick: (e) => {
			if (e.target === e.currentTarget && !saving) onClose();
		},
		style: isKeyboardOpen && bottomInset > 0 ? { paddingBottom: `${bottomInset}px` } : void 0,
		className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs overscroll-none p-0 sm:p-4 vade-backdrop-in",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: panelRef,
			onClick: (e) => e.stopPropagation(),
			className: `w-full ${isCompactLandscape ? "sm:max-w-2xl px-4 pt-3 pb-3 space-y-2.5" : "sm:max-w-md px-5 pt-5 pb-safe-sheet space-y-4"} rounded-t-3xl sm:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl vade-vv-modal-max-h overflow-y-auto overscroll-contain vade-sheet-up sm:vade-modal-in`,
			children: [
				!isCompactLandscape && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "sm:hidden flex justify-center -mt-2 pb-0.5 shrink-0",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600 eink:bg-black eink-dark:bg-white" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "snip-dest-title",
							className: "font-display text-base sm:text-lg font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate",
							children: "Use Snipped Figure"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-0.5 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
							children: [
								bookTitle,
								" · ",
								topicTitle ?? `Page ${pageNumber}`,
								" · p. ",
								pageNumber,
								" · ",
								kbLabel,
								" KB WebP"
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: saving,
						"aria-label": "Discard snipped crop",
						onClick: onClose,
						className: "vade-icon-btn shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black p-2 flex items-center justify-center overflow-hidden",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: snipDraft.previewUrl,
						alt: `Snipped region from page ${pageNumber}`,
						referrerPolicy: "no-referrer",
						className: `${isCompactLandscape ? "max-h-[34dvh]" : "max-h-[28dvh]"} w-auto max-w-full rounded-lg object-contain`
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					htmlFor: "snip-dest-caption",
					className: "block text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white mb-1",
					children: "Optional label or clinical note"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					id: "snip-dest-caption",
					type: "text",
					...PROSE_IME_PROPS,
					value: noteText,
					onChange: (e) => onChangeNoteText(e.target.value),
					placeholder: "e.g. Interscalene plexus Sonoanatomy or ACLS bradycardia algorithm…",
					className: "w-full min-h-[40px] px-3 rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface)] eink:bg-white eink-dark:bg-black text-sm text-[var(--vade-ink)] eink:text-black eink-dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400"
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-0.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: saving,
						"data-testid": "snip-dest-study-note",
						onClick: onSendToStudyNote,
						className: "vade-btn-primary w-full !min-h-[44px] text-xs whitespace-nowrap",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: saving ? "Inserting…" : "Send to Study Note" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: saving,
						"data-testid": "snip-dest-occlusion",
						onClick: onOpenOcclusionEditor,
						className: "vade-btn-secondary w-full !min-h-[44px] text-xs whitespace-nowrap",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crop, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Image Occlusion Card" })]
					})]
				}),
				onChooseDifferentNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-2 pt-0.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: saving,
						"data-testid": "snip-dest-other-note",
						onClick: onChooseDifferentNote,
						className: "vade-btn-ghost text-xs whitespace-nowrap",
						children: "Choose Different Note…"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: saving,
						onClick: onClose,
						className: "vade-btn-ghost text-xs whitespace-nowrap",
						children: "Discard"
					})]
				})
			]
		})
	});
};
// src/components/reader/ReaderModalHost.tsx
var ReaderBookmarksDrawer = (0, import_react.lazy)(() => __vitePreload(() => import("./ReaderBookmarksDrawer-DSlxd65E.js").then((m) => ({ default: m.ReaderBookmarksDrawer })), __vite__mapDeps([0,1,2,3,4,5,6,7,8])));
var ReaderCrossLookupDrawer = (0, import_react.lazy)(() => __vitePreload(() => import("./ReaderCrossLookupDrawer-CBGEqydI.js").then((m) => ({ default: m.ReaderCrossLookupDrawer })), __vite__mapDeps([9,1,2,3,10,11,12,4,13,14,5,6,7])));
var ReaderStudyNoteDrawer = (0, import_react.lazy)(() => __vitePreload(() => import("./ReaderStudyNoteDrawer-B5zaD24d.js").then((m) => ({ default: m.ReaderStudyNoteDrawer })), __vite__mapDeps([15,1,2,3,16,11,12,17,18,19,20,13,14,7,21,22,23,24,25,26,27,28,29,30,31,32,33,5,6,34,35,8,36,37,38,39,40,41])));
var ReaderSpeechRuleModal = (0, import_react.lazy)(() => __vitePreload(() => import("./ReaderSpeechRuleModal-CUtD4dl2.js").then((m) => ({ default: m.ReaderSpeechRuleModal })), __vite__mapDeps([42,1,2,3,5,6,7,43,14,27,23,44,17,18,8])));
var TocEditorModal = (0, import_react.lazy)(() => __vitePreload(() => import("./TocEditorModal-DGFhaIr1.js").then((m) => ({ default: m.TocEditorModal })), __vite__mapDeps([45,1,2,3,26,12,14,13,20,16,11,17,18,22,23,27,28,24,25,29,30,31,5,6,7,8])));
/**
* Centralized overlay host rendering reader drawers and modals (Bookmarks, Cross-Lookup,
* Study Notes, Snip Destination, Card Composer, Topic Completion, Save PDF, Speech Rules, TOC Editor).
*/
var ReaderModalHost = ({ book, pageNumber, activeTopicId, currentTopic, pdfDoc, reflowMode, displayTheme, allBooks, annotations, allAnnotations, topicCards, allCards, indexedPagesByBook, bookBookmarks, unsavedVadeAnnotsCount, studyNotes, studyNotebooks, studyNoteFolders, noteMediaMeta, effectiveSpeechPrefs, showBookmarksDrawer, setShowBookmarksDrawer, showCrossLookupDrawer, setShowCrossLookupDrawer, crossLookupInitialQuery, showStudyNoteDrawer, setShowStudyNoteDrawer, activeDrawerNoteId, setActiveDrawerNoteId, drawerEditRequestNonce, selectionDraftText, reflowSelectionActive, snipDestination, setSnipDestination, snipDestSaving, setSnipDestSaving, showCardModal, setShowCardModal, snipDraft, snipTargetPage, occlusionMasks, setOcclusionMasks, occlusionCardMode, setOcclusionCardMode, cardFront, setCardFront, cardBack, setCardBack, cardError, setCardError, cardSaving, showCompleteSheet, setShowCompleteSheet, quickPearlFront, setQuickPearlFront, quickPearlBack, setQuickPearlBack, selectedConfidence, setSelectedConfidence, completeError, setCompleteError, showSaveSheet, setShowSaveSheet, saveBusy, showSpeechRuleModal, setShowSpeechRuleModal, speechRuleInitialTerm, showTocEditor, setShowTocEditor, setJumpHistory, setPageNumber, keepChromeAwake, flashNotice, handleSaveBookmark, handleDeleteBookmark, onOpenIndexSettings, onCrossBookJump, onSaveStudyNoteImmediate, onScheduleStudyNoteAutosave, onOpenOrCreateDailyStudyNote, onOpenStudyNote, onSendToStudyNote, onSaveNoteMediaAsset, insertSnipDraftIntoFloatingStudyNote, saveSnipDraftToMediaAsset, clearSnipDestination, openSnipDraftInOcclusionEditor, handleSaveSnipToNote, clearSnipDraft, handleSaveCard, handleConfirmComplete, handleEmbedAndExportPdf, handleExportXfdf, onOpenBookAbbreviations, handleSaveSpeechRule, handleDeleteSpeechRule, onGetPdfSource, onUpdateBook }) => {
	const handleJumpToCitation = (targetBookId, targetPage, targetTopicId) => {
		if (targetBookId === book.id) {
			setJumpHistory((prev) => pushJumpHistory(prev, {
				pageNumber,
				scrollTop: 0,
				scrollLeft: 0,
				fromLabel: `p. ${pageNumber}`
			}));
			setPageNumber(targetPage);
			keepChromeAwake();
			return;
		}
		onCrossBookJump?.({
			bookId: targetBookId,
			pageNumber: targetPage,
			topicId: targetTopicId
		}, {
			bookId: book.id,
			bookTitle: book.title,
			pageNumber,
			topicId: currentTopic?.id ?? activeTopicId,
			reflowMode
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		showBookmarksDrawer && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
			fallback: null,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderBookmarksDrawer, {
				open: showBookmarksDrawer,
				bookTitle: book.title,
				currentPage: pageNumber,
				currentTopicTitle: currentTopic?.title,
				bookmarks: bookBookmarks,
				onClose: () => setShowBookmarksDrawer(false),
				onSaveBookmark: handleSaveBookmark,
				onDeleteBookmark: handleDeleteBookmark,
				onJumpToPage: (pg) => {
					setPageNumber(pg);
					keepChromeAwake();
				}
			})
		}),
		showCrossLookupDrawer && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
			fallback: null,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderCrossLookupDrawer, {
				open: showCrossLookupDrawer,
				initialQuery: crossLookupInitialQuery,
				activeBook: book,
				activeTopic: currentTopic ?? null,
				allBooks: allBooks && allBooks.length > 0 ? allBooks : [book],
				annotations: allAnnotations ?? annotations,
				cards: allCards ?? topicCards,
				indexedPagesByBook,
				onClose: () => setShowCrossLookupDrawer(false),
				onOpenIndexSettings,
				onJumpToLocation: handleJumpToCitation
			})
		}),
		showStudyNoteDrawer && onSaveStudyNoteImmediate && onScheduleStudyNoteAutosave && onOpenOrCreateDailyStudyNote && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
			fallback: null,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderStudyNoteDrawer, {
				open: showStudyNoteDrawer,
				book,
				currentPage: pageNumber,
				currentTopicId: currentTopic?.id ?? activeTopicId,
				currentTopicTitle: currentTopic?.title,
				selectionText: selectionDraftText || (reflowSelectionActive && typeof window !== "undefined" ? window.getSelection()?.toString() ?? "" : ""),
				displayTheme,
				notes: studyNotes,
				notebooks: studyNotebooks,
				folders: studyNoteFolders,
				noteMediaMeta,
				activeNoteId: activeDrawerNoteId,
				onSelectNoteId: setActiveDrawerNoteId,
				onSaveNoteImmediate: onSaveStudyNoteImmediate,
				onScheduleNoteAutosave: onScheduleStudyNoteAutosave,
				onOpenOrCreateDailyNote: onOpenOrCreateDailyStudyNote,
				onOpenBookCitation: handleJumpToCitation,
				onOpenNoteInTab: onOpenStudyNote,
				onFlashNotice: flashNotice,
				onClose: () => setShowStudyNoteDrawer(false),
				openEditRequestNonce: drawerEditRequestNonce
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderSnipDestinationModal, {
			open: Boolean(snipDestination),
			bookTitle: book.title,
			topicTitle: snipDestination ? findTopicForPage(book.topics, snipDestination.pageNumber, activeTopicId)?.title : void 0,
			pageNumber: snipDestination?.pageNumber ?? pageNumber,
			snipDraft: snipDestination?.draft ?? null,
			noteText: snipDestination?.noteText ?? "",
			saving: snipDestSaving,
			onChangeNoteText: (nextText) => setSnipDestination((prev) => prev ? {
				...prev,
				noteText: nextText
			} : null),
			onSendToStudyNote: () => {
				if (!snipDestination) return;
				(async () => {
					setSnipDestSaving(true);
					try {
						if (await insertSnipDraftIntoFloatingStudyNote({
							draft: snipDestination.draft,
							targetPage: snipDestination.pageNumber,
							caption: snipDestination.caption,
							noteText: snipDestination.noteText
						})) clearSnipDestination(false);
						else flashNotice("Study Note storage is unavailable.");
					} catch {
						flashNotice("Could not insert figure crop into Study Notes.");
					} finally {
						setSnipDestSaving(false);
					}
				})();
			},
			onChooseDifferentNote: onSendToStudyNote && onSaveNoteMediaAsset ? () => {
				if (!snipDestination) return;
				(async () => {
					setSnipDestSaving(true);
					try {
						const targetPage = snipDestination.pageNumber;
						const savedMeta = await saveSnipDraftToMediaAsset(snipDestination.draft, targetPage, snipDestination.caption);
						const previewUrl = await loadOrGetNoteMediaUrl(savedMeta.id);
						const targetTopic = findTopicForPage(book.topics, targetPage, activeTopicId);
						const noteText = snipDestination.noteText.trim() || void 0;
						clearSnipDestination(true);
						onSendToStudyNote({
							bookId: book.id,
							bookTitle: book.title,
							pageNumber: targetPage,
							topicId: targetTopic?.id,
							topicTitle: targetTopic?.title,
							existingNoteText: noteText,
							mediaEmbed: {
								mediaId: savedMeta.id,
								fileName: savedMeta.fileName,
								kind: savedMeta.kind,
								caption: snipDestination.caption ?? `${book.title} (p. ${targetPage})`,
								previewUrl
							}
						});
					} catch {
						flashNotice("Could not save snipped image to Study Notes.");
					} finally {
						setSnipDestSaving(false);
					}
				})();
			} : void 0,
			onOpenOcclusionEditor: () => {
				if (!snipDestination) return;
				const { draft, pageNumber: destPage, caption, noteText } = snipDestination;
				clearSnipDestination(false);
				openSnipDraftInOcclusionEditor(draft, destPage, caption, noteText);
			},
			onClose: () => clearSnipDestination(true)
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderCardComposerModal, {
			open: showCardModal,
			bookTitle: book.title,
			currentTopicTitle: (snipDraft && snipTargetPage !== null ? findTopicForPage(book.topics, snipTargetPage, activeTopicId)?.title : void 0) ?? currentTopic?.title,
			pageNumber: snipDraft && snipTargetPage !== null ? snipTargetPage : pageNumber,
			snipDraft,
			occlusionMasks,
			onChangeOcclusionMasks: setOcclusionMasks,
			occlusionCardMode,
			onChangeOcclusionCardMode: setOcclusionCardMode,
			cardFront,
			onChangeCardFront: setCardFront,
			cardBack,
			onChangeCardBack: setCardBack,
			cardError,
			onClearCardError: () => setCardError(""),
			cardSaving,
			onSaveSnipToNote: onSaveNoteMediaAsset && (onSendToStudyNote || onSaveStudyNoteImmediate && onOpenOrCreateDailyStudyNote) ? () => {
				handleSaveSnipToNote();
			} : void 0,
			onClose: () => {
				setShowCardModal(false);
				clearSnipDraft();
			},
			onSubmit: handleSaveCard
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderCompleteSectionModal, {
			open: showCompleteSheet,
			currentTopic,
			topicCardsCount: topicCards.length,
			quickPearlFront,
			onChangeQuickPearlFront: setQuickPearlFront,
			quickPearlBack,
			onChangeQuickPearlBack: setQuickPearlBack,
			selectedConfidence,
			onSelectConfidence: setSelectedConfidence,
			completeError,
			onClearCompleteError: () => setCompleteError(""),
			onClose: () => setShowCompleteSheet(false),
			onConfirm: handleConfirmComplete
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderSavePdfModal, {
			open: showSaveSheet,
			book,
			unsavedAnnotCount: unsavedVadeAnnotsCount,
			saveBusy,
			onClose: () => setShowSaveSheet(false),
			onEmbedAndExportPdf: () => void handleEmbedAndExportPdf(),
			onExportXfdf: () => void handleExportXfdf()
		}),
		showSpeechRuleModal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
			fallback: null,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderSpeechRuleModal, {
				open: showSpeechRuleModal,
				initialPattern: speechRuleInitialTerm,
				speechPrefs: effectiveSpeechPrefs,
				bookTitle: book.title,
				bookAbbreviations: book.abbreviations,
				bookAbbreviationCount: (book.abbreviations ?? []).filter((a) => a.enabled).length,
				onOpenBookAbbreviations: onOpenBookAbbreviations ? () => onOpenBookAbbreviations(book.id) : void 0,
				onSaveRule: handleSaveSpeechRule,
				onDeleteRule: handleDeleteSpeechRule,
				onClose: () => setShowSpeechRuleModal(false)
			})
		}),
		showTocEditor && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
			fallback: null,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TocEditorModal, {
				open: showTocEditor,
				book,
				pdfDoc,
				onGetPdfSource,
				onApplyBook: (updated) => {
					onUpdateBook(updated);
				},
				onNotify: (opts) => flashNotice(opts.message),
				onClose: () => setShowTocEditor(false)
			})
		})
	] });
};
// src/components/reader/ReaderScannedPageOcrBanner.tsx
var ReaderScannedPageOcrBanner = ({ pageNumber, totalPages, nativeSafUri, effectiveChromeVisible, isEinkDark, isEinkLight, nightPaper, flashNotice, onSkipToNextReadablePage }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	role: "status",
	"data-testid": "bionic-no-text-banner",
	onClick: (e) => e.stopPropagation(),
	className: `fixed left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-24px)] ${effectiveChromeVisible ? "bottom-[calc(64px+max(0.45rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]" : "bottom-[max(0.65rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px))]"}`,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `inline-flex flex-wrap items-center justify-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium ${isEinkDark ? "bg-black text-white border-[1.5px] border-white" : isEinkLight ? "bg-white text-black border-[1.5px] border-black" : nightPaper ? "bg-[#14191F]/95 text-slate-100 border border-[#2B3540] shadow-xl backdrop-blur-md" : "bg-[var(--vade-surface-card)]/96 text-[var(--vade-ink)] border border-[var(--vade-border)] shadow-xl backdrop-blur-md"}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "min-w-0 truncate",
				children: ["No selectable text on page ", pageNumber]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				"data-testid": "scanned-page-ocr-btn",
				onClick: () => {
					runScannedPageOcr({
						pageNumber,
						nativeSafUri
					}).then((res) => {
						flashNotice(res.ok ? `OCR extracted ${res.lines.length} lines from page ${pageNumber}` : res.message || (isOnDeviceOcrAvailable() ? "No text detected on this page." : "On-device OCR is available in the Android app."));
					});
				},
				className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] px-3 py-1 rounded-lg inline-flex items-center gap-1 text-[11px] font-medium border whitespace-nowrap ${isEinkDark ? "border-white text-white" : isEinkLight ? "border-black text-black" : nightPaper ? "border-[#394656] text-slate-200 hover:bg-[#1E2630]" : "border-[var(--vade-border)] text-[var(--vade-ink)] hover:bg-[var(--vade-surface-hover)]"}`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Run OCR" })
			}),
			pageNumber < totalPages && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: onSkipToNextReadablePage,
				className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] px-3 py-1 rounded-lg inline-flex items-center gap-1 text-[11px] font-semibold whitespace-nowrap ${isEinkDark ? "bg-white text-black border border-white" : isEinkLight ? "bg-black text-white border border-black" : nightPaper ? "bg-[var(--vade-pacer-night-accent,#4DA897)] text-[#0B0E11] hover:opacity-90" : "bg-[var(--vade-accent)] text-[var(--vade-on-accent)] hover:bg-[var(--vade-accent-hover)]"}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkipForward, {
					className: "w-3.5 h-3.5 shrink-0",
					"aria-hidden": "true"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Skip to Text" })]
			})
		]
	})
});
// src/hooks/useReaderTouchAndWheelGestures.ts
/**
* Handles two-finger pinch-to-zoom, single-finger horizontal swipe-to-flip pages,
* Ctrl/Cmd+Wheel zooming with focal-point preservation, and scroll cancellation of pending taps.
*/
function useReaderTouchAndWheelGestures({ scrollContainerRef, pageContainerRef, pinchBadgeRef, selectionOverlayRef, activePointerIdRef, autoInkPointerIdRef, reflowModeRef, scrollModeRef, toolRef, zoomRef, pageNumberRef, totalPagesRef, effectiveTwoPageSpreadRef, lastPinchEndAtRef, lastSwipeFlipAtRef, applyZoomKeepingFocalPoint, cancelPendingLongPress, cancelPendingSingleTap, setSwipeHint, setPageNumber, reflowMode, scrollMode, loadError }) {
	(0, import_react.useEffect)(() => {
		const container = scrollContainerRef.current;
		if (!container) return;
		let pinchRafId = null;
		let wheelCommitTimer = null;
		let wheelAccumZoom = null;
		let wheelFocalX = 0;
		let wheelFocalY = 0;
		let activePinch = null;
		let activeSwipe = null;
		const getTouchDistance = (t1, t2) => Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
		const applyPagePinchTransform = (scale, originX, originY, liveZoom) => {
			const pageEl = pageContainerRef.current;
			if (pageEl) {
				pageEl.style.transformOrigin = `${originX}px ${originY}px`;
				pageEl.style.willChange = "transform";
				pageEl.style.transform = `translate3d(0, 0, 0) scale(${scale})`;
			}
			const badge = pinchBadgeRef.current;
			if (badge) {
				badge.textContent = formatZoomPercent(liveZoom);
				badge.style.opacity = "1";
			}
		};
		const clearPagePinchTransform = () => {
			if (pinchRafId !== null) {
				window.cancelAnimationFrame(pinchRafId);
				pinchRafId = null;
			}
			const pageEl = pageContainerRef.current;
			if (pageEl) {
				pageEl.style.transform = "";
				pageEl.style.transformOrigin = "";
				pageEl.style.willChange = "";
			}
			if (pinchBadgeRef.current) pinchBadgeRef.current.style.opacity = "0";
		};
		const getCurrentGestureMode = () => {
			if (reflowModeRef.current) return "reflow";
			return scrollModeRef.current === "vertical" ? "vertical" : "horizontal";
		};
		const handleTouchStart = (e) => {
			if (selectionOverlayRef.current?.isDragging() || activePointerIdRef.current !== null || autoInkPointerIdRef.current !== null) {
				cancelPendingLongPress();
				cancelPendingSingleTap();
				activeSwipe = null;
				return;
			}
			if (e.touches.length >= 2) {
				cancelPendingLongPress();
				cancelPendingSingleTap();
			}
			if (e.touches.length === 2) {
				activeSwipe = null;
				setSwipeHint(null);
				const t1 = e.touches[0];
				const t2 = e.touches[1];
				const dist = getTouchDistance(t1, t2);
				if (dist < 10) return;
				const containerRect = container.getBoundingClientRect();
				const midClientX = (t1.clientX + t2.clientX) / 2;
				const midClientY = (t1.clientY + t2.clientY) / 2;
				const focalX = midClientX - containerRect.left;
				const focalY = midClientY - containerRect.top;
				const pageRect = pageContainerRef.current?.getBoundingClientRect();
				const originX = pageRect ? midClientX - pageRect.left : focalX;
				const originY = pageRect ? midClientY - pageRect.top : focalY;
				activePinch = {
					initialZoom: zoomRef.current,
					initialDistance: dist,
					focalX,
					focalY,
					originX,
					originY,
					latestZoom: zoomRef.current,
					latestScale: 1
				};
				return;
			}
			if (e.touches.length === 1 && toolRef.current === "read" && getCurrentGestureMode() === "horizontal") {
				if (e.target?.closest("button, a, input, textarea, [role=\"dialog\"], [role=\"menu\"], [data-selection-handle]")) {
					activeSwipe = null;
					return;
				}
				if (selectionOverlayRef.current?.isActive()) {
					activeSwipe = null;
					return;
				}
				const sel = window.getSelection();
				if (sel && !sel.isCollapsed && sel.toString().trim().length > 0) {
					activeSwipe = null;
					return;
				}
				const t = e.touches[0];
				activeSwipe = {
					startX: t.clientX,
					startY: t.clientY,
					startTime: Date.now(),
					startScrollLeft: container.scrollLeft
				};
			} else activeSwipe = null;
		};
		const handleTouchMove = (e) => {
			if (selectionOverlayRef.current?.isDragging() || activePointerIdRef.current !== null || autoInkPointerIdRef.current !== null) {
				e.preventDefault();
				activeSwipe = null;
				setSwipeHint(null);
				return;
			}
			if (activePinch && e.touches.length === 2) {
				e.preventDefault();
				const dist = getTouchDistance(e.touches[0], e.touches[1]);
				const { targetZoom, previewScale } = computePinchZoom(activePinch.initialZoom, activePinch.initialDistance, dist);
				activePinch.latestZoom = targetZoom;
				activePinch.latestScale = previewScale;
				if (pinchRafId === null) pinchRafId = window.requestAnimationFrame(() => {
					pinchRafId = null;
					if (!activePinch) return;
					applyPagePinchTransform(activePinch.latestScale, activePinch.originX, activePinch.originY, activePinch.latestZoom);
				});
				return;
			}
			if (activeSwipe && getCurrentGestureMode() === "horizontal" && e.touches.length === 1 && toolRef.current === "read") {
				if (selectionOverlayRef.current?.isActive()) {
					activeSwipe = null;
					setSwipeHint(null);
					return;
				}
				const sel = window.getSelection();
				if (sel && !sel.isCollapsed && sel.toString().trim().length > 0) {
					activeSwipe = null;
					setSwipeHint(null);
					return;
				}
				const t = e.touches[0];
				const dx = t.clientX - activeSwipe.startX;
				const dy = t.clientY - activeSwipe.startY;
				const absX = Math.abs(dx);
				if (absX > 26 && absX > Math.abs(dy) * 1.4) {
					const dir = dx < 0 ? "next" : "prev";
					const curPage = pageNumberRef.current;
					const maxPage = totalPagesRef.current;
					const canGo = dir === "next" ? curPage < maxPage : curPage > 1;
					const maxScrollLeft = Math.max(0, container.scrollWidth - container.clientWidth);
					const atEdge = zoomRef.current <= 1.02 || maxScrollLeft <= 6 || dir === "next" && activeSwipe.startScrollLeft >= maxScrollLeft - 6 || dir === "prev" && activeSwipe.startScrollLeft <= 6;
					if (canGo && atEdge) setSwipeHint({
						direction: dir,
						targetPage: dir === "next" ? curPage + 1 : curPage - 1
					});
					else setSwipeHint(null);
				} else setSwipeHint(null);
			} else if (activeSwipe) {
				activeSwipe = null;
				setSwipeHint(null);
			}
		};
		const finishPinch = () => {
			if (!activePinch) return;
			const finished = activePinch;
			activePinch = null;
			lastPinchEndAtRef.current = Date.now();
			cancelPendingSingleTap();
			const clampedNext = clampPdfZoom(finished.latestZoom);
			if (Math.abs(clampedNext - zoomRef.current) >= .02) applyZoomKeepingFocalPoint(clampedNext, finished.focalX, finished.focalY);
			else clearPagePinchTransform();
		};
		const handleTouchEnd = (e) => {
			if (activePinch && e.touches.length < 2) {
				finishPinch();
				activeSwipe = null;
				setSwipeHint(null);
				return;
			}
			if (activeSwipe && e.touches.length === 0 && e.changedTouches.length > 0) {
				const swipe = activeSwipe;
				activeSwipe = null;
				setSwipeHint(null);
				const mode = getCurrentGestureMode();
				if (mode !== "horizontal") return;
				if (selectionOverlayRef.current?.isDragging() || selectionOverlayRef.current?.isActive()) return;
				const sel = window.getSelection();
				if (sel && !sel.isCollapsed && sel.toString().trim().length > 0) return;
				const t = e.changedTouches[0];
				const decision = evaluatePageSwipe({
					deltaX: t.clientX - swipe.startX,
					deltaY: t.clientY - swipe.startY,
					durationMs: Date.now() - swipe.startTime,
					zoom: zoomRef.current,
					scrollLeft: swipe.startScrollLeft,
					scrollWidth: container.scrollWidth,
					clientWidth: container.clientWidth,
					mode
				});
				if (decision === "next" && pageNumberRef.current < totalPagesRef.current) {
					cancelPendingSingleTap();
					lastSwipeFlipAtRef.current = Date.now();
					setPageNumber((p) => stepSpreadPage(p, 1, totalPagesRef.current, effectiveTwoPageSpreadRef.current));
				} else if (decision === "prev" && pageNumberRef.current > 1) {
					cancelPendingSingleTap();
					lastSwipeFlipAtRef.current = Date.now();
					setPageNumber((p) => stepSpreadPage(p, -1, totalPagesRef.current, effectiveTwoPageSpreadRef.current));
				}
			}
		};
		const handleTouchCancel = () => {
			finishPinch();
			activeSwipe = null;
			setSwipeHint(null);
		};
		const handleWheel = (e) => {
			if (!e.ctrlKey && !e.metaKey) return;
			e.preventDefault();
			const containerRect = container.getBoundingClientRect();
			const pageRect = pageContainerRef.current?.getBoundingClientRect();
			const factor = Math.exp(-e.deltaY * .004);
			const baseZoom = wheelAccumZoom ?? zoomRef.current;
			const nextZoom = clampPdfZoom(baseZoom * factor);
			wheelAccumZoom = nextZoom;
			wheelFocalX = e.clientX - containerRect.left;
			wheelFocalY = e.clientY - containerRect.top;
			const originX = pageRect ? e.clientX - pageRect.left : wheelFocalX;
			const originY = pageRect ? e.clientY - pageRect.top : wheelFocalY;
			const previewScale = nextZoom / Math.max(.1, zoomRef.current);
			applyPagePinchTransform(previewScale, originX, originY, nextZoom);
			if (wheelCommitTimer !== null) window.clearTimeout(wheelCommitTimer);
			wheelCommitTimer = window.setTimeout(() => {
				wheelCommitTimer = null;
				const committed = wheelAccumZoom;
				wheelAccumZoom = null;
				if (committed !== null && Math.abs(committed - zoomRef.current) >= .02) applyZoomKeepingFocalPoint(committed, wheelFocalX, wheelFocalY);
				else clearPagePinchTransform();
			}, 110);
		};
		const handleContainerScroll = () => {
			cancelPendingLongPress();
			cancelPendingSingleTap();
		};
		container.addEventListener("touchstart", handleTouchStart, { passive: true });
		container.addEventListener("touchmove", handleTouchMove, { passive: false });
		container.addEventListener("touchend", handleTouchEnd, { passive: true });
		container.addEventListener("touchcancel", handleTouchCancel, { passive: true });
		container.addEventListener("wheel", handleWheel, { passive: false });
		container.addEventListener("scroll", handleContainerScroll, { passive: true });
		return () => {
			if (wheelCommitTimer !== null) window.clearTimeout(wheelCommitTimer);
			clearPagePinchTransform();
			container.removeEventListener("touchstart", handleTouchStart);
			container.removeEventListener("touchmove", handleTouchMove);
			container.removeEventListener("touchend", handleTouchEnd);
			container.removeEventListener("touchcancel", handleTouchCancel);
			container.removeEventListener("wheel", handleWheel);
			container.removeEventListener("scroll", handleContainerScroll);
		};
	}, [
		activePointerIdRef,
		applyZoomKeepingFocalPoint,
		autoInkPointerIdRef,
		cancelPendingLongPress,
		cancelPendingSingleTap,
		effectiveTwoPageSpreadRef,
		lastPinchEndAtRef,
		lastSwipeFlipAtRef,
		loadError,
		pageContainerRef,
		pageNumberRef,
		pinchBadgeRef,
		reflowMode,
		reflowModeRef,
		scrollContainerRef,
		scrollMode,
		scrollModeRef,
		selectionOverlayRef,
		setPageNumber,
		setSwipeHint,
		toolRef,
		totalPagesRef,
		zoomRef
	]);
}
// src/hooks/useReaderKeyboardShortcuts.ts
/**
* Keyboard shortcuts for the PDF reader (Ctrl/Cmd+F search, undo/redo, Alt+ArrowLeft back,
* + / - / 0 zoom, Space & Arrow keys for pacer/TTS or page turns).
*/
function useReaderKeyboardShortcuts({ setShowDocSearch, keepChromeAwake, docSearchInputRef, showCardModal, showCompleteSheet, showSaveSheet, showDocSearch, wordPacerEnabled, undoAnnotRef, redoAnnotRef, jumpHistoryRef, handleJumpBack, zoomRef, applyZoomKeepingFocalPoint, setColumnSnap, speechPrefsRef, toggleSpeechPlayRef, togglePacerPlayRef, stepSpeechSentenceRef, stepPacerRef, totalPagesRef, effectiveTwoPageSpreadRef, setPageNumber }) {
	(0, import_react.useEffect)(() => {
		const handleKeyDown = (e) => {
			if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "f") {
				e.preventDefault();
				setShowDocSearch(true);
				keepChromeAwake();
				window.setTimeout(() => docSearchInputRef.current?.focus(), 40);
				return;
			}
			const target = e.target;
			if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
			if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
				if (!showCardModal && !showCompleteSheet && !showSaveSheet) {
					e.preventDefault();
					if (e.shiftKey) redoAnnotRef.current();
					else undoAnnotRef.current();
					return;
				}
			}
			if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === "y") {
				if (!showCardModal && !showCompleteSheet && !showSaveSheet) {
					e.preventDefault();
					redoAnnotRef.current();
					return;
				}
			}
			if (e.altKey && e.key === "ArrowLeft" && jumpHistoryRef.current.length > 0) {
				e.preventDefault();
				handleJumpBack();
				return;
			}
			if (e.key === "+" || e.key === "=") {
				e.preventDefault();
				applyZoomKeepingFocalPoint(stepPdfZoom(zoomRef.current, "in"));
			} else if (e.key === "-" || e.key === "_") {
				e.preventDefault();
				applyZoomKeepingFocalPoint(stepPdfZoom(zoomRef.current, "out"));
			} else if (e.key === "0") {
				e.preventDefault();
				setColumnSnap("full");
				applyZoomKeepingFocalPoint(1);
			} else if (!showCardModal && !showCompleteSheet && !showSaveSheet) {
				if (wordPacerEnabled && !showDocSearch) {
					const inVoiceMode = speechPrefsRef.current.dockMode === "speech";
					if (e.key === " " && !(target?.tagName === "BUTTON" || target?.tagName === "A" || target?.tagName === "SELECT")) {
						e.preventDefault();
						if (inVoiceMode) toggleSpeechPlayRef.current();
						else togglePacerPlayRef.current();
						return;
					}
					if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && !e.altKey && !e.shiftKey) {
						e.preventDefault();
						if (inVoiceMode) stepSpeechSentenceRef.current(e.key === "ArrowRight" ? 1 : -1);
						else stepPacerRef.current(e.key === "ArrowRight" ? 1 : -1);
						return;
					}
				}
				const pageAction = mapHardwareKeyToPageAction(e.key);
				if (pageAction === "next") {
					e.preventDefault();
					setPageNumber((p) => stepSpreadPage(p, 1, totalPagesRef.current, effectiveTwoPageSpreadRef.current));
				} else if (pageAction === "prev") {
					e.preventDefault();
					setPageNumber((p) => stepSpreadPage(p, -1, totalPagesRef.current, effectiveTwoPageSpreadRef.current));
				}
			}
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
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
		zoomRef
	]);
}
// src/hooks/useReaderAnnotationPointerTools.ts
/**
* Encapsulates pointer down/move/up handlers for both Read Mode (stylus auto-ink +
* stationary long-press word-snap selection) and active annotation overlay tools
* (1-swipe word-snap highlight/underline, straight-line drag, freehand pen, eraser, diagram snip).
*/
function useReaderAnnotationPointerTools(opts) {
	const { bookId, primaryDisplayPage, tool, toolRef, penSubTool, highlightColor, straightLineHighlight, palmRejection, reflowMode, scrollMode, pageViewport, pageContainerRef, canvasRef, selectionOverlayRef, pageTextItemsRef, activePointerIdRef, autoInkPointerIdRef, activeSwipeHighlightPointerRef, lastStylusSeenAtRef, longPressOriginRef, longPressTimerRef, suppressNextTapUntilRef, dragOriginRef, dragBox, setDragBox, liveInkStrokeRef, setLiveInkStroke, erasedIdsInDragRef, setIsActiveAnnotationStroke, getRelativePoint, toPdfInkPoint, cancelPendingLongPress, noteStylusActivity, commitInkStroke, tryEraseInkStrokeAt, onAddAnnotation, setAnnotHistory, flashNotice, handleSnipCommitted } = opts;
	const handlePageSurfacePointerDown = (e) => {
		if (tool !== "read" || !pageViewport) return;
		if (e.target?.closest("button, a, input, textarea, [data-selection-handle]")) return;
		const gate = shouldAcceptAnnotationPointer({
			pointerType: e.pointerType,
			tool: "read",
			palmRejectionEnabled: palmRejection,
			lastStylusSeenAt: lastStylusSeenAtRef.current,
			nowMs: Date.now(),
			contactWidth: e.width,
			contactHeight: e.height
		});
		if (gate.accept && gate.autoInk) {
			cancelPendingLongPress();
			noteStylusActivity();
			e.preventDefault();
			try {
				e.currentTarget.setPointerCapture(e.pointerId);
			} catch {}
			autoInkPointerIdRef.current = e.pointerId;
			setIsActiveAnnotationStroke(true);
			const pt = getRelativePoint(e);
			const pdfPt = toPdfInkPoint(pt, e.pressure);
			if (pdfPt) {
				const stroke = [pdfPt];
				liveInkStrokeRef.current = stroke;
				setLiveInkStroke(stroke);
			}
			return;
		}
		if (e.pointerType === "mouse" && e.button !== 0) return;
		if (reflowMode || scrollMode === "vertical") return;
		cancelPendingLongPress();
		const pointerId = e.pointerId;
		const startX = e.clientX;
		const startY = e.clientY;
		longPressOriginRef.current = {
			pointerId,
			clientX: startX,
			clientY: startY
		};
		longPressTimerRef.current = window.setTimeout(() => {
			longPressTimerRef.current = null;
			const origin = longPressOriginRef.current;
			longPressOriginRef.current = null;
			if (!origin || origin.pointerId !== pointerId) return;
			if (toolRef.current !== "read") return;
			const pageRect = pageContainerRef.current?.getBoundingClientRect();
			if (!pageRect || pageRect.width <= 0) return;
			if (selectionOverlayRef.current?.startLongPressWordSelection(origin.pointerId, origin.clientX, origin.clientY, pageRect)) {
				window.getSelection()?.removeAllRanges();
				suppressNextTapUntilRef.current = Date.now() + 650;
			}
		}, 200);
	};
	const handlePageSurfacePointerMove = (e) => {
		const lp = longPressOriginRef.current;
		if (lp && lp.pointerId === e.pointerId) {
			if (Math.hypot(e.clientX - lp.clientX, e.clientY - lp.clientY) > 10) cancelPendingLongPress();
		}
		if (autoInkPointerIdRef.current === e.pointerId && liveInkStrokeRef.current) {
			e.preventDefault();
			const pt = getRelativePoint(e);
			const pdfPt = toPdfInkPoint(pt, e.pressure);
			if (!pdfPt) return;
			const prev = liveInkStrokeRef.current;
			const last = prev[prev.length - 1];
			if (Math.hypot(pdfPt.x - last.x, pdfPt.y - last.y) >= .8) {
				const next = [...prev, pdfPt];
				liveInkStrokeRef.current = next;
				setLiveInkStroke(next);
			}
		}
	};
	const handlePageSurfacePointerUp = (e) => {
		if (longPressOriginRef.current?.pointerId === e.pointerId) cancelPendingLongPress();
		if (autoInkPointerIdRef.current === e.pointerId) {
			autoInkPointerIdRef.current = null;
			setIsActiveAnnotationStroke(false);
			const stroke = liveInkStrokeRef.current;
			liveInkStrokeRef.current = null;
			setLiveInkStroke(null);
			if (stroke && stroke.length >= 2) commitInkStroke(stroke);
		}
	};
	const handleOverlayPointerDown = (e) => {
		if (tool === "read" || !pageViewport) return;
		const gate = shouldAcceptAnnotationPointer({
			pointerType: e.pointerType,
			tool,
			palmRejectionEnabled: palmRejection,
			lastStylusSeenAt: lastStylusSeenAtRef.current,
			nowMs: Date.now(),
			contactWidth: e.width,
			contactHeight: e.height
		});
		if (gate.isStylus) noteStylusActivity();
		if (!gate.accept) return;
		e.preventDefault();
		try {
			e.currentTarget.setPointerCapture(e.pointerId);
		} catch {}
		activePointerIdRef.current = e.pointerId;
		setIsActiveAnnotationStroke(true);
		if (tool === "highlight" && !straightLineHighlight || tool === "underline") {
			const pageRect = pageContainerRef.current?.getBoundingClientRect();
			if (pageRect && selectionOverlayRef.current?.startSwipeSelection(tool, e.pointerId, e.clientX, e.clientY, pageRect)) {
				activeSwipeHighlightPointerRef.current = e.pointerId;
				return;
			}
		}
		const pt = getRelativePoint(e);
		if (tool === "pen") {
			const pdfPt = toPdfInkPoint(pt, e.pressure);
			if (penSubTool === "erase") {
				erasedIdsInDragRef.current = /* @__PURE__ */ new Set();
				if (pdfPt) tryEraseInkStrokeAt(pdfPt);
				return;
			}
			if (pdfPt) {
				const stroke = [pdfPt];
				liveInkStrokeRef.current = stroke;
				setLiveInkStroke(stroke);
			}
			return;
		}
		dragOriginRef.current = pt;
		if (tool === "highlight" && straightLineHighlight) {
			const box = buildStraightLineHighlightBox({
				startX: pt.x,
				startY: pt.y,
				currentX: pt.x,
				lineHeightPx: 18
			});
			setDragBox({
				x1: box.x,
				y1: box.y,
				x2: box.x + box.width,
				y2: box.y + box.height
			});
		} else setDragBox({
			x1: pt.x,
			y1: pt.y,
			x2: pt.x,
			y2: pt.y
		});
	};
	const handleOverlayPointerMove = (e) => {
		if (activePointerIdRef.current !== e.pointerId) return;
		if (activeSwipeHighlightPointerRef.current === e.pointerId) {
			selectionOverlayRef.current?.updateSwipeSelection(e.pointerId, e.clientX, e.clientY);
			return;
		}
		const pt = getRelativePoint(e);
		if (tool === "pen") {
			const pdfPt = toPdfInkPoint(pt, e.pressure);
			if (penSubTool === "erase") {
				if (pdfPt) tryEraseInkStrokeAt(pdfPt);
				return;
			}
			if (!liveInkStrokeRef.current || !pdfPt) return;
			const prev = liveInkStrokeRef.current;
			const last = prev[prev.length - 1];
			if (Math.hypot(pdfPt.x - last.x, pdfPt.y - last.y) >= .8) {
				const next = [...prev, pdfPt];
				liveInkStrokeRef.current = next;
				setLiveInkStroke(next);
			}
			return;
		}
		if (!dragOriginRef.current) return;
		if (tool === "highlight" && straightLineHighlight) {
			const box = buildStraightLineHighlightBox({
				startX: dragOriginRef.current.x,
				startY: dragOriginRef.current.y,
				currentX: pt.x,
				lineHeightPx: 18
			});
			setDragBox({
				x1: box.x,
				y1: box.y,
				x2: box.x + box.width,
				y2: box.y + box.height
			});
			return;
		}
		setDragBox({
			x1: dragOriginRef.current.x,
			y1: dragOriginRef.current.y,
			x2: pt.x,
			y2: pt.y
		});
	};
	const handleOverlayPointerUp = (e) => {
		if (activePointerIdRef.current !== e.pointerId) return;
		activePointerIdRef.current = null;
		setIsActiveAnnotationStroke(false);
		try {
			if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
		} catch {}
		if (activeSwipeHighlightPointerRef.current === e.pointerId) {
			activeSwipeHighlightPointerRef.current = null;
			selectionOverlayRef.current?.finishSwipeSelection(e.pointerId);
			return;
		}
		if (tool === "pen") {
			if (penSubTool === "erase") {
				if (erasedIdsInDragRef.current.size > 0) flashNotice(`Erased ${erasedIdsInDragRef.current.size} pen stroke${erasedIdsInDragRef.current.size === 1 ? "" : "s"}`);
				erasedIdsInDragRef.current = /* @__PURE__ */ new Set();
				return;
			}
			const stroke = liveInkStrokeRef.current;
			liveInkStrokeRef.current = null;
			setLiveInkStroke(null);
			if (stroke && stroke.length >= 2) commitInkStroke(stroke);
			return;
		}
		if (!dragBox || !pageViewport) {
			dragOriginRef.current = null;
			setDragBox(null);
			return;
		}
		const left = Math.min(dragBox.x1, dragBox.x2);
		const right = Math.max(dragBox.x1, dragBox.x2);
		const top = Math.min(dragBox.y1, dragBox.y2);
		const bottom = Math.max(dragBox.y1, dragBox.y2);
		const w = right - left;
		const h = bottom - top;
		dragOriginRef.current = null;
		setDragBox(null);
		if (w < 14) return;
		if (tool === "snip" && h < 8) return;
		if (tool === "highlight" || tool === "underline") {
			const effectiveTop = h < 14 ? Math.max(0, (top + bottom) / 2 - 9) : top;
			const effectiveBottom = h < 14 ? Math.min(pageViewport.height, (top + bottom) / 2 + 9) : bottom;
			const pdfRect = {
				x1: left / pageViewport.scale,
				x2: right / pageViewport.scale,
				y1: pageViewport.pdfHeight - effectiveBottom / pageViewport.scale,
				y2: pageViewport.pdfHeight - effectiveTop / pageViewport.scale
			};
			const extractedText = extractTextForPdfRects(pageTextItemsRef.current, [pdfRect]);
			const newAnn = {
				id: `ann_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
				bookId,
				pageNumber: primaryDisplayPage,
				kind: tool,
				color: highlightColor,
				rects: normalizeHighlightRects([pdfRect]),
				selectedText: extractedText || void 0,
				createdAt: Date.now(),
				syncedToPdf: false,
				source: "vade"
			};
			onAddAnnotation(newAnn);
			setAnnotHistory((prev) => pushAnnotationAction(prev, {
				type: "add",
				ann: newAnn
			}));
			flashNotice(tool === "underline" ? extractedText ? "Underline saved with captured text" : "Underline added to page (ready to embed into PDF)" : extractedText ? "Highlight saved with captured text" : "Highlight added to page (ready to embed into PDF)", { canUndo: true });
		} else if (tool === "snip" && canvasRef.current) {
			const srcCanvas = canvasRef.current;
			const dprX = srcCanvas.width / pageViewport.width;
			const dprY = srcCanvas.height / pageViewport.height;
			const cropCanvas = document.createElement("canvas");
			cropCanvas.width = Math.max(1, Math.round(w * dprX));
			cropCanvas.height = Math.max(1, Math.round(h * dprY));
			const cctx = cropCanvas.getContext("2d");
			if (cctx) {
				cctx.drawImage(srcCanvas, left * dprX, top * dprY, w * dprX, h * dprY, 0, 0, cropCanvas.width, cropCanvas.height);
				canvasToWebpBlob(cropCanvas, .85).then(({ blob, mimeType }) => {
					const previewUrl = URL.createObjectURL(blob);
					handleSnipCommitted({
						blob,
						previewUrl,
						mimeType,
						sizeBytes: blob.size
					}, primaryDisplayPage);
				});
			}
		}
	};
	return {
		handlePageSurfacePointerDown,
		handlePageSurfacePointerMove,
		handlePageSurfacePointerUp,
		handleOverlayPointerDown,
		handleOverlayPointerMove,
		handleOverlayPointerUp
	};
}
// src/hooks/useReaderSpeechController.ts
function useReaderSpeechController({ bookId, bookTitle, bookAbbreviations, activeTopicId, wordPacer, effectiveSpeechPrefs, updateSpeechPrefs, speechPrefsRef, speechStatus, setSpeechStatus, speechStatusRef, totalPagesRef, pageNumberRef, bookTitleRef, bookTopicsRef, bookAbbreviationsRef, effectiveTwoPageSpreadRef, spreadPairRef, pacerPageWordsRef, pacerPendingTargetRef, pacerCursorStore, setPageNumber, setPacerIsPlaying, syncPacerCursor, extractReadableWordsForPage, flashNotice, keepChromeAwake }) {
	const [speechActiveSource, setSpeechActiveSource] = (0, import_react.useState)(null);
	const [isSpeakingSelection, setIsSpeakingSelection] = (0, import_react.useState)(false);
	const [showSpeechRuleModal, setShowSpeechRuleModal] = (0, import_react.useState)(false);
	const [speechRuleInitialTerm, setSpeechRuleInitialTerm] = (0, import_react.useState)("");
	const speechSessionRef = (0, import_react.useRef)(null);
	const speechSessionChunksRef = (0, import_react.useRef)([]);
	const speechSessionChunkIdxRef = (0, import_react.useRef)(0);
	const speechSessionPageRef = (0, import_react.useRef)(pageNumberRef.current);
	const speechRunNonceRef = (0, import_react.useRef)(0);
	const selectionSpeechSessionRef = (0, import_react.useRef)(null);
	const speechFallbackNotifiedRef = (0, import_react.useRef)(false);
	const selectionSpeechNonceRef = (0, import_react.useRef)(0);
	const lastAppliedSpeechNotationRef = (0, import_react.useRef)({
		expandClinicalNotation: effectiveSpeechPrefs.expandClinicalNotation,
		cleanNarration: effectiveSpeechPrefs.cleanNarration,
		naturalPauses: effectiveSpeechPrefs.naturalPauses,
		tableFigureMode: effectiveSpeechPrefs.tableFigureMode,
		customJson: JSON.stringify(effectiveSpeechPrefs.customPronunciations),
		bookAbbrJson: JSON.stringify(bookAbbreviations ?? [])
	});
	const stopDockSpeech = (0, import_react.useCallback)(() => {
		speechRunNonceRef.current += 1;
		if (speechSessionRef.current) {
			speechSessionRef.current.stop();
			speechSessionRef.current = null;
		}
		speechSessionChunksRef.current = [];
		speechSessionChunkIdxRef.current = 0;
		setSpeechStatus("idle");
		setSpeechActiveSource(null);
	}, []);
	const stopSelectionSpeech = (0, import_react.useCallback)(() => {
		selectionSpeechNonceRef.current += 1;
		if (selectionSpeechSessionRef.current) {
			selectionSpeechSessionRef.current.stop();
			selectionSpeechSessionRef.current = null;
		}
		setIsSpeakingSelection(false);
	}, []);
	(0, import_react.useEffect)(() => {
		return () => {
			speechRunNonceRef.current += 1;
			selectionSpeechNonceRef.current += 1;
			stopAllActiveVadeSpeech();
			speechSessionRef.current = null;
			selectionSpeechSessionRef.current = null;
		};
	}, [bookId]);
	const startSpeechFromPage = (0, import_react.useCallback)(async (requestedPage, targetWordIndex = 0, preferLastChunk = false) => {
		const runNonce = ++speechRunNonceRef.current;
		stopSelectionSpeech();
		setPacerIsPlaying(false);
		if (speechSessionRef.current) {
			speechSessionRef.current.stop();
			speechSessionRef.current = null;
		}
		const maxPages = Math.max(1, totalPagesRef.current);
		let scanPg = Math.max(1, Math.min(maxPages, requestedPage));
		const prefs = speechPrefsRef.current;
		let resolvedWords = [];
		while (scanPg >= 1 && scanPg <= maxPages) {
			if (speechRunNonceRef.current !== runNonce) return;
			const words = await extractReadableWordsForPage(scanPg);
			if (speechRunNonceRef.current !== runNonce) return;
			if (findFirstReadableWordIndex(words) !== null) {
				resolvedWords = words;
				break;
			}
			if (!prefs.autoAdvancePages || scanPg >= maxPages) {
				setSpeechStatus("idle");
				flashNotice(scanPg >= maxPages ? "Reached end of book" : `No selectable text on page ${scanPg}`);
				return;
			}
			scanPg += 1;
		}
		if (scanPg !== requestedPage) flashNotice(`Skipped scanned page → p. ${scanPg}`);
		const chunks = buildPageSpeechChunks(scanPg, resolvedWords, {
			expandClinicalNotation: prefs.expandClinicalNotation,
			cleanNarration: prefs.cleanNarration,
			naturalPauses: prefs.naturalPauses,
			tableFigureMode: prefs.tableFigureMode,
			customRules: prefs.customPronunciations,
			bookAbbreviations: bookAbbreviationsRef.current
		});
		if (chunks.length === 0) {
			setSpeechStatus("idle");
			flashNotice(`No readable text on page ${scanPg}`);
			return;
		}
		let startChunkIdx = 0;
		if (preferLastChunk) startChunkIdx = chunks.length - 1;
		else if (targetWordIndex > 0) {
			const matchedIdx = chunks.findIndex((c) => c.endWordIndex >= targetWordIndex);
			startChunkIdx = matchedIdx >= 0 ? matchedIdx : 0;
		}
		if (scanPg !== pageNumberRef.current) setPageNumber(scanPg);
		pacerPendingTargetRef.current = null;
		const startWord = chunks[startChunkIdx].startWordIndex;
		syncPacerCursor(scanPg, startWord, true);
		speechSessionPageRef.current = scanPg;
		speechSessionChunksRef.current = chunks;
		speechSessionChunkIdxRef.current = startChunkIdx;
		speechFallbackNotifiedRef.current = false;
		const pageTopic = findTopicForPage(bookTopicsRef.current, scanPg, activeTopicId)?.title;
		const session = startHybridSpeechSession({
			chunks,
			startChunkIndex: startChunkIdx,
			prefs,
			bookAbbreviations: bookAbbreviationsRef.current,
			mediaContext: {
				title: bookTitleRef.current || bookTitle,
				subtitle: pageTopic ? `${pageTopic} · p. ${scanPg}` : `Page ${scanPg} of ${maxPages}`
			},
			callbacks: {
				onStatusChange: (snap) => {
					if (speechRunNonceRef.current !== runNonce) return;
					setSpeechStatus(snap.status);
					setSpeechActiveSource(snap.source);
					speechSessionChunkIdxRef.current = snap.chunkIndex;
					if (snap.fallbackNotice && !speechFallbackNotifiedRef.current) {
						speechFallbackNotifiedRef.current = true;
						flashNotice(snap.fallbackNotice);
					}
				},
				onWordChange: (chunkPg, wordIdx) => {
					if (speechRunNonceRef.current !== runNonce) return;
					syncPacerCursor(chunkPg, wordIdx, false);
				},
				onChunkStart: (chunk) => {
					if (speechRunNonceRef.current !== runNonce) return;
					speechSessionChunkIdxRef.current = chunk.chunkIndex;
					if (speechPrefsRef.current.autoAdvancePages && scanPg < maxPages && chunks.length > 0 && chunk.chunkIndex >= Math.max(0, chunks.length - 2)) extractReadableWordsForPage(scanPg + 1);
				},
				onSpeechUnavailable: (info) => {
					if (speechRunNonceRef.current !== runNonce) return;
					speechSessionRef.current = null;
					setSpeechStatus("idle");
					setSpeechActiveSource(null);
					flashNotice(info.message, info.platform === "android" ? {
						actionLabel: "TTS Settings",
						onAction: () => {
							openAndroidTtsSettings();
						}
					} : void 0);
				},
				onSequenceComplete: () => {
					if (speechRunNonceRef.current !== runNonce) return;
					speechSessionRef.current = null;
					if (speechPrefsRef.current.autoAdvancePages && scanPg < maxPages) startSpeechFromPage(scanPg + 1, 0, false);
					else {
						setSpeechStatus("idle");
						if (scanPg >= maxPages) flashNotice("Finished reading book aloud");
					}
				},
				onRequestPrevTrack: () => {
					if (scanPg > 1) startSpeechFromPage(scanPg - 1, 0, true);
				},
				onRequestNextTrack: () => {
					if (scanPg < maxPages) startSpeechFromPage(scanPg + 1, 0, false);
				}
			}
		});
		if (speechRunNonceRef.current !== runNonce) {
			session.stop();
			return;
		}
		speechSessionRef.current = session;
	}, [
		activeTopicId,
		bookAbbreviationsRef,
		bookTitle,
		bookTitleRef,
		bookTopicsRef,
		extractReadableWordsForPage,
		flashNotice,
		pageNumberRef,
		pacerPendingTargetRef,
		setPageNumber,
		setPacerIsPlaying,
		speechPrefsRef,
		stopSelectionSpeech,
		syncPacerCursor,
		totalPagesRef
	]);
	const handleToggleSpeechPlay = (0, import_react.useCallback)(() => {
		if (!wordPacer.enabled) return;
		if (speechStatus === "playing" || speechStatus === "loading") {
			speechSessionRef.current?.pause();
			return;
		}
		if (speechStatus === "paused" && speechSessionRef.current) {
			speechSessionRef.current.resume();
			return;
		}
		const snap = pacerCursorStore.getSnapshot();
		const anchorPg = Math.max(1, Math.min(totalPagesRef.current, snap.activePage || pageNumberRef.current));
		startSpeechFromPage(anchorPg, snap.wordIndex ?? 0, false);
	}, [
		wordPacer.enabled,
		speechStatus,
		pacerCursorStore,
		totalPagesRef,
		pageNumberRef,
		startSpeechFromPage
	]);
	const handleSpeechRewindSeconds = (0, import_react.useCallback)((seconds = 10) => {
		if (!wordPacer.enabled) return;
		if (speechSessionRef.current) {
			speechSessionRef.current.rewindSeconds(seconds);
			return;
		}
		const snap = pacerCursorStore.getSnapshot();
		const anchorPg = Math.max(1, Math.min(totalPagesRef.current, snap.activePage || pageNumberRef.current));
		startSpeechFromPage(anchorPg, Math.max(0, (snap.wordIndex ?? 0) - 18), false);
	}, [
		wordPacer.enabled,
		pacerCursorStore,
		totalPagesRef,
		pageNumberRef,
		startSpeechFromPage
	]);
	const handleSpeechStepSentence = (0, import_react.useCallback)((direction) => {
		if (!wordPacer.enabled) return;
		const chunks = speechSessionChunksRef.current;
		const curChunkIdx = speechSessionChunkIdxRef.current;
		if (speechSessionRef.current && chunks.length > 0) {
			const targetIdx = curChunkIdx + direction;
			if (targetIdx >= 0 && targetIdx < chunks.length) {
				speechSessionRef.current.jumpToChunk(targetIdx);
				return;
			}
			const curPg = speechSessionPageRef.current;
			if (direction === 1 && curPg < totalPagesRef.current) {
				startSpeechFromPage(curPg + 1, 0, false);
				return;
			}
			if (direction === -1 && curPg > 1) {
				startSpeechFromPage(curPg - 1, 0, true);
				return;
			}
			flashNotice(direction === 1 ? "Reached end of book" : "At start of book");
			return;
		}
		const snap = pacerCursorStore.getSnapshot();
		const curPg = snap.activePage || pageNumberRef.current;
		if (direction === -1 && curPg > 1) startSpeechFromPage(curPg - 1, 0, true);
		else if (direction === 1 && curPg < totalPagesRef.current) startSpeechFromPage(curPg + 1, 0, false);
		else startSpeechFromPage(curPg, snap.wordIndex ?? 0, false);
	}, [
		wordPacer.enabled,
		totalPagesRef,
		flashNotice,
		pacerCursorStore,
		pageNumberRef,
		startSpeechFromPage
	]);
	const handleSpeechStepWord = (0, import_react.useCallback)((direction) => {
		if (!wordPacer.enabled) return;
		const maxPages = Math.max(1, totalPagesRef.current);
		const snap = pacerCursorStore.getSnapshot();
		const activeSessionPg = speechSessionRef.current ? speechSessionPageRef.current : 0;
		const curPg = Math.max(1, Math.min(maxPages, activeSessionPg || snap.activePage || pageNumberRef.current));
		const words = pacerPageWordsRef.current.get(curPg) ?? [];
		const nextWordIdx = words.length > 0 ? snap.wordIndex !== null ? findNextReadableWordIndex(words, snap.wordIndex, direction, 1) : direction === 1 ? findFirstReadableWordIndex(words) : findLastReadableChunkStartIndex(words, 1) : null;
		if (nextWordIdx !== null) {
			if (!(effectiveTwoPageSpreadRef.current ? curPg === spreadPairRef.current.leftPage || curPg === spreadPairRef.current.rightPage : curPg === pageNumberRef.current)) setPageNumber(curPg);
			syncPacerCursor(curPg, nextWordIdx, true);
			if (speechSessionRef.current) {
				if (!speechSessionRef.current.jumpToWord(nextWordIdx) && speechStatusRef.current !== "paused") startSpeechFromPage(curPg, nextWordIdx, false);
			}
			return;
		}
		const isActivePlaying = speechStatusRef.current === "playing" || speechStatusRef.current === "loading";
		if (direction === 1) {
			if (curPg >= maxPages) {
				flashNotice("Reached end of book");
				return;
			}
			const nextPage = curPg + 1;
			if (isActivePlaying) {
				startSpeechFromPage(nextPage, 0, false);
				return;
			}
			stopDockSpeech();
			if (nextPage !== pageNumberRef.current) setPageNumber(nextPage);
			const nextWords = pacerPageWordsRef.current.get(nextPage);
			if (nextWords) syncPacerCursor(nextPage, findFirstReadableWordIndex(nextWords), true);
			else {
				pacerPendingTargetRef.current = {
					page: nextPage,
					edge: "first"
				};
				syncPacerCursor(nextPage, null, true);
			}
		} else {
			if (curPg <= 1) {
				flashNotice("At start of book");
				return;
			}
			const prevPage = curPg - 1;
			if (isActivePlaying) {
				(async () => {
					const prevWords = pacerPageWordsRef.current.get(prevPage) ?? await extractReadableWordsForPage(prevPage);
					const lastIdx = prevWords ? findLastReadableChunkStartIndex(prevWords, 1) : null;
					startSpeechFromPage(prevPage, lastIdx ?? 0, lastIdx === null);
				})();
				return;
			}
			stopDockSpeech();
			if (prevPage !== pageNumberRef.current) setPageNumber(prevPage);
			const prevWords = pacerPageWordsRef.current.get(prevPage);
			if (prevWords) syncPacerCursor(prevPage, findLastReadableChunkStartIndex(prevWords, 1), true);
			else {
				pacerPendingTargetRef.current = {
					page: prevPage,
					edge: "last"
				};
				syncPacerCursor(prevPage, null, true);
			}
		}
	}, [
		wordPacer.enabled,
		totalPagesRef,
		pacerCursorStore,
		pageNumberRef,
		pacerPageWordsRef,
		effectiveTwoPageSpreadRef,
		spreadPairRef,
		setPageNumber,
		syncPacerCursor,
		speechStatusRef,
		startSpeechFromPage,
		flashNotice,
		stopDockSpeech,
		pacerPendingTargetRef,
		extractReadableWordsForPage
	]);
	const handleChangeDockMode = (0, import_react.useCallback)((nextMode) => {
		if (nextMode === "speech") setPacerIsPlaying(false);
		else stopDockSpeech();
		updateSpeechPrefs((prev) => ({
			...prev,
			dockMode: nextMode
		}));
	}, [
		setPacerIsPlaying,
		stopDockSpeech,
		updateSpeechPrefs
	]);
	const handleListenSelection = (0, import_react.useCallback)((text, pgNumber) => {
		const cleaned = text.trim();
		if (!cleaned) return;
		if (isSpeakingSelection) {
			stopSelectionSpeech();
			return;
		}
		setPacerIsPlaying(false);
		stopDockSpeech();
		const selNonce = ++selectionSpeechNonceRef.current;
		setIsSpeakingSelection(true);
		selectionSpeechSessionRef.current = speakClinicalPassage({
			text: cleaned,
			pageNumber: pgNumber,
			prefs: speechPrefsRef.current,
			bookAbbreviations: bookAbbreviationsRef.current,
			mediaContext: {
				title: bookTitleRef.current || bookTitle,
				subtitle: `Selected passage · p. ${pgNumber}`
			},
			onSpeechUnavailable: (info) => {
				if (selectionSpeechNonceRef.current !== selNonce) return;
				selectionSpeechSessionRef.current = null;
				setIsSpeakingSelection(false);
				flashNotice(info.message, info.platform === "android" ? {
					actionLabel: "TTS Settings",
					onAction: () => {
						openAndroidTtsSettings();
					}
				} : void 0);
			},
			onComplete: () => {
				if (selectionSpeechNonceRef.current !== selNonce) return;
				selectionSpeechSessionRef.current = null;
				setIsSpeakingSelection(false);
			}
		});
	}, [
		bookAbbreviationsRef,
		bookTitle,
		bookTitleRef,
		flashNotice,
		isSpeakingSelection,
		setPacerIsPlaying,
		speechPrefsRef,
		stopDockSpeech,
		stopSelectionSpeech
	]);
	(0, import_react.useEffect)(() => {
		const curCustomJson = JSON.stringify(effectiveSpeechPrefs.customPronunciations);
		const curBookAbbrJson = JSON.stringify(bookAbbreviations ?? []);
		const chunkShapeChanged = lastAppliedSpeechNotationRef.current.expandClinicalNotation !== effectiveSpeechPrefs.expandClinicalNotation || lastAppliedSpeechNotationRef.current.cleanNarration !== effectiveSpeechPrefs.cleanNarration || lastAppliedSpeechNotationRef.current.naturalPauses !== effectiveSpeechPrefs.naturalPauses || lastAppliedSpeechNotationRef.current.tableFigureMode !== effectiveSpeechPrefs.tableFigureMode || lastAppliedSpeechNotationRef.current.customJson !== curCustomJson || lastAppliedSpeechNotationRef.current.bookAbbrJson !== curBookAbbrJson;
		lastAppliedSpeechNotationRef.current = {
			expandClinicalNotation: effectiveSpeechPrefs.expandClinicalNotation,
			cleanNarration: effectiveSpeechPrefs.cleanNarration,
			naturalPauses: effectiveSpeechPrefs.naturalPauses,
			tableFigureMode: effectiveSpeechPrefs.tableFigureMode,
			customJson: curCustomJson,
			bookAbbrJson: curBookAbbrJson
		};
		if (chunkShapeChanged && speechSessionRef.current && (speechStatusRef.current === "playing" || speechStatusRef.current === "loading")) {
			const snap = pacerCursorStore.getSnapshot();
			const curPg = speechSessionPageRef.current || snap.activePage || pageNumberRef.current;
			startSpeechFromPage(curPg, snap.wordIndex ?? 0, false);
		} else speechSessionRef.current?.updatePreferences(effectiveSpeechPrefs, bookAbbreviations);
		selectionSpeechSessionRef.current?.updatePreferences(effectiveSpeechPrefs, bookAbbreviations);
	}, [
		bookAbbreviations,
		effectiveSpeechPrefs,
		pageNumberRef,
		pacerCursorStore,
		speechStatusRef,
		startSpeechFromPage
	]);
	return {
		speechStatus,
		speechActiveSource,
		isSpeakingSelection,
		showSpeechRuleModal,
		setShowSpeechRuleModal,
		speechRuleInitialTerm,
		speechSessionRef,
		speechSessionPageRef,
		stopDockSpeech,
		stopSelectionSpeech,
		startSpeechFromPage,
		handleToggleSpeechPlay,
		handleSpeechRewindSeconds,
		handleSpeechStepSentence,
		handleSpeechStepWord,
		handleChangeDockMode,
		handleListenSelection,
		handleOpenSpeechRuleComposer: (0, import_react.useCallback)((explicitTerm) => {
			let seed = (explicitTerm ?? "").replace(/\s+/g, " ").trim();
			if (!seed) {
				const snap = pacerCursorStore.getSnapshot();
				const words = pacerPageWordsRef.current.get(snap.activePage);
				if (words && snap.wordIndex !== null && words[snap.wordIndex]) seed = words[snap.wordIndex].text.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
			}
			setSpeechRuleInitialTerm(seed.slice(0, 80));
			setShowSpeechRuleModal(true);
			keepChromeAwake();
		}, [
			keepChromeAwake,
			pacerCursorStore,
			pacerPageWordsRef
		]),
		handleSaveSpeechRule: (0, import_react.useCallback)((rule) => {
			const id = `pron_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
			updateSpeechPrefs((prev) => ({
				...prev,
				customPronunciations: [{
					id,
					...rule
				}, ...prev.customPronunciations.filter((r) => !((rule.matchCase ? r.pattern : r.pattern.toLowerCase()) === (rule.matchCase ? rule.pattern : rule.pattern.toLowerCase()) && r.wholeWord === rule.wholeWord))]
			}));
			flashNotice(`Saved reading rule: ${rule.pattern}`);
		}, [flashNotice, updateSpeechPrefs]),
		handleDeleteSpeechRule: (0, import_react.useCallback)((ruleId) => {
			updateSpeechPrefs((prev) => ({
				...prev,
				customPronunciations: prev.customPronunciations.filter((r) => r.id !== ruleId)
			}));
		}, [updateSpeechPrefs]),
		handlePacerSelectWord: (0, import_react.useCallback)((targetPage, wordIndex) => {
			pacerPendingTargetRef.current = null;
			const words = pacerPageWordsRef.current.get(targetPage);
			let resolvedIdx = wordIndex;
			if (words && words.length > 0) resolvedIdx = resolveReadableWordRange(words, wordIndex, 1)[0] ?? wordIndex;
			syncPacerCursor(targetPage, resolvedIdx);
			if (targetPage !== pageNumberRef.current) setPageNumber(targetPage);
			if (speechPrefsRef.current.dockMode === "speech" && (speechSessionRef.current !== null || speechStatus === "playing" || speechStatus === "loading" || speechStatus === "paused")) startSpeechFromPage(targetPage, resolvedIdx, false);
		}, [
			pageNumberRef,
			pacerPageWordsRef,
			pacerPendingTargetRef,
			setPageNumber,
			speechPrefsRef,
			speechStatus,
			startSpeechFromPage,
			syncPacerCursor
		])
	};
}
// src/components/PdfReaderView.tsx
var ReaderAnnotationInspector = (0, import_react.lazy)(() => __vitePreload(() => import("./ReaderAnnotationInspector-Cp6-7DBj.js").then((m) => ({ default: m.ReaderAnnotationInspector })), __vite__mapDeps([46,1,2,3,47,19,17,18,20,13,14,16,11,12,7,21,22,23,24,25,26,27,28,29,30,31,32,33,5,6,34,36,37,38,8,39,40,41,48])));
var ReaderReflowView = (0, import_react.lazy)(() => __vitePreload(() => import("./ReaderReflowView-4jdoawnm.js").then((m) => ({ default: m.ReaderReflowView })), __vite__mapDeps([49,1,2,3,50,12,14,21,26,13,20,16,11,17,18,22,23,27,28,31,51,24,25,29,30,52,47,5,6,7,34,8,48])));
var ReaderVerticalScrollView = (0, import_react.lazy)(() => __vitePreload(() => import("./ReaderVerticalScrollView-CnGX_1Av.js").then((m) => ({ default: m.ReaderVerticalScrollView })), __vite__mapDeps([53,1,2,31,50,12,14,21,26,13,20,16,11,17,18,22,23,27,28,51,24,25,29,30,54,55,56,47,57])));
var ReaderToolsSheet = (0, import_react.lazy)(() => __vitePreload(() => import("./ReaderToolsSheet-D8YxUQhm.js").then((m) => ({ default: m.ReaderToolsSheet })), __vite__mapDeps([58,1,2,3,59,27,31,7,47])));
var PdfReaderView = ({ book, initialPage, initialReflowMode = false, initialScrollTop, initialZoom, activeTopicId, targetYFraction, targetPassageLabel, annotations, topicCards, allBooks, allAnnotations, allCards, indexedPagesByBook, openTabs, crossBookReturnEntry, returnToNotebookLabel, onReturnToNotebook, displayTheme, readerHandedness = "right", onChangeDisplayTheme, onBack, onSwitchTab, onAddTab, onCloseTab, onPageChange, onAddAnnotation, onUpdateAnnotation, onDeleteAnnotation, onMarkAnnotationsSynced, onUpdateBook, onRelinkPdf, onAddCard, onAddCards, onCompleteTopic, onToggleTopicComplete, onMarkTopicUnread, onExcludeTopic, onOpenGlobalSearch, speechPreferences: speechPrefsProp, onChangeSpeechPreferences, onCrossBookJump, onReturnToOriginBook, onRequestLoadIndexedPages, onOpenIndexSettings, onOpenBookAbbreviations, onGetPdfSource, onPassivePageIndexed, onJobError, onSendToStudyNote, onSaveNoteMediaAsset, studyNotes = [], studyNotebooks = [], studyNoteFolders = [], noteMediaMeta = [], onSaveStudyNoteImmediate, onScheduleStudyNoteAutosave, onOpenOrCreateDailyStudyNote, onOpenStudyNote }) => {
	const [pageNumber, setPageNumber] = (0, import_react.useState)(initialPage);
	const [zoom, setZoom] = (0, import_react.useState)(() => typeof initialZoom === "number" && Number.isFinite(initialZoom) ? clampPdfZoom(initialZoom) : 1);
	const [paperMode, setPaperMode] = (0, import_react.useState)(() => getDefaultReaderPaperMode(displayTheme));
	const [reflowMode, setReflowMode] = (0, import_react.useState)(initialReflowMode);
	const reflowModeRef = (0, import_react.useRef)(reflowMode);
	reflowModeRef.current = reflowMode;
	const [showCrossLookupDrawer, setShowCrossLookupDrawer] = (0, import_react.useState)(false);
	const [crossLookupInitialQuery, setCrossLookupInitialQuery] = (0, import_react.useState)("");
	const [scrollMode, setScrollMode] = (0, import_react.useState)(() => {
		try {
			return localStorage.getItem("vade_reader_scroll_mode") === "horizontal" ? "horizontal" : "vertical";
		} catch {
			return "vertical";
		}
	});
	const [pageFlipAnim, setPageFlipAnim] = (0, import_react.useState)(null);
	const [einkTapZones, setEinkTapZones] = (0, import_react.useState)(true);
	const [einkRefreshing, setEinkRefreshing] = (0, import_react.useState)(false);
	const [tool, setTool] = (0, import_react.useState)("read");
	const [highlightColor, setHighlightColor] = (0, import_react.useState)("amber");
	const [straightLineHighlight, setStraightLineHighlight] = (0, import_react.useState)(false);
	const [penSubTool, setPenSubTool] = (0, import_react.useState)("draw");
	const [penStrokeWidth, setPenStrokeWidth] = (0, import_react.useState)(2.6);
	const [palmRejection, setPalmRejection] = (0, import_react.useState)(false);
	const [stylusDetected, setStylusDetected] = (0, import_react.useState)(false);
	const [autoCropMargins, setAutoCropMargins] = (0, import_react.useState)(false);
	const [columnSnap, setColumnSnap] = (0, import_react.useState)("full");
	const [readingRuler, setReadingRuler] = (0, import_react.useState)(() => loadReadingRulerConfig());
	const [reflowTypography, setReflowTypography] = (0, import_react.useState)({
		fontSize: 17,
		lineHeight: 1.68
	});
	const updateReadingRuler = (0, import_react.useCallback)((updater) => {
		setReadingRuler((prev) => {
			const next = updater(prev);
			saveReadingRulerConfig(next);
			return next;
		});
	}, []);
	const [bionicReading, setBionicReading] = (0, import_react.useState)(() => loadBionicConfig());
	const updateBionicReading = (0, import_react.useCallback)((updater) => {
		setBionicReading((prev) => {
			const next = updater(prev);
			saveBionicConfig(next);
			return next;
		});
	}, []);
	const [wordPacer, setWordPacer] = (0, import_react.useState)(() => loadWordPacerConfig());
	const updateWordPacer = (0, import_react.useCallback)((updater) => {
		setWordPacer((prev) => {
			const next = updater(prev);
			saveWordPacerConfig(next);
			return next;
		});
	}, []);
	const [pacerIsPlaying, setPacerIsPlaying] = (0, import_react.useState)(false);
	const pacerIsPlayingRef = (0, import_react.useRef)(pacerIsPlaying);
	pacerIsPlayingRef.current = pacerIsPlaying;
	const [pacerActivePage, setPacerActivePage] = (0, import_react.useState)(initialPage);
	const pacerActivePageRef = (0, import_react.useRef)(pacerActivePage);
	pacerActivePageRef.current = pacerActivePage;
	const pacerCursorStore = (0, import_react.useMemo)(() => createPacerCursorStore(initialPage), []);
	const pacerPageWordsRef = (0, import_react.useRef)(/* @__PURE__ */ new Map());
	const pacerPendingTargetRef = (0, import_react.useRef)(null);
	const [pacerWordsVersion, setPacerWordsVersion] = (0, import_react.useState)(0);
	const lastHorizontalFocusNonceRef = (0, import_react.useRef)(0);
	const syncPacerCursor = (0, import_react.useCallback)((page, wordIndex, bumpFocus = false) => {
		if (page !== pacerActivePageRef.current) {
			pacerActivePageRef.current = page;
			setPacerActivePage(page);
		}
		pacerCursorStore.setCursor(page, wordIndex, bumpFocus);
	}, [pacerCursorStore]);
	const [localSpeechPrefs, setLocalSpeechPrefs] = (0, import_react.useState)(() => speechPrefsProp ?? loadSpeechPreferences());
	const effectiveSpeechPrefs = speechPrefsProp ?? localSpeechPrefs;
	const speechPrefsRef = (0, import_react.useRef)(effectiveSpeechPrefs);
	speechPrefsRef.current = effectiveSpeechPrefs;
	const updateSpeechPrefs = (0, import_react.useCallback)((updater) => {
		if (onChangeSpeechPreferences) {
			onChangeSpeechPreferences(updater);
			return;
		}
		setLocalSpeechPrefs((prev) => {
			const nextRaw = typeof updater === "function" ? updater(prev) : updater;
			return saveSpeechPreferences(nextRaw);
		});
	}, [onChangeSpeechPreferences]);
	const [speechStatus, setSpeechStatus] = (0, import_react.useState)("idle");
	const speechStatusRef = (0, import_react.useRef)(speechStatus);
	speechStatusRef.current = speechStatus;
	const effectiveWordPacerChunkSize = effectiveSpeechPrefs.dockMode === "speech" || speechStatus !== "idle" ? 1 : wordPacer.chunkSize;
	const effectiveSurfaceWordPacer = (0, import_react.useMemo)(() => effectiveWordPacerChunkSize === wordPacer.chunkSize ? wordPacer : {
		...wordPacer,
		chunkSize: effectiveWordPacerChunkSize
	}, [wordPacer, effectiveWordPacerChunkSize]);
	const bookAbbreviationsRef = (0, import_react.useRef)(book.abbreviations);
	bookAbbreviationsRef.current = book.abbreviations;
	const lastTapRef = (0, import_react.useRef)(null);
	const erasedIdsInDragRef = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const isEinkLight = paperMode === "eink";
	const isEinkDark = paperMode === "eink-dark";
	const isEinkReader = isEinkLight || isEinkDark;
	const nightPaper = paperMode === "night";
	(0, import_react.useEffect)(() => {
		try {
			localStorage.setItem("vade_reader_scroll_mode", scrollMode);
		} catch {}
	}, [scrollMode]);
	(0, import_react.useEffect)(() => {
		setPaperMode(getDefaultReaderPaperMode(displayTheme));
	}, [displayTheme]);
	const openCrossLookup = (0, import_react.useCallback)((seedQuery = "") => {
		setShowOverflowMenu(false);
		setCrossLookupInitialQuery(seedQuery.trim().slice(0, 120));
		setShowCrossLookupDrawer(true);
		onRequestLoadIndexedPages?.();
	}, [onRequestLoadIndexedPages]);
	const handleSelectPaperMode = (0, import_react.useCallback)((nextMode) => {
		setPaperMode(nextMode);
		if (nextMode === "eink") onChangeDisplayTheme("eink");
		else if (nextMode === "eink-dark") onChangeDisplayTheme("eink-dark");
		else if (displayTheme === "eink" || displayTheme === "eink-dark") onChangeDisplayTheme(nextMode === "night" ? "dark" : "light");
	}, [displayTheme, onChangeDisplayTheme]);
	const triggerEinkFullRefresh = (0, import_react.useCallback)(() => {
		setEinkRefreshing(true);
		window.setTimeout(() => {
			setEinkRefreshing(false);
		}, 160);
	}, []);
	const [jumpHistory, setJumpHistory] = (0, import_react.useState)([]);
	const jumpHistoryRef = (0, import_react.useRef)([]);
	jumpHistoryRef.current = jumpHistory;
	const [activeLinkLanding, setActiveLinkLanding] = (0, import_react.useState)(null);
	const activeLinkLandingRef = (0, import_react.useRef)(null);
	activeLinkLandingRef.current = activeLinkLanding;
	const [markerDismissed, setMarkerDismissed] = (0, import_react.useState)(false);
	const pinchBadgeRef = (0, import_react.useRef)(null);
	const zoomRef = (0, import_react.useRef)(zoom);
	zoomRef.current = zoom;
	const pendingScrollRestoreRef = (0, import_react.useRef)(null);
	const lastAutoScrolledKeyRef = (0, import_react.useRef)(null);
	const [dragBox, setDragBox] = (0, import_react.useState)(null);
	const dragOriginRef = (0, import_react.useRef)(null);
	const activePointerIdRef = (0, import_react.useRef)(null);
	const dragOverlayRef = (0, import_react.useRef)(null);
	const [isActiveAnnotationStroke, setIsActiveAnnotationStroke] = (0, import_react.useState)(false);
	const [liveInkStroke, setLiveInkStroke] = (0, import_react.useState)(null);
	const liveInkStrokeRef = (0, import_react.useRef)(null);
	const autoInkPointerIdRef = (0, import_react.useRef)(null);
	const lastStylusSeenAtRef = (0, import_react.useRef)(0);
	const longPressTimerRef = (0, import_react.useRef)(null);
	const longPressOriginRef = (0, import_react.useRef)(null);
	const nativeAndroid = (0, import_react.useMemo)(() => isNativeAndroid(), []);
	const [selectionDraft, setSelectionDraft] = (0, import_react.useState)(null);
	const selectionDraftRef = (0, import_react.useRef)(selectionDraft);
	selectionDraftRef.current = selectionDraft;
	const [selectionClearNonce, setSelectionClearNonce] = (0, import_react.useState)(0);
	const selectionOverlayRef = (0, import_react.useRef)(null);
	const [isSelectionDragging, setIsSelectionDragging] = (0, import_react.useState)(false);
	const spatialIndexCacheRef = (0, import_react.useRef)(null);
	const activeSwipeHighlightPointerRef = (0, import_react.useRef)(null);
	const suppressNextTapUntilRef = (0, import_react.useRef)(0);
	const pendingTapTimerRef = (0, import_react.useRef)(null);
	const smartZoomBadgeTimerRef = (0, import_react.useRef)(null);
	const cancelPendingSingleTap = (0, import_react.useCallback)(() => {
		if (pendingTapTimerRef.current !== null) {
			window.clearTimeout(pendingTapTimerRef.current);
			pendingTapTimerRef.current = null;
		}
	}, []);
	const cancelPendingLongPress = (0, import_react.useCallback)(() => {
		if (longPressTimerRef.current !== null) {
			window.clearTimeout(longPressTimerRef.current);
			longPressTimerRef.current = null;
		}
		longPressOriginRef.current = null;
	}, []);
	const clearTextSelection = (0, import_react.useCallback)(() => {
		cancelPendingLongPress();
		activeSwipeHighlightPointerRef.current = null;
		selectionOverlayRef.current?.clear();
		setSelectionClearNonce((n) => n + 1);
		setIsSelectionDragging(false);
		setSelectionDraft(null);
		window.getSelection()?.removeAllRanges();
	}, [cancelPendingLongPress]);
	(0, import_react.useEffect)(() => {
		return () => {
			cancelPendingLongPress();
			cancelPendingSingleTap();
			if (smartZoomBadgeTimerRef.current !== null) window.clearTimeout(smartZoomBadgeTimerRef.current);
			terminateReflowWorker();
		};
	}, [cancelPendingLongPress, cancelPendingSingleTap]);
	const handleSelectionDraggingChange = (0, import_react.useCallback)((dragging) => {
		setIsSelectionDragging(dragging);
		if (!dragging) suppressNextTapUntilRef.current = Date.now() + 450;
	}, []);
	const bookTitleRef = (0, import_react.useRef)(book.title);
	bookTitleRef.current = book.title;
	const bookTopicsRef = (0, import_react.useRef)(book.topics);
	bookTopicsRef.current = book.topics;
	const getPageSpatialIndex = (0, import_react.useCallback)(() => {
		const vp = pageViewportRef.current;
		const pdfWidth = vp?.pdfWidth ?? 612;
		const pdfHeight = vp?.pdfHeight ?? 792;
		const bookTitle = bookTitleRef.current;
		const topicTitle = findTopicForPage(bookTopicsRef.current, pageNumberRef.current, activeTopicId)?.title;
		const items = pageTextItemsRef.current;
		const cached = spatialIndexCacheRef.current;
		if (cached && cached.itemsRef === items && cached.pdfWidth === pdfWidth && cached.pdfHeight === pdfHeight && cached.bookTitle === bookTitle && cached.topicTitle === topicTitle) return cached.index;
		const index = buildPageWordSpatialIndex(items, pdfWidth, {
			pdfHeight,
			bookTitle,
			topicTitle
		});
		spatialIndexCacheRef.current = {
			itemsRef: items,
			pdfWidth,
			pdfHeight,
			bookTitle,
			topicTitle,
			index
		};
		return index;
	}, [activeTopicId]);
	const [showToc, setShowToc] = (0, import_react.useState)(false);
	const [showBookmarksDrawer, setShowBookmarksDrawer] = (0, import_react.useState)(false);
	const [showStudyNoteDrawer, setShowStudyNoteDrawer] = (0, import_react.useState)(false);
	const [activeDrawerNoteId, setActiveDrawerNoteId] = (0, import_react.useState)(null);
	const [drawerEditRequestNonce, setDrawerEditRequestNonce] = (0, import_react.useState)(0);
	const [twoPageSpread, setTwoPageSpread] = (0, import_react.useState)(false);
	const [showCardModal, setShowCardModal] = (0, import_react.useState)(false);
	const [cardFront, setCardFront] = (0, import_react.useState)("");
	const [cardBack, setCardBack] = (0, import_react.useState)("");
	const [snipDraft, setSnipDraft] = (0, import_react.useState)(null);
	const [snipTargetPage, setSnipTargetPage] = (0, import_react.useState)(null);
	const [snipDestination, setSnipDestination] = (0, import_react.useState)(null);
	const [snipDestSaving, setSnipDestSaving] = (0, import_react.useState)(false);
	const [occlusionMasks, setOcclusionMasks] = (0, import_react.useState)([]);
	const [occlusionCardMode, setOcclusionCardMode] = (0, import_react.useState)("all_in_one");
	const [cardSaving, setCardSaving] = (0, import_react.useState)(false);
	const [cardError, setCardError] = (0, import_react.useState)("");
	const [showCompleteSheet, setShowCompleteSheet] = (0, import_react.useState)(false);
	const [selectedConfidence, setSelectedConfidence] = (0, import_react.useState)("solid");
	const [quickPearlFront, setQuickPearlFront] = (0, import_react.useState)("");
	const [quickPearlBack, setQuickPearlBack] = (0, import_react.useState)("");
	const [completeError, setCompleteError] = (0, import_react.useState)("");
	const [showSaveSheet, setShowSaveSheet] = (0, import_react.useState)(false);
	const [showOverflowMenu, setShowOverflowMenu] = (0, import_react.useState)(false);
	const [saveBusy, setSaveBusy] = (0, import_react.useState)(false);
	const [statusNotice, setStatusNotice] = (0, import_react.useState)(null);
	const noticeTimerRef = (0, import_react.useRef)(null);
	const [activeAnnotNoteId, setActiveAnnotNoteId] = (0, import_react.useState)(null);
	const activeAnnotNoteIdRef = (0, import_react.useRef)(activeAnnotNoteId);
	activeAnnotNoteIdRef.current = activeAnnotNoteId;
	const [autoEditAnnotNote, setAutoEditAnnotNote] = (0, import_react.useState)(false);
	const [reflowSelectedAnnot, setReflowSelectedAnnot] = (0, import_react.useState)(null);
	const [reflowSelectionActive, setReflowSelectionActive] = (0, import_react.useState)(false);
	const reflowSelectionActiveRef = (0, import_react.useRef)(reflowSelectionActive);
	reflowSelectionActiveRef.current = reflowSelectionActive;
	const [secondaryEmbeddedAnnots, setSecondaryEmbeddedAnnots] = (0, import_react.useState)([]);
	const [chromeVisible, setChromeVisible] = (0, import_react.useState)(true);
	const [measuredTopBarHeight, setMeasuredTopBarHeight] = (0, import_react.useState)(null);
	const [immersiveMode, setImmersiveMode] = (0, import_react.useState)(false);
	const immersiveModeRef = (0, import_react.useRef)(immersiveMode);
	immersiveModeRef.current = immersiveMode;
	const [chromeActivityNonce, setChromeActivityNonce] = (0, import_react.useState)(0);
	const [orientationMode, setOrientationMode] = (0, import_react.useState)("auto");
	const [isLandscapeViewport, setIsLandscapeViewport] = (0, import_react.useState)(() => typeof window !== "undefined" ? window.innerWidth > window.innerHeight : false);
	const [viewportHeight, setViewportHeight] = (0, import_react.useState)(() => typeof window !== "undefined" ? window.innerHeight : 900);
	const [containerWidth, setContainerWidth] = (0, import_react.useState)(() => typeof window !== "undefined" ? window.innerWidth : 680);
	const [swipeHint, setSwipeHint] = (0, import_react.useState)(null);
	const canvasRef = (0, import_react.useRef)(null);
	const textLayerRef = (0, import_react.useRef)(null);
	const readerStageRef = (0, import_react.useRef)(null);
	const scrollContainerRef = (0, import_react.useRef)(null);
	const verticalScrollTopRef = (0, import_react.useRef)(initialScrollTop ?? 0);
	const pageContainerRef = (0, import_react.useRef)(null);
	const pageTextItemsRef = (0, import_react.useRef)([]);
	const overflowMenuRef = (0, import_react.useRef)(null);
	const overflowTriggerRef = (0, import_react.useRef)(null);
	const prevPageRef = (0, import_react.useRef)(initialPage);
	const pageNumberRef = (0, import_react.useRef)(pageNumber);
	pageNumberRef.current = pageNumber;
	const pageFlipRequestedAtRef = (0, import_react.useRef)(nowPerfMs());
	const pendingVisitedPagesRef = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const lastFlushedPageRef = (0, import_react.useRef)(initialPage);
	const lastSyncedBookIdRef = (0, import_react.useRef)(book.id);
	const persistTimerRef = (0, import_react.useRef)(null);
	const onPageChangeRef = (0, import_react.useRef)(onPageChange);
	onPageChangeRef.current = onPageChange;
	const toolRef = (0, import_react.useRef)(tool);
	toolRef.current = tool;
	const scrollModeRef = (0, import_react.useRef)(scrollMode);
	scrollModeRef.current = scrollMode;
	const palmRejectionRef = (0, import_react.useRef)(palmRejection);
	palmRejectionRef.current = palmRejection;
	const lastScrollTopRef = (0, import_react.useRef)(0);
	const ignoreScrollHideUntilRef = (0, import_react.useRef)(0);
	const lastPinchEndAtRef = (0, import_react.useRef)(0);
	const lastSwipeFlipAtRef = (0, import_react.useRef)(0);
	const flushPendingPagePersistence = (0, import_react.useCallback)(() => {
		if (persistTimerRef.current !== null) {
			window.clearTimeout(persistTimerRef.current);
			persistTimerRef.current = null;
		}
		const currentPg = pageNumberRef.current;
		const pendingSet = pendingVisitedPagesRef.current;
		if (pendingSet.size === 0 && currentPg === lastFlushedPageRef.current) return;
		const batch = Array.from(pendingSet);
		pendingSet.clear();
		lastFlushedPageRef.current = currentPg;
		onPageChangeRef.current(currentPg, batch);
	}, []);
	const handleExitReader = (0, import_react.useCallback)(() => {
		flushPendingPagePersistence();
		onBack();
	}, [flushPendingPagePersistence, onBack]);
	const snipPreviewUrlRef = (0, import_react.useRef)(null);
	snipPreviewUrlRef.current = snipDraft?.previewUrl ?? null;
	const snipDestPreviewUrlRef = (0, import_react.useRef)(null);
	snipDestPreviewUrlRef.current = snipDestination?.draft.previewUrl ?? null;
	(0, import_react.useEffect)(() => {
		return () => {
			if (snipPreviewUrlRef.current) URL.revokeObjectURL(snipPreviewUrlRef.current);
			if (snipDestPreviewUrlRef.current) URL.revokeObjectURL(snipDestPreviewUrlRef.current);
		};
	}, []);
	const clearSnipDraft = (0, import_react.useCallback)(() => {
		setSnipDraft((prev) => {
			if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl);
			return null;
		});
		setSnipTargetPage(null);
		setOcclusionMasks([]);
		setOcclusionCardMode("all_in_one");
	}, []);
	const clearSnipDestination = (0, import_react.useCallback)((revokePreview = true) => {
		setSnipDestination((prev) => {
			if (revokePreview && prev?.draft.previewUrl) URL.revokeObjectURL(prev.draft.previewUrl);
			return null;
		});
	}, []);
	const currentTopic = (0, import_react.useMemo)(() => findTopicForPage(book.topics, pageNumber, activeTopicId), [
		book.topics,
		pageNumber,
		activeTopicId
	]);
	const unsavedVadeAnnots = (0, import_react.useMemo)(() => annotations.filter((a) => a.source === "vade" && !a.syncedToPdf), [annotations]);
	const canSpread = canUseTwoPageSpread(containerWidth, viewportHeight);
	const effectiveTwoPageSpread = twoPageSpread && canSpread && tool === "read" && columnSnap === "full" && !reflowMode && scrollMode === "horizontal";
	const effectiveTwoPageSpreadRef = (0, import_react.useRef)(effectiveTwoPageSpread);
	effectiveTwoPageSpreadRef.current = effectiveTwoPageSpread;
	const { pdfDoc, totalPages, spreadPair, primaryDisplayPage, loadError, pageViewport, embeddedPageAnnots, pageLinks, headingMarkerFrac, setHeadingMarkerFrac, marginCrop, setMarginCrop, lastRenderCacheHit, cachedPagesList, showDocSearch, setShowDocSearch, docSearchQuery, setDocSearchQuery, docSearchMatches, docSearchIdx, docSearchScanning, docSearchInputRef, activeDocSearchMatch, pageDocSearchMatches, secondaryDocSearchMatches, searchMatchesByPage, handleStepDocSearchMatch, handleSelectDocSearchMatch, textItemsVersion, textHydratedPage, bitmapVersion } = usePdfDocumentLifecycle({
		book,
		initialPage,
		pageNumber,
		setPageNumber,
		pageNumberRef,
		pageFlipRequestedAtRef,
		effectiveTwoPageSpread,
		zoom,
		containerWidth,
		currentTopic,
		autoCropMargins,
		columnSnap,
		targetYFraction,
		isEinkReader,
		reflowMode,
		scrollMode,
		canvasRef,
		textLayerRef,
		scrollContainerRef,
		pageTextItemsRef,
		pendingScrollRestoreRef,
		lastScrollTopRef,
		ignoreScrollHideUntilRef,
		lastAutoScrolledKeyRef,
		activeLinkLandingRef,
		setActiveLinkLanding,
		eagerTextHydration: wordPacer.enabled || bionicReading.enabled,
		onPassivePageIndexed
	});
	const displayPageViewport = (0, import_react.useMemo)(() => {
		if (!pageViewport) return null;
		const targetWidth = spreadPair.isSpreadActive && spreadPair.rightPage !== null ? Math.max(260, Math.min(Math.floor((containerWidth - 40) / 2), 680)) : Math.max(260, Math.min(containerWidth - 24, 1020));
		const effectiveScale = Math.max(.5, targetWidth / Math.max(1, pageViewport.pdfWidth)) * zoom;
		return {
			width: pageViewport.pdfWidth * effectiveScale,
			height: pageViewport.pdfHeight * effectiveScale,
			pdfWidth: pageViewport.pdfWidth,
			pdfHeight: pageViewport.pdfHeight,
			scale: effectiveScale
		};
	}, [
		pageViewport,
		spreadPair.isSpreadActive,
		spreadPair.rightPage,
		containerWidth,
		zoom
	]);
	const totalPagesRef = (0, import_react.useRef)(totalPages);
	totalPagesRef.current = totalPages;
	const spreadPairRef = (0, import_react.useRef)(spreadPair);
	spreadPairRef.current = spreadPair;
	const pageViewportRef = (0, import_react.useRef)(displayPageViewport ?? pageViewport);
	pageViewportRef.current = displayPageViewport ?? pageViewport;
	const topicBreaks = (0, import_react.useMemo)(() => buildTopicBreakIndex(book.topics, totalPages), [book.topics, totalPages]);
	(0, import_react.useEffect)(() => {
		clearTextSelection();
	}, [
		tool,
		reflowMode,
		scrollMode,
		clearTextSelection
	]);
	const pageVadeAnnots = (0, import_react.useMemo)(() => annotations.filter((a) => a.pageNumber === primaryDisplayPage), [annotations, primaryDisplayPage]);
	const visiblePageAnnots = (0, import_react.useMemo)(() => [...embeddedPageAnnots, ...pageVadeAnnots], [embeddedPageAnnots, pageVadeAnnots]);
	const bookProgress = (0, import_react.useMemo)(() => showToc ? computeBookProgress(book) : {
		completedCount: 0,
		totalTopics: 0,
		overallPercent: 0
	}, [book, showToc]);
	const bookBookmarks = book.bookmarks ?? [];
	const isCurrentPageBookmarked = (0, import_react.useMemo)(() => Boolean(findBookmarkForPage(bookBookmarks, pageNumber)), [bookBookmarks, pageNumber]);
	const hasPinnedOverlay = tool !== "read" || showDocSearch || showBookmarksDrawer || showOverflowMenu || showToc || showCardModal || showCompleteSheet || showSaveSheet || Boolean(loadError);
	const effectiveChromeVisible = immersiveMode ? showDocSearch || Boolean(loadError) : chromeVisible || hasPinnedOverlay;
	const isVisualLandscape = orientationMode === "landscape" || orientationMode === "auto" && isLandscapeViewport;
	const keepChromeAwake = (0, import_react.useCallback)(() => {
		if (immersiveModeRef.current) return;
		setChromeVisible(true);
		setChromeActivityNonce((n) => n + 1);
	}, []);
	const flashNotice = (0, import_react.useCallback)((msg, opts) => {
		const id = Date.now() + Math.random();
		setStatusNotice({
			id,
			text: msg,
			canUndo: opts?.canUndo,
			actionLabel: opts?.actionLabel,
			onAction: opts?.onAction
		});
		if (noticeTimerRef.current !== null) window.clearTimeout(noticeTimerRef.current);
		noticeTimerRef.current = window.setTimeout(() => {
			setStatusNotice((prev) => prev?.id === id ? null : prev);
		}, opts?.actionLabel ? 6500 : opts?.canUndo ? 4200 : 3400);
	}, []);
	const { annotHistory, setAnnotHistory, resetAnnotationHistory, handleUndoAnnotation, handleRedoAnnotation, undoAnnotRef, redoAnnotRef } = useReaderAnnotationHistory({
		onAddAnnotation,
		onUpdateAnnotation,
		onDeleteAnnotation,
		setActiveAnnotNoteId,
		setReflowSelectedAnnot,
		flashNotice
	});
	const handleToggleChrome = (0, import_react.useCallback)(() => {
		if (immersiveModeRef.current) return;
		if (Date.now() < suppressNextTapUntilRef.current) return;
		if (activeAnnotNoteIdRef.current) {
			setActiveAnnotNoteId(null);
			setAutoEditAnnotNote(false);
			setReflowSelectedAnnot(null);
			return;
		}
		if (selectionDraftRef.current || reflowSelectionActiveRef.current) {
			clearTextSelection();
			return;
		}
		const sel = window.getSelection();
		if (sel && !sel.isCollapsed && sel.toString().trim().length > 0) return;
		setChromeVisible((visible) => {
			const next = !visible;
			if (next) setChromeActivityNonce((n) => n + 1);
			return next;
		});
	}, [clearTextSelection]);
	const handleToggleOrientation = (0, import_react.useCallback)(() => {
		const nextMode = isVisualLandscape ? "portrait" : "landscape";
		setOrientationMode(nextMode);
		setShowOverflowMenu(false);
		keepChromeAwake();
		setReaderOrientation(nextMode);
		flashNotice(nextMode === "landscape" ? "Landscape reading mode" : "Portrait reading mode");
	}, [
		isVisualLandscape,
		keepChromeAwake,
		flashNotice
	]);
	const handleJumpBack = (0, import_react.useCallback)(() => {
		const { entry, nextStack } = popJumpHistory(jumpHistoryRef.current);
		if (!entry) return;
		setJumpHistory(nextStack);
		setActiveLinkLanding(null);
		activeLinkLandingRef.current = null;
		pendingScrollRestoreRef.current = {
			scrollLeft: entry.scrollLeft,
			scrollTop: entry.scrollTop
		};
		keepChromeAwake();
		if (entry.pageNumber === pageNumberRef.current && scrollContainerRef.current) {
			const targetScroll = pendingScrollRestoreRef.current;
			pendingScrollRestoreRef.current = null;
			ignoreScrollHideUntilRef.current = Date.now() + 600;
			scrollContainerRef.current.scrollTo({
				top: targetScroll.scrollTop,
				left: targetScroll.scrollLeft,
				behavior: isEinkReader && isStrictEinkActiveInDom() ? "auto" : "smooth"
			});
		} else setPageNumber(entry.pageNumber);
		flashNotice(`Returned to p. ${entry.pageNumber}`);
	}, [
		flashNotice,
		isEinkReader,
		keepChromeAwake
	]);
	const handleActivatePdfLink = (0, import_react.useCallback)((link) => {
		const currentPg = pageNumberRef.current;
		const maxPages = totalPagesRef.current;
		const container = scrollContainerRef.current;
		const originEntry = {
			pageNumber: currentPg,
			scrollTop: container?.scrollTop ?? 0,
			scrollLeft: container?.scrollLeft ?? 0,
			fromLabel: currentTopic?.title
		};
		if (link.kind === "named_action" && link.namedAction) {
			const resolved = resolveNamedAction(link.namedAction, currentPg, maxPages);
			if (!resolved) return;
			if (resolved.type === "back") {
				if (jumpHistoryRef.current.length > 0) handleJumpBack();
				return;
			}
			if (resolved.pageNumber !== currentPg) {
				if (link.namedAction === "FirstPage" || link.namedAction === "LastPage") setJumpHistory((prev) => pushJumpHistory(prev, originEntry));
				setActiveLinkLanding(null);
				activeLinkLandingRef.current = null;
				setPageNumber(resolved.pageNumber);
				keepChromeAwake();
			}
			return;
		}
		if (link.kind === "internal" && typeof link.targetPage === "number") {
			const target = Math.max(1, Math.min(maxPages, link.targetPage));
			setJumpHistory((prev) => pushJumpHistory(prev, originEntry));
			setMarkerDismissed(false);
			keepChromeAwake();
			const landing = typeof link.destTopPdfY === "number" || typeof link.targetYFraction === "number" ? {
				pageNumber: target,
				destTopPdfY: link.destTopPdfY,
				yFraction: link.targetYFraction,
				label: `Linked destination · p. ${target}`,
				nonce: Date.now()
			} : null;
			setActiveLinkLanding(landing);
			activeLinkLandingRef.current = landing;
			if (target === currentPg) {
				if (landing && pageViewport && container) {
					const frac = pdfTopYToFraction(landing.destTopPdfY, pageViewport.pdfHeight) ?? landing.yFraction ?? 0;
					setHeadingMarkerFrac(frac);
					ignoreScrollHideUntilRef.current = Date.now() + 750;
					container.scrollTo({
						top: Math.max(0, frac * pageViewport.height - 36),
						behavior: isEinkReader && isStrictEinkActiveInDom() ? "auto" : "smooth"
					});
				}
				flashNotice(`Jumped within p. ${target}`);
			} else {
				if (!landing) pendingScrollRestoreRef.current = {
					scrollLeft: 0,
					scrollTop: 0
				};
				setPageNumber(target);
				flashNotice(`Jumped to p. ${target} (from p. ${currentPg})`);
			}
		}
	}, [
		currentTopic?.title,
		flashNotice,
		handleJumpBack,
		isEinkReader,
		keepChromeAwake,
		pageViewport,
		setHeadingMarkerFrac
	]);
	const pageFlipContainerRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const el = pageFlipContainerRef.current;
		if (!el) return;
		el.classList.remove("vade-page-flip-next", "vade-page-flip-prev");
		if (isEinkReader && isStrictEinkActiveInDom() || !pageFlipAnim) return;
		el.offsetWidth;
		el.classList.add(pageFlipAnim.dir === "next" ? "vade-page-flip-next" : "vade-page-flip-prev");
	}, [pageFlipAnim, isEinkReader]);
	useBackHandler(() => {
		handleExitReader();
		return true;
	}, true);
	useBackHandler(() => {
		if (showTocEditor) {
			setShowTocEditor(false);
			return true;
		}
		if (showOverflowMenu) {
			setShowOverflowMenu(false);
			return true;
		}
		if (showDocSearch) {
			setShowDocSearch(false);
			return true;
		}
		if (showSaveSheet) {
			setShowSaveSheet(false);
			return true;
		}
		if (showCompleteSheet) {
			setShowCompleteSheet(false);
			return true;
		}
		if (showCardModal) {
			setShowCardModal(false);
			clearSnipDraft();
			return true;
		}
		if (showBookmarksDrawer) {
			setShowBookmarksDrawer(false);
			return true;
		}
		if (showToc) {
			setShowToc(false);
			return true;
		}
		if (activeAnnotNoteId) {
			setActiveAnnotNoteId(null);
			return true;
		}
		if (selectionDraft || selectionOverlayRef.current?.isActive()) {
			clearTextSelection();
			return true;
		}
		if (tool !== "read") {
			setTool("read");
			return true;
		}
		if (reflowMode) {
			setReflowMode(false);
			return true;
		}
		if (immersiveModeRef.current) {
			setImmersiveMode(false);
			setChromeVisible(true);
			setChromeActivityNonce((n) => n + 1);
			return true;
		}
		if (jumpHistoryRef.current.length > 0) {
			handleJumpBack();
			return true;
		}
		return false;
	}, true, { dismissOnEscape: true });
	(0, import_react.useEffect)(() => {
		setNativeSystemBarsVisible(effectiveChromeVisible);
	}, [effectiveChromeVisible]);
	(0, import_react.useEffect)(() => {
		setNativePdfReaderActive(false);
		return () => {
			setNativePdfReaderActive(false);
			setNativeSystemBarsVisible(true);
			setReaderOrientation("auto");
			if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
		};
	}, []);
	(0, import_react.useEffect)(() => {
		const handleVisibilityChange = () => {
			if (document.visibilityState === "hidden") flushPendingPagePersistence();
		};
		const handlePageHide = () => {
			flushPendingPagePersistence();
		};
		document.addEventListener("visibilitychange", handleVisibilityChange);
		window.addEventListener("pagehide", handlePageHide);
		return () => {
			document.removeEventListener("visibilitychange", handleVisibilityChange);
			window.removeEventListener("pagehide", handlePageHide);
			flushPendingPagePersistence();
		};
	}, [flushPendingPagePersistence]);
	(0, import_react.useEffect)(() => {
		setJumpHistory([]);
		setActiveLinkLanding(null);
		activeLinkLandingRef.current = null;
		resetAnnotationHistory();
		setPacerIsPlaying(false);
		pacerPageWordsRef.current.clear();
		pacerPendingTargetRef.current = {
			page: initialPage,
			edge: "first"
		};
		syncPacerCursor(initialPage, null);
		setPacerWordsVersion((v) => v + 1);
	}, [
		book.id,
		syncPacerCursor,
		resetAnnotationHistory
	]);
	const readingSurfaceKey = reflowMode ? "reflow" : scrollMode;
	const prevReadingSurfaceKeyRef = (0, import_react.useRef)(readingSurfaceKey);
	if (prevReadingSurfaceKeyRef.current !== readingSurfaceKey) {
		prevReadingSurfaceKeyRef.current = readingSurfaceKey;
		pacerPageWordsRef.current.clear();
		if (wordPacer.enabled) pacerPendingTargetRef.current = {
			page: pageNumberRef.current,
			edge: "first"
		};
	}
	(0, import_react.useEffect)(() => {
		setPacerWordsVersion((v) => v + 1);
		if (!wordPacer.enabled) return;
		const anchorPage = pageNumberRef.current;
		const existing = pacerPageWordsRef.current.get(anchorPage);
		if (existing) {
			pacerPendingTargetRef.current = null;
			syncPacerCursor(anchorPage, findFirstReadableWordIndex(existing));
		} else {
			pacerPendingTargetRef.current = {
				page: anchorPage,
				edge: "first"
			};
			syncPacerCursor(anchorPage, null);
		}
	}, [
		readingSurfaceKey,
		wordPacer.enabled,
		syncPacerCursor
	]);
	(0, import_react.useEffect)(() => {
		if (!wordPacer.enabled || pacerIsPlaying || speechStatus !== "idle") return;
		if (!reflowMode && scrollMode !== "vertical" ? effectiveTwoPageSpread && spreadPair.rightPage !== null ? pacerActivePage === spreadPair.leftPage || pacerActivePage === spreadPair.rightPage : pacerActivePage === primaryDisplayPage : pacerActivePage === pageNumber) return;
		const anchorPage = !reflowMode && scrollMode !== "vertical" ? primaryDisplayPage : pageNumber;
		const existing = pacerPageWordsRef.current.get(anchorPage);
		if (existing) {
			pacerPendingTargetRef.current = null;
			syncPacerCursor(anchorPage, findFirstReadableWordIndex(existing));
		} else {
			pacerPendingTargetRef.current = {
				page: anchorPage,
				edge: "first"
			};
			syncPacerCursor(anchorPage, null);
		}
	}, [
		wordPacer.enabled,
		pacerIsPlaying,
		speechStatus,
		pacerActivePage,
		pageNumber,
		primaryDisplayPage,
		effectiveTwoPageSpread,
		spreadPair.leftPage,
		spreadPair.rightPage,
		reflowMode,
		scrollMode,
		syncPacerCursor
	]);
	(0, import_react.useEffect)(() => {
		if (pacerIsPlaying && (tool !== "read" || showDocSearch || showToc || showBookmarksDrawer || showCrossLookupDrawer || showCardModal || showCompleteSheet || showSaveSheet || Boolean(loadError))) setPacerIsPlaying(false);
	}, [
		pacerIsPlaying,
		tool,
		showDocSearch,
		showToc,
		showBookmarksDrawer,
		showCrossLookupDrawer,
		showCardModal,
		showCompleteSheet,
		showSaveSheet,
		loadError
	]);
	const handlePacerPageWordsChange = (0, import_react.useCallback)((pg, words) => {
		if (pacerPageWordsRef.current.get(pg) === words) return;
		pacerPageWordsRef.current.set(pg, words);
		setPacerWordsVersion((v) => v + 1);
	}, []);
	const primaryPageWords = (0, import_react.useMemo)(() => {
		book.title;
		currentTopic?.title;
		if (!wordPacer.enabled && !bionicReading.enabled || reflowMode || scrollMode === "vertical" || !displayPageViewport || textHydratedPage !== primaryDisplayPage) return [];
		if (pageTextItemsRef.current.length === 0) return [];
		return getPageSpatialIndex().words;
	}, [
		textItemsVersion,
		textHydratedPage,
		wordPacer.enabled,
		bionicReading.enabled,
		reflowMode,
		scrollMode,
		displayPageViewport,
		primaryDisplayPage,
		book.title,
		currentTopic?.title,
		getPageSpatialIndex
	]);
	(0, import_react.useEffect)(() => {
		if (!wordPacer.enabled && !bionicReading.enabled || reflowMode || scrollMode === "vertical" || !displayPageViewport || textHydratedPage !== primaryDisplayPage) return;
		handlePacerPageWordsChange(primaryDisplayPage, primaryPageWords);
	}, [
		wordPacer.enabled,
		bionicReading.enabled,
		reflowMode,
		scrollMode,
		displayPageViewport,
		textHydratedPage,
		primaryDisplayPage,
		primaryPageWords,
		handlePacerPageWordsChange
	]);
	(0, import_react.useEffect)(() => {
		if (!wordPacer.enabled || reflowMode || scrollMode === "vertical" || !displayPageViewport) return;
		const syncHorizontalWordVisible = () => {
			const snap = pacerCursorStore.getSnapshot();
			if (snap.wordIndex === null) return;
			const isPrimary = snap.activePage === primaryDisplayPage;
			const isSecondary = effectiveTwoPageSpread && spreadPair.rightPage !== null && snap.activePage === spreadPair.rightPage;
			if (!isPrimary && !isSecondary) return;
			const words = isPrimary ? primaryPageWords : pacerPageWordsRef.current.get(snap.activePage) ?? [];
			if (words.length === 0) return;
			const w = words[snap.wordIndex];
			const container = scrollContainerRef.current;
			const pageEl = isPrimary ? pageContainerRef.current : container?.querySelector("[data-testid=\"pdf-spread-secondary-page\"]") ?? null;
			if (!w || typeof w.x1 !== "number" || typeof w.y1 !== "number" || typeof w.x2 !== "number" || typeof w.y2 !== "number" || !container || !pageEl) return;
			const forceCenter = snap.focusNonce !== lastHorizontalFocusNonceRef.current;
			lastHorizontalFocusNonceRef.current = snap.focusNonce;
			const containerRect = container.getBoundingClientRect();
			const pageRect = pageEl.getBoundingClientRect();
			if (containerRect.height <= 0 || pageRect.width <= 0) return;
			const scale = isPrimary ? displayPageViewport.scale : pageRect.width / Math.max(1, displayPageViewport.pdfWidth);
			const pdfHeight = pageRect.height / Math.max(.01, scale);
			const clientTop = pageRect.top + (pdfHeight - w.y2) * scale;
			const clientBottom = pageRect.top + (pdfHeight - w.y1) * scale;
			const safeTop = containerRect.top + containerRect.height * (forceCenter ? .2 : .16);
			const safeBottom = containerRect.bottom - containerRect.height * (forceCenter ? .28 : .24);
			let deltaTop = 0;
			if (clientTop < safeTop) deltaTop = clientTop - (containerRect.top + containerRect.height * .34);
			else if (clientBottom > safeBottom) deltaTop = forceCenter ? clientTop - (containerRect.top + containerRect.height * .34) : clientBottom - (containerRect.bottom - containerRect.height * .34);
			const clientLeft = pageRect.left + w.x1 * scale;
			const clientRight = pageRect.left + w.x2 * scale;
			let deltaLeft = 0;
			if (clientLeft < containerRect.left + 16) deltaLeft = clientLeft - (containerRect.left + 32);
			else if (clientRight > containerRect.right - 16) deltaLeft = clientRight - (containerRect.right - 32);
			if (Math.abs(deltaTop) >= 6 || Math.abs(deltaLeft) >= 6) {
				ignoreScrollHideUntilRef.current = Date.now() + 550;
				container.scrollTo({
					top: Math.max(0, container.scrollTop + deltaTop),
					left: Math.max(0, container.scrollLeft + deltaLeft),
					behavior: isEinkReader && isStrictEinkActiveInDom() ? "auto" : "smooth"
				});
			}
		};
		syncHorizontalWordVisible();
		return pacerCursorStore.subscribe(syncHorizontalWordVisible);
	}, [
		wordPacer.enabled,
		reflowMode,
		scrollMode,
		displayPageViewport,
		effectiveTwoPageSpread,
		spreadPair.rightPage,
		primaryDisplayPage,
		pacerWordsVersion,
		primaryPageWords,
		isEinkReader,
		pacerCursorStore
	]);
	(0, import_react.useEffect)(() => {
		if (!wordPacer.enabled) return;
		const resolveForActivePage = () => {
			if (speechStatusRef.current !== "idle") return;
			const activePage = pacerActivePageRef.current;
			const words = pacerPageWordsRef.current.get(activePage);
			if (!words) return;
			const curWordIndex = pacerCursorStore.getSnapshot().wordIndex;
			if (pacerPendingTargetRef.current?.page === activePage) {
				const edge = pacerPendingTargetRef.current.edge;
				pacerPendingTargetRef.current = null;
				const resolved = edge === "last" ? findLastReadableChunkStartIndex(words, wordPacer.chunkSize) : findFirstReadableWordIndex(words);
				syncPacerCursor(activePage, resolved);
				if (resolved === null && pacerIsPlayingRef.current) setPacerIsPlaying(false);
				return;
			}
			if (words.length === 0) {
				if (curWordIndex !== null) pacerCursorStore.setWordIndex(null);
				if (pacerIsPlayingRef.current) setPacerIsPlaying(false);
				return;
			}
			if (curWordIndex === null || curWordIndex >= words.length) {
				const first = findFirstReadableWordIndex(words);
				if (first !== null) syncPacerCursor(activePage, first);
			}
		};
		resolveForActivePage();
		return pacerCursorStore.subscribe(resolveForActivePage);
	}, [
		wordPacer.enabled,
		wordPacer.chunkSize,
		pacerActivePage,
		pacerWordsVersion,
		pacerIsPlaying,
		pacerCursorStore,
		syncPacerCursor
	]);
	const extractReadableWordsForPage = (0, import_react.useCallback)(async (targetPg) => {
		const cached = pacerPageWordsRef.current.get(targetPg);
		if (cached) return cached;
		if (!pdfDoc) return [];
		const pageTopicTitle = findTopicForPage(bookTopicsRef.current, targetPg, activeTopicId)?.title;
		if (reflowModeRef.current) try {
			const reflow = await extractPdfPageReflowContent(pdfDoc, targetPg, book.id, {
				bookTitle: bookTitleRef.current,
				topicTitle: pageTopicTitle,
				renderVisualCrops: false
			});
			const latestCached = pacerPageWordsRef.current.get(targetPg);
			if (latestCached) return latestCached;
			const words = extractReflowPageWordTokens(reflow.blocks);
			pacerPageWordsRef.current.set(targetPg, words);
			setPacerWordsVersion((v) => v + 1);
			return words;
		} catch {
			return [];
		}
		let pdfPage = null;
		try {
			pdfPage = await pdfDoc.getPage(targetPg);
			const baseVp = pdfPage.getViewport({ scale: 1 });
			const tc = await pdfPage.getTextContent();
			const positioned = extractCanonicalPositionedTextItems(baseVp, tc.items);
			const spatial = buildPageWordSpatialIndex(positioned, baseVp.width, {
				pdfHeight: baseVp.height,
				bookTitle: bookTitleRef.current,
				topicTitle: pageTopicTitle
			});
			const latestCached = pacerPageWordsRef.current.get(targetPg);
			if (latestCached) return latestCached;
			pacerPageWordsRef.current.set(targetPg, spatial.words);
			setPacerWordsVersion((v) => v + 1);
			return spatial.words;
		} catch {
			return [];
		} finally {
			pdfPage?.cleanup();
		}
	}, [
		pdfDoc,
		book.id,
		activeTopicId
	]);
	const { speechActiveSource, isSpeakingSelection, showSpeechRuleModal, setShowSpeechRuleModal, speechRuleInitialTerm, stopDockSpeech, stopSelectionSpeech, startSpeechFromPage, handleToggleSpeechPlay, handleSpeechRewindSeconds, handleSpeechStepSentence, handleSpeechStepWord, handleChangeDockMode, handleListenSelection, handleOpenSpeechRuleComposer, handleSaveSpeechRule, handleDeleteSpeechRule, handlePacerSelectWord } = useReaderSpeechController({
		bookId: book.id,
		bookTitle: book.title,
		bookAbbreviations: book.abbreviations,
		activeTopicId,
		wordPacer,
		effectiveSpeechPrefs,
		updateSpeechPrefs,
		speechPrefsRef,
		speechStatus,
		setSpeechStatus,
		speechStatusRef,
		totalPagesRef,
		pageNumberRef,
		bookTitleRef,
		bookTopicsRef,
		bookAbbreviationsRef,
		effectiveTwoPageSpreadRef,
		spreadPairRef,
		pacerPageWordsRef,
		pacerPendingTargetRef,
		pacerCursorStore,
		setPageNumber,
		setPacerIsPlaying,
		syncPacerCursor,
		extractReadableWordsForPage,
		flashNotice,
		keepChromeAwake
	});
	const stepPacer = (0, import_react.useCallback)((direction) => {
		if (!wordPacer.enabled) return;
		const maxPages = Math.max(1, totalPagesRef.current);
		const snap = pacerCursorStore.getSnapshot();
		const curPage = Math.max(1, Math.min(maxPages, snap.activePage));
		const curWordIndex = snap.wordIndex;
		const words = pacerPageWordsRef.current.get(curPage) ?? [];
		const nextIdx = words.length > 0 ? curWordIndex !== null ? findNextReadableWordIndex(words, curWordIndex, direction, wordPacer.chunkSize) : direction === 1 ? findFirstReadableWordIndex(words) : findLastReadableChunkStartIndex(words, wordPacer.chunkSize) : null;
		if (nextIdx !== null) {
			if (!(effectiveTwoPageSpreadRef.current ? curPage === spreadPairRef.current.leftPage || curPage === spreadPairRef.current.rightPage : curPage === pageNumberRef.current)) setPageNumber(curPage);
			pacerCursorStore.setCursor(curPage, nextIdx, !pacerIsPlayingRef.current);
			return;
		}
		if (direction === 1) {
			if (curPage >= maxPages) {
				setPacerIsPlaying(false);
				flashNotice("Reached end of book");
				return;
			}
			const nextPage = curPage + 1;
			const nextWords = pacerPageWordsRef.current.get(nextPage);
			if (nextPage !== pageNumberRef.current) setPageNumber(nextPage);
			if (nextWords) {
				const firstIdx = findFirstReadableWordIndex(nextWords);
				syncPacerCursor(nextPage, firstIdx);
				if (firstIdx === null) setPacerIsPlaying(false);
			} else {
				pacerPendingTargetRef.current = {
					page: nextPage,
					edge: "first"
				};
				syncPacerCursor(nextPage, null);
			}
		} else {
			if (curPage <= 1) {
				setPacerIsPlaying(false);
				flashNotice("At start of book");
				return;
			}
			const prevPage = curPage - 1;
			const prevWords = pacerPageWordsRef.current.get(prevPage);
			if (prevPage !== pageNumberRef.current) setPageNumber(prevPage);
			if (prevWords) {
				const lastIdx = findLastReadableChunkStartIndex(prevWords, wordPacer.chunkSize);
				syncPacerCursor(prevPage, lastIdx);
				if (lastIdx === null) setPacerIsPlaying(false);
			} else {
				pacerPendingTargetRef.current = {
					page: prevPage,
					edge: "last"
				};
				syncPacerCursor(prevPage, null);
			}
		}
	}, [
		wordPacer.enabled,
		wordPacer.chunkSize,
		flashNotice,
		pacerCursorStore,
		syncPacerCursor
	]);
	const stepPacerSentence = (0, import_react.useCallback)((direction) => {
		if (!wordPacer.enabled) return;
		const maxPages = Math.max(1, totalPagesRef.current);
		const snap = pacerCursorStore.getSnapshot();
		const curPage = Math.max(1, Math.min(maxPages, snap.activePage));
		const words = pacerPageWordsRef.current.get(curPage) ?? [];
		const nextSentenceStart = words.length > 0 ? findNextSentenceStartWordIndex(words, snap.wordIndex, direction) : null;
		if (nextSentenceStart !== null) {
			if (!(effectiveTwoPageSpreadRef.current ? curPage === spreadPairRef.current.leftPage || curPage === spreadPairRef.current.rightPage : curPage === pageNumberRef.current)) setPageNumber(curPage);
			pacerCursorStore.setCursor(curPage, nextSentenceStart, !pacerIsPlayingRef.current);
			return;
		}
		if (direction === 1) {
			if (curPage >= maxPages) {
				setPacerIsPlaying(false);
				flashNotice("Reached end of book");
				return;
			}
			const nextPage = curPage + 1;
			const nextWords = pacerPageWordsRef.current.get(nextPage);
			if (nextPage !== pageNumberRef.current) setPageNumber(nextPage);
			if (nextWords) {
				const firstIdx = findFirstReadableWordIndex(nextWords);
				syncPacerCursor(nextPage, firstIdx);
				if (firstIdx === null) setPacerIsPlaying(false);
			} else {
				pacerPendingTargetRef.current = {
					page: nextPage,
					edge: "first"
				};
				syncPacerCursor(nextPage, null);
			}
		} else {
			if (curPage <= 1) {
				setPacerIsPlaying(false);
				flashNotice("At start of book");
				return;
			}
			const prevPage = curPage - 1;
			const prevWords = pacerPageWordsRef.current.get(prevPage);
			if (prevPage !== pageNumberRef.current) setPageNumber(prevPage);
			if (prevWords) {
				const lastSentenceIdx = findLastSentenceStartWordIndex(prevWords);
				syncPacerCursor(prevPage, lastSentenceIdx);
				if (lastSentenceIdx === null) setPacerIsPlaying(false);
			} else {
				pacerPendingTargetRef.current = {
					page: prevPage,
					edge: "last"
				};
				syncPacerCursor(prevPage, null);
			}
		}
	}, [
		wordPacer.enabled,
		flashNotice,
		pacerCursorStore,
		syncPacerCursor
	]);
	const handleToggleWordPacer = (0, import_react.useCallback)(() => {
		setShowOverflowMenu(false);
		setWordPacer((prev) => {
			const enabling = !prev.enabled;
			const next = {
				...prev,
				enabled: enabling
			};
			saveWordPacerConfig(next);
			if (enabling) {
				const startPage = pageNumberRef.current;
				if (toolRef.current !== "read") setTool("read");
				setPacerIsPlaying(false);
				const existing = pacerPageWordsRef.current.get(startPage);
				if (existing) {
					pacerPendingTargetRef.current = null;
					syncPacerCursor(startPage, findFirstReadableWordIndex(existing));
				} else {
					pacerPendingTargetRef.current = {
						page: startPage,
						edge: "first"
					};
					syncPacerCursor(startPage, null);
				}
			} else {
				setPacerIsPlaying(false);
				stopDockSpeech();
				pacerPendingTargetRef.current = null;
				pacerCursorStore.setWordIndex(null);
			}
			return next;
		});
		keepChromeAwake();
	}, [
		keepChromeAwake,
		pacerCursorStore,
		stopDockSpeech,
		syncPacerCursor
	]);
	const handleTogglePacerPlay = (0, import_react.useCallback)(() => {
		if (!wordPacer.enabled) return;
		if (pacerIsPlayingRef.current) {
			setPacerIsPlaying(false);
			return;
		}
		const snap = pacerCursorStore.getSnapshot();
		const targetPage = Math.max(1, Math.min(totalPagesRef.current, snap.activePage));
		const curWordIndex = snap.wordIndex;
		if (!(effectiveTwoPageSpreadRef.current ? targetPage === spreadPairRef.current.leftPage || targetPage === spreadPairRef.current.rightPage : targetPage === pageNumberRef.current)) setPageNumber(targetPage);
		const words = pacerPageWordsRef.current.get(targetPage);
		if (!words) {
			if (curWordIndex === null) pacerPendingTargetRef.current = {
				page: targetPage,
				edge: "first"
			};
			pacerCursorStore.bumpFocus();
			setPacerIsPlaying(true);
			return;
		}
		if (words.length === 0) {
			pacerCursorStore.bumpFocus();
			if (targetPage < totalPagesRef.current) {
				setPacerIsPlaying(true);
				stepPacer(1);
				return;
			}
			flashNotice("No selectable text on this page");
			return;
		}
		if (curWordIndex === null) {
			const first = findFirstReadableWordIndex(words);
			if (first === null) {
				flashNotice("No selectable text on this page");
				return;
			}
			syncPacerCursor(targetPage, first, true);
		} else pacerCursorStore.bumpFocus();
		setPacerIsPlaying(true);
	}, [
		wordPacer.enabled,
		stepPacer,
		flashNotice,
		pacerCursorStore,
		syncPacerCursor
	]);
	const handleCloseWordPacer = (0, import_react.useCallback)(() => {
		setPacerIsPlaying(false);
		stopDockSpeech();
		pacerCursorStore.setWordIndex(null);
		pacerPendingTargetRef.current = null;
		updateWordPacer((prev) => ({
			...prev,
			enabled: false
		}));
	}, [
		updateWordPacer,
		pacerCursorStore,
		stopDockSpeech
	]);
	const skipScanTokenRef = (0, import_react.useRef)(0);
	const handleSkipToNextReadablePage = (0, import_react.useCallback)(async () => {
		if (!wordPacer.enabled && !bionicReading.enabled) return;
		const maxPages = Math.max(1, totalPagesRef.current);
		const anchorPage = wordPacer.enabled ? pacerActivePageRef.current : pageNumberRef.current;
		const startFrom = Math.max(1, Math.min(maxPages, anchorPage + 1));
		if (startFrom > maxPages) {
			flashNotice("Reached end of book");
			return;
		}
		const token = ++skipScanTokenRef.current;
		let foundPage = null;
		if (pdfDoc) for (let p = startFrom; p <= maxPages; p++) {
			if (skipScanTokenRef.current !== token) return;
			const cachedWords = pacerPageWordsRef.current.get(p);
			if (cachedWords) {
				if (findFirstReadableWordIndex(cachedWords) !== null) {
					foundPage = p;
					break;
				}
				continue;
			}
			let pdfPage = null;
			try {
				pdfPage = await pdfDoc.getPage(p);
				if (skipScanTokenRef.current !== token) return;
				const baseVp = pdfPage.getViewport({ scale: 1 });
				const tc = await pdfPage.getTextContent();
				if (skipScanTokenRef.current !== token) return;
				const positioned = extractCanonicalPositionedTextItems(baseVp, tc.items);
				const pageTopicTitle = findTopicForPage(bookTopicsRef.current, p, activeTopicId)?.title;
				const spatial = buildPageWordSpatialIndex(positioned, baseVp.width, {
					pdfHeight: baseVp.height,
					bookTitle: bookTitleRef.current,
					topicTitle: pageTopicTitle
				});
				if (findFirstReadableWordIndex(spatial.words) !== null) {
					foundPage = p;
					break;
				}
			} catch {} finally {
				pdfPage?.cleanup();
			}
		}
		else foundPage = startFrom;
		if (skipScanTokenRef.current !== token) return;
		if (foundPage === null) {
			flashNotice("No further pages with selectable text");
			return;
		}
		if (wordPacer.enabled) {
			const existing = pacerPageWordsRef.current.get(foundPage);
			if (existing) {
				pacerPendingTargetRef.current = null;
				syncPacerCursor(foundPage, findFirstReadableWordIndex(existing), true);
			} else {
				pacerPendingTargetRef.current = {
					page: foundPage,
					edge: "first"
				};
				syncPacerCursor(foundPage, null, true);
			}
		}
		if (foundPage !== pageNumberRef.current) setPageNumber(foundPage);
		flashNotice(`Skipped to p. ${foundPage} with selectable text`);
	}, [
		wordPacer.enabled,
		bionicReading.enabled,
		pdfDoc,
		flashNotice,
		syncPacerCursor
	]);
	const stepPacerRef = (0, import_react.useRef)(stepPacer);
	stepPacerRef.current = stepPacer;
	const togglePacerPlayRef = (0, import_react.useRef)(handleTogglePacerPlay);
	togglePacerPlayRef.current = handleTogglePacerPlay;
	const toggleSpeechPlayRef = (0, import_react.useRef)(handleToggleSpeechPlay);
	toggleSpeechPlayRef.current = handleToggleSpeechPlay;
	const stepSpeechSentenceRef = (0, import_react.useRef)(handleSpeechStepSentence);
	stepSpeechSentenceRef.current = handleSpeechStepSentence;
	(0, import_react.useEffect)(() => {
		if (!wordPacer.enabled || !pacerIsPlaying) return;
		let timer = null;
		const scheduleNext = () => {
			if (timer !== null) {
				window.clearTimeout(timer);
				timer = null;
			}
			const snap = pacerCursorStore.getSnapshot();
			if (snap.wordIndex === null) return;
			const words = pacerPageWordsRef.current.get(snap.activePage);
			if (!words || words.length === 0) return;
			const activeIndices = resolveReadableWordRange(words, snap.wordIndex, wordPacer.chunkSize);
			if (activeIndices.length === 0) return;
			const activeTexts = activeIndices.map((idx) => words[idx]?.text ?? "");
			const dwellMs = computePacerChunkDwellMs(activeTexts, wordPacer.wpm, wordPacer.punctuationPauses);
			timer = window.setTimeout(() => {
				timer = null;
				stepPacerRef.current(1);
			}, dwellMs);
		};
		scheduleNext();
		const unsubscribe = pacerCursorStore.subscribe(scheduleNext);
		return () => {
			unsubscribe();
			if (timer !== null) window.clearTimeout(timer);
		};
	}, [
		wordPacer.enabled,
		wordPacer.wpm,
		wordPacer.chunkSize,
		wordPacer.punctuationPauses,
		pacerIsPlaying,
		pacerWordsVersion,
		pacerCursorStore
	]);
	const pacerActivePageWords = (0, import_react.useMemo)(() => {
		return pacerPageWordsRef.current.get(pacerActivePage);
	}, [pacerActivePage, pacerWordsVersion]);
	const pacerHasScannedNoWords = wordPacer.enabled && Array.isArray(pacerActivePageWords) && findFirstReadableWordIndex(pacerActivePageWords) === null;
	const bionicHasScannedNoWords = (0, import_react.useMemo)(() => {
		if (!bionicReading.enabled || wordPacer.enabled) return false;
		if (!reflowMode && scrollMode !== "vertical" && effectiveTwoPageSpread && spreadPair.rightPage !== null) {
			const leftWords = pacerPageWordsRef.current.get(spreadPair.leftPage);
			const rightWords = pacerPageWordsRef.current.get(spreadPair.rightPage);
			return Array.isArray(leftWords) && findFirstReadableWordIndex(leftWords) === null && Array.isArray(rightWords) && findFirstReadableWordIndex(rightWords) === null;
		}
		const targetPg = !reflowMode && scrollMode !== "vertical" ? primaryDisplayPage : pageNumber;
		const words = pacerPageWordsRef.current.get(targetPg);
		return Array.isArray(words) && findFirstReadableWordIndex(words) === null;
	}, [
		bionicReading.enabled,
		wordPacer.enabled,
		reflowMode,
		scrollMode,
		effectiveTwoPageSpread,
		spreadPair.leftPage,
		spreadPair.rightPage,
		primaryDisplayPage,
		pageNumber,
		pacerWordsVersion
	]);
	(0, import_react.useEffect)(() => {
		const bookChanged = lastSyncedBookIdRef.current !== book.id;
		lastSyncedBookIdRef.current = book.id;
		if (!bookChanged && initialPage === lastFlushedPageRef.current) return;
		lastFlushedPageRef.current = initialPage;
		pendingVisitedPagesRef.current.clear();
		pageFlipRequestedAtRef.current = nowPerfMs();
		setPageNumber(initialPage);
	}, [initialPage, book.id]);
	(0, import_react.useEffect)(() => {
		if (!chromeVisible || hasPinnedOverlay) return;
		const timer = window.setTimeout(() => {
			setChromeVisible(false);
		}, 3800);
		return () => window.clearTimeout(timer);
	}, [
		chromeVisible,
		hasPinnedOverlay,
		chromeActivityNonce
	]);
	(0, import_react.useEffect)(() => {
		if (!showOverflowMenu) return;
		const handleOutside = (e) => {
			const target = e.target;
			if (!target) return;
			if (overflowMenuRef.current?.contains(target) || overflowTriggerRef.current?.contains(target)) return;
			setShowOverflowMenu(false);
		};
		document.addEventListener("pointerdown", handleOutside);
		return () => document.removeEventListener("pointerdown", handleOutside);
	}, [showOverflowMenu]);
	(0, import_react.useEffect)(() => {
		const updateOrientation = () => {
			setIsLandscapeViewport(window.innerWidth > window.innerHeight);
			setViewportHeight(window.innerHeight);
		};
		window.addEventListener("resize", updateOrientation);
		window.addEventListener("orientationchange", updateOrientation);
		const el = readerStageRef.current ?? scrollContainerRef.current;
		let resizeTimer = null;
		let ro = null;
		if (el && typeof ResizeObserver !== "undefined") {
			ro = new ResizeObserver((entries) => {
				const w = Math.round(entries[0]?.contentRect.width ?? el.clientWidth);
				if (w <= 0) return;
				if (resizeTimer) window.clearTimeout(resizeTimer);
				resizeTimer = window.setTimeout(() => {
					setContainerWidth((prev) => Math.abs(prev - w) >= 8 ? w : prev);
				}, 100);
			});
			ro.observe(el);
		}
		return () => {
			window.removeEventListener("resize", updateOrientation);
			window.removeEventListener("orientationchange", updateOrientation);
			if (resizeTimer) window.clearTimeout(resizeTimer);
			ro?.disconnect();
		};
	}, [
		reflowMode,
		scrollMode,
		loadError
	]);
	const handleToggleAutoCrop = (0, import_react.useCallback)(() => {
		setAutoCropMargins((prev) => {
			const next = !prev;
			if (next) {
				if (zoomRef.current < 1.15) {
					zoomRef.current = 1.18;
					setZoom(1.18);
				}
				flashNotice("Auto-Crop Margins ON — wide margins trimmed");
			} else {
				setMarginCrop(null);
				if (columnSnap === "full" && Math.abs(zoomRef.current - 1.18) < .05) {
					zoomRef.current = 1;
					setZoom(1);
				}
				flashNotice("Auto-Crop Margins OFF");
			}
			return next;
		});
	}, [columnSnap, flashNotice]);
	const handleColumnSnap = (0, import_react.useCallback)((tapXRatio) => {
		const result = computeColumnSnapTarget({
			tapXRatio,
			currentlySnapped: columnSnap,
			autoCropWidthRatio: marginCrop?.effectiveWidthRatio ?? 1,
			maxZoom: 3
		});
		setColumnSnap(result.column);
		const nextZoom = clampPdfZoom(result.targetZoom);
		zoomRef.current = nextZoom;
		setZoom(nextZoom);
		const container = scrollContainerRef.current;
		if (container) {
			const estMaxLeft = Math.max(0, container.clientWidth * (nextZoom - 1));
			const targetLeft = result.column === "full" ? 0 : Math.round(estMaxLeft * result.scrollLeftFraction);
			pendingScrollRestoreRef.current = {
				scrollLeft: targetLeft,
				scrollTop: container.scrollTop
			};
		}
		flashNotice(result.column === "full" ? "Full page width (100%)" : result.column === "left" ? `Left column snap (${formatZoomPercent(nextZoom)})` : `Right column snap (${formatZoomPercent(nextZoom)})`);
	}, [
		columnSnap,
		marginCrop?.effectiveWidthRatio,
		flashNotice
	]);
	(0, import_react.useEffect)(() => {
		const prevPage = prevPageRef.current;
		prevPageRef.current = pageNumber;
		if (selectionDraftRef.current || selectionOverlayRef.current?.isActive()) clearTextSelection();
		setActiveAnnotNoteId((prev) => prev !== null ? null : prev);
		setMarkerDismissed((prev) => prev ? false : prev);
		if (prevPage !== pageNumber) {
			pendingVisitedPagesRef.current.add(pageNumber);
			if (persistTimerRef.current !== null) window.clearTimeout(persistTimerRef.current);
			persistTimerRef.current = window.setTimeout(() => {
				flushPendingPagePersistence();
			}, 1350);
			if (!reflowMode && scrollMode === "horizontal" && !(isEinkReader && isStrictEinkActiveInDom())) setPageFlipAnim({
				dir: pageNumber > prevPage ? "next" : "prev",
				nonce: Date.now()
			});
			if (scrollContainerRef.current && scrollMode === "horizontal" && !reflowMode) {
				ignoreScrollHideUntilRef.current = Date.now() + 450;
				scrollContainerRef.current.scrollTop = 0;
				scrollContainerRef.current.scrollLeft = 0;
				lastScrollTopRef.current = 0;
			}
		}
	}, [
		pageNumber,
		reflowMode,
		scrollMode,
		isEinkReader,
		clearTextSelection,
		flushPendingPagePersistence
	]);
	const applyZoomKeepingFocalPoint = (0, import_react.useCallback)((nextZoomRaw, focalX, focalY) => {
		const prevZoom = zoomRef.current;
		const nextZoom = clampPdfZoom(nextZoomRaw);
		if (nextZoom === prevZoom) return;
		const container = scrollContainerRef.current;
		if (container) {
			const fx = focalX ?? container.clientWidth / 2;
			const fy = focalY ?? container.clientHeight / 2;
			pendingScrollRestoreRef.current = computeFocalScrollPosition({
				scrollLeft: container.scrollLeft,
				scrollTop: container.scrollTop,
				focalX: fx,
				focalY: fy,
				previousZoom: prevZoom,
				nextZoom
			});
		}
		zoomRef.current = nextZoom;
		setZoom(nextZoom);
	}, []);
	(0, import_react.useLayoutEffect)(() => {
		if (reflowMode || scrollMode === "vertical") return;
		const pageEl = pageContainerRef.current;
		if (pageEl) {
			pageEl.style.transform = "";
			pageEl.style.transformOrigin = "";
			pageEl.style.willChange = "";
		}
		if (pinchBadgeRef.current) pinchBadgeRef.current.style.opacity = "0";
		const pending = pendingScrollRestoreRef.current;
		const container = scrollContainerRef.current;
		if (pending && container) {
			pendingScrollRestoreRef.current = null;
			ignoreScrollHideUntilRef.current = Date.now() + 600;
			container.scrollLeft = pending.scrollLeft;
			container.scrollTop = pending.scrollTop;
			lastScrollTopRef.current = pending.scrollTop;
		}
	}, [
		zoom,
		containerWidth,
		spreadPair.isSpreadActive,
		reflowMode,
		scrollMode
	]);
	const handleSaveBookmark = (0, import_react.useCallback)((input) => {
		const nextBookmarks = addOrUpdateBookmark(book.bookmarks, input);
		onUpdateBook(applyBookmarksToBook(book, nextBookmarks));
		if (input.isFolder) flashNotice(`Created folder "${input.label}"`);
		else flashNotice(`Pinned "${input.label}" (p. ${input.pageNumber})`);
	}, [
		book,
		onUpdateBook,
		flashNotice
	]);
	const handleDeleteBookmark = (0, import_react.useCallback)((bookmarkId) => {
		const nextBookmarks = removeBookmark(book.bookmarks, bookmarkId);
		onUpdateBook(applyBookmarksToBook(book, nextBookmarks));
		flashNotice("Removed bookmark");
	}, [
		book,
		onUpdateBook,
		flashNotice
	]);
	const [showTocEditor, setShowTocEditor] = (0, import_react.useState)(false);
	const handleToggleTwoPageSpread = (0, import_react.useCallback)(() => {
		setTwoPageSpread((prev) => {
			const next = !prev;
			if (next) {
				setTool("read");
				setColumnSnap("full");
				setZoom(1);
				zoomRef.current = 1;
				flashNotice("2-Page Landscape Spread ON");
			} else flashNotice("Single-Page View ON");
			return next;
		});
		setShowOverflowMenu(false);
		keepChromeAwake();
	}, [flashNotice, keepChromeAwake]);
	const handleToggleReflowMode = (0, import_react.useCallback)(() => {
		setReflowMode((prev) => {
			const next = !prev;
			if (next) {
				setTool((cur) => cur === "pen" || cur === "snip" ? "read" : cur);
				setTwoPageSpread(false);
				flashNotice("Reading Mode ON — semantic text, inline figures & annotations");
			} else flashNotice("Returned to PDF Page Layout");
			return next;
		});
		setShowOverflowMenu(false);
		keepChromeAwake();
	}, [flashNotice, keepChromeAwake]);
	const handleChangeScrollMode = (0, import_react.useCallback)((nextMode) => {
		setScrollMode(nextMode);
		if (nextMode === "vertical") {
			setTwoPageSpread(false);
			setTool((cur) => cur === "pen" || cur === "snip" ? "read" : cur);
			flashNotice("Continuous Vertical Scroll ON");
		} else flashNotice("Horizontal Page Flip ON");
		setShowOverflowMenu(false);
		keepChromeAwake();
	}, [flashNotice, keepChromeAwake]);
	const handleSelectReadingMode = (0, import_react.useCallback)((mode) => {
		if (mode === "reflow") {
			if (!reflowMode) handleToggleReflowMode();
			else setShowOverflowMenu(false);
			return;
		}
		if (reflowMode) setReflowMode(false);
		handleChangeScrollMode(mode);
	}, [
		reflowMode,
		handleToggleReflowMode,
		handleChangeScrollMode
	]);
	const handleVerticalScrollTopChange = (0, import_react.useCallback)((top) => {
		verticalScrollTopRef.current = top;
	}, []);
	const handleVerticalScrollChromeIntent = (0, import_react.useCallback)((intent) => {
		if (intent === "hide" && !hasPinnedOverlay) setChromeVisible(false);
	}, [hasPinnedOverlay]);
	const buildCurrentTabSnapshot = (0, import_react.useCallback)(() => {
		return {
			bookId: book.id,
			pageNumber: pageNumberRef.current,
			scrollTop: scrollMode === "vertical" ? verticalScrollTopRef.current : scrollContainerRef.current?.scrollTop ?? 0,
			zoom: zoomRef.current,
			topicId: currentTopic?.id ?? activeTopicId,
			reflowMode
		};
	}, [
		book.id,
		scrollMode,
		currentTopic?.id,
		activeTopicId,
		reflowMode
	]);
	const handleSwitchVolumeTab = (0, import_react.useCallback)((targetBookId) => {
		if (!onSwitchTab || targetBookId === book.id) return;
		flushPendingPagePersistence();
		onSwitchTab(targetBookId, buildCurrentTabSnapshot());
	}, [
		book.id,
		onSwitchTab,
		flushPendingPagePersistence,
		buildCurrentTabSnapshot
	]);
	const handleAddVolumeTab = (0, import_react.useCallback)((targetBookId) => {
		if (!onAddTab) return;
		flushPendingPagePersistence();
		onAddTab(targetBookId, buildCurrentTabSnapshot());
	}, [
		onAddTab,
		flushPendingPagePersistence,
		buildCurrentTabSnapshot
	]);
	const handleStepPage = (0, import_react.useCallback)((delta) => {
		pageFlipRequestedAtRef.current = nowPerfMs();
		setPageNumber((p) => stepSpreadPage(p, delta, totalPagesRef.current, effectiveTwoPageSpreadRef.current));
	}, []);
	useReaderTouchAndWheelGestures({
		scrollContainerRef,
		pageContainerRef,
		pinchBadgeRef,
		selectionOverlayRef,
		activePointerIdRef,
		autoInkPointerIdRef,
		reflowModeRef,
		scrollModeRef,
		toolRef,
		zoomRef,
		pageNumberRef,
		totalPagesRef,
		effectiveTwoPageSpreadRef,
		lastPinchEndAtRef,
		lastSwipeFlipAtRef,
		applyZoomKeepingFocalPoint,
		cancelPendingLongPress,
		cancelPendingSingleTap,
		setSwipeHint,
		setPageNumber,
		reflowMode,
		scrollMode,
		loadError
	});
	(0, import_react.useEffect)(() => {
		const overlay = dragOverlayRef.current;
		if (!overlay || tool === "read") return;
		const isStylusTouch = (list) => {
			for (let i = 0; i < list.length; i++) if (list[i].touchType === "stylus") return true;
			return false;
		};
		const onOverlayTouchStart = (e) => {
			if (e.touches.length !== 1) return;
			if (!palmRejectionRef.current || isStylusTouch(e.touches)) e.preventDefault();
		};
		const onOverlayTouchMove = (e) => {
			if (e.touches.length !== 1) return;
			if (!palmRejectionRef.current || activePointerIdRef.current !== null || selectionOverlayRef.current?.isDragging() || isStylusTouch(e.touches)) e.preventDefault();
		};
		overlay.addEventListener("touchstart", onOverlayTouchStart, { passive: false });
		overlay.addEventListener("touchmove", onOverlayTouchMove, { passive: false });
		return () => {
			overlay.removeEventListener("touchstart", onOverlayTouchStart);
			overlay.removeEventListener("touchmove", onOverlayTouchMove);
		};
	}, [
		tool,
		reflowMode,
		scrollMode,
		loadError
	]);
	(0, import_react.useEffect)(() => {
		const pageEl = pageContainerRef.current;
		if (!pageEl || tool !== "read") return;
		const onSurfaceTouchStart = (e) => {
			if (e.touches.length !== 1) return;
			if (e.touches[0].touchType === "stylus") e.preventDefault();
		};
		pageEl.addEventListener("touchstart", onSurfaceTouchStart, { passive: false });
		return () => {
			pageEl.removeEventListener("touchstart", onSurfaceTouchStart);
		};
	}, [
		tool,
		reflowMode,
		scrollMode,
		loadError
	]);
	useReaderKeyboardShortcuts({
		setShowDocSearch,
		keepChromeAwake,
		docSearchInputRef,
		showCardModal,
		showCompleteSheet,
		showSaveSheet,
		showDocSearch,
		wordPacerEnabled: wordPacer.enabled,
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
		setPageNumber
	});
	const resolveAnnotationText = (0, import_react.useCallback)((ann) => {
		const direct = ann.selectedText?.trim() || ann.noteText?.trim();
		if (direct) return direct;
		return extractTextForPdfRects(pageTextItemsRef.current, ann.rects);
	}, []);
	const openCardModalFromHighlight = (0, import_react.useCallback)((highlightedText, pageNum) => {
		const cleaned = highlightedText.trim();
		const cueLabel = currentTopic?.title ?? book.title;
		setCardFront(cleaned ? `Key takeaway from ${cueLabel} (p. ${pageNum}):` : "");
		setCardBack(cleaned);
		clearSnipDraft();
		setCardError("");
		setShowCardModal(true);
	}, [
		currentTopic?.title,
		book.title,
		clearSnipDraft
	]);
	const readCurrentSelectionDraft = (0, import_react.useCallback)(() => {
		if (toolRef.current !== "read" || !pageViewport || !pageContainerRef.current) return null;
		const sel = window.getSelection();
		if (!sel || sel.isCollapsed || sel.rangeCount === 0) return null;
		const range = sel.getRangeAt(0);
		if (textLayerRef.current && !textLayerRef.current.contains(range.commonAncestorContainer) && !pageContainerRef.current.contains(range.commonAncestorContainer)) return null;
		const text = sel.toString().replace(/\s+/g, " ").trim();
		if (text.length < 2) return null;
		const containerRect = pageContainerRef.current.getBoundingClientRect();
		const rawPdfRects = Array.from(range.getClientRects()).filter((r) => r.width > 2 && r.height > 2).map((r) => {
			const lx1 = r.left - containerRect.left;
			const lx2 = r.right - containerRect.left;
			const ly1 = r.top - containerRect.top;
			const ly2 = r.bottom - containerRect.top;
			return {
				x1: Math.max(0, lx1 / pageViewport.scale),
				x2: Math.min(pageViewport.pdfWidth, lx2 / pageViewport.scale),
				y1: Math.max(0, pageViewport.pdfHeight - ly2 / pageViewport.scale),
				y2: Math.min(pageViewport.pdfHeight, pageViewport.pdfHeight - ly1 / pageViewport.scale)
			};
		});
		const normalized = normalizeHighlightRects(rawPdfRects);
		if (normalized.length === 0) return null;
		return {
			text,
			rects: normalized,
			anchorRect: range.getBoundingClientRect()
		};
	}, [pageViewport]);
	const handleTextSelectionCheck = (0, import_react.useCallback)(() => {
		if (nativeAndroid || selectionOverlayRef.current?.isActive()) return;
		setSelectionDraft(readCurrentSelectionDraft());
	}, [nativeAndroid, readCurrentSelectionDraft]);
	(0, import_react.useEffect)(() => {
		if (nativeAndroid || tool !== "read" || !pageViewport || reflowMode || scrollMode === "vertical") return;
		let timer = null;
		const onSelectionChange = () => {
			if (selectionOverlayRef.current?.isActive()) return;
			if (timer) window.clearTimeout(timer);
			timer = window.setTimeout(() => {
				if (selectionOverlayRef.current?.isActive()) return;
				setSelectionDraft(readCurrentSelectionDraft());
			}, 110);
		};
		document.addEventListener("selectionchange", onSelectionChange);
		return () => {
			document.removeEventListener("selectionchange", onSelectionChange);
			if (timer) window.clearTimeout(timer);
		};
	}, [
		nativeAndroid,
		tool,
		pageViewport,
		reflowMode,
		scrollMode,
		readCurrentSelectionDraft
	]);
	const commitTextSelectionAnnotation = (0, import_react.useCallback)((kind, alsoOpenCard, overrideColor, noteText) => {
		const draft = selectionDraft ?? (nativeAndroid ? null : readCurrentSelectionDraft());
		if (!draft) return;
		const targetPage = "pageNumber" in draft && typeof draft.pageNumber === "number" ? draft.pageNumber : primaryDisplayPage;
		const chosenColor = overrideColor ?? highlightColor;
		const cleanedNote = noteText?.trim() || void 0;
		const newAnn = {
			id: `ann_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
			bookId: book.id,
			pageNumber: targetPage,
			kind,
			color: chosenColor,
			rects: normalizeHighlightRects(draft.rects),
			selectedText: draft.text,
			noteText: cleanedNote,
			createdAt: Date.now(),
			syncedToPdf: false,
			source: "vade"
		};
		onAddAnnotation(newAnn);
		setAnnotHistory((prev) => pushAnnotationAction(prev, {
			type: "add",
			ann: newAnn
		}));
		clearTextSelection();
		flashNotice(cleanedNote ? `Saved highlight + note on p. ${targetPage}` : kind === "underline" ? `Underline saved offline on p. ${targetPage} — tap Save PDF to embed` : `Highlight saved offline on p. ${targetPage} — tap Save PDF to embed`, { canUndo: true });
		if (alsoOpenCard) openCardModalFromHighlight(draft.text, targetPage);
	}, [
		selectionDraft,
		nativeAndroid,
		readCurrentSelectionDraft,
		highlightColor,
		book.id,
		primaryDisplayPage,
		onAddAnnotation,
		clearTextSelection,
		flashNotice,
		openCardModalFromHighlight
	]);
	const handleSwipeAnnotationCommit = (0, import_react.useCallback)((kind, draft) => {
		const normalizedRects = normalizeHighlightRects(draft.rects);
		if (normalizedRects.length === 0) return;
		const targetPage = draft.pageNumber ?? primaryDisplayPage;
		const newAnn = {
			id: `ann_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
			bookId: book.id,
			pageNumber: targetPage,
			kind,
			color: highlightColor,
			rects: normalizedRects,
			selectedText: draft.text || void 0,
			createdAt: Date.now(),
			syncedToPdf: false,
			source: "vade"
		};
		onAddAnnotation(newAnn);
		setAnnotHistory((prev) => pushAnnotationAction(prev, {
			type: "add",
			ann: newAnn
		}));
		flashNotice(kind === "underline" ? `Underline saved on p. ${targetPage} with captured text` : `Highlight saved on p. ${targetPage} with captured text`, { canUndo: true });
	}, [
		book.id,
		primaryDisplayPage,
		highlightColor,
		onAddAnnotation,
		flashNotice
	]);
	const handleExternalPageSelectionCommit = (0, import_react.useCallback)((draft) => {
		if (draft) {
			selectionOverlayRef.current?.clear();
			setSelectionDraft(draft);
		} else setSelectionDraft(null);
	}, []);
	(0, import_react.useEffect)(() => {
		const win = window;
		win.__vadeContextAction = (action) => {
			commitTextSelectionAnnotation("highlight", action === "highlight_card");
		};
		return () => {
			delete win.__vadeContextAction;
		};
	}, [commitTextSelectionAnnotation]);
	const getRelativePoint = (e) => {
		const rect = pageContainerRef.current?.getBoundingClientRect();
		if (!rect) return {
			x: 0,
			y: 0
		};
		return {
			x: Math.max(0, Math.min(rect.width, e.clientX - rect.left)),
			y: Math.max(0, Math.min(rect.height, e.clientY - rect.top))
		};
	};
	const toPdfInkPoint = (0, import_react.useCallback)((pt, pressure) => {
		if (!pageViewport) return null;
		return {
			x: Math.max(0, Math.min(pageViewport.pdfWidth, pt.x / pageViewport.scale)),
			y: Math.max(0, Math.min(pageViewport.pdfHeight, pageViewport.pdfHeight - pt.y / pageViewport.scale)),
			p: typeof pressure === "number" && pressure > 0 ? Number(pressure.toFixed(3)) : void 0
		};
	}, [pageViewport]);
	const commitInkStroke = (0, import_react.useCallback)((rawStroke) => {
		if (rawStroke.length < 2) return;
		const simplified = simplifyInkStroke(rawStroke, 1.2);
		const bounds = computeInkStrokeBounds([simplified], Math.max(2, penStrokeWidth));
		if (!bounds) return;
		const pressures = simplified.map((pt) => pt.p).filter((p) => typeof p === "number" && p > 0);
		const avgP = pressures.length > 0 ? pressures.reduce((acc, v) => acc + v, 0) / pressures.length : void 0;
		const effectiveWidthPdf = avgP ? Number((penStrokeWidth * (.7 + avgP * .65)).toFixed(2)) : penStrokeWidth;
		const newInkAnnot = {
			id: `ink_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
			bookId: book.id,
			pageNumber: primaryDisplayPage,
			kind: "ink",
			color: highlightColor,
			rects: [bounds],
			strokes: [simplified],
			strokeWidth: effectiveWidthPdf,
			createdAt: Date.now(),
			syncedToPdf: false,
			source: "vade"
		};
		onAddAnnotation(newInkAnnot);
		setAnnotHistory((prev) => pushAnnotationAction(prev, {
			type: "add",
			ann: newInkAnnot
		}));
	}, [
		book.id,
		primaryDisplayPage,
		highlightColor,
		penStrokeWidth,
		onAddAnnotation
	]);
	const tryEraseInkStrokeAt = (0, import_react.useCallback)((pdfPt) => {
		const hitId = findHitInkStrokeAnnotation(annotations, primaryDisplayPage, pdfPt, 16);
		if (!hitId || erasedIdsInDragRef.current.has(hitId)) return;
		const targetAnn = annotations.find((a) => a.id === hitId);
		if (!targetAnn) return;
		erasedIdsInDragRef.current.add(hitId);
		onDeleteAnnotation(hitId);
		setAnnotHistory((prev) => pushAnnotationAction(prev, {
			type: "delete",
			ann: targetAnn
		}));
	}, [
		annotations,
		primaryDisplayPage,
		onDeleteAnnotation
	]);
	const noteStylusActivity = (0, import_react.useCallback)(() => {
		lastStylusSeenAtRef.current = Date.now();
		if (!stylusDetected) {
			setStylusDetected(true);
			if (!palmRejectionRef.current) {
				setPalmRejection(true);
				flashNotice("Stylus detected — Palm Rejection enabled");
			}
		}
	}, [stylusDetected, flashNotice]);
	const { handlePageSurfacePointerDown, handlePageSurfacePointerMove, handlePageSurfacePointerUp, handleOverlayPointerDown, handleOverlayPointerMove, handleOverlayPointerUp } = useReaderAnnotationPointerTools({
		bookId: book.id,
		primaryDisplayPage,
		tool,
		toolRef,
		penSubTool,
		highlightColor,
		straightLineHighlight,
		palmRejection,
		reflowMode,
		scrollMode,
		pageViewport,
		pageContainerRef,
		canvasRef,
		selectionOverlayRef,
		pageTextItemsRef,
		activePointerIdRef,
		autoInkPointerIdRef,
		activeSwipeHighlightPointerRef,
		lastStylusSeenAtRef,
		longPressOriginRef,
		longPressTimerRef,
		suppressNextTapUntilRef,
		dragOriginRef,
		dragBox,
		setDragBox,
		liveInkStrokeRef,
		setLiveInkStroke,
		erasedIdsInDragRef,
		setIsActiveAnnotationStroke,
		getRelativePoint,
		toPdfInkPoint,
		cancelPendingLongPress,
		noteStylusActivity,
		commitInkStroke,
		tryEraseInkStrokeAt,
		onAddAnnotation,
		setAnnotHistory,
		flashNotice,
		handleSnipCommitted: (draft, targetPage) => handleSnipCommitted(draft, targetPage)
	});
	const openSnipDraftInOcclusionEditor = (0, import_react.useCallback)((draft, targetPage, caption, noteText) => {
		const targetTopic = findTopicForPage(book.topics, targetPage, activeTopicId);
		clearSnipDraft();
		setSnipDraft(draft);
		setSnipTargetPage(targetPage);
		setCardFront(caption?.trim() ? `${caption.trim()} — identify key structures/steps (p. ${targetPage})` : targetTopic ? `Recall the key labels/steps in ${targetTopic.title} (p. ${targetPage})` : `Clinical figure from ${book.title} (p. ${targetPage})`);
		setCardBack(noteText?.trim() ?? "");
		setCardError("");
		setShowCardModal(true);
	}, [
		activeTopicId,
		book.title,
		book.topics,
		clearSnipDraft
	]);
	const handleSnipCommitted = (0, import_react.useCallback)((draft, targetPage, caption) => {
		clearSnipDestination(true);
		setSnipDestination({
			draft,
			pageNumber: targetPage,
			caption,
			noteText: caption?.trim() ?? ""
		});
		setTool("read");
		keepChromeAwake();
	}, [clearSnipDestination, keepChromeAwake]);
	const saveSnipDraftToMediaAsset = (0, import_react.useCallback)(async (draft, targetPage, caption) => {
		if (!onSaveNoteMediaAsset) throw new Error("Note media storage is unavailable.");
		const targetTopic = findTopicForPage(book.topics, targetPage, activeTopicId);
		const rawStem = (caption?.trim() || targetTopic?.title || book.title || "pdf-snip").replace(/[^a-zA-Z0-9_-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 36);
		const ext = draft.mimeType === "image/png" ? "png" : draft.mimeType === "image/jpeg" ? "jpg" : "webp";
		const fileName = `${rawStem || "pdf-snip"}-p${targetPage}.${ext}`;
		return onSaveNoteMediaAsset(draft.blob, {
			fileName,
			mimeType: draft.mimeType || "image/webp"
		});
	}, [
		activeTopicId,
		book.title,
		book.topics,
		onSaveNoteMediaAsset
	]);
	const insertSnipDraftIntoFloatingStudyNote = (0, import_react.useCallback)(async (params) => {
		if (!onSaveNoteMediaAsset) return false;
		const { draft, targetPage, caption, noteText, revokeDraftUrl = true } = params;
		const targetTopic = findTopicForPage(book.topics, targetPage, activeTopicId);
		const savedMeta = await saveSnipDraftToMediaAsset(draft, targetPage, caption);
		const cleanNote = noteText?.replace(/\r\n?/g, "\n").trim() ?? "";
		const cleanCaption = caption?.trim() || (cleanNote ? cleanNote.split("\n")[0].slice(0, 60) : `${book.title} (p. ${targetPage})`);
		if (Boolean(onSaveStudyNoteImmediate && onOpenOrCreateDailyStudyNote) && onSaveStudyNoteImmediate && onOpenOrCreateDailyStudyNote) {
			const existingActive = activeDrawerNoteId ? studyNotes.find((n) => n.id === activeDrawerNoteId) : void 0;
			const rankedFallback = [...studyNotes].sort((a, b) => {
				const aHasBook = a.bookCitations.some((c) => c.bookId === book.id) ? 1 : 0;
				const bHasBook = b.bookCitations.some((c) => c.bookId === book.id) ? 1 : 0;
				if (aHasBook !== bHasBook) return bHasBook - aHasBook;
				return b.updatedAt - a.updatedAt;
			})[0];
			const targetNote = existingActive ?? rankedFallback ?? onOpenOrCreateDailyStudyNote();
			const mediaMarkdown = formatNoteMediaMarkdown({
				mediaId: savedMeta.id,
				fileName: savedMeta.fileName,
				caption: cleanCaption,
				kind: savedMeta.kind,
				pageNumber: targetPage
			});
			const citationRecord = {
				id: createVaultEntityId("cit"),
				bookId: book.id,
				bookTitle: book.title,
				pageNumber: targetPage,
				topicId: targetTopic?.id,
				topicTitle: targetTopic?.title
			};
			const citationMarkdown = formatTextbookCitationMarkdown(citationRecord);
			const blockLines = [mediaMarkdown];
			if (cleanNote && cleanNote !== cleanCaption) blockLines.push(`> ${cleanNote.replace(/\r?\n/g, "\n> ")}`);
			blockLines.push(citationMarkdown);
			const block = blockLines.join("\n");
			const nextCitations = targetNote.bookCitations.some((c) => c.bookId === book.id && c.pageNumber === targetPage) ? targetNote.bookCitations : [...targetNote.bookCitations, citationRecord];
			const nextContent = targetNote.content.trim() ? `${targetNote.content.trimEnd()}\n\n${block}` : block;
			const updatedNote = {
				...targetNote,
				content: nextContent,
				bookCitations: nextCitations,
				tags: mergeTagsWithInlineContent(targetNote.tags, nextContent),
				updatedAt: Date.now()
			};
			onSaveStudyNoteImmediate(updatedNote);
			setActiveDrawerNoteId(updatedNote.id);
			setDrawerEditRequestNonce((n) => n + 1);
			setShowStudyNoteDrawer(true);
			if (revokeDraftUrl && draft.previewUrl) URL.revokeObjectURL(draft.previewUrl);
			flashNotice(`Added figure from p. ${targetPage} to "${updatedNote.title}"`, {
				actionLabel: onOpenStudyNote ? "Open Tab" : void 0,
				onAction: onOpenStudyNote ? () => onOpenStudyNote(updatedNote.id) : void 0
			});
			return true;
		}
		if (onSendToStudyNote) {
			const previewUrl = await loadOrGetNoteMediaUrl(savedMeta.id);
			if (revokeDraftUrl && draft.previewUrl) URL.revokeObjectURL(draft.previewUrl);
			onSendToStudyNote({
				bookId: book.id,
				bookTitle: book.title,
				pageNumber: targetPage,
				topicId: targetTopic?.id,
				topicTitle: targetTopic?.title,
				existingNoteText: cleanNote || void 0,
				mediaEmbed: {
					mediaId: savedMeta.id,
					fileName: savedMeta.fileName,
					kind: savedMeta.kind,
					caption: cleanCaption,
					previewUrl
				}
			});
			return true;
		}
		return false;
	}, [
		activeDrawerNoteId,
		activeTopicId,
		book.id,
		book.title,
		book.topics,
		flashNotice,
		onOpenOrCreateDailyStudyNote,
		onOpenStudyNote,
		onSaveNoteMediaAsset,
		onSaveStudyNoteImmediate,
		onSendToStudyNote,
		saveSnipDraftToMediaAsset,
		studyNotes
	]);
	const resolveCropToSnipDraft = (0, import_react.useCallback)(async (crop) => {
		if (crop.pdfRect && pdfDoc) try {
			const rendered = await renderPdfPageRegionDataUrl(pdfDoc, crop.pageNumber, {
				pdfRect: crop.pdfRect,
				desiredScale: 2.5
			});
			return await imageUrlToWebpDraft(rendered.dataUrl, .85);
		} catch {}
		return imageUrlToWebpDraft(crop.imageUrl, .85);
	}, [pdfDoc]);
	const handleSendReflowCropToStudyNote = (0, import_react.useCallback)((crop) => {
		(async () => {
			try {
				const draft = await resolveCropToSnipDraft(crop);
				if (!await insertSnipDraftIntoFloatingStudyNote({
					draft,
					targetPage: crop.pageNumber,
					caption: crop.caption
				}) && draft.previewUrl) {
					URL.revokeObjectURL(draft.previewUrl);
					flashNotice("Study Note storage is unavailable for image crops.");
				}
			} catch {
				flashNotice("Could not capture figure crop. Please try again.");
			}
		})();
	}, [
		flashNotice,
		insertSnipDraftIntoFloatingStudyNote,
		resolveCropToSnipDraft
	]);
	const handleCreateOcclusionFromReflowCrop = (0, import_react.useCallback)((crop) => {
		(async () => {
			try {
				const draft = await resolveCropToSnipDraft(crop);
				openSnipDraftInOcclusionEditor(draft, crop.pageNumber, crop.caption);
			} catch {
				flashNotice("Could not open figure in Image Occlusion editor.");
			}
		})();
	}, [
		flashNotice,
		openSnipDraftInOcclusionEditor,
		resolveCropToSnipDraft
	]);
	const handleSaveCard = async (e) => {
		e.preventDefault();
		const hasMasks = Boolean(snipDraft && occlusionMasks.length > 0);
		if (cardFront.trim().length < 4 || !hasMasks && cardBack.trim().length < 4) {
			setCardError(hasMasks ? "Please add a short clinical prompt (at least 4 characters)." : "Please add both a clinical prompt and answer (at least 4 characters each).");
			return;
		}
		const effectivePage = snipDraft && snipTargetPage !== null ? snipTargetPage : pageNumber;
		const effectiveTopic = findTopicForPage(book.topics, effectivePage, activeTopicId);
		setCardSaving(true);
		try {
			let imageBlobId;
			if (snipDraft) {
				imageBlobId = `cimg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
				await saveCardImageBlob(imageBlobId, snipDraft.blob);
			}
			const drafts = buildOcclusionStudyCards({
				baseDraft: {
					bookId: book.id,
					bookTitle: book.title,
					topicId: effectiveTopic?.id ?? `${book.id}_p${effectivePage}`,
					topicTitle: effectiveTopic?.title ?? `Page ${effectivePage}`,
					pageNumber: effectivePage,
					front: cardFront.trim(),
					back: cardBack.trim(),
					imageBlobId
				},
				masks: snipDraft ? occlusionMasks : [],
				mode: occlusionCardMode
			});
			if (drafts.length > 1) onAddCards(drafts);
			else if (drafts.length === 1) onAddCard(drafts[0]);
			setShowCardModal(false);
			setCardFront("");
			setCardBack("");
			clearSnipDraft();
			flashNotice(drafts.length > 1 ? `Saved ${drafts.length} image-occlusion flashcards (WebP)` : hasMasks ? "Image occlusion card saved to your recall deck (WebP)" : "Clinical pearl saved to your spaced-review deck");
		} catch {
			setCardError("Could not save diagram image locally. Please try again.");
		} finally {
			setCardSaving(false);
		}
	};
	const handleSaveSnipToNote = async () => {
		const draft = snipDraft;
		if (!draft || !onSaveNoteMediaAsset) return;
		const effectivePage = snipTargetPage ?? pageNumber;
		setCardSaving(true);
		try {
			if (await insertSnipDraftIntoFloatingStudyNote({
				draft,
				targetPage: effectivePage,
				noteText: cardBack.trim() || void 0,
				revokeDraftUrl: false
			})) {
				setShowCardModal(false);
				setCardFront("");
				setCardBack("");
				clearSnipDraft();
			} else setCardError("Could not save snipped image to Study Notes. Please try again.");
		} catch {
			setCardError("Could not save snipped image to Study Notes. Please try again.");
		} finally {
			setCardSaving(false);
		}
	};
	const handleEmbedAndExportPdf = async () => {
		setSaveBusy(true);
		try {
			const { embedAnnotationsIntoPdf } = await __vitePreload(async () => {
				const { embedAnnotationsIntoPdf } = await import("./pdfAnnotationWriter-B2PlnvQm.js");
				return { embedAnnotationsIntoPdf };
			}, __vite__mapDeps([60,61,1,51,30]));
			if (isNativeAndroid() && Boolean(book.nativeSafUri) && book.nativeSafUri) {
				const { bytes: savedBytes, embeddedCount } = await embedAnnotationsIntoPdf(await readFullPdfBytesFromNativeSaf(book.nativeSafUri, book.fileSizeBytes), annotations);
				await writePdfBytesInPlaceToNativeSaf(book.nativeSafUri, savedBytes);
				onMarkAnnotationsSynced(book.id, savedBytes.byteLength);
				setShowSaveSheet(false);
				flashNotice(`Saved ${embeddedCount} ISO PDF annotation${embeddedCount === 1 ? "" : "s"} directly into ${book.fileName} on device storage`);
				return;
			}
			const blob = await getPdfBlob(book.id);
			if (!blob) throw new Error("Original PDF not found offline.");
			const { bytes: savedBytes, embeddedCount } = await embedAnnotationsIntoPdf(new Uint8Array(await blob.arrayBuffer()), annotations);
			const updatedBlob = new Blob([new Uint8Array(savedBytes)], { type: "application/pdf" });
			await savePdfBlob(book.id, updatedBlob);
			onMarkAnnotationsSynced(book.id, updatedBlob.size);
			const outFileName = book.fileName.toLowerCase().endsWith(".pdf") ? book.fileName : `${book.fileName}.pdf`;
			const pdfFile = new File([updatedBlob], outFileName, { type: "application/pdf" });
			const triggerBlobDownload = (dlBlob, dlName) => {
				const url = URL.createObjectURL(dlBlob);
				const a = document.createElement("a");
				a.href = url;
				a.download = dlName;
				a.rel = "noopener";
				a.style.display = "none";
				document.body.appendChild(a);
				a.click();
				document.body.removeChild(a);
				window.setTimeout(() => {
					URL.revokeObjectURL(url);
				}, 15e3);
			};
			if (typeof navigator !== "undefined" && typeof navigator.canShare === "function" && navigator.canShare({ files: [pdfFile] })) try {
				await navigator.share({
					files: [pdfFile],
					title: book.title,
					text: `${embeddedCount} PDF annotations embedded by Vade`
				});
			} catch {
				triggerBlobDownload(updatedBlob, outFileName);
			}
			else triggerBlobDownload(updatedBlob, outFileName);
			setShowSaveSheet(false);
			flashNotice(embeddedCount > 0 ? `Embedded ${embeddedCount} native PDF annotation${embeddedCount === 1 ? "" : "s"} into ${outFileName}` : `Exported annotated ${outFileName}`);
		} catch (err) {
			const msg = err instanceof Error ? err.message : "Memory limit reached — try XFDF export for 400+ MB files.";
			flashNotice(`Could not write PDF: ${msg}`);
			onJobError?.({
				id: `pdf-save-err-${Date.now()}`,
				title: "Could Not Save Annotated PDF",
				summary: `Vade could not embed annotations directly into "${book.fileName}".`,
				details: [msg, "Tip: Use Export .XFDF Sidecar for very large (400+ MB) PDF textbooks."],
				severity: "error"
			});
		} finally {
			setSaveBusy(false);
		}
	};
	const handleExportXfdf = async () => {
		const { exportAnnotationsAsXfdf } = await __vitePreload(async () => {
			const { exportAnnotationsAsXfdf } = await import("./pdfAnnotationWriter-B2PlnvQm.js");
			return { exportAnnotationsAsXfdf };
		}, __vite__mapDeps([60,61,1,51,30]));
		const xfdf = exportAnnotationsAsXfdf(book.fileName, annotations);
		const blob = new Blob([xfdf], { type: "application/vnd.adobe.xfdf" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `${book.fileName.replace(/\.pdf$/i, "")}.xfdf`;
		a.rel = "noopener";
		a.style.display = "none";
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
		window.setTimeout(() => {
			URL.revokeObjectURL(url);
		}, 15e3);
		setShowSaveSheet(false);
		flashNotice("Exported Xodo/Adobe .xfdf annotation sidecar");
	};
	const handleConfirmComplete = () => {
		if (!currentTopic) return;
		let totalCardsForTopic = topicCards.length;
		const front = quickPearlFront.trim();
		const back = quickPearlBack.trim();
		if ((front.length > 0 || back.length > 0) && (front.length < 4 || back.length < 4)) {
			setCompleteError("Fill in both prompt and takeaway (or leave both blank to mark complete directly).");
			return;
		}
		if (front.length >= 4 && back.length >= 4) {
			onAddCard({
				bookId: book.id,
				bookTitle: book.title,
				topicId: currentTopic.id,
				topicTitle: currentTopic.title,
				pageNumber,
				front,
				back
			});
			totalCardsForTopic += 1;
		}
		onCompleteTopic(book.id, currentTopic.id, selectedConfidence, totalCardsForTopic);
		setQuickPearlFront("");
		setQuickPearlBack("");
		setCompleteError("");
		setShowCompleteSheet(false);
		flashNotice(`Marked "${currentTopic.title}" complete (${selectedConfidence})`);
	};
	const handleQuickToggleTopicComplete = (0, import_react.useCallback)((topicToToggle) => {
		if (onToggleTopicComplete) {
			const nextStatus = onToggleTopicComplete(book.id, topicToToggle.id);
			if (nextStatus === "completed") flashNotice(`Marked "${topicToToggle.title}" complete`);
			else if (nextStatus === "unread") flashNotice(`Marked "${topicToToggle.title}" unread`);
			return;
		}
		if (topicToToggle.status !== "completed") {
			onCompleteTopic(book.id, topicToToggle.id, "solid", 0);
			flashNotice(`Marked "${topicToToggle.title}" complete`);
		}
	}, [
		book.id,
		onToggleTopicComplete,
		onCompleteTopic,
		flashNotice
	]);
	const handleScrollViewport = (e) => {
		const top = e.currentTarget.scrollTop;
		const prevTop = lastScrollTopRef.current;
		lastScrollTopRef.current = top;
		if (Date.now() < ignoreScrollHideUntilRef.current || hasPinnedOverlay) return;
		if (top - prevTop > 36 && top > 44 && chromeVisible) setChromeVisible(false);
	};
	const handleViewportTap = (e) => {
		if (tool !== "read" || loadError) return;
		if (Date.now() < suppressNextTapUntilRef.current) return;
		if (Date.now() - lastPinchEndAtRef.current < 320) return;
		if (Date.now() - lastSwipeFlipAtRef.current < 320) return;
		const target = e.target;
		if (target?.closest("button, a, input, textarea, [role=\"dialog\"], [role=\"menu\"], [data-selection-handle]")) {
			cancelPendingSingleTap();
			return;
		}
		const blockingModalOpen = showDocSearch || showBookmarksDrawer || showToc || showCardModal || showCompleteSheet || showSaveSheet || Boolean(activeAnnotNoteId) || reflowSelectionActive;
		const isOnSecondarySpread = Boolean(target?.closest("[data-testid=\"pdf-spread-secondary-page\"]"));
		const now = Date.now();
		const prevTap = lastTapRef.current;
		if (!isOnSecondarySpread && !blockingModalOpen && !showOverflowMenu && prevTap !== null && now - prevTap.time <= 250 && Math.hypot(e.clientX - prevTap.x, e.clientY - prevTap.y) <= 38) {
			cancelPendingSingleTap();
			cancelPendingLongPress();
			lastTapRef.current = null;
			if (selectionOverlayRef.current?.isActive()) clearTextSelection();
			if (!reflowMode && scrollMode === "horizontal" && pdfDoc) {
				const containerRect = scrollContainerRef.current?.getBoundingClientRect();
				const focalX = containerRect ? e.clientX - containerRect.left : void 0;
				const focalY = containerRect ? e.clientY - containerRect.top : void 0;
				const nextZoom = computeSmartDoubleTapZoom(zoomRef.current);
				applyZoomKeepingFocalPoint(nextZoom, focalX, focalY);
				const badge = pinchBadgeRef.current;
				if (badge) {
					badge.textContent = formatZoomPercent(nextZoom);
					badge.style.opacity = "1";
					if (smartZoomBadgeTimerRef.current !== null) window.clearTimeout(smartZoomBadgeTimerRef.current);
					smartZoomBadgeTimerRef.current = window.setTimeout(() => {
						smartZoomBadgeTimerRef.current = null;
						if (pinchBadgeRef.current) pinchBadgeRef.current.style.opacity = "0";
					}, 680);
				}
			}
			return;
		}
		if (activeAnnotNoteIdRef.current) {
			cancelPendingSingleTap();
			lastTapRef.current = {
				time: now,
				x: e.clientX,
				y: e.clientY
			};
			setActiveAnnotNoteId(null);
			setAutoEditAnnotNote(false);
			setReflowSelectedAnnot(null);
			return;
		}
		if (selectionOverlayRef.current?.isActive() || selectionDraftRef.current) {
			cancelPendingSingleTap();
			lastTapRef.current = {
				time: now,
				x: e.clientX,
				y: e.clientY
			};
			clearTextSelection();
			return;
		}
		const sel = window.getSelection();
		if (sel && !sel.isCollapsed && sel.toString().trim().length > 0) {
			cancelPendingSingleTap();
			lastTapRef.current = {
				time: now,
				x: e.clientX,
				y: e.clientY
			};
			return;
		}
		if (showOverflowMenu) {
			cancelPendingSingleTap();
			setShowOverflowMenu(false);
			return;
		}
		if (hasPinnedOverlay) return;
		if (wordPacer.enabled && !reflowMode && scrollMode !== "vertical" && !isOnSecondarySpread) {
			const pageRect = pageContainerRef.current?.getBoundingClientRect();
			const vp = pageViewportRef.current;
			if (pageRect && vp && e.clientX >= pageRect.left && e.clientX <= pageRect.right && e.clientY >= pageRect.top && e.clientY <= pageRect.bottom) {
				const pdfX = (e.clientX - pageRect.left) / vp.scale;
				const pdfY = vp.pdfHeight - (e.clientY - pageRect.top) / vp.scale;
				const hit = hitTestWordAtPdfPoint(getPageSpatialIndex().words, pdfX, pdfY, { maxDistancePt: 22 });
				if (hit) {
					cancelPendingSingleTap();
					lastTapRef.current = {
						time: now,
						x: e.clientX,
						y: e.clientY
					};
					handlePacerSelectWord(primaryDisplayPage, hit.index);
					return;
				}
			}
		}
		lastTapRef.current = {
			time: now,
			x: e.clientX,
			y: e.clientY
		};
		const rect = e.currentTarget.getBoundingClientRect();
		const xFraction = rect.width > 0 ? (e.clientX - rect.left) / rect.width : .5;
		const yFraction = rect.height > 0 ? (e.clientY - rect.top) / rect.height : .5;
		const tapAction = evaluateReaderTapZone({
			xFraction,
			yFraction,
			isEinkTapZonesEnabled: Boolean(isEinkReader && einkTapZones),
			mode: reflowMode ? "reflow" : scrollMode === "vertical" ? "vertical" : "horizontal"
		});
		if (tapAction === "next") {
			cancelPendingSingleTap();
			if (pageNumber < totalPages) handleStepPage(1);
			return;
		}
		if (tapAction === "prev") {
			cancelPendingSingleTap();
			if (pageNumber > 1) handleStepPage(-1);
			return;
		}
		if (tapAction !== "center" || e.detail > 1 || immersiveModeRef.current) return;
		cancelPendingSingleTap();
		pendingTapTimerRef.current = window.setTimeout(() => {
			pendingTapTimerRef.current = null;
			setChromeVisible((visible) => {
				const next = !visible;
				if (next) setChromeActivityNonce((n) => n + 1);
				return next;
			});
		}, 250);
	};
	const resolvedOpenTabs = (0, import_react.useMemo)(() => openTabs && openTabs.length > 0 ? openTabs : [{
		bookId: book.id,
		title: book.title,
		pageNumber
	}], [
		openTabs,
		book.id,
		book.title,
		pageNumber
	]);
	const resolvedAllBooks = (0, import_react.useMemo)(() => allBooks && allBooks.length > 0 ? allBooks : [book], [allBooks, book]);
	const hasVolumeTabStrip = Boolean(onSwitchTab) && (resolvedOpenTabs.length > 1 || resolvedAllBooks.length > 1);
	const fallbackTopBarHeight = 54 + (hasVolumeTabStrip ? 40 : 0) + (showDocSearch ? 54 : 0) + (tool !== "read" ? 46 : 0);
	const resolvedTopBarHeight = measuredTopBarHeight ?? fallbackTopBarHeight;
	const handleTopBarHeightChange = (0, import_react.useCallback)((heightPx) => {
		setMeasuredTopBarHeight((prev) => prev === heightPx ? prev : heightPx);
	}, []);
	const handleVisiblePageChange = (0, import_react.useCallback)((pg) => {
		setPageNumber(pg);
	}, []);
	const handleOpenPageInLayout = (0, import_react.useCallback)((pg) => {
		setPageNumber(pg);
		setReflowMode(false);
		flashNotice(`Opened p. ${pg} in Page View`);
	}, [flashNotice]);
	const handleCreateAnnotationFromReflow = (0, import_react.useCallback)(({ pageNumber: pg, kind, color, selectedText, rects, noteText, openNoteEditor, segments }) => {
		const cleanedNote = noteText?.trim() || void 0;
		const now = Date.now();
		if (segments && segments.length > 1) {
			const pairedAnns = segments.map((seg, idx) => ({
				id: `ann_${now}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
				bookId: book.id,
				pageNumber: seg.pageNumber,
				kind,
				color,
				rects: seg.rects,
				selectedText: seg.selectedText,
				noteText: idx === 0 ? cleanedNote : void 0,
				createdAt: now + idx,
				source: "vade",
				syncedToPdf: false
			}));
			for (const ann of pairedAnns) onAddAnnotation(ann);
			setAnnotHistory((prev) => pushAnnotationAction(prev, {
				type: "add-batch",
				anns: pairedAnns
			}));
			const firstPage = pairedAnns[0].pageNumber;
			const lastPage = pairedAnns[pairedAnns.length - 1].pageNumber;
			if (openNoteEditor) {
				setReflowSelectedAnnot(pairedAnns[0]);
				setAutoEditAnnotNote(true);
				setActiveAnnotNoteId(pairedAnns[0].id);
			} else flashNotice(cleanedNote ? `Saved note across pp. ${firstPage}–${lastPage}` : kind === "underline" ? `Underlined passage across pp. ${firstPage}–${lastPage}` : `Highlighted passage across pp. ${firstPage}–${lastPage}`, { canUndo: true });
			return;
		}
		const newAnn = {
			id: `ann_${now}_${Math.random().toString(36).slice(2, 6)}`,
			bookId: book.id,
			pageNumber: pg,
			kind,
			color,
			rects,
			selectedText,
			noteText: cleanedNote,
			createdAt: now,
			source: "vade",
			syncedToPdf: false
		};
		onAddAnnotation(newAnn);
		setAnnotHistory((prev) => pushAnnotationAction(prev, {
			type: "add",
			ann: newAnn
		}));
		if (openNoteEditor) {
			setReflowSelectedAnnot(newAnn);
			setAutoEditAnnotNote(true);
			setActiveAnnotNoteId(newAnn.id);
		} else flashNotice(cleanedNote ? `Saved clinical note on p. ${pg}` : kind === "underline" ? `Underlined passage on p. ${pg}` : `Highlighted passage on p. ${pg}`, { canUndo: true });
	}, [
		book.id,
		onAddAnnotation,
		flashNotice
	]);
	const handleSelectReflowAnnotation = (0, import_react.useCallback)((ann, opts) => {
		setReflowSelectedAnnot(ann);
		setAutoEditAnnotNote(Boolean(opts?.autoEditNote));
		setActiveAnnotNoteId(ann.id);
	}, []);
	const handleCreateCardFromText = (0, import_react.useCallback)((pg, text) => {
		openCardModalFromHighlight(text, pg);
	}, [openCardModalFromHighlight]);
	const handleSendToStudyNoteFromReflow = (0, import_react.useCallback)((targetPage, selectedText, rects, draftNote) => {
		if (!onSendToStudyNote) return;
		const targetTopic = findTopicForPage(book.topics, targetPage, activeTopicId) ?? currentTopic ?? void 0;
		const capturedRects = normalizeHighlightRects(rects);
		stopSelectionSpeech();
		onSendToStudyNote({
			bookId: book.id,
			bookTitle: book.title,
			pageNumber: targetPage,
			topicId: targetTopic?.id,
			topicTitle: targetTopic?.title,
			excerpt: selectedText || void 0,
			initialPersonalComment: draftNote?.trim() || void 0,
			initialHighlightColor: highlightColor,
			canSavePdfHighlight: capturedRects.length > 0,
			onAlsoSavePdfHighlight: capturedRects.length > 0 ? (chosenColor, noteText) => {
				const cleanedNote = noteText?.trim() || void 0;
				const newAnn = {
					id: `ann_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
					bookId: book.id,
					pageNumber: targetPage,
					kind: "highlight",
					color: chosenColor,
					rects: capturedRects,
					selectedText,
					noteText: cleanedNote,
					createdAt: Date.now(),
					syncedToPdf: false,
					source: "vade"
				};
				onAddAnnotation(newAnn);
				setAnnotHistory((prev) => pushAnnotationAction(prev, {
					type: "add",
					ann: newAnn
				}));
			} : void 0
		});
	}, [
		onSendToStudyNote,
		book.id,
		book.title,
		book.topics,
		activeTopicId,
		currentTopic,
		highlightColor,
		stopSelectionSpeech,
		onAddAnnotation
	]);
	const handleCopyPassageNotice = (0, import_react.useCallback)(() => {
		flashNotice("Copied selected passage");
	}, [flashNotice]);
	const handlePinchZoomCommit = (0, import_react.useCallback)((nextZoom) => {
		const clamped = clampPdfZoom(nextZoom);
		zoomRef.current = clamped;
		setZoom(clamped);
	}, []);
	const handleToggleSelectAnnotationById = (0, import_react.useCallback)((id) => {
		setActiveAnnotNoteId((prev) => prev === id ? null : id);
	}, []);
	const handleFocusSpreadPage = (0, import_react.useCallback)((pg) => {
		setTwoPageSpread(false);
		setPageNumber(pg);
		flashNotice(`Focused single-page view on p. ${pg}`);
	}, [flashNotice]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-chrome-visible": effectiveChromeVisible ? "true" : "false",
		"data-immersive-mode": immersiveMode ? "true" : "false",
		"data-eink-mode": isEinkReader ? "true" : "false",
		"data-eink-dark": isEinkDark ? "true" : "false",
		"data-reflow-mode": reflowMode ? "true" : "false",
		"data-scroll-mode": scrollMode,
		"data-eink-tap-zones": isEinkReader && einkTapZones ? "true" : "false",
		"data-auto-crop": autoCropMargins ? "true" : "false",
		"data-column-snap": columnSnap,
		"data-spread-mode": spreadPair.isSpreadActive && spreadPair.rightPage !== null ? "two-page" : "single",
		className: "fixed inset-0 z-40 overflow-hidden touch-manipulation bg-[#F2F4F7] dark:bg-[#090C0F] eink:bg-white eink-dark:bg-black lg:flex",
		children: [
			einkRefreshing && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				"aria-hidden": "true",
				"data-testid": "eink-refresh-flash",
				className: `fixed inset-0 z-[100] pointer-events-none ${isEinkDark ? "bg-white" : "bg-black"}`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderTocPanel, {
				open: showToc,
				book,
				currentTopic,
				bookProgress,
				onClose: () => setShowToc(false),
				onSelectTopic: (t) => setPageNumber(t.startPage),
				onToggleTopicComplete: handleQuickToggleTopicComplete,
				onMarkTopicUnread: onMarkTopicUnread ? (t) => {
					onMarkTopicUnread(book.id, t.id);
					flashNotice(`Marked "${t.title}" unread`);
				} : void 0,
				onExcludeTopic,
				onEditToc: () => setShowTocEditor(true),
				onNotice: flashNotice
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative flex-1 min-w-0 h-full overflow-hidden",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderTopBar, {
						visible: effectiveChromeVisible,
						activeBookId: book.id,
						bookTitle: book.title,
						currentTopic: currentTopic ?? null,
						spreadPair,
						totalPages,
						autoCropMargins,
						columnSnap,
						reflowMode,
						showDocSearch,
						showToc,
						unsavedAnnotCount: unsavedVadeAnnots.length,
						openTabs: resolvedOpenTabs,
						allBooks: resolvedAllBooks,
						onSwitchTab: onSwitchTab ? handleSwitchVolumeTab : void 0,
						onAddTab: onAddTab ? handleAddVolumeTab : void 0,
						onCloseTab,
						docSearchInputRef,
						docSearchQuery,
						docSearchScanning,
						docSearchMatchCount: docSearchMatches.length,
						docSearchIdx,
						docSearchMatches,
						docSearchTopics: book.topics,
						onChangeDocSearchQuery: setDocSearchQuery,
						onStepDocSearchMatch: handleStepDocSearchMatch,
						onSelectDocSearchMatch: handleSelectDocSearchMatch,
						onCloseDocSearch: () => setShowDocSearch(false),
						tool,
						highlightColor,
						straightLineHighlight,
						penSubTool,
						penStrokeWidth,
						palmRejection,
						canUndoAnnot: annotHistory.undo.length > 0,
						canRedoAnnot: annotHistory.redo.length > 0,
						onBack: handleExitReader,
						onToggleDocSearch: () => {
							setShowOverflowMenu(false);
							setShowDocSearch((open) => {
								const next = !open;
								if (next) window.setTimeout(() => docSearchInputRef.current?.focus(), 40);
								return next;
							});
						},
						onToggleToc: () => {
							setShowOverflowMenu(false);
							setShowToc((open) => !open);
						},
						onOpenSaveSheet: () => {
							setShowOverflowMenu(false);
							setShowSaveSheet(true);
						},
						onSelectColor: (col) => {
							setHighlightColor(col);
							if (tool === "pen" && penSubTool === "erase") setPenSubTool("draw");
						},
						onToggleStraightLineHighlight: () => {
							setStraightLineHighlight((v) => {
								const next = !v;
								flashNotice(next ? "Straight-Line Highlighter ON — drags lock horizontal" : "Straight-Line Highlighter OFF — free box mode");
								return next;
							});
						},
						onSelectPenSubTool: setPenSubTool,
						onSelectPenStrokeWidth: setPenStrokeWidth,
						onUndoAnnot: handleUndoAnnotation,
						onRedoAnnot: handleRedoAnnotation,
						onTogglePalmRejection: () => {
							setPalmRejection((v) => {
								const next = !v;
								flashNotice(next ? "Palm Rejection ON — Stylus draws, finger scrolls" : "Palm Rejection OFF — Touch & stylus can draw");
								return next;
							});
						},
						onFinishTool: () => setTool("read"),
						onMeasuredHeightChange: handleTopBarHeightChange
					}),
					immersiveMode && !effectiveChromeVisible && !showDocSearch && !showToc && !showBookmarksDrawer && !showCardModal && !showCompleteSheet && !showSaveSheet && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-testid": "exit-immersive-btn",
						"aria-label": "Exit immersive mode and show reader bars",
						onClick: (e) => {
							e.stopPropagation();
							setImmersiveMode(false);
							setChromeVisible(true);
							setChromeActivityNonce((n) => n + 1);
						},
						className: `fixed top-[calc(10px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))] ${readerHandedness === "left" ? "left-3" : "right-3"} z-30 relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded-lg bg-white/85 dark:bg-[#14191F]/85 eink:bg-white eink-dark:bg-black text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white border border-[var(--vade-border)]/85 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white shadow-sm backdrop-blur-md opacity-80 hover:opacity-100 text-[11px] font-medium transition-opacity duration-150 vade-popover-in`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minimize2, {
							className: "w-3.5 h-3.5 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Bars" })]
					}),
					(crossBookReturnEntry || returnToNotebookLabel && onReturnToNotebook || jumpHistory.length > 0) && !showDocSearch && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						style: effectiveChromeVisible ? { top: measuredTopBarHeight !== null ? `${measuredTopBarHeight + 6}px` : `calc(${fallbackTopBarHeight + 6}px + max(0px, env(safe-area-inset-top, 0px), var(--safe-area-inset-top, 0px)))` } : void 0,
						className: `fixed left-3 z-30 flex flex-wrap items-center gap-1.5 max-w-[calc(100vw-24px)] transition-[transform,opacity] duration-200 ease-out ${effectiveChromeVisible ? "" : "top-[calc(12px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]"}`,
						children: [
							returnToNotebookLabel && onReturnToNotebook && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": "return-to-notebook-btn",
								onClick: (e) => {
									e.stopPropagation();
									onReturnToNotebook();
								},
								"aria-label": `Return to ${returnToNotebookLabel}`,
								className: "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[36px] max-w-[260px] px-3.5 py-1.5 rounded-lg bg-[var(--vade-accent)] eink:bg-black eink-dark:bg-white text-xs font-semibold text-[var(--vade-on-accent)] eink:text-white eink-dark:text-black shadow-md hover:opacity-95 whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "truncate",
									children: ["Return: ", returnToNotebookLabel]
								})]
							}),
							crossBookReturnEntry && onReturnToOriginBook && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": "cross-book-return-btn",
								onClick: (e) => {
									e.stopPropagation();
									onReturnToOriginBook();
								},
								"aria-label": `Return to ${crossBookReturnEntry.bookTitle}, page ${crossBookReturnEntry.pageNumber}`,
								className: "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[36px] max-w-[280px] px-3.5 py-1.5 rounded-lg bg-[var(--vade-accent)] eink:bg-black eink-dark:bg-white text-xs font-semibold text-[var(--vade-on-accent)] eink:text-white eink-dark:text-black shadow-md hover:opacity-95 whitespace-nowrap",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "truncate",
										children: ["Return: ", crossBookReturnEntry.bookTitle]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-mono-num shrink-0 opacity-85",
										children: ["· p. ", crossBookReturnEntry.pageNumber]
									})
								]
							}),
							jumpHistory.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": "pdf-jump-back-btn",
								onClick: (e) => {
									e.stopPropagation();
									handleJumpBack();
								},
								"aria-label": `Return to page ${jumpHistory[jumpHistory.length - 1].pageNumber}`,
								className: "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-lg bg-[var(--vade-surface-bar)] eink:bg-white eink-dark:bg-black text-xs font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white border border-[var(--vade-accent-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white shadow-md backdrop-blur-md hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Undo2, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono-num",
									children: [
										"Back to p. ",
										jumpHistory[jumpHistory.length - 1].pageNumber,
										jumpHistory.length > 1 ? ` (${jumpHistory.length})` : ""
									]
								})]
							})
						]
					}),
					statusNotice && !showOverflowMenu && !selectionDraft && !activeAnnotNoteId && !reflowSelectionActive && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						role: "status",
						className: `fixed left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-24px)] transition-[transform,opacity] duration-200 ease-out ${wordPacer.enabled ? pacerHasScannedNoWords ? effectiveChromeVisible ? "bottom-[calc(184px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]" : "bottom-[calc(130px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]" : effectiveChromeVisible ? "bottom-[calc(136px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]" : "bottom-[calc(82px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]" : bionicHasScannedNoWords ? effectiveChromeVisible ? "bottom-[calc(118px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]" : "bottom-[calc(64px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]" : effectiveChromeVisible ? "bottom-[calc(68px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]" : "bottom-[calc(16px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]"}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "inline-flex items-center gap-2.5 px-4 py-2 rounded-xl text-center text-xs font-medium bg-[var(--vade-accent)]/95 eink:bg-black eink-dark:bg-white text-[var(--vade-on-accent)] eink:text-white eink-dark:text-black eink:border eink:border-black eink-dark:border eink-dark:border-white shadow-lg backdrop-blur-md vade-popover-in",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: statusNotice.text }),
								statusNotice.canUndo && annotHistory.undo.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"data-testid": "notice-undo-btn",
									onClick: (e) => {
										e.stopPropagation();
										handleUndoAnnotation();
									},
									className: "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] px-3 py-1 rounded-lg bg-white/18 hover:bg-white/28 eink:bg-white eink:text-black eink-dark:bg-black eink-dark:text-white font-semibold text-[11px] shrink-0 transition-colors",
									children: "Undo"
								}),
								statusNotice.actionLabel && statusNotice.onAction && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"data-testid": "notice-action-btn",
									onClick: (e) => {
										e.stopPropagation();
										statusNotice.onAction?.();
									},
									className: "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] px-3 py-1 rounded-lg bg-white/18 hover:bg-white/28 eink:bg-white eink:text-black eink-dark:bg-black eink-dark:text-white font-semibold text-[11px] shrink-0 transition-colors whitespace-nowrap",
									children: statusNotice.actionLabel
								})
							]
						})
					}, statusNotice.id),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						ref: readerStageRef,
						className: "relative h-full w-full flex flex-col min-h-0",
						children: [
							!loadError && reflowMode && pdfDoc ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								style: effectiveChromeVisible && measuredTopBarHeight !== null ? { paddingTop: `${measuredTopBarHeight}px` } : void 0,
								className: `flex-1 flex flex-col min-h-0 ${effectiveChromeVisible ? "pb-[calc(58px+max(0.25rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]" : "pb-[max(2px,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px))]"} ${!effectiveChromeVisible ? "pt-[max(2px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px))]" : measuredTopBarHeight !== null ? "" : showDocSearch && tool !== "read" ? hasVolumeTabStrip ? "pt-[calc(188px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]" : "pt-[calc(148px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]" : showDocSearch ? hasVolumeTabStrip ? "pt-[calc(144px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]" : "pt-[calc(104px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]" : tool !== "read" ? hasVolumeTabStrip ? "pt-[calc(138px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]" : "pt-[calc(98px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]" : hasVolumeTabStrip ? "pt-[calc(92px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]" : "pt-[calc(52px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]"}`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
									fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex-1 flex items-center justify-center p-8 text-xs text-slate-500 dark:text-slate-400",
										children: "Loading reflow view…"
									}),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderReflowView, {
										pdfDoc,
										bookId: book.id,
										bookTitle: book.title,
										totalPages,
										currentPage: pageNumber,
										paperMode,
										topics: book.topics,
										annotations,
										tool,
										highlightColor,
										bionicReading,
										wordPacer: effectiveSurfaceWordPacer,
										wordHighlightStyle: effectiveSpeechPrefs.wordHighlightStyle,
										sentenceTrack: effectiveSpeechPrefs.sentenceTrack,
										spotlightActive: Boolean(effectiveSurfaceWordPacer.enabled && effectiveSpeechPrefs.spotlightMode && (effectiveSpeechPrefs.dockMode === "pacer" ? pacerIsPlaying : speechStatus === "playing" || speechStatus === "paused" || speechStatus === "loading")),
										pacerActivePage,
										pacerCursorStore,
										chromeVisible: effectiveChromeVisible,
										searchQuery: showDocSearch ? docSearchQuery : void 0,
										activeSearchMatch: showDocSearch ? activeDocSearchMatch : null,
										onSelectHighlightColor: setHighlightColor,
										onVisiblePageChange: handleVisiblePageChange,
										onToggleChrome: handleToggleChrome,
										onSelectionActiveChange: setReflowSelectionActive,
										onTypographyChange: setReflowTypography,
										onPacerPageWordsChange: handlePacerPageWordsChange,
										onPacerSelectWord: handlePacerSelectWord,
										onOpenPageInLayout: handleOpenPageInLayout,
										onCreateAnnotationFromReflow: handleCreateAnnotationFromReflow,
										onSelectAnnotation: handleSelectReflowAnnotation,
										onCreateCardFromText: handleCreateCardFromText,
										onSendToStudyNote: onSendToStudyNote ? handleSendToStudyNoteFromReflow : void 0,
										onCompareAcrossBooks: openCrossLookup,
										onListenSelection: handleListenSelection,
										isSpeakingSelection,
										onCopyPassage: handleCopyPassageNotice,
										onSendCropToStudyNote: onSaveNoteMediaAsset ? handleSendReflowCropToStudyNote : void 0,
										onCreateOcclusionFromCrop: handleCreateOcclusionFromReflowCrop
									})
								})
							}) : !loadError && scrollMode === "vertical" && pdfDoc ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								style: effectiveChromeVisible && measuredTopBarHeight !== null ? { paddingTop: `${measuredTopBarHeight}px` } : void 0,
								className: `flex-1 flex flex-col min-h-0 ${effectiveChromeVisible ? "pb-[calc(56px+max(0.25rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]" : "pb-[max(0px,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px))]"} ${!effectiveChromeVisible ? "pt-[max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px))]" : measuredTopBarHeight !== null ? "" : showDocSearch && tool !== "read" ? hasVolumeTabStrip ? "pt-[calc(188px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]" : "pt-[calc(148px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]" : showDocSearch ? hasVolumeTabStrip ? "pt-[calc(142px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]" : "pt-[calc(108px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]" : hasVolumeTabStrip ? tool !== "read" ? "pt-[calc(132px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]" : "pt-[calc(92px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]" : tool !== "read" ? "pt-[calc(96px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]" : "pt-[calc(54px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]"}`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
									fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex-1 flex items-center justify-center p-8 text-xs text-slate-500 dark:text-slate-400",
										children: "Loading continuous view…"
									}),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderVerticalScrollView, {
										pdfDoc,
										bookId: book.id,
										bookTitle: book.title,
										nativeSafUri: book.nativeSafUri,
										totalPages,
										currentPage: pageNumber,
										initialScrollTop,
										targetWidth: Math.max(260, Math.min(containerWidth - 12, 1020)),
										zoom,
										paperMode,
										topics: book.topics,
										annotations,
										searchMatchesByPage,
										activeSearchMatchId: activeDocSearchMatch?.id ?? null,
										highlightColor,
										penStrokeWidth,
										tool,
										activeSelectionPage: selectionDraft?.pageNumber ?? null,
										selectionClearNonce,
										bionicReading,
										pacerEnabled: wordPacer.enabled,
										pacerChunkSize: effectiveWordPacerChunkSize,
										wordHighlightStyle: effectiveSpeechPrefs.wordHighlightStyle,
										sentenceTrack: effectiveSpeechPrefs.sentenceTrack,
										pacerActivePage,
										pacerCursorStore,
										topChromeOffsetPx: effectiveChromeVisible ? measuredTopBarHeight : 0,
										onVisiblePageChange: handleVisiblePageChange,
										onScrollTopChange: handleVerticalScrollTopChange,
										onScrollChromeIntent: handleVerticalScrollChromeIntent,
										onPinchZoomCommit: handlePinchZoomCommit,
										onSelectAnnotation: handleToggleSelectAnnotationById,
										onActivatePdfLink: handleActivatePdfLink,
										onToggleChrome: handleToggleChrome,
										onPacerPageWordsChange: handlePacerPageWordsChange,
										onPacerSelectWord: handlePacerSelectWord,
										onSelectionCommit: handleExternalPageSelectionCommit,
										onSwipeAnnotationCommit: handleSwipeAnnotationCommit,
										onSnipCommit: handleSnipCommitted,
										onSelectionDraggingChange: handleSelectionDraggingChange
									})
								})
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								ref: scrollContainerRef,
								onScroll: handleScrollViewport,
								onClick: handleViewportTap,
								style: {
									overflowAnchor: "none",
									...effectiveChromeVisible && measuredTopBarHeight !== null ? { paddingTop: `${measuredTopBarHeight + 4}px` } : {}
								},
								className: `h-full w-full overflow-auto px-1.5 sm:px-3 ${effectiveChromeVisible ? "pb-[calc(64px+max(0.25rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]" : "pb-[max(0px,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px))]"} ${!effectiveChromeVisible ? "pt-[max(2px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px))]" : measuredTopBarHeight !== null ? "" : showDocSearch && tool !== "read" ? hasVolumeTabStrip ? "pt-[calc(192px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]" : "pt-[calc(152px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]" : showDocSearch ? hasVolumeTabStrip ? "pt-[calc(146px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]" : "pt-[calc(112px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]" : hasVolumeTabStrip ? tool !== "read" ? "pt-[calc(136px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]" : "pt-[calc(94px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]" : tool !== "read" ? "pt-[calc(100px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]" : "pt-[calc(60px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]"}`,
								children: loadError ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									"data-testid": "reader-missing-pdf-card",
									className: "mx-auto my-12 max-w-md rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white p-6 text-center space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-medium text-rose-700 dark:text-rose-400 eink:text-black eink-dark:text-white break-words",
											children: loadError
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-white/80",
											children: "If this textbook was moved or restored from a backup onto a new device, relink the local PDF file to restore reading with all your highlights intact."
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "pt-1 flex flex-wrap items-center justify-center gap-2",
											children: [onRelinkPdf && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												"data-testid": "reader-relink-pdf-btn",
												onClick: () => onRelinkPdf(book.id),
												className: "vade-btn-primary text-xs",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilePlus2, {
													className: "w-4 h-4",
													"aria-hidden": "true"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Relink Local PDF" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: handleExitReader,
												className: "vade-btn-secondary text-xs font-semibold",
												children: "Return to Library"
											})]
										})
									]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [(() => {
									const spreadOpeningPage = spreadPair.isSpreadActive && spreadPair.rightPage !== null && topicBreaks.topicByStartPage.has(spreadPair.rightPage) ? spreadPair.rightPage : topicBreaks.topicByStartPage.has(primaryDisplayPage) ? primaryDisplayPage : null;
									const spreadOpeningTopic = spreadOpeningPage !== null ? topicBreaks.topicByStartPage.get(spreadOpeningPage) : void 0;
									if (!spreadOpeningTopic || spreadOpeningPage === null) return null;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderTopicDivider, {
										topic: spreadOpeningTopic,
										paperMode,
										variant: "margin",
										pageNumber: spreadOpeningPage
									});
								})(), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									ref: pageFlipContainerRef,
									className: spreadPair.isSpreadActive && spreadPair.rightPage !== null ? "mx-auto flex items-start justify-center gap-3 w-fit" : "w-fit mx-auto",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										ref: pageContainerRef,
										"data-testid": "pdf-page-surface",
										"data-auto-crop": autoCropMargins ? "on" : "off",
										"data-column-snap": columnSnap,
										"data-prerender-cache-hit": lastRenderCacheHit ? "true" : "false",
										"data-prerender-cached-pages": cachedPagesList.join(","),
										"data-native-custom-selection": nativeAndroid ? "true" : "false",
										onMouseUp: nativeAndroid ? void 0 : handleTextSelectionCheck,
										onTouchEnd: nativeAndroid ? void 0 : handleTextSelectionCheck,
										onContextMenu: (e) => {
											if (nativeAndroid || selectionOverlayRef.current?.isActive()) e.preventDefault();
										},
										onPointerDown: handlePageSurfacePointerDown,
										onPointerMove: handlePageSurfacePointerMove,
										onPointerUp: handlePageSurfacePointerUp,
										onPointerCancel: handlePageSurfacePointerUp,
										className: `relative isolate ${spreadPair.isSpreadActive && spreadPair.rightPage !== null ? "shrink-0" : "mx-auto"} rounded-sm ${nativeAndroid ? "select-none" : "select-text"} ${isSelectionDragging || isActiveAnnotationStroke ? "touch-none" : ""} ${isEinkDark ? "box-content bg-black border border-white" : isEinkLight ? "box-content bg-white border border-black" : nightPaper ? "bg-[#1C1F22] shadow-md" : "bg-white shadow-md"}`,
										style: displayPageViewport ? {
											width: `${displayPageViewport.width}px`,
											height: `${displayPageViewport.height}px`
										} : {
											minHeight: "72dvh",
											width: "min(92vw, 680px)"
										},
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
												ref: canvasRef,
												className: `block w-full h-full ${isEinkDark ? "vade-pdf-eink-dark-paper" : isEinkLight ? "vade-pdf-eink-paper" : nightPaper ? "vade-pdf-night-paper" : ""}`
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												ref: textLayerRef,
												className: `vade-pdf-text-layer ${nativeAndroid ? "vade-pdf-text-layer--native-custom" : ""} ${tool !== "read" ? "pointer-events-none" : ""}`
											}),
											displayPageViewport && bionicReading.enabled && primaryPageWords.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderPdfBionicOverlay, {
												pageViewport: displayPageViewport,
												pdfCanvasRef: canvasRef,
												words: primaryPageWords,
												bionicConfig: bionicReading,
												paperMode,
												bitmapRevision: bitmapVersion,
												pacerEnabled: wordPacer.enabled,
												pacerCursorStore,
												pageNumber: primaryDisplayPage,
												pacerChunkSize: effectiveWordPacerChunkSize
											}),
											headingMarkerFrac !== null && !markerDismissed && displayPageViewport && (() => {
												const isLinkLanding = activeLinkLanding !== null && activeLinkLanding.pageNumber === pageNumber;
												const isTargetedPassage = isLinkLanding || pageNumber === initialPage && typeof targetYFraction === "number";
												const cueLabel = isLinkLanding ? activeLinkLanding.label : isTargetedPassage && targetPassageLabel ? targetPassageLabel : "Section start";
												return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													"data-testid": "pdf-passage-marker",
													className: "pointer-events-none absolute left-0 right-0 z-10 border-t border-dashed border-[var(--vade-accent-border)] eink:border-black eink-dark:border-white",
													style: { top: `${headingMarkerFrac * displayPageViewport.height}px` },
													children: [
														isTargetedPassage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															"aria-hidden": "true",
															className: "w-full h-20 bg-[var(--vade-accent-soft)] eink:bg-transparent eink-dark:bg-transparent"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															"aria-hidden": "true",
															className: "absolute left-0 top-0.5 w-[3px] h-6 rounded-r-full bg-[var(--vade-accent)] eink:bg-black eink-dark:bg-white"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
															type: "button",
															onClick: () => setMarkerDismissed(true),
															"aria-label": `Dismiss ${cueLabel} indicator`,
															className: "pointer-events-auto absolute right-1.5 bottom-full mb-1 inline-flex items-center gap-1 px-3 py-1 rounded bg-white/95 dark:bg-[#0E1318]/95 eink:bg-white eink-dark:bg-black border border-[var(--vade-accent-border)] eink:border-black eink-dark:border-white text-[10px] font-medium tracking-wide text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white shadow-xs whitespace-nowrap",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: cueLabel }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
																className: "w-2.5 h-2.5 opacity-75",
																"aria-hidden": "true"
															})]
														})
													]
												});
											})(),
											displayPageViewport && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderAnnotationLayer, {
												pageViewport: displayPageViewport,
												annotations: visiblePageAnnots,
												searchMatches: pageDocSearchMatches,
												activeSearchMatchId: activeDocSearchMatch?.id ?? null,
												pageLinks,
												liveInkStroke,
												highlightColor,
												penStrokeWidth,
												tool,
												isEinkReader,
												isDarkEink: isEinkDark,
												nightPaper,
												onSelectAnnotation: handleToggleSelectAnnotationById,
												onActivatePdfLink: handleActivatePdfLink
											}),
											displayPageViewport && wordPacer.enabled && primaryPageWords.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderPdfWordGlowOverlay, {
												pageViewport: displayPageViewport,
												words: primaryPageWords,
												pacerCursorStore,
												pageNumber: primaryDisplayPage,
												enabled: wordPacer.enabled,
												chunkSize: effectiveWordPacerChunkSize,
												highlightStyle: effectiveSpeechPrefs.wordHighlightStyle,
												sentenceTrack: effectiveSpeechPrefs.sentenceTrack,
												paperMode
											}),
											displayPageViewport && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderSelectionOverlay, {
												ref: selectionOverlayRef,
												pageViewport: displayPageViewport,
												pageContainerRef,
												pdfCanvasRef: canvasRef,
												getSpatialIndex: getPageSpatialIndex,
												highlightColor,
												isEinkReader,
												isDarkEink: isEinkDark,
												nightPaper,
												onSelectionCommit: (draft) => setSelectionDraft(draft ? {
													...draft,
													pageNumber: primaryDisplayPage
												} : null),
												onSwipeAnnotationCommit: handleSwipeAnnotationCommit,
												onDraggingChange: handleSelectionDraggingChange
											}),
											tool !== "read" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												ref: dragOverlayRef,
												"data-testid": "pdf-drag-overlay",
												onPointerDown: handleOverlayPointerDown,
												onPointerMove: handleOverlayPointerMove,
												onPointerUp: handleOverlayPointerUp,
												onPointerCancel: handleOverlayPointerUp,
												className: `absolute inset-0 z-20 cursor-crosshair ${palmRejection && !isActiveAnnotationStroke ? "touch-pan-x touch-pan-y" : "touch-none"}`,
												children: dragBox && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: `absolute border-2 ${tool === "snip" ? isEinkDark ? "border-white bg-white/15" : isEinkLight ? "border-black bg-black/10" : "border-[var(--vade-accent)] bg-[var(--vade-accent-soft)]" : tool === "underline" ? isEinkDark ? "border-b-2 border-t-0 border-x-0 border-white bg-transparent" : isEinkLight ? "border-b-2 border-t-0 border-x-0 border-black bg-transparent" : "border-b-2 border-t-0 border-x-0 border-[#0F766E] bg-transparent" : isEinkDark ? "border-white bg-white/20" : isEinkLight ? "border-black bg-black/15" : "border-amber-600 bg-amber-400/20"}`,
													style: {
														left: `${Math.min(dragBox.x1, dragBox.x2)}px`,
														top: `${Math.min(dragBox.y1, dragBox.y2)}px`,
														width: `${Math.abs(dragBox.x2 - dragBox.x1)}px`,
														height: `${Math.abs(dragBox.y2 - dragBox.y1)}px`
													}
												})
											})
										]
									}), pdfDoc && spreadPair.isSpreadActive && spreadPair.rightPage !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderSpreadSecondaryPage, {
										pdfDoc,
										bookId: book.id,
										bookTitle: book.title,
										topicTitle: findTopicForPage(book.topics, spreadPair.rightPage, activeTopicId)?.title,
										pageNumber: spreadPair.rightPage,
										targetWidth: Math.max(260, Math.min(Math.floor((containerWidth - 40) / 2), 680)),
										zoom,
										annotations,
										searchMatches: secondaryDocSearchMatches,
										activeSearchMatchId: activeDocSearchMatch?.id ?? null,
										highlightColor,
										penStrokeWidth,
										tool,
										activeSelectionPage: selectionDraft?.pageNumber ?? null,
										selectionClearNonce,
										isEinkReader,
										isDarkEink: isEinkDark,
										nightPaper,
										bionicReading,
										pacerEnabled: wordPacer.enabled,
										pacerChunkSize: effectiveWordPacerChunkSize,
										wordHighlightStyle: effectiveSpeechPrefs.wordHighlightStyle,
										sentenceTrack: effectiveSpeechPrefs.sentenceTrack,
										pacerCursorStore,
										onSelectAnnotation: handleToggleSelectAnnotationById,
										onActivatePdfLink: handleActivatePdfLink,
										onFocusPage: handleFocusSpreadPage,
										onEmbeddedAnnotsChange: setSecondaryEmbeddedAnnots,
										onPacerPageWordsChange: handlePacerPageWordsChange,
										onPacerSelectWord: handlePacerSelectWord,
										onSelectionCommit: handleExternalPageSelectionCommit,
										onSwipeAnnotationCommit: handleSwipeAnnotationCommit,
										onSelectionDraggingChange: handleSelectionDraggingChange
									})]
								})] })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								ref: pinchBadgeRef,
								"aria-live": "polite",
								style: {
									opacity: 0,
									...effectiveChromeVisible && measuredTopBarHeight !== null ? { top: `${measuredTopBarHeight + 8}px` } : {}
								},
								className: `pointer-events-none fixed left-1/2 -translate-x-1/2 ${effectiveChromeVisible && measuredTopBarHeight !== null ? "" : "top-[calc(16px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]"} z-40 px-3 py-1 rounded-full ${nightPaper ? "bg-[#14191F]/92 text-white border border-[#2B3540]" : "bg-[var(--vade-surface-card)]/96 text-[var(--vade-ink)] border border-[var(--vade-border)]"} eink:bg-white eink:text-black eink:border eink:border-black eink-dark:bg-black eink-dark:text-white eink-dark:border eink-dark:border-white font-mono-num text-xs font-medium shadow-md backdrop-blur-md transition-opacity duration-100`
							}),
							swipeHint && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								"aria-live": "polite",
								"data-testid": "swipe-page-hint",
								className: `pointer-events-none fixed top-1/2 -translate-y-1/2 z-40 inline-flex items-center gap-1 px-3 py-2 rounded-2xl ${nightPaper ? "bg-[#14191F]/92 text-white border border-[var(--vade-pacer-night-accent,#4DA897)]/45" : "bg-[var(--vade-surface-card)]/96 text-[var(--vade-ink)] border border-[var(--vade-border)]"} eink:bg-white eink:text-black eink:border-black eink-dark:bg-black eink-dark:text-white eink-dark:border-white text-xs font-mono-num font-medium shadow-xl backdrop-blur-md ${swipeHint.direction === "prev" ? "left-3" : "right-3"}`,
								children: [
									swipeHint.direction === "prev" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: `w-4 h-4 ${nightPaper ? "text-[var(--vade-pacer-night-accent,#7CD0BF)]" : "text-[var(--vade-accent-text)]"} eink:text-black eink-dark:text-white` }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["p. ", swipeHint.targetPage] }),
									swipeHint.direction === "next" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: `w-4 h-4 ${nightPaper ? "text-[var(--vade-pacer-night-accent,#7CD0BF)]" : "text-[var(--vade-accent-text)]"} eink:text-black eink-dark:text-white` })
								]
							}),
							!loadError && pdfDoc && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderFocusRuler, {
								config: readingRuler,
								paperMode,
								readerHandedness,
								reflowMode,
								zoom,
								reflowMetrics: reflowTypography,
								topInset: effectiveChromeVisible ? resolvedTopBarHeight + 4 : 12,
								bottomInset: wordPacer.enabled ? effectiveChromeVisible ? 132 : 80 : effectiveChromeVisible ? 64 : 12,
								onChangeConfig: updateReadingRuler
							})
						]
					}),
					selectionDraft && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderSelectionActionBar, {
						selectedText: selectionDraft.text,
						anchorRect: selectionDraft.anchorRect,
						highlightColor,
						isSelectionDragging,
						chromeVisible: effectiveChromeVisible,
						wordPacerEnabled: wordPacer.enabled,
						onSelectColor: setHighlightColor,
						onHighlight: (noteText) => commitTextSelectionAnnotation("highlight", false, void 0, noteText),
						onUnderline: (noteText) => commitTextSelectionAnnotation("underline", false, void 0, noteText),
						onCreateCard: () => commitTextSelectionAnnotation("highlight", true),
						onSendToStudyNote: onSendToStudyNote ? (draftNote) => {
							const capturedDraft = selectionDraft ?? (nativeAndroid ? null : readCurrentSelectionDraft());
							if (!capturedDraft) return;
							const targetPage = "pageNumber" in capturedDraft && typeof capturedDraft.pageNumber === "number" ? capturedDraft.pageNumber : primaryDisplayPage;
							const targetTopic = findTopicForPage(book.topics, targetPage, activeTopicId) ?? currentTopic ?? void 0;
							const capturedRects = normalizeHighlightRects(capturedDraft.rects);
							const capturedText = capturedDraft.text;
							stopSelectionSpeech();
							clearTextSelection();
							onSendToStudyNote({
								bookId: book.id,
								bookTitle: book.title,
								pageNumber: targetPage,
								topicId: targetTopic?.id,
								topicTitle: targetTopic?.title,
								excerpt: capturedText || void 0,
								initialPersonalComment: draftNote?.trim() || void 0,
								initialHighlightColor: highlightColor,
								canSavePdfHighlight: capturedRects.length > 0,
								onAlsoSavePdfHighlight: capturedRects.length > 0 ? (chosenColor, noteText) => {
									const cleanedNote = noteText?.trim() || void 0;
									const newAnn = {
										id: `ann_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
										bookId: book.id,
										pageNumber: targetPage,
										kind: "highlight",
										color: chosenColor,
										rects: capturedRects,
										selectedText: capturedText,
										noteText: cleanedNote,
										createdAt: Date.now(),
										syncedToPdf: false,
										source: "vade"
									};
									onAddAnnotation(newAnn);
									setAnnotHistory((prev) => pushAnnotationAction(prev, {
										type: "add",
										ann: newAnn
									}));
								} : void 0
							});
						} : void 0,
						onCompare: () => {
							const text = selectionDraft.text;
							clearTextSelection();
							openCrossLookup(text);
						},
						isSpeaking: isSpeakingSelection,
						onListen: () => {
							if (selectionDraft.text) handleListenSelection(selectionDraft.text, selectionDraft.pageNumber ?? pageNumber);
						},
						onAddSpeechRule: () => {
							const term = selectionDraft.text;
							stopSelectionSpeech();
							clearTextSelection();
							handleOpenSpeechRuleComposer(term);
						},
						onCopy: () => {
							const textToCopy = selectionDraft.text;
							clearTextSelection();
							if (textToCopy) copyTextWithFallback(textToCopy).then((copied) => {
								flashNotice(copied ? "Copied selected passage" : "Could not copy to clipboard");
							});
						},
						onDismiss: () => {
							stopSelectionSpeech();
							clearTextSelection();
						}
					}),
					(() => {
						if (!activeAnnotNoteId) return null;
						const selectedAnn = visiblePageAnnots.find((a) => a.id === activeAnnotNoteId) ?? secondaryEmbeddedAnnots.find((a) => a.id === activeAnnotNoteId) ?? annotations.find((a) => a.id === activeAnnotNoteId) ?? (reflowSelectedAnnot?.id === activeAnnotNoteId ? reflowSelectedAnnot : null);
						if (!selectedAnn) return null;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
							fallback: null,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderAnnotationInspector, {
								annotation: selectedAnn,
								resolvedText: selectedAnn.kind === "ink" ? "" : resolveAnnotationText(selectedAnn),
								autoEditNote: autoEditAnnotNote,
								chromeVisible: effectiveChromeVisible,
								wordPacerEnabled: wordPacer.enabled,
								onClose: () => {
									setActiveAnnotNoteId(null);
									setAutoEditAnnotNote(false);
									setReflowSelectedAnnot(null);
								},
								onUpdateAnnotation: (updated) => {
									onUpdateAnnotation(updated);
									setAnnotHistory((prev) => pushAnnotationAction(prev, {
										type: "update",
										before: selectedAnn,
										after: updated
									}));
									setAutoEditAnnotNote(false);
									if (reflowSelectedAnnot?.id === updated.id) setReflowSelectedAnnot(updated);
									flashNotice(updated.color !== selectedAnn.color ? `Recolored ${updated.kind === "underline" ? "underline" : "highlight"} to ${HIGHLIGHT_STYLES[updated.color].label}` : "Saved clinical note on annotation", { canUndo: true });
								},
								onDeleteAnnotation: (id) => {
									onDeleteAnnotation(id);
									setAnnotHistory((prev) => pushAnnotationAction(prev, {
										type: "delete",
										ann: selectedAnn
									}));
									if (reflowSelectedAnnot?.id === id) setReflowSelectedAnnot(null);
									flashNotice("Removed annotation", { canUndo: true });
								},
								onCreateFlashcard: openCardModalFromHighlight,
								onSendToStudyNote: onSendToStudyNote ? (ann, resolvedText, draftNote) => {
									const targetTopic = findTopicForPage(book.topics, ann.pageNumber, activeTopicId) ?? currentTopic ?? void 0;
									const hasEditedDraft = draftNote !== void 0 && draftNote.trim() !== (ann.noteText?.trim() ?? "");
									setActiveAnnotNoteId(null);
									setAutoEditAnnotNote(false);
									setReflowSelectedAnnot(null);
									onSendToStudyNote({
										bookId: book.id,
										bookTitle: book.title,
										pageNumber: ann.pageNumber,
										topicId: targetTopic?.id,
										topicTitle: targetTopic?.title,
										excerpt: resolvedText || void 0,
										existingNoteText: ann.noteText,
										initialPersonalComment: hasEditedDraft ? draftNote.trim() : void 0,
										initialHighlightColor: ann.color
									});
								} : void 0
							})
						});
					})(),
					showOverflowMenu && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
						fallback: null,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderToolsSheet, {
							open: showOverflowMenu,
							sheetRef: overflowMenuRef,
							readerHandedness,
							scrollMode,
							reflowMode,
							zoom,
							autoCropMargins,
							columnSnap,
							canSpread,
							twoPageSpread,
							isVisualLandscape,
							orientationMode,
							immersiveMode,
							readingRuler,
							bionicReading,
							wordPacer,
							paperMode,
							isEinkReader,
							einkTapZones,
							tool,
							highlightColor,
							palmRejection,
							onClose: () => setShowOverflowMenu(false),
							onSelectReadingMode: handleSelectReadingMode,
							onZoomOut: () => {
								keepChromeAwake();
								applyZoomKeepingFocalPoint(stepPdfZoom(zoomRef.current, "out"));
							},
							onZoomReset: () => {
								keepChromeAwake();
								applyZoomKeepingFocalPoint(1);
							},
							onZoomIn: () => {
								keepChromeAwake();
								applyZoomKeepingFocalPoint(stepPdfZoom(zoomRef.current, "in"));
							},
							onToggleAutoCrop: () => {
								handleToggleAutoCrop();
								setShowOverflowMenu(false);
								keepChromeAwake();
							},
							onCycleColumnSnap: () => {
								handleColumnSnap(columnSnap === "full" ? .25 : columnSnap === "left" ? .75 : .75);
								setShowOverflowMenu(false);
								keepChromeAwake();
							},
							onToggleTwoPageSpread: handleToggleTwoPageSpread,
							onToggleOrientation: handleToggleOrientation,
							onToggleImmersive: () => {
								setShowOverflowMenu(false);
								setImmersiveMode((prev) => {
									const next = !prev;
									if (next) {
										setTool("read");
										setChromeVisible(false);
										flashNotice("Immersive view active — tap corner button to show bars");
									} else {
										setChromeVisible(true);
										setChromeActivityNonce((n) => n + 1);
										flashNotice("Reader bars restored");
									}
									return next;
								});
							},
							onToggleReadingRuler: () => {
								updateReadingRuler((prev) => ({
									...prev,
									enabled: !prev.enabled
								}));
								keepChromeAwake();
							},
							onChangeRulerLines: (lines) => {
								updateReadingRuler((prev) => ({
									...prev,
									lines
								}));
								keepChromeAwake();
							},
							onChangeRulerDimLevel: (dimLevel) => {
								updateReadingRuler((prev) => ({
									...prev,
									dimLevel
								}));
								keepChromeAwake();
							},
							onToggleRulerLock: () => {
								updateReadingRuler((prev) => ({
									...prev,
									locked: !prev.locked
								}));
								keepChromeAwake();
							},
							onRecenterRuler: () => {
								updateReadingRuler((prev) => ({
									...prev,
									centerYRatio: DEFAULT_READING_RULER_CONFIG.centerYRatio
								}));
								keepChromeAwake();
							},
							onToggleBionicReading: () => {
								updateBionicReading((prev) => {
									const nextEnabled = !prev.enabled;
									flashNotice(nextEnabled ? "Bionic Reading ON" : "Bionic Reading OFF");
									return {
										...prev,
										enabled: nextEnabled
									};
								});
								keepChromeAwake();
							},
							onChangeBionicStrength: (strength) => {
								updateBionicReading((prev) => ({
									...prev,
									strength
								}));
								keepChromeAwake();
							},
							onToggleBionicDimSuffix: () => {
								updateBionicReading((prev) => ({
									...prev,
									dimSuffix: !prev.dimSuffix
								}));
								keepChromeAwake();
							},
							onToggleWordPacer: handleToggleWordPacer,
							onChangePacerWpm: (wpm) => {
								updateWordPacer((prev) => ({
									...prev,
									wpm: clampPacerWpm(wpm)
								}));
								keepChromeAwake();
							},
							onChangePacerChunkSize: (chunkSize) => {
								updateWordPacer((prev) => ({
									...prev,
									chunkSize
								}));
								keepChromeAwake();
							},
							onTogglePacerPunctuationPauses: () => {
								updateWordPacer((prev) => ({
									...prev,
									punctuationPauses: !prev.punctuationPauses
								}));
								keepChromeAwake();
							},
							wordHighlightStyle: effectiveSpeechPrefs.wordHighlightStyle,
							sentenceTrack: effectiveSpeechPrefs.sentenceTrack,
							onChangeWordHighlightStyle: (style) => {
								updateSpeechPrefs((prev) => ({
									...prev,
									wordHighlightStyle: style
								}));
								keepChromeAwake();
							},
							onToggleSentenceTrack: () => {
								updateSpeechPrefs((prev) => ({
									...prev,
									sentenceTrack: !prev.sentenceTrack
								}));
								keepChromeAwake();
							},
							onSelectPaperMode: (mode) => {
								handleSelectPaperMode(mode);
								setShowOverflowMenu(false);
								keepChromeAwake();
							},
							onToggleEinkTapZones: () => {
								setEinkTapZones((v) => !v);
								setShowOverflowMenu(false);
								keepChromeAwake();
							},
							onTriggerEinkRefresh: () => {
								setShowOverflowMenu(false);
								triggerEinkFullRefresh();
							},
							onSelectTool: (nextTool) => {
								setShowOverflowMenu(false);
								if (nextTool !== "read") {
									if (twoPageSpread) setTwoPageSpread(false);
									if (reflowMode && nextTool !== "highlight" && nextTool !== "underline") setReflowMode(false);
									if (scrollMode === "vertical" && nextTool === "pen") setScrollMode("horizontal");
								}
								setTool(nextTool);
							},
							onSelectColor: (col) => {
								setHighlightColor(col);
								if (tool === "pen" && penSubTool === "erase") setPenSubTool("draw");
							},
							onTogglePalmRejection: () => {
								setPalmRejection((v) => {
									const next = !v;
									flashNotice(next ? "Palm Rejection ON — Stylus writes, finger scrolls" : "Palm Rejection OFF — Touch & stylus can draw");
									return next;
								});
								setShowOverflowMenu(false);
								keepChromeAwake();
							},
							onOpenNewCardModal: () => {
								setShowOverflowMenu(false);
								setCardFront("");
								setCardBack("");
								clearSnipDraft();
								setCardError("");
								setShowCardModal(true);
							},
							onSendPageToStudyNote: onSendToStudyNote ? () => {
								setShowOverflowMenu(false);
								const targetTopic = currentTopic ?? findTopicForPage(book.topics, pageNumber, activeTopicId);
								onSendToStudyNote({
									bookId: book.id,
									bookTitle: book.title,
									pageNumber,
									topicId: targetTopic?.id,
									topicTitle: targetTopic?.title
								});
							} : void 0,
							onOpenStudyNotesDrawer: onSaveStudyNoteImmediate && onScheduleStudyNoteAutosave && onOpenOrCreateDailyStudyNote ? () => {
								setShowOverflowMenu(false);
								setShowStudyNoteDrawer(true);
								keepChromeAwake();
							} : void 0,
							onDistillChapterToNote: onSaveStudyNoteImmediate ? () => {
								setShowOverflowMenu(false);
								const targetTopic = currentTopic ?? findTopicForPage(book.topics, pageNumber, activeTopicId);
								const { note, stats } = distillChapterToStudyNote({
									book,
									topic: targetTopic,
									annotations,
									notebookId: studyNotebooks[0]?.id
								});
								onSaveStudyNoteImmediate(note);
								setActiveDrawerNoteId(note.id);
								setShowStudyNoteDrawer(true);
								flashNotice(stats.totalItems > 0 ? `Distilled ${stats.totalItems} item${stats.totalItems === 1 ? "" : "s"} (${stats.pageRangeLabel}) to Study Note` : `Created distilled note template for ${stats.pageRangeLabel}`);
								keepChromeAwake();
							} : void 0,
							onOpenCompleteSheet: () => {
								setShowOverflowMenu(false);
								setCompleteError("");
								setShowCompleteSheet(true);
							},
							onOpenGlobalSearch: () => {
								setShowOverflowMenu(false);
								onOpenGlobalSearch();
							}
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderBottomDock, {
						visible: effectiveChromeVisible,
						tool,
						readerHandedness,
						bookmarkCount: bookBookmarks.filter((b) => !b.isFolder).length || bookBookmarks.length,
						isCurrentPageBookmarked,
						readingRulerEnabled: readingRuler.enabled,
						hasCurrentTopic: Boolean(currentTopic && !currentTopic.excluded),
						isCurrentTopicCompleted: currentTopic?.status === "completed",
						showToolsSheet: showOverflowMenu,
						toolsTriggerRef: overflowTriggerRef,
						isEinkReader,
						isDarkEink: isEinkDark,
						totalPages,
						spreadPair,
						onQuickToggleAnnotate: () => {
							setShowOverflowMenu(false);
							if (tool === "highlight" || tool === "underline" || tool === "snip") setTool("read");
							else {
								if (twoPageSpread) setTwoPageSpread(false);
								setTool("highlight");
							}
							keepChromeAwake();
						},
						onQuickTogglePen: () => {
							setShowOverflowMenu(false);
							if (tool === "pen") setTool("read");
							else {
								if (twoPageSpread) setTwoPageSpread(false);
								if (reflowMode) setReflowMode(false);
								if (scrollMode === "vertical") setScrollMode("horizontal");
								setTool("pen");
							}
							keepChromeAwake();
						},
						onToggleReadingRuler: () => {
							setShowOverflowMenu(false);
							updateReadingRuler((prev) => ({
								...prev,
								enabled: !prev.enabled
							}));
							keepChromeAwake();
						},
						onToggleCompleteCurrentTopic: () => {
							setShowOverflowMenu(false);
							if (!currentTopic || currentTopic.excluded) {
								flashNotice("No study topic mapped to this page");
								return;
							}
							handleQuickToggleTopicComplete(currentTopic);
							keepChromeAwake();
						},
						onOpenCrossLookup: () => openCrossLookup(""),
						studyNotesDrawerOpen: showStudyNoteDrawer,
						onToggleStudyNotesDrawer: onSaveStudyNoteImmediate && onScheduleStudyNoteAutosave && onOpenOrCreateDailyStudyNote ? () => {
							setShowOverflowMenu(false);
							setShowStudyNoteDrawer((open) => !open);
							keepChromeAwake();
						} : void 0,
						onToggleBookmarks: () => {
							setShowOverflowMenu(false);
							setShowBookmarksDrawer((open) => !open);
						},
						onToggleToolsSheet: () => {
							keepChromeAwake();
							setShowOverflowMenu((open) => !open);
						}
					}),
					!loadError && pdfDoc && bionicHasScannedNoWords && !showOverflowMenu && !selectionDraft && !activeAnnotNoteId && !reflowSelectionActive && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderScannedPageOcrBanner, {
						pageNumber,
						totalPages,
						nativeSafUri: book.nativeSafUri,
						effectiveChromeVisible,
						isEinkDark,
						isEinkLight,
						nightPaper,
						flashNotice,
						onSkipToNextReadablePage: () => {
							handleSkipToNextReadablePage();
						}
					}),
					!loadError && pdfDoc && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderWordPacerDock, {
						config: wordPacer,
						paperMode,
						isPlaying: pacerIsPlaying,
						chromeVisible: effectiveChromeVisible,
						activePage: pacerActivePage,
						totalPages,
						activePageWordCount: pacerActivePageWords?.length ?? 0,
						hasScannedNoWords: pacerHasScannedNoWords,
						dockMode: effectiveSpeechPrefs.dockMode,
						speechPrefs: effectiveSpeechPrefs,
						speechStatus,
						speechActiveSource,
						onChangeDockMode: handleChangeDockMode,
						onToggleSpeechPlay: handleToggleSpeechPlay,
						onSpeechRewind: () => handleSpeechRewindSeconds(10),
						onSpeechStepPrevWord: () => handleSpeechStepWord(-1),
						onSpeechStepNextWord: () => handleSpeechStepWord(1),
						onSpeechStepPrevSentence: () => handleSpeechStepSentence(-1),
						onSpeechStepNextSentence: () => handleSpeechStepSentence(1),
						onSetSpeechRate: (nextRate) => updateSpeechPrefs((prev) => ({
							...prev,
							rate: clampSpeechRate(nextRate)
						})),
						onOpenRuleComposer: () => handleOpenSpeechRuleComposer(selectionDraft?.text),
						onTogglePlay: handleTogglePacerPlay,
						onStepPrev: () => stepPacer(-1),
						onStepNext: () => stepPacer(1),
						onStepPrevSentence: () => stepPacerSentence(-1),
						onStepNextSentence: () => stepPacerSentence(1),
						onAdjustWpm: (delta) => updateWordPacer((prev) => ({
							...prev,
							wpm: clampPacerWpm(prev.wpm + delta)
						})),
						onCycleChunkSize: () => updateWordPacer((prev) => ({
							...prev,
							chunkSize: prev.chunkSize === 1 ? 2 : prev.chunkSize === 2 ? 3 : 1
						})),
						onSkipToNextReadablePage: () => {
							handleSkipToNextReadablePage();
						},
						onClose: handleCloseWordPacer
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderModalHost, {
				book,
				pageNumber,
				activeTopicId,
				currentTopic,
				pdfDoc,
				reflowMode,
				displayTheme,
				allBooks,
				annotations,
				allAnnotations,
				topicCards,
				allCards,
				indexedPagesByBook,
				bookBookmarks,
				unsavedVadeAnnotsCount: unsavedVadeAnnots.length,
				studyNotes,
				studyNotebooks,
				studyNoteFolders,
				noteMediaMeta,
				effectiveSpeechPrefs,
				showBookmarksDrawer,
				setShowBookmarksDrawer,
				showCrossLookupDrawer,
				setShowCrossLookupDrawer,
				crossLookupInitialQuery,
				showStudyNoteDrawer,
				setShowStudyNoteDrawer,
				activeDrawerNoteId,
				setActiveDrawerNoteId,
				drawerEditRequestNonce,
				selectionDraftText: selectionDraft?.text,
				reflowSelectionActive,
				snipDestination,
				setSnipDestination,
				snipDestSaving,
				setSnipDestSaving,
				showCardModal,
				setShowCardModal,
				snipDraft,
				snipTargetPage,
				occlusionMasks,
				setOcclusionMasks,
				occlusionCardMode,
				setOcclusionCardMode,
				cardFront,
				setCardFront,
				cardBack,
				setCardBack,
				cardError,
				setCardError,
				cardSaving,
				showCompleteSheet,
				setShowCompleteSheet,
				quickPearlFront,
				setQuickPearlFront,
				quickPearlBack,
				setQuickPearlBack,
				selectedConfidence,
				setSelectedConfidence,
				completeError,
				setCompleteError,
				showSaveSheet,
				setShowSaveSheet,
				saveBusy,
				showSpeechRuleModal,
				setShowSpeechRuleModal,
				speechRuleInitialTerm,
				showTocEditor,
				setShowTocEditor,
				setJumpHistory,
				setPageNumber,
				keepChromeAwake,
				flashNotice,
				handleSaveBookmark,
				handleDeleteBookmark,
				onOpenIndexSettings,
				onCrossBookJump,
				onSaveStudyNoteImmediate,
				onScheduleStudyNoteAutosave,
				onOpenOrCreateDailyStudyNote,
				onOpenStudyNote,
				onSendToStudyNote,
				onSaveNoteMediaAsset,
				insertSnipDraftIntoFloatingStudyNote,
				saveSnipDraftToMediaAsset,
				clearSnipDestination,
				openSnipDraftInOcclusionEditor,
				handleSaveSnipToNote,
				clearSnipDraft,
				handleSaveCard,
				handleConfirmComplete,
				handleEmbedAndExportPdf,
				handleExportXfdf,
				onOpenBookAbbreviations,
				handleSaveSpeechRule,
				handleDeleteSpeechRule,
				onGetPdfSource,
				onUpdateBook
			})
		]
	});
};
export { PdfReaderView };
