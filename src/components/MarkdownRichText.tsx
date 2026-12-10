import React, { useMemo } from 'react';
import { BookOpen } from 'lucide-react';
import {
  parseMarkdownBlocks,
  type InlineNode,
  type MarkdownBlock,
  type MarkdownListItem,
  type TableAlign,
} from '../lib/markdownEngine';
import {
  computeBionicSplit,
  splitTextIntoWordTokens,
  type BionicReadingConfig,
} from '../lib/bionicReading';

export type MarkdownRenderVariant = 'default' | 'prompt' | 'note' | 'compact';
export type MarkdownClozeMode = 'none' | 'masked' | 'revealed' | 'plain';

interface MarkdownInlineCallbacks {
  onWikilinkClick?: (target: string, e: React.MouseEvent) => void;
  onTagClick?: (tag: string, e: React.MouseEvent) => void;
  onBookCitationClick?: (
    bookId: string,
    pageNumber: number,
    topicId?: string,
    e?: React.MouseEvent
  ) => void;
  onToggleTaskLine?: (lineIndex: number) => void;
  wikilinkExists?: (target: string) => boolean;
  bionicConfig?: BionicReadingConfig;
}

interface MarkdownRichTextProps extends MarkdownInlineCallbacks {
  text: string;
  variant?: MarkdownRenderVariant;
  clozeMode?: MarkdownClozeMode;
  className?: string;
  'data-testid'?: string;
}

const ALIGN_CLASS: Record<TableAlign, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

function renderBionicTextRun(
  text: string,
  config: BionicReadingConfig,
  keyPrefix: string
): React.ReactNode {
  const tokens = splitTextIntoWordTokens(text);
  return tokens.map((tok, idx) => {
    if (tok.isSpace || !tok.isReadable) {
      return <React.Fragment key={`${keyPrefix}-t-${idx}`}>{tok.text}</React.Fragment>;
    }
    const split = computeBionicSplit(tok.text, config.strength);
    if (!split.isReadable || split.segments.length === 0) {
      return <React.Fragment key={`${keyPrefix}-t-${idx}`}>{tok.text}</React.Fragment>;
    }
    return (
      <span key={`${keyPrefix}-t-${idx}`}>
        {split.leading}
        {split.segments.map((seg, sIdx) => (
          <React.Fragment key={sIdx}>
            {seg.prefix && <strong className="font-semibold text-inherit">{seg.prefix}</strong>}
            {seg.suffix && (
              <span className={config.dimSuffix ? 'opacity-70' : ''}>{seg.suffix}</span>
            )}
            {seg.sep}
          </React.Fragment>
        ))}
        {split.trailing}
      </span>
    );
  });
}

function renderInlineNodes(
  nodes: InlineNode[],
  clozeMode: MarkdownClozeMode,
  keyPrefix: string,
  callbacks?: MarkdownInlineCallbacks
): React.ReactNode {
  const bionic = callbacks?.bionicConfig;
  return nodes.map((node, idx) => {
    const key = `${keyPrefix}-${idx}`;
    switch (node.type) {
      case 'text':
        if (bionic?.enabled) {
          return (
            <React.Fragment key={key}>
              {renderBionicTextRun(node.text, bionic, key)}
            </React.Fragment>
          );
        }
        return <React.Fragment key={key}>{node.text}</React.Fragment>;
      case 'break':
        return <br key={key} />;
      case 'strong':
        return (
          <strong key={key} className="font-semibold text-inherit">
            {renderInlineNodes(node.children, clozeMode, key, callbacks)}
          </strong>
        );
      case 'em':
        return (
          <em key={key} className="italic text-inherit">
            {renderInlineNodes(node.children, clozeMode, key, callbacks)}
          </em>
        );
      case 'del':
        return (
          <del key={key} className="line-through opacity-75">
            {renderInlineNodes(node.children, clozeMode, key, callbacks)}
          </del>
        );
      case 'mark':
        return (
          <mark
            key={key}
            className="px-1 py-0.5 rounded bg-amber-200/75 dark:bg-amber-400/25 eink:bg-neutral-200 eink-dark:bg-neutral-800 text-inherit"
          >
            {renderInlineNodes(node.children, clozeMode, key, callbacks)}
          </mark>
        );
      case 'code':
        return (
          <code
            key={key}
            className="font-mono-num text-[0.88em] px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-[#1E252D] eink:bg-neutral-100 eink-dark:bg-neutral-900 text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white border border-slate-200/70 dark:border-[#2A333E] eink:border-black/40 eink-dark:border-white/40 break-words"
          >
            {node.text}
          </code>
        );
      case 'link':
        return (
          <a
            key={key}
            href={node.href}
            target={node.href.startsWith('#') ? undefined : '_blank'}
            rel={node.href.startsWith('#') ? undefined : 'noopener noreferrer'}
            className="underline decoration-slate-400/70 dark:decoration-slate-500 underline-offset-2 text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white hover:opacity-80 break-words"
          >
            {renderInlineNodes(node.children, clozeMode, key, callbacks)}
          </a>
        );
      case 'citation': {
        if (callbacks?.onBookCitationClick) {
          return (
            <button
              key={key}
              type="button"
              data-testid="inline-book-citation"
              onClick={(e) =>
                callbacks.onBookCitationClick!(node.bookId, node.pageNumber, node.topicId, e)
              }
              title={`Open textbook page ${node.pageNumber}`}
              className="inline-flex items-center gap-1 mx-0.5 px-1.5 py-0.5 rounded-md border border-[#1E4D45]/30 dark:border-[#4DA897]/35 eink:border-black eink-dark:border-white bg-[#1E4D45]/8 dark:bg-[#4DA897]/12 eink:bg-white eink-dark:bg-black text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white text-[0.88em] font-medium align-baseline hover:bg-[#1E4D45]/15 dark:hover:bg-[#4DA897]/20 transition-colors break-words text-left"
            >
              <BookOpen className="w-3 h-3 shrink-0" />
              <span className="font-mono-num">{node.label}</span>
            </button>
          );
        }
        return (
          <span
            key={key}
            className="inline-flex items-center gap-1 mx-0.5 px-1.5 py-0.5 rounded-md border border-slate-300/80 dark:border-[#2E3845] eink:border-black eink-dark:border-white text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white text-[0.88em] font-medium align-baseline"
          >
            <BookOpen className="w-3 h-3 shrink-0" />
            <span className="font-mono-num">{node.label}</span>
          </span>
        );
      }
      case 'wikilink': {
        const display = node.label ?? node.target;
        const resolved = callbacks?.wikilinkExists ? callbacks.wikilinkExists(node.target) : true;
        if (callbacks?.onWikilinkClick) {
          return (
            <button
              key={key}
              type="button"
              onClick={(e) => callbacks.onWikilinkClick!(node.target, e)}
              title={
                resolved
                  ? `Open note: ${node.target}`
                  : `Create note: ${node.target}`
              }
              className={`inline font-medium underline underline-offset-2 transition-opacity hover:opacity-80 break-words text-left ${
                resolved
                  ? 'text-[#1E4D45] dark:text-[#7CD0BF] decoration-[#1E4D45]/50 dark:decoration-[#7CD0BF]/50 eink:text-black eink-dark:text-white'
                  : 'text-slate-600 dark:text-slate-400 decoration-dashed decoration-slate-400 dark:decoration-slate-500 eink:text-neutral-700 eink-dark:text-neutral-300'
              }`}
            >
              {display}
            </button>
          );
        }
        return (
          <span
            key={key}
            className="font-medium underline underline-offset-2 decoration-[#1E4D45]/45 dark:decoration-[#7CD0BF]/45 text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white break-words"
          >
            {display}
          </span>
        );
      }
      case 'hashtag': {
        if (callbacks?.onTagClick) {
          return (
            <button
              key={key}
              type="button"
              onClick={(e) => callbacks.onTagClick!(node.tag.toLowerCase(), e)}
              className="inline font-mono-num text-[0.92em] font-medium text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white hover:underline underline-offset-2 break-words"
            >
              #{node.tag}
            </button>
          );
        }
        return (
          <span
            key={key}
            className="font-mono-num text-[0.92em] font-medium text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white break-words"
          >
            #{node.tag}
          </span>
        );
      }
      case 'cloze': {
        if (clozeMode === 'plain') {
          return <React.Fragment key={key}>{node.answer}</React.Fragment>;
        }
        if (clozeMode === 'none') {
          return (
            <React.Fragment key={key}>
              {`{{c${node.index}::${node.answer}${node.hint ? `::${node.hint}` : ''}}}`}
            </React.Fragment>
          );
        }
        const revealed = clozeMode === 'revealed';
        return (
          <span
            key={key}
            data-testid={revealed ? 'cloze-revealed-blank' : 'cloze-hidden-blank'}
            className={`inline-block mx-0.5 px-2 py-0.5 rounded-lg font-mono-num text-[0.88em] font-semibold align-baseline ${
              revealed
                ? 'bg-[#1E4D45]/15 dark:bg-[#4DA897]/25 eink:bg-black eink-dark:bg-white text-[#1E4D45] dark:text-[#7CD0BF] eink:text-white eink-dark:text-black'
                : 'bg-slate-200/80 dark:bg-[#232C37] eink:bg-neutral-200 eink-dark:bg-neutral-800 text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white'
            }`}
          >
            {revealed ? node.answer : node.hint ? `[ ${node.hint} ]` : '[ … ]'}
          </span>
        );
      }
    }
  });
}

function renderListItems(
  items: MarkdownListItem[],
  ordered: boolean,
  clozeMode: MarkdownClozeMode,
  keyPrefix: string,
  callbacks?: MarkdownInlineCallbacks
): React.ReactNode {
  return items.map((item, idx) => {
    const key = `${keyPrefix}-li-${idx}`;
    const isTask = typeof item.checked === 'boolean';
    const canToggleTask =
      isTask && typeof callbacks?.onToggleTaskLine === 'function' && typeof item.lineIndex === 'number';
    const checkboxVisual = (
      <span
        aria-hidden="true"
        className={`inline-flex items-center justify-center w-4 h-4 rounded border text-[10px] font-bold shrink-0 transition-colors ${
          item.checked
            ? 'border-[#1E4D45] bg-[#1E4D45] text-white dark:border-[#4DA897] dark:bg-[#4DA897] dark:text-[#0B0E11] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black'
            : 'border-slate-300 dark:border-slate-600 eink:border-black eink-dark:border-white bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black'
        }`}
      >
        {item.checked ? '✓' : ''}
      </span>
    );
    return (
      <li key={key} className={isTask ? 'list-none -ml-4 flex items-start gap-1.5' : 'leading-relaxed'}>
        {isTask ? (
          <>
            {canToggleTask ? (
              <button
                type="button"
                role="checkbox"
                aria-checked={item.checked}
                aria-label={item.checked ? 'Mark task incomplete' : 'Mark task complete'}
                onClick={(e) => {
                  e.stopPropagation();
                  callbacks!.onToggleTaskLine!(item.lineIndex!);
                }}
                className="-ml-2 -my-1.5 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-slate-100/80 dark:hover:bg-[#1D252F]/80 shrink-0"
              >
                {checkboxVisual}
              </button>
            ) : (
              <span className="mt-1 shrink-0">{checkboxVisual}</span>
            )}
            <div className="min-w-0 flex-1">
              <span className={item.checked ? 'line-through opacity-70' : ''}>
                {renderInlineNodes(item.children, clozeMode, key, callbacks)}
              </span>
              {item.subItems && item.subItems.length > 0 && (
                <ul className="mt-1 ml-4 list-disc space-y-0.5">
                  {renderListItems(item.subItems, false, clozeMode, `${key}-sub`, callbacks)}
                </ul>
              )}
            </div>
          </>
        ) : (
          <>
            <span>{renderInlineNodes(item.children, clozeMode, key, callbacks)}</span>
            {item.subItems && item.subItems.length > 0 && (
              <ul
                className={`mt-1 ml-4 space-y-0.5 ${
                  ordered ? 'list-disc' : 'list-[circle]'
                }`}
              >
                {renderListItems(item.subItems, false, clozeMode, `${key}-sub`, callbacks)}
              </ul>
            )}
          </>
        )}
      </li>
    );
  });
}

function renderBlock(
  block: MarkdownBlock,
  idx: number,
  variant: MarkdownRenderVariant,
  clozeMode: MarkdownClozeMode,
  singleParagraphPrompt: boolean,
  callbacks?: MarkdownInlineCallbacks
): React.ReactNode {
  const key = `blk-${idx}`;
  const isCompact = variant === 'note' || variant === 'compact';

  switch (block.type) {
    case 'heading': {
      const sizeCls =
        block.depth === 1
          ? isCompact
            ? 'text-sm font-semibold'
            : 'font-display text-lg sm:text-xl font-semibold'
          : block.depth === 2
          ? isCompact
            ? 'text-[13px] font-semibold'
            : 'font-display text-base sm:text-lg font-semibold'
          : isCompact
          ? 'text-xs font-semibold'
          : 'text-sm sm:text-base font-semibold';
      const Tag = block.depth <= 2 ? 'h3' : 'h4';
      return (
        <Tag
          key={key}
          className={`${sizeCls} text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white leading-snug break-words`}
        >
          {renderInlineNodes(block.children, clozeMode, key, callbacks)}
        </Tag>
      );
    }

    case 'paragraph': {
      if (singleParagraphPrompt) {
        return (
          <p
            key={key}
            className="font-display text-xl sm:text-2xl leading-snug text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white break-words"
          >
            {renderInlineNodes(block.children, clozeMode, key, callbacks)}
          </p>
        );
      }
      return (
        <p key={key} className="leading-relaxed break-words">
          {renderInlineNodes(block.children, clozeMode, key, callbacks)}
        </p>
      );
    }

    case 'blockquote':
      return (
        <blockquote
          key={key}
          className={`rounded-xl border border-slate-200/85 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/75 dark:bg-[#0E1217]/80 eink:bg-white eink-dark:bg-black ${
            isCompact ? 'px-3 py-2 space-y-1.5' : 'px-3.5 py-2.5 space-y-2'
          } text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200`}
        >
          {block.blocks.map((inner, innerIdx) =>
            renderBlock(inner, innerIdx, variant, clozeMode, false, callbacks)
          )}
        </blockquote>
      );

    case 'code':
      return (
        <pre
          key={key}
          className={`max-w-full overflow-x-auto overscroll-x-contain rounded-xl border border-slate-200/85 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50 dark:bg-[#0B0E11] eink:bg-neutral-50 eink-dark:bg-black ${
            isCompact ? 'px-3 py-2 text-[11px]' : 'px-3.5 py-2.5 text-xs'
          } font-mono-num text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white leading-relaxed`}
        >
          <code>{block.code}</code>
        </pre>
      );

    case 'hr':
      return (
        <hr
          key={key}
          className="border-0 border-t border-slate-200/90 dark:border-[#232B35] eink:border-black eink-dark:border-white/50 my-2"
        />
      );

    case 'list':
      if (block.ordered) {
        return (
          <ol
            key={key}
            start={block.start}
            className={`pl-5 list-decimal space-y-1 ${isCompact ? 'text-xs' : ''}`}
          >
            {renderListItems(block.items, true, clozeMode, key, callbacks)}
          </ol>
        );
      }
      return (
        <ul
          key={key}
          className={`pl-5 list-disc space-y-1 ${isCompact ? 'text-xs' : ''}`}
        >
          {renderListItems(block.items, false, clozeMode, key, callbacks)}
        </ul>
      );

    case 'table':
      return (
        <div
          key={key}
          data-testid="markdown-table-wrap"
          className="max-w-full overflow-x-auto overscroll-x-contain rounded-xl border border-slate-200/90 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black"
        >
          <table
            className={`w-full border-collapse tabular-nums ${
              isCompact ? 'text-[11px] sm:text-xs' : 'text-xs sm:text-[13px]'
            }`}
          >
            <thead>
              <tr className="bg-slate-50/95 dark:bg-[#192029] eink:bg-neutral-100 eink-dark:bg-neutral-900 border-b border-slate-200 dark:border-[#26303B] eink:border-b-[1.5px] eink:border-black eink-dark:border-b-[1.5px] eink-dark:border-white">
                {block.headers.map((hdr, colIdx) => (
                  <th
                    key={`${key}-h-${colIdx}`}
                    scope="col"
                    className={`${ALIGN_CLASS[block.alignments[colIdx] ?? 'left']} ${
                      isCompact ? 'px-2.5 py-1.5' : 'px-3 py-2'
                    } font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white border-r last:border-r-0 border-slate-200/75 dark:border-[#26303B] eink:border-black/45 eink-dark:border-white/45 align-bottom`}
                  >
                    {renderInlineNodes(hdr, clozeMode, `${key}-h-${colIdx}`, callbacks)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-[#232B35] eink:divide-black/40 eink-dark:divide-white/40">
              {block.rows.map((row, rowIdx) => (
                <tr
                  key={`${key}-r-${rowIdx}`}
                  className={
                    rowIdx % 2 === 1
                      ? 'bg-slate-50/45 dark:bg-[#121820]/60 eink:bg-white eink-dark:bg-black'
                      : 'bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black'
                  }
                >
                  {row.map((cell, colIdx) => (
                    <td
                      key={`${key}-r-${rowIdx}-c-${colIdx}`}
                      className={`${ALIGN_CLASS[block.alignments[colIdx] ?? 'left']} ${
                        isCompact ? 'px-2.5 py-1.5' : 'px-3 py-2'
                      } text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white border-r last:border-r-0 border-slate-200/65 dark:border-[#232B35] eink:border-black/35 eink-dark:border-white/35 align-top break-words`}
                    >
                      {renderInlineNodes(
                        cell,
                        clozeMode,
                        `${key}-r-${rowIdx}-c-${colIdx}`,
                        callbacks
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

export const MarkdownRichText: React.FC<MarkdownRichTextProps> = React.memo(
  ({
    text,
    variant = 'default',
    clozeMode = 'none',
    className = '',
    'data-testid': testId,
    onWikilinkClick,
    onTagClick,
    onBookCitationClick,
    onToggleTaskLine,
    wikilinkExists,
    bionicConfig,
  }) => {
    const blocks = useMemo(
      () =>
        parseMarkdownBlocks(text, {
          parseCloze: clozeMode !== 'none',
        }),
      [text, clozeMode]
    );

    const callbacks = useMemo<MarkdownInlineCallbacks | undefined>(() => {
      if (
        !onWikilinkClick &&
        !onTagClick &&
        !onBookCitationClick &&
        !onToggleTaskLine &&
        !wikilinkExists &&
        !bionicConfig?.enabled
      ) {
        return undefined;
      }
      return {
        onWikilinkClick,
        onTagClick,
        onBookCitationClick,
        onToggleTaskLine,
        wikilinkExists,
        bionicConfig,
      };
    }, [
      onWikilinkClick,
      onTagClick,
      onBookCitationClick,
      onToggleTaskLine,
      wikilinkExists,
      bionicConfig,
    ]);

    if (blocks.length === 0) return null;

    const singleParagraphPrompt =
      variant === 'prompt' && blocks.length === 1 && blocks[0].type === 'paragraph';

    const spacingClass =
      variant === 'compact'
        ? 'space-y-1.5 text-xs sm:text-sm'
        : variant === 'note'
        ? 'space-y-2 text-xs leading-relaxed'
        : variant === 'prompt'
        ? 'space-y-2.5 text-[15px] sm:text-base'
        : 'space-y-2.5 text-[15px] leading-relaxed';

    return (
      <div
        data-testid={testId}
        className={`min-w-0 ${spacingClass} ${className}`.trim()}
      >
        {blocks.map((blk, idx) =>
          renderBlock(blk, idx, variant, clozeMode, singleParagraphPrompt, callbacks)
        )}
      </div>
    );
  }
);

MarkdownRichText.displayName = 'MarkdownRichText';
