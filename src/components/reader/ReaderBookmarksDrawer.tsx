import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  BookmarkPlus,
  ChevronDown,
  ChevronRight,
  CornerDownRight,
  Folder,
  FolderOpen,
  FolderPlus,
  Pill,
  Table2,
  Trash2,
  X,
} from 'lucide-react';
import type { BookBookmark, BookBookmarkCategory } from '../../types/vade';
import {
  BOOKMARK_CATEGORY_META,
  buildBookmarkTreeIndex,
  computeVisibleBookmarkRows,
  findBookmarkForPage,
  getBookmarkAncestorIds,
} from '../../lib/readerBookmarks';
import { useBackHandler } from '../../lib/backNavigation';
import { useDialogFocus } from '../../lib/focusManagement';
import { useScrollLock } from '../../lib/scrollLock';
import { PROSE_IME_PROPS } from '../../lib/keyboardViewport';

export interface SaveBookmarkInput {
  id?: string;
  pageNumber: number;
  label: string;
  category: BookBookmarkCategory;
  parentId?: string;
  isFolder?: boolean;
  createNew?: boolean;
}

interface ReaderBookmarksDrawerProps {
  open: boolean;
  bookTitle: string;
  currentPage: number;
  currentTopicTitle?: string;
  bookmarks: BookBookmark[];
  onClose: () => void;
  onSaveBookmark: (input: SaveBookmarkInput) => void;
  onDeleteBookmark: (bookmarkId: string) => void;
  onJumpToPage: (pageNumber: number) => void;
}

const CATEGORY_ORDER: BookBookmarkCategory[] = ['dosing', 'crisis', 'table', 'general'];

export const ReaderBookmarksDrawer: React.FC<ReaderBookmarksDrawerProps> = React.memo(
  ({
    open,
    bookTitle,
    currentPage,
    currentTopicTitle,
    bookmarks,
    onClose,
    onSaveBookmark,
    onDeleteBookmark,
    onJumpToPage,
  }) => {
    const existingOnPage = findBookmarkForPage(bookmarks, currentPage);
    const [formMode, setFormMode] = useState<'pin' | 'folder'>('pin');
    const [editingBookmarkId, setEditingBookmarkId] = useState<string | undefined>(undefined);
    const [labelDraft, setLabelDraft] = useState('');
    const [categoryDraft, setCategoryDraft] = useState<BookBookmarkCategory>('dosing');
    const [parentIdDraft, setParentIdDraft] = useState<string>('');
    const [filterCategory, setFilterCategory] = useState<'all' | BookBookmarkCategory>('all');
    const [expandedIds, setExpandedIds] = useState<Set<string>>(() => {
      const initial = new Set<string>();
      for (const bm of bookmarks) {
        if (bm.isFolder || bookmarks.some((other) => other.parentId === bm.id)) {
          initial.add(bm.id);
        }
      }
      return initial;
    });
    const drawerRef = useRef<HTMLDivElement>(null);
    const labelInputRef = useRef<HTMLInputElement>(null);

    useScrollLock(open);
    useDialogFocus(open, { containerRef: drawerRef });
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

    const treeIndex = useMemo(() => buildBookmarkTreeIndex(bookmarks), [bookmarks]);

    // Build flat ordered options for "Nest under" selector with visual hierarchy
    const parentSelectOptions = useMemo(() => {
      const opts: Array<{ id: string; label: string; depth: number; isFolder: boolean }> = [];
      const walkOpts = (nodes: BookBookmark[], depth: number, seen: Set<string>) => {
        for (const bm of nodes) {
          if (seen.has(bm.id)) continue;
          seen.add(bm.id);
          opts.push({
            id: bm.id,
            label: bm.isFolder ? bm.label : `${bm.label} (p. ${bm.pageNumber})`,
            depth,
            isFolder: Boolean(bm.isFolder),
          });
          const children = treeIndex.childrenByParent.get(bm.id) ?? [];
          if (children.length > 0 && depth < 4) {
            walkOpts(children, depth + 1, seen);
          }
        }
      };
      walkOpts(treeIndex.roots, 0, new Set<string>());
      return opts;
    }, [treeIndex]);

    useEffect(() => {
      if (!open) return;
      setFormMode('pin');
      if (existingOnPage) {
        setEditingBookmarkId(existingOnPage.id);
        setLabelDraft(existingOnPage.label);
        setCategoryDraft(existingOnPage.category);
        setParentIdDraft(existingOnPage.parentId ?? '');
      } else {
        setEditingBookmarkId(undefined);
        setLabelDraft(currentTopicTitle ? `${currentTopicTitle} (p. ${currentPage})` : '');
        setCategoryDraft('dosing');
        setParentIdDraft('');
      }
    }, [
      open,
      currentPage,
      existingOnPage?.id,
      existingOnPage?.label,
      existingOnPage?.category,
      existingOnPage?.parentId,
      currentTopicTitle,
    ]);

    // Ensure ancestors of current page bookmark are expanded on open
    useEffect(() => {
      if (!open || !existingOnPage) return;
      const ancestors = getBookmarkAncestorIds(existingOnPage.id, treeIndex.byId);
      if (ancestors.length === 0) return;
      setExpandedIds((prev) => {
        if (ancestors.every((id) => prev.has(id))) return prev;
        const next = new Set(prev);
        for (const id of ancestors) next.add(id);
        return next;
      });
    }, [open, existingOnPage?.id, treeIndex]);

    const visibleRows = useMemo(
      () => computeVisibleBookmarkRows(treeIndex, expandedIds, filterCategory, ''),
      [treeIndex, expandedIds, filterCategory]
    );

    if (!open) return null;

    const nonFolderBookmarks = bookmarks.filter((b) => !b.isFolder);

    const renderCategoryIcon = (cat: BookBookmarkCategory) => {
      switch (cat) {
        case 'dosing':
          return <Pill className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
        case 'crisis':
          return <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
        case 'table':
          return <Table2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
        default:
          return <Bookmark className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
      }
    };

    const toggleExpand = (id: string) => {
      setExpandedIds((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });
    };

    const expandBranchAndAncestors = (parentId: string | undefined) => {
      if (!parentId) return;
      setExpandedIds((prev) => {
        const next = new Set(prev);
        next.add(parentId);
        for (const ancId of getBookmarkAncestorIds(parentId, treeIndex.byId)) {
          next.add(ancId);
        }
        return next;
      });
    };

    const handleStartPinUnder = (parentBm: BookBookmark) => {
      setFormMode('pin');
      setEditingBookmarkId(undefined);
      setParentIdDraft(parentBm.id);
      setLabelDraft(currentTopicTitle ? `${currentTopicTitle} (p. ${currentPage})` : '');
      expandBranchAndAncestors(parentBm.id);
      window.setTimeout(() => labelInputRef.current?.focus(), 0);
    };

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      const targetParentId = parentIdDraft || undefined;
      if (targetParentId) {
        expandBranchAndAncestors(targetParentId);
      }

      if (formMode === 'folder') {
        const folderName = labelDraft.trim() || 'New Folder';
        onSaveBookmark({
          pageNumber: 0,
          label: folderName,
          category: 'general',
          parentId: targetParentId,
          isFolder: true,
          createNew: true,
        });
        setFormMode('pin');
        setEditingBookmarkId(existingOnPage?.id);
        setLabelDraft(
          existingOnPage?.label ??
            (currentTopicTitle ? `${currentTopicTitle} (p. ${currentPage})` : '')
        );
        return;
      }

      const cleanLabel = labelDraft.trim() || `Page ${currentPage}`;
      onSaveBookmark({
        id: editingBookmarkId,
        pageNumber: currentPage,
        label: cleanLabel,
        category: categoryDraft,
        parentId: targetParentId,
        createNew: !editingBookmarkId,
      });
    };

    const selectedParent = parentIdDraft ? treeIndex.byId.get(parentIdDraft) : undefined;

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Quick Bookmarks and Pinned Protocols"
        data-testid="reader-bookmarks-drawer"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs overscroll-none vade-backdrop-in"
      >
        <div
          ref={drawerRef}
          className="w-full max-w-sm h-full rounded-l-2xl overflow-hidden bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border-l border-slate-200 dark:border-[#232B35] eink:border-l-[1.5px] eink:border-black eink-dark:border-l-[1.5px] eink-dark:border-white flex flex-col vade-drawer-right"
        >
          {/* Header */}
          <div className="pt-safe border-b border-slate-200 dark:border-[#232B35] eink:border-black eink-dark:border-white">
            <div className="px-5 py-4 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="font-display text-base font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white truncate">
                  Pinned Protocols &amp; Bookmarks
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate">
                  {bookTitle} · Nested folders &amp; 1-tap recall
                </p>
              </div>
              <button
                type="button"
                aria-label="Close pinned bookmarks"
                onClick={onClose}
                className="min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1E2630] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Pin Page / New Folder Form */}
          <form
            onSubmit={handleSubmit}
            className="p-4 border-b border-slate-200/80 dark:border-[#1E252D] eink:border-black eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217]/80 eink:bg-white eink-dark:bg-black space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white truncate">
                {formMode === 'folder'
                  ? 'New Bookmark Folder'
                  : editingBookmarkId
                    ? `Update Pin on p. ${currentPage}`
                    : selectedParent
                      ? `Pin p. ${currentPage} inside "${selectedParent.label}"`
                      : `Pin Current Page (p. ${currentPage})`}
              </span>
              <button
                type="button"
                data-testid="toggle-new-bookmark-folder-btn"
                onClick={() => {
                  if (formMode === 'folder') {
                    setFormMode('pin');
                    setEditingBookmarkId(existingOnPage?.id);
                    setLabelDraft(
                      existingOnPage?.label ??
                        (currentTopicTitle ? `${currentTopicTitle} (p. ${currentPage})` : '')
                    );
                  } else {
                    setFormMode('folder');
                    setEditingBookmarkId(undefined);
                    setLabelDraft('');
                    window.setTimeout(() => labelInputRef.current?.focus(), 0);
                  }
                }}
                className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg border text-[11px] font-medium shrink-0 transition-colors ${
                  formMode === 'folder'
                    ? 'bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black border-transparent'
                    : 'bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white border-slate-200 dark:border-[#2A333E] eink:border-black eink-dark:border-white'
                }`}
              >
                <FolderPlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{formMode === 'folder' ? 'Pin Page' : 'New Folder'}</span>
              </button>
            </div>

            {formMode === 'pin' && (
              <div className="grid grid-cols-4 gap-1" role="radiogroup" aria-label="Bookmark category">
                {CATEGORY_ORDER.map((cat) => {
                  const selected = categoryDraft === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setCategoryDraft(cat)}
                      className={`min-h-[40px] px-2.5 py-1.5 rounded-xl text-[11px] font-medium border flex items-center justify-center gap-1 transition-colors ${
                        selected
                          ? 'bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black border-transparent'
                          : 'bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white'
                      }`}
                    >
                      {renderCategoryIcon(cat)}
                      <span className="truncate">{BOOKMARK_CATEGORY_META[cat].shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {parentSelectOptions.length > 0 && (
              <div className="flex items-center gap-2">
                <label
                  htmlFor="bookmark-parent-select"
                  className="text-[11px] font-medium text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white shrink-0"
                >
                  Nest under
                </label>
                <select
                  id="bookmark-parent-select"
                  data-testid="bookmark-parent-select"
                  value={parentIdDraft}
                  onChange={(e) => {
                    const nextParent = e.target.value;
                    setParentIdDraft(nextParent);
                    if (
                      formMode === 'pin' &&
                      existingOnPage &&
                      nextParent !== (existingOnPage.parentId ?? '')
                    ) {
                      setEditingBookmarkId(undefined);
                    }
                  }}
                  className="flex-1 min-w-0 min-h-[38px] px-2.5 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-xs text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white"
                >
                  <option value="">Top level (no parent)</option>
                  {parentSelectOptions
                    .filter((opt) => opt.id !== editingBookmarkId)
                    .map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {`${'\u00A0\u00A0'.repeat(opt.depth)}${opt.depth > 0 ? '└ ' : ''}${opt.label}`}
                      </option>
                    ))}
                </select>
              </div>
            )}

            <div className="flex items-center gap-2">
              <input
                ref={labelInputRef}
                type="text"
                {...PROSE_IME_PROPS}
                value={labelDraft}
                onChange={(e) => setLabelDraft(e.target.value)}
                placeholder={
                  formMode === 'folder'
                    ? 'e.g., Airway & Crisis Protocols'
                    : BOOKMARK_CATEGORY_META[categoryDraft].placeholder
                }
                aria-label={formMode === 'folder' ? 'Folder name' : 'Bookmark label'}
                data-testid="bookmark-label-input"
                className="flex-1 min-w-0 min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-[#1E4D45]/35 dark:focus:ring-[#4DA897]/35 eink:focus:ring-black eink-dark:focus:ring-white"
              />
              <button
                type="submit"
                data-testid="pin-current-page-submit"
                className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink:hover:bg-neutral-800 eink-dark:bg-white eink-dark:hover:bg-neutral-200 text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold transition-colors shrink-0"
              >
                {formMode === 'folder' ? (
                  <>
                    <FolderPlus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Create</span>
                  </>
                ) : (
                  <>
                    <BookmarkPlus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{editingBookmarkId ? 'Update' : 'Pin'}</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Filter Row */}
          {bookmarks.length > 0 && (
            <div className="px-4 py-2 border-b border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white flex items-center gap-1 overflow-x-auto">
              <button
                type="button"
                onClick={() => setFilterCategory('all')}
                className={`min-h-[40px] px-3 py-1.5 rounded-xl text-[11px] font-medium whitespace-nowrap transition-colors ${
                  filterCategory === 'all'
                    ? 'bg-slate-900 dark:bg-slate-100 eink:bg-black eink-dark:bg-white text-white dark:text-slate-900 eink:text-white eink-dark:text-black'
                    : 'text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900'
                }`}
              >
                All ({nonFolderBookmarks.length || bookmarks.length})
              </button>
              {CATEGORY_ORDER.map((cat) => {
                const count = nonFolderBookmarks.filter((b) => b.category === cat).length;
                if (count === 0) return null;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFilterCategory(cat)}
                    className={`min-h-[40px] px-3 py-1.5 rounded-xl text-[11px] font-medium whitespace-nowrap transition-colors ${
                      filterCategory === cat
                        ? 'bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black'
                        : 'text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900'
                    }`}
                  >
                    {BOOKMARK_CATEGORY_META[cat].shortLabel} ({count})
                  </button>
                );
              })}
            </div>
          )}

          {/* Nested Pinned Bookmarks Tree */}
          <div
            data-vade-scroll-container="true"
            className="flex-1 min-h-0 overflow-y-auto overscroll-contain divide-y divide-slate-100 dark:divide-[#1E252D] eink:divide-black eink-dark:divide-white pb-safe"
          >
            {visibleRows.length === 0 ? (
              <div className="px-6 py-10 text-center space-y-1.5">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white">
                  No pinned pages yet
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 leading-relaxed">
                  Pin dosing tables, crisis checklists, or organize bookmarks into nested folders above.
                </p>
              </div>
            ) : (
              visibleRows.map((row) => {
                const bm = row.bookmark;
                const isFolder = Boolean(bm.isFolder);
                const isCurrent = !isFolder && bm.pageNumber === currentPage;
                const indentPx = treeIndex.anyNested ? Math.min(row.depth, 4) * 14 : 0;

                return (
                  <div
                    key={bm.id}
                    data-testid={isFolder ? `bookmark-folder-${bm.id}` : `bookmark-item-${bm.pageNumber}`}
                    data-depth={row.depth}
                    style={{ paddingLeft: `${12 + indentPx}px` }}
                    className={`pr-3 py-2.5 flex items-center justify-between gap-1.5 min-w-0 ${
                      isCurrent
                        ? 'bg-[#1E4D45]/[0.06] dark:bg-[#4DA897]/12 eink:bg-neutral-100 eink-dark:bg-neutral-900'
                        : ''
                    }`}
                  >
                    {row.hasChildren ? (
                      <button
                        type="button"
                        data-testid={`bookmark-branch-toggle-${bm.id}`}
                        aria-label={row.isExpanded ? `Collapse ${bm.label}` : `Expand ${bm.label}`}
                        aria-expanded={row.isExpanded}
                        onClick={() => toggleExpand(bm.id)}
                        className="min-h-[44px] min-w-[36px] shrink-0 flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1E2630]"
                      >
                        {row.isExpanded ? (
                          <ChevronDown className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <ChevronRight className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                    ) : treeIndex.anyNested ? (
                      <span
                        aria-hidden="true"
                        className={
                          row.depth > 0
                            ? 'w-3 self-stretch border-l border-slate-200 dark:border-[#26303B] eink:border-black/40 eink-dark:border-white/40 ml-1 shrink-0'
                            : 'w-2 shrink-0'
                        }
                      />
                    ) : null}

                    <button
                      type="button"
                      onClick={() => {
                        if (isFolder) {
                          if (row.hasChildren) {
                            toggleExpand(bm.id);
                          } else if (row.firstTargetPage !== null) {
                            onJumpToPage(row.firstTargetPage);
                            onClose();
                          }
                          return;
                        }
                        onJumpToPage(bm.pageNumber);
                        onClose();
                      }}
                      className="min-w-0 flex-1 text-left flex items-start gap-2.5 group py-0.5"
                    >
                      <span
                        className={`mt-0.5 w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${
                          isFolder
                            ? 'bg-slate-100 dark:bg-[#1D252F] text-slate-700 dark:text-slate-200 eink:bg-white eink:border eink:border-black eink:text-black eink-dark:bg-black eink-dark:border eink-dark:border-white eink-dark:text-white'
                            : bm.category === 'crisis'
                              ? 'bg-rose-500/12 text-rose-700 dark:text-rose-300 eink:bg-white eink:border eink:border-black eink:text-black eink-dark:bg-black eink-dark:border eink-dark:border-white eink-dark:text-white'
                              : 'bg-[#1E4D45]/10 dark:bg-[#4DA897]/15 text-[#1E4D45] dark:text-[#7CD0BF] eink:bg-white eink:border eink:border-black eink:text-black eink-dark:bg-black eink-dark:border eink-dark:border-white eink-dark:text-white'
                        }`}
                      >
                        {isFolder ? (
                          row.isExpanded ? (
                            <FolderOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          ) : (
                            <Folder className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          )
                        ) : (
                          renderCategoryIcon(bm.category)
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate group-hover:text-[#1E4D45] dark:group-hover:text-[#7CD0BF] eink:group-hover:underline eink-dark:group-hover:underline">
                          {bm.label}
                        </p>
                        <p className="mt-0.5 text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate">
                          {isFolder
                            ? `${row.descendantCount} ${row.descendantCount === 1 ? 'item' : 'items'}${
                                row.firstTargetPage ? ` · starts p. ${row.firstTargetPage}` : ''
                              }`
                            : `${BOOKMARK_CATEGORY_META[bm.category].shortLabel} · p. ${bm.pageNumber}`}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        data-testid={`bookmark-pin-sub-${bm.id}`}
                        aria-label={`Pin nested bookmark inside ${bm.label}`}
                        title={`Pin p. ${currentPage} inside ${bm.label}`}
                        onClick={() => handleStartPinUnder(bm)}
                        className="min-h-[44px] min-w-[38px] flex items-center justify-center rounded-xl text-slate-400 dark:text-slate-400 hover:text-[#1E4D45] dark:hover:text-[#7CD0BF] eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F]"
                      >
                        <CornerDownRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${isFolder ? 'folder' : 'bookmark'} ${bm.label}`}
                        onClick={() => onDeleteBookmark(bm.id)}
                        className="min-h-[44px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-400 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    );
  }
);

ReaderBookmarksDrawer.displayName = 'ReaderBookmarksDrawer';
