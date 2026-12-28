import type { PdfAnnotation, PdfInkPoint, HighlightColor } from '../types/vade';

export function insideLasso(point: PdfInkPoint, polygon: PdfInkPoint[]) {
  let inside = false;
  for (let i=0, j=polygon.length-1; i<polygon.length; j=i++) {
    const a = polygon[i], b = polygon[j];
    if ((a.y > point.y) !== (b.y > point.y) &&
      point.x < (b.x-a.x)*(point.y-a.y)/(b.y-a.y)+a.x) inside = !inside;
  }
  return inside;
}

export function lassoHits(annotations: PdfAnnotation[], polygon: PdfInkPoint[]) {
  if (polygon.length < 3) return [];
  return annotations.filter((a) => a.kind === 'ink' && a.source === 'vade' && a.strokes?.some((stroke) =>
    stroke.some((p, i) => insideLasso(p,polygon) || (i > 0 && polygon.some((v,j) => {
      const w = polygon[(j+1)%polygon.length], q = stroke[i-1];
      const side = (a: PdfInkPoint,b: PdfInkPoint,c: PdfInkPoint) => (b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
      return side(v,w,p)*side(v,w,q)<0 && side(p,q,v)*side(p,q,w)<0;
    })))));
}

export function adjustMarkup(ann: PdfAnnotation, width: number, height: number, dx: number, dy: number, scale: number) {
  if (!ann.rects.length || ![width,height,dx,dy,scale].every(Number.isFinite) || scale <= 0) return ann;
  const left = Math.min(...ann.rects.map((r) => r.x1)), right = Math.max(...ann.rects.map((r) => r.x2));
  const bottom = Math.min(...ann.rects.map((r) => r.y1)), top = Math.max(...ann.rects.map((r) => r.y2));
  if ((right-left)*scale > width || (top-bottom)*scale > height || (right-left)*scale < 1 || (top-bottom)*scale < 1) return ann;
  const x0 = Math.max(0,Math.min(width-(right-left)*scale,left+dx+(right-left)*(1-scale)/2));
  const y0 = Math.max(0,Math.min(height-(top-bottom)*scale,bottom+dy+(top-bottom)*(1-scale)/2));
  const x = (v: number) => x0+(v-left)*scale, y = (v: number) => y0+(v-bottom)*scale;
  return { ...ann, rects: ann.rects.map((r) => ({ x1:x(r.x1),x2:x(r.x2),y1:y(r.y1),y2:y(r.y2) })),
    strokes: ann.strokes?.map((stroke) => stroke.map((p) => ({...p,x:x(p.x),y:y(p.y)}))) };
}

export interface MarkupPreset {
  name: string; color: HighlightColor; width: number; tool: 'pen'|'highlight'|'underline';
}
export function ocrWarnings(text: string) {
  const alerts: string[] = [];
  if (text.trim().length < 40) alerts.push('Very little text detected');
  if (/[�□]|[0-9][OlI]\d|[0-9]\s+[.,]\s*\d/.test(text)) alerts.push('Possible character or decimal errors');
  if (/\d|[µμ%]/.test(text)) alerts.push('Check numbers, decimal points and units against the PDF');
  if (/\p{Script=Arabic}/u.test(text)) alerts.push('Check right-to-left reading order');
  return alerts;
}
