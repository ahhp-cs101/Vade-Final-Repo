// src/lib/pdfZoom.ts
var MIN_PDF_ZOOM = .75;
var PDF_ZOOM_STEP = .25;
/**
* Clamps a zoom factor cleanly into [0.75, 3.0] with 2-decimal precision.
*/
function clampPdfZoom(value) {
	if (!Number.isFinite(value)) return 1;
	return Math.round(Math.max(MIN_PDF_ZOOM, Math.min(3, value)) * 100) / 100;
}
/**
* Steps zoom in or out along predictable 25% clinical increments.
*/
function stepPdfZoom(current, direction) {
	const rawNext = current + (direction === "in" ? PDF_ZOOM_STEP : -.25);
	return clampPdfZoom(direction === "in" ? Math.ceil((rawNext - .001) / PDF_ZOOM_STEP) * PDF_ZOOM_STEP : Math.floor((rawNext + .001) / PDF_ZOOM_STEP) * PDF_ZOOM_STEP);
}
/**
* Computes both the target committed zoom factor and the relative CSS preview
* transform scale during a live 2-finger pinch gesture.
*/
function computePinchZoom(initialZoom, initialDistance, currentDistance) {
	const safeInitialZoom = clampPdfZoom(initialZoom);
	if (!Number.isFinite(initialDistance) || initialDistance <= 1 || !Number.isFinite(currentDistance) || currentDistance <= 0) return {
		targetZoom: safeInitialZoom,
		previewScale: 1
	};
	const targetZoom = clampPdfZoom(safeInitialZoom * (currentDistance / initialDistance));
	return {
		targetZoom,
		previewScale: targetZoom / safeInitialZoom
	};
}
/**
* Preserves the user's focal reading point inside the scroll container when zoom
* transitions from previousZoom to nextZoom.
*/
function computeFocalScrollPosition(params) {
	const { scrollLeft, scrollTop, focalX, focalY, previousZoom, nextZoom } = params;
	if (previousZoom <= 0 || nextZoom <= 0) return {
		scrollLeft: Math.max(0, scrollLeft),
		scrollTop: Math.max(0, scrollTop)
	};
	const scaleRatio = nextZoom / previousZoom;
	const contentFocalX = scrollLeft + focalX;
	const contentFocalY = scrollTop + focalY;
	return {
		scrollLeft: Math.max(0, Math.round(contentFocalX * scaleRatio - focalX)),
		scrollTop: Math.max(0, Math.round(contentFocalY * scaleRatio - focalY))
	};
}
/**
* Computes a safe canvas devicePixelRatio so 3x-DPI mobile screens and high zoom (up to 300%)
* never allocate huge 15–25 MB GPU textures per page on Android WebView.
* Clamps normal reading DPR to `Math.min(dpr, 2)` and active flipping/scrolling preview to `1.15`.
*/
function computeSafeCanvasDpr(viewportWidth, viewportHeight, devicePixelRatio, maxCanvasPixels = 8e6, options) {
	const ceiling = options?.preview ? 1.15 : options?.maxDpr ?? 2;
	const baseDpr = Math.max(1, Math.min(devicePixelRatio || 1, ceiling));
	const area = Math.max(1, viewportWidth * viewportHeight);
	const maxDprForBudget = Math.sqrt(maxCanvasPixels / area);
	return Math.max(1, Math.min(baseDpr, maxDprForBudget));
}
function formatZoomPercent(zoom) {
	return `${Math.round(clampPdfZoom(zoom) * 100)}%`;
}
export { computeSafeCanvasDpr as a, computePinchZoom as i, clampPdfZoom as n, formatZoomPercent as o, computeFocalScrollPosition as r, stepPdfZoom as s, MIN_PDF_ZOOM as t };
