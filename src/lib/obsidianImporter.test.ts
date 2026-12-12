import test from 'node:test';
import assert from 'node:assert/strict';
import { strToU8, zipSync } from 'fflate';
import type { StudyNote, StudyNoteFolder, StudyNotebook } from '../types/vade';
import {
  buildObsidianVaultZipBytes,
  getObsidianFolderPickerCapability,
  isZipFileCandidate,
  parseObsidianFrontmatter,
  planObsidianVaultImport,
  readObsidianFilesFromFileList,
  readObsidianZipBytes,
  readObsidianZipFile,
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
    makeMockFile('raw.bin', 'MedicalVault/Raw/raw.bin', 'binbytes'),
    makeMockFile('diagram.png', 'MedicalVault/Attachments/diagram.png', 'pngbytes'),
    makeMockFile('Shock.md', 'MedicalVault/ICU/Sepsis/Shock.md', '# Shock\nLactate > 2 mmol/L #icu'),
  ]);

  assert.equal(result.vaultName, 'MedicalVault');
  assert.equal(result.skippedHiddenCount, 1);
  assert.equal(result.skippedBinaryCount, 1);
  assert.equal(result.mediaFiles?.length, 1);
  assert.equal(result.mediaFiles?.[0].relativePath, 'Attachments/diagram.png');
  assert.equal(result.mediaFiles?.[0].kind, 'image');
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
    structureMode: 'top_dir_as_notebook',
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
    structureMode: 'top_dir_as_notebook',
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
    structureMode: 'top_dir_as_notebook',
    nowMs: 9000,
  });

  assert.equal(copyPlan.notesToCreate.length, 3);
  assert.ok(copyPlan.notesToCreate.some((n) => n.title === 'Septic Shock (Imported)'));
});

test('planObsidianVaultImport preserves full vault folder hierarchy inside one vault notebook by default without colliding identically named notes across folders', () => {
  const entries: ObsidianVaultFileEntry[] = [
    {
      relativePath: 'Index.md',
      name: 'Index.md',
      content: 'Vault table of contents.',
      lastModified: 1000,
    },
    {
      relativePath: 'Cardiology/Overview.md',
      name: 'Overview.md',
      content: 'Cardiology approach and workup.',
      lastModified: 1100,
    },
    {
      relativePath: 'Cardiology/Arrhythmias/AFib.md',
      name: 'AFib.md',
      content: 'Rate vs rhythm control.',
      lastModified: 1200,
    },
    {
      relativePath: 'Neurology/Overview.md',
      name: 'Overview.md',
      content: 'Neurological exam checklist.',
      lastModified: 1300,
    },
    {
      relativePath: 'ICU/Sepsis/Shock/Hour-1.md',
      name: 'Hour-1.md',
      content: 'Lactate, cultures, antibiotics, fluids.',
      lastModified: 1400,
    },
  ];

  const plan = planObsidianVaultImport({
    entries,
    existingNotebooks: [],
    existingFolders: [],
    existingNotes: [],
    fallbackNotebookName: 'Clinical Vault',
    duplicateResolution: 'skip',
    nowMs: 5000,
  });

  assert.equal(plan.notebooksToCreate.length, 1);
  assert.equal(plan.notebooksToCreate[0].name, 'Clinical Vault');
  assert.equal(plan.skippedDuplicateCount, 0);
  assert.equal(plan.notesToCreate.length, 5);
  assert.equal(plan.previewSummary.folderCount, 6);

  const byName = new Map(plan.foldersToCreate.map((f) => [f.name, f]));
  const cardio = byName.get('Cardiology');
  const arrhythmias = byName.get('Arrhythmias');
  const neuro = byName.get('Neurology');
  const icu = byName.get('ICU');
  const sepsis = byName.get('Sepsis');
  const shock = byName.get('Shock');
  assert.ok(cardio && arrhythmias && neuro && icu && sepsis && shock);
  assert.equal(cardio.parentId, undefined);
  assert.equal(arrhythmias.parentId, cardio.id);
  assert.equal(neuro.parentId, undefined);
  assert.equal(icu.parentId, undefined);
  assert.equal(sepsis.parentId, icu.id);
  assert.equal(shock.parentId, sepsis.id);

  const indexNote = plan.notesToCreate.find((n) => n.title === 'Index');
  const cardioOverview = plan.notesToCreate.find(
    (n) => n.title === 'Overview' && n.folderId === cardio.id
  );
  const neuroOverview = plan.notesToCreate.find(
    (n) => n.title === 'Overview' && n.folderId === neuro.id
  );
  const afibNote = plan.notesToCreate.find((n) => n.title === 'AFib');
  const hour1Note = plan.notesToCreate.find((n) => n.title === 'Hour-1');

  assert.ok(indexNote && !indexNote.folderId);
  assert.ok(cardioOverview);
  assert.ok(neuroOverview);
  assert.equal(afibNote?.folderId, arrhythmias.id);
  assert.equal(hour1Note?.folderId, shock.id);

  // Re-importing the exact same tree in 'skip' mode detects all 5 existing notes at their folder paths
  const reimportPlan = planObsidianVaultImport({
    entries,
    existingNotebooks: plan.notebooksToCreate,
    existingFolders: plan.foldersToCreate,
    existingNotes: plan.notesToCreate,
    fallbackNotebookName: 'Clinical Vault',
    duplicateResolution: 'skip',
    nowMs: 6000,
  });
  assert.equal(reimportPlan.skippedDuplicateCount, 5);
  assert.equal(reimportPlan.notesToCreate.length, 0);
  assert.equal(reimportPlan.foldersToCreate.length, 0);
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

test('getObsidianFolderPickerCapability accurately detects native, iframe, desktop, and mobile web limits', () => {
  assert.equal(getObsidianFolderPickerCapability({ isNativeAndroid: true }), 'native_saf');
  assert.equal(
    getObsidianFolderPickerCapability({
      isNativeAndroid: false,
      hasShowDirectoryPicker: true,
      isCrossOriginIframe: false,
      isMobileBrowser: false,
    }),
    'directory_picker'
  );
  assert.equal(
    getObsidianFolderPickerCapability({
      isNativeAndroid: false,
      hasShowDirectoryPicker: true,
      isCrossOriginIframe: true,
      isMobileBrowser: false,
    }),
    'iframe_blocked'
  );
  assert.equal(
    getObsidianFolderPickerCapability({
      isNativeAndroid: false,
      hasShowDirectoryPicker: false,
      isCrossOriginIframe: false,
      isMobileBrowser: true,
      supportsWebkitDirectory: true,
    }),
    'unsupported_mobile_web'
  );
  assert.equal(
    getObsidianFolderPickerCapability({
      isNativeAndroid: false,
      hasShowDirectoryPicker: false,
      isCrossOriginIframe: false,
      isMobileBrowser: false,
      supportsWebkitDirectory: true,
    }),
    'webkitdirectory'
  );
});

test('readObsidianFilesFromFileList accepts text/markdown MIME files and respects AbortSignal', async () => {
  const mimeOnlyMd = new File(['# Pearl\nCheck potassium first'], 'AndroidDoc123', {
    type: 'text/markdown',
    lastModified: 5555,
  });
  const res = await readObsidianFilesFromFileList([mimeOnlyMd]);
  assert.equal(res.markdownFiles.length, 1);
  assert.equal(res.markdownFiles[0].name, 'AndroidDoc123.md');

  const controller = new AbortController();
  controller.abort();
  await assert.rejects(
    () => readObsidianFilesFromFileList([mimeOnlyMd], { signal: controller.signal }),
    /cancelled/i
  );
});

test('readObsidianZipBytes unpacks nested vaults, strips common root & __MACOSX/.obsidian, and rejects zip-slip', async () => {
  const archive = zipSync({
    'MedVault/.obsidian/app.json': strToU8('{"theme":"dark"}'),
    '__MACOSX/MedVault/._Shock.md': strToU8('appledouble'),
    'MedVault/Raw/unsupported.wasm': new Uint8Array([0, 97, 115, 109]),
    'MedVault/Attachments/ecg.png': new Uint8Array([137, 80, 78, 71]),
    '../evil.md': strToU8('should never extract'),
    'MedVault/Cardiology/Arrhythmias/AFib.md': strToU8('\uFEFF# AFib\nRate vs rhythm control. #cardiology [[Anticoagulation]]'),
    'MedVault/Daily/2026-12-12.md': strToU8('Reviewed sepsis bundle.'),
  });

  const collected = await readObsidianZipBytes(archive, 'MedVault.zip');
  assert.equal(collected.vaultName, 'MedVault');
  assert.equal(collected.skippedHiddenCount, 2);
  assert.equal(collected.skippedBinaryCount, 1);
  assert.equal(collected.mediaFiles?.length, 1);
  assert.equal(collected.mediaFiles?.[0].relativePath, 'Attachments/ecg.png');
  assert.equal(collected.markdownFiles.length, 2);

  const afib = collected.markdownFiles.find((f) => f.name === 'AFib.md');
  assert.ok(afib);
  assert.equal(afib.relativePath, 'Cardiology/Arrhythmias/AFib.md');
  assert.ok(afib.content.startsWith('# AFib'));

  const zipFile = new File([archive], 'MedVault.zip', { type: 'application/zip' });
  const viaFile = await readObsidianZipFile(zipFile);
  assert.equal(viaFile.markdownFiles.length, 2);
  assert.equal(isZipFileCandidate('MedVault.zip'), true);
  assert.equal(isZipFileCandidate('Note.md', 'application/zip'), false);

  await assert.rejects(
    () => readObsidianZipBytes(new Uint8Array([1, 2, 3, 4]), 'broken.zip'),
    /valid, unencrypted \.zip/i
  );
});

test('buildObsidianVaultZipBytes round-trips notebooks, subfolders, duplicate names, and tags back through planObsidianVaultImport', async () => {
  const notebooks: StudyNotebook[] = [
    { id: 'nb_cardio', name: 'Cardiology', color: 'rose', createdAt: 100, updatedAt: 100 },
  ];
  const folders: StudyNoteFolder[] = [
    { id: 'fld_ep', name: 'Electrophysiology', notebookId: 'nb_cardio', createdAt: 100, updatedAt: 100 },
    { id: 'fld_afib', name: 'Atrial', notebookId: 'nb_cardio', parentId: 'fld_ep', createdAt: 100, updatedAt: 100 },
  ];
  const notes: StudyNote[] = [
    {
      id: 'n1',
      title: 'AFib Management',
      content: 'Use [[CHA2DS2-VASc]] score before anticoagulation. #cardio/ep',
      notebookId: 'nb_cardio',
      folderId: 'fld_afib',
      tags: ['cardio/ep'],
      bookCitations: [],
      createdAt: 1000,
      updatedAt: 2000,
    },
    {
      id: 'n2',
      title: 'AFib Management',
      content: 'Second pearl in same folder.',
      notebookId: 'nb_cardio',
      folderId: 'fld_afib',
      tags: [],
      bookCitations: [],
      createdAt: 1000,
      updatedAt: 2000,
    },
  ];

  const built = await buildObsidianVaultZipBytes({
    notes,
    notebooks,
    folders,
    dateStamp: '2026-12-12',
  });
  assert.equal(built.fileName, 'vade-study-vault-2026-12-12.zip');
  assert.equal(built.fileCount, 2);
  assert.equal(built.folderCount, 1);

  const reRead = await readObsidianZipBytes(built.zipBytes, built.fileName);
  assert.equal(reRead.vaultName, 'Vade Study Vault');
  assert.equal(reRead.markdownFiles.length, 2);

  const paths = reRead.markdownFiles.map((f) => f.relativePath).sort();
  assert.deepEqual(paths, [
    'Cardiology/Electrophysiology/Atrial/AFib Management (2).md',
    'Cardiology/Electrophysiology/Atrial/AFib Management.md',
  ]);

  const replan = planObsidianVaultImport({
    entries: reRead.markdownFiles,
    existingNotebooks: [],
    existingFolders: [],
    existingNotes: [],
    fallbackNotebookName: reRead.vaultName,
    duplicateResolution: 'copy',
  });

  assert.equal(replan.notebooksToCreate.length, 1);
  assert.equal(replan.notebooksToCreate[0].name, 'Cardiology');
  assert.equal(replan.foldersToCreate.length, 2);
  assert.equal(replan.notesToCreate.length, 2);
  assert.ok(replan.notesToCreate[0].tags.includes('cardio/ep'));
});

test('Obsidian zip import and buildObsidianVaultZipBytes round-trip note media attachments with relative paths and #page=N fragments', async () => {
  const pngBytes = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const wavBytes = new Uint8Array([82, 73, 70, 70, 36, 0, 0, 0]);
  const pdfBytes = new Uint8Array([37, 80, 68, 70, 45, 49, 46, 52]);

  const archive = zipSync({
    'ClinVault/Attachments/ecg.png': pngBytes,
    'ClinVault/Attachments/murmur.wav': wavBytes,
    'ClinVault/Guidelines/sepsis.pdf': pdfBytes,
    'ClinVault/ICU/Shock.md': strToU8(
      [
        '# Septic Shock',
        '![[ecg.png|420]]',
        '![Heart sound](../Attachments/murmur.wav)',
        '![[sepsis.pdf#page=7]]',
        '![[missing-xr.png]]',
      ].join('\n')
    ),
  });

  const collected = await readObsidianZipBytes(archive, 'ClinVault.zip');
  assert.equal(collected.mediaFiles?.length, 3);
  assert.equal(collected.markdownFiles.length, 1);

  const importPlan = planObsidianVaultImport({
    entries: collected.markdownFiles,
    mediaFiles: collected.mediaFiles,
    existingNotebooks: [],
    existingFolders: [],
    existingNotes: [],
    existingMedia: [],
    fallbackNotebookName: collected.vaultName,
    duplicateResolution: 'skip',
    nowMs: 10_000,
  });

  assert.equal(importPlan.mediaToSave?.length, 3);
  assert.equal(importPlan.previewSummary.attachmentCount, 3);
  assert.equal(importPlan.notesToCreate.length, 1);

  const importedNote = importPlan.notesToCreate[0];
  const ecgMeta = importPlan.mediaToSave!.find((m) => m.meta.fileName === 'ecg.png')?.meta;
  const murmurMeta = importPlan.mediaToSave!.find((m) => m.meta.fileName === 'murmur.wav')?.meta;
  const pdfMeta = importPlan.mediaToSave!.find((m) => m.meta.fileName === 'sepsis.pdf')?.meta;
  assert.ok(ecgMeta && murmurMeta && pdfMeta);

  assert.match(importedNote.content, new RegExp(`!\\[ecg\\.png\\|420\\]\\(vade-media://${ecgMeta.id}\\)`));
  assert.match(importedNote.content, new RegExp(`!\\[Heart sound\\]\\(vade-media://${murmurMeta.id}\\)`));
  assert.match(importedNote.content, new RegExp(`!\\[sepsis\\.pdf\\]\\(vade-media://${pdfMeta.id}#page=7\\)`));
  // Unresolved embeds stay intact for inline missing-media relink UX
  assert.match(importedNote.content, /!\[\[missing-xr\.png\]\]/);

  // Re-importing in 'update_newer' or 'skip' mode reuses existingMedia with matching vaultPath + sizeBytes
  const reusePlan = planObsidianVaultImport({
    entries: collected.markdownFiles,
    mediaFiles: collected.mediaFiles,
    existingNotebooks: importPlan.notebooksToCreate,
    existingFolders: [],
    existingNotes: [],
    existingMedia: importPlan.mediaToSave!.map((item) => item.meta),
    fallbackNotebookName: collected.vaultName,
    duplicateResolution: 'skip',
    nowMs: 11_000,
  });
  assert.equal(reusePlan.mediaToSave?.length, 0);
  assert.match(reusePlan.notesToCreate[0].content, new RegExp(`vade-media://${ecgMeta.id}`));

  // Export back out to .zip and confirm attachments/* + relative links round-trip cleanly
  const mediaBlobsById: Record<string, Blob> = {};
  for (const item of importPlan.mediaToSave!) {
    mediaBlobsById[item.meta.id] = item.blob;
  }

  const exportedZip = await buildObsidianVaultZipBytes({
    notes: [importedNote],
    notebooks: importPlan.notebooksToCreate,
    folders: [],
    noteMediaMeta: importPlan.mediaToSave!.map((item) => item.meta),
    mediaBlobsById,
    dateStamp: '2026-12-12',
  });

  assert.equal(exportedZip.fileCount, 1);
  assert.equal(exportedZip.attachmentCount, 3);

  const reReadExport = await readObsidianZipBytes(exportedZip.zipBytes, exportedZip.fileName);
  assert.equal(reReadExport.markdownFiles.length, 1);
  assert.equal(reReadExport.mediaFiles?.length, 3);
  const exportedMd = reReadExport.markdownFiles[0].content;
  assert.match(exportedMd, /!\[ecg\.png\|420\]\(\.\.\/attachments\/ecg\.png\)/);
  assert.match(exportedMd, /!\[Heart sound\]\(\.\.\/attachments\/murmur\.wav\)/);
  assert.match(exportedMd, /!\[sepsis\.pdf\]\(\.\.\/attachments\/sepsis\.pdf#page=7\)/);

  const roundTripPlan = planObsidianVaultImport({
    entries: reReadExport.markdownFiles,
    mediaFiles: reReadExport.mediaFiles,
    existingNotebooks: [],
    existingFolders: [],
    existingNotes: [],
    fallbackNotebookName: reReadExport.vaultName,
    duplicateResolution: 'copy',
  });
  assert.equal(roundTripPlan.mediaToSave?.length, 3);
  const rtNote = roundTripPlan.notesToCreate[0];
  const rtPdfMeta = roundTripPlan.mediaToSave!.find((m) => m.meta.fileName === 'sepsis.pdf')?.meta;
  assert.ok(rtPdfMeta);
  assert.match(rtNote.content, new RegExp(`vade-media://${rtPdfMeta.id}#page=7`));
});

test('readObsidianZipFile streams >100 MB archives via Blob.slice without reading skipped oversized entries', async () => {
  // Build a valid archive containing stored + deflated notes, UTF-8 names, and a huge binary entry
  const smallArchive = zipSync({
    'ClinVault/.obsidian/workspace.json': strToU8('{"main":{}}'),
    'ClinVault/node_modules/pkg/index.js': strToU8('ignored'),
    'ClinVault/Videos/large_lecture.mp4': [new Uint8Array([0, 1, 2, 3]), { level: 0 }],
    'ClinVault/Cardiology/München ECG.md': [strToU8('# ECG Note\nNormal sinus rhythm.'), { level: 0 }],
    'ClinVault/ICU/Shock Protocol.md': strToU8('# Shock\nGive balanced crystalloid.'),
  });

  // Build a >100 MB archive containing a 120 MB stored video alongside notes to verify
  // readObsidianZipFile streams via Blob.slice() without calling arrayBuffer() on the whole file.
  const hugeMp4 = new Uint8Array(120 * 1024 * 1024);
  const bigArchive = zipSync(
    {
      'ClinVault/.obsidian/cache.json': strToU8('{}'),
      'ClinVault/Videos/lecture_full.mp4': [hugeMp4, { level: 0 }],
      'ClinVault/Cardiology/München ECG.md': [strToU8('# ECG Note\nStored entry.'), { level: 0 }],
      'ClinVault/ICU/Shock Protocol.md': strToU8('# Shock\nDeflated entry.'),
    },
    { level: 6 }
  );
  assert.ok(bigArchive.byteLength > 100 * 1024 * 1024);

  const bigFile = new File([bigArchive], 'LargeVault.zip', { type: 'application/zip' });
  // Spy on arrayBuffer() to guarantee readObsidianZipFile NEVER loads the whole >100 MB file at once
  let fullFileReadCalled = false;
  (bigFile as File & { arrayBuffer: () => Promise<ArrayBuffer> }).arrayBuffer = async () => {
    fullFileReadCalled = true;
    throw new Error('Full-file arrayBuffer() must not be called for sliceable .zip files');
  };

  let progressCalls = 0;
  const streamed = await readObsidianZipFile(bigFile, {
    onProgress: (done, total) => {
      progressCalls += 1;
      assert.ok(done <= total);
    },
  });

  assert.equal(fullFileReadCalled, false);
  assert.ok(progressCalls >= 1);
  assert.equal(streamed.vaultName, 'ClinVault');
  assert.equal(streamed.skippedHiddenCount, 1);
  assert.equal(streamed.skippedErrorCount, 1); // 120 MB mp4 skipped (>25 MB media cap) without crashing
  assert.equal(streamed.markdownFiles.length, 2);
  assert.ok(streamed.markdownFiles.some((f) => f.name === 'München ECG.md'));
  assert.ok(streamed.markdownFiles.some((f) => f.name === 'Shock Protocol.md'));

  // Verify smallArchive stored/hidden parity & invalid zip rejection
  const smallFile = new File([smallArchive], 'SmallVault.zip', { type: 'application/zip' });
  const smallRes = await readObsidianZipFile(smallFile);
  assert.equal(smallRes.skippedHiddenCount, 2);
  assert.equal(smallRes.mediaFiles?.length, 1);

  const brokenFile = new File([new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8])], 'broken.zip');
  await assert.rejects(() => readObsidianZipFile(brokenFile), /valid, unencrypted \.zip/i);
});
