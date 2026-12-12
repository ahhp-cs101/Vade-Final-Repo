import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { StudyNote, StudyNoteFolder, StudyNotebook } from '../types/vade';
import {
  STUDY_VAULT_BOOK_ID,
  buildStudyVaultIndexPlan,
  extractTagFilterFromQuery,
  formatStudyNoteForSearchIndex,
  stripMarkdownForIndex,
} from './vaultSearchIndex';

const NOTEBOOKS: StudyNotebook[] = [
  { id: 'nb_icu', name: 'ICU Pearls', color: 'amber', createdAt: 1, updatedAt: 1 },
];

const FOLDERS: StudyNoteFolder[] = [
  { id: 'f_airway', name: 'Airway', notebookId: 'nb_icu', createdAt: 1, updatedAt: 1 },
  {
    id: 'f_rsi',
    name: 'RSI Protocols',
    notebookId: 'nb_icu',
    parentId: 'f_airway',
    createdAt: 1,
    updatedAt: 1,
  },
];

function makeNote(overrides: Partial<StudyNote>): StudyNote {
  return {
    id: 'n1',
    title: 'Sugammadex Reversal',
    content: 'Use **16 mg/kg** for immediate reversal.\n> [!clinical] Check renal clearance\n[[Rocuronium]] #pharma',
    notebookId: 'nb_icu',
    folderId: 'f_rsi',
    tags: ['anesthesia'],
    bookCitations: [
      {
        id: 'c1',
        bookId: 'b1',
        bookTitle: 'Miller Anesthesia',
        pageNumber: 412,
        topicTitle: 'Neuromuscular Blockade',
      },
    ],
    createdAt: 100,
    updatedAt: 200,
    ...overrides,
  };
}

test('stripMarkdownForIndex strips formatting while preserving clinical terms', () => {
  const raw =
    '---\ntags: [icu]\n---\n## Rapid Sequence\n> [!warning] Watch [[Hyperkalemia|High K+]]\n- [ ] Check **potassium** & `ECG`\n![[airway-diagram.png|Larynx View]]\n[Guidelines](https://example.org)';
  const stripped = stripMarkdownForIndex(raw);
  assert.ok(stripped.includes('Rapid Sequence'));
  assert.ok(stripped.includes('warning Watch Hyperkalemia High K+'));
  assert.ok(stripped.includes('potassium'));
  assert.ok(stripped.includes('ECG'));
  assert.ok(stripped.includes('Larynx View'));
  assert.ok(stripped.includes('Guidelines'));
  assert.ok(!stripped.includes('https://example.org'));
  assert.ok(!stripped.includes('[!warning]'));
});

test('formatStudyNoteForSearchIndex places title, tags, breadcrumb, and citations at top', () => {
  const formatted = formatStudyNoteForSearchIndex(
    makeNote({}),
    'ICU Pearls',
    'Airway / RSI Protocols'
  );
  const lines = formatted.split('\n');
  assert.equal(lines[0], 'Sugammadex Reversal');
  assert.ok(lines[1].includes('#anesthesia'));
  assert.ok(lines[1].includes('#pharma'));
  assert.ok(lines[2].includes('ICU Pearls / Airway / RSI Protocols'));
  assert.ok(lines[3].includes('Miller Anesthesia'));
  assert.ok(formatted.includes('16 mg/kg'));
});

test('buildStudyVaultIndexPlan incrementally updates only changed notes and tracks deleted slots', () => {
  const n1 = makeNote({ id: 'n1', title: 'Sugammadex' });
  const n2 = makeNote({ id: 'n2', title: 'Dantrolene', content: '2.5 mg/kg IV for malignant hyperthermia' });

  const plan1 = buildStudyVaultIndexPlan([n1, n2], NOTEBOOKS, FOLDERS, null, 1000);
  assert.equal(plan1.changedCount, 2);
  assert.equal(plan1.deletedSlotPages.length, 0);
  assert.equal(plan1.changedEntries[0].bookId, STUDY_VAULT_BOOK_ID);
  const slot1 = plan1.nextMap.slotsByNoteId.n1.slotPage;
  const slot2 = plan1.nextMap.slotsByNoteId.n2.slotPage;
  assert.notEqual(slot1, slot2);
  assert.equal(plan1.nextMap.noteIdBySlotPage[slot1], 'n1');

  // Unchanged second pass produces 0 writes
  const plan2 = buildStudyVaultIndexPlan([n1, n2], NOTEBOOKS, FOLDERS, plan1.nextMap, 2000);
  assert.equal(plan2.changedCount, 0);
  assert.equal(plan2.removedCount, 0);
  assert.equal(plan2.needsFullRebuild, false);

  // Updating n1 only re-indexes n1 and keeps slot1 stable
  const n1Updated = { ...n1, content: `${n1.content}\nAvoid underdosing.` };
  const plan3 = buildStudyVaultIndexPlan([n1Updated, n2], NOTEBOOKS, FOLDERS, plan2.nextMap, 3000);
  assert.equal(plan3.changedCount, 1);
  assert.equal(plan3.changedEntries[0].pageNumber, slot1);
  assert.equal(plan3.needsFullRebuild, false);

  // Deleting n2 marks slot2 deleted and triggers full rebuild for inverted index cleanup
  const plan4 = buildStudyVaultIndexPlan([n1Updated], NOTEBOOKS, FOLDERS, plan3.nextMap, 4000);
  assert.equal(plan4.removedCount, 1);
  assert.deepEqual(plan4.deletedSlotPages, [slot2]);
  assert.equal(plan4.needsFullRebuild, true);
});

test('extractTagFilterFromQuery separates #tag tokens and free text', () => {
  assert.deepEqual(extractTagFilterFromQuery('#pharma airway #ICU edema'), {
    tags: ['pharma', 'icu'],
    textQuery: 'airway edema',
  });
  assert.deepEqual(extractTagFilterFromQuery('#airway'), {
    tags: ['airway'],
    textQuery: '',
  });
  assert.deepEqual(extractTagFilterFromQuery('malignant hyperthermia'), {
    tags: [],
    textQuery: 'malignant hyperthermia',
  });
});
