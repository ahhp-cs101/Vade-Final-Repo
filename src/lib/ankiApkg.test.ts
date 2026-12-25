import test from 'node:test';
import assert from 'node:assert/strict';
import { strToU8, unzipSync, zipSync } from 'fflate';
import { exportCardsToApkg, importCardsFromApkg } from './ankiApkg';
import type { StudyCard } from '../types/vade';

test('ankiApkg round-trips Basic, Cloze, and Image Occlusion cards with embedded media', async () => {
  const tinyPngDataUrl =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

  const sampleCards: StudyCard[] = [
    {
      id: 'c1',
      bookId: 'b1',
      bookTitle: 'Anesthesia Secrets',
      topicId: 't1',
      topicTitle: 'Airway',
      pageNumber: 12,
      front: 'What is the induction dose of propofol?',
      back: '1.5–2.5 mg/kg IV',
      createdAt: 1000,
      stabilityDays: 4,
      difficulty: 4,
      reps: 2,
      lapses: 0,
      dueAt: 5000,
    },
    {
      id: 'c2',
      bookId: 'b1',
      bookTitle: 'Anesthesia Secrets',
      topicId: 't1',
      topicTitle: 'Airway',
      pageNumber: 14,
      front: 'Sugammadex reverses {{c1::rocuronium}} and vecuronium.',
      back: 'Gamma-cyclodextrin chelator',
      imageDataUrl: tinyPngDataUrl,
      occlusionMasks: [{ id: 'm1', x: 0.1, y: 0.2, width: 0.3, height: 0.2 }],
      activeOcclusionMaskId: 'm1',
      createdAt: 2000,
      stabilityDays: 0,
      difficulty: 5,
      reps: 0,
      lapses: 0,
      dueAt: 2000,
    },
  ];

  const exported = await exportCardsToApkg({
    deckName: 'Vade Airway Deck',
    cards: sampleCards,
  });

  assert.equal(exported.exportedCount, 2);
  assert.equal(exported.mediaCount, 1);
  assert.equal(exported.fileName, 'vade-airway-deck.apkg');
  assert.ok(exported.bytes.byteLength > 200);

  const imported = await importCardsFromApkg(exported.bytes, { nowMs: 9000 });
  assert.equal(imported.deckName, 'Vade Airway Deck');
  assert.equal(imported.cards.length, 2);
  assert.equal(imported.mediaCount, 1);
  assert.match(imported.cards[0].front, /induction dose of propofol/i);
  assert.match(imported.cards[0].back, /1\.5–2\.5 mg\/kg IV/);
  assert.match(imported.cards[1].front, /\{\{c1::rocuronium\}\}/);
  assert.ok(imported.cards[1].imageDataUrl?.startsWith('data:image/png;base64,'));
});

test('ankiApkg safely handles null media manifest JSON and blocks SVG image data URLs on export', async () => {
  const exported = await exportCardsToApkg({
    deckName: 'Null Media Test',
    cards: [
      {
        id: 'c-svg',
        bookId: 'b1',
        bookTitle: 'Book',
        topicId: 't1',
        topicTitle: 'Topic',
        pageNumber: 1,
        front: 'Card front',
        back: 'Card back',
        imageDataUrl: 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=',
        createdAt: 1000,
        stabilityDays: 0,
        difficulty: 5,
        reps: 0,
        lapses: 0,
        dueAt: 1000,
      },
    ],
  });
  assert.equal(exported.mediaCount, 0);

  const entries = unzipSync(exported.bytes);
  entries['media'] = strToU8('null');
  const mutated = zipSync(entries);
  const imported = await importCardsFromApkg(mutated, { nowMs: 9000 });
  assert.equal(imported.cards.length, 1);
  assert.equal(imported.mediaCount, 0);
});
