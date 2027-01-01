import {useEffect,useState} from 'react';
import type {PDFDocumentProxy} from 'pdfjs-dist';
import type {TextbookMeta} from '../../types/vade';
import {compareTextLayerWithOcr} from '../../lib/ocrComparison';
import {getIndexedPageEntry} from '../../lib/pageIndexStorage';
import {approveText,previousText,readComparison,recordComparison} from '../../lib/ocrReview';
import {recognizeScannedPdfPage} from '../../lib/scannedPageOcr';
import {intelligenceEngine} from '../../lib/intelligenceClient';
import {ocrWarnings} from '../../lib/markupTools';
import {VadeDisclosure, VadeSelect} from '../VadeSelect';

export function OcrEditor({book,page,pdfDoc,onOcr,onSaved}:{
  book:TextbookMeta;page:number;pdfDoc?:PDFDocumentProxy|null;onOcr?:(text:string)=>void;onSaved?:()=>void;
}){
  const [current,setCurrent]=useState<Awaited<ReturnType<typeof getIndexedPageEntry>>>();
  const [base,setBase]=useState('');
  const [text,setText]=useState('');
  const [candidate,setCandidate]=useState<string>();
  const [previous,setPrevious]=useState<string>();
  const [busy,setBusy]=useState(true);
  const [ready,setReady]=useState(false);
  const [message,setMessage]=useState('');
  const [approved,setApproved]=useState(false);
  const [rotation,setRotation]=useState<'auto'|number>('auto');
  const comparison=compareTextLayerWithOcr(base,text);
  useEffect(()=>{
    let active=true;
    setBusy(true);setApproved(false);setReady(false);
    void Promise.all([getIndexedPageEntry(book.id,page),readComparison(book.id,page),previousText(book.id,page),
      pdfDoc?import('../../lib/pdfReaderEngine').then(m=>m.extractCleanPageTextForIndex(pdfDoc,page)).catch(()=>undefined):undefined])
      .then(([entry,pair,prior,source])=>{
        if(!active)return;
        setCurrent(entry);setPrevious(prior?.text);setBase(source?.text??pair?.base??'');
        setCandidate(pair?.candidate);
        setText(entry?.correctedAt?entry.text:pair?.candidate||entry?.text||'');
        setMessage(entry?.correctedAt?'Showing your saved correction.':'');
        setReady(true);
      }).catch(()=>{if(active)setMessage('Could not read saved text. Reopen this page.');})
      .finally(()=>{if(active)setBusy(false);});
    return ()=>{active=false;};
  },[book.id,page,pdfDoc]);
  async function recognize(){
    if(!pdfDoc)return;
    setBusy(true);setApproved(false);
    try{
      const result=await recognizeScannedPdfPage({pdfDoc,bookId:book.id,pageNumber:page,saveToIndex:false,rotation,language:'eng'});
      if(result.ok){
        setCandidate(result.text);setText(result.text);
        await recordComparison(book.id,page,base,result.text);
      }
      setMessage(result.message);
    }catch{setMessage('Could not finish recognition or save the report. Current index unchanged.');}
    finally{setBusy(false);}
  }
  async function save(value:string){
    if(!approved||busy||!ready)return;
    setBusy(true);
    try{
      const saved=await approveText(book.id,page,value,current,base);
      if(value.trim()!==(current?.text??base))setPrevious(current?.text??base);
      setCurrent(saved);setText(saved.text);setApproved(false);onSaved?.();
      try{
        await intelligenceEngine.indexPagesBatch(book.id,book.title,[saved]);
        setMessage('Correction saved locally and synced to search index. Original PDF unchanged.');
      }catch{setMessage('Correction saved locally. Search index refresh failed — retry saving to update search.');}
    }catch{setMessage('Could not save. Check storage and reopen the page to load any newer edits.');}
    finally{setBusy(false);}
  }
  return <div className="space-y-3 py-1">
    {pdfDoc&&<div className="space-y-2.5">
      <div className="space-y-1">
        <span className="block text-xs font-semibold text-[var(--vade-ink)]">Page rotation &amp; deskew</span>
        <VadeSelect
          aria-label="Rotation and deskew"
          disabled={busy}
          value={String(rotation)}
          options={[{value:'auto',label:'Automatic'},...[0,90,180,270].map(r=>({value:String(r),label:`${r}° clockwise`}))]}
          onChange={next=>setRotation(next==='auto'?'auto':Number(next))}
        />
      </div>
      <button type="button" className="vade-btn-secondary w-full" disabled={busy||!ready} onClick={recognize}>Run page OCR</button>
    </div>}
    {(busy||message)&&<p role="status" className="text-xs text-[var(--vade-ink-muted)]">{busy?'Working…':message}</p>}
    <div className="grid gap-2.5 sm:grid-cols-2">
      <label className="space-y-1 block">
        <span className="block text-xs font-semibold text-[var(--vade-ink)]">Embedded PDF text</span>
        <textarea className="vade-field text-xs leading-relaxed" rows={7} readOnly value={base} placeholder="No text available"/>
      </label>
      <label className="space-y-1 block">
        <span className="block text-xs font-semibold text-[var(--vade-ink)]">Correct recognized text</span>
        <textarea className="vade-field text-xs leading-relaxed" rows={7} disabled={busy||!ready} value={text}
          onChange={e=>{setText(e.target.value);setApproved(false);setMessage('');}}/>
      </label>
    </div>
    {candidate&&candidate!==text&&<button type="button" className="vade-choice text-xs font-medium w-full" disabled={busy} onClick={()=>{setText(candidate);setApproved(false);}}>Load OCR candidate into editor</button>}
    {text&&<p role="status" className="text-xs"><strong>{comparison.status}</strong> · {comparison.reason}</p>}
    {text&&ocrWarnings(text).map(w=><p key={w} className="text-xs text-amber-700 dark:text-amber-400">{w}</p>)}
    {current&&<VadeDisclosure title="Current indexed text"><p className="whitespace-pre-wrap text-xs">{current.text}</p></VadeDisclosure>}
    {previous!==undefined&&<VadeDisclosure title="Previous revision"><p className="text-xs whitespace-pre-wrap">{previous||'Empty text'}</p>
      <button type="button" className="vade-choice text-xs font-medium" onClick={()=>{setText(previous);setApproved(false);}}>Load previous revision</button></VadeDisclosure>}
    <label className="flex gap-2.5 items-start text-xs leading-snug cursor-pointer">
      <input type="checkbox" className="mt-0.5" disabled={busy||!ready} checked={approved} onChange={e=>setApproved(e.target.checked)}/>
      <span>I checked the edited text, doses, units and negations against the original PDF.</span>
    </label>
    <div className="flex flex-wrap gap-2">
      <button type="button" className="vade-btn-secondary flex-1" disabled={!approved||busy||(!text.trim()&&previous!=='')} onClick={()=>save(text)}>Replace indexed page text</button>
      {onOcr&&<button type="button" className="vade-btn-primary flex-1" disabled={!approved||!text.trim()||busy} onClick={()=>onOcr(text.trim())}>Save to study notes</button>}
    </div>
  </div>;
}
