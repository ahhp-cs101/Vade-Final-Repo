import { useCallback, useEffect, useMemo, useState, type RefObject } from 'react';
import { findNoteTextMatches } from '../lib/studyNoteWorkflow';
import type { StudyNote } from '../types/vade';

function findTextRangeInContainer(
  container: HTMLElement,
  query: string,
  occurrenceIndex: number
): { range: Range; element: HTMLElement | null } | null {
  const needle = query.trim().toLowerCase();
  if (!needle) return null;
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  let remaining = Math.max(0, occurrenceIndex);
  let node: Node | null = walker.nextNode();
  while (node) {
    const raw = node.textContent ?? '';
    const lower = raw.toLowerCase();
    let from = 0;
    while (from <= lower.length - needle.length) {
      const idx = lower.indexOf(needle, from);
      if (idx === -1) break;
      if (remaining === 0) {
        const range = document.createRange();
        range.setStart(node, idx);
        range.setEnd(node, idx + needle.length);
        return { range, element: node.parentElement };
      }
      remaining -= 1;
      from = idx + Math.max(1, needle.length);
    }
    node = walker.nextNode();
  }
  return null;
}

export function useStudyNoteFind(
  activeNote: StudyNote | null | undefined,
  effectiveNoteMode: 'read' | 'edit' | 'split',
  textareaRef: RefObject<HTMLTextAreaElement | null>,
  readPreviewRef: RefObject<HTMLDivElement | null>
) {
  const [findBarOpen, setFindBarOpen] = useState(false);
  const [findQuery, setFindQuery] = useState('');
  const [findMatchIdx, setFindMatchIdx] = useState(0);
  const findMatches = useMemo(
    () => (activeNote && findBarOpen ? findNoteTextMatches(activeNote.content, findQuery) : []),
    [activeNote, findBarOpen, findQuery]
  );

  useEffect(() => {
    setFindMatchIdx(0);
  }, [findQuery, activeNote?.id]);

  const handleJumpFindMatch = useCallback(
    (targetIdx: number) => {
      if (!activeNote || findMatches.length === 0) return;
      const wrapped =
        ((targetIdx % findMatches.length) + findMatches.length) % findMatches.length;
      setFindMatchIdx(wrapped);
      const match = findMatches[wrapped];
      if (!match) return;

      if (effectiveNoteMode === 'edit' || effectiveNoteMode === 'split') {
        const el = textareaRef.current;
        if (el) {
          el.focus();
          el.setSelectionRange(match.start, match.end);
          const linesBefore = activeNote.content.slice(0, match.start).split('\n').length;
          const totalLines = Math.max(1, activeNote.content.split('\n').length);
          const ratio = Math.max(0, Math.min(1, (linesBefore - 2) / totalLines));
          el.scrollTop = Math.max(0, ratio * el.scrollHeight - 48);
        }
      }

      if (effectiveNoteMode === 'read' || effectiveNoteMode === 'split') {
        const container = readPreviewRef.current;
        if (container) {
          const markEl = container.querySelector<HTMLElement>(
            `[data-testid="note-search-match"][data-match-index="${wrapped}"]`
          );
          if (markEl) {
            markEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          } else {
            const hit = findTextRangeInContainer(container, findQuery, wrapped);
            if (hit) {
              hit.element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              const sel = window.getSelection();
              if (sel) {
                sel.removeAllRanges();
                sel.addRange(hit.range);
              }
            }
          }
        }
      }
    },
    [activeNote, findMatches, effectiveNoteMode, findQuery, textareaRef, readPreviewRef]
  );

  return { findBarOpen, setFindBarOpen, findQuery, setFindQuery, findMatchIdx, findMatches, handleJumpFindMatch };
}
