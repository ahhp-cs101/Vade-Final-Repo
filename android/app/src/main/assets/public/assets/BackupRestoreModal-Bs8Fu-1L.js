import { r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { i as require_react, t as require_jsx_runtime } from "./react-vendor-EPqYEHRJ.js";
import { A as SearchCheck, Jt as Database, Nt as FolderSync, Ot as HardDrive, Pt as FolderSearch, S as Square, d as TriangleAlert, f as Trash2, on as CircleCheck, qt as Download, r as X, s as Upload, sn as CircleAlert } from "./ui-vendor-CY2dek4P.js";
import { a as parseAndValidateVadeBackupInput, c as streamSerializeVadeBackupToSink, d as matchIndexBackupBooksToLibrary, f as parseIndexBackupInput, i as parseAndValidateVadeBackup, m as triggerWebBinaryDownload, n as formatBackupTimestampSlug, o as serializeLightweightSyncPackage, p as streamEncodeIndexBackupToSink, r as mergeVadeBackup, s as streamSerializeVadeBackupToGzipSink, t as buildVadeBackupPayload, u as estimateIndexBackupBytes } from "./backupRestore-BC5Q-iq8.js";
import { l as formatFileSize } from "./topicEngine-DOO-oYna.js";
import { P as getIndexedPagesForBook, b as getAllCardImageBlobs, w as getAllNoteMediaBlobs } from "./vadeStorage-DfRNnXYg.js";
import { t as blobToDataUrl } from "./cardImageCodec-B2cUNiXE.js";
import { p as loadSpeechPreferences } from "./speechPreferences-DyIPaLSp.js";
import { t as useBackHandler } from "./backNavigation-Dy65qZnq.js";
import { t as useDialogFocus } from "./focusManagement-CwK6rY44.js";
import { n as useScrollLock } from "./scrollLock-DQ9Cnjho.js";
import { n as useKeyboardViewport } from "./keyboardViewport-CfAlrmqE.js";
import { c as isUserCancelledSafError, l as openNativeChunkedWriteSession, s as isNativeAndroid, u as pickBackupBytesViaNativeSaf } from "./nativeSafBridge-Cyzr51NX.js";
// src/lib/syncProvider.ts
/**
* Cross-Device Incremental Sync Engine (WebDAV + Sync Folder Manifest).
*
* Uses deterministic updatedAt timestamps + SHA-style FNV-1a checksums to sync
* Vade lightweight payloads (annotations, flashcards, study notes, logs, book metadata)
* incrementally without bundling gigabytes of PDF binaries.
*/
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var SYNC_CONFIG_STORAGE_KEY = "vade_sync_provider_config_v1";
var DEFAULT_SYNC_CONFIG = {
	mode: "none",
	endpointUrl: "",
	username: "",
	password: "",
	rememberCredentials: false,
	conflictStrategy: "prefer_newest"
};
function sanitizeConflictStrategy(raw) {
	if (raw === "prefer_local" || raw === "prefer_remote") return raw;
	return "prefer_newest";
}
function loadSyncProviderConfig() {
	try {
		const raw = localStorage.getItem(SYNC_CONFIG_STORAGE_KEY);
		if (!raw) return { ...DEFAULT_SYNC_CONFIG };
		const parsed = JSON.parse(raw);
		return {
			mode: parsed.mode === "webdav" ? "webdav" : "none",
			endpointUrl: typeof parsed.endpointUrl === "string" ? parsed.endpointUrl.trim() : "",
			username: typeof parsed.username === "string" ? parsed.username : "",
			password: parsed.rememberCredentials && typeof parsed.password === "string" ? parsed.password : "",
			rememberCredentials: Boolean(parsed.rememberCredentials),
			conflictStrategy: sanitizeConflictStrategy(parsed.conflictStrategy),
			lastSyncedAt: typeof parsed.lastSyncedAt === "number" ? parsed.lastSyncedAt : void 0,
			lastSyncChecksum: typeof parsed.lastSyncChecksum === "string" ? parsed.lastSyncChecksum : void 0,
			lastSyncError: typeof parsed.lastSyncError === "string" ? parsed.lastSyncError : void 0
		};
	} catch {
		return { ...DEFAULT_SYNC_CONFIG };
	}
}
function saveSyncProviderConfig(config) {
	const sanitized = {
		...config,
		endpointUrl: config.endpointUrl.trim(),
		password: config.rememberCredentials ? config.password : "",
		conflictStrategy: sanitizeConflictStrategy(config.conflictStrategy)
	};
	try {
		localStorage.setItem(SYNC_CONFIG_STORAGE_KEY, JSON.stringify(sanitized));
	} catch {}
	return sanitized;
}
function getOrCreateDeviceId() {
	const key = "vade_sync_device_id";
	try {
		const existing = localStorage.getItem(key);
		if (existing) return existing;
		const created = `dev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
		localStorage.setItem(key, created);
		return created;
	} catch {
		return "dev_local";
	}
}
/**
* Computes a fast deterministic 64-bit hex digest (dual FNV-1a) for sync diffing.
*/
function computeSyncChecksum(payloadText) {
	let h1 = 0x811c9dc5;
	let h2 = 0x9e3779b1;
	for (let i = 0; i < payloadText.length; i++) {
		const c = payloadText.charCodeAt(i);
		h1 ^= c;
		h1 = Math.imul(h1, 16777619);
		h2 ^= c ^ i & 255;
		h2 = Math.imul(h2, 0x85ebca6b);
	}
	return `${(h1 >>> 0).toString(16).padStart(8, "0")}${(h2 >>> 0).toString(16).padStart(8, "0")}`;
}
function buildSyncManifest(payload, serializedJson) {
	return {
		version: 1,
		deviceId: getOrCreateDeviceId(),
		updatedAt: Date.now(),
		checksum: computeSyncChecksum(serializedJson),
		counts: {
			books: payload.books.length,
			annotations: payload.annotations.length,
			cards: payload.cards.length,
			logs: payload.logs.length,
			studyNotes: payload.studyNotes?.length ?? 0
		}
	};
}
function buildAuthHeaders(config) {
	const headers = {};
	if (config.username.trim() || config.password) {
		const raw = `${config.username}:${config.password}`;
		headers.Authorization = `Basic ${typeof btoa === "function" ? btoa(unescape(encodeURIComponent(raw))) : Buffer.from(raw, "utf8").toString("base64")}`;
	}
	return headers;
}
function validateSyncEndpointUrl(rawUrl) {
	const trimmed = rawUrl.trim();
	if (!trimmed) throw new Error("Enter a valid HTTPS WebDAV URL (for example, your Nextcloud or Syncthing folder URL).");
	let parsed;
	try {
		parsed = new URL(trimmed);
	} catch {
		throw new Error("Sync endpoint must be a valid URL starting with https:// or http://localhost.");
	}
	const isLocal = parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
	if (parsed.protocol !== "https:" && !(parsed.protocol === "http:" && isLocal)) throw new Error("For security, remote WebDAV sync endpoints must use HTTPS.");
	return parsed.toString().replace(/\/+$/, "");
}
function stableEntitySignature(item) {
	try {
		if (!item || typeof item !== "object") return String(item);
		const obj = item;
		const sorted = {};
		for (const key of Object.keys(obj).sort()) {
			if (key === "nativeSafUri" || key === "nativeSafWritable" || key === "unsavedAnnotationCount") continue;
			sorted[key] = obj[key];
		}
		return JSON.stringify(sorted);
	} catch {
		return "";
	}
}
function mergeEntityCollection(opts) {
	const { entityType, localItems, remoteItems, getTimestamp, getLabel, strategy, lastSyncedAt, preserveLocalFields, summary } = opts;
	const map = new Map(localItems.map((item) => [item.id, item]));
	for (const remoteItem of remoteItems) {
		const localItem = map.get(remoteItem.id);
		if (!localItem) {
			map.set(remoteItem.id, remoteItem);
			summary.addedCount += 1;
			continue;
		}
		if (stableEntitySignature(localItem) === stableEntitySignature(remoteItem)) {
			summary.unchangedCount += 1;
			continue;
		}
		const localTs = getTimestamp(localItem);
		const remoteTs = getTimestamp(remoteItem);
		let winnerSide;
		if (strategy === "prefer_local") winnerSide = "local";
		else if (strategy === "prefer_remote") winnerSide = "remote";
		else winnerSide = remoteTs >= localTs ? "remote" : "local";
		if (typeof lastSyncedAt === "number" && lastSyncedAt > 0 && localTs > lastSyncedAt && remoteTs > lastSyncedAt || localTs === remoteTs) summary.conflicts.push({
			entityType,
			id: remoteItem.id,
			label: getLabel(winnerSide === "remote" ? remoteItem : localItem),
			localUpdatedAt: localTs,
			remoteUpdatedAt: remoteTs,
			resolution: winnerSide
		});
		const chosen = winnerSide === "remote" ? remoteItem : localItem;
		map.set(remoteItem.id, preserveLocalFields ? preserveLocalFields(localItem, chosen) : chosen);
		if (winnerSide === "remote") summary.updatedCount += 1;
		else summary.unchangedCount += 1;
	}
	return Array.from(map.values());
}
/**
* Performs a deterministic, per-entity sync merge across notes, folders, notebooks,
* highlights/annotations, flashcards, reading logs, and textbook metadata without
* overwriting non-conflicting edits from either device.
*/
function mergeVadePayloadsWithConflicts(local, remote, strategy = "prefer_newest", lastSyncedAt) {
	const summary = {
		addedCount: 0,
		updatedCount: 0,
		unchangedCount: 0,
		conflictCount: 0,
		conflicts: []
	};
	const baseMerged = mergeVadeBackup(local, remote, "merge");
	const books = mergeEntityCollection({
		entityType: "book",
		localItems: local.books,
		remoteItems: remote.books,
		getTimestamp: (b) => b.lastOpenedAt ?? b.addedAt ?? 0,
		getLabel: (b) => b.title || b.fileName || b.id,
		strategy,
		lastSyncedAt,
		preserveLocalFields: (localBook, winner) => localBook.nativeSafUri ? {
			...winner,
			nativeSafUri: localBook.nativeSafUri,
			nativeSafWritable: localBook.nativeSafWritable
		} : winner,
		summary
	});
	const annotations = mergeEntityCollection({
		entityType: "annotation",
		localItems: local.annotations,
		remoteItems: remote.annotations,
		getTimestamp: (a) => a.updatedAt ?? a.createdAt ?? 0,
		getLabel: (a) => (a.noteText || a.selectedText || `Page ${a.pageNumber}`).slice(0, 60),
		strategy,
		lastSyncedAt,
		summary
	});
	const cards = mergeEntityCollection({
		entityType: "card",
		localItems: local.cards,
		remoteItems: remote.cards,
		getTimestamp: (c) => c.lastReviewedAt ?? c.createdAt ?? 0,
		getLabel: (c) => (c.front || c.id).slice(0, 60),
		strategy,
		lastSyncedAt,
		summary
	});
	const logs = mergeEntityCollection({
		entityType: "log",
		localItems: local.logs,
		remoteItems: remote.logs,
		getTimestamp: (l) => l.completedAt ?? 0,
		getLabel: (l) => `${l.topicTitle || l.bookTitle} (${l.pageRange})`,
		strategy,
		lastSyncedAt,
		summary
	});
	const studyNotebooks = mergeEntityCollection({
		entityType: "notebook",
		localItems: local.studyNotebooks ?? [],
		remoteItems: remote.studyNotebooks ?? [],
		getTimestamp: (nb) => nb.updatedAt ?? nb.createdAt ?? 0,
		getLabel: (nb) => nb.name || nb.id,
		strategy,
		lastSyncedAt,
		summary
	});
	const studyNoteFolders = mergeEntityCollection({
		entityType: "folder",
		localItems: local.studyNoteFolders ?? [],
		remoteItems: remote.studyNoteFolders ?? [],
		getTimestamp: (f) => f.updatedAt ?? f.createdAt ?? 0,
		getLabel: (f) => f.name || f.id,
		strategy,
		lastSyncedAt,
		summary
	});
	const studyNotes = mergeEntityCollection({
		entityType: "note",
		localItems: local.studyNotes ?? [],
		remoteItems: remote.studyNotes ?? [],
		getTimestamp: (n) => n.updatedAt ?? n.createdAt ?? 0,
		getLabel: (n) => n.title || n.id,
		strategy,
		lastSyncedAt,
		summary
	});
	summary.conflictCount = summary.conflicts.length;
	return {
		merged: buildVadeBackupPayload({
			...baseMerged,
			books,
			annotations,
			cards,
			logs,
			...studyNotebooks.length > 0 ? { studyNotebooks } : {},
			...studyNoteFolders.length > 0 ? { studyNoteFolders } : {},
			...studyNotes.length > 0 ? { studyNotes } : {}
		}),
		summary
	};
}
/**
* Performs an incremental pull -> checksum compare -> per-entity timestamp merge -> push cycle
* against a user-configured WebDAV endpoint (`vade-sync.json` + `vade-sync-manifest.json`).
*/
async function runWebDavIncrementalSync(config, localPayload, fetchImpl = fetch) {
	try {
		const baseUrl = validateSyncEndpointUrl(config.endpointUrl);
		const headers = buildAuthHeaders(config);
		const dataUrl = `${baseUrl}/vade-sync.json`;
		const manifestUrl = `${baseUrl}/vade-sync-manifest.json`;
		const strategy = sanitizeConflictStrategy(config.conflictStrategy);
		const localChecksum = computeSyncChecksum(serializeLightweightSyncPackage(localPayload));
		let remoteManifest = null;
		try {
			const mRes = await fetchImpl(manifestUrl, {
				method: "GET",
				headers
			});
			if (mRes.ok) remoteManifest = await mRes.json();
		} catch {}
		if (remoteManifest && remoteManifest.checksum === localChecksum) return {
			ok: true,
			action: "up_to_date",
			message: "Workspace is already in sync with remote folder.",
			checksum: localChecksum,
			syncedAt: Date.now()
		};
		let finalPayload = localPayload;
		let mergeSummary;
		let mergedFromRemote = false;
		const getRes = await fetchImpl(dataUrl, {
			method: "GET",
			headers
		});
		if (getRes.ok) {
			const remoteText = await getRes.text();
			if (remoteText.trim().length > 0) {
				const mergeResult = mergeVadePayloadsWithConflicts(localPayload, parseAndValidateVadeBackup(remoteText), strategy, config.lastSyncedAt);
				finalPayload = mergeResult.merged;
				mergeSummary = mergeResult.summary;
				mergedFromRemote = true;
			}
		} else if (getRes.status === 401 || getRes.status === 403) return {
			ok: false,
			action: "error",
			message: "WebDAV authentication failed. Check username and app password."
		};
		else if (getRes.status !== 404) return {
			ok: false,
			action: "error",
			message: `WebDAV returned HTTP ${getRes.status} while checking remote sync file.`
		};
		const outgoingJson = serializeLightweightSyncPackage(finalPayload);
		const outgoingManifest = buildSyncManifest(finalPayload, outgoingJson);
		const putDataRes = await fetchImpl(dataUrl, {
			method: "PUT",
			headers: {
				...headers,
				"Content-Type": "application/json"
			},
			body: outgoingJson
		});
		if (!putDataRes.ok) return {
			ok: false,
			action: "error",
			message: `Could not upload sync snapshot (HTTP ${putDataRes.status}).`
		};
		await fetchImpl(manifestUrl, {
			method: "PUT",
			headers: {
				...headers,
				"Content-Type": "application/json"
			},
			body: JSON.stringify(outgoingManifest)
		}).catch(() => void 0);
		const conflictNote = mergeSummary && mergeSummary.conflictCount > 0 ? ` · resolved ${mergeSummary.conflictCount} conflict${mergeSummary.conflictCount === 1 ? "" : "s"} (${strategy.replace("prefer_", "")})` : "";
		return {
			ok: true,
			action: mergedFromRemote ? "pulled_and_merged" : "pushed",
			message: mergedFromRemote ? `Synced & merged (${finalPayload.studyNotes?.length ?? 0} notes, ${finalPayload.cards.length} cards, ${finalPayload.annotations.length} highlights${conflictNote}).` : `Uploaded initial sync snapshot (${finalPayload.studyNotes?.length ?? 0} notes, ${finalPayload.cards.length} cards).`,
			mergedPayload: mergedFromRemote ? finalPayload : void 0,
			mergeSummary,
			checksum: outgoingManifest.checksum,
			syncedAt: outgoingManifest.updatedAt
		};
	} catch (err) {
		return {
			ok: false,
			action: "error",
			message: err instanceof Error ? err.message : "Incremental sync failed."
		};
	}
}
// src/components/BackupRestoreModal.tsx
var import_jsx_runtime = require_jsx_runtime();
var LAST_BACKUP_KEY = "vade_last_backup_at";
var FREQUENCY_OPTIONS = [
	{
		id: "session",
		label: "After sessions"
	},
	{
		id: "daily",
		label: "Daily"
	},
	{
		id: "weekly",
		label: "Weekly"
	}
];
function readStoredLastBackupAt() {
	try {
		const raw = localStorage.getItem(LAST_BACKUP_KEY);
		const parsed = raw ? Number(raw) : NaN;
		return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
	} catch {
		return null;
	}
}
function formatTimestamp(ms) {
	try {
		return new Date(ms).toLocaleString(void 0, {
			month: "short",
			day: "numeric",
			year: "numeric",
			hour: "2-digit",
			minute: "2-digit"
		});
	} catch {
		return new Date(ms).toISOString();
	}
}
var BackupRestoreModal = ({ open, initialTab = "sync", books, annotations, cards, logs, studyNotebooks = [], studyNoteFolders = [], studyNotes = [], noteMediaMeta = [], onClose, onRestoreBackup, onRestoreIndexBackup, autoBackupSettings, onChangeAutoBackupSettings, onPickAutoBackupFolder, onRunAutoBackupNow, storageHealth, savedTextbookFolderName, indexingBusy, indexingStatusLabel, vaultIndexing = false, onRefreshStorageHealth, onPurgeOrphanedImages, onIndexAllBooksOffline, onIndexSingleBook, onIndexStudyVault, onCancelIndexing, onClearSearchIndex, onAutoRelinkMissingPdfs, onJumpToLibraryForRelink }) => {
	const fileInputRef = (0, import_react.useRef)(null);
	const indexFileInputRef = (0, import_react.useRef)(null);
	const dialogRef = (0, import_react.useRef)(null);
	const [modalTab, setModalTab] = (0, import_react.useState)(initialTab);
	const [lastBackupAt, setLastBackupAt] = (0, import_react.useState)(() => readStoredLastBackupAt());
	const [includeSearchIndex, setIncludeSearchIndex] = (0, import_react.useState)(false);
	const [pendingPayload, setPendingPayload] = (0, import_react.useState)(null);
	const [pendingFileName, setPendingFileName] = (0, import_react.useState)("");
	const [restoreMode, setRestoreMode] = (0, import_react.useState)("merge");
	const [pendingIndexPayload, setPendingIndexPayload] = (0, import_react.useState)(null);
	const [pendingIndexFileName, setPendingIndexFileName] = (0, import_react.useState)("");
	const [indexRestoreMode, setIndexRestoreMode] = (0, import_react.useState)("merge");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [exportProgressLabel, setExportProgressLabel] = (0, import_react.useState)(null);
	const [indexProgressLabel, setIndexProgressLabel] = (0, import_react.useState)(null);
	const [errorMsg, setErrorMsg] = (0, import_react.useState)(null);
	const [successMsg, setSuccessMsg] = (0, import_react.useState)(null);
	const [syncConfig, setSyncConfig] = (0, import_react.useState)(() => loadSyncProviderConfig());
	const [syncBusy, setSyncBusy] = (0, import_react.useState)(false);
	const [lastSyncSummary, setLastSyncSummary] = (0, import_react.useState)(null);
	const handleRunWebDavSync = async () => {
		setErrorMsg(null);
		setSuccessMsg(null);
		setSyncBusy(true);
		try {
			const savedCfg = saveSyncProviderConfig({
				...syncConfig,
				mode: "webdav"
			});
			setSyncConfig(savedCfg);
			const result = await runWebDavIncrementalSync(savedCfg, buildVadeBackupPayload({
				books,
				annotations,
				cards,
				logs,
				studyNotebooks,
				studyNoteFolders,
				studyNotes,
				noteMediaMeta,
				speechCustomRules: loadSpeechPreferences().customPronunciations
			}));
			if (!result.ok) {
				const failedCfg = saveSyncProviderConfig({
					...savedCfg,
					lastSyncError: result.message
				});
				setSyncConfig(failedCfg);
				setErrorMsg(result.message);
				return;
			}
			if (result.mergeSummary) setLastSyncSummary(result.mergeSummary);
			if (result.mergedPayload) await onRestoreBackup(result.mergedPayload, "replace");
			const nextCfg = saveSyncProviderConfig({
				...savedCfg,
				lastSyncedAt: result.syncedAt ?? Date.now(),
				lastSyncChecksum: result.checksum,
				lastSyncError: void 0
			});
			setSyncConfig(nextCfg);
			setSuccessMsg(result.message);
		} finally {
			setSyncBusy(false);
		}
	};
	useScrollLock(open);
	useDialogFocus(open, { containerRef: dialogRef });
	const { isKeyboardOpen, bottomInset } = useKeyboardViewport();
	useBackHandler(() => {
		if (open) {
			if (busy) return true;
			onClose();
			return true;
		}
		return false;
	}, open, { dismissOnEscape: true });
	(0, import_react.useEffect)(() => {
		if (!open) {
			setPendingPayload(null);
			setPendingFileName("");
			setPendingIndexPayload(null);
			setPendingIndexFileName("");
			setErrorMsg(null);
			setSuccessMsg(null);
			setExportProgressLabel(null);
			setIndexProgressLabel(null);
			setRestoreMode("merge");
			setIndexRestoreMode("merge");
			setModalTab("sync");
		} else {
			setModalTab(initialTab);
			setLastBackupAt(readStoredLastBackupAt());
		}
	}, [open, initialTab]);
	(0, import_react.useEffect)(() => {
		if (!open) return;
		onRefreshStorageHealth({ deep: modalTab === "health" });
	}, [
		open,
		modalTab,
		onRefreshStorageHealth
	]);
	const pendingIndexPlan = (0, import_react.useMemo)(() => {
		if (!pendingIndexPayload) return null;
		return matchIndexBackupBooksToLibrary(pendingIndexPayload.books, books);
	}, [pendingIndexPayload, books]);
	const indexBackupEstimate = (0, import_react.useMemo)(() => {
		if (!storageHealth?.indexStatsByBook) return null;
		return estimateIndexBackupBytes(storageHealth.indexStatsByBook);
	}, [storageHealth]);
	if (!open) return null;
	const handleExportBackup = async () => {
		setBusy(true);
		setErrorMsg(null);
		setSuccessMsg(null);
		setExportProgressLabel(includeSearchIndex ? "Compressing combined backup…" : "Preparing backup…");
		try {
			const now = Date.now();
			const timestampSlug = formatBackupTimestampSlug(now);
			const imageBlobMap = await getAllCardImageBlobs();
			const hasCardImages = Object.keys(imageBlobMap).length > 0;
			const noteMediaBlobMap = await getAllNoteMediaBlobs();
			const hasNoteMedia = Object.keys(noteMediaBlobMap).length > 0;
			const streamOptions = {
				nowMs: now,
				...hasCardImages ? { streamCardImages: {
					blobs: imageBlobMap,
					encodeBlob: blobToDataUrl,
					onImageProgress: (done, total) => setExportProgressLabel(`Encoding diagrams (${done}/${total})…`)
				} } : {},
				...hasNoteMedia ? { streamNoteMedia: {
					blobs: noteMediaBlobMap,
					encodeBlob: blobToDataUrl,
					onMediaProgress: (done, total) => setExportProgressLabel(`Encoding note media (${done}/${total})…`)
				} } : {},
				...includeSearchIndex ? {
					loadBookPages: getIndexedPagesForBook,
					onIndexProgress: (booksDone, totalBooks) => setExportProgressLabel(`Compressing search text (${booksDone}/${totalBooks})…`)
				} : {}
			};
			const snapshotCore = {
				books,
				annotations,
				cards,
				logs,
				studyNotebooks,
				studyNoteFolders,
				studyNotes,
				noteMediaMeta,
				speechCustomRules: loadSpeechPreferences().customPronunciations
			};
			let savedLabel = `vade-backup-${timestampSlug}.json`;
			let stats;
			if (includeSearchIndex) {
				if (isNativeAndroid()) {
					const session = await openNativeChunkedWriteSession();
					try {
						const gzStats = await streamSerializeVadeBackupToGzipSink(snapshotCore, async (chunk) => {
							await session.write(chunk);
						}, {
							...streamOptions,
							preferGzip: true
						});
						stats = gzStats;
						const fileName = `vade-backup-${timestampSlug}${gzStats.extension}`;
						const cleanMime = gzStats.mimeType.split(";")[0].trim() || "application/gzip";
						savedLabel = (await session.commitAsDocument(fileName, cleanMime)).fileName || fileName;
					} catch (err) {
						await session.abort();
						throw err;
					}
				} else {
					const chunks = [];
					const gzStats = await streamSerializeVadeBackupToGzipSink(snapshotCore, (chunk) => {
						chunks.push(chunk.slice());
					}, {
						...streamOptions,
						preferGzip: true
					});
					stats = gzStats;
					const fileName = `vade-backup-${timestampSlug}${gzStats.extension}`;
					savedLabel = fileName;
					triggerWebBinaryDownload(fileName, chunks, gzStats.mimeType);
				}
			} else {
				const fileName = `vade-backup-${timestampSlug}.json`;
				savedLabel = fileName;
				if (isNativeAndroid()) {
					const session = await openNativeChunkedWriteSession();
					try {
						stats = await streamSerializeVadeBackupToSink(snapshotCore, async (chunk) => {
							await session.write(chunk);
						}, streamOptions);
						savedLabel = (await session.commitAsDocument(fileName, "application/json")).fileName || fileName;
					} catch (err) {
						await session.abort();
						throw err;
					}
				} else {
					const parts = [];
					stats = await streamSerializeVadeBackupToSink(snapshotCore, (chunk) => {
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
			}
			const actionVerb = isNativeAndroid() ? "Saved backup to" : "Downloaded";
			if (includeSearchIndex) {
				if (stats.exportedIndexPages > 0) setSuccessMsg(`${actionVerb} ${savedLabel} (${formatFileSize(stats.bytesWritten)} · ${stats.exportedIndexPages.toLocaleString()} indexed pp. across ${stats.exportedIndexBooks} textbook${stats.exportedIndexBooks === 1 ? "" : "s"}).`);
				else setSuccessMsg(`${actionVerb} ${savedLabel} (${formatFileSize(stats.bytesWritten)}). No offline search index pages existed yet, so only workspace data was bundled.`);
			} else setSuccessMsg(`${actionVerb} ${savedLabel}.`);
			setLastBackupAt(now);
			try {
				localStorage.setItem(LAST_BACKUP_KEY, String(now));
			} catch {}
		} catch (err) {
			if (!isUserCancelledSafError(err)) setErrorMsg(err instanceof Error ? err.message : "Failed to export backup.");
		} finally {
			setBusy(false);
			setExportProgressLabel(null);
		}
	};
	const handleLoadBackupInput = async (input, fileName) => {
		setErrorMsg(null);
		setSuccessMsg(null);
		try {
			const payload = await parseAndValidateVadeBackupInput(input);
			setPendingPayload(payload);
			setPendingFileName(fileName);
		} catch (err) {
			setErrorMsg(err instanceof Error ? err.message : "Invalid Vade backup file.");
			setPendingPayload(null);
		}
	};
	const handlePickRestoreFile = async () => {
		if (isNativeAndroid()) {
			setBusy(true);
			setErrorMsg(null);
			setSuccessMsg(null);
			try {
				const picked = await pickBackupBytesViaNativeSaf((pct) => setExportProgressLabel(`Reading backup (${pct}%)…`));
				await handleLoadBackupInput(picked.bytes, picked.fileName);
			} catch (err) {
				if (!isUserCancelledSafError(err)) setErrorMsg(err instanceof Error ? err.message : "Could not open backup file.");
			} finally {
				setBusy(false);
				setExportProgressLabel(null);
			}
			return;
		}
		fileInputRef.current?.click();
	};
	const handleConfirmRestore = async () => {
		if (!pendingPayload) return;
		setBusy(true);
		setErrorMsg(null);
		setSuccessMsg(null);
		try {
			const res = await onRestoreBackup(pendingPayload, restoreMode);
			const notes = ["Workspace restored cleanly."];
			if (res.restoredIndexPagesCount && res.restoredIndexPagesCount > 0) notes.push(`Restored ${res.restoredIndexPagesCount.toLocaleString()} indexed search page${res.restoredIndexPagesCount === 1 ? "" : "s"}.`);
			if (res.autoRelinkedCount > 0) notes.push(`Auto-relinked ${res.autoRelinkedCount} PDF(s).`);
			if (res.missingPdfCount > 0) notes.push(`${res.missingPdfCount} textbook(s) need local PDF relinking.`);
			setSuccessMsg(notes.join(" "));
			setPendingPayload(null);
			setPendingFileName("");
		} catch (err) {
			setErrorMsg(err instanceof Error ? err.message : "Restore failed.");
		} finally {
			setBusy(false);
		}
	};
	const handleExportIndexBackup = async () => {
		setBusy(true);
		setErrorMsg(null);
		setSuccessMsg(null);
		setIndexProgressLabel("Exporting search index…");
		try {
			const now = Date.now();
			const timestampSlug = formatBackupTimestampSlug(now);
			if (isNativeAndroid()) {
				const session = await openNativeChunkedWriteSession();
				let aborted = false;
				try {
					const stats = await streamEncodeIndexBackupToSink(books, getIndexedPagesForBook, async (chunk) => {
						await session.write(chunk);
					}, {
						nowMs: now,
						onProgress: (info) => setIndexProgressLabel(`Exporting index (${info.booksProcessed}/${info.totalBooks})…`)
					});
					if (stats.exportedPages === 0) {
						aborted = true;
						await session.abort();
						setErrorMsg("No indexed textbook pages found to export yet. Run Index All Books first.");
						return;
					}
					const fileName = `vade-search-index-${timestampSlug}${stats.extension}`;
					const cleanMime = stats.mimeType.split(";")[0].trim() || "application/octet-stream";
					const saved = await session.commitAsDocument(fileName, cleanMime);
					setSuccessMsg(`Saved search index (${stats.exportedPages.toLocaleString()} pp. across ${stats.exportedBooks} book${stats.exportedBooks === 1 ? "" : "s"}) to ${saved.fileName || fileName}.`);
				} catch (err) {
					if (!aborted) await session.abort();
					throw err;
				}
			} else {
				const chunks = [];
				const stats = await streamEncodeIndexBackupToSink(books, getIndexedPagesForBook, (chunk) => {
					chunks.push(chunk.slice());
				}, {
					nowMs: now,
					onProgress: (info) => setIndexProgressLabel(`Exporting index (${info.booksProcessed}/${info.totalBooks})…`)
				});
				if (stats.exportedPages === 0) {
					setErrorMsg("No indexed textbook pages found to export yet. Run Index All Books first.");
					return;
				}
				const fileName = `vade-search-index-${timestampSlug}${stats.extension}`;
				triggerWebBinaryDownload(fileName, chunks, stats.mimeType);
				setSuccessMsg(`Downloaded ${fileName} (${stats.exportedPages.toLocaleString()} pp. across ${stats.exportedBooks} book${stats.exportedBooks === 1 ? "" : "s"}).`);
			}
		} catch (err) {
			if (!isUserCancelledSafError(err)) setErrorMsg(err instanceof Error ? err.message : "Failed to export search index backup.");
		} finally {
			setBusy(false);
			setIndexProgressLabel(null);
		}
	};
	const handleLoadIndexBytes = async (input, fileName) => {
		setErrorMsg(null);
		setSuccessMsg(null);
		try {
			const payload = await parseIndexBackupInput(input);
			if (payload.books.length === 0) {
				setErrorMsg("Selected search index backup contains no indexed books.");
				setPendingIndexPayload(null);
				return;
			}
			setPendingIndexPayload(payload);
			setPendingIndexFileName(fileName);
		} catch (err) {
			setErrorMsg(err instanceof Error ? err.message : "Invalid Search Index backup file.");
			setPendingIndexPayload(null);
		}
	};
	const handlePickIndexRestoreFile = async () => {
		if (!onRestoreIndexBackup) return;
		if (isNativeAndroid()) {
			setBusy(true);
			setErrorMsg(null);
			setSuccessMsg(null);
			try {
				const picked = await pickBackupBytesViaNativeSaf((pct) => setIndexProgressLabel(`Reading index (${pct}%)…`));
				await handleLoadIndexBytes(picked.bytes, picked.fileName);
			} catch (err) {
				if (!isUserCancelledSafError(err)) setErrorMsg(err instanceof Error ? err.message : "Could not open search index backup file.");
			} finally {
				setBusy(false);
				setIndexProgressLabel(null);
			}
			return;
		}
		indexFileInputRef.current?.click();
	};
	const handleConfirmRestoreIndex = async () => {
		if (!pendingIndexPayload || !onRestoreIndexBackup) return;
		setBusy(true);
		setErrorMsg(null);
		setSuccessMsg(null);
		setIndexProgressLabel("Restoring search index…");
		try {
			const res = await onRestoreIndexBackup(pendingIndexPayload, indexRestoreMode);
			if (res.restoredPages > 0) {
				const skippedNote = res.skippedBooks > 0 ? ` (${res.skippedBooks} archive book${res.skippedBooks === 1 ? "" : "s"} not in library yet.)` : "";
				setSuccessMsg(`Restored ${res.restoredPages.toLocaleString()} indexed page${res.restoredPages === 1 ? "" : "s"} across ${res.matchedBooks} textbook${res.matchedBooks === 1 ? "" : "s"}.${skippedNote}`);
			} else if (res.matchedBooks > 0) setSuccessMsg(`Matched ${res.matchedBooks} textbook${res.matchedBooks === 1 ? "" : "s"} — all archived pages were already indexed locally.`);
			else setErrorMsg("No matching textbooks found in your library for this index backup.");
			setPendingIndexPayload(null);
			setPendingIndexFileName("");
		} catch (err) {
			setErrorMsg(err instanceof Error ? err.message : "Search index restore failed.");
		} finally {
			setBusy(false);
			setIndexProgressLabel(null);
		}
	};
	const handleRunAutoBackup = async () => {
		setBusy(true);
		setErrorMsg(null);
		setSuccessMsg(null);
		try {
			const res = await onRunAutoBackupNow();
			if (res.ok) {
				setSuccessMsg(res.message);
				setLastBackupAt(Date.now());
			} else setErrorMsg(res.message);
		} finally {
			setBusy(false);
		}
	};
	const handlePickFolder = async () => {
		setBusy(true);
		setErrorMsg(null);
		setSuccessMsg(null);
		try {
			const res = await onPickAutoBackupFolder();
			if (res.ok) setSuccessMsg(res.message);
			else setErrorMsg(res.message);
		} finally {
			setBusy(false);
		}
	};
	const handleAutoRelinkMissing = async () => {
		setBusy(true);
		setErrorMsg(null);
		setSuccessMsg(null);
		try {
			const res = await onAutoRelinkMissingPdfs("saved_or_pick");
			if (res.message) {
				if (res.matchedCount > 0) setSuccessMsg(res.message);
				else setErrorMsg(res.message);
			}
		} catch (err) {
			setErrorMsg(err instanceof Error ? err.message : "Could not auto-relink folder.");
		} finally {
			setBusy(false);
		}
	};
	const handlePurgeOrphans = async () => {
		setBusy(true);
		setErrorMsg(null);
		setSuccessMsg(null);
		try {
			const res = await onPurgeOrphanedImages();
			setSuccessMsg(res.purgedCount > 0 ? `Removed ${res.purgedCount} unused diagram image${res.purgedCount === 1 ? "" : "s"} (${formatFileSize(res.freedBytes)} freed).` : "No orphaned diagram images found.");
		} catch (err) {
			setErrorMsg(err instanceof Error ? err.message : "Could not clean up images.");
		} finally {
			setBusy(false);
		}
	};
	const handleClearIndex = async () => {
		setBusy(true);
		setErrorMsg(null);
		setSuccessMsg(null);
		try {
			await onClearSearchIndex();
			setSuccessMsg("Cleared offline full-text search index.");
		} catch (err) {
			setErrorMsg(err instanceof Error ? err.message : "Failed to clear search index.");
		} finally {
			setBusy(false);
		}
	};
	const missingCount = storageHealth?.missingPdfBookIds.length ?? 0;
	const orphanCount = storageHealth?.orphanedCardImageIds.length ?? 0;
	const totalIndexedPages = storageHealth?.totalIndexedPages ?? 0;
	const bundledIndexPages = pendingPayload?.searchIndex?.reduce((sum, b) => sum + b.pages.length, 0) ?? 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "backup-modal-title",
		onClick: (e) => {
			if (e.target === e.currentTarget && !busy) onClose();
		},
		style: isKeyboardOpen && bottomInset > 0 ? { paddingBottom: `${bottomInset}px` } : void 0,
		className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 overscroll-none vade-backdrop-in",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: dialogRef,
			className: "w-full sm:max-w-xl vade-vv-sheet-max-h flex flex-col rounded-t-3xl sm:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe vade-sheet-up sm:vade-modal-in",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "sm:hidden flex justify-center pt-2.5 pb-0.5 shrink-0",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700 eink:bg-black eink-dark:bg-white" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-5 py-4 border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-between gap-3 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Database, {
							className: "w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								id: "backup-modal-title",
								className: "font-display text-base sm:text-lg font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate",
								children: "Backup & Search Index"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
								children: [
									books.length,
									" books · ",
									annotations.length,
									" highlights · ",
									studyNotes.length,
									" notes ·",
									" ",
									cards.length,
									" cards"
								]
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: busy,
						onClick: onClose,
						"aria-label": "Close backup and search index modal",
						className: "vade-icon-btn shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "px-5 pt-3 pb-2 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white shrink-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						role: "tablist",
						className: "vade-segmented-track grid grid-cols-2 gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							role: "tab",
							"aria-selected": modalTab === "sync",
							onClick: () => setModalTab("sync"),
							className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] px-3.5 py-1 rounded-lg text-xs font-semibold transition-colors ${modalTab === "sync" ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white"}`,
							children: "Backup & Restore"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							role: "tab",
							"aria-selected": modalTab === "health",
							onClick: () => setModalTab("health"),
							className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] px-3.5 py-1 rounded-lg text-xs font-semibold transition-colors ${modalTab === "health" ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white"}`,
							children: "Search Index & Storage"
						})]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					ref: fileInputRef,
					type: "file",
					accept: ".json,.gz,.vade.json.gz,application/json,application/gzip,application/x-gzip,*/*",
					className: "hidden",
					onChange: async (e) => {
						const file = e.target.files?.[0];
						e.target.value = "";
						if (!file) return;
						setBusy(true);
						try {
							const buf = await file.arrayBuffer();
							await handleLoadBackupInput(buf, file.name);
						} catch (err) {
							setErrorMsg(err instanceof Error ? err.message : "Failed to read backup file.");
						} finally {
							setBusy(false);
						}
					}
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					ref: indexFileInputRef,
					type: "file",
					accept: ".gz,.vade-index.gz,.json,.vade-index.json,application/gzip,application/json,*/*",
					className: "hidden",
					onChange: async (e) => {
						const file = e.target.files?.[0];
						e.target.value = "";
						if (!file) return;
						setBusy(true);
						setIndexProgressLabel("Reading index backup…");
						try {
							const buf = await file.arrayBuffer();
							await handleLoadIndexBytes(buf, file.name);
						} catch (err) {
							setErrorMsg(err instanceof Error ? err.message : "Failed to read search index backup file.");
						} finally {
							setBusy(false);
							setIndexProgressLabel(null);
						}
					}
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					"data-vade-scroll-container": "true",
					className: "flex-1 overflow-y-auto overscroll-contain px-5 py-4 space-y-5",
					children: [
						errorMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							role: "alert",
							className: "rounded-xl border border-rose-300 dark:border-rose-800 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-rose-50 dark:bg-rose-950/30 eink:bg-white eink-dark:bg-black px-3.5 py-2.5 flex items-start gap-2 text-xs text-rose-800 dark:text-rose-200 eink:text-black eink-dark:text-white",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {
								className: "w-4 h-4 shrink-0 mt-0.5",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "min-w-0 break-words",
								children: errorMsg
							})]
						}),
						successMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							role: "status",
							className: "rounded-xl border border-[var(--vade-accent-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-accent-soft)] eink:bg-white eink-dark:bg-black px-3.5 py-2.5 flex items-start gap-2 text-xs text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
								className: "w-4 h-4 shrink-0 mt-0.5",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "min-w-0 break-words",
								children: successMsg
							})]
						}),
						modalTab === "sync" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: "space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
											children: "Workspace Backup (.json / .vade.json.gz)"
										}), lastBackupAt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
											children: ["Last: ", formatTimestamp(lastBackupAt)]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-200 leading-relaxed",
										children: "Exports all textbook metadata, reading progress, highlights, notes, and flashcards (including diagram occlusion images). Original PDF files stay on your device."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "flex items-center gap-2 min-h-[40px] text-xs text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "checkbox",
												"data-testid": "include-search-index-checkbox",
												checked: includeSearchIndex,
												onChange: (e) => setIncludeSearchIndex(e.target.checked),
												className: "rounded border-slate-300 accent-[var(--vade-accent)] text-[var(--vade-accent-text)] focus:ring-[var(--vade-accent)]"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Include offline search index (compressed .vade.json.gz)" })]
										}), includeSearchIndex && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "pl-6 text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
											children: totalIndexedPages > 0 ? `Bundles ${totalIndexedPages.toLocaleString()} indexed pp. across ${books.filter((b) => (storageHealth?.indexStatsByBook[b.id]?.total ?? 0) > 0).length} textbook(s) into a compressed .vade.json.gz archive.` : "No indexed textbook pages found yet — run Index All Books in Search Index & Storage first to include search text."
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											disabled: busy,
											"data-testid": "export-backup-btn",
											onClick: () => void handleExportBackup(),
											className: "vade-btn-primary text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
												className: "w-4 h-4 shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: exportProgressLabel ?? "Export Backup" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											disabled: busy,
											"data-testid": "restore-backup-pick-btn",
											onClick: () => void handlePickRestoreFile(),
											className: "vade-btn-secondary text-xs font-semibold",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, {
												className: "w-4 h-4 shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Restore Backup" })]
										})]
									}),
									pendingPayload && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-[var(--vade-accent-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-accent-soft)] eink:bg-white eink-dark:bg-black p-4 space-y-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate",
												children: ["Ready to restore: ", pendingFileName]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "mt-0.5 text-[11px] font-mono-num text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-300",
												children: [
													pendingPayload.books.length,
													" books · ",
													pendingPayload.annotations.length,
													" ",
													"highlights · ",
													pendingPayload.studyNotes?.length ?? 0,
													" study notes ·",
													" ",
													pendingPayload.cards.length,
													" flashcards",
													bundledIndexPages > 0 ? ` · ${bundledIndexPages.toLocaleString()} indexed pp.` : ""
												]
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "vade-segmented-track grid grid-cols-2 gap-1",
												children: [{
													id: "merge",
													label: "Merge with current"
												}, {
													id: "replace",
													label: "Replace workspace"
												}].map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => setRestoreMode(opt.id),
													className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] px-3 py-1 rounded-lg text-xs transition-colors ${restoreMode === opt.id ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black font-semibold shadow-xs" : "text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white font-medium"}`,
													children: opt.label
												}, opt.id))
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-end gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: busy,
													onClick: () => setPendingPayload(null),
													className: "vade-btn-ghost text-xs",
													children: "Cancel"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: busy,
													"data-testid": "confirm-restore-backup-btn",
													onClick: () => void handleConfirmRestore(),
													className: "vade-btn-primary text-xs",
													children: "Confirm Restore"
												})]
											})
										]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: "pt-5 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderSync, {
												className: "w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
												children: "Scheduled Auto-Backup"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[40px] text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "checkbox",
												checked: autoBackupSettings.enabled,
												onChange: (e) => onChangeAutoBackupSettings({
													...autoBackupSettings,
													enabled: e.target.checked
												}),
												className: "rounded border-slate-300 accent-[var(--vade-accent)] text-[var(--vade-accent-text)] focus:ring-[var(--vade-accent)]"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Enabled" })]
										})]
									}),
									(autoBackupSettings.folderName || autoBackupSettings.lastAutoBackupAt) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200",
										children: [autoBackupSettings.folderName && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "truncate",
											children: [
												"Folder:",
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-medium",
													children: autoBackupSettings.folderName
												})
											]
										}), autoBackupSettings.lastAutoBackupAt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
											children: ["Last run: ", formatTimestamp(autoBackupSettings.lastAutoBackupAt)]
										})]
									}),
									autoBackupSettings.lastAutoBackupError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px] text-rose-700 dark:text-rose-300 eink:text-black eink-dark:text-white break-words",
										children: ["Last auto-backup failed: ", autoBackupSettings.lastAutoBackupError]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "vade-segmented-track grid grid-cols-3 gap-1",
										children: FREQUENCY_OPTIONS.map((opt) => {
											const active = autoBackupSettings.frequency === opt.id;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => onChangeAutoBackupSettings({
													...autoBackupSettings,
													frequency: opt.id
												}),
												className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] min-w-0 px-1.5 sm:px-3 py-1 rounded-lg text-[11px] font-medium leading-tight text-center transition-colors ${active ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-slate-900 dark:text-white eink:text-white eink-dark:text-black font-semibold shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white"}`,
												children: opt.label
											}, opt.id);
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: busy,
											onClick: () => void handlePickFolder(),
											className: "vade-btn-secondary text-xs",
											children: autoBackupSettings.folderName ? "Change Folder" : "Choose Backup Folder"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: busy,
											onClick: () => void handleRunAutoBackup(),
											className: "vade-btn-secondary text-xs font-semibold text-[var(--vade-accent-text)]",
											children: "Run Backup Now"
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: "pt-5 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderSync, {
												className: "w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
												children: "Incremental WebDAV Sync"
											})]
										}), syncConfig.lastSyncedAt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
											children: ["Last sync: ", formatTimestamp(syncConfig.lastSyncedAt)]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
										children: "Sync highlights, notes, and flashcards incrementally with an HTTPS WebDAV folder (e.g. Nextcloud). Credentials stay strictly on this device."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-1 sm:grid-cols-2 gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "url",
												value: syncConfig.endpointUrl,
												onChange: (e) => setSyncConfig((prev) => ({
													...prev,
													endpointUrl: e.target.value
												})),
												placeholder: "https://cloud.example.org/remote.php/dav/files/user/Vade",
												"aria-label": "WebDAV folder URL",
												"data-testid": "webdav-url-input",
												className: "sm:col-span-2 min-h-[38px] px-3 py-1.5 rounded-lg border border-[var(--vade-border)] eink:border-black eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "text",
												value: syncConfig.username,
												onChange: (e) => setSyncConfig((prev) => ({
													...prev,
													username: e.target.value
												})),
												placeholder: "Username (optional)",
												"aria-label": "WebDAV username",
												autoComplete: "username",
												className: "min-h-[38px] px-3 py-1.5 rounded-lg border border-[var(--vade-border)] eink:border-black eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "password",
												value: syncConfig.password,
												onChange: (e) => setSyncConfig((prev) => ({
													...prev,
													password: e.target.value
												})),
												placeholder: "App password (optional)",
												"aria-label": "WebDAV password",
												autoComplete: "current-password",
												className: "min-h-[38px] px-3 py-1.5 rounded-lg border border-[var(--vade-border)] eink:border-black eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "inline-flex items-center gap-1.5 min-h-[36px] text-[11px] text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "checkbox",
												checked: syncConfig.rememberCredentials,
												onChange: (e) => setSyncConfig((prev) => ({
													...prev,
													rememberCredentials: e.target.checked
												})),
												className: "rounded border-slate-300 accent-[var(--vade-accent)]"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Remember password on this device" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
												"aria-label": "WebDAV conflict resolution strategy",
												"data-testid": "webdav-conflict-strategy",
												value: syncConfig.conflictStrategy ?? "prefer_newest",
												onChange: (e) => setSyncConfig((prev) => ({
													...prev,
													conflictStrategy: e.target.value
												})),
												className: "min-h-[34px] px-2.5 py-1 rounded-lg border border-[var(--vade-border)] eink:border-black eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black text-[11px] text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "prefer_newest",
														children: "Conflicts: Keep newest"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "prefer_local",
														children: "Conflicts: Keep this device"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "prefer_remote",
														children: "Conflicts: Keep remote"
													})
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: syncBusy || busy || !syncConfig.endpointUrl.trim(),
												"data-testid": "webdav-sync-now-btn",
												onClick: () => void handleRunWebDavSync(),
												className: "vade-btn-secondary text-xs font-semibold text-[var(--vade-accent-text)] disabled:opacity-50",
												children: syncBusy ? "Syncing…" : "Sync Now"
											})]
										})]
									}),
									lastSyncSummary && lastSyncSummary.conflictCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										"data-testid": "webdav-conflict-summary",
										className: "rounded-lg border border-amber-300/70 dark:border-amber-700/60 bg-amber-50/70 dark:bg-amber-950/25 px-3 py-2 text-[11px] text-amber-950 dark:text-amber-100 space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "font-semibold",
											children: [
												"Resolved ",
												lastSyncSummary.conflictCount,
												" edit conflict",
												lastSyncSummary.conflictCount === 1 ? "" : "s",
												" by item timestamp:"
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
											className: "space-y-0.5 opacity-90",
											children: lastSyncSummary.conflicts.slice(0, 4).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
												className: "truncate",
												children: [
													c.entityType,
													": ",
													c.label,
													" (",
													c.resolution,
													")"
												]
											}, `${c.entityType}:${c.id}`))
										})]
									})
								]
							})
						] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							missingCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: "rounded-xl border border-amber-400/60 dark:border-amber-600/50 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-amber-50/80 dark:bg-amber-950/30 eink:bg-white eink-dark:bg-black p-4 space-y-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
										className: "w-4 h-4 mt-0.5 text-amber-700 dark:text-amber-300 eink:text-black eink-dark:text-white shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs font-semibold text-amber-950 dark:text-amber-100 eink:text-black eink-dark:text-white",
											children: [
												missingCount,
												" textbook",
												missingCount === 1 ? "" : "s",
												" missing local PDF"
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-0.5 text-[11px] text-amber-900/90 dark:text-amber-200/90 eink:text-neutral-800 eink-dark:text-neutral-300",
											children: savedTextbookFolderName ? `Saved folder: ${savedTextbookFolderName}` : "Pick your textbooks folder to auto-relink all missing PDFs."
										})]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: busy,
										onClick: () => void handleAutoRelinkMissing(),
										className: "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[36px] px-4 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 eink:bg-black eink-dark:bg-white text-white eink-dark:text-black text-xs font-semibold disabled:opacity-50",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderSearch, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Auto-Relink Folder" })]
									}), onJumpToLibraryForRelink && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											onClose();
											onJumpToLibraryForRelink();
										},
										className: "vade-btn-ghost text-xs text-amber-900 dark:text-amber-200 underline",
										children: "Open Library"
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: "space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchCheck, {
												className: "w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
												children: "Offline Full-Text Search Index"
											})]
										}), storageHealth && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-mono-num text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
											children: [storageHealth.totalIndexedPages.toLocaleString(), " pp. indexed"]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-200 leading-relaxed",
										children: "Background indexing makes every page of your PDFs instantly searchable across all textbooks, completely offline."
									}),
									indexingBusy && indexingStatusLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-mono-num text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white",
										children: indexingStatusLabel
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2",
										children: [indexingBusy ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: onCancelIndexing,
											className: "vade-btn-secondary text-xs font-semibold border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, {
												className: "w-3.5 h-3.5 shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Stop Indexing" })]
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											disabled: busy || books.length === 0,
											"data-testid": "index-all-books-btn",
											onClick: () => void onIndexAllBooksOffline(),
											className: "vade-btn-primary text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchCheck, {
												className: "w-4 h-4 shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Index All Books" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											disabled: busy || indexingBusy,
											onClick: () => void handleClearIndex(),
											className: "vade-btn-secondary text-xs hover:text-rose-600",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
												className: "w-3.5 h-3.5 shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Clear Index" })]
										})]
									}),
									(books.length > 0 || studyNotes.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "divide-y divide-[var(--vade-border-subtle)] eink:divide-black eink-dark:divide-white rounded-xl border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white overflow-hidden",
										children: [(studyNotes.length > 0 || (storageHealth?.vaultIndexedNotesCount ?? 0) > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "px-3.5 py-2.5 flex items-center justify-between gap-2.5 bg-slate-50/60 dark:bg-[#0E1217]/60 eink:bg-white eink-dark:bg-black",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0 flex-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white truncate",
													children: "Study Notes & Obsidian Vault"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
													children: [
														Math.min(studyNotes.length, storageHealth?.vaultIndexedNotesCount ?? 0),
														"/",
														studyNotes.length,
														" notes indexed",
														(storageHealth?.vaultIndexBytes ?? 0) > 0 ? ` · ${formatFileSize(storageHealth.vaultIndexBytes)}` : ""
													]
												})]
											}), onIndexStudyVault && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: busy || indexingBusy || vaultIndexing || studyNotes.length === 0,
												"data-testid": "index-study-vault-btn",
												onClick: () => void onIndexStudyVault().then(() => setSuccessMsg("Rebuilt Study Notes & Vault search index.")),
												className: "vade-btn-secondary !min-h-[32px] !px-3 !py-1 text-[11px] shrink-0",
												children: vaultIndexing ? "Indexing…" : (storageHealth?.vaultIndexedNotesCount ?? 0) >= studyNotes.length && studyNotes.length > 0 ? "Rebuild" : "Index Notes"
											})]
										}), books.map((book) => {
											const indexed = storageHealth?.indexStatsByBook[book.id]?.total ?? 0;
											const pct = book.totalPages > 0 ? Math.min(100, Math.round(indexed / book.totalPages * 100)) : 0;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "px-3.5 py-2.5 flex items-center justify-between gap-2.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "min-w-0 flex-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-xs font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white truncate",
														children: book.title
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
														children: [
															indexed.toLocaleString(),
															"/",
															book.totalPages.toLocaleString(),
															" pp. (",
															pct,
															"%)"
														]
													})]
												}), onIndexSingleBook && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: busy || indexingBusy,
													onClick: () => void onIndexSingleBook(book.id, { forceReindex: pct >= 100 }),
													className: "vade-btn-secondary !min-h-[32px] !px-3 !py-1 text-[11px] shrink-0",
													children: pct >= 100 ? "Rebuild" : indexed > 0 ? "Resume" : "Index"
												})]
											}, book.id);
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: "pt-5 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Database, {
												className: "w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
												children: "Search Index Backup (.vade-index.gz)"
											})]
										}), indexBackupEstimate && indexBackupEstimate.rawBytes > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-mono-num text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
											children: ["~", formatFileSize(indexBackupEstimate.estimatedCompressedBytes)]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-200 leading-relaxed",
										children: "Exports extracted textbook search text as a compact archive so you can restore instant offline search across reinstalls without re-parsing PDFs."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											disabled: busy || indexingBusy || totalIndexedPages === 0 || books.length === 0,
											"data-testid": "export-index-backup-btn",
											onClick: () => void handleExportIndexBackup(),
											className: "vade-btn-primary text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
												className: "w-4 h-4 shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: indexProgressLabel ?? "Export Index Archive" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											disabled: busy || indexingBusy || !onRestoreIndexBackup,
											"data-testid": "restore-index-backup-pick-btn",
											onClick: () => void handlePickIndexRestoreFile(),
											className: "vade-btn-secondary text-xs font-semibold",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, {
												className: "w-4 h-4 shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Restore Index" })]
										})]
									}),
									pendingIndexPayload && pendingIndexPlan && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-[var(--vade-accent-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-accent-soft)] eink:bg-white eink-dark:bg-black p-4 space-y-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate",
												children: ["Ready to restore index: ", pendingIndexFileName]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "mt-0.5 text-[11px] font-mono-num text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-300",
												children: [
													pendingIndexPlan.matchedBookCount,
													" matched ·",
													" ",
													pendingIndexPlan.unmatchedBookCount,
													" unmatched ·",
													" ",
													pendingIndexPlan.restorablePages.toLocaleString(),
													" restorable pp."
												]
											})] }),
											pendingIndexPlan.matches.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "divide-y divide-slate-200/70 dark:divide-[#232B35] eink:divide-black eink-dark:divide-white rounded-xl border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white overflow-hidden bg-white/80 dark:bg-[#0E1217]/60 eink:bg-white eink-dark:bg-black",
												children: [pendingIndexPlan.matches.slice(0, 6).map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "px-3 py-2 flex items-center justify-between gap-2 text-[11px]",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "min-w-0 truncate font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
														children: m.targetBook ? m.targetBook.title : m.archiveBook.title
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: `shrink-0 font-mono-num ${m.targetBook ? "text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white" : "text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300"}`,
														children: [
															m.confidenceLabel,
															" (",
															m.archiveBook.pages.length.toLocaleString(),
															" pp.)"
														]
													})]
												}, `${m.archiveBook.bookId}_${m.archiveBook.fileName}`)), pendingIndexPlan.matches.length > 6 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "px-3 py-1.5 text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
													children: [
														"+",
														pendingIndexPlan.matches.length - 6,
														" more textbook(s)"
													]
												})]
											}),
											pendingIndexPlan.matchedBookCount === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[11px] text-amber-800 dark:text-amber-300 eink:text-black eink-dark:text-white",
												children: "No matching textbooks found in your library yet. Import your PDFs first, then restore this index."
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "vade-segmented-track grid grid-cols-2 gap-1",
												children: [{
													id: "merge",
													label: "Fill missing pages"
												}, {
													id: "overwrite",
													label: "Overwrite matched"
												}].map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => setIndexRestoreMode(opt.id),
													className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] px-3 py-1 rounded-lg text-xs transition-colors ${indexRestoreMode === opt.id ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black font-semibold shadow-xs" : "text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white font-medium"}`,
													children: opt.label
												}, opt.id))
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-end gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: busy,
													onClick: () => {
														setPendingIndexPayload(null);
														setPendingIndexFileName("");
													},
													className: "vade-btn-ghost text-xs",
													children: "Cancel"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: busy || indexingBusy || pendingIndexPlan.matchedBookCount === 0,
													"data-testid": "confirm-restore-index-backup-btn",
													onClick: () => void handleConfirmRestoreIndex(),
													className: "vade-btn-primary text-xs",
													children: "Confirm Restore Index"
												})]
											})
										]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: "pt-5 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white space-y-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HardDrive, {
											className: "w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
											children: "Local Device Storage"
										})]
									}), storageHealth?.usageBytes !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-mono-num text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
										children: [
											formatFileSize(storageHealth.usageBytes),
											" used",
											storageHealth.quotaBytes ? ` / ${formatFileSize(storageHealth.quotaBytes)}` : ""
										]
									})]
								}), orphanCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200",
										children: [
											orphanCount,
											" unused diagram image",
											orphanCount === 1 ? "" : "s",
											" can be removed."
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: busy,
										onClick: () => void handlePurgeOrphans(),
										className: "vade-btn-secondary text-xs font-semibold text-[var(--vade-accent-text)]",
										children: "Clean Up"
									})]
								})]
							})
						] })
					]
				})
			]
		})
	});
};
export { BackupRestoreModal };
