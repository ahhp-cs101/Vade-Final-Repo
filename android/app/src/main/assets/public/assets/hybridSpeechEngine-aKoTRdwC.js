import { m as isPacerBodyWord } from "./bionicReading-BHPj6982.js";
import { D as Capacitor, O as registerPlugin } from "./nativeSafBridge-B5t_AfQo.js";
import { c as stripMarkdownForSpeech } from "./markdownEngine-CBgClRbe.js";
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
/**
* Normalizes clinical text into natural spoken prose using Vade's 4-tier
* deterministic pipeline (user custom rules -> book abbreviations -> structural grammar -> built-in lexicon).
*/
function normalizeClinicalTextForSpeech(rawText, options = {}) {
	if (!rawText) return "";
	const { expandClinicalNotation = true, customRules = [], bookAbbreviations = [], maskCloze = false } = options;
	let text = normalizeClozeForSpeech(rawText, maskCloze).replace(/\u00A0/g, " ").replace(/\s+/g, " ").trim();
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
var SENTENCE_TERMINATOR_RE = /[.!?]["')\]]*$/;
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
	if (/[!?]$/.test(withoutClose)) return true;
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
function computeChunkWordWeights(bucket, options) {
	return bucket.map((b, idx) => {
		const prevText = idx > 0 ? bucket[idx - 1].text : "";
		const nextText = idx + 1 < bucket.length ? bucket[idx + 1].text : void 0;
		const normalizedWord = normalizeTokenWithContext(b.text, prevText, options);
		const durationText = normalizedWord.replace(/\d+(?:,\d{3})*(?:\.\d+)?/g, (numStr) => "x".repeat(estimateNumberSpokenChars(numStr)));
		const punctBonus = isSentenceTerminalToken(b.text, prevText, nextText) ? 5 : /[,;:—–]$/.test(b.text) ? 2.5 : 0;
		return {
			wordIndex: b.wordIndex,
			weight: Math.max(1, durationText.length + punctBonus),
			charWeight: Math.max(1, normalizedWord.length + 1)
		};
	});
}
/**
* Groups page body word tokens into natural sentence-bounded chunks and computes
* each original token's relative spoken character weight for Word Glow alignment.
*/
function buildPageSpeechChunks(pageNumber, tokens, options = {}, startFromWordIndex = 0) {
	if (!tokens || tokens.length === 0) return [];
	const bodyEntries = [];
	const safeStart = Math.max(0, startFromWordIndex);
	for (let i = safeStart; i < tokens.length; i++) if (isPacerBodyWord(tokens[i])) bodyEntries.push({
		wordIndex: i,
		text: tokens[i].text.trim()
	});
	if (bodyEntries.length === 0) return [];
	const chunks = [];
	let bucket = [];
	let bucketChars = 0;
	const flushBucket = () => {
		if (bucket.length === 0) return;
		const wordTexts = bucket.map((b) => b.text);
		const rawJoined = wordTexts.join(" ");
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
			startWordIndex: bucket[0].wordIndex,
			endWordIndex: bucket[bucket.length - 1].wordIndex,
			wordWeights,
			wordTexts
		});
		bucket = [];
		bucketChars = 0;
	};
	for (let i = 0; i < bodyEntries.length; i++) {
		const entry = bodyEntries[i];
		const prevEntry = i > 0 ? bodyEntries[i - 1] : void 0;
		const nextEntry = i + 1 < bodyEntries.length ? bodyEntries[i + 1] : void 0;
		bucket.push(entry);
		bucketChars += entry.text.length + 1;
		const hitSentenceEnd = isSentenceTerminalToken(entry.text, prevEntry?.text, nextEntry?.text);
		const isSoftBreak = (bucket.length >= MAX_WORDS_PER_TTS_CHUNK || bucketChars >= MAX_CHARS_PER_TTS_CHUNK) && (/[,;:—–]$/.test(entry.text) || bucket.length >= 38);
		if (hitSentenceEnd || isSoftBreak || bucketChars >= 300) flushBucket();
	}
	flushBucket();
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
	if (remainingWeights.length === 0 || remainingTexts.length === 0) return null;
	const displayText = remainingTexts.join(" ");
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
		wordTexts: remainingTexts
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
	}).replace(/[\s,.;:!?()[\]"'—–-]+/g, "").length;
	const clausePauses = (text.match(/[,;:—–]/g) ?? []).length;
	const sentencePauses = (text.match(/[.!?]/g) ?? []).length;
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
	let nativeSessionStarted = false;
	let nativeUnsub = null;
	let lastWordIdx = null;
	let pausedWordIdx = null;
	let pendingSliceWordIdx = null;
	let observedDeviceRateScale = 1;
	let notationDirty = false;
	const sessionOwnerId = ++activeSessionIdCounter;
	activeGlobalOwnerId = sessionOwnerId;
	const normalizationCache = createSpeechNormalizationCache(() => ({
		expandClinicalNotation: currentPrefs.expandClinicalNotation,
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
		if (activeChunkAbort) {
			const fn = activeChunkAbort;
			activeChunkAbort = null;
			fn();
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
		const textToSpeak = normalizationCache.getOrNormalize(chunk);
		const baseDurationAtCurrentRate = estimateUtteranceDurationMs(textToSpeak, currentPrefs.rate, 1);
		const estDurationMs = estimateUtteranceDurationMs(textToSpeak, currentPrefs.rate, observedDeviceRateScale);
		const recordCompletedDuration = (startedAtMs) => {
			if (startedAtMs <= 0 || sessionRunToken.cancelled) return;
			const actualMs = Date.now() - startedAtMs;
			if (actualMs >= 650 && baseDurationAtCurrentRate >= 650) {
				const measured = Math.max(.65, Math.min(1.6, actualMs / baseDurationAtCurrentRate));
				observedDeviceRateScale = observedDeviceRateScale * .65 + measured * .35;
			}
		};
		if (isAndroidNativeTtsSupported()) return new Promise((resolve) => {
			const uttId = `vade_utt_${Date.now()}_${chunk.chunkIndex}`;
			let speechStartedAt = 0;
			let lastProgressAt = 0;
			let lastProgressChar = -1;
			let progressCount = 0;
			let hasReliableProgress = false;
			let settled = false;
			let startFallbackTimer = null;
			const finish = (res) => {
				if (settled) return;
				settled = true;
				if (startFallbackTimer !== null && typeof window !== "undefined") {
					window.clearTimeout(startFallbackTimer);
					startFallbackTimer = null;
				}
				if (progressIntervalId !== null && typeof window !== "undefined") {
					window.clearInterval(progressIntervalId);
					progressIntervalId = null;
				}
				resolve(res);
			};
			activeChunkAbort = () => finish("cancelled");
			let unsubLocal = null;
			subscribeNativeTtsEvents({
				onProgress: (ev) => {
					if (sessionRunToken.cancelled || ev.utteranceId !== uttId || settled) return;
					const now = Date.now();
					if (speechStartedAt === 0) speechStartedAt = now;
					if (ev.startChar > lastProgressChar) lastProgressChar = ev.startChar;
					progressCount += 1;
					lastProgressAt = now;
					if (ev.startChar > 0 || progressCount >= 2) hasReliableProgress = true;
					const wordIdx = resolveChunkWordIndexAtCharOffset(chunk, ev.startChar, textToSpeak.length);
					if (wordIdx !== lastWordIdx) {
						lastWordIdx = wordIdx;
						callbacks.onWordChange?.(chunk.pageNumber, wordIdx);
						emitStatus("playing", "device", wordIdx);
					}
				},
				onDone: (ev) => {
					if (ev.utteranceId !== uttId) return;
					unsubLocal?.();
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
					recordCompletedDuration(speechStartedAt);
					finish("completed");
				}
			}).then((unsub) => {
				unsubLocal = unsub;
				if (settled || sessionRunToken.cancelled) unsub();
			});
			if (typeof window !== "undefined") progressIntervalId = window.setInterval(() => {
				if (sessionRunToken.cancelled || settled || speechStartedAt === 0) return;
				const watchdogMs = Math.max(650, Math.round(900 / Math.max(.5, currentPrefs.rate)));
				if (hasReliableProgress && Date.now() - lastProgressAt < watchdogMs) return;
				const elapsed = Date.now() - speechStartedAt;
				const wordIdx = resolveChunkWordIndexAtProgress(chunk, Math.min(.96, elapsed / estDurationMs));
				if (wordIdx !== lastWordIdx) {
					lastWordIdx = wordIdx;
					callbacks.onWordChange?.(chunk.pageNumber, wordIdx);
					emitStatus("playing", "device", wordIdx);
				}
			}, 70);
			nativeTtsSpeak({
				utteranceId: uttId,
				text: textToSpeak,
				rate: currentPrefs.rate,
				pitch: currentPrefs.pitch,
				voiceId: currentPrefs.voiceId,
				enginePackage: currentPrefs.androidEnginePackage,
				title: currentMedia.title,
				subtitle: currentMedia.subtitle
			}).then((speakResult) => {
				if (!speakResult.started && !settled) {
					unsubLocal?.();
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
			const utterance = new SpeechSynthesisUtterance(textToSpeak);
			utterance.rate = currentPrefs.rate;
			utterance.pitch = currentPrefs.pitch;
			try {
				const availableVoices = window.speechSynthesis.getVoices?.() ?? [];
				const navLang = typeof navigator !== "undefined" ? navigator.language : "en-US";
				const picked = resolveWebSpeechVoiceAndLang(availableVoices, currentPrefs.voiceId, navLang);
				if (picked.voice) utterance.voice = picked.voice;
				utterance.lang = picked.lang;
			} catch {}
			let speechStartedAt = 0;
			let boundaryCount = 0;
			let lastBoundaryChar = -1;
			let lastBoundaryAt = 0;
			let hasReliableBoundary = false;
			let settled = false;
			let speakDelayTimer = null;
			let startFallbackTimer = null;
			const finish = (res) => {
				if (settled) return;
				settled = true;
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
			utterance.onstart = () => {
				if (!sessionRunToken.cancelled && !settled) speechStartedAt = Date.now();
			};
			utterance.onboundary = (event) => {
				if (sessionRunToken.cancelled || settled) return;
				if (event.name && event.name !== "word") return;
				const charIdx = typeof event.charIndex === "number" ? event.charIndex : 0;
				const now = Date.now();
				if (speechStartedAt === 0) speechStartedAt = now;
				if (charIdx > lastBoundaryChar) lastBoundaryChar = charIdx;
				boundaryCount += 1;
				lastBoundaryAt = now;
				if (charIdx > 0 || boundaryCount >= 2) hasReliableBoundary = true;
				const wordIdx = resolveChunkWordIndexAtCharOffset(chunk, charIdx, textToSpeak.length);
				if (wordIdx !== lastWordIdx) {
					lastWordIdx = wordIdx;
					callbacks.onWordChange?.(chunk.pageNumber, wordIdx);
					emitStatus("playing", "device", wordIdx);
				}
			};
			utterance.onend = () => {
				if (!sessionRunToken.cancelled) recordCompletedDuration(speechStartedAt);
				finish(sessionRunToken.cancelled ? "cancelled" : "completed");
			};
			utterance.onerror = () => {
				finish(sessionRunToken.cancelled ? "cancelled" : "completed");
			};
			progressIntervalId = window.setInterval(() => {
				if (sessionRunToken.cancelled || settled || speechStartedAt === 0) return;
				const watchdogMs = Math.max(650, Math.round(900 / Math.max(.5, currentPrefs.rate)));
				if (hasReliableBoundary && Date.now() - lastBoundaryAt < watchdogMs) return;
				const elapsed = Date.now() - speechStartedAt;
				const wordIdx = resolveChunkWordIndexAtProgress(chunk, Math.min(.96, elapsed / estDurationMs));
				if (wordIdx !== lastWordIdx) {
					lastWordIdx = wordIdx;
					callbacks.onWordChange?.(chunk.pageNumber, wordIdx);
					emitStatus("playing", "device", wordIdx);
				}
			}, 70);
			const triggerSpeak = () => {
				if (sessionRunToken.cancelled || settled) return;
				startFallbackTimer = window.setTimeout(() => {
					if (!settled && !sessionRunToken.cancelled && speechStartedAt === 0) speechStartedAt = Date.now();
				}, 350);
				try {
					window.speechSynthesis.speak(utterance);
				} catch {
					finish("completed");
				}
			};
			if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
				try {
					window.speechSynthesis.cancel();
				} catch {}
				speakDelayTimer = window.setTimeout(triggerSpeak, 24);
			} else triggerSpeak();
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
				customRules: currentPrefs.customPronunciations,
				bookAbbreviations: currentBookAbbreviations
			}) ?? baseChunk : baseChunk;
			const effectiveChunk = notationDirty && slicedOrBase.displayText ? {
				...slicedOrBase,
				spokenText: normalizationCache.getOrNormalize(slicedOrBase)
			} : slicedOrBase;
			const runToken = { cancelled: false };
			const prevIdx = currentIdx;
			syncMediaTransport(true);
			lastWordIdx = effectiveChunk.startWordIndex;
			callbacks.onChunkStart?.(effectiveChunk, "device");
			callbacks.onWordChange?.(effectiveChunk.pageNumber, effectiveChunk.startWordIndex);
			emitStatus("playing", "device", effectiveChunk.startWordIndex);
			emitGlobalPlaybackSnapshot("playing");
			const nextChunkForLookahead = chunks[prevIdx + 1];
			if (nextChunkForLookahead) queueMicrotask(() => {
				if (!destroyed && myGeneration === loopGeneration) normalizationCache.prefetch(nextChunkForLookahead);
			});
			const outcome = await playDeviceVoiceChunk(effectiveChunk, runToken);
			if (outcome === "unavailable") {
				destroySession();
				return;
			}
			if (destroyed || paused || myGeneration !== loopGeneration || outcome === "cancelled") break;
			if (currentIdx === prevIdx) currentIdx += 1;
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
		emitStatus("paused", "device", lastWordIdx);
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
		if (paused) {
			pausedWordIdx = targetWordIndex;
			pendingSliceWordIdx = targetWordIndex;
			callbacks.onChunkStart?.(targetChunk, "device");
			callbacks.onWordChange?.(targetChunk.pageNumber, targetWordIndex);
			emitStatus("paused", "device", targetWordIndex);
			return true;
		}
		pausedWordIdx = null;
		pendingSliceWordIdx = targetWordIndex;
		cleanupCurrentPlayback();
		runChunkLoop();
		return true;
	};
	const updatePreferences = (nextPrefs, nextBookAbbreviations) => {
		const prevPrefs = currentPrefs;
		const resolvedBookAbbrs = nextBookAbbreviations ?? currentBookAbbreviations;
		const rateChanged = Math.abs(nextPrefs.rate - prevPrefs.rate) > .001;
		const pitchChanged = Math.abs(nextPrefs.pitch - prevPrefs.pitch) > .001;
		const voiceChanged = nextPrefs.voiceId !== prevPrefs.voiceId;
		const engineChanged = nextPrefs.androidEnginePackage !== prevPrefs.androidEnginePackage;
		const notationChanged = nextPrefs.expandClinicalNotation !== prevPrefs.expandClinicalNotation || JSON.stringify(nextPrefs.customPronunciations) !== JSON.stringify(prevPrefs.customPronunciations) || nextBookAbbreviations !== void 0 && JSON.stringify(resolvedBookAbbrs) !== JSON.stringify(currentBookAbbreviations);
		if (notationChanged) {
			notationDirty = true;
			normalizationCache.invalidate();
		}
		currentPrefs = nextPrefs;
		if (nextBookAbbreviations !== void 0) currentBookAbbreviations = nextBookAbbreviations;
		if (!destroyed && !paused && (rateChanged || pitchChanged || voiceChanged || engineChanged || notationChanged)) {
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
export { startHybridSpeechSession as a, subscribeGlobalSpeechState as c, speakClinicalPassage as i, buildPageSpeechChunks as l, getGlobalSpeechStateSnapshot as n, stopAllActiveVadeSpeech as o, openAndroidTtsSettings as r, subscribeDeviceVoicesChanged as s, getDeviceSpeechCapabilities as t, normalizeClinicalTextForSpeech as u };
