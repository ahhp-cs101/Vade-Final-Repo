import test from 'node:test';
import assert from 'node:assert/strict';
import {
  base64ToUint8Array,
  hydrateNativeObsidianCollection,
  isNativeAndroid,
  uint8ArrayToBase64,
} from './nativeSafBridge';

test('uint8ArrayToBase64 and base64ToUint8Array round-trip binary PDF chunks losslessly', () => {
  const sample = new Uint8Array(70_000);
  for (let i = 0; i < sample.length; i++) {
    sample[i] = (i * 31 + 7) & 0xff;
  }
  const encoded = uint8ArrayToBase64(sample);
  const decoded = base64ToUint8Array(encoded);
  assert.equal(decoded.byteLength, sample.byteLength);
  assert.equal(decoded[0], sample[0]);
  assert.equal(decoded[32_768], sample[32_768]);
  assert.equal(decoded[sample.length - 1], sample[sample.length - 1]);
});

test('isNativeAndroid returns false cleanly in Node/Web runtime', () => {
  assert.equal(isNativeAndroid(), false);
});

test('hydrateNativeObsidianCollection normalizes inline markdown files and counts missing-content entries', async () => {
  const progress: Array<[number, number]> = [];
  const hydrated = await hydrateNativeObsidianCollection(
    {
      vaultName: 'Clinical Notes',
      skippedBinaryCount: 3,
      skippedHiddenCount: 2,
      skippedErrorCount: 1,
      markdownFiles: [
        {
          relativePath: 'ICU/Sepsis.md',
          name: 'Sepsis.md',
          content: '# Sepsis\nNorepinephrine first line.',
          lastModified: 1700000000000,
          fileSizeBytes: 38,
        },
        {
          relativePath: 'Broken.md',
          name: 'Broken.md',
          content: null,
          lastModified: 1700000001000,
          fileSizeBytes: 0,
        },
      ],
    },
    (done, total) => progress.push([done, total])
  );

  assert.equal(hydrated.vaultName, 'Clinical Notes');
  assert.equal(hydrated.skippedBinaryCount, 3);
  assert.equal(hydrated.skippedHiddenCount, 2);
  assert.equal(hydrated.skippedErrorCount, 2);
  assert.equal(hydrated.files.length, 1);
  assert.equal(hydrated.files[0].relativePath, 'ICU/Sepsis.md');
  assert.deepEqual(progress[progress.length - 1], [2, 2]);
});
