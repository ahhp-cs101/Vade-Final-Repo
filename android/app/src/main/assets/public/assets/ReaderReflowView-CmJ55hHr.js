const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/UnifiedMarkdownEditor-D3gHnwqK.js","assets/UnifiedMarkdownEditor-C3U5RYHO.js","assets/rolldown-runtime-CdJHXlWv.js","assets/react-vendor-EPqYEHRJ.js","assets/ui-vendor-CY2dek4P.js","assets/studyNoteWorkflow-CyFS3um6.js","assets/markdownEngine-V6dI1S59.js","assets/noteMedia-B0nIVLRh.js","assets/NoteStyledCanvas-C34Lf35q.js","assets/vadeStorage-C9VBYOf4.js","assets/searchIndexEngine-BJJ5efmV.js","assets/bidiText-DZ1S6IsH.js","assets/studyNotesVault-hZbDwfho.js","assets/clinicalNotebook-ZF-Smmrl.js","assets/topicEngine-DOO-oYna.js","assets/scrollLock-DQ9Cnjho.js","assets/displayTheme-DLCqsuDr.js","assets/nativeSafBridge-Cyzr51NX.js","assets/dist-BsfMueFZ.js","assets/pdfReaderEngine-5yp7YiBk.js","assets/pdfjs-vendor-CyAl2OoX.js","assets/reflowWorkerClient-bU-2651M.js","assets/bionicReading-x2NHrMGH.js","assets/preload-helper-DCCMlpyX.js","assets/bookMetadata-CndXFhVS.js","assets/pdfCoordinateTransform-Bvs0MCFC.js","assets/pdfZoom-DqzX4K-s.js","assets/noteMediaCache-C4m67Ox5.js","assets/noteAppearance-B46F5IEj.js","assets/backNavigation-Dy65qZnq.js","assets/focusManagement-CwK6rY44.js","assets/glidingHighlightOverlay-VURcYQ89.js","assets/markdownTableBuilder-EvEvHkxe.js","assets/keyboardViewport-CfAlrmqE.js","assets/TableBuilderPopover-C8mFmck7.js","assets/CalloutPickerPopover-DCxnazJU.js","assets/NoteAppearancePopover-DqMCCPyb.js"])))=>i.map(i=>d[i]);
import { r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { i as require_react, t as require_jsx_runtime } from "./react-vendor-EPqYEHRJ.js";
import { At as GripHorizontal, B as Plus, Ht as Eye, I as RotateCcw, K as PenTool, S as Square, Z as NotebookPen, Zt as Copy, _t as Library, bn as BookOpen, c as Undo2, et as Minus, f as Trash2, fn as ChevronLeft, l as Underline, m as TextAlignJustify, mn as Check, n as ZoomIn, o as Volume2, r as X, st as LoaderCircle, u as Type, x as StickyNote, yt as Layers } from "./ui-vendor-CY2dek4P.js";
import { d as buildTopicBreakIndex, i as computeGrabOffsetY, t as ReaderTopicDivider, u as evaluateReaderTapZone } from "./ReaderTopicDivider-CySxghSc.js";
import { c as findTopicForPage } from "./topicEngine-DOO-oYna.js";
import { a as getEinkHighlightStyle, l as isStrictEinkActiveInDom } from "./displayTheme-DLCqsuDr.js";
import { C as matchSelectedTextToPdfRects, S as extractTextForPositionedRects, b as canStitchCrossPageParagraphs, w as segmentRunsWithAnnotations, x as extractReflowPageWordTokens } from "./reflowWorkerClient-bU-2651M.js";
import { c as extractPdfPageReflowContent, h as renderPdfPageRegionDataUrl, l as extractPdfPageReflowTextContent } from "./pdfReaderEngine-5yp7YiBk.js";
import { s as isNativeAndroid } from "./nativeSafBridge-Cyzr51NX.js";
import { t as copyTextWithFallback } from "./clipboard-ZbRLLtnZ.js";
import { t as HIGHLIGHT_STYLES } from "./highlightPalette-CRCLIDvY.js";
import { t as useBackHandler } from "./backNavigation-Dy65qZnq.js";
import { t as useDialogFocus } from "./focusManagement-CwK6rY44.js";
import { n as useScrollLock } from "./scrollLock-DQ9Cnjho.js";
import { _ as resolveReadableWordRange, i as computeBionicSplit, v as resolveSentenceWordRange, x as splitTextIntoWordTokens } from "./bionicReading-x2NHrMGH.js";
import { t as createGlidingHighlightController } from "./glidingHighlightOverlay-VURcYQ89.js";
import { n as useKeyboardViewport } from "./keyboardViewport-CfAlrmqE.js";
import { n as useFloatingWindowDrag } from "./floatingWindowDrag-K_IqUHqK.js";
import { t as __vitePreload } from "./preload-helper-DCCMlpyX.js";
// src/lib/pdfReflowTableStitch.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
function normalizeCellTextForSignature(raw) {
	return raw.toLowerCase().replace(/\b(?:continued|cont\.?|cont'd)\b/gi, "").replace(/[^a-z0-9]+/g, " ").trim();
}
function rowSignature(cells) {
	return cells.map((c) => normalizeCellTextForSignature(c.text)).join("|");
}
function baseCaptionStem(caption) {
	if (!caption) return "";
	return caption.toLowerCase().replace(/\(\s*cont(?:inued|\.|'d)?\s*\)/gi, "").replace(/[-–—:]\s*cont(?:inued|\.|'d)?\s*$/gi, "").replace(/\s+/g, " ").trim();
}
/**
* Checks whether a table at the end of page N and a table at the start of page N+1
* represent one logical clinical table split across a page boundary.
*/
function canStitchCrossPageTables(prevBlocks, nextBlocks, hasOpeningTopic = false) {
	if (hasOpeningTopic || !prevBlocks || !nextBlocks) return null;
	if (prevBlocks.length === 0 || nextBlocks.length === 0) return null;
	const tailBlock = prevBlocks[prevBlocks.length - 1];
	const headBlock = nextBlocks[0];
	if (tailBlock.kind !== "table" || headBlock.kind !== "table") return null;
	const tailTable = tailBlock.tableData;
	const headTable = headBlock.tableData;
	if (!tailTable || !headTable) return null;
	if (tailTable.columnCount < 2 || tailTable.columnCount !== headTable.columnCount) return null;
	const tailHdrSig = rowSignature(tailTable.headers);
	const headHdrSig = rowSignature(headTable.headers);
	const firstHeadBodySig = headTable.rows.length > 0 ? rowSignature(headTable.rows[0]) : "";
	const tailCapStem = baseCaptionStem(tailTable.caption);
	const headCapStem = baseCaptionStem(headTable.caption);
	const headLooksContinued = /\bcont(?:inued|\.|'d)\b/i.test(headTable.caption ?? "");
	const captionsMatch = Boolean(tailCapStem && headCapStem && (tailCapStem === headCapStem || headLooksContinued && (headCapStem.startsWith(tailCapStem) || tailCapStem.startsWith(headCapStem))));
	const repeatedHeaderMatch = Boolean(tailTable.hasHeaderRow && tailHdrSig.replace(/\|/g, "").length > 0 && (headTable.hasHeaderRow && headHdrSig === tailHdrSig || firstHeadBodySig === tailHdrSig));
	const headerlessContinuation = Boolean(!headTable.hasHeaderRow && (!headTable.caption || headLooksContinued || captionsMatch) && headTable.rows.length > 0);
	if (!captionsMatch && !repeatedHeaderMatch && !headerlessContinuation) return null;
	let droppedRepeatedHeader = false;
	let continuationRows = [];
	if (headTable.hasHeaderRow && headHdrSig === tailHdrSig) {
		droppedRepeatedHeader = true;
		continuationRows = headTable.rows;
	} else if (firstHeadBodySig === tailHdrSig && tailTable.hasHeaderRow) {
		droppedRepeatedHeader = true;
		continuationRows = headTable.rows.slice(1);
	} else if (!headTable.hasHeaderRow) continuationRows = headTable.rows;
	else continuationRows = [headTable.headers, ...headTable.rows];
	if (continuationRows.length === 0) return null;
	return {
		tailTableBlock: tailBlock,
		headTableBlock: headBlock,
		mergedTableData: {
			caption: tailTable.caption ?? headTable.caption,
			headers: tailTable.headers,
			headerRows: tailTable.headerRows,
			rows: [...tailTable.rows, ...continuationRows],
			hasHeaderRow: tailTable.hasHeaderRow,
			columnCount: tailTable.columnCount
		},
		continuedRowsCount: continuationRows.length,
		droppedRepeatedHeader
	};
}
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
function getBoundaryCharOffsetInTextNode(textNode, container, offset, isStart) {
	if (container === textNode) return Math.max(0, Math.min(textNode.data.length, offset));
	if (container.compareDocumentPosition(textNode) & Node.DOCUMENT_POSITION_CONTAINS) return isStart ? 0 : textNode.data.length;
	return isStart ? 0 : textNode.data.length;
}
/**
* Splits an active DOM Range inside Reflow Mode into ordered per-page text slices,
* skipping page folio chips / buttons / figures while preserving seamless stitched paragraphs.
*/
function extractReflowPageSlicesFromRange(range, rootContainer, fallbackPage) {
	if (range.collapsed || typeof document === "undefined") return {
		slices: [],
		combinedText: ""
	};
	const doc = rootContainer.ownerDocument || document;
	const SHOW_TEXT = 4;
	const FILTER_ACCEPT = 1;
	const FILTER_REJECT = 2;
	const walker = doc.createTreeWalker(rootContainer, SHOW_TEXT, { acceptNode(node) {
		const parent = node.parentElement;
		if (!parent) return FILTER_REJECT;
		if (parent.closest("button, a, input, textarea, figure, [data-reflow-table-chrome], [data-reflow-folio], [data-reflow-selection-handle]")) return FILTER_REJECT;
		try {
			return range.intersectsNode(node) ? FILTER_ACCEPT : FILTER_REJECT;
		} catch {
			return FILTER_REJECT;
		}
	} });
	const slices = [];
	let node = walker.nextNode();
	while (node) {
		const textNode = node;
		const raw = textNode.data;
		if (raw) {
			let sOff = 0;
			let eOff = raw.length;
			if (textNode === range.startContainer) sOff = getBoundaryCharOffsetInTextNode(textNode, range.startContainer, range.startOffset, true);
			else if (range.startContainer.nodeType !== Node.TEXT_NODE) try {
				const cmpRange = doc.createRange();
				cmpRange.setStart(textNode, raw.length);
				cmpRange.collapse(true);
				if (cmpRange.compareBoundaryPoints(Range.START_TO_START, range) < 0) {
					node = walker.nextNode();
					continue;
				}
			} catch {}
			if (textNode === range.endContainer) eOff = getBoundaryCharOffsetInTextNode(textNode, range.endContainer, range.endOffset, false);
			else if (range.endContainer.nodeType !== Node.TEXT_NODE) try {
				const cmpRange = doc.createRange();
				cmpRange.setStart(textNode, 0);
				cmpRange.collapse(true);
				if (cmpRange.compareBoundaryPoints(Range.START_TO_END, range) > 0) {
					node = walker.nextNode();
					continue;
				}
			} catch {}
			const piece = raw.slice(Math.max(0, sOff), Math.max(0, eOff));
			if (piece) {
				const parentEl = textNode.parentElement;
				let detectedPage = fallbackPage;
				let contextText;
				let joinNoSpace = false;
				let walk = parentEl;
				while (walk && walk !== rootContainer) {
					if (walk instanceof HTMLElement) {
						if (!contextText && walk.dataset.reflowBlockText) contextText = walk.dataset.reflowBlockText;
						if (walk.dataset.reflowJoinHyphenated === "true") joinNoSpace = true;
						if (walk.dataset.reflowPage) {
							const p = Number(walk.dataset.reflowPage);
							if (Number.isFinite(p)) detectedPage = p;
							break;
						}
					}
					walk = walk.parentNode;
				}
				const lastSlice = slices[slices.length - 1];
				if (lastSlice && lastSlice.pageNumber === detectedPage) {
					lastSlice.text += piece;
					if (!lastSlice.contextText && contextText) lastSlice.contextText = contextText;
				} else slices.push({
					pageNumber: detectedPage,
					text: piece,
					contextText,
					joinNoSpaceFromPrev: joinNoSpace && slices.length > 0
				});
			}
		}
		node = walker.nextNode();
	}
	const cleanedSlices = [];
	for (const s of slices) {
		const norm = normalizeReflowSelectedText(s.text, 2e3);
		if (!norm) continue;
		const prev = cleanedSlices[cleanedSlices.length - 1];
		if (prev && prev.pageNumber === s.pageNumber) prev.text = normalizeReflowSelectedText(`${prev.text} ${norm}`, 2e3);
		else cleanedSlices.push({
			pageNumber: s.pageNumber,
			text: norm,
			contextText: s.contextText,
			joinNoSpaceFromPrev: s.joinNoSpaceFromPrev
		});
	}
	let combinedText = "";
	for (const s of cleanedSlices) if (!combinedText) combinedText = s.text;
	else if (s.joinNoSpaceFromPrev) combinedText += s.text;
	else combinedText += ` ${s.text}`;
	return {
		slices: cleanedSlices,
		combinedText: normalizeReflowSelectedText(combinedText, 1200)
	};
}
// src/lib/lightboxInk.ts
var INK_COLORS = [
	{
		id: "crimson",
		label: "Crimson ink",
		hex: "#D9383A"
	},
	{
		id: "amber",
		label: "Amber ink",
		hex: "#D98A16"
	},
	{
		id: "teal",
		label: "Teal ink",
		hex: "#0F766E"
	}
];
function clampUnit(n) {
	if (!Number.isFinite(n)) return 0;
	return Math.max(0, Math.min(1, n));
}
function normalizeInkPressure(rawPressure, pointerType) {
	if (typeof rawPressure === "number" && Number.isFinite(rawPressure) && rawPressure > 0) return Math.max(.2, Math.min(1, rawPressure));
	return pointerType === "pen" ? .55 : .65;
}
/**
* Draws a set of normalized ink strokes onto a 2D canvas context using smooth quadratic curves.
*/
function renderInkStrokesToContext(ctx, strokes, width, height, scaleFactor = 1) {
	if (!strokes.length || width <= 0 || height <= 0) return;
	ctx.save();
	ctx.lineCap = "round";
	ctx.lineJoin = "round";
	for (const stroke of strokes) {
		const pts = stroke.points;
		if (pts.length === 0) continue;
		ctx.strokeStyle = stroke.color;
		ctx.fillStyle = stroke.color;
		if (pts.length === 1) {
			const p = pts[0];
			const radius = Math.max(1.2, stroke.widthPx * scaleFactor * (.65 + p.pressure * .6) / 2);
			ctx.beginPath();
			ctx.arc(p.x * width, p.y * height, radius, 0, Math.PI * 2);
			ctx.fill();
			continue;
		}
		for (let i = 1; i < pts.length; i++) {
			const prev = pts[i - 1];
			const curr = pts[i];
			const avgPressure = (prev.pressure + curr.pressure) / 2;
			ctx.lineWidth = Math.max(1.2, stroke.widthPx * scaleFactor * (.55 + avgPressure * .85));
			ctx.beginPath();
			ctx.moveTo(prev.x * width, prev.y * height);
			ctx.lineTo(curr.x * width, curr.y * height);
			ctx.stroke();
		}
	}
	ctx.restore();
}
/**
* Composites the base image element and any freehand stylus ink strokes into a single PNG data URL
* so exports to Study Notes or Occlusion cards preserve the user's markup.
*/
function compositeImageWithInk(img, strokes, fallbackDataUrl) {
	if (strokes.length === 0 || typeof document === "undefined") return fallbackDataUrl;
	const w = img.naturalWidth || img.width;
	const h = img.naturalHeight || img.height;
	if (!w || !h) return fallbackDataUrl;
	try {
		const canvas = document.createElement("canvas");
		canvas.width = w;
		canvas.height = h;
		const ctx = canvas.getContext("2d");
		if (!ctx) return fallbackDataUrl;
		ctx.drawImage(img, 0, 0, w, h);
		renderInkStrokesToContext(ctx, strokes, w, h, Math.max(1, w / Math.max(320, img.getBoundingClientRect().width || 320)));
		return canvas.toDataURL("image/png");
	} catch {
		return fallbackDataUrl;
	}
}
// src/components/reader/ReaderMediaLightbox.tsx
var import_jsx_runtime = require_jsx_runtime();
var MIN_ZOOM = 1;
var MAX_ZOOM = 4;
var ZOOM_STEPS = [
	1,
	1.5,
	2,
	2.5,
	3,
	4
];
var ReaderMediaLightbox = ({ media, pdfDoc, paperMode, cachedFullPageUrl, onCacheFullPageUrl, onClose, onOpenInPageView, onSendCropToStudyNote, onCreateOcclusionFromCrop }) => {
	const dialogRef = (0, import_react.useRef)(null);
	const viewportRef = (0, import_react.useRef)(null);
	const imgRef = (0, import_react.useRef)(null);
	const dragStartRef = (0, import_react.useRef)(null);
	const pinchStartRef = (0, import_react.useRef)(null);
	const lastTapAtRef = (0, import_react.useRef)(0);
	const zoomRef = (0, import_react.useRef)(1);
	const baseWidthRef = (0, import_react.useRef)(null);
	const pendingScrollRef = (0, import_react.useRef)(null);
	const [hiResUrl, setHiResUrl] = (0, import_react.useState)(() => media.mode === "full-page" && cachedFullPageUrl ? cachedFullPageUrl : null);
	const [loadingHiRes, setLoadingHiRes] = (0, import_react.useState)(!(media.mode === "full-page" && cachedFullPageUrl));
	const [renderError, setRenderError] = (0, import_react.useState)(null);
	const [retryNonce, setRetryNonce] = (0, import_react.useState)(0);
	const [zoom, setZoom] = (0, import_react.useState)(1);
	const [baseSize, setBaseSize] = (0, import_react.useState)(null);
	const [showOriginalColors, setShowOriginalColors] = (0, import_react.useState)(false);
	const [isDragging, setIsDragging] = (0, import_react.useState)(false);
	const [imgFailed, setImgFailed] = (0, import_react.useState)(false);
	const [drawMode, setDrawMode] = (0, import_react.useState)(false);
	const [inkColor, setInkColor] = (0, import_react.useState)(INK_COLORS[0].hex);
	const [inkStrokes, setInkStrokes] = (0, import_react.useState)([]);
	const inkCanvasRef = (0, import_react.useRef)(null);
	const activeStrokeRef = (0, import_react.useRef)(null);
	const inkStrokesRef = (0, import_react.useRef)([]);
	inkStrokesRef.current = inkStrokes;
	const paintInkCanvas = (0, import_react.useCallback)((strokesToDraw) => {
		const canvas = inkCanvasRef.current;
		const img = imgRef.current;
		if (!canvas || !img) return;
		const rect = img.getBoundingClientRect();
		const cssW = Math.max(1, Math.round(rect.width));
		const cssH = Math.max(1, Math.round(rect.height));
		const dpr = Math.min(2, typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1);
		if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
			canvas.width = Math.round(cssW * dpr);
			canvas.height = Math.round(cssH * dpr);
		}
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		ctx.clearRect(0, 0, cssW, cssH);
		renderInkStrokesToContext(ctx, strokesToDraw, cssW, cssH, 1);
	}, []);
	(0, import_react.useEffect)(() => {
		paintInkCanvas(inkStrokes);
	}, [
		inkStrokes,
		zoom,
		baseSize,
		paintInkCanvas
	]);
	(0, import_react.useEffect)(() => {
		setInkStrokes([]);
		activeStrokeRef.current = null;
		setDrawMode(false);
	}, [
		media.pageNumber,
		media.title,
		media.mode
	]);
	const handleInkPointerDown = (e) => {
		if (!drawMode) return;
		e.stopPropagation();
		const canvas = inkCanvasRef.current;
		if (!canvas) return;
		canvas.setPointerCapture(e.pointerId);
		const rect = canvas.getBoundingClientRect();
		if (rect.width <= 0 || rect.height <= 0) return;
		const stroke = {
			id: `ink_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
			color: inkColor,
			widthPx: e.pointerType === "pen" ? 2.4 : 3,
			points: [{
				x: clampUnit((e.clientX - rect.left) / rect.width),
				y: clampUnit((e.clientY - rect.top) / rect.height),
				pressure: normalizeInkPressure(e.pressure, e.pointerType)
			}]
		};
		activeStrokeRef.current = stroke;
		paintInkCanvas([...inkStrokesRef.current, stroke]);
	};
	const handleInkPointerMove = (e) => {
		const active = activeStrokeRef.current;
		if (!drawMode || !active) return;
		e.stopPropagation();
		const canvas = inkCanvasRef.current;
		if (!canvas) return;
		const rect = canvas.getBoundingClientRect();
		if (rect.width <= 0 || rect.height <= 0) return;
		active.points.push({
			x: clampUnit((e.clientX - rect.left) / rect.width),
			y: clampUnit((e.clientY - rect.top) / rect.height),
			pressure: normalizeInkPressure(e.pressure, e.pointerType)
		});
		paintInkCanvas([...inkStrokesRef.current, active]);
	};
	const finishInkStroke = (e) => {
		const active = activeStrokeRef.current;
		if (!active) return;
		e.stopPropagation();
		activeStrokeRef.current = null;
		try {
			e.currentTarget.releasePointerCapture(e.pointerId);
		} catch {}
		setInkStrokes((prev) => [...prev, active]);
	};
	const exportImageWithInk = (fallbackUrl) => {
		if (inkStrokes.length === 0 || !imgRef.current) return fallbackUrl;
		return compositeImageWithInk(imgRef.current, inkStrokes, fallbackUrl);
	};
	zoomRef.current = zoom;
	baseWidthRef.current = baseSize?.width ?? null;
	const isEinkLight = paperMode === "eink";
	const isEinkDark = paperMode === "eink-dark";
	const isEink = isEinkLight || isEinkDark;
	const isNight = paperMode === "night";
	const hasPaperFilter = isNight || isEink;
	const clampZoom = (0, import_react.useCallback)((next) => {
		return Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Math.round(next * 100) / 100));
	}, []);
	/**
	* Computes the exact fitted 100% display size of the image inside the viewport
	* so zooming scales linearly (100% -> 150% -> 200% -> 300% -> 400%) on both
	* narrow mobile screens and wide desktop monitors without flexbox shrink bugs.
	*/
	const measureFittedBaseSize = (0, import_react.useCallback)(() => {
		const vp = viewportRef.current;
		const img = imgRef.current;
		if (!vp || !img || !img.naturalWidth || !img.naturalHeight) return null;
		const styles = window.getComputedStyle(vp);
		const padX = (parseFloat(styles.paddingLeft) || 0) + (parseFloat(styles.paddingRight) || 0);
		const padY = (parseFloat(styles.paddingTop) || 0) + (parseFloat(styles.paddingBottom) || 0);
		const availW = Math.max(120, Math.min(960, vp.clientWidth - padX - 2));
		const availH = Math.max(120, vp.clientHeight - padY - 2);
		const scale = Math.min(availW / img.naturalWidth, availH / img.naturalHeight, 1);
		return {
			width: Math.max(120, Math.round(img.naturalWidth * scale)),
			height: Math.max(80, Math.round(img.naturalHeight * scale))
		};
	}, []);
	const refreshBaseSize = (0, import_react.useCallback)(() => {
		const measured = measureFittedBaseSize();
		if (measured) {
			baseWidthRef.current = measured.width;
			setBaseSize(measured);
		}
	}, [measureFittedBaseSize]);
	const applyZoom = (0, import_react.useCallback)((nextRaw, focalClientX, focalClientY) => {
		const prevZoom = zoomRef.current;
		const nextZoom = clampZoom(nextRaw);
		if (Math.abs(nextZoom - prevZoom) < .005) return;
		if (!baseWidthRef.current) {
			const measured = measureFittedBaseSize();
			if (measured) {
				baseWidthRef.current = measured.width;
				setBaseSize(measured);
			}
		}
		const vp = viewportRef.current;
		const img = imgRef.current;
		if (vp && img && nextZoom > 1.01) {
			const vpRect = vp.getBoundingClientRect();
			const imgRect = img.getBoundingClientRect();
			const viewX = typeof focalClientX === "number" ? focalClientX - vpRect.left : vpRect.width / 2;
			const viewY = typeof focalClientY === "number" ? focalClientY - vpRect.top : vpRect.height / 2;
			const focalClientPosX = vpRect.left + viewX;
			const focalClientPosY = vpRect.top + viewY;
			const fracX = imgRect.width > 0 ? Math.max(0, Math.min(1, (focalClientPosX - imgRect.left) / imgRect.width)) : .5;
			const fracY = imgRect.height > 0 ? Math.max(0, Math.min(1, (focalClientPosY - imgRect.top) / imgRect.height)) : .5;
			pendingScrollRef.current = {
				fracX,
				fracY,
				viewX,
				viewY
			};
		} else pendingScrollRef.current = null;
		zoomRef.current = nextZoom;
		setZoom(nextZoom);
	}, [clampZoom, measureFittedBaseSize]);
	const stepZoom = (0, import_react.useCallback)((direction) => {
		const prev = zoomRef.current;
		if (direction > 0) {
			const nextStep = ZOOM_STEPS.find((s) => s > prev + .05);
			applyZoom(nextStep ?? MAX_ZOOM);
		} else {
			const prevSteps = ZOOM_STEPS.filter((s) => s < prev - .05);
			applyZoom(prevSteps.length > 0 ? prevSteps[prevSteps.length - 1] : MIN_ZOOM);
		}
	}, [applyZoom]);
	(0, import_react.useEffect)(() => {
		const vp = viewportRef.current;
		const img = imgRef.current;
		if (!vp) return;
		if (zoom <= 1.01) {
			pendingScrollRef.current = null;
			vp.scrollLeft = 0;
			vp.scrollTop = 0;
			return;
		}
		const target = pendingScrollRef.current;
		if (!target || !img) return;
		pendingScrollRef.current = null;
		const rafId = window.requestAnimationFrame(() => {
			const curVp = viewportRef.current;
			const curImg = imgRef.current;
			if (!curVp || !curImg) return;
			const vpRect = curVp.getBoundingClientRect();
			const imgRect = curImg.getBoundingClientRect();
			const desiredLeft = curVp.scrollLeft + (imgRect.left - vpRect.left) + target.fracX * imgRect.width - target.viewX;
			const desiredTop = curVp.scrollTop + (imgRect.top - vpRect.top) + target.fracY * imgRect.height - target.viewY;
			curVp.scrollLeft = Math.max(0, desiredLeft);
			curVp.scrollTop = Math.max(0, desiredTop);
		});
		return () => window.cancelAnimationFrame(rafId);
	}, [zoom, baseSize]);
	(0, import_react.useEffect)(() => {
		setZoom(1);
		zoomRef.current = 1;
		setBaseSize(null);
		baseWidthRef.current = null;
	}, [
		media.mode,
		media.pageNumber,
		media.pdfRect
	]);
	(0, import_react.useEffect)(() => {
		const vp = viewportRef.current;
		if (!vp || typeof ResizeObserver === "undefined") return;
		const ro = new ResizeObserver(() => {
			refreshBaseSize();
		});
		ro.observe(vp);
		return () => ro.disconnect();
	}, [refreshBaseSize]);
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
				applyZoom(1);
			}
		};
		window.addEventListener("keydown", onKeyDown, true);
		return () => window.removeEventListener("keydown", onKeyDown, true);
	}, [applyZoom, stepZoom]);
	(0, import_react.useEffect)(() => {
		const vp = viewportRef.current;
		if (!vp) return;
		const onWheel = (e) => {
			if (e.ctrlKey || e.metaKey) {
				e.preventDefault();
				const delta = e.deltaY < 0 ? .25 : -.25;
				applyZoom(zoomRef.current + delta, e.clientX, e.clientY);
			}
		};
		const onTouchStart = (e) => {
			if (e.touches.length === 2) {
				const dist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
				pinchStartRef.current = {
					dist: Math.max(1, dist),
					zoom: zoomRef.current
				};
			}
		};
		const onTouchMove = (e) => {
			if (e.touches.length === 2 && pinchStartRef.current) {
				e.preventDefault();
				const dist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
				const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
				const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
				const scaleRatio = dist / pinchStartRef.current.dist;
				applyZoom(pinchStartRef.current.zoom * scaleRatio, midX, midY);
			}
		};
		const onTouchEnd = (e) => {
			if (e.touches.length < 2) pinchStartRef.current = null;
		};
		vp.addEventListener("wheel", onWheel, { passive: false });
		vp.addEventListener("touchstart", onTouchStart, { passive: true });
		vp.addEventListener("touchmove", onTouchMove, { passive: false });
		vp.addEventListener("touchend", onTouchEnd, { passive: true });
		vp.addEventListener("touchcancel", onTouchEnd, { passive: true });
		return () => {
			vp.removeEventListener("wheel", onWheel);
			vp.removeEventListener("touchstart", onTouchStart);
			vp.removeEventListener("touchmove", onTouchMove);
			vp.removeEventListener("touchend", onTouchEnd);
			vp.removeEventListener("touchcancel", onTouchEnd);
		};
	}, [applyZoom]);
	const activeImageSrc = hiResUrl ?? media.previewUrl ?? null;
	const imageFilterClass = showOriginalColors ? "" : isEinkDark ? "vade-pdf-eink-dark-paper" : isEinkLight ? "vade-pdf-eink-paper" : isNight ? "vade-pdf-night-paper" : "";
	const handleImageClick = (e) => {
		e.stopPropagation();
		if (dragStartRef.current?.moved) return;
		const now = Date.now();
		if (now - lastTapAtRef.current <= 320) {
			lastTapAtRef.current = 0;
			if (zoomRef.current > 1.15) applyZoom(1);
			else applyZoom(2, e.clientX, e.clientY);
		} else lastTapAtRef.current = now;
	};
	const handleMouseDown = (e) => {
		if (zoomRef.current <= 1.01 || !viewportRef.current) return;
		dragStartRef.current = {
			x: e.clientX,
			y: e.clientY,
			scrollLeft: viewportRef.current.scrollLeft,
			scrollTop: viewportRef.current.scrollTop,
			moved: false
		};
		setIsDragging(true);
	};
	const handleMouseMove = (e) => {
		if (!dragStartRef.current || !viewportRef.current) return;
		const dx = e.clientX - dragStartRef.current.x;
		const dy = e.clientY - dragStartRef.current.y;
		if (Math.abs(dx) > 4 || Math.abs(dy) > 4) dragStartRef.current.moved = true;
		viewportRef.current.scrollLeft = dragStartRef.current.scrollLeft - dx;
		viewportRef.current.scrollTop = dragStartRef.current.scrollTop - dy;
	};
	const handleMouseUp = () => {
		const start = dragStartRef.current;
		setIsDragging(false);
		if (start) window.setTimeout(() => {
			if (dragStartRef.current === start) dragStartRef.current = null;
		}, 0);
	};
	const isZoomed = zoom > 1.01;
	const fallbackBaseW = baseSize?.width ?? (viewportRef.current ? Math.max(200, viewportRef.current.clientWidth - 32) : 320);
	const zoomedWidthPx = Math.round(fallbackBaseW * zoom);
	const chromeBarClass = isEinkDark ? "bg-black text-white border-white" : isEinkLight ? "bg-white text-black border-black" : isNight ? "bg-[#11161C]/95 text-[#E4EAF0] border-[#26303B] backdrop-blur-md" : "bg-white/95 text-slate-900 border-slate-200 backdrop-blur-md";
	const backdropClass = isEinkDark ? "bg-black" : isEinkLight ? "bg-white" : isNight ? "bg-[#090C10]/94" : "bg-slate-950/75 backdrop-blur-xs";
	const subtleBtnClass = isEinkDark ? "border border-white text-white hover:bg-white hover:text-black" : isEinkLight ? "border border-black text-black hover:bg-black hover:text-white" : isNight ? "border border-[#2B3540] text-slate-200 hover:bg-[#1D252F]" : "border border-slate-200 text-slate-700 hover:bg-slate-100";
	const primaryBtnClass = isEinkDark ? "bg-white text-black border border-white" : isEinkLight ? "bg-black text-white border border-black" : isNight ? "bg-[var(--vade-pacer-night-accent,#4DA897)] text-[#0B0E11] hover:opacity-90" : "bg-[var(--vade-pacer-paper-accent,#1E4D45)] text-white hover:opacity-90";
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
					className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[36px] min-w-[36px] px-3 sm:px-3.5 py-1.5 rounded-lg flex items-center justify-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vade-accent-text)] ${subtleBtnClass}`,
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
				onMouseDown: drawMode ? void 0 : handleMouseDown,
				onMouseMove: drawMode ? void 0 : handleMouseMove,
				onMouseUp: drawMode ? void 0 : handleMouseUp,
				onMouseLeave: drawMode ? void 0 : handleMouseUp,
				style: { touchAction: drawMode ? "none" : "pan-x pan-y" },
				className: `flex-1 min-h-0 overflow-auto overscroll-contain p-4 sm:p-6 flex ${drawMode ? "cursor-crosshair" : isZoomed ? isDragging ? "cursor-grabbing" : "cursor-grab" : "cursor-zoom-in"}`,
				children: activeImageSrc && !imgFailed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "m-auto shrink-0 flex flex-col items-center",
					style: isZoomed ? {
						width: `${zoomedWidthPx}px`,
						maxWidth: "none"
					} : {
						width: "auto",
						maxWidth: "100%"
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `relative rounded-xl overflow-hidden border ${isZoomed ? "w-full" : ""} ${isEinkDark ? "border-white bg-black" : isEinkLight ? "border-black bg-white" : isNight ? "border-[#2B3540] bg-[#161B22] shadow-2xl" : "border-slate-200 bg-white shadow-2xl"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							ref: imgRef,
							src: activeImageSrc,
							alt: media.caption || media.title,
							referrerPolicy: "no-referrer",
							draggable: false,
							onLoad: () => {
								refreshBaseSize();
								paintInkCanvas(inkStrokesRef.current);
							},
							onClick: drawMode ? void 0 : handleImageClick,
							onError: () => setImgFailed(true),
							"data-testid": "lightbox-image",
							className: `block select-none transition-opacity duration-150 ${imageFilterClass}`,
							style: isZoomed ? {
								width: "100%",
								maxWidth: "none",
								maxHeight: "none",
								height: "auto"
							} : {
								width: "auto",
								maxWidth: "min(100%, 960px)",
								maxHeight: "calc(100dvh - 190px)",
								height: "auto"
							}
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
							ref: inkCanvasRef,
							"data-testid": "lightbox-ink-canvas",
							"aria-label": "Freehand diagram annotation canvas",
							onPointerDown: handleInkPointerDown,
							onPointerMove: handleInkPointerMove,
							onPointerUp: finishInkStroke,
							onPointerCancel: finishInkStroke,
							style: { touchAction: drawMode ? "none" : "auto" },
							className: `absolute inset-0 w-full h-full ${drawMode ? "pointer-events-auto cursor-crosshair" : "pointer-events-none"}`
						})]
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
								className: `min-h-[36px] px-4 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${subtleBtnClass}`,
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
								className: `min-h-[36px] px-4 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${primaryBtnClass}`,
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
							className: `relative before:content-[''] before:absolute before:-inset-1 min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center transition-colors disabled:opacity-35 whitespace-nowrap shrink-0 ${subtleBtnClass}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, {
								className: "w-4 h-4",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": "lightbox-zoom-reset",
							onClick: () => applyZoom(1),
							"aria-label": "Reset zoom to fit",
							className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-mono-num font-semibold whitespace-nowrap shrink-0 transition-colors ${subtleBtnClass}`,
							children: [Math.round(zoom * 100), "%"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": "lightbox-zoom-in",
							disabled: zoom >= 3.99,
							onClick: () => stepZoom(1),
							"aria-label": "Zoom in",
							className: `relative before:content-[''] before:absolute before:-inset-1 min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center transition-colors disabled:opacity-35 whitespace-nowrap shrink-0 ${subtleBtnClass}`,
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
							className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${showOriginalColors ? primaryBtnClass : subtleBtnClass}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
								className: "w-3.5 h-3.5 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Original Colors" })]
						}),
						activeImageSrc && !imgFailed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": "lightbox-ink-toggle",
								"aria-pressed": drawMode,
								onClick: () => setDrawMode((v) => !v),
								"aria-label": drawMode ? "Exit stylus markup mode" : "Annotate diagram with stylus ink",
								className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${drawMode ? primaryBtnClass : subtleBtnClass}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenTool, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: drawMode ? "Drawing" : "Ink" })]
							}), drawMode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								INK_COLORS.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"data-testid": `lightbox-ink-color-${c.id}`,
									"aria-label": c.label,
									"aria-pressed": inkColor === c.hex,
									onClick: () => setInkColor(c.hex),
									style: { backgroundColor: c.hex },
									className: `w-6 h-6 rounded-full border-2 shrink-0 transition-transform ${inkColor === c.hex ? "scale-110 border-white ring-2 ring-slate-400" : "border-white/50 opacity-75 hover:opacity-100"}`
								}, c.id)),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"data-testid": "lightbox-ink-undo",
									disabled: inkStrokes.length === 0,
									onClick: () => setInkStrokes((prev) => prev.slice(0, -1)),
									"aria-label": "Undo last ink stroke",
									className: `min-h-[32px] min-w-[32px] rounded-lg flex items-center justify-center disabled:opacity-35 ${subtleBtnClass}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Undo2, {
										className: "w-3.5 h-3.5",
										"aria-hidden": "true"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"data-testid": "lightbox-ink-clear",
									disabled: inkStrokes.length === 0,
									onClick: () => setInkStrokes([]),
									"aria-label": "Clear ink strokes",
									className: `min-h-[32px] min-w-[32px] rounded-lg flex items-center justify-center disabled:opacity-35 ${subtleBtnClass}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
										className: "w-3.5 h-3.5",
										"aria-hidden": "true"
									})
								})
							] })]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-1.5 ml-auto",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hidden md:inline text-[11px] opacity-65 whitespace-nowrap mr-1",
							children: drawMode ? "Stylus or finger to draw" : "Double-tap to zoom · Drag to pan"
						}),
						media.mode === "crop" && activeImageSrc && !imgFailed && onSendCropToStudyNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": "lightbox-send-to-note",
							onClick: () => {
								const src = exportImageWithInk(activeImageSrc);
								onClose();
								onSendCropToStudyNote(src);
							},
							className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${subtleBtnClass}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
								className: "w-3.5 h-3.5 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "To Note" })]
						}),
						media.mode === "crop" && activeImageSrc && !imgFailed && onCreateOcclusionFromCrop && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": "lightbox-create-occlusion",
							onClick: () => {
								const src = exportImageWithInk(activeImageSrc);
								onClose();
								onCreateOcclusionFromCrop(src);
							},
							className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${subtleBtnClass}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, {
								className: "w-3.5 h-3.5 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Occlusion" })]
						}),
						onOpenInPageView && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": "lightbox-open-page-view",
							onClick: () => {
								onClose();
								onOpenInPageView(media.pageNumber);
							},
							className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[36px] px-4 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${primaryBtnClass}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
								className: "w-3.5 h-3.5 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open in Page View" })]
						})
					]
				})]
			})
		]
	});
};
// src/components/reader/reflowRenderHelpers.tsx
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
function adaptTextbookAccentColor(hex, paperMode) {
	if (paperMode === "eink" || paperMode === "eink-dark") return {};
	if (!hex || hex.length !== 7) return {};
	const r = parseInt(hex.slice(1, 3), 16);
	const g = parseInt(hex.slice(3, 5), 16);
	const b = parseInt(hex.slice(5, 7), 16);
	if (!Number.isFinite(r) || !Number.isFinite(g) || !Number.isFinite(b)) return {};
	const max = Math.max(r, g, b);
	if (max - Math.min(r, g, b) < 18 && max < 95) return {};
	if (paperMode === "night") {
		const lift = (v) => Math.min(242, Math.round(v + (245 - v) * .42));
		const lr = lift(r);
		const lg = lift(g);
		const lb = lift(b);
		return {
			text: `rgb(${lr}, ${lg}, ${lb})`,
			bannerBg: `rgba(${lr}, ${lg}, ${lb}, 0.14)`,
			bannerBorder: `rgba(${lr}, ${lg}, ${lb}, 0.85)`
		};
	}
	const lum = (.299 * r + .587 * g + .114 * b) / 255;
	const darken = (v, factor) => Math.max(18, Math.round(v * factor));
	const textFactor = lum > .62 ? .48 : lum > .45 ? .68 : .88;
	const tr = darken(r, textFactor);
	const tg = darken(g, textFactor);
	const tb = darken(b, textFactor);
	return {
		text: `rgb(${tr}, ${tg}, ${tb})`,
		bannerBg: `rgba(${r}, ${g}, ${b}, 0.14)`,
		bannerBorder: `rgb(${tr}, ${tg}, ${tb})`
	};
}
function renderTextWithSearchHighlights(text, searchTracker) {
	if (!searchTracker || searchTracker.query.length < 2 || !text) return text;
	const lowerText = text.toLowerCase();
	const lowerNeedle = searchTracker.query.toLowerCase();
	const firstIdx = lowerText.indexOf(lowerNeedle);
	if (firstIdx === -1) return text;
	const parts = [];
	let cursor = 0;
	let idx = firstIdx;
	while (idx !== -1) {
		if (idx > cursor) parts.push(text.slice(cursor, idx));
		const matchText = text.slice(idx, idx + searchTracker.query.length);
		const matchOrdinal = searchTracker.seenCount++;
		const isActive = searchTracker.activeMatchIndex === matchOrdinal;
		const cls = searchTracker.isEinkDark ? isActive ? "bg-white text-black px-0.5 rounded font-semibold ring-2 ring-white" : "bg-white/30 text-white px-0.5 rounded" : searchTracker.isEinkLight ? isActive ? "bg-black text-white px-0.5 rounded font-semibold ring-2 ring-black" : "bg-black/15 text-black px-0.5 rounded" : searchTracker.isNight ? isActive ? "bg-amber-400 text-[#0B0E11] px-0.5 rounded font-semibold ring-2 ring-amber-300" : "bg-amber-400/30 text-amber-100 px-0.5 rounded" : isActive ? "bg-amber-300 text-slate-950 px-0.5 rounded font-semibold ring-2 ring-amber-500" : "bg-amber-200/80 text-slate-900 px-0.5 rounded";
		parts.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("mark", {
			"data-reflow-search-match": "true",
			"data-reflow-search-active": isActive ? "true" : void 0,
			className: cls,
			children: matchText
		}, `srch-${idx}`));
		cursor = idx + searchTracker.query.length;
		idx = lowerText.indexOf(lowerNeedle, cursor);
	}
	if (cursor < text.length) parts.push(text.slice(cursor));
	return parts;
}
function renderStyledLeaf(text, seg, paperMode, bionicReading, pacerEnabled, wordTracker, searchTracker, suppressInlineColor = false, wordBlockMeta) {
	const { bold, italic, sup, sub, sans, colorHex } = seg;
	const adaptedColor = !suppressInlineColor && colorHex ? adaptTextbookAccentColor(colorHex, paperMode).text : void 0;
	const styleProps = sans || adaptedColor ? {
		...sans ? { fontFamily: "var(--font-sans)" } : void 0,
		...adaptedColor ? { color: adaptedColor } : void 0
	} : void 0;
	const wrapScript = (node) => {
		if (sup) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("sup", {
			className: "text-[0.72em] align-super leading-none font-medium",
			style: styleProps,
			children: node
		});
		if (sub) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("sub", {
			className: "text-[0.72em] align-sub leading-none font-medium",
			style: styleProps,
			children: node
		});
		if (styleProps) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			style: styleProps,
			children: node
		});
		return node;
	};
	const bionicEnabled = Boolean(bionicReading?.enabled);
	if (!bionicEnabled && !pacerEnabled) {
		const highlighted = renderTextWithSearchHighlights(text, searchTracker);
		if (bold && italic) return wrapScript(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
			className: "font-bold italic",
			children: highlighted
		}));
		if (bold) return wrapScript(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
			className: "font-bold",
			children: highlighted
		}));
		if (italic) return wrapScript(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", {
			className: "italic",
			children: highlighted
		}));
		return wrapScript(highlighted);
	}
	const tokens = splitTextIntoWordTokens(text);
	const strength = bionicReading?.strength ?? "balanced";
	return wrapScript(tokens.map((tok, idx) => {
		if (tok.isSpace) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Fragment, { children: tok.text }, idx);
		let wordIdx;
		if (pacerEnabled && wordTracker) {
			wordIdx = wordTracker.words.length;
			wordTracker.words.push({
				text: tok.text,
				...wordBlockMeta?.blockId ? { blockId: wordBlockMeta.blockId } : void 0,
				...wordBlockMeta?.blockKind ? { blockKind: wordBlockMeta.blockKind } : void 0,
				...wordBlockMeta?.calloutGroupId ? { calloutGroupId: wordBlockMeta.calloutGroupId } : void 0,
				...wordBlockMeta?.visualLabel ? { visualLabel: wordBlockMeta.visualLabel } : void 0
			});
		}
		let inner = renderTextWithSearchHighlights(tok.text, searchTracker);
		if (bionicEnabled && tok.isReadable && !searchTracker?.query) {
			const split = computeBionicSplit(tok.text, strength);
			if (split.isReadable && split.segments.length > 0) inner = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				split.leading,
				split.segments.map((sPart, segIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_react.Fragment, { children: [
					sPart.prefix && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
						className: bold ? "font-extrabold" : "font-bold",
						children: sPart.prefix
					}),
					sPart.suffix && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `vade-bionic-suffix ${bold ? "font-normal" : ""}`,
						children: sPart.suffix
					}),
					sPart.sep
				] }, segIdx)),
				split.trailing
			] });
		} else if (bold) inner = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
			className: "font-bold",
			children: inner
		});
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			"data-reflow-word": "true",
			"data-pacer-page": pacerEnabled && wordTracker ? wordTracker.pageNumber : void 0,
			"data-pacer-word-idx": wordIdx,
			className: `${pacerEnabled ? "vade-pacer-word cursor-pointer" : ""} ${italic ? "italic" : ""}`.trim(),
			children: inner
		}, idx);
	}));
}
function renderAnnotatedRuns(runs, fallbackText, pageAnnotations, paperMode, onInspectAnnotation, bionicReading, pacerEnabled = false, wordTracker, searchTracker, blockMeta) {
	const effectiveRuns = runs && runs.length > 0 ? runs : [{ text: fallbackText }];
	const segments = segmentRunsWithAnnotations(effectiveRuns, pageAnnotations, {
		blockYFraction: blockMeta?.blockYFraction,
		pageHeight: blockMeta?.pageHeight
	});
	const annotById = new Map(pageAnnotations.map((a) => [a.id, a]));
	const wordBlockMeta = blockMeta?.blockId || blockMeta?.blockKind || blockMeta?.calloutGroupId || blockMeta?.visualLabel ? {
		blockId: blockMeta.blockId,
		blockKind: blockMeta.blockKind,
		calloutGroupId: blockMeta.calloutGroupId,
		visualLabel: blockMeta.visualLabel
	} : void 0;
	return segments.map((seg, idx) => {
		const startWordCount = pacerEnabled && wordTracker ? wordTracker.words.length : 0;
		const content = renderStyledLeaf(seg.text, seg, paperMode, bionicReading, pacerEnabled, wordTracker, searchTracker, blockMeta?.suppressInlineColor, wordBlockMeta);
		if (pacerEnabled && wordTracker && wordTracker.words.length > startWordCount) {
			const nextSeg = segments[idx + 1];
			if (nextSeg && !seg.sup && !nextSeg.sup && !seg.sub && !nextSeg.sub && !/\s$/.test(seg.text) && !/^\s/.test(nextSeg.text) && /[A-Za-z\u00DF-\u00FF-]$/.test(seg.text) && /^[A-Za-z\u00DF-\u00FF]/.test(nextSeg.text)) wordTracker.words[wordTracker.words.length - 1].joinedWithNext = true;
		}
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
function splitRunsAtCharOffset(runs, fallbackText, splitCharIndex) {
	const source = runs && runs.length > 0 ? runs : [{ text: fallbackText }];
	const leftRuns = [];
	const rightRuns = [];
	let cursor = 0;
	for (const r of source) {
		const len = r.text.length;
		if (cursor + len <= splitCharIndex) leftRuns.push(r);
		else if (cursor >= splitCharIndex) rightRuns.push(r);
		else {
			const cut = Math.max(0, splitCharIndex - cursor);
			const lPart = r.text.slice(0, cut);
			const rPart = r.text.slice(cut);
			if (lPart) leftRuns.push({
				...r,
				text: lPart
			});
			if (rPart) rightRuns.push({
				...r,
				text: rPart
			});
		}
		cursor += len;
	}
	while (rightRuns.length > 0 && /^\s+$/.test(rightRuns[0].text)) rightRuns.shift();
	if (rightRuns.length > 0 && /^\s+/.test(rightRuns[0].text)) rightRuns[0] = {
		...rightRuns[0],
		text: rightRuns[0].text.replace(/^\s+/, "")
	};
	return {
		leftRuns,
		rightRuns,
		leftText: leftRuns.map((r) => r.text).join(""),
		rightText: rightRuns.map((r) => r.text).join("")
	};
}
function trimTrailingHyphenFromRuns(runs, fallbackText) {
	const source = (runs && runs.length > 0 ? runs : [{ text: fallbackText }]).map((r) => ({ ...r }));
	for (let i = source.length - 1; i >= 0; i--) {
		const trimmed = source[i].text.replace(/-\s*$/, "");
		if (trimmed !== source[i].text) {
			source[i].text = trimmed;
			break;
		}
		if (source[i].text.trim().length > 0) break;
	}
	return {
		runs: source,
		text: source.map((r) => r.text).join("")
	};
}
function countQueryMatchesInText(text, query) {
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
function renderFormattedCaptionLabel(label) {
	const m = label.match(/^((?:Table|Tab\.?|Figure|Fig\.?|Box|Algorithm|Diagram|Flowchart|Chart|Scheme|ECG|Graph)\s+\d*(?:[.-]\d+)?(?:[a-z])?)([:.\s\-–—]+.*)?$/i);
	if (!m) return label;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
		className: "font-semibold",
		children: m[1]
	}), m[2] ?? ""] });
}
// src/components/reader/ReflowPageSection.tsx
var EMPTY_REFLOW_WORDS = [];
var ReflowPageSection = import_react.memo(({ pageNumber: p, totalPages, entry, prevEndedMidSentence, skipFirstBlockId, hideTopFolio = false, outgoingStitch = null, outgoingTableStitch = null, rawVadeAnnots, openingTopic, paperMode, mutedClass, isEinkLight, isEinkDark, isNight, bionicReading, pacerEnabled, searchQuery, activeSearchMatch, onSelectAnnotation, onOpenLightbox, onSendCropToStudyNote, onCreateOcclusionFromCrop, onRegisterNode, onPageWordsComputed }) => {
	const renderedContent = (0, import_react.useMemo)(() => {
		if (!entry || entry.error || entry.blocks.length === 0) return {
			nodes: null,
			words: EMPTY_REFLOW_WORDS
		};
		const hydrateAnnots = (positioned, embedded, rawVade) => {
			const hydrated = positioned ? rawVade.map((ann) => {
				if (ann.selectedText?.trim() || ann.rects.length === 0) return ann;
				const text = extractTextForPositionedRects(positioned, ann.rects);
				return text ? {
					...ann,
					selectedText: text
				} : ann;
			}) : rawVade;
			return [...embedded ?? [], ...hydrated];
		};
		const pageAnnotations = hydrateAnnots(entry.positioned, entry.embeddedAnnotations, rawVadeAnnots);
		const wordTracker = pacerEnabled ? {
			pageNumber: p,
			words: []
		} : void 0;
		const trimmedQuery = searchQuery?.trim() ?? "";
		const searchTracker = trimmedQuery.length >= 2 ? {
			query: trimmedQuery,
			activeMatchIndex: activeSearchMatch && activeSearchMatch.pageNumber === p ? activeSearchMatch.matchIndexInPage : null,
			seenCount: 0,
			isNight,
			isEinkDark,
			isEinkLight
		} : void 0;
		const pageHeight = entry.positioned?.pageHeight;
		const skippingHead = Boolean(skipFirstBlockId) && entry.blocks[0]?.id === skipFirstBlockId;
		if (skippingHead) {
			if (wordTracker) {
				const skippedWords = extractReflowPageWordTokens([entry.blocks[0]]);
				for (const w of skippedWords) wordTracker.words.push(w);
			}
			if (searchTracker) searchTracker.seenCount += countQueryMatchesInText(entry.blocks[0].text, searchTracker.query);
		}
		const visibleBlocks = skippingHead ? entry.blocks.slice(1) : entry.blocks;
		const stitchTailId = outgoingStitch?.headBlock ? entry.blocks[entry.blocks.length - 1]?.id : void 0;
		const actionChipClass = isEinkDark ? "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[28px] px-2.5 py-0.5 rounded-md border border-white text-white hover:bg-white hover:text-black inline-flex items-center gap-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors" : isEinkLight ? "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[28px] px-2.5 py-0.5 rounded-md border border-black text-black hover:bg-black hover:text-white inline-flex items-center gap-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors" : isNight ? "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[28px] px-2.5 py-0.5 rounded-md border border-[#2B3540] text-slate-200 hover:bg-[#222B36] inline-flex items-center gap-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors" : "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[28px] px-2.5 py-0.5 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-100 inline-flex items-center gap-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors";
		const renderSingleBlock = (block, prevBlockKind, insideGroupCallout = false) => {
			const afterHeading = prevBlockKind === "heading";
			if (block.kind === "heading") {
				const accent = adaptTextbookAccentColor(block.accentColor, paperMode);
				const fontStyle = {
					...block.isSansHeading ? { fontFamily: "var(--font-sans)" } : void 0,
					...accent.text ? { color: accent.text } : void 0
				};
				if (block.headingStyle === "banner") {
					const bannerClass = isEinkDark ? "border-l-4 border-white bg-white/10 text-white" : isEinkLight ? "border-l-4 border-black bg-black/5 text-black" : isNight ? "border-l-4 border-[var(--vade-pacer-night-accent,#4DA897)] bg-[#1A242E]" : "border-l-4 border-[var(--vade-pacer-paper-accent,#1E4D45)] bg-[#EEF3F1]";
					const bannerInlineStyle = {
						...block.isSansHeading ? { fontFamily: "var(--font-sans)" } : void 0,
						...accent.bannerBg ? { backgroundColor: accent.bannerBg } : void 0,
						...accent.bannerBorder ? { borderLeftColor: accent.bannerBorder } : void 0,
						...accent.text ? { color: accent.text } : void 0
					};
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						dir: block.dir ?? "auto",
						"data-reflow-block-id": block.id,
						"data-reflow-block-text": block.text,
						style: bannerInlineStyle,
						className: `mt-5 mb-1.5 px-3 py-1.5 rounded-e-lg text-[1.05em] font-bold leading-snug tracking-tight break-words text-start ${bannerClass}`,
						children: renderAnnotatedRuns(block.runs, block.text, pageAnnotations, paperMode, onSelectAnnotation, bionicReading, pacerEnabled, wordTracker, searchTracker, {
							blockYFraction: block.yFraction,
							pageHeight,
							suppressInlineColor: true,
							blockId: block.id,
							blockKind: block.kind,
							calloutGroupId: block.calloutGroupId
						})
					}, block.id);
				}
				const cls = block.headingLevel === 1 ? `text-[1.46em] font-bold leading-snug mt-6 mb-1.5 pb-1.5 tracking-tight break-words border-b ${isEinkDark ? "border-white/30" : isEinkLight ? "border-black/25" : isNight ? "border-[#2B3540]" : "border-slate-200/90"}` : block.headingLevel === 2 ? "text-[1.22em] font-bold leading-snug mt-5 mb-1 tracking-tight break-words" : block.headingStyle === "kicker" ? "text-[0.88em] font-bold uppercase tracking-[0.06em] leading-snug mt-4 mb-0.5 break-words" : "text-[1.04em] font-bold leading-snug mt-4 mb-0.5 break-words";
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					dir: block.dir ?? "auto",
					"data-reflow-block-id": block.id,
					"data-reflow-block-text": block.text,
					style: fontStyle,
					className: `${cls} text-start`,
					children: renderAnnotatedRuns(block.runs, block.text, pageAnnotations, paperMode, onSelectAnnotation, bionicReading, pacerEnabled, wordTracker, searchTracker, {
						blockYFraction: block.yFraction,
						pageHeight,
						blockId: block.id,
						blockKind: block.kind,
						calloutGroupId: block.calloutGroupId
					})
				}, block.id);
			}
			if (block.kind === "list-item") {
				const level = block.listLevel ?? 0;
				const levelIndentClass = level >= 2 ? "ms-8 sm:ms-10" : level === 1 ? "ms-4 sm:ms-5" : "";
				const topGap = afterHeading ? "mt-1.5" : prevBlockKind === "list-item" ? level > 0 ? "mt-1" : "mt-1.5" : "mt-2.5";
				if (block.keyValueLabel) {
					const colonIdx = block.text.indexOf(":", block.keyValueLabel.length);
					const splitCharIdx = colonIdx !== -1 && colonIdx <= block.keyValueLabel.length + 2 ? colonIdx + 1 : block.keyValueLabel.length;
					const { leftRuns, rightRuns, leftText, rightText } = splitRunsAtCharOffset(block.runs, block.text, splitCharIdx);
					const kvRowClass = isEinkDark ? "border border-white/35 bg-black" : isEinkLight ? "border border-black/25 bg-white" : isNight ? "border border-[#27313D] bg-[#161D25]" : "border border-slate-200/80 bg-white/85";
					const kvLabelToneClass = isEinkDark ? "text-white" : isEinkLight ? "text-black" : isNight ? "text-[var(--vade-pacer-night-accent,#5EEAD4)]" : "text-[var(--vade-pacer-paper-accent,#1E4D45)]";
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						dir: block.dir ?? "auto",
						"data-reflow-block-id": block.id,
						"data-reflow-block-text": block.text,
						"data-list-level": level,
						"data-reflow-kv-row": "true",
						className: `${levelIndentClass} ${topGap} flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-2.5 rounded-lg px-2.5 py-1.5 ${kvRowClass} break-words text-start`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `shrink-0 sm:min-w-[6.25rem] text-[0.91em] font-semibold tracking-tight ${kvLabelToneClass}`,
							children: renderAnnotatedRuns(leftRuns, leftText, pageAnnotations, paperMode, onSelectAnnotation, bionicReading, pacerEnabled, wordTracker, searchTracker, {
								blockYFraction: block.yFraction,
								pageHeight,
								blockId: block.id,
								blockKind: block.kind,
								calloutGroupId: block.calloutGroupId
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "min-w-0 flex-1",
							children: renderAnnotatedRuns(rightRuns, rightText, pageAnnotations, paperMode, onSelectAnnotation, bionicReading, pacerEnabled, wordTracker, searchTracker, {
								blockYFraction: block.yFraction,
								pageHeight,
								blockId: block.id,
								blockKind: block.kind,
								calloutGroupId: block.calloutGroupId
							})
						})]
					}, block.id);
				}
				const hangClass = Boolean(block.listMarker && /^[\dA-Za-z(]/.test(block.listMarker)) ? "ps-6 -indent-5" : "ps-5 -indent-3.5";
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					dir: block.dir ?? "auto",
					"data-reflow-block-id": block.id,
					"data-reflow-block-text": block.text,
					"data-list-level": level,
					className: `${levelIndentClass} ${hangClass} ${topGap} break-words text-start`,
					children: renderAnnotatedRuns(block.runs, block.text, pageAnnotations, paperMode, onSelectAnnotation, bionicReading, pacerEnabled, wordTracker, searchTracker, {
						blockYFraction: block.yFraction,
						pageHeight,
						blockId: block.id,
						blockKind: block.kind,
						calloutGroupId: block.calloutGroupId
					})
				}, block.id);
			}
			if (block.kind === "callout" && !insideGroupCallout) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
				dir: block.dir ?? "auto",
				"data-reflow-block-id": block.id,
				"data-reflow-block-text": block.text,
				className: `mt-4 mb-1 rounded-xl border p-3.5 text-[0.94em] break-words text-start ${isEinkDark ? "border-white bg-black" : isEinkLight ? "border-black bg-white" : isNight ? "border-[#334150] bg-[#182029]" : "vade-reflow-callout-paper"}`,
				children: renderAnnotatedRuns(block.runs, block.text, pageAnnotations, paperMode, onSelectAnnotation, bionicReading, pacerEnabled, wordTracker, searchTracker, {
					blockYFraction: block.yFraction,
					pageHeight,
					blockId: block.id,
					blockKind: block.kind,
					calloutGroupId: block.calloutGroupId
				})
			}, block.id);
			if (block.kind === "table" && block.tableData) {
				const isStitchedTable = Boolean(outgoingTableStitch && bIdx === visibleBlocks.length - 1);
				const tableData = isStitchedTable && outgoingTableStitch ? outgoingTableStitch.mergedTableData : block.tableData;
				const fig = block.figure;
				const tableLabel = tableData.caption || `Table · Page ${p}`;
				const containerFrameClass = isEinkDark ? "border-white bg-black" : isEinkLight ? "border-black bg-white" : isNight ? "border-[#2B3540] bg-[#161C23]" : "border-slate-200 bg-white";
				const headerRowClass = isEinkDark ? "bg-white/15 text-white border-b border-white" : isEinkLight ? "bg-black/10 text-black border-b border-black" : isNight ? "bg-[#1D252F] text-slate-100 border-b border-[#2E3A47]" : "bg-slate-100/90 text-slate-900 border-b border-slate-200";
				const zebraRowClass = isEinkDark ? "border-b border-white/25 odd:bg-black even:bg-white/[0.04]" : isEinkLight ? "border-b border-black/20 odd:bg-white even:bg-black/[0.03]" : isNight ? "border-b border-[#232C36] odd:bg-[#161C23] even:bg-[#1A212A]" : "border-b border-slate-100 odd:bg-white even:bg-slate-50/70";
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: "region",
					"aria-label": tableLabel,
					"data-reflow-block-id": block.id,
					"data-reflow-block-text": block.text,
					"data-reflow-native-table": "true",
					"data-testid": `reflow-table-${block.id}`,
					"data-visual-kind": "table",
					className: `my-4 rounded-xl border overflow-hidden ${containerFrameClass}`,
					children: [
						tableData.caption && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							"data-reflow-table-chrome": "true",
							className: `px-3 py-2 border-b text-xs leading-snug break-words ${isEinkDark ? "border-white/35 text-white" : isEinkLight ? "border-black/25 text-black" : isNight ? "border-[#252E38] text-slate-200" : "border-slate-200/80 text-slate-700"}`,
							children: renderFormattedCaptionLabel(tableData.caption)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-full overflow-x-auto overscroll-x-contain",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
								dir: tableData.dir ?? "auto",
								className: "w-full border-collapse text-[0.88em] leading-snug text-start",
								children: [tableData.hasHeaderRow && (tableData.headerRows && tableData.headerRows.length > 0 ? tableData.headerRows : tableData.headers.length > 0 ? [tableData.headers] : []).length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: (tableData.headerRows && tableData.headerRows.length > 0 ? tableData.headerRows : [tableData.headers]).map((hRow, hrIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
									className: headerRowClass,
									children: hRow.map((hCell, cIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										dir: hCell.dir ?? tableData.dir ?? "auto",
										scope: hCell.colSpan && hCell.colSpan > 1 ? "colgroup" : "col",
										colSpan: hCell.colSpan,
										rowSpan: hCell.rowSpan,
										className: `px-3 py-2 font-semibold align-bottom break-words border-e last:border-e-0 border-current/15 ${hCell.align === "center" ? "text-center" : hCell.align === "right" ? "text-right font-mono-num" : "text-start"}`,
										children: renderAnnotatedRuns(hCell.runs, hCell.text, pageAnnotations, paperMode, onSelectAnnotation, bionicReading, pacerEnabled, wordTracker, searchTracker, {
											blockYFraction: block.yFraction,
											pageHeight,
											blockId: block.id,
											blockKind: block.kind,
											visualLabel: tableData.caption || void 0
										})
									}, cIdx))
								}, hrIdx)) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: tableData.rows.map((row, rIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
									className: `${zebraRowClass} last:border-b-0`,
									children: row.map((cell, cIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										dir: cell.dir ?? tableData.dir ?? "auto",
										colSpan: cell.colSpan,
										rowSpan: cell.rowSpan,
										className: `px-3 py-2 align-top break-words border-e last:border-e-0 border-current/10 ${cell.align === "center" ? "text-center font-semibold" : cell.align === "right" ? "text-right font-mono-num" : "text-start"}`,
										children: renderAnnotatedRuns(cell.runs, cell.text, pageAnnotations, paperMode, onSelectAnnotation, bionicReading, pacerEnabled, wordTracker, searchTracker, {
											blockYFraction: block.yFraction,
											pageHeight,
											blockId: block.id,
											blockKind: block.kind,
											visualLabel: tableData.caption || void 0
										})
									}, cIdx))
								}, rIdx)) })]
							})
						}),
						fig && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							"data-reflow-table-chrome": "true",
							className: `px-3 py-2 border-t flex flex-wrap items-center justify-between gap-2 text-xs ${isEinkDark ? "border-white/30 text-white" : isEinkLight ? "border-black/20 text-black" : isNight ? "border-[#252E38] text-slate-300" : "border-slate-100 text-slate-600"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] opacity-70 font-mono-num",
								children: isStitchedTable && outgoingTableStitch ? `Stitched table · pp. ${p}–${outgoingTableStitch.nextPageNumber}` : `Reflowed table · p. ${p}`
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-1.5",
								children: [
									fig.dataUrl && onSendCropToStudyNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										"data-testid": `reflow-crop-note-${block.id}`,
										onClick: (e) => {
											e.stopPropagation();
											onSendCropToStudyNote({
												imageUrl: fig.dataUrl,
												pageNumber: p,
												caption: tableLabel,
												kind: "table",
												pdfRect: fig.pdfRect
											});
										},
										className: actionChipClass,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
											className: "w-3 h-3 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "To Note" })]
									}),
									fig.dataUrl && onCreateOcclusionFromCrop && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										"data-testid": `reflow-crop-occlusion-${block.id}`,
										onClick: (e) => {
											e.stopPropagation();
											onCreateOcclusionFromCrop({
												imageUrl: fig.dataUrl,
												pageNumber: p,
												caption: tableLabel,
												kind: "table",
												pdfRect: fig.pdfRect
											});
										},
										className: actionChipClass,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, {
											className: "w-3 h-3 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Occlusion" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: (e) => {
											e.stopPropagation();
											onOpenLightbox({
												mode: "crop",
												pageNumber: p,
												totalPages,
												kind: "table",
												title: tableLabel,
												caption: fig.caption,
												previewUrl: fig.dataUrl || void 0,
												pdfRect: fig.pdfRect
											});
										},
										className: actionChipClass,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ZoomIn, {
											className: "w-3 h-3 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Original" })]
									})
								]
							})]
						})
					]
				}, block.id);
			}
			if ((block.kind === "figure" || block.kind === "table") && block.figure) {
				const fig = block.figure;
				const isTable = block.kind === "table";
				const isEquation = Boolean(fig.isEquation && !isTable);
				const visualLabel = fig.caption || (isEquation ? `Equation · Page ${p}` : isTable ? `Table · Page ${p}` : `Figure · Page ${p}`);
				const applyNightInvert = isNight && !fig.hasRasterPhoto;
				const pdfFigWidthPt = fig.pdfRect ? fig.pdfRect.x2 - fig.pdfRect.x1 : fig.width;
				const isCompactInsetPhoto = Boolean(fig.hasRasterPhoto) && !isTable && !isEquation && pdfFigWidthPt > 0 && pdfFigWidthPt < 190 && fig.width < 340;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figure", {
					"data-reflow-block-id": block.id,
					"data-testid": `reflow-visual-${block.id}`,
					"data-visual-kind": isEquation ? "equation" : block.kind,
					className: `my-4 rounded-xl border overflow-hidden transition-colors ${isEquation ? "mx-auto max-w-[min(100%,34rem)]" : ""} ${isEinkDark ? "border-white bg-black" : isEinkLight ? "border-black bg-white" : isNight ? "border-[#2B3540] bg-[#171D24] hover:border-[var(--vade-pacer-night-accent,#4DA897)]/60" : "border-slate-200 bg-white hover:border-[var(--vade-pacer-paper-accent,#1E4D45)]/45"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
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
						className: `group block w-full text-left ${isEquation ? "px-3 py-2.5" : "p-2.5 sm:p-3"} focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--vade-accent-text)]`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: fig.dataUrl,
							alt: visualLabel,
							referrerPolicy: "no-referrer",
							loading: "lazy",
							style: isCompactInsetPhoto ? {
								maxWidth: "min(100%, 200px)",
								maxHeight: "240px",
								width: "auto"
							} : void 0,
							className: `mx-auto max-w-full h-auto rounded-lg block ${isEquation ? "max-h-[180px] object-contain" : isCompactInsetPhoto ? "object-contain" : ""} ${isEinkDark ? "vade-pdf-eink-dark-paper" : isEinkLight ? "vade-pdf-eink-paper" : applyNightInvert ? "vade-pdf-night-paper" : ""}`
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figcaption", {
						className: `px-3 py-2 border-t flex flex-wrap items-center justify-between gap-2 text-xs ${isEinkDark ? "border-white/30 text-white" : isEinkLight ? "border-black/20 text-black" : isNight ? "border-[#252E38] text-slate-300" : "border-slate-100 text-slate-600"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "min-w-0 flex-1 break-words leading-snug",
							children: renderFormattedCaptionLabel(visualLabel)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-1.5 shrink-0",
							children: [
								onSendCropToStudyNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": `reflow-crop-note-${block.id}`,
									onClick: (e) => {
										e.stopPropagation();
										onSendCropToStudyNote({
											imageUrl: fig.dataUrl,
											pageNumber: p,
											caption: visualLabel,
											kind: isTable ? "table" : "figure",
											pdfRect: fig.pdfRect
										});
									},
									className: actionChipClass,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
										className: "w-3 h-3 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "To Note" })]
								}),
								onCreateOcclusionFromCrop && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": `reflow-crop-occlusion-${block.id}`,
									onClick: (e) => {
										e.stopPropagation();
										onCreateOcclusionFromCrop({
											imageUrl: fig.dataUrl,
											pageNumber: p,
											caption: visualLabel,
											kind: isTable ? "table" : "figure",
											pdfRect: fig.pdfRect
										});
									},
									className: actionChipClass,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, {
										className: "w-3 h-3 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Occlusion" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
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
									className: actionChipClass,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ZoomIn, {
										className: "w-3 h-3 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Zoom" })]
								})
							]
						})]
					})]
				}, block.id);
			}
			const pGap = insideGroupCallout ? "mt-2" : afterHeading ? "mt-1.5" : block.startsMidSentence ? "mt-1" : "mt-3";
			const isStitchedTail = Boolean(outgoingStitch && stitchTailId === block.id);
			const tailDisplay = isStitchedTail && outgoingStitch?.joinHyphenated ? trimTrailingHyphenFromRuns(block.runs, block.text) : {
				runs: block.runs,
				text: block.text
			};
			let stitchedHeadNode = null;
			if (isStitchedTail && outgoingStitch) {
				const nextP = outgoingStitch.nextPageNumber;
				const nextHead = outgoingStitch.headBlock;
				const nextPageAnnots = hydrateAnnots(outgoingStitch.positioned, outgoingStitch.embeddedAnnotations, outgoingStitch.rawVadeAnnots);
				const nextWordTracker = pacerEnabled ? {
					pageNumber: nextP,
					words: []
				} : void 0;
				const nextSearchTracker = trimmedQuery.length >= 2 ? {
					query: trimmedQuery,
					activeMatchIndex: outgoingStitch.activeSearchMatch && outgoingStitch.activeSearchMatch.pageNumber === nextP ? outgoingStitch.activeSearchMatch.matchIndexInPage : null,
					seenCount: 0,
					isNight,
					isEinkDark,
					isEinkLight
				} : void 0;
				stitchedHeadNode = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					!outgoingStitch.joinHyphenated && " ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-reflow-folio": "true",
						"data-testid": `reflow-peek-page-${nextP}`,
						onClick: (e) => {
							e.stopPropagation();
							onOpenLightbox({
								mode: "full-page",
								pageNumber: nextP,
								totalPages,
								kind: "page",
								title: `Original Page ${nextP}`
							});
						},
						title: `Peek original PDF page ${nextP}`,
						"aria-label": `Peek original PDF page ${nextP}`,
						className: "inline mx-1 px-1 py-0 rounded text-[10px] font-mono-num opacity-45 hover:opacity-95 hover:bg-current/10 select-none align-baseline transition-opacity",
						children: ["·p.", nextP]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"data-reflow-page": nextP,
						"data-reflow-block-id": nextHead.id,
						"data-reflow-block-text": nextHead.text,
						"data-reflow-stitched": "true",
						"data-reflow-join-hyphenated": outgoingStitch.joinHyphenated ? "true" : void 0,
						children: renderAnnotatedRuns(nextHead.runs, nextHead.text, nextPageAnnots, paperMode, onSelectAnnotation, bionicReading, pacerEnabled, nextWordTracker, nextSearchTracker, {
							blockYFraction: nextHead.yFraction,
							pageHeight: outgoingStitch.positioned?.pageHeight,
							blockId: nextHead.id,
							blockKind: nextHead.kind,
							calloutGroupId: nextHead.calloutGroupId
						})
					})
				] });
			}
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				dir: block.dir ?? "auto",
				"data-reflow-block-id": block.id,
				"data-reflow-block-text": block.text,
				className: `${pGap} break-words text-start ${block.dir === "rtl" ? "" : "hyphens-auto"}`,
				children: [renderAnnotatedRuns(tailDisplay.runs, tailDisplay.text, pageAnnotations, paperMode, onSelectAnnotation, bionicReading, pacerEnabled, wordTracker, searchTracker, {
					blockYFraction: block.yFraction,
					pageHeight,
					blockId: block.id,
					blockKind: block.kind,
					calloutGroupId: block.calloutGroupId
				}), stitchedHeadNode]
			}, block.id);
		};
		const nodes = [];
		let bIdx = 0;
		while (bIdx < visibleBlocks.length) {
			const blk = visibleBlocks[bIdx];
			if (blk.calloutGroupId) {
				const groupId = blk.calloutGroupId;
				const groupBlocks = [blk];
				let j = bIdx + 1;
				while (j < visibleBlocks.length && visibleBlocks[j].calloutGroupId === groupId) {
					groupBlocks.push(visibleBlocks[j]);
					j++;
				}
				const groupColor = adaptTextbookAccentColor(blk.calloutColor, paperMode);
				nodes.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
					"data-reflow-block-id": blk.id,
					"data-reflow-callout-group": "true",
					style: groupColor.bannerBg || groupColor.bannerBorder ? {
						...groupColor.bannerBg ? { backgroundColor: groupColor.bannerBg } : void 0,
						...groupColor.bannerBorder ? { borderColor: groupColor.bannerBorder } : void 0
					} : void 0,
					className: `mt-4 mb-1 rounded-xl border p-3.5 text-[0.94em] break-words ${isEinkDark ? "border-white bg-black" : isEinkLight ? "border-black bg-white" : isNight ? "border-[#334150] bg-[#182029]" : "vade-reflow-callout-paper"}`,
					children: groupBlocks.map((gb, gIdx) => renderSingleBlock(gb, gIdx > 0 ? groupBlocks[gIdx - 1].kind : void 0, true))
				}, groupId));
				bIdx = j;
			} else {
				const prevKind = bIdx > 0 ? visibleBlocks[bIdx - 1].kind : void 0;
				nodes.push(renderSingleBlock(blk, prevKind, false));
				bIdx++;
			}
		}
		return {
			nodes,
			words: wordTracker && !skippingHead ? wordTracker.words : pacerEnabled ? extractReflowPageWordTokens(entry.blocks) : EMPTY_REFLOW_WORDS
		};
	}, [
		entry,
		skipFirstBlockId,
		outgoingStitch,
		outgoingTableStitch,
		rawVadeAnnots,
		paperMode,
		bionicReading,
		pacerEnabled,
		searchQuery,
		activeSearchMatch,
		p,
		totalPages,
		isEinkDark,
		isEinkLight,
		isNight,
		onSelectAnnotation,
		onOpenLightbox,
		onSendCropToStudyNote,
		onCreateOcclusionFromCrop
	]);
	(0, import_react.useEffect)(() => {
		onPageWordsComputed(p, renderedContent.words, Boolean(entry && !entry.loading));
	}, [
		p,
		renderedContent.words,
		entry,
		onPageWordsComputed
	]);
	const firstBodyBlock = entry?.blocks.find((b) => b.kind !== "figure" && b.kind !== "table");
	const isSeamlessMidSentenceBreak = !openingTopic && prevEndedMidSentence && Boolean(firstBodyBlock?.startsMidSentence);
	const firstNoteAnnotation = (0, import_react.useMemo)(() => rawVadeAnnots.find((ann) => Boolean(ann.noteText?.trim())) ?? rawVadeAnnots[0] ?? null, [rawVadeAnnots]);
	const noteCount = (0, import_react.useMemo)(() => rawVadeAnnots.filter((ann) => Boolean(ann.noteText?.trim())).length, [rawVadeAnnots]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		ref: (el) => onRegisterNode(p, el),
		"data-reflow-page": p,
		"data-testid": `reflow-page-${p}`,
		className: `${hideTopFolio ? "space-y-3 -mt-3" : isSeamlessMidSentenceBreak ? "space-y-1.5" : "space-y-3"} min-w-0 [content-visibility:auto] [contain-intrinsic-size:auto_640px]`,
		children: [
			openingTopic && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderTopicDivider, {
				topic: openingTopic,
				paperMode,
				variant: "reflow",
				pageNumber: p
			}),
			hideTopFolio ? null : isSeamlessMidSentenceBreak ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				"data-reflow-folio": "true",
				className: "flex items-center justify-between gap-2 py-0.5 text-[10px] font-mono-num opacity-55",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "whitespace-nowrap",
						children: [
							"· p. ",
							p,
							" (continued)"
						]
					}), rawVadeAnnots.length > 0 && firstNoteAnnotation && onSelectAnnotation && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-testid": `reflow-page-annot-parity-${p}`,
						onClick: (e) => {
							e.stopPropagation();
							onSelectAnnotation(firstNoteAnnotation, { autoEditNote: false });
						},
						"aria-label": `View ${rawVadeAnnots.length} annotation${rawVadeAnnots.length === 1 ? "" : "s"} on page ${p}`,
						className: "inline-flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-current/10 transition-colors",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StickyNote, {
							className: "w-3 h-3 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: rawVadeAnnots.length })]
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
					className: "inline-flex items-center gap-1 px-2 py-0.5 rounded hover:bg-current/10 transition-colors",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
						className: "w-3 h-3 shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Peek" })]
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				"data-reflow-folio": "true",
				className: `flex items-center justify-between gap-3 pt-2 border-t ${mutedClass}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 min-w-0 text-[11px] font-mono-num tracking-wide",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "whitespace-nowrap",
							children: [
								"Page ",
								p,
								" of ",
								totalPages
							]
						}),
						entry?.hasScannedFallback && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate opacity-80",
							children: "· Scanned page"
						}),
						entry?.hydratingVisuals && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate opacity-60",
							children: "· Formatting visuals…"
						}),
						rawVadeAnnots.length > 0 && firstNoteAnnotation && onSelectAnnotation && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": `reflow-page-annot-parity-${p}`,
							onClick: (e) => {
								e.stopPropagation();
								onSelectAnnotation(firstNoteAnnotation, { autoEditNote: false });
							},
							title: noteCount > 0 ? `${rawVadeAnnots.length} highlights · ${noteCount} margin note${noteCount === 1 ? "" : "s"}` : `${rawVadeAnnots.length} highlight${rawVadeAnnots.length === 1 ? "" : "s"} synced with Page View`,
							className: "inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-current/25 hover:bg-current/10 transition-colors whitespace-nowrap shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StickyNote, {
								className: "w-3 h-3 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: noteCount > 0 ? `${rawVadeAnnots.length} · ${noteCount} note${noteCount === 1 ? "" : "s"}` : `${rawVadeAnnots.length}` })]
						})
					]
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
					className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] px-3 py-1 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vade-accent-text)] ${isEinkDark ? "border-white text-white hover:bg-white hover:text-black" : isEinkLight ? "border-black text-black hover:bg-black hover:text-white" : isNight ? "border-[#2B3540] text-slate-300 hover:bg-[#1A212A] hover:text-white" : "border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`,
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
					"Extracting text for page ",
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
			}) : entry.blocks.length === 0 ? entry.hydratingVisuals ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 py-8 text-xs opacity-70",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin" }),
					"Rendering scanned page ",
					p,
					"…"
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs italic opacity-65 py-4",
				children: [
					"No selectable text or figures detected on page ",
					p,
					". Use Peek Page or switch back to Page View to inspect layout."
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "min-w-0",
				children: renderedContent.nodes
			})
		]
	});
});
ReflowPageSection.displayName = "ReflowPageSection";
// src/components/reader/ReflowTypographyBar.tsx
/**
* Memoized compact Reading Mode typography bar so high-frequency selection,
* scroll, and TTS updates inside ReaderReflowView skip re-rendering controls.
*/
var ReflowTypographyBar = import_react.memo(({ tool, fontSize, fontFamily, lineSpacing, seamlessFlow, isEinkDark, isEinkLight, isNight, toolbarBgClass, onDecreaseFontSize, onIncreaseFontSize, onToggleFontFamily, onCycleLineSpacing, onToggleSeamlessFlow }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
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
						onClick: onDecreaseFontSize,
						"aria-label": "Decrease reading font size",
						className: "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] min-w-[34px] px-2 flex items-center justify-center hover:bg-current/10",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { className: "w-3.5 h-3.5" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "px-2 py-0.5 font-mono-num text-[11px] font-medium",
						children: [fontSize, "px"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-testid": "reflow-font-inc",
						onClick: onIncreaseFontSize,
						"aria-label": "Increase reading font size",
						className: "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] min-w-[34px] px-2 flex items-center justify-center hover:bg-current/10",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5" })
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				"data-testid": "reflow-font-family-btn",
				onClick: onToggleFontFamily,
				className: "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] rounded-lg border border-current/25 px-3 py-1 text-[11px] font-medium hover:bg-current/10 whitespace-nowrap",
				title: "Switch font family",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Type, { className: "w-3 h-3" }), fontFamily === "serif" ? "Serif" : "Sans"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				"data-testid": "reflow-spacing-btn",
				onClick: onCycleLineSpacing,
				className: "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] rounded-lg border border-current/25 px-3 py-1 text-[11px] font-medium hover:bg-current/10 capitalize whitespace-nowrap",
				title: "Cycle line spacing",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextAlignJustify, { className: "w-3 h-3" }), lineSpacing]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				"data-testid": "reflow-seamless-flow-btn",
				"aria-pressed": seamlessFlow,
				onClick: onToggleSeamlessFlow,
				className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] rounded-lg border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${seamlessFlow ? isEinkDark ? "border-white bg-white text-black" : isEinkLight ? "border-black bg-black text-white" : isNight ? "border-[var(--vade-pacer-night-accent,#4DA897)]/60 bg-[var(--vade-pacer-night-accent,#4DA897)]/15 text-[var(--vade-pacer-night-accent,#7CD0BF)]" : "border-[var(--vade-accent-border)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)]" : "border-current/25 hover:bg-current/10 opacity-80"}`,
				title: seamlessFlow ? "Seamless cross-page paragraph flow ON" : "Show visual breaks at every page boundary",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
					className: "w-3 h-3 shrink-0",
					"aria-hidden": "true"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seamlessFlow ? "Flow" : "Breaks" })]
			})
		]
	})]
}));
ReflowTypographyBar.displayName = "ReflowTypographyBar";
// src/components/reader/ReaderReflowView.tsx
var UnifiedMarkdownEditor = (0, import_react.lazy)(() => __vitePreload(() => import("./UnifiedMarkdownEditor-D3gHnwqK.js").then((m) => ({ default: m.UnifiedMarkdownEditor })), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36])));
var EMPTY_REFLOW_TOPICS = [];
var EMPTY_REFLOW_PAGE_ANNOTS = [];
var REFLOW_FONT_SIZE_KEY = "vade_reflow_font_size";
var REFLOW_FONT_FAMILY_KEY = "vade_reflow_font_family";
var REFLOW_LINE_SPACING_KEY = "vade_reflow_line_spacing";
var REFLOW_SEAMLESS_FLOW_KEY = "vade_reflow_seamless_pages";
var MAX_CACHED_REFLOW_PAGES = 28;
var REFLOW_LONG_PRESS_MS = 320;
var REFLOW_LONG_PRESS_MOVE_SLOP_PX = 10;
var REFLOW_DOUBLE_TAP_MS = 320;
var REFLOW_DOUBLE_TAP_RADIUS_PX = 44;
/**
* Responsive single-column EPUB-like Reading Mode (Text Reflow).
* Dynamically extracts semantic paragraphs, headings, lists, callouts, and cropped
* inline figures/tables from the active PDF window with full two-way annotation sync.
*/
var ReaderReflowView = import_react.memo(({ pdfDoc, bookId, bookTitle, totalPages, currentPage, paperMode, topics = EMPTY_REFLOW_TOPICS, annotations, tool, highlightColor, bionicReading, wordPacer, wordHighlightStyle = "pill", sentenceTrack = true, spotlightActive = false, pacerActivePage = null, pacerActiveWordIndex = null, pacerFocusNonce = 0, pacerCursorStore, chromeVisible = true, searchQuery, activeSearchMatch = null, onSelectHighlightColor, onVisiblePageChange, onToggleChrome, onOpenPageInLayout, onCreateAnnotationFromReflow, onSelectAnnotation, onCreateCardFromText, onSendToStudyNote, onCompareAcrossBooks, onListenSelection, isSpeakingSelection = false, onCopyPassage, onSelectionActiveChange, onTypographyChange, onPacerPageWordsChange, onPacerSelectWord, onSendCropToStudyNote, onCreateOcclusionFromCrop }) => {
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
	const activeSpotlightNodesRef = (0, import_react.useRef)([]);
	const pacerActiveWordIndexRef = (0, import_react.useRef)(pacerActiveWordIndex);
	pacerActiveWordIndexRef.current = pacerActiveWordIndex;
	const typographyAnchorRef = (0, import_react.useRef)(null);
	const prependAnchorRef = (0, import_react.useRef)(null);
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
	const [seamlessFlow, setSeamlessFlow] = (0, import_react.useState)(() => {
		try {
			return localStorage.getItem(REFLOW_SEAMLESS_FLOW_KEY) === "false" ? false : true;
		} catch {
			return true;
		}
	});
	const [windowRange, setWindowRange] = (0, import_react.useState)(() => ({
		start: Math.max(1, currentPage),
		end: Math.min(totalPages, currentPage + 3)
	}));
	const [cacheVersion, setCacheVersion] = (0, import_react.useState)(0);
	const [selectionPrompt, setSelectionPrompt] = (0, import_react.useState)(null);
	const reflowSelectionBarRef = (0, import_react.useRef)(null);
	const reflowNoteInputRef = (0, import_react.useRef)(null);
	const [showReflowNoteComposer, setShowReflowNoteComposer] = (0, import_react.useState)(false);
	const [reflowNoteDraft, setReflowNoteDraft] = (0, import_react.useState)("");
	const { visualWidth, visualHeight, visualOffsetTop, safeAreaTop, bottomInset, isCompactLandscape, isKeyboardOpen } = useKeyboardViewport();
	const reflowTopClearance = isKeyboardOpen ? 8 : chromeVisible ? 62 : 12;
	const reflowBottomClearance = isKeyboardOpen ? 8 : wordPacer?.enabled ? chromeVisible ? 136 : 82 : chromeVisible ? 72 : 16;
	const { manualCoords: reflowBarManualCoords, isDragging: isReflowBarDragging, handleDragPointerDown: handleReflowBarDragPointerDown, resetPosition: resetReflowBarPosition } = useFloatingWindowDrag({
		containerRef: reflowSelectionBarRef,
		isOpen: Boolean(selectionPrompt && tool === "read"),
		resetKey: selectionPrompt ? `${selectionPrompt.pageNumber}:${selectionPrompt.text}` : "",
		viewport: {
			visualWidth,
			visualHeight,
			visualOffsetTop,
			safeAreaTop,
			isKeyboardOpen
		},
		margin: 8,
		topClearance: reflowTopClearance,
		bottomClearance: reflowBottomClearance
	});
	(0, import_react.useEffect)(() => {
		setShowReflowNoteComposer(false);
		setReflowNoteDraft("");
	}, [selectionPrompt?.pageNumber, selectionPrompt?.text]);
	(0, import_react.useEffect)(() => {
		if (showReflowNoteComposer) window.setTimeout(() => reflowNoteInputRef.current?.focus(), 20);
	}, [showReflowNoteComposer, isCompactLandscape]);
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
			localStorage.setItem(REFLOW_SEAMLESS_FLOW_KEY, seamlessFlow ? "true" : "false");
		} catch {}
	}, [
		fontSize,
		fontFamily,
		lineSpacing,
		seamlessFlow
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
		const existing = cacheRef.current.get(pageNum);
		if (existing && !existing.hydratingVisuals || inflightRef.current.has(pageNum)) return;
		const targetDoc = pdfDoc;
		inflightRef.current.add(pageNum);
		try {
			const topicTitle = findTopicForPage(topics, pageNum)?.title;
			const textFirst = await extractPdfPageReflowTextContent(targetDoc, pageNum, bookId, {
				bookTitle,
				topicTitle
			});
			if (activeDocRef.current !== targetDoc) return;
			cacheRef.current.set(pageNum, {
				pageNumber: pageNum,
				blocks: textFirst.blocks,
				hasScannedFallback: false,
				positioned: textFirst.positioned,
				embeddedAnnotations: textFirst.embeddedAnnotations,
				hydratingVisuals: true
			});
			setCacheVersion((v) => v + 1);
			const res = await extractPdfPageReflowContent(targetDoc, pageNum, bookId, {
				bookTitle,
				topicTitle,
				preExtracted: {
					positioned: textFirst.positioned,
					embeddedAnnotations: textFirst.embeddedAnnotations
				}
			});
			if (activeDocRef.current !== targetDoc) return;
			if (pageNum < lastProgrammaticPageRef.current && !typographyAnchorRef.current) {
				const scroller = scrollContainerRef.current;
				if (scroller) {
					const containerTop = scroller.getBoundingClientRect().top;
					const blocks = scroller.querySelectorAll("[data-reflow-block-id]");
					for (const el of blocks) {
						const rect = el.getBoundingClientRect();
						if (rect.bottom > containerTop + 8) {
							const blockId = el.dataset.reflowBlockId;
							if (blockId) typographyAnchorRef.current = {
								blockId,
								offsetTop: rect.top - containerTop
							};
							break;
						}
					}
				}
			}
			const cache = cacheRef.current;
			cache.set(pageNum, {
				pageNumber: pageNum,
				blocks: res.blocks,
				hasScannedFallback: res.hasScannedFallback,
				positioned: res.positioned,
				embeddedAnnotations: res.embeddedAnnotations,
				hydratingVisuals: false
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
				hydratingVisuals: false,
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
				if (!(Boolean(wordPacer?.enabled) && activePacerPage === currentPage && activeWordIdx !== null && Boolean(contentWrapperRef.current?.querySelector(`[data-pacer-page="${currentPage}"][data-pacer-word-idx="${activeWordIdx}"]`)))) node.scrollIntoView({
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
	const commitReflowAnnotation = (0, import_react.useCallback)((pageNum, kind, color, text, contextText, openNoteEditor = false, noteText, pageSegments) => {
		if (!onCreateAnnotationFromReflow) return;
		const validSegments = (pageSegments ?? []).filter((s) => s.text.trim().length >= 2);
		if (validSegments.length > 1) {
			const resolvedSegments = validSegments.map((seg) => {
				const entry = cacheRef.current.get(seg.pageNumber);
				const rects = entry?.positioned ? matchSelectedTextToPdfRects(entry.positioned, seg.text, seg.contextText) : [];
				return {
					pageNumber: seg.pageNumber,
					selectedText: seg.text,
					rects
				};
			});
			onCreateAnnotationFromReflow({
				pageNumber: resolvedSegments[0].pageNumber,
				kind,
				color,
				selectedText: text,
				rects: resolvedSegments[0].rects,
				noteText: noteText?.trim() || void 0,
				openNoteEditor,
				segments: resolvedSegments
			});
			clearCustomSelection();
			return;
		}
		const targetPage = validSegments[0]?.pageNumber ?? pageNum;
		const targetText = validSegments[0]?.text ?? text;
		const targetContext = validSegments[0]?.contextText ?? contextText;
		const entry = cacheRef.current.get(targetPage);
		onCreateAnnotationFromReflow({
			pageNumber: targetPage,
			kind,
			color,
			selectedText: targetText,
			rects: entry?.positioned ? matchSelectedTextToPdfRects(entry.positioned, targetText, targetContext) : [],
			noteText: noteText?.trim() || void 0,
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
			if (parentEl.closest("button, a, input, textarea, figure, [data-reflow-table-chrome], [data-reflow-folio], [data-reflow-selection-handle]")) continue;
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
			const sliced = extractReflowPageSlicesFromRange(range, scrollContainerRef.current ?? wrapper, startWord.pageNumber);
			const text = sliced.combinedText || normalizeReflowSelectedText(range.toString());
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
				pageNumber: sliced.slices[0]?.pageNumber ?? startWord.pageNumber,
				text,
				contextText: startWord.contextText ?? endWord.contextText,
				pageSegments: sliced.slices.length > 0 ? sliced.slices : void 0,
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
	const captureTypographyAnchor = (0, import_react.useCallback)(() => {
		const container = scrollContainerRef.current;
		if (!container) return;
		const containerTop = container.getBoundingClientRect().top;
		const blocks = container.querySelectorAll("[data-reflow-block-id]");
		for (const el of blocks) {
			const rect = el.getBoundingClientRect();
			if (rect.bottom > containerTop + 8) {
				const blockId = el.dataset.reflowBlockId;
				if (blockId) typographyAnchorRef.current = {
					blockId,
					offsetTop: rect.top - containerTop
				};
				break;
			}
		}
	}, []);
	(0, import_react.useLayoutEffect)(() => {
		const anchor = typographyAnchorRef.current;
		const container = scrollContainerRef.current;
		if (!anchor || !container) return;
		typographyAnchorRef.current = null;
		const target = container.querySelector(`[data-reflow-block-id="${anchor.blockId}"]`);
		if (!target) return;
		const containerTop = container.getBoundingClientRect().top;
		const delta = target.getBoundingClientRect().top - containerTop - anchor.offsetTop;
		if (Math.abs(delta) > 1) {
			ignoreObserverUntilRef.current = Date.now() + 200;
			container.scrollTop += delta;
		}
	}, [
		fontSize,
		fontFamily,
		lineSpacing,
		cacheVersion
	]);
	(0, import_react.useLayoutEffect)(() => {
		const prepend = prependAnchorRef.current;
		const container = scrollContainerRef.current;
		if (!prepend || !container) return;
		prependAnchorRef.current = null;
		const heightDelta = container.scrollHeight - prepend.prevScrollHeight;
		if (heightDelta > 0) {
			ignoreObserverUntilRef.current = Date.now() + 260;
			container.scrollTop = prepend.prevScrollTop + heightDelta;
		}
	}, [windowRange.start, cacheVersion]);
	(0, import_react.useEffect)(() => {
		if (!activeSearchMatch || !searchQuery?.trim()) return;
		const container = scrollContainerRef.current;
		if (!container) return;
		const activeEl = container.querySelector(`[data-reflow-page="${activeSearchMatch.pageNumber}"] [data-reflow-search-active="true"]`) ?? container.querySelector(`[data-reflow-page="${activeSearchMatch.pageNumber}"] [data-reflow-search-match="true"]`);
		if (!activeEl) return;
		const raf = window.requestAnimationFrame(() => {
			ignoreObserverUntilRef.current = Date.now() + 450;
			activeEl.scrollIntoView({
				behavior: (paperMode === "eink" || paperMode === "eink-dark") && isStrictEinkActiveInDom() ? "auto" : "smooth",
				block: "center"
			});
		});
		return () => window.cancelAnimationFrame(raf);
	}, [
		activeSearchMatch,
		searchQuery,
		cacheVersion,
		windowRange.start,
		windowRange.end,
		paperMode
	]);
	(0, import_react.useEffect)(() => {
		const container = scrollContainerRef.current;
		if (!container) return;
		const handleTouchMove = (e) => {
			if (isCustomDraggingRef.current) e.preventDefault();
		};
		const handleScroll = () => {
			cancelPendingReflowLongPress();
			if (container.scrollTop < 140 && windowRange.start > 1 && !prependAnchorRef.current && Date.now() >= ignoreObserverUntilRef.current) {
				prependAnchorRef.current = {
					prevScrollHeight: container.scrollHeight,
					prevScrollTop: container.scrollTop
				};
				setWindowRange((prev) => ({
					start: Math.max(1, prev.start - 2),
					end: prev.end
				}));
			}
		};
		container.addEventListener("touchmove", handleTouchMove, { passive: false });
		container.addEventListener("scroll", handleScroll, { passive: true });
		return () => {
			container.removeEventListener("touchmove", handleTouchMove);
			container.removeEventListener("scroll", handleScroll);
		};
	}, [cancelPendingReflowLongPress, windowRange.start]);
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
			contextText: latestSnapshot.contextText,
			pageSegments: latestSnapshot.pageSegments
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
				commitReflowAnnotation(latestSnapshot.pageNumber, kind, highlightColor, latestSnapshot.text, latestSnapshot.contextText, false, void 0, latestSnapshot.pageSegments);
				return;
			}
			if (latestSnapshot) {
				setCustomSelection(latestSnapshot);
				setSelectionPrompt({
					pageNumber: latestSnapshot.pageNumber,
					text: latestSnapshot.text,
					contextText: latestSnapshot.contextText,
					pageSegments: latestSnapshot.pageSegments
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
		const anchorClientY = wrapRect.top + (handleAnchor.yTop + handleAnchor.yBottom) * .5;
		const grabOffsetY = computeGrabOffsetY(anchorClientY, e.clientY, 44);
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
		if (e.target?.closest("button, a, input, textarea, figure, [data-reflow-table-chrome], [data-reflow-folio], [data-reflow-selection-handle]")) return;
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
						contextText: snap.contextText,
						pageSegments: snap.pageSegments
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
		const sliced = extractReflowPageSlicesFromRange(range, container, detectedPage);
		const text = sliced.combinedText || normalizeReflowSelectedText(sel.toString());
		if (text.length < 2) return null;
		return {
			pageNumber: sliced.slices[0]?.pageNumber ?? detectedPage,
			text,
			contextText: sliced.slices[0]?.contextText ?? contextText,
			pageSegments: sliced.slices.length > 0 ? sliced.slices : void 0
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
			commitReflowAnnotation(draft.pageNumber, tool, highlightColor, draft.text, draft.contextText, false, void 0, draft.pageSegments);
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
	const handleDecreaseFontSize = (0, import_react.useCallback)(() => {
		captureTypographyAnchor();
		setFontSize((s) => Math.max(14, s - 1));
	}, [captureTypographyAnchor]);
	const handleIncreaseFontSize = (0, import_react.useCallback)(() => {
		captureTypographyAnchor();
		setFontSize((s) => Math.min(26, s + 1));
	}, [captureTypographyAnchor]);
	const handleToggleFontFamily = (0, import_react.useCallback)(() => {
		captureTypographyAnchor();
		setFontFamily((f) => f === "serif" ? "sans" : "serif");
	}, [captureTypographyAnchor]);
	const handleToggleSeamlessFlow = (0, import_react.useCallback)(() => {
		captureTypographyAnchor();
		setSeamlessFlow((v) => !v);
	}, [captureTypographyAnchor]);
	const cycleLineSpacing = (0, import_react.useCallback)(() => {
		captureTypographyAnchor();
		setLineSpacing((prev) => prev === "compact" ? "normal" : prev === "normal" ? "airy" : "compact");
	}, [captureTypographyAnchor]);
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
			accent: isEinkDark ? "#FFFFFF" : isEinkLight ? "#000000" : isNight ? "var(--vade-pacer-night-accent, #5EEAD4)" : "var(--vade-pacer-paper-accent, #1E4D45)",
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
	const glidingHighlightRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		return () => {
			glidingHighlightRef.current?.destroy();
			glidingHighlightRef.current = null;
		};
	}, []);
	(0, import_react.useEffect)(() => {
		if (!glidingHighlightRef.current) glidingHighlightRef.current = createGlidingHighlightController();
		const applyGlowAndFollow = (allowScroll = true) => {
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
			for (const prevSpot of activeSpotlightNodesRef.current) prevSpot.removeAttribute("data-speech-spotlight-focus");
			activeSpotlightNodesRef.current = [];
			const wrapperEl = contentWrapperRef.current;
			if (!pacerEnabled || activePage == null || activeWordIdx == null) {
				glidingHighlightRef.current?.clear();
				return;
			}
			const pageEl = pageNodeRefs.current.get(activePage);
			if (!wrapperEl && !pageEl) {
				glidingHighlightRef.current?.clear();
				return;
			}
			const words = pageWordsMapRef.current.get(activePage) ?? [];
			const activeIndices = resolveReadableWordRange(words, activeWordIdx, pacerChunkSize);
			const nextNodes = [];
			for (const idx of activeIndices) {
				const span = wrapperEl?.querySelector(`[data-pacer-page="${activePage}"][data-pacer-word-idx="${idx}"]`) ?? pageEl?.querySelector(`[data-pacer-word-idx="${idx}"]`);
				if (span) {
					span.setAttribute("data-pacer-active", "true");
					nextNodes.push(span);
				}
			}
			activeGlowNodesRef.current = nextNodes;
			const sentenceNodes = [];
			if (sentenceTrack && nextNodes.length > 0 && wrapperEl) {
				const sentenceIndices = resolveSentenceWordRange(words, activeWordIdx);
				for (const idx of sentenceIndices) {
					const span = wrapperEl.querySelector(`[data-pacer-page="${activePage}"][data-pacer-word-idx="${idx}"]`) ?? pageEl?.querySelector(`[data-pacer-word-idx="${idx}"]`);
					if (span) sentenceNodes.push(span);
				}
			}
			glidingHighlightRef.current?.sync({
				hostEl: wrapperEl ?? null,
				activeElements: nextNodes,
				sentenceElements: sentenceNodes,
				paperMode,
				highlightStyle: wordHighlightStyle,
				sentenceTrack
			});
			const lead = nextNodes[0];
			if (spotlightActive && lead) {
				const spotTargets = [];
				const activeBlock = lead.closest("[data-reflow-block-id]");
				if (activeBlock) {
					activeBlock.setAttribute("data-speech-spotlight-focus", "true");
					spotTargets.push(activeBlock);
				}
				const activeCalloutGroup = lead.closest("[data-reflow-callout-group=\"true\"]");
				if (activeCalloutGroup && activeCalloutGroup !== activeBlock) {
					activeCalloutGroup.setAttribute("data-speech-spotlight-focus", "true");
					spotTargets.push(activeCalloutGroup);
				}
				activeSpotlightNodesRef.current = spotTargets;
			}
			const scroller = scrollContainerRef.current;
			if (allowScroll && lead && scroller) {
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
						behavior: (isEinkLight || isEinkDark) && isStrictEinkActiveInDom() || jumpDist > viewRect.height * 1.1 ? "auto" : "smooth"
					});
				}
			}
		};
		const handleCursorTick = () => applyGlowAndFollow(true);
		handleCursorTick();
		const unsubCursor = pacerCursorStore ? pacerCursorStore.subscribe(handleCursorTick) : void 0;
		let ro = null;
		if (pacerEnabled && contentWrapperRef.current && typeof ResizeObserver !== "undefined") {
			ro = new ResizeObserver(() => applyGlowAndFollow(false));
			ro.observe(contentWrapperRef.current);
		}
		return () => {
			unsubCursor?.();
			ro?.disconnect();
		};
	}, [
		pacerEnabled,
		spotlightActive,
		wordHighlightStyle,
		sentenceTrack,
		paperMode,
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
		"data-pacer-highlight-style": wordHighlightStyle,
		"data-bionic-dim": bionicReading?.enabled && bionicReading.dimSuffix ? "true" : "false",
		"data-native-custom-selection": nativeAndroid ? "true" : "false",
		className: `flex-1 flex flex-col min-h-0 min-w-0 w-full overflow-hidden ${surfaceClass}`,
		children: [
			chromeVisible && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReflowTypographyBar, {
				tool,
				fontSize,
				fontFamily,
				lineSpacing,
				seamlessFlow,
				isEinkDark,
				isEinkLight,
				isNight,
				toolbarBgClass,
				onDecreaseFontSize: handleDecreaseFontSize,
				onIncreaseFontSize: handleIncreaseFontSize,
				onToggleFontFamily: handleToggleFontFamily,
				onCycleLineSpacing: cycleLineSpacing,
				onToggleSeamlessFlow: handleToggleSeamlessFlow
			}),
			selectionPrompt && tool === "read" && (onCreateAnnotationFromReflow || onCreateCardFromText || onSendToStudyNote) && (() => {
				const useCompactLandscapeNote = showReflowNoteComposer && isCompactLandscape;
				const secondaryBtnClass = "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded-lg bg-[var(--vade-surface-subtle)] hover:bg-[var(--vade-surface-hover)] text-[var(--vade-ink)] border border-[var(--vade-border)] eink:bg-white eink:border-black eink:text-black eink:hover:bg-black eink:hover:text-white eink-dark:bg-black eink-dark:border-white eink-dark:text-white eink-dark:hover:bg-white eink-dark:hover:text-black text-xs font-medium whitespace-nowrap shrink-0 transition-colors";
				const activeBtnClass = "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded-lg bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] border border-[var(--vade-accent-border)] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors";
				const primaryBtnClass = "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] px-3.5 py-1.5 rounded-lg bg-[var(--vade-accent)] hover:bg-[var(--vade-accent-hover)] text-[var(--vade-on-accent)] border border-transparent eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors";
				const subtleChipClass = "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center justify-center gap-1 min-h-[32px] px-3 py-1 rounded-lg bg-[var(--vade-surface-subtle)] hover:bg-[var(--vade-surface-hover)] text-[var(--vade-ink)] border border-[var(--vade-border)] eink:bg-white eink:border-black eink:text-black eink:hover:bg-black eink:hover:text-white eink-dark:bg-black eink-dark:border-white eink-dark:text-white eink-dark:hover:bg-white eink-dark:hover:text-black text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors";
				const handleSaveReflowNote = (e) => {
					e?.preventDefault();
					const cleaned = reflowNoteDraft.trim();
					commitReflowAnnotation(selectionPrompt.pageNumber, "highlight", highlightColor, selectionPrompt.text, selectionPrompt.contextText, false, cleaned || void 0, selectionPrompt.pageSegments);
					setShowReflowNoteComposer(false);
					setReflowNoteDraft("");
				};
				const handleSendReflowDraftToStudyNote = () => {
					if (!onSendToStudyNote) return;
					const entry = cacheRef.current.get(selectionPrompt.pageNumber);
					const rects = entry?.positioned ? matchSelectedTextToPdfRects(entry.positioned, selectionPrompt.text, selectionPrompt.contextText) : [];
					const cleaned = reflowNoteDraft.trim();
					onSendToStudyNote(selectionPrompt.pageNumber, selectionPrompt.text, rects, cleaned || void 0);
					setShowReflowNoteComposer(false);
					setReflowNoteDraft("");
					clearCustomSelection();
				};
				const positionStyle = reflowBarManualCoords ? {
					left: `${reflowBarManualCoords.left}px`,
					top: `${reflowBarManualCoords.top}px`
				} : isKeyboardOpen ? {
					bottom: `${bottomInset + 8}px`,
					left: "50%",
					transform: "translateX(-50%)"
				} : void 0;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					ref: reflowSelectionBarRef,
					"data-testid": "reflow-selection-bar",
					"data-floating-moved": reflowBarManualCoords ? "true" : "false",
					"data-dragging-hidden": isCustomDragging ? "true" : "false",
					onClick: (e) => e.stopPropagation(),
					onPointerDown: (e) => e.stopPropagation(),
					style: positionStyle,
					className: `fixed z-50 ${useCompactLandscapeNote ? "w-[min(680px,calc(100vw-16px))] px-3 py-2" : showReflowNoteComposer ? "w-[min(32rem,calc(100vw-16px))] px-3 pt-1.5 pb-2.5" : "max-w-[calc(100vw-16px)] px-3 pt-1.5 pb-2.5"} vade-vv-modal-max-h overflow-y-auto overscroll-contain flex flex-col gap-1.5 rounded-2xl bg-[var(--vade-surface-card)]/96 eink:bg-white eink-dark:bg-black text-[var(--vade-ink)] eink:text-black eink-dark:text-white border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white shadow-xl eink:shadow-none eink-dark:shadow-none backdrop-blur-md vade-popover-in ${isReflowBarDragging ? "transition-none select-none" : "transition-[opacity,transform] duration-120 ease-out"} ${positionStyle ? "" : pacerEnabled ? chromeVisible ? "bottom-[calc(132px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] left-1/2 -translate-x-1/2" : "bottom-[calc(78px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] left-1/2 -translate-x-1/2" : chromeVisible ? "bottom-[calc(68px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] left-1/2 -translate-x-1/2" : "bottom-[calc(16px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] left-1/2 -translate-x-1/2"} ${isCustomDragging ? "opacity-0 translate-y-1.5 pointer-events-none" : "opacity-100 translate-y-0"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						role: "group",
						"aria-label": "Drag to move floating selection window",
						title: "Drag to move window (double-tap to reset position)",
						"data-testid": "reflow-selection-drag-handle",
						onPointerDown: handleReflowBarDragPointerDown,
						onDoubleClick: resetReflowBarPosition,
						className: "flex flex-col gap-1 cursor-grab active:cursor-grabbing touch-none select-none",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex justify-center pt-0.5",
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-9 h-1 rounded-full bg-[var(--vade-border-strong)] eink:bg-black eink-dark:bg-white opacity-70" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2 min-w-0",
							children: [useCompactLandscapeNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 min-w-0 flex-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GripHorizontal, {
										className: "w-3.5 h-3.5 text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white shrink-0",
										"aria-hidden": "true"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setShowReflowNoteComposer(false),
										"aria-label": "Back to selection actions",
										className: subtleChipClass,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Actions" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-[var(--vade-ink-muted)] eink:text-neutral-800 eink-dark:text-neutral-300 truncate min-w-0",
										children: selectionPrompt.text
									})
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GripHorizontal, {
									className: "w-3.5 h-3.5 text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white shrink-0 mr-0.5",
									"aria-hidden": "true"
								}), Object.keys(HIGHLIGHT_STYLES).map((col) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"data-testid": `reflow-select-color-${col}`,
									"aria-label": `Highlight in ${HIGHLIGHT_STYLES[col].label}`,
									onClick: () => {
										onSelectHighlightColor(col);
										commitReflowAnnotation(selectionPrompt.pageNumber, "highlight", col, selectionPrompt.text, selectionPrompt.contextText, false, void 0, selectionPrompt.pageSegments);
									},
									className: `w-6 h-6 sm:w-7 sm:h-7 rounded-full ${HIGHLIGHT_STYLES[col].swatch} border border-black/15 dark:border-white/20 eink:border-black/60 eink-dark:border-white/70 transition-transform ${highlightColor === col ? "ring-2 ring-[var(--vade-ink)] ring-offset-2 ring-offset-[var(--vade-surface-card)] eink:ring-black eink:ring-offset-white eink-dark:ring-white eink-dark:ring-offset-black scale-105" : "opacity-85 hover:opacity-100 hover:scale-105"}`
								}, col))]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5 shrink-0",
								children: [useCompactLandscapeNote && Object.keys(HIGHLIGHT_STYLES).map((col) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"data-testid": `reflow-select-color-${col}`,
									"aria-label": `Select ${HIGHLIGHT_STYLES[col].label} highlight color`,
									onClick: () => onSelectHighlightColor(col),
									className: `w-5 h-5 rounded-full ${HIGHLIGHT_STYLES[col].swatch} border border-black/15 dark:border-white/20 transition-transform ${highlightColor === col ? "ring-2 ring-[var(--vade-ink)] ring-offset-1 ring-offset-[var(--vade-surface-card)] eink:ring-black eink:ring-offset-white eink-dark:ring-white eink-dark:ring-offset-black scale-110" : "opacity-80 hover:opacity-100"}`
								}, col)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-label": "Dismiss selection toolbar",
									onClick: clearCustomSelection,
									className: "relative before:content-[''] before:absolute before:-inset-1 min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[var(--vade-ink-muted)] hover:text-[var(--vade-ink)] hover:bg-[var(--vade-surface-hover)] eink:text-black eink:hover:bg-neutral-100 eink-dark:text-white eink-dark:hover:bg-neutral-900 shrink-0 transition-colors",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
								})]
							})]
						})]
					}), useCompactLandscapeNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleSaveReflowNote,
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
							fallback: null,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UnifiedMarkdownEditor, {
								editorKey: `reflow-sel-${selectionPrompt.text.slice(0, 32)}`,
								density: "floating",
								defaultMode: "edit",
								value: reflowNoteDraft,
								onChange: setReflowNoteDraft,
								textareaRef: reflowNoteInputRef,
								autoFocus: true,
								rows: 2,
								onSubmitShortcut: () => handleSaveReflowNote(),
								testIdPrefix: "reflow-note-md",
								placeholder: "Write note or clinical pearl (/ for templates & callouts)…"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-end gap-1.5",
							children: [onSendToStudyNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": "reflow-select-cite",
								"aria-label": "Send note and citation to Study Note",
								onClick: handleSendReflowDraftToStudyNote,
								className: `${subtleChipClass} min-h-[34px]`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
									className: "w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-current eink-dark:text-current shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Study Note" })]
							}), onCreateAnnotationFromReflow && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "submit",
								"data-testid": "reflow-save-note-btn",
								className: `${primaryBtnClass} justify-center min-h-[34px]`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Save Note" })]
							})]
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: showReflowNoteComposer ? "flex items-center gap-1.5 flex-nowrap overflow-x-auto overscroll-x-contain vade-no-scrollbar py-0.5" : "flex items-center gap-1.5 flex-wrap",
						children: [
							onCreateAnnotationFromReflow && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": "reflow-select-underline",
								onClick: () => commitReflowAnnotation(selectionPrompt.pageNumber, "underline", highlightColor, selectionPrompt.text, selectionPrompt.contextText, false, void 0, selectionPrompt.pageSegments),
								className: secondaryBtnClass,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Underline, {
									className: "w-3.5 h-3.5 text-sky-600 dark:text-sky-400 eink:text-current eink-dark:text-current shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Underline" })]
							}),
							(onCreateAnnotationFromReflow || onSendToStudyNote) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": "reflow-select-note",
								"aria-expanded": showReflowNoteComposer,
								onClick: () => setShowReflowNoteComposer((open) => !open),
								className: showReflowNoteComposer ? activeBtnClass : secondaryBtnClass,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StickyNote, {
									className: "w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-current eink-dark:text-current shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "+ Note" })]
							}),
							onCreateCardFromText && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": "reflow-select-card",
								onClick: () => {
									onCreateCardFromText(selectionPrompt.pageNumber, selectionPrompt.text);
									clearCustomSelection();
								},
								className: primaryBtnClass,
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
								className: secondaryBtnClass,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Library, {
									className: "w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-current eink-dark:text-current shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Compare" })]
							}),
							onListenSelection && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": "reflow-select-listen",
								"aria-label": isSpeakingSelection ? "Stop reading selection aloud" : "Read selection aloud",
								"aria-pressed": isSpeakingSelection,
								onClick: () => onListenSelection(selectionPrompt.text, selectionPrompt.pageNumber),
								className: isSpeakingSelection ? activeBtnClass : secondaryBtnClass,
								children: [isSpeakingSelection ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {
									className: "w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-current eink-dark:text-current shrink-0",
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
								className: "relative before:content-[''] before:absolute before:-inset-1 inline-flex items-center justify-center min-h-[34px] min-w-[34px] rounded-lg text-[var(--vade-ink-muted)] hover:text-[var(--vade-ink)] hover:bg-[var(--vade-surface-hover)] border border-transparent eink:border-black eink:text-black eink:hover:bg-black eink:hover:text-white eink-dark:border-white eink-dark:text-white eink-dark:hover:bg-white eink-dark:hover:text-black shrink-0 transition-colors",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, {
									className: "w-3.5 h-3.5",
									"aria-hidden": "true"
								})
							})
						]
					}), showReflowNoteComposer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleSaveReflowNote,
						className: "pt-1.5 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white/40 flex flex-col gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
							fallback: null,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UnifiedMarkdownEditor, {
								editorKey: `reflow-sel-${selectionPrompt.text.slice(0, 32)}`,
								density: "floating",
								defaultMode: "edit",
								value: reflowNoteDraft,
								onChange: setReflowNoteDraft,
								textareaRef: reflowNoteInputRef,
								autoFocus: true,
								onSubmitShortcut: () => handleSaveReflowNote(),
								testIdPrefix: "reflow-note-md",
								placeholder: "Add note, / for callouts & templates, or build a table…"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-end gap-1.5",
							children: [onSendToStudyNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": "reflow-select-cite",
								"aria-label": "Send selected passage and note draft to Study Note",
								onClick: handleSendReflowDraftToStudyNote,
								className: `${subtleChipClass} min-h-[34px]`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
									className: "w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-current eink-dark:text-current shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Study Note" })]
							}), onCreateAnnotationFromReflow && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "submit",
								"data-testid": "reflow-save-note-btn",
								className: primaryBtnClass,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Save Note" })]
							})]
						})]
					})] })]
				});
			})(),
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
					const rect = e.currentTarget.getBoundingClientRect();
					const xFraction = rect.width > 0 ? (e.clientX - rect.left) / rect.width : .5;
					const yFraction = rect.height > 0 ? (e.clientY - rect.top) / rect.height : .5;
					if (evaluateReaderTapZone({
						xFraction,
						yFraction,
						isEinkTapZonesEnabled: false,
						mode: "reflow"
					}) !== "center") return;
					onToggleChrome();
				},
				className: `flex-1 overflow-y-auto overflow-x-hidden px-4 sm:px-8 py-6 ${nativeAndroid ? "vade-reflow-native-custom select-none" : "select-text"} ${isCustomDragging ? "touch-none" : ""}`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					ref: contentWrapperRef,
					"data-speech-spotlight": spotlightActive && pacerEnabled ? "true" : void 0,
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
								className: "min-h-[38px] rounded-lg border border-current/25 px-4 py-2 text-xs font-medium hover:bg-current/10",
								children: [
									"Load earlier pages (p. ",
									Math.max(1, windowRange.start - 3),
									"–",
									windowRange.start - 1,
									")"
								]
							})
						}),
						renderedPages.map((p, idx) => {
							const curEntry = cacheRef.current.get(p);
							const prevPage = idx > 0 ? renderedPages[idx - 1] : null;
							const nextPage = idx < renderedPages.length - 1 ? renderedPages[idx + 1] : null;
							const prevEntry = prevPage !== null ? cacheRef.current.get(prevPage) : void 0;
							const nextEntry = nextPage !== null ? cacheRef.current.get(nextPage) : void 0;
							const openingTopic = topicBreaks.topicByStartPage.get(p);
							const nextOpeningTopic = nextPage !== null ? topicBreaks.topicByStartPage.get(nextPage) : void 0;
							const incomingStitch = seamlessFlow && prevPage !== null ? canStitchCrossPageParagraphs(prevEntry?.blocks, curEntry?.blocks, Boolean(openingTopic)) : null;
							const outgoingMatch = seamlessFlow && nextPage !== null ? canStitchCrossPageParagraphs(curEntry?.blocks, nextEntry?.blocks, Boolean(nextOpeningTopic)) : null;
							const outgoingStitch = outgoingMatch && nextPage !== null ? {
								nextPageNumber: nextPage,
								headBlock: outgoingMatch.headBlock,
								joinHyphenated: outgoingMatch.joinHyphenated,
								rawVadeAnnots: vadeAnnotationsByPage.get(nextPage) ?? EMPTY_REFLOW_PAGE_ANNOTS,
								embeddedAnnotations: nextEntry?.embeddedAnnotations ?? EMPTY_REFLOW_PAGE_ANNOTS,
								positioned: nextEntry?.positioned,
								activeSearchMatch
							} : null;
							const incomingTableStitch = seamlessFlow && prevPage !== null ? canStitchCrossPageTables(prevEntry?.blocks, curEntry?.blocks, Boolean(openingTopic)) : null;
							const outgoingTableMatch = seamlessFlow && nextPage !== null ? canStitchCrossPageTables(curEntry?.blocks, nextEntry?.blocks, Boolean(nextOpeningTopic)) : null;
							const outgoingTableStitch = outgoingTableMatch && nextPage !== null ? {
								nextPageNumber: nextPage,
								mergedTableData: outgoingTableMatch.mergedTableData,
								continuedRowsCount: outgoingTableMatch.continuedRowsCount
							} : null;
							const prevBlocks = cacheRef.current.get(p - 1)?.blocks;
							const prevLastText = prevBlocks ? [...prevBlocks].reverse().find((b) => b.kind !== "figure" && b.kind !== "table") : void 0;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReflowPageSection, {
								pageNumber: p,
								totalPages,
								entry: curEntry,
								prevEndedMidSentence: Boolean(prevLastText?.endsMidSentence),
								skipFirstBlockId: incomingStitch?.headBlock.id ?? incomingTableStitch?.headTableBlock.id,
								hideTopFolio: Boolean(incomingStitch || incomingTableStitch),
								outgoingStitch,
								outgoingTableStitch,
								rawVadeAnnots: vadeAnnotationsByPage.get(p) ?? EMPTY_REFLOW_PAGE_ANNOTS,
								openingTopic,
								paperMode,
								mutedClass,
								isEinkLight,
								isEinkDark,
								isNight,
								bionicReading,
								pacerEnabled,
								searchQuery,
								activeSearchMatch,
								onSelectAnnotation,
								onOpenLightbox: setActiveLightboxMedia,
								onSendCropToStudyNote,
								onCreateOcclusionFromCrop,
								onRegisterNode: handleRegisterPageNode,
								onPageWordsComputed: handlePageWordsComputed
							}, p);
						}),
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
								className: "min-h-[38px] rounded-lg border border-current/25 px-4 py-2 text-xs font-semibold hover:bg-current/10",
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
				onOpenInPageView: onOpenPageInLayout,
				onSendCropToStudyNote: onSendCropToStudyNote && activeLightboxMedia.mode === "crop" ? (imgUrl) => onSendCropToStudyNote({
					imageUrl: imgUrl,
					pageNumber: activeLightboxMedia.pageNumber,
					caption: activeLightboxMedia.caption || activeLightboxMedia.title,
					kind: activeLightboxMedia.kind === "table" ? "table" : "figure",
					pdfRect: activeLightboxMedia.pdfRect
				}) : void 0,
				onCreateOcclusionFromCrop: onCreateOcclusionFromCrop && activeLightboxMedia.mode === "crop" ? (imgUrl) => onCreateOcclusionFromCrop({
					imageUrl: imgUrl,
					pageNumber: activeLightboxMedia.pageNumber,
					caption: activeLightboxMedia.caption || activeLightboxMedia.title,
					kind: activeLightboxMedia.kind === "table" ? "table" : "figure",
					pdfRect: activeLightboxMedia.pdfRect
				}) : void 0
			})
		]
	});
});
ReaderReflowView.displayName = "ReaderReflowView";
export { ReaderReflowView };
