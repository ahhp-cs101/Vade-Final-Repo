import {useEffect,useRef,useState} from 'react';
import {ChevronRight} from 'lucide-react';
import {registerPlugin} from '@capacitor/core';
import type {WorkspacePreferencesDrawerProps} from './WorkspacePreferencesDrawer';
import {isNativeAndroid} from '../lib/nativeSafBridge';
import {VADE_DB_VERSION} from '../lib/workspaceDb';
import {CURRENT_INDEX_VERSION} from '../lib/searchIndexEngine';
import {changeOptions,useWorkspaceOptions} from '../lib/workspaceOptions';
import {downloadJSON} from '../lib/settingsFile';
import {formatDate,type Values} from '../lib/settings';
import {loadAutoBackupSettings} from '../lib/autoBackupScheduler';
import {version} from '../../package.json';
import {getBookIndexStatsByBook} from '../lib/pageIndexStorage';
import type {BookIndexStorageStats} from '../lib/storageHygiene';
import {clearNeuralAudioCache,getNeuralAudioCacheStats} from '../lib/neuralTtsClient';
import {VadeDisclosure, VadeSelect} from './VadeSelect';

type Protection={secure:boolean;lock:boolean;timeout:number;available:boolean;version:string;code:number};
const device=registerPlugin<{preferences:(patch:Partial<Protection>)=>Promise<Protection>}>('NativeTheme');
function size(bytes?:number){
  return bytes==null?'Unknown':bytes>=1073741824?`${(bytes/1073741824).toFixed(2)} GB`:`${(bytes/1048576).toFixed(1)} MB`;
}
function PenTest({values:v}:{values:Values}){
  const canvas=useRef<HTMLCanvasElement>(null);
  const prev=useRef<[number,number]|undefined>(undefined);
  const options=useWorkspaceOptions();
  return <div className="space-y-2"><strong className="block text-sm font-semibold">Test your pen</strong>
    <canvas aria-label="Disposable handwriting test area" ref={canvas}
      className="w-full h-40 bg-[var(--vade-surface-subtle)] border border-[var(--vade-border)] rounded-xl touch-none"
      width={1200} height={480} onPointerDown={e=>{
        if(v.palm&&e.pointerType==='touch')return;
        e.currentTarget.setPointerCapture(e.pointerId);
        prev.current=[e.nativeEvent.offsetX,e.nativeEvent.offsetY];
      }} onPointerMove={e=>{
        const el=e.currentTarget,ctx=el.getContext('2d');
        if(!ctx||!prev.current||!el.hasPointerCapture(e.pointerId))return;
        ctx.setTransform(el.width/el.clientWidth,0,0,el.height/el.clientHeight,0,0);
        ctx.lineCap='round';ctx.strokeStyle=({amber:'#c48106',sage:'#429471',rose:'#e04368',slate:'#425064',peach:'#ea8757',violet:'#8046cb'})[v.color];
        ctx.lineWidth=v.width*(options.pressure&&e.pointerType==='pen'?Math.max(.2,2*e.pressure**(v.pressureCurve/100)):1);
        ctx.beginPath();ctx.moveTo(...prev.current);prev.current=[e.nativeEvent.offsetX,e.nativeEvent.offsetY];ctx.lineTo(...prev.current);ctx.stroke();
      }} onLostPointerCapture={()=>{prev.current=undefined;}}/>
    <button type="button" className="vade-choice text-xs font-medium px-3.5" onClick={()=>{if(canvas.current)canvas.current.width=1200;}}>Clear test</button>
    <p>Test strokes are never saved. Manage presets in Reader → Annotations &amp; OCR.</p></div>;
}
export function SettingsExtras(p:WorkspacePreferencesDrawerProps&{page:string;values:Values;navigate:(page:string,anchor?:string)=>void;change:(fn:()=>void)=>void;revision:number}){
  const {page,health:h}=p;
  const options=useWorkspaceOptions();
  const [native,setNative]=useState<Protection>();
  const [error,setError]=useState('');
  const [stats,setStats]=useState<Record<string,BookIndexStorageStats>>({});
  const [audio,setAudio]=useState<number>();
  const [clear,setClear]=useState(false);
  const devicePrefs=(patch:Partial<Protection>)=>{
    setError('');
    void device.preferences(patch).then(setNative).catch(()=>setError('Could not read or update Android preferences.'));
  };
  useEffect(()=>{
    if(isNativeAndroid()&&(page==='privacy'||page==='about'))devicePrefs({});
    if(page==='storage'){
      void getBookIndexStatsByBook().then(setStats).catch(()=>setError('Index statistics unavailable.'));
      void getNeuralAudioCacheStats().then(s=>setAudio(s.totalBytes)).catch(()=>{});
    }
  },[page]);
  const diagnostics={version,database:VADE_DB_VERSION,searchIndex:CURRENT_INDEX_VERSION,android:isNativeAndroid(),
    usageBytes:h?.usageBytes,quotaBytes:h?.quotaBytes,books:p.books.length,missing:h?.missingPdfBookIds.length,indexed:h?.totalIndexedPages,
    orphanedImages:h?.orphanedCardImageIds.length,persisted:h?.persisted};
  if(page==='ink')return <div className="space-y-3"><PenTest values={p.values}/><button type="button" className="vade-choice text-xs font-medium px-3.5" onClick={()=>p.navigate('interface','pressure')}>Pressure-sensitive pen</button></div>;
  if(page==='data'){
    const auto=loadAutoBackupSettings();
    let history:{at:number;bytes:number;verified:boolean;protectedExport:boolean;missingCount:number}[]=[];
    try{
      const saved=JSON.parse(localStorage.getItem('vade_export_history')??'[]');
      if(Array.isArray(saved))history=saved.filter(row=>Number.isFinite(row?.at)&&Number.isFinite(row?.bytes)).slice(0,20);
    }catch{/* Ignore unreadable local history. */}
    return <div className="space-y-3">
      <article className="vade-card space-y-1">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-sm font-semibold text-[var(--vade-ink)]">Automatic backups</h4>
          <span className="text-xs font-medium text-[var(--vade-ink-muted)]">{auto.enabled?auto.frequency:'Off'}</span>
        </div>
        {auto.folderName&&<p>Destination: {auto.folderName}</p>}
        {auto.lastAutoBackupAt&&<p>Last run: {formatDate(auto.lastAutoBackupAt)}</p>}
        {auto.lastAutoBackupError&&<p role="alert">{auto.lastAutoBackupError}</p>}
      </article>
      <VadeDisclosure title={`Manual export history (${history.length})`}>
        <p>Last 20 requests. Verification covers generated bytes. Select a saved archive in Backup &amp; Restore to check the copy on disk.</p>
        {history.length===0&&<p className="text-xs text-[var(--vade-ink-muted)]">No manual exports recorded yet.</p>}
        {history.map(row=><p className="py-1.5 border-t border-[var(--vade-border-subtle)]" key={row.at}>{formatDate(row.at)} · {size(row.bytes)} · {row.verified?'Verified':'Not verified'}{row.protectedExport?' · Password protected':''}{row.missingCount>0?` · ${row.missingCount} missing attachments`:''}</p>)}
      </VadeDisclosure>
      <button type="button" className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-[var(--vade-border)] bg-[var(--vade-surface-card)] hover:bg-[var(--vade-surface-subtle)] flex items-center justify-between gap-3 text-left transition-colors" onClick={()=>p.navigate('advanced','portable')}>
        <span className="text-sm font-medium text-[var(--vade-ink)]">Transfer preferences separately</span>
        <ChevronRight className="w-4 h-4 text-[var(--vade-ink-muted)] shrink-0" aria-hidden="true"/>
      </button>
    </div>;
  }
  if(page==='performance')return <div className="space-y-3">
    <div data-setting="powerSaving" className="rounded-xl border border-[var(--vade-border)] bg-[var(--vade-surface-card)] px-3.5 py-3 flex items-center justify-between gap-3">
      <label htmlFor="perf-battery-saver" className="flex-1 text-sm font-medium cursor-pointer">Battery saver</label>
      <input id="perf-battery-saver" className="settings-toggle" type="checkbox" checked={options.powerSaving}
        onChange={e=>p.change(()=>changeOptions({powerSaving:e.target.checked},true))}/>
    </div>
    <p>Skips adjacent-page rendering and warm bitmap reuse in single-page mode. Switching pages may take longer.</p>
    <div className="rounded-xl border border-[var(--vade-border)] bg-[var(--vade-surface-card)] divide-y divide-[var(--vade-border-subtle)] overflow-hidden">
      <button type="button" className="settings-link" onClick={()=>p.navigate('profiles')}><span className="flex-1">Performance profiles</span><ChevronRight size={16}/></button>
      <button type="button" className="settings-link" onClick={()=>p.navigate('search','quality')}><span className="flex-1">OCR quality</span><ChevronRight size={16}/></button>
      <button type="button" className="settings-link" onClick={()=>p.navigate('access','reduceMotion')}><span className="flex-1">Motion</span><ChevronRight size={16}/></button>
      <button type="button" className="settings-link" onClick={()=>p.navigate('reader','awake')}><span className="flex-1">Screen wake lock</span><ChevronRight size={16}/></button>
    </div>
  </div>;
  if(page==='privacy')return <div data-setting="protection" className="space-y-3">
    <p>Workspace content is stored locally. WebDAV and external narration are optional. Never include patient identifiers in exported files.</p>
    {native?<><div className="rounded-xl border border-[var(--vade-border)] bg-[var(--vade-surface-card)] divide-y divide-[var(--vade-border-subtle)] overflow-hidden">
      <label className="flex items-center justify-between gap-3 px-3.5 py-3 cursor-pointer"><span className="text-sm font-medium">Block screenshots and recent-app previews{native.lock?' (required while locked)':''}</span><input className="settings-toggle" type="checkbox" disabled={native.lock} checked={native.secure||native.lock} onChange={e=>devicePrefs({secure:e.target.checked})}/></label>
      <label className="flex items-center justify-between gap-3 px-3.5 py-3 cursor-pointer"><span className="text-sm font-medium">Require Android device authentication on return</span><input className="settings-toggle" type="checkbox" checked={native.lock} disabled={!native.available&&!native.lock} onChange={e=>devicePrefs({lock:e.target.checked})}/></label>
    </div>
      {!native.available&&<p>Set up a secure Android screen lock first.</p>}
      {native.lock&&<div className="space-y-1"><span className="block text-xs font-semibold text-[var(--vade-ink)]">Lock after leaving Vade</span>
        <VadeSelect aria-label="Lock after leaving Vade" value={String(native.timeout)}
          options={[{value:'0',label:'Immediately'},{value:'1',label:'1 minute'},{value:'5',label:'5 minutes'},{value:'15',label:'15 minutes'}]}
          onChange={next=>devicePrefs({timeout:+next})}/>
      </div>}
      <p>Uses your device credential or supported biometrics. This protects the app screen; exported files remain separate.</p></>:
      <p>Device authentication and screenshot protection require the Android application.</p>}
    {error&&<p role="alert">{error}</p>}
    <button type="button" className="vade-choice text-xs font-medium px-3.5" onClick={()=>p.navigate('data')}>WebDAV &amp; backups</button>
  </div>;
  if(page==='storage')return <div data-setting="storage" className="space-y-3">
    <div className="vade-card space-y-2">
      <h4 className="text-sm font-semibold">App storage · {size(h?.usageBytes)} / {size(h?.quotaBytes)}</h4>
      {h?.usagePercent!=null&&Number.isFinite(h.usagePercent)&&<progress aria-label="Storage used" className="w-full" value={Math.max(0,Math.min(100,h.usagePercent))} max={100}/>}
      <p>Search indexes: {size(h?.totalIndexBytes)} · {h?.totalIndexedPages??0} pages</p>
      <p>Missing PDFs: {h?.missingPdfBookIds.length??'—'} · Unused card images: {size(h?.orphanedCardImageBytes)}</p>
      <p>Neural speech cache: {size(audio)}</p>
    </div>
    {clear?<div className="vade-card space-y-2"><p>Remove cached speech audio? Listening again may need network access.</p>
      <div className="flex gap-2">
        <button type="button" className="vade-choice px-3.5" onClick={()=>setClear(false)}>Cancel</button>
        <button type="button" className="vade-btn-secondary" onClick={()=>void clearNeuralAudioCache().then(()=>{setAudio(0);setClear(false);}).catch(()=>setError('Could not clear the audio cache.'))}>Clear audio</button>
      </div></div>:<button type="button" className="vade-choice text-xs font-medium px-3.5" onClick={()=>setClear(true)}>Clear speech cache…</button>}
    {error&&<p role="alert">{error}</p>}
    <VadeDisclosure title="Textbooks · file sizes include externally linked PDFs">
      {p.books.map(b=><p key={b.id} className="py-1.5 border-t border-[var(--vade-border-subtle)] first:border-t-0">{b.title} · {size(b.fileSizeBytes)} PDF · {size(stats[b.id]?.bytes??0)} index</p>)}
    </VadeDisclosure>
    <button type="button" className="vade-btn-primary w-full" onClick={()=>{p.onClose();p.onOpenStorageHealth();}}>Manage storage &amp; indexes</button>
  </div>;
  if(page==='advanced')return <div className="space-y-3">
    <VadeDisclosure title="Database & search diagnostics">
      <pre className="whitespace-pre-wrap text-xs">{JSON.stringify(diagnostics,null,2)}</pre>
    </VadeDisclosure>
    <button type="button" className="vade-choice text-xs font-medium px-3.5" onClick={()=>void downloadJSON('Vade-diagnostics.json',diagnostics).catch(()=>setError('Could not export diagnostics.'))}>Export sanitized diagnostics</button>
    {error&&<p role="alert">{error}</p>}
  </div>;
  if(page==='help')return <div className="space-y-3">
    <p>Press Ctrl / Cmd + K to search. Open Check sources to compare textbook passages. Verify numbers and units against the original PDF.</p>
    <p>Use Reader tools for layout, narration and reading aids. Annotations &amp; OCR lets you select, move, recolor, save presets, and review OCR text.</p>
    <p>Use Study plans to schedule chapters. During review use Space to reveal and 1–4 to grade.</p>
    <button type="button" className="vade-choice text-xs font-medium px-3.5" onClick={()=>p.navigate('data')}>Backup and setup guide</button>
  </div>;
  if(page==='about')return <div className="space-y-3">
    <strong className="block text-sm font-semibold">Vade Clinical Reader · {native?.version??version}{native&&` (${native.code})`}</strong>
    <p>For education. Always verify clinical recommendations against current guidance and original sources.</p>
    <div className="rounded-xl border border-[var(--vade-border)] bg-[var(--vade-surface-card)] divide-y divide-[var(--vade-border-subtle)] overflow-hidden">
      {['','/releases','/issues/new','/blob/main/CHANGELOG.md','/blob/main/package.json'].map((path,i)=>
        <a className="settings-link" key={path} target="_blank" rel="noopener noreferrer" href={`https://github.com/ahhp-cs101/Vade-Final-Repo${path}`}>
          <span className="flex-1">{['GitHub repository','Check for updates','Report a problem or suggest a feature','What’s new','Open-source dependencies'][i]}</span><ChevronRight size={16}/></a>)}
    </div>
    {error&&<p>{error}</p>}
  </div>;
  return null;
}
