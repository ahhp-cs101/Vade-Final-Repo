const patterns = [
  ['Dosing', /\b(?:dose|dosing|dosage|mg\/kg)\b|جرعة/iu],
  ['Diagnosis', /\b(?:diagnos\w*|signs|symptoms)\b|تشخيص|أعراض/iu],
  ['Comparison', /\b(?:versus|vs|compared|difference|whereas)\b|مقارنة|الفرق/iu],
  ['Contraindications', /\bcontraindicat\w*|\bavoid\b|موانع/iu],
  ['Indications', /\bindications?\b|دواعي/iu],
  ['Causes', /\b(?:causes?|etiology|aetiology|why)\b|أسباب/iu],
  ['Management', /\b(?:manage(?:ment)?|therap(?:y|ies)|treat(?:ment)?|interventions?)\b|علاج/iu],
  ['Complications', /\b(?:complications?|adverse effects?|side effects?)\b|مضاعفات/iu],
  ['Mechanisms', /\bmechanisms?\b|آلية/iu],
  ['Definitions', /\b(?:definition|defined as|what is)\b|تعريف/iu],
  ['Tables & figures', /\b(?:table|fig(?:ure)?)\s*\d/iu],
] as const;

export function clinicalCategory(text: string) {
  return patterns.find(([,pattern]) => pattern.test(text))?.[0] ?? 'Other';
}

export function clinicalQuestion(query: string) {
  const original = query.trim();
  if (/[#"]/.test(original)) return { terms:original, intent:'' };
  const comparison = original.match(/^(?:compare|differences? between|how (?:does|do)|قارن بين|ما الفرق بين)\s+(.+?)\s+(?:and|with|versus|vs\.?|differ from|و)\s*(.+?)[?؟]?$/iu);
  if (comparison) return {terms:`${comparison[1]} ${comparison[2]}`,intent:'Comparison'};
  const inferred = inferIntent(original);
  if (inferred) return inferred;
  const question = original.replace(/^(?:what are (?:the )?|how (?:do (?:i|we|you)|to) |ما هي )/i,'');
  for (const [intent,pattern] of patterns) {
    if (question.search(pattern) !== 0 || intent === 'Tables & figures') continue;
    const terms = question.replace(pattern,'').trim().replace(/^(?:of|to|for|in)\s+/i,'').replace(/[?؟]$/,'').trim();
    if (terms.length >= 2) return { terms, intent };
  }
  return { terms:original, intent:'' };
}

// Nearest-example classification over character trigrams of the question frame.
// The open slot retains the original entity, qualifiers, units and negation.
const examples = {
  Management:['how should i manage _','what do i give for _','how is _ treated','how do you treat _','what is the first line treatment for _','what are the next steps in _','كيف يتم علاج _','كيف أعالج _'],
  Contraindications:['when should i avoid _','when should _ be avoided','when is _ unsafe','who should not receive _','when is _ contraindicated','متى يمنع استخدام _'],
  Indications:['when should i use _','who should receive _','when is _ indicated','متى نستخدم _'],
  Causes:['what can cause _','why does _ occur','what leads to _','what is responsible for _','ما سبب _','لماذا يحدث _'],
  Mechanisms:['how does _ work','how does _ act','what is the mechanism of action of _','كيف يعمل _'],
  Complications:['what can go wrong with _','what are the risks of _','what complications can arise from _','ما مخاطر _'],
  Diagnosis:['how is _ diagnosed','how do i recognize _','what are the signs of _','كيف يتم تشخيص _'],
  Dosing:['how much _ should i give','what dose of _','what is the dose of _','ما جرعة _'],
};
function features(frame:string) {
  const text = `  ${frame.toLowerCase().normalize('NFKC')}  `;
  return new Set(Array.from({length:text.length-2},(_,i) => text.slice(i,i+3)));
}
const model = Object.entries(examples).flatMap(([intent,frames]) => frames.map((frame) => {
  const parts = frame.split(' ');
  const start = parts.indexOf('_');
  return {intent,start,end:parts.length-start-1,grams:features(frame)};
}));
export function inferIntent(input:string) {
  const words = input.trim().replace(/[?؟]+$/,'').split(/\s+/);
  let score = .78;
  let result: {terms:string;intent:string}|undefined;
  for (const {intent,start,end,grams} of model) {
    if (words.length <= start+end) continue;
    const frame = [...words.slice(0,start),'_',...words.slice(words.length-end)].join(' ');
    const observed = features(frame);
    let shared = 0;
    for (const g of grams) if (observed.has(g)) shared++;
    const similarity = 2*shared/(grams.size+observed.size);
    if (similarity <= score || (/\b(?:not|never|avoid)\b/i.test(frame) && intent!=='Contraindications')) continue;
    score = similarity;
    result = {intent,terms:words.slice(start,words.length-end).join(' ')};
  }
  return result;
}
