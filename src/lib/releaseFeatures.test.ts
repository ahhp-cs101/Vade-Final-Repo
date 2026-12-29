import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { PdfAnnotation, StudyCard, StudyNote, TextbookMeta } from '../types/vade';
import { schedulePlan, weakTopics, estimateFinish } from './studyPlan';
import { duplicateNotes } from './studyNoteWorkflow';
import { clinicalQuestion, clinicalCategory } from './clinicalQuestions';
import { adjustMarkup, lassoHits, ocrWarnings } from './markupTools';
import { attachmentReport, previewRestore } from './restorePreview';
import { createAutosaveQueue } from './autosaveQueue';
import { journal } from './recoveryJournal';
import { filterAndGroupNotebookEntries } from './clinicalNotebook';

test('study plans alternate books and move missed work to the remaining weekdays', () => {
  const books = ['a','b'].map((id) => ({id,topics:[1,2].map((n) => ({bookId:id,id:id+n,status:'unread'}))})) as TextbookMeta[];
  const plan = {id:'x',name:'study',bookIds:['a','b'],days:[1,2],deadline:'2026-12-29'};
  const early = schedulePlan(plan,books,new Date(2026,11,28));
  assert.deepEqual(early.sessions[0].topics.map((t) => t.id), ['a1','b1']);
  books[0].topics[0].status = 'completed';
  books[0].topics[0].lastReadAt = new Date(2026,11,28).getTime();
  assert.equal(estimateFinish(books[0].topics,new Date(2026,11,29)), '2026-12-31');
  assert.equal(schedulePlan(plan,books,new Date(2026,11,29)).sessions[0].topics.length,3);
  assert.equal(schedulePlan(plan,books,new Date(2026,11,30)).sessions.length,0);
});
test('weak topic threshold separates identical topic IDs from different books', () => {
  const cards = [{bookId:'a',topicId:'q',reps:4,lapses:1},{bookId:'b',topicId:'q',reps:3,lapses:2}] as StudyCard[];
  assert.deepEqual(weakTopics(cards).map((t) => t.bookId),['a']);
});
test('clinical intents distinguish indications and contraindications without rewriting quoted queries', () => {
  assert.deepEqual(clinicalQuestion('What are the contraindications to spinal anesthesia?'),{terms:'spinal anesthesia',intent:'Contraindications'});
  assert.equal(clinicalCategory('Indications for surgery'),'Indications');
  assert.equal(clinicalQuestion('"causes of shock"').terms,'"causes of shock"');
  assert.equal(clinicalQuestion('treatment of asthma').terms,'asthma');
});
test('lasso selects crossing segments, transforms retain pressure and stay in bounds', () => {
  const ink = {kind:'ink',source:'vade',rects:[{x1:0,y1:0,x2:10,y2:10}],strokes:[[{x:0,y:5,p:.3},{x:10,y:5}]]} as PdfAnnotation;
  assert.deepEqual(lassoHits([ink],[{x:3,y:3},{x:8,y:3},{x:8,y:8},{x:3,y:8}]),[ink]);
  const moved = adjustMarkup(ink,40,40,100,-100,2);
  assert.deepEqual(moved.rects[0],{x1:20,x2:40,y1:0,y2:20});
  assert.equal(moved.strokes?.[0][0].p,.3);
  assert.equal(ink.rects[0].x1,0);
});
test('ink descriptions are searchable with inclusive date and color filters', () => {
  const annotations = [{kind:'ink',noteText:'Airway sketch',pageNumber:2,color:'rose',createdAt:new Date(2026,1,1,22).getTime()}] as PdfAnnotation[];
  const params = {annotations,books:[],query:'airway',since:'2026-02-01',until:'2026-02-01'};
  assert.equal(filterAndGroupNotebookEntries(params).entries.length,1);
  assert.equal(filterAndGroupNotebookEntries({...params,color:'sage'}).entries.length,0);
  assert.equal(filterAndGroupNotebookEntries({...params,since:'2026-02-02'}).entries.length,0);
});
test('duplicate comparison ignores whitespace but preserves numbers, case and empty drafts', () => {
  const notes = ['A 1 mg','A\n1 mg','A 10 mg','a 1 mg','',''].map((content) => ({content})) as StudyNote[];
  assert.deepEqual(duplicateNotes(notes),[notes.slice(0,2)]);
  assert.ok(ocrWarnings('1 . 5 mg').some((m) => m.includes('decimal')));
});
test('restore preview accounts for changed and removed records and flags missing media', () => {
  const base = {books:[],annotations:[],logs:[],cards:[],studyNotes:[{id:'1',updatedAt:1},{id:'2',updatedAt:1}] as StudyNote[]};
  const next = {...base,studyNotes:[{id:'1',updatedAt:2},{id:'3',updatedAt:2}] as StudyNote[]};
  assert.deepEqual(previewRestore(base,next,'replace').find((r) => r.name === 'Notes'),{name:'Notes',added:1,changed:1,removed:1});
  assert.equal(previewRestore(base,next,'merge').find((r) => r.name === 'Notes')?.removed,0);
  assert.equal(attachmentReport({...base,cards:[{imageBlobId:'x'}] as StudyCard[]}).missing,1);
});
test('interrupted writes retain the newest journal entry until committed or cancelled', async () => {
  const data = new Map<string,string>();
  const old = Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    setItem:data.set.bind(data),getItem:data.get.bind(data),removeItem:data.delete.bind(data),
  }});
  try {
    const record = journal<StudyNote>('note');
    const note = {id:'1',content:'first'} as StudyNote;
    const stale = record(note);
    const queue = createAutosaveQueue<StudyNote>(async () => {},record);
    queue.schedule({...note,content:'second'},1000);
    stale?.();
    assert.match([...data.values()][0],/second/);
    await queue.flush();
    assert.equal(data.size,0);
    queue.schedule(note,1000);
    queue.cancel('1');
    assert.equal(data.size,0);
  } finally {
    if (old) Object.defineProperty(globalThis,'localStorage',old);
    else Reflect.deleteProperty(globalThis,'localStorage');
  }
});
