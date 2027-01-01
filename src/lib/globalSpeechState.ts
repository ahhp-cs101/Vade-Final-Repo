export type SpeechPlaybackStatus = 'idle' | 'loading' | 'playing' | 'paused';

export interface GlobalSpeechStateSnapshot {
  active: boolean;
  status: SpeechPlaybackStatus;
  title: string;
  subtitle: string;
  pageNumber: number | null;
  canSkipNext: boolean;
  togglePause: () => void;
  skipNext: () => void;
  stop: () => void;
}

const noopTransport = () => {};

export const IDLE_GLOBAL_SPEECH_SNAPSHOT: GlobalSpeechStateSnapshot = {
  active: false,
  status: 'idle',
  title: '',
  subtitle: '',
  pageNumber: null,
  canSkipNext: false,
  togglePause: noopTransport,
  skipNext: noopTransport,
  stop: noopTransport,
};

let globalSpeechSnapshot: GlobalSpeechStateSnapshot = IDLE_GLOBAL_SPEECH_SNAPSHOT;
const globalSpeechListeners = new Set<(snap: GlobalSpeechStateSnapshot) => void>();

export function publishGlobalSpeechState(next: GlobalSpeechStateSnapshot): void {
  globalSpeechSnapshot = next;
  for (const listener of globalSpeechListeners) {
    try {
      listener(next);
    } catch {
      // Ignore listener errors
    }
  }
}

export function getGlobalSpeechStateSnapshot(): GlobalSpeechStateSnapshot {
  return globalSpeechSnapshot;
}

export function subscribeGlobalSpeechState(
  listener: (snap: GlobalSpeechStateSnapshot) => void
): () => void {
  globalSpeechListeners.add(listener);
  listener(globalSpeechSnapshot);
  return () => {
    globalSpeechListeners.delete(listener);
  };
}
