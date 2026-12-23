import { r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { i as require_react, r as require_react_dom, t as require_jsx_runtime } from "./react-vendor-EPqYEHRJ.js";
import { a as getEinkHighlightStyle } from "./displayTheme-DLCqsuDr.js";
import { M as projectPdfLinkRectToViewport } from "./pdfReaderEngine-5yp7YiBk.js";
import { _ as resolveReadableWordRange, f as getPdfBionicThemeSpec, n as buildPdfBionicSvgRectPath, o as computePdfWordsBionicGeometry, p as getWordGlowThemeSpec, v as resolveSentenceWordRange } from "./bionicReading-x2NHrMGH.js";
import { n as usePacerPageWordIndex } from "./pacerCursorStore-C2Tb6-X9.js";
import { a as computeSelectionPreviewGeometry, i as computeGrabOffsetY, r as computeCustomSelectionDraft, s as hitTestWordFast } from "./ReaderTopicDivider-CySxghSc.js";
import { i as normalizeHighlightRects, n as computePressureStrokeWidth, r as inkStrokeToSvgPath } from "./annotationGeometry-awbS-uSb.js";
import { t as HIGHLIGHT_STYLES } from "./highlightPalette-CRCLIDvY.js";
// src/components/reader/ReaderAnnotationLayer.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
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
						fill: isDarkEink ? "#FFFFFF" : isEinkReader ? "#000000" : "var(--vade-accent, #1E4D45)",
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
				const visualClass = isDarkEink ? "border-b border-dotted border-white/80 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white" : isEinkReader ? "border-b border-dotted border-black/75 hover:bg-black/10 focus-visible:outline-2 focus-visible:outline-black" : nightPaper ? "vade-pdf-link-night" : "vade-pdf-link-paper";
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
var LOUPE_CSS_W = 156;
var LOUPE_CSS_H = 68;
var LOUPE_ZOOM = 1.85;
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
		const { isEinkReader: eink, isDarkEink: darkEink, nightPaper: night } = themeRef.current;
		const wrap = loupeWrapRef.current;
		const loupeCanvas = loupeCanvasRef.current;
		const srcCanvas = pdfCanvasRef.current;
		const vp = viewportRef.current;
		if (!wrap || !loupeCanvas || !srcCanvas || srcCanvas.width === 0 || srcCanvas.height === 0) {
			hideLoupe();
			return;
		}
		const ctx = loupeCanvas.getContext("2d");
		if (!ctx) return;
		const vw = typeof window !== "undefined" ? window.innerWidth : 400;
		const vh = typeof window !== "undefined" ? window.innerHeight : 780;
		const lx = Math.max(12, Math.min(vw - LOUPE_CSS_W - 12, Math.round(anchorClientX - LOUPE_CSS_W / 2)));
		const preferredTop = Math.round(anchorClientY - LOUPE_CSS_H - 46);
		const ly = preferredTop >= 12 ? preferredTop : Math.min(vh - LOUPE_CSS_H - 12, Math.round(anchorClientY + 36));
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
		const rawSx = srcCenterX - srcW / 2;
		const rawSy = srcCenterY - srcH / 2;
		const clampedSx = Math.max(0, rawSx);
		const clampedSy = Math.max(0, rawSy);
		const clampedEx = Math.min(srcCanvas.width, rawSx + srcW);
		const clampedEy = Math.min(srcCanvas.height, rawSy + srcH);
		const clampedSw = clampedEx - clampedSx;
		const clampedSh = clampedEy - clampedSy;
		ctx.save();
		ctx.fillStyle = eink ? darkEink ? "#000000" : "#FFFFFF" : night ? "#1C1F22" : "#FFFFFF";
		ctx.fillRect(0, 0, loupeCanvas.width, loupeCanvas.height);
		if (clampedSw > 0 && clampedSh > 0) {
			const dx = (clampedSx - rawSx) / srcW * loupeCanvas.width;
			const dy = (clampedSy - rawSy) / srcH * loupeCanvas.height;
			const dw = clampedSw / srcW * loupeCanvas.width;
			const dh = clampedSh / srcH * loupeCanvas.height;
			ctx.imageSmoothingEnabled = true;
			try {
				ctx.drawImage(srcCanvas, clampedSx, clampedSy, clampedSw, clampedSh, dx, dy, dw, dh);
			} catch {
				hideLoupe();
			}
		}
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
		const anchorClientY = cachedRect.top + (vp.pdfHeight - anchorMidPdfY) * vp.scale;
		const grabOffsetY = computeGrabOffsetY(anchorClientY, e.clientY, 44);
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
			const pdfX = relX / vp.scale;
			const pdfY = vp.pdfHeight - relY / vp.scale;
			const hit = hitTestWordFast(spatial, pdfX, pdfY, { maxDistancePt: 22 });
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
			const pdfX = relX / vp.scale;
			const pdfY = vp.pdfHeight - relY / vp.scale;
			const hit = hitTestWordFast(spatial, pdfX, pdfY, { maxDistancePt: 20 });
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
			paintGeometry(currentGeometry, {
				kind: "highlight",
				showHandles: false,
				activeHandle: null
			});
			const initMidY = (currentGeometry.endHandle.yTop + currentGeometry.endHandle.yBottom) * .5;
			paintLoupe(clientX, clientY, currentGeometry.endHandle.x, initMidY);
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
							showHandles: false,
							activeHandle: null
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
		startSwipeSelection(kind, pointerId, clientX, clientY, pageRect) {
			const spatial = getSpatialIndex();
			if (spatial.words.length === 0) return false;
			const vp = viewportRef.current;
			const relX = Math.max(0, Math.min(pageRect.width, clientX - pageRect.left));
			const relY = Math.max(0, Math.min(pageRect.height, clientY - pageRect.top));
			const pdfX = relX / vp.scale;
			const pdfY = vp.pdfHeight - relY / vp.scale;
			const hit = hitTestWordFast(spatial, pdfX, pdfY, { maxDistancePt: 26 });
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
	const handleAccent = isDarkEink ? "#FFFFFF" : isEinkReader ? "#000000" : nightPaper ? "var(--vade-pacer-night-accent, #5EEAD4)" : "var(--vade-pacer-paper-accent, #1E4D45)";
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
			className: `fixed top-0 left-0 z-[90] pointer-events-none select-none overflow-hidden rounded-xl border-[1.5px] ${isEinkReader ? isDarkEink ? "bg-black border-white" : "bg-white border-black" : nightPaper ? "bg-[#1C1F22] border-[var(--vade-pacer-night-accent,#4DA897)]/85 shadow-xl" : "bg-white border-[var(--vade-pacer-paper-accent,#1E4D45)]/80 shadow-xl"}`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
				ref: loupeCanvasRef,
				width: 312,
				height: 136,
				className: `block w-[156px] h-[68px] ${isEinkReader ? "vade-pdf-eink-paper" : nightPaper ? "vade-pdf-night-paper" : ""}`
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `pointer-events-none absolute inset-y-2 left-1/2 -translate-x-1/2 w-[2px] rounded-full ${isEinkReader ? isDarkEink ? "bg-white" : "bg-black" : nightPaper ? "bg-[var(--vade-pacer-night-accent,#5EEAD4)]" : "bg-[var(--vade-pacer-paper-accent,#1E4D45)]"}` })]
		}), document.body)
	] });
}));
ReaderSelectionOverlay.displayName = "ReaderSelectionOverlay";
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
function mergeWordsToPdfLineBoxes(words, indices) {
	const boxes = [];
	for (const idx of indices) {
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
}
var PDF_GLIDE_TRANSITION = "x 110ms cubic-bezier(0.22, 1, 0.36, 1), width 110ms cubic-bezier(0.22, 1, 0.36, 1), y 110ms ease-out, height 110ms ease-out";
/**
* Dual-layer SVG Word Tracking overlay rendered over PDF pages in Vertical Scroll,
* Horizontal Page Flip, and Two-Page Spread views:
* - Soft sentence context ribbon underneath (when `sentenceTrack` is enabled)
* - Smoothly gliding active track (`pill`, `underline`, or `contrast`) that morphs
*   along the same line and snaps cleanly on line wraps without fuzzy halo blur
* - Uses `mix-blend-mode: multiply` on light paper so PDF ink stays razor-sharp
*/
var ReaderPdfWordGlowOverlay = import_react.memo(({ pageViewport, words, activeWordIndex: activeWordIndexProp = null, pacerCursorStore, pageNumber, enabled = true, chunkSize, paperMode, highlightStyle = "pill", sentenceTrack = true }) => {
	const resolvedActiveWordIndex = usePacerPageWordIndex(pacerCursorStore, pageNumber, enabled, activeWordIndexProp);
	const prevLineKeyRef = (0, import_react.useRef)(null);
	const { glowBoxes, sentenceBoxes } = (0, import_react.useMemo)(() => {
		if (!enabled || resolvedActiveWordIndex === null || words.length === 0) return {
			glowBoxes: [],
			sentenceBoxes: []
		};
		return {
			glowBoxes: mergeWordsToPdfLineBoxes(words, resolveReadableWordRange(words, resolvedActiveWordIndex, chunkSize)),
			sentenceBoxes: mergeWordsToPdfLineBoxes(words, sentenceTrack ? resolveSentenceWordRange(words, resolvedActiveWordIndex) : [])
		};
	}, [
		enabled,
		words,
		resolvedActiveWordIndex,
		chunkSize,
		sentenceTrack
	]);
	const leadLineKey = glowBoxes.length > 0 ? `${glowBoxes[0].lineIndex}_${glowBoxes[0].column}` : null;
	const canGlidePrimary = leadLineKey !== null && prevLineKeyRef.current === leadLineKey;
	(0, import_react.useEffect)(() => {
		prevLineKeyRef.current = leadLineKey;
	}, [leadLineKey]);
	if (glowBoxes.length === 0) return null;
	const spec = getWordGlowThemeSpec(paperMode, highlightStyle);
	const padX = 2.2;
	const padY = 1;
	const sentPadX = 1.8;
	const sentPadY = .8;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		"data-testid": "pdf-word-glow-overlay",
		"data-paper-mode": paperMode,
		"data-highlight-style": highlightStyle,
		"aria-hidden": "true",
		viewBox: `0 0 ${pageViewport.width} ${pageViewport.height}`,
		style: { mixBlendMode: spec.blendMode },
		className: "vade-pdf-word-glow-svg pointer-events-none select-none absolute inset-0 w-full h-full z-15 overflow-visible",
		children: [sentenceBoxes.map((b, i) => {
			const left = b.x1 * pageViewport.scale - sentPadX;
			const top = (pageViewport.pdfHeight - b.y2) * pageViewport.scale - sentPadY;
			const width = Math.max(6, (b.x2 - b.x1) * pageViewport.scale + sentPadX * 2);
			const height = Math.max(8, (b.y2 - b.y1) * pageViewport.scale + sentPadY * 2);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				"data-testid": "pdf-word-sentence-rect",
				x: left.toFixed(1),
				y: top.toFixed(1),
				width: width.toFixed(1),
				height: height.toFixed(1),
				rx: spec.isEink ? 2 : 4,
				fill: spec.sentenceFillRgba,
				stroke: "none"
			}, `sent_${b.lineIndex}_${i}`);
		}), glowBoxes.map((b, i) => {
			const left = b.x1 * pageViewport.scale - (highlightStyle === "underline" ? .5 : padX);
			const top = (pageViewport.pdfHeight - b.y2) * pageViewport.scale - padY;
			const width = Math.max(6, (b.x2 - b.x1) * pageViewport.scale + (highlightStyle === "underline" ? 1 : padX * 2));
			const height = Math.max(9, (b.y2 - b.y1) * pageViewport.scale + 2);
			const shouldGlide = !spec.isEink && i === 0 && canGlidePrimary;
			if (highlightStyle === "underline") {
				const underlineY = (pageViewport.pdfHeight - b.y1) * pageViewport.scale + .5;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					"data-testid": "pdf-word-glow-rect",
					className: "vade-pdf-word-glow-rect",
					x: left.toFixed(1),
					y: underlineY.toFixed(1),
					width: width.toFixed(1),
					height: spec.underlineHeightPx.toFixed(1),
					rx: spec.isEink ? .5 : 1.5,
					fill: spec.underlineColor,
					stroke: "none",
					style: shouldGlide ? { transition: PDF_GLIDE_TRANSITION } : { transition: "none" }
				}, `active_${i}`);
			}
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				"data-testid": "pdf-word-glow-rect",
				className: "vade-pdf-word-glow-rect",
				x: left.toFixed(1),
				y: top.toFixed(1),
				width: width.toFixed(1),
				height: height.toFixed(1),
				rx: spec.isEink ? 2 : 5,
				fill: spec.fillRgba,
				stroke: spec.strokeWidthPx > 0 ? spec.strokeColor : "none",
				strokeWidth: spec.strokeWidthPx,
				style: shouldGlide ? { transition: PDF_GLIDE_TRANSITION } : { transition: "none" }
			}, `active_${i}`);
		})]
	});
});
export { ReaderAnnotationLayer as i, ReaderPdfBionicOverlay as n, ReaderSelectionOverlay as r, ReaderPdfWordGlowOverlay as t };
