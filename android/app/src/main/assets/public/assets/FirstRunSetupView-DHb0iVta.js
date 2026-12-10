import { n as __toESM } from "./rolldown-runtime-C78Zp_UF.js";
import { i as require_react, t as require_jsx_runtime } from "./react-vendor-CWbqSnoh.js";
import { Ct as FileText, Ft as Contrast, G as Moon, Ht as CircleCheck, St as FolderOpen, T as SearchCheck, Ut as CircleAlert, Xt as Check, an as Bell, bt as FolderSearch, d as TriangleAlert, g as Sun, jt as Database, mt as HardDrive, nn as BookOpen, s as Upload, un as ArrowRight, wt as FilePlus2, y as Square, yt as FolderSync } from "./ui-vendor-PWNKF627.js";
import { r as getAppIconSrc } from "./displayTheme-B6XbJsBt.js";
import { r as requestStudyNotificationPermission, t as getNotificationPermissionStatus } from "./firstRunSetup-CZ3BBkam.js";
import { c as matchIndexBackupBooksToLibrary, l as parseIndexBackupInput, r as parseAndValidateVadeBackupInput } from "./backupRestore-CdrF3KAo.js";
import { l as formatFileSize } from "./topicEngine-DOO-oYna.js";
import { a as isNativeAndroid, c as pickBackupBytesViaNativeSaf, o as isUserCancelledSafError } from "./nativeSafBridge-yTDSVMwr.js";
// src/components/FirstRunSetupView.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var THEME_OPTIONS = [
	{
		id: "light",
		label: "Daylight",
		Icon: Sun
	},
	{
		id: "dark",
		label: "Night Call",
		Icon: Moon
	},
	{
		id: "eink",
		label: "E-Ink",
		Icon: FileText
	},
	{
		id: "eink-dark",
		label: "E-Ink Dark",
		Icon: Contrast
	}
];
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
var FirstRunSetupView = ({ displayTheme, onChangeDisplayTheme, books, annotations, cards, missingPdfBookIds, indexedCountsByBook, storageInfo, savedTextbookFolderName, autoBackupSettings, importingStatus, onGrantPersistentStorage, onGrantAndScanTextbookFolder, onImportFolderCandidates, onImportIndividualFiles, onNativeImportIndividual, onAutoRelinkMissingPdfs, onRestoreBackup, onRestoreIndexBackup, onPickAutoBackupFolder, onChangeAutoBackupSettings, onCompleteSetup }) => {
	const pdfFileInputRef = (0, import_react.useRef)(null);
	const backupFileInputRef = (0, import_react.useRef)(null);
	const indexFileInputRef = (0, import_react.useRef)(null);
	const [notificationStatus, setNotificationStatus] = (0, import_react.useState)(() => getNotificationPermissionStatus());
	const [busyAction, setBusyAction] = (0, import_react.useState)(null);
	const [feedback, setFeedback] = (0, import_react.useState)(null);
	const [discoveredFolderName, setDiscoveredFolderName] = (0, import_react.useState)(null);
	const [discoveredCandidates, setDiscoveredCandidates] = (0, import_react.useState)([]);
	const [selectedCandidateIds, setSelectedCandidateIds] = (0, import_react.useState)(() => /* @__PURE__ */ new Set());
	const [pendingBackupPayload, setPendingBackupPayload] = (0, import_react.useState)(null);
	const [pendingBackupFileName, setPendingBackupFileName] = (0, import_react.useState)("");
	const [restoreMode, setRestoreMode] = (0, import_react.useState)("replace");
	const [pendingIndexPayload, setPendingIndexPayload] = (0, import_react.useState)(null);
	const [pendingIndexFileName, setPendingIndexFileName] = (0, import_react.useState)("");
	const [indexRestoreMode, setIndexRestoreMode] = (0, import_react.useState)("merge");
	const existingBookSignatureSet = (0, import_react.useMemo)(() => {
		const keys = /* @__PURE__ */ new Set();
		for (const b of books) {
			keys.add(`${b.fileName.toLowerCase()}::${b.fileSizeBytes}`);
			if (b.nativeSafUri) keys.add(b.nativeSafUri);
		}
		return keys;
	}, [books]);
	const unimportedDiscoveredCandidates = (0, import_react.useMemo)(() => discoveredCandidates.filter((c) => {
		if (c.uri && existingBookSignatureSet.has(c.uri)) return false;
		if (existingBookSignatureSet.has(`${c.fileName.toLowerCase()}::${c.fileSizeBytes}`)) return false;
		return true;
	}), [discoveredCandidates, existingBookSignatureSet]);
	const totalIndexedPages = (0, import_react.useMemo)(() => Object.values(indexedCountsByBook).reduce((sum, count) => sum + count, 0), [indexedCountsByBook]);
	const pendingIndexPlan = (0, import_react.useMemo)(() => {
		if (!pendingIndexPayload) return null;
		return matchIndexBackupBooksToLibrary(pendingIndexPayload.books, books);
	}, [pendingIndexPayload, books]);
	const bundledIndexPages = pendingBackupPayload?.searchIndex?.reduce((sum, b) => sum + b.pages.length, 0) ?? 0;
	const isBusy = Boolean(busyAction || importingStatus);
	const handleGrantStorage = async () => {
		setBusyAction("storage");
		setFeedback(null);
		try {
			const info = await onGrantPersistentStorage();
			setFeedback({
				tone: info.persisted ? "success" : "info",
				message: info.persisted ? "Persistent offline storage granted. Your textbooks and notes are protected from automatic eviction." : "Browser currently uses standard quota. Importing PDFs or installing Vade to your Home Screen upgrades persistence automatically."
			});
		} finally {
			setBusyAction(null);
		}
	};
	const handleGrantNotifications = async () => {
		setBusyAction("notifications");
		setFeedback(null);
		try {
			const next = await requestStudyNotificationPermission();
			setNotificationStatus(next);
			setFeedback({
				tone: next === "granted" ? "success" : "info",
				message: next === "granted" ? "Study reminder notifications enabled." : next === "denied" ? "Notifications are blocked in browser or device settings. You can still review due cards anytime inside Vade." : "Notification permission remains unchanged."
			});
		} finally {
			setBusyAction(null);
		}
	};
	const handleScanTextbookFolder = async () => {
		setBusyAction("folder");
		setFeedback(null);
		try {
			const res = await onGrantAndScanTextbookFolder();
			if (res.cancelled) return;
			setDiscoveredFolderName(res.folderName || savedTextbookFolderName);
			setDiscoveredCandidates(res.candidates);
			const nextSelected = /* @__PURE__ */ new Set();
			for (const c of res.candidates) if (!(c.uri && existingBookSignatureSet.has(c.uri) || existingBookSignatureSet.has(`${c.fileName.toLowerCase()}::${c.fileSizeBytes}`))) nextSelected.add(c.id);
			setSelectedCandidateIds(nextSelected);
			setFeedback({
				tone: res.candidates.length > 0 || res.autoRelinkedCount > 0 ? "success" : "info",
				message: res.message
			});
		} finally {
			setBusyAction(null);
		}
	};
	const handleToggleCandidate = (id) => {
		setSelectedCandidateIds((prev) => {
			const next = new Set(prev);
			if (next.has(id)) next.delete(id);
			else next.add(id);
			return next;
		});
	};
	const handleImportSelectedFromFolder = async () => {
		const selected = unimportedDiscoveredCandidates.filter((c) => selectedCandidateIds.has(c.id));
		if (selected.length === 0) return;
		setBusyAction("import-folder");
		setFeedback(null);
		try {
			const res = await onImportFolderCandidates(selected);
			setFeedback({
				tone: res.importedCount > 0 ? "success" : "info",
				message: res.importedCount > 0 ? `Imported ${res.importedCount} medical PDF textbook${res.importedCount === 1 ? "" : "s"} into your offline library.` : "Selected textbooks were already present in your library."
			});
		} catch (err) {
			setFeedback({
				tone: "error",
				message: err instanceof Error ? err.message : "Could not import one or more folder PDFs."
			});
		} finally {
			setBusyAction(null);
		}
	};
	const handlePickIndividualPdfs = async () => {
		if (onNativeImportIndividual && isNativeAndroid()) {
			setBusyAction("import-individual");
			setFeedback(null);
			try {
				const count = await onNativeImportIndividual();
				if (typeof count === "number" && count > 0) setFeedback({
					tone: "success",
					message: `Imported ${count} textbook${count === 1 ? "" : "s"} cleanly.`
				});
			} finally {
				setBusyAction(null);
			}
			return;
		}
		pdfFileInputRef.current?.click();
	};
	const handleLoadBackupInput = async (input, fileName) => {
		setFeedback(null);
		try {
			const payload = await parseAndValidateVadeBackupInput(input);
			setPendingBackupPayload(payload);
			setPendingBackupFileName(fileName);
			setRestoreMode(books.length === 0 ? "replace" : "merge");
		} catch (err) {
			setPendingBackupPayload(null);
			setFeedback({
				tone: "error",
				message: err instanceof Error ? err.message : "Invalid Vade backup file."
			});
		}
	};
	const handlePickBackupFile = async () => {
		if (isNativeAndroid()) {
			setBusyAction("pick-backup");
			setFeedback(null);
			try {
				const picked = await pickBackupBytesViaNativeSaf();
				await handleLoadBackupInput(picked.bytes, picked.fileName);
			} catch (err) {
				if (!isUserCancelledSafError(err)) setFeedback({
					tone: "error",
					message: err instanceof Error ? err.message : "Could not read backup file."
				});
			} finally {
				setBusyAction(null);
			}
			return;
		}
		backupFileInputRef.current?.click();
	};
	const handleConfirmRestoreBackup = async () => {
		if (!pendingBackupPayload) return;
		setBusyAction("restore-backup");
		setFeedback(null);
		try {
			const res = await onRestoreBackup(pendingBackupPayload, restoreMode);
			const parts = ["Workspace backup restored cleanly."];
			if (res.restoredIndexPagesCount && res.restoredIndexPagesCount > 0) parts.push(`Restored ${res.restoredIndexPagesCount.toLocaleString()} indexed search pp.`);
			if (res.autoRelinkedCount > 0) parts.push(`Auto-relinked ${res.autoRelinkedCount} PDF(s) from your saved folder.`);
			if (res.missingPdfCount > 0) parts.push(`Link your textbooks folder above to relink ${res.missingPdfCount} local PDF${res.missingPdfCount === 1 ? "" : "s"}.`);
			setFeedback({
				tone: "success",
				message: parts.join(" ")
			});
			setPendingBackupPayload(null);
			setPendingBackupFileName("");
		} catch (err) {
			setFeedback({
				tone: "error",
				message: err instanceof Error ? err.message : "Workspace restore failed."
			});
		} finally {
			setBusyAction(null);
		}
	};
	const handleLoadIndexBytes = async (input, fileName) => {
		setFeedback(null);
		try {
			const payload = await parseIndexBackupInput(input);
			if (payload.books.length === 0) {
				setFeedback({
					tone: "error",
					message: "Selected search index archive contains no indexed books."
				});
				setPendingIndexPayload(null);
				return;
			}
			setPendingIndexPayload(payload);
			setPendingIndexFileName(fileName);
		} catch (err) {
			setFeedback({
				tone: "error",
				message: err instanceof Error ? err.message : "Invalid Search Index backup file."
			});
			setPendingIndexPayload(null);
		}
	};
	const handlePickIndexFile = async () => {
		if (isNativeAndroid()) {
			setBusyAction("pick-index");
			setFeedback(null);
			try {
				const picked = await pickBackupBytesViaNativeSaf();
				await handleLoadIndexBytes(picked.bytes, picked.fileName);
			} catch (err) {
				if (!isUserCancelledSafError(err)) setFeedback({
					tone: "error",
					message: err instanceof Error ? err.message : "Could not open search index backup."
				});
			} finally {
				setBusyAction(null);
			}
			return;
		}
		indexFileInputRef.current?.click();
	};
	const handleConfirmRestoreIndex = async () => {
		if (!pendingIndexPayload) return;
		setBusyAction("restore-index");
		setFeedback(null);
		try {
			const res = await onRestoreIndexBackup(pendingIndexPayload, indexRestoreMode);
			setFeedback({
				tone: res.restoredPages > 0 || res.matchedBooks > 0 ? "success" : "error",
				message: res.restoredPages > 0 ? `Restored ${res.restoredPages.toLocaleString()} searchable pages across ${res.matchedBooks} textbook${res.matchedBooks === 1 ? "" : "s"}.` : res.matchedBooks > 0 ? `Matched ${res.matchedBooks} textbook(s) — all archived pages were already indexed.` : "No textbooks in your library matched this index archive yet. Restore your workspace backup or import PDFs first."
			});
			setPendingIndexPayload(null);
			setPendingIndexFileName("");
		} catch (err) {
			setFeedback({
				tone: "error",
				message: err instanceof Error ? err.message : "Search index restore failed."
			});
		} finally {
			setBusyAction(null);
		}
	};
	const handleLinkBackupFolder = async () => {
		setBusyAction("backup-folder");
		setFeedback(null);
		try {
			const res = await onPickAutoBackupFolder();
			setFeedback({
				tone: res.ok ? "success" : "info",
				message: res.message
			});
		} finally {
			setBusyAction(null);
		}
	};
	const handleAutoRelinkFromSetup = async () => {
		setBusyAction("relink");
		setFeedback(null);
		try {
			const res = await onAutoRelinkMissingPdfs("saved_or_pick");
			if (res.message) setFeedback({
				tone: res.matchedCount > 0 ? "success" : "info",
				message: res.message
			});
		} finally {
			setBusyAction(null);
		}
	};
	const missingCount = missingPdfBookIds.size;
	const linkedPdfsCount = Math.max(0, books.length - missingCount);
	const activeFolderLabel = discoveredFolderName || savedTextbookFolderName;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-testid": "first-run-setup-view",
		"data-display-theme": displayTheme,
		className: "min-h-dvh flex flex-col bg-[#F7F8FA] text-[#14191F] dark:bg-[#0B0E11] dark:text-[#E8EDF2] eink:bg-white eink:text-black eink-dark:bg-black eink-dark:text-white touch-manipulation",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref: pdfFileInputRef,
				type: "file",
				accept: "application/pdf,.pdf",
				multiple: true,
				className: "hidden",
				"data-testid": "setup-individual-pdf-input",
				onChange: async (e) => {
					const files = e.target.files;
					if (!files || files.length === 0) return;
					setBusyAction("import-individual");
					setFeedback(null);
					try {
						const count = await onImportIndividualFiles(files);
						if (typeof count === "number" && count > 0) setFeedback({
							tone: "success",
							message: `Imported ${count} textbook${count === 1 ? "" : "s"} into your offline library.`
						});
					} finally {
						e.target.value = "";
						setBusyAction(null);
					}
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref: backupFileInputRef,
				type: "file",
				accept: ".json,.gz,.vade.json.gz,application/json,application/gzip,*/*",
				className: "hidden",
				"data-testid": "setup-backup-file-input",
				onChange: async (e) => {
					const file = e.target.files?.[0];
					e.target.value = "";
					if (!file) return;
					setBusyAction("pick-backup");
					try {
						const buf = await file.arrayBuffer();
						await handleLoadBackupInput(buf, file.name);
					} catch (err) {
						setFeedback({
							tone: "error",
							message: err instanceof Error ? err.message : "Could not read backup file."
						});
					} finally {
						setBusyAction(null);
					}
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref: indexFileInputRef,
				type: "file",
				accept: ".gz,.vade-index.gz,.json,.vade-index.json,application/gzip,application/json,*/*",
				className: "hidden",
				"data-testid": "setup-index-file-input",
				onChange: async (e) => {
					const file = e.target.files?.[0];
					e.target.value = "";
					if (!file) return;
					setBusyAction("pick-index");
					try {
						const buf = await file.arrayBuffer();
						await handleLoadIndexBytes(buf, file.name);
					} catch (err) {
						setFeedback({
							tone: "error",
							message: err instanceof Error ? err.message : "Failed to read search index backup."
						});
					} finally {
						setBusyAction(null);
					}
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: "pt-safe border-b border-slate-200/80 dark:border-[#1E252D] eink:border-b-[1.5px] eink:border-black eink-dark:border-b-[1.5px] eink-dark:border-white bg-white/95 dark:bg-[#0E1217]/95 eink:bg-white eink-dark:bg-black",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: getAppIconSrc(displayTheme),
							alt: "",
							"aria-hidden": "true",
							className: "w-10 h-10 rounded-xl shrink-0 object-cover ring-1 ring-black/10 dark:ring-white/15 eink:ring-0 eink:border-[1.5px] eink:border-black eink-dark:ring-0 eink-dark:border-[1.5px] eink-dark:border-white eink-monochrome-media"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white leading-tight",
								children: "Set Up Vade"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-0.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-200",
								children: "Configure offline storage, folder permissions, and workspace backups on this device."
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						role: "radiogroup",
						"aria-label": "Display theme",
						className: "grid grid-cols-4 gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200/80 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white shrink-0",
						children: THEME_OPTIONS.map(({ id, label, Icon }) => {
							const active = displayTheme === id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								role: "radio",
								"aria-checked": active,
								"aria-label": label,
								title: label,
								"data-testid": `setup-theme-${id}`,
								onClick: () => onChangeDisplayTheme(id),
								className: `min-h-[40px] px-2.5 rounded-xl text-[11px] font-medium flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${active ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs font-semibold" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white eink:hover:text-black eink-dark:hover:text-white"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": true
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "hidden sm:inline",
									children: label
								})]
							}, id);
						})
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "flex-1 mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8 py-6 pb-28 sm:pb-12 space-y-5",
				children: [(importingStatus || feedback) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: feedback?.tone === "error" ? "alert" : "status",
					"data-testid": "setup-feedback-banner",
					className: `rounded-2xl border px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm ${feedback?.tone === "error" ? "border-rose-300 dark:border-rose-800 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-rose-50 dark:bg-rose-950/30 eink:bg-white eink-dark:bg-black text-rose-900 dark:text-rose-200 eink:text-black eink-dark:text-white" : "border-[#1E4D45]/30 dark:border-[#4DA897]/35 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[#1E4D45]/[0.06] dark:bg-[#4DA897]/12 eink:bg-white eink-dark:bg-black text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white"}`,
					children: [feedback?.tone === "error" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {
						className: "w-4 h-4 shrink-0 mt-0.5",
						"aria-hidden": "true"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
						className: "w-4 h-4 shrink-0 mt-0.5",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "min-w-0 break-words",
						children: importingStatus || feedback?.message
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.9fr)] gap-5 items-start",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-5 min-w-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								"aria-labelledby": "setup-permissions-heading",
								className: "rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200/90 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-5 space-y-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									id: "setup-permissions-heading",
									className: "font-display text-lg font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white",
									children: "1. Device Permissions & Storage"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-xs text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-300 leading-relaxed",
									children: "Keep large clinical PDFs, annotations, and FSRS flashcards protected offline without automatic browser eviction."
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "divide-y divide-slate-100 dark:divide-[#1E252D] eink:divide-black/35 eink-dark:divide-white/35 border border-slate-200/80 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white rounded-xl overflow-hidden",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-start gap-3 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HardDrive, {
												className: "w-4 h-4 mt-0.5 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white",
													children: "Persistent Offline Storage"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "mt-0.5 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300",
													children: [storageInfo.persisted ? "Granted — offline textbooks are protected from automatic cleanup." : "Protects PDFs and search indexes during device storage pressure.", typeof storageInfo.quotaBytes === "number" && storageInfo.quotaBytes > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "font-mono-num",
														children: [
															" · ",
															formatFileSize(storageInfo.usageBytes ?? 0),
															" /",
															" ",
															formatFileSize(storageInfo.quotaBytes)
														]
													})]
												})]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: isBusy || storageInfo.persisted,
											"data-testid": "setup-grant-storage-btn",
											onClick: () => void handleGrantStorage(),
											className: `min-h-[44px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${storageInfo.persisted ? "border border-[#1E4D45]/30 dark:border-[#4DA897]/40 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white bg-[#1E4D45]/[0.06] dark:bg-[#4DA897]/12 eink:bg-white eink-dark:bg-black" : "bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black disabled:opacity-50"}`,
											children: storageInfo.persisted ? "Granted" : "Grant Storage"
										})]
									}), notificationStatus !== "unsupported" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-start gap-3 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, {
												className: "w-4 h-4 mt-0.5 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white",
													children: "Study & Backup Reminders"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "mt-0.5 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300",
													children: notificationStatus === "granted" ? "Enabled — allows recall and backup alerts." : notificationStatus === "denied" ? "Blocked in browser settings. Optional for offline study." : "Optional alerts when FSRS cards or scheduled backups are due."
												})]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: isBusy || notificationStatus === "granted",
											"data-testid": "setup-grant-notifications-btn",
											onClick: () => void handleGrantNotifications(),
											className: `min-h-[44px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${notificationStatus === "granted" ? "border border-[#1E4D45]/30 dark:border-[#4DA897]/40 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white bg-[#1E4D45]/[0.06] dark:bg-[#4DA897]/12 eink:bg-white eink-dark:bg-black" : "border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129] disabled:opacity-50"}`,
											children: notificationStatus === "granted" ? "Enabled" : notificationStatus === "denied" ? "Blocked" : "Allow Alerts"
										})]
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								"aria-labelledby": "setup-folders-heading",
								className: "rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200/90 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-5 space-y-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										id: "setup-folders-heading",
										className: "font-display text-lg font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white",
										children: "2. Textbooks Folder Access"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-xs text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-300 leading-relaxed",
										children: isNativeAndroid() ? "Grant persistent folder access so Vade can stream PDFs in place, sync ISO highlights back to disk, and auto-relink after backups." : "Choose your medical textbooks folder to scan PDFs for import or auto-relink restored volumes."
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											disabled: isBusy,
											"data-testid": "setup-grant-folder-btn",
											onClick: () => void handleScanTextbookFolder(),
											className: "inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold transition-colors disabled:opacity-50 whitespace-nowrap",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderOpen, {
												className: "w-4 h-4 shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: activeFolderLabel ? "Change Textbooks Folder" : "Grant Folder Access" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											disabled: isBusy,
											"data-testid": "setup-import-individual-btn",
											onClick: () => void handlePickIndividualPdfs(),
											className: "inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129] transition-colors disabled:opacity-50 whitespace-nowrap",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilePlus2, {
												className: "w-4 h-4 shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Import PDF Files" })]
										})]
									}),
									activeFolderLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-slate-200/80 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-3.5 space-y-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white truncate",
												children: ["Linked folder: ", activeFolderLabel]
											}), discoveredCandidates.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-mono-num text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300",
												children: [
													discoveredCandidates.length,
													" PDF",
													discoveredCandidates.length === 1 ? "" : "s",
													" scanned"
												]
											})]
										}), unimportedDiscoveredCandidates.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-2.5",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
														"Select PDFs to import (",
														selectedCandidateIds.size,
														"/",
														unimportedDiscoveredCandidates.length,
														")"
													] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => {
															if (selectedCandidateIds.size === unimportedDiscoveredCandidates.length) setSelectedCandidateIds(/* @__PURE__ */ new Set());
															else setSelectedCandidateIds(new Set(unimportedDiscoveredCandidates.map((c) => c.id)));
														},
														className: "font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white hover:underline whitespace-nowrap",
														children: selectedCandidateIds.size === unimportedDiscoveredCandidates.length ? "Deselect all" : "Select all"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "max-h-48 overflow-y-auto overscroll-contain space-y-1.5 pr-1",
													children: unimportedDiscoveredCandidates.map((cand) => {
														const checked = selectedCandidateIds.has(cand.id);
														return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
															type: "button",
															role: "checkbox",
															"aria-checked": checked,
															onClick: () => handleToggleCandidate(cand.id),
															className: `w-full min-h-[42px] px-3 py-2 rounded-xl border text-left flex items-center justify-between gap-2.5 text-xs transition-colors ${checked ? "border-[#1E4D45]/45 dark:border-[#4DA897]/50 eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white bg-[#1E4D45]/[0.07] dark:bg-[#4DA897]/15 eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black font-medium" : "border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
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
																	children: cand.fileName
																})]
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "font-mono-num text-[11px] opacity-75 shrink-0",
																children: formatFileSize(cand.fileSizeBytes)
															})]
														}, cand.id);
													})
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													disabled: isBusy || selectedCandidateIds.size === 0,
													"data-testid": "setup-import-selected-folder-btn",
													onClick: () => void handleImportSelectedFromFolder(),
													className: "w-full min-h-[44px] px-4 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold transition-colors disabled:opacity-45",
													children: [
														"Import ",
														selectedCandidateIds.size,
														" Selected PDF",
														selectedCandidateIds.size === 1 ? "" : "s"
													]
												})
											]
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								"aria-labelledby": "setup-restore-heading",
								className: "rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200/90 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-5 space-y-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										id: "setup-restore-heading",
										className: "font-display text-lg font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white",
										children: "3. Restore Existing Backup"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-xs text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-300 leading-relaxed",
										children: "Moving from another device or reinstalling? Restore your highlights, bookmarks, FSRS flashcards, and offline search index archives."
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											disabled: isBusy,
											"data-testid": "setup-restore-backup-btn",
											onClick: () => void handlePickBackupFile(),
											className: "inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129] transition-colors disabled:opacity-50 whitespace-nowrap",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, {
												className: "w-4 h-4 shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Restore Backup" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											disabled: isBusy,
											"data-testid": "setup-restore-index-btn",
											onClick: () => void handlePickIndexFile(),
											className: "inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129] transition-colors disabled:opacity-50 whitespace-nowrap",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchCheck, {
												className: "w-4 h-4 shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Restore Index (.gz)" })]
										})]
									}),
									pendingBackupPayload && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-[#1E4D45]/35 dark:border-[#4DA897]/40 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[#1E4D45]/[0.04] dark:bg-[#4DA897]/10 eink:bg-white eink-dark:bg-black p-4 space-y-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate",
												children: ["Ready to restore: ", pendingBackupFileName]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "mt-0.5 text-[11px] font-mono-num text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-300",
												children: [
													pendingBackupPayload.books.length,
													" books ·",
													" ",
													pendingBackupPayload.annotations.length,
													" highlights ·",
													" ",
													pendingBackupPayload.cards.length,
													" flashcards",
													bundledIndexPages > 0 ? ` · ${bundledIndexPages.toLocaleString()} indexed pp.` : ""
												]
											})] }),
											books.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "grid grid-cols-2 gap-1.5",
												children: [{
													id: "merge",
													label: "Merge with library"
												}, {
													id: "replace",
													label: "Replace workspace"
												}].map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => setRestoreMode(opt.id),
													className: `min-h-[42px] px-3 rounded-xl text-xs font-medium border transition-colors ${restoreMode === opt.id ? "border-[#1E4D45] bg-[#1E4D45] text-white dark:border-[#4DA897] dark:bg-[#4DA897] dark:text-[#0B0E11] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-slate-200 dark:border-[#2A333E] eink:border-black eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"}`,
													children: opt.label
												}, opt.id))
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-end gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: isBusy,
													onClick: () => setPendingBackupPayload(null),
													className: "min-h-[44px] px-3.5 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900",
													children: "Cancel"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: isBusy,
													"data-testid": "setup-confirm-restore-backup-btn",
													onClick: () => void handleConfirmRestoreBackup(),
													className: "min-h-[44px] px-4 rounded-xl bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold",
													children: "Confirm Restore"
												})]
											})
										]
									}),
									pendingIndexPayload && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-[#1E4D45]/35 dark:border-[#4DA897]/40 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[#1E4D45]/[0.04] dark:bg-[#4DA897]/10 eink:bg-white eink-dark:bg-black p-4 space-y-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate",
												children: ["Search index archive: ", pendingIndexFileName]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "mt-0.5 text-[11px] font-mono-num text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-300",
												children: [
													pendingIndexPayload.books.length,
													" archive books · matches",
													" ",
													pendingIndexPlan?.matchedBookCount ?? 0,
													" in current library"
												]
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "grid grid-cols-2 gap-1.5",
												children: [{
													id: "merge",
													label: "Fill missing pages"
												}, {
													id: "overwrite",
													label: "Overwrite index"
												}].map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => setIndexRestoreMode(opt.id),
													className: `min-h-[42px] px-3 rounded-xl text-xs font-medium border transition-colors ${indexRestoreMode === opt.id ? "border-[#1E4D45] bg-[#1E4D45] text-white dark:border-[#4DA897] dark:bg-[#4DA897] dark:text-[#0B0E11] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-slate-200 dark:border-[#2A333E] eink:border-black eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"}`,
													children: opt.label
												}, opt.id))
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-end gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: isBusy,
													onClick: () => setPendingIndexPayload(null),
													className: "min-h-[44px] px-3.5 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900",
													children: "Cancel"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: isBusy,
													"data-testid": "setup-confirm-restore-index-btn",
													onClick: () => void handleConfirmRestoreIndex(),
													className: "min-h-[44px] px-4 rounded-xl bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold",
													children: "Restore Index"
												})]
											})
										]
									}),
									missingCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-amber-400/60 dark:border-amber-600/50 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-amber-50/80 dark:bg-amber-950/30 eink:bg-white eink-dark:bg-black p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-start gap-2.5 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
												className: "w-4 h-4 mt-0.5 text-amber-700 dark:text-amber-300 eink:text-black eink-dark:text-white shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-xs font-semibold text-amber-950 dark:text-amber-100 eink:text-black eink-dark:text-white",
													children: [
														missingCount,
														" restored textbook",
														missingCount === 1 ? "" : "s",
														" need local PDF links"
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "mt-0.5 text-[11px] text-amber-900/90 dark:text-amber-200/90 eink:text-neutral-800 eink-dark:text-neutral-300",
													children: "Scan your textbooks folder to automatically attach local PDFs to your restored highlights."
												})]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											disabled: isBusy,
											"data-testid": "setup-relink-restored-btn",
											onClick: () => void handleAutoRelinkFromSetup(),
											className: "inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 rounded-xl bg-amber-600 hover:bg-amber-700 eink:bg-black eink-dark:bg-white text-white eink-dark:text-black text-xs font-semibold shrink-0 whitespace-nowrap disabled:opacity-50",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderSearch, {
												className: "w-3.5 h-3.5 shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Auto-Relink PDFs" })]
										})]
									})
								]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-5 min-w-0 lg:sticky lg:top-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							"aria-labelledby": "setup-autobackup-heading",
							className: "rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200/90 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-5 space-y-3.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderSync, {
											className: "w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
											id: "setup-autobackup-heading",
											className: "font-display text-base font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white truncate",
											children: "4. Auto-Backup Folder"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[40px] text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white cursor-pointer shrink-0",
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
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-300 leading-relaxed",
									children: "Choose where Vade saves automatic `.json` backups of your highlights, study logs, and FSRS flashcards."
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
											className: `min-h-[42px] px-2 rounded-xl text-[11px] font-medium transition-colors whitespace-nowrap ${active ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-slate-900 dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white"}`,
											children: opt.label
										}, opt.id);
									})
								}),
								autoBackupSettings.folderName && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200 truncate",
									children: [
										"Destination:",
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold",
											children: autoBackupSettings.folderName
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: isBusy,
									"data-testid": "setup-pick-backup-folder-btn",
									onClick: () => void handleLinkBackupFolder(),
									className: "w-full min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129] transition-colors disabled:opacity-50",
									children: autoBackupSettings.folderName ? "Change Auto-Backup Folder" : "Choose Auto-Backup Folder"
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							"aria-labelledby": "setup-summary-heading",
							className: "rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200/90 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-5 space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Database, {
										className: "w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										id: "setup-summary-heading",
										className: "font-display text-base font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white",
										children: "Workspace Readiness"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
									className: "divide-y divide-slate-100 dark:divide-[#1E252D] eink:divide-black/30 eink-dark:divide-white/30 text-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "py-2 flex items-center justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
												className: "text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300",
												children: "Textbooks ready"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", {
												className: "font-mono-num font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white",
												children: [
													linkedPdfsCount,
													"/",
													books.length
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "py-2 flex items-center justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
												className: "text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300",
												children: "Highlights & flashcards"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", {
												className: "font-mono-num font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white",
												children: [
													annotations.length,
													" · ",
													cards.length
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "py-2 flex items-center justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
												className: "text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300",
												children: "Indexed search pages"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
												className: "font-mono-num font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white",
												children: totalIndexedPages.toLocaleString()
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "py-2 flex items-center justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
												className: "text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300",
												children: "Offline persistence"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
												className: "font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white",
												children: storageInfo.persisted ? "Granted" : "Standard"
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2 pt-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: isBusy,
										"data-testid": "setup-finish-btn",
										onClick: () => onCompleteSetup(books.length > 0 ? "today" : "library"),
										className: "w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-5 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-sm font-semibold transition-colors disabled:opacity-50",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
												className: "w-4 h-4 shrink-0",
												"aria-hidden": "true"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: books.length > 0 ? "Finish Setup & Enter Workspace" : "Enter Empty Library" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {
												className: "w-4 h-4 shrink-0",
												"aria-hidden": "true"
											})
										]
									}), books.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: isBusy,
										"data-testid": "setup-skip-btn",
										onClick: () => onCompleteSetup("today"),
										className: "w-full min-h-[42px] px-4 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1A2129] transition-colors",
										children: "Skip setup for now"
									})]
								})
							]
						})]
					})]
				})]
			})
		]
	});
};
export { FirstRunSetupView };
