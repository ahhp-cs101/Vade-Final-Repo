// src/lib/readerBookmarks.ts
var BOOKMARK_CATEGORY_META = {
	dosing: {
		label: "Dosing Table",
		shortLabel: "Dosing",
		placeholder: "e.g., Sugammadex reversal dosing"
	},
	crisis: {
		label: "Crisis Protocol",
		shortLabel: "Crisis",
		placeholder: "e.g., Malignant Hyperthermia dantrolene protocol"
	},
	table: {
		label: "Reference Table",
		shortLabel: "Table",
		placeholder: "e.g., Difficult airway algorithm"
	},
	general: {
		label: "Quick Bookmark",
		shortLabel: "Pin",
		placeholder: "e.g., Key chapter summary"
	}
};
function sortBookmarks(bookmarks) {
	return [...bookmarks].sort((a, b) => {
		const folderRankA = a.isFolder ? 0 : 1;
		const folderRankB = b.isFolder ? 0 : 1;
		if (folderRankA !== folderRankB) return folderRankA - folderRankB;
		if (a.isFolder && b.isFolder) return a.label.localeCompare(b.label) || b.createdAt - a.createdAt;
		return a.pageNumber - b.pageNumber || b.createdAt - a.createdAt;
	});
}
function findBookmarkForPage(bookmarks, pageNumber) {
	return bookmarks?.find((b) => !b.isFolder && b.pageNumber === pageNumber);
}
function getBookmarkAncestorIds(bookmarkId, byId) {
	if (!bookmarkId) return [];
	const ancestors = [];
	const seen = /* @__PURE__ */ new Set([bookmarkId]);
	let cur = byId.get(bookmarkId)?.parentId;
	while (cur && !seen.has(cur)) {
		seen.add(cur);
		if (byId.has(cur)) {
			ancestors.push(cur);
			cur = byId.get(cur)?.parentId;
		} else break;
	}
	return ancestors;
}
function wouldCreateBookmarkCycle(bookmarks, bookmarkId, candidateParentId) {
	if (!candidateParentId) return false;
	if (candidateParentId === bookmarkId) return true;
	return getBookmarkAncestorIds(candidateParentId, new Map(bookmarks.map((b) => [b.id, b]))).includes(bookmarkId);
}
function addOrUpdateBookmark(existing, input) {
	const list = existing ? [...existing] : [];
	const isFolder = Boolean(input.isFolder);
	const safePage = isFolder ? 0 : Math.max(1, Math.round(input.pageNumber));
	const cleanLabel = input.label.trim() || (isFolder ? "New Folder" : `Page ${safePage}`);
	const now = input.nowMs ?? Date.now();
	const validParentId = input.parentId && input.parentId !== input.id && list.some((b) => b.id === input.parentId) && (!input.id || !wouldCreateBookmarkCycle(list, input.id, input.parentId)) ? input.parentId : void 0;
	if (input.id) {
		const idx = list.findIndex((b) => b.id === input.id);
		if (idx >= 0) {
			list[idx] = {
				...list[idx],
				pageNumber: safePage,
				label: cleanLabel,
				category: input.category,
				...validParentId ? { parentId: validParentId } : { parentId: void 0 },
				...isFolder ? { isFolder: true } : { isFolder: void 0 }
			};
			return sortBookmarks(list);
		}
	}
	if (!isFolder && !input.createNew) {
		const samePageIdx = list.findIndex((b) => !b.isFolder && b.pageNumber === safePage && (b.parentId ?? void 0) === (validParentId ?? void 0));
		if (samePageIdx >= 0) {
			list[samePageIdx] = {
				...list[samePageIdx],
				label: cleanLabel,
				category: input.category
			};
			return sortBookmarks(list);
		}
	}
	const created = {
		id: `${isFolder ? "bmf" : "bm"}_${safePage}_${now}_${Math.random().toString(36).slice(2, 6)}`,
		pageNumber: safePage,
		label: cleanLabel,
		category: input.category,
		createdAt: now,
		...validParentId ? { parentId: validParentId } : {},
		...isFolder ? { isFolder: true } : {}
	};
	list.push(created);
	return sortBookmarks(list);
}
function removeBookmark(existing, bookmarkId, options) {
	if (!existing || existing.length === 0) return [];
	const target = existing.find((b) => b.id === bookmarkId);
	if (!target) return existing;
	if (options?.cascade ?? Boolean(target.isFolder)) {
		const toRemove = /* @__PURE__ */ new Set([bookmarkId]);
		let changed = true;
		while (changed) {
			changed = false;
			for (const bm of existing) if (bm.parentId && toRemove.has(bm.parentId) && !toRemove.has(bm.id)) {
				toRemove.add(bm.id);
				changed = true;
			}
		}
		return existing.filter((b) => !toRemove.has(b.id));
	}
	const fallbackParentId = target.parentId;
	return existing.filter((b) => b.id !== bookmarkId).map((b) => b.parentId === bookmarkId ? {
		...b,
		...fallbackParentId ? { parentId: fallbackParentId } : { parentId: void 0 }
	} : b);
}
function buildBookmarkTreeIndex(bookmarks) {
	const sorted = sortBookmarks([...bookmarks]);
	const byId = /* @__PURE__ */ new Map();
	for (const bm of sorted) byId.set(bm.id, bm);
	const childrenByParent = /* @__PURE__ */ new Map();
	const roots = [];
	for (const bm of sorted) if (bm.parentId && byId.has(bm.parentId) && bm.parentId !== bm.id && !wouldCreateBookmarkCycle(sorted, bm.id, bm.parentId)) {
		const list = childrenByParent.get(bm.parentId);
		if (list) list.push(bm);
		else childrenByParent.set(bm.parentId, [bm]);
	} else roots.push(bm);
	const descendantCountByParent = /* @__PURE__ */ new Map();
	const countDescendants = (id, seen) => {
		const cached = descendantCountByParent.get(id);
		if (cached !== void 0) return cached;
		if (seen.has(id)) return 0;
		seen.add(id);
		const children = childrenByParent.get(id) ?? [];
		let count = children.length;
		for (const c of children) count += countDescendants(c.id, seen);
		descendantCountByParent.set(id, count);
		return count;
	};
	for (const bm of sorted) if (childrenByParent.has(bm.id)) countDescendants(bm.id, /* @__PURE__ */ new Set());
	return {
		byId,
		childrenByParent,
		roots,
		descendantCountByParent,
		anyNested: childrenByParent.size > 0 || sorted.some((b) => Boolean(b.isFolder))
	};
}
function computeVisibleBookmarkRows(index, expandedParentIds, filterCategory, searchQuery = "") {
	const q = searchQuery.trim().toLowerCase();
	const isFiltering = filterCategory !== "all" || q.length > 0;
	let includedIds = null;
	if (isFiltering) {
		includedIds = /* @__PURE__ */ new Set();
		for (const bm of index.byId.values()) {
			const matchesCategory = filterCategory === "all" || bm.category === filterCategory;
			const matchesQuery = q.length === 0 || bm.label.toLowerCase().includes(q) || bm.pageNumber > 0 && String(bm.pageNumber).includes(q);
			if (matchesCategory && matchesQuery) {
				includedIds.add(bm.id);
				for (const ancId of getBookmarkAncestorIds(bm.id, index.byId)) includedIds.add(ancId);
			}
		}
	}
	const findFirstPage = (bm, seen = /* @__PURE__ */ new Set()) => {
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
	const rows = [];
	const visited = /* @__PURE__ */ new Set();
	const walk = (nodes, depth) => {
		for (const bm of nodes) {
			if (visited.has(bm.id)) continue;
			if (includedIds && !includedIds.has(bm.id)) continue;
			visited.add(bm.id);
			const allChildren = index.childrenByParent.get(bm.id) ?? [];
			const visibleChildren = includedIds ? allChildren.filter((c) => includedIds.has(c.id)) : allChildren;
			const hasChildren = allChildren.length > 0;
			const isExpanded = isFiltering ? visibleChildren.length > 0 : hasChildren && expandedParentIds.has(bm.id);
			rows.push({
				bookmark: bm,
				depth,
				hasChildren,
				isExpanded,
				descendantCount: index.descendantCountByParent.get(bm.id) ?? 0,
				firstTargetPage: findFirstPage(bm)
			});
			if (isExpanded && visibleChildren.length > 0) walk(visibleChildren, depth + 1);
		}
	};
	walk(index.roots, 0);
	return rows;
}
function mergeBookBookmarks(existing, incoming) {
	const byId = /* @__PURE__ */ new Map();
	const bySignature = /* @__PURE__ */ new Set();
	const sigOf = (bm) => bm.isFolder ? `folder::${bm.parentId ?? ""}::${bm.label.toLowerCase()}` : `${bm.pageNumber}::${bm.label.toLowerCase()}`;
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
function applyBookmarksToBook(book, bookmarks) {
	return {
		...book,
		bookmarks: bookmarks.length > 0 ? sortBookmarks(bookmarks) : void 0
	};
}
export { computeVisibleBookmarkRows as a, mergeBookBookmarks as c, buildBookmarkTreeIndex as i, removeBookmark as l, addOrUpdateBookmark as n, findBookmarkForPage as o, applyBookmarksToBook as r, getBookmarkAncestorIds as s, BOOKMARK_CATEGORY_META as t };
