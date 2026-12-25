import { r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { i as require_react, r as require_react_dom, t as require_jsx_runtime } from "./react-vendor-EPqYEHRJ.js";
import { A as SearchCheck, Bt as FilePlus2, G as Pencil, I as RotateCcw, Jt as Database, Kt as Ellipsis, M as ScanText, O as ShieldCheck, Ot as HardDrive, Pt as FolderSearch, S as Square, bn as BookOpen, d as TriangleAlert, dn as ChevronRight, f as Trash2, ht as Link2, k as Search, lt as ListTree, mn as Check, pn as ChevronDown, r as X, w as SlidersHorizontal, wn as AudioLines, zt as FileText } from "./ui-vendor-CY2dek4P.js";
import { o as formatTextbookByline } from "./bookMetadata-CndXFhVS.js";
import { _ as markTopicUnreadInBook, d as hasTopicReadingActivity, f as isActiveStudyTopic, g as markAllTopicsUnreadInBook, l as formatFileSize, t as applyCorePageRange, u as formatQuarantineReason } from "./topicEngine-DOO-oYna.js";
import { n as computeInitialExpandedParentIds, r as computeVisibleTocRows, t as buildTocTreeIndex } from "./tocTree-DmCi9Z9l.js";
import { t as useBackHandler } from "./backNavigation-Dy65qZnq.js";
import { t as useDialogFocus } from "./focusManagement-CwK6rY44.js";
import { n as useScrollLock } from "./scrollLock-DQ9Cnjho.js";
import { o as updateLibraryViewSession, r as getLibraryViewSession, t as attachWindowScrollPreservation } from "./viewSessionState-BDumEm5L.js";
// src/lib/libraryFilter.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_react_dom = require_react_dom();
var ALL_LIBRARY_FILTER = {
	kind: "all",
	value: ""
};
function countUnindexedBooks(books, indexedCountsByBook) {
	let count = 0;
	for (const book of books) if ((indexedCountsByBook[book.id] ?? book.indexedPageCount ?? 0) < Math.max(1, book.totalPages)) count++;
	return count;
}
function collectLibraryFilterFacets(books, indexedCountsByBook) {
	const subjectCounts = /* @__PURE__ */ new Map();
	const rotationCounts = /* @__PURE__ */ new Map();
	for (const book of books) {
		const seenSub = /* @__PURE__ */ new Set();
		for (const raw of book.subjects ?? []) {
			const label = raw.trim();
			if (!label) continue;
			const key = label.toLowerCase();
			if (seenSub.has(key)) continue;
			seenSub.add(key);
			const prev = subjectCounts.get(key);
			subjectCounts.set(key, {
				label: prev?.label ?? label,
				count: (prev?.count ?? 0) + 1
			});
		}
		const seenRot = /* @__PURE__ */ new Set();
		for (const raw of book.rotationTags ?? []) {
			const label = raw.trim();
			if (!label) continue;
			const key = label.toLowerCase();
			if (seenRot.has(key)) continue;
			seenRot.add(key);
			const prev = rotationCounts.get(key);
			rotationCounts.set(key, {
				label: prev?.label ?? label,
				count: (prev?.count ?? 0) + 1
			});
		}
	}
	const sortByCountThenLabel = (a, b) => b.count - a.count || a.label.localeCompare(b.label);
	return {
		subjects: Array.from(subjectCounts.values()).sort(sortByCountThenLabel),
		rotations: Array.from(rotationCounts.values()).sort(sortByCountThenLabel),
		unindexedCount: countUnindexedBooks(books, indexedCountsByBook)
	};
}
function filterLibraryBooks(books, rawQuery, facetFilter, indexedCountsByBook = {}) {
	const q = rawQuery.trim().toLowerCase();
	const targetVal = facetFilter.value.trim().toLowerCase();
	return books.filter((book) => {
		if (facetFilter.kind === "subject" && targetVal) {
			if (!(book.subjects ?? []).some((s) => s.trim().toLowerCase() === targetVal)) return false;
		} else if (facetFilter.kind === "rotation" && targetVal) {
			if (!(book.rotationTags ?? []).some((t) => t.trim().toLowerCase() === targetVal)) return false;
		} else if (facetFilter.kind === "unindexed") {
			if ((indexedCountsByBook[book.id] ?? book.indexedPageCount ?? 0) >= Math.max(1, book.totalPages)) return false;
		}
		if (!q) return true;
		return book.title.toLowerCase().includes(q) || book.fileName.toLowerCase().includes(q) || (book.bookInfo?.authors?.some((author) => author.toLowerCase().includes(q)) ?? false) || (book.bookInfo?.edition?.toLowerCase().includes(q) ?? false) || (book.subjects?.some((subject) => subject.toLowerCase().includes(q)) ?? false) || (book.rotationTags?.some((tag) => tag.toLowerCase().includes(q)) ?? false);
	});
}
// src/components/LibraryView.tsx
var import_jsx_runtime = require_jsx_runtime();
var LIBRARY_PAGE_STEP = 24;
var LibraryView = ({ books, importingStatus, storageInfo, libraryStatusMessage, missingPdfBookIds, savedTextbookFolderName, indexedCountsByBook, indexingBookId, indexingProgressLabel, onEditBookInfo, onOpenTocEditor, onOpenBookAbbreviations, onRelinkPdf, onAutoRelinkMissingPdfs, onIndexBookOffline, onIndexRemainingBooks, onCancelIndexing, onImportFiles, onNativeImport, onOpenBook, onUpdateBook, onDeleteBook, onOpenBackup, onOpenSetup }) => {
	const fileInputRef = (0, import_react.useRef)(null);
	const actionSheetRef = (0, import_react.useRef)(null);
	const inspectorRef = (0, import_react.useRef)(null);
	const [dragOver, setDragOver] = (0, import_react.useState)(false);
	const [searchQuery, setSearchQuery] = (0, import_react.useState)(() => getLibraryViewSession().searchQuery);
	const deferredSearchQuery = (0, import_react.useDeferredValue)(searchQuery);
	const [facetFilter, setFacetFilter] = (0, import_react.useState)(ALL_LIBRARY_FILTER);
	const [visibleBookLimit, setVisibleBookLimit] = (0, import_react.useState)(() => getLibraryViewSession().visibleBookLimit);
	const [inspectingBookId, setInspectingBookId] = (0, import_react.useState)(null);
	const [actionSheetBookId, setActionSheetBookId] = (0, import_react.useState)(null);
	const [rangeStart, setRangeStart] = (0, import_react.useState)(1);
	const [rangeEnd, setRangeEnd] = (0, import_react.useState)(1);
	const [inspectorExpandedParentIds, setInspectorExpandedParentIds] = (0, import_react.useState)(() => /* @__PURE__ */ new Set());
	const prevFilterSigRef = (0, import_react.useRef)(`${deferredSearchQuery}:${facetFilter.kind}:${facetFilter.value}`);
	(0, import_react.useEffect)(() => {
		const nextSig = `${deferredSearchQuery}:${facetFilter.kind}:${facetFilter.value}`;
		if (prevFilterSigRef.current !== nextSig) {
			prevFilterSigRef.current = nextSig;
			setVisibleBookLimit(LIBRARY_PAGE_STEP);
		}
	}, [deferredSearchQuery, facetFilter]);
	(0, import_react.useEffect)(() => {
		updateLibraryViewSession({
			searchQuery,
			visibleBookLimit
		});
	}, [searchQuery, visibleBookLimit]);
	(0, import_react.useEffect)(() => attachWindowScrollPreservation(() => getLibraryViewSession().scrollY, (scrollY) => updateLibraryViewSession({ scrollY })), []);
	const facets = (0, import_react.useMemo)(() => collectLibraryFilterFacets(books, indexedCountsByBook), [books, indexedCountsByBook]);
	const indexableUnindexedCount = (0, import_react.useMemo)(() => {
		let count = 0;
		for (const book of books) {
			if (missingPdfBookIds.has(book.id)) continue;
			if ((indexedCountsByBook[book.id] ?? book.indexedPageCount ?? 0) < Math.max(1, book.totalPages)) count += 1;
		}
		return count;
	}, [
		books,
		indexedCountsByBook,
		missingPdfBookIds
	]);
	const filteredBooks = (0, import_react.useMemo)(() => filterLibraryBooks(books, deferredSearchQuery, facetFilter, indexedCountsByBook), [
		books,
		deferredSearchQuery,
		facetFilter,
		indexedCountsByBook
	]);
	const visibleBooks = (0, import_react.useMemo)(() => filteredBooks.slice(0, visibleBookLimit), [filteredBooks, visibleBookLimit]);
	const inspectingBook = books.find((b) => b.id === inspectingBookId) ?? null;
	const actionSheetBook = books.find((b) => b.id === actionSheetBookId) ?? null;
	useScrollLock(Boolean(inspectingBook || actionSheetBook));
	useDialogFocus(Boolean(actionSheetBook), { containerRef: actionSheetRef });
	useDialogFocus(Boolean(inspectingBook), { containerRef: inspectorRef });
	useBackHandler(() => {
		if (actionSheetBookId) {
			setActionSheetBookId(null);
			return true;
		}
		if (inspectingBookId) {
			setInspectingBookId(null);
			return true;
		}
		return false;
	}, Boolean(inspectingBookId || actionSheetBookId), { dismissOnEscape: true });
	const openInspector = (book) => {
		setInspectingBookId(book.id);
		setRangeStart(book.coreStartPage);
		setRangeEnd(book.coreEndPage);
	};
	const handleToggleTopicExcluded = (book, topicId) => {
		const toggled = book.topics.map((t) => {
			if (t.id !== topicId) return t;
			const nextExcluded = !t.excluded;
			return {
				...t,
				excluded: nextExcluded,
				quarantineReason: nextExcluded ? "user_excluded" : void 0
			};
		});
		const activeParentIds = /* @__PURE__ */ new Set();
		const byId = new Map(toggled.map((t) => [t.id, t]));
		for (const t of toggled) {
			if (t.isContainerNode || t.excluded) continue;
			let cur = t.parentId;
			while (cur) {
				activeParentIds.add(cur);
				cur = byId.get(cur)?.parentId;
			}
		}
		const updatedTopics = toggled.map((t) => {
			if (!t.isContainerNode) return t;
			return activeParentIds.has(t.id) ? {
				...t,
				excluded: false,
				quarantineReason: void 0
			} : {
				...t,
				excluded: true,
				quarantineReason: t.quarantineReason ?? "user_excluded"
			};
		});
		onUpdateBook({
			...book,
			topics: updatedTopics
		});
	};
	const handleApplyCoreRange = (e) => {
		e.preventDefault();
		if (!inspectingBook) return;
		onUpdateBook(applyCorePageRange(inspectingBook, rangeStart, rangeEnd));
	};
	const totalBytes = (0, import_react.useMemo)(() => books.reduce((sum, b) => sum + b.fileSizeBytes, 0), [books]);
	const topicStatsByBook = (0, import_react.useMemo)(() => {
		const stats = /* @__PURE__ */ new Map();
		for (const book of books) {
			let activeCount = 0;
			let quarantinedCount = 0;
			let completedCount = 0;
			for (const topic of book.topics) {
				if (topic.isContainerNode) continue;
				if (topic.excluded) quarantinedCount++;
				else {
					activeCount++;
					if (topic.status === "completed") completedCount++;
				}
			}
			const pct = activeCount > 0 ? Math.round(completedCount / activeCount * 100) : 0;
			stats.set(book.id, {
				activeCount,
				quarantinedCount,
				completedCount,
				pct
			});
		}
		return stats;
	}, [books]);
	const inspectingTopicBuckets = (0, import_react.useMemo)(() => {
		if (!inspectingBook) return {
			activeTreeTopics: [],
			activeLeafCount: 0,
			excluded: [],
			hasAnyActivity: false
		};
		const activeTreeTopics = [];
		const excluded = [];
		let activeLeafCount = 0;
		let hasAnyActivity = false;
		for (const topic of inspectingBook.topics) if (topic.excluded) {
			if (!topic.isContainerNode) excluded.push(topic);
		} else {
			activeTreeTopics.push(topic);
			if (isActiveStudyTopic(topic)) activeLeafCount += 1;
			if (!topic.isContainerNode && !hasAnyActivity && hasTopicReadingActivity(topic, inspectingBook.visitedPages)) hasAnyActivity = true;
		}
		return {
			activeTreeTopics,
			activeLeafCount,
			excluded,
			hasAnyActivity
		};
	}, [inspectingBook]);
	const inspectingTocIndex = (0, import_react.useMemo)(() => buildTocTreeIndex(inspectingTopicBuckets.activeTreeTopics), [inspectingTopicBuckets.activeTreeTopics]);
	const inspectingTreeSignature = inspectingBook ? `${inspectingBook.id}:${inspectingTopicBuckets.activeTreeTopics.length}:${inspectingTocIndex.anyHasChildren}` : "";
	const prevInspectingTreeSigRef = (0, import_react.useRef)("");
	(0, import_react.useEffect)(() => {
		if (!inspectingTreeSignature) {
			prevInspectingTreeSigRef.current = "";
			return;
		}
		if (prevInspectingTreeSigRef.current !== inspectingTreeSignature) {
			prevInspectingTreeSigRef.current = inspectingTreeSignature;
			setInspectorExpandedParentIds(computeInitialExpandedParentIds(inspectingTocIndex));
		}
	}, [inspectingTreeSignature, inspectingTocIndex]);
	const inspectingVisibleRows = (0, import_react.useMemo)(() => computeVisibleTocRows(inspectingTocIndex, inspectorExpandedParentIds, ""), [inspectingTocIndex, inspectorExpandedParentIds]);
	const toggleInspectorBranch = (parentId) => {
		setInspectorExpandedParentIds((prev) => {
			const next = new Set(prev);
			if (next.has(parentId)) next.delete(parentId);
			else next.add(parentId);
			return next;
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "vade-landscape-compact mx-auto w-full max-w-6xl px-3.5 sm:px-6 lg:px-8 pt-5 pb-[calc(6.5rem+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] md:pb-12",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--vade-border-subtle)] eink:border-b-[1.5px] eink:border-black eink-dark:border-b-[1.5px] eink-dark:border-white",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display vade-fluid-heading font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white",
						children: "Textbook Library"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-mono-num",
								children: [
									books.length,
									" ",
									books.length === 1 ? "volume" : "volumes"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "·"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-mono-num",
								children: [formatFileSize(totalBytes), " offline"]
							}),
							storageInfo.persisted && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "·"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HardDrive, {
									className: "w-3 h-3 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Protected" })]
							})] })
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2 max-w-full",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							ref: fileInputRef,
							type: "file",
							accept: "application/pdf,.pdf",
							multiple: true,
							className: "hidden",
							onChange: (e) => {
								if (e.target.files && e.target.files.length > 0) {
									onImportFiles(e.target.files);
									e.target.value = "";
								}
							}
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: onOpenBackup,
							className: "vade-btn-secondary vade-fluid-btn",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Database, {
								className: "w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Backup" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: Boolean(importingStatus),
							onClick: () => onNativeImport ? onNativeImport() : fileInputRef.current?.click(),
							className: "vade-btn-primary vade-fluid-btn",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilePlus2, {
								className: "w-4 h-4 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Import PDF" })]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				onDragOver: (e) => {
					e.preventDefault();
					setDragOver(true);
				},
				onDragLeave: () => setDragOver(false),
				onDrop: (e) => {
					e.preventDefault();
					setDragOver(false);
					if (e.dataTransfer.files?.length) onImportFiles(e.dataTransfer.files);
				},
				className: `mt-4 rounded-2xl border border-dashed px-4 py-3.5 transition-colors ${dragOver ? "border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] eink:border-2 eink:border-black eink:bg-neutral-100 eink-dark:border-2 eink-dark:border-white eink-dark:bg-neutral-900" : "border-slate-300/90 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white/60 dark:bg-[#14191F]/60 eink:bg-white eink-dark:bg-black"}`,
				children: importingStatus ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5 text-xs sm:text-sm text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white font-medium min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-4 w-4 rounded-full border-2 border-current border-t-transparent animate-spin shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "truncate",
						children: importingStatus
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs sm:text-sm text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200 min-w-0",
						children: "Drop medical PDFs here (streamed locally offline). Bookmarks and chapters are mapped automatically."
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => onNativeImport ? onNativeImport() : fileInputRef.current?.click(),
						className: "vade-btn-ghost text-xs font-semibold text-[var(--vade-accent-muted)]",
						children: "Browse files"
					})]
				})
			}),
			missingPdfBookIds.size > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				"data-testid": "batch-relink-banner",
				className: "mt-3 rounded-2xl border border-amber-400/60 dark:border-amber-500/45 eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white bg-amber-50/90 dark:bg-amber-950/30 eink:bg-white eink-dark:bg-black px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-2.5 min-w-0 flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderSearch, {
						className: "w-4 h-4 mt-0.5 text-amber-700 dark:text-amber-300 eink:text-black eink-dark:text-white shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs sm:text-sm font-semibold text-amber-950 dark:text-amber-100 eink:text-black eink-dark:text-white break-words",
							children: [
								missingPdfBookIds.size,
								" ",
								missingPdfBookIds.size === 1 ? "textbook needs" : "textbooks need",
								" a local PDF link"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-0.5 text-[11px] sm:text-xs text-amber-900/90 dark:text-amber-200/90 eink:text-neutral-800 eink-dark:text-neutral-300 leading-relaxed break-words",
							children: ["Select your PDFs folder once to automatically relink all missing books while preserving highlights and flashcards.", savedTextbookFolderName ? ` Saved folder: ${savedTextbookFolderName}.` : ""]
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: Boolean(importingStatus),
						"data-testid": "batch-relink-folder-btn",
						onClick: () => onAutoRelinkMissingPdfs("saved_or_pick"),
						className: "relative inline-flex items-center justify-center gap-1.5 min-h-[36px] px-4 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-400 eink:bg-black eink-dark:bg-white text-white dark:text-black eink:text-white eink-dark:text-black text-xs font-semibold transition-colors disabled:opacity-50 whitespace-nowrap before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderSearch, {
							className: "w-3.5 h-3.5 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: savedTextbookFolderName ? "Scan Saved Folder" : "Auto-Relink from Folder" })]
					}), savedTextbookFolderName && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: Boolean(importingStatus),
						"data-testid": "batch-relink-change-folder-btn",
						onClick: () => onAutoRelinkMissingPdfs("pick_new"),
						className: "vade-btn-secondary text-xs border-amber-500/50 dark:border-amber-400/50 text-amber-900 dark:text-amber-200",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Choose Folder" })
					})]
				})]
			}),
			indexingBookId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "status",
				"data-testid": "library-indexing-banner",
				className: "mt-3 rounded-xl border border-[var(--vade-accent-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-accent-soft)] eink:bg-white eink-dark:bg-black px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 min-w-0 flex-1 text-xs text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchCheck, {
						className: "w-4 h-4 shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "truncate font-mono-num",
						children: indexingProgressLabel || "Indexing full text…"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					"data-testid": "library-cancel-indexing-btn",
					onClick: onCancelIndexing,
					className: "vade-btn-secondary text-xs font-semibold border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, {
						className: "w-3 h-3 shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Stop" })]
				})]
			}),
			libraryStatusMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "status",
				"data-testid": "library-status-banner",
				className: "mt-3 rounded-xl border border-[var(--vade-accent-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-accent-soft)] eink:bg-white eink-dark:bg-black px-3.5 py-2 text-xs text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white flex items-center gap-2 overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanText, {
					className: "w-3.5 h-3.5 shrink-0",
					"aria-hidden": "true"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "min-w-0 break-words",
					children: libraryStatusMessage
				})]
			}),
			(books.length >= 2 || facets.subjects.length > 0 || facets.rotations.length > 0 || facets.unindexedCount > 0 || searchQuery.trim().length > 0 || facetFilter.kind !== "all") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 space-y-2.5",
				"data-testid": "library-filter-controls",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2",
					children: [books.length >= 4 || searchQuery.trim().length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 flex-1 min-w-[220px] max-w-md",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative flex-1 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
								className: "w-4 h-4 text-slate-400 dark:text-slate-500 eink:text-black eink-dark:text-white absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "search",
								value: searchQuery,
								onChange: (e) => setSearchQuery(e.target.value),
								placeholder: "Filter textbooks by title, author, subject...",
								"aria-label": "Filter textbooks",
								className: "w-full min-h-[42px] pl-10 pr-3 rounded-xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400 focus:outline-hidden"
							})]
						}), searchQuery.trim().length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setSearchQuery(""),
							className: "vade-btn-secondary text-xs shrink-0",
							children: "Clear"
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {}), onIndexRemainingBooks && indexableUnindexedCount > 0 && !indexingBookId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-testid": "library-index-all-unindexed-btn",
						onClick: onIndexRemainingBooks,
						className: "vade-btn-secondary text-xs font-semibold border-[var(--vade-accent-border)] text-[var(--vade-accent-text)] whitespace-nowrap shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchCheck, {
							className: "w-3.5 h-3.5 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							"Index All Unindexed (",
							indexableUnindexedCount,
							")"
						] })]
					})]
				}), (facets.subjects.length > 0 || facets.rotations.length > 0 || facets.unindexedCount > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: "group",
					"aria-label": "Filter textbooks by subject, rotation, or index status",
					"data-testid": "library-facet-filter-row",
					className: "flex flex-nowrap items-center gap-1.5 overflow-x-auto overscroll-x-contain vade-no-scrollbar py-0.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": "library-filter-all",
							"aria-pressed": facetFilter.kind === "all",
							onClick: () => setFacetFilter(ALL_LIBRARY_FILTER),
							className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] px-3 py-1 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${facetFilter.kind === "all" ? "bg-[var(--vade-accent)] eink:bg-black eink-dark:bg-white text-[var(--vade-on-accent)] eink:text-white eink-dark:text-black border-transparent font-semibold" : "bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white border-[var(--vade-border)] eink:border-black eink-dark:border-white hover:bg-[var(--vade-surface-hover)]"}`,
							children: [
								"All (",
								books.length,
								")"
							]
						}),
						facets.unindexedCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": "library-filter-unindexed",
							"aria-pressed": facetFilter.kind === "unindexed",
							onClick: () => setFacetFilter((prev) => prev.kind === "unindexed" ? ALL_LIBRARY_FILTER : {
								kind: "unindexed",
								value: "unindexed"
							}),
							className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] px-3 py-1 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${facetFilter.kind === "unindexed" ? "bg-[var(--vade-accent)] eink:bg-black eink-dark:bg-white text-[var(--vade-on-accent)] eink:text-white eink-dark:text-black border-transparent font-semibold" : "bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white border-[var(--vade-border)] eink:border-black eink-dark:border-white hover:bg-[var(--vade-surface-hover)]"}`,
							children: [
								"Unindexed (",
								facets.unindexedCount,
								")"
							]
						}),
						facets.subjects.map((sub) => {
							const active = facetFilter.kind === "subject" && facetFilter.value.toLowerCase() === sub.label.toLowerCase();
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": `library-filter-subject-${sub.label}`,
								"aria-pressed": active,
								onClick: () => setFacetFilter((prev) => prev.kind === "subject" && prev.value.toLowerCase() === sub.label.toLowerCase() ? ALL_LIBRARY_FILTER : {
									kind: "subject",
									value: sub.label
								}),
								className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] px-3 py-1 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${active ? "bg-[var(--vade-accent)] eink:bg-black eink-dark:bg-white text-[var(--vade-on-accent)] eink:text-white eink-dark:text-black border-transparent font-semibold" : "bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white border-[var(--vade-border)] eink:border-black eink-dark:border-white hover:bg-[var(--vade-surface-hover)]"}`,
								children: [
									sub.label,
									" (",
									sub.count,
									")"
								]
							}, `sub-${sub.label}`);
						}),
						facets.rotations.map((rot) => {
							const active = facetFilter.kind === "rotation" && facetFilter.value.toLowerCase() === rot.label.toLowerCase();
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": `library-filter-rotation-${rot.label}`,
								"aria-pressed": active,
								onClick: () => setFacetFilter((prev) => prev.kind === "rotation" && prev.value.toLowerCase() === rot.label.toLowerCase() ? ALL_LIBRARY_FILTER : {
									kind: "rotation",
									value: rot.label
								}),
								className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] px-3 py-1 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${active ? "bg-[var(--vade-accent)] eink:bg-black eink-dark:bg-white text-[var(--vade-on-accent)] eink:text-white eink-dark:text-black border-transparent font-semibold" : "bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white border-[var(--vade-border)] eink:border-black eink-dark:border-white hover:bg-[var(--vade-surface-hover)]"}`,
								children: [
									rot.label,
									" (",
									rot.count,
									")"
								]
							}, `rot-${rot.label}`);
						})
					]
				})]
			}),
			books.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-8 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
						className: "w-8 h-8 mx-auto text-slate-300 dark:text-slate-600 eink:text-black eink-dark:text-white",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-3 font-display text-lg font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white",
						children: "Your textbook library is empty"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300 max-w-md mx-auto",
						children: "Import clinical PDFs to browse chapter topics, highlight offline, and generate FSRS flashcards locally on your device."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 flex flex-wrap items-center justify-center gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: Boolean(importingStatus),
							onClick: () => onNativeImport ? onNativeImport() : fileInputRef.current?.click(),
							className: "vade-btn-primary text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilePlus2, {
								className: "w-4 h-4 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Import PDF Textbooks" })]
						}), onOpenSetup && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": "library-empty-setup-btn",
							onClick: onOpenSetup,
							className: "vade-btn-secondary text-xs font-semibold",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Folder Setup & Restore" })
						})]
					})
				]
			}) : filteredBooks.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-8 text-center space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
					children: searchQuery.trim() ? `No textbooks match "${searchQuery.trim()}"` : "No textbooks match the selected filter"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => {
						setSearchQuery("");
						setFacetFilter(ALL_LIBRARY_FILTER);
					},
					className: "vade-btn-secondary text-xs font-semibold text-[var(--vade-accent-muted)]",
					children: "Reset filters"
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-5 grid grid-cols-1 md:grid-cols-2 gap-4",
				children: visibleBooks.map((book) => {
					const { activeCount, quarantinedCount, completedCount, pct } = topicStatsByBook.get(book.id) ?? {
						activeCount: 0,
						quarantinedCount: 0,
						completedCount: 0,
						pct: 0
					};
					const isMissingPdf = missingPdfBookIds.has(book.id);
					const indexedPages = Math.min(book.totalPages, indexedCountsByBook[book.id] ?? 0);
					const indexedPct = book.totalPages > 0 ? Math.round(indexedPages / book.totalPages * 100) : 0;
					const isIndexingThis = indexingBookId === book.id;
					const byline = formatTextbookByline(book);
					const detectionLabel = book.detectionMethod === "outline" ? "Publisher TOC" : book.detectionMethod === "deep_scan" ? "Deep scan" : book.detectionMethod === "typography" ? "Typography" : "Range-based";
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						"data-testid": `library-book-card-${book.id}`,
						className: "min-w-0 overflow-hidden rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-5 flex flex-col justify-between [content-visibility:auto] [contain-intrinsic-size:auto_240px]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start justify-between gap-2 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0 flex-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
												dir: "auto",
												className: "font-display vade-fluid-card-title font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white break-words text-start",
												children: book.title
											}),
											byline && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												"data-testid": `book-byline-${book.id}`,
												className: "mt-0.5 text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200 truncate",
												children: byline
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "mt-1 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300 truncate",
												children: [
													book.fileName,
													" ·",
													" ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-mono-num",
														children: formatFileSize(book.fileSizeBytes)
													}),
													" ·",
													" ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-mono-num",
														children: book.totalPages
													}),
													" pp."
												]
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"data-testid": `book-actions-btn-${book.id}`,
										onClick: () => setActionSheetBookId(book.id),
										"aria-label": `Manage ${book.title}`,
										title: "Manage textbook, indexing & metadata",
										className: `vade-icon-btn -mr-1.5 -mt-1 ${isMissingPdf ? "text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/35" : ""}`,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ellipsis, {
											className: "w-5 h-5",
											"aria-hidden": "true"
										})
									})]
								}),
								isMissingPdf && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									"data-testid": `missing-pdf-notice-${book.id}`,
									className: "mt-3 pt-3 border-t border-amber-400/50 dark:border-amber-500/40 eink:border-black eink-dark:border-white flex flex-wrap items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start gap-2 min-w-0 flex-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
											className: "w-4 h-4 mt-0.5 text-amber-700 dark:text-amber-400 eink:text-black eink-dark:text-white shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-amber-900 dark:text-amber-200 eink:text-black eink-dark:text-white leading-snug",
											children: "Local PDF missing or moved. Highlights, bookmarks & progress are preserved."
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										"data-testid": `relink-pdf-btn-${book.id}`,
										onClick: () => onRelinkPdf(book.id),
										className: "relative inline-flex items-center gap-1.5 min-h-[36px] px-4 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 eink:bg-black eink-dark:bg-white text-white eink-dark:text-black text-xs font-semibold shrink-0 whitespace-nowrap before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link2, {
											className: "w-3.5 h-3.5",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Relink PDF" })]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center justify-between gap-1 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "min-w-0 truncate",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-mono-num font-medium text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white",
													children: [
														completedCount,
														"/",
														activeCount
													]
												}),
												" ",
												"topics ·",
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-mono-num",
													children: quarantinedCount
												}),
												" hidden"
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-mono-num font-medium text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white shrink-0",
											children: [pct, "%"]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-1.5 h-1.5 w-full rounded-full bg-[var(--vade-surface-elevated)] eink:bg-white eink:border eink:border-black eink-dark:bg-black eink-dark:border eink-dark:border-white overflow-hidden",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-full rounded-full bg-[var(--vade-accent)] eink:bg-black eink-dark:bg-white transition-all",
											style: { width: `${pct}%` }
										})
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
												className: "w-3.5 h-3.5 shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: detectionLabel })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											"aria-hidden": "true",
											children: "·"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-mono-num",
											children: [
												"pp. ",
												book.coreStartPage,
												"–",
												book.coreEndPage
											]
										}),
										book.subjects && book.subjects.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											"aria-hidden": "true",
											children: "·"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate max-w-[14rem]",
											children: book.subjects.slice(0, 2).join(", ")
										})] }),
										(() => {
											const activeAbbrCount = (book.abbreviations ?? []).filter((a) => a.enabled).length;
											if (activeAbbrCount === 0) return null;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												"aria-hidden": "true",
												children: "·"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-mono-num",
												children: [activeAbbrCount, " TTS abbr."]
											})] });
										})(),
										book.unsavedAnnotationCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											"aria-hidden": "true",
											children: "·"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-amber-700 dark:text-amber-400 eink:text-black eink-dark:text-white font-medium",
											children: [book.unsavedAnnotationCount, " unsaved"]
										})] }),
										(indexedPages > 0 || isIndexingThis) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											"aria-hidden": "true",
											children: "·"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-mono-num text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white",
											children: isIndexingThis ? "Indexing…" : `${indexedPct}% searchable`
										})] })
									]
								})
							]
						}), !isMissingPdf && book.lastViewedPage ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 pt-3.5 border-t border-[var(--vade-border-subtle)] eink:border-neutral-300 eink-dark:border-neutral-700 space-y-2 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": `continue-reading-btn-${book.id}`,
								onClick: () => {
									const targetPage = book.lastViewedPage ?? book.coreStartPage;
									const matchedTopic = book.topics.find((t) => !t.excluded && !t.isContainerNode && targetPage >= t.startPage && targetPage <= t.endPage);
									onOpenBook(book.id, targetPage, matchedTopic?.id);
								},
								className: "vade-btn-primary w-full min-w-0 vade-fluid-btn",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "truncate tabular-nums",
									children: ["Continue · p.", book.lastViewedPage]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-2 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": `open-pdf-btn-${book.id}`,
									"aria-label": `Open ${book.title} from page 1`,
									title: "Open PDF from page 1",
									onClick: () => {
										const page1Topic = book.topics.find((t) => !t.excluded && !t.isContainerNode && 1 >= t.startPage && 1 <= t.endPage);
										onOpenBook(book.id, 1, page1Topic?.id);
									},
									className: "vade-btn-secondary w-full min-w-0 vade-fluid-btn",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, {
										className: "w-4 h-4 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate",
										children: "Open PDF"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => openInspector(book),
									className: "vade-btn-secondary w-full min-w-0 vade-fluid-btn",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, {
										className: "w-4 h-4 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate",
										children: "Outline"
									})]
								})]
							})]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 pt-3.5 border-t border-[var(--vade-border-subtle)] eink:border-neutral-300 eink-dark:border-neutral-700 grid grid-cols-[minmax(0,1.55fr)_minmax(0,0.95fr)] gap-2 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"data-testid": isMissingPdf ? void 0 : `open-pdf-btn-${book.id}`,
								onClick: () => {
									if (isMissingPdf) {
										onRelinkPdf(book.id);
										return;
									}
									const targetPage = book.coreStartPage;
									const matchedTopic = book.topics.find((t) => !t.excluded && !t.isContainerNode && targetPage >= t.startPage && targetPage <= t.endPage);
									onOpenBook(book.id, targetPage, matchedTopic?.id);
								},
								className: "vade-btn-primary w-full min-w-0 vade-fluid-btn",
								children: isMissingPdf ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link2, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate",
									children: "Relink PDF"
								})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate tabular-nums",
									children: "Open PDF"
								})] })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => openInspector(book),
								className: "vade-btn-secondary w-full min-w-0 vade-fluid-btn",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate",
									children: "Outline"
								})]
							})]
						})]
					}, book.id);
				})
			}), filteredBooks.length > visibleBookLimit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-5 flex justify-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setVisibleBookLimit((lim) => lim + LIBRARY_PAGE_STEP),
					className: "vade-btn-secondary text-xs sm:text-sm font-mono-num",
					children: [
						"Show more textbooks (",
						filteredBooks.length - visibleBookLimit,
						" remaining)"
					]
				})
			})] }),
			actionSheetBook && (() => {
				const isMissingPdf = missingPdfBookIds.has(actionSheetBook.id);
				const indexedPages = Math.min(actionSheetBook.totalPages, indexedCountsByBook[actionSheetBook.id] ?? 0);
				const indexedPct = actionSheetBook.totalPages > 0 ? Math.round(indexedPages / actionSheetBook.totalPages * 100) : 0;
				const isIndexingThis = indexingBookId === actionSheetBook.id;
				const closeSheet = () => setActionSheetBookId(null);
				const sheetContent = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "book-actions-sheet-title",
					"data-testid": "book-actions-sheet",
					onClick: closeSheet,
					className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs overscroll-none p-0 sm:p-4 vade-backdrop-in",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						ref: actionSheetRef,
						onClick: (e) => e.stopPropagation(),
						className: "w-full sm:max-w-md max-h-[88dvh] vade-vv-sheet-max-h sm:max-h-[88dvh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe vade-sheet-up sm:vade-modal-in",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "sm:hidden flex justify-center pt-2.5 pb-1 shrink-0",
								"aria-hidden": "true",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600 eink:bg-black eink-dark:bg-white" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "px-5 py-3.5 border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-between gap-3 shrink-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										id: "book-actions-sheet-title",
										dir: "auto",
										className: "font-display text-base font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate text-start",
										children: actionSheetBook.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 font-mono-num truncate",
										children: [
											actionSheetBook.totalPages,
											" pp. · ",
											formatFileSize(actionSheetBook.fileSizeBytes),
											indexedPages > 0 ? ` · ${indexedPct}% searchable` : ""
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: closeSheet,
									"aria-label": "Close book actions",
									className: "vade-icon-btn",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								"data-vade-scroll-container": "true",
								className: "min-h-0 flex-1 p-3 overflow-y-auto overscroll-contain space-y-1",
								children: [
									!isMissingPdf && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										"data-testid": `sheet-open-pdf-start-${actionSheetBook.id}`,
										onClick: () => {
											const targetBook = actionSheetBook;
											closeSheet();
											const page1Topic = targetBook.topics.find((t) => !t.excluded && !t.isContainerNode && 1 >= t.startPage && 1 <= t.endPage);
											onOpenBook(targetBook.id, 1, page1Topic?.id);
										},
										className: "w-full min-h-[48px] px-4 py-2.5 rounded-xl flex items-center gap-3 text-left text-sm font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, {
											className: "w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate",
											children: "Open PDF (from Page 1)"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										"data-testid": `sheet-edit-book-info-${actionSheetBook.id}`,
										onClick: () => {
											const id = actionSheetBook.id;
											closeSheet();
											onEditBookInfo(id);
										},
										className: "w-full min-h-[48px] px-4 py-2.5 rounded-xl flex items-center gap-3 text-left text-sm font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {
											className: "w-4 h-4 text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate",
											children: "Edit Book Info & Export Fixed PDF"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										"data-testid": `sheet-edit-toc-${actionSheetBook.id}`,
										onClick: () => {
											const id = actionSheetBook.id;
											closeSheet();
											onOpenTocEditor(id);
										},
										className: "w-full min-h-[48px] px-4 py-2.5 rounded-xl flex items-center gap-3 text-left text-sm font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListTree, {
											className: "w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate",
											children: "Detect / Edit Table of Contents"
										})]
									}),
									onOpenBookAbbreviations && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										"data-testid": `sheet-book-abbreviations-${actionSheetBook.id}`,
										onClick: () => {
											const id = actionSheetBook.id;
											closeSheet();
											onOpenBookAbbreviations(id);
										},
										className: "w-full min-h-[48px] px-4 py-2.5 rounded-xl flex items-center justify-between gap-3 text-left text-sm font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-3 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AudioLines, {
												className: "w-4 h-4 text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "truncate",
												children: "Book TTS Abbreviations"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-mono-num text-xs text-slate-400 dark:text-slate-500 eink:text-neutral-700 eink-dark:text-neutral-300 shrink-0",
											children: (actionSheetBook.abbreviations ?? []).filter((a) => a.enabled).length
										})]
									}),
									!isMissingPdf && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: Boolean(indexingBookId) && !isIndexingThis,
										"data-testid": `sheet-index-offline-${actionSheetBook.id}`,
										onClick: () => {
											const id = actionSheetBook.id;
											closeSheet();
											if (isIndexingThis) onCancelIndexing();
											else onIndexBookOffline(id, { forceReindex: indexedPct >= 100 });
										},
										className: "w-full min-h-[48px] px-4 py-2.5 rounded-xl flex items-center justify-between gap-3 text-left text-sm font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] disabled:opacity-50",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-3 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchCheck, {
												className: "w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "truncate",
												children: isIndexingThis ? "Stop Indexing" : indexedPct >= 100 ? "Rebuild Search Index" : indexedPages > 0 ? "Resume Search Indexing" : "Index Full Text Offline"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-mono-num text-xs text-slate-400 dark:text-slate-500 eink:text-neutral-700 eink-dark:text-neutral-300 shrink-0",
											children: [indexedPct, "%"]
										})]
									}), indexedPages > 0 && !isIndexingThis && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: Boolean(indexingBookId),
										"data-testid": `sheet-reocr-book-${actionSheetBook.id}`,
										onClick: () => {
											const id = actionSheetBook.id;
											closeSheet();
											onIndexBookOffline(id, { ocrScannedOnly: true });
										},
										className: "w-full min-h-[48px] px-4 py-2.5 rounded-xl flex items-center gap-3 text-left text-sm font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] disabled:opacity-50",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanText, {
											className: "w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate",
											children: "Re-OCR Scanned Pages"
										})]
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										"data-testid": `sheet-relink-pdf-${actionSheetBook.id}`,
										onClick: () => {
											const id = actionSheetBook.id;
											closeSheet();
											onRelinkPdf(id);
										},
										className: "w-full min-h-[48px] px-4 py-2.5 rounded-xl flex items-center gap-3 text-left text-sm font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link2, {
											className: "w-4 h-4 text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate",
											children: "Relink Local PDF File"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "my-1.5 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										"data-testid": `sheet-delete-book-${actionSheetBook.id}`,
										onClick: () => {
											const id = actionSheetBook.id;
											closeSheet();
											onDeleteBook(id);
										},
										className: "w-full min-h-[48px] px-4 py-2.5 rounded-xl flex items-center gap-3 text-left text-sm font-medium text-rose-700 dark:text-rose-400 eink:text-black eink-dark:text-white hover:bg-rose-50 dark:hover:bg-rose-950/35",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
											className: "w-4 h-4 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate",
											children: "Remove Textbook from Library"
										})]
									})
								]
							})
						]
					})
				});
				return typeof document !== "undefined" ? (0, import_react_dom.createPortal)(sheetContent, document.body) : sheetContent;
			})(),
			inspectingBook && (() => {
				const inspectorContent = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "inspector-title",
					onClick: () => setInspectingBookId(null),
					className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs overscroll-none p-0 sm:p-4 vade-backdrop-in",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						ref: inspectorRef,
						onClick: (e) => e.stopPropagation(),
						className: "w-full sm:max-w-2xl max-h-[88dvh] vade-vv-sheet-max-h sm:max-h-[88dvh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe vade-sheet-up sm:vade-modal-in",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "sm:hidden flex justify-center pt-2.5 pb-0.5 shrink-0",
								"aria-hidden": "true",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600 eink:bg-black eink-dark:bg-white" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "px-4 sm:px-6 py-4 border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-between gap-3 shrink-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										id: "inspector-title",
										className: "font-display text-base sm:text-lg font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate",
										children: inspectingBook.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
										children: "Topics, offline structure scan & core page range"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-label": "Close topic inspector",
									onClick: () => setInspectingBookId(null),
									className: "vade-icon-btn",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								"data-vade-scroll-container": "true",
								className: "min-h-0 flex-1 p-4 sm:p-6 overflow-y-auto overscroll-contain space-y-5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl bg-[var(--vade-accent-soft)] eink:bg-white eink-dark:bg-black border border-[var(--vade-accent-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0 flex-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white",
												children: "Table of Contents"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-0.5 text-[11px] text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-300 leading-relaxed",
												children: "Detects embedded PDF bookmarks, printed Contents, or chapter headings, and lets you customize the outline."
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											"data-testid": "inspector-edit-toc-btn",
											onClick: () => {
												const id = inspectingBook.id;
												setInspectingBookId(null);
												onOpenTocEditor(id);
											},
											className: "vade-btn-primary w-full sm:w-auto text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListTree, {
												className: "w-4 h-4 shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Detect / Edit TOC" })]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
										onSubmit: handleApplyCoreRange,
										className: "rounded-xl bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border-subtle)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-4",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
											children: [
												"Core Reading Range (1–",
												inspectingBook.totalPages,
												")"
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-3 flex flex-wrap items-end gap-2.5",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
													htmlFor: "core-start-page",
													className: "block text-[11px] font-medium text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
													children: "First Page"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													id: "core-start-page",
													type: "number",
													min: 1,
													max: inspectingBook.totalPages,
													value: rangeStart,
													onChange: (e) => setRangeStart(Number(e.target.value)),
													className: "mt-1 w-24 min-h-[40px] px-2.5 rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black font-mono-num text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
												})] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
													htmlFor: "core-end-page",
													className: "block text-[11px] font-medium text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
													children: "Last Page"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													id: "core-end-page",
													type: "number",
													min: rangeStart,
													max: inspectingBook.totalPages,
													value: rangeEnd,
													onChange: (e) => setRangeEnd(Number(e.target.value)),
													className: "mt-1 w-24 min-h-[40px] px-2.5 rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black font-mono-num text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
												})] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "submit",
													className: "vade-btn-primary text-xs",
													children: "Apply"
												})
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
											className: "text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
											children: [
												"Active Topics (",
												inspectingTopicBuckets.activeLeafCount,
												")"
											]
										}), inspectingTopicBuckets.hasAnyActivity && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											"data-testid": "inspector-mark-all-unread-btn",
											onClick: () => onUpdateBook(markAllTopicsUnreadInBook(inspectingBook)),
											className: "vade-btn-secondary text-[11px] px-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, {
												className: "w-3 h-3 shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Mark all unread" })]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-2 divide-y divide-[var(--vade-border-subtle)] eink:divide-black eink-dark:divide-white border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white rounded-2xl overflow-hidden",
										children: inspectingVisibleRows.map((row) => {
											const topic = row.topic;
											const leafTarget = row.singleLeaf ?? (!topic.isContainerNode ? topic : null);
											const isContainer = Boolean(topic.isContainerNode && !row.singleLeaf);
											const hasActivity = leafTarget ? hasTopicReadingActivity(leafTarget, inspectingBook.visitedPages) : row.completedLeafCount > 0;
											const isDone = leafTarget ? leafTarget.status === "completed" : row.leafCount > 0 && row.completedLeafCount === row.leafCount;
											const indentPx = inspectingTocIndex.anyHasChildren ? Math.min(row.depth, 4) * 12 : 0;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												"data-testid": `inspector-topic-row-${topic.id}`,
												"data-depth": row.depth,
												style: { paddingLeft: `${10 + indentPx}px` },
												className: "pr-3 py-2 flex items-center justify-between gap-1.5 min-w-0",
												children: [
													inspectingTocIndex.anyHasChildren && (row.hasChildren ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														"data-testid": `inspector-branch-toggle-${topic.id}`,
														"aria-label": row.isExpanded ? `Collapse ${topic.title}` : `Expand ${topic.title}`,
														"aria-expanded": row.isExpanded,
														onClick: () => toggleInspectorBranch(topic.id),
														className: "vade-icon-btn min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 sm:w-8 sm:h-8",
														children: row.isExpanded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
															className: "w-4 h-4",
															"aria-hidden": "true"
														}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
															className: "w-4 h-4",
															"aria-hidden": "true"
														})
													}) : row.depth > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														"aria-hidden": "true",
														className: "w-3 self-stretch border-l border-[var(--vade-border)] eink:border-black/35 eink-dark:border-white/35 ml-1 shrink-0"
													}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														"aria-hidden": "true",
														className: "w-1.5 shrink-0"
													})),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => {
															const target = row.singleLeaf ?? topic;
															setInspectingBookId(null);
															onOpenBook(inspectingBook.id, target.startPage, target.id);
														},
														className: "min-w-0 flex-1 text-left group py-1",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															dir: "auto",
															className: `text-xs sm:text-sm truncate group-hover:text-[var(--vade-accent-muted)] text-start ${isContainer ? "font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white" : "font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white"}`,
															children: topic.title
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
															className: "text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 font-mono-num truncate",
															children: [
																"pp. ",
																topic.startPage,
																"–",
																topic.endPage,
																" (",
																topic.pageCount,
																"p)",
																isContainer ? ` · ${row.leafCount} ${row.leafCount === 1 ? "topic" : "topics"}${row.completedLeafCount > 0 ? ` · ${row.completedLeafCount} done` : ""}` : "",
																topic.subject ? ` · ${topic.subject}` : "",
																!isContainer && topic.subSections && topic.subSections.length > 0 ? ` · ${topic.subSections.length} subtopics` : "",
																!isContainer && isDone ? ` · Done${leafTarget?.confidence ? ` (${leafTarget.confidence})` : ""}` : !isContainer && hasActivity ? " · In progress" : ""
															]
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center gap-1 shrink-0",
														children: [hasActivity && leafTarget && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
															type: "button",
															"data-testid": `inspector-unread-${leafTarget.id}`,
															onClick: () => onUpdateBook(markTopicUnreadInBook(inspectingBook, leafTarget.id)),
															className: "vade-btn-secondary text-[11px] px-3",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, {
																className: "w-3 h-3 shrink-0",
																"aria-hidden": "true"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Unread" })]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															onClick: () => handleToggleTopicExcluded(inspectingBook, topic.id),
															className: "vade-btn-ghost text-[11px] px-3 hover:text-rose-600 dark:hover:text-rose-400",
															children: "Hide"
														})]
													})
												]
											}, topic.id);
										})
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
										className: "text-xs font-semibold text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white",
										children: [
											"Hidden (",
											inspectingTopicBuckets.excluded.length,
											")"
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-2 divide-y divide-[var(--vade-border-subtle)] eink:divide-black eink-dark:divide-white border border-slate-200/70 dark:border-[#1E252D] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white rounded-xl overflow-hidden",
										children: inspectingTopicBuckets.excluded.map((topic) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "px-3.5 py-2.5 flex items-center justify-between gap-2 bg-slate-50/50 dark:bg-[#0E1217]/50 eink:bg-white eink-dark:bg-black",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													dir: "auto",
													className: "text-xs sm:text-sm text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 line-through truncate text-start",
													children: topic.title
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-[11px] text-slate-400 dark:text-slate-500 eink:text-neutral-600 eink-dark:text-neutral-400 truncate",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "font-mono-num",
															children: [
																"pp. ",
																topic.startPage,
																"–",
																topic.endPage
															]
														}),
														" ",
														"· ",
														formatQuarantineReason(topic.quarantineReason)
													]
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => handleToggleTopicExcluded(inspectingBook, topic.id),
												className: "vade-btn-ghost text-xs text-[var(--vade-accent-muted)]",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
													className: "w-3.5 h-3.5",
													"aria-hidden": "true"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Include" })]
											})]
										}, topic.id))
									})] })
								]
							})
						]
					})
				});
				return typeof document !== "undefined" ? (0, import_react_dom.createPortal)(inspectorContent, document.body) : inspectorContent;
			})()
		]
	});
};
export { LibraryView };
