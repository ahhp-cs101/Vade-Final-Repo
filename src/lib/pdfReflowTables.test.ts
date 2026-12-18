import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canStitchCrossPageTables,
  extractStructuredTableDataFromSpans,
} from './pdfReflowTables';
import type { PositionedSpan, ReflowBlock } from './pdfReflowPrimitives';

function makeSpan(
  str: string,
  x: number,
  y: number,
  fontSize = 10,
  bold = false
): PositionedSpan {
  return {
    str,
    x,
    y,
    width: Math.max(10, str.length * fontSize * 0.5),
    height: fontSize,
    fontSize,
    fontName: bold ? 'Helvetica-Bold' : 'Helvetica',
  };
}

test('extractStructuredTableDataFromSpans merges nested col-0 and col-1 body rowSpans respecting group boundaries', () => {
  const spans: PositionedSpan[] = [
    // Header row (y=720)
    makeSpan('Class', 50, 720, 10, true),
    makeSpan('Agent', 140, 720, 10, true),
    makeSpan('Route', 250, 720, 10, true),
    makeSpan('Dose', 340, 720, 10, true),
    // Row 0: Opioids | Morphine | IV | 2-5 mg (y=695)
    makeSpan('Opioids', 50, 695, 10),
    makeSpan('Morphine', 140, 695, 10),
    makeSpan('IV', 250, 695, 10),
    makeSpan('2-5 mg', 340, 695, 10),
    // Row 1: _ | _ | PO | 15-30 mg (y=675)
    makeSpan('PO', 250, 675, 10),
    makeSpan('15-30 mg', 340, 675, 10),
    // Row 2: _ | Hydromorphone | IV | 0.5-1 mg (y=655)
    makeSpan('Hydromorphone', 140, 655, 10),
    makeSpan('IV', 250, 655, 10),
    makeSpan('0.5-1 mg', 340, 655, 10),
    // Row 3: _ | _ | PO | 2-4 mg (y=635)
    makeSpan('PO', 250, 635, 10),
    makeSpan('2-4 mg', 340, 635, 10),
    // Row 4: Non-Opioids | Ketorolac | IV | 15-30 mg (y=615)
    makeSpan('Non-Opioids', 50, 615, 10),
    makeSpan('Ketorolac', 140, 615, 10),
    makeSpan('IV', 250, 615, 10),
    makeSpan('15-30 mg', 340, 615, 10),
  ];

  const table = extractStructuredTableDataFromSpans(spans, {
    x1: 40,
    y1: 600,
    x2: 450,
    y2: 735,
  });

  assert.ok(table);
  assert.equal(table.columnCount, 4);
  assert.equal(table.rows.length, 5);
  // Row 0: Opioids (rowSpan=4), Morphine (rowSpan=2), IV, 2-5 mg
  assert.equal(table.rows[0][0].text, 'Opioids');
  assert.equal(table.rows[0][0].rowSpan, 4);
  assert.equal(table.rows[0][1].text, 'Morphine');
  assert.equal(table.rows[0][1].rowSpan, 2);
  // Row 1 omits both col 0 and col 1 -> only Route & Dose
  assert.equal(table.rows[1].length, 2);
  assert.equal(table.rows[1][0].text, 'PO');
  // Row 2 omits col 0, keeps Hydromorphone with rowSpan=2
  assert.equal(table.rows[2].length, 3);
  assert.equal(table.rows[2][0].text, 'Hydromorphone');
  assert.equal(table.rows[2][0].rowSpan, 2);
  // Row 4 starts new Class boundary
  assert.equal(table.rows[4][0].text, 'Non-Opioids');
  assert.equal(table.rows[4][0].rowSpan, undefined);
});

function makeTableBlock(
  id: string,
  pageNumber: number,
  caption: string | undefined,
  hasHeaderRow: boolean,
  headers: string[],
  rows: string[][]
): ReflowBlock {
  return {
    id,
    pageNumber,
    kind: 'table',
    text: caption || 'table',
    yFraction: 0.2,
    tableData: {
      caption,
      hasHeaderRow,
      columnCount: headers.length,
      headers: headers.map((h) => ({ text: h, runs: [{ text: h }], isHeader: true })),
      ...(hasHeaderRow
        ? { headerRows: [headers.map((h) => ({ text: h, runs: [{ text: h }], isHeader: true }))] }
        : undefined),
      rows: rows.map((r) => r.map((c) => ({ text: c, runs: [{ text: c }], isHeader: false }))),
    },
  };
}

test('canStitchCrossPageTables merges continuation tables across pages and blocks unrelated numbered tables', () => {
  const prevTail = makeTableBlock(
    'p12-t0',
    12,
    'Table 4-1. Vasopressor Dosing',
    true,
    ['Agent', 'Dose', 'Receptor'],
    [
      ['Norepinephrine', '2-30 mcg/min', 'Alpha-1 > Beta-1'],
      ['Phenylephrine', '20-200 mcg/min', 'Pure Alpha-1'],
    ]
  );

  // Explicit (continued) caption + repeated header
  const nextCont = makeTableBlock(
    'p13-t0',
    13,
    'Table 4-1 (continued)',
    true,
    ['Agent', 'Dose', 'Receptor'],
    [['Vasopressin', '0.03 units/min', 'V1 receptor']]
  );

  const stitched = canStitchCrossPageTables([prevTail], [nextCont], false);
  assert.ok(stitched);
  assert.equal(stitched.mergedTableData.rows.length, 3);
  assert.equal(stitched.mergedTableData.rows[2][0].text, 'Vasopressin');
  assert.equal(stitched.mergedTableData.continuationRowIndex, 2);
  assert.equal(stitched.mergedTableData.continuedOnPage, 13);

  // Headerless continuation overflow on top of page 13
  const nextHeaderless = makeTableBlock(
    'p13-t0',
    13,
    undefined,
    false,
    ['Vasopressin', '0.03 units/min', 'V1 receptor'],
    [['Vasopressin', '0.03 units/min', 'V1 receptor']]
  );
  const stitchedHeaderless = canStitchCrossPageTables([prevTail], [nextHeaderless], false);
  assert.ok(stitchedHeaderless);
  assert.equal(stitchedHeaderless.mergedTableData.rows.length, 3);

  // Unrelated next numbered table does NOT stitch
  const unrelated = makeTableBlock(
    'p13-t0',
    13,
    'Table 4-2. Inotrope Dosing',
    true,
    ['Agent', 'Dose', 'Receptor'],
    [['Milrinone', '0.375 mcg/kg/min', 'PDE-3']]
  );
  assert.equal(canStitchCrossPageTables([prevTail], [unrelated], false), null);

  // Topic boundary prevents stitching
  assert.equal(canStitchCrossPageTables([prevTail], [nextCont], true), null);
});
