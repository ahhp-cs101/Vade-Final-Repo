export interface ClinicalNoteTemplate {
  id: string;
  label: string;
  shortDesc: string;
  defaultTitle: string;
  defaultTags: string[];
  body: string;
}

export interface CalloutPreset {
  id: 'note' | 'clinical' | 'tip' | 'warning' | 'question' | 'failure' | 'abstract' | 'success' | 'example';
  label: string;
  defaultHeading: string;
  syntax: string;
}

export interface SlashCommandTrigger {
  startIdx: number;
  endIdx: number;
  query: string;
}

export interface SlashCommandItem {
  id: string;
  label: string;
  sublabel: string;
  keywords: string[];
  kind: 'block' | 'callout' | 'template' | 'wikilink';
  insertText: string;
  cursorOffset?: number;
  templateId?: string;
}

export const CLINICAL_NOTE_TEMPLATES: readonly ClinicalNoteTemplate[] = [
  {
    id: 'drug_monograph',
    label: 'Drug Monograph',
    shortDesc: 'Class, mechanism, dosing, pearls & contraindications',
    defaultTitle: 'Drug Monograph',
    defaultTags: ['pharma'],
    body: [
      '## Overview',
      '- **Class:** ',
      '- **Mechanism:** ',
      '- **Key Indications:** ',
      '',
      '## Dosing & Kinetics',
      '| Parameter | Value |',
      '| --- | --- |',
      '| Adult Dose | |',
      '| Onset / Peak | |',
      '| Elimination / Half-life | |',
      '',
      '> [!clinical] Bedside Pearl',
      '> Key titration note or organ-failure adjustment.',
      '',
      '> [!warning] Contraindications & Hazards',
      '> Major adverse effects, drug interactions, or rescue antidote.',
      '',
      '## Monitoring',
      '- [ ] Baseline labs / ECG',
      '- [ ] Target clinical endpoint',
    ].join('\n'),
  },
  {
    id: 'case_report',
    label: 'Case / Morning Report',
    shortDesc: 'Presentation, vitals, DDx, workup & clinical takeaway',
    defaultTitle: 'Case Report',
    defaultTags: ['case', 'rounds'],
    body: [
      '## Presentation',
      '- **Chief Complaint:** ',
      '- **Age / Sex / PMH:** ',
      '- **Vitals:** BP / HR / RR / SpO2 / Temp',
      '',
      '## Key Findings',
      '- **Exam:** ',
      '- **Labs / Imaging:** ',
      '',
      '## Assessment & Differential',
      '1. **Most Likely:** ',
      '2. **Must-Not-Miss:** ',
      '3. **Alternative:** ',
      '',
      '## Plan & Action Items',
      '- [ ] Stabilization / initial orders',
      '- [ ] Confirmatory test',
      '',
      '> [!tip] Takeaway Pearl',
      '> One clinical rule to remember from this case.',
    ].join('\n'),
  },
  {
    id: 'differential_dx',
    label: 'Differential Diagnosis',
    shortDesc: 'Structured matrix comparing etiology, red flags & first test',
    defaultTitle: 'Differential Diagnosis',
    defaultTags: ['ddx'],
    body: [
      '## Clinical Syndrome',
      'Trigger symptom / abnormality: ',
      '',
      '## Must-Not-Miss Diagnoses',
      '| Diagnosis | Key Clue / Red Flag | First Test | Immediate Action |',
      '| --- | --- | --- | --- |',
      '| | | | |',
      '| | | | |',
      '| | | | |',
      '',
      '## Categorized Framework',
      '- **Vascular / Cardiac:** ',
      '- **Infectious / Inflammatory:** ',
      '- **Toxic / Metabolic:** ',
      '- **Structural / Mechanical:** ',
      '',
      '> [!question] Board / Pimping Prompt',
      '> What single bedside finding separates the top two mimics?',
    ].join('\n'),
  },
  {
    id: 'daily_study_log',
    label: 'Daily Study Log',
    shortDesc: 'Focus goals, textbook pages, pearls & open questions',
    defaultTitle: 'Daily Study Log',
    defaultTags: ['daily'],
    body: [
      '## Today’s Focus',
      '- [ ] Primary chapter / topic',
      '- [ ] Due spaced-recall cards',
      '',
      '## High-Yield Pearls',
      '- ',
      '',
      '## Open Questions to Look Up',
      '- [ ] ',
      '',
      '> [!note] End-of-Day Reflection',
      '> One weak concept to revisit tomorrow.',
    ].join('\n'),
  },
];

export const CALLOUT_PRESETS: readonly CalloutPreset[] = [
  {
    id: 'note',
    label: 'Note',
    defaultHeading: 'Clinical Note',
    syntax: '> [!note] Clinical Note\n> ',
  },
  {
    id: 'clinical',
    label: 'Clinical Pearl',
    defaultHeading: 'Clinical Pearl',
    syntax: '> [!clinical] Clinical Pearl\n> ',
  },
  {
    id: 'tip',
    label: 'Tip',
    defaultHeading: 'Bedside Tip',
    syntax: '> [!tip] Bedside Tip\n> ',
  },
  {
    id: 'warning',
    label: 'Warning',
    defaultHeading: 'Safety Warning',
    syntax: '> [!warning] Safety Warning\n> ',
  },
  {
    id: 'question',
    label: 'Question',
    defaultHeading: 'Check Yourself',
    syntax: '> [!question] Check Yourself\n> ',
  },
  {
    id: 'failure',
    label: 'Pitfall',
    defaultHeading: 'Common Pitfall',
    syntax: '> [!failure] Common Pitfall\n> ',
  },
  {
    id: 'abstract',
    label: 'Summary',
    defaultHeading: 'Key Summary',
    syntax: '> [!abstract] Key Summary\n> ',
  },
  {
    id: 'success',
    label: 'Goal / Target',
    defaultHeading: 'Clinical Target',
    syntax: '> [!success] Clinical Target\n> ',
  },
  {
    id: 'example',
    label: 'Example',
    defaultHeading: 'Worked Example',
    syntax: '> [!example] Worked Example\n> ',
  },
];

export const SLASH_COMMAND_CATALOG: readonly SlashCommandItem[] = [
  {
    id: 'h1',
    label: 'Heading 1',
    sublabel: '# Title',
    keywords: ['h1', 'heading', 'title'],
    kind: 'block',
    insertText: '# ',
  },
  {
    id: 'h2',
    label: 'Heading 2',
    sublabel: '## Section',
    keywords: ['h2', 'heading', 'section'],
    kind: 'block',
    insertText: '## ',
  },
  {
    id: 'h3',
    label: 'Heading 3',
    sublabel: '### Subsection',
    keywords: ['h3', 'heading', 'subsection'],
    kind: 'block',
    insertText: '### ',
  },
  {
    id: 'checklist',
    label: 'Checklist',
    sublabel: '- [ ] Task',
    keywords: ['todo', 'task', 'check', 'checklist'],
    kind: 'block',
    insertText: '- [ ] ',
  },
  {
    id: 'numbered-list',
    label: 'Numbered List',
    sublabel: '1. Step',
    keywords: ['numbered', 'ordered', 'ol', 'steps'],
    kind: 'block',
    insertText: '1. ',
  },
  {
    id: 'table',
    label: 'Table',
    sublabel: '3-column table',
    keywords: ['table', 'matrix', 'grid'],
    kind: 'block',
    insertText: '| Column 1 | Column 2 | Column 3 |\n| --- | --- | --- |\n| | | |',
    cursorOffset: 2,
  },
  {
    id: 'callout-note',
    label: 'Callout: Note',
    sublabel: '[!note]',
    keywords: ['callout', 'note', 'box'],
    kind: 'callout',
    insertText: '> [!note] Clinical Note\n> ',
  },
  {
    id: 'callout-clinical',
    label: 'Callout: Clinical Pearl',
    sublabel: '[!clinical]',
    keywords: ['callout', 'clinical', 'pearl'],
    kind: 'callout',
    insertText: '> [!clinical] Clinical Pearl\n> ',
  },
  {
    id: 'callout-tip',
    label: 'Callout: Tip',
    sublabel: '[!tip]',
    keywords: ['callout', 'tip', 'hint'],
    kind: 'callout',
    insertText: '> [!tip] Bedside Tip\n> ',
  },
  {
    id: 'callout-warning',
    label: 'Callout: Warning',
    sublabel: '[!warning]',
    keywords: ['callout', 'warning', 'caution', 'alert', 'hazard'],
    kind: 'callout',
    insertText: '> [!warning] Safety Warning\n> ',
  },
  {
    id: 'callout-question',
    label: 'Callout: Question',
    sublabel: '[!question]',
    keywords: ['callout', 'question', 'faq', 'quiz'],
    kind: 'callout',
    insertText: '> [!question] Check Yourself\n> ',
  },
  {
    id: 'callout-failure',
    label: 'Callout: Pitfall',
    sublabel: '[!failure]',
    keywords: ['callout', 'failure', 'pitfall', 'error', 'mistake'],
    kind: 'callout',
    insertText: '> [!failure] Common Pitfall\n> ',
  },
  {
    id: 'math',
    label: 'Math Block',
    sublabel: '$$ formula $$',
    keywords: ['math', 'equation', 'latex', 'formula'],
    kind: 'block',
    insertText: '$$\n\n$$',
    cursorOffset: 3,
  },
  {
    id: 'code',
    label: 'Code Block',
    sublabel: '``` snippet ```',
    keywords: ['code', 'snippet', 'mono'],
    kind: 'block',
    insertText: '```\n\n```',
    cursorOffset: 4,
  },
  {
    id: 'divider',
    label: 'Divider',
    sublabel: '---',
    keywords: ['hr', 'divider', 'line', 'rule'],
    kind: 'block',
    insertText: '---\n',
  },
  {
    id: 'wikilink',
    label: 'Link Note',
    sublabel: '[[Note]]',
    keywords: ['link', 'wikilink', 'note'],
    kind: 'wikilink',
    insertText: '[[',
  },
  ...CLINICAL_NOTE_TEMPLATES.map<SlashCommandItem>((tpl) => ({
    id: `tpl-${tpl.id}`,
    label: `Template: ${tpl.label}`,
    sublabel: tpl.defaultTags.map((t) => `#${t}`).join(' '),
    keywords: ['template', tpl.label.toLowerCase(), ...tpl.defaultTags],
    kind: 'template',
    insertText: tpl.body,
    templateId: tpl.id,
  })),
];

/**
 * Detects an active `/` slash command at the start of a line or immediately after whitespace.
 * Avoids triggering inside URLs (`https://`), file paths (`a/b`), or fractions (`16 mg/kg`).
 */
export function detectSlashCommandTrigger(
  text: string,
  cursorPos: number
): SlashCommandTrigger | null {
  const safeCursor = Math.max(0, Math.min(text.length, cursorPos));
  const before = text.slice(0, safeCursor);
  const lastNewline = before.lastIndexOf('\n');
  const currentLineBefore = before.slice(lastNewline + 1);

  const match = currentLineBefore.match(/(^|\s)\/([a-zA-Z0-9_-]{0,24})$/);
  if (!match) return null;

  const query = match[2] ?? '';
  const slashIdxInLine = currentLineBefore.length - query.length - 1;
  const startIdx = lastNewline + 1 + slashIdxInLine;
  return {
    startIdx,
    endIdx: safeCursor,
    query,
  };
}

export function filterSlashCommands(query: string, limit = 10): SlashCommandItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return SLASH_COMMAND_CATALOG.slice(0, limit);
  const exactPrefix: SlashCommandItem[] = [];
  const fuzzyContains: SlashCommandItem[] = [];

  for (const item of SLASH_COMMAND_CATALOG) {
    const labelLower = item.label.toLowerCase();
    const matchPrefix =
      labelLower.startsWith(q) || item.keywords.some((kw) => kw.startsWith(q));
    const matchContains =
      labelLower.includes(q) ||
      item.sublabel.toLowerCase().includes(q) ||
      item.keywords.some((kw) => kw.includes(q));
    if (matchPrefix) exactPrefix.push(item);
    else if (matchContains) fuzzyContains.push(item);
  }
  return [...exactPrefix, ...fuzzyContains].slice(0, limit);
}

export function applySlashCommandInsertion(
  text: string,
  trigger: SlashCommandTrigger,
  command: SlashCommandItem
): { nextValue: string; nextCursor: number } {
  const before = text.slice(0, trigger.startIdx);
  const after = text.slice(trigger.endIdx);
  const nextValue = before + command.insertText + after;
  const offset =
    typeof command.cursorOffset === 'number' ? command.cursorOffset : command.insertText.length;
  return {
    nextValue,
    nextCursor: trigger.startIdx + offset,
  };
}

/**
 * Inserts a clinical note template cleanly — replacing blank content (and optionally
 * suggesting the template's default title/tags when the note is untitled/empty).
 */
export function applyTemplateToNoteContent(
  currentTitle: string,
  currentContent: string,
  currentTags: string[],
  template: ClinicalNoteTemplate
): {
  nextTitle: string;
  nextContent: string;
  nextTags: string[];
  replacedBlank: boolean;
} {
  const isBlankBody = currentContent.trim().length === 0;
  const isDefaultTitle =
    currentTitle.trim().length === 0 || currentTitle.trim().toLowerCase() === 'untitled note';

  const mergedTags = Array.from(new Set([...currentTags, ...template.defaultTags]));
  if (isBlankBody) {
    return {
      nextTitle: isDefaultTitle ? template.defaultTitle : currentTitle,
      nextContent: template.body,
      nextTags: mergedTags,
      replacedBlank: true,
    };
  }
  return {
    nextTitle: currentTitle,
    nextContent: `${currentContent.trimEnd()}\n\n${template.body}\n`,
    nextTags: mergedTags,
    replacedBlank: false,
  };
}
