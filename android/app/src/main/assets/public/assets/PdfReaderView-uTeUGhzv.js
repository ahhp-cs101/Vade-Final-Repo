const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/TocEditorModal-36KOxSBI.js","assets/rolldown-runtime-C78Zp_UF.js","assets/react-vendor-CWbqSnoh.js","assets/ui-vendor-PWNKF627.js","assets/pdfReaderEngine-WgRVIQxN.js","assets/pdfjs-vendor-Dv4_JyYU.js","assets/mupdf-vendor-Cqf34nDm.js","assets/topicEngine-DOO-oYna.js","assets/nativeSafBridge-yTDSVMwr.js","assets/dist-BsfMueFZ.js","assets/bookMetadata-CndXFhVS.js","assets/pdfCoordinateTransform-Bvs0MCFC.js","assets/searchIndexEngine-Trvq3N8d.js","assets/vadeStorage-CYKTKyoh.js","assets/pdfZoom-BGYPI_us.js","assets/bionicReading-BHPj6982.js","assets/backNavigation-DcH8YYhD.js","assets/focusManagement-BWsW1hTO.js","assets/scrollLock-ebcE9Eb-.js","assets/keyboardViewport-CXW76ODj.js","assets/pdfAnnotationWriter-Ddsk3zA5.js","assets/pdf-lib-vendor-QvzjcN0s.js","assets/annotationGeometry-awbS-uSb.js"])))=>i.map(i=>d[i]);
import { n as __toESM } from "./rolldown-runtime-C78Zp_UF.js";
import { i as require_react, r as require_react_dom, t as require_jsx_runtime } from "./react-vendor-CWbqSnoh.js";
import { $ as List, $t as Bookmark, A as RotateCw, Bt as Circle, Ct as FileText, Dt as EyeOff, E as Scan, Et as Eye, F as Plus, Ft as Contrast, G as Moon, Gt as ChevronsLeft, H as Pause, Ht as CircleCheck, I as Play, J as MessageSquarePlus, Jt as ChevronLeft, K as Minus, Kt as ChevronUp, Lt as Columns2, M as RefreshCw, Mt as Crop, N as Redo2, Nt as CornerDownRight, O as ScanLine, Ot as Eraser, Pt as Copy, Q as LoaderCircle, St as FolderOpen, T as SearchCheck, Tt as FileDown, U as NotebookPen, V as PenTool, W as MousePointerClick, Wt as ChevronsRight, X as Lock, Xt as Check, Y as Maximize2, Yt as ChevronDown, Z as LockOpen, _t as Gauge, at as Library, b as SlidersHorizontal, c as Undo2, d as TriangleAlert, dn as ArrowLeft, en as BookmarkPlus, et as ListTree, f as Trash2, fn as ArrowLeftRight, g as Sun, h as Table2, ht as Hand, j as RotateCcw, l as Underline, ln as ArrowUpDown, lt as Highlighter, m as TextAlignJustify, n as ZoomIn, nn as BookOpen, o as Volume2, on as AudioLines, ot as Layers, p as TextAlignStart, q as Minimize2, qt as ChevronRight, r as X, t as ZoomOut, u as Type, v as StickyNote, vt as Folder, w as Search, wt as FilePlus2, x as SkipForward, xt as FolderPlus, y as Square, z as Pill } from "./ui-vendor-PWNKF627.js";
import { a as getEinkHighlightStyle, c as mapHardwareKeyToPageAction, i as getDefaultReaderPaperMode, n as evaluateEinkTapZone } from "./displayTheme-B6XbJsBt.js";
import { C as classifyPageMarginChromeLines, F as resolveNamedAction, M as popJumpHistory, N as projectPdfLinkRectToViewport, P as pushJumpHistory, S as segmentRunsWithAnnotations, _ as renderPdfPageRegionDataUrl, b as extractTextForPositionedRects, f as openPdfDocumentFromBlob, g as readPageInternalLinks, h as readEmbeddedPdfAnnotations, j as pdfTopYToFraction, l as extractPdfPageReflowContent, m as persistPassivePageIndex, p as openPdfDocumentFromSafUri, u as findHeadingYFraction, x as matchSelectedTextToPdfRects, y as extractReflowPageWordTokens } from "./pdfReaderEngine-WgRVIQxN.js";
import { A as getIndexedPagesForBook, B as saveCardImageBlob, G as savePdfBlob, U as savePageTextEntries, j as getPdfBlob } from "./vadeStorage-CYKTKyoh.js";
import { a as isNativeAndroid, b as setReaderOrientation, p as readFullPdfBytesFromNativeSaf, v as setNativePdfReaderActive, w as writePdfBytesInPlaceToNativeSaf, y as setNativeSystemBarsVisible } from "./nativeSafBridge-yTDSVMwr.js";
import { t as copyTextWithFallback } from "./clipboard-ZbRLLtnZ.js";
import { c as findTopicForPage, d as hasTopicReadingActivity, o as computeBookProgress, s as computeTopicProgress } from "./topicEngine-DOO-oYna.js";
import { t as useBackHandler } from "./backNavigation-DcH8YYhD.js";
import { a as computeSafeCanvasDpr, i as computePinchZoom, n as clampPdfZoom, o as formatZoomPercent, r as computeFocalScrollPosition, s as stepPdfZoom } from "./pdfZoom-BGYPI_us.js";
import { a as extractCanonicalPositionedTextItems, l as rawPdfTextItemToCanonicalBox } from "./pdfCoordinateTransform-Bvs0MCFC.js";
import { a as shouldAcceptAnnotationPointer, i as normalizeHighlightRects, n as computePressureStrokeWidth, o as simplifyInkStroke, r as inkStrokeToSvgPath, t as computeInkStrokeBounds } from "./annotationGeometry-awbS-uSb.js";
import { n as canvasToWebpBlob } from "./cardImageCodec-BBesx_Sw.js";
import { a as computeVisibleBookmarkRows, i as buildBookmarkTreeIndex, l as removeBookmark, n as addOrUpdateBookmark, o as findBookmarkForPage, r as applyBookmarksToBook, s as getBookmarkAncestorIds, t as BOOKMARK_CATEGORY_META } from "./readerBookmarks-C0lBJw07.js";
import { a as matchesPageTextQuery, i as detectReferenceOrIndexPage, s as normalizeSearchQuery, t as buildCleanIndexedPageTextFromSpans, u as sharedPageTextLruCache } from "./searchIndexEngine-Trvq3N8d.js";
import { a as renderNativePdfPageToCanvas, i as getPdfEnginePreference, n as extractClinicalLookupKeywords, o as triggerNativePdfPrerender, s as sharedPdfDocumentPool, t as buildCrossTextbookLookup } from "./crossTextbookLookup-CEMaHVB2.js";
import { n as applyMarkdownSnippetToValue, t as MarkdownFormatToolbar } from "./MarkdownFormatToolbar-CtpTF7c5.js";
import { n as useKeyboardViewport, t as PROSE_IME_PROPS } from "./keyboardViewport-CXW76ODj.js";
import { c as MarkdownRichText } from "./markdownEditActions-D5JhErss.js";
import { t as useDialogFocus } from "./focusManagement-BWsW1hTO.js";
import { n as useScrollLock } from "./scrollLock-ebcE9Eb-.js";
import { _ as resolveReadableWordRange, a as computePacerChunkDwellMs, b as splitTextIntoWordTokens, c as findLastReadableChunkStartIndex, d as findNextSentenceStartWordIndex, f as getPdfBionicThemeSpec, g as loadWordPacerConfig, h as loadBionicConfig, i as computeBionicSplit, l as findLastSentenceStartWordIndex, n as buildPdfBionicSvgRectPath, o as computePdfWordsBionicGeometry, p as getWordGlowThemeSpec, r as clampPacerWpm, s as findFirstReadableWordIndex, t as BIONIC_STRENGTH_LABELS, u as findNextReadableWordIndex, v as saveBionicConfig, y as saveWordPacerConfig } from "./bionicReading-BHPj6982.js";
import { a as saveReadingRulerConfig, i as loadReadingRulerConfig, n as DEFAULT_READING_RULER_CONFIG, r as RULER_DIM_LABELS, t as ReaderFocusRuler } from "./ReaderFocusRuler-B-GsWo-y.js";
import { c as adjustSpeechRate, d as loadSpeechPreferences, i as MIN_SPEECH_RATE, l as clampSpeechRate, m as saveSpeechPreferences, n as FINE_SPEECH_RATE_PRESETS, r as MAX_SPEECH_RATE, u as formatSpeechRate } from "./speechPreferences-Tyo4beRP.js";
import { a as startHybridSpeechSession, i as speakClinicalPassage, l as buildPageSpeechChunks, o as stopAllActiveVadeSpeech, r as openAndroidTtsSettings, u as normalizeClinicalTextForSpeech } from "./hybridSpeechEngine-C0SfGUw1.js";
import { i as getTocAncestorIds, n as computeInitialExpandedParentIds, r as computeVisibleTocRows, t as buildTocTreeIndex } from "./tocTree-DmCi9Z9l.js";
import { B as __vitePreload } from "./mupdf-vendor-Cqf34nDm.js";
// src/lib/topicBreaks.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Builds a deterministic index of pages where a study topic begins, matching
* `findTopicForPage` semantics so overlapping/sub-topic boundaries stay 100% consistent
* with the active topic title shown in the reader.
*/
function buildTopicBreakIndex(topics, totalPages) {
	const topicByStartPage = /* @__PURE__ */ new Map();
	if (!topics || topics.length === 0) return {
		breakPages: [],
		topicByStartPage
	};
	const candidatePages = /* @__PURE__ */ new Set();
	for (const t of topics) {
		if (t.excluded || t.isContainerNode) continue;
		const start = Math.floor(t.startPage);
		if (!Number.isFinite(start) || start < 1) continue;
		if (typeof totalPages === "number" && start > totalPages) continue;
		candidatePages.add(start);
	}
	if (candidatePages.size === 0) return {
		breakPages: [],
		topicByStartPage
	};
	const sortedCandidates = Array.from(candidatePages).sort((a, b) => a - b);
	const breakPages = [];
	for (const page of sortedCandidates) {
		const openingTopic = findTopicForPage(topics, page);
		if (!openingTopic) continue;
		const prevTopic = page > 1 ? findTopicForPage(topics, page - 1) : void 0;
		if (prevTopic && prevTopic.id === openingTopic.id) continue;
		breakPages.push(page);
		topicByStartPage.set(page, openingTopic);
	}
	return {
		breakPages,
		topicByStartPage
	};
}
/**
* Counts how many sorted break pages lie strictly before `pageNumber` (`b < pageNumber`) in O(log T).
*/
function countTopicBreaksBefore(breakPages, pageNumber) {
	let lo = 0;
	let hi = breakPages.length;
	while (lo < hi) {
		const mid = lo + hi >> 1;
		if (breakPages[mid] < pageNumber) lo = mid + 1;
		else hi = mid;
	}
	return lo;
}
/**
* Counts how many sorted break pages are `<= pageNumber` in O(log T).
*/
function countTopicBreaksAtOrBefore(breakPages, pageNumber) {
	let lo = 0;
	let hi = breakPages.length;
	while (lo < hi) {
		const mid = lo + hi >> 1;
		if (breakPages[mid] <= pageNumber) lo = mid + 1;
		else hi = mid;
	}
	return lo;
}
/**
* Returns the exact Y offset (relative to the start of the page track) for `pageNumber` (1-based),
* including all inline topic dividers preceding `pageNumber`.
*/
function getVerticalPageTopOffset(pageNumber, baseSlotHeight, breakPages, dividerHeight = 44) {
	const safePage = Math.max(1, Math.floor(pageNumber));
	const safeSlot = Math.max(1, baseSlotHeight);
	const safeDivider = Math.max(0, dividerHeight);
	const breaksBefore = safeDivider > 0 && breakPages.length > 0 ? countTopicBreaksBefore(breakPages, safePage) : 0;
	return (safePage - 1) * safeSlot + breaksBefore * safeDivider;
}
/**
* Resolves the 1-based page number occupying `contentY` inside the virtualized vertical track
* in O(log P * log T), remaining drift-free across 10,000+ pages.
*/
function getVerticalPageAtContentY(contentY, totalPages, baseSlotHeight, breakPages, dividerHeight = 44) {
	const safeTotal = Math.max(1, Math.floor(totalPages));
	const safeSlot = Math.max(1, baseSlotHeight);
	const safeDivider = Math.max(0, dividerHeight);
	const y = Math.max(0, contentY);
	if (safeDivider === 0 || breakPages.length === 0) return Math.max(1, Math.min(safeTotal, Math.floor(y / safeSlot) + 1));
	let lo = 1;
	let hi = safeTotal;
	let ans = 1;
	while (lo <= hi) {
		const mid = lo + hi >> 1;
		if (getVerticalPageTopOffset(mid, safeSlot, breakPages, safeDivider) <= y) {
			ans = mid;
			lo = mid + 1;
		} else hi = mid - 1;
	}
	return ans;
}
/**
* Zoom scroll conservation aware of fixed-height inline topic dividers in the virtual scroll track.
*/
function computeVerticalZoomScrollTargetWithBreaks(params) {
	const { scrollTop, focalX, focalY, paddingTop, paddingLeft, viewportClientWidth, oldSlotHeight, newSlotHeight, oldTileWidth, newTileWidth, tileLeftInViewport, totalPages, breakPages, topicByStartPage, dividerHeight = 44 } = params;
	const safeTotal = Math.max(1, Math.floor(totalPages));
	const safeOldSlot = Math.max(1, oldSlotHeight);
	const safeNewSlot = Math.max(1, newSlotHeight);
	const safeDivider = breakPages.length > 0 ? Math.max(0, dividerHeight) : 0;
	const contentFocalY = Math.max(0, scrollTop + focalY - paddingTop);
	const anchoredPage = getVerticalPageAtContentY(contentFocalY, safeTotal, safeOldSlot, breakPages, safeDivider);
	const pageTopOld = getVerticalPageTopOffset(anchoredPage, safeOldSlot, breakPages, safeDivider);
	const pageTopNew = getVerticalPageTopOffset(anchoredPage, safeNewSlot, breakPages, safeDivider);
	const ownDivider = safeDivider > 0 && topicByStartPage.has(anchoredPage) ? safeDivider : 0;
	const tileStartOld = pageTopOld + ownDivider;
	const tileStartNew = pageTopNew + ownDivider;
	let nextContentFocalY;
	if (contentFocalY < tileStartOld) nextContentFocalY = pageTopNew + (contentFocalY - pageTopOld);
	else nextContentFocalY = tileStartNew + Math.max(0, Math.min(.9999, (contentFocalY - tileStartOld) / safeOldSlot)) * safeNewSlot;
	const totalTrackHeight = safeTotal * safeNewSlot + (safeDivider > 0 ? countTopicBreaksAtOrBefore(breakPages, safeTotal) * safeDivider : 0);
	const maxScrollTop = Math.max(0, totalTrackHeight + paddingTop);
	const nextScrollTop = Math.max(0, Math.min(maxScrollTop, Math.round(paddingTop + nextContentFocalY - focalY)));
	const safeOldTileW = Math.max(1, oldTileWidth);
	const focalXRatio = Math.max(0, Math.min(1, (focalX - tileLeftInViewport) / safeOldTileW));
	const innerTrackW = Math.max(1, viewportClientWidth - paddingLeft * 2);
	let nextScrollLeft = 0;
	if (newTileWidth > innerTrackW) {
		const contentFocalX = paddingLeft + focalXRatio * newTileWidth;
		const maxScrollLeft = Math.max(0, paddingLeft * 2 + newTileWidth - viewportClientWidth);
		nextScrollLeft = Math.max(0, Math.min(maxScrollLeft, Math.round(contentFocalX - focalX)));
	}
	return {
		scrollLeft: nextScrollLeft,
		scrollTop: nextScrollTop,
		anchoredPage
	};
}
function formatTopicPageSpan(topic) {
	return topic.endPage > topic.startPage ? `pp. ${topic.startPage}–${topic.endPage}` : `p. ${topic.startPage}`;
}
// src/lib/pdfSwipe.ts
var MIN_DISTANCE_PX = 56;
var QUICK_FLICK_DISTANCE_PX = 40;
var QUICK_FLICK_VELOCITY = .35;
var MAX_SWIPE_DURATION_MS = 700;
var HORIZONTAL_DOMINANCE_RATIO = 1.45;
var EDGE_TOLERANCE_PX = 6;
/**
* Determines whether a single-finger horizontal drag should flip to the next or previous PDF page.
* Protects vertical scrolling and zoomed-in horizontal panning so gestures feel natural.
*/
function evaluatePageSwipe(input) {
	const { deltaX, deltaY, durationMs, zoom, scrollLeft, scrollWidth, clientWidth } = input;
	const absX = Math.abs(deltaX);
	const absY = Math.abs(deltaY);
	if (durationMs <= 0 || durationMs > MAX_SWIPE_DURATION_MS) return null;
	if (absX <= absY * HORIZONTAL_DOMINANCE_RATIO) return null;
	const velocity = absX / Math.max(1, durationMs);
	if (!(absX >= MIN_DISTANCE_PX || absX >= QUICK_FLICK_DISTANCE_PX && velocity >= QUICK_FLICK_VELOCITY)) return null;
	const direction = deltaX < 0 ? "next" : "prev";
	const maxScrollLeft = Math.max(0, scrollWidth - clientWidth);
	if (zoom > 1.02 && maxScrollLeft > EDGE_TOLERANCE_PX) {
		if (direction === "next" && scrollLeft < maxScrollLeft - EDGE_TOLERANCE_PX) return null;
		if (direction === "prev" && scrollLeft > EDGE_TOLERANCE_PX) return null;
	}
	return direction;
}
// src/lib/pdfTextExtract.ts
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
// src/lib/pdfWordSelection.ts
/**
* Approximate proportional glyph advance widths for standard serif/sans textbook fonts
* (Times, Helvetica, Sabon, Garamond). Scaling cumulative weights onto PDF.js's exact
* `rawItem.width` snaps per-word highlight quads tightly onto printed glyphs.
*/
function estimateCharAdvanceWeight(ch) {
	if (ch === " " || ch === "\xA0") return .28;
	if (ch === "i" || ch === "l" || ch === "I" || ch === "." || ch === "," || ch === ":" || ch === ";" || ch === "'" || ch === "!" || ch === "|") return .3;
	if (ch === "f" || ch === "j" || ch === "r" || ch === "t" || ch === "(" || ch === ")" || ch === "[" || ch === "]" || ch === "-" || ch === "/") return .38;
	if (ch === "m" || ch === "w") return .8;
	if (ch === "M" || ch === "W" || ch === "—" || ch === "%") return .92;
	if (ch >= "A" && ch <= "Z") return .72;
	return .52;
}
/**
* Splits multi-word PDF.js text runs into proportional per-word bounding boxes,
* then merges kerning-split sub-word fragments (e.g. "Suga" + "mmadex") that touch
* on the same baseline without whitespace.
*/
function extractRawWordBoxes(items) {
	const splitBoxes = [];
	for (const item of items) {
		if (!item.str || !item.str.trim()) continue;
		const rawStr = item.str;
		const totalLen = rawStr.length;
		const spanX1 = Math.min(item.x1, item.x2);
		const spanX2 = Math.max(item.x1, item.x2);
		const spanY1 = Math.min(item.y1, item.y2);
		const spanY2 = Math.max(item.y1, item.y2);
		const spanW = Math.max(1, spanX2 - spanX1);
		const fontHeight = Math.max(4, spanY2 - spanY1);
		const cumWeights = new Float64Array(totalLen + 1);
		for (let i = 0; i < totalLen; i++) cumWeights[i + 1] = cumWeights[i] + estimateCharAdvanceWeight(rawStr[i]);
		const totalWeight = cumWeights[totalLen] || 1;
		const tokenRx = /\S+/g;
		let match;
		while ((match = tokenRx.exec(rawStr)) !== null) {
			const token = match[0];
			const startFrac = cumWeights[match.index] / totalWeight;
			const endFrac = cumWeights[match.index + token.length] / totalWeight;
			const wx1 = spanX1 + spanW * startFrac;
			const wx2 = Math.max(wx1 + 1.5, spanX1 + spanW * endFrac);
			splitBoxes.push({
				text: token,
				x1: wx1,
				y1: spanY1,
				x2: wx2,
				y2: spanY2,
				fontHeight
			});
		}
	}
	if (splitBoxes.length <= 1) return splitBoxes;
	splitBoxes.sort((a, b) => {
		const aMidY = (a.y1 + a.y2) / 2;
		const bMidY = (b.y1 + b.y2) / 2;
		const lineTol = Math.max(3, Math.min(a.fontHeight, b.fontHeight) * .45);
		if (Math.abs(aMidY - bMidY) > lineTol) return bMidY - aMidY;
		return a.x1 - b.x1;
	});
	const merged = [splitBoxes[0]];
	for (let i = 1; i < splitBoxes.length; i++) {
		const cur = splitBoxes[i];
		const prev = merged[merged.length - 1];
		const prevMidY = (prev.y1 + prev.y2) / 2;
		const curMidY = (cur.y1 + cur.y2) / 2;
		const minH = Math.min(prev.fontHeight, cur.fontHeight);
		const sameBaseline = Math.abs(curMidY - prevMidY) <= Math.max(2.5, minH * .42);
		const gap = cur.x1 - prev.x2;
		if (sameBaseline && gap >= -minH * .25 && gap <= Math.max(.9, minH * .14)) merged[merged.length - 1] = {
			text: prev.text + cur.text,
			x1: Math.min(prev.x1, cur.x1),
			y1: Math.min(prev.y1, cur.y1),
			x2: Math.max(prev.x2, cur.x2),
			y2: Math.max(prev.y2, cur.y2),
			fontHeight: Math.max(prev.fontHeight, cur.fontHeight)
		};
		else merged.push(cur);
	}
	return merged;
}
/**
* Detects whether a PDF page uses a 2-column layout (common in medical textbooks like
* Miller's, Barash, Harrison's, Sabiston) and returns the gutter X coordinate in PDF points.
*/
function detectTwoColumnGutterX(words, pdfWidth) {
	if (words.length < 16 || pdfWidth < 200) return null;
	const bodyWords = words.filter((w) => w.x2 - w.x1 < pdfWidth * .46);
	if (bodyWords.length < 14) return null;
	const lineBuckets = /* @__PURE__ */ new Map();
	for (const w of bodyWords) {
		const yBucket = Math.round((w.y1 + w.y2) / 2 / 9);
		const bucket = lineBuckets.get(yBucket);
		if (bucket) bucket.push(w);
		else lineBuckets.set(yBucket, [w]);
	}
	const lines = Array.from(lineBuckets.values());
	if (lines.length < 4) return null;
	const intraGaps = [];
	let fontHSum = 0;
	for (const lineWords of lines) {
		lineWords.sort((a, b) => a.x1 - b.x1);
		for (let i = 0; i < lineWords.length; i++) {
			fontHSum += lineWords[i].fontHeight;
			if (i > 0) {
				const g = lineWords[i].x1 - lineWords[i - 1].x2;
				if (g > .5 && g < pdfWidth * .12) intraGaps.push(g);
			}
		}
	}
	intraGaps.sort((a, b) => a - b);
	const medianWordGap = intraGaps.length > 0 ? intraGaps[Math.floor(intraGaps.length * .5)] : 3.2;
	const avgFontH = fontHSum / Math.max(1, bodyWords.length);
	const minColumnGapPt = Math.max(6.2, Math.min(10, Math.max(avgFontH * .58, medianWordGap * 1.65)));
	const minHalfGutterPt = 1.8;
	const candidateXs = [];
	for (let frac = .38; frac <= .6201; frac += .0025) candidateXs.push(pdfWidth * frac);
	for (const lineWords of lines) for (let i = 1; i < lineWords.length; i++) if (lineWords[i].x1 - lineWords[i - 1].x2 >= minColumnGapPt) {
		const mid = (lineWords[i - 1].x2 + lineWords[i].x1) * .5;
		if (mid >= pdfWidth * .36 && mid <= pdfWidth * .64) candidateXs.push(mid);
	}
	let bestGutter = null;
	let bestScore = -1;
	for (const gx of candidateXs) {
		let pairedLines = 0;
		let singleSideLines = 0;
		let straddlingLines = 0;
		let minClearance = Number.POSITIVE_INFINITY;
		let minGapAcrossGutter = Number.POSITIVE_INFINITY;
		let gapSum = 0;
		for (const lineWords of lines) {
			let leftMaxX2 = Number.NEGATIVE_INFINITY;
			let rightMinX1 = Number.POSITIVE_INFINITY;
			let lineStraddles = false;
			for (const w of lineWords) if (w.x2 <= gx - minHalfGutterPt) {
				if (w.x2 > leftMaxX2) leftMaxX2 = w.x2;
			} else if (w.x1 >= gx + minHalfGutterPt) {
				if (w.x1 < rightMinX1) rightMinX1 = w.x1;
			} else {
				lineStraddles = true;
				break;
			}
			if (lineStraddles) straddlingLines += 1;
			else if (Number.isFinite(leftMaxX2) && Number.isFinite(rightMinX1)) {
				const gap = rightMinX1 - leftMaxX2;
				if (gap >= minColumnGapPt) {
					pairedLines += 1;
					gapSum += gap;
					if (gap < minGapAcrossGutter) minGapAcrossGutter = gap;
					const clearance = Math.min(gx - leftMaxX2, rightMinX1 - gx);
					if (clearance < minClearance) minClearance = clearance;
				} else straddlingLines += 1;
			} else if (Number.isFinite(leftMaxX2) || Number.isFinite(rightMinX1)) singleSideLines += 1;
		}
		const totalEvaluated = pairedLines + singleSideLines + straddlingLines;
		const straddleRatio = straddlingLines / Math.max(1, totalEvaluated);
		const minPairedRequired = lines.length >= 6 ? 4 : 3;
		const avgGap = pairedLines > 0 ? gapSum / pairedLines : 0;
		if (pairedLines >= minPairedRequired && straddleRatio <= .25 && avgGap >= Math.max(minColumnGapPt, medianWordGap * 1.75)) {
			const effectiveClearance = Number.isFinite(minClearance) ? Math.min(minClearance, 40) : 0;
			const frac = gx / pdfWidth;
			const centerBias = 1 - Math.abs(frac - .5) * 3.5;
			const score = pairedLines * 14 - straddlingLines * 8 + effectiveClearance * .75 + Math.min(minGapAcrossGutter, 36) * .35 + centerBias * 2;
			if (score > bestScore) {
				bestScore = score;
				bestGutter = gx;
			}
		}
	}
	return bestGutter;
}
/**
* Groups words within a single column (or single-column page) into horizontal lines,
* ordered top-to-bottom (descending PDF Y) and left-to-right within each line.
*/
function groupWordsIntoLines(words, column) {
	if (words.length === 0) return [];
	const sorted = [...words].sort((a, b) => (b.y1 + b.y2) / 2 - (a.y1 + a.y2) / 2 || a.x1 - b.x1);
	const lines = [];
	for (const w of sorted) {
		const midY = (w.y1 + w.y2) / 2;
		let targetLine = null;
		for (const line of lines) {
			const lineH = Math.max(4, line.y2 - line.y1);
			const tol = Math.max(3.5, Math.min(lineH, w.fontHeight) * .55);
			if (Math.abs(midY - line.midY) <= tol) {
				targetLine = line;
				break;
			}
		}
		if (targetLine) {
			targetLine.words.push(w);
			targetLine.y1 = Math.min(targetLine.y1, w.y1);
			targetLine.y2 = Math.max(targetLine.y2, w.y2);
			targetLine.x1 = Math.min(targetLine.x1, w.x1);
			targetLine.x2 = Math.max(targetLine.x2, w.x2);
			targetLine.midY = (targetLine.y1 + targetLine.y2) / 2;
		} else lines.push({
			words: [w],
			midY,
			y1: w.y1,
			y2: w.y2,
			x1: w.x1,
			x2: w.x2,
			column
		});
	}
	for (const line of lines) line.words.sort((a, b) => a.x1 - b.x1);
	lines.sort((a, b) => b.midY - a.midY);
	return lines;
}
/**
* Builds a complete reading-order word index for a PDF page from PDF.js `positionedItems`.
* Automatically detects 2-column medical textbook layouts so word-by-word selection flows
* cleanly down Column 1 before moving to Column 2 (preventing browser Range gutter-jumping).
*/
function buildReadingOrderWords(items, pdfWidth, options) {
	const rawWords = extractRawWordBoxes(items);
	if (rawWords.length === 0) return [];
	const preBaselineLines = groupWordsIntoLines(rawWords, 0);
	const chromeLineIndices = classifyPageMarginChromeLines(preBaselineLines.map((line) => ({
		y1: line.y1,
		y2: line.y2,
		text: line.words.map((w) => w.text).join(" "),
		fontSize: line.words.reduce((sum, w) => sum + w.fontHeight, 0) / Math.max(1, line.words.length)
	})), {
		pageHeight: options?.pdfHeight,
		bookTitle: options?.bookTitle,
		topicTitle: options?.topicTitle
	});
	for (let li = 0; li < preBaselineLines.length; li++) {
		const isChrome = chromeLineIndices.has(li);
		for (const w of preBaselineLines[li].words) w.isBodyContent = !isChrome;
	}
	const gutterSourceWords = rawWords.filter((w) => w.isBodyContent !== false);
	const gutterX = detectTwoColumnGutterX(gutterSourceWords.length >= 16 ? gutterSourceWords : rawWords, pdfWidth);
	const orderedLines = [];
	if (gutterX === null) orderedLines.push(...preBaselineLines);
	else {
		const fullWidthBands = [];
		const columnWords = [];
		for (const line of preBaselineLines) {
			const crossesGutterWord = line.words.some((w) => w.x1 < gutterX - 2 && w.x2 > gutterX + 2);
			const hasLeft = line.words.some((w) => (w.x1 + w.x2) / 2 < gutterX);
			const hasRight = line.words.some((w) => (w.x1 + w.x2) / 2 >= gutterX);
			let gapAroundGutter = 0;
			if (hasLeft && hasRight && !crossesGutterWord) {
				let maxLeftX2 = -1e400;
				let minRightX1 = 1e400;
				for (const w of line.words) if ((w.x1 + w.x2) / 2 < gutterX) {
					if (w.x2 > maxLeftX2) maxLeftX2 = w.x2;
				} else if (w.x1 < minRightX1) minRightX1 = w.x1;
				gapAroundGutter = minRightX1 - maxLeftX2;
			}
			const avgFontH = line.words.reduce((sum, w) => sum + w.fontHeight, 0) / Math.max(1, line.words.length);
			const normalSpaceThreshold = Math.min(5.5, Math.max(3.4, avgFontH * .44));
			if (crossesGutterWord || hasLeft && hasRight && gapAroundGutter < normalSpaceThreshold) fullWidthBands.push({
				...line,
				column: 0
			});
			else columnWords.push(...line.words);
		}
		fullWidthBands.sort((a, b) => b.midY - a.midY);
		const pushTwoColumnBand = (bandWords) => {
			if (bandWords.length === 0) return;
			const leftWords = bandWords.filter((w) => (w.x1 + w.x2) / 2 < gutterX);
			const rightWords = bandWords.filter((w) => (w.x1 + w.x2) / 2 >= gutterX);
			orderedLines.push(...groupWordsIntoLines(leftWords, 1));
			orderedLines.push(...groupWordsIntoLines(rightWords, 2));
		};
		let remaining = columnWords;
		for (const banner of fullWidthBands) {
			const aboveBanner = [];
			const belowBanner = [];
			for (const w of remaining) if ((w.y1 + w.y2) / 2 > banner.midY) aboveBanner.push(w);
			else belowBanner.push(w);
			pushTwoColumnBand(aboveBanner);
			orderedLines.push(banner);
			remaining = belowBanner;
		}
		pushTwoColumnBand(remaining);
	}
	const indexed = [];
	for (let lineIdx = 0; lineIdx < orderedLines.length; lineIdx++) {
		const line = orderedLines[lineIdx];
		for (const w of line.words) indexed.push({
			index: indexed.length,
			text: w.text,
			x1: w.x1,
			y1: w.y1,
			x2: w.x2,
			y2: w.y2,
			column: line.column,
			lineIndex: lineIdx,
			isBodyContent: w.isBodyContent !== false
		});
	}
	return indexed;
}
/**
* Hit-tests the nearest word at a PDF user-space point `(pdfX, pdfY)`.
* Uses direct bounding-box containment first, then falls back to weighted distance
* (slightly penalizing vertical jumps so horizontal handle drags stay on-line).
*/
function hitTestWordAtPdfPoint(words, pdfX, pdfY, options) {
	if (words.length === 0) return null;
	const maxDistancePt = options?.maxDistancePt ?? 30;
	let containedBest = null;
	let containedDist = 1e400;
	for (const w of words) if (pdfX >= w.x1 - 2 && pdfX <= w.x2 + 2 && pdfY >= w.y1 - 2 && pdfY <= w.y2 + 2) {
		const cx = (w.x1 + w.x2) / 2;
		const cy = (w.y1 + w.y2) / 2;
		const d = Math.hypot(pdfX - cx, pdfY - cy);
		if (d < containedDist) {
			containedDist = d;
			containedBest = w;
		}
	}
	if (containedBest) return containedBest;
	let bestWord = null;
	let bestWeighted = 1e400;
	let bestEuclidean = 1e400;
	for (const w of words) {
		const dx = pdfX < w.x1 ? w.x1 - pdfX : pdfX > w.x2 ? pdfX - w.x2 : 0;
		const dy = pdfY < w.y1 ? w.y1 - pdfY : pdfY > w.y2 ? pdfY - w.y2 : 0;
		const euclidean = Math.hypot(dx, dy);
		const weighted = Math.hypot(dx, dy * 1.45);
		if (weighted < bestWeighted) {
			bestWeighted = weighted;
			bestEuclidean = euclidean;
			bestWord = w;
		}
	}
	if (!bestWord || bestEuclidean > maxDistancePt) return null;
	return bestWord;
}
/**
* Computes the merged per-line highlight quads, clean de-hyphenated passage text,
* and start/end drag handle anchors for a reading-order word range `[anchorIndex..focusIndex]`.
* Automatically normalizes reversed ranges so dragging Start past End (or vice versa) is seamless.
*/
function computeCustomSelectionDraft(words, anchorIndex, focusIndex) {
	if (words.length === 0) return null;
	const clampedA = Math.max(0, Math.min(words.length - 1, anchorIndex));
	const clampedB = Math.max(0, Math.min(words.length - 1, focusIndex));
	const startIndex = Math.min(clampedA, clampedB);
	const endIndex = Math.max(clampedA, clampedB);
	const slice = words.slice(startIndex, endIndex + 1);
	if (slice.length === 0) return null;
	let text = "";
	let prev = null;
	for (const w of slice) {
		if (!prev) text = w.text;
		else if (w.lineIndex === prev.lineIndex && w.column === prev.column) text += " " + w.text;
		else if (text.endsWith("-") && !text.endsWith(" -") && /^[a-z]/.test(w.text)) text = text.slice(0, -1) + w.text;
		else text += " " + w.text;
		prev = w;
	}
	const cleanText = text.replace(/\s+/g, " ").trim();
	if (!cleanText) return null;
	const perLineRects = [];
	let curRect = null;
	let curLine = -1;
	let curCol = 0;
	for (const w of slice) if (curRect && w.lineIndex === curLine && w.column === curCol) curRect = {
		x1: Math.min(curRect.x1, w.x1),
		y1: Math.min(curRect.y1, w.y1),
		x2: Math.max(curRect.x2, w.x2),
		y2: Math.max(curRect.y2, w.y2)
	};
	else {
		if (curRect) perLineRects.push(curRect);
		curRect = {
			x1: w.x1,
			y1: w.y1,
			x2: w.x2,
			y2: w.y2
		};
		curLine = w.lineIndex;
		curCol = w.column;
	}
	if (curRect) perLineRects.push(curRect);
	const rects = normalizeHighlightRects(perLineRects);
	if (rects.length === 0) return null;
	const first = slice[0];
	const last = slice[slice.length - 1];
	return {
		startIndex,
		endIndex,
		text: cleanText,
		rects,
		startHandle: {
			x: first.x1,
			yTop: first.y2,
			yBottom: first.y1
		},
		endHandle: {
			x: last.x2,
			yTop: last.y2,
			yBottom: last.y1
		}
	};
}
/**
* Builds a cached spatial line-band index on top of `buildReadingOrderWords`
* so 60/120Hz handle dragging and 1-swipe highlighting test only 1-3 nearby lines (<0.05ms).
*/
function buildPageWordSpatialIndex(items, pdfWidth, options) {
	const words = buildReadingOrderWords(items, pdfWidth, options);
	if (words.length === 0) return {
		words,
		bands: []
	};
	const bands = [];
	let cur = null;
	for (let i = 0; i < words.length; i++) {
		const w = words[i];
		if (cur && cur.lineIndex === w.lineIndex && cur.column === w.column) {
			if (w.x1 < cur.x1) cur.x1 = w.x1;
			if (w.x2 > cur.x2) cur.x2 = w.x2;
			if (w.y1 < cur.y1) cur.y1 = w.y1;
			if (w.y2 > cur.y2) cur.y2 = w.y2;
			cur.midY = (cur.y1 + cur.y2) / 2;
			cur.endIdx = i;
		} else {
			if (cur) bands.push(cur);
			cur = {
				lineIndex: w.lineIndex,
				column: w.column,
				x1: w.x1,
				x2: w.x2,
				y1: w.y1,
				y2: w.y2,
				midY: (w.y1 + w.y2) / 2,
				startIdx: i,
				endIdx: i
			};
		}
	}
	if (cur) bands.push(cur);
	return {
		words,
		bands
	};
}
/**
* Fast band-pruned word hit-tester for 60/120Hz touch/pointer drag loops.
* Produces identical nearest-word accuracy to `hitTestWordAtPdfPoint` while pruning
* distant horizontal line bands before inspecting individual words.
*/
function hitTestWordFast(index, pdfX, pdfY, options) {
	const { words, bands } = index;
	if (words.length === 0 || bands.length === 0) return null;
	const maxDistancePt = options?.maxDistancePt ?? 30;
	let containedBest = null;
	let containedDist = 1e400;
	for (let b = 0; b < bands.length; b++) {
		const band = bands[b];
		if (pdfY < band.y1 - 2 || pdfY > band.y2 + 2) continue;
		if (pdfX < band.x1 - 2 || pdfX > band.x2 + 2) continue;
		for (let i = band.startIdx; i <= band.endIdx; i++) {
			const w = words[i];
			if (pdfX >= w.x1 - 2 && pdfX <= w.x2 + 2 && pdfY >= w.y1 - 2 && pdfY <= w.y2 + 2) {
				const cx = (w.x1 + w.x2) * .5;
				const cy = (w.y1 + w.y2) * .5;
				const d = Math.hypot(pdfX - cx, pdfY - cy);
				if (d < containedDist) {
					containedDist = d;
					containedBest = w;
				}
			}
		}
	}
	if (containedBest) return containedBest;
	let bestWord = null;
	let bestWeighted = 1e400;
	let bestEuclidean = 1e400;
	for (let b = 0; b < bands.length; b++) {
		const band = bands[b];
		const bandDy = pdfY < band.y1 ? band.y1 - pdfY : pdfY > band.y2 ? pdfY - band.y2 : 0;
		if (bandDy > maxDistancePt || bandDy * 1.45 >= bestWeighted) continue;
		const bandDx = pdfX < band.x1 ? band.x1 - pdfX : pdfX > band.x2 ? pdfX - band.x2 : 0;
		if (bandDx > maxDistancePt) continue;
		if (Math.hypot(bandDx, bandDy * 1.45) >= bestWeighted) continue;
		for (let i = band.startIdx; i <= band.endIdx; i++) {
			const w = words[i];
			const dx = pdfX < w.x1 ? w.x1 - pdfX : pdfX > w.x2 ? pdfX - w.x2 : 0;
			const dy = pdfY < w.y1 ? w.y1 - pdfY : pdfY > w.y2 ? pdfY - w.y2 : 0;
			const weighted = Math.hypot(dx, dy * 1.45);
			if (weighted < bestWeighted) {
				const euclidean = Math.hypot(dx, dy);
				bestWeighted = weighted;
				bestEuclidean = euclidean;
				bestWord = w;
			}
		}
	}
	if (!bestWord || bestEuclidean > maxDistancePt) return null;
	return bestWord;
}
/**
* Lightweight zero-string-allocation geometry calculator for 60/120fps drag frames.
* Only builds merged per-line quads + handle anchors; text extraction runs once on release.
*/
function computeSelectionPreviewGeometry(words, anchorIndex, focusIndex) {
	if (words.length === 0) return null;
	const maxIdx = words.length - 1;
	const a = anchorIndex < 0 ? 0 : anchorIndex > maxIdx ? maxIdx : anchorIndex;
	const b = focusIndex < 0 ? 0 : focusIndex > maxIdx ? maxIdx : focusIndex;
	const startIndex = a <= b ? a : b;
	const endIndex = a <= b ? b : a;
	const rects = [];
	let curX1 = 0;
	let curY1 = 0;
	let curX2 = 0;
	let curY2 = 0;
	let curLine = -1;
	let curCol = 0;
	let hasCur = false;
	for (let i = startIndex; i <= endIndex; i++) {
		const w = words[i];
		if (hasCur && w.lineIndex === curLine && w.column === curCol) {
			if (w.x1 < curX1) curX1 = w.x1;
			if (w.y1 < curY1) curY1 = w.y1;
			if (w.x2 > curX2) curX2 = w.x2;
			if (w.y2 > curY2) curY2 = w.y2;
		} else {
			if (hasCur) rects.push({
				x1: curX1,
				y1: curY1,
				x2: curX2,
				y2: curY2
			});
			curX1 = w.x1;
			curY1 = w.y1;
			curX2 = w.x2;
			curY2 = w.y2;
			curLine = w.lineIndex;
			curCol = w.column;
			hasCur = true;
		}
	}
	if (hasCur) rects.push({
		x1: curX1,
		y1: curY1,
		x2: curX2,
		y2: curY2
	});
	if (rects.length === 0) return null;
	const first = words[startIndex];
	const last = words[endIndex];
	return {
		startIndex,
		endIndex,
		rects,
		startHandle: {
			x: first.x1,
			yTop: first.y2,
			yBottom: first.y1
		},
		endHandle: {
			x: last.x2,
			yTop: last.y2,
			yBottom: last.y1
		}
	};
}
/**
* Computes a clamped vertical grab offset (handle line midpoint minus initial finger Y)
* so grabbing a teardrop knob below the baseline keeps the selection caret glued 1:1 to
* the thumb with zero downward jump.
*/
function computeGrabOffsetY(handleAnchorClientY, pointerClientY, maxOffsetPx = 42) {
	const raw = handleAnchorClientY - pointerClientY;
	if (!Number.isFinite(raw)) return 0;
	return Math.max(-maxOffsetPx, Math.min(maxOffsetPx, raw));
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
/**
* Finds all case-insensitive occurrences of `query` inside a page's PDF text spans
* and returns exact PDF user-space highlight bounding rectangles for each match.
*/
function findMatchesInPageTextItems(spans, query, pageNumber) {
	const needle = query.trim().toLowerCase();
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
	const lowerFull = fullText.toLowerCase();
	const matches = [];
	let cursor = 0;
	let matchIndexInPage = 0;
	while (cursor < lowerFull.length) {
		const foundAt = lowerFull.indexOf(needle, cursor);
		if (foundAt < 0) break;
		const foundEnd = foundAt + needle.length;
		const rects = [];
		for (const seg of segments) {
			if (seg.endChar <= foundAt || seg.startChar >= foundEnd) continue;
			const segLen = Math.max(1, seg.endChar - seg.startChar);
			const overlapStart = Math.max(foundAt, seg.startChar) - seg.startChar;
			const overlapEnd = Math.min(foundEnd, seg.endChar) - seg.startChar;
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
			const ctxStart = Math.max(0, foundAt - 32);
			const ctxEnd = Math.min(fullText.length, foundEnd + 42);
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
									behavior: isEinkReader ? "auto" : "smooth"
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
								behavior: isEinkReader ? "auto" : "smooth"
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
									behavior: isEinkReader ? "auto" : "smooth"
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
						page = await pdfDoc.getPage(p);
						const vp = page.getViewport({ scale: 1 });
						const tc = await page.getTextContent();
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
						page?.cleanup();
					}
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
		textItemsVersion,
		textHydratedPage,
		bitmapVersion
	};
}
// src/components/reader/highlightPalette.ts
/**
* 6 curated clinical ink colors calibrated separately for:
* - Daylight White Paper (`mix-blend-mode: multiply` -> black text stays 100% jet-black)
* - OLED Night Paper (`mix-blend-mode: screen` -> white inverted text stays 100% crisp)
* - Underline & Freehand Pen strokes (high-contrast crisp strokes on both surfaces)
*/
var HIGHLIGHT_STYLES = {
	amber: {
		daylightFill: "#F9DF6D",
		nightFill: "#7A6114",
		daylightStroke: "#C2820A",
		nightStroke: "#FACC15",
		swatch: "bg-[#F5D142]",
		label: "Warm Amber"
	},
	sage: {
		daylightFill: "#8CE8BE",
		nightFill: "#1B664C",
		daylightStroke: "#0F766E",
		nightStroke: "#5EEAD4",
		swatch: "bg-[#5AD4A4]",
		label: "Clinical Sage"
	},
	slate: {
		daylightFill: "#93D1FC",
		nightFill: "#1B5585",
		daylightStroke: "#0369A1",
		nightStroke: "#7DD3FC",
		swatch: "bg-[#64B5F6]",
		label: "Cerulean Sky"
	},
	rose: {
		daylightFill: "#FDA4AF",
		nightFill: "#80283D",
		daylightStroke: "#BE123C",
		nightStroke: "#FDA4AF",
		swatch: "bg-[#FB7185]",
		label: "Alert Rose"
	},
	violet: {
		daylightFill: "#CEC1FE",
		nightFill: "#51398C",
		daylightStroke: "#6D28D9",
		nightStroke: "#C4B5FD",
		swatch: "bg-[#A78BFA]",
		label: "Neuro Violet"
	},
	peach: {
		daylightFill: "#FDC489",
		nightFill: "#804519",
		daylightStroke: "#C2410C",
		nightStroke: "#FDBA74",
		swatch: "bg-[#FB923C]",
		label: "Coral Peach"
	}
};
var PEN_WIDTH_OPTIONS = [
	{
		id: "fine",
		label: "Fine",
		widthPdf: 1.5
	},
	{
		id: "medium",
		label: "Med",
		widthPdf: 2.6
	},
	{
		id: "bold",
		label: "Bold",
		widthPdf: 4.2
	}
];
// src/components/reader/ReaderSearchBar.tsx
var import_jsx_runtime = require_jsx_runtime();
var ReaderSearchBar = import_react.memo(({ inputRef, query, scanning, matchCount, activeMatchIdx, onChangeQuery, onStepMatch, onClose, isBottomRow = true }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-testid": "in-doc-search-bar",
		className: `px-3 sm:px-4 py-2 ${isBottomRow ? "rounded-b-2xl" : ""} bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border-t border-slate-200 dark:border-[#1E252D] eink:border-t-[1.5px] eink:border-black eink-dark:border-t-[1.5px] eink-dark:border-white flex items-center gap-2`,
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
						onClose();
					}
				},
				placeholder: "Find term inside this textbook...",
				"aria-label": "Find term inside this textbook",
				className: "flex-1 min-w-[96px] min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-[#1E4D45]/35 dark:focus:ring-[#4DA897]/35 eink:focus:ring-black eink-dark:focus:ring-white"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				"data-testid": "in-doc-search-count",
				className: "font-mono-num text-[11px] text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white whitespace-nowrap max-w-[82px] truncate shrink-0",
				children: scanning ? "Searching..." : matchCount > 0 ? `${activeMatchIdx + 1}/${matchCount}` : query.trim().length >= 2 ? "0 matches" : ""
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-1 shrink-0",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: matchCount === 0,
						onClick: () => onStepMatch(-1),
						"aria-label": "Previous search match",
						className: "min-h-[40px] min-w-[40px] sm:min-h-[44px] sm:min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 disabled:opacity-35",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "w-4 h-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: matchCount === 0,
						onClick: () => onStepMatch(1),
						"aria-label": "Next search match",
						className: "min-h-[40px] min-w-[40px] sm:min-h-[44px] sm:min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 disabled:opacity-35",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-4 h-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						"aria-label": "Close in-document search",
						className: "min-h-[40px] min-w-[40px] sm:min-h-[44px] sm:min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})
				]
			})
		]
	});
});
ReaderSearchBar.displayName = "ReaderSearchBar";
// src/components/reader/ReaderTopBar.tsx
var ReaderTopBar = import_react.memo(({ visible, activeBookId, bookTitle, currentTopic, spreadPair, totalPages, autoCropMargins, columnSnap, reflowMode, showDocSearch, showToc, unsavedAnnotCount, openTabs, allBooks, onSwitchTab, onAddTab, onCloseTab, docSearchInputRef, docSearchQuery, docSearchScanning, docSearchMatchCount, docSearchIdx, onChangeDocSearchQuery, onStepDocSearchMatch, onCloseDocSearch, tool, highlightColor, straightLineHighlight, penSubTool, penStrokeWidth, palmRejection, canUndoAnnot, canRedoAnnot, onBack, onToggleDocSearch, onToggleToc, onOpenSaveSheet, onSelectColor, onToggleStraightLineHighlight, onSelectPenSubTool, onSelectPenStrokeWidth, onUndoAnnot, onRedoAnnot, onTogglePalmRejection, onFinishTool, onMeasuredHeightChange }) => {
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
		className: `absolute top-0 inset-x-0 z-30 pt-safe rounded-b-2xl bg-white/95 dark:bg-[#11161C]/95 eink:bg-white eink-dark:bg-black backdrop-blur-md border-b border-slate-200/90 dark:border-[#1E252D] eink:border-b-[1.5px] eink:border-black eink-dark:border-b-[1.5px] eink-dark:border-white transition-transform duration-200 ease-out ${visible ? "translate-y-0" : "-translate-y-full pointer-events-none"}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "h-[52px] px-2 sm:px-4 flex items-center justify-between gap-1.5 sm:gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1 min-w-0 flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onBack,
						"aria-label": "Return to reading desk",
						className: "min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center rounded-xl text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1C232C] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 transition-colors",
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
					className: "flex items-center gap-0.5 sm:gap-1 shrink-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": "annot-undo-btn",
							disabled: !canUndoAnnot,
							onClick: onUndoAnnot,
							"aria-label": "Undo last annotation",
							title: "Undo annotation",
							className: "min-h-[40px] min-w-[38px] sm:min-h-[44px] sm:min-w-[42px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1C232C] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15 disabled:opacity-30 disabled:pointer-events-none transition-colors",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Undo2, { className: "w-4 h-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": "annot-redo-btn",
							disabled: !canRedoAnnot,
							onClick: onRedoAnnot,
							"aria-label": "Redo annotation",
							title: "Redo annotation",
							className: "min-h-[40px] min-w-[38px] sm:min-h-[44px] sm:min-w-[42px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1C232C] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15 disabled:opacity-30 disabled:pointer-events-none transition-colors",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Redo2, { className: "w-4 h-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onToggleDocSearch,
							"aria-label": "Search inside this textbook",
							"aria-pressed": showDocSearch,
							className: `min-h-[40px] min-w-[38px] sm:min-h-[44px] sm:min-w-[44px] flex items-center justify-center rounded-xl transition-colors ${showDocSearch ? "bg-[#1E4D45]/12 text-[#1E4D45] dark:bg-[#4DA897]/20 dark:text-[#7CD0BF] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black" : "text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1C232C] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15"}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": "reader-toc-btn",
							onClick: onToggleToc,
							"aria-label": "Open textbook table of contents",
							"aria-pressed": showToc,
							className: `min-h-[40px] min-w-[38px] sm:min-h-[44px] sm:min-w-[44px] flex items-center justify-center rounded-xl transition-colors ${showToc ? "bg-[#1E4D45]/12 text-[#1E4D45] dark:bg-[#4DA897]/20 dark:text-[#7CD0BF] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black" : "text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1C232C] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15"}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(List, { className: "w-4 h-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: onOpenSaveSheet,
							"aria-label": unsavedAnnotCount > 0 ? `Save ${unsavedAnnotCount} highlights into PDF` : "Save highlights into PDF",
							className: `inline-flex items-center justify-center gap-1.5 min-h-[40px] min-w-[40px] sm:min-h-[44px] sm:min-w-[44px] px-2.5 sm:px-3.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${unsavedAnnotCount > 0 ? "bg-amber-700/12 text-amber-800 dark:bg-amber-500/18 dark:text-amber-300 eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black border border-amber-600/30 eink:border-black eink-dark:border-white" : "border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1C232C] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15"}`,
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
				className: "relative min-h-[44px] h-[44px] px-2 sm:px-4 py-1 border-t border-slate-100 dark:border-[#1B222A] eink:border-black eink-dark:border-white/40 flex items-center gap-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					role: "tablist",
					"aria-label": "Open textbook volumes",
					className: "flex-1 min-w-0 flex items-center gap-1.5 overflow-x-auto vade-no-scrollbar h-full",
					children: openTabs.map((tab) => {
						const isActive = tab.bookId === activeBookId;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `group relative h-full inline-flex items-center gap-1 max-w-[200px] sm:max-w-[230px] shrink-0 rounded-xl border transition-colors ${isActive ? "border-[#1E4D45]/35 dark:border-[#4DA897]/45 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[#1E4D45]/[0.08] dark:bg-[#4DA897]/15 eink:bg-black eink-dark:bg-white text-slate-900 dark:text-white eink:text-white eink-dark:text-black" : "border-transparent text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 hover:bg-slate-100/80 dark:hover:bg-[#1C232C] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15 hover:text-slate-900 dark:hover:text-slate-100"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								role: "tab",
								"aria-selected": isActive,
								"data-testid": `reader-tab-${tab.bookId}`,
								onClick: () => {
									if (!isActive) onSwitchTab?.(tab.bookId);
								},
								className: "h-full pl-2.5 pr-1 flex items-center gap-1.5 min-w-0 text-left text-[11px] font-medium",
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
								className: "min-w-[36px] min-h-[36px] mr-0.5 rounded-xl flex items-center justify-center opacity-70 hover:opacity-100 hover:bg-slate-200/70 dark:hover:bg-white/10 eink:hover:bg-neutral-200 eink-dark:hover:bg-white/15 shrink-0",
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
						className: `min-h-[38px] sm:min-h-[34px] px-2.5 rounded-xl inline-flex items-center gap-1 text-[11px] font-medium transition-colors whitespace-nowrap ${showVolumePicker ? "bg-[#1E4D45]/12 text-[#1E4D45] dark:bg-[#4DA897]/20 dark:text-[#7CD0BF] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black" : "text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1C232C]"}`,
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
						className: "absolute right-0 top-[calc(100%+6px)] z-50 w-72 max-w-[calc(100vw-20px)] max-h-[min(300px,calc(var(--vade-vv-height,100dvh)-120px))] overflow-y-auto rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white shadow-2xl p-1.5 vade-popover-in",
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
							className: "w-full min-h-[44px] px-2.5 py-2 rounded-xl flex items-center gap-2.5 text-left hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15 transition-colors",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
								className: "w-4 h-4 shrink-0 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white",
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
				onChangeQuery: onChangeDocSearchQuery,
				onStepMatch: onStepDocSearchMatch,
				onClose: onCloseDocSearch,
				isBottomRow: tool === "read"
			}),
			tool !== "read" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				"data-testid": "pdf-tool-subbar",
				className: "px-3 sm:px-4 py-2 rounded-b-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border-t border-slate-200 dark:border-[#1E252D] eink:border-black eink-dark:border-white flex flex-wrap items-center justify-between gap-2 text-xs",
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
							className: `inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-xl border text-[11px] font-medium transition-colors whitespace-nowrap ${straightLineHighlight ? "border-[#1E4D45] bg-[#1E4D45]/10 text-[#1E4D45] dark:border-[#4DA897] dark:bg-[#4DA897]/18 dark:text-[#7CD0BF] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white" : "border-slate-200 dark:border-[#2A333E] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, {
								className: "w-3 h-3",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Straight Line" })]
						}),
						tool === "pen" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1 pl-1.5 border-l border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white/50 flex-wrap",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"aria-pressed": penSubTool === "draw",
									"aria-label": "Pen draw mode",
									onClick: () => onSelectPenSubTool("draw"),
									className: `inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-xl text-[11px] font-medium transition-colors ${penSubTool === "draw" ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black" : "text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F]"}`,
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
									className: `inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-xl text-[11px] font-medium transition-colors ${penSubTool === "erase" ? "bg-rose-600 text-white eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black" : "text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F]"}`,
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
									className: `min-h-[36px] px-2.5 rounded-xl text-[11px] font-medium transition-colors ${penStrokeWidth === opt.widthPdf ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black" : "text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F]"}`,
									children: opt.label
								}, opt.id))
							]
						}),
						!reflowMode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"aria-pressed": palmRejection,
							"data-testid": "palm-rejection-toggle",
							onClick: onTogglePalmRejection,
							className: `inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-xl border text-[11px] font-medium transition-colors whitespace-nowrap ${palmRejection ? "border-[#1E4D45] bg-[#1E4D45]/10 text-[#1E4D45] dark:border-[#4DA897] dark:bg-[#4DA897]/18 dark:text-[#7CD0BF] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white" : "border-slate-200 dark:border-[#2A333E] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hand, {
								className: "w-3 h-3",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: palmRejection ? "Stylus Only" : "Palm Guard" })]
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-medium text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white",
					children: "Drag a box over any diagram or table to snip & place occlusion masks."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"data-testid": "tool-subbar-done",
					onClick: onFinishTool,
					className: "min-h-[36px] px-3 rounded-xl bg-slate-100 dark:bg-[#1F2731] eink:bg-black eink-dark:bg-white text-slate-700 dark:text-slate-200 eink:text-white eink-dark:text-black font-semibold shrink-0 whitespace-nowrap",
					children: "Done"
				})]
			})
		]
	});
});
ReaderTopBar.displayName = "ReaderTopBar";
// src/components/reader/ReaderAnnotationLayer.tsx
/**
* Isolated, memoized SVG + Links annotation layer.
* Keeps pointer-move ink strokes & highlight taps decoupled from ReaderTopBar, TOC,
* and bottom dock state so stylus/finger drawing stays smooth on mid-range tablets and E-Ink.
*/
var ReaderAnnotationLayer = import_react.memo(({ pageViewport, annotations, searchMatches, activeSearchMatchId, pageLinks, liveInkStroke, highlightColor, penStrokeWidth, tool, isEinkReader, isDarkEink = false, nightPaper, onSelectAnnotation, onActivatePdfLink }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
			"data-testid": "pdf-highlight-svg",
			width: pageViewport.width,
			height: pageViewport.height,
			viewBox: `0 0 ${pageViewport.width} ${pageViewport.height}`,
			className: "absolute inset-0 z-10 pointer-events-none",
			style: { mixBlendMode: nightPaper || isDarkEink ? "screen" : "multiply" },
			children: annotations.filter((ann) => ann.kind === "highlight").map((ann) => {
				const styleInfo = HIGHLIGHT_STYLES[ann.color] ?? HIGHLIGHT_STYLES.amber;
				const einkStyle = getEinkHighlightStyle(ann.color, isDarkEink);
				const mergedRects = normalizeHighlightRects(ann.rects);
				const fillColor = isEinkReader ? einkStyle.fill : nightPaper ? styleInfo.nightFill : styleInfo.daylightFill;
				const groupOpacity = isEinkReader ? einkStyle.opacity : nightPaper ? .78 : .72;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
					"data-testid": "pdf-highlight-group",
					"data-annotation-id": ann.id,
					"data-annotation-color": ann.color,
					opacity: groupOpacity,
					className: tool === "read" ? "pointer-events-auto cursor-pointer" : "pointer-events-none",
					onClick: (e) => {
						e.stopPropagation();
						onSelectAnnotation(ann.id);
					},
					children: mergedRects.map((rc, idx) => {
						const left = rc.x1 * pageViewport.scale;
						const top = (pageViewport.pdfHeight - rc.y2) * pageViewport.scale;
						const width = Math.max(6, (rc.x2 - rc.x1) * pageViewport.scale);
						const height = Math.max(6, (rc.y2 - rc.y1) * pageViewport.scale);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: left,
							y: top,
							width,
							height,
							rx: 2,
							ry: 2,
							fill: fillColor
						}, `${ann.id}_${idx}`);
					})
				}, ann.id);
			})
		}),
		searchMatches.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
			"data-testid": "pdf-search-match-svg",
			width: pageViewport.width,
			height: pageViewport.height,
			viewBox: `0 0 ${pageViewport.width} ${pageViewport.height}`,
			className: "absolute inset-0 z-14 pointer-events-none",
			children: searchMatches.map((m) => {
				const isActive = activeSearchMatchId === m.id;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
					"data-testid": "in-doc-search-match",
					"data-active-match": isActive ? "true" : "false",
					children: m.rects.map((rc, rIdx) => {
						const left = rc.x1 * pageViewport.scale;
						const top = (pageViewport.pdfHeight - rc.y2) * pageViewport.scale;
						const width = Math.max(6, (rc.x2 - rc.x1) * pageViewport.scale);
						const height = Math.max(8, (rc.y2 - rc.y1) * pageViewport.scale);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: left - 1,
							y: top - 1,
							width: width + 2,
							height: height + 2,
							rx: 2,
							fill: isDarkEink ? isActive ? "rgba(255,255,255,0.34)" : "rgba(255,255,255,0.16)" : isEinkReader ? isActive ? "rgba(0,0,0,0.22)" : "rgba(0,0,0,0.08)" : isActive ? "rgba(245, 158, 11, 0.42)" : "rgba(250, 204, 21, 0.24)",
							stroke: isDarkEink ? "#FFFFFF" : isEinkReader ? "#000000" : isActive ? "#D97706" : "#CA8A04",
							strokeWidth: isActive ? 2 : 1
						}, `${m.id}_${rIdx}`);
					})
				}, m.id);
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			"data-testid": "pdf-ink-underline-svg",
			width: pageViewport.width,
			height: pageViewport.height,
			viewBox: `0 0 ${pageViewport.width} ${pageViewport.height}`,
			className: "absolute inset-0 z-15 pointer-events-none",
			children: [
				annotations.filter((ann) => ann.kind === "underline").map((ann) => {
					const styleInfo = HIGHLIGHT_STYLES[ann.color] ?? HIGHLIGHT_STYLES.amber;
					const strokeColor = isEinkReader ? getEinkHighlightStyle(ann.color, isDarkEink).stroke : nightPaper ? styleInfo.nightStroke : styleInfo.daylightStroke;
					const mergedRects = normalizeHighlightRects(ann.rects);
					const sw = Math.max(1.8, 1.9 * pageViewport.scale);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
						"data-testid": "pdf-underline-group",
						"data-annotation-id": ann.id,
						className: tool === "read" ? "pointer-events-auto cursor-pointer" : "pointer-events-none",
						onClick: (e) => {
							e.stopPropagation();
							onSelectAnnotation(ann.id);
						},
						children: mergedRects.map((rc, idx) => {
							const x1 = rc.x1 * pageViewport.scale;
							const x2 = Math.max(x1 + 6, rc.x2 * pageViewport.scale);
							const yBottom = (pageViewport.pdfHeight - rc.y1) * pageViewport.scale + 1;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1,
								y1: yBottom,
								x2,
								y2: yBottom,
								stroke: "transparent",
								strokeWidth: 14
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1,
								y1: yBottom,
								x2,
								y2: yBottom,
								stroke: strokeColor,
								strokeWidth: sw,
								strokeLinecap: "round"
							})] }, `${ann.id}_ul_${idx}`);
						})
					}, ann.id);
				}),
				annotations.filter((ann) => Boolean(ann.noteText) && ann.rects.length > 0).map((ann) => {
					const first = ann.rects[0];
					const cx = Math.min(pageViewport.width - 8, first.x2 * pageViewport.scale + 4);
					const cy = Math.max(8, (pageViewport.pdfHeight - first.y2) * pageViewport.scale + 4);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx,
						cy,
						r: 4.5,
						fill: isDarkEink ? "#FFFFFF" : isEinkReader ? "#000000" : "#1E4D45",
						stroke: isDarkEink ? "#000000" : "#FFFFFF",
						strokeWidth: 1.5,
						className: tool === "read" ? "pointer-events-auto cursor-pointer" : "pointer-events-none",
						onClick: (e) => {
							e.stopPropagation();
							onSelectAnnotation(ann.id);
						}
					}, `${ann.id}_note_dot`);
				}),
				annotations.filter((ann) => ann.kind === "ink" && ann.strokes && ann.strokes.length > 0).map((ann) => {
					const styleInfo = HIGHLIGHT_STYLES[ann.color] ?? HIGHLIGHT_STYLES.amber;
					const strokeColor = isEinkReader ? getEinkHighlightStyle(ann.color, isDarkEink).stroke : nightPaper ? styleInfo.nightStroke : styleInfo.daylightStroke;
					const sw = computePressureStrokeWidth(ann.strokeWidth ?? 2.2, pageViewport.scale);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
						"data-testid": "pdf-ink-group",
						"data-annotation-id": ann.id,
						className: tool === "read" ? "pointer-events-auto cursor-pointer" : "pointer-events-none",
						onClick: (e) => {
							e.stopPropagation();
							onSelectAnnotation(ann.id);
						},
						children: ann.strokes.map((stroke, idx) => {
							const d = inkStrokeToSvgPath(stroke, pageViewport.pdfHeight, pageViewport.scale);
							if (!d) return null;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d,
								fill: "none",
								stroke: "transparent",
								strokeWidth: Math.max(14, sw + 10),
								strokeLinecap: "round",
								strokeLinejoin: "round"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d,
								fill: "none",
								stroke: strokeColor,
								strokeWidth: sw,
								strokeLinecap: "round",
								strokeLinejoin: "round",
								opacity: .94
							})] }, `${ann.id}_st_${idx}`);
						})
					}, ann.id);
				}),
				liveInkStroke && liveInkStroke.length >= 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					"data-testid": "pdf-live-ink-path",
					d: inkStrokeToSvgPath(liveInkStroke, pageViewport.pdfHeight, pageViewport.scale),
					fill: "none",
					stroke: isEinkReader ? getEinkHighlightStyle(highlightColor, isDarkEink).stroke : nightPaper ? HIGHLIGHT_STYLES[highlightColor].nightStroke : HIGHLIGHT_STYLES[highlightColor].daylightStroke,
					strokeWidth: computePressureStrokeWidth(penStrokeWidth, pageViewport.scale),
					strokeLinecap: "round",
					strokeLinejoin: "round",
					opacity: .9
				})
			]
		}),
		pageLinks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			"data-testid": "pdf-links-layer",
			"data-links-active": tool === "read" ? "true" : "false",
			className: "absolute inset-0 z-[18] pointer-events-none",
			children: pageLinks.map((link) => {
				const box = projectPdfLinkRectToViewport(link.rect, pageViewport.pdfWidth, pageViewport.pdfHeight, pageViewport.width, pageViewport.height);
				if (!box) return null;
				const interactiveClass = tool === "read" ? "pointer-events-auto cursor-pointer" : "pointer-events-none";
				const visualClass = isDarkEink ? "border-b border-dotted border-white/80 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white" : isEinkReader ? "border-b border-dotted border-black/75 hover:bg-black/10 focus-visible:outline-2 focus-visible:outline-black" : nightPaper ? "border-b border-dotted border-[#66BFAF]/50 hover:bg-[#4DA897]/18 focus-visible:outline-2 focus-visible:outline-[#66BFAF]" : "border-b border-dotted border-[#1E4D45]/40 hover:bg-[#1E4D45]/12 focus-visible:outline-2 focus-visible:outline-[#1E4D45]";
				if (link.kind === "external" && link.url) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: link.url,
					target: "_blank",
					rel: "noopener noreferrer",
					"data-testid": "pdf-external-link",
					"data-link-kind": "external",
					"aria-label": link.label,
					title: link.label,
					onClick: (e) => {
						e.stopPropagation();
						const sel = window.getSelection();
						if (sel && !sel.isCollapsed && sel.toString().trim().length > 0) e.preventDefault();
					},
					className: `absolute block rounded-[2px] transition-colors ${interactiveClass} ${visualClass}`,
					style: {
						left: `${box.left}px`,
						top: `${box.top}px`,
						width: `${box.width}px`,
						height: `${box.height}px`
					}
				}, link.id);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"data-testid": "pdf-internal-link",
					"data-link-kind": link.kind,
					"data-target-page": link.targetPage ?? "",
					"aria-label": link.label,
					title: link.label,
					tabIndex: tool === "read" ? 0 : -1,
					onClick: (e) => {
						e.stopPropagation();
						const sel = window.getSelection();
						if (sel && !sel.isCollapsed && sel.toString().trim().length > 0) return;
						onActivatePdfLink(link);
					},
					className: `absolute block rounded-[2px] bg-transparent transition-colors ${interactiveClass} ${visualClass}`,
					style: {
						left: `${box.left}px`,
						top: `${box.top}px`,
						width: `${box.width}px`,
						height: `${box.height}px`
					}
				}, link.id);
			})
		})
	] });
});
ReaderAnnotationLayer.displayName = "ReaderAnnotationLayer";
// src/components/reader/ReaderSelectionOverlay.tsx
var import_react_dom = require_react_dom();
var SVG_NS = "http://www.w3.org/2000/svg";
var LOUPE_CSS_W = 120;
var LOUPE_CSS_H = 54;
var LOUPE_ZOOM = 1.65;
/**
* Isolated 60fps imperative direct-DOM PDF text selection overlay + 1.65x Canvas Thumb Magnifier Loupe.
*
* Key architectural guarantees:
* 1. ZERO React re-renders during pointermove (SVG rects, handle transforms, and canvas loupe
*    all mutate imperatively inside requestAnimationFrame).
* 2. Static `touch-action: none` on handles + `setPointerCapture` + initial vertical grab offset
*    eliminate Android WebView scroll hijacking and downward line-jump drift.
* 3. Supports both double-tap Read-mode teardrop handles and instant 1-swipe Highlight/Underline mode.
*/
var ReaderSelectionOverlay = import_react.memo((0, import_react.forwardRef)(({ pageViewport, pageContainerRef, pdfCanvasRef, getSpatialIndex, highlightColor, isEinkReader, isDarkEink = false, nightPaper, onSelectionCommit, onSwipeAnnotationCommit, onDraggingChange }, ref) => {
	const quadsGroupRef = (0, import_react.useRef)(null);
	const handlesSvgRef = (0, import_react.useRef)(null);
	const startGroupRef = (0, import_react.useRef)(null);
	const endGroupRef = (0, import_react.useRef)(null);
	const startStemHaloRef = (0, import_react.useRef)(null);
	const startStemRef = (0, import_react.useRef)(null);
	const startTeardropRef = (0, import_react.useRef)(null);
	const endStemHaloRef = (0, import_react.useRef)(null);
	const endStemRef = (0, import_react.useRef)(null);
	const endTeardropRef = (0, import_react.useRef)(null);
	const loupeWrapRef = (0, import_react.useRef)(null);
	const loupeCanvasRef = (0, import_react.useRef)(null);
	const rectPoolRef = (0, import_react.useRef)([]);
	const selectionRef = (0, import_react.useRef)(null);
	const swipeRef = (0, import_react.useRef)(null);
	const isDraggingRef = (0, import_react.useRef)(false);
	const handleDragCleanupRef = (0, import_react.useRef)(null);
	const viewportRef = (0, import_react.useRef)(pageViewport);
	viewportRef.current = pageViewport;
	const colorRef = (0, import_react.useRef)(highlightColor);
	colorRef.current = highlightColor;
	const themeRef = (0, import_react.useRef)({
		isEinkReader,
		isDarkEink,
		nightPaper
	});
	themeRef.current = {
		isEinkReader,
		isDarkEink,
		nightPaper
	};
	const callbacksRef = (0, import_react.useRef)({
		onSelectionCommit,
		onSwipeAnnotationCommit,
		onDraggingChange
	});
	callbacksRef.current = {
		onSelectionCommit,
		onSwipeAnnotationCommit,
		onDraggingChange
	};
	const resolveStyleTokens = (0, import_react.useCallback)(() => {
		const col = colorRef.current;
		const { isEinkReader: eink, isDarkEink: darkEink, nightPaper: night } = themeRef.current;
		const styleInfo = HIGHLIGHT_STYLES[col] ?? HIGHLIGHT_STYLES.amber;
		const einkStyle = getEinkHighlightStyle(col, darkEink);
		return {
			fill: eink ? einkStyle.fill : night ? styleInfo.nightFill : styleInfo.daylightFill,
			stroke: eink ? darkEink ? "#FFFFFF" : "#000000" : night ? styleInfo.nightStroke : styleInfo.daylightStroke,
			opacity: eink ? "0.45" : night ? "0.62" : "0.56"
		};
	}, []);
	const hideLoupe = (0, import_react.useCallback)(() => {
		const wrap = loupeWrapRef.current;
		if (wrap) {
			wrap.style.display = "none";
			wrap.setAttribute("data-visible", "false");
		}
	}, []);
	const computeViewportBoundsForRects = (0, import_react.useCallback)((rects) => {
		const containerEl = pageContainerRef.current;
		const vp = viewportRef.current;
		if (!containerEl || rects.length === 0) return void 0;
		const cRect = containerEl.getBoundingClientRect();
		let minX = 1e400;
		let minY = 1e400;
		let maxX = -1e400;
		let maxY = -1e400;
		for (const rc of rects) {
			const left = cRect.left + rc.x1 * vp.scale;
			const right = cRect.left + rc.x2 * vp.scale;
			const top = cRect.top + (vp.pdfHeight - rc.y2) * vp.scale;
			const bottom = cRect.top + (vp.pdfHeight - rc.y1) * vp.scale;
			if (left < minX) minX = left;
			if (right > maxX) maxX = right;
			if (top < minY) minY = top;
			if (bottom > maxY) maxY = bottom;
		}
		if (!Number.isFinite(minX) || !Number.isFinite(minY)) return void 0;
		const w = Math.max(1, maxX - minX);
		const h = Math.max(1, maxY - minY);
		if (typeof DOMRect !== "undefined") return new DOMRect(minX, minY, w, h);
		return {
			x: minX,
			y: minY,
			width: w,
			height: h,
			top: minY,
			left: minX,
			right: maxX,
			bottom: maxY,
			toJSON: () => ({
				x: minX,
				y: minY,
				width: w,
				height: h
			})
		};
	}, [pageContainerRef]);
	const paintLoupe = (0, import_react.useCallback)((anchorClientX, anchorClientY, focusPdfX, focusPdfY) => {
		const { isEinkReader: eink } = themeRef.current;
		const wrap = loupeWrapRef.current;
		const loupeCanvas = loupeCanvasRef.current;
		const srcCanvas = pdfCanvasRef.current;
		const vp = viewportRef.current;
		if (eink || !wrap || !loupeCanvas || !srcCanvas || srcCanvas.width === 0 || srcCanvas.height === 0) {
			hideLoupe();
			return;
		}
		const ctx = loupeCanvas.getContext("2d");
		if (!ctx) return;
		const vw = typeof window !== "undefined" ? window.innerWidth : 400;
		const lx = Math.max(12, Math.min(vw - LOUPE_CSS_W - 12, Math.round(anchorClientX - LOUPE_CSS_W / 2)));
		const preferredTop = Math.round(anchorClientY - LOUPE_CSS_H - 42);
		const ly = preferredTop >= 14 ? preferredTop : Math.round(anchorClientY + 34);
		wrap.style.display = "block";
		wrap.style.transform = `translate3d(${lx}px, ${ly}px, 0)`;
		wrap.setAttribute("data-visible", "true");
		const dprX = srcCanvas.width / Math.max(1, vp.width);
		const dprY = srcCanvas.height / Math.max(1, vp.height);
		const focusCssX = focusPdfX * vp.scale;
		const focusCssY = (vp.pdfHeight - focusPdfY) * vp.scale;
		const srcCenterX = focusCssX * dprX;
		const srcCenterY = focusCssY * dprY;
		const srcW = LOUPE_CSS_W / LOUPE_ZOOM * dprX;
		const srcH = LOUPE_CSS_H / LOUPE_ZOOM * dprY;
		const sx = srcCenterX - srcW / 2;
		const sy = srcCenterY - srcH / 2;
		ctx.save();
		ctx.fillStyle = "#FFFFFF";
		ctx.fillRect(0, 0, loupeCanvas.width, loupeCanvas.height);
		ctx.imageSmoothingEnabled = true;
		ctx.drawImage(srcCanvas, sx, sy, srcW, srcH, 0, 0, loupeCanvas.width, loupeCanvas.height);
		ctx.restore();
	}, [hideLoupe, pdfCanvasRef]);
	const paintGeometry = (0, import_react.useCallback)((geometry, options) => {
		const group = quadsGroupRef.current;
		const handlesSvg = handlesSvgRef.current;
		const vp = viewportRef.current;
		if (!group || !geometry || geometry.rects.length === 0) {
			const pool = rectPoolRef.current;
			for (let i = 0; i < pool.length; i++) pool[i].style.display = "none";
			if (group) group.setAttribute("data-active-count", "0");
			if (handlesSvg) handlesSvg.style.display = "none";
			return;
		}
		const { fill, stroke, opacity } = resolveStyleTokens();
		const pool = rectPoolRef.current;
		const count = geometry.rects.length;
		while (pool.length < count) {
			const el = document.createElementNS(SVG_NS, "rect");
			el.setAttribute("data-testid", "pdf-custom-selection-rect");
			el.setAttribute("rx", "2");
			el.setAttribute("ry", "2");
			group.appendChild(el);
			pool.push(el);
		}
		for (let i = 0; i < count; i++) {
			const rc = geometry.rects[i];
			const el = pool[i];
			const left = rc.x1 * vp.scale;
			const top = (vp.pdfHeight - rc.y2) * vp.scale;
			const width = Math.max(4, (rc.x2 - rc.x1) * vp.scale);
			const height = Math.max(6, (rc.y2 - rc.y1) * vp.scale);
			el.style.display = "";
			if (options.kind === "underline") {
				const barH = Math.max(2.2, Math.min(3.5, vp.scale * 2.1));
				el.setAttribute("x", left.toFixed(1));
				el.setAttribute("y", (top + height - barH * .7).toFixed(1));
				el.setAttribute("width", width.toFixed(1));
				el.setAttribute("height", barH.toFixed(1));
				el.setAttribute("fill", stroke);
				el.setAttribute("opacity", "0.92");
			} else {
				el.setAttribute("x", left.toFixed(1));
				el.setAttribute("y", top.toFixed(1));
				el.setAttribute("width", width.toFixed(1));
				el.setAttribute("height", height.toFixed(1));
				el.setAttribute("fill", fill);
				el.setAttribute("opacity", opacity);
			}
		}
		for (let i = count; i < pool.length; i++) pool[i].style.display = "none";
		group.setAttribute("data-active-count", String(count));
		if (!handlesSvg) return;
		if (!options.showHandles) {
			handlesSvg.style.display = "none";
			return;
		}
		handlesSvg.style.display = "";
		const sx = geometry.startHandle.x * vp.scale;
		const sTop = (vp.pdfHeight - geometry.startHandle.yTop) * vp.scale;
		const sBot = (vp.pdfHeight - geometry.startHandle.yBottom) * vp.scale;
		const sStemLen = Math.max(8, sBot - sTop);
		const ex = geometry.endHandle.x * vp.scale;
		const eTop = (vp.pdfHeight - geometry.endHandle.yTop) * vp.scale;
		const eBot = (vp.pdfHeight - geometry.endHandle.yBottom) * vp.scale;
		const eStemLen = Math.max(8, eBot - eTop);
		if (startGroupRef.current) {
			startGroupRef.current.setAttribute("transform", `translate(${sx.toFixed(1)}, ${sBot.toFixed(1)})`);
			startGroupRef.current.setAttribute("data-active", options.activeHandle === "start" ? "true" : "false");
		}
		if (startStemHaloRef.current) startStemHaloRef.current.setAttribute("y1", (-sStemLen).toFixed(1));
		if (startStemRef.current) startStemRef.current.setAttribute("y1", (-sStemLen).toFixed(1));
		if (startTeardropRef.current) startTeardropRef.current.setAttribute("transform", options.activeHandle === "start" ? "translate(-5 10) scale(1.16) translate(5 -10)" : "");
		if (endGroupRef.current) {
			endGroupRef.current.setAttribute("transform", `translate(${ex.toFixed(1)}, ${eBot.toFixed(1)})`);
			endGroupRef.current.setAttribute("data-active", options.activeHandle === "end" ? "true" : "false");
		}
		if (endStemHaloRef.current) endStemHaloRef.current.setAttribute("y1", (-eStemLen).toFixed(1));
		if (endStemRef.current) endStemRef.current.setAttribute("y1", (-eStemLen).toFixed(1));
		if (endTeardropRef.current) endTeardropRef.current.setAttribute("transform", options.activeHandle === "end" ? "translate(5 10) scale(1.16) translate(-5 -10)" : "");
	}, [resolveStyleTokens]);
	(0, import_react.useEffect)(() => {
		if (selectionRef.current) paintGeometry(selectionRef.current.geometry, {
			kind: selectionRef.current.kind,
			showHandles: true,
			activeHandle: null
		});
		else if (swipeRef.current) paintGeometry(swipeRef.current.geometry, {
			kind: swipeRef.current.kind,
			showHandles: false
		});
	}, [
		highlightColor,
		isEinkReader,
		isDarkEink,
		nightPaper,
		pageViewport,
		paintGeometry
	]);
	const clearAll = (0, import_react.useCallback)(() => {
		handleDragCleanupRef.current?.();
		handleDragCleanupRef.current = null;
		if (swipeRef.current?.rafId != null) window.cancelAnimationFrame(swipeRef.current.rafId);
		swipeRef.current = null;
		selectionRef.current = null;
		const wasDragging = isDraggingRef.current;
		isDraggingRef.current = false;
		hideLoupe();
		paintGeometry(null, {
			kind: "highlight",
			showHandles: false
		});
		if (wasDragging) callbacksRef.current.onDraggingChange(false);
	}, [hideLoupe, paintGeometry]);
	(0, import_react.useEffect)(() => {
		return () => {
			handleDragCleanupRef.current?.();
			handleDragCleanupRef.current = null;
			if (swipeRef.current?.rafId != null) window.cancelAnimationFrame(swipeRef.current.rafId);
		};
	}, []);
	const handleTeardropPointerDown = (0, import_react.useCallback)((handle, e) => {
		e.stopPropagation();
		e.preventDefault();
		const sel = selectionRef.current;
		const containerEl = pageContainerRef.current;
		const vp = viewportRef.current;
		if (!sel || !containerEl) return;
		handleDragCleanupRef.current?.();
		handleDragCleanupRef.current = null;
		const targetEl = e.currentTarget;
		const pointerId = e.pointerId;
		try {
			targetEl.setPointerCapture(pointerId);
		} catch {}
		const cachedRect = containerEl.getBoundingClientRect();
		const spatial = sel.spatial;
		const fixedIndex = handle === "start" ? sel.geometry.endIndex : sel.geometry.startIndex;
		let currentFocus = handle === "start" ? sel.geometry.startIndex : sel.geometry.endIndex;
		let currentGeometry = sel.geometry;
		const activeAnchor = handle === "start" ? currentGeometry.startHandle : currentGeometry.endHandle;
		const anchorMidPdfY = (activeAnchor.yTop + activeAnchor.yBottom) * .5;
		const grabOffsetY = computeGrabOffsetY(cachedRect.top + (vp.pdfHeight - anchorMidPdfY) * vp.scale, e.clientY, 44);
		isDraggingRef.current = true;
		callbacksRef.current.onDraggingChange(true);
		paintGeometry(currentGeometry, {
			kind: "highlight",
			showHandles: true,
			activeHandle: handle
		});
		paintLoupe(e.clientX, e.clientY, activeAnchor.x, anchorMidPdfY);
		let latestClientX = e.clientX;
		let latestClientY = e.clientY;
		let rafId = null;
		const flushFrame = () => {
			rafId = null;
			const liveVp = viewportRef.current;
			const relX = Math.max(0, Math.min(cachedRect.width, latestClientX - cachedRect.left));
			const relY = Math.max(0, Math.min(cachedRect.height, latestClientY + grabOffsetY - cachedRect.top));
			const pdfX = relX / liveVp.scale;
			const pdfY = liveVp.pdfHeight - relY / liveVp.scale;
			const hit = hitTestWordFast(spatial, pdfX, pdfY, { maxDistancePt: 220 });
			let liveActive = handle;
			if (hit && hit.index !== currentFocus) {
				const nextGeo = computeSelectionPreviewGeometry(spatial.words, fixedIndex, hit.index);
				if (nextGeo) {
					currentFocus = hit.index;
					currentGeometry = nextGeo;
					liveActive = hit.index < fixedIndex ? "start" : hit.index > fixedIndex ? "end" : handle;
					selectionRef.current = {
						spatial,
						anchorIndex: fixedIndex,
						focusIndex: currentFocus,
						geometry: currentGeometry,
						kind: "highlight"
					};
					paintGeometry(currentGeometry, {
						kind: "highlight",
						showHandles: true,
						activeHandle: liveActive
					});
				}
			} else liveActive = currentFocus < fixedIndex ? "start" : currentFocus > fixedIndex ? "end" : handle;
			const loupeAnchor = liveActive === "start" ? currentGeometry.startHandle : currentGeometry.endHandle;
			const loupeMidPdfY = (loupeAnchor.yTop + loupeAnchor.yBottom) * .5;
			paintLoupe(latestClientX, latestClientY, loupeAnchor.x, loupeMidPdfY);
		};
		const onWindowMove = (ev) => {
			if (ev.pointerId !== pointerId) return;
			ev.preventDefault();
			latestClientX = ev.clientX;
			latestClientY = ev.clientY;
			if (rafId === null) rafId = window.requestAnimationFrame(flushFrame);
		};
		const cleanupListeners = () => {
			if (rafId !== null) {
				window.cancelAnimationFrame(rafId);
				rafId = null;
			}
			window.removeEventListener("pointermove", onWindowMove);
			window.removeEventListener("pointerup", onWindowEnd);
			window.removeEventListener("pointercancel", onWindowEnd);
			try {
				if (targetEl.hasPointerCapture(pointerId)) targetEl.releasePointerCapture(pointerId);
			} catch {}
		};
		const onWindowEnd = (ev) => {
			if (ev.pointerId !== pointerId) return;
			latestClientX = ev.clientX;
			latestClientY = ev.clientY;
			if (rafId !== null) {
				window.cancelAnimationFrame(rafId);
				rafId = null;
			}
			flushFrame();
			cleanupListeners();
			handleDragCleanupRef.current = null;
			isDraggingRef.current = false;
			hideLoupe();
			paintGeometry(currentGeometry, {
				kind: "highlight",
				showHandles: true,
				activeHandle: null
			});
			const finalDraft = computeCustomSelectionDraft(spatial.words, fixedIndex, currentFocus);
			callbacksRef.current.onDraggingChange(false);
			if (finalDraft) callbacksRef.current.onSelectionCommit({
				text: finalDraft.text,
				rects: finalDraft.rects,
				anchorRect: computeViewportBoundsForRects(finalDraft.rects)
			});
		};
		window.addEventListener("pointermove", onWindowMove, { passive: false });
		window.addEventListener("pointerup", onWindowEnd);
		window.addEventListener("pointercancel", onWindowEnd);
		handleDragCleanupRef.current = cleanupListeners;
	}, [
		hideLoupe,
		pageContainerRef,
		paintGeometry,
		paintLoupe
	]);
	(0, import_react.useImperativeHandle)(ref, () => ({
		selectWordAtPdfPoint(pdfX, pdfY, maxDistancePt = 18) {
			const spatial = getSpatialIndex();
			if (spatial.words.length === 0) return false;
			const hit = hitTestWordFast(spatial, pdfX, pdfY, { maxDistancePt });
			if (!hit) return false;
			const geometry = computeSelectionPreviewGeometry(spatial.words, hit.index, hit.index);
			const draft = computeCustomSelectionDraft(spatial.words, hit.index, hit.index);
			if (!geometry || !draft) return false;
			handleDragCleanupRef.current?.();
			handleDragCleanupRef.current = null;
			swipeRef.current = null;
			isDraggingRef.current = false;
			hideLoupe();
			selectionRef.current = {
				spatial,
				anchorIndex: hit.index,
				focusIndex: hit.index,
				geometry,
				kind: "highlight"
			};
			paintGeometry(geometry, {
				kind: "highlight",
				showHandles: true,
				activeHandle: null
			});
			callbacksRef.current.onSelectionCommit({
				text: draft.text,
				rects: draft.rects,
				anchorRect: computeViewportBoundsForRects(draft.rects)
			});
			if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") try {
				navigator.vibrate(10);
			} catch {}
			return true;
		},
		startLongPressWordSelection(pointerId, clientX, clientY, pageRect) {
			const spatial = getSpatialIndex();
			if (spatial.words.length === 0) return false;
			const vp = viewportRef.current;
			const relX = Math.max(0, Math.min(pageRect.width, clientX - pageRect.left));
			const relY = Math.max(0, Math.min(pageRect.height, clientY - pageRect.top));
			const hit = hitTestWordFast(spatial, relX / vp.scale, vp.pdfHeight - relY / vp.scale, { maxDistancePt: 22 });
			if (!hit) return false;
			const initialGeometry = computeSelectionPreviewGeometry(spatial.words, hit.index, hit.index);
			const initialDraft = computeCustomSelectionDraft(spatial.words, hit.index, hit.index);
			if (!initialGeometry || !initialDraft) return false;
			handleDragCleanupRef.current?.();
			handleDragCleanupRef.current = null;
			if (swipeRef.current?.rafId != null) window.cancelAnimationFrame(swipeRef.current.rafId);
			swipeRef.current = null;
			const fixedIndex = hit.index;
			let currentFocus = hit.index;
			let currentGeometry = initialGeometry;
			selectionRef.current = {
				spatial,
				anchorIndex: fixedIndex,
				focusIndex: currentFocus,
				geometry: currentGeometry,
				kind: "highlight"
			};
			isDraggingRef.current = true;
			callbacksRef.current.onDraggingChange(true);
			callbacksRef.current.onSelectionCommit({
				text: initialDraft.text,
				rects: initialDraft.rects,
				anchorRect: computeViewportBoundsForRects(initialDraft.rects)
			});
			paintGeometry(currentGeometry, {
				kind: "highlight",
				showHandles: true,
				activeHandle: "end"
			});
			const initMidY = (currentGeometry.endHandle.yTop + currentGeometry.endHandle.yBottom) * .5;
			paintLoupe(clientX, clientY, currentGeometry.endHandle.x, initMidY);
			if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") try {
				navigator.vibrate(12);
			} catch {}
			let latestClientX = clientX;
			let latestClientY = clientY;
			let rafId = null;
			const flushFrame = () => {
				rafId = null;
				const liveVp = viewportRef.current;
				const curRelX = Math.max(0, Math.min(pageRect.width, latestClientX - pageRect.left));
				const curRelY = Math.max(0, Math.min(pageRect.height, latestClientY - pageRect.top));
				const curPdfX = curRelX / liveVp.scale;
				const curPdfY = liveVp.pdfHeight - curRelY / liveVp.scale;
				const moveHit = hitTestWordFast(spatial, curPdfX, curPdfY, { maxDistancePt: 220 });
				let liveActive = currentFocus < fixedIndex ? "start" : "end";
				if (moveHit && moveHit.index !== currentFocus) {
					const nextGeo = computeSelectionPreviewGeometry(spatial.words, fixedIndex, moveHit.index);
					if (nextGeo) {
						currentFocus = moveHit.index;
						currentGeometry = nextGeo;
						liveActive = currentFocus < fixedIndex ? "start" : "end";
						selectionRef.current = {
							spatial,
							anchorIndex: fixedIndex,
							focusIndex: currentFocus,
							geometry: currentGeometry,
							kind: "highlight"
						};
						paintGeometry(currentGeometry, {
							kind: "highlight",
							showHandles: true,
							activeHandle: liveActive
						});
					}
				}
				const loupeAnchor = liveActive === "start" ? currentGeometry.startHandle : currentGeometry.endHandle;
				const loupeMidPdfY = (loupeAnchor.yTop + loupeAnchor.yBottom) * .5;
				paintLoupe(latestClientX, latestClientY, loupeAnchor.x, loupeMidPdfY);
			};
			const onWindowMove = (ev) => {
				if (ev.pointerId !== pointerId) return;
				ev.preventDefault();
				latestClientX = ev.clientX;
				latestClientY = ev.clientY;
				if (rafId === null) rafId = window.requestAnimationFrame(flushFrame);
			};
			const cleanupListeners = () => {
				if (rafId !== null) {
					window.cancelAnimationFrame(rafId);
					rafId = null;
				}
				window.removeEventListener("pointermove", onWindowMove);
				window.removeEventListener("pointerup", onWindowEnd);
				window.removeEventListener("pointercancel", onWindowEnd);
			};
			const onWindowEnd = (ev) => {
				if (ev.pointerId !== pointerId) return;
				latestClientX = ev.clientX;
				latestClientY = ev.clientY;
				if (rafId !== null) {
					window.cancelAnimationFrame(rafId);
					rafId = null;
				}
				flushFrame();
				cleanupListeners();
				handleDragCleanupRef.current = null;
				isDraggingRef.current = false;
				hideLoupe();
				paintGeometry(currentGeometry, {
					kind: "highlight",
					showHandles: true,
					activeHandle: null
				});
				const finalDraft = computeCustomSelectionDraft(spatial.words, fixedIndex, currentFocus);
				callbacksRef.current.onDraggingChange(false);
				if (finalDraft) callbacksRef.current.onSelectionCommit({
					text: finalDraft.text,
					rects: finalDraft.rects,
					anchorRect: computeViewportBoundsForRects(finalDraft.rects)
				});
			};
			window.addEventListener("pointermove", onWindowMove, { passive: false });
			window.addEventListener("pointerup", onWindowEnd);
			window.addEventListener("pointercancel", onWindowEnd);
			handleDragCleanupRef.current = cleanupListeners;
			return true;
		},
		startMouseDragWordSelection(pointerId, clientX, clientY, pageRect) {
			const spatial = getSpatialIndex();
			if (spatial.words.length === 0) return false;
			const vp = viewportRef.current;
			const relX = Math.max(0, Math.min(pageRect.width, clientX - pageRect.left));
			const relY = Math.max(0, Math.min(pageRect.height, clientY - pageRect.top));
			const hit = hitTestWordFast(spatial, relX / vp.scale, vp.pdfHeight - relY / vp.scale, { maxDistancePt: 20 });
			if (!hit) return false;
			const initialGeometry = computeSelectionPreviewGeometry(spatial.words, hit.index, hit.index);
			const initialDraft = computeCustomSelectionDraft(spatial.words, hit.index, hit.index);
			if (!initialGeometry || !initialDraft) return false;
			handleDragCleanupRef.current?.();
			handleDragCleanupRef.current = null;
			if (swipeRef.current?.rafId != null) window.cancelAnimationFrame(swipeRef.current.rafId);
			swipeRef.current = null;
			const fixedIndex = hit.index;
			let currentFocus = hit.index;
			let currentGeometry = initialGeometry;
			selectionRef.current = {
				spatial,
				anchorIndex: fixedIndex,
				focusIndex: currentFocus,
				geometry: currentGeometry,
				kind: "highlight"
			};
			isDraggingRef.current = true;
			callbacksRef.current.onDraggingChange(true);
			hideLoupe();
			paintGeometry(currentGeometry, {
				kind: "highlight",
				showHandles: false,
				activeHandle: null
			});
			let latestClientX = clientX;
			let latestClientY = clientY;
			let rafId = null;
			const flushFrame = () => {
				rafId = null;
				const liveVp = viewportRef.current;
				const liveRect = pageContainerRef.current?.getBoundingClientRect() ?? pageRect;
				const curRelX = Math.max(0, Math.min(liveRect.width, latestClientX - liveRect.left));
				const curRelY = Math.max(0, Math.min(liveRect.height, latestClientY - liveRect.top));
				const curPdfX = curRelX / liveVp.scale;
				const curPdfY = liveVp.pdfHeight - curRelY / liveVp.scale;
				const moveHit = hitTestWordFast(spatial, curPdfX, curPdfY, { maxDistancePt: 220 });
				if (moveHit && moveHit.index !== currentFocus) {
					const nextGeo = computeSelectionPreviewGeometry(spatial.words, fixedIndex, moveHit.index);
					if (nextGeo) {
						currentFocus = moveHit.index;
						currentGeometry = nextGeo;
						selectionRef.current = {
							spatial,
							anchorIndex: fixedIndex,
							focusIndex: currentFocus,
							geometry: currentGeometry,
							kind: "highlight"
						};
						paintGeometry(currentGeometry, {
							kind: "highlight",
							showHandles: false,
							activeHandle: null
						});
					}
				}
			};
			const onWindowMove = (ev) => {
				if (ev.pointerId !== pointerId) return;
				ev.preventDefault();
				latestClientX = ev.clientX;
				latestClientY = ev.clientY;
				if (rafId === null) rafId = window.requestAnimationFrame(flushFrame);
			};
			const cleanupListeners = () => {
				if (rafId !== null) {
					window.cancelAnimationFrame(rafId);
					rafId = null;
				}
				window.removeEventListener("pointermove", onWindowMove);
				window.removeEventListener("pointerup", onWindowEnd);
				window.removeEventListener("pointercancel", onWindowEnd);
			};
			const onWindowEnd = (ev) => {
				if (ev.pointerId !== pointerId) return;
				latestClientX = ev.clientX;
				latestClientY = ev.clientY;
				if (rafId !== null) {
					window.cancelAnimationFrame(rafId);
					rafId = null;
				}
				flushFrame();
				cleanupListeners();
				handleDragCleanupRef.current = null;
				isDraggingRef.current = false;
				hideLoupe();
				paintGeometry(currentGeometry, {
					kind: "highlight",
					showHandles: true,
					activeHandle: null
				});
				const finalDraft = computeCustomSelectionDraft(spatial.words, fixedIndex, currentFocus);
				callbacksRef.current.onDraggingChange(false);
				if (finalDraft) callbacksRef.current.onSelectionCommit({
					text: finalDraft.text,
					rects: finalDraft.rects,
					anchorRect: computeViewportBoundsForRects(finalDraft.rects)
				});
			};
			window.addEventListener("pointermove", onWindowMove, { passive: false });
			window.addEventListener("pointerup", onWindowEnd);
			window.addEventListener("pointercancel", onWindowEnd);
			handleDragCleanupRef.current = cleanupListeners;
			return true;
		},
		startSwipeSelection(kind, pointerId, clientX, clientY, pageRect) {
			const spatial = getSpatialIndex();
			if (spatial.words.length === 0) return false;
			const vp = viewportRef.current;
			const relX = Math.max(0, Math.min(pageRect.width, clientX - pageRect.left));
			const relY = Math.max(0, Math.min(pageRect.height, clientY - pageRect.top));
			const hit = hitTestWordFast(spatial, relX / vp.scale, vp.pdfHeight - relY / vp.scale, { maxDistancePt: 26 });
			if (!hit) return false;
			const geometry = computeSelectionPreviewGeometry(spatial.words, hit.index, hit.index);
			if (!geometry) return false;
			selectionRef.current = null;
			swipeRef.current = {
				kind,
				pointerId,
				spatial,
				cachedRect: pageRect,
				fixedIndex: hit.index,
				focusIndex: hit.index,
				geometry,
				latestClientX: clientX,
				latestClientY: clientY,
				rafId: null
			};
			isDraggingRef.current = true;
			callbacksRef.current.onDraggingChange(true);
			paintGeometry(geometry, {
				kind,
				showHandles: false
			});
			const midY = (geometry.endHandle.yTop + geometry.endHandle.yBottom) * .5;
			paintLoupe(clientX, clientY, geometry.endHandle.x, midY);
			return true;
		},
		updateSwipeSelection(pointerId, clientX, clientY) {
			const swipe = swipeRef.current;
			if (!swipe || swipe.pointerId !== pointerId) return;
			swipe.latestClientX = clientX;
			swipe.latestClientY = clientY;
			if (swipe.rafId !== null) return;
			swipe.rafId = window.requestAnimationFrame(() => {
				const cur = swipeRef.current;
				if (!cur) return;
				cur.rafId = null;
				const vp = viewportRef.current;
				const relX = Math.max(0, Math.min(cur.cachedRect.width, cur.latestClientX - cur.cachedRect.left));
				const relY = Math.max(0, Math.min(cur.cachedRect.height, cur.latestClientY - cur.cachedRect.top));
				const pdfX = relX / vp.scale;
				const pdfY = vp.pdfHeight - relY / vp.scale;
				const hit = hitTestWordFast(cur.spatial, pdfX, pdfY, { maxDistancePt: 200 });
				if (hit && hit.index !== cur.focusIndex) {
					const nextGeo = computeSelectionPreviewGeometry(cur.spatial.words, cur.fixedIndex, hit.index);
					if (nextGeo) {
						cur.focusIndex = hit.index;
						cur.geometry = nextGeo;
						paintGeometry(nextGeo, {
							kind: cur.kind,
							showHandles: false
						});
					}
				}
				const focusAnchor = cur.focusIndex < cur.fixedIndex ? cur.geometry.startHandle : cur.geometry.endHandle;
				const midY = (focusAnchor.yTop + focusAnchor.yBottom) * .5;
				paintLoupe(cur.latestClientX, cur.latestClientY, focusAnchor.x, midY);
			});
		},
		finishSwipeSelection(pointerId) {
			const swipe = swipeRef.current;
			if (!swipe || swipe.pointerId !== pointerId) return false;
			if (swipe.rafId !== null) {
				window.cancelAnimationFrame(swipe.rafId);
				swipe.rafId = null;
			}
			const vp = viewportRef.current;
			const relX = Math.max(0, Math.min(swipe.cachedRect.width, swipe.latestClientX - swipe.cachedRect.left));
			const relY = Math.max(0, Math.min(swipe.cachedRect.height, swipe.latestClientY - swipe.cachedRect.top));
			const finalHit = hitTestWordFast(swipe.spatial, relX / vp.scale, vp.pdfHeight - relY / vp.scale, { maxDistancePt: 180 });
			const finalFocus = finalHit ? finalHit.index : swipe.focusIndex;
			const draft = computeCustomSelectionDraft(swipe.spatial.words, swipe.fixedIndex, finalFocus);
			const committedKind = swipe.kind;
			swipeRef.current = null;
			isDraggingRef.current = false;
			hideLoupe();
			paintGeometry(null, {
				kind: "highlight",
				showHandles: false
			});
			callbacksRef.current.onDraggingChange(false);
			if (draft) callbacksRef.current.onSwipeAnnotationCommit(committedKind, {
				text: draft.text,
				rects: draft.rects
			});
			return true;
		},
		getSelectionViewportBounds() {
			const sel = selectionRef.current;
			if (!sel) return null;
			return computeViewportBoundsForRects(sel.geometry.rects) ?? null;
		},
		clear: clearAll,
		isActive: () => selectionRef.current !== null || swipeRef.current !== null,
		isDragging: () => isDraggingRef.current
	}), [
		clearAll,
		computeViewportBoundsForRects,
		getSpatialIndex,
		hideLoupe,
		pageContainerRef,
		paintGeometry,
		paintLoupe
	]);
	const handleAccent = isDarkEink ? "#FFFFFF" : isEinkReader ? "#000000" : nightPaper ? "#5EEAD4" : "#1E4D45";
	const handleHalo = isDarkEink ? "#000000" : "#FFFFFF";
	const knobRadius = 8.5;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
			"data-testid": "pdf-custom-selection-overlay",
			width: pageViewport.width,
			height: pageViewport.height,
			viewBox: `0 0 ${pageViewport.width} ${pageViewport.height}`,
			className: "absolute inset-0 z-[19] pointer-events-none select-none",
			style: { mixBlendMode: nightPaper || isDarkEink ? "screen" : "multiply" },
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
				ref: quadsGroupRef,
				"data-active-count": "0"
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			ref: handlesSvgRef,
			"data-testid": "pdf-custom-selection-handles",
			width: pageViewport.width,
			height: pageViewport.height,
			viewBox: `0 0 ${pageViewport.width} ${pageViewport.height}`,
			overflow: "visible",
			style: { display: "none" },
			className: "absolute inset-0 z-[26] pointer-events-none select-none",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
				ref: startGroupRef,
				"data-testid": "pdf-selection-handle-start",
				"data-selection-handle": "start",
				"data-active": "false",
				role: "slider",
				"aria-label": "Selection start handle",
				className: "pointer-events-auto touch-none cursor-grab active:cursor-grabbing",
				onPointerDown: (e) => handleTeardropPointerDown("start", e),
				onClick: (e) => e.stopPropagation(),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
						ref: startStemHaloRef,
						x1: 0,
						y1: -14,
						x2: 0,
						y2: 2,
						stroke: handleHalo,
						strokeWidth: 4.2,
						strokeLinecap: "round"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
						ref: startStemRef,
						x1: 0,
						y1: -14,
						x2: 0,
						y2: 2,
						stroke: handleAccent,
						strokeWidth: 2.4,
						strokeLinecap: "round"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						ref: startTeardropRef,
						d: `M 0 0 L 0 9.5 A ${knobRadius} ${knobRadius} 0 1 1 ${(-8.5 * 1.1).toFixed(2)} ${(9.5 - knobRadius * .45).toFixed(2)} Z`,
						fill: handleAccent,
						stroke: handleHalo,
						strokeWidth: 2,
						strokeLinejoin: "round"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: -5,
						cy: 10,
						r: 24,
						fill: "transparent"
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
				ref: endGroupRef,
				"data-testid": "pdf-selection-handle-end",
				"data-selection-handle": "end",
				"data-active": "false",
				role: "slider",
				"aria-label": "Selection end handle",
				className: "pointer-events-auto touch-none cursor-grab active:cursor-grabbing",
				onPointerDown: (e) => handleTeardropPointerDown("end", e),
				onClick: (e) => e.stopPropagation(),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
						ref: endStemHaloRef,
						x1: 0,
						y1: -14,
						x2: 0,
						y2: 2,
						stroke: handleHalo,
						strokeWidth: 4.2,
						strokeLinecap: "round"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
						ref: endStemRef,
						x1: 0,
						y1: -14,
						x2: 0,
						y2: 2,
						stroke: handleAccent,
						strokeWidth: 2.4,
						strokeLinecap: "round"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						ref: endTeardropRef,
						d: `M 0 0 L 0 9.5 A ${knobRadius} ${knobRadius} 0 1 0 ${(knobRadius * 1.1).toFixed(2)} ${(9.5 - knobRadius * .45).toFixed(2)} Z`,
						fill: handleAccent,
						stroke: handleHalo,
						strokeWidth: 2,
						strokeLinejoin: "round"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: 5,
						cy: 10,
						r: 24,
						fill: "transparent"
					})
				]
			})]
		}),
		typeof document !== "undefined" && (0, import_react_dom.createPortal)(/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: loupeWrapRef,
			"data-testid": "pdf-selection-loupe",
			"data-visible": "false",
			"aria-hidden": "true",
			style: {
				display: "none",
				willChange: "transform"
			},
			className: `fixed top-0 left-0 z-[70] pointer-events-none select-none overflow-hidden rounded-xl border-[1.5px] shadow-xl ${nightPaper ? "bg-[#1C1F22] border-[#4DA897]/80" : "bg-white border-[#1E4D45]/75"}`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
				ref: loupeCanvasRef,
				width: 240,
				height: 108,
				className: `block w-[120px] h-[54px] ${nightPaper ? "vade-pdf-night-paper" : ""}`
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `pointer-events-none absolute inset-y-1.5 left-1/2 -translate-x-1/2 w-[2px] rounded-full ${nightPaper ? "bg-[#5EEAD4]" : "bg-[#1E4D45]"}` })]
		}), document.body)
	] });
}));
ReaderSelectionOverlay.displayName = "ReaderSelectionOverlay";
// src/components/reader/ReaderSelectionActionBar.tsx
var VIEWPORT_MARGIN = 10;
var ANCHOR_GAP = 12;
/**
* Context-anchored floating selection popover with 6 color swatches, instant Highlight/Underline,
* inline + Note capture (auto-switching to a keyboard-cleared Docked Note Bar in phone landscape),
* + Card, Compare, Listen, + Rule, and Copy.
*/
var ReaderSelectionActionBar = ({ selectedText, anchorRect, highlightColor, isSelectionDragging, chromeVisible = true, wordPacerEnabled = false, isSpeaking = false, onSelectColor, onHighlight, onUnderline, onCreateCard, onSendToStudyNote, onCompare, onListen, onAddSpeechRule, onCopy, onDismiss }) => {
	const barRef = (0, import_react.useRef)(null);
	const noteInputRef = (0, import_react.useRef)(null);
	const [showNoteComposer, setShowNoteComposer] = (0, import_react.useState)(false);
	const [noteDraft, setNoteDraft] = (0, import_react.useState)("");
	const [coords, setCoords] = (0, import_react.useState)(null);
	const { visualWidth, visualHeight, visualOffsetTop, bottomInset, isCompactLandscape, isKeyboardOpen } = useKeyboardViewport();
	const useLandscapeDockedNote = showNoteComposer && isCompactLandscape;
	(0, import_react.useEffect)(() => {
		setShowNoteComposer(false);
		setNoteDraft("");
	}, [selectedText]);
	(0, import_react.useEffect)(() => {
		if (showNoteComposer) window.setTimeout(() => noteInputRef.current?.focus(), 20);
	}, [showNoteComposer, useLandscapeDockedNote]);
	(0, import_react.useLayoutEffect)(() => {
		if (typeof window === "undefined" || useLandscapeDockedNote) {
			setCoords(null);
			return;
		}
		const vw = visualWidth || window.innerWidth;
		const vh = visualHeight || window.innerHeight;
		const vTop = visualOffsetTop || 0;
		const el = barRef.current;
		const barW = el ? el.offsetWidth : Math.min(vw - 20, 360);
		const barH = el ? el.offsetHeight : showNoteComposer ? 176 : 92;
		if (!anchorRect || anchorRect.width <= 0 || anchorRect.bottom < vTop || anchorRect.top > vTop + vh) {
			setCoords(null);
			return;
		}
		const centerX = anchorRect.left + anchorRect.width / 2;
		const left = Math.max(VIEWPORT_MARGIN, Math.min(vw - barW - VIEWPORT_MARGIN, Math.round(centerX - barW / 2)));
		const aboveTop = anchorRect.top - barH - ANCHOR_GAP;
		const belowTop = anchorRect.bottom + ANCHOR_GAP + 22;
		const topSafeMin = vTop + (isKeyboardOpen ? 8 : chromeVisible ? 62 : 16);
		const bottomClearance = isKeyboardOpen ? 10 : wordPacerEnabled ? chromeVisible ? 140 : 86 : chromeVisible ? 76 : 20;
		const bottomSafeMax = vTop + vh - barH - bottomClearance;
		let top;
		if (aboveTop >= topSafeMin) top = Math.round(aboveTop);
		else if (belowTop <= bottomSafeMax) top = Math.round(belowTop);
		else top = Math.max(topSafeMin, Math.min(bottomSafeMax, Math.round(aboveTop)));
		setCoords({
			left,
			top
		});
	}, [
		anchorRect,
		showNoteComposer,
		useLandscapeDockedNote,
		selectedText,
		chromeVisible,
		wordPacerEnabled,
		visualWidth,
		visualHeight,
		visualOffsetTop,
		isKeyboardOpen
	]);
	const handleSaveNoteHighlight = (e) => {
		e?.preventDefault();
		onHighlight(noteDraft.trim() || void 0);
		setShowNoteComposer(false);
		setNoteDraft("");
	};
	const handleInsertMarkdown = (kind) => {
		const el = noteInputRef.current;
		const selStart = el ? el.selectionStart ?? noteDraft.length : noteDraft.length;
		const selEnd = el ? el.selectionEnd ?? noteDraft.length : noteDraft.length;
		const res = applyMarkdownSnippetToValue(noteDraft, kind, selStart, selEnd);
		setNoteDraft(res.nextValue);
		window.setTimeout(() => {
			const target = noteInputRef.current;
			if (!target) return;
			target.focus();
			target.setSelectionRange(res.nextCursorStart, res.nextCursorEnd);
		}, 15);
	};
	if (useLandscapeDockedNote) {
		const dockedBottom = isKeyboardOpen ? bottomInset + 6 : chromeVisible ? 64 : 10;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: barRef,
			"data-testid": "landscape-docked-note-bar",
			"data-dragging-hidden": isSelectionDragging ? "true" : "false",
			"aria-hidden": isSelectionDragging || void 0,
			onClick: (e) => e.stopPropagation(),
			onPointerDown: (e) => e.stopPropagation(),
			style: { bottom: `${dockedBottom}px` },
			className: "fixed left-2 right-2 z-50 mx-auto max-w-4xl vade-vv-sheet-max-h overflow-y-auto overscroll-contain rounded-2xl bg-[#14191F]/97 dark:bg-[#1C242E]/97 eink:bg-white eink-dark:bg-black text-white eink:text-black eink-dark:text-white shadow-2xl border border-slate-700/90 eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white backdrop-blur-md px-3 py-2.5 space-y-2 vade-popover-in",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2 min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 min-w-0 flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setShowNoteComposer(false),
						"aria-label": "Back to selection actions",
						className: "inline-flex items-center gap-1 min-h-[36px] px-2 rounded-lg bg-white/10 hover:bg-white/20 eink:bg-white eink:border eink:border-black eink:text-black eink-dark:bg-black eink-dark:border eink-dark:border-white eink-dark:text-white text-[11px] font-medium whitespace-nowrap shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, {
							className: "w-3.5 h-3.5 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Actions" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-300 truncate min-w-0",
						children: selectedText
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5 shrink-0",
					children: [Object.keys(HIGHLIGHT_STYLES).map((col) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-label": `Select ${HIGHLIGHT_STYLES[col].label} highlight color`,
						onClick: () => onSelectColor(col),
						className: `w-5 h-5 rounded-full ${HIGHLIGHT_STYLES[col].swatch} transition-transform ${highlightColor === col ? "ring-2 ring-white ring-offset-1 ring-offset-[#14191F] eink:ring-black eink:ring-offset-white eink-dark:ring-white eink-dark:ring-offset-black scale-110" : "opacity-75 hover:opacity-100"}`
					}, col)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-label": "Dismiss selection actions",
						onClick: onDismiss,
						className: "min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-300 eink:text-black eink-dark:text-white hover:bg-white/10 hover:text-white eink:hover:bg-neutral-100 eink:hover:text-black eink-dark:hover:bg-neutral-900 eink-dark:hover:text-white shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleSaveNoteHighlight,
				className: "grid grid-cols-12 gap-2 items-stretch",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "col-span-8 min-w-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						ref: noteInputRef,
						...PROSE_IME_PROPS,
						rows: 2,
						value: noteDraft,
						onChange: (e) => setNoteDraft(e.target.value),
						onKeyDown: (e) => {
							if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
								e.preventDefault();
								handleSaveNoteHighlight();
							}
						},
						placeholder: "Write clinical note (Gboard suggestions & Markdown supported)…",
						className: "w-full h-full min-h-[60px] rounded-xl px-3 py-2 text-sm bg-white/10 dark:bg-black/40 eink:bg-white eink-dark:bg-black text-white eink:text-black eink-dark:text-white placeholder:text-slate-400 eink:placeholder:text-neutral-500 eink-dark:placeholder:text-neutral-400 border border-white/20 eink:border-black eink-dark:border-white focus:outline-hidden focus:ring-2 focus:ring-[#4DA897]"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "col-span-4 flex flex-col justify-between gap-1.5 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": "selection-note-insert-list",
							onClick: () => handleInsertMarkdown("list"),
							"aria-label": "Insert bullet list in note",
							className: "inline-flex items-center justify-center gap-1 min-h-[34px] px-2 rounded-lg bg-white/12 hover:bg-white/20 eink:bg-white eink:border eink:border-black eink:text-black eink-dark:bg-black eink-dark:border eink-dark:border-white eink-dark:text-white text-[11px] font-medium whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(List, {
								className: "w-3 h-3 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "List" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": "selection-note-insert-table",
							onClick: () => handleInsertMarkdown("table"),
							"aria-label": "Insert Markdown table in note",
							className: "inline-flex items-center justify-center gap-1 min-h-[34px] px-2 rounded-lg bg-white/12 hover:bg-white/20 eink:bg-white eink:border eink:border-black eink:text-black eink-dark:bg-black eink-dark:border eink-dark:border-white eink-dark:text-white text-[11px] font-medium whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Table2, {
								className: "w-3 h-3 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Table" })]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "submit",
						"data-testid": "selection-save-note-btn",
						className: "w-full inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 rounded-xl bg-[#4DA897] eink:bg-black eink-dark:bg-white text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold hover:opacity-90",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
							className: "w-3.5 h-3.5 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Save Note" })]
					})]
				})]
			})]
		});
	}
	const positionStyle = coords ? {
		left: `${coords.left}px`,
		top: `${coords.top}px`
	} : isKeyboardOpen ? {
		bottom: `${bottomInset + 8}px`,
		left: "50%",
		transform: "translateX(-50%)"
	} : void 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: barRef,
		"data-testid": "text-selection-action-bar",
		"data-dragging-hidden": isSelectionDragging ? "true" : "false",
		"aria-hidden": isSelectionDragging || void 0,
		onClick: (e) => e.stopPropagation(),
		onPointerDown: (e) => e.stopPropagation(),
		style: positionStyle,
		className: `fixed z-50 max-w-[calc(100vw-20px)] vade-vv-modal-max-h overflow-y-auto flex flex-col gap-1.5 px-2.5 py-2 rounded-2xl bg-[#14191F]/96 dark:bg-[#1C242E]/96 eink:bg-white eink-dark:bg-black text-white eink:text-black eink-dark:text-white shadow-2xl border border-slate-700/85 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white backdrop-blur-md vade-popover-in transition-[opacity,transform] duration-150 ease-out ${positionStyle ? "" : wordPacerEnabled ? chromeVisible ? "bottom-[calc(134px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] left-1/2 -translate-x-1/2" : "bottom-[calc(80px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] left-1/2 -translate-x-1/2" : chromeVisible ? "bottom-[calc(72px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] left-1/2 -translate-x-1/2" : "bottom-[calc(18px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] left-1/2 -translate-x-1/2"} ${isSelectionDragging ? "opacity-0 translate-y-1.5 pointer-events-none" : "opacity-100 translate-y-0"}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex items-center gap-1.5",
					children: Object.keys(HIGHLIGHT_STYLES).map((col) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-label": `Select ${HIGHLIGHT_STYLES[col].label} highlight color`,
						onClick: () => onSelectColor(col),
						className: `w-7 h-7 rounded-full ${HIGHLIGHT_STYLES[col].swatch} transition-transform ${highlightColor === col ? "ring-2 ring-white ring-offset-2 ring-offset-[#14191F] eink:ring-black eink:ring-offset-white eink-dark:ring-white eink-dark:ring-offset-black scale-105" : "opacity-80 hover:opacity-100"}`
					}, col))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-label": "Dismiss selection actions",
					onClick: onDismiss,
					className: "min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-300 eink:text-black eink-dark:text-white hover:bg-white/10 hover:text-white eink:hover:bg-neutral-100 eink:hover:text-black eink-dark:hover:bg-neutral-900 eink-dark:hover:text-white shrink-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-1 flex-wrap",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => onHighlight(),
						className: "inline-flex items-center gap-1 min-h-[42px] sm:min-h-[38px] px-2.5 rounded-xl bg-white/12 hover:bg-white/20 eink:bg-white eink:border eink:border-black eink:text-black eink:hover:bg-black eink:hover:text-white eink-dark:bg-black eink-dark:border eink-dark:border-white eink-dark:text-white eink-dark:hover:bg-white eink-dark:hover:text-black text-xs font-medium whitespace-nowrap shrink-0 transition-colors",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Highlighter, {
							className: "w-3.5 h-3.5 text-[#F5D142] eink:text-current eink-dark:text-current",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Highlight" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => onUnderline(),
						className: "inline-flex items-center gap-1 min-h-[42px] sm:min-h-[38px] px-2.5 rounded-xl bg-white/12 hover:bg-white/20 eink:bg-white eink:border eink:border-black eink:text-black eink:hover:bg-black eink:hover:text-white eink-dark:bg-black eink-dark:border eink-dark:border-white eink-dark:text-white eink-dark:hover:bg-white eink-dark:hover:text-black text-xs font-medium whitespace-nowrap shrink-0 transition-colors",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Underline, {
							className: "w-3.5 h-3.5 text-[#7DD3FC] eink:text-current eink-dark:text-current",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Underline" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-testid": "selection-inline-note-btn",
						"aria-expanded": showNoteComposer,
						onClick: () => setShowNoteComposer((open) => !open),
						className: `inline-flex items-center gap-1 min-h-[42px] sm:min-h-[38px] px-2.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${showNoteComposer ? "bg-amber-400/25 text-amber-200 eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black" : "bg-white/12 hover:bg-white/20 eink:bg-white eink:border eink:border-black eink:text-black eink:hover:bg-black eink:hover:text-white eink-dark:bg-black eink-dark:border eink-dark:border-white eink-dark:text-white eink-dark:hover:bg-white eink-dark:hover:text-black"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StickyNote, {
							className: "w-3.5 h-3.5 text-amber-300 eink:text-current eink-dark:text-current",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "+ Note" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: onCreateCard,
						className: "inline-flex items-center gap-1 min-h-[42px] sm:min-h-[38px] px-2.5 rounded-xl bg-[#4DA897] eink:bg-black eink-dark:bg-white text-[#0B0E11] eink:text-white eink-dark:text-black hover:opacity-90 text-xs font-semibold whitespace-nowrap shrink-0 transition-opacity",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquarePlus, {
							className: "w-3.5 h-3.5",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "+ Card" })]
					}),
					onSendToStudyNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-testid": "page-select-send-to-note",
						"aria-label": "Send selected passage and citation to Study Note",
						onClick: onSendToStudyNote,
						className: "inline-flex items-center gap-1 min-h-[42px] sm:min-h-[38px] px-2.5 rounded-xl bg-white/12 hover:bg-white/20 eink:bg-white eink:border eink:border-black eink:text-black eink:hover:bg-black eink:hover:text-white eink-dark:bg-black eink-dark:border eink-dark:border-white eink-dark:text-white eink-dark:hover:bg-white eink-dark:hover:text-black text-xs font-medium whitespace-nowrap shrink-0 transition-colors",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
							className: "w-3.5 h-3.5 text-[#7CD0BF] eink:text-current eink-dark:text-current",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Study Note" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-testid": "page-select-compare",
						onClick: onCompare,
						className: "inline-flex items-center gap-1 min-h-[42px] sm:min-h-[38px] px-2.5 rounded-xl bg-white/12 hover:bg-white/20 eink:bg-white eink:border eink:border-black eink:text-black eink:hover:bg-black eink:hover:text-white eink-dark:bg-black eink-dark:border eink-dark:border-white eink-dark:text-white eink-dark:hover:bg-white eink-dark:hover:text-black text-xs font-medium whitespace-nowrap shrink-0 transition-colors",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Library, {
							className: "w-3.5 h-3.5 text-[#7CD0BF] eink:text-current eink-dark:text-current",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Compare" })]
					}),
					onListen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-testid": "page-select-listen",
						"aria-label": isSpeaking ? "Stop reading selection aloud" : "Read selection aloud",
						"aria-pressed": isSpeaking,
						onClick: onListen,
						className: `inline-flex items-center gap-1 min-h-[42px] sm:min-h-[38px] px-2.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${isSpeaking ? "bg-[#4DA897]/25 text-[#7CD0BF] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black" : "bg-white/12 hover:bg-white/20 eink:bg-white eink:border eink:border-black eink:text-black eink:hover:bg-black eink:hover:text-white eink-dark:bg-black eink-dark:border eink-dark:border-white eink-dark:text-white eink-dark:hover:bg-white eink-dark:hover:text-black"}`,
						children: [isSpeaking ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, {
							className: "w-3.5 h-3.5 shrink-0",
							"aria-hidden": "true"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {
							className: "w-3.5 h-3.5 text-[#7CD0BF] eink:text-current eink-dark:text-current shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isSpeaking ? "Stop" : "Listen" })]
					}),
					onAddSpeechRule && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-testid": "page-select-add-rule",
						"aria-label": "Add pronunciation reading rule for selected text",
						onClick: onAddSpeechRule,
						className: "inline-flex items-center gap-1 min-h-[42px] sm:min-h-[38px] px-2.5 rounded-xl bg-white/12 hover:bg-white/20 eink:bg-white eink:border eink:border-black eink:text-black eink:hover:bg-black eink:hover:text-white eink-dark:bg-black eink-dark:border eink-dark:border-white eink-dark:text-white eink-dark:hover:bg-white eink-dark:hover:text-black text-xs font-medium whitespace-nowrap shrink-0 transition-colors",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AudioLines, {
							className: "w-3.5 h-3.5 text-[#7CD0BF] eink:text-current eink-dark:text-current shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "+ Rule" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-label": "Copy selected text",
						onClick: onCopy,
						className: "inline-flex items-center justify-center min-h-[42px] min-w-[42px] sm:min-h-[38px] sm:min-w-[38px] rounded-xl text-slate-300 eink:border eink:border-black eink:text-black eink:hover:bg-black eink:hover:text-white eink-dark:border eink-dark:border-white eink-dark:text-white eink-dark:hover:bg-white eink-dark:hover:text-black hover:bg-white/10 hover:text-white shrink-0 transition-colors",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-3.5 h-3.5" })
					})
				]
			}),
			showNoteComposer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleSaveNoteHighlight,
				className: "pt-1.5 border-t border-white/15 eink:border-black eink-dark:border-white/40 flex flex-col gap-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					ref: noteInputRef,
					...PROSE_IME_PROPS,
					rows: noteDraft.includes("\n") ? 3 : 2,
					value: noteDraft,
					onChange: (e) => setNoteDraft(e.target.value),
					onKeyDown: (e) => {
						if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
							e.preventDefault();
							handleSaveNoteHighlight();
						}
					},
					placeholder: "Add takeaway (Markdown & | tables | supported)…",
					className: "w-full min-w-[min(240px,100%)] rounded-xl px-2.5 py-2 text-xs bg-white/10 dark:bg-black/35 eink:bg-white eink-dark:bg-black text-white eink:text-black eink-dark:text-white placeholder:text-slate-400 eink:placeholder:text-neutral-500 eink-dark:placeholder:text-neutral-400 border border-white/15 eink:border-black eink-dark:border-white focus:outline-hidden focus:ring-1 focus:ring-[#4DA897]"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": "selection-note-insert-list",
							onClick: () => handleInsertMarkdown("list"),
							"aria-label": "Insert bullet list in note",
							className: "inline-flex items-center gap-1 min-h-[34px] px-2 rounded-lg bg-white/12 hover:bg-white/20 eink:bg-white eink:border eink:border-black eink:text-black eink-dark:bg-black eink-dark:border eink-dark:border-white eink-dark:text-white text-[11px] font-medium whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(List, {
								className: "w-3 h-3 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "List" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": "selection-note-insert-table",
							onClick: () => handleInsertMarkdown("table"),
							"aria-label": "Insert Markdown table in note",
							className: "inline-flex items-center gap-1 min-h-[34px] px-2 rounded-lg bg-white/12 hover:bg-white/20 eink:bg-white eink:border eink:border-black eink:text-black eink-dark:bg-black eink-dark:border eink-dark:border-white eink-dark:text-white text-[11px] font-medium whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Table2, {
								className: "w-3 h-3 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Table" })]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "submit",
						"data-testid": "selection-save-note-btn",
						className: "inline-flex items-center gap-1 min-h-[40px] px-3 rounded-lg bg-[#4DA897] eink:bg-black eink-dark:bg-white text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold hover:opacity-90 shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
							className: "w-3.5 h-3.5",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Save Note" })]
					})]
				})]
			})
		]
	});
};
// src/components/reader/ReaderAnnotationInspector.tsx
var ReaderAnnotationInspector = import_react.memo(({ annotation, resolvedText, autoEditNote = false, chromeVisible = true, wordPacerEnabled = false, onClose, onUpdateAnnotation, onDeleteAnnotation, onCreateFlashcard, onSendToStudyNote }) => {
	const [noteDraft, setNoteDraft] = (0, import_react.useState)("");
	const [editingNote, setEditingNote] = (0, import_react.useState)(false);
	const [previewNote, setPreviewNote] = (0, import_react.useState)(false);
	const noteInputRef = (0, import_react.useRef)(null);
	const { isCompactLandscape, isKeyboardOpen, bottomInset } = useKeyboardViewport();
	(0, import_react.useEffect)(() => {
		if (!annotation) return;
		setNoteDraft(annotation.noteText ?? "");
		setEditingNote(Boolean(autoEditNote && annotation.source === "vade"));
		setPreviewNote(false);
	}, [annotation?.id, autoEditNote]);
	(0, import_react.useEffect)(() => {
		if (!annotation) return;
		setNoteDraft(annotation.noteText ?? "");
	}, [annotation?.noteText]);
	(0, import_react.useEffect)(() => {
		if (editingNote && !previewNote) {
			const timer = window.setTimeout(() => noteInputRef.current?.focus(), 30);
			return () => window.clearTimeout(timer);
		}
	}, [editingNote, previewNote]);
	if (!annotation) return null;
	const kindLabel = annotation.kind === "underline" ? "underline" : annotation.kind === "ink" ? "pen drawing" : annotation.kind === "note" ? "clinical note" : "highlight";
	const canEdit = annotation.source === "vade";
	const handleRecolor = (nextColor) => {
		if (!canEdit || nextColor === annotation.color) return;
		onUpdateAnnotation({
			...annotation,
			color: nextColor,
			updatedAt: Date.now(),
			syncedToPdf: false
		});
	};
	const handleSaveNote = (e) => {
		e.preventDefault();
		if (!canEdit) return;
		const trimmed = noteDraft.trim();
		onUpdateAnnotation({
			...annotation,
			noteText: trimmed.length > 0 ? trimmed : void 0,
			updatedAt: Date.now(),
			syncedToPdf: false
		});
		setEditingNote(false);
	};
	const summaryText = annotation.kind === "ink" ? `Freehand pen annotation on page ${annotation.pageNumber}` : annotation.kind === "note" && !annotation.selectedText?.trim() ? `Clinical note on page ${annotation.pageNumber}` : resolvedText || `Annotated passage on page ${annotation.pageNumber}`;
	const sourceLabel = annotation.source === "imported_pdf" ? `Embedded PDF ${kindLabel}` : annotation.syncedToPdf ? `Saved inside PDF · ${kindLabel}` : `Local ${kindLabel} · p. ${annotation.pageNumber}`;
	if (isCompactLandscape) {
		const landscapeBottom = isKeyboardOpen ? bottomInset + 6 : wordPacerEnabled ? chromeVisible ? 126 : 74 : chromeVisible ? 64 : 10;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			"data-testid": "highlight-inspector",
			"data-annotation-color": annotation.color,
			onClick: (e) => e.stopPropagation(),
			style: { bottom: `${landscapeBottom}px` },
			className: "fixed left-2 right-2 mx-auto max-w-4xl z-50 vade-vv-sheet-max-h overflow-y-auto overscroll-contain rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-3.5 shadow-xl eink:shadow-none eink-dark:shadow-none vade-popover-in",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-12 gap-3 items-start",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "col-span-5 space-y-2.5 min-w-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-start justify-between gap-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] font-medium text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-white/75 truncate",
									children: sourceLabel
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-xs text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white line-clamp-3 leading-relaxed",
									children: summaryText
								})]
							})
						}),
						canEdit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center gap-1.5 flex-wrap",
							children: Object.keys(HIGHLIGHT_STYLES).map((col) => {
								const selected = annotation.color === col;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"data-testid": `inspector-color-${col}`,
									"aria-label": `Change color to ${HIGHLIGHT_STYLES[col].label}`,
									"aria-pressed": selected,
									onClick: () => handleRecolor(col),
									className: `w-6 h-6 rounded-full ${HIGHLIGHT_STYLES[col].swatch} eink:border eink:border-black/40 eink-dark:border eink-dark:border-white/50 transition-transform ${selected ? "ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-[#14191F] eink:ring-black eink-dark:ring-white eink-dark:ring-offset-black scale-110" : "opacity-75 hover:opacity-100"}`
								}, col);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white/40",
							children: [
								canEdit && !editingNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "inspector-edit-note-btn",
									onClick: () => setEditingNote(true),
									className: "inline-flex items-center gap-1 min-h-[38px] px-2.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15 whitespace-nowrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StickyNote, {
										className: "w-3.5 h-3.5",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: annotation.noteText ? "Edit Note" : "Add Note" })]
								}),
								annotation.kind !== "ink" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										onCreateFlashcard(annotation.noteText ? `${resolvedText}\n\nNote: ${annotation.noteText}` : resolvedText, annotation.pageNumber);
										onClose();
									},
									className: "inline-flex items-center gap-1 min-h-[38px] px-2.5 rounded-lg text-xs font-semibold text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15 whitespace-nowrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquarePlus, {
										className: "w-3.5 h-3.5",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Make Card" })]
								}),
								onSendToStudyNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "inspector-send-to-note-btn",
									onClick: () => onSendToStudyNote(annotation, resolvedText),
									className: "inline-flex items-center gap-1 min-h-[38px] px-2.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15 whitespace-nowrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
										className: "w-3.5 h-3.5",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "To Study" })]
								}),
								canEdit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										onDeleteAnnotation(annotation.id);
										onClose();
									},
									className: "inline-flex items-center gap-1 min-h-[38px] px-2.5 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 eink:text-black eink-dark:text-white hover:bg-rose-50 dark:hover:bg-rose-950/30 eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15 whitespace-nowrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
										className: "w-3.5 h-3.5",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Remove" })]
								})
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "col-span-7 min-w-0 space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[11px] font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white",
							children: "Clinical Note"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": "Close annotation detail",
							onClick: onClose,
							className: "min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white eink:text-black eink:hover:bg-neutral-100 eink-dark:text-white eink-dark:hover:bg-white/15 shrink-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})]
					}), editingNote && canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleSaveNote,
						className: "space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownFormatToolbar, {
								textareaRef: noteInputRef,
								value: noteDraft,
								onChange: setNoteDraft,
								preview: previewNote,
								onTogglePreview: () => setPreviewNote((p) => !p),
								compact: true,
								testIdPrefix: "inspector-note-md"
							}),
							previewNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "min-h-[72px] max-h-32 overflow-y-auto overscroll-contain rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black px-3 py-2 text-xs text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
								children: noteDraft.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownRichText, {
									text: noteDraft,
									variant: "note"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-slate-400 dark:text-slate-500 eink:text-neutral-700 eink-dark:text-neutral-400 italic",
									children: "Nothing to preview yet."
								})
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								ref: noteInputRef,
								...PROSE_IME_PROPS,
								rows: 3,
								value: noteDraft,
								onChange: (e) => setNoteDraft(e.target.value),
								placeholder: "Add clinical pearl, Markdown list, or | comparison | table |...",
								"aria-label": "Clinical note for highlight",
								"data-testid": "inspector-note-input",
								className: "w-full rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black px-3 py-2 text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 eink-dark:placeholder:text-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#1E4D45]/35 eink-dark:focus:ring-white/40"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-end gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										setNoteDraft(annotation.noteText ?? "");
										setPreviewNote(false);
										setEditingNote(false);
									},
									className: "min-h-[38px] px-3 rounded-lg text-xs text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white/80 hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15 whitespace-nowrap",
									children: "Cancel"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "submit",
									"data-testid": "inspector-note-save",
									className: "inline-flex items-center gap-1 min-h-[38px] px-3.5 rounded-lg bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold whitespace-nowrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
										className: "w-3.5 h-3.5",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Save Note" })]
								})]
							})
						]
					}) : annotation.noteText ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						"data-testid": "inspector-saved-note",
						className: "rounded-xl bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200/80 dark:border-[#232B35] eink:border-black eink-dark:border-white px-3 py-2 text-xs text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white max-h-36 overflow-y-auto overscroll-contain space-y-1",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownRichText, {
							text: annotation.noteText,
							variant: "note"
						})
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-xl border border-dashed border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white px-3 py-3 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300",
						children: canEdit ? "Tap Add Note on the left to attach a clinical pearl or Markdown table." : "Embedded PDF highlight (read-only)."
					})]
				})]
			})
		});
	}
	const bottomStyle = isKeyboardOpen ? { bottom: `${bottomInset + 8}px` } : void 0;
	const bottomPositionClass = bottomStyle ? "" : wordPacerEnabled ? chromeVisible ? "bottom-[calc(132px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]" : "bottom-[calc(78px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]" : chromeVisible ? "bottom-[calc(68px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]" : "bottom-[calc(16px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-testid": "highlight-inspector",
		"data-annotation-color": annotation.color,
		onClick: (e) => e.stopPropagation(),
		style: bottomStyle,
		className: `fixed ${bottomPositionClass} left-4 right-4 sm:left-1/2 sm:-translate-x-1/2 sm:w-full sm:max-w-md z-50 vade-vv-modal-max-h overflow-y-auto overscroll-contain rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-4 shadow-xl eink:shadow-none eink-dark:shadow-none space-y-3 vade-popover-in`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] font-medium text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-white/75",
						children: sourceLabel
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white line-clamp-3",
						children: summaryText
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-label": "Close annotation detail",
					onClick: onClose,
					className: "min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:min-w-[38px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white eink:text-black eink:hover:bg-neutral-100 eink:hover:text-black eink-dark:text-white eink-dark:hover:bg-white/15 shrink-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
				})]
			}),
			canEdit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2 pt-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[11px] font-medium text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white",
					children: "Color"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex items-center gap-2",
					children: Object.keys(HIGHLIGHT_STYLES).map((col) => {
						const selected = annotation.color === col;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": `inspector-color-${col}`,
							"aria-label": `Change color to ${HIGHLIGHT_STYLES[col].label}`,
							"aria-pressed": selected,
							onClick: () => handleRecolor(col),
							className: `w-7 h-7 rounded-full ${HIGHLIGHT_STYLES[col].swatch} eink:border eink:border-black/40 eink-dark:border eink-dark:border-white/50 transition-transform ${selected ? "ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-[#14191F] eink:ring-black eink-dark:ring-white eink-dark:ring-offset-black scale-110" : "opacity-75 hover:opacity-100"}`
						}, col);
					})
				})]
			}),
			editingNote && canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleSaveNote,
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownFormatToolbar, {
						textareaRef: noteInputRef,
						value: noteDraft,
						onChange: setNoteDraft,
						preview: previewNote,
						onTogglePreview: () => setPreviewNote((p) => !p),
						compact: true,
						testIdPrefix: "inspector-note-md"
					}),
					previewNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "min-h-[76px] max-h-48 overflow-y-auto overscroll-contain rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black px-3 py-2 text-xs text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
						children: noteDraft.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownRichText, {
							text: noteDraft,
							variant: "note"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-slate-400 dark:text-slate-500 eink:text-neutral-700 eink-dark:text-neutral-400 italic",
							children: "Nothing to preview yet."
						})
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						ref: noteInputRef,
						...PROSE_IME_PROPS,
						rows: 3,
						value: noteDraft,
						onChange: (e) => setNoteDraft(e.target.value),
						placeholder: "Add clinical pearl, Markdown list, or | comparison | table |...",
						"aria-label": "Clinical note for highlight",
						"data-testid": "inspector-note-input",
						className: "w-full rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black px-3 py-2 text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 eink-dark:placeholder:text-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#1E4D45]/35 eink-dark:focus:ring-white/40"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-end gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								setNoteDraft(annotation.noteText ?? "");
								setPreviewNote(false);
								setEditingNote(false);
							},
							className: "min-h-[40px] sm:min-h-[38px] px-3 rounded-lg text-xs text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white/80 hover:bg-slate-100 dark:hover:bg-[#1D252F] eink-dark:hover:bg-white/15 whitespace-nowrap",
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "submit",
							"data-testid": "inspector-note-save",
							className: "inline-flex items-center gap-1 min-h-[40px] sm:min-h-[38px] px-3 rounded-lg bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Save Note" })]
						})]
					})
				]
			}) : annotation.noteText ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				"data-testid": "inspector-saved-note",
				className: "rounded-xl bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200/80 dark:border-[#232B35] eink:border-black eink-dark:border-white px-3 py-2 text-xs text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white max-h-52 overflow-y-auto overscroll-contain space-y-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white",
					children: "Note"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownRichText, {
					text: annotation.noteText,
					variant: "note"
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white/40",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5",
					children: [
						canEdit && !editingNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": "inspector-edit-note-btn",
							onClick: () => setEditingNote(true),
							className: "inline-flex items-center gap-1 min-h-[44px] sm:min-h-[40px] px-2.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink-dark:hover:bg-white/15 whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StickyNote, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: annotation.noteText ? "Edit Note" : "Add Note" })]
						}),
						annotation.kind !== "ink" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								onCreateFlashcard(annotation.noteText ? `${resolvedText}\n\nNote: ${annotation.noteText}` : resolvedText, annotation.pageNumber);
								onClose();
							},
							className: "inline-flex items-center gap-1 min-h-[44px] sm:min-h-[40px] px-2.5 rounded-lg text-xs font-semibold text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink-dark:hover:bg-white/15 whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquarePlus, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Make Flashcard" })]
						}),
						onSendToStudyNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": "inspector-send-to-note-btn",
							onClick: () => onSendToStudyNote(annotation, resolvedText),
							className: "inline-flex items-center gap-1 min-h-[44px] sm:min-h-[40px] px-2.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink-dark:hover:bg-white/15 whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Study Note" })]
						})
					]
				}), canEdit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => {
						onDeleteAnnotation(annotation.id);
						onClose();
					},
					className: "inline-flex items-center gap-1 min-h-[44px] sm:min-h-[40px] px-2.5 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 eink:text-black eink-dark:text-white hover:bg-rose-50 dark:hover:bg-rose-950/30 eink-dark:hover:bg-white/15 whitespace-nowrap",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
						className: "w-3.5 h-3.5",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Remove" })]
				})]
			})
		]
	});
});
ReaderAnnotationInspector.displayName = "ReaderAnnotationInspector";
// src/components/reader/ReaderBookmarksDrawer.tsx
var CATEGORY_ORDER = [
	"dosing",
	"crisis",
	"table",
	"general"
];
var ReaderBookmarksDrawer = import_react.memo(({ open, bookTitle, currentPage, currentTopicTitle, bookmarks, onClose, onSaveBookmark, onDeleteBookmark, onJumpToPage }) => {
	const existingOnPage = findBookmarkForPage(bookmarks, currentPage);
	const [formMode, setFormMode] = (0, import_react.useState)("pin");
	const [editingBookmarkId, setEditingBookmarkId] = (0, import_react.useState)(void 0);
	const [labelDraft, setLabelDraft] = (0, import_react.useState)("");
	const [categoryDraft, setCategoryDraft] = (0, import_react.useState)("dosing");
	const [parentIdDraft, setParentIdDraft] = (0, import_react.useState)("");
	const [filterCategory, setFilterCategory] = (0, import_react.useState)("all");
	const [expandedIds, setExpandedIds] = (0, import_react.useState)(() => {
		const initial = /* @__PURE__ */ new Set();
		for (const bm of bookmarks) if (bm.isFolder || bookmarks.some((other) => other.parentId === bm.id)) initial.add(bm.id);
		return initial;
	});
	const drawerRef = (0, import_react.useRef)(null);
	const labelInputRef = (0, import_react.useRef)(null);
	useScrollLock(open);
	useDialogFocus(open, { containerRef: drawerRef });
	useBackHandler(() => {
		if (open) {
			onClose();
			return true;
		}
		return false;
	}, open, { dismissOnEscape: true });
	const treeIndex = (0, import_react.useMemo)(() => buildBookmarkTreeIndex(bookmarks), [bookmarks]);
	const parentSelectOptions = (0, import_react.useMemo)(() => {
		const opts = [];
		const walkOpts = (nodes, depth, seen) => {
			for (const bm of nodes) {
				if (seen.has(bm.id)) continue;
				seen.add(bm.id);
				opts.push({
					id: bm.id,
					label: bm.isFolder ? bm.label : `${bm.label} (p. ${bm.pageNumber})`,
					depth,
					isFolder: Boolean(bm.isFolder)
				});
				const children = treeIndex.childrenByParent.get(bm.id) ?? [];
				if (children.length > 0 && depth < 4) walkOpts(children, depth + 1, seen);
			}
		};
		walkOpts(treeIndex.roots, 0, /* @__PURE__ */ new Set());
		return opts;
	}, [treeIndex]);
	(0, import_react.useEffect)(() => {
		if (!open) return;
		setFormMode("pin");
		if (existingOnPage) {
			setEditingBookmarkId(existingOnPage.id);
			setLabelDraft(existingOnPage.label);
			setCategoryDraft(existingOnPage.category);
			setParentIdDraft(existingOnPage.parentId ?? "");
		} else {
			setEditingBookmarkId(void 0);
			setLabelDraft(currentTopicTitle ? `${currentTopicTitle} (p. ${currentPage})` : "");
			setCategoryDraft("dosing");
			setParentIdDraft("");
		}
	}, [
		open,
		currentPage,
		existingOnPage?.id,
		existingOnPage?.label,
		existingOnPage?.category,
		existingOnPage?.parentId,
		currentTopicTitle
	]);
	(0, import_react.useEffect)(() => {
		if (!open || !existingOnPage) return;
		const ancestors = getBookmarkAncestorIds(existingOnPage.id, treeIndex.byId);
		if (ancestors.length === 0) return;
		setExpandedIds((prev) => {
			if (ancestors.every((id) => prev.has(id))) return prev;
			const next = new Set(prev);
			for (const id of ancestors) next.add(id);
			return next;
		});
	}, [
		open,
		existingOnPage?.id,
		treeIndex
	]);
	const visibleRows = (0, import_react.useMemo)(() => computeVisibleBookmarkRows(treeIndex, expandedIds, filterCategory, ""), [
		treeIndex,
		expandedIds,
		filterCategory
	]);
	if (!open) return null;
	const nonFolderBookmarks = bookmarks.filter((b) => !b.isFolder);
	const renderCategoryIcon = (cat) => {
		switch (cat) {
			case "dosing": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
				className: "w-3.5 h-3.5 shrink-0",
				"aria-hidden": "true"
			});
			case "crisis": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
				className: "w-3.5 h-3.5 shrink-0",
				"aria-hidden": "true"
			});
			case "table": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Table2, {
				className: "w-3.5 h-3.5 shrink-0",
				"aria-hidden": "true"
			});
			default: return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookmark, {
				className: "w-3.5 h-3.5 shrink-0",
				"aria-hidden": "true"
			});
		}
	};
	const toggleExpand = (id) => {
		setExpandedIds((prev) => {
			const next = new Set(prev);
			if (next.has(id)) next.delete(id);
			else next.add(id);
			return next;
		});
	};
	const expandBranchAndAncestors = (parentId) => {
		if (!parentId) return;
		setExpandedIds((prev) => {
			const next = new Set(prev);
			next.add(parentId);
			for (const ancId of getBookmarkAncestorIds(parentId, treeIndex.byId)) next.add(ancId);
			return next;
		});
	};
	const handleStartPinUnder = (parentBm) => {
		setFormMode("pin");
		setEditingBookmarkId(void 0);
		setParentIdDraft(parentBm.id);
		setLabelDraft(currentTopicTitle ? `${currentTopicTitle} (p. ${currentPage})` : "");
		expandBranchAndAncestors(parentBm.id);
		window.setTimeout(() => labelInputRef.current?.focus(), 0);
	};
	const handleSubmit = (e) => {
		e.preventDefault();
		const targetParentId = parentIdDraft || void 0;
		if (targetParentId) expandBranchAndAncestors(targetParentId);
		if (formMode === "folder") {
			onSaveBookmark({
				pageNumber: 0,
				label: labelDraft.trim() || "New Folder",
				category: "general",
				parentId: targetParentId,
				isFolder: true,
				createNew: true
			});
			setFormMode("pin");
			setEditingBookmarkId(existingOnPage?.id);
			setLabelDraft(existingOnPage?.label ?? (currentTopicTitle ? `${currentTopicTitle} (p. ${currentPage})` : ""));
			return;
		}
		const cleanLabel = labelDraft.trim() || `Page ${currentPage}`;
		onSaveBookmark({
			id: editingBookmarkId,
			pageNumber: currentPage,
			label: cleanLabel,
			category: categoryDraft,
			parentId: targetParentId,
			createNew: !editingBookmarkId
		});
	};
	const selectedParent = parentIdDraft ? treeIndex.byId.get(parentIdDraft) : void 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Quick Bookmarks and Pinned Protocols",
		"data-testid": "reader-bookmarks-drawer",
		onClick: (e) => {
			if (e.target === e.currentTarget) onClose();
		},
		className: "fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs overscroll-none vade-backdrop-in",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: drawerRef,
			className: "w-full max-w-sm h-full rounded-l-2xl overflow-hidden bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border-l border-slate-200 dark:border-[#232B35] eink:border-l-[1.5px] eink:border-black eink-dark:border-l-[1.5px] eink-dark:border-white flex flex-col vade-drawer-right",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pt-safe border-b border-slate-200 dark:border-[#232B35] eink:border-black eink-dark:border-white",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-5 py-4 flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-base font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white truncate",
								children: "Pinned Protocols & Bookmarks"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
								children: [bookTitle, " · Nested folders & 1-tap recall"]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": "Close pinned bookmarks",
							onClick: onClose,
							className: "min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1E2630] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleSubmit,
					className: "p-4 border-b border-slate-200/80 dark:border-[#1E252D] eink:border-black eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217]/80 eink:bg-white eink-dark:bg-black space-y-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white truncate",
								children: formMode === "folder" ? "New Bookmark Folder" : editingBookmarkId ? `Update Pin on p. ${currentPage}` : selectedParent ? `Pin p. ${currentPage} inside "${selectedParent.label}"` : `Pin Current Page (p. ${currentPage})`
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": "toggle-new-bookmark-folder-btn",
								onClick: () => {
									if (formMode === "folder") {
										setFormMode("pin");
										setEditingBookmarkId(existingOnPage?.id);
										setLabelDraft(existingOnPage?.label ?? (currentTopicTitle ? `${currentTopicTitle} (p. ${currentPage})` : ""));
									} else {
										setFormMode("folder");
										setEditingBookmarkId(void 0);
										setLabelDraft("");
										window.setTimeout(() => labelInputRef.current?.focus(), 0);
									}
								},
								className: `inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-lg border text-[11px] font-medium shrink-0 transition-colors ${formMode === "folder" ? "bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black border-transparent" : "bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white border-slate-200 dark:border-[#2A333E] eink:border-black eink-dark:border-white"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderPlus, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formMode === "folder" ? "Pin Page" : "New Folder" })]
							})]
						}),
						formMode === "pin" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-4 gap-1",
							role: "radiogroup",
							"aria-label": "Bookmark category",
							children: CATEGORY_ORDER.map((cat) => {
								const selected = categoryDraft === cat;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									role: "radio",
									"aria-checked": selected,
									onClick: () => setCategoryDraft(cat),
									className: `min-h-[40px] px-1.5 rounded-xl text-[11px] font-medium border flex items-center justify-center gap-1 transition-colors ${selected ? "bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black border-transparent" : "bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white"}`,
									children: [renderCategoryIcon(cat), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate",
										children: BOOKMARK_CATEGORY_META[cat].shortLabel
									})]
								}, cat);
							})
						}),
						parentSelectOptions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "bookmark-parent-select",
								className: "text-[11px] font-medium text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white shrink-0",
								children: "Nest under"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								id: "bookmark-parent-select",
								"data-testid": "bookmark-parent-select",
								value: parentIdDraft,
								onChange: (e) => {
									const nextParent = e.target.value;
									setParentIdDraft(nextParent);
									if (formMode === "pin" && existingOnPage && nextParent !== (existingOnPage.parentId ?? "")) setEditingBookmarkId(void 0);
								},
								className: "flex-1 min-w-0 min-h-[38px] px-2.5 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-xs text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "Top level (no parent)"
								}), parentSelectOptions.filter((opt) => opt.id !== editingBookmarkId).map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: opt.id,
									children: `${"\xA0\xA0".repeat(opt.depth)}${opt.depth > 0 ? "└ " : ""}${opt.label}`
								}, opt.id))]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								ref: labelInputRef,
								type: "text",
								...PROSE_IME_PROPS,
								value: labelDraft,
								onChange: (e) => setLabelDraft(e.target.value),
								placeholder: formMode === "folder" ? "e.g., Airway & Crisis Protocols" : BOOKMARK_CATEGORY_META[categoryDraft].placeholder,
								"aria-label": formMode === "folder" ? "Folder name" : "Bookmark label",
								"data-testid": "bookmark-label-input",
								className: "flex-1 min-w-0 min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-[#1E4D45]/35 dark:focus:ring-[#4DA897]/35 eink:focus:ring-black eink-dark:focus:ring-white"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								"data-testid": "pin-current-page-submit",
								className: "inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink:hover:bg-neutral-800 eink-dark:bg-white eink-dark:hover:bg-neutral-200 text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold transition-colors shrink-0",
								children: formMode === "folder" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderPlus, {
									className: "w-3.5 h-3.5",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Create" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookmarkPlus, {
									className: "w-3.5 h-3.5",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: editingBookmarkId ? "Update" : "Pin" })] })
							})]
						})
					]
				}),
				bookmarks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 py-2 border-b border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white flex items-center gap-1 overflow-x-auto",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setFilterCategory("all"),
						className: `min-h-[40px] px-2.5 rounded-xl text-[11px] font-medium whitespace-nowrap transition-colors ${filterCategory === "all" ? "bg-slate-900 dark:bg-slate-100 eink:bg-black eink-dark:bg-white text-white dark:text-slate-900 eink:text-white eink-dark:text-black" : "text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900"}`,
						children: [
							"All (",
							nonFolderBookmarks.length || bookmarks.length,
							")"
						]
					}), CATEGORY_ORDER.map((cat) => {
						const count = nonFolderBookmarks.filter((b) => b.category === cat).length;
						if (count === 0) return null;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setFilterCategory(cat),
							className: `min-h-[40px] px-2.5 rounded-xl text-[11px] font-medium whitespace-nowrap transition-colors ${filterCategory === cat ? "bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black" : "text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900"}`,
							children: [
								BOOKMARK_CATEGORY_META[cat].shortLabel,
								" (",
								count,
								")"
							]
						}, cat);
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					"data-vade-scroll-container": "true",
					className: "flex-1 min-h-0 overflow-y-auto overscroll-contain divide-y divide-slate-100 dark:divide-[#1E252D] eink:divide-black eink-dark:divide-white pb-safe",
					children: visibleRows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-6 py-10 text-center space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
							children: "No pinned pages yet"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 leading-relaxed",
							children: "Pin dosing tables, crisis checklists, or organize bookmarks into nested folders above."
						})]
					}) : visibleRows.map((row) => {
						const bm = row.bookmark;
						const isFolder = Boolean(bm.isFolder);
						const isCurrent = !isFolder && bm.pageNumber === currentPage;
						const indentPx = treeIndex.anyNested ? Math.min(row.depth, 4) * 14 : 0;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							"data-testid": isFolder ? `bookmark-folder-${bm.id}` : `bookmark-item-${bm.pageNumber}`,
							"data-depth": row.depth,
							style: { paddingLeft: `${12 + indentPx}px` },
							className: `pr-3 py-2.5 flex items-center justify-between gap-1.5 min-w-0 ${isCurrent ? "bg-[#1E4D45]/[0.06] dark:bg-[#4DA897]/12 eink:bg-neutral-100 eink-dark:bg-neutral-900" : ""}`,
							children: [
								row.hasChildren ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"data-testid": `bookmark-branch-toggle-${bm.id}`,
									"aria-label": row.isExpanded ? `Collapse ${bm.label}` : `Expand ${bm.label}`,
									"aria-expanded": row.isExpanded,
									onClick: () => toggleExpand(bm.id),
									className: "min-h-[44px] min-w-[36px] shrink-0 flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1E2630]",
									children: row.isExpanded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
										className: "w-4 h-4",
										"aria-hidden": "true"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
										className: "w-4 h-4",
										"aria-hidden": "true"
									})
								}) : treeIndex.anyNested ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									className: row.depth > 0 ? "w-3 self-stretch border-l border-slate-200 dark:border-[#26303B] eink:border-black/40 eink-dark:border-white/40 ml-1 shrink-0" : "w-2 shrink-0"
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										if (isFolder) {
											if (row.hasChildren) toggleExpand(bm.id);
											else if (row.firstTargetPage !== null) {
												onJumpToPage(row.firstTargetPage);
												onClose();
											}
											return;
										}
										onJumpToPage(bm.pageNumber);
										onClose();
									},
									className: "min-w-0 flex-1 text-left flex items-start gap-2.5 group py-0.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `mt-0.5 w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${isFolder ? "bg-slate-100 dark:bg-[#1D252F] text-slate-700 dark:text-slate-200 eink:bg-white eink:border eink:border-black eink:text-black eink-dark:bg-black eink-dark:border eink-dark:border-white eink-dark:text-white" : bm.category === "crisis" ? "bg-rose-500/12 text-rose-700 dark:text-rose-300 eink:bg-white eink:border eink:border-black eink:text-black eink-dark:bg-black eink-dark:border eink-dark:border-white eink-dark:text-white" : "bg-[#1E4D45]/10 dark:bg-[#4DA897]/15 text-[#1E4D45] dark:text-[#7CD0BF] eink:bg-white eink:border eink:border-black eink:text-black eink-dark:bg-black eink-dark:border eink-dark:border-white eink-dark:text-white"}`,
										children: isFolder ? row.isExpanded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderOpen, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Folder, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}) : renderCategoryIcon(bm.category)
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0 flex-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate group-hover:text-[#1E4D45] dark:group-hover:text-[#7CD0BF] eink:group-hover:underline eink-dark:group-hover:underline",
											children: bm.label
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-0.5 text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
											children: isFolder ? `${row.descendantCount} ${row.descendantCount === 1 ? "item" : "items"}${row.firstTargetPage ? ` · starts p. ${row.firstTargetPage}` : ""}` : `${BOOKMARK_CATEGORY_META[bm.category].shortLabel} · p. ${bm.pageNumber}`
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-0.5 shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"data-testid": `bookmark-pin-sub-${bm.id}`,
										"aria-label": `Pin nested bookmark inside ${bm.label}`,
										title: `Pin p. ${currentPage} inside ${bm.label}`,
										onClick: () => handleStartPinUnder(bm),
										className: "min-h-[44px] min-w-[38px] flex items-center justify-center rounded-xl text-slate-400 dark:text-slate-400 hover:text-[#1E4D45] dark:hover:text-[#7CD0BF] eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F]",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CornerDownRight, { className: "w-3.5 h-3.5" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"aria-label": `Remove ${isFolder ? "folder" : "bookmark"} ${bm.label}`,
										onClick: () => onDeleteBookmark(bm.id),
										className: "min-h-[44px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-400 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
									})]
								})
							]
						}, bm.id);
					})
				})
			]
		})
	});
});
ReaderBookmarksDrawer.displayName = "ReaderBookmarksDrawer";
// src/lib/pacerCursorStore.ts
/**
* Lightweight pub/sub store for the active Word Glow pacer cursor.
* Keeping high-frequency WPM ticks out of top-level React component state avoids
* re-rendering the entire reader shell and sibling pages 4-10x per second.
*/
function createPacerCursorStore(initialPage = 1) {
	let snapshot = {
		activePage: initialPage,
		wordIndex: null,
		focusNonce: 0
	};
	const listeners = /* @__PURE__ */ new Set();
	const emit = () => {
		for (const listener of listeners) listener();
	};
	return {
		getSnapshot: () => snapshot,
		subscribe: (listener) => {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},
		setCursor: (activePage, wordIndex, bumpFocus = false) => {
			const nextFocusNonce = bumpFocus ? snapshot.focusNonce + 1 : snapshot.focusNonce;
			if (snapshot.activePage === activePage && snapshot.wordIndex === wordIndex && snapshot.focusNonce === nextFocusNonce) return;
			snapshot = {
				activePage,
				wordIndex,
				focusNonce: nextFocusNonce
			};
			emit();
		},
		setWordIndex: (wordIndex, bumpFocus = false) => {
			const nextFocusNonce = bumpFocus ? snapshot.focusNonce + 1 : snapshot.focusNonce;
			if (snapshot.wordIndex === wordIndex && snapshot.focusNonce === nextFocusNonce) return;
			snapshot = {
				activePage: snapshot.activePage,
				wordIndex,
				focusNonce: nextFocusNonce
			};
			emit();
		},
		bumpFocus: () => {
			snapshot = {
				...snapshot,
				focusNonce: snapshot.focusNonce + 1
			};
			emit();
		}
	};
}
/**
* Subscribes a single page overlay to the active Word Glow index on `pageNumber`.
* Non-active pages always snapshot `null`, so React skips re-rendering them during ticks.
*/
function usePacerPageWordIndex(store, pageNumber, enabled, fallbackWordIndex = null) {
	const subscribe = (0, import_react.useCallback)((onStoreChange) => {
		if (!store || !enabled || pageNumber === void 0) return () => {};
		return store.subscribe(onStoreChange);
	}, [
		store,
		enabled,
		pageNumber
	]);
	const getSnapshot = (0, import_react.useCallback)(() => {
		if (!enabled) return null;
		if (!store || pageNumber === void 0) return fallbackWordIndex;
		const snap = store.getSnapshot();
		return snap.activePage === pageNumber ? snap.wordIndex : null;
	}, [
		enabled,
		store,
		pageNumber,
		fallbackWordIndex
	]);
	return (0, import_react.useSyncExternalStore)(subscribe, getSnapshot, getSnapshot);
}
// src/components/reader/ReaderPdfBionicOverlay.tsx
/**
* Pixel-calibrated Bionic Reading overlay rendered directly over PDF page canvases
* in Vertical Scroll, Horizontal Page Flip, and 2-Page Spread views:
* - Darkens/thickens leading fixation stems directly from the underlying PDF glyphs
*   using sub-pixel synthetic bolding clipped strictly to each stem box (zero boxes/bars).
* - Softens trailing word endings via a single paper-matched SVG veil path
*   while exempting active Word Glow chunks so paced words remain 100% crisp.
*/
var ReaderPdfBionicOverlay = import_react.memo(({ pageViewport, pdfCanvasRef, words, bionicConfig, paperMode, bitmapRevision = 0, pacerEnabled = false, pacerActiveWordIndex = null, pacerCursorStore, pageNumber, pacerChunkSize = 1 }) => {
	const stemCanvasRef = (0, import_react.useRef)(null);
	const activeWordIndex = usePacerPageWordIndex(pacerCursorStore, pageNumber, Boolean(bionicConfig.enabled && bionicConfig.dimSuffix && pacerEnabled), pacerActiveWordIndex);
	const exemptIndices = (0, import_react.useMemo)(() => {
		if (!pacerEnabled || activeWordIndex === null || words.length === 0) return;
		const indices = resolveReadableWordRange(words, activeWordIndex, pacerChunkSize);
		return indices.length > 0 ? new Set(indices) : void 0;
	}, [
		pacerEnabled,
		activeWordIndex,
		pacerChunkSize,
		words
	]);
	const baseGeometry = (0, import_react.useMemo)(() => {
		if (!bionicConfig.enabled || words.length === 0) return {
			stemRects: [],
			suffixRects: []
		};
		return computePdfWordsBionicGeometry(words, bionicConfig.strength, bionicConfig.dimSuffix);
	}, [
		bionicConfig.enabled,
		bionicConfig.strength,
		bionicConfig.dimSuffix,
		words
	]);
	const activeSuffixRects = (0, import_react.useMemo)(() => {
		if (!bionicConfig.enabled || !bionicConfig.dimSuffix || baseGeometry.suffixRects.length === 0) return [];
		if (!exemptIndices) return baseGeometry.suffixRects;
		return baseGeometry.suffixRects.filter((r) => !exemptIndices.has(r.wordIndex));
	}, [
		bionicConfig.enabled,
		bionicConfig.dimSuffix,
		baseGeometry.suffixRects,
		exemptIndices
	]);
	const suffixPathD = (0, import_react.useMemo)(() => {
		if (activeSuffixRects.length === 0) return "";
		return buildPdfBionicSvgRectPath(activeSuffixRects, pageViewport, .35, .35);
	}, [activeSuffixRects, pageViewport]);
	const themeSpec = (0, import_react.useMemo)(() => getPdfBionicThemeSpec(paperMode, bionicConfig.strength), [paperMode, bionicConfig.strength]);
	const paperFilterClass = paperMode === "eink-dark" ? "vade-pdf-eink-dark-paper" : paperMode === "eink" ? "vade-pdf-eink-paper" : paperMode === "night" ? "vade-pdf-night-paper" : "";
	(0, import_react.useEffect)(() => {
		const overlay = stemCanvasRef.current;
		if (!overlay) return;
		if (!bionicConfig.enabled || baseGeometry.stemRects.length === 0) {
			overlay.width = 0;
			overlay.height = 0;
			return;
		}
		const src = pdfCanvasRef.current;
		if (!src || src.width <= 0 || src.height <= 0) return;
		const cw = src.width;
		const ch = src.height;
		if (overlay.width !== cw || overlay.height !== ch) {
			overlay.width = cw;
			overlay.height = ch;
		}
		const ctx = overlay.getContext("2d");
		if (!ctx) return;
		ctx.setTransform(1, 0, 0, 1, 0, 0);
		ctx.clearRect(0, 0, cw, ch);
		const scaleX = cw / Math.max(1, pageViewport.pdfWidth);
		const scaleY = ch / Math.max(1, pageViewport.pdfHeight);
		const dprFactor = Math.max(1, cw / Math.max(1, pageViewport.width));
		ctx.save();
		if (typeof Path2D !== "undefined") {
			const clipPath = new Path2D();
			for (let i = 0; i < baseGeometry.stemRects.length; i++) {
				const r = baseGeometry.stemRects[i];
				const px = r.x1 * scaleX - .6 * dprFactor;
				const py = (pageViewport.pdfHeight - r.y2) * scaleY - .5 * dprFactor;
				const pw = Math.max(1, (r.x2 - r.x1) * scaleX + 1.2 * dprFactor);
				const ph = Math.max(1, (r.y2 - r.y1) * scaleY + 1 * dprFactor);
				clipPath.rect(px, py, pw, ph);
			}
			ctx.clip(clipPath);
		} else {
			ctx.beginPath();
			for (let i = 0; i < baseGeometry.stemRects.length; i++) {
				const r = baseGeometry.stemRects[i];
				const px = r.x1 * scaleX - .6 * dprFactor;
				const py = (pageViewport.pdfHeight - r.y2) * scaleY - .5 * dprFactor;
				const pw = Math.max(1, (r.x2 - r.x1) * scaleX + 1.2 * dprFactor);
				const ph = Math.max(1, (r.y2 - r.y1) * scaleY + 1 * dprFactor);
				ctx.rect(px, py, pw, ph);
			}
			ctx.clip();
		}
		ctx.globalAlpha = themeSpec.stemAlpha;
		for (const offset of themeSpec.stemOffsetsCssPx) ctx.drawImage(src, offset.dx * dprFactor, offset.dy * dprFactor, cw, ch);
		ctx.restore();
	}, [
		bionicConfig.enabled,
		baseGeometry.stemRects,
		pageViewport,
		pdfCanvasRef,
		themeSpec,
		bitmapRevision
	]);
	(0, import_react.useEffect)(() => {
		const overlay = stemCanvasRef.current;
		return () => {
			if (overlay) {
				overlay.width = 0;
				overlay.height = 0;
			}
		};
	}, []);
	if (!bionicConfig.enabled || words.length === 0 || baseGeometry.stemRects.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-testid": "pdf-bionic-overlay",
		"data-bionic-active": "true",
		"data-bionic-strength": bionicConfig.strength,
		"data-bionic-dim": bionicConfig.dimSuffix ? "true" : "false",
		"data-bionic-stems": baseGeometry.stemRects.length,
		"aria-hidden": "true",
		className: "pointer-events-none select-none absolute inset-0 w-full h-full z-[5] overflow-hidden",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
			ref: stemCanvasRef,
			"data-testid": "pdf-bionic-stem-canvas",
			className: `block w-full h-full ${paperFilterClass}`,
			style: { mixBlendMode: themeSpec.blendMode }
		}), suffixPathD && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
			"data-testid": "pdf-bionic-suffix-overlay",
			viewBox: `0 0 ${pageViewport.width} ${pageViewport.height}`,
			className: "pointer-events-none select-none absolute inset-0 w-full h-full",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				"data-testid": "pdf-bionic-suffix-path",
				d: suffixPathD,
				fill: themeSpec.suffixVeilRgba
			})
		})]
	});
});
ReaderPdfBionicOverlay.displayName = "ReaderPdfBionicOverlay";
// src/components/reader/ReaderPdfWordGlowOverlay.tsx
/**
* High-precision SVG Word-by-Word Glow overlay rendered directly over PDF pages
* in Vertical Scroll, Horizontal Page Flip, and Two-Page Spread views.
* Merges consecutive active words on the same logical line so 1-3 word chunks
* glow cleanly without covering underlying bitmap glyphs.
*/
var ReaderPdfWordGlowOverlay = import_react.memo(({ pageViewport, words, activeWordIndex: activeWordIndexProp = null, pacerCursorStore, pageNumber, enabled = true, chunkSize, paperMode }) => {
	const resolvedActiveWordIndex = usePacerPageWordIndex(pacerCursorStore, pageNumber, enabled, activeWordIndexProp);
	const glowBoxes = (0, import_react.useMemo)(() => {
		if (!enabled || resolvedActiveWordIndex === null || words.length === 0) return [];
		const activeIndices = resolveReadableWordRange(words, resolvedActiveWordIndex, chunkSize);
		if (activeIndices.length === 0) return [];
		const boxes = [];
		for (const idx of activeIndices) {
			const w = words[idx];
			if (!w) continue;
			const last = boxes[boxes.length - 1];
			if (last && last.lineIndex === w.lineIndex && last.column === w.column) {
				last.x1 = Math.min(last.x1, w.x1);
				last.y1 = Math.min(last.y1, w.y1);
				last.x2 = Math.max(last.x2, w.x2);
				last.y2 = Math.max(last.y2, w.y2);
			} else boxes.push({
				x1: w.x1,
				y1: w.y1,
				x2: w.x2,
				y2: w.y2,
				lineIndex: w.lineIndex,
				column: w.column
			});
		}
		return boxes;
	}, [
		enabled,
		words,
		resolvedActiveWordIndex,
		chunkSize
	]);
	if (glowBoxes.length === 0) return null;
	const spec = getWordGlowThemeSpec(paperMode);
	const padX = 3;
	const padY = 2;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		"data-testid": "pdf-word-glow-overlay",
		"aria-hidden": "true",
		viewBox: `0 0 ${pageViewport.width} ${pageViewport.height}`,
		className: "pointer-events-none select-none absolute inset-0 w-full h-full z-15 overflow-visible",
		style: { filter: spec.isEink || spec.shadowCss === "none" ? void 0 : spec.shadowCss },
		children: glowBoxes.map((b, i) => {
			const left = b.x1 * pageViewport.scale - padX;
			const top = (pageViewport.pdfHeight - b.y2) * pageViewport.scale - padY;
			const width = Math.max(8, (b.x2 - b.x1) * pageViewport.scale + 6);
			const height = Math.max(10, (b.y2 - b.y1) * pageViewport.scale + 4);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				"data-testid": "pdf-word-glow-rect",
				x: left.toFixed(1),
				y: top.toFixed(1),
				width: width.toFixed(1),
				height: height.toFixed(1),
				rx: spec.isEink ? 2 : 5,
				fill: spec.fillRgba,
				stroke: spec.strokeColor,
				strokeWidth: spec.strokeWidthPx
			}, `${b.lineIndex}_${i}`);
		})
	});
});
// src/components/reader/ReaderSpreadSecondaryPage.tsx
/**
* Renders the companion right-hand page in Optional 2-Page Landscape Spread mode on tablets/desktops,
* with full custom word-snap selection (double-tap, 320ms long-press + loupe, 1-swipe Highlight/Underline).
*/
var ReaderSpreadSecondaryPage = import_react.memo(({ pdfDoc, bookId, bookTitle, topicTitle, pageNumber, targetWidth, zoom, annotations, searchMatches, activeSearchMatchId, highlightColor, penStrokeWidth, tool = "read", activeSelectionPage = null, selectionClearNonce = 0, isEinkReader, isDarkEink = false, nightPaper, bionicReading, pacerEnabled = false, pacerChunkSize = 1, pacerActiveWordIndex = null, pacerCursorStore, onSelectAnnotation, onActivatePdfLink, onFocusPage, onEmbeddedAnnotsChange, onPacerPageWordsChange, onPacerSelectWord, onSelectionCommit, onSwipeAnnotationCommit, onSelectionDraggingChange }) => {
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
var ReaderBottomDock = import_react.memo(({ visible, tool, readerHandedness = "right", bookmarkCount = 0, isCurrentPageBookmarked = false, readingRulerEnabled, hasCurrentTopic, isCurrentTopicCompleted, showToolsSheet, toolsTriggerRef, isEinkReader, isDarkEink, totalPages, spreadPair, onQuickToggleAnnotate, onQuickTogglePen, onToggleReadingRuler, onToggleCompleteCurrentTopic, onOpenCrossLookup, onToggleBookmarks, onToggleToolsSheet }) => {
	const safeTotal = Math.max(1, totalPages);
	const isLeftHanded = readerHandedness === "left";
	const isHighlighting = tool === "highlight" || tool === "underline" || tool === "snip";
	const isPenActive = tool === "pen";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [isEinkReader && !visible && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		"data-testid": "eink-minimal-folio",
		className: `pointer-events-none fixed bottom-[calc(0.5rem+max(0px,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] right-3 z-20 px-2.5 py-0.5 rounded-xl text-[11px] font-mono-num border ${isDarkEink ? "bg-black border-white text-white" : "bg-white border-black text-black"}`,
		children: formatSpreadPageLabel(spreadPair, safeTotal)
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
		"aria-hidden": !visible,
		"data-testid": "pdf-bottom-toolbar",
		"data-handedness": readerHandedness,
		className: `absolute bottom-0 inset-x-0 z-30 px-2.5 sm:px-4 pt-1.5 pb-safe rounded-t-2xl bg-white/95 dark:bg-[#11161C]/95 eink:bg-white eink-dark:bg-black backdrop-blur-md border-t border-slate-200/90 dark:border-[#1E252D] eink:border-t-[1.5px] eink:border-black eink-dark:border-t-[1.5px] eink-dark:border-white overflow-hidden transition-transform duration-200 ease-out ${visible ? "translate-y-0" : "translate-y-full pointer-events-none"}`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
			"aria-label": "Reader quick actions",
			className: `mx-auto max-w-4xl min-h-[48px] flex items-center gap-2 ${isLeftHanded ? "flex-row-reverse" : "flex-row"}`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 min-w-0 overflow-x-auto vade-no-scrollbar touch-pan-x flex items-center gap-1.5 sm:gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"aria-label": isHighlighting ? "Exit highlight mode" : "Highlight tool",
						"aria-pressed": isHighlighting,
						"data-testid": "dock-annotate-btn",
						onClick: onQuickToggleAnnotate,
						className: `shrink-0 sm:flex-1 min-h-[46px] min-w-[64px] px-3 py-1.5 rounded-xl flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-medium whitespace-nowrap transition-colors ${isHighlighting ? "bg-amber-500/20 text-amber-900 dark:text-amber-300 eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black font-semibold" : "text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1C232C] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15"}`,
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
						className: `shrink-0 sm:flex-1 min-h-[46px] min-w-[64px] px-3 py-1.5 rounded-xl flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-medium whitespace-nowrap transition-colors ${isPenActive ? "bg-[#1E4D45]/14 text-[#1E4D45] dark:bg-[#4DA897]/22 dark:text-[#7CD0BF] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black font-semibold" : "text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1C232C] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15"}`,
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
						className: `shrink-0 sm:flex-1 min-h-[46px] min-w-[64px] px-3 py-1.5 rounded-xl flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-medium whitespace-nowrap transition-colors ${readingRulerEnabled ? "bg-[#1E4D45]/14 text-[#1E4D45] dark:bg-[#4DA897]/22 dark:text-[#7CD0BF] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black font-semibold" : "text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1C232C] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15"}`,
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
						className: `shrink-0 sm:flex-1 min-h-[46px] min-w-[68px] px-3 py-1.5 rounded-xl flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-medium whitespace-nowrap transition-colors disabled:opacity-35 ${hasCurrentTopic && isCurrentTopicCompleted ? "bg-[#1E4D45] text-white dark:bg-[#4DA897] dark:text-[#0B0E11] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black font-semibold" : "text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1C232C] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15"}`,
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
						className: `shrink-0 sm:flex-1 min-h-[46px] min-w-[72px] px-3 py-1.5 rounded-xl flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-medium whitespace-nowrap transition-colors ${isCurrentPageBookmarked ? "bg-[#1E4D45]/12 text-[#1E4D45] dark:bg-[#4DA897]/20 dark:text-[#7CD0BF] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black font-semibold" : "text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1C232C] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15"}`,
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
					onOpenCrossLookup && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-testid": "dock-cross-lookup-btn",
						onClick: onOpenCrossLookup,
						"aria-label": "Compare across textbooks",
						title: "Cross-Textbook Lookup",
						className: "shrink-0 sm:flex-1 min-h-[46px] min-w-[68px] px-3 py-1.5 rounded-xl flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-medium whitespace-nowrap text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1C232C] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15 transition-colors",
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
				className: `shrink-0 ${isLeftHanded ? "pr-2 border-r border-slate-200/80 dark:border-[#1E252D] eink:border-black eink-dark:border-white" : "pl-2 border-l border-slate-200/80 dark:border-[#1E252D] eink:border-black eink-dark:border-white"}`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					ref: toolsTriggerRef,
					type: "button",
					"data-testid": "reader-tools-trigger",
					"aria-label": "Reader tools and display settings",
					"aria-haspopup": "dialog",
					"aria-expanded": showToolsSheet,
					onClick: onToggleToolsSheet,
					className: `shrink-0 min-h-[46px] min-w-[64px] sm:min-w-[82px] px-3 sm:px-3.5 py-1.5 rounded-xl flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-colors ${showToolsSheet ? "bg-[#1E4D45] text-white dark:bg-[#4DA897] dark:text-[#0B0E11] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black" : "bg-slate-100/80 dark:bg-[#1B222B] eink:bg-white eink:border eink:border-black eink-dark:bg-black eink-dark:border eink-dark:border-white text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-slate-200/80 dark:hover:bg-[#232C37]"}`,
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
// src/components/reader/ReaderToolsSheet.tsx
/**
* Grouped Reader Tools Sheet organizing all reading layout, display paper, and study capture
* tools into 3 scannable sections. Renders as a responsive bottom sheet on phones and an
* anchored floating panel on desktop/tablets.
*/
var ReaderToolsSheet = ({ open, sheetRef, readerHandedness, scrollMode, reflowMode, zoom, autoCropMargins, columnSnap, canSpread, twoPageSpread, isVisualLandscape, orientationMode, immersiveMode, readingRuler, bionicReading, wordPacer, paperMode, isEinkReader, einkTapZones, tool, highlightColor, palmRejection, onClose, onSelectReadingMode, onZoomOut, onZoomReset, onZoomIn, onToggleAutoCrop, onCycleColumnSnap, onToggleTwoPageSpread, onToggleOrientation, onToggleImmersive, onToggleReadingRuler, onChangeRulerLines, onChangeRulerDimLevel, onToggleRulerLock, onRecenterRuler, onToggleBionicReading, onChangeBionicStrength, onToggleBionicDimSuffix, onToggleWordPacer, onChangePacerWpm, onChangePacerChunkSize, onTogglePacerPunctuationPauses, onSelectPaperMode, onToggleEinkTapZones, onTriggerEinkRefresh, onSelectTool, onSelectColor, onTogglePalmRejection, onOpenNewCardModal, onSendPageToStudyNote, onOpenCompleteSheet, onOpenGlobalSearch }) => {
	useScrollLock(open);
	if (!open) return null;
	const activeReadingMode = reflowMode ? "reflow" : scrollMode;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		"aria-hidden": "true",
		onClick: onClose,
		className: "fixed inset-0 z-40 bg-black/35 sm:bg-transparent backdrop-blur-[1px] sm:backdrop-blur-none overscroll-none vade-backdrop-in sm:animate-none"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: sheetRef,
		role: "dialog",
		"aria-modal": "false",
		"aria-label": "Reader tools",
		"data-testid": "reader-tools-sheet",
		"data-vade-scroll-container": "true",
		className: `fixed z-50 inset-x-0 bottom-0 sm:inset-x-auto ${readerHandedness === "left" ? "sm:left-4" : "sm:right-4"} sm:bottom-[calc(66px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] w-full sm:w-[372px] max-h-[82dvh] overflow-y-auto overscroll-contain rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border-t sm:border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white shadow-2xl pb-safe vade-sheet-up sm:vade-popover-in`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "sticky top-0 z-10 bg-white/95 dark:bg-[#14191F]/95 eink:bg-white eink-dark:bg-black backdrop-blur-md px-4 pt-2.5 pb-2 border-b border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white/40",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sm:hidden mx-auto mb-2 w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600 eink:bg-black eink-dark:bg-white" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white",
					children: "Reader Tools"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					"aria-label": "Close reader tools",
					className: "min-h-[44px] min-w-[44px] sm:min-h-[40px] sm:min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1E2630]",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "p-3.5 space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-label": "Reading and layout",
					className: "space-y-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "px-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 eink:text-neutral-700 eink-dark:text-neutral-300",
							children: "Reading & Layout"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							role: "radiogroup",
							"aria-label": "Reading layout mode",
							"data-testid": "reader-layout-mode-switcher",
							className: "grid grid-cols-3 gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200/80 dark:border-[#26303B] eink:border-black eink-dark:border-white",
							children: [
								{
									id: "vertical",
									label: "Scroll",
									Icon: ArrowUpDown
								},
								{
									id: "horizontal",
									label: "Page Flip",
									Icon: ArrowLeftRight
								},
								{
									id: "reflow",
									label: "Reflow",
									Icon: TextAlignStart
								}
							].map(({ id, label, Icon }) => {
								const active = activeReadingMode === id;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									role: "radio",
									"aria-checked": active,
									"data-testid": `layout-mode-${id}`,
									onClick: () => onSelectReadingMode(id),
									className: `min-h-[40px] px-2 rounded-xl inline-flex items-center justify-center gap-1.5 text-xs font-medium transition-colors whitespace-nowrap ${active ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-slate-900 dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-slate-100"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label })]
								}, id);
							})
						}),
						!reflowMode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2 px-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
								children: "Page Zoom"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: zoom <= .75,
										"aria-label": "Zoom out",
										onClick: onZoomOut,
										className: "min-h-[44px] min-w-[44px] sm:min-h-[40px] sm:min-w-[40px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] disabled:opacity-35",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ZoomOut, { className: "w-4 h-4" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"aria-label": `Current zoom ${formatZoomPercent(zoom)}. Tap to reset to 100%`,
										onClick: onZoomReset,
										className: "min-h-[44px] sm:min-h-[40px] min-w-[56px] px-2 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white font-mono-num text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F]",
										children: formatZoomPercent(zoom)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: zoom >= 3,
										"aria-label": "Zoom in",
										onClick: onZoomIn,
										className: "min-h-[44px] min-w-[44px] sm:min-h-[40px] sm:min-w-[40px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] disabled:opacity-35",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ZoomIn, { className: "w-4 h-4" })
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-1.5",
							children: [
								!reflowMode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"aria-pressed": autoCropMargins,
									"data-testid": "auto-crop-toggle",
									onClick: onToggleAutoCrop,
									className: `min-h-[44px] px-3 rounded-xl border flex items-center justify-between gap-2 text-xs font-medium transition-colors ${autoCropMargins ? "border-[#1E4D45] bg-[#1E4D45]/10 text-[#1E4D45] dark:border-[#4DA897] dark:bg-[#4DA897]/15 dark:text-[#7CD0BF] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white" : "border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1B222B]"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1.5 truncate",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scan, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate",
											children: "Auto-Crop"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-semibold opacity-80",
										children: autoCropMargins ? "On" : "Off"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "column-snap-toggle",
									onClick: onCycleColumnSnap,
									className: `min-h-[44px] px-3 rounded-xl border flex items-center justify-between gap-2 text-xs font-medium transition-colors ${columnSnap !== "full" ? "border-[#1E4D45] bg-[#1E4D45]/10 text-[#1E4D45] dark:border-[#4DA897] dark:bg-[#4DA897]/15 dark:text-[#7CD0BF] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white" : "border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1B222B]"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1.5 truncate",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Columns2, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate",
											children: "2-Col Snap"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-semibold capitalize opacity-80",
										children: columnSnap
									})]
								})] }),
								canSpread && !reflowMode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"aria-pressed": twoPageSpread,
									"data-testid": "two-page-spread-toggle",
									onClick: onToggleTwoPageSpread,
									className: `min-h-[44px] px-3 rounded-xl border flex items-center justify-between gap-2 text-xs font-medium transition-colors ${twoPageSpread ? "border-[#1E4D45] bg-[#1E4D45]/10 text-[#1E4D45] dark:border-[#4DA897] dark:bg-[#4DA897]/15 dark:text-[#7CD0BF] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white" : "border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1B222B]"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1.5 truncate",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate",
											children: "2-Page Spread"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-semibold opacity-80",
										children: twoPageSpread ? "On" : "Off"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "tools-rotate-btn",
									onClick: onToggleOrientation,
									className: "min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white flex items-center justify-between gap-2 text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1B222B] transition-colors",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1.5 truncate",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCw, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate",
											children: isVisualLandscape ? "Portrait" : "Landscape"
										})]
									}), orientationMode !== "auto" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-semibold capitalize opacity-75",
										children: orientationMode
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"aria-pressed": readingRuler.enabled,
									"data-testid": "tools-focus-ruler-toggle",
									onClick: onToggleReadingRuler,
									className: `min-h-[44px] px-3 rounded-xl border flex items-center justify-between gap-2 text-xs font-medium transition-colors ${readingRuler.enabled ? "border-[#1E4D45] bg-[#1E4D45]/10 text-[#1E4D45] dark:border-[#4DA897] dark:bg-[#4DA897]/15 dark:text-[#7CD0BF] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white" : "border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1B222B]"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1.5 truncate",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanLine, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate",
											children: "Focus Ruler"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-semibold opacity-80",
										children: readingRuler.enabled ? `${readingRuler.lines}L` : "Off"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"aria-pressed": immersiveMode,
									"data-testid": "tools-immersive-toggle",
									onClick: onToggleImmersive,
									className: `min-h-[44px] px-3 rounded-xl border flex items-center justify-between gap-2 text-xs font-medium transition-colors ${immersiveMode ? "border-[#1E4D45] bg-[#1E4D45]/10 text-[#1E4D45] dark:border-[#4DA897] dark:bg-[#4DA897]/15 dark:text-[#7CD0BF] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white" : "border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1B222B]"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1.5 truncate",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Maximize2, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate",
											children: "Immersive"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-semibold opacity-80",
										children: immersiveMode ? "On" : "Off"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"aria-pressed": bionicReading.enabled,
									"data-testid": "tools-bionic-reading-toggle",
									onClick: onToggleBionicReading,
									className: `min-h-[44px] px-3 rounded-xl border flex items-center justify-between gap-2 text-xs font-medium transition-colors ${bionicReading.enabled ? "border-[#1E4D45] bg-[#1E4D45]/10 text-[#1E4D45] dark:border-[#4DA897] dark:bg-[#4DA897]/15 dark:text-[#7CD0BF] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white" : "border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1B222B]"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1.5 truncate",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Type, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate",
											children: "Bionic Text"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-semibold opacity-80",
										children: bionicReading.enabled ? BIONIC_STRENGTH_LABELS[bionicReading.strength] : "Off"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"aria-pressed": wordPacer.enabled,
									"data-testid": "tools-word-pacer-toggle",
									onClick: onToggleWordPacer,
									className: `min-h-[44px] px-3 rounded-xl border flex items-center justify-between gap-2 text-xs font-medium transition-colors ${wordPacer.enabled ? "border-[#1E4D45] bg-[#1E4D45]/10 text-[#1E4D45] dark:border-[#4DA897] dark:bg-[#4DA897]/15 dark:text-[#7CD0BF] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white" : "border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1B222B]"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1.5 truncate",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AudioLines, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate",
											children: "Follow & Listen"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-mono-num font-semibold opacity-80",
										children: wordPacer.enabled ? `${wordPacer.wpm}` : "Off"
									})]
								})
							]
						}),
						readingRuler.enabled && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							"data-testid": "tools-focus-ruler-panel",
							className: "rounded-xl border border-slate-200/90 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/80 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-2.5 space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
										children: "Window Height"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										role: "radiogroup",
										"aria-label": "Focus ruler height in lines",
										className: "inline-flex items-center gap-1",
										children: [
											1,
											2,
											3
										].map((n) => {
											const active = readingRuler.lines === n;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												role: "radio",
												"aria-checked": active,
												"data-testid": `tools-ruler-lines-${n}`,
												onClick: () => onChangeRulerLines(n),
												className: `min-h-[40px] sm:min-h-[36px] min-w-[44px] px-2 rounded-xl border text-[11px] font-mono-num font-medium transition-colors ${active ? "border-[#1E4D45] bg-[#1E4D45]/12 text-[#1E4D45] dark:border-[#4DA897] dark:bg-[#4DA897]/20 dark:text-[#7CD0BF] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white font-semibold" : "border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
												children: [n, "L"]
											}, n);
										})
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
										children: "Mask Dim"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										role: "radiogroup",
										"aria-label": "Focus ruler dimming strength",
										className: "inline-flex items-center gap-1",
										children: [
											"soft",
											"medium",
											"deep"
										].map((level) => {
											const active = readingRuler.dimLevel === level;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												role: "radio",
												"aria-checked": active,
												"data-testid": `tools-ruler-dim-${level}`,
												onClick: () => onChangeRulerDimLevel(level),
												className: `min-h-[40px] sm:min-h-[36px] px-2.5 rounded-xl border text-[11px] font-medium transition-colors ${active ? "border-[#1E4D45] bg-[#1E4D45]/12 text-[#1E4D45] dark:border-[#4DA897] dark:bg-[#4DA897]/20 dark:text-[#7CD0BF] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white font-semibold" : "border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
												children: RULER_DIM_LABELS[level]
											}, level);
										})
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5 pt-0.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										"aria-pressed": readingRuler.locked,
										"data-testid": "tools-ruler-lock-toggle",
										onClick: onToggleRulerLock,
										className: `flex-1 min-h-[40px] sm:min-h-[36px] px-2.5 rounded-xl border inline-flex items-center justify-center gap-1.5 text-[11px] font-medium transition-colors ${readingRuler.locked ? "border-[#1E4D45] bg-[#1E4D45]/12 text-[#1E4D45] dark:border-[#4DA897] dark:bg-[#4DA897]/20 dark:text-[#7CD0BF] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white font-semibold" : "border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"}`,
										children: [readingRuler.locked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockOpen, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: readingRuler.locked ? "Position Locked" : "Lock Position" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"data-testid": "tools-ruler-recenter-btn",
										onClick: onRecenterRuler,
										className: "min-h-[40px] sm:min-h-[36px] px-3 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white text-[11px] font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1B222B]",
										children: "Center"
									})]
								})
							]
						}),
						bionicReading.enabled && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							"data-testid": "tools-bionic-panel",
							className: "rounded-xl border border-slate-200/90 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/80 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-2.5 space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
									children: "Fixation Strength"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									role: "radiogroup",
									"aria-label": "Bionic fixation strength",
									className: "inline-flex items-center gap-1",
									children: [
										"subtle",
										"balanced",
										"strong"
									].map((strength) => {
										const active = bionicReading.strength === strength;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											role: "radio",
											"aria-checked": active,
											"data-testid": `tools-bionic-strength-${strength}`,
											onClick: () => onChangeBionicStrength(strength),
											className: `min-h-[40px] sm:min-h-[36px] px-2.5 rounded-xl border text-[11px] font-medium transition-colors whitespace-nowrap ${active ? "border-[#1E4D45] bg-[#1E4D45]/12 text-[#1E4D45] dark:border-[#4DA897] dark:bg-[#4DA897]/20 dark:text-[#7CD0BF] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white font-semibold" : "border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
											children: BIONIC_STRENGTH_LABELS[strength]
										}, strength);
									})
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
									children: "Soften Word Endings"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"aria-pressed": bionicReading.dimSuffix,
									"data-testid": "tools-bionic-dim-toggle",
									onClick: onToggleBionicDimSuffix,
									className: `min-h-[40px] sm:min-h-[36px] px-3 rounded-xl border inline-flex items-center gap-1.5 text-[11px] font-medium transition-colors whitespace-nowrap ${bionicReading.dimSuffix ? "border-[#1E4D45] bg-[#1E4D45]/12 text-[#1E4D45] dark:border-[#4DA897] dark:bg-[#4DA897]/20 dark:text-[#7CD0BF] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white font-semibold" : "border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: bionicReading.dimSuffix ? "Softened" : "Full Ink" })]
								})]
							})]
						}),
						wordPacer.enabled && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							"data-testid": "tools-word-pacer-panel",
							className: "rounded-xl border border-slate-200/90 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/80 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-2.5 space-y-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gauge, {
												className: "w-3.5 h-3.5 shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Pacing Speed" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													"aria-label": "Decrease WPM by 25",
													disabled: wordPacer.wpm <= 120,
													onClick: () => onChangePacerWpm(wordPacer.wpm - 25),
													className: "min-h-[40px] min-w-[40px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-center rounded-lg border border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white disabled:opacity-35",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, {
														className: "w-3 h-3",
														"aria-hidden": "true"
													})
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													"data-testid": "tools-pacer-wpm-value",
													className: "min-w-[66px] text-center font-mono-num text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
													children: [wordPacer.wpm, " WPM"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													"aria-label": "Increase WPM by 25",
													disabled: wordPacer.wpm >= 600,
													onClick: () => onChangePacerWpm(wordPacer.wpm + 25),
													className: "min-h-[40px] min-w-[40px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-center rounded-lg border border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white disabled:opacity-35",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
														className: "w-3 h-3",
														"aria-hidden": "true"
													})
												})
											]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "range",
										"aria-label": "Word pacer speed in words per minute",
										"data-testid": "tools-pacer-wpm-slider",
										min: 120,
										max: 600,
										step: 10,
										value: wordPacer.wpm,
										onChange: (e) => onChangePacerWpm(Number(e.target.value)),
										className: "w-full accent-[#1E4D45] dark:accent-[#4DA897] eink:accent-black eink-dark:accent-white cursor-pointer"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
										children: "Words Per Step"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										role: "radiogroup",
										"aria-label": "Words highlighted per pacer step",
										className: "inline-flex items-center gap-1",
										children: [
											1,
											2,
											3
										].map((size) => {
											const active = wordPacer.chunkSize === size;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												role: "radio",
												"aria-checked": active,
												"data-testid": `tools-pacer-chunk-${size}`,
												onClick: () => onChangePacerChunkSize(size),
												className: `min-h-[40px] sm:min-h-[36px] min-w-[46px] px-2 rounded-xl border text-[11px] font-mono-num font-medium transition-colors whitespace-nowrap ${active ? "border-[#1E4D45] bg-[#1E4D45]/12 text-[#1E4D45] dark:border-[#4DA897] dark:bg-[#4DA897]/20 dark:text-[#7CD0BF] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white font-semibold" : "border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
												children: [
													size,
													" ",
													size === 1 ? "word" : "words"
												]
											}, size);
										})
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
										children: "Natural Punctuation Pause"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"aria-pressed": wordPacer.punctuationPauses,
										"data-testid": "tools-pacer-pause-toggle",
										onClick: onTogglePacerPunctuationPauses,
										className: `min-h-[40px] sm:min-h-[36px] px-3 rounded-xl border text-[11px] font-medium transition-colors whitespace-nowrap ${wordPacer.punctuationPauses ? "border-[#1E4D45] bg-[#1E4D45]/12 text-[#1E4D45] dark:border-[#4DA897] dark:bg-[#4DA897]/20 dark:text-[#7CD0BF] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white font-semibold" : "border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
										children: wordPacer.punctuationPauses ? "On" : "Off"
									})]
								})
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "border-t border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white/40" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-label": "Paper and display",
					className: "space-y-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "px-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 eink:text-neutral-700 eink-dark:text-neutral-300",
							children: "Paper & Display"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							role: "radiogroup",
							"aria-label": "Reader paper display mode",
							"data-testid": "reader-paper-mode-switcher",
							className: "grid grid-cols-2 gap-1.5",
							children: [
								{
									id: "paper",
									label: "Daylight",
									Icon: Sun,
									swatch: "bg-[#FAF9F6] border-slate-300"
								},
								{
									id: "night",
									label: "Night Call",
									Icon: Moon,
									swatch: "bg-[#181C21] border-slate-600"
								},
								{
									id: "eink",
									label: "E-Ink",
									Icon: FileText,
									swatch: "bg-white border-black"
								},
								{
									id: "eink-dark",
									label: "E-Ink Dark",
									Icon: Contrast,
									swatch: "bg-black border-white"
								}
							].map(({ id, label, Icon, swatch }) => {
								const active = paperMode === id;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									role: "radio",
									"aria-checked": active,
									"data-testid": `paper-mode-${id}`,
									onClick: () => onSelectPaperMode(id),
									className: `min-h-[44px] px-3 rounded-xl border flex items-center justify-between gap-2 text-xs font-medium transition-colors ${active ? "border-[#1E4D45] bg-[#1E4D45]/10 text-[#1E4D45] dark:border-[#4DA897] dark:bg-[#4DA897]/15 dark:text-[#7CD0BF] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white font-semibold" : "border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1B222B]"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-2 truncate",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate",
											children: label
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										className: `w-3.5 h-3.5 rounded-full border shrink-0 ${swatch}`
									})]
								}, id);
							})
						}),
						isEinkReader && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": "eink-tap-zones-toggle",
								onClick: onToggleEinkTapZones,
								className: "min-h-[44px] px-3 rounded-xl border border-black eink-dark:border-white flex items-center justify-between gap-1.5 text-xs font-medium text-black eink-dark:text-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate",
									children: "Tap Zones"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] font-bold",
									children: einkTapZones ? "ON" : "OFF"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": "eink-refresh-btn",
								onClick: onTriggerEinkRefresh,
								className: "min-h-[44px] px-3 rounded-xl border border-black eink-dark:border-white flex items-center justify-center gap-1.5 text-xs font-medium text-black eink-dark:text-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate",
									children: "Full Refresh"
								})]
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "border-t border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white/40" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-label": "Study and capture",
					className: "space-y-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "px-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 eink:text-neutral-700 eink-dark:text-neutral-300",
							children: "Study & Capture"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-5 gap-1",
							children: [
								{
									id: "read",
									label: "Read",
									Icon: MousePointerClick
								},
								{
									id: "highlight",
									label: "Highlight",
									Icon: Highlighter
								},
								{
									id: "underline",
									label: "Underline",
									Icon: Underline
								},
								{
									id: "pen",
									label: "Pen",
									Icon: PenTool
								},
								{
									id: "snip",
									label: "Snip",
									Icon: Crop
								}
							].map(({ id, label, Icon }) => {
								const active = tool === id;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"aria-pressed": active,
									"data-testid": `tools-mode-${id}`,
									onClick: () => onSelectTool(id),
									className: `min-h-[48px] px-1 py-1.5 rounded-xl border flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors ${active ? "border-[#1E4D45] bg-[#1E4D45]/12 text-[#1E4D45] dark:border-[#4DA897] dark:bg-[#4DA897]/20 dark:text-[#7CD0BF] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white font-semibold" : "border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1B222B]"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
										className: "w-4 h-4 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate max-w-full",
										children: label
									})]
								}, id);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2 px-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex items-center gap-1.5",
								children: Object.keys(HIGHLIGHT_STYLES).map((col) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-label": `Default highlight color ${HIGHLIGHT_STYLES[col].label}`,
									"aria-pressed": highlightColor === col,
									onClick: () => onSelectColor(col),
									className: `w-7 h-7 rounded-full ${HIGHLIGHT_STYLES[col].swatch} eink:border eink:border-black/40 eink-dark:border eink-dark:border-white/50 transition-transform ${highlightColor === col ? "ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-[#14191F] eink:ring-black eink-dark:ring-white eink-dark:ring-offset-black scale-105" : "opacity-75 hover:opacity-100"}`
								}, col))
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"aria-pressed": palmRejection,
								onClick: onTogglePalmRejection,
								className: `inline-flex items-center gap-1 min-h-[40px] sm:min-h-[36px] px-2.5 rounded-xl border text-[11px] font-medium transition-colors whitespace-nowrap ${palmRejection ? "border-[#1E4D45] bg-[#1E4D45]/10 text-[#1E4D45] dark:border-[#4DA897] dark:bg-[#4DA897]/15 dark:text-[#7CD0BF] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white" : "border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hand, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: palmRejection ? "Stylus Only" : "Palm Guard" })]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: onOpenNewCardModal,
									className: "w-full min-h-[44px] px-3 rounded-xl flex items-center gap-2.5 text-xs font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15 transition-colors",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
										className: "w-4 h-4 shrink-0 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "New Clinical Pearl Flashcard" })]
								}),
								onSendPageToStudyNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "tools-cite-page-in-note-btn",
									onClick: onSendPageToStudyNote,
									className: "w-full min-h-[44px] px-3 rounded-xl flex items-center gap-2.5 text-xs font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15 transition-colors",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
										className: "w-4 h-4 shrink-0 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cite Current Page in Study Note" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: onOpenCompleteSheet,
									className: "w-full min-h-[44px] px-3 rounded-xl flex items-center gap-2.5 text-xs font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15 transition-colors",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
										className: "w-4 h-4 shrink-0 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Mark Section Complete" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: onOpenGlobalSearch,
									className: "w-full min-h-[44px] px-3 rounded-xl flex items-center gap-2.5 text-xs font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15 transition-colors",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
										className: "w-4 h-4 shrink-0 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Search Entire Library & Notes" })]
								})
							]
						})
					]
				})
			]
		})]
	})] });
};
// src/lib/reflowWordSelection.ts
var WORD_CHAR_RX = /[\p{L}\p{N}_'-]/u;
/**
* Expands a character offset inside a text node string to the enclosing word boundaries.
* If the offset lands on whitespace or trailing punctuation, snaps to the nearest adjacent word.
*/
function findWordBoundsAtOffset(text, rawOffset) {
	if (!text || text.trim().length === 0) return null;
	const len = text.length;
	let pos = Math.max(0, Math.min(len - 1, rawOffset));
	if (!WORD_CHAR_RX.test(text[pos])) {
		if (pos > 0 && WORD_CHAR_RX.test(text[pos - 1])) pos -= 1;
		else if (pos + 1 < len && WORD_CHAR_RX.test(text[pos + 1])) pos += 1;
		else {
			let found = -1;
			for (let d = 1; d <= 6; d++) {
				if (pos + d < len && WORD_CHAR_RX.test(text[pos + d])) {
					found = pos + d;
					break;
				}
				if (pos - d >= 0 && WORD_CHAR_RX.test(text[pos - d])) {
					found = pos - d;
					break;
				}
			}
			if (found < 0) return null;
			pos = found;
		}
	}
	let start = pos;
	while (start > 0 && WORD_CHAR_RX.test(text[start - 1])) start -= 1;
	let end = pos + 1;
	while (end < len && WORD_CHAR_RX.test(text[end])) end += 1;
	while (start < end && (text[start] === "-" || text[start] === "'")) start += 1;
	while (end > start && (text[end - 1] === "-" || text[end - 1] === "'")) end -= 1;
	if (end <= start) return null;
	return {
		start,
		end,
		word: text.slice(start, end)
	};
}
/**
* Merges fragmented `Range.getClientRects()` boxes (e.g. across inline `<strong>`, `<em>`,
* or `<mark>` spans on the same wrapped line) into crisp per-line highlight quads relative
* to the Reflow scroll container.
*/
function mergeReflowClientRects(rects) {
	const valid = rects.filter((r) => r.width >= 1.5 && r.height >= 4).sort((a, b) => {
		const aMid = a.top + a.height * .5;
		const bMid = b.top + b.height * .5;
		if (Math.abs(aMid - bMid) > Math.min(a.height, b.height) * .45) return aMid - bMid;
		return a.left - b.left;
	});
	if (valid.length <= 1) return valid;
	const lines = [];
	for (const r of valid) {
		const rMid = r.top + r.height * .5;
		let placed = false;
		for (const line of lines) {
			const ref = line[0];
			const refMid = ref.top + ref.height * .5;
			const tol = Math.max(4, Math.min(r.height, ref.height) * .5);
			if (Math.abs(rMid - refMid) <= tol) {
				line.push(r);
				placed = true;
				break;
			}
		}
		if (!placed) lines.push([r]);
	}
	const merged = [];
	for (const line of lines) {
		line.sort((a, b) => a.left - b.left);
		let cur = { ...line[0] };
		for (let i = 1; i < line.length; i++) {
			const next = line[i];
			const curRight = cur.left + cur.width;
			const nextRight = next.left + next.width;
			if (next.left <= curRight + 6) {
				const left = Math.min(cur.left, next.left);
				const top = Math.min(cur.top, next.top);
				const right = Math.max(curRight, nextRight);
				const bottom = Math.max(cur.top + cur.height, next.top + next.height);
				cur = {
					left,
					top,
					width: right - left,
					height: bottom - top
				};
			} else {
				merged.push(cur);
				cur = { ...next };
			}
		}
		merged.push(cur);
	}
	return merged;
}
/**
* Computes top-left start handle and bottom-right end handle anchors from merged Reflow quads.
*/
function computeReflowHandleAnchors(rects) {
	if (rects.length === 0) return null;
	const first = rects[0];
	const last = rects[rects.length - 1];
	return {
		start: {
			x: first.left,
			yTop: first.top,
			yBottom: first.top + first.height
		},
		end: {
			x: last.left + last.width,
			yTop: last.top,
			yBottom: last.top + last.height
		}
	};
}
/**
* Normalizes extracted Reflow passage text to match `matchSelectedTextToPdfRects`.
*/
function normalizeReflowSelectedText(raw, maxLen = 800) {
	return raw.replace(/\s+/g, " ").trim().slice(0, maxLen);
}
/**
* Caret hit-test probe offsets ordered from closest intra-line snaps outward
* across ~24px vertical paragraph spacing (`space-y-3.5` + line leading) so
* Reflow selection handle drags never pause between paragraphs.
*/
var REFLOW_CARET_PROBE_OFFSETS = [
	[0, 0],
	[0, -5],
	[0, 5],
	[-6, 0],
	[6, 0],
	[0, -10],
	[0, 10],
	[0, -16],
	[0, 16],
	[0, -24],
	[0, 24]
];
// src/components/reader/ReaderMediaLightbox.tsx
var MIN_ZOOM = 1;
var MAX_ZOOM = 3;
var ZOOM_STEPS = [
	1,
	1.5,
	2,
	2.5,
	3
];
var ReaderMediaLightbox = ({ media, pdfDoc, paperMode, cachedFullPageUrl, onCacheFullPageUrl, onClose, onOpenInPageView }) => {
	const dialogRef = (0, import_react.useRef)(null);
	const viewportRef = (0, import_react.useRef)(null);
	const dragStartRef = (0, import_react.useRef)(null);
	const pinchStartRef = (0, import_react.useRef)(null);
	const lastTapAtRef = (0, import_react.useRef)(0);
	const [hiResUrl, setHiResUrl] = (0, import_react.useState)(() => media.mode === "full-page" && cachedFullPageUrl ? cachedFullPageUrl : null);
	const [loadingHiRes, setLoadingHiRes] = (0, import_react.useState)(!(media.mode === "full-page" && cachedFullPageUrl));
	const [renderError, setRenderError] = (0, import_react.useState)(null);
	const [retryNonce, setRetryNonce] = (0, import_react.useState)(0);
	const [zoom, setZoom] = (0, import_react.useState)(1);
	const [showOriginalColors, setShowOriginalColors] = (0, import_react.useState)(false);
	const [isDragging, setIsDragging] = (0, import_react.useState)(false);
	const [imgFailed, setImgFailed] = (0, import_react.useState)(false);
	const isEinkLight = paperMode === "eink";
	const isEinkDark = paperMode === "eink-dark";
	const isEink = isEinkLight || isEinkDark;
	const isNight = paperMode === "night";
	const hasPaperFilter = isNight || isEink;
	const clampZoom = (0, import_react.useCallback)((next) => {
		return Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Math.round(next * 100) / 100));
	}, []);
	const stepZoom = (0, import_react.useCallback)((direction) => {
		setZoom((prev) => {
			if (direction > 0) return ZOOM_STEPS.find((s) => s > prev + .05) ?? MAX_ZOOM;
			const prevSteps = ZOOM_STEPS.filter((s) => s < prev - .05);
			return prevSteps.length > 0 ? prevSteps[prevSteps.length - 1] : MIN_ZOOM;
		});
	}, []);
	(0, import_react.useEffect)(() => {
		if (media.mode === "full-page" && cachedFullPageUrl && retryNonce === 0) {
			setHiResUrl(cachedFullPageUrl);
			setLoadingHiRes(false);
			setRenderError(null);
			return;
		}
		let cancelled = false;
		setLoadingHiRes(true);
		setRenderError(null);
		(async () => {
			try {
				const rendered = await renderPdfPageRegionDataUrl(pdfDoc, media.pageNumber, {
					pdfRect: media.mode === "crop" ? media.pdfRect : void 0,
					desiredScale: media.mode === "crop" ? 2.75 : 2.1
				});
				if (cancelled) return;
				setHiResUrl(rendered.dataUrl);
				setImgFailed(false);
				if (media.mode === "full-page" && onCacheFullPageUrl) onCacheFullPageUrl(media.pageNumber, rendered.dataUrl);
			} catch (err) {
				if (cancelled) return;
				setRenderError(err instanceof Error ? err.message : "Unable to render high-resolution preview.");
			} finally {
				if (!cancelled) setLoadingHiRes(false);
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [
		pdfDoc,
		media.mode,
		media.pageNumber,
		media.pdfRect,
		cachedFullPageUrl,
		onCacheFullPageUrl,
		retryNonce
	]);
	useScrollLock(true);
	useDialogFocus(true, { containerRef: dialogRef });
	useBackHandler(() => {
		onClose();
		return true;
	}, true, { dismissOnEscape: true });
	(0, import_react.useEffect)(() => {
		const onKeyDown = (e) => {
			if (e.key === "+" || e.key === "=") {
				e.preventDefault();
				stepZoom(1);
			} else if (e.key === "-" || e.key === "_") {
				e.preventDefault();
				stepZoom(-1);
			} else if (e.key === "0") {
				e.preventDefault();
				setZoom(1);
			}
		};
		window.addEventListener("keydown", onKeyDown, true);
		return () => window.removeEventListener("keydown", onKeyDown, true);
	}, [stepZoom]);
	const activeImageSrc = hiResUrl ?? media.previewUrl ?? null;
	const imageFilterClass = showOriginalColors ? "" : isEinkDark ? "vade-pdf-eink-dark-paper" : isEinkLight ? "vade-pdf-eink-paper" : isNight ? "vade-pdf-night-paper" : "";
	const handleImageClick = (e) => {
		e.stopPropagation();
		const now = Date.now();
		if (now - lastTapAtRef.current <= 300) {
			lastTapAtRef.current = 0;
			setZoom((z) => z > 1.15 ? 1 : 2);
		} else lastTapAtRef.current = now;
	};
	const handleWheel = (e) => {
		if (e.ctrlKey || e.metaKey) {
			e.preventDefault();
			const delta = e.deltaY < 0 ? .25 : -.25;
			setZoom((prev) => clampZoom(prev + delta));
		}
	};
	const handleMouseDown = (e) => {
		if (zoom <= 1.01 || !viewportRef.current) return;
		dragStartRef.current = {
			x: e.clientX,
			y: e.clientY,
			scrollLeft: viewportRef.current.scrollLeft,
			scrollTop: viewportRef.current.scrollTop
		};
		setIsDragging(true);
	};
	const handleMouseMove = (e) => {
		if (!dragStartRef.current || !viewportRef.current) return;
		const dx = e.clientX - dragStartRef.current.x;
		const dy = e.clientY - dragStartRef.current.y;
		viewportRef.current.scrollLeft = dragStartRef.current.scrollLeft - dx;
		viewportRef.current.scrollTop = dragStartRef.current.scrollTop - dy;
	};
	const handleMouseUp = () => {
		dragStartRef.current = null;
		setIsDragging(false);
	};
	const handleTouchStart = (e) => {
		if (e.touches.length === 2) {
			const dist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
			pinchStartRef.current = {
				dist: Math.max(1, dist),
				zoom
			};
		}
	};
	const handleTouchMove = (e) => {
		if (e.touches.length === 2 && pinchStartRef.current) {
			const scaleRatio = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY) / pinchStartRef.current.dist;
			setZoom(clampZoom(pinchStartRef.current.zoom * scaleRatio));
		}
	};
	const handleTouchEnd = () => {
		pinchStartRef.current = null;
	};
	const chromeBarClass = isEinkDark ? "bg-black text-white border-white" : isEinkLight ? "bg-white text-black border-black" : isNight ? "bg-[#11161C]/95 text-[#E4EAF0] border-[#26303B] backdrop-blur-md" : "bg-white/95 text-slate-900 border-slate-200 backdrop-blur-md";
	const backdropClass = isEinkDark ? "bg-black" : isEinkLight ? "bg-white" : isNight ? "bg-[#090C10]/94" : "bg-slate-950/75 backdrop-blur-xs";
	const subtleBtnClass = isEinkDark ? "border border-white text-white hover:bg-white hover:text-black" : isEinkLight ? "border border-black text-black hover:bg-black hover:text-white" : isNight ? "border border-[#2B3540] text-slate-200 hover:bg-[#1D252F]" : "border border-slate-200 text-slate-700 hover:bg-slate-100";
	const primaryBtnClass = isEinkDark ? "bg-white text-black border border-white" : isEinkLight ? "bg-black text-white border border-black" : isNight ? "bg-[#4DA897] text-[#0B0E11] hover:bg-[#60baa9]" : "bg-[#1E4D45] text-white hover:bg-[#183f38]";
	const subtitleLabel = media.mode === "full-page" ? `Original PDF layout · Page ${media.pageNumber} of ${media.totalPages}` : media.kind === "table" ? `Clinical table · Page ${media.pageNumber} of ${media.totalPages}` : `Embedded figure · Page ${media.pageNumber} of ${media.totalPages}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: dialogRef,
		role: "dialog",
		"aria-modal": "true",
		"aria-label": media.title,
		"data-testid": "reflow-media-lightbox",
		"data-lightbox-mode": media.mode,
		onClick: (e) => {
			e.stopPropagation();
			if (e.target === e.currentTarget) onClose();
		},
		className: `fixed inset-0 z-50 flex flex-col overscroll-none ${backdropClass} transition-opacity duration-150`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `shrink-0 flex items-center justify-between gap-3 px-4 pt-[calc(0.625rem+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))] pb-2.5 rounded-b-2xl border-b ${chromeBarClass}`,
				onClick: (e) => e.stopPropagation(),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-semibold truncate leading-snug",
						children: media.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs opacity-70 truncate font-mono-num",
						children: [subtitleLabel, loadingHiRes && activeImageSrc ? " · Sharpening…" : ""]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					"data-testid": "lightbox-close-btn",
					onClick: onClose,
					"aria-label": "Close visual preview",
					className: `min-h-[44px] min-w-[44px] px-2.5 rounded-xl flex items-center justify-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E4D45] ${subtleBtnClass}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
						className: "w-4 h-4 shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "hidden sm:inline",
						children: "Close"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				ref: viewportRef,
				"data-testid": "lightbox-viewport",
				"data-vade-scroll-container": "true",
				onClick: (e) => {
					e.stopPropagation();
					if (e.target === e.currentTarget) onClose();
				},
				onWheel: handleWheel,
				onMouseDown: handleMouseDown,
				onMouseMove: handleMouseMove,
				onMouseUp: handleMouseUp,
				onMouseLeave: handleMouseUp,
				onTouchStart: handleTouchStart,
				onTouchMove: handleTouchMove,
				onTouchEnd: handleTouchEnd,
				className: `flex-1 min-h-0 overflow-auto overscroll-contain p-4 sm:p-6 flex items-center justify-center ${zoom > 1.01 ? isDragging ? "cursor-grabbing" : "cursor-grab" : "cursor-zoom-in"}`,
				children: activeImageSrc && !imgFailed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "m-auto flex flex-col items-center",
					style: {
						width: zoom > 1 ? `${Math.round(zoom * 100)}%` : "auto",
						maxWidth: zoom > 1 ? "none" : "100%"
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `rounded-xl overflow-hidden border ${isEinkDark ? "border-white bg-black" : isEinkLight ? "border-black bg-white" : isNight ? "border-[#2B3540] bg-[#161B22] shadow-2xl" : "border-slate-200 bg-white shadow-2xl"}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: activeImageSrc,
							alt: media.caption || media.title,
							referrerPolicy: "no-referrer",
							draggable: false,
							onClick: handleImageClick,
							onError: () => setImgFailed(true),
							"data-testid": "lightbox-image",
							className: `block select-none transition-opacity duration-150 ${imageFilterClass}`,
							style: {
								width: zoom > 1 ? "100%" : "auto",
								maxWidth: zoom > 1 ? "none" : "min(100%, 960px)",
								maxHeight: zoom > 1 ? "none" : "calc(100dvh - 190px)",
								height: "auto"
							}
						})
					}), media.caption && media.caption !== media.title && zoom <= 1.05 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: `mt-3 max-w-2xl text-center text-xs leading-relaxed ${isEink ? "opacity-85" : "text-slate-200"}`,
						children: media.caption
					})]
				}) : loadingHiRes ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `flex flex-col items-center gap-3 rounded-2xl border px-6 py-8 ${chromeBarClass}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
						className: "w-6 h-6 animate-spin",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-medium",
						children: media.mode === "full-page" ? `Rendering original page ${media.pageNumber}…` : "Rendering high-resolution visual…"
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `max-w-sm w-full rounded-2xl border p-6 text-center space-y-3 ${chromeBarClass}`,
					onClick: (e) => e.stopPropagation(),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-semibold",
							children: "Preview unavailable"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs opacity-75",
							children: renderError || "This visual could not be rendered in lightbox view."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-center gap-2 pt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setImgFailed(false);
									setRetryNonce((n) => n + 1);
								},
								className: `min-h-[40px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${subtleBtnClass}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, {
									className: "w-3.5 h-3.5",
									"aria-hidden": "true"
								}), "Retry"]
							}), onOpenInPageView && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									onClose();
									onOpenInPageView(media.pageNumber);
								},
								className: `min-h-[40px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${primaryBtnClass}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
									className: "w-3.5 h-3.5",
									"aria-hidden": "true"
								}), "Open in Page View"]
							})]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `shrink-0 flex flex-wrap items-center justify-between gap-2 px-4 pt-2.5 pb-[calc(0.625rem+max(0px,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] rounded-t-2xl border-t ${chromeBarClass}`,
				onClick: (e) => e.stopPropagation(),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": "lightbox-zoom-out",
							disabled: zoom <= 1.01,
							onClick: () => stepZoom(-1),
							"aria-label": "Zoom out",
							className: `min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center transition-colors disabled:opacity-35 whitespace-nowrap shrink-0 ${subtleBtnClass}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, {
								className: "w-4 h-4",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": "lightbox-zoom-reset",
							onClick: () => setZoom(1),
							"aria-label": "Reset zoom to fit",
							className: `min-h-[44px] px-3 rounded-xl text-xs font-mono-num font-semibold whitespace-nowrap shrink-0 transition-colors ${subtleBtnClass}`,
							children: [Math.round(zoom * 100), "%"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": "lightbox-zoom-in",
							disabled: zoom >= 2.99,
							onClick: () => stepZoom(1),
							"aria-label": "Zoom in",
							className: `min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center transition-colors disabled:opacity-35 whitespace-nowrap shrink-0 ${subtleBtnClass}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
								className: "w-4 h-4",
								"aria-hidden": "true"
							})
						}),
						hasPaperFilter && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": "lightbox-original-colors-toggle",
							"aria-pressed": showOriginalColors,
							onClick: () => setShowOriginalColors((v) => !v),
							className: `min-h-[44px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${showOriginalColors ? primaryBtnClass : subtleBtnClass}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
								className: "w-3.5 h-3.5 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Original Colors" })]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 ml-auto",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "hidden md:inline text-[11px] opacity-65 whitespace-nowrap",
						children: "Double-tap to zoom · Drag to pan"
					}), onOpenInPageView && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-testid": "lightbox-open-page-view",
						onClick: () => {
							onClose();
							onOpenInPageView(media.pageNumber);
						},
						className: `min-h-[44px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${primaryBtnClass}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
							className: "w-3.5 h-3.5 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open in Page View" })]
					})]
				})]
			})
		]
	});
};
// src/components/reader/ReaderTopicDivider.tsx
/**
* Quiet, non-interactive hairline section divider placed between pages
* (or in the outer top paper margin in page-flip mode).
* Zero floating overlays, zero pill boxes, zero distraction while reading.
*/
var ReaderTopicDivider = import_react.memo(({ topic, paperMode, variant = "vertical", pageNumber, maxWidthPx }) => {
	const isEinkLight = paperMode === "eink";
	const isEinkDark = paperMode === "eink-dark";
	const isNight = paperMode === "night";
	const ruleClass = isEinkDark ? "bg-white/75" : isEinkLight ? "bg-black/70" : isNight ? "bg-slate-400/20" : "bg-slate-400/30";
	const titleClass = isEinkDark ? "text-white" : isEinkLight ? "text-black" : isNight ? "text-slate-200/90" : "text-slate-700";
	const metaClass = isEinkDark ? "text-neutral-300" : isEinkLight ? "text-neutral-700" : isNight ? "text-slate-400/80" : "text-slate-500";
	const pageSpan = formatTopicPageSpan(topic);
	const heightClass = variant === "vertical" ? "h-[44px] shrink-0" : "py-1.5";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "separator",
		"aria-label": `Section: ${topic.title}, ${pageSpan}`,
		"data-testid": pageNumber !== void 0 ? `topic-inline-divider-${pageNumber}` : "topic-inline-divider",
		style: maxWidthPx ? { maxWidth: `${maxWidthPx}px` } : void 0,
		className: `pointer-events-none select-none w-full ${variant === "reflow" ? "" : "max-w-[min(100%,680px)] mx-auto px-2"} ${heightClass} flex items-center gap-3`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				"aria-hidden": "true",
				className: `h-px flex-1 min-w-[16px] ${ruleClass}`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 max-w-[82%] flex items-baseline gap-1.5 text-[11px] leading-none",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `font-semibold truncate ${titleClass}`,
						children: topic.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						className: `shrink-0 ${metaClass}`,
						children: "·"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `font-mono-num shrink-0 whitespace-nowrap text-[10px] ${metaClass}`,
						children: pageSpan
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				"aria-hidden": "true",
				className: `h-px flex-1 min-w-[16px] ${ruleClass}`
			})
		]
	});
});
ReaderTopicDivider.displayName = "ReaderTopicDivider";
// src/components/reader/ReaderReflowView.tsx
var EMPTY_REFLOW_TOPICS = [];
var EMPTY_REFLOW_PAGE_ANNOTS = [];
var EMPTY_REFLOW_WORDS = [];
var REFLOW_FONT_SIZE_KEY = "vade_reflow_font_size";
var REFLOW_FONT_FAMILY_KEY = "vade_reflow_font_family";
var REFLOW_LINE_SPACING_KEY = "vade_reflow_line_spacing";
var MAX_CACHED_REFLOW_PAGES = 28;
var REFLOW_LONG_PRESS_MS = 320;
var REFLOW_LONG_PRESS_MOVE_SLOP_PX = 10;
var REFLOW_DOUBLE_TAP_MS = 320;
var REFLOW_DOUBLE_TAP_RADIUS_PX = 44;
function getInlineAnnotationStyle(kind, color, paperMode) {
	const spec = HIGHLIGHT_STYLES[color] ?? HIGHLIGHT_STYLES.amber;
	if (kind === "underline") return {
		backgroundColor: "transparent",
		color: "inherit",
		textDecorationLine: "underline",
		textDecorationStyle: "solid",
		textDecorationColor: paperMode === "eink-dark" ? "#FFFFFF" : paperMode === "eink" ? "#000000" : paperMode === "night" ? spec.nightStroke : spec.daylightStroke,
		textDecorationThickness: "2px",
		textUnderlineOffset: "3px",
		textDecorationSkipInk: "auto"
	};
	if (paperMode === "eink-dark") return {
		backgroundColor: "#262626",
		color: "#FFFFFF",
		borderBottom: "1.5px solid #FFFFFF",
		borderRadius: "2px",
		padding: "0 1px"
	};
	if (paperMode === "eink") return {
		backgroundColor: "#E5E5E5",
		color: "#000000",
		borderBottom: "1.5px solid #000000",
		borderRadius: "2px",
		padding: "0 1px"
	};
	if (paperMode === "night") return {
		backgroundColor: `${spec.nightFill}BF`,
		color: "#F4F7FA",
		borderRadius: "3px",
		padding: "0 1.5px"
	};
	return {
		backgroundColor: `${spec.daylightFill}8C`,
		color: "#1A1F24",
		borderRadius: "3px",
		padding: "0 1.5px"
	};
}
function renderStyledLeaf(text, bold, italic, bionicReading, pacerEnabled, wordTracker) {
	const bionicEnabled = Boolean(bionicReading?.enabled);
	if (!bionicEnabled && !pacerEnabled) {
		if (bold && italic) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
			className: "font-semibold italic",
			children: text
		});
		if (bold) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
			className: "font-semibold",
			children: text
		});
		if (italic) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", {
			className: "italic",
			children: text
		});
		return text;
	}
	const tokens = splitTextIntoWordTokens(text);
	const strength = bionicReading?.strength ?? "balanced";
	return tokens.map((tok, idx) => {
		if (tok.isSpace) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Fragment, { children: tok.text }, idx);
		let wordIdx;
		if (pacerEnabled && wordTracker) {
			wordIdx = wordTracker.words.length;
			wordTracker.words.push({ text: tok.text });
		}
		let inner = tok.text;
		if (bionicEnabled && tok.isReadable) {
			const split = computeBionicSplit(tok.text, strength);
			if (split.isReadable && split.segments.length > 0) inner = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				split.leading,
				split.segments.map((seg, segIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_react.Fragment, { children: [
					seg.prefix && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
						className: bold ? "font-extrabold" : "font-bold",
						children: seg.prefix
					}),
					seg.suffix && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `vade-bionic-suffix ${bold ? "font-normal" : ""}`,
						children: seg.suffix
					}),
					seg.sep
				] }, segIdx)),
				split.trailing
			] });
		} else if (bold) inner = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
			className: "font-semibold",
			children: tok.text
		});
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			"data-reflow-word": "true",
			"data-pacer-page": pacerEnabled && wordTracker ? wordTracker.pageNumber : void 0,
			"data-pacer-word-idx": wordIdx,
			className: `${pacerEnabled ? "vade-pacer-word cursor-pointer" : ""} ${italic ? "italic" : ""}`.trim(),
			children: inner
		}, idx);
	});
}
function renderAnnotatedRuns(runs, fallbackText, pageAnnotations, paperMode, onInspectAnnotation, bionicReading, pacerEnabled = false, wordTracker) {
	const effectiveRuns = runs && runs.length > 0 ? runs : [{ text: fallbackText }];
	const segments = segmentRunsWithAnnotations(effectiveRuns, pageAnnotations);
	const annotById = new Map(pageAnnotations.map((a) => [a.id, a]));
	return segments.map((seg, idx) => {
		const content = renderStyledLeaf(seg.text, seg.bold, seg.italic, bionicReading, pacerEnabled, wordTracker);
		if (!seg.annotation) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Fragment, { children: content }, idx);
		const fullAnn = annotById.get(seg.annotation.id);
		const isUnderline = seg.annotation.kind === "underline";
		const markStyle = getInlineAnnotationStyle(seg.annotation.kind, seg.annotation.color, paperMode);
		const labelPreview = (seg.annotation.selectedText ?? seg.text).slice(0, 60);
		const handleActivate = (e) => {
			const sel = window.getSelection();
			if (sel && !sel.isCollapsed && sel.toString().trim().length >= 2) return;
			e.stopPropagation();
			if (fullAnn && onInspectAnnotation) onInspectAnnotation(fullAnn);
		};
		const commonProps = {
			role: "button",
			tabIndex: 0,
			"data-testid": "reflow-annotation-mark",
			"data-annotation-id": seg.annotation.id,
			"data-annotation-kind": seg.annotation.kind,
			"data-annotation-color": seg.annotation.color,
			"aria-label": `Inspect ${seg.annotation.kind}: ${labelPreview}`,
			style: markStyle,
			className: "cursor-pointer transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-current",
			onClick: handleActivate,
			onKeyDown: (e) => {
				if (e.key === "Enter" || e.key === " ") {
					e.preventDefault();
					handleActivate(e);
				}
			}
		};
		if (isUnderline) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			...commonProps,
			children: [content, seg.showNoteIcon && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StickyNote, {
				"data-testid": "reflow-annotation-note-icon",
				className: "inline-block w-3 h-3 ml-1 -mt-0.5 align-baseline opacity-80",
				"aria-hidden": "true"
			})]
		}, idx);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("mark", {
			...commonProps,
			children: [content, seg.showNoteIcon && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StickyNote, {
				"data-testid": "reflow-annotation-note-icon",
				className: "inline-block w-3 h-3 ml-1 -mt-0.5 align-baseline opacity-80",
				"aria-hidden": "true"
			})]
		}, idx);
	});
}
var ReflowPageSection = import_react.memo(({ pageNumber: p, totalPages, entry, rawVadeAnnots, openingTopic, paperMode, mutedClass, isEinkLight, isEinkDark, isNight, bionicReading, pacerEnabled, onSelectAnnotation, onOpenLightbox, onRegisterNode, onPageWordsComputed }) => {
	const renderedContent = (0, import_react.useMemo)(() => {
		if (!entry || entry.error || entry.blocks.length === 0) return {
			nodes: null,
			words: EMPTY_REFLOW_WORDS
		};
		const hydratedVadeAnnots = entry.positioned ? rawVadeAnnots.map((ann) => {
			if (ann.selectedText?.trim() || ann.rects.length === 0) return ann;
			const text = extractTextForPositionedRects(entry.positioned, ann.rects);
			return text ? {
				...ann,
				selectedText: text
			} : ann;
		}) : rawVadeAnnots;
		const pageAnnotations = [...entry.embeddedAnnotations ?? [], ...hydratedVadeAnnots];
		const wordTracker = pacerEnabled ? {
			pageNumber: p,
			words: []
		} : void 0;
		return {
			nodes: entry.blocks.map((block) => {
				if (block.kind === "heading") {
					const cls = block.headingLevel === 1 ? "text-[1.45em] font-semibold leading-snug pt-3 pb-1 tracking-tight break-words" : block.headingLevel === 2 ? "text-[1.22em] font-semibold leading-snug pt-2.5 break-words" : "text-[1.06em] font-semibold leading-snug pt-1.5 break-words";
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						"data-reflow-block-text": block.text,
						className: cls,
						children: renderAnnotatedRuns(block.runs, block.text, pageAnnotations, paperMode, onSelectAnnotation, bionicReading, pacerEnabled, wordTracker)
					}, block.id);
				}
				if (block.kind === "list-item") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					"data-reflow-block-text": block.text,
					className: "pl-4 break-words",
					children: renderAnnotatedRuns(block.runs, block.text, pageAnnotations, paperMode, onSelectAnnotation, bionicReading, pacerEnabled, wordTracker)
				}, block.id);
				if (block.kind === "callout") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
					"data-reflow-block-text": block.text,
					className: `rounded-xl border p-3.5 text-[0.94em] break-words ${isEinkDark ? "border-white bg-black" : isEinkLight ? "border-black bg-white" : isNight ? "border-[#334150] bg-[#182029]" : "border-[#1E4D45]/25 bg-[#1E4D45]/[0.05]"}`,
					children: renderAnnotatedRuns(block.runs, block.text, pageAnnotations, paperMode, onSelectAnnotation, bionicReading, pacerEnabled, wordTracker)
				}, block.id);
				if ((block.kind === "figure" || block.kind === "table") && block.figure) {
					const fig = block.figure;
					const isTable = block.kind === "table";
					const visualLabel = fig.caption || (isTable ? `Table · Page ${p}` : `Figure · Page ${p}`);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("figure", {
						"data-testid": `reflow-visual-${block.id}`,
						"data-visual-kind": block.kind,
						className: `my-4 rounded-xl border overflow-hidden transition-colors ${isEinkDark ? "border-white bg-black" : isEinkLight ? "border-black bg-white" : isNight ? "border-[#2B3540] bg-[#171D24] hover:border-[#4DA897]/60" : "border-slate-200 bg-white hover:border-[#1E4D45]/45"}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: (e) => {
								e.stopPropagation();
								onOpenLightbox({
									mode: "crop",
									pageNumber: p,
									totalPages,
									kind: isTable ? "table" : "figure",
									title: visualLabel,
									caption: fig.caption,
									previewUrl: fig.dataUrl,
									pdfRect: fig.pdfRect
								});
							},
							"aria-label": `Inspect ${visualLabel} in zoomable lightbox`,
							className: "group block w-full text-left p-2.5 sm:p-3 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1E4D45]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: fig.dataUrl,
								alt: visualLabel,
								referrerPolicy: "no-referrer",
								loading: "lazy",
								className: `mx-auto max-w-full h-auto rounded-lg block ${isEinkDark ? "vade-pdf-eink-dark-paper" : isEinkLight ? "vade-pdf-eink-paper" : isNight ? "vade-pdf-night-paper" : ""}`
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figcaption", {
								className: `mt-2.5 pt-2 border-t flex items-center justify-between gap-3 text-xs ${isEinkDark ? "border-white/30 text-white" : isEinkLight ? "border-black/20 text-black" : isNight ? "border-[#252E38] text-slate-300" : "border-slate-100 text-slate-600"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "min-w-0 flex-1 break-words leading-snug",
									children: visualLabel
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1 text-[11px] font-medium opacity-75 group-hover:opacity-100 whitespace-nowrap shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ZoomIn, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Zoom" })]
								})]
							})]
						})
					}, block.id);
				}
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					"data-reflow-block-text": block.text,
					className: "break-words hyphens-auto",
					children: renderAnnotatedRuns(block.runs, block.text, pageAnnotations, paperMode, onSelectAnnotation, bionicReading, pacerEnabled, wordTracker)
				}, block.id);
			}),
			words: wordTracker?.words ?? EMPTY_REFLOW_WORDS
		};
	}, [
		entry,
		rawVadeAnnots,
		paperMode,
		bionicReading,
		pacerEnabled,
		p,
		totalPages,
		isEinkDark,
		isEinkLight,
		isNight,
		onSelectAnnotation,
		onOpenLightbox
	]);
	(0, import_react.useEffect)(() => {
		onPageWordsComputed(p, renderedContent.words, Boolean(entry && !entry.loading));
	}, [
		p,
		renderedContent.words,
		entry,
		onPageWordsComputed
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		ref: (el) => onRegisterNode(p, el),
		"data-reflow-page": p,
		"data-testid": `reflow-page-${p}`,
		className: "space-y-4 min-w-0",
		children: [
			openingTopic && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderTopicDivider, {
				topic: openingTopic,
				paperMode,
				variant: "reflow",
				pageNumber: p
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				"data-reflow-folio": "true",
				className: `flex items-center justify-between gap-3 pt-2.5 border-t ${mutedClass}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 min-w-0 text-[11px] font-mono-num tracking-wide",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "whitespace-nowrap",
						children: [
							"Page ",
							p,
							" of ",
							totalPages
						]
					}), entry?.hasScannedFallback && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "truncate opacity-80",
						children: "· Scanned page"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					"data-testid": `reflow-peek-page-${p}`,
					onClick: (e) => {
						e.stopPropagation();
						onOpenLightbox({
							mode: "full-page",
							pageNumber: p,
							totalPages,
							kind: "page",
							title: `Original Page ${p}`
						});
					},
					"aria-label": `Peek original PDF page ${p}`,
					className: `min-h-[36px] px-2.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E4D45] ${isEinkDark ? "border-white text-white hover:bg-white hover:text-black" : isEinkLight ? "border-black text-black hover:bg-black hover:text-white" : isNight ? "border-[#2B3540] text-slate-300 hover:bg-[#1A212A] hover:text-white" : "border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
						className: "w-3.5 h-3.5 shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Peek Page" })]
				})]
			}),
			!entry ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 py-8 text-xs opacity-70",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin" }),
					"Extracting text, tables & figures for page ",
					p,
					"…"
				]
			}) : entry.error ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-current/25 p-4 text-xs opacity-80 break-words",
				children: [
					"Could not reflow page ",
					p,
					": ",
					entry.error
				]
			}) : entry.blocks.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs italic opacity-65 py-4",
				children: [
					"No selectable text or figures detected on page ",
					p,
					". Use Peek Page or switch back to Page View to inspect layout."
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3.5 min-w-0",
				children: renderedContent.nodes
			})
		]
	});
});
ReflowPageSection.displayName = "ReflowPageSection";
/**
* Responsive single-column EPUB-like Reading Mode (Text Reflow).
* Dynamically extracts semantic paragraphs, headings, lists, callouts, and cropped
* inline figures/tables from the active PDF window with full two-way annotation sync.
*/
var ReaderReflowView = import_react.memo(({ pdfDoc, bookId, bookTitle, totalPages, currentPage, paperMode, topics = EMPTY_REFLOW_TOPICS, annotations, tool, highlightColor, bionicReading, wordPacer, pacerActivePage = null, pacerActiveWordIndex = null, pacerFocusNonce = 0, pacerCursorStore, chromeVisible = true, onSelectHighlightColor, onVisiblePageChange, onToggleChrome, onOpenPageInLayout, onCreateAnnotationFromReflow, onSelectAnnotation, onCreateCardFromText, onCompareAcrossBooks, onListenSelection, isSpeakingSelection = false, onCopyPassage, onSelectionActiveChange, onTypographyChange, onPacerPageWordsChange, onPacerSelectWord }) => {
	const scrollContainerRef = (0, import_react.useRef)(null);
	const contentWrapperRef = (0, import_react.useRef)(null);
	const pageNodeRefs = (0, import_react.useRef)(/* @__PURE__ */ new Map());
	const cacheRef = (0, import_react.useRef)(/* @__PURE__ */ new Map());
	const peekCacheRef = (0, import_react.useRef)(/* @__PURE__ */ new Map());
	const inflightRef = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const activeDocRef = (0, import_react.useRef)(pdfDoc);
	const lastProgrammaticPageRef = (0, import_react.useRef)(currentPage);
	const selfReportedPagesRef = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const pendingScrollPageRef = (0, import_react.useRef)(currentPage);
	const ignoreObserverUntilRef = (0, import_react.useRef)(Date.now() + 450);
	const visibleRatiosRef = (0, import_react.useRef)(/* @__PURE__ */ new Map());
	const touchSelectionTimerRef = (0, import_react.useRef)(null);
	const selectionChangeTimerRef = (0, import_react.useRef)(null);
	const pageWordsMapRef = (0, import_react.useRef)(/* @__PURE__ */ new Map());
	const lastReportedPageWordsRef = (0, import_react.useRef)(/* @__PURE__ */ new Map());
	const activeGlowNodesRef = (0, import_react.useRef)([]);
	const pacerActiveWordIndexRef = (0, import_react.useRef)(pacerActiveWordIndex);
	pacerActiveWordIndexRef.current = pacerActiveWordIndex;
	const nativeAndroid = (0, import_react.useMemo)(() => isNativeAndroid(), []);
	const [customSelection, setCustomSelection] = (0, import_react.useState)(null);
	const customSelectionRef = (0, import_react.useRef)(null);
	customSelectionRef.current = customSelection;
	const [isCustomDragging, setIsCustomDragging] = (0, import_react.useState)(false);
	const isCustomDraggingRef = (0, import_react.useRef)(false);
	const [activeReflowHandle, setActiveReflowHandle] = (0, import_react.useState)(null);
	const dragSessionCleanupRef = (0, import_react.useRef)(null);
	const longPressTimerRef = (0, import_react.useRef)(null);
	const longPressOriginRef = (0, import_react.useRef)(null);
	const lastTapRef = (0, import_react.useRef)(null);
	const suppressNextClickUntilRef = (0, import_react.useRef)(0);
	const [fontSize, setFontSize] = (0, import_react.useState)(() => {
		try {
			const n = Number(localStorage.getItem(REFLOW_FONT_SIZE_KEY));
			return Number.isFinite(n) && n >= 14 && n <= 26 ? n : 17;
		} catch {
			return 17;
		}
	});
	const [fontFamily, setFontFamily] = (0, import_react.useState)(() => {
		try {
			return localStorage.getItem(REFLOW_FONT_FAMILY_KEY) === "sans" ? "sans" : "serif";
		} catch {
			return "serif";
		}
	});
	const [lineSpacing, setLineSpacing] = (0, import_react.useState)(() => {
		try {
			const v = localStorage.getItem(REFLOW_LINE_SPACING_KEY);
			return v === "compact" || v === "airy" ? v : "normal";
		} catch {
			return "normal";
		}
	});
	const [windowRange, setWindowRange] = (0, import_react.useState)(() => ({
		start: Math.max(1, currentPage),
		end: Math.min(totalPages, currentPage + 3)
	}));
	const [cacheVersion, setCacheVersion] = (0, import_react.useState)(0);
	const [selectionPrompt, setSelectionPrompt] = (0, import_react.useState)(null);
	const [activeLightboxMedia, setActiveLightboxMedia] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		onSelectionActiveChange?.(Boolean((selectionPrompt || customSelection) && tool === "read"));
		return () => {
			onSelectionActiveChange?.(false);
		};
	}, [
		selectionPrompt,
		customSelection,
		tool,
		onSelectionActiveChange
	]);
	const handleCacheFullPagePeek = (0, import_react.useCallback)((pageNum, dataUrl) => {
		const map = peekCacheRef.current;
		map.delete(pageNum);
		map.set(pageNum, dataUrl);
		while (map.size > 4) {
			const oldest = map.keys().next().value;
			if (oldest !== void 0) map.delete(oldest);
			else break;
		}
	}, []);
	(0, import_react.useEffect)(() => {
		try {
			localStorage.setItem(REFLOW_FONT_SIZE_KEY, String(fontSize));
			localStorage.setItem(REFLOW_FONT_FAMILY_KEY, fontFamily);
			localStorage.setItem(REFLOW_LINE_SPACING_KEY, lineSpacing);
		} catch {}
	}, [
		fontSize,
		fontFamily,
		lineSpacing
	]);
	(0, import_react.useEffect)(() => {
		activeDocRef.current = pdfDoc;
		cacheRef.current.clear();
		peekCacheRef.current.clear();
		inflightRef.current.clear();
		visibleRatiosRef.current.clear();
		selfReportedPagesRef.current.clear();
		setActiveLightboxMedia(null);
		setCacheVersion((v) => v + 1);
	}, [pdfDoc]);
	const cancelPendingReflowLongPress = (0, import_react.useCallback)(() => {
		if (longPressTimerRef.current !== null) {
			window.clearTimeout(longPressTimerRef.current);
			longPressTimerRef.current = null;
		}
		longPressOriginRef.current = null;
	}, []);
	const clearCustomSelection = (0, import_react.useCallback)(() => {
		cancelPendingReflowLongPress();
		dragSessionCleanupRef.current?.();
		dragSessionCleanupRef.current = null;
		isCustomDraggingRef.current = false;
		setIsCustomDragging(false);
		setActiveReflowHandle(null);
		customSelectionRef.current = null;
		setCustomSelection(null);
		setSelectionPrompt(null);
		window.getSelection()?.removeAllRanges();
	}, [cancelPendingReflowLongPress]);
	(0, import_react.useEffect)(() => {
		return () => {
			cancelPendingReflowLongPress();
			dragSessionCleanupRef.current?.();
			dragSessionCleanupRef.current = null;
			if (touchSelectionTimerRef.current !== null) window.clearTimeout(touchSelectionTimerRef.current);
			if (selectionChangeTimerRef.current !== null) window.clearTimeout(selectionChangeTimerRef.current);
		};
	}, [cancelPendingReflowLongPress]);
	const loadPage = (0, import_react.useCallback)(async (pageNum) => {
		if (pageNum < 1 || pageNum > totalPages) return;
		if (cacheRef.current.has(pageNum) || inflightRef.current.has(pageNum)) return;
		const targetDoc = pdfDoc;
		inflightRef.current.add(pageNum);
		try {
			const topicTitle = findTopicForPage(topics, pageNum)?.title;
			const res = await extractPdfPageReflowContent(targetDoc, pageNum, bookId, {
				bookTitle,
				topicTitle
			});
			if (activeDocRef.current !== targetDoc) return;
			const cache = cacheRef.current;
			cache.set(pageNum, {
				pageNumber: pageNum,
				blocks: res.blocks,
				hasScannedFallback: res.hasScannedFallback,
				positioned: res.positioned,
				embeddedAnnotations: res.embeddedAnnotations
			});
			while (cache.size > MAX_CACHED_REFLOW_PAGES) {
				let victimKey = null;
				let maxDistance = 4;
				for (const key of cache.keys()) {
					const dist = Math.abs(key - currentPage);
					if (dist > maxDistance) {
						maxDistance = dist;
						victimKey = key;
					}
				}
				if (victimKey !== null) cache.delete(victimKey);
				else break;
			}
		} catch (err) {
			if (activeDocRef.current !== targetDoc) return;
			cacheRef.current.set(pageNum, {
				pageNumber: pageNum,
				blocks: [],
				hasScannedFallback: false,
				error: err instanceof Error ? err.message : "Unable to extract page text"
			});
		} finally {
			if (activeDocRef.current === targetDoc) {
				inflightRef.current.delete(pageNum);
				setCacheVersion((v) => v + 1);
			}
		}
	}, [
		pdfDoc,
		bookId,
		bookTitle,
		topics,
		totalPages,
		currentPage
	]);
	(0, import_react.useEffect)(() => {
		if (pendingScrollPageRef.current !== currentPage && selfReportedPagesRef.current.has(currentPage)) {
			selfReportedPagesRef.current.delete(currentPage);
			lastProgrammaticPageRef.current = currentPage;
			return;
		}
		if (!(currentPage >= windowRange.start && currentPage <= windowRange.end)) {
			selfReportedPagesRef.current.clear();
			pendingScrollPageRef.current = currentPage;
			ignoreObserverUntilRef.current = Date.now() + 450;
			setWindowRange({
				start: Math.max(1, currentPage),
				end: Math.min(totalPages, currentPage + 3)
			});
			return;
		}
		if (pendingScrollPageRef.current === currentPage || lastProgrammaticPageRef.current !== currentPage) {
			const node = pageNodeRefs.current.get(currentPage);
			if (node) {
				selfReportedPagesRef.current.clear();
				lastProgrammaticPageRef.current = currentPage;
				pendingScrollPageRef.current = null;
				ignoreObserverUntilRef.current = Date.now() + 550;
				const snap = pacerCursorStore?.getSnapshot();
				const activePacerPage = snap ? snap.activePage : pacerActivePage;
				const activeWordIdx = snap ? snap.wordIndex : pacerActiveWordIndexRef.current;
				if (!(Boolean(wordPacer?.enabled) && activePacerPage === currentPage && activeWordIdx !== null && Boolean(node.querySelector(`[data-pacer-word-idx="${activeWordIdx}"]`)))) node.scrollIntoView({
					behavior: "auto",
					block: "start"
				});
			}
		}
	}, [
		currentPage,
		totalPages,
		windowRange.start,
		windowRange.end,
		wordPacer?.enabled,
		pacerActivePage,
		pacerCursorStore
	]);
	const topicBreaks = (0, import_react.useMemo)(() => buildTopicBreakIndex(topics, totalPages), [topics, totalPages]);
	const renderedPages = (0, import_react.useMemo)(() => {
		const list = [];
		for (let p = windowRange.start; p <= windowRange.end; p++) list.push(p);
		return list;
	}, [windowRange.start, windowRange.end]);
	(0, import_react.useEffect)(() => {
		for (const p of renderedPages) loadPage(p);
	}, [renderedPages, loadPage]);
	(0, import_react.useEffect)(() => {
		const root = scrollContainerRef.current;
		if (!root || typeof IntersectionObserver === "undefined") return;
		const ratios = visibleRatiosRef.current;
		const renderedSet = new Set(renderedPages);
		for (const key of Array.from(ratios.keys())) if (!renderedSet.has(key)) ratios.delete(key);
		const observer = new IntersectionObserver((entries) => {
			for (const entry of entries) {
				const p = Number(entry.target.dataset.reflowPage);
				if (!Number.isFinite(p)) continue;
				if (entry.isIntersecting && entry.intersectionRatio > 0) ratios.set(p, entry.intersectionRatio);
				else ratios.delete(p);
			}
			let bestPage = null;
			let bestRatio = 0;
			for (const [p, ratio] of ratios.entries()) if (ratio > bestRatio || ratio === bestRatio && (bestPage === null || p < bestPage)) {
				bestRatio = ratio;
				bestPage = p;
			}
			if (bestPage !== null && Date.now() >= ignoreObserverUntilRef.current) {
				if (bestPage !== lastProgrammaticPageRef.current) {
					lastProgrammaticPageRef.current = bestPage;
					selfReportedPagesRef.current.add(bestPage);
					onVisiblePageChange(bestPage);
				}
				if (bestPage >= windowRange.end - 1 && windowRange.end < totalPages) setWindowRange((prev) => ({
					start: prev.start,
					end: Math.min(totalPages, prev.end + 3)
				}));
			}
		}, {
			root,
			threshold: [
				.15,
				.4,
				.7
			],
			rootMargin: "-12% 0px -35% 0px"
		});
		for (const p of renderedPages) {
			const node = pageNodeRefs.current.get(p);
			if (node) observer.observe(node);
		}
		return () => observer.disconnect();
	}, [
		renderedPages,
		totalPages,
		windowRange.start,
		windowRange.end,
		onVisiblePageChange
	]);
	const commitReflowAnnotation = (0, import_react.useCallback)((pageNum, kind, color, text, contextText, openNoteEditor = false) => {
		if (!onCreateAnnotationFromReflow) return;
		const entry = cacheRef.current.get(pageNum);
		onCreateAnnotationFromReflow({
			pageNumber: pageNum,
			kind,
			color,
			selectedText: text,
			rects: entry?.positioned ? matchSelectedTextToPdfRects(entry.positioned, text, contextText) : [],
			openNoteEditor
		});
		clearCustomSelection();
	}, [onCreateAnnotationFromReflow, clearCustomSelection]);
	const hitTestReflowWordAtClientPoint = (0, import_react.useCallback)((clientX, clientY) => {
		const container = scrollContainerRef.current;
		if (!container) return null;
		const doc = document;
		for (const [dx, dy] of REFLOW_CARET_PROBE_OFFSETS) {
			const px = clientX + dx;
			const py = clientY + dy;
			let textNode = null;
			let offset = 0;
			if (typeof doc.caretRangeFromPoint === "function") {
				const r = doc.caretRangeFromPoint(px, py);
				if (r && r.startContainer.nodeType === Node.TEXT_NODE) {
					textNode = r.startContainer;
					offset = r.startOffset;
				}
			} else if (typeof doc.caretPositionFromPoint === "function") {
				const pos = doc.caretPositionFromPoint(px, py);
				if (pos && pos.offsetNode.nodeType === Node.TEXT_NODE) {
					textNode = pos.offsetNode;
					offset = pos.offset;
				}
			}
			if (!textNode || !container.contains(textNode)) continue;
			const parentEl = textNode.parentElement;
			if (!parentEl) continue;
			if (parentEl.closest("button, a, input, textarea, figure, [data-reflow-folio], [data-reflow-selection-handle]")) continue;
			const wordEl = parentEl.closest("[data-reflow-word=\"true\"]");
			let walk = parentEl;
			let detectedPage = currentPage;
			let foundPage = false;
			let contextText;
			while (walk && walk !== container) {
				if (walk instanceof HTMLElement) {
					if (!contextText && walk.dataset.reflowBlockText) contextText = walk.dataset.reflowBlockText;
					if (walk.dataset.reflowPage) {
						const p = Number(walk.dataset.reflowPage);
						if (Number.isFinite(p)) {
							detectedPage = p;
							foundPage = true;
						}
						break;
					}
				}
				walk = walk.parentNode;
			}
			if (!foundPage) continue;
			if (wordEl && wordEl.childNodes.length > 0 && wordEl.textContent?.trim()) return {
				node: wordEl,
				startOffset: 0,
				endOffset: wordEl.childNodes.length,
				pageNumber: detectedPage,
				contextText
			};
			const bounds = findWordBoundsAtOffset(textNode.data, offset);
			if (!bounds) continue;
			return {
				node: textNode,
				startOffset: bounds.start,
				endOffset: bounds.end,
				pageNumber: detectedPage,
				contextText
			};
		}
		return null;
	}, [currentPage]);
	const computeCustomReflowSnapshot = (0, import_react.useCallback)((anchor, focus, kind) => {
		const wrapper = contentWrapperRef.current;
		if (!wrapper || !anchor.node.isConnected || !focus.node.isConnected) return null;
		try {
			const anchorRange = document.createRange();
			anchorRange.setStart(anchor.node, anchor.startOffset);
			anchorRange.setEnd(anchor.node, anchor.endOffset);
			const focusRange = document.createRange();
			focusRange.setStart(focus.node, focus.startOffset);
			focusRange.setEnd(focus.node, focus.endOffset);
			const cmp = anchorRange.compareBoundaryPoints(Range.START_TO_START, focusRange);
			const startWord = cmp <= 0 ? anchor : focus;
			const endWord = cmp <= 0 ? focus : anchor;
			const range = document.createRange();
			range.setStart(startWord.node, startWord.startOffset);
			range.setEnd(endWord.node, endWord.endOffset);
			const text = normalizeReflowSelectedText(range.toString());
			if (!text) return null;
			const wrapRect = wrapper.getBoundingClientRect();
			const rects = mergeReflowClientRects(Array.from(range.getClientRects()).map((r) => ({
				left: r.left - wrapRect.left,
				top: r.top - wrapRect.top,
				width: r.width,
				height: r.height
			})));
			const handles = computeReflowHandleAnchors(rects);
			if (!handles || rects.length === 0) return null;
			return {
				anchor: startWord,
				focus: endWord,
				pageNumber: startWord.pageNumber,
				text,
				contextText: startWord.contextText ?? endWord.contextText,
				rects,
				handles,
				kind
			};
		} catch {
			return null;
		}
	}, []);
	(0, import_react.useEffect)(() => {
		const active = customSelectionRef.current;
		if (!active) return;
		const raf = window.requestAnimationFrame(() => {
			const updated = computeCustomReflowSnapshot(active.anchor, active.focus, active.kind);
			if (updated) setCustomSelection(updated);
			else clearCustomSelection();
		});
		return () => window.cancelAnimationFrame(raf);
	}, [
		fontSize,
		fontFamily,
		lineSpacing,
		computeCustomReflowSnapshot,
		clearCustomSelection
	]);
	(0, import_react.useEffect)(() => {
		const container = scrollContainerRef.current;
		if (!container) return;
		const handleTouchMove = (e) => {
			if (isCustomDraggingRef.current) e.preventDefault();
		};
		const handleScroll = () => {
			cancelPendingReflowLongPress();
		};
		container.addEventListener("touchmove", handleTouchMove, { passive: false });
		container.addEventListener("scroll", handleScroll, { passive: true });
		return () => {
			container.removeEventListener("touchmove", handleTouchMove);
			container.removeEventListener("scroll", handleScroll);
		};
	}, [cancelPendingReflowLongPress]);
	const startReflowDragSession = (0, import_react.useCallback)((params) => {
		dragSessionCleanupRef.current?.();
		dragSessionCleanupRef.current = null;
		const { pointerId, fixedWord, kind, grabOffsetY, initialHandle, autoCommitOnRelease, captureEl } = params;
		if (captureEl) try {
			captureEl.setPointerCapture(pointerId);
		} catch {}
		let currentFocusWord = params.initialFocusWord;
		let latestSnapshot = computeCustomReflowSnapshot(fixedWord, currentFocusWord, kind);
		if (!latestSnapshot) return;
		isCustomDraggingRef.current = true;
		setIsCustomDragging(true);
		setActiveReflowHandle(initialHandle);
		setCustomSelection(latestSnapshot);
		if (!autoCommitOnRelease) setSelectionPrompt({
			pageNumber: latestSnapshot.pageNumber,
			text: latestSnapshot.text,
			contextText: latestSnapshot.contextText
		});
		let latestClientX = 0;
		let latestClientY = 0;
		let hasMoved = false;
		let rafId = null;
		const flushFrame = () => {
			rafId = null;
			if (!hasMoved) return;
			const hit = hitTestReflowWordAtClientPoint(latestClientX, latestClientY + grabOffsetY);
			if (!hit) return;
			if (hit.node === currentFocusWord.node && hit.startOffset === currentFocusWord.startOffset && hit.endOffset === currentFocusWord.endOffset) return;
			const nextSnap = computeCustomReflowSnapshot(fixedWord, hit, kind);
			if (!nextSnap) return;
			currentFocusWord = hit;
			latestSnapshot = nextSnap;
			setCustomSelection(nextSnap);
			if (initialHandle !== null) {
				const isBefore = nextSnap.anchor.node === hit.node && nextSnap.anchor.startOffset === hit.startOffset;
				setActiveReflowHandle(isBefore ? "start" : "end");
			}
		};
		const onWindowMove = (ev) => {
			if (ev.pointerId !== pointerId) return;
			ev.preventDefault();
			latestClientX = ev.clientX;
			latestClientY = ev.clientY;
			hasMoved = true;
			if (rafId === null) rafId = window.requestAnimationFrame(flushFrame);
		};
		const cleanupListeners = () => {
			if (rafId !== null) {
				window.cancelAnimationFrame(rafId);
				rafId = null;
			}
			window.removeEventListener("pointermove", onWindowMove);
			window.removeEventListener("pointerup", onWindowEnd);
			window.removeEventListener("pointercancel", onWindowEnd);
			if (captureEl) try {
				if (captureEl.hasPointerCapture(pointerId)) captureEl.releasePointerCapture(pointerId);
			} catch {}
		};
		const onWindowEnd = (ev) => {
			if (ev.pointerId !== pointerId) return;
			if (hasMoved) {
				latestClientX = ev.clientX;
				latestClientY = ev.clientY;
				if (rafId !== null) {
					window.cancelAnimationFrame(rafId);
					rafId = null;
				}
				flushFrame();
			}
			cleanupListeners();
			dragSessionCleanupRef.current = null;
			isCustomDraggingRef.current = false;
			setIsCustomDragging(false);
			setActiveReflowHandle(null);
			suppressNextClickUntilRef.current = Date.now() + 450;
			if (autoCommitOnRelease && latestSnapshot) {
				commitReflowAnnotation(latestSnapshot.pageNumber, kind, highlightColor, latestSnapshot.text, latestSnapshot.contextText, false);
				return;
			}
			if (latestSnapshot) {
				setCustomSelection(latestSnapshot);
				setSelectionPrompt({
					pageNumber: latestSnapshot.pageNumber,
					text: latestSnapshot.text,
					contextText: latestSnapshot.contextText
				});
			}
		};
		window.addEventListener("pointermove", onWindowMove, { passive: false });
		window.addEventListener("pointerup", onWindowEnd);
		window.addEventListener("pointercancel", onWindowEnd);
		dragSessionCleanupRef.current = cleanupListeners;
	}, [
		commitReflowAnnotation,
		computeCustomReflowSnapshot,
		highlightColor,
		hitTestReflowWordAtClientPoint
	]);
	const handleReflowTeardropPointerDown = (0, import_react.useCallback)((handle, e) => {
		e.stopPropagation();
		e.preventDefault();
		const active = customSelectionRef.current;
		const wrapper = contentWrapperRef.current;
		if (!active || !wrapper) return;
		const wrapRect = wrapper.getBoundingClientRect();
		const handleAnchor = handle === "start" ? active.handles.start : active.handles.end;
		const grabOffsetY = computeGrabOffsetY(wrapRect.top + (handleAnchor.yTop + handleAnchor.yBottom) * .5, e.clientY, 44);
		const fixedWord = handle === "start" ? active.focus : active.anchor;
		const movingWord = handle === "start" ? active.anchor : active.focus;
		startReflowDragSession({
			pointerId: e.pointerId,
			fixedWord,
			initialFocusWord: movingWord,
			kind: "highlight",
			grabOffsetY,
			initialHandle: handle,
			autoCommitOnRelease: false,
			captureEl: e.currentTarget
		});
	}, [startReflowDragSession]);
	const handleStreamPointerDown = (0, import_react.useCallback)((e) => {
		if (e.button !== 0 && e.pointerType === "mouse") return;
		if (e.target?.closest("button, a, input, textarea, figure, [data-reflow-folio], [data-reflow-selection-handle]")) return;
		if ((tool === "highlight" || tool === "underline") && nativeAndroid && onCreateAnnotationFromReflow) {
			const word = hitTestReflowWordAtClientPoint(e.clientX, e.clientY);
			if (word) {
				e.preventDefault();
				startReflowDragSession({
					pointerId: e.pointerId,
					fixedWord: word,
					initialFocusWord: word,
					kind: tool,
					grabOffsetY: 0,
					initialHandle: null,
					autoCommitOnRelease: true
				});
			}
			return;
		}
		if (tool !== "read") return;
		const now = Date.now();
		const prevTap = lastTapRef.current;
		if (prevTap && now - prevTap.at <= REFLOW_DOUBLE_TAP_MS && Math.hypot(e.clientX - prevTap.x, e.clientY - prevTap.y) <= REFLOW_DOUBLE_TAP_RADIUS_PX) {
			lastTapRef.current = null;
			cancelPendingReflowLongPress();
			const word = hitTestReflowWordAtClientPoint(e.clientX, e.clientY);
			if (word) {
				const snap = computeCustomReflowSnapshot(word, word, "highlight");
				if (snap) {
					e.preventDefault();
					window.getSelection()?.removeAllRanges();
					setCustomSelection(snap);
					setSelectionPrompt({
						pageNumber: snap.pageNumber,
						text: snap.text,
						contextText: snap.contextText
					});
					suppressNextClickUntilRef.current = Date.now() + 450;
					if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") try {
						navigator.vibrate(10);
					} catch {}
					return;
				}
			}
		} else lastTapRef.current = {
			x: e.clientX,
			y: e.clientY,
			at: now
		};
		cancelPendingReflowLongPress();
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
			const word = hitTestReflowWordAtClientPoint(origin.clientX, origin.clientY);
			if (!word) return;
			window.getSelection()?.removeAllRanges();
			suppressNextClickUntilRef.current = Date.now() + 600;
			if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") try {
				navigator.vibrate(12);
			} catch {}
			startReflowDragSession({
				pointerId,
				fixedWord: word,
				initialFocusWord: word,
				kind: "highlight",
				grabOffsetY: 0,
				initialHandle: "end",
				autoCommitOnRelease: false
			});
		}, REFLOW_LONG_PRESS_MS);
	}, [
		cancelPendingReflowLongPress,
		computeCustomReflowSnapshot,
		hitTestReflowWordAtClientPoint,
		nativeAndroid,
		onCreateAnnotationFromReflow,
		startReflowDragSession,
		tool
	]);
	const handleStreamPointerMove = (0, import_react.useCallback)((e) => {
		const origin = longPressOriginRef.current;
		if (origin && origin.pointerId === e.pointerId) {
			if (Math.hypot(e.clientX - origin.clientX, e.clientY - origin.clientY) > REFLOW_LONG_PRESS_MOVE_SLOP_PX) cancelPendingReflowLongPress();
		}
	}, [cancelPendingReflowLongPress]);
	const handleStreamPointerEnd = (0, import_react.useCallback)((e) => {
		if (longPressOriginRef.current?.pointerId === e.pointerId) cancelPendingReflowLongPress();
	}, [cancelPendingReflowLongPress]);
	const readActiveReflowSelection = (0, import_react.useCallback)(() => {
		const container = scrollContainerRef.current;
		const sel = window.getSelection();
		if (!container || !sel || sel.isCollapsed || sel.rangeCount === 0) return null;
		const range = sel.getRangeAt(0);
		if (!container.contains(range.commonAncestorContainer)) return null;
		const text = normalizeReflowSelectedText(sel.toString());
		if (text.length < 2) return null;
		let node = range.startContainer;
		let detectedPage = currentPage;
		let contextText;
		while (node && node !== container) {
			if (node instanceof HTMLElement) {
				if (!contextText && node.dataset.reflowBlockText) contextText = node.dataset.reflowBlockText;
				if (node.dataset.reflowPage) {
					const p = Number(node.dataset.reflowPage);
					if (Number.isFinite(p)) detectedPage = p;
					break;
				}
			}
			node = node.parentNode;
		}
		return {
			pageNumber: detectedPage,
			text,
			contextText
		};
	}, [currentPage]);
	const handleSelectionCheck = (0, import_react.useCallback)(() => {
		if (nativeAndroid || customSelectionRef.current) return;
		const draft = readActiveReflowSelection();
		if (!draft) {
			setSelectionPrompt(null);
			return;
		}
		if ((tool === "highlight" || tool === "underline") && onCreateAnnotationFromReflow) {
			commitReflowAnnotation(draft.pageNumber, tool, highlightColor, draft.text, draft.contextText, false);
			return;
		}
		setSelectionPrompt(draft);
	}, [
		nativeAndroid,
		readActiveReflowSelection,
		tool,
		highlightColor,
		onCreateAnnotationFromReflow,
		commitReflowAnnotation
	]);
	(0, import_react.useEffect)(() => {
		if (nativeAndroid) return;
		const onSelChange = () => {
			if (tool !== "read" || customSelectionRef.current) return;
			if (selectionChangeTimerRef.current !== null) window.clearTimeout(selectionChangeTimerRef.current);
			selectionChangeTimerRef.current = window.setTimeout(() => {
				if (customSelectionRef.current) return;
				const draft = readActiveReflowSelection();
				setSelectionPrompt(draft);
			}, 160);
		};
		document.addEventListener("selectionchange", onSelChange);
		return () => {
			document.removeEventListener("selectionchange", onSelChange);
			if (selectionChangeTimerRef.current !== null) window.clearTimeout(selectionChangeTimerRef.current);
		};
	}, [
		nativeAndroid,
		tool,
		readActiveReflowSelection
	]);
	(0, import_react.useEffect)(() => {
		if (tool !== "read") clearCustomSelection();
	}, [tool, clearCustomSelection]);
	(0, import_react.useEffect)(() => {
		if (!selectionPrompt && !customSelection) return;
		const onKeyDown = (e) => {
			if (e.key === "Escape") clearCustomSelection();
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [
		selectionPrompt,
		customSelection,
		clearCustomSelection
	]);
	const isEinkLight = paperMode === "eink";
	const isEinkDark = paperMode === "eink-dark";
	const isNight = paperMode === "night";
	const surfaceClass = isEinkDark ? "bg-black text-white" : isEinkLight ? "bg-white text-black" : isNight ? "bg-[#12161B] text-[#E6ECF2]" : "bg-[#FBF9F5] text-[#1A1F24]";
	const mutedClass = isEinkDark ? "text-white/75 border-white/35" : isEinkLight ? "text-black/75 border-black/30" : isNight ? "text-[#95A4B4] border-[#26303B]" : "text-slate-500 border-slate-200";
	const toolbarBgClass = isEinkDark ? "bg-black border-b border-white text-white" : isEinkLight ? "bg-white border-b border-black text-black" : isNight ? "bg-[#171C22]/95 border-b border-[#26303B] text-[#E6ECF2]" : "bg-white/95 border-b border-slate-200 text-slate-800";
	const lineHeightValue = lineSpacing === "compact" ? 1.48 : lineSpacing === "airy" ? 1.88 : 1.68;
	(0, import_react.useEffect)(() => {
		onTypographyChange?.({
			fontSize,
			lineHeight: lineHeightValue
		});
	}, [
		fontSize,
		lineHeightValue,
		onTypographyChange
	]);
	const cycleLineSpacing = () => {
		setLineSpacing((prev) => prev === "compact" ? "normal" : prev === "normal" ? "airy" : "compact");
	};
	const vadeAnnotationsByPage = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const ann of annotations) {
			if (ann.kind === "ink") continue;
			const list = map.get(ann.pageNumber);
			if (list) list.push(ann);
			else map.set(ann.pageNumber, [ann]);
		}
		return map;
	}, [annotations]);
	const customHighlightVisual = (0, import_react.useMemo)(() => {
		const spec = HIGHLIGHT_STYLES[highlightColor] ?? HIGHLIGHT_STYLES.amber;
		const einkStyle = getEinkHighlightStyle(highlightColor, isEinkDark);
		return {
			fill: isEinkLight || isEinkDark ? einkStyle.fill : isNight ? spec.nightFill : spec.daylightFill,
			stroke: isEinkDark ? "#FFFFFF" : isEinkLight ? "#000000" : isNight ? spec.nightStroke : spec.daylightStroke,
			accent: isEinkDark ? "#FFFFFF" : isEinkLight ? "#000000" : isNight ? "#5EEAD4" : "#1E4D45",
			halo: isEinkDark ? "#000000" : "#FFFFFF",
			opacity: isEinkLight || isEinkDark ? .36 : isNight ? .42 : .44
		};
	}, [
		highlightColor,
		isEinkDark,
		isEinkLight,
		isNight
	]);
	const pacerEnabled = Boolean(wordPacer?.enabled);
	const pacerEnabledRef = (0, import_react.useRef)(pacerEnabled);
	pacerEnabledRef.current = pacerEnabled;
	const pacerChunkSize = wordPacer?.chunkSize ?? 1;
	const onPacerPageWordsChangeRef = (0, import_react.useRef)(onPacerPageWordsChange);
	onPacerPageWordsChangeRef.current = onPacerPageWordsChange;
	const handleRegisterPageNode = (0, import_react.useCallback)((pageNum, el) => {
		if (el) pageNodeRefs.current.set(pageNum, el);
		else pageNodeRefs.current.delete(pageNum);
	}, []);
	const handlePageWordsComputed = (0, import_react.useCallback)((pageNum, words, isLoaded) => {
		if (!pacerEnabledRef.current) {
			pageWordsMapRef.current.delete(pageNum);
			return;
		}
		pageWordsMapRef.current.set(pageNum, words);
		if (!isLoaded || !onPacerPageWordsChangeRef.current) return;
		const sig = `${words.length}:${words[0]?.text ?? ""}:${words[words.length - 1]?.text ?? ""}`;
		if (lastReportedPageWordsRef.current.get(pageNum) !== sig) {
			lastReportedPageWordsRef.current.set(pageNum, sig);
			onPacerPageWordsChangeRef.current(pageNum, words);
		}
	}, []);
	(0, import_react.useEffect)(() => {
		if (!pacerEnabled) {
			pageWordsMapRef.current.clear();
			lastReportedPageWordsRef.current.clear();
		}
	}, [pacerEnabled]);
	(0, import_react.useEffect)(() => {
		if (!pacerEnabled || pacerActivePage == null) return;
		if (pacerActivePage >= windowRange.end && windowRange.end < totalPages || pacerActivePage <= windowRange.start && windowRange.start > 1) setWindowRange((prev) => ({
			start: pacerActivePage <= prev.start && prev.start > 1 ? Math.max(1, prev.start - 2) : prev.start,
			end: pacerActivePage >= prev.end && prev.end < totalPages ? Math.min(totalPages, prev.end + 2) : prev.end
		}));
	}, [
		pacerEnabled,
		pacerActivePage,
		windowRange.start,
		windowRange.end,
		totalPages
	]);
	const lastPacerFocusNonceRef = (0, import_react.useRef)(pacerFocusNonce);
	const pendingPacerFocusRef = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		const applyGlowAndFollow = () => {
			const snap = pacerCursorStore?.getSnapshot();
			const activePage = snap ? snap.activePage : pacerActivePage;
			const activeWordIdx = snap ? snap.wordIndex : pacerActiveWordIndex;
			const curFocusNonce = snap ? snap.focusNonce : pacerFocusNonce;
			if (curFocusNonce !== lastPacerFocusNonceRef.current) {
				lastPacerFocusNonceRef.current = curFocusNonce;
				pendingPacerFocusRef.current = true;
			}
			for (const prevEl of activeGlowNodesRef.current) prevEl.removeAttribute("data-pacer-active");
			activeGlowNodesRef.current = [];
			if (!pacerEnabled || activePage == null || activeWordIdx == null) return;
			const pageEl = pageNodeRefs.current.get(activePage);
			if (!pageEl) return;
			const words = pageWordsMapRef.current.get(activePage) ?? [];
			const activeIndices = resolveReadableWordRange(words, activeWordIdx, pacerChunkSize);
			const nextNodes = [];
			for (const idx of activeIndices) {
				const span = pageEl.querySelector(`[data-pacer-word-idx="${idx}"]`);
				if (span) {
					span.setAttribute("data-pacer-active", "true");
					nextNodes.push(span);
				}
			}
			activeGlowNodesRef.current = nextNodes;
			const lead = nextNodes[0];
			const scroller = scrollContainerRef.current;
			if (lead && scroller) {
				const forceFocus = pendingPacerFocusRef.current;
				pendingPacerFocusRef.current = false;
				const wordRect = lead.getBoundingClientRect();
				const viewRect = scroller.getBoundingClientRect();
				const safeTop = viewRect.top + viewRect.height * (forceFocus ? .2 : .16);
				const safeBottom = viewRect.bottom - viewRect.height * (forceFocus ? .28 : .24);
				if (wordRect.top < safeTop || wordRect.bottom > safeBottom) {
					const delta = wordRect.top - (viewRect.top + viewRect.height * .35);
					const jumpDist = Math.abs(delta);
					ignoreObserverUntilRef.current = Date.now() + 650;
					scroller.scrollBy({
						top: delta,
						behavior: isEinkLight || isEinkDark || jumpDist > viewRect.height * 1.1 ? "auto" : "smooth"
					});
				}
			}
		};
		applyGlowAndFollow();
		if (!pacerCursorStore) return;
		return pacerCursorStore.subscribe(applyGlowAndFollow);
	}, [
		pacerEnabled,
		pacerActivePage,
		pacerActiveWordIndex,
		pacerChunkSize,
		pacerFocusNonce,
		pacerCursorStore,
		cacheVersion,
		renderedPages,
		isEinkLight,
		isEinkDark
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-testid": "pdf-reflow-view",
		"data-paper-mode": paperMode,
		"data-bionic-dim": bionicReading?.enabled && bionicReading.dimSuffix ? "true" : "false",
		"data-native-custom-selection": nativeAndroid ? "true" : "false",
		className: `flex-1 flex flex-col min-h-0 min-w-0 w-full overflow-hidden ${surfaceClass}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `shrink-0 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-5 py-2 text-xs ${toolbarBgClass}`,
				onClick: (e) => e.stopPropagation(),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5 min-w-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
							className: "w-3.5 h-3.5 shrink-0",
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-semibold whitespace-nowrap",
							children: "Reading Mode"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hidden sm:inline opacity-65 text-[11px] truncate",
							children: tool === "highlight" ? "· Highlight active" : tool === "underline" ? "· Underline active" : "· Text Reflow"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5 flex-wrap",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "inline-flex items-center rounded-lg border border-current/25 overflow-hidden",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"data-testid": "reflow-font-dec",
									onClick: () => setFontSize((s) => Math.max(14, s - 1)),
									"aria-label": "Decrease reading font size",
									className: "min-h-[36px] min-w-[36px] px-2 flex items-center justify-center hover:bg-current/10",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { className: "w-3.5 h-3.5" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "px-2 py-0.5 font-mono-num text-[11px] font-medium",
									children: [fontSize, "px"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"data-testid": "reflow-font-inc",
									onClick: () => setFontSize((s) => Math.min(26, s + 1)),
									"aria-label": "Increase reading font size",
									className: "min-h-[36px] min-w-[36px] px-2 flex items-center justify-center hover:bg-current/10",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5" })
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": "reflow-font-family-btn",
							onClick: () => setFontFamily((f) => f === "serif" ? "sans" : "serif"),
							className: "inline-flex items-center gap-1 min-h-[36px] rounded-lg border border-current/25 px-2.5 py-1 text-[11px] font-medium hover:bg-current/10 whitespace-nowrap",
							title: "Switch font family",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Type, { className: "w-3 h-3" }), fontFamily === "serif" ? "Serif" : "Sans"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": "reflow-spacing-btn",
							onClick: cycleLineSpacing,
							className: "inline-flex items-center gap-1 min-h-[36px] rounded-lg border border-current/25 px-2.5 py-1 text-[11px] font-medium hover:bg-current/10 capitalize whitespace-nowrap",
							title: "Cycle line spacing",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextAlignJustify, { className: "w-3 h-3" }), lineSpacing]
						})
					]
				})]
			}),
			selectionPrompt && tool === "read" && (onCreateAnnotationFromReflow || onCreateCardFromText) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				"data-testid": "reflow-selection-bar",
				"data-dragging-hidden": isCustomDragging ? "true" : "false",
				onClick: (e) => e.stopPropagation(),
				className: `fixed ${pacerEnabled ? chromeVisible ? "bottom-[calc(132px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]" : "bottom-[calc(78px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]" : chromeVisible ? "bottom-[calc(68px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]" : "bottom-[calc(16px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]"} left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-16px)] flex flex-col gap-2 px-3 py-2.5 rounded-2xl border transition-[opacity,transform] duration-120 ease-out ${isCustomDragging ? "opacity-0 translate-y-1.5 pointer-events-none" : "opacity-100 translate-y-0"} ${isEinkDark ? "bg-black text-white border-white" : isEinkLight ? "bg-white text-black border-black" : "bg-[#14191F]/96 dark:bg-[#1C242E]/96 text-white border-slate-700/90 shadow-2xl backdrop-blur-md"}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center gap-2",
						children: Object.keys(HIGHLIGHT_STYLES).map((col) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": `reflow-select-color-${col}`,
							"aria-label": `Highlight in ${HIGHLIGHT_STYLES[col].label}`,
							onClick: () => {
								onSelectHighlightColor(col);
								commitReflowAnnotation(selectionPrompt.pageNumber, "highlight", col, selectionPrompt.text, selectionPrompt.contextText, false);
							},
							className: `w-7 h-7 rounded-full ${HIGHLIGHT_STYLES[col].swatch} transition-transform ${highlightColor === col ? isEinkLight ? "ring-2 ring-black ring-offset-2 ring-offset-white scale-105" : isEinkDark ? "ring-2 ring-white ring-offset-2 ring-offset-black scale-105" : "ring-2 ring-white ring-offset-2 ring-offset-[#14191F] scale-105" : "opacity-85 hover:opacity-100 hover:scale-105"}`
						}, col))
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-label": "Dismiss selection toolbar",
						onClick: clearCustomSelection,
						className: `min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg shrink-0 ${isEinkDark ? "text-white hover:bg-white/15" : isEinkLight ? "text-black hover:bg-black/10" : "text-slate-300 hover:bg-white/10 hover:text-white"}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5 flex-wrap",
					children: [
						onCreateAnnotationFromReflow && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": "reflow-select-underline",
							onClick: () => commitReflowAnnotation(selectionPrompt.pageNumber, "underline", highlightColor, selectionPrompt.text, selectionPrompt.contextText, false),
							className: `inline-flex items-center gap-1.5 min-h-[42px] sm:min-h-[38px] px-3 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 ${isEinkDark ? "border border-white text-white hover:bg-white hover:text-black" : isEinkLight ? "border border-black text-black hover:bg-black hover:text-white" : "bg-white/12 hover:bg-white/20 text-white"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Underline, {
								className: "w-3.5 h-3.5 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Underline" })]
						}),
						onCreateAnnotationFromReflow && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": "reflow-select-note",
							onClick: () => commitReflowAnnotation(selectionPrompt.pageNumber, "highlight", highlightColor, selectionPrompt.text, selectionPrompt.contextText, true),
							className: `inline-flex items-center gap-1.5 min-h-[42px] sm:min-h-[38px] px-3 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 ${isEinkDark ? "border border-white text-white hover:bg-white hover:text-black" : isEinkLight ? "border border-black text-black hover:bg-black hover:text-white" : "bg-white/12 hover:bg-white/20 text-white"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StickyNote, {
								className: "w-3.5 h-3.5 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Note" })]
						}),
						onCreateCardFromText && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": "reflow-select-card",
							onClick: () => {
								onCreateCardFromText(selectionPrompt.pageNumber, selectionPrompt.text);
								clearCustomSelection();
							},
							className: `inline-flex items-center gap-1.5 min-h-[42px] sm:min-h-[38px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 ${isEinkDark ? "bg-white text-black" : isEinkLight ? "bg-black text-white" : "bg-[#4DA897] text-[#0B0E11] hover:opacity-90"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, {
								className: "w-3.5 h-3.5 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "+ Card" })]
						}),
						onCompareAcrossBooks && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": "reflow-select-compare",
							onClick: () => {
								onCompareAcrossBooks(selectionPrompt.text);
								clearCustomSelection();
							},
							className: `inline-flex items-center gap-1.5 min-h-[42px] sm:min-h-[38px] px-3 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 ${isEinkDark ? "border border-white text-white hover:bg-white hover:text-black" : isEinkLight ? "border border-black text-black hover:bg-black hover:text-white" : "bg-white/12 hover:bg-white/20 text-white"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Library, {
								className: "w-3.5 h-3.5 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Compare" })]
						}),
						onListenSelection && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": "reflow-select-listen",
							"aria-label": isSpeakingSelection ? "Stop reading selection aloud" : "Read selection aloud",
							"aria-pressed": isSpeakingSelection,
							onClick: () => onListenSelection(selectionPrompt.text, selectionPrompt.pageNumber),
							className: `inline-flex items-center gap-1.5 min-h-[42px] sm:min-h-[38px] px-3 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 ${isSpeakingSelection ? isEinkDark ? "bg-white text-black" : isEinkLight ? "bg-black text-white" : "bg-[#4DA897]/25 text-[#7CD0BF]" : isEinkDark ? "border border-white text-white hover:bg-white hover:text-black" : isEinkLight ? "border border-black text-black hover:bg-black hover:text-white" : "bg-white/12 hover:bg-white/20 text-white"}`,
							children: [isSpeakingSelection ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, {
								className: "w-3.5 h-3.5 shrink-0",
								"aria-hidden": "true"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {
								className: "w-3.5 h-3.5 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isSpeakingSelection ? "Stop" : "Listen" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": "Copy selected text",
							onClick: () => {
								const textToCopy = selectionPrompt.text;
								clearCustomSelection();
								if (textToCopy) copyTextWithFallback(textToCopy).then((copied) => {
									if (copied) onCopyPassage?.(textToCopy);
								});
							},
							className: `inline-flex items-center justify-center min-h-[42px] min-w-[42px] sm:min-h-[38px] sm:min-w-[38px] rounded-xl shrink-0 ${isEinkDark ? "border border-white text-white hover:bg-white hover:text-black" : isEinkLight ? "border border-black text-black hover:bg-black hover:text-white" : "text-slate-300 hover:bg-white/10 hover:text-white"}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							})
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				ref: scrollContainerRef,
				onPointerDown: handleStreamPointerDown,
				onPointerMove: handleStreamPointerMove,
				onPointerUp: handleStreamPointerEnd,
				onPointerCancel: handleStreamPointerEnd,
				onContextMenu: (e) => {
					if (nativeAndroid || customSelectionRef.current) e.preventDefault();
				},
				onMouseUp: nativeAndroid ? void 0 : handleSelectionCheck,
				onTouchEnd: nativeAndroid ? void 0 : () => {
					if (customSelectionRef.current) return;
					if (touchSelectionTimerRef.current !== null) window.clearTimeout(touchSelectionTimerRef.current);
					touchSelectionTimerRef.current = window.setTimeout(handleSelectionCheck, 140);
				},
				onClick: (e) => {
					if (e.detail > 1) return;
					if (Date.now() < suppressNextClickUntilRef.current) return;
					const target = e.target;
					if (target?.closest("button, a, input, textarea, [data-reflow-selection-handle], [data-reflow-annot-id]")) return;
					if (customSelectionRef.current || selectionPrompt) {
						clearCustomSelection();
						return;
					}
					const sel = window.getSelection();
					if (sel && !sel.isCollapsed && sel.toString().trim().length > 0) return;
					if (pacerEnabled && tool === "read" && onPacerSelectWord) {
						const wordEl = target?.closest("[data-pacer-word-idx]");
						if (wordEl) {
							const pgAttr = Number(wordEl.dataset.pacerPage);
							const idxAttr = Number(wordEl.dataset.pacerWordIdx);
							if (Number.isFinite(pgAttr) && Number.isFinite(idxAttr)) {
								onPacerSelectWord(pgAttr, idxAttr);
								return;
							}
						}
					}
					onToggleChrome();
				},
				className: `flex-1 overflow-y-auto overflow-x-hidden px-4 sm:px-8 py-6 ${nativeAndroid ? "vade-reflow-native-custom select-none" : "select-text"} ${isCustomDragging ? "touch-none" : ""}`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					ref: contentWrapperRef,
					className: `relative mx-auto w-full max-w-[68ch] space-y-6 ${pacerEnabled ? "pb-32" : "pb-20"}`,
					style: {
						fontFamily: fontFamily === "serif" ? "Georgia, \"Fraunces\", Cambria, \"Times New Roman\", serif" : "var(--font-sans)",
						fontSize: `${fontSize}px`,
						lineHeight: lineHeightValue
					},
					children: [
						customSelection && customSelection.rects.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
							"data-testid": "reflow-custom-selection-overlay",
							"aria-hidden": "true",
							className: "pointer-events-none select-none absolute inset-0 w-full h-full z-20 overflow-visible",
							style: { mixBlendMode: isNight || isEinkDark ? "screen" : "multiply" },
							children: customSelection.rects.map((rc, idx) => customSelection.kind === "underline" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								"data-testid": "reflow-custom-selection-rect",
								x: rc.left.toFixed(1),
								y: (rc.top + rc.height - 2.5).toFixed(1),
								width: Math.max(4, rc.width).toFixed(1),
								height: "2.5",
								rx: "1",
								fill: customHighlightVisual.stroke,
								opacity: "0.92"
							}, idx) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								"data-testid": "reflow-custom-selection-rect",
								x: rc.left.toFixed(1),
								y: rc.top.toFixed(1),
								width: Math.max(4, rc.width).toFixed(1),
								height: Math.max(8, rc.height).toFixed(1),
								rx: "3",
								fill: customHighlightVisual.fill,
								opacity: customHighlightVisual.opacity
							}, idx))
						}), tool === "read" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
							"data-testid": "reflow-custom-selection-handles",
							className: "pointer-events-none select-none absolute inset-0 w-full h-full z-30 overflow-visible",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
								"data-testid": "reflow-selection-handle-start",
								"data-reflow-selection-handle": "start",
								"data-active": activeReflowHandle === "start" ? "true" : "false",
								role: "slider",
								"aria-label": "Reflow selection start handle",
								transform: `translate(${customSelection.handles.start.x.toFixed(1)}, ${customSelection.handles.start.yBottom.toFixed(1)})`,
								className: "pointer-events-auto touch-none cursor-grab active:cursor-grabbing",
								onPointerDown: (e) => handleReflowTeardropPointerDown("start", e),
								onClick: (e) => e.stopPropagation(),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
										x1: 0,
										y1: (-Math.max(10, customSelection.handles.start.yBottom - customSelection.handles.start.yTop)).toFixed(1),
										x2: 0,
										y2: 2,
										stroke: customHighlightVisual.halo,
										strokeWidth: 4.2,
										strokeLinecap: "round"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
										x1: 0,
										y1: (-Math.max(10, customSelection.handles.start.yBottom - customSelection.handles.start.yTop)).toFixed(1),
										x2: 0,
										y2: 2,
										stroke: customHighlightVisual.accent,
										strokeWidth: 2.4,
										strokeLinecap: "round"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										d: "M 0 0 L 0 9.5 A 8.5 8.5 0 1 1 -9.35 5.68 Z",
										fill: customHighlightVisual.accent,
										stroke: customHighlightVisual.halo,
										strokeWidth: 2,
										strokeLinejoin: "round",
										transform: activeReflowHandle === "start" ? "translate(-5 10) scale(1.16) translate(5 -10)" : void 0
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
										cx: -5,
										cy: 10,
										r: 24,
										fill: "transparent"
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
								"data-testid": "reflow-selection-handle-end",
								"data-reflow-selection-handle": "end",
								"data-active": activeReflowHandle === "end" ? "true" : "false",
								role: "slider",
								"aria-label": "Reflow selection end handle",
								transform: `translate(${customSelection.handles.end.x.toFixed(1)}, ${customSelection.handles.end.yBottom.toFixed(1)})`,
								className: "pointer-events-auto touch-none cursor-grab active:cursor-grabbing",
								onPointerDown: (e) => handleReflowTeardropPointerDown("end", e),
								onClick: (e) => e.stopPropagation(),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
										x1: 0,
										y1: (-Math.max(10, customSelection.handles.end.yBottom - customSelection.handles.end.yTop)).toFixed(1),
										x2: 0,
										y2: 2,
										stroke: customHighlightVisual.halo,
										strokeWidth: 4.2,
										strokeLinecap: "round"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
										x1: 0,
										y1: (-Math.max(10, customSelection.handles.end.yBottom - customSelection.handles.end.yTop)).toFixed(1),
										x2: 0,
										y2: 2,
										stroke: customHighlightVisual.accent,
										strokeWidth: 2.4,
										strokeLinecap: "round"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										d: "M 0 0 L 0 9.5 A 8.5 8.5 0 1 0 9.35 5.68 Z",
										fill: customHighlightVisual.accent,
										stroke: customHighlightVisual.halo,
										strokeWidth: 2,
										strokeLinejoin: "round",
										transform: activeReflowHandle === "end" ? "translate(5 10) scale(1.16) translate(-5 -10)" : void 0
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
										cx: 5,
										cy: 10,
										r: 24,
										fill: "transparent"
									})
								]
							})]
						})] }),
						windowRange.start > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex justify-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: (e) => {
									e.stopPropagation();
									setWindowRange((prev) => ({
										start: Math.max(1, prev.start - 3),
										end: prev.end
									}));
								},
								className: "min-h-[44px] rounded-xl border border-current/25 px-3.5 py-2 text-xs font-medium hover:bg-current/10",
								children: [
									"Load earlier pages (p. ",
									Math.max(1, windowRange.start - 3),
									"–",
									windowRange.start - 1,
									")"
								]
							})
						}),
						renderedPages.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReflowPageSection, {
							pageNumber: p,
							totalPages,
							entry: cacheRef.current.get(p),
							rawVadeAnnots: vadeAnnotationsByPage.get(p) ?? EMPTY_REFLOW_PAGE_ANNOTS,
							openingTopic: topicBreaks.topicByStartPage.get(p),
							paperMode,
							mutedClass,
							isEinkLight,
							isEinkDark,
							isNight,
							bionicReading,
							pacerEnabled,
							onSelectAnnotation,
							onOpenLightbox: setActiveLightboxMedia,
							onRegisterNode: handleRegisterPageNode,
							onPageWordsComputed: handlePageWordsComputed
						}, p)),
						windowRange.end < totalPages && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex justify-center pt-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": "reflow-load-more-btn",
								onClick: (e) => {
									e.stopPropagation();
									setWindowRange((prev) => ({
										start: prev.start,
										end: Math.min(totalPages, prev.end + 4)
									}));
								},
								className: "min-h-[44px] rounded-xl border border-current/25 px-4 py-2 text-xs font-semibold hover:bg-current/10",
								children: [
									"Continue to page ",
									windowRange.end + 1,
									"…"
								]
							})
						})
					]
				})
			}),
			activeLightboxMedia && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderMediaLightbox, {
				media: activeLightboxMedia,
				pdfDoc,
				paperMode,
				cachedFullPageUrl: activeLightboxMedia.mode === "full-page" ? peekCacheRef.current.get(activeLightboxMedia.pageNumber) : void 0,
				onCacheFullPageUrl: handleCacheFullPagePeek,
				onClose: () => setActiveLightboxMedia(null),
				onOpenInPageView: onOpenPageInLayout
			})
		]
	});
});
ReaderReflowView.displayName = "ReaderReflowView";
// src/components/reader/ReaderVerticalScrollView.tsx
var EMPTY_TOPICS = [];
var EMPTY_ANNOTATIONS = [];
var EMPTY_SEARCH_MATCHES = [];
/**
* Computes the strict sliding window of mounted page tiles `[startPage .. endPage]`
* around `centerPage` so even 13,485-page textbooks mount at most `2 * overscan + 1`
* DOM nodes and canvases (5 tiles when overscan = 2).
*/
function computeVerticalWindowRange(centerPage, totalPages, overscan = 2) {
	const safeTotal = Math.max(1, totalPages);
	const clampedCenter = Math.max(1, Math.min(safeTotal, Math.round(centerPage)));
	return {
		startPage: Math.max(1, clampedCenter - overscan),
		endPage: Math.min(safeTotal, clampedCenter + overscan)
	};
}
var TILE_LABEL_AND_GAP_PX = 38;
var SCROLL_SETTLE_DELAY_MS = 190;
var TOUCH_LONG_PRESS_MS = 200;
var MOUSE_DRAG_THRESHOLD_PX = 5;
function scheduleIdleWork(cb, fallbackMs = 45) {
	const win = typeof window !== "undefined" ? window : null;
	if (win && typeof win.requestIdleCallback === "function") {
		const id = win.requestIdleCallback(cb, { timeout: Math.max(fallbackMs, 120) });
		return () => {
			win.cancelIdleCallback?.(id);
		};
	}
	const timer = globalThis.setTimeout(cb, fallbackMs);
	return () => globalThis.clearTimeout(timer);
}
var VerticalPageTile = import_react.memo(({ pdfDoc, bookId, bookTitle, topicTitle, nativeSafUri, pageNumber, windowCenterPageRef, isFastScrollingRef, settleTick, targetWidth, zoom, estWidth, estHeight, paperMode, annotations, searchMatches, activeSearchMatchId, highlightColor, penStrokeWidth, tool, activeSelectionPage, selectionClearNonce, bionicReading, pacerEnabled, pacerChunkSize, pacerActiveWordIndex, pacerFocusNonce, pacerCursorStore, onSelectAnnotation, onActivatePdfLink, onPacerPageWordsChange, onPacerSelectWord, onRequestEnsureWordVisible, onSelectionCommit, onSwipeAnnotationCommit, onSelectionDraggingChange, onSuppressContainerTap, onPreviewPendingChange }) => {
	const tileRef = (0, import_react.useRef)(null);
	const canvasRef = (0, import_react.useRef)(null);
	const swipeOverlayRef = (0, import_react.useRef)(null);
	const selectionOverlayRef = (0, import_react.useRef)(null);
	const [viewport, setViewport] = (0, import_react.useState)(null);
	const viewportRef = (0, import_react.useRef)(null);
	viewportRef.current = viewport;
	const [embeddedAnnots, setEmbeddedAnnots] = (0, import_react.useState)([]);
	const [links, setLinks] = (0, import_react.useState)([]);
	const [coldPainted, setColdPainted] = (0, import_react.useState)(false);
	const [textVersion, setTextVersion] = (0, import_react.useState)(0);
	const [bitmapRevision, setBitmapRevision] = (0, import_react.useState)(0);
	const [pacerWords, setPacerWords] = (0, import_react.useState)([]);
	const renderedCrispKeyRef = (0, import_react.useRef)(null);
	const hasPaintedBitmapRef = (0, import_react.useRef)(false);
	const hydratedKeyRef = (0, import_react.useRef)(null);
	const pageTextItemsRef = (0, import_react.useRef)([]);
	const spatialIndexCacheRef = (0, import_react.useRef)(null);
	const longPressTimerRef = (0, import_react.useRef)(null);
	const longPressOriginRef = (0, import_react.useRef)(null);
	const mouseDragOriginRef = (0, import_react.useRef)(null);
	const activeSwipePointerRef = (0, import_react.useRef)(null);
	const suppressNextDoubleClickUntilRef = (0, import_react.useRef)(0);
	const lastTapRef = (0, import_react.useRef)(null);
	const nativeAndroid = (0, import_react.useMemo)(() => isNativeAndroid(), []);
	const isEinkLight = paperMode === "eink";
	const isEinkDark = paperMode === "eink-dark";
	const isEinkReader = isEinkLight || isEinkDark;
	const nightPaper = paperMode === "night";
	const isSwipeTool = tool === "highlight" || tool === "underline";
	const cancelPendingLongPress = (0, import_react.useCallback)(() => {
		if (longPressTimerRef.current !== null) {
			window.clearTimeout(longPressTimerRef.current);
			longPressTimerRef.current = null;
		}
		longPressOriginRef.current = null;
		mouseDragOriginRef.current = null;
	}, []);
	(0, import_react.useEffect)(() => {
		return () => {
			onPreviewPendingChange(pageNumber, false);
			cancelPendingLongPress();
			pageTextItemsRef.current = [];
			spatialIndexCacheRef.current = null;
			const liveCanvas = canvasRef.current;
			if (liveCanvas) {
				liveCanvas.width = 0;
				liveCanvas.height = 0;
			}
		};
	}, [
		cancelPendingLongPress,
		onPreviewPendingChange,
		pageNumber
	]);
	(0, import_react.useEffect)(() => {
		if (activeSelectionPage !== pageNumber && selectionOverlayRef.current?.isActive()) selectionOverlayRef.current.clear();
	}, [
		activeSelectionPage,
		pageNumber,
		selectionClearNonce
	]);
	const displayViewport = (0, import_react.useMemo)(() => {
		if (!viewport) return null;
		const effectiveScale = Math.max(.45, targetWidth / Math.max(1, viewport.pdfWidth)) * zoom;
		return {
			width: viewport.pdfWidth * effectiveScale,
			height: viewport.pdfHeight * effectiveScale,
			scale: effectiveScale,
			pdfWidth: viewport.pdfWidth,
			pdfHeight: viewport.pdfHeight
		};
	}, [
		viewport,
		targetWidth,
		zoom
	]);
	const visibleAnnots = (0, import_react.useMemo)(() => {
		if (embeddedAnnots.length === 0) return annotations;
		return [...embeddedAnnots, ...annotations];
	}, [annotations, embeddedAnnots]);
	const getSpatialIndex = (0, import_react.useCallback)(() => {
		const vp = displayViewport ?? viewportRef.current;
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
	}, [
		displayViewport,
		bookTitle,
		topicTitle
	]);
	(0, import_react.useEffect)(() => {
		const geometryKey = `${targetWidth}|${zoom.toFixed(3)}`;
		const crispKey = `${bookId}|${pageNumber}|${geometryKey}`;
		if (renderedCrispKeyRef.current === crispKey) {
			onPreviewPendingChange(pageNumber, false);
			return;
		}
		const initialDistanceFromCenter = Math.abs(pageNumber - windowCenterPageRef.current);
		let cancelled = false;
		let renderTask = null;
		let startTimer = null;
		let cancelIdleHydrate = null;
		let cancelIdleWarmIndex = null;
		const needsTextEagerly = Boolean(bionicReading?.enabled) || pacerEnabled || tool !== "read";
		const scheduleMetadataAndSpatialWarmup = (pdfWidthHint, pdfHeightHint) => {
			const hydrateId = `${bookId}|${pageNumber}`;
			if (hydratedKeyRef.current === hydrateId) {
				if (needsTextEagerly && !spatialIndexCacheRef.current && pageTextItemsRef.current.length > 0) cancelIdleWarmIndex = scheduleIdleWork(() => {
					if (cancelled) return;
					const items = pageTextItemsRef.current;
					if (items.length > 0 && !spatialIndexCacheRef.current) spatialIndexCacheRef.current = {
						itemsRef: items,
						pdfWidth: pdfWidthHint,
						pdfHeight: pdfHeightHint,
						bookTitle,
						topicTitle,
						index: buildPageWordSpatialIndex(items, pdfWidthHint, {
							pdfHeight: pdfHeightHint,
							bookTitle,
							topicTitle
						})
					};
				}, 35);
				return;
			}
			if (!needsTextEagerly && initialDistanceFromCenter > 0) return;
			cancelIdleHydrate = scheduleIdleWork(() => {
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
						const items = extractCanonicalPositionedTextItems(metaBaseVp, textContent.items);
						pageTextItemsRef.current = items;
						spatialIndexCacheRef.current = null;
						hydratedKeyRef.current = hydrateId;
						setTextVersion((v) => v + 1);
						if (needsTextEagerly && Math.abs(pageNumber - windowCenterPageRef.current) <= 1 && items.length > 0) cancelIdleWarmIndex = scheduleIdleWork(() => {
							if (cancelled) return;
							if (pageTextItemsRef.current === items) spatialIndexCacheRef.current = {
								itemsRef: items,
								pdfWidth: metaBaseVp.width,
								pdfHeight: metaBaseVp.height,
								bookTitle,
								topicTitle,
								index: buildPageWordSpatialIndex(items, metaBaseVp.width, {
									pdfHeight: metaBaseVp.height,
									bookTitle,
									topicTitle
								})
							};
						}, 40);
					} catch {} finally {
						metaPage?.cleanup();
					}
				})();
			}, initialDistanceFromCenter === 0 ? needsTextEagerly ? 35 : 220 : 110);
		};
		const warmHit = sharedPdfDocumentPool.getCachedBitmap(bookId, pageNumber, geometryKey);
		if (warmHit && canvasRef.current) {
			const liveCanvas = canvasRef.current;
			liveCanvas.width = warmHit.canvas.width;
			liveCanvas.height = warmHit.canvas.height;
			const liveCtx = liveCanvas.getContext("2d");
			if (liveCtx) {
				liveCtx.setTransform(1, 0, 0, 1, 0, 0);
				liveCtx.clearRect(0, 0, liveCanvas.width, liveCanvas.height);
				liveCtx.drawImage(warmHit.canvas, 0, 0);
			}
			hasPaintedBitmapRef.current = true;
			setBitmapRevision((v) => v + 1);
			setViewport({
				width: warmHit.viewportWidth,
				height: warmHit.viewportHeight,
				scale: warmHit.scale,
				pdfWidth: warmHit.pdfWidth,
				pdfHeight: warmHit.pdfHeight
			});
			setColdPainted(false);
			if (!warmHit.isPreview) {
				renderedCrispKeyRef.current = crispKey;
				onPreviewPendingChange(pageNumber, false);
				scheduleMetadataAndSpatialWarmup(warmHit.pdfWidth, warmHit.pdfHeight);
				return () => {
					cancelled = true;
					cancelIdleHydrate?.();
					cancelIdleWarmIndex?.();
				};
			}
			onPreviewPendingChange(pageNumber, true);
			if (isFastScrollingRef.current) return () => {
				cancelled = true;
			};
		}
		const priorityDelayMs = initialDistanceFromCenter === 0 ? 0 : initialDistanceFromCenter === 1 ? 65 : 150;
		const executeRender = () => {
			(async () => {
				if (cancelled) return;
				let page = null;
				const offscreen = document.createElement("canvas");
				let storedInPool = false;
				try {
					const previewRender = isFastScrollingRef.current;
					const estCssWidth = Math.max(160, targetWidth * zoom);
					const estAspectRatio = estHeight / Math.max(1, estWidth);
					const nativeRendered = await renderNativePdfPageToCanvas({
						nativeSafUri,
						pageNumber,
						targetWidthCss: estCssWidth,
						estAspectRatio,
						isPreview: previewRender,
						targetCanvas: offscreen
					});
					if (cancelled) return;
					let vpWidth = 0;
					let vpHeight = 0;
					let baseW = 0;
					let baseH = 0;
					let effectiveScale = 1;
					let pixelW = 0;
					let pixelH = 0;
					let dpr = 1;
					if (nativeRendered) {
						baseW = nativeRendered.pdfWidthPts;
						baseH = nativeRendered.pdfHeightPts;
						if (baseW > 0 && baseH > 0) sharedPdfDocumentPool.setBookAspectRatio(bookId, baseH / baseW);
						effectiveScale = Math.max(.45, targetWidth / Math.max(1, baseW)) * zoom;
						vpWidth = baseW * effectiveScale;
						vpHeight = baseH * effectiveScale;
						pixelW = nativeRendered.pixelWidth;
						pixelH = nativeRendered.pixelHeight;
						dpr = Math.max(.5, pixelW / Math.max(1, vpWidth));
					} else {
						page = await pdfDoc.getPage(pageNumber);
						if (cancelled) return;
						const baseViewport = page.getViewport({ scale: 1 });
						if (baseViewport.width > 0 && baseViewport.height > 0) sharedPdfDocumentPool.setBookAspectRatio(bookId, baseViewport.height / baseViewport.width);
						effectiveScale = Math.max(.45, targetWidth / baseViewport.width) * zoom;
						const vp = page.getViewport({ scale: effectiveScale });
						dpr = computeSafeCanvasDpr(vp.width, vp.height, window.devicePixelRatio || 1, nativeAndroid ? 5e6 : 8e6, {
							preview: previewRender,
							maxDpr: 2
						});
						if (!canvasRef.current || cancelled) return;
						pixelW = Math.max(1, Math.floor(vp.width * dpr));
						pixelH = Math.max(1, Math.floor(vp.height * dpr));
						offscreen.width = pixelW;
						offscreen.height = pixelH;
						const offCtx = offscreen.getContext("2d");
						if (!offCtx) return;
						offCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
						renderTask = page.render({
							canvasContext: offCtx,
							viewport: vp,
							canvas: offscreen
						});
						await renderTask.promise;
						if (cancelled) return;
						vpWidth = vp.width;
						vpHeight = vp.height;
						baseW = baseViewport.width;
						baseH = baseViewport.height;
					}
					const liveCanvas = canvasRef.current;
					if (!liveCanvas) return;
					liveCanvas.width = pixelW;
					liveCanvas.height = pixelH;
					const liveCtx = liveCanvas.getContext("2d");
					if (liveCtx) {
						liveCtx.setTransform(1, 0, 0, 1, 0, 0);
						liveCtx.clearRect(0, 0, pixelW, pixelH);
						liveCtx.drawImage(offscreen, 0, 0);
					}
					const hadBitmapBefore = hasPaintedBitmapRef.current;
					hasPaintedBitmapRef.current = true;
					setBitmapRevision((v) => v + 1);
					sharedPdfDocumentPool.putCachedBitmap(bookId, {
						pageNumber,
						geometryKey,
						canvas: offscreen,
						viewportWidth: vpWidth,
						viewportHeight: vpHeight,
						pdfWidth: baseW,
						pdfHeight: baseH,
						scale: effectiveScale,
						dpr,
						isPreview: previewRender
					});
					storedInPool = true;
					setViewport({
						width: vpWidth,
						height: vpHeight,
						scale: effectiveScale,
						pdfWidth: baseW,
						pdfHeight: baseH
					});
					if (!warmHit && !hadBitmapBefore) setColdPainted(true);
					if (previewRender) onPreviewPendingChange(pageNumber, true);
					else {
						renderedCrispKeyRef.current = crispKey;
						onPreviewPendingChange(pageNumber, false);
						scheduleMetadataAndSpatialWarmup(baseW, baseH);
						if (pageNumber === windowCenterPageRef.current && nativeRendered) triggerNativePdfPrerender({
							nativeSafUri,
							centerPage: pageNumber,
							radius: 2,
							targetWidthCss: vpWidth,
							estAspectRatio: baseH / Math.max(1, baseW)
						});
					}
				} catch {} finally {
					if (!storedInPool) {
						offscreen.width = 0;
						offscreen.height = 0;
					}
					page?.cleanup();
				}
			})();
		};
		if (priorityDelayMs === 0) executeRender();
		else startTimer = window.setTimeout(executeRender, priorityDelayMs);
		return () => {
			cancelled = true;
			if (startTimer !== null) window.clearTimeout(startTimer);
			cancelIdleHydrate?.();
			cancelIdleWarmIndex?.();
			renderTask?.cancel();
		};
	}, [
		pdfDoc,
		bookId,
		nativeSafUri,
		pageNumber,
		windowCenterPageRef,
		onPreviewPendingChange,
		settleTick,
		targetWidth,
		zoom,
		estWidth,
		estHeight,
		nativeAndroid,
		isFastScrollingRef,
		bookTitle,
		topicTitle,
		tool,
		bionicReading?.enabled,
		pacerEnabled
	]);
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
		if (!dragging) onSuppressContainerTap(420);
		onSelectionDraggingChange?.(dragging);
	}, [onSelectionDraggingChange, onSuppressContainerTap]);
	const ensureTileTextExtracted = (0, import_react.useCallback)(() => {
		const hydrateId = `${bookId}|${pageNumber}`;
		if (hydratedKeyRef.current === hydrateId) return;
		(async () => {
			let metaPage = null;
			try {
				metaPage = await pdfDoc.getPage(pageNumber);
				const metaBaseVp = metaPage.getViewport({ scale: 1 });
				const textContent = await metaPage.getTextContent();
				const items = extractCanonicalPositionedTextItems(metaBaseVp, textContent.items);
				if (hydratedKeyRef.current !== hydrateId) {
					pageTextItemsRef.current = items;
					spatialIndexCacheRef.current = null;
					hydratedKeyRef.current = hydrateId;
					setTextVersion((v) => v + 1);
				}
			} catch {} finally {
				metaPage?.cleanup();
			}
		})();
	}, [
		bookId,
		pageNumber,
		pdfDoc
	]);
	const handleTilePointerDown = (e) => {
		if (tool !== "read" || !viewportRef.current) return;
		if (e.target?.closest("button, a, input, textarea, [data-selection-handle]")) return;
		if (e.pointerType === "mouse" && e.button !== 0) return;
		ensureTileTextExtracted();
		cancelPendingLongPress();
		const pointerId = e.pointerId;
		const startX = e.clientX;
		const startY = e.clientY;
		if (e.pointerType === "mouse" || e.pointerType === "pen") {
			mouseDragOriginRef.current = {
				pointerId,
				clientX: startX,
				clientY: startY
			};
			return;
		}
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
			const rect = tileRef.current?.getBoundingClientRect();
			if (!rect) return;
			if (selectionOverlayRef.current?.startLongPressWordSelection(pointerId, origin.clientX, origin.clientY, rect)) onSuppressContainerTap(550);
		}, TOUCH_LONG_PRESS_MS);
	};
	const handleTilePointerMove = (e) => {
		const mouseOrigin = mouseDragOriginRef.current;
		if (mouseOrigin && mouseOrigin.pointerId === e.pointerId) {
			if (Math.hypot(e.clientX - mouseOrigin.clientX, e.clientY - mouseOrigin.clientY) >= MOUSE_DRAG_THRESHOLD_PX) {
				mouseDragOriginRef.current = null;
				const rect = tileRef.current?.getBoundingClientRect();
				if (rect) {
					if (selectionOverlayRef.current?.startMouseDragWordSelection(mouseOrigin.pointerId, mouseOrigin.clientX, mouseOrigin.clientY, rect)) onSuppressContainerTap(500);
				}
			}
			return;
		}
		const origin = longPressOriginRef.current;
		if (!origin || origin.pointerId !== e.pointerId) return;
		if (Math.hypot(e.clientX - origin.clientX, e.clientY - origin.clientY) > 10) cancelPendingLongPress();
	};
	const handleTilePointerEnd = (e) => {
		if (longPressOriginRef.current?.pointerId === e.pointerId || mouseDragOriginRef.current?.pointerId === e.pointerId) cancelPendingLongPress();
	};
	const trySnapWordAtClientPoint = (clientX, clientY) => {
		const activeVp = displayViewport ?? viewportRef.current;
		if (tool !== "read" || !activeVp || !tileRef.current) return false;
		cancelPendingLongPress();
		const rect = tileRef.current.getBoundingClientRect();
		const relX = Math.max(0, Math.min(rect.width, clientX - rect.left));
		const relY = Math.max(0, Math.min(rect.height, clientY - rect.top));
		const pdfX = relX / activeVp.scale;
		const pdfY = activeVp.pdfHeight - relY / activeVp.scale;
		const snapped = selectionOverlayRef.current?.selectWordAtPdfPoint(pdfX, pdfY, 22) ?? false;
		if (snapped) onSuppressContainerTap(480);
		return snapped;
	};
	const handleTileDoubleClick = (e) => {
		if (e.target?.closest("button, a, [data-selection-handle]")) return;
		if (Date.now() < suppressNextDoubleClickUntilRef.current) {
			e.stopPropagation();
			return;
		}
		lastTapRef.current = null;
		if (trySnapWordAtClientPoint(e.clientX, e.clientY)) e.stopPropagation();
	};
	const handleTileClick = (e) => {
		if (e.target?.closest("button, a, [data-selection-handle]")) {
			e.stopPropagation();
			return;
		}
		const now = Date.now();
		const prevTap = lastTapRef.current;
		if (prevTap !== null && now - prevTap.time <= 320 && Math.hypot(e.clientX - prevTap.x, e.clientY - prevTap.y) <= 44) {
			lastTapRef.current = null;
			suppressNextDoubleClickUntilRef.current = now + 450;
			if (trySnapWordAtClientPoint(e.clientX, e.clientY)) {
				e.stopPropagation();
				return;
			}
		} else lastTapRef.current = {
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
		if (pacerEnabled && tool === "read" && onPacerSelectWord && displayViewport && tileRef.current && pacerWords.length > 0) {
			const rect = tileRef.current.getBoundingClientRect();
			const relX = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
			const relY = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
			const pdfX = relX / displayViewport.scale;
			const pdfY = displayViewport.pdfHeight - relY / displayViewport.scale;
			const hit = hitTestWordAtPdfPoint(pacerWords, pdfX, pdfY, { maxDistancePt: 22 });
			if (hit) {
				e.stopPropagation();
				onPacerSelectWord(pageNumber, hit.index);
			}
		}
	};
	(0, import_react.useEffect)(() => {
		if (!(pacerEnabled || Boolean(bionicReading?.enabled)) || !displayViewport) {
			setPacerWords([]);
			return;
		}
		const hydrateId = `${bookId}|${pageNumber}`;
		if (hydratedKeyRef.current !== hydrateId) {
			let cancelled = false;
			(async () => {
				let metaPage = null;
				try {
					metaPage = await pdfDoc.getPage(pageNumber);
					if (cancelled) return;
					const metaBaseVp = metaPage.getViewport({ scale: 1 });
					const textContent = await metaPage.getTextContent();
					if (cancelled) return;
					const items = extractCanonicalPositionedTextItems(metaBaseVp, textContent.items);
					if (hydratedKeyRef.current !== hydrateId) {
						pageTextItemsRef.current = items;
						spatialIndexCacheRef.current = null;
						hydratedKeyRef.current = hydrateId;
						setTextVersion((v) => v + 1);
					}
				} catch {} finally {
					metaPage?.cleanup();
				}
			})();
			return () => {
				cancelled = true;
			};
		}
		const words = getSpatialIndex().words;
		setPacerWords(words);
		if (pacerEnabled || bionicReading?.enabled) onPacerPageWordsChange?.(pageNumber, words);
	}, [
		pacerEnabled,
		bionicReading?.enabled,
		textVersion,
		displayViewport,
		bookId,
		pageNumber,
		pdfDoc,
		getSpatialIndex,
		onPacerPageWordsChange
	]);
	const lastPacerFocusNonceRef = (0, import_react.useRef)(pacerFocusNonce);
	(0, import_react.useEffect)(() => {
		if (!pacerEnabled || !displayViewport || !tileRef.current || !onRequestEnsureWordVisible) return;
		const syncEnsureVisible = () => {
			if (!tileRef.current || !displayViewport) return;
			const snap = pacerCursorStore?.getSnapshot();
			const wordIdx = pacerCursorStore ? snap && snap.activePage === pageNumber ? snap.wordIndex : null : pacerActiveWordIndex;
			const curFocusNonce = snap ? snap.focusNonce : pacerFocusNonce;
			if (wordIdx === null) return;
			const w = pacerWords[wordIdx];
			if (!w) return;
			const forceCenter = curFocusNonce !== lastPacerFocusNonceRef.current;
			lastPacerFocusNonceRef.current = curFocusNonce;
			onRequestEnsureWordVisible(pageNumber, (displayViewport.pdfHeight - w.y2) * displayViewport.scale, (displayViewport.pdfHeight - w.y1) * displayViewport.scale, forceCenter);
		};
		syncEnsureVisible();
		if (!pacerCursorStore) return;
		return pacerCursorStore.subscribe(syncEnsureVisible);
	}, [
		pageNumber,
		pacerEnabled,
		pacerActiveWordIndex,
		pacerFocusNonce,
		pacerCursorStore,
		pacerWords,
		displayViewport,
		onRequestEnsureWordVisible
	]);
	const handleSwipePointerDown = (e) => {
		if (!isSwipeTool || !tileRef.current) return;
		if (e.pointerType === "mouse" && e.button !== 0) return;
		e.stopPropagation();
		e.preventDefault();
		const rect = tileRef.current.getBoundingClientRect();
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
		onSuppressContainerTap(450);
	};
	const paperFilterClass = isEinkDark ? "vade-pdf-eink-dark-paper" : isEinkLight ? "vade-pdf-eink-paper" : nightPaper ? "vade-pdf-night-paper" : "";
	const frameClass = isEinkDark ? "bg-black border border-white" : isEinkLight ? "bg-white border border-black" : nightPaper ? "bg-[#1C1F22] shadow-md" : "bg-white shadow-md";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: tileRef,
		"data-vertical-page": pageNumber,
		"data-testid": `pdf-vertical-page-${pageNumber}`,
		onPointerDown: handleTilePointerDown,
		onPointerMove: handleTilePointerMove,
		onPointerUp: handleTilePointerEnd,
		onPointerCancel: handleTilePointerEnd,
		onDoubleClick: handleTileDoubleClick,
		onClick: handleTileClick,
		onContextMenu: (e) => {
			if (nativeAndroid || selectionOverlayRef.current?.isActive()) e.preventDefault();
		},
		className: `relative isolate mx-auto shrink-0 rounded-sm select-none ${tool === "read" ? "cursor-text" : ""} ${frameClass}`,
		style: {
			width: `${displayViewport ? displayViewport.width : estWidth}px`,
			height: `${displayViewport ? displayViewport.height : estHeight}px`
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
				ref: canvasRef,
				className: `block w-full h-full rounded-sm ${paperFilterClass} ${coldPainted && !isEinkReader ? "vade-page-reveal" : ""}`
			}),
			displayViewport && bionicReading?.enabled && pacerWords.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderPdfBionicOverlay, {
				pageViewport: displayViewport,
				pdfCanvasRef: canvasRef,
				words: pacerWords,
				bionicConfig: bionicReading,
				paperMode,
				bitmapRevision,
				pacerEnabled,
				pacerActiveWordIndex,
				pacerCursorStore,
				pageNumber,
				pacerChunkSize
			}),
			displayViewport && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderAnnotationLayer, {
				pageViewport: displayViewport,
				annotations: visibleAnnots,
				searchMatches,
				activeSearchMatchId,
				pageLinks: links,
				liveInkStroke: null,
				highlightColor,
				penStrokeWidth,
				tool,
				isEinkReader,
				isDarkEink: isEinkDark,
				nightPaper,
				onSelectAnnotation,
				onActivatePdfLink
			}),
			displayViewport && pacerEnabled && pacerWords.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderPdfWordGlowOverlay, {
				pageViewport: displayViewport,
				words: pacerWords,
				activeWordIndex: pacerActiveWordIndex,
				pacerCursorStore,
				pageNumber,
				enabled: pacerEnabled,
				chunkSize: pacerChunkSize,
				paperMode
			}),
			displayViewport && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderSelectionOverlay, {
				ref: selectionOverlayRef,
				pageViewport: displayViewport,
				pageContainerRef: tileRef,
				pdfCanvasRef: canvasRef,
				getSpatialIndex,
				highlightColor,
				isEinkReader,
				isDarkEink: isEinkDark,
				nightPaper,
				onSelectionCommit: handleSelectionCommit,
				onSwipeAnnotationCommit: handleSwipeCommit,
				onDraggingChange: handleDraggingChange
			}),
			isSwipeTool && displayViewport && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				ref: swipeOverlayRef,
				"data-testid": `pdf-vertical-drag-overlay-${pageNumber}`,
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
VerticalPageTile.displayName = "VerticalPageTile";
/**
* Strictly Virtualized Zero-Lag Continuous Vertical Scroll PDF View.
* - Mounts ONLY `[visiblePage - 2 .. visiblePage + 2]` (max 5 tiles total!) via O(1) spacer math.
* - Blits warm page bitmaps synchronously in <2ms from `sharedPdfDocumentPool`.
* - Never cancels or re-renders already-crisp tiles when scrolling starts or stops.
* - Supports 2-finger GPU pinch-to-zoom preview, scroll-direction chrome auto-hide,
*   exact scrollTop tab restoration, direct mouse drag-to-select, and 200ms touch word-snap.
*/
var ReaderVerticalScrollView = import_react.memo(({ pdfDoc, bookId, bookTitle, nativeSafUri, totalPages, currentPage, initialScrollTop, targetWidth, zoom, paperMode, topics = EMPTY_TOPICS, annotations, searchMatchesByPage, activeSearchMatchId, highlightColor, penStrokeWidth, tool = "read", activeSelectionPage = null, selectionClearNonce = 0, bionicReading, pacerEnabled = false, pacerChunkSize = 1, pacerActivePage = null, pacerActiveWordIndex = null, pacerFocusNonce = 0, pacerCursorStore, topChromeOffsetPx = null, onVisiblePageChange, onScrollTopChange, onScrollChromeIntent, onPinchZoomCommit, onSelectAnnotation, onActivatePdfLink, onToggleChrome, onPacerPageWordsChange, onPacerSelectWord, onSelectionCommit, onSwipeAnnotationCommit, onSelectionDraggingChange }) => {
	const containerRef = (0, import_react.useRef)(null);
	const visibleClusterRef = (0, import_react.useRef)(null);
	const pinchBadgeRef = (0, import_react.useRef)(null);
	const lastReportedPageRef = (0, import_react.useRef)(currentPage);
	const selfReportedPagesRef = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const isSelectionDraggingRef = (0, import_react.useRef)(false);
	const isPinchingRef = (0, import_react.useRef)(false);
	const isFastScrollingRef = (0, import_react.useRef)(false);
	const suppressTapUntilRef = (0, import_react.useRef)(0);
	const ignoreChromeScrollUntilRef = (0, import_react.useRef)(0);
	const ignoreFastScrollUntilRef = (0, import_react.useRef)(0);
	const scrollRafRef = (0, import_react.useRef)(null);
	const scrollSettleTimerRef = (0, import_react.useRef)(null);
	const lastScrollTopRef = (0, import_react.useRef)(initialScrollTop ?? 0);
	const scrollDeltaAccumRef = (0, import_react.useRef)(0);
	const zoomRef = (0, import_react.useRef)(zoom);
	zoomRef.current = zoom;
	const targetWidthRef = (0, import_react.useRef)(targetWidth);
	targetWidthRef.current = targetWidth;
	const onPinchZoomCommitRef = (0, import_react.useRef)(onPinchZoomCommit);
	onPinchZoomCommitRef.current = onPinchZoomCommit;
	const topicBreaks = (0, import_react.useMemo)(() => buildTopicBreakIndex(topics, totalPages), [topics, totalPages]);
	const topicBreaksRef = (0, import_react.useRef)(topicBreaks);
	topicBreaksRef.current = topicBreaks;
	const [defaultAspectRatio, setDefaultAspectRatio] = (0, import_react.useState)(() => sharedPdfDocumentPool.getBookAspectRatio(bookId) ?? 1.32);
	const [windowCenterPage, setWindowCenterPage] = (0, import_react.useState)(currentPage);
	const windowCenterPageRef = (0, import_react.useRef)(windowCenterPage);
	windowCenterPageRef.current = windowCenterPage;
	const previewTilePagesRef = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const [settleTick, setSettleTick] = (0, import_react.useState)(0);
	const handlePreviewPendingChange = (0, import_react.useCallback)((pageNum, pending) => {
		if (pending) previewTilePagesRef.current.add(pageNum);
		else previewTilePagesRef.current.delete(pageNum);
	}, []);
	const estWidth = Math.max(240, Math.floor(targetWidth * zoom));
	const estHeight = Math.max(320, Math.floor(estWidth * defaultAspectRatio));
	const slotHeight = estHeight + TILE_LABEL_AND_GAP_PX;
	const slotHeightRef = (0, import_react.useRef)(slotHeight);
	slotHeightRef.current = slotHeight;
	const estWidthRef = (0, import_react.useRef)(estWidth);
	estWidthRef.current = estWidth;
	const prevLayoutMetricsRef = (0, import_react.useRef)({
		zoom,
		targetWidth,
		slotHeight,
		estWidth
	});
	const pendingZoomFocalRef = (0, import_react.useRef)(null);
	const suppressContainerTap = (0, import_react.useCallback)((ms = 420) => {
		suppressTapUntilRef.current = Math.max(suppressTapUntilRef.current, Date.now() + ms);
	}, []);
	const handleTileDraggingChange = (0, import_react.useCallback)((dragging) => {
		isSelectionDraggingRef.current = dragging;
		if (!dragging) suppressContainerTap(420);
		onSelectionDraggingChange?.(dragging);
	}, [onSelectionDraggingChange, suppressContainerTap]);
	const pacerFollowRafRef = (0, import_react.useRef)(null);
	const ensureWordRectVisible = (0, import_react.useCallback)((targetPage, topOffsetPx, bottomOffsetPx, forceCenter = false) => {
		if (pacerFollowRafRef.current !== null) window.cancelAnimationFrame(pacerFollowRafRef.current);
		pacerFollowRafRef.current = window.requestAnimationFrame(() => {
			pacerFollowRafRef.current = null;
			const container = containerRef.current;
			if (!container) return;
			const tileEl = container.querySelector(`[data-vertical-page="${targetPage}"]`);
			if (!tileEl) return;
			const containerRect = container.getBoundingClientRect();
			if (containerRect.height <= 0) return;
			const tileRect = tileEl.getBoundingClientRect();
			const clientTop = tileRect.top + topOffsetPx;
			const clientBottom = tileRect.top + bottomOffsetPx;
			const safeTop = containerRect.top + containerRect.height * (forceCenter ? .2 : .16);
			const safeBottom = containerRect.bottom - containerRect.height * (forceCenter ? .28 : .24);
			if (clientTop >= safeTop && clientBottom <= safeBottom) return;
			const delta = forceCenter || clientTop < safeTop ? clientTop - (containerRect.top + containerRect.height * .34) : clientBottom - (containerRect.bottom - containerRect.height * .34);
			if (Math.abs(delta) < 6) return;
			ignoreChromeScrollUntilRef.current = Date.now() + 550;
			ignoreFastScrollUntilRef.current = Date.now() + 350;
			const instant = paperMode === "eink" || paperMode === "eink-dark" || Math.abs(delta) > containerRect.height * 1.1;
			container.scrollTo({
				top: Math.max(0, container.scrollTop + delta),
				behavior: instant ? "auto" : "smooth"
			});
		});
	}, [paperMode]);
	(0, import_react.useEffect)(() => {
		return () => {
			if (pacerFollowRafRef.current !== null) window.cancelAnimationFrame(pacerFollowRafRef.current);
		};
	}, []);
	(0, import_react.useLayoutEffect)(() => {
		const prev = prevLayoutMetricsRef.current;
		prevLayoutMetricsRef.current = {
			zoom,
			targetWidth,
			slotHeight,
			estWidth
		};
		if (prev.zoom === zoom && prev.targetWidth === targetWidth) return;
		const cluster = visibleClusterRef.current;
		if (cluster) {
			cluster.style.transform = "";
			cluster.style.transformOrigin = "";
			cluster.style.willChange = "";
		}
		if (pinchBadgeRef.current) pinchBadgeRef.current.style.opacity = "0";
		const container = containerRef.current;
		if (!container) {
			pendingZoomFocalRef.current = null;
			return;
		}
		const pendingFocal = pendingZoomFocalRef.current;
		pendingZoomFocalRef.current = null;
		const cs = typeof window !== "undefined" ? window.getComputedStyle(container) : null;
		const paddingTop = cs ? parseFloat(cs.paddingTop) || 16 : 16;
		const paddingLeft = cs ? parseFloat(cs.paddingLeft) || 8 : 8;
		const focalX = pendingFocal?.focalX ?? container.clientWidth / 2;
		const focalY = pendingFocal?.focalY ?? container.clientHeight * .42;
		const innerW = Math.max(1, container.clientWidth - paddingLeft * 2);
		const fallbackTileLeft = prev.estWidth <= innerW ? Math.max(paddingLeft, (container.clientWidth - prev.estWidth) / 2) : paddingLeft - container.scrollLeft;
		const breaks = topicBreaksRef.current;
		const target = computeVerticalZoomScrollTargetWithBreaks({
			scrollTop: container.scrollTop,
			focalX,
			focalY,
			paddingTop,
			paddingLeft,
			viewportClientWidth: container.clientWidth,
			oldSlotHeight: prev.slotHeight,
			newSlotHeight: slotHeight,
			oldTileWidth: prev.estWidth,
			newTileWidth: estWidth,
			tileLeftInViewport: pendingFocal?.tileLeftInViewport ?? fallbackTileLeft,
			totalPages,
			breakPages: breaks.breakPages,
			topicByStartPage: breaks.topicByStartPage,
			dividerHeight: 44
		});
		ignoreChromeScrollUntilRef.current = Date.now() + 500;
		ignoreFastScrollUntilRef.current = Date.now() + 240;
		if (target.anchoredPage !== lastReportedPageRef.current) {
			lastReportedPageRef.current = target.anchoredPage;
			selfReportedPagesRef.current.add(target.anchoredPage);
			onVisiblePageChange(target.anchoredPage);
		}
		setWindowCenterPage(target.anchoredPage);
		container.scrollTop = target.scrollTop;
		container.scrollLeft = target.scrollLeft;
		lastScrollTopRef.current = target.scrollTop;
		onScrollTopChange?.(target.scrollTop);
	}, [
		zoom,
		targetWidth,
		slotHeight,
		estWidth,
		totalPages,
		onScrollTopChange,
		onVisiblePageChange
	]);
	(0, import_react.useEffect)(() => {
		const container = containerRef.current;
		if (!container) return;
		let pinchRafId = null;
		let wheelCommitTimer = null;
		let wheelAccumZoom = null;
		let wheelOriginX = 0;
		let wheelOriginY = 0;
		let wheelFocalX = 0;
		let wheelFocalY = 0;
		let wheelTileLeft = null;
		let activePinch = null;
		const getTouchDist = (t1, t2) => Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
		const findTileLeftNearPoint = (clientX, clientY) => {
			const containerRect = container.getBoundingClientRect();
			const tiles = container.querySelectorAll("[data-vertical-page]");
			for (const tile of tiles) {
				const rect = tile.getBoundingClientRect();
				if (clientY >= rect.top - 24 && clientY <= rect.bottom + 24) return rect.left - containerRect.left;
			}
			if (tiles.length > 0) return tiles[0].getBoundingClientRect().left - containerRect.left;
			return null;
		};
		const applyClusterTransform = (scale, originX, originY, displayZoom) => {
			const cluster = visibleClusterRef.current;
			if (cluster) {
				cluster.style.transformOrigin = `${originX}px ${originY}px`;
				cluster.style.willChange = "transform";
				cluster.style.transform = `translate3d(0, 0, 0) scale(${scale})`;
			}
			const badge = pinchBadgeRef.current;
			if (badge) {
				badge.textContent = formatZoomPercent(displayZoom);
				badge.style.opacity = "1";
			}
		};
		const clearClusterTransform = () => {
			if (pinchRafId !== null) {
				window.cancelAnimationFrame(pinchRafId);
				pinchRafId = null;
			}
			const cluster = visibleClusterRef.current;
			if (cluster) {
				cluster.style.transform = "";
				cluster.style.transformOrigin = "";
				cluster.style.willChange = "";
			}
			if (pinchBadgeRef.current) pinchBadgeRef.current.style.opacity = "0";
		};
		const onTouchStart = (e) => {
			if (e.touches.length === 2) {
				const dist = getTouchDist(e.touches[0], e.touches[1]);
				if (dist >= 12) {
					const cluster = visibleClusterRef.current;
					const containerRect = container.getBoundingClientRect();
					const clusterRect = cluster?.getBoundingClientRect();
					const midClientX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
					const midClientY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
					const focalX = midClientX - containerRect.left;
					const focalY = midClientY - containerRect.top;
					const localOriginX = clusterRect ? midClientX - clusterRect.left : focalX;
					const localOriginY = clusterRect ? midClientY - clusterRect.top : focalY;
					isPinchingRef.current = true;
					activePinch = {
						initialZoom: zoomRef.current,
						initialDistance: dist,
						focalX,
						focalY,
						localOriginX,
						localOriginY,
						tileLeftInViewport: findTileLeftNearPoint(midClientX, midClientY),
						latestZoom: zoomRef.current,
						latestScale: 1
					};
				}
			}
		};
		const onTouchMove = (e) => {
			if (e.touches.length === 1 && isSelectionDraggingRef.current) {
				e.preventDefault();
				return;
			}
			if (activePinch && e.touches.length === 2) {
				e.preventDefault();
				const dist = getTouchDist(e.touches[0], e.touches[1]);
				const { targetZoom, previewScale } = computePinchZoom(activePinch.initialZoom, activePinch.initialDistance, dist);
				activePinch.latestZoom = targetZoom;
				activePinch.latestScale = previewScale;
				if (pinchRafId === null) pinchRafId = window.requestAnimationFrame(() => {
					pinchRafId = null;
					if (!activePinch) return;
					applyClusterTransform(activePinch.latestScale, activePinch.localOriginX, activePinch.localOriginY, activePinch.latestZoom);
				});
			}
		};
		const finishPinch = () => {
			if (!activePinch) return;
			const done = activePinch;
			activePinch = null;
			isPinchingRef.current = false;
			suppressContainerTap(320);
			const clampedNext = clampPdfZoom(done.latestZoom);
			if (Math.abs(clampedNext - zoomRef.current) >= .02) {
				pendingZoomFocalRef.current = {
					focalX: done.focalX,
					focalY: done.focalY,
					tileLeftInViewport: done.tileLeftInViewport
				};
				const committedFromZoom = zoomRef.current;
				onPinchZoomCommitRef.current?.(clampedNext);
				window.setTimeout(() => {
					if (zoomRef.current === committedFromZoom) {
						pendingZoomFocalRef.current = null;
						clearClusterTransform();
					}
				}, 120);
			} else clearClusterTransform();
		};
		const onTouchEnd = (e) => {
			if (activePinch && e.touches.length < 2) finishPinch();
		};
		const onWheel = (e) => {
			if (!e.ctrlKey && !e.metaKey) return;
			e.preventDefault();
			const factor = Math.exp(-e.deltaY * .004);
			const baseZoom = wheelAccumZoom ?? zoomRef.current;
			const nextZoom = clampPdfZoom(baseZoom * factor);
			wheelAccumZoom = nextZoom;
			const containerRect = container.getBoundingClientRect();
			const clusterRect = visibleClusterRef.current?.getBoundingClientRect();
			wheelFocalX = e.clientX - containerRect.left;
			wheelFocalY = e.clientY - containerRect.top;
			wheelOriginX = clusterRect ? e.clientX - clusterRect.left : wheelFocalX;
			wheelOriginY = clusterRect ? e.clientY - clusterRect.top : wheelFocalY;
			wheelTileLeft = findTileLeftNearPoint(e.clientX, e.clientY);
			const scale = nextZoom / Math.max(.1, zoomRef.current);
			applyClusterTransform(scale, wheelOriginX, wheelOriginY, nextZoom);
			if (wheelCommitTimer !== null) window.clearTimeout(wheelCommitTimer);
			wheelCommitTimer = window.setTimeout(() => {
				wheelCommitTimer = null;
				const committed = wheelAccumZoom;
				wheelAccumZoom = null;
				if (committed !== null && Math.abs(committed - zoomRef.current) >= .02) {
					pendingZoomFocalRef.current = {
						focalX: wheelFocalX,
						focalY: wheelFocalY,
						tileLeftInViewport: wheelTileLeft
					};
					onPinchZoomCommitRef.current?.(committed);
				} else clearClusterTransform();
			}, 110);
		};
		container.addEventListener("touchstart", onTouchStart, { passive: true });
		container.addEventListener("touchmove", onTouchMove, { passive: false });
		container.addEventListener("touchend", onTouchEnd, { passive: true });
		container.addEventListener("touchcancel", finishPinch, { passive: true });
		container.addEventListener("wheel", onWheel, { passive: false });
		return () => {
			isPinchingRef.current = false;
			if (wheelCommitTimer !== null) window.clearTimeout(wheelCommitTimer);
			clearClusterTransform();
			container.removeEventListener("touchstart", onTouchStart);
			container.removeEventListener("touchmove", onTouchMove);
			container.removeEventListener("touchend", onTouchEnd);
			container.removeEventListener("touchcancel", finishPinch);
			container.removeEventListener("wheel", onWheel);
		};
	}, [suppressContainerTap]);
	(0, import_react.useEffect)(() => {
		const cachedRatio = sharedPdfDocumentPool.getBookAspectRatio(bookId);
		if (cachedRatio) {
			setDefaultAspectRatio(cachedRatio);
			return;
		}
		let cancelled = false;
		(async () => {
			let p = null;
			try {
				p = await pdfDoc.getPage(Math.max(1, Math.min(totalPages, currentPage)));
				if (cancelled) return;
				const vp = p.getViewport({ scale: 1 });
				if (vp.width > 0 && vp.height > 0) {
					const ratio = vp.height / vp.width;
					sharedPdfDocumentPool.setBookAspectRatio(bookId, ratio);
					setDefaultAspectRatio(ratio);
				}
			} catch {} finally {
				p?.cleanup();
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [
		pdfDoc,
		bookId,
		totalPages
	]);
	(0, import_react.useEffect)(() => {
		if (selfReportedPagesRef.current.has(currentPage)) {
			selfReportedPagesRef.current.delete(currentPage);
			lastReportedPageRef.current = currentPage;
			setWindowCenterPage(currentPage);
			return;
		}
		if (lastReportedPageRef.current !== currentPage) {
			selfReportedPagesRef.current.clear();
			lastReportedPageRef.current = currentPage;
			setWindowCenterPage(currentPage);
			const container = containerRef.current;
			const pacerTileAlreadyMounted = pacerEnabled && pacerActivePage === currentPage && Boolean(container?.querySelector(`[data-vertical-page="${currentPage}"]`));
			if (container && !pacerTileAlreadyMounted) {
				ignoreChromeScrollUntilRef.current = Date.now() + 450;
				const targetTop = getVerticalPageTopOffset(currentPage, slotHeightRef.current, topicBreaksRef.current.breakPages, 44);
				container.scrollTop = targetTop;
				lastScrollTopRef.current = targetTop;
				onScrollTopChange?.(targetTop);
			}
		}
	}, [
		currentPage,
		onScrollTopChange,
		pacerEnabled,
		pacerActivePage
	]);
	(0, import_react.useEffect)(() => {
		const container = containerRef.current;
		if (container) {
			ignoreChromeScrollUntilRef.current = Date.now() + 400;
			const targetTop = typeof initialScrollTop === "number" && initialScrollTop >= 0 ? initialScrollTop : currentPage > 1 ? getVerticalPageTopOffset(currentPage, slotHeightRef.current, topicBreaksRef.current.breakPages, 44) : 0;
			if (targetTop > 0) {
				container.scrollTop = targetTop;
				lastScrollTopRef.current = targetTop;
			}
		}
		return () => {
			if (scrollRafRef.current !== null) window.cancelAnimationFrame(scrollRafRef.current);
			if (scrollSettleTimerRef.current !== null) window.clearTimeout(scrollSettleTimerRef.current);
		};
	}, []);
	const handleScroll = (0, import_react.useCallback)(() => {
		if (isPinchingRef.current) return;
		if (Date.now() >= ignoreFastScrollUntilRef.current) {
			isFastScrollingRef.current = true;
			if (scrollSettleTimerRef.current !== null) window.clearTimeout(scrollSettleTimerRef.current);
			scrollSettleTimerRef.current = window.setTimeout(() => {
				scrollSettleTimerRef.current = null;
				isFastScrollingRef.current = false;
				if (previewTilePagesRef.current.size > 0) setSettleTick((t) => t + 1);
			}, SCROLL_SETTLE_DELAY_MS);
		}
		if (scrollRafRef.current !== null) return;
		scrollRafRef.current = window.requestAnimationFrame(() => {
			scrollRafRef.current = null;
			const container = containerRef.current;
			if (!container || isPinchingRef.current) return;
			const curTop = container.scrollTop;
			onScrollTopChange?.(curTop);
			const delta = curTop - lastScrollTopRef.current;
			lastScrollTopRef.current = curTop;
			if (Date.now() >= ignoreChromeScrollUntilRef.current) {
				if (delta > 0) {
					scrollDeltaAccumRef.current = Math.max(0, scrollDeltaAccumRef.current) + delta;
					if (scrollDeltaAccumRef.current > 36 && curTop > 52) {
						scrollDeltaAccumRef.current = 0;
						onScrollChromeIntent?.("hide");
					}
				} else if (delta < 0) scrollDeltaAccumRef.current = 0;
			}
			const sh = Math.max(1, slotHeightRef.current);
			const nextPage = getVerticalPageAtContentY(Math.max(0, curTop + container.clientHeight * .35), totalPages, sh, topicBreaksRef.current.breakPages, 44);
			setWindowCenterPage((prev) => prev === nextPage ? prev : nextPage);
			if (nextPage !== lastReportedPageRef.current) {
				lastReportedPageRef.current = nextPage;
				selfReportedPagesRef.current.add(nextPage);
				onVisiblePageChange(nextPage);
			}
		});
	}, [
		totalPages,
		onVisiblePageChange,
		onScrollTopChange,
		onScrollChromeIntent
	]);
	const { startPage, endPage } = (0, import_react.useMemo)(() => computeVerticalWindowRange(windowCenterPage, totalPages, 2), [windowCenterPage, totalPages]);
	const annotationsByPage = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const ann of annotations) {
			let bucket = map.get(ann.pageNumber);
			if (!bucket) {
				bucket = [];
				map.set(ann.pageNumber, bucket);
			}
			bucket.push(ann);
		}
		return map;
	}, [annotations]);
	const visiblePageNumbers = (0, import_react.useMemo)(() => {
		const pages = [];
		for (let p = startPage; p <= endPage; p++) pages.push(p);
		return pages;
	}, [startPage, endPage]);
	const visibleTopicTitleByPage = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const p of visiblePageNumbers) map.set(p, findTopicForPage(topics, p)?.title);
		return map;
	}, [topics, visiblePageNumbers]);
	const topSpacerHeight = getVerticalPageTopOffset(startPage, slotHeight, topicBreaks.breakPages, 44);
	const totalBreaksInBook = countTopicBreaksAtOrBefore(topicBreaks.breakPages, totalPages);
	const breaksAtOrBeforeEnd = countTopicBreaksAtOrBefore(topicBreaks.breakPages, endPage);
	const bottomSpacerHeight = Math.max(0, (totalPages - endPage) * slotHeight + (totalBreaksInBook - breaksAtOrBeforeEnd) * 44);
	const handleContainerClick = (e) => {
		if (e.detail > 1) return;
		if (Date.now() < suppressTapUntilRef.current) return;
		if (e.target?.closest("[data-selection-handle], button, a, input, textarea")) return;
		if (activeSelectionPage !== null) {
			onSelectionCommit?.(null);
			return;
		}
		const sel = window.getSelection();
		if (sel && !sel.isCollapsed && sel.toString().trim().length > 0) return;
		onToggleChrome();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: containerRef,
		"data-testid": "pdf-vertical-scroll-view",
		onScroll: handleScroll,
		onClick: handleContainerClick,
		className: "relative flex-1 overflow-auto px-1.5 sm:px-4 py-1 min-h-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			ref: pinchBadgeRef,
			"aria-live": "polite",
			style: {
				opacity: 0,
				...topChromeOffsetPx && topChromeOffsetPx > 0 ? { top: `${topChromeOffsetPx + 8}px` } : {}
			},
			className: `pointer-events-none fixed left-1/2 -translate-x-1/2 ${topChromeOffsetPx && topChromeOffsetPx > 0 ? "" : "top-[calc(16px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]"} z-40 px-3 py-1 rounded-full bg-[#14191F]/90 eink:bg-white eink:text-black eink:border eink:border-black eink-dark:bg-black eink-dark:text-white eink-dark:border eink-dark:border-white text-white font-mono-num text-xs font-medium shadow-md transition-opacity duration-100`
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-fit min-w-full flex flex-col",
			children: [
				topSpacerHeight > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					"aria-hidden": "true",
					style: {
						height: `${topSpacerHeight}px`,
						width: "1px"
					}
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					ref: visibleClusterRef,
					className: "w-fit min-w-full flex flex-col items-center",
					children: visiblePageNumbers.map((p) => {
						const openingTopic = topicBreaks.topicByStartPage.get(p);
						const activeTileTopicTitle = visibleTopicTitleByPage.get(p);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_react.Fragment, { children: [openingTopic && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderTopicDivider, {
							topic: openingTopic,
							paperMode,
							variant: "vertical",
							pageNumber: p,
							maxWidthPx: Math.max(240, Math.min(estWidth, 680))
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							"data-vertical-page-wrapper": p,
							className: "flex flex-col items-center gap-1 mb-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerticalPageTile, {
								pdfDoc,
								bookId,
								bookTitle,
								topicTitle: activeTileTopicTitle,
								nativeSafUri,
								pageNumber: p,
								windowCenterPageRef,
								isFastScrollingRef,
								settleTick,
								targetWidth,
								zoom,
								estWidth,
								estHeight,
								paperMode,
								annotations: annotationsByPage.get(p) ?? EMPTY_ANNOTATIONS,
								searchMatches: searchMatchesByPage.get(p) ?? EMPTY_SEARCH_MATCHES,
								activeSearchMatchId,
								highlightColor,
								penStrokeWidth,
								tool,
								activeSelectionPage,
								selectionClearNonce,
								bionicReading,
								pacerEnabled,
								pacerChunkSize,
								pacerActiveWordIndex: pacerActivePage === p ? pacerActiveWordIndex : null,
								pacerFocusNonce,
								pacerCursorStore,
								onSelectAnnotation,
								onActivatePdfLink,
								onPacerPageWordsChange,
								onPacerSelectWord,
								onRequestEnsureWordVisible: ensureWordRectVisible,
								onSelectionCommit,
								onSwipeAnnotationCommit,
								onSelectionDraggingChange: handleTileDraggingChange,
								onSuppressContainerTap: suppressContainerTap,
								onPreviewPendingChange: handlePreviewPendingChange
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[10px] font-mono-num opacity-55",
								children: [
									"p. ",
									p,
									" / ",
									totalPages
								]
							})]
						})] }, p);
					})
				}),
				bottomSpacerHeight > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					"aria-hidden": "true",
					style: {
						height: `${bottomSpacerHeight}px`,
						width: "1px"
					}
				})
			]
		})]
	});
});
ReaderVerticalScrollView.displayName = "ReaderVerticalScrollView";
// src/components/reader/ReaderCrossLookupDrawer.tsx
var SCOPE_TABS = [
	{
		id: "other_books",
		label: "Other Books"
	},
	{
		id: "all",
		label: "All Library"
	},
	{
		id: "notes_pins",
		label: "Notes & Pins"
	}
];
function HitKindIcon({ kind }) {
	const cls = "w-3.5 h-3.5 shrink-0";
	switch (kind) {
		case "topic": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
			className: cls,
			"aria-hidden": "true"
		});
		case "page_text": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, {
			className: cls,
			"aria-hidden": "true"
		});
		case "bookmark": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookmark, {
			className: cls,
			"aria-hidden": "true"
		});
		case "annotation": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Highlighter, {
			className: cls,
			"aria-hidden": "true"
		});
		case "card": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, {
			className: cls,
			"aria-hidden": "true"
		});
	}
}
function HighlightedSnippet({ segments, fallback }) {
	if (!segments || segments.length === 0) return fallback ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: fallback }) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: segments.map((seg, idx) => seg.highlighted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("mark", {
		className: "rounded-xs bg-[#1E4D45]/15 dark:bg-[#4DA897]/25 eink:bg-neutral-200 eink-dark:bg-neutral-700 text-[#143731] dark:text-[#A3E4D7] eink:text-black eink-dark:text-white font-semibold px-0.5",
		children: seg.text
	}, idx) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Fragment, { children: seg.text }, idx)) });
}
var ReaderCrossLookupDrawer = ({ open, initialQuery, activeBook, activeTopic, allBooks, annotations, cards, indexedPagesByBook, onClose, onJumpToLocation, onOpenIndexSettings }) => {
	const drawerRef = (0, import_react.useRef)(null);
	const inputRef = (0, import_react.useRef)(null);
	const [query, setQuery] = (0, import_react.useState)(initialQuery);
	const [scope, setScope] = (0, import_react.useState)(() => allBooks.length > 1 ? "other_books" : "all");
	const [expandedBookIds, setExpandedBookIds] = (0, import_react.useState)(() => /* @__PURE__ */ new Set());
	useScrollLock(open);
	useDialogFocus(open, {
		initialFocusRef: inputRef,
		containerRef: drawerRef
	});
	useBackHandler(() => {
		if (open) {
			onClose();
			return true;
		}
		return false;
	}, open, { dismissOnEscape: true });
	(0, import_react.useEffect)(() => {
		if (open) {
			setQuery(initialQuery);
			setExpandedBookIds(/* @__PURE__ */ new Set());
			setScope(allBooks.length > 1 ? "other_books" : "all");
		}
	}, [
		open,
		initialQuery,
		allBooks.length
	]);
	const topicKeywords = (0, import_react.useMemo)(() => {
		if (!open || !activeTopic) return [];
		return extractClinicalLookupKeywords({
			topicTitle: activeTopic.title,
			chapterTitle: activeTopic.chapterTitle,
			contextBreadcrumb: activeTopic.contextBreadcrumb,
			localExcerpt: activeTopic.localExcerpt
		}, 5);
	}, [open, activeTopic]);
	const lookup = (0, import_react.useMemo)(() => {
		if (!open) return null;
		return buildCrossTextbookLookup({
			activeBookId: activeBook.id,
			activeTopicId: activeTopic?.id,
			keywords: topicKeywords,
			customQuery: query.trim() || void 0,
			scope,
			books: allBooks,
			annotations,
			cards,
			indexedPagesByBook,
			limit: 30
		});
	}, [
		open,
		activeBook.id,
		activeTopic?.id,
		topicKeywords,
		query,
		scope,
		allBooks,
		annotations,
		cards,
		indexedPagesByBook
	]);
	const extraSynonymHints = (0, import_react.useMemo)(() => {
		if (!open || !lookup) return [];
		const activeTerm = query.trim().toLowerCase();
		if (!activeTerm) return [];
		return lookup.expandedVariants.filter((v) => v.toLowerCase() !== activeTerm && v.length >= 3).slice(0, 4);
	}, [
		open,
		query,
		lookup
	]);
	const otherBooksIndexedPagesCount = (0, import_react.useMemo)(() => {
		if (!open || !indexedPagesByBook) return 0;
		let total = 0;
		for (const b of allBooks) {
			if (b.id === activeBook.id) continue;
			total += indexedPagesByBook[b.id]?.length ?? 0;
		}
		return total;
	}, [
		open,
		allBooks,
		activeBook.id,
		indexedPagesByBook
	]);
	if (!open || !lookup) return null;
	const toggleExpandBook = (bookId) => {
		setExpandedBookIds((prev) => {
			const next = new Set(prev);
			if (next.has(bookId)) next.delete(bookId);
			else next.add(bookId);
			return next;
		});
	};
	const handleSelectHit = (hit) => {
		if (hit.bookId === "manual") return;
		onJumpToLocation(hit.bookId, hit.pageNumber, hit.topicId);
		onClose();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "In-reader cross-textbook lookup",
		"data-testid": "reader-cross-lookup-drawer",
		onClick: (e) => {
			if (e.target === e.currentTarget) onClose();
		},
		className: "fixed inset-0 z-50 bg-black/45 flex justify-end overscroll-none vade-backdrop-in",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: drawerRef,
			className: "w-full max-w-md h-full rounded-l-2xl bg-white dark:bg-[#11161C] eink:bg-white eink-dark:bg-black border-l border-slate-200 dark:border-[#232B35] eink:border-l-[1.5px] eink:border-black eink-dark:border-l-[1.5px] eink-dark:border-white shadow-2xl flex flex-col overflow-hidden vade-drawer-right",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pt-safe border-b border-slate-200 dark:border-[#1E252D] eink:border-black eink-dark:border-white shrink-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-4 py-3.5 flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Library, {
								className: "w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-display text-sm font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white truncate",
									children: "Cross-Book Lookup"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
									children: [
										lookup.hits.length,
										" ",
										lookup.hits.length === 1 ? "match" : "matches",
										lookup.otherBookVolumeCount > 0 ? ` across ${lookup.otherBookVolumeCount} other ${lookup.otherBookVolumeCount === 1 ? "book" : "books"}` : ""
									]
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": "Close cross-book lookup",
							"data-testid": "reader-cross-lookup-close",
							onClick: onClose,
							className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white eink:text-black eink-dark:text-white",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 py-3 border-b border-slate-100 dark:border-[#1B222A] eink:border-black eink-dark:border-white space-y-2.5 shrink-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
									className: "pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 dark:text-slate-500 eink:text-black eink-dark:text-white",
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									ref: inputRef,
									type: "text",
									value: query,
									onChange: (e) => setQuery(e.target.value),
									placeholder: "Search drug, syndrome, or passage across library…",
									"aria-label": "Cross-book lookup query",
									"data-testid": "reader-cross-lookup-query-input",
									className: "w-full min-h-[42px] pl-8 pr-10 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white focus:outline-none focus:border-[#1E4D45] dark:focus:border-[#4DA897]"
								}),
								query && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-label": "Clear query",
									onClick: () => setQuery(""),
									className: "absolute right-0.5 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 eink:text-black eink-dark:text-white",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" })
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							role: "tablist",
							"aria-label": "Reader lookup scope",
							className: "grid grid-cols-3 gap-0.5 p-0.5 rounded-2xl bg-slate-100 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black eink:border eink:border-black eink-dark:border eink-dark:border-white",
							children: SCOPE_TABS.map((tab) => {
								const active = scope === tab.id;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									role: "tab",
									"aria-selected": active,
									"data-testid": `reader-lookup-scope-${tab.id}`,
									onClick: () => setScope(tab.id),
									className: `min-h-[40px] px-2 rounded-xl text-[11px] font-medium transition-colors whitespace-nowrap ${active ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-slate-900 dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white"}`,
									children: tab.label
								}, tab.id);
							})
						}),
						topicKeywords.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap items-center gap-1",
							children: topicKeywords.map((kw) => {
								const active = query.trim().toLowerCase() === kw.toLowerCase();
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setQuery(active ? "" : kw),
									className: `min-h-[38px] sm:min-h-[34px] max-w-[180px] px-2.5 py-1 rounded-xl text-[11px] font-medium truncate transition-colors ${active ? "bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black" : "border border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
									children: kw
								}, kw);
							})
						}),
						extraSynonymHints.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300 truncate",
							children: ["Also matching: ", extraSynonymHints.join(" · ")]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					"data-vade-scroll-container": "true",
					className: "flex-1 overflow-y-auto overscroll-contain p-4 pb-[calc(1rem+max(0px,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] space-y-2.5",
					children: lookup.bookGroups.length > 0 ? lookup.bookGroups.map((group) => {
						const isExpanded = expandedBookIds.has(group.bookId);
						const groupHits = [group.topHit, ...group.extraHits];
						const visibleHits = isExpanded ? groupHits : groupHits.slice(0, 3);
						const hiddenCount = Math.max(0, groupHits.length - visibleHits.length);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-slate-200/85 dark:border-[#232B35] eink:border eink:border-black eink-dark:border eink-dark:border-white bg-slate-50/55 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black overflow-hidden",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "px-3 py-2 flex items-center justify-between gap-2 border-b border-slate-200/70 dark:border-[#1E252D] eink:border-black eink-dark:border-white",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `text-xs font-semibold truncate ${group.isOtherBook ? "text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white" : "text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"}`,
										children: group.bookTitle
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300 shrink-0",
										children: [
											group.totalHitCount,
											" ",
											group.totalHitCount === 1 ? "hit" : "hits"
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "divide-y divide-slate-200/60 dark:divide-[#1D242C] eink:divide-black/30 eink-dark:divide-white/30",
									children: visibleHits.map((hit) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										"data-testid": "reader-cross-lookup-hit",
										onClick: () => handleSelectHit(hit),
										className: "w-full text-left px-3 py-2.5 hover:bg-slate-100/80 dark:hover:bg-[#161E26] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 transition-colors",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-start justify-between gap-2 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1.5 min-w-0 flex-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HitKindIcon, { kind: hit.kind })
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-xs font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white truncate",
													children: hit.title
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-0.5 text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white shrink-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["p. ", hit.pageNumber] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
													className: "w-3.5 h-3.5 shrink-0",
													"aria-hidden": "true"
												})]
											})]
										}), hit.snippet && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200 line-clamp-3 break-words",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HighlightedSnippet, {
												segments: hit.snippetSegments,
												fallback: hit.snippet
											})
										})]
									}, hit.id))
								}),
								hiddenCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => toggleExpandBook(group.bookId),
									className: "w-full min-h-[40px] px-3 py-2 text-left text-[11px] font-medium text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white border-t border-slate-200/70 dark:border-[#1E252D] eink:border-black/40 eink-dark:border-white/40",
									children: [
										"Show +",
										hiddenCount,
										" more in ",
										group.bookTitle
									]
								})
							]
						}, group.bookId);
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-slate-200/80 dark:border-[#232B35] eink:border-black eink-dark:border-white p-4 space-y-2.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs leading-relaxed text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200",
								children: query.trim() ? `No offline matches for "${query.trim()}" in ${scope === "other_books" ? "other textbooks" : scope === "notes_pins" ? "notes & flashcards" : "your library"}.` : "Enter a clinical drug, syndrome, or concept—or tap a topic term above—to compare how your other textbooks cover it."
							}),
							scope === "other_books" && allBooks.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setScope("all"),
								className: "inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-black eink-dark:border-white text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
								children: "Search All Library Instead"
							}),
							allBooks.length > 1 && otherBooksIndexedPagesCount === 0 && onOpenIndexSettings && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									onClose();
									onOpenIndexSettings();
								},
								className: "inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl border border-[#1E4D45]/35 dark:border-[#4DA897]/40 eink:border-black eink-dark:border-white text-xs font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchCheck, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Index Library Offline" })]
							})
						]
					})
				})
			]
		})
	});
};
// src/components/reader/ReaderWordPacerDock.tsx
var DESCENDING_SPEED_PRESETS = [...FINE_SPEECH_RATE_PRESETS].sort((a, b) => b - a);
/**
* Unified thumb-zone Follow & Listen Dock supporting silent Visual Pace (Follow) and
* Smart Medical Read Aloud (Listen) with upward vertical Mode and Speed menus plus
* dedicated word (< >) and sentence (<< >>) skip controls across all 4 themes.
*/
var ReaderWordPacerDock = ({ config, paperMode, isPlaying, chromeVisible, activePage, totalPages, activePageWordCount, hasScannedNoWords, dockMode, speechPrefs, speechStatus, onChangeDockMode, onToggleSpeechPlay, onSpeechStepPrevWord, onSpeechStepNextWord, onSpeechStepPrevSentence, onSpeechStepNextSentence, onSetSpeechRate, onOpenRuleComposer, onTogglePlay, onStepPrev, onStepNext, onStepPrevSentence, onStepNextSentence, onAdjustWpm, onCycleChunkSize, onSkipToNextReadablePage, onClose }) => {
	const [openMenu, setOpenMenu] = (0, import_react.useState)("none");
	const [speedMenuRightPx, setSpeedMenuRightPx] = (0, import_react.useState)(0);
	const dockWrapperRef = (0, import_react.useRef)(null);
	const speedBtnRef = (0, import_react.useRef)(null);
	const isEinkLight = paperMode === "eink";
	const isEinkDark = paperMode === "eink-dark";
	const isNight = paperMode === "night";
	const isSpeechMode = dockMode === "speech";
	const speechActive = speechStatus === "playing" || speechStatus === "loading";
	const closeMenus = (0, import_react.useCallback)(() => setOpenMenu("none"), []);
	useBackHandler(() => {
		if (openMenu !== "none") {
			setOpenMenu("none");
			return true;
		}
		return false;
	}, config.enabled && openMenu !== "none", { dismissOnEscape: true });
	(0, import_react.useEffect)(() => {
		if (!config.enabled) setOpenMenu("none");
	}, [config.enabled]);
	(0, import_react.useEffect)(() => {
		if (!isSpeechMode && openMenu === "speed") setOpenMenu("none");
	}, [isSpeechMode, openMenu]);
	(0, import_react.useEffect)(() => {
		if (openMenu === "none") return;
		const handleOutside = (e) => {
			const target = e.target;
			if (!target) return;
			if (dockWrapperRef.current?.contains(target)) return;
			setOpenMenu("none");
		};
		document.addEventListener("pointerdown", handleOutside);
		return () => document.removeEventListener("pointerdown", handleOutside);
	}, [openMenu]);
	const syncSpeedMenuAnchor = (0, import_react.useCallback)(() => {
		const wrapperEl = dockWrapperRef.current;
		const btnEl = speedBtnRef.current;
		if (!wrapperEl || !btnEl) return;
		const wrapperRect = wrapperEl.getBoundingClientRect();
		const btnRect = btnEl.getBoundingClientRect();
		const rawRight = Math.max(0, Math.round(wrapperRect.right - btnRect.right));
		const maxSafeRight = Math.max(0, Math.round(wrapperRect.width - 180));
		setSpeedMenuRightPx(Math.min(rawRight, maxSafeRight));
	}, []);
	(0, import_react.useEffect)(() => {
		if (openMenu !== "speed") return;
		syncSpeedMenuAnchor();
		window.addEventListener("resize", syncSpeedMenuAnchor);
		return () => window.removeEventListener("resize", syncSpeedMenuAnchor);
	}, [openMenu, syncSpeedMenuAnchor]);
	if (!config.enabled) return null;
	const surfaceClass = isEinkDark ? "bg-black text-white border-[1.5px] border-white" : isEinkLight ? "bg-white text-black border-[1.5px] border-black" : isNight ? "bg-[#14191F]/95 text-slate-100 border border-[#2B3540] shadow-xl backdrop-blur-md" : "bg-white/95 text-slate-900 border border-slate-200/90 shadow-xl backdrop-blur-md";
	const popoverSurfaceClass = isEinkDark ? "bg-black text-white border-[1.5px] border-white" : isEinkLight ? "bg-white text-black border-[1.5px] border-black" : isNight ? "bg-[#14191F]/98 text-slate-100 border border-[#2B3540] shadow-2xl backdrop-blur-md" : "bg-white/98 text-slate-900 border border-slate-200 shadow-2xl backdrop-blur-md";
	const ghostBtnClass = isEinkDark ? "text-white hover:bg-white/15 active:bg-white/25" : isEinkLight ? "text-black hover:bg-black/10 active:bg-black/15" : isNight ? "text-slate-200 hover:bg-[#212A34] active:bg-[#28333F]" : "text-slate-700 hover:bg-slate-100 active:bg-slate-200/80";
	const subtleBtnClass = isEinkDark ? "text-white border border-white/75 bg-black hover:bg-white/15" : isEinkLight ? "text-black border border-black/75 bg-white hover:bg-black/10" : isNight ? "text-slate-200 border border-[#2B3540] bg-[#1B222B]/85 hover:bg-[#232C37]" : "text-slate-700 border border-slate-200/90 bg-slate-50/90 hover:bg-slate-100";
	const segmentTrackClass = isEinkDark ? "border border-white/75 bg-black text-white" : isEinkLight ? "border border-black/75 bg-white text-black" : isNight ? "border border-[#2B3540] bg-[#1B222B]/85 text-slate-100" : "border border-slate-200/90 bg-slate-50/95 text-slate-800";
	const dividerClass = isEinkDark ? "bg-white/35" : isEinkLight ? "bg-black/25" : isNight ? "bg-[#2B3540]" : "bg-slate-200";
	const menuDivideClass = isEinkDark ? "divide-white/20 border-white/25" : isEinkLight ? "divide-black/15 border-black/20" : isNight ? "divide-[#232C37] border-[#232C37]" : "divide-slate-100 border-slate-200/80";
	const playBtnClass = isEinkDark ? "bg-white text-black border border-white" : isEinkLight ? "bg-black text-white border border-black" : isNight ? "bg-[#4DA897] text-[#0B0E11] hover:bg-[#5DBBA9]" : "bg-[#1E4D45] text-white hover:bg-[#173D37]";
	const activeRowClass = isEinkDark ? "bg-white text-black font-semibold" : isEinkLight ? "bg-black text-white font-semibold" : isNight ? "bg-[#22323A] text-[#7CD0BF] font-semibold" : "bg-[#1E4D45]/10 text-[#1E4D45] font-semibold";
	const triggerOpenClass = isEinkDark ? "bg-white text-black border-white" : isEinkLight ? "bg-black text-white border-black" : isNight ? "bg-[#26323F] text-white border-[#4DA897]/60" : "bg-[#1E4D45]/10 text-[#1E4D45] border-[#1E4D45]/40";
	const bottomOffsetClass = chromeVisible ? "bottom-[calc(64px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]" : "bottom-[max(0.75rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px))]";
	const chunkLabel = {
		1: "1W",
		2: "2W",
		3: "3W"
	};
	const atBookStart = activePage <= 1 && activePageWordCount === 0;
	const atBookEnd = activePage >= totalPages && activePageWordCount === 0;
	const formattedRate = formatSpeechRate(speechPrefs.rate);
	const canSlowDown = speechPrefs.rate > MIN_SPEECH_RATE + .005;
	const canSpeedUp = speechPrefs.rate < MAX_SPEECH_RATE - .005;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "region",
		"aria-label": isSpeechMode ? "Follow & Listen read aloud controls" : "Follow & Listen reading pacer controls",
		"data-testid": "reader-word-pacer-dock",
		onClick: (e) => e.stopPropagation(),
		className: `pointer-events-none fixed inset-x-2 sm:inset-x-4 ${bottomOffsetClass} z-40 flex flex-col items-center gap-2`,
		children: [hasScannedNoWords && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			"data-testid": "pacer-no-text-banner",
			className: `pointer-events-auto max-w-full inline-flex flex-wrap items-center justify-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium ${surfaceClass}`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "truncate",
				children: ["No selectable text on page ", activePage]
			}), activePage < totalPages && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: onSkipToNextReadablePage,
				className: `min-h-[40px] sm:min-h-[36px] px-3 rounded-lg inline-flex items-center gap-1 text-[11px] font-semibold whitespace-nowrap shrink-0 ${playBtnClass}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkipForward, {
					className: "w-3.5 h-3.5 shrink-0",
					"aria-hidden": "true"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Skip to Text" })]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: dockWrapperRef,
			className: "pointer-events-auto relative w-fit max-w-full",
			children: [
				openMenu === "mode" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					role: "menu",
					"aria-label": "Follow or Listen mode",
					"data-testid": "pacer-mode-menu",
					className: `absolute bottom-[calc(100%+8px)] left-0 z-50 min-w-[176px] max-w-[calc(100vw-16px)] rounded-2xl p-1.5 overflow-hidden ${popoverSurfaceClass} ${isEinkLight || isEinkDark ? "" : "vade-popover-in"}`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `flex flex-col divide-y ${menuDivideClass}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							role: "menuitemradio",
							"aria-checked": !isSpeechMode,
							"data-testid": "pacer-mode-visual-btn",
							onClick: () => {
								onChangeDockMode("pacer");
								closeMenus();
							},
							className: `min-h-[44px] w-full px-3 py-2 rounded-xl flex items-center justify-between gap-2.5 text-left text-xs transition-colors whitespace-nowrap ${!isSpeechMode ? activeRowClass : ghostBtnClass}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Follow (Visual)" })]
							}), !isSpeechMode && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
								className: "w-3.5 h-3.5 shrink-0",
								"aria-hidden": "true"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							role: "menuitemradio",
							"aria-checked": isSpeechMode,
							"data-testid": "pacer-mode-speech-btn",
							onClick: () => {
								onChangeDockMode("speech");
								closeMenus();
							},
							className: `min-h-[44px] w-full px-3 py-2 rounded-xl flex items-center justify-between gap-2.5 text-left text-xs transition-colors whitespace-nowrap ${isSpeechMode ? activeRowClass : ghostBtnClass}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Listen (Voice)" })]
							}), isSpeechMode && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
								className: "w-3.5 h-3.5 shrink-0",
								"aria-hidden": "true"
							})]
						})]
					})
				}),
				openMenu === "speed" && isSpeechMode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: "dialog",
					"aria-label": "Playback speed controls",
					"data-testid": "speech-rate-menu",
					style: { right: `${speedMenuRightPx}px` },
					className: `absolute bottom-[calc(100%+8px)] z-50 w-[178px] max-w-[calc(100vw-16px)] rounded-2xl overflow-hidden flex flex-col ${popoverSurfaceClass} ${isEinkLight || isEinkDark ? "" : "vade-popover-in"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `p-1.5 border-b ${menuDivideClass} flex items-center justify-between gap-1`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"data-testid": "speech-rate-fine-down",
								"aria-label": "Decrease speed by 0.05x",
								disabled: !canSlowDown,
								onClick: () => onSetSpeechRate(adjustSpeechRate(speechPrefs.rate, -.05)),
								className: `min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl transition-colors disabled:opacity-30 ${ghostBtnClass}`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, {
									className: "w-3.5 h-3.5",
									"aria-hidden": "true"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col items-center justify-center leading-none select-none px-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"data-testid": "speech-rate-fine-value",
									className: "font-mono-num tabular-nums text-xs font-bold leading-none",
									children: formattedRate
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[9px] opacity-65 mt-1 leading-none whitespace-nowrap",
									children: "±0.05× step"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"data-testid": "speech-rate-fine-up",
								"aria-label": "Increase speed by 0.05x",
								disabled: !canSpeedUp,
								onClick: () => onSetSpeechRate(adjustSpeechRate(speechPrefs.rate, .05)),
								className: `min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl transition-colors disabled:opacity-30 ${ghostBtnClass}`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
									className: "w-3.5 h-3.5",
									"aria-hidden": "true"
								})
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						role: "radiogroup",
						"aria-label": "Speed presets",
						className: `max-h-[min(248px,calc(var(--vade-vv-height,100dvh)-160px))] overflow-y-auto overscroll-contain p-1.5 divide-y ${menuDivideClass}`,
						children: DESCENDING_SPEED_PRESETS.map((preset) => {
							const isSelected = Math.abs(speechPrefs.rate - preset) < .02;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								role: "radio",
								"aria-checked": isSelected,
								"data-testid": `speech-rate-preset-${preset}`,
								onClick: () => {
									onSetSpeechRate(preset);
									closeMenus();
								},
								className: `min-h-[40px] w-full px-3 py-1.5 rounded-xl flex items-center justify-between gap-2 font-mono-num tabular-nums text-xs transition-colors whitespace-nowrap ${isSelected ? activeRowClass : ghostBtnClass}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formatSpeechRate(preset) }), isSelected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								})]
							}, preset);
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `w-fit max-w-full overflow-x-auto vade-no-scrollbar flex items-center gap-0.5 sm:gap-1.5 px-1.5 py-1.5 sm:px-2.5 sm:py-2 rounded-2xl ${surfaceClass} ${isEinkLight || isEinkDark ? "" : "vade-popover-in"}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": "pacer-mode-menu-btn",
							"aria-haspopup": "menu",
							"aria-expanded": openMenu === "mode",
							"aria-label": isSpeechMode ? "Mode: Listen (Read Aloud). Tap to switch mode" : "Mode: Follow (Visual Pace). Tap to switch mode",
							onClick: () => setOpenMenu((prev) => prev === "mode" ? "none" : "mode"),
							className: `h-11 min-w-[44px] px-2 flex items-center justify-center gap-0.5 rounded-xl transition-colors whitespace-nowrap shrink-0 ${openMenu === "mode" ? `border ${triggerOpenClass}` : subtleBtnClass}`,
							children: [isSpeechMode ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {
								className: "w-4 h-4 shrink-0",
								"aria-hidden": "true"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
								className: "w-4 h-4 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, {
								className: `w-3 h-3 opacity-70 transition-transform shrink-0 ${openMenu === "mode" ? "rotate-180" : ""}`,
								"aria-hidden": "true"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							"aria-hidden": "true",
							className: `w-px h-6 mx-0.5 shrink-0 ${dividerClass}`
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-0 sm:gap-0.5 shrink-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"data-testid": isSpeechMode ? "speech-prev-sentence-btn" : "pacer-prev-sentence-btn",
									"aria-label": "Skip back one sentence",
									title: "Previous sentence",
									onClick: () => {
										closeMenus();
										if (isSpeechMode) onSpeechStepPrevSentence();
										else onStepPrevSentence();
									},
									disabled: atBookStart,
									className: `h-11 min-w-[32px] sm:min-w-[40px] flex items-center justify-center rounded-xl transition-colors disabled:opacity-35 whitespace-nowrap shrink-0 ${ghostBtnClass}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronsLeft, {
										className: "w-4 h-4",
										"aria-hidden": "true"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"data-testid": isSpeechMode ? "speech-prev-word-btn" : "pacer-step-prev-btn",
									"aria-label": "Previous word",
									title: "Previous word",
									onClick: () => {
										closeMenus();
										if (isSpeechMode) onSpeechStepPrevWord();
										else onStepPrev();
									},
									disabled: atBookStart,
									className: `h-11 min-w-[32px] sm:min-w-[40px] flex items-center justify-center rounded-xl transition-colors disabled:opacity-35 whitespace-nowrap shrink-0 ${ghostBtnClass}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, {
										className: "w-4 h-4",
										"aria-hidden": "true"
									})
								}),
								isSpeechMode ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "speech-play-pause-btn",
									"aria-label": speechActive ? "Pause read aloud" : "Start read aloud",
									"aria-pressed": speechActive,
									onClick: () => {
										closeMenus();
										onToggleSpeechPlay();
									},
									className: `h-11 min-w-[44px] sm:min-w-[48px] mx-0.5 px-2.5 sm:px-3.5 flex items-center justify-center gap-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${playBtnClass}`,
									children: [speechStatus === "loading" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
										className: "w-4 h-4 animate-spin shrink-0",
										"aria-hidden": "true"
									}) : speechStatus === "playing" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, {
										className: "w-4 h-4 shrink-0",
										"aria-hidden": "true"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {
										className: "w-4 h-4 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "hidden sm:inline",
										children: speechStatus === "loading" ? "Loading" : speechStatus === "playing" ? "Pause" : "Listen"
									})]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "pacer-play-pause-btn",
									"aria-label": isPlaying ? "Pause word pacer" : "Play word pacer",
									"aria-pressed": isPlaying,
									onClick: () => {
										closeMenus();
										onTogglePlay();
									},
									className: `h-11 min-w-[44px] sm:min-w-[48px] mx-0.5 px-2.5 sm:px-3.5 flex items-center justify-center gap-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${playBtnClass}`,
									children: [isPlaying ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, {
										className: "w-4 h-4 shrink-0",
										"aria-hidden": "true"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {
										className: "w-4 h-4 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "hidden sm:inline",
										children: isPlaying ? "Pause" : "Read"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"data-testid": isSpeechMode ? "speech-next-word-btn" : "pacer-step-next-btn",
									"aria-label": "Next word",
									title: "Next word",
									onClick: () => {
										closeMenus();
										if (isSpeechMode) onSpeechStepNextWord();
										else onStepNext();
									},
									disabled: atBookEnd,
									className: `h-11 min-w-[32px] sm:min-w-[40px] flex items-center justify-center rounded-xl transition-colors disabled:opacity-35 whitespace-nowrap shrink-0 ${ghostBtnClass}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
										className: "w-4 h-4",
										"aria-hidden": "true"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"data-testid": isSpeechMode ? "speech-next-sentence-btn" : "pacer-next-sentence-btn",
									"aria-label": "Skip forward one sentence",
									title: "Next sentence",
									onClick: () => {
										closeMenus();
										if (isSpeechMode) onSpeechStepNextSentence();
										else onStepNextSentence();
									},
									disabled: atBookEnd,
									className: `h-11 min-w-[32px] sm:min-w-[40px] flex items-center justify-center rounded-xl transition-colors disabled:opacity-35 whitespace-nowrap shrink-0 ${ghostBtnClass}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronsRight, {
										className: "w-4 h-4",
										"aria-hidden": "true"
									})
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							"aria-hidden": "true",
							className: `w-px h-6 mx-0.5 shrink-0 ${dividerClass}`
						}),
						isSpeechMode ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							ref: speedBtnRef,
							type: "button",
							"data-testid": "speech-rate-btn",
							"aria-haspopup": "dialog",
							"aria-expanded": openMenu === "speed",
							"aria-label": `Playback speed ${formattedRate}. Tap for speed menu`,
							onClick: () => setOpenMenu((prev) => prev === "speed" ? "none" : "speed"),
							className: `h-11 min-w-[46px] px-2 flex items-center justify-center gap-0.5 rounded-xl font-mono-num tabular-nums text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${openMenu === "speed" ? `border ${triggerOpenClass}` : subtleBtnClass}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formattedRate }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, {
								className: `w-3 h-3 opacity-65 transition-transform shrink-0 ${openMenu === "speed" ? "rotate-180" : ""}`,
								"aria-hidden": "true"
							})]
						}), onOpenRuleComposer && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": "dock-add-speech-rule-btn",
							"aria-label": "Add pronunciation reading rule",
							title: "Add pronunciation rule",
							onClick: () => {
								closeMenus();
								onOpenRuleComposer();
							},
							className: `h-11 min-w-[44px] flex items-center justify-center rounded-xl transition-colors whitespace-nowrap shrink-0 ${subtleBtnClass}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AudioLines, {
								className: "w-4 h-4 shrink-0",
								"aria-hidden": "true"
							})
						})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `h-11 flex items-center rounded-xl overflow-hidden shrink-0 ${segmentTrackClass}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"data-testid": "pacer-wpm-down-btn",
									"aria-label": "Decrease reading speed",
									disabled: config.wpm <= 120,
									onClick: () => {
										closeMenus();
										onAdjustWpm(-25);
									},
									className: `h-full min-w-[30px] sm:min-w-[38px] px-1 flex items-center justify-center transition-colors disabled:opacity-30 shrink-0 ${ghostBtnClass}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, {
										className: "w-3.5 h-3.5",
										"aria-hidden": "true"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									"data-testid": "pacer-wpm-readout",
									className: "px-1 sm:px-2 flex flex-col items-center justify-center leading-none select-none shrink-0 min-w-[34px] sm:min-w-[42px]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono-num tabular-nums text-[11px] sm:text-xs font-bold leading-none",
										children: config.wpm
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[8px] sm:text-[9px] font-medium uppercase tracking-wider opacity-65 leading-none mt-0.5",
										children: "WPM"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"data-testid": "pacer-wpm-up-btn",
									"aria-label": "Increase reading speed",
									disabled: config.wpm >= 600,
									onClick: () => {
										closeMenus();
										onAdjustWpm(25);
									},
									className: `h-full min-w-[30px] sm:min-w-[38px] px-1 flex items-center justify-center transition-colors disabled:opacity-30 shrink-0 ${ghostBtnClass}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
										className: "w-3.5 h-3.5",
										"aria-hidden": "true"
									})
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": "pacer-chunk-cycle-btn",
							"aria-label": `Words per step: ${config.chunkSize}. Tap to change`,
							onClick: () => {
								closeMenus();
								onCycleChunkSize();
							},
							className: `h-11 min-w-[36px] sm:min-w-[44px] px-1.5 flex items-center justify-center rounded-xl font-mono-num tabular-nums text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${subtleBtnClass}`,
							children: chunkLabel[config.chunkSize]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": "pacer-close-btn",
							"aria-label": "Turn off Follow & Listen dock",
							onClick: () => {
								closeMenus();
								onClose();
							},
							className: `h-11 min-w-[36px] sm:min-w-[42px] flex items-center justify-center rounded-xl transition-colors shrink-0 ${ghostBtnClass}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
								className: "w-4 h-4",
								"aria-hidden": "true"
							})
						})
					]
				})
			]
		})]
	});
};
// src/components/reader/ReaderSpeechRuleModal.tsx
var ReaderSpeechRuleModal = ({ open, initialPattern, speechPrefs, bookTitle, bookAbbreviations, bookAbbreviationCount = 0, onOpenBookAbbreviations, onSaveRule, onDeleteRule, onClose }) => {
	const modalRef = (0, import_react.useRef)(null);
	const patternInputRef = (0, import_react.useRef)(null);
	const spokenInputRef = (0, import_react.useRef)(null);
	const previewSessionRef = (0, import_react.useRef)(null);
	const previewNonceRef = (0, import_react.useRef)(0);
	const [pattern, setPattern] = (0, import_react.useState)("");
	const [spoken, setSpoken] = (0, import_react.useState)("");
	const [matchCase, setMatchCase] = (0, import_react.useState)(true);
	const [wholeWord, setWholeWord] = (0, import_react.useState)(true);
	const [errorMsg, setErrorMsg] = (0, import_react.useState)("");
	const [isPreviewing, setIsPreviewing] = (0, import_react.useState)(false);
	useScrollLock(open);
	useDialogFocus(open, { containerRef: modalRef });
	const { isCompactLandscape, isKeyboardOpen, bottomInset } = useKeyboardViewport();
	useBackHandler(() => {
		if (open) {
			onClose();
			return true;
		}
		return false;
	}, open, { dismissOnEscape: true });
	(0, import_react.useEffect)(() => {
		if (!open) {
			previewNonceRef.current += 1;
			previewSessionRef.current?.stop();
			previewSessionRef.current = null;
			setIsPreviewing(false);
			return;
		}
		const cleanedInit = initialPattern.replace(/\s+/g, " ").trim().slice(0, 80);
		const existing = cleanedInit ? speechPrefs.customPronunciations.find((r) => r.matchCase ? r.pattern === cleanedInit : r.pattern.toLowerCase() === cleanedInit.toLowerCase()) : void 0;
		setPattern(cleanedInit);
		setSpoken(existing?.spoken ?? "");
		setMatchCase(existing?.matchCase ?? true);
		setWholeWord(existing?.wholeWord ?? true);
		setErrorMsg("");
		window.setTimeout(() => {
			if (cleanedInit) spokenInputRef.current?.focus();
			else patternInputRef.current?.focus();
		}, 35);
	}, [
		open,
		initialPattern,
		speechPrefs.customPronunciations
	]);
	(0, import_react.useEffect)(() => {
		return () => {
			previewNonceRef.current += 1;
			previewSessionRef.current?.stop();
			previewSessionRef.current = null;
		};
	}, []);
	if (!open) return null;
	const handleTogglePreview = () => {
		if (isPreviewing) {
			previewNonceRef.current += 1;
			previewSessionRef.current?.stop();
			previewSessionRef.current = null;
			setIsPreviewing(false);
			return;
		}
		const cleanPattern = pattern.trim();
		const cleanSpoken = spoken.trim();
		if (!cleanSpoken && !cleanPattern) {
			setErrorMsg("Enter a written term and how it should sound first.");
			return;
		}
		const tempRule = {
			id: "preview",
			pattern: cleanPattern || cleanSpoken,
			spoken: cleanSpoken || cleanPattern,
			matchCase,
			wholeWord
		};
		const previewInput = cleanPattern || cleanSpoken;
		const mergedRules = [tempRule, ...speechPrefs.customPronunciations];
		const spokenSample = normalizeClinicalTextForSpeech(previewInput, {
			expandClinicalNotation: speechPrefs.expandClinicalNotation,
			customRules: mergedRules,
			bookAbbreviations
		});
		previewNonceRef.current += 1;
		const nonce = previewNonceRef.current;
		previewSessionRef.current?.stop();
		setIsPreviewing(true);
		previewSessionRef.current = speakClinicalPassage({
			text: spokenSample || cleanSpoken || cleanPattern,
			prefs: {
				...speechPrefs,
				customPronunciations: mergedRules
			},
			bookAbbreviations,
			onSpeechUnavailable: (info) => {
				if (previewNonceRef.current !== nonce) return;
				previewSessionRef.current = null;
				setIsPreviewing(false);
				setErrorMsg(info.message);
			},
			onComplete: () => {
				if (previewNonceRef.current !== nonce) return;
				previewSessionRef.current = null;
				setIsPreviewing(false);
			}
		});
	};
	const handleSubmit = (e) => {
		e.preventDefault();
		const cleanPattern = pattern.trim().slice(0, 80);
		const cleanSpoken = spoken.trim().slice(0, 160);
		if (!cleanPattern || !cleanSpoken) {
			setErrorMsg("Enter both the written term and how it should sound.");
			return;
		}
		onSaveRule({
			pattern: cleanPattern,
			spoken: cleanSpoken,
			matchCase,
			wholeWord
		});
		onClose();
	};
	const hasSavedRules = speechPrefs.customPronunciations.length > 0;
	const useLandscapeSplit = isCompactLandscape && hasSavedRules;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "reader-speech-rule-title",
		"data-testid": "reader-speech-rule-modal",
		onClick: (e) => {
			if (e.target === e.currentTarget) onClose();
		},
		style: isKeyboardOpen && bottomInset > 0 ? { paddingBottom: `${bottomInset}px` } : void 0,
		className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4 overscroll-none vade-backdrop-in",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: modalRef,
			className: `w-full ${useLandscapeSplit ? "sm:max-w-2xl" : isCompactLandscape ? "sm:max-w-lg" : "sm:max-w-md"} vade-vv-modal-max-h flex flex-col rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border-t sm:border border-slate-200 dark:border-[#26303B] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe vade-sheet-up sm:vade-modal-in`,
			children: [
				!isCompactLandscape && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "sm:hidden flex justify-center pt-2.5 pb-0.5",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700 eink:bg-black eink-dark:bg-white" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `${isCompactLandscape ? "px-4 py-2" : "px-5 py-3.5"} border-b border-slate-200 dark:border-[#232B35] eink:border-black eink-dark:border-white flex items-center justify-between gap-3`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AudioLines, {
							className: "w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								id: "reader-speech-rule-title",
								className: "font-display text-base font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white truncate",
								children: "Reading Pronunciation Rule"
							}), !isCompactLandscape && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
								children: "Applies immediately to Follow & Listen read-aloud"
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						"aria-label": "Close reading rule composer",
						className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					"data-vade-scroll-container": "true",
					className: `flex-1 overflow-y-auto overscroll-contain ${isCompactLandscape ? "px-4 py-3" : "px-5 py-4"} ${useLandscapeSplit ? "grid grid-cols-12 gap-4 items-start" : "space-y-4"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleSubmit,
						className: `${useLandscapeSplit ? "col-span-7" : ""} space-y-3`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: isCompactLandscape ? "grid grid-cols-2 gap-2.5" : "space-y-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										htmlFor: "reader-rule-pattern",
										className: "block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
										children: "Written term in PDF"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										ref: patternInputRef,
										id: "reader-rule-pattern",
										"data-testid": "reader-rule-pattern-input",
										type: "text",
										autoCorrect: "off",
										autoCapitalize: "none",
										spellCheck: false,
										value: pattern,
										onChange: (e) => {
											setPattern(e.target.value);
											setErrorMsg("");
										},
										placeholder: "e.g. ROTEM, q.d., SpO2",
										className: "w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black px-3 text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white focus:outline-hidden"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										htmlFor: "reader-rule-spoken",
										className: "block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
										children: "Read aloud as"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										ref: spokenInputRef,
										id: "reader-rule-spoken",
										"data-testid": "reader-rule-spoken-input",
										type: "text",
										...PROSE_IME_PROPS,
										value: spoken,
										onChange: (e) => {
											setSpoken(e.target.value);
											setErrorMsg("");
										},
										placeholder: "e.g. row-tem, once daily",
										className: "w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black px-3 text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white focus:outline-hidden"
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"aria-pressed": matchCase,
									onClick: () => setMatchCase((v) => !v),
									className: `min-h-[40px] px-3 rounded-xl border text-[11px] font-medium transition-colors ${matchCase ? "border-[#1E4D45] bg-[#1E4D45]/10 text-[#1E4D45] dark:border-[#4DA897] dark:bg-[#4DA897]/15 dark:text-[#7CD0BF] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white font-semibold" : "border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
									children: ["Match case: ", matchCase ? "On" : "Off"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"aria-pressed": wholeWord,
									onClick: () => setWholeWord((v) => !v),
									className: `min-h-[40px] px-3 rounded-xl border text-[11px] font-medium transition-colors ${wholeWord ? "border-[#1E4D45] bg-[#1E4D45]/10 text-[#1E4D45] dark:border-[#4DA897] dark:bg-[#4DA897]/15 dark:text-[#7CD0BF] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white font-semibold" : "border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
									children: ["Whole word: ", wholeWord ? "On" : "Off"]
								})]
							}),
							errorMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								role: "alert",
								className: "text-[11px] font-medium text-rose-600 dark:text-rose-400 eink:text-black eink-dark:text-white",
								children: errorMsg
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-end gap-2 pt-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "reader-rule-hear-btn",
									onClick: handleTogglePreview,
									className: "inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#192029]",
									children: [isPreviewing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isPreviewing ? "Stop" : "Hear" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "submit",
									"data-testid": "reader-rule-save-btn",
									className: "inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold",
									children: [pattern.trim() && spoken.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Save Rule" })]
								})]
							}),
							onOpenBookAbbreviations && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-2 border-t border-slate-200/70 dark:border-[#1E252D] eink:border-black eink-dark:border-white flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
									children: bookTitle ? `${bookTitle} dictionary` : "Per-book abbreviations"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "reader-open-book-abbrs-btn",
									onClick: () => {
										onClose();
										onOpenBookAbbreviations();
									},
									className: "min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-[11px] font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#192029] shrink-0 whitespace-nowrap",
									children: [
										"Book Abbreviations (",
										bookAbbreviationCount,
										")"
									]
								})]
							})
						]
					}), hasSavedRules && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `${useLandscapeSplit ? "col-span-5 pl-4 border-l border-slate-200/80 dark:border-[#1E252D] eink:border-black eink-dark:border-white" : "pt-3 border-t border-slate-200/80 dark:border-[#1E252D] eink:border-black eink-dark:border-white"} space-y-2 min-w-0`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white",
							children: [
								"Saved Rules (",
								speechPrefs.customPronunciations.length,
								")"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: `${useLandscapeSplit ? "max-h-52" : "max-h-44"} overflow-y-auto divide-y divide-slate-200/80 dark:divide-[#1E252D] eink:divide-black eink-dark:divide-white rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white`,
							children: speechPrefs.customPronunciations.map((rule) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "px-3 py-2 bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black flex items-center justify-between gap-2 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white break-all",
											children: rule.pattern
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "mx-1.5 text-slate-400",
											"aria-hidden": "true",
											children: "→"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-200 break-words",
											children: rule.spoken
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-label": `Remove reading rule for ${rule.pattern}`,
									onClick: () => onDeleteRule(rule.id),
									className: "min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 eink:text-black eink-dark:text-white shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
										className: "w-3.5 h-3.5",
										"aria-hidden": "true"
									})
								})]
							}, rule.id))
						})]
					})]
				})
			]
		})
	});
};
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
			className: "px-4 py-2.5 border-b border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217]/70 eink:bg-white eink-dark:bg-black",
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
						className: "w-full min-h-[44px] pl-8 pr-10 rounded-xl border border-slate-200/90 dark:border-[#252E38] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-xs text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-[#1E4D45]/35"
					}),
					filterQuery && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-label": "Clear table of contents filter",
						onClick: () => {
							setFilterQuery("");
							if (scrollRef.current) scrollRef.current.scrollTop = 0;
							setScrollTop(0);
						},
						className: "absolute right-1.5 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-600 dark:hover:text-slate-200",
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
							className: `w-full pr-3 sm:pr-4 flex items-center gap-1.5 border-b border-slate-100 dark:border-[#1E252D] eink:border-black/40 eink-dark:border-white/30 transition-colors hover:bg-slate-50 dark:hover:bg-[#1A2129] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 ${t.excluded ? "opacity-50" : ""} ${isActive ? "bg-[#1E4D45]/[0.06] dark:bg-[#4DA897]/[0.09] eink:bg-neutral-100 eink-dark:bg-neutral-900 font-semibold" : ""}`,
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
									className: "min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1E2630] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 transition-colors",
									children: row.isExpanded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
										className: "w-4 h-4",
										"aria-hidden": "true"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
										className: "w-4 h-4",
										"aria-hidden": "true"
									})
								}) : row.depth > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									className: "w-4 shrink-0 self-stretch border-l border-slate-200/80 dark:border-[#26303B] eink:border-black/35 eink-dark:border-white/35 ml-2"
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
										className: `mt-0.5 text-xs truncate ${t.excluded ? "text-slate-400 dark:text-slate-500 eink:text-neutral-600 eink-dark:text-neutral-400" : isCompleted ? "text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white font-medium" : isInProgress ? "text-amber-700 dark:text-amber-400 eink:text-black eink-dark:text-white font-medium" : "text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300"}`,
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
									className: "min-h-[40px] px-2 shrink-0 flex items-center gap-1 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1E2630]",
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
									className: `min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center rounded-xl transition-colors ${isCompleted ? "text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white bg-[#1E4D45]/10 dark:bg-[#4DA897]/15 eink:bg-neutral-100 eink-dark:bg-neutral-900" : "text-slate-300 dark:text-slate-600 eink:text-neutral-500 eink-dark:text-neutral-500 hover:text-[#1E4D45] dark:hover:text-[#66BFAF] eink:hover:text-black eink-dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#1E2630] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900"}`,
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
						className: "w-3.5 h-3.5 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white",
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
						className: "inline-flex items-center gap-1 min-h-[40px] px-2 text-[11px] font-medium text-rose-600 dark:text-rose-400 eink:text-black eink-dark:text-white hover:underline",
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
				className: "rounded-xl overflow-hidden border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-100 dark:bg-[#0B0E11] eink:bg-white eink-dark:bg-black flex justify-center p-1",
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
					className: `min-h-[44px] px-3 py-2 rounded-xl border text-left transition-colors ${cardMode === "all_in_one" ? "border-[#1E4D45] bg-[#1E4D45]/8 dark:border-[#4DA897] dark:bg-[#4DA897]/15 eink:border-2 eink:border-black eink:bg-black eink-dark:border-2 eink-dark:border-white eink-dark:bg-white" : "border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink:bg-white eink-dark:border-[1.5px] eink-dark:border-white eink-dark:bg-black"}`,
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
					className: `min-h-[44px] px-3 py-2 rounded-xl border text-left transition-colors ${cardMode === "one_per_mask" ? "border-[#1E4D45] bg-[#1E4D45]/8 dark:border-[#4DA897] dark:bg-[#4DA897]/15 eink:border-2 eink:border-black eink:bg-black eink-dark:border-2 eink-dark:border-white eink-dark:bg-white" : "border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink:bg-white eink-dark:border-[1.5px] eink-dark:border-white eink-dark:bg-black"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: `inline-flex items-center gap-1 text-xs font-semibold ${cardMode === "one_per_mask" ? "text-slate-900 dark:text-slate-100 eink:text-white eink-dark:text-black" : "text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, {
							className: `w-3 h-3 ${cardMode === "one_per_mask" ? "text-[#1E4D45] dark:text-[#66BFAF] eink:text-white eink-dark:text-black" : "text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white"}`,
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
			className: "w-full max-w-sm lg:max-w-none h-full rounded-l-2xl lg:rounded-l-none lg:rounded-r-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border-l lg:border-l-0 lg:border-r border-slate-200 dark:border-[#232B35] eink:border-black eink-dark:border-white flex flex-col overflow-hidden vade-drawer-right lg:vade-drawer-left",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pt-safe border-b border-slate-200 dark:border-[#232B35] eink:border-black eink-dark:border-white",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-5 pt-4 pb-2.5 flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "font-display text-base font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white truncate pr-1",
							children: ["Contents · ", book.title]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": "Close table of contents",
							onClick: onClose,
							className: "min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1E2630] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900",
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
									className: "font-mono-num font-medium text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white",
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
									className: "h-full rounded-full bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white transition-all duration-300",
									style: { width: `${bookProgress.overallPercent}%` }
								})
							})]
						}), onEditToc && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center justify-end",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": "edit-toc-btn",
								onClick: onEditToc,
								className: "min-h-[44px] px-3.5 shrink-0 whitespace-nowrap inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#192028] eink:bg-white eink-dark:bg-black text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#212A34] transition-colors",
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
					className: "p-4 pb-[calc(1rem+max(0px,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] border-t border-slate-200 dark:border-[#232B35] eink:border-black eink-dark:border-white",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							onExcludeTopic(book.id, currentTopic.id);
							if (typeof window !== "undefined" && window.innerWidth < 1024) onClose();
							onNotice(`Excluded "${currentTopic.title}" from future recommendations`);
						},
						className: "w-full min-h-[44px] rounded-xl border border-rose-200 dark:border-rose-900/60 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-xs font-medium text-rose-700 dark:text-rose-400 eink:text-black eink-dark:text-white hover:bg-rose-50 dark:hover:bg-rose-950/30 eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 transition-colors",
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
var ReaderCardComposerModal = ({ open, bookTitle, currentTopicTitle, pageNumber, snipDraft, occlusionMasks, onChangeOcclusionMasks, occlusionCardMode, onChangeOcclusionCardMode, cardFront, onChangeCardFront, cardBack, onChangeCardBack, cardError, onClearCardError, cardSaving, onClose, onSubmit }) => {
	const isCompactViewport = useIsCompactViewport();
	const { isCompactLandscape, isKeyboardOpen, bottomInset } = useKeyboardViewport();
	const formRef = (0, import_react.useRef)(null);
	const frontTextareaRef = (0, import_react.useRef)(null);
	const backTextareaRef = (0, import_react.useRef)(null);
	const [previewFront, setPreviewFront] = (0, import_react.useState)(false);
	const [previewBack, setPreviewBack] = (0, import_react.useState)(false);
	useScrollLock(open && isCompactViewport);
	useDialogFocus(open && isCompactViewport, { containerRef: formRef });
	(0, import_react.useEffect)(() => {
		if (!open) {
			setPreviewFront(false);
			setPreviewBack(false);
		}
	}, [open]);
	if (!open) return null;
	const frontField = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-1.5 min-w-0",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
				htmlFor: "reader-card-front",
				className: "block text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
				children: "Question / Clinical Prompt"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownFormatToolbar, {
				textareaRef: frontTextareaRef,
				value: cardFront,
				onChange: (next) => {
					onChangeCardFront(next);
					onClearCardError();
				},
				preview: previewFront,
				onTogglePreview: () => setPreviewFront((p) => !p),
				compact: true,
				testIdPrefix: "reader-card-front-md"
			}),
			previewFront ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "min-h-[68px] rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white",
				children: cardFront.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownRichText, {
					text: cardFront,
					variant: "compact",
					clozeMode: "masked"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-slate-400 dark:text-slate-500 eink:text-neutral-700 eink-dark:text-neutral-400 italic",
					children: "Nothing to preview yet."
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
				id: "reader-card-front",
				ref: frontTextareaRef,
				...PROSE_IME_PROPS,
				rows: isCompactLandscape ? 3 : cardFront.includes("\n") ? 4 : 2,
				value: cardFront,
				onChange: (e) => {
					onChangeCardFront(e.target.value);
					onClearCardError();
				},
				placeholder: "Prompt (supports Markdown, {{c1::cloze}}, & | tables |)...",
				className: "w-full rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-[#1E4D45]/40 dark:focus:ring-[#4DA897]/40 eink:focus:ring-black eink-dark:focus:ring-white"
			})
		]
	});
	const backField = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-1.5 min-w-0",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
				htmlFor: "reader-card-back",
				className: "block text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
				children: snipDraft && occlusionMasks.length > 0 ? "Additional Pearl / Notes (Optional)" : "Answer / Pearl"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownFormatToolbar, {
				textareaRef: backTextareaRef,
				value: cardBack,
				onChange: (next) => {
					onChangeCardBack(next);
					onClearCardError();
				},
				preview: previewBack,
				onTogglePreview: () => setPreviewBack((p) => !p),
				compact: true,
				testIdPrefix: "reader-card-back-md"
			}),
			previewBack ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "min-h-[76px] rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white",
				children: cardBack.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownRichText, {
					text: cardBack,
					variant: "compact",
					clozeMode: "plain"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-slate-400 dark:text-slate-500 eink:text-neutral-700 eink-dark:text-neutral-400 italic",
					children: "Nothing to preview yet."
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
				id: "reader-card-back",
				ref: backTextareaRef,
				...PROSE_IME_PROPS,
				rows: isCompactLandscape ? 3 : cardBack.includes("\n") ? 4 : snipDraft ? 2 : 3,
				value: cardBack,
				onChange: (e) => {
					onChangeCardBack(e.target.value);
					onClearCardError();
				},
				placeholder: snipDraft && occlusionMasks.length > 0 ? "Optional Markdown pearl or table shown on reveal..." : "Key dose, Markdown list, or | comparison | table |...",
				className: "w-full rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-[#1E4D45]/40 dark:focus:ring-[#4DA897]/40 eink:focus:ring-black eink-dark:focus:ring-white"
			})
		]
	});
	const actionButtons = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center justify-between gap-2 pt-1",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: () => {
				const prevFront = cardFront;
				onChangeCardFront(cardBack);
				onChangeCardBack(prevFront);
			},
			className: "inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeftRight, {
				className: "w-3.5 h-3.5",
				"aria-hidden": "true"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Swap" })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: onClose,
				className: "min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900",
				children: "Cancel"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "submit",
				disabled: cardSaving,
				className: "min-h-[44px] px-5 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink:hover:bg-neutral-800 eink-dark:bg-white eink-dark:hover:bg-neutral-200 text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold transition-colors disabled:opacity-50 eink:disabled:opacity-100 eink:disabled:bg-white eink:disabled:text-neutral-700 eink:disabled:border-[1.5px] eink:disabled:border-dashed eink:disabled:border-black eink-dark:disabled:opacity-100 eink-dark:disabled:bg-black eink-dark:disabled:text-neutral-300 eink-dark:disabled:border-[1.5px] eink-dark:disabled:border-dashed eink-dark:disabled:border-white",
				children: cardSaving ? "Saving..." : snipDraft && occlusionMasks.length >= 2 && occlusionCardMode === "one_per_mask" ? `Save ${occlusionMasks.length} Cards` : "Save to Deck"
			})]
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
			className: `w-full ${isCompactLandscape ? "sm:max-w-4xl px-4 pt-3 pb-3 space-y-2.5" : "sm:max-w-lg px-6 pt-6 pb-safe-sheet space-y-4"} lg:max-w-none lg:h-full lg:max-h-none lg:px-6 lg:pt-6 lg:pb-6 lg:space-y-4 rounded-t-3xl sm:rounded-2xl lg:rounded-r-none lg:rounded-l-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#232B35] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white lg:border-0 lg:border-l shadow-2xl lg:shadow-none vade-vv-modal-max-h overflow-y-auto overscroll-contain vade-sheet-up sm:vade-modal-in lg:vade-drawer-right`,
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
							className: `font-display ${isCompactLandscape ? "text-base" : "text-lg"} font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white truncate`,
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
						className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 shrink-0",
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
		className: "rounded-xl bg-[#1E4D45]/8 dark:bg-[#4DA897]/12 eink:bg-white eink-dark:bg-black border border-[#1E4D45]/20 dark:border-[#4DA897]/25 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-4 text-xs text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white",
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
		className: "space-y-2.5 rounded-xl bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-3.5",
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
				className: "mt-1 w-full min-h-[42px] px-3 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
				htmlFor: "quick-pearl-back",
				className: "block text-[11px] font-medium text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
				children: "Takeaway / Answer"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
				id: "quick-pearl-back",
				...PROSE_IME_PROPS,
				rows: 2,
				value: quickPearlBack,
				onChange: (e) => {
					onChangeQuickPearlBack(e.target.value);
					onClearCompleteError();
				},
				placeholder: "e.g. FiO2 1.0 and verify DLT position with fiberoptic bronchoscopy.",
				className: "mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400"
			})] })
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
					className: `min-h-[54px] px-2 py-2 rounded-xl border text-center transition-colors ${selectedConfidence === opt.id ? "border-[#1E4D45] bg-[#1E4D45]/10 text-[#1E4D45] dark:border-[#4DA897] dark:bg-[#4DA897]/15 dark:text-[#7CD0BF] eink:border-2 eink:border-black eink:bg-black eink:text-white eink-dark:border-2 eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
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
				className: "w-full min-h-[48px] rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink:hover:bg-neutral-800 eink-dark:bg-white eink-dark:hover:bg-neutral-200 text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-sm font-semibold transition-colors",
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
			className: `w-full ${isCompactLandscape ? "sm:max-w-3xl px-4 pt-3 pb-3 space-y-3" : "sm:max-w-lg px-6 pt-6 pb-safe-sheet space-y-5"} rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#232B35] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl vade-vv-modal-max-h overflow-y-auto overscroll-contain vade-sheet-up sm:vade-modal-in`,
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
							className: `font-display ${isCompactLandscape ? "text-base" : "text-lg"} font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white`,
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
						className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 shrink-0",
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
			className: "w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#232B35] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white px-6 pt-6 pb-safe-sheet space-y-4 shadow-2xl vade-vv-modal-max-h overflow-y-auto overscroll-contain vade-sheet-up sm:vade-modal-in",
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
						className: "font-display text-lg font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white",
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
						className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 shrink-0",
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
						className: "w-full min-h-[48px] px-4 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink:hover:bg-neutral-800 eink-dark:bg-white eink-dark:hover:bg-neutral-200 text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-sm font-semibold transition-colors disabled:opacity-50 eink:disabled:opacity-100 eink:disabled:bg-white eink:disabled:text-neutral-700 eink:disabled:border-[1.5px] eink:disabled:border-dashed eink:disabled:border-black eink-dark:disabled:opacity-100 eink-dark:disabled:bg-black eink-dark:disabled:text-neutral-300 eink-dark:disabled:border-[1.5px] eink-dark:disabled:border-dashed eink-dark:disabled:border-white",
						children: saveBusy ? "Embedding ISO PDF Annotations..." : isNativeAndroid() && book.nativeSafUri ? "Save Highlights Directly to Original PDF" : "Embed & Share / Save Annotated PDF"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onExportXfdf,
						className: "w-full min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 transition-colors",
						children: "Export .XFDF Sidecar (Instant sync for 400+ MB PDFs in Xodo/Adobe)"
					})]
				})
			]
		})
	});
};
// src/components/PdfReaderView.tsx
var TocEditorModal = (0, import_react.lazy)(() => __vitePreload(() => import("./TocEditorModal-36KOxSBI.js").then((m) => ({ default: m.TocEditorModal })), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19])));
var PdfReaderView = ({ book, initialPage, initialReflowMode = false, initialScrollTop, initialZoom, activeTopicId, targetYFraction, targetPassageLabel, annotations, topicCards, allBooks, allAnnotations, allCards, indexedPagesByBook, openTabs, crossBookReturnEntry, displayTheme, readerHandedness = "right", onChangeDisplayTheme, onBack, onSwitchTab, onAddTab, onCloseTab, onPageChange, onAddAnnotation, onUpdateAnnotation, onDeleteAnnotation, onMarkAnnotationsSynced, onUpdateBook, onRelinkPdf, onAddCard, onAddCards, onCompleteTopic, onToggleTopicComplete, onMarkTopicUnread, onExcludeTopic, onOpenGlobalSearch, speechPreferences: speechPrefsProp, onChangeSpeechPreferences, onCrossBookJump, onReturnToOriginBook, onRequestLoadIndexedPages, onOpenIndexSettings, onOpenBookAbbreviations, onGetPdfSource, onPassivePageIndexed, onJobError, onSendToStudyNote }) => {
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
	const [annotHistory, setAnnotHistory] = (0, import_react.useState)(EMPTY_ANNOTATION_HISTORY);
	const annotHistoryRef = (0, import_react.useRef)(annotHistory);
	annotHistoryRef.current = annotHistory;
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
	const [speechActiveSource, setSpeechActiveSource] = (0, import_react.useState)(null);
	const [isSpeakingSelection, setIsSpeakingSelection] = (0, import_react.useState)(false);
	const [showSpeechRuleModal, setShowSpeechRuleModal] = (0, import_react.useState)(false);
	const [speechRuleInitialTerm, setSpeechRuleInitialTerm] = (0, import_react.useState)("");
	const speechSessionRef = (0, import_react.useRef)(null);
	const speechSessionChunksRef = (0, import_react.useRef)([]);
	const speechSessionChunkIdxRef = (0, import_react.useRef)(0);
	const speechSessionPageRef = (0, import_react.useRef)(initialPage);
	const speechRunNonceRef = (0, import_react.useRef)(0);
	const selectionSpeechSessionRef = (0, import_react.useRef)(null);
	const speechFallbackNotifiedRef = (0, import_react.useRef)(false);
	const bookAbbreviationsRef = (0, import_react.useRef)(book.abbreviations);
	bookAbbreviationsRef.current = book.abbreviations;
	const selectionSpeechNonceRef = (0, import_react.useRef)(0);
	const lastAppliedSpeechNotationRef = (0, import_react.useRef)({
		expandClinicalNotation: effectiveSpeechPrefs.expandClinicalNotation,
		customJson: JSON.stringify(effectiveSpeechPrefs.customPronunciations),
		bookAbbrJson: JSON.stringify(book.abbreviations ?? [])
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
	}, [book.id]);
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
		};
	}, [cancelPendingLongPress]);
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
	const [twoPageSpread, setTwoPageSpread] = (0, import_react.useState)(false);
	const [showCardModal, setShowCardModal] = (0, import_react.useState)(false);
	const [cardFront, setCardFront] = (0, import_react.useState)("");
	const [cardBack, setCardBack] = (0, import_react.useState)("");
	const [snipDraft, setSnipDraft] = (0, import_react.useState)(null);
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
	(0, import_react.useEffect)(() => {
		return () => {
			if (snipPreviewUrlRef.current) URL.revokeObjectURL(snipPreviewUrlRef.current);
		};
	}, []);
	const clearSnipDraft = (0, import_react.useCallback)(() => {
		setSnipDraft((prev) => {
			if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl);
			return null;
		});
		setOcclusionMasks([]);
		setOcclusionCardMode("all_in_one");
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
	const { pdfDoc, totalPages, spreadPair, primaryDisplayPage, loadError, pageViewport, embeddedPageAnnots, pageLinks, headingMarkerFrac, setHeadingMarkerFrac, marginCrop, setMarginCrop, lastRenderCacheHit, cachedPagesList, showDocSearch, setShowDocSearch, docSearchQuery, setDocSearchQuery, docSearchMatches, docSearchIdx, docSearchScanning, docSearchInputRef, activeDocSearchMatch, pageDocSearchMatches, secondaryDocSearchMatches, searchMatchesByPage, handleStepDocSearchMatch, textItemsVersion, textHydratedPage, bitmapVersion } = usePdfDocumentLifecycle({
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
	const applyAnnotationHistoryMutation = (0, import_react.useCallback)((action, direction) => {
		if (action.type === "add") {
			if (direction === "undo") {
				onDeleteAnnotation(action.ann.id);
				setActiveAnnotNoteId((prev) => prev === action.ann.id ? null : prev);
				setReflowSelectedAnnot((prev) => prev?.id === action.ann.id ? null : prev);
			} else onAddAnnotation(action.ann);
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
				behavior: isEinkReader ? "auto" : "smooth"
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
						behavior: isEinkReader ? "auto" : "smooth"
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
		if (isEinkReader || !pageFlipAnim) return;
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
		setAnnotHistory(EMPTY_ANNOTATION_HISTORY);
		annotHistoryRef.current = EMPTY_ANNOTATION_HISTORY;
		setPacerIsPlaying(false);
		pacerPageWordsRef.current.clear();
		pacerPendingTargetRef.current = {
			page: initialPage,
			edge: "first"
		};
		syncPacerCursor(initialPage, null);
		setPacerWordsVersion((v) => v + 1);
	}, [book.id, syncPacerCursor]);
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
					behavior: isEinkReader ? "auto" : "smooth"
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
			const spatial = buildPageWordSpatialIndex(extractCanonicalPositionedTextItems(baseVp, tc.items), baseVp.width, {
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
				title: bookTitleRef.current || book.title,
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
		book.title,
		extractReadableWordsForPage,
		flashNotice,
		stopSelectionSpeech,
		syncPacerCursor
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
		flashNotice,
		pacerCursorStore,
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
		pacerCursorStore,
		syncPacerCursor,
		startSpeechFromPage,
		stopDockSpeech,
		extractReadableWordsForPage,
		flashNotice
	]);
	const handleChangeDockMode = (0, import_react.useCallback)((nextMode) => {
		if (nextMode === "speech") setPacerIsPlaying(false);
		else stopDockSpeech();
		updateSpeechPrefs((prev) => ({
			...prev,
			dockMode: nextMode
		}));
	}, [stopDockSpeech, updateSpeechPrefs]);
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
				title: bookTitleRef.current || book.title,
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
		book.title,
		flashNotice,
		isSpeakingSelection,
		stopDockSpeech,
		stopSelectionSpeech
	]);
	(0, import_react.useEffect)(() => {
		const curCustomJson = JSON.stringify(effectiveSpeechPrefs.customPronunciations);
		const curBookAbbrJson = JSON.stringify(book.abbreviations ?? []);
		const notationChanged = lastAppliedSpeechNotationRef.current.expandClinicalNotation !== effectiveSpeechPrefs.expandClinicalNotation || lastAppliedSpeechNotationRef.current.customJson !== curCustomJson || lastAppliedSpeechNotationRef.current.bookAbbrJson !== curBookAbbrJson;
		lastAppliedSpeechNotationRef.current = {
			expandClinicalNotation: effectiveSpeechPrefs.expandClinicalNotation,
			customJson: curCustomJson,
			bookAbbrJson: curBookAbbrJson
		};
		if (notationChanged && speechSessionRef.current && (speechStatusRef.current === "playing" || speechStatusRef.current === "loading")) {
			const snap = pacerCursorStore.getSnapshot();
			const curPg = speechSessionPageRef.current || snap.activePage || pageNumberRef.current;
			startSpeechFromPage(curPg, snap.wordIndex ?? 0, false);
		} else speechSessionRef.current?.updatePreferences(effectiveSpeechPrefs, book.abbreviations);
		selectionSpeechSessionRef.current?.updatePreferences(effectiveSpeechPrefs, book.abbreviations);
	}, [
		book.abbreviations,
		effectiveSpeechPrefs,
		pacerCursorStore,
		startSpeechFromPage
	]);
	const handleOpenSpeechRuleComposer = (0, import_react.useCallback)((explicitTerm) => {
		let seed = (explicitTerm ?? "").replace(/\s+/g, " ").trim();
		if (!seed) {
			const snap = pacerCursorStore.getSnapshot();
			const words = pacerPageWordsRef.current.get(snap.activePage);
			if (words && snap.wordIndex !== null && words[snap.wordIndex]) seed = words[snap.wordIndex].text.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
		}
		setSpeechRuleInitialTerm(seed.slice(0, 80));
		setShowSpeechRuleModal(true);
		keepChromeAwake();
	}, [keepChromeAwake, pacerCursorStore]);
	const handleSaveSpeechRule = (0, import_react.useCallback)((rule) => {
		const id = `pron_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
		updateSpeechPrefs((prev) => ({
			...prev,
			customPronunciations: [{
				id,
				...rule
			}, ...prev.customPronunciations.filter((r) => !((rule.matchCase ? r.pattern : r.pattern.toLowerCase()) === (rule.matchCase ? rule.pattern : rule.pattern.toLowerCase()) && r.wholeWord === rule.wholeWord))]
		}));
		flashNotice(`Saved reading rule: ${rule.pattern}`);
	}, [flashNotice, updateSpeechPrefs]);
	const handleDeleteSpeechRule = (0, import_react.useCallback)((ruleId) => {
		updateSpeechPrefs((prev) => ({
			...prev,
			customPronunciations: prev.customPronunciations.filter((r) => r.id !== ruleId)
		}));
	}, [updateSpeechPrefs]);
	const handlePacerSelectWord = (0, import_react.useCallback)((targetPage, wordIndex) => {
		pacerPendingTargetRef.current = null;
		const words = pacerPageWordsRef.current.get(targetPage);
		let resolvedIdx = wordIndex;
		if (words && words.length > 0) resolvedIdx = resolveReadableWordRange(words, wordIndex, 1)[0] ?? wordIndex;
		syncPacerCursor(targetPage, resolvedIdx);
		if (targetPage !== pageNumberRef.current) setPageNumber(targetPage);
		if (speechPrefsRef.current.dockMode === "speech" && (speechSessionRef.current !== null || speechStatus === "playing" || speechStatus === "loading" || speechStatus === "paused")) startSpeechFromPage(targetPage, resolvedIdx, false);
	}, [
		syncPacerCursor,
		speechStatus,
		startSpeechFromPage
	]);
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
			if (!reflowMode && scrollMode === "horizontal" && !isEinkReader) setPageFlipAnim({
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
		const handleTouchStart = (e) => {
			if (selectionOverlayRef.current?.isDragging() || activePointerIdRef.current !== null || autoInkPointerIdRef.current !== null) {
				cancelPendingLongPress();
				activeSwipe = null;
				return;
			}
			if (e.touches.length >= 2) cancelPendingLongPress();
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
			if (e.touches.length === 1 && toolRef.current === "read") {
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
			}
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
			if (activeSwipe && e.touches.length === 1 && toolRef.current === "read") {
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
			}
		};
		const finishPinch = () => {
			if (!activePinch) return;
			const finished = activePinch;
			activePinch = null;
			lastPinchEndAtRef.current = Date.now();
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
					clientWidth: container.clientWidth
				});
				if (decision === "next" && pageNumberRef.current < totalPagesRef.current) {
					lastSwipeFlipAtRef.current = Date.now();
					setPageNumber((p) => stepSpreadPage(p, 1, totalPagesRef.current, effectiveTwoPageSpreadRef.current));
				} else if (decision === "prev" && pageNumberRef.current > 1) {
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
		applyZoomKeepingFocalPoint,
		cancelPendingLongPress,
		reflowMode,
		scrollMode,
		loadError
	]);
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
				if (wordPacer.enabled && !showDocSearch) {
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
		handleJumpBack,
		keepChromeAwake,
		showCardModal,
		showCompleteSheet,
		showSaveSheet,
		wordPacer.enabled,
		showDocSearch
	]);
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
				bookId: book.id,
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
					clearSnipDraft();
					setSnipDraft({
						blob,
						previewUrl,
						mimeType,
						sizeBytes: blob.size
					});
					setCardFront(currentTopic ? `Recall the key labels/steps in ${currentTopic.title} (p. ${pageNumber})` : `Clinical figure from ${book.title} (p. ${pageNumber})`);
					setCardBack("");
					setCardError("");
					setShowCardModal(true);
					setTool("read");
				});
			}
		}
	};
	const handleSaveCard = async (e) => {
		e.preventDefault();
		const hasMasks = Boolean(snipDraft && occlusionMasks.length > 0);
		if (cardFront.trim().length < 4 || !hasMasks && cardBack.trim().length < 4) {
			setCardError(hasMasks ? "Please add a short clinical prompt (at least 4 characters)." : "Please add both a clinical prompt and answer (at least 4 characters each).");
			return;
		}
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
					topicId: currentTopic?.id ?? `${book.id}_p${pageNumber}`,
					topicTitle: currentTopic?.title ?? `Page ${pageNumber}`,
					pageNumber,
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
	const handleEmbedAndExportPdf = async () => {
		setSaveBusy(true);
		try {
			const { embedAnnotationsIntoPdf } = await __vitePreload(async () => {
				const { embedAnnotationsIntoPdf } = await import("./pdfAnnotationWriter-Ddsk3zA5.js");
				return { embedAnnotationsIntoPdf };
			}, __vite__mapDeps([20,21,1,22,11]));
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
			const { exportAnnotationsAsXfdf } = await import("./pdfAnnotationWriter-Ddsk3zA5.js");
			return { exportAnnotationsAsXfdf };
		}, __vite__mapDeps([20,21,1,22,11]));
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
		if (target?.closest("button, a, input, textarea, [role=\"dialog\"], [role=\"menu\"], [data-selection-handle]")) return;
		const blockingModalOpen = showDocSearch || showBookmarksDrawer || showToc || showCardModal || showCompleteSheet || showSaveSheet || Boolean(activeAnnotNoteId) || reflowSelectionActive;
		const isOnSecondarySpread = Boolean(target?.closest("[data-testid=\"pdf-spread-secondary-page\"]"));
		const now = Date.now();
		const prevTap = lastTapRef.current;
		if (!isOnSecondarySpread && !blockingModalOpen && !showOverflowMenu && prevTap !== null && now - prevTap.time <= 320 && Math.hypot(e.clientX - prevTap.x, e.clientY - prevTap.y) <= 44) {
			lastTapRef.current = null;
			cancelPendingLongPress();
			const pageRect = pageContainerRef.current?.getBoundingClientRect();
			const vp = pageViewportRef.current;
			if (pageRect && pageRect.width > 0) {
				if (vp && !reflowMode && scrollMode !== "vertical" && e.clientX >= pageRect.left && e.clientX <= pageRect.right && e.clientY >= pageRect.top && e.clientY <= pageRect.bottom) {
					const relX = e.clientX - pageRect.left;
					const relY = e.clientY - pageRect.top;
					const pdfX = relX / vp.scale;
					const pdfY = vp.pdfHeight - relY / vp.scale;
					if (selectionOverlayRef.current?.selectWordAtPdfPoint(pdfX, pdfY, 18)) {
						window.getSelection()?.removeAllRanges();
						return;
					}
				}
				if (selectionOverlayRef.current?.isActive()) clearTextSelection();
				const tapXRatio = Math.max(0, Math.min(1, (e.clientX - pageRect.left) / pageRect.width));
				handleColumnSnap(tapXRatio);
				return;
			}
		}
		if (activeAnnotNoteIdRef.current) {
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
			lastTapRef.current = {
				time: now,
				x: e.clientX,
				y: e.clientY
			};
			return;
		}
		if (showOverflowMenu) {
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
		if (isEinkReader && einkTapZones) {
			const rect = e.currentTarget.getBoundingClientRect();
			if (rect.width > 0) {
				const xFrac = (e.clientX - rect.left) / rect.width;
				const zone = evaluateEinkTapZone(xFrac, true);
				if (zone === "next" && pageNumber < totalPages) {
					handleStepPage(1);
					return;
				}
				if (zone === "prev" && pageNumber > 1) {
					handleStepPage(-1);
					return;
				}
			}
		}
		if (e.detail > 1 || immersiveModeRef.current) return;
		setChromeVisible((visible) => {
			const next = !visible;
			if (next) setChromeActivityNonce((n) => n + 1);
			return next;
		});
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
	const handleCreateAnnotationFromReflow = (0, import_react.useCallback)(({ pageNumber: pg, kind, color, selectedText, rects, openNoteEditor }) => {
		const newAnn = {
			id: `ann_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
			bookId: book.id,
			pageNumber: pg,
			kind,
			color,
			rects,
			selectedText,
			createdAt: Date.now(),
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
		} else flashNotice(kind === "underline" ? `Underlined passage on p. ${pg}` : `Highlighted passage on p. ${pg}`, { canUndo: true });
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
						onChangeDocSearchQuery: setDocSearchQuery,
						onStepDocSearchMatch: handleStepDocSearchMatch,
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
						className: `fixed top-[calc(10px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))] ${readerHandedness === "left" ? "left-3" : "right-3"} z-30 inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3 rounded-xl bg-white/85 dark:bg-[#14191F]/85 eink:bg-white eink-dark:bg-black text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white border border-slate-200/85 dark:border-[#26303B]/85 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white shadow-sm backdrop-blur-md opacity-80 hover:opacity-100 text-[11px] font-medium transition-opacity duration-150 vade-popover-in`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minimize2, {
							className: "w-3.5 h-3.5 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Bars" })]
					}),
					(crossBookReturnEntry || jumpHistory.length > 0) && !showDocSearch && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						style: effectiveChromeVisible ? { top: measuredTopBarHeight !== null ? `${measuredTopBarHeight + 6}px` : `calc(${fallbackTopBarHeight + 6}px + max(0px, env(safe-area-inset-top, 0px), var(--safe-area-inset-top, 0px)))` } : void 0,
						className: `fixed left-3 z-30 flex flex-wrap items-center gap-1.5 max-w-[calc(100vw-24px)] transition-[transform,opacity] duration-200 ease-out ${effectiveChromeVisible ? "" : "top-[calc(12px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]"}`,
						children: [crossBookReturnEntry && onReturnToOriginBook && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": "cross-book-return-btn",
							onClick: (e) => {
								e.stopPropagation();
								onReturnToOriginBook();
							},
							"aria-label": `Return to ${crossBookReturnEntry.bookTitle}, page ${crossBookReturnEntry.pageNumber}`,
							className: "inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[38px] max-w-[280px] px-3 rounded-xl bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white text-xs font-semibold text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black shadow-md hover:opacity-95 whitespace-nowrap",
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
						}), jumpHistory.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": "pdf-jump-back-btn",
							onClick: (e) => {
								e.stopPropagation();
								handleJumpBack();
							},
							"aria-label": `Return to page ${jumpHistory[jumpHistory.length - 1].pageNumber}`,
							className: "inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3 rounded-xl bg-white/95 dark:bg-[#14191F]/95 eink:bg-white eink-dark:bg-black text-xs font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white border border-[#1E4D45]/30 dark:border-[#4DA897]/40 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white shadow-md backdrop-blur-md hover:bg-[#1E4D45]/8 dark:hover:bg-[#1F2A33] eink:hover:bg-neutral-100 whitespace-nowrap",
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
						})]
					}),
					statusNotice && !showOverflowMenu && !selectionDraft && !activeAnnotNoteId && !reflowSelectionActive && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						role: "status",
						className: `fixed left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-24px)] transition-[transform,opacity] duration-200 ease-out ${wordPacer.enabled ? pacerHasScannedNoWords ? effectiveChromeVisible ? "bottom-[calc(184px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]" : "bottom-[calc(130px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]" : effectiveChromeVisible ? "bottom-[calc(136px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]" : "bottom-[calc(82px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]" : bionicHasScannedNoWords ? effectiveChromeVisible ? "bottom-[calc(118px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]" : "bottom-[calc(64px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]" : effectiveChromeVisible ? "bottom-[calc(68px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]" : "bottom-[calc(16px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]"}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "inline-flex items-center gap-2.5 px-4 py-2 rounded-xl text-center text-xs font-medium bg-[#1E4D45]/95 dark:bg-[#1F3A36]/95 eink:bg-black eink-dark:bg-white text-white dark:text-[#D5F0EA] eink:text-white eink-dark:text-black eink:border eink:border-black eink-dark:border eink-dark:border-white shadow-lg backdrop-blur-md vade-popover-in",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: statusNotice.text }),
								statusNotice.canUndo && annotHistory.undo.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"data-testid": "notice-undo-btn",
									onClick: (e) => {
										e.stopPropagation();
										handleUndoAnnotation();
									},
									className: "min-h-[36px] px-2.5 py-1 rounded-lg bg-white/18 hover:bg-white/28 eink:bg-white eink:text-black eink-dark:bg-black eink-dark:text-white font-semibold text-[11px] shrink-0 transition-colors",
									children: "Undo"
								}),
								statusNotice.actionLabel && statusNotice.onAction && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"data-testid": "notice-action-btn",
									onClick: (e) => {
										e.stopPropagation();
										statusNotice.onAction?.();
									},
									className: "min-h-[36px] px-2.5 py-1 rounded-lg bg-white/18 hover:bg-white/28 eink:bg-white eink:text-black eink-dark:bg-black eink-dark:text-white font-semibold text-[11px] shrink-0 transition-colors whitespace-nowrap",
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
									pacerActivePage,
									pacerCursorStore,
									chromeVisible: effectiveChromeVisible,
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
									onCompareAcrossBooks: openCrossLookup,
									onListenSelection: handleListenSelection,
									isSpeakingSelection,
									onCopyPassage: handleCopyPassageNotice
								})
							}) : !loadError && scrollMode === "vertical" && pdfDoc ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								style: effectiveChromeVisible && measuredTopBarHeight !== null ? { paddingTop: `${measuredTopBarHeight}px` } : void 0,
								className: `flex-1 flex flex-col min-h-0 ${effectiveChromeVisible ? "pb-[calc(56px+max(0.25rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]" : "pb-[max(0px,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px))]"} ${!effectiveChromeVisible ? "pt-[max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px))]" : measuredTopBarHeight !== null ? "" : showDocSearch && tool !== "read" ? hasVolumeTabStrip ? "pt-[calc(188px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]" : "pt-[calc(148px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]" : showDocSearch ? hasVolumeTabStrip ? "pt-[calc(142px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]" : "pt-[calc(108px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]" : hasVolumeTabStrip ? tool !== "read" ? "pt-[calc(132px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]" : "pt-[calc(92px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]" : tool !== "read" ? "pt-[calc(96px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]" : "pt-[calc(54px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]"}`,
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
									onSelectionDraggingChange: handleSelectionDraggingChange
								})
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								ref: scrollContainerRef,
								onScroll: handleScrollViewport,
								onClick: handleViewportTap,
								style: effectiveChromeVisible && measuredTopBarHeight !== null ? { paddingTop: `${measuredTopBarHeight + 4}px` } : void 0,
								className: `h-full w-full overflow-auto px-1.5 sm:px-3 ${effectiveChromeVisible ? "pb-[calc(64px+max(0.25rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]" : "pb-[max(0px,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px))]"} ${!effectiveChromeVisible ? "pt-[max(2px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px))]" : measuredTopBarHeight !== null ? "" : showDocSearch && tool !== "read" ? hasVolumeTabStrip ? "pt-[calc(192px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]" : "pt-[calc(152px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]" : showDocSearch ? hasVolumeTabStrip ? "pt-[calc(146px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]" : "pt-[calc(112px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]" : hasVolumeTabStrip ? tool !== "read" ? "pt-[calc(136px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]" : "pt-[calc(94px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]" : tool !== "read" ? "pt-[calc(100px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]" : "pt-[calc(60px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]"}`,
								children: loadError ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									"data-testid": "reader-missing-pdf-card",
									className: "mx-auto my-12 max-w-md rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#232B35] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white p-6 text-center space-y-3",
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
												className: "inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilePlus2, {
													className: "w-4 h-4",
													"aria-hidden": "true"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Relink Local PDF" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: handleExitReader,
												className: "min-h-[42px] px-4 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-black eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white text-xs font-semibold",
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
													className: "pointer-events-none absolute left-0 right-0 z-10 border-t border-dashed border-[#1E4D45]/40 dark:border-[#66BFAF]/45 eink:border-black eink-dark:border-white",
													style: { top: `${headingMarkerFrac * displayPageViewport.height}px` },
													children: [
														isTargetedPassage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															"aria-hidden": "true",
															className: "w-full h-20 bg-[#1E4D45]/[0.05] dark:bg-[#4DA897]/[0.08] eink:bg-transparent eink-dark:bg-transparent"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															"aria-hidden": "true",
															className: "absolute left-0 top-0.5 w-[3px] h-6 rounded-r-full bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
															type: "button",
															onClick: () => setMarkerDismissed(true),
															"aria-label": `Dismiss ${cueLabel} indicator`,
															className: "pointer-events-auto absolute right-1.5 bottom-full mb-1 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/95 dark:bg-[#0E1318]/95 eink:bg-white eink-dark:bg-black border border-[#1E4D45]/30 dark:border-[#4DA897]/40 eink:border-black eink-dark:border-white text-[10px] font-medium tracking-wide text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white shadow-xs whitespace-nowrap",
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
													className: `absolute border-2 ${tool === "snip" ? isEinkDark ? "border-white bg-white/15" : isEinkLight ? "border-black bg-black/10" : "border-[#1E4D45] bg-[#1E4D45]/12" : tool === "underline" ? isEinkDark ? "border-b-2 border-t-0 border-x-0 border-white bg-transparent" : isEinkLight ? "border-b-2 border-t-0 border-x-0 border-black bg-transparent" : "border-b-2 border-t-0 border-x-0 border-[#0F766E] bg-transparent" : isEinkDark ? "border-white bg-white/20" : isEinkLight ? "border-black bg-black/15" : "border-amber-600 bg-amber-400/20"}`,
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
								className: `pointer-events-none fixed left-1/2 -translate-x-1/2 ${effectiveChromeVisible && measuredTopBarHeight !== null ? "" : "top-[calc(16px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]"} z-40 px-3 py-1 rounded-full bg-[#14191F]/90 eink:bg-white eink:text-black eink:border eink:border-black eink-dark:bg-black eink-dark:text-white eink-dark:border eink-dark:border-white text-white font-mono-num text-xs font-medium shadow-md transition-opacity duration-100`
							}),
							swipeHint && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								"aria-live": "polite",
								"data-testid": "swipe-page-hint",
								className: `pointer-events-none fixed top-1/2 -translate-y-1/2 z-40 inline-flex items-center gap-1 px-3 py-2 rounded-2xl bg-[#14191F]/92 text-white border border-[#4DA897]/45 eink:bg-white eink:text-black eink:border-black eink-dark:bg-black eink-dark:text-white eink-dark:border-white text-xs font-mono-num font-medium shadow-xl backdrop-blur-md ${swipeHint.direction === "prev" ? "left-3" : "right-3"}`,
								children: [
									swipeHint.direction === "prev" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "w-4 h-4 text-[#7CD0BF] eink:text-black eink-dark:text-white" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["p. ", swipeHint.targetPage] }),
									swipeHint.direction === "next" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-4 h-4 text-[#7CD0BF] eink:text-black eink-dark:text-white" })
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
						onSendToStudyNote: onSendToStudyNote ? () => {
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
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderAnnotationInspector, {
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
							onSendToStudyNote: onSendToStudyNote ? (ann, resolvedText) => {
								const targetTopic = findTopicForPage(book.topics, ann.pageNumber, activeTopicId) ?? currentTopic ?? void 0;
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
									existingNoteText: ann.noteText
								});
							} : void 0
						});
					})(),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderBookmarksDrawer, {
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
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderCrossLookupDrawer, {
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
						onJumpToLocation: (targetBookId, targetPage, targetTopicId) => {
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
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderToolsSheet, {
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
								if (scrollMode === "vertical" && (nextTool === "pen" || nextTool === "snip")) setScrollMode("horizontal");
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
						onOpenCompleteSheet: () => {
							setShowOverflowMenu(false);
							setCompleteError("");
							setShowCompleteSheet(true);
						},
						onOpenGlobalSearch: () => {
							setShowOverflowMenu(false);
							onOpenGlobalSearch();
						}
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
						onToggleBookmarks: () => {
							setShowOverflowMenu(false);
							setShowBookmarksDrawer((open) => !open);
						},
						onToggleToolsSheet: () => {
							keepChromeAwake();
							setShowOverflowMenu((open) => !open);
						}
					}),
					!loadError && pdfDoc && bionicHasScannedNoWords && !showOverflowMenu && !selectionDraft && !activeAnnotNoteId && !reflowSelectionActive && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						role: "status",
						"data-testid": "bionic-no-text-banner",
						onClick: (e) => e.stopPropagation(),
						className: `fixed left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-24px)] ${effectiveChromeVisible ? "bottom-[calc(64px+max(0.45rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]" : "bottom-[max(0.65rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px))]"}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `inline-flex flex-wrap items-center justify-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium ${isEinkDark ? "bg-black text-white border-[1.5px] border-white" : isEinkLight ? "bg-white text-black border-[1.5px] border-black" : nightPaper ? "bg-[#14191F]/95 text-slate-100 border border-[#2B3540] shadow-xl backdrop-blur-md" : "bg-white/95 text-slate-900 border border-slate-200 shadow-xl backdrop-blur-md"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "min-w-0 truncate",
								children: ["No selectable text on page ", pageNumber]
							}), pageNumber < totalPages && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									handleSkipToNextReadablePage();
								},
								className: `min-h-[40px] sm:min-h-[36px] px-3 rounded-lg inline-flex items-center gap-1 text-[11px] font-semibold whitespace-nowrap ${isEinkDark ? "bg-white text-black border border-white" : isEinkLight ? "bg-black text-white border border-black" : nightPaper ? "bg-[#4DA897] text-[#0B0E11] hover:bg-[#5DBBA9]" : "bg-[#1E4D45] text-white hover:bg-[#173D37]"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkipForward, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Skip to Text" })]
							})]
						})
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderCardComposerModal, {
				open: showCardModal,
				bookTitle: book.title,
				currentTopicTitle: currentTopic?.title,
				pageNumber,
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
				unsavedAnnotCount: unsavedVadeAnnots.length,
				saveBusy,
				onClose: () => setShowSaveSheet(false),
				onEmbedAndExportPdf: () => void handleEmbedAndExportPdf(),
				onExportXfdf: () => void handleExportXfdf()
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderSpeechRuleModal, {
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
		]
	});
};
export { PdfReaderView };
