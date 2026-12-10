const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/pdfReaderEngine-BdR4T8nK.js","assets/pdfReaderEngine-WgRVIQxN.js","assets/pdfjs-vendor-Dv4_JyYU.js","assets/mupdf-vendor-Cqf34nDm.js","assets/rolldown-runtime-C78Zp_UF.js","assets/topicEngine-DOO-oYna.js","assets/nativeSafBridge-yTDSVMwr.js","assets/dist-BsfMueFZ.js","assets/bookMetadata-CndXFhVS.js","assets/pdfCoordinateTransform-Bvs0MCFC.js","assets/searchIndexEngine-Trvq3N8d.js","assets/vadeStorage-CYKTKyoh.js","assets/pdfZoom-BGYPI_us.js","assets/bionicReading-BHPj6982.js"])))=>i.map(i=>d[i]);
import { n as __toESM } from "./rolldown-runtime-C78Zp_UF.js";
import { i as require_react, t as require_jsx_runtime } from "./react-vendor-CWbqSnoh.js";
import { Ct as FileText, U as NotebookPen, lt as Highlighter, nn as BookOpen, ot as Layers, r as X, un as ArrowRight, w as Search } from "./ui-vendor-PWNKF627.js";
import { h as mergeTagsWithInlineContent } from "./studyNotesVault-D0PbBJ48.js";
import { j as getPdfBlob } from "./vadeStorage-CYKTKyoh.js";
import { a as isNativeAndroid } from "./nativeSafBridge-yTDSVMwr.js";
import { t as useBackHandler } from "./backNavigation-DcH8YYhD.js";
import { t as useDialogFocus } from "./focusManagement-BWsW1hTO.js";
import { n as useScrollLock } from "./scrollLock-ebcE9Eb-.js";
import { n as useKeyboardViewport } from "./keyboardViewport-CXW76ODj.js";
import { t as intelligenceEngine } from "./intelligenceClient-mbAqldf3.js";
import { B as __vitePreload } from "./mupdf-vendor-Cqf34nDm.js";
// src/lib/globalSearch.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Extracts a clean excerpt centered around the first occurrence of any query term.
*/
function buildMatchSnippet(source, query, maxLen = 140) {
	const clean = source.replace(/\s+/g, " ").trim();
	if (clean.length <= maxLen) return clean;
	const lower = clean.toLowerCase();
	const terms = query.toLowerCase().split(/\s+/).filter((t) => t.length >= 2);
	let matchIdx = lower.indexOf(query.toLowerCase().trim());
	if (matchIdx < 0) for (const term of terms) {
		const idx = lower.indexOf(term);
		if (idx >= 0) {
			matchIdx = idx;
			break;
		}
	}
	if (matchIdx < 0) return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
	const start = Math.max(0, matchIdx - Math.floor(maxLen * .32));
	const end = Math.min(clean.length, start + maxLen);
	const prefix = start > 0 ? "…" : "";
	const suffix = end < clean.length ? "…" : "";
	return `${prefix}${clean.slice(start, end).trim()}${suffix}`;
}
function scoreTextMatch(haystack, normalizedQuery, terms) {
	const lower = haystack.toLowerCase();
	if (!lower) return 0;
	if (lower.includes(normalizedQuery)) return lower.startsWith(normalizedQuery) ? 100 : 80;
	if (terms.length > 1 && terms.every((t) => lower.includes(t))) return 60;
	return 0;
}
/**
* Performs unified offline search across textbook topics, PDF highlights/notes,
* flashcards, and optionally scanned PDF page text hits.
*/
function searchWorkspace(params) {
	const normalized = params.query.replace(/\s+/g, " ").trim().toLowerCase();
	if (normalized.length < 2) return [];
	const terms = normalized.split(" ").filter((t) => t.length >= 2);
	const filter = params.filter ?? "all";
	const limit = params.limit ?? 60;
	const bookById = new Map(params.books.map((b) => [b.id, b]));
	const notebookById = new Map((params.studyNotebooks ?? []).map((nb) => [nb.id, nb]));
	const results = [];
	if (filter === "all" || filter === "textbooks") {
		for (const book of params.books) {
			const bookSubjects = book.subjects?.join(" ") ?? "";
			for (const topic of book.topics) {
				if (topic.excluded || topic.isContainerNode) continue;
				const subTitles = topic.subSections?.map((s) => s.title).join(" ") ?? "";
				const concepts = topic.keyConcepts?.join(" ") ?? "";
				const score = scoreTextMatch([
					topic.title,
					topic.chapterTitle ?? "",
					topic.subject ?? "",
					topic.summary ?? "",
					concepts,
					subTitles,
					book.title,
					bookSubjects
				].filter(Boolean).join(" "), normalized, terms);
				if (score > 0) {
					const fallbackMeta = topic.subject ? `${topic.subject} · pp. ${topic.startPage}–${topic.endPage}` : topic.chapterTitle ? `${topic.chapterTitle} · pp. ${topic.startPage}–${topic.endPage}` : `Textbook section · pp. ${topic.startPage}–${topic.endPage}`;
					results.push({
						id: `topic_${book.id}_${topic.id}`,
						kind: "topic",
						bookId: book.id,
						bookTitle: book.title,
						pageNumber: topic.startPage,
						topicId: topic.id,
						title: topic.title,
						snippet: topic.summary ? `${topic.summary.slice(0, 115)}${topic.summary.length > 115 ? "…" : ""}` : fallbackMeta,
						score: score + 10
					});
				}
			}
		}
		for (const hit of params.pageTextHits ?? []) {
			const score = scoreTextMatch(hit.text, normalized, terms);
			if (score > 0) results.push({
				id: `page_${hit.bookId}_${hit.pageNumber}`,
				kind: "page_text",
				bookId: hit.bookId,
				bookTitle: hit.bookTitle,
				pageNumber: hit.pageNumber,
				title: `${hit.bookTitle} · p. ${hit.pageNumber}`,
				snippet: buildMatchSnippet(hit.text, normalized),
				score: score - 5
			});
		}
	}
	if (filter === "all" || filter === "annotations") for (const ann of params.annotations) {
		const content = `${ann.selectedText ?? ""} ${ann.noteText ?? ""}`.trim();
		if (!content) continue;
		const score = scoreTextMatch(content, normalized, terms);
		if (score > 0) {
			const book = bookById.get(ann.bookId);
			results.push({
				id: `ann_${ann.id}`,
				kind: "annotation",
				bookId: ann.bookId,
				bookTitle: book?.title ?? "Textbook",
				pageNumber: ann.pageNumber,
				title: `Highlight · p. ${ann.pageNumber}`,
				snippet: buildMatchSnippet(content, normalized),
				score: score + 5,
				annotationId: ann.id
			});
		}
	}
	if (filter === "all" || filter === "cards") for (const card of params.cards) {
		const score = scoreTextMatch(`${card.front} ${card.back} ${card.topicTitle} ${card.bookTitle}`, normalized, terms);
		if (score > 0) results.push({
			id: `card_${card.id}`,
			kind: "card",
			bookId: card.bookId,
			bookTitle: card.bookTitle,
			pageNumber: card.pageNumber,
			topicId: card.topicId,
			title: card.front,
			snippet: buildMatchSnippet(card.back, normalized),
			score: score + 8,
			cardId: card.id
		});
	}
	if (filter === "all" || filter === "notes") for (const note of params.studyNotes ?? []) {
		const notebook = note.notebookId ? notebookById.get(note.notebookId) : void 0;
		const tags = mergeTagsWithInlineContent(note.tags, note.content);
		const citationsText = note.bookCitations.map((c) => `${c.bookTitle} p.${c.pageNumber} ${c.topicTitle ?? ""}`).join(" ");
		const titleScore = scoreTextMatch(note.title, normalized, terms);
		const bodyScore = scoreTextMatch([
			note.title,
			notebook?.name ?? "",
			tags.map((t) => `#${t}`).join(" "),
			citationsText,
			note.content
		].filter(Boolean).join(" "), normalized, terms);
		const score = Math.max(titleScore > 0 ? titleScore + 18 : 0, bodyScore);
		if (score > 0) {
			const metaLabel = notebook ? notebook.name : note.isDailyNote ? "Daily Study Log" : "Study Note";
			const snippetSource = note.content.trim() || tags.map((t) => `#${t}`).join(" ") || metaLabel;
			results.push({
				id: `study_note_${note.id}`,
				kind: "study_note",
				bookId: "__study_notes__",
				bookTitle: tags.length > 0 ? `${metaLabel} · ${tags.slice(0, 3).map((t) => `#${t}`).join(" ")}` : metaLabel,
				pageNumber: 1,
				title: note.title || "Untitled Note",
				snippet: buildMatchSnippet(snippetSource, normalized),
				score: score + (note.pinned ? 5 : 0),
				noteId: note.id
			});
		}
	}
	return results.sort((a, b) => b.score - a.score || a.pageNumber - b.pageNumber).slice(0, limit);
}
// src/components/GlobalSearchModal.tsx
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
	const [suggestions, setSuggestions] = (0, import_react.useState)([]);
	const [fallbackPageHits, setFallbackPageHits] = (0, import_react.useState)([]);
	const [scanningPages, setScanningPages] = (0, import_react.useState)(false);
	const [scanProgressLabel, setScanProgressLabel] = (0, import_react.useState)(null);
	const inputRef = (0, import_react.useRef)(null);
	const dialogRef = (0, import_react.useRef)(null);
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
	const compactBooks = (0, import_react.useMemo)(() => booksRef.current.map((b) => ({
		id: b.id,
		title: b.title
	})), [booksIdentityKey]);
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
		const trimmed = query.trim();
		if (trimmed.length < 2) {
			setSuggestions([]);
			return;
		}
		let cancelled = false;
		intelligenceEngine.autocomplete(trimmed, 6).then((list) => {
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
		if (trimmed.length < 2 || filter !== "all" && filter !== "textbooks") {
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
					query: trimmed,
					books: compactBooks,
					includeReferences,
					limit: 36
				});
				if (!active || controller.signal.aborted) return;
				setBm25Response(res);
				matchedBookIds = new Set(res.hits.map((h) => h.bookId));
			} catch {
				if (!active || controller.signal.aborted) return;
				setBm25Response(null);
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
				const { searchPdfBookTextPages } = await import("./pdfReaderEngine-BdR4T8nK.js");
				return { searchPdfBookTextPages };
			}, __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13]));
			if (controller.signal.aborted || !active) return;
			setScanningPages(true);
			const collected = [];
			try {
				for (const book of unindexedBooks) {
					if (controller.signal.aborted || !active) break;
					const source = await resolveSource(book);
					if (controller.signal.aborted || !active) break;
					await searchPdfBookTextPages(book.id, book.title, source, trimmed, {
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
		if (!bm25Response || bm25Response.hits.length === 0 || filter !== "all" && filter !== "textbooks") return baseResults;
		const seenIds = new Set(baseResults.map((r) => r.id));
		const merged = [...baseResults];
		for (const hit of bm25Response.hits) {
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
		bm25Response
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
	const fuzzyCorrection = bm25Response?.fuzzyCorrections[0] ?? null;
	const renderKindIcon = (kind) => {
		switch (kind) {
			case "topic": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
				className: "w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white",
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
				className: "w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white",
				"aria-hidden": "true"
			});
			case "study_note": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
				className: "w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white",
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
			className: "w-full max-w-2xl vade-vv-modal-max-h flex flex-col rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden vade-modal-in",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 py-3 border-b border-slate-200 dark:border-[#232B35] eink:border-black eink-dark:border-white flex items-center gap-2.5 shrink-0",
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
							placeholder: "Search topics, PDF pages, highlights, flashcards…",
							"aria-label": "Search across textbooks, annotations, and cards",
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
							className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-700 dark:hover:text-slate-200",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": "Close search",
							onClick: onClose,
							className: "min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] shrink-0",
							children: "Done"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 py-2 border-b border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white flex flex-wrap items-center justify-between gap-2 bg-slate-50/70 dark:bg-[#0E1217]/70 eink:bg-white eink-dark:bg-black shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center gap-1 overflow-x-auto min-w-0",
						children: FILTER_TABS.map((tab) => {
							const active = filter === tab.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setFilter(tab.id),
								className: `min-h-[44px] sm:min-h-[36px] px-3 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${active ? "bg-[#1E4D45] text-white dark:bg-[#4DA897] dark:text-[#0B0E11] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black" : "text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-200/70 dark:hover:bg-[#1D252F]"}`,
								children: tab.label
							}, tab.id);
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5 shrink-0",
						children: [(filter === "all" || filter === "textbooks") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-pressed": includeReferences,
							onClick: () => setIncludeReferences((v) => !v),
							className: "min-h-[44px] sm:min-h-[34px] px-2.5 rounded-xl text-[11px] font-medium text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-200/60 dark:hover:bg-[#1D252F] whitespace-nowrap",
							children: includeReferences ? "Refs: Shown" : "Refs: Hidden"
						}), scanningPages && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-1.5 text-[11px] font-mono-num text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white whitespace-nowrap shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-2.5 w-2.5 rounded-full border-2 border-current border-t-transparent animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: scanProgressLabel ? `Scanning ${scanProgressLabel}…` : "Scanning…" })]
						})]
					})]
				}),
				query.trim().length >= 2 && suggestions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "px-4 py-2 border-b border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white flex items-center gap-1.5 overflow-x-auto shrink-0",
					children: suggestions.map((sug) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setQuery(sug.label),
						className: "min-h-[40px] sm:min-h-[38px] px-2.5 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white text-[11px] font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1B232C] whitespace-nowrap shrink-0",
						children: sug.label
					}, `${sug.kind}_${sug.label}`))
				}),
				query.trim().length >= 2 && fuzzyCorrection && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 py-2 border-b border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white bg-[#1E4D45]/[0.04] dark:bg-[#4DA897]/[0.08] eink:bg-white eink-dark:bg-black text-xs text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white shrink-0",
					children: [
						"Showing closest match:",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white",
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
					"data-vade-scroll-container": "true",
					className: "flex-1 min-h-0 overflow-y-auto overscroll-contain divide-y divide-slate-100 dark:divide-[#1E252D] eink:divide-black eink-dark:divide-white/35",
					children: [(filter === "all" || filter === "textbooks") && (unindexedBooksCount > 0 || indexingActive) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						"data-testid": "global-search-unindexed-bar",
						className: "px-4 py-2 bg-slate-50/90 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black flex flex-wrap items-center justify-between gap-2 text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white min-w-0",
							children: indexingActive ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-2 font-mono-num",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-3 w-3 rounded-full border-2 border-[#1E4D45] dark:border-[#66BFAF] eink:border-black eink-dark:border-white border-t-transparent animate-spin shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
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
							className: "min-h-[44px] sm:min-h-[36px] px-3 rounded-xl border border-[#1E4D45]/35 dark:border-[#4DA897]/45 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-xs font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white hover:bg-[#1E4D45]/[0.06] dark:hover:bg-[#4DA897]/15 transition-colors shrink-0",
							children: "Index remaining"
						})]
					}), query.trim().length < 2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-5 py-8 text-center space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
							children: "Search Across Your Library"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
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
						})]
					}) : results.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-6 py-10 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
							children: scanningPages ? "Searching textbook pages…" : `No matches for "${query.trim()}"`
						}), !scanningPages && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
							children: "Try another clinical term, switch filters, or index textbooks for instant full-text lookup."
						})]
					}) : results.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => handleSelectResult(item),
						className: "w-full px-4 py-3.5 text-left flex items-start gap-3 hover:bg-slate-50 dark:hover:bg-[#1A2129] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 transition-colors group",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mt-0.5 w-8 h-8 rounded-xl bg-slate-100 dark:bg-[#1C232C] eink:bg-white eink:border eink:border-black eink-dark:bg-black eink-dark:border eink-dark:border-white flex items-center justify-center shrink-0",
								children: renderKindIcon(item.kind)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2 min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-medium text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate group-hover:text-[#1E4D45] dark:group-hover:text-[#66BFAF] min-w-0",
											children: item.title
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[11px] font-mono-num text-slate-400 dark:text-slate-500 eink:text-neutral-700 eink-dark:text-neutral-300 shrink-0",
											children: item.kind === "study_note" ? renderKindLabel(item.kind) : `${renderKindLabel(item.kind)} · p. ${item.pageNumber}`
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-0.5 text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200 line-clamp-2 leading-relaxed break-words",
										children: item.snippet
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-[11px] text-slate-400 dark:text-slate-500 eink:text-neutral-700 eink-dark:text-neutral-400 truncate",
										children: item.bookTitle
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {
								className: "w-4 h-4 mt-1 text-slate-300 dark:text-slate-600 eink:text-black eink-dark:text-white group-hover:text-[#1E4D45] dark:group-hover:text-[#66BFAF] shrink-0",
								"aria-hidden": "true"
							})
						]
					}, item.id))]
				})
			]
		})
	});
};
export { GlobalSearchModal };
