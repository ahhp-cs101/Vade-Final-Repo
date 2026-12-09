import type { TopicSection } from '../types/vade';

export interface TocTreeIndex {
  byId: Map<string, TopicSection>;
  childrenByParent: Map<string, TopicSection[]>;
  roots: TopicSection[];
  descendantLeavesByParent: Map<string, TopicSection[]>;
  anyHasChildren: boolean;
}

export interface VisibleTocRow {
  topic: TopicSection;
  depth: number;
  hasChildren: boolean;
  isExpanded: boolean;
  /** Number of non-excluded study leaf topics inside this node (when it is a container). */
  leafCount: number;
  /** Number of completed study leaf topics inside this node (when it is a container). */
  completedLeafCount: number;
  /** When a container wraps exactly 1 active study leaf, reference it for quick 1-tap completion. */
  singleLeaf: TopicSection | null;
}

export function buildTocTreeIndex(topics: TopicSection[]): TocTreeIndex {
  const byId = new Map<string, TopicSection>();
  for (const t of topics) {
    byId.set(t.id, t);
  }

  const childrenByParent = new Map<string, TopicSection[]>();
  const roots: TopicSection[] = [];

  for (const t of topics) {
    if (t.parentId && byId.has(t.parentId) && t.parentId !== t.id) {
      const list = childrenByParent.get(t.parentId);
      if (list) list.push(t);
      else childrenByParent.set(t.parentId, [t]);
    } else {
      roots.push(t);
    }
  }

  const descendantLeavesByParent = new Map<string, TopicSection[]>();
  const collectLeaves = (parentId: string, visited: Set<string>): TopicSection[] => {
    const cached = descendantLeavesByParent.get(parentId);
    if (cached) return cached;
    if (visited.has(parentId)) return [];
    visited.add(parentId);

    const children = childrenByParent.get(parentId) ?? [];
    const leaves: TopicSection[] = [];
    for (const child of children) {
      if (child.isContainerNode || (childrenByParent.get(child.id)?.length ?? 0) > 0) {
        leaves.push(...collectLeaves(child.id, visited));
      } else {
        leaves.push(child);
      }
    }
    descendantLeavesByParent.set(parentId, leaves);
    return leaves;
  };

  for (const t of topics) {
    if (childrenByParent.has(t.id)) {
      collectLeaves(t.id, new Set<string>());
    }
  }

  return {
    byId,
    childrenByParent,
    roots,
    descendantLeavesByParent,
    anyHasChildren: childrenByParent.size > 0,
  };
}

export function getTocAncestorIds(
  topicId: string | undefined,
  byId: Map<string, TopicSection>
): string[] {
  if (!topicId) return [];
  const ancestors: string[] = [];
  const seen = new Set<string>([topicId]);
  let cur = byId.get(topicId)?.parentId;
  while (cur && !seen.has(cur)) {
    seen.add(cur);
    ancestors.push(cur);
    cur = byId.get(cur)?.parentId;
  }
  return ancestors;
}

export function computeInitialExpandedParentIds(
  index: TocTreeIndex,
  activeTopicId?: string
): Set<string> {
  const expanded = new Set<string>(getTocAncestorIds(activeTopicId, index.byId));

  // If the outline organizes the textbook into a concise set of Part/Unit containers (<= 8 roots),
  // auto-expand depth-0 containers so chapters are immediately reachable without extra taps.
  const rootContainers = index.roots.filter((r) => index.childrenByParent.has(r.id));
  if (index.roots.length <= 8 && rootContainers.length > 0) {
    for (const root of rootContainers) {
      expanded.add(root.id);
    }
  }

  return expanded;
}

export function computeVisibleTocRows(
  index: TocTreeIndex,
  expandedParentIds: Set<string>,
  filterQuery: string
): VisibleTocRow[] {
  const q = filterQuery.trim().toLowerCase();
  const isFiltering = q.length > 0;

  let includedIds: Set<string> | null = null;
  if (isFiltering) {
    includedIds = new Set<string>();
    for (const t of index.byId.values()) {
      const matches =
        t.title.toLowerCase().includes(q) ||
        (t.chapterTitle && t.chapterTitle.toLowerCase().includes(q)) ||
        (t.subject && t.subject.toLowerCase().includes(q)) ||
        (t.subSections && t.subSections.some((sub) => sub.title.toLowerCase().includes(q))) ||
        (t.contextBreadcrumb && t.contextBreadcrumb.join(' ').toLowerCase().includes(q)) ||
        String(t.startPage).includes(q);
      if (matches) {
        includedIds.add(t.id);
        for (const ancId of getTocAncestorIds(t.id, index.byId)) {
          includedIds.add(ancId);
        }
      }
    }
  }

  const rows: VisibleTocRow[] = [];
  const visited = new Set<string>();

  const walk = (nodes: TopicSection[], depth: number) => {
    for (const node of nodes) {
      if (visited.has(node.id)) continue;
      if (includedIds && !includedIds.has(node.id)) continue;
      visited.add(node.id);

      const allChildren = index.childrenByParent.get(node.id) ?? [];
      const visibleChildren = includedIds
        ? allChildren.filter((c) => includedIds!.has(c.id))
        : allChildren;

      const hasChildren = allChildren.length > 0 || Boolean(node.hasChildren);
      const isExpanded = isFiltering
        ? visibleChildren.length > 0
        : hasChildren && expandedParentIds.has(node.id);

      const allLeaves = index.descendantLeavesByParent.get(node.id) ?? [];
      const activeLeaves = allLeaves.filter((l) => !l.excluded);
      const completedLeafCount = activeLeaves.filter((l) => l.status === 'completed').length;
      const singleLeaf = activeLeaves.length === 1 ? activeLeaves[0] : null;

      rows.push({
        topic: node,
        depth,
        hasChildren: allChildren.length > 0,
        isExpanded,
        leafCount: activeLeaves.length,
        completedLeafCount,
        singleLeaf,
      });

      if (isExpanded && visibleChildren.length > 0) {
        walk(visibleChildren, depth + 1);
      }
    }
  };

  walk(index.roots, 0);
  return rows;
}
