import React, { useEffect, useMemo, useState } from 'react';
import type { MathJaxAstNode } from '../lib/mathjaxRenderer';
import { latexToSpokenText } from '../lib/mathSpeech';

type CompileTeXFn = (rawTex: string, display: boolean) => MathJaxAstNode;

let cachedCompiler: CompileTeXFn | null = null;
let pendingCompilerPromise: Promise<CompileTeXFn> | null = null;

function loadMathJaxCompiler(): Promise<CompileTeXFn> {
  if (cachedCompiler) return Promise.resolve(cachedCompiler);
  if (!pendingCompilerPromise) {
    pendingCompilerPromise = import('../lib/mathjaxRenderer').then((mod) => {
      cachedCompiler = mod.compileTeXToSvgAst;
      return mod.compileTeXToSvgAst;
    });
  }
  return pendingCompilerPromise;
}

const ATTR_NAME_MAP: Record<string, string> = {
  class: 'className',
  for: 'htmlFor',
  tabindex: 'tabIndex',
  'stroke-width': 'strokeWidth',
  'stroke-dasharray': 'strokeDasharray',
  'stroke-dashoffset': 'strokeDashoffset',
  'stroke-linecap': 'strokeLinecap',
  'stroke-linejoin': 'strokeLinejoin',
  'stroke-miterlimit': 'strokeMiterlimit',
  'stroke-opacity': 'strokeOpacity',
  'fill-opacity': 'fillOpacity',
  'fill-rule': 'fillRule',
  'clip-rule': 'clipRule',
  'clip-path': 'clipPath',
  'font-family': 'fontFamily',
  'font-size': 'fontSize',
  'font-style': 'fontStyle',
  'font-weight': 'fontWeight',
  'text-anchor': 'textAnchor',
  'dominant-baseline': 'dominantBaseline',
  'alignment-baseline': 'alignmentBaseline',
  'xlink:href': 'xlinkHref',
  'xmlns:xlink': 'xmlnsXlink',
  'xml:space': 'xmlSpace',
};

function parseCssStyleText(cssText: string): React.CSSProperties {
  const style: Record<string, string> = {};
  for (const decl of cssText.split(';')) {
    const colonIdx = decl.indexOf(':');
    if (colonIdx <= 0) continue;
    const rawProp = decl.slice(0, colonIdx).trim();
    const rawVal = decl.slice(colonIdx + 1).trim();
    if (!rawProp || !rawVal) continue;
    const camelProp = rawProp.replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase());
    style[camelProp] = rawVal;
  }
  return style as React.CSSProperties;
}

function renderAstNode(node: MathJaxAstNode, key: string): React.ReactNode {
  if (node.type === 'text') {
    return node.value;
  }

  const props: Record<string, unknown> = { key };
  for (const [rawName, value] of Object.entries(node.attrs)) {
    const reactName = ATTR_NAME_MAP[rawName] ?? rawName;
    props[reactName] = value;
  }
  if (node.styleText) {
    props.style = parseCssStyleText(node.styleText);
  }

  const children = node.children.map((child, idx) =>
    renderAstNode(child, `${key}-${idx}`)
  );

  return React.createElement(node.tag, props, ...children);
}

interface MathJaxFormulaProps {
  tex: string;
  display?: boolean;
  compact?: boolean;
}

export const MathJaxFormula: React.FC<MathJaxFormulaProps> = React.memo(
  ({ tex, display = false, compact = false }) => {
    const [compiler, setCompiler] = useState<CompileTeXFn | null>(() => cachedCompiler);

    useEffect(() => {
      if (compiler) return;
      let active = true;
      void loadMathJaxCompiler().then((fn) => {
        if (active) setCompiler(() => fn);
      });
      return () => {
        active = false;
      };
    }, [compiler]);

    const spokenLabel = useMemo(() => latexToSpokenText(tex) || tex, [tex]);

    const renderedElement = useMemo(() => {
      if (!compiler || !tex.trim()) return null;
      try {
        const ast = compiler(tex, display);
        return renderAstNode(ast, 'mjx');
      } catch {
        return null;
      }
    }, [compiler, tex, display]);

    if (!renderedElement) {
      if (display) {
        return (
          <div
            role="math"
            aria-label={spokenLabel}
            data-testid="mathjax-display"
            className={`max-w-full overflow-x-auto overscroll-x-contain text-center font-mono-num text-inherit ${
              compact ? 'my-1.5 text-xs' : 'my-2.5 text-sm'
            }`}
          >
            <code className="inline-block px-2.5 py-1.5 rounded-lg bg-slate-100/80 dark:bg-[#192029] eink:bg-neutral-100 eink-dark:bg-neutral-900">
              {tex}
            </code>
          </div>
        );
      }
      return (
        <code
          role="math"
          aria-label={spokenLabel}
          data-testid="mathjax-inline"
          className="font-mono-num text-[0.9em] px-1 py-0.5 rounded bg-slate-100/80 dark:bg-[#192029] eink:bg-neutral-100 eink-dark:bg-neutral-900 text-inherit"
        >
          {tex}
        </code>
      );
    }

    if (display) {
      return (
        <div
          role="math"
          aria-label={spokenLabel}
          data-testid="mathjax-display"
          data-mjx-jax="SVG"
          data-mjx-display="true"
          className={`vade-mathjax max-w-full overflow-x-auto overscroll-x-contain text-center text-inherit ${
            compact ? 'my-1.5 py-0.5 text-[0.95em]' : 'my-2.5 py-1'
          }`}
        >
          <span className="inline-block max-w-none">{renderedElement}</span>
        </div>
      );
    }

    return (
      <span
        role="math"
        aria-label={spokenLabel}
        data-testid="mathjax-inline"
        data-mjx-jax="SVG"
        className="vade-mathjax inline align-baseline mx-[0.08em] text-inherit"
      >
        {renderedElement}
      </span>
    );
  }
);

MathJaxFormula.displayName = 'MathJaxFormula';
