import { createContext,useEffect,useRef,useState,type ReactNode } from 'react';
import {ArrowLeft,BookOpen,ChevronRight,Cloud,Check,Sun,Moon,Type,Undo2,
  Palette,PenTool,RotateCcw,Search,Star,X,SlidersHorizontal} from 'lucide-react';
import type { WorkspacePreferencesDrawerProps } from './WorkspacePreferencesDrawer';
import { useBackHandler } from '../lib/backNavigation';
import { fieldKeys,fields,formatDate,getSettings,initialValues,readerSettings,updateSettings,useSettings,
  type Field } from '../lib/settings';
import { changeOptions,useWorkspaceOptions } from '../lib/workspaceOptions';
import { downloadJSON,parseSettingsFile,persistSettingsFile,resetPage,settingsFile,type SettingsFile } from '../lib/settingsFile';
import { loadWorkspaceNoteAppearance,saveWorkspaceNoteAppearance } from '../lib/noteAppearance';
import { loadReadingRulerConfig,saveReadingRulerConfig } from '../lib/readingRuler';
import { loadOcrIndexingEnabled,saveOcrIndexingEnabled } from '../lib/ocrPreferences';
import { SettingsExtras } from './SettingsExtras';
import { profilePreferences } from '../lib/profilePreferences';
import { choiceLabel } from '../lib/settingsLabels';
import { WorkspaceSheet } from './WorkspaceSheet';
import { VadeDisclosure, VadeSelect } from './VadeSelect';

import {groups,pages,targets,controls,profiles,profileDetails,normalizeQuery} from './settingsCatalog';
type Props=WorkspacePreferencesDrawerProps & {children:(change:(fn:()=>void)=>void)=>ReactNode;category:string;setCategory:(id:string)=>void};
export const SettingsChange=createContext<(action:()=>void)=>void>(action=>action());
export function SettingsPanel(p:Props){
  const {category:page,setCategory}=p;
  const state=useSettings(),v=state.values,options=useWorkspaceOptions();
  const [search,setSearch]=useState('');
  const [anchor,setAnchor]=useState('');
  const [book,setBook]=useState(p.activeBookId??'');
  const [message,setMessage]=useState('');
  const [previousScale,setPreviousScale]=useState<number>();
  const scaleRollback=useRef<number | undefined>(undefined);
  const [undo,setUndo]=useState<SettingsFile>();
  const undoSpeech=useRef(p.speechPreferences);
  const [pending,setPending]=useState<{title:string;file:SettingsFile}>();
  const [name,setName]=useState('');
  const [revision,refresh]=useState(0);
  const panel=useRef<HTMLDivElement>(null);
  const nav=useRef<HTMLElement>(null);
  const input=useRef<HTMLInputElement>(null);
  const origin=useRef<{query:string;top:number;target?:string} | null>(null);
  const dragStart=useRef<SettingsFile | null>(null);
  function previewScale(previous?:number){
    scaleRollback.current=previous;
    setPreviousScale(previous);
  }
  useEffect(()=>()=>{
    const scale=scaleRollback.current;
    if(scale!==undefined){
      try{updateSettings({values:{...getSettings().values,scale}});}catch{/* Storage may no longer be available. */}
    }
  },[]);
  useEffect(()=>{
    if(previousScale===undefined)return;
    const timer=window.setTimeout(()=>{
      const next={...getSettings().values,scale:previousScale};
      try {updateSettings({values:next});previewScale();setMessage('Text size restored.');}
      catch{setMessage('Unable to restore text size.');}
    },15000);
    return ()=>window.clearTimeout(timer);
  },[previousScale,v.scale]);
  const selected=pages.find(([id])=>id===page);
  const title=(id:string)=>pages.find(([key])=>key===id)?.[1]??'';
  const query=normalizeQuery(search);
  const words=query.split(/\s+/);
  const matches=(s:string)=>words.every(q=>normalizeQuery(s).includes(q));
  const results=query?controls.filter(c=>matches(`${c.title} ${c.keywords} ${pages.find(a=>a[0]===c.page)?.[1]??''}`))
    .sort((a,b)=>Number(normalizeQuery(b.title).startsWith(query))-Number(normalizeQuery(a.title).startsWith(query))):[];
  const matchingPages=pages.filter(([,en])=>!query||matches(en));
  const scope=book && (page==='reader'||page==='ink')?book:'';
  const values=scope?readerSettings(scope,state):v;
  const favorites=state.favorites.map(id=>controls.find(c=>c.id===id)).filter(c=>!!c);
  const storage=p.health;
  let last=p.lastBackup??0;
  try {last=Math.max(last,Number(localStorage.getItem('vade_last_backup_at'))||0);}catch{/* optional */}
  function navigate(id:string,control=''){
    if(id&&(!page||nav.current?.contains(document.activeElement))){
      origin.current={query:search,top:nav.current?.scrollTop??0,target:control||id};
    }
    setSearch('');setCategory(id);setAnchor(control);setMessage('');
  }
  function searchFor(text:string){
    origin.current=null;
    setSearch(text);setCategory('');setAnchor('');
    if(nav.current)nav.current.scrollTop=0;
  }
  function back(){
    if(search){searchFor('');input.current?.focus();return;}
    if(!page){p.onClose();return;}
    const previous=origin.current;
    navigate('');
    setSearch(previous?.query??'');
    origin.current=null;
    requestAnimationFrame(()=>{
      if(!nav.current)return;
      nav.current.scrollTop=previous?.top??0;
      const target=Array.from(nav.current.parentElement!.querySelectorAll<HTMLElement>('[data-destination]'))
        .find(el=>el.getClientRects().length&&el.dataset.destination===(previous?.target??page));
      (target??input.current)?.focus({preventScroll:true});
      target?.scrollIntoView({block:'nearest'});
    });
  }
  useBackHandler(()=>{back();return true;},true,{dismissOnEscape:true});
  useEffect(()=>{
    if(!page)return;
    const container=panel.current;
    if(!container)return;
    container.scrollTop=0;
    const node=anchor?container.querySelector<HTMLElement>(`[data-setting="${anchor}"],[data-testid="${anchor}"]`):null;
    if(!node){container.focus({preventScroll:true});return;}
    node.scrollIntoView({block:'center'});
    node.classList.add('settings-found');
    const focus=node.matches('input,button,select')?node:
      node.querySelector<HTMLElement>('input:not([disabled]),button[aria-haspopup="listbox"]:not([disabled])')??
      node.querySelector<HTMLElement>('button[aria-pressed=true],button:not([disabled])');
    focus?.focus({preventScroll:true});
    const timer=setTimeout(()=>node.classList.remove('settings-found'),2200);
    return ()=>{clearTimeout(timer);node.classList.remove('settings-found');};
  },[page,anchor]);
  function change(fn:()=>void,label='Saved'){
    try {const previous=dragStart.current??settingsFile(p);fn();undoSpeech.current=p.speechPreferences;setUndo(previous);setMessage(label);refresh(r=>r+1);}
    catch(error){setMessage(error instanceof Error?error.message:'Settings could not be saved.');}
  }
  function apply(file:SettingsFile,undoing=false){
    persistSettingsFile(file);
    previewScale();
    p.onChangeDisplayTheme(file.theme);p.onChangeMd3ColorPreset?.(file.palette);
    p.onChangeEinkSmoothMotion?.(file.motion);p.onChangeUiTextScale(file.scale);p.onChangeReaderHandedness(file.hand);
    const device=undoing?undoSpeech.current:p.speechPreferences;
    p.onChangeSpeechPreferences?.({...file.speech,voiceId:device?.voiceId??null,androidEnginePackage:device?.androidEnginePackage??null});
    window.dispatchEvent(new Event('vade-note-defaults'));
  }
  function update(k:Field,value:unknown){
    if(k==='scale')previewScale(Number(value)>130||Number(value)<90?previousScale??dragStart.current?.settings.values.scale??v.scale:undefined);
    change(()=>scope?updateSettings({books:{...state.books,[scope]:{...state.books[scope],[k]:value}}}):
      updateSettings({values:{...v,[k]:value}}));
  }
  function pin(id:string,label:string){
    const pinned=state.favorites.includes(id);
    const action=pinned?'Unpin':'Pin';
    return <button type="button" className="vade-icon-btn" title={`${action} ${label}`} aria-label={`${action} ${label}`} aria-pressed={pinned}
      onClick={()=>change(()=>updateSettings({favorites:pinned?state.favorites.filter(k=>k!==id):[...state.favorites,id]}),pinned?'Removed from favorites':'Pinned to Settings')}>
      <Star size={16} fill={pinned?'currentColor':'none'}/></button>;
  }
  function result(c:typeof controls[number]){
    return <div key={c.id} className="settings-result flex items-center gap-1">
      <button type="button" className="settings-link flex-1" data-destination={c.id} onClick={()=>navigate(c.page,c.id)}>
        <span className="flex-1">{c.title}<small>{title(c.page)}</small></span><ChevronRight size={16}/>
      </button>{pin(c.id,c.title)}
    </div>;
  }
  function field(k:Field){
    const f=fields[k],value=values[k],label=f.title;
    const inherited=scope&&!Object.hasOwn(state.books[scope]??{},k);
    return <div key={k} className="settings-field" data-setting={k}>
      <div className="flex items-center gap-1">
        <label className="flex-1" htmlFor={`setting-${k}`}>{label}
          {f.hint&&<small>{f.hint}</small>}
          {scope&&<small>{inherited?'Using global value':'This textbook only'}</small>}
        </label>
        {typeof value==='boolean'&&<input className="settings-toggle" type="checkbox" id={`setting-${k}`} checked={value} onChange={e=>update(k,e.target.checked)}/>}
        {pin(k,label)}
        <button type="button" className="vade-icon-btn" title="Reset to default" aria-label={`Reset ${label}`} disabled={scope?!!inherited:value===f.initial}
          onClick={()=>{if(!scope)return update(k,f.initial);const next={...state.books[scope]};delete next[k];change(()=>updateSettings({books:{...state.books,[scope]:next}}));}}><RotateCcw size={15}/></button>
      </div>
      {'choices' in f&&<div className="mt-1.5">
        <VadeSelect
          id={`setting-${k}`}
          aria-label={label}
          value={String(value)}
          options={f.choices.map(opt=>({value:opt,label:choiceLabel(opt)}))}
          onChange={next=>update(k,next)}
        />
      </div>}
      {'min' in f&&<div className="settings-range flex gap-4 items-center"><input className="min-w-0 flex-1" id={`setting-${k}`} type="range" min={f.min} max={f.max} step={f.step} value={Number(value)}
        aria-valuetext={`${value}${f.unit}`} onPointerDown={e=>{dragStart.current=settingsFile(p);e.currentTarget.setPointerCapture(e.pointerId);}}
        onLostPointerCapture={()=>{dragStart.current=null;}} onBlur={()=>{dragStart.current=null;}}
        onChange={e=>update(k,e.target.valueAsNumber)}/><output htmlFor={`setting-${k}`}>{value}{f.unit}</output></div>}
    </div>;
  }
  const pageKeys=fieldKeys.filter(k=>fields[k].page===page);
  const summaries:Record<string,string>={display:choiceLabel(p.displayTheme),interface:choiceLabel(options.density),language:choiceLabel(v.font),reader:choiceLabel(v.mode),voice:`${p.speechPreferences?.rate??1}×`,
    search:'English',performance:options.powerSaving?'Saver':'',storage:storage?.usagePercent!=null?`${Math.round(storage.usagePercent)}%`:'',data:p.autoBackupDue?'Check backup':''};
  const reset=()=>{
    const next={...v};
    for(const k of pageKeys)Object.assign(next,{[k]:initialValues[k]});
    setPending({title:`Reset ${title(page)}?`,file:resetPage(settingsFile(p),settingsFile(p,true),page,{...state,values:next})});
  };
  const ruler=loadReadingRulerConfig();
  const resultCount=results.length+matchingPages.length;
  const shortcuts=[
    {id:'display',control:'display-theme-switcher',Icon:Palette,label:'Theme',value:summaries.display},
    {id:'access',control:'scale',Icon:Type,label:'Text size',value:`${v.scale}%`},
    {id:'reader',control:'mode',Icon:BookOpen,label:'Reading mode',value:summaries.reader},
    {id:'ink',control:'width',Icon:PenTool,label:'Pen width',value:`${v.width} pt`},
  ];
  const quickLinks=<div className="settings-shortcuts">
    {shortcuts.map(({id,control,Icon,label,value})=><button type="button" key={id} data-destination={control} onClick={()=>navigate(id,control)}>
      <Icon size={19}/><span>{label}<small>{value}</small></span>
    </button>)}
  </div>;
  return <>
    <header className="settings-header">
      {(page||search)&&<button type="button" className="vade-icon-btn" onClick={back} aria-label="Back to settings"><ArrowLeft size={20}/></button>}
      <h2 id="workspace-preferences-title" className="font-display font-semibold flex-1 truncate">{selected?title(page):'Settings'}</h2>
      <button type="button" className="vade-icon-btn" onClick={p.onClose} data-testid="preferences-drawer-close" aria-label="Close display and settings"><X size={19}/></button>
    </header>
    <div className="settings-search"><Search size={18}/><input ref={input} type="search" aria-label="Search settings" aria-controls="settings-navigation" aria-keyshortcuts="Control+k Meta+k"
      placeholder="Search settings…" value={search} onChange={e=>searchFor(e.target.value)}
      onKeyDown={e=>{
        if(e.nativeEvent.isComposing)return;
        const first=nav.current?.querySelector<HTMLButtonElement>('[data-destination]');
        if(e.key==='Enter'&&query){e.preventDefault();first?.click();}
        if(e.key==='ArrowDown'&&query){e.preventDefault();first?.focus();}
      }}/>
      {search?<button type="button" className="vade-icon-btn" aria-label="Clear search" onClick={back}><X size={17}/></button>:<kbd aria-hidden="true">{/Mac/.test(navigator.platform)?'⌘ K':'Ctrl K'}</kbd>}
    </div>
    <div className="settings-body">
      <nav ref={nav} id="settings-navigation" aria-label="Settings categories" data-vade-scroll-container="true" className={`settings-nav ${page?'settings-nav-away':''}`}>
        {!query&&<button type="button" className="settings-summary" onClick={()=>navigate('data')}>
          <Cloud size={22}/><span>{p.autoBackupDue?'Backup needs attention':last?'Last backup':title('data')}
          <small>{last?formatDate(last,v):'No recorded backup'} · {`${p.books.length} textbook${p.books.length===1?'':'s'}`}</small></span><ChevronRight size={17}/>
        </button>}
        {!query&&<div className="settings-phone-links">{quickLinks}</div>}
        {query?<><div className="settings-count" role="status">{`${resultCount} ${resultCount===1?'result':'results'}`}</div>
          {results.length>0&&<div className="settings-results">{results.map(result)}</div>}</>:favorites.length>0&&<div className="settings-results"><h3>Favorites</h3>{favorites.map(result)}</div>}
        {groups.map((group,i)=>{
          const list=matchingPages.filter(item=>item[3]===i);
          return list.length>0&&<section key={group}><h3>{group}</h3>
            {list.map(([id,,Icon])=><button type="button" key={id} className="settings-link" data-destination={id} aria-current={id===page?'page':undefined} onClick={()=>navigate(id)}>
              <Icon size={18}/><span className="flex-1">{title(id)}</span><span className="settings-value">{summaries[id]}</span><ChevronRight size={15}/>
            </button>)}</section>;
        })}
        {query&&!resultCount&&<div className="settings-no-results"><Search size={24}/><h3>No matching settings.</h3>
          <p>Try a shorter term like “pen”, “zoom” or “backup”.</p>
          <button type="button" className="vade-choice" onClick={back}>Show all settings</button></div>}
      </nav>
      <div className={`settings-panel ${page?'':'settings-empty'}`} tabIndex={-1} ref={panel} data-vade-scroll-container="true">
        {!page?<div className="settings-overview space-y-4">
          <h3 className="font-display text-2xl">Personalize Vade</h3>
          <p>Star a setting to keep it at the top of your list.</p>
          {quickLinks}
          <article className="settings-preview">
            <small>Live preview</small>
            <strong className="font-display">Clinical pharmacology</strong>
            <p>Monitor heart rate and blood pressure.</p>
            <div className="settings-themes">
              {(['light','dark','eink','eink-dark'] as const).map((theme,i)=>{
                const Icon=i%2?Moon:Sun;
                const active=p.displayTheme===theme;
                return <button type="button" key={theme} aria-pressed={active} onClick={()=>change(()=>{
                  updateSettings({values:{...v,themePolicy:'manual'}});p.onChangeDisplayTheme(theme);
                })}><Icon size={16}/>{['Light','Dark','E-Ink','E-Ink dark'][i]}{active&&<Check size={14}/>}</button>;
              })}
            </div>
          </article>
          <button type="button" className="settings-link settings-profile-link" onClick={()=>navigate('profiles')}><SlidersHorizontal size={20}/><span className="flex-1">Choose a profile<small>Reading, annotation, exam preparation and more</small></span><ChevronRight size={18}/></button></div>:<>
        <div className="flex items-center justify-between gap-2 pb-1">
          <h3 className="text-base font-semibold text-[var(--vade-ink)]">{title(page)}</h3>
          {!scope&&(['display','interface','reading','voice','notes'].includes(page)||pageKeys.length>0)&&<button type="button" className="vade-choice text-xs font-medium !min-h-[36px] px-3" onClick={reset}>Reset section</button>}
        </div>
        {['display','access','language','reading'].includes(page)&&<article className="vade-card space-y-1.5">
          <strong className="block text-sm font-semibold">Chapter 12 · Clinical pharmacology</strong>
          <p className="text-sm text-[var(--vade-ink-muted)]">Monitor heart rate and blood pressure.</p>
          <small className="text-xs text-[var(--vade-ink-muted)]">{formatDate(Date.now(),v)}</small></article>}
        {['reader','ink'].includes(page)&&<div data-setting="overrides" className="space-y-2">
          <label className="block text-xs font-semibold text-[var(--vade-ink)]">Apply settings to</label>
          <VadeSelect
            label="Apply settings to"
            aria-label="Apply settings to"
            value={book}
            options={[{value:'',label:'Global defaults'},...p.books.map(b=>({value:b.id,label:b.title}))]}
            onChange={setBook}
          />
          {book&&<button type="button" className="vade-choice text-xs font-medium" onClick={()=>change(()=>{const books={...state.books};delete books[book];updateSettings({books});})}>Reset this book’s reader and pen overrides</button>}
        </div>}
        {page==='profiles'&&<>
          <p>Choose a preset or save your current settings. Textbook overrides take priority.</p>
          <div className="rounded-xl border border-[var(--vade-border)] bg-[var(--vade-surface-card)] divide-y divide-[var(--vade-border-subtle)] overflow-hidden">
            {Object.entries(profiles).map(([label,patch])=><button type="button" key={label} className="settings-link" onClick={()=>change(()=>{
              updateSettings({values:{...v,...patch}});
              changeOptions({powerSaving:label==='Battery saver',focus:label==='Exam preparation',amoled:label==='Night study'},true);
              if(label==='Night study'||label==='E-Ink')p.onChangeDisplayTheme(label==='Night study'?'dark':'eink');
              if(label==='Listening')p.onChangeSpeechPreferences?.(s=>({...s,autoAdvancePages:true}));
            },`Applied ${label}`)}><span className="flex-1 font-medium">{label}<small>{profileDetails[label]}</small></span><ChevronRight size={16}/></button>)}
          </div>
          {state.profiles.map(profile=><div key={profile.name} className="flex gap-2"><button type="button" className="settings-link flex-1 rounded-xl border border-[var(--vade-border)] bg-[var(--vade-surface-card)]" onClick={()=>change(()=>{
            const {values,preferences,accentColor=state.accentColor,weekdays=state.weekdays}=profile;
            if(!preferences)return updateSettings({values});
            const current=settingsFile(p);
            apply({...current,...preferences,settings:{...state,values,accentColor,weekdays},
              speech:{...preferences.speech,customPronunciations:current.speech.customPronunciations}});
          })}>{profile.name}</button>
            <button type="button" className="vade-choice text-xs" aria-label={`Remove ${profile.name}`} onClick={()=>change(()=>updateSettings({profiles:state.profiles.filter(a=>a!==profile)}),`Removed ${profile.name}`)}>Remove</button></div>)}
          <div className="space-y-2 pt-2">
            <label className="block text-xs font-semibold text-[var(--vade-ink)]">Profile name</label>
            <input className="vade-field" aria-label="Profile name" placeholder="e.g. Evening reading" maxLength={60} value={name} onChange={e=>setName(e.target.value)}/>
            {state.profiles.some(a=>a.name===name.trim())&&<p role="alert">A profile already uses this name.</p>}
            {state.profiles.length>=30&&<p role="status">Remove a profile to save another. You can keep up to 30.</p>}
            <button type="button" className="vade-btn-secondary" disabled={!name.trim()||state.profiles.length>=30||state.profiles.some(a=>a.name===name.trim())}
              onClick={()=>change(()=>{updateSettings({profiles:[...state.profiles,{name:name.trim(),values:v,preferences:profilePreferences(settingsFile(p)),accentColor:state.accentColor,weekdays:state.weekdays}]});setName('');})}>Save custom profile</button>
          </div>
        </>}
        <SettingsChange.Provider value={change}>{p.children(change)}</SettingsChange.Provider>
        {pageKeys.filter(k=>!['night','day'].includes(k)||v.themePolicy==='scheduled'||anchor===k).map(field)}
        {page==='display'&&v.accent&&<label className="flex items-center gap-3 rounded-xl border border-[var(--vade-border)] bg-[var(--vade-surface-card)] px-3.5 py-2.5"><span className="flex-1 text-sm font-medium">Accent color</span><input type="color" value={state.accentColor} onChange={e=>change(()=>updateSettings({accentColor:e.target.value}))}/><span className="font-mono-num text-xs">{state.accentColor}</span></label>}
        {page==='reader'&&!scope&&<fieldset className="rounded-xl border border-[var(--vade-border)] bg-[var(--vade-surface-card)] p-3.5 space-y-3" data-setting="ruler"><legend className="text-xs font-semibold px-1">Reading ruler</legend>
          <label className="flex items-center justify-between gap-3 cursor-pointer"><span className="text-sm font-medium">Enable focus mask</span><input className="settings-toggle" type="checkbox" checked={ruler.enabled} onChange={e=>change(()=>saveReadingRulerConfig({...ruler,enabled:e.target.checked}))}/></label>
          <div className="space-y-1"><span className="block text-xs font-medium text-[var(--vade-ink-muted)]">Lines</span>
            <VadeSelect aria-label="Reading ruler lines" value={String(ruler.lines)} options={[1,2,3].map(n=>({value:String(n),label:`${n} ${n===1?'line':'lines'}`}))} onChange={next=>change(()=>saveReadingRulerConfig({...ruler,lines:Number(next) as 1|2|3}))}/>
          </div>
          <div className="space-y-1"><span className="block text-xs font-medium text-[var(--vade-ink-muted)]">Dim level</span>
            <VadeSelect aria-label="Reading ruler dim level" value={ruler.dimLevel} options={['soft','medium','deep'].map(n=>({value:n,label:choiceLabel(n)}))} onChange={next=>change(()=>saveReadingRulerConfig({...ruler,dimLevel:next as typeof ruler.dimLevel}))}/>
          </div>
        </fieldset>}
        {page==='search'&&<div className="space-y-3">
          <div data-setting="ocr-index" className="rounded-xl border border-[var(--vade-border)] bg-[var(--vade-surface-card)] px-3.5 py-3 flex items-center justify-between gap-3">
            <label htmlFor="ocr-index-toggle" className="flex-1 text-sm font-medium cursor-pointer">OCR image-only pages while indexing</label>
            <input id="ocr-index-toggle" className="settings-toggle" type="checkbox" checked={loadOcrIndexingEnabled()} onChange={e=>change(()=>saveOcrIndexingEnabled(e.target.checked))}/>
          </div>
          <p>English OCR is used for scanned pages and text-layer verification. Review each page in Annotations &amp; OCR before replacing its indexed text.</p>
        </div>}
        {page==='notes'&&<div data-setting="note-style" className="space-y-3">{Object.entries({fontPreset:['sans','serif','mono'],fontSize:['compact','standard','comfortable'],lineSpacing:['tight','balanced','airy'],measure:['narrow','standard','wide'],cardStyle:['paper','framed','header_strip'],accentTone:['theme','teal','amber','rose','sky','violet']}).map(([key,choices])=>{
          const niceLabel=key.replace(/[A-Z]/g,m=>' '+m.toLowerCase()).replace(/^./,c=>c.toUpperCase());
          return <div key={key} className="space-y-1">
            <span className="block text-xs font-semibold text-[var(--vade-ink)]">{niceLabel}</span>
            <VadeSelect
              aria-label={niceLabel}
              value={String(loadWorkspaceNoteAppearance()[key as keyof ReturnType<typeof loadWorkspaceNoteAppearance>])}
              options={choices.map(c=>({value:c,label:c.replace(/_/g,' ').replace(/^./,ch=>ch.toUpperCase())}))}
              onChange={next=>change(()=>{
                saveWorkspaceNoteAppearance({...loadWorkspaceNoteAppearance(),[key]:next});window.dispatchEvent(new Event('vade-note-defaults'));
              })}
            />
          </div>;
        })}</div>}
        {page==='plans'&&<fieldset data-setting="weekdays" className="rounded-xl border border-[var(--vade-border)] bg-[var(--vade-surface-card)] p-3.5"><legend className="text-xs font-semibold px-1">Default study weekdays</legend>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {Array.from({length:7},(_,i)=>(i+({saturday:6,sunday:0,monday:1}[v.weekStart]))%7).map(d=>{
              const checked=state.weekdays.includes(d);
              return <button type="button" key={d} aria-pressed={checked} disabled={state.weekdays.length===1&&checked}
                className="vade-choice text-xs font-medium min-w-[44px]"
                onClick={()=>change(()=>updateSettings({weekdays:checked?state.weekdays.filter(day=>day!==d):[...state.weekdays,d]}))}>
                {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d]}
              </button>;
            })}
          </div>
        </fieldset>}
        {page==='advanced'&&<div className="space-y-3">
          <p>Preferences include profile names, pronunciation rules and book IDs. They exclude credentials, workspace content and device security settings.</p>
          <button type="button" className="vade-btn-secondary w-full" data-setting="portable" onClick={()=>void downloadJSON('Vade-preferences.json',settingsFile(p)).catch(()=>setMessage('Could not save preferences.'))}>Export preferences</button>
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[var(--vade-ink)]">Import preferences</label>
            <input className="vade-field" type="file" accept=".json" onChange={async e=>{
              const file=e.target.files?.[0];e.target.value='';if(!file)return;
              try{if(file.size>2*1024*1024)throw Error();setPending({title:'Replace portable preferences and pronunciation rules?',file:parseSettingsFile(JSON.parse(await file.text()))});}
              catch{setMessage('Invalid preference file or larger than 2 MiB. No changes applied.');}
            }}/>
          </div>
          <button type="button" className="vade-choice w-full text-sm font-medium" data-setting="reset" onClick={()=>setPending({title:'Reset preferences, profiles, favorites and book overrides?',file:settingsFile(p,true)})}>Reset preferences</button>
        </div>}
        <SettingsExtras {...p} page={page} values={values} navigate={navigate} change={change} revision={revision}/>
        {targets.some(t=>t.page===page)&&<VadeDisclosure title="Pin more shortcuts">
          <div className="-mx-3.5 -mb-3.5 -mt-2.5 divide-y divide-[var(--vade-border-subtle)]">
            {targets.filter(t=>t.page===page).map(result)}
          </div>
        </VadeDisclosure>}
        </>}
      </div>
    </div>
    {previousScale!==undefined&&<div className="settings-status"><span role="status">Text size resets in 15 seconds or on close.</span><button type="button" className="vade-choice text-xs" onClick={()=>previewScale()}>Keep size</button></div>}
    {(message||undo)&&<div className="settings-status"><span role="status">{message||'Previous change'}</span>
      {undo&&<button type="button" className="vade-choice text-xs font-medium !min-h-[36px] px-3 inline-flex items-center gap-1.5" onClick={()=>{try{apply(undo,true);setUndo(undefined);setMessage('Undone');refresh(n=>n+1);}catch{setMessage('Unable to undo. Check storage.');}}}><Undo2 size={14}/>Undo</button>}
      <button type="button" aria-label="Dismiss status" className="vade-icon-btn !min-w-[36px] !min-h-[36px]" onClick={()=>{setMessage('');setUndo(undefined);}}><X size={16}/></button></div>}
    {pending&&<WorkspaceSheet confirm title={pending.title} onClose={()=>setPending(undefined)} closeLabel="Close">
      <p>Books, notes, study plans and annotations are preserved.</p><div className="flex gap-2 justify-end">
      <button type="button" className="vade-choice px-4" onClick={()=>setPending(undefined)}>Cancel</button><button type="button" className="vade-btn-primary" onClick={()=>{change(()=>{apply(pending.file);navigate('');});setPending(undefined);}}>Confirm</button></div>
    </WorkspaceSheet>}
  </>;
}
