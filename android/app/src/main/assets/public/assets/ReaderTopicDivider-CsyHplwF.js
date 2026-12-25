import { r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { i as require_react, t as require_jsx_runtime } from "./react-vendor-EPqYEHRJ.js";
import { c as findTopicForPage } from "./topicEngine-DOO-oYna.js";
import { a as normalizeArabicPresentationForms, o as orderRowSpansForReading, r as isRtlDominant } from "./bidiText-CWnxhQDj.js";
import { n as evaluateEinkTapZone } from "./displayTheme-DLCqsuDr.js";
import { E as classifyPageMarginChromeLines } from "./reflowWorkerClient-ZePPRkBs.js";
import { n as clampPdfZoom } from "./pdfZoom-DqzX4K-s.js";
import { i as normalizeHighlightRects } from "./annotationGeometry-awbS-uSb.js";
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
	const { scrollTop, focalX, focalY, paddingTop, paddingLeft, viewportClientWidth, oldSlotHeight, newSlotHeight, oldTileWidth, newTileWidth, tileLeftInViewport, totalPages, breakPages, topicByStartPage, dividerHeight = 44, viewportClientHeight = 0, paddingBottom = 0 } = params;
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
	const maxScrollTop = viewportClientHeight > 0 ? Math.max(0, totalTrackHeight + paddingTop + paddingBottom - viewportClientHeight) : Math.max(0, totalTrackHeight + paddingTop);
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
var SMART_ZOOM_TARGET = 1.75;
var MIN_DISTANCE_PX = 56;
var QUICK_FLICK_DISTANCE_PX = 40;
var QUICK_FLICK_VELOCITY = .35;
var MAX_SWIPE_DURATION_MS = 700;
var HORIZONTAL_DOMINANCE_RATIO = 1.45;
var EDGE_TOLERANCE_PX = 6;
var CENTER_ZONE_MIN_X = .22;
var CENTER_ZONE_MAX_X = .78;
var CENTER_ZONE_MIN_Y = .14;
var CENTER_ZONE_MAX_Y = .86;
/**
* Determines whether a single-finger horizontal drag should flip to the next or previous PDF page.
* Strictly disabled in vertical scrolling and reflow modes so left/right drags only pan/scroll,
* and protects zoomed-in horizontal panning in horizontal mode until hitting the page edge.
*/
function evaluatePageSwipe(input) {
	const { deltaX, deltaY, durationMs, zoom, scrollLeft, scrollWidth, clientWidth, mode = "horizontal" } = input;
	if (mode === "vertical" || mode === "reflow") return null;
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
/**
* Evaluates a single tap inside the reader viewport:
* - On E-Ink devices with edge tap zones enabled: delegates to left/right/center E-Ink zones.
* - On standard phones, tablets, and desktops: ONLY the center zone toggles chrome bars,
*   keeping peripheral grips free from accidental bar toggles or page flips.
*/
function evaluateReaderTapZone(params) {
	const { xFraction, yFraction, isEinkTapZonesEnabled, mode = "horizontal" } = params;
	if (!Number.isFinite(xFraction) || !Number.isFinite(yFraction)) return "ignore";
	if (isEinkTapZonesEnabled && mode === "horizontal") return evaluateEinkTapZone(xFraction, true);
	if (xFraction >= CENTER_ZONE_MIN_X && xFraction <= CENTER_ZONE_MAX_X && yFraction >= CENTER_ZONE_MIN_Y && yFraction <= CENTER_ZONE_MAX_Y) return "center";
	return "ignore";
}
/**
* Toggles between Fit Width (1.0x) and smart reading zoom (1.75x) on double-tap.
*/
function computeSmartDoubleTapZoom(currentZoom, targetZoom = SMART_ZOOM_TARGET) {
	if (clampPdfZoom(currentZoom) > 1.05) return 1;
	return clampPdfZoom(targetZoom);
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
		const rawStr = normalizeArabicPresentationForms(item.str);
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
	for (const line of lines) line.words = orderRowSpansForReading(line.words.map((w) => ({
		word: w,
		str: w.text,
		x: w.x1,
		width: Math.max(0, w.x2 - w.x1),
		height: Math.max(0, w.y2 - w.y1)
	}))).spans.map((entry) => entry.word);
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
			if (isRtlDominant(bandWords.map((w) => w.text).join(" "))) {
				orderedLines.push(...groupWordsIntoLines(rightWords, 2));
				orderedLines.push(...groupWordsIntoLines(leftWords, 1));
			} else {
				orderedLines.push(...groupWordsIntoLines(leftWords, 1));
				orderedLines.push(...groupWordsIntoLines(rightWords, 2));
			}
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
// src/components/reader/ReaderTopicDivider.tsx
var import_jsx_runtime = require_jsx_runtime();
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
export { computeSelectionPreviewGeometry as a, computeSmartDoubleTapZoom as c, buildTopicBreakIndex as d, computeVerticalZoomScrollTargetWithBreaks as f, getVerticalPageTopOffset as h, computeGrabOffsetY as i, evaluatePageSwipe as l, getVerticalPageAtContentY as m, buildPageWordSpatialIndex as n, hitTestWordAtPdfPoint as o, countTopicBreaksAtOrBefore as p, computeCustomSelectionDraft as r, hitTestWordFast as s, ReaderTopicDivider as t, evaluateReaderTapZone as u };
