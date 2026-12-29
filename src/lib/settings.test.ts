import test from 'node:test';
import assert from 'node:assert/strict';
import {initialSettings,initialValues,readerSettings,scheduledDark,validateSettings,validateValues} from './settings';
import {protectBackup,unlockBackup,isProtected} from './protectedBackup';
import {previewFsrsIntervals,resolveReviewQueueState,scheduleFsrsCard} from './topicEngine';
import type { StudyCard } from '../types/vade';
import {validateStudy} from './portableStudy';
import {writePreferenceBatch} from './writePreferenceBatch';
import {settingsFile} from './settingsFile';

test('storage failure restores changed preferences and removes newly added keys',()=>{
  const data=new Map([['theme','dark']]);
  const storage={getItem:(k:string)=>data.get(k)??null,removeItem:(k:string)=>data.delete(k),
    setItem:(k:string,v:string)=>{if(k==='full')throw Error('quota');data.set(k,v);}};
  assert.throws(()=>writePreferenceBatch(storage,{theme:'light',newKey:'test',full:'stop'}),/storage/);
  assert.deepEqual([...data],[['theme','dark']]);
});

test('backups accept legacy profiles and reject duplicate names or invalid study days',()=>{
  const backup={plans:[],presets:[],pressure:true,tools:[]};
  const profile={name:'Rounds',values:{zoom:120}};
  const study=validateStudy({...backup,settings:{...initialSettings,profiles:[profile]}});
  assert.equal(study.settings?.profiles[0].values.zoom,120);
  assert.equal(study.settings?.profiles[0].values.scale,100);
  assert.equal(validateStudy(backup).settings,undefined);
  for(const profiles of [[profile,profile],[{...profile,weekdays:[8]}],[{...profile,preferences:{theme:'dark'}}]]){
    assert.throws(()=>validateStudy({...backup,settings:{...initialSettings,profiles}}));
  }
});

test('old defaults retain their preferences and gain newly added fields',()=>{
  assert.equal(validateValues({shape:'standard'}).shape,'round');
  assert.equal(validateValues({shape:'square'}).shape,'square');
  const s=validateSettings({...initialSettings,values:{width:3.4,render:'high'},favorites:['width','width']});
  assert.equal(s.values.width,3.4);
  assert.equal(s.values.zoom,100);
  assert.deepEqual(s.favorites,['width']);
  assert.deepEqual(validateValues({unknown:true}),initialValues);
});
test('settings reject unsafe ranges, unknown schemas, and invalid control values',()=>{
  for(const v of [{width:NaN},{width:0},{scale:201},{scope:'bad'},{zoom:81},{hide:1},{mode:[]}]){
    assert.throws(()=>validateValues(v));
  }
  assert.throws(()=>validateSettings({...initialSettings,version:42}));
  assert.throws(()=>validateSettings({...initialSettings,weekdays:[]}));
  assert.throws(()=>validateSettings({...initialSettings,accentColor:'url(https://example.org)'}));
});
test('only reader or ink defaults can be overridden by a textbook',()=>{
  const s=validateSettings({...initialSettings,books:{a:{mode:'reflow',width:4,reminder:true}}});
  assert.equal(readerSettings('a',s).width,4);
  assert.equal(readerSettings('a',s).mode,'reflow');
  assert.equal(readerSettings('a',s).reminder,false);
  assert.equal(readerSettings('b',s).mode,'remember');
  assert.equal(readerSettings('constructor',s).width,2.6);
});
test('theme schedules work across midnight and during the day',()=>{
  assert.equal(scheduledDark(0,initialValues),true);
  assert.equal(scheduledDark(7,initialValues),false);
  assert.equal(scheduledDark(19,initialValues),true);
  assert.equal(scheduledDark(12,{...initialValues,night:9,day:15}),true);
});
test('review previews agree with adjusted due dates and difficult-first ordering only affects due cards',()=>{
  const card={id:'a',difficulty:3,reps:6,lapses:1,stabilityDays:9,dueAt:1} as StudyCard;
  const limits={again:4,cap:3};
  const preview=previewFsrsIntervals(card,10,limits);
  assert.equal(preview.again,'4 min');assert.equal(preview.easy,'3d');
  assert.equal(scheduleFsrsCard(card,'easy',10,limits).updated.dueAt,10+3*86400000);
  const cards=[card,{...card,id:'b',difficulty:8,dueAt:2},{...card,id:'c',difficulty:9,dueAt:100}];
  assert.equal(resolveReviewQueueState(cards,10).activeCard?.id,'a');
  assert.equal(resolveReviewQueueState(cards,10,null,true).activeCard?.id,'b');
});
test('protected backups round trip binary content and reject incorrect passwords and altered bytes',async()=>{
  const original=new TextEncoder().encode('workspace: ملاحظات');
  const password='example password for this test only';
  const sealed=await protectBackup(original,password);
  assert.ok(isProtected(sealed));
  assert.deepEqual(await unlockBackup(sealed,password),original);
  await assert.rejects(unlockBackup(sealed,'incorrect password'));
  sealed[sealed.length-1]^=1;
  await assert.rejects(unlockBackup(sealed,password));
});

test('resetting settingsFile clears custom pronunciation rules',()=>{
  const props={
    displayTheme:'dark' as const,
    uiTextScale:'standard' as const,
    readerHandedness:'right' as const,
    speechPreferences:{
      provider:'device' as const,
      rate:1,
      pitch:1,
      voiceId:null,
      androidEnginePackage:null,
      tableFigureMode:'summarize' as const,
      highlightStyle:'word' as const,
      cleanNarration:true,
      autoAdvancePages:true,
      autoReadReviewCards:false,
      expandClinicalNotation:true,
      naturalPauses:true,
      sentenceTrack:true,
      spotlightMode:false,
      customPronunciations:[{id:'r1',pattern:'PEEP',replacement:'peep',enabled:true,wholeWord:true}],
    },
  } as unknown as Parameters<typeof settingsFile>[0];
  assert.equal(settingsFile(props,false).speech.customPronunciations.length,1);
  assert.deepEqual(settingsFile(props,true).speech.customPronunciations,[]);
});
