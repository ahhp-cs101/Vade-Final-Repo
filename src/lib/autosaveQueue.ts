type Pending<T> = {
  value: T;
  timer?: ReturnType<typeof setTimeout>;
  writing?: Promise<void>;
  failures: number;
  retire?: () => void;
};

// A flush is a barrier: callers must see the final status of all pending writes,
// even when one transaction aborts before the rest finish.
export async function settleWrites(writes: Promise<void>[]) {
  const results = await Promise.allSettled(writes);
  const failure = results.find((result) => result.status === 'rejected');
  if (failure) throw failure.reason;
}

/** Each edit owns its own entry. A late completion can only retire that exact edit. */
export function createAutosaveQueue<T extends { id: string }>(
  write: (value: T) => Promise<void>,
  record?: (value: T) => (() => void) | undefined
) {
  const pending = new Map<string, Pending<T>>();
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((fn) => fn());
  const retryDelays = [1000, 3000, 10000];

  function arm(entry: Pending<T>, delay: number) {
    entry.timer = setTimeout(() => {
      if (pending.get(entry.value.id) === entry) void commit(entry);
    }, delay);
  }

  function commit(entry: Pending<T>): Promise<void> {
    if (entry.writing) return entry.writing;
    clearTimeout(entry.timer);
    const { id } = entry.value;
    const task = write(entry.value).then(() => {
      if (pending.get(id) !== entry) return;
      entry.retire?.();
      pending.delete(id);
      notify();
    }, (error) => {
      if (pending.get(id) !== entry) return;
      entry.writing = undefined;
      const delay = retryDelays[entry.failures++];
      if (delay !== undefined) arm(entry, delay);
      notify();
      throw error;
    });
    // Background saves report via the subscription. Explicit callers can still await failures.
    void task.catch(() => {});
    entry.writing = task;
    return task;
  }

  function enqueue(value: T): Pending<T> {
    const previous = pending.get(value.id);
    clearTimeout(previous?.timer);
    const entry = { value, failures: 0, retire: record?.(value) };
    pending.set(value.id, entry);
    notify();
    return entry;
  }

  return {
    schedule(value: T, delay: number) {
      arm(enqueue(value), delay);
    },
    save(value: T) {
      return commit(enqueue(value));
    },
    cancel(id: string) {
      clearTimeout(pending.get(id)?.timer);
      pending.get(id)?.retire?.();
      if (pending.delete(id)) notify();
    },
    async flush(id?: string) {
      if (id === undefined) {
        await settleWrites([...pending.values()].map(commit));
      } else {
        const entry = pending.get(id);
        if (entry) await commit(entry);
      }
    },
    status(id: string) {
      const entry = pending.get(id);
      return !entry ? 'idle' : entry.failures ? 'failed' : 'saving';
    },
    hasFailures() {
      return [...pending.values()].some((entry) => entry.failures > 0);
    },
    subscribe(fn: () => void) {
      listeners.add(fn);
      return () => { listeners.delete(fn); };
    },
  };
}
