(function() {
	// src/polyfills.ts
	/**
	* Safe runtime polyfills for HarmonyOS 3.0, Android System WebView, and E-Ink tablets
	* running Chromium 91–143 so pdfjs-dist v6+ never crashes on startup or page load.
	*/
	if (typeof Object.hasOwn !== "function") Object.hasOwn = function hasOwn(obj, prop) {
		return Object.prototype.hasOwnProperty.call(Object(obj), prop);
	};
	if (typeof globalThis.Iterator === "undefined") {
		const iterProto = Object.getPrototypeOf(Object.getPrototypeOf([][Symbol.iterator]()));
		const IteratorCtor = function Iterator() {};
		IteratorCtor.prototype = iterProto || {};
		IteratorCtor.from = function from(obj) {
			if (obj != null && typeof obj[Symbol.iterator] === "function") return obj[Symbol.iterator]();
			return obj;
		};
		globalThis.Iterator = IteratorCtor;
	}
	const u8Ctor = Uint8Array;
	if (typeof u8Ctor.fromBase64 !== "function" && typeof atob === "function") u8Ctor.fromBase64 = function fromBase64(str) {
		const clean = str.replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/");
		const binary = atob(clean);
		const bytes = new Uint8Array(binary.length);
		for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
		return bytes;
	};
	const u8Proto = Uint8Array.prototype;
	if (typeof u8Proto.toBase64 !== "function" && typeof btoa === "function") u8Proto.toBase64 = function toBase64() {
		let binary = "";
		const chunkSize = 32768;
		for (let i = 0; i < this.length; i += chunkSize) binary += String.fromCharCode(...this.subarray(i, i + chunkSize));
		return btoa(binary);
	};
	if (typeof Promise.withResolvers !== "function") Promise.withResolvers = function withResolvers() {
		let resolve;
		let reject;
		return {
			promise: new Promise((res, rej) => {
				resolve = res;
				reject = rej;
			}),
			resolve,
			reject
		};
	};
	if (typeof Promise.try !== "function") Promise.try = function promiseTry(fn, ...args) {
		return new Promise((resolve, reject) => {
			try {
				resolve(fn(...args));
			} catch (err) {
				reject(err);
			}
		});
	};
	if (typeof URL !== "undefined" && typeof URL.parse !== "function") URL.parse = function urlParse(url, base) {
		try {
			return base !== void 0 ? new URL(url, base) : new URL(url);
		} catch {
			return null;
		}
	};
	const mapProto = Map.prototype;
	if (typeof mapProto.getOrInsert !== "function") mapProto.getOrInsert = function getOrInsert(key, defaultValue) {
		if (this.has(key)) return this.get(key);
		this.set(key, defaultValue);
		return defaultValue;
	};
	if (typeof mapProto.getOrInsertComputed !== "function") mapProto.getOrInsertComputed = function getOrInsertComputed(key, callbackFn) {
		if (this.has(key)) return this.get(key);
		const value = callbackFn(key);
		this.set(key, value);
		return value;
	};
	const weakMapProto = WeakMap.prototype;
	if (typeof weakMapProto.getOrInsert !== "function") weakMapProto.getOrInsert = function getOrInsert(key, defaultValue) {
		if (this.has(key)) return this.get(key);
		this.set(key, defaultValue);
		return defaultValue;
	};
	if (typeof weakMapProto.getOrInsertComputed !== "function") weakMapProto.getOrInsertComputed = function getOrInsertComputed(key, callbackFn) {
		if (this.has(key)) return this.get(key);
		const value = callbackFn(key);
		this.set(key, value);
		return value;
	};
	// src/lib/bidiText.ts
	/**
	* Pure, DOM-free bidirectional (Arabic / Hebrew RTL + Latin LTR) text utilities
	* shared by search tokenization, PDF reflow (Web Worker safe), TTS voice switching,
	* and Anki/notes rendering.
	*/
	const RTL_CHAR_RE = /[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
	const RTL_CHAR_GLOBAL_RE = /[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/g;
	const LATIN_LETTER_GLOBAL_RE = /[A-Za-z\u00C0-\u024F]/g;
	/** Arabic Presentation Forms-A and B (glyph-shaped characters emitted by many Arabic PDFs). */
	const ARABIC_PRESENTATION_FORM_RE = /[\uFB50-\uFDFF\uFE70-\uFEFF]+/g;
	/**
	* Converts Arabic Presentation Forms (often stored in PDFs as isolated/medial/final glyph codes)
	* back into logical Unicode Arabic characters without altering Latin math symbols or superscripts.
	*/
	function normalizeArabicPresentationForms(text) {
		if (!text) return "";
		if (!/[\uFB50-\uFDFF\uFE70-\uFEFF]/.test(text)) return text;
		return text.replace(ARABIC_PRESENTATION_FORM_RE, (chunk) => chunk.normalize("NFKC"));
	}
	/**
	* Returns true when RTL letters dominate (or meaningfully represent) the text so a block,
	* table cell, or line should flow right-to-left.
	*/
	function isRtlDominant(text) {
		if (!text || !RTL_CHAR_RE.test(text)) return false;
		const rtlMatches = text.match(RTL_CHAR_GLOBAL_RE);
		const rtlCount = rtlMatches ? rtlMatches.length : 0;
		if (rtlCount === 0) return false;
		const latinMatches = text.match(LATIN_LETTER_GLOBAL_RE);
		const latinCount = latinMatches ? latinMatches.length : 0;
		if (latinCount === 0) return true;
		return rtlCount >= latinCount * .85;
	}
	/** Returns 'rtl' for RTL-dominant text, otherwise 'ltr'. */
	function getTextDirection(text) {
		return isRtlDominant(text) ? "rtl" : "ltr";
	}
	/**
	* Orders positioned spans inside a single horizontal PDF line in true reading order.
	* Pure LTR lines sort ascending by `x`. RTL-dominant lines sort descending by `x`
	* while keeping contiguous embedded LTR runs (English terms, drug doses, numbers) in LTR order.
	*/
	function orderRowSpansForReading(spans) {
		if (spans.length <= 1) {
			const onlyText = spans[0]?.str ?? "";
			return {
				spans: [...spans],
				isRtl: isRtlDominant(onlyText)
			};
		}
		if (!isRtlDominant(spans.map((s) => s.str).join(" "))) return {
			spans: [...spans].sort((a, b) => a.x - b.x),
			isRtl: false
		};
		const rtlSorted = [...spans].sort((a, b) => {
			const aW = typeof a.width === "number" && a.width > 0 ? a.width : 0;
			const bW = typeof b.width === "number" && b.width > 0 ? b.width : 0;
			const aRight = a.x + aW;
			return b.x + bW - aRight || b.x - a.x;
		});
		const isLtrToken = (sp) => {
			const s = sp.str.trim();
			if (!s || RTL_CHAR_RE.test(s)) return false;
			return /[A-Za-z0-9]/.test(s);
		};
		const isNeutralConnector = (sp) => {
			const s = sp.str.trim();
			if (!s || RTL_CHAR_RE.test(s)) return false;
			return !/[A-Za-z0-9]/.test(s) && /^[-–—,:;/.%+=<>≤≥±×÷()[\]°µμ]+$/.test(s);
		};
		const out = [];
		let i = 0;
		while (i < rtlSorted.length) {
			if (!isLtrToken(rtlSorted[i])) {
				out.push(rtlSorted[i]);
				i++;
				continue;
			}
			let j = i + 1;
			let lastLtrIdx = i;
			while (j < rtlSorted.length) {
				if (isLtrToken(rtlSorted[j])) {
					lastLtrIdx = j;
					j++;
					continue;
				}
				if (isNeutralConnector(rtlSorted[j])) {
					let k = j + 1;
					while (k < rtlSorted.length && isNeutralConnector(rtlSorted[k])) k++;
					if (k < rtlSorted.length && isLtrToken(rtlSorted[k])) {
						j = k + 1;
						lastLtrIdx = k;
						continue;
					}
				}
				break;
			}
			const endIdx = lastLtrIdx + 1;
			if (endIdx - i > 1) {
				const ltrRun = rtlSorted.slice(i, endIdx).sort((a, b) => a.x - b.x);
				out.push(...ltrRun);
			} else out.push(rtlSorted[i]);
			i = endIdx;
		}
		return {
			spans: out,
			isRtl: true
		};
	}
	// src/lib/pdfMarginChrome.ts
	const DOTTED_DIVIDER_RE = /^[.\-_·•—–=\s]{4,}$/;
	const BARE_PAGE_NUM_RE = /^\d{1,5}$/;
	const LABELED_PAGE_NUM_RE = /^(?:page|pg\.?|p\.?)\s*\d{1,5}(?:\s*(?:of|\/)\s*\d{1,5})?$/i;
	const ROMAN_PAGE_NUM_RE = /^[ivxlcdm]{1,7}$/i;
	const DECORATED_PAGE_NUM_RE = /^[-–—|•·[\]()\s]*\d{1,5}[-–—|•·[\]()\s]*$/;
	const WATERMARK_RE = /©|\bcopyright\b|\ball rights reserved\b|\bdownloaded\s+(?:from|for|by)\b|\bprinted\s+(?:from|for|by)\b|\blicensed\s+to\b|\bpersonal use only\b|\bsingle user\b|\bclinicalkey\b|\baccessmedicine\b|\bovid\b|\bwolters kluwer\b|\belsevier\b|\bmcgraw[\s-]*hill\b|\blippincott\b|\bspringer\b|\buptodate\b|^\s*(?:isbn|issn|doi)\b[:\s]/i;
	const URL_RE = /https?:\/\/\S+/i;
	const RUNNING_LABEL_PREFIX_RE = /^(?:chapter|section|part|unit|appendix|module)\s+(?:\d+|[ivxlcdm]+)\b/i;
	const FLANKING_PAGE_NUM_RE = /(?:^\d{1,5}\s+\S)|(?:\S\s+\d{1,5}$)/;
	const BODY_NUM_FALSE_POSITIVE_RE = /\b(?:mg|mcg|ug|ml|kg|mmhg|cmh2o|meq|iu|hours?|hrs?|days?|minutes?|mins?|seconds?|years?|patients?|table|figure|fig\.?)\s+\d+$/i;
	const TITLE_STOPWORDS = /* @__PURE__ */ new Set([
		"the",
		"and",
		"for",
		"from",
		"with",
		"edition",
		"textbook",
		"handbook",
		"clinical",
		"guide",
		"manual",
		"volume",
		"vol",
		"part",
		"chapter",
		"section",
		"page",
		"pages",
		"press",
		"medical",
		"medicine"
	]);
	function extractSignificantTokens(raw) {
		if (!raw) return [];
		const clean = raw.toLowerCase().replace(/['’]s\b/g, "").replace(/[^a-z0-9\s]/g, " ");
		const out = [];
		for (const part of clean.split(/\s+/)) if (part.length >= 3 && !TITLE_STOPWORDS.has(part) && !/^\d+$/.test(part)) out.push(part);
		return Array.from(new Set(out));
	}
	function lineMatchesTitleTokens(lineText, titleTokens) {
		if (titleTokens.length === 0) return false;
		const lineTokens = new Set(extractSignificantTokens(lineText));
		if (lineTokens.size === 0) return false;
		let hits = 0;
		for (const tk of titleTokens) if (lineTokens.has(tk)) hits++;
		if (titleTokens.length === 1) return hits >= 1 && lineTokens.size <= 6;
		if (titleTokens.length === 2) return hits >= 2 || hits >= 1 && lineTokens.size <= 4;
		return hits >= 2 || hits / titleTokens.length >= .5;
	}
	/**
	* Classifies top/bottom PDF margin chrome lines (running book/chapter titles,
	* headers, footers, bare/labeled page numbers, copyright/download watermarks)
	* while safeguarding genuine body prose and larger in-page section headings.
	*
	* Expects PDF user-space coordinates (bottom-left origin, higher Y = higher on page).
	* Returns a Set containing the 0-based indices into `lines` flagged as chrome.
	*/
	function classifyPageMarginChromeLines(lines, context) {
		const chromeIndices = /* @__PURE__ */ new Set();
		if (lines.length === 0) return chromeIndices;
		let maxY2 = 0;
		for (const line of lines) if (line.y2 > maxY2) maxY2 = line.y2;
		const pageHeight = context?.pageHeight && context.pageHeight > 100 ? context.pageHeight : Math.max(792, maxY2 + 36);
		const meta = lines.map((line, idx) => {
			const midY = (line.y1 + line.y2) * .5;
			return {
				idx,
				midY,
				yFraction: Math.max(0, Math.min(1, 1 - midY / pageHeight)),
				font: Math.max(4, line.fontSize ?? Math.max(4, line.y2 - line.y1)),
				text: line.text.replace(/\s+/g, " ").trim()
			};
		});
		for (const m of meta) if (m.text && DOTTED_DIVIDER_RE.test(m.text)) chromeIndices.add(m.idx);
		const topToBottom = [...meta].sort((a, b) => b.midY - a.midY);
		const interiorBody = topToBottom.filter((m) => m.yFraction >= .105 && m.yFraction <= .895 && m.text.length >= 16);
		const fontPool = interiorBody.length > 0 ? interiorBody : topToBottom.filter((m) => m.text.length >= 16);
		const fontSamples = (fontPool.length > 0 ? fontPool : topToBottom).map((m) => m.font).sort((a, b) => a - b);
		const medianBodyFont = fontSamples.length > 0 ? fontSamples[Math.floor(fontSamples.length * .5)] : 10.5;
		const lineSteps = [];
		for (let i = 1; i < interiorBody.length; i++) {
			const step = interiorBody[i - 1].midY - interiorBody[i].midY;
			if (step > 4 && step < medianBodyFont * 2.6) lineSteps.push(step);
		}
		lineSteps.sort((a, b) => a - b);
		const medianLineStep = lineSteps.length > 0 ? lineSteps[Math.floor(lineSteps.length * .5)] : medianBodyFont * 1.35;
		const bookTokens = extractSignificantTokens(context?.bookTitle);
		const topicTokens = extractSignificantTokens(context?.topicTitle);
		const isEdgeChromeCandidate = (m, edge, inwardGap) => {
			const text = m.text;
			if (!text) return false;
			if (chromeIndices.has(m.idx)) return true;
			const yf = m.yFraction;
			if (!(edge === "top" ? yf <= .115 : yf >= .885)) return false;
			if (text.length <= 160 && WATERMARK_RE.test(text)) return true;
			if ((edge === "top" ? yf <= .095 : yf >= .905) && text.length <= 120 && URL_RE.test(text)) return true;
			if (!(edge === "top" ? yf <= .095 : yf >= .905)) return false;
			if (BARE_PAGE_NUM_RE.test(text) || LABELED_PAGE_NUM_RE.test(text) || DECORATED_PAGE_NUM_RE.test(text)) return true;
			if ((edge === "top" ? yf <= .088 : yf >= .912) && ROMAN_PAGE_NUM_RE.test(text)) return true;
			if (m.font >= medianBodyFont * 1.16) return false;
			if (/[,;\-]$/.test(text) || /^[a-z]/.test(text)) return false;
			if ((edge === "top" ? yf <= .092 : yf >= .908) && text.length <= 100 && m.font <= medianBodyFont * 1.12 && FLANKING_PAGE_NUM_RE.test(text) && !/^\d{1,2}\.\s+[A-Z]/.test(text) && !BODY_NUM_FALSE_POSITIVE_RE.test(text)) return true;
			if (!(edge === "top" ? yf <= .088 : yf >= .912)) return false;
			if (text.length <= 105 && m.font <= medianBodyFont * 1.08) {
				if (lineMatchesTitleTokens(text, bookTokens) || lineMatchesTitleTokens(text, topicTokens)) return true;
				if (RUNNING_LABEL_PREFIX_RE.test(text) && ((edge === "top" ? yf <= .075 : yf >= .925) || inwardGap >= medianLineStep * 1.18)) return true;
			}
			if (text.length <= 90 && m.font <= medianBodyFont * .92 && ((edge === "top" ? yf <= .062 : yf >= .938) || inwardGap >= medianLineStep * 1.12)) return true;
			const isOuterMargin = edge === "top" ? yf <= .062 : yf >= .938;
			const isIsolatedFromBody = interiorBody.length === 0 || inwardGap >= medianLineStep * 1.24;
			if (isOuterMargin && isIsolatedFromBody && text.length <= 72 && m.font <= medianBodyFont * 1.05 && !/[.?!]$/.test(text)) return true;
			return false;
		};
		for (let i = 0; i < topToBottom.length; i++) {
			const cur = topToBottom[i];
			if (cur.yFraction > .115) break;
			const next = i + 1 < topToBottom.length ? topToBottom[i + 1] : null;
			if (isEdgeChromeCandidate(cur, "top", next ? cur.midY - next.midY : Number.POSITIVE_INFINITY)) chromeIndices.add(cur.idx);
			else break;
		}
		for (let i = topToBottom.length - 1; i >= 0; i--) {
			const cur = topToBottom[i];
			if (cur.yFraction < .885) break;
			const prev = i - 1 >= 0 ? topToBottom[i - 1] : null;
			if (isEdgeChromeCandidate(cur, "bottom", prev ? prev.midY - cur.midY : Number.POSITIVE_INFINITY)) chromeIndices.add(cur.idx);
			else break;
		}
		return chromeIndices;
	}
	// src/lib/pdfReflowPrimitives.ts
	const TABLE_CAPTION_RE = /^\s*(?:table|tab\.?|box)\s+\d+(?:[.-]\d+)?(?:[a-z])?(?:[:.\s\-–—]|$)/i;
	const FIGURE_CAPTION_RE = /^\s*(?:figure|fig\.?|algorithm|diagram|flowchart|chart|scheme|ecg|graph)\s+\d*(?:[.-]\d+)?(?:[a-z])?(?:[:.\s\-–—]|$)/i;
	const DOTTED_LEADER_RE = /^[.\u00B7\u2022…_\-–—\s'`,:;]{6,}$/;
	const BULLET_OR_LIST_MARKER_RE = /^([•●▪▸◦❖■◆\-–—]|\(\d{1,2}\)|\d{1,2}[.)]|\([a-zA-Z]\)|[a-z][.)]|[A-Z]\)|[A-Z]\.(?!\S))\s+(\S.*)$/;
	const TRAILING_HYPHEN_WORD_RE = /[a-z\u00DF-\u00FF]{2,}[-\u2010\u2011]\s*$/;
	const CONTINUATION_LOWER_RE = /^[a-z\u00DF-\u00FF]/;
	/**
	* Expands Unicode typographic ligatures (ff, fi, fl, ffi, ffl, st), PDF PUA bullet glyphs,
	* Unicode hyphens (\u2010, \u2011), and non-breaking spaces commonly emitted by medical PDFs.
	*/
	function normalizePdfTextLigatures(raw) {
		if (!raw) return "";
		return normalizeArabicPresentationForms(raw).replace(/\uFB00/g, "ff").replace(/\uFB01/g, "fi").replace(/\uFB02/g, "fl").replace(/\uFB03/g, "ffi").replace(/\uFB04/g, "ffl").replace(/\uFB05/g, "st").replace(/\uFB06/g, "st").replace(/[\uF0B7\u25CF\u2219]/g, "•").replace(/\uF0A7/g, "▪").replace(/[\uF0D8\u2023]/g, "▸").replace(/\u25E6/g, "◦").replace(/[\u2010\u2011]/g, "-").replace(/\u00A0/g, " ").replace(/[\u00AD\u200B\u200C\u200D\uFEFF]/g, "");
	}
	function getEffectiveSpanWidth(sp, textLen) {
		if (typeof sp.width === "number" && Number.isFinite(sp.width) && sp.width > 0) return sp.width;
		const len = textLen ?? normalizePdfTextLigatures(sp.str).trim().length;
		return Math.max(sp.fontSize * .35, len * sp.fontSize * .45);
	}
	function isFontBold(fontName) {
		return Boolean(fontName && /(?:bold|black|heavy|demi|semibold|extrabold|ultrabold|-bd\b|-medi\b|medium|\.b(?:i)?\b|cmbx)/i.test(fontName));
	}
	function isFontItalic(fontName) {
		return Boolean(fontName && /(?:italic|oblique|slant|-it\b|-obl\b|ital|\.i\b|\.bi\b|cmti)/i.test(fontName));
	}
	function isFontSans(sp) {
		if (typeof sp.isSans === "boolean") return sp.isSans;
		if (!sp.fontName) return false;
		if (/sans-serif|helvetica|arial|myriad|calibri|frutiger|univers|futura|inter|roboto|segoe|tahoma|verdana|gothic|gill|optima|trebuchet|avenir|proxima|lato|open\s*sans|source\s*sans/i.test(sp.fontName)) return true;
		return false;
	}
	function isNeutralBodyColor(hex) {
		if (!hex) return true;
		const clean = hex.replace("#", "");
		if (clean.length !== 6) return true;
		const r = parseInt(clean.slice(0, 2), 16);
		const g = parseInt(clean.slice(2, 4), 16);
		const b = parseInt(clean.slice(4, 6), 16);
		if (!Number.isFinite(r) || !Number.isFinite(g) || !Number.isFinite(b)) return true;
		const max = Math.max(r, g, b);
		const min = Math.min(r, g, b);
		if (max - min < 22 && (max < 95 || min > 235)) return true;
		return false;
	}
	function resolveSpanFontKey(sp) {
		if (sp.fontKey && sp.fontKey.trim()) return sp.fontKey.trim();
		if (!sp.fontName) return void 0;
		return sp.fontName.trim().split(/\s+/)[0] || void 0;
	}
	function normalizeInlineRuns(runs) {
		const merged = [];
		for (const run of runs) {
			if (!run.text) continue;
			const prev = merged[merged.length - 1];
			if (prev && Boolean(prev.bold) === Boolean(run.bold) && Boolean(prev.italic) === Boolean(run.italic) && Boolean(prev.sup) === Boolean(run.sup) && Boolean(prev.sub) === Boolean(run.sub) && Boolean(prev.sans) === Boolean(run.sans) && (prev.colorHex ?? "") === (run.colorHex ?? "")) prev.text += run.text;
			else merged.push({ ...run });
		}
		return merged;
	}
	function clampRect(r, pageWidth, pageHeight) {
		const x1 = Math.max(0, Math.min(pageWidth, Math.min(r.x1, r.x2)));
		const x2 = Math.max(0, Math.min(pageWidth, Math.max(r.x1, r.x2)));
		return {
			x1,
			y1: Math.max(0, Math.min(pageHeight, Math.min(r.y1, r.y2))),
			x2,
			y2: Math.max(0, Math.min(pageHeight, Math.max(r.y1, r.y2)))
		};
	}
	function rectsOverlapOrNear(a, b, pad) {
		return a.x1 <= b.x2 + pad && a.x2 >= b.x1 - pad && a.y1 <= b.y2 + pad && a.y2 >= b.y1 - pad;
	}
	function unionRects(a, b) {
		return {
			x1: Math.min(a.x1, b.x1),
			y1: Math.min(a.y1, b.y1),
			x2: Math.max(a.x2, b.x2),
			y2: Math.max(a.y2, b.y2)
		};
	}
	function spanCenterInRect(sp, rect, margin = 2) {
		const w = Math.max(sp.width, sp.str.trim().length * sp.fontSize * .42);
		const cx = sp.x + w * .5;
		const cy = sp.y + sp.fontSize * .35;
		return cx >= rect.x1 - margin && cx <= rect.x2 + margin && cy >= rect.y1 - margin && cy <= rect.y2 + margin;
	}
	function rectCenterInRect(inner, outer, margin = 2) {
		const cx = (inner.x1 + inner.x2) * .5;
		const cy = (inner.y1 + inner.y2) * .5;
		return cx >= outer.x1 - margin && cx <= outer.x2 + margin && cy >= outer.y1 - margin && cy <= outer.y2 + margin;
	}
	function filterOuterEdgeVerticalChrome(spans, pageWidth) {
		if (pageWidth <= 0 || spans.length === 0) return spans;
		return spans.filter((sp) => {
			const clean = normalizePdfTextLigatures(sp.str).trim();
			if (!clean) return false;
			const cx = sp.x + getEffectiveSpanWidth(sp, clean.length) * .5;
			const inSideMargin = cx <= pageWidth * .055 || cx >= pageWidth * .945;
			if (sp.isVerticalMargin && (cx <= pageWidth * .085 || cx >= pageWidth * .915)) return false;
			if (inSideMargin && clean.length <= 20 && (/^\d{1,4}$/.test(clean) || /^[A-Z\s]{3,20}$/.test(clean))) return false;
			return true;
		});
	}
	function groupSpansIntoRows(spans) {
		const valid = spans.filter((s) => normalizePdfTextLigatures(s.str).trim().length > 0);
		if (valid.length === 0) return [];
		const sorted = [...valid].sort((a, b) => b.y - a.y || a.x - b.x);
		const rawGroups = [];
		for (const sp of sorted) {
			const last = rawGroups[rawGroups.length - 1];
			const tol = Math.max(3.2, sp.fontSize * .45);
			if (last && Math.abs(last[0].y - sp.y) <= tol) last.push(sp);
			else rawGroups.push([sp]);
		}
		const rows = [];
		for (const group of rawGroups) {
			group.sort((a, b) => a.x - b.x);
			const cells = [];
			let fullText = "";
			let maxFont = 0;
			let prevRight = null;
			for (const sp of group) {
				const clean = normalizePdfTextLigatures(sp.str).replace(/\s+/g, " ").trim();
				if (!clean) continue;
				const estW = getEffectiveSpanWidth(sp, clean.length);
				const spRight = sp.x + estW;
				maxFont = Math.max(maxFont, sp.fontSize);
				const gap = prevRight !== null ? sp.x - prevRight : 0;
				const isCellBreak = prevRight !== null && gap >= Math.max(15, sp.fontSize * 1.65);
				if (cells.length === 0 || isCellBreak) cells.push({
					x1: sp.x,
					x2: spRight,
					text: clean
				});
				else {
					const cur = cells[cells.length - 1];
					cur.text = Boolean(sp.spaceBefore) || gap > Math.max(1, sp.fontSize * .12) ? `${cur.text} ${clean}` : `${cur.text}${clean}`;
					cur.x2 = Math.max(cur.x2, spRight);
				}
				if (fullText) {
					const needSpace = Boolean(sp.spaceBefore) || gap > Math.max(1, sp.fontSize * .12);
					fullText += needSpace ? ` ${clean}` : clean;
				} else fullText = clean;
				prevRight = spRight;
			}
			if (cells.length === 0) continue;
			const yAvg = group.reduce((sum, g) => sum + g.y, 0) / group.length;
			const yMin = Math.min(...group.map((g) => g.y - g.fontSize * .25));
			const yMax = Math.max(...group.map((g) => g.y + g.fontSize * .95));
			rows.push({
				yAvg,
				yMin,
				yMax,
				xMin: cells[0].x1,
				xMax: cells[cells.length - 1].x2,
				maxFont: maxFont || 10,
				text: fullText.replace(/\s+/g, " ").trim(),
				spans: group,
				cells
			});
		}
		return rows;
	}
	/**
	* Multi-column textbook layout detector (supports 1, 2, 3, or 4 columns).
	* Inspects horizontal gaps across body rows to locate persistent vertical gutters anywhere
	* across 15%–85% of page width, immune to single-column ligature/kerning span splits.
	*/
	function detectMultiColumnLayout(spans, pageWidth, pageHeight) {
		const defaultMid = pageWidth * .5;
		if (pageWidth <= 0 || pageHeight <= 0 || spans.length < 10) return {
			columnCount: 1,
			gutters: [],
			isTwoColumn: false,
			gutterX: defaultMid
		};
		const rows = groupSpansIntoRows(filterOuterEdgeVerticalChrome(spans, pageWidth)).filter((r) => {
			const yFrac = 1 - r.yAvg / pageHeight;
			return yFrac >= .055 && yFrac <= .945;
		});
		if (rows.length < 5) return {
			columnCount: 1,
			gutters: [],
			isTwoColumn: false,
			gutterX: defaultMid
		};
		const minGutterWidth = Math.max(10.5, pageWidth * .016);
		const minGutterX = pageWidth * .16;
		const maxGutterX = pageWidth * .84;
		const gapSamples = [];
		for (let rIdx = 0; rIdx < rows.length; rIdx++) {
			const row = rows[rIdx];
			if (row.xMax - row.xMin < pageWidth * .35) continue;
			if (row.text.split(/\s+/).filter(Boolean).length < 3) continue;
			const sorted = [...row.spans].sort((a, b) => a.x - b.x);
			let runningRight = -1e400;
			let leftChars = 0;
			const totalChars = sorted.reduce((sum, s) => sum + normalizePdfTextLigatures(s.str).trim().length, 0);
			for (let i = 0; i < sorted.length; i++) {
				const sp = sorted[i];
				const spLen = normalizePdfTextLigatures(sp.str).trim().length;
				const spRight = sp.x + getEffectiveSpanWidth(sp, spLen);
				if (i > 0 && runningRight > -1e400) {
					const gap = sp.x - runningRight;
					const gapMid = (runningRight + sp.x) * .5;
					const rightChars = totalChars - leftChars;
					if (gap >= minGutterWidth && gapMid >= minGutterX && gapMid <= maxGutterX && leftChars >= 4 && rightChars >= 4) gapSamples.push({
						mid: gapMid,
						rowIdx: rIdx
					});
				}
				leftChars += spLen;
				runningRight = Math.max(runningRight, spRight);
			}
		}
		if (gapSamples.length < 4) return {
			columnCount: 1,
			gutters: [],
			isTwoColumn: false,
			gutterX: defaultMid
		};
		const clusterTol = Math.max(18, pageWidth * .032);
		const sortedGaps = [...gapSamples].sort((a, b) => a.mid - b.mid);
		const clusters = [];
		for (const g of sortedGaps) {
			const last = clusters[clusters.length - 1];
			if (last && Math.abs(g.mid - last.center) <= clusterTol) {
				last.mids.push(g.mid);
				last.rowIndices.add(g.rowIdx);
				const sortedMids = [...last.mids].sort((a, b) => a - b);
				last.center = sortedMids[Math.floor(sortedMids.length * .5)];
			} else clusters.push({
				mids: [g.mid],
				rowIndices: /* @__PURE__ */ new Set([g.rowIdx]),
				center: g.mid
			});
		}
		const minColumnSpacing = pageWidth * .16;
		const strongGutters = [];
		const sortedBySupport = [...clusters].sort((a, b) => b.rowIndices.size - a.rowIndices.size);
		for (const cl of sortedBySupport) {
			if (cl.rowIndices.size < 4) continue;
			if (strongGutters.some((g) => Math.abs(g.x - cl.center) < minColumnSpacing)) continue;
			const gx = cl.center;
			let gutterHits = 0;
			let crossings = 0;
			for (let rIdx = 0; rIdx < rows.length; rIdx++) {
				const row = rows[rIdx];
				if (row.xMin >= gx - 8 || row.xMax <= gx + 8) continue;
				const sorted = [...row.spans].sort((a, b) => a.x - b.x);
				let hasGapAtGx = false;
				let runRight = -1e400;
				for (let i = 0; i < sorted.length; i++) {
					const sp = sorted[i];
					const spRight = sp.x + getEffectiveSpanWidth(sp);
					if (i > 0) {
						if (sp.x - runRight >= minGutterWidth * .85 && runRight <= gx + 14 && sp.x >= gx - 14) {
							hasGapAtGx = true;
							break;
						}
					}
					runRight = Math.max(runRight, spRight);
				}
				if (hasGapAtGx) gutterHits++;
				else crossings++;
			}
			const totalCrossable = gutterHits + crossings;
			if (totalCrossable > 0 && gutterHits >= 4 && gutterHits / totalCrossable >= .48 && crossings / totalCrossable < .34) strongGutters.push({
				x: gx,
				support: gutterHits,
				crossing: crossings
			});
		}
		if (strongGutters.length === 0) return {
			columnCount: 1,
			gutters: [],
			isTwoColumn: false,
			gutterX: defaultMid
		};
		const gutters = strongGutters.slice(0, 3).map((g) => g.x).sort((a, b) => a - b);
		const wideBodyRows = rows.filter((r) => r.xMax - r.xMin >= pageWidth * .45);
		if (wideBodyRows.length >= 6) {
			if (wideBodyRows.filter((row) => {
				const sorted = [...row.spans].sort((a, b) => a.x - b.x);
				let runRight = -1e400;
				for (let i = 0; i < sorted.length; i++) {
					const sp = sorted[i];
					const spRight = sp.x + getEffectiveSpanWidth(sp);
					if (i > 0) {
						if (sp.x - runRight >= minGutterWidth * .85 && gutters.some((gx) => runRight <= gx + 14 && sp.x >= gx - 14)) return true;
					}
					runRight = Math.max(runRight, spRight);
				}
				return false;
			}).length / wideBodyRows.length < .42) return {
				columnCount: 1,
				gutters: [],
				isTwoColumn: false,
				gutterX: defaultMid
			};
		}
		return {
			columnCount: gutters.length + 1,
			gutters,
			isTwoColumn: gutters.length === 1,
			gutterX: gutters[0] ?? defaultMid
		};
	}
	function rowLooksLikeMultiColumnProse(row, pageWidth, gutters) {
		if (row.cells.length < 2) return false;
		if (row.cells.length === 2) {
			const [c0, c1] = row.cells;
			const c0Words = c0.text.split(/\s+/).filter(Boolean).length;
			const c1Words = c1.text.split(/\s+/).filter(Boolean).length;
			const mid = pageWidth * .5;
			if (c0.x1 < mid * .48 && c0.x2 > mid * .78 && c1.x1 > mid * .92 && c1.x2 > pageWidth * .76 && c0Words >= 5 && c1Words >= 5 && c0.text.length >= 28 && c1.text.length >= 28) return true;
		}
		if (row.cells.filter((c) => BULLET_OR_LIST_MARKER_RE.test(c.text)).length >= 1 && row.cells.some((c) => c.text.length >= 26)) return true;
		const wordCounts = row.cells.map((c) => c.text.split(/\s+/).filter(Boolean).length);
		if (row.cells.filter((c, idx) => wordCounts[idx] >= 5 && c.text.length >= 26).length >= 2) {
			if (gutters.length >= 1) return true;
			if (wordCounts.reduce((a, b) => a + b, 0) / wordCounts.length >= 5.5) return true;
		}
		return false;
	}
	function shouldInsertSpaceBetweenSpans(fullText, clean, sp, prevEdge, lineBaseFont, lineBaseY, isRtl = false) {
		if (prevEdge === null || !fullText || fullText.endsWith(" ") || clean.startsWith(" ")) return false;
		const trimmedClean = clean.trimStart();
		if (!trimmedClean) return false;
		const isTinyScript = sp.fontSize <= lineBaseFont * .84 && Math.abs(sp.y - lineBaseY) >= 1.2 && trimmedClean.length <= 6;
		const spWidth = getEffectiveSpanWidth(sp, trimmedClean.length);
		const gap = isRtl ? prevEdge - (sp.x + spWidth) : sp.x - prevEdge;
		if (isTinyScript && gap < sp.fontSize * .55) return false;
		if (sp.spaceBefore) return true;
		if (gap > Math.max(1, sp.fontSize * .12)) return true;
		const prevChar = fullText[fullText.length - 1];
		const nextChar = trimmedClean[0];
		if (prevChar === ";" || prevChar === ":" || prevChar === ")" || prevChar === "؛") {
			if (/[\p{L}\p{N}(\[]/u.test(nextChar) && gap > -2.5) return true;
		}
		if (prevChar === "," || prevChar === "،") {
			const prevPrevChar = fullText.length >= 2 ? fullText[fullText.length - 2] : "";
			if (!(/\d/.test(prevPrevChar) && /\d/.test(nextChar)) && /[\p{L}\p{N}(\[]/u.test(nextChar) && gap > -2.5) return true;
		}
		return false;
	}
	/**
	* Joins wrapped lines into flowing prose while repairing end-of-line hyphenation
	* (e.g. "hyper-\ntension" -> "hypertension", preserving explicit compound words like "beta-blocker").
	*/
	function joinReflowLines(lines) {
		let out = "";
		for (const raw of lines) {
			const line = raw.replace(/\s+/g, " ").trim();
			if (!line) continue;
			if (!out) {
				out = line;
				continue;
			}
			if (TRAILING_HYPHEN_WORD_RE.test(out) && CONTINUATION_LOWER_RE.test(line)) out = `${out.replace(/[-\u2010\u2011]\s*$/, "")}${line}`;
			else out = `${out} ${line}`;
		}
		return out.replace(/\s+/g, " ").trim();
	}
	function buildStyledInlineRunsForChunk(chunkSpans, lineBaseFont, lineBaseY) {
		const ordered = orderRowSpansForReading(chunkSpans);
		const sorted = ordered.spans;
		const runs = [];
		let fullText = "";
		let prevEdge = null;
		let boldChars = 0;
		let sansChars = 0;
		let totalChars = 0;
		for (const sp of sorted) {
			const clean = normalizePdfTextLigatures(sp.str).replace(/\s+/g, " ");
			if (!clean.trim()) continue;
			const piece = shouldInsertSpaceBetweenSpans(fullText, clean, sp, prevEdge, lineBaseFont, lineBaseY, ordered.isRtl) ? ` ${clean.trimStart()}` : clean;
			const bold = isFontBold(sp.fontName);
			const italic = isFontItalic(sp.fontName);
			const sans = isFontSans(sp);
			const colorHex = !isNeutralBodyColor(sp.colorHex) ? sp.colorHex : void 0;
			const trimmedClean = clean.trim();
			const isTinyScript = sp.fontSize <= lineBaseFont * .84 && trimmedClean.length <= 8;
			const sup = isTinyScript && sp.y - lineBaseY >= 1.35;
			const sub = isTinyScript && !sup && lineBaseY - sp.y >= 1.1;
			runs.push({
				text: piece,
				bold: bold || void 0,
				italic: italic || void 0,
				sup: sup || void 0,
				sub: sub || void 0,
				sans: sans || void 0,
				colorHex
			});
			fullText += piece;
			totalChars += trimmedClean.length;
			if (bold) boldChars += trimmedClean.length;
			if (sans) sansChars += trimmedClean.length;
			const effW = getEffectiveSpanWidth(sp, trimmedClean.length);
			prevEdge = ordered.isRtl ? sp.x : sp.x + effW;
		}
		const trimmed = fullText.replace(/\s+/g, " ").trim();
		const normalizedRuns = normalizeInlineRuns(runs.map((r, idx) => idx === 0 ? {
			...r,
			text: r.text.trimStart()
		} : r));
		if (normalizedRuns.length > 0) normalizedRuns[normalizedRuns.length - 1].text = normalizedRuns[normalizedRuns.length - 1].text.trimEnd();
		const hasNumericUnit = /\d/.test(trimmed) && /(?:\d|mg|mcg|mL|L|mmHg|cmH2O|%|ms|min|hr|h\b|kg|IV|PO|IM|SC)/i.test(trimmed);
		return {
			text: trimmed,
			runs: normalizedRuns.filter((r) => r.text.length > 0),
			isBold: totalChars > 0 && boldChars / totalChars >= .6,
			isSans: totalChars > 0 && sansChars / totalChars >= .6,
			hasNumericUnit
		};
	}
	// src/lib/pdfReflowTables.ts
	/**
	* Detects borderless or minimal-rule multi-column clinical tables purely from positioned text spans.
	* Carefully distinguishes structured tables (e.g. dosing regimens, lab reference grids) from
	* 2-column and 3-column textbook prose.
	*/
	function detectTabularRegionsFromSpans(page) {
		const { pageWidth, pageHeight, spans } = page;
		if (pageWidth <= 0 || pageHeight <= 0 || spans.length < 4) return [];
		const cleanSpans = filterOuterEdgeVerticalChrome(spans, pageWidth);
		const layout = detectMultiColumnLayout(cleanSpans, pageWidth, pageHeight);
		const rows = groupSpansIntoRows(cleanSpans).filter((r) => {
			const yFrac = 1 - r.yAvg / pageHeight;
			return yFrac >= .055 && yFrac <= .945;
		});
		if (rows.length < 2) return [];
		const results = [];
		let i = 0;
		while (i < rows.length) {
			let captionRow = null;
			let startIdx = i;
			if (TABLE_CAPTION_RE.test(rows[i].text) && i + 1 < rows.length) {
				captionRow = rows[i];
				startIdx = i + 1;
			}
			const firstRow = rows[startIdx];
			if (!firstRow || firstRow.cells.length < 2 || !captionRow && rowLooksLikeMultiColumnProse(firstRow, pageWidth, layout.gutters)) {
				i++;
				continue;
			}
			const run = [firstRow];
			let j = startIdx + 1;
			while (j < rows.length) {
				const prev = run[run.length - 1];
				const cur = rows[j];
				const vGap = prev.yAvg - cur.yAvg;
				if (vGap < 0 || vGap > Math.max(36, prev.maxFont * 3.4)) break;
				if (cur.cells.length < 2 || !captionRow && rowLooksLikeMultiColumnProse(cur, pageWidth, layout.gutters)) break;
				const refCols = prev.cells.map((c) => c.x1);
				if (cur.cells.filter((c) => refCols.some((rx) => Math.abs(c.x1 - rx) <= 28)).length < 2 && cur.cells.length < 3) break;
				run.push(cur);
				j++;
			}
			if (!captionRow && startIdx > 0) {
				const prevRow = rows[startIdx - 1];
				const gapToCaption = prevRow.yAvg - firstRow.yAvg;
				if (gapToCaption >= 0 && gapToCaption <= 34 && TABLE_CAPTION_RE.test(prevRow.text)) captionRow = prevRow;
			}
			const allRunCells = run.flatMap((r) => r.cells);
			const totalCellWords = allRunCells.reduce((sum, c) => sum + c.text.split(/\s+/).filter(Boolean).length, 0);
			const avgWordsPerCell = allRunCells.length > 0 ? totalCellWords / allRunCells.length : 0;
			const bulletRowCount = run.filter((r) => r.cells.some((c) => BULLET_OR_LIST_MARKER_RE.test(c.text))).length;
			const hasThreePlusCols = run.filter((r) => r.cells.length >= 3).length >= 2;
			const compactValueRows = run.filter((r) => r.cells.some((c) => c.text.length <= 28 && /\d|mg|mcg|mL|mmHg|cmH2O|%|>=|<=|\bIV\b|\bPO\b/i.test(c.text))).length;
			if (!(!captionRow && (bulletRowCount >= 1 || avgWordsPerCell > 4.4 || layout.gutters.length >= 1 && compactValueRows < Math.ceil(run.length * .55))) && (captionRow !== null && run.length >= 2 || run.length >= 3 && (hasThreePlusCols || compactValueRows >= 2))) {
				const includedRows = captionRow ? [captionRow, ...run] : run;
				const clamped = clampRect({
					x1: Math.min(...includedRows.map((r) => r.xMin)) - 8,
					x2: Math.max(...includedRows.map((r) => r.xMax)) + 8,
					y1: Math.min(...includedRows.map((r) => r.yMin)) - 6,
					y2: Math.max(...includedRows.map((r) => r.yMax)) + 6
				}, pageWidth, pageHeight);
				if (clamped.x2 - clamped.x1 >= 120 && clamped.y2 - clamped.y1 >= 34) results.push({
					rect: clamped,
					caption: captionRow?.text
				});
				i = j;
			} else i++;
		}
		return results;
	}
	/**
	* Extracts a clean structured ReflowTableData grid from positioned spans inside a table bounding rect.
	* Supports multi-row super-headers (colSpan / header rowSpan) and multi-column hierarchical body rowSpans.
	*/
	function extractStructuredTableDataFromSpans(spans, rect, caption) {
		const insideSpans = spans.filter((sp) => normalizePdfTextLigatures(sp.str).trim().length > 0 && spanCenterInRect(sp, rect, 4));
		if (insideSpans.length < 4) return null;
		const sorted = [...insideSpans].sort((a, b) => b.y - a.y || a.x - b.x);
		const rawRowGroups = [];
		for (const sp of sorted) {
			const last = rawRowGroups[rawRowGroups.length - 1];
			const tol = Math.max(3.2, sp.fontSize * .45);
			if (last && Math.abs(last[0].y - sp.y) <= tol) last.push(sp);
			else rawRowGroups.push([sp]);
		}
		const normalizedCaption = caption ? normalizePdfTextLigatures(caption).replace(/\s+/g, " ").trim().toLowerCase() : "";
		let resolvedCaption = caption;
		const filteredRowGroups = [];
		for (const group of rawRowGroups) {
			group.sort((a, b) => a.x - b.x);
			const rowText = group.map((s) => normalizePdfTextLigatures(s.str).trim()).filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
			if (!rowText || DOTTED_LEADER_RE.test(rowText)) continue;
			if (normalizedCaption && rowText.toLowerCase() === normalizedCaption) continue;
			if (filteredRowGroups.length === 0 && TABLE_CAPTION_RE.test(rowText)) {
				resolvedCaption = resolvedCaption || rowText;
				continue;
			}
			filteredRowGroups.push(group);
		}
		if (filteredRowGroups.length < 2) return null;
		const rawRows = [];
		const allFontSamples = insideSpans.map((s) => s.fontSize).sort((a, b) => a - b);
		const medianFont = allFontSamples[Math.floor(allFontSamples.length * .5)] || 9.5;
		for (const group of filteredRowGroups) {
			const primary = group.filter((g) => g.fontSize >= medianFont * .8);
			const baseSource = primary.length > 0 ? primary : group;
			const lineBaseY = baseSource.reduce((s, g) => s + g.y, 0) / baseSource.length;
			const lineBaseFont = Math.max(...baseSource.map((g) => g.fontSize));
			const maxFont = Math.max(...group.map((g) => g.fontSize));
			const chunkSpansList = [];
			let prevRight = null;
			for (const sp of group) {
				const clean = normalizePdfTextLigatures(sp.str).trim();
				if (!clean) continue;
				const w = getEffectiveSpanWidth(sp, clean.length);
				const gap = prevRight !== null ? sp.x - prevRight : 0;
				const isCellGap = prevRight !== null && gap >= Math.max(10.5, lineBaseFont * 1.15);
				if (chunkSpansList.length === 0 || isCellGap) chunkSpansList.push([sp]);
				else chunkSpansList[chunkSpansList.length - 1].push(sp);
				prevRight = Math.max(prevRight ?? -1e400, sp.x + w);
			}
			const chunks = [];
			for (const cSpans of chunkSpansList) {
				const styled = buildStyledInlineRunsForChunk(cSpans, lineBaseFont, lineBaseY);
				if (!styled.text) continue;
				chunks.push({
					x1: Math.min(...cSpans.map((s) => s.x)),
					x2: Math.max(...cSpans.map((s) => s.x + getEffectiveSpanWidth(s))),
					spans: cSpans,
					...styled
				});
			}
			if (chunks.length > 0) rawRows.push({
				yAvg: lineBaseY,
				maxFont,
				chunks
			});
		}
		if (rawRows.length < 2) return null;
		const anchorTol = Math.max(18, medianFont * 1.8);
		const allStarts = rawRows.flatMap((r) => r.chunks.map((c) => c.x1)).sort((a, b) => a - b);
		const anchorClusters = [];
		for (const x of allStarts) {
			const last = anchorClusters[anchorClusters.length - 1];
			if (last && Math.abs(x - last[0]) <= anchorTol) last.push(x);
			else anchorClusters.push([x]);
		}
		const multiRowClusters = anchorClusters.filter((c) => c.length >= 2);
		const colAnchors = (rawRows.length >= 3 && multiRowClusters.length >= 2 ? anchorClusters.filter((c) => {
			if (c.length >= 2) return true;
			const xAvg = c[0];
			const minMulti = multiRowClusters[0][0];
			const maxMulti = multiRowClusters[multiRowClusters.length - 1][0];
			return xAvg < minMulti - anchorTol || xAvg > maxMulti + anchorTol;
		}) : anchorClusters).map((c) => c.reduce((s, v) => s + v, 0) / c.length);
		if (colAnchors.length < 2 || colAnchors.length > 7) return null;
		const colCount = colAnchors.length;
		const colRightBounds = colAnchors.map((a, idx) => idx + 1 < colAnchors.length ? colAnchors[idx + 1] - 6 : a + 120);
		for (const r of rawRows) if (r.chunks.length >= colCount) r.chunks.forEach((chunk, idx) => {
			if (idx < colCount) colRightBounds[idx] = Math.max(colRightBounds[idx], chunk.x2);
		});
		const colCenters = colAnchors.map((left, idx) => {
			return (left + (idx + 1 < colCount ? colAnchors[idx + 1] - 6 : Math.max(left + 40, colRightBounds[idx]))) * .5;
		});
		const findStartCol = (chunk) => {
			let bestIdx = 0;
			let bestDist = 1e400;
			for (let c = 0; c < colCount; c++) {
				const d = Math.abs(chunk.x1 - colAnchors[c]);
				if (d < bestDist) {
					bestDist = d;
					bestIdx = c;
				}
			}
			return bestIdx;
		};
		const mappedRows = [];
		for (const r of rawRows) {
			const slots = new Array(colCount).fill(null);
			const coveredByColSpan = new Array(colCount).fill(false);
			const sortedChunks = [...r.chunks].sort((a, b) => a.x1 - b.x1);
			for (let cIdx = 0; cIdx < sortedChunks.length; cIdx++) {
				const chunk = sortedChunks[cIdx];
				const nextChunk = sortedChunks[cIdx + 1];
				let startCol = findStartCol(chunk);
				const chunkMid = (chunk.x1 + chunk.x2) * .5;
				if (chunk.x1 > colAnchors[startCol] + anchorTol && startCol + 1 < colCount) {
					for (let k = startCol; k < colCount; k++) if (chunk.x1 <= colCenters[k] + 10) {
						startCol = k;
						break;
					}
				}
				if (slots[startCol] !== null || coveredByColSpan[startCol]) return null;
				const nextOccupiedCol = nextChunk ? findStartCol(nextChunk) : colCount;
				let endCol = startCol;
				for (let k = startCol + 1; k < nextOccupiedCol; k++) {
					const reachesCol = chunk.x2 >= colAnchors[k] + 8;
					const centeredOverSpan = chunk.x1 <= colCenters[startCol] + 14 && chunkMid >= colAnchors[k] - 12 && sortedChunks.length < colCount;
					if (reachesCol || centeredOverSpan) endCol = k;
					else break;
				}
				const colSpan = endCol - startCol + 1;
				slots[startCol] = {
					chunk,
					startCol,
					colSpan
				};
				for (let k = startCol + 1; k <= endCol; k++) coveredByColSpan[k] = true;
			}
			const placedList = slots.filter((s) => Boolean(s));
			const singleColCount = placedList.filter((s) => s.colSpan === 1).length;
			const prevRow = mappedRows[mappedRows.length - 1];
			const vGap = prevRow ? prevRow.lastLineY - r.yAvg : 1e400;
			if (prevRow && placedList.length === 1 && singleColCount === 1 && vGap > 0 && vGap <= Math.max(prevRow.maxFont, r.maxFont) * 1.65) {
				const targetCol = placedList[0].startCol;
				const existing = prevRow.slots[targetCol];
				const cont = placedList[0].chunk;
				const prevFilledOtherCol = prevRow.slots.some((s, idx) => idx !== targetCol && Boolean(s));
				const contStartsLowerOrPunct = /^[a-z(\-,;]/.test(cont.text);
				const prevEndsIncomplete = Boolean(existing) && (/[-\u2010\u2011&,\/]$/.test(existing.chunk.text) || /\b(?:of|and|or|for|with|in|to|by)$/i.test(existing.chunk.text));
				const sameBoldLabelStyle = Boolean(existing) && existing.chunk.isBold && cont.isBold && !prevRow.isBoldDominant;
				const canMergeNonZeroCol = targetCol > 0 && (mappedRows.length >= 2 || !prevRow.isBoldDominant || contStartsLowerOrPunct || prevEndsIncomplete);
				const canMergeColZeroWrap = targetCol === 0 && prevFilledOtherCol && (contStartsLowerOrPunct || prevEndsIncomplete || sameBoldLabelStyle);
				if (existing && existing.colSpan === 1 && (canMergeNonZeroCol || canMergeColZeroWrap)) {
					existing.chunk.text = joinReflowLines([existing.chunk.text, cont.text]);
					existing.chunk.runs = normalizeInlineRuns([
						...existing.chunk.runs,
						{ text: " " },
						...cont.runs
					]);
					existing.chunk.isBold = existing.chunk.isBold && cont.isBold;
					existing.chunk.hasNumericUnit = existing.chunk.hasNumericUnit || cont.hasNumericUnit;
					prevRow.lastLineY = r.yAvg;
					continue;
				}
			}
			const boldPlaced = placedList.filter((p) => p.chunk.isBold).length;
			mappedRows.push({
				slots,
				coveredByColSpan,
				yAvg: r.yAvg,
				lastLineY: r.yAvg,
				maxFont: r.maxFont,
				isBoldDominant: placedList.length > 0 && boldPlaced >= Math.ceil(placedList.length * .7)
			});
		}
		if (mappedRows.length < 2) return null;
		if (mappedRows.filter((r) => {
			return r.slots.reduce((sum, s) => sum + (s ? s.colSpan : 0), 0) >= 2;
		}).length < Math.ceil(mappedRows.length * .6)) return null;
		const maxAllowedCellChars = colCount === 2 && mappedRows.every((r) => {
			const left = r.slots[0];
			if (!left) return true;
			return left.colSpan === 1 && left.chunk.text.length <= 42 && left.chunk.text.split(/\s+/).filter(Boolean).length <= 5;
		}) && mappedRows.some((r) => {
			const right = r.slots[1];
			return Boolean(right && right.chunk.text.length > 100);
		}) ? 1600 : 220;
		if (mappedRows.some((r) => r.slots.some((s) => s && s.chunk.text.length > maxAllowedCellChars))) return null;
		const toTableCell = (chunk, isHeader, opts) => {
			if (!chunk) return {
				text: "",
				runs: [],
				isHeader,
				align: "left"
			};
			const isRightAligned = !isHeader && !(opts?.colSpan && opts.colSpan > 1) && chunk.text.length <= 16 && /^[<>≤≥±~]?\s*\d+(?:[.,–\-/]\d+)?(?:\s*(?:%|mg|mcg|g|kg|mL|L|mmHg|cmH2O|ms|min|s|h|hr|IU|U))?$/i.test(chunk.text);
			const colSpan = opts?.colSpan && opts.colSpan > 1 ? opts.colSpan : void 0;
			const rowSpan = opts?.rowSpan && opts.rowSpan > 1 ? opts.rowSpan : void 0;
			const cellDir = isRtlDominant(chunk.text) ? "rtl" : void 0;
			return {
				text: chunk.text,
				runs: chunk.runs,
				isHeader,
				align: colSpan && (isHeader || opts?.centerIfSpanned) ? "center" : isRightAligned ? "right" : "left",
				...cellDir ? { dir: cellDir } : void 0,
				...colSpan ? { colSpan } : void 0,
				...rowSpan ? { rowSpan } : void 0
			};
		};
		const firstPlaced = mappedRows[0].slots.filter((s) => Boolean(s));
		const bodyChunksAfter0 = mappedRows.slice(1).flatMap((r) => r.slots.filter((s) => Boolean(s)).map((s) => s.chunk));
		const firstNumericCount = firstPlaced.filter((s) => s.chunk.hasNumericUnit).length;
		const bodyNumericCount = bodyChunksAfter0.filter((c) => c.hasNumericUnit).length;
		const firstConcise = firstPlaced.every((s) => s.chunk.text.split(/\s+/).length <= 5);
		const firstHasSpans = firstPlaced.some((s) => s.colSpan > 1);
		const firstSansDominantHeader = firstConcise && firstPlaced.every((s) => s.chunk.isSans) && bodyChunksAfter0.some((c) => !c.isSans);
		const hasSingleOrMultiHeader = mappedRows.length >= 2 && (firstPlaced.length >= 2 || firstHasSpans) && (mappedRows[0].isBoldDominant && firstConcise && bodyChunksAfter0.some((c) => !c.isBold) || firstSansDominantHeader || firstNumericCount === 0 && bodyNumericCount > 0 && firstConcise || Boolean(resolvedCaption) && firstNumericCount === 0 && firstConcise || firstHasSpans && firstNumericCount === 0);
		let headerRowCount = hasSingleOrMultiHeader ? 1 : 0;
		if (hasSingleOrMultiHeader && mappedRows.length >= 3) {
			const row1 = mappedRows[1];
			const row1Placed = row1.slots.filter((s) => Boolean(s));
			const row1Numeric = row1Placed.filter((s) => s.chunk.hasNumericUnit).length;
			const row1Concise = row1Placed.length >= 1 && row1Placed.every((s) => s.chunk.text.split(/\s+/).length <= 4);
			const row1FillsSubColsUnderGroup = firstPlaced.some((s) => s.colSpan > 1) && row1Placed.some((s) => firstPlaced.some((g) => g.colSpan > 1 && s.startCol >= g.startCol && s.startCol < g.startCol + g.colSpan));
			if (row1Numeric === 0 && row1Concise && (row1.isBoldDominant || row1FillsSubColsUnderGroup) && mappedRows.length >= 3) headerRowCount = 2;
		}
		const headerRows = [];
		if (headerRowCount === 1) {
			const r0 = mappedRows[0];
			const rowCells = [];
			for (let c = 0; c < colCount; c++) {
				if (r0.coveredByColSpan[c]) continue;
				const cell = r0.slots[c];
				rowCells.push(toTableCell(cell?.chunk ?? null, true, { colSpan: cell?.colSpan }));
			}
			headerRows.push(rowCells);
		} else if (headerRowCount === 2) {
			const r0 = mappedRows[0];
			const r1 = mappedRows[1];
			const row0Out = [];
			const row1Out = [];
			const skippedRow1Cols = /* @__PURE__ */ new Set();
			for (let c = 0; c < colCount; c++) {
				if (r0.coveredByColSpan[c]) continue;
				const cell0 = r0.slots[c];
				if (cell0 && cell0.colSpan === 1 && !r1.slots[c] && !r1.coveredByColSpan[c]) {
					row0Out.push(toTableCell(cell0.chunk, true, { rowSpan: 2 }));
					skippedRow1Cols.add(c);
				} else row0Out.push(toTableCell(cell0?.chunk ?? null, true, { colSpan: cell0?.colSpan }));
			}
			for (let c = 0; c < colCount; c++) {
				if (skippedRow1Cols.has(c) || r1.coveredByColSpan[c]) continue;
				const cell1 = r1.slots[c];
				row1Out.push(toTableCell(cell1?.chunk ?? null, true, { colSpan: cell1?.colSpan }));
			}
			headerRows.push(row0Out);
			if (row1Out.length > 0) headerRows.push(row1Out);
		}
		const leafHeaders = headerRowCount > 0 ? mappedRows[headerRowCount - 1].slots.map((s, c) => toTableCell(s?.chunk ?? mappedRows[0].slots[c]?.chunk ?? null, true)) : [];
		const dataRowSlice = mappedRows.slice(headerRowCount);
		if (dataRowSlice.length === 0) return null;
		const rowCount = dataRowSlice.length;
		const maxGroupingCols = Math.min(colCount - 1, 2);
		const bodyRowSpans = Array.from({ length: rowCount }, () => new Array(colCount).fill(1));
		const bodySkipped = Array.from({ length: rowCount }, () => new Array(colCount).fill(false));
		const groupBoundaryEnd = Array.from({ length: maxGroupingCols }, () => new Array(rowCount).fill(rowCount - 1));
		for (let c = 0; c < maxGroupingCols; c++) {
			const colPopulated = dataRowSlice.filter((r) => Boolean(r.slots[c])).length;
			const allowColSpan = rowCount >= 2 && colPopulated >= 1 && colPopulated < rowCount && colPopulated / rowCount >= (c === 0 ? .25 : .2);
			let r = 0;
			while (r < rowCount) {
				const parentMaxEnd = c > 0 ? groupBoundaryEnd[c - 1][r] : rowCount - 1;
				const anchorSlot = dataRowSlice[r].slots[c];
				const looksCategorical = anchorSlot && anchorSlot.colSpan === 1 && !dataRowSlice[r].coveredByColSpan[c] && (!anchorSlot.chunk.hasNumericUnit || c === 0);
				if (allowColSpan && looksCategorical) {
					let spanEnd = r;
					while (spanEnd + 1 <= parentMaxEnd && !dataRowSlice[spanEnd + 1].slots[c] && !dataRowSlice[spanEnd + 1].coveredByColSpan[c] && dataRowSlice[spanEnd + 1].slots.slice(c + 1).some(Boolean)) spanEnd++;
					if (spanEnd > r) {
						bodyRowSpans[r][c] = spanEnd - r + 1;
						for (let k = r + 1; k <= spanEnd; k++) bodySkipped[k][c] = true;
					}
					for (let k = r; k <= spanEnd; k++) groupBoundaryEnd[c][k] = spanEnd;
					r = spanEnd + 1;
				} else {
					groupBoundaryEnd[c][r] = r;
					r++;
				}
			}
		}
		const rows = dataRowSlice.map((r, rIdx) => {
			const outCells = [];
			for (let c = 0; c < colCount; c++) {
				if (r.coveredByColSpan[c]) continue;
				if (bodySkipped[rIdx][c]) continue;
				const cell = r.slots[c];
				const rowSpan = bodyRowSpans[rIdx][c];
				outCells.push(toTableCell(cell?.chunk ?? null, false, {
					colSpan: cell?.colSpan,
					rowSpan,
					centerIfSpanned: Boolean(cell && cell.colSpan >= colCount)
				}));
			}
			return outCells;
		});
		const tableDir = getTextDirection([
			resolvedCaption ?? "",
			...leafHeaders.map((c) => c.text),
			...rows.slice(0, 6).flatMap((r) => r.map((c) => c.text))
		].join(" "));
		return {
			caption: resolvedCaption,
			headers: leafHeaders,
			...headerRows.length > 0 ? { headerRows } : void 0,
			rows,
			hasHeaderRow: headerRowCount > 0,
			columnCount: colCount,
			...tableDir === "rtl" ? { dir: "rtl" } : void 0
		};
	}
	// src/lib/pdfReflowEngine.ts
	function findCaptionNearRect(rows, rect, preferredKind) {
		const insideRows = rows.filter((r) => r.xMax >= rect.x1 - 8 && r.xMin <= rect.x2 + 8 && r.yAvg >= rect.y1 - 4 && r.yAvg <= rect.y2 + 6);
		const adjacentRows = rows.filter((r) => r.xMax >= rect.x1 - 12 && r.xMin <= rect.x2 + 12 && (r.yAvg > rect.y2 && r.yAvg <= rect.y2 + 30 || r.yAvg < rect.y1 && r.yAvg >= rect.y1 - 30));
		const candidates = [...insideRows, ...adjacentRows];
		const primaryRe = preferredKind === "table" ? TABLE_CAPTION_RE : FIGURE_CAPTION_RE;
		const secondaryRe = preferredKind === "table" ? FIGURE_CAPTION_RE : TABLE_CAPTION_RE;
		const primaryMatch = candidates.find((r) => primaryRe.test(r.text));
		if (primaryMatch) return primaryMatch.text;
		const secondaryMatch = candidates.find((r) => secondaryRe.test(r.text));
		if (secondaryMatch) return secondaryMatch.text;
	}
	/**
	* Identifies shaded textbook heading banners (e.g. orange/blue/teal section header bars)
	* and multi-paragraph shaded clinical callout boxes from filled vector rectangles.
	*/
	function extractShadedBoxesFromVectors(input) {
		const { page, vectorPrimitives } = input;
		const { pageWidth, pageHeight, spans } = page;
		if (pageWidth <= 0 || pageHeight <= 0 || vectorPrimitives.length === 0) return [];
		const pageArea = Math.max(1, pageWidth * pageHeight);
		const rows = groupSpansIntoRows(filterOuterEdgeVerticalChrome(spans, pageWidth));
		const candidates = [];
		for (const prim of vectorPrimitives) {
			if (prim.isRule || prim.isBulletDot || !prim.isFilled && !prim.isStroked) continue;
			const rect = clampRect(prim, pageWidth, pageHeight);
			const w = rect.x2 - rect.x1;
			const h = rect.y2 - rect.y1;
			if (w < 44 || h < 10) continue;
			if (w < pageWidth * .08 && h > pageHeight * .25 && (rect.x1 > pageWidth * .88 || rect.x2 < pageWidth * .12)) continue;
			if (w * h / pageArea >= .72) continue;
			const insideRows = rows.filter((r) => r.xMax >= rect.x1 - 4 && r.xMin <= rect.x2 + 4 && r.yAvg >= rect.y1 - 3 && r.yAvg <= rect.y2 + 3);
			if (insideRows.length === 0) continue;
			const avgCells = insideRows.reduce((s, r) => s + r.cells.length, 0) / insideRows.length;
			const boxCoversFullBannerRow = w >= Math.max(1, insideRows[0].xMax - insideRows[0].xMin) * .6;
			const accentHex = prim.fillHex || prim.strokeHex;
			if (insideRows.length === 1 && h <= 34 && insideRows[0].text.length <= 85 && avgCells <= 1.5 && boxCoversFullBannerRow && (prim.isFilled || prim.isStroked && w >= 60)) candidates.push({
				...rect,
				kind: "heading-banner",
				fillHex: accentHex
			});
			else if (insideRows.length >= (prim.isFilled ? 1 : 2) && h >= 34 && w >= (prim.isFilled ? 44 : 110) && avgCells <= 1.55 && !insideRows.some((r) => TABLE_CAPTION_RE.test(r.text) || FIGURE_CAPTION_RE.test(r.text))) candidates.push({
				...rect,
				kind: "callout-box",
				fillHex: accentHex
			});
		}
		const calloutBoxes = candidates.filter((b) => b.kind === "callout-box");
		const consumedBannerIndices = /* @__PURE__ */ new Set();
		for (let i = 0; i < candidates.length; i++) {
			const banner = candidates[i];
			if (banner.kind !== "heading-banner") continue;
			const bw = banner.x2 - banner.x1;
			const bh = banner.y2 - banner.y1;
			const bcx = (banner.x1 + banner.x2) * .5;
			if (bh > 26 || bw > pageWidth * .45) continue;
			const hostCallout = calloutBoxes.find((cb) => bcx >= cb.x1 - 8 && bcx <= cb.x2 + 8 && banner.y1 >= cb.y2 - 24 && banner.y1 <= cb.y2 + 8 && banner.y2 >= cb.y2 - 8);
			if (hostCallout) {
				hostCallout.y2 = Math.max(hostCallout.y2, banner.y2);
				if (!hostCallout.fillHex && banner.fillHex) hostCallout.fillHex = banner.fillHex;
				consumedBannerIndices.add(i);
			}
		}
		const mergedOut = candidates.filter((_, idx) => !consumedBannerIndices.has(idx));
		return [...mergedOut.filter((b) => b.kind === "callout-box"), ...mergedOut.filter((b) => b.kind === "heading-banner")];
	}
	/**
	* Unifies raster embedded images, clustered vector diagrams/shaded tables, and
	* text-detected borderless tables into clean, non-overlapping crop regions with captions,
	* while safeguarding multi-column prose and shaded heading banners from false table crops.
	*/
	function classifyAndMergeVisualRegions(input) {
		const { page, rasterRects, vectorPrimitives } = input;
		const { pageWidth, pageHeight, spans } = page;
		if (pageWidth <= 0 || pageHeight <= 0) return [];
		const pageArea = Math.max(1, pageWidth * pageHeight);
		const cleanSpans = filterOuterEdgeVerticalChrome(spans, pageWidth);
		const rows = groupSpansIntoRows(cleanSpans);
		const layout = detectMultiColumnLayout(cleanSpans, pageWidth, pageHeight);
		const shadedBoxes = extractShadedBoxesFromVectors({
			page,
			vectorPrimitives
		});
		const wideHorizontalRules = [];
		const usableVectors = vectorPrimitives.filter((v) => !v.isBulletDot).map((v) => ({
			...clampRect(v, pageWidth, pageHeight),
			isRule: v.isRule,
			isFilled: v.isFilled,
			isStroked: v.isStroked
		})).filter((v) => {
			const w = v.x2 - v.x1;
			const h = v.y2 - v.y1;
			if (w * h / pageArea >= .84) return false;
			const yCenterFrac = 1 - (v.y1 + v.y2) * .5 / pageHeight;
			if (h <= 3.5 && (yCenterFrac < .08 || yCenterFrac > .92)) return false;
			if (v.isRule && h <= 3.5 && w >= pageWidth * .45) {
				wideHorizontalRules.push({
					x1: v.x1,
					y1: v.y1,
					x2: v.x2,
					y2: v.y2
				});
				return false;
			}
			if (v.isRule && h <= 3.5 && w < 38) return false;
			if (w <= pageWidth * .085 && h >= pageHeight * .18 && (v.x1 >= pageWidth * .88 || v.x2 <= pageWidth * .12)) return false;
			if (w < 8 && h < 8) return false;
			if (!v.isRule && h <= 34) {
				const inside = rows.filter((r) => r.xMax >= v.x1 - 4 && r.xMin <= v.x2 + 4 && r.yAvg >= v.y1 - 3 && r.yAvg <= v.y2 + 3);
				if (inside.length <= 1 && (inside.length === 0 || inside[0].cells.length === 1 && inside[0].text.length <= 85 && !TABLE_CAPTION_RE.test(inside[0].text) && !FIGURE_CAPTION_RE.test(inside[0].text))) return false;
			}
			return true;
		});
		const clusters = [];
		for (const prim of usableVectors) {
			const pad = prim.isRule ? 6 : 10;
			const touchingIndices = [];
			for (let idx = 0; idx < clusters.length; idx++) if (rectsOverlapOrNear(clusters[idx].rect, prim, pad)) touchingIndices.push(idx);
			if (touchingIndices.length === 0) clusters.push({
				rect: {
					x1: prim.x1,
					y1: prim.y1,
					x2: prim.x2,
					y2: prim.y2
				},
				shapeCount: prim.isRule ? 0 : 1,
				filledBoxCount: !prim.isRule && prim.isFilled ? 1 : 0,
				ruleCount: prim.isRule ? 1 : 0
			});
			else {
				const primary = clusters[touchingIndices[0]];
				primary.rect = unionRects(primary.rect, prim);
				primary.shapeCount += prim.isRule ? 0 : 1;
				primary.filledBoxCount += !prim.isRule && prim.isFilled ? 1 : 0;
				primary.ruleCount += prim.isRule ? 1 : 0;
				for (let k = touchingIndices.length - 1; k >= 1; k--) {
					const other = clusters[touchingIndices[k]];
					primary.rect = unionRects(primary.rect, other.rect);
					primary.shapeCount += other.shapeCount;
					primary.filledBoxCount += other.filledBoxCount;
					primary.ruleCount += other.ruleCount;
					clusters.splice(touchingIndices[k], 1);
				}
			}
		}
		const candidates = [];
		const mergedRasters = [];
		for (const raw of rasterRects) {
			const r = clampRect(raw, pageWidth, pageHeight);
			const w = r.x2 - r.x1;
			const h = r.y2 - r.y1;
			if (w < 48 || h < 40) continue;
			if (w * h / pageArea >= .88) continue;
			if (w <= pageWidth * .08 && h >= pageHeight * .25 && (r.x1 >= pageWidth * .88 || r.x2 <= pageWidth * .12)) continue;
			const existing = mergedRasters.find((m) => rectsOverlapOrNear(m, r, 12));
			if (existing) Object.assign(existing, unionRects(existing, r));
			else mergedRasters.push(r);
		}
		for (const r of mergedRasters) {
			const caption = findCaptionNearRect(rows, r, "figure");
			const isTableCaption = Boolean(caption && TABLE_CAPTION_RE.test(caption));
			candidates.push({
				rect: r,
				kind: isTableCaption ? "table" : "figure",
				caption,
				suppressText: isTableCaption,
				hasRasterPhoto: !isTableCaption
			});
		}
		for (const cluster of clusters) {
			const { rect, shapeCount, filledBoxCount, ruleCount } = cluster;
			const w = rect.x2 - rect.x1;
			const h = rect.y2 - rect.y1;
			if (w < 68 || h < 46) continue;
			if (w * h / pageArea >= .84) continue;
			if (filledBoxCount >= 1 && rect.x1 <= pageWidth * .25 && w <= pageWidth * .45 && !candidates.some((c) => c.hasRasterPhoto && rectsOverlapOrNear(c.rect, rect, 12))) {
				const bandTop = rect.y2 + 12;
				const bandBottom = rect.y1 - 12;
				const matchingWideRules = wideHorizontalRules.filter((rule) => {
					const rMidY = (rule.y1 + rule.y2) * .5;
					return rMidY >= bandBottom && rMidY <= bandTop && rule.x1 <= rect.x1 + 24 && rule.x2 >= rect.x2 + Math.max(80, pageWidth * .22);
				});
				const leftSpansInBand = cleanSpans.filter((sp) => {
					const cy = sp.y + sp.fontSize * .35;
					const cx = sp.x + getEffectiveSpanWidth(sp) * .5;
					return cy >= rect.y1 - 4 && cy <= rect.y2 + 4 && cx >= rect.x1 - 4 && cx <= rect.x2 + 2;
				});
				const rightSpansInBand = cleanSpans.filter((sp) => {
					const cy = sp.y + sp.fontSize * .35;
					const cx = sp.x + getEffectiveSpanWidth(sp) * .5;
					return cy >= rect.y1 - 6 && cy <= rect.y2 + 6 && cx > rect.x2 + 2;
				});
				const leftRowsInBand = groupSpansIntoRows(leftSpansInBand);
				const rightRowsInBand = groupSpansIntoRows(rightSpansInBand);
				const leftRowsConcise = leftRowsInBand.length >= 1 && leftRowsInBand.every((r) => r.text.split(/\s+/).filter(Boolean).length <= 5);
				const rightRowsStartNearSpine = rightRowsInBand.filter((r) => r.xMin >= rect.x2 - 2 && r.xMin <= rect.x2 + 44).length;
				const rightMaxX = rightSpansInBand.length > 0 ? Math.max(...rightSpansInBand.map((s) => s.x + getEffectiveSpanWidth(s))) : rect.x2;
				const rightColumnSpansWide = rightMaxX >= rect.x2 + Math.max(80, pageWidth * .24);
				if (rightSpansInBand.length >= 2 && rightRowsInBand.length >= 2 && rightColumnSpansWide && rightRowsStartNearSpine >= Math.ceil(rightRowsInBand.length * .6) && leftRowsConcise && (matchingWideRules.length >= 1 || filledBoxCount >= 2 && leftRowsInBand.length >= 2)) {
					const expandedRect = clampRect({
						x1: Math.min(rect.x1, ...matchingWideRules.map((r) => r.x1), ...leftSpansInBand.map((s) => s.x)),
						x2: Math.max(rect.x2, ...matchingWideRules.map((r) => r.x2), rightMaxX),
						y1: Math.min(rect.y1, ...matchingWideRules.map((r) => r.y1), ...rightSpansInBand.map((s) => s.y - Math.max(2, s.fontSize * .25))),
						y2: Math.max(rect.y2, ...matchingWideRules.map((r) => r.y2), ...rightSpansInBand.map((s) => s.y + Math.max(8, s.fontSize * .95)))
					}, pageWidth, pageHeight);
					const nearTableCap = findCaptionNearRect(rows, expandedRect, "table");
					candidates.push({
						rect: expandedRect,
						kind: "table",
						caption: nearTableCap,
						suppressText: true,
						hasRasterPhoto: false
					});
					continue;
				}
			}
			const insideRows = rows.filter((r) => r.xMax >= rect.x1 - 4 && r.xMin <= rect.x2 + 4 && r.yAvg >= rect.y1 - 4 && r.yAvg <= rect.y2 + 4);
			const multiColRows = insideRows.filter((r) => r.cells.length >= 2).length;
			const proseLikeRows = insideRows.filter((r) => rowLooksLikeMultiColumnProse(r, pageWidth, layout.gutters)).length;
			const nearTableCap = findCaptionNearRect(rows, rect, "table");
			const hasTableLabel = insideRows.some((r) => TABLE_CAPTION_RE.test(r.text)) || Boolean(nearTableCap && TABLE_CAPTION_RE.test(nearTableCap));
			const nearFigCap = findCaptionNearRect(rows, rect, "figure");
			const hasFigureLabel = insideRows.some((r) => FIGURE_CAPTION_RE.test(r.text)) || Boolean(nearFigCap && FIGURE_CAPTION_RE.test(nearFigCap));
			if (shadedBoxes.some((sb) => sb.kind === "callout-box" && rectsOverlapOrNear(sb, rect, 6) && Math.abs(sb.x2 - sb.x1 - w) <= 24 && Math.abs(sb.y2 - sb.y1 - h) <= 30) && !hasTableLabel && !hasFigureLabel && multiColRows < 2 && shapeCount <= 3 && ruleCount <= 2) continue;
			const isProseFalsePositive = !hasTableLabel && !hasFigureLabel && (proseLikeRows >= 2 || layout.gutters.length >= 1 && w >= pageWidth * .65 && ruleCount < 3);
			const isVectorTable = !isProseFalsePositive && (hasTableLabel || multiColRows >= 2 && (shapeCount >= 2 || ruleCount >= 2) || ruleCount >= 3 && insideRows.length >= 3);
			const isVectorDiagram = !isVectorTable && !isProseFalsePositive && (hasFigureLabel || shapeCount >= 3 && h >= 72 || shapeCount + ruleCount >= 6 && h >= 72);
			if (isVectorTable) {
				const extendingRows = insideRows.filter((r) => r.cells.length >= 2 && r.xMax > rect.x2 + 12 && r.xMin <= rect.x2 + 4);
				const effectiveRect = !hasTableLabel && extendingRows.length >= 2 && w < pageWidth * .45 ? clampRect({
					x1: Math.min(rect.x1, ...extendingRows.map((r) => r.xMin)),
					y1: Math.min(rect.y1, ...extendingRows.map((r) => r.yMin)),
					x2: Math.max(rect.x2, ...extendingRows.map((r) => r.xMax)),
					y2: Math.max(rect.y2, ...extendingRows.map((r) => r.yMax))
				}, pageWidth, pageHeight) : rect;
				candidates.push({
					rect: effectiveRect,
					kind: "table",
					caption: nearTableCap,
					suppressText: true,
					hasRasterPhoto: false
				});
			} else if (isVectorDiagram) candidates.push({
				rect,
				kind: "figure",
				caption: nearFigCap,
				suppressText: true,
				hasRasterPhoto: false
			});
		}
		const textTables = detectTabularRegionsFromSpans(page);
		for (const tbl of textTables) if (!candidates.some((c) => rectsOverlapOrNear(c.rect, tbl.rect, 8))) candidates.push({
			rect: tbl.rect,
			kind: "table",
			caption: tbl.caption ?? findCaptionNearRect(rows, tbl.rect, "table"),
			suppressText: true,
			hasRasterPhoto: false
		});
		const equationRegions = detectEquationRegionsFromSpans(page, vectorPrimitives, candidates.map((c) => c.rect));
		for (const eq of equationRegions) if (!candidates.some((c) => rectsOverlapOrNear(c.rect, eq.rect, 6))) candidates.push({
			rect: eq.rect,
			kind: "figure",
			caption: eq.caption,
			suppressText: true,
			hasRasterPhoto: false,
			isEquation: true
		});
		const merged = [];
		for (const cand of candidates) {
			const existing = merged.find((m) => rectsOverlapOrNear(m.rect, cand.rect, 10));
			if (existing) {
				existing.rect = unionRects(existing.rect, cand.rect);
				if (cand.kind === "table") existing.kind = "table";
				if (cand.suppressText) existing.suppressText = true;
				if (cand.hasRasterPhoto) existing.hasRasterPhoto = true;
				if (cand.isEquation && existing.kind !== "table") existing.isEquation = true;
				if (!existing.caption && cand.caption) existing.caption = cand.caption;
			} else merged.push({
				...cand,
				rect: { ...cand.rect }
			});
		}
		return merged.map((m) => ({
			...m,
			rect: clampRect({
				x1: m.rect.x1 - 5,
				y1: m.rect.y1 - 5,
				x2: m.rect.x2 + 5,
				y2: m.rect.y2 + 5
			}, pageWidth, pageHeight)
		})).sort((a, b) => b.rect.y2 - a.rect.y2).slice(0, 10);
	}
	const STRICT_MATH_OP_RE = /[≈≠≤≥±×÷∑∫√→⇌∂∆∇]/;
	const GREEK_MATH_RE = /[ΔαβγδεθλμνπρστφχψωΣΠΩ]/;
	const EQ_NUMBER_RE = /(?:\(\d+(?:[.\-]\d+)?\)|\[(?:Eq\.?|Equation)\s*\d+(?:[.\-]\d+)?\])$/i;
	/**
	* Detects multi-line stacked fractions and physiological/pharmacokinetic display equations
	* (e.g., Alveolar Gas, Fick, Starling, Henderson-Hasselbalch) so they render as crisp
	* high-DPI equation snapshots instead of scrambled linear text.
	*/
	function detectEquationRegionsFromSpans(page, vectorPrimitives = [], excludedRects = []) {
		const { pageWidth, pageHeight, spans } = page;
		if (pageWidth <= 0 || pageHeight <= 0 || spans.length < 2) return [];
		const cleanSpans = filterOuterEdgeVerticalChrome(spans, pageWidth).filter((s) => normalizePdfTextLigatures(s.str).trim().length > 0 && !excludedRects.some((ex) => spanCenterInRect(s, ex, 4)));
		if (cleanSpans.length === 0) return [];
		const bodySpans = cleanSpans.filter((s) => {
			const yFrac = 1 - s.y / pageHeight;
			return yFrac >= .055 && yFrac <= .945;
		});
		if (bodySpans.length === 0) return [];
		const regions = [];
		const containerBoxes = vectorPrimitives.filter((v) => !v.isRule && !v.isBulletDot && (v.isFilled || v.isStroked) && v.x2 - v.x1 >= 40 && v.y2 - v.y1 >= 14);
		const fractionBars = vectorPrimitives.filter((v) => {
			const w = v.x2 - v.x1;
			const h = v.y2 - v.y1;
			const midY = (v.y1 + v.y2) * .5;
			const yFrac = 1 - midY / pageHeight;
			if (!v.isRule || h > 3.5 || w < 14 || w > pageWidth * .44 || yFrac < .06 || yFrac > .94 || excludedRects.some((ex) => rectsOverlapOrNear(ex, v, 4))) return false;
			return !containerBoxes.some((box) => v.x2 >= box.x1 - 8 && v.x1 <= box.x2 + 8 && (Math.abs(midY - box.y2) <= 8 || Math.abs(midY - box.y1) <= 8));
		});
		for (const bar of fractionBars) {
			const barMidY = (bar.y1 + bar.y2) * .5;
			const numerSpans = bodySpans.filter((sp) => {
				const spW = getEffectiveSpanWidth(sp);
				const spCenterX = sp.x + spW * .5;
				return sp.y >= barMidY + .5 && sp.y <= barMidY + 24 && spCenterX >= bar.x1 - 4 && spCenterX <= bar.x2 + 4;
			});
			const denomSpans = bodySpans.filter((sp) => {
				const spW = getEffectiveSpanWidth(sp);
				const spCenterX = sp.x + spW * .5;
				return sp.y <= barMidY - .5 && sp.y >= barMidY - 24 && spCenterX >= bar.x1 - 4 && spCenterX <= bar.x2 + 4;
			});
			if (numerSpans.length === 0 || denomSpans.length === 0) continue;
			const numerXMin = Math.min(...numerSpans.map((s) => s.x));
			const numerXMax = Math.max(...numerSpans.map((s) => s.x + getEffectiveSpanWidth(s)));
			const denomXMin = Math.min(...denomSpans.map((s) => s.x));
			const denomXMax = Math.max(...denomSpans.map((s) => s.x + getEffectiveSpanWidth(s)));
			if (numerXMin < bar.x1 - 24 || numerXMax > bar.x2 + 28 || denomXMin < bar.x1 - 24 || denomXMax > bar.x2 + 28) continue;
			const numerText = numerSpans.map((s) => normalizePdfTextLigatures(s.str).trim()).join(" ").trim();
			const denomText = denomSpans.map((s) => normalizePdfTextLigatures(s.str).trim()).join(" ").trim();
			if (numerText.length > 48 || denomText.length > 48 || /[.;!?]/.test(numerText) || /[.;!?]/.test(denomText)) continue;
			const numerWords = numerText.split(/\s+/).filter((w) => /^[a-z]{4,}$/i.test(w)).length;
			const denomWords = denomText.split(/\s+/).filter((w) => /^[a-z]{4,}$/i.test(w)).length;
			if (numerWords > 3 || denomWords > 3) continue;
			const minBandY = Math.min(...denomSpans.map((s) => s.y)) - 6;
			const maxBandY = Math.max(...numerSpans.map((s) => s.y + Math.max(8, s.fontSize))) + 6;
			const bandSpans = bodySpans.filter((sp) => {
				if (sp.y < minBandY || sp.y > maxBandY) return false;
				return sp.x + getEffectiveSpanWidth(sp) >= bar.x1 - pageWidth * .42 && sp.x <= bar.x2 + pageWidth * .42;
			});
			const bandText = bandSpans.map((s) => normalizePdfTextLigatures(s.str).trim()).join(" ");
			if (BULLET_OR_LIST_MARKER_RE.test(bandText)) continue;
			if (/[.;!?]\s+[A-Z]/.test(bandText)) continue;
			const wordSeq = bandText.split(/\s+/).filter((w) => /^[a-z]{4,}[.,;:]?$/i.test(w));
			if (wordSeq.length > 8 || wordSeq.length > 6 && !STRICT_MATH_OP_RE.test(bandText)) continue;
			const eqRect = clampRect({
				x1: Math.min(bar.x1, ...bandSpans.map((s) => s.x)) - 6,
				x2: Math.max(bar.x2, ...bandSpans.map((s) => s.x + getEffectiveSpanWidth(s))) + 6,
				y1: Math.min(bar.y1, ...bandSpans.map((s) => s.y - Math.max(2, s.fontSize * .25))) - 4,
				y2: Math.max(bar.y2, ...bandSpans.map((s) => s.y + Math.max(8, s.fontSize))) + 4
			}, pageWidth, pageHeight);
			const eqNumMatch = bandText.match(EQ_NUMBER_RE);
			regions.push({
				rect: eqRect,
				caption: eqNumMatch ? `Equation ${eqNumMatch[0]}` : void 0
			});
		}
		const rows = groupSpansIntoRows(bodySpans);
		for (let i = 0; i < rows.length; i++) {
			const row = rows[i];
			if (regions.some((r) => rectsOverlapOrNear(r.rect, {
				x1: row.xMin,
				y1: row.yMin,
				x2: row.xMax,
				y2: row.yMax
			}, 4))) continue;
			const text = row.text.trim();
			if (!text || text.length > 96 || BULLET_OR_LIST_MARKER_RE.test(text)) continue;
			if (/^[A-Za-z\s]{2,20}:\s+\S/.test(text)) continue;
			if (/[.;!?]\s+[A-Z]/.test(text)) continue;
			const opMatches = (text.match(/[=≈≠≤≥±×÷∑∫√→⇌+\-*/]/g) ?? []).length;
			const hasEquals = /[=≈≠≤≥⇌]/.test(text);
			const hasStrictMath = STRICT_MATH_OP_RE.test(text) || GREEK_MATH_RE.test(text);
			const hasArithmeticOp = /[+*/×÷∑∫√]/.test(text);
			const plainWordCount = text.split(/\s+/).filter((w) => /^[a-z]{4,}[.,;:]?$/i.test(w)).length;
			if (/^[A-Z][a-z]{3,}(?:\s+[A-Za-z-]+){0,2}\s*[=≈]\s*[a-z]/.test(text) && plainWordCount >= 3) continue;
			const hasEqNum = EQ_NUMBER_RE.test(text);
			const nextRow = i + 1 < rows.length ? rows[i + 1] : null;
			const prevRow = i > 0 ? rows[i - 1] : null;
			const vGapPrev = prevRow ? prevRow.yAvg - row.yAvg : 1e400;
			const vGapNext = nextRow ? row.yAvg - nextRow.yAvg : 1e400;
			const isVerticallyIsolated = vGapPrev >= Math.max(11, row.maxFont * 1.15) || vGapNext >= Math.max(11, row.maxFont * 1.15);
			if (!(hasEquals && (hasStrictMath || hasArithmeticOp) && opMatches >= 2 && plainWordCount <= 5 && (hasEqNum || isVerticallyIsolated || row.xMax - row.xMin <= pageWidth * .68 && /[\[\]()/]/.test(text)))) continue;
			const includedRows = [row];
			if (prevRow && prevRow.yAvg - row.yAvg > 0 && prevRow.yAvg - row.yAvg <= 15 && prevRow.text.length <= 36 && prevRow.xMax >= row.xMin && prevRow.xMin <= row.xMax && !/[.?!]$/.test(prevRow.text)) includedRows.unshift(prevRow);
			if (nextRow && row.yAvg - nextRow.yAvg > 0 && row.yAvg - nextRow.yAvg <= 15 && nextRow.text.length <= 36 && nextRow.xMax >= row.xMin && nextRow.xMin <= row.xMax && !/[.?!]$/.test(nextRow.text)) {
				includedRows.push(nextRow);
				i++;
			}
			const eqRect = clampRect({
				x1: Math.min(...includedRows.map((r) => r.xMin)) - 6,
				x2: Math.max(...includedRows.map((r) => r.xMax)) + 6,
				y1: Math.min(...includedRows.map((r) => r.yMin)) - 5,
				y2: Math.max(...includedRows.map((r) => r.yMax)) + 5
			}, pageWidth, pageHeight);
			const eqNumMatch = text.match(EQ_NUMBER_RE);
			regions.push({
				rect: eqRect,
				caption: eqNumMatch ? `Equation ${eqNumMatch[0]}` : void 0
			});
		}
		const merged = [];
		for (const r of regions) {
			const existing = merged.find((m) => rectsOverlapOrNear(m.rect, r.rect, 6));
			if (existing) {
				existing.rect = unionRects(existing.rect, r.rect);
				if (!existing.caption && r.caption) existing.caption = r.caption;
			} else merged.push({
				rect: { ...r.rect },
				caption: r.caption
			});
		}
		return merged;
	}
	function mergeLineRuns(lines) {
		const allRuns = [];
		for (let i = 0; i < lines.length; i++) {
			const lineRuns = lines[i].runs.map((r) => ({ ...r }));
			while (lineRuns.length > 0 && !lineRuns[0].text.trim()) lineRuns.shift();
			if (lineRuns.length === 0) continue;
			if (i > 0 && allRuns.length > 0) {
				while (allRuns.length > 0 && !allRuns[allRuns.length - 1].text.trim()) allRuns.pop();
				const prevRun = allRuns[allRuns.length - 1];
				const nextFirstRun = lineRuns[0];
				if (prevRun && nextFirstRun && TRAILING_HYPHEN_WORD_RE.test(prevRun.text) && CONTINUATION_LOWER_RE.test(nextFirstRun.text.trimStart())) {
					prevRun.text = prevRun.text.replace(/[-\u2010\u2011]\s*$/, "");
					nextFirstRun.text = nextFirstRun.text.trimStart();
				} else allRuns.push({ text: " " });
			}
			for (const r of lineRuns) allRuns.push(r);
		}
		return normalizeInlineRuns(allRuns);
	}
	function computeMedianSpanFont(spans) {
		const sizes = spans.filter((s) => normalizePdfTextLigatures(s.str).trim().length >= 3).map((s) => s.fontSize).filter((n) => Number.isFinite(n) && n > 0).sort((a, b) => a - b);
		return sizes.length > 0 ? sizes[Math.floor(sizes.length * .5)] : 10;
	}
	function buildLinesFromSpans(spans, pageHeight, column, columnIndex, bandIndex, medianSpanFont) {
		if (spans.length === 0) return [];
		const baseFontRef = medianSpanFont ?? computeMedianSpanFont(spans);
		const sorted = [...spans].sort((a, b) => b.y - a.y || a.x - b.x);
		const rawGroups = [];
		for (const sp of sorted) {
			const lastGroup = rawGroups[rawGroups.length - 1];
			const groupBaseY = lastGroup && lastGroup.length > 0 ? lastGroup.reduce((sum, g) => sum + g.y, 0) / lastGroup.length : 0;
			const groupMaxFont = lastGroup && lastGroup.length > 0 ? Math.max(...lastGroup.map((g) => g.fontSize)) : sp.fontSize;
			const tolerance = Math.max(3.2, Math.max(sp.fontSize, groupMaxFont) * .42);
			if (lastGroup && Math.abs(groupBaseY - sp.y) <= tolerance) lastGroup.push(sp);
			else rawGroups.push([sp]);
		}
		const mergedGroups = [];
		const consumed = /* @__PURE__ */ new Set();
		const groupMetrics = rawGroups.map((g) => {
			return {
				text: g.map((s) => normalizePdfTextLigatures(s.str).trim()).join("").trim(),
				maxFont: Math.max(...g.map((s) => s.fontSize)),
				avgY: g.reduce((sum, s) => sum + s.y, 0) / g.length,
				xLeft: Math.min(...g.map((s) => s.x)),
				xRight: Math.max(...g.map((s) => s.x + getEffectiveSpanWidth(s)))
			};
		});
		for (let idx = 0; idx < rawGroups.length; idx++) {
			const m = groupMetrics[idx];
			if (!(m.maxFont <= baseFontRef * .84 && m.text.length > 0 && m.text.length <= 8)) continue;
			let bestTarget = -1;
			let bestDist = 1e400;
			const maxVerticalOffset = Math.max(7.5, baseFontRef * .72);
			for (const candidate of [idx - 1, idx + 1]) {
				if (candidate < 0 || candidate >= rawGroups.length || consumed.has(candidate)) continue;
				const cm = groupMetrics[candidate];
				if (cm.maxFont <= baseFontRef * .84 && cm.text.length <= 8) continue;
				const dist = Math.abs(cm.avgY - m.avgY);
				const horizNear = m.xLeft >= cm.xLeft - 8 && m.xRight <= cm.xRight + 24;
				if (dist <= maxVerticalOffset && horizNear && dist < bestDist) {
					bestDist = dist;
					bestTarget = candidate;
				}
			}
			if (bestTarget !== -1) {
				rawGroups[bestTarget].push(...rawGroups[idx]);
				consumed.add(idx);
			}
		}
		for (let idx = 0; idx < rawGroups.length; idx++) if (!consumed.has(idx)) mergedGroups.push(rawGroups[idx]);
		const lines = [];
		for (const group of mergedGroups) {
			const ordered = orderRowSpansForReading(group);
			const orderedGroup = ordered.spans;
			const runs = [];
			let fullText = "";
			let maxFont = 0;
			let boldChars = 0;
			let italicChars = 0;
			let sansChars = 0;
			let totalChars = 0;
			let prevEdge = null;
			const fontKeyCounts = /* @__PURE__ */ new Map();
			const colorCounts = /* @__PURE__ */ new Map();
			const primarySpans = orderedGroup.filter((g) => g.fontSize >= baseFontRef * .84);
			const baselineSource = primarySpans.length > 0 ? primarySpans : orderedGroup;
			const lineBaseY = baselineSource.reduce((sum, g) => sum + g.y, 0) / baselineSource.length;
			const lineBaseFont = Math.max(...baselineSource.map((g) => g.fontSize));
			for (const sp of orderedGroup) {
				const clean = normalizePdfTextLigatures(sp.str).replace(/\s+/g, " ");
				if (!clean.trim()) continue;
				const piece = shouldInsertSpaceBetweenSpans(fullText, clean, sp, prevEdge, lineBaseFont, lineBaseY, ordered.isRtl) ? ` ${clean.trimStart()}` : clean;
				const bold = isFontBold(sp.fontName);
				const italic = isFontItalic(sp.fontName);
				const sans = isFontSans(sp);
				const colorHex = !isNeutralBodyColor(sp.colorHex) ? sp.colorHex : void 0;
				const trimmedClean = clean.trim();
				const isTinyScript = sp.fontSize <= lineBaseFont * .84 && trimmedClean.length <= 8;
				const sup = isTinyScript && sp.y - lineBaseY >= 1.35;
				const sub = isTinyScript && !sup && lineBaseY - sp.y >= 1.1;
				runs.push({
					text: piece,
					bold: bold || void 0,
					italic: italic || void 0,
					sup: sup || void 0,
					sub: sub || void 0,
					sans: sans || void 0,
					colorHex
				});
				fullText += piece;
				maxFont = Math.max(maxFont, sp.fontSize);
				const trimmedLen = trimmedClean.length;
				totalChars += trimmedLen;
				if (bold) boldChars += trimmedLen;
				if (italic) italicChars += trimmedLen;
				if (sans) sansChars += trimmedLen;
				if (colorHex) colorCounts.set(colorHex, (colorCounts.get(colorHex) ?? 0) + trimmedLen);
				const fk = resolveSpanFontKey(sp);
				if (fk && sp.fontSize >= lineBaseFont * .85) fontKeyCounts.set(fk, (fontKeyCounts.get(fk) ?? 0) + trimmedLen);
				const effW = getEffectiveSpanWidth(sp, trimmedLen);
				prevEdge = ordered.isRtl ? sp.x : sp.x + effW;
			}
			const trimmed = fullText.replace(/\s+/g, " ").trim();
			if (!trimmed) continue;
			if (DOTTED_LEADER_RE.test(trimmed)) continue;
			while (runs.length > 0 && !runs[runs.length - 1].text.trim()) runs.pop();
			if (runs.length > 0) {
				runs[0].text = runs[0].text.replace(/^\s+/, "");
				runs[runs.length - 1].text = runs[runs.length - 1].text.replace(/\s+$/, "");
			}
			const xLeft = Math.min(...group.map((g) => g.x));
			const xRight = Math.max(...group.map((g) => g.x + getEffectiveSpanWidth(g)));
			const yFraction = pageHeight > 0 ? Math.max(0, Math.min(1, 1 - lineBaseY / pageHeight)) : 0;
			let dominantFontKey;
			let bestFkCount = 0;
			for (const [fk, count] of fontKeyCounts.entries()) if (count > bestFkCount) {
				bestFkCount = count;
				dominantFontKey = fk;
			}
			let dominantColorHex;
			let bestColorCount = 0;
			for (const [hex, count] of colorCounts.entries()) if (count > bestColorCount) {
				bestColorCount = count;
				dominantColorHex = hex;
			}
			lines.push({
				yPdf: lineBaseY,
				yFraction,
				xLeft,
				xRight,
				fontSize: maxFont || 10,
				text: trimmed,
				runs: normalizeInlineRuns(runs),
				isBold: totalChars > 0 && boldChars / totalChars >= .6,
				isItalic: totalChars > 0 && italicChars / totalChars >= .6,
				isSans: totalChars > 0 && sansChars / totalChars >= .6,
				dominantColorHex,
				dominantFontKey,
				column,
				columnIndex,
				bandIndex,
				spans: group
			});
		}
		return lines;
	}
	function buildOrderedLinesForPage(validSpans, pageWidth, pageHeight, options) {
		if (validSpans.length === 0) return {
			lines: [],
			gutters: []
		};
		const sideCleanSpans = filterOuterEdgeVerticalChrome(validSpans, pageWidth);
		const fullPageRows = groupSpansIntoRows(sideCleanSpans);
		const chromeRowIndices = classifyPageMarginChromeLines(fullPageRows.map((row) => ({
			y1: row.yMin,
			y2: row.yMax,
			text: row.text,
			fontSize: row.maxFont
		})), {
			pageHeight,
			bookTitle: options?.bookTitle,
			topicTitle: options?.topicTitle
		});
		const chromeSpans = /* @__PURE__ */ new Set();
		for (const rowIdx of chromeRowIndices) {
			const row = fullPageRows[rowIdx];
			if (!row) continue;
			for (const sp of row.spans) chromeSpans.add(sp);
		}
		const bodySpans = chromeSpans.size > 0 ? sideCleanSpans.filter((sp) => !chromeSpans.has(sp)) : sideCleanSpans;
		if (bodySpans.length === 0) return {
			lines: [],
			gutters: []
		};
		const medianSpanFont = computeMedianSpanFont(bodySpans);
		const layout = detectMultiColumnLayout(bodySpans, pageWidth, pageHeight);
		if (layout.gutters.length === 0) return {
			lines: buildLinesFromSpans(bodySpans, pageHeight, "full", -1, 0, medianSpanFont),
			gutters: []
		};
		const rows = groupSpansIntoRows(bodySpans);
		const minGutterWidth = Math.max(10, pageWidth * .016);
		const classified = [];
		for (const row of rows) {
			const sorted = [...row.spans].sort((a, b) => a.x - b.x);
			let crossesAnyGutterWithoutGap = false;
			for (const gx of layout.gutters) if (row.xMin < gx - pageWidth * .045 && row.xMax > gx + pageWidth * .045) {
				let hasGapAtGx = false;
				let runRight = -1e400;
				for (let i = 0; i < sorted.length; i++) {
					const sp = sorted[i];
					const spRight = sp.x + getEffectiveSpanWidth(sp);
					if (i > 0) {
						if (sp.x - runRight >= minGutterWidth && runRight <= gx + 14 && sp.x >= gx - 14) {
							hasGapAtGx = true;
							break;
						}
					}
					runRight = Math.max(runRight, spRight);
				}
				if (!hasGapAtGx) {
					crossesAnyGutterWithoutGap = true;
					break;
				}
			}
			classified.push({
				kind: crossesAnyGutterWithoutGap ? "full" : "split",
				spans: row.spans
			});
		}
		const resultLines = [];
		let bandIndex = 0;
		let idx = 0;
		while (idx < classified.length) if (classified[idx].kind === "full") {
			const fullSpans = [];
			while (idx < classified.length && classified[idx].kind === "full") {
				fullSpans.push(...classified[idx].spans);
				idx++;
			}
			resultLines.push(...buildLinesFromSpans(fullSpans, pageHeight, "full", -1, bandIndex++, medianSpanFont));
		} else {
			const colBuckets = Array.from({ length: layout.gutters.length + 1 }, () => []);
			while (idx < classified.length && classified[idx].kind === "split") {
				for (const sp of classified[idx].spans) {
					const cx = sp.x + getEffectiveSpanWidth(sp) * .5;
					let colIdx = layout.gutters.length;
					for (let g = 0; g < layout.gutters.length; g++) if (cx < layout.gutters[g]) {
						colIdx = g;
						break;
					}
					colBuckets[colIdx].push(sp);
				}
				idx++;
			}
			const thisBand = bandIndex++;
			const columnOrder = isRtlDominant(colBuckets.flat().map((sp) => sp.str).join(" ")) ? Array.from({ length: colBuckets.length }, (_, k) => colBuckets.length - 1 - k) : Array.from({ length: colBuckets.length }, (_, k) => k);
			for (const c of columnOrder) {
				if (colBuckets[c].length === 0) continue;
				const colTag = colBuckets.length === 2 ? c === 0 ? "left" : "right" : `col-${c}`;
				resultLines.push(...buildLinesFromSpans(colBuckets[c], pageHeight, colTag, c, thisBand, medianSpanFont));
			}
		}
		return {
			lines: resultLines,
			gutters: layout.gutters
		};
	}
	function isBulletOrNumberedList(text) {
		return BULLET_OR_LIST_MARKER_RE.test(text);
	}
	function splitListMarker(text) {
		const m = text.match(BULLET_OR_LIST_MARKER_RE);
		if (!m) return { bodyText: text };
		return {
			marker: m[1],
			bodyText: m[2]
		};
	}
	function classifyListMarkerGroup(marker) {
		if (!marker) return "bullet-primary";
		if (/^(?:[•●])$/.test(marker)) return "bullet-primary";
		if (/^(?:[◦▪▸\-–—])$/.test(marker)) return "bullet-sub";
		if (/^\(?\d{1,2}[.)]?$/.test(marker)) return "number";
		return "alpha";
	}
	const CLINICAL_KEY_VALUE_LABELS = /* @__PURE__ */ new Set([
		"dose",
		"dosing",
		"adult dose",
		"paediatric dose",
		"pediatric dose",
		"loading dose",
		"maintenance",
		"bolus",
		"infusion",
		"max dose",
		"route",
		"routes",
		"presentation",
		"preparation",
		"onset",
		"peak",
		"duration",
		"half-life",
		"t1/2",
		"clearance",
		"metabolism",
		"elimination",
		"excretion",
		"bioavailability",
		"vd",
		"protein binding",
		"pka",
		"moa",
		"mechanism",
		"actions",
		"effects",
		"se",
		"side effects",
		"adverse effects",
		"ci",
		"contraindications",
		"cautions",
		"precautions",
		"interactions",
		"indications",
		"uses",
		"antidote",
		"reversal",
		"monitoring",
		"target",
		"storage",
		"pregnancy",
		"breastfeeding",
		"renal",
		"hepatic"
	]);
	function isCalloutPrefix(text) {
		return /^(?:key\s+points?|clinical\s+pearl|warning|caution|note|box\s+\d+|table\s+\d+|summary|pearls?)\b[:.\s-]/i.test(text);
	}
	function matchClinicalKeyValueLine(line) {
		if (isCalloutPrefix(line.text) || isBulletOrNumberedList(line.text)) return null;
		const m = line.text.match(/^([A-Za-z][A-Za-z0-9/+\-\s]{0,20}):\s+(\S.*)$/);
		if (!m) return null;
		const label = m[1].trim();
		const value = m[2].trim();
		if (!label || !value) return null;
		const wordCount = label.split(/\s+/).length;
		if (wordCount > 3 || label.length > 22) return null;
		const lower = label.toLowerCase();
		if (CLINICAL_KEY_VALUE_LABELS.has(lower)) return {
			label,
			value
		};
		const firstRun = line.runs.find((r) => r.text.trim().length > 0);
		if (Boolean(firstRun && (firstRun.bold || firstRun.sans || firstRun.colorHex)) && wordCount <= 2 && label.length <= 18 && !/^(?:fig|figure|table|box|step|stage|phase|chapter|section)\b/i.test(lower)) return {
			label,
			value
		};
		return null;
	}
	function isAllCapsHeading(text) {
		if (text.length < 3 || text.length > 68) return false;
		const letters = text.replace(/[^A-Za-z]/g, "");
		if (letters.length < 3) return false;
		return letters === letters.toUpperCase() && !/[.;,]$/.test(text);
	}
	function findMatchingShadedBox(line, pageHeight, shadedBoxes) {
		if (!shadedBoxes || shadedBoxes.length === 0 || pageHeight <= 0) return void 0;
		const cx = (line.xLeft + line.xRight) * .5;
		const cy = line.yPdf;
		return shadedBoxes.find((box) => box.kind === "callout-box" && cx >= box.x1 - 4 && cx <= box.x2 + 4 && cy >= box.y1 - 4 && cy <= box.y2 + 8) ?? shadedBoxes.find((box) => cx >= box.x1 - 4 && cx <= box.x2 + 4 && cy >= box.y1 - 4 && cy <= box.y2 + 6);
	}
	function resolveColumnIndexForX(xMid, gutters) {
		if (gutters.length === 0) return -1;
		for (let i = 0; i < gutters.length; i++) if (xMid < gutters[i]) return i;
		return gutters.length;
	}
	/**
	* Pure semantic PDF text & inline figure/table reflow engine.
	* Converts positioned PDF text spans + extracted visual snapshots + shaded banners into clean,
	* responsive, EPUB-like reading blocks in true 1-, 2-, or 3-column reading order,
	* preserving textbook heading hierarchy, colors, superscripts/subscripts, and callouts.
	*/
	function buildReflowBlocksFromPositionedPage(page, figures = [], options) {
		const { pageNumber, pageWidth, pageHeight, spans } = page;
		const suppressedRects = figures.filter((f) => f.suppressText && f.pdfRect).map((f) => f.pdfRect);
		const enrichedFigures = figures.map((fig) => {
			if (fig.kind === "table" && fig.pdfRect && !fig.hasRasterPhoto) {
				const tableData = extractStructuredTableDataFromSpans(spans, fig.pdfRect, fig.caption);
				if (tableData) return {
					...fig,
					tableData
				};
			}
			return fig;
		});
		const detectedBorderlessTables = detectTabularRegionsFromSpans(page);
		for (let tIdx = 0; tIdx < detectedBorderlessTables.length; tIdx++) {
			const tbl = detectedBorderlessTables[tIdx];
			if (enrichedFigures.some((f) => f.pdfRect && rectsOverlapOrNear(f.pdfRect, tbl.rect, 10))) continue;
			const tableData = extractStructuredTableDataFromSpans(spans, tbl.rect, tbl.caption);
			if (!tableData) continue;
			suppressedRects.push(tbl.rect);
			const yFraction = pageHeight > 0 ? Math.max(0, Math.min(1, 1 - tbl.rect.y2 / pageHeight)) : 0;
			enrichedFigures.push({
				id: `p${pageNumber}-native-table-${tIdx}`,
				pageNumber,
				kind: "table",
				yFraction,
				width: Math.max(1, Math.round(tbl.rect.x2 - tbl.rect.x1)),
				height: Math.max(1, Math.round(tbl.rect.y2 - tbl.rect.y1)),
				dataUrl: "",
				caption: tableData.caption ?? tbl.caption,
				pdfRect: tbl.rect,
				suppressText: true,
				hasRasterPhoto: false,
				tableData
			});
		}
		const { lines: orderedLines, gutters } = buildOrderedLinesForPage(spans.filter((s) => {
			if (normalizePdfTextLigatures(s.str).trim().length === 0) return false;
			if (suppressedRects.length > 0 && suppressedRects.some((r) => spanCenterInRect(s, r))) return false;
			return true;
		}), pageWidth, pageHeight, options);
		const bodyLines = orderedLines.filter((l) => l.text.length >= 24);
		const bodyFontSamples = bodyLines.map((l) => l.fontSize).sort((a, b) => a - b);
		const medianFont = bodyFontSamples.length > 0 ? bodyFontSamples[Math.floor(bodyFontSamples.length * .5)] : 10.5;
		const bodyFontKeyFreq = /* @__PURE__ */ new Map();
		for (const bl of bodyLines) if (bl.dominantFontKey) bodyFontKeyFreq.set(bl.dominantFontKey, (bodyFontKeyFreq.get(bl.dominantFontKey) ?? 0) + bl.text.length);
		let dominantBodyFontKey;
		let maxBodyKeyWeight = 0;
		for (const [fk, weight] of bodyFontKeyFreq.entries()) if (weight > maxBodyKeyWeight) {
			maxBodyKeyWeight = weight;
			dominantBodyFontKey = fk;
		}
		let bodySansChars = 0;
		let bodyTotalChars = 0;
		for (const bl of bodyLines) {
			bodyTotalChars += bl.text.length;
			if (bl.isSans) bodySansChars += bl.text.length;
		}
		const bodyIsSans = bodyTotalChars > 0 && bodySansChars / bodyTotalChars >= .5;
		const bodyWidths = bodyLines.map((l) => l.xRight - l.xLeft).sort((a, b) => a - b);
		const typicalBodyWidth = bodyWidths.length > 0 ? bodyWidths[Math.floor(bodyWidths.length * .7)] : pageWidth * .65;
		const lineSteps = [];
		for (let i = 1; i < orderedLines.length; i++) {
			const a = orderedLines[i - 1];
			const b = orderedLines[i];
			if (a.column === b.column && a.bandIndex === b.bandIndex) {
				const step = a.yPdf - b.yPdf;
				if (step > 4 && step < medianFont * 2.4) lineSteps.push(step);
			}
		}
		lineSteps.sort((a, b) => a - b);
		const medianLineStep = lineSteps.length > 0 ? lineSteps[Math.floor(lineSteps.length * .5)] : medianFont * 1.25;
		const attachedCaptions = new Set(enrichedFigures.map((f) => f.caption?.trim().toLowerCase()).filter((c) => Boolean(c && c.length >= 8)));
		const shadedBoxes = options?.shadedBoxes ?? [];
		const shadedBoxGroupIds = /* @__PURE__ */ new Map();
		shadedBoxes.forEach((box, idx) => {
			shadedBoxGroupIds.set(box, `p${pageNumber}-callout-${idx}`);
		});
		const bulletDots = (options?.bulletDots ?? []).filter((dot) => {
			if (suppressedRects.some((r) => rectCenterInRect(dot, r, 4))) return false;
			return true;
		});
		if (bulletDots.length > 0 && orderedLines.length > 0) for (const dot of bulletDots) {
			const dotMidY = (dot.y1 + dot.y2) * .5;
			let bestLineIdx = -1;
			let bestScore = 1e400;
			for (let li = 0; li < orderedLines.length; li++) {
				const line = orderedLines[li];
				const dx = line.xLeft - dot.x2;
				if (dx < -2.5 || dx > 26) continue;
				const dy = Math.abs(dotMidY - (line.yPdf + line.fontSize * .35));
				if (dy > Math.max(6, line.fontSize * .72)) continue;
				if (isBulletOrNumberedList(line.text)) continue;
				if (findMatchingShadedBox(line, pageHeight, shadedBoxes)?.kind === "heading-banner") continue;
				const score = dy * 2 + Math.max(0, dx) * .25;
				if (score < bestScore) {
					bestScore = score;
					bestLineIdx = li;
				}
			}
			if (bestLineIdx !== -1) {
				const target = orderedLines[bestLineIdx];
				const dotColor = dot.fillHex && !isNeutralBodyColor(dot.fillHex) ? dot.fillHex : void 0;
				target.text = `• ${target.text}`;
				target.runs = normalizeInlineRuns([{
					text: "• ",
					sans: true,
					...dotColor ? { colorHex: dotColor } : void 0
				}, ...target.runs]);
			}
		}
		const classifyHeadingLine = (idx) => {
			const candidate = orderedLines[idx];
			if (!candidate) return null;
			if (attachedCaptions.has(candidate.text.trim().toLowerCase())) return null;
			const matchedBox = findMatchingShadedBox(candidate, pageHeight, shadedBoxes);
			const inBannerBox = matchedBox?.kind === "heading-banner";
			const ratio = candidate.fontSize / Math.max(6, medianFont);
			const prevOrdered = idx > 0 ? orderedLines[idx - 1] : null;
			const nextOrdered = idx + 1 < orderedLines.length ? orderedLines[idx + 1] : null;
			const prevGap = prevOrdered && prevOrdered.column === candidate.column && prevOrdered.bandIndex === candidate.bandIndex ? prevOrdered.yPdf - candidate.yPdf : 1e400;
			const lineWidth = candidate.xRight - candidate.xLeft;
			const wordCount = candidate.text.split(/\s+/).filter(Boolean).length;
			const hasDistinctSubheadingFont = Boolean(dominantBodyFontKey) && Boolean(candidate.dominantFontKey) && candidate.dominantFontKey !== dominantBodyFontKey && !candidate.isItalic || !bodyIsSans && candidate.isSans && !candidate.isItalic;
			const precededByBreak = !prevOrdered || prevOrdered.column !== candidate.column || prevOrdered.bandIndex !== candidate.bandIndex || prevGap > medianLineStep * 1.18 || /[.?!:"”]$/.test(prevOrdered.text) || prevOrdered.xLeft - candidate.xLeft >= 6;
			const nextIsListStart = Boolean(nextOrdered && isBulletOrNumberedList(nextOrdered.text));
			const followedByBodyStart = Boolean(nextOrdered) && nextOrdered.column === candidate.column && nextOrdered.bandIndex === candidate.bandIndex && (nextIsListStart || nextOrdered.xRight - nextOrdered.xLeft >= typicalBodyWidth * .45 && /^[A-Z0-9(•●▪▸◦\[]/.test(nextOrdered.text));
			const nextContinuesLowercase = Boolean(nextOrdered) && nextOrdered.column === candidate.column && nextOrdered.bandIndex === candidate.bandIndex && /^[a-z,;)]/.test(nextOrdered.text) && !nextOrdered.isBold;
			const prevContinuesMidSentence = Boolean(prevOrdered) && prevOrdered.column === candidate.column && prevOrdered.bandIndex === candidate.bandIndex && prevGap <= medianLineStep * 1.22 && !/[.?!:"”)]$/.test(prevOrdered.text) && !isBulletOrNumberedList(prevOrdered.text);
			const looksLikeBoldHeading = candidate.isBold && !/[.;,]$/.test(candidate.text) && !nextContinuesLowercase && (ratio >= .94 && candidate.text.length <= 92 && !(prevContinuesMidSentence && /^[a-z]/.test(candidate.text)) || ratio >= .8 && candidate.text.length >= 3 && candidate.text.length <= 84 && wordCount <= 10 && /^[A-Z0-9]/.test(candidate.text) && precededByBreak);
			const maxStandaloneWidth = hasDistinctSubheadingFont || candidate.isBold || nextIsListStart ? typicalBodyWidth * .86 : typicalBodyWidth * .65;
			const maxStandaloneWords = hasDistinctSubheadingFont || candidate.isBold || nextIsListStart ? 9 : 6;
			const looksLikeStandaloneSubheading = ratio >= .8 && ratio < 1.18 && candidate.text.length >= 3 && candidate.text.length <= 72 && wordCount <= maxStandaloneWords && lineWidth < maxStandaloneWidth && /^[A-Z0-9]/.test(candidate.text) && !/[.,;:?!]$/.test(candidate.text) && precededByBreak && !nextContinuesLowercase && (hasDistinctSubheadingFont || followedByBodyStart);
			const looksLikeColoredHeading = Boolean(candidate.dominantColorHex) && candidate.text.length <= 80 && wordCount <= 9 && !/[.;,]$/.test(candidate.text) && precededByBreak;
			const looksLikeKeyValue = Boolean(matchClinicalKeyValueLine(candidate));
			if (!(inBannerBox || !isBulletOrNumberedList(candidate.text) && !looksLikeKeyValue && candidate.text.length <= 135 && (ratio >= 1.18 || looksLikeBoldHeading || isAllCapsHeading(candidate.text) || looksLikeColoredHeading || looksLikeStandaloneSubheading))) return null;
			const headingLevel = ratio >= 1.44 || candidate.columnIndex === -1 && ratio >= 1.24 ? 1 : inBannerBox || ratio >= 1.16 || Boolean(candidate.dominantColorHex) ? 2 : 3;
			return {
				headingLevel,
				headingStyle: inBannerBox ? "banner" : headingLevel === 1 ? "underline" : isAllCapsHeading(candidate.text) ? "kicker" : "plain",
				accentColor: inBannerBox ? matchedBox?.fillHex : candidate.dominantColorHex,
				isSansHeading: candidate.isSans || inBannerBox || headingLevel <= 2
			};
		};
		const textBlocks = [];
		let paraBuffer = [];
		let paraCalloutBox;
		let blockSeq = 0;
		let listIndentStack = [];
		let lastListContextKey = "";
		const flushParagraph = () => {
			if (paraBuffer.length === 0) return;
			const text = joinReflowLines(paraBuffer.map((l) => l.text));
			if (text && !attachedCaptions.has(text.trim().toLowerCase())) {
				const first = paraBuffer[0];
				const hasBoxCallout = Boolean(paraCalloutBox && paraCalloutBox.kind === "callout-box");
				const kind = hasBoxCallout || isCalloutPrefix(text) ? "callout" : "paragraph";
				textBlocks.push({
					id: `p${pageNumber}-b${blockSeq++}`,
					pageNumber,
					kind,
					...isRtlDominant(text) ? { dir: "rtl" } : void 0,
					calloutGroupId: hasBoxCallout ? shadedBoxGroupIds.get(paraCalloutBox) : void 0,
					calloutColor: hasBoxCallout ? paraCalloutBox?.fillHex : void 0,
					columnIndex: first.columnIndex,
					text,
					runs: mergeLineRuns(paraBuffer),
					yFraction: first.yFraction
				});
			}
			paraBuffer = [];
			paraCalloutBox = void 0;
		};
		for (let i = 0; i < orderedLines.length; i++) {
			const line = orderedLines[i];
			if (attachedCaptions.has(line.text.trim().toLowerCase())) {
				flushParagraph();
				continue;
			}
			const matchedBox = findMatchingShadedBox(line, pageHeight, shadedBoxes);
			const inCalloutBox = matchedBox?.kind === "callout-box" ? matchedBox : void 0;
			const prev = paraBuffer[paraBuffer.length - 1];
			const headingMeta = classifyHeadingLine(i);
			if (headingMeta) {
				flushParagraph();
				listIndentStack = [];
				textBlocks.push({
					id: `p${pageNumber}-b${blockSeq++}`,
					pageNumber,
					kind: "heading",
					...isRtlDominant(line.text) ? { dir: "rtl" } : void 0,
					headingLevel: headingMeta.headingLevel,
					headingStyle: headingMeta.headingStyle,
					accentColor: headingMeta.accentColor,
					isSansHeading: headingMeta.isSansHeading,
					calloutGroupId: inCalloutBox ? shadedBoxGroupIds.get(inCalloutBox) : void 0,
					calloutColor: inCalloutBox?.fillHex,
					columnIndex: line.columnIndex,
					text: line.text,
					runs: line.runs,
					yFraction: line.yFraction
				});
				continue;
			}
			const keyValueMatch = matchClinicalKeyValueLine(line);
			if (keyValueMatch) {
				flushParagraph();
				const ctxKey = `${line.column}:${line.bandIndex}`;
				if (lastListContextKey !== ctxKey) {
					listIndentStack = [];
					lastListContextKey = ctxKey;
				}
				const indentTol = Math.max(8, line.fontSize * .72);
				const kvLevel = listIndentStack.length >= 2 && line.xLeft >= listIndentStack[1].xLeft - 4 ? 2 : listIndentStack.length >= 1 && line.xLeft - listIndentStack[0].xLeft >= indentTol ? 1 : 0;
				const kvLines = [line];
				while (i + 1 < orderedLines.length) {
					const nxt = orderedLines[i + 1];
					const prevItem = kvLines[kvLines.length - 1];
					const vGap = Math.abs(prevItem.yPdf - nxt.yPdf);
					const nxtRatio = nxt.fontSize / Math.max(6, medianFont);
					const nxtBox = findMatchingShadedBox(nxt, pageHeight, shadedBoxes);
					const nxtCalloutBox = nxtBox?.kind === "callout-box" ? nxtBox : void 0;
					const nxtIsHeading = Boolean(classifyHeadingLine(i + 1));
					const paragraphGapAfterRow = /[.?!:"”)]$/.test(prevItem.text) && vGap > Math.max(line.fontSize * 1.45, medianLineStep * 1.32) && nxt.xLeft <= line.xLeft + 4 && /^[A-Z0-9(\[]/.test(nxt.text);
					if (nxt.column === line.column && nxt.bandIndex === line.bandIndex && nxtCalloutBox === inCalloutBox && nxtBox?.kind !== "heading-banner" && !isBulletOrNumberedList(nxt.text) && !matchClinicalKeyValueLine(nxt) && !isCalloutPrefix(nxt.text) && !nxtIsHeading && !paragraphGapAfterRow && nxtRatio < 1.18 && vGap <= line.fontSize * 1.85 && nxt.xLeft >= line.xLeft - 8) {
						kvLines.push(nxt);
						i++;
					} else break;
				}
				const joinedKvText = joinReflowLines(kvLines.map((l) => l.text));
				textBlocks.push({
					id: `p${pageNumber}-b${blockSeq++}`,
					pageNumber,
					kind: "list-item",
					...isRtlDominant(joinedKvText) ? { dir: "rtl" } : void 0,
					listLevel: kvLevel,
					keyValueLabel: keyValueMatch.label,
					calloutGroupId: inCalloutBox ? shadedBoxGroupIds.get(inCalloutBox) : void 0,
					calloutColor: inCalloutBox?.fillHex,
					columnIndex: line.columnIndex,
					text: joinedKvText,
					runs: mergeLineRuns(kvLines),
					yFraction: line.yFraction
				});
				continue;
			}
			if (isBulletOrNumberedList(line.text)) {
				flushParagraph();
				const ctxKey = `${line.column}:${line.bandIndex}`;
				if (lastListContextKey !== ctxKey) {
					listIndentStack = [];
					lastListContextKey = ctxKey;
				}
				const itemLines = [line];
				while (i + 1 < orderedLines.length) {
					const nxt = orderedLines[i + 1];
					const prevItem = itemLines[itemLines.length - 1];
					const vGap = Math.abs(prevItem.yPdf - nxt.yPdf);
					const nxtRatio = nxt.fontSize / Math.max(6, medianFont);
					const nxtBox = findMatchingShadedBox(nxt, pageHeight, shadedBoxes);
					const nxtCalloutBox = nxtBox?.kind === "callout-box" ? nxtBox : void 0;
					const nxtIsHeading = Boolean(classifyHeadingLine(i + 1));
					const paragraphGapAfterBullet = /[.?!:"”)]$/.test(prevItem.text) && vGap > Math.max(line.fontSize * 1.45, medianLineStep * 1.32) && nxt.xLeft <= line.xLeft + 4 && /^[A-Z0-9(\[]/.test(nxt.text);
					if (nxt.column === line.column && nxt.bandIndex === line.bandIndex && nxtCalloutBox === inCalloutBox && nxtBox?.kind !== "heading-banner" && !isBulletOrNumberedList(nxt.text) && !matchClinicalKeyValueLine(nxt) && !isCalloutPrefix(nxt.text) && !nxtIsHeading && !paragraphGapAfterBullet && nxtRatio < 1.18 && vGap <= line.fontSize * 1.85 && nxt.xLeft >= line.xLeft - 8) {
						itemLines.push(nxt);
						i++;
					} else break;
				}
				const joinedText = joinReflowLines(itemLines.map((l) => l.text));
				const { marker } = splitListMarker(joinedText);
				const markerGroup = classifyListMarkerGroup(marker);
				const indentTol = Math.max(7.5, line.fontSize * .68);
				let listLevel = 0;
				if (listIndentStack.length === 0) {
					listIndentStack.push({
						xLeft: line.xLeft,
						markerGroup
					});
					listLevel = 0;
				} else {
					const top = listIndentStack[listIndentStack.length - 1];
					const isFurtherIndented = line.xLeft - top.xLeft >= indentTol;
					const isSemanticSubUnderNumberOrPrimary = listIndentStack.length === 1 && (top.markerGroup === "number" && (markerGroup === "alpha" || markerGroup === "bullet-primary" || markerGroup === "bullet-sub") || top.markerGroup === "bullet-primary" && (markerGroup === "bullet-sub" || markerGroup === "alpha")) && line.xLeft >= top.xLeft + 3.5;
					if (isFurtherIndented || isSemanticSubUnderNumberOrPrimary) {
						if (listIndentStack.length < 3) listIndentStack.push({
							xLeft: line.xLeft,
							markerGroup
						});
						else listIndentStack[2] = {
							xLeft: line.xLeft,
							markerGroup
						};
						listLevel = Math.min(2, listIndentStack.length - 1);
					} else {
						let matchedIdx = -1;
						for (let s = listIndentStack.length - 1; s >= 0; s--) if (Math.abs(line.xLeft - listIndentStack[s].xLeft) < indentTol) {
							matchedIdx = s;
							break;
						}
						if (matchedIdx >= 0) {
							listIndentStack = listIndentStack.slice(0, matchedIdx + 1);
							listIndentStack[matchedIdx] = {
								xLeft: line.xLeft,
								markerGroup
							};
							listLevel = Math.min(2, matchedIdx);
						} else if (line.xLeft < listIndentStack[0].xLeft) {
							listIndentStack = [{
								xLeft: line.xLeft,
								markerGroup
							}];
							listLevel = 0;
						} else {
							listIndentStack = [{
								xLeft: line.xLeft,
								markerGroup
							}];
							listLevel = 0;
						}
					}
				}
				textBlocks.push({
					id: `p${pageNumber}-b${blockSeq++}`,
					pageNumber,
					kind: "list-item",
					...isRtlDominant(joinedText) ? { dir: "rtl" } : void 0,
					listMarker: marker,
					listLevel,
					calloutGroupId: inCalloutBox ? shadedBoxGroupIds.get(inCalloutBox) : void 0,
					calloutColor: inCalloutBox?.fillHex,
					columnIndex: line.columnIndex,
					text: joinedText,
					runs: mergeLineRuns(itemLines),
					yFraction: line.yFraction
				});
				continue;
			}
			if (paraBuffer.length === 0) listIndentStack = [];
			if (prev) {
				const vGap = Math.abs(prev.yPdf - line.yPdf);
				const colChanged = prev.column !== line.column || prev.bandIndex !== line.bandIndex;
				const boxChanged = paraCalloutBox !== inCalloutBox;
				const largeGap = vGap > Math.max(prev.fontSize, line.fontSize) * 1.65;
				const indentBreak = line.xLeft - prev.xLeft > line.fontSize * .85 && /[.?!؟:"”]$/.test(prev.text);
				const prevShortLineEnded = prev.xRight - prev.xLeft < typicalBodyWidth * .72 && /[.?!؟:"”]$/.test(prev.text) && /^[\p{Lu}\p{N}(\[]/u.test(line.text);
				const carriesAcrossColumn = colChanged && prev.bandIndex === line.bandIndex && !boxChanged && (/[a-z]{2,}-$/.test(prev.text) && /^[a-z]/.test(line.text) || !/[.?!:"”]$/.test(prev.text) && /^[a-z(,;]/.test(line.text));
				if (colChanged && !carriesAcrossColumn || boxChanged || largeGap || indentBreak || prevShortLineEnded) flushParagraph();
			}
			if (paraBuffer.length === 0) paraCalloutBox = inCalloutBox;
			paraBuffer.push(line);
		}
		flushParagraph();
		if (textBlocks.length > 0) {
			const firstText = textBlocks.find((b) => b.kind === "paragraph" || b.kind === "list-item");
			if (firstText && /^[a-z,;)]/.test(firstText.text)) firstText.startsMidSentence = true;
			for (let k = textBlocks.length - 1; k >= 0; k--) {
				const b = textBlocks[k];
				if (b.kind === "paragraph" || b.kind === "list-item") {
					if (/[\p{L},;،؛:\-–—]$/u.test(b.text) && !/[.?!؟:"”)]$/.test(b.text)) {
						b.endsMidSentence = true;
						if (/[a-z]{2,}-$/.test(b.text)) b.endsWithHyphen = true;
					}
					break;
				}
			}
		}
		if (enrichedFigures.length === 0) return textBlocks;
		const figureBlocks = enrichedFigures.map((fig, idx) => {
			const blockKind = fig.kind === "table" ? "table" : "figure";
			const mediaKind = fig.kind === "table" ? "table" : fig.kind === "equation" ? "equation" : "figure";
			const isEquation = Boolean(fig.isEquation || fig.kind === "equation") && blockKind !== "table";
			let figCol = -1;
			if (fig.pdfRect && gutters.length > 0) {
				if (fig.pdfRect.x2 - fig.pdfRect.x1 < pageWidth * .58) figCol = resolveColumnIndexForX((fig.pdfRect.x1 + fig.pdfRect.x2) * .5, gutters);
			}
			const headerSourceRows = fig.tableData?.headerRows ?? (fig.tableData?.headers ? [fig.tableData.headers] : []);
			const tableText = fig.tableData ? [
				fig.tableData.caption,
				...fig.tableData.hasHeaderRow ? headerSourceRows.map((hr) => hr.map((c) => c.text).join(" | ")) : [],
				...fig.tableData.rows.map((r) => r.map((c) => c.text).join(" | "))
			].filter(Boolean).join("\n") : void 0;
			const hasImagePreview = Boolean(fig.dataUrl && fig.dataUrl.length > 0);
			const resolvedBlockText = tableText || fig.caption || (blockKind === "table" ? `Table on page ${pageNumber}` : `Figure on page ${pageNumber}`);
			const figBlockDir = fig.tableData?.dir ?? (isRtlDominant(resolvedBlockText) ? "rtl" : void 0);
			return {
				id: `p${pageNumber}-${blockKind}-${idx}`,
				pageNumber,
				kind: blockKind,
				...figBlockDir ? { dir: figBlockDir } : void 0,
				columnIndex: figCol,
				text: resolvedBlockText,
				yFraction: Math.max(0, Math.min(1, fig.yFraction)),
				...fig.tableData ? { tableData: fig.tableData } : void 0,
				...hasImagePreview || !fig.tableData ? { figure: {
					id: fig.id,
					pageNumber: fig.pageNumber,
					kind: mediaKind,
					yFraction: fig.yFraction,
					width: fig.width,
					height: fig.height,
					dataUrl: fig.dataUrl,
					caption: fig.caption,
					pdfRect: fig.pdfRect,
					suppressText: fig.suppressText,
					hasRasterPhoto: fig.hasRasterPhoto,
					isEquation
				} } : void 0
			};
		});
		if (textBlocks.length === 0) return figureBlocks;
		const figHostCalloutGroupIds = /* @__PURE__ */ new Map();
		for (const fb of figureBlocks) {
			const fRect = fb.figure?.pdfRect;
			if (!fRect) continue;
			const hostBox = shadedBoxes.find((sb) => sb.kind === "callout-box" && rectCenterInRect(fRect, sb, 4));
			if (hostBox) {
				const gid = shadedBoxGroupIds.get(hostBox);
				if (gid) figHostCalloutGroupIds.set(fb, gid);
			}
		}
		const remainingFigs = [...figureBlocks].sort((a, b) => {
			const colA = a.columnIndex ?? -1;
			const colB = b.columnIndex ?? -1;
			if (colA !== colB) return colA - colB;
			return a.yFraction - b.yFraction;
		});
		const combined = [];
		const seenCalloutGroupIds = /* @__PURE__ */ new Set();
		let lastCalloutGroupId;
		for (const tb of textBlocks) {
			const tbCol = tb.columnIndex ?? -1;
			if (!Boolean(tb.calloutGroupId && tb.calloutGroupId === lastCalloutGroupId)) while (remainingFigs.length > 0) {
				const nextFig = remainingFigs[0];
				const hostGroupId = figHostCalloutGroupIds.get(nextFig);
				if (hostGroupId && tb.calloutGroupId === hostGroupId) break;
				const figCol = nextFig.columnIndex ?? -1;
				const hostCalloutCompleted = Boolean(hostGroupId && seenCalloutGroupIds.has(hostGroupId));
				if ((figCol === -1 || tbCol === -1 || figCol === tbCol) && (nextFig.yFraction <= tb.yFraction || hostCalloutCompleted) || figCol !== -1 && tbCol !== -1 && figCol < tbCol) combined.push(remainingFigs.shift());
				else break;
			}
			combined.push(tb);
			if (tb.calloutGroupId) seenCalloutGroupIds.add(tb.calloutGroupId);
			lastCalloutGroupId = tb.calloutGroupId;
		}
		while (remainingFigs.length > 0) combined.push(remainingFigs.shift());
		return combined;
	}
	// src/workers/reflowWorker.ts
	self.onmessage = (event) => {
		const req = event.data;
		if (!req || typeof req.id !== "number") return;
		try {
			let result;
			switch (req.method) {
				case "analyzeVisualLayout": {
					const input = req.payload;
					result = {
						shadedBoxes: extractShadedBoxesFromVectors({
							page: input.page,
							vectorPrimitives: input.vectorPrimitives
						}),
						visualRegions: input.skipVisualRegions ? [] : classifyAndMergeVisualRegions({
							page: input.page,
							rasterRects: input.rasterRects,
							vectorPrimitives: input.vectorPrimitives
						})
					};
					break;
				}
				case "buildReflowBlocks": {
					const input = req.payload;
					result = buildReflowBlocksFromPositionedPage(input.positioned, input.figures, input.options);
					break;
				}
				default: throw new Error(`Unknown reflow worker method: ${String(req.method)}`);
			}
			const msg = {
				id: req.id,
				type: "result",
				result
			};
			self.postMessage(msg);
		} catch (err) {
			const msg = {
				id: req.id,
				type: "error",
				error: err instanceof Error ? err.message : String(err)
			};
			self.postMessage(msg);
		}
	};
})();
