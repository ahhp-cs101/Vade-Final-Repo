import { i as registerPlugin, t as Capacitor } from "./dist-BsfMueFZ.js";
import { a as isNativeAndroid } from "./nativeSafBridge-yTDSVMwr.js";
import { i as detectReferenceOrIndexPage, o as normalizePdfIndexLigatures } from "./searchIndexEngine-Trvq3N8d.js";
import { n as HIGHLIGHT_SEMANTIC_META } from "./clinicalNotebook-CHk3MnRB.js";
import { a as computeSafeCanvasDpr } from "./pdfZoom-BGYPI_us.js";
import { t as BOOKMARK_CATEGORY_META } from "./readerBookmarks-C0lBJw07.js";
// src/lib/pdfDocumentPool.ts
function defaultDisposeCanvas(canvas) {
	try {
		canvas.width = 0;
		canvas.height = 0;
	} catch {}
}
/**
* Warm Multi-Volume PDF Document & Page Bitmap LRU Pool.
*
* Keeps the 2–3 most recently read textbooks resident in memory along with a tightly
* bounded LRU of rendered page bitmaps so switching tabs between reference volumes
* (e.g. Miller's ↔ Stoelting ↔ Morgan & Mikhail) completes in <50ms with zero reload
* flicker, while strictly capping GPU & WebView RAM via deterministic eviction.
*/
var PdfDocumentPool = class {
	constructor(options) {
		this.entries = /* @__PURE__ */ new Map();
		this.inFlight = /* @__PURE__ */ new Map();
		const mobile = typeof window !== "undefined" && isNativeAndroid();
		this.maxHandles = Math.max(1, options?.maxHandles ?? (mobile ? 2 : 3));
		this.maxBitmapsPerBook = Math.max(2, options?.maxBitmapsPerBook ?? (mobile ? 5 : 8));
		this.disposeCanvas = options?.onDisposeCanvas ?? defaultDisposeCanvas;
	}
	getMaxHandles() {
		return this.maxHandles;
	}
	getMaxBitmapsPerBook() {
		return this.maxBitmapsPerBook;
	}
	getWarmBookIds() {
		return Array.from(this.entries.keys());
	}
	getEntry(bookId) {
		const entry = this.entries.get(bookId) ?? null;
		if (entry) {
			entry.lastUsedAt = Date.now();
			this.entries.delete(bookId);
			this.entries.set(bookId, entry);
		}
		return entry;
	}
	async acquire(bookId, sourceKey, opener) {
		const existing = this.entries.get(bookId);
		if (existing) {
			if (existing.sourceKey === sourceKey) {
				existing.lastUsedAt = Date.now();
				this.entries.delete(bookId);
				this.entries.set(bookId, existing);
				return existing;
			}
			await this.release(bookId);
		}
		const inflightKey = `${bookId}::${sourceKey}`;
		const pending = this.inFlight.get(inflightKey);
		if (pending) return pending;
		const promise = (async () => {
			const opened = await opener();
			const now = Date.now();
			const entry = {
				bookId,
				sourceKey,
				pdfDoc: opened.pdfDoc,
				destroy: opened.destroy,
				openedAt: now,
				lastUsedAt: now,
				bitmapCache: /* @__PURE__ */ new Map()
			};
			while (this.entries.size >= this.maxHandles) {
				const oldestBookId = this.entries.keys().next().value;
				if (oldestBookId === void 0 || oldestBookId === bookId) break;
				await this.release(oldestBookId);
			}
			this.entries.set(bookId, entry);
			return entry;
		})().finally(() => {
			this.inFlight.delete(inflightKey);
		});
		this.inFlight.set(inflightKey, promise);
		return promise;
	}
	getCachedBitmap(bookId, pageNumber, geometryKey) {
		const entry = this.entries.get(bookId);
		if (!entry) return null;
		const hit = entry.bitmapCache.get(pageNumber);
		if (!hit) return null;
		if (geometryKey && hit.geometryKey !== geometryKey) return null;
		if (hit.canvas.width === 0 || hit.canvas.height === 0) {
			entry.bitmapCache.delete(pageNumber);
			return null;
		}
		entry.bitmapCache.delete(pageNumber);
		entry.bitmapCache.set(pageNumber, hit);
		return hit;
	}
	putCachedBitmap(bookId, bitmap) {
		const entry = this.entries.get(bookId);
		if (!entry) {
			this.disposeCanvas(bitmap.canvas);
			return;
		}
		const existing = entry.bitmapCache.get(bitmap.pageNumber);
		if (existing && existing.canvas !== bitmap.canvas) this.disposeCanvas(existing.canvas);
		entry.bitmapCache.delete(bitmap.pageNumber);
		entry.bitmapCache.set(bitmap.pageNumber, bitmap);
		while (entry.bitmapCache.size > this.maxBitmapsPerBook) {
			const oldestPage = entry.bitmapCache.keys().next().value;
			if (oldestPage === void 0) break;
			const evicted = entry.bitmapCache.get(oldestPage);
			entry.bitmapCache.delete(oldestPage);
			if (evicted) this.disposeCanvas(evicted.canvas);
		}
	}
	clearBitmapsForBook(bookId) {
		const entry = this.entries.get(bookId);
		if (!entry) return;
		for (const bmp of entry.bitmapCache.values()) this.disposeCanvas(bmp.canvas);
		entry.bitmapCache.clear();
	}
	setBookAspectRatio(bookId, aspectRatio) {
		const entry = this.entries.get(bookId);
		if (entry && Number.isFinite(aspectRatio) && aspectRatio > .3 && aspectRatio < 3.5) entry.defaultAspectRatio = aspectRatio;
	}
	getBookAspectRatio(bookId) {
		return this.entries.get(bookId)?.defaultAspectRatio;
	}
	async release(bookId) {
		const entry = this.entries.get(bookId);
		if (!entry) return;
		this.entries.delete(bookId);
		for (const bmp of entry.bitmapCache.values()) this.disposeCanvas(bmp.canvas);
		entry.bitmapCache.clear();
		try {
			await entry.destroy();
		} catch {}
	}
	/**
	* Keeps only the specified active book warm and releases all other cached handles
	* (useful when leaving the reader or on memory pressure).
	*/
	async releaseInactive(keepBookId) {
		const toDrop = Array.from(this.entries.keys()).filter((id) => id !== keepBookId);
		for (const id of toDrop) await this.release(id);
	}
	async clearAll() {
		await this.releaseInactive(null);
	}
};
var sharedPdfDocumentPool = new PdfDocumentPool();
// src/lib/pdfEngineAdapter.ts
var NativePdfPlugin = registerPlugin("NativePdf");
var PDF_ENGINE_PREF_STORAGE_KEY = "vade_pdf_engine_pref_v1";
var cachedAvailability = null;
var cachedNativeReadySync = null;
function getPdfEnginePreference(storage) {
	try {
		const val = (storage ?? (typeof localStorage !== "undefined" ? localStorage : void 0))?.getItem(PDF_ENGINE_PREF_STORAGE_KEY);
		if (val === "native" || val === "web" || val === "auto") return val;
		return "auto";
	} catch {
		return "auto";
	}
}
function quantizeNativePixelWidth(rawPixelWidth, bucketPx = 64) {
	if (!Number.isFinite(rawPixelWidth) || rawPixelWidth <= 160) return 160;
	if (rawPixelWidth >= 2800) return 2800;
	const quantized = Math.round(rawPixelWidth / bucketPx) * bucketPx;
	return Math.max(160, Math.min(2800, quantized));
}
/**
* Computes bounded pixel render width for native bitmap rasterization honoring device DPR
* and memory pixel budget, quantized cleanly to reuse cached WebP renders across zooms.
*/
function computeNativeRenderTargetWidth(params) {
	const safeCssW = Math.max(120, params.viewportWidthCss);
	const safeCssH = Math.max(120, params.viewportHeightCss);
	const dpr = computeSafeCanvasDpr(safeCssW, safeCssH, params.devicePixelRatio, 55e5, {
		preview: params.isPreview,
		maxDpr: 2
	});
	return {
		pixelWidth: quantizeNativePixelWidth(safeCssW * dpr, 64),
		dpr
	};
}
/**
* Probes once whether the native Android `NativePdfPlugin` is compiled and ready in this APK.
* Returns `null` cleanly on Web/PWA or older APKs without throwing.
*/
async function probeNativePdfAvailability(forceRefresh = false, plugin = NativePdfPlugin, isAndroidFn = isNativeAndroid) {
	if (!isAndroidFn()) {
		cachedNativeReadySync = false;
		return null;
	}
	if (!forceRefresh && cachedAvailability) return cachedAvailability;
	cachedAvailability = (async () => {
		try {
			const res = await plugin.ping();
			if (res && res.available) {
				cachedNativeReadySync = true;
				return res;
			}
			cachedNativeReadySync = false;
			return null;
		} catch {
			cachedNativeReadySync = false;
			return null;
		}
	})();
	return cachedAvailability;
}
function isNativePdfReadySync() {
	return cachedNativeReadySync === true;
}
function loadDecodedImage(src) {
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.decoding = "async";
		img.onload = async () => {
			try {
				if (typeof img.decode === "function") await img.decode();
			} catch {}
			resolve(img);
		};
		img.onerror = () => reject(/* @__PURE__ */ new Error("Failed to decode native PDF page image"));
		img.src = src;
	});
}
/**
* Rasterizes a single PDF page natively via Android PdfRenderer into a zero-Base64 WebP asset
* and blits it onto `targetCanvas`. Returns `null` cleanly if native rendering is disabled,
* unsupported, missing SAF URI, or fails—allowing transparent fallback to `pdf.js`.
*/
async function renderNativePdfPageToCanvas(params) {
	const { nativeSafUri, pageNumber, targetWidthCss, estAspectRatio, isPreview, targetCanvas, signal } = params;
	if (!nativeSafUri || !isNativeAndroid()) return null;
	if (getPdfEnginePreference() === "web") return null;
	if (!await probeNativePdfAvailability() || signal?.aborted) return null;
	const { pixelWidth } = computeNativeRenderTargetWidth({
		viewportWidthCss: targetWidthCss,
		viewportHeightCss: Math.max(120, targetWidthCss * Math.max(.5, Math.min(2.4, estAspectRatio))),
		devicePixelRatio: typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1,
		isPreview
	});
	try {
		const rendered = await NativePdfPlugin.renderPage({
			uri: nativeSafUri,
			pageNumber,
			pixelWidth,
			isPreview
		});
		if (signal?.aborted || !rendered?.filePath) return null;
		const img = await loadDecodedImage(Capacitor.convertFileSrc(rendered.filePath));
		if (signal?.aborted) return null;
		targetCanvas.width = rendered.pixelWidth;
		targetCanvas.height = rendered.pixelHeight;
		const ctx = targetCanvas.getContext("2d");
		if (!ctx) return null;
		ctx.setTransform(1, 0, 0, 1, 0, 0);
		ctx.clearRect(0, 0, rendered.pixelWidth, rendered.pixelHeight);
		ctx.drawImage(img, 0, 0, rendered.pixelWidth, rendered.pixelHeight);
		return {
			pixelWidth: rendered.pixelWidth,
			pixelHeight: rendered.pixelHeight,
			pdfWidthPts: rendered.pdfWidthPts,
			pdfHeightPts: rendered.pdfHeightPts,
			cacheHit: rendered.cacheHit,
			elapsedMs: rendered.elapsedMs
		};
	} catch {
		return null;
	}
}
function triggerNativePdfPrerender(params) {
	if (!params.nativeSafUri || !isNativeAndroid()) return;
	if (getPdfEnginePreference() === "web" || !isNativePdfReadySync()) return;
	const estCssH = Math.max(120, params.targetWidthCss * Math.max(.5, Math.min(2.4, params.estAspectRatio)));
	const { pixelWidth } = computeNativeRenderTargetWidth({
		viewportWidthCss: params.targetWidthCss,
		viewportHeightCss: estCssH,
		devicePixelRatio: typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1,
		isPreview: false
	});
	NativePdfPlugin.prerenderPages({
		uri: params.nativeSafUri,
		centerPage: params.centerPage,
		radius: params.radius ?? 1,
		pixelWidth
	}).catch(() => {});
}
async function clearNativePdfBookCache(nativeSafUri) {
	if (!nativeSafUri || !isNativeAndroid()) return;
	try {
		await NativePdfPlugin.clearBookCache?.({ uri: nativeSafUri });
	} catch {}
}
// src/lib/crossTextbookLookup.ts
var STOP_WORDS = /* @__PURE__ */ new Set([
	"the",
	"and",
	"for",
	"with",
	"from",
	"that",
	"this",
	"into",
	"over",
	"under",
	"about",
	"after",
	"before",
	"during",
	"between",
	"through",
	"without",
	"within",
	"chapter",
	"section",
	"part",
	"unit",
	"volume",
	"overview",
	"introduction",
	"background",
	"summary",
	"conclusion",
	"key",
	"points",
	"clinical",
	"pearls",
	"pearl",
	"treatment",
	"management",
	"therapy",
	"diagnosis",
	"evaluation",
	"assessment",
	"mechanism",
	"action",
	"pharmacology",
	"pharmacokinetics",
	"pharmacodynamics",
	"dosing",
	"dosage",
	"administration",
	"indications",
	"contraindications",
	"side",
	"effects",
	"adverse",
	"complications",
	"monitoring",
	"prevention",
	"prognosis",
	"pathophysiology",
	"etiology",
	"epidemiology",
	"presentation",
	"signs",
	"symptoms",
	"differential",
	"preoperative",
	"intraoperative",
	"postoperative",
	"perioperative",
	"considerations",
	"special",
	"general",
	"basic",
	"principles",
	"approach",
	"review",
	"guide",
	"notes",
	"care",
	"patient",
	"patients",
	"adult",
	"adults",
	"common",
	"acute",
	"chronic",
	"severe",
	"initial",
	"first",
	"second",
	"line",
	"use",
	"used",
	"using",
	"may",
	"can",
	"should",
	"must",
	"also",
	"most",
	"more",
	"than",
	"when",
	"which",
	"where",
	"while",
	"their",
	"there",
	"these",
	"those",
	"other",
	"such",
	"high",
	"low",
	"risk",
	"rate",
	"dose",
	"doses",
	"time",
	"level",
	"levels",
	"normal",
	"increased",
	"decreased",
	"associated",
	"include",
	"including",
	"includes",
	"causes",
	"cause",
	"caused",
	"results",
	"result",
	"effect",
	"response",
	"system",
	"systems",
	"anesthesia",
	"anaesthesia",
	"anesthetic",
	"anaesthetic",
	"anesthetics",
	"anaesthetics",
	"medicine",
	"medical",
	"surgery",
	"surgical",
	"procedure",
	"procedures",
	"focused",
	"passage",
	"protocol",
	"protocols",
	"crisis",
	"emergency",
	"emergencies",
	"urgent",
	"immediate",
	"never",
	"wait",
	"avoid",
	"beware",
	"always",
	"warning",
	"caution",
	"strategy",
	"strategies",
	"adjunctive",
	"guideline",
	"guidelines",
	"algorithm",
	"checklist",
	"target",
	"early",
	"late",
	"rapid",
	"slow",
	"bolus",
	"maintenance",
	"rescue",
	"support",
	"sign",
	"earliest",
	"sensitive",
	"specific",
	"table",
	"figure"
]);
var CLINICAL_ACRONYMS = /* @__PURE__ */ new Set([
	"mh",
	"rsi",
	"tof",
	"mac",
	"peep",
	"ards",
	"copd",
	"afib",
	"svt",
	"vfib",
	"pea",
	"acls",
	"pals",
	"cpr",
	"ecmo",
	"icp",
	"cpp",
	"map",
	"cvp",
	"svr",
	"tee",
	"tte",
	"etco2",
	"spo2",
	"pao2",
	"fio2",
	"abg",
	"dic",
	"dvt",
	"pe",
	"aki",
	"ckd",
	"cabg",
	"tavr",
	"last",
	"ponv",
	"pacu",
	"osa",
	"lma",
	"ett",
	"dl",
	"vl",
	"bis",
	"nmb",
	"nmba",
	"tiva",
	"pca",
	"csf",
	"cns",
	"ans",
	"pns",
	"sirs",
	"sofa",
	"teg",
	"rotem",
	"pocus",
	"olv",
	"nora",
	"pcc",
	"ffp",
	"prbc",
	"cryo"
]);
/**
* Curated 100% offline clinical synonym & UK/US pharmacology equivalence groups.
* Ensures a query from a UK textbook (e.g. Peck & Hill: "adrenaline", "lignocaine",
* "suxamethonium", "haemorrhage") immediately finds US textbooks (Miller's / Morgan & Mikhail:
* "epinephrine", "lidocaine", "succinylcholine", "hemorrhage") and vice versa.
*/
var CLINICAL_SYNONYM_GROUPS = [
	["adrenaline", "epinephrine"],
	["noradrenaline", "norepinephrine"],
	["lignocaine", "lidocaine"],
	["suxamethonium", "succinylcholine"],
	["paracetamol", "acetaminophen"],
	["frusemide", "furosemide"],
	["pethidine", "meperidine"],
	["salbutamol", "albuterol"],
	["glycopyrrolate", "glycopyrronium"],
	["isoprenaline", "isoproterenol"],
	["phenobarbitone", "phenobarbital"],
	["thiopentone", "thiopental"],
	["amiodarone", "cordarone"],
	["rocuronium", "esmeron"],
	["sugammadex", "bridion"],
	["mh", "malignant hyperthermia"],
	[
		"last",
		"local anesthetic systemic toxicity",
		"local anaesthetic systemic toxicity"
	],
	[
		"rsi",
		"rapid sequence induction",
		"rapid sequence intubation"
	],
	["ponv", "postoperative nausea and vomiting"],
	[
		"nmba",
		"neuromuscular blocking",
		"neuromuscular blockade"
	],
	["ards", "acute respiratory distress syndrome"],
	["dic", "disseminated intravascular coagulation"],
	["icp", "intracranial pressure"],
	["cpp", "cerebral perfusion pressure"],
	[
		"etco2",
		"end-tidal co2",
		"end tidal co2",
		"capnography"
	],
	[
		"osa",
		"obstructive sleep apnea",
		"obstructive sleep apnoea"
	],
	["dvt", "deep vein thrombosis"],
	["pe", "pulmonary embolism"],
	["aki", "acute kidney injury"],
	["peep", "positive end-expiratory pressure"],
	["mac", "minimum alveolar concentration"],
	[
		"tiva",
		"total intravenous anesthesia",
		"total intravenous anaesthesia"
	],
	[
		"tof",
		"train of four",
		"train-of-four"
	],
	[
		"olv",
		"one-lung ventilation",
		"one lung ventilation"
	],
	[
		"teg",
		"thromboelastography",
		"rotem",
		"rotational thromboelastometry"
	]
];
/**
* Bidirectional UK <-> US medical orthography substitution pairs.
*/
var UK_US_SPELLING_PAIRS = [
	["anaesth", "anesth"],
	["haem", "hem"],
	["oedem", "edem"],
	["paed", "ped"],
	["oesoph", "esoph"],
	["ischaem", "ischem"],
	["apnoe", "apne"],
	["dyspnoe", "dyspne"],
	["diarrhoe", "diarrhe"],
	["leukaem", "leukem"],
	["caesarean", "cesarean"],
	["gynaec", "gynec"],
	["foet", "fet"],
	["sulph", "sulf"],
	["tumour", "tumor"],
	["colour", "color"],
	["neurone", "neuron"]
];
var CLINICAL_TERM_SUFFIX_RX = /(?:caine|curium|curonium|flurane|fentanil|fentanyl|prazolam|zolam|barbital|barbitone|olol|pril|sartan|dipine|statin|mycin|cillin|cef\w+|vaptan|triptan|setron|dronate|parin|xaban|gatran|prazole|tidine|lukast|terol|tropium|stigmine|dex|lone|sone|phen|zine|mine|dine|line|pine|zole|mide|nide|tide|umab|inib|vir|emia|aemia|itis|osis|pathy|spasm|plegia|pnea|pnoea|cardia|tension|thermia|kalemia|kalaemia|natremia|natraemia|calcemia|glycemia|acidosis|alkalosis|toxicity|edema|oedema|embolism|hemorrhage|haemorrhage|thrombosis|ischemia|ischaemia|infarction|arrhythmia|fibrillation|anaphylaxis|aspiration|intubation|ventilation|capnography|analgesia|sedation|blockade|reversal|antagonist|agonist|infusion|gram)$/i;
var CLINICAL_DOSE_OR_ACTION_CUE_RX = /\b(?:\d+(?:\.\d+)?\s*(?:mg|mcg|µg|ug|ml|kg|mmhg|cmh2o|meq|mmol|iu|units?)|bolus|infusion|first[- ]line|contraindicat|mechanism|receptor|antidote|reversal|treatment|indication|half[- ]life|clearance)\b/i;
function cleanSpaces(text) {
	return normalizePdfIndexLigatures(text).replace(/\s+/g, " ").trim();
}
function escapeRegex(str) {
	return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function stripNumberPrefix(title) {
	return title.replace(/^(?:chapter|section|unit|part)\s+[ivxlcdm\d]+[:.\s–-]*/i, "").replace(/^\d+(?:\.\d+)*[:.\s–-]*/, "").replace(/\s*\(Part\s+\d+\)\s*$/i, "").trim();
}
function formatDisplayKeyword(raw) {
	const trimmed = cleanSpaces(raw);
	if (!trimmed) return "";
	if (CLINICAL_ACRONYMS.has(trimmed.toLowerCase())) {
		if (trimmed.toLowerCase() === "etco2") return "EtCO2";
		if (trimmed.toLowerCase() === "spo2") return "SpO2";
		if (trimmed.toLowerCase() === "pao2") return "PaO2";
		if (trimmed.toLowerCase() === "fio2") return "FiO2";
		return trimmed.toUpperCase();
	}
	return trimmed.split(" ").map((w) => {
		if (CLINICAL_ACRONYMS.has(w.toLowerCase())) return w.toUpperCase();
		if (/^[A-Z0-9-]{2,6}$/.test(w)) return w;
		return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
	}).join(" ");
}
function isUsefulToken(token) {
	const lower = token.toLowerCase();
	if (STOP_WORDS.has(lower)) return false;
	if (/^\d+(?:\.\d+)?$/.test(lower)) return false;
	if (CLINICAL_ACRONYMS.has(lower)) return true;
	return lower.length >= 4;
}
/**
* Expands a single clinical term/phrase into exact + UK/US orthography + pharmacology/acronym variants.
*/
function expandClinicalTermVariants(term) {
	const clean = cleanSpaces(term);
	const lower = clean.toLowerCase();
	if (!lower) return {
		primary: "",
		synonyms: []
	};
	const synonymSet = /* @__PURE__ */ new Set();
	for (const group of CLINICAL_SYNONYM_GROUPS) if (group.includes(lower)) {
		for (const alt of group) if (alt !== lower) synonymSet.add(alt);
	}
	if (lower.includes(" ")) for (const group of CLINICAL_SYNONYM_GROUPS) for (const member of group) {
		if (member.includes(" ")) continue;
		const memberRx = new RegExp(`\\b${escapeRegex(member)}\\b`, "i");
		if (memberRx.test(lower)) for (const alt of group) {
			if (alt === member || alt.includes(" ")) continue;
			const replaced = lower.replace(memberRx, alt);
			if (replaced !== lower) synonymSet.add(replaced);
		}
	}
	for (const [uk, us] of UK_US_SPELLING_PAIRS) {
		if (lower.includes(uk)) {
			const variant = lower.replace(new RegExp(escapeRegex(uk), "g"), us);
			if (variant !== lower) synonymSet.add(variant);
		}
		if (lower.includes(us) && !lower.includes(uk)) {
			const variant = lower.replace(new RegExp(escapeRegex(us), "g"), uk);
			if (variant !== lower) synonymSet.add(variant);
		}
	}
	return {
		primary: clean,
		synonyms: Array.from(synonymSet)
	};
}
function extractTitlePhrases(rawTitle) {
	const segments = stripNumberPrefix(rawTitle).replace(/\([^)]*\)/g, " ").replace(/[—–:|;/,]+/g, " | ").split("|").map((s) => cleanSpaces(s)).filter(Boolean);
	const phrases = [];
	for (const seg of segments) {
		const words = seg.split(/\s+/).map((w) => w.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9-]+$/g, "")).filter(Boolean);
		let start = 0;
		let end = words.length - 1;
		while (start <= end && STOP_WORDS.has(words[start].toLowerCase())) start++;
		while (end >= start && STOP_WORDS.has(words[end].toLowerCase())) end--;
		const core = words.slice(start, end + 1);
		if (core.length >= 2 && core.length <= 3) {
			if (core.filter((w) => isUsefulToken(w)).length >= 1) phrases.push(core.join(" "));
		} else if (core.length === 1 && isUsefulToken(core[0])) phrases.push(core[0]);
		else if (core.length > 3) {
			const usefulWords = core.filter((w) => isUsefulToken(w));
			if (usefulWords.length >= 2) phrases.push(`${usefulWords[0]} ${usefulWords[1]}`);
			else if (usefulWords.length === 1) phrases.push(usefulWords[0]);
		}
	}
	return phrases;
}
/**
* Extracts up to `maxKeywords` high-signal clinical lookup keywords/phrases
* strictly on-device from the active Today's Read topic & passage.
*/
function extractClinicalLookupKeywords(input, maxKeywords = 5) {
	const scored = /* @__PURE__ */ new Map();
	const register = (raw, score) => {
		const clean = cleanSpaces(raw.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, ""));
		if (!clean || clean.length < 2 || clean.length > 38) return;
		const key = clean.toLowerCase();
		if (STOP_WORDS.has(key)) return;
		if (/^\d+(?:\.\d+)?(?:\s*(?:mg|mcg|ml|kg|mmhg|%|min|hr|sec|cmh2o|l\/min|meq|iu))?$/i.test(key)) return;
		const existing = scored.get(key);
		if (!existing || score > existing.score) scored.set(key, {
			display: formatDisplayKeyword(clean),
			score
		});
	};
	for (const phrase of extractTitlePhrases(input.topicTitle)) register(phrase, 100);
	if (input.passageHeading && input.passageHeading.toLowerCase() !== input.topicTitle.toLowerCase()) for (const phrase of extractTitlePhrases(input.passageHeading)) register(phrase, 92);
	const titleSources = [
		{
			text: stripNumberPrefix(input.topicTitle),
			weight: 82
		},
		{
			text: stripNumberPrefix(input.passageHeading ?? ""),
			weight: 76
		},
		{
			text: stripNumberPrefix(input.chapterTitle ?? ""),
			weight: 64
		},
		...(input.contextBreadcrumb ?? []).map((b) => ({
			text: stripNumberPrefix(b),
			weight: 58
		}))
	];
	for (const src of titleSources) {
		if (!src.text) continue;
		const words = src.text.split(/[^a-zA-Z0-9-]+/).filter(Boolean);
		for (const w of words) {
			if (!isUsefulToken(w)) continue;
			const bonus = CLINICAL_TERM_SUFFIX_RX.test(w) ? 14 : 0;
			register(w, src.weight + bonus);
		}
	}
	for (const term of input.clinicalTerms ?? []) {
		const clean = cleanSpaces(term);
		if (!clean || /\d/.test(clean)) continue;
		const words = clean.split(/\s+/).filter(Boolean);
		if (words.length === 0) continue;
		if (words.every((w) => STOP_WORDS.has(w.toLowerCase()))) continue;
		if (words.length > 1 && words.some((w) => STOP_WORDS.has(w.toLowerCase()))) continue;
		if (words.length === 1 && !isUsefulToken(words[0])) continue;
		register(clean, 74);
	}
	const prose = `${input.passageExcerpt ?? ""} ${input.localExcerpt ?? ""}`.slice(0, 1800);
	if (prose.trim()) {
		const freq = /* @__PURE__ */ new Map();
		const tokens = prose.split(/[^a-zA-Z0-9-]+/).filter(Boolean);
		for (const tok of tokens) {
			const lower = tok.toLowerCase();
			if (!isUsefulToken(tok)) continue;
			if (CLINICAL_ACRONYMS.has(lower) || CLINICAL_TERM_SUFFIX_RX.test(lower)) freq.set(lower, (freq.get(lower) ?? 0) + 1);
		}
		for (const [term, count] of freq.entries()) register(term, 68 + Math.min(18, count * 6));
	}
	const ranked = Array.from(scored.entries()).sort((a, b) => b[1].score - a[1].score || b[0].length - a[0].length);
	const selected = [];
	for (const [key, item] of ranked) {
		if (selected.length >= maxKeywords) break;
		if (!selected.some((existing) => {
			const exLow = existing.toLowerCase();
			if (exLow === key) return true;
			if (exLow.includes(" ") && exLow.split(" ").includes(key)) return true;
			if (key.length >= 5 && (exLow === `${key}s` || `${exLow}s` === key)) return true;
			return false;
		})) selected.push(item.display);
	}
	return selected;
}
function buildCompiledMatchers(terms) {
	return terms.map((raw) => cleanSpaces(raw)).filter((t) => t.length >= 2).map((label) => {
		const { primary, synonyms } = expandClinicalTermVariants(label);
		const primaryLower = primary.toLowerCase();
		const boundaryEnd = primaryLower.length <= 3 ? "\\b" : "";
		return {
			displayLabel: primary,
			primaryLower,
			isPhrase: primaryLower.includes(" "),
			primaryRx: new RegExp(`\\b${escapeRegex(primaryLower)}${boundaryEnd}`, "gi"),
			synonymMatchers: synonyms.map((syn) => ({
				variant: syn,
				rx: new RegExp(`\\b${escapeRegex(syn)}${syn.length <= 3 ? "\\b" : ""}`, "gi")
			}))
		};
	});
}
function evaluateTextMatches(haystack, matchers) {
	if (!haystack) return {
		matchedLabels: [],
		matchedPatterns: [],
		totalOccurrences: 0,
		score: 0
	};
	const clean = cleanSpaces(haystack);
	const matchedLabels = [];
	const matchedPatterns = [];
	let matchedViaSynonym;
	let totalOccurrences = 0;
	let score = 0;
	for (const m of matchers) {
		m.primaryRx.lastIndex = 0;
		const directHits = clean.match(m.primaryRx);
		if (directHits && directHits.length > 0) {
			matchedLabels.push(m.displayLabel);
			matchedPatterns.push(m.primaryLower);
			totalOccurrences += directHits.length;
			const freqBoost = Math.min(24, Math.round(Math.log2(directHits.length + 1) * 10));
			score += (m.isPhrase ? 36 : 22) + freqBoost;
			continue;
		}
		for (const syn of m.synonymMatchers) {
			syn.rx.lastIndex = 0;
			const synHits = clean.match(syn.rx);
			if (synHits && synHits.length > 0) {
				matchedLabels.push(m.displayLabel);
				matchedPatterns.push(syn.variant);
				totalOccurrences += synHits.length;
				if (!matchedViaSynonym) matchedViaSynonym = `${m.displayLabel} ↔ ${formatDisplayKeyword(syn.variant)}`;
				const freqBoost = Math.min(20, Math.round(Math.log2(synHits.length + 1) * 9));
				score += (syn.variant.includes(" ") ? 32 : 20) + freqBoost;
				break;
			}
		}
	}
	if (matchedLabels.length >= 2) score += 18 * (matchedLabels.length - 1);
	return {
		matchedLabels,
		matchedPatterns,
		matchedViaSynonym,
		totalOccurrences,
		score
	};
}
/**
* Splits a snippet string into plain + highlighted spans for crisp visual scannability.
*/
function buildHighlightedSnippetSegments(snippet, patterns) {
	if (!snippet) return [];
	const uniq = Array.from(new Set(patterns.map((p) => cleanSpaces(p)).filter((p) => p.length >= 2))).sort((a, b) => b.length - a.length);
	if (uniq.length === 0) return [{
		text: snippet,
		highlighted: false
	}];
	const combinedRx = new RegExp(`(${uniq.map((p) => `\\b${escapeRegex(p)}${p.length <= 3 ? "\\b" : "[a-z]*"}`).join("|")})`, "gi");
	const segments = [];
	let lastIndex = 0;
	let m;
	while ((m = combinedRx.exec(snippet)) !== null) {
		if (m.index > lastIndex) segments.push({
			text: snippet.slice(lastIndex, m.index),
			highlighted: false
		});
		segments.push({
			text: m[0],
			highlighted: true
		});
		lastIndex = m.index + m[0].length;
		if (m.index === combinedRx.lastIndex) combinedRx.lastIndex++;
	}
	if (lastIndex < snippet.length) segments.push({
		text: snippet.slice(lastIndex),
		highlighted: false
	});
	return segments.length > 0 ? segments : [{
		text: snippet,
		highlighted: false
	}];
}
/**
* Selects the highest-signal clinical sentence window from a full page of text
* instead of blindly clipping around the first stray word occurrence.
*/
function buildClinicalMatchSnippet(rawText, patterns, maxLength = 220) {
	const clean = cleanSpaces(rawText);
	if (!clean) return {
		snippet: "",
		segments: []
	};
	const uniq = Array.from(new Set(patterns.map((p) => cleanSpaces(p)).filter((p) => p.length >= 2))).sort((a, b) => b.length - a.length);
	if (uniq.length === 0) {
		const trimmed = clean.length > maxLength ? `${clean.slice(0, maxLength - 1).trimEnd()}…` : clean;
		return {
			snippet: trimmed,
			segments: [{
				text: trimmed,
				highlighted: false
			}]
		};
	}
	const sentences = clean.split(new RegExp("(?<=[.!?])\\s+", "")).filter((s) => s.length >= 12);
	let bestWindow = "";
	let bestScore = -1;
	if (sentences.length > 0) for (let i = 0; i < sentences.length; i++) {
		const candidate = sentences[i].length < maxLength * .65 && i + 1 < sentences.length ? `${sentences[i]} ${sentences[i + 1]}` : sentences[i];
		let sScore = 0;
		for (const p of uniq) {
			const rx = new RegExp(`\\b${escapeRegex(p)}`, "gi");
			const hits = candidate.match(rx);
			if (hits) sScore += hits.length * (p.includes(" ") ? 18 : 12);
		}
		if (sScore > 0) {
			if (CLINICAL_DOSE_OR_ACTION_CUE_RX.test(candidate)) sScore += 6;
			if (candidate.length >= 45 && candidate.length <= maxLength + 40) sScore += 4;
			if (sScore > bestScore) {
				bestScore = sScore;
				bestWindow = candidate;
			}
		}
	}
	let excerpt;
	if (bestWindow) {
		if (bestWindow.length <= maxLength) excerpt = bestWindow;
		else {
			const matchRx = new RegExp(`\\b(?:${uniq.map((p) => escapeRegex(p)).join("|")})`, "i");
			const matchIdx = bestWindow.search(matchRx);
			if (matchIdx >= 0 && matchIdx > maxLength - 36) {
				const start = Math.max(0, matchIdx - Math.floor(maxLength * .35));
				const end = Math.min(bestWindow.length, start + maxLength);
				const prefix = start > 0 ? "…" : "";
				const suffix = end < bestWindow.length ? "…" : "";
				excerpt = `${prefix}${bestWindow.slice(start, end).trim()}${suffix}`;
			} else excerpt = `${bestWindow.slice(0, maxLength - 1).trimEnd()}…`;
		}
	} else {
		const firstRx = new RegExp(`\\b${escapeRegex(uniq[0])}`, "i");
		const idx = clean.search(firstRx);
		if (idx < 0) excerpt = clean.length > maxLength ? `${clean.slice(0, maxLength - 1).trimEnd()}…` : clean;
		else {
			const half = Math.floor((maxLength - uniq[0].length) / 2);
			const start = Math.max(0, idx - half);
			const end = Math.min(clean.length, start + maxLength);
			const prefix = start > 0 ? "…" : "";
			const suffix = end < clean.length ? "…" : "";
			excerpt = `${prefix}${clean.slice(start, end).trim()}${suffix}`;
		}
	}
	return {
		snippet: excerpt,
		segments: buildHighlightedSnippetSegments(excerpt, uniq)
	};
}
/**
* Splits a user-typed custom clinical query into phrase + meaningful tokens
* so typing e.g. "malignant hyperthermia dantrolene" matches both the full phrase and key terms.
*/
function parseCustomQueryTerms(customQuery) {
	const clean = cleanSpaces(customQuery);
	if (clean.length < 2) return [];
	const words = clean.split(" ").filter(Boolean);
	if (words.length === 1) return [clean];
	const terms = [clean];
	for (const w of words) {
		const trimmed = w.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9-]+$/g, "");
		if (trimmed.length >= 2 && (isUsefulToken(trimmed) || trimmed.length >= 4)) {
			if (!terms.some((t) => t.toLowerCase() === trimmed.toLowerCase())) terms.push(trimmed);
		}
	}
	return terms.slice(0, 5);
}
/**
* 100% Offline Clinical-Grade Cross-Textbook Lookup Engine (v3.0).
*
* Searches across other imported textbooks (topics & offline indexed pages),
* pinned clinical protocols/dosing bookmarks, user highlights/notes, and FSRS flashcards:
*  - Expands queries with UK/US medical orthography and anesthesia drug/acronym synonyms
*  - Ranks pages by match density, multi-term co-occurrence, and clinical action cues
*  - Automatically demotes bibliography/reference and back-of-book subject-index pages
*  - Builds highlighted multi-sentence clinical snippets
*  - Groups results cleanly by Textbook for side-by-side clinical comparison
*/
function buildCrossTextbookLookup(params) {
	const { activeBookId, activeTopicId = "", keywords, selectedKeyword, customQuery, scope = "all", books, annotations, cards, indexedPagesByBook, limit = 24 } = params;
	const trimmedCustom = cleanSpaces(customQuery ?? "");
	const activeQueryTerms = trimmedCustom.length >= 2 ? parseCustomQueryTerms(trimmedCustom) : selectedKeyword && cleanSpaces(selectedKeyword).length >= 2 ? [cleanSpaces(selectedKeyword)] : keywords.filter((k) => cleanSpaces(k).length >= 2);
	const emptyCounts = {
		topic: 0,
		page_text: 0,
		annotation: 0,
		bookmark: 0,
		card: 0
	};
	if (activeQueryTerms.length === 0) return {
		keywords,
		activeQueryTerms: [],
		expandedVariants: [],
		hits: [],
		bookGroups: [],
		otherBookHitCount: 0,
		otherBookVolumeCount: 0,
		countsByKind: emptyCounts
	};
	const compiledMatchers = buildCompiledMatchers(activeQueryTerms);
	const expandedVariants = Array.from(new Set(compiledMatchers.flatMap((m) => m.synonymMatchers.map((s) => formatDisplayKeyword(s.variant))))).slice(0, 8);
	const bookById = new Map(books.map((b) => [b.id, b]));
	const rawHits = [];
	const matchedTopicRangesByBook = /* @__PURE__ */ new Map();
	const includeTextbookSources = scope !== "notes_pins";
	const onlyOtherBooks = scope === "other_books";
	if (includeTextbookSources) for (const book of books) {
		const isOtherBook = book.id !== activeBookId;
		if (onlyOtherBooks && !isOtherBook) continue;
		for (const topic of book.topics) {
			if (topic.excluded || topic.isContainerNode) continue;
			if (book.id === activeBookId && activeTopicId && topic.id === activeTopicId) continue;
			const titleField = `${topic.title} ${topic.chapterTitle ?? ""} ${topic.subject ?? ""} ${(topic.subSections ?? []).map((s) => s.title).join(" ")} ${(topic.contextBreadcrumb ?? []).join(" ")}`;
			const proseField = `${topic.summary ?? ""} ${(topic.keyConcepts ?? []).join(" ")} ${topic.localExcerpt ?? ""} ${(topic.passages ?? []).map((p) => `${p.heading} ${p.excerpt}`).join(" ")}`;
			const titleEval = evaluateTextMatches(titleField, compiledMatchers);
			const proseEval = evaluateTextMatches(proseField, compiledMatchers);
			const combinedLabels = Array.from(/* @__PURE__ */ new Set([...titleEval.matchedLabels, ...proseEval.matchedLabels]));
			if (combinedLabels.length === 0) continue;
			const patterns = Array.from(/* @__PURE__ */ new Set([...titleEval.matchedPatterns, ...proseEval.matchedPatterns]));
			const baseScore = titleEval.score * 1.55 + proseEval.score * .85 + (isOtherBook ? 36 : 0);
			const { snippet, segments } = buildClinicalMatchSnippet(proseEval.matchedLabels.length > 0 && (topic.summary || topic.passages?.[0]?.excerpt || topic.localExcerpt) ? topic.summary || topic.passages?.[0]?.excerpt || topic.localExcerpt || "" : topic.summary ? topic.summary : topic.chapterTitle && topic.chapterTitle.toLowerCase() !== topic.title.toLowerCase() ? `${topic.chapterTitle} · pp. ${topic.startPage}–${topic.endPage}` : `Section · pp. ${topic.startPage}–${topic.endPage}`, patterns, 210);
			rawHits.push({
				id: `xref-topic-${book.id}-${topic.id}`,
				kind: "topic",
				bookId: book.id,
				bookTitle: book.title,
				isOtherBook,
				pageNumber: topic.startPage,
				topicId: topic.id,
				title: topic.title,
				snippet,
				snippetSegments: segments,
				matchedTerms: combinedLabels,
				matchedViaSynonym: titleEval.matchedViaSynonym ?? proseEval.matchedViaSynonym,
				matchCount: titleEval.totalOccurrences + proseEval.totalOccurrences,
				score: Math.round(baseScore),
				categoryLabel: isOtherBook ? "Chapter / Section" : "Related Chapter"
			});
			const ranges = matchedTopicRangesByBook.get(book.id) ?? [];
			ranges.push({
				start: topic.startPage,
				end: topic.endPage
			});
			matchedTopicRangesByBook.set(book.id, ranges);
		}
	}
	for (const book of books) {
		const isOtherBook = book.id !== activeBookId;
		if (onlyOtherBooks && !isOtherBook) continue;
		const bookmarks = book.bookmarks ?? [];
		for (const bm of bookmarks) {
			const catMeta = BOOKMARK_CATEGORY_META[bm.category] ?? BOOKMARK_CATEGORY_META.general;
			const evalRes = evaluateTextMatches(`${bm.label} ${catMeta.label}`, compiledMatchers);
			if (evalRes.matchedLabels.length === 0) continue;
			const { snippet, segments } = buildClinicalMatchSnippet(`${catMeta.label} pinned on p. ${bm.pageNumber} — ${bm.label}`, evalRes.matchedPatterns, 180);
			rawHits.push({
				id: `xref-bm-${book.id}-${bm.id}`,
				kind: "bookmark",
				bookId: book.id,
				bookTitle: book.title,
				isOtherBook,
				pageNumber: bm.pageNumber,
				title: bm.label,
				snippet,
				snippetSegments: segments,
				matchedTerms: evalRes.matchedLabels,
				matchedViaSynonym: evalRes.matchedViaSynonym,
				matchCount: evalRes.totalOccurrences,
				score: evalRes.score + 26 + (isOtherBook ? 18 : 0),
				categoryLabel: catMeta.shortLabel
			});
		}
	}
	for (const ann of annotations) {
		const isOtherBook = ann.bookId !== activeBookId;
		if (onlyOtherBooks && !isOtherBook) continue;
		const content = cleanSpaces(`${ann.selectedText ?? ""} ${ann.noteText ?? ""}`);
		if (!content) continue;
		const evalRes = evaluateTextMatches(content, compiledMatchers);
		if (evalRes.matchedLabels.length === 0) continue;
		const book = bookById.get(ann.bookId);
		const colorMeta = HIGHLIGHT_SEMANTIC_META[ann.color] ?? HIGHLIGHT_SEMANTIC_META.amber;
		const { snippet, segments } = buildClinicalMatchSnippet(content, evalRes.matchedPatterns, 210);
		rawHits.push({
			id: `xref-ann-${ann.id}`,
			kind: "annotation",
			bookId: ann.bookId,
			bookTitle: book?.title ?? "Textbook",
			isOtherBook,
			pageNumber: ann.pageNumber,
			title: ann.noteText?.trim() ? ann.noteText.trim().slice(0, 84) : `${colorMeta.shortLabel} Highlight`,
			snippet,
			snippetSegments: segments,
			matchedTerms: evalRes.matchedLabels,
			matchedViaSynonym: evalRes.matchedViaSynonym,
			matchCount: evalRes.totalOccurrences,
			score: evalRes.score + 20 + (isOtherBook ? 16 : 0),
			categoryLabel: colorMeta.shortLabel
		});
	}
	for (const card of cards) {
		const isOtherBook = card.bookId !== activeBookId && card.bookId !== "manual";
		if (onlyOtherBooks && !isOtherBook) continue;
		const evalRes = evaluateTextMatches(`${card.front} ${card.back} ${card.topicTitle}`, compiledMatchers);
		if (evalRes.matchedLabels.length === 0) continue;
		const { snippet, segments } = buildClinicalMatchSnippet(card.back, evalRes.matchedPatterns, 200);
		rawHits.push({
			id: `xref-card-${card.id}`,
			kind: "card",
			bookId: card.bookId,
			bookTitle: card.bookTitle,
			isOtherBook,
			pageNumber: card.pageNumber,
			topicId: card.topicId,
			title: card.front,
			snippet,
			snippetSegments: segments,
			matchedTerms: evalRes.matchedLabels,
			matchedViaSynonym: evalRes.matchedViaSynonym,
			matchCount: evalRes.totalOccurrences,
			score: evalRes.score + 18 + (isOtherBook ? 14 : 0),
			categoryLabel: "Flashcard"
		});
	}
	if (includeTextbookSources && indexedPagesByBook) {
		const activeBook = bookById.get(activeBookId);
		const activeTopic = activeTopicId ? activeBook?.topics.find((t) => t.id === activeTopicId) : void 0;
		for (const [bookId, entries] of Object.entries(indexedPagesByBook)) {
			const book = bookById.get(bookId);
			if (!book || entries.length === 0) continue;
			const isOtherBook = bookId !== activeBookId;
			if (onlyOtherBooks && !isOtherBook) continue;
			const coveredRanges = matchedTopicRangesByBook.get(bookId) ?? [];
			const pageCandidates = [];
			for (const entry of entries) {
				if (!entry.text || entry.text.length < 24) continue;
				if (!isOtherBook && activeTopic && entry.pageNumber >= activeTopic.startPage && entry.pageNumber <= activeTopic.endPage) continue;
				if (coveredRanges.some((r) => entry.pageNumber >= r.start && entry.pageNumber <= r.start + 1)) continue;
				const evalRes = evaluateTextMatches(entry.text, compiledMatchers);
				if (evalRes.matchedLabels.length === 0) continue;
				const isRef = Boolean(entry.isReferencePage) || detectReferenceOrIndexPage(entry.text);
				const clinicalCueBonus = CLINICAL_DOSE_OR_ACTION_CUE_RX.test(entry.text) ? 8 : 0;
				const refPenalty = isRef ? -42 : 0;
				const finalScore = Math.max(4, evalRes.score + clinicalCueBonus + refPenalty + (isOtherBook ? 30 : 4));
				const enclosingTopic = book.topics.find((t) => !t.excluded && !t.isContainerNode && entry.pageNumber >= t.startPage && entry.pageNumber <= t.endPage);
				const { snippet, segments } = buildClinicalMatchSnippet(entry.text, evalRes.matchedPatterns, 220);
				pageCandidates.push({
					id: `xref-page-${bookId}-${entry.pageNumber}`,
					kind: "page_text",
					bookId,
					bookTitle: book.title,
					isOtherBook,
					pageNumber: entry.pageNumber,
					topicId: enclosingTopic?.id,
					title: enclosingTopic ? enclosingTopic.title : `${book.title} · p. ${entry.pageNumber}`,
					snippet,
					snippetSegments: segments,
					matchedTerms: evalRes.matchedLabels,
					matchedViaSynonym: evalRes.matchedViaSynonym,
					matchCount: evalRes.totalOccurrences,
					score: Math.round(finalScore),
					categoryLabel: isRef ? "Reference / Index" : enclosingTopic ? "Clinical Passage" : "Indexed Page",
					isReferencePage: isRef
				});
			}
			pageCandidates.sort((a, b) => Number(Boolean(a.isReferencePage)) - Number(Boolean(b.isReferencePage)) || b.score - a.score || a.pageNumber - b.pageNumber);
			rawHits.push(...pageCandidates.slice(0, 4));
		}
	}
	rawHits.sort((a, b) => {
		const aRef = a.isReferencePage ? 1 : 0;
		const bRef = b.isReferencePage ? 1 : 0;
		if (aRef !== bRef) return aRef - bRef;
		if (b.score !== a.score) return b.score - a.score;
		if (a.isOtherBook !== b.isOtherBook) return a.isOtherBook ? -1 : 1;
		return a.pageNumber - b.pageNumber;
	});
	const perBookCount = /* @__PURE__ */ new Map();
	const finalHits = [];
	for (const hit of rawHits) {
		if (finalHits.length >= limit) break;
		const used = perBookCount.get(hit.bookId) ?? 0;
		if (used >= 5) continue;
		perBookCount.set(hit.bookId, used + 1);
		finalHits.push(hit);
	}
	const groupMap = /* @__PURE__ */ new Map();
	for (const hit of finalHits) {
		const arr = groupMap.get(hit.bookId) ?? [];
		arr.push(hit);
		groupMap.set(hit.bookId, arr);
	}
	const bookGroups = Array.from(groupMap.entries()).map(([bookId, hits]) => {
		const sortedBookHits = [...hits].sort((a, b) => b.score - a.score || a.pageNumber - b.pageNumber);
		const topHit = sortedBookHits[0];
		return {
			bookId,
			bookTitle: topHit.bookTitle,
			isOtherBook: topHit.isOtherBook,
			topScore: topHit.score,
			totalHitCount: sortedBookHits.length,
			topHit,
			extraHits: sortedBookHits.slice(1)
		};
	}).sort((a, b) => {
		if (a.isOtherBook !== b.isOtherBook) return a.isOtherBook ? -1 : 1;
		return b.topScore - a.topScore || a.bookTitle.localeCompare(b.bookTitle);
	});
	const countsByKind = {
		topic: 0,
		page_text: 0,
		annotation: 0,
		bookmark: 0,
		card: 0
	};
	let otherBookHitCount = 0;
	const otherBookIds = /* @__PURE__ */ new Set();
	for (const hit of finalHits) {
		countsByKind[hit.kind]++;
		if (hit.isOtherBook) {
			otherBookHitCount++;
			otherBookIds.add(hit.bookId);
		}
	}
	return {
		keywords,
		activeQueryTerms,
		expandedVariants,
		hits: finalHits,
		bookGroups,
		otherBookHitCount,
		otherBookVolumeCount: otherBookIds.size,
		countsByKind
	};
}
export { renderNativePdfPageToCanvas as a, getPdfEnginePreference as i, extractClinicalLookupKeywords as n, triggerNativePdfPrerender as o, clearNativePdfBookCache as r, sharedPdfDocumentPool as s, buildCrossTextbookLookup as t };
