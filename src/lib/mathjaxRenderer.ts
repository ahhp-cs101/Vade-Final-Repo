/**
 * Offline MathJax v3 (mathjax-full) TeX -> SVG AST compiler for Vade.
 * Runs 100% locally in Vite/Capacitor WebView and Node test environments
 * with zero external CDN requests and zero `dangerouslySetInnerHTML`.
 */

import { mathjax } from 'mathjax-full/js/mathjax.js';
import { TeX } from 'mathjax-full/js/input/tex.js';
import { SVG } from 'mathjax-full/js/output/svg.js';
import { liteAdaptor } from 'mathjax-full/js/adaptors/liteAdaptor.js';
import { RegisterHTMLHandler } from 'mathjax-full/js/handlers/html.js';
import 'mathjax-full/js/input/tex/base/BaseConfiguration.js';
import 'mathjax-full/js/input/tex/ams/AmsConfiguration.js';
import 'mathjax-full/js/input/tex/boldsymbol/BoldsymbolConfiguration.js';
import 'mathjax-full/js/input/tex/cancel/CancelConfiguration.js';
import 'mathjax-full/js/input/tex/cases/CasesConfiguration.js';
import 'mathjax-full/js/input/tex/color/ColorConfiguration.js';
import 'mathjax-full/js/input/tex/enclose/EncloseConfiguration.js';
import 'mathjax-full/js/input/tex/mathtools/MathtoolsConfiguration.js';
import 'mathjax-full/js/input/tex/mhchem/MhchemConfiguration.js';
import 'mathjax-full/js/input/tex/newcommand/NewcommandConfiguration.js';
import 'mathjax-full/js/input/tex/noerrors/NoErrorsConfiguration.js';
import 'mathjax-full/js/input/tex/noundefined/NoUndefinedConfiguration.js';
import 'mathjax-full/js/input/tex/textcomp/TextcompConfiguration.js';
import 'mathjax-full/js/input/tex/textmacros/TextMacrosConfiguration.js';
import 'mathjax-full/js/input/tex/upgreek/UpgreekConfiguration.js';
import type { LiteElement, LiteNode } from 'mathjax-full/js/adaptors/lite/Element.js';

const CLINICAL_TEX_PACKAGES = [
  'base',
  'ams',
  'boldsymbol',
  'cancel',
  'cases',
  'color',
  'enclose',
  'mathtools',
  'mhchem',
  'newcommand',
  'noerrors',
  'noundefined',
  'textcomp',
  'textmacros',
  'upgreek',
];

export type MathJaxAstNode =
  | { type: 'text'; value: string }
  | {
      type: 'element';
      tag: string;
      attrs: Record<string, string>;
      styleText?: string;
      children: MathJaxAstNode[];
    };

let initializedDoc: ReturnType<typeof mathjax.document> | null = null;

function getMathDocument(): ReturnType<typeof mathjax.document> {
  if (initializedDoc) return initializedDoc;
  const adaptor = liteAdaptor();
  RegisterHTMLHandler(adaptor);
  const texInput = new TeX({
    packages: CLINICAL_TEX_PACKAGES,
  });
  const svgOutput = new SVG({
    fontCache: 'none',
  });
  initializedDoc = mathjax.document('', {
    InputJax: texInput,
    OutputJax: svgOutput,
  });
  return initializedDoc;
}

function isLiteTextNode(node: LiteNode): node is LiteNode & { value: string } {
  return node.kind === '#text';
}

function toAstNode(node: LiteNode): MathJaxAstNode | null {
  if (!node) return null;
  if (isLiteTextNode(node)) {
    return { type: 'text', value: String(node.value ?? '') };
  }
  const el = node as LiteElement;
  if (el.kind === '#comment') return null;

  const attrs: Record<string, string> = {};
  if (el.attributes) {
    for (const [key, val] of Object.entries(el.attributes)) {
      if (val === undefined || val === null || key === 'style') continue;
      attrs[key] = String(val);
    }
  }

  const styleCss = el.styles?.cssText?.trim();
  const attrStyle =
    typeof el.attributes?.style === 'string' ? el.attributes.style.trim() : '';
  const styleText = styleCss || attrStyle || undefined;

  const children: MathJaxAstNode[] = [];
  for (const child of el.children ?? []) {
    const mapped = toAstNode(child);
    if (mapped) children.push(mapped);
  }

  return {
    type: 'element',
    tag: el.kind,
    attrs,
    ...(styleText ? { styleText } : {}),
    children,
  };
}

const MAX_CACHE_ENTRIES = 400;
const compiledCache = new Map<string, MathJaxAstNode>();

/**
 * Compiles a raw TeX/LaTeX math string synchronously into a pure SVG AST tree.
 * Returns the root `<svg>` element node (extracted from MathJax's `<mjx-container>`).
 */
export function compileTeXToSvgAst(
  rawTex: string,
  display: boolean
): MathJaxAstNode {
  const key = `${display ? 'D' : 'I'}:${rawTex}`;
  const cached = compiledCache.get(key);
  if (cached) {
    // Refresh insertion order for LRU behavior
    compiledCache.delete(key);
    compiledCache.set(key, cached);
    return cached;
  }

  const doc = getMathDocument();
  const container = doc.convert(rawTex, { display }) as LiteElement;
  const containerAst = toAstNode(container);

  let result: MathJaxAstNode;
  if (containerAst && containerAst.type === 'element') {
    const svgChild = containerAst.children.find(
      (c) => c.type === 'element' && c.tag === 'svg'
    );
    result = svgChild ?? containerAst;
  } else {
    result = { type: 'text', value: rawTex };
  }

  if (compiledCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = compiledCache.keys().next().value;
    if (oldestKey !== undefined) {
      compiledCache.delete(oldestKey);
    }
  }
  compiledCache.set(key, result);
  return result;
}
