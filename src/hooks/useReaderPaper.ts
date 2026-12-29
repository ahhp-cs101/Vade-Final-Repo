import {useCallback,useEffect,useRef,useState} from 'react';
import type {DisplayTheme,ReaderPaperMode} from '../types/vade';
import {getDefaultReaderPaperMode} from '../lib/displayTheme';

export function useReaderPaper(display:DisplayTheme,preference:ReaderPaperMode|'global',change:(theme:DisplayTheme)=>void){
  const mode=preference==='global'?getDefaultReaderPaperMode(display):preference;
  const [paperMode,setPaperMode]=useState(mode);
  const [einkRefreshing,setRefreshing]=useState(false);
  const timer=useRef<number|undefined>(undefined);
  useEffect(()=>setPaperMode(mode),[mode,display,preference]);
  useEffect(()=>()=>window.clearTimeout(timer.current),[]);
  const handleSelectPaperMode=useCallback((next:ReaderPaperMode)=>{
    setPaperMode(next);
    if(next==='eink'||next==='eink-dark')change(next);
    else if(display==='eink'||display==='eink-dark')change(next==='night'?'dark':'light');
  },[display,change]);
  const triggerEinkFullRefresh=useCallback(()=>{
    window.clearTimeout(timer.current);
    setRefreshing(true);
    timer.current=window.setTimeout(()=>setRefreshing(false),160);
  },[]);
  return {paperMode,einkRefreshing,handleSelectPaperMode,triggerEinkFullRefresh};
}
