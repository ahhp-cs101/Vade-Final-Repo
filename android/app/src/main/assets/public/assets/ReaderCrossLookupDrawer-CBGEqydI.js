import { r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { i as require_react, t as require_jsx_runtime } from "./react-vendor-EPqYEHRJ.js";
import { A as SearchCheck, Ct as Highlighter, _n as Bookmark, _t as Library, bn as BookOpen, dn as ChevronRight, k as Search, r as X, yt as Layers, zt as FileText } from "./ui-vendor-CY2dek4P.js";
import { n as extractClinicalLookupKeywords, t as buildCrossTextbookLookup } from "./crossTextbookLookup-YucU343H.js";
import { t as useBackHandler } from "./backNavigation-Dy65qZnq.js";
import { t as useDialogFocus } from "./focusManagement-CwK6rY44.js";
import { n as useScrollLock } from "./scrollLock-DQ9Cnjho.js";
// src/components/reader/ReaderCrossLookupDrawer.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var SCOPE_TABS = [
	{
		id: "other_books",
		label: "Other Books"
	},
	{
		id: "all",
		label: "All Library"
	},
	{
		id: "notes_pins",
		label: "Notes & Pins"
	}
];
function HitKindIcon({ kind }) {
	const cls = "w-3.5 h-3.5 shrink-0";
	switch (kind) {
		case "topic": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
			className: cls,
			"aria-hidden": "true"
		});
		case "page_text": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, {
			className: cls,
			"aria-hidden": "true"
		});
		case "bookmark": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookmark, {
			className: cls,
			"aria-hidden": "true"
		});
		case "annotation": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Highlighter, {
			className: cls,
			"aria-hidden": "true"
		});
		case "card": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, {
			className: cls,
			"aria-hidden": "true"
		});
	}
}
function HighlightedSnippet({ segments, fallback }) {
	if (!segments || segments.length === 0) return fallback ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: fallback }) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: segments.map((seg, idx) => seg.highlighted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("mark", {
		className: "rounded-xs bg-[var(--vade-accent-tint)] eink:bg-neutral-200 eink-dark:bg-neutral-700 text-[#143731] dark:text-[#A3E4D7] eink:text-black eink-dark:text-white font-semibold px-0.5 [unicode-bidi:isolate]",
		children: seg.text
	}, idx) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Fragment, { children: seg.text }, idx)) });
}
var ReaderCrossLookupDrawer = ({ open, initialQuery, activeBook, activeTopic, allBooks, annotations, cards, indexedPagesByBook, onClose, onJumpToLocation, onOpenIndexSettings }) => {
	const drawerRef = (0, import_react.useRef)(null);
	const inputRef = (0, import_react.useRef)(null);
	const [query, setQuery] = (0, import_react.useState)(initialQuery);
	const [scope, setScope] = (0, import_react.useState)(() => allBooks.length > 1 ? "other_books" : "all");
	const [expandedBookIds, setExpandedBookIds] = (0, import_react.useState)(() => /* @__PURE__ */ new Set());
	useScrollLock(open);
	useDialogFocus(open, {
		initialFocusRef: inputRef,
		containerRef: drawerRef
	});
	useBackHandler(() => {
		if (open) {
			onClose();
			return true;
		}
		return false;
	}, open, { dismissOnEscape: true });
	(0, import_react.useEffect)(() => {
		if (open) {
			setQuery(initialQuery);
			setExpandedBookIds(/* @__PURE__ */ new Set());
			setScope(allBooks.length > 1 ? "other_books" : "all");
		}
	}, [
		open,
		initialQuery,
		allBooks.length
	]);
	const topicKeywords = (0, import_react.useMemo)(() => {
		if (!open || !activeTopic) return [];
		return extractClinicalLookupKeywords({
			topicTitle: activeTopic.title,
			chapterTitle: activeTopic.chapterTitle,
			contextBreadcrumb: activeTopic.contextBreadcrumb,
			localExcerpt: activeTopic.localExcerpt
		}, 5);
	}, [open, activeTopic]);
	const lookup = (0, import_react.useMemo)(() => {
		if (!open) return null;
		return buildCrossTextbookLookup({
			activeBookId: activeBook.id,
			activeTopicId: activeTopic?.id,
			keywords: topicKeywords,
			customQuery: query.trim() || void 0,
			scope,
			books: allBooks,
			annotations,
			cards,
			indexedPagesByBook,
			limit: 30
		});
	}, [
		open,
		activeBook.id,
		activeTopic?.id,
		topicKeywords,
		query,
		scope,
		allBooks,
		annotations,
		cards,
		indexedPagesByBook
	]);
	const extraSynonymHints = (0, import_react.useMemo)(() => {
		if (!open || !lookup) return [];
		const activeTerm = query.trim().toLowerCase();
		if (!activeTerm) return [];
		return lookup.expandedVariants.filter((v) => v.toLowerCase() !== activeTerm && v.length >= 3).slice(0, 4);
	}, [
		open,
		query,
		lookup
	]);
	const otherBooksIndexedPagesCount = (0, import_react.useMemo)(() => {
		if (!open || !indexedPagesByBook) return 0;
		let total = 0;
		for (const b of allBooks) {
			if (b.id === activeBook.id) continue;
			total += indexedPagesByBook[b.id]?.length ?? 0;
		}
		return total;
	}, [
		open,
		allBooks,
		activeBook.id,
		indexedPagesByBook
	]);
	if (!open || !lookup) return null;
	const toggleExpandBook = (bookId) => {
		setExpandedBookIds((prev) => {
			const next = new Set(prev);
			if (next.has(bookId)) next.delete(bookId);
			else next.add(bookId);
			return next;
		});
	};
	const handleSelectHit = (hit) => {
		if (hit.bookId === "manual") return;
		onJumpToLocation(hit.bookId, hit.pageNumber, hit.topicId);
		onClose();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "In-reader cross-textbook lookup",
		"data-testid": "reader-cross-lookup-drawer",
		onClick: (e) => {
			if (e.target === e.currentTarget) onClose();
		},
		className: "fixed inset-0 z-50 bg-black/45 flex justify-end overscroll-none vade-backdrop-in",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: drawerRef,
			className: "w-full max-w-md h-full rounded-l-2xl bg-white dark:bg-[#11161C] eink:bg-white eink-dark:bg-black border-l border-[var(--vade-border)] eink:border-l-[1.5px] eink:border-black eink-dark:border-l-[1.5px] eink-dark:border-white shadow-2xl flex flex-col overflow-hidden vade-drawer-right",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pt-safe border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white shrink-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-4 py-3.5 flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Library, {
								className: "w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-display text-sm font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate",
									children: "Cross-Book Lookup"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
									children: [
										lookup.hits.length,
										" ",
										lookup.hits.length === 1 ? "match" : "matches",
										lookup.otherBookVolumeCount > 0 ? ` across ${lookup.otherBookVolumeCount} other ${lookup.otherBookVolumeCount === 1 ? "book" : "books"}` : ""
									]
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": "Close cross-book lookup",
							"data-testid": "reader-cross-lookup-close",
							onClick: onClose,
							className: "vade-icon-btn shrink-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 py-3 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white space-y-2.5 shrink-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
									className: "pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 dark:text-slate-500 eink:text-black eink-dark:text-white",
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									ref: inputRef,
									type: "text",
									value: query,
									onChange: (e) => setQuery(e.target.value),
									placeholder: "Search drug, syndrome, or passage across library…",
									"aria-label": "Cross-book lookup query",
									"data-testid": "reader-cross-lookup-query-input",
									className: "w-full min-h-[38px] pl-8 pr-10 rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white focus:outline-none focus:border-[var(--vade-accent)]"
								}),
								query && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-label": "Clear query",
									onClick: () => setQuery(""),
									className: "relative before:content-[''] before:absolute before:-inset-1 absolute right-0.5 top-1/2 -translate-y-1/2 min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 eink:text-black eink-dark:text-white",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" })
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							role: "tablist",
							"aria-label": "Reader lookup scope",
							className: "vade-segmented-track grid grid-cols-3 gap-1",
							children: SCOPE_TABS.map((tab) => {
								const active = scope === tab.id;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									role: "tab",
									"aria-selected": active,
									"data-testid": `reader-lookup-scope-${tab.id}`,
									onClick: () => setScope(tab.id),
									className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] px-3 py-1 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap ${active ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-slate-900 dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white"}`,
									children: tab.label
								}, tab.id);
							})
						}),
						topicKeywords.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap items-center gap-1",
							children: topicKeywords.map((kw) => {
								const active = query.trim().toLowerCase() === kw.toLowerCase();
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setQuery(active ? "" : kw),
									className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] max-w-[180px] px-3 py-1 rounded-lg text-[11px] font-medium truncate transition-colors ${active ? "bg-[var(--vade-accent)] eink:bg-black eink-dark:bg-white text-[var(--vade-on-accent)] eink:text-white eink-dark:text-black" : "border border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
									children: kw
								}, kw);
							})
						}),
						extraSynonymHints.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300 truncate",
							children: ["Also matching: ", extraSynonymHints.join(" · ")]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					"data-vade-scroll-container": "true",
					className: "flex-1 overflow-y-auto overscroll-contain p-4 pb-[calc(1rem+max(0px,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] space-y-2.5",
					children: lookup.bookGroups.length > 0 ? lookup.bookGroups.map((group) => {
						const isExpanded = expandedBookIds.has(group.bookId);
						const groupHits = [group.topHit, ...group.extraHits];
						const visibleHits = isExpanded ? groupHits : groupHits.slice(0, 3);
						const hiddenCount = Math.max(0, groupHits.length - visibleHits.length);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white bg-slate-50/55 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black overflow-hidden",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "px-3 py-2 flex items-center justify-between gap-2 border-b border-slate-200/70 dark:border-[#1E252D] eink:border-black eink-dark:border-white",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `text-xs font-semibold truncate ${group.isOtherBook ? "text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white" : "text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"}`,
										children: group.bookTitle
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300 shrink-0",
										children: [
											group.totalHitCount,
											" ",
											group.totalHitCount === 1 ? "hit" : "hits"
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "divide-y divide-slate-200/60 dark:divide-[#1D242C] eink:divide-black/30 eink-dark:divide-white/30",
									children: visibleHits.map((hit) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										"data-testid": "reader-cross-lookup-hit",
										onClick: () => handleSelectHit(hit),
										className: "w-full text-left px-3.5 py-2.5 hover:bg-slate-100/80 dark:hover:bg-[#161E26] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 transition-colors",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-start justify-between gap-2 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1.5 min-w-0 flex-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HitKindIcon, { kind: hit.kind })
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													dir: "auto",
													className: "text-xs font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white truncate text-start",
													children: hit.title
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-0.5 text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white shrink-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["p. ", hit.pageNumber] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
													className: "w-3.5 h-3.5 shrink-0",
													"aria-hidden": "true"
												})]
											})]
										}), hit.snippet && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											dir: "auto",
											className: "mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200 line-clamp-3 break-words text-start",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HighlightedSnippet, {
												segments: hit.snippetSegments,
												fallback: hit.snippet
											})
										})]
									}, hit.id))
								}),
								hiddenCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => toggleExpandBook(group.bookId),
									className: "w-full min-h-[36px] px-3.5 py-2 text-left text-[11px] font-medium text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white border-t border-slate-200/70 dark:border-[#1E252D] eink:border-black/40 eink-dark:border-white/40",
									children: [
										"Show +",
										hiddenCount,
										" more in ",
										group.bookTitle
									]
								})
							]
						}, group.bookId);
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-[var(--vade-border)] eink:border-black eink-dark:border-white p-4 space-y-2.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs leading-relaxed text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200",
								children: query.trim() ? `No offline matches for "${query.trim()}" in ${scope === "other_books" ? "other textbooks" : scope === "notes_pins" ? "notes & flashcards" : "your library"}.` : "Enter a clinical drug, syndrome, or concept—or tap a topic term above—to compare how your other textbooks cover it."
							}),
							scope === "other_books" && allBooks.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setScope("all"),
								className: "vade-btn-secondary text-xs",
								children: "Search All Library Instead"
							}),
							allBooks.length > 1 && otherBooksIndexedPagesCount === 0 && onOpenIndexSettings && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									onClose();
									onOpenIndexSettings();
								},
								className: "vade-btn-secondary border-[var(--vade-accent-border)] text-xs font-semibold text-[var(--vade-accent-text)]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchCheck, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Index Library Offline" })]
							})
						]
					})
				})
			]
		})
	});
};
export { ReaderCrossLookupDrawer };
