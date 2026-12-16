import { r as tokenizeForSearchIndex } from "./textTokenizer-Bkxjzhsw.js";
// src/lib/smartClozeEngine.ts
var DOSE_SPAN_RX = /\b\d+(?:\.\d+)?(?:\s*[–-]\s*\d+(?:\.\d+)?)?\s*(?:mg\/kg\/(?:min|hr|h)|mcg\/kg\/(?:min|hr|h)|µg\/kg\/(?:min|hr|h)|ug\/kg\/(?:min|hr|h)|mg\/kg|mcg\/kg|µg\/kg|ug\/kg|mL\/kg|ml\/kg|U\/kg|IU\/kg|mg\/hr|mg\/h|mg\/min|mcg\/min|mg|mcg|µg|ug|mEq\/L|mmol\/L|mm\s*Hg|mmHg|cm\s*H2O|cmH2O|g\/dL|IU|MAC|%)(?:\s+(?:IV|IM|PO|SC|IT|bolus|infusion|epidural))?\b/gi;
var THRESHOLD_SPAN_RX = /(?:>=|<=|≥|≤|>|<)\s*\d+(?:\.\d+)?(?:\s*[–-]\s*\d+(?:\.\d+)?)?\s*(?:mm\s*Hg|mmHg|cm\s*H2O|cmH2O|mEq\/L|mmol\/L|g\/dL|mL\/kg|ml\/kg|%|sec|min|hr|h)?/gi;
var MECHANISM_SPAN_RX = /\b(?:RYR1|ryanodine receptor(?:s)?|GABA-?A receptor(?:s)?|NMDA receptor(?:s)?|alpha-?2 adrenergic|beta-?1 adrenergic|mu-?opioid receptor(?:s)?|sarcoplasmic reticulum|Hofmann elimination|plasma esterase(?:s)?|acetylcholinesterase|sodium channel(?:s)?|calcium channel(?:s)?|cyclodextrin|context-sensitive half-time|11-?beta-?hydroxylase|hypoxic pulmonary vasoconstriction)\b/gi;
var CRISIS_ACTION_SPAN_RX = /\b(?:Intralipid 20%|20% lipid emulsion|lipid emulsion|cricothyrotomy|Larson maneuver|Larson manoeuvre|first-line|drug of choice|absolutely contraindicated|contraindicated|black[- ]box warning|calcium gluconate|calcium chloride|tranexamic acid|dural puncture|blood patch|100%\s*O2|call for help|rapid sequence induction|awake fiberoptic|arterial line|central venous access|chest compressions|defibrillation)\b/gi;
var ANESTHESIA_DRUG_SPAN_RX = /\b(?:propofol|etomidate|ketamine|midazolam|dexmedetomidine|thiopental|sevoflurane|desflurane|isoflurane|nitrous oxide|halothane|rocuronium|vecuronium|cisatracurium|atracurium|succinylcholine|suxamethonium|sugammadex|neostigmine|glycopyrrolate|atropine|fentanyl|remifentanil|sufentanil|hydromorphone|morphine|methadone|naloxone|flumazenil|bupivacaine|ropivacaine|lidocaine|lignocaine|mepivacaine|chloroprocaine|tetracaine|epinephrine|adrenaline|norepinephrine|noradrenaline|phenylephrine|ephedrine|vasopressin|dobutamine|milrinone|esmolol|labetalol|nicardipine|clevidipine|nitroglycerin|sodium nitroprusside|dantrolene|ondansetron|dexamethasone|scopolamine|droperidol|heparin|protamine|warfarin|enoxaparin|apixaban|rivaroxaban|dabigatran|clopidogrel|aspirin|cefazolin|vancomycin|amiodarone|adenosine|magnesium sulfate|malignant hyperthermia|laryngospasm|bronchospasm|anaphylaxis|preeclampsia|eclampsia)\b/gi;
function normalizeMarkdownClozeText(raw) {
	return raw.replace(/\r\n?/g, "\n").split("\n").map((line) => {
		const leadingMatch = line.match(/^[ \t]*/)?.[0] ?? "";
		const rest = line.slice(leadingMatch.length).replace(/[ \t]+/g, " ").trimEnd();
		return `${/^(?:[-*+]|\d+[.)])\s+/.test(rest) ? leadingMatch.replace(/\t/g, "  ") : ""}${rest}`;
	}).join("\n").trim();
}
function extractClozeCandidates(rawText) {
	const text = normalizeMarkdownClozeText(rawText);
	if (text.length < 8) return [];
	const rawSpans = [];
	const collect = (rx, category, categoryLabel, priority) => {
		const localRx = new RegExp(rx.source, rx.flags);
		let m;
		while ((m = localRx.exec(text)) !== null) {
			const value = m[0].trim();
			if (value.length < 2) continue;
			rawSpans.push({
				text: value,
				start: m.index,
				end: m.index + m[0].length,
				category,
				categoryLabel,
				priority
			});
		}
	};
	collect(THRESHOLD_SPAN_RX, "threshold", "Threshold", 104);
	collect(DOSE_SPAN_RX, "dose", "Dose", 100);
	collect(CRISIS_ACTION_SPAN_RX, "crisis_action", "Protocol", 88);
	collect(MECHANISM_SPAN_RX, "mechanism", "Mechanism", 82);
	collect(ANESTHESIA_DRUG_SPAN_RX, "drug", "Clinical Term", 74);
	rawSpans.sort((a, b) => b.priority - a.priority || b.end - b.start - (a.end - a.start) || a.start - b.start);
	const chosen = [];
	for (const span of rawSpans) if (!chosen.some((c) => span.start < c.end && span.end > c.start)) chosen.push(span);
	chosen.sort((a, b) => a.start - b.start);
	return chosen.map((span, idx) => ({
		id: `cloze_${idx}_${span.start}`,
		...span
	}));
}
function selectDefaultClozeIds(candidates, maxDefault = 2) {
	if (candidates.length === 0) return [];
	return [...candidates].sort((a, b) => b.priority - a.priority || a.start - b.start).slice(0, maxDefault).map((c) => c.id);
}
var LEADING_BULLET_OR_FIELD_RX = /^(?:[•●▪▸▹◦‣⁃–—-]\s*|\d{1,2}[.)]\s*|(?:uses?|dose|doses|dosing|routes?|kinetics|metabolism|excretion|toxicity|effects?|cvs|rs|cns|gi|renal|avoid|caution|target|goal|note|warning|preop|intraop|postop)\s*:)/i;
function cleanClozeContextLabel(raw) {
	if (!raw) return "";
	const cleaned = raw.replace(/^(?:chapter|section|unit|part)\s+[ivxlcdm\d]+[:.\s–-]*/i, "").replace(/^\d+(?:\.\d+)*[:.\s–-]*/, "").replace(/\s*\(Part\s+\d+\)\s*$/i, "").replace(/\s+/g, " ").trim();
	if (cleaned.length < 3) return "";
	return cleaned.length > 48 ? `${cleaned.slice(0, 45).trimEnd()}…` : cleaned;
}
function resolveClozeContextPrefix(rawText, options) {
	const topicLabel = cleanClozeContextLabel(options?.topicTitle) || cleanClozeContextLabel(options?.contextBreadcrumb?.[options.contextBreadcrumb.length - 1]);
	if (!topicLabel) return "";
	const text = normalizeMarkdownClozeText(rawText);
	const textLower = text.toLowerCase();
	const labelLower = topicLabel.toLowerCase();
	if (textLower.includes(labelLower)) return "";
	if (/^(?:#{1,6}\s|>|```|\|)/.test(text) || text.includes("\n") && /^(?:[-*+]|\d+[.)])\s+/.test(text) || /\n\s*\|?\s*:?-{2,}:?/.test(text)) return "";
	const keyWords = labelLower.split(/[^a-z0-9]+/).filter((w) => w.length >= 5 && ![
		"anesthesia",
		"anaesthesia",
		"management",
		"chapter",
		"clinical"
	].includes(w));
	if (keyWords.length > 0 && keyWords.every((w) => textLower.includes(w))) return "";
	if (!(LEADING_BULLET_OR_FIELD_RX.test(text) || text.length < 130)) return "";
	return `[${topicLabel}] — `;
}
function buildClozeCard(rawText, candidates, selectedIds, noteContext, contextOptions) {
	const text = normalizeMarkdownClozeText(rawText);
	const contextPrefix = resolveClozeContextPrefix(text, contextOptions);
	const active = candidates.filter((c) => selectedIds.has(c.id)).sort((a, b) => a.start - b.start);
	if (active.length === 0) return {
		front: `${contextPrefix}${text}`,
		back: noteContext?.trim() || `${contextPrefix}${text}`
	};
	let frontBody = "";
	let cursor = 0;
	const answers = [];
	active.forEach((cand, idx) => {
		frontBody += text.slice(cursor, cand.start);
		frontBody += `{{c${idx + 1}::${cand.text}}}`;
		answers.push(cand.text);
		cursor = cand.end;
	});
	frontBody += text.slice(cursor);
	const front = `${contextPrefix}${frontBody}`;
	const fullContextText = `${contextPrefix}${text}`;
	const answerSummary = answers.join(" · ");
	return {
		front,
		back: noteContext?.trim() ? `${answerSummary}\n\n${fullContextText}\n\nNote: ${noteContext.trim()}` : `${answerSummary}\n\n${fullContextText}`
	};
}
function buildStructuredQaCard(rawText, candidates, selectedIds, topicTitle) {
	const text = normalizeMarkdownClozeText(rawText);
	const active = candidates.filter((c) => selectedIds.has(c.id)).sort((a, b) => b.priority - a.priority);
	const subjectDrug = candidates.find((c) => c.category === "drug")?.text ?? topicTitle ?? "this clinical scenario";
	const primary = active[0];
	if (!primary) return {
		front: topicTitle ? `Key clinical takeaway for ${topicTitle}?` : "What is the key clinical takeaway?",
		back: text
	};
	let prompt = "";
	switch (primary.category) {
		case "dose":
			prompt = `What is the recommended dose/regimen for ${subjectDrug} in this clinical context?`;
			break;
		case "threshold":
			prompt = `What is the clinical threshold/target associated with ${subjectDrug}?`;
			break;
		case "mechanism":
			prompt = `What is the mechanism or molecular target involved with ${subjectDrug}?`;
			break;
		case "crisis_action":
			prompt = `What is the critical rescue intervention or rule for ${subjectDrug}?`;
			break;
		default: prompt = `Which clinical agent or concept is described: "${text.replace(primary.text, "[ ___ ]")}"?`;
	}
	return {
		front: prompt,
		back: `${active.map((a) => a.text).join(" · ")} — ${text}`
	};
}
function isClozeCardText(text) {
	return /\{\{c\d+::[^}]+\}\}/i.test(text);
}
function stripClozeSyntax(text) {
	return text.replace(/\{\{c\d+::([^:}]+)(?:::[^}]+)?\}\}/gi, "$1");
}
function detectSimilarExistingCards(proposedFront, proposedBack, existingCards, threshold = .48, limit = 3) {
	const proposedTokens = new Set(tokenizeForSearchIndex(`${stripClozeSyntax(proposedFront)} ${stripClozeSyntax(proposedBack)}`));
	if (proposedTokens.size < 3 || existingCards.length === 0) return [];
	const warnings = [];
	for (const card of existingCards) {
		const cardTokens = new Set(tokenizeForSearchIndex(`${stripClozeSyntax(card.front)} ${stripClozeSyntax(card.back)}`));
		if (cardTokens.size < 3) continue;
		let intersection = 0;
		for (const t of proposedTokens) if (cardTokens.has(t)) intersection += 1;
		if (intersection < 2) continue;
		const union = proposedTokens.size + cardTokens.size - intersection;
		const jaccard = intersection / Math.max(1, union);
		const containment = intersection / Math.min(proposedTokens.size, cardTokens.size);
		const similarity = Math.max(jaccard, containment * .88);
		if (similarity >= threshold) warnings.push({
			card,
			similarity,
			overlapPercent: Math.min(100, Math.round(similarity * 100))
		});
	}
	warnings.sort((a, b) => b.similarity - a.similarity);
	return warnings.slice(0, limit);
}
export { isClozeCardText as a, extractClozeCandidates as i, buildStructuredQaCard as n, normalizeMarkdownClozeText as o, detectSimilarExistingCards as r, selectDefaultClozeIds as s, buildClozeCard as t };
