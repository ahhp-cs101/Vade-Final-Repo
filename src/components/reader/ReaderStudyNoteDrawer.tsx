import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Bold,
  BookOpen,
  CalendarDays,
  ChevronDown,
  Eye,
  Heading2,
  Highlighter,
  Italic,
  ListChecks,
  MessageSquareQuote,
  NotebookPen,
  Pencil,
  Plus,
  Sigma,
  X,
} from 'lucide-react';
import type {
  DisplayTheme,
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
  CALLOUT_PRESETS,
  applySlashCommandInsertion,
  applyTemplateToNoteContent,
  detectSlashCommandTrigger,
  filterSlashCommands,
  type CalloutPreset,
  type ClinicalNoteTemplate,
  type SlashCommandItem,
  type SlashCommandTrigger,
} from '../../lib/studyNoteTemplates';
import {
  detectEditorAutocompleteTrigger,
  type EditorAutocompleteTrigger,
} from '../../lib/studyNoteWorkflow';
import { applyMarkdownEditAction, type MarkdownEditKind } from '../../lib/markdownEditActions';
import { toggleMarkdownChecklistLine } from '../../lib/markdownEngine';
import { useBackHandler } from '../../lib/backNavigation';
import { useScrollLock } from '../../lib/scrollLock';
import { PROSE_IME_PROPS, useKeyboardViewport } from '../../lib/keyboardViewport';
import { MarkdownRichText } from '../MarkdownRichText';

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

    const [mode, setMode] = useState<'read' | 'edit'>('read');
    const [showTemplates, setShowTemplates] = useState(false);
    const [showCalloutPresets, setShowCalloutPresets] = useState(false);
    const [slashTrigger, setSlashTrigger] = useState<SlashCommandTrigger | null>(null);
    const [slashIdx, setSlashIdx] = useState(0);
    const [autoTrigger, setAutoTrigger] = useState<EditorAutocompleteTrigger | null>(null);
    const [autoIdx, setAutoIdx] = useState(0);

    const titleInputRef = useRef<HTMLInputElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const templateMenuRef = useRef<HTMLDivElement>(null);
    const templateDropdownRef = useRef<HTMLDivElement>(null);
    const calloutMenuRef = useRef<HTMLDivElement>(null);
    const calloutDropdownRef = useRef<HTMLDivElement>(null);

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

    useEffect(() => {
      if (!open) {
        setShowTemplates(false);
        setShowCalloutPresets(false);
        setSlashTrigger(null);
        setAutoTrigger(null);
      }
    }, [open]);

    useEffect(() => {
      setSlashTrigger(null);
      setAutoTrigger(null);
    }, [activeNote?.id, mode]);

    useEffect(() => {
      if (!showTemplates && !showCalloutPresets) return;
      const onPointerDown = (e: PointerEvent) => {
        const target = e.target as Node | null;
        if (
          showTemplates &&
          templateMenuRef.current &&
          target &&
          !templateMenuRef.current.contains(target) &&
          !templateDropdownRef.current?.contains(target)
        ) {
          setShowTemplates(false);
        }
        if (
          showCalloutPresets &&
          calloutMenuRef.current &&
          target &&
          !calloutMenuRef.current.contains(target) &&
          !calloutDropdownRef.current?.contains(target)
        ) {
          setShowCalloutPresets(false);
        }
      };
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setShowTemplates(false);
          setShowCalloutPresets(false);
        }
      };
      window.addEventListener('pointerdown', onPointerDown);
      window.addEventListener('keydown', onKey);
      return () => {
        window.removeEventListener('pointerdown', onPointerDown);
        window.removeEventListener('keydown', onKey);
      };
    }, [showTemplates, showCalloutPresets]);

    const slashOptions = useMemo(
      () => (slashTrigger ? filterSlashCommands(slashTrigger.query, 8) : []),
      [slashTrigger]
    );

    const wikilinkOptions = useMemo(() => {
      if (!autoTrigger || autoTrigger.kind !== 'wikilink') return [];
      const q = autoTrigger.query.trim().toLowerCase();
      return notes
        .filter((n) => n.id !== activeNote?.id)
        .filter((n) => !q || n.title.toLowerCase().includes(q))
        .slice(0, 6);
    }, [autoTrigger, notes, activeNote?.id]);

    useEffect(() => {
      setSlashIdx(0);
    }, [slashTrigger?.query]);

    useEffect(() => {
      setAutoIdx(0);
    }, [autoTrigger?.query]);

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

    const restoreCursor = (start: number, end: number) => {
      window.setTimeout(() => {
        const el = textareaRef.current;
        if (!el) return;
        el.focus();
        el.setSelectionRange(start, end);
      }, 15);
    };

    const handleFormat = (kind: MarkdownEditKind) => {
      if (!activeNote) return;
      const el = textareaRef.current;
      const start = el ? (el.selectionStart ?? activeNote.content.length) : activeNote.content.length;
      const end = el ? (el.selectionEnd ?? start) : start;
      const res = applyMarkdownEditAction(activeNote.content, kind, start, end);
      updateActiveNote({ content: res.nextValue }, false);
      if (mode === 'read') setMode('edit');
      restoreCursor(res.nextCursorStart, res.nextCursorEnd);
    };

    const handleInsertCalloutPreset = (preset: CalloutPreset) => {
      setShowCalloutPresets(false);
      if (!activeNote) return;
      const el = textareaRef.current;
      const content = activeNote.content;
      const start = el ? (el.selectionStart ?? content.length) : content.length;
      const end = el ? (el.selectionEnd ?? start) : start;
      const lead = start > 0 && content[start - 1] !== '\n' ? '\n\n' : '';
      const insertion = `${lead}${preset.syntax}`;
      const nextVal = content.slice(0, start) + insertion + content.slice(end);
      const nextCursor = start + insertion.length;
      updateActiveNote({ content: nextVal }, false);
      if (mode === 'read') setMode('edit');
      restoreCursor(nextCursor, nextCursor);
    };

    const handleCommitSlash = (cmd: SlashCommandItem) => {
      if (!activeNote || !slashTrigger) return;
      if (cmd.kind === 'wikilink') {
        const res = applySlashCommandInsertion(activeNote.content, slashTrigger, cmd);
        updateActiveNote({ content: res.nextValue }, false);
        setSlashTrigger(null);
        setAutoTrigger({
          kind: 'wikilink',
          startIdx: slashTrigger.startIdx,
          endIdx: res.nextCursor,
          query: '',
        });
        restoreCursor(res.nextCursor, res.nextCursor);
        return;
      }
      if (cmd.kind === 'template' && cmd.templateId) {
        const tpl = CLINICAL_NOTE_TEMPLATES.find((t) => t.id === cmd.templateId);
        const remainder =
          activeNote.content.slice(0, slashTrigger.startIdx) +
          activeNote.content.slice(slashTrigger.endIdx);
        if (tpl && !remainder.trim()) {
          const applied = applyTemplateToNoteContent(
            activeNote.title,
            '',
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
          setSlashTrigger(null);
          window.setTimeout(() => textareaRef.current?.focus(), 20);
          return;
        }
      }
      const res = applySlashCommandInsertion(activeNote.content, slashTrigger, cmd);
      updateActiveNote({ content: res.nextValue }, false);
      setSlashTrigger(null);
      restoreCursor(res.nextCursor, res.nextCursor);
    };

    const handleCommitWikilink = (targetTitle: string) => {
      if (!activeNote || !autoTrigger) return;
      const replacement = `[[${targetTitle}]]`;
      const nextVal =
        activeNote.content.slice(0, autoTrigger.startIdx) +
        replacement +
        activeNote.content.slice(autoTrigger.endIdx);
      const cursor = autoTrigger.startIdx + replacement.length;
      updateActiveNote({ content: nextVal }, true);
      setAutoTrigger(null);
      restoreCursor(cursor, cursor);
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
            ? 'relative z-40 w-[370px] xl:w-[410px] shrink-0 h-full bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border-l border-[var(--vade-border)] eink:border-l-[1.5px] eink:border-black eink-dark:border-l-[1.5px] eink-dark:border-white flex flex-col overflow-hidden'
            : 'w-full max-w-md h-full rounded-l-2xl overflow-hidden bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border-l border-[var(--vade-border)] eink:border-l-[1.5px] eink:border-black eink-dark:border-l-[1.5px] eink-dark:border-white flex flex-col vade-drawer-right'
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
                className="absolute right-3 top-full mt-1 z-50 w-[min(15rem,calc(100%-1.5rem))] rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-xl py-1 overflow-hidden"
              >
                {CLINICAL_NOTE_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    role="menuitem"
                    onClick={() => handleApplyTemplate(tpl)}
                    className="w-full px-3 py-2 text-left hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900"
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

          {/* Note Selector + Read/Edit Toggle */}
          <div className="px-4 pb-2.5 flex items-center gap-2">
            <select
              aria-label="Active study note"
              data-testid="drawer-note-select"
              value={activeNote?.id ?? ''}
              onChange={(e) => {
                if (activeNote) onSaveNoteImmediate(activeNote);
                onSelectNoteId(e.target.value);
                setMode('read');
              }}
              className="flex-1 min-w-0 min-h-[36px] px-2.5 rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black text-xs font-medium text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
            >
              {sortedNotes.length === 0 ? (
                <option value="">No study notes yet</option>
              ) : (
                sortedNotes.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.pinned ? '★ ' : ''}
                    {n.title || 'Untitled Note'}
                  </option>
                ))
              )}
            </select>

            {activeNote && (
              <button
                type="button"
                data-testid="drawer-toggle-mode-btn"
                onClick={() => {
                  if (mode === 'edit') {
                    onSaveNoteImmediate(activeNote);
                    setMode('read');
                  } else {
                    setMode('edit');
                    window.setTimeout(() => textareaRef.current?.focus(), 30);
                  }
                }}
                className="vade-btn-secondary !min-h-[36px] !px-3 !py-1 text-xs shrink-0 whitespace-nowrap"
              >
                {mode === 'edit' ? (
                  <>
                    <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Done</span>
                  </>
                ) : (
                  <>
                    <Pencil className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Edit</span>
                  </>
                )}
              </button>
            )}
          </div>

          {/* One-Tap Cite Page / Append Selection Action Bar */}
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

              {/* Compact Quick Format Bar */}
              <div className="relative">
                <div className="flex flex-nowrap items-center gap-1 overflow-x-auto vade-no-scrollbar py-0.5">
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleFormat('h2')}
                    aria-label="Heading 2"
                    className="min-h-[34px] min-w-[34px] px-2 rounded-lg border border-[var(--vade-border)] eink:border-black eink-dark:border-white inline-flex items-center justify-center text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] shrink-0"
                  >
                    <Heading2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleFormat('bold')}
                    aria-label="Bold"
                    className="min-h-[34px] min-w-[34px] px-2 rounded-lg border border-[var(--vade-border)] eink:border-black eink-dark:border-white inline-flex items-center justify-center text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] shrink-0"
                  >
                    <Bold className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleFormat('italic')}
                    aria-label="Italic"
                    className="min-h-[34px] min-w-[34px] px-2 rounded-lg border border-[var(--vade-border)] eink:border-black eink-dark:border-white inline-flex items-center justify-center text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] shrink-0"
                  >
                    <Italic className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleFormat('checklist')}
                    aria-label="Checklist"
                    className="min-h-[34px] min-w-[34px] px-2 rounded-lg border border-[var(--vade-border)] eink:border-black eink-dark:border-white inline-flex items-center justify-center text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] shrink-0"
                  >
                    <ListChecks className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleFormat('math')}
                    aria-label="Math equation"
                    className="min-h-[34px] min-w-[34px] px-2 rounded-lg border border-[var(--vade-border)] eink:border-black eink-dark:border-white inline-flex items-center justify-center text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] shrink-0"
                  >
                    <Sigma className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>

                  <div ref={calloutMenuRef} className="relative shrink-0">
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => setShowCalloutPresets((v) => !v)}
                      aria-label="Callout presets"
                      aria-expanded={showCalloutPresets}
                      className="min-h-[34px] px-2.5 rounded-lg border border-[var(--vade-border)] eink:border-black eink-dark:border-white inline-flex items-center gap-1 text-[11px] font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] whitespace-nowrap"
                    >
                      <MessageSquareQuote className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Callout</span>
                    </button>
                  </div>
                </div>

                {showCalloutPresets && (
                  <div
                    ref={calloutDropdownRef}
                    role="menu"
                    aria-label="Callout presets"
                    className="absolute right-0 top-full mt-1 z-50 w-[min(13.5rem,calc(100%-0.5rem))] rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-xl py-1 overflow-hidden"
                  >
                    {CALLOUT_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        role="menuitem"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleInsertCalloutPreset(preset)}
                        className="w-full px-3 py-2 text-left text-xs font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] flex items-center justify-between gap-2"
                      >
                        <span className="truncate">{preset.label}</span>
                        <span className="font-mono-num text-[10px] opacity-70">
                          [!{preset.id}]
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <textarea
                ref={textareaRef}
                {...PROSE_IME_PROPS}
                value={activeNote.content}
                onChange={(e) => {
                  const val = e.target.value;
                  const pos = e.target.selectionStart;
                  updateActiveNote({ content: val }, false);
                  if (pos !== null) {
                    const nextAuto = detectEditorAutocompleteTrigger(val, pos);
                    setAutoTrigger(nextAuto);
                    setSlashTrigger(nextAuto ? null : detectSlashCommandTrigger(val, pos));
                  } else {
                    setAutoTrigger(null);
                    setSlashTrigger(null);
                  }
                }}
                onKeyDown={(e) => {
                  if (autoTrigger?.kind === 'wikilink' && wikilinkOptions.length > 0) {
                    if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      setAutoIdx((i) => (i + 1) % wikilinkOptions.length);
                      return;
                    }
                    if (e.key === 'ArrowUp') {
                      e.preventDefault();
                      setAutoIdx((i) => (i - 1 + wikilinkOptions.length) % wikilinkOptions.length);
                      return;
                    }
                    if (e.key === 'Enter' || e.key === 'Tab') {
                      e.preventDefault();
                      const chosen = wikilinkOptions[autoIdx] ?? wikilinkOptions[0];
                      if (chosen) handleCommitWikilink(chosen.title);
                      return;
                    }
                    if (e.key === 'Escape') {
                      e.preventDefault();
                      setAutoTrigger(null);
                      return;
                    }
                  }

                  if (slashTrigger && slashOptions.length > 0) {
                    if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      setSlashIdx((i) => (i + 1) % slashOptions.length);
                      return;
                    }
                    if (e.key === 'ArrowUp') {
                      e.preventDefault();
                      setSlashIdx((i) => (i - 1 + slashOptions.length) % slashOptions.length);
                      return;
                    }
                    if (e.key === 'Enter' || e.key === 'Tab') {
                      e.preventDefault();
                      const chosen = slashOptions[slashIdx] ?? slashOptions[0];
                      if (chosen) handleCommitSlash(chosen);
                      return;
                    }
                    if (e.key === 'Escape') {
                      e.preventDefault();
                      setSlashTrigger(null);
                      return;
                    }
                  }
                }}
                onBlur={() => {
                  onSaveNoteImmediate(activeNote);
                  window.setTimeout(() => {
                    setSlashTrigger(null);
                    setAutoTrigger(null);
                  }, 150);
                }}
                rows={13}
                placeholder="Write Markdown notes, type / for templates & callouts, or [[ to link notes..."
                aria-label="Study note Markdown editor"
                data-testid="drawer-note-textarea"
                className="w-full min-h-[260px] rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/45 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-3 text-sm leading-relaxed text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[var(--vade-accent-ring)] resize-y"
              />

              {autoTrigger?.kind === 'wikilink' && wikilinkOptions.length > 0 && (
                <div
                  role="listbox"
                  aria-label="Link existing note"
                  className="rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-lg divide-y divide-[var(--vade-border-subtle)] max-h-44 overflow-y-auto"
                >
                  {wikilinkOptions.map((n, idx) => (
                    <button
                      key={n.id}
                      type="button"
                      role="option"
                      aria-selected={idx === autoIdx}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleCommitWikilink(n.title);
                      }}
                      className={`w-full px-3 py-2 text-left text-xs truncate ${
                        idx === autoIdx
                          ? 'bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black font-semibold'
                          : 'text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white'
                      }`}
                    >
                      {n.title || 'Untitled Note'}
                    </button>
                  ))}
                </div>
              )}

              {!autoTrigger && slashTrigger && slashOptions.length > 0 && (
                <div
                  role="listbox"
                  aria-label="Slash commands"
                  data-testid="drawer-slash-menu"
                  className="rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-lg divide-y divide-[var(--vade-border-subtle)] max-h-48 overflow-y-auto"
                >
                  {slashOptions.map((cmd, idx) => (
                    <button
                      key={cmd.id}
                      type="button"
                      role="option"
                      aria-selected={idx === slashIdx}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleCommitSlash(cmd);
                      }}
                      className={`w-full px-3 py-2 flex items-center justify-between gap-2 text-left text-xs ${
                        idx === slashIdx
                          ? 'bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black font-semibold'
                          : 'text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white'
                      }`}
                    >
                      <span className="truncate">{cmd.label}</span>
                      <span className="font-mono-num text-[11px] opacity-70 shrink-0">
                        {cmd.sublabel}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </aside>
    );

    if (isDesktopSplit) {
      return drawerSurface;
    }

    return (
      <div
        role="dialog"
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
