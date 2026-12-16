import { n as getActiveScrollLockCount } from "./backNavigation-ClvomH0w.js";
// src/lib/viewSessionState.ts
var DEFAULT_LIBRARY_STATE = {
	searchQuery: "",
	visibleBookLimit: 24,
	scrollY: 0
};
var DEFAULT_NOTEBOOK_STATE = {
	mode: "notes",
	activeNotebookId: "all",
	activeFolderId: "all",
	activeTag: null,
	activeNoteId: null,
	noteSearchQuery: "",
	mobilePane: "browse",
	noteMode: "read",
	selectedBookId: "all",
	selectedColor: "all",
	selectedKind: "all",
	groupBy: "book",
	bookGroupBy: "chapter",
	expandedTopicIdsByBook: {},
	expandedHighlightCardIds: [],
	searchQuery: "",
	visibleEntryLimit: 40,
	scrollY: 0
};
var DEFAULT_EXPLORE_STATE = {
	scopeMode: "all",
	singleBookId: null,
	multiBookIds: [],
	statusFilter: "all",
	query: "",
	showAllMatching: false,
	visibleLimit: 40,
	scrollY: 0
};
var libraryState = { ...DEFAULT_LIBRARY_STATE };
var notebookState = {
	...DEFAULT_NOTEBOOK_STATE,
	expandedTopicIdsByBook: {},
	expandedHighlightCardIds: []
};
var exploreState = {
	...DEFAULT_EXPLORE_STATE,
	multiBookIds: []
};
function getLibraryViewSession() {
	return libraryState;
}
function updateLibraryViewSession(patch) {
	libraryState = {
		...libraryState,
		...patch
	};
}
function getNotebookViewSession() {
	return notebookState;
}
function updateNotebookViewSession(patch) {
	notebookState = {
		...notebookState,
		...patch
	};
}
function getExploreViewSession() {
	return exploreState;
}
function updateExploreViewSession(patch) {
	exploreState = {
		...exploreState,
		...patch
	};
}
/**
* Tracks `window.scrollY` while no modal/reader scroll lock is active,
* and restores the last saved `scrollY` immediately after view mount.
*/
function attachWindowScrollPreservation(getSavedScrollY, saveScrollY) {
	if (typeof window === "undefined") return () => {};
	const targetY = Math.max(0, Math.round(getSavedScrollY()));
	let rafRestoreId = null;
	if (targetY > 0 && getActiveScrollLockCount() === 0) rafRestoreId = window.requestAnimationFrame(() => {
		rafRestoreId = null;
		if (getActiveScrollLockCount() === 0 && typeof window.scrollTo === "function") window.scrollTo({
			top: targetY,
			behavior: "auto"
		});
	});
	let scrollRafId = null;
	const onScroll = () => {
		if (getActiveScrollLockCount() > 0) return;
		if (scrollRafId !== null) return;
		scrollRafId = window.requestAnimationFrame(() => {
			scrollRafId = null;
			if (getActiveScrollLockCount() === 0) saveScrollY(Math.max(0, window.scrollY || 0));
		});
	};
	window.addEventListener("scroll", onScroll, { passive: true });
	return () => {
		window.removeEventListener("scroll", onScroll);
		if (rafRestoreId !== null) window.cancelAnimationFrame(rafRestoreId);
		if (scrollRafId !== null) window.cancelAnimationFrame(scrollRafId);
		if (getActiveScrollLockCount() === 0) saveScrollY(Math.max(0, window.scrollY || 0));
	};
}
export { updateExploreViewSession as a, getNotebookViewSession as i, getExploreViewSession as n, updateLibraryViewSession as o, getLibraryViewSession as r, updateNotebookViewSession as s, attachWindowScrollPreservation as t };
