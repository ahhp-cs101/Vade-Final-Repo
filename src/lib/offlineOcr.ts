import { createWorker, OEM, PSM, type Worker } from 'tesseract.js';
import type { OcrDetectedBox } from './scannedPageOcr';

let worker:Worker|undefined, languages='';
let queue=Promise.resolve();
let timer:ReturnType<typeof setTimeout>|undefined;
let idleToken=0;
async function release() {
  const current=worker; worker=undefined;
  languages='';
  await current?.terminate();
}
// A single worker bounds WASM memory during multi-page indexing.
export function recognizeLocal(canvas:HTMLCanvasElement, lang:'ara'|'eng'|'ara+eng') {
  const token=++idleToken;
  clearTimeout(timer);
  const task=queue.then(async () => {
    clearTimeout(timer);
    try {
      if (!worker || languages!==lang) {
        await release();
        const root=new URL('/ocr/',location.href).href;
        worker=await createWorker(lang,OEM.LSTM_ONLY,{
          workerPath:root+'worker.min.js',corePath:root+'core.wasm.js',langPath:root,
          gzip:false,workerBlobURL:false,cacheMethod:'none',errorHandler:()=>{},
        });
        languages=lang;
        await worker.setParameters({tessedit_pageseg_mode:PSM.AUTO});
      }
      const {data}=await worker.recognize(canvas,{}, {blocks:true,text:true});
      return (data.blocks ?? []).flatMap((b)=>b.paragraphs.flatMap((p)=>p.lines.map((line):OcrDetectedBox=>({
        text:line.text.trim(),x:line.bbox.x0,y:line.bbox.y0,width:line.bbox.x1-line.bbox.x0,
        height:line.bbox.y1-line.bbox.y0,confidence:line.confidence/100,
      })))).filter((b)=>b.text);
    } catch (error) {
      await release();
      throw error;
    } finally {
      if (idleToken===token) {
        timer=setTimeout(()=>{
          if (idleToken!==token) return;
          queue=queue.then(async ()=>{ if (idleToken===token) await release(); },()=>{});
        },30000);
      }
    }
  });
  queue=task.then(()=>{},()=>{});
  return task;
}
