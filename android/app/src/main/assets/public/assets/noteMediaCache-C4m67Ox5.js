import { s as createNoteMediaUrlCache } from "./noteMedia-B0nIVLRh.js";
import { F as getNoteMediaBlob } from "./vadeStorage-C9VBYOf4.js";
// src/lib/noteMediaCache.ts
var sharedNoteMediaCache = createNoteMediaUrlCache({
	maxEntries: 36,
	loadBlob: getNoteMediaBlob
});
function getCachedNoteMediaUrl(mediaId) {
	return sharedNoteMediaCache.getCachedUrl(mediaId);
}
function loadOrGetNoteMediaUrl(mediaId) {
	return sharedNoteMediaCache.loadOrGetUrl(mediaId);
}
function evictNoteMediaUrl(mediaId) {
	sharedNoteMediaCache.evict(mediaId);
}
function clearNoteMediaUrlCache() {
	sharedNoteMediaCache.clear();
}
export { loadOrGetNoteMediaUrl as i, evictNoteMediaUrl as n, getCachedNoteMediaUrl as r, clearNoteMediaUrlCache as t };
