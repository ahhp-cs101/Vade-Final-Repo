// src/lib/tocTree.ts
function buildTocTreeIndex(topics) {
	const byId = /* @__PURE__ */ new Map();
	for (const t of topics) byId.set(t.id, t);
	const childrenByParent = /* @__PURE__ */ new Map();
	const roots = [];
	for (const t of topics) if (t.parentId && byId.has(t.parentId) && t.parentId !== t.id) {
		const list = childrenByParent.get(t.parentId);
		if (list) list.push(t);
		else childrenByParent.set(t.parentId, [t]);
	} else roots.push(t);
	const descendantLeavesByParent = /* @__PURE__ */ new Map();
	const collectLeaves = (parentId, visited) => {
		const cached = descendantLeavesByParent.get(parentId);
		if (cached) return cached;
		if (visited.has(parentId)) return [];
		visited.add(parentId);
		const children = childrenByParent.get(parentId) ?? [];
		const leaves = [];
		for (const child of children) if (child.isContainerNode || (childrenByParent.get(child.id)?.length ?? 0) > 0) leaves.push(...collectLeaves(child.id, visited));
		else leaves.push(child);
		descendantLeavesByParent.set(parentId, leaves);
		return leaves;
	};
	for (const t of topics) if (childrenByParent.has(t.id)) collectLeaves(t.id, /* @__PURE__ */ new Set());
	return {
		byId,
		childrenByParent,
		roots,
		descendantLeavesByParent,
		anyHasChildren: childrenByParent.size > 0
	};
}
function getTocAncestorIds(topicId, byId) {
	if (!topicId) return [];
	const ancestors = [];
	const seen = /* @__PURE__ */ new Set([topicId]);
	let cur = byId.get(topicId)?.parentId;
	while (cur && !seen.has(cur)) {
		seen.add(cur);
		ancestors.push(cur);
		cur = byId.get(cur)?.parentId;
	}
	return ancestors;
}
function computeInitialExpandedParentIds(index, activeTopicId) {
	const expanded = new Set(getTocAncestorIds(activeTopicId, index.byId));
	const rootContainers = index.roots.filter((r) => index.childrenByParent.has(r.id));
	if (index.roots.length <= 8 && rootContainers.length > 0) for (const root of rootContainers) expanded.add(root.id);
	return expanded;
}
function computeVisibleTocRows(index, expandedParentIds, filterQuery) {
	const q = filterQuery.trim().toLowerCase();
	const isFiltering = q.length > 0;
	let includedIds = null;
	if (isFiltering) {
		includedIds = /* @__PURE__ */ new Set();
		for (const t of index.byId.values()) if (t.title.toLowerCase().includes(q) || t.chapterTitle && t.chapterTitle.toLowerCase().includes(q) || t.subject && t.subject.toLowerCase().includes(q) || t.subSections && t.subSections.some((sub) => sub.title.toLowerCase().includes(q)) || t.contextBreadcrumb && t.contextBreadcrumb.join(" ").toLowerCase().includes(q) || String(t.startPage).includes(q)) {
			includedIds.add(t.id);
			for (const ancId of getTocAncestorIds(t.id, index.byId)) includedIds.add(ancId);
		}
	}
	const rows = [];
	const visited = /* @__PURE__ */ new Set();
	const walk = (nodes, depth) => {
		for (const node of nodes) {
			if (visited.has(node.id)) continue;
			if (includedIds && !includedIds.has(node.id)) continue;
			visited.add(node.id);
			const allChildren = index.childrenByParent.get(node.id) ?? [];
			const visibleChildren = includedIds ? allChildren.filter((c) => includedIds.has(c.id)) : allChildren;
			const hasChildren = allChildren.length > 0 || Boolean(node.hasChildren);
			const isExpanded = isFiltering ? visibleChildren.length > 0 : hasChildren && expandedParentIds.has(node.id);
			const activeLeaves = (index.descendantLeavesByParent.get(node.id) ?? []).filter((l) => !l.excluded);
			const completedLeafCount = activeLeaves.filter((l) => l.status === "completed").length;
			const singleLeaf = activeLeaves.length === 1 ? activeLeaves[0] : null;
			rows.push({
				topic: node,
				depth,
				hasChildren: allChildren.length > 0,
				isExpanded,
				leafCount: activeLeaves.length,
				completedLeafCount,
				singleLeaf
			});
			if (isExpanded && visibleChildren.length > 0) walk(visibleChildren, depth + 1);
		}
	};
	walk(index.roots, 0);
	return rows;
}
export { getTocAncestorIds as i, computeInitialExpandedParentIds as n, computeVisibleTocRows as r, buildTocTreeIndex as t };
