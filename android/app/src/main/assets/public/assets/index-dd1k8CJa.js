const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/pdfReaderEngine-BdR4T8nK.js","assets/pdfReaderEngine-WgRVIQxN.js","assets/pdfjs-vendor-Dv4_JyYU.js","assets/mupdf-vendor-Cqf34nDm.js","assets/rolldown-runtime-C78Zp_UF.js","assets/topicEngine-DOO-oYna.js","assets/nativeSafBridge-yTDSVMwr.js","assets/dist-BsfMueFZ.js","assets/bookMetadata-CndXFhVS.js","assets/pdfCoordinateTransform-Bvs0MCFC.js","assets/searchIndexEngine-Trvq3N8d.js","assets/vadeStorage-CYKTKyoh.js","assets/pdfZoom-BGYPI_us.js","assets/bionicReading-BHPj6982.js","assets/pdfAnnotationWriter-Ddsk3zA5.js","assets/pdf-lib-vendor-QvzjcN0s.js","assets/annotationGeometry-awbS-uSb.js","assets/LibraryView-BcQWKVD6.js","assets/react-vendor-CWbqSnoh.js","assets/ui-vendor-CDnfzs-w.js","assets/tocTree-DmCi9Z9l.js","assets/backNavigation-DcH8YYhD.js","assets/focusManagement-BWsW1hTO.js","assets/scrollLock-ebcE9Eb-.js","assets/viewSessionState-D1jde7Vf.js","assets/NotebookView-DrcZRdKT.js","assets/clinicalNotebook-CHk3MnRB.js","assets/clipboard-ZbRLLtnZ.js","assets/studyNotesVault-DX45roJb.js","assets/markdownEngine-DOAIRfAS.js","assets/markdownEditActions-g_Mg3amE.js","assets/ReaderWordPacerDock-DFuQjpBY.js","assets/speechPreferences-Tyo4beRP.js","assets/hybridSpeechEngine-DLr1eePv.js","assets/keyboardViewport-CXW76ODj.js","assets/ReviewView-CGp3U4eo.js","assets/ergonomicsPreferences-DzUkjaSL.js","assets/MarkdownFormatToolbar-CfzEoLLj.js","assets/smartClozeEngine-C2xESI6J.js","assets/textTokenizer-Bkxjzhsw.js","assets/PdfReaderView-BcfBXG5o.js","assets/displayTheme-B6XbJsBt.js","assets/cardImageCodec-BBesx_Sw.js","assets/readerBookmarks-C0lBJw07.js","assets/crossTextbookLookup-CEMaHVB2.js","assets/GlobalSearchModal-CN-ssJtz.js","assets/intelligenceClient-mbAqldf3.js","assets/BackupRestoreModal-DS0FWRDg.js","assets/backupRestore-CdrF3KAo.js","assets/BookMetadataModal-jLIqZlGw.js","assets/DeleteBookModal-oyosEbts.js","assets/JobAlertModal-CksHXVb0.js","assets/WorkspacePreferencesDrawer-oGYVzh7l.js","assets/SmartClozeComposerModal-CG1sGdJ5.js","assets/SendToStudyNoteModal-Be9Nu0Vh.js","assets/FirstRunSetupView-zl7ALlGB.js","assets/firstRunSetup-CZ3BBkam.js","assets/BookAbbreviationsModal-BcLQZV-D.js","assets/TocEditorModal-CsTw8nZe.js"])))=>i.map(i=>d[i]);
import { n as __toESM } from "./rolldown-runtime-C78Zp_UF.js";
import { i as require_react, n as require_client, t as require_jsx_runtime } from "./react-vendor-CWbqSnoh.js";
import { E as Search, N as RotateCcw, R as Play, S as SkipForward, Ut as Compass, W as Pause, Xt as CircleCheck, Zt as CircleAlert, d as TriangleAlert, dn as BookMarked, dt as Library, en as ChevronUp, ft as Layers, i as WifiOff, in as Check, jt as FilePlus2, ln as BookText, mt as Info, o as Volume2, r as X, rn as ChevronDown, tn as ChevronRight, un as BookOpen, w as Shuffle, x as SlidersHorizontal, y as Square, yn as ArrowLeft } from "./ui-vendor-CDnfzs-w.js";
import { l as parseSavedDisplayTheme, o as getThemeHtmlClasses, r as getAppIconSrc, s as getThemeMetaColor, t as THEME_STORAGE_KEY } from "./displayTheme-B6XbJsBt.js";
import { C as writeBackupFileToNativeSafFolder, S as syncNativeSystemBarsStyle, _ as scanSavedTextbookFolderViaNativeSaf, a as isNativeAndroid, d as pickPdfsViaNativeSaf, f as pickTextbookFolderAndScanViaNativeSaf, h as savePdfBytesAsNewDocumentViaNativeSaf, i as deleteNativeImportedPdfFile, l as pickBackupFolderViaNativeSaf, n as consumePendingExternalPdfFromNative, o as isUserCancelledSafError, p as readFullPdfBytesFromNativeSaf, r as consumePendingLaunchTabFromNative, s as openNativeChunkedWriteSession, t as checkNativeSafUriAccessible, u as pickPdfViaNativeSaf, x as syncNativeStudyWidget } from "./nativeSafBridge-yTDSVMwr.js";
import { t as useBackHandler } from "./backNavigation-DcH8YYhD.js";
import { n as extractClinicalLookupKeywords, r as clearNativePdfBookCache, s as sharedPdfDocumentPool, t as buildCrossTextbookLookup } from "./crossTextbookLookup-CEMaHVB2.js";
import { r as useVisualViewportSync } from "./keyboardViewport-CXW76ODj.js";
import { d as loadSpeechPreferences, m as saveSpeechPreferences } from "./speechPreferences-Tyo4beRP.js";
import { a as updateExploreViewSession, n as getExploreViewSession, s as updateNotebookViewSession, t as attachWindowScrollPreservation } from "./viewSessionState-D1jde7Vf.js";
import { c as subscribeGlobalSpeechState, n as getGlobalSpeechStateSnapshot } from "./hybridSpeechEngine-DLr1eePv.js";
import { C as recordVisitedPagesBatch, D as scheduleTopicResurface, E as scheduleFsrsCard, O as toggleTopicCompleted, S as recordVisitedPage, _ as markTopicUnreadInBook, b as pickBalancedRandomTopics, c as findTopicForPage, f as isActiveStudyTopic, g as markAllTopicsUnreadInBook, n as buildExploreTopicFeed, o as computeBookProgress, v as mergeDeepScannedTopics, y as mergeRefreshedOutlineTopics } from "./topicEngine-DOO-oYna.js";
import { n as buildInitialBookDraft, r as chooseBestInitialTitle, t as applyBookDraftToMeta } from "./bookMetadata-CndXFhVS.js";
import { $ as scheduleCoalescedStudyNoteSave, A as getIndexedPagesForBook, C as getAllStudyNoteFolders, E as getAnnotationsForBook, F as restoreWorkspaceSnapshot, G as savePdfBlob, H as saveLog, I as saveAnnotation, J as saveStudyNoteFoldersBatch, K as saveStudyNote, L as saveAnnotationsBatch, M as getStorageHealthDiagnostics, N as purgeOrphanedCardImages, P as requestPersistentStorage, Q as scheduleCoalescedBookSave, R as saveBookMeta, S as getAllLogs, T as getAllStudyNotes, U as savePageTextEntries, V as saveCardsBatch, W as savePageTextEntriesChunked, X as saveStudyNotebooksBatch, Y as saveStudyNotebook, Z as saveStudyNotesBatch, _ as getAllAnnotations, b as getAllCards, c as deleteBookWithOptions, d as deletePdfBlob, et as computeBookDeleteImpact, f as deleteStudyNote, g as flushCoalescedStudyNoteSaves, h as flushCoalescedBookSaves, j as getPdfBlob, k as getIndexedPageNumbersByBook, l as deleteCard, m as deleteStudyNotebook, o as clearAllPageTextIndexes, p as deleteStudyNoteFoldersBatch, q as saveStudyNoteFolder, s as deleteAnnotation, u as deletePageTextIndexForBook, v as getAllBooks, w as getAllStudyNotebooks, y as getAllCardImageBlobs, z as saveCard } from "./vadeStorage-CYKTKyoh.js";
import { a as createVaultEntityId, h as mergeTagsWithInlineContent, o as ensureDailyStudyLogNote, p as getDescendantFolderIds } from "./studyNotesVault-DX45roJb.js";
import { a as loadUiTextScale, c as saveUiTextScale, i as loadReaderHandedness, n as applyUiTextScaleToDocument, s as saveReaderHandedness } from "./ergonomicsPreferences-DzUkjaSL.js";
import { a as shouldShowFirstRunSetup, i as saveFirstRunSetupCompleted, n as loadFirstRunSetupCompleted } from "./firstRunSetup-CZ3BBkam.js";
import { c as resolveTrailingFailedPages, u as sharedPageTextLruCache } from "./searchIndexEngine-Trvq3N8d.js";
import { c as buildIndexingJobAlert } from "./pdfZoom-BGYPI_us.js";
import { a as updateNativeForegroundIndexing, i as subscribeNativeIndexingCancel, n as startNativeForegroundIndexing, r as stopNativeForegroundIndexing, t as intelligenceEngine } from "./intelligenceClient-mbAqldf3.js";
import { B as __vitePreload } from "./mupdf-vendor-Cqf34nDm.js";
import { a as streamSerializeVadeBackupToSink, c as matchIndexBackupBooksToLibrary, f as loadSavedTextbookFolder, m as saveSavedTextbookFolder, n as mergeVadeBackup, o as buildRestoredIndexEntries, p as matchMissingBooksToDiscoveredPdfs } from "./backupRestore-CdrF3KAo.js";
import { r as dataUrlToBlob, t as blobToDataUrl } from "./cardImageCodec-BBesx_Sw.js";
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
// src/lib/toastQueue.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_client = require_client();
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
	const [studyNotebooks, setStudyNotebooks] = (0, import_react.useState)([]);
	const [studyNoteFolders, setStudyNoteFolders] = (0, import_react.useState)([]);
	const [studyNotes, setStudyNotes] = (0, import_react.useState)([]);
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
			const saved = typeof localStorage !== "undefined" ? localStorage.getItem(THEME_STORAGE_KEY) : null;
			const prefersDark = typeof window !== "undefined" && Boolean(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
			return parseSavedDisplayTheme(saved, prefersDark);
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
	const studyNotebooksRef = (0, import_react.useRef)(studyNotebooks);
	studyNotebooksRef.current = studyNotebooks;
	const studyNoteFoldersRef = (0, import_react.useRef)(studyNoteFolders);
	studyNoteFoldersRef.current = studyNoteFolders;
	const studyNotesRef = (0, import_react.useRef)(studyNotes);
	studyNotesRef.current = studyNotes;
	const storageInfoRef = (0, import_react.useRef)(storageInfo);
	storageInfoRef.current = storageInfo;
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
				const [existingBooks, existingAnnots, existingCards, existingLogs, existingNotebooks, existingFolders, existingNotes, storage] = await Promise.all([
					getAllBooks(),
					getAllAnnotations(),
					getAllCards(),
					getAllLogs(),
					getAllStudyNotebooks(),
					getAllStudyNoteFolders(),
					getAllStudyNotes(),
					requestPersistentStorage()
				]);
				if (cancelled) return;
				setStorageInfo(storage);
				const setupCompletedFlag = loadFirstRunSetupCompleted();
				if ((existingBooks.length > 0 || existingCards.length > 0 || existingAnnots.length > 0 || existingNotes.length > 0) && !setupCompletedFlag) saveFirstRunSetupCompleted(true);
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
				setStudyNotebooks(existingNotebooks);
				setStudyNoteFolders(existingFolders);
				setStudyNotes(existingNotes);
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
				for (let i = 0; i < safBooks.length; i += 4) {
					const chunk = safBooks.slice(i, i + 4);
					await Promise.all(chunk.map(async (b) => {
						if (!b.nativeSafUri) return;
						if (await checkNativeSafUriAccessible(b.nativeSafUri)) accessibleSafUris.add(b.nativeSafUri);
					}));
				}
			}
			const diag = await getStorageHealthDiagnostics(accessibleSafUris, {
				deep,
				...deep ? {} : { preloaded: {
					books: booksRef.current,
					annotations: allAnnotationsRef.current,
					cards: cardsRef.current,
					storage: storageInfoRef.current
				} }
			});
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
		if (loading) return;
		let cancelled = false;
		const run = () => {
			if (!cancelled) refreshStorageDiagnostics({ deep: false });
		};
		const win = window;
		if (typeof win.requestIdleCallback === "function") {
			const idleId = win.requestIdleCallback(run, { timeout: 1200 });
			return () => {
				cancelled = true;
				win.cancelIdleCallback?.(idleId);
			};
		}
		const timerId = window.setTimeout(run, 250);
		return () => {
			cancelled = true;
			window.clearTimeout(timerId);
		};
	}, [
		loading,
		books.length,
		refreshStorageDiagnostics
	]);
	(0, import_react.useEffect)(() => {
		const flushNow = () => {
			flushCoalescedBookSaves();
			flushCoalescedStudyNoteSaves();
		};
		const onVisibilityChange = () => {
			if (document.visibilityState === "hidden") flushNow();
		};
		document.addEventListener("visibilitychange", onVisibilityChange);
		window.addEventListener("pagehide", flushNow);
		return () => {
			document.removeEventListener("visibilitychange", onVisibilityChange);
			window.removeEventListener("pagehide", flushNow);
			flushNow();
		};
	}, []);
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
		const currentTopic = recentBook ? findTopicForPage(recentBook.topics, recentBook.lastViewedPage ?? recentBook.coreStartPage) ?? recentBook.topics.find((t) => !t.excluded && !t.isContainerNode) : void 0;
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
		flushCoalescedBookSaves(bookIdToClose);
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
		flushCoalescedBookSaves(activeBookId ?? void 0);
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
		const nextBooks = booksRef.current.map((b) => b.id === curBookId ? updatedBook : b);
		booksRef.current = nextBooks;
		setBooks(nextBooks);
		scheduleCoalescedBookSave(updatedBook, 600);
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
			const toggled = b.topics.map((t) => t.id === topicId ? {
				...t,
				excluded: true,
				quarantineReason: "user_excluded"
			} : t);
			const activeParentIds = /* @__PURE__ */ new Set();
			const byId = new Map(toggled.map((t) => [t.id, t]));
			for (const t of toggled) {
				if (t.isContainerNode || t.excluded) continue;
				let cur = t.parentId;
				while (cur) {
					activeParentIds.add(cur);
					cur = byId.get(cur)?.parentId;
				}
			}
			const synced = toggled.map((t) => {
				if (!t.isContainerNode || t.excluded) return t;
				return activeParentIds.has(t.id) ? t : {
					...t,
					excluded: true,
					quarantineReason: "user_excluded"
				};
			});
			const updated = {
				...b,
				topics: synced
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
	const handleSaveStudyNotebook = (0, import_react.useCallback)((notebook) => {
		setStudyNotebooks((prev) => {
			const next = prev.findIndex((n) => n.id === notebook.id) >= 0 ? prev.map((n) => n.id === notebook.id ? notebook : n) : [...prev, notebook];
			studyNotebooksRef.current = next;
			return next;
		});
		saveStudyNotebook(notebook);
	}, []);
	const handleDeleteStudyNotebook = (0, import_react.useCallback)((notebookId) => {
		setStudyNotebooks((prev) => {
			const next = prev.filter((n) => n.id !== notebookId);
			studyNotebooksRef.current = next;
			return next;
		});
		deleteStudyNotebook(notebookId);
		const updatedFolders = [];
		setStudyNoteFolders((prev) => {
			const next = prev.map((f) => {
				if (f.notebookId !== notebookId) return f;
				const cleared = {
					...f,
					notebookId: void 0,
					updatedAt: Date.now()
				};
				updatedFolders.push(cleared);
				return cleared;
			});
			studyNoteFoldersRef.current = next;
			return next;
		});
		if (updatedFolders.length > 0) saveStudyNoteFoldersBatch(updatedFolders);
		const updatedNotes = [];
		setStudyNotes((prev) => {
			const next = prev.map((n) => {
				if (n.notebookId !== notebookId) return n;
				const cleared = {
					...n,
					notebookId: void 0,
					updatedAt: Date.now()
				};
				updatedNotes.push(cleared);
				return cleared;
			});
			studyNotesRef.current = next;
			return next;
		});
		if (updatedNotes.length > 0) saveStudyNotesBatch(updatedNotes);
	}, []);
	const handleSaveStudyNoteFolder = (0, import_react.useCallback)((folder) => {
		setStudyNoteFolders((prev) => {
			const next = prev.findIndex((f) => f.id === folder.id) >= 0 ? prev.map((f) => f.id === folder.id ? folder : f) : [...prev, folder];
			studyNoteFoldersRef.current = next;
			return next;
		});
		saveStudyNoteFolder(folder);
	}, []);
	const handleDeleteStudyNoteFolder = (0, import_react.useCallback)((folderId) => {
		const idsToDelete = getDescendantFolderIds(folderId, studyNoteFoldersRef.current);
		setStudyNoteFolders((prev) => {
			const next = prev.filter((f) => !idsToDelete.has(f.id));
			studyNoteFoldersRef.current = next;
			return next;
		});
		deleteStudyNoteFoldersBatch(Array.from(idsToDelete));
		const updatedNotes = [];
		setStudyNotes((prev) => {
			const next = prev.map((n) => {
				if (!n.folderId || !idsToDelete.has(n.folderId)) return n;
				const cleared = {
					...n,
					folderId: void 0,
					updatedAt: Date.now()
				};
				updatedNotes.push(cleared);
				return cleared;
			});
			studyNotesRef.current = next;
			return next;
		});
		if (updatedNotes.length > 0) saveStudyNotesBatch(updatedNotes);
	}, []);
	const handleSaveStudyNoteImmediate = (0, import_react.useCallback)((note) => {
		setStudyNotes((prev) => {
			const next = prev.some((n) => n.id === note.id) ? prev.map((n) => n.id === note.id ? note : n) : [note, ...prev];
			studyNotesRef.current = next;
			return next;
		});
		saveStudyNote(note);
	}, []);
	const handleScheduleStudyNoteAutosave = (0, import_react.useCallback)((note) => {
		setStudyNotes((prev) => {
			const next = prev.some((n) => n.id === note.id) ? prev.map((n) => n.id === note.id ? note : n) : [note, ...prev];
			studyNotesRef.current = next;
			return next;
		});
		scheduleCoalescedStudyNoteSave(note, 450);
	}, []);
	const handleDeleteStudyNote = (0, import_react.useCallback)((noteId) => {
		setStudyNotes((prev) => {
			const next = prev.filter((n) => n.id !== noteId);
			studyNotesRef.current = next;
			return next;
		});
		deleteStudyNote(noteId);
	}, []);
	const handleOpenOrCreateDailyStudyNote = (0, import_react.useCallback)(() => {
		const res = ensureDailyStudyLogNote({
			notes: studyNotesRef.current,
			notebooks: studyNotebooksRef.current
		});
		if (res.createdNotebook) {
			const nb = res.createdNotebook;
			setStudyNotebooks((prev) => {
				const next = [...prev, nb];
				studyNotebooksRef.current = next;
				return next;
			});
			saveStudyNotebook(nb);
		}
		if (res.createdNote) {
			const note = res.note;
			setStudyNotes((prev) => {
				const next = [note, ...prev];
				studyNotesRef.current = next;
				return next;
			});
			saveStudyNote(note);
		}
		return res.note;
	}, []);
	const handleImportStudyVaultBatch = (0, import_react.useCallback)(async (plan) => {
		if (plan.notebooksToCreate.length > 0) {
			setStudyNotebooks((prev) => {
				const next = [...prev, ...plan.notebooksToCreate];
				studyNotebooksRef.current = next;
				return next;
			});
			await saveStudyNotebooksBatch(plan.notebooksToCreate);
		}
		if (plan.foldersToCreate.length > 0) {
			setStudyNoteFolders((prev) => {
				const next = [...prev, ...plan.foldersToCreate];
				studyNoteFoldersRef.current = next;
				return next;
			});
			await saveStudyNoteFoldersBatch(plan.foldersToCreate);
		}
		const updatedById = new Map(plan.notesToUpdate.map((n) => [n.id, n]));
		const allNotesToPersist = [...plan.notesToUpdate, ...plan.notesToCreate];
		if (allNotesToPersist.length > 0) {
			setStudyNotes((prev) => {
				const replaced = prev.map((n) => updatedById.get(n.id) ?? n);
				const next = [...plan.notesToCreate, ...replaced].sort((a, b) => b.updatedAt - a.updatedAt);
				studyNotesRef.current = next;
				return next;
			});
			await saveStudyNotesBatch(allNotesToPersist);
		}
	}, []);
	const handleSendSnippetToStudyNote = (0, import_react.useCallback)((params) => {
		const now = Date.now();
		let targetNote = null;
		if (params.destination.mode === "daily") targetNote = handleOpenOrCreateDailyStudyNote();
		else if (params.destination.mode === "existing") {
			const existingId = params.destination.noteId;
			targetNote = studyNotesRef.current.find((n) => n.id === existingId) ?? null;
		}
		if (!targetNote) {
			const destNew = params.destination.mode === "new" ? params.destination : null;
			const created = {
				id: createVaultEntityId("note"),
				title: destNew?.title?.trim() || `${params.citation.bookTitle} (p. ${params.citation.pageNumber})`,
				content: params.markdownSnippet,
				...destNew?.notebookId ? { notebookId: destNew.notebookId } : {},
				tags: mergeTagsWithInlineContent([], params.markdownSnippet),
				bookCitations: [{
					id: createVaultEntityId("cite"),
					...params.citation
				}],
				pinned: false,
				createdAt: now,
				updatedAt: now
			};
			setStudyNotes((prev) => {
				const next = [created, ...prev];
				studyNotesRef.current = next;
				return next;
			});
			saveStudyNote(created);
			return created;
		}
		const trimmedPrev = targetNote.content.trimEnd();
		const nextContent = trimmedPrev ? `${trimmedPrev}\n\n${params.markdownSnippet}` : params.markdownSnippet;
		const nextCitations = targetNote.bookCitations.some((c) => c.bookId === params.citation.bookId && c.pageNumber === params.citation.pageNumber && (c.topicId ?? "") === (params.citation.topicId ?? "")) ? targetNote.bookCitations : [...targetNote.bookCitations, {
			id: createVaultEntityId("cite"),
			...params.citation
		}];
		const updated = {
			...targetNote,
			content: nextContent,
			tags: mergeTagsWithInlineContent(targetNote.tags, nextContent),
			bookCitations: nextCitations,
			updatedAt: now
		};
		setStudyNotes((prev) => {
			const next = prev.some((n) => n.id === updated.id) ? prev.map((n) => n.id === updated.id ? updated : n) : [updated, ...prev];
			studyNotesRef.current = next;
			return next;
		});
		saveStudyNote(updated);
		return updated;
	}, [handleOpenOrCreateDailyStudyNote]);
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
		studyNotebooks,
		setStudyNotebooks,
		studyNotebooksRef,
		studyNoteFolders,
		setStudyNoteFolders,
		studyNoteFoldersRef,
		studyNotes,
		setStudyNotes,
		studyNotesRef,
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
		persistBookMetadataDraft,
		handleSaveStudyNotebook,
		handleDeleteStudyNotebook,
		handleSaveStudyNoteFolder,
		handleDeleteStudyNoteFolder,
		handleSaveStudyNoteImmediate,
		handleScheduleStudyNoteAutosave,
		handleDeleteStudyNote,
		handleOpenOrCreateDailyStudyNote,
		handleImportStudyVaultBatch,
		handleSendSnippetToStudyNote
	};
}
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
					const { indexBookFullTextOffline } = await import("./pdfReaderEngine-BdR4T8nK.js");
					return { indexBookFullTextOffline };
				}, __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13]));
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
					const { indexBookFullTextOffline } = await import("./pdfReaderEngine-BdR4T8nK.js");
					return { indexBookFullTextOffline };
				}, __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13]));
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
						const { indexBookFullTextOffline } = await import("./pdfReaderEngine-BdR4T8nK.js");
						return { indexBookFullTextOffline };
					}, __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13]));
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
function useRelinkAndRestore({ loading, books, setBooks, booksRef, allAnnotations, setAllAnnotations, allAnnotationsRef, cards, setCards, cardsRef, logs, setLogs, logsRef, studyNotebooksRef, setStudyNotebooks, studyNoteFoldersRef, setStudyNoteFolders, studyNotesRef, setStudyNotes, readerState, setReaderState, setReaderAnnotations, setActiveTab, setStorageInfo, missingPdfBookIds, autoBackupSettings, autoBackupSettingsRef, setAutoBackupSettings, getBookPdfSource, refreshStorageDiagnostics, persistBookMetadataDraft, resetIndexedPagesSnapshot, enqueueAutoIndexBooks, setLibraryStatusMessage, setJobAlert }) {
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
				const { deepScanPdfStructure } = await import("./pdfReaderEngine-BdR4T8nK.js");
				return { deepScanPdfStructure };
			}, __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13]));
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
				const updated = scanned.topics.length > 0 ? mergeRefreshedOutlineTopics(b, scanned.topics, scanned.usedPrintedToc ? "deep_scan" : "typography", scanned.coreStartPage, scanned.coreEndPage) : mergeDeepScannedTopics(b, scanned.sections);
				saveBookMeta(updated);
				return updated;
			}));
			setLibraryStatusMessage(`Deep scan mapped ${scanned.topics.length > 0 ? scanned.topics.filter(isActiveStudyTopic).length : scanned.sections.filter((s) => !s.excluded).length} sections offline${scanned.usedPrintedToc ? scanned.offsetDetection ? ` from printed TOC (Printed p.1 = PDF p.${scanned.offsetDetection.printedPage1PdfPage})` : " from printed TOC" : " from typography headings"}.`);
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
					const { analyzePdfStructure } = await import("./pdfReaderEngine-BdR4T8nK.js");
					return { analyzePdfStructure };
				}, __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13]));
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
			const { analyzePdfStructure } = await import("./pdfReaderEngine-BdR4T8nK.js");
			return { analyzePdfStructure };
		}, __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13]));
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
		if (targetBook?.nativeSafUri) clearNativePdfBookCache(targetBook.nativeSafUri);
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
				studyNotebooks: studyNotebooksRef?.current ?? [],
				studyNoteFolders: studyNoteFoldersRef?.current ?? [],
				studyNotes: studyNotesRef?.current ?? [],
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
		setAutoBackupSettings,
		studyNoteFoldersRef,
		studyNotebooksRef,
		studyNotesRef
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
			studyNotebooks: studyNotebooksRef?.current ?? [],
			studyNoteFolders: studyNoteFoldersRef?.current ?? [],
			studyNotes: studyNotesRef?.current ?? [],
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
		const nextStudyNotebooks = merged.studyNotebooks ?? [];
		const nextStudyNoteFolders = merged.studyNoteFolders ?? [];
		const nextStudyNotes = merged.studyNotes ?? [];
		booksRef.current = resolvedBooks;
		allAnnotationsRef.current = merged.annotations;
		cardsRef.current = merged.cards;
		logsRef.current = merged.logs;
		if (studyNotebooksRef) studyNotebooksRef.current = nextStudyNotebooks;
		if (studyNoteFoldersRef) studyNoteFoldersRef.current = nextStudyNoteFolders;
		if (studyNotesRef) studyNotesRef.current = nextStudyNotes;
		setBooks(resolvedBooks);
		setAllAnnotations(merged.annotations);
		setCards(merged.cards);
		setLogs(merged.logs);
		setStudyNotebooks?.(nextStudyNotebooks);
		setStudyNoteFolders?.(nextStudyNoteFolders);
		setStudyNotes?.(nextStudyNotes);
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
			const plan = matchIndexBackupBooksToLibrary(payload.searchIndex, booksRef.current);
			const restored = buildRestoredIndexEntries(plan, existingNumsByBook, mode === "replace" ? "overwrite" : "merge");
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
		setReaderState,
		setStudyNoteFolders,
		setStudyNotebooks,
		setStudyNotes,
		studyNoteFoldersRef,
		studyNotebooksRef,
		studyNotesRef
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
			const { buildFixedMetadataPdfFileName, embedMetadataIntoPdf, triggerWebPdfDownload } = await import("./pdfAnnotationWriter-Ddsk3zA5.js");
			return {
				buildFixedMetadataPdfFileName,
				embedMetadataIntoPdf,
				triggerWebPdfDownload
			};
		}, __vite__mapDeps([14,15,4,16,9]));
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
var RelatedBooksPanel = import_react.memo(({ book, topic, allBooks, annotationsByBook, cardsByBook, indexedPagesByBook, onOpenBook }) => {
	const lookup = (0, import_react.useMemo)(() => {
		const otherAnnotations = [];
		for (const [bId, list] of annotationsByBook.entries()) if (bId !== book.id) otherAnnotations.push(...list);
		const otherCards = [];
		for (const [bId, list] of cardsByBook.entries()) if (bId !== book.id && bId !== "manual") otherCards.push(...list);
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
			annotations: otherAnnotations,
			cards: otherCards,
			indexedPagesByBook,
			limit: 12
		});
	}, [
		book.id,
		topic,
		allBooks,
		annotationsByBook,
		cardsByBook,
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
	const [scopeMode, setScopeMode] = (0, import_react.useState)(() => getExploreViewSession().scopeMode);
	const [singleBookId, setSingleBookId] = (0, import_react.useState)(() => getExploreViewSession().singleBookId);
	const [multiBookIds, setMultiBookIds] = (0, import_react.useState)(() => getExploreViewSession().multiBookIds);
	const [statusFilter, setStatusFilter] = (0, import_react.useState)(() => getExploreViewSession().statusFilter);
	const [query, setQuery] = (0, import_react.useState)(() => getExploreViewSession().query);
	const deferredQuery = (0, import_react.useDeferredValue)(query);
	const [shuffleSeed, setShuffleSeed] = (0, import_react.useState)(0);
	const [randomSeed, setRandomSeed] = (0, import_react.useState)(1);
	const [excludeRandomKeys, setExcludeRandomKeys] = (0, import_react.useState)(() => /* @__PURE__ */ new Set());
	const [showAllMatching, setShowAllMatching] = (0, import_react.useState)(() => getExploreViewSession().showAllMatching);
	const [visibleLimit, setVisibleLimit] = (0, import_react.useState)(() => getExploreViewSession().visibleLimit);
	const [expandedRelatedTopicKey, setExpandedRelatedTopicKey] = (0, import_react.useState)(null);
	const annotationsByBook = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const ann of allAnnotations) {
			let bucket = map.get(ann.bookId);
			if (!bucket) {
				bucket = [];
				map.set(ann.bookId, bucket);
			}
			bucket.push(ann);
		}
		return map;
	}, [allAnnotations]);
	const cardsByBook = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const card of allCards) {
			let bucket = map.get(card.bookId);
			if (!bucket) {
				bucket = [];
				map.set(card.bookId, bucket);
			}
			bucket.push(card);
		}
		return map;
	}, [allCards]);
	(0, import_react.useEffect)(() => {
		updateExploreViewSession({
			scopeMode,
			singleBookId,
			multiBookIds,
			statusFilter,
			query,
			showAllMatching,
			visibleLimit
		});
	}, [
		scopeMode,
		singleBookId,
		multiBookIds,
		statusFilter,
		query,
		showAllMatching,
		visibleLimit
	]);
	(0, import_react.useEffect)(() => attachWindowScrollPreservation(() => getExploreViewSession().scrollY, (scrollY) => updateExploreViewSession({ scrollY })), []);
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
			topic: findTopicForPage(recent.topics, page) ?? recent.topics.find((t) => !t.excluded && !t.isContainerNode),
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
		for (const b of books) map.set(b.id, b.topics.filter((t) => !t.excluded && !t.isContainerNode).length);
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
										annotationsByBook,
										cardsByBook,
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
var LibraryView = (0, import_react.lazy)(() => __vitePreload(() => import("./LibraryView-BcQWKVD6.js").then((m) => ({ default: m.LibraryView })), __vite__mapDeps([17,4,18,19,8,5,20,21,22,23,24])));
var NotebookView = (0, import_react.lazy)(() => __vitePreload(() => import("./NotebookView-DrcZRdKT.js").then((m) => ({ default: m.NotebookView })), __vite__mapDeps([25,4,18,19,26,5,6,7,27,28,29,30,13,3,24,23,31,21,32,33,34,22])));
var ReviewView = (0, import_react.lazy)(() => __vitePreload(() => import("./ReviewView-CGp3U4eo.js").then((m) => ({ default: m.ReviewView })), __vite__mapDeps([35,4,18,19,5,21,36,11,10,30,13,29,3,37,38,39,6,7,34,32,33])));
var PdfReaderView = (0, import_react.lazy)(() => __vitePreload(() => import("./PdfReaderView-BcfBXG5o.js").then((m) => ({ default: m.PdfReaderView })), __vite__mapDeps([40,4,18,19,41,1,2,3,5,6,7,8,9,10,11,12,13,27,21,16,42,43,44,26,37,30,29,34,22,23,31,32,33,20])));
var GlobalSearchModal = (0, import_react.lazy)(() => __vitePreload(() => import("./GlobalSearchModal-CN-ssJtz.js").then((m) => ({ default: m.GlobalSearchModal })), __vite__mapDeps([45,4,18,19,28,26,5,29,11,10,6,7,21,22,23,34,46,39,3])));
var BackupRestoreModal = (0, import_react.lazy)(() => __vitePreload(() => import("./BackupRestoreModal-DS0FWRDg.js").then((m) => ({ default: m.BackupRestoreModal })), __vite__mapDeps([47,4,18,19,48,43,10,32,5,11,42,21,22,23,34,6,7])));
var BookMetadataModal = (0, import_react.lazy)(() => __vitePreload(() => import("./BookMetadataModal-jLIqZlGw.js").then((m) => ({ default: m.BookMetadataModal })), __vite__mapDeps([49,4,18,19,8,21,22,23,34])));
var DeleteBookModal = (0, import_react.lazy)(() => __vitePreload(() => import("./DeleteBookModal-oyosEbts.js").then((m) => ({ default: m.DeleteBookModal })), __vite__mapDeps([50,4,18,19,21,22,23])));
var JobAlertModal = (0, import_react.lazy)(() => __vitePreload(() => import("./JobAlertModal-CksHXVb0.js").then((m) => ({ default: m.JobAlertModal })), __vite__mapDeps([51,4,18,19,21,22,23,27])));
var WorkspacePreferencesDrawer = (0, import_react.lazy)(() => __vitePreload(() => import("./WorkspacePreferencesDrawer-oGYVzh7l.js").then((m) => ({ default: m.WorkspacePreferencesDrawer })), __vite__mapDeps([52,4,18,19,21,22,23,34,36,32,33,13,7,29])));
var SmartClozeComposerModal = (0, import_react.lazy)(() => __vitePreload(() => import("./SmartClozeComposerModal-CG1sGdJ5.js").then((m) => ({ default: m.SmartClozeComposerModal })), __vite__mapDeps([53,4,18,19,38,39,30,13,29,3,37,21,22,23,34])));
var SendToStudyNoteModal = (0, import_react.lazy)(() => __vitePreload(() => import("./SendToStudyNoteModal-Be9Nu0Vh.js").then((m) => ({ default: m.SendToStudyNoteModal })), __vite__mapDeps([54,4,18,19,26,5,28,29,21,22,23,34])));
var FirstRunSetupView = (0, import_react.lazy)(() => __vitePreload(() => import("./FirstRunSetupView-zl7ALlGB.js").then((m) => ({ default: m.FirstRunSetupView })), __vite__mapDeps([55,4,18,19,41,56,48,43,10,32,5,6,7])));
var BookAbbreviationsModal = (0, import_react.lazy)(() => __vitePreload(() => import("./BookAbbreviationsModal-BcLQZV-D.js").then((m) => ({ default: m.BookAbbreviationsModal })), __vite__mapDeps([57,4,18,19,1,2,3,5,6,7,8,9,10,11,12,13,21,22,23,34])));
var TocEditorModal = (0, import_react.lazy)(() => __vitePreload(() => import("./TocEditorModal-CsTw8nZe.js").then((m) => ({ default: m.TocEditorModal })), __vite__mapDeps([58,4,18,19,1,2,3,5,6,7,8,9,10,11,12,13,21,22,23,34])));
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
	const [sendToNotePayload, setSendToNotePayload] = (0, import_react.useState)(null);
	const [abbreviationsModalBookId, setAbbreviationsModalBookId] = (0, import_react.useState)(null);
	const [tocEditorBookId, setTocEditorBookId] = (0, import_react.useState)(null);
	const [pendingStudyNoteId, setPendingStudyNoteId] = (0, import_react.useState)(null);
	const [isMobileNoteFocused, setIsMobileNoteFocused] = (0, import_react.useState)(false);
	const [isNoteSpeechDockActive, setIsNoteSpeechDockActive] = (0, import_react.useState)(false);
	const [globalSpeech, setGlobalSpeech] = (0, import_react.useState)(() => getGlobalSpeechStateSnapshot());
	(0, import_react.useEffect)(() => subscribeGlobalSpeechState(setGlobalSpeech), []);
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
		const matchedTopic = matchedBook.topics.find((t) => t.id === smartClozeSeed.topicId) ?? matchedBook.topics.find((t) => smartClozeSeed.pageNumber >= t.startPage && smartClozeSeed.pageNumber <= t.endPage && !t.excluded && !t.isContainerNode);
		return {
			...smartClozeSeed,
			contextBreadcrumb: smartClozeSeed.contextBreadcrumb ?? matchedTopic?.contextBreadcrumb
		};
	}, [smartClozeSeed, workspace.books]);
	const abbreviationsModalBook = (0, import_react.useMemo)(() => abbreviationsModalBookId ? workspace.books.find((b) => b.id === abbreviationsModalBookId) ?? null : null, [abbreviationsModalBookId, workspace.books]);
	const tocEditorBook = (0, import_react.useMemo)(() => tocEditorBookId ? workspace.books.find((b) => b.id === tocEditorBookId) ?? null : null, [tocEditorBookId, workspace.books]);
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
		studyNotebooksRef: workspace.studyNotebooksRef,
		setStudyNotebooks: workspace.setStudyNotebooks,
		studyNoteFoldersRef: workspace.studyNoteFoldersRef,
		setStudyNoteFolders: workspace.setStudyNoteFolders,
		studyNotesRef: workspace.studyNotesRef,
		setStudyNotes: workspace.setStudyNotes,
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
	const handleCloseSendToNote = (0, import_react.useCallback)(() => setSendToNotePayload(null), []);
	const handleDismissJobAlert = (0, import_react.useCallback)(() => setJobAlert(null), []);
	const handleRequestLoadIndexedPages = (0, import_react.useCallback)(() => void indexing.hydrateIndexedPages(false), [indexing.hydrateIndexedPages]);
	const handleEditBookInfo = (0, import_react.useCallback)((bookId) => relink.setEditingBookInfoId(bookId), [relink.setEditingBookInfoId]);
	const handleOpenTocEditor = (0, import_react.useCallback)((bookId) => setTocEditorBookId(bookId), []);
	const handleCloseTocEditor = (0, import_react.useCallback)(() => setTocEditorBookId(null), []);
	const handleOpenBookAbbreviations = (0, import_react.useCallback)((bookId) => setAbbreviationsModalBookId(bookId), []);
	const handleCloseBookAbbreviations = (0, import_react.useCallback)(() => setAbbreviationsModalBookId(null), []);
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
	const handleOpenStudyNoteFromSearch = (0, import_react.useCallback)((noteId) => {
		workspace.setReaderState(null);
		updateNotebookViewSession({
			mode: "notes",
			activeNoteId: noteId,
			mobilePane: "editor"
		});
		setPendingStudyNoteId(noteId);
		setActiveTab("notebook");
	}, [workspace.setReaderState]);
	const handleJumpToSourceFromReview = (0, import_react.useCallback)((bookId, pageNumber, topicId) => {
		if (bookId === "__study_note__" && topicId) {
			handleOpenStudyNoteFromSearch(topicId);
			return;
		}
		workspace.handleOpenBook(bookId, pageNumber, topicId);
	}, [workspace.handleOpenBook, handleOpenStudyNoteFromSearch]);
	const handleSendEntryToStudyNote = (0, import_react.useCallback)((entry) => {
		setSendToNotePayload({
			bookId: entry.bookId,
			bookTitle: entry.bookTitle,
			pageNumber: entry.pageNumber,
			topicId: entry.topicId,
			topicTitle: entry.chapterTitle,
			excerpt: entry.excerpt,
			existingNoteText: entry.noteText
		});
	}, []);
	const handleCommitSendToStudyNote = (0, import_react.useCallback)((params) => {
		const targetNote = workspace.handleSendSnippetToStudyNote(params);
		if (!targetNote) return;
		addToast({
			tone: "success",
			message: `Added citation to "${targetNote.title}".`
		});
		if (params.openNoteAfter) handleOpenStudyNoteFromSearch(targetNote.id);
	}, [
		workspace.handleSendSnippetToStudyNote,
		addToast,
		handleOpenStudyNoteFromSearch
	]);
	const handleClearPendingStudyNoteId = (0, import_react.useCallback)(() => setPendingStudyNoteId(null), []);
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
					className: `${activeTab === "notebook" && isMobileNoteFocused ? "hidden lg:block " : ""}sticky top-0 z-30 pt-safe bg-white/95 dark:bg-[#0E1217]/95 eink:bg-white eink-dark:bg-black backdrop-blur-md rounded-b-2xl border-b border-slate-200/80 dark:border-[#1E252D] eink:border-b-[1.5px] eink:border-black eink-dark:border-b-[1.5px] eink-dark:border-white overflow-hidden`,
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
									libraryStatusMessage,
									missingPdfBookIds: workspace.missingPdfBookIds,
									savedTextbookFolderName: relink.savedTextbookFolder?.folderName ?? null,
									indexedCountsByBook: workspace.indexedCountsByBook,
									indexingBookId: indexing.indexingBookId,
									indexingProgressLabel: indexing.indexingProgressLabel,
									onEditBookInfo: handleEditBookInfo,
									onOpenTocEditor: handleOpenTocEditor,
									onOpenBookAbbreviations: handleOpenBookAbbreviations,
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
									studyNotebooks: workspace.studyNotebooks,
									studyNoteFolders: workspace.studyNoteFolders,
									studyNotes: workspace.studyNotes,
									displayTheme: workspace.displayTheme,
									readerHandedness: workspace.readerHandedness,
									speechPreferences: workspace.speechPreferences,
									onUpdateSpeechPreferences: workspace.handleChangeSpeechPreferences,
									onNoteSpeechDockActiveChange: setIsNoteSpeechDockActive,
									externalActiveNoteId: pendingStudyNoteId,
									onClearExternalActiveNoteId: handleClearPendingStudyNoteId,
									onMobileFullScreenChange: setIsMobileNoteFocused,
									onSaveStudyNotebook: workspace.handleSaveStudyNotebook,
									onDeleteStudyNotebook: workspace.handleDeleteStudyNotebook,
									onSaveStudyNoteFolder: workspace.handleSaveStudyNoteFolder,
									onDeleteStudyNoteFolder: workspace.handleDeleteStudyNoteFolder,
									onSaveStudyNoteImmediate: workspace.handleSaveStudyNoteImmediate,
									onScheduleStudyNoteAutosave: workspace.handleScheduleStudyNoteAutosave,
									onDeleteStudyNote: workspace.handleDeleteStudyNote,
									onOpenOrCreateDailyStudyNote: workspace.handleOpenOrCreateDailyStudyNote,
									onImportStudyVault: workspace.handleImportStudyVaultBatch,
									onCreateFlashcardFromNote: setSmartClozeSeed,
									onSendEntryToStudyNote: handleSendEntryToStudyNote,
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
									shortcutsDisabled: Boolean(workspace.activeReaderBook) || showGlobalSearch || showBackupModal || Boolean(smartClozeSeed) || Boolean(sendToNotePayload) || Boolean(relink.deletingBookId) || Boolean(relink.activeMetadataModalBook) || Boolean(abbreviationsModalBookId) || Boolean(tocEditorBookId) || showPreferencesDrawer || Boolean(jobAlert),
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
				!workspace.activeReaderBook && !(activeTab === "notebook" && isMobileNoteFocused) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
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
						onGetPdfSource: workspace.getBookPdfSource,
						onPassivePageIndexed: workspace.handlePassivePageIndexed,
						onJobError: handleJobErrorCallback,
						onSendToStudyNote: setSendToNotePayload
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
						studyNotes: workspace.studyNotes,
						studyNotebooks: workspace.studyNotebooks,
						indexedCountsByBook: workspace.indexedCountsByBook,
						indexingActive: Boolean(indexing.indexingBookId),
						indexingProgressLabel: indexing.indexingProgressLabel,
						onRequestIndexRemaining: indexing.handleIndexRemainingBooksOffline,
						getBookPdfSource: workspace.getBookPdfSource,
						onClose: handleCloseGlobalSearch,
						onOpenLocation: handleOpenLocationFromSearch,
						onOpenReview: handleOpenReviewFromSearch,
						onOpenStudyNote: handleOpenStudyNoteFromSearch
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
						studyNotebooks: workspace.studyNotebooks,
						studyNoteFolders: workspace.studyNoteFolders,
						studyNotes: workspace.studyNotes,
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
			Boolean(sendToNotePayload) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScopedErrorBoundary, {
				scopeLabel: "Send to Study Note",
				resetKey: `${sendToNotePayload?.bookId ?? ""}-${sendToNotePayload?.pageNumber ?? 0}`,
				exitLabel: "Close",
				onExit: handleCloseSendToNote,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
					fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModalLoadingFallback, {}),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SendToStudyNoteModal, {
						open: Boolean(sendToNotePayload),
						payload: sendToNotePayload,
						notes: workspace.studyNotes,
						notebooks: workspace.studyNotebooks,
						onClose: handleCloseSendToNote,
						onCommit: handleCommitSendToStudyNote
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
			Boolean(tocEditorBook) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScopedErrorBoundary, {
				scopeLabel: "TOC Editor",
				resetKey: tocEditorBook?.id ?? "toc-edit",
				exitLabel: "Close TOC Editor",
				onExit: handleCloseTocEditor,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
					fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModalLoadingFallback, {}),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TocEditorModal, {
						open: Boolean(tocEditorBook),
						book: tocEditorBook,
						onGetPdfSource: workspace.getBookPdfSource,
						onApplyBook: workspace.handleUpdateBook,
						onNotify: addToast,
						onClose: handleCloseTocEditor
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
			!workspace.activeReaderBook && !workspace.needsFirstRunSetup && globalSpeech.active && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				"data-testid": "global-speech-mini-player",
				role: "region",
				"aria-label": "Read aloud playback controls",
				className: `${activeTab === "notebook" && (isMobileNoteFocused || isNoteSpeechDockActive) ? "hidden" : "flex"} fixed right-3 left-3 md:left-auto md:max-w-sm z-40 px-3 py-1.5 rounded-2xl bg-white/95 dark:bg-[#14191F]/95 eink:bg-white eink-dark:bg-black backdrop-blur-md border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white shadow-lg items-center justify-between gap-2 vade-popover-in ${!indexing.autoIndexDismissed && (indexing.autoIndexActiveBookId || indexing.autoIndexQueue.length > 0) ? "bottom-[calc(132px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] md:bottom-[76px]" : "bottom-[calc(68px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] md:bottom-4"}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex items-center gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${globalSpeech.status === "playing" ? "bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white text-white eink-dark:text-black" : "bg-slate-100 dark:bg-[#1D252F] eink:bg-neutral-200 eink-dark:bg-neutral-800 text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {
							className: "w-4 h-4",
							"aria-hidden": "true"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate",
							children: globalSpeech.title || "Read Aloud"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
							children: [
								globalSpeech.status === "paused" ? "Paused" : "Speaking",
								globalSpeech.subtitle ? ` · ${globalSpeech.subtitle}` : "",
								globalSpeech.pageNumber ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono-num",
									children: [" · p. ", globalSpeech.pageNumber]
								}) : null
							]
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1 shrink-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": "global-speech-toggle-btn",
							"aria-label": globalSpeech.status === "paused" ? "Resume speech" : "Pause speech",
							onClick: globalSpeech.togglePause,
							className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900",
							children: globalSpeech.status === "paused" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {
								className: "w-4 h-4",
								"aria-hidden": "true"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, {
								className: "w-4 h-4",
								"aria-hidden": "true"
							})
						}),
						globalSpeech.canSkipNext && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": "global-speech-next-btn",
							"aria-label": "Skip to next sentence",
							onClick: globalSpeech.skipNext,
							className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkipForward, {
								className: "w-4 h-4",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": "global-speech-stop-btn",
							"aria-label": "Stop read aloud",
							onClick: globalSpeech.stop,
							className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 eink:text-black eink-dark:text-white",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
								className: "w-4 h-4",
								"aria-hidden": "true"
							})
						})
					]
				})]
			}),
			!workspace.activeReaderBook && !workspace.needsFirstRunSetup && !indexing.autoIndexDismissed && (indexing.autoIndexActiveBookId || indexing.autoIndexQueue.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				"data-testid": "quiet-auto-index-bar",
				role: "status",
				"aria-live": "polite",
				className: `${activeTab === "notebook" && isMobileNoteFocused ? "hidden lg:flex" : "flex"} fixed bottom-[calc(68px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] md:bottom-4 right-3 left-3 md:left-auto md:max-w-sm z-40 px-3.5 py-2.5 rounded-2xl bg-white/95 dark:bg-[#14191F]/95 eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white shadow-lg items-center justify-between gap-2.5`,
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
				hasBottomNav: !workspace.activeReaderBook && !workspace.needsFirstRunSetup && !workspace.loading && !(activeTab === "notebook" && isMobileNoteFocused),
				hasAutoIndexBar: !workspace.activeReaderBook && !workspace.needsFirstRunSetup && !(activeTab === "notebook" && isMobileNoteFocused) && (globalSpeech.active || !indexing.autoIndexDismissed && Boolean(indexing.autoIndexActiveBookId || indexing.autoIndexQueue.length > 0))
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
