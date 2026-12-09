const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/pdfReaderEngine-BddMNJ8I.js","assets/rolldown-runtime-nwr4M8im.js","assets/pdfjs-vendor-CZpNmgI0.js","assets/topicEngine-CNcTgj1X.js","assets/bookAbbreviationExtractor-BGsjjUcT.js","assets/nativeSafBridge-yTDSVMwr.js","assets/dist-BsfMueFZ.js","assets/pdfCoordinateTransform-Bvs0MCFC.js","assets/searchIndexEngine-Trvq3N8d.js","assets/vadeStorage-x_e7qZ09.js","assets/bionicReading-BHPj6982.js","assets/pdfAnnotationWriter-PhFkJQGV.js","assets/pdf-lib-vendor-p3bLnZtP.js","assets/annotationGeometry-awbS-uSb.js","assets/LibraryView-CEupZLll.js","assets/react-vendor-tkdAD2fG.js","assets/ui-vendor-BIg7IpWZ.js","assets/scrollLock-l72molDD.js","assets/NotebookView-CQyI2Wp2.js","assets/clipboard-ZbRLLtnZ.js","assets/MarkdownRichText-0t0CgzPV.js","assets/markdownEngine-CxdwY_7h.js","assets/ReviewView-BOgptX2W.js","assets/MarkdownFormatToolbar-DQxmUBq3.js","assets/smartClozeEngine-C2xESI6J.js","assets/textTokenizer-Bkxjzhsw.js","assets/speechPreferences-Cyvl385j.js","assets/hybridSpeechEngine-Dxi7hdYA.js","assets/PdfReaderView-C7MCvUMP.js","assets/GlobalSearchModal-Db0jciPx.js","assets/BackupRestoreModal-Dgbk98_g.js","assets/BookMetadataModal-DBe-p1gB.js","assets/DeleteBookModal-Bqr0sAmz.js","assets/JobAlertModal-CUtYXcXy.js","assets/WorkspacePreferencesDrawer-BeoVQKPV.js","assets/SmartClozeComposerModal-Clt0rigJ.js","assets/FirstRunSetupView-DEK8JJN-.js","assets/BookAbbreviationsModal-D9z7D8lG.js","assets/BookEnrichmentModal-CUImIj0Z.js"])))=>i.map(i=>d[i]);
import { r as __toESM } from "./rolldown-runtime-nwr4M8im.js";
import { i as require_react, n as require_client, t as require_jsx_runtime } from "./react-vendor-tkdAD2fG.js";
import { A as RotateCcw, Ft as BookText, It as BookOpen, Lt as BookMarked, Mt as Check, Ot as ChevronUp, P as Play, Q as Info, R as Pause, S as Shuffle, Tt as CircleAlert, Ut as ArrowLeft, X as Library, Z as Layers, b as SlidersHorizontal, bt as Compass, ct as FilePlus2, i as WifiOff, jt as ChevronDown, kt as ChevronRight, r as X, u as TriangleAlert, v as Square, w as Search, wt as CircleCheck } from "./ui-vendor-BIg7IpWZ.js";
import { C as writeBackupFileToNativeSafFolder, S as syncNativeSystemBarsStyle, _ as scanSavedTextbookFolderViaNativeSaf, a as isNativeAndroid, d as pickPdfsViaNativeSaf, f as pickTextbookFolderAndScanViaNativeSaf, h as savePdfBytesAsNewDocumentViaNativeSaf, i as deleteNativeImportedPdfFile, l as pickBackupFolderViaNativeSaf, n as consumePendingExternalPdfFromNative, o as isUserCancelledSafError, p as readFullPdfBytesFromNativeSaf, r as consumePendingLaunchTabFromNative, s as openNativeChunkedWriteSession, t as checkNativeSafUriAccessible, u as pickPdfViaNativeSaf, x as syncNativeStudyWidget } from "./nativeSafBridge-yTDSVMwr.js";
import { d as mergeCustomPronunciationLists, f as sanitizeCustomPronunciationRules, p as saveSpeechPreferences, u as loadSpeechPreferences } from "./speechPreferences-Cyvl385j.js";
import { S as toggleTopicCompleted, _ as recordVisitedPage, b as scheduleFsrsCard, c as findTopicForPage, f as markAllTopicsUnreadInBook, h as pickBalancedRandomTopics, m as mergeDeepScannedTopics, n as buildExploreTopicFeed, o as computeBookProgress, p as markTopicUnreadInBook, v as recordVisitedPagesBatch, x as scheduleTopicResurface } from "./topicEngine-CNcTgj1X.js";
import { A as saveBookMeta, C as getPdfBlob, D as restoreWorkspaceSnapshot, E as requestPersistentStorage, F as savePageTextEntries, I as savePageTextEntriesChunked, L as savePdfBlob, N as saveCardsBatch, O as saveAnnotation, P as saveLog, R as computeBookDeleteImpact, S as getIndexedPagesForBook, T as purgeOrphanedCardImages, _ as getAllLogs, a as VADE_DB_NAME, c as deleteBookWithOptions, d as deletePdfBlob, f as getAllAnnotations, g as getAllIndexedPageCountsByBook, h as getAllCards, i as STORE_PAGE_TEXT, j as saveCard, k as saveAnnotationsBatch, l as deleteCard, m as getAllCardImageBlobs, n as STORE_INDEX_META, o as clearAllPageTextIndexes, p as getAllBooks, r as STORE_INVERTED_POSTINGS, s as deleteAnnotation, t as STORE_CONCEPT_FACTS, u as deletePageTextIndexForBook, v as getAnnotationsForBook, w as getStorageHealthDiagnostics, x as getIndexedPageNumbersByBook } from "./vadeStorage-x_e7qZ09.js";
import { c as resolveTrailingFailedPages, i as detectReferenceOrIndexPage, n as buildPageTextEntryId, o as normalizePdfIndexLigatures, u as sharedPageTextLruCache } from "./searchIndexEngine-Trvq3N8d.js";
import { n as normalizeSearchToken, r as tokenizeForSearchIndex, t as findFuzzyVocabMatches } from "./textTokenizer-Bkxjzhsw.js";
import { i as registerPlugin } from "./dist-BsfMueFZ.js";
// \0vite/modulepreload-polyfill.js
(function polyfill() {
	const relList = document.createElement("link").relList;
	if (relList && relList.supports && relList.supports("modulepreload")) return;
	for (const link of document.querySelectorAll("link[rel=\"modulepreload\"]")) processPreload(link);
	new MutationObserver((mutations) => {
		for (const mutation of mutations) {
			if (mutation.type !== "childList") continue;
			for (const node of mutation.addedNodes) if (node.tagName === "LINK" && node.rel === "modulepreload") processPreload(node);
		}
	}).observe(document, {
		childList: true,
		subtree: true
	});
	function getFetchOpts(link) {
		const fetchOpts = {};
		if (link.integrity) fetchOpts.integrity = link.integrity;
		if (link.referrerPolicy) fetchOpts.referrerPolicy = link.referrerPolicy;
		if (link.crossOrigin === "use-credentials") fetchOpts.credentials = "include";
		else if (link.crossOrigin === "anonymous") fetchOpts.credentials = "omit";
		else fetchOpts.credentials = "same-origin";
		return fetchOpts;
	}
	function processPreload(link) {
		if (link.ep) return;
		link.ep = true;
		const fetchOpts = getFetchOpts(link);
		fetch(link.href, fetchOpts);
	}
})();
// src/polyfills.ts
/**
* Safe runtime polyfills for HarmonyOS 3.0, Android System WebView, and E-Ink tablets
* running Chromium 91–143 so pdfjs-dist v6+ never crashes on startup or page load.
*/
if (typeof Object.hasOwn !== "function") Object.hasOwn = function hasOwn(obj, prop) {
	return Object.prototype.hasOwnProperty.call(Object(obj), prop);
};
if (typeof globalThis.Iterator === "undefined") {
	const iterProto = Object.getPrototypeOf(Object.getPrototypeOf([][Symbol.iterator]()));
	const IteratorCtor = function Iterator() {};
	IteratorCtor.prototype = iterProto || {};
	IteratorCtor.from = function from(obj) {
		if (obj != null && typeof obj[Symbol.iterator] === "function") return obj[Symbol.iterator]();
		return obj;
	};
	globalThis.Iterator = IteratorCtor;
}
var u8Ctor = Uint8Array;
if (typeof u8Ctor.fromBase64 !== "function" && typeof atob === "function") u8Ctor.fromBase64 = function fromBase64(str) {
	const clean = str.replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/");
	const binary = atob(clean);
	const bytes = new Uint8Array(binary.length);
	for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
	return bytes;
};
var u8Proto = Uint8Array.prototype;
if (typeof u8Proto.toBase64 !== "function" && typeof btoa === "function") u8Proto.toBase64 = function toBase64() {
	let binary = "";
	const chunkSize = 32768;
	for (let i = 0; i < this.length; i += chunkSize) binary += String.fromCharCode(...this.subarray(i, i + chunkSize));
	return btoa(binary);
};
if (typeof Promise.withResolvers !== "function") Promise.withResolvers = function withResolvers() {
	let resolve;
	let reject;
	return {
		promise: new Promise((res, rej) => {
			resolve = res;
			reject = rej;
		}),
		resolve,
		reject
	};
};
if (typeof Promise.try !== "function") Promise.try = function promiseTry(fn, ...args) {
	return new Promise((resolve, reject) => {
		try {
			resolve(fn(...args));
		} catch (err) {
			reject(err);
		}
	});
};
if (typeof URL !== "undefined" && typeof URL.parse !== "function") URL.parse = function urlParse(url, base) {
	try {
		return base !== void 0 ? new URL(url, base) : new URL(url);
	} catch {
		return null;
	}
};
var mapProto = Map.prototype;
if (typeof mapProto.getOrInsert !== "function") mapProto.getOrInsert = function getOrInsert(key, defaultValue) {
	if (this.has(key)) return this.get(key);
	this.set(key, defaultValue);
	return defaultValue;
};
if (typeof mapProto.getOrInsertComputed !== "function") mapProto.getOrInsertComputed = function getOrInsertComputed(key, callbackFn) {
	if (this.has(key)) return this.get(key);
	const value = callbackFn(key);
	this.set(key, value);
	return value;
};
var weakMapProto = WeakMap.prototype;
if (typeof weakMapProto.getOrInsert !== "function") weakMapProto.getOrInsert = function getOrInsert(key, defaultValue) {
	if (this.has(key)) return this.get(key);
	this.set(key, defaultValue);
	return defaultValue;
};
if (typeof weakMapProto.getOrInsertComputed !== "function") weakMapProto.getOrInsertComputed = function getOrInsertComputed(key, callbackFn) {
	if (this.has(key)) return this.get(key);
	const value = callbackFn(key);
	this.set(key, value);
	return value;
};
// src/lib/displayTheme.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_client = require_client();
var THEME_STORAGE_KEY = "vade_theme";
/**
* Safely parse persisted theme preference with graceful fallback to OS dark mode.
*/
function parseSavedDisplayTheme(raw, prefersDark) {
	if (raw === "light" || raw === "dark" || raw === "eink" || raw === "eink-dark") return raw;
	return prefersDark ? "dark" : "light";
}
/**
* Computes HTML root classes so `.dark`, `.eink`, and `.eink-dark` behave deterministically.
* Note: `eink-dark` intentionally activates BOTH `.dark` and `.eink-dark` so all dark:*
* surface/text utilities apply universally without split-brain contrast, while `.eink-dark`
* enforces pure #000000/#FFFFFF high-contrast styling and zero animations/shadows.
*/
function getThemeHtmlClasses(theme) {
	return {
		dark: theme === "dark" || theme === "eink-dark",
		eink: theme === "eink",
		einkDark: theme === "eink-dark"
	};
}
/**
* Browser / Android WebView status bar theme-color value for each display mode.
*/
function getThemeMetaColor(theme) {
	switch (theme) {
		case "dark": return "#0B0E11";
		case "eink": return "#FFFFFF";
		case "eink-dark": return "#000000";
		default: return "#1E4D45";
	}
}
/**
* Resolves the custom Light / Dark app brand icon path for the active display mode.
*/
function getAppIconSrc(theme) {
	return theme === "dark" || theme === "eink-dark" ? "/vade-icon-dark.png" : "/vade-icon-light.png";
}
/**
* Maps global DisplayTheme to the initial PDF reader paper surface.
*/
function getDefaultReaderPaperMode(theme) {
	if (theme === "eink-dark") return "eink-dark";
	if (theme === "eink") return "eink";
	if (theme === "dark") return "night";
	return "paper";
}
/**
* Distinct 16-level grayscale shading steps calibrated for Carta E-Ink displays.
* - Light E-Ink uses `mix-blend-mode: multiply` over jet-black text on pure white paper.
* - Dark E-Ink uses `mix-blend-mode: screen` over crisp white text on pure black paper.
*/
function getEinkHighlightStyle(color, darkEink = false) {
	if (darkEink) switch (color) {
		case "amber": return {
			fill: "#4A4A4A",
			stroke: "#FFFFFF",
			opacity: .78,
			swatchBg: "#4A4A4A"
		};
		case "sage": return {
			fill: "#3E3E3E",
			stroke: "#E5E5E5",
			opacity: .78,
			swatchBg: "#3E3E3E"
		};
		case "slate": return {
			fill: "#575757",
			stroke: "#FFFFFF",
			opacity: .74,
			swatchBg: "#575757"
		};
		case "rose": return {
			fill: "#636363",
			stroke: "#FFFFFF",
			opacity: .72,
			swatchBg: "#636363"
		};
		case "violet": return {
			fill: "#4F4F4F",
			stroke: "#E5E5E5",
			opacity: .75,
			swatchBg: "#4F4F4F"
		};
		default: return {
			fill: "#444444",
			stroke: "#D4D4D4",
			opacity: .76,
			swatchBg: "#444444"
		};
	}
	switch (color) {
		case "amber": return {
			fill: "#D4D4D4",
			stroke: "#000000",
			opacity: .72,
			swatchBg: "#D4D4D4"
		};
		case "sage": return {
			fill: "#C2C2C2",
			stroke: "#171717",
			opacity: .72,
			swatchBg: "#C2C2C2"
		};
		case "slate": return {
			fill: "#B5B5B5",
			stroke: "#000000",
			opacity: .68,
			swatchBg: "#B5B5B5"
		};
		case "rose": return {
			fill: "#A3A3A3",
			stroke: "#000000",
			opacity: .62,
			swatchBg: "#A3A3A3"
		};
		case "violet": return {
			fill: "#BDBDBD",
			stroke: "#171717",
			opacity: .66,
			swatchBg: "#BDBDBD"
		};
		default: return {
			fill: "#CCCCCC",
			stroke: "#262626",
			opacity: .7,
			swatchBg: "#CCCCCC"
		};
	}
}
/**
* Zero-swipe tap-zone hit-testing for Android E-Ink readers (Boox, Bigme, Supernote).
* Left 22% turns to previous page, right 22% turns to next page, center toggles chrome.
*/
function evaluateEinkTapZone(xFraction, enabled) {
	if (!enabled || !Number.isFinite(xFraction)) return "center";
	if (xFraction <= .22) return "prev";
	if (xFraction >= .78) return "next";
	return "center";
}
/**
* Maps standard keyboard and Android E-Ink hardware page-turn buttons
* (Volume Up/Down, PageUp/PageDown, Arrow keys, Space) to discrete page turns.
*/
function mapHardwareKeyToPageAction(key) {
	switch (key) {
		case "ArrowRight":
		case "PageDown":
		case "AudioVolumeDown":
		case "VolumeDown":
		case " ": return "next";
		case "ArrowLeft":
		case "PageUp":
		case "AudioVolumeUp":
		case "VolumeUp": return "prev";
		default: return null;
	}
}
// src/lib/backNavigation.ts
/**
* Pure LIFO back-navigation stack used to route Android hardware/gesture back events
* and desktop Escape presses to the topmost active menu, dialog, drawer, or screen.
*/
var BackNavigationStack = class {
	constructor() {
		this.entries = [];
		this.nextId = 1;
	}
	register(handler, options) {
		const id = this.nextId++;
		this.entries.push({
			id,
			handler,
			dismissOnEscape: Boolean(options?.dismissOnEscape)
		});
		return () => {
			this.entries = this.entries.filter((entry) => entry.id !== id);
		};
	}
	/**
	* Invokes registered handlers from most-recently-mounted to oldest until one returns true.
	* Returns true if the back event was consumed, false if the host OS should background the app.
	*/
	handleBack() {
		for (let i = this.entries.length - 1; i >= 0; i--) {
			const entry = this.entries[i];
			try {
				if (entry.handler()) return true;
			} catch {}
		}
		return false;
	}
	/**
	* Invokes only Escape-enabled handlers in LIFO order, stopping at the topmost consumer.
	*/
	handleEscape() {
		for (let i = this.entries.length - 1; i >= 0; i--) {
			const entry = this.entries[i];
			if (!entry.dismissOnEscape) continue;
			try {
				if (entry.handler()) return true;
			} catch {}
		}
		return false;
	}
	size() {
		return this.entries.length;
	}
	clear() {
		this.entries = [];
	}
};
var appBackStack = new BackNavigationStack();
if (typeof window !== "undefined") {
	window.__vadeHandleBack = () => appBackStack.handleBack();
	window.addEventListener("keydown", (e) => {
		if (e.key !== "Escape" || e.defaultPrevented) return;
		if (appBackStack.handleEscape()) e.preventDefault();
	});
}
/**
* Registers a back-gesture handler while `enabled` is true.
* Optionally also handles Escape in LIFO stack order when `dismissOnEscape` is true.
*/
function useBackHandler(handler, enabled = true, options) {
	const handlerRef = (0, import_react.useRef)(handler);
	handlerRef.current = handler;
	const dismissOnEscape = Boolean(options?.dismissOnEscape);
	(0, import_react.useEffect)(() => {
		if (!enabled) return;
		return appBackStack.register(() => handlerRef.current(), { dismissOnEscape });
	}, [enabled, dismissOnEscape]);
}
// src/lib/pdfDocumentPool.ts
function defaultDisposeCanvas(canvas) {
	try {
		canvas.width = 0;
		canvas.height = 0;
	} catch {}
}
/**
* Warm Multi-Volume PDF Document & Page Bitmap LRU Pool.
*
* Keeps the 2–3 most recently read textbooks resident in memory along with a tightly
* bounded LRU of rendered page bitmaps so switching tabs between reference volumes
* (e.g. Miller's ↔ Stoelting ↔ Morgan & Mikhail) completes in <50ms with zero reload
* flicker, while strictly capping GPU & WebView RAM via deterministic eviction.
*/
var PdfDocumentPool = class {
	constructor(options) {
		this.entries = /* @__PURE__ */ new Map();
		this.inFlight = /* @__PURE__ */ new Map();
		const mobile = typeof window !== "undefined" && isNativeAndroid();
		this.maxHandles = Math.max(1, options?.maxHandles ?? (mobile ? 2 : 3));
		this.maxBitmapsPerBook = Math.max(2, options?.maxBitmapsPerBook ?? (mobile ? 5 : 8));
		this.disposeCanvas = options?.onDisposeCanvas ?? defaultDisposeCanvas;
	}
	getMaxHandles() {
		return this.maxHandles;
	}
	getMaxBitmapsPerBook() {
		return this.maxBitmapsPerBook;
	}
	getWarmBookIds() {
		return Array.from(this.entries.keys());
	}
	getEntry(bookId) {
		const entry = this.entries.get(bookId) ?? null;
		if (entry) {
			entry.lastUsedAt = Date.now();
			this.entries.delete(bookId);
			this.entries.set(bookId, entry);
		}
		return entry;
	}
	async acquire(bookId, sourceKey, opener) {
		const existing = this.entries.get(bookId);
		if (existing) {
			if (existing.sourceKey === sourceKey) {
				existing.lastUsedAt = Date.now();
				this.entries.delete(bookId);
				this.entries.set(bookId, existing);
				return existing;
			}
			await this.release(bookId);
		}
		const inflightKey = `${bookId}::${sourceKey}`;
		const pending = this.inFlight.get(inflightKey);
		if (pending) return pending;
		const promise = (async () => {
			const opened = await opener();
			const now = Date.now();
			const entry = {
				bookId,
				sourceKey,
				pdfDoc: opened.pdfDoc,
				destroy: opened.destroy,
				openedAt: now,
				lastUsedAt: now,
				bitmapCache: /* @__PURE__ */ new Map()
			};
			while (this.entries.size >= this.maxHandles) {
				const oldestBookId = this.entries.keys().next().value;
				if (oldestBookId === void 0 || oldestBookId === bookId) break;
				await this.release(oldestBookId);
			}
			this.entries.set(bookId, entry);
			return entry;
		})().finally(() => {
			this.inFlight.delete(inflightKey);
		});
		this.inFlight.set(inflightKey, promise);
		return promise;
	}
	getCachedBitmap(bookId, pageNumber, geometryKey) {
		const entry = this.entries.get(bookId);
		if (!entry) return null;
		const hit = entry.bitmapCache.get(pageNumber);
		if (!hit) return null;
		if (geometryKey && hit.geometryKey !== geometryKey) return null;
		if (hit.canvas.width === 0 || hit.canvas.height === 0) {
			entry.bitmapCache.delete(pageNumber);
			return null;
		}
		entry.bitmapCache.delete(pageNumber);
		entry.bitmapCache.set(pageNumber, hit);
		return hit;
	}
	putCachedBitmap(bookId, bitmap) {
		const entry = this.entries.get(bookId);
		if (!entry) {
			this.disposeCanvas(bitmap.canvas);
			return;
		}
		const existing = entry.bitmapCache.get(bitmap.pageNumber);
		if (existing && existing.canvas !== bitmap.canvas) this.disposeCanvas(existing.canvas);
		entry.bitmapCache.delete(bitmap.pageNumber);
		entry.bitmapCache.set(bitmap.pageNumber, bitmap);
		while (entry.bitmapCache.size > this.maxBitmapsPerBook) {
			const oldestPage = entry.bitmapCache.keys().next().value;
			if (oldestPage === void 0) break;
			const evicted = entry.bitmapCache.get(oldestPage);
			entry.bitmapCache.delete(oldestPage);
			if (evicted) this.disposeCanvas(evicted.canvas);
		}
	}
	clearBitmapsForBook(bookId) {
		const entry = this.entries.get(bookId);
		if (!entry) return;
		for (const bmp of entry.bitmapCache.values()) this.disposeCanvas(bmp.canvas);
		entry.bitmapCache.clear();
	}
	setBookAspectRatio(bookId, aspectRatio) {
		const entry = this.entries.get(bookId);
		if (entry && Number.isFinite(aspectRatio) && aspectRatio > .3 && aspectRatio < 3.5) entry.defaultAspectRatio = aspectRatio;
	}
	getBookAspectRatio(bookId) {
		return this.entries.get(bookId)?.defaultAspectRatio;
	}
	async release(bookId) {
		const entry = this.entries.get(bookId);
		if (!entry) return;
		this.entries.delete(bookId);
		for (const bmp of entry.bitmapCache.values()) this.disposeCanvas(bmp.canvas);
		entry.bitmapCache.clear();
		try {
			await entry.destroy();
		} catch {}
	}
	/**
	* Keeps only the specified active book warm and releases all other cached handles
	* (useful when leaving the reader or on memory pressure).
	*/
	async releaseInactive(keepBookId) {
		const toDrop = Array.from(this.entries.keys()).filter((id) => id !== keepBookId);
		for (const id of toDrop) await this.release(id);
	}
	async clearAll() {
		await this.releaseInactive(null);
	}
};
var sharedPdfDocumentPool = new PdfDocumentPool();
function getDefaultToastDurationMs(tone) {
	switch (tone) {
		case "error": return 6e3;
		case "warning": return 5e3;
		case "success": return 3400;
		default: return 3600;
	}
}
function enqueueToastItem(current, options, nowMs = Date.now()) {
	const trimmed = options.message.trim();
	if (!trimmed) return current;
	const tone = options.tone ?? "info";
	const nextItem = {
		id: options.id ?? `toast_${nowMs}_${Math.random().toString(36).slice(2, 7)}`,
		tone,
		message: trimmed,
		actionLabel: options.actionLabel,
		onAction: options.onAction,
		durationMs: options.durationMs ?? getDefaultToastDurationMs(tone),
		createdAt: nowMs
	};
	const combined = [...current.filter((item) => !(item.message === trimmed && item.tone === tone)), nextItem];
	if (combined.length > 3) return combined.slice(combined.length - 3);
	return combined;
}
function dismissToastItem(current, toastId) {
	return current.filter((item) => item.id !== toastId);
}
// src/hooks/useOnlineStatus.ts
function useOnlineStatus() {
	const [isOnline, setIsOnline] = (0, import_react.useState)(typeof navigator !== "undefined" ? navigator.onLine : true);
	(0, import_react.useEffect)(() => {
		const handleOnline = () => setIsOnline(true);
		const handleOffline = () => setIsOnline(false);
		window.addEventListener("online", handleOnline);
		window.addEventListener("offline", handleOffline);
		return () => {
			window.removeEventListener("online", handleOnline);
			window.removeEventListener("offline", handleOffline);
		};
	}, []);
	return isOnline;
}
/**
* Standard prose input attributes so Gboard, Samsung Keyboard, and SwiftKey
* provide inline autosuggestions, typo autocorrect, swipe typing, and capitalization.
*/
var PROSE_IME_PROPS = {
	autoCorrect: "on",
	spellCheck: true,
	autoCapitalize: "sentences"
};
function isEditableTextElement(el) {
	if (!el) return false;
	if (el instanceof HTMLTextAreaElement) return !el.readOnly && !el.disabled;
	if (el instanceof HTMLInputElement) {
		if (el.readOnly || el.disabled) return false;
		return !(/* @__PURE__ */ new Set([
			"button",
			"checkbox",
			"color",
			"file",
			"hidden",
			"image",
			"radio",
			"range",
			"reset",
			"submit"
		])).has((el.type || "text").toLowerCase());
	}
	return el instanceof HTMLElement && el.isContentEditable;
}
function computeViewportMetrics(input) {
	const layoutWidth = Math.max(1, Math.round(input.layoutWidth));
	const layoutHeight = Math.max(1, Math.round(input.layoutHeight));
	const visualWidth = Math.max(1, Math.round(input.visualWidth || layoutWidth));
	const visualHeight = Math.max(1, Math.round(input.visualHeight || layoutHeight));
	const visualOffsetTop = Math.max(0, Math.round(input.visualOffsetTop || 0));
	const effectiveFullHeight = Math.max(layoutHeight, Math.round(input.baselineHeight || layoutHeight));
	let isLandscape;
	const orient = input.orientationType?.toLowerCase() ?? "";
	if (orient.startsWith("landscape")) isLandscape = true;
	else if (orient.startsWith("portrait")) isLandscape = false;
	else isLandscape = layoutWidth > effectiveFullHeight;
	const isCompactLandscape = isLandscape && effectiveFullHeight <= 520;
	const heightDelta = Math.max(0, effectiveFullHeight - visualHeight);
	const ratioShrink = effectiveFullHeight > 0 ? visualHeight / effectiveFullHeight : 1;
	const isKeyboardOpen = Boolean(input.hasFocusedEditable) && (heightDelta > 90 || isCompactLandscape && ratioShrink < .84 || ratioShrink < .74);
	return {
		layoutWidth,
		layoutHeight,
		visualWidth,
		visualHeight,
		visualOffsetTop,
		bottomInset: Math.max(0, Math.round(layoutHeight - (visualOffsetTop + visualHeight))),
		isLandscape,
		isCompactLandscape,
		isKeyboardOpen
	};
}
function readWindowSnapshot(baselineRef) {
	if (typeof window === "undefined") return computeViewportMetrics({
		layoutWidth: 1024,
		layoutHeight: 768,
		visualWidth: 1024,
		visualHeight: 768,
		visualOffsetTop: 0
	});
	const layoutWidth = window.innerWidth;
	const layoutHeight = window.innerHeight;
	const orientationType = window.screen?.orientation?.type;
	const orientLower = orientationType?.toLowerCase() ?? "";
	const orientLandscape = orientLower.startsWith("landscape") ? true : orientLower.startsWith("portrait") ? false : layoutWidth > layoutHeight;
	const widthChangedSignificantly = Math.abs(layoutWidth - baselineRef.width) > 96;
	const orientationFlipped = baselineRef.orientationLandscape !== null && baselineRef.orientationLandscape !== orientLandscape;
	if (widthChangedSignificantly || orientationFlipped || baselineRef.height === 0) {
		baselineRef.width = layoutWidth;
		baselineRef.orientationLandscape = orientLandscape;
		baselineRef.height = layoutHeight;
	} else if (layoutHeight > baselineRef.height) baselineRef.height = layoutHeight;
	const vv = window.visualViewport;
	const activeEl = typeof document !== "undefined" ? document.activeElement : null;
	return computeViewportMetrics({
		layoutWidth,
		layoutHeight,
		visualWidth: vv?.width ?? layoutWidth,
		visualHeight: vv?.height ?? layoutHeight,
		visualOffsetTop: vv?.offsetTop ?? 0,
		orientationType,
		baselineHeight: baselineRef.height,
		hasFocusedEditable: isEditableTextElement(activeEl)
	});
}
function applyRootViewportCssVars(state) {
	if (typeof document === "undefined") return;
	const root = document.documentElement;
	root.style.setProperty("--vade-vv-height", `${state.visualHeight}px`);
	root.style.setProperty("--vade-vv-offset-top", `${state.visualOffsetTop}px`);
	root.style.setProperty("--vade-vv-bottom-inset", `${state.bottomInset}px`);
	root.dataset.vadeKeyboard = state.isKeyboardOpen ? "open" : "closed";
	root.dataset.vadeCompactLandscape = state.isCompactLandscape ? "true" : "false";
}
/**
* Mounts once at the app root to keep CSS visual-viewport variables synced with
* Android soft-keyboard resizing and smoothly bring focused inputs into view.
*/
function useVisualViewportSync() {
	(0, import_react.useEffect)(() => {
		if (typeof window === "undefined") return;
		const baseline = {
			width: window.innerWidth,
			orientationLandscape: null,
			height: window.innerHeight
		};
		const sync = () => {
			applyRootViewportCssVars(readWindowSnapshot(baseline));
		};
		let focusScrollTimer = null;
		const handleFocusIn = (e) => {
			sync();
			const target = e.target;
			if (target instanceof HTMLElement && isEditableTextElement(target)) {
				if (focusScrollTimer !== null) window.clearTimeout(focusScrollTimer);
				focusScrollTimer = window.setTimeout(() => {
					sync();
					try {
						target.scrollIntoView({
							block: "nearest",
							inline: "nearest"
						});
					} catch {}
				}, 220);
			}
		};
		const handleFocusOut = () => {
			window.setTimeout(sync, 80);
		};
		sync();
		const vv = window.visualViewport;
		vv?.addEventListener("resize", sync);
		vv?.addEventListener("scroll", sync);
		window.addEventListener("resize", sync);
		window.addEventListener("orientationchange", sync);
		document.addEventListener("focusin", handleFocusIn, true);
		document.addEventListener("focusout", handleFocusOut, true);
		return () => {
			if (focusScrollTimer !== null) window.clearTimeout(focusScrollTimer);
			vv?.removeEventListener("resize", sync);
			vv?.removeEventListener("scroll", sync);
			window.removeEventListener("resize", sync);
			window.removeEventListener("orientationchange", sync);
			document.removeEventListener("focusin", handleFocusIn, true);
			document.removeEventListener("focusout", handleFocusOut, true);
		};
	}, []);
}
/**
* Reactive visual-viewport metrics for adapting floating bars, docked note composers,
* and two-column landscape sheets above the Android soft keyboard.
*/
function useKeyboardViewport() {
	const [baseline] = (0, import_react.useState)(() => ({
		width: typeof window !== "undefined" ? window.innerWidth : 1024,
		orientationLandscape: null,
		height: typeof window !== "undefined" ? window.innerHeight : 768
	}));
	const [state, setState] = (0, import_react.useState)(() => readWindowSnapshot(baseline));
	(0, import_react.useEffect)(() => {
		if (typeof window === "undefined") return;
		const sync = () => {
			const next = readWindowSnapshot(baseline);
			setState((prev) => {
				if (prev.layoutWidth === next.layoutWidth && prev.layoutHeight === next.layoutHeight && prev.visualWidth === next.visualWidth && prev.visualHeight === next.visualHeight && prev.visualOffsetTop === next.visualOffsetTop && prev.bottomInset === next.bottomInset && prev.isLandscape === next.isLandscape && prev.isCompactLandscape === next.isCompactLandscape && prev.isKeyboardOpen === next.isKeyboardOpen) return prev;
				return next;
			});
		};
		const handleFocusChange = () => {
			sync();
			window.setTimeout(sync, 200);
		};
		sync();
		const vv = window.visualViewport;
		vv?.addEventListener("resize", sync);
		vv?.addEventListener("scroll", sync);
		window.addEventListener("resize", sync);
		window.addEventListener("orientationchange", sync);
		document.addEventListener("focusin", handleFocusChange, true);
		document.addEventListener("focusout", handleFocusChange, true);
		return () => {
			vv?.removeEventListener("resize", sync);
			vv?.removeEventListener("scroll", sync);
			window.removeEventListener("resize", sync);
			window.removeEventListener("orientationchange", sync);
			document.removeEventListener("focusin", handleFocusChange, true);
			document.removeEventListener("focusout", handleFocusChange, true);
		};
	}, [baseline]);
	return state;
}
// src/lib/bookMetadata.ts
var SUSPICIOUS_TITLE_PATTERNS = [
	/^untitled\b/i,
	/^document\s*\d*$/i,
	/^microsoft\s+word\b/i,
	/^powerpoint\b/i,
	/^adobe\s+(acrobat|indesign|photoshop)\b/i,
	/^layout\s*\d*$/i,
	/^slide\s*\d*$/i,
	/^page\s*\d*$/i,
	/^book\s*\d*$/i,
	/^cover\s*\d*$/i,
	/^scan(?:ned)?[\s_-]*\d*$/i,
	/^img[\s_-]*\d+$/i,
	/\.(pdf|docx?|pptx?|indd|qxd|tex|rtf|epub|ps|eps)$/i,
	/^(?:c:|d:|\/users\/|\/var\/|\\\\)/i,
	/^[\d\s._-]+$/,
	/^[a-f0-9]{16,}$/i,
	/^97[89][-\s\d]{10,}$/,
	/^isbn[\s:-]*[\dxX-]+$/i,
	/^[a-z0-9]{1,3}$/i
];
/**
* Turns a raw PDF filename into a readable textbook title candidate.
*/
function cleanTextbookFileName(fileName) {
	return fileName.replace(/\.pdf$/i, "").replace(/\s*\((?:z-lib\.org|libgen(?:\.[a-z]+)?|pdfdrive|annas-archive[^)]*)\)\s*/gi, " ").replace(/\s*\[(?:z-lib\.org|libgen[^\]]*|pdfdrive)\]\s*/gi, " ").replace(/[_]+/g, " ").replace(/\s+-\s+/g, " — ").replace(new RegExp("(?<=\\w)-(?=\\w)", "g"), " ").replace(/\s+/g, " ").trim() || "Untitled Textbook";
}
/**
* Detects garbled, software-generated, or generic embedded PDF /Info titles
* (e.g., "Microsoft Word - chap1.docx", "Untitled", "9780323596046", "Layout 1").
*/
function isSuspiciousEmbeddedTitle(rawTitle, fileName) {
	if (!rawTitle) return true;
	const trimmed = rawTitle.trim();
	if (trimmed.length < 3) return true;
	for (const pattern of SUSPICIOUS_TITLE_PATTERNS) if (pattern.test(trimmed)) return true;
	const letters = (trimmed.match(/[a-zA-Z]/g) ?? []).length;
	if (letters < 3 || letters / trimmed.length < .35) return true;
	if ((trimmed.match(/_/g) ?? []).length >= 3 && !trimmed.includes(" ")) return true;
	if (fileName && trimmed.toLowerCase() === fileName.trim().toLowerCase()) return true;
	return false;
}
/**
* Chooses the cleanest starting title when importing a PDF:
* prefers the embedded PDF title only when it passes quality heuristics,
* otherwise falls back to the cleaned filename.
*/
function chooseBestInitialTitle(embeddedTitle, fileName) {
	const cleanedFile = cleanTextbookFileName(fileName);
	const suspicious = isSuspiciousEmbeddedTitle(embeddedTitle, fileName);
	if (embeddedTitle && embeddedTitle.trim() && !suspicious) return {
		title: embeddedTitle.trim(),
		usedFilenameFallback: false,
		titleLooksSuspicious: false
	};
	return {
		title: cleanedFile,
		usedFilenameFallback: true,
		titleLooksSuspicious: Boolean(embeddedTitle && embeddedTitle.trim())
	};
}
/**
* Extracts a realistic 4-digit publication/copyright year from opening PDF pages.
*/
function extractCopyrightYearFromText(text) {
	if (!text) return void 0;
	const maxYear = (/* @__PURE__ */ new Date()).getFullYear() + 1;
	const contextual = text.match(/(?:copyright|©|\(c\)|published(?:\s+in)?|first\s+published|edition[^.\n]{0,24})\D{0,18}((?:19[5-9]|20[0-3])\d)\b/i);
	if (contextual) {
		const y = Number(contextual[1]);
		if (y >= 1950 && y <= maxYear) return y;
	}
}
/**
* Extracts an edition label such as "10th ed." from a title or copyright text.
*/
function extractEditionFromText(text) {
	if (!text) return void 0;
	const match = text.match(/\b(\d{1,2}(?:st|nd|rd|th))\s+ed(?:ition|\.)?\b/i);
	if (match) return `${match[1].toLowerCase()} ed.`;
}
function normalizeIsbnInput(raw) {
	const cleaned = raw.replace(/[^0-9xX]/g, "").toUpperCase();
	if (cleaned.length === 13 && /^97[89]\d{10}$/.test(cleaned)) return cleaned;
	if (cleaned.length === 10 && /^\d{9}[\dX]$/.test(cleaned)) return cleaned;
}
function parseAuthorsInput(raw) {
	if (!raw.trim()) return [];
	const parts = raw.split(/[;\n]|,\s+(?=[A-Z])|,\s*(?=[^,]{2,})|\s+&\s+|\s+and\s+/i).map((part) => part.trim()).filter((part) => part.length > 0);
	const seen = /* @__PURE__ */ new Set();
	const out = [];
	for (const author of parts) {
		const key = author.toLowerCase();
		if (!seen.has(key)) {
			seen.add(key);
			out.push(author);
		}
	}
	return out.slice(0, 12);
}
function formatAuthorsInput(authors) {
	if (!authors || authors.length === 0) return "";
	return authors.join(", ");
}
function formatBookEditionContext(fields) {
	const authors = fields.authors?.filter(Boolean) ?? [];
	const bits = [
		authors.length > 2 ? `${authors[0]}, ${authors[1]} et al.` : authors.length > 0 ? authors.join(", ") : null,
		fields.edition?.trim() || null,
		fields.publisher?.trim() || null,
		fields.publishYear ? String(fields.publishYear) : null
	].filter((x) => Boolean(x));
	if (bits.length > 0) return bits.join(" · ");
	if (fields.isbn?.trim()) return `ISBN ${fields.isbn.trim()}`;
}
/**
* Formats a concise, unboxed bibliographic line for Library cards and Today's Read.
*/
function formatTextbookByline(book) {
	const info = book.bookInfo;
	if (!info) return null;
	return formatBookEditionContext({
		authors: info.authors,
		edition: info.edition,
		publisher: info.publisher,
		publishYear: info.publishYear
	}) || null;
}
function buildInitialBookDraft(book, embedded) {
	const info = book.bookInfo;
	const legacyProfile = book.aiProfile;
	const initialAuthors = info?.authors && info.authors.length > 0 ? info.authors : embedded?.author ? parseAuthorsInput(embedded.author) : [];
	const initialEdition = info?.edition || extractEditionFromText(book.title) || extractEditionFromText(embedded?.title ?? "") || "";
	const initialYear = info?.publishYear ?? embedded?.detectedYear;
	const initialIsbn = info?.isbn ?? embedded?.detectedIsbn ?? "";
	const rawOverview = info?.overview || legacyProfile?.overview || embedded?.subject?.trim() || "";
	const initialOverview = /^\d+\s+active\s+sections\s+across\s+\d+\s+pages\.?$/i.test(rawOverview.trim()) ? "" : rawOverview;
	const initialScope = info?.clinicalScope || legacyProfile?.clinicalScope || book.rotationTags?.[0] || "";
	return {
		title: book.title,
		authorsText: formatAuthorsInput(initialAuthors),
		edition: initialEdition,
		publisher: info?.publisher ?? "",
		publishYearText: initialYear ? String(initialYear) : "",
		isbn: initialIsbn,
		overview: initialOverview,
		clinicalScope: initialScope,
		rotationTags: [...book.rotationTags ?? []],
		sources: [...info?.sources ?? legacyProfile?.sources ?? []]
	};
}
function applyBookDraftToMeta(book, draft, now = Date.now()) {
	const cleanTitle = draft.title.trim() || cleanTextbookFileName(book.fileName);
	const authors = parseAuthorsInput(draft.authorsText);
	const edition = draft.edition.trim() || void 0;
	const publisher = draft.publisher.trim() || void 0;
	const yearParsed = Number(draft.publishYearText.trim());
	const maxYear = new Date(now).getFullYear() + 2;
	const publishYear = Number.isInteger(yearParsed) && yearParsed >= 1900 && yearParsed <= maxYear ? yearParsed : void 0;
	const rawIsbn = draft.isbn.trim();
	const isbn = normalizeIsbnInput(rawIsbn) || rawIsbn || void 0;
	const normalizedTags = [];
	const seenTags = /* @__PURE__ */ new Set();
	for (const tag of draft.rotationTags) {
		const clean = tag.replace(/\s+/g, " ").trim();
		if (clean && !seenTags.has(clean.toLowerCase())) {
			seenTags.add(clean.toLowerCase());
			normalizedTags.push(clean);
		}
	}
	const overview = draft.overview.trim();
	const clinicalScope = draft.clinicalScope.trim() || normalizedTags[0] || book.bookInfo?.clinicalScope || "Clinical Medical Reference";
	const editionContext = formatBookEditionContext({
		authors,
		edition,
		publisher,
		publishYear,
		isbn
	});
	const nextBookInfo = Boolean(authors.length > 0 || edition || publisher || publishYear || isbn || overview || book.bookInfo) ? {
		overview: overview || book.bookInfo?.overview || `${book.topics.filter((t) => !t.excluded).length} active sections across ${book.totalPages} pages.`,
		edition,
		editionContext,
		clinicalScope,
		authors: authors.length > 0 ? authors : void 0,
		publisher,
		publishYear,
		isbn,
		userEdited: true,
		suggestedRotationTags: normalizedTags.length > 0 ? normalizedTags : book.bookInfo?.suggestedRotationTags ?? [],
		sources: draft.sources,
		fetchedAt: now
	} : void 0;
	return {
		...book,
		title: cleanTitle,
		rotationTags: normalizedTags.length > 0 ? normalizedTags : void 0,
		bookInfo: nextBookInfo
	};
}
// src/lib/autoBackupScheduler.ts
var AUTO_BACKUP_SETTINGS_KEY = "vade_auto_backup_settings_v1";
var DAY_MS = 864e5;
function getDefaultAutoBackupSettings() {
	return {
		enabled: false,
		frequency: "weekly"
	};
}
function loadAutoBackupSettings() {
	try {
		const raw = typeof localStorage !== "undefined" ? localStorage.getItem(AUTO_BACKUP_SETTINGS_KEY) : null;
		if (!raw) return getDefaultAutoBackupSettings();
		const parsed = JSON.parse(raw);
		const freq = parsed.frequency === "session" || parsed.frequency === "daily" || parsed.frequency === "weekly" ? parsed.frequency : "weekly";
		return {
			enabled: Boolean(parsed.enabled),
			frequency: freq,
			folderUri: typeof parsed.folderUri === "string" && parsed.folderUri ? parsed.folderUri : void 0,
			folderName: typeof parsed.folderName === "string" && parsed.folderName ? parsed.folderName : void 0,
			lastAutoBackupAt: typeof parsed.lastAutoBackupAt === "number" && Number.isFinite(parsed.lastAutoBackupAt) ? parsed.lastAutoBackupAt : void 0,
			lastAutoBackupError: typeof parsed.lastAutoBackupError === "string" && parsed.lastAutoBackupError.trim() ? parsed.lastAutoBackupError.trim() : void 0,
			lastAutoBackupErrorAt: typeof parsed.lastAutoBackupErrorAt === "number" && Number.isFinite(parsed.lastAutoBackupErrorAt) ? parsed.lastAutoBackupErrorAt : void 0
		};
	} catch {
		return getDefaultAutoBackupSettings();
	}
}
function saveAutoBackupSettings(settings) {
	try {
		if (typeof localStorage !== "undefined") localStorage.setItem(AUTO_BACKUP_SETTINGS_KEY, JSON.stringify(settings));
	} catch {}
}
function isAutoBackupDue(settings, nowMs = Date.now(), trigger = "startup") {
	if (!settings.enabled) return false;
	const last = settings.lastAutoBackupAt ?? 0;
	const elapsed = nowMs - last;
	if (settings.frequency === "session") {
		if (trigger === "session_complete") return true;
		return last === 0 || elapsed >= DAY_MS;
	}
	if (settings.frequency === "daily") return last === 0 || elapsed >= DAY_MS;
	return last === 0 || elapsed >= 7 * DAY_MS;
}
function buildAutoBackupFileName(nowMs = Date.now()) {
	const d = new Date(nowMs);
	return `vade-autobackup-${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}-${String(d.getUTCHours()).padStart(2, "0")}${String(d.getUTCMinutes()).padStart(2, "0")}.json`;
}
// src/lib/ergonomicsPreferences.ts
var UI_TEXT_SCALE_KEY = "vade_ui_text_scale_v1";
var READER_HANDEDNESS_KEY = "vade_reader_handedness_v1";
var UI_TEXT_SCALE_OPTIONS = [
	{
		id: "standard",
		label: "Standard",
		percent: 100,
		description: "Balanced clinical density"
	},
	{
		id: "comfortable",
		label: "Comfortable",
		percent: 106,
		description: "Easier scanning on phones & E-Ink"
	},
	{
		id: "large",
		label: "Large",
		percent: 113,
		description: "High-legibility text & spacing"
	}
];
function normalizeUiTextScale(raw) {
	if (raw === "comfortable" || raw === "large" || raw === "standard") return raw;
	return "standard";
}
function normalizeReaderHandedness(raw) {
	if (raw === "left" || raw === "right") return raw;
	return "right";
}
function loadUiTextScale() {
	try {
		if (typeof window === "undefined" || !window.localStorage) return "standard";
		return normalizeUiTextScale(window.localStorage.getItem(UI_TEXT_SCALE_KEY));
	} catch {
		return "standard";
	}
}
function saveUiTextScale(scale) {
	try {
		if (typeof window === "undefined" || !window.localStorage) return;
		window.localStorage.setItem(UI_TEXT_SCALE_KEY, normalizeUiTextScale(scale));
	} catch {}
}
function applyUiTextScaleToDocument(scale) {
	if (typeof document === "undefined") return;
	const normalized = normalizeUiTextScale(scale);
	document.documentElement.dataset.uiScale = normalized;
}
function loadReaderHandedness() {
	try {
		if (typeof window === "undefined" || !window.localStorage) return "right";
		return normalizeReaderHandedness(window.localStorage.getItem(READER_HANDEDNESS_KEY));
	} catch {
		return "right";
	}
}
function saveReaderHandedness(handedness) {
	try {
		if (typeof window === "undefined" || !window.localStorage) return;
		window.localStorage.setItem(READER_HANDEDNESS_KEY, normalizeReaderHandedness(handedness));
	} catch {}
}
/**
* Maps a keyboard press during an active Spaced Recall session to an action.
* Returns null whenever typing in an input, using browser shortcuts, or when
* the key is not valid for the current reveal state.
*/
function resolveReviewShortcutAction(key, ctx) {
	if (ctx.isTypingInInput) return null;
	if (ctx.canUndo && (ctx.isUndoChord || !ctx.hasModifierKey && (key === "z" || key === "Z"))) return { type: "undo" };
	if (!ctx.hasActiveCard || ctx.hasModifierKey) return null;
	if (!ctx.revealed) {
		if (key === " " || key === "Enter") return { type: "reveal" };
		if ((key === "s" || key === "S") && ctx.hasSourcePage) return { type: "open_source" };
		return null;
	}
	switch (key) {
		case "1": return {
			type: "grade",
			rating: "again"
		};
		case "2": return {
			type: "grade",
			rating: "hard"
		};
		case "3": return {
			type: "grade",
			rating: "good"
		};
		case "4": return {
			type: "grade",
			rating: "easy"
		};
		case "s":
		case "S": return ctx.hasSourcePage ? { type: "open_source" } : null;
		default: return null;
	}
}
function isEditableEventTarget(target) {
	if (!target || typeof target !== "object") return false;
	const el = target;
	if (el.isContentEditable) return true;
	const tag = (el.tagName ?? "").toUpperCase();
	return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}
// src/lib/firstRunSetup.ts
var FIRST_RUN_SETUP_STORAGE_KEY = "vade_first_run_setup_v1";
var FIRST_RUN_SETUP_VERSION = "5.5.0";
function resolveStorage(customStorage) {
	if (customStorage !== void 0) return customStorage;
	try {
		return typeof localStorage !== "undefined" ? localStorage : null;
	} catch {
		return null;
	}
}
function loadFirstRunSetupCompleted(customStorage) {
	const storage = resolveStorage(customStorage);
	if (!storage) return false;
	try {
		const raw = storage.getItem(FIRST_RUN_SETUP_STORAGE_KEY);
		if (!raw) return false;
		if (raw === "1" || raw === "true") return true;
		const parsed = JSON.parse(raw);
		return typeof parsed.completedAt === "number" && parsed.completedAt > 0;
	} catch {
		return false;
	}
}
function saveFirstRunSetupCompleted(completed, customStorage, nowMs = Date.now()) {
	const storage = resolveStorage(customStorage);
	if (!storage) return;
	try {
		if (!completed) {
			storage.removeItem(FIRST_RUN_SETUP_STORAGE_KEY);
			return;
		}
		const payload = {
			completedAt: nowMs,
			version: FIRST_RUN_SETUP_VERSION
		};
		storage.setItem(FIRST_RUN_SETUP_STORAGE_KEY, JSON.stringify(payload));
	} catch {}
}
/**
* Determines whether Vade should show the first-run onboarding/setup screen.
* Existing users upgrading from earlier versions (with books, cards, or annotations)
* automatically bypass first-run setup so their active workflow is uninterrupted.
*/
function shouldShowFirstRunSetup(input) {
	if (input.setupCompletedFlag) return false;
	return !(input.existingBooksCount > 0 || input.existingCardsCount > 0 || input.existingAnnotationsCount > 0);
}
function getNotificationPermissionStatus() {
	try {
		if (typeof window !== "undefined" && "Notification" in window && typeof window.Notification?.permission === "string") {
			const perm = window.Notification.permission;
			if (perm === "granted" || perm === "denied" || perm === "default") return perm;
		}
	} catch {}
	return "unsupported";
}
async function requestStudyNotificationPermission() {
	try {
		if (typeof window === "undefined" || !("Notification" in window) || typeof window.Notification?.requestPermission !== "function") return "unsupported";
		const result = await window.Notification.requestPermission();
		if (result === "granted" || result === "denied" || result === "default") return result;
	} catch {}
	return getNotificationPermissionStatus();
}
// src/hooks/useStudyWorkspace.ts
var MAX_OPEN_READER_TABS = 6;
function computeSimpleStreakDays(logs, cards) {
	const activeDates = /* @__PURE__ */ new Set();
	const toKey = (ts) => {
		const d = new Date(ts);
		return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
	};
	for (const log of logs) if (log.completedAt) activeDates.add(toKey(log.completedAt));
	for (const card of cards) if (card.lastReviewedAt) activeDates.add(toKey(card.lastReviewedAt));
	if (activeDates.size === 0) return 0;
	let streak = 0;
	const cursor = /* @__PURE__ */ new Date();
	cursor.setHours(12, 0, 0, 0);
	if (!activeDates.has(toKey(cursor.getTime()))) cursor.setDate(cursor.getDate() - 1);
	while (activeDates.has(toKey(cursor.getTime()))) {
		streak += 1;
		cursor.setDate(cursor.getDate() - 1);
		if (streak > 365) break;
	}
	return streak;
}
function useStudyWorkspace() {
	const [books, setBooks] = (0, import_react.useState)([]);
	const [allAnnotations, setAllAnnotations] = (0, import_react.useState)([]);
	const [cards, setCards] = (0, import_react.useState)([]);
	const [logs, setLogs] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [needsFirstRunSetup, setNeedsFirstRunSetup] = (0, import_react.useState)(false);
	const [uiTextScale, setUiTextScale] = (0, import_react.useState)(() => loadUiTextScale());
	const [readerHandedness, setReaderHandedness] = (0, import_react.useState)(() => loadReaderHandedness());
	const [speechPreferences, setSpeechPreferences] = (0, import_react.useState)(() => loadSpeechPreferences());
	const [crossBookReturnStack, setCrossBookReturnStack] = (0, import_react.useState)([]);
	const [storageInfo, setStorageInfo] = (0, import_react.useState)({ persisted: false });
	const [storageHealth, setStorageHealth] = (0, import_react.useState)(null);
	const [missingPdfBookIds, setMissingPdfBookIds] = (0, import_react.useState)(() => /* @__PURE__ */ new Set());
	const [indexedCountsByBook, setIndexedCountsByBook] = (0, import_react.useState)({});
	const [autoBackupSettings, setAutoBackupSettings] = (0, import_react.useState)(() => loadAutoBackupSettings());
	const [readerState, setReaderState] = (0, import_react.useState)(null);
	const [openReaderTabs, setOpenReaderTabs] = (0, import_react.useState)([]);
	const [readerAnnotations, setReaderAnnotations] = (0, import_react.useState)([]);
	const [displayTheme, setDisplayTheme] = (0, import_react.useState)(() => {
		if (typeof document !== "undefined") {
			if (document.documentElement.classList.contains("eink-dark")) return "eink-dark";
			if (document.documentElement.classList.contains("eink")) return "eink";
			if (document.documentElement.classList.contains("dark")) return "dark";
		}
		try {
			return parseSavedDisplayTheme(typeof localStorage !== "undefined" ? localStorage.getItem(THEME_STORAGE_KEY) : null, typeof window !== "undefined" && Boolean(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches));
		} catch {
			return "light";
		}
	});
	const booksRef = (0, import_react.useRef)(books);
	booksRef.current = books;
	const allAnnotationsRef = (0, import_react.useRef)(allAnnotations);
	allAnnotationsRef.current = allAnnotations;
	const cardsRef = (0, import_react.useRef)(cards);
	cardsRef.current = cards;
	const logsRef = (0, import_react.useRef)(logs);
	logsRef.current = logs;
	const autoBackupSettingsRef = (0, import_react.useRef)(autoBackupSettings);
	autoBackupSettingsRef.current = autoBackupSettings;
	const readerStateRef = (0, import_react.useRef)(readerState);
	readerStateRef.current = readerState;
	const openReaderTabsRef = (0, import_react.useRef)(openReaderTabs);
	openReaderTabsRef.current = openReaderTabs;
	(0, import_react.useEffect)(() => {
		const classes = getThemeHtmlClasses(displayTheme);
		document.documentElement.classList.toggle("dark", classes.dark);
		document.documentElement.classList.toggle("eink", classes.eink);
		document.documentElement.classList.toggle("eink-dark", classes.einkDark);
		const metaTheme = document.querySelector("meta[name=\"theme-color\"]");
		if (metaTheme) metaTheme.setAttribute("content", getThemeMetaColor(displayTheme));
		const dynamicFavicon = document.getElementById("vade-dynamic-favicon");
		if (dynamicFavicon) dynamicFavicon.setAttribute("href", getAppIconSrc(displayTheme));
		try {
			localStorage.setItem(THEME_STORAGE_KEY, displayTheme);
		} catch {}
		syncNativeSystemBarsStyle(displayTheme === "dark" || displayTheme === "eink-dark");
	}, [displayTheme]);
	(0, import_react.useEffect)(() => {
		applyUiTextScaleToDocument(uiTextScale);
		saveUiTextScale(uiTextScale);
	}, [uiTextScale]);
	const handleChangeDisplayTheme = (0, import_react.useCallback)((next) => {
		setDisplayTheme(next);
	}, []);
	const handleChangeUiTextScale = (0, import_react.useCallback)((next) => {
		setUiTextScale(next);
	}, []);
	const handleChangeReaderHandedness = (0, import_react.useCallback)((next) => {
		setReaderHandedness(next);
		saveReaderHandedness(next);
	}, []);
	const handleChangeSpeechPreferences = (0, import_react.useCallback)((updater) => {
		setSpeechPreferences((prev) => {
			const nextRaw = typeof updater === "function" ? updater(prev) : updater;
			return saveSpeechPreferences(nextRaw);
		});
	}, []);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		async function bootstrap() {
			try {
				const [existingBooks, existingAnnots, existingCards, existingLogs, storage] = await Promise.all([
					getAllBooks(),
					getAllAnnotations(),
					getAllCards(),
					getAllLogs(),
					requestPersistentStorage()
				]);
				if (cancelled) return;
				setStorageInfo(storage);
				const setupCompletedFlag = loadFirstRunSetupCompleted();
				if ((existingBooks.length > 0 || existingCards.length > 0 || existingAnnots.length > 0) && !setupCompletedFlag) saveFirstRunSetupCompleted(true);
				const showSetup = shouldShowFirstRunSetup({
					existingBooksCount: existingBooks.length,
					existingCardsCount: existingCards.length,
					existingAnnotationsCount: existingAnnots.length,
					setupCompletedFlag
				});
				setBooks(existingBooks);
				setAllAnnotations(existingAnnots);
				setCards(existingCards);
				setLogs(existingLogs);
				setNeedsFirstRunSetup(showSetup);
			} catch (err) {
				console.error("Vade initialization error:", err);
			} finally {
				if (!cancelled) setLoading(false);
			}
		}
		bootstrap();
		return () => {
			cancelled = true;
		};
	}, []);
	const completeFirstRunSetup = (0, import_react.useCallback)(() => {
		saveFirstRunSetupCompleted(true);
		setNeedsFirstRunSetup(false);
	}, []);
	const reopenFirstRunSetup = (0, import_react.useCallback)(() => {
		setReaderState(null);
		setNeedsFirstRunSetup(true);
	}, []);
	const grantPersistentStorage = (0, import_react.useCallback)(async () => {
		const info = await requestPersistentStorage();
		setStorageInfo(info);
		return info;
	}, []);
	const refreshStorageDiagnostics = (0, import_react.useCallback)(async (options) => {
		try {
			const deep = Boolean(options?.deep);
			const accessibleSafUris = /* @__PURE__ */ new Set();
			if (isNativeAndroid()) {
				const safBooks = booksRef.current.filter((b) => Boolean(b.nativeSafUri));
				await Promise.all(safBooks.map(async (b) => {
					if (!b.nativeSafUri) return;
					if (await checkNativeSafUriAccessible(b.nativeSafUri)) accessibleSafUris.add(b.nativeSafUri);
				}));
			}
			const diag = await getStorageHealthDiagnostics(accessibleSafUris, { deep });
			const indexedCounts = {};
			for (const [bookId, stats] of Object.entries(diag.indexStatsByBook)) if (stats.total > 0) indexedCounts[bookId] = stats.total;
			setStorageHealth((prev) => {
				if (deep || !prev?.hasDeepStats) return diag;
				const mergedIndexStats = {};
				let totalIndexBytes = 0;
				let legacyIndexedBooksCount = 0;
				for (const [bookId, lightStats] of Object.entries(diag.indexStatsByBook)) {
					const prevStats = prev.indexStatsByBook[bookId];
					if (prevStats && prevStats.total === lightStats.total) {
						mergedIndexStats[bookId] = prevStats;
						totalIndexBytes += prevStats.bytes;
						if (prevStats.legacy > 0) legacyIndexedBooksCount++;
					} else mergedIndexStats[bookId] = lightStats;
				}
				return {
					...diag,
					indexStatsByBook: mergedIndexStats,
					totalIndexBytes,
					legacyIndexedBooksCount,
					orphanedCardImageBytes: diag.orphanedCardImageIds.length === prev.orphanedCardImageIds.length ? prev.orphanedCardImageBytes : diag.orphanedCardImageBytes,
					hasDeepStats: false
				};
			});
			setMissingPdfBookIds(new Set(diag.missingPdfBookIds));
			setIndexedCountsByBook(indexedCounts);
			setStorageInfo({
				persisted: diag.persisted,
				usageBytes: diag.usageBytes,
				quotaBytes: diag.quotaBytes
			});
		} catch {}
	}, []);
	(0, import_react.useEffect)(() => {
		if (!loading) refreshStorageDiagnostics({ deep: false });
	}, [
		loading,
		books.length,
		refreshStorageDiagnostics
	]);
	(0, import_react.useEffect)(() => {
		if (!readerState) {
			setReaderAnnotations([]);
			return;
		}
		let cancelled = false;
		getAnnotationsForBook(readerState.bookId).then((list) => {
			if (!cancelled) setReaderAnnotations(list);
		}).catch(() => {
			if (!cancelled) setReaderAnnotations([]);
		});
		return () => {
			cancelled = true;
		};
	}, [readerState?.bookId]);
	const [reviewClockNow, setReviewClockNow] = (0, import_react.useState)(() => Date.now());
	(0, import_react.useEffect)(() => {
		const syncClock = () => setReviewClockNow(Date.now());
		const intervalId = window.setInterval(syncClock, 15e3);
		const onVisibility = () => {
			if (document.visibilityState === "visible") syncClock();
		};
		window.addEventListener("focus", syncClock);
		document.addEventListener("visibilitychange", onVisibility);
		return () => {
			window.clearInterval(intervalId);
			window.removeEventListener("focus", syncClock);
			document.removeEventListener("visibilitychange", onVisibility);
		};
	}, []);
	(0, import_react.useEffect)(() => {
		let soonestDueAt = 1e400;
		for (const c of cards) if (c.dueAt > reviewClockNow && c.dueAt < soonestDueAt) soonestDueAt = c.dueAt;
		const deltaMs = soonestDueAt - reviewClockNow;
		if (!Number.isFinite(deltaMs) || deltaMs <= 0 || deltaMs > 36e5) return;
		const timer = window.setTimeout(() => {
			setReviewClockNow(Date.now());
		}, Math.min(deltaMs + 150, 36e5));
		return () => window.clearTimeout(timer);
	}, [cards, reviewClockNow]);
	const dueCards = (0, import_react.useMemo)(() => {
		return cards.filter((c) => c.dueAt <= reviewClockNow);
	}, [cards, reviewClockNow]);
	const autoBackupDue = (0, import_react.useMemo)(() => isAutoBackupDue(autoBackupSettings, reviewClockNow, "startup"), [autoBackupSettings, reviewClockNow]);
	const handleChangeAutoBackupSettings = (0, import_react.useCallback)((next) => {
		autoBackupSettingsRef.current = next;
		setAutoBackupSettings(next);
		saveAutoBackupSettings(next);
	}, []);
	const getBookPdfSource = (0, import_react.useCallback)(async (book) => {
		if (isNativeAndroid() && book.nativeSafUri) return {
			safUri: book.nativeSafUri,
			fileSizeBytes: book.fileSizeBytes
		};
		return await getPdfBlob(book.id) ?? null;
	}, []);
	(0, import_react.useEffect)(() => {
		if (loading || !isNativeAndroid()) return;
		const recentBook = books.slice().sort((a, b) => (b.lastOpenedAt ?? b.addedAt) - (a.lastOpenedAt ?? a.addedAt))[0] ?? null;
		const currentTopic = recentBook ? findTopicForPage(recentBook.topics, recentBook.lastViewedPage ?? recentBook.coreStartPage) ?? recentBook.topics.find((t) => !t.excluded) : void 0;
		const topicTitle = currentTopic ? currentTopic.title : books.length > 0 ? "Browse topics in Vade" : "Add your first medical PDF";
		const bookSubtitle = recentBook && currentTopic ? `${recentBook.title} · pp. ${currentTopic.startPage}–${currentTopic.endPage}` : "Offline Clinical Reader & Recall";
		syncNativeStudyWidget({
			topicTitle,
			bookSubtitle,
			dueCount: dueCards.length,
			streakDays: computeSimpleStreakDays(logs, cards)
		});
	}, [
		loading,
		books,
		dueCards.length,
		logs,
		cards
	]);
	const upsertReaderTab = (0, import_react.useCallback)((tab) => {
		setOpenReaderTabs((prev) => {
			const idx = prev.findIndex((t) => t.bookId === tab.bookId);
			if (idx >= 0) {
				const next = prev.slice();
				next[idx] = {
					...prev[idx],
					...tab
				};
				return next;
			}
			return [...prev.length >= MAX_OPEN_READER_TABS ? prev.slice(prev.length - 5) : prev, tab];
		});
	}, []);
	const handleUpdateActiveTabSnapshot = (0, import_react.useCallback)((snapshot) => {
		setOpenReaderTabs((prev) => {
			const idx = prev.findIndex((t) => t.bookId === snapshot.bookId);
			if (idx < 0) return prev;
			const cur = prev[idx];
			if (cur.pageNumber === snapshot.pageNumber && cur.scrollTop === snapshot.scrollTop && cur.zoom === snapshot.zoom && cur.topicId === snapshot.topicId && cur.reflowMode === snapshot.reflowMode) return prev;
			const next = prev.slice();
			next[idx] = {
				...cur,
				...snapshot
			};
			return next;
		});
	}, []);
	const handleOpenBook = (0, import_react.useCallback)((bookId, pageNumber, topicId, targetYFraction, targetPassageLabel, options) => {
		const book = booksRef.current.find((b) => b.id === bookId);
		if (!book) return;
		if (!options?.preserveReturnStack) setCrossBookReturnStack([]);
		const existingTab = openReaderTabsRef.current.find((t) => t.bookId === bookId);
		const targetPage = pageNumber ?? existingTab?.pageNumber ?? book.lastViewedPage ?? book.coreStartPage;
		const visited = recordVisitedPage(book.visitedPages, targetPage);
		const updatedBook = {
			...book,
			lastOpenedAt: Date.now(),
			lastViewedPage: targetPage,
			visitedPages: visited.next
		};
		setBooks((prev) => prev.map((b) => b.id === bookId ? updatedBook : b));
		saveBookMeta(updatedBook);
		const resolvedScrollTop = pageNumber !== void 0 && existingTab && existingTab.pageNumber !== pageNumber ? void 0 : options?.initialScrollTop ?? existingTab?.scrollTop;
		const resolvedZoom = options?.initialZoom ?? existingTab?.zoom;
		const resolvedReflow = options?.initialReflowMode ?? existingTab?.reflowMode;
		upsertReaderTab({
			bookId,
			title: book.title,
			pageNumber: targetPage,
			scrollTop: resolvedScrollTop,
			zoom: resolvedZoom,
			topicId: topicId ?? existingTab?.topicId,
			reflowMode: resolvedReflow
		});
		setReaderState({
			bookId,
			pageNumber: targetPage,
			topicId: topicId ?? existingTab?.topicId,
			targetYFraction,
			targetPassageLabel,
			initialReflowMode: resolvedReflow,
			initialScrollTop: resolvedScrollTop,
			initialZoom: resolvedZoom
		});
	}, [upsertReaderTab]);
	const handleSwitchReaderTab = (0, import_react.useCallback)((targetBookId, outgoingSnapshot) => {
		if (outgoingSnapshot) handleUpdateActiveTabSnapshot(outgoingSnapshot);
		if (readerStateRef.current?.bookId === targetBookId) return;
		const targetTab = openReaderTabsRef.current.find((t) => t.bookId === targetBookId);
		const book = booksRef.current.find((b) => b.id === targetBookId);
		if (!book) return;
		const targetPage = targetTab?.pageNumber ?? book.lastViewedPage ?? book.coreStartPage;
		setReaderState({
			bookId: targetBookId,
			pageNumber: targetPage,
			topicId: targetTab?.topicId,
			initialReflowMode: targetTab?.reflowMode,
			initialScrollTop: targetTab?.scrollTop,
			initialZoom: targetTab?.zoom
		});
	}, [handleUpdateActiveTabSnapshot]);
	const handleAddReaderTab = (0, import_react.useCallback)((targetBookId, outgoingSnapshot) => {
		if (outgoingSnapshot) handleUpdateActiveTabSnapshot(outgoingSnapshot);
		handleOpenBook(targetBookId, void 0, void 0, void 0, void 0, { preserveReturnStack: true });
	}, [handleOpenBook, handleUpdateActiveTabSnapshot]);
	const handleCloseReaderTab = (0, import_react.useCallback)((bookIdToClose) => {
		sharedPdfDocumentPool.release(bookIdToClose);
		const currentTabs = openReaderTabsRef.current;
		const remaining = currentTabs.filter((t) => t.bookId !== bookIdToClose);
		setOpenReaderTabs(remaining);
		if (readerStateRef.current?.bookId === bookIdToClose) {
			if (remaining.length === 0) {
				setCrossBookReturnStack([]);
				setReaderState(null);
			} else {
				const closedIdx = currentTabs.findIndex((t) => t.bookId === bookIdToClose);
				const fallback = remaining[Math.max(0, Math.min(remaining.length - 1, closedIdx - 1))];
				setReaderState({
					bookId: fallback.bookId,
					pageNumber: fallback.pageNumber,
					topicId: fallback.topicId,
					initialReflowMode: fallback.reflowMode,
					initialScrollTop: fallback.scrollTop,
					initialZoom: fallback.zoom
				});
			}
		}
	}, []);
	const handleCloseReader = (0, import_react.useCallback)(() => {
		const activeBookId = readerStateRef.current?.bookId ?? null;
		setCrossBookReturnStack([]);
		setReaderState(null);
		sharedPdfDocumentPool.releaseInactive(activeBookId);
	}, []);
	const handleCrossBookJump = (0, import_react.useCallback)((target, origin) => {
		handleUpdateActiveTabSnapshot({
			bookId: origin.bookId,
			pageNumber: origin.pageNumber,
			topicId: origin.topicId,
			reflowMode: origin.reflowMode
		});
		setCrossBookReturnStack((prev) => [...prev.slice(-7), origin]);
		handleOpenBook(target.bookId, target.pageNumber, target.topicId, void 0, void 0, {
			preserveReturnStack: true,
			initialReflowMode: origin.reflowMode
		});
	}, [handleOpenBook, handleUpdateActiveTabSnapshot]);
	const handleReturnToOriginBook = (0, import_react.useCallback)(() => {
		setCrossBookReturnStack((prev) => {
			if (prev.length === 0) return prev;
			const origin = prev[prev.length - 1];
			const next = prev.slice(0, -1);
			window.setTimeout(() => {
				handleOpenBook(origin.bookId, origin.pageNumber, origin.topicId, void 0, void 0, {
					preserveReturnStack: true,
					initialReflowMode: origin.reflowMode
				});
			}, 0);
			return next;
		});
	}, [handleOpenBook]);
	const handleReaderPageChange = (0, import_react.useCallback)((page, visitedBatch) => {
		const curBookId = readerStateRef.current?.bookId ?? null;
		const currentBook = curBookId ? booksRef.current.find((b) => b.id === curBookId) ?? null : null;
		setReaderState((prev) => {
			if (!prev) return null;
			if (prev.pageNumber === page && !prev.targetYFraction && !prev.targetPassageLabel) return prev;
			let nextTopicId = prev.topicId;
			if (currentBook) nextTopicId = findTopicForPage(currentBook.topics, page, prev.topicId)?.id;
			return {
				...prev,
				pageNumber: page,
				topicId: nextTopicId,
				targetYFraction: void 0,
				targetPassageLabel: void 0
			};
		});
		if (curBookId) setOpenReaderTabs((prev) => {
			let changed = false;
			const next = prev.map((t) => {
				if (t.bookId === curBookId && t.pageNumber !== page) {
					changed = true;
					return {
						...t,
						pageNumber: page
					};
				}
				return t;
			});
			return changed ? next : prev;
		});
		if (!curBookId || !currentBook) return;
		const pagesToRecord = visitedBatch && visitedBatch.length > 0 ? [...visitedBatch, page] : [page];
		const visited = recordVisitedPagesBatch(currentBook.visitedPages, pagesToRecord);
		if (currentBook.lastViewedPage === page && !visited.changed) return;
		const updatedBook = {
			...currentBook,
			lastViewedPage: page,
			visitedPages: visited.next
		};
		setBooks((prev) => prev.map((b) => b.id === curBookId ? updatedBook : b));
		saveBookMeta(updatedBook);
	}, []);
	const handleAddAnnotation = (0, import_react.useCallback)((ann) => {
		setReaderAnnotations((prev) => [...prev, ann]);
		setAllAnnotations((prev) => [ann, ...prev]);
		saveAnnotation(ann);
		const targetBook = booksRef.current.find((b) => b.id === ann.bookId);
		if (targetBook && ann.source === "vade" && !ann.syncedToPdf) {
			const updated = {
				...targetBook,
				unsavedAnnotationCount: (targetBook.unsavedAnnotationCount || 0) + 1
			};
			setBooks((prev) => prev.map((b) => b.id === ann.bookId ? updated : b));
			saveBookMeta(updated);
		}
	}, []);
	const handleUpdateAnnotation = (0, import_react.useCallback)((updatedAnn) => {
		const previous = allAnnotationsRef.current.find((a) => a.id === updatedAnn.id);
		const becameUnsynced = Boolean(previous && previous.source === "vade" && previous.syncedToPdf && !updatedAnn.syncedToPdf);
		setReaderAnnotations((prev) => prev.map((a) => a.id === updatedAnn.id ? updatedAnn : a));
		setAllAnnotations((prev) => prev.map((a) => a.id === updatedAnn.id ? updatedAnn : a));
		saveAnnotation(updatedAnn);
		if (becameUnsynced) {
			const targetBook = booksRef.current.find((b) => b.id === updatedAnn.bookId);
			if (targetBook) {
				const nextBook = {
					...targetBook,
					unsavedAnnotationCount: (targetBook.unsavedAnnotationCount || 0) + 1
				};
				setBooks((prev) => prev.map((b) => b.id === updatedAnn.bookId ? nextBook : b));
				saveBookMeta(nextBook);
			}
		}
	}, []);
	const handleDeleteAnnotation = (0, import_react.useCallback)((id) => {
		const target = allAnnotationsRef.current.find((a) => a.id === id);
		setAllAnnotations((prev) => prev.filter((a) => a.id !== id));
		setReaderAnnotations((prev) => prev.filter((a) => a.id !== id));
		deleteAnnotation(id);
		if (target && target.source === "vade" && !target.syncedToPdf) {
			const targetBook = booksRef.current.find((b) => b.id === target.bookId);
			if (targetBook) {
				const updated = {
					...targetBook,
					unsavedAnnotationCount: Math.max(0, (targetBook.unsavedAnnotationCount || 0) - 1)
				};
				setBooks((prev) => prev.map((b) => b.id === target.bookId ? updated : b));
				saveBookMeta(updated);
			}
		}
	}, []);
	const handleMarkAnnotationsSynced = (0, import_react.useCallback)((bookId, updatedFileSizeBytes) => {
		const syncedForBook = allAnnotationsRef.current.filter((a) => a.bookId === bookId && a.source === "vade").map((a) => ({
			...a,
			syncedToPdf: true
		}));
		setAllAnnotations((prev) => prev.map((a) => a.bookId === bookId && a.source === "vade" ? {
			...a,
			syncedToPdf: true
		} : a));
		setReaderAnnotations((prev) => prev.map((a) => a.bookId === bookId && a.source === "vade" ? {
			...a,
			syncedToPdf: true
		} : a));
		if (syncedForBook.length > 0) saveAnnotationsBatch(syncedForBook);
		const targetBook = booksRef.current.find((b) => b.id === bookId);
		if (targetBook) {
			const updated = {
				...targetBook,
				unsavedAnnotationCount: 0,
				lastPdfSavedAt: Date.now(),
				...typeof updatedFileSizeBytes === "number" && updatedFileSizeBytes > 0 ? { fileSizeBytes: updatedFileSizeBytes } : {}
			};
			setBooks((prev) => prev.map((b) => b.id === bookId ? updated : b));
			saveBookMeta(updated);
		}
	}, []);
	const handleAddCard = (0, import_react.useCallback)((draft) => {
		const now = Date.now();
		const newCard = {
			...draft,
			id: `card_${now}_${Math.random().toString(36).slice(2, 6)}`,
			createdAt: now,
			stabilityDays: 1,
			difficulty: 5,
			reps: 0,
			lapses: 0,
			dueAt: now
		};
		setCards((prev) => [newCard, ...prev]);
		saveCard(newCard);
	}, []);
	const handleAddCards = (0, import_react.useCallback)((drafts) => {
		if (drafts.length === 0) return;
		const now = Date.now();
		const newCards = drafts.map((draft, idx) => ({
			...draft,
			id: `card_${now}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
			createdAt: now + idx,
			stabilityDays: 1,
			difficulty: 5,
			reps: 0,
			lapses: 0,
			dueAt: now + idx
		}));
		setCards((prev) => [...newCards, ...prev]);
		saveCardsBatch(newCards);
	}, []);
	const handleAddManualCard = (0, import_react.useCallback)((front, back) => {
		const firstBook = booksRef.current[0];
		handleAddCard({
			bookId: firstBook?.id ?? "manual",
			bookTitle: firstBook?.title ?? "Personal Clinical Notes",
			topicId: "manual",
			topicTitle: "Clinical Pearl",
			pageNumber: firstBook?.lastViewedPage ?? 1,
			front,
			back
		});
	}, [handleAddCard]);
	const handleCreateCardFromNotebookEntry = (0, import_react.useCallback)((entry) => {
		const front = entry.noteText ? entry.noteText : `Recall key ${entry.colorMeta.shortLabel.toLowerCase()} from ${entry.chapterTitle} (p. ${entry.pageNumber}):`;
		const back = entry.excerpt || entry.noteText;
		if (!back.trim()) return;
		handleAddCard({
			bookId: entry.bookId,
			bookTitle: entry.bookTitle,
			topicId: entry.topicId ?? "notebook",
			topicTitle: entry.chapterTitle,
			pageNumber: entry.pageNumber,
			front,
			back
		});
	}, [handleAddCard]);
	const [gradeUndoStack, setGradeUndoStack] = (0, import_react.useState)([]);
	const gradeUndoStackRef = (0, import_react.useRef)(gradeUndoStack);
	gradeUndoStackRef.current = gradeUndoStack;
	const handleGradeCard = (0, import_react.useCallback)((cardId, rating) => {
		const now = Date.now();
		setReviewClockNow(now);
		const existing = cardsRef.current.find((c) => c.id === cardId);
		if (existing) {
			const nextStack = [...gradeUndoStackRef.current.slice(-19), {
				previousCard: existing,
				rating,
				ratedAt: now
			}];
			gradeUndoStackRef.current = nextStack;
			setGradeUndoStack(nextStack);
		}
		setCards((prev) => prev.map((c) => {
			if (c.id !== cardId) return c;
			const { updated } = scheduleFsrsCard(c, rating, now);
			saveCard(updated);
			return updated;
		}));
	}, []);
	const handleUndoLastGrade = (0, import_react.useCallback)(() => {
		const currentStack = gradeUndoStackRef.current;
		if (currentStack.length === 0) return null;
		const last = currentStack[currentStack.length - 1];
		const nextStack = currentStack.slice(0, -1);
		gradeUndoStackRef.current = nextStack;
		setGradeUndoStack(nextStack);
		const cardToRestore = last.previousCard;
		setReviewClockNow(Date.now());
		setCards((prev) => {
			if (!prev.some((c) => c.id === cardToRestore.id)) return [cardToRestore, ...prev];
			return prev.map((c) => c.id === cardToRestore.id ? cardToRestore : c);
		});
		saveCard(cardToRestore);
		return cardToRestore;
	}, []);
	const handleDeleteCard = (0, import_react.useCallback)((cardId) => {
		setCards((prev) => prev.filter((c) => c.id !== cardId));
		setGradeUndoStack((stack) => stack.filter((entry) => entry.previousCard.id !== cardId));
		deleteCard(cardId);
	}, []);
	const completeTopicCore = (0, import_react.useCallback)((bookId, topicId, confidence, cardsCaptured) => {
		const now = Date.now();
		const targetBook = booksRef.current.find((b) => b.id === bookId);
		const targetTopic = targetBook?.topics.find((t) => t.id === topicId);
		if (targetBook && targetTopic) {
			const updatedBook = {
				...targetBook,
				topics: targetBook.topics.map((t) => t.id === topicId ? scheduleTopicResurface(t, confidence, now) : t)
			};
			const nextBooks = booksRef.current.map((b) => b.id === bookId ? updatedBook : b);
			booksRef.current = nextBooks;
			setBooks(nextBooks);
			saveBookMeta(updatedBook);
			const log = {
				id: `log_${now}_${Math.random().toString(36).slice(2, 6)}`,
				bookId,
				bookTitle: targetBook.title,
				topicId,
				topicTitle: targetTopic.title,
				pageRange: `pp. ${targetTopic.startPage}–${targetTopic.endPage}`,
				completedAt: now,
				confidence,
				cardsCaptured
			};
			const nextLogs = [log, ...logsRef.current];
			logsRef.current = nextLogs;
			setLogs(nextLogs);
			saveLog(log);
		}
		return now;
	}, []);
	const toggleTopicCompleteCore = (0, import_react.useCallback)((bookId, topicId) => {
		const targetBook = booksRef.current.find((b) => b.id === bookId);
		const targetTopic = targetBook?.topics.find((t) => t.id === topicId);
		if (!targetBook || !targetTopic) return null;
		const now = Date.now();
		const updatedTopic = toggleTopicCompleted(targetTopic, "solid", now);
		const updatedBook = updatedTopic.status === "unread" ? markTopicUnreadInBook(targetBook, topicId) : {
			...targetBook,
			topics: targetBook.topics.map((t) => t.id === topicId ? updatedTopic : t)
		};
		const nextBooks = booksRef.current.map((b) => b.id === bookId ? updatedBook : b);
		booksRef.current = nextBooks;
		setBooks(nextBooks);
		saveBookMeta(updatedBook);
		if (updatedTopic.status === "completed") {
			const log = {
				id: `log_${now}_${Math.random().toString(36).slice(2, 6)}`,
				bookId,
				bookTitle: targetBook.title,
				topicId,
				topicTitle: targetTopic.title,
				pageRange: `pp. ${targetTopic.startPage}–${targetTopic.endPage}`,
				completedAt: now,
				confidence: updatedTopic.confidence ?? "solid",
				cardsCaptured: 0
			};
			const nextLogs = [log, ...logsRef.current];
			logsRef.current = nextLogs;
			setLogs(nextLogs);
			saveLog(log);
			return {
				nextStatus: "completed",
				completedAt: now
			};
		}
		return { nextStatus: "unread" };
	}, []);
	const markTopicUnreadCore = (0, import_react.useCallback)((bookId, topicId) => {
		const targetBook = booksRef.current.find((b) => b.id === bookId);
		if (!targetBook) return;
		const updatedBook = markTopicUnreadInBook(targetBook, topicId);
		setBooks((prev) => prev.map((b) => b.id === bookId ? updatedBook : b));
		saveBookMeta(updatedBook);
	}, []);
	const markAllTopicsUnreadInBookCore = (0, import_react.useCallback)((bookId) => {
		const targetBook = booksRef.current.find((b) => b.id === bookId);
		if (!targetBook) return;
		const updatedBook = markAllTopicsUnreadInBook(targetBook);
		setBooks((prev) => prev.map((b) => b.id === bookId ? updatedBook : b));
		saveBookMeta(updatedBook);
	}, []);
	const handleExcludeTopic = (0, import_react.useCallback)((bookId, topicId) => {
		setBooks((prev) => prev.map((b) => {
			if (b.id !== bookId) return b;
			const updated = {
				...b,
				topics: b.topics.map((t) => t.id === topicId ? {
					...t,
					excluded: true,
					quarantineReason: "user_excluded"
				} : t)
			};
			saveBookMeta(updated);
			return updated;
		}));
	}, []);
	const handleUpdateBook = (0, import_react.useCallback)((updated) => {
		setBooks((prev) => prev.map((b) => b.id === updated.id ? updated : b));
		saveBookMeta(updated);
	}, []);
	const persistBookMetadataDraft = (0, import_react.useCallback)(async (bookId, draft) => {
		const existing = booksRef.current.find((b) => b.id === bookId);
		if (!existing) return null;
		const updated = applyBookDraftToMeta(existing, draft);
		await saveBookMeta(updated);
		setBooks((prev) => prev.map((b) => b.id === bookId ? updated : b));
		if (updated.title !== existing.title) {
			const affectedCards = cardsRef.current.filter((c) => c.bookId === bookId).map((c) => ({
				...c,
				bookTitle: updated.title
			}));
			if (affectedCards.length > 0) {
				setCards((prev) => prev.map((c) => c.bookId === bookId ? {
					...c,
					bookTitle: updated.title
				} : c));
				saveCardsBatch(affectedCards);
			}
		}
		return updated;
	}, []);
	const handlePassivePageIndexed = (0, import_react.useCallback)((bookId) => {
		setIndexedCountsByBook((prev) => ({
			...prev,
			[bookId]: (prev[bookId] ?? 0) + 1
		}));
	}, []);
	const handlePurgeOrphanedImages = (0, import_react.useCallback)(async () => {
		const res = await purgeOrphanedCardImages();
		await refreshStorageDiagnostics({ deep: true });
		return res;
	}, [refreshStorageDiagnostics]);
	const activeReaderBook = readerState ? books.find((b) => b.id === readerState.bookId) ?? null : null;
	const activeTopicCards = (0, import_react.useMemo)(() => {
		if (!readerState) return [];
		const resolvedTopicId = (activeReaderBook ? findTopicForPage(activeReaderBook.topics, readerState.pageNumber, readerState.topicId) : void 0)?.id ?? readerState.topicId;
		return cards.filter((c) => c.bookId === readerState.bookId && (!resolvedTopicId || c.topicId === resolvedTopicId));
	}, [
		cards,
		readerState,
		activeReaderBook
	]);
	return {
		books,
		setBooks,
		booksRef,
		allAnnotations,
		setAllAnnotations,
		allAnnotationsRef,
		cards,
		setCards,
		cardsRef,
		logs,
		setLogs,
		logsRef,
		loading,
		needsFirstRunSetup,
		completeFirstRunSetup,
		reopenFirstRunSetup,
		grantPersistentStorage,
		displayTheme,
		handleChangeDisplayTheme,
		uiTextScale,
		handleChangeUiTextScale,
		readerHandedness,
		handleChangeReaderHandedness,
		speechPreferences,
		setSpeechPreferences,
		handleChangeSpeechPreferences,
		autoBackupSettings,
		autoBackupSettingsRef,
		setAutoBackupSettings,
		handleChangeAutoBackupSettings,
		autoBackupDue,
		dueCards,
		reviewClockNow,
		canUndoGrade: gradeUndoStack.length > 0,
		lastGradedRating: gradeUndoStack.length > 0 ? gradeUndoStack[gradeUndoStack.length - 1].rating : null,
		handleUndoLastGrade,
		readerState,
		setReaderState,
		readerStateRef,
		openReaderTabs,
		setOpenReaderTabs,
		readerAnnotations,
		setReaderAnnotations,
		crossBookReturnStack,
		setCrossBookReturnStack,
		activeReaderBook,
		activeTopicCards,
		handleOpenBook,
		handleSwitchReaderTab,
		handleAddReaderTab,
		handleCloseReaderTab,
		handleCloseReader,
		handleUpdateActiveTabSnapshot,
		handleCrossBookJump,
		handleReturnToOriginBook,
		handleReaderPageChange,
		storageInfo,
		setStorageInfo,
		storageHealth,
		missingPdfBookIds,
		indexedCountsByBook,
		refreshStorageDiagnostics,
		getBookPdfSource,
		handlePassivePageIndexed,
		handlePurgeOrphanedImages,
		handleAddAnnotation,
		handleUpdateAnnotation,
		handleDeleteAnnotation,
		handleMarkAnnotationsSynced,
		handleAddCard,
		handleAddCards,
		handleAddManualCard,
		handleCreateCardFromNotebookEntry,
		handleGradeCard,
		handleDeleteCard,
		completeTopicCore,
		toggleTopicCompleteCore,
		markTopicUnreadCore,
		markAllTopicsUnreadInBookCore,
		handleExcludeTopic,
		handleUpdateBook,
		persistBookMetadataDraft
	};
}
// src/lib/jobResilience.ts
var JobTimeoutError = class extends Error {
	constructor(message, timeoutMs) {
		super(message);
		this.name = "JobTimeoutError";
		this.timeoutMs = timeoutMs;
	}
};
/**
* Races an async operation against a deterministic timeout and always clears
* the timer handle on settle so stalled Android SAF / PDF.js worker calls can
* never hang background jobs indefinitely.
*/
async function withTimeout(promise, timeoutMs, timeoutMessage) {
	promise.catch(() => {});
	let timerId = null;
	const timeoutPromise = new Promise((_, reject) => {
		timerId = setTimeout(() => {
			reject(new JobTimeoutError(timeoutMessage, timeoutMs));
		}, Math.max(100, timeoutMs));
	});
	try {
		return await Promise.race([promise, timeoutPromise]);
	} finally {
		if (timerId !== null) clearTimeout(timerId);
	}
}
/**
* Summarizes a multi-book or single-book offline indexing run into a structured
* JobAlertItem whenever any book/page timed out, was missing its PDF, or failed.
* Returns null if the entire job succeeded cleanly without issues.
*/
function buildIndexingJobAlert(params) {
	const { totalBooksAttempted, totalPagesIndexed, failures, abortedByUser, onRetry } = params;
	if (failures.length === 0) return null;
	const details = [];
	for (const f of failures) {
		const causeSuffix = f.pageErrorSamples && f.pageErrorSamples.length > 0 ? ` — ${f.pageErrorSamples.slice(0, 2).join("; ")}` : "";
		if (f.skippedPages.length > 0) {
			const sample = f.skippedPages.slice(0, 6).join(", ");
			const suffix = f.skippedPages.length > 6 ? ` (+${f.skippedPages.length - 6} more)` : "";
			details.push(`${f.bookTitle}: ${f.reason} (skipped p. ${sample}${suffix}${causeSuffix})`);
		} else details.push(`${f.bookTitle}: ${f.reason}${causeSuffix}`);
	}
	const allFailed = totalPagesIndexed === 0 && failures.length >= totalBooksAttempted;
	const title = abortedByUser ? "Offline Indexing Stopped with Issues" : allFailed ? "Offline Library Indexing Failed" : "Offline Indexing Finished with Warnings";
	const summary = allFailed ? "Vade could not index your textbooks because one or more PDF files could not be opened or timed out." : `Indexed ${totalPagesIndexed.toLocaleString()} pages, but ${failures.length} ${failures.length === 1 ? "textbook" : "textbooks"} had pages that stalled or could not be read and were safely skipped.`;
	return {
		id: `idx-alert-${Date.now()}`,
		title,
		severity: allFailed ? "error" : "warning",
		summary,
		details,
		retryLabel: "Retry Indexing",
		onRetry
	};
}
function createEmptyIndexMeta() {
	return {
		id: "global",
		schemaVersion: 4,
		nextBookSlot: 1,
		totalDocs: 0,
		totalTokenLength: 0,
		books: {},
		vocabDf: {}
	};
}
function applyPageLengthsToBookMeta(meta, bookMeta, batchPageLengths, now = Date.now()) {
	if (!bookMeta.pageLengths) bookMeta.pageLengths = {};
	const pageLengths = bookMeta.pageLengths;
	const overwrittenPages = /* @__PURE__ */ new Set();
	let addedPages = 0;
	let deltaTokenLength = 0;
	for (const [pageNumber, docLength] of batchPageLengths.entries()) {
		const safeLen = Math.max(1, docLength);
		const prevLen = pageLengths[pageNumber];
		if (typeof prevLen === "number") {
			overwrittenPages.add(pageNumber);
			deltaTokenLength += safeLen - prevLen;
		} else {
			addedPages += 1;
			deltaTokenLength += safeLen;
		}
		pageLengths[pageNumber] = safeLen;
	}
	bookMeta.tokenizedPageCount = Math.max(0, bookMeta.tokenizedPageCount + addedPages);
	bookMeta.totalTokenLength = Math.max(0, bookMeta.totalTokenLength + deltaTokenLength);
	bookMeta.updatedAt = now;
	meta.totalDocs = Math.max(0, meta.totalDocs + addedPages);
	meta.totalTokenLength = Math.max(0, meta.totalTokenLength + deltaTokenLength);
	return {
		addedPages,
		overwrittenPages
	};
}
/**
* Tokenizes a single indexed page into term frequencies, heading tokens, and reference flag.
*/
function tokenizePageForInvertedIndex(entry) {
	const text = entry.text ?? "";
	const tokens = tokenizeForSearchIndex(text);
	const termFreqs = /* @__PURE__ */ new Map();
	for (let i = 0; i < tokens.length; i++) {
		const tok = tokens[i];
		termFreqs.set(tok, (termFreqs.get(tok) ?? 0) + 1);
	}
	const headingTokens = /* @__PURE__ */ new Set();
	const openingLines = text.split("\n").slice(0, 4);
	for (const line of openingLines) {
		const trimmed = line.trim();
		if (trimmed.length >= 3 && trimmed.length <= 95) for (const t of tokenizeForSearchIndex(trimmed)) headingTokens.add(t);
	}
	const flags = entry.isReferencePage ? 1 : 0;
	return {
		bookId: entry.bookId,
		pageNumber: entry.pageNumber,
		docLength: Math.max(1, tokens.length),
		termFreqs,
		headingTokens,
		flags
	};
}
function scorePostingsBM25(params) {
	const N = Math.max(1, params.totalDocs);
	const k1 = 1.2;
	const includeReferences = params.includeReferences ?? false;
	const limit = params.limit ?? 40;
	const accByDocKey = /* @__PURE__ */ new Map();
	for (const q of params.queryTokenWeights) {
		const postings = params.postingsByToken[q.token];
		if (!postings || postings.length === 0) continue;
		const df = postings.length;
		const idf = Math.log(1 + (N - df + .5) / (df + .5));
		for (let i = 0; i < postings.length; i++) {
			const [bookSlot, pageNumber, tf, flags] = postings[i];
			if (params.excludedBookSlot !== void 0 && bookSlot === params.excludedBookSlot) continue;
			if (params.allowedBookSlots && !params.allowedBookSlots.has(bookSlot)) continue;
			if (!includeReferences && (flags & 1) !== 0) continue;
			const docKey = bookSlot * 1e6 + pageNumber;
			let acc = accByDocKey.get(docKey);
			if (!acc) {
				acc = {
					bookSlot,
					pageNumber,
					score: 0,
					flags,
					matchedTerms: /* @__PURE__ */ new Set(),
					primaryMatches: 0
				};
				accByDocKey.set(docKey, acc);
			}
			const tfNorm = tf * 2.2 / (tf + k1);
			const headingBoost = (flags & 16) !== 0 ? 1.25 : 1;
			acc.score += idf * tfNorm * q.weight * headingBoost;
			acc.matchedTerms.add(q.token);
			if (q.isPrimary) acc.primaryMatches += 1;
			acc.flags |= flags;
		}
	}
	const primaryTokenCount = params.queryTokenWeights.filter((q) => q.isPrimary).length;
	const ranked = [];
	for (const acc of accByDocKey.values()) {
		let finalScore = acc.score;
		if (primaryTokenCount > 1 && acc.primaryMatches > 1) finalScore *= 1 + .28 * (acc.primaryMatches / primaryTokenCount);
		if ((acc.flags & 1) !== 0) finalScore *= .25;
		ranked.push({
			bookSlot: acc.bookSlot,
			pageNumber: acc.pageNumber,
			score: finalScore,
			matchedTerms: Array.from(acc.matchedTerms),
			flags: acc.flags
		});
	}
	ranked.sort((a, b) => b.score - a.score || a.pageNumber - b.pageNumber);
	return {
		ranked: ranked.slice(0, limit),
		totalMatchedDocs: ranked.length
	};
}
function buildBm25Snippet(pageText, matchedTerms, rawQuery, maxLen = 195) {
	const clean = pageText.replace(/\s+/g, " ").trim();
	if (!clean) return "";
	if (clean.length <= maxLen) return clean;
	const lower = clean.toLowerCase();
	const rawLower = rawQuery.trim().toLowerCase();
	let bestIdx = rawLower.length >= 3 ? lower.indexOf(rawLower) : -1;
	if (bestIdx < 0) for (const term of matchedTerms) {
		const idx = lower.indexOf(term.toLowerCase());
		if (idx >= 0) {
			bestIdx = idx;
			break;
		}
	}
	if (bestIdx < 0) return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
	const start = Math.max(0, bestIdx - Math.floor(maxLen * .32));
	const end = Math.min(clean.length, start + maxLen);
	const prefix = start > 0 ? "…" : "";
	const suffix = end < clean.length ? "…" : "";
	return `${prefix}${clean.slice(start, end).trim()}${suffix}`;
}
function buildAutocompleteSuggestions(prefix, vocabDf, limit = 7) {
	const clean = prefix.trim().toLowerCase();
	if (clean.length < 2) return [];
	const normPrefix = normalizeSearchToken(clean) || clean;
	const termHits = [];
	for (const [token, df] of Object.entries(vocabDf)) if (token.startsWith(normPrefix) && token.length >= 3) termHits.push({
		token,
		df
	});
	termHits.sort((a, b) => b.df - a.df);
	return termHits.slice(0, limit).map((hit) => ({
		label: hit.token,
		kind: "term",
		docCount: hit.df
	}));
}
function prepareBm25QueryPlan(query, vocabDf) {
	const primaryTokens = Array.from(new Set(tokenizeForSearchIndex(query)));
	const weightsMap = /* @__PURE__ */ new Map();
	const fuzzyCorrections = [];
	for (const tok of primaryTokens) {
		weightsMap.set(tok, {
			weight: 1,
			isPrimary: true
		});
		if (!vocabDf[tok] && tok.length >= 4) {
			const fuzzy = findFuzzyVocabMatches(tok, vocabDf, 2);
			if (fuzzy.length > 0) {
				fuzzyCorrections.push({
					original: tok,
					corrected: fuzzy[0]
				});
				for (let i = 0; i < fuzzy.length; i++) {
					const cand = fuzzy[i];
					if (!weightsMap.has(cand)) weightsMap.set(cand, {
						weight: i === 0 ? .78 : .55,
						isPrimary: true
					});
				}
			}
		}
	}
	return {
		queryTokenWeights: Array.from(weightsMap.entries()).map(([token, info]) => ({
			token,
			weight: info.weight,
			isPrimary: info.isPrimary
		})),
		fuzzyCorrections
	};
}
// src/lib/idbInvertedBackend.ts
/**
* Lightweight IndexedDB Inverted BM25 Full-Text Search Backend.
*
* Runs inside the dedicated Web Worker (off the main UI thread) or in-process as fallback.
* Reads only posting lists for query tokens and fetches only top-K matching pages—zero
* clinical fact extraction, zero ontology overhead.
*/
var BACKFILL_BATCH_SIZE = 120;
var IdbInvertedBackend = class {
	constructor(mode, onStatusChange) {
		this.dbPromise = null;
		this.metaCache = null;
		this.backfilling = false;
		this.backfillProcessedPages = 0;
		this.backfillTotalPages = 0;
		this.backendId = mode;
		this.onStatusChange = onStatusChange;
	}
	openDb() {
		if (this.dbPromise) return this.dbPromise;
		this.dbPromise = new Promise((resolve, reject) => {
			const req = indexedDB.open(VADE_DB_NAME, 4);
			req.onupgradeneeded = () => {
				const db = req.result;
				if (!db.objectStoreNames.contains("pdf_blobs")) db.createObjectStore("pdf_blobs");
				if (!db.objectStoreNames.contains("books")) db.createObjectStore("books", { keyPath: "id" });
				if (!db.objectStoreNames.contains("annotations")) db.createObjectStore("annotations", { keyPath: "id" }).createIndex("by_book", "bookId", { unique: false });
				if (!db.objectStoreNames.contains("cards")) db.createObjectStore("cards", { keyPath: "id" });
				if (!db.objectStoreNames.contains("logs")) db.createObjectStore("logs", { keyPath: "id" });
				if (!db.objectStoreNames.contains("card_images")) db.createObjectStore("card_images");
				if (!db.objectStoreNames.contains("page_text_index")) db.createObjectStore(STORE_PAGE_TEXT, { keyPath: "id" }).createIndex("by_book", "bookId", { unique: false });
				if (!db.objectStoreNames.contains("inverted_postings")) db.createObjectStore(STORE_INVERTED_POSTINGS, { keyPath: "token" });
				if (!db.objectStoreNames.contains("index_meta")) db.createObjectStore(STORE_INDEX_META, { keyPath: "id" });
				if (!db.objectStoreNames.contains("concept_facts")) {
					const factStore = db.createObjectStore(STORE_CONCEPT_FACTS, { keyPath: "id" });
					factStore.createIndex("by_book", "bookId", { unique: false });
					factStore.createIndex("by_concept", "conceptIds", {
						unique: false,
						multiEntry: true
					});
				}
			};
			req.onsuccess = () => {
				const db = req.result;
				db.onversionchange = () => {
					db.close();
					this.dbPromise = null;
				};
				db.onclose = () => {
					this.dbPromise = null;
				};
				resolve(db);
			};
			req.onerror = () => {
				this.dbPromise = null;
				reject(req.error ?? /* @__PURE__ */ new Error("Failed to open Vade search index DB"));
			};
		});
		return this.dbPromise;
	}
	async loadMeta() {
		if (this.metaCache) return this.metaCache;
		const db = await this.openDb();
		const loaded = await new Promise((resolve, reject) => {
			const req = db.transaction(STORE_INDEX_META, "readonly").objectStore(STORE_INDEX_META).get("global");
			req.onsuccess = () => resolve(req.result);
			req.onerror = () => reject(req.error);
		});
		this.metaCache = loaded && loaded.schemaVersion === 4 ? loaded : createEmptyIndexMeta();
		return this.metaCache;
	}
	async saveMeta(meta) {
		this.metaCache = meta;
		const db = await this.openDb();
		await new Promise((resolve, reject) => {
			const tx = db.transaction(STORE_INDEX_META, "readwrite");
			tx.objectStore(STORE_INDEX_META).put(meta);
			tx.oncomplete = () => resolve();
			tx.onerror = () => reject(tx.error);
			tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Failed saving inverted index metadata"));
		});
	}
	async emitStatus() {
		const status = await this.getStatus();
		this.onStatusChange?.(status);
		return status;
	}
	async getStatus() {
		const meta = await this.loadMeta();
		const booksEntries = Object.values(meta.books);
		const tokenizedPages = booksEntries.reduce((sum, b) => sum + b.tokenizedPageCount, 0);
		return {
			backend: this.backendId,
			ready: true,
			backfilling: this.backfilling,
			backfillProcessedPages: this.backfillProcessedPages,
			backfillTotalPages: this.backfillTotalPages,
			tokenizedPages,
			uniqueTerms: Object.keys(meta.vocabDf).length,
			indexedBooksCount: booksEntries.filter((b) => b.tokenizedPageCount > 0).length
		};
	}
	async indexPagesBatch(bookId, _bookTitle, entries) {
		if (entries.length === 0) return;
		const db = await this.openDb();
		const meta = await this.loadMeta();
		let bookMeta = meta.books[bookId];
		if (!bookMeta) {
			bookMeta = {
				bookId,
				slot: meta.nextBookSlot++,
				tokenizedPageCount: 0,
				totalTokenLength: 0,
				updatedAt: Date.now(),
				pageLengths: {}
			};
			meta.books[bookId] = bookMeta;
		}
		const bookSlot = bookMeta.slot;
		const dedupedByPage = /* @__PURE__ */ new Map();
		for (const entry of entries) {
			if (!entry || entry.pageNumber < 1) continue;
			dedupedByPage.set(entry.pageNumber, entry);
		}
		if (dedupedByPage.size === 0) return;
		const batchPostings = /* @__PURE__ */ new Map();
		const touchedPages = /* @__PURE__ */ new Set();
		const batchPageLengths = /* @__PURE__ */ new Map();
		for (const entry of dedupedByPage.values()) {
			touchedPages.add(entry.pageNumber);
			const out = tokenizePageForInvertedIndex(entry);
			batchPageLengths.set(entry.pageNumber, out.docLength);
			for (const [token, tf] of out.termFreqs.entries()) {
				const flags = out.flags | (out.headingTokens.has(token) ? 16 : 0);
				let list = batchPostings.get(token);
				if (!list) {
					list = [];
					batchPostings.set(token, list);
				}
				list.push([
					bookSlot,
					entry.pageNumber,
					tf,
					flags
				]);
			}
		}
		const tokensToUpdate = Array.from(batchPostings.keys());
		await new Promise((resolve, reject) => {
			const tx = db.transaction([STORE_INVERTED_POSTINGS, STORE_INDEX_META], "readwrite");
			const postStore = tx.objectStore(STORE_INVERTED_POSTINGS);
			const metaStore = tx.objectStore(STORE_INDEX_META);
			const commitMeta = () => {
				applyPageLengthsToBookMeta(meta, bookMeta, batchPageLengths);
				metaStore.put(meta);
			};
			let pending = tokensToUpdate.length;
			if (pending === 0) commitMeta();
			else for (const token of tokensToUpdate) {
				const req = postStore.get(token);
				req.onsuccess = () => {
					const existing = req.result?.postings ?? [];
					const incoming = batchPostings.get(token);
					const filtered = existing.filter((p) => !(p[0] === bookSlot && touchedPages.has(p[1])));
					for (const p of incoming) filtered.push(p);
					postStore.put({
						token,
						postings: filtered
					});
					meta.vocabDf[token] = filtered.length;
					pending -= 1;
					if (pending === 0) commitMeta();
				};
			}
			tx.oncomplete = () => resolve();
			tx.onerror = () => reject(tx.error);
			tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Inverted batch write aborted"));
		});
		this.metaCache = meta;
	}
	async syncBackfill(books) {
		if (this.backfilling) return this.getStatus();
		const db = await this.openDb();
		const meta = await this.loadMeta();
		const titleById = new Map(books.map((b) => [b.id, b.title]));
		const rawCounts = await new Promise((resolve, reject) => {
			const counts = {};
			const tx = db.transaction(STORE_PAGE_TEXT, "readonly");
			const req = tx.objectStore(STORE_PAGE_TEXT).index("by_book").openKeyCursor();
			req.onsuccess = () => {
				const cursor = req.result;
				if (cursor) {
					const bid = String(cursor.key);
					counts[bid] = (counts[bid] ?? 0) + 1;
					cursor.continue();
				}
			};
			tx.oncomplete = () => resolve(counts);
			tx.onerror = () => reject(tx.error);
		});
		const booksToBackfill = [];
		let totalToProcess = 0;
		for (const [bookId, rawCount] of Object.entries(rawCounts)) {
			if (rawCount <= 0) continue;
			const bm = meta.books[bookId];
			if (!bm || bm.tokenizedPageCount < rawCount) {
				booksToBackfill.push({
					bookId,
					rawCount
				});
				totalToProcess += rawCount;
			}
		}
		if (booksToBackfill.length === 0) return this.emitStatus();
		this.backfilling = true;
		this.backfillProcessedPages = 0;
		this.backfillTotalPages = totalToProcess;
		await this.emitStatus();
		try {
			for (const { bookId } of booksToBackfill) {
				const bookTitle = titleById.get(bookId) ?? "Textbook";
				if (meta.books[bookId]?.tokenizedPageCount) await this.removeBook(bookId);
				let batch = [];
				let lastKey;
				let hasMore = true;
				while (hasMore) {
					const chunk = await this.readPageChunkForBook(bookId, lastKey, BACKFILL_BATCH_SIZE);
					batch = chunk.entries;
					lastKey = chunk.lastPrimaryKey;
					hasMore = chunk.hasMore;
					if (batch.length > 0) {
						await this.indexPagesBatch(bookId, bookTitle, batch);
						this.backfillProcessedPages += batch.length;
						await this.emitStatus();
						await new Promise((r) => setTimeout(r, 0));
					}
				}
			}
		} finally {
			this.backfilling = false;
			this.backfillProcessedPages = 0;
			this.backfillTotalPages = 0;
		}
		return this.emitStatus();
	}
	async readPageChunkForBook(bookId, afterPrimaryKey, limit) {
		const db = await this.openDb();
		return new Promise((resolve, reject) => {
			const entries = [];
			let lastPrimaryKey;
			let hasMore = false;
			let skipping = afterPrimaryKey !== void 0;
			const tx = db.transaction(STORE_PAGE_TEXT, "readonly");
			const req = tx.objectStore(STORE_PAGE_TEXT).index("by_book").openCursor(IDBKeyRange.only(bookId));
			req.onsuccess = () => {
				const cursor = req.result;
				if (!cursor) {
					resolve({
						entries,
						lastPrimaryKey,
						hasMore: false
					});
					return;
				}
				if (skipping) {
					if (cursor.primaryKey === afterPrimaryKey) skipping = false;
					cursor.continue();
					return;
				}
				if (entries.length >= limit) {
					hasMore = true;
					resolve({
						entries,
						lastPrimaryKey,
						hasMore
					});
					return;
				}
				entries.push(cursor.value);
				lastPrimaryKey = cursor.primaryKey;
				cursor.continue();
			};
			req.onerror = () => reject(req.error);
			tx.onerror = () => reject(tx.error);
		});
	}
	async removeBook(bookId) {
		const db = await this.openDb();
		const meta = await this.loadMeta();
		const bookMeta = meta.books[bookId];
		if (!bookMeta) {
			await this.emitStatus();
			return;
		}
		const slot = bookMeta.slot;
		await new Promise((resolve, reject) => {
			const tx = db.transaction(STORE_INVERTED_POSTINGS, "readwrite");
			const req = tx.objectStore(STORE_INVERTED_POSTINGS).openCursor();
			req.onsuccess = () => {
				const cursor = req.result;
				if (cursor) {
					const rec = cursor.value;
					const next = rec.postings.filter((p) => p[0] !== slot);
					if (next.length === 0) {
						cursor.delete();
						delete meta.vocabDf[rec.token];
					} else if (next.length !== rec.postings.length) {
						cursor.update({
							token: rec.token,
							postings: next
						});
						meta.vocabDf[rec.token] = next.length;
					}
					cursor.continue();
				}
			};
			tx.oncomplete = () => resolve();
			tx.onerror = () => reject(tx.error);
		});
		meta.totalDocs = Math.max(0, meta.totalDocs - bookMeta.tokenizedPageCount);
		meta.totalTokenLength = Math.max(0, meta.totalTokenLength - bookMeta.totalTokenLength);
		delete meta.books[bookId];
		await this.saveMeta(meta);
		await this.emitStatus();
	}
	async clearAll() {
		const db = await this.openDb();
		await new Promise((resolve, reject) => {
			const stores = [STORE_INVERTED_POSTINGS, STORE_INDEX_META];
			if (db.objectStoreNames.contains("concept_facts")) stores.push(STORE_CONCEPT_FACTS);
			const tx = db.transaction(stores, "readwrite");
			tx.objectStore(STORE_INVERTED_POSTINGS).clear();
			tx.objectStore(STORE_INDEX_META).clear();
			if (db.objectStoreNames.contains("concept_facts")) tx.objectStore(STORE_CONCEPT_FACTS).clear();
			tx.oncomplete = () => resolve();
			tx.onerror = () => reject(tx.error);
		});
		this.metaCache = createEmptyIndexMeta();
		await this.emitStatus();
	}
	async autocomplete(prefix, limit = 7) {
		return buildAutocompleteSuggestions(prefix, (await this.loadMeta()).vocabDf, limit);
	}
	async searchBM25(params) {
		const start = performance.now();
		const meta = await this.loadMeta();
		const plan = prepareBm25QueryPlan(params.query, meta.vocabDf);
		if (plan.queryTokenWeights.length === 0 || meta.totalDocs === 0) return {
			query: params.query,
			hits: [],
			totalMatchedDocs: 0,
			latencyMs: Math.max(.1, Number((performance.now() - start).toFixed(1))),
			fuzzyCorrections: plan.fuzzyCorrections,
			backend: this.backendId
		};
		const db = await this.openDb();
		const postingsByToken = await new Promise((resolve, reject) => {
			const out = {};
			const tx = db.transaction(STORE_INVERTED_POSTINGS, "readonly");
			const store = tx.objectStore(STORE_INVERTED_POSTINGS);
			for (const q of plan.queryTokenWeights) {
				const req = store.get(q.token);
				req.onsuccess = () => {
					const rec = req.result;
					if (rec?.postings) out[q.token] = rec.postings;
				};
			}
			tx.oncomplete = () => resolve(out);
			tx.onerror = () => reject(tx.error);
		});
		const bookBySlot = /* @__PURE__ */ new Map();
		const titleById = new Map(params.books.map((b) => [b.id, b.title]));
		for (const [bookId, bm] of Object.entries(meta.books)) bookBySlot.set(bm.slot, {
			id: bookId,
			title: titleById.get(bookId) ?? bookId
		});
		let allowedBookSlots;
		if (params.scopeBookIds && params.scopeBookIds.length > 0) {
			allowedBookSlots = /* @__PURE__ */ new Set();
			for (const bid of params.scopeBookIds) {
				const slot = meta.books[bid]?.slot;
				if (slot !== void 0) allowedBookSlots.add(slot);
			}
		}
		const excludedBookSlot = params.excludeBookId ? meta.books[params.excludeBookId]?.slot : void 0;
		const { ranked, totalMatchedDocs } = scorePostingsBM25({
			queryTokenWeights: plan.queryTokenWeights,
			postingsByToken,
			totalDocs: meta.totalDocs,
			allowedBookSlots,
			excludedBookSlot,
			includeReferences: params.includeReferences ?? false,
			limit: params.limit ?? 30
		});
		const pageIdsToFetch = ranked.map((r) => {
			const book = bookBySlot.get(r.bookSlot);
			return buildPageTextEntryId(book?.id ?? "", r.pageNumber);
		});
		const pagesById = await new Promise((resolve, reject) => {
			const out = {};
			if (pageIdsToFetch.length === 0) {
				resolve(out);
				return;
			}
			const tx = db.transaction(STORE_PAGE_TEXT, "readonly");
			const store = tx.objectStore(STORE_PAGE_TEXT);
			for (const id of pageIdsToFetch) {
				const req = store.get(id);
				req.onsuccess = () => {
					if (req.result) out[id] = req.result;
				};
			}
			tx.oncomplete = () => resolve(out);
			tx.onerror = () => reject(tx.error);
		});
		const hits = ranked.map((r) => {
			const book = bookBySlot.get(r.bookSlot) ?? {
				id: "unknown",
				title: "Textbook"
			};
			const pageId = buildPageTextEntryId(book.id, r.pageNumber);
			const page = pagesById[pageId];
			return {
				bookId: book.id,
				bookTitle: book.title,
				pageNumber: r.pageNumber,
				score: r.score,
				matchedTerms: r.matchedTerms,
				snippet: buildBm25Snippet(page?.text ?? "", r.matchedTerms, params.query),
				isReferencePage: (r.flags & 1) !== 0
			};
		});
		return {
			query: params.query,
			hits,
			totalMatchedDocs,
			latencyMs: Math.max(.1, Number((performance.now() - start).toFixed(1))),
			fuzzyCorrections: plan.fuzzyCorrections,
			backend: this.backendId
		};
	}
};
// src/lib/nativeSearchBridge.ts
var NativeSearchPlugin = registerPlugin("NativeSearch");
var cachedAvailability = null;
var lastForegroundUpdateAt = 0;
var FOREGROUND_UPDATE_THROTTLE_MS = 450;
/**
* Probes once whether the native Android SQLite FTS5 Capacitor plugin is installed and ready.
* Returns `null` immediately on Web / Desktop / PWA or older Android APK builds.
*/
async function probeNativeSearchAvailability(forceRefresh = false) {
	if (!isNativeAndroid()) return null;
	if (!forceRefresh && cachedAvailability) return cachedAvailability;
	cachedAvailability = (async () => {
		try {
			const res = await NativeSearchPlugin.ping();
			if (res && res.available) return res;
			return null;
		} catch {
			return null;
		}
	})();
	return cachedAvailability;
}
async function startNativeForegroundIndexing(params) {
	if (!isNativeAndroid()) return false;
	try {
		lastForegroundUpdateAt = Date.now();
		const res = await NativeSearchPlugin.startForegroundIndexing(params);
		return Boolean(res?.started);
	} catch {
		return false;
	}
}
async function updateNativeForegroundIndexing(params, force = false) {
	if (!isNativeAndroid()) return;
	const now = Date.now();
	if (!force && now - lastForegroundUpdateAt < FOREGROUND_UPDATE_THROTTLE_MS) return;
	lastForegroundUpdateAt = now;
	try {
		await NativeSearchPlugin.updateForegroundIndexing(params);
	} catch {}
}
async function stopNativeForegroundIndexing() {
	if (!isNativeAndroid()) return;
	try {
		await NativeSearchPlugin.stopForegroundIndexing();
	} catch {}
}
/**
* Listens for the native Android notification "Stop" action button during foreground indexing.
*/
function subscribeNativeIndexingCancel(onCancel) {
	if (!isNativeAndroid() || typeof NativeSearchPlugin.addListener !== "function") return () => {};
	let disposed = false;
	let handle = null;
	NativeSearchPlugin.addListener("indexingCancelled", () => {
		if (!disposed) onCancel();
	}).then((h) => {
		if (disposed) h.remove();
		else handle = h;
	}).catch(() => {});
	return () => {
		disposed = true;
		if (handle) {
			handle.remove();
			handle = null;
		}
	};
}
// src/lib/nativeSqliteBackend.ts
/**
* Native Android SQLite FTS5 SearchBackendAdapter Implementation.
*
* Delivers C-level SQLite FTS5 BM25 queries (<5ms, near-zero WebView RAM) and screen-off
* foreground indexing with UK/US medical spelling normalization and typo recovery—
* without clinical fact extraction or Concept Dossier bloat.
*/
function sanitizeFtsToken(raw) {
	return raw.toLowerCase().replace(/[^a-z0-9]/g, "").trim();
}
function buildFts5MatchQuery(primaryGroups, mode = "strict") {
	const cleanGroups = [];
	const allClean = /* @__PURE__ */ new Set();
	for (const group of primaryGroups) {
		const cleaned = Array.from(new Set(group.map(sanitizeFtsToken).filter((t) => t.length >= 2)));
		if (cleaned.length > 0) {
			cleanGroups.push(cleaned);
			for (const t of cleaned) allClean.add(t);
		}
	}
	if (mode === "relaxed" || cleanGroups.length === 0) return Array.from(allClean).slice(0, 14).map((t) => `"${t}"*`).join(" OR ");
	return cleanGroups.map((group) => {
		const exprs = group.slice(0, 3).map((t) => `"${t}"*`);
		return exprs.length === 1 ? exprs[0] : `(${exprs.join(" OR ")})`;
	}).join(" AND ");
}
function buildNativePageUpsertPayload(entries) {
	const pages = [];
	const vocabDeltaMap = /* @__PURE__ */ new Map();
	for (const entry of entries) {
		const tokOut = tokenizePageForInvertedIndex(entry);
		const canonicalParts = [];
		for (const [token, tf] of tokOut.termFreqs.entries()) {
			vocabDeltaMap.set(token, (vocabDeltaMap.get(token) ?? 0) + 1);
			const safeToken = sanitizeFtsToken(token);
			if (safeToken.length < 2) continue;
			const repeats = Math.min(tf, 6);
			for (let r = 0; r < repeats; r++) canonicalParts.push(safeToken);
		}
		const headingParts = Array.from(tokOut.headingTokens).map(sanitizeFtsToken).filter((t) => t.length >= 2);
		pages.push({
			pageNumber: entry.pageNumber,
			rawText: entry.text,
			canonicalText: canonicalParts.join(" "),
			headingText: headingParts.join(" "),
			isReferencePage: (tokOut.flags & 1) !== 0,
			hasDose: false,
			hasThreshold: false,
			hasRedFlag: false,
			docLength: tokOut.docLength,
			vocabTermsText: Array.from(tokOut.termFreqs.keys()).join(" ")
		});
	}
	return {
		pages,
		vocabDeltas: Array.from(vocabDeltaMap.entries()).map(([term, delta]) => ({
			term,
			delta
		}))
	};
}
var DEFAULT_IDB_SOURCE = {
	getIdbCountsByBook: () => getAllIndexedPageCountsByBook(),
	getIdbPagesForBook: (bookId) => getIndexedPagesForBook(bookId)
};
var NativeSqliteBackend = class {
	constructor(options) {
		this.backendId = "native-sqlite-fts5";
		this.backfilling = false;
		this.backfillProcessed = 0;
		this.backfillTotal = 0;
		this.activeBackfillPromise = null;
		this.plugin = options?.plugin ?? NativeSearchPlugin;
		this.idbSource = options?.idbSource ?? DEFAULT_IDB_SOURCE;
		this.ftsModule = options?.ftsModule ?? "fts5";
		this.onStatus = options?.onStatus;
	}
	async emitStatus() {
		const status = await this.getStatus();
		this.onStatus?.(status);
		return status;
	}
	async getStatus() {
		const stats = await this.plugin.getStats();
		this.ftsModule = stats.ftsModule ?? this.ftsModule;
		return {
			backend: "native-sqlite-fts5",
			ftsModule: this.ftsModule,
			foregroundIndexingActive: Boolean(stats.foregroundIndexingActive),
			ready: !this.backfilling,
			backfilling: this.backfilling,
			backfillProcessedPages: this.backfillProcessed,
			backfillTotalPages: this.backfillTotal,
			tokenizedPages: stats.tokenizedPages,
			uniqueTerms: stats.uniqueTerms,
			indexedBooksCount: stats.indexedBooksCount
		};
	}
	async syncBackfill(books) {
		if (this.activeBackfillPromise) return this.activeBackfillPromise;
		this.activeBackfillPromise = (async () => {
			const [idbCounts, nativeStats] = await Promise.all([this.idbSource.getIdbCountsByBook(), this.plugin.getStats()]);
			const nativeCounts = nativeStats.bookCounts ?? {};
			const titleById = new Map(books.map((b) => [b.id, b.title]));
			const booksNeedingSync = [];
			for (const [bookId, idbCount] of Object.entries(idbCounts)) {
				if (idbCount <= 0) continue;
				const nativeCount = nativeCounts[bookId] ?? 0;
				if (nativeCount < idbCount) booksNeedingSync.push({
					bookId,
					title: titleById.get(bookId) ?? bookId,
					idbCount,
					nativeCount,
					deltaEstimate: Math.max(1, idbCount - nativeCount)
				});
			}
			if (booksNeedingSync.length === 0) return this.emitStatus();
			this.backfilling = true;
			this.backfillProcessed = 0;
			this.backfillTotal = booksNeedingSync.reduce((sum, b) => sum + b.deltaEstimate, 0);
			await this.emitStatus();
			const useForegroundService = this.backfillTotal >= 500;
			if (useForegroundService) await startNativeForegroundIndexing({
				title: "Syncing Search Index",
				subtitle: `0 / ${this.backfillTotal.toLocaleString()} pages synced`,
				processed: 0,
				total: this.backfillTotal
			});
			try {
				const BATCH_SIZE = 120;
				for (const item of booksNeedingSync) {
					let existingNativePages = null;
					if (item.nativeCount > 0 && typeof this.plugin.getBookPageNumbers === "function") try {
						const res = await this.plugin.getBookPageNumbers({ bookId: item.bookId });
						if (Array.isArray(res?.pageNumbers)) existingNativePages = new Set(res.pageNumbers);
					} catch {
						existingNativePages = null;
					}
					const allPages = await this.idbSource.getIdbPagesForBook(item.bookId);
					const pagesToSync = existingNativePages ? allPages.filter((p) => !existingNativePages.has(p.pageNumber)) : allPages;
					if (pagesToSync.length === 0) continue;
					if (pagesToSync.length !== item.deltaEstimate) this.backfillTotal = Math.max(this.backfillProcessed + pagesToSync.length, this.backfillTotal + (pagesToSync.length - item.deltaEstimate));
					for (let i = 0; i < pagesToSync.length; i += BATCH_SIZE) {
						const batch = pagesToSync.slice(i, i + BATCH_SIZE);
						await this.indexPagesBatch(item.bookId, item.title, batch);
						this.backfillProcessed += batch.length;
						await this.emitStatus();
						if (useForegroundService) await updateNativeForegroundIndexing({
							title: "Syncing Search Index",
							subtitle: `${item.title} · ${this.backfillProcessed.toLocaleString()} / ${this.backfillTotal.toLocaleString()} pp`,
							processed: this.backfillProcessed,
							total: this.backfillTotal
						});
						await new Promise((resolve) => setTimeout(resolve, 4));
					}
				}
			} finally {
				this.backfilling = false;
				if (useForegroundService) await stopNativeForegroundIndexing();
				this.activeBackfillPromise = null;
			}
			return this.emitStatus();
		})();
		return this.activeBackfillPromise;
	}
	async indexPagesBatch(bookId, bookTitle, entries) {
		if (entries.length === 0) return;
		const payload = buildNativePageUpsertPayload(entries);
		await this.plugin.upsertPagesBatch({
			bookId,
			bookTitle,
			pages: payload.pages,
			facts: [],
			vocabDeltas: payload.vocabDeltas
		});
	}
	async removeBook(bookId) {
		await this.plugin.removeBook({ bookId });
		await this.emitStatus();
	}
	async clearAll() {
		await this.plugin.clearAll();
		await this.emitStatus();
	}
	async searchBM25(params) {
		const start = performance.now();
		const primaryTokens = Array.from(new Set(tokenizeForSearchIndex(params.query)));
		const fuzzyCorrections = [];
		const primaryGroups = [];
		const matchedTermHints = [];
		for (const tok of primaryTokens) {
			const group = [tok];
			matchedTermHints.push(tok);
			if (tok.length >= 4) try {
				const candRes = await this.plugin.getFuzzyVocabCandidates({
					token: tok,
					maxLenDiff: 2,
					limit: 350
				});
				if (!candRes.hasExact && candRes.candidates.length > 0) {
					const vocabDf = {};
					for (const c of candRes.candidates) vocabDf[c.term] = c.df;
					const fuzzy = findFuzzyVocabMatches(tok, vocabDf, 2);
					if (fuzzy.length > 0) {
						fuzzyCorrections.push({
							original: tok,
							corrected: fuzzy[0]
						});
						for (const f of fuzzy) {
							if (!group.includes(f)) group.push(f);
							matchedTermHints.push(f);
						}
					}
				}
			} catch {}
			primaryGroups.push(group);
		}
		const strictFtsQuery = buildFts5MatchQuery(primaryGroups, "strict");
		const titleById = new Map(params.books.map((b) => [b.id, b.title]));
		const limit = params.limit ?? 35;
		let ftsRes = strictFtsQuery ? await this.plugin.searchFts({
			ftsQuery: strictFtsQuery,
			scopeBookIds: params.scopeBookIds,
			excludeBookId: params.excludeBookId,
			includeReferences: params.includeReferences ?? false,
			limit
		}) : {
			hits: [],
			totalMatchedDocs: 0,
			latencyMs: .1,
			ftsModule: this.ftsModule
		};
		if (ftsRes.hits.length === 0 && primaryGroups.length > 1) {
			const relaxedQuery = buildFts5MatchQuery(primaryGroups, "relaxed");
			if (relaxedQuery && relaxedQuery !== strictFtsQuery) ftsRes = await this.plugin.searchFts({
				ftsQuery: relaxedQuery,
				scopeBookIds: params.scopeBookIds,
				excludeBookId: params.excludeBookId,
				includeReferences: params.includeReferences ?? false,
				limit
			});
		}
		const snippetTerms = Array.from(new Set(matchedTermHints));
		const hits = ftsRes.hits.map((row) => ({
			bookId: row.bookId,
			bookTitle: titleById.get(row.bookId) ?? (row.bookTitle || "Textbook"),
			pageNumber: row.pageNumber,
			score: row.score,
			matchedTerms: snippetTerms.filter((t) => row.rawText.toLowerCase().includes(t)).slice(0, 6),
			snippet: buildBm25Snippet(row.rawText, snippetTerms, params.query),
			isReferencePage: row.isReferencePage
		}));
		return {
			query: params.query,
			hits,
			totalMatchedDocs: ftsRes.totalMatchedDocs,
			latencyMs: Math.max(.1, Number((performance.now() - start).toFixed(1))),
			fuzzyCorrections,
			backend: "native-sqlite-fts5"
		};
	}
	async autocomplete(prefix, limit = 7) {
		const clean = prefix.trim().toLowerCase();
		if (clean.length < 2) return [];
		const normPrefix = normalizeSearchToken(clean) || clean;
		try {
			return ((await this.plugin.autocompleteTerms({
				prefix: sanitizeFtsToken(normPrefix),
				limit
			})).terms ?? []).slice(0, limit).map((item) => ({
				label: item.term,
				kind: "term",
				docCount: item.df
			}));
		} catch {
			return [];
		}
	}
};
// src/lib/intelligenceClient.ts
/**
* Hybrid Local Full-Text Search Client.
* Routes full-text search & autocomplete through:
*  1. Native Android SQLite FTS5 (`native-sqlite-fts5`)
*  2. Dedicated Search Web Worker (`worker-idb-bm25`)
*  3. In-process IndexedDB BM25 (`main-idb-bm25`) fallback
*/
var SearchEngineClient = class {
	constructor() {
		this.nativeBackend = null;
		this.worker = null;
		this.fallback = null;
		this.initPromise = null;
		this.nextId = 1;
		this.pending = /* @__PURE__ */ new Map();
		this.statusListeners = /* @__PURE__ */ new Set();
		this.lastStatus = null;
	}
	get backendId() {
		if (this.nativeBackend) return "native-sqlite-fts5";
		return this.worker ? "worker-idb-bm25" : "main-idb-bm25";
	}
	broadcastStatus(status) {
		this.lastStatus = status;
		for (const listener of this.statusListeners) listener(status);
	}
	async ensureReady() {
		if (this.nativeBackend || this.worker || this.fallback) return;
		if (this.initPromise) {
			await this.initPromise;
			return;
		}
		this.initPromise = (async () => {
			try {
				const nativePing = await probeNativeSearchAvailability();
				if (nativePing?.available) {
					this.nativeBackend = new NativeSqliteBackend({
						ftsModule: nativePing.ftsModule,
						onStatus: (status) => this.broadcastStatus(status)
					});
					return;
				}
			} catch {}
			if (typeof Worker !== "undefined" && typeof indexedDB !== "undefined") try {
				const w = new Worker(new URL(
					/* @vite-ignore */
					"/assets/intelligenceWorker-B5uSoCM4.js",
					"" + import.meta.url
				), { type: "module" });
				w.onmessage = (event) => {
					const msg = event.data;
					if (!msg) return;
					if (msg.type === "status" && msg.status) {
						this.broadcastStatus(msg.status);
						return;
					}
					if (typeof msg.id === "number") {
						const entry = this.pending.get(msg.id);
						if (!entry) return;
						this.pending.delete(msg.id);
						if (msg.type === "result") entry.resolve(msg.result);
						else entry.reject(new Error(msg.error || "Search worker RPC failed"));
					}
				};
				w.onerror = () => {
					for (const entry of this.pending.values()) entry.reject(/* @__PURE__ */ new Error("Search worker terminated unexpectedly"));
					this.pending.clear();
					try {
						w.terminate();
					} catch {}
					this.worker = null;
					this.initFallback();
				};
				this.worker = w;
				return;
			} catch {}
			this.initFallback();
		})();
		try {
			await this.initPromise;
		} finally {
			this.initPromise = null;
		}
	}
	initFallback() {
		if (this.fallback) return;
		this.fallback = new IdbInvertedBackend("main-idb-bm25", (status) => {
			this.broadcastStatus(status);
		});
	}
	callWorker(method, payload) {
		if (!this.worker) return Promise.reject(/* @__PURE__ */ new Error("Worker not available"));
		const id = this.nextId++;
		return new Promise((resolve, reject) => {
			this.pending.set(id, {
				resolve: (v) => resolve(v),
				reject
			});
			const req = {
				id,
				method,
				payload
			};
			this.worker.postMessage(req);
		});
	}
	subscribeStatus(listener) {
		this.statusListeners.add(listener);
		if (this.lastStatus) listener(this.lastStatus);
		return () => {
			this.statusListeners.delete(listener);
		};
	}
	async syncBackfill(books) {
		await this.ensureReady();
		if (this.nativeBackend) return this.nativeBackend.syncBackfill(books);
		if (this.worker) return this.callWorker("syncBackfill", { books });
		return this.fallback.syncBackfill(books);
	}
	async indexPagesBatch(bookId, bookTitle, entries) {
		await this.ensureReady();
		if (this.nativeBackend) {
			await this.nativeBackend.indexPagesBatch(bookId, bookTitle, entries);
			return;
		}
		if (this.worker) {
			await this.callWorker("indexPagesBatch", {
				bookId,
				bookTitle,
				entries
			});
			return;
		}
		await this.fallback.indexPagesBatch(bookId, bookTitle, entries);
	}
	async removeBook(bookId) {
		await this.ensureReady();
		if (this.nativeBackend) {
			await this.nativeBackend.removeBook(bookId);
			return;
		}
		if (this.worker) {
			await this.callWorker("removeBook", { bookId });
			return;
		}
		await this.fallback.removeBook(bookId);
	}
	async clearAll() {
		await this.ensureReady();
		if (this.nativeBackend) {
			await this.nativeBackend.clearAll();
			return;
		}
		if (this.worker) {
			await this.callWorker("clearAll");
			return;
		}
		await this.fallback.clearAll();
	}
	async searchBM25(params) {
		await this.ensureReady();
		if (this.nativeBackend) return this.nativeBackend.searchBM25(params);
		if (this.worker) return this.callWorker("searchBM25", params);
		return this.fallback.searchBM25(params);
	}
	async autocomplete(prefix, limit = 7) {
		await this.ensureReady();
		if (this.nativeBackend) return this.nativeBackend.autocomplete(prefix, limit);
		if (this.worker) return this.callWorker("autocomplete", {
			prefix,
			limit
		});
		return this.fallback.autocomplete(prefix, limit);
	}
	async getStatus() {
		await this.ensureReady();
		const status = this.nativeBackend ? await this.nativeBackend.getStatus() : this.worker ? await this.callWorker("getStatus") : await this.fallback.getStatus();
		this.lastStatus = status;
		return status;
	}
};
var intelligenceEngine = new SearchEngineClient();
// \0vite/preload-helper.js
var scriptRel = "modulepreload";
var assetsURL = function(dep) {
	return "/" + dep;
};
var seen = {};
var failedCssLinks = {};
var isCssPreloadUrl = function isCssPreloadUrl(url) {
	return url.pathname.endsWith(".css");
};
var preloadOnce = function preloadOnce(seen, href, preload) {
	if (href in seen) return seen[href];
	const promise = preload();
	if (!promise) {
		seen[href] = void 0;
		return;
	}
	const preloadPromise = promise.then(() => {
		seen[href] = void 0;
	}, (err) => {
		delete seen[href];
		throw err;
	});
	seen[href] = preloadPromise;
	return preloadPromise;
};
var __vitePreload = function preload(baseModule, deps, importerUrl) {
	let promise = Promise.resolve();
	if (deps && deps.length > 0) {
		let preloadedHrefs;
		const cspNonceMeta = document.querySelector("meta[property=csp-nonce]");
		const cspNonce = cspNonceMeta?.nonce || cspNonceMeta?.getAttribute("nonce");
		function allSettled(promises) {
			return Promise.all(promises.map((p) => Promise.resolve(p).then((value) => ({
				status: "fulfilled",
				value
			}), (reason) => ({
				status: "rejected",
				reason
			}))));
		}
		function importMetaResolve(specifier) {
			if (import.meta.resolve) return new URL(import.meta.resolve(specifier));
			return new URL(
				specifier,
				/** #__KEEP__ */
				import.meta.url
			);
		}
		promise = allSettled(deps.map((depString) => {
			depString = assetsURL(depString, importerUrl);
			const dep = importMetaResolve(depString);
			const isCss = isCssPreloadUrl(dep);
			return preloadOnce(seen, dep.href, () => {
				if (preloadedHrefs === void 0) {
					preloadedHrefs = {
						all: /* @__PURE__ */ new Set(),
						styles: /* @__PURE__ */ new Set()
					};
					const links = document.getElementsByTagName("link");
					for (let i = links.length - 1; i >= 0; i--) {
						const link = links[i];
						preloadedHrefs.all.add(link.href);
						if (link.rel === "stylesheet") preloadedHrefs.styles.add(link.href);
					}
				}
				const preloadedHrefSet = isCss ? preloadedHrefs.styles : preloadedHrefs.all;
				const failedCssLink = isCss ? failedCssLinks[dep.href] : void 0;
				if (!failedCssLink && preloadedHrefSet.has(dep.href)) return;
				const link = document.createElement("link");
				link.rel = isCss ? "stylesheet" : scriptRel;
				if (!isCss) link.as = "script";
				link.crossOrigin = "";
				link.href = dep.href;
				if (cspNonce) link.setAttribute("nonce", cspNonce);
				if (failedCssLink) delete failedCssLinks[dep.href];
				if (failedCssLink?.isConnected) failedCssLink.replaceWith(link);
				else document.head.appendChild(link);
				if (isCss) return new Promise((res, rej) => {
					const handleSettle = (e) => {
						link.removeEventListener("load", handleSettle);
						link.removeEventListener("error", handleSettle);
						if (e.type === "error") {
							failedCssLinks[dep.href] = link;
							rej(/* @__PURE__ */ new Error(`Unable to preload CSS for ${dep}`));
						} else res(e);
					};
					link.addEventListener("load", handleSettle);
					link.addEventListener("error", handleSettle);
				});
			});
		}).filter((p) => p !== void 0));
	}
	function handlePreloadError(err) {
		const e = new Event("vite:preloadError", { cancelable: true });
		e.payload = err;
		window.dispatchEvent(e);
		if (!e.defaultPrevented) throw err;
	}
	return promise.then((res) => {
		for (const item of res || []) {
			if (item.status !== "rejected") continue;
			handlePreloadError(item.reason);
		}
		return baseModule().catch(handlePreloadError);
	});
};
// src/hooks/useIndexingController.ts
function useIndexingController({ loading, books, booksRef, indexedCountsByBook, getBookPdfSource, refreshStorageDiagnostics, setLibraryStatusMessage, setJobAlert }) {
	const [indexedPagesByBook, setIndexedPagesByBook] = (0, import_react.useState)({});
	const indexedPagesCountSnapRef = (0, import_react.useRef)({});
	const [indexingBookId, setIndexingBookId] = (0, import_react.useState)(null);
	const [indexingProgressLabel, setIndexingProgressLabel] = (0, import_react.useState)(null);
	const [intelligenceStatus, setIntelligenceStatus] = (0, import_react.useState)(null);
	const indexingAbortRef = (0, import_react.useRef)(null);
	const [autoIndexQueue, setAutoIndexQueue] = (0, import_react.useState)([]);
	const [autoIndexActiveBookId, setAutoIndexActiveBookId] = (0, import_react.useState)(null);
	const [autoIndexPaused, setAutoIndexPaused] = (0, import_react.useState)(false);
	const [autoIndexDismissed, setAutoIndexDismissed] = (0, import_react.useState)(false);
	const [autoIndexProgressLabel, setAutoIndexProgressLabel] = (0, import_react.useState)(null);
	const autoIndexAbortRef = (0, import_react.useRef)(null);
	const autoIndexRunningRef = (0, import_react.useRef)(false);
	const unmountedRef = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		unmountedRef.current = false;
		return () => {
			unmountedRef.current = true;
			autoIndexAbortRef.current?.abort();
		};
	}, []);
	(0, import_react.useEffect)(() => {
		const unsubscribe = intelligenceEngine.subscribeStatus((status) => {
			setIntelligenceStatus(status);
		});
		const unsubNativeCancel = subscribeNativeIndexingCancel(() => {
			if (indexingAbortRef.current) {
				indexingAbortRef.current.abort();
				setIndexingProgressLabel("Stopping indexing…");
			}
		});
		intelligenceEngine.getStatus().then(setIntelligenceStatus).catch(() => {});
		return () => {
			unsubscribe();
			unsubNativeCancel();
		};
	}, []);
	const booksBackfillSig = (0, import_react.useMemo)(() => books.map((b) => `${b.id}:${b.title}`).sort().join("|"), [books]);
	const indexedCountsBackfillSig = (0, import_react.useMemo)(() => Object.entries(indexedCountsByBook).filter(([, count]) => count > 0).sort(([a], [b]) => a.localeCompare(b)).map(([bookId, count]) => `${bookId}:${count}`).join("|"), [indexedCountsByBook]);
	(0, import_react.useEffect)(() => {
		if (loading || !booksBackfillSig || !indexedCountsBackfillSig) return;
		const compactBooks = booksRef.current.map((b) => ({
			id: b.id,
			title: b.title
		}));
		if (compactBooks.length === 0) return;
		intelligenceEngine.syncBackfill(compactBooks).catch(() => {});
	}, [
		loading,
		booksBackfillSig,
		indexedCountsBackfillSig,
		booksRef
	]);
	const resetIndexedPagesSnapshot = (0, import_react.useCallback)((clearLoaded = false) => {
		indexedPagesCountSnapRef.current = {};
		if (clearLoaded) setIndexedPagesByBook({});
	}, []);
	const hydrateIndexedPages = (0, import_react.useCallback)(async (force = false) => {
		const currentCounts = indexedCountsByBook;
		if (Object.values(currentCounts).reduce((s, n) => s + n, 0) > 4e3) return;
		const prevCounts = force ? {} : indexedPagesCountSnapRef.current;
		const booksToLoad = Object.entries(currentCounts).filter(([bookId, count]) => count > 0 && prevCounts[bookId] !== count).map(([bookId]) => bookId);
		const booksToPrune = Object.keys(prevCounts).filter((bookId) => !(currentCounts[bookId] > 0));
		if (booksToLoad.length === 0 && booksToPrune.length === 0) return;
		const loadedEntries = {};
		for (const bookId of booksToLoad) try {
			loadedEntries[bookId] = await getIndexedPagesForBook(bookId);
		} catch {
			loadedEntries[bookId] = [];
		}
		setIndexedPagesByBook((prev) => {
			const next = force ? {} : { ...prev };
			for (const bookId of booksToPrune) delete next[bookId];
			for (const [bookId, entries] of Object.entries(loadedEntries)) next[bookId] = entries;
			return next;
		});
		indexedPagesCountSnapRef.current = { ...currentCounts };
	}, [indexedCountsByBook]);
	const enqueueAutoIndexBooks = (0, import_react.useCallback)((bookIds) => {
		const cleanIds = bookIds.filter(Boolean);
		if (cleanIds.length === 0) return;
		setAutoIndexDismissed(false);
		setAutoIndexQueue((prev) => {
			const next = [...prev];
			for (const id of cleanIds) if (!next.includes(id)) next.push(id);
			return next;
		});
	}, []);
	const togglePauseAutoIndexing = (0, import_react.useCallback)(() => {
		setAutoIndexPaused((prev) => {
			const nextPaused = !prev;
			if (nextPaused && autoIndexAbortRef.current) autoIndexAbortRef.current.abort();
			return nextPaused;
		});
	}, []);
	const dismissAutoIndexBanner = (0, import_react.useCallback)(() => {
		setAutoIndexDismissed(true);
	}, []);
	(0, import_react.useEffect)(() => {
		if (loading || autoIndexPaused || indexingBookId || autoIndexRunningRef.current) return;
		if (autoIndexQueue.length === 0) return;
		const targetBookId = autoIndexQueue[0];
		const book = booksRef.current.find((b) => b.id === targetBookId);
		if (!book) {
			setAutoIndexQueue((prev) => prev.filter((id) => id !== targetBookId));
			return;
		}
		const controller = new AbortController();
		autoIndexAbortRef.current = controller;
		autoIndexRunningRef.current = true;
		setAutoIndexActiveBookId(targetBookId);
		setAutoIndexProgressLabel(`Preparing "${book.title}"…`);
		(async () => {
			let shouldDequeue = false;
			try {
				const source = await getBookPdfSource(book);
				if (controller.signal.aborted || unmountedRef.current) return;
				if (!source) {
					shouldDequeue = true;
					return;
				}
				const { indexBookFullTextOffline } = await __vitePreload(async () => {
					const { indexBookFullTextOffline } = await import("./pdfReaderEngine-BddMNJ8I.js").then((n) => n.o);
					return { indexBookFullTextOffline };
				}, __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10]));
				if (controller.signal.aborted || unmountedRef.current) return;
				const res = await indexBookFullTextOffline(book.id, source, {
					signal: controller.signal,
					concurrency: 1,
					batchSize: 10,
					onDetailedProgress: (p) => {
						if (unmountedRef.current || controller.signal.aborted) return;
						const pct = p.totalPages > 0 ? Math.round(p.indexedCount / p.totalPages * 100) : 0;
						setAutoIndexProgressLabel(`${book.title} · ${p.indexedCount}/${p.totalPages} pp (${pct}%)`);
					}
				});
				indexedPagesCountSnapRef.current = {};
				if (!unmountedRef.current) {
					await refreshStorageDiagnostics();
					intelligenceEngine.syncBackfill(booksRef.current.map((b) => ({
						id: b.id,
						title: b.title
					}))).catch(() => {});
				}
				if (!res.aborted && !controller.signal.aborted && !unmountedRef.current) shouldDequeue = true;
			} catch {
				if (!controller.signal.aborted && !unmountedRef.current) shouldDequeue = true;
			} finally {
				autoIndexAbortRef.current = null;
				autoIndexRunningRef.current = false;
				if (!unmountedRef.current) {
					if (shouldDequeue) setAutoIndexQueue((prev) => prev.filter((id) => id !== targetBookId));
					setAutoIndexActiveBookId(null);
					setAutoIndexProgressLabel(null);
				}
			}
		})();
	}, [
		loading,
		autoIndexQueue,
		autoIndexActiveBookId,
		autoIndexPaused,
		indexingBookId,
		booksRef,
		getBookPdfSource,
		refreshStorageDiagnostics
	]);
	const handleCancelIndexing = (0, import_react.useCallback)(() => {
		if (indexingAbortRef.current) {
			indexingAbortRef.current.abort();
			setIndexingProgressLabel("Stopping indexing…");
		}
	}, []);
	const handleIndexBookOffline = (0, import_react.useCallback)(async (bookId, options) => {
		const book = booksRef.current.find((b) => b.id === bookId);
		if (!book || indexingBookId) return;
		if (autoIndexAbortRef.current) autoIndexAbortRef.current.abort();
		setAutoIndexQueue((prev) => prev.filter((id) => id !== bookId));
		const controller = new AbortController();
		indexingAbortRef.current = controller;
		setIndexingBookId(bookId);
		setIndexingProgressLabel(`Indexing 0/${book.totalPages}…`);
		const failures = [];
		let totalPagesIndexed = 0;
		startNativeForegroundIndexing({
			title: `Indexing ${book.title}`,
			subtitle: `0 / ${book.totalPages} pages`,
			processed: 0,
			total: book.totalPages
		});
		try {
			const source = await getBookPdfSource(book);
			if (!source) failures.push({
				bookId: book.id,
				bookTitle: book.title,
				reason: "Local PDF file is missing or moved. Use Auto-Relink Folder or Relink PDF first.",
				skippedPages: []
			});
			else {
				if (options?.forceReindex || options?.upgradeLegacyOnly) await intelligenceEngine.removeBook(book.id).catch(() => {});
				const { indexBookFullTextOffline } = await __vitePreload(async () => {
					const { indexBookFullTextOffline } = await import("./pdfReaderEngine-BddMNJ8I.js").then((n) => n.o);
					return { indexBookFullTextOffline };
				}, __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10]));
				const res = await indexBookFullTextOffline(book.id, source, {
					signal: controller.signal,
					forceReindex: options?.forceReindex,
					upgradeLegacyOnly: options?.upgradeLegacyOnly,
					onDetailedProgress: (p) => {
						const ratePart = p.pagesPerSec > 0 ? ` · ${p.pagesPerSec} p/s` : "";
						const etaPart = typeof p.etaSeconds === "number" && p.etaSeconds > 0 ? p.etaSeconds >= 60 ? ` · ~${Math.ceil(p.etaSeconds / 60)}m` : ` · ~${p.etaSeconds}s` : "";
						const label = `p. ${p.indexedCount}/${p.totalPages}${ratePart}${etaPart}`;
						setIndexingProgressLabel(label);
						updateNativeForegroundIndexing({
							title: `Indexing ${book.title}`,
							subtitle: label,
							processed: p.indexedCount,
							total: p.totalPages
						});
					}
				});
				totalPagesIndexed += res.indexedCount;
				let remainingSkipped = res.skippedPages;
				if (!res.fatalError && !res.aborted && remainingSkipped.length > 0) {
					const { trailingPlaceholders, remainingSkippedPages } = resolveTrailingFailedPages({
						bookId: book.id,
						totalPages: res.totalPages || book.totalPages,
						failedPages: remainingSkipped.map((pageNumber) => ({
							pageNumber,
							reason: res.skippedPageReasons?.[pageNumber] ?? "Skipped after retry"
						}))
					});
					if (trailingPlaceholders.length > 0) {
						await savePageTextEntries(trailingPlaceholders).catch(() => {});
						totalPagesIndexed += trailingPlaceholders.length;
						remainingSkipped = remainingSkippedPages;
					}
				}
				if (res.fatalError) failures.push({
					bookId: book.id,
					bookTitle: book.title,
					reason: res.fatalError,
					skippedPages: remainingSkipped,
					pageErrorSamples: res.skippedPageReasons ? Array.from(new Set(Object.values(res.skippedPageReasons))).slice(0, 2) : void 0
				});
				else if (remainingSkipped.length > 0) failures.push({
					bookId: book.id,
					bookTitle: book.title,
					reason: "Some pages timed out or could not be extracted after retry and were safely skipped.",
					skippedPages: remainingSkipped,
					pageErrorSamples: res.skippedPageReasons ? Array.from(new Set(Object.values(res.skippedPageReasons))).slice(0, 2) : void 0
				});
				else if (!res.aborted) {
					setLibraryStatusMessage(`Indexed ${Math.min(res.totalPages, totalPagesIndexed)}/${res.totalPages} pages of "${book.title}" with Search Engine v2.`);
					window.setTimeout(() => setLibraryStatusMessage(null), 3500);
				}
			}
		} catch (err) {
			failures.push({
				bookId: book.id,
				bookTitle: book.title,
				reason: err instanceof Error ? err.message : "Unexpected indexing error.",
				skippedPages: []
			});
		} finally {
			indexingAbortRef.current = null;
			setIndexingBookId(null);
			setIndexingProgressLabel(null);
			stopNativeForegroundIndexing();
			indexedPagesCountSnapRef.current = {};
			await refreshStorageDiagnostics();
			intelligenceEngine.syncBackfill(booksRef.current.map((b) => ({
				id: b.id,
				title: b.title
			}))).catch(() => {});
		}
		const alert = buildIndexingJobAlert({
			totalBooksAttempted: 1,
			totalPagesIndexed,
			failures,
			abortedByUser: controller.signal.aborted,
			onRetry: () => void handleIndexBookOffline(bookId, options)
		});
		if (alert) setJobAlert(alert);
	}, [
		booksRef,
		getBookPdfSource,
		indexingBookId,
		refreshStorageDiagnostics,
		setJobAlert,
		setLibraryStatusMessage
	]);
	const handleIndexAllBooksOffline = (0, import_react.useCallback)(async (options) => {
		if (indexingBookId) return;
		if (autoIndexAbortRef.current) autoIndexAbortRef.current.abort();
		const allBooks = options?.onlyBookIds ? booksRef.current.filter((b) => options.onlyBookIds.includes(b.id)) : [...booksRef.current];
		if (allBooks.length === 0) return;
		setAutoIndexQueue((prev) => prev.filter((id) => !allBooks.some((b) => b.id === id)));
		const controller = new AbortController();
		indexingAbortRef.current = controller;
		const failures = [];
		let totalPagesIndexed = 0;
		startNativeForegroundIndexing({
			title: `Indexing Library (${allBooks.length} textbooks)`,
			subtitle: "Preparing offline search index…",
			processed: 0,
			total: allBooks.reduce((sum, b) => sum + b.totalPages, 0)
		});
		try {
			for (let i = 0; i < allBooks.length; i++) {
				if (controller.signal.aborted) break;
				const book = allBooks[i];
				setIndexingBookId(book.id);
				setIndexingProgressLabel(`(${i + 1}/${allBooks.length}) ${book.title}: starting…`);
				try {
					const source = await getBookPdfSource(book);
					if (!source) {
						failures.push({
							bookId: book.id,
							bookTitle: book.title,
							reason: "Local PDF file is missing or moved (relink required).",
							skippedPages: []
						});
						continue;
					}
					if (options?.upgradeLegacyOnly) await intelligenceEngine.removeBook(book.id).catch(() => {});
					const { indexBookFullTextOffline } = await __vitePreload(async () => {
						const { indexBookFullTextOffline } = await import("./pdfReaderEngine-BddMNJ8I.js").then((n) => n.o);
						return { indexBookFullTextOffline };
					}, __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10]));
					const res = await indexBookFullTextOffline(book.id, source, {
						signal: controller.signal,
						upgradeLegacyOnly: options?.upgradeLegacyOnly,
						onDetailedProgress: (p) => {
							const ratePart = p.pagesPerSec > 0 ? ` · ${p.pagesPerSec} p/s` : "";
							const etaPart = typeof p.etaSeconds === "number" && p.etaSeconds > 0 ? p.etaSeconds >= 60 ? ` · ~${Math.ceil(p.etaSeconds / 60)}m` : ` · ~${p.etaSeconds}s` : "";
							const label = `(${i + 1}/${allBooks.length}) ${book.title}: p. ${p.indexedCount}/${p.totalPages}${ratePart}${etaPart}`;
							setIndexingProgressLabel(label);
							updateNativeForegroundIndexing({
								title: `Indexing (${i + 1}/${allBooks.length}) ${book.title}`,
								subtitle: `p. ${p.indexedCount}/${p.totalPages}${ratePart}${etaPart}`,
								processed: p.indexedCount,
								total: p.totalPages
							});
						}
					});
					totalPagesIndexed += res.indexedCount;
					let remainingSkipped = res.skippedPages;
					if (!res.fatalError && !res.aborted && remainingSkipped.length > 0) {
						const { trailingPlaceholders, remainingSkippedPages } = resolveTrailingFailedPages({
							bookId: book.id,
							totalPages: res.totalPages || book.totalPages,
							failedPages: remainingSkipped.map((pageNumber) => ({
								pageNumber,
								reason: res.skippedPageReasons?.[pageNumber] ?? "Skipped after retry"
							}))
						});
						if (trailingPlaceholders.length > 0) {
							await savePageTextEntries(trailingPlaceholders).catch(() => {});
							totalPagesIndexed += trailingPlaceholders.length;
							remainingSkipped = remainingSkippedPages;
						}
					}
					if (res.fatalError) failures.push({
						bookId: book.id,
						bookTitle: book.title,
						reason: res.fatalError,
						skippedPages: remainingSkipped,
						pageErrorSamples: res.skippedPageReasons ? Array.from(new Set(Object.values(res.skippedPageReasons))).slice(0, 2) : void 0
					});
					else if (remainingSkipped.length > 0) failures.push({
						bookId: book.id,
						bookTitle: book.title,
						reason: "Some pages stalled or were unreadable after retry and were safely skipped.",
						skippedPages: remainingSkipped,
						pageErrorSamples: res.skippedPageReasons ? Array.from(new Set(Object.values(res.skippedPageReasons))).slice(0, 2) : void 0
					});
				} catch (err) {
					failures.push({
						bookId: book.id,
						bookTitle: book.title,
						reason: err instanceof Error ? err.message : "Unexpected indexing error.",
						skippedPages: []
					});
				}
			}
		} finally {
			indexingAbortRef.current = null;
			setIndexingBookId(null);
			setIndexingProgressLabel(null);
			stopNativeForegroundIndexing();
			indexedPagesCountSnapRef.current = {};
			await refreshStorageDiagnostics();
			intelligenceEngine.syncBackfill(booksRef.current.map((b) => ({
				id: b.id,
				title: b.title
			}))).catch(() => {});
		}
		const alert = buildIndexingJobAlert({
			totalBooksAttempted: allBooks.length,
			totalPagesIndexed,
			failures,
			abortedByUser: controller.signal.aborted,
			onRetry: () => void handleIndexAllBooksOffline(options)
		});
		if (alert) setJobAlert(alert);
	}, [
		booksRef,
		getBookPdfSource,
		indexingBookId,
		refreshStorageDiagnostics,
		setJobAlert
	]);
	return {
		indexedPagesByBook,
		indexingBookId,
		indexingProgressLabel,
		intelligenceStatus,
		autoIndexQueue,
		autoIndexActiveBookId,
		autoIndexPaused,
		autoIndexDismissed,
		autoIndexProgressLabel,
		enqueueAutoIndexBooks,
		togglePauseAutoIndexing,
		dismissAutoIndexBanner,
		hydrateIndexedPages,
		resetIndexedPagesSnapshot,
		handleCancelIndexing,
		handleIndexBookOffline,
		handleIndexAllBooksOffline,
		handleIndexRemainingBooksOffline: (0, import_react.useCallback)(async () => {
			const remainingIds = booksRef.current.filter((b) => (indexedCountsByBook[b.id] ?? 0) < b.totalPages).map((b) => b.id);
			if (remainingIds.length === 0) return;
			await handleIndexAllBooksOffline({ onlyBookIds: remainingIds });
		}, [
			booksRef,
			handleIndexAllBooksOffline,
			indexedCountsByBook
		]),
		handleClearSearchIndex: (0, import_react.useCallback)(async () => {
			if (autoIndexAbortRef.current) autoIndexAbortRef.current.abort();
			setAutoIndexQueue([]);
			await clearAllPageTextIndexes();
			await intelligenceEngine.clearAll().catch(() => {});
			sharedPageTextLruCache.clear();
			indexedPagesCountSnapRef.current = {};
			setIndexedPagesByBook({});
			await refreshStorageDiagnostics();
		}, [refreshStorageDiagnostics])
	};
}
// src/lib/batchRelink.ts
var SAVED_TEXTBOOK_FOLDER_KEY = "vade_textbook_folder_v1";
function loadSavedTextbookFolder() {
	try {
		const raw = localStorage.getItem(SAVED_TEXTBOOK_FOLDER_KEY);
		if (!raw) return null;
		const parsed = JSON.parse(raw);
		if (typeof parsed.treeUri === "string" && parsed.treeUri.trim()) return {
			treeUri: parsed.treeUri,
			folderName: typeof parsed.folderName === "string" && parsed.folderName.trim() ? parsed.folderName : "Textbooks Folder",
			savedAt: typeof parsed.savedAt === "number" ? parsed.savedAt : Date.now()
		};
		return null;
	} catch {
		return null;
	}
}
function saveSavedTextbookFolder(folder) {
	try {
		if (!folder) localStorage.removeItem(SAVED_TEXTBOOK_FOLDER_KEY);
		else localStorage.setItem(SAVED_TEXTBOOK_FOLDER_KEY, JSON.stringify(folder));
	} catch {}
}
/**
* Normalizes a PDF filename for resilient matching across devices/downloads
* (e.g. ignores case, trailing "(1)" duplicate suffixes, underscores, and extension).
*/
function normalizePdfFileName(rawName) {
	return rawName.trim().toLowerCase().replace(/\.pdf$/i, "").replace(/\s*\(\d+\)\s*$/g, "").replace(/[_\-.]+/g, " ").replace(/\s+/g, " ").trim();
}
function tokenizeClinicalName(raw) {
	const STOP = /* @__PURE__ */ new Set([
		"the",
		"and",
		"for",
		"of",
		"in",
		"to",
		"pdf",
		"edition",
		"ed",
		"book",
		"textbook",
		"medical",
		"clinical"
	]);
	const tokens = normalizePdfFileName(raw).split(/[^a-z0-9]+/).filter((t) => t.length >= 3 && !STOP.has(t));
	return new Set(tokens);
}
function computeTokenContainment(a, b) {
	if (a.size === 0 || b.size === 0) return 0;
	let shared = 0;
	for (const t of a) if (b.has(t)) shared++;
	const minSize = Math.min(a.size, b.size);
	const unionSize = a.size + b.size - shared;
	return shared / minSize * .65 + shared / unionSize * .35;
}
/**
* Deterministically matches missing library textbooks against discovered local PDF files
* (from an Android SAF folder tree or Web folder/multi-file selection) in 4 ranked passes:
* 1. Exact normalized filename + exact byte size
* 2. Exact normalized filename (or raw lowercase filename)
* 3. Unique exact byte size match (handles renamed PDFs!)
* 4. High-confidence title/filename token overlap (>= 0.72)
*/
function matchMissingBooksToDiscoveredPdfs(missingBooks, candidates) {
	const remainingBooks = new Map(missingBooks.map((b) => [b.id, b]));
	const usedCandidateIds = /* @__PURE__ */ new Set();
	const matches = [];
	const claim = (book, candidate, strategy) => {
		matches.push({
			bookId: book.id,
			bookTitle: book.title,
			candidate,
			strategy
		});
		remainingBooks.delete(book.id);
		usedCandidateIds.add(candidate.id);
	};
	for (const book of Array.from(remainingBooks.values())) {
		const targetNorm = normalizePdfFileName(book.fileName);
		if (!targetNorm || book.fileSizeBytes <= 0) continue;
		const hit = candidates.find((c) => !usedCandidateIds.has(c.id) && normalizePdfFileName(c.fileName) === targetNorm && c.fileSizeBytes === book.fileSizeBytes);
		if (hit) claim(book, hit, "exact_name_and_size");
	}
	for (const book of Array.from(remainingBooks.values())) {
		const targetNorm = normalizePdfFileName(book.fileName);
		if (!targetNorm) continue;
		const hits = candidates.filter((c) => !usedCandidateIds.has(c.id) && normalizePdfFileName(c.fileName) === targetNorm);
		if (hits.length === 1) claim(book, hits[0], "normalized_name");
		else if (hits.length > 1) {
			hits.sort((a, b) => Math.abs(a.fileSizeBytes - book.fileSizeBytes) - Math.abs(b.fileSizeBytes - book.fileSizeBytes));
			claim(book, hits[0], "normalized_name");
		}
	}
	for (const book of Array.from(remainingBooks.values())) {
		if (book.fileSizeBytes <= 1024) continue;
		const sizeHits = candidates.filter((c) => !usedCandidateIds.has(c.id) && c.fileSizeBytes === book.fileSizeBytes);
		if (sizeHits.length === 1) claim(book, sizeHits[0], "exact_size_unique");
	}
	for (const book of Array.from(remainingBooks.values())) {
		const bookTokens = /* @__PURE__ */ new Set([...tokenizeClinicalName(book.title), ...tokenizeClinicalName(book.fileName)]);
		if (bookTokens.size < 2) continue;
		let bestCandidate = null;
		let bestScore = 0;
		for (const c of candidates) {
			if (usedCandidateIds.has(c.id)) continue;
			const candTokens = tokenizeClinicalName(c.fileName);
			if (candTokens.size < 2) continue;
			const score = computeTokenContainment(bookTokens, candTokens);
			if (score > bestScore) {
				bestScore = score;
				bestCandidate = c;
			}
		}
		if (bestCandidate && bestScore >= .72) claim(book, bestCandidate, "title_similarity");
	}
	return {
		matches,
		unmatchedBooks: Array.from(remainingBooks.values()).map((b) => ({
			id: b.id,
			title: b.title,
			fileName: b.fileName
		}))
	};
}
// src/lib/searchIndexBackup.ts
function normalizeTitleTokens(title) {
	const tokens = title.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w.length >= 3);
	return new Set(tokens);
}
function computeTitleOverlap(a, b) {
	const ta = normalizeTitleTokens(a);
	const tb = normalizeTitleTokens(b);
	if (ta.size === 0 || tb.size === 0) return 0;
	let shared = 0;
	for (const w of ta) if (tb.has(w)) shared++;
	return shared / Math.max(ta.size, tb.size);
}
/**
* Estimates raw and gzip-compressed byte sizes for displaying backup footprint in the UI.
*/
function estimateIndexBackupBytes(indexedPagesByBook) {
	let rawBytes = 0;
	for (const val of Object.values(indexedPagesByBook)) if (Array.isArray(val)) for (const entry of val) rawBytes += (entry.text?.length ?? 0) + 24;
	else if (val && typeof val.bytes === "number") rawBytes += val.bytes;
	const estimatedCompressedBytes = rawBytes > 0 ? Math.max(512, Math.round(rawBytes * .28)) : 0;
	return {
		rawBytes,
		estimatedCompressedBytes
	};
}
/**
* Validates and sanitizes an array of `VadeIndexBackupBook` objects (used both for
* standalone index archives and for optional `searchIndex` embedded inside full workspace backups).
*/
function validateIndexBackupBooks(rawBooks) {
	if (!Array.isArray(rawBooks)) throw new Error("Search index backup is missing its textbook index list.");
	const cleanBooks = [];
	for (const item of rawBooks) {
		if (!item || typeof item !== "object") throw new Error("Search index backup contains an invalid textbook record.");
		const rec = item;
		if (typeof rec.bookId !== "string" || typeof rec.title !== "string" || !Array.isArray(rec.pages)) throw new Error("Search index backup textbook entry is missing required fields.");
		const cleanPages = [];
		for (const pg of rec.pages) {
			if (!pg || typeof pg !== "object") continue;
			const pRec = pg;
			const pageNum = Number(pRec.p);
			if (!Number.isInteger(pageNum) || pageNum < 1) continue;
			const compact = {
				p: pageNum,
				t: typeof pRec.t === "string" ? pRec.t : ""
			};
			if (pRec.r === 1 || pRec.r === true) compact.r = 1;
			cleanPages.push(compact);
		}
		cleanBooks.push({
			bookId: rec.bookId,
			title: rec.title,
			fileName: typeof rec.fileName === "string" ? rec.fileName : "",
			fileSizeBytes: typeof rec.fileSizeBytes === "number" && Number.isFinite(rec.fileSizeBytes) ? rec.fileSizeBytes : 0,
			totalPages: typeof rec.totalPages === "number" && Number.isFinite(rec.totalPages) ? Math.max(cleanPages.length, Math.floor(rec.totalPages)) : cleanPages.length,
			indexVersion: typeof rec.indexVersion === "number" && Number.isFinite(rec.indexVersion) ? Math.max(1, Math.floor(rec.indexVersion)) : 1,
			pages: cleanPages
		});
	}
	return cleanBooks;
}
/**
* Parses and validates a plain UTF-8 JSON index backup string.
*/
function parseIndexBackupJson(rawJson) {
	const cleaned = typeof rawJson === "string" ? rawJson.replace(/^\uFEFF/, "").trim() : "";
	if (!cleaned) throw new Error("Selected index backup file is empty.");
	let parsed;
	try {
		parsed = JSON.parse(cleaned);
	} catch {
		throw new Error("Selected index backup file is not valid JSON.");
	}
	if (!parsed || typeof parsed !== "object") throw new Error("Index backup file is empty or malformed.");
	const obj = parsed;
	if (obj.app === "vade" && Number(obj.schemaVersion) === 1) {
		if (Array.isArray(obj.searchIndex) && obj.searchIndex.length > 0) return {
			app: "vade-index",
			schemaVersion: 1,
			exportedAt: typeof obj.exportedAt === "number" ? obj.exportedAt : Date.now(),
			books: validateIndexBackupBooks(obj.searchIndex)
		};
		throw new Error("This workspace backup does not include an embedded search index. Export again with \"Include extracted search text\" checked, or select a .vade-index.gz file.");
	}
	if (obj.app !== "vade-index" || Number(obj.schemaVersion) !== 1) throw new Error("Unsupported file format. Please choose a Vade Search Index Backup (.vade-index.gz or .json) or a Full Backup with search index.");
	return {
		app: "vade-index",
		schemaVersion: 1,
		exportedAt: typeof obj.exportedAt === "number" ? obj.exportedAt : Date.now(),
		books: validateIndexBackupBooks(obj.books)
	};
}
function isGzipBytes(bytes) {
	return bytes.length >= 2 && bytes[0] === 31 && bytes[1] === 139;
}
async function readStreamToUint8Array(stream) {
	const reader = stream.getReader();
	const chunks = [];
	let total = 0;
	for (;;) {
		const { done, value } = await reader.read();
		if (done) break;
		if (value) {
			chunks.push(value);
			total += value.byteLength;
		}
	}
	const out = new Uint8Array(total);
	let offset = 0;
	for (const chunk of chunks) {
		out.set(chunk, offset);
		offset += chunk.byteLength;
	}
	return out;
}
var STREAM_WRITE_CHUNK_BYTES = 262144;
async function writeBytesInChunks(writer, bytes) {
	for (let offset = 0; offset < bytes.byteLength; offset += STREAM_WRITE_CHUNK_BYTES) {
		const slice = bytes.subarray(offset, Math.min(bytes.byteLength, offset + STREAM_WRITE_CHUNK_BYTES));
		await writer.write(slice);
	}
	await writer.close();
}
/**
* Memory-bounded streaming JSON serializer for portable Search Index backups.
* Loads ONE textbook's indexed pages at a time via `loadBookPages(book.id)` and yields small
* UTF-8 chunks so peak JS heap stays tiny even for 30,000+ indexed medical textbook pages.
*/
async function* streamSerializeIndexBackupJsonChunks(books, loadBookPages, options) {
	const encoder = new TextEncoder();
	const allowedIds = options?.bookIds ? new Set(options.bookIds) : null;
	const candidateBooks = allowedIds ? books.filter((b) => allowedIds.has(b.id)) : books;
	const pagesPerChunk = Math.max(25, options?.pagesPerChunk ?? 150);
	const exportedAt = options?.nowMs ?? Date.now();
	yield encoder.encode(`{"app":"vade-index","schemaVersion":1,"exportedAt":${exportedAt},"books":[`);
	let exportedBooks = 0;
	let exportedPages = 0;
	for (let bi = 0; bi < candidateBooks.length; bi++) {
		const book = candidateBooks[bi];
		const rawEntries = await loadBookPages(book.id);
		if (!rawEntries || rawEntries.length === 0) {
			options?.onProgress?.({
				booksProcessed: bi + 1,
				totalBooks: candidateBooks.length,
				exportedBooks,
				exportedPages,
				currentBookTitle: book.title
			});
			continue;
		}
		const sorted = [...rawEntries].sort((a, b) => a.pageNumber - b.pageNumber);
		let minVersion = 2;
		for (let i = 0; i < sorted.length; i++) {
			const v = sorted[i].indexVersion ?? 1;
			if (v < minVersion) minVersion = v;
		}
		const bookPrefix = (exportedBooks > 0 ? "," : "") + `{"bookId":${JSON.stringify(book.id)},"title":${JSON.stringify(book.title)},"fileName":${JSON.stringify(book.fileName)},"fileSizeBytes":${Number.isFinite(book.fileSizeBytes) ? book.fileSizeBytes : 0},"totalPages":${Number.isFinite(book.totalPages) ? book.totalPages : sorted.length},"indexVersion":${minVersion},"pages":[`;
		yield encoder.encode(bookPrefix);
		for (let pi = 0; pi < sorted.length; pi += pagesPerChunk) {
			const end = Math.min(sorted.length, pi + pagesPerChunk);
			let sliceStr = "";
			for (let j = pi; j < end; j++) {
				const entry = sorted[j];
				const compact = {
					p: entry.pageNumber,
					t: entry.text ?? "",
					...entry.isReferencePage ? { r: 1 } : {}
				};
				if (j > 0) sliceStr += ",";
				sliceStr += JSON.stringify(compact);
			}
			yield encoder.encode(sliceStr);
		}
		yield encoder.encode("]}");
		exportedBooks++;
		exportedPages += sorted.length;
		options?.onProgress?.({
			booksProcessed: bi + 1,
			totalBooks: candidateBooks.length,
			exportedBooks,
			exportedPages,
			currentBookTitle: book.title
		});
	}
	yield encoder.encode("]}");
	return {
		exportedBooks,
		exportedPages
	};
}
/**
* Streams a Search Index backup book-by-book through native `CompressionStream('gzip')` (when
* available & preferred) directly into a chunk sink (`onChunk`), ensuring neither JS nor Android
* Java heap ever allocates the full uncompressed JSON string or full archive buffer at once.
*/
async function streamEncodeIndexBackupToSink(books, loadBookPages, onChunk, options) {
	const wantGzip = (options?.preferGzip ?? true) && typeof CompressionStream === "function";
	let bytesWritten = 0;
	let gzipStream = null;
	if (wantGzip) try {
		gzipStream = new CompressionStream("gzip");
	} catch {
		gzipStream = null;
	}
	if (gzipStream) {
		const cs = gzipStream;
		const writer = cs.writable.getWriter();
		const reader = cs.readable.getReader();
		let exportedBooks = 0;
		let exportedPages = 0;
		const pumpInput = (async () => {
			try {
				const gen = streamSerializeIndexBackupJsonChunks(books, loadBookPages, {
					bookIds: options?.bookIds,
					nowMs: options?.nowMs,
					onProgress: options?.onProgress
				});
				for (;;) {
					const step = await gen.next();
					if (step.done) {
						exportedBooks = step.value.exportedBooks;
						exportedPages = step.value.exportedPages;
						break;
					}
					if (step.value.byteLength > 0) await writer.write(step.value);
				}
				await writer.close();
			} catch (err) {
				await writer.abort(err).catch(() => {});
				throw err;
			}
		})();
		const pumpOutput = (async () => {
			for (;;) {
				const { done, value } = await reader.read();
				if (done) break;
				if (value && value.byteLength > 0) {
					bytesWritten += value.byteLength;
					await onChunk(value);
				}
			}
		})();
		await Promise.all([pumpInput, pumpOutput]);
		return {
			exportedBooks,
			exportedPages,
			bytesWritten,
			compressed: true,
			mimeType: "application/gzip",
			extension: ".vade-index.gz"
		};
	}
	const gen = streamSerializeIndexBackupJsonChunks(books, loadBookPages, {
		bookIds: options?.bookIds,
		nowMs: options?.nowMs,
		onProgress: options?.onProgress
	});
	let exportedBooks = 0;
	let exportedPages = 0;
	for (;;) {
		const step = await gen.next();
		if (step.done) {
			exportedBooks = step.value.exportedBooks;
			exportedPages = step.value.exportedPages;
			break;
		}
		if (step.value.byteLength > 0) {
			bytesWritten += step.value.byteLength;
			await onChunk(step.value);
		}
	}
	return {
		exportedBooks,
		exportedPages,
		bytesWritten,
		compressed: false,
		mimeType: "application/json;charset=utf-8",
		extension: ".vade-index.json"
	};
}
/**
* Parses either a gzip-compressed `.vade-index.gz` binary buffer OR a plain UTF-8 JSON string.
*/
async function parseIndexBackupInput(input) {
	if (typeof input === "string") return parseIndexBackupJson(input);
	const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
	if (bytes.byteLength === 0) throw new Error("Selected index backup file is empty.");
	if (isGzipBytes(bytes)) {
		if (typeof DecompressionStream !== "function") throw new Error("This browser does not support native gzip decompression. Export a plain JSON index backup instead.");
		let decompressed;
		try {
			const ds = new DecompressionStream("gzip");
			const writePromise = writeBytesInChunks(ds.writable.getWriter(), bytes);
			const readPromise = readStreamToUint8Array(ds.readable);
			[, decompressed] = await Promise.all([writePromise, readPromise]);
		} catch {
			throw new Error("Could not decompress this gzip search index backup. The file may be incomplete or corrupted.");
		}
		return parseIndexBackupJson(new TextDecoder("utf-8").decode(decompressed));
	}
	return parseIndexBackupJson(new TextDecoder("utf-8").decode(bytes));
}
/**
* Triggers a reliable browser download for binary/compressed index backup files or chunk arrays.
*/
function triggerWebBinaryDownload(fileName, bytesOrChunks, mimeType) {
	const blob = new Blob(Array.isArray(bytesOrChunks) ? bytesOrChunks : [bytesOrChunks], { type: mimeType });
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = fileName;
	a.rel = "noopener";
	a.style.display = "none";
	document.body.appendChild(a);
	a.click();
	document.body.removeChild(a);
	window.setTimeout(() => {
		URL.revokeObjectURL(url);
	}, 15e3);
}
/**
* Matches archived index books to the user's installed library books across reinstalls:
*   1. Exact `bookId`
*   2. Exact `fileName` (case-insensitive) + matching `fileSizeBytes`
*   3. Normalized `fileName` (strips copy suffixes & punctuation)
*   4. Title token similarity (>= 0.65 overlap, optionally reinforced by totalPages proximity)
*/
function matchIndexBackupBooksToLibrary(archiveBooks, libraryBooks) {
	const usedLibraryIds = /* @__PURE__ */ new Set();
	const matches = [];
	for (const arch of archiveBooks) {
		let target = null;
		let reason = "unmatched";
		let confidenceLabel = "Not in library yet";
		const exactId = libraryBooks.find((b) => b.id === arch.bookId && !usedLibraryIds.has(b.id));
		if (exactId) {
			target = exactId;
			reason = "exact_id";
			confidenceLabel = "Exact match";
		}
		if (!target && arch.fileName) {
			const archLower = arch.fileName.trim().toLowerCase();
			const byFileAndSize = libraryBooks.find((b) => !usedLibraryIds.has(b.id) && b.fileName.trim().toLowerCase() === archLower && arch.fileSizeBytes > 0 && b.fileSizeBytes === arch.fileSizeBytes);
			if (byFileAndSize) {
				target = byFileAndSize;
				reason = "filename_and_size";
				confidenceLabel = "Matched by file & size";
			}
		}
		if (!target && arch.fileName) {
			const archNorm = normalizePdfFileName(arch.fileName);
			if (archNorm.length >= 4) {
				const normHits = libraryBooks.filter((b) => !usedLibraryIds.has(b.id) && normalizePdfFileName(b.fileName) === archNorm);
				if (normHits.length > 1) normHits.sort((a, b) => Math.abs(a.fileSizeBytes - arch.fileSizeBytes) - Math.abs(b.fileSizeBytes - arch.fileSizeBytes) || Math.abs(a.totalPages - arch.totalPages) - Math.abs(b.totalPages - arch.totalPages));
				const byNormName = normHits[0];
				if (byNormName) {
					target = byNormName;
					reason = "normalized_filename";
					confidenceLabel = "Matched by filename";
				}
			}
		}
		if (!target && arch.title) {
			let bestBook = null;
			let bestScore = 0;
			for (const lib of libraryBooks) {
				if (usedLibraryIds.has(lib.id)) continue;
				const overlap = computeTitleOverlap(arch.title, lib.title);
				const score = overlap + (arch.totalPages > 0 && lib.totalPages > 0 && Math.abs(arch.totalPages - lib.totalPages) <= 4 ? .1 : 0);
				if (overlap >= .6 && score > bestScore) {
					bestScore = score;
					bestBook = lib;
				}
			}
			if (bestBook) {
				target = bestBook;
				reason = "title_similarity";
				confidenceLabel = "Matched by title";
			}
		}
		if (target) usedLibraryIds.add(target.id);
		matches.push({
			archiveBook: arch,
			targetBook: target,
			reason,
			confidenceLabel
		});
	}
	let matchedBookCount = 0;
	let unmatchedBookCount = 0;
	let totalArchivePages = 0;
	let restorablePages = 0;
	for (const m of matches) {
		totalArchivePages += m.archiveBook.pages.length;
		if (m.targetBook) {
			matchedBookCount++;
			restorablePages += m.archiveBook.pages.length;
		} else unmatchedBookCount++;
	}
	return {
		matches,
		matchedBookCount,
		unmatchedBookCount,
		totalArchivePages,
		restorablePages
	};
}
/**
* Converts a matched `IndexRestorePlan` into ready-to-persist `IndexedPageTextEntry[]`
* remapped to each installed textbook's current `bookId`.
*/
function buildRestoredIndexEntries(plan, existingPageNumsByBook, mode, nowMs = Date.now()) {
	const entriesToSave = [];
	const bookIdsToClearFirst = [];
	let booksUpdated = 0;
	let pagesAdded = 0;
	let pagesSkipped = 0;
	for (const match of plan.matches) {
		if (!match.targetBook) continue;
		const targetBookId = match.targetBook.id;
		const existingSet = existingPageNumsByBook[targetBookId] ?? /* @__PURE__ */ new Set();
		if (mode === "overwrite") bookIdsToClearFirst.push(targetBookId);
		let addedForBook = 0;
		for (const pg of match.archiveBook.pages) {
			if (mode === "merge" && existingSet.has(pg.p)) {
				pagesSkipped++;
				continue;
			}
			const isRef = pg.r === 1 ? true : detectReferenceOrIndexPage(pg.t);
			entriesToSave.push({
				id: buildPageTextEntryId(targetBookId, pg.p),
				bookId: targetBookId,
				pageNumber: pg.p,
				text: pg.t,
				updatedAt: nowMs,
				indexVersion: match.archiveBook.indexVersion || 2,
				...isRef ? { isReferencePage: true } : {}
			});
			addedForBook++;
			pagesAdded++;
		}
		if (addedForBook > 0) booksUpdated++;
	}
	return {
		entriesToSave,
		bookIdsToClearFirst,
		booksUpdated,
		pagesAdded,
		pagesSkipped
	};
}
// src/lib/cardImageCodec.ts
/**
* Encodes a cropped HTMLCanvasElement into a compact binary `image/webp` Blob
* (quality 0.85) with a graceful fallback to `image/png` if the runtime lacks WebP encoding.
* Reduces IndexedDB footprint by ~33-70% vs Base64 PNG strings inside StudyCard records.
*/
async function canvasToWebpBlob(canvas, quality = .85) {
	const tryEncode = (mime, q) => new Promise((resolve) => {
		if (typeof canvas.toBlob !== "function") {
			resolve(null);
			return;
		}
		canvas.toBlob((blob) => resolve(blob), mime, q);
	});
	const webpBlob = await tryEncode("image/webp", quality);
	if (webpBlob && webpBlob.size > 0 && webpBlob.type === "image/webp") return {
		blob: webpBlob,
		mimeType: "image/webp"
	};
	const pngBlob = await tryEncode("image/png");
	if (pngBlob && pngBlob.size > 0) return {
		blob: pngBlob,
		mimeType: pngBlob.type || "image/png"
	};
	const fallbackBlob = dataUrlToBlob(canvas.toDataURL("image/png"));
	return {
		blob: fallbackBlob,
		mimeType: fallbackBlob.type || "image/png"
	};
}
function blobToDataUrl(blob) {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onloadend = () => {
			if (typeof reader.result === "string") resolve(reader.result);
			else reject(/* @__PURE__ */ new Error("Failed to serialize image blob"));
		};
		reader.onerror = () => reject(reader.error ?? /* @__PURE__ */ new Error("FileReader error"));
		reader.readAsDataURL(blob);
	});
}
function dataUrlToBlob(dataUrl) {
	const [header, b64] = dataUrl.split(",");
	const mimeType = (header?.match(/data:([^;]+);base64/i))?.[1] || "image/webp";
	const binary = atob(b64 || "");
	const bytes = new Uint8Array(binary.length);
	for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
	return new Blob([bytes], { type: mimeType });
}
// src/lib/readerBookmarks.ts
var BOOKMARK_CATEGORY_META = {
	dosing: {
		label: "Dosing Table",
		shortLabel: "Dosing",
		placeholder: "e.g., Sugammadex reversal dosing"
	},
	crisis: {
		label: "Crisis Protocol",
		shortLabel: "Crisis",
		placeholder: "e.g., Malignant Hyperthermia dantrolene protocol"
	},
	table: {
		label: "Reference Table",
		shortLabel: "Table",
		placeholder: "e.g., Difficult airway algorithm"
	},
	general: {
		label: "Quick Bookmark",
		shortLabel: "Pin",
		placeholder: "e.g., Key chapter summary"
	}
};
function sortBookmarks(bookmarks) {
	return [...bookmarks].sort((a, b) => a.pageNumber - b.pageNumber || b.createdAt - a.createdAt);
}
function findBookmarkForPage(bookmarks, pageNumber) {
	return bookmarks?.find((b) => b.pageNumber === pageNumber);
}
function addOrUpdateBookmark(existing, input) {
	const list = existing ? [...existing] : [];
	const cleanLabel = input.label.trim() || `Page ${input.pageNumber}`;
	const now = input.nowMs ?? Date.now();
	if (input.id) {
		const idx = list.findIndex((b) => b.id === input.id);
		if (idx >= 0) {
			list[idx] = {
				...list[idx],
				pageNumber: input.pageNumber,
				label: cleanLabel,
				category: input.category
			};
			return sortBookmarks(list);
		}
	}
	const samePageIdx = list.findIndex((b) => b.pageNumber === input.pageNumber);
	if (samePageIdx >= 0) {
		list[samePageIdx] = {
			...list[samePageIdx],
			label: cleanLabel,
			category: input.category
		};
		return sortBookmarks(list);
	}
	const created = {
		id: `bm_${input.pageNumber}_${now}_${Math.random().toString(36).slice(2, 6)}`,
		pageNumber: input.pageNumber,
		label: cleanLabel,
		category: input.category,
		createdAt: now
	};
	list.push(created);
	return sortBookmarks(list);
}
function removeBookmark(existing, bookmarkId) {
	if (!existing || existing.length === 0) return [];
	return existing.filter((b) => b.id !== bookmarkId);
}
function mergeBookBookmarks(existing, incoming) {
	const byId = /* @__PURE__ */ new Map();
	const byPageAndLabel = /* @__PURE__ */ new Set();
	for (const bm of existing ?? []) {
		byId.set(bm.id, bm);
		byPageAndLabel.add(`${bm.pageNumber}::${bm.label.toLowerCase()}`);
	}
	for (const bm of incoming ?? []) {
		const sig = `${bm.pageNumber}::${bm.label.toLowerCase()}`;
		if (!byId.has(bm.id) && !byPageAndLabel.has(sig)) {
			byId.set(bm.id, bm);
			byPageAndLabel.add(sig);
		}
	}
	return sortBookmarks(Array.from(byId.values()));
}
function applyBookmarksToBook(book, bookmarks) {
	return {
		...book,
		bookmarks: bookmarks.length > 0 ? sortBookmarks(bookmarks) : void 0
	};
}
// src/lib/backupRestore.ts
/**
* Formats a local filesystem-safe timestamp (`YYYY-MM-DD_HH-mm-ss`) for backup filenames
* so multiple exports on the same day are distinguishable by exact date and time.
*/
function formatBackupTimestampSlug(nowMs = Date.now()) {
	const d = new Date(nowMs);
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}_${String(d.getHours()).padStart(2, "0")}-${String(d.getMinutes()).padStart(2, "0")}-${String(d.getSeconds()).padStart(2, "0")}`;
}
/**
* Streams a Full Workspace Backup or Cross-Device Sync Package (including diagram `cardImages`
* and optional per-book `searchIndex`) directly into a UTF-8 chunk sink without ever loading
* all indexed pages or allocating one giant JSON string.
*/
async function streamSerializeVadeBackupToSink(snapshot, onChunk, options) {
	const encoder = new TextEncoder();
	let bytesWritten = 0;
	const emit = async (text) => {
		if (!text) return;
		const bytes = encoder.encode(text);
		bytesWritten += bytes.byteLength;
		await onChunk(bytes);
	};
	const nowMs = options?.nowMs ?? Date.now();
	const exportBooks = options?.stripDeviceSafFields ? snapshot.books.map((book) => {
		const { nativeSafUri: _uri, nativeSafWritable: _writable, ...portable } = book;
		return portable;
	}) : snapshot.books;
	await emit(`{"app":"vade","schemaVersion":1,"exportedAt":${nowMs},"books":`);
	await emit(JSON.stringify(exportBooks));
	await emit(",\"annotations\":");
	await emit(JSON.stringify(snapshot.annotations));
	await emit(",\"cards\":");
	await emit(JSON.stringify(snapshot.cards));
	await emit(",\"logs\":");
	await emit(JSON.stringify(snapshot.logs));
	if (snapshot.speechCustomRules && snapshot.speechCustomRules.length > 0) {
		await emit(",\"speechCustomRules\":");
		await emit(JSON.stringify(sanitizeCustomPronunciationRules(snapshot.speechCustomRules)));
	}
	if (options?.streamCardImages) {
		const entries = Object.entries(options.streamCardImages.blobs);
		let openedImages = false;
		for (let i = 0; i < entries.length; i++) {
			const [id, blob] = entries[i];
			const dataUrl = await options.streamCardImages.encodeBlob(blob);
			if (!openedImages) {
				await emit(",\"cardImages\":{");
				openedImages = true;
			} else await emit(",");
			await emit(`${JSON.stringify(id)}:${JSON.stringify(dataUrl)}`);
			options.streamCardImages.onImageProgress?.(i + 1, entries.length);
		}
		if (openedImages) await emit("}");
	} else if (snapshot.cardImages && Object.keys(snapshot.cardImages).length > 0) {
		const entries = Object.entries(snapshot.cardImages);
		await emit(",\"cardImages\":{");
		for (let i = 0; i < entries.length; i++) {
			const [id, dataUrl] = entries[i];
			await emit(`${i > 0 ? "," : ""}${JSON.stringify(id)}:${JSON.stringify(dataUrl)}`);
		}
		await emit("}");
	}
	let exportedIndexBooks = 0;
	let exportedIndexPages = 0;
	if (options?.loadBookPages) {
		const pagesPerChunk = Math.max(25, options.pagesPerChunk ?? 150);
		let openedArray = false;
		for (let bi = 0; bi < snapshot.books.length; bi++) {
			const book = snapshot.books[bi];
			const rawEntries = await options.loadBookPages(book.id);
			if (!rawEntries || rawEntries.length === 0) {
				options.onIndexProgress?.(bi + 1, snapshot.books.length, exportedIndexPages);
				continue;
			}
			if (!openedArray) {
				await emit(",\"searchIndex\":[");
				openedArray = true;
			} else await emit(",");
			const sorted = [...rawEntries].sort((a, b) => a.pageNumber - b.pageNumber);
			let minVersion = 2;
			for (let i = 0; i < sorted.length; i++) {
				const v = sorted[i].indexVersion ?? 1;
				if (v < minVersion) minVersion = v;
			}
			await emit(`{"bookId":${JSON.stringify(book.id)},"title":${JSON.stringify(book.title)},"fileName":${JSON.stringify(book.fileName)},"fileSizeBytes":${Number.isFinite(book.fileSizeBytes) ? book.fileSizeBytes : 0},"totalPages":${Number.isFinite(book.totalPages) ? book.totalPages : sorted.length},"indexVersion":${minVersion},"pages":[`);
			for (let pi = 0; pi < sorted.length; pi += pagesPerChunk) {
				const end = Math.min(sorted.length, pi + pagesPerChunk);
				let sliceStr = "";
				for (let j = pi; j < end; j++) {
					const entry = sorted[j];
					const compact = {
						p: entry.pageNumber,
						t: entry.text ?? "",
						...entry.isReferencePage ? { r: 1 } : {}
					};
					if (j > 0) sliceStr += ",";
					sliceStr += JSON.stringify(compact);
				}
				await emit(sliceStr);
			}
			await emit("]}");
			exportedIndexBooks++;
			exportedIndexPages += sorted.length;
			options.onIndexProgress?.(bi + 1, snapshot.books.length, exportedIndexPages);
		}
		if (openedArray) await emit("]");
	}
	await emit("}");
	return {
		bytesWritten,
		exportedIndexPages,
		exportedIndexBooks
	};
}
function isGzipMagicBytes(bytes) {
	return bytes.length >= 2 && bytes[0] === 31 && bytes[1] === 139;
}
var GZIP_STREAM_CHUNK_BYTES = 262144;
async function writeUint8ChunksAndClose(writer, bytes) {
	for (let offset = 0; offset < bytes.byteLength; offset += GZIP_STREAM_CHUNK_BYTES) {
		const slice = bytes.subarray(offset, Math.min(bytes.byteLength, offset + GZIP_STREAM_CHUNK_BYTES));
		await writer.write(slice);
	}
	await writer.close();
}
async function readReadableStreamToBytes(stream) {
	const reader = stream.getReader();
	const chunks = [];
	let total = 0;
	for (;;) {
		const { done, value } = await reader.read();
		if (done) break;
		if (value) {
			chunks.push(value);
			total += value.byteLength;
		}
	}
	const out = new Uint8Array(total);
	let offset = 0;
	for (const chunk of chunks) {
		out.set(chunk, offset);
		offset += chunk.byteLength;
	}
	return out;
}
/**
* Streams a combined workspace + optional search-index backup through `CompressionStream('gzip')`
* directly into `onChunk`, producing a compact `.vade.json.gz` archive (~70-75% smaller than JSON)
* without holding the entire uncompressed payload in JS or Android Java heap. Falls back cleanly
* to uncompressed UTF-8 `.json` only if `CompressionStream` is unavailable.
*/
async function streamSerializeVadeBackupToGzipSink(snapshot, onChunk, options) {
	const wantGzip = (options?.preferGzip ?? true) && typeof CompressionStream === "function";
	let gzipStream = null;
	if (wantGzip) try {
		gzipStream = new CompressionStream("gzip");
	} catch {
		gzipStream = null;
	}
	if (gzipStream) {
		const cs = gzipStream;
		const writer = cs.writable.getWriter();
		const reader = cs.readable.getReader();
		let bytesWritten = 0;
		let stats = {
			bytesWritten: 0,
			exportedIndexPages: 0,
			exportedIndexBooks: 0
		};
		const pumpInput = (async () => {
			try {
				stats = await streamSerializeVadeBackupToSink(snapshot, async (chunk) => {
					if (chunk.byteLength > 0) await writer.write(chunk);
				}, options);
				await writer.close();
			} catch (err) {
				await writer.abort(err).catch(() => {});
				throw err;
			}
		})();
		const pumpOutput = (async () => {
			for (;;) {
				const { done, value } = await reader.read();
				if (done) break;
				if (value && value.byteLength > 0) {
					bytesWritten += value.byteLength;
					await onChunk(value);
				}
			}
		})();
		await Promise.all([pumpInput, pumpOutput]);
		return {
			bytesWritten,
			exportedIndexPages: stats.exportedIndexPages,
			exportedIndexBooks: stats.exportedIndexBooks,
			compressed: true,
			mimeType: "application/gzip",
			extension: ".vade.json.gz"
		};
	}
	const rawStats = await streamSerializeVadeBackupToSink(snapshot, onChunk, options);
	return {
		bytesWritten: rawStats.bytesWritten,
		exportedIndexPages: rawStats.exportedIndexPages,
		exportedIndexBooks: rawStats.exportedIndexBooks,
		compressed: false,
		mimeType: "application/json;charset=utf-8",
		extension: ".json"
	};
}
var SAFE_RASTER_IMAGE_DATA_URL_RE = /^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i;
var FORBIDDEN_OBJECT_KEYS = /* @__PURE__ */ new Set([
	"__proto__",
	"constructor",
	"prototype"
]);
function sanitizeHttpSources(sources) {
	if (!Array.isArray(sources)) return void 0;
	return sources.filter((entry) => {
		if (!entry || typeof entry !== "object") return false;
		const rec = entry;
		if (typeof rec.title !== "string" || typeof rec.uri !== "string") return false;
		try {
			const parsed = new URL(rec.uri);
			return parsed.protocol === "https:" || parsed.protocol === "http:";
		} catch {
			return false;
		}
	});
}
/**
* Parses and validates a JSON backup file produced by Vade.
* Throws a human-readable Error if the file is corrupted or from an incompatible format.
*/
function parseAndValidateVadeBackup(rawJson) {
	const cleaned = typeof rawJson === "string" ? rawJson.replace(/^\uFEFF/, "").trim() : "";
	if (!cleaned) throw new Error("Selected backup file is empty.");
	let parsed;
	try {
		parsed = JSON.parse(cleaned);
	} catch {
		throw new Error("This file is not valid JSON.");
	}
	if (!parsed || typeof parsed !== "object") throw new Error("Backup file is empty or malformed.");
	const obj = parsed;
	if (obj.app === "vade-index") throw new Error("This is a standalone Search Index Backup. Use Restore Index in Search Index & Storage instead.");
	const schemaVer = Number(obj.schemaVersion);
	if (obj.app !== "vade" || schemaVer !== 1) throw new Error("Unsupported backup format. Please select a Vade backup JSON file.");
	const rawLogs = obj.logs === void 0 ? [] : obj.logs;
	if (!Array.isArray(obj.books) || !Array.isArray(obj.annotations) || !Array.isArray(obj.cards) || !Array.isArray(rawLogs)) throw new Error("Backup file is missing required library, annotation, card, or log sections.");
	const sanitizedBooks = [];
	for (const b of obj.books) {
		if (!b || typeof b !== "object" || typeof b.id !== "string" || typeof b.title !== "string" || !Array.isArray(b.topics)) throw new Error("Backup contains an invalid textbook entry.");
		const book = { ...b };
		if (book.bookInfo && typeof book.bookInfo === "object") {
			const safeSources = sanitizeHttpSources(book.bookInfo.sources);
			book.bookInfo = {
				...book.bookInfo,
				sources: safeSources ?? []
			};
		}
		if (book.aiProfile && typeof book.aiProfile === "object") {
			const safeSources = sanitizeHttpSources(book.aiProfile.sources);
			book.aiProfile = {
				...book.aiProfile,
				sources: safeSources ?? []
			};
		}
		sanitizedBooks.push(book);
	}
	for (const a of obj.annotations) if (!a || typeof a !== "object" || typeof a.id !== "string" || typeof a.bookId !== "string") throw new Error("Backup contains an invalid annotation entry.");
	for (const c of obj.cards) if (!c || typeof c !== "object" || typeof c.id !== "string" || typeof c.front !== "string") throw new Error("Backup contains an invalid flashcard entry.");
	for (const l of rawLogs) if (!l || typeof l !== "object" || typeof l.id !== "string" || typeof l.bookId !== "string") throw new Error("Backup contains an invalid reading log entry.");
	let cardImages;
	if (obj.cardImages && typeof obj.cardImages === "object" && !Array.isArray(obj.cardImages)) {
		const cleanImages = Object.create(null);
		for (const [key, val] of Object.entries(obj.cardImages)) if (typeof key === "string" && key.length > 0 && !FORBIDDEN_OBJECT_KEYS.has(key) && typeof val === "string" && SAFE_RASTER_IMAGE_DATA_URL_RE.test(val)) cleanImages[key] = val;
		if (Object.keys(cleanImages).length > 0) cardImages = cleanImages;
	}
	let searchIndex;
	if (Array.isArray(obj.searchIndex) && obj.searchIndex.length > 0) searchIndex = validateIndexBackupBooks(obj.searchIndex);
	const speechCustomRules = sanitizeCustomPronunciationRules(obj.speechCustomRules);
	return {
		app: "vade",
		schemaVersion: 1,
		exportedAt: typeof obj.exportedAt === "number" ? obj.exportedAt : Date.now(),
		books: sanitizedBooks,
		annotations: obj.annotations,
		cards: obj.cards,
		logs: rawLogs,
		...cardImages ? { cardImages } : {},
		...searchIndex ? { searchIndex } : {},
		...speechCustomRules.length > 0 ? { speechCustomRules } : {}
	};
}
/**
* Parses and validates either a plain UTF-8 `.json` Vade backup or a gzip-compressed
* `.vade.json.gz` combined workspace archive.
*/
async function parseAndValidateVadeBackupInput(input) {
	if (typeof input === "string") return parseAndValidateVadeBackup(input);
	const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
	if (bytes.byteLength === 0) throw new Error("Selected backup file is empty.");
	if (isGzipMagicBytes(bytes)) {
		if (typeof DecompressionStream !== "function") throw new Error("This browser does not support native gzip decompression. Please open in an updated browser or export an uncompressed JSON backup.");
		let decompressed;
		try {
			const ds = new DecompressionStream("gzip");
			const writePromise = writeUint8ChunksAndClose(ds.writable.getWriter(), bytes);
			const readPromise = readReadableStreamToBytes(ds.readable);
			[, decompressed] = await Promise.all([writePromise, readPromise]);
		} catch {
			throw new Error("Could not decompress this gzip backup file. The archive may be incomplete or corrupted.");
		}
		return parseAndValidateVadeBackup(new TextDecoder("utf-8").decode(decompressed));
	}
	return parseAndValidateVadeBackup(new TextDecoder("utf-8").decode(bytes));
}
function mergeTopicSections(existing, incoming) {
	const incomingById = new Map(incoming.map((t) => [t.id, t]));
	const merged = existing.map((cur) => {
		const inc = incomingById.get(cur.id);
		if (!inc) return cur;
		incomingById.delete(cur.id);
		const curLast = cur.lastReadAt ?? 0;
		const incLast = inc.lastReadAt ?? 0;
		const useIncomingProgress = inc.status === "completed" && cur.status !== "completed" || incLast > curLast;
		const mergedTopicTags = Array.from(/* @__PURE__ */ new Set([...cur.rotationTags ?? [], ...inc.rotationTags ?? []]));
		const mergedAiBrief = (inc.aiBrief?.fetchedAt ?? 0) > (cur.aiBrief?.fetchedAt ?? 0) ? inc.aiBrief : cur.aiBrief ?? inc.aiBrief;
		const mergedMedicalContext = (inc.medicalContext?.fetchedAt ?? 0) > (cur.medicalContext?.fetchedAt ?? 0) ? inc.medicalContext : cur.medicalContext ?? inc.medicalContext;
		const mergedPassages = (inc.passages?.length ?? 0) > (cur.passages?.length ?? 0) ? inc.passages : cur.passages ?? inc.passages;
		const mergedSubSections = (inc.subSections?.length ?? 0) > (cur.subSections?.length ?? 0) ? inc.subSections : cur.subSections ?? inc.subSections;
		const mergedBreadcrumb = (cur.contextBreadcrumb?.length ?? 0) >= (inc.contextBreadcrumb?.length ?? 0) ? cur.contextBreadcrumb : inc.contextBreadcrumb;
		const mergedConcepts = Array.from(/* @__PURE__ */ new Set([...cur.keyConcepts ?? [], ...inc.keyConcepts ?? []]));
		return {
			...cur,
			...mergedTopicTags.length > 0 ? { rotationTags: mergedTopicTags } : {},
			...mergedBreadcrumb && mergedBreadcrumb.length > 0 ? { contextBreadcrumb: mergedBreadcrumb } : {},
			...cur.subject || inc.subject ? { subject: inc.subject ?? cur.subject } : {},
			...cur.summary || inc.summary ? { summary: inc.summary ?? cur.summary } : {},
			...mergedConcepts.length > 0 ? { keyConcepts: mergedConcepts } : {},
			...mergedSubSections && mergedSubSections.length > 0 ? { subSections: mergedSubSections } : {},
			...mergedPassages && mergedPassages.length > 0 ? { passages: mergedPassages } : {},
			...mergedMedicalContext ? { medicalContext: mergedMedicalContext } : {},
			...mergedAiBrief ? { aiBrief: mergedAiBrief } : {},
			...cur.localExcerpt || inc.localExcerpt ? { localExcerpt: cur.localExcerpt ?? inc.localExcerpt } : {},
			...typeof cur.clinicalDensityScore === "number" || typeof inc.clinicalDensityScore === "number" ? { clinicalDensityScore: inc.clinicalDensityScore ?? cur.clinicalDensityScore } : {},
			...cur.aimedPickReason || inc.aimedPickReason ? { aimedPickReason: inc.aimedPickReason ?? cur.aimedPickReason } : {},
			...typeof cur.aiPriorityScore === "number" || typeof inc.aiPriorityScore === "number" ? { aiPriorityScore: inc.aiPriorityScore ?? cur.aiPriorityScore } : {},
			...cur.aiPickReason || inc.aiPickReason ? { aiPickReason: inc.aiPickReason ?? cur.aiPickReason } : {},
			...useIncomingProgress ? {
				status: inc.status,
				confidence: inc.confidence ?? cur.confidence,
				lastReadAt: inc.lastReadAt ?? cur.lastReadAt,
				nextDueAt: inc.nextDueAt ?? cur.nextDueAt,
				readCount: Math.max(cur.readCount, inc.readCount)
			} : { readCount: Math.max(cur.readCount, inc.readCount) }
		};
	});
	for (const extra of incomingById.values()) merged.push(extra);
	return merged;
}
function mergeBookAbbreviations(existing, incoming) {
	const byKey = /* @__PURE__ */ new Map();
	const keyOf = (entry) => `${entry.matchCase ? entry.abbr : entry.abbr.toLowerCase()}::${entry.wholeWord ? "1" : "0"}`;
	for (const item of existing ?? []) if (item && item.abbr && item.expansion) byKey.set(keyOf(item), item);
	for (const item of incoming ?? []) {
		if (!item || !item.abbr || !item.expansion) continue;
		const key = keyOf(item);
		if (!byKey.has(key)) byKey.set(key, item);
	}
	return Array.from(byKey.values());
}
function mergeBookRecords(existing, incoming) {
	const visitedSet = /* @__PURE__ */ new Set([...existing.visitedPages ?? [], ...incoming.visitedPages ?? []]);
	const visitedPages = Array.from(visitedSet).sort((a, b) => a - b);
	const mergedBookTags = Array.from(/* @__PURE__ */ new Set([...existing.rotationTags ?? [], ...incoming.rotationTags ?? []]));
	const mergedSubjects = Array.from(/* @__PURE__ */ new Set([...existing.subjects ?? [], ...incoming.subjects ?? []]));
	const mergedAbbreviations = mergeBookAbbreviations(existing.abbreviations, incoming.abbreviations);
	const mergedBookmarks = mergeBookBookmarks(existing.bookmarks, incoming.bookmarks);
	const mergedAiProfile = (incoming.aiProfile?.fetchedAt ?? 0) > (existing.aiProfile?.fetchedAt ?? 0) ? incoming.aiProfile : existing.aiProfile ?? incoming.aiProfile;
	const mergedBookInfo = (incoming.bookInfo?.fetchedAt ?? 0) > (existing.bookInfo?.fetchedAt ?? 0) ? incoming.bookInfo : existing.bookInfo ?? incoming.bookInfo;
	const mergedEnrichmentMeta = (incoming.enrichmentMeta?.importedAt ?? 0) > (existing.enrichmentMeta?.importedAt ?? 0) ? incoming.enrichmentMeta : existing.enrichmentMeta ?? incoming.enrichmentMeta;
	return {
		...existing,
		lastOpenedAt: Math.max(existing.lastOpenedAt ?? 0, incoming.lastOpenedAt ?? 0) || void 0,
		lastViewedPage: (incoming.lastOpenedAt ?? 0) > (existing.lastOpenedAt ?? 0) ? incoming.lastViewedPage ?? existing.lastViewedPage : existing.lastViewedPage ?? incoming.lastViewedPage,
		visitedPages,
		...mergedBookmarks.length > 0 ? { bookmarks: mergedBookmarks } : {},
		topics: mergeTopicSections(existing.topics, incoming.topics),
		...mergedBookTags.length > 0 ? { rotationTags: mergedBookTags } : {},
		...mergedSubjects.length > 0 ? { subjects: mergedSubjects } : {},
		...mergedAbbreviations.length > 0 ? { abbreviations: mergedAbbreviations } : {},
		...mergedEnrichmentMeta ? { enrichmentMeta: mergedEnrichmentMeta } : {},
		...mergedBookInfo ? { bookInfo: mergedBookInfo } : {},
		...mergedAiProfile ? { aiProfile: mergedAiProfile } : {},
		nativeSafUri: existing.nativeSafUri ?? incoming.nativeSafUri,
		nativeSafWritable: existing.nativeSafWritable ?? incoming.nativeSafWritable
	};
}
/**
* Recomputes each textbook's `unsavedAnnotationCount` from the authoritative annotations array
* so backup restores, cross-device merges, and deletions never leave stale counts.
*/
function reconcileBookUnsavedCounts(books, annotations) {
	const unsavedByBook = /* @__PURE__ */ new Map();
	for (const ann of annotations) if (ann.source === "vade" && !ann.syncedToPdf) unsavedByBook.set(ann.bookId, (unsavedByBook.get(ann.bookId) ?? 0) + 1);
	return books.map((book) => {
		const actual = unsavedByBook.get(book.id) ?? 0;
		return book.unsavedAnnotationCount === actual ? book : {
			...book,
			unsavedAnnotationCount: actual
		};
	});
}
/**
* Merges or replaces workspace state cleanly without losing study progress.
*/
function mergeVadeBackup(current, incoming, mode) {
	if (mode === "replace") {
		const existingById = new Map(current.books.map((b) => [b.id, b]));
		const existingByFileName = new Map(current.books.filter((b) => b.nativeSafUri).map((b) => [b.fileName.trim().toLowerCase(), b]));
		const preservedBooks = incoming.books.map((incBook) => {
			const localMatch = existingById.get(incBook.id) ?? existingByFileName.get(incBook.fileName.trim().toLowerCase());
			if (localMatch?.nativeSafUri) return {
				...incBook,
				nativeSafUri: localMatch.nativeSafUri,
				nativeSafWritable: localMatch.nativeSafWritable
			};
			return incBook;
		});
		const replacedAnnots = [...incoming.annotations];
		const replacedSpeechRules = sanitizeCustomPronunciationRules(incoming.speechCustomRules ?? []);
		return {
			books: reconcileBookUnsavedCounts(preservedBooks, replacedAnnots),
			annotations: replacedAnnots,
			cards: [...incoming.cards],
			logs: [...incoming.logs],
			cardImages: incoming.cardImages ? { ...incoming.cardImages } : void 0,
			...replacedSpeechRules.length > 0 ? { speechCustomRules: replacedSpeechRules } : {}
		};
	}
	const booksMap = new Map(current.books.map((b) => [b.id, b]));
	for (const incBook of incoming.books) {
		const existing = booksMap.get(incBook.id);
		booksMap.set(incBook.id, existing ? mergeBookRecords(existing, incBook) : incBook);
	}
	const annMap = new Map(current.annotations.map((a) => [a.id, a]));
	for (const incAnn of incoming.annotations) {
		const existing = annMap.get(incAnn.id);
		if (!existing) annMap.set(incAnn.id, incAnn);
		else {
			const existingTs = existing.updatedAt ?? existing.createdAt;
			const incomingTs = incAnn.updatedAt ?? incAnn.createdAt;
			if (incomingTs > existingTs) annMap.set(incAnn.id, {
				...existing,
				...incAnn
			});
			else if (incomingTs === existingTs && !existing.noteText && incAnn.noteText) annMap.set(incAnn.id, {
				...existing,
				noteText: incAnn.noteText
			});
		}
	}
	const cardMap = new Map(current.cards.map((c) => [c.id, c]));
	for (const incCard of incoming.cards) {
		const existing = cardMap.get(incCard.id);
		if (!existing || (incCard.lastReviewedAt ?? 0) > (existing.lastReviewedAt ?? 0)) cardMap.set(incCard.id, incCard);
	}
	const logMap = new Map(current.logs.map((l) => [l.id, l]));
	for (const incLog of incoming.logs) if (!logMap.has(incLog.id)) logMap.set(incLog.id, incLog);
	const mergedImages = {
		...current.cardImages ?? {},
		...incoming.cardImages ?? {}
	};
	const mergedAnnotations = Array.from(annMap.values());
	const mergedBooks = reconcileBookUnsavedCounts(Array.from(booksMap.values()).sort((a, b) => b.addedAt - a.addedAt), mergedAnnotations);
	const mergedSpeechRules = mergeCustomPronunciationLists(current.speechCustomRules ?? [], incoming.speechCustomRules ?? []);
	return {
		books: mergedBooks,
		annotations: mergedAnnotations,
		cards: Array.from(cardMap.values()).sort((a, b) => a.dueAt - b.dueAt),
		logs: Array.from(logMap.values()).sort((a, b) => b.completedAt - a.completedAt),
		...Object.keys(mergedImages).length > 0 ? { cardImages: mergedImages } : {},
		...mergedSpeechRules.length > 0 ? { speechCustomRules: mergedSpeechRules } : {}
	};
}
// src/hooks/useRelinkAndRestore.ts
async function collectPdfsFromBrowserDirectory(dirHandle, maxDepth = 4) {
	const results = [];
	const walk = async (handle, depth, prefix) => {
		if (depth > maxDepth || typeof handle.values !== "function") return;
		for await (const entry of handle.values()) if (entry.kind === "directory") await walk(entry, depth + 1, `${prefix}${entry.name}/`);
		else if (entry.kind === "file" && entry.name.toLowerCase().endsWith(".pdf")) try {
			const file = await entry.getFile();
			results.push({
				id: `${prefix}${entry.name}_${file.size}`,
				fileName: file.name,
				fileSizeBytes: file.size,
				file
			});
		} catch {}
	};
	await walk(dirHandle, 0, "");
	return results;
}
function useRelinkAndRestore({ loading, books, setBooks, booksRef, allAnnotations, setAllAnnotations, allAnnotationsRef, cards, setCards, cardsRef, logs, setLogs, logsRef, readerState, setReaderState, setReaderAnnotations, setActiveTab, setStorageInfo, missingPdfBookIds, autoBackupSettings, autoBackupSettingsRef, setAutoBackupSettings, getBookPdfSource, refreshStorageDiagnostics, persistBookMetadataDraft, resetIndexedPagesSnapshot, enqueueAutoIndexBooks, setLibraryStatusMessage, setJobAlert }) {
	const [importingStatus, setImportingStatus] = (0, import_react.useState)(null);
	const [scanBusyBookId, setScanBusyBookId] = (0, import_react.useState)(null);
	const [relinkNonce, setRelinkNonce] = (0, import_react.useState)(0);
	const [savedTextbookFolder, setSavedTextbookFolder] = (0, import_react.useState)(() => loadSavedTextbookFolder());
	const [metadataReviewQueue, setMetadataReviewQueue] = (0, import_react.useState)([]);
	const [editingBookInfoId, setEditingBookInfoId] = (0, import_react.useState)(null);
	const [deletingBookId, setDeletingBookId] = (0, import_react.useState)(null);
	const quickFileInputRef = (0, import_react.useRef)(null);
	const relinkFileInputRef = (0, import_react.useRef)(null);
	const batchRelinkFolderInputRef = (0, import_react.useRef)(null);
	const batchRelinkResolveRef = (0, import_react.useRef)(null);
	const relinkTargetBookIdRef = (0, import_react.useRef)(null);
	const webTextbookDirHandleRef = (0, import_react.useRef)(null);
	const webBackupDirHandleRef = (0, import_react.useRef)(null);
	const startupAutoBackupAttemptedRef = (0, import_react.useRef)(false);
	const handleDeepScanStructure = (0, import_react.useCallback)(async (bookId) => {
		const book = booksRef.current.find((b) => b.id === bookId);
		if (!book) return;
		setScanBusyBookId(bookId);
		setLibraryStatusMessage(`Deep-scanning "${book.title}" offline…`);
		try {
			const source = await getBookPdfSource(book);
			if (!source) {
				setJobAlert({
					id: `deep-scan-missing-${Date.now()}`,
					title: "Deep Scan Halted — PDF Missing",
					severity: "error",
					summary: `Could not run Deep Scan Structure because the local PDF for "${book.title}" is missing or moved.`,
					details: [
						`Book: ${book.title}`,
						`Expected file: ${book.fileName}`,
						"Use Auto-Relink Folder or Relink PDF in Library first."
					]
				});
				return;
			}
			const { deepScanPdfStructure } = await __vitePreload(async () => {
				const { deepScanPdfStructure } = await import("./pdfReaderEngine-BddMNJ8I.js").then((n) => n.o);
				return { deepScanPdfStructure };
			}, __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10]));
			const scanned = await deepScanPdfStructure(book.id, source, book.totalPages, (msg) => setLibraryStatusMessage(`${book.title}: ${msg}`));
			if (scanned.sections.length === 0) {
				setJobAlert({
					id: `deep-scan-empty-${Date.now()}`,
					title: "Deep Scan Found No Headings",
					severity: "warning",
					summary: `No printed Table of Contents or distinct chapter headings could be detected in "${book.title}".`,
					details: ["Try adjusting the Core Reading Range in the Topics inspector, or use a text-based (OCR) PDF."]
				});
				return;
			}
			setBooks((prev) => prev.map((b) => {
				if (b.id !== bookId) return b;
				const updated = mergeDeepScannedTopics(b, scanned.sections);
				saveBookMeta(updated);
				return updated;
			}));
			setLibraryStatusMessage(`Deep scan mapped ${scanned.sections.filter((s) => !s.excluded).length} sections offline${scanned.usedPrintedToc ? " from printed TOC" : " from typography headings"}.`);
			window.setTimeout(() => setLibraryStatusMessage(null), 4e3);
		} catch (err) {
			setJobAlert({
				id: `deep-scan-err-${Date.now()}`,
				title: "Deep Scan Failed",
				severity: "error",
				summary: `Deep Scan Structure could not finish parsing "${book.title}".`,
				details: [err instanceof Error ? err.message : "Unexpected PDF parsing error"],
				retryLabel: "Retry Scan",
				onRetry: () => void handleDeepScanStructure(bookId)
			});
		} finally {
			setScanBusyBookId(null);
		}
	}, [
		booksRef,
		getBookPdfSource,
		setBooks,
		setJobAlert,
		setLibraryStatusMessage
	]);
	const handleImportFiles = (0, import_react.useCallback)(async (fileList, options) => {
		const files = Array.from(fileList).filter((f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf"));
		if (files.length === 0) return 0;
		const importedQueue = [];
		for (const file of files) {
			const bookId = `book_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
			try {
				setImportingStatus(`Storing ${file.name} offline...`);
				await savePdfBlob(bookId, file);
				const { analyzePdfStructure } = await __vitePreload(async () => {
					const { analyzePdfStructure } = await import("./pdfReaderEngine-BddMNJ8I.js").then((n) => n.o);
					return { analyzePdfStructure };
				}, __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10]));
				const analyzed = await analyzePdfStructure(bookId, file, (msg) => setImportingStatus(`${file.name}: ${msg}`), file.name);
				const { title: initialTitle } = chooseBestInitialTitle(analyzed.metadataTitle, file.name);
				const baseBook = {
					id: bookId,
					title: initialTitle,
					fileName: file.name,
					fileSizeBytes: file.size,
					totalPages: analyzed.totalPages,
					addedAt: Date.now(),
					detectionMethod: analyzed.detectionMethod,
					coreStartPage: analyzed.coreStartPage,
					coreEndPage: analyzed.coreEndPage,
					topics: analyzed.topics,
					unsavedAnnotationCount: 0
				};
				const initialDraft = buildInitialBookDraft(baseBook, analyzed.embeddedMetadata);
				const newBook = Boolean(initialDraft.authorsText || initialDraft.isbn || initialDraft.publishYearText || initialDraft.edition) ? {
					...applyBookDraftToMeta(baseBook, initialDraft),
					bookInfo: {
						...applyBookDraftToMeta(baseBook, initialDraft).bookInfo,
						userEdited: false
					}
				} : baseBook;
				await saveBookMeta(newBook);
				if (analyzed.sampledIndexEntries.length > 0) {
					await savePageTextEntries(analyzed.sampledIndexEntries).catch(() => {});
					intelligenceEngine.indexPagesBatch(newBook.id, newBook.title, analyzed.sampledIndexEntries).catch(() => {});
				}
				setBooks((prev) => [newBook, ...prev]);
				importedQueue.push({
					bookId,
					embeddedMetadata: analyzed.embeddedMetadata,
					queueTotal: files.length,
					queueIndex: importedQueue.length + 1
				});
				setStorageInfo(await requestPersistentStorage());
			} catch (err) {
				deletePdfBlob(bookId).catch(() => {});
				console.error("Failed to import PDF:", err);
				setJobAlert({
					id: `import-err-${Date.now()}`,
					title: "PDF Import Failed",
					severity: "error",
					summary: `Vade could not import "${file.name}". The file may be encrypted, corrupted, or exceed browser storage limits.`,
					details: [err instanceof Error ? err.message : "Unable to parse PDF file"]
				});
			}
		}
		setImportingStatus(null);
		if (importedQueue.length > 0) {
			if (!options?.suppressMetadataReview) {
				const normalized = importedQueue.map((item, idx) => ({
					...item,
					queueTotal: importedQueue.length,
					queueIndex: idx + 1
				}));
				setMetadataReviewQueue((prev) => [...prev, ...normalized]);
			}
			enqueueAutoIndexBooks?.(importedQueue.map((item) => item.bookId));
		}
		return importedQueue.length;
	}, [
		enqueueAutoIndexBooks,
		setBooks,
		setJobAlert,
		setStorageInfo
	]);
	const importNativeSafPickedPdf = (0, import_react.useCallback)(async (picked, autoOpen, queueMeta, options) => {
		const existing = booksRef.current.find((b) => b.nativeSafUri === picked.uri);
		if (existing) {
			if (autoOpen) {
				const targetPage = existing.lastViewedPage ?? existing.coreStartPage;
				setReaderState({
					bookId: existing.id,
					pageNumber: targetPage
				});
			} else if (!options?.suppressTabSwitch) setActiveTab("library");
			return existing;
		}
		const bookId = `book_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
		const { analyzePdfStructure } = await __vitePreload(async () => {
			const { analyzePdfStructure } = await import("./pdfReaderEngine-BddMNJ8I.js").then((n) => n.o);
			return { analyzePdfStructure };
		}, __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10]));
		const analyzed = await analyzePdfStructure(bookId, {
			safUri: picked.uri,
			fileSizeBytes: picked.fileSizeBytes
		}, (msg) => setImportingStatus(`${picked.fileName}: ${msg}`), picked.fileName);
		const { title: initialTitle } = chooseBestInitialTitle(analyzed.metadataTitle, picked.fileName);
		const baseBook = {
			id: bookId,
			title: initialTitle,
			fileName: picked.fileName,
			fileSizeBytes: picked.fileSizeBytes,
			totalPages: analyzed.totalPages,
			addedAt: Date.now(),
			detectionMethod: analyzed.detectionMethod,
			coreStartPage: analyzed.coreStartPage,
			coreEndPage: analyzed.coreEndPage,
			topics: analyzed.topics,
			unsavedAnnotationCount: 0,
			nativeSafUri: picked.uri,
			nativeSafWritable: picked.writable
		};
		const initialDraft = buildInitialBookDraft(baseBook, analyzed.embeddedMetadata);
		const newBook = Boolean(initialDraft.authorsText || initialDraft.isbn || initialDraft.publishYearText || initialDraft.edition) ? {
			...applyBookDraftToMeta(baseBook, initialDraft),
			bookInfo: {
				...applyBookDraftToMeta(baseBook, initialDraft).bookInfo,
				userEdited: false
			}
		} : baseBook;
		await saveBookMeta(newBook);
		if (analyzed.sampledIndexEntries.length > 0) {
			await savePageTextEntries(analyzed.sampledIndexEntries).catch(() => {});
			intelligenceEngine.indexPagesBatch(newBook.id, newBook.title, analyzed.sampledIndexEntries).catch(() => {});
		}
		setBooks((prev) => [newBook, ...prev]);
		enqueueAutoIndexBooks?.([newBook.id]);
		if (!options?.suppressTabSwitch) setActiveTab("library");
		if (!options?.suppressMetadataReview) setMetadataReviewQueue((prev) => [...prev, {
			bookId: newBook.id,
			embeddedMetadata: analyzed.embeddedMetadata,
			autoOpenAfterSave: autoOpen,
			queueTotal: queueMeta?.queueTotal ?? 1,
			queueIndex: queueMeta?.queueIndex ?? 1
		}]);
		return newBook;
	}, [
		booksRef,
		enqueueAutoIndexBooks,
		setActiveTab,
		setBooks,
		setReaderState
	]);
	const handleNativeSafPick = (0, import_react.useCallback)(async (options) => {
		let importedCount = 0;
		try {
			setImportingStatus("Opening Android document picker...");
			const pickedList = await pickPdfsViaNativeSaf();
			const total = pickedList.length;
			for (let i = 0; i < total; i++) {
				const item = pickedList[i];
				setImportingStatus(total > 1 ? `Importing ${i + 1}/${total}: ${item.fileName}...` : `Importing ${item.fileName}...`);
				if (await importNativeSafPickedPdf(item, false, {
					queueIndex: i + 1,
					queueTotal: total
				}, options)) importedCount += 1;
			}
			refreshStorageDiagnostics();
		} catch (err) {
			const msg = err instanceof Error ? err.message : "";
			if (!isUserCancelledSafError(err) && !/cancel/i.test(msg)) setJobAlert({
				id: `saf-import-err-${Date.now()}`,
				title: "Android PDF Import Halted",
				severity: "error",
				summary: "Could not open one or more selected PDF files via Android Storage Access Framework.",
				details: [msg || "Permission denied or unreadable PDF"]
			});
		} finally {
			setImportingStatus(null);
		}
		return importedCount;
	}, [
		importNativeSafPickedPdf,
		refreshStorageDiagnostics,
		setJobAlert
	]);
	(0, import_react.useEffect)(() => {
		if (loading) return;
		const applyLaunchTab = (rawTab) => {
			if (rawTab === "explore" || rawTab === "today") {
				setReaderState(null);
				setActiveTab("today");
			} else if (rawTab === "library" || rawTab === "notebook" || rawTab === "review") {
				setReaderState(null);
				setActiveTab(rawTab);
			}
		};
		const checkIncomingExternalPdf = async () => {
			const pending = await consumePendingExternalPdfFromNative();
			if (!pending) return;
			try {
				setImportingStatus(`Opening ${pending.fileName}...`);
				await importNativeSafPickedPdf(pending, true);
			} catch (err) {
				console.error("Failed to import external PDF intent:", err);
				setImportingStatus(`Could not open ${pending.fileName}.`);
				await new Promise((r) => setTimeout(r, 1800));
			} finally {
				setImportingStatus(null);
			}
		};
		window.__vadeLaunchTab = (tab) => applyLaunchTab(tab);
		window.__vadeIncomingPdf = () => {
			checkIncomingExternalPdf();
		};
		consumePendingLaunchTabFromNative().then(applyLaunchTab);
		checkIncomingExternalPdf();
		return () => {
			delete window.__vadeLaunchTab;
			delete window.__vadeIncomingPdf;
		};
	}, [
		loading,
		importNativeSafPickedPdf,
		setActiveTab,
		setReaderState
	]);
	const handleDeleteBook = (0, import_react.useCallback)((bookId) => {
		setDeletingBookId(bookId);
	}, []);
	const handleConfirmDeleteBook = (0, import_react.useCallback)(async (bookId, options) => {
		const targetBook = booksRef.current.find((b) => b.id === bookId);
		await deleteBookWithOptions(bookId, options);
		if (targetBook?.nativeSafUri?.startsWith("file://")) deleteNativeImportedPdfFile(targetBook.nativeSafUri);
		await intelligenceEngine.removeBook(bookId).catch(() => {});
		sharedPageTextLruCache.deleteBook(bookId);
		setBooks((prev) => prev.filter((b) => b.id !== bookId));
		setAllAnnotations((prev) => prev.filter((a) => a.bookId !== bookId));
		if (options.deleteLinkedCards) setCards((prev) => prev.filter((c) => c.bookId !== bookId));
		setReaderState((prev) => prev?.bookId === bookId ? null : prev);
		setDeletingBookId(null);
		await refreshStorageDiagnostics();
		setLibraryStatusMessage(options.deleteLinkedCards ? "Removed textbook, linked flashcards, and unreferenced diagram images." : "Removed textbook while keeping linked flashcards in Review.");
		window.setTimeout(() => setLibraryStatusMessage(null), 3500);
	}, [
		booksRef,
		refreshStorageDiagnostics,
		setAllAnnotations,
		setBooks,
		setCards,
		setLibraryStatusMessage,
		setReaderState
	]);
	const handleRelinkFileSelected = (0, import_react.useCallback)(async (file) => {
		const bookId = relinkTargetBookIdRef.current;
		relinkTargetBookIdRef.current = null;
		if (!bookId) return;
		const target = booksRef.current.find((b) => b.id === bookId);
		if (!target) return;
		try {
			setImportingStatus(`Relinking ${file.name}…`);
			await savePdfBlob(bookId, file);
			await deletePageTextIndexForBook(bookId);
			await intelligenceEngine.removeBook(bookId).catch(() => {});
			sharedPageTextLruCache.deleteBook(bookId);
			if (target.nativeSafUri?.startsWith("file://")) deleteNativeImportedPdfFile(target.nativeSafUri);
			const updated = {
				...target,
				fileName: file.name,
				fileSizeBytes: file.size,
				nativeSafUri: void 0,
				nativeSafWritable: void 0
			};
			await saveBookMeta(updated);
			setBooks((prev) => prev.map((b) => b.id === bookId ? updated : b));
			setRelinkNonce((n) => n + 1);
			await refreshStorageDiagnostics();
			setLibraryStatusMessage(`Relinked "${updated.title}" to ${file.name}.`);
			window.setTimeout(() => setLibraryStatusMessage(null), 3500);
		} catch (err) {
			setLibraryStatusMessage(err instanceof Error ? `Relink failed: ${err.message}` : "Could not relink PDF file.");
			window.setTimeout(() => setLibraryStatusMessage(null), 3500);
		} finally {
			setImportingStatus(null);
		}
	}, [
		booksRef,
		refreshStorageDiagnostics,
		setBooks,
		setLibraryStatusMessage
	]);
	const handleRelinkBookPdf = (0, import_react.useCallback)(async (bookId) => {
		const target = booksRef.current.find((b) => b.id === bookId);
		if (!target) return;
		if (isNativeAndroid()) {
			try {
				setImportingStatus(`Choose local PDF to relink "${target.title}"…`);
				const picked = await pickPdfViaNativeSaf();
				await deletePageTextIndexForBook(bookId);
				await intelligenceEngine.removeBook(bookId).catch(() => {});
				sharedPageTextLruCache.deleteBook(bookId);
				if (target.nativeSafUri?.startsWith("file://") && target.nativeSafUri !== picked.uri) deleteNativeImportedPdfFile(target.nativeSafUri);
				const updated = {
					...target,
					fileName: picked.fileName,
					fileSizeBytes: picked.fileSizeBytes,
					nativeSafUri: picked.uri,
					nativeSafWritable: picked.writable
				};
				await saveBookMeta(updated);
				setBooks((prev) => prev.map((b) => b.id === bookId ? updated : b));
				setRelinkNonce((n) => n + 1);
				await refreshStorageDiagnostics();
				setLibraryStatusMessage(`Relinked "${updated.title}" to ${picked.fileName}.`);
				window.setTimeout(() => setLibraryStatusMessage(null), 3500);
			} catch (err) {
				if (!isUserCancelledSafError(err)) {
					setLibraryStatusMessage(err instanceof Error ? `Relink failed: ${err.message}` : "Could not relink PDF file.");
					window.setTimeout(() => setLibraryStatusMessage(null), 3500);
				}
			} finally {
				setImportingStatus(null);
			}
			return;
		}
		relinkTargetBookIdRef.current = bookId;
		relinkFileInputRef.current?.click();
	}, [
		booksRef,
		refreshStorageDiagnostics,
		setBooks,
		setLibraryStatusMessage
	]);
	const runBatchRelinkWithCandidates = (0, import_react.useCallback)(async (candidates, options) => {
		const targetBooks = options?.booksOverride ?? booksRef.current;
		const missingSet = options?.missingIdsOverride ?? missingPdfBookIds;
		const missingBooks = targetBooks.filter((b) => missingSet.has(b.id));
		if (missingBooks.length === 0) return {
			matchedCount: 0,
			unmatchedCount: 0,
			matchedBookIds: [],
			message: "All textbooks already have valid local PDF links."
		};
		const plan = matchMissingBooksToDiscoveredPdfs(missingBooks, candidates);
		if (plan.matches.length === 0) {
			const msg = `Scanned ${candidates.length} PDF${candidates.length === 1 ? "" : "s"}, but none matched your ${missingBooks.length} missing textbook${missingBooks.length === 1 ? "" : "s"}.`;
			if (!options?.silentIfEmpty) setJobAlert({
				id: `relink-none-${Date.now()}`,
				title: "No Matching PDFs Found in Folder",
				severity: "warning",
				summary: msg,
				details: missingBooks.slice(0, 8).map((b) => `Expected: ${b.fileName} ("${b.title}")`)
			});
			return {
				matchedCount: 0,
				unmatchedCount: missingBooks.length,
				matchedBookIds: [],
				message: msg
			};
		}
		const updatedById = /* @__PURE__ */ new Map();
		for (const match of plan.matches) {
			const existing = targetBooks.find((b) => b.id === match.bookId);
			if (!existing) continue;
			setImportingStatus(`Auto-relinking "${existing.title}"…`);
			if (match.candidate.file) await savePdfBlob(existing.id, match.candidate.file);
			await deletePageTextIndexForBook(existing.id);
			await intelligenceEngine.removeBook(existing.id).catch(() => {});
			sharedPageTextLruCache.deleteBook(existing.id);
			if (existing.nativeSafUri?.startsWith("file://") && existing.nativeSafUri !== match.candidate.uri) deleteNativeImportedPdfFile(existing.nativeSafUri);
			const updated = {
				...existing,
				fileName: match.candidate.fileName,
				fileSizeBytes: match.candidate.fileSizeBytes,
				nativeSafUri: match.candidate.uri ?? void 0,
				nativeSafWritable: match.candidate.writable ?? void 0
			};
			await saveBookMeta(updated);
			updatedById.set(existing.id, updated);
		}
		if (updatedById.size > 0) {
			setBooks((prev) => prev.map((b) => updatedById.get(b.id) ?? b));
			setRelinkNonce((n) => n + 1);
		}
		setImportingStatus(null);
		await refreshStorageDiagnostics();
		const matchedBookIds = Array.from(updatedById.keys());
		const matchedCount = matchedBookIds.length;
		const unmatchedCount = plan.unmatchedBooks.length;
		const message = unmatchedCount === 0 ? `Automatically relinked all ${matchedCount} textbook${matchedCount === 1 ? "" : "s"} with highlights & progress intact.` : `Auto-relinked ${matchedCount} textbook${matchedCount === 1 ? "" : "s"}. ${unmatchedCount} still need manual relink.`;
		setLibraryStatusMessage(message);
		window.setTimeout(() => setLibraryStatusMessage(null), 4500);
		if (unmatchedCount > 0 && !options?.silentIfEmpty) setJobAlert({
			id: `relink-partial-${Date.now()}`,
			title: "Auto-Relink Finished with Unmatched Books",
			severity: "warning",
			summary: message,
			details: plan.unmatchedBooks.map((b) => `Not found in selected folder: ${b.fileName} ("${b.title}")`)
		});
		return {
			matchedCount,
			unmatchedCount,
			matchedBookIds,
			message
		};
	}, [
		booksRef,
		missingPdfBookIds,
		refreshStorageDiagnostics,
		setBooks,
		setJobAlert,
		setLibraryStatusMessage
	]);
	const handleAutoRelinkMissingPdfs = (0, import_react.useCallback)(async (mode = "saved_or_pick") => {
		try {
			if (isNativeAndroid()) {
				let scanned = null;
				if (mode === "saved_or_pick" && savedTextbookFolder?.treeUri && !savedTextbookFolder.treeUri.startsWith("web-session://")) try {
					setImportingStatus(`Scanning saved folder "${savedTextbookFolder.folderName}"…`);
					scanned = await scanSavedTextbookFolderViaNativeSaf(savedTextbookFolder.treeUri);
				} catch {
					scanned = null;
				}
				if (!scanned) {
					setImportingStatus("Choose your medical textbooks folder…");
					scanned = await pickTextbookFolderAndScanViaNativeSaf();
					const nextFolder = {
						treeUri: scanned.treeUri,
						folderName: scanned.folderName,
						savedAt: Date.now()
					};
					setSavedTextbookFolder(nextFolder);
					saveSavedTextbookFolder(nextFolder);
				}
				const candidates = scanned.files.map((f) => ({
					id: f.uri,
					fileName: f.fileName,
					fileSizeBytes: f.fileSizeBytes,
					uri: f.uri,
					writable: f.writable
				}));
				return await runBatchRelinkWithCandidates(candidates);
			}
			if (typeof window !== "undefined" && typeof window.showDirectoryPicker === "function") {
				let dirHandle = mode === "saved_or_pick" ? webTextbookDirHandleRef.current : null;
				if (!dirHandle) {
					setImportingStatus("Select your PDF textbooks folder…");
					dirHandle = await window.showDirectoryPicker({ mode: "read" });
					webTextbookDirHandleRef.current = dirHandle;
					const nextFolder = {
						treeUri: `web-session://${dirHandle.name}`,
						folderName: dirHandle.name,
						savedAt: Date.now()
					};
					setSavedTextbookFolder(nextFolder);
					saveSavedTextbookFolder(nextFolder);
				}
				setImportingStatus(`Scanning "${dirHandle.name}" for PDFs…`);
				const candidates = await collectPdfsFromBrowserDirectory(dirHandle);
				return await runBatchRelinkWithCandidates(candidates);
			}
			const pickedFiles = await new Promise((resolve) => {
				batchRelinkResolveRef.current = resolve;
				const input = batchRelinkFolderInputRef.current;
				if (!input) {
					batchRelinkResolveRef.current = null;
					resolve([]);
					return;
				}
				const handleCancel = () => {
					window.setTimeout(() => {
						if (batchRelinkResolveRef.current === resolve) {
							batchRelinkResolveRef.current = null;
							resolve([]);
						}
					}, 350);
				};
				window.addEventListener("focus", handleCancel, { once: true });
				input.click();
			});
			if (pickedFiles.length === 0) return {
				matchedCount: 0,
				unmatchedCount: missingPdfBookIds.size,
				message: ""
			};
			const candidates = pickedFiles.filter((f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf")).map((f, idx) => ({
				id: `${f.name}_${f.size}_${idx}`,
				fileName: f.name,
				fileSizeBytes: f.size,
				file: f
			}));
			return await runBatchRelinkWithCandidates(candidates);
		} catch (err) {
			if (isUserCancelledSafError(err)) return {
				matchedCount: 0,
				unmatchedCount: missingPdfBookIds.size,
				message: ""
			};
			const errMsg = err instanceof Error ? err.message : "Folder scan failed.";
			setJobAlert({
				id: `batch-relink-err-${Date.now()}`,
				title: "Auto-Relink Folder Failed",
				severity: "error",
				summary: "Vade could not scan your selected folder to relink missing textbooks.",
				details: [errMsg],
				retryLabel: "Try Again",
				onRetry: () => void handleAutoRelinkMissingPdfs("pick_new")
			});
			return {
				matchedCount: 0,
				unmatchedCount: missingPdfBookIds.size,
				message: errMsg
			};
		} finally {
			setImportingStatus(null);
		}
	}, [
		missingPdfBookIds.size,
		runBatchRelinkWithCandidates,
		savedTextbookFolder,
		setJobAlert
	]);
	const handleGrantAndScanTextbookFolder = (0, import_react.useCallback)(async () => {
		try {
			let folderName = "";
			let candidates = [];
			if (isNativeAndroid()) {
				setImportingStatus("Grant access to your textbooks folder…");
				const scanned = await pickTextbookFolderAndScanViaNativeSaf();
				folderName = scanned.folderName;
				const nextFolder = {
					treeUri: scanned.treeUri,
					folderName: scanned.folderName,
					savedAt: Date.now()
				};
				setSavedTextbookFolder(nextFolder);
				saveSavedTextbookFolder(nextFolder);
				candidates = scanned.files.map((f) => ({
					id: f.uri,
					fileName: f.fileName,
					fileSizeBytes: f.fileSizeBytes,
					uri: f.uri,
					writable: f.writable
				}));
			} else if (typeof window !== "undefined" && typeof window.showDirectoryPicker === "function") {
				setImportingStatus("Select your PDF textbooks folder…");
				const dirHandle = await window.showDirectoryPicker({ mode: "read" });
				webTextbookDirHandleRef.current = dirHandle;
				folderName = dirHandle.name;
				const nextFolder = {
					treeUri: `web-session://${dirHandle.name}`,
					folderName: dirHandle.name,
					savedAt: Date.now()
				};
				setSavedTextbookFolder(nextFolder);
				saveSavedTextbookFolder(nextFolder);
				setImportingStatus(`Scanning "${dirHandle.name}" for PDFs…`);
				candidates = await collectPdfsFromBrowserDirectory(dirHandle);
			} else {
				const pickedFiles = await new Promise((resolve) => {
					batchRelinkResolveRef.current = resolve;
					const input = batchRelinkFolderInputRef.current;
					if (!input) {
						batchRelinkResolveRef.current = null;
						resolve([]);
						return;
					}
					const handleCancel = () => {
						window.setTimeout(() => {
							if (batchRelinkResolveRef.current === resolve) {
								batchRelinkResolveRef.current = null;
								resolve([]);
							}
						}, 350);
					};
					window.addEventListener("focus", handleCancel, { once: true });
					input.click();
				});
				if (pickedFiles.length === 0) return {
					cancelled: true,
					folderName: savedTextbookFolder?.folderName ?? "",
					candidates: [],
					autoRelinkedCount: 0,
					message: ""
				};
				folderName = "Selected PDFs";
				candidates = pickedFiles.filter((f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf")).map((f, idx) => ({
					id: `${f.name}_${f.size}_${idx}`,
					fileName: f.name,
					fileSizeBytes: f.size,
					file: f
				}));
			}
			let autoRelinkedCount = 0;
			if (booksRef.current.length > 0 && missingPdfBookIds.size > 0 && candidates.length > 0) autoRelinkedCount = (await runBatchRelinkWithCandidates(candidates, { silentIfEmpty: true })).matchedCount;
			const msg = autoRelinkedCount > 0 ? `Linked "${folderName}" (${candidates.length} PDF${candidates.length === 1 ? "" : "s"}) and auto-relinked ${autoRelinkedCount} restored textbook${autoRelinkedCount === 1 ? "" : "s"}.` : `Linked "${folderName}" — found ${candidates.length} PDF${candidates.length === 1 ? "" : "s"}.`;
			return {
				folderName,
				candidates,
				autoRelinkedCount,
				message: msg
			};
		} catch (err) {
			if (isUserCancelledSafError(err)) return {
				cancelled: true,
				folderName: savedTextbookFolder?.folderName ?? "",
				candidates: [],
				autoRelinkedCount: 0,
				message: ""
			};
			const errMsg = err instanceof Error ? err.message : "Could not access folder.";
			return {
				folderName: savedTextbookFolder?.folderName ?? "",
				candidates: [],
				autoRelinkedCount: 0,
				message: errMsg
			};
		} finally {
			setImportingStatus(null);
		}
	}, [
		booksRef,
		missingPdfBookIds.size,
		runBatchRelinkWithCandidates,
		savedTextbookFolder
	]);
	const handleImportFolderCandidates = (0, import_react.useCallback)(async (candidates) => {
		if (candidates.length === 0) return { importedCount: 0 };
		const existingKeys = new Set(booksRef.current.map((b) => `${b.fileName.toLowerCase()}::${b.fileSizeBytes}`));
		const existingUris = new Set(booksRef.current.map((b) => b.nativeSafUri).filter((u) => Boolean(u)));
		const toImport = candidates.filter((c) => {
			if (c.uri && existingUris.has(c.uri)) return false;
			if (existingKeys.has(`${c.fileName.toLowerCase()}::${c.fileSizeBytes}`)) return false;
			return true;
		});
		if (toImport.length === 0) return { importedCount: 0 };
		let importedCount = 0;
		const webFiles = toImport.map((c) => c.file).filter((f) => Boolean(f));
		if (webFiles.length > 0) importedCount += await handleImportFiles(webFiles, { suppressMetadataReview: true });
		const safItems = toImport.filter((c) => Boolean(c.uri));
		for (let i = 0; i < safItems.length; i++) {
			const item = safItems[i];
			if (!item.uri) continue;
			setImportingStatus(safItems.length > 1 ? `Importing ${i + 1}/${safItems.length}: ${item.fileName}...` : `Importing ${item.fileName}...`);
			try {
				if (await importNativeSafPickedPdf({
					uri: item.uri,
					fileName: item.fileName,
					fileSizeBytes: item.fileSizeBytes,
					writable: Boolean(item.writable)
				}, false, {
					queueIndex: i + 1,
					queueTotal: safItems.length
				}, {
					suppressMetadataReview: true,
					suppressTabSwitch: true
				})) importedCount += 1;
			} catch (err) {
				console.error("Failed to import SAF folder PDF:", item.fileName, err);
			}
		}
		setImportingStatus(null);
		if (importedCount > 0) refreshStorageDiagnostics();
		return { importedCount };
	}, [
		booksRef,
		handleImportFiles,
		importNativeSafPickedPdf,
		refreshStorageDiagnostics
	]);
	const handlePickAutoBackupFolder = (0, import_react.useCallback)(async () => {
		const curSettings = autoBackupSettingsRef.current;
		if (isNativeAndroid()) try {
			const picked = await pickBackupFolderViaNativeSaf();
			const next = {
				...curSettings,
				enabled: true,
				folderUri: picked.uri,
				folderName: picked.folderName,
				lastAutoBackupError: void 0,
				lastAutoBackupErrorAt: void 0
			};
			autoBackupSettingsRef.current = next;
			setAutoBackupSettings(next);
			saveAutoBackupSettings(next);
			return {
				ok: true,
				message: `Backup folder linked: ${picked.folderName}`
			};
		} catch (err) {
			return {
				ok: false,
				message: err instanceof Error ? err.message : "Folder selection cancelled."
			};
		}
		if (typeof window !== "undefined" && typeof window.showDirectoryPicker === "function") try {
			const dirHandle = await window.showDirectoryPicker({ mode: "readwrite" });
			webBackupDirHandleRef.current = dirHandle;
			const next = {
				...curSettings,
				enabled: true,
				folderName: dirHandle.name,
				lastAutoBackupError: void 0,
				lastAutoBackupErrorAt: void 0
			};
			autoBackupSettingsRef.current = next;
			setAutoBackupSettings(next);
			saveAutoBackupSettings(next);
			return {
				ok: true,
				message: `Local folder linked for this session: ${dirHandle.name}`
			};
		} catch (err) {
			return {
				ok: false,
				message: err instanceof Error ? err.message : "Folder selection cancelled."
			};
		}
		const next = {
			...curSettings,
			enabled: true,
			folderName: "Device Downloads (.json)",
			lastAutoBackupError: void 0,
			lastAutoBackupErrorAt: void 0
		};
		autoBackupSettingsRef.current = next;
		setAutoBackupSettings(next);
		saveAutoBackupSettings(next);
		return {
			ok: true,
			message: "Scheduled backup reminders enabled. On Android APK, pick a SAF folder like Documents/VadeBackups for silent auto-writes."
		};
	}, [autoBackupSettingsRef, setAutoBackupSettings]);
	const handleRunAutoBackupNow = (0, import_react.useCallback)(async () => {
		const now = Date.now();
		const curSettings = autoBackupSettingsRef.current;
		try {
			const imageBlobMap = await getAllCardImageBlobs();
			const hasCardImages = Object.keys(imageBlobMap).length > 0;
			const fileName = buildAutoBackupFileName(now);
			const speechPrefs = loadSpeechPreferences();
			const snapshotCore = {
				books: booksRef.current,
				annotations: allAnnotationsRef.current,
				cards: cardsRef.current,
				logs: logsRef.current,
				speechCustomRules: speechPrefs.customPronunciations
			};
			const streamOptions = {
				nowMs: now,
				...hasCardImages ? { streamCardImages: {
					blobs: imageBlobMap,
					encodeBlob: blobToDataUrl
				} } : {}
			};
			let destinationLabel = fileName;
			if (isNativeAndroid() && curSettings.folderUri) {
				const session = await openNativeChunkedWriteSession();
				let fallbackChunks = null;
				try {
					await streamSerializeVadeBackupToSink(snapshotCore, async (chunk) => {
						await session.write(chunk);
					}, streamOptions);
					try {
						await session.commitToBackupFolder(curSettings.folderUri, fileName, {
							mimeType: "application/json",
							maxRetainedFiles: 10,
							prunePrefix: "vade-autobackup-"
						});
					} catch (commitErr) {
						const commitMsg = commitErr instanceof Error ? commitErr.message : "";
						if (/not implemented|unimplemented/i.test(commitMsg)) {
							await session.abort();
							fallbackChunks = [];
							await streamSerializeVadeBackupToSink(snapshotCore, (chunk) => {
								fallbackChunks.push(chunk);
							}, streamOptions);
							const totalLen = fallbackChunks.reduce((acc, c) => acc + c.byteLength, 0);
							const mergedBytes = new Uint8Array(totalLen);
							let off = 0;
							for (const part of fallbackChunks) {
								mergedBytes.set(part, off);
								off += part.byteLength;
							}
							await writeBackupFileToNativeSafFolder(curSettings.folderUri, fileName, new TextDecoder("utf-8").decode(mergedBytes));
						} else throw commitErr;
					}
				} catch (err) {
					await session.abort();
					throw err;
				}
				destinationLabel = `${curSettings.folderName ?? "SAF Folder"}/${fileName}`;
			} else if (isNativeAndroid()) {
				const session = await openNativeChunkedWriteSession();
				try {
					await streamSerializeVadeBackupToSink(snapshotCore, async (chunk) => {
						await session.write(chunk);
					}, streamOptions);
					destinationLabel = (await session.commitAsDocument(fileName, "application/json")).fileName || fileName;
				} catch (err) {
					await session.abort();
					throw err;
				}
			} else if (webBackupDirHandleRef.current) {
				const writable = await (await webBackupDirHandleRef.current.getFileHandle(fileName, { create: true })).createWritable();
				try {
					await streamSerializeVadeBackupToSink(snapshotCore, async (chunk) => {
						await writable.write(chunk);
					}, streamOptions);
				} finally {
					await writable.close();
				}
				destinationLabel = `${webBackupDirHandleRef.current.name}/${fileName}`;
			} else {
				const parts = [];
				await streamSerializeVadeBackupToSink(snapshotCore, (chunk) => {
					const copy = new Uint8Array(chunk.byteLength);
					copy.set(chunk);
					parts.push(copy.buffer);
				}, streamOptions);
				const blob = new Blob(parts, { type: "application/json;charset=utf-8" });
				const url = URL.createObjectURL(blob);
				const a = document.createElement("a");
				a.href = url;
				a.download = fileName;
				a.rel = "noopener";
				a.style.display = "none";
				document.body.appendChild(a);
				a.click();
				document.body.removeChild(a);
				window.setTimeout(() => URL.revokeObjectURL(url), 15e3);
			}
			const next = {
				...autoBackupSettingsRef.current,
				lastAutoBackupAt: now,
				lastAutoBackupError: void 0,
				lastAutoBackupErrorAt: void 0
			};
			autoBackupSettingsRef.current = next;
			setAutoBackupSettings(next);
			saveAutoBackupSettings(next);
			try {
				localStorage.setItem("vade_last_backup_at", String(now));
			} catch {}
			return {
				ok: true,
				message: `Saved ${destinationLabel}`
			};
		} catch (err) {
			if (isUserCancelledSafError(err)) return {
				ok: false,
				message: "Backup save cancelled.",
				cancelled: true
			};
			const msg = err instanceof Error ? err.message : "Auto-backup failed.";
			const failedState = {
				...autoBackupSettingsRef.current,
				lastAutoBackupError: msg,
				lastAutoBackupErrorAt: now
			};
			autoBackupSettingsRef.current = failedState;
			setAutoBackupSettings(failedState);
			saveAutoBackupSettings(failedState);
			return {
				ok: false,
				message: msg
			};
		}
	}, [
		allAnnotationsRef,
		autoBackupSettingsRef,
		booksRef,
		cardsRef,
		logsRef,
		setAutoBackupSettings
	]);
	const maybeRunSessionCompleteAutoBackup = (0, import_react.useCallback)((now) => {
		const curSettings = autoBackupSettingsRef.current;
		if (isAutoBackupDue(curSettings, now, "session_complete") && (isNativeAndroid() && Boolean(curSettings.folderUri) || Boolean(webBackupDirHandleRef.current))) handleRunAutoBackupNow().then((res) => {
			if (!res.ok && !res.cancelled) {
				setLibraryStatusMessage(`Auto-backup failed: ${res.message}`);
				setJobAlert({
					id: `autobackup_fail_${Date.now()}`,
					title: "Scheduled auto-backup failed",
					severity: "warning",
					summary: res.message,
					details: ["Your study progress is still safely saved in local offline storage, but the scheduled backup folder write did not complete.", "Open Backup & Sync to re-link the backup folder or tap Retry Backup now."],
					retryLabel: "Retry Backup",
					onRetry: () => {
						handleRunAutoBackupNow();
					}
				});
			}
		});
	}, [
		autoBackupSettingsRef,
		handleRunAutoBackupNow,
		setJobAlert,
		setLibraryStatusMessage
	]);
	(0, import_react.useEffect)(() => {
		if (loading || startupAutoBackupAttemptedRef.current) return;
		startupAutoBackupAttemptedRef.current = true;
		const curSettings = autoBackupSettingsRef.current;
		if (isNativeAndroid() && Boolean(curSettings.folderUri) && booksRef.current.length > 0 && isAutoBackupDue(curSettings, Date.now(), "startup")) handleRunAutoBackupNow().then((res) => {
			if (!res.ok && !res.cancelled) setJobAlert({
				id: `autobackup_startup_fail_${Date.now()}`,
				title: "Scheduled auto-backup failed",
				severity: "warning",
				summary: res.message,
				details: ["Your study progress is safely saved locally, but the scheduled backup folder write could not complete.", "Open Backup & Restore to choose your backup folder again or retry."],
				retryLabel: "Retry Backup",
				onRetry: () => {
					handleRunAutoBackupNow();
				}
			});
		});
	}, [
		loading,
		autoBackupSettingsRef,
		booksRef,
		handleRunAutoBackupNow,
		setJobAlert
	]);
	const handleRestoreIndexBackup = (0, import_react.useCallback)(async (payload, mode) => {
		const existingNumsByBook = await getIndexedPageNumbersByBook();
		const plan = matchIndexBackupBooksToLibrary(payload.books, booksRef.current);
		const { entriesToSave, bookIdsToClearFirst, booksUpdated, pagesAdded } = buildRestoredIndexEntries(plan, existingNumsByBook, mode);
		for (const clearBookId of bookIdsToClearFirst) {
			await deletePageTextIndexForBook(clearBookId);
			await intelligenceEngine.removeBook(clearBookId).catch(() => {});
		}
		if (entriesToSave.length > 0) {
			await savePageTextEntriesChunked(entriesToSave, 200);
			sharedPageTextLruCache.clear();
		}
		resetIndexedPagesSnapshot(mode === "overwrite" || pagesAdded > 0);
		await refreshStorageDiagnostics();
		if (pagesAdded > 0 || bookIdsToClearFirst.length > 0) intelligenceEngine.syncBackfill(booksRef.current.map((b) => ({
			id: b.id,
			title: b.title
		}))).catch(() => {});
		return {
			restoredPages: pagesAdded,
			matchedBooks: booksUpdated > 0 ? booksUpdated : plan.matchedBookCount,
			skippedBooks: plan.unmatchedBookCount
		};
	}, [
		booksRef,
		refreshStorageDiagnostics,
		resetIndexedPagesSnapshot
	]);
	const handleRestoreBackup = (0, import_react.useCallback)(async (payload, mode) => {
		const curSpeechPrefs = loadSpeechPreferences();
		const merged = mergeVadeBackup({
			books: booksRef.current,
			annotations: allAnnotationsRef.current,
			cards: cardsRef.current,
			logs: logsRef.current,
			speechCustomRules: curSpeechPrefs.customPronunciations
		}, payload, mode);
		if (merged.speechCustomRules !== void 0 || mode === "replace") saveSpeechPreferences({
			...curSpeechPrefs,
			customPronunciations: merged.speechCustomRules ?? []
		});
		let resolvedBooks = isNativeAndroid() ? merged.books : merged.books.map(({ nativeSafUri: _uri, nativeSafWritable: _w, ...portable }) => portable);
		const cardImageBlobs = {};
		if (merged.cardImages) for (const [id, dataUrl] of Object.entries(merged.cardImages)) try {
			cardImageBlobs[id] = dataUrlToBlob(dataUrl);
		} catch {}
		await restoreWorkspaceSnapshot({
			...merged,
			books: resolvedBooks,
			cardImageBlobs: Object.keys(cardImageBlobs).length > 0 ? cardImageBlobs : void 0,
			replaceCardImages: mode === "replace"
		});
		booksRef.current = resolvedBooks;
		allAnnotationsRef.current = merged.annotations;
		cardsRef.current = merged.cards;
		logsRef.current = merged.logs;
		setBooks(resolvedBooks);
		setAllAnnotations(merged.annotations);
		setCards(merged.cards);
		setLogs(merged.logs);
		if (readerState) {
			if (resolvedBooks.some((b) => b.id === readerState.bookId)) setReaderAnnotations(merged.annotations.filter((a) => a.bookId === readerState.bookId));
			else {
				setReaderState(null);
				setReaderAnnotations([]);
			}
		}
		const accessibleSafUris = /* @__PURE__ */ new Set();
		if (isNativeAndroid()) await Promise.all(resolvedBooks.filter((b) => Boolean(b.nativeSafUri)).map(async (b) => {
			if (!b.nativeSafUri) return;
			if (await checkNativeSafUriAccessible(b.nativeSafUri)) accessibleSafUris.add(b.nativeSafUri);
		}));
		const deadSafBooks = resolvedBooks.filter((b) => Boolean(b.nativeSafUri) && !accessibleSafUris.has(b.nativeSafUri));
		if (deadSafBooks.length > 0) {
			const deadSet = new Set(deadSafBooks.map((b) => b.id));
			resolvedBooks = resolvedBooks.map((b) => {
				if (!deadSet.has(b.id)) return b;
				const { nativeSafUri: _uri, nativeSafWritable: _w, ...cleaned } = b;
				saveBookMeta(cleaned);
				return cleaned;
			});
			booksRef.current = resolvedBooks;
			setBooks(resolvedBooks);
		}
		const diag = await getStorageHealthDiagnostics(accessibleSafUris);
		let missingIds = new Set(diag.missingPdfBookIds);
		let autoRelinkedCount = 0;
		if (missingIds.size > 0 && isNativeAndroid() && savedTextbookFolder?.treeUri) try {
			const candidates = (await scanSavedTextbookFolderViaNativeSaf(savedTextbookFolder.treeUri)).files.map((f) => ({
				id: f.uri,
				fileName: f.fileName,
				fileSizeBytes: f.fileSizeBytes,
				uri: f.uri,
				writable: f.writable
			}));
			const res = await runBatchRelinkWithCandidates(candidates, {
				booksOverride: resolvedBooks,
				missingIdsOverride: missingIds,
				silentIfEmpty: true
			});
			autoRelinkedCount = res.matchedCount;
			const matchedSet = new Set(res.matchedBookIds);
			missingIds = new Set(Array.from(missingIds).filter((id) => !matchedSet.has(id)));
		} catch {}
		if (mode === "replace") {
			await clearAllPageTextIndexes().catch(() => {});
			await intelligenceEngine.clearAll().catch(() => {});
			sharedPageTextLruCache.clear();
			resetIndexedPagesSnapshot(true);
		}
		let restoredIndexPagesCount = 0;
		if (payload.searchIndex && payload.searchIndex.length > 0) try {
			const existingNumsByBook = await getIndexedPageNumbersByBook();
			const restored = buildRestoredIndexEntries(matchIndexBackupBooksToLibrary(payload.searchIndex, booksRef.current), existingNumsByBook, mode === "replace" ? "overwrite" : "merge");
			for (const clearBookId of restored.bookIdsToClearFirst) {
				await deletePageTextIndexForBook(clearBookId);
				await intelligenceEngine.removeBook(clearBookId).catch(() => {});
			}
			if (restored.entriesToSave.length > 0) {
				await savePageTextEntriesChunked(restored.entriesToSave, 200);
				sharedPageTextLruCache.clear();
				resetIndexedPagesSnapshot(true);
				restoredIndexPagesCount = restored.pagesAdded;
			}
		} catch {}
		await refreshStorageDiagnostics();
		if (restoredIndexPagesCount > 0 || mode === "replace") intelligenceEngine.syncBackfill(booksRef.current.map((b) => ({
			id: b.id,
			title: b.title
		}))).catch(() => {});
		return {
			missingPdfCount: missingIds.size,
			autoRelinkedCount,
			restoredIndexPagesCount
		};
	}, [
		allAnnotationsRef,
		booksRef,
		cardsRef,
		logsRef,
		readerState,
		refreshStorageDiagnostics,
		resetIndexedPagesSnapshot,
		runBatchRelinkWithCandidates,
		savedTextbookFolder,
		setAllAnnotations,
		setBooks,
		setCards,
		setLogs,
		setReaderAnnotations,
		setReaderState
	]);
	const activeReviewItem = metadataReviewQueue[0] ?? null;
	const activeMetadataModalMode = activeReviewItem ? "import" : "edit";
	const activeMetadataModalBookId = activeReviewItem?.bookId ?? editingBookInfoId;
	const activeMetadataModalBook = (0, import_react.useMemo)(() => activeMetadataModalBookId ? books.find((b) => b.id === activeMetadataModalBookId) ?? null : null, [books, activeMetadataModalBookId]);
	const handleCloseMetadataModal = (0, import_react.useCallback)(() => {
		if (activeReviewItem) {
			const shouldOpen = activeReviewItem.autoOpenAfterSave;
			const targetBook = booksRef.current.find((b) => b.id === activeReviewItem.bookId);
			setMetadataReviewQueue((prev) => prev.slice(1));
			if (shouldOpen && targetBook) setReaderState({
				bookId: targetBook.id,
				pageNumber: targetBook.coreStartPage
			});
			return;
		}
		setEditingBookInfoId(null);
	}, [
		activeReviewItem,
		booksRef,
		setReaderState
	]);
	const handleSaveBookMetadata = (0, import_react.useCallback)(async (bookId, draft) => {
		const updated = await persistBookMetadataDraft(bookId, draft);
		if (updated) {
			setLibraryStatusMessage(`Saved book info for "${updated.title}".`);
			window.setTimeout(() => setLibraryStatusMessage(null), 3200);
		}
		if (activeReviewItem && activeReviewItem.bookId === bookId) {
			const shouldOpen = activeReviewItem.autoOpenAfterSave;
			setMetadataReviewQueue((prev) => prev.slice(1));
			if (shouldOpen && updated) setReaderState({
				bookId: updated.id,
				pageNumber: updated.coreStartPage
			});
		} else setEditingBookInfoId(null);
	}, [
		activeReviewItem,
		persistBookMetadataDraft,
		setLibraryStatusMessage,
		setReaderState
	]);
	const handleExportFixedMetadataPdf = (0, import_react.useCallback)(async (bookId, draft, onProgress) => {
		const updated = await persistBookMetadataDraft(bookId, draft);
		if (!updated) return {
			ok: false,
			message: "Textbook record not found."
		};
		onProgress("Reading PDF…");
		let rawBytes = null;
		if (updated.nativeSafUri && isNativeAndroid()) rawBytes = await readFullPdfBytesFromNativeSaf(updated.nativeSafUri, updated.fileSizeBytes, (pct) => onProgress(`Reading PDF (${pct}%)…`));
		else {
			const blob = await getPdfBlob(updated.id);
			if (blob) rawBytes = new Uint8Array(await blob.arrayBuffer());
		}
		if (!rawBytes || rawBytes.byteLength === 0) return {
			ok: false,
			message: "Original PDF file is unavailable locally on this device."
		};
		onProgress("Embedding metadata…");
		const { buildFixedMetadataPdfFileName, embedMetadataIntoPdf, triggerWebPdfDownload } = await __vitePreload(async () => {
			const { buildFixedMetadataPdfFileName, embedMetadataIntoPdf, triggerWebPdfDownload } = await import("./pdfAnnotationWriter-PhFkJQGV.js");
			return {
				buildFixedMetadataPdfFileName,
				embedMetadataIntoPdf,
				triggerWebPdfDownload
			};
		}, __vite__mapDeps([11,12,1,13,7]));
		const fixedBytes = await embedMetadataIntoPdf(rawBytes, {
			title: updated.title,
			authors: updated.bookInfo?.authors,
			edition: updated.bookInfo?.edition,
			publisher: updated.bookInfo?.publisher,
			publishYear: updated.bookInfo?.publishYear,
			isbn: updated.bookInfo?.isbn,
			overview: updated.bookInfo?.overview,
			rotationTags: updated.rotationTags
		});
		const outFileName = buildFixedMetadataPdfFileName(updated.title, updated.fileName);
		if (isNativeAndroid()) try {
			return {
				ok: true,
				message: `Saved "${(await savePdfBytesAsNewDocumentViaNativeSaf(outFileName, fixedBytes, (pct) => onProgress(`Saving (${pct}%)…`))).fileName || outFileName}" with corrected embedded PDF metadata.`
			};
		} catch (err) {
			if (isUserCancelledSafError(err)) return {
				ok: false,
				message: "PDF export cancelled."
			};
			return {
				ok: false,
				message: err instanceof Error ? err.message : "Failed to save fixed PDF on device."
			};
		}
		triggerWebPdfDownload(outFileName, fixedBytes);
		return {
			ok: true,
			message: `Downloaded "${outFileName}" with corrected embedded PDF metadata.`
		};
	}, [persistBookMetadataDraft]);
	return {
		importingStatus,
		scanBusyBookId,
		relinkNonce,
		savedTextbookFolder,
		metadataReviewQueue,
		setMetadataReviewQueue,
		editingBookInfoId,
		setEditingBookInfoId,
		deletingBookId,
		setDeletingBookId,
		deletingBookImpact: (0, import_react.useMemo)(() => {
			if (!deletingBookId) return null;
			const book = books.find((b) => b.id === deletingBookId);
			if (!book) return null;
			return computeBookDeleteImpact(book, allAnnotations, cards);
		}, [
			deletingBookId,
			books,
			allAnnotations,
			cards
		]),
		activeReviewItem,
		activeMetadataModalMode,
		activeMetadataModalBook,
		quickFileInputRef,
		relinkFileInputRef,
		batchRelinkFolderInputRef,
		batchRelinkResolveRef,
		handleImportFiles,
		handleNativeSafPick,
		handleDeepScanStructure,
		handleDeleteBook,
		handleConfirmDeleteBook,
		handleRelinkFileSelected,
		handleRelinkBookPdf,
		runBatchRelinkWithCandidates,
		handleAutoRelinkMissingPdfs,
		handleGrantAndScanTextbookFolder,
		handleImportFolderCandidates,
		handlePickAutoBackupFolder,
		handleRunAutoBackupNow,
		maybeRunSessionCompleteAutoBackup,
		handleRestoreBackup,
		handleRestoreIndexBackup,
		handleCloseMetadataModal,
		handleSaveBookMetadata,
		handleExportFixedMetadataPdf
	};
}
// src/lib/clinicalNotebook.ts
var HIGHLIGHT_SEMANTIC_META = {
	amber: {
		color: "amber",
		label: "Core Clinical Concepts",
		shortLabel: "Core Concept",
		obsidianTag: "#core-concept",
		swatchHex: "#EBC454"
	},
	rose: {
		color: "rose",
		label: "Red Flags & Critical Doses",
		shortLabel: "Red Flag / Dose",
		obsidianTag: "#red-flag",
		swatchHex: "#E57A8D"
	},
	sage: {
		color: "sage",
		label: "Physiology & Mechanisms",
		shortLabel: "Physiology",
		obsidianTag: "#physiology",
		swatchHex: "#63B89A"
	},
	slate: {
		color: "slate",
		label: "Guidelines & Thresholds",
		shortLabel: "Guideline",
		obsidianTag: "#guideline",
		swatchHex: "#73A6D9"
	},
	violet: {
		color: "violet",
		label: "Pharmacology & Drugs",
		shortLabel: "Pharmacology",
		obsidianTag: "#pharmacology",
		swatchHex: "#A688E3"
	},
	peach: {
		color: "peach",
		label: "Bedside Pearls & Tips",
		shortLabel: "Bedside Pearl",
		obsidianTag: "#bedside-pearl",
		swatchHex: "#F09D67"
	}
};
function filterAndGroupNotebookEntries(params) {
	const { annotations, books, bookId = "all", color = "all", kind = "all", query = "", groupBy = "book" } = params;
	const bookMap = /* @__PURE__ */ new Map();
	for (const b of books) bookMap.set(b.id, b);
	const normalizedQuery = query.trim().toLowerCase();
	const entries = [];
	for (const ann of annotations) {
		if (ann.kind === "ink") continue;
		if (bookId !== "all" && ann.bookId !== bookId) continue;
		if (color !== "all" && ann.color !== color) continue;
		if (kind !== "all" && ann.kind !== kind) continue;
		const book = bookMap.get(ann.bookId);
		const bookTitle = book?.title ?? "Imported Textbook";
		const topic = book ? findTopicForPage(book.topics, ann.pageNumber) : null;
		const chapterTitle = topic?.title ?? `Page ${ann.pageNumber}`;
		const excerpt = (ann.selectedText ?? "").trim();
		const noteText = (ann.noteText ?? "").trim();
		if (normalizedQuery) {
			if (!`${bookTitle} ${chapterTitle} ${excerpt} ${noteText} ${HIGHLIGHT_SEMANTIC_META[ann.color].label}`.toLowerCase().includes(normalizedQuery)) continue;
		}
		entries.push({
			annotation: ann,
			bookId: ann.bookId,
			bookTitle,
			chapterTitle,
			topicId: topic?.id,
			pageNumber: ann.pageNumber,
			excerpt,
			noteText,
			colorMeta: HIGHLIGHT_SEMANTIC_META[ann.color] ?? HIGHLIGHT_SEMANTIC_META.amber
		});
	}
	entries.sort((a, b) => {
		if (a.bookTitle !== b.bookTitle) return a.bookTitle.localeCompare(b.bookTitle);
		if (a.pageNumber !== b.pageNumber) return a.pageNumber - b.pageNumber;
		return b.annotation.createdAt - a.annotation.createdAt;
	});
	const groupMap = /* @__PURE__ */ new Map();
	for (const entry of entries) {
		let key;
		let title;
		let subtitle;
		if (groupBy === "color") {
			key = `color:${entry.colorMeta.color}`;
			title = entry.colorMeta.label;
			subtitle = entry.colorMeta.obsidianTag;
		} else if (groupBy === "chapter") {
			key = `chapter:${entry.bookId}:${entry.chapterTitle}`;
			title = entry.chapterTitle;
			subtitle = entry.bookTitle;
		} else {
			key = `book:${entry.bookId}`;
			title = entry.bookTitle;
		}
		const existing = groupMap.get(key);
		if (existing) existing.entries.push(entry);
		else groupMap.set(key, {
			id: key,
			title,
			subtitle,
			entries: [entry]
		});
	}
	return {
		entries,
		groups: Array.from(groupMap.values())
	};
}
/**
* Generates clean Obsidian / Logseq compatible Markdown with YAML frontmatter,
* semantic tags, blockquote excerpts, and page citations.
*/
function exportNotebookToMarkdown(groups, options) {
	const exportedDate = new Date(options?.exportedAtMs ?? Date.now()).toISOString().slice(0, 10);
	const totalCount = groups.reduce((sum, g) => sum + g.entries.length, 0);
	const lines = [
		"---",
		"source: Vade Clinical Reader",
		`exported: ${exportedDate}`,
		`highlights: ${totalCount}`,
		"tags:",
		"  - vade",
		"  - clinical-notes",
		"---",
		"",
		"# Vade Clinical Pearls & Highlight Notebook",
		""
	];
	if (options?.filterSummary) lines.push(`> Filter: ${options.filterSummary} · Exported ${exportedDate}`, "");
	if (totalCount === 0) {
		lines.push("_No highlights or notes match the current filter._", "");
		return lines.join("\n");
	}
	for (const group of groups) {
		lines.push(`## ${group.title}`);
		if (group.subtitle) lines.push(`_${group.subtitle}_`);
		lines.push("");
		for (const entry of group.entries) {
			const kindTag = entry.annotation.kind === "underline" ? "Underline" : entry.annotation.kind === "note" ? "Note" : "Highlight";
			const metaLine = `- **${entry.chapterTitle}** · \`p. ${entry.pageNumber}\` · ${kindTag} · ${entry.colorMeta.obsidianTag}`;
			lines.push(metaLine);
			if (entry.excerpt) lines.push(`  > ${entry.excerpt.replace(/\r?\n/g, "\n  > ")}`);
			if (entry.noteText) {
				if (entry.noteText.includes("\n")) {
					const indentedNote = entry.noteText.replace(/\r\n?/g, "\n").split("\n").map((line) => line.trim() ? `    ${line}` : "").join("\n");
					lines.push("  - **Clinical note:**", "", indentedNote);
				} else lines.push(`  - **Clinical note:** ${entry.noteText}`);
			}
			lines.push("");
		}
	}
	return lines.join("\n");
}
// src/lib/crossTextbookLookup.ts
var STOP_WORDS = /* @__PURE__ */ new Set([
	"the",
	"and",
	"for",
	"with",
	"from",
	"that",
	"this",
	"into",
	"over",
	"under",
	"about",
	"after",
	"before",
	"during",
	"between",
	"through",
	"without",
	"within",
	"chapter",
	"section",
	"part",
	"unit",
	"volume",
	"overview",
	"introduction",
	"background",
	"summary",
	"conclusion",
	"key",
	"points",
	"clinical",
	"pearls",
	"pearl",
	"treatment",
	"management",
	"therapy",
	"diagnosis",
	"evaluation",
	"assessment",
	"mechanism",
	"action",
	"pharmacology",
	"pharmacokinetics",
	"pharmacodynamics",
	"dosing",
	"dosage",
	"administration",
	"indications",
	"contraindications",
	"side",
	"effects",
	"adverse",
	"complications",
	"monitoring",
	"prevention",
	"prognosis",
	"pathophysiology",
	"etiology",
	"epidemiology",
	"presentation",
	"signs",
	"symptoms",
	"differential",
	"preoperative",
	"intraoperative",
	"postoperative",
	"perioperative",
	"considerations",
	"special",
	"general",
	"basic",
	"principles",
	"approach",
	"review",
	"guide",
	"notes",
	"care",
	"patient",
	"patients",
	"adult",
	"adults",
	"common",
	"acute",
	"chronic",
	"severe",
	"initial",
	"first",
	"second",
	"line",
	"use",
	"used",
	"using",
	"may",
	"can",
	"should",
	"must",
	"also",
	"most",
	"more",
	"than",
	"when",
	"which",
	"where",
	"while",
	"their",
	"there",
	"these",
	"those",
	"other",
	"such",
	"high",
	"low",
	"risk",
	"rate",
	"dose",
	"doses",
	"time",
	"level",
	"levels",
	"normal",
	"increased",
	"decreased",
	"associated",
	"include",
	"including",
	"includes",
	"causes",
	"cause",
	"caused",
	"results",
	"result",
	"effect",
	"response",
	"system",
	"systems",
	"anesthesia",
	"anaesthesia",
	"anesthetic",
	"anaesthetic",
	"anesthetics",
	"anaesthetics",
	"medicine",
	"medical",
	"surgery",
	"surgical",
	"procedure",
	"procedures",
	"focused",
	"passage",
	"protocol",
	"protocols",
	"crisis",
	"emergency",
	"emergencies",
	"urgent",
	"immediate",
	"never",
	"wait",
	"avoid",
	"beware",
	"always",
	"warning",
	"caution",
	"strategy",
	"strategies",
	"adjunctive",
	"guideline",
	"guidelines",
	"algorithm",
	"checklist",
	"target",
	"early",
	"late",
	"rapid",
	"slow",
	"bolus",
	"maintenance",
	"rescue",
	"support",
	"sign",
	"earliest",
	"sensitive",
	"specific",
	"table",
	"figure"
]);
var CLINICAL_ACRONYMS = /* @__PURE__ */ new Set([
	"mh",
	"rsi",
	"tof",
	"mac",
	"peep",
	"ards",
	"copd",
	"afib",
	"svt",
	"vfib",
	"pea",
	"acls",
	"pals",
	"cpr",
	"ecmo",
	"icp",
	"cpp",
	"map",
	"cvp",
	"svr",
	"tee",
	"tte",
	"etco2",
	"spo2",
	"pao2",
	"fio2",
	"abg",
	"dic",
	"dvt",
	"pe",
	"aki",
	"ckd",
	"cabg",
	"tavr",
	"last",
	"ponv",
	"pacu",
	"osa",
	"lma",
	"ett",
	"dl",
	"vl",
	"bis",
	"nmb",
	"nmba",
	"tiva",
	"pca",
	"csf",
	"cns",
	"ans",
	"pns",
	"sirs",
	"sofa",
	"teg",
	"rotem",
	"pocus",
	"olv",
	"nora",
	"pcc",
	"ffp",
	"prbc",
	"cryo"
]);
/**
* Curated 100% offline clinical synonym & UK/US pharmacology equivalence groups.
* Ensures a query from a UK textbook (e.g. Peck & Hill: "adrenaline", "lignocaine",
* "suxamethonium", "haemorrhage") immediately finds US textbooks (Miller's / Morgan & Mikhail:
* "epinephrine", "lidocaine", "succinylcholine", "hemorrhage") and vice versa.
*/
var CLINICAL_SYNONYM_GROUPS = [
	["adrenaline", "epinephrine"],
	["noradrenaline", "norepinephrine"],
	["lignocaine", "lidocaine"],
	["suxamethonium", "succinylcholine"],
	["paracetamol", "acetaminophen"],
	["frusemide", "furosemide"],
	["pethidine", "meperidine"],
	["salbutamol", "albuterol"],
	["glycopyrrolate", "glycopyrronium"],
	["isoprenaline", "isoproterenol"],
	["phenobarbitone", "phenobarbital"],
	["thiopentone", "thiopental"],
	["amiodarone", "cordarone"],
	["rocuronium", "esmeron"],
	["sugammadex", "bridion"],
	["mh", "malignant hyperthermia"],
	[
		"last",
		"local anesthetic systemic toxicity",
		"local anaesthetic systemic toxicity"
	],
	[
		"rsi",
		"rapid sequence induction",
		"rapid sequence intubation"
	],
	["ponv", "postoperative nausea and vomiting"],
	[
		"nmba",
		"neuromuscular blocking",
		"neuromuscular blockade"
	],
	["ards", "acute respiratory distress syndrome"],
	["dic", "disseminated intravascular coagulation"],
	["icp", "intracranial pressure"],
	["cpp", "cerebral perfusion pressure"],
	[
		"etco2",
		"end-tidal co2",
		"end tidal co2",
		"capnography"
	],
	[
		"osa",
		"obstructive sleep apnea",
		"obstructive sleep apnoea"
	],
	["dvt", "deep vein thrombosis"],
	["pe", "pulmonary embolism"],
	["aki", "acute kidney injury"],
	["peep", "positive end-expiratory pressure"],
	["mac", "minimum alveolar concentration"],
	[
		"tiva",
		"total intravenous anesthesia",
		"total intravenous anaesthesia"
	],
	[
		"tof",
		"train of four",
		"train-of-four"
	],
	[
		"olv",
		"one-lung ventilation",
		"one lung ventilation"
	],
	[
		"teg",
		"thromboelastography",
		"rotem",
		"rotational thromboelastometry"
	]
];
/**
* Bidirectional UK <-> US medical orthography substitution pairs.
*/
var UK_US_SPELLING_PAIRS = [
	["anaesth", "anesth"],
	["haem", "hem"],
	["oedem", "edem"],
	["paed", "ped"],
	["oesoph", "esoph"],
	["ischaem", "ischem"],
	["apnoe", "apne"],
	["dyspnoe", "dyspne"],
	["diarrhoe", "diarrhe"],
	["leukaem", "leukem"],
	["caesarean", "cesarean"],
	["gynaec", "gynec"],
	["foet", "fet"],
	["sulph", "sulf"],
	["tumour", "tumor"],
	["colour", "color"],
	["neurone", "neuron"]
];
var CLINICAL_TERM_SUFFIX_RX = /(?:caine|curium|curonium|flurane|fentanil|fentanyl|prazolam|zolam|barbital|barbitone|olol|pril|sartan|dipine|statin|mycin|cillin|cef\w+|vaptan|triptan|setron|dronate|parin|xaban|gatran|prazole|tidine|lukast|terol|tropium|stigmine|dex|lone|sone|phen|zine|mine|dine|line|pine|zole|mide|nide|tide|umab|inib|vir|emia|aemia|itis|osis|pathy|spasm|plegia|pnea|pnoea|cardia|tension|thermia|kalemia|kalaemia|natremia|natraemia|calcemia|glycemia|acidosis|alkalosis|toxicity|edema|oedema|embolism|hemorrhage|haemorrhage|thrombosis|ischemia|ischaemia|infarction|arrhythmia|fibrillation|anaphylaxis|aspiration|intubation|ventilation|capnography|analgesia|sedation|blockade|reversal|antagonist|agonist|infusion|gram)$/i;
var CLINICAL_DOSE_OR_ACTION_CUE_RX = /\b(?:\d+(?:\.\d+)?\s*(?:mg|mcg|µg|ug|ml|kg|mmhg|cmh2o|meq|mmol|iu|units?)|bolus|infusion|first[- ]line|contraindicat|mechanism|receptor|antidote|reversal|treatment|indication|half[- ]life|clearance)\b/i;
function cleanSpaces(text) {
	return normalizePdfIndexLigatures(text).replace(/\s+/g, " ").trim();
}
function escapeRegex(str) {
	return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function stripNumberPrefix(title) {
	return title.replace(/^(?:chapter|section|unit|part)\s+[ivxlcdm\d]+[:.\s–-]*/i, "").replace(/^\d+(?:\.\d+)*[:.\s–-]*/, "").replace(/\s*\(Part\s+\d+\)\s*$/i, "").trim();
}
function formatDisplayKeyword(raw) {
	const trimmed = cleanSpaces(raw);
	if (!trimmed) return "";
	if (CLINICAL_ACRONYMS.has(trimmed.toLowerCase())) {
		if (trimmed.toLowerCase() === "etco2") return "EtCO2";
		if (trimmed.toLowerCase() === "spo2") return "SpO2";
		if (trimmed.toLowerCase() === "pao2") return "PaO2";
		if (trimmed.toLowerCase() === "fio2") return "FiO2";
		return trimmed.toUpperCase();
	}
	return trimmed.split(" ").map((w) => {
		if (CLINICAL_ACRONYMS.has(w.toLowerCase())) return w.toUpperCase();
		if (/^[A-Z0-9-]{2,6}$/.test(w)) return w;
		return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
	}).join(" ");
}
function isUsefulToken(token) {
	const lower = token.toLowerCase();
	if (STOP_WORDS.has(lower)) return false;
	if (/^\d+(?:\.\d+)?$/.test(lower)) return false;
	if (CLINICAL_ACRONYMS.has(lower)) return true;
	return lower.length >= 4;
}
/**
* Expands a single clinical term/phrase into exact + UK/US orthography + pharmacology/acronym variants.
*/
function expandClinicalTermVariants(term) {
	const clean = cleanSpaces(term);
	const lower = clean.toLowerCase();
	if (!lower) return {
		primary: "",
		synonyms: []
	};
	const synonymSet = /* @__PURE__ */ new Set();
	for (const group of CLINICAL_SYNONYM_GROUPS) if (group.includes(lower)) {
		for (const alt of group) if (alt !== lower) synonymSet.add(alt);
	}
	if (lower.includes(" ")) for (const group of CLINICAL_SYNONYM_GROUPS) for (const member of group) {
		if (member.includes(" ")) continue;
		const memberRx = new RegExp(`\\b${escapeRegex(member)}\\b`, "i");
		if (memberRx.test(lower)) for (const alt of group) {
			if (alt === member || alt.includes(" ")) continue;
			const replaced = lower.replace(memberRx, alt);
			if (replaced !== lower) synonymSet.add(replaced);
		}
	}
	for (const [uk, us] of UK_US_SPELLING_PAIRS) {
		if (lower.includes(uk)) {
			const variant = lower.replace(new RegExp(escapeRegex(uk), "g"), us);
			if (variant !== lower) synonymSet.add(variant);
		}
		if (lower.includes(us) && !lower.includes(uk)) {
			const variant = lower.replace(new RegExp(escapeRegex(us), "g"), uk);
			if (variant !== lower) synonymSet.add(variant);
		}
	}
	return {
		primary: clean,
		synonyms: Array.from(synonymSet)
	};
}
function extractTitlePhrases(rawTitle) {
	const segments = stripNumberPrefix(rawTitle).replace(/\([^)]*\)/g, " ").replace(/[—–:|;/,]+/g, " | ").split("|").map((s) => cleanSpaces(s)).filter(Boolean);
	const phrases = [];
	for (const seg of segments) {
		const words = seg.split(/\s+/).map((w) => w.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9-]+$/g, "")).filter(Boolean);
		let start = 0;
		let end = words.length - 1;
		while (start <= end && STOP_WORDS.has(words[start].toLowerCase())) start++;
		while (end >= start && STOP_WORDS.has(words[end].toLowerCase())) end--;
		const core = words.slice(start, end + 1);
		if (core.length >= 2 && core.length <= 3) {
			if (core.filter((w) => isUsefulToken(w)).length >= 1) phrases.push(core.join(" "));
		} else if (core.length === 1 && isUsefulToken(core[0])) phrases.push(core[0]);
		else if (core.length > 3) {
			const usefulWords = core.filter((w) => isUsefulToken(w));
			if (usefulWords.length >= 2) phrases.push(`${usefulWords[0]} ${usefulWords[1]}`);
			else if (usefulWords.length === 1) phrases.push(usefulWords[0]);
		}
	}
	return phrases;
}
/**
* Extracts up to `maxKeywords` high-signal clinical lookup keywords/phrases
* strictly on-device from the active Today's Read topic & passage.
*/
function extractClinicalLookupKeywords(input, maxKeywords = 5) {
	const scored = /* @__PURE__ */ new Map();
	const register = (raw, score) => {
		const clean = cleanSpaces(raw.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, ""));
		if (!clean || clean.length < 2 || clean.length > 38) return;
		const key = clean.toLowerCase();
		if (STOP_WORDS.has(key)) return;
		if (/^\d+(?:\.\d+)?(?:\s*(?:mg|mcg|ml|kg|mmhg|%|min|hr|sec|cmh2o|l\/min|meq|iu))?$/i.test(key)) return;
		const existing = scored.get(key);
		if (!existing || score > existing.score) scored.set(key, {
			display: formatDisplayKeyword(clean),
			score
		});
	};
	for (const phrase of extractTitlePhrases(input.topicTitle)) register(phrase, 100);
	if (input.passageHeading && input.passageHeading.toLowerCase() !== input.topicTitle.toLowerCase()) for (const phrase of extractTitlePhrases(input.passageHeading)) register(phrase, 92);
	const titleSources = [
		{
			text: stripNumberPrefix(input.topicTitle),
			weight: 82
		},
		{
			text: stripNumberPrefix(input.passageHeading ?? ""),
			weight: 76
		},
		{
			text: stripNumberPrefix(input.chapterTitle ?? ""),
			weight: 64
		},
		...(input.contextBreadcrumb ?? []).map((b) => ({
			text: stripNumberPrefix(b),
			weight: 58
		}))
	];
	for (const src of titleSources) {
		if (!src.text) continue;
		const words = src.text.split(/[^a-zA-Z0-9-]+/).filter(Boolean);
		for (const w of words) {
			if (!isUsefulToken(w)) continue;
			const bonus = CLINICAL_TERM_SUFFIX_RX.test(w) ? 14 : 0;
			register(w, src.weight + bonus);
		}
	}
	for (const term of input.clinicalTerms ?? []) {
		const clean = cleanSpaces(term);
		if (!clean || /\d/.test(clean)) continue;
		const words = clean.split(/\s+/).filter(Boolean);
		if (words.length === 0) continue;
		if (words.every((w) => STOP_WORDS.has(w.toLowerCase()))) continue;
		if (words.length > 1 && words.some((w) => STOP_WORDS.has(w.toLowerCase()))) continue;
		if (words.length === 1 && !isUsefulToken(words[0])) continue;
		register(clean, 74);
	}
	const prose = `${input.passageExcerpt ?? ""} ${input.localExcerpt ?? ""}`.slice(0, 1800);
	if (prose.trim()) {
		const freq = /* @__PURE__ */ new Map();
		const tokens = prose.split(/[^a-zA-Z0-9-]+/).filter(Boolean);
		for (const tok of tokens) {
			const lower = tok.toLowerCase();
			if (!isUsefulToken(tok)) continue;
			if (CLINICAL_ACRONYMS.has(lower) || CLINICAL_TERM_SUFFIX_RX.test(lower)) freq.set(lower, (freq.get(lower) ?? 0) + 1);
		}
		for (const [term, count] of freq.entries()) register(term, 68 + Math.min(18, count * 6));
	}
	const ranked = Array.from(scored.entries()).sort((a, b) => b[1].score - a[1].score || b[0].length - a[0].length);
	const selected = [];
	for (const [key, item] of ranked) {
		if (selected.length >= maxKeywords) break;
		if (!selected.some((existing) => {
			const exLow = existing.toLowerCase();
			if (exLow === key) return true;
			if (exLow.includes(" ") && exLow.split(" ").includes(key)) return true;
			if (key.length >= 5 && (exLow === `${key}s` || `${exLow}s` === key)) return true;
			return false;
		})) selected.push(item.display);
	}
	return selected;
}
function buildCompiledMatchers(terms) {
	return terms.map((raw) => cleanSpaces(raw)).filter((t) => t.length >= 2).map((label) => {
		const { primary, synonyms } = expandClinicalTermVariants(label);
		const primaryLower = primary.toLowerCase();
		const boundaryEnd = primaryLower.length <= 3 ? "\\b" : "";
		return {
			displayLabel: primary,
			primaryLower,
			isPhrase: primaryLower.includes(" "),
			primaryRx: new RegExp(`\\b${escapeRegex(primaryLower)}${boundaryEnd}`, "gi"),
			synonymMatchers: synonyms.map((syn) => ({
				variant: syn,
				rx: new RegExp(`\\b${escapeRegex(syn)}${syn.length <= 3 ? "\\b" : ""}`, "gi")
			}))
		};
	});
}
function evaluateTextMatches(haystack, matchers) {
	if (!haystack) return {
		matchedLabels: [],
		matchedPatterns: [],
		totalOccurrences: 0,
		score: 0
	};
	const clean = cleanSpaces(haystack);
	const matchedLabels = [];
	const matchedPatterns = [];
	let matchedViaSynonym;
	let totalOccurrences = 0;
	let score = 0;
	for (const m of matchers) {
		m.primaryRx.lastIndex = 0;
		const directHits = clean.match(m.primaryRx);
		if (directHits && directHits.length > 0) {
			matchedLabels.push(m.displayLabel);
			matchedPatterns.push(m.primaryLower);
			totalOccurrences += directHits.length;
			const freqBoost = Math.min(24, Math.round(Math.log2(directHits.length + 1) * 10));
			score += (m.isPhrase ? 36 : 22) + freqBoost;
			continue;
		}
		for (const syn of m.synonymMatchers) {
			syn.rx.lastIndex = 0;
			const synHits = clean.match(syn.rx);
			if (synHits && synHits.length > 0) {
				matchedLabels.push(m.displayLabel);
				matchedPatterns.push(syn.variant);
				totalOccurrences += synHits.length;
				if (!matchedViaSynonym) matchedViaSynonym = `${m.displayLabel} ↔ ${formatDisplayKeyword(syn.variant)}`;
				const freqBoost = Math.min(20, Math.round(Math.log2(synHits.length + 1) * 9));
				score += (syn.variant.includes(" ") ? 32 : 20) + freqBoost;
				break;
			}
		}
	}
	if (matchedLabels.length >= 2) score += 18 * (matchedLabels.length - 1);
	return {
		matchedLabels,
		matchedPatterns,
		matchedViaSynonym,
		totalOccurrences,
		score
	};
}
/**
* Splits a snippet string into plain + highlighted spans for crisp visual scannability.
*/
function buildHighlightedSnippetSegments(snippet, patterns) {
	if (!snippet) return [];
	const uniq = Array.from(new Set(patterns.map((p) => cleanSpaces(p)).filter((p) => p.length >= 2))).sort((a, b) => b.length - a.length);
	if (uniq.length === 0) return [{
		text: snippet,
		highlighted: false
	}];
	const combinedRx = new RegExp(`(${uniq.map((p) => `\\b${escapeRegex(p)}${p.length <= 3 ? "\\b" : "[a-z]*"}`).join("|")})`, "gi");
	const segments = [];
	let lastIndex = 0;
	let m;
	while ((m = combinedRx.exec(snippet)) !== null) {
		if (m.index > lastIndex) segments.push({
			text: snippet.slice(lastIndex, m.index),
			highlighted: false
		});
		segments.push({
			text: m[0],
			highlighted: true
		});
		lastIndex = m.index + m[0].length;
		if (m.index === combinedRx.lastIndex) combinedRx.lastIndex++;
	}
	if (lastIndex < snippet.length) segments.push({
		text: snippet.slice(lastIndex),
		highlighted: false
	});
	return segments.length > 0 ? segments : [{
		text: snippet,
		highlighted: false
	}];
}
/**
* Selects the highest-signal clinical sentence window from a full page of text
* instead of blindly clipping around the first stray word occurrence.
*/
function buildClinicalMatchSnippet(rawText, patterns, maxLength = 220) {
	const clean = cleanSpaces(rawText);
	if (!clean) return {
		snippet: "",
		segments: []
	};
	const uniq = Array.from(new Set(patterns.map((p) => cleanSpaces(p)).filter((p) => p.length >= 2))).sort((a, b) => b.length - a.length);
	if (uniq.length === 0) {
		const trimmed = clean.length > maxLength ? `${clean.slice(0, maxLength - 1).trimEnd()}…` : clean;
		return {
			snippet: trimmed,
			segments: [{
				text: trimmed,
				highlighted: false
			}]
		};
	}
	const sentences = clean.split(new RegExp("(?<=[.!?])\\s+", "")).filter((s) => s.length >= 12);
	let bestWindow = "";
	let bestScore = -1;
	if (sentences.length > 0) for (let i = 0; i < sentences.length; i++) {
		const candidate = sentences[i].length < maxLength * .65 && i + 1 < sentences.length ? `${sentences[i]} ${sentences[i + 1]}` : sentences[i];
		let sScore = 0;
		for (const p of uniq) {
			const rx = new RegExp(`\\b${escapeRegex(p)}`, "gi");
			const hits = candidate.match(rx);
			if (hits) sScore += hits.length * (p.includes(" ") ? 18 : 12);
		}
		if (sScore > 0) {
			if (CLINICAL_DOSE_OR_ACTION_CUE_RX.test(candidate)) sScore += 6;
			if (candidate.length >= 45 && candidate.length <= maxLength + 40) sScore += 4;
			if (sScore > bestScore) {
				bestScore = sScore;
				bestWindow = candidate;
			}
		}
	}
	let excerpt;
	if (bestWindow) {
		if (bestWindow.length <= maxLength) excerpt = bestWindow;
		else {
			const matchRx = new RegExp(`\\b(?:${uniq.map((p) => escapeRegex(p)).join("|")})`, "i");
			const matchIdx = bestWindow.search(matchRx);
			if (matchIdx >= 0 && matchIdx > maxLength - 36) {
				const start = Math.max(0, matchIdx - Math.floor(maxLength * .35));
				const end = Math.min(bestWindow.length, start + maxLength);
				const prefix = start > 0 ? "…" : "";
				const suffix = end < bestWindow.length ? "…" : "";
				excerpt = `${prefix}${bestWindow.slice(start, end).trim()}${suffix}`;
			} else excerpt = `${bestWindow.slice(0, maxLength - 1).trimEnd()}…`;
		}
	} else {
		const firstRx = new RegExp(`\\b${escapeRegex(uniq[0])}`, "i");
		const idx = clean.search(firstRx);
		if (idx < 0) excerpt = clean.length > maxLength ? `${clean.slice(0, maxLength - 1).trimEnd()}…` : clean;
		else {
			const half = Math.floor((maxLength - uniq[0].length) / 2);
			const start = Math.max(0, idx - half);
			const end = Math.min(clean.length, start + maxLength);
			const prefix = start > 0 ? "…" : "";
			const suffix = end < clean.length ? "…" : "";
			excerpt = `${prefix}${clean.slice(start, end).trim()}${suffix}`;
		}
	}
	return {
		snippet: excerpt,
		segments: buildHighlightedSnippetSegments(excerpt, uniq)
	};
}
/**
* Splits a user-typed custom clinical query into phrase + meaningful tokens
* so typing e.g. "malignant hyperthermia dantrolene" matches both the full phrase and key terms.
*/
function parseCustomQueryTerms(customQuery) {
	const clean = cleanSpaces(customQuery);
	if (clean.length < 2) return [];
	const words = clean.split(" ").filter(Boolean);
	if (words.length === 1) return [clean];
	const terms = [clean];
	for (const w of words) {
		const trimmed = w.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9-]+$/g, "");
		if (trimmed.length >= 2 && (isUsefulToken(trimmed) || trimmed.length >= 4)) {
			if (!terms.some((t) => t.toLowerCase() === trimmed.toLowerCase())) terms.push(trimmed);
		}
	}
	return terms.slice(0, 5);
}
/**
* 100% Offline Clinical-Grade Cross-Textbook Lookup Engine (v3.0).
*
* Searches across other imported textbooks (topics & offline indexed pages),
* pinned clinical protocols/dosing bookmarks, user highlights/notes, and FSRS flashcards:
*  - Expands queries with UK/US medical orthography and anesthesia drug/acronym synonyms
*  - Ranks pages by match density, multi-term co-occurrence, and clinical action cues
*  - Automatically demotes bibliography/reference and back-of-book subject-index pages
*  - Builds highlighted multi-sentence clinical snippets
*  - Groups results cleanly by Textbook for side-by-side clinical comparison
*/
function buildCrossTextbookLookup(params) {
	const { activeBookId, activeTopicId = "", keywords, selectedKeyword, customQuery, scope = "all", books, annotations, cards, indexedPagesByBook, limit = 24 } = params;
	const trimmedCustom = cleanSpaces(customQuery ?? "");
	const activeQueryTerms = trimmedCustom.length >= 2 ? parseCustomQueryTerms(trimmedCustom) : selectedKeyword && cleanSpaces(selectedKeyword).length >= 2 ? [cleanSpaces(selectedKeyword)] : keywords.filter((k) => cleanSpaces(k).length >= 2);
	const emptyCounts = {
		topic: 0,
		page_text: 0,
		annotation: 0,
		bookmark: 0,
		card: 0
	};
	if (activeQueryTerms.length === 0) return {
		keywords,
		activeQueryTerms: [],
		expandedVariants: [],
		hits: [],
		bookGroups: [],
		otherBookHitCount: 0,
		otherBookVolumeCount: 0,
		countsByKind: emptyCounts
	};
	const compiledMatchers = buildCompiledMatchers(activeQueryTerms);
	const expandedVariants = Array.from(new Set(compiledMatchers.flatMap((m) => m.synonymMatchers.map((s) => formatDisplayKeyword(s.variant))))).slice(0, 8);
	const bookById = new Map(books.map((b) => [b.id, b]));
	const rawHits = [];
	const matchedTopicRangesByBook = /* @__PURE__ */ new Map();
	const includeTextbookSources = scope !== "notes_pins";
	const onlyOtherBooks = scope === "other_books";
	if (includeTextbookSources) for (const book of books) {
		const isOtherBook = book.id !== activeBookId;
		if (onlyOtherBooks && !isOtherBook) continue;
		for (const topic of book.topics) {
			if (topic.excluded) continue;
			if (book.id === activeBookId && activeTopicId && topic.id === activeTopicId) continue;
			const titleField = `${topic.title} ${topic.chapterTitle ?? ""} ${topic.subject ?? ""} ${(topic.subSections ?? []).map((s) => s.title).join(" ")} ${(topic.contextBreadcrumb ?? []).join(" ")}`;
			const proseField = `${topic.summary ?? ""} ${(topic.keyConcepts ?? []).join(" ")} ${topic.localExcerpt ?? ""} ${(topic.passages ?? []).map((p) => `${p.heading} ${p.excerpt}`).join(" ")}`;
			const titleEval = evaluateTextMatches(titleField, compiledMatchers);
			const proseEval = evaluateTextMatches(proseField, compiledMatchers);
			const combinedLabels = Array.from(/* @__PURE__ */ new Set([...titleEval.matchedLabels, ...proseEval.matchedLabels]));
			if (combinedLabels.length === 0) continue;
			const patterns = Array.from(/* @__PURE__ */ new Set([...titleEval.matchedPatterns, ...proseEval.matchedPatterns]));
			const baseScore = titleEval.score * 1.55 + proseEval.score * .85 + (isOtherBook ? 36 : 0);
			const { snippet, segments } = buildClinicalMatchSnippet(proseEval.matchedLabels.length > 0 && (topic.summary || topic.passages?.[0]?.excerpt || topic.localExcerpt) ? topic.summary || topic.passages?.[0]?.excerpt || topic.localExcerpt || "" : topic.summary ? topic.summary : topic.chapterTitle && topic.chapterTitle.toLowerCase() !== topic.title.toLowerCase() ? `${topic.chapterTitle} · pp. ${topic.startPage}–${topic.endPage}` : `Section · pp. ${topic.startPage}–${topic.endPage}`, patterns, 210);
			rawHits.push({
				id: `xref-topic-${book.id}-${topic.id}`,
				kind: "topic",
				bookId: book.id,
				bookTitle: book.title,
				isOtherBook,
				pageNumber: topic.startPage,
				topicId: topic.id,
				title: topic.title,
				snippet,
				snippetSegments: segments,
				matchedTerms: combinedLabels,
				matchedViaSynonym: titleEval.matchedViaSynonym ?? proseEval.matchedViaSynonym,
				matchCount: titleEval.totalOccurrences + proseEval.totalOccurrences,
				score: Math.round(baseScore),
				categoryLabel: isOtherBook ? "Chapter / Section" : "Related Chapter"
			});
			const ranges = matchedTopicRangesByBook.get(book.id) ?? [];
			ranges.push({
				start: topic.startPage,
				end: topic.endPage
			});
			matchedTopicRangesByBook.set(book.id, ranges);
		}
	}
	for (const book of books) {
		const isOtherBook = book.id !== activeBookId;
		if (onlyOtherBooks && !isOtherBook) continue;
		const bookmarks = book.bookmarks ?? [];
		for (const bm of bookmarks) {
			const catMeta = BOOKMARK_CATEGORY_META[bm.category] ?? BOOKMARK_CATEGORY_META.general;
			const evalRes = evaluateTextMatches(`${bm.label} ${catMeta.label}`, compiledMatchers);
			if (evalRes.matchedLabels.length === 0) continue;
			const { snippet, segments } = buildClinicalMatchSnippet(`${catMeta.label} pinned on p. ${bm.pageNumber} — ${bm.label}`, evalRes.matchedPatterns, 180);
			rawHits.push({
				id: `xref-bm-${book.id}-${bm.id}`,
				kind: "bookmark",
				bookId: book.id,
				bookTitle: book.title,
				isOtherBook,
				pageNumber: bm.pageNumber,
				title: bm.label,
				snippet,
				snippetSegments: segments,
				matchedTerms: evalRes.matchedLabels,
				matchedViaSynonym: evalRes.matchedViaSynonym,
				matchCount: evalRes.totalOccurrences,
				score: evalRes.score + 26 + (isOtherBook ? 18 : 0),
				categoryLabel: catMeta.shortLabel
			});
		}
	}
	for (const ann of annotations) {
		const isOtherBook = ann.bookId !== activeBookId;
		if (onlyOtherBooks && !isOtherBook) continue;
		const content = cleanSpaces(`${ann.selectedText ?? ""} ${ann.noteText ?? ""}`);
		if (!content) continue;
		const evalRes = evaluateTextMatches(content, compiledMatchers);
		if (evalRes.matchedLabels.length === 0) continue;
		const book = bookById.get(ann.bookId);
		const colorMeta = HIGHLIGHT_SEMANTIC_META[ann.color] ?? HIGHLIGHT_SEMANTIC_META.amber;
		const { snippet, segments } = buildClinicalMatchSnippet(content, evalRes.matchedPatterns, 210);
		rawHits.push({
			id: `xref-ann-${ann.id}`,
			kind: "annotation",
			bookId: ann.bookId,
			bookTitle: book?.title ?? "Textbook",
			isOtherBook,
			pageNumber: ann.pageNumber,
			title: ann.noteText?.trim() ? ann.noteText.trim().slice(0, 84) : `${colorMeta.shortLabel} Highlight`,
			snippet,
			snippetSegments: segments,
			matchedTerms: evalRes.matchedLabels,
			matchedViaSynonym: evalRes.matchedViaSynonym,
			matchCount: evalRes.totalOccurrences,
			score: evalRes.score + 20 + (isOtherBook ? 16 : 0),
			categoryLabel: colorMeta.shortLabel
		});
	}
	for (const card of cards) {
		const isOtherBook = card.bookId !== activeBookId && card.bookId !== "manual";
		if (onlyOtherBooks && !isOtherBook) continue;
		const evalRes = evaluateTextMatches(`${card.front} ${card.back} ${card.topicTitle}`, compiledMatchers);
		if (evalRes.matchedLabels.length === 0) continue;
		const { snippet, segments } = buildClinicalMatchSnippet(card.back, evalRes.matchedPatterns, 200);
		rawHits.push({
			id: `xref-card-${card.id}`,
			kind: "card",
			bookId: card.bookId,
			bookTitle: card.bookTitle,
			isOtherBook,
			pageNumber: card.pageNumber,
			topicId: card.topicId,
			title: card.front,
			snippet,
			snippetSegments: segments,
			matchedTerms: evalRes.matchedLabels,
			matchedViaSynonym: evalRes.matchedViaSynonym,
			matchCount: evalRes.totalOccurrences,
			score: evalRes.score + 18 + (isOtherBook ? 14 : 0),
			categoryLabel: "Flashcard"
		});
	}
	if (includeTextbookSources && indexedPagesByBook) {
		const activeBook = bookById.get(activeBookId);
		const activeTopic = activeTopicId ? activeBook?.topics.find((t) => t.id === activeTopicId) : void 0;
		for (const [bookId, entries] of Object.entries(indexedPagesByBook)) {
			const book = bookById.get(bookId);
			if (!book || entries.length === 0) continue;
			const isOtherBook = bookId !== activeBookId;
			if (onlyOtherBooks && !isOtherBook) continue;
			const coveredRanges = matchedTopicRangesByBook.get(bookId) ?? [];
			const pageCandidates = [];
			for (const entry of entries) {
				if (!entry.text || entry.text.length < 24) continue;
				if (!isOtherBook && activeTopic && entry.pageNumber >= activeTopic.startPage && entry.pageNumber <= activeTopic.endPage) continue;
				if (coveredRanges.some((r) => entry.pageNumber >= r.start && entry.pageNumber <= r.start + 1)) continue;
				const evalRes = evaluateTextMatches(entry.text, compiledMatchers);
				if (evalRes.matchedLabels.length === 0) continue;
				const isRef = Boolean(entry.isReferencePage) || detectReferenceOrIndexPage(entry.text);
				const clinicalCueBonus = CLINICAL_DOSE_OR_ACTION_CUE_RX.test(entry.text) ? 8 : 0;
				const refPenalty = isRef ? -42 : 0;
				const finalScore = Math.max(4, evalRes.score + clinicalCueBonus + refPenalty + (isOtherBook ? 30 : 4));
				const enclosingTopic = book.topics.find((t) => !t.excluded && entry.pageNumber >= t.startPage && entry.pageNumber <= t.endPage);
				const { snippet, segments } = buildClinicalMatchSnippet(entry.text, evalRes.matchedPatterns, 220);
				pageCandidates.push({
					id: `xref-page-${bookId}-${entry.pageNumber}`,
					kind: "page_text",
					bookId,
					bookTitle: book.title,
					isOtherBook,
					pageNumber: entry.pageNumber,
					topicId: enclosingTopic?.id,
					title: enclosingTopic ? enclosingTopic.title : `${book.title} · p. ${entry.pageNumber}`,
					snippet,
					snippetSegments: segments,
					matchedTerms: evalRes.matchedLabels,
					matchedViaSynonym: evalRes.matchedViaSynonym,
					matchCount: evalRes.totalOccurrences,
					score: Math.round(finalScore),
					categoryLabel: isRef ? "Reference / Index" : enclosingTopic ? "Clinical Passage" : "Indexed Page",
					isReferencePage: isRef
				});
			}
			pageCandidates.sort((a, b) => Number(Boolean(a.isReferencePage)) - Number(Boolean(b.isReferencePage)) || b.score - a.score || a.pageNumber - b.pageNumber);
			rawHits.push(...pageCandidates.slice(0, 4));
		}
	}
	rawHits.sort((a, b) => {
		const aRef = a.isReferencePage ? 1 : 0;
		const bRef = b.isReferencePage ? 1 : 0;
		if (aRef !== bRef) return aRef - bRef;
		if (b.score !== a.score) return b.score - a.score;
		if (a.isOtherBook !== b.isOtherBook) return a.isOtherBook ? -1 : 1;
		return a.pageNumber - b.pageNumber;
	});
	const perBookCount = /* @__PURE__ */ new Map();
	const finalHits = [];
	for (const hit of rawHits) {
		if (finalHits.length >= limit) break;
		const used = perBookCount.get(hit.bookId) ?? 0;
		if (used >= 5) continue;
		perBookCount.set(hit.bookId, used + 1);
		finalHits.push(hit);
	}
	const groupMap = /* @__PURE__ */ new Map();
	for (const hit of finalHits) {
		const arr = groupMap.get(hit.bookId) ?? [];
		arr.push(hit);
		groupMap.set(hit.bookId, arr);
	}
	const bookGroups = Array.from(groupMap.entries()).map(([bookId, hits]) => {
		const sortedBookHits = [...hits].sort((a, b) => b.score - a.score || a.pageNumber - b.pageNumber);
		const topHit = sortedBookHits[0];
		return {
			bookId,
			bookTitle: topHit.bookTitle,
			isOtherBook: topHit.isOtherBook,
			topScore: topHit.score,
			totalHitCount: sortedBookHits.length,
			topHit,
			extraHits: sortedBookHits.slice(1)
		};
	}).sort((a, b) => {
		if (a.isOtherBook !== b.isOtherBook) return a.isOtherBook ? -1 : 1;
		return b.topScore - a.topScore || a.bookTitle.localeCompare(b.bookTitle);
	});
	const countsByKind = {
		topic: 0,
		page_text: 0,
		annotation: 0,
		bookmark: 0,
		card: 0
	};
	let otherBookHitCount = 0;
	const otherBookIds = /* @__PURE__ */ new Set();
	for (const hit of finalHits) {
		countsByKind[hit.kind]++;
		if (hit.isOtherBook) {
			otherBookHitCount++;
			otherBookIds.add(hit.bookId);
		}
	}
	return {
		keywords,
		activeQueryTerms,
		expandedVariants,
		hits: finalHits,
		bookGroups,
		otherBookHitCount,
		otherBookVolumeCount: otherBookIds.size,
		countsByKind
	};
}
// src/components/ExploreView.tsx
var import_jsx_runtime = require_jsx_runtime();
var STATUS_TABS = [
	{
		id: "all",
		label: "All"
	},
	{
		id: "unread",
		label: "Unread"
	},
	{
		id: "completed",
		label: "Done"
	}
];
var SCOPE_OPTIONS = [
	{
		id: "all",
		label: "All Library"
	},
	{
		id: "multi",
		label: "Multiple Books"
	},
	{
		id: "single",
		label: "One Book"
	}
];
var PAGE_STEP = 40;
var RANDOM_PICK_COUNT = 6;
var RelatedBooksPanel = import_react.memo(({ book, topic, allBooks, allAnnotations, allCards, indexedPagesByBook, onOpenBook }) => {
	const lookup = (0, import_react.useMemo)(() => {
		const keywords = extractClinicalLookupKeywords({
			topicTitle: topic.title,
			chapterTitle: topic.chapterTitle,
			contextBreadcrumb: topic.contextBreadcrumb,
			localExcerpt: topic.localExcerpt
		}, 5);
		return buildCrossTextbookLookup({
			activeBookId: book.id,
			activeTopicId: topic.id,
			keywords,
			scope: "other_books",
			books: allBooks,
			annotations: allAnnotations,
			cards: allCards,
			indexedPagesByBook,
			limit: 12
		});
	}, [
		book.id,
		topic,
		allBooks,
		allAnnotations,
		allCards,
		indexedPagesByBook
	]);
	if (lookup.bookGroups.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mt-3 pt-3 border-t border-slate-100 dark:border-[#1E252D] eink:border-black/40 eink-dark:border-white/40 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300",
		children: "No matching chapters found in your other textbooks for this topic yet."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-testid": `explore-related-panel-${topic.id}`,
		className: "mt-3 pt-3 border-t border-slate-100 dark:border-[#1E252D] eink:border-black/40 eink-dark:border-white/40 space-y-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "text-[11px] font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white",
			children: [
				"Connected in ",
				lookup.bookGroups.length,
				" ",
				lookup.bookGroups.length === 1 ? "other textbook" : "other textbooks"
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "divide-y divide-slate-100 dark:divide-[#1E252D] eink:divide-black/30 eink-dark:divide-white/30 rounded-xl border border-slate-200/80 dark:border-[#232B35] eink:border eink:border-black eink-dark:border eink-dark:border-white bg-slate-50/60 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black overflow-hidden",
			children: lookup.bookGroups.slice(0, 5).map((group) => {
				const hit = group.topHit;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => onOpenBook(hit.bookId, hit.pageNumber, hit.topicId),
					className: "w-full px-3 py-2.5 text-left flex items-center justify-between gap-2.5 hover:bg-slate-100/80 dark:hover:bg-[#171F28] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 transition-colors",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-medium text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate",
							children: hit.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
							children: [
								group.bookTitle,
								" · ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono-num",
									children: ["p. ", hit.pageNumber]
								}),
								group.totalHitCount > 1 ? ` · +${group.totalHitCount - 1} more` : ""
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
						className: "w-4 h-4 text-slate-400 dark:text-slate-500 eink:text-black eink-dark:text-white shrink-0",
						"aria-hidden": "true"
					})]
				}, group.bookId);
			})
		})]
	});
});
var ExploreView = ({ books, dueCards, allCards, allAnnotations, indexedPagesByBook, onOpenBook, onOpenReview, onOpenLibrary, onImportPdf, onOpenSetup, onRequestLoadIndexedPages, onToggleTopicComplete, onMarkTopicUnread }) => {
	const [scopeMode, setScopeMode] = (0, import_react.useState)("all");
	const [singleBookId, setSingleBookId] = (0, import_react.useState)(null);
	const [multiBookIds, setMultiBookIds] = (0, import_react.useState)([]);
	const [statusFilter, setStatusFilter] = (0, import_react.useState)("all");
	const [query, setQuery] = (0, import_react.useState)("");
	const deferredQuery = (0, import_react.useDeferredValue)(query);
	const [shuffleSeed, setShuffleSeed] = (0, import_react.useState)(0);
	const [randomSeed, setRandomSeed] = (0, import_react.useState)(1);
	const [excludeRandomKeys, setExcludeRandomKeys] = (0, import_react.useState)(() => /* @__PURE__ */ new Set());
	const [showAllMatching, setShowAllMatching] = (0, import_react.useState)(false);
	const [visibleLimit, setVisibleLimit] = (0, import_react.useState)(PAGE_STEP);
	const [expandedRelatedTopicKey, setExpandedRelatedTopicKey] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		const validIds = new Set(books.map((b) => b.id));
		if (singleBookId && !validIds.has(singleBookId)) setSingleBookId(books[0]?.id ?? null);
		setMultiBookIds((prev) => prev.filter((id) => validIds.has(id)));
	}, [books, singleBookId]);
	const resolvedSingleBookId = singleBookId && books.some((b) => b.id === singleBookId) ? singleBookId : books[0]?.id ?? null;
	const activeBookIds = (0, import_react.useMemo)(() => {
		if (scopeMode === "single") return resolvedSingleBookId ? [resolvedSingleBookId] : [];
		if (scopeMode === "multi") return multiBookIds;
		return null;
	}, [
		scopeMode,
		resolvedSingleBookId,
		multiBookIds
	]);
	const continueReadingTarget = (0, import_react.useMemo)(() => {
		if (books.length === 0) return null;
		const recent = books.slice().sort((a, b) => (b.lastOpenedAt ?? b.addedAt) - (a.lastOpenedAt ?? a.addedAt))[0];
		if (!recent) return null;
		const page = recent.lastViewedPage ?? recent.coreStartPage;
		return {
			book: recent,
			page,
			topic: findTopicForPage(recent.topics, page) ?? recent.topics.find((t) => !t.excluded),
			progress: computeBookProgress(recent)
		};
	}, [books]);
	const randomSelection = (0, import_react.useMemo)(() => pickBalancedRandomTopics(books, {
		scopeMode,
		bookIds: activeBookIds,
		status: statusFilter,
		query: deferredQuery,
		count: RANDOM_PICK_COUNT,
		seed: randomSeed,
		excludeTopicKeys: excludeRandomKeys
	}), [
		books,
		scopeMode,
		activeBookIds,
		statusFilter,
		deferredQuery,
		randomSeed,
		excludeRandomKeys
	]);
	const lastRandomKeysRef = (0, import_react.useRef)([]);
	lastRandomKeysRef.current = randomSelection.picks.map((p) => `${p.book.id}:${p.topic.id}`);
	const feed = (0, import_react.useMemo)(() => buildExploreTopicFeed(books, {
		scopeMode,
		bookIds: activeBookIds,
		status: statusFilter,
		query: deferredQuery,
		shuffleSeed
	}), [
		books,
		scopeMode,
		activeBookIds,
		statusFilter,
		deferredQuery,
		shuffleSeed
	]);
	const hasSearchQuery = deferredQuery.trim().length > 0;
	const isShowingFullFeed = hasSearchQuery || showAllMatching;
	const displayedItems = (0, import_react.useMemo)(() => {
		if (isShowingFullFeed) return feed.items.slice(0, visibleLimit);
		return randomSelection.picks;
	}, [
		isShowingFullFeed,
		feed.items,
		visibleLimit,
		randomSelection.picks
	]);
	const bookTopicCounts = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const b of books) map.set(b.id, b.topics.filter((t) => !t.excluded).length);
		return map;
	}, [books]);
	const handleSelectScopeMode = (nextMode) => {
		setScopeMode(nextMode);
		setExcludeRandomKeys(/* @__PURE__ */ new Set());
		setVisibleLimit(PAGE_STEP);
		if (nextMode === "single" && !singleBookId && books[0]) setSingleBookId(books[0].id);
		if (nextMode === "multi" && multiBookIds.length === 0 && books.length > 0) setMultiBookIds(books.slice(0, Math.min(2, books.length)).map((b) => b.id));
	};
	const handleToggleMultiBook = (bookId) => {
		setMultiBookIds((prev) => prev.includes(bookId) ? prev.filter((id) => id !== bookId) : [...prev, bookId]);
		setExcludeRandomKeys(/* @__PURE__ */ new Set());
		setVisibleLimit(PAGE_STEP);
	};
	const handleRefreshRandomPicks = () => {
		if (isShowingFullFeed) {
			setShuffleSeed((s) => s === 0 ? Math.floor(Date.now() % 1e5) + 1 : s + 1);
			setVisibleLimit(PAGE_STEP);
			return;
		}
		const nextExclude = new Set(excludeRandomKeys);
		for (const k of lastRandomKeysRef.current) nextExclude.add(k);
		if (nextExclude.size >= Math.max(1, randomSelection.totalMatchingPool)) nextExclude.clear();
		setExcludeRandomKeys(nextExclude);
		setRandomSeed((s) => s + 1);
	};
	const handleToggleRelated = (key) => {
		setExpandedRelatedTopicKey((cur) => {
			const next = cur === key ? null : key;
			if (next && onRequestLoadIndexedPages) onRequestLoadIndexedPages();
			return next;
		});
	};
	const selectedSingleBook = books.find((b) => b.id === resolvedSingleBookId) ?? null;
	const scopeSummaryLabel = scopeMode === "single" ? selectedSingleBook ? `Exclusively from ${selectedSingleBook.title}` : "Choose a textbook" : scopeMode === "multi" ? multiBookIds.length === 0 ? "Select one or more textbooks below" : `Balanced across ${randomSelection.contributingBookCount || multiBookIds.length} selected ${(randomSelection.contributingBookCount || multiBookIds.length) === 1 ? "textbook" : "textbooks"}` : `Balanced across ${randomSelection.contributingBookCount || books.length} ${(randomSelection.contributingBookCount || books.length) === 1 ? "textbook" : "textbooks"}`;
	if (books.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto w-full max-w-2xl px-4 sm:px-6 pt-12 pb-[calc(6.5rem+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] text-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200/90 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-8 sm:p-10 space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
					className: "w-10 h-10 mx-auto text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white",
					"aria-hidden": "true"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display text-2xl font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white",
					children: "Explore Your Medical Textbooks by Topic"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200 leading-relaxed max-w-md mx-auto",
					children: "Import your anesthesia and medical PDF textbooks to browse chapters as focused topics, capture highlights into spaced-repetition flashcards, and cross-reference other books in one tap."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pt-2 flex flex-wrap items-center justify-center gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: onImportPdf,
						className: "inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-sm font-semibold transition-colors",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilePlus2, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Import PDF Textbooks" })]
					}), onOpenSetup && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-testid": "explore-empty-setup-btn",
						onClick: onOpenSetup,
						className: "inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black text-sm font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129] transition-colors",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Setup, Folders & Restore" })
					})]
				})
			]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto w-full max-w-6xl px-3.5 sm:px-6 lg:px-8 pt-5 pb-[calc(6.5rem+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] md:pb-12",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "lg:hidden mb-5 grid grid-cols-1 sm:grid-cols-2 gap-3",
			children: [continueReadingTarget && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				"data-testid": "mobile-continue-reading-btn",
				onClick: () => onOpenBook(continueReadingTarget.book.id, continueReadingTarget.page, continueReadingTarget.topic?.id),
				className: "w-full min-h-[56px] p-3.5 rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200/90 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-left flex items-center justify-between gap-3 hover:border-[#1E4D45]/45 dark:hover:border-[#4DA897]/50 transition-colors",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white",
							children: ["Continue Reading · ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-mono-num",
								children: ["p. ", continueReadingTarget.page]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-0.5 text-sm font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white truncate",
							children: continueReadingTarget.topic?.title ?? continueReadingTarget.book.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
							children: continueReadingTarget.book.title
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
					className: "w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0",
					"aria-hidden": "true"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				"data-testid": "mobile-review-due-btn",
				onClick: onOpenReview,
				className: "w-full min-h-[56px] p-3.5 rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200/90 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-left flex items-center justify-between gap-3 hover:border-[#1E4D45]/45 dark:hover:border-[#4DA897]/50 transition-colors",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
							children: "Spaced Recall"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-0.5 text-sm font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white truncate",
							children: dueCards.length > 0 ? `${dueCards.length} flashcard${dueCards.length === 1 ? "" : "s"} due` : "All caught up"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
							children: [allCards.length, " cards in deck"]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, {
					className: "w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0",
					"aria-hidden": "true"
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "lg:grid lg:grid-cols-[minmax(0,1fr)_310px] lg:gap-7 lg:items-start",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "explore-topics-heading",
				"data-testid": "explore-random-picks",
				className: "min-w-0 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200/90 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-4 sm:p-5 space-y-3.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-start justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
										id: "explore-topics-heading",
										className: "font-display vade-fluid-heading font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white",
										children: "Random Topics to Read"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-0.5 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300",
										children: [
											scopeSummaryLabel,
											" ·",
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-mono-num",
												children: [
													feed.items.length,
													" matching ",
													feed.items.length === 1 ? "topic" : "topics"
												]
											})
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 shrink-0",
									children: [isShowingFullFeed && !hasSearchQuery && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"data-testid": "explore-back-to-random-btn",
										onClick: () => {
											setShowAllMatching(false);
											setShuffleSeed(0);
										},
										className: "min-h-[42px] px-3 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129] whitespace-nowrap",
										children: "6 Random Picks"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										"data-testid": "explore-random-refresh-btn",
										disabled: feed.items.length === 0,
										onClick: handleRefreshRandomPicks,
										className: "inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-40",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shuffle, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isShowingFullFeed ? "Shuffle Matches" : "New Random Picks" })]
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								role: "radiogroup",
								"aria-label": "Random topic selection mode",
								"data-testid": "explore-scope-switcher",
								className: "grid grid-cols-3 gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200/80 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white",
								children: SCOPE_OPTIONS.map((opt) => {
									const active = scopeMode === opt.id;
									const disabled = opt.id === "multi" && books.length < 2;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										role: "radio",
										"aria-checked": active,
										disabled,
										"data-testid": `explore-scope-${opt.id}`,
										onClick: () => handleSelectScopeMode(opt.id),
										className: `min-h-[40px] px-2.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap truncate disabled:opacity-40 ${active ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs font-semibold" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-slate-100"}`,
										children: opt.label
									}, opt.id);
								})
							}),
							scopeMode === "single" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col sm:flex-row sm:items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									htmlFor: "explore-single-book-select",
									className: "text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white shrink-0",
									children: "Textbook:"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									id: "explore-single-book-select",
									"data-testid": "explore-single-book-select",
									value: resolvedSingleBookId ?? "",
									onChange: (e) => {
										setSingleBookId(e.target.value || null);
										setExcludeRandomKeys(/* @__PURE__ */ new Set());
										setVisibleLimit(PAGE_STEP);
									},
									className: "flex-1 min-w-0 min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
									children: books.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
										value: b.id,
										children: [
											b.title,
											" (",
											bookTopicCounts.get(b.id) ?? 0,
											" topics)"
										]
									}, b.id))
								})]
							}),
							scopeMode === "multi" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								"data-testid": "explore-multi-book-picker",
								className: "rounded-2xl border border-slate-200/80 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/60 dark:bg-[#0E1217]/80 eink:bg-white eink-dark:bg-black p-3 space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2 px-0.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
										children: [
											"Choose textbooks (",
											multiBookIds.length,
											"/",
											books.length,
											" selected)"
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												setMultiBookIds(books.map((b) => b.id));
												setExcludeRandomKeys(/* @__PURE__ */ new Set());
												setVisibleLimit(PAGE_STEP);
											},
											className: "min-h-[36px] px-2 text-[11px] font-medium text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white hover:underline",
											children: "Select all"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												setMultiBookIds([]);
												setExcludeRandomKeys(/* @__PURE__ */ new Set());
												setVisibleLimit(PAGE_STEP);
											},
											className: "min-h-[36px] px-2 text-[11px] font-medium text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:underline",
											children: "Clear"
										})]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-[190px] overflow-y-auto overscroll-contain",
									children: books.map((b) => {
										const checked = multiBookIds.includes(b.id);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											role: "checkbox",
											"aria-checked": checked,
											"data-testid": `explore-multi-book-${b.id}`,
											onClick: () => handleToggleMultiBook(b.id),
											className: `min-h-[42px] px-2.5 py-1.5 rounded-xl border text-left flex items-center justify-between gap-2 text-xs transition-colors ${checked ? "border-[#1E4D45]/45 dark:border-[#4DA897]/50 eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white bg-[#1E4D45]/[0.08] dark:bg-[#4DA897]/15 eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black font-medium" : "border-slate-200/80 dark:border-[#232B35] eink:border eink:border-black eink-dark:border eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100/70 dark:hover:bg-[#1A2129]"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-2 min-w-0 flex-1",
												children: [checked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
													className: "w-3.5 h-3.5 shrink-0",
													"aria-hidden": "true"
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, {
													className: "w-3.5 h-3.5 shrink-0 opacity-45",
													"aria-hidden": "true"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "truncate",
													children: b.title
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-mono-num text-[11px] opacity-75 shrink-0",
												children: bookTopicCounts.get(b.id) ?? 0
											})]
										}, b.id);
									})
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-1 space-y-2.5 border-t border-slate-100 dark:border-[#1E252D] eink:border-t-[1.5px] eink:border-black eink-dark:border-t-[1.5px] eink-dark:border-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative min-w-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
											className: "pointer-events-none w-4 h-4 text-slate-400 dark:text-slate-500 eink:text-black eink-dark:text-white absolute left-3.5 top-1/2 -translate-y-1/2",
											"aria-hidden": "true"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											"data-testid": "explore-topic-filter-input",
											value: query,
											onChange: (e) => {
												setQuery(e.target.value);
												setExcludeRandomKeys(/* @__PURE__ */ new Set());
												setVisibleLimit(PAGE_STEP);
											},
											placeholder: "Filter topics by title, chapter, or textbook…",
											"aria-label": "Filter topics",
											className: "w-full min-h-[44px] pl-10 pr-11 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/60 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-[#1E4D45]/35 dark:focus:ring-[#4DA897]/40"
										}),
										query && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											"aria-label": "Clear topic filter",
											onClick: () => {
												setQuery("");
												setVisibleLimit(PAGE_STEP);
											},
											className: "absolute right-1 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 eink:text-black eink-dark:text-white",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										role: "tablist",
										"aria-label": "Topic reading status",
										className: "flex items-center gap-1.5 overflow-x-auto pb-0.5",
										children: STATUS_TABS.map((tab) => {
											const active = statusFilter === tab.id;
											const count = feed.countsByStatus[tab.id];
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												role: "tab",
												"aria-selected": active,
												"data-testid": `explore-status-${tab.id}`,
												onClick: () => {
													setStatusFilter(tab.id);
													setExcludeRandomKeys(/* @__PURE__ */ new Set());
													setVisibleLimit(PAGE_STEP);
												},
												className: `min-h-[42px] sm:min-h-[40px] px-3.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${active ? "bg-[#1E4D45] text-white dark:bg-[#4DA897] dark:text-[#0B0E11] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black" : "text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-200/60 dark:hover:bg-[#1A2129]"}`,
												children: [
													tab.label,
													" ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "font-mono-num opacity-80",
														children: [
															"(",
															count,
															")"
														]
													})
												]
											}, tab.id);
										})
									}), !hasSearchQuery && feed.items.length > RANDOM_PICK_COUNT && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"data-testid": "explore-toggle-all-btn",
										onClick: () => {
											setShowAllMatching((v) => !v);
											setVisibleLimit(PAGE_STEP);
										},
										className: "min-h-[40px] px-3 rounded-xl text-xs font-medium text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1A2129] transition-colors whitespace-nowrap",
										children: showAllMatching ? "Show 6 random picks" : `Browse all (${feed.items.length})`
									})]
								})]
							})
						]
					}),
					displayedItems.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200/90 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-8 text-center space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
							children: scopeMode === "multi" && multiBookIds.length === 0 ? "Select one or more textbooks above to view balanced random topics." : "No topics match your current search or filter."
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								setQuery("");
								setStatusFilter("all");
								setScopeMode("all");
								setSingleBookId(null);
								setShowAllMatching(false);
							},
							className: "min-h-[40px] px-4 rounded-xl text-xs font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white hover:underline",
							children: "Clear filters"
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						"data-testid": "explore-topic-feed",
						className: "rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200/90 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white divide-y divide-slate-200/80 dark:divide-[#1E252D] eink:divide-black eink-dark:divide-white overflow-hidden",
						children: displayedItems.map((item) => {
							const { book, topic, derivedStatus, hasReadingActivity, resumePage } = item;
							const itemKey = `${book.id}:${topic.id}`;
							const isRelatedOpen = expandedRelatedTopicKey === itemKey;
							const canUnread = derivedStatus === "completed" || hasReadingActivity;
							const chapterSubtitle = topic.chapterTitle && topic.chapterTitle.trim().toLowerCase() !== topic.title.trim().toLowerCase() ? topic.chapterTitle : null;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
								"data-testid": `explore-topic-row-${topic.id}`,
								className: "p-4 sm:p-5 transition-colors hover:bg-slate-50/60 dark:hover:bg-[#171D24]/70 eink:hover:bg-neutral-50 eink-dark:hover:bg-neutral-950",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start justify-between gap-3 min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => onOpenBook(book.id, resumePage, topic.id),
											className: "min-w-0 flex-1 text-left group",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
															children: book.title
														}),
														topic.subject ? ` · ${topic.subject}` : "",
														" · ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "font-mono-num",
															children: [
																"pp. ",
																topic.startPage,
																"–",
																topic.endPage,
																" · ",
																topic.pageCount,
																"p"
															]
														}),
														topic.subSections && topic.subSections.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-mono-num",
															children: ` · ${topic.subSections.length} subtopics`
														}),
														derivedStatus === "completed" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white font-semibold",
															children: " · Done"
														}) : hasReadingActivity ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-amber-700 dark:text-amber-400 eink:text-black eink-dark:text-white font-medium",
															children: " · In progress"
														}) : null
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
													className: "mt-1 font-display text-base sm:text-[17px] font-medium leading-snug text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white group-hover:text-[#1E4D45] dark:group-hover:text-[#7CD0BF] transition-colors break-words",
													children: topic.title
												}),
												chapterSubtitle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "mt-0.5 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
													children: chapterSubtitle
												}),
												topic.summary && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "mt-1 text-xs text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-300 line-clamp-2 leading-relaxed",
													children: topic.summary
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5 shrink-0",
											children: [
												canUnread && onMarkTopicUnread && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													"data-testid": `explore-unread-btn-${topic.id}`,
													"aria-label": `Mark ${topic.title} unread`,
													onClick: () => onMarkTopicUnread(book.id, topic.id),
													className: "inline-flex items-center gap-1 min-h-[44px] px-2.5 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] transition-colors whitespace-nowrap",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, {
														className: "w-3.5 h-3.5 shrink-0",
														"aria-hidden": "true"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "hidden sm:inline",
														children: "Unread"
													})]
												}),
												!canUnread && onToggleTopicComplete && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													"data-testid": `explore-complete-btn-${topic.id}`,
													"aria-label": `Mark ${topic.title} done`,
													onClick: () => onToggleTopicComplete(book.id, topic.id),
													className: "inline-flex items-center gap-1 min-h-[44px] px-2.5 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] transition-colors whitespace-nowrap",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
														className: "w-3.5 h-3.5 shrink-0",
														"aria-hidden": "true"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "hidden sm:inline",
														children: "Done"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => onOpenBook(book.id, resumePage, topic.id),
													"aria-label": `Open ${topic.title}`,
													className: "min-h-[44px] px-3.5 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold transition-colors whitespace-nowrap",
													children: "Read"
												})
											]
										})]
									}),
									books.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-2.5 flex items-center justify-between gap-2",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											"data-testid": `explore-related-toggle-${topic.id}`,
											"aria-expanded": isRelatedOpen,
											onClick: () => handleToggleRelated(itemKey),
											className: "inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-[36px] px-2.5 -ml-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:text-[#1E4D45] dark:hover:text-[#7CD0BF] hover:bg-slate-100/80 dark:hover:bg-[#1D252F] transition-colors",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Library, {
													className: "w-3.5 h-3.5 shrink-0",
													"aria-hidden": "true"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Related in other books" }),
												isRelatedOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, {
													className: "w-3.5 h-3.5 shrink-0",
													"aria-hidden": "true"
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
													className: "w-3.5 h-3.5 shrink-0",
													"aria-hidden": "true"
												})
											]
										})
									}),
									isRelatedOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RelatedBooksPanel, {
										book,
										topic,
										allBooks: books,
										allAnnotations,
										allCards,
										indexedPagesByBook,
										onOpenBook
									})
								]
							}, itemKey);
						})
					}),
					!isShowingFullFeed && feed.items.length > displayedItems.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "pt-1 flex justify-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": "explore-show-all-btn",
							onClick: () => {
								setShowAllMatching(true);
								setVisibleLimit(PAGE_STEP);
							},
							className: "min-h-[44px] px-5 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129] transition-colors",
							children: [
								"Browse all ",
								feed.items.length,
								" matching topics"
							]
						})
					}),
					isShowingFullFeed && feed.items.length > visibleLimit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "pt-1 flex justify-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": "explore-load-more-btn",
							onClick: () => setVisibleLimit((n) => n + PAGE_STEP),
							className: "min-h-[44px] px-5 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129] transition-colors",
							children: [
								"Show more topics (",
								feed.items.length - visibleLimit,
								" remaining)"
							]
						})
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "hidden lg:block space-y-4 lg:sticky lg:top-[76px]",
				children: [
					continueReadingTarget && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200/90 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-5 space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
								children: "Continue Reading"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-display text-base font-medium leading-snug text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white line-clamp-2",
									children: continueReadingTarget.topic?.title ?? continueReadingTarget.book.title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
									children: [
										continueReadingTarget.book.title,
										" ·",
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-mono-num",
											children: ["p. ", continueReadingTarget.page]
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-1.5 w-full rounded-full bg-slate-100 dark:bg-[#1E252D] eink:bg-white eink:border eink:border-black eink-dark:bg-black eink-dark:border eink-dark:border-white overflow-hidden",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-full rounded-full bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white",
									style: { width: `${continueReadingTarget.progress.overallPercent}%` }
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": "desktop-continue-reading-btn",
								onClick: () => onOpenBook(continueReadingTarget.book.id, continueReadingTarget.page, continueReadingTarget.topic?.id),
								className: "w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold transition-colors",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Resume · p. ", continueReadingTarget.page] })]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200/90 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-5 space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
									children: "Spaced Recall"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono-num text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
									children: [allCards.length, " total"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-display text-2xl font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white font-mono-num",
								children: [
									dueCards.length,
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-sans text-xs font-normal text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
										children: dueCards.length === 1 ? "card due" : "cards due"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": "desktop-review-due-btn",
								onClick: onOpenReview,
								className: "w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129] transition-colors",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, {
									className: "w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: dueCards.length > 0 ? "Review Due Cards" : "Open Recall Deck" })]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200/90 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-4 space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "px-1 flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
								children: "Textbooks"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: onOpenLibrary,
								className: "text-[11px] font-medium text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white hover:underline",
								children: "Manage"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-0.5 max-h-[300px] overflow-y-auto overscroll-contain",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => handleSelectScopeMode("all"),
								className: `w-full min-h-[42px] px-2.5 py-1.5 rounded-xl text-left flex items-center justify-between gap-2 text-xs transition-colors ${scopeMode === "all" ? "bg-[#1E4D45]/10 dark:bg-[#4DA897]/15 eink:bg-black eink-dark:bg-white text-[#1E4D45] dark:text-[#7CD0BF] eink:text-white eink-dark:text-black font-semibold" : "text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100/80 dark:hover:bg-[#1A2129]"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-2 truncate",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookMarked, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate",
										children: "All Textbooks"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-mono-num text-[11px] opacity-80 shrink-0",
									children: books.length
								})]
							}), books.map((b) => {
								const active = scopeMode === "single" && resolvedSingleBookId === b.id || scopeMode === "multi" && multiBookIds.includes(b.id);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										if (scopeMode === "multi") handleToggleMultiBook(b.id);
										else {
											setScopeMode("single");
											setSingleBookId(b.id);
											setExcludeRandomKeys(/* @__PURE__ */ new Set());
											setVisibleLimit(PAGE_STEP);
										}
									},
									className: `w-full min-h-[42px] px-2.5 py-1.5 rounded-xl text-left flex items-center justify-between gap-2 text-xs transition-colors ${active ? "bg-[#1E4D45]/10 dark:bg-[#4DA897]/15 eink:bg-black eink-dark:bg-white text-[#1E4D45] dark:text-[#7CD0BF] eink:text-white eink-dark:text-black font-semibold" : "text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100/80 dark:hover:bg-[#1A2129]"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate",
										children: b.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono-num text-[11px] opacity-75 shrink-0",
										children: bookTopicCounts.get(b.id) ?? 0
									})]
								}, b.id);
							})]
						})]
					})
				]
			})]
		})]
	});
};
// src/components/ScopedErrorBoundary.tsx
var ScopedErrorBoundary = class extends import_react.Component {
	constructor(..._args) {
		super(..._args);
		this.state = {
			hasError: false,
			errorMessage: ""
		};
		this.handleRetry = () => {
			this.setState({
				hasError: false,
				errorMessage: ""
			});
			this.props.onRetry?.();
		};
	}
	static getDerivedStateFromError(error) {
		return {
			hasError: true,
			errorMessage: error instanceof Error ? error.message : String(error ?? "Unexpected error")
		};
	}
	componentDidCatch(error) {
		console.error(`[Vade:${this.props.scopeLabel}] Scoped boundary caught error:`, error);
	}
	componentDidUpdate(prevProps) {
		if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) this.setState({
			hasError: false,
			errorMessage: ""
		});
	}
	render() {
		if (!this.state.hasError) return this.props.children;
		const { scopeLabel, fallbackTitle, fallbackDescription, fullScreen = false, exitLabel = "Back to Library", onExit } = this.props;
		const card = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			role: "alert",
			className: "w-full max-w-md rounded-2xl border border-slate-200 dark:border-[#26303B] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black p-6 space-y-4 shadow-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
						className: "w-5 h-5 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400 eink:text-black eink-dark:text-white",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-lg font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white",
							children: fallbackTitle ?? `${scopeLabel} paused unexpectedly`
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-200 leading-relaxed",
							children: fallbackDescription ?? "Your textbooks, highlights, reading progress, and flashcards remain safely saved offline."
						})]
					})]
				}),
				this.state.errorMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
					className: "rounded-xl border border-slate-200/80 dark:border-[#232B35] eink:border eink:border-black eink-dark:border eink-dark:border-white bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-3 text-[11px] font-mono-num text-rose-700 dark:text-rose-300 eink:text-black eink-dark:text-white whitespace-pre-wrap break-words max-h-28 overflow-y-auto",
					children: this.state.errorMessage
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2.5 pt-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: this.handleRetry,
						className: "flex-1 min-h-[44px] px-4 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, {
							className: "w-3.5 h-3.5 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Try Again" })]
					}), onExit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: onExit,
						className: "flex-1 min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
							className: "w-3.5 h-3.5 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: exitLabel })]
					})]
				})
			]
		});
		if (fullScreen) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "fixed inset-0 z-50 flex items-center justify-center p-5 bg-[#F7F8FA] dark:bg-[#0B0E11] eink:bg-white eink-dark:bg-black",
			children: card
		});
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mx-auto max-w-4xl px-4 py-12 flex items-center justify-center",
			children: card
		});
	}
};
// src/components/ToastRegion.tsx
function getToneClasses(tone) {
	switch (tone) {
		case "success": return "border-[#1E4D45]/35 dark:border-[#4DA897]/45 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white/95 dark:bg-[#14191F]/95 eink:bg-white eink-dark:bg-black text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white";
		case "warning": return "border-amber-400/70 dark:border-amber-600/60 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white/95 dark:bg-[#14191F]/95 eink:bg-white eink-dark:bg-black text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white";
		case "error": return "border-rose-400/75 dark:border-rose-700/80 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white/95 dark:bg-[#14191F]/95 eink:bg-white eink-dark:bg-black text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white";
		default: return "border-slate-200/90 dark:border-[#28323D] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white/95 dark:bg-[#14191F]/95 eink:bg-white eink-dark:bg-black text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white";
	}
}
function renderToneIcon(tone) {
	switch (tone) {
		case "success": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
			className: "w-4 h-4 shrink-0 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white",
			"aria-hidden": "true"
		});
		case "warning": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
			className: "w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400 eink:text-black eink-dark:text-white",
			"aria-hidden": "true"
		});
		case "error": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {
			className: "w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400 eink:text-black eink-dark:text-white",
			"aria-hidden": "true"
		});
		default: return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, {
			className: "w-4 h-4 shrink-0 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white",
			"aria-hidden": "true"
		});
	}
}
var ToastRegion = ({ toasts, onDismiss, hasBottomNav = true, hasAutoIndexBar = false }) => {
	if (toasts.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		"aria-label": "Notifications",
		className: `pointer-events-none fixed inset-x-0 z-50 flex flex-col items-center gap-2 px-3 sm:px-6 ${hasAutoIndexBar ? hasBottomNav ? "bottom-[calc(132px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] md:bottom-[78px]" : "bottom-[calc(72px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] md:bottom-[78px]" : hasBottomNav ? "bottom-[calc(68px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] md:bottom-6" : "bottom-[max(1.25rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px))]"}`,
		children: toasts.map((toast) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			role: toast.tone === "error" ? "alert" : "status",
			"aria-live": toast.tone === "error" ? "assertive" : "polite",
			className: `pointer-events-auto w-full max-w-md rounded-2xl border backdrop-blur-md shadow-lg px-3.5 py-2 flex items-center gap-2.5 vade-popover-in ${getToneClasses(toast.tone)}`,
			children: [
				renderToneIcon(toast.tone),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "flex-1 min-w-0 text-xs font-medium leading-snug break-words",
					children: toast.message
				}),
				toast.actionLabel && toast.onAction && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => {
						toast.onAction?.();
						onDismiss(toast.id);
					},
					className: "min-h-[44px] sm:min-h-[36px] px-2.5 rounded-xl text-xs font-semibold text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white hover:bg-[#1E4D45]/10 dark:hover:bg-[#4DA897]/15 shrink-0 whitespace-nowrap",
					children: toast.actionLabel
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => onDismiss(toast.id),
					"aria-label": "Dismiss notification",
					className: "min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-100 eink:text-black eink-dark:text-white shrink-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
						className: "w-4 h-4",
						"aria-hidden": "true"
					})
				})
			]
		}, toast.id))
	});
};
// src/components/LoadingSkeletons.tsx
var PULSE_CLASS = "motion-safe:animate-pulse eink:animate-none eink-dark:animate-none";
var WorkspaceBootstrapSkeleton = () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	role: "status",
	"aria-label": "Loading workspace",
	className: "mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-2.5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `h-7 w-48 rounded-xl bg-slate-200/80 dark:bg-[#1A2129] eink:bg-neutral-200 eink-dark:bg-neutral-800 ${PULSE_CLASS}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `h-4 w-72 max-w-full rounded-lg bg-slate-200/60 dark:bg-[#161C23] eink:bg-neutral-200 eink-dark:bg-neutral-800 ${PULSE_CLASS}` })]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-2xl border border-slate-200/80 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black p-5 sm:p-6 space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `h-3.5 w-28 rounded bg-slate-200/70 dark:bg-[#1D252F] eink:bg-neutral-200 eink-dark:bg-neutral-800 ${PULSE_CLASS}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `h-6 w-3/4 max-w-md rounded-lg bg-slate-200/90 dark:bg-[#212A35] eink:bg-neutral-300 eink-dark:bg-neutral-700 ${PULSE_CLASS}` })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `h-11 w-28 rounded-xl bg-[#1E4D45]/15 dark:bg-[#4DA897]/20 eink:bg-neutral-200 eink-dark:bg-neutral-800 shrink-0 ${PULSE_CLASS}` })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-px bg-slate-100 dark:bg-[#1E252D] eink:bg-black eink-dark:bg-white" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3",
					children: [
						0,
						1,
						2
					].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-slate-100 dark:border-[#1E252D] eink:border eink:border-black eink-dark:border eink-dark:border-white p-3.5 space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `h-4 w-4/5 rounded bg-slate-200/80 dark:bg-[#1D252F] eink:bg-neutral-200 eink-dark:bg-neutral-800 ${PULSE_CLASS}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `h-3 w-1/2 rounded bg-slate-200/60 dark:bg-[#181F28] eink:bg-neutral-200 eink-dark:bg-neutral-800 ${PULSE_CLASS}` })]
					}, i))
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "sr-only",
			children: "Opening your medical library…"
		})
	]
});
var TabPanelSkeleton = ({ label = "Loading view…" }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	role: "status",
	"aria-label": label,
	className: "mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 space-y-4",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `h-6 w-40 rounded-xl bg-slate-200/80 dark:bg-[#1A2129] eink:bg-neutral-200 eink-dark:bg-neutral-800 ${PULSE_CLASS}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `h-10 w-32 rounded-xl bg-slate-200/70 dark:bg-[#1A2129] eink:bg-neutral-200 eink-dark:bg-neutral-800 ${PULSE_CLASS}` })]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid grid-cols-1 md:grid-cols-2 gap-4",
			children: [
				0,
				1,
				2,
				3
			].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-slate-200/80 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black p-5 space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `h-5 w-3/4 rounded-lg bg-slate-200/80 dark:bg-[#1E2630] eink:bg-neutral-200 eink-dark:bg-neutral-800 ${PULSE_CLASS}` }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `h-3.5 w-1/2 rounded bg-slate-200/60 dark:bg-[#181F28] eink:bg-neutral-200 eink-dark:bg-neutral-800 ${PULSE_CLASS}` }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `h-9 w-full rounded-xl bg-slate-100 dark:bg-[#181F28] eink:bg-neutral-100 eink-dark:bg-neutral-900 ${PULSE_CLASS}` })
				]
			}, i))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "sr-only",
			children: label
		})
	]
});
var ReaderViewportSkeleton = () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	role: "status",
	"aria-label": "Opening PDF reader",
	className: "fixed inset-0 z-40 flex flex-col bg-[#F1F3F6] dark:bg-[#0B0E11] eink:bg-white eink-dark:bg-black",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "pt-safe border-b border-slate-200/80 dark:border-[#1E252D] eink:border-black eink-dark:border-white bg-white/95 dark:bg-[#0E1217]/95 eink:bg-white eink-dark:bg-black",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "px-4 py-3 flex items-center justify-between gap-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `h-9 w-24 rounded-xl bg-slate-200/80 dark:bg-[#1D252F] eink:bg-neutral-200 eink-dark:bg-neutral-800 ${PULSE_CLASS}` }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `h-5 w-48 max-w-[45vw] rounded-lg bg-slate-200/70 dark:bg-[#1D252F] eink:bg-neutral-200 eink-dark:bg-neutral-800 ${PULSE_CLASS}` }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `h-9 w-20 rounded-xl bg-slate-200/80 dark:bg-[#1D252F] eink:bg-neutral-200 eink-dark:bg-neutral-800 ${PULSE_CLASS}` })
			]
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex-1 flex items-center justify-center p-4 sm:p-8",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: `w-full max-w-2xl h-[70dvh] rounded-2xl border border-slate-200 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black shadow-sm flex items-center justify-center ${PULSE_CLASS}`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-xs font-medium text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white",
				children: "Preparing reader workspace…"
			})
		})
	})]
});
var ModalLoadingFallback = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	role: "status",
	"aria-label": "Opening dialog",
	className: "fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "w-full max-w-sm rounded-2xl border border-slate-200 dark:border-[#26303B] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black p-5 flex items-center justify-center gap-3 text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white shadow-xl",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-4 w-4 rounded-full border-2 border-[#1E4D45] dark:border-[#4DA897] eink:border-black eink-dark:border-white border-t-transparent animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Loading panel…" })]
	})
});
// src/App.tsx
var LibraryView = (0, import_react.lazy)(() => __vitePreload(() => import("./LibraryView-CEupZLll.js").then((m) => ({ default: m.LibraryView })), __vite__mapDeps([14,1,15,16,3,17])));
var NotebookView = (0, import_react.lazy)(() => __vitePreload(() => import("./NotebookView-CQyI2Wp2.js").then((m) => ({ default: m.NotebookView })), __vite__mapDeps([18,1,15,16,5,6,19,20,21])));
var ReviewView = (0, import_react.lazy)(() => __vitePreload(() => import("./ReviewView-BOgptX2W.js").then((m) => ({ default: m.ReviewView })), __vite__mapDeps([22,1,15,16,3,9,8,20,21,23,24,25,5,6,26,27,10])));
var PdfReaderView = (0, import_react.lazy)(() => __vitePreload(() => import("./PdfReaderView-C7MCvUMP.js").then((m) => ({ default: m.PdfReaderView })), __vite__mapDeps([28,1,15,16,0,2,3,4,5,6,7,8,9,10,19,13,23,21,20,17,26,27])));
var GlobalSearchModal = (0, import_react.lazy)(() => __vitePreload(() => import("./GlobalSearchModal-Db0jciPx.js").then((m) => ({ default: m.GlobalSearchModal })), __vite__mapDeps([29,1,15,16,9,8,5,6,17])));
var BackupRestoreModal = (0, import_react.lazy)(() => __vitePreload(() => import("./BackupRestoreModal-Dgbk98_g.js").then((m) => ({ default: m.BackupRestoreModal })), __vite__mapDeps([30,1,15,16,3,9,8,26,17,5,6])));
var BookMetadataModal = (0, import_react.lazy)(() => __vitePreload(() => import("./BookMetadataModal-DBe-p1gB.js").then((m) => ({ default: m.BookMetadataModal })), __vite__mapDeps([31,1,15,16,17])));
var DeleteBookModal = (0, import_react.lazy)(() => __vitePreload(() => import("./DeleteBookModal-Bqr0sAmz.js").then((m) => ({ default: m.DeleteBookModal })), __vite__mapDeps([32,1,15,16,17])));
var JobAlertModal = (0, import_react.lazy)(() => __vitePreload(() => import("./JobAlertModal-CUtYXcXy.js").then((m) => ({ default: m.JobAlertModal })), __vite__mapDeps([33,1,15,16,17,19])));
var WorkspacePreferencesDrawer = (0, import_react.lazy)(() => __vitePreload(() => import("./WorkspacePreferencesDrawer-BeoVQKPV.js").then((m) => ({ default: m.WorkspacePreferencesDrawer })), __vite__mapDeps([34,1,15,16,17,26,27,10,6,21])));
var SmartClozeComposerModal = (0, import_react.lazy)(() => __vitePreload(() => import("./SmartClozeComposerModal-Clt0rigJ.js").then((m) => ({ default: m.SmartClozeComposerModal })), __vite__mapDeps([35,1,15,16,24,25,20,21,23,17])));
var FirstRunSetupView = (0, import_react.lazy)(() => __vitePreload(() => import("./FirstRunSetupView-DEK8JJN-.js").then((m) => ({ default: m.FirstRunSetupView })), __vite__mapDeps([36,1,15,16,3,5,6])));
var BookAbbreviationsModal = (0, import_react.lazy)(() => __vitePreload(() => import("./BookAbbreviationsModal-D9z7D8lG.js").then((m) => ({ default: m.BookAbbreviationsModal })), __vite__mapDeps([37,1,15,16,4,0,2,3,5,6,7,8,9,10,17])));
var BookEnrichmentModal = (0, import_react.lazy)(() => __vitePreload(() => import("./BookEnrichmentModal-CUImIj0Z.js").then((m) => ({ default: m.BookEnrichmentModal })), __vite__mapDeps([38,1,15,16,4,19,5,6,17])));
function App() {
	const [activeTab, setActiveTab] = (0, import_react.useState)("today");
	const [showGlobalSearch, setShowGlobalSearch] = (0, import_react.useState)(false);
	const [showPreferencesDrawer, setShowPreferencesDrawer] = (0, import_react.useState)(false);
	const [showBackupModal, setShowBackupModal] = (0, import_react.useState)(false);
	const [backupModalInitialTab, setBackupModalInitialTab] = (0, import_react.useState)("sync");
	const [jobAlert, setJobAlert] = (0, import_react.useState)(null);
	const [libraryStatusMessage, setLibraryStatusMessage] = (0, import_react.useState)(null);
	const libraryStatusRef = (0, import_react.useRef)(null);
	libraryStatusRef.current = libraryStatusMessage;
	const [toasts, setToasts] = (0, import_react.useState)([]);
	const [smartClozeSeed, setSmartClozeSeed] = (0, import_react.useState)(null);
	const [abbreviationsModalBookId, setAbbreviationsModalBookId] = (0, import_react.useState)(null);
	const [enrichmentModalBookId, setEnrichmentModalBookId] = (0, import_react.useState)(null);
	const dismissToast = (0, import_react.useCallback)((id) => {
		setToasts((prev) => dismissToastItem(prev, id));
	}, []);
	const addToast = (0, import_react.useCallback)((options) => {
		setToasts((prev) => enqueueToastItem(prev, options));
	}, []);
	(0, import_react.useEffect)(() => {
		if (toasts.length === 0) return;
		const timers = toasts.map((toast) => {
			const elapsed = Math.max(0, Date.now() - toast.createdAt);
			const delay = Math.max(250, toast.durationMs - elapsed);
			return window.setTimeout(() => {
				setToasts((prev) => dismissToastItem(prev, toast.id));
			}, delay);
		});
		return () => {
			timers.forEach((id) => window.clearTimeout(id));
		};
	}, [toasts]);
	const handleStatusMessageUpdate = (0, import_react.useCallback)((next) => {
		const resolved = typeof next === "function" ? next(libraryStatusRef.current) : next;
		if (!resolved) {
			setLibraryStatusMessage(null);
			return;
		}
		const lower = resolved.toLowerCase();
		if (lower.includes("deep-scanning") && lower.endsWith("…")) {
			setLibraryStatusMessage(resolved);
			return;
		}
		setLibraryStatusMessage(null);
		if (resolved !== libraryStatusRef.current) {
			const tone = lower.includes("failed") || lower.includes("error") ? "error" : lower.includes("could not") || lower.includes("no matching") || lower.includes("cancelled") ? "warning" : lower.includes("relinked") || lower.includes("mapped") || lower.includes("saved") || lower.includes("indexed") ? "success" : "info";
			addToast({
				message: resolved,
				tone
			});
		}
	}, [addToast]);
	const isOnline = useOnlineStatus();
	useVisualViewportSync();
	const workspace = useStudyWorkspace();
	const resolvedSmartClozeSeed = (0, import_react.useMemo)(() => {
		if (!smartClozeSeed) return null;
		if (smartClozeSeed.contextBreadcrumb) return smartClozeSeed;
		const matchedBook = workspace.books.find((b) => b.id === smartClozeSeed.bookId);
		if (!matchedBook) return smartClozeSeed;
		const matchedTopic = matchedBook.topics.find((t) => t.id === smartClozeSeed.topicId) ?? matchedBook.topics.find((t) => smartClozeSeed.pageNumber >= t.startPage && smartClozeSeed.pageNumber <= t.endPage && !t.excluded);
		return {
			...smartClozeSeed,
			contextBreadcrumb: smartClozeSeed.contextBreadcrumb ?? matchedTopic?.contextBreadcrumb
		};
	}, [smartClozeSeed, workspace.books]);
	const abbreviationsModalBook = (0, import_react.useMemo)(() => abbreviationsModalBookId ? workspace.books.find((b) => b.id === abbreviationsModalBookId) ?? null : null, [abbreviationsModalBookId, workspace.books]);
	const enrichmentModalBook = (0, import_react.useMemo)(() => enrichmentModalBookId ? workspace.books.find((b) => b.id === enrichmentModalBookId) ?? null : null, [enrichmentModalBookId, workspace.books]);
	const indexing = useIndexingController({
		loading: workspace.loading,
		books: workspace.books,
		booksRef: workspace.booksRef,
		indexedCountsByBook: workspace.indexedCountsByBook,
		getBookPdfSource: workspace.getBookPdfSource,
		refreshStorageDiagnostics: workspace.refreshStorageDiagnostics,
		setLibraryStatusMessage: handleStatusMessageUpdate,
		setJobAlert
	});
	const relink = useRelinkAndRestore({
		loading: workspace.loading,
		books: workspace.books,
		setBooks: workspace.setBooks,
		booksRef: workspace.booksRef,
		allAnnotations: workspace.allAnnotations,
		setAllAnnotations: workspace.setAllAnnotations,
		allAnnotationsRef: workspace.allAnnotationsRef,
		cards: workspace.cards,
		setCards: workspace.setCards,
		cardsRef: workspace.cardsRef,
		logs: workspace.logs,
		setLogs: workspace.setLogs,
		logsRef: workspace.logsRef,
		readerState: workspace.readerState,
		setReaderState: workspace.setReaderState,
		setReaderAnnotations: workspace.setReaderAnnotations,
		setActiveTab,
		setStorageInfo: workspace.setStorageInfo,
		missingPdfBookIds: workspace.missingPdfBookIds,
		autoBackupSettings: workspace.autoBackupSettings,
		autoBackupSettingsRef: workspace.autoBackupSettingsRef,
		setAutoBackupSettings: workspace.setAutoBackupSettings,
		getBookPdfSource: workspace.getBookPdfSource,
		refreshStorageDiagnostics: workspace.refreshStorageDiagnostics,
		persistBookMetadataDraft: workspace.persistBookMetadataDraft,
		resetIndexedPagesSnapshot: indexing.resetIndexedPagesSnapshot,
		enqueueAutoIndexBooks: indexing.enqueueAutoIndexBooks,
		setLibraryStatusMessage: handleStatusMessageUpdate,
		setJobAlert
	});
	useBackHandler(() => {
		if (activeTab !== "today") {
			setActiveTab("today");
			return true;
		}
		return false;
	}, !workspace.readerState && !workspace.needsFirstRunSetup);
	(0, import_react.useEffect)(() => {
		if (workspace.needsFirstRunSetup) return;
		const handleGlobalShortcut = (e) => {
			if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
				e.preventDefault();
				setShowGlobalSearch((open) => !open);
			}
		};
		window.addEventListener("keydown", handleGlobalShortcut);
		return () => window.removeEventListener("keydown", handleGlobalShortcut);
	}, [workspace.needsFirstRunSetup]);
	const openBackupModal = (0, import_react.useCallback)((tab = "sync") => {
		setBackupModalInitialTab(tab);
		setShowBackupModal(true);
	}, []);
	const handleRestoreBackupWithSpeechSync = (0, import_react.useCallback)(async (file, mode) => {
		const result = await relink.handleRestoreBackup(file, mode);
		workspace.setSpeechPreferences(loadSpeechPreferences());
		return result;
	}, [relink.handleRestoreBackup, workspace.setSpeechPreferences]);
	const handleCompleteTopic = (0, import_react.useCallback)((bookId, topicId, confidence, cardsCaptured) => {
		const completedAt = workspace.completeTopicCore(bookId, topicId, confidence, cardsCaptured);
		relink.maybeRunSessionCompleteAutoBackup(completedAt);
	}, [workspace.completeTopicCore, relink.maybeRunSessionCompleteAutoBackup]);
	const handleToggleTopicComplete = (0, import_react.useCallback)((bookId, topicId) => {
		const result = workspace.toggleTopicCompleteCore(bookId, topicId);
		if (result?.nextStatus === "completed" && result.completedAt) relink.maybeRunSessionCompleteAutoBackup(result.completedAt);
		return result?.nextStatus ?? null;
	}, [workspace.toggleTopicCompleteCore, relink.maybeRunSessionCompleteAutoBackup]);
	const handleTriggerQuickImport = (0, import_react.useCallback)(() => {
		if (isNativeAndroid()) relink.handleNativeSafPick();
		else relink.quickFileInputRef.current?.click();
	}, [relink]);
	const handleOpenReview = (0, import_react.useCallback)(() => setActiveTab("review"), []);
	const handleOpenLibrary = (0, import_react.useCallback)(() => setActiveTab("library"), []);
	const handleOpenToday = (0, import_react.useCallback)(() => setActiveTab("today"), []);
	const handleOpenGlobalSearch = (0, import_react.useCallback)(() => setShowGlobalSearch(true), []);
	const handleCloseGlobalSearch = (0, import_react.useCallback)(() => setShowGlobalSearch(false), []);
	const handleCloseBackupModal = (0, import_react.useCallback)(() => setShowBackupModal(false), []);
	const handleOpenBackupSync = (0, import_react.useCallback)(() => openBackupModal("sync"), [openBackupModal]);
	const handleOpenBackupHealth = (0, import_react.useCallback)(() => openBackupModal("health"), [openBackupModal]);
	const handleClosePreferences = (0, import_react.useCallback)(() => setShowPreferencesDrawer(false), []);
	const handleClearSmartCloze = (0, import_react.useCallback)(() => setSmartClozeSeed(null), []);
	const handleDismissJobAlert = (0, import_react.useCallback)(() => setJobAlert(null), []);
	const handleRequestLoadIndexedPages = (0, import_react.useCallback)(() => void indexing.hydrateIndexedPages(false), [indexing.hydrateIndexedPages]);
	const handleEditBookInfo = (0, import_react.useCallback)((bookId) => relink.setEditingBookInfoId(bookId), [relink.setEditingBookInfoId]);
	const handleOpenBookEnrichment = (0, import_react.useCallback)((bookId) => setEnrichmentModalBookId(bookId), []);
	const handleCloseBookEnrichment = (0, import_react.useCallback)(() => setEnrichmentModalBookId(null), []);
	const handleOpenBookAbbreviations = (0, import_react.useCallback)((bookId) => setAbbreviationsModalBookId(bookId), []);
	const handleCloseBookAbbreviations = (0, import_react.useCallback)(() => setAbbreviationsModalBookId(null), []);
	const handleDeepScanStructure = (0, import_react.useCallback)((bookId) => void relink.handleDeepScanStructure(bookId), [relink.handleDeepScanStructure]);
	const handleRelinkPdf = (0, import_react.useCallback)((bookId) => void relink.handleRelinkBookPdf(bookId), [relink.handleRelinkBookPdf]);
	const handleAutoRelinkMissingPdfs = (0, import_react.useCallback)((mode) => void relink.handleAutoRelinkMissingPdfs(mode), [relink.handleAutoRelinkMissingPdfs]);
	const handleIndexBookOffline = (0, import_react.useCallback)((bookId, opts) => void indexing.handleIndexBookOffline(bookId, opts), [indexing.handleIndexBookOffline]);
	const handleImportFilesCallback = (0, import_react.useCallback)((files) => void relink.handleImportFiles(files), [relink.handleImportFiles]);
	const handleSetupImportFilesCallback = (0, import_react.useCallback)((files) => relink.handleImportFiles(files, { suppressMetadataReview: true }), [relink.handleImportFiles]);
	const handleSetupNativeImportCallback = (0, import_react.useMemo)(() => isNativeAndroid() ? () => relink.handleNativeSafPick({
		suppressMetadataReview: true,
		suppressTabSwitch: true
	}) : void 0, [relink.handleNativeSafPick]);
	const handleCompleteSetup = (0, import_react.useCallback)((destination) => {
		workspace.completeFirstRunSetup();
		if (destination) setActiveTab(destination);
	}, [workspace.completeFirstRunSetup]);
	const handleNativeImportCallback = (0, import_react.useMemo)(() => isNativeAndroid() ? () => void relink.handleNativeSafPick() : void 0, [relink.handleNativeSafPick]);
	const handleOpenSmartClozeFromEntry = (0, import_react.useCallback)((entry) => setSmartClozeSeed({
		sourceText: entry.excerpt || entry.noteText || "",
		noteContext: entry.excerpt && entry.noteText ? entry.noteText : void 0,
		bookId: entry.bookId,
		bookTitle: entry.bookTitle,
		topicId: entry.topicId ?? "notebook",
		topicTitle: entry.chapterTitle ?? "Clinical Pearl",
		pageNumber: entry.pageNumber
	}), []);
	const handleOpenManualSmartCloze = (0, import_react.useCallback)((initialText) => setSmartClozeSeed({
		sourceText: initialText || "Dantrolene is administered at an initial bolus of 2.5 mg/kg IV and inhibits RYR1 calcium release from the sarcoplasmic reticulum.",
		bookId: "manual",
		bookTitle: "Clinical Pearls",
		topicId: "manual",
		topicTitle: "Spaced Recall",
		pageNumber: 1
	}), []);
	const handleJumpToSourceFromReview = (0, import_react.useCallback)((bookId, pageNumber) => workspace.handleOpenBook(bookId, pageNumber), [workspace.handleOpenBook]);
	const handleRetryReaderError = (0, import_react.useCallback)(() => {
		if (workspace.activeReaderBook) sharedPdfDocumentPool.release(workspace.activeReaderBook.id);
	}, [workspace.activeReaderBook]);
	const handleOpenIndexSettingsFromReader = (0, import_react.useCallback)(() => {
		workspace.setReaderState(null);
		workspace.setCrossBookReturnStack([]);
		openBackupModal("health");
	}, [
		workspace.setReaderState,
		workspace.setCrossBookReturnStack,
		openBackupModal
	]);
	const handleJobErrorCallback = (0, import_react.useCallback)((alert) => setJobAlert(alert), []);
	const handleOpenLocationFromSearch = (0, import_react.useCallback)((bookId, pageNumber, topicId) => workspace.handleOpenBook(bookId, pageNumber, topicId), [workspace.handleOpenBook]);
	const handleOpenReviewFromSearch = (0, import_react.useCallback)(() => {
		workspace.setReaderState(null);
		setActiveTab("review");
	}, [workspace.setReaderState]);
	const handleIndexAllBooksCallback = (0, import_react.useCallback)(() => indexing.handleIndexAllBooksOffline(), [indexing.handleIndexAllBooksOffline]);
	const handleIndexSingleBookPromise = (0, import_react.useCallback)((bookId, opts) => indexing.handleIndexBookOffline(bookId, opts), [indexing.handleIndexBookOffline]);
	const handleJumpToLibraryForRelink = (0, import_react.useCallback)(() => {
		workspace.setReaderState(null);
		setActiveTab("library");
	}, [workspace.setReaderState]);
	const handleSaveSmartClozeCard = (0, import_react.useCallback)((payload) => {
		workspace.handleAddCard({
			bookId: payload.bookId,
			bookTitle: payload.bookTitle,
			topicId: payload.topicId,
			topicTitle: payload.topicTitle,
			pageNumber: payload.pageNumber,
			front: payload.front,
			back: payload.back
		});
		addToast({
			tone: "success",
			message: "Flashcard saved to Spaced Recall."
		});
	}, [workspace.handleAddCard, addToast]);
	const handleCloseDeleteBookModal = (0, import_react.useCallback)(() => relink.setDeletingBookId(null), [relink.setDeletingBookId]);
	const handleSkipRemainingMetadata = (0, import_react.useMemo)(() => relink.activeReviewItem ? () => relink.setMetadataReviewQueue([]) : void 0, [relink.activeReviewItem, relink.setMetadataReviewQueue]);
	const crossBookReturnEntry = (0, import_react.useMemo)(() => workspace.crossBookReturnStack.length > 0 ? workspace.crossBookReturnStack[workspace.crossBookReturnStack.length - 1] : null, [workspace.crossBookReturnStack]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-display-theme": workspace.displayTheme,
		className: "min-h-screen flex flex-col touch-manipulation bg-[#F7F8FA] text-[#14191F] dark:bg-[#0B0E11] dark:text-[#E8EDF2] eink:bg-white eink:text-black eink-dark:bg-black eink-dark:text-white",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: "#main-content",
				className: "sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2.5 focus:rounded-xl focus:bg-[#1E4D45] dark:focus:bg-[#4DA897] focus:text-white dark:focus:text-[#0B0E11] focus:text-sm focus:font-semibold focus:shadow-lg",
				children: "Skip to main content"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sr-only",
				role: "status",
				"aria-live": "polite",
				"aria-atomic": "true",
				children: relink.importingStatus || indexing.indexingProgressLabel || libraryStatusMessage || ""
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref: relink.quickFileInputRef,
				type: "file",
				accept: "application/pdf,.pdf",
				multiple: true,
				className: "hidden",
				onChange: (e) => {
					if (e.target.files?.length) {
						setActiveTab("library");
						relink.handleImportFiles(e.target.files);
						e.target.value = "";
					}
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref: relink.relinkFileInputRef,
				type: "file",
				accept: "application/pdf,.pdf",
				className: "hidden",
				"data-testid": "relink-pdf-file-input",
				onChange: (e) => {
					const file = e.target.files?.[0];
					if (file) {
						relink.handleRelinkFileSelected(file);
						e.target.value = "";
					}
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref: relink.batchRelinkFolderInputRef,
				type: "file",
				accept: "application/pdf,.pdf",
				multiple: true,
				className: "hidden",
				"data-testid": "batch-relink-files-input",
				onChange: (e) => {
					const files = e.target.files ? Array.from(e.target.files) : [];
					e.target.value = "";
					const resolver = relink.batchRelinkResolveRef.current;
					relink.batchRelinkResolveRef.current = null;
					if (resolver) resolver(files);
					else if (files.length > 0) {
						const candidates = files.filter((f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf")).map((f, idx) => ({
							id: `${f.name}_${f.size}_${idx}`,
							fileName: f.name,
							fileSizeBytes: f.size,
							file: f
						}));
						relink.runBatchRelinkWithCandidates(candidates);
					}
				}
			}),
			workspace.loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				id: "main-content",
				tabIndex: -1,
				className: "flex-1 pt-safe touch-manipulation focus:outline-hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkspaceBootstrapSkeleton, {})
			}) : workspace.needsFirstRunSetup ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScopedErrorBoundary, {
				scopeLabel: "Workspace Setup",
				fullScreen: true,
				resetKey: "first-run-setup",
				exitLabel: "Enter Workspace",
				onExit: () => handleCompleteSetup("today"),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
					fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkspaceBootstrapSkeleton, {}),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FirstRunSetupView, {
						displayTheme: workspace.displayTheme,
						onChangeDisplayTheme: workspace.handleChangeDisplayTheme,
						books: workspace.books,
						annotations: workspace.allAnnotations,
						cards: workspace.cards,
						missingPdfBookIds: workspace.missingPdfBookIds,
						indexedCountsByBook: workspace.indexedCountsByBook,
						storageInfo: workspace.storageInfo,
						savedTextbookFolderName: relink.savedTextbookFolder?.folderName ?? null,
						autoBackupSettings: workspace.autoBackupSettings,
						importingStatus: relink.importingStatus,
						onGrantPersistentStorage: workspace.grantPersistentStorage,
						onGrantAndScanTextbookFolder: relink.handleGrantAndScanTextbookFolder,
						onImportFolderCandidates: relink.handleImportFolderCandidates,
						onImportIndividualFiles: handleSetupImportFilesCallback,
						onNativeImportIndividual: handleSetupNativeImportCallback,
						onAutoRelinkMissingPdfs: relink.handleAutoRelinkMissingPdfs,
						onRestoreBackup: handleRestoreBackupWithSpeechSync,
						onRestoreIndexBackup: relink.handleRestoreIndexBackup,
						onPickAutoBackupFolder: relink.handlePickAutoBackupFolder,
						onChangeAutoBackupSettings: workspace.handleChangeAutoBackupSettings,
						onCompleteSetup: handleCompleteSetup
					})
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
					className: "sticky top-0 z-30 pt-safe bg-white/95 dark:bg-[#0E1217]/95 eink:bg-white eink-dark:bg-black backdrop-blur-md rounded-b-2xl border-b border-slate-200/80 dark:border-[#1E252D] eink:border-b-[1.5px] eink:border-black eink-dark:border-b-[1.5px] eink-dark:border-white overflow-hidden",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mx-auto min-h-[56px] md:min-h-[60px] py-1.5 max-w-6xl px-3.5 sm:px-6 lg:px-8 flex items-center justify-between gap-2.5 sm:gap-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setActiveTab("today"),
								className: "flex items-center gap-2.5 min-h-[44px] text-left min-w-0 group rounded-xl px-1 -ml-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: getAppIconSrc(workspace.displayTheme),
									alt: "",
									"aria-hidden": "true",
									"data-testid": "app-brand-icon",
									className: "w-8 h-8 md:w-9 md:h-9 rounded-xl shrink-0 object-cover shadow-xs ring-1 ring-black/10 dark:ring-white/15 eink:ring-0 eink:border-[1.5px] eink:border-black eink-dark:ring-0 eink-dark:border-[1.5px] eink-dark:border-white eink-monochrome-media"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-display text-lg md:text-xl font-semibold tracking-tight text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white leading-none",
									children: "Vade"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
								"aria-label": "Primary navigation",
								className: "hidden md:flex items-center gap-2 text-sm font-medium",
								children: [
									{
										id: "today",
										label: "Explore"
									},
									{
										id: "library",
										label: "Library"
									},
									{
										id: "notebook",
										label: "Notebook"
									},
									{
										id: "review",
										label: `Review (${workspace.dueCards.length})`
									}
								].map((item) => {
									const active = activeTab === item.id;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setActiveTab(item.id),
										"aria-current": active ? "page" : void 0,
										className: `min-h-[40px] px-3.5 py-1.5 rounded-xl border transition-colors whitespace-nowrap shrink-0 ${active ? "border-[#1E4D45]/35 dark:border-[#4DA897]/45 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[#1E4D45]/[0.08] dark:bg-[#4DA897]/15 eink:bg-black eink-dark:bg-white text-[#1E4D45] dark:text-white eink:text-white eink-dark:text-black font-semibold" : "border-transparent text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 hover:bg-slate-100/80 dark:hover:bg-[#192029] hover:text-slate-900 dark:hover:text-slate-100"}`,
										children: item.label
									}, item.id);
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 shrink-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setShowGlobalSearch(true),
									"aria-label": "Global search",
									title: "Search textbooks, highlights & flashcards (Ctrl+K)",
									className: "inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] sm:px-3.5 rounded-xl border border-slate-200 dark:border-[#252E38] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1A2129] text-xs font-medium transition-colors shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
										className: "w-4 h-4 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "hidden sm:inline",
										children: "Search"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "preferences-drawer-trigger",
									onClick: () => setShowPreferencesDrawer(true),
									"aria-label": "Display and settings",
									title: "Display themes, ergonomics & backups",
									className: "inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] sm:px-3.5 rounded-xl border border-slate-200 dark:border-[#252E38] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1A2129] text-xs font-medium transition-colors shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, {
										className: "w-4 h-4 shrink-0 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "hidden sm:inline",
										children: "Display"
									})]
								})]
							})
						]
					})
				}),
				!isOnline && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-3 sm:mx-6 mt-2 rounded-2xl border border-slate-700/60 dark:border-[#252E38] bg-slate-800 dark:bg-[#1B232C] eink:bg-white eink:text-black eink:border-[1.5px] eink:border-black eink-dark:bg-black eink-dark:text-white eink-dark:border-[1.5px] eink-dark:border-white text-slate-100 px-4 py-1.5 text-center text-xs flex items-center justify-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WifiOff, {
						className: "w-3.5 h-3.5 text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "break-words",
						children: "Offline Mode — All textbooks, highlights, and flashcards remain available locally."
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
					id: "main-content",
					tabIndex: -1,
					className: "flex-1 touch-manipulation focus:outline-hidden",
					children: workspace.loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkspaceBootstrapSkeleton, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "vade-view-enter",
						children: activeTab === "today" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScopedErrorBoundary, {
							scopeLabel: "Explore",
							resetKey: activeTab,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExploreView, {
								books: workspace.books,
								dueCards: workspace.dueCards,
								allCards: workspace.cards,
								allAnnotations: workspace.allAnnotations,
								indexedPagesByBook: indexing.indexedPagesByBook,
								onOpenBook: workspace.handleOpenBook,
								onOpenReview: handleOpenReview,
								onOpenLibrary: handleOpenLibrary,
								onImportPdf: handleTriggerQuickImport,
								onOpenSetup: workspace.reopenFirstRunSetup,
								onRequestLoadIndexedPages: handleRequestLoadIndexedPages,
								onToggleTopicComplete: handleToggleTopicComplete,
								onMarkTopicUnread: workspace.markTopicUnreadCore
							})
						}) : activeTab === "library" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScopedErrorBoundary, {
							scopeLabel: "Library",
							resetKey: activeTab,
							exitLabel: "Back to Explore",
							onExit: handleOpenToday,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
								fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabPanelSkeleton, { label: "Loading library…" }),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LibraryView, {
									books: workspace.books,
									importingStatus: relink.importingStatus,
									storageInfo: workspace.storageInfo,
									scanBusyBookId: relink.scanBusyBookId,
									libraryStatusMessage,
									missingPdfBookIds: workspace.missingPdfBookIds,
									savedTextbookFolderName: relink.savedTextbookFolder?.folderName ?? null,
									indexedCountsByBook: workspace.indexedCountsByBook,
									indexingBookId: indexing.indexingBookId,
									indexingProgressLabel: indexing.indexingProgressLabel,
									onEditBookInfo: handleEditBookInfo,
									onOpenBookEnrichment: handleOpenBookEnrichment,
									onOpenBookAbbreviations: handleOpenBookAbbreviations,
									onDeepScanStructure: handleDeepScanStructure,
									onRelinkPdf: handleRelinkPdf,
									onAutoRelinkMissingPdfs: handleAutoRelinkMissingPdfs,
									onIndexBookOffline: handleIndexBookOffline,
									onCancelIndexing: indexing.handleCancelIndexing,
									onImportFiles: handleImportFilesCallback,
									onNativeImport: handleNativeImportCallback,
									onOpenBook: workspace.handleOpenBook,
									onUpdateBook: workspace.handleUpdateBook,
									onDeleteBook: relink.handleDeleteBook,
									onOpenBackup: handleOpenBackupSync,
									onOpenSetup: workspace.reopenFirstRunSetup
								})
							})
						}) : activeTab === "notebook" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScopedErrorBoundary, {
							scopeLabel: "Notebook",
							resetKey: activeTab,
							exitLabel: "Back to Explore",
							onExit: handleOpenToday,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
								fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabPanelSkeleton, { label: "Loading clinical notebook…" }),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookView, {
									books: workspace.books,
									annotations: workspace.allAnnotations,
									onOpenLocation: workspace.handleOpenBook,
									onCreateCardFromEntry: workspace.handleCreateCardFromNotebookEntry,
									onOpenSmartClozeFromEntry: handleOpenSmartClozeFromEntry,
									onDeleteAnnotation: workspace.handleDeleteAnnotation,
									onNotify: addToast
								})
							})
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScopedErrorBoundary, {
							scopeLabel: "Spaced Recall",
							resetKey: activeTab,
							exitLabel: "Back to Explore",
							onExit: handleOpenToday,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
								fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabPanelSkeleton, { label: "Loading review deck…" }),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReviewView, {
									cards: workspace.cards,
									books: workspace.books,
									nowMs: workspace.reviewClockNow,
									canUndoGrade: workspace.canUndoGrade,
									lastGradedRating: workspace.lastGradedRating,
									onUndoGrade: workspace.handleUndoLastGrade,
									onNotify: addToast,
									speechPreferences: workspace.speechPreferences,
									shortcutsDisabled: Boolean(workspace.activeReaderBook) || showGlobalSearch || showBackupModal || Boolean(smartClozeSeed) || Boolean(relink.deletingBookId) || Boolean(relink.activeMetadataModalBook) || Boolean(abbreviationsModalBookId) || Boolean(enrichmentModalBookId) || showPreferencesDrawer || Boolean(jobAlert),
									onGradeCard: workspace.handleGradeCard,
									onDeleteCard: workspace.handleDeleteCard,
									onJumpToSource: handleJumpToSourceFromReview,
									onAddManualCard: workspace.handleAddManualCard,
									onOpenSmartCloze: handleOpenManualSmartCloze
								})
							})
						})
					}, activeTab)
				}),
				!workspace.activeReaderBook && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					"aria-label": "Mobile navigation",
					className: "md:hidden fixed bottom-0 left-0 right-0 z-30 rounded-t-2xl bg-white/95 dark:bg-[#0E1217]/95 eink:bg-white eink-dark:bg-black backdrop-blur-md border-t border-x border-slate-200 dark:border-[#1E252D] eink:border-t-[1.5px] eink:border-x-[1.5px] eink:border-black eink-dark:border-t-[1.5px] eink-dark:border-x-[1.5px] eink-dark:border-white pb-safe overflow-hidden",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-4 gap-1 px-1.5 py-1 h-[60px]",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setActiveTab("today"),
								className: `min-w-0 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${activeTab === "today" ? "bg-[#1E4D45]/[0.08] dark:bg-[#4DA897]/15 eink:bg-black eink-dark:bg-white text-[#1E4D45] dark:text-[#66BFAF] eink:text-white eink-dark:text-black font-semibold" : "text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-400"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Compass, {
									className: "w-5 h-5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate max-w-full px-1",
									children: "Explore"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setActiveTab("library"),
								className: `min-w-0 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${activeTab === "library" ? "bg-[#1E4D45]/[0.08] dark:bg-[#4DA897]/15 eink:bg-black eink-dark:bg-white text-[#1E4D45] dark:text-[#66BFAF] eink:text-white eink-dark:text-black font-semibold" : "text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-400"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookMarked, {
									className: "w-5 h-5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate max-w-full px-1",
									children: "Library"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setActiveTab("notebook"),
								className: `min-w-0 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${activeTab === "notebook" ? "bg-[#1E4D45]/[0.08] dark:bg-[#4DA897]/15 eink:bg-black eink-dark:bg-white text-[#1E4D45] dark:text-[#66BFAF] eink:text-white eink-dark:text-black font-semibold" : "text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-400"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookText, {
									className: "w-5 h-5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate max-w-full px-1",
									children: "Notebook"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setActiveTab("review"),
								className: `min-w-0 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${activeTab === "review" ? "bg-[#1E4D45]/[0.08] dark:bg-[#4DA897]/15 eink:bg-black eink-dark:bg-white text-[#1E4D45] dark:text-[#66BFAF] eink:text-white eink-dark:text-black font-semibold" : "text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-400"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, {
									className: "w-5 h-5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "truncate max-w-full px-1",
									children: [
										"Review (",
										workspace.dueCards.length,
										")"
									]
								})]
							})
						]
					})
				})
			] }),
			workspace.activeReaderBook && workspace.readerState && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScopedErrorBoundary, {
				scopeLabel: "PDF Reader",
				fullScreen: true,
				resetKey: `${workspace.activeReaderBook.id}-${relink.relinkNonce}`,
				fallbackTitle: "The PDF reader paused unexpectedly",
				fallbackDescription: "Your highlights, reading progress, and flashcards are saved safely offline. Retry loading the reader or return to your library.",
				exitLabel: "Return to Library",
				onRetry: handleRetryReaderError,
				onExit: workspace.handleCloseReader,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
					fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderViewportSkeleton, {}),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PdfReaderView, {
						book: workspace.activeReaderBook,
						initialPage: workspace.readerState.pageNumber,
						initialReflowMode: workspace.readerState.initialReflowMode,
						initialScrollTop: workspace.readerState.initialScrollTop,
						initialZoom: workspace.readerState.initialZoom,
						activeTopicId: workspace.readerState.topicId,
						targetYFraction: workspace.readerState.targetYFraction,
						targetPassageLabel: workspace.readerState.targetPassageLabel,
						annotations: workspace.readerAnnotations,
						topicCards: workspace.activeTopicCards,
						allBooks: workspace.books,
						allAnnotations: workspace.allAnnotations,
						allCards: workspace.cards,
						indexedPagesByBook: indexing.indexedPagesByBook,
						openTabs: workspace.openReaderTabs,
						crossBookReturnEntry,
						displayTheme: workspace.displayTheme,
						readerHandedness: workspace.readerHandedness,
						speechPreferences: workspace.speechPreferences,
						onChangeSpeechPreferences: workspace.handleChangeSpeechPreferences,
						onChangeDisplayTheme: workspace.handleChangeDisplayTheme,
						onBack: workspace.handleCloseReader,
						onSwitchTab: workspace.handleSwitchReaderTab,
						onAddTab: workspace.handleAddReaderTab,
						onCloseTab: workspace.handleCloseReaderTab,
						onPageChange: workspace.handleReaderPageChange,
						onAddAnnotation: workspace.handleAddAnnotation,
						onUpdateAnnotation: workspace.handleUpdateAnnotation,
						onDeleteAnnotation: workspace.handleDeleteAnnotation,
						onMarkAnnotationsSynced: workspace.handleMarkAnnotationsSynced,
						onUpdateBook: workspace.handleUpdateBook,
						onRelinkPdf: handleRelinkPdf,
						onAddCard: workspace.handleAddCard,
						onAddCards: workspace.handleAddCards,
						onCompleteTopic: handleCompleteTopic,
						onToggleTopicComplete: handleToggleTopicComplete,
						onMarkTopicUnread: workspace.markTopicUnreadCore,
						onExcludeTopic: workspace.handleExcludeTopic,
						onOpenGlobalSearch: handleOpenGlobalSearch,
						onCrossBookJump: workspace.handleCrossBookJump,
						onReturnToOriginBook: workspace.handleReturnToOriginBook,
						onRequestLoadIndexedPages: handleRequestLoadIndexedPages,
						onOpenIndexSettings: handleOpenIndexSettingsFromReader,
						onOpenBookAbbreviations: handleOpenBookAbbreviations,
						onPassivePageIndexed: workspace.handlePassivePageIndexed,
						onJobError: handleJobErrorCallback
					}, `${workspace.activeReaderBook.id}-${relink.relinkNonce}`)
				})
			}),
			showGlobalSearch && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScopedErrorBoundary, {
				scopeLabel: "Global Search",
				resetKey: showGlobalSearch ? "open" : "closed",
				exitLabel: "Close Search",
				onExit: handleCloseGlobalSearch,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
					fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModalLoadingFallback, {}),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GlobalSearchModal, {
						open: showGlobalSearch,
						books: workspace.books,
						annotations: workspace.allAnnotations,
						cards: workspace.cards,
						indexedCountsByBook: workspace.indexedCountsByBook,
						getBookPdfSource: workspace.getBookPdfSource,
						onClose: handleCloseGlobalSearch,
						onOpenLocation: handleOpenLocationFromSearch,
						onOpenReview: handleOpenReviewFromSearch
					})
				})
			}),
			showBackupModal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScopedErrorBoundary, {
				scopeLabel: "Backup & Diagnostics",
				resetKey: showBackupModal ? "open" : "closed",
				exitLabel: "Close Backup",
				onExit: handleCloseBackupModal,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
					fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModalLoadingFallback, {}),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BackupRestoreModal, {
						open: showBackupModal,
						initialTab: backupModalInitialTab,
						books: workspace.books,
						annotations: workspace.allAnnotations,
						cards: workspace.cards,
						logs: workspace.logs,
						onClose: handleCloseBackupModal,
						onRestoreBackup: handleRestoreBackupWithSpeechSync,
						onRestoreIndexBackup: relink.handleRestoreIndexBackup,
						autoBackupSettings: workspace.autoBackupSettings,
						onChangeAutoBackupSettings: workspace.handleChangeAutoBackupSettings,
						onPickAutoBackupFolder: relink.handlePickAutoBackupFolder,
						onRunAutoBackupNow: relink.handleRunAutoBackupNow,
						storageHealth: workspace.storageHealth,
						savedTextbookFolderName: relink.savedTextbookFolder?.folderName ?? null,
						indexingBusy: Boolean(indexing.indexingBookId),
						indexingStatusLabel: indexing.indexingProgressLabel,
						onRefreshStorageHealth: workspace.refreshStorageDiagnostics,
						onPurgeOrphanedImages: workspace.handlePurgeOrphanedImages,
						onIndexAllBooksOffline: handleIndexAllBooksCallback,
						onIndexSingleBook: handleIndexSingleBookPromise,
						onCancelIndexing: indexing.handleCancelIndexing,
						onClearSearchIndex: indexing.handleClearSearchIndex,
						onAutoRelinkMissingPdfs: relink.handleAutoRelinkMissingPdfs,
						onJumpToLibraryForRelink: handleJumpToLibraryForRelink
					})
				})
			}),
			Boolean(resolvedSmartClozeSeed) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScopedErrorBoundary, {
				scopeLabel: "Flashcard Composer",
				resetKey: resolvedSmartClozeSeed?.bookId ?? "cloze",
				exitLabel: "Close Composer",
				onExit: handleClearSmartCloze,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
					fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModalLoadingFallback, {}),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SmartClozeComposerModal, {
						open: Boolean(resolvedSmartClozeSeed),
						seed: resolvedSmartClozeSeed,
						existingCards: workspace.cards,
						onClose: handleClearSmartCloze,
						onSaveCard: handleSaveSmartClozeCard
					})
				})
			}),
			Boolean(relink.deletingBookImpact) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
				fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModalLoadingFallback, {}),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DeleteBookModal, {
					impact: relink.deletingBookImpact,
					onClose: handleCloseDeleteBookModal,
					onConfirm: relink.handleConfirmDeleteBook
				})
			}),
			Boolean(relink.activeMetadataModalBook) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScopedErrorBoundary, {
				scopeLabel: "Book Metadata",
				resetKey: relink.activeMetadataModalBook?.id ?? "meta",
				exitLabel: "Close Editor",
				onExit: relink.handleCloseMetadataModal,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
					fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModalLoadingFallback, {}),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookMetadataModal, {
						open: Boolean(relink.activeMetadataModalBook),
						mode: relink.activeMetadataModalMode,
						book: relink.activeMetadataModalBook,
						embeddedMetadata: relink.activeReviewItem?.embeddedMetadata,
						queuePosition: relink.activeReviewItem ? {
							current: relink.activeReviewItem.queueIndex,
							total: relink.activeReviewItem.queueTotal
						} : void 0,
						onClose: relink.handleCloseMetadataModal,
						onSkipRemaining: handleSkipRemainingMetadata,
						onSave: relink.handleSaveBookMetadata,
						onExportFixedPdf: relink.handleExportFixedMetadataPdf
					})
				})
			}),
			Boolean(abbreviationsModalBook) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScopedErrorBoundary, {
				scopeLabel: "Book TTS Abbreviations",
				resetKey: abbreviationsModalBook?.id ?? "abbr",
				exitLabel: "Close Abbreviations",
				onExit: handleCloseBookAbbreviations,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
					fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModalLoadingFallback, {}),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookAbbreviationsModal, {
						open: Boolean(abbreviationsModalBook),
						book: abbreviationsModalBook,
						isMissingPdf: abbreviationsModalBook ? workspace.missingPdfBookIds.has(abbreviationsModalBook.id) : false,
						getBookPdfSource: workspace.getBookPdfSource,
						onUpdateBook: workspace.handleUpdateBook,
						onNotify: addToast,
						onClose: handleCloseBookAbbreviations
					})
				})
			}),
			Boolean(enrichmentModalBook) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScopedErrorBoundary, {
				scopeLabel: "AI Book Enrichment",
				resetKey: enrichmentModalBook?.id ?? "enrich",
				exitLabel: "Close Enrichment",
				onExit: handleCloseBookEnrichment,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
					fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModalLoadingFallback, {}),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookEnrichmentModal, {
						open: Boolean(enrichmentModalBook),
						book: enrichmentModalBook,
						onUpdateBook: workspace.handleUpdateBook,
						onNotify: addToast,
						onClose: handleCloseBookEnrichment
					})
				})
			}),
			showPreferencesDrawer && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
				fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModalLoadingFallback, {}),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkspacePreferencesDrawer, {
					open: showPreferencesDrawer,
					onClose: handleClosePreferences,
					displayTheme: workspace.displayTheme,
					onChangeDisplayTheme: workspace.handleChangeDisplayTheme,
					uiTextScale: workspace.uiTextScale,
					onChangeUiTextScale: workspace.handleChangeUiTextScale,
					readerHandedness: workspace.readerHandedness,
					onChangeReaderHandedness: workspace.handleChangeReaderHandedness,
					speechPreferences: workspace.speechPreferences,
					onChangeSpeechPreferences: workspace.handleChangeSpeechPreferences,
					autoBackupDue: workspace.autoBackupDue || Boolean(workspace.autoBackupSettings.lastAutoBackupError),
					onOpenBackup: handleOpenBackupSync,
					onOpenStorageHealth: handleOpenBackupHealth,
					onOpenSetup: workspace.reopenFirstRunSetup
				})
			}),
			!workspace.activeReaderBook && !workspace.needsFirstRunSetup && !indexing.autoIndexDismissed && (indexing.autoIndexActiveBookId || indexing.autoIndexQueue.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				"data-testid": "quiet-auto-index-bar",
				role: "status",
				"aria-live": "polite",
				className: "fixed bottom-[calc(68px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] md:bottom-4 right-3 left-3 md:left-auto md:max-w-sm z-40 px-3.5 py-2.5 rounded-2xl bg-white/95 dark:bg-[#14191F]/95 eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white shadow-lg flex items-center justify-between gap-2.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex items-center gap-2",
					children: [!indexing.autoIndexPaused && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-3 w-3 rounded-full border-2 border-[#1E4D45] dark:border-[#4DA897] eink:border-black eink-dark:border-white border-t-transparent animate-spin shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white truncate",
							children: indexing.autoIndexPaused ? `Indexing paused (${indexing.autoIndexQueue.length} queued)` : "Indexing textbooks for search"
						}), indexing.autoIndexProgressLabel && !indexing.autoIndexPaused && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
							children: indexing.autoIndexProgressLabel
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-label": indexing.autoIndexPaused ? "Resume auto-indexing" : "Pause auto-indexing",
						onClick: indexing.togglePauseAutoIndexing,
						className: "min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border eink:border-black eink-dark:border eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F]",
						children: indexing.autoIndexPaused ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {
							className: "w-3.5 h-3.5",
							"aria-hidden": "true"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, {
							className: "w-3.5 h-3.5",
							"aria-hidden": "true"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-label": "Dismiss background indexing indicator",
						onClick: indexing.dismissAutoIndexBanner,
						className: "min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 eink:text-black eink-dark:text-white",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
							className: "w-3.5 h-3.5",
							"aria-hidden": "true"
						})
					})]
				})]
			}),
			!workspace.activeReaderBook && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToastRegion, {
				toasts,
				onDismiss: dismissToast,
				hasBottomNav: !workspace.activeReaderBook && !workspace.needsFirstRunSetup && !workspace.loading,
				hasAutoIndexBar: !workspace.activeReaderBook && !workspace.needsFirstRunSetup && !indexing.autoIndexDismissed && Boolean(indexing.autoIndexActiveBookId || indexing.autoIndexQueue.length > 0)
			}),
			Boolean(jobAlert) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
				fallback: null,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JobAlertModal, {
					alert: jobAlert,
					onDismiss: handleDismissJobAlert,
					onRetry: jobAlert?.onRetry
				})
			})
		]
	});
}
// src/main.tsx
var VadeErrorBoundary = class extends import_react.Component {
	constructor(..._args) {
		super(..._args);
		this.state = {
			hasError: false,
			message: ""
		};
		this.handleClearCachesAndReload = async () => {
			try {
				if ("serviceWorker" in navigator) {
					const regs = await navigator.serviceWorker.getRegistrations();
					await Promise.all(regs.map((r) => r.unregister()));
				}
				if ("caches" in window) {
					const keys = await caches.keys();
					await Promise.all(keys.map((k) => caches.delete(k)));
				}
			} catch {}
			window.location.reload();
		};
	}
	static getDerivedStateFromError(error) {
		return {
			hasError: true,
			message: error instanceof Error ? error.message : String(error ?? "Unexpected startup error")
		};
	}
	componentDidCatch(error) {
		console.error("[Vade] Uncaught UI error:", error);
	}
	render() {
		if (this.state.hasError) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "min-h-dvh flex items-center justify-center p-6 bg-[#F7F8FA] dark:bg-[#0B0E11] eink:bg-white eink-dark:bg-black text-[#14191F] dark:text-[#E8EDF2] eink:text-black eink-dark:text-white",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "w-full max-w-md rounded-2xl border border-slate-200 dark:border-[#232B35] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black p-6 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-xl font-semibold",
						children: "Vade hit a startup snag"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-slate-600 dark:text-slate-300 eink:text-neutral-900 eink-dark:text-neutral-200 leading-relaxed",
						children: "Your offline textbooks, highlights, and flashcards remain safely stored in local storage."
					}),
					this.state.message && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
						className: "text-xs font-mono-num bg-slate-100 dark:bg-[#0B0E11] eink:bg-white eink-dark:bg-black eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white rounded-xl p-3 overflow-x-auto text-rose-700 dark:text-rose-300 eink:text-black eink-dark:text-white whitespace-pre-wrap break-words",
						children: this.state.message
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => window.location.reload(),
							className: "flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink:hover:bg-neutral-800 eink-dark:bg-white eink-dark:hover:bg-neutral-200 text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-sm font-semibold transition-colors",
							children: "Reload Vade"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => void this.handleClearCachesAndReload(),
							className: "flex-1 min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white text-sm font-medium transition-colors",
							children: "Reset Web Cache"
						})]
					})
				]
			})
		});
		return this.props.children;
	}
};
var rootEl = document.getElementById("root");
if (rootEl) {
	window.__vadeBooted = true;
	(0, import_client.createRoot)(rootEl).render(/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VadeErrorBoundary, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(App, {}) }));
}
if (typeof window !== "undefined" && "serviceWorker" in navigator) {
	const cap = window.Capacitor;
	if (!Boolean(cap && typeof cap.isNativePlatform === "function" && cap.isNativePlatform()) && (window.location.protocol === "https:" || window.location.hostname === "localhost")) window.addEventListener("load", () => {
		navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
	});
}
export { buildInitialBookDraft as A, getAppIconSrc as B, intelligenceEngine as C, UI_TEXT_SCALE_OPTIONS as D, requestStudyNotificationPermission as E, PROSE_IME_PROPS as F, getEinkHighlightStyle as H, useKeyboardViewport as I, sharedPdfDocumentPool as L, extractCopyrightYearFromText as M, formatTextbookByline as N, isEditableEventTarget as O, isSuspiciousEmbeddedTitle as P, useBackHandler as R, __vitePreload as S, getNotificationPermissionStatus as T, mapHardwareKeyToPageAction as U, getDefaultReaderPaperMode as V, estimateIndexBackupBytes as _, filterAndGroupNotebookEntries as a, streamEncodeIndexBackupToSink as b, streamSerializeVadeBackupToGzipSink as c, addOrUpdateBookmark as d, applyBookmarksToBook as f, canvasToWebpBlob as g, blobToDataUrl as h, exportNotebookToMarkdown as i, cleanTextbookFileName as j, resolveReviewShortcutAction as k, streamSerializeVadeBackupToSink as l, removeBookmark as m, extractClinicalLookupKeywords as n, formatBackupTimestampSlug as o, findBookmarkForPage as p, HIGHLIGHT_SEMANTIC_META as r, parseAndValidateVadeBackupInput as s, buildCrossTextbookLookup as t, BOOKMARK_CATEGORY_META as u, matchIndexBackupBooksToLibrary as v, withTimeout as w, triggerWebBinaryDownload as x, parseIndexBackupInput as y, evaluateEinkTapZone as z };
