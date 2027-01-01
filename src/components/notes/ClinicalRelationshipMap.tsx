import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Crosshair,
  Hash,
  List,
  Minus,
  Network,
  Plus,
  RotateCcw,
  Search,
} from 'lucide-react';
import type {
  DisplayTheme,
  PdfAnnotation,
  StudyCard,
  StudyNote,
  StudyNotebook,
  TextbookMeta,
} from '../../types/vade';
import {
  buildClinicalRelationshipGraph,
  type RelationshipNode,
  type RelationshipScopeMode,
} from '../../lib/clinicalRelationshipGraph';
import { VadeSelect } from '../VadeSelect';

interface ClinicalRelationshipMapProps {
  notes: StudyNote[];
  books: TextbookMeta[];
  annotations: PdfAnnotation[];
  cards: StudyCard[];
  notebooks?: StudyNotebook[];
  displayTheme?: DisplayTheme;
  initialFocusNoteId?: string | null;
  onClearInitialFocus?: () => void;
  onOpenNote: (noteId: string) => void;
  onOpenLocation: (bookId: string, pageNumber: number, topicId?: string) => void;
  onOpenLibrary?: () => void;
}

const VIEW_WIDTH = 920;
const VIEW_HEIGHT = 560;

export const ClinicalRelationshipMap: React.FC<ClinicalRelationshipMapProps> = ({
  notes,
  books,
  annotations,
  cards,
  notebooks = [],
  displayTheme,
  initialFocusNoteId = null,
  onClearInitialFocus,
  onOpenNote,
  onOpenLocation,
}) => {
  const [scope, setScope] = useState<RelationshipScopeMode>(() =>
    initialFocusNoteId ? 'focus' : 'all'
  );
  const [focusNoteId, setFocusNoteId] = useState<string | null>(initialFocusNoteId);
  const [filterBookId, setFilterBookId] = useState<string>(() => books[0]?.id ?? '');
  const [includeBooks, setIncludeBooks] = useState(true);
  const [includeTags, setIncludeTags] = useState(false);
  const [includeOrphans, setIncludeOrphans] = useState(true);
  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState<'graph' | 'list'>('graph');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(() =>
    initialFocusNoteId ? `note:${initialFocusNoteId}` : null
  );
  const [maxHops, setMaxHops] = useState<1 | 2>(2);

  // Pan & zoom state (compositor-friendly SVG transform)
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragRef = useRef<{ startX: number; startY: number; originX: number; originY: number } | null>(
    null
  );

  useEffect(() => {
    if (!initialFocusNoteId) return;
    setScope('focus');
    setFocusNoteId(initialFocusNoteId);
    setSelectedNodeId(`note:${initialFocusNoteId}`);
    setPan({ x: 0, y: 0 });
    setZoom(1);
    onClearInitialFocus?.();
  }, [initialFocusNoteId, onClearInitialFocus]);

  const isEink = displayTheme === 'eink' || displayTheme === 'eink-dark';
  const isEinkDark = displayTheme === 'eink-dark';

  const graph = useMemo(
    () =>
      buildClinicalRelationshipGraph({
        notes,
        books,
        annotations,
        cards,
        notebooks,
        scope,
        focusNoteId,
        filterBookId: scope === 'book' ? filterBookId : null,
        includeBooks,
        includeTags,
        includeOrphans,
        query,
        maxHops,
        width: VIEW_WIDTH,
        height: VIEW_HEIGHT,
      }),
    [
      notes,
      books,
      annotations,
      cards,
      notebooks,
      scope,
      focusNoteId,
      filterBookId,
      includeBooks,
      includeTags,
      includeOrphans,
      query,
      maxHops,
    ]
  );

  const selectedNode: RelationshipNode | null = useMemo(() => {
    if (selectedNodeId && graph.nodeById.has(selectedNodeId)) {
      return graph.nodeById.get(selectedNodeId) ?? null;
    }
    if (scope === 'focus' && focusNoteId) {
      return graph.nodeById.get(`note:${focusNoteId}`) ?? graph.nodes[0] ?? null;
    }
    return graph.nodes[0] ?? null;
  }, [selectedNodeId, graph, scope, focusNoteId]);

  const neighborIds = useMemo(() => {
    const set = new Set<string>();
    if (!selectedNode) return set;
    set.add(selectedNode.id);
    for (const edge of graph.edges) {
      if (edge.sourceId === selectedNode.id) set.add(edge.targetId);
      if (edge.targetId === selectedNode.id) set.add(edge.sourceId);
    }
    return set;
  }, [selectedNode, graph.edges]);

  const selectedNeighbors = useMemo(() => {
    if (!selectedNode) return { notes: [] as RelationshipNode[], books: [] as RelationshipNode[], tags: [] as RelationshipNode[] };
    const connectedNotes = new Set<string>();
    const connectedBooks = new Set<string>();
    const connectedTags = new Set<string>();
    for (const edge of graph.edges) {
      const otherId =
        edge.sourceId === selectedNode.id
          ? edge.targetId
          : edge.targetId === selectedNode.id
            ? edge.sourceId
            : null;
      if (!otherId) continue;
      const other = graph.nodeById.get(otherId);
      if (!other) continue;
      if (other.kind === 'note') connectedNotes.add(other.id);
      else if (other.kind === 'book') connectedBooks.add(other.id);
      else if (other.kind === 'tag') connectedTags.add(other.id);
    }
    return {
      notes: Array.from(connectedNotes).map((id) => graph.nodeById.get(id)!).sort((a, b) => a.label.localeCompare(b.label)),
      books: Array.from(connectedBooks).map((id) => graph.nodeById.get(id)!).sort((a, b) => a.label.localeCompare(b.label)),
      tags: Array.from(connectedTags).map((id) => graph.nodeById.get(id)!).sort((a, b) => a.label.localeCompare(b.label)),
    };
  }, [selectedNode, graph]);

  const selectedNoteCitations = useMemo(() => {
    if (!selectedNode || selectedNode.kind !== 'note' || !selectedNode.noteId) return [];
    return graph.citationsByNoteId.get(selectedNode.noteId) ?? [];
  }, [selectedNode, graph]);

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleFocusNode = (nodeId: string) => {
    const node = graph.nodeById.get(nodeId);
    if (!node) return;
    setSelectedNodeId(node.id);
    if (node.kind === 'note' && node.noteId) {
      setFocusNoteId(node.noteId);
      setScope('focus');
      handleResetView();
    } else if (node.kind === 'book' && node.bookId) {
      setFilterBookId(node.bookId);
      setScope('book');
      handleResetView();
    } else if (node.kind === 'tag' && node.tag) {
      setQuery(node.tag);
      setScope('all');
      handleResetView();
    }
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    const target = e.target as Element;
    if (target.closest('[data-graph-node="true"]')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      originX: pan.x,
      originY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = VIEW_WIDTH / Math.max(1, rect.width);
    const scaleY = VIEW_HEIGHT / Math.max(1, rect.height);
    setPan({
      x: dragRef.current.originX + (e.clientX - dragRef.current.startX) * scaleX,
      y: dragRef.current.originY + (e.clientY - dragRef.current.startY) * scaleY,
    });
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    if (!e.ctrlKey && !e.metaKey && Math.abs(e.deltaY) < 4) return;
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    setZoom((z) => Math.max(0.55, Math.min(2.6, Math.round(z * factor * 100) / 100)));
  };

  const renderNodeShape = (node: RelationshipNode, active: boolean, dimmed: boolean) => {
    const r = node.radius;
    const strokeColor = isEink
      ? isEinkDark
        ? '#FFFFFF'
        : '#000000'
      : active
        ? 'var(--vade-accent)'
        : node.kind === 'book'
          ? 'var(--vade-accent-muted)'
          : 'var(--vade-border)';
    const fillColor = isEink
      ? active
        ? isEinkDark
          ? '#FFFFFF'
          : '#000000'
        : isEinkDark
          ? '#000000'
          : '#FFFFFF'
      : node.kind === 'book'
        ? active
          ? 'var(--vade-accent)'
          : 'var(--vade-accent-soft)'
        : node.kind === 'tag'
          ? 'var(--vade-surface-hover)'
          : node.colorHex && !node.isOrphan
            ? node.colorHex
            : 'var(--vade-surface-card)';
    const labelColor = isEink
      ? isEinkDark
        ? '#FFFFFF'
        : '#000000'
      : 'var(--vade-ink)';

    return (
      <g
        key={node.id}
        data-graph-node="true"
        data-testid={`relationship-node-${node.id}`}
        transform={`translate(${node.x}, ${node.y})`}
        opacity={dimmed ? 0.28 : 1}
        tabIndex={0}
        role="button"
        aria-label={`${node.kind === 'book' ? 'Textbook' : node.kind === 'tag' ? 'Tag' : 'Note'}: ${node.label}. ${node.degree} connections.`}
        aria-pressed={active}
        onClick={() => setSelectedNodeId(node.id)}
        onDoubleClick={() => {
          if (node.kind === 'note' && node.noteId) onOpenNote(node.noteId);
          else handleFocusNode(node.id);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setSelectedNodeId(node.id);
          }
        }}
        className="cursor-pointer focus:outline-none"
      >
        {active && (
          <circle
            r={r + 6}
            fill="none"
            stroke={isEink ? (isEinkDark ? '#FFFFFF' : '#000000') : 'var(--vade-accent)'}
            strokeWidth={isEink ? 2 : 1.75}
            strokeOpacity={isEink ? 1 : 0.65}
          />
        )}
        {node.kind === 'book' ? (
          <rect
            x={-r}
            y={-r * 0.85}
            width={r * 2}
            height={r * 1.7}
            rx={6}
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth={active ? 2.5 : 1.5}
          />
        ) : node.kind === 'tag' ? (
          <polygon
            points={`0,${-r} ${r},0 0,${r} ${-r},0`}
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth={active ? 2.2 : 1.25}
          />
        ) : (
          <circle
            r={r}
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth={active ? 2.5 : 1.5}
            strokeDasharray={node.isOrphan ? '4 3' : undefined}
          />
        )}
        <text
          y={r + 15}
          textAnchor="middle"
          fontSize={node.kind === 'book' ? 12 : 11}
          fontWeight={active || node.kind === 'book' ? 600 : 500}
          fill={labelColor}
          className="select-none pointer-events-none"
        >
          {node.label.length > 24 ? `${node.label.slice(0, 22)}…` : node.label}
        </text>
      </g>
    );
  };

  const hasNotes = notes.length > 0;

  return (
    <div className="mt-4 space-y-4" data-testid="clinical-relationship-map">
      {/* Scope & Summary Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 pb-3 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Relationship scope">
          {(
            [
              { id: 'all', label: 'All Vault' },
              { id: 'focus', label: 'Focused' },
              { id: 'book', label: 'By Textbook' },
              { id: 'orphans', label: `Unlinked (${graph.stats.orphanNotes})` },
            ] as const
          ).map((item) => {
            const active = scope === item.id;
            const disabled =
              (item.id === 'focus' && !focusNoteId && !selectedNode?.noteId) ||
              (item.id === 'book' && books.length === 0);
            return (
              <button
                key={item.id}
                type="button"
                disabled={disabled}
                aria-pressed={active}
                data-testid={`relationship-scope-${item.id}`}
                onClick={() => {
                  if (item.id === 'focus' && !focusNoteId && selectedNode?.noteId) {
                    setFocusNoteId(selectedNode.noteId);
                  }
                  if (item.id === 'book' && !filterBookId && books[0]) {
                    setFilterBookId(books[0].id);
                  }
                  setScope(item.id);
                  handleResetView();
                }}
                className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap disabled:opacity-45 ${
                  active
                    ? 'bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white border-[var(--vade-accent-border)] eink:border-black eink-dark:border-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black'
                    : 'border-[var(--vade-border)] text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <p className="text-xs font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300">
          {graph.stats.linkedNotes} linked · {graph.stats.orphanNotes} unlinked ·{' '}
          {graph.stats.booksConnected} {graph.stats.booksConnected === 1 ? 'book' : 'books'} ·{' '}
          {graph.stats.wikilinkEdges + graph.stats.citationEdges} connections
        </p>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-col md:flex-row md:items-center gap-2.5">
        <div className="relative flex-1 min-w-0 flex items-center">
          <Search
            className="w-4 h-4 text-slate-400 dark:text-slate-500 eink:text-black eink-dark:text-white absolute start-3 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter notes, textbooks, or #tags..."
            aria-label="Filter relationship map"
            data-testid="relationship-search-input"
            className="w-full min-h-[42px] ps-9 pe-3 rounded-xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-[var(--vade-ink)] placeholder:text-slate-400"
          />
        </div>

        {scope === 'book' && books.length > 0 && (
          <div className="w-full md:w-56 shrink-0">
            <VadeSelect
              aria-label="Filter textbook"
              value={filterBookId}
              className="!min-h-[42px] text-xs"
              options={books.map((b) => ({ value: b.id, label: b.title }))}
              onChange={(next) => {
                setFilterBookId(next);
                handleResetView();
              }}
            />
          </div>
        )}

        {scope === 'focus' && (
          <div className="inline-flex items-center gap-1 shrink-0" role="group" aria-label="Connection depth">
            {([1, 2] as const).map((h) => (
              <button
                key={h}
                type="button"
                aria-pressed={maxHops === h}
                onClick={() => setMaxHops(h)}
                className={`min-h-[40px] px-3 rounded-lg text-xs font-medium border whitespace-nowrap ${
                  maxHops === h
                    ? 'bg-[var(--vade-accent-soft)] border-[var(--vade-accent-border)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black'
                    : 'border-[var(--vade-border)] text-slate-600 dark:text-slate-300'
                }`}
              >
                {h}-hop
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {scope !== 'orphans' && (
            <button
              type="button"
              aria-pressed={includeBooks}
              onClick={() => setIncludeBooks((v) => !v)}
              className={`min-h-[40px] px-3 rounded-lg text-xs font-medium border inline-flex items-center gap-1.5 whitespace-nowrap ${
                includeBooks
                  ? 'border-[var(--vade-accent-border)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black'
                  : 'border-[var(--vade-border)] text-slate-600 dark:text-slate-300'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Books</span>
            </button>
          )}
          <button
            type="button"
            aria-pressed={includeTags}
            data-testid="relationship-toggle-tags"
            onClick={() => setIncludeTags((v) => !v)}
            className={`min-h-[40px] px-3 rounded-lg text-xs font-medium border inline-flex items-center gap-1.5 whitespace-nowrap ${
              includeTags
                ? 'border-[var(--vade-accent-border)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black'
                : 'border-[var(--vade-border)] text-slate-600 dark:text-slate-300'
            }`}
          >
            <Hash className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Tags</span>
          </button>
          {scope === 'all' && (
            <button
              type="button"
              aria-pressed={includeOrphans}
              onClick={() => setIncludeOrphans((v) => !v)}
              className={`min-h-[40px] px-3 rounded-lg text-xs font-medium border whitespace-nowrap ${
                includeOrphans
                  ? 'border-[var(--vade-accent-border)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black'
                  : 'border-[var(--vade-border)] text-slate-600 dark:text-slate-300'
              }`}
            >
              Unlinked
            </button>
          )}
          <div className="vade-segmented-track inline-grid grid-cols-2 gap-0.5">
            <button
              type="button"
              aria-pressed={viewMode === 'graph'}
              data-testid="relationship-view-graph"
              onClick={() => setViewMode('graph')}
              className={`min-h-[36px] px-2.5 rounded-md text-xs font-semibold inline-flex items-center gap-1 ${
                viewMode === 'graph'
                  ? 'bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[var(--vade-ink)] eink:text-white eink-dark:text-black shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Network className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Map</span>
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'list'}
              data-testid="relationship-view-list"
              onClick={() => setViewMode('list')}
              className={`min-h-[36px] px-2.5 rounded-md text-xs font-semibold inline-flex items-center gap-1 ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[var(--vade-ink)] eink:text-white eink-dark:text-black shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <List className="w-3.5 h-3.5" aria-hidden="true" />
              <span>List</span>
            </button>
          </div>
        </div>
      </div>

      {!hasNotes ? (
        <div className="rounded-2xl border border-[var(--vade-border)] bg-[var(--vade-surface-card)] p-8 text-center">
          <Network className="w-7 h-7 mx-auto text-[var(--vade-accent-muted)]" aria-hidden="true" />
          <h2 className="mt-3 font-display text-lg font-medium text-[var(--vade-ink)]">
            No study notes to map yet
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Create notes with <span className="font-mono-num">[[wikilinks]]</span>, textbook citations, or <span className="font-mono-num">#tags</span> to visualize how clinical concepts connect across your library.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Graph Canvas OR Accessible List View */}
          <div className="lg:col-span-8 min-w-0">
            {viewMode === 'graph' ? (
              <div className="rounded-2xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black overflow-hidden">
                <div className="flex items-center justify-between gap-2 px-3.5 py-2 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="truncate">
                    Circle: Note · Rounded square: Textbook · Diamond: Tag
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      aria-label="Zoom out"
                      onClick={() => setZoom((z) => Math.max(0.55, Math.round((z - 0.18) * 100) / 100))}
                      className="vade-icon-btn !w-9 !h-9"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-mono-num w-10 text-center">
                      {Math.round(zoom * 100)}%
                    </span>
                    <button
                      type="button"
                      aria-label="Zoom in"
                      onClick={() => setZoom((z) => Math.min(2.6, Math.round((z + 0.18) * 100) / 100))}
                      className="vade-icon-btn !w-9 !h-9"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Reset map view"
                      onClick={handleResetView}
                      className="vade-icon-btn !w-9 !h-9"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {graph.nodes.length === 0 ? (
                  <div className="h-[360px] flex items-center justify-center p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                    No matching notes, textbooks, or tags in this scope.
                  </div>
                ) : (
                  <svg
                    role="img"
                    aria-label="Interactive clinical relationship map"
                    viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    onWheel={handleWheel}
                    className="w-full h-[360px] sm:h-[440px] lg:h-[520px] touch-none select-none cursor-grab active:cursor-grabbing bg-[var(--vade-surface-canvas)]/45 eink:bg-white eink-dark:bg-black"
                  >
                    <g
                      transform={`translate(${VIEW_WIDTH / 2 + pan.x}, ${VIEW_HEIGHT / 2 + pan.y}) scale(${zoom}) translate(${-VIEW_WIDTH / 2}, ${-VIEW_HEIGHT / 2})`}
                    >
                      {graph.edges.map((edge) => {
                        const src = graph.nodeById.get(edge.sourceId);
                        const dst = graph.nodeById.get(edge.targetId);
                        if (!src || !dst) return null;
                        const isRelated =
                          selectedNode &&
                          (edge.sourceId === selectedNode.id || edge.targetId === selectedNode.id);
                        const opacity = selectedNode ? (isRelated ? 0.95 : 0.16) : 0.55;
                        const stroke = isEink
                          ? isEinkDark
                            ? '#FFFFFF'
                            : '#000000'
                          : edge.hasMissingSource || edge.hasChangedSource
                            ? '#C2410C'
                            : edge.kind === 'citation'
                              ? 'var(--vade-accent)'
                              : 'var(--vade-border)';
                        return (
                          <line
                            key={edge.id}
                            x1={src.x}
                            y1={src.y}
                            x2={dst.x}
                            y2={dst.y}
                            stroke={stroke}
                            strokeWidth={isRelated ? 2.2 : edge.kind === 'citation' ? 1.6 : 1.2}
                            strokeOpacity={opacity}
                            strokeDasharray={
                              edge.hasMissingSource || edge.hasChangedSource
                                ? '5 4'
                                : edge.kind === 'tag'
                                  ? '2 3'
                                  : undefined
                            }
                          />
                        );
                      })}

                      {graph.nodes.map((node) => {
                        const active = selectedNode?.id === node.id;
                        const dimmed = Boolean(selectedNode && !neighborIds.has(node.id));
                        return renderNodeShape(node, active, dimmed);
                      })}
                    </g>
                  </svg>
                )}
              </div>
            ) : (
              <div
                data-testid="relationship-list-view"
                className="rounded-2xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black divide-y divide-[var(--vade-border-subtle)] overflow-hidden"
              >
                {graph.nodes.length === 0 ? (
                  <p className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                    No matching nodes in this scope.
                  </p>
                ) : (
                  graph.nodes.map((node) => {
                    const active = selectedNode?.id === node.id;
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => setSelectedNodeId(node.id)}
                        className={`w-full px-4 py-3 min-h-[48px] flex items-center justify-between gap-3 text-start text-xs transition-colors ${
                          active
                            ? 'bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black'
                            : 'hover:bg-[var(--vade-surface-hover)] text-[var(--vade-ink)]'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="font-medium truncate">{node.label}</p>
                          <p className="text-[11px] opacity-75 truncate">
                            {node.kind === 'book' ? 'Textbook' : node.kind === 'tag' ? 'Tag' : 'Note'} · {node.subtitle}
                          </p>
                        </div>
                        <span className="font-mono-num text-[11px] shrink-0 opacity-80">
                          {node.degree} {node.degree === 1 ? 'link' : 'links'}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            )}
          </div>

          {/* Selected Node Inspector */}
          <aside
            data-testid="relationship-inspector"
            className="lg:col-span-4 rounded-2xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black p-4 space-y-4 min-w-0"
          >
            {selectedNode ? (
              <>
                <div className="space-y-1">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {selectedNode.kind === 'book'
                      ? 'Textbook'
                      : selectedNode.kind === 'tag'
                        ? 'Clinical tag'
                        : selectedNode.isOrphan
                          ? 'Unlinked note'
                          : 'Study note'}
                  </p>
                  <h2 className="font-display text-base sm:text-lg font-medium text-[var(--vade-ink)] break-words">
                    {selectedNode.label}
                  </h2>
                  <p className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
                    {selectedNode.kind === 'note'
                      ? `${selectedNode.backlinkCount} backlinks · ${selectedNode.outgoingCount} outgoing · ${selectedNode.citationCount} citations`
                      : selectedNode.kind === 'book'
                        ? `${selectedNode.degree} citing notes · ${selectedNode.highlightCount} highlights · ${selectedNode.cardCount} cards`
                        : `${selectedNode.degree} tagged ${selectedNode.degree === 1 ? 'note' : 'notes'}`}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {selectedNode.kind === 'note' && selectedNode.noteId && (
                    <button
                      type="button"
                      data-testid="relationship-open-note-btn"
                      onClick={() => onOpenNote(selectedNode.noteId!)}
                      className="vade-btn-primary text-xs !min-h-[40px]"
                    >
                      <span>Open Note</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                  {selectedNode.kind === 'book' && selectedNode.bookId && (
                    <button
                      type="button"
                      disabled={!books.some((b) => b.id === selectedNode.bookId)}
                      onClick={() =>
                        onOpenLocation(selectedNode.bookId!, selectedNode.firstPageNumber ?? 1)
                      }
                      className="vade-btn-primary text-xs !min-h-[40px] disabled:opacity-45"
                    >
                      <span>Open Textbook</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                  <button
                    type="button"
                    data-testid="relationship-focus-node-btn"
                    onClick={() => handleFocusNode(selectedNode.id)}
                    className="vade-btn-secondary text-xs !min-h-[40px]"
                  >
                    <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Focus Here</span>
                  </button>
                </div>

                {selectedNoteCitations.length > 0 && (
                  <div className="space-y-1.5 pt-2 border-t border-[var(--vade-border-subtle)]">
                    <h3 className="text-xs font-semibold text-[var(--vade-ink)]">
                      Cited Pages ({selectedNoteCitations.length})
                    </h3>
                    <div className="space-y-1">
                      {selectedNoteCitations.map((cite, idx) => (
                        <button
                          key={`${cite.bookId}-${cite.pageNumber}-${idx}`}
                          type="button"
                          disabled={!cite.available}
                          onClick={() =>
                            onOpenLocation(cite.bookId, cite.pageNumber, cite.topicId)
                          }
                          className="w-full min-h-[38px] px-2.5 py-1.5 rounded-lg text-start text-xs hover:bg-[var(--vade-surface-hover)] disabled:opacity-50 flex items-center justify-between gap-2"
                        >
                          <span className="truncate">
                            {cite.bookTitle}
                            {cite.sourceChanged ? ' (changed)' : !cite.available ? ' (missing)' : ''}
                          </span>
                          <span className="font-mono-num text-[11px] text-slate-500 shrink-0">
                            p. {cite.pageNumber}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {selectedNeighbors.notes.length > 0 && (
                  <div className="space-y-1.5 pt-2 border-t border-[var(--vade-border-subtle)]">
                    <h3 className="text-xs font-semibold text-[var(--vade-ink)]">
                      Connected Notes ({selectedNeighbors.notes.length})
                    </h3>
                    <div className="space-y-1 max-h-48 overflow-y-auto">
                      {selectedNeighbors.notes.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => setSelectedNodeId(n.id)}
                          className="w-full min-h-[36px] px-2.5 py-1.5 rounded-lg text-start text-xs hover:bg-[var(--vade-surface-hover)] flex items-center justify-between gap-2"
                        >
                          <span className="truncate">{n.label}</span>
                          <span className="font-mono-num text-[11px] text-slate-500 shrink-0">
                            {n.degree}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {selectedNeighbors.books.length > 0 && selectedNode.kind !== 'note' && (
                  <div className="space-y-1.5 pt-2 border-t border-[var(--vade-border-subtle)]">
                    <h3 className="text-xs font-semibold text-[var(--vade-ink)]">
                      Textbooks ({selectedNeighbors.books.length})
                    </h3>
                    <div className="space-y-1">
                      {selectedNeighbors.books.map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setSelectedNodeId(b.id)}
                          className="w-full min-h-[36px] px-2.5 py-1.5 rounded-lg text-start text-xs hover:bg-[var(--vade-surface-hover)] truncate"
                        >
                          {b.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {selectedNeighbors.tags.length > 0 && (
                  <div className="space-y-1.5 pt-2 border-t border-[var(--vade-border-subtle)]">
                    <h3 className="text-xs font-semibold text-[var(--vade-ink)]">
                      Tags ({selectedNeighbors.tags.length})
                    </h3>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
                      {selectedNeighbors.tags.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setSelectedNodeId(t.id)}
                          className="underline underline-offset-2 text-[var(--vade-accent-text)] min-h-[32px]"
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Select any note, textbook, or tag to inspect its connections.
              </p>
            )}
          </aside>
        </div>
      )}
    </div>
  );
};
