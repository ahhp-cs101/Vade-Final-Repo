import type { SyncEntityType, SyncTombstone } from './syncMerge';

const SYNC_TOMBSTONES_KEY = 'vade_sync_tombstones_v1';
let pendingDeletions: SyncTombstone[] | undefined;
const entityTypes = new Set<SyncEntityType>([
  'book', 'annotation', 'card', 'log', 'notebook', 'folder', 'note',
]);

// Without acknowledgements from every replica, expiring a deletion could let an
// offline device restore it. Retain one timestamp per entity, never its content.
export function mergeTombstones(...groups: readonly SyncTombstone[][]): SyncTombstone[] {
  const latest = new Map<string, SyncTombstone>();
  for (const group of groups) {
    if (!Array.isArray(group)) throw new Error('Invalid sync deletion records.');
    for (const t of group) {
      if (!t || !entityTypes.has(t.entityType) || typeof t.id !== 'string' || !t.id ||
          !Number.isSafeInteger(t.deletedAt) || t.deletedAt < 0) {
        throw new Error('Invalid sync deletion record.');
      }
      const key = `${t.entityType}:${t.id}`;
      if ((latest.get(key)?.deletedAt ?? -1) < t.deletedAt) {
        latest.set(key, { entityType: t.entityType, id: t.id, deletedAt: t.deletedAt });
      }
    }
  }
  return [...latest.entries()].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([, t]) => t);
}

export function loadSyncTombstones(): SyncTombstone[] {
  if (pendingDeletions) return pendingDeletions;
  if (typeof localStorage === 'undefined') return [];
  const raw = localStorage.getItem(SYNC_TOMBSTONES_KEY);
  return raw ? mergeTombstones(JSON.parse(raw)) : [];
}

export function recordSyncTombstone(
  entityType: SyncEntityType,
  id: string,
  deletedAt = Date.now()
): SyncTombstone[] {
  return recordSyncTombstones([{ entityType, id, deletedAt }]);
}

export function recordSyncTombstones(records: SyncTombstone[]): SyncTombstone[] {
  let existing: SyncTombstone[];
  try {
    existing = loadSyncTombstones();
  } catch {
    // Storage can be disabled; don't interrupt the actual IndexedDB delete.
    pendingDeletions = mergeTombstones(records);
    return pendingDeletions;
  }
  return saveTombstones(mergeTombstones(existing, records));
}

function saveTombstones(next: SyncTombstone[]): SyncTombstone[] {
  try {
    localStorage.setItem(SYNC_TOMBSTONES_KEY, JSON.stringify(next));
    pendingDeletions = undefined;
  } catch {
    // Retain unsent deletes in memory if persistent storage is full.
    pendingDeletions = next;
  }
  return next;
}

export function clearSyncTombstone(entityType: SyncEntityType, id: string): SyncTombstone[] {
  const next = loadSyncTombstones().filter(
    (t) => !(t.entityType === entityType && t.id === id)
  );
  return saveTombstones(next);
}
