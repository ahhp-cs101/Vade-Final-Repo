/**
 * Lightweight IndexedDB Inverted BM25 Full-Text Search Backend.
 *
 * Runs inside the dedicated Web Worker (off the main UI thread) or in-process as fallback.
 * Reads only posting lists for query tokens and fetches only top-K matching pages—zero
 * clinical fact extraction, zero ontology overhead.
 */

import {
  applyPageLengthsToBookMeta,
  buildAutocompleteSuggestions,
  buildBm25Snippet,
  createEmptyIndexMeta,
  POSTING_FLAG_HEADING_HIT,
  POSTING_FLAG_REFERENCE_PAGE,
  prepareBm25QueryPlan,
  scorePostingsBM25,
  tokenizePageForInvertedIndex,
  type AutocompleteSuggestion,
  type Bm25SearchHit,
  type Bm25SearchResponse,
  type CompactPosting,
  type IntelligenceEngineStatus,
  type InvertedIndexMeta,
  type InvertedPostingRecord,
  type SearchBackendAdapter,
} from './invertedSearchEngine';
import {
  buildPageTextEntryId,
  type IndexedPageTextEntry,
} from './searchIndexEngine';
import {
  STORE_CONCEPT_FACTS,
  STORE_INDEX_META,
  STORE_INVERTED_POSTINGS,
  STORE_PAGE_TEXT,
  openDb,
  txPromise,
  writeTransaction,
} from './workspaceDb';

const BACKFILL_BATCH_SIZE = 120;
const REVISION_KEY = 'bm25_revision';

export class IdbInvertedBackend implements SearchBackendAdapter {
  public readonly backendId: 'worker-idb-bm25' | 'main-idb-bm25';
  private metaCache?: { revision: string; meta: InvertedIndexMeta };
  private backfilling = false;
  private backfillProcessedPages = 0;
  private backfillTotalPages = 0;
  private onStatusChange?: (status: IntelligenceEngineStatus) => void;

  constructor(
    mode: 'worker-idb-bm25' | 'main-idb-bm25',
    onStatusChange?: (status: IntelligenceEngineStatus) => void
  ) {
    this.backendId = mode;
    this.onStatusChange = onStatusChange;
  }

  private async loadMeta(): Promise<InvertedIndexMeta> {
    // Workers and other tabs may have committed since our last query. Check a
    // small record before reusing the potentially large vocabulary.
    const revision = await txPromise<{ value: string } | undefined>(
      STORE_INDEX_META, 'readonly', (store) => store.get(REVISION_KEY)
    );
    if (this.metaCache && revision?.value === this.metaCache.revision) return this.metaCache.meta;
    const loaded = await txPromise<InvertedIndexMeta | undefined>(
      STORE_INDEX_META, 'readonly', (store) => store.get('global')
    );
    const meta = loaded?.schemaVersion === 4 ? loaded : createEmptyIndexMeta();
    if (revision) this.metaCache = { revision: revision.value, meta };
    return meta;
  }

  private async emitStatus(): Promise<IntelligenceEngineStatus> {
    const status = await this.getStatus();
    this.onStatusChange?.(status);
    return status;
  }

  public async getStatus(): Promise<IntelligenceEngineStatus> {
    const meta = await this.loadMeta();
    const booksEntries = Object.values(meta.books);
    const tokenizedPages = booksEntries.reduce((sum, b) => sum + b.tokenizedPageCount, 0);
    return {
      backend: this.backendId,
      ready: true,
      backfilling: this.backfilling,
      backfillProcessedPages: this.backfillProcessedPages,
      backfillTotalPages: this.backfillTotalPages,
      tokenizedPages,
      uniqueTerms: Object.keys(meta.vocabDf).length,
      indexedBooksCount: booksEntries.filter((b) => b.tokenizedPageCount > 0).length,
    };
  }

  // Read the latest metadata inside the write transaction. Concurrent workers
  // must allocate distinct slots and never publish counts from an aborted write.
  private async updateIndex(enqueue: (tx: IDBTransaction, meta: InvertedIndexMeta) => void) {
    const db = await openDb();
    let next!: InvertedIndexMeta;
    const revision = `${Date.now()}:${Math.random()}`;
    await writeTransaction(db, [STORE_INVERTED_POSTINGS, STORE_INDEX_META], (tx) => {
      const request = tx.objectStore(STORE_INDEX_META).get('global');
      request.onsuccess = () => {
        next = request.result?.schemaVersion === 4 ? request.result : createEmptyIndexMeta();
        enqueue(tx, next);
        tx.objectStore(STORE_INDEX_META).put({ id: REVISION_KEY, value: revision });
      };
    });
    this.metaCache = { revision, meta: next };
  }

  private prunePostings(
    tx: IDBTransaction, meta: InvertedIndexMeta, slot: number, done: () => void,
    pages?: ReadonlySet<number>
  ) {
    const req = tx.objectStore(STORE_INVERTED_POSTINGS).openCursor();
    req.onsuccess = () => {
      const cursor = req.result;
      if (!cursor) return done();
      const rec = cursor.value as InvertedPostingRecord;
      const next = rec.postings.filter((p) => p[0] !== slot || (pages && !pages.has(p[1])));
      if (!next.length) {
        cursor.delete();
        delete meta.vocabDf[rec.token];
      } else if (next.length !== rec.postings.length) {
        cursor.update({ token: rec.token, postings: next } satisfies InvertedPostingRecord);
        meta.vocabDf[rec.token] = next.length;
      }
      cursor.continue();
    };
  }

  public async indexPagesBatch(
    bookId: string,
    _bookTitle: string,
    entries: IndexedPageTextEntry[]
  ): Promise<void> {
    if (entries.length === 0) return;
    const dedupedByPage = new Map<number, IndexedPageTextEntry>();
    for (const entry of entries) {
      if (!entry || entry.pageNumber < 1) continue;
      dedupedByPage.set(entry.pageNumber, entry);
    }
    if (dedupedByPage.size === 0) return;

    const batchPostings = new Map<string, CompactPosting[]>();
    const touchedPages = new Set<number>();
    const batchPageLengths = new Map<number, number>();

    for (const entry of dedupedByPage.values()) {
      touchedPages.add(entry.pageNumber);
      const out = tokenizePageForInvertedIndex(entry);
      batchPageLengths.set(entry.pageNumber, out.docLength);

      for (const [token, tf] of out.termFreqs.entries()) {
        const flags = out.flags | (out.headingTokens.has(token) ? POSTING_FLAG_HEADING_HIT : 0);
        let list = batchPostings.get(token);
        if (!list) {
          list = [];
          batchPostings.set(token, list);
        }
        list.push([0, entry.pageNumber, tf, flags]);
      }
    }

    const tokensToUpdate = Array.from(batchPostings.keys());

    await this.updateIndex((tx, meta) => {
      const bookMeta = meta.books[bookId] ??= {
        bookId,
        slot: meta.nextBookSlot++,
        tokenizedPageCount: 0,
        totalTokenLength: 0,
        updatedAt: Date.now(),
        pageLengths: {},
      };
      const bookSlot = bookMeta.slot;
      const postStore = tx.objectStore(STORE_INVERTED_POSTINGS);
      const metaStore = tx.objectStore(STORE_INDEX_META);

      const { overwrittenPages } = applyPageLengthsToBookMeta(meta, bookMeta, batchPageLengths);
      const addPostings = () => {
        let pending = tokensToUpdate.length;
        if (!pending) return void metaStore.put(meta);
        for (const token of tokensToUpdate) {
          const req = postStore.get(token);
          req.onsuccess = () => {
            const existing = (req.result as InvertedPostingRecord | undefined)?.postings ?? [];
            const incoming = batchPostings.get(token)!;

            const filtered = existing.filter(
              (p) => !(p[0] === bookSlot && touchedPages.has(p[1]))
            );
            for (const p of incoming) {
              p[0] = bookSlot;
              filtered.push(p);
            }

            postStore.put({ token, postings: filtered } satisfies InvertedPostingRecord);
            meta.vocabDf[token] = filtered.length;

            pending -= 1;
            if (pending === 0) {
              metaStore.put(meta);
            }
          };
        }
      };
      // A replacement can remove terms entirely, including when the page becomes blank.
      if (overwrittenPages.size) this.prunePostings(tx, meta, bookSlot, addPostings, overwrittenPages);
      else addPostings();
    });
  }

  public async syncBackfill(
    books: Array<{ id: string; title: string }>
  ): Promise<IntelligenceEngineStatus> {
    if (this.backfilling) {
      return this.getStatus();
    }

    const db = await openDb();
    const meta = await this.loadMeta();
    const titleById = new Map(books.map((b) => [b.id, b.title]));

    const rawCounts = await new Promise<Record<string, number>>((resolve, reject) => {
      const counts: Record<string, number> = {};
      const tx = db.transaction(STORE_PAGE_TEXT, 'readonly');
      const idx = tx.objectStore(STORE_PAGE_TEXT).index('by_book');
      const req = idx.openKeyCursor();
      req.onsuccess = () => {
        const cursor = req.result;
        if (cursor) {
          const bid = String(cursor.key);
          counts[bid] = (counts[bid] ?? 0) + 1;
          cursor.continue();
        }
      };
      tx.oncomplete = () => resolve(counts);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error ?? new Error('Page count aborted'));
    });

    const booksToBackfill: Array<{ bookId: string; rawCount: number }> = [];
    let totalToProcess = 0;

    for (const [bookId, rawCount] of Object.entries(rawCounts)) {
      if (rawCount <= 0) continue;
      const bm = meta.books[bookId];
      if (!bm || bm.tokenizedPageCount < rawCount) {
        booksToBackfill.push({ bookId, rawCount });
        totalToProcess += rawCount;
      }
    }

    if (booksToBackfill.length === 0) {
      return this.emitStatus();
    }

    this.backfilling = true;
    this.backfillProcessedPages = 0;
    this.backfillTotalPages = totalToProcess;
    await this.emitStatus();

    try {
      for (const { bookId } of booksToBackfill) {
        const bookTitle = titleById.get(bookId) ?? 'Textbook';
        if (meta.books[bookId]?.tokenizedPageCount) {
          await this.removeBook(bookId);
        }

        let batch: IndexedPageTextEntry[] = [];
        let lastKey: IDBValidKey | undefined;
        let hasMore = true;

        while (hasMore) {
          const chunk = await this.readPageChunkForBook(bookId, lastKey, BACKFILL_BATCH_SIZE);
          batch = chunk.entries;
          lastKey = chunk.lastPrimaryKey;
          hasMore = chunk.hasMore;

          if (batch.length > 0) {
            await this.indexPagesBatch(bookId, bookTitle, batch);
            this.backfillProcessedPages += batch.length;
            await this.emitStatus();
            await new Promise((r) => setTimeout(r, 0));
          }
        }
      }
    } finally {
      this.backfilling = false;
      this.backfillProcessedPages = 0;
      this.backfillTotalPages = 0;
    }

    return this.emitStatus();
  }

  private async readPageChunkForBook(
    bookId: string,
    afterPrimaryKey: IDBValidKey | undefined,
    limit: number
  ): Promise<{
    entries: IndexedPageTextEntry[];
    lastPrimaryKey?: IDBValidKey;
    hasMore: boolean;
  }> {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const entries: IndexedPageTextEntry[] = [];
      let lastPrimaryKey: IDBValidKey | undefined;
      let hasMore = false;

      const tx = db.transaction(STORE_PAGE_TEXT, 'readonly');
      const idx = tx.objectStore(STORE_PAGE_TEXT).index('by_book');
      const req = idx.openCursor(IDBKeyRange.only(bookId));

      req.onsuccess = () => {
        const cursor = req.result;
        if (!cursor) {
          resolve({ entries, lastPrimaryKey, hasMore: false });
          return;
        }
        if (afterPrimaryKey !== undefined && indexedDB.cmp(cursor.primaryKey, afterPrimaryKey) <= 0) {
          cursor.continue();
          return;
        }
        if (entries.length >= limit) {
          hasMore = true;
          resolve({ entries, lastPrimaryKey, hasMore });
          return;
        }
        entries.push(cursor.value as IndexedPageTextEntry);
        lastPrimaryKey = cursor.primaryKey;
        cursor.continue();
      };
      req.onerror = () => reject(req.error);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error ?? new Error('Page scan aborted'));
    });
  }

  public async removeBook(bookId: string): Promise<void> {
    await this.updateIndex((tx, meta) => {
      const bookMeta = meta.books[bookId];
      if (!bookMeta) return;
      this.prunePostings(tx, meta, bookMeta.slot, () => {
        meta.totalDocs = Math.max(0, meta.totalDocs - bookMeta.tokenizedPageCount);
        meta.totalTokenLength = Math.max(0, meta.totalTokenLength - bookMeta.totalTokenLength);
        delete meta.books[bookId];
        tx.objectStore(STORE_INDEX_META).put(meta);
      });
    });
    await this.emitStatus();
  }

  public async clearAll(): Promise<void> {
    const db = await openDb();
    await writeTransaction(db, [STORE_INVERTED_POSTINGS, STORE_INDEX_META, STORE_CONCEPT_FACTS], (tx) => {
      tx.objectStore(STORE_INVERTED_POSTINGS).clear();
      tx.objectStore(STORE_INDEX_META).delete('global');
      tx.objectStore(STORE_INDEX_META).delete(REVISION_KEY);
      tx.objectStore(STORE_CONCEPT_FACTS).clear();
    });
    this.metaCache = undefined;
    await this.emitStatus();
  }

  public async autocomplete(prefix: string, limit = 7): Promise<AutocompleteSuggestion[]> {
    const meta = await this.loadMeta();
    return buildAutocompleteSuggestions(prefix, meta.vocabDf, limit);
  }

  public async searchBM25(params: {
    query: string;
    books: Array<{ id: string; title: string }>;
    scopeBookIds?: string[];
    excludeBookId?: string;
    includeReferences?: boolean;
    limit?: number;
  }): Promise<Bm25SearchResponse> {
    const start = performance.now();
    const meta = await this.loadMeta();
    const plan = prepareBm25QueryPlan(params.query, meta.vocabDf);

    if (plan.queryTokenWeights.length === 0 || meta.totalDocs === 0) {
      return {
        query: params.query,
        hits: [],
        totalMatchedDocs: 0,
        latencyMs: Math.max(0.1, Number((performance.now() - start).toFixed(1))),
        fuzzyCorrections: plan.fuzzyCorrections,
        backend: this.backendId,
      };
    }

    const db = await openDb();
    const postingsByToken = await new Promise<Record<string, CompactPosting[]>>(
      (resolve, reject) => {
        const out: Record<string, CompactPosting[]> = {};
        const tx = db.transaction(STORE_INVERTED_POSTINGS, 'readonly');
        const store = tx.objectStore(STORE_INVERTED_POSTINGS);
        for (const q of plan.queryTokenWeights) {
          const req = store.get(q.token);
          req.onsuccess = () => {
            const rec = req.result as InvertedPostingRecord | undefined;
            if (rec?.postings) {
              out[q.token] = rec.postings;
            }
          };
        }
        tx.oncomplete = () => resolve(out);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error ?? new Error('Postings read aborted'));
      }
    );

    const bookBySlot = new Map<number, { id: string; title: string }>();
    const titleById = new Map(params.books.map((b) => [b.id, b.title]));
    for (const [bookId, bm] of Object.entries(meta.books)) {
      bookBySlot.set(bm.slot, { id: bookId, title: titleById.get(bookId) ?? bookId });
    }

    let allowedBookSlots: Set<number> | undefined;
    if (params.scopeBookIds && params.scopeBookIds.length > 0) {
      allowedBookSlots = new Set<number>();
      for (const bid of params.scopeBookIds) {
        const slot = meta.books[bid]?.slot;
        if (slot !== undefined) allowedBookSlots.add(slot);
      }
    }

    const excludedBookSlot = params.excludeBookId
      ? meta.books[params.excludeBookId]?.slot
      : undefined;

    const { ranked, totalMatchedDocs } = scorePostingsBM25({
      queryTokenWeights: plan.queryTokenWeights,
      postingsByToken,
      totalDocs: meta.totalDocs,
      allowedBookSlots,
      excludedBookSlot,
      includeReferences: params.includeReferences ?? false,
      limit: params.limit ?? 30,
    });

    const pageIdsToFetch = ranked.map((r) => {
      const book = bookBySlot.get(r.bookSlot);
      return buildPageTextEntryId(book?.id ?? '', r.pageNumber);
    });

    const pagesById = await new Promise<Record<string, IndexedPageTextEntry>>(
      (resolve, reject) => {
        const out: Record<string, IndexedPageTextEntry> = {};
        if (pageIdsToFetch.length === 0) {
          resolve(out);
          return;
        }
        const tx = db.transaction(STORE_PAGE_TEXT, 'readonly');
        const store = tx.objectStore(STORE_PAGE_TEXT);
        for (const id of pageIdsToFetch) {
          const req = store.get(id);
          req.onsuccess = () => {
            if (req.result) out[id] = req.result as IndexedPageTextEntry;
          };
        }
        tx.oncomplete = () => resolve(out);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error ?? new Error('Page read aborted'));
      }
    );

    const hits: Bm25SearchHit[] = ranked.map((r) => {
      const book = bookBySlot.get(r.bookSlot) ?? { id: 'unknown', title: 'Textbook' };
      const pageId = buildPageTextEntryId(book.id, r.pageNumber);
      const page = pagesById[pageId];
      return {
        bookId: book.id,
        bookTitle: book.title,
        pageNumber: r.pageNumber,
        score: r.score,
        matchedTerms: r.matchedTerms,
        snippet: buildBm25Snippet(page?.text ?? '', r.matchedTerms, params.query),
        isReferencePage: (r.flags & POSTING_FLAG_REFERENCE_PAGE) !== 0,
      };
    });

    return {
      query: params.query,
      hits,
      totalMatchedDocs,
      latencyMs: Math.max(0.1, Number((performance.now() - start).toFixed(1))),
      fuzzyCorrections: plan.fuzzyCorrections,
      backend: this.backendId,
    };
  }
}
