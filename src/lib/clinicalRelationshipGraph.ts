import type {
  HighlightColor,
  PdfAnnotation,
  StudyCard,
  StudyNote,
  StudyNotebook,
  TextbookMeta,
} from '../types/vade';
import { citationSourceChanged, hasCitedPage } from './clinicalSourceLinks';
import { normalizeNoteTitleKey, resolveNoteLinkGraph, STUDY_NOTEBOOK_COLOR_META } from './studyNotesVault';

export type RelationshipNodeKind = 'note' | 'book' | 'tag';
export type RelationshipEdgeKind = 'wikilink' | 'citation' | 'tag';
export type RelationshipScopeMode = 'all' | 'focus' | 'book' | 'orphans';

export interface RelationshipCitationRef {
  bookId: string;
  bookTitle: string;
  pageNumber: number;
  topicId?: string;
  topicTitle?: string;
  available: boolean;
  sourceChanged: boolean;
}

export interface RelationshipNode {
  id: string;
  kind: RelationshipNodeKind;
  label: string;
  subtitle: string;
  degree: number;
  colorHex?: string;
  noteId?: string;
  bookId?: string;
  tag?: string;
  isOrphan?: boolean;
  citationCount: number;
  backlinkCount: number;
  outgoingCount: number;
  highlightCount: number;
  cardCount: number;
  firstPageNumber?: number;
  x: number;
  y: number;
  radius: number;
}

export interface RelationshipEdge {
  id: string;
  kind: RelationshipEdgeKind;
  sourceId: string;
  targetId: string;
  weight: number;
  pages?: number[];
  hasChangedSource?: boolean;
  hasMissingSource?: boolean;
}

export interface ClinicalRelationshipGraphOptions {
  notes: StudyNote[];
  books: TextbookMeta[];
  annotations: PdfAnnotation[];
  cards: StudyCard[];
  notebooks?: StudyNotebook[];
  scope: RelationshipScopeMode;
  focusNoteId?: string | null;
  filterBookId?: string | null;
  includeBooks?: boolean;
  includeTags?: boolean;
  includeOrphans?: boolean;
  query?: string;
  maxHops?: 1 | 2;
  width?: number;
  height?: number;
}

export interface ClinicalRelationshipGraph {
  nodes: RelationshipNode[];
  edges: RelationshipEdge[];
  nodeById: Map<string, RelationshipNode>;
  citationsByNoteId: Map<string, RelationshipCitationRef[]>;
  stats: {
    totalNotes: number;
    linkedNotes: number;
    orphanNotes: number;
    booksConnected: number;
    tagsConnected: number;
    wikilinkEdges: number;
    citationEdges: number;
    tagEdges: number;
  };
  width: number;
  height: number;
}

function stableHash(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function normalizeTagKey(raw: string): string {
  return raw.trim().replace(/^#+/, '').toLowerCase();
}

export function buildClinicalRelationshipGraph(
  options: ClinicalRelationshipGraphOptions
): ClinicalRelationshipGraph {
  const {
    notes,
    books,
    annotations,
    cards,
    notebooks = [],
    scope,
    focusNoteId = null,
    filterBookId = null,
    includeBooks = true,
    includeTags = false,
    includeOrphans = true,
    query = '',
    maxHops = 2,
    width = 920,
    height = 560,
  } = options;

  const linkGraph = resolveNoteLinkGraph(notes);
  const booksById = new Map(books.map((b) => [b.id, b]));
  const notebooksById = new Map(notebooks.map((nb) => [nb.id, nb]));

  const highlightsByBook = new Map<string, number>();
  for (const ann of annotations) {
    highlightsByBook.set(ann.bookId, (highlightsByBook.get(ann.bookId) ?? 0) + 1);
  }
  const cardsByBook = new Map<string, number>();
  for (const card of cards) {
    cardsByBook.set(card.bookId, (cardsByBook.get(card.bookId) ?? 0) + 1);
  }

  const citationsByNoteId = new Map<string, RelationshipCitationRef[]>();
  const bookNoteIds = new Map<string, Set<string>>();
  const tagNoteIds = new Map<string, Set<string>>();
  const noteAdjacency = new Map<string, Set<string>>();

  const addAdj = (a: string, b: string) => {
    let setA = noteAdjacency.get(a);
    if (!setA) {
      setA = new Set();
      noteAdjacency.set(a, setA);
    }
    setA.add(b);
  };

  for (const note of notes) {
    const entry = linkGraph.byNoteId.get(note.id);
    if (entry) {
      for (const out of entry.outgoing) {
        if (out.resolvedNote && out.resolvedNote.id !== note.id) {
          addAdj(note.id, out.resolvedNote.id);
          addAdj(out.resolvedNote.id, note.id);
        }
      }
    }

    const refs: RelationshipCitationRef[] = [];
    for (const cite of note.bookCitations ?? []) {
      const book = booksById.get(cite.bookId);
      const available = hasCitedPage(book, cite.pageNumber);
      const changed = citationSourceChanged(cite.source, book);
      refs.push({
        bookId: cite.bookId,
        bookTitle: book?.title ?? cite.bookTitle,
        pageNumber: cite.pageNumber,
        topicId: cite.topicId,
        topicTitle: cite.topicTitle,
        available,
        sourceChanged: changed,
      });
      let set = bookNoteIds.get(cite.bookId);
      if (!set) {
        set = new Set();
        bookNoteIds.set(cite.bookId, set);
      }
      set.add(note.id);
    }
    citationsByNoteId.set(note.id, refs);

    for (const rawTag of note.tags ?? []) {
      const key = normalizeTagKey(rawTag);
      if (!key) continue;
      let set = tagNoteIds.get(key);
      if (!set) {
        set = new Set();
        tagNoteIds.set(key, set);
      }
      set.add(note.id);
    }
  }

  // Classify orphan notes (zero resolved wikilinks, zero backlinks, zero textbook citations)
  const orphanNoteIdSet = new Set<string>();
  let linkedNotesCount = 0;
  for (const note of notes) {
    const entry = linkGraph.byNoteId.get(note.id);
    const resolvedOut = (entry?.outgoing ?? []).filter((o) => Boolean(o.resolvedNote)).length;
    const backlinkLen = entry?.backlinks.length ?? 0;
    const citeLen = (note.bookCitations ?? []).length;
    if (resolvedOut === 0 && backlinkLen === 0 && citeLen === 0) {
      orphanNoteIdSet.add(note.id);
    } else {
      linkedNotesCount += 1;
    }
  }

  // Determine candidate note IDs based on scope
  const candidateNoteIds = new Set<string>();
  const normalizedFocusId = focusNoteId && notes.some((n) => n.id === focusNoteId) ? focusNoteId : null;

  if (scope === 'orphans') {
    for (const id of orphanNoteIdSet) candidateNoteIds.add(id);
  } else if (scope === 'book' && filterBookId) {
    const citing = bookNoteIds.get(filterBookId);
    if (citing) {
      for (const id of citing) candidateNoteIds.add(id);
    }
  } else if (scope === 'focus' && normalizedFocusId) {
    const visited = new Map<string, number>([[normalizedFocusId, 0]]);
    const queue: Array<{ id: string; depth: number }> = [{ id: normalizedFocusId, depth: 0 }];
    while (queue.length > 0) {
      const cur = queue.shift()!;
      candidateNoteIds.add(cur.id);
      if (cur.depth >= maxHops) continue;
      for (const nextId of noteAdjacency.get(cur.id) ?? []) {
        if (!visited.has(nextId)) {
          visited.set(nextId, cur.depth + 1);
          queue.push({ id: nextId, depth: cur.depth + 1 });
        }
      }
      if (includeBooks && cur.depth === 0) {
        for (const cite of citationsByNoteId.get(cur.id) ?? []) {
          for (const peerId of bookNoteIds.get(cite.bookId) ?? []) {
            if (!visited.has(peerId) && maxHops >= 2) {
              visited.set(peerId, 1);
              candidateNoteIds.add(peerId);
            }
          }
        }
      }
    }
  } else {
    for (const note of notes) {
      if (!includeOrphans && orphanNoteIdSet.has(note.id)) continue;
      candidateNoteIds.add(note.id);
    }
  }

  // Query filter keeps matching nodes + their direct neighbors in scope
  const q = query.trim().toLowerCase().replace(/^#+/, '');
  const activeNoteIds = new Set<string>();
  if (q) {
    const matchedBooks = new Set<string>();
    for (const book of books) {
      if (book.title.toLowerCase().includes(q)) matchedBooks.add(book.id);
    }
    for (const note of notes) {
      if (!candidateNoteIds.has(note.id)) continue;
      const hitTitle = (note.title || '').toLowerCase().includes(q);
      const hitTag = (note.tags ?? []).some((t) => normalizeTagKey(t).includes(q));
      const hitBook = (citationsByNoteId.get(note.id) ?? []).some(
        (c) => matchedBooks.has(c.bookId) || c.bookTitle.toLowerCase().includes(q)
      );
      if (hitTitle || hitTag || hitBook) {
        activeNoteIds.add(note.id);
      }
    }
    // Include 1-hop linked notes so context edges remain readable
    const seed = Array.from(activeNoteIds);
    for (const id of seed) {
      for (const peer of noteAdjacency.get(id) ?? []) {
        if (candidateNoteIds.has(peer)) activeNoteIds.add(peer);
      }
    }
  } else {
    for (const id of candidateNoteIds) activeNoteIds.add(id);
  }

  const nodeMap = new Map<string, RelationshipNode>();
  const edges: RelationshipEdge[] = [];
  const edgeSeen = new Set<string>();

  const pushEdge = (edge: RelationshipEdge) => {
    if (edgeSeen.has(edge.id)) return;
    edgeSeen.add(edge.id);
    edges.push(edge);
  };

  for (const note of notes) {
    if (!activeNoteIds.has(note.id)) continue;
    const entry = linkGraph.byNoteId.get(note.id);
    const backlinkCount = entry?.backlinks.length ?? 0;
    const outgoingCount = (entry?.outgoing ?? []).filter((o) => Boolean(o.resolvedNote)).length;
    const refs = citationsByNoteId.get(note.id) ?? [];
    const nb = note.notebookId ? notebooksById.get(note.notebookId) : undefined;
    const swatchHex = nb
      ? STUDY_NOTEBOOK_COLOR_META[nb.color as HighlightColor]?.swatchHex
      : undefined;

    nodeMap.set(`note:${note.id}`, {
      id: `note:${note.id}`,
      kind: 'note',
      label: note.title?.trim() || 'Untitled Note',
      subtitle: nb ? nb.name : orphanNoteIdSet.has(note.id) ? 'Unlinked note' : 'Study note',
      degree: 0,
      colorHex: swatchHex,
      noteId: note.id,
      isOrphan: orphanNoteIdSet.has(note.id),
      citationCount: refs.length,
      backlinkCount,
      outgoingCount,
      highlightCount: 0,
      cardCount: 0,
      x: width / 2,
      y: height / 2,
      radius: 16,
    });
  }

  // Wikilink edges (undirected de-duped by canonical pair, keeping directional metadata in counts)
  let wikilinkEdges = 0;
  for (const note of notes) {
    if (!activeNoteIds.has(note.id)) continue;
    const entry = linkGraph.byNoteId.get(note.id);
    if (!entry) continue;
    for (const out of entry.outgoing) {
      if (!out.resolvedNote || out.resolvedNote.id === note.id) continue;
      if (!activeNoteIds.has(out.resolvedNote.id)) continue;
      const a = `note:${note.id}`;
      const b = `note:${out.resolvedNote.id}`;
      const [lo, hi] = a < b ? [a, b] : [b, a];
      const id = `link:${lo}|${hi}`;
      if (!edgeSeen.has(id)) {
        pushEdge({ id, kind: 'wikilink', sourceId: a, targetId: b, weight: 1 });
        wikilinkEdges += 1;
      }
    }
  }

  // Textbook nodes + citation edges
  let citationEdges = 0;
  const connectedBooks = new Set<string>();
  if (includeBooks && scope !== 'orphans') {
    for (const note of notes) {
      if (!activeNoteIds.has(note.id)) continue;
      const refs = citationsByNoteId.get(note.id) ?? [];
      const groupedByBook = new Map<string, RelationshipCitationRef[]>();
      for (const ref of refs) {
        if (scope === 'book' && filterBookId && ref.bookId !== filterBookId) continue;
        const arr = groupedByBook.get(ref.bookId) ?? [];
        arr.push(ref);
        groupedByBook.set(ref.bookId, arr);
      }

      for (const [bookId, bookRefs] of groupedByBook.entries()) {
        const bookNodeId = `book:${bookId}`;
        const book = booksById.get(bookId);
        connectedBooks.add(bookId);
        if (!nodeMap.has(bookNodeId)) {
          const pages = bookRefs.map((r) => r.pageNumber).sort((a, b) => a - b);
          nodeMap.set(bookNodeId, {
            id: bookNodeId,
            kind: 'book',
            label: book?.title ?? bookRefs[0].bookTitle,
            subtitle: book ? `${book.totalPages} pp.` : 'Unavailable textbook',
            degree: 0,
            bookId,
            citationCount: 0,
            backlinkCount: 0,
            outgoingCount: 0,
            highlightCount: highlightsByBook.get(bookId) ?? 0,
            cardCount: cardsByBook.get(bookId) ?? 0,
            firstPageNumber: pages[0],
            x: width / 2,
            y: height / 2,
            radius: 22,
          });
        }
        const uniquePages = Array.from(new Set(bookRefs.map((r) => r.pageNumber))).sort(
          (a, b) => a - b
        );
        const id = `cite:note:${note.id}|${bookNodeId}`;
        if (!edgeSeen.has(id)) {
          pushEdge({
            id,
            kind: 'citation',
            sourceId: `note:${note.id}`,
            targetId: bookNodeId,
            weight: uniquePages.length,
            pages: uniquePages,
            hasChangedSource: bookRefs.some((r) => r.sourceChanged),
            hasMissingSource: bookRefs.some((r) => !r.available),
          });
          citationEdges += 1;
        }
      }
    }

    // In book scope, always show the filtered textbook even if no notes cite it yet
    if (scope === 'book' && filterBookId && booksById.has(filterBookId)) {
      const bookNodeId = `book:${filterBookId}`;
      const book = booksById.get(filterBookId)!;
      if (!nodeMap.has(bookNodeId)) {
        connectedBooks.add(filterBookId);
        nodeMap.set(bookNodeId, {
          id: bookNodeId,
          kind: 'book',
          label: book.title,
          subtitle: `${book.totalPages} pp.`,
          degree: 0,
          bookId: filterBookId,
          citationCount: 0,
          backlinkCount: 0,
          outgoingCount: 0,
          highlightCount: highlightsByBook.get(filterBookId) ?? 0,
          cardCount: cardsByBook.get(filterBookId) ?? 0,
          x: width / 2,
          y: height / 2,
          radius: 24,
        });
      }
    }
  }

  // Tag nodes + edges (show tags connected to visible notes)
  let tagEdges = 0;
  const connectedTags = new Set<string>();
  if (includeTags) {
    for (const [tagKey, noteIds] of tagNoteIds.entries()) {
      const visibleMembers = Array.from(noteIds).filter((id) => activeNoteIds.has(id));
      if (visibleMembers.length === 0) continue;
      // Keep vault graph crisp: require 1+ for focus/book/query, or any tag when toggled on
      if (scope === 'all' && !q && tagNoteIds.size > 40 && visibleMembers.length < 2) continue;
      const tagNodeId = `tag:${tagKey}`;
      connectedTags.add(tagKey);
      nodeMap.set(tagNodeId, {
        id: tagNodeId,
        kind: 'tag',
        label: `#${tagKey}`,
        subtitle: `${visibleMembers.length} ${visibleMembers.length === 1 ? 'note' : 'notes'}`,
        degree: 0,
        tag: tagKey,
        citationCount: 0,
        backlinkCount: 0,
        outgoingCount: 0,
        highlightCount: 0,
        cardCount: 0,
        x: width / 2,
        y: height / 2,
        radius: 13,
      });
      for (const noteId of visibleMembers) {
        const id = `tagedge:note:${noteId}|${tagNodeId}`;
        if (!edgeSeen.has(id)) {
          pushEdge({
            id,
            kind: 'tag',
            sourceId: `note:${noteId}`,
            targetId: tagNodeId,
            weight: 1,
          });
          tagEdges += 1;
        }
      }
    }
  }

  // Compute node degree & radius
  for (const edge of edges) {
    const src = nodeMap.get(edge.sourceId);
    const dst = nodeMap.get(edge.targetId);
    if (src) src.degree += 1;
    if (dst) {
      dst.degree += 1;
      if (dst.kind === 'book') {
        dst.citationCount += edge.pages?.length ?? 1;
      }
    }
  }

  const nodes = Array.from(nodeMap.values()).sort((a, b) => a.id.localeCompare(b.id));
  for (const node of nodes) {
    if (node.kind === 'book') {
      node.radius = Math.min(30, 18 + Math.round(Math.sqrt(node.degree + node.highlightCount * 0.12) * 2.1));
    } else if (node.kind === 'tag') {
      node.radius = Math.min(18, 11 + Math.round(Math.sqrt(node.degree) * 1.6));
    } else {
      node.radius = Math.min(24, 12 + Math.round(Math.sqrt(node.degree + 1) * 2.2));
    }
  }

  // Deterministic radial/concentric layout + bounded collision relaxation
  layoutNodesDeterministically(nodes, edges, {
    width,
    height,
    focusNodeId: scope === 'focus' && normalizedFocusId ? `note:${normalizedFocusId}` : null,
    primaryBookNodeId: scope === 'book' && filterBookId ? `book:${filterBookId}` : null,
  });

  return {
    nodes,
    edges,
    nodeById: nodeMap,
    citationsByNoteId,
    stats: {
      totalNotes: notes.length,
      linkedNotes: linkedNotesCount,
      orphanNotes: orphanNoteIdSet.size,
      booksConnected: connectedBooks.size,
      tagsConnected: connectedTags.size,
      wikilinkEdges,
      citationEdges,
      tagEdges,
    },
    width,
    height,
  };
}

function layoutNodesDeterministically(
  nodes: RelationshipNode[],
  edges: RelationshipEdge[],
  opts: {
    width: number;
    height: number;
    focusNodeId: string | null;
    primaryBookNodeId: string | null;
  }
): void {
  const { width, height, focusNodeId, primaryBookNodeId } = opts;
  const cx = width / 2;
  const cy = height / 2;
  const padX = 76;
  const padY = 58;
  const rx = Math.max(120, width / 2 - padX);
  const ry = Math.max(96, height / 2 - padY);

  if (nodes.length === 0) return;
  if (nodes.length === 1) {
    nodes[0].x = cx;
    nodes[0].y = cy;
    return;
  }

  const centerId = focusNodeId ?? primaryBookNodeId;
  const adj = new Map<string, string[]>();
  for (const e of edges) {
    const a = adj.get(e.sourceId) ?? [];
    a.push(e.targetId);
    adj.set(e.sourceId, a);
    const b = adj.get(e.targetId) ?? [];
    b.push(e.sourceId);
    adj.set(e.targetId, b);
  }

  if (centerId && nodes.some((n) => n.id === centerId)) {
    const dist = new Map<string, number>([[centerId, 0]]);
    const queue = [centerId];
    while (queue.length > 0) {
      const cur = queue.shift()!;
      const d = dist.get(cur)!;
      for (const next of adj.get(cur) ?? []) {
        if (!dist.has(next)) {
          dist.set(next, d + 1);
          queue.push(next);
        }
      }
    }
    const rings = new Map<number, RelationshipNode[]>();
    for (const node of nodes) {
      const ring = dist.get(node.id) ?? 2;
      const list = rings.get(ring) ?? [];
      list.push(node);
      rings.set(ring, list);
    }
    for (const [ring, list] of rings.entries()) {
      list.sort((a, b) => a.kind.localeCompare(b.kind) || a.id.localeCompare(b.id));
      if (ring === 0) {
        list[0].x = cx;
        list[0].y = cy;
      } else {
        const scale = Math.min(1, 0.48 + (ring - 1) * 0.44);
        const step = (Math.PI * 2) / Math.max(1, list.length);
        const offset = -Math.PI / 2;
        list.forEach((node, idx) => {
          const angle = offset + idx * step;
          node.x = cx + Math.cos(angle) * rx * scale;
          node.y = cy + Math.sin(angle) * ry * scale;
        });
      }
    }
  } else {
    const books = nodes.filter((n) => n.kind === 'book');
    const linked = nodes.filter((n) => n.kind === 'note' && !n.isOrphan);
    const orphans = nodes.filter((n) => n.kind === 'note' && n.isOrphan);
    const tags = nodes.filter((n) => n.kind === 'tag');

    // Place textbooks on an inner focal ring
    books.forEach((node, idx) => {
      if (books.length === 1) {
        node.x = cx;
        node.y = cy;
      } else {
        const angle = -Math.PI / 2 + (idx * Math.PI * 2) / books.length;
        node.x = cx + Math.cos(angle) * rx * 0.36;
        node.y = cy + Math.sin(angle) * ry * 0.36;
      }
    });

    // Place linked notes on the middle ring
    linked.forEach((node, idx) => {
      const jitter = ((stableHash(node.id) % 100) / 100 - 0.5) * 0.14;
      const angle = -Math.PI / 2 + (idx * Math.PI * 2) / Math.max(1, linked.length) + jitter;
      const rScale = books.length > 0 ? 0.72 : 0.62;
      node.x = cx + Math.cos(angle) * rx * rScale;
      node.y = cy + Math.sin(angle) * ry * rScale;
    });

    // Place tags around outer band
    tags.forEach((node, idx) => {
      const angle = -Math.PI / 2 + (idx * Math.PI * 2) / Math.max(1, tags.length) + 0.18;
      node.x = cx + Math.cos(angle) * rx * 0.9;
      node.y = cy + Math.sin(angle) * ry * 0.9;
    });

    // Place orphan notes cleanly in a neat outer arc/grid if visible
    orphans.forEach((node, idx) => {
      if (linked.length === 0 && books.length === 0 && tags.length === 0) {
        const cols = Math.max(1, Math.ceil(Math.sqrt(orphans.length * (width / height))));
        const rows = Math.max(1, Math.ceil(orphans.length / cols));
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        node.x = padX + ((col + 0.5) / cols) * (width - padX * 2);
        node.y = padY + ((row + 0.5) / rows) * (height - padY * 2);
      } else {
        const angle = Math.PI * 0.15 + (idx * Math.PI * 1.7) / Math.max(1, orphans.length);
        node.x = cx + Math.cos(angle) * rx * 0.96;
        node.y = cy + Math.sin(angle) * ry * 0.94;
      }
    });
  }

  // Gentle deterministic force relaxation so edges pull neighbors close without overlaps
  if (nodes.length <= 140) {
    const byId = new Map(nodes.map((n) => [n.id, n]));
    const iterations = nodes.length <= 40 ? 48 : 24;
    for (let iter = 0; iter < iterations; iter += 1) {
      const dx = new Float64Array(nodes.length);
      const dy = new Float64Array(nodes.length);

      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const vx = b.x - a.x;
          const vy = b.y - a.y;
          const distSq = vx * vx + vy * vy + 1;
          const dist = Math.sqrt(distSq);
          const minDist = a.radius + b.radius + 44;
          if (dist < minDist) {
            const push = ((minDist - dist) / dist) * 0.42;
            dx[i] -= vx * push;
            dy[i] -= vy * push;
            dx[j] += vx * push;
            dy[j] += vy * push;
          } else {
            const repel = 180 / distSq;
            dx[i] -= (vx / dist) * repel;
            dy[i] -= (vy / dist) * repel;
            dx[j] += (vx / dist) * repel;
            dy[j] += (vy / dist) * repel;
          }
        }
      }

      for (const edge of edges) {
        const a = byId.get(edge.sourceId);
        const b = byId.get(edge.targetId);
        if (!a || !b) continue;
        const ai = nodes.indexOf(a);
        const bi = nodes.indexOf(b);
        const vx = b.x - a.x;
        const vy = b.y - a.y;
        const dist = Math.sqrt(vx * vx + vy * vy) || 1;
        const target = edge.kind === 'citation' ? 115 : edge.kind === 'tag' ? 96 : 108;
        const pull = (dist - target) * 0.045;
        dx[ai] += (vx / dist) * pull;
        dy[ai] += (vy / dist) * pull;
        dx[bi] -= (vx / dist) * pull;
        dy[bi] -= (vy / dist) * pull;
      }

      for (let i = 0; i < nodes.length; i += 1) {
        const node = nodes[i];
        if (centerId && node.id === centerId) continue;
        node.x = Math.max(padX * 0.72, Math.min(width - padX * 0.72, node.x + Math.max(-18, Math.min(18, dx[i]))));
        node.y = Math.max(padY * 0.78, Math.min(height - padY * 0.78, node.y + Math.max(-18, Math.min(18, dy[i]))));
      }
    }
  }

  for (const node of nodes) {
    node.x = Math.round(node.x * 10) / 10;
    node.y = Math.round(node.y * 10) / 10;
  }
}

export function findPeerNoteIdByTitle(notes: StudyNote[], rawTitle: string): string | null {
  const key = normalizeNoteTitleKey(rawTitle);
  const hit = notes.find((n) => normalizeNoteTitleKey(n.title) === key);
  return hit?.id ?? null;
}
