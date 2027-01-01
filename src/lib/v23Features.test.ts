import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { buildVadeBackupPayload } from './backupRestore';
import { mergeVadePayloadsWithConflicts } from './syncProvider';
import {
  IMAGE_ONLY_TEXT_THRESHOLD_CHARS,
  shouldRunOcrOnPageText,
} from './ocrPreferences';
import { clampUnit, normalizeInkPressure } from './lightboxInk';
import type {
  PdfAnnotation,
  ReadingSessionLog,
  StudyCard,
  StudyNote,
  StudyNoteFolder,
  StudyNotebook,
  TextbookMeta,
} from '../types/vade';

function makeBook(overrides: Partial<TextbookMeta> = {}): TextbookMeta {
  return {
    id: 'book-1',
    title: 'Clinical Textbook',
    fileName: 'clinical.pdf',
    totalPages: 200,
    lastViewedPage: 12,
    coreStartPage: 1,
    coreEndPage: 200,
    addedAt: 1000,
    lastOpenedAt: 2000,
    detectionMethod: 'outline',
    topics: [],
    unsavedAnnotationCount: 0,
    fileSizeBytes: 1024,
    ...overrides,
  };
}

function makeNote(overrides: Partial<StudyNote> = {}): StudyNote {
  return {
    id: 'note-1',
    notebookId: 'nb-1',
    folderId: 'fld-1',
    title: 'Airway Management',
    content: 'Initial content',
    tags: [],
    bookCitations: [],
    createdAt: 1000,
    updatedAt: 2000,
    ...overrides,
  };
}

function makeAnnotation(overrides: Partial<PdfAnnotation> = {}): PdfAnnotation {
  return {
    id: 'ann-1',
    bookId: 'book-1',
    pageNumber: 5,
    kind: 'highlight',
    color: 'amber',
    rects: [{ x1: 0.1, y1: 0.1, x2: 0.4, y2: 0.14 }],
    selectedText: 'Mean arterial pressure',
    createdAt: 1000,
    updatedAt: 2000,
    syncedToPdf: false,
    source: 'vade',
    ...overrides,
  };
}

function makeCard(overrides: Partial<StudyCard> = {}): StudyCard {
  return {
    id: 'card-1',
    bookId: 'book-1',
    bookTitle: 'Clinical Textbook',
    topicId: 'topic-1',
    topicTitle: 'Hemodynamics',
    pageNumber: 5,
    front: 'Target MAP?',
    back: '>= 65 mmHg',
    stabilityDays: 1,
    difficulty: 5,
    reps: 1,
    lapses: 0,
    dueAt: 5000,
    createdAt: 1000,
    lastReviewedAt: 2000,
    ...overrides,
  };
}

function makeLog(overrides: Partial<ReadingSessionLog> = {}): ReadingSessionLog {
  return {
    id: 'log-1',
    bookId: 'book-1',
    bookTitle: 'Clinical Textbook',
    topicId: 'topic-1',
    topicTitle: 'Hemodynamics',
    pageRange: '1-8',
    completedAt: 2000,
    confidence: 'solid',
    cardsCaptured: 2,
    ...overrides,
  };
}

describe('v23 Android SAF cooperative cancellation & version bump', () => {
  it('keeps the npm lockfile and Android release version aligned with package.json', () => {
    const pkg = JSON.parse(fs.readFileSync(path.resolve('package.json'), 'utf8')) as {
      version: string;
      dependencies: Record<string, string>;
      devDependencies: Record<string, string>;
    };
    const gradle = fs.readFileSync(path.resolve('android/app/build.gradle'), 'utf8');
    const lock = JSON.parse(fs.readFileSync(path.resolve('package-lock.json'), 'utf8'));
    assert.equal(lock.version, pkg.version);
    assert.equal(lock.packages[''].version, pkg.version);
    assert.deepEqual(lock.packages[''].dependencies, pkg.dependencies);
    assert.deepEqual(lock.packages[''].devDependencies, pkg.devDependencies);
    assert.equal(gradle.match(/^\s*versionName\s+"([^"]+)"/m)?.[1], pkg.version);
    const properties = fs.readFileSync(path.resolve('android/gradle.properties'), 'utf8');
    const base = Number(properties.match(/^vadeVersionCode=(\d+)$/m)?.[1]);
    assert.ok(base >= 102 && base <= 2_100_000_000);
    assert.match(gradle, /project\.property\('vadeVersionCode'\)/);
  });

  it('adds cancelReadGroup and cooperative cancel checks to SafPdfPlugin.java', () => {
    const java = fs.readFileSync(
      path.resolve('android/app/src/main/java/com/vade/clinicalreader/SafPdfPlugin.java'),
      'utf8'
    );
    assert.match(java, /public void cancelReadGroup\(PluginCall call\)/);
    assert.match(java, /cancelledReadGroups/);
    assert.match(java, /isReadGroupCancelled\(cancelGroup\)/);
    assert.match(java, /call\.reject\("SAF read cancelled", "CANCELLED"\)/);
  });

  it('wires cancelSafReadGroup through nativeSafBridge and pdfRangeTransports', () => {
    const bridge = fs.readFileSync(path.resolve('src/lib/nativeSafBridge.ts'), 'utf8');
    const transport = fs.readFileSync(path.resolve('src/lib/pdfRangeTransports.ts'), 'utf8');
    assert.match(bridge, /export async function cancelSafReadGroup/);
    assert.match(transport, /cancelSafReadGroup\(this\.cancelGroup\)/);
  });
});

describe('v23 opt-in OCR gating', () => {
  it('runs OCR only when explicitly enabled AND page text is image-only', () => {
    assert.equal(shouldRunOcrOnPageText('', false), false);
    assert.equal(shouldRunOcrOnPageText('   ', undefined), false);
    assert.equal(shouldRunOcrOnPageText('', true), true);
    assert.equal(
      shouldRunOcrOnPageText('x'.repeat(IMAGE_ONLY_TEXT_THRESHOLD_CHARS - 1), true),
      true
    );
    assert.equal(
      shouldRunOcrOnPageText('x'.repeat(IMAGE_ONLY_TEXT_THRESHOLD_CHARS), true),
      false
    );
    assert.equal(
      shouldRunOcrOnPageText('Normal selectable medical textbook paragraph text.', true),
      false
    );
  });
});

describe('v23 lightbox stylus ink math', () => {
  it('clamps normalized coordinates and normalizes stylus pressure', () => {
    assert.equal(clampUnit(-0.5), 0);
    assert.equal(clampUnit(0.42), 0.42);
    assert.equal(clampUnit(1.9), 1);
    assert.equal(clampUnit(Number.NaN), 0);
    assert.equal(normalizeInkPressure(0, 'pen'), 0.55);
    assert.equal(normalizeInkPressure(0.9, 'pen'), 0.9);
    assert.equal(normalizeInkPressure(0.05, 'pen'), 0.2);
    assert.equal(normalizeInkPressure(undefined, 'touch'), 0.65);
  });
});

describe('v23 WebDAV per-entity sync merge & conflict resolution', () => {
  const nb1: StudyNotebook = {
    id: 'nb-1',
    name: 'Anesthesia',
    color: 'sage',
    createdAt: 1000,
    updatedAt: 2000,
  };
  const fld1: StudyNoteFolder = {
    id: 'fld-1',
    notebookId: 'nb-1',
    name: 'Airway',
    createdAt: 1000,
    updatedAt: 2000,
  };

  it('merges disjoint edits from phone and tablet without losing either side', () => {
    const local = buildVadeBackupPayload({
      books: [makeBook({ nativeSafUri: 'content://local/book.pdf' })],
      annotations: [makeAnnotation({ id: 'ann-local' })],
      cards: [makeCard({ id: 'card-local' })],
      logs: [makeLog({ id: 'log-local' })],
      studyNotebooks: [nb1],
      studyNoteFolders: [fld1],
      studyNotes: [makeNote({ id: 'note-local', title: 'Local Note' })],
    });
    const remote = buildVadeBackupPayload({
      books: [makeBook({ id: 'book-2', title: 'ICU Handbook' })],
      annotations: [makeAnnotation({ id: 'ann-remote', pageNumber: 12 })],
      cards: [makeCard({ id: 'card-remote', front: 'FiO2?' })],
      logs: [makeLog({ id: 'log-remote', pageRange: '9-20' })],
      studyNotebooks: [nb1],
      studyNoteFolders: [fld1],
      studyNotes: [makeNote({ id: 'note-remote', title: 'Remote Note' })],
    });

    const { merged, summary } = mergeVadePayloadsWithConflicts(local, remote, 'prefer_newest', 1500);
    assert.equal(merged.books.length, 2);
    assert.equal(merged.annotations.length, 2);
    assert.equal(merged.cards.length, 2);
    assert.equal(merged.logs.length, 2);
    assert.equal(merged.studyNotes?.length, 2);
    assert.equal(summary.conflictCount, 0);
    assert.equal(summary.addedCount, 5);
  });

  it('detects true concurrent conflicts and honors prefer_newest, prefer_local, and prefer_remote', () => {
    const local = buildVadeBackupPayload({
      books: [makeBook({ nativeSafUri: 'content://local/book.pdf', lastOpenedAt: 3000 })],
      annotations: [makeAnnotation({ noteText: 'Phone edit', updatedAt: 3000 })],
      cards: [makeCard({ back: 'Phone card', lastReviewedAt: 3000 })],
      logs: [],
      studyNotebooks: [nb1],
      studyNoteFolders: [fld1],
      studyNotes: [makeNote({ content: 'Phone draft', updatedAt: 3000 })],
    });
    const remote = buildVadeBackupPayload({
      books: [makeBook({ lastOpenedAt: 5000 })],
      annotations: [makeAnnotation({ noteText: 'Tablet edit', updatedAt: 5000 })],
      cards: [makeCard({ back: 'Tablet card', lastReviewedAt: 5000 })],
      logs: [],
      studyNotebooks: [nb1],
      studyNoteFolders: [fld1],
      studyNotes: [makeNote({ content: 'Tablet draft', updatedAt: 5000 })],
    });

    const newest = mergeVadePayloadsWithConflicts(local, remote, 'prefer_newest', 1500);
    assert.equal(newest.merged.studyNotes?.[0].content, 'Tablet draft');
    assert.equal(newest.merged.annotations[0].noteText, 'Tablet edit');
    assert.equal(newest.merged.cards[0].back, 'Tablet card');
    assert.equal(newest.merged.books[0].nativeSafUri, 'content://local/book.pdf');
    assert.ok(newest.summary.conflictCount >= 3);

    const keepLocal = mergeVadePayloadsWithConflicts(local, remote, 'prefer_local', 1500);
    assert.equal(keepLocal.merged.studyNotes?.[0].content, 'Phone draft');
    assert.equal(keepLocal.merged.annotations[0].noteText, 'Phone edit');
    assert.equal(keepLocal.merged.cards[0].back, 'Phone card');

    const keepRemote = mergeVadePayloadsWithConflicts(local, remote, 'prefer_remote', 1500);
    assert.equal(keepRemote.merged.studyNotes?.[0].content, 'Tablet draft');
    assert.equal(keepRemote.merged.annotations[0].noteText, 'Tablet edit');
    assert.equal(keepRemote.merged.cards[0].back, 'Tablet card');
    assert.equal(keepRemote.merged.books[0].nativeSafUri, 'content://local/book.pdf');
  });
});

describe('v23 modularity extraction integrity', () => {
  it('keeps extracted modules present and significantly shrinks monolith files', () => {
    const engineLines = fs.readFileSync(path.resolve('src/lib/pdfReaderEngine.ts'), 'utf8').split('\n').length;
    const reflowLines = fs.readFileSync(path.resolve('src/components/reader/ReaderReflowView.tsx'), 'utf8').split('\n').length;
    assert.ok(fs.existsSync(path.resolve('src/lib/pdfRangeTransports.ts')));
    assert.ok(fs.existsSync(path.resolve('src/lib/pdfAbbreviationScanner.ts')));
    assert.ok(fs.existsSync(path.resolve('src/components/reader/ReflowPageSection.tsx')));
    assert.ok(engineLines < 3600, `expected pdfReaderEngine.ts < 3600 lines, got ${engineLines}`);
    assert.ok(reflowLines < 3000, `expected ReaderReflowView.tsx < 3000 lines, got ${reflowLines}`);
  });

  it('extracts PdfReaderView gesture, shortcut, and modal host modules cleanly', () => {
    const readerLines = fs.readFileSync(path.resolve('src/components/PdfReaderView.tsx'), 'utf8').split('\n').length;
    assert.ok(fs.existsSync(path.resolve('src/hooks/useReaderTouchAndWheelGestures.ts')));
    assert.ok(fs.existsSync(path.resolve('src/hooks/useReaderKeyboardShortcuts.ts')));
    assert.ok(fs.existsSync(path.resolve('src/components/reader/ReaderModalHost.tsx')));
    assert.ok(readerLines < 6100, `expected PdfReaderView.tsx < 6100 lines, got ${readerLines}`);
  });

  it('keeps BiDi isolation and dir="auto" across markdown, notes, flashcards, and search snippets', () => {
    const md = fs.readFileSync(path.resolve('src/components/MarkdownRichText.tsx'), 'utf8');
    const search = fs.readFileSync(path.resolve('src/components/reader/ReaderSearchBar.tsx'), 'utf8');
    const cross = fs.readFileSync(path.resolve('src/components/reader/ReaderCrossLookupDrawer.tsx'), 'utf8');
    assert.ok(md.includes('[unicode-bidi:isolate]'), 'MarkdownRichText should isolate inline BiDi tokens');
    assert.ok(md.includes('dir="auto"'), 'MarkdownRichText blocks should use dir="auto"');
    assert.ok(md.includes('dir="ltr"'), 'MarkdownRichText code blocks/inline code should stay dir="ltr"');
    assert.ok(search.includes('dir="auto"') && search.includes('[unicode-bidi:isolate]'));
    assert.ok(cross.includes('dir="auto"') && cross.includes('[unicode-bidi:isolate]'));
  });

  it('wires NativeOcrPlugin, SyncConflictPickerModal, and StudyNotes/PdfReader modularity pass #2', () => {
    const mainActivity = fs.readFileSync(
      path.resolve('android/app/src/main/java/com/vade/clinicalreader/MainActivity.java'),
      'utf8'
    );
    const readerLines = fs.readFileSync(path.resolve('src/components/PdfReaderView.tsx'), 'utf8').split('\n').length;
    const notesLines = fs.readFileSync(path.resolve('src/components/StudyNotesWorkspace.tsx'), 'utf8').split('\n').length;
    assert.ok(fs.existsSync(path.resolve('android/app/src/main/java/com/vade/clinicalreader/NativeOcrPlugin.java')));
    assert.ok(mainActivity.includes('NativeOcrPlugin.class'));
    assert.ok(fs.existsSync(path.resolve('src/components/SyncConflictPickerModal.tsx')));
    assert.ok(fs.existsSync(path.resolve('src/components/notes/StudyNotesModalsHost.tsx')));
    assert.ok(fs.existsSync(path.resolve('src/components/notes/StudyNotesDesktopVaultRail.tsx')));
    assert.ok(fs.existsSync(path.resolve('src/hooks/useReaderAnnotationPointerTools.ts')));
    assert.ok(fs.existsSync(path.resolve('src/components/reader/ReaderScannedPageOcrBanner.tsx')));
    assert.ok(readerLines < 5700, `expected PdfReaderView.tsx < 5700 lines, got ${readerLines}`);
    assert.ok(notesLines < 4800, `expected StudyNotesWorkspace.tsx < 4800 lines, got ${notesLines}`);
  });
});


