import { r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { i as require_react, r as require_react_dom, t as require_jsx_runtime } from "./react-vendor-EPqYEHRJ.js";
import { It as FolderOpen, Mn as Archive, on as CircleCheck, r as X, s as Upload, sn as CircleAlert, zt as FileText } from "./ui-vendor-CY2dek4P.js";
import { a as readObsidianDirectoryHandle, i as planObsidianVaultImport, n as getObsidianFolderPickerCapability, o as readObsidianFilesFromFileList, r as isZipFileCandidate, s as readObsidianZipFile } from "./obsidianImporter-vvQilVwE.js";
import { c as isUserCancelledSafError, f as pickObsidianMarkdownFilesViaNativeSaf, p as pickObsidianVaultFolderViaNativeSaf, s as isNativeAndroid } from "./nativeSafBridge-Cyzr51NX.js";
import { t as useBackHandler } from "./backNavigation-Dy65qZnq.js";
import { t as useDialogFocus } from "./focusManagement-CwK6rY44.js";
import { n as useScrollLock } from "./scrollLock-DQ9Cnjho.js";
import { n as useKeyboardViewport } from "./keyboardViewport-CfAlrmqE.js";
// src/components/ObsidianImportModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_react_dom = require_react_dom();
var import_jsx_runtime = require_jsx_runtime();
var ObsidianImportModal = ({ open, existingNotebooks, existingFolders, existingNotes, existingMedia = [], onClose, onConfirmImport }) => {
	const dialogRef = (0, import_react.useRef)(null);
	const folderInputRef = (0, import_react.useRef)(null);
	const zipInputRef = (0, import_react.useRef)(null);
	const filesInputRef = (0, import_react.useRef)(null);
	const sessionTokenRef = (0, import_react.useRef)(0);
	const readAbortRef = (0, import_react.useRef)(null);
	const [collection, setCollection] = (0, import_react.useState)(null);
	const [fallbackNotebookName, setFallbackNotebookName] = (0, import_react.useState)("Imported Obsidian Vault");
	const [duplicateResolution, setDuplicateResolution] = (0, import_react.useState)("skip");
	const [structureMode, setStructureMode] = (0, import_react.useState)("preserve_folders");
	const [readingSource, setReadingSource] = (0, import_react.useState)(null);
	const [readProgressLabel, setReadProgressLabel] = (0, import_react.useState)(null);
	const [importing, setImporting] = (0, import_react.useState)(false);
	const [errorMsg, setErrorMsg] = (0, import_react.useState)(null);
	const [folderNoticeMsg, setFolderNoticeMsg] = (0, import_react.useState)(null);
	const [folderCapability, setFolderCapability] = (0, import_react.useState)("directory_picker");
	useScrollLock(open);
	useDialogFocus(open, { containerRef: dialogRef });
	const { isKeyboardOpen, bottomInset } = useKeyboardViewport();
	useBackHandler(() => {
		if (open && !importing) {
			onClose();
			return true;
		}
		return false;
	}, open, { dismissOnEscape: !importing });
	(0, import_react.useEffect)(() => {
		sessionTokenRef.current += 1;
		readAbortRef.current?.abort();
		readAbortRef.current = null;
		if (open) {
			const cap = getObsidianFolderPickerCapability({ isNativeAndroid: isNativeAndroid() });
			setFolderCapability(cap);
			if (cap === "webkitdirectory") folderInputRef.current?.setAttribute("webkitdirectory", "");
			setCollection(null);
			setFallbackNotebookName("Imported Obsidian Vault");
			setDuplicateResolution("skip");
			setStructureMode("preserve_folders");
			setReadingSource(null);
			setReadProgressLabel(null);
			setImporting(false);
			setErrorMsg(null);
			setFolderNoticeMsg(null);
		}
		return () => {
			readAbortRef.current?.abort();
			readAbortRef.current = null;
		};
	}, [open]);
	const plan = (0, import_react.useMemo)(() => {
		if (!collection || collection.markdownFiles.length === 0) return null;
		return planObsidianVaultImport({
			entries: collection.markdownFiles,
			mediaFiles: collection.mediaFiles,
			existingNotebooks,
			existingFolders,
			existingNotes,
			existingMedia,
			fallbackNotebookName,
			duplicateResolution,
			structureMode
		});
	}, [
		collection,
		existingNotebooks,
		existingFolders,
		existingNotes,
		existingMedia,
		fallbackNotebookName,
		duplicateResolution,
		structureMode
	]);
	if (!open) return null;
	const readingFiles = readingSource !== null;
	const isFolderPickerBlocked = folderCapability === "unsupported_mobile_web" || folderCapability === "iframe_blocked";
	const applyScannedCollection = (result, sourceLabel) => {
		setCollection(result);
		if (result.vaultName && (sourceLabel === "folder" || sourceLabel === "zip")) setFallbackNotebookName(result.vaultName);
		if (result.markdownFiles.length === 0) setErrorMsg(sourceLabel === "zip" ? "No Markdown (.md) notes were found inside the selected .zip archive." : sourceLabel === "folder" ? "No Markdown (.md) notes were found inside the selected folder." : "No Markdown (.md) notes were found in that selection.");
	};
	const getFolderUnsupportedMessage = (cap) => cap === "iframe_blocked" ? "Folder browsing is blocked inside embedded preview windows. Use \"Import Vault (.zip)\" for a whole folder, or \"Pick .md Files\" for individual notes." : "Mobile browsers cannot browse whole folders directly. Compress your vault folder to a .zip archive and tap \"Import Vault (.zip)\", or use \"Pick .md Files\".";
	const handlePickDirectory = async () => {
		setErrorMsg(null);
		setFolderNoticeMsg(null);
		const activeToken = sessionTokenRef.current;
		if (isNativeAndroid()) {
			try {
				setReadingSource("folder");
				setReadProgressLabel("Opening folder…");
				const res = await pickObsidianVaultFolderViaNativeSaf((done, total) => {
					if (sessionTokenRef.current === activeToken) setReadProgressLabel(`Reading ${done}/${total}…`);
				});
				if (sessionTokenRef.current !== activeToken) return;
				applyScannedCollection({
					vaultName: res.vaultName,
					markdownFiles: res.files,
					mediaFiles: res.mediaFiles,
					skippedBinaryCount: res.skippedBinaryCount,
					skippedHiddenCount: res.skippedHiddenCount,
					skippedErrorCount: res.skippedErrorCount
				}, "folder");
			} catch (err) {
				if (sessionTokenRef.current === activeToken && !isUserCancelledSafError(err)) setErrorMsg(err instanceof Error ? err.message : "Unable to read the selected vault folder.");
			} finally {
				if (sessionTokenRef.current === activeToken) {
					setReadingSource(null);
					setReadProgressLabel(null);
				}
			}
			return;
		}
		const cap = getObsidianFolderPickerCapability({ isNativeAndroid: false });
		setFolderCapability(cap);
		if (cap === "iframe_blocked" || cap === "unsupported_mobile_web") {
			setFolderNoticeMsg(getFolderUnsupportedMessage(cap));
			return;
		}
		const dirPicker = window.showDirectoryPicker;
		if (cap === "directory_picker" && typeof dirPicker === "function") {
			try {
				setReadingSource("folder");
				setReadProgressLabel("Scanning Vault…");
				const dirHandle = await dirPicker({ mode: "read" });
				const result = await readObsidianDirectoryHandle(dirHandle, { onProgress: (count) => {
					if (sessionTokenRef.current === activeToken) setReadProgressLabel(`Scanning (${count})…`);
				} });
				if (sessionTokenRef.current !== activeToken) return;
				applyScannedCollection(result, "folder");
			} catch (err) {
				if (sessionTokenRef.current === activeToken) {
					const errName = err?.name;
					if (errName === "SecurityError" || errName === "NotAllowedError") {
						setFolderCapability("iframe_blocked");
						setFolderNoticeMsg(getFolderUnsupportedMessage("iframe_blocked"));
					} else if (errName !== "AbortError") setErrorMsg(err instanceof Error ? err.message : "Unable to read the selected vault folder.");
				}
			} finally {
				if (sessionTokenRef.current === activeToken) {
					setReadingSource(null);
					setReadProgressLabel(null);
				}
			}
			return;
		}
		const input = folderInputRef.current;
		if (!input) {
			setFolderNoticeMsg(getFolderUnsupportedMessage("unsupported_mobile_web"));
			return;
		}
		input.value = "";
		input.setAttribute("webkitdirectory", "");
		input.setAttribute("directory", "");
		let sawBlur = false;
		const onWindowBlur = () => {
			sawBlur = true;
		};
		window.addEventListener("blur", onWindowBlur, { once: true });
		input.click();
		window.setTimeout(() => {
			window.removeEventListener("blur", onWindowBlur);
			if (sessionTokenRef.current === activeToken && !sawBlur && document.hasFocus() && (!input.files || input.files.length === 0)) {
				setFolderCapability("unsupported_mobile_web");
				setFolderNoticeMsg(getFolderUnsupportedMessage("unsupported_mobile_web"));
			}
		}, 450);
	};
	const handlePickZipArchive = () => {
		setErrorMsg(null);
		setFolderNoticeMsg(null);
		if (zipInputRef.current) {
			zipInputRef.current.value = "";
			zipInputRef.current.click();
		}
	};
	const handlePickMarkdownFiles = async () => {
		setErrorMsg(null);
		setFolderNoticeMsg(null);
		const activeToken = sessionTokenRef.current;
		if (isNativeAndroid()) {
			try {
				setReadingSource("files");
				setReadProgressLabel("Opening picker…");
				const res = await pickObsidianMarkdownFilesViaNativeSaf((done, total) => {
					if (sessionTokenRef.current === activeToken) setReadProgressLabel(`Reading ${done}/${total}…`);
				});
				if (sessionTokenRef.current !== activeToken) return;
				applyScannedCollection({
					vaultName: res.vaultName,
					markdownFiles: res.files,
					mediaFiles: res.mediaFiles,
					skippedBinaryCount: res.skippedBinaryCount,
					skippedHiddenCount: res.skippedHiddenCount,
					skippedErrorCount: res.skippedErrorCount
				}, "files");
			} catch (err) {
				if (sessionTokenRef.current === activeToken && !isUserCancelledSafError(err)) setErrorMsg(err instanceof Error ? err.message : "Unable to read the selected Markdown files.");
			} finally {
				if (sessionTokenRef.current === activeToken) {
					setReadingSource(null);
					setReadProgressLabel(null);
				}
			}
			return;
		}
		if (filesInputRef.current) {
			filesInputRef.current.value = "";
			filesInputRef.current.click();
		}
	};
	const handleFilesSnapshotSelected = async (files, sourceLabel, inputEl) => {
		if (files.length === 0) return;
		const activeToken = sessionTokenRef.current;
		readAbortRef.current?.abort();
		const controller = new AbortController();
		readAbortRef.current = controller;
		const zipFiles = files.filter((f) => isZipFileCandidate(f.name, f.type));
		const looseFiles = files.filter((f) => !isZipFileCandidate(f.name, f.type));
		const effectiveSource = zipFiles.length > 0 ? "zip" : sourceLabel;
		setErrorMsg(null);
		setFolderNoticeMsg(null);
		setReadingSource(effectiveSource);
		setReadProgressLabel(effectiveSource === "zip" ? "Scanning .zip index…" : `Reading ${files.length} file${files.length === 1 ? "" : "s"}…`);
		try {
			let finalResult;
			if (zipFiles.length > 0) {
				const mergedMarkdown = [];
				const mergedMedia = [];
				let skippedBinaryCount = 0;
				let skippedHiddenCount = 0;
				let skippedErrorCount = 0;
				let resolvedVaultName = "";
				for (const zipFile of zipFiles) {
					const zipRes = await readObsidianZipFile(zipFile, {
						signal: controller.signal,
						onProgress: (processed, total) => {
							if (sessionTokenRef.current === activeToken) setReadProgressLabel(`Unpacking ${processed}/${total}…`);
						}
					});
					if (!resolvedVaultName && zipRes.vaultName) resolvedVaultName = zipRes.vaultName;
					mergedMarkdown.push(...zipRes.markdownFiles);
					if (zipRes.mediaFiles) mergedMedia.push(...zipRes.mediaFiles);
					skippedBinaryCount += zipRes.skippedBinaryCount;
					skippedHiddenCount += zipRes.skippedHiddenCount;
					skippedErrorCount += zipRes.skippedErrorCount ?? 0;
				}
				if (looseFiles.length > 0) {
					const looseRes = await readObsidianFilesFromFileList(looseFiles, {
						signal: controller.signal,
						onProgress: (processed, total) => {
							if (sessionTokenRef.current === activeToken) setReadProgressLabel(`Reading ${processed}/${total}…`);
						}
					});
					mergedMarkdown.push(...looseRes.markdownFiles);
					if (looseRes.mediaFiles) mergedMedia.push(...looseRes.mediaFiles);
					skippedBinaryCount += looseRes.skippedBinaryCount;
					skippedHiddenCount += looseRes.skippedHiddenCount;
					skippedErrorCount += looseRes.skippedErrorCount ?? 0;
				}
				finalResult = {
					vaultName: resolvedVaultName || "Imported Obsidian Vault",
					markdownFiles: mergedMarkdown,
					mediaFiles: mergedMedia,
					skippedBinaryCount,
					skippedHiddenCount,
					skippedErrorCount
				};
			} else finalResult = await readObsidianFilesFromFileList(files, {
				signal: controller.signal,
				onProgress: (processed, total) => {
					if (sessionTokenRef.current === activeToken) setReadProgressLabel(`Reading ${processed}/${total}…`);
				}
			});
			if (sessionTokenRef.current !== activeToken) return;
			applyScannedCollection(finalResult, effectiveSource);
		} catch (err) {
			if (sessionTokenRef.current === activeToken && !controller.signal.aborted) setErrorMsg(err instanceof Error ? err.message : effectiveSource === "zip" ? "Failed to unpack selected .zip archive." : "Failed to parse selected Markdown files.");
		} finally {
			if (inputEl) inputEl.value = "";
			if (readAbortRef.current === controller) readAbortRef.current = null;
			if (sessionTokenRef.current === activeToken) {
				setReadingSource(null);
				setReadProgressLabel(null);
			}
		}
	};
	const handleConfirm = async () => {
		if (!plan) return;
		const activeToken = sessionTokenRef.current;
		setImporting(true);
		setErrorMsg(null);
		try {
			await new Promise((resolve) => setTimeout(resolve, 0));
			await onConfirmImport(plan);
			if (sessionTokenRef.current === activeToken) onClose();
		} catch (err) {
			if (sessionTokenRef.current === activeToken) setErrorMsg(err instanceof Error ? err.message : "Vault import failed.");
		} finally {
			if (sessionTokenRef.current === activeToken) setImporting(false);
		}
	};
	const totalPendingChanges = (plan?.notesToCreate.length ?? 0) + (plan?.notesToUpdate.length ?? 0);
	const modalNode = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "obsidian-import-title",
		onClick: (e) => {
			if (e.target === e.currentTarget && !importing) onClose();
		},
		style: isKeyboardOpen && bottomInset > 0 ? { paddingBottom: `${bottomInset}px` } : void 0,
		className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4 overscroll-none vade-backdrop-in",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: dialogRef,
			className: "w-full sm:max-w-lg vade-vv-sheet-max-h flex flex-col rounded-t-3xl sm:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe vade-sheet-up sm:vade-modal-in",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-5 py-4 border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, {
						className: "w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "obsidian-import-title",
						className: "font-display text-base font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate",
						children: "Import Obsidian Vault"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: importing,
					onClick: onClose,
					"aria-label": "Close Obsidian vault importer",
					className: "vade-icon-btn shrink-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-5 space-y-4 overflow-y-auto overscroll-contain",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white leading-relaxed",
						children: isFolderPickerBlocked ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							"Compress your Obsidian vault folder to a",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
								className: "font-mono-num",
								children: ".zip"
							}),
							" file in your device Files app and tap",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "font-semibold",
								children: "Import Vault (.zip)"
							}),
							" to preserve subfolders, YAML tags, and ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
								className: "font-mono-num",
								children: "[[wikilinks]]"
							}),
							"."
						] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							"Pick your Obsidian vault folder (or a ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
								className: "font-mono-num",
								children: ".zip"
							}),
							" ",
							"archive) to preserve subfolders, YAML frontmatter tags, inline",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
								className: "font-mono-num",
								children: "#tags"
							}),
							", and",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
								className: "font-mono-num",
								children: "[[wikilinks]]"
							}),
							". Hidden folders like",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
								className: "font-mono-num",
								children: ".obsidian"
							}),
							" are skipped automatically."
						] })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						ref: folderInputRef,
						type: "file",
						multiple: true,
						className: "sr-only",
						tabIndex: -1,
						"aria-hidden": "true",
						onChange: (e) => {
							const inputEl = e.currentTarget;
							const snapshot = inputEl.files ? Array.from(inputEl.files) : [];
							handleFilesSnapshotSelected(snapshot, "folder", inputEl);
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						ref: zipInputRef,
						type: "file",
						accept: ".zip,application/zip,application/x-zip-compressed",
						className: "sr-only",
						tabIndex: -1,
						"aria-hidden": "true",
						"data-testid": "obsidian-zip-file-input",
						onChange: (e) => {
							const inputEl = e.currentTarget;
							const snapshot = inputEl.files ? Array.from(inputEl.files) : [];
							handleFilesSnapshotSelected(snapshot, "zip", inputEl);
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						ref: filesInputRef,
						type: "file",
						multiple: true,
						accept: ".md,.markdown,.zip,text/markdown,text/x-markdown,text/plain,application/zip,application/x-zip-compressed,image/*,audio/*,video/*,application/pdf,.png,.jpg,.jpeg,.webp,.gif,.svg,.avif,.mp3,.wav,.m4a,.ogg,.aac,.flac,.mp4,.webm,.mov,.pdf",
						className: "sr-only",
						tabIndex: -1,
						"aria-hidden": "true",
						onChange: (e) => {
							const inputEl = e.currentTarget;
							const snapshot = inputEl.files ? Array.from(inputEl.files) : [];
							handleFilesSnapshotSelected(snapshot, "files", inputEl);
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `grid grid-cols-1 gap-2.5 ${isFolderPickerBlocked ? "sm:grid-cols-2" : "sm:grid-cols-3"}`,
						children: [
							!isFolderPickerBlocked && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: readingFiles || importing,
								onClick: () => void handlePickDirectory(),
								"data-testid": "pick-obsidian-folder-btn",
								className: "vade-btn-secondary w-full !min-h-[44px] text-xs !border-[var(--vade-accent-border)] !bg-[var(--vade-accent-soft)] !text-[var(--vade-accent-text)] font-semibold whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderOpen, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate",
									children: readingSource === "folder" ? readProgressLabel || "Scanning Vault…" : "Choose Vault Folder"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: readingFiles || importing,
								onClick: handlePickZipArchive,
								"data-testid": "import-obsidian-zip-btn",
								className: `vade-btn-secondary w-full !min-h-[44px] text-xs whitespace-nowrap ${isFolderPickerBlocked ? "!border-[var(--vade-accent-border)] !bg-[var(--vade-accent-soft)] !text-[var(--vade-accent-text)] font-semibold" : ""}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Archive, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate",
									children: readingSource === "zip" ? readProgressLabel || "Unpacking .zip…" : "Import Vault (.zip)"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: readingFiles || importing,
								onClick: () => void handlePickMarkdownFiles(),
								"data-testid": "pick-obsidian-files-btn",
								className: "vade-btn-secondary w-full !min-h-[44px] text-xs whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate",
									children: readingSource === "files" ? readProgressLabel || "Reading Notes…" : "Pick .md Files"
								})]
							})
						]
					}),
					folderNoticeMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						"data-testid": "obsidian-folder-capability-notice",
						className: "rounded-xl border border-[var(--vade-accent-border)] bg-[var(--vade-accent-soft)] px-3.5 py-2.5 text-xs text-[var(--vade-ink)] eink:bg-white eink:text-black eink:border-black eink-dark:bg-black eink-dark:text-white eink-dark:border-white flex items-start gap-2 leading-relaxed",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {
							className: "w-4 h-4 shrink-0 mt-0.5 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "min-w-0 break-words",
							children: folderNoticeMsg
						})]
					}),
					errorMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-rose-300 dark:border-rose-500/40 bg-rose-50/90 dark:bg-rose-950/30 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-200 flex items-start gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {
							className: "w-4 h-4 shrink-0 mt-0.5",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "min-w-0 break-words",
							children: errorMsg
						})]
					}),
					collection && plan && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3.5 pt-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/75 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-3.5 space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1.5 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
												className: "w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "truncate",
												children: collection.vaultName
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-mono-num text-[11px] text-slate-500 dark:text-slate-400 shrink-0",
											children: [
												collection.markdownFiles.length,
												" .md",
												(collection.mediaFiles?.length ?? 0) > 0 ? ` · ${collection.mediaFiles.length} media` : ""
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-3 sm:grid-cols-5 gap-2 text-center pt-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-xl border border-[var(--vade-border)] bg-[var(--vade-surface-card)] px-2 py-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "font-mono-num text-base font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white",
													children: plan.previewSummary.newNoteCount
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[11px] text-slate-500 dark:text-slate-400",
													children: "New Notes"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-xl border border-[var(--vade-border)] bg-[var(--vade-surface-card)] px-2 py-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "font-mono-num text-base font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
													children: plan.previewSummary.updatedNoteCount
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[11px] text-slate-500 dark:text-slate-400",
													children: "Updated"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-xl border border-[var(--vade-border)] bg-[var(--vade-surface-card)] px-2 py-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "font-mono-num text-base font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
													children: plan.previewSummary.folderCount
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[11px] text-slate-500 dark:text-slate-400",
													children: "Folders"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-xl border border-[var(--vade-border)] bg-[var(--vade-surface-card)] px-2 py-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "font-mono-num text-base font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
													children: plan.previewSummary.notebookNames.length
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[11px] text-slate-500 dark:text-slate-400",
													children: "Notebooks"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-xl border border-[var(--vade-border)] bg-[var(--vade-surface-card)] px-2 py-2 col-span-2 sm:col-span-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "font-mono-num text-base font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
													children: plan.previewSummary.attachmentCount
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[11px] text-slate-500 dark:text-slate-400",
													children: "Media"
												})]
											})
										]
									}),
									(plan.skippedDuplicateCount > 0 || collection.skippedBinaryCount > 0 || collection.skippedHiddenCount > 0 || (collection.skippedErrorCount ?? 0) > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px] font-mono-num text-slate-500 dark:text-slate-400 pt-1 break-words",
										children: [
											"Skipped: ",
											plan.skippedDuplicateCount,
											" duplicates · ",
											collection.skippedBinaryCount,
											" ",
											"unsupported files · ",
											collection.skippedHiddenCount,
											" hidden entries",
											(collection.skippedErrorCount ?? 0) > 0 ? ` · ${collection.skippedErrorCount} unreadable` : ""
										]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
									children: "Folder Structure"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "vade-segmented-track grid grid-cols-2 gap-1",
									children: [{
										id: "preserve_folders",
										label: "Preserve Folder Tree"
									}, {
										id: "top_dir_as_notebook",
										label: "Top Folders → Notebooks"
									}].map((mode) => {
										const active = structureMode === mode.id;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setStructureMode(mode.id),
											"aria-pressed": active,
											className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] min-w-0 px-2 py-1 rounded-lg text-[11px] font-semibold leading-tight text-center transition-colors ${active ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white"}`,
											children: mode.label
										}, mode.id);
									})
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									htmlFor: "obsidian-fallback-notebook",
									className: "block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
									children: structureMode === "preserve_folders" ? "Vault Notebook Name" : "Fallback Notebook for Root Notes"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									id: "obsidian-fallback-notebook",
									type: "text",
									value: fallbackNotebookName,
									onChange: (e) => setFallbackNotebookName(e.target.value),
									className: "w-full min-h-[38px] px-3 rounded-lg bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
									children: "Duplicate Title Handling"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "vade-segmented-track grid grid-cols-3 gap-1",
									children: [
										{
											id: "skip",
											label: "Skip Existing"
										},
										{
											id: "update_newer",
											label: "Update Newer"
										},
										{
											id: "copy",
											label: "Import Copies"
										}
									].map((mode) => {
										const active = duplicateResolution === mode.id;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setDuplicateResolution(mode.id),
											"aria-pressed": active,
											className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] min-w-0 px-1.5 sm:px-2.5 py-1 rounded-lg text-[11px] font-semibold leading-tight text-center transition-colors ${active ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white"}`,
											children: mode.label
										}, mode.id);
									})
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-end gap-2 pt-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: importing,
							onClick: onClose,
							className: "vade-btn-ghost text-xs",
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: !plan || totalPendingChanges === 0 || importing,
							onClick: () => void handleConfirm(),
							"data-testid": "confirm-obsidian-import-btn",
							className: "vade-btn-primary text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, {
								className: "w-4 h-4 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: importing ? "Importing…" : totalPendingChanges > 0 ? `Import ${totalPendingChanges} Notes` : "Import Notes" })]
						})]
					})
				]
			})]
		})
	});
	return typeof document !== "undefined" ? (0, import_react_dom.createPortal)(modalNode, document.body) : modalNode;
};
export { ObsidianImportModal };
