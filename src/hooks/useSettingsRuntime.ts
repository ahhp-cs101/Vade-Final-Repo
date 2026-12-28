import {useEffect} from 'react';
import { effectiveLanguage,getSettings,scheduledDark,useSettings,readerSettings } from '../lib/settings';
import type { ActiveTab,DisplayTheme } from '../types/vade';
export function startupTab():ActiveTab {
  const choice=getSettings().values.startup;
  if(choice!=='last') return choice;
  try {
    const last=localStorage.getItem('vade_last_tab');
    if(last==='library'||last==='notebook'||last==='review') return last;
  } catch { /* No local storage */ }
  return 'today';
}
export function useSettingsRuntime(tab:ActiveTab,bookId:string|undefined,theme:DisplayTheme,
  changeTheme:(theme:DisplayTheme)=>void,notify:(text:string)=>void,backupError?:string,used?:number,due=0){
  const settings=useSettings(),v=settings.values;
  useEffect(()=>{try {localStorage.setItem('vade_last_tab',tab);}catch{/* optional */}},[tab]);
  useEffect(()=>{
    const root=document.documentElement;
    Object.assign(root.dataset,{motion:v.reduceMotion?'reduce':'normal',contrast:String(v.contrast),
      bold:String(v.bold),targets:String(v.largeTargets),shape:v.shape,flat:String(v.shadows),hidePreviews:String(v.hidePreviews)});
    root.style.fontSize=v.scale===100?'':`${v.scale}%`;
    root.toggleAttribute('data-settings-font',v.font!=='system');
    root.toggleAttribute('data-review-scale',v.reviewSize!==100);
    root.toggleAttribute('data-strong-borders',v.borders);
    root.toggleAttribute('data-custom-accent',v.accent);
    root.style.setProperty('--settings-accent',settings.accentColor);
    const rgb=[1,3,5].map(i=>parseInt(settings.accentColor.slice(i,i+2),16)/255)
      .map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4);
    root.style.setProperty('--settings-on-accent',rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722>.179?'#000':'#fff');
    root.style.setProperty('--settings-spacing',`${v.spacing}px`);
    root.style.setProperty('--settings-card-size',`${v.reviewSize}%`);
    root.style.setProperty('--settings-warm',`${v.warmth*.28}%`);
    root.style.setProperty('--settings-font',v.font==='system'?'inherit':v.font==='sans'?'sans-serif':v.font);
    root.lang=effectiveLanguage(v);
    const vibrate=(e:MouseEvent)=>{
      if(v.haptics!=='off' && (e.target as Element)?.closest?.('button,[role="switch"]'))
        navigator.vibrate?.({light:8,medium:18,strong:32}[v.haptics]);
    };
    document.addEventListener('click',vibrate,true);
    return ()=>document.removeEventListener('click',vibrate,true);
  },[v,settings.accentColor]);
  useEffect(()=>{
    const system=window.matchMedia('(prefers-color-scheme: dark)');
    function tick(){
      if(document.hidden) return;
      const now=new Date();
      if(v.themePolicy!=='manual'){
        const dark=v.themePolicy==='system'?system.matches:scheduledDark(now.getHours(),v);
        const next=dark?'dark':'light';
        if(next!==theme) changeTheme(next);
      }
      function once(id:string,text:string){
        try {
          const key='vade_alert_'+id;
          if(localStorage.getItem(key)===now.toDateString())return;
          localStorage.setItem(key,now.toDateString());
          notify(text);
        } catch {/* Reminders require storage. */}
      }
      if(v.reminder&&now.getHours()>=v.remindHour) once('study',`Daily study target: ${v.target} minutes. Open Study plans to see today’s reading.`);
      if(v.dueAlert&&due>0&&now.getHours()>=v.remindHour)once('cards',`${due} flashcards due for review.`);
      if(v.alertBackup&&backupError) once('backup','Automatic backup failed. Check Backup & Sync.');
      if(v.alertSpace&&used!==undefined&&used>=v.lowStorage) once('space',`Storage is ${Math.round(used)}% full. Check Storage health.`);
    }
    tick();
    const timer=window.setInterval(tick,60000);
    system.addEventListener('change',tick);
    document.addEventListener('visibilitychange',tick);
    return ()=>{clearInterval(timer);system.removeEventListener('change',tick);document.removeEventListener('visibilitychange',tick);};
  },[theme,changeTheme,v,notify,backupError,used,due]);
  useEffect(()=>{
    if(!bookId||!readerSettings(bookId,settings).awake||!navigator.wakeLock)return;
    let lock:WakeLockSentinel|undefined,live=true;
    async function request(){
      if(document.hidden||lock&&!lock.released)return;
      try {lock=await navigator.wakeLock.request('screen');if(!live) await lock.release();}
      catch {if(live)notify('Screen wake lock unavailable.');}
    }
    void request();
    document.addEventListener('visibilitychange',request);
    return ()=>{live=false;document.removeEventListener('visibilitychange',request);void lock?.release();};
  },[bookId,settings,notify]);
}
