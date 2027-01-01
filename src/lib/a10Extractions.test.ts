import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist';
import {
  readEmbeddedPdfAnnotations,
  readPageInternalLinks,
} from './pdfPageLinksAndAnnotations';
import {
  classifyAndMergeVisualRegions,
  detectEquationRegionsFromSpans,
  extractShadedBoxesFromVectors,
} from './pdfReflowVisualRegions';
import {
  collectInlineFootnotesFromBlocks,
  collectWordTokensFromText,
  getExtendedTaskGlyph,
  type WordTrackerState,
} from './markdownRichTextTokens';
import { parseMarkdownDocument } from './markdownEngine';

describe('A10 extracted modules', () => {
  describe('pdfPageLinksAndAnnotations', () => {
    it('maps embedded annotations into canonical highlight/underline/ink/note records', async () => {
      const mockPage = {
        getViewport: () => ({
          width: 600,
          height: 800,
          transform: [1, 0, 0, -1, 0, 800],
          convertToViewportPoint: (x: number, y: number) => [x, 800 - y],
          convertToViewportRectangle: (rect: number[]) => [
            rect[0],
            800 - rect[3],
            rect[2],
            800 - rect[1],
          ],
        }),
        getAnnotations: async () => [
          {
            id: 'h1',
            subtype: 'Highlight',
            rect: [50, 700, 200, 720],
            color: [248, 216, 76],
            contents: 'Key pearl',
          },
          {
            id: 'i1',
            subtype: 'Ink',
            inkLists: [new Float32Array([10, 10, 20, 25])],
            color: [125, 224, 181],
          },
          {
            id: 't1',
            subtype: 'Text',
            rect: [100, 600, 120, 620],
            contentsObj: { str: 'Sticky note' },
          },
        ],
      } as unknown as PDFPageProxy;

      const annots = await readEmbeddedPdfAnnotations(mockPage, 'book-1', 4);
      assert.equal(annots.length, 3);
      assert.equal(annots[0].kind, 'highlight');
      assert.equal(annots[0].color, 'amber');
      assert.equal(annots[0].noteText, 'Key pearl');
      assert.equal(annots[1].kind, 'ink');
      assert.equal(annots[1].color, 'sage');
      assert.equal(annots[1].strokes?.[0].length, 2);
      assert.equal(annots[2].kind, 'note');
      assert.equal(annots[2].noteText, 'Sticky note');
    });

    it('resolves internal links, named actions, and sanitizes external URLs with memoization', async () => {
      let getDestCalls = 0;
      let getPageIndexCalls = 0;
      const mockDoc = {
        numPages: 50,
        getDestination: async (name: string) => {
          getDestCalls += 1;
          return name === 'ch2' ? [{ num: 12, gen: 0 }, { name: 'XYZ' }, 0, 720, null] : null;
        },
        getPageIndex: async () => {
          getPageIndexCalls += 1;
          return 11;
        },
      } as unknown as PDFDocumentProxy;

      const mockPage = {
        getViewport: () => ({
          width: 600,
          height: 800,
          transform: [1, 0, 0, -1, 0, 800],
          convertToViewportPoint: (x: number, y: number) => [x, 800 - y],
          convertToViewportRectangle: (rect: number[]) => [
            rect[0],
            800 - rect[3],
            rect[2],
            800 - rect[1],
          ],
        }),
        getAnnotations: async () => [
          { id: 'l1', subtype: 'Link', rect: [10, 10, 100, 30], dest: 'ch2' },
          { id: 'l2', subtype: 'Link', rect: [10, 40, 100, 60], dest: 'ch2' },
          { id: 'l3', subtype: 'Link', rect: [10, 70, 100, 90], action: 'NextPage' },
          { id: 'l4', subtype: 'Link', rect: [10, 100, 100, 120], url: 'https://example.org/ref' },
          { id: 'l5', subtype: 'Link', rect: [10, 130, 100, 150], url: 'javascript:alert(1)' },
        ],
      } as unknown as PDFPageProxy;

      const links = await readPageInternalLinks(mockDoc, mockPage, 1);
      assert.equal(getDestCalls, 1);
      assert.equal(getPageIndexCalls, 1);
      assert.deepEqual(
        links.map((l) => l.kind),
        ['internal', 'internal', 'named_action', 'external']
      );
      assert.equal(links[0].kind === 'internal' ? links[0].targetPage : null, 12);
      assert.equal(links[2].kind === 'named_action' ? links[2].namedAction : null, 'NextPage');
      assert.equal(
        links[3].kind === 'external' ? links[3].url : null,
        'https://example.org/ref'
      );
    });
  });

  describe('pdfReflowVisualRegions', () => {
    it('classifies shaded banners, callout boxes, tables, and display equations', () => {
      const page = {
        pageNumber: 2,
        pageWidth: 600,
        pageHeight: 800,
        spans: [
          { str: 'Clinical Management', x: 50, y: 740, width: 180, height: 14, fontSize: 13 },
          { str: 'Monitor electrolytes closely', x: 55, y: 650, width: 220, height: 11, fontSize: 10 },
          { str: 'every six hours during therapy.', x: 55, y: 634, width: 220, height: 11, fontSize: 10 },
          { str: 'pH = pKa + log(HCO3 / 0.03 × PaCO2)', x: 140, y: 400, width: 240, height: 12, fontSize: 11 },
          { str: 'Table 1. Vasopressors', x: 50, y: 280, width: 160, height: 11, fontSize: 10 },
          { str: 'Drug', x: 55, y: 255, width: 40, height: 10, fontSize: 10 },
          { str: 'Receptor', x: 220, y: 255, width: 60, height: 10, fontSize: 10 },
          { str: 'Norepinephrine', x: 55, y: 235, width: 90, height: 10, fontSize: 10 },
          { str: 'Alpha-1 > Beta-1', x: 220, y: 235, width: 95, height: 10, fontSize: 10 },
        ],
      };

      const vectors = [
        { x1: 42, y1: 734, x2: 320, y2: 758, isFilled: true, isStroked: false, isRule: false, fillHex: '#D0E8F5' },
        { x1: 42, y1: 620, x2: 340, y2: 676, isFilled: true, isStroked: true, isRule: false, fillHex: '#F3F7FA' },
        { x1: 48, y1: 268, x2: 360, y2: 269, isFilled: false, isStroked: true, isRule: true },
        { x1: 48, y1: 247, x2: 360, y2: 248, isFilled: false, isStroked: true, isRule: true },
        { x1: 48, y1: 226, x2: 360, y2: 227, isFilled: false, isStroked: true, isRule: true },
        { x1: 48, y1: 210, x2: 360, y2: 211, isFilled: false, isStroked: true, isRule: true },
      ];

      const shaded = extractShadedBoxesFromVectors({ page, vectorPrimitives: vectors });
      assert.equal(shaded.some((b) => b.kind === 'heading-banner'), true);
      assert.equal(shaded.some((b) => b.kind === 'callout-box'), true);

      const eqs = detectEquationRegionsFromSpans(page, vectors);
      assert.ok(eqs.length >= 1);

      const regions = classifyAndMergeVisualRegions({
        page,
        rasterRects: [],
        vectorPrimitives: vectors,
      });
      assert.equal(
        regions.some((r) => r.kind === 'table' && Boolean(r.caption?.includes('Table 1'))),
        true
      );
      assert.equal(regions.some((r) => Boolean(r.isEquation)), true);
    });
  });

  describe('markdownRichTextTokens', () => {
    it('maps extended task glyphs accurately', () => {
      assert.equal(getExtendedTaskGlyph('x', true), '✓');
      assert.equal(getExtendedTaskGlyph('/', false), '◐');
      assert.equal(getExtendedTaskGlyph('-', false), '—');
      assert.equal(getExtendedTaskGlyph('!', false), '!');
      assert.equal(getExtendedTaskGlyph('*', false), '★');
      assert.equal(getExtendedTaskGlyph(' ', false), '');
    });

    it('collects inline footnotes across nested callouts and tables in document order', () => {
      const doc = parseMarkdownDocument(
        [
          '> [!tip] Key Pearl',
          '> Start fluids^[First inline note] early.',
          '',
          '| Drug | Dose |',
          '| --- | --- |',
          '| Epi | 1 mg^[Second inline note] |',
        ].join('\n')
      );
      const inlineFootnotes = collectInlineFootnotesFromBlocks(doc.blocks);
      assert.equal(inlineFootnotes.length, 2);
    });

    it('tracks word tokens and marks cross-run hyphenated words consistently', () => {
      const tracker: WordTrackerState = {
        enabled: true,
        pageNumber: 1,
        words: [],
        activeMeta: { blockId: 'b1', blockKind: 'paragraph' },
      };
      collectWordTokensFromText('cardio-', tracker);
      collectWordTokensFromText('pulmonary arrest', tracker);
      assert.deepEqual(
        tracker.words.map((w) => w.text),
        ['cardio-', 'pulmonary', 'arrest']
      );
      assert.equal(tracker.words[0].joinedWithNext, true);
      assert.equal(tracker.words[0].blockId, 'b1');
    });
  });
});
