import test from 'node:test';
import assert from 'node:assert/strict';
import type { StudyNote, StudyNoteFolder, StudyNotebook } from '../types/vade';
import {
  parseObsidianFrontmatter,
  planObsidianVaultImport,
  readObsidianFilesFromFileList,
  type ObsidianVaultFileEntry,
} from './obsidianImporter';

test('parseObsidianFrontmatter parses YAML scalars, inline & bullet tags/aliases, and strips BOM/CRLF', () => {
  const raw = [
    '\uFEFF---',
    'title: "Malignant Hyperthermia Crisis"',
    'date: 2026-12-09T09:15:00Z',
    'notebook: ICU Pearls',
    'folder: Emergencies/Airway',
    'pinned: true',
    'tags:',
    '  - #red-flag',
    '  - "Pharmacology"',
    'aliases: [MH, "RYR1 Crisis"]',
    '---',
    '# Malignant Hyperthermia Crisis',
    'Administer [[Dantrolene]] 2.5 mg/kg IV immediately. #icu/crisis',
  ].join('\r\n');

  const parsed = parseObsidianFrontmatter(raw);
  assert.equal(parsed.title, 'Malignant Hyperthermia Crisis');
  assert.equal(parsed.dateIso, '2026-12-09');
  assert.equal(parsed.notebookName, 'ICU Pearls');
  assert.equal(parsed.folderPath, 'Emergencies/Airway');
  assert.equal(parsed.pinned, true);
  assert.deepEqual(parsed.tags, ['red-flag', 'pharmacology']);
  assert.deepEqual(parsed.aliases, ['MH', 'RYR1 Crisis']);
  assert.ok(parsed.body.startsWith('# Malignant Hyperthermia Crisis'));
});

test('readObsidianFilesFromFileList strips outer vault name and counts hidden/binary files', async () => {
  const makeMockFile = (name: string, relPath: string, content: string, lastModified = 1000) => {
    const file = new File([content], name, { type: 'text/markdown', lastModified });
    Object.defineProperty(file, 'webkitRelativePath', {
      value: relPath,
      configurable: true,
    });
    return file;
  };

  const result = await readObsidianFilesFromFileList([
    makeMockFile('app.json', 'MedicalVault/.obsidian/app.json', '{}'),
    makeMockFile('diagram.png', 'MedicalVault/Attachments/diagram.png', 'pngbytes'),
    makeMockFile('Shock.md', 'MedicalVault/ICU/Sepsis/Shock.md', '# Shock\nLactate > 2 mmol/L #icu'),
  ]);

  assert.equal(result.vaultName, 'MedicalVault');
  assert.equal(result.skippedHiddenCount, 1);
  assert.equal(result.skippedBinaryCount, 1);
  assert.equal(result.markdownFiles.length, 1);
  assert.equal(result.markdownFiles[0].relativePath, 'ICU/Sepsis/Shock.md');
});

test('planObsidianVaultImport maps folders to Notebooks + nested folders, preserves wikilinks/tags, and handles duplicate modes', () => {
  const existingNotebooks: StudyNotebook[] = [
    { id: 'nb_icu', name: 'ICU', color: 'rose', createdAt: 100, updatedAt: 100 },
  ];
  const existingFolders: StudyNoteFolder[] = [
    { id: 'fld_sepsis', notebookId: 'nb_icu', name: 'Sepsis', createdAt: 100, updatedAt: 100 },
  ];
  const existingNotes: StudyNote[] = [
    {
      id: 'note_shock',
      title: 'Septic Shock',
      content: 'Old local content',
      notebookId: 'nb_icu',
      folderId: 'fld_sepsis',
      tags: ['sepsis'],
      bookCitations: [],
      createdAt: 1000,
      updatedAt: 2000,
    },
  ];

  const entries: ObsidianVaultFileEntry[] = [
    {
      relativePath: '.obsidian/workspace.json',
      name: 'workspace.json',
      content: '{}',
      lastModified: 3000,
    },
    {
      relativePath: 'ICU/Sepsis/Shock Bundles/Hour-1 Bundle.md',
      name: 'Hour-1 Bundle.md',
      content: '# Hour-1 Bundle\nMeasure lactate, obtain blood cultures, give broad-spectrum Abx. #icu/sepsis [[Septic Shock]]',
      lastModified: 4000,
    },
    {
      relativePath: 'ICU/Sepsis/Septic Shock.md',
      name: 'Septic Shock.md',
      content: 'Updated norepinephrine first-line vasopressor target MAP >= 65. #vasopressors',
      lastModified: 5000,
    },
    {
      relativePath: '2026-12-10.md',
      name: '2026-12-10.md',
      content: 'Reviewed airway checklist today.',
      lastModified: 4500,
    },
  ];

  // Mode 1: skip duplicates
  const skipPlan = planObsidianVaultImport({
    entries,
    existingNotebooks,
    existingFolders,
    existingNotes,
    fallbackNotebookName: 'My Vault',
    duplicateResolution: 'skip',
    nowMs: 9000,
  });

  assert.equal(skipPlan.skippedDuplicateCount, 1);
  assert.equal(skipPlan.notesToCreate.length, 2);
  assert.equal(skipPlan.notesToUpdate.length, 0);
  // Hour-1 Bundle created a new nested folder 'Shock Bundles' under 'Sepsis', plus 'My Vault' notebook for root file
  assert.equal(skipPlan.notebooksToCreate.length, 1);
  assert.equal(skipPlan.notebooksToCreate[0].name, 'My Vault');
  assert.equal(skipPlan.foldersToCreate.length, 1);
  assert.equal(skipPlan.foldersToCreate[0].parentId, 'fld_sepsis');
  assert.equal(skipPlan.foldersToCreate[0].name, 'Shock Bundles');

  const bundleNote = skipPlan.notesToCreate.find((n) => n.title === 'Hour-1 Bundle');
  assert.ok(bundleNote);
  assert.equal(bundleNote.folderId, skipPlan.foldersToCreate[0].id);
  assert.ok(!bundleNote.content.startsWith('# Hour-1 Bundle'));
  assert.ok(bundleNote.tags.includes('icu/sepsis'));

  const dailyImported = skipPlan.notesToCreate.find((n) => n.title === '2026-12-10');
  assert.ok(dailyImported);
  assert.equal(dailyImported.isDailyNote, true);
  assert.equal(dailyImported.dailyDateIso, '2026-12-10');

  // Mode 2: update_newer overwrites older local note when imported file is newer
  const updatePlan = planObsidianVaultImport({
    entries,
    existingNotebooks,
    existingFolders,
    existingNotes,
    fallbackNotebookName: 'My Vault',
    duplicateResolution: 'update_newer',
    nowMs: 9000,
  });

  assert.equal(updatePlan.skippedDuplicateCount, 0);
  assert.equal(updatePlan.notesToUpdate.length, 1);
  assert.equal(updatePlan.notesToUpdate[0].id, 'note_shock');
  assert.match(updatePlan.notesToUpdate[0].content, /norepinephrine/);
  assert.ok(updatePlan.notesToUpdate[0].tags.includes('sepsis'));
  assert.ok(updatePlan.notesToUpdate[0].tags.includes('vasopressors'));

  // Mode 3: copy appends (Imported) without clobbering existing note
  const copyPlan = planObsidianVaultImport({
    entries,
    existingNotebooks,
    existingFolders,
    existingNotes,
    fallbackNotebookName: 'My Vault',
    duplicateResolution: 'copy',
    nowMs: 9000,
  });

  assert.equal(copyPlan.notesToCreate.length, 3);
  assert.ok(copyPlan.notesToCreate.some((n) => n.title === 'Septic Shock (Imported)'));
});

test('readObsidianFilesFromFileList tolerates stalled streams, oversized notes, and reports progress without hanging', async () => {
  const validFile = new File(['\uFEFF# Airway\nRSI steps'], 'Airway.md', {
    type: 'text/markdown',
    lastModified: 1234,
  });
  Object.defineProperty(validFile, 'webkitRelativePath', {
    value: 'VaultRoot/Airway/Airway.md',
    configurable: true,
  });

  const oversizedFile = new File(['x'.repeat(256)], 'TooBig.md', {
    type: 'text/markdown',
    lastModified: 2000,
  });
  Object.defineProperty(oversizedFile, 'webkitRelativePath', {
    value: 'VaultRoot/TooBig.md',
    configurable: true,
  });

  // Simulate an Android OEM content:// stream whose File.text() promise never settles
  const hungFile = new File(['ignored'], 'HungUri.md', {
    type: 'text/markdown',
    lastModified: 3000,
  });
  Object.defineProperty(hungFile, 'webkitRelativePath', {
    value: 'VaultRoot/HungUri.md',
    configurable: true,
  });
  Object.defineProperty(hungFile, 'text', {
    value: () => new Promise<string>(() => {}),
    configurable: true,
  });

  const progressUpdates: Array<[number, number]> = [];
  const result = await readObsidianFilesFromFileList(
    [oversizedFile, hungFile, validFile],
    {
      maxFileBytes: 128,
      timeoutMs: 25,
      onProgress: (processed, total) => {
        progressUpdates.push([processed, total]);
      },
    }
  );

  assert.equal(result.vaultName, 'VaultRoot');
  assert.equal(result.skippedErrorCount, 2);
  assert.equal(result.markdownFiles.length, 1);
  assert.equal(result.markdownFiles[0].relativePath, 'Airway/Airway.md');
  assert.equal(result.markdownFiles[0].content, '# Airway\nRSI steps');
  assert.ok(progressUpdates.length >= 1);
  assert.deepEqual(progressUpdates[progressUpdates.length - 1], [3, 3]);
});

