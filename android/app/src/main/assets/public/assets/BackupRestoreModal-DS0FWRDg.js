import { n as __toESM } from "./rolldown-runtime-C78Zp_UF.js";
import { i as require_react, t as require_jsx_runtime } from "./react-vendor-CWbqSnoh.js";
import { D as SearchCheck, Et as FolderSearch, Lt as Download, Rt as Database, Tt as FolderSync, Xt as CircleCheck, Zt as CircleAlert, bt as HardDrive, d as TriangleAlert, f as Trash2, r as X, s as Upload, y as Square } from "./ui-vendor-CDnfzs-w.js";
import { a as streamSerializeVadeBackupToSink, c as matchIndexBackupBooksToLibrary, d as triggerWebBinaryDownload, i as streamSerializeVadeBackupToGzipSink, l as parseIndexBackupInput, r as parseAndValidateVadeBackupInput, s as estimateIndexBackupBytes, t as formatBackupTimestampSlug, u as streamEncodeIndexBackupToSink } from "./backupRestore-CdrF3KAo.js";
import { l as formatFileSize } from "./topicEngine-DOO-oYna.js";
import { A as getIndexedPagesForBook, y as getAllCardImageBlobs } from "./vadeStorage-CYKTKyoh.js";
import { t as blobToDataUrl } from "./cardImageCodec-BBesx_Sw.js";
import { d as loadSpeechPreferences } from "./speechPreferences-Tyo4beRP.js";
import { t as useBackHandler } from "./backNavigation-DcH8YYhD.js";
import { t as useDialogFocus } from "./focusManagement-BWsW1hTO.js";
import { n as useScrollLock } from "./scrollLock-ebcE9Eb-.js";
import { n as useKeyboardViewport } from "./keyboardViewport-CXW76ODj.js";
import { a as isNativeAndroid, c as pickBackupBytesViaNativeSaf, o as isUserCancelledSafError, s as openNativeChunkedWriteSession } from "./nativeSafBridge-yTDSVMwr.js";
// src/components/BackupRestoreModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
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
var BackupRestoreModal = ({ open, initialTab = "sync", books, annotations, cards, logs, studyNotebooks = [], studyNoteFolders = [], studyNotes = [], onClose, onRestoreBackup, onRestoreIndexBackup, autoBackupSettings, onChangeAutoBackupSettings, onPickAutoBackupFolder, onRunAutoBackupNow, storageHealth, savedTextbookFolderName, indexingBusy, indexingStatusLabel, onRefreshStorageHealth, onPurgeOrphanedImages, onIndexAllBooksOffline, onIndexSingleBook, onCancelIndexing, onClearSearchIndex, onAutoRelinkMissingPdfs, onJumpToLibraryForRelink }) => {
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
			const streamOptions = {
				nowMs: now,
				...Object.keys(imageBlobMap).length > 0 ? { streamCardImages: {
					blobs: imageBlobMap,
					encodeBlob: blobToDataUrl,
					onImageProgress: (done, total) => setExportProgressLabel(`Encoding diagrams (${done}/${total})…`)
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
			className: "w-full sm:max-w-xl vade-vv-sheet-max-h flex flex-col rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe vade-sheet-up sm:vade-modal-in",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "sm:hidden flex justify-center pt-2.5 pb-0.5 shrink-0",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700 eink:bg-black eink-dark:bg-white" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-5 py-4 border-b border-slate-200 dark:border-[#232B35] eink:border-black eink-dark:border-white flex items-center justify-between gap-3 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Database, {
							className: "w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								id: "backup-modal-title",
								className: "font-display text-base sm:text-lg font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white truncate",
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
						className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "px-5 pt-3 pb-2 border-b border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white shrink-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						role: "tablist",
						className: "grid grid-cols-2 gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black eink:border eink:border-black eink-dark:border eink-dark:border-white",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							role: "tab",
							"aria-selected": modalTab === "sync",
							onClick: () => setModalTab("sync"),
							className: `min-h-[40px] rounded-xl text-xs font-semibold transition-colors ${modalTab === "sync" ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white"}`,
							children: "Backup & Restore"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							role: "tab",
							"aria-selected": modalTab === "health",
							onClick: () => setModalTab("health"),
							className: `min-h-[40px] rounded-xl text-xs font-semibold transition-colors ${modalTab === "health" ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white"}`,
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
							className: "rounded-xl border border-[#1E4D45]/35 dark:border-[#4DA897]/40 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[#1E4D45]/[0.06] dark:bg-[#4DA897]/12 eink:bg-white eink-dark:bg-black px-3.5 py-2.5 flex items-start gap-2 text-xs text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
								className: "w-4 h-4 shrink-0 mt-0.5",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "min-w-0 break-words",
								children: successMsg
							})]
						}),
						modalTab === "sync" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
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
											className: "rounded border-slate-300 text-[#1E4D45] focus:ring-[#1E4D45]"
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
										className: "inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold disabled:opacity-50",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
											className: "w-4 h-4 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: exportProgressLabel ?? "Export Backup" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: busy,
										"data-testid": "restore-backup-pick-btn",
										onClick: () => void handlePickRestoreFile(),
										className: "inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129] disabled:opacity-50",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, {
											className: "w-4 h-4 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Restore Backup" })]
									})]
								}),
								pendingPayload && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-[#1E4D45]/35 dark:border-[#4DA897]/40 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[#1E4D45]/[0.04] dark:bg-[#4DA897]/10 eink:bg-white eink-dark:bg-black p-4 space-y-3",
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
											className: "grid grid-cols-2 gap-1.5",
											children: [{
												id: "merge",
												label: "Merge with current"
											}, {
												id: "replace",
												label: "Replace workspace"
											}].map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setRestoreMode(opt.id),
												className: `min-h-[44px] px-3 rounded-xl text-xs font-medium border transition-colors ${restoreMode === opt.id ? "border-[#1E4D45] bg-[#1E4D45] text-white dark:border-[#4DA897] dark:bg-[#4DA897] dark:text-[#0B0E11] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-slate-200 dark:border-[#2A333E] eink:border-black eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"}`,
												children: opt.label
											}, opt.id))
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-end gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: busy,
												onClick: () => setPendingPayload(null),
												className: "min-h-[44px] px-3.5 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900",
												children: "Cancel"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: busy,
												"data-testid": "confirm-restore-backup-btn",
												onClick: () => void handleConfirmRestore(),
												className: "min-h-[44px] px-4 rounded-xl bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold",
												children: "Confirm Restore"
											})]
										})
									]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "pt-5 border-t border-slate-200/80 dark:border-[#1E252D] eink:border-black eink-dark:border-white space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderSync, {
											className: "w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0",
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
											className: "rounded border-slate-300 text-[#1E4D45] focus:ring-[#1E4D45]"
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
									className: "grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black eink:border eink:border-black eink-dark:border eink-dark:border-white",
									children: FREQUENCY_OPTIONS.map((opt) => {
										const active = autoBackupSettings.frequency === opt.id;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => onChangeAutoBackupSettings({
												...autoBackupSettings,
												frequency: opt.id
											}),
											className: `min-h-[40px] px-2 rounded-xl text-[11px] font-medium transition-colors ${active ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-slate-900 dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white"}`,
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
										className: "min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129]",
										children: autoBackupSettings.folderName ? "Change Folder" : "Choose Backup Folder"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: busy,
										onClick: () => void handleRunAutoBackup(),
										className: "min-h-[44px] px-3.5 rounded-xl border border-[#1E4D45]/35 dark:border-[#4DA897]/40 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white hover:bg-[#1E4D45]/10",
										children: "Run Backup Now"
									})]
								})
							]
						})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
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
										className: "inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-xl bg-amber-600 hover:bg-amber-700 eink:bg-black eink-dark:bg-white text-white eink-dark:text-black text-xs font-semibold disabled:opacity-50",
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
										className: "min-h-[44px] px-3 rounded-xl text-xs font-medium text-amber-900 dark:text-amber-200 eink:text-black eink-dark:text-white underline",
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
												className: "w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0",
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
										className: "text-xs font-mono-num text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white",
										children: indexingStatusLabel
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2",
										children: [indexingBusy ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: onCancelIndexing,
											className: "inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl border border-rose-300 dark:border-rose-700 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs font-semibold text-rose-700 dark:text-rose-300 eink:text-black eink-dark:text-white",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, {
												className: "w-3.5 h-3.5 shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Stop Indexing" })]
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											disabled: busy || books.length === 0,
											"data-testid": "index-all-books-btn",
											onClick: () => void onIndexAllBooksOffline(),
											className: "inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold disabled:opacity-50",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchCheck, {
												className: "w-4 h-4 shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Index All Books" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											disabled: busy || indexingBusy,
											onClick: () => void handleClearIndex(),
											className: "inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:text-rose-600 eink:hover:bg-neutral-100 eink:hover:text-black eink-dark:hover:bg-neutral-900 eink-dark:hover:text-white disabled:opacity-50",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
												className: "w-3.5 h-3.5 shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Clear Index" })]
										})]
									}),
									books.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "divide-y divide-slate-100 dark:divide-[#1E252D] eink:divide-black eink-dark:divide-white rounded-xl border border-slate-200/80 dark:border-[#232B35] eink:border eink:border-black eink-dark:border eink-dark:border-white overflow-hidden",
										children: books.map((book) => {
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
													className: "min-h-[44px] sm:min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-black eink-dark:border-white text-[11px] font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 disabled:opacity-45 shrink-0",
													children: pct >= 100 ? "Rebuild" : indexed > 0 ? "Resume" : "Index"
												})]
											}, book.id);
										})
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: "pt-5 border-t border-slate-200/80 dark:border-[#1E252D] eink:border-black eink-dark:border-white space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Database, {
												className: "w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0",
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
											className: "inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold disabled:opacity-50",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
												className: "w-4 h-4 shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: indexProgressLabel ?? "Export Index Archive" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											disabled: busy || indexingBusy || !onRestoreIndexBackup,
											"data-testid": "restore-index-backup-pick-btn",
											onClick: () => void handlePickIndexRestoreFile(),
											className: "inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129] disabled:opacity-50",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, {
												className: "w-4 h-4 shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Restore Index" })]
										})]
									}),
									pendingIndexPayload && pendingIndexPlan && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-[#1E4D45]/35 dark:border-[#4DA897]/40 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[#1E4D45]/[0.04] dark:bg-[#4DA897]/10 eink:bg-white eink-dark:bg-black p-4 space-y-3",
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
												className: "divide-y divide-slate-200/70 dark:divide-[#232B35] eink:divide-black eink-dark:divide-white rounded-xl border border-slate-200/80 dark:border-[#232B35] eink:border eink:border-black eink-dark:border eink-dark:border-white overflow-hidden bg-white/80 dark:bg-[#0E1217]/60 eink:bg-white eink-dark:bg-black",
												children: [pendingIndexPlan.matches.slice(0, 6).map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "px-3 py-2 flex items-center justify-between gap-2 text-[11px]",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "min-w-0 truncate font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
														children: m.targetBook ? m.targetBook.title : m.archiveBook.title
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: `shrink-0 font-mono-num ${m.targetBook ? "text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white" : "text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300"}`,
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
												className: "grid grid-cols-2 gap-1.5",
												children: [{
													id: "merge",
													label: "Fill missing pages"
												}, {
													id: "overwrite",
													label: "Overwrite matched"
												}].map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => setIndexRestoreMode(opt.id),
													className: `min-h-[44px] px-3 rounded-xl text-xs font-medium border transition-colors ${indexRestoreMode === opt.id ? "border-[#1E4D45] bg-[#1E4D45] text-white dark:border-[#4DA897] dark:bg-[#4DA897] dark:text-[#0B0E11] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-slate-200 dark:border-[#2A333E] eink:border-black eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"}`,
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
													className: "min-h-[44px] px-3.5 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900",
													children: "Cancel"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: busy || indexingBusy || pendingIndexPlan.matchedBookCount === 0,
													"data-testid": "confirm-restore-index-backup-btn",
													onClick: () => void handleConfirmRestoreIndex(),
													className: "min-h-[44px] px-4 rounded-xl bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold disabled:opacity-50",
													children: "Confirm Restore Index"
												})]
											})
										]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: "pt-5 border-t border-slate-200/80 dark:border-[#1E252D] eink:border-black eink-dark:border-white space-y-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HardDrive, {
											className: "w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0",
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
									className: "flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black p-3",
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
										className: "min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900",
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
