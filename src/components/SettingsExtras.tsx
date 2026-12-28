import {useEffect,useRef,useState} from 'react';
import {registerPlugin} from '@capacitor/core';
import type {WorkspacePreferencesDrawerProps} from './WorkspacePreferencesDrawer';
import {isNativeAndroid} from '../lib/nativeSafBridge';
import {VADE_DB_VERSION} from '../lib/workspaceDb';
import {CURRENT_INDEX_VERSION} from '../lib/searchIndexEngine';
import {changeOptions,useWorkspaceOptions} from '../lib/workspaceOptions';
import {downloadJSON} from '../lib/settingsFile';
import {effectiveLanguage,formatDate,type Values} from '../lib/settings';
import {loadAutoBackupSettings} from '../lib/autoBackupScheduler';
import {version} from '../../package.json';
import {getBookIndexStatsByBook} from '../lib/pageIndexStorage';
import type {BookIndexStorageStats} from '../lib/storageHygiene';
import {clearNeuralAudioCache,getNeuralAudioCacheStats} from '../lib/neuralTtsClient';

type Protection={secure:boolean;lock:boolean;timeout:number;available:boolean;version:string;code:number};
const device=registerPlugin<{preferences:(patch:Partial<Protection>)=>Promise<Protection>}>('NativeTheme');
function size(bytes?:number){
  return bytes==null?'Unknown':bytes>=1073741824?`${(bytes/1073741824).toFixed(2)} GB`:`${(bytes/1048576).toFixed(1)} MB`;
}
function PenTest({values:v,ar}:{values:Values;ar:boolean}){
  const canvas=useRef<HTMLCanvasElement>(null);
  const prev=useRef<[number,number]|undefined>(undefined);
  const options=useWorkspaceOptions();
  return <div className="space-y-2"><strong>{ar?'اختبر قلمك':'Test your pen'}</strong>
    <canvas aria-label={ar?'منطقة اختبار كتابة مؤقتة':'Disposable handwriting test area'} ref={canvas}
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
    <button className="vade-choice" onClick={()=>{if(canvas.current)canvas.current.width=1200;}}>{ar?'مسح الاختبار':'Clear test'}</button>
    <p>{ar?'لا يتم حفظ خطوط الاختبار أبداً. أدر الإعدادات المسبقة من القارئ ← القلم والإعدادات.':'Test strokes are never saved. Manage presets in Reader → Ink & presets.'}</p></div>;
}
export function SettingsExtras(p:WorkspacePreferencesDrawerProps&{page:string;values:Values;navigate:(page:string,anchor?:string)=>void;change:(fn:()=>void)=>void;revision:number}){
  const {page,health:h}=p;
  const ar=effectiveLanguage(p.values)==='ar';
  const options=useWorkspaceOptions();
  const [native,setNative]=useState<Protection>();
  const [error,setError]=useState('');
  const [stats,setStats]=useState<Record<string,BookIndexStorageStats>>({});
  const [audio,setAudio]=useState<number>();
  const [clear,setClear]=useState(false);
  const devicePrefs=(patch:Partial<Protection>)=>{
    setError('');
    void device.preferences(patch).then(setNative).catch(()=>setError(ar?'تعذر قراءة أو تحديث إعدادات Android.':'Could not read or update Android preferences.'));
  };
  useEffect(()=>{
    if(isNativeAndroid()&&(page==='privacy'||page==='about'))devicePrefs({});
    if(page==='storage'){
      void getBookIndexStatsByBook().then(setStats).catch(()=>setError(ar?'إحصاءات الفهرس غير متاحة.':'Index statistics unavailable.'));
      void getNeuralAudioCacheStats().then(s=>setAudio(s.totalBytes)).catch(()=>{});
    }
  },[page]);
  const diagnostics={version,database:VADE_DB_VERSION,searchIndex:CURRENT_INDEX_VERSION,android:isNativeAndroid(),
    usageBytes:h?.usageBytes,quotaBytes:h?.quotaBytes,books:p.books.length,missing:h?.missingPdfBookIds.length,indexed:h?.totalIndexedPages,
    orphanedImages:h?.orphanedCardImageIds.length,persisted:h?.persisted};
  if(page==='ink')return <><PenTest values={p.values} ar={ar}/><button className="vade-choice" onClick={()=>p.navigate('interface','pressure')}>{ar?'قلم حساس للضغط':'Pressure-sensitive pen'}</button></>;
  if(page==='data'){
    const auto=loadAutoBackupSettings();
    let history:{at:number;bytes:number;verified:boolean;protectedExport:boolean;missingCount:number}[]=[];
    try{
      const saved=JSON.parse(localStorage.getItem('vade_export_history')??'[]');
      if(Array.isArray(saved))history=saved.filter(row=>Number.isFinite(row?.at)&&Number.isFinite(row?.bytes)).slice(0,20);
    }catch{/* Ignore unreadable local history. */}
    return <>
      <article className="vade-card"><h4>{ar?'النسخ الاحتياطي التلقائي':'Automatic backups'} · {auto.enabled?auto.frequency:(ar?'إيقاف':'Off')}</h4>
        {auto.folderName&&<p>{ar?'الوجهة':'Destination'}: <bdi>{auto.folderName}</bdi></p>}
        {auto.lastAutoBackupAt&&<p>{ar?'آخر تشغيل':'Last run'}: {formatDate(auto.lastAutoBackupAt)}</p>}
        {auto.lastAutoBackupError&&<p role="alert">{auto.lastAutoBackupError}</p>}
      </article>
      <details><summary>{ar?`سجل التصدير اليدوي (${history.length})`:`Manual export history (${history.length})`}</summary>
        <p>{ar?'آخر 20 عملية. يشمل التحقق البيانات المُنشأة فقط. اختر نسخة محفوظة في النسخ والاستعادة لفحص الملف على الجهاز.':'Last 20 requests. Verification covers generated bytes. Select a saved archive in Backup & Restore to check the copy on disk.'}</p>
        {history.map(row=><p className="py-2" key={row.at}>{formatDate(row.at)} · {size(row.bytes)} · {row.verified?(ar?'تم التحقق':'Verified'):(ar?'لم يُتحقق':'Not verified')}{row.protectedExport?(ar?' · محمي بكلمة مرور':' · Password protected'):''}{row.missingCount>0?(ar?` · ${row.missingCount} مرفقات مفقودة`:` · ${row.missingCount} missing attachments`):''}</p>)}
      </details>
      <button className="settings-link" onClick={()=>p.navigate('advanced','portable')}>{ar?'نقل التفضيلات بشكل منفصل':'Transfer preferences separately'}</button>
    </>;
  }
  if(page==='performance')return <>
    <label data-setting="powerSaving" className="flex gap-3"><input type="checkbox" checked={options.powerSaving}
      onChange={e=>p.change(()=>changeOptions({powerSaving:e.target.checked},true))}/> {ar?'توفير البطارية':'Battery saver'}</label>
    <p>{ar?'يتخطى عرض الصفحات المجاورة وإعادة استخدام الصور في وضع الصفحة الواحدة. قد يستغرق التقليب وقتاً أطول.':'Skips adjacent-page rendering and warm bitmap reuse in single-page mode. Switching pages may take longer.'}</p>
    <button className="settings-link" onClick={()=>p.navigate('profiles')}>{ar?'ملفات الأداء':'Performance profiles'}</button>
    <button className="settings-link" onClick={()=>p.navigate('search','quality')}>{ar?'جودة التعرف الضوئي':'OCR quality'}</button>
    <button className="settings-link" onClick={()=>p.navigate('access','reduceMotion')}>{ar?'الحركة':'Motion'}</button>
    <button className="settings-link" onClick={()=>p.navigate('reader','awake')}>{ar?'إبقاء الشاشة نشطة':'Screen wake lock'}</button>
  </>;
  if(page==='privacy')return <div data-setting="protection" className="space-y-4">
    <p>{ar?'تُحفظ محتويات التطبيق محلياً. خيارات WebDAV والقراءة الصوتية الخارجية اختيارية. لا تضمّن معرفات المرضى في الملفات المصدّرة.':'Workspace content is stored locally. WebDAV and external narration are optional. Never include patient identifiers in exported files.'}</p>
    {native?<><label className="flex gap-2"><input type="checkbox" disabled={native.lock} checked={native.secure||native.lock} onChange={e=>devicePrefs({secure:e.target.checked})}/> {ar?'منع لقطات الشاشة ومعاينات التطبيقات الأخيرة':'Block screenshots and recent-app previews'}{native.lock?(ar?' (مطلوب أثناء القفل)':' (required while locked)'):''}</label>
      <label className="flex gap-2"><input type="checkbox" checked={native.lock} disabled={!native.available&&!native.lock} onChange={e=>devicePrefs({lock:e.target.checked})}/> {ar?'طلب قفل الجهاز عند العودة إلى التطبيق':'Require Android device authentication on return'}</label>
      {!native.available&&<p>{ar?'فعّل قفل شاشة آمن في إعدادات Android أولاً.':'Set up a secure Android screen lock first.'}</p>}
      {native.lock&&<label>{ar?'القفل بعد مغادرة Vade':'Lock after leaving Vade'}<select className="vade-field" value={native.timeout} onChange={e=>devicePrefs({timeout:+e.target.value})}>
        <option value="0">{ar?'فوراً':'Immediately'}</option><option value="1">{ar?'دقيقة واحدة':'1 minute'}</option><option value="5">{ar?'٥ دقائق':'5 minutes'}</option><option value="15">{ar?'١٥ دقيقة':'15 minutes'}</option></select></label>}
      <p>{ar?'يستخدم رمز جهازك أو البصمة المدعومة. يحمي هذا شاشة التطبيق فقط، وتبقى الملفات المصدّرة منفصلة.':'Uses your device credential or supported biometrics. This protects the app screen; exported files remain separate.'}</p></>:
      <p>{ar?'حماية الشاشة وقفل الجهاز متاحان في تطبيق Android فقط.':'Device authentication and screenshot protection require the Android application.'}</p>}
    {error&&<p role="alert">{error}</p>}
    <button className="vade-choice" onClick={()=>p.navigate('data')}>{ar?'النسخ الاحتياطي وWebDAV':'WebDAV & backups'}</button>
  </div>;
  if(page==='storage')return <div data-setting="storage" className="space-y-4">
    <h4>{ar?'تخزين التطبيق':'App storage'} · {size(h?.usageBytes)} / {size(h?.quotaBytes)}</h4>
    {h?.usagePercent!=null&&Number.isFinite(h.usagePercent)&&<progress aria-label={ar?'المساحة المستخدمة':'Storage used'} className="w-full" value={Math.max(0,Math.min(100,h.usagePercent))} max={100}/>}
    <p>{ar?'فهارس البحث':'Search indexes'}: {size(h?.totalIndexBytes)} · {h?.totalIndexedPages??0} {ar?'صفحة':'pages'}</p>
    <p>{ar?'ملفات PDF المفقودة':'Missing PDFs'}: {h?.missingPdfBookIds.length??'—'} · {ar?'صور البطاقات غير المستخدمة':'Unused card images'}: {size(h?.orphanedCardImageBytes)}</p>
    <p>{ar?'ذاكرة الصوت العصبي المؤقتة':'Neural speech cache'}: {size(audio)}</p>
    {clear?<><p>{ar?'هل تريد حذف الملفات الصوتية المخزنة مؤقتاً؟ قد تحتاج للاستماع مجدداً إلى اتصال بالإنترنت.':'Remove cached speech audio? Listening again may need network access.'}</p>
      <button className="vade-choice" onClick={()=>setClear(false)}>{ar?'إلغاء':'Cancel'}</button>
      <button className="vade-choice" onClick={()=>void clearNeuralAudioCache().then(()=>{setAudio(0);setClear(false);}).catch(()=>setError(ar?'تعذر مسح ذاكرة الصوت.':'Could not clear the audio cache.'))}>{ar?'مسح الصوت':'Clear audio'}</button></>:<button className="vade-choice" onClick={()=>setClear(true)}>{ar?'مسح ذاكرة الصوت…':'Clear speech cache…'}</button>}
    {error&&<p role="alert">{error}</p>}
    <details><summary>{ar?'الكتب · تشمل الأحجام الملفات المرتبطة خارجياً':'Textbooks · file sizes include externally linked PDFs'}</summary>
      {p.books.map(b=><p key={b.id} className="py-2"><bdi>{b.title}</bdi> · {size(b.fileSizeBytes)} PDF · {size(stats[b.id]?.bytes??0)} {ar?'فهرس':'index'}</p>)}</details>
    <button className="vade-btn-primary" onClick={()=>{p.onClose();p.onOpenStorageHealth();}}>{ar?'إدارة التخزين والفهارس':'Manage storage & indexes'}</button>
  </div>;
  if(page==='advanced')return <><details><summary>{ar?'تشخيص قاعدة البيانات والبحث':'Database & search diagnostics'}</summary><pre dir="ltr" className="whitespace-pre-wrap text-xs">{JSON.stringify(diagnostics,null,2)}</pre></details>
    <button className="vade-choice" onClick={()=>void downloadJSON('Vade-diagnostics.json',diagnostics).catch(()=>setError(ar?'تعذر تصدير التشخيص.':'Could not export diagnostics.'))}>{ar?'تصدير بيانات التشخيص':'Export sanitized diagnostics'}</button>
    {error&&<p role="alert">{error}</p>}</>;
  if(page==='help')return <>
    <p>{ar?'اضغط Ctrl / Cmd + K للبحث. افتح فحص المصادر لمقارنة المقاطع، وتحقق دائماً من الأرقام والجرعات في الكتاب الأصلي.':'Press Ctrl / Cmd + K to search. Open Check sources to compare textbook passages. Verify numbers and units against the original PDF.'}</p>
    <p>{ar?'استخدم أدوات القارئ للتخطيط والسرد ومساعدات القراءة. يتضمن قسم القلم أدوات الرسم والتحديد وتصحيح التعرف الضوئي.':'Use Reader tools for layout, narration and reading aids. Ink & presets includes the pen, lasso and OCR correction tools.'}</p>
    <p>{ar?'استخدم خطط الدراسة لجدولة الفصول. أثناء المراجعة اضغط Space لإظهار الإجابة و1–4 للتقييم.':'Use Study plans to schedule chapters. During review use Space to reveal and 1–4 to grade.'}</p>
    <button className="vade-choice" onClick={()=>p.navigate('data')}>{ar?'دليل النسخ الاحتياطي والإعداد':'Backup and setup guide'}</button>
  </>;
  if(page==='about')return <>
    <strong dir="ltr">Vade Clinical Reader · {native?.version??version}{native&&` (${native.code})`}</strong>
    <p>{ar?'لأغراض تعليمية فقط. تحقق دائماً من التوصيات السريرية مقارنةً بالأدلة الحديثة والمصادر الأصلية.':'For education. Always verify clinical recommendations against current guidance and original sources.'}</p>
    {['','/releases','/issues/new','/blob/main/CHANGELOG.md','/blob/main/package.json'].map((path,i)=>
      <a className="settings-link" key={path} target="_blank" rel="noopener noreferrer" href={`https://github.com/ahhp-cs101/Vade-Final-Repo${path}`}>
        {(ar?['مستودع GitHub','التحقق من التحديثات','الإبلاغ عن مشكلة أو اقتراح ميزة','ما الجديد','المكتبات مفتوحة المصدر']:['GitHub repository','Check for updates','Report a problem or suggest a feature','What’s new','Open-source dependencies'])[i]}</a>)}
    {error&&<p>{error}</p>}
  </>;
  return null;
}
