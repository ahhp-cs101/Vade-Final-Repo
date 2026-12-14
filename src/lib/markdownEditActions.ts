import { MARKDOWN_TABLE_TEMPLATE, OBSIDIAN_CALLOUT_TEMPLATE } from './markdownEngine';

export type MarkdownEditKind =
  | 'bold'
  | 'italic'
  | 'strike'
  | 'code'
  | 'math'
  | 'highlight'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'heading'
  | 'checklist'
  | 'list'
  | 'numbered_list'
  | 'blockquote'
  | 'callout'
  | 'hr'
  | 'indent'
  | 'outdent'
  | 'table';

export interface MarkdownEditResult {
  nextValue: string;
  nextCursorStart: number;
  nextCursorEnd: number;
}

export interface EditHistorySnapshot {
  text: string;
  selStart: number;
  selEnd: number;
  timestampMs: number;
  source: 'typing' | 'toolbar' | 'init';
}

export interface EditHistoryStack {
  noteId: string | null;
  entries: EditHistorySnapshot[];
  index: number;
}

const MAX_EDIT_HISTORY_ENTRIES = 80;
const TYPING_COALESCE_WINDOW_MS = 650;

export function createEditHistory(
  noteId: string | null,
  initialText: string,
  selStart = initialText.length,
  selEnd = initialText.length
): EditHistoryStack {
  return {
    noteId,
    entries: [
      {
        text: initialText,
        selStart,
        selEnd,
        timestampMs: Date.now(),
        source: 'init',
      },
    ],
    index: 0,
  };
}

export function pushEditHistory(
  stack: EditHistoryStack,
  snapshot: Omit<EditHistorySnapshot, 'timestampMs'> & { timestampMs?: number }
): EditHistoryStack {
  const ts = snapshot.timestampMs ?? Date.now();
  const current = stack.entries[stack.index];
  if (current && current.text === snapshot.text) {
    // Update cursor bounds in place without duplicating identical text state
    const updated = stack.entries.slice();
    updated[stack.index] = { ...current, selStart: snapshot.selStart, selEnd: snapshot.selEnd };
    return { ...stack, entries: updated };
  }

  const nextEntry: EditHistorySnapshot = {
    text: snapshot.text,
    selStart: snapshot.selStart,
    selEnd: snapshot.selEnd,
    timestampMs: ts,
    source: snapshot.source,
  };

  // Coalesce rapid single-burst typing when cursor isn't branching from an undo step
  if (
    current &&
    stack.index === stack.entries.length - 1 &&
    current.source === 'typing' &&
    snapshot.source === 'typing' &&
    ts - current.timestampMs <= TYPING_COALESCE_WINDOW_MS &&
    Math.abs(snapshot.text.length - current.text.length) <= 4 &&
    !snapshot.text.slice(Math.max(0, snapshot.selStart - 1), snapshot.selStart).includes('\n')
  ) {
    const updated = stack.entries.slice();
    updated[stack.index] = nextEntry;
    return { ...stack, entries: updated };
  }

  const truncated = stack.entries.slice(0, stack.index + 1);
  truncated.push(nextEntry);
  if (truncated.length > MAX_EDIT_HISTORY_ENTRIES) {
    const excess = truncated.length - MAX_EDIT_HISTORY_ENTRIES;
    const trimmed = truncated.slice(excess);
    return {
      ...stack,
      entries: trimmed,
      index: trimmed.length - 1,
    };
  }

  return {
    ...stack,
    entries: truncated,
    index: truncated.length - 1,
  };
}

export function canUndoEditHistory(stack: EditHistoryStack): boolean {
  return stack.index > 0;
}

export function canRedoEditHistory(stack: EditHistoryStack): boolean {
  return stack.index >= 0 && stack.index < stack.entries.length - 1;
}

export function undoEditHistory(stack: EditHistoryStack): {
  nextStack: EditHistoryStack;
  snapshot: EditHistorySnapshot | null;
} {
  if (!canUndoEditHistory(stack)) {
    return { nextStack: stack, snapshot: null };
  }
  const nextIndex = stack.index - 1;
  return {
    nextStack: { ...stack, index: nextIndex },
    snapshot: stack.entries[nextIndex] ?? null,
  };
}

export function redoEditHistory(stack: EditHistoryStack): {
  nextStack: EditHistoryStack;
  snapshot: EditHistorySnapshot | null;
} {
  if (!canRedoEditHistory(stack)) {
    return { nextStack: stack, snapshot: null };
  }
  const nextIndex = stack.index + 1;
  return {
    nextStack: { ...stack, index: nextIndex },
    snapshot: stack.entries[nextIndex] ?? null,
  };
}

function toggleInlineDelimiter(
  value: string,
  selStart: number,
  selEnd: number,
  delimiter: string,
  placeholder: string
): MarkdownEditResult {
  const dLen = delimiter.length;
  const before = value.slice(0, selStart);
  const selected = value.slice(selStart, selEnd);
  const after = value.slice(selEnd);

  // Case 1: Selected text itself includes leading + trailing delimiter
  if (
    selected.length >= dLen * 2 &&
    selected.startsWith(delimiter) &&
    selected.endsWith(delimiter) &&
    !(delimiter === '*' && selected.startsWith('**') && selected.endsWith('**'))
  ) {
    const unwrapped = selected.slice(dLen, selected.length - dLen);
    return {
      nextValue: before + unwrapped + after,
      nextCursorStart: selStart,
      nextCursorEnd: selStart + unwrapped.length,
    };
  }

  // Case 2: Delimiters sit immediately outside the current selection
  const wrappedOutside =
    before.endsWith(delimiter) &&
    after.startsWith(delimiter) &&
    !(delimiter === '*' && before.endsWith('**') && after.startsWith('**'));
  if (wrappedOutside) {
    return {
      nextValue: before.slice(0, before.length - dLen) + selected + after.slice(dLen),
      nextCursorStart: selStart - dLen,
      nextCursorEnd: selEnd - dLen,
    };
  }

  const inner = selected || placeholder;
  const insertion = `${delimiter}${inner}${delimiter}`;
  return {
    nextValue: before + insertion + after,
    nextCursorStart: selStart + dLen,
    nextCursorEnd: selStart + dLen + inner.length,
  };
}

function getLineRangeBounds(value: string, selStart: number, selEnd: number): {
  blockStart: number;
  blockEnd: number;
  lines: string[];
} {
  const blockStart = value.lastIndexOf('\n', Math.max(0, selStart - 1)) + 1;
  const adjustedEnd = selEnd > selStart && value[selEnd - 1] === '\n' ? selEnd - 1 : selEnd;
  const nextNewline = value.indexOf('\n', adjustedEnd);
  const blockEnd = nextNewline === -1 ? value.length : nextNewline;
  const blockText = value.slice(blockStart, blockEnd);
  return {
    blockStart,
    blockEnd,
    lines: blockText.split('\n'),
  };
}

function applyHeadingTransform(
  value: string,
  selStart: number,
  selEnd: number,
  targetLevel: 1 | 2 | 3 | 'cycle'
): MarkdownEditResult {
  const { blockStart, blockEnd, lines } = getLineRangeBounds(value, selStart, selEnd);
  const line = lines[0] ?? '';
  const match = line.match(/^(\s*)(#{1,6})\s+(.*)$/);
  const leading = match ? match[1] : (line.match(/^(\s*)/)?.[1] ?? '');
  const currentLevel = match ? match[2].length : 0;
  const rest = match ? match[3] : line.slice(leading.length);

  let nextLevel: 0 | 1 | 2 | 3;
  if (targetLevel === 'cycle') {
    if (currentLevel === 0) nextLevel = 1;
    else if (currentLevel === 1) nextLevel = 2;
    else if (currentLevel === 2) nextLevel = 3;
    else nextLevel = 0;
  } else {
    nextLevel = currentLevel === targetLevel ? 0 : targetLevel;
  }

  const prefix = nextLevel > 0 ? `${'#'.repeat(nextLevel)} ` : '';
  const updatedFirstLine = `${leading}${prefix}${rest}`;
  const updatedBlock = [updatedFirstLine, ...lines.slice(1)].join('\n');
  const nextValue = value.slice(0, blockStart) + updatedBlock + value.slice(blockEnd);

  const oldPrefixLen = match ? leading.length + match[2].length + 1 : leading.length;
  const newPrefixLen = leading.length + prefix.length;
  const delta = newPrefixLen - oldPrefixLen;
  const cursorBase = Math.max(blockStart + newPrefixLen, selStart + delta);
  const cursorEnd =
    selEnd === selStart
      ? cursorBase
      : Math.max(cursorBase, Math.min(blockStart + updatedFirstLine.length, selEnd + delta));

  return {
    nextValue,
    nextCursorStart: cursorBase,
    nextCursorEnd: cursorEnd,
  };
}

function transformSelectedLines(
  value: string,
  selStart: number,
  selEnd: number,
  mapper: (lines: string[]) => { nextLines: string[]; firstLineDelta: number; totalDelta: number }
): MarkdownEditResult {
  const { blockStart, blockEnd, lines } = getLineRangeBounds(value, selStart, selEnd);
  const { nextLines, firstLineDelta, totalDelta } = mapper(lines);
  const nextBlock = nextLines.join('\n');
  const nextValue = value.slice(0, blockStart) + nextBlock + value.slice(blockEnd);

  const nextCursorStart = Math.max(blockStart, selStart + firstLineDelta);
  const nextCursorEnd =
    selStart === selEnd
      ? Math.max(nextCursorStart, selEnd + totalDelta)
      : Math.max(nextCursorStart, Math.min(blockStart + nextBlock.length, selEnd + totalDelta));

  return {
    nextValue,
    nextCursorStart,
    nextCursorEnd,
  };
}

export function applyMarkdownEditAction(
  value: string,
  kind: MarkdownEditKind,
  selStart: number,
  selEnd: number
): MarkdownEditResult {
  const start = Math.max(0, Math.min(value.length, selStart));
  const end = Math.max(start, Math.min(value.length, selEnd));
  const selected = value.slice(start, end);

  switch (kind) {
    case 'bold':
      return toggleInlineDelimiter(value, start, end, '**', 'key term');

    case 'italic':
      return toggleInlineDelimiter(value, start, end, '*', 'emphasis');

    case 'strike':
      return toggleInlineDelimiter(value, start, end, '~~', 'strikethrough');

    case 'highlight':
      return toggleInlineDelimiter(value, start, end, '==', 'key point');

    case 'code': {
      if (selected.includes('\n')) {
        const before = value.slice(0, start);
        const after = value.slice(end);
        const needTop = before.length > 0 && !before.endsWith('\n') ? '\n' : '';
        const needBot = after.length > 0 && !after.startsWith('\n') ? '\n' : '';
        const fenced = `${needTop}\`\`\`\n${selected}\n\`\`\`${needBot}`;
        const codeStart = before.length + needTop.length + 4;
        return {
          nextValue: before + fenced + after,
          nextCursorStart: codeStart,
          nextCursorEnd: codeStart + selected.length,
        };
      }
      return toggleInlineDelimiter(value, start, end, '`', 'code');
    }

    case 'math': {
      if (selected.includes('\n')) {
        const before = value.slice(0, start);
        const after = value.slice(end);
        const needTop = before.length > 0 && !before.endsWith('\n') ? '\n' : '';
        const needBot = after.length > 0 && !after.startsWith('\n') ? '\n' : '';
        const fenced = `${needTop}$$\n${selected}\n$$${needBot}`;
        const mathStart = before.length + needTop.length + 3;
        return {
          nextValue: before + fenced + after,
          nextCursorStart: mathStart,
          nextCursorEnd: mathStart + selected.length,
        };
      }
      return toggleInlineDelimiter(value, start, end, '$', 'x^2');
    }

    case 'h1':
      return applyHeadingTransform(value, start, end, 1);
    case 'h2':
      return applyHeadingTransform(value, start, end, 2);
    case 'h3':
      return applyHeadingTransform(value, start, end, 3);
    case 'heading':
      return applyHeadingTransform(value, start, end, 'cycle');

    case 'checklist':
      return transformSelectedLines(value, start, end, (lines) => {
        const nonEmpty = lines.filter((l) => l.trim().length > 0);
        const allAreChecklist =
          nonEmpty.length > 0 &&
          nonEmpty.every((l) => /^\s*[-*+]\s+\[(?: |x|X|\/|-|>|<|!|\?|\*)\]\s*/.test(l));
        let firstDelta = 0;
        let totalDelta = 0;
        const nextLines = lines.map((line, i) => {
          let nextLine = line;
          if (allAreChecklist) {
            nextLine = line.replace(/^(\s*)[-*+]\s+\[(?: |x|X|\/|-|>|<|!|\?|\*)\]\s*/, '$1');
          } else if (/^\s*[-*+]\s+\[(?: |x|X|\/|-|>|<|!|\?|\*)\]\s*/.test(line)) {
            nextLine = line;
          } else if (/^\s*[-*+]\s+/.test(line)) {
            nextLine = line.replace(/^(\s*)[-*+]\s+/, '$1- [ ] ');
          } else {
            const lead = line.match(/^(\s*)/)?.[1] ?? '';
            nextLine = `${lead}- [ ] ${line.slice(lead.length)}`;
          }
          const delta = nextLine.length - line.length;
          if (i === 0) firstDelta = delta;
          totalDelta += delta;
          return nextLine;
        });
        return { nextLines, firstLineDelta: firstDelta, totalDelta };
      });

    case 'blockquote':
      return transformSelectedLines(value, start, end, (lines) => {
        const nonEmpty = lines.filter((l) => l.trim().length > 0);
        const allQuoted = nonEmpty.length > 0 && nonEmpty.every((l) => /^\s*>/.test(l));
        let firstDelta = 0;
        let totalDelta = 0;
        const nextLines = lines.map((line, i) => {
          const nextLine = allQuoted
            ? line.replace(/^(\s*)>\s?/, '$1')
            : line.trim().length === 0 && lines.length > 1
              ? line
              : `> ${line}`;
          const delta = nextLine.length - line.length;
          if (i === 0) firstDelta = delta;
          totalDelta += delta;
          return nextLine;
        });
        return { nextLines, firstLineDelta: firstDelta, totalDelta };
      });

    case 'callout': {
      if (selected.trim().length > 0) {
        const quotedBody = selected
          .split('\n')
          .map((line) => `> ${line}`)
          .join('\n');
        const before = value.slice(0, start);
        const after = value.slice(end);
        const leading =
          before.length === 0 ? '' : before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n';
        const trailing = after.length === 0 || after.startsWith('\n') ? '' : '\n';
        const insertion = `${leading}> [!note] Clinical Pearl\n${quotedBody}${trailing}`;
        const titleStart = before.length + leading.length + 10;
        return {
          nextValue: before + insertion + after,
          nextCursorStart: titleStart,
          nextCursorEnd: titleStart + 'Clinical Pearl'.length,
        };
      }
      const before = value.slice(0, start);
      const after = value.slice(end);
      const leading =
        before.length === 0 ? '' : before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n';
      const trailing = after.length === 0 || after.startsWith('\n') ? '' : '\n';
      const insertion = `${leading}${OBSIDIAN_CALLOUT_TEMPLATE}${trailing}`;
      const titleStart = before.length + leading.length + 10;
      return {
        nextValue: before + insertion + after,
        nextCursorStart: titleStart,
        nextCursorEnd: titleStart + 'Clinical Pearl'.length,
      };
    }

    case 'hr': {
      const before = value.slice(0, start);
      const after = value.slice(end);
      const leading =
        before.length === 0 ? '' : before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n';
      const trailing = after.length === 0 ? '\n' : after.startsWith('\n\n') ? '' : after.startsWith('\n') ? '\n' : '\n\n';
      const insertion = `${leading}---${trailing}`;
      const cursorPos = before.length + insertion.length;
      return {
        nextValue: before + insertion + after,
        nextCursorStart: cursorPos,
        nextCursorEnd: cursorPos,
      };
    }

    case 'indent':
      return transformSelectedLines(value, start, end, (lines) => {
        let firstDelta = 0;
        let totalDelta = 0;
        const nextLines = lines.map((line, i) => {
          const nextLine = `  ${line}`;
          if (i === 0) firstDelta = 2;
          totalDelta += 2;
          return nextLine;
        });
        return { nextLines, firstLineDelta: firstDelta, totalDelta };
      });

    case 'outdent':
      return transformSelectedLines(value, start, end, (lines) => {
        let firstDelta = 0;
        let totalDelta = 0;
        const nextLines = lines.map((line, i) => {
          let nextLine = line;
          if (line.startsWith('  ')) nextLine = line.slice(2);
          else if (line.startsWith('\t')) nextLine = line.slice(1);
          else if (line.startsWith(' ')) nextLine = line.slice(1);
          const delta = nextLine.length - line.length;
          if (i === 0) firstDelta = delta;
          totalDelta += delta;
          return nextLine;
        });
        return { nextLines, firstLineDelta: firstDelta, totalDelta };
      });

    case 'list': {
      // Preserve clean bullet insertion if nothing selected on non-empty line, or toggle bullets on multi-line selection
      if (selected.includes('\n')) {
        return transformSelectedLines(value, start, end, (lines) => {
          const nonEmpty = lines.filter((l) => l.trim().length > 0);
          const allBullets = nonEmpty.length > 0 && nonEmpty.every((l) => /^\s*[-*+]\s+/.test(l));
          let firstDelta = 0;
          let totalDelta = 0;
          const nextLines = lines.map((line, i) => {
            const nextLine = allBullets
              ? line.replace(/^(\s*)[-*+]\s+/, '$1')
              : line.trim().length === 0
                ? line
                : /^\s*[-*+]\s+/.test(line)
                  ? line
                  : `- ${line}`;
            const delta = nextLine.length - line.length;
            if (i === 0) firstDelta = delta;
            totalDelta += delta;
            return nextLine;
          });
          return { nextLines, firstLineDelta: firstDelta, totalDelta };
        });
      }
      const before = value.slice(0, start);
      const needLeadingNewline = before.length > 0 && !before.endsWith('\n');
      const prefix = needLeadingNewline ? '\n- ' : '- ';
      const inner = selected || 'Clinical point';
      const insertion = `${prefix}${inner}`;
      const nextValue = before + insertion + value.slice(end);
      return {
        nextValue,
        nextCursorStart: before.length + prefix.length,
        nextCursorEnd: before.length + prefix.length + inner.length,
      };
    }

    case 'numbered_list': {
      if (selected.includes('\n')) {
        return transformSelectedLines(value, start, end, (lines) => {
          const nonEmpty = lines.filter((l) => l.trim().length > 0);
          const allOrdered = nonEmpty.length > 0 && nonEmpty.every((l) => /^\s*\d+\.\s+/.test(l));
          let firstDelta = 0;
          let totalDelta = 0;
          let seq = 1;
          const nextLines = lines.map((line, i) => {
            const nextLine = allOrdered
              ? line.replace(/^(\s*)\d+\.\s+/, '$1')
              : line.trim().length === 0
                ? line
                : /^\s*\d+\.\s+/.test(line)
                  ? line
                  : `${seq++}. ${line}`;
            const delta = nextLine.length - line.length;
            if (i === 0) firstDelta = delta;
            totalDelta += delta;
            return nextLine;
          });
          return { nextLines, firstLineDelta: firstDelta, totalDelta };
        });
      }
      const { blockStart, blockEnd, lines } = getLineRangeBounds(value, start, end);
      const line = lines[0] ?? '';
      if (/^\s*\d+\.\s+/.test(line)) {
        const nextLine = line.replace(/^(\s*)\d+\.\s+/, '$1');
        const delta = nextLine.length - line.length;
        return {
          nextValue: value.slice(0, blockStart) + nextLine + value.slice(blockEnd),
          nextCursorStart: Math.max(blockStart, start + delta),
          nextCursorEnd: Math.max(blockStart, end + delta),
        };
      }
      if (line.trim().length > 0 && start === end) {
        const nextLine = `1. ${line}`;
        return {
          nextValue: value.slice(0, blockStart) + nextLine + value.slice(blockEnd),
          nextCursorStart: start + 3,
          nextCursorEnd: end + 3,
        };
      }
      const before = value.slice(0, start);
      const needLeadingNewline = before.length > 0 && !before.endsWith('\n');
      const prefix = needLeadingNewline ? '\n1. ' : '1. ';
      const inner = selected || 'Step one';
      const insertion = `${prefix}${inner}`;
      const nextValue = before + insertion + value.slice(end);
      return {
        nextValue,
        nextCursorStart: before.length + prefix.length,
        nextCursorEnd: before.length + prefix.length + inner.length,
      };
    }

    case 'table': {
      const before = value.slice(0, start);
      const after = value.slice(end);
      const leading =
        before.length === 0 ? '' : before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n';
      const trailing = after.length === 0 || after.startsWith('\n') ? '' : '\n';
      const insertion = `${leading}${MARKDOWN_TABLE_TEMPLATE}${trailing}`;
      const nextValue = before + insertion + after;
      const cursorPos = before.length + leading.length + 2;
      return {
        nextValue,
        nextCursorStart: cursorPos,
        nextCursorEnd: cursorPos + 'Feature'.length,
      };
    }
  }
}

export interface ActiveMarkdownFormatState {
  h1: boolean;
  h2: boolean;
  h3: boolean;
  bold: boolean;
  italic: boolean;
  strike: boolean;
  highlight: boolean;
  code: boolean;
  math: boolean;
  blockquote: boolean;
  callout: boolean;
  checklist: boolean;
  list: boolean;
  numbered_list: boolean;
  table: boolean;
}

export function detectActiveMarkdownFormats(
  value: string,
  selStart: number,
  selEnd: number
): ActiveMarkdownFormatState {
  const start = Math.max(0, Math.min(value.length, selStart));
  const end = Math.max(start, Math.min(value.length, selEnd));
  const lineStart = value.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
  const lineEndRaw = value.indexOf('\n', start);
  const lineEnd = lineEndRaw === -1 ? value.length : lineEndRaw;
  const line = value.slice(lineStart, lineEnd);

  const before = value.slice(0, start);
  const selected = value.slice(start, end);
  const after = value.slice(end);

  const isWrappedWith = (delim: string) => {
    if (selected.startsWith(delim) && selected.endsWith(delim) && selected.length >= delim.length * 2) {
      return true;
    }
    if (before.endsWith(delim) && after.startsWith(delim)) return true;
    const beforeInLine = line.slice(0, Math.max(0, start - lineStart));
    const afterInLine = line.slice(Math.max(0, end - lineStart));
    const countToken = (s: string) => {
      let c = 0;
      let idx = 0;
      while ((idx = s.indexOf(delim, idx)) !== -1) {
        c++;
        idx += delim.length;
      }
      return c;
    };
    return countToken(beforeInLine) % 2 === 1 && countToken(afterInLine) % 2 === 1;
  };

  const trimmed = line.trimStart();
  const isChecklist = /^[-*+]\s+\[(?: |x|X|\/|-|>|<|!|\?|\*)\]\s*/.test(trimmed);
  const isBullet = !isChecklist && /^[-*+]\s+/.test(trimmed);
  const isNumbered = /^\d+\.\s+/.test(trimmed);
  const isCallout = /^>\s*\[![a-zA-Z0-9_-]+\]/.test(trimmed);
  const isBlockquote = !isCallout && /^>\s?/.test(trimmed);
  const isTable = trimmed.includes('|') && trimmed.startsWith('|');

  return {
    h1: /^#\s+/.test(trimmed),
    h2: /^##\s+/.test(trimmed),
    h3: /^###\s+/.test(trimmed),
    bold: isWrappedWith('**'),
    italic:
      !isWrappedWith('**') &&
      ((selected.startsWith('*') && selected.endsWith('*') && selected.length >= 2) ||
        (before.endsWith('*') && !before.endsWith('**') && after.startsWith('*') && !after.startsWith('**'))),
    strike: isWrappedWith('~~'),
    highlight: isWrappedWith('=='),
    code: isWrappedWith('`'),
    math: isWrappedWith('$'),
    blockquote: isBlockquote,
    callout: isCallout,
    checklist: isChecklist,
    list: isBullet,
    numbered_list: isNumbered,
    table: isTable,
  };
}
