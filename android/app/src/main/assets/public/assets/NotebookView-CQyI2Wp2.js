import { r as __toESM } from "./rolldown-runtime-nwr4M8im.js";
import { i as require_react, t as require_jsx_runtime } from "./react-vendor-tkdAD2fG.js";
import { $ as Highlighter, It as BookOpen, Mt as Check, Z as Layers, b as SlidersHorizontal, d as Trash2, ht as Download, st as FileText, vt as Copy, w as Search } from "./ui-vendor-BIg7IpWZ.js";
import { a as filterAndGroupNotebookEntries, i as exportNotebookToMarkdown, r as HIGHLIGHT_SEMANTIC_META } from "./index-CwUbf9yT.js";
import { a as isNativeAndroid, g as saveTextFileWithAndroidSafFallback } from "./nativeSafBridge-yTDSVMwr.js";
import { t as copyTextWithFallback } from "./clipboard-ZbRLLtnZ.js";
import { t as MarkdownRichText } from "./MarkdownRichText-0t0CgzPV.js";
// src/components/NotebookView.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var COLOR_ORDER = [
	"rose",
	"amber",
	"sage",
	"slate",
	"violet",
	"peach"
];
var NOTEBOOK_PAGE_STEP = 40;
var NotebookView = ({ books, annotations, onOpenLocation, onCreateCardFromEntry, onOpenSmartClozeFromEntry, onDeleteAnnotation, onNotify }) => {
	const [selectedBookId, setSelectedBookId] = (0, import_react.useState)("all");
	const [selectedColor, setSelectedColor] = (0, import_react.useState)("all");
	const [selectedKind, setSelectedKind] = (0, import_react.useState)("all");
	const [groupBy, setGroupBy] = (0, import_react.useState)("book");
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const deferredSearchQuery = (0, import_react.useDeferredValue)(searchQuery);
	const [visibleEntryLimit, setVisibleEntryLimit] = (0, import_react.useState)(NOTEBOOK_PAGE_STEP);
	const [showMobileFilters, setShowMobileFilters] = (0, import_react.useState)(false);
	const [copiedNotice, setCopiedNotice] = (0, import_react.useState)(false);
	const [cardCreatedId, setCardCreatedId] = (0, import_react.useState)(null);
	const copiedTimerRef = (0, import_react.useRef)(null);
	const cardCreatedTimerRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		return () => {
			if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
			if (cardCreatedTimerRef.current !== null) window.clearTimeout(cardCreatedTimerRef.current);
		};
	}, []);
	(0, import_react.useEffect)(() => {
		setVisibleEntryLimit(NOTEBOOK_PAGE_STEP);
	}, [
		selectedBookId,
		selectedColor,
		selectedKind,
		groupBy,
		deferredSearchQuery
	]);
	const activeFilterCount = (selectedBookId !== "all" ? 1 : 0) + (selectedColor !== "all" ? 1 : 0) + (selectedKind !== "all" ? 1 : 0) + (groupBy !== "book" ? 1 : 0);
	const { entries, groups } = (0, import_react.useMemo)(() => filterAndGroupNotebookEntries({
		annotations,
		books,
		bookId: selectedBookId,
		color: selectedColor,
		kind: selectedKind,
		query: deferredSearchQuery,
		groupBy
	}), [
		annotations,
		books,
		selectedBookId,
		selectedColor,
		selectedKind,
		deferredSearchQuery,
		groupBy
	]);
	const visibleGroups = (0, import_react.useMemo)(() => {
		if (entries.length <= visibleEntryLimit) return groups;
		const sliced = [];
		let remaining = visibleEntryLimit;
		for (const group of groups) {
			if (remaining <= 0) break;
			if (group.entries.length <= remaining) {
				sliced.push(group);
				remaining -= group.entries.length;
			} else {
				sliced.push({
					...group,
					entries: group.entries.slice(0, remaining)
				});
				remaining = 0;
			}
		}
		return sliced;
	}, [
		groups,
		entries.length,
		visibleEntryLimit
	]);
	const filterSummary = (0, import_react.useMemo)(() => {
		const parts = [];
		if (selectedBookId !== "all") {
			const b = books.find((x) => x.id === selectedBookId);
			if (b) parts.push(b.title);
		}
		if (selectedColor !== "all") parts.push(HIGHLIGHT_SEMANTIC_META[selectedColor].label);
		if (selectedKind !== "all") parts.push(selectedKind);
		if (searchQuery.trim()) parts.push(`"${searchQuery.trim()}"`);
		return parts.length > 0 ? parts.join(" · ") : "All textbooks & highlights";
	}, [
		books,
		selectedBookId,
		selectedColor,
		selectedKind,
		searchQuery
	]);
	const handleExportMarkdown = async () => {
		const markdown = exportNotebookToMarkdown(groups, { filterSummary });
		const fileName = `vade-clinical-notebook-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.md`;
		if (!isNativeAndroid()) {
			const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
			const file = new File([blob], fileName, { type: "text/markdown" });
			if (typeof navigator !== "undefined" && typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) try {
				await navigator.share({
					files: [file],
					title: "Vade Clinical Pearls Notebook",
					text: `${entries.length} clinical highlights & notes exported for Obsidian / Markdown`
				});
				return;
			} catch {}
		}
		await saveTextFileWithAndroidSafFallback(fileName, markdown, "text/markdown");
		onNotify?.({
			tone: "success",
			message: `Exported ${entries.length} notebook ${entries.length === 1 ? "entry" : "entries"} to Markdown.`
		});
	};
	const handleCopyMarkdown = async () => {
		const markdown = exportNotebookToMarkdown(groups, { filterSummary });
		if (await copyTextWithFallback(markdown)) {
			setCopiedNotice(true);
			onNotify?.({
				tone: "success",
				message: "Copied clinical notebook Markdown to clipboard."
			});
			if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
			copiedTimerRef.current = window.setTimeout(() => setCopiedNotice(false), 2200);
		} else handleExportMarkdown();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-testid": "notebook-view",
		className: "mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 pt-6 pb-[calc(6.5rem+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] md:pb-12",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200/80 dark:border-[#1E252D] eink:border-b-[1.5px] eink:border-black eink-dark:border-b-[1.5px] eink-dark:border-white",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display vade-fluid-heading font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white break-words",
						children: "Clinical Notebook"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono-num",
								children: entries.length
							}),
							" ",
							entries.length === 1 ? "passage" : "passages",
							" ·",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono-num",
								children: books.length
							}),
							" ",
							books.length === 1 ? "volume" : "volumes"
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2 max-w-full",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: entries.length === 0,
						onClick: () => void handleCopyMarkdown(),
						"data-testid": "notebook-copy-md-btn",
						className: "inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white eink-dark:bg-black vade-fluid-btn font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 disabled:opacity-45",
						children: [copiedNotice ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
							className: "w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0",
							"aria-hidden": "true"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: copiedNotice ? "Copied" : "Copy .md" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: entries.length === 0,
						onClick: () => void handleExportMarkdown(),
						"data-testid": "notebook-export-md-btn",
						className: "inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink:hover:bg-neutral-800 eink-dark:bg-white eink-dark:hover:bg-neutral-200 text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black vade-fluid-btn font-semibold disabled:opacity-45",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Export .md" })]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-5 space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 md:grid-cols-12 gap-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "md:col-span-5 flex items-center gap-2 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative flex-1 flex items-center min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
									className: "w-4 h-4 text-slate-400 dark:text-slate-500 eink:text-black eink-dark:text-white absolute left-3.5 pointer-events-none",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: searchQuery,
									onChange: (e) => setSearchQuery(e.target.value),
									placeholder: "Filter highlights, drugs, notes...",
									"aria-label": "Filter clinical notebook",
									className: "w-full min-h-[44px] pl-10 pr-3 rounded-xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": "notebook-filters-toggle",
								"aria-expanded": showMobileFilters,
								onClick: () => setShowMobileFilters((v) => !v),
								className: `md:hidden inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 rounded-xl border text-xs font-medium shrink-0 transition-colors ${showMobileFilters || activeFilterCount > 0 ? "border-[#1E4D45]/45 dark:border-[#4DA897]/50 eink:border-black eink-dark:border-white bg-[#1E4D45]/10 dark:bg-[#4DA897]/15 eink:bg-black eink-dark:bg-white text-[#1E4D45] dark:text-[#7CD0BF] eink:text-white eink-dark:text-black" : "border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Filters", activeFilterCount > 0 ? ` (${activeFilterCount})` : ""] })]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: `${showMobileFilters ? "block" : "hidden"} md:block md:col-span-4 min-w-0`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								"aria-label": "Filter by textbook",
								value: selectedBookId,
								onChange: (e) => setSelectedBookId(e.target.value),
								className: "w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white truncate",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
									value: "all",
									children: [
										"All Textbooks (",
										books.length,
										")"
									]
								}), books.map((book) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: book.id,
									children: book.title
								}, book.id))]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							role: "group",
							"aria-label": "Group notebook entries by",
							className: `${showMobileFilters ? "grid" : "hidden"} md:grid md:col-span-3 grid-cols-3 p-0.5 rounded-xl bg-slate-100 dark:bg-[#12171D] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white`,
							children: [
								{
									id: "book",
									label: "Book"
								},
								{
									id: "chapter",
									label: "Chapter"
								},
								{
									id: "color",
									label: "Color"
								}
							].map((opt) => {
								const active = groupBy === opt.id;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setGroupBy(opt.id),
									className: `min-h-[40px] rounded-[10px] text-xs font-medium transition-colors truncate px-1 ${active ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white eink:hover:text-black eink-dark:hover:text-white"}`,
									children: opt.label
								}, opt.id);
							})
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					"data-testid": "notebook-filters-panel",
					className: `${showMobileFilters ? "flex" : "hidden"} md:flex flex-wrap items-center justify-between gap-2`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-1.5",
						role: "group",
						"aria-label": "Filter by highlight color",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setSelectedColor("all"),
							className: `min-h-[40px] px-3 rounded-xl text-xs font-medium border transition-colors ${selectedColor === "all" ? "bg-[#1E4D45] border-[#1E4D45] text-white dark:bg-[#4DA897] dark:border-[#4DA897] dark:text-[#0B0E11] eink:bg-black eink:border-black eink:text-white eink-dark:bg-white eink-dark:border-white eink-dark:text-black" : "bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
							children: "All Colors"
						}), COLOR_ORDER.map((colorKey) => {
							const meta = HIGHLIGHT_SEMANTIC_META[colorKey];
							const active = selectedColor === colorKey;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setSelectedColor(active ? "all" : colorKey),
								className: `inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl text-xs font-medium border transition-colors ${active ? "bg-[#14191F] border-[#14191F] text-white dark:bg-[#F1F5F9] dark:border-[#F1F5F9] dark:text-[#0B0E11] eink:bg-black eink:border-black eink:text-white eink-dark:bg-white eink-dark:border-white eink-dark:text-black" : "bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "w-2.5 h-2.5 rounded-full shrink-0 border border-black/20 eink:border-black eink-dark:border-white",
									style: { backgroundColor: meta.swatchHex },
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: meta.shortLabel })]
							}, colorKey);
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap items-center gap-1 text-xs",
						children: [
							{
								id: "all",
								label: "All"
							},
							{
								id: "highlight",
								label: "Highlights"
							},
							{
								id: "underline",
								label: "Underlines"
							},
							{
								id: "note",
								label: "Notes"
							}
						].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setSelectedKind(k.id),
							className: `min-h-[40px] px-3 rounded-xl font-medium transition-colors ${selectedKind === k.id ? "bg-slate-200/80 dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-slate-900 dark:text-white eink:text-white eink-dark:text-black" : "text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-800 dark:hover:text-slate-200 eink:hover:text-black eink-dark:hover:text-white"}`,
							children: k.label
						}, k.id))
					})]
				})]
			}),
			groups.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-8 rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200/90 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-8 text-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Highlighter, {
					className: "w-8 h-8 mx-auto text-slate-300 dark:text-slate-600 eink:text-black eink-dark:text-white",
					"aria-hidden": "true"
				}), annotations.length > 0 && (selectedBookId !== "all" || selectedColor !== "all" || selectedKind !== "all" || searchQuery.trim().length > 0) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-3 font-display text-lg font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white",
						children: "No matching highlights or notes"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300 max-w-md mx-auto",
						children: [
							"Your notebook has ",
							annotations.length,
							" saved item",
							annotations.length === 1 ? "" : "s",
							", but none match the active filters."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							setSelectedBookId("all");
							setSelectedColor("all");
							setSelectedKind("all");
							setSearchQuery("");
						},
						className: "mt-4 inline-flex items-center justify-center min-h-[44px] px-4 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold transition-colors",
						children: "Clear all filters"
					})
				] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-3 font-display text-lg font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white",
					children: "No highlights captured here yet"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300 max-w-md mx-auto",
					children: "Highlight or underline passages while reading any textbook. Color-code Red Flags (Rose), Core Concepts (Amber), or Pharmacology (Violet) and export cleanly to Obsidian or Markdown anytime."
				})] })]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 space-y-6",
				children: [visibleGroups.map((group) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-baseline justify-between gap-2 pb-1.5 border-b border-slate-200/80 dark:border-[#1E252D] eink:border-black eink-dark:border-white",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-lg font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white truncate",
								children: group.title
							}), group.subtitle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
								children: group.subtitle
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-mono-num text-xs text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white shrink-0",
							children: [
								group.entries.length,
								" ",
								group.entries.length === 1 ? "entry" : "entries"
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 md:grid-cols-2 gap-3.5",
						children: group.entries.map((entry) => {
							const created = cardCreatedId === entry.annotation.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
								className: "rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200/90 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-4 sm:p-5 flex flex-col justify-between gap-3 min-w-0 overflow-hidden",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white truncate min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "w-2.5 h-2.5 rounded-full shrink-0 border border-black/20 eink:border-black eink-dark:border-white",
													style: { backgroundColor: entry.colorMeta.swatchHex },
													"aria-hidden": "true"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "truncate",
													children: entry.colorMeta.shortLabel
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-mono-num shrink-0",
												children: [
													"p. ",
													entry.pageNumber,
													" · ",
													entry.annotation.kind
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1.5 text-xs font-medium text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white truncate",
											children: entry.chapterTitle
										}),
										entry.excerpt ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("blockquote", {
											className: "mt-2.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white break-words",
											children: [
												"“",
												entry.excerpt,
												"”"
											]
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-2.5 text-xs italic text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
											children: ["Highlighted passage on page ", entry.pageNumber]
										}),
										entry.noteText && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-3 pt-2.5 border-t border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white text-xs leading-relaxed text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white space-y-1 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "block font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
												children: "Note"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownRichText, {
												text: entry.noteText,
												variant: "note"
											})]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "pt-2.5 border-t border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white flex flex-wrap items-center justify-between gap-2 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-1.5 min-w-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => onOpenLocation(entry.bookId, entry.pageNumber, entry.topicId),
												className: "inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1B222B] min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
													className: "w-3.5 h-3.5 shrink-0",
													"aria-hidden": "true"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-mono-num truncate",
													children: ["p.", entry.pageNumber]
												})]
											}),
											onOpenSmartClozeFromEntry && (entry.excerpt || entry.noteText) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												"data-testid": `notebook-smart-cloze-${entry.annotation.id}`,
												onClick: () => onOpenSmartClozeFromEntry(entry),
												className: "inline-flex items-center gap-1 min-h-[44px] px-3 rounded-xl border border-[#1E4D45]/30 dark:border-[#4DA897]/35 eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white hover:bg-[#1E4D45]/[0.06] dark:hover:bg-[#4DA897]/15 whitespace-nowrap",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cloze" })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => {
													onCreateCardFromEntry(entry);
													setCardCreatedId(entry.annotation.id);
													onNotify?.({
														tone: "success",
														message: `Added flashcard from ${entry.bookTitle} (p. ${entry.pageNumber}).`
													});
													if (cardCreatedTimerRef.current !== null) window.clearTimeout(cardCreatedTimerRef.current);
													cardCreatedTimerRef.current = window.setTimeout(() => setCardCreatedId(null), 1800);
												},
												className: "inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl text-xs font-semibold text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1B222B]",
												children: created ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
													className: "w-3.5 h-3.5 shrink-0",
													"aria-hidden": "true"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Added" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, {
													className: "w-3.5 h-3.5 shrink-0",
													"aria-hidden": "true"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "+ Card" })] })
											})
										]
									}), entry.annotation.source === "vade" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"aria-label": "Delete highlight from notebook",
										onClick: () => onDeleteAnnotation(entry.annotation.id),
										className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 eink:text-black eink-dark:text-white hover:text-rose-600 dark:hover:text-rose-400 shrink-0",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-4 h-4" })
									})]
								})]
							}, entry.annotation.id);
						})
					})]
				}, group.id)), entries.length > visibleEntryLimit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex justify-center pt-1",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setVisibleEntryLimit((lim) => lim + NOTEBOOK_PAGE_STEP),
						className: "min-h-[44px] px-5 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1B222B] transition-colors font-mono-num",
						children: [
							"Show more entries (",
							entries.length - visibleEntryLimit,
							" remaining)"
						]
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-8 rounded-xl bg-slate-50 dark:bg-[#12171D] eink:bg-white eink-dark:bg-black border border-slate-200/80 dark:border-[#1E252D] eink:border-black eink-dark:border-white px-4 py-3 flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-neutral-200",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, {
					className: "w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0 mt-0.5",
					"aria-hidden": "true"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "leading-relaxed",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-semibold text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white",
							children: "Obsidian & Logseq Tip:"
						}),
						" ",
						"Exports include YAML frontmatter and semantic tags (",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
							className: "font-mono-num",
							children: "#red-flag"
						}),
						",",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
							className: "font-mono-num",
							children: "#core-concept"
						}),
						", ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
							className: "font-mono-num",
							children: "#pharmacology"
						}),
						") so your clinical pearls automatically link inside your vault."
					]
				})]
			})
		]
	});
};
export { NotebookView };
