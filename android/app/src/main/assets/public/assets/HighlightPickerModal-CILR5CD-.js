import { r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { i as require_react, t as require_jsx_runtime } from "./react-vendor-EPqYEHRJ.js";
import { B as Plus, Ct as Highlighter, bn as BookOpen, k as Search, r as X } from "./ui-vendor-CY2dek4P.js";
import { n as HIGHLIGHT_SEMANTIC_META, t as HIGHLIGHT_COLOR_LIST } from "./clinicalNotebook-ZF-Smmrl.js";
import { u as formatHighlightSnippetForNote } from "./studyNotesVault-hZbDwfho.js";
import { t as useBackHandler } from "./backNavigation-Dy65qZnq.js";
import { t as useDialogFocus } from "./focusManagement-CwK6rY44.js";
import { n as useScrollLock } from "./scrollLock-DQ9Cnjho.js";
import { n as useKeyboardViewport } from "./keyboardViewport-CfAlrmqE.js";
// src/components/HighlightPickerModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var HighlightPickerModal = ({ open, annotations, books, onClose, onInsertHighlight }) => {
	const dialogRef = (0, import_react.useRef)(null);
	const [query, setQuery] = (0, import_react.useState)("");
	const [selectedBookId, setSelectedBookId] = (0, import_react.useState)("all");
	const [selectedColor, setSelectedColor] = (0, import_react.useState)("all");
	useScrollLock(open);
	useDialogFocus(open, { containerRef: dialogRef });
	const { isKeyboardOpen, bottomInset } = useKeyboardViewport();
	useBackHandler(() => {
		if (open) {
			onClose();
			return true;
		}
		return false;
	}, open, { dismissOnEscape: true });
	(0, import_react.useEffect)(() => {
		if (open) {
			setQuery("");
			setSelectedBookId("all");
			setSelectedColor("all");
		}
	}, [open]);
	const booksById = (0, import_react.useMemo)(() => new Map(books.map((b) => [b.id, b])), [books]);
	const textualAnnotations = (0, import_react.useMemo)(() => {
		return annotations.filter((ann) => Boolean(ann.selectedText?.trim() || ann.noteText?.trim())).slice().sort((a, b) => (b.updatedAt ?? b.createdAt) - (a.updatedAt ?? a.createdAt));
	}, [annotations]);
	const filteredAnnotations = (0, import_react.useMemo)(() => {
		const q = query.trim().toLowerCase();
		return textualAnnotations.filter((ann) => {
			if (selectedBookId !== "all" && ann.bookId !== selectedBookId) return false;
			if (selectedColor !== "all" && ann.color !== selectedColor) return false;
			if (q) {
				if (!`${booksById.get(ann.bookId)?.title ?? ""}\n${ann.selectedText ?? ""}\n${ann.noteText ?? ""}`.toLowerCase().includes(q)) return false;
			}
			return true;
		});
	}, [
		textualAnnotations,
		selectedBookId,
		selectedColor,
		query,
		booksById
	]);
	if (!open) return null;
	const handleSelectAnnotation = (ann) => {
		const book = booksById.get(ann.bookId);
		const bookTitle = book?.title ?? "Textbook";
		const matchingTopic = book?.topics.find((t) => !t.excluded && !t.isContainerNode && ann.pageNumber >= t.startPage && ann.pageNumber <= t.endPage);
		onInsertHighlight({
			markdown: formatHighlightSnippetForNote({
				bookId: ann.bookId,
				bookTitle,
				pageNumber: ann.pageNumber,
				topicId: matchingTopic?.id,
				topicTitle: matchingTopic?.title,
				excerpt: ann.selectedText,
				noteText: ann.noteText
			}),
			citation: {
				bookId: ann.bookId,
				bookTitle,
				pageNumber: ann.pageNumber,
				...matchingTopic ? {
					topicId: matchingTopic.id,
					topicTitle: matchingTopic.title
				} : {}
			}
		});
		onClose();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "highlight-picker-title",
		onClick: (e) => {
			if (e.target === e.currentTarget) onClose();
		},
		style: isKeyboardOpen && bottomInset > 0 ? { paddingBottom: `${bottomInset}px` } : void 0,
		className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4 overscroll-none vade-backdrop-in",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: dialogRef,
			className: "w-full sm:max-w-xl vade-vv-sheet-max-h flex flex-col rounded-t-3xl sm:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe vade-sheet-up sm:vade-modal-in",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-5 py-4 border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Highlighter, {
							className: "w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "highlight-picker-title",
							className: "font-display text-base font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate",
							children: "Insert Book Highlight"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						"aria-label": "Close highlight picker",
						className: "vade-icon-btn shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 sm:p-5 space-y-3 border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
								className: "w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "search",
								value: query,
								onChange: (e) => setQuery(e.target.value),
								placeholder: "Search highlight quotes or notes…",
								className: "w-full min-h-[36px] pl-8 pr-3 rounded-lg bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: selectedBookId,
							onChange: (e) => setSelectedBookId(e.target.value),
							"aria-label": "Filter highlights by textbook",
							className: "w-full min-h-[36px] px-3 rounded-lg bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: "all",
								children: [
									"All Textbooks (",
									textualAnnotations.length,
									")"
								]
							}), books.map((book) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: book.id,
								children: book.title
							}, book.id))]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1.5 flex-wrap",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setSelectedColor("all"),
							className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] px-3 py-1 rounded-lg border text-[11px] font-medium transition-colors ${selectedColor === "all" ? "border-[var(--vade-accent)] bg-[var(--vade-accent)] text-[var(--vade-on-accent)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-[var(--vade-border)] bg-white dark:bg-[#0E1217] text-slate-700 dark:text-slate-300 eink:border-black eink:text-black eink-dark:border-white eink-dark:text-white"}`,
							children: "All Colors"
						}), HIGHLIGHT_COLOR_LIST.map((color) => {
							const meta = HIGHLIGHT_SEMANTIC_META[color];
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setSelectedColor(color),
								className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] px-3 py-1 rounded-lg border text-[11px] font-medium inline-flex items-center gap-1.5 transition-colors ${selectedColor === color ? "border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-[var(--vade-border)] bg-white dark:bg-[#0E1217] text-slate-700 dark:text-slate-300 eink:border-black eink:text-black eink-dark:border-white eink-dark:text-white"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "w-2.5 h-2.5 rounded-full shrink-0",
									style: { backgroundColor: meta.swatchHex }
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: meta.label })]
							}, color);
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-2.5",
					children: filteredAnnotations.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "py-10 text-center space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
							children: "No matching textbook highlights"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500 dark:text-slate-400",
							children: "Highlight passages or add notes in the PDF Reader to pull them straight into your Study Notes."
						})]
					}) : filteredAnnotations.slice(0, 80).map((ann) => {
						const book = booksById.get(ann.bookId);
						const meta = HIGHLIGHT_SEMANTIC_META[ann.color];
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							"data-testid": `picker-highlight-${ann.id}`,
							className: "rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-3 space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 min-w-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "w-2.5 h-2.5 rounded-full shrink-0",
												style: { backgroundColor: meta.swatchHex }
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
												className: "w-3.5 h-3.5 text-slate-400 shrink-0",
												"aria-hidden": "true"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs font-medium text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white truncate",
												children: book?.title ?? "Textbook"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-mono-num text-[11px] text-slate-500 dark:text-slate-400 shrink-0",
												children: ["p. ", ann.pageNumber]
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => handleSelectAnnotation(ann),
										"data-testid": `insert-highlight-btn-${ann.id}`,
										className: "vade-btn-primary !min-h-[32px] !px-3 !py-1 text-[11px] shrink-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Insert" })]
									})]
								}),
								ann.selectedText && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200 line-clamp-3 leading-relaxed",
									children: [
										"“",
										ann.selectedText,
										"”"
									]
								}),
								ann.noteText && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white line-clamp-2",
									children: ["Note: ", ann.noteText]
								})
							]
						}, ann.id);
					})
				})
			]
		})
	});
};
export { HighlightPickerModal };
