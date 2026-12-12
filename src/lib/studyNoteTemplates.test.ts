import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  CLINICAL_NOTE_TEMPLATES,
  applySlashCommandInsertion,
  applyTemplateToNoteContent,
  detectSlashCommandTrigger,
  filterSlashCommands,
} from './studyNoteTemplates';

test('detectSlashCommandTrigger triggers at line start or after whitespace only', () => {
  assert.deepEqual(detectSlashCommandTrigger('/', 1), {
    startIdx: 0,
    endIdx: 1,
    query: '',
  });
  assert.deepEqual(detectSlashCommandTrigger('Hello /warn', 11), {
    startIdx: 6,
    endIdx: 11,
    query: 'warn',
  });
  assert.equal(detectSlashCommandTrigger('https://example.com', 19), null);
  assert.equal(detectSlashCommandTrigger('16 mg/kg', 8), null);
});

test('filterSlashCommands prioritizes prefix matches and finds callout & template presets', () => {
  const warnings = filterSlashCommands('warn');
  assert.ok(warnings.some((c) => c.id === 'callout-warning'));

  const clinical = filterSlashCommands('pearl');
  assert.ok(clinical.some((c) => c.id === 'callout-clinical'));

  const ddx = filterSlashCommands('ddx');
  assert.ok(ddx.some((c) => c.id === 'tpl-differential_dx'));
});

test('applySlashCommandInsertion replaces trigger and honors custom cursorOffset', () => {
  const trigger = detectSlashCommandTrigger('Intro\n/math', 11);
  assert.ok(trigger);
  const mathCmd = filterSlashCommands('math').find((c) => c.id === 'math');
  assert.ok(mathCmd);
  const result = applySlashCommandInsertion('Intro\n/math', trigger, mathCmd);
  assert.equal(result.nextValue, 'Intro\n$$\n\n$$');
  assert.equal(result.nextCursor, 9);
});

test('applyTemplateToNoteContent populates blank notes and appends cleanly on non-empty notes', () => {
  const drug = CLINICAL_NOTE_TEMPLATES.find((t) => t.id === 'drug_monograph');
  assert.ok(drug);

  const blankRes = applyTemplateToNoteContent('', '', [], drug);
  assert.equal(blankRes.replacedBlank, true);
  assert.equal(blankRes.nextTitle, 'Drug Monograph');
  assert.ok(blankRes.nextContent.includes('## Dosing & Kinetics'));
  assert.deepEqual(blankRes.nextTags, ['pharma']);

  const appendRes = applyTemplateToNoteContent('Propofol', 'Induction agent.', ['icu'], drug);
  assert.equal(appendRes.replacedBlank, false);
  assert.equal(appendRes.nextTitle, 'Propofol');
  assert.ok(appendRes.nextContent.startsWith('Induction agent.\n\n## Overview'));
  assert.deepEqual(appendRes.nextTags, ['icu', 'pharma']);
});
