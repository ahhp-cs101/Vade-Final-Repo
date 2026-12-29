import { useSyncExternalStore } from 'react';
import {profilePreferences,type ProfilePreferences} from './profilePreferences';

// Only explicitly declared values can enter a profile or a portable file.
// Credentials, permissions, device locks and backup destinations are separate.
const choice = <T extends string>(page:string, title:string, initial:T, choices:T[], hint='') =>
  ({page,title,initial,choices,hint});
const toggle = (page:string,title:string,initial=false,hint='') =>
  ({page,title,initial,hint});
const range = (page:string,title:string,initial:number,min:number,max:number,step:number,unit:string,hint='') =>
  ({page,title,initial,min,max,step,unit,hint});
export const fields = {
  themePolicy:choice('display','Automatic theme','manual',['manual','system','scheduled']),
  night:range('display','Dark mode starts',19,0,23,1,':00'),
  day:range('display','Light mode starts',7,0,23,1,':00'),
  warmth:range('display','Paper warmth',0,0,100,5,'%','Sepia tint on light surfaces'),
  shape:choice('display','Rounded corners','round',['square','round'],'Turn off for square corners throughout Vade.'),
  shadows:toggle('display','Remove shadows'),
  borders:toggle('display','Emphasize borders'),
  accent:toggle('display','Custom accent color'),
  startup:choice('interface','Startup screen','today',['today','library','notebook','review','last']),
  haptics:choice('interface','Touch feedback','off',['off','light','medium','strong'],'On supported devices'),
  dateStyle:choice('language','Date format','system',['system','short','long','iso']),
  clock:choice('language','Time format','system',['system','12h','24h']),
  weekStart:choice('language','First day of the week','sunday',['saturday','sunday','monday']),
  font:choice('language','Interface font','system',['system','serif','sans','monospace']),
  reduceMotion:toggle('access','Reduce motion'),
  contrast:toggle('access','High contrast'),
  bold:toggle('access','Bold text'),
  largeTargets:toggle('access','Larger buttons and touch targets'),
  spacing:range('access','Letter spacing',0,0,4,1,' px'),
  scale:range('access','Custom text size',100,75,200,5,'%','100% uses the reading ergonomics preset'),
  mode:choice('reader','Reading mode','remember',['remember','vertical','horizontal','reflow','spread'],'Spread requires landscape'),
  paper:choice('reader','Reader theme','global',['global','paper','night','eink','eink-dark']),
  zoom:range('reader','Default zoom',100,75,250,5,'%'),
  crop:toggle('reader','Automatically crop margins'),
  hide:toggle('reader','Auto-hide reader controls',true),
  delay:range('reader','Hide delay',3.8,1,15,.1,' s'),
  awake:toggle('reader','Keep screen awake',false,'While reading on supported devices'),
  doubleTap:toggle('reader','Double-tap zoom',true),
  orientation:choice('reader','Orientation','auto',['auto','portrait','landscape']),
  edgeTap:toggle('reader','Tap side margins to turn pages'),
  swipe:range('reader','Swipe sensitivity',100,50,150,5,'%'),
  pinch:range('reader','Pinch sensitivity',100,50,150,5,'%'),
  tapZones:toggle('reader','E-Ink page tap zones',true),
  color:choice('ink','Default ink and highlight color','amber',['amber','rose','sage','slate','violet','peach']),
  width:range('ink','Pen thickness',2.6,1,12,.1,' pt'),
  pressureCurve:range('ink','Pressure response',100,25,200,5,'%'),
  palm:toggle('ink','Palm rejection'),
  straight:toggle('ink','Straight-line highlights'),
  eraser:range('ink','Eraser radius',16,4,48,1,' pt'),
  smoothing:range('ink','Stroke smoothing',1.2,0,3,.1,' pt'),
  scope:choice('search','Default search scope','all',['all','textbooks','notes','annotations','cards']),
  references:toggle('search','Include references and indexes'),
  questions:toggle('search','Interpret clinical questions',true),
  conflicts:toggle('search','Flag potential source disagreements',true),
  results:range('search','Maximum results',40,10,80,5,''),
  deskew:toggle('search','Deskew scanned pages',true),
  rotate:toggle('search','Automatic OCR rotation',true),
  columns:toggle('search','Detect text columns',true),
  quality:choice('search','OCR quality','balanced',['fast','balanced','high']),
  confidence:range('search','Low-confidence warning',65,10,95,5,'%'),
  noteMode:choice('notes','Open notes in','remember',['remember','edit','read','split']),
  autosave:range('notes','Autosave delay',450,100,1500,50,' ms','After the last edit. Recovery journal stays active.'),
  spell:toggle('notes','Editor spell check',true),
  duplicates:toggle('notes','Check for duplicate notes on entry'),
  reveal:range('review','Automatic answer reveal',0,0,60,1,' s','Zero disables the timer'),
  reviewSize:range('review','Card text size',100,80,160,5,'%'),
  prefetch:range('review','Preload card images',2,0,6,1,''),
  intervals:toggle('review','Show next review intervals',true),
  difficult:toggle('review','Review difficult cards first'),
  again:range('review','Relearning interval',10,1,60,1,' min','Changes the next due date when grading Again.'),
  cap:range('review','Maximum review interval',0,0,3650,1,' days','Zero leaves future intervals uncapped. Existing dates stay unchanged.'),
  swipeGrade:toggle('review','Swipe to grade',false,'After revealing: left for Again, right for Good.'),
  weak:range('plans','Weak-topic lapse threshold',25,5,100,5,'%'),
  reviews:range('plans','Minimum reviews per topic',4,1,50,1,''),
  horizon:range('plans','Days visible in agenda',7,1,31,1,''),
  target:range('plans','Daily reading target',30,5,240,5,' min'),
  lowStorage:range('storage','Warn at storage usage',90,50,100,5,'%'),
  render:choice('performance','PDF rendering quality','automatic',['automatic','low','balanced','high'],'Lower quality reduces canvas memory. High stays within safe page limits.'),
  adjacent:range('performance','Preload adjacent pages',2,0,2,1,'','Single-page mode. Battery saver overrides preloading.'),
  hidePreviews:toggle('privacy','Hide note previews in lists'),
  reminder:toggle('alerts','Daily study reminder',false,'In-app while Vade is open'),
  remindHour:range('alerts','Reminder hour',18,0,23,1,':00'),
  alertBackup:toggle('alerts','Backup failure alerts',true),
  alertSpace:toggle('alerts','Storage warnings',true),
  dueAlert:toggle('alerts','Daily flashcard reminder',false,'While Vade is open, after your reminder hour'),
};
export type Field = keyof typeof fields;
export type Values = { [K in Field]: typeof fields[K]['initial'] };
export const fieldKeys=Object.keys(fields) as Field[];
export const initialValues=Object.fromEntries(fieldKeys.map(k=>[k,fields[k].initial])) as Values;
export const bookFields=fieldKeys.filter(k=>['reader','ink'].includes(fields[k].page));
export interface SettingsState {
  version:1; values:Values; favorites:string[]; books:Record<string,Partial<Values>>;
  weekdays:number[]; profiles:{name:string;values:Values;preferences?:ProfilePreferences;accentColor?:string;weekdays?:number[]}[];accentColor:string;
}
export const initialSettings:SettingsState={version:1,values:initialValues,favorites:[],books:{},weekdays:[1,2,3,4,5],profiles:[],accentColor:'#1e4d45'};
export function validateValues(raw:unknown):Values {
  if (!raw || typeof raw!=='object'||Array.isArray(raw)) throw Error('Invalid settings.');
  const out={...initialValues};
  for (const k of fieldKeys) {
    const f=fields[k],saved=(raw as Record<string,unknown>)[k];
    const value=k==='shape' && saved==='standard'?'round':saved;
    if (value===undefined) continue;
    if (typeof value!==typeof f.initial ||
        ('choices' in f && !(f.choices as readonly unknown[]).includes(value)) ||
        ('min' in f && (typeof value!=='number'|| !Number.isFinite(value)||value<f.min||value>f.max||
          Math.abs(value/f.step-Math.round(value/f.step))>1e-6))) throw Error(`Invalid setting: ${f.title}`);
    Object.assign(out,{[k]:value});
  }
  return out;
}
export function validateSettings(raw:unknown):SettingsState {
  const data=raw as SettingsState;
  if(data?.version!==1 || !Array.isArray(data.favorites)||!data.favorites.every(s=>typeof s==='string'&&s.length<=80)||
    !Array.isArray(data.weekdays)||!data.weekdays.length||!data.weekdays.every(d=>Number.isInteger(d)&&d>=0&&d<=6)||
    !data.books||typeof data.books!=='object'||Array.isArray(data.books)||!Array.isArray(data.profiles)||data.profiles.length>30)
    throw Error('Unsupported settings file.');
  const books=Object.fromEntries(Object.entries(data.books).map(([id,record])=>{
    const values=validateValues(record);
    return [id,Object.fromEntries(bookFields.filter(k=>Object.hasOwn(record,k)).map(k=>[k,values[k]]))];
  }));
  const names=new Set<string>();
  const profiles=data.profiles.map(({name,values,preferences,accentColor,weekdays})=>{
    if(typeof name!=='string'||!name.trim()||name.length>60||names.has(name.trim())) throw Error('Invalid profile name.');
    names.add(name.trim());
    if(accentColor!==undefined&&(typeof accentColor!=='string'||!/^#[0-9a-f]{6}$/i.test(accentColor)))throw Error('Invalid profile color.');
    if(weekdays!==undefined&&(!Array.isArray(weekdays)||!weekdays.length||!weekdays.every(d=>Number.isInteger(d)&&d>=0&&d<=6)))throw Error('Invalid study days.');
    return {name:name.trim(),values:validateValues(values),...(preferences!==undefined&&{preferences:profilePreferences(preferences)}),
      ...(accentColor&&{accentColor}),...(weekdays&&{weekdays:[...new Set(weekdays)]})};
  });
  const accentColor=data.accentColor??initialSettings.accentColor;
  if(typeof accentColor!=='string'||!/^#[0-9a-f]{6}$/i.test(accentColor))throw Error('Invalid accent color.');
  return {version:1,values:validateValues(data.values),books,profiles,accentColor,favorites:[...new Set(data.favorites)],weekdays:[...new Set(data.weekdays)]};
}
export function maxRenderDpr(mode=getSettings().values.render){
  return {low:1,balanced:1.5,automatic:2,high:2.5}[mode];
}
export const settingsKey='vade_settings_v1';
function read(){
  try {return validateSettings(JSON.parse(localStorage.getItem(settingsKey)??'null'));} catch {return initialSettings;}
}
let state=read();
const listeners=new Set<()=>void>();
function subscribe(fn:()=>void){listeners.add(fn);return ()=>{listeners.delete(fn);};}
export const getSettings=()=>state;
export function reloadSettings(){
  state=read();
  listeners.forEach(fn=>fn());
}
export const useSettings=()=>useSyncExternalStore(subscribe,getSettings,()=>initialSettings);
export function updateSettings(patch:Partial<SettingsState>){
  const next=validateSettings({...state,...patch});
  localStorage.setItem(settingsKey,JSON.stringify(next));
  state=next;
  listeners.forEach(fn=>fn());
}
export function readerSettings(bookId:string,settings=state){
  return {...settings.values,...(Object.hasOwn(settings.books,bookId)?settings.books[bookId]:{})};
}
export function formatDate(value:number,values=state.values){
  const date=new Date(value);
  if(!Number.isFinite(date.getTime())) return '—';
  if(values.dateStyle==='iso') return date.toISOString().slice(0,16).replace('T',' ')+' UTC';
  return date.toLocaleString('en-US',{
    dateStyle:values.dateStyle==='system'?'medium':values.dateStyle,timeStyle:'short',
    hour12:values.clock==='system'?undefined:values.clock==='12h',
  });
}
export function scheduledDark(hour:number,values=state.values){
  return values.night>values.day ? hour>=values.night||hour<values.day : hour>=values.night&&hour<values.day;
}
