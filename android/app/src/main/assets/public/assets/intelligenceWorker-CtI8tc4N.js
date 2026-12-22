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
	const ARABIC_CHAR_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
	/** Arabic Presentation Forms-A and B (glyph-shaped characters emitted by many Arabic PDFs). */
	const ARABIC_PRESENTATION_FORM_RE = /[\uFB50-\uFDFF\uFE70-\uFEFF]+/g;
	/** Arabic diacritics (tashkeel/harakat), Quranic marks, and superscript alef. */
	const ARABIC_DIACRITICS_RE = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED]/g;
	/** Tatweel / kashida elongation character. */
	const ARABIC_TATWEEL_RE = /\u0640/g;
	/** Converts Arabic-Indic (٠-٩) and Extended Arabic-Indic (۰-۹) digits to ASCII 0-9. */
	function normalizeArabicDigits(text) {
		if (!text) return "";
		return text.replace(/[\u0660-\u0669]/g, (ch) => String(ch.charCodeAt(0) - 1632)).replace(/[\u06F0-\u06F9]/g, (ch) => String(ch.charCodeAt(0) - 1776));
	}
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
	* Normalizes Arabic text for search indexing and query matching:
	* converts presentation forms, strips diacritics/tatweel, unifies alef/ya/ta-marbuta variants,
	* and normalizes Arabic-Indic digits.
	*/
	function normalizeArabicForSearch(text) {
		if (!text) return "";
		return normalizeArabicDigits(normalizeArabicPresentationForms(text)).replace(ARABIC_DIACRITICS_RE, "").replace(ARABIC_TATWEEL_RE, "").replace(/[\u0622\u0623\u0625\u0671]/g, "ا").replace(/\u0649/g, "ي").replace(/\u0629/g, "ه").replace(/\u0624/g, "و").replace(/\u0626/g, "ي");
	}
	/** Returns true if the text contains any Arabic script character. */
	function hasArabicScript(text) {
		return Boolean(text && ARABIC_CHAR_RE.test(text));
	}
	// src/lib/textTokenizer.ts
	/**
	* Lightweight, zero-bloat medical text tokenizer, UK/US orthography normalizer,
	* and bounded Damerau-Levenshtein typo matcher for Vade's full-text search index.
	*/
	const STOP_WORDS = /* @__PURE__ */ new Set([
		"the",
		"and",
		"for",
		"with",
		"that",
		"this",
		"from",
		"are",
		"was",
		"were",
		"been",
		"have",
		"has",
		"had",
		"not",
		"but",
		"can",
		"may",
		"will",
		"would",
		"could",
		"should",
		"into",
		"onto",
		"over",
		"under",
		"after",
		"before",
		"during",
		"between",
		"within",
		"without",
		"through",
		"about",
		"above",
		"below",
		"than",
		"then",
		"when",
		"where",
		"which",
		"while",
		"also",
		"such",
		"these",
		"those",
		"their",
		"there",
		"they",
		"them",
		"more",
		"most",
		"less",
		"only",
		"other",
		"some",
		"each",
		"both",
		"either",
		"neither",
		"very",
		"often",
		"usually",
		"generally",
		"however",
		"therefore",
		"because",
		"since",
		"although",
		"though",
		"used",
		"using",
		"patient",
		"patients",
		"clinical",
		"study",
		"studies",
		"figure",
		"table",
		"chapter",
		"section",
		"page",
		"في",
		"من",
		"علي",
		"الي",
		"عن",
		"مع",
		"هذا",
		"هذه",
		"التي",
		"الذي",
		"كان",
		"كانت",
		"ان",
		"لا",
		"ما",
		"او",
		"ثم",
		"حتي",
		"كل",
		"بين",
		"عند",
		"قد",
		"لقد",
		"بعد",
		"قبل",
		"هو",
		"هي",
		"هم",
		"كما",
		"ذلك",
		"تلك",
		"لكن",
		"بل",
		"غير",
		"دون",
		"حول",
		"خلال",
		"يمكن",
		"يتم",
		"تكون"
	]);
	/** Common British -> American medical spelling canonicalizations for consistent search recall. */
	const UK_TO_US_ORTHOGRAPHY = [
		[/^anaesth/i, "anesth"],
		[/^haem/i, "hem"],
		[/^oedema/i, "edema"],
		[/^oesophag/i, "esophag"],
		[/^paediatr/i, "pediatr"],
		[/^foet/i, "fet"],
		[/^diarrhoea/i, "diarrhea"],
		[/^dyspnoea/i, "dyspnea"],
		[/^apnoea/i, "apnea"],
		[/^hypoxaem/i, "hypoxem"],
		[/^ischaem/i, "ischem"],
		[/^hyperkalaem/i, "hyperkalem"],
		[/^hypokalaem/i, "hypokalem"],
		[/^hypercalcaem/i, "hypercalcem"],
		[/^hypocalcaem/i, "hypocalcem"],
		[/^hyperglycaem/i, "hyperglycem"],
		[/^hypoglycaem/i, "hypoglycem"],
		[/^hypernatraem/i, "hypernatrem"],
		[/^hyponatraem/i, "hyponatrem"],
		[/^leukaem/i, "leukem"],
		[/^tumour/i, "tumor"],
		[/^manoeuvre/i, "maneuver"],
		[/^lignocaine$/i, "lidocaine"],
		[/^adrenaline$/i, "epinephrine"],
		[/^noradrenaline$/i, "norepinephrine"],
		[/^suxamethonium$/i, "succinylcholine"],
		[/^paracetamol$/i, "acetaminophen"],
		[/^pethidine$/i, "meperidine"],
		[/^frusemide$/i, "furosemide"],
		[/^salbutamol$/i, "albuterol"]
	];
	/** Normalizes a single token (Unicode-safe, diacritics stripped, Arabic variants unified, UK/US medical canonicalization). */
	function normalizeSearchToken(raw) {
		if (!raw) return "";
		if (hasArabicScript(raw)) {
			const ar = normalizeArabicForSearch(raw).replace(/[^\p{L}\p{N}]/gu, "");
			return ar.length >= 2 ? ar : "";
		}
		let token = raw.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
		if (token.length < 2) return "";
		if (/^[a-z0-9]+$/.test(token)) {
			for (const [rx, replacement] of UK_TO_US_ORTHOGRAPHY) if (rx.test(token)) {
				token = token.replace(rx, replacement);
				break;
			}
		}
		return token;
	}
	/** Tokenizes free text (English, Arabic, and mixed bilingual text) into normalized, stopword-filtered terms for BM25 / FTS5 indexing. */
	function tokenizeForSearchIndex(text) {
		if (!text) return [];
		const rawMatches = (hasArabicScript(text) ? normalizeArabicForSearch(text) : text).match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}'-]{1,}/gu);
		if (!rawMatches) return [];
		const tokens = [];
		for (let i = 0; i < rawMatches.length; i++) {
			const clean = normalizeSearchToken(rawMatches[i]);
			if (clean.length < 2) continue;
			if (/^\d+$/.test(clean)) continue;
			if (STOP_WORDS.has(clean)) continue;
			tokens.push(clean);
		}
		return tokens;
	}
	/**
	* Bounded Damerau-Levenshtein distance (returns maxDist + 1 early when exceeded).
	*/
	function boundedEditDistance(a, b, maxDist) {
		const m = a.length;
		const n = b.length;
		if (Math.abs(m - n) > maxDist) return maxDist + 1;
		if (a === b) return 0;
		const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
		for (let i = 0; i <= m; i++) dp[i][0] = i;
		for (let j = 0; j <= n; j++) dp[0][j] = j;
		for (let i = 1; i <= m; i++) {
			let rowMin = maxDist + 1;
			for (let j = 1; j <= n; j++) {
				const cost = a[i - 1] === b[j - 1] ? 0 : 1;
				let val = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
				if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) val = Math.min(val, dp[i - 2][j - 2] + 1);
				dp[i][j] = val;
				if (val < rowMin) rowMin = val;
			}
			if (rowMin > maxDist) return maxDist + 1;
		}
		return dp[m][n];
	}
	/**
	* Finds the best typo-corrected matches from an indexed vocabulary map (`token -> docFreq`).
	*/
	function findFuzzyVocabMatches(rawToken, vocabDf, maxResults = 2) {
		const token = normalizeSearchToken(rawToken);
		if (token.length < 4) return [];
		const maxDist = token.length >= 7 ? 2 : 1;
		const firstChar = token[0];
		const scored = [];
		for (const term of Object.keys(vocabDf)) {
			if (term.length < 4) continue;
			if (Math.abs(term.length - token.length) > maxDist) continue;
			if (term[0] !== firstChar && maxDist === 1) continue;
			const dist = boundedEditDistance(token, term, maxDist);
			if (dist > 0 && dist <= maxDist) scored.push({
				term,
				dist,
				df: vocabDf[term] ?? 1
			});
		}
		scored.sort((a, b) => a.dist - b.dist || b.df - a.df);
		return scored.slice(0, maxResults).map((s) => s.term);
	}
	function createEmptyIndexMeta() {
		return {
			id: "global",
			schemaVersion: 4,
			nextBookSlot: 1,
			totalDocs: 0,
			totalTokenLength: 0,
			books: {},
			vocabDf: {}
		};
	}
	function applyPageLengthsToBookMeta(meta, bookMeta, batchPageLengths, now = Date.now()) {
		if (!bookMeta.pageLengths) bookMeta.pageLengths = {};
		const pageLengths = bookMeta.pageLengths;
		const overwrittenPages = /* @__PURE__ */ new Set();
		let addedPages = 0;
		let deltaTokenLength = 0;
		for (const [pageNumber, docLength] of batchPageLengths.entries()) {
			const safeLen = Math.max(1, docLength);
			const prevLen = pageLengths[pageNumber];
			if (typeof prevLen === "number") {
				overwrittenPages.add(pageNumber);
				deltaTokenLength += safeLen - prevLen;
			} else {
				addedPages += 1;
				deltaTokenLength += safeLen;
			}
			pageLengths[pageNumber] = safeLen;
		}
		bookMeta.tokenizedPageCount = Math.max(0, bookMeta.tokenizedPageCount + addedPages);
		bookMeta.totalTokenLength = Math.max(0, bookMeta.totalTokenLength + deltaTokenLength);
		bookMeta.updatedAt = now;
		meta.totalDocs = Math.max(0, meta.totalDocs + addedPages);
		meta.totalTokenLength = Math.max(0, meta.totalTokenLength + deltaTokenLength);
		return {
			addedPages,
			overwrittenPages
		};
	}
	/**
	* Tokenizes a single indexed page into term frequencies, heading tokens, and reference flag.
	*/
	function tokenizePageForInvertedIndex(entry) {
		const text = entry.text ?? "";
		const tokens = tokenizeForSearchIndex(text);
		const termFreqs = /* @__PURE__ */ new Map();
		for (let i = 0; i < tokens.length; i++) {
			const tok = tokens[i];
			termFreqs.set(tok, (termFreqs.get(tok) ?? 0) + 1);
		}
		const headingTokens = /* @__PURE__ */ new Set();
		const openingLines = text.split("\n").slice(0, 4);
		for (const line of openingLines) {
			const trimmed = line.trim();
			if (trimmed.length >= 3 && trimmed.length <= 95) for (const t of tokenizeForSearchIndex(trimmed)) headingTokens.add(t);
		}
		const flags = entry.isReferencePage ? 1 : 0;
		return {
			bookId: entry.bookId,
			pageNumber: entry.pageNumber,
			docLength: Math.max(1, tokens.length),
			termFreqs,
			headingTokens,
			flags
		};
	}
	function scorePostingsBM25(params) {
		const N = Math.max(1, params.totalDocs);
		const k1 = 1.2;
		const includeReferences = params.includeReferences ?? false;
		const limit = params.limit ?? 40;
		const accByDocKey = /* @__PURE__ */ new Map();
		for (const q of params.queryTokenWeights) {
			const postings = params.postingsByToken[q.token];
			if (!postings || postings.length === 0) continue;
			const df = postings.length;
			const idf = Math.log(1 + (N - df + .5) / (df + .5));
			for (let i = 0; i < postings.length; i++) {
				const [bookSlot, pageNumber, tf, flags] = postings[i];
				if (params.excludedBookSlot !== void 0 && bookSlot === params.excludedBookSlot) continue;
				if (params.allowedBookSlots && !params.allowedBookSlots.has(bookSlot)) continue;
				if (!includeReferences && (flags & 1) !== 0) continue;
				const docKey = bookSlot * 1e6 + pageNumber;
				let acc = accByDocKey.get(docKey);
				if (!acc) {
					acc = {
						bookSlot,
						pageNumber,
						score: 0,
						flags,
						matchedTerms: /* @__PURE__ */ new Set(),
						primaryMatches: 0
					};
					accByDocKey.set(docKey, acc);
				}
				const tfNorm = tf * 2.2 / (tf + k1);
				const headingBoost = (flags & 16) !== 0 ? 1.25 : 1;
				acc.score += idf * tfNorm * q.weight * headingBoost;
				acc.matchedTerms.add(q.token);
				if (q.isPrimary) acc.primaryMatches += 1;
				acc.flags |= flags;
			}
		}
		const primaryTokenCount = params.queryTokenWeights.filter((q) => q.isPrimary).length;
		const ranked = [];
		for (const acc of accByDocKey.values()) {
			let finalScore = acc.score;
			if (primaryTokenCount > 1 && acc.primaryMatches > 1) finalScore *= 1 + .28 * (acc.primaryMatches / primaryTokenCount);
			if ((acc.flags & 1) !== 0) finalScore *= .25;
			ranked.push({
				bookSlot: acc.bookSlot,
				pageNumber: acc.pageNumber,
				score: finalScore,
				matchedTerms: Array.from(acc.matchedTerms),
				flags: acc.flags
			});
		}
		ranked.sort((a, b) => b.score - a.score || a.pageNumber - b.pageNumber);
		return {
			ranked: ranked.slice(0, limit),
			totalMatchedDocs: ranked.length
		};
	}
	function buildBm25Snippet(pageText, matchedTerms, rawQuery, maxLen = 195) {
		const clean = pageText.replace(/\s+/g, " ").trim();
		if (!clean) return "";
		if (clean.length <= maxLen) return clean;
		const lower = clean.toLowerCase();
		const rawLower = rawQuery.trim().toLowerCase();
		let bestIdx = rawLower.length >= 3 ? lower.indexOf(rawLower) : -1;
		if (bestIdx < 0) for (const term of matchedTerms) {
			const idx = lower.indexOf(term.toLowerCase());
			if (idx >= 0) {
				bestIdx = idx;
				break;
			}
		}
		if (bestIdx < 0) return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
		const start = Math.max(0, bestIdx - Math.floor(maxLen * .32));
		const end = Math.min(clean.length, start + maxLen);
		const prefix = start > 0 ? "…" : "";
		const suffix = end < clean.length ? "…" : "";
		return `${prefix}${clean.slice(start, end).trim()}${suffix}`;
	}
	function buildAutocompleteSuggestions(prefix, vocabDf, limit = 7) {
		const clean = prefix.trim().toLowerCase();
		if (clean.length < 2) return [];
		const normPrefix = normalizeSearchToken(clean) || clean;
		const termHits = [];
		for (const [token, df] of Object.entries(vocabDf)) if (token.startsWith(normPrefix) && token.length >= 3) termHits.push({
			token,
			df
		});
		termHits.sort((a, b) => b.df - a.df);
		return termHits.slice(0, limit).map((hit) => ({
			label: hit.token,
			kind: "term",
			docCount: hit.df
		}));
	}
	function prepareBm25QueryPlan(query, vocabDf) {
		const primaryTokens = Array.from(new Set(tokenizeForSearchIndex(query)));
		const weightsMap = /* @__PURE__ */ new Map();
		const fuzzyCorrections = [];
		for (const tok of primaryTokens) {
			weightsMap.set(tok, {
				weight: 1,
				isPrimary: true
			});
			if (!vocabDf[tok] && tok.length >= 4) {
				const fuzzy = findFuzzyVocabMatches(tok, vocabDf, 2);
				if (fuzzy.length > 0) {
					fuzzyCorrections.push({
						original: tok,
						corrected: fuzzy[0]
					});
					for (let i = 0; i < fuzzy.length; i++) {
						const cand = fuzzy[i];
						if (!weightsMap.has(cand)) weightsMap.set(cand, {
							weight: i === 0 ? .78 : .55,
							isPrimary: true
						});
					}
				}
			}
		}
		return {
			queryTokenWeights: Array.from(weightsMap.entries()).map(([token, info]) => ({
				token,
				weight: info.weight,
				isPrimary: info.isPrimary
			})),
			fuzzyCorrections
		};
	}
	// src/lib/searchIndexEngine.ts
	function buildPageTextEntryId(bookId, pageNumber) {
		return `${bookId}::${pageNumber}`;
	}
	/**
	* Memory-bounded LRU cache for extracted PDF page text across all books.
	* Enforces BOTH a maximum entry count AND a maximum total character budget
	* so searching large libraries never balloons heap memory on Android tablets.
	*/
	var BoundedPageTextLruCache = class {
		constructor(maxEntries = 320, maxTotalChars = 16e5) {
			this.map = /* @__PURE__ */ new Map();
			this.totalChars = 0;
			this.maxEntries = Math.max(1, maxEntries);
			this.maxTotalChars = Math.max(256, maxTotalChars);
		}
		key(bookId, pageNumber) {
			return `${bookId}::${pageNumber}`;
		}
		get(bookId, pageNumber) {
			const k = this.key(bookId, pageNumber);
			const val = this.map.get(k);
			if (val === void 0) return void 0;
			this.map.delete(k);
			this.map.set(k, val);
			return val;
		}
		has(bookId, pageNumber) {
			return this.map.has(this.key(bookId, pageNumber));
		}
		set(bookId, pageNumber, text) {
			const k = this.key(bookId, pageNumber);
			const safeText = text.length > this.maxTotalChars ? text.slice(0, this.maxTotalChars) : text;
			const existing = this.map.get(k);
			if (existing !== void 0) {
				this.totalChars -= existing.length;
				this.map.delete(k);
			}
			this.map.set(k, safeText);
			this.totalChars += safeText.length;
			this.evictIfNeeded();
		}
		deleteBook(bookId) {
			const prefix = `${bookId}::`;
			for (const [k, v] of this.map.entries()) if (k.startsWith(prefix)) {
				this.totalChars -= v.length;
				this.map.delete(k);
			}
		}
		clear() {
			this.map.clear();
			this.totalChars = 0;
		}
		get size() {
			return this.map.size;
		}
		get charCount() {
			return this.totalChars;
		}
		evictIfNeeded() {
			while (this.map.size > this.maxEntries || this.totalChars > this.maxTotalChars && this.map.size > 1) {
				const oldestKey = this.map.keys().next().value;
				if (oldestKey === void 0) break;
				const oldestVal = this.map.get(oldestKey);
				this.map.delete(oldestKey);
				if (oldestVal !== void 0) this.totalChars -= oldestVal.length;
			}
		}
	};
	new BoundedPageTextLruCache(320, 16e5);
	// src/lib/clinicalNotebook.ts
	const HIGHLIGHT_SEMANTIC_META = {
		amber: {
			color: "amber",
			label: "Core Clinical Concepts",
			shortLabel: "Core Concept",
			obsidianTag: "#core-concept",
			swatchHex: "#EBC454"
		},
		rose: {
			color: "rose",
			label: "Red Flags & Critical Doses",
			shortLabel: "Red Flag / Dose",
			obsidianTag: "#red-flag",
			swatchHex: "#E57A8D"
		},
		sage: {
			color: "sage",
			label: "Physiology & Mechanisms",
			shortLabel: "Physiology",
			obsidianTag: "#physiology",
			swatchHex: "#63B89A"
		},
		slate: {
			color: "slate",
			label: "Guidelines & Thresholds",
			shortLabel: "Guideline",
			obsidianTag: "#guideline",
			swatchHex: "#73A6D9"
		},
		violet: {
			color: "violet",
			label: "Pharmacology & Drugs",
			shortLabel: "Pharmacology",
			obsidianTag: "#pharmacology",
			swatchHex: "#A688E3"
		},
		peach: {
			color: "peach",
			label: "Bedside Pearls & Tips",
			shortLabel: "Bedside Pearl",
			obsidianTag: "#bedside-pearl",
			swatchHex: "#F09D67"
		}
	};
	[
		"| Feature | Clinical Pearl |",
		"| :--- | :--- |",
		"| Mechanism |  |",
		"| Dose / Target |  |"
	].join("\n");
	["> [!note] Clinical Pearl", "> Key diagnostic or bedside takeaway."].join("\n");
	HIGHLIGHT_SEMANTIC_META.amber.swatchHex, HIGHLIGHT_SEMANTIC_META.rose.swatchHex, HIGHLIGHT_SEMANTIC_META.sage.swatchHex, HIGHLIGHT_SEMANTIC_META.slate.swatchHex, HIGHLIGHT_SEMANTIC_META.violet.swatchHex, HIGHLIGHT_SEMANTIC_META.peach.swatchHex;
	// src/lib/vadeStorage.ts
	const VADE_DB_NAME = "vade_offline_library_v1";
	const STORE_PAGE_TEXT = "page_text_index";
	const STORE_INVERTED_POSTINGS = "inverted_postings";
	const STORE_INDEX_META = "index_meta";
	const STORE_CONCEPT_FACTS = "concept_facts";
	// src/lib/idbInvertedBackend.ts
	/**
	* Lightweight IndexedDB Inverted BM25 Full-Text Search Backend.
	*
	* Runs inside the dedicated Web Worker (off the main UI thread) or in-process as fallback.
	* Reads only posting lists for query tokens and fetches only top-K matching pages—zero
	* clinical fact extraction, zero ontology overhead.
	*/
	const BACKFILL_BATCH_SIZE = 120;
	var IdbInvertedBackend = class {
		constructor(mode, onStatusChange) {
			this.dbPromise = null;
			this.metaCache = null;
			this.backfilling = false;
			this.backfillProcessedPages = 0;
			this.backfillTotalPages = 0;
			this.backendId = mode;
			this.onStatusChange = onStatusChange;
		}
		openDb() {
			if (this.dbPromise) return this.dbPromise;
			this.dbPromise = new Promise((resolve, reject) => {
				let settled = false;
				const timer = setTimeout(() => {
					if (settled) return;
					settled = true;
					this.dbPromise = null;
					reject(/* @__PURE__ */ new Error("Timed out opening Vade search index DB"));
				}, 12e3);
				const settleResolve = (db) => {
					if (settled) {
						db.close();
						return;
					}
					settled = true;
					clearTimeout(timer);
					resolve(db);
				};
				const settleReject = (err) => {
					if (settled) return;
					settled = true;
					clearTimeout(timer);
					this.dbPromise = null;
					reject(err);
				};
				const req = indexedDB.open(VADE_DB_NAME, 6);
				req.onupgradeneeded = () => {
					const db = req.result;
					if (!db.objectStoreNames.contains("pdf_blobs")) db.createObjectStore("pdf_blobs");
					if (!db.objectStoreNames.contains("books")) db.createObjectStore("books", { keyPath: "id" });
					if (!db.objectStoreNames.contains("annotations")) db.createObjectStore("annotations", { keyPath: "id" }).createIndex("by_book", "bookId", { unique: false });
					if (!db.objectStoreNames.contains("cards")) db.createObjectStore("cards", { keyPath: "id" });
					if (!db.objectStoreNames.contains("logs")) db.createObjectStore("logs", { keyPath: "id" });
					if (!db.objectStoreNames.contains("card_images")) db.createObjectStore("card_images");
					if (!db.objectStoreNames.contains("page_text_index")) db.createObjectStore(STORE_PAGE_TEXT, { keyPath: "id" }).createIndex("by_book", "bookId", { unique: false });
					if (!db.objectStoreNames.contains("inverted_postings")) db.createObjectStore(STORE_INVERTED_POSTINGS, { keyPath: "token" });
					if (!db.objectStoreNames.contains("index_meta")) db.createObjectStore(STORE_INDEX_META, { keyPath: "id" });
					if (!db.objectStoreNames.contains("concept_facts")) {
						const factStore = db.createObjectStore(STORE_CONCEPT_FACTS, { keyPath: "id" });
						factStore.createIndex("by_book", "bookId", { unique: false });
						factStore.createIndex("by_concept", "conceptIds", {
							unique: false,
							multiEntry: true
						});
					}
				};
				req.onsuccess = () => {
					const db = req.result;
					db.onversionchange = () => {
						db.close();
						this.dbPromise = null;
					};
					db.onclose = () => {
						this.dbPromise = null;
					};
					settleResolve(db);
				};
				req.onerror = () => {
					settleReject(req.error ?? /* @__PURE__ */ new Error("Failed to open Vade search index DB"));
				};
				req.onblocked = () => {
					settleReject(/* @__PURE__ */ new Error("Vade search index DB upgrade is blocked by another open tab"));
				};
			});
			return this.dbPromise;
		}
		async loadMeta() {
			if (this.metaCache) return this.metaCache;
			const db = await this.openDb();
			const loaded = await new Promise((resolve, reject) => {
				const req = db.transaction(STORE_INDEX_META, "readonly").objectStore(STORE_INDEX_META).get("global");
				req.onsuccess = () => resolve(req.result);
				req.onerror = () => reject(req.error);
			});
			this.metaCache = loaded && loaded.schemaVersion === 4 ? loaded : createEmptyIndexMeta();
			return this.metaCache;
		}
		async saveMeta(meta) {
			this.metaCache = meta;
			const db = await this.openDb();
			await new Promise((resolve, reject) => {
				const tx = db.transaction(STORE_INDEX_META, "readwrite");
				tx.objectStore(STORE_INDEX_META).put(meta);
				tx.oncomplete = () => resolve();
				tx.onerror = () => reject(tx.error);
				tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Failed saving inverted index metadata"));
			});
		}
		async emitStatus() {
			const status = await this.getStatus();
			this.onStatusChange?.(status);
			return status;
		}
		async getStatus() {
			const meta = await this.loadMeta();
			const booksEntries = Object.values(meta.books);
			const tokenizedPages = booksEntries.reduce((sum, b) => sum + b.tokenizedPageCount, 0);
			return {
				backend: this.backendId,
				ready: true,
				backfilling: this.backfilling,
				backfillProcessedPages: this.backfillProcessedPages,
				backfillTotalPages: this.backfillTotalPages,
				tokenizedPages,
				uniqueTerms: Object.keys(meta.vocabDf).length,
				indexedBooksCount: booksEntries.filter((b) => b.tokenizedPageCount > 0).length
			};
		}
		async indexPagesBatch(bookId, _bookTitle, entries) {
			if (entries.length === 0) return;
			const db = await this.openDb();
			const meta = await this.loadMeta();
			let bookMeta = meta.books[bookId];
			if (!bookMeta) {
				bookMeta = {
					bookId,
					slot: meta.nextBookSlot++,
					tokenizedPageCount: 0,
					totalTokenLength: 0,
					updatedAt: Date.now(),
					pageLengths: {}
				};
				meta.books[bookId] = bookMeta;
			}
			const bookSlot = bookMeta.slot;
			const dedupedByPage = /* @__PURE__ */ new Map();
			for (const entry of entries) {
				if (!entry || entry.pageNumber < 1) continue;
				dedupedByPage.set(entry.pageNumber, entry);
			}
			if (dedupedByPage.size === 0) return;
			const batchPostings = /* @__PURE__ */ new Map();
			const touchedPages = /* @__PURE__ */ new Set();
			const batchPageLengths = /* @__PURE__ */ new Map();
			for (const entry of dedupedByPage.values()) {
				touchedPages.add(entry.pageNumber);
				const out = tokenizePageForInvertedIndex(entry);
				batchPageLengths.set(entry.pageNumber, out.docLength);
				for (const [token, tf] of out.termFreqs.entries()) {
					const flags = out.flags | (out.headingTokens.has(token) ? 16 : 0);
					let list = batchPostings.get(token);
					if (!list) {
						list = [];
						batchPostings.set(token, list);
					}
					list.push([
						bookSlot,
						entry.pageNumber,
						tf,
						flags
					]);
				}
			}
			const tokensToUpdate = Array.from(batchPostings.keys());
			await new Promise((resolve, reject) => {
				const tx = db.transaction([STORE_INVERTED_POSTINGS, STORE_INDEX_META], "readwrite");
				const postStore = tx.objectStore(STORE_INVERTED_POSTINGS);
				const metaStore = tx.objectStore(STORE_INDEX_META);
				const commitMeta = () => {
					applyPageLengthsToBookMeta(meta, bookMeta, batchPageLengths);
					metaStore.put(meta);
				};
				let pending = tokensToUpdate.length;
				if (pending === 0) commitMeta();
				else for (const token of tokensToUpdate) {
					const req = postStore.get(token);
					req.onsuccess = () => {
						const existing = req.result?.postings ?? [];
						const incoming = batchPostings.get(token);
						const filtered = existing.filter((p) => !(p[0] === bookSlot && touchedPages.has(p[1])));
						for (const p of incoming) filtered.push(p);
						postStore.put({
							token,
							postings: filtered
						});
						meta.vocabDf[token] = filtered.length;
						pending -= 1;
						if (pending === 0) commitMeta();
					};
					req.onerror = () => {
						pending -= 1;
						if (pending === 0) commitMeta();
					};
				}
				tx.oncomplete = () => resolve();
				tx.onerror = () => reject(tx.error);
				tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Inverted batch write aborted"));
			});
			this.metaCache = meta;
		}
		async syncBackfill(books) {
			if (this.backfilling) return this.getStatus();
			const db = await this.openDb();
			const meta = await this.loadMeta();
			const titleById = new Map(books.map((b) => [b.id, b.title]));
			const rawCounts = await new Promise((resolve, reject) => {
				const counts = {};
				const tx = db.transaction(STORE_PAGE_TEXT, "readonly");
				const req = tx.objectStore(STORE_PAGE_TEXT).index("by_book").openKeyCursor();
				req.onsuccess = () => {
					const cursor = req.result;
					if (cursor) {
						const bid = String(cursor.key);
						counts[bid] = (counts[bid] ?? 0) + 1;
						cursor.continue();
					}
				};
				tx.oncomplete = () => resolve(counts);
				tx.onerror = () => reject(tx.error);
			});
			const booksToBackfill = [];
			let totalToProcess = 0;
			for (const [bookId, rawCount] of Object.entries(rawCounts)) {
				if (rawCount <= 0) continue;
				const bm = meta.books[bookId];
				if (!bm || bm.tokenizedPageCount < rawCount) {
					booksToBackfill.push({
						bookId,
						rawCount
					});
					totalToProcess += rawCount;
				}
			}
			if (booksToBackfill.length === 0) return this.emitStatus();
			this.backfilling = true;
			this.backfillProcessedPages = 0;
			this.backfillTotalPages = totalToProcess;
			await this.emitStatus();
			try {
				for (const { bookId } of booksToBackfill) {
					const bookTitle = titleById.get(bookId) ?? "Textbook";
					if (meta.books[bookId]?.tokenizedPageCount) await this.removeBook(bookId);
					let batch = [];
					let lastKey;
					let hasMore = true;
					while (hasMore) {
						const chunk = await this.readPageChunkForBook(bookId, lastKey, BACKFILL_BATCH_SIZE);
						batch = chunk.entries;
						lastKey = chunk.lastPrimaryKey;
						hasMore = chunk.hasMore;
						if (batch.length > 0) {
							await this.indexPagesBatch(bookId, bookTitle, batch);
							this.backfillProcessedPages += batch.length;
							await this.emitStatus();
							await new Promise((r) => setTimeout(r, 0));
						}
					}
				}
			} finally {
				this.backfilling = false;
				this.backfillProcessedPages = 0;
				this.backfillTotalPages = 0;
			}
			return this.emitStatus();
		}
		async readPageChunkForBook(bookId, afterPrimaryKey, limit) {
			const db = await this.openDb();
			return new Promise((resolve, reject) => {
				const entries = [];
				let lastPrimaryKey;
				let hasMore = false;
				let skipping = afterPrimaryKey !== void 0;
				const tx = db.transaction(STORE_PAGE_TEXT, "readonly");
				const req = tx.objectStore(STORE_PAGE_TEXT).index("by_book").openCursor(IDBKeyRange.only(bookId));
				req.onsuccess = () => {
					const cursor = req.result;
					if (!cursor) {
						resolve({
							entries,
							lastPrimaryKey,
							hasMore: false
						});
						return;
					}
					if (skipping) {
						if (afterPrimaryKey !== void 0 && indexedDB.cmp(cursor.primaryKey, afterPrimaryKey) === 0) skipping = false;
						cursor.continue();
						return;
					}
					if (entries.length >= limit) {
						hasMore = true;
						resolve({
							entries,
							lastPrimaryKey,
							hasMore
						});
						return;
					}
					entries.push(cursor.value);
					lastPrimaryKey = cursor.primaryKey;
					cursor.continue();
				};
				req.onerror = () => reject(req.error);
				tx.onerror = () => reject(tx.error);
			});
		}
		async removeBook(bookId) {
			const db = await this.openDb();
			const meta = await this.loadMeta();
			const bookMeta = meta.books[bookId];
			if (!bookMeta) {
				await this.emitStatus();
				return;
			}
			const slot = bookMeta.slot;
			await new Promise((resolve, reject) => {
				const tx = db.transaction(STORE_INVERTED_POSTINGS, "readwrite");
				const req = tx.objectStore(STORE_INVERTED_POSTINGS).openCursor();
				req.onsuccess = () => {
					const cursor = req.result;
					if (cursor) {
						const rec = cursor.value;
						const next = rec.postings.filter((p) => p[0] !== slot);
						if (next.length === 0) {
							cursor.delete();
							delete meta.vocabDf[rec.token];
						} else if (next.length !== rec.postings.length) {
							cursor.update({
								token: rec.token,
								postings: next
							});
							meta.vocabDf[rec.token] = next.length;
						}
						cursor.continue();
					}
				};
				tx.oncomplete = () => resolve();
				tx.onerror = () => reject(tx.error);
			});
			meta.totalDocs = Math.max(0, meta.totalDocs - bookMeta.tokenizedPageCount);
			meta.totalTokenLength = Math.max(0, meta.totalTokenLength - bookMeta.totalTokenLength);
			delete meta.books[bookId];
			await this.saveMeta(meta);
			await this.emitStatus();
		}
		async clearAll() {
			const db = await this.openDb();
			await new Promise((resolve, reject) => {
				const stores = [STORE_INVERTED_POSTINGS, STORE_INDEX_META];
				if (db.objectStoreNames.contains("concept_facts")) stores.push(STORE_CONCEPT_FACTS);
				const tx = db.transaction(stores, "readwrite");
				tx.objectStore(STORE_INVERTED_POSTINGS).clear();
				tx.objectStore(STORE_INDEX_META).clear();
				if (db.objectStoreNames.contains("concept_facts")) tx.objectStore(STORE_CONCEPT_FACTS).clear();
				tx.oncomplete = () => resolve();
				tx.onerror = () => reject(tx.error);
			});
			this.metaCache = createEmptyIndexMeta();
			await this.emitStatus();
		}
		async autocomplete(prefix, limit = 7) {
			return buildAutocompleteSuggestions(prefix, (await this.loadMeta()).vocabDf, limit);
		}
		async searchBM25(params) {
			const start = performance.now();
			const meta = await this.loadMeta();
			const plan = prepareBm25QueryPlan(params.query, meta.vocabDf);
			if (plan.queryTokenWeights.length === 0 || meta.totalDocs === 0) return {
				query: params.query,
				hits: [],
				totalMatchedDocs: 0,
				latencyMs: Math.max(.1, Number((performance.now() - start).toFixed(1))),
				fuzzyCorrections: plan.fuzzyCorrections,
				backend: this.backendId
			};
			const db = await this.openDb();
			const postingsByToken = await new Promise((resolve, reject) => {
				const out = {};
				const tx = db.transaction(STORE_INVERTED_POSTINGS, "readonly");
				const store = tx.objectStore(STORE_INVERTED_POSTINGS);
				for (const q of plan.queryTokenWeights) {
					const req = store.get(q.token);
					req.onsuccess = () => {
						const rec = req.result;
						if (rec?.postings) out[q.token] = rec.postings;
					};
				}
				tx.oncomplete = () => resolve(out);
				tx.onerror = () => reject(tx.error);
			});
			const bookBySlot = /* @__PURE__ */ new Map();
			const titleById = new Map(params.books.map((b) => [b.id, b.title]));
			for (const [bookId, bm] of Object.entries(meta.books)) bookBySlot.set(bm.slot, {
				id: bookId,
				title: titleById.get(bookId) ?? bookId
			});
			let allowedBookSlots;
			if (params.scopeBookIds && params.scopeBookIds.length > 0) {
				allowedBookSlots = /* @__PURE__ */ new Set();
				for (const bid of params.scopeBookIds) {
					const slot = meta.books[bid]?.slot;
					if (slot !== void 0) allowedBookSlots.add(slot);
				}
			}
			const excludedBookSlot = params.excludeBookId ? meta.books[params.excludeBookId]?.slot : void 0;
			const { ranked, totalMatchedDocs } = scorePostingsBM25({
				queryTokenWeights: plan.queryTokenWeights,
				postingsByToken,
				totalDocs: meta.totalDocs,
				allowedBookSlots,
				excludedBookSlot,
				includeReferences: params.includeReferences ?? false,
				limit: params.limit ?? 30
			});
			const pageIdsToFetch = ranked.map((r) => {
				return buildPageTextEntryId(bookBySlot.get(r.bookSlot)?.id ?? "", r.pageNumber);
			});
			const pagesById = await new Promise((resolve, reject) => {
				const out = {};
				if (pageIdsToFetch.length === 0) {
					resolve(out);
					return;
				}
				const tx = db.transaction(STORE_PAGE_TEXT, "readonly");
				const store = tx.objectStore(STORE_PAGE_TEXT);
				for (const id of pageIdsToFetch) {
					const req = store.get(id);
					req.onsuccess = () => {
						if (req.result) out[id] = req.result;
					};
				}
				tx.oncomplete = () => resolve(out);
				tx.onerror = () => reject(tx.error);
			});
			const hits = ranked.map((r) => {
				const book = bookBySlot.get(r.bookSlot) ?? {
					id: "unknown",
					title: "Textbook"
				};
				const pageId = buildPageTextEntryId(book.id, r.pageNumber);
				const page = pagesById[pageId];
				return {
					bookId: book.id,
					bookTitle: book.title,
					pageNumber: r.pageNumber,
					score: r.score,
					matchedTerms: r.matchedTerms,
					snippet: buildBm25Snippet(page?.text ?? "", r.matchedTerms, params.query),
					isReferencePage: (r.flags & 1) !== 0
				};
			});
			return {
				query: params.query,
				hits,
				totalMatchedDocs,
				latencyMs: Math.max(.1, Number((performance.now() - start).toFixed(1))),
				fuzzyCorrections: plan.fuzzyCorrections,
				backend: this.backendId
			};
		}
	};
	// src/workers/intelligenceWorker.ts
	const backend = new IdbInvertedBackend("worker-idb-bm25", (status) => {
		const msg = {
			type: "status",
			status
		};
		self.postMessage(msg);
	});
	self.onmessage = async (event) => {
		const req = event.data;
		if (!req || typeof req.id !== "number") return;
		try {
			let result;
			switch (req.method) {
				case "syncBackfill": {
					const p = req.payload;
					result = await backend.syncBackfill(p?.books ?? []);
					break;
				}
				case "indexPagesBatch": {
					const p = req.payload;
					await backend.indexPagesBatch(p.bookId, p.bookTitle, p.entries);
					result = true;
					break;
				}
				case "removeBook": {
					const p = req.payload;
					await backend.removeBook(p.bookId);
					result = true;
					break;
				}
				case "clearAll":
					await backend.clearAll();
					result = true;
					break;
				case "searchBM25": {
					const p = req.payload;
					result = await backend.searchBM25(p);
					break;
				}
				case "autocomplete": {
					const p = req.payload;
					result = await backend.autocomplete(p.prefix, p.limit);
					break;
				}
				case "getStatus":
					result = await backend.getStatus();
					break;
				default: throw new Error(`Unknown search worker method: ${String(req.method)}`);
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
