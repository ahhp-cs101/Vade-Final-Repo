import {
  findFirstReadableWordIndex, findLastReadableChunkStartIndex, findLastSentenceStartWordIndex,
  findNextReadableWordIndex, findNextSentenceStartWordIndex,
  type PacerChunkSize, type PacerWordTokenLike,
} from './bionicReading';

type StepResult =
  | { kind: 'boundary'; message: string }
  | { kind: 'word'; page: number; index: number }
  | { kind: 'page'; page: number; index: number | null }
  | { kind: 'pending'; page: number; edge: 'first' | 'last' };

/** A missing page is still loading. An empty array is a known page without text. */
export function planPacerStep(
  pages: ReadonlyMap<number, readonly PacerWordTokenLike[]>,
  cursor: { activePage: number; wordIndex: number | null },
  totalPages: number,
  direction: 1 | -1,
  unit: PacerChunkSize | 'sentence'
): StepResult {
  const last = Math.max(1, totalPages);
  const page = Math.max(1, Math.min(last, cursor.activePage));
  const words = pages.get(page) ?? [];
  const index = unit === 'sentence'
    ? findNextSentenceStartWordIndex(words, cursor.wordIndex, direction)
    : cursor.wordIndex !== null
      ? findNextReadableWordIndex(words, cursor.wordIndex, direction, unit)
      : direction === 1
        ? findFirstReadableWordIndex(words)
        : findLastReadableChunkStartIndex(words, unit);
  if (index !== null) return { kind: 'word', page, index };

  const target = page + direction;
  if (target < 1) return { kind: 'boundary', message: 'At start of book' };
  if (target > last) return { kind: 'boundary', message: 'Reached end of book' };
  const adjacent = pages.get(target);
  if (!adjacent) return { kind: 'pending', page: target, edge: direction === 1 ? 'first' : 'last' };
  const start = direction === 1
    ? findFirstReadableWordIndex(adjacent)
    : unit === 'sentence'
      ? findLastSentenceStartWordIndex(adjacent)
      : findLastReadableChunkStartIndex(adjacent, unit);
  return { kind: 'page', page: target, index: start };
}
