import {useEffect,useState} from 'react';
import type {PDFDocumentProxy} from 'pdfjs-dist';
import type {TextbookMeta} from '../../types/vade';
import {hasArabicScript} from '../../lib/bidiText';
import {compareTextLayerWithOcr} from '../../lib/ocrComparison';
import {getIndexedPageEntry} from '../../lib/pageIndexStorage';
import {approveText,previousText,readComparison,recordComparison} from '../../lib/ocrReview';
import {recognizeScannedPdfPage,scanLanguage,type ScanLanguage} from '../../lib/scannedPageOcr';
import {intelligenceEngine} from '../../lib/intelligenceClient';
import {ocrWarnings} from '../../lib/markupTools';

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
  const [language,setLanguage]=useState(scanLanguage);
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
      const result=await recognizeScannedPdfPage({pdfDoc,bookId:book.id,pageNumber:page,saveToIndex:false,rotation,
        language:language==='auto'&&hasArabicScript(base)?'ara+eng':language});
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
        setMessage('Correction saved to the search index. Original PDF unchanged.');
      }catch{setMessage('Text saved. Search refresh failed. Retry saving to refresh.');}
    }catch{setMessage('Could not save. Check storage and reopen the page to load any newer edits.');}
    finally{setBusy(false);}
  }
  return <div className="space-y-3 py-2">
    {pdfDoc&&<>
      <label>Recognition for this page and future scans
        <select className="vade-field" disabled={busy} value={language} onChange={e=>{
          setLanguage(e.target.value as ScanLanguage);
          try{localStorage.setItem('vade_scan_language',e.target.value);}catch{setMessage('Language applies to this page only.');}
        }}><option value="auto">Automatic · device default</option><option value="ara">العربية</option>
          <option value="ara+eng">Arabic + English</option><option value="eng">English</option></select>
      </label>
      <label>Rotation and deskew<select className="vade-field mb-2" value={rotation} disabled={busy}
        onChange={e=>setRotation(e.target.value==='auto'?'auto':Number(e.target.value))}>
        <option value="auto">Automatic</option>{[0,90,180,270].map(r=><option key={r} value={r}>{r}° clockwise</option>)}
      </select></label>
      <button className="vade-choice" disabled={busy||!ready} onClick={recognize}>Run page OCR</button>
    </>}
    <p role="status">{busy?'Working…':message}</p>
    <div className="grid gap-2 sm:grid-cols-2">
      <label>Embedded PDF text<textarea className="vade-field" dir="auto" rows={8} readOnly value={base} placeholder="No text available"/></label>
      <label>Correct recognized text<textarea className="vade-field" dir="auto" rows={8} disabled={busy||!ready} value={text}
        onChange={e=>{setText(e.target.value);setApproved(false);setMessage('');}}/></label>
    </div>
    {candidate&&candidate!==text&&<button className="vade-choice" disabled={busy} onClick={()=>{setText(candidate);setApproved(false);}}>Load OCR candidate into editor</button>}
    {text&&<p role="status"><strong>{comparison.status}</strong> · {comparison.reason}</p>}
    {text&&ocrWarnings(text).map(w=><p key={w}>{w}</p>)}
    {current&&<details><summary>Current indexed text</summary><p dir="auto" className="whitespace-pre-wrap">{current.text}</p></details>}
    {previous!==undefined&&<details><summary>Previous revision</summary><p dir="auto">{previous||'Empty text'}</p>
      <button className="vade-choice" disabled={busy} onClick={()=>{setText(previous);setApproved(false);}}>Load previous revision</button></details>}
    <label className="flex gap-2"><input type="checkbox" disabled={busy||!ready} checked={approved} onChange={e=>setApproved(e.target.checked)}/>
      I checked the edited text, doses, units and negations against the original PDF.</label>
    <button className="vade-btn-secondary" disabled={!approved||busy||(!text.trim()&&previous!=='')} onClick={()=>save(text)}>Replace indexed page text</button>
    {onOcr&&<button className="vade-btn-primary" disabled={!approved||!text.trim()||busy} onClick={()=>onOcr(text.trim())}>Save corrected text to study notes</button>}
  </div>;
}
