import { useMemo, useState, useEffect } from 'react';
import type { StudyNote } from '../types/vade';
import { normalizeNoteTitleKey, type resolveNoteLinkGraph, type collectStudyNoteTagStats } from '../lib/studyNotesVault';
import type { EditorAutocompleteTrigger } from '../lib/studyNoteWorkflow';
import { filterSlashCommands, type SlashCommandTrigger } from '../lib/studyNoteTemplates';

export interface AutocompleteOption {
  key: string;
  kind: 'wikilink' | 'tag';
  label: string;
  sublabel: string;
  value: string;
  isCreate?: boolean;
}

export function useStudyNoteSuggestions(
  notes: readonly StudyNote[],
  activeNote: StudyNote | null | undefined,
  linkGraph: ReturnType<typeof resolveNoteLinkGraph>,
  tagStats: ReturnType<typeof collectStudyNoteTagStats>
) {
  const [autocompleteTrigger, setAutocompleteTrigger] =
    useState<EditorAutocompleteTrigger | null>(null);
  const [autocompleteIdx, setAutocompleteIdx] = useState(0);
  const [slashTrigger, setSlashTrigger] = useState<SlashCommandTrigger | null>(null);
  const [slashIdx, setSlashIdx] = useState(0);

  const autocompleteOptions = useMemo<AutocompleteOption[]>(() => {
    if (!autocompleteTrigger) return [];
    const q = autocompleteTrigger.query.trim();
    const qLower = q.toLowerCase();

    if (autocompleteTrigger.kind === 'wikilink') {
      const matches = notes
        .filter((n) => !activeNote || n.id !== activeNote.id)
        .filter((n) => !qLower || n.title.toLowerCase().includes(qLower))
        .slice(0, 6)
        .map<AutocompleteOption>((n) => ({
          key: `note-${n.id}`,
          kind: 'wikilink',
          label: n.title || 'Untitled Note',
          sublabel: 'Link note',
          value: n.title || 'Untitled Note',
        }));

      if (q.length > 0 && !linkGraph.byNormalizedTitle.has(normalizeNoteTitleKey(q))) {
        matches.push({
          key: `create-note-${qLower}`,
          kind: 'wikilink',
          label: `Link & create [[${q}]]`,
          sublabel: 'New note',
          value: q,
          isCreate: true,
        });
      }
      return matches;
    }

    const tagMatches = tagStats
      .filter((t) => !qLower || t.tag.toLowerCase().includes(qLower))
      .slice(0, 6)
      .map<AutocompleteOption>((t) => ({
        key: `tag-${t.tag}`,
        kind: 'tag',
        label: `#${t.tag}`,
        sublabel: `${t.count} ${t.count === 1 ? 'note' : 'notes'}`,
        value: t.tag,
      }));

    if (q.length > 0 && !tagStats.some((t) => t.tag.toLowerCase() === qLower)) {
      tagMatches.push({
        key: `create-tag-${qLower}`,
        kind: 'tag',
        label: `Add tag #${q}`,
        sublabel: 'New tag',
        value: q,
        isCreate: true,
      });
    }
    return tagMatches;
  }, [autocompleteTrigger, notes, activeNote, linkGraph.byNormalizedTitle, tagStats]);

  useEffect(() => {
    setAutocompleteIdx(0);
  }, [autocompleteTrigger?.kind, autocompleteTrigger?.query]);

  const slashOptions = useMemo(
    () => (slashTrigger ? filterSlashCommands(slashTrigger.query, 10) : []),
    [slashTrigger]
  );

  useEffect(() => {
    setSlashIdx(0);
  }, [slashTrigger?.query]);

  return {
    autocompleteTrigger, setAutocompleteTrigger, autocompleteIdx, setAutocompleteIdx,
    slashTrigger, setSlashTrigger, slashIdx, setSlashIdx, autocompleteOptions, slashOptions,
  };
}
