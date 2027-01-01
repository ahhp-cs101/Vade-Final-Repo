import React, { useCallback, useState } from 'react';
import type { StudyNote } from '../types/vade';
import {
  createVaultEntityId,
  mergeTagsWithInlineContent,
  normalizeNoteTitleKey,
} from '../lib/studyNotesVault';
import type { EnqueueToastOptions } from '../lib/toastQueue';
import { createEditHistory, type EditHistoryStack } from '../lib/markdownEditActions';
import { popNoteNavigationHistory, pushNoteNavigationHistory } from '../lib/studyNoteWorkflow';

interface NoteNavigationOptions {
  activeNote: StudyNote | null;
  setActiveNoteId: React.Dispatch<React.SetStateAction<string | null>>;
  setNoteMode: React.Dispatch<React.SetStateAction<'edit' | 'read' | 'split'>>;
  setMobilePane: React.Dispatch<React.SetStateAction<'browse' | 'editor'>>;
  setAutocompleteTrigger: React.Dispatch<
    React.SetStateAction<import('../lib/studyNoteWorkflow').EditorAutocompleteTrigger | null>
  >;
  setShowOutlineMenu: React.Dispatch<React.SetStateAction<boolean>>;
  notes: StudyNote[];
  activeNotebookId: string;
  activeFolderId: string;
  activeTag: string | null;
  onSaveNoteImmediate: (note: StudyNote) => void;
  setHistoryStack: React.Dispatch<React.SetStateAction<EditHistoryStack>>;
  setSlashTrigger: React.Dispatch<
    React.SetStateAction<import('../lib/studyNoteTemplates').SlashCommandTrigger | null>
  >;
  titleInputRef: React.RefObject<HTMLInputElement | null>;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  onOpenOrCreateDailyNote: () => StudyNote;
  onNotify: ((toast: EnqueueToastOptions) => void) | undefined;
  todayIso: string;
  linkGraph: import('../lib/studyNotesVault').NoteLinkGraph;
}

export function useNoteNavigation({
  activeNote,
  setActiveNoteId,
  setNoteMode,
  setMobilePane,
  setAutocompleteTrigger,
  setShowOutlineMenu,
  notes,
  activeNotebookId,
  activeFolderId,
  activeTag,
  onSaveNoteImmediate,
  setHistoryStack,
  setSlashTrigger,
  titleInputRef,
  textareaRef,
  onOpenOrCreateDailyNote,
  onNotify,
  todayIso,
  linkGraph,
}: NoteNavigationOptions) {
  const [noteHistoryIds, setNoteHistoryIds] = useState<string[]>([]);
  const openExistingNoteInReadMode = useCallback(
    (noteId: string, options?: { pushHistory?: boolean }) => {
      if (options?.pushHistory && activeNote && activeNote.id !== noteId) {
        setNoteHistoryIds((prev) => pushNoteNavigationHistory(prev, activeNote.id, noteId));
      } else if (!options?.pushHistory) {
        setNoteHistoryIds([]);
      }
      setActiveNoteId(noteId);
      setNoteMode('read');
      setMobilePane('editor');
      setAutocompleteTrigger(null);
      setShowOutlineMenu(false);
    },
    [activeNote],
  );

  const handleNavigateBackNote = useCallback(() => {
    const existingIds = new Set(notes.map((n) => n.id));
    let remaining = noteHistoryIds;
    while (remaining.length > 0) {
      const { previousNoteId, nextHistory } = popNoteNavigationHistory(remaining);
      remaining = nextHistory;
      if (previousNoteId && existingIds.has(previousNoteId)) {
        setNoteHistoryIds(nextHistory);
        setActiveNoteId(previousNoteId);
        setNoteMode('read');
        setAutocompleteTrigger(null);
        setShowOutlineMenu(false);
        return;
      }
    }
    setNoteHistoryIds([]);
  }, [noteHistoryIds, notes]);

  const handleCreateNote = useCallback(
    (overrides?: {
      title?: string;
      content?: string;
      tags?: string[];
      pushHistoryFromId?: string;
    }) => {
      const now = Date.now();
      const targetNotebookId =
        activeNotebookId !== 'all' && activeNotebookId !== 'daily' && activeNotebookId !== 'unfiled'
          ? activeNotebookId
          : undefined;
      const targetFolderId = activeFolderId !== 'all' ? activeFolderId : undefined;
      const initialContent = overrides?.content ?? '';
      const seedTags = [...(activeTag ? [activeTag] : []), ...(overrides?.tags ?? [])];
      const initialTags = mergeTagsWithInlineContent(seedTags, initialContent);
      const created: StudyNote = {
        id: createVaultEntityId('note'),
        title: overrides?.title?.trim() || 'Untitled Note',
        content: initialContent,
        ...(targetNotebookId ? { notebookId: targetNotebookId } : {}),
        ...(targetFolderId ? { folderId: targetFolderId } : {}),
        tags: initialTags,
        bookCitations: [],
        pinned: false,
        createdAt: now,
        updatedAt: now,
      };
      if (overrides?.pushHistoryFromId) {
        setNoteHistoryIds((prev) =>
          pushNoteNavigationHistory(prev, overrides.pushHistoryFromId!, created.id),
        );
      } else {
        setNoteHistoryIds([]);
      }
      onSaveNoteImmediate(created);
      setActiveNoteId(created.id);
      setHistoryStack(createEditHistory(created.id, initialContent));
      setNoteMode('edit');
      setMobilePane('editor');
      setAutocompleteTrigger(null);
      setSlashTrigger(null);
      setShowOutlineMenu(false);

      // New notes open directly in Edit mode with immediate focus
      window.setTimeout(() => {
        if (!overrides?.title && titleInputRef.current) {
          titleInputRef.current.focus();
          titleInputRef.current.select();
        } else {
          textareaRef.current?.focus();
        }
      }, 45);
      return created;
    },
    [activeNotebookId, activeFolderId, activeTag, onSaveNoteImmediate],
  );

  const handleOpenDaily = () => {
    const note = onOpenOrCreateDailyNote();
    setNoteHistoryIds([]);
    setActiveNoteId(note.id);
    setHistoryStack(createEditHistory(note.id, note.content));
    const isFreshDaily = !note.content.trim();
    setNoteMode(isFreshDaily ? 'edit' : 'read');
    setMobilePane('editor');
    setAutocompleteTrigger(null);
    if (isFreshDaily) {
      window.setTimeout(() => textareaRef.current?.focus(), 45);
    }
    onNotify?.({
      tone: 'info',
      message: `Opened Daily Study Log (${note.dailyDateIso ?? todayIso}).`,
    });
  };

  const handleOpenOrCreateWikilinkTarget = useCallback(
    (targetTitle: string) => {
      const key = normalizeNoteTitleKey(targetTitle);
      const existing = linkGraph.byNormalizedTitle.get(key);
      if (existing) {
        openExistingNoteInReadMode(existing.id, { pushHistory: true });
        return;
      }
      const created = handleCreateNote({
        title: targetTitle.trim(),
        content: '',
        pushHistoryFromId: activeNote?.id,
      });
      onNotify?.({
        tone: 'success',
        message: `Created linked note "${created.title}".`,
      });
    },
    [
      linkGraph.byNormalizedTitle,
      openExistingNoteInReadMode,
      handleCreateNote,
      activeNote?.id,
      onNotify,
    ],
  );

  return {
    canNavigateBack: noteHistoryIds.length > 0,
    handleCreateNote,
    handleOpenOrCreateWikilinkTarget,
    handleOpenDaily,
    openExistingNoteInReadMode,
    handleNavigateBackNote,
  };
}
