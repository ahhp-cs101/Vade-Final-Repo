import { mergeVadeBackup, type RestoreMode, type VadeWorkspaceSnapshot } from './backupRestore';

export function restoreSummary(result: { studyRestoreFailed?: boolean; indexRestoreFailed?: boolean }) {
  const warnings: string[] = [];
  if (result.studyRestoreFailed) warnings.push('Some study preferences could not be saved. Check available storage.');
  if (result.indexRestoreFailed) warnings.push('Search index import was interrupted. Free space and rebuild the index in Storage.');
  return warnings.length ? `Workspace restored. ${warnings.join(' ')}` : 'Workspace restored cleanly.';
}

const fields = {
  books: 'Books', annotations: 'Annotations', cards: 'Cards', logs: 'Sessions',
  studyNotes: 'Notes', studyNotebooks: 'Notebooks', studyNoteFolders: 'Folders', noteMediaMeta: 'Media',
  ocrCorrections: 'OCR Fixes',
};
export function previewRestore(current: VadeWorkspaceSnapshot, incoming: VadeWorkspaceSnapshot, mode: RestoreMode) {
  const next = mergeVadeBackup(current, incoming, mode);
  return (Object.keys(fields) as (keyof typeof fields)[]).map((field) => {
    const before = new Map<string, unknown>();
    for (const row of current[field] ?? []) before.set(row.id, row);
    let added = 0, changed = 0;
    for (const row of next[field] ?? []) {
      if (!before.has(row.id)) added++;
      else if (before.get(row.id) !== row && JSON.stringify(before.get(row.id)) !== JSON.stringify(row)) changed++;
      before.delete(row.id);
    }
    return { name: fields[field], added, changed, removed: before.size };
  });
}

export function attachmentReport(snapshot: VadeWorkspaceSnapshot) {
  const images = new Set(Object.keys(snapshot.cardImages ?? {}));
  const media = new Set(Object.keys(snapshot.noteMedia ?? {}));
  const missingImages = new Set(snapshot.cards.flatMap((c) => c.imageBlobId && !c.imageDataUrl && !images.has(c.imageBlobId) ? [c.imageBlobId] : []));
  const missingMedia = (snapshot.noteMediaMeta ?? []).filter((m) => !media.has(m.id));
  return { count: images.size + media.size, missing: missingImages.size + missingMedia.length };
}
