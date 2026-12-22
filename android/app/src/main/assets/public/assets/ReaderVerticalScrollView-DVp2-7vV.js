import { r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { i as require_react, t as require_jsx_runtime } from "./react-vendor-EPqYEHRJ.js";
import { a as computeSafeCanvasDpr, i as computePinchZoom, n as clampPdfZoom, o as formatZoomPercent } from "./pdfZoom-DqzX4K-s.js";
import { c as computeSmartDoubleTapZoom, d as buildTopicBreakIndex, f as computeVerticalZoomScrollTargetWithBreaks, h as getVerticalPageTopOffset, m as getVerticalPageAtContentY, n as buildPageWordSpatialIndex, o as hitTestWordAtPdfPoint, p as countTopicBreaksAtOrBefore, t as ReaderTopicDivider, u as evaluateReaderTapZone } from "./ReaderTopicDivider-fuhUdfcM.js";
import { c as findTopicForPage } from "./topicEngine-DOO-oYna.js";
import { m as readPageInternalLinks, p as readEmbeddedPdfAnnotations } from "./pdfReaderEngine-Dnz9VWpH.js";
import { a as extractCanonicalPositionedTextItems } from "./pdfCoordinateTransform-Bvs0MCFC.js";
import { s as isNativeAndroid } from "./nativeSafBridge-Cyzr51NX.js";
import { a as sharedPdfDocumentPool, i as triggerNativePdfPrerender, r as renderNativePdfPageToCanvas } from "./pdfEngineAdapter-BWxLnv-h.js";
import { i as ReaderAnnotationLayer, n as ReaderPdfBionicOverlay, r as ReaderSelectionOverlay, t as ReaderPdfWordGlowOverlay } from "./ReaderPdfWordGlowOverlay-CRz2As6Y.js";
import { n as canvasToWebpBlob } from "./cardImageCodec-B2cUNiXE.js";
// src/components/reader/ReaderVerticalScrollView.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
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
var TILE_LABEL_AND_GAP_PX = 32;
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
var VerticalPageTile = import_react.memo(({ pdfDoc, bookId, bookTitle, topicTitle, nativeSafUri, pageNumber, windowCenterPageRef, isFastScrollingRef, settleTick, targetWidth, zoom, estWidth, estHeight, paperMode, annotations, searchMatches, activeSearchMatchId, highlightColor, penStrokeWidth, tool, activeSelectionPage, selectionClearNonce, bionicReading, pacerEnabled, pacerChunkSize, wordHighlightStyle, sentenceTrack, pacerActiveWordIndex, pacerFocusNonce, pacerCursorStore, onSelectAnnotation, onActivatePdfLink, onPacerPageWordsChange, onPacerSelectWord, onRequestEnsureWordVisible, onSelectionCommit, onSwipeAnnotationCommit, onSnipCommit, onSelectionDraggingChange, onSuppressContainerTap, onPreviewPendingChange }) => {
	const tileRef = (0, import_react.useRef)(null);
	const canvasRef = (0, import_react.useRef)(null);
	const swipeOverlayRef = (0, import_react.useRef)(null);
	const snipOverlayRef = (0, import_react.useRef)(null);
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
	const [snipBox, setSnipBox] = (0, import_react.useState)(null);
	const renderedCrispKeyRef = (0, import_react.useRef)(null);
	const hasPaintedBitmapRef = (0, import_react.useRef)(false);
	const hydratedKeyRef = (0, import_react.useRef)(null);
	const pageTextItemsRef = (0, import_react.useRef)([]);
	const spatialIndexCacheRef = (0, import_react.useRef)(null);
	const longPressTimerRef = (0, import_react.useRef)(null);
	const longPressOriginRef = (0, import_react.useRef)(null);
	const mouseDragOriginRef = (0, import_react.useRef)(null);
	const activeSwipePointerRef = (0, import_react.useRef)(null);
	const snipPointerRef = (0, import_react.useRef)(null);
	const snipOriginRef = (0, import_react.useRef)(null);
	const nativeAndroid = (0, import_react.useMemo)(() => isNativeAndroid(), []);
	const isEinkLight = paperMode === "eink";
	const isEinkDark = paperMode === "eink-dark";
	const isEinkReader = isEinkLight || isEinkDark;
	const nightPaper = paperMode === "night";
	const isSwipeTool = tool === "highlight" || tool === "underline";
	const isSnipTool = tool === "snip";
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
		const effectiveScale = Math.max(.1, targetWidth / Math.max(1, viewport.pdfWidth)) * zoom;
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
						effectiveScale = Math.max(.1, targetWidth / Math.max(1, baseW)) * zoom;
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
						effectiveScale = Math.max(.1, targetWidth / Math.max(1, baseViewport.width)) * zoom;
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
	(0, import_react.useEffect)(() => {
		const overlay = snipOverlayRef.current;
		if (!overlay || !isSnipTool) return;
		const preventTouch = (e) => {
			if (e.touches.length === 1) e.preventDefault();
		};
		overlay.addEventListener("touchstart", preventTouch, { passive: false });
		overlay.addEventListener("touchmove", preventTouch, { passive: false });
		return () => {
			overlay.removeEventListener("touchstart", preventTouch);
			overlay.removeEventListener("touchmove", preventTouch);
		};
	}, [isSnipTool]);
	(0, import_react.useEffect)(() => {
		if (!isSnipTool) {
			snipPointerRef.current = null;
			snipOriginRef.current = null;
			setSnipBox(null);
		}
	}, [isSnipTool]);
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
	const handleTileClick = (e) => {
		if (e.target?.closest("button, a, [data-selection-handle]")) {
			e.stopPropagation();
			return;
		}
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
	const getTileLocalPoint = (e) => {
		const rect = tileRef.current?.getBoundingClientRect();
		if (!rect) return {
			x: 0,
			y: 0
		};
		return {
			x: Math.max(0, Math.min(rect.width, e.clientX - rect.left)),
			y: Math.max(0, Math.min(rect.height, e.clientY - rect.top))
		};
	};
	const handleSnipPointerDown = (e) => {
		if (!isSnipTool || !displayViewport) return;
		if (e.pointerType === "mouse" && e.button !== 0) return;
		e.stopPropagation();
		e.preventDefault();
		const pt = getTileLocalPoint(e);
		snipPointerRef.current = e.pointerId;
		snipOriginRef.current = pt;
		setSnipBox({
			x1: pt.x,
			y1: pt.y,
			x2: pt.x,
			y2: pt.y
		});
		try {
			e.currentTarget.setPointerCapture(e.pointerId);
		} catch {}
	};
	const handleSnipPointerMove = (e) => {
		if (snipPointerRef.current !== e.pointerId || !snipOriginRef.current) return;
		e.stopPropagation();
		e.preventDefault();
		const pt = getTileLocalPoint(e);
		setSnipBox({
			x1: snipOriginRef.current.x,
			y1: snipOriginRef.current.y,
			x2: pt.x,
			y2: pt.y
		});
	};
	const handleSnipPointerEnd = (e) => {
		if (snipPointerRef.current !== e.pointerId) return;
		e.stopPropagation();
		snipPointerRef.current = null;
		snipOriginRef.current = null;
		try {
			if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
		} catch {}
		const box = snipBox;
		setSnipBox(null);
		onSuppressContainerTap(450);
		if (!box || !displayViewport || !canvasRef.current || !onSnipCommit) return;
		const left = Math.min(box.x1, box.x2);
		const right = Math.max(box.x1, box.x2);
		const top = Math.min(box.y1, box.y2);
		const bottom = Math.max(box.y1, box.y2);
		const w = right - left;
		const h = bottom - top;
		if (w < 14 || h < 8) return;
		const srcCanvas = canvasRef.current;
		const dprX = srcCanvas.width / Math.max(1, displayViewport.width);
		const dprY = srcCanvas.height / Math.max(1, displayViewport.height);
		const cropCanvas = document.createElement("canvas");
		cropCanvas.width = Math.max(1, Math.round(w * dprX));
		cropCanvas.height = Math.max(1, Math.round(h * dprY));
		const cctx = cropCanvas.getContext("2d");
		if (!cctx) return;
		cctx.drawImage(srcCanvas, left * dprX, top * dprY, w * dprX, h * dprY, 0, 0, cropCanvas.width, cropCanvas.height);
		canvasToWebpBlob(cropCanvas, .85).then(({ blob, mimeType }) => {
			onSnipCommit({
				blob,
				previewUrl: URL.createObjectURL(blob),
				mimeType,
				sizeBytes: blob.size
			}, pageNumber);
		});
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
				paperMode,
				highlightStyle: wordHighlightStyle,
				sentenceTrack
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
			}),
			isSnipTool && displayViewport && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				ref: snipOverlayRef,
				"data-testid": `pdf-vertical-snip-overlay-${pageNumber}`,
				onPointerDown: handleSnipPointerDown,
				onPointerMove: handleSnipPointerMove,
				onPointerUp: handleSnipPointerEnd,
				onPointerCancel: handleSnipPointerEnd,
				onClick: (e) => e.stopPropagation(),
				className: "absolute inset-0 z-20 cursor-crosshair touch-none",
				children: snipBox && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					"aria-hidden": "true",
					className: "pointer-events-none absolute border-2 border-dashed border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] eink:border-black eink-dark:border-white rounded-md",
					style: {
						left: `${Math.min(snipBox.x1, snipBox.x2)}px`,
						top: `${Math.min(snipBox.y1, snipBox.y2)}px`,
						width: `${Math.abs(snipBox.x2 - snipBox.x1)}px`,
						height: `${Math.abs(snipBox.y2 - snipBox.y1)}px`
					}
				})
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
var ReaderVerticalScrollView = import_react.memo(({ pdfDoc, bookId, bookTitle, nativeSafUri, totalPages, currentPage, initialScrollTop, targetWidth, zoom, paperMode, topics = EMPTY_TOPICS, annotations, searchMatchesByPage, activeSearchMatchId, highlightColor, penStrokeWidth, tool = "read", activeSelectionPage = null, selectionClearNonce = 0, bionicReading, pacerEnabled = false, pacerChunkSize = 1, wordHighlightStyle = "pill", sentenceTrack = true, pacerActivePage = null, pacerActiveWordIndex = null, pacerFocusNonce = 0, pacerCursorStore, topChromeOffsetPx = null, onVisiblePageChange, onScrollTopChange, onScrollChromeIntent, onPinchZoomCommit, onSelectAnnotation, onActivatePdfLink, onToggleChrome, onPacerPageWordsChange, onPacerSelectWord, onSelectionCommit, onSwipeAnnotationCommit, onSnipCommit, onSelectionDraggingChange }) => {
	const containerRef = (0, import_react.useRef)(null);
	const visibleClusterRef = (0, import_react.useRef)(null);
	const pinchBadgeRef = (0, import_react.useRef)(null);
	const lastReportedPageRef = (0, import_react.useRef)(currentPage);
	const selfReportedPagesRef = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const isSelectionDraggingRef = (0, import_react.useRef)(false);
	const isPinchingRef = (0, import_react.useRef)(false);
	const isFastScrollingRef = (0, import_react.useRef)(false);
	const suppressTapUntilRef = (0, import_react.useRef)(0);
	const lastTapRef = (0, import_react.useRef)(null);
	const pendingTapTimerRef = (0, import_react.useRef)(null);
	const smartZoomBadgeTimerRef = (0, import_react.useRef)(null);
	const smartZoomBadgeUntilRef = (0, import_react.useRef)(0);
	const ignoreChromeScrollUntilRef = (0, import_react.useRef)(0);
	const ignoreFastScrollUntilRef = (0, import_react.useRef)(0);
	const scrollRafRef = (0, import_react.useRef)(null);
	const scrollSettleTimerRef = (0, import_react.useRef)(null);
	const lastScrollTopRef = (0, import_react.useRef)(initialScrollTop ?? 0);
	const liveScrollTopRef = (0, import_react.useRef)(initialScrollTop ?? 0);
	const liveScrollLeftRef = (0, import_react.useRef)(0);
	const isZoomCommittingRef = (0, import_react.useRef)(false);
	const zoomCommitTimerRef = (0, import_react.useRef)(null);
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
	const estWidth = Math.max(180, Math.floor(targetWidth * zoom));
	const estHeight = Math.max(240, Math.floor(estWidth * defaultAspectRatio));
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
	const cancelPendingSingleTap = (0, import_react.useCallback)(() => {
		if (pendingTapTimerRef.current !== null) {
			window.clearTimeout(pendingTapTimerRef.current);
			pendingTapTimerRef.current = null;
		}
	}, []);
	const suppressContainerTap = (0, import_react.useCallback)((ms = 420) => {
		suppressTapUntilRef.current = Math.max(suppressTapUntilRef.current, Date.now() + ms);
		cancelPendingSingleTap();
	}, [cancelPendingSingleTap]);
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
		if (prev.zoom === zoom && prev.targetWidth === targetWidth && prev.slotHeight === slotHeight && prev.estWidth === estWidth) return;
		if (zoomCommitTimerRef.current !== null) {
			window.clearTimeout(zoomCommitTimerRef.current);
			zoomCommitTimerRef.current = null;
		}
		isZoomCommittingRef.current = false;
		const cluster = visibleClusterRef.current;
		if (cluster) {
			cluster.style.transform = "";
			cluster.style.transformOrigin = "";
			cluster.style.willChange = "";
		}
		if (pinchBadgeRef.current && Date.now() >= smartZoomBadgeUntilRef.current) pinchBadgeRef.current.style.opacity = "0";
		const container = containerRef.current;
		if (!container) {
			pendingZoomFocalRef.current = null;
			return;
		}
		const pendingFocal = pendingZoomFocalRef.current;
		pendingZoomFocalRef.current = null;
		const cs = typeof window !== "undefined" ? window.getComputedStyle(container) : null;
		const parsedTop = cs ? parseFloat(cs.paddingTop) : NaN;
		const parsedBottom = cs ? parseFloat(cs.paddingBottom) : NaN;
		const parsedLeft = cs ? parseFloat(cs.paddingLeft) : NaN;
		const paddingTop = pendingFocal?.paddingTop ?? (Number.isFinite(parsedTop) ? parsedTop : 4);
		const paddingBottom = Number.isFinite(parsedBottom) ? parsedBottom : 4;
		const paddingLeft = pendingFocal?.paddingLeft ?? (Number.isFinite(parsedLeft) ? parsedLeft : 6);
		const viewportClientWidth = pendingFocal?.viewportClientWidth ?? container.clientWidth;
		const focalX = pendingFocal?.focalX ?? viewportClientWidth / 2;
		const focalY = pendingFocal?.focalY ?? container.clientHeight * .35;
		const preZoomScrollTop = pendingFocal?.scrollTop ?? liveScrollTopRef.current;
		const preZoomScrollLeft = pendingFocal?.scrollLeft ?? liveScrollLeftRef.current;
		const innerW = Math.max(1, viewportClientWidth - paddingLeft * 2);
		const fallbackTileLeft = prev.estWidth <= innerW ? Math.max(paddingLeft, (viewportClientWidth - prev.estWidth) / 2) : paddingLeft - preZoomScrollLeft;
		const breaks = topicBreaksRef.current;
		const target = computeVerticalZoomScrollTargetWithBreaks({
			scrollTop: preZoomScrollTop,
			focalX,
			focalY,
			paddingTop,
			paddingLeft,
			viewportClientWidth,
			oldSlotHeight: prev.slotHeight,
			newSlotHeight: slotHeight,
			oldTileWidth: prev.estWidth,
			newTileWidth: estWidth,
			tileLeftInViewport: pendingFocal?.tileLeftInViewport ?? fallbackTileLeft,
			totalPages,
			breakPages: breaks.breakPages,
			topicByStartPage: breaks.topicByStartPage,
			dividerHeight: 44,
			viewportClientHeight: container.clientHeight,
			paddingBottom
		});
		const centerPageAfterZoom = getVerticalPageAtContentY(Math.max(0, target.scrollTop + container.clientHeight * .35 - paddingTop), totalPages, slotHeight, breaks.breakPages, 44);
		ignoreChromeScrollUntilRef.current = Date.now() + 500;
		ignoreFastScrollUntilRef.current = Date.now() + 260;
		if (centerPageAfterZoom !== lastReportedPageRef.current) {
			lastReportedPageRef.current = centerPageAfterZoom;
			selfReportedPagesRef.current.add(centerPageAfterZoom);
			onVisiblePageChange(centerPageAfterZoom);
		}
		setWindowCenterPage(centerPageAfterZoom);
		container.scrollTop = target.scrollTop;
		container.scrollLeft = target.scrollLeft;
		liveScrollTopRef.current = container.scrollTop;
		liveScrollLeftRef.current = container.scrollLeft;
		lastScrollTopRef.current = container.scrollTop;
		onScrollTopChange?.(container.scrollTop);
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
		let wheelFocalX = 0;
		let wheelFocalY = 0;
		let wheelStartSnapshot = null;
		let activePinch = null;
		const readPadding = () => {
			const cs = window.getComputedStyle(container);
			const pt = parseFloat(cs.paddingTop);
			const pl = parseFloat(cs.paddingLeft);
			return {
				paddingTop: Number.isFinite(pt) ? pt : 4,
				paddingLeft: Number.isFinite(pl) ? pl : 6
			};
		};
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
					const { paddingTop, paddingLeft } = readPadding();
					liveScrollTopRef.current = container.scrollTop;
					liveScrollLeftRef.current = container.scrollLeft;
					isPinchingRef.current = true;
					activePinch = {
						initialZoom: zoomRef.current,
						initialDistance: dist,
						focalX,
						focalY,
						localOriginX,
						localOriginY,
						tileLeftInViewport: findTileLeftNearPoint(midClientX, midClientY),
						startScrollTop: container.scrollTop,
						startScrollLeft: container.scrollLeft,
						paddingTop,
						paddingLeft,
						viewportClientWidth: container.clientWidth,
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
				if (scrollRafRef.current !== null) {
					window.cancelAnimationFrame(scrollRafRef.current);
					scrollRafRef.current = null;
				}
				isZoomCommittingRef.current = true;
				if (zoomCommitTimerRef.current !== null) window.clearTimeout(zoomCommitTimerRef.current);
				pendingZoomFocalRef.current = {
					focalX: done.focalX,
					focalY: done.focalY,
					tileLeftInViewport: done.tileLeftInViewport,
					scrollTop: done.startScrollTop,
					scrollLeft: done.startScrollLeft,
					paddingTop: done.paddingTop,
					paddingLeft: done.paddingLeft,
					viewportClientWidth: done.viewportClientWidth
				};
				const committedFromZoom = zoomRef.current;
				zoomCommitTimerRef.current = window.setTimeout(() => {
					zoomCommitTimerRef.current = null;
					isZoomCommittingRef.current = false;
					if (zoomRef.current === committedFromZoom) {
						pendingZoomFocalRef.current = null;
						clearClusterTransform();
					}
				}, 180);
				onPinchZoomCommitRef.current?.(clampedNext);
			} else clearClusterTransform();
		};
		const onTouchEnd = (e) => {
			if (activePinch && e.touches.length < 2) finishPinch();
		};
		const onWheel = (e) => {
			if (!e.ctrlKey && !e.metaKey) return;
			e.preventDefault();
			const containerRect = container.getBoundingClientRect();
			if (wheelAccumZoom === null || wheelStartSnapshot === null) {
				const { paddingTop, paddingLeft } = readPadding();
				liveScrollTopRef.current = container.scrollTop;
				liveScrollLeftRef.current = container.scrollLeft;
				wheelStartSnapshot = {
					scrollTop: container.scrollTop,
					scrollLeft: container.scrollLeft,
					tileLeftInViewport: findTileLeftNearPoint(e.clientX, e.clientY),
					paddingTop,
					paddingLeft,
					viewportClientWidth: container.clientWidth
				};
			}
			const factor = Math.exp(-e.deltaY * .004);
			const baseZoom = wheelAccumZoom ?? zoomRef.current;
			const nextZoom = clampPdfZoom(baseZoom * factor);
			wheelAccumZoom = nextZoom;
			const clusterRect = visibleClusterRef.current?.getBoundingClientRect();
			wheelFocalX = e.clientX - containerRect.left;
			wheelFocalY = e.clientY - containerRect.top;
			const originX = clusterRect ? e.clientX - clusterRect.left : wheelFocalX;
			const originY = clusterRect ? e.clientY - clusterRect.top : wheelFocalY;
			const scale = nextZoom / Math.max(.1, zoomRef.current);
			applyClusterTransform(scale, originX, originY, nextZoom);
			if (wheelCommitTimer !== null) window.clearTimeout(wheelCommitTimer);
			wheelCommitTimer = window.setTimeout(() => {
				wheelCommitTimer = null;
				const committed = wheelAccumZoom;
				const snapshot = wheelStartSnapshot;
				wheelAccumZoom = null;
				wheelStartSnapshot = null;
				if (committed !== null && Math.abs(committed - zoomRef.current) >= .02) {
					if (scrollRafRef.current !== null) {
						window.cancelAnimationFrame(scrollRafRef.current);
						scrollRafRef.current = null;
					}
					isZoomCommittingRef.current = true;
					if (zoomCommitTimerRef.current !== null) window.clearTimeout(zoomCommitTimerRef.current);
					const { paddingTop, paddingLeft } = readPadding();
					pendingZoomFocalRef.current = {
						focalX: wheelFocalX,
						focalY: wheelFocalY,
						tileLeftInViewport: snapshot?.tileLeftInViewport ?? null,
						scrollTop: snapshot?.scrollTop ?? liveScrollTopRef.current,
						scrollLeft: snapshot?.scrollLeft ?? liveScrollLeftRef.current,
						paddingTop: snapshot?.paddingTop ?? paddingTop,
						paddingLeft: snapshot?.paddingLeft ?? paddingLeft,
						viewportClientWidth: snapshot?.viewportClientWidth ?? container.clientWidth
					};
					const committedFromZoom = zoomRef.current;
					zoomCommitTimerRef.current = window.setTimeout(() => {
						zoomCommitTimerRef.current = null;
						isZoomCommittingRef.current = false;
						if (zoomRef.current === committedFromZoom) {
							pendingZoomFocalRef.current = null;
							clearClusterTransform();
						}
					}, 180);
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
			isZoomCommittingRef.current = false;
			if (zoomCommitTimerRef.current !== null) {
				window.clearTimeout(zoomCommitTimerRef.current);
				zoomCommitTimerRef.current = null;
			}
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
				container.scrollTop = getVerticalPageTopOffset(currentPage, slotHeightRef.current, topicBreaksRef.current.breakPages, 44);
				liveScrollTopRef.current = container.scrollTop;
				liveScrollLeftRef.current = container.scrollLeft;
				lastScrollTopRef.current = container.scrollTop;
				onScrollTopChange?.(container.scrollTop);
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
				liveScrollTopRef.current = container.scrollTop;
				liveScrollLeftRef.current = container.scrollLeft;
				lastScrollTopRef.current = container.scrollTop;
			}
		}
		return () => {
			if (scrollRafRef.current !== null) window.cancelAnimationFrame(scrollRafRef.current);
			if (scrollSettleTimerRef.current !== null) window.clearTimeout(scrollSettleTimerRef.current);
			if (pendingTapTimerRef.current !== null) window.clearTimeout(pendingTapTimerRef.current);
			if (smartZoomBadgeTimerRef.current !== null) window.clearTimeout(smartZoomBadgeTimerRef.current);
			if (zoomCommitTimerRef.current !== null) window.clearTimeout(zoomCommitTimerRef.current);
		};
	}, []);
	const handleScroll = (0, import_react.useCallback)(() => {
		if (isPinchingRef.current || isZoomCommittingRef.current) return;
		const immediateContainer = containerRef.current;
		if (immediateContainer) {
			liveScrollTopRef.current = immediateContainer.scrollTop;
			liveScrollLeftRef.current = immediateContainer.scrollLeft;
		}
		cancelPendingSingleTap();
		lastTapRef.current = null;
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
			if (!container || isPinchingRef.current || isZoomCommittingRef.current) return;
			const curTop = container.scrollTop;
			liveScrollTopRef.current = curTop;
			liveScrollLeftRef.current = container.scrollLeft;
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
			const focusY = Math.max(0, curTop + container.clientHeight * .35);
			const nextPage = getVerticalPageAtContentY(focusY, totalPages, sh, topicBreaksRef.current.breakPages, 44);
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
		onScrollChromeIntent,
		cancelPendingSingleTap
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
	const findContainerTileLeftNearY = (container, clientY) => {
		const containerRect = container.getBoundingClientRect();
		const tiles = container.querySelectorAll("[data-vertical-page]");
		for (const tile of tiles) {
			const rect = tile.getBoundingClientRect();
			if (clientY >= rect.top - 24 && clientY <= rect.bottom + 24) return rect.left - containerRect.left;
		}
		if (tiles.length > 0) return tiles[0].getBoundingClientRect().left - containerRect.left;
		return null;
	};
	const handleContainerClick = (e) => {
		if (Date.now() < suppressTapUntilRef.current) return;
		if (e.target?.closest("[data-selection-handle], button, a, input, textarea")) {
			cancelPendingSingleTap();
			return;
		}
		const now = Date.now();
		const prevTap = lastTapRef.current;
		if (tool === "read" && prevTap !== null && now - prevTap.time <= 250 && Math.hypot(e.clientX - prevTap.x, e.clientY - prevTap.y) <= 38) {
			cancelPendingSingleTap();
			lastTapRef.current = null;
			if (activeSelectionPage !== null) onSelectionCommit?.(null);
			const container = containerRef.current;
			if (container) {
				const containerRect = container.getBoundingClientRect();
				const cs = window.getComputedStyle(container);
				const pt = parseFloat(cs.paddingTop);
				const pl = parseFloat(cs.paddingLeft);
				const focalX = e.clientX - containerRect.left;
				const focalY = e.clientY - containerRect.top;
				const nextZoom = computeSmartDoubleTapZoom(zoomRef.current);
				if (Math.abs(nextZoom - zoomRef.current) >= .02) {
					if (scrollRafRef.current !== null) {
						window.cancelAnimationFrame(scrollRafRef.current);
						scrollRafRef.current = null;
					}
					isZoomCommittingRef.current = true;
					if (zoomCommitTimerRef.current !== null) window.clearTimeout(zoomCommitTimerRef.current);
					const committedFromZoom = zoomRef.current;
					zoomCommitTimerRef.current = window.setTimeout(() => {
						zoomCommitTimerRef.current = null;
						isZoomCommittingRef.current = false;
						if (zoomRef.current === committedFromZoom) pendingZoomFocalRef.current = null;
					}, 180);
					pendingZoomFocalRef.current = {
						focalX,
						focalY,
						tileLeftInViewport: findContainerTileLeftNearY(container, e.clientY),
						scrollTop: container.scrollTop,
						scrollLeft: container.scrollLeft,
						paddingTop: Number.isFinite(pt) ? pt : 4,
						paddingLeft: Number.isFinite(pl) ? pl : 6,
						viewportClientWidth: container.clientWidth
					};
				}
				smartZoomBadgeUntilRef.current = Date.now() + 700;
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
				onPinchZoomCommitRef.current?.(nextZoom);
			}
			return;
		}
		if (e.detail > 1) return;
		if (activeSelectionPage !== null) {
			cancelPendingSingleTap();
			lastTapRef.current = {
				time: now,
				x: e.clientX,
				y: e.clientY
			};
			onSelectionCommit?.(null);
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
		lastTapRef.current = {
			time: now,
			x: e.clientX,
			y: e.clientY
		};
		const rect = e.currentTarget.getBoundingClientRect();
		const xFraction = rect.width > 0 ? (e.clientX - rect.left) / rect.width : .5;
		const yFraction = rect.height > 0 ? (e.clientY - rect.top) / rect.height : .5;
		if (evaluateReaderTapZone({
			xFraction,
			yFraction,
			isEinkTapZonesEnabled: false,
			mode: "vertical"
		}) !== "center") return;
		cancelPendingSingleTap();
		pendingTapTimerRef.current = window.setTimeout(() => {
			pendingTapTimerRef.current = null;
			onToggleChrome();
		}, 250);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: containerRef,
		"data-testid": "pdf-vertical-scroll-view",
		onScroll: handleScroll,
		onClick: handleContainerClick,
		style: { overflowAnchor: "none" },
		className: "relative flex-1 overflow-auto px-1.5 sm:px-4 py-1 min-h-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			ref: pinchBadgeRef,
			"aria-live": "polite",
			style: {
				opacity: 0,
				...topChromeOffsetPx && topChromeOffsetPx > 0 ? { top: `${topChromeOffsetPx + 8}px` } : {}
			},
			className: `pointer-events-none fixed left-1/2 -translate-x-1/2 ${topChromeOffsetPx && topChromeOffsetPx > 0 ? "" : "top-[calc(16px+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))]"} z-40 px-3 py-1 rounded-full ${paperMode === "night" ? "bg-[#14191F]/92 text-white border border-[#2B3540]" : "bg-[var(--vade-surface-card)]/96 text-[var(--vade-ink)] border border-[var(--vade-border)]"} eink:bg-white eink:text-black eink:border eink:border-black eink-dark:bg-black eink-dark:text-white eink-dark:border eink-dark:border-white font-mono-num text-xs font-medium shadow-md backdrop-blur-md transition-opacity duration-100`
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
							className: "flex flex-col items-center gap-[6px] mb-[8px]",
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
								wordHighlightStyle,
								sentenceTrack,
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
								onSnipCommit,
								onSelectionDraggingChange: handleTileDraggingChange,
								onSuppressContainerTap: suppressContainerTap,
								onPreviewPendingChange: handlePreviewPendingChange
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "block h-[18px] leading-[18px] text-[10px] font-mono-num opacity-55",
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
export { ReaderVerticalScrollView };
