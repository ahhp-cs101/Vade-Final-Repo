import { r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { i as require_react } from "./react-vendor-EPqYEHRJ.js";
// src/lib/floatingWindowDrag.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Clamp floating window coordinates cleanly inside the active visual viewport
* (accounting for Android soft keyboard shrink and visual viewport offset).
*/
function clampFloatingPosition({ left, top, boxWidth, boxHeight, viewport, margin = 8, topClearance = 8, bottomClearance = 8 }) {
	const vw = Math.max(1, Math.round(viewport.visualWidth || 1));
	const vh = Math.max(1, Math.round(viewport.visualHeight || 1));
	const vTop = Math.max(0, Math.round(viewport.visualOffsetTop || 0));
	const safeTop = Math.max(0, Math.round(viewport.safeAreaTop || 0));
	const safeW = Math.max(0, boxWidth);
	const safeH = Math.max(0, boxHeight);
	const minLeft = margin;
	const maxLeft = Math.max(minLeft, vw - safeW - margin);
	const minTop = vTop + safeTop + topClearance;
	const maxTop = Math.max(minTop, vTop + vh - safeH - bottomClearance);
	return {
		left: Math.round(Math.max(minLeft, Math.min(maxLeft, left))),
		top: Math.round(Math.max(minTop, Math.min(maxTop, top)))
	};
}
/**
* Compute context-anchored initial coordinates above or below a text selection
* inside the active visual viewport. Returns null if anchorRect is missing or off-screen.
*/
function computeAnchoredFloatingPosition({ anchorRect, boxWidth, boxHeight, viewport, chromeVisible = true, wordPacerEnabled = false, isKeyboardOpen = false, margin = 10, anchorGap = 12 }) {
	Math.max(1, Math.round(viewport.visualWidth || 1));
	const vh = Math.max(1, Math.round(viewport.visualHeight || 1));
	const vTop = Math.max(0, Math.round(viewport.visualOffsetTop || 0));
	const safeTop = Math.max(0, Math.round(viewport.safeAreaTop || 0));
	if (!anchorRect || anchorRect.width <= 0 || anchorRect.bottom < vTop || anchorRect.top > vTop + vh) return null;
	const centerX = anchorRect.left + anchorRect.width / 2;
	const rawLeft = Math.round(centerX - boxWidth / 2);
	const aboveTop = anchorRect.top - boxHeight - anchorGap;
	const belowTop = anchorRect.bottom + anchorGap + 22;
	const topClearance = isKeyboardOpen ? 8 : chromeVisible ? 62 : 16;
	const bottomClearance = isKeyboardOpen ? 10 : wordPacerEnabled ? chromeVisible ? 140 : 86 : chromeVisible ? 76 : 20;
	const topSafeMin = vTop + safeTop + topClearance;
	const bottomSafeMax = Math.max(topSafeMin, vTop + vh - boxHeight - bottomClearance);
	let rawTop;
	if (aboveTop >= topSafeMin) rawTop = aboveTop;
	else if (belowTop <= bottomSafeMax) rawTop = belowTop;
	else rawTop = Math.max(topSafeMin, Math.min(bottomSafeMax, aboveTop));
	return clampFloatingPosition({
		left: rawLeft,
		top: rawTop,
		boxWidth,
		boxHeight,
		viewport,
		margin,
		topClearance,
		bottomClearance
	});
}
var DRAG_MOVE_THRESHOLD_PX = 3;
/**
* Pointer-captured 60fps floating window drag hook with automatic visual-viewport
* and keyboard clamping when the card expands or the soft keyboard opens.
*/
function useFloatingWindowDrag({ containerRef, isOpen, resetKey, viewport, margin = 8, topClearance = 8, bottomClearance = 8 }) {
	const [manualCoords, setManualCoords] = (0, import_react.useState)(null);
	const [isDragging, setIsDragging] = (0, import_react.useState)(false);
	const viewportRef = (0, import_react.useRef)(viewport);
	viewportRef.current = viewport;
	const boundsConfigRef = (0, import_react.useRef)({
		margin,
		topClearance,
		bottomClearance
	});
	boundsConfigRef.current = {
		margin,
		topClearance,
		bottomClearance
	};
	const clearImperativeStyles = (0, import_react.useCallback)(() => {
		const el = containerRef.current;
		if (!el) return;
		el.style.left = "";
		el.style.top = "";
		el.style.right = "";
		el.style.bottom = "";
		el.style.transform = "";
	}, [containerRef]);
	(0, import_react.useEffect)(() => {
		clearImperativeStyles();
		setManualCoords(null);
		setIsDragging(false);
	}, [
		isOpen,
		resetKey,
		clearImperativeStyles
	]);
	const clampExistingCoords = (0, import_react.useCallback)(() => {
		const el = containerRef.current;
		if (!el) return;
		setManualCoords((prev) => {
			if (!prev) return prev;
			const clamped = clampFloatingPosition({
				left: prev.left,
				top: prev.top,
				boxWidth: el.offsetWidth || el.getBoundingClientRect().width,
				boxHeight: el.offsetHeight || el.getBoundingClientRect().height,
				viewport: viewportRef.current,
				margin: boundsConfigRef.current.margin,
				topClearance: boundsConfigRef.current.topClearance,
				bottomClearance: boundsConfigRef.current.bottomClearance
			});
			if (clamped.left === prev.left && clamped.top === prev.top) return prev;
			return clamped;
		});
	}, [containerRef]);
	(0, import_react.useLayoutEffect)(() => {
		if (!isOpen || !manualCoords) return;
		clampExistingCoords();
	}, [
		isOpen,
		manualCoords,
		viewport.visualWidth,
		viewport.visualHeight,
		viewport.visualOffsetTop,
		viewport.safeAreaTop,
		viewport.isKeyboardOpen,
		margin,
		topClearance,
		bottomClearance,
		clampExistingCoords
	]);
	(0, import_react.useEffect)(() => {
		const el = containerRef.current;
		if (!isOpen || !manualCoords || !el || typeof ResizeObserver === "undefined") return;
		const ro = new ResizeObserver(() => {
			clampExistingCoords();
		});
		ro.observe(el);
		return () => ro.disconnect();
	}, [
		isOpen,
		manualCoords,
		containerRef,
		clampExistingCoords
	]);
	return {
		manualCoords,
		isDragging,
		handleDragPointerDown: (0, import_react.useCallback)((e) => {
			if (e.button !== 0 && e.pointerType === "mouse") return;
			const interactiveChild = e.target?.closest("button, input, textarea, select, a");
			if (interactiveChild && interactiveChild !== e.currentTarget) return;
			const containerEl = containerRef.current;
			if (!containerEl) return;
			e.preventDefault();
			e.stopPropagation();
			const handleEl = e.currentTarget;
			const pointerId = e.pointerId;
			try {
				handleEl.setPointerCapture(pointerId);
			} catch {}
			const rect = containerEl.getBoundingClientRect();
			const boxWidth = containerEl.offsetWidth || rect.width;
			const boxHeight = containerEl.offsetHeight || rect.height;
			const startClientX = e.clientX;
			const startClientY = e.clientY;
			const startLeft = rect.left;
			const startTop = rect.top;
			let latestLeft = startLeft;
			let latestTop = startTop;
			let moved = false;
			let rafId = null;
			const computeClamped = (clientX, clientY) => clampFloatingPosition({
				left: startLeft + (clientX - startClientX),
				top: startTop + (clientY - startClientY),
				boxWidth,
				boxHeight,
				viewport: viewportRef.current,
				margin: boundsConfigRef.current.margin,
				topClearance: boundsConfigRef.current.topClearance,
				bottomClearance: boundsConfigRef.current.bottomClearance
			});
			const flushFrame = () => {
				rafId = null;
				containerEl.style.left = `${latestLeft}px`;
				containerEl.style.top = `${latestTop}px`;
				containerEl.style.right = "auto";
				containerEl.style.bottom = "auto";
				containerEl.style.transform = "none";
			};
			const onPointerMove = (ev) => {
				if (ev.pointerId !== pointerId) return;
				ev.preventDefault();
				const dist = Math.hypot(ev.clientX - startClientX, ev.clientY - startClientY);
				if (!moved && dist >= DRAG_MOVE_THRESHOLD_PX) {
					moved = true;
					setIsDragging(true);
				}
				if (!moved) return;
				const clamped = computeClamped(ev.clientX, ev.clientY);
				latestLeft = clamped.left;
				latestTop = clamped.top;
				if (rafId === null) rafId = window.requestAnimationFrame(flushFrame);
			};
			const finishDrag = (ev) => {
				if (ev.pointerId !== pointerId) return;
				if (rafId !== null) {
					window.cancelAnimationFrame(rafId);
					rafId = null;
				}
				window.removeEventListener("pointermove", onPointerMove);
				window.removeEventListener("pointerup", finishDrag);
				window.removeEventListener("pointercancel", finishDrag);
				try {
					if (handleEl.hasPointerCapture(pointerId)) handleEl.releasePointerCapture(pointerId);
				} catch {}
				setIsDragging(false);
				if (moved) {
					const finalCoords = computeClamped(ev.clientX, ev.clientY);
					latestLeft = finalCoords.left;
					latestTop = finalCoords.top;
					flushFrame();
					setManualCoords(finalCoords);
				}
			};
			window.addEventListener("pointermove", onPointerMove, { passive: false });
			window.addEventListener("pointerup", finishDrag);
			window.addEventListener("pointercancel", finishDrag);
		}, [containerRef]),
		resetPosition: (0, import_react.useCallback)(() => {
			clearImperativeStyles();
			setManualCoords(null);
		}, [clearImperativeStyles])
	};
}
export { useFloatingWindowDrag as n, computeAnchoredFloatingPosition as t };
