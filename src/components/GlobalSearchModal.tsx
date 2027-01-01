import React, { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  FileText,
  Highlighter,
  Layers,
  NotebookPen,
  Search,
  X,
} from 'lucide-react';
import type {
  PdfAnnotation,
  StudyCard,
  StudyNote,
  StudyNotebook,
  TextbookMeta,
} from '../types/vade';
import {
  type GlobalSearchResult,
  type PageTextSearchHit,
  searchWorkspace,
} from '../lib/globalSearch';
import { getPdfBlob, getStudyVaultSlotMap } from '../lib/vadeStorage';
import { mergeTagsWithInlineContent } from '../lib/studyNotesVault';
import {
  extractTagFilterFromQuery,
  STUDY_VAULT_BOOK_ID,
  STUDY_VAULT_BOOK_TITLE,
  type StudyVaultSlotMap,
} from '../lib/vaultSearchIndex';
import { isNativeAndroid } from '../lib/nativeSafBridge';
import { useBackHandler } from '../lib/backNavigation';
import { useDialogFocus } from '../lib/focusManagement';
import { useScrollLock } from '../lib/scrollLock';
import { useKeyboardViewport } from '../lib/keyboardViewport';
import { intelligenceEngine } from '../lib/intelligenceClient';
import { clinicalCategory, clinicalQuestion } from '../lib/clinicalQuestions';
import { useSettings } from '../lib/settings';
import { getIndexedPageEntry } from '../lib/pageIndexStorage';
import { findTopicForPage } from '../lib/topicEngine';
import { SourcePreview } from './SourcePreview';
import { VadeDisclosure, VadeSelect } from './VadeSelect';
import { WorkspaceSheet } from './WorkspaceSheet';
import { compareSources } from '../lib/sourceEvidence';
import type {
  AutocompleteSuggestion,
  Bm25SearchResponse,
} from '../lib/invertedSearchEngine';

type SearchFilter = 'all' | 'textbooks' | 'annotations' | 'cards' | 'notes';

interface GlobalSearchModalProps {
  open: boolean;
  books: TextbookMeta[];
  annotations: PdfAnnotation[];
  cards: StudyCard[];
  studyNotes?: StudyNote[];
  notesLoaded?: boolean;
  studyNotebooks?: StudyNotebook[];
  indexedCountsByBook?: Record<string, number>;
  indexingActive?: boolean;
  indexingProgressLabel?: string | null;
  onRequestIndexRemaining?: () => void;
  getBookPdfSource?: (
    book: TextbookMeta
  ) => Promise<Blob | { safUri: string; fileSizeBytes: number } | null>;
  onClose: () => void;
  onOpenLocation: (bookId: string, pageNumber: number, topicId?: string) => void;
  onOpenReview: () => void;
  onOpenStudyNote?: (noteId: string) => void;
}

const FILTER_TABS: { id: SearchFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'textbooks', label: 'Textbooks' },
  { id: 'notes', label: 'Study Notes' },
  { id: 'annotations', label: 'Highlights' },
  { id: 'cards', label: 'Cards' },
];

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  open,
  books,
  annotations,
  cards,
  studyNotes = [],
  notesLoaded = true,
  studyNotebooks = [],
  indexedCountsByBook,
  indexingActive = false,
  indexingProgressLabel,
  onRequestIndexRemaining,
  getBookPdfSource,
  onClose,
  onOpenLocation,
  onOpenReview,
  onOpenStudyNote,
}) => {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const [category,setCategory] = useState('');
  const [inspect,setInspect]=useState<GlobalSearchResult>();
  useEffect(()=>{if(!open) setInspect(undefined);},[open]);
  const {values:prefs}=useSettings();
  const question = useMemo(()=>prefs.questions?clinicalQuestion(deferredQuery):{terms:deferredQuery.trim(),intent:''},[prefs.questions,deferredQuery]);
  const [filter, setFilter] = useState<SearchFilter>(prefs.scope);
  const [includeReferences, setIncludeReferences] = useState(prefs.references);
  useEffect(()=>{if(open){setFilter(prefs.scope);setIncludeReferences(prefs.references);}},[open,prefs.scope,prefs.references]);
  const [bm25Response, setBm25Response] = useState<Bm25SearchResponse | null>(null);
  const [studyVaultSlotMap, setStudyVaultSlotMap] = useState<StudyVaultSlotMap | null>(null);
  const [suggestions, setSuggestions] = useState<AutocompleteSuggestion[]>([]);
  const [fallbackPageHits, setFallbackPageHits] = useState<PageTextSearchHit[]>([]);
  const [scanningPages, setScanningPages] = useState(false);
  const [scanProgressLabel, setScanProgressLabel] = useState<string | null>(null);
  const [activeResultIdx, setActiveResultIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const resultButtonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useScrollLock(open);
  useDialogFocus(open, { initialFocusRef: inputRef, containerRef: dialogRef });
  const { isKeyboardOpen, bottomInset } = useKeyboardViewport();

  useBackHandler(
    () => {
      if (open) {
        onClose();
        return true;
      }
      return false;
    },
    open,
    { dismissOnEscape: true }
  );

  const booksRef = useRef(books);
  booksRef.current = books;
  const booksIdentityKey = useMemo(
    () => books.map((b) => `${b.id}\0${b.title}`).join('\n'),
    [books]
  );
  const compactBooks = useMemo(
    () => [
      ...booksRef.current.map((b) => ({ id: b.id, title: b.title })),
      { id: STUDY_VAULT_BOOK_ID, title: STUDY_VAULT_BOOK_TITLE },
    ],
    [booksIdentityKey]
  );

  // Load latest Study Vault slot-to-note mapping while modal is open
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    getStudyVaultSlotMap()
      .then((map) => {
        if (!cancelled) setStudyVaultSlotMap(map);
      })
      .catch(() => {
        if (!cancelled) setStudyVaultSlotMap(null);
      });
    return () => {
      cancelled = true;
    };
  }, [open, studyNotes.length]);

  const effectiveIndexedCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const b of books) {
      counts[b.id] = indexedCountsByBook?.[b.id] ?? b.indexedPageCount ?? 0;
    }
    return counts;
  }, [books, indexedCountsByBook]);

  const unindexedBooksCount = useMemo(
    () =>
      books.filter((b) => (effectiveIndexedCounts[b.id] ?? 0) < Math.max(1, b.totalPages))
        .length,
    [books, effectiveIndexedCounts]
  );

  const effectiveIndexedCountsRef = useRef(effectiveIndexedCounts);
  effectiveIndexedCountsRef.current = effectiveIndexedCounts;
  const getBookPdfSourceRef = useRef(getBookPdfSource);
  getBookPdfSourceRef.current = getBookPdfSource;

  // Instant off-thread prefix autocomplete
  useEffect(() => {
    if (!open) return;
    const { textQuery } = extractTagFilterFromQuery(query);
    if (textQuery.length < 2) {
      setSuggestions([]);
      return;
    }
    let cancelled = false;
    intelligenceEngine
      .autocomplete(textQuery, 6)
      .then((list) => {
        if (!cancelled) setSuggestions(list);
      })
      .catch(() => {
        if (!cancelled) setSuggestions([]);
      });
    return () => {
      cancelled = true;
    };
  }, [open, query]);

  // Off-thread full-text search (SQLite FTS5 / Web Worker BM25) with bounded fallback for unindexed books
  useEffect(() => {
    if (!open) return;
    const trimmed = prefs.questions?clinicalQuestion(query).terms:query.trim();
    const { textQuery } = extractTagFilterFromQuery(trimmed);
    const supportsBm25 = filter === 'all' || filter === 'textbooks' || filter === 'notes';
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

      let matchedBookIds = new Set<string>();
      try {
        const res = await intelligenceEngine.searchBM25({
          query: textQuery,
          books: compactBooks,
          ...(filter === 'notes' ? { scopeBookIds: [STUDY_VAULT_BOOK_ID] } : {}),
          ...(filter === 'textbooks' ? { excludeBookId: STUDY_VAULT_BOOK_ID } : {}),
          includeReferences: filter === 'notes' ? true : includeReferences,
          limit: prefs.results+2,
        });
        if (!active || controller.signal.aborted) return;
        setBm25Response(res);
        matchedBookIds = new Set(res.hits.map((h) => h.bookId));
      } catch {
        if (!active || controller.signal.aborted) return;
        setBm25Response(null);
      }

      if (filter !== 'all' && filter !== 'textbooks') {
        setScanningPages(false);
        return;
      }

      const countsSnapshot = effectiveIndexedCountsRef.current;
      const unindexedBooks = booksRef.current.filter(
        (b) => (countsSnapshot[b.id] ?? 0) === 0 && !matchedBookIds.has(b.id)
      );
      if (unindexedBooks.length === 0) {
        setScanningPages(false);
        return;
      }

      const resolveSource =
        getBookPdfSourceRef.current ??
        (async (book: TextbookMeta) => {
          if (isNativeAndroid() && book.nativeSafUri) {
            return { safUri: book.nativeSafUri, fileSizeBytes: book.fileSizeBytes };
          }
          return (await getPdfBlob(book.id)) ?? null;
        });

      const { searchPdfBookTextPages } = await import('../lib/pdfReaderEngine');
      if (controller.signal.aborted || !active) return;

      setScanningPages(true);
      const collected: PageTextSearchHit[] = [];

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
            },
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
  }, [open, query, filter, includeReferences, compactBooks,prefs.questions,prefs.results]);

  const matches = useMemo(() => {
    const baseResults = searchWorkspace({
      query: question.terms,
      books,
      annotations,
      cards,
      studyNotes,
      studyNotebooks,
      pageTextHits: fallbackPageHits,
      filter,
      limit: prefs.results,
    });

    if (
      !bm25Response ||
      bm25Response.hits.length === 0 ||
      (filter !== 'all' && filter !== 'textbooks' && filter !== 'notes')
    ) {
      return baseResults;
    }

    const { tags: requiredTags } = extractTagFilterFromQuery(deferredQuery);
    const notesById = new Map(studyNotes.map((n) => [n.id, n]));
    const notebookById = new Map(studyNotebooks.map((nb) => [nb.id, nb.name]));
    const seenIds = new Set(baseResults.map((r) => r.id));
    const seenNoteIds = new Set(
      baseResults
        .filter((r) => r.kind === 'study_note' && r.noteId)
        .map((r) => r.noteId!)
    );
    const merged: GlobalSearchResult[] = [...baseResults];

    for (const hit of bm25Response.hits) {
      if (hit.bookId === STUDY_VAULT_BOOK_ID) {
        if (filter !== 'all' && filter !== 'notes') continue;
        const noteId = studyVaultSlotMap?.noteIdBySlotPage[hit.pageNumber];
        const note = noteId ? notesById.get(noteId) : undefined;
        if (!note) continue;
        if (seenNoteIds.has(note.id) || seenIds.has(`study_note_${note.id}`)) continue;

        if (requiredTags.length > 0) {
          const noteTags = mergeTagsWithInlineContent(note.tags, note.content).map((t) =>
            t.toLowerCase()
          );
          const hasAllTags = requiredTags.every((reqTag) =>
            noteTags.some((nt) => nt === reqTag || nt.startsWith(`${reqTag}/`))
          );
          if (!hasAllTags) continue;
        }

        const resId = `study_note_${note.id}`;
        seenIds.add(resId);
        seenNoteIds.add(note.id);
        const nbName = note.notebookId ? notebookById.get(note.notebookId) : undefined;
        merged.push({
          id: resId,
          kind: 'study_note',
          bookId: STUDY_VAULT_BOOK_ID,
          bookTitle: nbName ? `Note · ${nbName}` : 'Personal Study Note',
          pageNumber: 1,
          noteId: note.id,
          title: note.title || 'Untitled Note',
          snippet: hit.snippet || note.content.replace(/\s+/g, ' ').trim().slice(0, 180),
          score: Math.min(97, 68 + hit.score * 4),
        });
        continue;
      }

      if (filter !== 'all' && filter !== 'textbooks') continue;
      const id = `page_${hit.bookId}_${hit.pageNumber}`;
      if (seenIds.has(id)) continue;
      seenIds.add(id);

      merged.push({
        id,
        kind: 'page_text',
        bookId: hit.bookId,
        bookTitle: hit.bookTitle,
        pageNumber: hit.pageNumber,
        title: `${hit.bookTitle} · p. ${hit.pageNumber}`,
        snippet: hit.snippet,
        score: Math.min(96, 62 + hit.score * 4),
      });
    }

    merged.sort((a, b) => b.score - a.score);
    return merged.slice(0, prefs.results);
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
    studyVaultSlotMap,
    question.terms,prefs.results,
  ]);

  const classified = matches.map((item) => ({ ...item, category: clinicalCategory(`${item.snippet} ${item.title}`) }));
  const categories = [...new Set(classified.map((item) => item.category))];
  const results = classified.filter((item) => !category || item.category === category)
    .sort((a,b) => Number(b.category === question.intent)-Number(a.category === question.intent)).slice(0,prefs.results);
  const active = results[activeResultIdx];
  const sources=results.filter((r)=>r.kind!=='study_note' && books.some((b)=>b.id===r.bookId && r.pageNumber>0 && r.pageNumber<=b.totalPages));
  const conflicts=useMemo(()=>prefs.conflicts?compareSources(matches,question.terms):[],[matches,question.terms,prefs.conflicts]);
  const inspectedBook=books.find((b)=>b.id===inspect?.bookId);
  const [passage,setPassage] = useState<{id:string;text:string;ocr?:boolean}>();
  useEffect(() => {
    let cancelled = false;
    setPassage(undefined);
    if (!open || !active || active.kind !== 'page_text') return;
    const timer = setTimeout(() => {
      void getIndexedPageEntry(active.bookId, active.pageNumber).then((entry) => {
        if (!cancelled && entry) setPassage({id:active.id,text:entry.text,ocr:entry.ocr});
      }).catch(() => {});
    },120);
    return () => { cancelled=true; clearTimeout(timer); };
  },[open,active?.id]);
  useEffect(() => { setCategory(''); }, [deferredQuery,filter,open]);
  useEffect(() => { setActiveResultIdx(0); }, [deferredQuery, filter, open, category]);

  useEffect(() => {
    if (results.length === 0) {
      setActiveResultIdx(0);
      return;
    }
    if (activeResultIdx >= results.length) {
      setActiveResultIdx(results.length - 1);
    }
  }, [results.length, activeResultIdx]);

  useEffect(() => {
    if (!open || results.length === 0) return;
    const el = resultButtonRefs.current[activeResultIdx];
    el?.scrollIntoView({ block: 'nearest' });
  }, [open, activeResultIdx, results.length]);

  if (!open) return null;

  const handleSelectResult = (item: GlobalSearchResult) => {
    onClose();
    if (item.kind === 'study_note' && item.noteId && onOpenStudyNote) {
      onOpenStudyNote(item.noteId);
      return;
    }
    if (item.kind === 'card' && item.bookId === 'manual') {
      onOpenReview();
      return;
    }
    onOpenLocation(item.bookId, item.pageNumber, item.topicId);
  };

  const handleSearchInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (results.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveResultIdx((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveResultIdx((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const chosen = results[activeResultIdx] ?? results[0];
      if (chosen) handleSelectResult(chosen);
    }
  };

  const fuzzyCorrection = bm25Response?.fuzzyCorrections[0] ?? null;

  const renderKindIcon = (kind: GlobalSearchResult['kind']) => {
    switch (kind) {
      case 'topic':
        return (
          <BookOpen
            className="w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white"
            aria-hidden="true"
          />
        );
      case 'page_text':
        return (
          <FileText
            className="w-4 h-4 text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white"
            aria-hidden="true"
          />
        );
      case 'annotation':
        return (
          <Highlighter
            className="w-4 h-4 text-amber-600 dark:text-amber-400 eink:text-black eink-dark:text-white"
            aria-hidden="true"
          />
        );
      case 'card':
        return (
          <Layers
            className="w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white"
            aria-hidden="true"
          />
        );
      case 'study_note':
        return (
          <NotebookPen
            className="w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white"
            aria-hidden="true"
          />
        );
    }
  };

  const renderKindLabel = (kind: GlobalSearchResult['kind']) => {
    switch (kind) {
      case 'topic':
        return 'Topic';
      case 'page_text':
        return 'PDF Page';
      case 'annotation':
        return 'Highlight';
      case 'card':
        return 'Card';
      case 'study_note':
        return 'Study Note';
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search library"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      style={isKeyboardOpen && bottomInset > 0 ? { paddingBottom: `${bottomInset + 8}px` } : undefined}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-xs px-3 sm:px-4 pt-[calc(0.75rem+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))] sm:pt-[calc(3rem+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))] pb-[calc(1.5rem+max(0px,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] overscroll-none vade-backdrop-in"
    >
      <div
        ref={dialogRef}
        className="w-full max-w-2xl vade-vv-modal-max-h flex flex-col rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden vade-modal-in"
      >
        {/* Search Input Header */}
        {inspect && inspectedBook && <WorkspaceSheet title="Check sources" onClose={()=>setInspect(undefined)}>
          <div className="space-y-1">
            <span className="block text-xs font-semibold text-[var(--vade-ink)]">Textbook and page</span>
            <VadeSelect
              aria-label="Textbook and page"
              value={inspect.id}
              options={matches.filter((m)=>books.some((b)=>b.id===m.bookId)).map((m)=>({value:m.id,label:`${m.bookTitle} · p. ${m.pageNumber} · ${m.kind}`}))}
              onChange={(next)=>setInspect(matches.find((m)=>m.id===next))}
            />
          </div>
          <blockquote dir="auto">{inspect.snippet}</blockquote>
          <SourcePreview key={inspect.id} book={inspectedBook} page={inspect.pageNumber} terms={question.terms}
            snippet={inspect.snippet} rects={annotations.find((a)=>a.id===inspect.annotationId)?.rects}/>
          <button className="vade-btn-primary" onClick={()=>handleSelectResult(inspect)}>Open original PDF</button>
          {prefs.conflicts&&<><h3 className="font-semibold">Possible disagreements across textbooks ({conflicts.length})</h3>
          <p className="text-xs">Compares retrieved excerpts for different quantities or opposite wording. Check indication, population, units, context and edition. No flag does not establish agreement.</p>
          {conflicts.map(({left,right,reason})=><div className="vade-card" key={left.id+right.id}>
            <strong>{reason}</strong>
            {[left,right].map((hit)=><button key={hit.id} className="block text-start py-2" onClick={()=>setInspect(hit)}>
              <span className="underline">{hit.bookTitle} · p. {hit.pageNumber}</span><br/><bdi>{hit.snippet}</bdi>
            </button>)}
          </div>)}
          </>}
        </WorkspaceSheet>}
        <div className="px-4 py-3 border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center gap-2.5 shrink-0">
          <Search
            className="w-4 h-4 text-slate-400 dark:text-slate-500 eink:text-black eink-dark:text-white shrink-0"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            enterKeyHint="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleSearchInputKeyDown}
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls="global-search-results-listbox"
            aria-activedescendant={
              results.length > 0 && results[activeResultIdx]
                ? `global-search-option-${activeResultIdx}`
                : undefined
            }
            placeholder="Search topics, notes, #tags, highlights, flashcards…"
            aria-label="Search across textbooks, study notes, annotations, and cards"
            data-testid="global-search-input"
            className="flex-1 min-w-0 bg-transparent text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400 focus:outline-hidden"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search query"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              className="vade-icon-btn !w-8 !h-8 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            aria-label="Close search"
            onClick={onClose}
            className="vade-btn-secondary !min-h-[34px] !px-3.5 !py-1 text-xs shrink-0"
          >
            Done
          </button>
        </div>

        {/* Category Filter Tabs + Reference Toggle */}
        <div className="px-4 py-2 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white flex flex-wrap items-center justify-between gap-2 bg-slate-50/70 dark:bg-[#0E1217]/70 eink:bg-white eink-dark:bg-black shrink-0">
          <div className="flex items-center gap-1 overflow-x-auto min-w-0 py-1">
            {FILTER_TABS.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[var(--vade-accent)] text-[var(--vade-on-accent)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black'
                      : 'text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-200/70 dark:hover:bg-[#1D252F]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {(filter === 'all' || filter === 'textbooks') && (
              <button
                type="button"
                aria-pressed={includeReferences}
                onClick={() => setIncludeReferences((v) => !v)}
                className="relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] px-3 py-1 rounded-lg text-[11px] font-medium text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-200/60 dark:hover:bg-[#1D252F] whitespace-nowrap"
              >
                {includeReferences ? 'Refs: Shown' : 'Refs: Hidden'}
              </button>
            )}

            {scanningPages && (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono-num text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white whitespace-nowrap shrink-0">
                <span className="h-2.5 w-2.5 rounded-full border-2 border-current border-t-transparent animate-spin" />
                <span>{scanProgressLabel ? `Scanning ${scanProgressLabel}…` : 'Scanning…'}</span>
              </span>
            )}
          </div>
        </div>

        {/* Autocomplete Suggestions */}
        {query.trim().length >= 2 && suggestions.length > 0 && (
          <div className="px-4 py-2 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white flex items-center gap-1.5 overflow-x-auto shrink-0">
            {suggestions.map((sug) => (
              <button
                key={`${sug.kind}_${sug.label}`}
                type="button"
                onClick={() => setQuery(sug.label)}
                className="relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] px-3 py-1 rounded-lg border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white text-[11px] font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1B232C] whitespace-nowrap shrink-0"
              >
                {sug.label}
              </button>
            ))}
          </div>
        )}

        {/* Typo Correction Notice */}
        {query.trim().length >= 2 && fuzzyCorrection && (
          <div className="px-4 py-2 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white bg-[var(--vade-accent-soft)] eink:bg-white eink-dark:bg-black text-xs text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white shrink-0">
            Showing closest match:{' '}
            <strong className="font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white">
              {fuzzyCorrection.corrected}
            </strong>{' '}
            <span className="text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
              (for &ldquo;{fuzzyCorrection.original}&rdquo;)
            </span>
          </div>
        )}

        {query.trim().length >= 2 && <div className="px-4 py-2 text-xs space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-[46%] min-w-[140px]">
              <VadeSelect
                aria-label="Clinical category"
                value={category}
                className="!min-h-[36px] !py-1.5 text-xs"
                options={[{value:'',label:'All categories'},...categories.map((c)=>({value:c,label:c}))]}
                onChange={setCategory}
              />
            </div>
            <span role="status">{results.length} results {question.intent && `· ${question.intent} first`}</span>
            {sources.length>0 && <button className="vade-choice" onClick={()=>setInspect(sources.find((r)=>r.id===active?.id) ?? sources[0])}>Check sources{conflicts.length ? ` ⚠ ${conflicts.length}` : ''}</button>}
          </div>
          {passage && passage.id === active?.id && <VadeDisclosure title={`Check indexed passage · p. ${active.pageNumber}${passage.ocr ? ' · OCR' : ''}`}>
            <p className="text-xs text-[var(--vade-ink-muted)]">Check the original PDF for context, units and extraction errors.</p>
            <p dir="auto" className="max-h-32 overflow-auto whitespace-pre-wrap text-xs">{passage.text}</p>
          </VadeDisclosure>}
        </div>}
        {/* Results List */}
        <div
          id="global-search-results-listbox"
          role="listbox"
          aria-label="Search results"
          data-vade-scroll-container="true"
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain divide-y divide-[var(--vade-border-subtle)] eink:divide-black eink-dark:divide-white/35"
        >
          {(filter === 'all' || filter === 'textbooks') &&
            (unindexedBooksCount > 0 || indexingActive) && (
              <div
                data-testid="global-search-unindexed-bar"
                className="px-4 py-2 bg-slate-50/90 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <span className="text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white min-w-0">
                  {indexingActive ? (
                    <span className="inline-flex items-center gap-2 font-mono-num">
                      <span className="h-3 w-3 rounded-full border-2 border-[var(--vade-accent)] eink:border-black eink-dark:border-white border-t-transparent animate-spin shrink-0" />
                      <span className="truncate">
                        {indexingProgressLabel || 'Indexing remaining textbooks…'}
                      </span>
                    </span>
                  ) : (
                    <>
                      <span className="font-mono-num font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white">
                        {unindexedBooksCount}
                      </span>{' '}
                      {unindexedBooksCount === 1 ? 'book' : 'books'} not yet indexed for instant search
                    </>
                  )}
                </span>
                {!indexingActive && onRequestIndexRemaining && (
                  <button
                    type="button"
                    data-testid="global-search-index-remaining-btn"
                    onClick={onRequestIndexRemaining}
                    className="vade-btn-secondary !min-h-[32px] !px-3 !py-1 !border-[var(--vade-accent-border)] text-xs font-semibold text-[var(--vade-accent-text)] shrink-0"
                  >
                    Index remaining
                  </button>
                )}
              </div>
            )}

          {query.trim().length < 2 ? (
            <div className="px-5 py-8 text-center space-y-2">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white">
                Search Across Your Library
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 max-w-md mx-auto leading-relaxed">
                Search across {books.length} textbook{books.length === 1 ? '' : 's'},{' '}
                {notesLoaded
                  ? `${studyNotes.length} study note${studyNotes.length === 1 ? '' : 's'}`
                  : 'study notes (loading…)'},{' '}
                {annotations.length} highlight{annotations.length === 1 ? '' : 's'}, and{' '}
                {cards.length} flashcard{cards.length === 1 ? '' : 's'} with UK/US spelling and typo tolerance.
              </p>
              <p className="text-[11px] font-mono-num text-slate-400 dark:text-slate-500 eink:text-neutral-700 eink-dark:text-neutral-400">
                Use <span className="font-semibold">#tag</span> to filter study notes ·{' '}
                <span className="hidden sm:inline">↑↓ &amp; Enter to open · Ctrl/Cmd+K anytime</span>
              </p>
            </div>
          ) : results.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white">
                {scanningPages ? 'Searching textbook pages…' : `No matches for "${query.trim()}"`}
              </p>
              {!scanningPages && (
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                  Try another clinical term, switch filters, or index textbooks for instant full-text lookup.
                </p>
              )}
            </div>
          ) : (
            results.map((item, idx) => {
              const isActive = idx === activeResultIdx;
              const source = books.find((b) => b.id === item.bookId);
              return (
                <button
                  key={item.id}
                  id={`global-search-option-${idx}`}
                  ref={(el) => {
                    resultButtonRefs.current[idx] = el;
                  }}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  data-active={isActive ? 'true' : 'false'}
                  data-testid={`global-search-result-${idx}`}
                  onMouseEnter={() => setActiveResultIdx(idx)}
                  onClick={() => handleSelectResult(item)}
                  className={`w-full px-4 py-3.5 text-start flex items-start gap-3 transition-colors group ${
                    isActive
                      ? 'bg-[var(--vade-accent-soft)] eink:bg-neutral-200 eink-dark:bg-neutral-900'
                      : 'hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900'
                  }`}
                >
                  <span className="mt-0.5 w-8 h-8 rounded-xl bg-[var(--vade-surface-elevated)] eink:bg-white eink:border eink:border-black eink-dark:bg-black eink-dark:border eink-dark:border-white flex items-center justify-center shrink-0">
                    {renderKindIcon(item.kind)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 min-w-0">
                      <p
                        dir="auto"
                        className={`text-sm font-medium truncate min-w-0 text-start ${
                          isActive
                            ? 'text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white'
                            : 'text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white group-hover:text-[var(--vade-accent-muted)]'
                        }`}
                      >
                        {item.title}
                      </p>
                      <span className="text-[11px] font-mono-num text-slate-400 dark:text-slate-500 eink:text-neutral-700 eink-dark:text-neutral-300 shrink-0">
                        {item.kind === 'study_note'
                          ? renderKindLabel(item.kind)
                          : `${renderKindLabel(item.kind)} · p. ${item.pageNumber}`}
                      </span>
                    </div>
                    <p
                      dir="auto"
                      className="mt-0.5 text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200 line-clamp-2 leading-relaxed break-words text-start"
                    >
                      {item.snippet}
                    </p>
                    <p
                      dir="auto"
                      className="mt-1 text-[11px] text-slate-400 dark:text-slate-500 eink:text-neutral-700 eink-dark:text-neutral-400 truncate text-start"
                    >
                      {item.category} · {item.bookTitle}
                      {source && ` · ${[source.bookInfo?.edition,findTopicForPage(source.topics,item.pageNumber)?.title,'Open PDF to verify'].filter(Boolean).join(' · ')}`}
                    </p>
                  </div>
                  <ArrowRight
                    className={`w-4 h-4 mt-1 shrink-0 transition-transform ${
                      isActive
                        ? 'text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white translate-x-0.5'
                        : 'text-slate-300 dark:text-slate-600 eink:text-black eink-dark:text-white group-hover:text-[var(--vade-accent-muted)]'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
