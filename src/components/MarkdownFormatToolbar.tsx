import React from 'react';
import { Bold, BookOpen, Eye, Highlighter, Link2, List, Pencil, Sigma, Table2 } from 'lucide-react';
import {
  applyMarkdownEditAction,
  type MarkdownEditKind,
} from '../lib/markdownEditActions';

export type MarkdownInsertKind = 'bold' | 'list' | 'table' | 'math';
export type { MarkdownEditKind };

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
  return applyMarkdownEditAction(value, kind, selStart, selEnd);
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

  const btnHeight = compact ? 'min-h-[32px] px-2.5 py-1' : 'min-h-[34px] px-3 py-1.5';
  const touchHalo = "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0";
  const btnCls = `${btnHeight} ${touchHalo} inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-[#2A333E] eink:border eink:border-black eink-dark:border eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black text-[11px] font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129] whitespace-nowrap shrink-0 transition-colors`;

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
        <button
          type="button"
          data-testid={`${testIdPrefix}-math`}
          onClick={() => handleInsert('math')}
          aria-label="Insert MathJax formula"
          className={btnCls}
        >
          <Sigma className="w-3 h-3 shrink-0" aria-hidden="true" />
          <span>Math</span>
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
        className={`${btnHeight} ${touchHalo} inline-flex items-center gap-1 rounded-lg border text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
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
