import {
  createBookAbbreviationId,
  inferAbbreviationMatchCase,
  mergeBookAbbreviationEntries,
} from './bookAbbreviationExtractor';
import { isActiveStudyTopic } from './topicEngine';
import type {
  BookAbbreviationEntry,
  BookBibliographicInfo,
  TextbookMeta,
  TopicSection,
  TopicSubSection,
} from '../types/vade';

export const ENRICHMENT_SCHEMA_ID = 'vade-book-enrichment/v1' as const;

export type LlmPromptMode = 'full_pdf' | 'toc_and_online';
export type EnrichmentMergeMode = 'enrich' | 'replace';

export interface EnrichmentSubtopicInput {
  title: string;
  startPage: number;
  endPage: number;
}

export interface EnrichmentTopicInput {
  existingTopicId?: string;
  title: string;
  chapterTitle?: string;
  startPage: number;
  endPage: number;
  excluded?: boolean;
  subject?: string;
  summary?: string;
  keyConcepts?: string[];
  rotationTags?: string[];
  subtopics?: EnrichmentSubtopicInput[];
}

export interface EnrichmentAbbreviationInput {
  abbr: string;
  expansion: string;
  matchCase?: boolean;
  wholeWord?: boolean;
  context?: string;
}

export interface VadeBookEnrichmentPayload {
  schema: typeof ENRICHMENT_SCHEMA_ID;
  book: {
    title?: string;
    authors?: string[];
    edition?: string;
    publisher?: string;
    publishYear?: number;
    isbn?: string;
    overview?: string;
    clinicalScope?: string;
    subjects?: string[];
    rotationTags?: string[];
  };
  pageMapping: {
    pageNumberType: 'pdf' | 'printed';
    printedPage1PdfPage: number | null;
    notes?: string;
  };
  abbreviations: EnrichmentAbbreviationInput[];
  topics: EnrichmentTopicInput[];
}

export interface EnrichmentPreviewSummary {
  mergeMode: EnrichmentMergeMode;
  pageNumberType: 'pdf' | 'printed';
  printedPage1PdfPage: number | null;
  pageOffset: number;
  matchedTopicCount: number;
  newTopicCount: number;
  excludedTopicCount: number;
  subtopicCount: number;
  abbreviationAddedCount: number;
  abbreviationUpdatedCount: number;
  totalIncomingAbbreviations: number;
  subjects: string[];
  firstActiveTopicSample?: {
    title: string;
    rawStartPage: number;
    mappedStartPage: number;
    mappedEndPage: number;
  };
  clampedPageCount: number;
  warnings: string[];
}

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function cleanStr(val: unknown, maxLen: number): string | undefined {
  if (typeof val !== 'string') return undefined;
  const cleaned = val.replace(/\s+/g, ' ').trim();
  if (!cleaned) return undefined;
  return cleaned.slice(0, maxLen);
}

function cleanStrList(val: unknown, maxItems: number, maxItemLen: number): string[] | undefined {
  if (!Array.isArray(val)) return undefined;
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of val) {
    const s = cleanStr(item, maxItemLen);
    if (!s) continue;
    const key = s.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(s);
    if (out.length >= maxItems) break;
  }
  return out;
}

function toPositiveInt(val: unknown): number | null {
  if (typeof val === 'number' && Number.isFinite(val)) {
    const rounded = Math.round(val);
    return rounded >= 1 ? rounded : null;
  }
  if (typeof val === 'string' && /^\d+$/.test(val.trim())) {
    const n = Number.parseInt(val.trim(), 10);
    return n >= 1 ? n : null;
  }
  return null;
}

function normalizeTitleKey(title: string): string {
  return title
    .toLowerCase()
    .replace(/^(?:chapter|section|part|unit)\s+\d+(?:\.\d+)*[:.\-\s]*/i, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function looksLikeRangePlaceholderBook(book: TextbookMeta): boolean {
  if (book.detectionMethod === 'scanned_fallback') return true;
  const active = book.topics.filter((t) => !t.excluded);
  if (active.length === 0) return true;
  if (
    active.length <= 2 &&
    active.every((t) => /^(?:part\s+\d+|pages?\s+\d+|section\s+\d+)/i.test(t.title.trim()))
  ) {
    return true;
  }
  return false;
}

function buildCompactBookSnapshot(book: TextbookMeta) {
  const maxSnapshotTopics = 180;
  const trimmedTopics = book.topics.slice(0, maxSnapshotTopics).map((t) => ({
    existingTopicId: t.id,
    title: t.title,
    ...(t.chapterTitle ? { chapterTitle: t.chapterTitle } : {}),
    startPage: t.startPage,
    endPage: t.endPage,
    excluded: t.excluded,
    ...(t.subject ? { subject: t.subject } : {}),
  }));

  return {
    title: book.title,
    fileName: book.fileName,
    totalPages: book.totalPages,
    detectionMethod: book.detectionMethod,
    coreStartPage: book.coreStartPage,
    coreEndPage: book.coreEndPage,
    ...(book.bookInfo?.authors?.length ? { authors: book.bookInfo.authors } : {}),
    ...(book.bookInfo?.edition ? { edition: book.bookInfo.edition } : {}),
    ...(book.bookInfo?.publisher ? { publisher: book.bookInfo.publisher } : {}),
    ...(book.bookInfo?.publishYear ? { publishYear: book.bookInfo.publishYear } : {}),
    ...(book.bookInfo?.isbn ? { isbn: book.bookInfo.isbn } : {}),
    ...(book.subjects?.length ? { subjects: book.subjects } : {}),
    ...(book.rotationTags?.length ? { rotationTags: book.rotationTags } : {}),
    existingTopicCount: book.topics.length,
    topicsOmittedFromSnapshot: Math.max(0, book.topics.length - trimmedTopics.length),
    existingTopics: trimmedTopics,
  };
}

/**
 * Generates a self-contained prompt + JSON schema + current Vade book snapshot
 * for external LLMs (Gemini, ChatGPT, Claude) in either Full PDF or TOC + Online Lookup mode.
 */
export function buildLlmEnrichmentPrompt(book: TextbookMeta, mode: LlmPromptMode): string {
  const snapshotJson = JSON.stringify(buildCompactBookSnapshot(book), null, 2);
  const isFallback = looksLikeRangePlaceholderBook(book);

  const modeInstructions =
    mode === 'full_pdf'
      ? [
          'INPUT MODE: FULL PDF ATTACHED',
          '- I have attached the textbook PDF directly in this chat.',
          '- Read its Table of Contents, Abbreviations / Acronyms section (front or back matter), and chapter structure.',
          '- Because PDF page counts often differ from printed book page numbers, set pageMapping.pageNumberType to "pdf" and return 1-based PDF page numbers in topics and subtopics.',
          '- Also record pageMapping.printedPage1PdfPage (which PDF page corresponds to printed page 1 of the core text, or null if not applicable).',
        ].join('\n')
      : [
          'INPUT MODE: TOC & ABBREVIATIONS PAGES + ONLINE BOOK LOOKUP (LARGE OR SCANNED TEXTBOOK)',
          '- The full PDF may be too large or scanned. I am attaching screenshots/pages of the Table of Contents and Abbreviations section (plus the textbook metadata below).',
          '- Look up the exact textbook title, authors, edition, and ISBN online to understand its full structure, clinical subjects, chapters, and key concepts.',
          '- If your topic page numbers come from the printed Table of Contents, set pageMapping.pageNumberType to "printed" and report printedPage1PdfPage (if known from attached pages, otherwise null so I can align the offset inside Vade).',
          isFallback
            ? '- Note: Vade currently only has a fallback/range-based outline for this PDF, so please supply a complete chapter and topic outline with nested subtopics.'
            : '- Match and enrich Vade’s existingTopics using existingTopicId wherever possible, adding any missing chapters or subtopics.',
        ].join('\n');

  const schemaExample = `{
  "schema": "${ENRICHMENT_SCHEMA_ID}",
  "book": {
    "title": "Textbook Full Title",
    "authors": ["Author Name"],
    "edition": "Edition string",
    "publisher": "Publisher",
    "publishYear": 2024,
    "isbn": "978...",
    "overview": "2-3 sentence overview of how this book is structured and used clinically.",
    "clinicalScope": "Core specialties, audience level, and diagnostic/management focus.",
    "subjects": ["Internal Medicine", "Cardiology", "Critical Care"],
    "rotationTags": ["Internal Medicine", "Emergency Medicine"]
  },
  "pageMapping": {
    "pageNumberType": "${mode === 'full_pdf' ? 'pdf' : 'printed'}",
    "printedPage1PdfPage": ${mode === 'full_pdf' ? '15' : 'null'},
    "notes": "Optional short note about front-matter Roman numerals or edition differences."
  },
  "abbreviations": [
    {
      "abbr": "BP",
      "expansion": "blood pressure",
      "matchCase": true,
      "wholeWord": true,
      "context": "Vital signs"
    }
  ],
  "topics": [
    {
      "existingTopicId": "copy exact id from existingTopics when enriching, or omit for new topics",
      "title": "Topic or Chapter Title",
      "chapterTitle": "Parent Chapter Name",
      "startPage": 1,
      "endPage": 12,
      "excluded": false,
      "subject": "Cardiology",
      "summary": "1-2 sentence clinical summary of what this topic teaches.",
      "keyConcepts": ["diagnostic criteria", "first-line therapy", "red flags"],
      "rotationTags": ["Internal Medicine"],
      "subtopics": [
        {
          "title": "Subtopic heading",
          "startPage": 3,
          "endPage": 6
        }
      ]
    }
  ]
}`;

  return [
    'You are building a structured study & text-to-speech (TTS) enrichment JSON file for my offline clinical textbook reader app (Vade).',
    '',
    modeInstructions,
    '',
    'STRICT OUTPUT & CLINICAL TTS RULES:',
    '1. Output ONLY valid raw JSON matching the schema below (no markdown commentary outside the JSON).',
    '2. "schema" MUST be exact: "vade-book-enrichment/v1".',
    '3. ABBREVIATIONS FOR TTS: Extract every abbreviation from the book’s Abbreviations / Glossary pages AND specialty-specific symbols in the text.',
    '   - "expansion" MUST be the FULL SPOKEN EXPANSION in natural English words (for example: "BP" -> "blood pressure", "q.d." -> "once daily", "FEV1" -> "forced expiratory volume in one second", "HbA1c" -> "hemoglobin A one C").',
    '   - NEVER leave another abbreviation or numeric symbol shorthand inside "expansion".',
    '   - Set "matchCase": true for short/uppercase symbols (like "PE", "MS", "OR", "AT", "IN") so normal prose words are not altered.',
    '4. TOPICS & HIERARCHY:',
    '   - When a topic matches an entry in existingTopics below, copy its exact "existingTopicId" so my reading progress, flashcards, and notes stay linked.',
    '   - Mark front matter (Title page, Preface, Contents, Contributors, Abbreviations list) and back matter (Index, References, Answers) with "excluded": true.',
    '   - Assign a clear academic/clinical "subject", concise 1-2 sentence "summary", 3-6 "keyConcepts", and nested "subtopics" where helpful.',
    '   - Ensure startPage >= 1 and endPage >= startPage for every topic and subtopic.',
    '',
    'REQUIRED JSON SCHEMA:',
    schemaExample,
    '',
    'CURRENT VADE BOOK SNAPSHOT (may differ from other printings/PDFs):',
    snapshotJson,
  ].join('\n');
}

/**
 * Safely extracts the JSON object string from raw LLM output (handles ```json fences and prose).
 */
export function extractJsonObjectText(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';

  // 1. Prefer an explicit markdown code fence if present
  const fenceMatch = trimmed.match(/```(?:json)?\s*\r?\n?([\s\S]*?)\r?\n?```/i);
  if (
    fenceMatch &&
    (fenceMatch[1]?.trim().startsWith('{') || fenceMatch[1]?.trim().startsWith('['))
  ) {
    return fenceMatch[1].trim();
  }

  // 2. Check if array starts before object
  const firstBrace = trimmed.indexOf('{');
  const firstBracket = trimmed.indexOf('[');
  const startChar =
    firstBracket !== -1 && (firstBrace === -1 || firstBracket < firstBrace) ? '[' : '{';
  const endChar = startChar === '[' ? ']' : '}';
  const startIdx = startChar === '[' ? firstBracket : firstBrace;
  if (startIdx === -1) return trimmed;

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = startIdx; i < trimmed.length; i++) {
    const ch = trimmed[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
    } else if (ch === startChar) {
      depth += 1;
    } else if (ch === endChar) {
      depth -= 1;
      if (depth === 0) {
        return trimmed.slice(startIdx, i + 1);
      }
    }
  }

  return trimmed.slice(startIdx);
}

function containsUnsafePrototypeKey(obj: unknown): boolean {
  if (!obj || typeof obj !== 'object') return false;
  if (Array.isArray(obj)) {
    return obj.some((item) => containsUnsafePrototypeKey(item));
  }
  const rec = obj as Record<string, unknown>;
  for (const key of Object.getOwnPropertyNames(rec)) {
    if (FORBIDDEN_KEYS.has(key)) return true;
    if (containsUnsafePrototypeKey(rec[key])) return true;
  }
  return false;
}

export function parseAndValidateEnrichmentPayload(rawInput: string):
  | { ok: true; payload: VadeBookEnrichmentPayload; warnings: string[] }
  | { ok: false; error: string } {
  const jsonText = extractJsonObjectText(rawInput);
  if (!jsonText) {
    return { ok: false, error: 'Paste or upload the JSON generated by the LLM first.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Invalid JSON syntax';
    return { ok: false, error: `Could not parse JSON: ${msg}` };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'Enrichment JSON must be a JSON object or topic list.' };
  }
  if (containsUnsafePrototypeKey(parsed)) {
    return { ok: false, error: 'Rejected JSON containing unsafe prototype keys.' };
  }

  const root: Record<string, unknown> = Array.isArray(parsed)
    ? { schema: ENRICHMENT_SCHEMA_ID, topics: parsed }
    : (parsed as Record<string, unknown>);

  if (typeof root.schemaVersion === 'number' && root.libraryMeta && root.books) {
    return {
      ok: false,
      error: 'This looks like a full Vade backup file, not a single-book enrichment template.',
    };
  }

  const warnings: string[] = [];
  const rawSchema = cleanStr(root.schema, 64);
  if (Array.isArray(parsed)) {
    warnings.push('Imported top-level topic array without wrapper metadata; defaulted to PDF page mapping.');
  } else if (!rawSchema) {
    warnings.push(`Missing "schema" field; assumed "${ENRICHMENT_SCHEMA_ID}".`);
  } else if (
    rawSchema !== ENRICHMENT_SCHEMA_ID &&
    rawSchema !== 'vade-book-enrichment/1'
  ) {
    return {
      ok: false,
      error: `Expected "schema": "${ENRICHMENT_SCHEMA_ID}"${rawSchema ? `, got "${rawSchema}"` : ''}.`,
    };
  }

  // Book metadata block
  const rawBook =
    root.book && typeof root.book === 'object' && !Array.isArray(root.book)
      ? (root.book as Record<string, unknown>)
      : {};
  const publishYearRaw = toPositiveInt(rawBook.publishYear);
  const publishYear =
    publishYearRaw && publishYearRaw >= 1800 && publishYearRaw <= 2100
      ? publishYearRaw
      : undefined;

  const bookBlock: VadeBookEnrichmentPayload['book'] = {
    title: cleanStr(rawBook.title ?? root.bookTitle, 220),
    authors: cleanStrList(rawBook.authors, 16, 120),
    edition: cleanStr(rawBook.edition, 80),
    publisher: cleanStr(rawBook.publisher, 140),
    publishYear,
    isbn: cleanStr(rawBook.isbn, 32),
    overview: cleanStr(rawBook.overview, 1400),
    clinicalScope: cleanStr(rawBook.clinicalScope, 900),
    subjects: cleanStrList(rawBook.subjects, 24, 80),
    rotationTags: cleanStrList(rawBook.rotationTags, 20, 80),
  };

  // Page mapping block
  const rawMap =
    root.pageMapping && typeof root.pageMapping === 'object' && !Array.isArray(root.pageMapping)
      ? (root.pageMapping as Record<string, unknown>)
      : {};
  const rawPageType = cleanStr(rawMap.pageNumberType ?? rawMap.pageType ?? root.pageNumberType, 24);
  const pageNumberType: 'pdf' | 'printed' =
    rawPageType?.toLowerCase() === 'printed' ? 'printed' : 'pdf';
  const printedPage1PdfPage = toPositiveInt(
    rawMap.printedPage1PdfPage ?? rawMap.printedPageOnePdfPage ?? root.printedPage1PdfPage
  );
  const pageNotes = cleanStr(rawMap.notes, 320);

  // Abbreviations array
  const rawAbbrs = Array.isArray(root.abbreviations) ? root.abbreviations : [];
  const abbreviations: EnrichmentAbbreviationInput[] = [];
  const seenAbbrKeys = new Set<string>();
  for (const item of rawAbbrs) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const rec = item as Record<string, unknown>;
    const abbr = cleanStr(rec.abbr, 32);
    const expansion = cleanStr(rec.expansion, 180);
    if (!abbr || !expansion) continue;
    if (abbr.toLowerCase() === expansion.toLowerCase()) continue;
    const matchCase =
      typeof rec.matchCase === 'boolean' ? rec.matchCase : inferAbbreviationMatchCase(abbr);
    const wholeWord = typeof rec.wholeWord === 'boolean' ? rec.wholeWord : true;
    const key = `${matchCase ? abbr : abbr.toLowerCase()}::${wholeWord ? '1' : '0'}`;
    if (seenAbbrKeys.has(key)) continue;
    seenAbbrKeys.add(key);
    abbreviations.push({
      abbr,
      expansion,
      matchCase,
      wholeWord,
      context: cleanStr(rec.context, 80),
    });
    if (abbreviations.length >= 2500) {
      warnings.push('Abbreviation list exceeded 2,500 items and was truncated.');
      break;
    }
  }

  // Topics array (supports topics | chapters | sections | outline aliases)
  const rawTopics = Array.isArray(root.topics)
    ? root.topics
    : Array.isArray(root.chapters)
      ? root.chapters
      : Array.isArray(root.sections)
        ? root.sections
        : Array.isArray(root.outline)
          ? root.outline
          : [];

  interface PendingTopicParse {
    topic: EnrichmentTopicInput;
    hadExplicitEnd: boolean;
    subHadExplicitEnd: boolean[];
  }
  const pendingTopics: PendingTopicParse[] = [];

  for (const item of rawTopics) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const rec = item as Record<string, unknown>;
    const title = cleanStr(rec.title ?? rec.name, 220);
    const startPage = toPositiveInt(rec.startPage ?? rec.page ?? rec.pdfPage ?? rec.start_page);
    if (!title || startPage === null) continue;
    const endPageRaw = toPositiveInt(rec.endPage ?? rec.end_page);
    const hadExplicitEnd = endPageRaw !== null && endPageRaw >= startPage;
    const endPage = hadExplicitEnd ? endPageRaw : startPage;

    const rawSubtopics = Array.isArray(rec.subtopics)
      ? rec.subtopics
      : Array.isArray(rec.subSections)
        ? rec.subSections
        : Array.isArray(rec.children)
          ? rec.children
          : [];
    const subtopics: EnrichmentSubtopicInput[] = [];
    const subHadExplicitEnd: boolean[] = [];
    for (const sub of rawSubtopics) {
      if (!sub || typeof sub !== 'object' || Array.isArray(sub)) continue;
      const srec = sub as Record<string, unknown>;
      const stitle = cleanStr(srec.title ?? srec.name, 200);
      const sStart = toPositiveInt(srec.startPage ?? srec.page ?? srec.pdfPage ?? srec.start_page);
      if (!stitle || sStart === null) continue;
      const sEndRaw = toPositiveInt(srec.endPage ?? srec.end_page);
      const sHadEnd = sEndRaw !== null && sEndRaw >= sStart;
      const sEnd = sHadEnd ? sEndRaw : sStart;
      subtopics.push({
        title: stitle,
        startPage: sStart,
        endPage: sEnd,
      });
      subHadExplicitEnd.push(sHadEnd);
      if (subtopics.length >= 60) break;
    }

    const excludedFlag =
      typeof rec.excluded === 'boolean'
        ? rec.excluded
        : typeof rec.isExcluded === 'boolean'
          ? rec.isExcluded
          : false;

    pendingTopics.push({
      topic: {
        existingTopicId: cleanStr(rec.existingTopicId, 160),
        title,
        chapterTitle: cleanStr(rec.chapterTitle, 200),
        startPage,
        endPage,
        excluded: excludedFlag,
        subject: cleanStr(rec.subject, 80),
        summary: cleanStr(rec.summary, 600),
        keyConcepts: cleanStrList(rec.keyConcepts, 14, 100),
        rotationTags: cleanStrList(rec.rotationTags, 10, 80),
        ...(subtopics.length > 0 ? { subtopics } : {}),
      },
      hadExplicitEnd,
      subHadExplicitEnd,
    });

    if (pendingTopics.length >= 600) {
      warnings.push('Topics list exceeded 600 items and was truncated.');
      break;
    }
  }

  // Infer omitted endPage sequentially from next chapter/subtopic startPage
  let inferredEndCount = 0;
  for (let i = 0; i < pendingTopics.length; i++) {
    const cur = pendingTopics[i];
    if (!cur.hadExplicitEnd) {
      const next = pendingTopics[i + 1];
      if (next && next.topic.startPage > cur.topic.startPage) {
        cur.topic.endPage = Math.max(cur.topic.startPage, next.topic.startPage - 1);
        inferredEndCount += 1;
      }
    }
    if (cur.topic.subtopics && cur.topic.subtopics.length > 0) {
      for (let j = 0; j < cur.topic.subtopics.length; j++) {
        if (!cur.subHadExplicitEnd[j]) {
          const nextSub = cur.topic.subtopics[j + 1];
          if (nextSub && nextSub.startPage > cur.topic.subtopics[j].startPage) {
            cur.topic.subtopics[j].endPage = Math.max(
              cur.topic.subtopics[j].startPage,
              nextSub.startPage - 1
            );
          } else if (cur.topic.endPage > cur.topic.subtopics[j].startPage) {
            cur.topic.subtopics[j].endPage = cur.topic.endPage;
          }
        }
      }
    }
  }
  if (inferredEndCount > 0) {
    warnings.push(
      `Auto-inferred ending pages for ${inferredEndCount} ${inferredEndCount === 1 ? 'chapter' : 'chapters'} from sequential start pages.`
    );
  }

  const topics = pendingTopics.map((p) => p.topic);

  if (topics.length === 0 && abbreviations.length === 0 && !bookBlock.overview && !bookBlock.subjects?.length) {
    return {
      ok: false,
      error: 'The template contained no valid topics, abbreviations, or book metadata.',
    };
  }

  return {
    ok: true,
    payload: {
      schema: ENRICHMENT_SCHEMA_ID,
      book: bookBlock,
      pageMapping: {
        pageNumberType,
        printedPage1PdfPage,
        ...(pageNotes ? { notes: pageNotes } : {}),
      },
      abbreviations,
      topics,
    },
    warnings,
  };
}

export function suggestPrintedPage1FromBook(
  book: TextbookMeta,
  payload: VadeBookEnrichmentPayload
): number | null {
  if (payload.pageMapping.printedPage1PdfPage && payload.pageMapping.printedPage1PdfPage >= 1) {
    return payload.pageMapping.printedPage1PdfPage;
  }
  if (payload.pageMapping.pageNumberType !== 'printed') {
    return null;
  }
  if (book.enrichmentMeta?.printedPage1PdfPage && book.enrichmentMeta.printedPage1PdfPage >= 1) {
    return book.enrichmentMeta.printedPage1PdfPage;
  }

  // Try title matching against non-fallback existing book topics
  if (book.detectionMethod !== 'scanned_fallback') {
    for (const incoming of payload.topics) {
      if (incoming.excluded) continue;
      const incKey = normalizeTitleKey(incoming.title);
      if (incKey.length < 5) continue;
      const existing = book.topics.find((t) => {
        if (t.excluded) return false;
        const exKey = normalizeTitleKey(t.title);
        return exKey === incKey || (incKey.length >= 8 && (exKey.includes(incKey) || incKey.includes(exKey)));
      });
      if (existing) {
        const candidateAnchor = existing.startPage - incoming.startPage + 1;
        if (candidateAnchor >= 1 && candidateAnchor <= book.totalPages) {
          return candidateAnchor;
        }
      }
    }
  }

  return book.coreStartPage > 1 ? book.coreStartPage : null;
}

export function suggestDefaultMergeMode(
  book: TextbookMeta,
  payload: VadeBookEnrichmentPayload
): EnrichmentMergeMode {
  if (payload.topics.length >= 2 && looksLikeRangePlaceholderBook(book)) {
    return 'replace';
  }
  return 'enrich';
}

function computePageOffset(
  payload: VadeBookEnrichmentPayload,
  overridePrintedPage1PdfPage?: number | null
): {
  pageNumberType: 'pdf' | 'printed';
  printedPage1PdfPage: number | null;
  pageOffset: number;
} {
  const effectivePrinted1 =
    overridePrintedPage1PdfPage !== undefined
      ? overridePrintedPage1PdfPage
      : payload.pageMapping.printedPage1PdfPage;

  if (payload.pageMapping.pageNumberType === 'printed') {
    const validAnchor =
      typeof effectivePrinted1 === 'number' && Number.isFinite(effectivePrinted1) && effectivePrinted1 >= 1
        ? Math.round(effectivePrinted1)
        : null;
    return {
      pageNumberType: 'printed',
      printedPage1PdfPage: validAnchor,
      pageOffset: validAnchor ? validAnchor - 1 : 0,
    };
  }

  // Even in 'pdf' mode, if user explicitly supplies a custom anchor >= 1 that differs from default 1, honor explicit override only when switching or let default offset = 0
  if (
    overridePrintedPage1PdfPage !== undefined &&
    overridePrintedPage1PdfPage !== null &&
    overridePrintedPage1PdfPage !== payload.pageMapping.printedPage1PdfPage &&
    overridePrintedPage1PdfPage >= 1
  ) {
    const base = payload.pageMapping.printedPage1PdfPage ?? 1;
    return {
      pageNumberType: 'pdf',
      printedPage1PdfPage: Math.round(overridePrintedPage1PdfPage),
      pageOffset: Math.round(overridePrintedPage1PdfPage) - base,
    };
  }

  return {
    pageNumberType: 'pdf',
    printedPage1PdfPage: effectivePrinted1 ?? null,
    pageOffset: 0,
  };
}

function mapAndClampPageRange(
  rawStart: number,
  rawEnd: number,
  pageOffset: number,
  totalPages: number
): { startPage: number; endPage: number; wasClamped: boolean } {
  const maxPage = Math.max(1, totalPages);
  const shiftedStart = rawStart + pageOffset;
  const shiftedEnd = Math.max(shiftedStart, rawEnd + pageOffset);
  const startPage = Math.max(1, Math.min(maxPage, shiftedStart));
  const endPage = Math.max(startPage, Math.min(maxPage, shiftedEnd));
  const wasClamped = startPage !== shiftedStart || endPage !== shiftedEnd;
  return { startPage, endPage, wasClamped };
}

function matchExistingTopic(
  incoming: EnrichmentTopicInput,
  existingTopics: ReadonlyArray<TopicSection>,
  usedIds: Set<string>,
  mappedStartPage: number
): TopicSection | undefined {
  if (incoming.existingTopicId) {
    const byId = existingTopics.find(
      (t) => t.id === incoming.existingTopicId && !usedIds.has(t.id)
    );
    if (byId) return byId;
  }

  const targetKey = normalizeTitleKey(incoming.title);
  if (!targetKey) return undefined;

  let best: TopicSection | undefined;
  let bestDist = Number.POSITIVE_INFINITY;
  for (const existing of existingTopics) {
    if (usedIds.has(existing.id)) continue;
    const existingKey = normalizeTitleKey(existing.title);
    if (
      existingKey === targetKey ||
      (targetKey.length >= 8 && (existingKey.includes(targetKey) || targetKey.includes(existingKey)))
    ) {
      const dist = Math.abs(existing.startPage - mappedStartPage);
      if (dist < bestDist) {
        best = existing;
        bestDist = dist;
      }
    }
  }
  return best;
}

function buildIncomingSubsections(
  topicId: string,
  subtopics: ReadonlyArray<EnrichmentSubtopicInput> | undefined,
  pageOffset: number,
  totalPages: number
): TopicSubSection[] | undefined {
  if (!subtopics || subtopics.length === 0) return undefined;
  return subtopics.map((sub, idx) => {
    const { startPage, endPage } = mapAndClampPageRange(
      sub.startPage,
      sub.endPage,
      pageOffset,
      totalPages
    );
    const span = Math.max(1, endPage - startPage + 1);
    return {
      id: `${topicId}__enr_sub_${idx}`,
      title: sub.title,
      startPage,
      endPage,
      yFraction: 0.08,
      estimatedMinutes: Math.max(2, Math.round(span * 2.5)),
    };
  });
}

function buildIncomingAbbreviationEntries(
  inputs: ReadonlyArray<EnrichmentAbbreviationInput>
): BookAbbreviationEntry[] {
  return inputs.map((item, idx) => ({
    id: createBookAbbreviationId(item.abbr, idx),
    abbr: item.abbr,
    expansion: item.expansion,
    matchCase: item.matchCase ?? inferAbbreviationMatchCase(item.abbr),
    wholeWord: item.wholeWord ?? true,
    enabled: true,
    source: 'llm_import',
    ...(item.context ? { context: item.context } : {}),
  }));
}

export function computeEnrichmentPreview(
  book: TextbookMeta,
  payload: VadeBookEnrichmentPayload,
  options: {
    mergeMode: EnrichmentMergeMode;
    printedPage1PdfPage?: number | null;
  }
): EnrichmentPreviewSummary {
  const { pageNumberType, printedPage1PdfPage, pageOffset } = computePageOffset(
    payload,
    options.printedPage1PdfPage
  );
  const warnings: string[] = [];
  if (pageNumberType === 'printed' && printedPage1PdfPage === null) {
    warnings.push(
      'Template uses printed page numbers without a Printed Page 1 anchor — set the PDF page of Printed Page 1 below if chapters need shifting.'
    );
  }

  const usedIds = new Set<string>();
  let matchedTopicCount = 0;
  let newTopicCount = 0;
  let excludedTopicCount = 0;
  let subtopicCount = 0;
  let clampedPageCount = 0;
  let firstActiveTopicSample: EnrichmentPreviewSummary['firstActiveTopicSample'];

  for (const incoming of payload.topics) {
    const mapped = mapAndClampPageRange(
      incoming.startPage,
      incoming.endPage,
      pageOffset,
      book.totalPages
    );
    if (mapped.wasClamped) clampedPageCount += 1;
    if (incoming.excluded) excludedTopicCount += 1;
    if (incoming.subtopics) subtopicCount += incoming.subtopics.length;

    if (!incoming.excluded && !firstActiveTopicSample) {
      firstActiveTopicSample = {
        title: incoming.title,
        rawStartPage: incoming.startPage,
        mappedStartPage: mapped.startPage,
        mappedEndPage: mapped.endPage,
      };
    }

    const match = matchExistingTopic(incoming, book.topics, usedIds, mapped.startPage);
    if (match) {
      usedIds.add(match.id);
      matchedTopicCount += 1;
    } else {
      newTopicCount += 1;
    }
  }

  if (clampedPageCount > 0) {
    warnings.push(
      `${clampedPageCount} topic page ${clampedPageCount === 1 ? 'range fell' : 'ranges fell'} outside 1–${book.totalPages} and was clamped to PDF bounds.`
    );
  }

  const incomingAbbrs = buildIncomingAbbreviationEntries(payload.abbreviations);
  const abbrMerge = mergeBookAbbreviationEntries(book.abbreviations, incomingAbbrs, {
    overwriteSameSource: true,
  });

  const subjects = Array.from(
    new Set([
      ...(payload.book.subjects ?? []),
      ...payload.topics.map((t) => t.subject).filter((s): s is string => Boolean(s)),
    ])
  ).slice(0, 24);

  return {
    mergeMode: options.mergeMode,
    pageNumberType,
    printedPage1PdfPage,
    pageOffset,
    matchedTopicCount,
    newTopicCount,
    excludedTopicCount,
    subtopicCount,
    abbreviationAddedCount: abbrMerge.addedCount,
    abbreviationUpdatedCount: abbrMerge.updatedCount,
    totalIncomingAbbreviations: incomingAbbrs.length,
    subjects,
    firstActiveTopicSample,
    clampedPageCount,
    warnings,
  };
}

function mergeUniqueStrings(
  existing: ReadonlyArray<string> | undefined,
  incoming: ReadonlyArray<string> | undefined,
  maxItems: number
): string[] | undefined {
  const combined: string[] = [];
  const seen = new Set<string>();
  for (const src of [existing ?? [], incoming ?? []]) {
    for (const item of src) {
      const clean = item.trim();
      if (!clean) continue;
      const key = clean.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      combined.push(clean);
      if (combined.length >= maxItems) return combined;
    }
  }
  return combined.length > 0 ? combined : undefined;
}

/**
 * Applies a validated LLM enrichment template to a textbook while strictly preserving
 * all reading progress (`status`, `confidence`, `lastReadAt`, `nextDueAt`, `readCount`),
 * local excerpts, passages, bookmarks, and annotations.
 */
export function applyBookEnrichment(
  book: TextbookMeta,
  payload: VadeBookEnrichmentPayload,
  options: {
    mergeMode: EnrichmentMergeMode;
    printedPage1PdfPage?: number | null;
    sourceLabel?: string;
  }
): {
  updatedBook: TextbookMeta;
  summary: EnrichmentPreviewSummary;
} {
  const summary = computeEnrichmentPreview(book, payload, options);
  const { pageOffset, pageNumberType, printedPage1PdfPage } = summary;
  const now = Date.now();

  const usedExistingIds = new Set<string>();
  const matchedReplacements = new Map<string, TopicSection>();
  const createdTopics: TopicSection[] = [];
  const replacedOrderTopics: TopicSection[] = [];

  payload.topics.forEach((incoming, idx) => {
    const mapped = mapAndClampPageRange(
      incoming.startPage,
      incoming.endPage,
      pageOffset,
      book.totalPages
    );
    const match = matchExistingTopic(incoming, book.topics, usedExistingIds, mapped.startPage);

    if (match) {
      usedExistingIds.add(match.id);
      const subSections = buildIncomingSubsections(
        match.id,
        incoming.subtopics,
        pageOffset,
        book.totalPages
      );
      const useIncomingPages =
        options.mergeMode === 'replace' ||
        pageOffset !== 0 ||
        (match.pageCount === book.totalPages && mapped.endPage - mapped.startPage + 1 < book.totalPages);

      const startPage = useIncomingPages ? mapped.startPage : match.startPage;
      const endPage = useIncomingPages ? mapped.endPage : match.endPage;
      const hasHierarchyChildren =
        options.mergeMode === 'replace' && Boolean(subSections && subSections.length > 0);
      const mergedTopic: TopicSection = {
        ...match,
        title: incoming.title || match.title,
        chapterTitle: incoming.chapterTitle ?? match.chapterTitle,
        startPage,
        endPage,
        pageCount: Math.max(1, endPage - startPage + 1),
        excluded:
          typeof incoming.excluded === 'boolean' && options.mergeMode === 'replace'
            ? incoming.excluded
            : match.excluded,
        subject: incoming.subject ?? match.subject,
        summary: incoming.summary ?? match.summary,
        keyConcepts: mergeUniqueStrings(match.keyConcepts, incoming.keyConcepts, 16),
        rotationTags: mergeUniqueStrings(match.rotationTags, incoming.rotationTags, 12),
        subSections: subSections ?? match.subSections,
        ...(hasHierarchyChildren ? { hasChildren: true, isContainerNode: true } : {}),
      };
      matchedReplacements.set(match.id, mergedTopic);
      replacedOrderTopics.push(mergedTopic);

      if (hasHierarchyChildren && subSections) {
        for (const sub of subSections) {
          const existingChild = matchExistingTopic(
            { title: sub.title, startPage: sub.startPage, endPage: sub.endPage },
            book.topics,
            usedExistingIds,
            sub.startPage
          );
          if (existingChild) usedExistingIds.add(existingChild.id);
          replacedOrderTopics.push({
            ...(existingChild ?? {}),
            id: existingChild?.id ?? `${mergedTopic.id}__child_${sub.id}`,
            bookId: book.id,
            parentId: mergedTopic.id,
            title: sub.title,
            chapterTitle: mergedTopic.title,
            contextBreadcrumb: [...(mergedTopic.contextBreadcrumb ?? []), mergedTopic.title],
            startPage: sub.startPage,
            endPage: sub.endPage,
            pageCount: Math.max(1, sub.endPage - sub.startPage + 1),
            depth: Math.min(2, (mergedTopic.depth || 0) + 1),
            excluded: existingChild ? existingChild.excluded : Boolean(mergedTopic.excluded),
            status: existingChild?.status ?? 'unread',
            readCount: existingChild?.readCount ?? 0,
            subject: existingChild?.subject ?? mergedTopic.subject,
          });
        }
      }
      return;
    }

    const newId = `${book.id}__llm_topic_${idx}_${now.toString(36).slice(-4)}`;
    const newSubSections = buildIncomingSubsections(newId, incoming.subtopics, pageOffset, book.totalPages);
    const newHasHierarchyChildren =
      options.mergeMode === 'replace' && Boolean(newSubSections && newSubSections.length > 0);
    const newTopic: TopicSection = {
      id: newId,
      bookId: book.id,
      title: incoming.title,
      chapterTitle: incoming.chapterTitle,
      startPage: mapped.startPage,
      endPage: mapped.endPage,
      pageCount: Math.max(1, mapped.endPage - mapped.startPage + 1),
      depth: incoming.chapterTitle && incoming.chapterTitle !== incoming.title ? 1 : 0,
      excluded: Boolean(incoming.excluded),
      quarantineReason: incoming.excluded ? 'user_excluded' : undefined,
      status: 'unread',
      readCount: 0,
      subject: incoming.subject,
      summary: incoming.summary,
      keyConcepts: incoming.keyConcepts,
      rotationTags: incoming.rotationTags,
      subSections: newSubSections,
      ...(newHasHierarchyChildren ? { hasChildren: true, isContainerNode: true } : {}),
    };
    createdTopics.push(newTopic);
    replacedOrderTopics.push(newTopic);

    if (newHasHierarchyChildren && newSubSections) {
      for (const sub of newSubSections) {
        replacedOrderTopics.push({
          id: `${newId}__child_${sub.id}`,
          bookId: book.id,
          parentId: newId,
          title: sub.title,
          chapterTitle: newTopic.title,
          contextBreadcrumb: [newTopic.title],
          startPage: sub.startPage,
          endPage: sub.endPage,
          pageCount: Math.max(1, sub.endPage - sub.startPage + 1),
          depth: Math.min(2, newTopic.depth + 1),
          excluded: Boolean(newTopic.excluded),
          quarantineReason: newTopic.quarantineReason,
          status: 'unread',
          readCount: 0,
          subject: newTopic.subject,
        });
      }
    }
  });

  let nextTopics: TopicSection[];
  if (options.mergeMode === 'replace' && replacedOrderTopics.length > 0) {
    nextTopics = replacedOrderTopics;
  } else {
    const updatedExisting = book.topics.map((t) => matchedReplacements.get(t.id) ?? t);
    nextTopics = [...updatedExisting, ...createdTopics].sort(
      (a, b) => a.startPage - b.startPage || a.depth - b.depth
    );
  }

  // Recompute core page bounds cleanly from active topics
  const activeTopics = nextTopics.filter(isActiveStudyTopic);
  const boundPool = activeTopics.length > 0 ? activeTopics : nextTopics.filter((t) => !t.excluded);
  const nextCoreStart =
    boundPool.length > 0
      ? Math.min(...boundPool.map((t) => t.startPage))
      : book.coreStartPage;
  const nextCoreEnd =
    boundPool.length > 0
      ? Math.max(...boundPool.map((t) => t.endPage))
      : book.coreEndPage;

  // Merge abbreviations cleanly without overwriting manual edits
  const incomingAbbrs = buildIncomingAbbreviationEntries(payload.abbreviations);
  const { merged: mergedAbbrs } = mergeBookAbbreviationEntries(book.abbreviations, incomingAbbrs, {
    overwriteSameSource: true,
  });

  // Merge bookInfo without discarding existing citations or user-edited fields
  const prevInfo = book.bookInfo;
  const hasBookInfoUpdate = Boolean(
    payload.book.overview ||
      payload.book.clinicalScope ||
      payload.book.authors?.length ||
      payload.book.edition ||
      payload.book.publisher ||
      payload.book.publishYear ||
      payload.book.isbn ||
      payload.book.rotationTags?.length
  );

  let nextBookInfo: BookBibliographicInfo | undefined = prevInfo;
  if (hasBookInfoUpdate) {
    nextBookInfo = {
      overview:
        prevInfo?.userEdited && prevInfo.overview
          ? prevInfo.overview
          : payload.book.overview ?? prevInfo?.overview ?? '',
      clinicalScope:
        prevInfo?.userEdited && prevInfo.clinicalScope
          ? prevInfo.clinicalScope
          : payload.book.clinicalScope ?? prevInfo?.clinicalScope ?? '',
      edition:
        prevInfo?.userEdited && prevInfo.edition
          ? prevInfo.edition
          : payload.book.edition ?? prevInfo?.edition,
      editionContext: prevInfo?.editionContext,
      authors:
        prevInfo?.userEdited && prevInfo.authors?.length
          ? prevInfo.authors
          : payload.book.authors?.length
            ? payload.book.authors
            : prevInfo?.authors,
      publisher:
        prevInfo?.userEdited && prevInfo.publisher
          ? prevInfo.publisher
          : payload.book.publisher ?? prevInfo?.publisher,
      publishYear:
        prevInfo?.userEdited && prevInfo.publishYear
          ? prevInfo.publishYear
          : payload.book.publishYear ?? prevInfo?.publishYear,
      isbn:
        prevInfo?.userEdited && prevInfo.isbn
          ? prevInfo.isbn
          : payload.book.isbn ?? prevInfo?.isbn,
      userEdited: prevInfo?.userEdited,
      suggestedRotationTags:
        mergeUniqueStrings(prevInfo?.suggestedRotationTags, payload.book.rotationTags, 20) ?? [],
      sources: prevInfo?.sources ?? [],
      fetchedAt: now,
    };
  }

  const nextSubjects = mergeUniqueStrings(book.subjects, summary.subjects, 24);
  const nextRotationTags = mergeUniqueStrings(book.rotationTags, payload.book.rotationTags, 20);

  const updatedBook: TextbookMeta = {
    ...book,
    title:
      book.bookInfo?.userEdited || !payload.book.title || book.title.length > 4
        ? book.title
        : payload.book.title,
    detectionMethod:
      options.mergeMode === 'replace' && book.detectionMethod === 'scanned_fallback'
        ? 'ai_detected'
        : book.detectionMethod,
    coreStartPage: nextCoreStart,
    coreEndPage: nextCoreEnd,
    topics: nextTopics,
    subjects: nextSubjects,
    rotationTags: nextRotationTags,
    abbreviations: mergedAbbrs.length > 0 ? mergedAbbrs : book.abbreviations,
    bookInfo: nextBookInfo,
    enrichmentMeta: {
      schemaVersion: 1,
      importedAt: now,
      sourceLabel: options.sourceLabel ?? 'External LLM Template',
      pageNumberType,
      printedPage1PdfPage: printedPage1PdfPage ?? undefined,
      mergeMode: options.mergeMode,
    },
  };

  return { updatedBook, summary };
}
