import {openDb,STORE_OCR_REVIEW,STORE_PAGE_TEXT,txPromise,writeTransaction} from './workspaceDb';
import {buildPageTextEntryId,CURRENT_INDEX_VERSION,detectReferenceOrIndexPage,sharedPageTextLruCache,type IndexedPageTextEntry} from './searchIndexEngine';
import {compareTextLayerWithOcr,type OcrStatus} from './ocrComparison';

export interface OcrRow {
  page:number;
  status:OcrStatus|'reviewed';
  reason:string;
  similarity:number;
  at:number;
}
export interface ComparisonText {base:string;candidate:string}
const range=(bookId:string)=>IDBKeyRange.bound([bookId,'row'],[bookId,'row',[]]);
export function readReport(bookId:string):Promise<OcrRow[]> {
  return txPromise(STORE_OCR_REVIEW,'readonly',s=>s.getAll(range(bookId)));
}
export function readComparison(bookId:string,page:number):Promise<ComparisonText|undefined> {
  return txPromise(STORE_OCR_REVIEW,'readonly',s=>s.get([bookId,'text',page]));
}
export function previousText(bookId:string,page:number):Promise<{text:string}|undefined> {
  return txPromise(STORE_OCR_REVIEW,'readonly',s=>s.get([bookId,'previous',page]));
}
export async function clearReport(bookId:string) {
  await writeTransaction(await openDb(),STORE_OCR_REVIEW,tx=>{
    const store=tx.objectStore(STORE_OCR_REVIEW);
    const req=store.openCursor(range(bookId));
    req.onsuccess=()=>{
      const cursor=req.result;
      if(!cursor)return;
      const row=cursor.value as OcrRow|undefined;
      if(row?.status!=='reviewed')cursor.delete();
      cursor.continue();
    };
    store.delete(IDBKeyRange.bound([bookId,'text'],[bookId,'text',[]]));
  });
}
export async function recordComparison(bookId:string,page:number,base:string,candidate:string,error?:string){
  const {status,reason,similarity}=compareTextLayerWithOcr(base,candidate);
  const row:OcrRow={page,status:error?'failed':status,reason:error||reason,similarity,at:Date.now()};
  await writeTransaction(await openDb(),STORE_OCR_REVIEW,tx=>{
    const store=tx.objectStore(STORE_OCR_REVIEW);
    store.put({...row,id:[bookId,'row',page],bookId});
    if(row.status==='match')store.delete([bookId,'text',page]);
    else store.put({id:[bookId,'text',page],bookId,base,candidate});
  });
  return row;
}

/** Save the prior text, the approved edit and the review decision atomically. */
export async function approveText(bookId:string,page:number,text:string,expected:IndexedPageTextEntry|undefined,base:string){
  const id=buildPageTextEntryId(bookId,page);
  const now=Math.max(Date.now(),(expected?.correctedAt??0)+1);
  const entry:IndexedPageTextEntry={id,bookId,pageNumber:page,text:text.trim(),ocr:true,correctedAt:now,
    updatedAt:now,indexVersion:CURRENT_INDEX_VERSION,isReferencePage:detectReferenceOrIndexPage(text)};
  await writeTransaction(await openDb(),[STORE_PAGE_TEXT,STORE_OCR_REVIEW],tx=>{
    const pages=tx.objectStore(STORE_PAGE_TEXT);
    const store=tx.objectStore(STORE_OCR_REVIEW);
    const request=pages.get(id);
    request.onsuccess=()=>{
      const current=request.result as IndexedPageTextEntry|undefined;
      if(current?.updatedAt!==expected?.updatedAt||current?.text!==expected?.text){tx.abort();return;}
      const prior=current?.text??base;
      if(prior!==entry.text)store.put({id:[bookId,'previous',page],bookId,text:prior});
      pages.put(entry);
      const review=store.get([bookId,'row',page]);
      review.onsuccess=()=>{
        if(review.result)store.put({...review.result,status:'reviewed',at:now,reason:'Reviewed and saved locally.'});
      };
    };
  });
  sharedPageTextLruCache.set(bookId,page,entry.text);
  return entry;
}
