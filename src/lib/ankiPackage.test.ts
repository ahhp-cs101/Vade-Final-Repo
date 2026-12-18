import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { exportStudyCardsToApkg, importStudyCardsFromApkg } from './ankiPackage';
import type { StudyCard } from '../types/vade';

const TINY_PNG_BYTES = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
  0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 0x08, 0x02, 0x00, 0x00, 0x00, 0x90, 0x77, 0x53,
  0xde, 0x00, 0x00, 0x00, 0x0c, 0x49, 0x44, 0x41, 0x54, 0x08, 0xd7, 0x63, 0xf8, 0xcf, 0xc0, 0x00,
  0x00, 0x03, 0x01, 0x01, 0x00, 0x18, 0xdd, 0x8d, 0xb0, 0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e,
  0x44, 0xae, 0x42, 0x60, 0x82,
]);

function makeCard(partial: Partial<StudyCard>): StudyCard {
  return {
    id: partial.id ?? 'c1',
    bookId: partial.bookId ?? 'book_1',
    bookTitle: partial.bookTitle ?? "Miller's Anesthesia",
    topicId: partial.topicId ?? 'topic_mh',
    topicTitle: partial.topicTitle ?? 'Malignant Hyperthermia',
    pageNumber: partial.pageNumber ?? 412,
    front: partial.front ?? 'First-line rescue drug?',
    back: partial.back ?? '**Dantrolene** 2.5 mg/kg IV',
    createdAt: partial.createdAt ?? 1_700_000_000_000,
    stabilityDays: partial.stabilityDays ?? 3,
    difficulty: partial.difficulty ?? 4.5,
    reps: partial.reps ?? 2,
    lapses: partial.lapses ?? 0,
    dueAt: partial.dueAt ?? 1_700_100_000_000,
    ...partial,
  };
}

describe('ankiPackage (.apkg export & import)', () => {
  it('round-trips Basic, Cloze, and Image Occlusion cards with embedded binary media', async () => {
    const basicCard = makeCard({
      id: 'card_basic',
      front: 'Dose of **Dantrolene** in MH crisis?',
      back: '2.5 mg/kg IV rapid bolus',
    });
    const clozeCard = makeCard({
      id: 'card_cloze',
      front: 'LAST rescue uses {{c1::20% lipid emulsion}} at {{c2::1.5 mL/kg}} IV bolus.',
      back: 'Repeat bolus q5min if unstable.',
    });
    const ioCard = makeCard({
      id: 'card_io',
      front: 'Identify the occluded cranial nerve branch',
      back: 'Recurrent laryngeal nerve',
      imageBlobId: 'blob_larynx_1',
      occlusionMasks: [
        { id: 'mask_1', x: 0.25, y: 0.4, width: 0.2, height: 0.12, label: 'RLN' },
        { id: 'mask_2', x: 0.6, y: 0.35, width: 0.18, height: 0.1, label: 'SLN' },
      ],
      activeOcclusionMaskId: 'mask_1',
    });

    const apkgBytes = await exportStudyCardsToApkg({
      deckName: 'Anesthesia Core',
      cards: [basicCard, clozeCard, ioCard],
      getImageBlob: async (blobId) =>
        blobId === 'blob_larynx_1' ? new Blob([TINY_PNG_BYTES], { type: 'image/png' }) : null,
    });

    assert.ok(apkgBytes.byteLength > 200);
    // ZIP magic header PK\x03\x04
    assert.equal(apkgBytes[0], 0x50);
    assert.equal(apkgBytes[1], 0x4b);

    const imported = await importStudyCardsFromApkg(apkgBytes);
    assert.equal(imported.deckName, 'Anesthesia Core');
    assert.equal(imported.noteCount, 3);
    assert.equal(imported.mediaCount, 1);
    assert.equal(imported.importedCards.length, 3);

    const [impBasic, impCloze, impIo] = imported.importedCards;
    assert.match(impBasic.front, /Dose of \*\*Dantrolene\*\*/);
    assert.equal(impBasic.back, '2.5 mg/kg IV rapid bolus');

    assert.ok(impCloze.front.includes('{{c1::20% lipid emulsion}}'));
    assert.ok(impCloze.front.includes('{{c2::1.5 mL/kg}}'));
    assert.equal(impCloze.back, 'Repeat bolus q5min if unstable.');

    assert.ok(impIo.imageAsset);
    assert.equal(impIo.imageAsset.mimeType, 'image/png');
    assert.deepEqual(Array.from(impIo.imageAsset.bytes), Array.from(TINY_PNG_BYTES));
    assert.equal(impIo.occlusionMasks?.length, 2);
    assert.equal(impIo.activeOcclusionMaskId, 'mask_1');

    // Duplicate suppression on re-import
    const reimport = await importStudyCardsFromApkg(apkgBytes, {
      existingCards: [basicCard, clozeCard, ioCard],
    });
    assert.equal(reimport.skippedDuplicateCount, 3);
    assert.equal(reimport.importedCards.length, 0);
  });
});
