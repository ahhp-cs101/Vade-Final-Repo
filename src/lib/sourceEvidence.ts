import type { GlobalSearchResult } from './globalSearch';
import type { PdfRect } from '../types/vade';
import { findMatchesInPageTextItems } from './inDocSearch';

export function locateSource(items: (PdfRect & {str:string})[], terms:string, page:number, snippet:string) {
  const spans = items.map((i) => ({str:i.str,x:i.x1,y:i.y1,width:i.x2-i.x1,height:i.y2-i.y1}));
  const cleaned = snippet.replace(/[…*]/g,' ').replace(/\s+/g,' ').trim();
  const candidates = [cleaned,terms,...terms.split(/\s+/).filter((w) => w.length >= 3).sort((a,b) => b.length-a.length)];
  for (const needle of new Set(candidates.slice(0,10))) {
    if (needle.length<2) continue;
    const matches = findMatchesInPageTextItems(spans,needle,page);
    if (!matches.length) continue;
    const overlap = (excerpt:string) => excerpt.toLowerCase().split(/\s+/).filter((w) => w.length>2 && cleaned.toLowerCase().includes(w)).length;
    const best = matches.sort((a,b) => overlap(b.excerpt)-overlap(a.excerpt))[0];
    return {...best,needle,occurrences:matches.length};
  }
}

const numberUnit = /(\d+(?:[.,]\d+)?)\s*(mg|mcg|µg|μg|g|ml|mmhg|%|ملغ|مغ)(\/kg|\/كغ)?(?![\p{L}])/iu;
const negative = /\b(?:not|never|avoid|contraindicated|unsafe|shouldn't)\b|لا ينصح|يمنع/iu;
const affirmative = /\b(?:recommended|indicated|safe|should|use|administer)\b|ينصح|يوصى/iu;
function tokens(text:string) {
  return new Set((text.toLowerCase().match(/\p{L}{3,}/gu) ?? []).filter((w) =>
    !['the','for','with','and','are','not','should','from','this','that'].includes(w)));
}
export function possibleConflict(a:string,b:string,terms:string) {
  const subject = [...tokens(terms)];
  if (!subject.length) return;
  const first=tokens(a), second=tokens(b);
  if (!subject.every((word) => first.has(word) && second.has(word))) return;
  const common = [...first].filter((w) => second.has(w)).length;
  if (common < 2 || common/Math.max(first.size,second.size)<.45) return;
  const normalizeUnit = (unit: string) => {
    const lower = unit.toLowerCase();
    if (lower === 'µg' || lower === 'μg') return 'mcg';
    if (lower === 'مغ' || lower === 'ملغ') return 'mg';
    return lower;
  };
  const x = a.match(numberUnit), y = b.match(numberUnit);
  if (x && y && normalizeUnit(x[2])===normalizeUnit(y[2]) &&
      (x[3]?.toLowerCase()??'')===(y[3]?.toLowerCase()??'') &&
      Number(x[1].replace(',','.'))!==Number(y[1].replace(',','.'))) return 'Different quantities';
  if (negative.test(a)!==negative.test(b) && affirmative.test(negative.test(a)?b:a)) return 'Opposing wording';
}
export function compareSources(results:GlobalSearchResult[], terms:string) {
  const hits = results.filter((r) => r.kind==='page_text').slice(0,50);
  const conflicts: {left:GlobalSearchResult;right:GlobalSearchResult;reason:string}[]=[];
  for (let i=0;i<hits.length;i++) for (const right of hits.slice(i+1)) {
    const left = hits[i];
    if (left.bookId===right.bookId) continue;
    const reason = possibleConflict(left.snippet,right.snippet,terms);
    if (reason) conflicts.push({left,right,reason});
    if (conflicts.length>=6) return conflicts;
  }
  return conflicts;
}
