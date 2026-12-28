import { createContext,useEffect,useRef,useState,type ReactNode } from 'react';
import { Accessibility,ArrowLeft,BookOpen,CalendarDays,ChevronRight,Cloud,Compass,Database,Globe,Headphones,Check,Sun,Moon,Type,Undo2,
  HelpCircle,Info,Layers,Layout,Notebook,Palette,PenTool,RotateCcw,Search,Settings,Shield,Star,X,Zap,Bell,SlidersHorizontal } from 'lucide-react';
import type { WorkspacePreferencesDrawerProps } from './WorkspacePreferencesDrawer';
import { useBackHandler } from '../lib/backNavigation';
import { effectiveLanguage,fieldKeys,fields,formatDate,getSettings,initialValues,readerSettings,updateSettings,useSettings,
  type Field,type Values } from '../lib/settings';
import { changeOptions,useWorkspaceOptions } from '../lib/workspaceOptions';
import { downloadJSON,parseSettingsFile,persistSettingsFile,resetPage,settingsFile,type SettingsFile } from '../lib/settingsFile';
import { loadWorkspaceNoteAppearance,saveWorkspaceNoteAppearance } from '../lib/noteAppearance';
import { loadReadingRulerConfig,saveReadingRulerConfig } from '../lib/readingRuler';
import { loadOcrIndexingEnabled,saveOcrIndexingEnabled } from '../lib/ocrPreferences';
import { scanLanguage } from '../lib/scannedPageOcr';
import { SettingsExtras } from './SettingsExtras';
import { profilePreferences } from '../lib/profilePreferences';
import { choiceLabel } from '../lib/settingsLabels';
import { WorkspaceSheet } from './WorkspaceSheet';

const groups=['Personalization','Reading','Study','Data & system','Support'];
const arGroups=['التخصيص','القراءة','الدراسة','البيانات والنظام','المساعدة'];
const pages=[
  ['profiles','Profiles','ملفات الإعدادات',SlidersHorizontal,0],
  ['display','Appearance','المظهر',Palette,0],
  ['interface','Interface & layout','الواجهة والتخطيط',Layout,0],
  ['language','Language & region','اللغة والمنطقة',Globe,0],
  ['access','Accessibility','إمكانية الوصول',Accessibility,0],
  ['reader','PDF reader','قارئ الكتب',BookOpen,1],
  ['reading','Reading ergonomics','راحة القراءة',Compass,1],
  ['ink','Annotations & stylus','التعليقات والقلم',PenTool,1],
  ['voice','Read aloud & speech','القراءة الصوتية',Headphones,1],
  ['search','Search & OCR','البحث والتعرف الضوئي',Search,1],
  ['notes','Notes & editor','الملاحظات والمحرر',Notebook,2],
  ['review','Flashcards & review','البطاقات والمراجعة',Layers,2],
  ['plans','Study planning','تخطيط الدراسة',CalendarDays,2],
  ['data','Backup & sync','النسخ الاحتياطي والمزامنة',Cloud,3],
  ['storage','Storage & downloads','التخزين والتنزيلات',Database,3],
  ['performance','Performance & battery','الأداء والبطارية',Zap,3],
  ['privacy','Privacy & security','الخصوصية والأمان',Shield,3],
  ['alerts','Notifications & reminders','الإشعارات والتذكيرات',Bell,3],
  ['help','Help & tutorials','المساعدة والدروس',HelpCircle,4],
  ['advanced','Advanced & diagnostics','متقدم والتشخيص',Settings,4],
  ['about','About Vade','حول التطبيق',Info,4],
] as const;
const targets=[
  ['display','Display mode','display-theme-switcher','light dark eink night paper theme المظهر'],
  ['display','Accent color','md3-preset-grid','material palette dynamic ألوان'],
  ['reading','Text size presets','ui-scale-switcher','font حجم الخط'],
  ['reading','Handedness','reader-handedness-switcher','left right اليد'],
  ['interface','Interface density','density','compact spacious كثافة'],
  ['interface','Reader toolbar','toolbar','shortcuts icons شريط الأدوات'],
  ['interface','Floating quick action','quick','shortcut عائم'],
  ['interface','Right-to-left layout','rtl','rtl arabic العربية'],
  ['interface','AMOLED black','amoled','dark أسود'],
  ['interface','Distraction-free study mode','focus','focus تركيز'],
  ['interface','Pressure-sensitive pen','pressure','stylus ضغط القلم'],
  ['performance','Battery saver','powerSaving','preload بطارية'],
  ['data','Backup & Restore','pref-open-backup-btn','export import sync webdav automatic نسخ احتياطي'],
  ['storage','Storage health','storage','cleanup missing index إصلاح'],
  ['voice','Voice source','speech-voice-provider-selector','tts device neural صوت'],
  ['voice','Playback speed','rate','speech rate سرعة'],
  ['voice','Voice pitch','speech-pitch-selector','درجة الصوت'],
  ['voice','Tables & figures','speech-table-figure-mode-selector','speech جداول'],
  ['voice','Word highlighting','speech-highlight-style-selector','speech follow'],
  ['voice','Medical pronunciation','custom-pron-pattern-input','dictionary pronunciation rules نطق'],
  ['voice','Skip citations','speech-toggle-cleanNarration','clean narration'],
  ['voice','Automatic page advance','speech-toggle-autoAdvancePages','speech'],
  ['voice','Read review cards','speech-toggle-autoReadReviewCards','flashcards'],
  ['voice','Clinical abbreviations','speech-toggle-expandClinicalNotation','dose'],
  ['voice','Natural pauses','speech-toggle-naturalPauses','heading cadence'],
  ['voice','Sentence track','speech-toggle-sentenceTrack','speech'],
  ['voice','Spotlight','speech-toggle-spotlightMode','dim'],
  ['reader','Reading ruler','ruler','focus mask'],
  ['reader','Textbook overrides','overrides','per book defaults'],
  ['search','OCR language','ocr','arabic english العربية'],
  ['search','OCR indexing','ocr-index','scanned pages'],
  ['plans','Study weekdays','weekdays','rest days'],
  ['advanced','Export or import preferences','portable','backup settings file'],
  ['advanced','Reset settings','reset','restore defaults'],
  ['privacy','Android screen protection','protection','lock screenshot biometric'],
  ['notes','Note font and spacing','note-style','appearance defaults'],
].map(([page,title,id,keywords])=>({page,title,id,keywords}));
const controls=[...targets,...fieldKeys.map(id=>({id,page:fields[id].page,title:fields[id].title,keywords:`${fields[id].ar} ${fields[id].hint}`}))];
const profiles:Record<string,Partial<Values>>={
  Reading:{paper:'paper',mode:'vertical',hide:true,warmth:40},
  Annotation:{mode:'horizontal',palm:true,hide:false,zoom:125},
  'Night study':{paper:'night',reduceMotion:true,themePolicy:'manual'},
  'Exam preparation':{hide:true,awake:true,duplicates:true,reminder:true},
  Listening:{mode:'reflow',hide:true,awake:true},
  'Battery saver':{quality:'fast',prefetch:0,reduceMotion:true,awake:false},
  'E-Ink':{paper:'eink',contrast:true,reduceMotion:true,shadows:true,themePolicy:'manual'},
};
const profileDetails:Record<string,[string,string,string]>={
  Reading:['Continuous pages, warmer paper and hidden controls','القراءة','صفحات متصلة وورق دافئ وإخفاء الأدوات'],
  Annotation:['Horizontal pages, 125% zoom and palm rejection','التعليق','صفحات أفقية وتكبير ١٢٥٪ وتجاهل راحة اليد'],
  'Night study':['Dark theme, night paper and reduced motion','الدراسة الليلية','مظهر داكن وورق ليلي وحركة أقل'],
  'Exam preparation':['Focus mode, a daily reminder and screen wake lock','الاستعداد للاختبار','وضع التركيز وتذكير يومي وإبقاء الشاشة نشطة'],
  Listening:['Reflow, automatic page advance and screen wake lock','الاستماع','إعادة تدفق النص وتقليب تلقائي وإبقاء الشاشة نشطة'],
  'Battery saver':['Less preloading, faster OCR and reduced motion','توفير البطارية','تحميل مسبق أقل وتعرّف سريع وحركة أقل'],
  'E-Ink':['High contrast, no shadows and reduced motion','الحبر الإلكتروني','تباين عالٍ وبدون ظلال وحركة أقل'],
};
const normalizeQuery=(s:string)=>s.normalize('NFKD').replace(/\p{M}|\u0640/gu,'').toLocaleLowerCase().trim();
type Props=WorkspacePreferencesDrawerProps & {children:(change:(fn:()=>void)=>void)=>ReactNode;category:string;setCategory:(id:string)=>void};
export const SettingsChange=createContext<(action:()=>void)=>void>(action=>action());
export function SettingsPanel(p:Props){
  const {category:page,setCategory}=p;
  const state=useSettings(),v=state.values,options=useWorkspaceOptions();
  const ar=effectiveLanguage(v)==='ar';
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
      try {updateSettings({values:next});previewScale();setMessage(ar?'تمت استعادة حجم النص.':'Text size restored.');}
      catch{setMessage('Unable to restore text size.');}
    },15000);
    return ()=>window.clearTimeout(timer);
  },[previousScale,v.scale,ar]);
  const selected=pages.find(([id])=>id===page);
  const title=(id:string)=>pages.find(([key])=>key===id)?.[ar?2:1]??'';
  const query=normalizeQuery(search);
  const words=query.split(/\s+/);
  const matches=(s:string)=>words.every(q=>normalizeQuery(s).includes(q));
  const results=query?controls.filter(c=>matches(`${c.title} ${c.keywords} ${pages.find(a=>a[0]===c.page)?.slice(1,3).join(' ')}`))
    .sort((a,b)=>Number(normalizeQuery(b.title).startsWith(query))-Number(normalizeQuery(a.title).startsWith(query))):[];
  const matchingPages=pages.filter(([,en,arabic])=>!query||matches(`${en} ${arabic}`));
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
      node.querySelector<HTMLElement>('input:not([disabled]),select:not([disabled])')??
      node.querySelector<HTMLElement>('button[aria-pressed=true],button:not([disabled])');
    focus?.focus({preventScroll:true});
    const timer=setTimeout(()=>node.classList.remove('settings-found'),2200);
    return ()=>{clearTimeout(timer);node.classList.remove('settings-found');};
  },[page,anchor]);
  function change(fn:()=>void,label='Saved'){
    try {const previous=dragStart.current??settingsFile(p);fn();undoSpeech.current=p.speechPreferences;setUndo(previous);setMessage(label==='Saved'&&ar?'تم الحفظ':label);refresh(r=>r+1);}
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
    const action=ar?(pinned?'إزالة من المفضلة':'إضافة إلى المفضلة'):(pinned?'Unpin':'Pin');
    return <button className="vade-icon-btn" title={`${action} ${label}`} aria-label={`${action} ${label}`} aria-pressed={pinned}
      onClick={()=>change(()=>updateSettings({favorites:pinned?state.favorites.filter(k=>k!==id):[...state.favorites,id]}),pinned?(ar?'أزيل من المفضلة':'Removed from favorites'):(ar?'أضيف إلى المفضلة':'Pinned to Settings'))}>
      <Star size={16} fill={pinned?'currentColor':'none'}/></button>;
  }
  function result(c:typeof controls[number]){
    const label=ar&&Object.hasOwn(fields,c.id)?fields[c.id as Field].ar:c.title;
    return <div key={c.id} className="settings-result flex items-center gap-1">
      <button className="settings-link flex-1" data-destination={c.id} onClick={()=>navigate(c.page,c.id)}>
        <span className="flex-1">{label}<small>{title(c.page)}</small></span><ChevronRight size={16}/>
      </button>{pin(c.id,label)}
    </div>;
  }
  function field(k:Field){
    const f=fields[k],value=values[k],label=ar?f.ar:f.title;
    const inherited=scope&&!Object.hasOwn(state.books[scope]??{},k);
    return <div key={k} className="settings-field" data-setting={k}>
      <div className="flex items-center gap-1">
        <label className="flex-1" htmlFor={`setting-${k}`}>{label}
          {f.hint&&<small>{f.hint}</small>}
          {scope&&<small>{inherited?(ar?'الإعداد العام':'Using global value'):(ar?'لهذا الكتاب فقط':'This textbook only')}</small>}
        </label>
        {typeof value==='boolean'&&<input className="settings-toggle" type="checkbox" id={`setting-${k}`} checked={value} onChange={e=>update(k,e.target.checked)}/>}
        {pin(k,label)}
        <button className="vade-icon-btn" title={ar?'إعادة الضبط':'Reset to default'} aria-label={`${ar?'إعادة ضبط':'Reset'} ${label}`} disabled={scope?!!inherited:value===f.initial}
          onClick={()=>{if(!scope)return update(k,f.initial);const next={...state.books[scope]};delete next[k];change(()=>updateSettings({books:{...state.books,[scope]:next}}));}}><RotateCcw size={15}/></button>
      </div>
      {'choices' in f&&<select id={`setting-${k}`} value={String(value)} className="vade-field capitalize" onChange={e=>update(k,e.target.value)}>
        {f.choices.map(opt=><option key={opt} value={opt}>{choiceLabel(opt,ar,k)}</option>)}
      </select>}
      {'min' in f&&<div className="settings-range flex gap-4 items-center"><input className="min-w-0 flex-1" id={`setting-${k}`} type="range" min={f.min} max={f.max} step={f.step} value={Number(value)}
        aria-valuetext={`${value}${f.unit}`} onPointerDown={e=>{dragStart.current=settingsFile(p);e.currentTarget.setPointerCapture(e.pointerId);}}
        onLostPointerCapture={()=>{dragStart.current=null;}} onBlur={()=>{dragStart.current=null;}}
        onChange={e=>update(k,e.target.valueAsNumber)}/><output htmlFor={`setting-${k}`} dir="ltr">{value}{f.unit}</output></div>}
    </div>;
  }
  const pageKeys=fieldKeys.filter(k=>fields[k].page===page);
  const summaries:Record<string,string>={display:choiceLabel(p.displayTheme,ar),interface:choiceLabel(options.density,ar),language:ar?'العربية':'English',reader:choiceLabel(v.mode,ar),voice:`${p.speechPreferences?.rate??1}×`,
    search:choiceLabel(scanLanguage(),ar),performance:options.powerSaving?(ar?'توفير':'Saver'):'',storage:storage?.usagePercent!=null?`${Math.round(storage.usagePercent)}%`:'',data:p.autoBackupDue?(ar?'تحقق من النسخة':'Check backup'):''};
  const reset=()=>{
    const next={...v};
    for(const k of pageKeys)Object.assign(next,{[k]:initialValues[k]});
    setPending({title:ar?`إعادة ضبط ${title(page)}؟`:`Reset ${title(page)}?`,file:resetPage(settingsFile(p),settingsFile(p,true),page,{...state,values:next})});
  };
  const ruler=loadReadingRulerConfig();
  const resultCount=results.length+matchingPages.length;
  const shortcuts=[
    {id:'display',control:'display-theme-switcher',Icon:Palette,label:ar?'المظهر':'Theme',value:summaries.display},
    {id:'access',control:'scale',Icon:Type,label:ar?'حجم النص':'Text size',value:`${v.scale}%`},
    {id:'reader',control:'mode',Icon:BookOpen,label:ar?'القراءة':'Reading mode',value:summaries.reader},
    {id:'ink',control:'width',Icon:PenTool,label:ar?'القلم':'Pen width',value:`${v.width} pt`},
  ];
  const quickLinks=<div className="settings-shortcuts">
    {shortcuts.map(({id,control,Icon,label,value})=><button key={id} data-destination={control} onClick={()=>navigate(id,control)}>
      <Icon size={19}/><span>{label}<small dir="auto">{value}</small></span>
    </button>)}
  </div>;
  return <>
    <header className="settings-header">
      {(page||search)&&<button className="vade-icon-btn" onClick={back} aria-label={ar?'العودة إلى الإعدادات':'Back to settings'}><ArrowLeft size={20}/></button>}
      <h2 id="workspace-preferences-title" className="font-display font-semibold flex-1 truncate">{selected?title(page):ar?'الإعدادات':'Settings'}</h2>
      <button className="vade-icon-btn" onClick={p.onClose} data-testid="preferences-drawer-close" aria-label={ar?'إغلاق الإعدادات':'Close display and settings'}><X size={19}/></button>
    </header>
    <div className="settings-search"><Search size={18}/><input ref={input} type="search" aria-label={ar?'البحث في الإعدادات':'Search settings'} aria-controls="settings-navigation" aria-keyshortcuts="Control+k Meta+k"
      placeholder={ar?'البحث في الإعدادات':'Search settings…'} value={search} onChange={e=>searchFor(e.target.value)}
      onKeyDown={e=>{
        if(e.nativeEvent.isComposing)return;
        const first=nav.current?.querySelector<HTMLButtonElement>('[data-destination]');
        if(e.key==='Enter'&&query){e.preventDefault();first?.click();}
        if(e.key==='ArrowDown'&&query){e.preventDefault();first?.focus();}
      }}/>
      {search?<button className="vade-icon-btn" aria-label={ar?'مسح البحث':'Clear search'} onClick={back}><X size={17}/></button>:<kbd dir="ltr" aria-hidden="true">{/Mac/.test(navigator.platform)?'⌘ K':'Ctrl K'}</kbd>}
    </div>
    <div className="settings-body">
      <nav ref={nav} id="settings-navigation" aria-label={ar?'أقسام الإعدادات':'Settings categories'} data-vade-scroll-container="true" className={`settings-nav ${page?'settings-nav-away':''}`}>
        {!query&&<button className="settings-summary" onClick={()=>navigate('data')}>
          <Cloud size={22}/><span>{p.autoBackupDue?(ar?'تحقق من النسخ الاحتياطي':'Backup needs attention'):last?(ar?'آخر نسخة احتياطية':'Last backup'):title('data')}
          <small>{last?formatDate(last,v):ar?'لا توجد نسخة مسجلة':'No recorded backup'} · {ar?`عدد الكتب: ${p.books.length}`:`${p.books.length} textbook${p.books.length===1?'':'s'}`}</small></span><ChevronRight size={17}/>
        </button>}
        {!query&&<div className="settings-phone-links">{quickLinks}</div>}
        {query?<><div className="settings-count" role="status">{ar?`عدد النتائج: ${resultCount}`:`${resultCount} ${resultCount===1?'result':'results'}`}</div>
          {results.length>0&&<div className="settings-results">{results.map(result)}</div>}</>:favorites.length>0&&<div className="settings-results"><h3>{ar?'المفضلة':'Favorites'}</h3>{favorites.map(result)}</div>}
        {groups.map((group,i)=>{
          const list=matchingPages.filter(item=>item[4]===i);
          return list.length>0&&<section key={group}><h3>{ar?arGroups[i]:group}</h3>
            {list.map(([id,,,Icon])=><button key={id} className="settings-link" data-destination={id} aria-current={id===page?'page':undefined} onClick={()=>navigate(id)}>
              <Icon size={18}/><span className="flex-1">{title(id)}</span><span className="settings-value">{summaries[id]}</span><ChevronRight size={15}/>
            </button>)}</section>;
        })}
        {query&&!resultCount&&<div className="settings-no-results"><Search size={24}/><h3>{ar?'لا توجد إعدادات مطابقة.':'No matching settings.'}</h3>
          <p>{ar?'جرّب كلمة واحدة مثل «القلم» أو «القراءة».':'Try a shorter term like “pen”, “zoom” or “backup”.'}</p>
          <button className="vade-choice" onClick={back}>{ar?'عرض كل الإعدادات':'Show all settings'}</button></div>}
      </nav>
      <div className={`settings-panel ${page?'':'settings-empty'}`} tabIndex={-1} ref={panel} data-vade-scroll-container="true">
        {!page?<div className="settings-overview space-y-4">
          <h3 className="font-display text-2xl">{ar?'تخصيص التطبيق':'Personalize Vade'}</h3>
          <p>{ar?'استخدم النجمة لإضافة الإعدادات المتكررة إلى المفضلة.':'Star a setting to keep it at the top of your list.'}</p>
          {quickLinks}
          <article className="settings-preview">
            <small>{ar?'معاينة مباشرة':'Live preview'}</small>
            <strong className="font-display">{ar?'علم الأدوية السريري':'Clinical pharmacology'}</strong>
            <p>{ar?'مراقبة معدل القلب وضغط الدم.':'Monitor heart rate and blood pressure.'}</p>
            <div className="settings-themes">
              {(['light','dark','eink','eink-dark'] as const).map((theme,i)=>{
                const Icon=i%2?Moon:Sun;
                const active=p.displayTheme===theme;
                return <button key={theme} aria-pressed={active} onClick={()=>change(()=>{
                  updateSettings({values:{...v,themePolicy:'manual'}});p.onChangeDisplayTheme(theme);
                })}><Icon size={16}/>{(ar?['فاتح','داكن','حبر إلكتروني','حبر داكن']:['Light','Dark','E-Ink','E-Ink dark'])[i]}{active&&<Check size={14}/>}</button>;
              })}
            </div>
          </article>
          <button className="settings-link settings-profile-link" onClick={()=>navigate('profiles')}><SlidersHorizontal size={20}/><span className="flex-1">{ar?'اختر ملف إعدادات':'Choose a profile'}<small>{ar?'القراءة والتعليق والمراجعة والمزيد':'Reading, annotation, exam preparation and more'}</small></span><ChevronRight size={18}/></button></div>:<>
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-lg font-semibold">{title(page)}</h3>
          {!scope&&(['display','interface','reading','voice','notes'].includes(page)||pageKeys.length>0)&&<button className="vade-choice" onClick={reset}>{ar?'إعادة ضبط القسم':'Reset section'}</button>}
        </div>
        {['display','access','language','reading'].includes(page)&&<article className="vade-card space-y-2">
          <strong>Chapter 12 · Clinical pharmacology</strong><p>Monitor heart rate and blood pressure.</p><p dir="rtl">مراقبة معدل القلب وضغط الدم</p>
          <small>{formatDate(Date.now(),v)}</small></article>}
        {['reader','ink'].includes(page)&&<div data-setting="overrides" className="space-y-2"><label>{ar?'تطبيق عند الفتح التالي':'Apply on next open'}
          <select className="vade-field" value={book} onChange={e=>setBook(e.target.value)}><option value="">{ar?'الإعدادات العامة':'Global defaults'}</option>
            {p.books.map(b=><option key={b.id} value={b.id}>{b.title}</option>)}</select></label>
          {book&&<button className="vade-choice" onClick={()=>change(()=>{const books={...state.books};delete books[book];updateSettings({books});})}>{ar?'إعادة ضبط إعدادات القارئ والقلم لهذا الكتاب':'Reset this book’s reader and pen overrides'}</button>}</div>}
        {page==='profiles'&&<>
          <p>{ar?'اختر إعدادات جاهزة أو احفظ إعداداتك الحالية. لإعدادات كل كتاب الأولوية.':'Choose a preset or save your current settings. Textbook overrides take priority.'}</p>
          {Object.entries(profiles).map(([label,patch])=><button key={label} className="settings-link" onClick={()=>change(()=>{
            updateSettings({values:{...v,...patch}});
            changeOptions({powerSaving:label==='Battery saver',focus:label==='Exam preparation',amoled:label==='Night study'},true);
            if(label==='Night study'||label==='E-Ink')p.onChangeDisplayTheme(label==='Night study'?'dark':'eink');
            if(label==='Listening')p.onChangeSpeechPreferences?.(s=>({...s,autoAdvancePages:true}));
          },ar?`تم تطبيق ${profileDetails[label][1]}`:`Applied ${label}`)}><span className="flex-1">{ar?profileDetails[label][1]:label}<small>{profileDetails[label][ar?2:0]}</small></span><ChevronRight size={16}/></button>)}
          {state.profiles.map(profile=><div key={profile.name} className="flex gap-2"><button className="settings-link flex-1" onClick={()=>change(()=>{
            const {values,preferences,accentColor=state.accentColor,weekdays=state.weekdays}=profile;
            if(!preferences)return updateSettings({values});
            const current=settingsFile(p);
            apply({...current,...preferences,settings:{...state,values,accentColor,weekdays},
              speech:{...preferences.speech,customPronunciations:current.speech.customPronunciations}});
          })}>{profile.name}</button>
            <button className="vade-choice" aria-label={`${ar?'إزالة':'Remove'} ${profile.name}`} onClick={()=>change(()=>updateSettings({profiles:state.profiles.filter(a=>a!==profile)}),ar?'تمت إزالة الملف':`Removed ${profile.name}`)}>{ar?'إزالة':'Remove'}</button></div>)}
          <label className="block">{ar?'اسم الملف':'Profile name'}<input className="vade-field" aria-label={ar?'اسم الملف':'Profile name'} placeholder={ar?'مثال: قراءة المساء':'e.g. Evening reading'} maxLength={60} value={name} onChange={e=>setName(e.target.value)}/></label>
          {state.profiles.some(a=>a.name===name.trim())&&<p role="alert">{ar?'هذا الاسم مستخدم بالفعل.':'A profile already uses this name.'}</p>}
          {state.profiles.length>=30&&<p role="status">{ar?'احذف ملفًا لإضافة ملف جديد.':'Remove a profile to save another. You can keep up to 30.'}</p>}
          <button className="vade-btn-secondary" disabled={!name.trim()||state.profiles.length>=30||state.profiles.some(a=>a.name===name.trim())}
            onClick={()=>change(()=>{updateSettings({profiles:[...state.profiles,{name:name.trim(),values:v,preferences:profilePreferences(settingsFile(p)),accentColor:state.accentColor,weekdays:state.weekdays}]});setName('');})}>{ar?'حفظ كملف مخصص':'Save custom profile'}</button>
        </>}
        <SettingsChange.Provider value={change}>{p.children(change)}</SettingsChange.Provider>
        {pageKeys.filter(k=>!['night','day'].includes(k)||v.themePolicy==='scheduled'||anchor===k).map(field)}
        {page==='display'&&v.accent&&<label className="flex items-center gap-2">{ar?'لون مخصص':'Accent color'} <input type="color" value={state.accentColor} onChange={e=>change(()=>updateSettings({accentColor:e.target.value}))}/> <span dir="ltr">{state.accentColor}</span></label>}
        {page==='reader'&&!scope&&<fieldset className="space-y-3" data-setting="ruler"><legend>{ar?'مسطرة القراءة':'Reading ruler'}</legend>
          <label><input type="checkbox" checked={ruler.enabled} onChange={e=>change(()=>saveReadingRulerConfig({...ruler,enabled:e.target.checked}))}/> {ar?'تفعيل قناع التركيز':'Enable focus mask'}</label>
          <label>{ar?'عدد الأسطر':'Lines'}<select className="vade-field" value={ruler.lines} onChange={e=>change(()=>saveReadingRulerConfig({...ruler,lines:Number(e.target.value) as 1|2|3}))}>{[1,2,3].map(n=><option key={n}>{n}</option>)}</select></label>
          <label>{ar?'درجة التعتيم':'Dim level'}<select className="vade-field" value={ruler.dimLevel} onChange={e=>change(()=>saveReadingRulerConfig({...ruler,dimLevel:e.target.value as typeof ruler.dimLevel}))}>{['soft','medium','deep'].map(n=><option key={n} value={n}>{ar?({soft:'خفيف',medium:'متوسط',deep:'عميق'}[n]??n):n}</option>)}</select></label>
        </fieldset>}
        {page==='search'&&<>
          <label data-setting="ocr">{ar?'لغة التعرف الضوئي':'OCR language'}<select className="vade-field" value={scanLanguage()} onChange={e=>change(()=>localStorage.setItem('vade_scan_language',e.target.value))}>
            <option value="auto">{ar?'حسب الجهاز':'Device default'}</option><option value="ara">العربية</option><option value="eng">English</option><option value="ara+eng">{ar?'العربية والإنجليزية':'Arabic + English'}</option></select></label>
          <label data-setting="ocr-index"><input type="checkbox" checked={loadOcrIndexingEnabled()} onChange={e=>change(()=>saveOcrIndexingEnabled(e.target.checked))}/> {ar?'تحليل الصفحات المصوّرة أثناء الفهرسة':'OCR image-only pages while indexing'}</label>
          <p>{ar?'نماذج الإنجليزية والعربية مدمجة للعمل دون إنترنت. راجع كل صفحة في القلم والإعدادات قبل استبدال نصها المفهرس.':'English and Arabic models are bundled offline. Review each page in Ink & presets before replacing its indexed text.'}</p>
        </>}
        {page==='notes'&&<div data-setting="note-style" className="space-y-2">{Object.entries({fontPreset:['sans','serif','mono'],fontSize:['compact','standard','comfortable'],lineSpacing:['tight','balanced','airy'],measure:['narrow','standard','wide'],cardStyle:['paper','framed','header_strip'],accentTone:['theme','teal','amber','rose','sky','violet']}).map(([key,choices])=>
          <label key={key} className="capitalize">{ar?({fontPreset:'نوع الخط',fontSize:'حجم الخط',lineSpacing:'تباعد الأسطر',measure:'عرض السطر',cardStyle:'نمط البطاقة',accentTone:'درجة اللون'}[key]??key):key.replace(/[A-Z]/g,m=>' '+m.toLowerCase())}
            <select className="vade-field" value={loadWorkspaceNoteAppearance()[key as keyof ReturnType<typeof loadWorkspaceNoteAppearance>]} onChange={e=>change(()=>{
              saveWorkspaceNoteAppearance({...loadWorkspaceNoteAppearance(),[key]:e.target.value});window.dispatchEvent(new Event('vade-note-defaults'));
            })}>{choices.map(c=><option key={c} value={c}>{ar?({sans:'بلا زوائد',serif:'بزوائد',mono:'ثابت العرض',compact:'مضغوط',standard:'قياسي',comfortable:'مريح',tight:'ضيق',balanced:'متوازن',airy:'واسع',narrow:'ضيق',wide:'عريض',paper:'ورقي',framed:'بإطار',header_strip:'شريط علوي',theme:'المظهر',teal:'أزرق مخضر',amber:'كهرماني',rose:'وردي',sky:'سماوي',violet:'بنفسجي'}[c]??c):c}</option>)}</select></label>)}</div>}
        {page==='plans'&&<fieldset data-setting="weekdays"><legend>{ar?'أيام الدراسة الافتراضية':'Default study weekdays'}</legend>
          {Array.from({length:7},(_,i)=>(i+({saturday:6,sunday:0,monday:1}[v.weekStart]))%7).map(d=>
            <label key={d} className="inline-flex items-center p-2 gap-1"><input type="checkbox" checked={state.weekdays.includes(d)} disabled={state.weekdays.length===1&&state.weekdays.includes(d)}
              onChange={e=>change(()=>updateSettings({weekdays:e.target.checked?[...state.weekdays,d]:state.weekdays.filter(day=>day!==d)}))}/>{(ar?['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت']:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'])[d]}</label>)}</fieldset>}
        {page==='advanced'&&<>
          <p>{ar?'تتضمن التفضيلات أسماء الملفات وقواعد النطق ومعرّفات الكتب، ولا تشمل بيانات الدخول أو المحتوى أو إعدادات أمان الجهاز.':'Preferences include profile names, pronunciation rules and book IDs. They exclude credentials, workspace content and device security settings.'}</p>
          <button className="vade-btn-secondary" data-setting="portable" onClick={()=>void downloadJSON('Vade-preferences.json',settingsFile(p)).catch(()=>setMessage(ar?'تعذر حفظ التفضيلات.':'Could not save preferences.'))}>{ar?'تصدير التفضيلات':'Export preferences'}</button>
          <label>{ar?'استيراد التفضيلات':'Import preferences'}<input className="vade-field" type="file" accept=".json" onChange={async e=>{
            const file=e.target.files?.[0];e.target.value='';if(!file)return;
            try{if(file.size>2*1024*1024)throw Error();setPending({title:ar?'استبدال التفضيلات المحمولة وقواعد النطق؟':'Replace portable preferences and pronunciation rules?',file:parseSettingsFile(JSON.parse(await file.text()))});}
            catch{setMessage(ar?'ملف التفضيلات غير صالح أو أكبر من 2 ميجابايت. لم يتم تطبيق أي تغييرات.':'Invalid preference file or larger than 2 MiB. No changes applied.');}
          }}/></label>
          <button className="vade-choice" data-setting="reset" onClick={()=>setPending({title:ar?'إعادة ضبط التفضيلات والملفات والمفضلة وإعدادات الكتب؟':'Reset preferences, profiles, favorites and book overrides?',file:settingsFile(p,true)})}>{ar?'إعادة ضبط التفضيلات':'Reset preferences'}</button>
        </>}
        <SettingsExtras {...p} page={page} values={values} navigate={navigate} change={change} revision={revision}/>
        {targets.some(t=>t.page===page)&&<details><summary>{ar?'إضافة اختصارات إلى المفضلة':'Pin more shortcuts'}</summary>{targets.filter(t=>t.page===page).map(result)}</details>}
        </>}
      </div>
    </div>
    {previousScale!==undefined&&<div className="settings-status"><span role="status">{ar?'سيعود الحجم السابق خلال ١٥ ثانية أو عند الإغلاق.':'Text size resets in 15 seconds or on close.'}</span><button className="vade-choice" onClick={()=>previewScale()}>{ar?'حفظ الحجم':'Keep size'}</button></div>}
    {(message||undo)&&<div className="settings-status"><span role="status">{message||(ar?'التغيير السابق':'Previous change')}</span>
      {undo&&<button className="vade-choice inline-flex items-center gap-2" onClick={()=>{try{apply(undo,true);setUndo(undefined);setMessage(ar?'تم التراجع':'Undone');refresh(n=>n+1);}catch{setMessage(ar?'تعذر التراجع. تحقق من مساحة التخزين.':'Unable to undo. Check storage.');}}}><Undo2 size={16}/>{ar?'تراجع':'Undo'}</button>}
      <button aria-label={ar?'إخفاء الرسالة':'Dismiss status'} className="vade-icon-btn" onClick={()=>{setMessage('');setUndo(undefined);}}><X size={16}/></button></div>}
    {pending&&<WorkspaceSheet confirm title={pending.title} onClose={()=>setPending(undefined)} closeLabel={ar?'إغلاق':'Close'}>
      <p>{ar?'سيتم الاحتفاظ بالكتب والملاحظات وخطط الدراسة والتعليقات.':'Books, notes, study plans and annotations are preserved.'}</p><div className="flex gap-2">
      <button className="vade-choice" onClick={()=>setPending(undefined)}>{ar?'إلغاء':'Cancel'}</button><button className="vade-btn-primary" onClick={()=>{change(()=>{apply(pending.file);navigate('');});setPending(undefined);}}>{ar?'تأكيد':'Confirm'}</button></div>
    </WorkspaceSheet>}
  </>;
}
