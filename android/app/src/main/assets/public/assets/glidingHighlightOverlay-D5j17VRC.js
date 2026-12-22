import { p as getWordGlowThemeSpec } from "./bionicReading-CnG4aG1j.js";
import { l as isStrictEinkActiveInDom } from "./displayTheme-DLCqsuDr.js";
// src/lib/glidingHighlightOverlay.ts
/**
* Measures client rects for inline word elements relative to `hostEl` and merges
* rectangles that sit on the same visual line with normal inter-word spacing so
* multi-word chunks and whole sentences render as continuous, gap-free ribbons.
*/
function measureMergedLineBoxes(elements, hostEl) {
	if (elements.length === 0) return [];
	const hostRect = hostEl.getBoundingClientRect();
	if (hostRect.width <= 0 || hostRect.height <= 0) return [];
	const rawRects = [];
	for (let i = 0; i < elements.length; i++) {
		const clientRects = elements[i].getClientRects();
		for (let rIdx = 0; rIdx < clientRects.length; rIdx++) {
			const r = clientRects[rIdx];
			if (r.width < .5 || r.height < .5) continue;
			const left = r.left - hostRect.left;
			const top = r.top - hostRect.top;
			rawRects.push({
				left,
				top,
				right: left + r.width,
				bottom: top + r.height,
				width: r.width,
				height: r.height
			});
		}
	}
	if (rawRects.length === 0) return [];
	rawRects.sort((a, b) => {
		const midA = a.top + a.height * .5;
		const midB = b.top + b.height * .5;
		if (Math.abs(midA - midB) <= Math.max(4, Math.min(a.height, b.height) * .5)) return a.left - b.left;
		return midA - midB;
	});
	const merged = [];
	for (let i = 0; i < rawRects.length; i++) {
		const cur = rawRects[i];
		const last = merged[merged.length - 1];
		if (!last) {
			merged.push({ ...cur });
			continue;
		}
		const lastMidY = last.top + last.height * .5;
		const curMidY = cur.top + cur.height * .5;
		const sameLine = Math.abs(curMidY - lastMidY) <= Math.max(5, Math.min(last.height, cur.height) * .58);
		const maxBridgeGap = Math.max(30, cur.height * 2.4);
		const adjacent = cur.left - last.right <= maxBridgeGap && cur.right >= last.left - 8;
		if (sameLine && adjacent) {
			last.left = Math.min(last.left, cur.left);
			last.top = Math.min(last.top, cur.top);
			last.right = Math.max(last.right, cur.right);
			last.bottom = Math.max(last.bottom, cur.bottom);
			last.width = Math.max(1, last.right - last.left);
			last.height = Math.max(1, last.bottom - last.top);
		} else merged.push({ ...cur });
	}
	return merged;
}
var GLIDE_TRANSITION = "transform 110ms cubic-bezier(0.22, 1, 0.36, 1), width 110ms cubic-bezier(0.22, 1, 0.36, 1), height 110ms ease-out";
/**
* Imperative zero-rerender controller for the Dual-Layer Sentence Track + Gliding Word Track
* inside Reflow Mode and Study Notes. Pools overlay nodes directly in DOM for 60fps updates.
*/
function createGlidingHighlightController() {
	let rootLayer = null;
	let sentenceLayer = null;
	let activeLayer = null;
	let boundHost = null;
	let prevPrimaryTop = null;
	let prevPrimaryHeight = null;
	const ensureLayers = (hostEl) => {
		if (boundHost !== hostEl || !rootLayer || !rootLayer.isConnected) {
			rootLayer?.remove();
			rootLayer = document.createElement("div");
			rootLayer.setAttribute("data-vade-highlight-layer", "true");
			rootLayer.setAttribute("aria-hidden", "true");
			rootLayer.style.position = "absolute";
			rootLayer.style.inset = "0";
			rootLayer.style.pointerEvents = "none";
			rootLayer.style.overflow = "visible";
			rootLayer.style.zIndex = "15";
			sentenceLayer = document.createElement("div");
			sentenceLayer.setAttribute("data-testid", "pacer-sentence-track-layer");
			sentenceLayer.style.position = "absolute";
			sentenceLayer.style.inset = "0";
			sentenceLayer.style.pointerEvents = "none";
			sentenceLayer.style.overflow = "visible";
			activeLayer = document.createElement("div");
			activeLayer.setAttribute("data-testid", "pacer-gliding-word-layer");
			activeLayer.style.position = "absolute";
			activeLayer.style.inset = "0";
			activeLayer.style.pointerEvents = "none";
			activeLayer.style.overflow = "visible";
			rootLayer.appendChild(sentenceLayer);
			rootLayer.appendChild(activeLayer);
			hostEl.appendChild(rootLayer);
			boundHost = hostEl;
			prevPrimaryTop = null;
			prevPrimaryHeight = null;
		}
	};
	const syncBoxPool = (layer, count, testId) => {
		while (layer.childElementCount < count) {
			const boxEl = document.createElement("div");
			boxEl.setAttribute("data-testid", testId);
			boxEl.style.position = "absolute";
			boxEl.style.left = "0";
			boxEl.style.top = "0";
			boxEl.style.pointerEvents = "none";
			boxEl.style.willChange = "transform, width";
			layer.appendChild(boxEl);
		}
		while (layer.childElementCount > count) layer.lastElementChild?.remove();
		return Array.from(layer.children);
	};
	const clear = () => {
		if (sentenceLayer) while (sentenceLayer.firstChild) sentenceLayer.firstChild.remove();
		if (activeLayer) while (activeLayer.firstChild) activeLayer.firstChild.remove();
		prevPrimaryTop = null;
		prevPrimaryHeight = null;
	};
	const destroy = () => {
		clear();
		rootLayer?.remove();
		rootLayer = null;
		sentenceLayer = null;
		activeLayer = null;
		boundHost = null;
	};
	const sync = ({ hostEl, activeElements, sentenceElements, paperMode, highlightStyle, sentenceTrack }) => {
		if (!hostEl || activeElements.length === 0) {
			clear();
			return;
		}
		ensureLayers(hostEl);
		if (!sentenceLayer || !activeLayer) return;
		const spec = getWordGlowThemeSpec(paperMode, highlightStyle);
		const activeBoxes = measureMergedLineBoxes(activeElements, hostEl);
		if (activeBoxes.length === 0) {
			clear();
			return;
		}
		const sentenceBoxes = sentenceTrack && sentenceElements.length > 0 ? measureMergedLineBoxes(sentenceElements, hostEl) : [];
		sentenceLayer.style.mixBlendMode = spec.isEink ? "normal" : paperMode === "night" ? "screen" : "multiply";
		const strictEinkMotion = spec.isEink && isStrictEinkActiveInDom();
		const sentenceNodes = syncBoxPool(sentenceLayer, sentenceBoxes.length, "pacer-sentence-track-rect");
		for (let i = 0; i < sentenceBoxes.length; i++) {
			const box = sentenceBoxes[i];
			const node = sentenceNodes[i];
			node.style.transition = strictEinkMotion ? "none" : "opacity 140ms ease";
			node.style.transform = `translate3d(${(box.left - 2).toFixed(1)}px, ${(box.top - .5).toFixed(1)}px, 0)`;
			node.style.width = `${(box.width + 4).toFixed(1)}px`;
			node.style.height = `${(box.height + 1).toFixed(1)}px`;
			node.style.borderRadius = spec.isEink ? "2px" : "4px";
			node.style.backgroundColor = spec.sentenceFillRgba;
			node.style.border = "none";
		}
		const leadBox = activeBoxes[0];
		const sameLineAsPrev = !strictEinkMotion && prevPrimaryTop !== null && prevPrimaryHeight !== null && Math.abs(leadBox.top - prevPrimaryTop) <= Math.max(6, Math.min(leadBox.height, prevPrimaryHeight) * .6);
		activeLayer.style.mixBlendMode = spec.blendMode;
		const activeNodes = syncBoxPool(activeLayer, activeBoxes.length, "pacer-gliding-word-rect");
		for (let i = 0; i < activeBoxes.length; i++) {
			const box = activeBoxes[i];
			const node = activeNodes[i];
			node.style.transition = sameLineAsPrev && i === 0 ? GLIDE_TRANSITION : "none";
			if (highlightStyle === "underline") {
				node.style.transform = `translate3d(${box.left.toFixed(1)}px, ${(box.bottom - 1).toFixed(1)}px, 0)`;
				node.style.width = `${Math.max(6, box.width).toFixed(1)}px`;
				node.style.height = `${spec.underlineHeightPx}px`;
				node.style.borderRadius = "9999px";
				node.style.backgroundColor = spec.underlineColor;
				node.style.border = "none";
			} else if (highlightStyle === "contrast") {
				node.style.transform = `translate3d(${(box.left - 2.5).toFixed(1)}px, ${(box.top - 1).toFixed(1)}px, 0)`;
				node.style.width = `${(box.width + 5).toFixed(1)}px`;
				node.style.height = `${(box.height + 2).toFixed(1)}px`;
				node.style.borderRadius = spec.isEink ? "2px" : "5px";
				node.style.backgroundColor = "transparent";
				node.style.border = `${spec.strokeWidthPx || 1.75}px solid ${spec.strokeColor}`;
			} else {
				node.style.transform = `translate3d(${(box.left - 2.5).toFixed(1)}px, ${(box.top - 1).toFixed(1)}px, 0)`;
				node.style.width = `${(box.width + 5).toFixed(1)}px`;
				node.style.height = `${(box.height + 2).toFixed(1)}px`;
				node.style.borderRadius = spec.isEink ? "3px" : "5px";
				node.style.backgroundColor = spec.fillRgba;
				node.style.border = spec.strokeWidthPx > 0 ? `${spec.strokeWidthPx}px solid ${spec.strokeColor}` : "none";
			}
		}
		prevPrimaryTop = leadBox.top;
		prevPrimaryHeight = leadBox.height;
	};
	return {
		sync,
		clear,
		destroy
	};
}
export { createGlidingHighlightController as t };
