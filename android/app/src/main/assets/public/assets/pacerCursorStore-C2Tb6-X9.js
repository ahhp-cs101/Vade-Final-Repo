import { r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { i as require_react } from "./react-vendor-EPqYEHRJ.js";
// src/lib/pacerCursorStore.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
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
export { usePacerPageWordIndex as n, createPacerCursorStore as t };
