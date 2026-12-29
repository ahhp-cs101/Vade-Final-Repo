import type {PDFDocumentProxy} from 'pdfjs-dist';
import type {IndexingDetailedProgress} from './pdfReaderEngine';
import {hasArabicScript} from './bidiText';
import {withTimeout} from './jobResilience';
import {readReport,recordComparison} from './ocrReview';
import {safeDestroyPdfHandle,safeCleanupPdfDoc,type OpenedPdfHandle} from './pdfRangeTransports';
import {scanLanguage,recognizeScannedPdfPage} from './scannedPageOcr';

// This path must never queue index writes, including retries and empty placeholders.
export async function verifyBookOcr(bookId:string,open:()=>Promise<OpenedPdfHandle>,
  extract:(doc:PDFDocumentProxy,page:number)=>Promise<{text:string}>,
  options:{signal?:AbortSignal;pageTimeoutMs?:number;ocrPageFn?:(doc:PDFDocumentProxy,page:number)=>Promise<string>;
    onProgress?:(count:number,total:number)=>void;onDetailedProgress?:(p:IndexingDetailedProgress)=>void}){
  let handle=await open();
  try{
    const totalPages=handle.pdfDoc.numPages;
    const rows=new Map((await readReport(bookId)).filter(r=>r.page<=totalPages).map(r=>[r.page,r]));
    const pending=Array.from({length:totalPages},(_,i)=>i+1).filter(p=>!rows.has(p)||rows.get(p)?.status==='failed');
    const start=Date.now();
    let processed=0,ocrUnavailableMessage:string|undefined;
    const progress=()=>{
      const indexedCount=totalPages-pending.length+processed;
      const pagesPerSec=processed*1000/Math.max(1,Date.now()-start);
      options.onProgress?.(indexedCount,totalPages);
      options.onDetailedProgress?.({indexedCount,totalPages,skippedCount:0,pagesPerSec:Number(pagesPerSec.toFixed(2)),
        etaSeconds:pagesPerSec?Math.ceil((totalPages-indexedCount)/pagesPerSec):null});
    };
    progress();
    for(const page of pending){
      if(options.signal?.aborted)break;
      if(processed && processed%350===0){
        await safeDestroyPdfHandle(handle);
        handle=await open();
      }else if(processed && processed%30===0)await safeCleanupPdfDoc(handle.pdfDoc);
      const doc=handle.pdfDoc;
      let base='',candidate='',failure:string|undefined;
      try{
        base=(await withTimeout(extract(doc,page),20000,'PDF extraction timed out.')).text;
        if(options.signal?.aborted)break;
        const lang=scanLanguage();
        const scan=options.ocrPageFn?options.ocrPageFn(doc,page):recognizeScannedPdfPage({
          pdfDoc:doc,bookId,pageNumber:page,saveToIndex:false,
          language:lang==='auto'&&hasArabicScript(base)?'ara+eng':lang,
        });
        const result=await withTimeout<string|Awaited<ReturnType<typeof recognizeScannedPdfPage>>>(
          scan,options.pageTimeoutMs??90000,'OCR timed out.');
        if(typeof result==='string')candidate=result;
        else if(result.ok)candidate=result.text;
        else if(result.reason==='unsupported'){ocrUnavailableMessage=result.message;break;}
        else failure=result.message;
      }catch(err){failure=err instanceof Error?err.message:'Page verification failed.';}
      if(options.signal?.aborted)break;
      rows.set(page,await recordComparison(bookId,page,base,candidate.trim(),failure));
      processed++;
      progress();
      if(failure?.includes('timed out')){
        ocrUnavailableMessage=`Verification paused on page ${page}. Resume from the OCR quality report.`;
        break;
      }
    }
    const all=[...rows.values()];
    return {indexedCount:rows.size,totalPages,ocrPages:all.map(r=>r.page),
      ocrMatchedPages:all.filter(r=>r.status==='match').map(r=>r.page),
      ocrMismatchPages:all.filter(r=>r.status!=='match'&&r.status!=='reviewed').map(r=>r.page),
      skippedPages:[],ocrUnavailableMessage,aborted:Boolean(options.signal?.aborted)};
  }finally{await safeDestroyPdfHandle(handle);}
}
