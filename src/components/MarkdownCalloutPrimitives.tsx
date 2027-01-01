import React, { useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  FileText,
  FlaskConical,
  HelpCircle,
  Info,
  Lightbulb,
  ListTodo,
  Quote as QuoteIcon,
  SlidersHorizontal,
} from 'lucide-react';
import type { MarkdownFrontmatter } from '../lib/markdownEngine';

export interface CalloutStyleSpec {
  containerCls: string;
  titleCls: string;
  Icon: React.FC<{ className?: string; 'aria-hidden'?: boolean }>;
}

export function getCalloutStyle(calloutType: string): CalloutStyleSpec {
  const kind = calloutType.toLowerCase();
  const baseEink =
    'eink:border-[1.5px] eink:border-black eink:bg-white eink-dark:border-[1.5px] eink-dark:border-white eink-dark:bg-black';
  const titleEink = 'eink:text-black eink-dark:text-white';

  if (kind === 'tip' || kind === 'hint' || kind === 'important') {
    return {
      containerCls: `border-[var(--vade-accent-border)] bg-[var(--vade-accent-soft)] ${baseEink}`,
      titleCls: `text-[var(--vade-accent-text)] ${titleEink}`,
      Icon: Lightbulb,
    };
  }
  if (kind === 'success' || kind === 'check' || kind === 'done') {
    return {
      containerCls: `border-emerald-300/80 dark:border-emerald-700/50 bg-emerald-50/75 dark:bg-emerald-950/25 ${baseEink}`,
      titleCls: `text-emerald-800 dark:text-emerald-300 ${titleEink}`,
      Icon: CheckCircle2,
    };
  }
  if (
    kind === 'warning' ||
    kind === 'caution' ||
    kind === 'attention' ||
    kind === 'question' ||
    kind === 'help' ||
    kind === 'faq'
  ) {
    return {
      containerCls: `border-amber-300/85 dark:border-amber-700/55 bg-amber-50/75 dark:bg-amber-950/25 ${baseEink}`,
      titleCls: `text-amber-900 dark:text-amber-300 ${titleEink}`,
      Icon:
        kind === 'question' || kind === 'help' || kind === 'faq'
          ? HelpCircle
          : AlertTriangle,
    };
  }
  if (
    kind === 'failure' ||
    kind === 'fail' ||
    kind === 'missing' ||
    kind === 'danger' ||
    kind === 'error' ||
    kind === 'bug'
  ) {
    return {
      containerCls: `border-rose-300/85 dark:border-rose-800/60 bg-rose-50/75 dark:bg-rose-950/25 ${baseEink}`,
      titleCls: `text-rose-800 dark:text-rose-300 ${titleEink}`,
      Icon: AlertOctagon,
    };
  }
  if (kind === 'example') {
    return {
      containerCls: `border-violet-300/80 dark:border-violet-800/55 bg-violet-50/65 dark:bg-violet-950/25 ${baseEink}`,
      titleCls: `text-violet-800 dark:text-violet-300 ${titleEink}`,
      Icon: FlaskConical,
    };
  }
  if (kind === 'quote' || kind === 'cite') {
    return {
      containerCls: `border-[var(--vade-border)] bg-slate-50/75 dark:bg-[#0E1217]/80 ${baseEink}`,
      titleCls: `text-slate-700 dark:text-slate-200 ${titleEink}`,
      Icon: QuoteIcon,
    };
  }
  if (kind === 'todo') {
    return {
      containerCls: `border-sky-300/80 dark:border-sky-800/55 bg-sky-50/70 dark:bg-sky-950/25 ${baseEink}`,
      titleCls: `text-sky-800 dark:text-sky-300 ${titleEink}`,
      Icon: ListTodo,
    };
  }
  if (kind === 'abstract' || kind === 'summary' || kind === 'tldr') {
    return {
      containerCls: `border-cyan-300/80 dark:border-cyan-800/55 bg-cyan-50/70 dark:bg-cyan-950/25 ${baseEink}`,
      titleCls: `text-cyan-800 dark:text-cyan-300 ${titleEink}`,
      Icon: FileText,
    };
  }
  // 'note' / 'info' / custom callouts
  return {
    containerCls: `border-slate-200/90 dark:border-[#293542] bg-slate-50/85 dark:bg-[#11171F]/85 ${baseEink}`,
    titleCls: `text-[var(--vade-accent-text)] ${titleEink}`,
    Icon: Info,
  };
}

export const ObsidianCalloutShell: React.FC<{
  calloutType: string;
  foldable: boolean;
  expanded: boolean;
  hasBody: boolean;
  isCompact: boolean;
  titleNode: React.ReactNode;
  bodyNode: React.ReactNode;
  onToggle: () => void;
}> = ({
  calloutType,
  foldable,
  expanded,
  hasBody,
  isCompact,
  titleNode,
  bodyNode,
  onToggle,
}) => {
  const spec = getCalloutStyle(calloutType);
  const { Icon } = spec;

  return (
    <div
      data-testid={`obsidian-callout-${calloutType}`}
      className={`rounded-xl border ${spec.containerCls} ${
        isCompact ? 'px-3 py-2' : 'px-3.5 py-2.5'
      }`}
    >
      {foldable ? (
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={expanded}
          className={`w-full flex items-center justify-between gap-2 text-left font-semibold text-xs sm:text-[13px] ${spec.titleCls}`}
        >
          <span className="inline-flex items-center gap-2 min-w-0">
            <Icon className="w-4 h-4 shrink-0" aria-hidden={true} />
            <span dir="auto" className="break-words text-start">{titleNode}</span>
          </span>
          {expanded ? (
            <ChevronDown className="w-3.5 h-3.5 shrink-0 opacity-75" aria-hidden={true} />
          ) : (
            <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-75" aria-hidden={true} />
          )}
        </button>
      ) : (
        <div
          className={`flex items-center gap-2 font-semibold text-xs sm:text-[13px] ${spec.titleCls}`}
        >
          <Icon className="w-4 h-4 shrink-0" aria-hidden={true} />
          <span dir="auto" className="break-words text-start">{titleNode}</span>
        </div>
      )}

      {hasBody && (!foldable || expanded) && (
        <div
          dir="auto"
          className="mt-1.5 space-y-1.5 text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-neutral-200 text-start"
        >
          {bodyNode}
        </div>
      )}
      {hasBody && foldable && !expanded && bodyNode !== null && (
        <div className="hidden" aria-hidden="true">
          {bodyNode}
        </div>
      )}
    </div>
  );
};

export const ObsidianFrontmatterCard: React.FC<{
  frontmatter: MarkdownFrontmatter;
  onTagClick?: (tag: string, e: React.MouseEvent) => void;
}> = ({ frontmatter, onTagClick }) => {
  const [open, setOpen] = useState(false);

  if (frontmatter.properties.length === 0) return null;

  return (
    <div
      data-testid="obsidian-properties-card"
      className="rounded-xl border border-slate-200/85 dark:border-[#242D37] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/60 dark:bg-[#0E1319]/80 eink:bg-white eink-dark:bg-black overflow-hidden"
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="w-full min-h-[40px] px-3.5 py-2 flex items-center justify-between gap-2 text-left text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100/70 dark:hover:bg-[#192029]/70 transition-colors"
      >
        <span className="inline-flex items-center gap-2 min-w-0">
          <SlidersHorizontal className="w-3.5 h-3.5 shrink-0 opacity-75" aria-hidden="true" />
          <span className="truncate">Properties ({frontmatter.properties.length})</span>
        </span>
        {open ? (
          <ChevronDown className="w-3.5 h-3.5 shrink-0 opacity-70" aria-hidden="true" />
        ) : (
          <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-70" aria-hidden="true" />
        )}
      </button>

      {open && (
        <dl className="border-t border-slate-200/80 dark:border-[#242D37] eink:border-black eink-dark:border-white divide-y divide-slate-200/60 dark:divide-[#202832] eink:divide-black/30 eink-dark:divide-white/30 text-xs">
          {frontmatter.properties.map((prop, idx) => {
            const isTagProp = prop.key.toLowerCase() === 'tags' || prop.key.toLowerCase() === 'tag';
            const values = Array.isArray(prop.value) ? prop.value : [prop.value];
            return (
              <div
                key={`${prop.key}-${idx}`}
                className="grid grid-cols-[minmax(88px,auto)_1fr] gap-3 px-3 py-2 items-baseline"
              >
                <dt
                  dir="auto"
                  className="font-mono-num text-[11px] font-medium text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate text-start"
                >
                  {prop.key}
                </dt>
                <dd
                  dir="auto"
                  className="min-w-0 text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white break-words text-start"
                >
                  {isTagProp && onTagClick ? (
                    <div className="flex flex-wrap gap-x-2.5 gap-y-1">
                      {values.map((v, vi) => {
                        const clean = v.replace(/^#+/, '').trim();
                        if (!clean) return null;
                        return (
                          <button
                            key={`${clean}-${vi}`}
                            type="button"
                            onClick={(e) => onTagClick(clean.toLowerCase(), e)}
                            className="font-mono-num text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white hover:underline"
                          >
                            #{clean}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <span>{values.filter(Boolean).join(', ') || '—'}</span>
                  )}
                </dd>
              </div>
            );
          })}
        </dl>
      )}
    </div>
  );
};
