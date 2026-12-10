import { n as __toESM } from "./rolldown-runtime-C78Zp_UF.js";
import { i as require_react, r as require_react_dom, t as require_jsx_runtime } from "./react-vendor-CWbqSnoh.js";
import { E as Search, L as Plus, f as Trash2, in as Check, k as ScanText, mn as AudioLines, r as X } from "./ui-vendor-CDnfzs-w.js";
import { A as parseAbbreviationPageRangeInput, D as createBookAbbreviationId, O as inferAbbreviationMatchCase, c as extractBookAbbreviationsOffline, k as mergeBookAbbreviationEntries } from "./pdfReaderEngine-WgRVIQxN.js";
import { t as useBackHandler } from "./backNavigation-DcH8YYhD.js";
import { t as useDialogFocus } from "./focusManagement-BWsW1hTO.js";
import { n as useScrollLock } from "./scrollLock-ebcE9Eb-.js";
import { n as useKeyboardViewport, t as PROSE_IME_PROPS } from "./keyboardViewport-CXW76ODj.js";
// src/components/BookAbbreviationsModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_react_dom = require_react_dom();
var import_jsx_runtime = require_jsx_runtime();
function formatSourceLabel(source) {
	switch (source) {
		case "pdf_extracted": return "PDF section";
		case "llm_import": return "LLM template";
		case "manual": return "Manual";
	}
}
var BookAbbreviationsModal = ({ open, book, isMissingPdf = false, getBookPdfSource, onUpdateBook, onNotify, onClose }) => {
	const modalRef = (0, import_react.useRef)(null);
	const [abbrInput, setAbbrInput] = (0, import_react.useState)("");
	const [expansionInput, setExpansionInput] = (0, import_react.useState)("");
	const [matchCaseInput, setMatchCaseInput] = (0, import_react.useState)(true);
	const [matchCaseTouched, setMatchCaseTouched] = (0, import_react.useState)(false);
	const [filterQuery, setFilterQuery] = (0, import_react.useState)("");
	const [pageRangeInput, setPageRangeInput] = (0, import_react.useState)("");
	const [scanning, setScanning] = (0, import_react.useState)(false);
	const [scanStatus, setScanStatus] = (0, import_react.useState)(null);
	const [formError, setFormError] = (0, import_react.useState)("");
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
		if (!open) {
			setAbbrInput("");
			setExpansionInput("");
			setMatchCaseInput(true);
			setMatchCaseTouched(false);
			setFilterQuery("");
			setPageRangeInput("");
			setScanStatus(null);
			setFormError("");
			setScanning(false);
		}
	}, [open, book?.id]);
	const entries = book?.abbreviations ?? [];
	const enabledCount = (0, import_react.useMemo)(() => entries.filter((e) => e.enabled).length, [entries]);
	const filteredEntries = (0, import_react.useMemo)(() => {
		const q = filterQuery.trim().toLowerCase();
		if (!q) return entries;
		return entries.filter((e) => e.abbr.toLowerCase().includes(q) || e.expansion.toLowerCase().includes(q) || (e.context?.toLowerCase().includes(q) ?? false));
	}, [entries, filterQuery]);
	if (!open || !book) return null;
	const handleScanPdf = async () => {
		if (scanning) return;
		const rawRange = pageRangeInput.trim();
		const customPages = rawRange ? parseAbbreviationPageRangeInput(rawRange, book.totalPages) : void 0;
		if (rawRange && (!customPages || customPages.length === 0)) {
			setScanStatus(`Enter valid PDF page numbers between 1 and ${book.totalPages} (e.g. 9-12).`);
			return;
		}
		setScanning(true);
		setScanStatus(customPages && customPages.length > 0 ? `Opening PDF to scan selected page${customPages.length === 1 ? "" : "s"}…` : "Scanning PDF for dedicated Abbreviations section…");
		try {
			const source = await getBookPdfSource(book);
			if (!source) {
				setScanStatus("Local PDF file is missing — relink the PDF to scan.");
				onNotify?.({
					message: "Relink the local PDF file before scanning its abbreviations section.",
					tone: "warning"
				});
				return;
			}
			const result = await extractBookAbbreviationsOffline(book, source, (status) => {
				setScanStatus(status);
			}, customPages);
			const { merged, addedCount, removedCount } = mergeBookAbbreviationEntries(book.abbreviations, result.entries, { replaceSource: "pdf_extracted" });
			if (result.entries.length === 0) {
				if (removedCount > 0) onUpdateBook({
					...book,
					abbreviations: merged.length > 0 ? merged : void 0
				});
				const msg = removedCount > 0 ? `No dedicated Abbreviations section found — removed ${removedCount} non-abbreviation PDF entries.` : result.scannedPages.length > 0 && result.textPageCount === 0 ? `Scanned ${result.scannedPages.length} candidate pages, but this PDF has no selectable text layer (image scan) — use Import LLM Template instead.` : result.scannedPages.length > 0 ? "No dedicated Abbreviations section found in this textbook. Enter page numbers (e.g. 9-12) or import an LLM template." : "No candidate abbreviation pages found.";
				setScanStatus(msg);
				onNotify?.({
					message: msg,
					tone: "info"
				});
				return;
			}
			onUpdateBook({
				...book,
				abbreviations: merged
			});
			const pagesNote = result.matchedPages.length > 0 ? ` from p. ${result.matchedPages.slice(0, 4).join(", ")}${result.matchedPages.length > 4 ? "…" : ""}` : "";
			const summaryMsg = `Saved ${addedCount} abbreviation${addedCount === 1 ? "" : "s"}${pagesNote}.`;
			setScanStatus(summaryMsg);
			onNotify?.({
				message: summaryMsg,
				tone: addedCount > 0 ? "success" : "info"
			});
		} catch (err) {
			const msg = err instanceof Error ? err.message : "PDF scan failed.";
			setScanStatus(msg);
			onNotify?.({
				message: msg,
				tone: "error"
			});
		} finally {
			setScanning(false);
		}
	};
	const handleAddEntry = (e) => {
		e.preventDefault();
		const cleanAbbr = abbrInput.trim().slice(0, 32);
		const cleanExp = expansionInput.trim().slice(0, 180);
		if (!cleanAbbr || !cleanExp) {
			setFormError("Enter both the abbreviation and its full spoken expansion.");
			return;
		}
		const newEntry = {
			id: createBookAbbreviationId(cleanAbbr),
			abbr: cleanAbbr,
			expansion: cleanExp,
			matchCase: matchCaseInput,
			wholeWord: true,
			enabled: true,
			source: "manual"
		};
		const { merged, addedCount } = mergeBookAbbreviationEntries(book.abbreviations, [newEntry], { overwriteSameSource: true });
		if (addedCount === 0) {
			const key = `${cleanAbbr}::1`;
			const updatedList = (book.abbreviations ?? []).map((item) => `${item.matchCase ? item.abbr.trim() : item.abbr.trim().toLowerCase()}::${item.wholeWord ? "1" : "0"}` === (matchCaseInput ? key : `${cleanAbbr.toLowerCase()}::1`) ? {
				...item,
				expansion: cleanExp,
				matchCase: matchCaseInput,
				enabled: true,
				source: "manual"
			} : item);
			onUpdateBook({
				...book,
				abbreviations: updatedList
			});
		} else onUpdateBook({
			...book,
			abbreviations: merged
		});
		setAbbrInput("");
		setExpansionInput("");
		setMatchCaseInput(true);
		setMatchCaseTouched(false);
		setFormError("");
	};
	const handleToggleEnabled = (entryId) => {
		const next = entries.map((e) => e.id === entryId ? {
			...e,
			enabled: !e.enabled
		} : e);
		onUpdateBook({
			...book,
			abbreviations: next
		});
	};
	const handleToggleMatchCase = (entryId) => {
		const next = entries.map((e) => e.id === entryId ? {
			...e,
			matchCase: !e.matchCase
		} : e);
		onUpdateBook({
			...book,
			abbreviations: next
		});
	};
	const handleDeleteEntry = (entryId) => {
		const next = entries.filter((e) => e.id !== entryId);
		onUpdateBook({
			...book,
			abbreviations: next.length > 0 ? next : void 0
		});
	};
	const pdfExtractedCount = entries.filter((e) => e.source === "pdf_extracted").length;
	const handleClearPdfExtracted = () => {
		const next = entries.filter((e) => e.source !== "pdf_extracted");
		onUpdateBook({
			...book,
			abbreviations: next.length > 0 ? next : void 0
		});
		setScanStatus(null);
	};
	const handleClearAll = () => {
		onUpdateBook({
			...book,
			abbreviations: void 0
		});
		setScanStatus(null);
	};
	const modalContent = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "book-abbreviations-title",
		"data-testid": "book-abbreviations-modal",
		onClick: (e) => {
			if (e.target === e.currentTarget) onClose();
		},
		style: isKeyboardOpen && bottomInset > 0 ? { paddingBottom: `${bottomInset}px` } : void 0,
		className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs overscroll-none p-0 sm:p-4 vade-backdrop-in",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: modalRef,
			className: "w-full sm:max-w-xl max-h-[90dvh] vade-vv-sheet-max-h sm:max-h-[88dvh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border-t sm:border border-slate-200 dark:border-[#26303B] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe vade-sheet-up sm:vade-modal-in",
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
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AudioLines, {
							className: "w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								id: "book-abbreviations-title",
								className: "font-display text-base font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white truncate",
								children: "Book TTS Abbreviations"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
								children: [
									book.title,
									" · ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono-num",
										children: enabledCount
									}),
									" active of",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono-num",
										children: entries.length
									})
								]
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						"aria-label": "Close book abbreviations",
						className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					"data-vade-scroll-container": "true",
					className: "min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-[#1E4D45]/[0.05] dark:bg-[#4DA897]/10 eink:bg-white eink-dark:bg-black border border-[#1E4D45]/25 dark:border-[#4DA897]/30 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-3.5 space-y-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white",
								children: "Extract from Textbook PDF"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-0.5 text-[11px] text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-300",
								children: scanStatus ?? "Automatically finds dedicated Abbreviations / Acronyms pages, or enter specific PDF page numbers below."
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									inputMode: "text",
									"aria-label": "Optional PDF pages for abbreviation scan",
									"data-testid": "book-abbr-pages-input",
									value: pageRangeInput,
									onChange: (e) => setPageRangeInput(e.target.value),
									placeholder: `Pages optional (e.g. 9-12 of ${book.totalPages})`,
									disabled: scanning || isMissingPdf,
									className: "flex-1 min-w-[160px] min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white focus:outline-hidden disabled:opacity-50"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: scanning || isMissingPdf,
									"data-testid": "scan-book-abbreviations-btn",
									onClick: handleScanPdf,
									className: "inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold disabled:opacity-50 shrink-0 whitespace-nowrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanText, {
										className: `w-3.5 h-3.5 ${scanning ? "animate-pulse" : ""}`,
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: scanning ? "Scanning…" : pageRangeInput.trim() ? "Scan Pages" : "Auto Scan PDF" })]
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleAddEntry,
							className: "rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-3 space-y-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 sm:grid-cols-12 gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "sm:col-span-4",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											htmlFor: "book-abbr-token",
											className: "block text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white mb-1",
											children: "Abbreviation"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											id: "book-abbr-token",
											"data-testid": "book-abbr-token-input",
											type: "text",
											autoCorrect: "off",
											autoCapitalize: "none",
											spellCheck: false,
											value: abbrInput,
											onChange: (e) => {
												const nextVal = e.target.value;
												setAbbrInput(nextVal);
												if (!matchCaseTouched) setMatchCaseInput(inferAbbreviationMatchCase(nextVal));
												setFormError("");
											},
											placeholder: "e.g. BP, MAP",
											className: "w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white focus:outline-hidden"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "sm:col-span-8",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											htmlFor: "book-abbr-expansion",
											className: "block text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white mb-1",
											children: "Spoken full expansion"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											id: "book-abbr-expansion",
											"data-testid": "book-abbr-expansion-input",
											type: "text",
											...PROSE_IME_PROPS,
											value: expansionInput,
											onChange: (e) => {
												setExpansionInput(e.target.value);
												setFormError("");
											},
											placeholder: "e.g. blood pressure, mean arterial pressure",
											className: "w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white focus:outline-hidden"
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										"aria-pressed": matchCaseInput,
										onClick: () => {
											setMatchCaseTouched(true);
											setMatchCaseInput((v) => !v);
										},
										className: `min-h-[40px] px-3 rounded-xl border text-[11px] font-medium transition-colors ${matchCaseInput ? "border-[#1E4D45] bg-[#1E4D45]/10 text-[#1E4D45] dark:border-[#4DA897] dark:bg-[#4DA897]/15 dark:text-[#7CD0BF] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white font-semibold" : "border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
										children: ["Match case: ", matchCaseInput ? "On" : "Off"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "submit",
										"data-testid": "book-abbr-add-btn",
										className: "inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Add Entry" })]
									})]
								}),
								formError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									role: "alert",
									className: "text-[11px] font-medium text-rose-600 dark:text-rose-400 eink:text-black eink-dark:text-white",
									children: formError
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2.5",
							children: [
								entries.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[11px] font-medium text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
										children: [
											"Saved entries (",
											entries.length,
											")"
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5",
										children: [pdfExtractedCount > 0 && pdfExtractedCount < entries.length && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											"data-testid": "clear-pdf-abbreviations-btn",
											onClick: handleClearPdfExtracted,
											className: "min-h-[36px] px-2.5 rounded-lg border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F]",
											children: [
												"Clear PDF scan (",
												pdfExtractedCount,
												")"
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											"data-testid": "clear-all-abbreviations-btn",
											onClick: handleClearAll,
											className: "min-h-[36px] px-2.5 rounded-lg border border-rose-200 dark:border-rose-900/60 eink:border eink:border-black eink-dark:border eink-dark:border-white text-[11px] font-medium text-rose-700 dark:text-rose-400 eink:text-black eink-dark:text-white hover:bg-rose-50 dark:hover:bg-rose-950/30",
											children: ["Clear ", pdfExtractedCount === entries.length ? `PDF scan (${entries.length})` : "All"]
										})]
									})]
								}),
								entries.length > 5 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
										className: "w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "search",
										value: filterQuery,
										onChange: (e) => setFilterQuery(e.target.value),
										placeholder: "Filter saved abbreviations…",
										className: "w-full min-h-[44px] pl-9 pr-3 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white focus:outline-hidden"
									})]
								}),
								filteredEntries.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "rounded-xl border border-dashed border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white p-5 text-center",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
										children: entries.length === 0 ? "No book-specific abbreviations yet. Scan the PDF or import an LLM template to add them automatically." : "No abbreviations match your filter."
									})
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "divide-y divide-slate-200/80 dark:divide-[#1E252D] eink:divide-black eink-dark:divide-white rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white overflow-hidden",
									children: filteredEntries.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: `px-3 py-2 flex items-center justify-between gap-2 bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black ${entry.enabled ? "" : "opacity-55"}`,
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												role: "switch",
												"aria-checked": entry.enabled,
												"aria-label": `Toggle ${entry.abbr} expansion`,
												onClick: () => handleToggleEnabled(entry.id),
												className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl shrink-0",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: `w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${entry.enabled ? "bg-[#1E4D45] border-[#1E4D45] dark:bg-[#4DA897] dark:border-[#4DA897] eink:bg-black eink:border-black eink-dark:bg-white eink-dark:border-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black" : "border-slate-300 dark:border-slate-600 eink:border-black eink-dark:border-white"}`,
													children: entry.enabled && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
														className: "w-3.5 h-3.5",
														"aria-hidden": "true"
													})
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0 flex-1 py-0.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white break-words",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-semibold",
															children: entry.abbr
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "mx-1.5 text-slate-400",
															"aria-hidden": "true",
															children: "→"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-slate-700 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-200",
															children: entry.expansion
														})
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
													children: [
														formatSourceLabel(entry.source),
														" ·",
														" ",
														entry.matchCase ? "Case-sensitive" : "Any case",
														entry.context ? ` · ${entry.context}` : ""
													]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-0.5 shrink-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													"aria-label": `Toggle case sensitivity for ${entry.abbr}`,
													title: entry.matchCase ? "Case-sensitive (tap to match any case)" : "Any case (tap to match case)",
													onClick: () => handleToggleMatchCase(entry.id),
													className: `min-h-[44px] min-w-[40px] px-2 rounded-lg text-[11px] font-mono-num font-semibold transition-colors ${entry.matchCase ? "text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white" : "text-slate-400 dark:text-slate-500 eink:text-neutral-600 eink-dark:text-neutral-400"} hover:bg-slate-100 dark:hover:bg-[#1D252F]`,
													children: "Aa"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													"aria-label": `Delete ${entry.abbr}`,
													onClick: () => handleDeleteEntry(entry.id),
													className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 eink:text-black eink-dark:text-white",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
														className: "w-3.5 h-3.5",
														"aria-hidden": "true"
													})
												})]
											})
										]
									}, entry.id))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
									children: [
										"Scoped strictly to this textbook. Global ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold",
											children: "+ Rule"
										}),
										" overrides always take precedence."
									]
								})
							]
						})
					]
				})
			]
		})
	});
	return typeof document !== "undefined" ? (0, import_react_dom.createPortal)(modalContent, document.body) : modalContent;
};
export { BookAbbreviationsModal };
