/**
 * Zero-dependency LaTeX/MathJax-to-spoken-prose normalizer.
 * Used both for accessible `aria-label` descriptions on rendered MathJax formulas
 * and for clean Read-Aloud / TTS narration when notes or flashcards contain equations.
 */

const GREEK_WORDS: Record<string, string> = {
  alpha: 'alpha',
  beta: 'beta',
  gamma: 'gamma',
  delta: 'delta',
  epsilon: 'epsilon',
  varepsilon: 'epsilon',
  zeta: 'zeta',
  eta: 'eta',
  theta: 'theta',
  vartheta: 'theta',
  iota: 'iota',
  kappa: 'kappa',
  lambda: 'lambda',
  mu: 'mu',
  nu: 'nu',
  xi: 'xi',
  pi: 'pi',
  rho: 'rho',
  sigma: 'sigma',
  tau: 'tau',
  upsilon: 'upsilon',
  phi: 'phi',
  varphi: 'phi',
  chi: 'chi',
  psi: 'psi',
  omega: 'omega',
  Gamma: 'Gamma',
  Delta: 'Delta',
  Theta: 'Theta',
  Lambda: 'Lambda',
  Xi: 'Xi',
  Pi: 'Pi',
  Sigma: 'Sigma',
  Phi: 'Phi',
  Psi: 'Psi',
  Omega: 'Omega',
};

const SYMBOL_WORDS: Record<string, string> = {
  times: 'times',
  cdot: 'times',
  div: 'divided by',
  pm: 'plus or minus',
  mp: 'minus or plus',
  approx: 'is approximately',
  simeq: 'is approximately',
  cong: 'is congruent to',
  equiv: 'is equivalent to',
  neq: 'is not equal to',
  ne: 'is not equal to',
  leq: 'is less than or equal to',
  le: 'is less than or equal to',
  geq: 'is greater than or equal to',
  ge: 'is greater than or equal to',
  ll: 'is much less than',
  gg: 'is much greater than',
  propto: 'is proportional to',
  rightarrow: 'leads to',
  to: 'to',
  longrightarrow: 'leads to',
  leftarrow: 'from',
  longleftarrow: 'from',
  leftrightarrow: 'in equilibrium with',
  rightleftharpoons: 'in equilibrium with',
  uparrow: 'increased',
  downarrow: 'decreased',
  updownarrow: 'variable',
  Uparrow: 'markedly increased',
  Downarrow: 'markedly decreased',
  Rightarrow: 'implies',
  implies: 'implies',
  iff: 'if and only if',
  infty: 'infinity',
  partial: 'partial',
  nabla: 'del',
  sum: 'sum of',
  prod: 'product of',
  int: 'integral of',
  percent: 'percent',
  degree: 'degrees',
  circ: 'degrees',
  ln: 'natural log of',
  log: 'log',
  exp: 'exp',
  sin: 'sine',
  cos: 'cosine',
  tan: 'tangent',
  max: 'max',
  min: 'min',
};

function readBalancedGroup(
  src: string,
  startIdx: number
): { content: string; endIdx: number } | null {
  if (src[startIdx] !== '{') return null;
  let depth = 0;
  for (let i = startIdx; i < src.length; i++) {
    if (src[i] === '\\') {
      i += 1;
      continue;
    }
    if (src[i] === '{') depth++;
    else if (src[i] === '}') {
      depth--;
      if (depth === 0) {
        return { content: src.slice(startIdx + 1, i), endIdx: i + 1 };
      }
    }
  }
  return null;
}

function replaceBracedMacro(
  src: string,
  macroNames: string[],
  replacer: (groups: string[]) => string,
  groupCount: number
): string {
  let out = src;
  let changed = true;
  let guard = 0;
  while (changed && guard < 20) {
    changed = false;
    guard++;
    for (const name of macroNames) {
      const needle = `\\${name}`;
      let idx = out.indexOf(needle);
      while (idx !== -1) {
        const afterMacro = idx + needle.length;
        const nextChar = out[afterMacro] ?? '';
        if (/[a-zA-Z]/.test(nextChar)) {
          idx = out.indexOf(needle, afterMacro);
          continue;
        }
        let cursor = afterMacro;
        while (cursor < out.length && /\s/.test(out[cursor])) cursor++;
        const groups: string[] = [];
        let ok = true;
        for (let g = 0; g < groupCount; g++) {
          while (cursor < out.length && /\s/.test(out[cursor])) cursor++;
          const grp = readBalancedGroup(out, cursor);
          if (!grp) {
            ok = false;
            break;
          }
          groups.push(grp.content);
          cursor = grp.endIdx;
        }
        if (ok) {
          const replacement = replacer(groups);
          out = out.slice(0, idx) + replacement + out.slice(cursor);
          changed = true;
          break;
        }
        idx = out.indexOf(needle, afterMacro);
      }
      if (changed) break;
    }
  }
  return out;
}

export function latexToSpokenText(rawTex: string): string {
  if (!rawTex) return '';
  let s = rawTex.trim();
  if (!s) return '';

  // Remove \left / \right sizing wrappers and environment markers
  s = s
    .replace(/\\begin\{[^}]+\}/g, ' ')
    .replace(/\\end\{[^}]+\}/g, ' ')
    .replace(/\\(?:left|right|big|Big|bigg|Bigg)\b/g, ' ')
    .replace(/\\\\/g, ', ')
    .replace(/&/g, ' ')
    .replace(/\\%/g, ' percent')
    .replace(/\\\$/g, ' dollars');

  // Unwrap text/unit wrappers (preserve unspaced numeric hyphens like 20\text{-}30)
  s = replaceBracedMacro(
    s,
    ['text', 'mathrm', 'mathbf', 'mathit', 'mathsf', 'textbf', 'textit', 'ce', 'pu', 'operatorname'],
    ([inner]) => (/^[-–—/.%]$/.test(inner.trim()) ? inner.trim() : ` ${inner} `),
    1
  );

  // Convert \frac{num}{den}, \dfrac, \tfrac
  s = replaceBracedMacro(
    s,
    ['frac', 'dfrac', 'tfrac'],
    ([num, den]) => ` ${num} over ${den} `,
    2
  );

  // Convert \sqrt[n]{x} and \sqrt{x}
  s = s.replace(/\\sqrt\[([^\]]+)\]\{([^}]*)\}/g, ' $1 root of $2 ');
  s = replaceBracedMacro(s, ['sqrt'], ([inner]) => ` square root of ${inner} `, 1);

  // Clean common exponents before general ^ handling
  s = s
    .replace(/\^\s*\{?2\}?(?![0-9a-zA-Z])/g, ' squared ')
    .replace(/\^\s*\{?3\}?(?![0-9a-zA-Z])/g, ' cubed ')
    .replace(/\^\s*\{([^}]*)\}/g, ' to the $1 ')
    .replace(/_\s*\{([^}]*)\}/g, ' $1 ')
    .replace(/_([0-9a-zA-Z]+)/g, ' $1 ');

  // Expand Greek letters and mathematical operators
  s = s.replace(/\\([a-zA-Z]+)/g, (_, cmd: string) => {
    if (cmd in GREEK_WORDS) return ` ${GREEK_WORDS[cmd]} `;
    if (cmd in SYMBOL_WORDS) return ` ${SYMBOL_WORDS[cmd]} `;
    return ` ${cmd} `;
  });

  // Replace common symbolic operators & unspaced numeric ranges
  s = s
    .replace(/(\d+(?:\.\d+)?)[–—-](\d+(?:\.\d+)?)/g, '$1 to $2')
    .replace(/=/g, ' equals ')
    .replace(/</g, ' less than ')
    .replace(/>/g, ' greater than ')
    .replace(/[{}]/g, ' ')
    .replace(/~/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return s;
}

const DISPLAY_SYMBOL_FALLBACKS: Record<string, string> = {
  rightarrow: '→',
  to: '→',
  longrightarrow: '⟶',
  leftarrow: '←',
  longleftarrow: '⟵',
  leftrightarrow: '↔',
  rightleftharpoons: '⇌',
  Rightarrow: '⇒',
  Leftarrow: '⇐',
  Leftrightarrow: '⇔',
  implies: '⇒',
  iff: '⇔',
  uparrow: '↑',
  downarrow: '↓',
  updownarrow: '↕',
  Uparrow: '⇑',
  Downarrow: '⇓',
  times: '×',
  cdot: '·',
  div: '÷',
  pm: '±',
  mp: '∓',
  approx: '≈',
  simeq: '≃',
  cong: '≅',
  equiv: '≡',
  neq: '≠',
  ne: '≠',
  leq: '≤',
  le: '≤',
  geq: '≥',
  ge: '≥',
  ll: '≪',
  gg: '≫',
  propto: '∝',
  infty: '∞',
  partial: '∂',
  nabla: '∇',
  sum: '∑',
  prod: '∏',
  int: '∫',
  sqrt: '√',
  degree: '°',
  circ: '°',
  percent: '%',
  alpha: 'α',
  beta: 'β',
  gamma: 'γ',
  delta: 'δ',
  epsilon: 'ε',
  varepsilon: 'ε',
  zeta: 'ζ',
  eta: 'η',
  theta: 'θ',
  vartheta: 'ϑ',
  iota: 'ι',
  kappa: 'κ',
  lambda: 'λ',
  mu: 'μ',
  nu: 'ν',
  xi: 'ξ',
  pi: 'π',
  rho: 'ρ',
  sigma: 'σ',
  tau: 'τ',
  upsilon: 'υ',
  phi: 'φ',
  varphi: 'φ',
  chi: 'χ',
  psi: 'ψ',
  omega: 'ω',
  Gamma: 'Γ',
  Delta: 'Δ',
  Theta: 'Θ',
  Lambda: 'Λ',
  Xi: 'Ξ',
  Pi: 'Π',
  Sigma: 'Σ',
  Phi: 'Φ',
  Psi: 'Ψ',
  Omega: 'Ω',
};

/**
 * Formats simple TeX expressions into clean Unicode symbols for pre-render or error fallback
 * so users never see raw `\rightarrow` or `20\text{-}30\%` source codes inline.
 */
export function formatLatexDisplayFallback(rawTex: string): string {
  if (!rawTex) return '';
  let s = rawTex.trim();
  if (!s) return '';

  s = s
    .replace(/\\(?:left|right|big|Big|bigg|Bigg)\b/g, '')
    .replace(/\\%/g, '%')
    .replace(/\\\$/g, '$')
    .replace(/\\&/g, '&')
    .replace(/\\_/g, '_')
    .replace(/\\,/g, ' ')
    .replace(/\\;/g, ' ')
    .replace(/\\:/g, ' ')
    .replace(/\\!/g, '');

  s = replaceBracedMacro(
    s,
    ['text', 'mathrm', 'mathbf', 'mathit', 'mathsf', 'textbf', 'textit', 'ce', 'pu', 'operatorname'],
    ([inner]) => inner,
    1
  );

  s = replaceBracedMacro(
    s,
    ['frac', 'dfrac', 'tfrac'],
    ([num, den]) => `${num}/${den}`,
    2
  );

  s = s.replace(/\\([a-zA-Z]+)/g, (full, cmd: string) => {
    if (cmd in DISPLAY_SYMBOL_FALLBACKS) {
      return DISPLAY_SYMBOL_FALLBACKS[cmd];
    }
    return full;
  });

  return s.replace(/\{([^{}]*)\}/g, '$1').replace(/\s+/g, ' ').trim();
}
