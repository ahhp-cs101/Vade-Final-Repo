import { modalFocusRef } from '../../lib/focusManagement';
import { VadeSelect } from '../VadeSelect';
import { navigateChoices } from '../SegmentedTabs';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  ChevronDown,
  Columns2,
  Eye,
  Highlighter,
  Layers,
  NotebookPen,
  Palette,
  Pencil,
  Plus,
  X,
} from 'lucide-react';
import type {
  DisplayTheme,
  NoteAppearanceSettings,
  PdfAnnotation,
  StudyNote,
  StudyNoteFolder,
  StudyNoteMediaMeta,
  StudyNotebook,
  TextbookMeta,
} from '../../types/vade';
import {
  createVaultEntityId,
  formatTextbookCitationMarkdown,
  mergeTagsWithInlineContent,
  normalizeNoteTitleKey,
  resolveNoteLinkGraph,
} from '../../lib/studyNotesVault';
import {
  CLINICAL_NOTE_TEMPLATES,
  applyTemplateToNoteContent,
  type ClinicalNoteTemplate,
} from '../../lib/studyNoteTemplates';
import { distillChapterToStudyNote } from '../../lib/chapterDistiller';
import { findTopicForPage } from '../../lib/topicEngine';
import {
  loadWorkspaceNoteAppearance,
  resolveEffectiveNoteAppearance,
  saveWorkspaceNoteAppearance,
} from '../../lib/noteAppearance';
import { toggleMarkdownChecklistLine } from '../../lib/markdownEngine';
import { useBackHandler } from '../../lib/backNavigation';
import { useScrollLock } from '../../lib/scrollLock';
import { PROSE_IME_PROPS, useKeyboardViewport } from '../../lib/keyboardViewport';
import { MarkdownRichText } from '../MarkdownRichText';
import { UnifiedMarkdownEditor } from '../noteEditor/UnifiedMarkdownEditor';
import { NoteStyledCanvas } from '../noteEditor/NoteStyledCanvas';
import { NoteAppearancePopover } from '../noteEditor/NoteAppearancePopover';

export interface ReaderStudyNoteDrawerProps {
  open: boolean;
  book: TextbookMeta;
  currentPage: number;
  currentTopicId?: string;
  currentTopicTitle?: string;
  selectionText?: string;
  displayTheme: DisplayTheme;
  notes: StudyNote[];
  notebooks: StudyNotebook[];
  folders: StudyNoteFolder[];
  annotations?: PdfAnnotation[];
  noteMediaMeta?: StudyNoteMediaMeta[];
  activeNoteId: string | null;
  onSelectNoteId: (noteId: string) => void;
  onSaveNoteImmediate: (note: StudyNote) => void;
  onScheduleNoteAutosave: (note: StudyNote) => void;
  onOpenOrCreateDailyNote: () => StudyNote;
  onOpenBookCitation: (bookId: string, pageNumber: number, topicId?: string) => void;
  onOpenNoteInTab?: (noteId: string) => void;
  onFlashNotice?: (msg: string) => void;
  onClose: () => void;
  openEditRequestNonce?: number;
}

export const ReaderStudyNoteDrawer: React.FC<ReaderStudyNoteDrawerProps> = React.memo(
  ({
    open,
    book,
    currentPage,
    currentTopicId,
    currentTopicTitle,
    selectionText,
    displayTheme,
    notes,
    notebooks,
    annotations = [],
    noteMediaMeta = [],
    activeNoteId,
    onSelectNoteId,
    onSaveNoteImmediate,
    onScheduleNoteAutosave,
    onOpenOrCreateDailyNote,
    onOpenBookCitation,
    onOpenNoteInTab,
    onFlashNotice,
    onClose,
    openEditRequestNonce = 0,
  }) => {
    const { layoutWidth, bottomInset, isKeyboardOpen } = useKeyboardViewport();
    const isDesktopSplit = layoutWidth >= 1024;
    const isMobileOverlay = open && !isDesktopSplit;

    useScrollLock(isMobileOverlay);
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

    const [mode, setMode] = useState<'read' | 'split' | 'edit'>('read');
    const [showTemplates, setShowTemplates] = useState(false);
    const [readAppearanceOpen, setReadAppearanceOpen] = useState(false);
    const [workspaceDefaultAppearance, setWorkspaceDefaultAppearance] =
      useState<NoteAppearanceSettings>(() => loadWorkspaceNoteAppearance());

    const titleInputRef = useRef<HTMLInputElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const templateMenuRef = useRef<HTMLDivElement>(null);
    const templateDropdownRef = useRef<HTMLDivElement>(null);

    const sortedNotes = useMemo(() => {
      return [...notes].sort((a, b) => {
        if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
        const aCitesBook = a.bookCitations.some((c) => c.bookId === book.id);
        const bCitesBook = b.bookCitations.some((c) => c.bookId === book.id);
        if (aCitesBook !== bCitesBook) return aCitesBook ? -1 : 1;
        return b.updatedAt - a.updatedAt;
      });
    }, [notes, book.id]);

    const activeNote = useMemo(() => {
      if (activeNoteId) {
        const hit = notes.find((n) => n.id === activeNoteId);
        if (hit) return hit;
      }
      return sortedNotes[0] ?? null;
    }, [activeNoteId, notes, sortedNotes]);

    const notebooksById = useMemo(
      () => new Map(notebooks.map((nb) => [nb.id, nb])),
      [notebooks]
    );
    const linkGraph = useMemo(() => resolveNoteLinkGraph(notes), [notes]);

    const effectiveAppearance = useMemo(
      () => resolveEffectiveNoteAppearance(activeNote?.appearance, workspaceDefaultAppearance),
      [activeNote?.appearance, workspaceDefaultAppearance]
    );

    useEffect(() => {
      if (!open) {
        setShowTemplates(false);
        setReadAppearanceOpen(false);
      }
    }, [open]);

    const prevEditRequestNonceRef = useRef<number>(openEditRequestNonce);
    useEffect(() => {
      if (open && openEditRequestNonce > 0 && openEditRequestNonce !== prevEditRequestNonceRef.current) {
        prevEditRequestNonceRef.current = openEditRequestNonce;
        setMode(isDesktopSplit ? 'split' : 'edit');
        window.setTimeout(() => {
          const el = textareaRef.current;
          if (el) {
            el.focus();
            el.setSelectionRange(el.value.length, el.value.length);
            el.scrollTop = el.scrollHeight;
          }
        }, 60);
      } else {
        prevEditRequestNonceRef.current = openEditRequestNonce;
      }
    }, [open, openEditRequestNonce, isDesktopSplit]);

    useEffect(() => {
      if (!showTemplates) return;
      const onPointerDown = (e: PointerEvent) => {
        const target = e.target as Node | null;
        if (
          templateMenuRef.current &&
          target &&
          !templateMenuRef.current.contains(target) &&
          !templateDropdownRef.current?.contains(target)
        ) {
          setShowTemplates(false);
        }
      };
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setShowTemplates(false);
        }
      };
      window.addEventListener('pointerdown', onPointerDown);
      window.addEventListener('keydown', onKey);
      return () => {
        window.removeEventListener('pointerdown', onPointerDown);
        window.removeEventListener('keydown', onKey);
      };
    }, [showTemplates]);

    const updateActiveNote = useCallback(
      (patch: Partial<StudyNote>, immediate = false) => {
        if (!activeNote) return;
        const nextContent = patch.content !== undefined ? patch.content : activeNote.content;
        const prevContentTags = new Set(mergeTagsWithInlineContent([], activeNote.content));
        const baseTags =
          patch.tags !== undefined
            ? patch.tags
            : activeNote.tags.filter((t) => !prevContentTags.has(t));
        const nextNote: StudyNote = {
          ...activeNote,
          ...patch,
          tags: mergeTagsWithInlineContent(baseTags, nextContent),
          updatedAt: Date.now(),
        };
        if (immediate) onSaveNoteImmediate(nextNote);
        else onScheduleNoteAutosave(nextNote);
      },
      [activeNote, onSaveNoteImmediate, onScheduleNoteAutosave]
    );

    const createNewNote = useCallback(
      (overrides?: { title?: string; content?: string; tags?: string[] }) => {
        const now = Date.now();
        const initialContent = overrides?.content ?? '';
        const created: StudyNote = {
          id: createVaultEntityId('note'),
          title:
            overrides?.title?.trim() ||
            (currentTopicTitle ? `${currentTopicTitle} Notes` : `${book.title} Notes`),
          content: initialContent,
          tags: mergeTagsWithInlineContent(overrides?.tags ?? [], initialContent),
          bookCitations: [],
          pinned: false,
          createdAt: now,
          updatedAt: now,
        };
        onSaveNoteImmediate(created);
        onSelectNoteId(created.id);
        setMode('edit');
        setShowTemplates(false);
        window.setTimeout(() => {
          if (!overrides?.title && titleInputRef.current) {
            titleInputRef.current.focus();
            titleInputRef.current.select();
          } else {
            textareaRef.current?.focus();
          }
        }, 40);
        return created;
      },
      [book.title, currentTopicTitle, onSaveNoteImmediate, onSelectNoteId]
    );

    const handleOpenDaily = () => {
      const daily = onOpenOrCreateDailyNote();
      onSelectNoteId(daily.id);
      setMode(daily.content.trim() ? 'read' : 'edit');
      onFlashNotice?.(`Daily Note (${daily.dailyDateIso ?? 'today'})`);
    };

    const handleApplyTemplate = (tpl: ClinicalNoteTemplate) => {
      setShowTemplates(false);
      if (!activeNote || activeNote.content.trim().length > 0) {
        createNewNote({
          title: tpl.defaultTitle,
          content: tpl.body,
          tags: tpl.defaultTags,
        });
        onFlashNotice?.(`New note from ${tpl.label}`);
        return;
      }
      const applied = applyTemplateToNoteContent(
        activeNote.title,
        activeNote.content,
        activeNote.tags,
        tpl
      );
      updateActiveNote(
        {
          title: applied.nextTitle,
          content: applied.nextContent,
          tags: applied.nextTags,
        },
        true
      );
      setMode('edit');
      window.setTimeout(() => textareaRef.current?.focus(), 30);
    };

    const handleCiteOrAppendSelection = (includeSelection: boolean) => {
      const citationRecord = {
        id: createVaultEntityId('cit'),
        bookId: book.id,
        bookTitle: book.title,
        pageNumber: currentPage,
        topicId: currentTopicId,
        topicTitle: currentTopicTitle,
      };
      const citationMarkdown = formatTextbookCitationMarkdown(citationRecord);
      const trimmedSel = includeSelection ? (selectionText ?? '').trim() : '';
      const snippet = trimmedSel
        ? `> ${trimmedSel.replace(/\r?\n/g, '\n> ')}\n${citationMarkdown}`
        : citationMarkdown;

      const targetNote =
        activeNote ??
        createNewNote({
          title: currentTopicTitle || `${book.title} Notes`,
          content: '',
        });

      const alreadyCited = targetNote.bookCitations.some(
        (c) => c.bookId === book.id && c.pageNumber === currentPage
      );
      const nextCitations = alreadyCited
        ? targetNote.bookCitations
        : [...targetNote.bookCitations, citationRecord];

      const nextContent = targetNote.content.trim()
        ? `${targetNote.content.trimEnd()}\n\n${snippet}`
        : snippet;

      const updated: StudyNote = {
        ...targetNote,
        content: nextContent,
        bookCitations: nextCitations,
        tags: mergeTagsWithInlineContent(targetNote.tags, nextContent),
        updatedAt: Date.now(),
      };
      onSaveNoteImmediate(updated);
      onSelectNoteId(updated.id);
      onFlashNotice?.(
        trimmedSel
          ? `Appended passage & p. ${currentPage} citation to "${updated.title}"`
          : `Cited p. ${currentPage} in "${updated.title}"`
      );
    };

    const handleDistillChapter = () => {
      if (activeNote) {
        onSaveNoteImmediate(activeNote);
      }
      const resolvedTopic =
        (currentTopicId ? book.topics.find((t) => t.id === currentTopicId) : null) ??
        findTopicForPage(book.topics, currentPage) ??
        null;
      const res = distillChapterToStudyNote({
        book,
        topic: resolvedTopic,
        annotations,
      });
      onSaveNoteImmediate(res.note);
      onSelectNoteId(res.note.id);
      setMode('read');
      const annotationTotal =
        res.stats.highlightCount + res.stats.underlineCount + res.stats.noteCount;
      const details = [
        `${annotationTotal} highlight${annotationTotal === 1 ? '' : 's'}`,
        ...(res.stats.bookmarkCount > 0
          ? [`${res.stats.bookmarkCount} protocol${res.stats.bookmarkCount === 1 ? '' : 's'}`]
          : []),
      ].join(' & ');
      onFlashNotice?.(`Distilled ${details} into "${res.note.title}"`);
    };

    if (!open) return null;

    const resolveEmbedNote = (target: string) => {
      const hit = linkGraph.byNormalizedTitle.get(normalizeNoteTitleKey(target));
      if (!hit || hit.id === activeNote?.id) return null;
      return { title: hit.title, content: hit.content };
    };

    const activeNotebook = activeNote?.notebookId
      ? notebooksById.get(activeNote.notebookId)
      : undefined;

    const drawerSurface = (
      <aside
        aria-label="Quick Study Note Drawer"
        data-testid="reader-study-note-drawer"
        onClick={(e) => e.stopPropagation()}
        className={
          isDesktopSplit
            ? 'relative z-40 w-[390px] xl:w-[440px] shrink-0 h-full bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border-s border-[var(--vade-border)] eink:border-l-[1.5px] eink:border-black eink-dark:border-l-[1.5px] eink-dark:border-white flex flex-col overflow-hidden'
            : 'w-full max-w-md h-full rounded-s-2xl overflow-hidden bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border-s border-[var(--vade-border)] eink:border-l-[1.5px] eink:border-black eink-dark:border-l-[1.5px] eink-dark:border-white flex flex-col vade-drawer-right'
        }
      >
        {/* Header */}
        <div className="pt-safe border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white shrink-0">
          <div className="relative px-4 py-3 flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <NotebookPen
                  className="w-4 h-4 shrink-0 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white"
                  aria-hidden="true"
                />
                <h2 className="font-display text-sm sm:text-base font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate">
                  Quick Study Notes
                </h2>
              </div>
              <p className="mt-0.5 text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate">
                {book.title} · p. {currentPage}
                {currentTopicTitle ? ` · ${currentTopicTitle}` : ''}
              </p>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                data-testid="drawer-daily-note-btn"
                onClick={handleOpenDaily}
                title="Open Today's Daily Note"
                aria-label="Open Today's Daily Note"
                className="vade-icon-btn"
              >
                <CalendarDays className="w-4 h-4" />
              </button>

              <div ref={templateMenuRef} className="relative">
                <button
                  type="button"
                  data-testid="drawer-template-menu-btn"
                  onClick={() => setShowTemplates((v) => !v)}
                  title="Clinical Templates"
                  aria-label="Create note from clinical template"
                  aria-expanded={showTemplates}
                  aria-haspopup="menu"
                  className="vade-icon-btn"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                data-testid="drawer-new-note-btn"
                onClick={() => createNewNote()}
                title="New Study Note"
                aria-label="Create new study note"
                className="vade-icon-btn"
              >
                <Plus className="w-4 h-4" />
              </button>

              {activeNote && onOpenNoteInTab && (
                <button
                  type="button"
                  data-testid="drawer-open-in-notebook-btn"
                  onClick={() => {
                    onSaveNoteImmediate(activeNote);
                    onOpenNoteInTab(activeNote.id);
                  }}
                  title="Open full view in Notebook tab"
                  aria-label="Open note in Notebook tab"
                  className="vade-icon-btn"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              )}

              <button
                type="button"
                data-testid="drawer-close-btn"
                onClick={() => {
                  if (activeNote) onSaveNoteImmediate(activeNote);
                  onClose();
                }}
                aria-label="Close Quick Study Notes"
                className="vade-icon-btn"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {showTemplates && (
              <div
                ref={templateDropdownRef}
                role="menu"
                aria-label="Clinical note templates"
                className="absolute end-3 top-full mt-1 z-50 w-[min(15rem,calc(100%-1.5rem))] rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-xl py-1 overflow-hidden"
              >
                {CLINICAL_NOTE_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    role="menuitem"
                    onClick={() => handleApplyTemplate(tpl)}
                    className="w-full px-3 py-2 text-start hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900"
                  >
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate">
                      {tpl.label}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 leading-snug break-words">
                      {tpl.shortDesc}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Note Selector + Read | Split | Edit Switcher */}
          <div className="px-4 pb-2.5 flex flex-col sm:flex-row sm:items-center gap-2">
            <div className="w-full sm:flex-1 sm:min-w-[160px]">
              <VadeSelect
                aria-label="Active study note"
                testId="drawer-note-select"
                value={activeNote?.id ?? ''}
                placeholder="No study notes yet"
                disabled={sortedNotes.length === 0}
                className="!min-h-[38px] !py-1.5 text-xs"
                options={
                  sortedNotes.length === 0
                    ? [{ value: '', label: 'No study notes yet', disabled: true }]
                    : sortedNotes.map((n) => ({
                        value: n.id,
                        label: `${n.pinned ? '★ ' : ''}${n.title || 'Untitled Note'}`,
                      }))
                }
                onChange={(nextId) => {
                  if (activeNote) onSaveNoteImmediate(activeNote);
                  onSelectNoteId(nextId);
                  setMode('read');
                }}
              />
            </div>

            {activeNote && (
              <div
                role="tablist"
                onKeyDown={navigateChoices}
                aria-label="Drawer note view mode"
                className="vade-segmented-track w-full sm:w-auto grid sm:inline-grid grid-cols-3 gap-0.5 shrink-0"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'read'}
                  tabIndex={mode === 'read' ? 0 : -1}
                  data-testid="drawer-mode-read"
                  onClick={() => {
                    onSaveNoteImmediate(activeNote);
                    setMode('read');
                  }}
                  className={`w-full min-h-[34px] sm:min-h-[32px] min-w-0 px-2.5 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-semibold whitespace-nowrap overflow-hidden transition-colors ${
                    mode === 'read'
                      ? 'bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs'
                      : 'text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Read</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'split'}
                  tabIndex={mode === 'split' ? 0 : -1}
                  data-testid="drawer-mode-split"
                  onClick={() => setMode('split')}
                  className={`w-full min-h-[34px] sm:min-h-[32px] min-w-0 px-2.5 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-semibold whitespace-nowrap overflow-hidden transition-colors ${
                    mode === 'split'
                      ? 'bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs'
                      : 'text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white'
                  }`}
                >
                  <Columns2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Split</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'edit'}
                  tabIndex={mode === 'edit' ? 0 : -1}
                  data-testid="drawer-mode-edit"
                  onClick={() => {
                    setMode('edit');
                    window.setTimeout(() => textareaRef.current?.focus(), 30);
                  }}
                  className={`w-full min-h-[34px] sm:min-h-[32px] min-w-0 px-2.5 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-semibold whitespace-nowrap overflow-hidden transition-colors ${
                    mode === 'edit'
                      ? 'bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs'
                      : 'text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white'
                  }`}
                >
                  <Pencil className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Edit</span>
                </button>
              </div>
            )}
          </div>

          {/* One-Tap Cite Page / Append Selection / Style Action Bar */}
          <div className="px-4 pb-3 flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              data-testid="drawer-cite-page-btn"
              onClick={() => handleCiteOrAppendSelection(false)}
              className="vade-btn-secondary !min-h-[34px] !px-3 !py-1 text-xs font-semibold border-[var(--vade-accent-border)] text-[var(--vade-accent-text)] whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Cite p. {currentPage}</span>
            </button>

            <button
              type="button"
              data-testid="drawer-distill-chapter-btn"
              onClick={handleDistillChapter}
              title="Compile all highlights, notes, and pinned protocols from this chapter into a structured Study Note"
              className="vade-btn-secondary !min-h-[34px] !px-3 !py-1 text-xs font-medium whitespace-nowrap"
            >
              <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Distill Chapter</span>
            </button>

            {Boolean(selectionText && selectionText.trim()) && (
              <button
                type="button"
                data-testid="drawer-append-selection-btn"
                onClick={() => handleCiteOrAppendSelection(true)}
                className="vade-btn-primary !min-h-[34px] !px-3 !py-1 text-xs whitespace-nowrap"
              >
                <Highlighter className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Append Selection</span>
              </button>
            )}

            {activeNote && mode === 'read' && (
              <button
                type="button"
                data-testid="drawer-read-style-btn"
                onClick={() => setReadAppearanceOpen(true)}
                aria-label="Note typography and card style"
                className="vade-btn-secondary !min-h-[34px] !px-2.5 !py-1 text-xs ml-auto whitespace-nowrap"
              >
                <Palette className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Style</span>
              </button>
            )}
          </div>
        </div>

        {/* Drawer Body */}
        <div
          data-vade-scroll-container="true"
          style={
            !isDesktopSplit && isKeyboardOpen && bottomInset > 0
              ? { paddingBottom: `${bottomInset + 16}px` }
              : undefined
          }
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 pb-safe space-y-3"
        >
          {!activeNote ? (
            <div className="py-8 text-center space-y-3">
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white leading-relaxed">
                Keep study notes open beside your textbook. Create a blank note, start from a template, or tap <strong>Cite p. {currentPage}</strong> above.
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => createNewNote()}
                  className="vade-btn-primary text-xs"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>New Note</span>
                </button>
                <button
                  type="button"
                  onClick={handleOpenDaily}
                  className="vade-btn-secondary text-xs"
                >
                  <CalendarDays className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Daily Note</span>
                </button>
              </div>
            </div>
          ) : mode === 'read' ? (
            <NoteStyledCanvas
              appearance={effectiveAppearance}
              compact={true}
              headerLabel={activeNotebook?.name}
              headerMeta={
                activeNote.tags.length > 0
                  ? activeNote.tags.map((t) => `#${t}`).join(' ')
                  : `${activeNote.bookCitations.length} citations`
              }
            >
              <div className="space-y-3">
                <div>
                  <h3
                    data-testid="drawer-note-title"
                    className="font-display text-lg font-semibold leading-snug text-[var(--vade-ink)] eink:text-black eink-dark:text-white break-words"
                  >
                    {activeNote.title || 'Untitled Note'}
                  </h3>
                  <p className="mt-1 text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate">
                    {activeNotebook ? `${activeNotebook.name} · ` : ''}
                    {activeNote.tags.length > 0
                      ? activeNote.tags.map((t) => `#${t}`).join(' ')
                      : `${activeNote.bookCitations.length} citations`}
                  </p>
                </div>

                {activeNote.content.trim() ? (
                  <MarkdownRichText
                    text={activeNote.content}
                    variant="note"
                    displayTheme={displayTheme}
                    noteMediaList={noteMediaMeta}
                    resolveEmbedNote={resolveEmbedNote}
                    isEinkMode={displayTheme === 'eink' || displayTheme === 'eink-dark'}
                    wikilinkExists={(target) =>
                      linkGraph.byNormalizedTitle.has(normalizeNoteTitleKey(target))
                    }
                    onToggleTaskLine={(lineIndex) => {
                      const nextContent = toggleMarkdownChecklistLine(activeNote.content, lineIndex);
                      if (nextContent !== activeNote.content) {
                        updateActiveNote({ content: nextContent }, true);
                      }
                    }}
                    onWikilinkClick={(target) => {
                      const hit = linkGraph.byNormalizedTitle.get(normalizeNoteTitleKey(target));
                      if (hit) {
                        onSelectNoteId(hit.id);
                      } else {
                        createNewNote({ title: target.trim(), content: '' });
                      }
                    }}
                    onBookCitationClick={(citBookId, citPage, citTopicId) =>
                      onOpenBookCitation(citBookId, citPage, citTopicId)
                    }
                  />
                ) : (
                  <div className="py-6 border-t border-b border-[var(--vade-border-subtle)] eink:border-black/30 eink-dark:border-white/30 text-center space-y-3">
                    <p className="text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300">
                      This note is blank. Tap Edit, Cite p. {currentPage}, or pick a template:
                    </p>
                    <div className="flex flex-wrap justify-center gap-1.5">
                      {CLINICAL_NOTE_TEMPLATES.map((tpl) => (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => handleApplyTemplate(tpl)}
                          className="vade-btn-secondary !min-h-[32px] !px-2.5 !py-1 text-[11px]"
                        >
                          {tpl.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </NoteStyledCanvas>
          ) : (
            <div className="space-y-2.5 relative">
              <input
                ref={titleInputRef}
                type="text"
                {...PROSE_IME_PROPS}
                value={activeNote.title}
                onChange={(e) => updateActiveNote({ title: e.target.value }, false)}
                placeholder="Note title..."
                aria-label="Study note title"
                data-testid="drawer-note-title-input"
                className="w-full min-h-[38px] px-2.5 rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-transparent font-display text-base font-semibold text-[var(--vade-ink)] eink:text-black eink-dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[var(--vade-accent-ring)]"
              />

              <UnifiedMarkdownEditor
                editorKey={activeNote.id}
                density="compact"
                mode={mode === 'split' ? 'split' : 'edit'}
                hideViewModeTabs={true}
                onModeChange={(nextMode) =>
                  setMode(nextMode === 'rendered' ? 'read' : nextMode)
                }
                value={activeNote.content}
                onChange={(nextContent) => updateActiveNote({ content: nextContent }, false)}
                textareaRef={textareaRef}
                textareaTestId="drawer-note-textarea"
                testIdPrefix="drawer-md"
                rows={mode === 'split' ? 7 : 13}
                displayTheme={displayTheme}
                renderVariant="note"
                appearance={activeNote.appearance}
                onAppearanceChange={(next) => updateActiveNote({ appearance: next }, true)}
                onResetAppearance={() => updateActiveNote({ appearance: undefined }, true)}
                noteTitle={activeNote.title || 'Untitled Note'}
                noteMetaLabel={activeNotebook?.name}
                notesForWikilinks={notes}
                noteMediaList={noteMediaMeta}
                onApplyTemplate={handleApplyTemplate}
                onInsertBookCitation={() => handleCiteOrAppendSelection(false)}
                onWikilinkClick={(target) => {
                  const hit = linkGraph.byNormalizedTitle.get(normalizeNoteTitleKey(target));
                  if (hit) onSelectNoteId(hit.id);
                  else createNewNote({ title: target.trim(), content: '' });
                }}
                onBookCitationClick={(citBookId, citPage, citTopicId) =>
                  onOpenBookCitation(citBookId, citPage, citTopicId)
                }
                onBlurSave={() => onSaveNoteImmediate(activeNote)}
                placeholder="Write Markdown notes, type / for templates & callouts, or [[ to link notes..."
                ariaLabel="Study note Markdown editor"
              />
            </div>
          )}
        </div>

        {activeNote && (
          <NoteAppearancePopover
            open={readAppearanceOpen}
            appearance={effectiveAppearance}
            hasPerNoteOverride={Boolean(activeNote.appearance)}
            onChange={(next) => updateActiveNote({ appearance: next }, true)}
            onSaveAsWorkspaceDefault={(next) => {
              const saved = saveWorkspaceNoteAppearance(next);
              setWorkspaceDefaultAppearance(saved);
            }}
            onResetToDefault={() => updateActiveNote({ appearance: undefined }, true)}
            onClose={() => setReadAppearanceOpen(false)}
          />
        )}
      </aside>
    );

    if (isDesktopSplit) {
      return drawerSurface;
    }

    return (
      <div
        role="dialog"
        ref={modalFocusRef}
        aria-modal="true"
        aria-label="Quick Study Notes"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            if (activeNote) onSaveNoteImmediate(activeNote);
            onClose();
          }
        }}
        className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs overscroll-none vade-backdrop-in"
      >
        {drawerSurface}
      </div>
    );
  }
);

ReaderStudyNoteDrawer.displayName = 'ReaderStudyNoteDrawer';
