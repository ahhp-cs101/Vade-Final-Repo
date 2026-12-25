const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/pdfReaderEngine-D15fWa9z.js","assets/pdfReaderEngine-B62OsR3d.js","assets/pdfjs-vendor-CyAl2OoX.js","assets/rolldown-runtime-CdJHXlWv.js","assets/topicEngine-DOO-oYna.js","assets/reflowWorkerClient-ZePPRkBs.js","assets/bidiText-CWnxhQDj.js","assets/searchIndexEngine-Cub6ymz7.js","assets/vadeStorage-BiyJNgSw.js","assets/studyNotesVault-hZbDwfho.js","assets/clinicalNotebook-ZF-Smmrl.js","assets/markdownEngine-V6dI1S59.js","assets/noteMedia-B0nIVLRh.js","assets/nativeSafBridge-Cyzr51NX.js","assets/dist-BsfMueFZ.js","assets/bionicReading-x2NHrMGH.js","assets/preload-helper-DCCMlpyX.js","assets/bookMetadata-CndXFhVS.js","assets/pdfCoordinateTransform-Bvs0MCFC.js","assets/pdfZoom-DqzX4K-s.js"])))=>i.map(i=>d[i]);
import { r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { i as require_react, t as require_jsx_runtime } from "./react-vendor-EPqYEHRJ.js";
import { Ct as Highlighter, On as ArrowRight, Z as NotebookPen, bn as BookOpen, k as Search, r as X, yt as Layers, zt as FileText } from "./ui-vendor-CY2dek4P.js";
import { s as searchWorkspace, t as intelligenceEngine } from "./intelligenceClient-DlFg3c7Z.js";
import { B as getStudyVaultSlotMap, R as getPdfBlob, ft as STUDY_VAULT_BOOK_ID, ht as extractTagFilterFromQuery, pt as STUDY_VAULT_BOOK_TITLE } from "./vadeStorage-BiyJNgSw.js";
import { h as mergeTagsWithInlineContent } from "./studyNotesVault-hZbDwfho.js";
import { s as isNativeAndroid } from "./nativeSafBridge-Cyzr51NX.js";
import { t as useBackHandler } from "./backNavigation-Dy65qZnq.js";
import { t as useDialogFocus } from "./focusManagement-CwK6rY44.js";
import { n as useScrollLock } from "./scrollLock-DQ9Cnjho.js";
import { n as useKeyboardViewport } from "./keyboardViewport-CfAlrmqE.js";
import { t as __vitePreload } from "./preload-helper-DCCMlpyX.js";
// src/components/GlobalSearchModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var FILTER_TABS = [
	{
		id: "all",
		label: "All"
	},
	{
		id: "textbooks",
		label: "Textbooks"
	},
	{
		id: "notes",
		label: "Study Notes"
	},
	{
		id: "annotations",
		label: "Highlights"
	},
	{
		id: "cards",
		label: "Cards"
	}
];
var GlobalSearchModal = ({ open, books, annotations, cards, studyNotes = [], studyNotebooks = [], indexedCountsByBook, indexingActive = false, indexingProgressLabel, onRequestIndexRemaining, getBookPdfSource, onClose, onOpenLocation, onOpenReview, onOpenStudyNote }) => {
	const [query, setQuery] = (0, import_react.useState)("");
	const deferredQuery = (0, import_react.useDeferredValue)(query);
	const [filter, setFilter] = (0, import_react.useState)("all");
	const [includeReferences, setIncludeReferences] = (0, import_react.useState)(false);
	const [bm25Response, setBm25Response] = (0, import_react.useState)(null);
	const [studyVaultSlotMap, setStudyVaultSlotMap] = (0, import_react.useState)(null);
	const [suggestions, setSuggestions] = (0, import_react.useState)([]);
	const [fallbackPageHits, setFallbackPageHits] = (0, import_react.useState)([]);
	const [scanningPages, setScanningPages] = (0, import_react.useState)(false);
	const [scanProgressLabel, setScanProgressLabel] = (0, import_react.useState)(null);
	const [activeResultIdx, setActiveResultIdx] = (0, import_react.useState)(0);
	const inputRef = (0, import_react.useRef)(null);
	const dialogRef = (0, import_react.useRef)(null);
	const resultButtonRefs = (0, import_react.useRef)([]);
	useScrollLock(open);
	useDialogFocus(open, {
		initialFocusRef: inputRef,
		containerRef: dialogRef
	});
	const { isKeyboardOpen, bottomInset } = useKeyboardViewport();
	useBackHandler(() => {
		if (open) {
			onClose();
			return true;
		}
		return false;
	}, open, { dismissOnEscape: true });
	const booksRef = (0, import_react.useRef)(books);
	booksRef.current = books;
	const booksIdentityKey = (0, import_react.useMemo)(() => books.map((b) => `${b.id}\0${b.title}`).join("\n"), [books]);
	const compactBooks = (0, import_react.useMemo)(() => [...booksRef.current.map((b) => ({
		id: b.id,
		title: b.title
	})), {
		id: STUDY_VAULT_BOOK_ID,
		title: STUDY_VAULT_BOOK_TITLE
	}], [booksIdentityKey]);
	(0, import_react.useEffect)(() => {
		if (!open) return;
		let cancelled = false;
		getStudyVaultSlotMap().then((map) => {
			if (!cancelled) setStudyVaultSlotMap(map);
		}).catch(() => {
			if (!cancelled) setStudyVaultSlotMap(null);
		});
		return () => {
			cancelled = true;
		};
	}, [open, studyNotes.length]);
	const effectiveIndexedCounts = (0, import_react.useMemo)(() => {
		const counts = {};
		for (const b of books) counts[b.id] = indexedCountsByBook?.[b.id] ?? b.indexedPageCount ?? 0;
		return counts;
	}, [books, indexedCountsByBook]);
	const unindexedBooksCount = (0, import_react.useMemo)(() => books.filter((b) => (effectiveIndexedCounts[b.id] ?? 0) < Math.max(1, b.totalPages)).length, [books, effectiveIndexedCounts]);
	const effectiveIndexedCountsRef = (0, import_react.useRef)(effectiveIndexedCounts);
	effectiveIndexedCountsRef.current = effectiveIndexedCounts;
	const getBookPdfSourceRef = (0, import_react.useRef)(getBookPdfSource);
	getBookPdfSourceRef.current = getBookPdfSource;
	(0, import_react.useEffect)(() => {
		if (!open) return;
		const { textQuery } = extractTagFilterFromQuery(query);
		if (textQuery.length < 2) {
			setSuggestions([]);
			return;
		}
		let cancelled = false;
		intelligenceEngine.autocomplete(textQuery, 6).then((list) => {
			if (!cancelled) setSuggestions(list);
		}).catch(() => {
			if (!cancelled) setSuggestions([]);
		});
		return () => {
			cancelled = true;
		};
	}, [open, query]);
	(0, import_react.useEffect)(() => {
		if (!open) return;
		const trimmed = query.trim();
		const { textQuery } = extractTagFilterFromQuery(trimmed);
		const supportsBm25 = filter === "all" || filter === "textbooks" || filter === "notes";
		if (textQuery.length < 2 || !supportsBm25) {
			setBm25Response(null);
			setFallbackPageHits([]);
			setScanningPages(false);
			setScanProgressLabel(null);
			return;
		}
		const controller = new AbortController();
		let active = true;
		const timer = window.setTimeout(async () => {
			setFallbackPageHits([]);
			setScanProgressLabel(null);
			let matchedBookIds = /* @__PURE__ */ new Set();
			try {
				const res = await intelligenceEngine.searchBM25({
					query: textQuery,
					books: compactBooks,
					...filter === "notes" ? { scopeBookIds: [STUDY_VAULT_BOOK_ID] } : {},
					...filter === "textbooks" ? { excludeBookId: STUDY_VAULT_BOOK_ID } : {},
					includeReferences: filter === "notes" ? true : includeReferences,
					limit: 42
				});
				if (!active || controller.signal.aborted) return;
				setBm25Response(res);
				matchedBookIds = new Set(res.hits.map((h) => h.bookId));
			} catch {
				if (!active || controller.signal.aborted) return;
				setBm25Response(null);
			}
			if (filter !== "all" && filter !== "textbooks") {
				setScanningPages(false);
				return;
			}
			const countsSnapshot = effectiveIndexedCountsRef.current;
			const unindexedBooks = booksRef.current.filter((b) => (countsSnapshot[b.id] ?? 0) === 0 && !matchedBookIds.has(b.id));
			if (unindexedBooks.length === 0) {
				setScanningPages(false);
				return;
			}
			const resolveSource = getBookPdfSourceRef.current ?? (async (book) => {
				if (isNativeAndroid() && book.nativeSafUri) return {
					safUri: book.nativeSafUri,
					fileSizeBytes: book.fileSizeBytes
				};
				return await getPdfBlob(book.id) ?? null;
			});
			const { searchPdfBookTextPages } = await __vitePreload(async () => {
				const { searchPdfBookTextPages } = await import("./pdfReaderEngine-D15fWa9z.js");
				return { searchPdfBookTextPages };
			}, __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19]));
			if (controller.signal.aborted || !active) return;
			setScanningPages(true);
			const collected = [];
			try {
				for (const book of unindexedBooks) {
					if (controller.signal.aborted || !active) break;
					const source = await resolveSource(book);
					if (controller.signal.aborted || !active) break;
					await searchPdfBookTextPages(book.id, book.title, source, textQuery, {
						startPage: 1,
						endPage: Math.min(book.totalPages, 240),
						maxHits: 12,
						signal: controller.signal,
						onHit: (hit) => {
							if (!active || controller.signal.aborted) return;
							collected.push(hit);
							setFallbackPageHits([...collected]);
						},
						onProgress: (scanned, total) => {
							if (!active || controller.signal.aborted) return;
							setScanProgressLabel(`p. ${scanned}/${total}`);
						}
					});
				}
			} finally {
				if (active && !controller.signal.aborted) {
					setScanningPages(false);
					setScanProgressLabel(null);
				}
			}
		}, 90);
		return () => {
			active = false;
			window.clearTimeout(timer);
			controller.abort();
		};
	}, [
		open,
		query,
		filter,
		includeReferences,
		compactBooks
	]);
	const results = (0, import_react.useMemo)(() => {
		const baseResults = searchWorkspace({
			query: deferredQuery,
			books,
			annotations,
			cards,
			studyNotes,
			studyNotebooks,
			pageTextHits: fallbackPageHits,
			filter,
			limit: 40
		});
		if (!bm25Response || bm25Response.hits.length === 0 || filter !== "all" && filter !== "textbooks" && filter !== "notes") return baseResults;
		const { tags: requiredTags } = extractTagFilterFromQuery(deferredQuery);
		const notesById = new Map(studyNotes.map((n) => [n.id, n]));
		const notebookById = new Map(studyNotebooks.map((nb) => [nb.id, nb.name]));
		const seenIds = new Set(baseResults.map((r) => r.id));
		const seenNoteIds = new Set(baseResults.filter((r) => r.kind === "study_note" && r.noteId).map((r) => r.noteId));
		const merged = [...baseResults];
		for (const hit of bm25Response.hits) {
			if (hit.bookId === "__study_vault__") {
				if (filter !== "all" && filter !== "notes") continue;
				const noteId = studyVaultSlotMap?.noteIdBySlotPage[hit.pageNumber];
				const note = noteId ? notesById.get(noteId) : void 0;
				if (!note) continue;
				if (seenNoteIds.has(note.id) || seenIds.has(`study_note_${note.id}`)) continue;
				if (requiredTags.length > 0) {
					const noteTags = mergeTagsWithInlineContent(note.tags, note.content).map((t) => t.toLowerCase());
					if (!requiredTags.every((reqTag) => noteTags.some((nt) => nt === reqTag || nt.startsWith(`${reqTag}/`)))) continue;
				}
				const resId = `study_note_${note.id}`;
				seenIds.add(resId);
				seenNoteIds.add(note.id);
				const nbName = note.notebookId ? notebookById.get(note.notebookId) : void 0;
				merged.push({
					id: resId,
					kind: "study_note",
					bookId: STUDY_VAULT_BOOK_ID,
					bookTitle: nbName ? `Note · ${nbName}` : "Personal Study Note",
					pageNumber: 1,
					noteId: note.id,
					title: note.title || "Untitled Note",
					snippet: hit.snippet || note.content.replace(/\s+/g, " ").trim().slice(0, 180),
					score: Math.min(97, 68 + hit.score * 4)
				});
				continue;
			}
			if (filter !== "all" && filter !== "textbooks") continue;
			const id = `page_${hit.bookId}_${hit.pageNumber}`;
			if (seenIds.has(id)) continue;
			seenIds.add(id);
			merged.push({
				id,
				kind: "page_text",
				bookId: hit.bookId,
				bookTitle: hit.bookTitle,
				pageNumber: hit.pageNumber,
				title: `${hit.bookTitle} · p. ${hit.pageNumber}`,
				snippet: hit.snippet,
				score: Math.min(96, 62 + hit.score * 4)
			});
		}
		merged.sort((a, b) => b.score - a.score);
		return merged.slice(0, 60);
	}, [
		deferredQuery,
		books,
		annotations,
		cards,
		studyNotes,
		studyNotebooks,
		fallbackPageHits,
		filter,
		bm25Response,
		studyVaultSlotMap
	]);
	(0, import_react.useEffect)(() => {
		setActiveResultIdx(0);
	}, [
		deferredQuery,
		filter,
		open
	]);
	(0, import_react.useEffect)(() => {
		if (results.length === 0) {
			setActiveResultIdx(0);
			return;
		}
		if (activeResultIdx >= results.length) setActiveResultIdx(results.length - 1);
	}, [results.length, activeResultIdx]);
	(0, import_react.useEffect)(() => {
		if (!open || results.length === 0) return;
		resultButtonRefs.current[activeResultIdx]?.scrollIntoView({ block: "nearest" });
	}, [
		open,
		activeResultIdx,
		results.length
	]);
	if (!open) return null;
	const handleSelectResult = (item) => {
		onClose();
		if (item.kind === "study_note" && item.noteId && onOpenStudyNote) {
			onOpenStudyNote(item.noteId);
			return;
		}
		if (item.kind === "card" && item.bookId === "manual") {
			onOpenReview();
			return;
		}
		onOpenLocation(item.bookId, item.pageNumber, item.topicId);
	};
	const handleSearchInputKeyDown = (e) => {
		if (results.length === 0) return;
		if (e.key === "ArrowDown") {
			e.preventDefault();
			setActiveResultIdx((prev) => (prev + 1) % results.length);
		} else if (e.key === "ArrowUp") {
			e.preventDefault();
			setActiveResultIdx((prev) => (prev - 1 + results.length) % results.length);
		} else if (e.key === "Enter") {
			e.preventDefault();
			const chosen = results[activeResultIdx] ?? results[0];
			if (chosen) handleSelectResult(chosen);
		}
	};
	const fuzzyCorrection = bm25Response?.fuzzyCorrections[0] ?? null;
	const renderKindIcon = (kind) => {
		switch (kind) {
			case "topic": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
				className: "w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white",
				"aria-hidden": "true"
			});
			case "page_text": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, {
				className: "w-4 h-4 text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white",
				"aria-hidden": "true"
			});
			case "annotation": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Highlighter, {
				className: "w-4 h-4 text-amber-600 dark:text-amber-400 eink:text-black eink-dark:text-white",
				"aria-hidden": "true"
			});
			case "card": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, {
				className: "w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white",
				"aria-hidden": "true"
			});
			case "study_note": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
				className: "w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white",
				"aria-hidden": "true"
			});
		}
	};
	const renderKindLabel = (kind) => {
		switch (kind) {
			case "topic": return "Topic";
			case "page_text": return "PDF Page";
			case "annotation": return "Highlight";
			case "card": return "Card";
			case "study_note": return "Study Note";
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Search library",
		onClick: (e) => {
			if (e.target === e.currentTarget) onClose();
		},
		style: isKeyboardOpen && bottomInset > 0 ? { paddingBottom: `${bottomInset + 8}px` } : void 0,
		className: "fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-xs px-3 sm:px-4 pt-[calc(0.75rem+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))] sm:pt-[calc(3rem+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))] pb-[calc(1.5rem+max(0px,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] overscroll-none vade-backdrop-in",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: dialogRef,
			className: "w-full max-w-2xl vade-vv-modal-max-h flex flex-col rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden vade-modal-in",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 py-3 border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center gap-2.5 shrink-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
							className: "w-4 h-4 text-slate-400 dark:text-slate-500 eink:text-black eink-dark:text-white shrink-0",
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							ref: inputRef,
							type: "text",
							enterKeyHint: "search",
							value: query,
							onChange: (e) => setQuery(e.target.value),
							onKeyDown: handleSearchInputKeyDown,
							role: "combobox",
							"aria-expanded": results.length > 0,
							"aria-controls": "global-search-results-listbox",
							"aria-activedescendant": results.length > 0 && results[activeResultIdx] ? `global-search-option-${activeResultIdx}` : void 0,
							placeholder: "Search topics, notes, #tags, highlights, flashcards…",
							"aria-label": "Search across textbooks, study notes, annotations, and cards",
							"data-testid": "global-search-input",
							className: "flex-1 min-w-0 bg-transparent text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400 focus:outline-hidden"
						}),
						query && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": "Clear search query",
							onClick: () => {
								setQuery("");
								inputRef.current?.focus();
							},
							className: "vade-icon-btn !w-8 !h-8 shrink-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": "Close search",
							onClick: onClose,
							className: "vade-btn-secondary !min-h-[34px] !px-3.5 !py-1 text-xs shrink-0",
							children: "Done"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 py-2 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white flex flex-wrap items-center justify-between gap-2 bg-slate-50/70 dark:bg-[#0E1217]/70 eink:bg-white eink-dark:bg-black shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center gap-1 overflow-x-auto min-w-0 py-1",
						children: FILTER_TABS.map((tab) => {
							const active = filter === tab.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setFilter(tab.id),
								className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${active ? "bg-[var(--vade-accent)] text-[var(--vade-on-accent)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black" : "text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-200/70 dark:hover:bg-[#1D252F]"}`,
								children: tab.label
							}, tab.id);
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5 shrink-0",
						children: [(filter === "all" || filter === "textbooks") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-pressed": includeReferences,
							onClick: () => setIncludeReferences((v) => !v),
							className: "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] px-3 py-1 rounded-lg text-[11px] font-medium text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-200/60 dark:hover:bg-[#1D252F] whitespace-nowrap",
							children: includeReferences ? "Refs: Shown" : "Refs: Hidden"
						}), scanningPages && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-1.5 text-[11px] font-mono-num text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white whitespace-nowrap shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-2.5 w-2.5 rounded-full border-2 border-current border-t-transparent animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: scanProgressLabel ? `Scanning ${scanProgressLabel}…` : "Scanning…" })]
						})]
					})]
				}),
				query.trim().length >= 2 && suggestions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "px-4 py-2 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white flex items-center gap-1.5 overflow-x-auto shrink-0",
					children: suggestions.map((sug) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setQuery(sug.label),
						className: "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] px-3 py-1 rounded-lg border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white text-[11px] font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1B232C] whitespace-nowrap shrink-0",
						children: sug.label
					}, `${sug.kind}_${sug.label}`))
				}),
				query.trim().length >= 2 && fuzzyCorrection && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 py-2 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white bg-[var(--vade-accent-soft)] eink:bg-white eink-dark:bg-black text-xs text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white shrink-0",
					children: [
						"Showing closest match:",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white",
							children: fuzzyCorrection.corrected
						}),
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
							children: [
								"(for “",
								fuzzyCorrection.original,
								"”)"
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					id: "global-search-results-listbox",
					role: "listbox",
					"aria-label": "Search results",
					"data-vade-scroll-container": "true",
					className: "flex-1 min-h-0 overflow-y-auto overscroll-contain divide-y divide-[var(--vade-border-subtle)] eink:divide-black eink-dark:divide-white/35",
					children: [(filter === "all" || filter === "textbooks") && (unindexedBooksCount > 0 || indexingActive) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						"data-testid": "global-search-unindexed-bar",
						className: "px-4 py-2 bg-slate-50/90 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black flex flex-wrap items-center justify-between gap-2 text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white min-w-0",
							children: indexingActive ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-2 font-mono-num",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-3 w-3 rounded-full border-2 border-[var(--vade-accent)] eink:border-black eink-dark:border-white border-t-transparent animate-spin shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate",
									children: indexingProgressLabel || "Indexing remaining textbooks…"
								})]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-mono-num font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
									children: unindexedBooksCount
								}),
								" ",
								unindexedBooksCount === 1 ? "book" : "books",
								" not yet indexed for instant search"
							] })
						}), !indexingActive && onRequestIndexRemaining && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": "global-search-index-remaining-btn",
							onClick: onRequestIndexRemaining,
							className: "vade-btn-secondary !min-h-[32px] !px-3 !py-1 !border-[var(--vade-accent-border)] text-xs font-semibold text-[var(--vade-accent-text)] shrink-0",
							children: "Index remaining"
						})]
					}), query.trim().length < 2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-5 py-8 text-center space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
								children: "Search Across Your Library"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 max-w-md mx-auto leading-relaxed",
								children: [
									"Search across ",
									books.length,
									" textbook",
									books.length === 1 ? "" : "s",
									",",
									" ",
									studyNotes.length,
									" study note",
									studyNotes.length === 1 ? "" : "s",
									",",
									" ",
									annotations.length,
									" highlight",
									annotations.length === 1 ? "" : "s",
									", and",
									" ",
									cards.length,
									" flashcard",
									cards.length === 1 ? "" : "s",
									" with UK/US spelling and typo tolerance."
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] font-mono-num text-slate-400 dark:text-slate-500 eink:text-neutral-700 eink-dark:text-neutral-400",
								children: [
									"Use ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold",
										children: "#tag"
									}),
									" to filter study notes ·",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "hidden sm:inline",
										children: "↑↓ & Enter to open · Ctrl/Cmd+K anytime"
									})
								]
							})
						]
					}) : results.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-6 py-10 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
							children: scanningPages ? "Searching textbook pages…" : `No matches for "${query.trim()}"`
						}), !scanningPages && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
							children: "Try another clinical term, switch filters, or index textbooks for instant full-text lookup."
						})]
					}) : results.map((item, idx) => {
						const isActive = idx === activeResultIdx;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							id: `global-search-option-${idx}`,
							ref: (el) => {
								resultButtonRefs.current[idx] = el;
							},
							type: "button",
							role: "option",
							"aria-selected": isActive,
							"data-active": isActive ? "true" : "false",
							"data-testid": `global-search-result-${idx}`,
							onMouseEnter: () => setActiveResultIdx(idx),
							onClick: () => handleSelectResult(item),
							className: `w-full px-4 py-3.5 text-left flex items-start gap-3 transition-colors group ${isActive ? "bg-[var(--vade-accent-soft)] eink:bg-neutral-200 eink-dark:bg-neutral-900" : "hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900"}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mt-0.5 w-8 h-8 rounded-xl bg-[var(--vade-surface-elevated)] eink:bg-white eink:border eink:border-black eink-dark:bg-black eink-dark:border eink-dark:border-white flex items-center justify-center shrink-0",
									children: renderKindIcon(item.kind)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 flex-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-2 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												dir: "auto",
												className: `text-sm font-medium truncate min-w-0 text-start ${isActive ? "text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white" : "text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white group-hover:text-[var(--vade-accent-muted)]"}`,
												children: item.title
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[11px] font-mono-num text-slate-400 dark:text-slate-500 eink:text-neutral-700 eink-dark:text-neutral-300 shrink-0",
												children: item.kind === "study_note" ? renderKindLabel(item.kind) : `${renderKindLabel(item.kind)} · p. ${item.pageNumber}`
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											dir: "auto",
											className: "mt-0.5 text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200 line-clamp-2 leading-relaxed break-words text-start",
											children: item.snippet
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											dir: "auto",
											className: "mt-1 text-[11px] text-slate-400 dark:text-slate-500 eink:text-neutral-700 eink-dark:text-neutral-400 truncate text-start",
											children: item.bookTitle
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {
									className: `w-4 h-4 mt-1 shrink-0 transition-transform ${isActive ? "text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white translate-x-0.5" : "text-slate-300 dark:text-slate-600 eink:text-black eink-dark:text-white group-hover:text-[var(--vade-accent-muted)]"}`,
									"aria-hidden": "true"
								})
							]
						}, item.id);
					})]
				})
			]
		})
	});
};
export { GlobalSearchModal };
