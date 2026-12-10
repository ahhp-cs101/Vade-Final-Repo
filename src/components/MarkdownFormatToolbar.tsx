import React from 'react';
import { Bold, BookOpen, Eye, Highlighter, Link2, List, Pencil, Table2 } from 'lucide-react';
import { MARKDOWN_TABLE_TEMPLATE } from '../lib/markdownEngine';

export type MarkdownInsertKind = 'bold' | 'list' | 'table';

interface MarkdownFormatToolbarProps {
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  value: string;
  onChange: (next: string) => void;
  preview: boolean;
  onTogglePreview: () => void;
  onInsertWikilink?: () => void;
  onInsertBookCitation?: () => void;
  onInsertHighlight?: () => void;
  compact?: boolean;
  testIdPrefix?: string;
}

export function applyMarkdownSnippetToValue(
  value: string,
  kind: MarkdownInsertKind,
  selStart: number,
  selEnd: number
): { nextValue: string; nextCursorStart: number; nextCursorEnd: number } {
  const start = Math.max(0, Math.min(value.length, selStart));
  const end = Math.max(start, Math.min(value.length, selEnd));
  const selected = value.slice(start, end);

  if (kind === 'bold') {
    const inner = selected || 'key term';
    const insertion = `**${inner}**`;
    const nextValue = value.slice(0, start) + insertion + value.slice(end);
    return {
      nextValue,
      nextCursorStart: start + 2,
      nextCursorEnd: start + 2 + inner.length,
    };
  }

  if (kind === 'list') {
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

  // Table snippet
  const before = value.slice(0, start);
  const after = value.slice(end);
  const leading =
    before.length === 0 ? '' : before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n';
  const trailing = after.length === 0 || after.startsWith('\n') ? '' : '\n';
  const insertion = `${leading}${MARKDOWN_TABLE_TEMPLATE}${trailing}`;
  const nextValue = before + insertion + after;
  // Place cursor right after first header pipe so user can edit immediately
  const cursorPos = before.length + leading.length + 2;
  return {
    nextValue,
    nextCursorStart: cursorPos,
    nextCursorEnd: cursorPos + 'Feature'.length,
  };
}

export const MarkdownFormatToolbar: React.FC<MarkdownFormatToolbarProps> = ({
  textareaRef,
  value,
  onChange,
  preview,
  onTogglePreview,
  onInsertWikilink,
  onInsertBookCitation,
  onInsertHighlight,
  compact = false,
  testIdPrefix = 'md-toolbar',
}) => {
  const handleInsert = (kind: MarkdownInsertKind) => {
    const el = textareaRef.current;
    const selStart = el ? (el.selectionStart ?? value.length) : value.length;
    const selEnd = el ? (el.selectionEnd ?? value.length) : value.length;
    const res = applyMarkdownSnippetToValue(value, kind, selStart, selEnd);
    onChange(res.nextValue);
    if (preview) {
      onTogglePreview();
    }
    window.setTimeout(() => {
      const target = textareaRef.current;
      if (!target) return;
      target.focus();
      target.setSelectionRange(res.nextCursorStart, res.nextCursorEnd);
    }, 15);
  };

  const btnHeight = compact ? 'min-h-[36px] px-2' : 'min-h-[40px] px-2.5';
  const btnCls = `${btnHeight} inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-[#2A333E] eink:border eink:border-black eink-dark:border eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black text-[11px] font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129] whitespace-nowrap shrink-0 transition-colors`;

  return (
    <div className="flex flex-wrap items-center justify-between gap-1.5">
      <div className="flex items-center gap-1 flex-wrap">
        <button
          type="button"
          data-testid={`${testIdPrefix}-bold`}
          onClick={() => handleInsert('bold')}
          aria-label="Insert bold formatting"
          className={btnCls}
        >
          <Bold className="w-3 h-3 shrink-0" aria-hidden="true" />
          <span>Bold</span>
        </button>
        <button
          type="button"
          data-testid={`${testIdPrefix}-list`}
          onClick={() => handleInsert('list')}
          aria-label="Insert bullet list"
          className={btnCls}
        >
          <List className="w-3 h-3 shrink-0" aria-hidden="true" />
          <span>List</span>
        </button>
        <button
          type="button"
          data-testid={`${testIdPrefix}-table`}
          onClick={() => handleInsert('table')}
          aria-label="Insert Markdown comparison table"
          className={btnCls}
        >
          <Table2 className="w-3 h-3 shrink-0" aria-hidden="true" />
          <span>Table</span>
        </button>
        {onInsertWikilink && (
          <button
            type="button"
            data-testid={`${testIdPrefix}-wikilink`}
            onClick={onInsertWikilink}
            aria-label="Insert note wikilink"
            className={btnCls}
          >
            <Link2 className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>[[Link]]</span>
          </button>
        )}
        {onInsertBookCitation && (
          <button
            type="button"
            data-testid={`${testIdPrefix}-cite-book`}
            onClick={onInsertBookCitation}
            aria-label="Cite a textbook page"
            className={btnCls}
          >
            <BookOpen className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>Cite Book</span>
          </button>
        )}
        {onInsertHighlight && (
          <button
            type="button"
            data-testid={`${testIdPrefix}-pull-highlight`}
            onClick={onInsertHighlight}
            aria-label="Insert highlight from a textbook"
            className={btnCls}
          >
            <Highlighter className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>Highlight</span>
          </button>
        )}
      </div>

      <button
        type="button"
        data-testid={`${testIdPrefix}-preview`}
        aria-pressed={preview}
        onClick={onTogglePreview}
        className={`${btnHeight} inline-flex items-center gap-1 rounded-lg border text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
          preview
            ? 'border-[#1E4D45] bg-[#1E4D45] text-white dark:border-[#4DA897] dark:bg-[#4DA897] dark:text-[#0B0E11] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black'
            : 'border-slate-200 dark:border-[#2A333E] eink:border eink:border-black eink-dark:border eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129]'
        }`}
      >
        {preview ? (
          <>
            <Pencil className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>Edit</span>
          </>
        ) : (
          <>
            <Eye className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>Preview</span>
          </>
        )}
      </button>
    </div>
  );
};
