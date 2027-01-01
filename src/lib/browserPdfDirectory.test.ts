import test from 'node:test';
import assert from 'node:assert/strict';
import {
  collectPdfsFromBrowserDirectory,
  type BrowserDirectoryHandle,
  type BrowserFileHandle,
} from './browserPdfDirectory';

function directory(name: string, ...entries: (BrowserDirectoryHandle | BrowserFileHandle)[]): BrowserDirectoryHandle {
  return {
    name,
    kind: 'directory',
    async *values() { yield* entries; },
    async getFileHandle() { throw new Error('Relinking must not request write access'); },
  };
}

test('PDF discovery keeps distinct relative paths and skips inaccessible entries', async () => {
  const book: BrowserFileHandle = {
    name: 'Study.PDF', kind: 'file', getFile: async () => new File(['pdf'], 'Study.PDF'),
  };
  const root = directory('library',
    { ...book, name: 'locked.pdf', getFile: async () => { throw new Error('Denied'); } },
    { ...book, name: 'notes.txt' },
    book, directory('course', book, directory('archive', book)),
  );
  const found = await collectPdfsFromBrowserDirectory(root, 1);
  assert.deepEqual(found.map(file => file.id), ['Study.PDF_3', 'course/Study.PDF_3']);
  assert.equal(await found[1].file?.text(), 'pdf');
});

test('a denied directory scan reports failure instead of a successful empty scan', async () => {
  const root = directory('library');
  root.values = async function* () { throw new Error('Permission expired'); };
  await assert.rejects(collectPdfsFromBrowserDirectory(root), /Permission expired/);
});
