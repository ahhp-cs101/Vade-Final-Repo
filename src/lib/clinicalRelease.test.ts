import 'fake-indexeddb/auto';
import assert from 'node:assert/strict';
import test from 'node:test';
import { clinicalQuestion } from './clinicalQuestions';
import { locateSource, possibleConflict } from './sourceEvidence';
import { rotationEstimate, orderColumns } from './ocrLayout';
import { combineStudy, validateStudy } from './portableStudy';
import { buildVadeBackupPayload, validateVadeBackup } from './backupRestore';
import { getIndexedPageEntry, savePageTextEntries } from './pageIndexStorage';
import { buildPageTextEntryId, CURRENT_INDEX_VERSION } from './searchIndexEngine';

test('question frames preserve clinical qualifiers and disambiguate negation',()=>{
  assert.deepEqual(clinicalQuestion('Who should not receive aspirin in pregnancy?'),
    {terms:'aspirin in pregnancy',intent:'Contraindications'});
  assert.deepEqual(clinicalQuestion('How is severe asthma treated?'),{terms:'severe asthma',intent:'Management'});
  assert.deepEqual(clinicalQuestion('كيف يتم تشخيص الربو؟'),{terms:'الربو',intent:'Diagnosis'});
  assert.equal(clinicalQuestion('How should I manag mild shock?').intent,'Management');
});

test('source warnings require the same subject and comparable excerpts',()=>{
  const text='Drug A adult aspirin dose is 10 mg';
  assert.equal(possibleConflict(text,text.replace('10','20'),'aspirin'),'Different quantities');
  assert.equal(possibleConflict(text,text.replace('10 mg','20 ml'),'aspirin'),undefined);
  assert.equal(possibleConflict(text,text.replace('aspirin','heparin'),'aspirin'),undefined);
  assert.equal(possibleConflict('Aspirin is recommended in adults','Aspirin is not recommended in adults','aspirin'),'Opposing wording');
  assert.equal(possibleConflict('Drug A adult aspirin dose is 10 µg/kg','Drug A adult aspirin dose is 20 mcg/KG','aspirin'),'Different quantities');
  assert.equal(possibleConflict('علاج الربو بجرعة 10 مغ يوميا','علاج الربو بجرعة 20 ملغ يوميا','الربو'),'Different quantities');
});

test('source location honors Arabic direction and missing PDF text',()=>{
  const item={str:'علاج الربو',x1:10,x2:110,y1:20,y2:35};
  const match=locateSource([item],'علاج',2,'');
  assert.ok(match && match.rects[0].x1>50);
  assert.equal(locateSource([item],'absent',2,''),undefined);
});

test('rotation projection straightens skew and recognizes sideways lines',()=>{
  const points:[number,number][]=[];
  for(let x=0;x<250;x++) for(let y=0;y<200;y+=20) points.push([x,y+x*Math.tan(Math.PI/60)]);
  assert.equal(rotationEstimate(points),-3);
  assert.equal(rotationEstimate(points.map(([x,y])=>[y,x])),93);
  assert.equal(rotationEstimate([]),0);
  const farPoints:[number,number][]=Array.from({length:120},(_,i)=>[i*20,1500]);
  assert.equal(rotationEstimate(farPoints),0);
});

test('column reading order handles headings and right-to-left text',()=>{
  const boxes=[0,1,2,3].map(i=>({text:String(i),x:i%2*60,y:10+Math.floor(i/2)*20,width:40,height:10}));
  boxes.unshift({text:'title',x:0,y:0,width:100,height:8});
  assert.deepEqual(orderColumns(boxes,100,true).map(b=>b.text),['title','1','3','0','2']);
  assert.deepEqual(orderColumns(boxes,100,false).map(b=>b.text),['title','0','2','1','3']);
});

test('a passive rewrite cannot erase corrected OCR',async()=>{
  const entry={bookId:'b',pageNumber:1,id:buildPageTextEntryId('b',1),text:'scan',updatedAt:10,indexVersion:CURRENT_INDEX_VERSION};
  await savePageTextEntries([{...entry,ocr:true,correctedAt:12,text:'corrected'}]);
  await savePageTextEntries([{...entry,updatedAt:13}]);
  assert.equal((await getIndexedPageEntry('b',1))?.text,'corrected');
});

test('portable plans and markup settings round trip, validate, and merge',()=>{
  const studyPreferences=validateStudy({pressure:false,tools:['pen','markup'],
    plans:[{id:'p',name:'Plan',days:[1],deadline:'2027-01-01',bookIds:['b']}],
    presets:[{name:'Red',tool:'pen',width:3,color:'rose'}]});
  const payload=buildVadeBackupPayload({books:[],cards:[],logs:[],annotations:[],studyPreferences});
  assert.deepEqual(validateVadeBackup(JSON.parse(JSON.stringify(payload))).studyPreferences,studyPreferences);
  assert.deepEqual(combineStudy(studyPreferences,studyPreferences),studyPreferences);
  assert.throws(()=>validateStudy({...studyPreferences,tools:['bogus']}));
  assert.throws(()=>validateStudy({...studyPreferences,plans:[{...studyPreferences.plans[0],deadline:'2027-02-30'}]}));
});
