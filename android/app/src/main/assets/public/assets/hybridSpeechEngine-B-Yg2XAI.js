import { a as normalizeArabicPresentationForms, s as splitTextByBidiScriptWithOffsets } from "./bidiText-CWnxhQDj.js";
import { m as isPacerBodyWord } from "./bionicReading-x2NHrMGH.js";
import { i as registerPlugin, t as Capacitor } from "./dist-BsfMueFZ.js";
import { d as clampSpeechRate, u as clampSpeechPitch } from "./speechPreferences-DyIPaLSp.js";
import { f as stripMarkdownForSpeech } from "./markdownEngine-V6dI1S59.js";
// src/lib/clinicalSpeechNormalizer.ts
var UNIT_SPECS = {
	mcg: {
		singular: "microgram",
		plural: "micrograms"
	},
	ug: {
		singular: "microgram",
		plural: "micrograms"
	},
	"μg": {
		singular: "microgram",
		plural: "micrograms"
	},
	"µg": {
		singular: "microgram",
		plural: "micrograms"
	},
	mg: {
		singular: "milligram",
		plural: "milligrams"
	},
	ng: {
		singular: "nanogram",
		plural: "nanograms"
	},
	pg: {
		singular: "picogram",
		plural: "picograms"
	},
	gm: {
		singular: "gram",
		plural: "grams"
	},
	gms: {
		singular: "gram",
		plural: "grams"
	},
	g: {
		singular: "gram",
		plural: "grams",
		strictContext: true
	},
	kg: {
		singular: "kilogram",
		plural: "kilograms"
	},
	meq: {
		singular: "milliequivalent",
		plural: "milliequivalents"
	},
	mmol: {
		singular: "millimole",
		plural: "millimoles"
	},
	umol: {
		singular: "micromole",
		plural: "micromoles"
	},
	"μmol": {
		singular: "micromole",
		plural: "micromoles"
	},
	"µmol": {
		singular: "micromole",
		plural: "micromoles"
	},
	mol: {
		singular: "mole",
		plural: "moles"
	},
	mosm: {
		singular: "milliosmole",
		plural: "milliosmoles"
	},
	iu: {
		singular: "international unit",
		plural: "international units"
	},
	u: {
		singular: "unit",
		plural: "units",
		strictContext: true
	},
	ml: {
		singular: "milliliter",
		plural: "milliliters"
	},
	cc: {
		singular: "cubic centimeter",
		plural: "cubic centimeters"
	},
	cm3: {
		singular: "cubic centimeter",
		plural: "cubic centimeters"
	},
	"cm³": {
		singular: "cubic centimeter",
		plural: "cubic centimeters"
	},
	mm3: {
		singular: "cubic millimeter",
		plural: "cubic millimeters"
	},
	"mm³": {
		singular: "cubic millimeter",
		plural: "cubic millimeters"
	},
	dl: {
		singular: "deciliter",
		plural: "deciliters"
	},
	ul: {
		singular: "microliter",
		plural: "microliters"
	},
	"μl": {
		singular: "microliter",
		plural: "microliters"
	},
	"µl": {
		singular: "microliter",
		plural: "microliters"
	},
	l: {
		singular: "liter",
		plural: "liters",
		strictContext: true
	},
	mmhg: {
		singular: "millimeter of mercury",
		plural: "millimeters of mercury"
	},
	cmh2o: {
		singular: "centimeter of water",
		plural: "centimeters of water"
	},
	kpa: {
		singular: "kilopascal",
		plural: "kilopascals"
	},
	torr: {
		singular: "torr",
		plural: "torr"
	},
	min: {
		singular: "minute",
		plural: "minutes"
	},
	mins: {
		singular: "minute",
		plural: "minutes"
	},
	hr: {
		singular: "hour",
		plural: "hours"
	},
	hrs: {
		singular: "hour",
		plural: "hours"
	},
	h: {
		singular: "hour",
		plural: "hours",
		strictContext: true
	},
	sec: {
		singular: "second",
		plural: "seconds"
	},
	ms: {
		singular: "millisecond",
		plural: "milliseconds",
		strictContext: true
	},
	s: {
		singular: "second",
		plural: "seconds",
		strictContext: true
	},
	day: {
		singular: "day",
		plural: "days"
	},
	d: {
		singular: "day",
		plural: "days",
		strictContext: true
	},
	wk: {
		singular: "week",
		plural: "weeks"
	},
	wks: {
		singular: "week",
		plural: "weeks"
	},
	mo: {
		singular: "month",
		plural: "months",
		strictContext: true
	},
	mos: {
		singular: "month",
		plural: "months",
		strictContext: true
	},
	yr: {
		singular: "year",
		plural: "years",
		strictContext: true
	},
	yrs: {
		singular: "year",
		plural: "years",
		strictContext: true
	},
	m2: {
		singular: "square meter",
		plural: "square meters"
	},
	"m²": {
		singular: "square meter",
		plural: "square meters"
	},
	cm2: {
		singular: "square centimeter",
		plural: "square centimeters"
	},
	"cm²": {
		singular: "square centimeter",
		plural: "square centimeters"
	},
	mm2: {
		singular: "square millimeter",
		plural: "square millimeters"
	},
	"mm²": {
		singular: "square millimeter",
		plural: "square millimeters"
	},
	um: {
		singular: "micrometer",
		plural: "micrometers",
		strictContext: true
	},
	"μm": {
		singular: "micrometer",
		plural: "micrometers"
	},
	"µm": {
		singular: "micrometer",
		plural: "micrometers"
	},
	mm: {
		singular: "millimeter",
		plural: "millimeters",
		strictContext: true
	},
	cm: {
		singular: "centimeter",
		plural: "centimeters",
		strictContext: true
	},
	km: {
		singular: "kilometer",
		plural: "kilometers",
		strictContext: true
	},
	m: {
		singular: "meter",
		plural: "meters",
		strictContext: true
	},
	hz: {
		singular: "hertz",
		plural: "hertz",
		strictContext: true
	},
	khz: {
		singular: "kilohertz",
		plural: "kilohertz"
	},
	mhz: {
		singular: "megahertz",
		plural: "megahertz"
	},
	bpm: {
		singular: "beat per minute",
		plural: "beats per minute"
	},
	kcal: {
		singular: "kilocalorie",
		plural: "kilocalories"
	}
};
var UNIT_ALTERNATION = Object.keys(UNIT_SPECS).sort((a, b) => b.length - a.length).map(escapeRegExp).join("|");
var UNIT_START_BOUNDARY = "(?<![A-Za-z0-9_μµ²³])";
var UNIT_END_BOUNDARY = "(?![A-Za-z0-9_μµ²³])";
var HYPHENATED_UNIT_MODIFIER_RE = new RegExp(`\\b(\\d+(?:,\\d{3})*(?:\\.\\d+)?)-(?:${UNIT_ALTERNATION})${UNIT_END_BOUNDARY}`, "gi");
var UNIT_CHAIN_RE = new RegExp(`(?:(\\d+(?:,\\d{3})*(?:\\.\\d+)?(?:\\s+to\\s+\\d+(?:,\\d{3})*(?:\\.\\d+)?)?)\\s*)?${UNIT_START_BOUNDARY}(${UNIT_ALTERNATION})((?:\\/(?:\\d+(?:\\.\\d+)?\\s*)?(?:${UNIT_ALTERNATION}))+)${UNIT_END_BOUNDARY}`, "gi");
var NUMERIC_SINGLE_UNIT_RE = new RegExp(`\\b(\\d+(?:,\\d{3})*(?:\\.\\d+)?(?:\\s+to\\s+\\d+(?:,\\d{3})*(?:\\.\\d+)?)?)\\s*(${UNIT_ALTERNATION})${UNIT_END_BOUNDARY}`, "gi");
var STANDALONE_EXPLICIT_UNIT_RE = new RegExp(`${UNIT_START_BOUNDARY}(${Object.entries(UNIT_SPECS).filter(([, spec]) => !spec.strictContext).map(([k]) => escapeRegExp(k)).sort((a, b) => b.length - a.length).join("|")})${UNIT_END_BOUNDARY}`, "gi");
var SUPERSCRIPT_DIGIT_MAP = {
	"⁰": "0",
	"¹": "1",
	"²": "2",
	"³": "3",
	"⁴": "4",
	"⁵": "5",
	"⁶": "6",
	"⁷": "7",
	"⁸": "8",
	"⁹": "9",
	"⁻": "-"
};
function decodeSuperscriptDigits(raw) {
	return raw.split("").map((ch) => SUPERSCRIPT_DIGIT_MAP[ch] ?? ch).join("");
}
function toSpokenOrdinal(n) {
	const abs = Math.abs(Math.trunc(n));
	const mod100 = abs % 100;
	if (mod100 >= 11 && mod100 <= 13) return `${abs}th`;
	switch (abs % 10) {
		case 1: return `${abs}st`;
		case 2: return `${abs}nd`;
		case 3: return `${abs}rd`;
		default: return `${abs}th`;
	}
}
function speakExponent(base, expText) {
	const cleaned = expText.trim();
	const num = Number(cleaned);
	if (!Number.isFinite(num)) return `${base} to the ${cleaned}`;
	if (num < 0) return `${base} to the minus ${Math.abs(num)}`;
	return `${base} to the ${toSpokenOrdinal(num)}`;
}
function escapeRegExp(str) {
	return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function isSingularQuantity(qtyText) {
	if (!qtyText) return false;
	const trimmed = qtyText.trim();
	if (/\bto\b/i.test(trimmed)) return false;
	const num = Number(trimmed.replace(/,/g, ""));
	return Number.isFinite(num) && Math.abs(num - 1) < 1e-9;
}
function lookupUnit(rawUnit) {
	return UNIT_SPECS[rawUnit.toLowerCase()];
}
var ROMAN_NUMERAL_HEAD_NOUN_RE = /\b(?:stage|grade|class|type|phase|chapter|section|part|factor|nerve|cn|craniotomy|asa|mallampati|nyha|forrest|rockwood|le\s*fort)\s+$/i;
var CASE_SENSITIVE_LEXICON = {
	PRN: "as needed",
	prn: "as needed",
	STAT: "immediately",
	BID: "twice daily",
	bid: "twice daily",
	TID: "three times daily",
	tid: "three times daily",
	QID: "four times daily",
	qid: "four times daily",
	PO: "by mouth",
	po: "by mouth",
	IVP: "intravenous push",
	IVPB: "intravenous piggyback",
	IM: "intramuscular",
	SC: "subcutaneous",
	SQ: "subcutaneous",
	SubQ: "subcutaneous",
	subQ: "subcutaneous",
	subq: "subcutaneous",
	SL: "sublingual",
	IO: "intraosseous",
	ETT: "endotracheal tube",
	LMA: "laryngeal mask airway",
	NPO: "nothing by mouth",
	ACLS: "A C L S",
	BLS: "B L S",
	PALS: "P A L S",
	RSI: "rapid sequence intubation",
	SpO2: "S P O 2",
	SaO2: "S a O 2",
	EtCO2: "end-tidal C O 2",
	ETCO2: "end-tidal C O 2",
	PaO2: "P a O 2",
	PaCO2: "P a C O 2",
	FiO2: "F i O 2",
	HCO3: "bicarbonate",
	BP: "blood pressure",
	MAP: "mean arterial pressure",
	CVP: "central venous pressure",
	ICP: "intracranial pressure",
	CPP: "cerebral perfusion pressure",
	SVR: "systemic vascular resistance",
	PVR: "pulmonary vascular resistance",
	ABG: "arterial blood gas",
	VBG: "venous blood gas",
	COPD: "C O P D",
	ARDS: "A R D S",
	ECG: "E C G",
	EKG: "E K G",
	CSF: "cerebrospinal fluid",
	DVT: "D V T",
	PE: "pulmonary embolism",
	MI: "myocardial infarction",
	STEMI: "STEMI",
	NSTEMI: "non-STEMI",
	CAD: "coronary artery disease",
	CHF: "heart failure",
	CKD: "chronic kidney disease",
	AKI: "acute kidney injury",
	OSA: "obstructive sleep apnea",
	PONV: "postoperative nausea and vomiting",
	PACU: "pack-you",
	ICU: "I C U",
	OR: "operating room",
	MH: "malignant hyperthermia",
	LAST: "local anesthetic systemic toxicity",
	NSAIDs: "N-saids",
	NSAID: "N-said",
	BMI: "B M I",
	BSA: "body surface area",
	GFR: "G F R",
	INR: "I N R",
	PTT: "P T T",
	aPTT: "a P T T",
	WBC: "white blood cell count",
	RBC: "red blood cell count",
	Hgb: "hemoglobin",
	Hct: "hematocrit",
	Plt: "platelets",
	Cr: "creatinine",
	BUN: "B U N",
	AST: "A S T",
	ALT: "A L T",
	pH: "p H",
	"Na+": "sodium",
	"K+": "potassium",
	"Ca2+": "calcium",
	"Mg2+": "magnesium",
	"Cl-": "chloride",
	qHS: "every bedtime",
	QHS: "every bedtime",
	qhs: "every bedtime",
	qAM: "every morning",
	QAM: "every morning",
	qam: "every morning",
	qPM: "every evening",
	QPM: "every evening",
	qpm: "every evening",
	qOD: "every other day",
	QOD: "every other day",
	qod: "every other day"
};
var DEVICE_CONSONANT_ACRONYM_RE = /\b[BCDFGHJKLMNPQRSTVWXZ]{2,5}\b/g;
function normalizeClozeForSpeech(text, maskCloze) {
	if (!text.includes("{{")) return text;
	if (maskCloze) return text.replace(/\{\{c\d+::([^:}]+)(?:::([^}]+))?\}\}/gi, (_full, _answer, hint) => {
		const cleanedHint = typeof hint === "string" ? hint.trim() : "";
		return cleanedHint ? `, blank (${cleanedHint}), ` : ", blank, ";
	});
	return text.replace(/\{\{c\d+::([^:}]+)(?:::[^}]+)?\}\}/gi, "$1");
}
function applyProtectedRules(text, entries, tokenPrefix) {
	const protectedSegments = [];
	if (entries.length === 0) return {
		text,
		protectedSegments
	};
	const sorted = [...entries].sort((a, b) => b.pattern.length - a.pattern.length);
	let working = text;
	for (const rule of sorted) {
		if (!rule.pattern || !rule.spoken) continue;
		const escaped = escapeRegExp(rule.pattern);
		const hasWordStart = /^[\p{L}\p{N}_]/u.test(rule.pattern);
		const hasWordEnd = /[\p{L}\p{N}_]$/u.test(rule.pattern);
		const prefix = rule.wholeWord && hasWordStart ? "(?<![\\p{L}\\p{N}_])" : "";
		const suffix = rule.wholeWord && hasWordEnd ? "(?![\\p{L}\\p{N}_])" : "";
		const flags = rule.matchCase ? "gu" : "giu";
		let re;
		try {
			re = new RegExp(`${prefix}${escaped}${suffix}`, flags);
		} catch {
			continue;
		}
		working = working.replace(re, () => {
			const placeholder = `\uE000${tokenPrefix}_${protectedSegments.length}\uE001`;
			protectedSegments.push({
				token: placeholder,
				value: rule.spoken
			});
			return placeholder;
		});
	}
	return {
		text: working,
		protectedSegments
	};
}
function toNormalizedCustomEntries(rules) {
	return rules.filter((r) => r && r.pattern.trim().length > 0 && r.spoken.trim().length > 0).map((r) => ({
		pattern: r.pattern.trim(),
		spoken: r.spoken.trim(),
		matchCase: r.matchCase,
		wholeWord: r.wholeWord
	}));
}
function toNormalizedBookEntries(abbreviations) {
	return abbreviations.filter((a) => a && a.enabled !== false && typeof a.abbr === "string" && a.abbr.trim().length > 0 && typeof a.expansion === "string" && a.expansion.trim().length > 0).map((a) => ({
		pattern: a.abbr.trim(),
		spoken: a.expansion.trim(),
		matchCase: a.matchCase,
		wholeWord: a.wholeWord
	}));
}
function restoreProtectedSegments(text, protectedSegments) {
	if (protectedSegments.length === 0) return text;
	let working = text;
	for (let i = 0; i < protectedSegments.length; i++) {
		const seg = protectedSegments[i];
		working = working.split(seg.token).join(seg.value);
	}
	return working;
}
var NUMERIC_BRACKET_CITATION_RE = /\[\s*\d+(?:\s*[-–—,]\s*\d+)*\s*\]/g;
var PAREN_AUTHOR_YEAR_CITATION_RE = /\([^()]{2,90}?(?:\bet\s+al\.?|[,;\s](?:19|20)\d{2}[a-z]?)(?:\s*;\s*[^()]{2,90}?(?:\bet\s+al\.?|[,;\s](?:19|20)\d{2}[a-z]?))*\)/gi;
var PAREN_CROSS_REFERENCE_RE = /\(\s*(?:e\.g\.,?\s*|i\.e\.,?\s*)?(?:see\s+(?:also\s+)?|cf\.?\s+|compare\s+)?(?:Figs?\.?|Figures?|Tables?|Tabs?\.?|Box(?:es)?|Algorithms?|Ch(?:ap(?:ter)?)?\.?|Sect?\.?|pp?\.?)\s*\d[^()]{0,44}\)/gi;
var PAREN_PAGE_ONLY_RE = /\(\s*pp?\.\s*\d+(?:\s*[-–—]\s*\d+)?\s*\)/gi;
function findCleanNarrationRanges(text) {
	const ranges = [];
	const patterns = [
		NUMERIC_BRACKET_CITATION_RE,
		PAREN_AUTHOR_YEAR_CITATION_RE,
		PAREN_CROSS_REFERENCE_RE,
		PAREN_PAGE_ONLY_RE
	];
	for (const baseRe of patterns) {
		const re = new RegExp(baseRe.source, baseRe.flags);
		let m;
		while ((m = re.exec(text)) !== null) if (m[0].length > 0) ranges.push([m.index, m.index + m[0].length]);
	}
	return ranges;
}
/**
* Joins words broken across lines with trailing hyphens (e.g. "adminis-\ntration" or
* "adminis- tration" -> "administration") and strips invisible soft hyphens while leaving
* intentional inline compound words (e.g. "beta-blocker", "5-HT", "pH-dependent") intact.
*/
function repairLineBrokenHyphenationForSpeech(rawText) {
	if (!rawText) return "";
	return rawText.replace(/[\u00AD\u200B\u200C\u200D\uFEFF](?:\r?\n|\s)*/g, "").replace(/([A-Za-z\u00DF-\u00FF]*[a-z\u00DF-\u00FF]{2,})[-\u2010\u2011](?:[ \t]*\r?\n[ \t]*|[ \t]+)([a-z\u00DF-\u00FF]+)/g, "$1$2");
}
/**
* Strips inline academic citations (`[14, 15]`, `(Smith et al., 2021)`) and figure/page
* cross-references (`(see Fig. 6-2)`, `(pp. 120–124)`) for smoother dual-sensory listening.
*/
function stripCitationClutterForSpeech(rawText) {
	if (!rawText) return "";
	return rawText.replace(NUMERIC_BRACKET_CITATION_RE, " ").replace(PAREN_AUTHOR_YEAR_CITATION_RE, " ").replace(PAREN_CROSS_REFERENCE_RE, " ").replace(PAREN_PAGE_ONLY_RE, " ").replace(/\s+([,.;:!?])/g, "$1").replace(/\s{2,}/g, " ").trim();
}
/**
* Normalizes clinical text into natural spoken prose using Vade's 4-tier
* deterministic pipeline (user custom rules -> book abbreviations -> structural grammar -> built-in lexicon).
*/
function normalizeClinicalTextForSpeech(rawText, options = {}) {
	if (!rawText) return "";
	const { expandClinicalNotation = true, cleanNarration = false, customRules = [], bookAbbreviations = [], maskCloze = false } = options;
	let text = repairLineBrokenHyphenationForSpeech(normalizeArabicPresentationForms(normalizeClozeForSpeech(rawText, maskCloze).replace(/\u00A0/g, " "))).replace(/\s+/g, " ").trim();
	if (cleanNarration && text) text = stripCitationClutterForSpeech(text);
	if (!text) return "";
	const customApplied = applyProtectedRules(text, toNormalizedCustomEntries(customRules), "CUSTOM");
	text = customApplied.text;
	const bookApplied = applyProtectedRules(text, toNormalizedBookEntries(bookAbbreviations), "BOOK");
	text = bookApplied.text;
	if (!expandClinicalNotation) {
		text = restoreProtectedSegments(text, bookApplied.protectedSegments);
		text = restoreProtectedSegments(text, customApplied.protectedSegments);
		return text.replace(/\s+/g, " ").trim();
	}
	text = text.replace(/\bPaO2\s*\/\s*FiO2\b/gi, "P a O 2 to F i O 2 ratio").replace(/\bV\s*\/\s*Q\b/g, "ventilation-perfusion").replace(/\band\/or\b/gi, "and or");
	text = text.replace(/\bNa\+(?=\s|$|[,.;:)/\]])/g, "sodium").replace(/\bK\+(?=\s|$|[,.;:)/\]])/g, "potassium").replace(/\bCa2\+(?=\s|$|[,.;:)/\]])/g, "calcium").replace(/\bMg2\+(?=\s|$|[,.;:)/\]])/g, "magnesium").replace(/\bCl-(?=\s|$|[,.;:)/\]])/g, "chloride").replace(/\bHCO3-?(?=\s|$|[,.;:)/\]])/gi, "bicarbonate");
	text = text.replace(new RegExp("(?<![/\\d])(\\d{2,3})\\s*\\/\\s*(\\d{2,3})\\s*(?:mm\\s*hg)\\b", "gi"), "$1 over $2 millimeters of mercury");
	text = text.replace(new RegExp("(?<![/\\d.])(\\d{2,3})\\/(\\d{2,3})(?![/\\d.])", "g"), (match, sStr, dStr, offset, full) => {
		const sys = Number(sStr);
		const dia = Number(dStr);
		const before = full.slice(Math.max(0, offset - 32), offset);
		if (/\b(?:bp|blood\s+pressure|sbp\/dbp|arterial\s+pressure|cuff|target|reading|\uE000(?:CUSTOM|BOOK)_\d+\uE001)\s*(?:of|is|was|:|=|<|>|<=|>=)?\s*$/i.test(before) || sys >= 60 && sys <= 280 && dia >= 25 && dia <= 180 && sys > dia) return `${sStr} over ${dStr}`;
		return match;
	});
	text = text.replace(/(\d+(?:\.\d+)?)\s*°\s*C\b/gi, "$1 degrees Celsius").replace(/(\d+(?:\.\d+)?)\s*°\s*F\b/gi, "$1 degrees Fahrenheit").replace(/(>=|≥)\s*/g, "greater than or equal to ").replace(/(<=|≤)\s*/g, "less than or equal to ").replace(/(?:!=|≠)\s*/g, "not equal to ").replace(/\s*(?:→|->)\s*/g, " to ").replace(/>\s*(?=[-\d.]|[A-Za-z\uE000])/g, "greater than ").replace(/<\s*(?=[-\d.]|[A-Za-z\uE000])/g, "less than ").replace(new RegExp("(?<=\\s|\\w|\\uE001)=(?=\\s|[-\\d.])", "g"), " equals ").replace(/±/g, " plus or minus ").replace(/[≈~](?=\s*\d)/g, "approximately ").replace(/↑\s*/g, "increased ").replace(/↓\s*/g, "decreased ");
	text = text.replace(/(\d+(?:,\d{3})*(?:\.\d+)?)\s*(?:×|\*|[xX](?=\s+10(?:\^|[⁰¹²³⁴⁵⁶⁷⁸⁹⁻])))\s*/g, "$1 times ").replace(/\b(10)\s*(?:\^\s*\(?(-?\d+)\)?|([⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+))\s*\/\s*(mm3|mm³|cm3|cm³|uL|μL|µL|mL|dL|L)\b/gi, (_m, base, caretExp, supExp, unitStr) => {
		const expVal = caretExp ? String(caretExp) : decodeSuperscriptDigits(String(supExp));
		const numExp = Number(expVal);
		const spokenExp = Number.isFinite(numExp) && numExp < 0 ? `${base} to the minus ${Math.abs(numExp)}` : `${base} to the ${expVal}`;
		const unitSpec = lookupUnit(unitStr);
		return unitSpec ? `${spokenExp} per ${unitSpec.singular}` : `${spokenExp} per ${unitStr}`;
	}).replace(/(\d+(?:\.\d+)?)\s*\^\s*\(?(-?\d+)\)?/g, (_m, base, exp) => speakExponent(base, exp)).replace(/(\b10)([⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)/g, (_m, base, sup) => speakExponent(base, decodeSuperscriptDigits(sup))).replace(/×/g, " times ");
	text = text.replace(/(\d+(?:,\d{3})*(?:\.\d+)?)\s*%\s*[–—-]\s*(\d+(?:,\d{3})*(?:\.\d+)?)\s*%/g, "$1 percent to $2 percent").replace(/(\d+(?:,\d{3})*(?:\.\d+)?)\s*%/g, "$1 percent");
	text = text.replace(HYPHENATED_UNIT_MODIFIER_RE, (match, qty) => {
		const spec = lookupUnit(match.slice(qty.length + 1));
		if (!spec) return match;
		return `${qty} ${spec.singular}`;
	});
	text = text.replace(/(\d+(?:,\d{3})*(?:\.\d+)?)\s*[–—-]\s*(\d+(?:,\d{3})*(?:\.\d+)?)/g, "$1 to $2");
	text = text.replace(/\b(\d+(?:,\d{3})*):(\d+(?:,\d{3})*):(\d+(?:,\d{3})*)\b/g, "$1 to $2 to $3");
	text = text.replace(/\b1:(\d{1,3}(?:,\d{3})+|\d{3,}|100)\b/g, (_m, denom) => `1 in ${denom}`);
	text = text.replace(/\bq\s*(\d+)\s*(h|hr|hrs|min|mins|d|wk|wks)\b/gi, (_m, numStr, unitStr) => {
		const num = Number(numStr);
		const u = unitStr.toLowerCase();
		const plural = num !== 1;
		if (u.startsWith("h")) return `every ${num} ${plural ? "hours" : "hour"}`;
		if (u.startsWith("m")) return `every ${num} ${plural ? "minutes" : "minute"}`;
		if (u.startsWith("d")) return `every ${num} ${plural ? "days" : "day"}`;
		return `every ${num} ${plural ? "weeks" : "week"}`;
	});
	text = text.replace(UNIT_CHAIN_RE, (_m, qty, head, tail) => {
		const headSpec = lookupUnit(head);
		if (!headSpec) return _m;
		const spokenChain = `${isSingularQuantity(qty) ? headSpec.singular : headSpec.plural} per ${tail.slice(1).split("/").map((part) => {
			const numPrefixMatch = part.match(/^(\d+(?:\.\d+)?)\s*(.+)$/);
			if (numPrefixMatch) {
				const factor = numPrefixMatch[1];
				const unitSpec = lookupUnit(numPrefixMatch[2]);
				if (unitSpec) return `${factor} ${isSingularQuantity(factor) ? unitSpec.singular : unitSpec.plural}`;
				return part;
			}
			return lookupUnit(part)?.singular ?? part;
		}).join(" per ")}`;
		return qty ? `${qty.trim()} ${spokenChain}` : spokenChain;
	});
	text = text.replace(NUMERIC_SINGLE_UNIT_RE, (_m, qty, unit) => {
		const spec = lookupUnit(unit);
		if (!spec) return _m;
		const word = isSingularQuantity(qty) ? spec.singular : spec.plural;
		return `${qty.trim()} ${word}`;
	});
	text = text.replace(STANDALONE_EXPLICIT_UNIT_RE, (m) => {
		const spec = lookupUnit(m);
		return spec ? spec.plural : m;
	});
	text = text.replace(/(\d+(?:\.\d+)?(?:\s+to\s+\d+(?:\.\d+)?)?)\s*cm\s+H2O\b/gi, "$1 centimeters of water");
	text = text.replace(/α(?=-)/g, "alpha").replace(/α(?=\d|\s|$|[,.;:)/\]])/g, "alpha ").replace(/β(?=-)/g, "beta").replace(/β(?=\d|\s|$|[,.;:)/\]])/g, "beta ").replace(/γ(?=-)/g, "gamma").replace(/γ(?=\d|\s|$|[,.;:)/\]])/g, "gamma ").replace(/[δΔ](?=-)/g, "delta").replace(/[δΔ](?=\d|\s|[A-Za-z]|$|[,.;:)/\]])/g, "delta ").replace(/ε(?=-)/g, "epsilon").replace(/ε(?=\d|\s|$|[,.;:)/\]])/g, "epsilon ").replace(/κ(?=-)/g, "kappa").replace(/κ(?=\d|\s|$|[,.;:)/\]])/g, "kappa ").replace(/λ(?=-)/g, "lambda").replace(/λ(?=\d|\s|$|[,.;:)/\]])/g, "lambda ").replace(/σ(?=-)/g, "sigma").replace(/σ(?=\d|\s|$|[,.;:)/\]])/g, "sigma ").replace(/ω(?=-)/g, "omega").replace(/ω(?=\d|\s|$|[,.;:)/\]])/g, "omega ").replace(/[μµ](?=-)/g, "mu").replace(/[μµ](?=\d|\s|$|[,.;:)/\]])/g, "mu ");
	text = text.replace(/\bFigs?\.\s*(?=\d)/gi, (m) => /^figs/i.test(m) ? "Figures " : "Figure ").replace(/\be\.g\.(?=\s|$|[,;])/gi, "for example").replace(/\bi\.e\.(?=\s|$|[,;])/gi, "that is").replace(/\bb\.i\.d\.(?=\s|$|[,.;:)/\]])/gi, "twice daily").replace(/\bt\.i\.d\.(?=\s|$|[,.;:)/\]])/gi, "three times daily").replace(/\bq\.i\.d\.(?=\s|$|[,.;:)/\]])/gi, "four times daily").replace(/\bq\.d\.(?=\s|$|[,.;:)/\]])/gi, "once daily").replace(/\bp\.r\.n\.(?=\s|$|[,.;:)/\]])/gi, "as needed").replace(/\bDr\.\s+(?=[A-Z])/g, "Doctor ").replace(/\bvs\.(?=\s|$)/gi, "versus");
	text = text.replace(/\bIV\b/g, (match, offset, full) => {
		const before = full.slice(Math.max(0, offset - 28), offset);
		if (ROMAN_NUMERAL_HEAD_NOUN_RE.test(before)) return "four";
		return "intravenous";
	});
	text = text.replace(/\b(milligram|milligrams|microgram|micrograms|gram|grams|tablet|tablets|unit|units|\d+)\s+po\b/g, "$1 by mouth");
	text = text.replace(/\b[A-Za-z0-9+]+\b/g, (tok) => {
		const replacement = CASE_SENSITIVE_LEXICON[tok];
		if (replacement) return replacement;
		return tok;
	});
	text = text.replace(DEVICE_CONSONANT_ACRONYM_RE, (abbr) => {
		return abbr.split("").join(" ");
	});
	text = restoreProtectedSegments(text, bookApplied.protectedSegments);
	text = restoreProtectedSegments(text, customApplied.protectedSegments);
	return text.replace(/\s+([,.;:!?])/g, "$1").replace(/\s+/g, " ").trim();
}
var SENTENCE_TERMINATOR_RE = /[.!?؟]["')\]]*$/;
var MAX_WORDS_PER_TTS_CHUNK = 28;
var MAX_CHARS_PER_TTS_CHUNK = 240;
var NON_TERMINAL_DOT_ABBR_SET = /* @__PURE__ */ new Set([
	"fig",
	"figs",
	"tab",
	"table",
	"eq",
	"eqs",
	"ref",
	"refs",
	"dr",
	"mr",
	"mrs",
	"ms",
	"prof",
	"st",
	"vs",
	"approx",
	"ca",
	"est",
	"no",
	"nos",
	"vol",
	"ch",
	"chap",
	"sec",
	"sect",
	"p",
	"pp",
	"inc",
	"ltd",
	"co",
	"e.g",
	"i.e",
	"q.d",
	"b.i.d",
	"t.i.d",
	"q.i.d",
	"q.h.s",
	"q.a.m",
	"q.p.m",
	"q.o.d",
	"p.r.n",
	"p.o",
	"i.v",
	"i.m",
	"s.c",
	"u.s",
	"u.k"
]);
/**
* Determines whether a token ending in `.`, `!`, or `?` genuinely ends a sentence
* (ignoring clinical/editorial dotted abbreviations like `Fig. 3.2`, `b.i.d.`, `e.g.`, `Dr.`, `et al.`).
*/
function isSentenceTerminalToken(tokenText, prevTokenText, nextTokenText) {
	const trimmed = tokenText.trim();
	if (!SENTENCE_TERMINATOR_RE.test(trimmed)) return false;
	const withoutClose = trimmed.replace(/["')\]]+$/, "");
	if (/[!?؟]$/.test(withoutClose)) return true;
	if (!withoutClose.endsWith(".")) return false;
	const withoutDot = withoutClose.slice(0, -1).replace(/^["'(\[]+/, "");
	if (!withoutDot) return false;
	const lowerCore = withoutDot.toLowerCase();
	if (NON_TERMINAL_DOT_ABBR_SET.has(lowerCore)) return false;
	if (lowerCore === "al" && prevTokenText && /^et$/i.test(prevTokenText.trim())) {
		if (nextTokenText && /^[a-z0-9(\[]/.test(nextTokenText.trim())) return false;
		return true;
	}
	if (/^(?:[a-z]\.){1,}[a-z]$/i.test(withoutDot)) return false;
	if (/^[A-Z]$/.test(withoutDot) && nextTokenText && /^[A-Z]/.test(nextTokenText.trim())) return false;
	return true;
}
function estimateNumberSpokenChars(numStr) {
	const hasDecimal = numStr.includes(".");
	const cleanDigits = numStr.replace(/[.,]/g, "");
	if (hasDecimal) return Math.max(12, 7 + cleanDigits.length * 4);
	const len = cleanDigits.length;
	if (len <= 1) return 4;
	if (len === 2) return 10;
	if (len === 3) return 14;
	return Math.min(26, 8 + len * 4);
}
function normalizeTokenWithContext(tokenText, prevTokenText, options) {
	if (options.expandClinicalNotation !== false && prevTokenText) {
		const trimmedPrev = prevTokenText.replace(/[,;:()[\]]+$/g, "");
		if (ROMAN_NUMERAL_HEAD_NOUN_RE.test(`${trimmedPrev} `)) {
			const romanMatch = tokenText.match(/^IV([.,;:!?)'"\]]*)$/i);
			if (romanMatch && tokenText.slice(0, 2) === "IV") return `four${romanMatch[1] ?? ""}`;
		}
		if (/^po([.,;:!?)'"\]]*)$/i.test(tokenText) && tokenText.slice(0, 2) === "po" && /\b(?:mg|mcg|g|gm|gms|ml|l|u|iu|tablet|tablets|dose|daily|qd|bid|tid|qid|\d+)\b/i.test(trimmedPrev)) return `by mouth${tokenText.match(/^po([.,;:!?)'"\]]*)$/)?.[1] ?? ""}`;
	}
	return normalizeClinicalTextForSpeech(tokenText, options);
}
function isHyphenatedLineWrapPair(leftText, rightText) {
	if (!leftText || !rightText) return false;
	return /[A-Za-z\u00DF-\u00FF]*[a-z\u00DF-\u00FF]{2,}[-\u00AD\u2010\u2011]$/.test(leftText) && /^[a-z\u00DF-\u00FF]/.test(rightText);
}
function joinSpeechWordTokens(entries) {
	let out = "";
	const ranges = [];
	const mergedGroupIds = [];
	const mergedGroupTexts = [];
	for (let i = 0; i < entries.length; i++) {
		const clean = entries[i].text.replace(/[\u00AD\u200B\u200C\u200D\uFEFF]/g, "");
		if (i === 0) {
			const start = 0;
			out = clean;
			ranges.push([start, out.length]);
			mergedGroupIds.push(0);
			mergedGroupTexts.push(clean);
			continue;
		}
		const prevEntry = entries[i - 1];
		const prevClean = prevEntry.text.replace(/[\u00AD\u200B\u200C\u200D\uFEFF]/g, "");
		const attachDirect = Boolean(prevEntry.joinedWithNext);
		const attachDehyphenated = !attachDirect && isHyphenatedLineWrapPair(prevClean, clean);
		if (attachDirect) {
			const start = out.length;
			out += clean;
			ranges.push([start, out.length]);
			const grpId = mergedGroupIds[i - 1];
			mergedGroupIds.push(grpId);
			mergedGroupTexts[grpId] += clean;
		} else if (attachDehyphenated) {
			out = out.replace(/[-\u00AD\u2010\u2011]$/, "");
			if (ranges[i - 1] && ranges[i - 1][1] > ranges[i - 1][0]) ranges[i - 1][1] = out.length;
			const start = out.length;
			out += clean;
			ranges.push([start, out.length]);
			const grpId = mergedGroupIds[i - 1];
			mergedGroupIds.push(grpId);
			mergedGroupTexts[grpId] = `${mergedGroupTexts[grpId].replace(/[-\u00AD\u2010\u2011]$/, "")}${clean}`;
		} else {
			out += " ";
			const start = out.length;
			out += clean;
			ranges.push([start, out.length]);
			const grpId = mergedGroupTexts.length;
			mergedGroupIds.push(grpId);
			mergedGroupTexts.push(clean);
		}
	}
	return {
		joined: out,
		ranges,
		mergedGroupIds,
		mergedGroupTexts
	};
}
function computeChunkWordWeights(bucket, options) {
	const { joined, ranges, mergedGroupIds, mergedGroupTexts } = joinSpeechWordTokens(bucket);
	const strippedRanges = options.cleanNarration === true ? findCleanNarrationRanges(joined) : [];
	const groupNormalizedMetrics = /* @__PURE__ */ new Map();
	return bucket.map((b, idx) => {
		const [tokenStart, tokenEnd] = ranges[idx];
		if (strippedRanges.length > 0 && strippedRanges.some(([rs, re]) => tokenEnd > rs && tokenStart < re)) return {
			wordIndex: b.wordIndex,
			weight: .15,
			charWeight: .15
		};
		const grpId = mergedGroupIds[idx];
		const fullGroupText = mergedGroupTexts[grpId] ?? b.text;
		if (idx > 0 && mergedGroupIds[idx - 1] === grpId || idx + 1 < bucket.length && mergedGroupIds[idx + 1] === grpId) {
			let metric = groupNormalizedMetrics.get(grpId);
			if (!metric) {
				const prevText = idx > 0 ? bucket[idx - 1].text : "";
				const nextText = idx + 1 < bucket.length ? bucket[idx + 1].text : void 0;
				const normalizedGroup = normalizeTokenWithContext(fullGroupText, prevText, options);
				const durationGroup = normalizedGroup.replace(/\d+(?:,\d{3})*(?:\.\d+)?/g, (numStr) => "x".repeat(estimateNumberSpokenChars(numStr)));
				const punctBonus = isSentenceTerminalToken(fullGroupText, prevText, nextText) ? 5 : /[,;:،؛—–]$/.test(fullGroupText) ? 2.5 : 0;
				metric = {
					durationLen: Math.max(1, durationGroup.length),
					charLen: Math.max(1, normalizedGroup.length + 1),
					punctBonus,
					rawTotalLen: Math.max(1, fullGroupText.length)
				};
				groupNormalizedMetrics.set(grpId, metric);
			}
			const partCleanLen = Math.max(1, b.text.replace(/[-\u00AD\u2010\u2011]$/, "").length);
			const frac = Math.min(1, partCleanLen / metric.rawTotalLen);
			const isLastInGroup = idx + 1 >= bucket.length || mergedGroupIds[idx + 1] !== grpId;
			return {
				wordIndex: b.wordIndex,
				weight: Math.max(.8, metric.durationLen * frac + (isLastInGroup ? metric.punctBonus : 0)),
				charWeight: Math.max(.8, metric.charLen * frac)
			};
		}
		const prevText = idx > 0 ? bucket[idx - 1].text : "";
		const nextText = idx + 1 < bucket.length ? bucket[idx + 1].text : void 0;
		const normalizedWord = normalizeTokenWithContext(b.text, prevText, options);
		const durationText = normalizedWord.replace(/\d+(?:,\d{3})*(?:\.\d+)?/g, (numStr) => "x".repeat(estimateNumberSpokenChars(numStr)));
		const punctBonus = isSentenceTerminalToken(b.text, prevText, nextText) ? 5 : /[,;:،؛—–]$/.test(b.text) ? 2.5 : 0;
		return {
			wordIndex: b.wordIndex,
			weight: Math.max(1, durationText.length + punctBonus),
			charWeight: Math.max(1, normalizedWord.length + 1)
		};
	});
}
function formatTableSummarySpokenText(caption, headerWords, options) {
	const rawLabel = (caption ?? "").trim().replace(/[.:]+$/, "");
	let spokenTitle = "";
	if (rawLabel) spokenTitle = normalizeClinicalTextForSpeech(rawLabel, {
		...options,
		cleanNarration: false
	});
	else if (headerWords.length > 0) {
		const normalizedPreview = normalizeClinicalTextForSpeech(headerWords.slice(0, 6).join(" "), options);
		spokenTitle = normalizedPreview ? `Table comparing ${normalizedPreview}` : "Table";
	} else spokenTitle = "Clinical comparison table";
	if (/^table\b/i.test(spokenTitle)) return `${spokenTitle} — tap to inspect, continuing below.`;
	return `Table: ${spokenTitle} — tap to inspect, continuing below.`;
}
function computePauseAfterChunkMs(current, next, naturalPauses) {
	if (!naturalPauses) return 0;
	if (current.blockKind === "heading") return 420;
	if (current.blockKind === "table") return 360;
	if (!next) {
		if (current.blockKind === "callout") return 320;
		return 0;
	}
	if (Boolean(current.calloutGroupId || next.calloutGroupId) && current.calloutGroupId !== next.calloutGroupId || current.blockKind === "callout" || next.blockKind === "callout") return 320;
	if (current.blockId && next.blockId && current.blockId !== next.blockId) {
		if (current.blockKind === "list-item" && next.blockKind === "list-item") return 190;
		return 290;
	}
	return 0;
}
/**
* Groups page body word tokens into natural sentence-bounded chunks and computes
* each original token's relative spoken character weight for Word Glow alignment.
*/
function buildPageSpeechChunks(pageNumber, tokens, options = {}, startFromWordIndex = 0) {
	if (!tokens || tokens.length === 0) return [];
	const bodyEntries = [];
	const safeStart = Math.max(0, startFromWordIndex);
	for (let i = safeStart; i < tokens.length; i++) {
		const tok = tokens[i];
		if (isPacerBodyWord(tok)) bodyEntries.push({
			wordIndex: i,
			text: tok.text.trim(),
			blockId: tok.blockId,
			blockKind: tok.blockKind,
			calloutGroupId: tok.calloutGroupId,
			visualLabel: tok.visualLabel,
			joinedWithNext: tok.joinedWithNext
		});
	}
	if (bodyEntries.length === 0) return [];
	const tableFigureMode = options.tableFigureMode ?? "read";
	const naturalPauses = options.naturalPauses === true;
	const chunks = [];
	let bucket = [];
	let bucketChars = 0;
	const flushBucket = () => {
		if (bucket.length === 0) return;
		const head = bucket[0];
		const wordTexts = bucket.map((b) => b.text);
		const wordJoinFlags = bucket.map((b) => Boolean(b.joinedWithNext));
		const hasJoinFlags = wordJoinFlags.some(Boolean);
		const rawJoined = joinSpeechWordTokens(bucket).joined;
		const spokenText = normalizeClinicalTextForSpeech(rawJoined, options);
		if (!spokenText) {
			bucket = [];
			bucketChars = 0;
			return;
		}
		const wordWeights = computeChunkWordWeights(bucket, options);
		chunks.push({
			chunkIndex: chunks.length,
			pageNumber,
			displayText: rawJoined,
			spokenText,
			startWordIndex: head.wordIndex,
			endWordIndex: bucket[bucket.length - 1].wordIndex,
			wordWeights,
			wordTexts,
			...hasJoinFlags ? { wordJoinFlags } : void 0,
			...head.blockId ? { blockId: head.blockId } : void 0,
			...head.blockKind ? { blockKind: head.blockKind } : void 0,
			...head.calloutGroupId ? { calloutGroupId: head.calloutGroupId } : void 0,
			...head.blockKind === "heading" ? { isHeading: true } : void 0
		});
		bucket = [];
		bucketChars = 0;
	};
	let idx = 0;
	while (idx < bodyEntries.length) {
		const entry = bodyEntries[idx];
		if ((entry.blockKind === "table" || entry.blockKind === "figure") && tableFigureMode !== "read") {
			flushBucket();
			const groupBlockId = entry.blockId;
			const groupTokens = [entry];
			let j = idx + 1;
			while (j < bodyEntries.length && bodyEntries[j].blockKind === entry.blockKind && (groupBlockId && bodyEntries[j].blockId === groupBlockId || !groupBlockId && bodyEntries[j].visualLabel === entry.visualLabel)) {
				groupTokens.push(bodyEntries[j]);
				j++;
			}
			if (tableFigureMode === "summary") {
				const summaryText = formatTableSummarySpokenText(entry.visualLabel, groupTokens.map((t) => t.text), options);
				const wordTexts = groupTokens.map((t) => t.text);
				const wordWeights = groupTokens.map((t, tIdx) => ({
					wordIndex: t.wordIndex,
					weight: tIdx === 0 ? Math.max(8, summaryText.length * .45) : .4,
					charWeight: tIdx === 0 ? Math.max(8, summaryText.length * .45) : .4
				}));
				chunks.push({
					chunkIndex: chunks.length,
					pageNumber,
					displayText: wordTexts.join(" "),
					spokenText: summaryText,
					startWordIndex: groupTokens[0].wordIndex,
					endWordIndex: groupTokens[groupTokens.length - 1].wordIndex,
					wordWeights,
					wordTexts,
					...groupBlockId ? { blockId: groupBlockId } : void 0,
					blockKind: entry.blockKind
				});
			}
			idx = j;
			continue;
		}
		const prevEntry = idx > 0 ? bodyEntries[idx - 1] : void 0;
		const nextEntry = idx + 1 < bodyEntries.length ? bodyEntries[idx + 1] : void 0;
		if (bucket.length > 0 && bucket[0].blockId && entry.blockId && bucket[0].blockId !== entry.blockId) flushBucket();
		bucket.push(entry);
		bucketChars += entry.text.length + 1;
		const hitSentenceEnd = isSentenceTerminalToken(entry.text, prevEntry?.text, nextEntry?.text);
		const isSoftBreak = (bucket.length >= MAX_WORDS_PER_TTS_CHUNK || bucketChars >= MAX_CHARS_PER_TTS_CHUNK) && (/[,;:،؛—–]$/.test(entry.text) || bucket.length >= 38);
		const hitBlockEnd = Boolean(entry.blockId && nextEntry && nextEntry.blockId !== entry.blockId);
		const splitsWrappedWord = Boolean(nextEntry) && (Boolean(entry.joinedWithNext) || isHyphenatedLineWrapPair(entry.text, nextEntry?.text)) && bucket.length < 48;
		if (hitBlockEnd || !splitsWrappedWord && (hitSentenceEnd || isSoftBreak || bucketChars >= 300)) flushBucket();
		idx += 1;
	}
	flushBucket();
	if (naturalPauses) for (let i = 0; i < chunks.length; i++) {
		const pauseMs = computePauseAfterChunkMs(chunks[i], chunks[i + 1], true);
		if (pauseMs > 0) chunks[i].pauseAfterMs = pauseMs;
	}
	return chunks;
}
/**
* Resolves the active display wordIndex inside a SpeechSentenceChunk given
* normalized audio progress ratio [0..1].
*/
function resolveChunkWordIndexAtProgress(chunk, progressRatio) {
	const weights = chunk.wordWeights;
	if (weights.length === 0) return chunk.startWordIndex;
	const clamped = Math.max(0, Math.min(1, Number.isFinite(progressRatio) ? progressRatio : 0));
	if (clamped >= .999) return weights[weights.length - 1].wordIndex;
	let totalWeight = 0;
	for (let i = 0; i < weights.length; i++) totalWeight += weights[i].weight;
	if (totalWeight <= 0) return weights[0].wordIndex;
	const target = clamped * totalWeight;
	let accum = 0;
	for (let i = 0; i < weights.length; i++) {
		accum += weights[i].weight;
		if (accum >= target) return weights[i].wordIndex;
	}
	return weights[weights.length - 1].wordIndex;
}
/**
* Maps an exact character offset from SpeechSynthesis `onboundary` / Android `onRangeStart`
* onto the corresponding PDF/Reflow wordIndex using punctuation-neutral `charWeight` spans.
*/
function resolveChunkWordIndexAtCharOffset(chunk, charIndex, totalSpokenChars) {
	const weights = chunk.wordWeights;
	if (weights.length === 0) return chunk.startWordIndex;
	const ratio = Math.max(0, Math.min(1, charIndex / Math.max(1, totalSpokenChars)));
	if (ratio >= .999) return weights[weights.length - 1].wordIndex;
	let totalChars = 0;
	for (let i = 0; i < weights.length; i++) totalChars += weights[i].charWeight ?? weights[i].weight;
	if (totalChars <= 0) return weights[0].wordIndex;
	const target = ratio * totalChars;
	let accum = 0;
	for (let i = 0; i < weights.length; i++) {
		accum += weights[i].charWeight ?? weights[i].weight;
		if (accum > target) return weights[i].wordIndex;
	}
	return weights[weights.length - 1].wordIndex;
}
/**
* Produces a clean sub-chunk starting from `fromWordIndex` while preserving original wordIndex
* mappings, used when playback speed or pause/resume resumes mid-sentence on Device TTS.
*/
function sliceSpeechChunkFromWord(chunk, fromWordIndex, options = {}) {
	if (!chunk.wordTexts || chunk.wordTexts.length !== chunk.wordWeights.length) return null;
	const slicePos = chunk.wordWeights.findIndex((w) => w.wordIndex >= fromWordIndex);
	if (slicePos <= 0) return null;
	const remainingWeights = chunk.wordWeights.slice(slicePos);
	const remainingTexts = chunk.wordTexts.slice(slicePos);
	const remainingJoinFlags = chunk.wordJoinFlags?.slice(slicePos);
	if (remainingWeights.length === 0 || remainingTexts.length === 0) return null;
	const displayText = joinSpeechWordTokens(remainingTexts.map((text, idx) => ({
		text,
		joinedWithNext: remainingJoinFlags?.[idx]
	}))).joined;
	const spokenText = normalizeClinicalTextForSpeech(displayText, options);
	if (!spokenText) return null;
	return {
		chunkIndex: chunk.chunkIndex,
		pageNumber: chunk.pageNumber,
		displayText,
		spokenText,
		startWordIndex: remainingWeights[0].wordIndex,
		endWordIndex: remainingWeights[remainingWeights.length - 1].wordIndex,
		wordWeights: remainingWeights,
		wordTexts: remainingTexts,
		...remainingJoinFlags?.some(Boolean) ? { wordJoinFlags: remainingJoinFlags } : void 0,
		...chunk.blockId ? { blockId: chunk.blockId } : void 0,
		...chunk.blockKind ? { blockKind: chunk.blockKind } : void 0,
		...chunk.calloutGroupId ? { calloutGroupId: chunk.calloutGroupId } : void 0,
		...chunk.isHeading ? { isHeading: chunk.isHeading } : void 0,
		...typeof chunk.pauseAfterMs === "number" ? { pauseAfterMs: chunk.pauseAfterMs } : void 0
	};
}
// src/lib/nativeTtsBridge.ts
var NativeTtsPlugin = registerPlugin("NativeTts");
function isAndroidNativeTtsSupported() {
	try {
		return Capacitor.isNativePlatform() && Capacitor.getPlatform() === "android";
	} catch {
		return false;
	}
}
async function nativeTtsGetCapabilities() {
	if (!isAndroidNativeTtsSupported()) return null;
	try {
		const res = await NativeTtsPlugin.getCapabilities();
		return {
			available: Boolean(res?.available),
			needsTtsSetup: Boolean(res?.needsTtsSetup),
			errorReason: res?.errorReason,
			enginePackage: res?.enginePackage,
			defaultEnginePackage: res?.defaultEnginePackage,
			activeVoiceId: res?.activeVoiceId,
			activeLocale: res?.activeLocale,
			engines: Array.isArray(res?.engines) ? res.engines : [],
			voices: Array.isArray(res?.voices) ? res.voices : []
		};
	} catch {
		return null;
	}
}
async function nativeTtsOpenSettings() {
	if (!isAndroidNativeTtsSupported()) return false;
	try {
		const res = await NativeTtsPlugin.openTtsSettings();
		return Boolean(res?.opened);
	} catch {
		return false;
	}
}
async function nativeTtsSpeak(options) {
	if (!isAndroidNativeTtsSupported()) return {
		started: false,
		needsTtsSetup: false,
		errorReason: "not_android"
	};
	try {
		const payload = {
			utteranceId: options.utteranceId,
			text: options.text,
			rate: options.rate,
			pitch: options.pitch,
			title: options.title,
			subtitle: options.subtitle
		};
		if (options.voiceId) payload.voiceId = options.voiceId;
		if (options.lang) payload.lang = options.lang;
		if (options.enginePackage !== void 0) payload.enginePackage = options.enginePackage ?? "";
		const res = await NativeTtsPlugin.speak(payload);
		return {
			started: Boolean(res?.started),
			needsTtsSetup: Boolean(res?.needsTtsSetup),
			errorReason: res?.errorReason
		};
	} catch {
		return {
			started: false,
			needsTtsSetup: true,
			errorReason: "bridge_error"
		};
	}
}
async function nativeTtsStop() {
	if (!isAndroidNativeTtsSupported()) return;
	try {
		await NativeTtsPlugin.stop();
	} catch {}
}
async function nativeStartOrUpdateMediaSession(options) {
	if (!isAndroidNativeTtsSupported()) return;
	try {
		await NativeTtsPlugin.updateMediaSession(options);
	} catch {}
}
async function nativeStartMediaSession(options) {
	if (!isAndroidNativeTtsSupported()) return;
	try {
		await NativeTtsPlugin.startMediaSession(options);
	} catch {}
}
async function nativeStopMediaSession() {
	if (!isAndroidNativeTtsSupported()) return;
	try {
		await NativeTtsPlugin.stopMediaSession();
	} catch {}
}
async function subscribeNativeTtsEvents(handlers) {
	if (!isAndroidNativeTtsSupported()) return () => {};
	const listeners = [];
	try {
		if (handlers.onProgress) listeners.push(await NativeTtsPlugin.addListener("ttsProgress", handlers.onProgress));
		if (handlers.onDone) listeners.push(await NativeTtsPlugin.addListener("ttsDone", handlers.onDone));
		if (handlers.onMediaAction) listeners.push(await NativeTtsPlugin.addListener("mediaAction", handlers.onMediaAction));
	} catch {}
	return () => {
		for (const h of listeners) try {
			h.remove();
		} catch {}
	};
}
// src/lib/neuralTtsClient.ts
var DB_NAME = "vade_neural_tts_cache_v1";
var DB_VERSION = 1;
var STORE_NAME = "clips";
var MAX_CACHE_ENTRIES = 120;
var MAX_CACHE_BYTES = 50331648;
var memoryClipCache = /* @__PURE__ */ new Map();
var inflightRequests = /* @__PURE__ */ new Map();
var serverAvailabilityCache = null;
/**
* Deterministic 64-bit FNV-1a double-hash key so cached audio stays compact and collision-free.
*/
function buildNeuralTtsCacheKey(params) {
	const normalized = params.text.replace(/\s+/g, " ").trim();
	const payload = `${params.voice}|${params.isHeading ? "H" : "P"}|${normalized}`;
	let h1 = 0x811c9dc5;
	let h2 = 0x9e3779b9;
	for (let i = 0; i < payload.length; i++) {
		const code = payload.charCodeAt(i);
		h1 ^= code;
		h1 = Math.imul(h1, 16777619);
		h2 ^= code + (i + 1 & 255);
		h2 = Math.imul(h2, 0x85ebca6b);
	}
	return `tts_${params.voice}_${params.isHeading ? "h" : "b"}_${(h1 >>> 0).toString(36)}_${(h2 >>> 0).toString(36)}_${normalized.length}`;
}
function decodeBase64ToBytes(base64) {
	const clean = base64.replace(/\s+/g, "");
	if (typeof atob === "function") {
		const binary = atob(clean);
		const out = new Uint8Array(binary.length);
		for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
		return out;
	}
	if (typeof Buffer !== "undefined") return new Uint8Array(Buffer.from(clean, "base64"));
	throw new Error("Base64 decoding is unavailable in this environment.");
}
function openAudioMemoryDb() {
	if (typeof indexedDB === "undefined") return Promise.resolve(null);
	return new Promise((resolve) => {
		try {
			const req = indexedDB.open(DB_NAME, DB_VERSION);
			req.onupgradeneeded = () => {
				const db = req.result;
				if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME, { keyPath: "key" }).createIndex("lastUsedAt", "lastUsedAt", { unique: false });
			};
			req.onsuccess = () => resolve(req.result);
			req.onerror = () => resolve(null);
			req.onblocked = () => resolve(null);
		} catch {
			resolve(null);
		}
	});
}
async function readClipFromIndexedDb(key) {
	const db = await openAudioMemoryDb();
	if (!db) return null;
	return new Promise((resolve) => {
		try {
			const tx = db.transaction(STORE_NAME, "readwrite");
			const store = tx.objectStore(STORE_NAME);
			const getReq = store.get(key);
			getReq.onsuccess = () => {
				const record = getReq.result;
				if (record && record.bytes instanceof Uint8Array) {
					record.lastUsedAt = Date.now();
					try {
						store.put(record);
					} catch {}
					resolve(record);
				} else resolve(null);
			};
			getReq.onerror = () => resolve(null);
			tx.oncomplete = () => db.close();
			tx.onabort = () => db.close();
		} catch {
			try {
				db.close();
			} catch {}
			resolve(null);
		}
	});
}
async function writeClipToIndexedDb(record) {
	const db = await openAudioMemoryDb();
	if (!db) return;
	await new Promise((resolve) => {
		try {
			const tx = db.transaction(STORE_NAME, "readwrite");
			const store = tx.objectStore(STORE_NAME);
			store.put(record);
			const allReq = store.getAll();
			allReq.onsuccess = () => {
				const items = allReq.result ?? [];
				if (items.length <= MAX_CACHE_ENTRIES) {
					let totalBytes = 0;
					for (const item of items) totalBytes += item.sizeBytes || 0;
					if (totalBytes <= MAX_CACHE_BYTES) return;
				}
				items.sort((a, b) => (a.lastUsedAt || 0) - (b.lastUsedAt || 0));
				let remainingCount = items.length;
				let remainingBytes = items.reduce((sum, item) => sum + (item.sizeBytes || 0), 0);
				for (const candidate of items) {
					if (remainingCount <= MAX_CACHE_ENTRIES && remainingBytes <= MAX_CACHE_BYTES) break;
					if (candidate.key === record.key) continue;
					store.delete(candidate.key);
					remainingCount -= 1;
					remainingBytes -= candidate.sizeBytes || 0;
				}
			};
			tx.oncomplete = () => {
				db.close();
				resolve();
			};
			tx.onerror = () => {
				db.close();
				resolve();
			};
			tx.onabort = () => {
				db.close();
				resolve();
			};
		} catch {
			try {
				db.close();
			} catch {}
			resolve();
		}
	});
}
function setMemoryClip(key, blob, mimeType) {
	if (memoryClipCache.has(key)) memoryClipCache.delete(key);
	memoryClipCache.set(key, {
		blob,
		mimeType,
		lastUsedAt: Date.now()
	});
	while (memoryClipCache.size > 40) {
		const oldest = memoryClipCache.keys().next().value;
		if (!oldest) break;
		memoryClipCache.delete(oldest);
	}
}
/**
* Checks whether the backend `/api/tts` route is configured with a server API key.
*/
async function checkNeuralTtsServerConfigured(forceRefresh = false) {
	if (!forceRefresh && serverAvailabilityCache && Date.now() - serverAvailabilityCache.checkedAt < 6e4) return serverAvailabilityCache.configured;
	if (typeof fetch !== "function") return false;
	try {
		const res = await fetch("/api/health", { method: "GET" });
		if (!res.ok) return false;
		const configured = (await res.json())?.neuralTtsConfigured === true;
		serverAvailabilityCache = {
			checkedAt: Date.now(),
			configured
		};
		return configured;
	} catch {
		return false;
	}
}
/**
* Fetches or loads a studio neural WAV clip for a textbook chunk, persisting it in
* IndexedDB ("Audio Memory") for instant offline replay on future visits.
*/
async function fetchOrLoadNeuralTtsWav(params) {
	const cleanText = params.text.replace(/\s+/g, " ").trim();
	if (!cleanText) throw new Error("Cannot synthesize empty speech chunk.");
	const key = buildNeuralTtsCacheKey({
		text: cleanText,
		voice: params.voice,
		isHeading: params.isHeading
	});
	const memHit = memoryClipCache.get(key);
	if (memHit) {
		setMemoryClip(key, memHit.blob, memHit.mimeType);
		return {
			blob: memHit.blob,
			fromCache: true,
			mimeType: memHit.mimeType
		};
	}
	const idbHit = await readClipFromIndexedDb(key);
	if (idbHit) {
		const mimeType = idbHit.mimeType || "audio/wav";
		const copy = new Uint8Array(idbHit.bytes.byteLength);
		copy.set(idbHit.bytes);
		const blob = new Blob([copy.buffer], { type: mimeType });
		setMemoryClip(key, blob, mimeType);
		return {
			blob,
			fromCache: true,
			mimeType
		};
	}
	const existingInflight = inflightRequests.get(key);
	if (existingInflight) return existingInflight;
	const requestPromise = (async () => {
		if (typeof fetch !== "function") throw new Error("Network fetch is unavailable for neural speech.");
		const res = await fetch("/api/tts", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				text: cleanText,
				voice: params.voice,
				isHeading: params.isHeading === true
			}),
			signal: params.signal
		});
		if (!res.ok) {
			let errMsg = `Neural TTS request failed (${res.status})`;
			try {
				const errBody = await res.json();
				if (errBody?.error) errMsg = errBody.error;
			} catch {}
			throw new Error(errMsg);
		}
		const payload = await res.json();
		if (!payload?.audioBase64) throw new Error("Neural TTS returned empty audio.");
		const mimeType = payload.mimeType || "audio/wav";
		const bytes = decodeBase64ToBytes(payload.audioBase64);
		const bufferCopy = new Uint8Array(bytes.byteLength);
		bufferCopy.set(bytes);
		const blob = new Blob([bufferCopy.buffer], { type: mimeType });
		setMemoryClip(key, blob, mimeType);
		await writeClipToIndexedDb({
			key,
			voice: params.voice,
			isHeading: params.isHeading === true,
			mimeType,
			bytes: bufferCopy,
			sizeBytes: bufferCopy.byteLength,
			lastUsedAt: Date.now()
		});
		return {
			blob,
			fromCache: false,
			mimeType
		};
	})();
	inflightRequests.set(key, requestPromise);
	try {
		return await requestPromise;
	} finally {
		inflightRequests.delete(key);
	}
}
/**
* Quietly warms Audio Memory for an upcoming paragraph/sentence chunk without throwing.
*/
function prefetchNeuralTtsClip(params) {
	const cleanText = params.text.replace(/\s+/g, " ").trim();
	if (!cleanText) return;
	fetchOrLoadNeuralTtsWav({
		text: cleanText,
		voice: params.voice,
		isHeading: params.isHeading
	}).catch(() => {});
}
async function getNeuralAudioCacheStats() {
	const db = await openAudioMemoryDb();
	if (!db) {
		let memBytes = 0;
		for (const entry of memoryClipCache.values()) memBytes += entry.blob.size;
		return {
			count: memoryClipCache.size,
			totalBytes: memBytes
		};
	}
	return new Promise((resolve) => {
		try {
			const tx = db.transaction(STORE_NAME, "readonly");
			const req = tx.objectStore(STORE_NAME).getAll();
			req.onsuccess = () => {
				const items = req.result ?? [];
				const totalBytes = items.reduce((sum, item) => sum + (item.sizeBytes || 0), 0);
				resolve({
					count: items.length,
					totalBytes
				});
			};
			req.onerror = () => resolve({
				count: 0,
				totalBytes: 0
			});
			tx.oncomplete = () => db.close();
			tx.onabort = () => db.close();
		} catch {
			try {
				db.close();
			} catch {}
			resolve({
				count: 0,
				totalBytes: 0
			});
		}
	});
}
async function clearNeuralAudioCache() {
	memoryClipCache.clear();
	const db = await openAudioMemoryDb();
	if (!db) return;
	await new Promise((resolve) => {
		try {
			const tx = db.transaction(STORE_NAME, "readwrite");
			tx.objectStore(STORE_NAME).clear();
			tx.oncomplete = () => {
				db.close();
				resolve();
			};
			tx.onerror = () => {
				db.close();
				resolve();
			};
			tx.onabort = () => {
				db.close();
				resolve();
			};
		} catch {
			try {
				db.close();
			} catch {}
			resolve();
		}
	});
}
// src/lib/neuralAudioTiming.ts
/**
* Estimates spoken syllable weight for an English/clinical word or numeric token.
*/
function estimateWordSpokenWeight(rawToken) {
	const token = rawToken.trim();
	if (!token) return .1;
	const digitGroups = token.match(/\d+/g);
	let digitWeight = 0;
	if (digitGroups) for (const grp of digitGroups) digitWeight += Math.max(1.2, grp.length * .95);
	const letters = token.replace(/[^A-Za-z]/g, "");
	let syllableWeight = 0;
	if (letters.length > 0) {
		if (letters.length >= 2 && letters.length <= 5 && letters === letters.toUpperCase()) syllableWeight = letters.length * 1.15;
		else {
			const lower = letters.toLowerCase();
			let syllables = (lower.match(/[aeiouy]+/g) ?? []).length;
			if (lower.length > 3 && lower.endsWith("e") && !lower.endsWith("le")) syllables = Math.max(1, syllables - 1);
			syllables = Math.max(1, syllables);
			syllableWeight = syllables * 1 + Math.min(2.2, letters.length * .16);
		}
	}
	let pauseBonus = 0;
	if (/[.!?]["')\]]*$/.test(token)) pauseBonus = 1.65;
	else if (/[;:]["')\]]*$/.test(token)) pauseBonus = 1.1;
	else if (/[,–—]["')\]]*$/.test(token)) pauseBonus = .72;
	else if (/[-/]$/.test(token)) pauseBonus = .15;
	return Math.max(.35, digitWeight + syllableWeight + pauseBonus);
}
/**
* Builds monotonic normalized `[startRatio, endRatio]` word windows from weighted entries.
*/
function buildWordTimingWindows(wordWeights) {
	if (wordWeights.length === 0) return [];
	const safeWeights = wordWeights.map((w) => Math.max(.05, Number.isFinite(w.weight) ? w.weight : 1));
	const total = safeWeights.reduce((sum, v) => sum + v, 0);
	if (total <= 0) return wordWeights.map((w, i) => ({
		wordIndex: w.wordIndex,
		startRatio: i / wordWeights.length,
		endRatio: (i + 1) / wordWeights.length
	}));
	let acc = 0;
	return wordWeights.map((w, idx) => {
		const startRatio = acc / total;
		acc += safeWeights[idx];
		const endRatio = idx === wordWeights.length - 1 ? 1 : acc / total;
		return {
			wordIndex: w.wordIndex,
			startRatio,
			endRatio
		};
	});
}
/**
* Decodes a 16-bit PCM WAV buffer into a normalized RMS energy envelope (`0..1`)
* without requiring Web Audio API (works identically in Node unit tests and browsers).
*/
function computeWavEnergyEnvelope(wavBytes, frameDurationMs = 20) {
	if (!wavBytes || wavBytes.byteLength < 44) return null;
	const view = new DataView(wavBytes.buffer, wavBytes.byteOffset, wavBytes.byteLength);
	const riff = String.fromCharCode(view.getUint8(0), view.getUint8(1), view.getUint8(2), view.getUint8(3));
	const wave = String.fromCharCode(view.getUint8(8), view.getUint8(9), view.getUint8(10), view.getUint8(11));
	if (riff !== "RIFF" || wave !== "WAVE") return null;
	let sampleRate = 24e3;
	let numChannels = 1;
	let bitsPerSample = 16;
	let dataOffset = -1;
	let dataSize = 0;
	let offset = 12;
	while (offset + 8 <= view.byteLength) {
		const chunkId = String.fromCharCode(view.getUint8(offset), view.getUint8(offset + 1), view.getUint8(offset + 2), view.getUint8(offset + 3));
		const chunkSize = view.getUint32(offset + 4, true);
		const bodyStart = offset + 8;
		if (chunkId === "fmt " && chunkSize >= 16 && bodyStart + 16 <= view.byteLength) {
			if (view.getUint16(bodyStart, true) !== 1) return null;
			numChannels = Math.max(1, view.getUint16(bodyStart + 2, true));
			sampleRate = Math.max(8e3, view.getUint32(bodyStart + 4, true));
			bitsPerSample = view.getUint16(bodyStart + 14, true);
		} else if (chunkId === "data") {
			dataOffset = bodyStart;
			dataSize = Math.min(chunkSize, view.byteLength - bodyStart);
			break;
		}
		offset = bodyStart + chunkSize + chunkSize % 2;
	}
	if (dataOffset < 0 || dataSize <= 0 || bitsPerSample !== 16) return null;
	const bytesPerFrame = numChannels * 2;
	const totalSamples = Math.floor(dataSize / bytesPerFrame);
	if (totalSamples < 80) return null;
	const samplesPerWindow = Math.max(16, Math.round(sampleRate * frameDurationMs / 1e3));
	const envelope = [];
	let maxRms = 0;
	for (let s = 0; s < totalSamples; s += samplesPerWindow) {
		const end = Math.min(totalSamples, s + samplesPerWindow);
		let sumSq = 0;
		let count = 0;
		for (let i = s; i < end; i++) {
			const bytePos = dataOffset + i * bytesPerFrame;
			if (bytePos + 2 > view.byteLength) break;
			const sample = view.getInt16(bytePos, true) / 32768;
			sumSq += sample * sample;
			count++;
		}
		const rms = count > 0 ? Math.sqrt(sumSq / count) : 0;
		if (rms > maxRms) maxRms = rms;
		envelope.push(rms);
	}
	if (maxRms <= 1e-5) return {
		envelope: envelope.map(() => 0),
		durationSec: totalSamples / sampleRate
	};
	return {
		envelope: envelope.map((v) => v / maxRms),
		durationSec: totalSamples / sampleRate
	};
}
/**
* Refines base word timing windows by trimming leading/trailing silence and gently
* snapping interior word boundaries toward nearby energy valleys in the WAV envelope.
*/
function refineWordTimingWindowsWithEnvelope(baseWindows, envelope, silenceThreshold = .06) {
	if (baseWindows.length === 0 || envelope.length < 8) return baseWindows.map((w) => ({ ...w }));
	let activeStartIdx = 0;
	while (activeStartIdx < envelope.length - 1 && envelope[activeStartIdx] < silenceThreshold) activeStartIdx++;
	let activeEndIdx = envelope.length - 1;
	while (activeEndIdx > activeStartIdx && envelope[activeEndIdx] < silenceThreshold) activeEndIdx--;
	const startFloor = Math.min(.25, activeStartIdx / envelope.length);
	const endCeil = Math.max(startFloor + .25, (activeEndIdx + 1) / envelope.length);
	const span = Math.max(.15, endCeil - startFloor);
	const boundaries = [startFloor];
	for (let i = 0; i < baseWindows.length - 1; i++) {
		const rawRatio = startFloor + baseWindows[i].endRatio * span;
		const centerIdx = Math.round(rawRatio * (envelope.length - 1));
		const prevBound = boundaries[i];
		const searchRadius = Math.max(1, Math.min(5, Math.round(envelope.length * .025)));
		let bestIdx = centerIdx;
		let bestEnergy = envelope[centerIdx] ?? 1;
		const minIdx = Math.max(Math.ceil((prevBound + .01) * (envelope.length - 1)), centerIdx - searchRadius);
		const maxIdx = Math.min(envelope.length - 2, centerIdx + searchRadius);
		for (let j = minIdx; j <= maxIdx; j++) {
			const driftPenalty = Math.abs(j - centerIdx) * .02;
			const score = envelope[j] + driftPenalty;
			if (score < bestEnergy) {
				bestEnergy = score;
				bestIdx = j;
			}
		}
		const snapped = Math.max(prevBound + .005, Math.min(endCeil - .005, bestIdx / (envelope.length - 1)));
		boundaries.push(snapped);
	}
	boundaries.push(endCeil);
	return baseWindows.map((w, i) => ({
		wordIndex: w.wordIndex,
		startRatio: Math.max(0, Math.min(1, boundaries[i])),
		endRatio: Math.max(0, Math.min(1, boundaries[i + 1]))
	}));
}
/**
* Resolves the active word index at a given normalized audio progress (`0..1`)
* using binary search over monotonic timing windows.
*/
function resolveWordIndexFromTimingWindows(windows, ratio) {
	if (windows.length === 0) return null;
	const clamped = Math.max(0, Math.min(1, ratio));
	let lo = 0;
	let hi = windows.length - 1;
	while (lo < hi) {
		const mid = lo + hi >> 1;
		if (clamped < windows[mid].endRatio) hi = mid;
		else lo = mid + 1;
	}
	return windows[lo].wordIndex;
}
// src/lib/hybridSpeechEngine.ts
function formatAndroidVoiceDisplayLabel(name, languageLabel, locale) {
	const cleanLoc = locale || languageLabel || "";
	const suffix = cleanLoc ? ` (${cleanLoc})` : "";
	const cleanName = name.replace(/-local$/i, "").replace(/-network$/i, " · Online");
	if (cleanLoc && cleanName.toLowerCase().startsWith(cleanLoc.toLowerCase())) return `${languageLabel || cleanLoc} · ${cleanName}`;
	return `${cleanName}${suffix}`;
}
/**
* Resolves the best Web SpeechSynthesis voice & BCP-47 language tag, falling back beyond US English
* to device default locale, other English variants, or any installed voice.
*/
function resolveWebSpeechVoiceAndLang(voices, preferredVoiceId, navigatorLang) {
	const cleanNavLang = (navigatorLang ?? "").trim();
	if (preferredVoiceId) {
		const exact = voices.find((v) => v.voiceURI && v.voiceURI === preferredVoiceId || v.name === preferredVoiceId);
		if (exact) return {
			voice: exact,
			lang: exact.lang || cleanNavLang || "en-US"
		};
	}
	if (voices.length === 0) return {
		voice: null,
		lang: cleanNavLang || "en-US"
	};
	const candidates = [];
	if (cleanNavLang && /^en(?:-|$)/i.test(cleanNavLang)) candidates.push(cleanNavLang);
	candidates.push("en-US", "en-GB", "en-AU", "en-CA", "en-IN", "en");
	if (cleanNavLang && !/^en(?:-|$)/i.test(cleanNavLang)) candidates.push(cleanNavLang);
	const localFirst = [...voices].sort((a, b) => {
		const aLocal = a.localService !== false ? 0 : 1;
		const bLocal = b.localService !== false ? 0 : 1;
		if (aLocal !== bLocal) return aLocal - bLocal;
		if (a.default !== b.default) return a.default ? -1 : 1;
		return a.name.localeCompare(b.name);
	});
	for (const tag of candidates) {
		const lowerTag = tag.toLowerCase();
		const base = lowerTag.split("-")[0];
		const exactMatch = localFirst.find((v) => (v.lang ?? "").toLowerCase() === lowerTag);
		if (exactMatch) return {
			voice: exactMatch,
			lang: exactMatch.lang || tag
		};
		const prefixMatch = localFirst.find((v) => {
			const vl = (v.lang ?? "").toLowerCase();
			return vl === base || vl.startsWith(`${base}-`) || vl.startsWith(`${base}_`);
		});
		if (prefixMatch) return {
			voice: prefixMatch,
			lang: prefixMatch.lang || tag
		};
	}
	const defVoice = localFirst.find((v) => v.default) ?? localFirst[0];
	return {
		voice: defVoice ?? null,
		lang: defVoice?.lang || cleanNavLang || "en-US"
	};
}
/**
* Resolves the best voice for an Arabic or English segment inside a bilingual passage.
* If the segment is Arabic and the user's preferred voice is non-Arabic, automatically
* selects an installed local-first Arabic (`ar-*`) voice when available.
*/
function resolveVoiceForBidiSegment(voices, segmentLang, preferredVoiceId, navigatorLang) {
	if (segmentLang === "ar") {
		if (preferredVoiceId) {
			const exact = voices.find((v) => v.voiceURI && v.voiceURI === preferredVoiceId || v.name === preferredVoiceId);
			if (exact && /^ar(?:-|_| |$)/i.test(exact.lang ?? "")) return {
				voice: exact,
				lang: exact.lang || "ar-SA"
			};
		}
		const arVoice = [...voices].sort((a, b) => {
			const aLocal = a.localService !== false ? 0 : 1;
			const bLocal = b.localService !== false ? 0 : 1;
			if (aLocal !== bLocal) return aLocal - bLocal;
			return a.name.localeCompare(b.name);
		}).find((v) => /^ar(?:-|_| |$)/i.test(v.lang ?? ""));
		if (arVoice) return {
			voice: arVoice,
			lang: arVoice.lang || "ar-SA"
		};
		return {
			voice: null,
			lang: "ar-SA"
		};
	}
	if (preferredVoiceId) {
		const exact = voices.find((v) => v.voiceURI && v.voiceURI === preferredVoiceId || v.name === preferredVoiceId);
		if (exact && /^ar(?:-|_| |$)/i.test(exact.lang ?? "")) return resolveWebSpeechVoiceAndLang(voices, void 0, navigatorLang);
	}
	return resolveWebSpeechVoiceAndLang(voices, preferredVoiceId, navigatorLang);
}
function listWebSpeechVoices() {
	if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
	let raw = [];
	try {
		raw = window.speechSynthesis.getVoices() ?? [];
	} catch {
		return [];
	}
	const seen = /* @__PURE__ */ new Set();
	const navBase = ((typeof navigator !== "undefined" ? navigator.language : "en-US") || "en-US").toLowerCase().split("-")[0];
	const unique = [];
	for (const v of raw) {
		const id = v.voiceURI || v.name;
		if (!id || seen.has(id)) continue;
		seen.add(id);
		unique.push(v);
	}
	unique.sort((a, b) => {
		const aLang = (a.lang || "").toLowerCase();
		const bLang = (b.lang || "").toLowerCase();
		const aPrio = aLang.startsWith("en") ? 0 : aLang.startsWith(navBase) ? 1 : 2;
		const bPrio = bLang.startsWith("en") ? 0 : bLang.startsWith(navBase) ? 1 : 2;
		if (aPrio !== bPrio) return aPrio - bPrio;
		if (a.localService !== b.localService) return a.localService ? -1 : 1;
		const langCmp = aLang.localeCompare(bLang);
		if (langCmp !== 0) return langCmp;
		return a.name.localeCompare(b.name);
	});
	return unique.map((v) => ({
		id: v.voiceURI || v.name,
		name: v.name,
		locale: v.lang || "default",
		label: v.lang ? `${v.name} (${v.lang})` : v.name,
		languageLabel: v.lang || "System Default",
		requiresNetwork: !v.localService
	}));
}
/**
* Fetches installed speech engines (Android) and installed device voices (Android or Web).
*/
async function getDeviceSpeechCapabilities() {
	if (isAndroidNativeTtsSupported()) {
		const nativeCaps = await nativeTtsGetCapabilities();
		if (!nativeCaps) return {
			platform: "android",
			available: false,
			needsTtsSetup: true,
			errorReason: "missing_engine",
			enginePackage: null,
			engines: [],
			voices: [],
			activeVoiceId: null,
			activeLocale: null
		};
		return {
			platform: "android",
			available: nativeCaps.available,
			needsTtsSetup: nativeCaps.needsTtsSetup,
			errorReason: nativeCaps.errorReason,
			enginePackage: nativeCaps.enginePackage ?? nativeCaps.defaultEnginePackage ?? null,
			engines: nativeCaps.engines,
			voices: nativeCaps.voices.map((v) => ({
				id: v.id,
				name: v.name,
				locale: v.locale,
				label: formatAndroidVoiceDisplayLabel(v.name, v.languageLabel, v.locale),
				languageLabel: v.languageLabel || v.locale,
				requiresNetwork: v.requiresNetwork
			})),
			activeVoiceId: nativeCaps.activeVoiceId ?? null,
			activeLocale: nativeCaps.activeLocale ?? null
		};
	}
	const supported = typeof window !== "undefined" && "speechSynthesis" in window;
	const webVoices = listWebSpeechVoices();
	const navLang = typeof navigator !== "undefined" ? navigator.language : "en-US";
	const picked = resolveWebSpeechVoiceAndLang(webVoices.map((v) => ({
		voiceURI: v.id,
		name: v.name,
		lang: v.locale,
		localService: !v.requiresNetwork
	})), null, navLang);
	return {
		platform: "web",
		available: supported,
		needsTtsSetup: !supported,
		errorReason: supported ? void 0 : "speech_synthesis_unsupported",
		enginePackage: null,
		engines: [],
		voices: webVoices,
		activeVoiceId: picked.voice?.voiceURI ?? picked.voice?.name ?? null,
		activeLocale: picked.lang
	};
}
/**
* Opens Android system Text-to-Speech settings so the user can install or select an engine/voice pack.
*/
async function openAndroidTtsSettings() {
	return nativeTtsOpenSettings();
}
function subscribeDeviceVoicesChanged(onVoicesChanged) {
	if (typeof window === "undefined" || !("speechSynthesis" in window)) return () => {};
	const ss = window.speechSynthesis;
	const handler = () => onVoicesChanged();
	if (typeof ss.addEventListener === "function") {
		ss.addEventListener("voiceschanged", handler);
		return () => {
			ss.removeEventListener("voiceschanged", handler);
		};
	}
	return () => {};
}
/**
* Estimates device TTS utterance duration in milliseconds using expanded digit lengths,
* spoken character density, punctuation pauses, playback speed, and adaptive voice rate scaling.
*/
function estimateUtteranceDurationMs(text, rate, observedRateScale = 1) {
	const spokenChars = text.replace(/\d+(?:,\d{3})*(?:\.\d+)?/g, (numStr) => {
		const clean = numStr.replace(/[.,]/g, "");
		if (numStr.includes(".")) return "x".repeat(Math.max(12, 7 + clean.length * 4));
		if (clean.length <= 1) return "xxxx";
		if (clean.length === 2) return "xxxxxxxxxx";
		if (clean.length === 3) return "xxxxxxxxxxxxxx";
		return "x".repeat(Math.min(26, 8 + clean.length * 4));
	}).replace(/[\s,.;:!?،؛؟()[\]"'—–-]+/g, "").length;
	const clausePauses = (text.match(/[,;:،؛—–]/g) ?? []).length;
	const sentencePauses = (text.match(/[.!?؟]/g) ?? []).length;
	const baseMs = spokenChars / 14.8 * 1e3 + clausePauses * 135 + sentencePauses * 185;
	const safeRate = Math.max(.5, Math.min(2.5, rate));
	const safeScale = Math.max(.6, Math.min(1.65, observedRateScale));
	return Math.max(420, Math.round(baseMs / safeRate * safeScale));
}
var noopTransport = () => {};
var IDLE_GLOBAL_SPEECH_SNAPSHOT = {
	active: false,
	status: "idle",
	title: "",
	subtitle: "",
	pageNumber: null,
	canSkipNext: false,
	togglePause: noopTransport,
	skipNext: noopTransport,
	stop: noopTransport
};
var globalSpeechSnapshot = IDLE_GLOBAL_SPEECH_SNAPSHOT;
var globalSpeechListeners = /* @__PURE__ */ new Set();
function publishGlobalSpeechState(next) {
	globalSpeechSnapshot = next;
	for (const listener of globalSpeechListeners) try {
		listener(next);
	} catch {}
}
function getGlobalSpeechStateSnapshot() {
	return globalSpeechSnapshot;
}
function subscribeGlobalSpeechState(listener) {
	globalSpeechListeners.add(listener);
	listener(globalSpeechSnapshot);
	return () => {
		globalSpeechListeners.delete(listener);
	};
}
function createSpeechNormalizationCache(getOptions, maxEntries = 8) {
	const entries = /* @__PURE__ */ new Map();
	const makeKey = (chunk) => `${chunk.chunkIndex}:${chunk.displayText}`;
	const setBounded = (key, value) => {
		if (entries.has(key)) entries.delete(key);
		entries.set(key, value);
		while (entries.size > maxEntries) {
			const oldestKey = entries.keys().next().value;
			if (oldestKey === void 0) break;
			entries.delete(oldestKey);
		}
	};
	const getOrNormalize = (chunk) => {
		const key = makeKey(chunk);
		const cached = entries.get(key);
		if (cached !== void 0) return cached;
		const opts = getOptions();
		const normalized = normalizeClinicalTextForSpeech(chunk.displayText, {
			expandClinicalNotation: opts.expandClinicalNotation,
			cleanNarration: opts.cleanNarration,
			customRules: opts.customRules,
			bookAbbreviations: opts.bookAbbreviations
		}) || chunk.spokenText;
		setBounded(key, normalized);
		return normalized;
	};
	const prefetch = (chunk) => {
		if (!chunk) return;
		const key = makeKey(chunk);
		if (entries.has(key)) return;
		getOrNormalize(chunk);
	};
	return {
		getOrNormalize,
		prefetch,
		invalidate: () => entries.clear(),
		size: () => entries.size
	};
}
var activeSessionStopFn = null;
var activeSessionIdCounter = 0;
var activeGlobalOwnerId = 0;
function stopAllActiveVadeSpeech() {
	activeGlobalOwnerId = 0;
	if (activeSessionStopFn) {
		const fn = activeSessionStopFn;
		activeSessionStopFn = null;
		fn();
	}
	publishGlobalSpeechState(IDLE_GLOBAL_SPEECH_SNAPSHOT);
	if (typeof window !== "undefined" && "speechSynthesis" in window) try {
		window.speechSynthesis.cancel();
	} catch {}
	nativeTtsStop();
	nativeStopMediaSession();
}
function updateBrowserMediaSession(meta, playbackState, handlers) {
	if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
	try {
		const ms = navigator.mediaSession;
		ms.playbackState = playbackState;
		if (meta && typeof MediaMetadata !== "undefined") ms.metadata = new MediaMetadata({
			title: meta.title || "Vade Clinical Reader",
			artist: meta.subtitle || "Smart Medical Voice",
			album: "Vade Read Aloud"
		});
		ms.setActionHandler("play", handlers?.onPlay ?? null);
		ms.setActionHandler("pause", handlers?.onPause ?? null);
		ms.setActionHandler("previoustrack", handlers?.onPrev ?? null);
		ms.setActionHandler("nexttrack", handlers?.onNext ?? null);
		ms.setActionHandler("seekbackward", handlers?.onSeekBackward ?? null);
		ms.setActionHandler("seekforward", handlers?.onSeekForward ?? null);
		ms.setActionHandler("stop", handlers?.onStop ?? null);
	} catch {}
}
/**
* Starts a managed multi-chunk on-device speech playback session with word-index tracking,
* live rate/pitch/voice/engine switching, and OS media session integration.
*/
function startHybridSpeechSession(params) {
	stopAllActiveVadeSpeech();
	let currentPrefs = params.prefs;
	let currentBookAbbreviations = params.bookAbbreviations ?? [];
	let currentMedia = params.mediaContext ?? {
		title: "Vade Clinical Reader",
		subtitle: "Read Aloud"
	};
	const chunks = params.chunks;
	const callbacks = params.callbacks ?? {};
	let destroyed = false;
	let paused = false;
	let currentIdx = Math.max(0, Math.min(Math.max(0, chunks.length - 1), params.startChunkIndex ?? 0));
	let loopGeneration = 0;
	let progressIntervalId = null;
	let activeChunkAbort = null;
	let activePauseAbort = null;
	let activeAudioEl = null;
	let activeChunkStartedAtMs = 0;
	let nativeSessionStarted = false;
	let nativeUnsub = null;
	let lastWordIdx = null;
	let pausedWordIdx = null;
	let pendingSliceWordIdx = null;
	let observedDeviceRateScale = 1;
	let notationDirty = false;
	let sessionForceDevice = false;
	let neuralFallbackNotice = void 0;
	let androidBidiVoiceCache = null;
	const resolveAndroidBidiVoices = async () => {
		const engineKey = currentPrefs.androidEnginePackage ?? "__default__";
		const preferredKey = currentPrefs.voiceId ?? "__auto__";
		if (androidBidiVoiceCache && androidBidiVoiceCache.engineKey === engineKey && androidBidiVoiceCache.preferredKey === preferredKey) return {
			arabicVoiceId: androidBidiVoiceCache.arabicVoiceId,
			englishVoiceId: androidBidiVoiceCache.englishVoiceId
		};
		try {
			const caps = await nativeTtsGetCapabilities();
			const mappedVoices = caps ? caps.voices.map((v) => ({
				voiceURI: v.id,
				name: v.name,
				lang: v.locale,
				localService: !v.requiresNetwork
			})) : [];
			const preferredEntry = currentPrefs.voiceId ? mappedVoices.find((v) => v.voiceURI === currentPrefs.voiceId || v.name === currentPrefs.voiceId) : void 0;
			const preferredIsArabic = Boolean(preferredEntry && /^ar(?:-|_| |$)/i.test(preferredEntry.lang ?? ""));
			const arVoice = mappedVoices.length > 0 ? resolveVoiceForBidiSegment(mappedVoices, "ar", currentPrefs.voiceId, "ar-SA").voice : null;
			const enVoice = mappedVoices.length > 0 ? resolveVoiceForBidiSegment(mappedVoices, "en", preferredIsArabic ? void 0 : currentPrefs.voiceId, "en-US").voice : null;
			const result = {
				arabicVoiceId: arVoice?.voiceURI ?? null,
				englishVoiceId: enVoice?.voiceURI ?? (preferredIsArabic ? null : currentPrefs.voiceId ?? null)
			};
			androidBidiVoiceCache = {
				engineKey,
				preferredKey,
				arabicVoiceId: result.arabicVoiceId,
				englishVoiceId: result.englishVoiceId
			};
			return result;
		} catch {
			const fallback = {
				arabicVoiceId: null,
				englishVoiceId: currentPrefs.voiceId ?? null
			};
			androidBidiVoiceCache = {
				engineKey,
				preferredKey,
				arabicVoiceId: fallback.arabicVoiceId,
				englishVoiceId: fallback.englishVoiceId
			};
			return fallback;
		}
	};
	const resolveEffectiveSource = () => !sessionForceDevice && currentPrefs.voiceProvider === "neural" ? "neural" : "device";
	const getChunkSpokenText = (chunk) => {
		if (chunk.blockKind === "table" || chunk.blockKind === "figure") return chunk.spokenText;
		return normalizationCache.getOrNormalize(chunk);
	};
	const sessionOwnerId = ++activeSessionIdCounter;
	activeGlobalOwnerId = sessionOwnerId;
	const normalizationCache = createSpeechNormalizationCache(() => ({
		expandClinicalNotation: currentPrefs.expandClinicalNotation,
		cleanNarration: currentPrefs.cleanNarration,
		customRules: currentPrefs.customPronunciations,
		bookAbbreviations: currentBookAbbreviations
	}));
	const emitGlobalPlaybackSnapshot = (status) => {
		if (destroyed || activeGlobalOwnerId !== sessionOwnerId) return;
		if (status === "idle") {
			publishGlobalSpeechState(IDLE_GLOBAL_SPEECH_SNAPSHOT);
			return;
		}
		const chunk = chunks[currentIdx];
		const hasNext = currentIdx + 1 < chunks.length || Boolean(callbacks.onRequestNextTrack);
		publishGlobalSpeechState({
			active: true,
			status,
			title: currentMedia.title || "Vade Clinical Reader",
			subtitle: currentMedia.subtitle || "Read Aloud",
			pageNumber: chunk?.pageNumber ?? null,
			canSkipNext: hasNext,
			togglePause: () => {
				if (paused) resume();
				else pause();
			},
			skipNext: () => {
				if (currentIdx + 1 < chunks.length) jumpToChunk(currentIdx + 1);
				else callbacks.onRequestNextTrack?.();
			},
			stop: () => destroySession()
		});
	};
	const emitStatus = (status, source, wordIndex, fallbackNotice) => {
		if (destroyed) return;
		const chunk = chunks[currentIdx];
		callbacks.onStatusChange?.({
			status,
			source,
			pageNumber: chunk?.pageNumber ?? null,
			chunkIndex: currentIdx,
			wordIndex,
			fallbackNotice
		});
	};
	const cleanupCurrentPlayback = () => {
		if (progressIntervalId !== null && typeof window !== "undefined") {
			window.clearInterval(progressIntervalId);
			progressIntervalId = null;
		}
		if (activePauseAbort) {
			const pauseFn = activePauseAbort;
			activePauseAbort = null;
			pauseFn();
		}
		if (activeChunkAbort) {
			const fn = activeChunkAbort;
			activeChunkAbort = null;
			fn();
		}
		if (activeAudioEl) {
			try {
				activeAudioEl.pause();
				activeAudioEl.src = "";
			} catch {}
			activeAudioEl = null;
		}
		if (typeof window !== "undefined" && "speechSynthesis" in window) try {
			window.speechSynthesis.cancel();
		} catch {}
		nativeTtsStop();
	};
	const destroySession = () => {
		if (destroyed) return;
		destroyed = true;
		normalizationCache.invalidate();
		cleanupCurrentPlayback();
		if (nativeUnsub) {
			nativeUnsub();
			nativeUnsub = null;
		}
		if (nativeSessionStarted) {
			nativeSessionStarted = false;
			nativeStopMediaSession();
		}
		updateBrowserMediaSession(void 0, "none");
		if (activeGlobalOwnerId === sessionOwnerId) {
			activeGlobalOwnerId = 0;
			publishGlobalSpeechState(IDLE_GLOBAL_SPEECH_SNAPSHOT);
		}
		callbacks.onStatusChange?.({
			status: "idle",
			source: null,
			pageNumber: null,
			chunkIndex: 0,
			wordIndex: null
		});
	};
	activeSessionStopFn = destroySession;
	const syncMediaTransport = (isPlaying) => {
		updateBrowserMediaSession(currentMedia, isPlaying ? "playing" : "paused", {
			onPlay: () => resume(),
			onPause: () => pause(),
			onPrev: () => {
				if (currentIdx > 0) jumpToChunk(currentIdx - 1);
				else callbacks.onRequestPrevTrack?.();
			},
			onNext: () => {
				if (currentIdx + 1 < chunks.length) jumpToChunk(currentIdx + 1);
				else callbacks.onRequestNextTrack?.();
			},
			onSeekBackward: () => rewindSeconds(10),
			onSeekForward: () => {
				if (currentIdx + 1 < chunks.length) jumpToChunk(currentIdx + 1);
				else callbacks.onRequestNextTrack?.();
			},
			onStop: () => destroySession()
		});
		if (isAndroidNativeTtsSupported()) {
			if (!nativeSessionStarted) {
				nativeSessionStarted = true;
				nativeStartMediaSession({
					title: currentMedia.title,
					subtitle: currentMedia.subtitle,
					isPlaying
				});
			} else nativeStartOrUpdateMediaSession({
				title: currentMedia.title,
				subtitle: currentMedia.subtitle,
				isPlaying
			});
		}
	};
	const buildAndroidUnavailableMessage = (reason) => {
		if (reason === "missing_engine") return "No Android speech engine found. Open Android TTS settings to install or enable one.";
		if (reason === "missing_voice_data") return "No voice data installed for Android TTS. Open Android TTS settings to download a voice.";
		return "Android speech engine is not ready. Check Android TTS settings.";
	};
	const playDeviceVoiceChunk = (chunk, sessionRunToken) => {
		const textToSpeak = getChunkSpokenText(chunk);
		const effectivePitch = currentPrefs.naturalPauses && chunk.isHeading ? clampSpeechPitch(currentPrefs.pitch + .05) : currentPrefs.pitch;
		const baseDurationAtCurrentRate = estimateUtteranceDurationMs(textToSpeak, currentPrefs.rate, 1);
		const estDurationMs = estimateUtteranceDurationMs(textToSpeak, currentPrefs.rate, observedDeviceRateScale);
		activeChunkStartedAtMs = Date.now();
		const recordCompletedDuration = (startedAtMs) => {
			if (startedAtMs <= 0 || sessionRunToken.cancelled) return;
			const actualMs = Date.now() - startedAtMs;
			if (actualMs >= 650 && baseDurationAtCurrentRate >= 650) {
				const measured = Math.max(.65, Math.min(1.6, actualMs / baseDurationAtCurrentRate));
				observedDeviceRateScale = observedDeviceRateScale * .65 + measured * .35;
			}
		};
		if (isAndroidNativeTtsSupported()) return new Promise((resolve) => {
			const bidiSegments = splitTextByBidiScriptWithOffsets(textToSpeak);
			const effectiveSegments = bidiSegments.length > 0 ? bidiSegments : [{
				text: textToSpeak,
				lang: "en",
				start: 0,
				end: textToSpeak.length
			}];
			const isMultiLangChunk = effectiveSegments.length > 1;
			const hasArabicSeg = effectiveSegments.some((s) => s.lang === "ar");
			const hasEnglishSeg = effectiveSegments.some((s) => s.lang === "en");
			let speechStartedAt = 0;
			let segStartedAt = 0;
			let segEstDurationMs = Math.max(400, estDurationMs);
			let lastProgressAt = 0;
			let lastProgressChar = -1;
			let progressCount = 0;
			let hasReliableProgress = false;
			let settled = false;
			let startFallbackTimer = null;
			let segmentWatchdogTimer = null;
			let segmentAdvanceTimer = null;
			let unsubLocal = null;
			let segIdx = 0;
			let activeUttId = "";
			let activeSegFinished = false;
			let androidArabicVoiceId = null;
			let androidEnglishVoiceId = currentPrefs.voiceId ?? null;
			let maxEmittedWordIdx = chunk.startWordIndex;
			const clearSegmentTimers = () => {
				if (segmentWatchdogTimer !== null && typeof window !== "undefined") {
					window.clearTimeout(segmentWatchdogTimer);
					segmentWatchdogTimer = null;
				}
				if (segmentAdvanceTimer !== null && typeof window !== "undefined") {
					window.clearTimeout(segmentAdvanceTimer);
					segmentAdvanceTimer = null;
				}
			};
			const emitWordProgress = (wordIdx) => {
				const clampedIdx = isMultiLangChunk ? Math.max(maxEmittedWordIdx, wordIdx) : wordIdx;
				if (clampedIdx > maxEmittedWordIdx) maxEmittedWordIdx = clampedIdx;
				if (clampedIdx !== lastWordIdx) {
					lastWordIdx = clampedIdx;
					callbacks.onWordChange?.(chunk.pageNumber, clampedIdx);
					emitStatus("playing", "device", clampedIdx);
				}
			};
			const finish = (res) => {
				if (settled) return;
				settled = true;
				clearSegmentTimers();
				if (startFallbackTimer !== null && typeof window !== "undefined") {
					window.clearTimeout(startFallbackTimer);
					startFallbackTimer = null;
				}
				if (progressIntervalId !== null && typeof window !== "undefined") {
					window.clearInterval(progressIntervalId);
					progressIntervalId = null;
				}
				unsubLocal?.();
				unsubLocal = null;
				resolve(res);
			};
			activeChunkAbort = () => finish("cancelled");
			const advanceNativeSegment = () => {
				if (settled || sessionRunToken.cancelled) {
					finish("cancelled");
					return;
				}
				if (isMultiLangChunk && segIdx + 1 < effectiveSegments.length) {
					segIdx += 1;
					clearSegmentTimers();
					if (typeof window !== "undefined") segmentAdvanceTimer = window.setTimeout(() => {
						segmentAdvanceTimer = null;
						speakCurrentNativeSegment();
					}, 16);
					else speakCurrentNativeSegment();
					return;
				}
				recordCompletedDuration(speechStartedAt);
				finish("completed");
			};
			const speakCurrentNativeSegment = () => {
				clearSegmentTimers();
				if (settled || sessionRunToken.cancelled) {
					finish("cancelled");
					return;
				}
				const seg = effectiveSegments[segIdx];
				if (!seg) {
					recordCompletedDuration(speechStartedAt);
					finish("completed");
					return;
				}
				activeSegFinished = false;
				hasReliableProgress = false;
				progressCount = 0;
				lastProgressAt = 0;
				segStartedAt = Date.now();
				segEstDurationMs = estimateUtteranceDurationMs(seg.text, currentPrefs.rate, observedDeviceRateScale);
				activeUttId = `vade_utt_${Date.now()}_${chunk.chunkIndex}_${segIdx}`;
				if (isMultiLangChunk) {
					const segStartWord = resolveChunkWordIndexAtCharOffset(chunk, seg.start, textToSpeak.length);
					emitWordProgress(segStartWord);
				}
				const segVoiceId = seg.lang === "ar" ? androidArabicVoiceId ?? void 0 : hasArabicSeg && hasEnglishSeg ? androidEnglishVoiceId ?? void 0 : currentPrefs.voiceId;
				if (typeof window !== "undefined") {
					const watchdogBase = seg.lang === "ar" && !androidArabicVoiceId ? 4e3 : 8e3;
					const myUttId = activeUttId;
					segmentWatchdogTimer = window.setTimeout(() => {
						if (settled || sessionRunToken.cancelled || activeSegFinished || activeUttId !== myUttId) return;
						activeSegFinished = true;
						advanceNativeSegment();
					}, Math.max(watchdogBase, Math.round(segEstDurationMs * 2.5)));
				}
				nativeTtsSpeak({
					utteranceId: activeUttId,
					text: seg.text,
					rate: currentPrefs.rate,
					pitch: effectivePitch,
					voiceId: segVoiceId,
					lang: seg.lang,
					enginePackage: currentPrefs.androidEnginePackage,
					title: currentMedia.title,
					subtitle: currentMedia.subtitle
				}).then((speakResult) => {
					if (!speakResult.started && !settled) {
						if (isMultiLangChunk && !speakResult.needsTtsSetup && segIdx + 1 < effectiveSegments.length) {
							activeSegFinished = true;
							advanceNativeSegment();
							return;
						}
						callbacks.onSpeechUnavailable?.({
							platform: "android",
							needsTtsSetup: Boolean(speakResult.needsTtsSetup),
							reason: speakResult.errorReason,
							message: buildAndroidUnavailableMessage(speakResult.errorReason)
						});
						finish("unavailable");
						return;
					}
					if (!settled && speechStartedAt === 0 && typeof window !== "undefined") startFallbackTimer = window.setTimeout(() => {
						if (!settled && !sessionRunToken.cancelled && speechStartedAt === 0) speechStartedAt = Date.now();
					}, 140);
				});
			};
			subscribeNativeTtsEvents({
				onProgress: (ev) => {
					if (sessionRunToken.cancelled || ev.utteranceId !== activeUttId || settled || activeSegFinished) return;
					const seg = effectiveSegments[segIdx];
					if (!seg) return;
					const now = Date.now();
					if (speechStartedAt === 0) speechStartedAt = now;
					const segSpan = Math.max(1, seg.end - seg.start);
					const localClamped = Math.max(0, Math.min(segSpan, ev.startChar));
					const globalChar = seg.start + localClamped;
					if (globalChar > lastProgressChar) lastProgressChar = globalChar;
					progressCount += 1;
					lastProgressAt = now;
					if (ev.startChar > 0 || progressCount >= 2) hasReliableProgress = true;
					const wordIdx = resolveChunkWordIndexAtCharOffset(chunk, globalChar, textToSpeak.length);
					emitWordProgress(wordIdx);
				},
				onDone: (ev) => {
					if (ev.utteranceId !== activeUttId || activeSegFinished || settled) return;
					activeSegFinished = true;
					clearSegmentTimers();
					if (sessionRunToken.cancelled) {
						finish("cancelled");
						return;
					}
					if (!ev.completed && (ev.error === "tts_init_failed" || ev.error === "missing_engine" || ev.error === "missing_voice_data" || ev.error === "init_failed")) {
						callbacks.onSpeechUnavailable?.({
							platform: "android",
							needsTtsSetup: true,
							reason: ev.error,
							message: buildAndroidUnavailableMessage(ev.error)
						});
						finish("unavailable");
						return;
					}
					advanceNativeSegment();
				}
			}).then(async (unsub) => {
				unsubLocal = unsub;
				if (settled || sessionRunToken.cancelled) {
					unsub();
					return;
				}
				if (hasArabicSeg) {
					const bidiVoices = await resolveAndroidBidiVoices();
					if (settled || sessionRunToken.cancelled) return;
					androidArabicVoiceId = bidiVoices.arabicVoiceId;
					androidEnglishVoiceId = bidiVoices.englishVoiceId;
				}
				speakCurrentNativeSegment();
			});
			if (typeof window !== "undefined") progressIntervalId = window.setInterval(() => {
				if (sessionRunToken.cancelled || settled || speechStartedAt === 0 || activeSegFinished) return;
				const watchdogMs = Math.max(650, Math.round(900 / Math.max(.5, currentPrefs.rate)));
				if (hasReliableProgress && Date.now() - lastProgressAt < watchdogMs) return;
				if (isMultiLangChunk) {
					const seg = effectiveSegments[segIdx];
					if (!seg) return;
					const segElapsed = Math.max(0, Date.now() - segStartedAt);
					const segRatio = Math.min(.95, segElapsed / Math.max(250, segEstDurationMs));
					const approxChar = seg.start + (seg.end - seg.start) * segRatio;
					emitWordProgress(resolveChunkWordIndexAtCharOffset(chunk, approxChar, textToSpeak.length));
					return;
				}
				const elapsed = Date.now() - speechStartedAt;
				const ratio = Math.min(.96, elapsed / estDurationMs);
				emitWordProgress(resolveChunkWordIndexAtProgress(chunk, ratio));
			}, 70);
		});
		return new Promise((resolve) => {
			if (typeof window === "undefined" || !("speechSynthesis" in window)) {
				callbacks.onSpeechUnavailable?.({
					platform: "web",
					needsTtsSetup: true,
					reason: "speech_synthesis_unsupported",
					message: "Speech synthesis is not supported by this browser."
				});
				resolve("unavailable");
				return;
			}
			const bidiSegments = splitTextByBidiScriptWithOffsets(textToSpeak);
			const isMultiLangChunk = bidiSegments.length > 1;
			let availableVoices = [];
			let navLang = "en-US";
			try {
				availableVoices = window.speechSynthesis.getVoices?.() ?? [];
				navLang = typeof navigator !== "undefined" ? navigator.language : "en-US";
			} catch {}
			let speechStartedAt = 0;
			let segStartedAt = 0;
			let segEstDurationMs = Math.max(400, estDurationMs);
			let boundaryCount = 0;
			let lastBoundaryChar = -1;
			let lastBoundaryAt = 0;
			let hasReliableBoundary = false;
			let settled = false;
			let speakDelayTimer = null;
			let startFallbackTimer = null;
			let segmentWatchdogTimer = null;
			let segmentAdvanceTimer = null;
			let maxEmittedWordIdx = chunk.startWordIndex;
			const emitWordProgress = (wordIdx) => {
				const clampedIdx = isMultiLangChunk ? Math.max(maxEmittedWordIdx, wordIdx) : wordIdx;
				if (clampedIdx > maxEmittedWordIdx) maxEmittedWordIdx = clampedIdx;
				if (clampedIdx !== lastWordIdx) {
					lastWordIdx = clampedIdx;
					callbacks.onWordChange?.(chunk.pageNumber, clampedIdx);
					emitStatus("playing", "device", clampedIdx);
				}
			};
			const clearSegmentTimers = () => {
				if (segmentWatchdogTimer !== null) {
					window.clearTimeout(segmentWatchdogTimer);
					segmentWatchdogTimer = null;
				}
				if (segmentAdvanceTimer !== null) {
					window.clearTimeout(segmentAdvanceTimer);
					segmentAdvanceTimer = null;
				}
			};
			const finish = (res) => {
				if (settled) return;
				settled = true;
				clearSegmentTimers();
				if (speakDelayTimer !== null) {
					window.clearTimeout(speakDelayTimer);
					speakDelayTimer = null;
				}
				if (startFallbackTimer !== null) {
					window.clearTimeout(startFallbackTimer);
					startFallbackTimer = null;
				}
				if (progressIntervalId !== null) {
					window.clearInterval(progressIntervalId);
					progressIntervalId = null;
				}
				resolve(res);
			};
			activeChunkAbort = () => {
				try {
					window.speechSynthesis.cancel();
				} catch {}
				finish("cancelled");
			};
			let segIdx = 0;
			const effectiveSegments = bidiSegments.length > 0 ? bidiSegments : [{
				text: textToSpeak,
				lang: "en",
				start: 0,
				end: textToSpeak.length
			}];
			const speakCurrentSegment = () => {
				clearSegmentTimers();
				if (sessionRunToken.cancelled || settled) return;
				const mySegIdx = segIdx;
				const seg = effectiveSegments[mySegIdx];
				if (!seg) {
					if (!sessionRunToken.cancelled) recordCompletedDuration(speechStartedAt);
					finish(sessionRunToken.cancelled ? "cancelled" : "completed");
					return;
				}
				const utterance = new SpeechSynthesisUtterance(seg.text);
				utterance.rate = currentPrefs.rate;
				utterance.pitch = effectivePitch;
				if (seg.lang === "ar" && !availableVoices.some((v) => /^ar(?:-|_| |$)/i.test(v.lang ?? ""))) try {
					const refreshed = window.speechSynthesis.getVoices?.() ?? [];
					if (refreshed.length > 0) availableVoices = refreshed;
				} catch {}
				const picked = resolveVoiceForBidiSegment(availableVoices, seg.lang, currentPrefs.voiceId, navLang);
				if (picked.voice) utterance.voice = picked.voice;
				utterance.lang = picked.lang;
				hasReliableBoundary = false;
				boundaryCount = 0;
				lastBoundaryAt = 0;
				segStartedAt = Date.now();
				segEstDurationMs = estimateUtteranceDurationMs(seg.text, currentPrefs.rate, observedDeviceRateScale);
				if (isMultiLangChunk) emitWordProgress(resolveChunkWordIndexAtCharOffset(chunk, seg.start, textToSpeak.length));
				let segFinished = false;
				const advanceOrComplete = (wasError) => {
					if (segFinished || settled || segIdx !== mySegIdx) return;
					segFinished = true;
					clearSegmentTimers();
					if (sessionRunToken.cancelled) {
						finish("cancelled");
						return;
					}
					if (isMultiLangChunk && segIdx + 1 < effectiveSegments.length) {
						segIdx += 1;
						segmentAdvanceTimer = window.setTimeout(() => {
							segmentAdvanceTimer = null;
							speakCurrentSegment();
						}, 18);
						return;
					}
					if (!wasError) recordCompletedDuration(speechStartedAt);
					finish("completed");
				};
				const watchdogBase = seg.lang === "ar" && !picked.voice ? 4e3 : 8e3;
				segmentWatchdogTimer = window.setTimeout(() => {
					if (segFinished || settled || sessionRunToken.cancelled || segIdx !== mySegIdx) return;
					try {
						window.speechSynthesis.cancel();
					} catch {}
					advanceOrComplete(true);
				}, Math.max(watchdogBase, Math.round(segEstDurationMs * 2.5)));
				utterance.onstart = () => {
					if (sessionRunToken.cancelled || settled || segIdx !== mySegIdx) return;
					segStartedAt = Date.now();
					if (speechStartedAt === 0) speechStartedAt = segStartedAt;
				};
				utterance.onboundary = (event) => {
					if (sessionRunToken.cancelled || settled || segFinished || segIdx !== mySegIdx) return;
					if (event.name && event.name !== "word") return;
					const localCharIdx = typeof event.charIndex === "number" ? event.charIndex : 0;
					const segSpan = Math.max(1, seg.end - seg.start);
					const charIdx = seg.start + Math.max(0, Math.min(segSpan, localCharIdx));
					const now = Date.now();
					if (speechStartedAt === 0) speechStartedAt = now;
					if (charIdx > lastBoundaryChar) lastBoundaryChar = charIdx;
					boundaryCount += 1;
					lastBoundaryAt = now;
					if (localCharIdx > 0 || boundaryCount >= 2) hasReliableBoundary = true;
					emitWordProgress(resolveChunkWordIndexAtCharOffset(chunk, charIdx, textToSpeak.length));
				};
				utterance.onend = () => advanceOrComplete(false);
				utterance.onerror = () => advanceOrComplete(true);
				try {
					window.speechSynthesis.speak(utterance);
				} catch {
					advanceOrComplete(true);
				}
			};
			progressIntervalId = window.setInterval(() => {
				if (sessionRunToken.cancelled || settled || speechStartedAt === 0) return;
				const watchdogMs = Math.max(650, Math.round(900 / Math.max(.5, currentPrefs.rate)));
				if (hasReliableBoundary && Date.now() - lastBoundaryAt < watchdogMs) return;
				if (isMultiLangChunk) {
					const seg = effectiveSegments[segIdx];
					if (!seg) return;
					const segElapsed = Math.max(0, Date.now() - segStartedAt);
					const segRatio = Math.min(.95, segElapsed / Math.max(250, segEstDurationMs));
					const approxChar = seg.start + (seg.end - seg.start) * segRatio;
					emitWordProgress(resolveChunkWordIndexAtCharOffset(chunk, approxChar, textToSpeak.length));
					return;
				}
				const elapsed = Date.now() - speechStartedAt;
				const ratio = Math.min(.96, elapsed / estDurationMs);
				emitWordProgress(resolveChunkWordIndexAtProgress(chunk, ratio));
			}, 70);
			const triggerSpeak = () => {
				if (sessionRunToken.cancelled || settled) return;
				startFallbackTimer = window.setTimeout(() => {
					if (!settled && !sessionRunToken.cancelled && speechStartedAt === 0) speechStartedAt = Date.now();
				}, 350);
				speakCurrentSegment();
			};
			if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
				try {
					window.speechSynthesis.cancel();
				} catch {}
				speakDelayTimer = window.setTimeout(triggerSpeak, 24);
			} else triggerSpeak();
		});
	};
	const playNeuralVoiceChunk = async (chunk, sessionRunToken) => {
		if (typeof Audio === "undefined" || typeof URL === "undefined" || !URL.createObjectURL) return "fallback_device";
		const textToSpeak = getChunkSpokenText(chunk);
		const abortController = new AbortController();
		let settled = false;
		let objectUrl = null;
		let localAudio = null;
		const cleanupAudio = () => {
			if (progressIntervalId !== null && typeof window !== "undefined") {
				window.clearInterval(progressIntervalId);
				progressIntervalId = null;
			}
			if (localAudio) {
				try {
					localAudio.onended = null;
					localAudio.onerror = null;
					localAudio.pause();
					localAudio.src = "";
				} catch {}
				if (activeAudioEl === localAudio) activeAudioEl = null;
				localAudio = null;
			}
			if (objectUrl) {
				try {
					URL.revokeObjectURL(objectUrl);
				} catch {}
				objectUrl = null;
			}
		};
		activeChunkAbort = () => {
			settled = true;
			sessionRunToken.cancelled = true;
			abortController.abort();
			cleanupAudio();
		};
		emitStatus("loading", "neural", chunk.startWordIndex, neuralFallbackNotice);
		let clip;
		try {
			clip = await fetchOrLoadNeuralTtsWav({
				text: textToSpeak,
				voice: currentPrefs.neuralVoice,
				isHeading: chunk.isHeading === true,
				signal: abortController.signal
			});
		} catch {
			if (settled || sessionRunToken.cancelled || destroyed) {
				cleanupAudio();
				return "cancelled";
			}
			cleanupAudio();
			return "fallback_device";
		}
		if (settled || sessionRunToken.cancelled || destroyed) {
			cleanupAudio();
			return "cancelled";
		}
		return new Promise((resolve) => {
			const finish = (res) => {
				if (settled) return;
				settled = true;
				cleanupAudio();
				resolve(res);
			};
			activeChunkAbort = () => {
				sessionRunToken.cancelled = true;
				abortController.abort();
				finish("cancelled");
			};
			try {
				objectUrl = URL.createObjectURL(clip.blob);
				const audio = new Audio(objectUrl);
				localAudio = audio;
				activeAudioEl = audio;
				audio.playbackRate = clampSpeechRate(currentPrefs.rate);
				if ("preservesPitch" in audio) audio.preservesPitch = true;
				const estMs = estimateUtteranceDurationMs(textToSpeak, currentPrefs.rate, 1);
				activeChunkStartedAtMs = Date.now();
				emitStatus("playing", "neural", lastWordIdx ?? chunk.startWordIndex, neuralFallbackNotice);
				const displayWords = chunk.displayText.trim().split(/\s+/).filter(Boolean);
				let timingWindows = chunk.wordWeights && chunk.wordWeights.length > 0 ? buildWordTimingWindows(chunk.wordWeights.map((entry, idx) => {
					const tok = displayWords[idx];
					const weighted = tok ? estimateWordSpokenWeight(tok) : entry.weight;
					return {
						wordIndex: entry.wordIndex,
						weight: weighted
					};
				})) : [];
				if (timingWindows.length > 1 && typeof clip.blob.arrayBuffer === "function") clip.blob.arrayBuffer().then((buf) => {
					if (settled || sessionRunToken.cancelled) return;
					const decoded = computeWavEnergyEnvelope(new Uint8Array(buf), 20);
					if (decoded && decoded.envelope.length >= 8) timingWindows = refineWordTimingWindowsWithEnvelope(timingWindows, decoded.envelope);
				}).catch(() => {});
				const syncAudioWords = () => {
					if (settled || sessionRunToken.cancelled || !localAudio) return;
					const dur = Number.isFinite(localAudio.duration) && localAudio.duration > 0 ? localAudio.duration : estMs / 1e3;
					const ratio = Math.max(0, Math.min(.99, localAudio.currentTime / Math.max(.15, dur)));
					const wordIdx = timingWindows.length > 0 ? resolveWordIndexFromTimingWindows(timingWindows, ratio) ?? resolveChunkWordIndexAtProgress(chunk, ratio) : resolveChunkWordIndexAtProgress(chunk, ratio);
					if (wordIdx !== lastWordIdx) {
						lastWordIdx = wordIdx;
						callbacks.onWordChange?.(chunk.pageNumber, wordIdx);
						emitStatus("playing", "neural", wordIdx, neuralFallbackNotice);
					}
				};
				if (typeof window !== "undefined") progressIntervalId = window.setInterval(syncAudioWords, 60);
				audio.onended = () => {
					if (!settled && !sessionRunToken.cancelled) {
						lastWordIdx = chunk.endWordIndex;
						callbacks.onWordChange?.(chunk.pageNumber, chunk.endWordIndex);
						finish("completed");
					} else finish("cancelled");
				};
				audio.onerror = () => {
					finish(sessionRunToken.cancelled ? "cancelled" : "fallback_device");
				};
				const playResult = audio.play();
				if (playResult && typeof playResult.catch === "function") playResult.catch(() => {
					finish(sessionRunToken.cancelled ? "cancelled" : "fallback_device");
				});
			} catch {
				finish("fallback_device");
			}
		});
	};
	const waitNaturalBreathPause = (pauseMs, generation) => {
		if (!currentPrefs.naturalPauses || !pauseMs || pauseMs <= 0) return Promise.resolve();
		const scaledMs = Math.min(520, Math.max(90, Math.round(pauseMs / Math.max(.75, Math.min(1.5, currentPrefs.rate)))));
		return new Promise((resolve) => {
			let timerId = null;
			const done = () => {
				if (timerId !== null && typeof window !== "undefined") {
					window.clearTimeout(timerId);
					timerId = null;
				}
				if (activePauseAbort === done) activePauseAbort = null;
				resolve();
			};
			activePauseAbort = done;
			if (typeof window !== "undefined") timerId = window.setTimeout(done, scaledMs);
			else setTimeout(done, scaledMs);
			if (destroyed || paused || generation !== loopGeneration) done();
		});
	};
	const runChunkLoop = async () => {
		const myGeneration = ++loopGeneration;
		while (!destroyed && !paused && myGeneration === loopGeneration && currentIdx < chunks.length) {
			const baseChunk = chunks[currentIdx];
			const sliceFromWord = pendingSliceWordIdx;
			pendingSliceWordIdx = null;
			const slicedOrBase = sliceFromWord !== null ? sliceSpeechChunkFromWord(baseChunk, sliceFromWord, {
				expandClinicalNotation: currentPrefs.expandClinicalNotation,
				cleanNarration: currentPrefs.cleanNarration,
				customRules: currentPrefs.customPronunciations,
				bookAbbreviations: currentBookAbbreviations
			}) ?? baseChunk : baseChunk;
			const effectiveChunk = notationDirty && slicedOrBase.displayText && slicedOrBase.blockKind !== "table" && slicedOrBase.blockKind !== "figure" ? {
				...slicedOrBase,
				spokenText: normalizationCache.getOrNormalize(slicedOrBase)
			} : slicedOrBase;
			const runToken = { cancelled: false };
			const prevIdx = currentIdx;
			let activeSource = resolveEffectiveSource();
			syncMediaTransport(true);
			lastWordIdx = effectiveChunk.startWordIndex;
			callbacks.onChunkStart?.(effectiveChunk, activeSource);
			callbacks.onWordChange?.(effectiveChunk.pageNumber, effectiveChunk.startWordIndex);
			emitStatus("playing", activeSource, effectiveChunk.startWordIndex, neuralFallbackNotice);
			emitGlobalPlaybackSnapshot("playing");
			const nextChunk1 = chunks[prevIdx + 1];
			const nextChunk2 = chunks[prevIdx + 2];
			if (nextChunk1 || nextChunk2) queueMicrotask(() => {
				if (destroyed || myGeneration !== loopGeneration) return;
				if (nextChunk1) normalizationCache.prefetch(nextChunk1);
				if (nextChunk2) normalizationCache.prefetch(nextChunk2);
				if (resolveEffectiveSource() === "neural") {
					if (nextChunk1) prefetchNeuralTtsClip({
						text: getChunkSpokenText(nextChunk1),
						voice: currentPrefs.neuralVoice,
						isHeading: nextChunk1.isHeading === true
					});
					if (nextChunk2) prefetchNeuralTtsClip({
						text: getChunkSpokenText(nextChunk2),
						voice: currentPrefs.neuralVoice,
						isHeading: nextChunk2.isHeading === true
					});
				}
			});
			let outcome;
			if (activeSource === "neural") {
				const neuralOutcome = await playNeuralVoiceChunk(effectiveChunk, runToken);
				if (neuralOutcome === "fallback_device" && !destroyed && !paused && myGeneration === loopGeneration) {
					sessionForceDevice = true;
					neuralFallbackNotice = "Neural voice offline — using on-device voice";
					activeSource = "device";
					callbacks.onChunkStart?.(effectiveChunk, "device");
					emitStatus("playing", "device", lastWordIdx ?? effectiveChunk.startWordIndex, neuralFallbackNotice);
					outcome = await playDeviceVoiceChunk(effectiveChunk, runToken);
				} else if (neuralOutcome === "fallback_device") outcome = "cancelled";
				else outcome = neuralOutcome;
			} else outcome = await playDeviceVoiceChunk(effectiveChunk, runToken);
			if (outcome === "unavailable") {
				destroySession();
				return;
			}
			if (destroyed || paused || myGeneration !== loopGeneration || outcome === "cancelled") break;
			if (currentIdx === prevIdx) {
				if (currentIdx + 1 < chunks.length) {
					await waitNaturalBreathPause(effectiveChunk.pauseAfterMs, myGeneration);
					if (destroyed || paused || myGeneration !== loopGeneration) break;
				}
				currentIdx += 1;
			}
		}
		if (!destroyed && !paused && myGeneration === loopGeneration && currentIdx >= chunks.length) {
			if (activeGlobalOwnerId === sessionOwnerId) {
				activeGlobalOwnerId = 0;
				publishGlobalSpeechState(IDLE_GLOBAL_SPEECH_SNAPSHOT);
			}
			callbacks.onSequenceComplete?.();
		}
	};
	if (isAndroidNativeTtsSupported()) subscribeNativeTtsEvents({ onMediaAction: ({ action }) => {
		if (destroyed) return;
		if (action === "pause") pause();
		else if (action === "play") resume();
		else if (action === "stop") destroySession();
		else if (action === "prev") {
			if (currentIdx > 0) jumpToChunk(currentIdx - 1);
			else callbacks.onRequestPrevTrack?.();
		} else if (action === "next") {
			if (currentIdx + 1 < chunks.length) jumpToChunk(currentIdx + 1);
			else callbacks.onRequestNextTrack?.();
		}
	} }).then((unsub) => {
		if (destroyed) unsub();
		else nativeUnsub = unsub;
	});
	const pause = () => {
		if (destroyed || paused) return;
		paused = true;
		pausedWordIdx = lastWordIdx;
		cleanupCurrentPlayback();
		syncMediaTransport(false);
		emitStatus("paused", resolveEffectiveSource(), lastWordIdx, neuralFallbackNotice);
		emitGlobalPlaybackSnapshot("paused");
	};
	const resume = () => {
		if (destroyed || !paused) return;
		paused = false;
		pendingSliceWordIdx = pausedWordIdx;
		pausedWordIdx = null;
		syncMediaTransport(true);
		runChunkLoop();
	};
	const jumpToChunk = (targetChunkIndex) => {
		if (destroyed || chunks.length === 0) return;
		currentIdx = Math.max(0, Math.min(chunks.length - 1, targetChunkIndex));
		pendingSliceWordIdx = null;
		pausedWordIdx = null;
		cleanupCurrentPlayback();
		if (paused) paused = false;
		runChunkLoop();
	};
	const jumpToWord = (targetWordIndex) => {
		if (destroyed || chunks.length === 0) return false;
		let targetChunkIdx = chunks.findIndex((c) => targetWordIndex >= c.startWordIndex && targetWordIndex <= c.endWordIndex);
		if (targetChunkIdx < 0) targetChunkIdx = chunks.findIndex((c) => c.endWordIndex >= targetWordIndex);
		if (targetChunkIdx < 0) return false;
		const targetChunk = chunks[targetChunkIdx];
		currentIdx = targetChunkIdx;
		lastWordIdx = targetWordIndex;
		const activeSrc = resolveEffectiveSource();
		if (paused) {
			pausedWordIdx = targetWordIndex;
			pendingSliceWordIdx = targetWordIndex;
			callbacks.onChunkStart?.(targetChunk, activeSrc);
			callbacks.onWordChange?.(targetChunk.pageNumber, targetWordIndex);
			emitStatus("paused", activeSrc, targetWordIndex, neuralFallbackNotice);
			return true;
		}
		pausedWordIdx = null;
		pendingSliceWordIdx = targetWordIndex;
		cleanupCurrentPlayback();
		runChunkLoop();
		return true;
	};
	const rewindSeconds = (seconds = 10) => {
		if (destroyed || chunks.length === 0) return;
		const safeSec = Math.max(2, Math.min(60, Number.isFinite(seconds) ? seconds : 10));
		if (activeAudioEl && !paused) {
			const mediaDelta = safeSec * Math.max(.5, currentPrefs.rate);
			if (activeAudioEl.currentTime > mediaDelta + .35) {
				activeAudioEl.currentTime = Math.max(0, activeAudioEl.currentTime - mediaDelta);
				const dur = Number.isFinite(activeAudioEl.duration) && activeAudioEl.duration > 0 ? activeAudioEl.duration : 1;
				const ratio = Math.max(0, Math.min(.99, activeAudioEl.currentTime / dur));
				const chunk = chunks[currentIdx];
				if (chunk) {
					const wordIdx = resolveChunkWordIndexAtProgress(chunk, ratio);
					lastWordIdx = wordIdx;
					callbacks.onWordChange?.(chunk.pageNumber, wordIdx);
					emitStatus("playing", "neural", wordIdx, neuralFallbackNotice);
				}
				return;
			}
		}
		const activeElapsedMs = activeChunkStartedAtMs > 0 ? Math.max(0, Date.now() - activeChunkStartedAtMs) : 0;
		if (activeElapsedMs > safeSec * 1e3 + 1800 && chunks[currentIdx]) {
			const curChunk = chunks[currentIdx];
			const curEstMs = estimateUtteranceDurationMs(getChunkSpokenText(curChunk), currentPrefs.rate, observedDeviceRateScale);
			const wordIdx = resolveChunkWordIndexAtProgress(curChunk, Math.max(0, Math.min(.9, (activeElapsedMs - safeSec * 1e3) / Math.max(1e3, curEstMs))));
			jumpToWord(wordIdx);
			return;
		}
		if (currentIdx === 0 && activeElapsedMs < 1400 && callbacks.onRequestPrevTrack) {
			callbacks.onRequestPrevTrack();
			return;
		}
		let remainingBackMs = Math.max(0, safeSec * 1e3 - activeElapsedMs);
		let targetIdx = currentIdx;
		while (targetIdx > 0 && remainingBackMs > 0) {
			targetIdx -= 1;
			const candidate = chunks[targetIdx];
			const candidateMs = estimateUtteranceDurationMs(getChunkSpokenText(candidate), currentPrefs.rate, observedDeviceRateScale) + (currentPrefs.naturalPauses ? candidate.pauseAfterMs ?? 0 : 0);
			remainingBackMs -= candidateMs;
		}
		jumpToChunk(targetIdx);
	};
	const updatePreferences = (nextPrefs, nextBookAbbreviations) => {
		const prevPrefs = currentPrefs;
		const resolvedBookAbbrs = nextBookAbbreviations ?? currentBookAbbreviations;
		const rateChanged = Math.abs(nextPrefs.rate - prevPrefs.rate) > .001;
		const pitchChanged = Math.abs(nextPrefs.pitch - prevPrefs.pitch) > .001;
		const voiceChanged = nextPrefs.voiceId !== prevPrefs.voiceId;
		const engineChanged = nextPrefs.androidEnginePackage !== prevPrefs.androidEnginePackage;
		if (engineChanged || voiceChanged) androidBidiVoiceCache = null;
		const providerChanged = nextPrefs.voiceProvider !== prevPrefs.voiceProvider || nextPrefs.neuralVoice !== prevPrefs.neuralVoice;
		const notationChanged = nextPrefs.expandClinicalNotation !== prevPrefs.expandClinicalNotation || nextPrefs.cleanNarration !== prevPrefs.cleanNarration || JSON.stringify(nextPrefs.customPronunciations) !== JSON.stringify(prevPrefs.customPronunciations) || nextBookAbbreviations !== void 0 && JSON.stringify(resolvedBookAbbrs) !== JSON.stringify(currentBookAbbreviations);
		if (providerChanged) {
			sessionForceDevice = false;
			neuralFallbackNotice = void 0;
		}
		if (notationChanged) {
			notationDirty = true;
			normalizationCache.invalidate();
		}
		currentPrefs = nextPrefs;
		if (nextBookAbbreviations !== void 0) currentBookAbbreviations = nextBookAbbreviations;
		if (activeAudioEl && !destroyed && !paused && rateChanged && !pitchChanged && !voiceChanged && !engineChanged && !providerChanged && !notationChanged) {
			activeAudioEl.playbackRate = clampSpeechRate(nextPrefs.rate);
			return;
		}
		if (!destroyed && !paused && (rateChanged || pitchChanged || voiceChanged || engineChanged || providerChanged || notationChanged)) {
			const resumeWord = lastWordIdx ?? chunks[currentIdx]?.startWordIndex ?? null;
			cleanupCurrentPlayback();
			pendingSliceWordIdx = resumeWord;
			runChunkLoop();
		}
	};
	const updateMediaContext = (meta) => {
		currentMedia = meta;
		if (!paused && !destroyed) {
			syncMediaTransport(true);
			emitGlobalPlaybackSnapshot("playing");
		} else if (!destroyed) emitGlobalPlaybackSnapshot("paused");
	};
	if (chunks.length === 0) callbacks.onSequenceComplete?.();
	else runChunkLoop();
	return {
		pause,
		resume,
		stop: destroySession,
		jumpToChunk,
		jumpToWord,
		rewindSeconds,
		updatePreferences,
		updateMediaContext
	};
}
var MAX_PASSAGE_SEGMENT_CHARS = 240;
/**
* Splits arbitrary clinical prose (including long bullet lists or tables without periods)
* into sentence- or clause-bounded chunks within the TTS engine's length budget.
*/
function splitTextIntoSpeechSegments(rawText, maxChars = MAX_PASSAGE_SEGMENT_CHARS) {
	const cleaned = rawText.replace(/\u00A0/g, " ").replace(/\r?\n+/g, "\n").trim();
	if (!cleaned) return [];
	const paragraphLines = cleaned.split("\n").map((line) => line.replace(/\s+/g, " ").trim()).filter(Boolean);
	const sentenceUnits = [];
	for (const line of paragraphLines) {
		const tokens = line.split(/\s+/).filter(Boolean);
		let currentSentence = [];
		for (let i = 0; i < tokens.length; i++) {
			const tok = tokens[i];
			currentSentence.push(tok);
			if (isSentenceTerminalToken(tok, i > 0 ? tokens[i - 1] : void 0, i + 1 < tokens.length ? tokens[i + 1] : void 0)) {
				sentenceUnits.push(currentSentence.join(" "));
				currentSentence = [];
			}
		}
		if (currentSentence.length > 0) sentenceUnits.push(currentSentence.join(" "));
	}
	const out = [];
	for (const unit of sentenceUnits) {
		if (unit.length <= maxChars) {
			out.push(unit);
			continue;
		}
		const clauses = unit.split(new RegExp("(?<=[,;:])\\s+", "")).map((c) => c.trim()).filter(Boolean);
		let bucket = "";
		for (const clause of clauses) {
			if (clause.length > maxChars) {
				if (bucket) {
					out.push(bucket);
					bucket = "";
				}
				const words = clause.split(/\s+/);
				let wordBucket = "";
				for (const word of words) if (!wordBucket) wordBucket = word;
				else if (wordBucket.length + 1 + word.length <= maxChars) wordBucket += ` ${word}`;
				else {
					out.push(wordBucket);
					wordBucket = word;
				}
				if (wordBucket) out.push(wordBucket);
				continue;
			}
			if (!bucket) bucket = clause;
			else if (bucket.length + 1 + clause.length <= maxChars) bucket += ` ${clause}`;
			else {
				out.push(bucket);
				bucket = clause;
			}
		}
		if (bucket) out.push(bucket);
	}
	return out;
}
/**
* Convenience helper for single-passage or flashcard read-aloud (`Listen` button).
*/
function speakClinicalPassage(params) {
	const rawSentences = splitTextIntoSpeechSegments(stripMarkdownForSpeech(params.text));
	const chunks = [];
	for (let i = 0; i < rawSentences.length; i++) {
		const raw = rawSentences[i];
		const spoken = normalizeClinicalTextForSpeech(raw, {
			expandClinicalNotation: params.prefs.expandClinicalNotation,
			customRules: params.prefs.customPronunciations,
			bookAbbreviations: params.bookAbbreviations,
			maskCloze: params.maskCloze
		});
		if (!spoken) continue;
		const maskedRaw = params.maskCloze ? raw.replace(/\{\{c\d+::([^:}]+)(?:::([^}]+))?\}\}/gi, (_full, _ans, hint) => hint ? `, blank (${String(hint).trim()}), ` : ", blank, ") : raw.replace(/\{\{c\d+::([^:}]+)(?:::[^}]+)?\}\}/gi, "$1");
		chunks.push({
			chunkIndex: chunks.length,
			pageNumber: params.pageNumber ?? 1,
			displayText: maskedRaw,
			spokenText: spoken,
			startWordIndex: chunks.length,
			endWordIndex: chunks.length,
			wordWeights: [{
				wordIndex: chunks.length,
				weight: Math.max(1, spoken.length)
			}]
		});
	}
	if (chunks.length === 0) {
		params.onComplete?.();
		return {
			pause: () => {},
			resume: () => {},
			stop: () => {},
			jumpToChunk: () => {},
			jumpToWord: () => false,
			rewindSeconds: () => {},
			updatePreferences: () => {},
			updateMediaContext: () => {}
		};
	}
	return startHybridSpeechSession({
		chunks,
		prefs: params.prefs,
		bookAbbreviations: params.bookAbbreviations,
		mediaContext: params.mediaContext,
		callbacks: {
			onStatusChange: params.onStatusChange,
			onSpeechUnavailable: (info) => {
				params.onSpeechUnavailable?.(info);
				params.onComplete?.();
			},
			onSequenceComplete: () => {
				stopAllActiveVadeSpeech();
				params.onComplete?.();
			}
		}
	});
}
export { startHybridSpeechSession as a, subscribeGlobalSpeechState as c, getNeuralAudioCacheStats as d, buildPageSpeechChunks as f, speakClinicalPassage as i, checkNeuralTtsServerConfigured as l, getGlobalSpeechStateSnapshot as n, stopAllActiveVadeSpeech as o, normalizeClinicalTextForSpeech as p, openAndroidTtsSettings as r, subscribeDeviceVoicesChanged as s, getDeviceSpeechCapabilities as t, clearNeuralAudioCache as u };
