import React from 'react';
import { Hash, Plus } from 'lucide-react';
import type { AutocompleteOption } from '../../hooks/useStudyNoteSuggestions';
import type { SlashCommandItem } from '../../lib/studyNoteTemplates';

interface StudyNoteAutocompleteMenusProps {
  autocompleteTrigger: { kind: 'wikilink' | 'tag'; query: string } | null;
  autocompleteOptions: AutocompleteOption[];
  autocompleteIdx: number;
  setAutocompleteIdx: (idx: number) => void;
  onSelectAutocomplete: (opt: AutocompleteOption) => void;
  slashTrigger: { query: string } | null;
  slashOptions: SlashCommandItem[];
  slashIdx: number;
  setSlashIdx: (idx: number) => void;
  onSelectSlashCommand: (cmd: SlashCommandItem) => void;
  isMobileNoteOpen: boolean;
  bottomInset: number;
}

export const StudyNoteAutocompleteMenus: React.FC<StudyNoteAutocompleteMenusProps> = ({
  autocompleteTrigger,
  autocompleteOptions,
  autocompleteIdx,
  setAutocompleteIdx,
  onSelectAutocomplete,
  slashTrigger,
  slashOptions,
  slashIdx,
  setSlashIdx,
  onSelectSlashCommand,
  isMobileNoteOpen,
  bottomInset,
}) => {
  return (
    <>
      {autocompleteTrigger && (
        <div
          data-testid="wikilink-autocomplete-menu"
          role="listbox"
          aria-label={
            autocompleteTrigger.kind === 'wikilink'
              ? 'Note link suggestions'
              : 'Tag suggestions'
          }
          style={
            isMobileNoteOpen
              ? { bottom: `${(bottomInset || 0) + 54}px` }
              : undefined
          }
          className={
            isMobileNoteOpen
              ? 'fixed start-2 end-2 z-40 max-h-[205px] overflow-y-auto rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-xl divide-y divide-[var(--vade-border-subtle)]'
              : 'sticky bottom-2 z-30 mt-2 max-h-[220px] overflow-y-auto rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-lg divide-y divide-[var(--vade-border-subtle)]'
          }
        >
          {autocompleteOptions.length > 0 ? (
            autocompleteOptions.map((opt, idx) => {
              const selected = idx === autocompleteIdx;
              return (
                <button
                  key={opt.key}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onMouseEnter={() => setAutocompleteIdx(idx)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onSelectAutocomplete(opt);
                  }}
                  className={`w-full px-3.5 py-2.5 min-h-[42px] flex items-center justify-between gap-2 text-start text-xs transition-colors ${
                    selected
                      ? 'bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black'
                      : 'text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]'
                  } ${opt.isCreate ? 'font-semibold' : ''}`}
                >
                  <span className="inline-flex items-center gap-2 min-w-0">
                    {opt.isCreate ? (
                      <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    ) : opt.kind === 'tag' ? (
                      <Hash className="w-3.5 h-3.5 shrink-0 opacity-75" aria-hidden="true" />
                    ) : null}
                    <span className="truncate">{opt.label}</span>
                  </span>
                  <span className="text-[11px] font-mono-num opacity-70 shrink-0">
                    {opt.sublabel}
                  </span>
                </button>
              );
            })
          ) : (
            <p className="px-3.5 py-2.5 text-xs text-slate-500 dark:text-slate-400">
              {autocompleteTrigger.kind === 'wikilink'
                ? 'Type a note title to link or create a new note...'
                : 'Type a tag name (e.g. #airway)...'}
            </p>
          )}
        </div>
      )}

      {!autocompleteTrigger && slashTrigger && (
        <div
          data-testid="slash-command-menu"
          role="listbox"
          aria-label="Slash commands and clinical templates"
          style={
            isMobileNoteOpen
              ? { bottom: `${(bottomInset || 0) + 54}px` }
              : undefined
          }
          className={
            isMobileNoteOpen
              ? 'fixed start-2 end-2 z-40 max-h-[225px] overflow-y-auto rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-xl divide-y divide-[var(--vade-border-subtle)]'
              : 'sticky bottom-2 z-30 mt-2 max-h-[240px] overflow-y-auto rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-lg divide-y divide-[var(--vade-border-subtle)]'
          }
        >
          {slashOptions.length > 0 ? (
            slashOptions.map((cmd, idx) => {
              const selected = idx === slashIdx;
              return (
                <button
                  key={cmd.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  data-testid={`slash-cmd-${cmd.id}`}
                  onMouseEnter={() => setSlashIdx(idx)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onSelectSlashCommand(cmd);
                  }}
                  className={`w-full px-3.5 py-2.5 min-h-[42px] flex items-center justify-between gap-2 text-start text-xs transition-colors ${
                    selected
                      ? 'bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black'
                      : 'text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]'
                  }`}
                >
                  <span className="truncate font-medium">{cmd.label}</span>
                  <span className="text-[11px] font-mono-num opacity-70 shrink-0">
                    {cmd.sublabel}
                  </span>
                </button>
              );
            })
          ) : (
            <p className="px-3.5 py-2.5 text-xs text-slate-500 dark:text-slate-400">
              No matching slash commands for &ldquo;/{slashTrigger.query}&rdquo;
            </p>
          )}
        </div>
      )}
    </>
  );
};
