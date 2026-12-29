import { useSettings } from '../../lib/settings';
import { modalFocusRef } from '../../lib/focusManagement';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Bold,
  BookOpen,
  Code2,
  Columns2,
  Eye,
  Heading1,
  Heading2,
  Heading3,
  Highlighter,
  IndentDecrease,
  IndentIncrease,
  Italic,
  LayoutTemplate,
  Link2,
  List,
  ListChecks,
  ListOrdered,
  MessageSquareQuote,
  Minus,
  MoreHorizontal,
  Palette,
  Paperclip,
  Pencil,
  Quote,
  Redo2,
  Sigma,
  Sparkles,
  Strikethrough,
  Table2,
  Undo2,
  X,
} from 'lucide-react';
import type {
  DisplayTheme,
  NoteAppearanceSettings,
  StudyNote,
  StudyNoteMediaMeta,
} from '../../types/vade';
import {
  applyMarkdownEditAction,
  canRedoEditHistory,
  canUndoEditHistory,
  createEditHistory,
  detectActiveMarkdownFormats,
  pushEditHistory,
  redoEditHistory,
  undoEditHistory,
  type EditHistoryStack,
  type MarkdownEditKind,
} from '../../lib/markdownEditActions';
import {
  CLINICAL_NOTE_TEMPLATES,
  applySlashCommandInsertion,
  detectSlashCommandTrigger,
  filterSlashCommands,
  type ClinicalNoteTemplate,
  type SlashCommandItem,
  type SlashCommandTrigger,
} from '../../lib/studyNoteTemplates';
import {
  detectEditorAutocompleteTrigger,
  type EditorAutocompleteTrigger,
} from '../../lib/studyNoteWorkflow';
import {
  applyTableDraftToText,
  detectMarkdownTableAtCursor,
  updateNthMarkdownTableSizing,
  type DetectedMarkdownTable,
  type TableDraft,
} from '../../lib/markdownTableBuilder';
import {
  loadWorkspaceNoteAppearance,
  resolveEffectiveNoteAppearance,
  saveWorkspaceNoteAppearance,
} from '../../lib/noteAppearance';
import { toggleMarkdownChecklistLine } from '../../lib/markdownEngine';
import { PROSE_IME_PROPS, useKeyboardViewport } from '../../lib/keyboardViewport';
import { MarkdownRichText, type MarkdownClozeMode, type MarkdownRenderVariant } from '../MarkdownRichText';
import { TableBuilderPopover } from './TableBuilderPopover';
import { CalloutPickerPopover } from './CalloutPickerPopover';
import { NoteAppearancePopover } from './NoteAppearancePopover';
import { NoteStyledCanvas } from './NoteStyledCanvas';

export type UnifiedEditorViewMode = 'edit' | 'split' | 'rendered';
export type UnifiedEditorDensity = 'full' | 'compact' | 'floating';

export interface UnifiedMarkdownEditorProps {
  value: string;
  onChange: (nextValue: string) => void;
  editorKey?: string;
  density?: UnifiedEditorDensity;
  mode?: UnifiedEditorViewMode;
  defaultMode?: UnifiedEditorViewMode;
  onModeChange?: (nextMode: UnifiedEditorViewMode) => void;
  hideViewModeTabs?: boolean;
  placeholder?: string;
  ariaLabel?: string;
  textareaId?: string;
  textareaRef?: React.RefObject<HTMLTextAreaElement | null>;
  rows?: number;
  autoFocus?: boolean;
  displayTheme?: DisplayTheme;
  renderVariant?: MarkdownRenderVariant;
  clozeMode?: MarkdownClozeMode;
  appearance?: NoteAppearanceSettings | null;
  onAppearanceChange?: (next: NoteAppearanceSettings) => void;
  onResetAppearance?: () => void;
  noteTitle?: string;
  noteMetaLabel?: string;
  notesForWikilinks?: ReadonlyArray<StudyNote>;
  noteMediaList?: ReadonlyArray<StudyNoteMediaMeta>;
  onInsertWikilink?: () => void;
  onInsertBookCitation?: () => void;
  onInsertHighlight?: () => void;
  onInsertMedia?: () => void;
  onApplyTemplate?: (tpl: ClinicalNoteTemplate) => void;
  onWikilinkClick?: (target: string, e: React.MouseEvent) => void;
  onBookCitationClick?: (bookId: string, pageNumber: number, topicId?: string) => void;
  onSubmitShortcut?: () => void;
  onBlurSave?: (currentValue: string) => void;
  testIdPrefix?: string;
  textareaTestId?: string;
  className?: string;
}

export const UnifiedMarkdownEditor: React.FC<UnifiedMarkdownEditorProps> = ({
  value,
  onChange,
  editorKey = 'default',
  density = 'compact',
  mode: controlledMode,
  defaultMode = 'edit',
  onModeChange,
  hideViewModeTabs = false,
  placeholder = 'Write Markdown, type / for templates & callouts, or [[ to link…',
  ariaLabel = 'Rich Markdown note editor',
  textareaId,
  textareaRef: externalTextareaRef,
  rows,
  autoFocus = false,
  displayTheme,
  renderVariant,
  clozeMode = 'none',
  appearance: noteAppearance,
  onAppearanceChange,
  onResetAppearance,
  noteTitle,
  noteMetaLabel,
  notesForWikilinks = [],
  noteMediaList,
  onInsertWikilink,
  onInsertBookCitation,
  onInsertHighlight,
  onInsertMedia,
  onApplyTemplate,
  onWikilinkClick,
  onBookCitationClick,
  onSubmitShortcut,
  onBlurSave,
  testIdPrefix = 'md-editor',
  textareaTestId,
  className = '',
}) => {
  const {values:settings}=useSettings();
  const internalTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const textareaRef = externalTextareaRef ?? internalTextareaRef;
  const previewScrollRef = useRef<HTMLDivElement | null>(null);
  const syncingScrollRef = useRef(false);
  const { bottomInset } = useKeyboardViewport();

  const [uncontrolledMode, setUncontrolledMode] = useState<UnifiedEditorViewMode>(defaultMode);
  const viewMode = controlledMode ?? uncontrolledMode;
  const setViewMode = useCallback(
    (next: UnifiedEditorViewMode) => {
      if (controlledMode === undefined) {
        setUncontrolledMode(next);
      }
      onModeChange?.(next);
    },
    [controlledMode, onModeChange]
  );

  const [workspaceDefaultAppearance, setWorkspaceDefaultAppearance] =
    useState<NoteAppearanceSettings>(() => loadWorkspaceNoteAppearance());
  const [localAppearance, setLocalAppearance] = useState<NoteAppearanceSettings | null>(
    noteAppearance ?? null
  );

  useEffect(() => {
    setLocalAppearance(noteAppearance ?? null);
  }, [noteAppearance]);

  const effectiveAppearance = useMemo(
    () =>
      resolveEffectiveNoteAppearance(
        onAppearanceChange ? noteAppearance : localAppearance,
        workspaceDefaultAppearance
      ),
    [onAppearanceChange, noteAppearance, localAppearance, workspaceDefaultAppearance]
  );

  // Undo / Redo History Stack
  const [historyStack, setHistoryStack] = useState<EditHistoryStack>(() =>
    createEditHistory(editorKey, value)
  );
  const lastCommittedKeyRef = useRef<string>(editorKey);

  useEffect(() => {
    if (lastCommittedKeyRef.current !== editorKey) {
      lastCommittedKeyRef.current = editorKey;
      setHistoryStack(createEditHistory(editorKey, value));
      return;
    }
    setHistoryStack((prev) => {
      const head = prev.entries[prev.index];
      if (head && head.text === value) return prev;
      return pushEditHistory(prev, {
        text: value,
        selStart: value.length,
        selEnd: value.length,
        source: 'toolbar',
      });
    });
  }, [editorKey, value]);

  const [cursorRange, setCursorRange] = useState<{ start: number; end: number }>({
    start: value.length,
    end: value.length,
  });

  // Popovers & Slash/Wikilink Menus
  const [tableBuilderOpen, setTableBuilderOpen] = useState(false);
  const [detectedTable, setDetectedTable] = useState<DetectedMarkdownTable | null>(null);
  const [calloutPickerOpen, setCalloutPickerOpen] = useState(false);
  const [calloutInitialBody, setCalloutInitialBody] = useState('');
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [moreToolsOpen, setMoreToolsOpen] = useState(false);
  const [slashTrigger, setSlashTrigger] = useState<SlashCommandTrigger | null>(null);
  const [slashIdx, setSlashIdx] = useState(0);
  const [autoTrigger, setAutoTrigger] = useState<EditorAutocompleteTrigger | null>(null);
  const [autoIdx, setAutoIdx] = useState(0);

  useEffect(() => {
    if (autoFocus && viewMode !== 'rendered') {
      const timer = window.setTimeout(() => textareaRef.current?.focus(), 25);
      return () => window.clearTimeout(timer);
    }
  }, [autoFocus, viewMode, textareaRef]);

  useEffect(() => {
    setSlashTrigger(null);
    setAutoTrigger(null);
  }, [editorKey, viewMode]);

  const activeFormats = useMemo(
    () => detectActiveMarkdownFormats(value, cursorRange.start, cursorRange.end),
    [value, cursorRange.start, cursorRange.end]
  );

  const slashOptions = useMemo(
    () => (slashTrigger ? filterSlashCommands(slashTrigger.query, 10) : []),
    [slashTrigger]
  );

  const wikilinkOptions = useMemo(() => {
    if (!autoTrigger || autoTrigger.kind !== 'wikilink' || notesForWikilinks.length === 0) {
      return [];
    }
    const q = autoTrigger.query.trim().toLowerCase();
    return notesForWikilinks
      .filter((n) => !q || n.title.toLowerCase().includes(q))
      .slice(0, 6);
  }, [autoTrigger, notesForWikilinks]);

  useEffect(() => setSlashIdx(0), [slashTrigger?.query]);
  useEffect(() => setAutoIdx(0), [autoTrigger?.query]);

  const restoreCursor = useCallback(
    (start: number, end: number) => {
      setCursorRange({ start, end });
      window.setTimeout(() => {
        const el = textareaRef.current;
        if (!el) return;
        el.focus();
        el.setSelectionRange(start, end);
      }, 15);
    },
    [textareaRef]
  );

  const commitEditedText = useCallback(
    (
      nextText: string,
      nextStart: number,
      nextEnd: number,
      source: 'typing' | 'toolbar' = 'toolbar'
    ) => {
      setHistoryStack((prev) => {
        const seeded =
          source === 'toolbar'
            ? pushEditHistory(prev, {
                text: value,
                selStart: cursorRange.start,
                selEnd: cursorRange.end,
                source: 'toolbar',
              })
            : prev;
        return pushEditHistory(seeded, {
          text: nextText,
          selStart: nextStart,
          selEnd: nextEnd,
          source,
        });
      });
      onChange(nextText);
    },
    [value, cursorRange.start, cursorRange.end, onChange]
  );

  const canUndo = canUndoEditHistory(historyStack);
  const canRedo = canRedoEditHistory(historyStack);

  const handleUndo = useCallback(() => {
    const { nextStack, snapshot } = undoEditHistory(historyStack);
    if (!snapshot) return;
    setHistoryStack(nextStack);
    onChange(snapshot.text);
    if (viewMode === 'rendered') setViewMode('edit');
    restoreCursor(snapshot.selStart, snapshot.selEnd);
  }, [historyStack, onChange, viewMode, setViewMode, restoreCursor]);

  const handleRedo = useCallback(() => {
    const { nextStack, snapshot } = redoEditHistory(historyStack);
    if (!snapshot) return;
    setHistoryStack(nextStack);
    onChange(snapshot.text);
    if (viewMode === 'rendered') setViewMode('edit');
    restoreCursor(snapshot.selStart, snapshot.selEnd);
  }, [historyStack, onChange, viewMode, setViewMode, restoreCursor]);

  const getSelectionBounds = useCallback(() => {
    const el = textareaRef.current;
    const start = el ? (el.selectionStart ?? cursorRange.start ?? value.length) : value.length;
    const end = el ? (el.selectionEnd ?? start) : start;
    return {
      start: Math.max(0, Math.min(value.length, start)),
      end: Math.max(0, Math.min(value.length, end)),
    };
  }, [textareaRef, cursorRange.start, value.length]);

  const handleFormat = useCallback(
    (kind: MarkdownEditKind) => {
      const { start, end } = getSelectionBounds();
      const res = applyMarkdownEditAction(value, kind, start, end);
      commitEditedText(res.nextValue, res.nextCursorStart, res.nextCursorEnd, 'toolbar');
      if (viewMode === 'rendered') setViewMode('edit');
      restoreCursor(res.nextCursorStart, res.nextCursorEnd);
    },
    [getSelectionBounds, value, commitEditedText, viewMode, setViewMode, restoreCursor]
  );

  const handleOpenTableBuilder = useCallback(() => {
    const { start, end } = getSelectionBounds();
    setCursorRange({ start, end });
    setDetectedTable(detectMarkdownTableAtCursor(value, start));
    setTableBuilderOpen(true);
  }, [getSelectionBounds, value]);

  const handleConfirmTableBuilder = useCallback(
    (draft: TableDraft) => {
      const res = applyTableDraftToText(value, draft, {
        start: cursorRange.start,
        end: cursorRange.end,
        existingRange: detectedTable
          ? { startOffset: detectedTable.startOffset, endOffset: detectedTable.endOffset }
          : null,
      });
      setTableBuilderOpen(false);
      setDetectedTable(null);
      commitEditedText(res.nextValue, res.nextCursorStart, res.nextCursorEnd, 'toolbar');
      if (viewMode === 'rendered') setViewMode('edit');
      restoreCursor(res.nextCursorStart, res.nextCursorEnd);
    },
    [value, cursorRange.start, cursorRange.end, detectedTable, commitEditedText, viewMode, setViewMode, restoreCursor]
  );

  const handleOpenCalloutPicker = useCallback(() => {
    const { start, end } = getSelectionBounds();
    setCursorRange({ start, end });
    setCalloutInitialBody(value.slice(start, end));
    setCalloutPickerOpen(true);
  }, [getSelectionBounds, value]);

  const handleInsertCallout = useCallback(
    (calloutMd: string) => {
      const { start, end } = cursorRange;
      const before = value.slice(0, start);
      const after = value.slice(end);
      const leading =
        before.length === 0
          ? ''
          : before.endsWith('\n\n')
            ? ''
            : before.endsWith('\n')
              ? '\n'
              : '\n\n';
      const trailing = after.length === 0 || after.startsWith('\n') ? '' : '\n';
      const insertion = `${leading}${calloutMd}${trailing}`;
      const nextVal = before + insertion + after;
      const nextCursor = before.length + leading.length + calloutMd.length;
      setCalloutPickerOpen(false);
      commitEditedText(nextVal, nextCursor, nextCursor, 'toolbar');
      if (viewMode === 'rendered') setViewMode('edit');
      restoreCursor(nextCursor, nextCursor);
    },
    [cursorRange, value, commitEditedText, viewMode, setViewMode, restoreCursor]
  );

  const handleInsertTemplate = useCallback(
    (tpl: ClinicalNoteTemplate) => {
      setTemplatesOpen(false);
      if (onApplyTemplate) {
        onApplyTemplate(tpl);
        return;
      }
      const { start, end } = getSelectionBounds();
      const isBlank = value.trim().length === 0;
      const nextVal = isBlank
        ? tpl.body
        : `${value.slice(0, start)}${start > 0 && value[start - 1] !== '\n' ? '\n\n' : ''}${tpl.body}${value.slice(end)}`;
      const nextCursor = isBlank
        ? tpl.body.length
        : start + (start > 0 && value[start - 1] !== '\n' ? 2 : 0) + tpl.body.length;
      commitEditedText(nextVal, nextCursor, nextCursor, 'toolbar');
      if (viewMode === 'rendered') setViewMode('edit');
      restoreCursor(nextCursor, nextCursor);
    },
    [onApplyTemplate, getSelectionBounds, value, commitEditedText, viewMode, setViewMode, restoreCursor]
  );

  const handleCommitSlash = useCallback(
    (cmd: SlashCommandItem) => {
      if (!slashTrigger) return;
      if (cmd.id === 'table') {
        const cleaned = value.slice(0, slashTrigger.startIdx) + value.slice(slashTrigger.endIdx);
        setSlashTrigger(null);
        commitEditedText(cleaned, slashTrigger.startIdx, slashTrigger.startIdx, 'toolbar');
        setCursorRange({ start: slashTrigger.startIdx, end: slashTrigger.startIdx });
        setDetectedTable(null);
        setTableBuilderOpen(true);
        return;
      }
      if (cmd.kind === 'wikilink') {
        const res = applySlashCommandInsertion(value, slashTrigger, cmd);
        setSlashTrigger(null);
        commitEditedText(res.nextValue, res.nextCursor, res.nextCursor, 'toolbar');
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
        const remainder = value.slice(0, slashTrigger.startIdx) + value.slice(slashTrigger.endIdx);
        if (tpl && !remainder.trim() && onApplyTemplate) {
          setSlashTrigger(null);
          onApplyTemplate(tpl);
          return;
        }
      }
      const res = applySlashCommandInsertion(value, slashTrigger, cmd);
      setSlashTrigger(null);
      commitEditedText(res.nextValue, res.nextCursor, res.nextCursor, 'toolbar');
      restoreCursor(res.nextCursor, res.nextCursor);
    },
    [slashTrigger, value, commitEditedText, restoreCursor, onApplyTemplate]
  );

  const handleCommitWikilink = useCallback(
    (targetTitle: string) => {
      if (!autoTrigger) return;
      const replacement = `[[${targetTitle}]]`;
      const nextVal =
        value.slice(0, autoTrigger.startIdx) +
        replacement +
        value.slice(autoTrigger.endIdx);
      const cursor = autoTrigger.startIdx + replacement.length;
      setAutoTrigger(null);
      commitEditedText(nextVal, cursor, cursor, 'toolbar');
      restoreCursor(cursor, cursor);
    },
    [autoTrigger, value, commitEditedText, restoreCursor]
  );

  const handleTextareaChange = (
    nextVal: string,
    selStart: number | null,
    selEnd: number | null
  ) => {
    const start = selStart ?? nextVal.length;
    const end = selEnd ?? start;
    setCursorRange({ start, end });
    commitEditedText(nextVal, start, end, 'typing');
    if (selStart !== null) {
      const nextAuto = detectEditorAutocompleteTrigger(nextVal, selStart);
      setAutoTrigger(nextAuto);
      setSlashTrigger(nextAuto ? null : detectSlashCommandTrigger(nextVal, selStart));
    } else {
      setAutoTrigger(null);
      setSlashTrigger(null);
    }
  };

  const handleTextareaScroll = () => {
    if (viewMode !== 'split' || syncingScrollRef.current) return;
    const ta = textareaRef.current;
    const pv = previewScrollRef.current;
    if (!ta || !pv) return;
    const maxTa = ta.scrollHeight - ta.clientHeight;
    const maxPv = pv.scrollHeight - pv.clientHeight;
    if (maxTa <= 0 || maxPv <= 0) return;
    const ratio = ta.scrollTop / maxTa;
    syncingScrollRef.current = true;
    pv.scrollTop = ratio * maxPv;
    window.requestAnimationFrame(() => {
      syncingScrollRef.current = false;
    });
  };

  const preventBlur = (e: React.MouseEvent | React.PointerEvent) => {
    e.preventDefault();
  };

  const resolvedRenderVariant: MarkdownRenderVariant =
    renderVariant ?? (density === 'floating' ? 'compact' : 'note');

  const isCompactDensity = density === 'floating' || density === 'compact';
  const btnCls = (active = false) =>
    `relative ${
      density === 'floating'
        ? 'min-h-[30px] min-w-[30px] px-1.5 sm:min-h-[34px] sm:min-w-[34px] sm:px-2'
        : 'min-h-[34px] min-w-[34px] px-2'
    } inline-flex items-center justify-center rounded-lg border transition-colors shrink-0 touch-manipulation before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 disabled:opacity-35 disabled:pointer-events-none ${
      active
        ? 'border-[var(--vade-accent-border)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black font-semibold'
        : 'border-transparent text-[var(--vade-ink)] eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900'
    }`;

  const chipBtnCls = (active = false) =>
    `relative ${
      density === 'floating' ? 'min-h-[30px] px-2 sm:min-h-[34px] sm:px-2.5' : 'min-h-[34px] px-2.5'
    } inline-flex items-center gap-1 rounded-lg border text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors touch-manipulation before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 ${
      active
        ? 'border-[var(--vade-accent-border)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black font-semibold'
        : 'border-[var(--vade-border)] eink:border-black eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-[var(--vade-ink)] eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]'
    }`;

  const divider = (
    <span
      aria-hidden="true"
      className="h-4 w-px bg-[var(--vade-border)] eink:bg-black/40 eink-dark:bg-white/40 mx-0.5 shrink-0"
    />
  );

  const renderedPreviewNode = (
    <div
      ref={previewScrollRef}
      data-testid={`${testIdPrefix}-rendered-pane`}
      className={`${
        viewMode === 'split'
          ? density === 'floating'
            ? 'max-h-[115px] min-h-[64px] overflow-y-auto overscroll-contain'
            : 'max-h-[240px] md:max-h-[420px] min-h-[110px] overflow-y-auto overscroll-contain'
          : density === 'floating'
            ? 'max-h-[195px] min-h-[76px] overflow-y-auto overscroll-contain'
            : 'min-h-[100px] max-h-[440px] overflow-y-auto overscroll-contain'
      } rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black p-2.5 sm:p-3`}
    >
      <NoteStyledCanvas
        appearance={effectiveAppearance}
        compact={isCompactDensity}
        headerLabel={noteTitle}
        headerMeta={noteMetaLabel}
      >
        {value.trim() ? (
          <MarkdownRichText
            text={value}
            variant={resolvedRenderVariant}
            clozeMode={clozeMode}
            displayTheme={displayTheme}
            noteMediaList={noteMediaList}
            isEinkMode={displayTheme === 'eink' || displayTheme === 'eink-dark'}
            wikilinkExists={(target) =>
              notesForWikilinks.some(
                (n) => n.title.trim().toLowerCase() === target.trim().toLowerCase()
              )
            }
            onToggleTaskLine={(lineIndex) => {
              const toggled = toggleMarkdownChecklistLine(value, lineIndex);
              if (toggled !== value) {
                commitEditedText(toggled, cursorRange.start, cursorRange.end, 'toolbar');
              }
            }}
            onResizeTable={viewMode !== 'split' ? undefined : (tableIdx, nextCols, nextRows) => {
              const updated = updateNthMarkdownTableSizing(value, tableIdx, nextCols, nextRows);
              if (updated !== value) {
                commitEditedText(updated, cursorRange.start, cursorRange.end, 'toolbar');
              }
            }}
            onWikilinkClick={onWikilinkClick}
            onBookCitationClick={onBookCitationClick}
          />
        ) : (
          <p className="text-xs italic text-[var(--vade-ink-muted)] eink:text-neutral-700 eink-dark:text-neutral-400">
            Nothing written yet — switch to Edit or Split to compose with Markdown, callouts, tables, and math.
          </p>
        )}
      </NoteStyledCanvas>
    </div>
  );

  const editorTextareaNode = (
    <div className="relative min-w-0">
      <textarea
        id={textareaId}
        ref={textareaRef}
        {...PROSE_IME_PROPS}
        dir="ltr"
        spellCheck={settings.spell}
        rows={
          rows ??
          (density === 'floating'
            ? viewMode === 'split'
              ? 2
              : value.includes('\n')
                ? 4
                : 3
            : density === 'compact'
              ? value.includes('\n')
                ? 4
                : 3
              : 12)
        }
        value={value}
        placeholder={placeholder}
        aria-label={ariaLabel}
        data-testid={textareaTestId ?? `${testIdPrefix}-textarea`}
        onChange={(e) =>
          handleTextareaChange(
            e.target.value,
            e.target.selectionStart,
            e.target.selectionEnd
          )
        }
        onSelect={(e) => {
          setCursorRange({
            start: e.currentTarget.selectionStart ?? 0,
            end: e.currentTarget.selectionEnd ?? 0,
          });
        }}
        onScroll={handleTextareaScroll}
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

          if ((e.metaKey || e.ctrlKey) && !e.altKey) {
            const k = e.key.toLowerCase();
            if (k === 'enter' && onSubmitShortcut) {
              e.preventDefault();
              onSubmitShortcut();
              return;
            }
            if (k === 'z') {
              e.preventDefault();
              if (e.shiftKey) handleRedo();
              else handleUndo();
              return;
            }
            if (k === 'y') {
              e.preventDefault();
              handleRedo();
              return;
            }
            if (k === 'b') {
              e.preventDefault();
              handleFormat('bold');
              return;
            }
            if (k === 'i') {
              e.preventDefault();
              handleFormat('italic');
              return;
            }
            if (k === 'h' && e.shiftKey) {
              e.preventDefault();
              handleFormat('highlight');
              return;
            }
          }
        }}
        onKeyUp={(e) => {
          if (
            (autoTrigger || slashTrigger) &&
            ['ArrowDown', 'ArrowUp', 'Enter', 'Tab', 'Escape'].includes(e.key)
          ) {
            return;
          }
          const pos = e.currentTarget.selectionStart ?? e.currentTarget.value.length;
          setCursorRange({
            start: pos,
            end: e.currentTarget.selectionEnd ?? pos,
          });
          const nextAuto = detectEditorAutocompleteTrigger(e.currentTarget.value, pos);
          setAutoTrigger(nextAuto);
          setSlashTrigger(nextAuto ? null : detectSlashCommandTrigger(e.currentTarget.value, pos));
        }}
        onBlur={() => {
          onBlurSave?.(value);
          window.setTimeout(() => {
            setSlashTrigger(null);
            setAutoTrigger(null);
          }, 160);
        }}
        className={`w-full rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black px-3 py-2 text-[var(--vade-ink)] eink:text-black eink-dark:text-white placeholder:text-[var(--vade-ink-muted)] eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-[var(--vade-accent-ring)] resize-y ${
          density === 'floating' ? 'text-xs leading-relaxed min-h-[64px]' : 'text-sm leading-relaxed min-h-[96px]'
        } ${
          effectiveAppearance.fontPreset === 'mono'
            ? '[font-family:var(--font-mono)]'
            : ''
        }`}
      />

      {autoTrigger?.kind === 'wikilink' && wikilinkOptions.length > 0 && (
        <div
          role="listbox"
          aria-label="Link existing note"
          data-testid={`${testIdPrefix}-wikilink-menu`}
          className="mt-1 rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-lg divide-y divide-[var(--vade-border-subtle)] max-h-40 overflow-y-auto"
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
                  ? 'bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black font-semibold'
                  : 'text-[var(--vade-ink)] eink:text-black eink-dark:text-white'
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
          data-testid={`${testIdPrefix}-slash-menu`}
          className="mt-1 rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-lg divide-y divide-[var(--vade-border-subtle)] max-h-44 overflow-y-auto"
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
                  ? 'bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black font-semibold'
                  : 'text-[var(--vade-ink)] eink:text-black eink-dark:text-white'
              }`}
            >
              <span className="truncate font-medium">{cmd.label}</span>
              <span className="font-mono-num text-[11px] opacity-70 shrink-0">
                {cmd.sublabel}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className={`space-y-1.5 min-w-0 ${className}`}>
      {/* Header Control Bar: Edit | Split | Rendered + Appearance + Templates + Undo/Redo */}
      <div className="flex items-center justify-between gap-1 min-w-0">
        {!hideViewModeTabs && (
          <div
            role="tablist"
            aria-label="Editor view mode"
            className="vade-segmented-track inline-flex items-center gap-0.5 shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'edit'}
              data-testid={`${testIdPrefix}-mode-edit`}
              onClick={() => setViewMode('edit')}
              className={`min-h-[28px] sm:min-h-[30px] px-2 sm:px-2.5 rounded-lg inline-flex items-center justify-center gap-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                viewMode === 'edit'
                  ? 'bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs'
                  : 'text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white hover:text-[var(--vade-ink)]'
              }`}
            >
              <Pencil className="hidden min-[390px]:inline w-3 h-3 shrink-0" aria-hidden="true" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'split'}
              data-testid={`${testIdPrefix}-mode-split`}
              onClick={() => setViewMode('split')}
              className={`min-h-[28px] sm:min-h-[30px] px-2 sm:px-2.5 rounded-lg inline-flex items-center justify-center gap-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                viewMode === 'split'
                  ? 'bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs'
                  : 'text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white hover:text-[var(--vade-ink)]'
              }`}
            >
              <Columns2 className="hidden min-[390px]:inline w-3 h-3 shrink-0" aria-hidden="true" />
              <span>Split</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'rendered'}
              data-testid={`${testIdPrefix}-mode-rendered`}
              onClick={() => setViewMode('rendered')}
              className={`min-h-[28px] sm:min-h-[30px] px-2 sm:px-2.5 rounded-lg inline-flex items-center justify-center gap-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                viewMode === 'rendered'
                  ? 'bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs'
                  : 'text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white hover:text-[var(--vade-ink)]'
              }`}
            >
              <Eye className="hidden min-[390px]:inline w-3 h-3 shrink-0" aria-hidden="true" />
              <span>Rendered</span>
            </button>
          </div>
        )}

        <div className="flex items-center gap-0.5 sm:gap-1 shrink-0 ml-auto">
          <button
            type="button"
            data-testid={`${testIdPrefix}-undo`}
            disabled={!canUndo}
            onMouseDown={preventBlur}
            onClick={handleUndo}
            aria-label="Undo edit"
            title="Undo (Ctrl+Z)"
            className={btnCls(false)}
          >
            <Undo2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </button>
          <button
            type="button"
            data-testid={`${testIdPrefix}-redo`}
            disabled={!canRedo}
            onMouseDown={preventBlur}
            onClick={handleRedo}
            aria-label="Redo edit"
            title="Redo (Ctrl+Shift+Z)"
            className={btnCls(false)}
          >
            <Redo2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </button>
          <button
            type="button"
            data-testid={`${testIdPrefix}-templates`}
            onMouseDown={preventBlur}
            onClick={() => setTemplatesOpen(true)}
            aria-label="Clinical templates"
            title="Insert Clinical Template"
            className={chipBtnCls(false)}
          >
            <LayoutTemplate className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Templates</span>
          </button>
          <button
            type="button"
            data-testid={`${testIdPrefix}-appearance`}
            onMouseDown={preventBlur}
            onClick={() => setAppearanceOpen(true)}
            aria-label="Typography and card style"
            title="Typography, Spacing & Note Card Style"
            className={chipBtnCls(false)}
          >
            <Palette className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Style</span>
          </button>
        </div>
      </div>

      {/* Rich Markdown Formatting Bar (shown in Edit & Split modes) */}
      {viewMode !== 'rendered' && (
        <div
          role="toolbar"
          aria-label="Rich Markdown formatting tools"
          data-testid={`${testIdPrefix}-toolbar`}
          className="relative rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black"
        >
          <div className="flex flex-nowrap items-center gap-1 px-1.5 py-1 overflow-x-auto overscroll-x-contain vade-no-scrollbar">
            <button
              type="button"
              data-testid={`${testIdPrefix}-h1`}
              onMouseDown={preventBlur}
              onClick={() => handleFormat('h1')}
              aria-label="Heading 1"
              aria-pressed={activeFormats.h1}
              title="Heading 1"
              className={btnCls(activeFormats.h1)}
            >
              <Heading1 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              data-testid={`${testIdPrefix}-h2`}
              onMouseDown={preventBlur}
              onClick={() => handleFormat('h2')}
              aria-label="Heading 2"
              aria-pressed={activeFormats.h2}
              title="Heading 2"
              className={btnCls(activeFormats.h2)}
            >
              <Heading2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              data-testid={`${testIdPrefix}-h3`}
              onMouseDown={preventBlur}
              onClick={() => handleFormat('h3')}
              aria-label="Heading 3"
              aria-pressed={activeFormats.h3}
              title="Heading 3"
              className={btnCls(activeFormats.h3)}
            >
              <Heading3 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            {divider}

            <button
              type="button"
              data-testid={`${testIdPrefix}-bold`}
              onMouseDown={preventBlur}
              onClick={() => handleFormat('bold')}
              aria-label="Bold"
              aria-pressed={activeFormats.bold}
              title="Bold (**text**)"
              className={btnCls(activeFormats.bold)}
            >
              <Bold className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              data-testid={`${testIdPrefix}-italic`}
              onMouseDown={preventBlur}
              onClick={() => handleFormat('italic')}
              aria-label="Italic"
              aria-pressed={activeFormats.italic}
              title="Italic (*text*)"
              className={btnCls(activeFormats.italic)}
            >
              <Italic className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              data-testid={`${testIdPrefix}-strike`}
              onMouseDown={preventBlur}
              onClick={() => handleFormat('strike')}
              aria-label="Strikethrough"
              aria-pressed={activeFormats.strike}
              title="Strikethrough (~~text~~)"
              className={btnCls(activeFormats.strike)}
            >
              <Strikethrough className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              data-testid={`${testIdPrefix}-highlight`}
              onMouseDown={preventBlur}
              onClick={() => handleFormat('highlight')}
              aria-label="Highlight text"
              aria-pressed={activeFormats.highlight}
              title="Highlight (==text==)"
              className={btnCls(activeFormats.highlight)}
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              data-testid={`${testIdPrefix}-code`}
              onMouseDown={preventBlur}
              onClick={() => handleFormat('code')}
              aria-label="Code formatting"
              aria-pressed={activeFormats.code}
              title="Inline or block code"
              className={btnCls(activeFormats.code)}
            >
              <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              data-testid={`${testIdPrefix}-math`}
              onMouseDown={preventBlur}
              onClick={() => handleFormat('math')}
              aria-label="Insert MathJax equation"
              aria-pressed={activeFormats.math}
              title="MathJax ($...$ / $$...$$)"
              className={btnCls(activeFormats.math)}
            >
              <Sigma className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            {divider}

            <button
              type="button"
              data-testid={`${testIdPrefix}-list`}
              onMouseDown={preventBlur}
              onClick={() => handleFormat('list')}
              aria-label="Bullet list"
              aria-pressed={activeFormats.list}
              title="Bullet list (- )"
              className={btnCls(activeFormats.list)}
            >
              <List className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              data-testid={`${testIdPrefix}-numbered`}
              onMouseDown={preventBlur}
              onClick={() => handleFormat('numbered_list')}
              aria-label="Numbered list"
              aria-pressed={activeFormats.numbered_list}
              title="Numbered list (1. )"
              className={btnCls(activeFormats.numbered_list)}
            >
              <ListOrdered className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              data-testid={`${testIdPrefix}-checklist`}
              onMouseDown={preventBlur}
              onClick={() => handleFormat('checklist')}
              aria-label="Checklist"
              aria-pressed={activeFormats.checklist}
              title="Checklist (- [ ])"
              className={btnCls(activeFormats.checklist)}
            >
              <ListChecks className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            {divider}

            <button
              type="button"
              data-testid={`${testIdPrefix}-callout`}
              onMouseDown={preventBlur}
              onClick={handleOpenCalloutPicker}
              aria-label="Color-coded callout picker"
              aria-pressed={activeFormats.callout}
              title="Color-Coded Callout Picker"
              className={chipBtnCls(activeFormats.callout)}
            >
              <MessageSquareQuote className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Callout</span>
            </button>
            <button
              type="button"
              data-testid={`${testIdPrefix}-table`}
              onMouseDown={preventBlur}
              onClick={handleOpenTableBuilder}
              aria-label="Interactive table builder"
              aria-pressed={activeFormats.table}
              title="Interactive Table Builder"
              className={chipBtnCls(activeFormats.table)}
            >
              <Table2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Table</span>
            </button>

            <button
              type="button"
              data-testid={`${testIdPrefix}-blockquote`}
              onMouseDown={preventBlur}
              onClick={() => handleFormat('blockquote')}
              aria-label="Blockquote"
              aria-pressed={activeFormats.blockquote}
              title="Blockquote (>)"
              className={btnCls(activeFormats.blockquote)}
            >
              <Quote className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              data-testid={`${testIdPrefix}-hr`}
              onMouseDown={preventBlur}
              onClick={() => handleFormat('hr')}
              aria-label="Horizontal divider"
              title="Divider (---)"
              className={btnCls(false)}
            >
              <Minus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              data-testid={`${testIdPrefix}-outdent`}
              onMouseDown={preventBlur}
              onClick={() => handleFormat('outdent')}
              aria-label="Decrease indentation"
              title="Outdent line"
              className={btnCls(false)}
            >
              <IndentDecrease className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              data-testid={`${testIdPrefix}-indent`}
              onMouseDown={preventBlur}
              onClick={() => handleFormat('indent')}
              aria-label="Increase indentation"
              title="Indent line"
              className={btnCls(false)}
            >
              <IndentIncrease className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            {(onInsertWikilink || onInsertBookCitation || onInsertHighlight || onInsertMedia) && (
              <>
                {divider}
                {onInsertWikilink && (
                  <button
                    type="button"
                    data-testid={`${testIdPrefix}-wikilink`}
                    onMouseDown={preventBlur}
                    onClick={onInsertWikilink}
                    className={chipBtnCls(false)}
                  >
                    <Link2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>[[Link]]</span>
                  </button>
                )}
                {onInsertBookCitation && (
                  <button
                    type="button"
                    data-testid={`${testIdPrefix}-cite-book`}
                    onMouseDown={preventBlur}
                    onClick={onInsertBookCitation}
                    className={chipBtnCls(false)}
                  >
                    <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Cite</span>
                  </button>
                )}
                {onInsertHighlight && (
                  <button
                    type="button"
                    data-testid={`${testIdPrefix}-pull-highlight`}
                    onMouseDown={preventBlur}
                    onClick={onInsertHighlight}
                    className={chipBtnCls(false)}
                  >
                    <Highlighter className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Highlight</span>
                  </button>
                )}
                {onInsertMedia && (
                  <button
                    type="button"
                    data-testid={`${testIdPrefix}-media`}
                    onMouseDown={preventBlur}
                    onClick={onInsertMedia}
                    className={chipBtnCls(false)}
                  >
                    <Paperclip className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Media</span>
                  </button>
                )}
              </>
            )}

            <button
              type="button"
              data-testid={`${testIdPrefix}-more-tools`}
              onMouseDown={preventBlur}
              onClick={() => setMoreToolsOpen(true)}
              aria-label="More formatting & slash commands"
              title="All formatting tools & templates"
              className={btnCls(false)}
            >
              <MoreHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Editor / Split / Rendered Body */}
      {viewMode === 'rendered' ? (
        renderedPreviewNode
      ) : viewMode === 'split' ? (
        <div
          className={
            density === 'full'
              ? 'grid grid-cols-1 md:grid-cols-2 gap-3 items-start'
              : 'flex flex-col gap-2'
          }
        >
          {editorTextareaNode}
          {renderedPreviewNode}
        </div>
      ) : (
        editorTextareaNode
      )}

      {/* Interactive Table Builder */}
      <TableBuilderPopover
        open={tableBuilderOpen}
        initialDraft={detectedTable?.draft ?? null}
        isEditingExisting={Boolean(detectedTable)}
        onClose={() => {
          setTableBuilderOpen(false);
          setDetectedTable(null);
        }}
        onConfirm={handleConfirmTableBuilder}
      />

      {/* Color-Coded Callout Picker */}
      <CalloutPickerPopover
        open={calloutPickerOpen}
        initialBody={calloutInitialBody}
        onClose={() => setCalloutPickerOpen(false)}
        onInsert={handleInsertCallout}
      />

      {/* Aesthetic Note Styling Studio */}
      <NoteAppearancePopover
        open={appearanceOpen}
        appearance={effectiveAppearance}
        hasPerNoteOverride={Boolean(onAppearanceChange ? noteAppearance : localAppearance)}
        onChange={(next) => {
          if (onAppearanceChange) {
            onAppearanceChange(next);
          } else {
            setLocalAppearance(next);
          }
        }}
        onSaveAsWorkspaceDefault={(next) => {
          const saved = saveWorkspaceNoteAppearance(next);
          setWorkspaceDefaultAppearance(saved);
        }}
        onResetToDefault={() => {
          if (onResetAppearance) {
            onResetAppearance();
          } else {
            setLocalAppearance(null);
          }
        }}
        onClose={() => setAppearanceOpen(false)}
      />

      {/* Clinical Templates Picker Portal */}
      {templatesOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            ref={modalFocusRef}
            aria-modal="true"
            aria-label="Clinical Note Templates"
            data-testid={`${testIdPrefix}-templates-modal`}
            onClick={(e) => {
              e.stopPropagation();
              if (e.target === e.currentTarget) setTemplatesOpen(false);
            }}
            onPointerDown={(e) => e.stopPropagation()}
            style={bottomInset > 0 ? { paddingBottom: `${bottomInset}px` } : undefined}
            className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs px-0 sm:px-4 pt-[calc(0.5rem+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))] overscroll-none"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-md vade-vv-modal-max-h sm:max-h-[80dvh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe"
            >
              <div className="px-4 py-3 border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <LayoutTemplate
                    className="w-4 h-4 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white shrink-0"
                    aria-hidden="true"
                  />
                  <h3 className="font-display text-sm sm:text-base font-semibold text-[var(--vade-ink)] eink:text-black eink-dark:text-white">
                    Clinical Templates
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setTemplatesOpen(false)}
                  aria-label="Close templates"
                  className="vade-icon-btn"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-3 divide-y divide-[var(--vade-border-subtle)] eink:divide-black/30 eink-dark:divide-white/30 overflow-y-auto overscroll-contain">
                {CLINICAL_NOTE_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    data-testid={`${testIdPrefix}-template-${tpl.id}`}
                    onClick={() => handleInsertTemplate(tpl)}
                    className="w-full px-3 py-3 text-left hover:bg-[var(--vade-surface-hover)] rounded-xl transition-colors"
                  >
                    <p className="text-xs font-semibold text-[var(--vade-ink)] eink:text-black eink-dark:text-white">
                      {tpl.label}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[var(--vade-ink-muted)] eink:text-neutral-700 eink-dark:text-neutral-300">
                      {tpl.shortDesc}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Quick All-Tools / Slash Reference Sheet */}
      {moreToolsOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            ref={modalFocusRef}
            aria-modal="true"
            aria-label="Formatting & Insertion Tools"
            onClick={(e) => {
              e.stopPropagation();
              if (e.target === e.currentTarget) setMoreToolsOpen(false);
            }}
            onPointerDown={(e) => e.stopPropagation()}
            style={bottomInset > 0 ? { paddingBottom: `${bottomInset}px` } : undefined}
            className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs px-0 sm:px-4 pt-[calc(0.5rem+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))] overscroll-none"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-md vade-vv-modal-max-h sm:max-h-[80dvh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe"
            >
              <div className="px-4 py-3 border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-between gap-2">
                <h3 className="font-display text-sm sm:text-base font-semibold text-[var(--vade-ink)] eink:text-black eink-dark:text-white">
                  Note Curation Tools
                </h3>
                <button
                  type="button"
                  onClick={() => setMoreToolsOpen(false)}
                  aria-label="Close tools menu"
                  className="vade-icon-btn"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 grid grid-cols-2 gap-2 overflow-y-auto overscroll-contain">
                <button
                  type="button"
                  onClick={() => {
                    setMoreToolsOpen(false);
                    handleOpenCalloutPicker();
                  }}
                  className="vade-btn-secondary justify-start text-xs"
                >
                  <MessageSquareQuote className="w-3.5 h-3.5 shrink-0" />
                  <span>Callout Picker</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreToolsOpen(false);
                    handleOpenTableBuilder();
                  }}
                  className="vade-btn-secondary justify-start text-xs"
                >
                  <Table2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Table Builder</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreToolsOpen(false);
                    setTemplatesOpen(true);
                  }}
                  className="vade-btn-secondary justify-start text-xs"
                >
                  <LayoutTemplate className="w-3.5 h-3.5 shrink-0" />
                  <span>Templates</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreToolsOpen(false);
                    setAppearanceOpen(true);
                  }}
                  className="vade-btn-secondary justify-start text-xs"
                >
                  <Palette className="w-3.5 h-3.5 shrink-0" />
                  <span>Typography &amp; Style</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreToolsOpen(false);
                    handleFormat('highlight');
                  }}
                  className="vade-btn-secondary justify-start text-xs"
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>==Highlight==</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreToolsOpen(false);
                    handleFormat('math');
                  }}
                  className="vade-btn-secondary justify-start text-xs"
                >
                  <Sigma className="w-3.5 h-3.5 shrink-0" />
                  <span>Math Formula</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreToolsOpen(false);
                    handleFormat('code');
                  }}
                  className="vade-btn-secondary justify-start text-xs"
                >
                  <Code2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Code Block</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreToolsOpen(false);
                    handleFormat('hr');
                  }}
                  className="vade-btn-secondary justify-start text-xs"
                >
                  <Minus className="w-3.5 h-3.5 shrink-0" />
                  <span>Divider ---</span>
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
