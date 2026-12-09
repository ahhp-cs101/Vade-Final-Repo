import type { BookBookmark, BookBookmarkCategory, TextbookMeta } from '../types/vade';

export const BOOKMARK_CATEGORY_META: Record<
  BookBookmarkCategory,
  {
    label: string;
    shortLabel: string;
    placeholder: string;
  }
> = {
  dosing: {
    label: 'Dosing Table',
    shortLabel: 'Dosing',
    placeholder: 'e.g., Sugammadex reversal dosing',
  },
  crisis: {
    label: 'Crisis Protocol',
    shortLabel: 'Crisis',
    placeholder: 'e.g., Malignant Hyperthermia dantrolene protocol',
  },
  table: {
    label: 'Reference Table',
    shortLabel: 'Table',
    placeholder: 'e.g., Difficult airway algorithm',
  },
  general: {
    label: 'Quick Bookmark',
    shortLabel: 'Pin',
    placeholder: 'e.g., Key chapter summary',
  },
};

export function sortBookmarks(bookmarks: BookBookmark[]): BookBookmark[] {
  return [...bookmarks].sort((a, b) => {
    const folderRankA = a.isFolder ? 0 : 1;
    const folderRankB = b.isFolder ? 0 : 1;
    if (folderRankA !== folderRankB) {
      return folderRankA - folderRankB;
    }
    if (a.isFolder && b.isFolder) {
      return a.label.localeCompare(b.label) || b.createdAt - a.createdAt;
    }
    return a.pageNumber - b.pageNumber || b.createdAt - a.createdAt;
  });
}

export function findBookmarkForPage(
  bookmarks: BookBookmark[] | undefined,
  pageNumber: number
): BookBookmark | undefined {
  return bookmarks?.find((b) => !b.isFolder && b.pageNumber === pageNumber);
}

export function getBookmarkAncestorIds(
  bookmarkId: string | undefined,
  byId: Map<string, BookBookmark>
): string[] {
  if (!bookmarkId) return [];
  const ancestors: string[] = [];
  const seen = new Set<string>([bookmarkId]);
  let cur = byId.get(bookmarkId)?.parentId;
  while (cur && !seen.has(cur)) {
    seen.add(cur);
    if (byId.has(cur)) {
      ancestors.push(cur);
      cur = byId.get(cur)?.parentId;
    } else {
      break;
    }
  }
  return ancestors;
}

export function wouldCreateBookmarkCycle(
  bookmarks: ReadonlyArray<BookBookmark>,
  bookmarkId: string,
  candidateParentId: string | undefined
): boolean {
  if (!candidateParentId) return false;
  if (candidateParentId === bookmarkId) return true;
  const byId = new Map(bookmarks.map((b) => [b.id, b]));
  const ancestors = getBookmarkAncestorIds(candidateParentId, byId);
  return ancestors.includes(bookmarkId);
}

export function addOrUpdateBookmark(
  existing: BookBookmark[] | undefined,
  input: {
    pageNumber: number;
    label: string;
    category: BookBookmarkCategory;
    id?: string;
    parentId?: string;
    isFolder?: boolean;
    createNew?: boolean;
    nowMs?: number;
  }
): BookBookmark[] {
  const list = existing ? [...existing] : [];
  const isFolder = Boolean(input.isFolder);
  const safePage = isFolder ? 0 : Math.max(1, Math.round(input.pageNumber));
  const cleanLabel =
    input.label.trim() || (isFolder ? 'New Folder' : `Page ${safePage}`);
  const now = input.nowMs ?? Date.now();
  const validParentId =
    input.parentId &&
    input.parentId !== input.id &&
    list.some((b) => b.id === input.parentId) &&
    (!input.id || !wouldCreateBookmarkCycle(list, input.id, input.parentId))
      ? input.parentId
      : undefined;

  if (input.id) {
    const idx = list.findIndex((b) => b.id === input.id);
    if (idx >= 0) {
      list[idx] = {
        ...list[idx],
        pageNumber: safePage,
        label: cleanLabel,
        category: input.category,
        ...(validParentId ? { parentId: validParentId } : { parentId: undefined }),
        ...(isFolder ? { isFolder: true } : { isFolder: undefined }),
      };
      return sortBookmarks(list);
    }
  }

  // Update in place only when pinning a root-level (or same-parent) non-folder page unless createNew is set
  if (!isFolder && !input.createNew) {
    const samePageIdx = list.findIndex(
      (b) =>
        !b.isFolder &&
        b.pageNumber === safePage &&
        (b.parentId ?? undefined) === (validParentId ?? undefined)
    );
    if (samePageIdx >= 0) {
      list[samePageIdx] = {
        ...list[samePageIdx],
        label: cleanLabel,
        category: input.category,
      };
      return sortBookmarks(list);
    }
  }

  const created: BookBookmark = {
    id: `${isFolder ? 'bmf' : 'bm'}_${safePage}_${now}_${Math.random().toString(36).slice(2, 6)}`,
    pageNumber: safePage,
    label: cleanLabel,
    category: input.category,
    createdAt: now,
    ...(validParentId ? { parentId: validParentId } : {}),
    ...(isFolder ? { isFolder: true } : {}),
  };
  list.push(created);
  return sortBookmarks(list);
}

export function createBookmarkFolder(
  existing: BookBookmark[] | undefined,
  input: {
    label: string;
    category?: BookBookmarkCategory;
    parentId?: string;
    nowMs?: number;
  }
): BookBookmark[] {
  return addOrUpdateBookmark(existing, {
    pageNumber: 0,
    label: input.label,
    category: input.category ?? 'general',
    parentId: input.parentId,
    isFolder: true,
    createNew: true,
    nowMs: input.nowMs,
  });
}

export function moveBookmarkToParent(
  existing: BookBookmark[] | undefined,
  bookmarkId: string,
  nextParentId: string | undefined
): BookBookmark[] {
  if (!existing || existing.length === 0) return [];
  if (wouldCreateBookmarkCycle(existing, bookmarkId, nextParentId)) {
    return existing;
  }
  const hasParent = nextParentId ? existing.some((b) => b.id === nextParentId) : false;
  const resolvedParent = hasParent ? nextParentId : undefined;
  return sortBookmarks(
    existing.map((b) =>
      b.id === bookmarkId
        ? {
            ...b,
            ...(resolvedParent ? { parentId: resolvedParent } : { parentId: undefined }),
          }
        : b
    )
  );
}

export function removeBookmark(
  existing: BookBookmark[] | undefined,
  bookmarkId: string,
  options?: { cascade?: boolean }
): BookBookmark[] {
  if (!existing || existing.length === 0) return [];
  const target = existing.find((b) => b.id === bookmarkId);
  if (!target) return existing;

  const shouldCascade = options?.cascade ?? Boolean(target.isFolder);
  if (shouldCascade) {
    const toRemove = new Set<string>([bookmarkId]);
    let changed = true;
    while (changed) {
      changed = false;
      for (const bm of existing) {
        if (bm.parentId && toRemove.has(bm.parentId) && !toRemove.has(bm.id)) {
          toRemove.add(bm.id);
          changed = true;
        }
      }
    }
    return existing.filter((b) => !toRemove.has(b.id));
  }

  // Reparent direct children to the removed bookmark's parent so pinned child pages are never orphaned
  const fallbackParentId = target.parentId;
  return existing
    .filter((b) => b.id !== bookmarkId)
    .map((b) =>
      b.parentId === bookmarkId
        ? {
            ...b,
            ...(fallbackParentId ? { parentId: fallbackParentId } : { parentId: undefined }),
          }
        : b
    );
}

export interface BookmarkTreeIndex {
  byId: Map<string, BookBookmark>;
  childrenByParent: Map<string, BookBookmark[]>;
  roots: BookBookmark[];
  descendantCountByParent: Map<string, number>;
  anyNested: boolean;
}

export interface VisibleBookmarkRow {
  bookmark: BookBookmark;
  depth: number;
  hasChildren: boolean;
  isExpanded: boolean;
  descendantCount: number;
  firstTargetPage: number | null;
}

export function buildBookmarkTreeIndex(bookmarks: ReadonlyArray<BookBookmark>): BookmarkTreeIndex {
  const sorted = sortBookmarks([...bookmarks]);
  const byId = new Map<string, BookBookmark>();
  for (const bm of sorted) {
    byId.set(bm.id, bm);
  }

  const childrenByParent = new Map<string, BookBookmark[]>();
  const roots: BookBookmark[] = [];

  for (const bm of sorted) {
    if (
      bm.parentId &&
      byId.has(bm.parentId) &&
      bm.parentId !== bm.id &&
      !wouldCreateBookmarkCycle(sorted, bm.id, bm.parentId)
    ) {
      const list = childrenByParent.get(bm.parentId);
      if (list) list.push(bm);
      else childrenByParent.set(bm.parentId, [bm]);
    } else {
      roots.push(bm);
    }
  }

  const descendantCountByParent = new Map<string, number>();
  const countDescendants = (id: string, seen: Set<string>): number => {
    const cached = descendantCountByParent.get(id);
    if (cached !== undefined) return cached;
    if (seen.has(id)) return 0;
    seen.add(id);
    const children = childrenByParent.get(id) ?? [];
    let count = children.length;
    for (const c of children) {
      count += countDescendants(c.id, seen);
    }
    descendantCountByParent.set(id, count);
    return count;
  };

  for (const bm of sorted) {
    if (childrenByParent.has(bm.id)) {
      countDescendants(bm.id, new Set<string>());
    }
  }

  return {
    byId,
    childrenByParent,
    roots,
    descendantCountByParent,
    anyNested: childrenByParent.size > 0 || sorted.some((b) => Boolean(b.isFolder)),
  };
}

export function computeVisibleBookmarkRows(
  index: BookmarkTreeIndex,
  expandedParentIds: Set<string>,
  filterCategory: 'all' | BookBookmarkCategory,
  searchQuery = ''
): VisibleBookmarkRow[] {
  const q = searchQuery.trim().toLowerCase();
  const isFiltering = filterCategory !== 'all' || q.length > 0;

  let includedIds: Set<string> | null = null;
  if (isFiltering) {
    includedIds = new Set<string>();
    for (const bm of index.byId.values()) {
      const matchesCategory = filterCategory === 'all' || bm.category === filterCategory;
      const matchesQuery =
        q.length === 0 ||
        bm.label.toLowerCase().includes(q) ||
        (bm.pageNumber > 0 && String(bm.pageNumber).includes(q));
      if (matchesCategory && matchesQuery) {
        includedIds.add(bm.id);
        for (const ancId of getBookmarkAncestorIds(bm.id, index.byId)) {
          includedIds.add(ancId);
        }
      }
    }
  }

  const findFirstPage = (bm: BookBookmark, seen = new Set<string>()): number | null => {
    if (!bm.isFolder && bm.pageNumber >= 1) return bm.pageNumber;
    if (seen.has(bm.id)) return null;
    seen.add(bm.id);
    const children = index.childrenByParent.get(bm.id) ?? [];
    for (const child of children) {
      const pg = findFirstPage(child, seen);
      if (pg !== null) return pg;
    }
    return null;
  };

  const rows: VisibleBookmarkRow[] = [];
  const visited = new Set<string>();

  const walk = (nodes: BookBookmark[], depth: number) => {
    for (const bm of nodes) {
      if (visited.has(bm.id)) continue;
      if (includedIds && !includedIds.has(bm.id)) continue;
      visited.add(bm.id);

      const allChildren = index.childrenByParent.get(bm.id) ?? [];
      const visibleChildren = includedIds
        ? allChildren.filter((c) => includedIds!.has(c.id))
        : allChildren;
      const hasChildren = allChildren.length > 0;
      const isExpanded = isFiltering
        ? visibleChildren.length > 0
        : hasChildren && expandedParentIds.has(bm.id);

      rows.push({
        bookmark: bm,
        depth,
        hasChildren,
        isExpanded,
        descendantCount: index.descendantCountByParent.get(bm.id) ?? 0,
        firstTargetPage: findFirstPage(bm),
      });

      if (isExpanded && visibleChildren.length > 0) {
        walk(visibleChildren, depth + 1);
      }
    }
  };

  walk(index.roots, 0);
  return rows;
}

export function mergeBookBookmarks(
  existing: BookBookmark[] | undefined,
  incoming: BookBookmark[] | undefined
): BookBookmark[] {
  const byId = new Map<string, BookBookmark>();
  const bySignature = new Set<string>();
  const sigOf = (bm: BookBookmark) =>
    bm.isFolder
      ? `folder::${bm.parentId ?? ''}::${bm.label.toLowerCase()}`
      : `${bm.pageNumber}::${bm.label.toLowerCase()}`;

  for (const bm of existing ?? []) {
    byId.set(bm.id, bm);
    bySignature.add(sigOf(bm));
  }
  for (const bm of incoming ?? []) {
    const sig = sigOf(bm);
    if (!byId.has(bm.id) && !bySignature.has(sig)) {
      byId.set(bm.id, bm);
      bySignature.add(sig);
    }
  }
  return sortBookmarks(Array.from(byId.values()));
}

export function applyBookmarksToBook(
  book: TextbookMeta,
  bookmarks: BookBookmark[]
): TextbookMeta {
  return {
    ...book,
    bookmarks: bookmarks.length > 0 ? sortBookmarks(bookmarks) : undefined,
  };
}
