import React, { useCallback, useEffect, useState } from 'react';
import { getNoteSaveStatus, subscribeToAutosaves } from '../lib/vadeStorage';
import type { StudyNote } from '../types/vade';
import { mergeTagsWithInlineContent } from '../lib/studyNotesVault';
import { toggleMarkdownChecklistLine } from '../lib/markdownEngine';
import {
  canRedoEditHistory,
  canUndoEditHistory,
  createEditHistory,
  pushEditHistory,
  redoEditHistory,
  undoEditHistory,
  type EditHistoryStack,
} from '../lib/markdownEditActions';
import { updateNthMarkdownTableSizing } from '../lib/markdownTableBuilder';
import { detectEditorAutocompleteTrigger } from '../lib/studyNoteWorkflow';
import { detectSlashCommandTrigger } from '../lib/studyNoteTemplates';

interface NoteEditingOptions {
  activeNote: StudyNote | null;
  onSaveNoteImmediate: (note: StudyNote) => void;
  onScheduleNoteAutosave: (note: StudyNote) => void;
  setNoteMode: React.Dispatch<React.SetStateAction<'edit' | 'read' | 'split'>>;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  setAutocompleteTrigger: React.Dispatch<
    React.SetStateAction<import('../lib/studyNoteWorkflow').EditorAutocompleteTrigger | null>
  >;
  setSlashTrigger: React.Dispatch<
    React.SetStateAction<import('../lib/studyNoteTemplates').SlashCommandTrigger | null>
  >;
  setCursorRange: React.Dispatch<React.SetStateAction<{ start: number; end: number }>>;
}

export function useNoteEditing({
  activeNote,
  onSaveNoteImmediate,
  onScheduleNoteAutosave,
  setNoteMode,
  textareaRef,
  setAutocompleteTrigger,
  setSlashTrigger,
  setCursorRange,
}: NoteEditingOptions) {
  const [historyStack, setHistoryStack] = useState<EditHistoryStack>(() =>
    createEditHistory(null, ''),
  );

  const saveState = React.useSyncExternalStore(subscribeToAutosaves, () =>
    activeNote ? getNoteSaveStatus(activeNote.id) : 'idle',
  );
  const [editedId, setEditedId] = useState<string | null>(null);
  useEffect(() => {
    if (!editedId || saveState !== 'idle') return;
    const timer = window.setTimeout(() => setEditedId(null), 1600);
    return () => window.clearTimeout(timer);
  }, [editedId, saveState]);
  const saveLabel =
    saveState === 'failed'
      ? 'Unsaved'
      : saveState === 'saving'
        ? 'Saving…'
        : editedId === activeNote?.id
          ? 'Saved'
          : '';

  // Synchronize Undo/Redo history stack cleanly when switching notes
  useEffect(() => {
    if (!activeNote) {
      setHistoryStack(createEditHistory(null, ''));
      return;
    }
    setHistoryStack((prev) =>
      prev.noteId === activeNote.id ? prev : createEditHistory(activeNote.id, activeNote.content),
    );
  }, [activeNote?.id]);

  const handleUpdateActiveNote = useCallback(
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
      if (immediate) {
        onSaveNoteImmediate(nextNote);
      } else {
        onScheduleNoteAutosave(nextNote);
      }
      setEditedId(nextNote.id);
    },
    [activeNote, onSaveNoteImmediate, onScheduleNoteAutosave],
  );

  const handleEnterEditMode = useCallback(
    (mode: 'edit' | 'split' = 'edit') => {
      if (!activeNote) return;
      setNoteMode(mode);
      setHistoryStack((prev) =>
        prev.noteId === activeNote.id ? prev : createEditHistory(activeNote.id, activeNote.content),
      );
      window.setTimeout(() => {
        const target = textareaRef.current;
        if (target) {
          target.focus();
        }
      }, 35);
    },
    [activeNote],
  );

  const handleDoneEditing = useCallback(() => {
    if (activeNote) {
      onSaveNoteImmediate(activeNote);
      setEditedId(activeNote.id);
    }
    setAutocompleteTrigger(null);
    setSlashTrigger(null);
    setNoteMode('read');
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }, [activeNote, onSaveNoteImmediate]);

  const handleEditorBlur = () => {
    if (!activeNote) return;
    onSaveNoteImmediate(activeNote);
    setEditedId(activeNote.id);
    window.setTimeout(() => {
      setAutocompleteTrigger(null);
      setSlashTrigger(null);
    }, 160);
  };

  const handleTextareaChange = (
    nextVal: string,
    selStart: number | null,
    selEnd: number | null,
  ) => {
    const start = selStart ?? nextVal.length;
    const end = selEnd ?? start;
    setCursorRange({ start, end });
    setHistoryStack((prev) =>
      pushEditHistory(prev, {
        text: nextVal,
        selStart: start,
        selEnd: end,
        source: 'typing',
      }),
    );
    handleUpdateActiveNote({ content: nextVal }, false);
    if (selStart !== null) {
      const nextAuto = detectEditorAutocompleteTrigger(nextVal, selStart);
      setAutocompleteTrigger(nextAuto);
      setSlashTrigger(nextAuto ? null : detectSlashCommandTrigger(nextVal, selStart));
    } else {
      setAutocompleteTrigger(null);
      setSlashTrigger(null);
    }
  };

  const restoreCursorSelection = (start: number, end: number) => {
    setCursorRange({ start, end });
    window.setTimeout(() => {
      const target = textareaRef.current;
      if (!target) return;
      target.focus();
      target.setSelectionRange(start, end);
    }, 15);
  };

  const handleUndoEdit = useCallback(() => {
    if (!activeNote) return;
    const { nextStack, snapshot } = undoEditHistory(historyStack);
    if (!snapshot) return;
    setHistoryStack(nextStack);
    handleUpdateActiveNote({ content: snapshot.text }, false);
    setAutocompleteTrigger(detectEditorAutocompleteTrigger(snapshot.text, snapshot.selStart));
    restoreCursorSelection(snapshot.selStart, snapshot.selEnd);
  }, [activeNote, historyStack, handleUpdateActiveNote]);

  const handleRedoEdit = useCallback(() => {
    if (!activeNote) return;
    const { nextStack, snapshot } = redoEditHistory(historyStack);
    if (!snapshot) return;
    setHistoryStack(nextStack);
    handleUpdateActiveNote({ content: snapshot.text }, false);
    setAutocompleteTrigger(detectEditorAutocompleteTrigger(snapshot.text, snapshot.selStart));
    restoreCursorSelection(snapshot.selStart, snapshot.selEnd);
  }, [activeNote, historyStack, handleUpdateActiveNote]);

  const handleToggleChecklistAtLine = useCallback(
    (lineIndex: number) => {
      if (!activeNote) return;
      const nextContent = toggleMarkdownChecklistLine(activeNote.content, lineIndex);
      if (nextContent === activeNote.content) return;
      setHistoryStack((prev) =>
        pushEditHistory(prev, {
          text: nextContent,
          selStart: 0,
          selEnd: 0,
          source: 'toolbar',
        }),
      );
      handleUpdateActiveNote({ content: nextContent }, true);
    },
    [activeNote, handleUpdateActiveNote],
  );

  const handleResizeTableInActiveNote = useCallback(
    (tableIdx: number, nextCols: (number | null)[], nextRows: (number | null)[]) => {
      if (!activeNote) return;
      const nextContent = updateNthMarkdownTableSizing(
        activeNote.content,
        tableIdx,
        nextCols,
        nextRows,
      );
      if (nextContent === activeNote.content) return;
      setHistoryStack((prev) =>
        pushEditHistory(prev, {
          text: nextContent,
          selStart: 0,
          selEnd: 0,
          source: 'toolbar',
        }),
      );
      handleUpdateActiveNote({ content: nextContent }, true);
    },
    [activeNote, handleUpdateActiveNote],
  );

  const canUndo = canUndoEditHistory(historyStack);
  const canRedo = canRedoEditHistory(historyStack);

  return {
    setHistoryStack,
    handleUpdateActiveNote,
    restoreCursorSelection,
    handleDoneEditing,
    saveLabel,
    handleEnterEditMode,
    handleToggleChecklistAtLine,
    canUndo,
    canRedo,
    handleUndoEdit,
    handleRedoEdit,
    handleTextareaChange,
    handleEditorBlur,
    handleResizeTableInActiveNote,
  };
}
