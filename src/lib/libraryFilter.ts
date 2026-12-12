import type { TextbookMeta } from '../types/vade';

export interface LibraryFacetFilter {
  kind: 'all' | 'subject' | 'rotation' | 'unindexed';
  value: string;
}

export interface LibraryFilterFacets {
  subjects: Array<{ label: string; count: number }>;
  rotations: Array<{ label: string; count: number }>;
  unindexedCount: number;
}

export const ALL_LIBRARY_FILTER: LibraryFacetFilter = { kind: 'all', value: '' };

export function countUnindexedBooks(
  books: TextbookMeta[],
  indexedCountsByBook: Record<string, number>
): number {
  let count = 0;
  for (const book of books) {
    const indexed = indexedCountsByBook[book.id] ?? book.indexedPageCount ?? 0;
    if (indexed < Math.max(1, book.totalPages)) {
      count++;
    }
  }
  return count;
}

export function collectLibraryFilterFacets(
  books: TextbookMeta[],
  indexedCountsByBook: Record<string, number>
): LibraryFilterFacets {
  const subjectCounts = new Map<string, { label: string; count: number }>();
  const rotationCounts = new Map<string, { label: string; count: number }>();

  for (const book of books) {
    const seenSub = new Set<string>();
    for (const raw of book.subjects ?? []) {
      const label = raw.trim();
      if (!label) continue;
      const key = label.toLowerCase();
      if (seenSub.has(key)) continue;
      seenSub.add(key);
      const prev = subjectCounts.get(key);
      subjectCounts.set(key, { label: prev?.label ?? label, count: (prev?.count ?? 0) + 1 });
    }

    const seenRot = new Set<string>();
    for (const raw of book.rotationTags ?? []) {
      const label = raw.trim();
      if (!label) continue;
      const key = label.toLowerCase();
      if (seenRot.has(key)) continue;
      seenRot.add(key);
      const prev = rotationCounts.get(key);
      rotationCounts.set(key, { label: prev?.label ?? label, count: (prev?.count ?? 0) + 1 });
    }
  }

  const sortByCountThenLabel = (
    a: { label: string; count: number },
    b: { label: string; count: number }
  ) => b.count - a.count || a.label.localeCompare(b.label);

  return {
    subjects: Array.from(subjectCounts.values()).sort(sortByCountThenLabel),
    rotations: Array.from(rotationCounts.values()).sort(sortByCountThenLabel),
    unindexedCount: countUnindexedBooks(books, indexedCountsByBook),
  };
}

export function filterLibraryBooks(
  books: TextbookMeta[],
  rawQuery: string,
  facetFilter: LibraryFacetFilter,
  indexedCountsByBook: Record<string, number> = {}
): TextbookMeta[] {
  const q = rawQuery.trim().toLowerCase();
  const targetVal = facetFilter.value.trim().toLowerCase();

  return books.filter((book) => {
    if (facetFilter.kind === 'subject' && targetVal) {
      const hasSubject = (book.subjects ?? []).some((s) => s.trim().toLowerCase() === targetVal);
      if (!hasSubject) return false;
    } else if (facetFilter.kind === 'rotation' && targetVal) {
      const hasRotation = (book.rotationTags ?? []).some(
        (t) => t.trim().toLowerCase() === targetVal
      );
      if (!hasRotation) return false;
    } else if (facetFilter.kind === 'unindexed') {
      const indexed = indexedCountsByBook[book.id] ?? book.indexedPageCount ?? 0;
      if (indexed >= Math.max(1, book.totalPages)) return false;
    }

    if (!q) return true;
    return (
      book.title.toLowerCase().includes(q) ||
      book.fileName.toLowerCase().includes(q) ||
      (book.bookInfo?.authors?.some((author) => author.toLowerCase().includes(q)) ?? false) ||
      (book.bookInfo?.edition?.toLowerCase().includes(q) ?? false) ||
      (book.subjects?.some((subject) => subject.toLowerCase().includes(q)) ?? false) ||
      (book.rotationTags?.some((tag) => tag.toLowerCase().includes(q)) ?? false)
    );
  });
}
