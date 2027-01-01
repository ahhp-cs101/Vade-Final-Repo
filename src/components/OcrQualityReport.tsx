import {useEffect,useState} from 'react';
import type {TextbookMeta} from '../types/vade';
import {clearReport,readReport,type OcrRow} from '../lib/ocrReview';
import {WorkspaceSheet} from './WorkspaceSheet';
import {OcrEditor} from './reader/OcrEditor';
import {VadeSelect} from './VadeSelect';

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
    <strong className="block text-sm font-semibold">{book.title}</strong>
    {error&&<p role="alert" className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}
    {page!==undefined?<div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button type="button" className="vade-choice text-xs font-medium px-3" onClick={()=>setPage(undefined)}>Back to report</button>
        <button type="button" className="vade-choice text-xs font-medium px-3" onClick={()=>openPage(page)}>Open PDF · p. {page}</button>
      </div>
      <OcrEditor key={page} book={book} page={page} onSaved={()=>refresh(n=>n+1)}/>
    </div>:loaded&&<>
      <p className="text-xs text-[var(--vade-ink-muted)]">{rows.length} / {book.totalPages} pages attempted · {rows.filter(r=>matches(r,'attention')).length} need review</p>
      <progress className="w-full" max={book.totalPages} value={rows.length} aria-label="Pages attempted"/>
      <p className="text-xs text-[var(--vade-ink-muted)]">Verification compares the PDF with OCR. Only approved edits change search text. To rescan one page, open it and use Annotations &amp; OCR.</p>
      <div className="flex flex-wrap gap-2">
        {remaining>0&&<button type="button" className="vade-btn-primary" disabled={busy} onClick={start}>
          {rows.length?`Resume or retry · ${remaining} pages`:'Verify Text Layer with OCR'}</button>}
        {rows.some(r=>r.status!=='reviewed')&&<button type="button" className="vade-choice text-xs font-medium px-3" disabled={busy} onClick={()=>setReset(true)}>Clear report…</button>}
      </div>
      {reset&&<div className="vade-card space-y-2"><p className="text-xs">Clear unreviewed comparisons for this book? Saved text, previous revisions, and reviewed decisions stay available.</p>
        <div className="flex gap-2">
          <button type="button" className="vade-choice text-xs px-3" onClick={()=>setReset(false)}>Cancel</button>
          <button type="button" className="vade-btn-secondary text-xs" disabled={busy} onClick={()=>void clearReport(book.id).then(async()=>{
            setReset(false);setFilter('attention');setRows(await readReport(book.id));
          }).catch(()=>setError('Could not clear this report.'))}>Clear comparisons</button>
        </div></div>}
      <div className="space-y-1">
        <span className="block text-xs font-semibold text-[var(--vade-ink)]">Show pages</span>
        <VadeSelect
          aria-label="Show pages"
          value={filter}
          options={filters.map(f=>({value:f,label:`${f==='attention'?'Needs review':f.charAt(0).toUpperCase()+f.slice(1)} (${rows.filter(r=>matches(r,f)).length})`}))}
          onChange={next=>{setFilter(next as Filter);setLimit(30);}}
        />
      </div>
      <div className="space-y-2">
        {list.slice(0,limit).map(r=><article className="vade-card space-y-2" key={r.page}>
          <strong className="block text-sm font-semibold">Page {r.page} · {r.status}</strong><p className="text-xs text-[var(--vade-ink-muted)]">{r.reason}</p>
          <div className="flex gap-2 flex-wrap">
            <button type="button" className="vade-choice text-xs font-medium px-3" onClick={()=>openPage(r.page)}>Open PDF</button>
            {r.status!=='match'&&<button type="button" className="vade-choice text-xs font-medium px-3" disabled={busy} onClick={()=>setPage(r.page)}>Compare &amp; review</button>}
          </div>
        </article>)}
      </div>
      {list.length>limit&&<button type="button" className="vade-choice text-xs font-medium w-full" onClick={()=>setLimit(limit+30)}>Show more pages</button>}
    </>}
  </WorkspaceSheet>;
}
