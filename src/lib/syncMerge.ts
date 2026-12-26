import { buildVadeBackupPayload, mergeVadeBackup, type VadeBackupPayload } from './backupRestore';
import { loadSyncTombstones } from './syncTombstones';

export type SyncConflictStrategy = 'prefer_newest' | 'prefer_local' | 'prefer_remote';
export type SyncEntityType =
  | 'book'
  | 'annotation'
  | 'card'
  | 'log'
  | 'notebook'
  | 'folder'
  | 'note';

export interface SyncTombstone {
  entityType: SyncEntityType;
  id: string;
  deletedAt: number;
}

export interface SyncConflictItem {
  entityType: SyncEntityType;
  id: string;
  label: string;
  localUpdatedAt: number;
  remoteUpdatedAt: number;
  resolution: 'local' | 'remote';
  localPreview?: string;
  remotePreview?: string;
  localSnapshot?: unknown;
  remoteSnapshot?: unknown;
}

export interface SyncMergeSummary {
  addedCount: number;
  deletedCount: number;
  updatedCount: number;
  unchangedCount: number;
  conflictCount: number;
  conflicts: SyncConflictItem[];
}

function summarizeEntityPreview(item: unknown): string {
  if (!item || typeof item !== 'object') return '';
  const obj = item as Record<string, unknown>;
  const candidates = [obj.content, obj.noteText, obj.selectedText, obj.front, obj.back, obj.title, obj.name];
  for (const val of candidates) {
    if (typeof val === 'string' && val.trim().length > 0) {
      return val.replace(/\s+/g, ' ').trim().slice(0, 180);
    }
  }
  return '';
}

/**
 * Applies a single user-selected conflict resolution ('local' | 'remote') to a merged
 * backup payload so side-by-side picker edits update the workspace cleanly without data loss.
 */
export function applyConflictResolution(
  payload: VadeBackupPayload,
  conflict: SyncConflictItem,
  choice: 'local' | 'remote',
  resolvedAt = Date.now()
): VadeBackupPayload {
  const snapshot = choice === 'local' ? conflict.localSnapshot : conflict.remoteSnapshot;
  if (!snapshot || typeof snapshot !== 'object') return payload;

  const nextTs = Math.max(resolvedAt, conflict.localUpdatedAt, conflict.remoteUpdatedAt);
  const localBookFields =
    conflict.entityType === 'book' &&
    conflict.localSnapshot &&
    typeof conflict.localSnapshot === 'object'
      ? {
          nativeSafUri: (conflict.localSnapshot as Record<string, unknown>).nativeSafUri,
          nativeSafWritable: (conflict.localSnapshot as Record<string, unknown>).nativeSafWritable,
        }
      : null;

  const stamped: Record<string, unknown> = {
    ...(snapshot as Record<string, unknown>),
    ...(localBookFields && localBookFields.nativeSafUri
      ? {
          nativeSafUri: localBookFields.nativeSafUri,
          nativeSafWritable: localBookFields.nativeSafWritable,
        }
      : {}),
    ...(conflict.entityType === 'book'
      ? { lastOpenedAt: nextTs }
      : conflict.entityType === 'card'
        ? { lastReviewedAt: nextTs }
        : conflict.entityType === 'log'
          ? { completedAt: nextTs }
          : { updatedAt: nextTs }),
  };

  const replaceById = <T extends { id: string }>(list: T[] | undefined): T[] => {
    if (!list || list.length === 0) return [stamped as unknown as T];
    const exists = list.some((item) => item.id === conflict.id);
    if (!exists) return [...list, stamped as unknown as T];
    return list.map((item) => (item.id === conflict.id ? (stamped as unknown as T) : item));
  };

  switch (conflict.entityType) {
    case 'book':
      return buildVadeBackupPayload({ ...payload, books: replaceById(payload.books) });
    case 'annotation':
      return buildVadeBackupPayload({
        ...payload,
        annotations: replaceById(payload.annotations),
      });
    case 'card':
      return buildVadeBackupPayload({ ...payload, cards: replaceById(payload.cards) });
    case 'log':
      return buildVadeBackupPayload({ ...payload, logs: replaceById(payload.logs) });
    case 'notebook':
      return buildVadeBackupPayload({
        ...payload,
        studyNotebooks: replaceById(payload.studyNotebooks),
      });
    case 'folder':
      return buildVadeBackupPayload({
        ...payload,
        studyNoteFolders: replaceById(payload.studyNoteFolders),
      });
    case 'note':
      return buildVadeBackupPayload({
        ...payload,
        studyNotes: replaceById(payload.studyNotes),
      });
  }
}

function stableEntitySignature(item: unknown): string {
  try {
    if (!item || typeof item !== 'object') return String(item);
    const obj = item as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(obj).sort()) {
      // Ignore device-local SAF handles and volatile sync counters during content diffing
      if (key === 'nativeSafUri' || key === 'nativeSafWritable' || key === 'unsavedAnnotationCount') {
        continue;
      }
      sorted[key] = obj[key];
    }
    return JSON.stringify(sorted);
  } catch {
    return '';
  }
}

function mergeEntityCollection<T extends { id: string }>(opts: {
  entityType: SyncEntityType;
  localItems: ReadonlyArray<T>;
  remoteItems: ReadonlyArray<T>;
  getTimestamp: (item: T) => number;
  getLabel: (item: T) => string;
  strategy: SyncConflictStrategy;
  lastSyncedAt?: number;
  tombstones?: ReadonlyArray<SyncTombstone>;
  preserveLocalFields?: (localItem: T, winner: T) => T;
  summary: SyncMergeSummary;
}): T[] {
  const {
    entityType,
    localItems,
    remoteItems,
    getTimestamp,
    getLabel,
    strategy,
    lastSyncedAt,
    tombstones,
    preserveLocalFields,
    summary,
  } = opts;
  const tombstoneById = new Map<string, number>();
  if (tombstones) {
    for (const t of tombstones) {
      if (t.entityType === entityType) {
        tombstoneById.set(t.id, Math.max(tombstoneById.get(t.id) ?? 0, t.deletedAt));
      }
    }
  }
  const map = new Map<string, T>();
  for (const item of localItems) {
    const deletedAt = tombstoneById.get(item.id);
    if (deletedAt !== undefined && deletedAt >= getTimestamp(item)) {
      summary.deletedCount++;
    } else {
      map.set(item.id, item);
    }
  }

  for (const remoteItem of remoteItems) {
    const remoteTs = getTimestamp(remoteItem);
    const deletedAt = tombstoneById.get(remoteItem.id);
    if (typeof deletedAt === 'number' && deletedAt >= remoteTs) {
      summary.unchangedCount += 1;
      continue;
    }

    const localItem = map.get(remoteItem.id);
    if (!localItem) {
      map.set(remoteItem.id, remoteItem);
      summary.addedCount += 1;
      continue;
    }

    const localSig = stableEntitySignature(localItem);
    const remoteSig = stableEntitySignature(remoteItem);
    if (localSig === remoteSig) {
      summary.unchangedCount += 1;
      continue;
    }

    const localTs = getTimestamp(localItem);

    // Pick winner deterministically based on configured strategy + per-item timestamp
    let winnerSide: 'local' | 'remote';
    if (strategy === 'prefer_local') {
      winnerSide = 'local';
    } else if (strategy === 'prefer_remote') {
      winnerSide = 'remote';
    } else {
      winnerSide = remoteTs >= localTs ? 'remote' : 'local';
    }

    const bothModifiedSinceSync =
      typeof lastSyncedAt === 'number' &&
      lastSyncedAt > 0 &&
      localTs > lastSyncedAt &&
      remoteTs > lastSyncedAt;
    const isAmbiguousTie = localTs === remoteTs;

    if (bothModifiedSinceSync || isAmbiguousTie) {
      summary.conflicts.push({
        entityType,
        id: remoteItem.id,
        label: getLabel(winnerSide === 'remote' ? remoteItem : localItem),
        localUpdatedAt: localTs,
        remoteUpdatedAt: remoteTs,
        resolution: winnerSide,
        localPreview: summarizeEntityPreview(localItem),
        remotePreview: summarizeEntityPreview(remoteItem),
        localSnapshot: localItem,
        remoteSnapshot: remoteItem,
      });
    }

    const chosen = winnerSide === 'remote' ? remoteItem : localItem;
    map.set(remoteItem.id, preserveLocalFields ? preserveLocalFields(localItem, chosen) : chosen);
    if (winnerSide === 'remote') {
      summary.updatedCount += 1;
    } else {
      summary.unchangedCount += 1;
    }
  }

  return Array.from(map.values());
}

/**
 * Performs a deterministic, per-entity sync merge across notes, folders, notebooks,
 * highlights/annotations, flashcards, reading logs, and textbook metadata without
 * overwriting non-conflicting edits from either device.
 */
export function mergeVadePayloadsWithConflicts(
  local: VadeBackupPayload,
  remote: VadeBackupPayload,
  strategy: SyncConflictStrategy = 'prefer_newest',
  lastSyncedAt?: number,
  tombstones?: ReadonlyArray<SyncTombstone>
): { merged: VadeBackupPayload; summary: SyncMergeSummary } {
  const summary: SyncMergeSummary = {
    addedCount: 0,
    deletedCount: 0,
    updatedCount: 0,
    unchangedCount: 0,
    conflictCount: 0,
    conflicts: [],
  };
  const activeTombstones = tombstones ?? loadSyncTombstones();

  // Start from mergeVadeBackup to inherit speech rules, cardImages, noteMedia, and unsaved count reconciliation
  const baseMerged = mergeVadeBackup(local, remote, 'merge');

  const books = mergeEntityCollection({
    entityType: 'book',
    localItems: local.books,
    remoteItems: remote.books,
    getTimestamp: (b) => b.lastOpenedAt ?? b.addedAt ?? 0,
    getLabel: (b) => b.title || b.fileName || b.id,
    strategy,
    lastSyncedAt,
    tombstones: activeTombstones,
    preserveLocalFields: (localBook, winner) =>
      localBook.nativeSafUri
        ? {
            ...winner,
            nativeSafUri: localBook.nativeSafUri,
            nativeSafWritable: localBook.nativeSafWritable,
          }
        : winner,
    summary,
  });

  const annotations = mergeEntityCollection({
    entityType: 'annotation',
    localItems: local.annotations,
    remoteItems: remote.annotations,
    getTimestamp: (a) => a.updatedAt ?? a.createdAt ?? 0,
    getLabel: (a) => (a.noteText || a.selectedText || `Page ${a.pageNumber}`).slice(0, 60),
    strategy,
    lastSyncedAt,
    tombstones: activeTombstones,
    summary,
  });

  const cards = mergeEntityCollection({
    entityType: 'card',
    localItems: local.cards,
    remoteItems: remote.cards,
    getTimestamp: (c) => c.lastReviewedAt ?? c.createdAt ?? 0,
    getLabel: (c) => (c.front || c.id).slice(0, 60),
    strategy,
    lastSyncedAt,
    tombstones: activeTombstones,
    summary,
  });

  const logs = mergeEntityCollection({
    entityType: 'log',
    localItems: local.logs,
    remoteItems: remote.logs,
    getTimestamp: (l) => l.completedAt ?? 0,
    getLabel: (l) => `${l.topicTitle || l.bookTitle} (${l.pageRange})`,
    strategy,
    lastSyncedAt,
    tombstones: activeTombstones,
    summary,
  });

  const studyNotebooks = mergeEntityCollection({
    entityType: 'notebook',
    localItems: local.studyNotebooks ?? [],
    remoteItems: remote.studyNotebooks ?? [],
    getTimestamp: (nb) => nb.updatedAt ?? nb.createdAt ?? 0,
    getLabel: (nb) => nb.name || nb.id,
    strategy,
    lastSyncedAt,
    tombstones: activeTombstones,
    summary,
  });

  const studyNoteFolders = mergeEntityCollection({
    entityType: 'folder',
    localItems: local.studyNoteFolders ?? [],
    remoteItems: remote.studyNoteFolders ?? [],
    getTimestamp: (f) => f.updatedAt ?? f.createdAt ?? 0,
    getLabel: (f) => f.name || f.id,
    strategy,
    lastSyncedAt,
    tombstones: activeTombstones,
    summary,
  });

  const studyNotes = mergeEntityCollection({
    entityType: 'note',
    localItems: local.studyNotes ?? [],
    remoteItems: remote.studyNotes ?? [],
    getTimestamp: (n) => n.updatedAt ?? n.createdAt ?? 0,
    getLabel: (n) => n.title || n.id,
    strategy,
    lastSyncedAt,
    tombstones: activeTombstones,
    summary,
  });

  summary.conflictCount = summary.conflicts.length;

  const merged = buildVadeBackupPayload({
    ...baseMerged,
    books,
    annotations,
    cards,
    logs,
    // Always overwrite these arrays explicitly (even when empty) so tombstoned remote items
    // retained inside baseMerged cannot resurrect after mergeVadePayloadsWithConflicts.
    studyNotebooks,
    studyNoteFolders,
    studyNotes,
  });

  return { merged, summary };
}
