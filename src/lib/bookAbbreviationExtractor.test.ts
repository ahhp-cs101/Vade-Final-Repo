import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isAbbreviationPageLikely,
  mergeBookAbbreviationEntries,
  parseAbbreviationLines,
  parseAbbreviationPageRangeInput,
  resolveCandidateAbbreviationPages,
} from './bookAbbreviationExtractor.ts';
import type { TextbookMeta } from '../types/vade.ts';

test('parseAbbreviationLines extracts delimiter, spaced two-column, and multi-column pairs while filtering noise', () => {
  const lines = [
    'List of Abbreviations',
    'ABG: Arterial blood gas',
    'BP   Blood pressure      MAP   Mean arterial pressure',
    'q.d. — once daily',
    'SpO2 = peripheral capillary oxygen saturation',
    'the   and a common sentence that should be skipped',
    '123   page number row',
    'HFpEF   heart failure with preserved ejection fraction (1)',
  ];

  const entries = parseAbbreviationLines(lines, 'pdf_extracted');
  const map = new Map(entries.map((e) => [e.abbr, e]));

  assert.equal(map.get('ABG')?.expansion, 'Arterial blood gas');
  assert.equal(map.get('BP')?.expansion, 'Blood pressure');
  assert.equal(map.get('MAP')?.expansion, 'Mean arterial pressure');
  assert.equal(map.get('q.d.')?.expansion, 'once daily');
  assert.equal(map.get('SpO2')?.expansion, 'peripheral capillary oxygen saturation');
  assert.equal(map.get('HFpEF')?.expansion, 'heart failure with preserved ejection fraction');
  assert.equal(map.has('the'), false);
  assert.equal(map.has('123'), false);
});

test('resolveCandidateAbbreviationPages targets explicit Abbreviation topics before falling back to front/back matter', () => {
  const bookWithSection: TextbookMeta = {
    id: 'b1',
    title: 'Pocket Medicine',
    fileName: 'pm.pdf',
    fileSizeBytes: 1000,
    totalPages: 300,
    addedAt: 1,
    detectionMethod: 'outline',
    coreStartPage: 15,
    coreEndPage: 280,
    unsavedAnnotationCount: 0,
    topics: [
      {
        id: 't1',
        bookId: 'b1',
        title: 'List of Abbreviations and Symbols',
        startPage: 6,
        endPage: 8,
        pageCount: 3,
        depth: 0,
        excluded: true,
        status: 'unread',
        readCount: 0,
      },
      {
        id: 't2',
        bookId: 'b1',
        title: 'Chest Pain',
        startPage: 15,
        endPage: 25,
        pageCount: 11,
        depth: 0,
        excluded: false,
        status: 'unread',
        readCount: 0,
      },
    ],
  };

  assert.deepEqual(resolveCandidateAbbreviationPages(bookWithSection), [6, 7, 8]);

  const bookWithoutSection: TextbookMeta = {
    ...bookWithSection,
    topics: [bookWithSection.topics[1]],
  };
  const fallbackPages = resolveCandidateAbbreviationPages(bookWithoutSection);
  assert.ok(fallbackPages.includes(1));
  assert.ok(fallbackPages.includes(15));
  assert.ok(fallbackPages.includes(300));
});

test('mergeBookAbbreviationEntries adds new abbreviations without clobbering manual overrides', () => {
  const existing = [
    {
      id: 'm1',
      abbr: 'PE',
      expansion: 'physical examination',
      matchCase: true,
      wholeWord: true,
      enabled: false,
      source: 'manual' as const,
    },
    {
      id: 'l1',
      abbr: 'VT',
      expansion: 'tidal volume',
      matchCase: true,
      wholeWord: true,
      enabled: true,
      source: 'pdf_extracted' as const,
    },
  ];

  const incoming = [
    {
      id: 'inc1',
      abbr: 'PE',
      expansion: 'pulmonary embolism',
      matchCase: true,
      wholeWord: true,
      enabled: true,
      source: 'llm_import' as const,
    },
    {
      id: 'inc2',
      abbr: 'VT',
      expansion: 'ventricular tachycardia',
      matchCase: true,
      wholeWord: true,
      enabled: true,
      source: 'llm_import' as const,
    },
    {
      id: 'inc3',
      abbr: 'SvO2',
      expansion: 'mixed venous oxygen saturation',
      matchCase: true,
      wholeWord: true,
      enabled: true,
      source: 'llm_import' as const,
    },
  ];

  const res = mergeBookAbbreviationEntries(existing, incoming, { overwriteSameSource: true });
  assert.equal(res.addedCount, 1);
  assert.equal(res.updatedCount, 1);
  const pe = res.merged.find((e) => e.abbr === 'PE');
  assert.equal(pe?.expansion, 'physical examination');
  assert.equal(pe?.enabled, false);
  const vt = res.merged.find((e) => e.abbr === 'VT');
  assert.equal(vt?.expansion, 'ventricular tachycardia');
});

test('parseAbbreviationLines & isAbbreviationPageLikely reject copyright, dedication, contributors, and TOC lines', () => {
  const copyrightLines = [
    'Shaftesbury Road, Cambridge CB2 8EA, United Kingdom',
    'One Liberty Plaza, 20th Floor, New York, NY 10006, USA',
    'New Delhi 110025, India',
    'First published 2023',
    'Printed in the United Kingdom by TJ Books Limited, Padstow Cornwall',
    'Every effort has been made in preparing this book to provide accurate information',
    'I would like to dedicate this book to my colleagues, men-',
    'Zina Matlyuk and my two children and thank them for',
    'Arizona in Tucson, Ochsner Clinic in New Orleans',
    'Massachusetts General Hospital/Harvard School of',
    'Medicine in Boston, Tulane School of Medicine in New',
    'LSU School of Medicine in New Orleans, and LSU School',
    'List of Contributors x',
    'Intravenous Anesthetics and',
    'Adjunctive Agents 86',
  ];

  assert.equal(isAbbreviationPageLikely(copyrightLines), false);
  assert.deepEqual(parseAbbreviationLines(copyrightLines, 'pdf_extracted'), []);

  const validAbbrPageLines = [
    'Abbreviations',
    'ABG   arterial blood gas      ACh   acetylcholine',
    'aPTT   activated partial thromboplastin time',
    'Hb   hemoglobin',
    'SubQ   subcutaneous',
    'b.i.d.   twice daily',
  ];
  assert.equal(isAbbreviationPageLikely(validAbbrPageLines), true);
  const extracted = parseAbbreviationLines(validAbbrPageLines, 'pdf_extracted');
  const abbrMap = new Map(extracted.map((e) => [e.abbr, e.expansion]));
  assert.equal(abbrMap.get('ABG'), 'arterial blood gas');
  assert.equal(abbrMap.get('ACh'), 'acetylcholine');
  assert.equal(abbrMap.get('aPTT'), 'activated partial thromboplastin time');
  assert.equal(abbrMap.get('Hb'), 'hemoglobin');
  assert.equal(abbrMap.get('SubQ'), 'subcutaneous');
  assert.equal(abbrMap.get('b.i.d.'), 'twice daily');
});

test('handles varied textbook abbreviation headings, running copyright footers, mixed-case tight rows, and deeper front/back pages', () => {
  const spacedHeadingPage = [
    'Cambridge Handbook of Anesthesiology',
    'A B B R E V I A T I O N S   xv',
    'PaO2 partial pressure of arterial oxygen',
    'FiO2   fraction of inspired oxygen',
    'ACEi  angiotensin-converting enzyme inhibitor',
    '5-HT   5-hydroxytryptamine',
    'HbA1c glycated hemoglobin',
    '© Cambridge University Press. All rights reserved.',
  ];

  assert.equal(isAbbreviationPageLikely(spacedHeadingPage), true);
  const parsed = parseAbbreviationLines(spacedHeadingPage, 'pdf_extracted');
  const map = new Map(parsed.map((e) => [e.abbr, e.expansion]));
  assert.equal(map.get('PaO2'), 'partial pressure of arterial oxygen');
  assert.equal(map.get('FiO2'), 'fraction of inspired oxygen');
  assert.equal(map.get('ACEi'), 'angiotensin-converting enzyme inhibitor');
  assert.equal(map.get('5-HT'), '5-hydroxytryptamine');
  assert.equal(map.get('HbA1c'), 'glycated hemoglobin');

  // Two-column clinical checklist pages WITHOUT an Abbreviations heading must NEVER be auto-detected
  const essenceChecklistPage = [
    'Preeclampsia and Eclampsia',
    'CV   Hyperdynamic circulation',
    'RESP   Dyspnea',
    'GI   Chronic blood loss',
    'HEME   Hgb below WHO definition level (see Overview)',
    'RENAL   Chronic renal failure',
    'Preinduction/Induction   • Maintain high PaO2.',
    'UTERUS/   Abruption; hemorrhage',
    'Corrected AG   Calculated AG - {2.5 * (4.0',
    'WBC   with differential, cultures',
  ];
  assert.equal(isAbbreviationPageLikely(essenceChecklistPage), false);
  const filtered = parseAbbreviationLines(essenceChecklistPage, 'pdf_extracted');
  const filteredAbbrs = new Set(filtered.map((e) => e.abbr));
  assert.equal(filteredAbbrs.has('Preinduction/Induction'), false);
  assert.equal(filteredAbbrs.has('UTERUS/'), false);
  assert.equal(filteredAbbrs.has('Corrected AG'), false);
  assert.equal(filteredAbbrs.has('WBC'), false);
  assert.equal(filteredAbbrs.has('HEME'), false);

  // User-selected custom pages bypass the heading gate cleanly
  const customGlossaryLines = [
    'ABG   arterial blood gas',
    'ARDS   acute respiratory distress syndrome',
    'PEEP   positive end-expiratory pressure',
  ];
  assert.equal(isAbbreviationPageLikely(customGlossaryLines, { isUserSelectedPage: true }), true);
  assert.deepEqual(parseAbbreviationPageRangeInput('9-11, 14', 200), [9, 10, 11, 14]);

  // Candidate window covers deeper front matter (beyond 35) and back matter even if a stray chapter topic mentions Abbreviations
  const deepBook: TextbookMeta = {
    id: 'b2',
    title: 'Miller Anesthesia',
    fileName: 'miller.pdf',
    fileSizeBytes: 5000,
    totalPages: 400,
    addedAt: 1,
    detectionMethod: 'outline',
    coreStartPage: 48,
    coreEndPage: 360,
    unsavedAnnotationCount: 0,
    topics: [
      {
        id: 't_mid',
        bookId: 'b2',
        title: 'Common ICU Abbreviations',
        startPage: 210,
        endPage: 210,
        pageCount: 1,
        depth: 1,
        excluded: false,
        status: 'unread',
        readCount: 0,
      },
    ],
  };
  const pages = resolveCandidateAbbreviationPages(deepBook);
  assert.ok(pages.includes(42));
  assert.ok(pages.includes(210));
  assert.ok(pages.includes(365));
});


