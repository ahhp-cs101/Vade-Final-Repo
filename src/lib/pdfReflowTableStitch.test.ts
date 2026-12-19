import test from 'node:test';
import assert from 'node:assert/strict';
import { canStitchCrossPageTables } from './pdfReflowTableStitch';
import type { ReflowBlock } from './pdfReflowEngine';

function cell(text: string) {
  return { text, runs: [{ text }] };
}

test('canStitchCrossPageTables merges repeated-header tables across page boundaries and drops duplicate header', () => {
  const prevBlocks: ReflowBlock[] = [
    {
      id: 't1',
      pageNumber: 10,
      kind: 'table',
      text: 'Table 4.1 Beta blockers',
      yFraction: 0.7,
      tableData: {
        caption: 'Table 4.1 Beta blockers',
        hasHeaderRow: true,
        columnCount: 2,
        headers: [cell('Drug'), cell('Selectivity')],
        rows: [[cell('Metoprolol'), cell('Beta-1')]],
      },
    },
  ];
  const nextBlocks: ReflowBlock[] = [
    {
      id: 't2',
      pageNumber: 11,
      kind: 'table',
      text: 'Table 4.1 Beta blockers (continued)',
      yFraction: 0.1,
      tableData: {
        caption: 'Table 4.1 Beta blockers (continued)',
        hasHeaderRow: true,
        columnCount: 2,
        headers: [cell('Drug'), cell('Selectivity')],
        rows: [[cell('Propranolol'), cell('Non-selective')]],
      },
    },
  ];

  const stitch = canStitchCrossPageTables(prevBlocks, nextBlocks, false);
  assert.ok(stitch !== null);
  assert.equal(stitch.droppedRepeatedHeader, true);
  assert.equal(stitch.continuedRowsCount, 1);
  assert.equal(stitch.mergedTableData.rows.length, 2);
  assert.equal(stitch.mergedTableData.rows[1][0].text, 'Propranolol');
  assert.equal(canStitchCrossPageTables(prevBlocks, nextBlocks, true), null);
});

test('canStitchCrossPageTables merges body-only continuation table and rejects mismatched column counts', () => {
  const prevBlocks: ReflowBlock[] = [
    {
      id: 't1',
      pageNumber: 20,
      kind: 'table',
      text: 'Drugs',
      yFraction: 0.8,
      tableData: {
        hasHeaderRow: true,
        columnCount: 3,
        headers: [cell('Drug'), cell('Dose'), cell('Route')],
        rows: [[cell('Epinephrine'), cell('1 mg'), cell('IV')]],
      },
    },
  ];
  const contBlocks: ReflowBlock[] = [
    {
      id: 't2',
      pageNumber: 21,
      kind: 'table',
      text: '',
      yFraction: 0.08,
      tableData: {
        hasHeaderRow: false,
        columnCount: 3,
        headers: [],
        rows: [[cell('Amiodarone'), cell('300 mg'), cell('IV')]],
      },
    },
  ];
  const mismatchBlocks: ReflowBlock[] = [
    {
      id: 't3',
      pageNumber: 21,
      kind: 'table',
      text: '',
      yFraction: 0.08,
      tableData: {
        hasHeaderRow: false,
        columnCount: 2,
        headers: [],
        rows: [[cell('Key'), cell('Value')]],
      },
    },
  ];

  const ok = canStitchCrossPageTables(prevBlocks, contBlocks, false);
  assert.ok(ok !== null);
  assert.equal(ok.mergedTableData.rows.length, 2);
  assert.equal(canStitchCrossPageTables(prevBlocks, mismatchBlocks, false), null);
});
