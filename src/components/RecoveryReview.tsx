import { useState } from 'react';
import { readDrafts, retireDraft, type RecoveryEntry } from '../lib/recoveryJournal';
import { saveStudyNote, saveBookMeta } from '../lib/vadeStorage';
import type { StudyNote, TextbookMeta } from '../types/vade';
import { WorkspaceSheet, ConfirmAction } from './WorkspaceSheet';

export function RecoveryReview({ books, notes, onNote, onBook }: {
  books: TextbookMeta[]; notes: StudyNote[]; onNote: (n: StudyNote) => void; onBook: (b: TextbookMeta) => void;
}) {
  const [entries,setEntries] = useState(() => readDrafts().filter((entry) => {
    const current = (entry.kind === 'note' ? notes : books).find((v) => v.id === entry.value.id);
    if (JSON.stringify(current) !== JSON.stringify(entry.value)) return true;
    retireDraft(entry);
    return false;
  }));
  const [discard,setDiscard] = useState<RecoveryEntry>();
  const [open,setOpen] = useState(true);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  function finish(entry: RecoveryEntry) {
    retireDraft(entry);
    setEntries((prev) => prev.filter((e) => e !== entry));
    setError('');
  }
  async function restore(entry: RecoveryEntry) {
    setBusy(true);
    try {
      if (localStorage.getItem(entry.key) !== entry.raw) { setError('This draft changed in another tab. Reload before recovering.'); return; }
      if (entry.kind === 'note') {
        const now = Date.now();
        const note: StudyNote = { ...entry.value, id: `recovered-${crypto.randomUUID()}`,
          title: `Recovered · ${entry.value.title}`, isDailyNote: false, dailyDateIso: undefined,
          createdAt: now, updatedAt: now, notebookId: undefined, folderId: undefined };
        await saveStudyNote(note);
        onNote(note);
      } else {
        const saved = entry.value;
        const current = books.find((b) => b.id === saved.id && b.totalPages === saved.totalPages && b.addedAt === saved.addedAt);
        if (!current) { setError('Original textbook unavailable. Relink it before recovering progress.'); return; }
        const completed = new Map(saved.topics.filter((t) => t.status === 'completed').map((t) => [t.id,t]));
        const book = { ...current, visitedPages: [...new Set([...(current.visitedPages ?? []),...(saved.visitedPages ?? [])])],
          topics: current.topics.map((t) => {
            const old = completed.get(t.id);
            return old && t.status !== 'completed' && (old.lastReadAt ?? 0) >= (t.lastReadAt ?? 0)
              ? { ...t, status: old.status, lastReadAt: old.lastReadAt, readCount: old.readCount, confidence: old.confidence, nextDueAt: old.nextDueAt } : t;
          }) };
        await saveBookMeta(book);
        onBook(book);
      }
      finish(entry);
    } catch { setError('Recovery failed. Your draft is still available. Check storage and retry.'); }
    finally { setBusy(false); }
  }
  if (!entries.length) return null;
  if (!open) return <button className="vade-btn-secondary" onClick={() => setOpen(true)}>Review interrupted saves ({entries.length})</button>;
  return <WorkspaceSheet title="Interrupted saves" onClose={() => !busy && setOpen(false)}>
    <p>Close other Vade tabs before recovering. Notes are restored as copies. Book recovery combines visited pages and completed topics only.</p>
    {error && <p role="alert">{error}</p>}
    {entries.map((entry) => <section className="space-y-2" key={entry.key}>
      <strong dir="auto">{entry.value.title}</strong> · {new Date(entry.at).toLocaleString()}
      {entry.kind === 'note' && <pre dir="auto" className="whitespace-pre-wrap break-words max-h-48 overflow-auto">{entry.value.content}</pre>}
      <div className="flex gap-2">
        <button className="vade-btn-primary" disabled={busy} onClick={() => void restore(entry)}>{entry.kind === 'note' ? 'Recover copy' : 'Merge progress'}</button>
        <button className="vade-btn-secondary" disabled={busy} onClick={() => setDiscard(entry)}>Discard</button>
      </div>
    </section>)}
    {discard && <ConfirmAction title="Discard recovery copy?" label="Discard" onClose={() => setDiscard(undefined)}
      onConfirm={() => { finish(discard); setDiscard(undefined); }}>The saved library will stay unchanged.</ConfirmAction>}
  </WorkspaceSheet>;
}
