import { n as __toESM } from "./rolldown-runtime-C78Zp_UF.js";
import { i as require_react, r as require_react_dom, t as require_jsx_runtime } from "./react-vendor-CWbqSnoh.js";
import { Kt as ClipboardPaste, L as Plus, Nt as Eye, Pt as EyeOff, T as ShieldCheck, a as WandSparkles, f as Trash2, hn as ArrowUp, in as Check, it as ListTree, k as ScanText, nn as ChevronLeft, r as X, tn as ChevronRight, xn as ArrowDown } from "./ui-vendor-CDnfzs-w.js";
import { E as parsePlainTextToc, T as buildTopicsFromParsedToc, a as deepScanPdfStructure, i as deepScanOpenPdfStructure, o as detectOpenPdfPageOffsetQuick, s as detectPdfPageOffsetQuick, w as buildTopicTreeFromDraftRows } from "./pdfReaderEngine-WgRVIQxN.js";
import { f as isActiveStudyTopic, y as mergeRefreshedOutlineTopics } from "./topicEngine-DOO-oYna.js";
import { t as useBackHandler } from "./backNavigation-DcH8YYhD.js";
import { t as useDialogFocus } from "./focusManagement-BWsW1hTO.js";
import { n as useScrollLock } from "./scrollLock-ebcE9Eb-.js";
import { n as useKeyboardViewport, t as PROSE_IME_PROPS } from "./keyboardViewport-CXW76ODj.js";
// src/components/TocEditorModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_react_dom = require_react_dom();
var import_jsx_runtime = require_jsx_runtime();
function seedDraftRowsFromBook(book) {
	return book.topics.map((t) => ({
		id: t.id,
		title: t.title,
		startPage: t.startPage,
		endPage: t.endPage,
		depth: Math.max(0, Math.min(6, t.depth || 0)),
		excluded: Boolean(t.excluded)
	}));
}
function toPositiveInt(raw) {
	const trimmed = raw.trim();
	if (!trimmed) return null;
	const parsed = Number.parseInt(trimmed, 10);
	return Number.isFinite(parsed) && parsed >= 1 ? parsed : null;
}
var TocEditorModal = ({ open, book, initialTab = "scan", pdfDoc = null, onGetPdfSource, onApplyBook, onNotify, onClose }) => {
	const modalRef = (0, import_react.useRef)(null);
	const [activeTab, setActiveTab] = (0, import_react.useState)(initialTab);
	const [tocStartInput, setTocStartInput] = (0, import_react.useState)("");
	const [tocEndInput, setTocEndInput] = (0, import_react.useState)("");
	const [scanPrintedPage1Input, setScanPrintedPage1Input] = (0, import_react.useState)("");
	const [forceBodyHeadingsOnly, setForceBodyHeadingsOnly] = (0, import_react.useState)(false);
	const [ignoreEmbeddedOutline, setIgnoreEmbeddedOutline] = (0, import_react.useState)(false);
	const [scanBusy, setScanBusy] = (0, import_react.useState)(false);
	const [scanStatusText, setScanStatusText] = (0, import_react.useState)("");
	const [scanResult, setScanResult] = (0, import_react.useState)(null);
	const [scanEmptyHint, setScanEmptyHint] = (0, import_react.useState)(false);
	const [pastedText, setPastedText] = (0, import_react.useState)("");
	const [pastePageMode, setPastePageMode] = (0, import_react.useState)("printed");
	const [pastePrintedPage1Input, setPastePrintedPage1Input] = (0, import_react.useState)("");
	const [pasteOffsetLabel, setPasteOffsetLabel] = (0, import_react.useState)(null);
	const [detectPasteOffsetBusy, setDetectPasteOffsetBusy] = (0, import_react.useState)(false);
	const [draftRows, setDraftRows] = (0, import_react.useState)([]);
	useScrollLock(open && Boolean(book));
	useDialogFocus(open && Boolean(book), { containerRef: modalRef });
	const { isCompactLandscape, isKeyboardOpen, bottomInset } = useKeyboardViewport();
	useBackHandler(() => {
		if (open && book) {
			onClose();
			return true;
		}
		return false;
	}, open && Boolean(book), { dismissOnEscape: true });
	(0, import_react.useEffect)(() => {
		if (!open || !book) return;
		setActiveTab(initialTab);
		setTocStartInput("");
		setTocEndInput("");
		setScanPrintedPage1Input(book.enrichmentMeta?.printedPage1PdfPage ? String(book.enrichmentMeta.printedPage1PdfPage) : "");
		setForceBodyHeadingsOnly(false);
		setIgnoreEmbeddedOutline(false);
		setScanBusy(false);
		setScanStatusText("");
		setScanResult(null);
		setScanEmptyHint(false);
		setPastedText("");
		setPastePageMode("printed");
		setPastePrintedPage1Input(book.enrichmentMeta?.printedPage1PdfPage ? String(book.enrichmentMeta.printedPage1PdfPage) : book.coreStartPage > 1 ? String(book.coreStartPage) : "");
		setPasteOffsetLabel(null);
		setDetectPasteOffsetBusy(false);
		setDraftRows(seedDraftRowsFromBook(book));
	}, [
		open,
		book?.id,
		initialTab
	]);
	const parsedPasteEntries = (0, import_react.useMemo)(() => {
		if (!pastedText.trim()) return [];
		return parsePlainTextToc(pastedText);
	}, [pastedText]);
	const pasteOffset = (0, import_react.useMemo)(() => {
		if (!book || pastePageMode === "pdf") return 0;
		const anchor = toPositiveInt(pastePrintedPage1Input);
		if (!anchor) return 0;
		return Math.min(book.totalPages - 1, Math.max(0, anchor - 1));
	}, [
		book,
		pastePageMode,
		pastePrintedPage1Input
	]);
	const pastePreviewBuilt = (0, import_react.useMemo)(() => {
		if (!book || parsedPasteEntries.length === 0) return null;
		return buildTopicsFromParsedToc(book.id, parsedPasteEntries, book.totalPages, pasteOffset);
	}, [
		book,
		parsedPasteEntries,
		pasteOffset
	]);
	const pasteFirstSample = (0, import_react.useMemo)(() => {
		if (!book || parsedPasteEntries.length === 0) return null;
		const first = parsedPasteEntries[0];
		const mappedPage = Math.max(1, Math.min(book.totalPages, first.printedPage + pasteOffset));
		return {
			title: first.title,
			rawPage: first.printedPage,
			mappedPage
		};
	}, [
		book,
		parsedPasteEntries,
		pasteOffset
	]);
	const manualBuiltPreview = (0, import_react.useMemo)(() => {
		if (!book) return {
			activeCount: 0,
			hiddenCount: 0
		};
		const built = buildTopicTreeFromDraftRows(book.id, draftRows, book.totalPages);
		return {
			activeCount: built.topics.filter(isActiveStudyTopic).length,
			hiddenCount: built.topics.filter((t) => !t.isContainerNode && t.excluded).length
		};
	}, [book, draftRows]);
	if (!open || !book) return null;
	const handleRunSmartScan = async () => {
		if (scanBusy) return;
		setScanBusy(true);
		setScanEmptyHint(false);
		setScanStatusText("Inspecting PDF Contents & typography headings…");
		try {
			const rawStart = toPositiveInt(tocStartInput);
			const rawEnd = toPositiveInt(tocEndInput);
			const tocStartPage = rawStart ? Math.max(1, Math.min(book.totalPages, rawStart)) : void 0;
			const tocEndPage = rawEnd && tocStartPage ? Math.max(tocStartPage, Math.min(book.totalPages, rawEnd)) : rawEnd ? Math.max(1, Math.min(book.totalPages, rawEnd)) : void 0;
			const overrideAnchor = toPositiveInt(scanPrintedPage1Input);
			const scanOpts = {
				tocStartPage: forceBodyHeadingsOnly ? void 0 : tocStartPage,
				tocEndPage: forceBodyHeadingsOnly ? void 0 : tocEndPage ?? tocStartPage,
				printedPage1PdfPageOverride: overrideAnchor,
				forceBodyHeadingsOnly,
				ignoreEmbeddedOutline
			};
			let result = null;
			if (onGetPdfSource) {
				const source = await onGetPdfSource(book);
				if (source) result = await deepScanPdfStructure(book.id, source, book.totalPages, (msg) => setScanStatusText(msg), scanOpts);
				else if (pdfDoc) result = await deepScanOpenPdfStructure(pdfDoc, book.id, book.totalPages, (msg) => setScanStatusText(msg), scanOpts);
				else {
					onNotify?.({
						message: "Local PDF file is missing or unlinked. Relink PDF first or use Paste Text.",
						tone: "warning"
					});
					setScanResult(null);
					setScanEmptyHint(true);
					return;
				}
			} else if (pdfDoc) result = await deepScanOpenPdfStructure(pdfDoc, book.id, book.totalPages, (msg) => setScanStatusText(msg), scanOpts);
			else {
				onNotify?.({
					message: "No PDF handle available to scan — try Paste Text or Manual Chapters.",
					tone: "warning"
				});
				setScanEmptyHint(true);
				return;
			}
			if (result.topics.filter(isActiveStudyTopic).length === 0) {
				setScanResult(null);
				setScanEmptyHint(true);
			} else {
				setScanResult(result);
				setScanEmptyHint(false);
			}
		} catch (err) {
			const msg = err instanceof Error ? err.message : "PDF scan could not complete.";
			onNotify?.({
				message: msg,
				tone: "error"
			});
			setScanEmptyHint(true);
		} finally {
			setScanBusy(false);
			setScanStatusText("");
		}
	};
	const handleApplyScanResult = () => {
		if (!scanResult || scanResult.topics.length === 0) return;
		const detectionMethod = scanResult.usedEmbeddedOutline ? "outline" : scanResult.usedPrintedToc ? "deep_scan" : "typography";
		const merged = mergeRefreshedOutlineTopics(book, scanResult.topics, detectionMethod, scanResult.coreStartPage, scanResult.coreEndPage);
		const updated = scanResult.offsetDetection ? {
			...merged,
			enrichmentMeta: {
				...merged.enrichmentMeta ?? {
					schemaVersion: 1,
					importedAt: Date.now(),
					sourceLabel: "Offline TOC Scan",
					pageNumberType: "printed",
					mergeMode: "replace"
				},
				printedPage1PdfPage: scanResult.offsetDetection.printedPage1PdfPage
			}
		} : merged;
		onApplyBook(updated);
		const activeCount = updated.topics.filter(isActiveStudyTopic).length;
		onNotify?.({
			message: `Updated Table of Contents for "${book.title}" · ${activeCount} sections.`,
			tone: "success"
		});
		onClose();
	};
	const handleDetectPasteOffset = async () => {
		if (detectPasteOffsetBusy) return;
		setDetectPasteOffsetBusy(true);
		try {
			let detected = null;
			if (pdfDoc) detected = await detectOpenPdfPageOffsetQuick(pdfDoc, parsedPasteEntries.slice(0, 8));
			else if (onGetPdfSource) {
				const source = await onGetPdfSource(book);
				if (source) detected = await detectPdfPageOffsetQuick(source, parsedPasteEntries.slice(0, 8));
			}
			if (detected && detected.printedPage1PdfPage >= 1) {
				setPastePrintedPage1Input(String(detected.printedPage1PdfPage));
				setPasteOffsetLabel(detected.sourceLabel);
				onNotify?.({
					message: detected.sourceLabel,
					tone: "success"
				});
			} else onNotify?.({
				message: "Could not auto-detect Printed Page 1 from PDF — type the PDF page number directly.",
				tone: "warning"
			});
		} catch {
			onNotify?.({
				message: "Could not inspect PDF page offset.",
				tone: "warning"
			});
		} finally {
			setDetectPasteOffsetBusy(false);
		}
	};
	const handleLoadParsedIntoManual = () => {
		if (!pastePreviewBuilt || pastePreviewBuilt.topics.length === 0) return;
		setDraftRows(pastePreviewBuilt.topics.map((t) => ({
			id: t.id,
			title: t.title,
			startPage: t.startPage,
			endPage: t.endPage,
			depth: Math.max(0, Math.min(6, t.depth || 0)),
			excluded: Boolean(t.excluded)
		})));
		setActiveTab("manual");
	};
	const handleApplyPastedToc = () => {
		if (!pastePreviewBuilt || pastePreviewBuilt.topics.length === 0) return;
		const merged = mergeRefreshedOutlineTopics(book, pastePreviewBuilt.topics, "deep_scan", pastePreviewBuilt.coreStartPage, pastePreviewBuilt.coreEndPage);
		const printedAnchor = pastePageMode === "printed" ? toPositiveInt(pastePrintedPage1Input) : null;
		const updated = printedAnchor ? {
			...merged,
			enrichmentMeta: {
				...merged.enrichmentMeta ?? {
					schemaVersion: 1,
					importedAt: Date.now(),
					sourceLabel: "Pasted Printed TOC",
					pageNumberType: "printed",
					mergeMode: "replace"
				},
				printedPage1PdfPage: printedAnchor
			}
		} : merged;
		onApplyBook(updated);
		const activeCount = updated.topics.filter(isActiveStudyTopic).length;
		onNotify?.({
			message: `Applied pasted Table of Contents · ${activeCount} sections.`,
			tone: "success"
		});
		onClose();
	};
	const handleMoveDraftRow = (index, delta) => {
		setDraftRows((prev) => {
			const target = index + delta;
			if (target < 0 || target >= prev.length) return prev;
			const next = [...prev];
			const [item] = next.splice(index, 1);
			next.splice(target, 0, item);
			return next;
		});
	};
	const handleUpdateDraftRow = (index, patch) => {
		setDraftRows((prev) => prev.map((row, i) => {
			if (i !== index) return row;
			const merged = {
				...row,
				...patch
			};
			if (merged.endPage < merged.startPage) merged.endPage = merged.startPage;
			return merged;
		}));
	};
	const handleAddDraftRow = (depth) => {
		setDraftRows((prev) => {
			const last = prev[prev.length - 1];
			const nextStart = last ? Math.min(book.totalPages, Math.max(1, last.endPage + 1)) : book.coreStartPage || 1;
			const clampedDepth = prev.length === 0 ? 0 : Math.min(depth, prev[prev.length - 1].depth + 1, 6);
			return [...prev, {
				id: `manual_${Date.now()}_${prev.length}`,
				title: clampedDepth === 0 ? `Chapter ${prev.length + 1}` : `Subtopic ${prev.length + 1}`,
				startPage: nextStart,
				endPage: Math.min(book.totalPages, nextStart + 10),
				depth: clampedDepth,
				excluded: false
			}];
		});
	};
	const handleAutoFillEndPages = () => {
		setDraftRows((prev) => prev.map((row, idx) => {
			const nextRow = prev[idx + 1];
			if (!nextRow) return {
				...row,
				endPage: Math.max(row.startPage, book.totalPages)
			};
			if (nextRow.startPage > row.startPage) return {
				...row,
				endPage: Math.max(row.startPage, nextRow.startPage - 1)
			};
			return {
				...row,
				endPage: Math.max(row.startPage, row.endPage)
			};
		}));
	};
	const handleApplyManualRows = () => {
		const built = buildTopicTreeFromDraftRows(book.id, draftRows, book.totalPages);
		if (built.topics.length === 0) {
			onNotify?.({
				message: "Add at least one chapter row with a title before saving.",
				tone: "warning"
			});
			return;
		}
		const updated = mergeRefreshedOutlineTopics(book, built.topics, "deep_scan", built.coreStartPage, built.coreEndPage);
		onApplyBook(updated);
		const activeCount = updated.topics.filter(isActiveStudyTopic).length;
		onNotify?.({
			message: `Saved Table of Contents · ${activeCount} sections.`,
			tone: "success"
		});
		onClose();
	};
	const modalContent = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "toc-editor-title",
		"data-testid": "toc-editor-modal",
		onClick: (e) => {
			if (e.target === e.currentTarget) onClose();
		},
		style: isKeyboardOpen && bottomInset > 0 ? { paddingBottom: `${bottomInset}px` } : void 0,
		className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs overscroll-none p-0 sm:p-4 vade-backdrop-in",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: modalRef,
			className: "w-full sm:max-w-3xl max-h-[92dvh] vade-vv-sheet-max-h sm:max-h-[90dvh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border-t sm:border border-slate-200 dark:border-[#26303B] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe vade-sheet-up sm:vade-modal-in",
			children: [
				!isCompactLandscape && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "sm:hidden flex justify-center pt-2.5 pb-0.5 shrink-0",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600 eink:bg-black eink-dark:bg-white" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `${isCompactLandscape ? "px-4 py-2.5" : "px-5 py-3.5"} border-b border-slate-200 dark:border-[#232B35] eink:border-black eink-dark:border-white flex items-center justify-between gap-3 shrink-0`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListTree, {
							className: "w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								id: "toc-editor-title",
								className: "font-display text-base font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white truncate",
								children: "Detect & Edit Table of Contents"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
								children: [
									book.title,
									" · ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono-num",
										children: book.totalPages
									}),
									" PDF pp."
								]
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						"aria-label": "Close Table of Contents editor",
						className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "px-4 sm:px-5 pt-3 pb-2 border-b border-slate-200/70 dark:border-[#1E252D] eink:border-black eink-dark:border-white shrink-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						role: "tablist",
						"aria-label": "Table of contents workflow",
						className: "grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black eink:border eink:border-black eink-dark:border eink-dark:border-white",
						children: [
							{
								id: "scan",
								label: "Detect TOC",
								icon: ScanText
							},
							{
								id: "paste",
								label: "Paste Text",
								icon: ClipboardPaste
							},
							{
								id: "manual",
								label: `Edit Tree (${draftRows.length})`,
								icon: ListTree
							}
						].map((tab) => {
							const Icon = tab.icon;
							const active = activeTab === tab.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								role: "tab",
								"aria-selected": active,
								"data-testid": `toc-editor-tab-${tab.id}`,
								onClick: () => setActiveTab(tab.id),
								className: `min-h-[42px] px-2.5 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${active ? "bg-white dark:bg-[#1C232C] text-[#1E4D45] dark:text-[#7CD0BF] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate",
									children: tab.label
								})]
							}, tab.id);
						})
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					"data-vade-scroll-container": "true",
					className: "min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-[#1E4D45]/[0.06] dark:bg-[#4DA897]/10 eink:bg-white eink-dark:bg-black border border-[#1E4D45]/25 dark:border-[#4DA897]/30 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white px-3.5 py-2.5 flex items-center gap-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
								className: "w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
								children: "Your reading completion, highlights, bookmarks, and flashcards are preserved across TOC updates."
							})]
						}),
						activeTab === "scan" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-4 space-y-3.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0 flex-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
												children: "Automatic TOC Detection"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 leading-relaxed",
												children: scanBusy ? scanStatusText || "Detecting Table of Contents…" : "Verifies embedded PDF bookmarks, parses printed Contents, or extracts bold chapter headings automatically."
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											disabled: scanBusy,
											"data-testid": "run-smart-toc-scan-btn",
											onClick: () => void handleRunSmartScan(),
											className: "w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold disabled:opacity-50 shrink-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanText, {
												className: `w-4 h-4 shrink-0 ${scanBusy ? "animate-pulse" : ""}`,
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: scanBusy ? "Detecting…" : "Detect TOC" })]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
										className: "pt-2 border-t border-slate-200/70 dark:border-[#1E252D] eink:border-black eink-dark:border-white",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
											className: "text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white cursor-pointer select-none min-h-[36px] flex items-center",
											children: "Optional scan hints & overrides"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-3 space-y-3",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
															htmlFor: "toc-scan-from",
															className: "block text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
															children: "Contents start PDF p."
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
															id: "toc-scan-from",
															"data-testid": "toc-scan-start-input",
															type: "number",
															min: 1,
															max: book.totalPages,
															disabled: forceBodyHeadingsOnly,
															value: tocStartInput,
															onChange: (e) => setTocStartInput(e.target.value),
															placeholder: forceBodyHeadingsOnly ? "Skipped" : "Auto",
															className: "mt-1 w-full min-h-[42px] px-3 rounded-lg border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black font-mono-num text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white disabled:opacity-45"
														})] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
															htmlFor: "toc-scan-to",
															className: "block text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
															children: "Contents end PDF p."
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
															id: "toc-scan-to",
															"data-testid": "toc-scan-end-input",
															type: "number",
															min: 1,
															max: book.totalPages,
															disabled: forceBodyHeadingsOnly,
															value: tocEndInput,
															onChange: (e) => setTocEndInput(e.target.value),
															placeholder: forceBodyHeadingsOnly ? "Skipped" : "Auto",
															className: "mt-1 w-full min-h-[42px] px-3 rounded-lg border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black font-mono-num text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white disabled:opacity-45"
														})] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
															htmlFor: "toc-scan-offset",
															className: "block text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
															children: "Printed p.1 = PDF p."
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
															id: "toc-scan-offset",
															"data-testid": "toc-scan-offset-input",
															type: "number",
															min: 1,
															max: book.totalPages,
															value: scanPrintedPage1Input,
															onChange: (e) => setScanPrintedPage1Input(e.target.value),
															placeholder: "Auto-detect",
															className: "mt-1 w-full min-h-[42px] px-3 rounded-lg border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black font-mono-num text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
														})] })
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
													className: "flex items-center gap-2.5 cursor-pointer select-none",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														type: "checkbox",
														"data-testid": "toc-scan-ignore-outline-toggle",
														checked: ignoreEmbeddedOutline,
														onChange: (e) => setIgnoreEmbeddedOutline(e.target.checked),
														className: "w-4 h-4 rounded border-slate-300 dark:border-slate-600 accent-[#1E4D45] dark:accent-[#4DA897]"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[11px] font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
														children: "Ignore embedded PDF bookmarks (force page scan)"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
													className: "flex items-center gap-2.5 cursor-pointer select-none",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														type: "checkbox",
														"data-testid": "toc-scan-body-only-toggle",
														checked: forceBodyHeadingsOnly,
														onChange: (e) => setForceBodyHeadingsOnly(e.target.checked),
														className: "w-4 h-4 rounded border-slate-300 dark:border-slate-600 accent-[#1E4D45] dark:accent-[#4DA897]"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[11px] font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
														children: "Scan body chapter headings only (skip front-matter Contents pages)"
													})]
												})
											]
										})]
									})]
								}),
								scanEmptyHint && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-amber-300/70 dark:border-amber-700/60 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-amber-50/70 dark:bg-amber-950/25 eink:bg-white eink-dark:bg-black p-4 space-y-2.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-semibold text-amber-950 dark:text-amber-100 eink:text-black eink-dark:text-white",
											children: "No readable Contents text or distinct headings found"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-amber-900 dark:text-amber-200 eink:text-neutral-800 eink-dark:text-neutral-300 leading-relaxed",
											children: "This textbook may be image-scanned without an OCR text layer, or its Contents page may lie outside the specified range. You can paste its TOC text directly or add chapters in Edit Tree."
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setActiveTab("paste"),
												className: "min-h-[40px] px-3 rounded-lg border border-amber-400/70 dark:border-amber-600 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white whitespace-nowrap",
												children: "Paste Text"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setActiveTab("manual"),
												className: "min-h-[40px] px-3 rounded-lg border border-amber-400/70 dark:border-amber-600 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white whitespace-nowrap",
												children: "Edit Tree"
											})]
										})
									]
								}),
								scanResult && scanResult.topics.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center justify-between gap-2 text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
											children: [
												"Preview · ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-mono-num",
													children: scanResult.topics.filter(isActiveStudyTopic).length
												}),
												" active sections",
												scanResult.usedEmbeddedOutline ? " (Verified PDF Bookmarks)" : scanResult.tocPageRange ? ` (${scanResult.tocColumnCount && scanResult.tocColumnCount > 1 ? `${scanResult.tocColumnCount}-column ` : ""}Printed Contents PDF pp. ${scanResult.tocPageRange[0]}–${scanResult.tocPageRange[1]})` : " (Full-book typography headings)"
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
											children: [
												scanResult.usedEmbeddedOutline ? "Preserves full nested bookmark hierarchy" : scanResult.engineUsed === "mupdf_wasm" ? "Anchor-Guided MuPDF" : "Streamed Layout Engine",
												scanResult.offsetDetection ? ` · ${scanResult.offsetDetection.sourceLabel}` : "",
												scanResult.replacedEmbeddedOutline ? " · Replaces flawed embedded bookmarks" : ""
											]
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												setDraftRows(scanResult.topics.map((t) => ({
													id: t.id,
													title: t.title,
													startPage: t.startPage,
													endPage: t.endPage,
													depth: Math.max(0, Math.min(6, t.depth || 0)),
													excluded: Boolean(t.excluded)
												})));
												setActiveTab("manual");
											},
											className: "min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white whitespace-nowrap",
											children: "Edit in Tree"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "max-h-60 overflow-y-auto divide-y divide-slate-100 dark:divide-[#1E252D] eink:divide-black eink-dark:divide-white border border-slate-200 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white rounded-xl",
										children: scanResult.topics.slice(0, 120).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											style: { paddingLeft: `${12 + Math.min(5, t.depth) * 12}px` },
											className: "pr-3 py-2 flex items-center justify-between gap-2 text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: `truncate ${t.excluded ? "line-through text-slate-400 dark:text-slate-500 eink:text-neutral-600 eink-dark:text-neutral-400" : t.isContainerNode ? "font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white" : "text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"}`,
												children: t.title
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-mono-num text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 shrink-0",
												children: [
													"pp. ",
													t.startPage,
													"–",
													t.endPage
												]
											})]
										}, t.id))
									})]
								})
							]
						}),
						activeTab === "paste" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-3.5 space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
												children: "Page numbers in pasted text"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
												children: pastePageMode === "printed" ? "Shifts printed book pages using your Printed p. 1 = PDF p. anchor." : "Uses pasted page numbers directly as 1-based PDF pages."
											})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "grid grid-cols-2 gap-1 p-1 rounded-xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white shrink-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													"aria-pressed": pastePageMode === "printed",
													"data-testid": "paste-mode-printed",
													onClick: () => setPastePageMode("printed"),
													className: `min-h-[36px] px-3 rounded-lg text-[11px] font-semibold whitespace-nowrap ${pastePageMode === "printed" ? "bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black" : "text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
													children: "Printed Book"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													"aria-pressed": pastePageMode === "pdf",
													"data-testid": "paste-mode-pdf",
													onClick: () => setPastePageMode("pdf"),
													className: `min-h-[36px] px-3 rounded-lg text-[11px] font-semibold whitespace-nowrap ${pastePageMode === "pdf" ? "bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black" : "text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
													children: "PDF Pages"
												})]
											})]
										}),
										pastePageMode === "printed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-[#1E252D] eink:border-black eink-dark:border-white",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap items-center gap-2",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
														htmlFor: "paste-printed-page1",
														className: "text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
														children: "Printed p.1 = PDF p."
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														id: "paste-printed-page1",
														"data-testid": "paste-printed-page1-input",
														type: "number",
														min: 1,
														max: book.totalPages,
														value: pastePrintedPage1Input,
														onChange: (e) => {
															setPastePrintedPage1Input(e.target.value);
															setPasteOffsetLabel(null);
														},
														placeholder: "1",
														className: "w-20 min-h-[40px] px-2.5 rounded-lg border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black font-mono-num text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
													}),
													(pdfDoc || onGetPdfSource) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														disabled: detectPasteOffsetBusy,
														"data-testid": "paste-auto-detect-offset-btn",
														onClick: () => void handleDetectPasteOffset(),
														className: "inline-flex items-center gap-1 min-h-[40px] px-3 rounded-lg border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-[11px] font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white whitespace-nowrap disabled:opacity-50",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WandSparkles, {
															className: "w-3 h-3 shrink-0",
															"aria-hidden": "true"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: detectPasteOffsetBusy ? "Detecting…" : "Auto-Detect" })]
													})
												]
											}), pasteFirstSample && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-[11px] text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-300 font-mono-num",
												children: [
													"p. ",
													pasteFirstSample.rawPage,
													" → PDF p. ",
													pasteFirstSample.mappedPage
												]
											})]
										}),
										pasteOffsetLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white",
											children: pasteOffsetLabel
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										htmlFor: "paste-toc-textarea",
										className: "text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
										children: "Paste Table of Contents text"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
										id: "paste-toc-textarea",
										"data-testid": "paste-toc-textarea",
										...PROSE_IME_PROPS,
										enterKeyHint: "enter",
										rows: 7,
										value: pastedText,
										onChange: (e) => setPastedText(e.target.value),
										placeholder: [
											"Part I: Foundations",
											"Chapter 1: Preoperative Evaluation ........ 1",
											"  1.1 Cardiac Risk ........................ 4",
											"  1.2 Airway Exam ......................... 11",
											"Chapter 2: Inhaled Anesthetics ............ 21"
										].join("\n"),
										className: "w-full rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black p-3 font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-[#1E4D45]/40 dark:focus:ring-[#4DA897]/40"
									})]
								}),
								pastePreviewBuilt && pastePreviewBuilt.topics.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
											children: [
												"Parsed ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-mono-num",
													children: pastePreviewBuilt.topics.filter(isActiveStudyTopic).length
												}),
												" active sections"
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: handleLoadParsedIntoManual,
											className: "min-h-[38px] px-3 rounded-lg border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-[11px] font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white whitespace-nowrap",
											children: "Edit in Manual Rows"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "max-h-52 overflow-y-auto divide-y divide-slate-100 dark:divide-[#1E252D] eink:divide-black eink-dark:divide-white border border-slate-200 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white rounded-xl",
										children: pastePreviewBuilt.topics.slice(0, 100).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											style: { paddingLeft: `${12 + Math.min(5, t.depth) * 12}px` },
											className: "pr-3 py-2 flex items-center justify-between gap-2 text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: `truncate ${t.excluded ? "line-through text-slate-400 dark:text-slate-500" : t.isContainerNode ? "font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white" : "text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"}`,
												children: t.title
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-mono-num text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 shrink-0",
												children: [
													"pp. ",
													t.startPage,
													"–",
													t.endPage
												]
											})]
										}, t.id))
									})]
								})
							]
						}),
						activeTab === "manual" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										"data-testid": "toc-add-chapter-btn",
										onClick: () => handleAddDraftRow(0),
										className: "inline-flex items-center gap-1.5 min-h-[42px] px-3 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#192028] eink:bg-white eink-dark:bg-black text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white whitespace-nowrap",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Add Chapter" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										"data-testid": "toc-add-subtopic-btn",
										onClick: () => handleAddDraftRow(1),
										className: "inline-flex items-center gap-1.5 min-h-[42px] px-3 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#192028] eink:bg-white eink-dark:bg-black text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white whitespace-nowrap",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Add Subtopic" })]
									})]
								}), draftRows.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: handleAutoFillEndPages,
										className: "min-h-[38px] px-2.5 rounded-lg border border-slate-200 dark:border-[#2A333E] eink:border eink:border-black eink-dark:border eink-dark:border-white text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white whitespace-nowrap",
										children: "Auto-fill End Pages"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setDraftRows([]),
										className: "min-h-[38px] px-2.5 rounded-lg text-[11px] font-medium text-rose-600 dark:text-rose-400 eink:text-black eink-dark:text-white whitespace-nowrap",
										children: "Clear"
									})]
								})]
							}), draftRows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-dashed border-slate-300 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-6 text-center text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
								children: [
									"No chapters yet. Tap ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Add Chapter" }),
									" above or switch to",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Auto-Scan" }),
									" or ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Paste Text" }),
									"."
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-2",
								children: draftRows.map((row, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									style: { marginLeft: `${Math.min(5, row.depth) * 12}px` },
									className: `rounded-xl border p-2.5 space-y-2 ${row.excluded ? "border-slate-200/70 dark:border-[#1E252D] eink:border-black eink-dark:border-white bg-slate-50/50 dark:bg-[#0E1217]/50 eink:bg-white eink-dark:bg-black opacity-75" : "border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5 min-w-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center shrink-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													"aria-label": "Outdent level",
													disabled: row.depth === 0,
													onClick: () => handleUpdateDraftRow(idx, { depth: Math.max(0, row.depth - 1) }),
													className: "min-h-[40px] min-w-[34px] flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white disabled:opacity-30",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "w-4 h-4" })
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													"aria-label": "Indent as subtopic",
													disabled: idx === 0 || row.depth >= 6 || row.depth > draftRows[idx - 1].depth,
													onClick: () => handleUpdateDraftRow(idx, { depth: Math.min(6, row.depth + 1) }),
													className: "min-h-[40px] min-w-[34px] flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white disabled:opacity-30",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-4 h-4" })
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "text",
												...PROSE_IME_PROPS,
												"aria-label": `Title for row ${idx + 1}`,
												value: row.title,
												onChange: (e) => handleUpdateDraftRow(idx, { title: e.target.value }),
												className: "min-w-0 flex-1 min-h-[40px] px-2.5 rounded-lg border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center shrink-0",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														"aria-label": "Move chapter up",
														disabled: idx === 0,
														onClick: () => handleMoveDraftRow(idx, -1),
														className: "min-h-[40px] min-w-[34px] flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white disabled:opacity-30",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUp, { className: "w-3.5 h-3.5" })
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														"aria-label": "Move chapter down",
														disabled: idx === draftRows.length - 1,
														onClick: () => handleMoveDraftRow(idx, 1),
														className: "min-h-[40px] min-w-[34px] flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white disabled:opacity-30",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDown, { className: "w-3.5 h-3.5" })
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														"aria-label": row.excluded ? "Include in study outline" : "Hide from study outline",
														onClick: () => handleUpdateDraftRow(idx, { excluded: !row.excluded }),
														className: "min-h-[40px] min-w-[34px] flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white",
														children: row.excluded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-3.5 h-3.5" })
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														"aria-label": "Delete chapter row",
														onClick: () => setDraftRows((prev) => prev.filter((_, i) => i !== idx)),
														className: "min-h-[40px] min-w-[34px] flex items-center justify-center rounded-lg text-rose-600 dark:text-rose-400 eink:text-black eink-dark:text-white",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
													})
												]
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center justify-between gap-2 pl-2 text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [row.depth === 0 ? "Part / Chapter" : `Level ${row.depth + 1} subtopic`, row.excluded ? " · Hidden" : ""] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: "inline-flex items-center gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Start" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "number",
													min: 1,
													max: book.totalPages,
													value: row.startPage,
													onChange: (e) => {
														const val = Number.parseInt(e.target.value, 10);
														if (Number.isFinite(val)) handleUpdateDraftRow(idx, { startPage: Math.max(1, Math.min(book.totalPages, val)) });
													},
													className: "w-16 min-h-[36px] px-2 rounded-lg border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black font-mono-num text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: "inline-flex items-center gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "End" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "number",
													min: row.startPage,
													max: book.totalPages,
													value: row.endPage,
													onChange: (e) => {
														const val = Number.parseInt(e.target.value, 10);
														if (Number.isFinite(val)) handleUpdateDraftRow(idx, { endPage: Math.max(row.startPage, Math.min(book.totalPages, val)) });
													},
													className: "w-16 min-h-[36px] px-2 rounded-lg border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black font-mono-num text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
												})]
											})]
										})]
									})]
								}, row.id))
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 sm:px-5 py-3 border-t border-slate-200 dark:border-[#232B35] eink:border-black eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black flex flex-wrap items-center justify-between gap-2 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 font-mono-num",
						children: [
							activeTab === "scan" && (scanResult ? `${scanResult.topics.filter(isActiveStudyTopic).length} sections ready` : "Ready to scan PDF"),
							activeTab === "paste" && `${pastePreviewBuilt?.topics.filter(isActiveStudyTopic).length ?? 0} sections parsed`,
							activeTab === "manual" && `${manualBuiltPreview.activeCount} active · ${manualBuiltPreview.hiddenCount} hidden`
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 shrink-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: onClose,
								className: "min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
								children: "Cancel"
							}),
							activeTab === "scan" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: !scanResult || scanResult.topics.length === 0,
								"data-testid": "apply-scanned-toc-btn",
								onClick: handleApplyScanResult,
								className: "inline-flex items-center gap-1.5 min-h-[44px] px-5 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold disabled:opacity-45 whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Apply Scanned TOC" })]
							}),
							activeTab === "paste" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: !pastePreviewBuilt || pastePreviewBuilt.topics.length === 0,
								"data-testid": "apply-pasted-toc-btn",
								onClick: handleApplyPastedToc,
								className: "inline-flex items-center gap-1.5 min-h-[44px] px-5 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold disabled:opacity-45 whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Apply Parsed TOC" })]
							}),
							activeTab === "manual" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: draftRows.length === 0,
								"data-testid": "apply-manual-toc-btn",
								onClick: handleApplyManualRows,
								className: "inline-flex items-center gap-1.5 min-h-[44px] px-5 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold disabled:opacity-45 whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Save TOC" })]
							})
						]
					})]
				})
			]
		})
	});
	return typeof document !== "undefined" ? (0, import_react_dom.createPortal)(modalContent, document.body) : modalContent;
};
export { TocEditorModal };
