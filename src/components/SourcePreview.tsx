import { useEffect, useRef, useState } from 'react';
import type { PdfRect, TextbookMeta } from '../types/vade';
import { getPdfBlob } from '../lib/vadeStorage';
import { getIndexedPageEntry } from '../lib/pageIndexStorage';
import { extractCanonicalPositionedTextItems } from '../lib/pdfCoordinateTransform';
import { locateSource } from '../lib/sourceEvidence';
import { findTopicForPage } from '../lib/topicEngine';
import { isNativeAndroid } from '../lib/nativeSafBridge';
import { openPdfSourceWithTimeout, safeDestroyPdfHandle, type OpenedPdfHandle } from '../lib/pdfRangeTransports';

export function SourcePreview({book,page,terms='',snippet='',rects}: {
  book:TextbookMeta; page:number; terms?:string; snippet?:string; rects?:PdfRect[];
}) {
  const canvas=useRef<HTMLCanvasElement>(null);
  const [status,setStatus]=useState('');
  const [details,setDetails]=useState('');
  const [whole,setWhole]=useState(false);
  useEffect(() => {
    const controller=new AbortController();
    const signal=controller.signal;
    let handle:OpenedPdfHandle|undefined;
    let cancel:(()=>void)|undefined;
    const dispose=()=>{ const doc=handle; handle=undefined; void safeDestroyPdfHandle(doc); };
    setStatus('Loading original page…'); setDetails('');
    async function draw() {
      const source = book.nativeSafUri && isNativeAndroid() ? {safUri:book.nativeSafUri,fileSizeBytes:book.fileSizeBytes} : await getPdfBlob(book.id);
      if (!source) throw new Error('Relink this textbook to preview the original PDF.');
      handle=await openPdfSourceWithTimeout(source,20000,'PDF preview timed out.',{signal});
      signal.throwIfAborted();
      const pdfPage=await handle.pdfDoc.getPage(page);
      const base=pdfPage.getViewport({scale:1});
      const entry=await getIndexedPageEntry(book.id,page).catch(()=>undefined);
      const items=await pdfPage.getTextContent().catch(()=>null);
      signal.throwIfAborted();
      const match=items && !rects?.length && locateSource(extractCanonicalPositionedTextItems(base,items.items),terms,page,snippet);
      const boxes=(rects?.length ? rects : match ? match.rects : []).filter((r) =>
        r.x1>=0 && r.y1>=0 && r.x2<=base.width+1 && r.y2<=base.height+1 && r.x2>r.x1 && r.y2>r.y1);
      let x=0,y=0,w=base.width,h=base.height;
      if (!whole && boxes.length) {
        const left=Math.min(...boxes.map((r)=>r.x1)), right=Math.max(...boxes.map((r)=>r.x2));
        w=Math.min(w,Math.max(w*.6,right-left+60));
        x=Math.max(0,Math.min(base.width-w,(left+right-w)/2));
        y=Math.max(0,base.height-Math.max(...boxes.map((r)=>r.y2))-65);
        h=Math.min(h-y,base.height-Math.min(...boxes.map((r)=>r.y1))+65-y);
      }
      const target=canvas.current;
      if (!target) return;
      const scale=Math.min(3,1200/w,1700/h);
      target.width=Math.ceil(w*scale); target.height=Math.ceil(h*scale);
      const ctx=target.getContext('2d')!;
      const task=pdfPage.render({canvas:target,canvasContext:ctx,viewport:pdfPage.getViewport({scale}),
        transform:[1,0,0,1,-x*scale,-y*scale]});
      cancel=()=>task.cancel();
      await task.promise;
      signal.throwIfAborted();
      ctx.fillStyle='#ffbf0050'; ctx.strokeStyle='#925600';
      for (const r of boxes) {
        const bounds:[number,number,number,number]=[(r.x1-x)*scale,(base.height-r.y2-y)*scale,(r.x2-r.x1)*scale,(r.y2-r.y1)*scale];
        ctx.fillRect(...bounds); ctx.strokeRect(...bounds);
      }
      setDetails([book.fileName,book.bookInfo?.edition,findTopicForPage(book.topics,page)?.title,
        `PDF p. ${page}`,entry?.correctedAt ? 'User-corrected OCR' : entry?.ocr ? 'OCR' : 'PDF preview',
        entry && `Indexed ${new Date(entry.updatedAt).toLocaleString()}`].filter(Boolean).join(' · '));
      setStatus(!boxes.length ? 'Whole page · no reliable text location' : match ?
        `Matched “${match.needle}” · ${match.occurrences} occurrence(s) · ${match.excerpt}` : 'Saved annotation region');
    }
    void draw().catch((e)=>{ if (!signal.aborted) setStatus(e instanceof Error ? e.message : 'Cannot preview this PDF.'); }).finally(dispose);
    return ()=>{controller.abort();cancel?.();dispose();};
  },[book,page,terms,snippet,rects,whole]);
  return <figure className="space-y-2 text-xs">
    <figcaption dir="auto">{details}</figcaption>
    <p role="status" dir="auto">{status}</p>
    <canvas hidden={!details} ref={canvas} dir="ltr" className="max-w-full" aria-label={`Original PDF preview, ${book.title}, page ${page}`}/>
    {details && <button className="vade-choice" aria-pressed={whole} onClick={()=>setWhole(!whole)}>Show whole page</button>}
  </figure>;
}
