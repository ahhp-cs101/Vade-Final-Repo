import { useCallback, useEffect, useRef, useState } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import type { PdfAnnotation, PdfInkPoint, HighlightColor, TextbookMeta } from '../../types/vade';
import { adjustMarkup, lassoHits, ocrWarnings, type MarkupPreset } from '../../lib/markupTools';
import { HIGHLIGHT_COLOR_LIST, HIGHLIGHT_SEMANTIC_META } from '../../lib/clinicalNotebook';
import { hasArabicScript } from '../../lib/bidiText';
import { compareTextLayerWithOcr, type OcrVerificationResult } from '../../lib/ocrPreferences';
import { recognizeScannedPdfPage, scanLanguage, type ScanLanguage } from '../../lib/scannedPageOcr';
import { getIndexedPageEntry,savePageTextEntries } from '../../lib/pageIndexStorage';
import { buildPageTextEntryId,CURRENT_INDEX_VERSION,sharedPageTextLruCache,detectReferenceOrIndexPage } from '../../lib/searchIndexEngine';
import { intelligenceEngine } from '../../lib/intelligenceClient';
import { WorkspaceSheet } from '../WorkspaceSheet';

import { presetsKey as presetKey } from '../../lib/portableStudy';
function loadPresets(): MarkupPreset[] {
  try {
    return JSON.parse(localStorage.getItem(presetKey) ?? '[]').filter((p: MarkupPreset) =>
      typeof p?.name === 'string' && HIGHLIGHT_COLOR_LIST.includes(p.color) && p.width >= 1 && p.width <= 12 &&
      ['highlight','underline','pen'].includes(p.tool));
  } catch { return []; }
}

export function MarkupSheet({ book, page, width, height, canvas, pdfDoc, annotations, initial, onPreset, onClose, onEdit, onOcr, startOcr }: {
  book: TextbookMeta; page: number; width: number; height: number; canvas: HTMLCanvasElement | null;
  pdfDoc: PDFDocumentProxy | null; annotations: PdfAnnotation[]; initial: MarkupPreset;
  onPreset: (p: MarkupPreset) => void; onClose: () => void; onEdit: (a: PdfAnnotation, b: PdfAnnotation) => void;
  onOcr: (text: string) => void; startOcr: boolean;
}) {
  const [selected,setSelected] = useState<string[]>([]);
  const [polygon,setPolygon] = useState<PdfInkPoint[]>([]);
  const [preset,setPreset] = useState(initial);
  const [presets,setPresets] = useState(loadPresets);
  const [message,setMessage] = useState('');
  const [text,setText] = useState('');
  const [running,setRunning] = useState(false);
  const [ocrMessage,setOcrMessage] = useState('');
  const [language,setLanguage]=useState(scanLanguage);
  const [rotation,setRotation]=useState<'auto'|number>('auto');
  const [existingTextLayer,setExistingTextLayer]=useState('');
  const [comparison,setComparison]=useState<OcrVerificationResult | null>(null);
  const edited=useRef(false);
  useEffect(()=>{
    let live=true;
    setExistingTextLayer('');
    setComparison(null);
    void getIndexedPageEntry(book.id,page).then(async (entry)=>{
      if (!live) return;
      if (entry?.text) {
        setExistingTextLayer(entry.text);
      } else if (pdfDoc) {
        try {
          const { extractCleanPageTextForIndex } = await import('../../lib/pdfReaderEngine');
          const extracted = await extractCleanPageTextForIndex(pdfDoc, page);
          if (live && extracted.text) setExistingTextLayer(extracted.text);
        } catch {
          // Ignore PDF extraction failure for reference preview
        }
      }
      if (live && !edited.current && entry?.ocr) {
        setText(entry.text);
        setOcrMessage(entry.correctedAt ? 'Showing your saved correction.' : 'Showing indexed OCR.');
      }
    }).catch(()=>{});
    return ()=>{live=false;};
  },[book.id,page,pdfDoc]);
  const pointer = useRef<number | null>(null);
  const polygonRef = useRef<PdfInkPoint[]>([]);
  const paintPreview = useCallback((target: HTMLCanvasElement | null) => {
    if (!target || !canvas || !canvas.width || !Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return;
    target.width = 650;
    target.height = Math.max(1, Math.min(2400, Math.round(650*height/width)));
    target.getContext('2d')?.drawImage(canvas,0,0,target.width,target.height);
  },[canvas,height,width]);
  const editable = annotations.filter((a) => a.source === 'vade');
  const chosen = editable.filter((a) => selected.includes(a.id));
  function edit(transform: (a: PdfAnnotation) => PdfAnnotation) {
    for (const ann of chosen) {
      const next = transform(ann);
      if (next !== ann) onEdit(ann,{ ...next, updatedAt:Date.now(), syncedToPdf:false });
    }
  }
  function point(event: React.PointerEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    return {x:(event.clientX-box.left)*width/box.width,y:height-(event.clientY-box.top)*height/box.height};
  }
  function save(next: MarkupPreset[]) {
    try { localStorage.setItem(presetKey,JSON.stringify(next)); setPresets(next); setMessage('Presets updated.'); }
    catch { setMessage('Unable to save presets. Check storage.'); }
  }
  async function recognize() {
    if (!pdfDoc) return;
    edited.current=true;
    setRunning(true);
    setComparison(null);
    try {
      const effectiveLanguage: ScanLanguage =
        language === 'auto' && hasArabicScript(existingTextLayer) ? 'ara+eng' : language;
      const result = await recognizeScannedPdfPage({pdfDoc,bookId:book.id,pageNumber:page,saveToIndex:false,language:effectiveLanguage,rotation});
      if (result.ok) {
        setText(result.text);
        if (existingTextLayer.trim()) {
          setComparison(compareTextLayerWithOcr(existingTextLayer, result.text));
        }
      }
      setOcrMessage(result.message);
    } catch { setOcrMessage('Recognition failed. Try again or enter text manually.'); }
    finally { setRunning(false); }
  }
  async function correct() {
    setRunning(true);
    try {
      const now=Date.now();
      const entry={id:buildPageTextEntryId(book.id,page),bookId:book.id,pageNumber:page,text:text.trim(),
        ocr:true,correctedAt:now,updatedAt:now,indexVersion:CURRENT_INDEX_VERSION,isReferencePage:detectReferenceOrIndexPage(text)};
      await savePageTextEntries([entry]);
      const stored=await getIndexedPageEntry(book.id,page);
      if (stored?.text!==entry.text) throw new Error();
      sharedPageTextLruCache.set(book.id,page,entry.text);
      try {
        await intelligenceEngine.indexPagesBatch(book.id,book.title,[entry]);
        setOcrMessage('Correction saved to the search index. Original PDF unchanged.');
      } catch { setOcrMessage('Correction stored. Search refresh failed; retry saving to refresh.'); }
    } catch {setOcrMessage('Correction could not be saved. Check storage or reload this page.');}
    finally {setRunning(false);}
  }
  return <WorkspaceSheet title={`Page ${page} · Ink & presets`} onClose={onClose}>
    <details open={startOcr}>
      <summary className="py-2 cursor-pointer font-semibold">OCR · review and correct text</summary>
      <label>Recognition for this page and future scans
        <select className="vade-field" disabled={running} value={language} onChange={(e)=>{
          setLanguage(e.target.value as ScanLanguage);
          try {localStorage.setItem('vade_scan_language',e.target.value);} catch {setOcrMessage('Language applies to this page only.');}
        }}><option value="auto">Automatic · device default</option><option value="ara">العربية</option>
          <option value="ara+eng">Arabic + English</option><option value="eng">English</option></select>
      </label>
      <label>Rotation and deskew<select className="vade-field mb-2" value={rotation} disabled={running}
        onChange={(e)=>setRotation(e.target.value==='auto'?'auto':Number(e.target.value))}>
        <option value="auto">Automatic</option>{[0,90,180,270].map((r)=><option key={r} value={r}>{r}° clockwise</option>)}
      </select></label>
      <button className="vade-choice" disabled={running || !pdfDoc} onClick={recognize}>{running ? 'Recognizing…' : 'Run page OCR'}</button>
      <p role="status">{ocrMessage}</p>
      {comparison && (
        <p className="text-xs font-medium mt-1" role="status">
          {comparison.status === 'match'
            ? `Matches PDF text layer (${Math.round(comparison.similarity * 100)}% word overlap).`
            : comparison.status === 'partial'
              ? `OCR captured less text than the PDF text layer (${Math.round(comparison.similarity * 100)}% overlap). Review before replacing.`
              : comparison.status === 'mismatch'
                ? `Differs strongly from the PDF text layer (${Math.round(comparison.similarity * 100)}% overlap). Review carefully before replacing.`
                : `OCR differs from the PDF text layer (${Math.round(comparison.similarity * 100)}% overlap).`}
        </p>
      )}
      {existingTextLayer.trim() && (
        <details className="my-2">
          <summary className="text-xs cursor-pointer py-1">Current PDF text layer ({existingTextLayer.trim().length} chars)</summary>
          <textarea className="vade-field text-xs" rows={4} dir="auto" readOnly value={existingTextLayer} aria-label="Current PDF text layer" />
        </details>
      )}
      <textarea className="vade-field my-2" rows={6} dir="auto" aria-label="Correct recognized text" disabled={running} value={text} onChange={(e) => {edited.current=true;setText(e.target.value);}}/>
      {text && ocrWarnings(text).map((alert) => <p key={alert}>⚠ {alert}</p>)}
      <button disabled={!text.trim() || running} className="vade-btn-secondary mt-2" onClick={correct}>Replace indexed page text</button>
      <button disabled={!text.trim() || running} className="vade-btn-primary mt-2" onClick={() => onOcr(text.trim())}>Save corrected text to study notes</button>
    </details>
    <details open={!startOcr}>
      <summary className="py-2 cursor-pointer font-semibold">Select and edit annotations ({editable.length})</summary>
      <p className="text-xs">Draw a lasso around handwriting on the preview, or select entries below. Moving a highlight keeps the original excerpt.</p>
      <div className="relative mx-auto my-2 max-w-full" style={{width:`min(100%, ${42*width/height}dvh)`,aspectRatio:`${width}/${height}`}}>
        <canvas className="w-full h-full" ref={paintPreview}/>
        <svg className="absolute inset-0 w-full h-full touch-none" viewBox={`0 0 ${width} ${height}`} aria-label="Handwriting lasso"
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); pointer.current=e.pointerId; const start=[point(e)]; polygonRef.current=start; setPolygon(start); }}
          onPointerMove={(e) => { if (pointer.current===e.pointerId && polygonRef.current.length<512) { const next=[...polygonRef.current,point(e)]; polygonRef.current=next; setPolygon(next); } }}
          onPointerCancel={() => { pointer.current=null; polygonRef.current=[]; setPolygon([]); }}
          onPointerUp={(e) => { if (pointer.current!==e.pointerId) return; pointer.current=null;
            const finalPolygon = polygonRef.current; polygonRef.current=[];
            setSelected(lassoHits(editable,finalPolygon).map((a) => a.id)); setPolygon([]); }}>
          {editable.map((a) => <g key={a.id} stroke={selected.includes(a.id) ? '#007cff' : HIGHLIGHT_SEMANTIC_META[a.color]?.swatchHex ?? '#cc9900'} strokeWidth={4}>
            {a.kind === 'ink' ? a.strokes?.map((s,i) => <polyline key={i} fill="none" points={s.map((p) => `${p.x},${height-p.y}`).join(' ')}/>) :
              a.rects.map((r,i) => <rect key={i} x={r.x1} y={height-r.y2} width={r.x2-r.x1} height={r.y2-r.y1} fill="none"/>)}
          </g>)}
          <polygon points={polygon.map((p) => `${p.x},${height-p.y}`).join(' ')} fill="#007cff33" stroke="#007cff" strokeWidth="3"/>
        </svg>
      </div>
      <div className="max-h-32 overflow-auto">{editable.map((a,i) => <label key={a.id} className="flex gap-2 py-2">
        <input type="checkbox" checked={selected.includes(a.id)} onChange={(e) => setSelected(e.target.checked ? [...selected,a.id] : selected.filter((id) => id!==a.id))}/>
        <bdi className="truncate">{i+1}. {a.kind} · {a.noteText || a.selectedText || a.color}</bdi></label>)}</div>
      <p role="status">{chosen.length} selected</p>
      {!!chosen.length && <div className="space-y-2">
        <div className="flex flex-wrap gap-1" dir="ltr">
          {([['Left',-4,0,1],['Right',4,0,1],['Up',0,4,1],['Down',0,-4,1],['Shrink',0,0,.9],['Enlarge',0,0,1.1]] as const)
            .map(([label,x,y,s]) => <button key={label} className="vade-choice" onClick={() => edit((a) => adjustMarkup(a,width,height,x,y,s))}>{label}</button>)}
        </div>
        <label>Recolor selected<select className="vade-field" value="" onChange={(e) => edit((a) => ({...a,color:e.target.value as HighlightColor}))}>
          <option disabled value="">Choose color</option>{HIGHLIGHT_COLOR_LIST.map((c) => <option key={c}>{c}</option>)}</select></label>
        {chosen.length === 1 && <form key={chosen[0].id} onSubmit={(event) => {
          event.preventDefault(); const noteText=String(new FormData(event.currentTarget).get('description') ?? '').trim();
          edit((a) => ({...a,noteText})); setMessage('Description saved.');
        }}><label>Searchable description<textarea name="description" dir="auto" className="vade-field" defaultValue={chosen[0].noteText}/></label>
          <button className="vade-btn-secondary mt-1">Save description</button></form>}
      </div>}
    </details>
    <h3 className="font-semibold">Annotation presets</h3>
    {presets.map((p) => <div key={p.name} className="flex gap-2">
      <button className="vade-choice flex-1" onClick={() => onPreset(p)}>{p.name} · {p.tool} · {p.color}</button>
      <button className="vade-choice" onClick={() => save(presets.filter((v) => v!==p))}>Remove</button></div>)}
    <input className="vade-field" aria-label="Preset name" placeholder="Preset name" maxLength={60} value={preset.name} onChange={(e) => setPreset({...preset,name:e.target.value})}/>
    <div className="grid grid-cols-2 gap-2">
      <select className="vade-field" aria-label="Preset tool" value={preset.tool} onChange={(e) => setPreset({...preset,tool:e.target.value as MarkupPreset['tool']})}>
        <option value="pen">Pen</option><option value="highlight">Highlight</option><option value="underline">Underline</option></select>
      <select className="vade-field" aria-label="Preset color" value={preset.color} onChange={(e) => setPreset({...preset,color:e.target.value as HighlightColor})}>
        {HIGHLIGHT_COLOR_LIST.map((c) => <option key={c}>{c}</option>)}</select>
    </div>
    {preset.tool === 'pen' && <label className="flex gap-2">Width {preset.width} pt<input type="range" min="1" max="12" step=".1" value={preset.width} onChange={(e) => setPreset({...preset,width:Number(e.target.value)})}/></label>}
    <div className="flex gap-2"><button className="vade-btn-secondary" disabled={!preset.name.trim()} onClick={() => {
      const normalized = { ...preset, name: preset.name.trim() };
      save([...presets.filter((p) => p.name.trim() !== normalized.name), normalized]);
    }}>Save preset</button>
      <button className="vade-btn-primary" onClick={() => onPreset(preset)}>Use now</button></div>
    <p role="status">{message}</p>
  </WorkspaceSheet>;
}
