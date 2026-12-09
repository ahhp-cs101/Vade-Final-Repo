import test from 'node:test';
import assert from 'node:assert/strict';
import { buildTopicsFromOutline } from './topicEngine';
import {
  buildTocTreeIndex,
  computeInitialExpandedParentIds,
  computeVisibleTocRows,
} from './tocTree';

test('tocTree collapses large chapter trees by default while auto-expanding the active topic branch and search matches', () => {
  const outline = Array.from({ length: 12 }, (_, idx) => ({
    title: String(idx + 1),
    pageNumber: 36 + idx * 2,
    children: [
      {
        title: idx === 4 ? 'Anaphylaxis Crisis' : `Clinical Topic ${idx + 1}`,
        pageNumber: 36 + idx * 2,
        children: [],
      },
    ],
  }));

  const { topics } = buildTopicsFromOutline('book1', outline, 100);
  const index = buildTocTreeIndex(topics);
  assert.equal(index.roots.length, 12);
  assert.equal(index.anyHasChildren, true);

  // Active child under chapter 5 auto-expands chapter 5 only
  const anaphylaxisLeaf = topics.find((t) => !t.isContainerNode && t.title === 'Anaphylaxis Crisis');
  assert.ok(anaphylaxisLeaf);
  const initialExpanded = computeInitialExpandedParentIds(index, anaphylaxisLeaf.id);
  assert.equal(initialExpanded.size, 1);
  assert.equal(initialExpanded.has(anaphylaxisLeaf.parentId!), true);

  const visibleInitial = computeVisibleTocRows(index, initialExpanded, '');
  // 12 root rows + 1 expanded child row under chapter 5 = 13
  assert.equal(visibleInitial.length, 13);
  const expandedRow = visibleInitial.find((r) => r.topic.id === anaphylaxisLeaf.id);
  assert.equal(expandedRow?.depth, 1);

  // Searching reveals matching child topic alongside its expanded ancestor parent
  const filtered = computeVisibleTocRows(index, new Set<string>(), 'Anaphylaxis');
  assert.equal(filtered.length, 2);
  assert.equal(filtered[0].topic.title, '5 · Anaphylaxis Crisis');
  assert.equal(filtered[0].isExpanded, true);
  assert.equal(filtered[1].topic.title, 'Anaphylaxis Crisis');
  assert.equal(filtered[1].depth, 1);
});

test('tocTree auto-expands concise top-level Part containers (<= 8 roots)', () => {
  const { topics } = buildTopicsFromOutline(
    'parts_book',
    [
      {
        title: 'Part I',
        pageNumber: 10,
        children: [
          { title: 'Airway Physiology', pageNumber: 10, children: [] },
          { title: 'Preoperative Assessment', pageNumber: 16, children: [] },
        ],
      },
      {
        title: 'Part II',
        pageNumber: 25,
        children: [{ title: 'Volatile Anesthetics', pageNumber: 25, children: [] }],
      },
    ],
    40
  );

  const index = buildTocTreeIndex(topics);
  const expanded = computeInitialExpandedParentIds(index);
  const visible = computeVisibleTocRows(index, expanded, '');

  // Both Part I and Part II start expanded: 2 parts + 3 child topics = 5 visible rows
  assert.equal(visible.length, 5);
  assert.equal(visible[0].topic.title, 'Part I · Airway Physiology');
  assert.equal(visible[0].isExpanded, true);
  assert.equal(visible[1].topic.title, 'Airway Physiology');
  assert.equal(visible[1].depth, 1);
});

test('tocTree expands, collapses, and filters 4-level nested outline trees cleanly', () => {
  const { topics } = buildTopicsFromOutline(
    'deep_book',
    [
      {
        title: 'Part I: Critical Care',
        pageNumber: 10,
        children: [
          {
            title: 'Section A: Shock',
            pageNumber: 10,
            children: [
              {
                title: '1. Septic Shock',
                pageNumber: 10,
                children: [
                  { title: '1.1 Vasopressor Selection', pageNumber: 12, children: [] },
                  { title: '1.2 Fluid Resuscitation', pageNumber: 16, children: [] },
                ],
              },
            ],
          },
        ],
      },
    ],
    50
  );

  const leaf = topics.find((t) => !t.isContainerNode && t.title === '1.2 Fluid Resuscitation');
  assert.ok(leaf);
  assert.equal(leaf.depth, 3);

  const index = buildTocTreeIndex(topics);
  // Active deep leaf auto-expands all 3 ancestor levels
  const expanded = computeInitialExpandedParentIds(index, leaf.id);
  const visible = computeVisibleTocRows(index, expanded, '');
  assert.deepEqual(
    visible.map((r) => [r.topic.title, r.depth]),
    [
      ['Part I: Critical Care', 0],
      ['Section A: Shock', 1],
      ['1. Septic Shock', 2],
      ['1.1 Vasopressor Selection', 3],
      ['1.2 Fluid Resuscitation', 3],
    ]
  );

  // Searching for a depth-3 leaf reveals the complete 4-level ancestor trail
  const searchRows = computeVisibleTocRows(index, new Set<string>(), 'Vasopressor');
  assert.deepEqual(
    searchRows.map((r) => [r.topic.title, r.depth]),
    [
      ['Part I: Critical Care', 0],
      ['Section A: Shock', 1],
      ['1. Septic Shock', 2],
      ['1.1 Vasopressor Selection', 3],
    ]
  );
});
