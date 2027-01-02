// Bundled only into the opt-in Android instrumentation APK. No content in reports.
import { STORE_BOOKS, STORE_BLOBS, VADE_DB_NAME } from '../src/lib/workspaceDb';
import { openPdfSourceWithTimeout, safeDestroyPdfHandle } from '../src/lib/pdfRangeTransports';
import { extractCanonicalPositionedTextItems } from '../src/lib/pdfCoordinateTransform';
import { buildPageWordSpatialIndex } from '../src/lib/pdfWordSelection';
import { annotatePdfWordsWithTableRegions, buildReflowBlocksFromPositionedPage, extractReflowPageWordTokens } from '../src/lib/pdfReflowEngine';
import { buildPageSpeechChunks, formatSpokenTextForOfflineLecturer, planAndroidNarration } from '../src/lib/clinicalSpeechNormalizer';
import { isPacerBodyWord, type PacerWordTokenLike } from '../src/lib/bionicReading';
import { DEFAULT_SPEECH_PREFERENCES } from '../src/lib/speechPreferences';
import type { TextbookMeta } from '../src/types/vade';

const stats: Record<string, number> = {books:0, opened:0, pages:0, readable:0, errors:0, mappingErrors:0};
const samples = new Map<string,string>();
function count(key:string, n=1) { stats[key] = (stats[key] ?? 0) + n; }

function inspect(words: PacerWordTokenLike[], book: TextbookMeta, page: number, mode:string) {
  const expected = words.flatMap((w,i) => isPacerBodyWord(w) ? [i] : []);
  count(mode+'Words',expected.length);
  for (const multiTts of [false,true]) {
    const options = {...DEFAULT_SPEECH_PREFERENCES, multiTts,
      voiceProvider: multiTts ? 'device' as const : 'kokoro' as const,
      bookAbbreviations:book.abbreviations, tableFigureMode:'read' as const};
    const plan = planAndroidNarration(buildPageSpeechChunks(page,words,options),options);
    const ids = plan.flatMap(c=>c.wordWeights.map(w=>w.wordIndex));
    if (ids.some((id,i)=>!words[id] || (i>0 && id<=ids[i-1]))) count('mappingErrors');
    const mapped = new Set(ids);
    count(mode+'Unmapped',expected.filter(id=>!mapped.has(id)).length);
    const prefix = mode+(multiTts?'Multi':'Kokoro');
    count(prefix+'Clips',plan.length);
    for (const [i,c] of plan.entries()) {
      const text = formatSpokenTextForOfflineLecturer(c.spokenText,{...c,multiTts});
      if (text.length > 300) {
        count(prefix+'Long');
        if (!multiTts) count('oversize_'+(c.blockKind??'body'));
      }
      stats[prefix+'Max']=Math.max(stats[prefix+'Max']??0,text.length);
      if (!multiTts && text.length < 6) {
        const next = plan[i+1];
        const num = /^\d+[.)]$/.test(text);
        count((num?'number_':'short_')+(c.blockKind??'body')+'_'+(next?.blockKind??'body')+
          (next && next.blockId===c.blockId?'_same':'_different'));
      }
      if (c.blockKind==='list-item' && !c.endsListItem && c.pauseAfterMs) count(prefix+'InternalListBreak');
      if (/[ﬀ-ﬆ]/.test(text)) count(prefix+'Ligatures');
      if (/\b(?:[A-Za-z]\s+){3,}[A-Za-z]\b/.test(c.displayText)) count(prefix+'SpacedLetters');
      if (/^[,;:]/.test(text)) count(prefix+'StartsPunctuation');
      if (i+1<plan.length && !/[.!?؟,;:)]$/.test(text) &&
          !c.endsListItem && c.blockId===plan[i+1].blockId) count(prefix+'MidPhrase');
      if (text.length < 6) count(prefix+'Tiny');
      if (c.endsListItem) count(prefix+'Items');
      if (c.blockKind === 'table') count(prefix+'Tables');
      if (/[•●▪▸◦❖■◆‣\uF0B7]/.test(text)) count(prefix+'Bullet');
      if (c.sectionNumber) count(prefix+'Section');
      if (/^\d{1,3}[.)]$/.test(text)) count(prefix+'OrdinalOnly');
      if (/[a-z]-$/i.test(text)) count(prefix+'SplitHyphen');
      if (/\d$/.test(text) && /^(?:mg|mcg|ml|kg|mmol|milligrams?|micrograms?|milliliters?)\b/i.test(plan[i+1]?.spokenText??'')) count(prefix+'SplitUnit');
      if (/\d(?:mg|mcg|kg|mL|mmol)\b/.test(text)) count(prefix+'AttachedUnit');
      if (/\uFFFD|[\uE000-\uF8FF]/.test(text)) count(prefix+'BadGlyph');
      if (/\b(?:https?:|www\.)/i.test(text)) count(prefix+'Link');
      if (!Reflect.get(window,'__narrationAudio') || multiTts || text.length < 16 || text.length > 120 || !/^[a-zA-Z0-9 ,.:;()?'-]+$/.test(text)) continue;
      const kind = c.sectionNumber ? 'section' : c.endsListItem ? 'item' : /\d/.test(text) ? 'number' : mode;
      if (!samples.has(kind) && ![...samples.values()].includes(text)) samples.set(kind,text);
    }
  }
}

function read<T>(r:IDBRequest<T>):Promise<T> {
  return new Promise((resolve,reject) => {
    r.onsuccess=()=>resolve(r.result);
    r.onerror=()=>reject();
  });
}

async function run() {
  const open = indexedDB.open(VADE_DB_NAME);
  open.onupgradeneeded=()=>open.transaction?.abort();
  const db = await read(open);
  try {
    const books:TextbookMeta[] = await read(db.transaction(STORE_BOOKS,'readonly').objectStore(STORE_BOOKS).getAll());
    const imported=books.filter(b=>!b.isStarterBook && !(b.id==='probe' && b.fileSizeBytes===0 && b.addedAt===1));
    stats.excludedFixtures=books.length-imported.length;
    stats.books=imported.length;
    for (const book of imported.slice(0,6)) {
      const blob:Blob|undefined = await read(db.transaction(STORE_BLOBS,'readonly').objectStore(STORE_BLOBS).get(book.id));
      const source = book.nativeSafUri ? {safUri:book.nativeSafUri,fileSizeBytes:book.fileSizeBytes} : blob;
      if (!source) { count('missingSource'); continue; }
      count(book.nativeSafUri?'linked':'blob');
      let handle;
      try {
        handle = await openPdfSourceWithTimeout(source,20000,'timeout');
        count('opened');
        const pdf = handle.pdfDoc;
        const anchor=book.lastViewedPage ?? book.coreStartPage ?? 1;
        const pages = new Set([anchor,anchor+1,anchor+2,...Array.from({length:37},(_,i)=>1+Math.round((pdf.numPages-1)*i/36))]);
        for (const n of pages) {
          if(n<1 || n>pdf.numPages) continue;
          const start = performance.now();
          try {
            const page = await pdf.getPage(n);
            const vp = page.getViewport({scale:1});
            const {width,height}=vp;
            const items = extractCanonicalPositionedTextItems(vp,(await page.getTextContent()).items);
            const options = {bookTitle:book.title,topicTitle:book.topics?.find(t=>n>=t.startPage && n<=t.endPage)?.title};
            const spatial = buildPageWordSpatialIndex(items,width,{...options,pdfHeight:height});
            const original = annotatePdfWordsWithTableRegions(spatial.words,n,width,height);
            count('pages');
            if(original.some(isPacerBodyWord)) count('readable');
            inspect(original,book,n,'original');
            const blocks = buildReflowBlocksFromPositionedPage({pageNumber:n,pageWidth:width,pageHeight:height,
              spans:items.map(t=>({str:t.str,x:t.x1,y:t.y1,width:t.x2-t.x1,height:t.y2-t.y1,fontSize:t.y2-t.y1}))},[],options);
            inspect(extractReflowPageWordTokens(blocks),book,n,'reflow');
            page.cleanup();
            stats.maxPageMs=Math.max(stats.maxPageMs??0,Math.round(performance.now()-start));
          } catch {count('errors');count('pageErrors');}
        }
      } catch {count('errors');count('openErrors');}
      finally {await safeDestroyPdfHandle(handle);}
    }
  } finally { db.close(); }
}
void run().catch(()=>count('errors')).finally(()=>{
  stats.samples=samples.size;
  Object.assign(window,{__narrationSamples:[...samples.values()],__narrationResult:stats});
});
