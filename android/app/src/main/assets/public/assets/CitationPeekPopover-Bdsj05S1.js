import { r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { i as require_react, t as require_jsx_runtime } from "./react-vendor-EPqYEHRJ.js";
import { En as ArrowUpRight, bn as BookOpen, r as X } from "./ui-vendor-CY2dek4P.js";
import { j as getIndexedPageEntry } from "./vadeStorage-BiyJNgSw.js";
import { c as findTopicForPage } from "./topicEngine-DOO-oYna.js";
import { n as HIGHLIGHT_SEMANTIC_META } from "./clinicalNotebook-ZF-Smmrl.js";
import { t as useBackHandler } from "./backNavigation-Dy65qZnq.js";
// src/components/CitationPeekPopover.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var CitationPeekPopover = ({ target, books, annotations, onOpenInReader, onClose }) => {
	const [pageSnippet, setPageSnippet] = (0, import_react.useState)(null);
	const [loadingSnippet, setLoadingSnippet] = (0, import_react.useState)(false);
	useBackHandler(() => {
		if (target) {
			onClose();
			return true;
		}
		return false;
	}, Boolean(target), { dismissOnEscape: true });
	const book = (0, import_react.useMemo)(() => target ? books.find((b) => b.id === target.bookId) ?? null : null, [books, target]);
	const topic = (0, import_react.useMemo)(() => book && target ? findTopicForPage(book.topics, target.pageNumber) : null, [book, target]);
	const pageAnnotations = (0, import_react.useMemo)(() => {
		if (!target) return [];
		return annotations.filter((ann) => ann.bookId === target.bookId && ann.pageNumber === target.pageNumber && ann.kind !== "ink" && Boolean((ann.selectedText ?? "").trim() || (ann.noteText ?? "").trim())).sort((a, b) => a.createdAt - b.createdAt);
	}, [annotations, target]);
	(0, import_react.useEffect)(() => {
		if (!target) {
			setPageSnippet(null);
			setLoadingSnippet(false);
			return;
		}
		let cancelled = false;
		setLoadingSnippet(true);
		setPageSnippet(null);
		getIndexedPageEntry(target.bookId, target.pageNumber).then((entry) => {
			if (cancelled) return;
			const text = (entry?.text ?? "").replace(/\s+/g, " ").trim();
			setPageSnippet(text ? text.slice(0, 680) + (text.length > 680 ? "…" : "") : "");
		}).catch(() => {
			if (!cancelled) setPageSnippet("");
		}).finally(() => {
			if (!cancelled) setLoadingSnippet(false);
		});
		return () => {
			cancelled = true;
		};
	}, [target]);
	if (!target) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Citation Peek",
		"data-testid": "citation-peek-modal",
		onClick: (e) => {
			if (e.target === e.currentTarget) onClose();
		},
		className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/45 backdrop-blur-xs vade-backdrop-in",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			onClick: (e) => e.stopPropagation(),
			className: "w-full sm:max-w-lg max-h-[82dvh] rounded-t-2xl sm:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white shadow-2xl flex flex-col overflow-hidden vade-sheet-up",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 py-3.5 border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-start justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5 text-xs font-mono-num font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Citation Peek · p. ", target.pageNumber] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "mt-0.5 font-display text-base font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate",
								children: book?.title ?? "Textbook Reference"
							}),
							topic && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
								children: topic.title
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-testid": "citation-peek-close-btn",
						onClick: onClose,
						"aria-label": "Close citation peek",
						className: "vade-icon-btn shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 min-h-0 overflow-y-auto px-4 py-3.5 space-y-4",
					children: [pageAnnotations.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
							children: [
								"Highlights & Notes on p. ",
								target.pageNumber,
								" (",
								pageAnnotations.length,
								")"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-[var(--vade-border-subtle)] eink:divide-black/30 eink-dark:divide-white/30 rounded-xl border border-[var(--vade-border)] eink:border-black eink-dark:border-white overflow-hidden",
							children: pageAnnotations.map((ann) => {
								const meta = HIGHLIGHT_SEMANTIC_META[ann.color] ?? HIGHLIGHT_SEMANTIC_META.amber;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 space-y-1 bg-[var(--vade-surface-subtle)]/50 eink:bg-white eink-dark:bg-black",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-200",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "w-2 h-2 rounded-full shrink-0",
												style: { backgroundColor: meta.swatchHex },
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: meta.shortLabel })]
										}),
										ann.selectedText && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											dir: "auto",
											className: "text-xs sm:text-sm text-[var(--vade-ink)] eink:text-black eink-dark:text-white leading-relaxed text-start",
											children: [
												"“",
												ann.selectedText.trim(),
												"”"
											]
										}),
										ann.noteText && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											dir: "auto",
											className: "text-xs text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white font-medium text-start",
											children: ["Note: ", ann.noteText.trim()]
										})
									]
								}, ann.id);
							})
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
							children: "Indexed Page Passage"
						}), loadingSnippet ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500 dark:text-slate-400",
							children: "Loading offline indexed text…"
						}) : pageSnippet ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							dir: "auto",
							"data-testid": "citation-peek-snippet",
							className: "text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white rounded-xl border border-[var(--vade-border-subtle)] eink:border-black/40 eink-dark:border-white/40 p-3 bg-[var(--vade-surface-subtle)]/40 eink:bg-white eink-dark:bg-black text-start",
							children: pageSnippet
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
							children: book ? "Full page text is not yet in the offline index. Open the page in the reader to inspect or index it." : "Textbook is not currently in your local library."
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 py-3 pb-safe border-t border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-between gap-2 bg-[var(--vade-surface-subtle)]/40 eink:bg-white eink-dark:bg-black",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						className: "vade-btn-ghost text-xs",
						children: "Close"
					}), book && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-testid": "citation-peek-open-reader-btn",
						onClick: () => {
							onOpenInReader(target.bookId, target.pageNumber, target.topicId ?? topic?.id);
							onClose();
						},
						className: "vade-btn-primary text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							"Open p. ",
							target.pageNumber,
							" in Reader"
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, {
							className: "w-3.5 h-3.5 shrink-0",
							"aria-hidden": "true"
						})]
					})]
				})
			]
		})
	});
};
export { CitationPeekPopover };
