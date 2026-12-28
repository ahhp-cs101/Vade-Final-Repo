import type { StudyNote, TextbookMeta } from '../types/vade';

type Draft = { kind: 'note'; value: StudyNote } | { kind: 'book'; value: TextbookMeta };
export type RecoveryEntry = Draft & { at: number; key: string; raw: string };
const prefix = 'vade_pending_v1:';
const session = `${Date.now()}-${Math.random()}`;

// Separate tabs must never retire one another's edits.
export function journal<T extends StudyNote | TextbookMeta>(kind: Draft['kind']) {
  return (value: T) => {
    const key = `${prefix}${session}:${kind}:${value.id}`;
    try {
      const raw = JSON.stringify({ kind, value, at: Date.now() });
      localStorage.setItem(key, raw);
      return () => retireDraft({ key, raw });
    } catch {
      // Keep the main IndexedDB path available when storage is restricted or full.
      try { localStorage.removeItem(key); } catch { /* Storage denied. */ }
      return undefined;
    }
  };
}

export function retireDraft({ key, raw }: Pick<RecoveryEntry, 'key'|'raw'>) {
  try {
    if (localStorage.getItem(key) === raw) localStorage.removeItem(key);
  } catch { /* Leave the draft for manual review. */ }
}

export function readDrafts(): RecoveryEntry[] {
  const entries: RecoveryEntry[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key?.startsWith(prefix) || key.startsWith(`${prefix}${session}:`)) continue;
      try {
        const raw = localStorage.getItem(key)!;
        const draft = JSON.parse(raw);
        const value = draft?.value;
        if (!Number.isFinite(draft?.at) || typeof value?.id !== 'string' || typeof value.title !== 'string') continue;
        if (draft.kind === 'note' ? typeof value.content !== 'string' :
          draft.kind !== 'book' || !Array.isArray(value.topics) || !Number.isInteger(value.totalPages)) continue;
        entries.push({ ...draft, key, raw });
      } catch { /* Isolate malformed entries. */ }
    }
  } catch { /* Storage denied. */ }
  return entries;
}
