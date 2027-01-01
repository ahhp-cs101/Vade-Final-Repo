import 'fake-indexeddb/auto';
import test from 'node:test';
import assert from 'node:assert/strict';
import {compareTextLayerWithOcr as compare} from './ocrComparison';
import {approveText,clearReport,previousText,readComparison,readReport,recordComparison} from './ocrReview';
import {deletePageTextIndexForBook,getIndexedPageEntry,savePageTextEntries} from './pageIndexStorage';
import {sharedPageTextLruCache} from './searchIndexEngine';
import type {PDFDocumentProxy} from 'pdfjs-dist';

test('word overlap cannot hide a clinical discrepancy',()=>{
  const text='Patient weight 70 kg. Record the dose as 0.5 mg and check the label before entering it in the chart.';
  for(const change of ['5 mg','0.5 mcg','0.5 mg 0.5 mg','0.5 mg%']){
    assert.equal(compare(text,text.replace('0.5 mg',change)).status,'critical');
  }
  assert.equal(compare('Do not administer','Do administer').status,'critical');
  assert.equal(compare('Avoid aspirin','aspirin').status,'critical');
  assert.equal(compare('٠٫٥ ملغ','0.5 ملغ').status,'match');
  assert.equal(compare('٠٫٥ ملغ','٥ ملغ').status,'critical');
  assert.equal(compare(text+' Aspirin',text+' Atropine').status,'mismatch');
  assert.equal(compare('Record heart rate and blood pressure.','Completely unrelated words from another page.').shouldReplace,false);
  assert.equal(compare('','New scan').status,'missing');
  assert.equal(compare('Old scan','').status,'failed');
});

test('verification never overwrites OCR, approved edits can roll back and stale saves abort',async()=>{
  const bookId='test-ocr';
  const row={id:bookId+'::1',bookId,pageNumber:1,text:'0.5 mg',updatedAt:1,indexVersion:2,ocr:true};
  await savePageTextEntries([row]);
  await recordComparison(bookId,1,'0.5 mg','5 mg');
  assert.equal((await readReport(bookId))[0].status,'critical');
  assert.equal((await readComparison(bookId,1))?.candidate,'5 mg');
  await savePageTextEntries([{...row,ocr:false,text:''}]);
  assert.equal(sharedPageTextLruCache.get(bookId,1),row.text);
  assert.equal((await getIndexedPageEntry(bookId,1))?.text,row.text);
  const approved=await approveText(bookId,1,'verified correction',row,'');
  await assert.rejects(approveText(bookId,1,'stale text',row,''));
  await savePageTextEntries([row]);
  assert.equal(sharedPageTextLruCache.get(bookId,1),approved.text);
  assert.equal((await readReport(bookId))[0].status,'reviewed');
  await recordComparison(bookId,2,'Old text','Candidate mismatch');
  assert.equal((await readReport(bookId)).length,2);
  await clearReport(bookId);
  assert.deepEqual((await readReport(bookId)).map(r=>[r.page,r.status]),[[1,'reviewed']]);
  assert.equal(await readComparison(bookId,1),undefined);
  assert.equal(await readComparison(bookId,2),undefined);
  const prior=await previousText(bookId,1);
  assert.equal(prior?.text,row.text);
  await approveText(bookId,1,prior!.text,approved,'');
  assert.equal(sharedPageTextLruCache.get(bookId,1),row.text);
  await deletePageTextIndexForBook(bookId);
  assert.equal((await previousText(bookId,1))?.text,approved.text);
  assert.equal(sharedPageTextLruCache.get(bookId,1),row.text);
  await deletePageTextIndexForBook(bookId,{includeUserCorrections:true});
  assert.equal(await previousText(bookId,1),undefined);
  assert.equal(sharedPageTextLruCache.get(bookId,1),undefined);
});

test('whole-book OCR resumes after interruption, retries errors, and never writes page text',async()=>{
  const {verifyBookOcr}=await import('./verifyBookOcr');
  const id='resume-ocr';
  const ctrl=new AbortController();
  const open=async()=>({pdfDoc:{numPages:3} as PDFDocumentProxy,destroy:async()=>{}});
  const extract=async()=>({text:'Dose 0.5 mg'});
  await verifyBookOcr(id,open,extract,{signal:ctrl.signal,ocrPageFn:async()=> 'Dose 5 mg',
    onProgress:n=>{if(n===1)ctrl.abort();}});
  assert.deepEqual((await readReport(id)).map(r=>r.status),['critical']);
  const seen:number[]=[];
  await verifyBookOcr(id,open,extract,{ocrPageFn:async(_,page)=>{
    seen.push(page);if(page===2)throw Error('Recognition failed');return 'Dose 0.5 mg';
  }});
  assert.deepEqual(seen,[2,3]);
  const retried=await verifyBookOcr(id,open,extract,{ocrPageFn:async(_,page)=>{
    seen.push(page);return 'Dose 0.5 mg';
  }});
  assert.deepEqual(seen,[2,3,2]);
  assert.deepEqual(retried.ocrMismatchPages,[1]);
  assert.deepEqual(retried.ocrMatchedPages,[2,3]);
  for(const page of [1,2,3])assert.equal(await getIndexedPageEntry(id,page),undefined);
});
