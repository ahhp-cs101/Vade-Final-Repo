import {useEffect,useState} from 'react';
import type {TextbookMeta} from '../types/vade';
import {clearReport,readReport,type OcrRow} from '../lib/ocrReview';
import {WorkspaceSheet} from './WorkspaceSheet';
import {OcrEditor} from './reader/OcrEditor';

const filters=['attention','critical','missing','partial','mismatch','failed','match','reviewed','all'] as const;
type Filter=typeof filters[number];
const matches=(row:OcrRow,filter:Filter)=>filter==='all'||(filter==='attention'
  ? row.status!=='match'&&row.status!=='reviewed':row.status===filter);

export function OcrQualityReport({book,onClose,openPage,start,busy}:{
  book:TextbookMeta;onClose:()=>void;openPage:(p:number)=>void;start:()=>void;busy:boolean;
}){
  const [rows,setRows]=useState<OcrRow[]>([]);
  const [filter,setFilter]=useState<Filter>('attention');
  const [limit,setLimit]=useState(30);
  const [page,setPage]=useState<number>();
  const [error,setError]=useState('');
  const [reset,setReset]=useState(false);
  const [loaded,setLoaded]=useState(false);
  const [revision,refresh]=useState(0);
  useEffect(()=>{
    let live=true;
    void readReport(book.id).then(data=>{
      if(live){setRows(data);setLoaded(true);}
    }).catch(()=>{if(live)setError('Could not read this report. Check available storage.');});
    return ()=>{live=false;};
  },[book.id,busy,revision]);
  const list=rows.filter(row=>matches(row,filter));
  const remaining=book.totalPages-rows.length+rows.filter(r=>r.status==='failed').length;
  return <WorkspaceSheet title="OCR quality report" onClose={onClose}>
    <strong>{book.title}</strong>
    {error&&<p role="alert">{error}</p>}
    {page!==undefined?<div className="space-y-3">
      <button className="vade-choice" onClick={()=>setPage(undefined)}>Back to report</button>
      <button className="vade-choice" onClick={()=>openPage(page)}>Open PDF · p. {page}</button>
      <OcrEditor key={page} book={book} page={page} onSaved={()=>refresh(n=>n+1)}/>
    </div>:loaded&&<>
      <p>{rows.length} / {book.totalPages} pages attempted · {rows.filter(r=>matches(r,'attention')).length} need review</p>
      <progress className="w-full" max={book.totalPages} value={rows.length} aria-label="Pages attempted"/>
      <p>Verification compares the PDF with OCR. Only approved edits change search text. To rescan one page, open it and use Ink &amp; presets → OCR.</p>
      <div className="flex flex-wrap gap-2">
        {remaining>0&&<button className="vade-btn-primary" disabled={busy} onClick={start}>
          {rows.length?`Resume or retry · ${remaining} pages`:'Verify Text Layer with OCR'}</button>}
        {rows.length>0&&<button className="vade-choice" disabled={busy} onClick={()=>setReset(true)}>Clear report…</button>}
      </div>
      {reset&&<div className="space-y-2"><p>Clear all comparisons for this book? Indexed text and the previous revision will stay available.</p>
        <button className="vade-choice" onClick={()=>setReset(false)}>Cancel</button>
        <button className="vade-choice" disabled={busy} onClick={()=>void clearReport(book.id).then(()=>{
          setReset(false);setRows([]);setFilter('attention');
        }).catch(()=>setError('Could not clear this report.'))}>Clear comparisons</button></div>}
      <label>Show pages<select className="vade-field" value={filter} onChange={e=>{setFilter(e.target.value as Filter);setLimit(30);}}>
        {filters.map(f=><option key={f} value={f}>{f==='attention'?'Needs review':f} ({rows.filter(r=>matches(r,f)).length})</option>)}
      </select></label>
      {list.slice(0,limit).map(r=><article className="vade-card space-y-2" key={r.page}>
        <strong>Page {r.page} · {r.status}</strong><p>{r.reason}</p>
        <div className="flex gap-2 flex-wrap">
          <button className="vade-choice" onClick={()=>openPage(r.page)}>Open PDF</button>
          {r.status!=='match'&&<button className="vade-choice" disabled={busy} onClick={()=>setPage(r.page)}>Compare &amp; review</button>}
        </div>
      </article>)}
      {list.length>limit&&<button className="vade-choice" onClick={()=>setLimit(limit+30)}>Show more pages</button>}
    </>}
  </WorkspaceSheet>;
}
