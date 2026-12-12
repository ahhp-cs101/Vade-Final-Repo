import test from 'node:test';
import assert from 'node:assert/strict';
import type {
  StudyNote,
  StudyNoteFolder,
  StudyNotebook,
} from '../types/vade';
import {
  buildFolderTree,
  buildInlineBookCitationMarkdown,
  collectStudyNoteTagStats,
  ensureDailyStudyLogNote,
  exportStudyNoteToMarkdown,
  exportStudyNotesCollectionToMarkdown,
  extractInlineHashtags,
  extractWikilinks,
  filterStudyNotes,
  formatHighlightSnippetForNote,
  formatTextbookCitationMarkdown,
  getDescendantFolderIds,
  getFolderBreadcrumbPath,
  mergeTagsWithInlineContent,
  resolveNoteLinkGraph,
} from './studyNotesVault';
import { searchWorkspace } from './globalSearch';
import {
  mergeVadeBackup,
  parseAndValidateVadeBackup,
  serializeVadeBackup,
} from './backupRestore';

const SAMPLE_NOTEBOOKS: StudyNotebook[] = [
  {
    id: 'nb_icu',
    name: 'ICU Pearls',
    color: 'rose',
    createdAt: 100,
    updatedAt: 100,
  },
  {
    id: 'nb_pharm',
    name: 'Pharmacology',
    color: 'violet',
    createdAt: 110,
    updatedAt: 110,
  },
];

const SAMPLE_FOLDERS: StudyNoteFolder[] = [
  {
    id: 'f_resp',
    notebookId: 'nb_icu',
    name: 'Respiratory',
    createdAt: 100,
    updatedAt: 100,
  },
  {
    id: 'f_ards',
    notebookId: 'nb_icu',
    parentId: 'f_resp',
    name: 'ARDS',
    createdAt: 105,
    updatedAt: 105,
  },
  {
    id: 'f_vent',
    notebookId: 'nb_icu',
    parentId: 'f_ards',
    name: 'Ventilation',
    createdAt: 108,
    updatedAt: 108,
  },
];

const SAMPLE_NOTES: StudyNote[] = [
  {
    id: 'note_peep',
    title: 'PEEP Titration Protocol',
    content: [
      'Target plateau pressure < 30 cmH2O and driving pressure < 15 cmH2O.',
      'Cross-reference [[Prone Positioning]] and [[Recruitment Maneuvers|Recruitment]] during rounds.',
      'Tags: #icu/rounds #Ventilation #red-flag',
    ].join('\n'),
    notebookId: 'nb_icu',
    folderId: 'f_vent',
    tags: ['icu/rounds', 'ventilation', 'red-flag'],
    bookCitations: [
      {
        id: 'cite_1',
        bookId: 'b1',
        bookTitle: 'Miller Anesthesia',
        pageNumber: 412,
        topicId: 't_ards',
        topicTitle: 'Lung Protective Ventilation',
      },
    ],
    pinned: true,
    createdAt: 1000,
    updatedAt: 2000,
  },
  {
    id: 'note_prone',
    title: 'Prone Positioning',
    content: [
      'Prone 16 hours/day when P/F < 150. See [[PEEP Titration Protocol]].',
      'Also review [[Missing Followup Note]].',
      '#icu/rounds #positioning',
    ].join('\n'),
    notebookId: 'nb_icu',
    folderId: 'f_ards',
    tags: ['icu/rounds', 'positioning'],
    bookCitations: [],
    pinned: false,
    createdAt: 1100,
    updatedAt: 1500,
  },
  {
    id: 'note_dex',
    title: 'Dexmedetomidine Infusion',
    content: 'Alpha-2 agonist sedation without respiratory depression. #pharmacology #sedation',
    notebookId: 'nb_pharm',
    tags: ['pharmacology', 'sedation'],
    bookCitations: [],
    pinned: false,
    createdAt: 1200,
    updatedAt: 1800,
  },
];

test('extractInlineHashtags extracts prose tags while ignoring code blocks, inline code, and URL fragments', () => {
  const md = [
    'Review #Airway and #icu/rounds before shift.',
    'Check CSS `#FF00AA` and `inline #ignored-code` safely.',
    'See https://example.org/docs#anchor-fragment for guideline.',
    '```css',
    '.badge { color: #123456; }',
    '#code-block-ignored',
    '```',
    'Duplicate #airway and #Red-Flag!',
  ].join('\n');

  assert.deepEqual(extractInlineHashtags(md), ['airway', 'icu/rounds', 'red-flag']);
  assert.deepEqual(
    mergeTagsWithInlineContent(['custom-tag', '#AIRWAY'], md),
    ['custom-tag', 'airway', 'icu/rounds', 'red-flag']
  );
});

test('extractWikilinks and resolveNoteLinkGraph resolve targets, aliases, and backlink context snippets', () => {
  const links = extractWikilinks(
    'See [[Prone Positioning]] and [[PEEP Titration Protocol|PEEP Guide]] (ignore `[[Code]]`).'
  );
  assert.equal(links.length, 2);
  assert.equal(links[0].target, 'Prone Positioning');
  assert.equal(links[0].label, undefined);
  assert.equal(links[1].target, 'PEEP Titration Protocol');
  assert.equal(links[1].label, 'PEEP Guide');

  const graph = resolveNoteLinkGraph(SAMPLE_NOTES);
  const peepLinks = graph.byNoteId.get('note_peep');
  assert.ok(peepLinks);
  assert.equal(peepLinks.outgoing.length, 2);
  assert.equal(peepLinks.outgoing[0].resolvedNote?.id, 'note_prone');
  assert.equal(peepLinks.outgoing[1].resolvedNote, null);
  assert.equal(peepLinks.backlinks.length, 1);
  assert.equal(peepLinks.backlinks[0].sourceNote.id, 'note_prone');
  assert.ok(
    peepLinks.backlinks[0].snippets.some((s) => s.includes('[[PEEP Titration Protocol]]'))
  );

  const proneLinks = graph.byNoteId.get('note_prone');
  assert.ok(proneLinks);
  assert.equal(proneLinks.backlinks.length, 1);
  assert.equal(proneLinks.backlinks[0].sourceNote.id, 'note_peep');
});

test('nested folder tree, descendant lookup, tag stats, and filtering respect arbitrary depth and pin sorting', () => {
  const descendants = getDescendantFolderIds('f_resp', SAMPLE_FOLDERS);
  assert.deepEqual(Array.from(descendants).sort(), ['f_ards', 'f_resp', 'f_vent']);

  assert.deepEqual(getFolderBreadcrumbPath('f_vent', SAMPLE_FOLDERS), [
    'Respiratory',
    'ARDS',
    'Ventilation',
  ]);

  const tree = buildFolderTree({
    folders: SAMPLE_FOLDERS,
    notes: SAMPLE_NOTES,
    notebookScope: 'nb_icu',
  });
  assert.equal(tree.length, 1);
  assert.equal(tree[0].folder.id, 'f_resp');
  assert.equal(tree[0].directNoteCount, 0);
  assert.equal(tree[0].recursiveNoteCount, 2);
  assert.equal(tree[0].children[0].children[0].folder.id, 'f_vent');
  assert.equal(tree[0].children[0].children[0].directNoteCount, 1);

  const tagStats = collectStudyNoteTagStats(SAMPLE_NOTES);
  assert.equal(tagStats[0].tag, 'icu/rounds');
  assert.equal(tagStats[0].count, 2);

  const respFiltered = filterStudyNotes({
    notes: SAMPLE_NOTES,
    folders: SAMPLE_FOLDERS,
    notebooks: SAMPLE_NOTEBOOKS,
    notebookScope: 'nb_icu',
    folderId: 'f_resp',
  });
  assert.deepEqual(
    respFiltered.map((n) => n.id),
    ['note_peep', 'note_prone']
  );

  const directArdsFiltered = filterStudyNotes({
    notes: SAMPLE_NOTES,
    folders: SAMPLE_FOLDERS,
    notebooks: SAMPLE_NOTEBOOKS,
    notebookScope: 'nb_icu',
    folderId: 'f_ards',
    includeSubfolders: false,
  });
  assert.deepEqual(
    directArdsFiltered.map((n) => n.id),
    ['note_prone']
  );

  const directRootFiltered = filterStudyNotes({
    notes: SAMPLE_NOTES,
    folders: SAMPLE_FOLDERS,
    notebooks: SAMPLE_NOTEBOOKS,
    notebookScope: 'nb_icu',
    folderId: 'all',
    includeSubfolders: false,
  });
  assert.deepEqual(directRootFiltered, []);

  const queryFiltered = filterStudyNotes({
    notes: SAMPLE_NOTES,
    folders: SAMPLE_FOLDERS,
    notebooks: SAMPLE_NOTEBOOKS,
    query: 'miller anesthesia',
  });
  assert.deepEqual(
    queryFiltered.map((n) => n.id),
    ['note_peep']
  );
});

test('ensureDailyStudyLogNote is idempotent for the same date and provisions Daily Study Logs sage notebook', () => {
  const first = ensureDailyStudyLogNote({
    notes: SAMPLE_NOTES,
    notebooks: SAMPLE_NOTEBOOKS,
    dateIso: '2026-12-10',
    nowMs: 5000,
  });
  assert.equal(first.createdNote, true);
  assert.ok(first.createdNotebook);
  assert.equal(first.createdNotebook.name, 'Daily Study Logs');
  assert.equal(first.createdNotebook.color, 'sage');
  assert.equal(first.note.title, '2026-12-10');
  assert.equal(first.note.dailyDateIso, '2026-12-10');
  assert.equal(first.note.isDailyNote, true);

  const second = ensureDailyStudyLogNote({
    notes: [...SAMPLE_NOTES, first.note],
    notebooks: [...SAMPLE_NOTEBOOKS, first.createdNotebook],
    dateIso: '2026-12-10',
    nowMs: 9000,
  });
  assert.equal(second.createdNote, false);
  assert.equal(second.createdNotebook, null);
  assert.equal(second.note.id, first.note.id);
});

test('Obsidian Markdown exports include YAML frontmatter, folder hierarchy, tags, wikilinks, and citations', () => {
  const singleMd = exportStudyNoteToMarkdown(SAMPLE_NOTES[0], {
    notebooks: SAMPLE_NOTEBOOKS,
    folders: SAMPLE_FOLDERS,
  });
  assert.match(singleMd, /^---\n/);
  assert.match(singleMd, /notebook: "ICU Pearls"/);
  assert.match(singleMd, /folder: "Respiratory\/ARDS\/Ventilation"/);
  assert.match(singleMd, /tags: \["icu\/rounds", "ventilation", "red-flag"\]/);
  assert.match(singleMd, /\[\[Prone Positioning\]\]/);
  assert.match(singleMd, /## Textbook Citations/);
  assert.match(singleMd, /Miller Anesthesia.*p\. 412/);

  const collectionMd = exportStudyNotesCollectionToMarkdown(SAMPLE_NOTES, {
    notebooks: SAMPLE_NOTEBOOKS,
    folders: SAMPLE_FOLDERS,
    scopeLabel: 'ICU Pearls',
  });
  assert.match(collectionMd, /note_count: 3/);
  assert.match(collectionMd, /## PEEP Titration Protocol/);
  assert.match(collectionMd, /## Dexmedetomidine Infusion/);
});

test('searchWorkspace indexes standalone study notes under all and notes filters', () => {
  const resultsAll = searchWorkspace({
    query: 'dexmedetomidine',
    books: [],
    annotations: [],
    cards: [],
    studyNotes: SAMPLE_NOTES,
    studyNotebooks: SAMPLE_NOTEBOOKS,
    filter: 'all',
  });
  assert.equal(resultsAll.length, 1);
  assert.equal(resultsAll[0].kind, 'study_note');
  assert.equal(resultsAll[0].noteId, 'note_dex');
  assert.match(resultsAll[0].bookTitle, /Pharmacology/);

  const resultsNotesOnly = searchWorkspace({
    query: '#red-flag',
    books: [],
    annotations: [],
    cards: [],
    studyNotes: SAMPLE_NOTES,
    studyNotebooks: SAMPLE_NOTEBOOKS,
    filter: 'notes',
  });
  assert.equal(resultsNotesOnly.length, 1);
  assert.equal(resultsNotesOnly[0].noteId, 'note_peep');
});

test('backup serialization and mergeVadeBackup round-trip study vault entities with LWW updatedAt and backward compatibility', () => {
  const json = serializeVadeBackup(
    {
      books: [],
      annotations: [],
      cards: [],
      logs: [],
      studyNotebooks: SAMPLE_NOTEBOOKS,
      studyNoteFolders: SAMPLE_FOLDERS,
      studyNotes: SAMPLE_NOTES,
    },
    1_700_000_000_000
  );
  const parsed = parseAndValidateVadeBackup(json);
  assert.equal(parsed.studyNotebooks?.length, 2);
  assert.equal(parsed.studyNoteFolders?.length, 3);
  assert.equal(parsed.studyNotes?.length, 3);

  const merged = mergeVadeBackup(
    {
      books: [],
      annotations: [],
      cards: [],
      logs: [],
      studyNotebooks: SAMPLE_NOTEBOOKS,
      studyNoteFolders: SAMPLE_FOLDERS,
      studyNotes: [
        {
          ...SAMPLE_NOTES[0],
          title: 'PEEP Older Local Title',
          updatedAt: 1500,
        },
      ],
    },
    {
      books: [],
      annotations: [],
      cards: [],
      logs: [],
      studyNotebooks: SAMPLE_NOTEBOOKS,
      studyNoteFolders: SAMPLE_FOLDERS,
      studyNotes: [
        {
          ...SAMPLE_NOTES[0],
          title: 'PEEP Newer Remote Title',
          updatedAt: 3000,
        },
        SAMPLE_NOTES[2],
      ],
    },
    'merge'
  );
  assert.equal(merged.studyNotes?.length, 2);
  const updatedPeep = merged.studyNotes?.find((n) => n.id === 'note_peep');
  assert.equal(updatedPeep?.title, 'PEEP Newer Remote Title');

  // Backward compatibility: legacy backups without studyNotes omit them cleanly and replace clears vault
  const legacyParsed = parseAndValidateVadeBackup(
    JSON.stringify({
      app: 'vade',
      schemaVersion: 1,
      exportedAt: 1_700_000_000_000,
      books: [],
      annotations: [],
      cards: [],
      logs: [],
    })
  );
  assert.equal(legacyParsed.studyNotes, undefined);

  const replacedWithLegacy = mergeVadeBackup(
    {
      books: [],
      annotations: [],
      cards: [],
      logs: [],
      studyNotebooks: SAMPLE_NOTEBOOKS,
      studyNoteFolders: SAMPLE_FOLDERS,
      studyNotes: SAMPLE_NOTES,
    },
    legacyParsed,
    'replace'
  );
  assert.deepEqual(replacedWithLegacy.studyNotes ?? [], []);
  assert.deepEqual(replacedWithLegacy.studyNotebooks ?? [], []);
});

test('buildInlineBookCitationMarkdown and formatHighlightSnippetForNote emit clickable vade-cite links', () => {
  const inlineCite = buildInlineBookCitationMarkdown({
    bookId: 'b_miller',
    bookTitle: 'Miller Anesthesia',
    pageNumber: 412,
    topicId: 't_peep',
    topicTitle: 'PEEP',
  });
  assert.equal(inlineCite, '[Miller Anesthesia · p. 412](vade-cite://b_miller/412?topic=t_peep)');

  const bulletCite = formatTextbookCitationMarkdown({
    id: 'cite_test',
    bookId: 'b_miller',
    bookTitle: 'Miller Anesthesia',
    pageNumber: 412,
    topicId: 't_peep',
    topicTitle: 'PEEP',
  });
  assert.equal(
    bulletCite,
    '> Source: [Miller Anesthesia · p. 412](vade-cite://b_miller/412?topic=t_peep) — PEEP'
  );

  const snippet = formatHighlightSnippetForNote({
    bookId: 'b_miller',
    bookTitle: 'Miller Anesthesia',
    pageNumber: 412,
    topicId: 't_peep',
    topicTitle: 'PEEP',
    excerpt: 'Maintain plateau pressure below 30 cmH2O.',
    noteText: 'Key ARDS ventilation rule.',
  });
  assert.match(snippet, /> Maintain plateau pressure below 30 cmH2O\./);
  assert.match(snippet, /Key ARDS ventilation rule\./);
  assert.match(snippet, /\(vade-cite:\/\/b_miller\/412\?topic=t_peep\)/);
});

test('Obsidian YAML frontmatter tags, comments, embeds, and heading/block wikilinks index cleanly in the study vault', () => {
  const mdWithYaml = [
    '---',
    'tags:',
    '  - Neurology',
    '  - "#icu/seizure"',
    'aliases: [Seizure Management]',
    '---',
    '%% [[Ignored Comment Link]] #ignored-tag %%',
    'Compare ![[Prone Positioning#Indication|Prone Indication]] and [[PEEP Titration Protocol#^peep-rule]].',
    'Jump locally to [[#Indication]] only.',
  ].join('\n');

  const mergedTags = mergeTagsWithInlineContent([], mdWithYaml);
  assert.deepEqual(mergedTags, ['neurology', 'icu/seizure']);

  const links = extractWikilinks(mdWithYaml);
  assert.equal(links.length, 2);
  assert.equal(links[0].embed, true);
  assert.equal(links[0].target, 'Prone Positioning');
  assert.equal(links[0].heading, 'Indication');
  assert.equal(links[0].label, 'Prone Indication');
  assert.equal(links[1].target, 'PEEP Titration Protocol');
  assert.equal(links[1].blockId, 'peep-rule');

  const obsidianNote: StudyNote = {
    id: 'note_obs',
    title: 'Obsidian Test Note',
    content: mdWithYaml + '\n![[ecg_strip.png|300]]\n![[slides.pdf#page=2|Slides]]',
    tags: mergedTags,
    bookCitations: [],
    pinned: false,
    createdAt: 2000,
    updatedAt: 2000,
  };
  assert.equal(extractWikilinks(obsidianNote.content).length, 2);
  const graph = resolveNoteLinkGraph([...SAMPLE_NOTES, obsidianNote]);
  const obsLinks = graph.byNoteId.get('note_obs');
  assert.ok(obsLinks);
  assert.equal(obsLinks.outgoing.length, 2);
  assert.equal(obsLinks.outgoing[0].resolvedNote?.id, 'note_prone');
  assert.equal(obsLinks.outgoing[1].resolvedNote?.id, 'note_peep');
});


