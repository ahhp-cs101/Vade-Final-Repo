import { r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { i as require_react, t as require_jsx_runtime } from "./react-vendor-EPqYEHRJ.js";
import { Ft as FolderPlus, It as FolderOpen, Mt as Folder, W as Pill, Xt as CornerDownRight, _ as Table2, _n as Bookmark, d as TriangleAlert, dn as ChevronRight, f as Trash2, pn as ChevronDown, r as X, vn as BookmarkPlus } from "./ui-vendor-CY2dek4P.js";
import { a as computeVisibleBookmarkRows, i as buildBookmarkTreeIndex, o as findBookmarkForPage, s as getBookmarkAncestorIds, t as BOOKMARK_CATEGORY_META } from "./readerBookmarks-C0lBJw07.js";
import { t as useBackHandler } from "./backNavigation-Dy65qZnq.js";
import { t as useDialogFocus } from "./focusManagement-CwK6rY44.js";
import { n as useScrollLock } from "./scrollLock-DQ9Cnjho.js";
import { t as PROSE_IME_PROPS } from "./keyboardViewport-CfAlrmqE.js";
// src/components/reader/ReaderBookmarksDrawer.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var CATEGORY_ORDER = [
	"dosing",
	"crisis",
	"table",
	"general"
];
var ReaderBookmarksDrawer = import_react.memo(({ open, bookTitle, currentPage, currentTopicTitle, bookmarks, onClose, onSaveBookmark, onDeleteBookmark, onJumpToPage }) => {
	const existingOnPage = findBookmarkForPage(bookmarks, currentPage);
	const [formMode, setFormMode] = (0, import_react.useState)("pin");
	const [editingBookmarkId, setEditingBookmarkId] = (0, import_react.useState)(void 0);
	const [labelDraft, setLabelDraft] = (0, import_react.useState)("");
	const [categoryDraft, setCategoryDraft] = (0, import_react.useState)("dosing");
	const [parentIdDraft, setParentIdDraft] = (0, import_react.useState)("");
	const [filterCategory, setFilterCategory] = (0, import_react.useState)("all");
	const [expandedIds, setExpandedIds] = (0, import_react.useState)(() => {
		const initial = /* @__PURE__ */ new Set();
		for (const bm of bookmarks) if (bm.isFolder || bookmarks.some((other) => other.parentId === bm.id)) initial.add(bm.id);
		return initial;
	});
	const drawerRef = (0, import_react.useRef)(null);
	const labelInputRef = (0, import_react.useRef)(null);
	useScrollLock(open);
	useDialogFocus(open, { containerRef: drawerRef });
	useBackHandler(() => {
		if (open) {
			onClose();
			return true;
		}
		return false;
	}, open, { dismissOnEscape: true });
	const treeIndex = (0, import_react.useMemo)(() => buildBookmarkTreeIndex(bookmarks), [bookmarks]);
	const parentSelectOptions = (0, import_react.useMemo)(() => {
		const opts = [];
		const walkOpts = (nodes, depth, seen) => {
			for (const bm of nodes) {
				if (seen.has(bm.id)) continue;
				seen.add(bm.id);
				opts.push({
					id: bm.id,
					label: bm.isFolder ? bm.label : `${bm.label} (p. ${bm.pageNumber})`,
					depth,
					isFolder: Boolean(bm.isFolder)
				});
				const children = treeIndex.childrenByParent.get(bm.id) ?? [];
				if (children.length > 0 && depth < 4) walkOpts(children, depth + 1, seen);
			}
		};
		walkOpts(treeIndex.roots, 0, /* @__PURE__ */ new Set());
		return opts;
	}, [treeIndex]);
	(0, import_react.useEffect)(() => {
		if (!open) return;
		setFormMode("pin");
		if (existingOnPage) {
			setEditingBookmarkId(existingOnPage.id);
			setLabelDraft(existingOnPage.label);
			setCategoryDraft(existingOnPage.category);
			setParentIdDraft(existingOnPage.parentId ?? "");
		} else {
			setEditingBookmarkId(void 0);
			setLabelDraft(currentTopicTitle ? `${currentTopicTitle} (p. ${currentPage})` : "");
			setCategoryDraft("dosing");
			setParentIdDraft("");
		}
	}, [
		open,
		currentPage,
		existingOnPage?.id,
		existingOnPage?.label,
		existingOnPage?.category,
		existingOnPage?.parentId,
		currentTopicTitle
	]);
	(0, import_react.useEffect)(() => {
		if (!open || !existingOnPage) return;
		const ancestors = getBookmarkAncestorIds(existingOnPage.id, treeIndex.byId);
		if (ancestors.length === 0) return;
		setExpandedIds((prev) => {
			if (ancestors.every((id) => prev.has(id))) return prev;
			const next = new Set(prev);
			for (const id of ancestors) next.add(id);
			return next;
		});
	}, [
		open,
		existingOnPage?.id,
		treeIndex
	]);
	const visibleRows = (0, import_react.useMemo)(() => computeVisibleBookmarkRows(treeIndex, expandedIds, filterCategory, ""), [
		treeIndex,
		expandedIds,
		filterCategory
	]);
	if (!open) return null;
	const nonFolderBookmarks = bookmarks.filter((b) => !b.isFolder);
	const renderCategoryIcon = (cat) => {
		switch (cat) {
			case "dosing": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
				className: "w-3.5 h-3.5 shrink-0",
				"aria-hidden": "true"
			});
			case "crisis": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
				className: "w-3.5 h-3.5 shrink-0",
				"aria-hidden": "true"
			});
			case "table": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Table2, {
				className: "w-3.5 h-3.5 shrink-0",
				"aria-hidden": "true"
			});
			default: return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookmark, {
				className: "w-3.5 h-3.5 shrink-0",
				"aria-hidden": "true"
			});
		}
	};
	const toggleExpand = (id) => {
		setExpandedIds((prev) => {
			const next = new Set(prev);
			if (next.has(id)) next.delete(id);
			else next.add(id);
			return next;
		});
	};
	const expandBranchAndAncestors = (parentId) => {
		if (!parentId) return;
		setExpandedIds((prev) => {
			const next = new Set(prev);
			next.add(parentId);
			for (const ancId of getBookmarkAncestorIds(parentId, treeIndex.byId)) next.add(ancId);
			return next;
		});
	};
	const handleStartPinUnder = (parentBm) => {
		setFormMode("pin");
		setEditingBookmarkId(void 0);
		setParentIdDraft(parentBm.id);
		setLabelDraft(currentTopicTitle ? `${currentTopicTitle} (p. ${currentPage})` : "");
		expandBranchAndAncestors(parentBm.id);
		window.setTimeout(() => labelInputRef.current?.focus(), 0);
	};
	const handleSubmit = (e) => {
		e.preventDefault();
		const targetParentId = parentIdDraft || void 0;
		if (targetParentId) expandBranchAndAncestors(targetParentId);
		if (formMode === "folder") {
			onSaveBookmark({
				pageNumber: 0,
				label: labelDraft.trim() || "New Folder",
				category: "general",
				parentId: targetParentId,
				isFolder: true,
				createNew: true
			});
			setFormMode("pin");
			setEditingBookmarkId(existingOnPage?.id);
			setLabelDraft(existingOnPage?.label ?? (currentTopicTitle ? `${currentTopicTitle} (p. ${currentPage})` : ""));
			return;
		}
		const cleanLabel = labelDraft.trim() || `Page ${currentPage}`;
		onSaveBookmark({
			id: editingBookmarkId,
			pageNumber: currentPage,
			label: cleanLabel,
			category: categoryDraft,
			parentId: targetParentId,
			createNew: !editingBookmarkId
		});
	};
	const selectedParent = parentIdDraft ? treeIndex.byId.get(parentIdDraft) : void 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Quick Bookmarks and Pinned Protocols",
		"data-testid": "reader-bookmarks-drawer",
		onClick: (e) => {
			if (e.target === e.currentTarget) onClose();
		},
		className: "fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs overscroll-none vade-backdrop-in",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: drawerRef,
			className: "w-full max-w-sm h-full rounded-l-2xl overflow-hidden bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border-l border-[var(--vade-border)] eink:border-l-[1.5px] eink:border-black eink-dark:border-l-[1.5px] eink-dark:border-white flex flex-col vade-drawer-right",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pt-safe border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-5 py-4 flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-base font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate",
								children: "Pinned Protocols & Bookmarks"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
								children: [bookTitle, " · Nested folders & 1-tap recall"]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": "Close pinned bookmarks",
							onClick: onClose,
							className: "vade-icon-btn shrink-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleSubmit,
					className: "p-4 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217]/80 eink:bg-white eink-dark:bg-black space-y-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white truncate",
								children: formMode === "folder" ? "New Bookmark Folder" : editingBookmarkId ? `Update Pin on p. ${currentPage}` : selectedParent ? `Pin p. ${currentPage} inside "${selectedParent.label}"` : `Pin Current Page (p. ${currentPage})`
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": "toggle-new-bookmark-folder-btn",
								onClick: () => {
									if (formMode === "folder") {
										setFormMode("pin");
										setEditingBookmarkId(existingOnPage?.id);
										setLabelDraft(existingOnPage?.label ?? (currentTopicTitle ? `${currentTopicTitle} (p. ${currentPage})` : ""));
									} else {
										setFormMode("folder");
										setEditingBookmarkId(void 0);
										setLabelDraft("");
										window.setTimeout(() => labelInputRef.current?.focus(), 0);
									}
								},
								className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[32px] px-3 py-1 rounded-lg border text-[11px] font-medium shrink-0 transition-colors ${formMode === "folder" ? "bg-[var(--vade-accent)] eink:bg-black eink-dark:bg-white text-[var(--vade-on-accent)] eink:text-white eink-dark:text-black border-transparent" : "bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white border-[var(--vade-border)] eink:border-black eink-dark:border-white"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderPlus, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formMode === "folder" ? "Pin Page" : "New Folder" })]
							})]
						}),
						formMode === "pin" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-4 gap-1",
							role: "radiogroup",
							"aria-label": "Bookmark category",
							children: CATEGORY_ORDER.map((cat) => {
								const selected = categoryDraft === cat;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									role: "radio",
									"aria-checked": selected,
									onClick: () => setCategoryDraft(cat),
									className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] px-2 py-1.5 rounded-lg text-[11px] font-medium border flex items-center justify-center gap-1 transition-colors ${selected ? "bg-[var(--vade-accent)] eink:bg-black eink-dark:bg-white text-[var(--vade-on-accent)] eink:text-white eink-dark:text-black border-transparent" : "bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white"}`,
									children: [renderCategoryIcon(cat), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate",
										children: BOOKMARK_CATEGORY_META[cat].shortLabel
									})]
								}, cat);
							})
						}),
						parentSelectOptions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "bookmark-parent-select",
								className: "text-[11px] font-medium text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white shrink-0",
								children: "Nest under"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								id: "bookmark-parent-select",
								"data-testid": "bookmark-parent-select",
								value: parentIdDraft,
								onChange: (e) => {
									const nextParent = e.target.value;
									setParentIdDraft(nextParent);
									if (formMode === "pin" && existingOnPage && nextParent !== (existingOnPage.parentId ?? "")) setEditingBookmarkId(void 0);
								},
								className: "flex-1 min-w-0 min-h-[36px] px-2.5 rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-xs text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "Top level (no parent)"
								}), parentSelectOptions.filter((opt) => opt.id !== editingBookmarkId).map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: opt.id,
									children: `${"\xA0\xA0".repeat(opt.depth)}${opt.depth > 0 ? "└ " : ""}${opt.label}`
								}, opt.id))]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								ref: labelInputRef,
								type: "text",
								...PROSE_IME_PROPS,
								value: labelDraft,
								onChange: (e) => setLabelDraft(e.target.value),
								placeholder: formMode === "folder" ? "e.g., Airway & Crisis Protocols" : BOOKMARK_CATEGORY_META[categoryDraft].placeholder,
								"aria-label": formMode === "folder" ? "Folder name" : "Bookmark label",
								"data-testid": "bookmark-label-input",
								className: "flex-1 min-w-0 min-h-[36px] px-3 rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-[var(--vade-accent-ring)] eink:focus:ring-black eink-dark:focus:ring-white"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								"data-testid": "pin-current-page-submit",
								className: "vade-btn-primary text-xs",
								children: formMode === "folder" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderPlus, {
									className: "w-3.5 h-3.5",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Create" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookmarkPlus, {
									className: "w-3.5 h-3.5",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: editingBookmarkId ? "Update" : "Pin" })] })
							})]
						})
					]
				}),
				bookmarks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 py-2 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white flex items-center gap-1 overflow-x-auto",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setFilterCategory("all"),
						className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] px-3 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap transition-colors ${filterCategory === "all" ? "bg-slate-900 dark:bg-slate-100 eink:bg-black eink-dark:bg-white text-white dark:text-slate-900 eink:text-white eink-dark:text-black" : "text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900"}`,
						children: [
							"All (",
							nonFolderBookmarks.length || bookmarks.length,
							")"
						]
					}), CATEGORY_ORDER.map((cat) => {
						const count = nonFolderBookmarks.filter((b) => b.category === cat).length;
						if (count === 0) return null;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setFilterCategory(cat),
							className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] px-3 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap transition-colors ${filterCategory === cat ? "bg-[var(--vade-accent)] eink:bg-black eink-dark:bg-white text-[var(--vade-on-accent)] eink:text-white eink-dark:text-black" : "text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900"}`,
							children: [
								BOOKMARK_CATEGORY_META[cat].shortLabel,
								" (",
								count,
								")"
							]
						}, cat);
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					"data-vade-scroll-container": "true",
					className: "flex-1 min-h-0 overflow-y-auto overscroll-contain divide-y divide-[var(--vade-border-subtle)] eink:divide-black eink-dark:divide-white pb-safe",
					children: visibleRows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-6 py-10 text-center space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
							children: "No pinned pages yet"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 leading-relaxed",
							children: "Pin dosing tables, crisis checklists, or organize bookmarks into nested folders above."
						})]
					}) : visibleRows.map((row) => {
						const bm = row.bookmark;
						const isFolder = Boolean(bm.isFolder);
						const isCurrent = !isFolder && bm.pageNumber === currentPage;
						const indentPx = treeIndex.anyNested ? Math.min(row.depth, 4) * 14 : 0;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							"data-testid": isFolder ? `bookmark-folder-${bm.id}` : `bookmark-item-${bm.pageNumber}`,
							"data-depth": row.depth,
							style: { paddingLeft: `${12 + indentPx}px` },
							className: `pr-3 py-2.5 flex items-center justify-between gap-1.5 min-w-0 ${isCurrent ? "bg-[var(--vade-accent-soft)] eink:bg-neutral-100 eink-dark:bg-neutral-900" : ""}`,
							children: [
								row.hasChildren ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"data-testid": `bookmark-branch-toggle-${bm.id}`,
									"aria-label": row.isExpanded ? `Collapse ${bm.label}` : `Expand ${bm.label}`,
									"aria-expanded": row.isExpanded,
									onClick: () => toggleExpand(bm.id),
									className: "vade-icon-btn shrink-0",
									children: row.isExpanded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
										className: "w-4 h-4",
										"aria-hidden": "true"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
										className: "w-4 h-4",
										"aria-hidden": "true"
									})
								}) : treeIndex.anyNested ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									className: row.depth > 0 ? "w-3 self-stretch border-l border-[var(--vade-border)] eink:border-black/40 eink-dark:border-white/40 ml-1 shrink-0" : "w-2 shrink-0"
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										if (isFolder) {
											if (row.hasChildren) toggleExpand(bm.id);
											else if (row.firstTargetPage !== null) {
												onJumpToPage(row.firstTargetPage);
												onClose();
											}
											return;
										}
										onJumpToPage(bm.pageNumber);
										onClose();
									},
									className: "min-w-0 flex-1 text-left flex items-start gap-2.5 group py-0.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `mt-0.5 w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${isFolder ? "bg-[var(--vade-surface-elevated)] text-slate-700 dark:text-slate-200 eink:bg-white eink:border eink:border-black eink:text-black eink-dark:bg-black eink-dark:border eink-dark:border-white eink-dark:text-white" : bm.category === "crisis" ? "bg-rose-500/12 text-rose-700 dark:text-rose-300 eink:bg-white eink:border eink:border-black eink:text-black eink-dark:bg-black eink-dark:border eink-dark:border-white eink-dark:text-white" : "bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-white eink:border eink:border-black eink:text-black eink-dark:bg-black eink-dark:border eink-dark:border-white eink-dark:text-white"}`,
										children: isFolder ? row.isExpanded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderOpen, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Folder, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}) : renderCategoryIcon(bm.category)
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0 flex-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate group-hover:text-[var(--vade-accent-text)] eink:group-hover:underline eink-dark:group-hover:underline",
											children: bm.label
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-0.5 text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
											children: isFolder ? `${row.descendantCount} ${row.descendantCount === 1 ? "item" : "items"}${row.firstTargetPage ? ` · starts p. ${row.firstTargetPage}` : ""}` : `${BOOKMARK_CATEGORY_META[bm.category].shortLabel} · p. ${bm.pageNumber}`
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-0.5 shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"data-testid": `bookmark-pin-sub-${bm.id}`,
										"aria-label": `Pin nested bookmark inside ${bm.label}`,
										title: `Pin p. ${currentPage} inside ${bm.label}`,
										onClick: () => handleStartPinUnder(bm),
										className: "vade-icon-btn hover:text-[var(--vade-accent-text)]",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CornerDownRight, { className: "w-3.5 h-3.5" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"aria-label": `Remove ${isFolder ? "folder" : "bookmark"} ${bm.label}`,
										onClick: () => onDeleteBookmark(bm.id),
										className: "vade-icon-btn hover:text-rose-600 dark:hover:text-rose-400",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
									})]
								})
							]
						}, bm.id);
					})
				})
			]
		})
	});
});
ReaderBookmarksDrawer.displayName = "ReaderBookmarksDrawer";
export { ReaderBookmarksDrawer };
