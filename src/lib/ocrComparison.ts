import { normalizeArabicForSearch } from './bidiText';

export type OcrStatus = 'match'|'critical'|'partial'|'mismatch'|'missing'|'failed';
export interface OcrVerificationResult {
  status: OcrStatus;
  similarity: number;
  shouldReplace: false;
  reason: string;
}

function normalize(text:string) {
  return text.normalize('NFC').replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15))
    .replace(/٫/g,'.').replace(/٪/g,'%').replace(/−/g,'-').replace(/\s+/g,' ').trim();
}
function clinicalTokens(text:string) {
  // Keep order, repeated doses, signs, decimal separators, exponents and unit case.
  return text.match(/[+−\-±<>≤≥=×%‰/]|(?:\d+(?:[.,٬]\d+)*|[.,]\d+)|(?<!\p{L})(?:mg|mcg|µg|μg|ng|kg|g|mL|L|mmol|mol|mEq|IU|units?|mmHg|bpm|ml|hr|min|sec|cm|mm|mgm|U|h|ملغ|مجم|ميكروغرام|كغ|مل|وحدة|ساعة|دقيقة)(?!\p{L})/gu)??[];
}
function negations(text:string) {
  return text.toLowerCase().match(/(?<!\p{L})(?:no|not|never|without|avoid|except|contraindicated|absent|negative|positive|لا|ليس|لم|لن|غير|دون|ممنوع|تجنب)(?!\p{L})/gu)??[];
}
export function compareTextLayerWithOcr(base:string, candidate:string):OcrVerificationResult {
  const a=normalize(base), b=normalize(candidate);
  const left=normalizeArabicForSearch(a), right=normalizeArabicForSearch(b);
  const tokens=(s:string)=>new Set(s.toLowerCase().match(/[\p{L}\p{N}]+/gu)??[]);
  const x=tokens(left), y=tokens(right);
  const overlap=[...x].filter(t=>y.has(t)).length;
  const similarity=overlap/Math.max(1,x.size+y.size-overlap);
  const result=(status:OcrStatus,reason:string):OcrVerificationResult=>({status,reason,similarity,shouldReplace:false});
  if(!b)return result('failed','No OCR text. Retry or inspect the original page.');
  if(!a)return result('missing','No embedded text. Check the scan against the PDF.');
  if(clinicalTokens(a).join('|')!==clinicalTokens(b).join('|'))
    return result('critical','Numbers, symbols or units differ. Check every value against the PDF.');
  if(negations(left).join('|')!==negations(right).join('|'))
    return result('critical','Negation or clinical wording changed. Check the original sentence.');
  // Only normalized text equality counts as a match. Overlap is informational.
  if(left===right)return result('match','Normalized text agrees. This does not establish clinical accuracy.');
  if(b.length<a.length*.85)return result('partial','OCR captured less text than the PDF.');
  return result('mismatch','Text or reading order differs. Check names, medications and instructions.');
}
