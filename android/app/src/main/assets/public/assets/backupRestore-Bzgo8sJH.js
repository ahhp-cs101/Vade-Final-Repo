import { c as mergeBookBookmarks } from "./readerBookmarks-C0lBJw07.js";
import { i as detectReferenceOrIndexPage, n as buildPageTextEntryId } from "./searchIndexEngine-Cub6ymz7.js";
import { h as sanitizeCustomPronunciationRules, m as mergeCustomPronunciationLists } from "./speechPreferences-DyIPaLSp.js";
import { f as normalizeNoteAppearance } from "./noteAppearance-B46F5IEj.js";
// src/lib/batchRelink.ts
var SAVED_TEXTBOOK_FOLDER_KEY = "vade_textbook_folder_v1";
function loadSavedTextbookFolder() {
	try {
		const raw = localStorage.getItem(SAVED_TEXTBOOK_FOLDER_KEY);
		if (!raw) return null;
		const parsed = JSON.parse(raw);
		if (typeof parsed.treeUri === "string" && parsed.treeUri.trim()) return {
			treeUri: parsed.treeUri,
			folderName: typeof parsed.folderName === "string" && parsed.folderName.trim() ? parsed.folderName : "Textbooks Folder",
			savedAt: typeof parsed.savedAt === "number" ? parsed.savedAt : Date.now()
		};
		return null;
	} catch {
		return null;
	}
}
function saveSavedTextbookFolder(folder) {
	try {
		if (!folder) localStorage.removeItem(SAVED_TEXTBOOK_FOLDER_KEY);
		else localStorage.setItem(SAVED_TEXTBOOK_FOLDER_KEY, JSON.stringify(folder));
	} catch {}
}
/**
* Normalizes a PDF filename for resilient matching across devices/downloads
* (e.g. ignores case, trailing "(1)" duplicate suffixes, underscores, and extension).
*/
function normalizePdfFileName(rawName) {
	return rawName.trim().toLowerCase().replace(/\.pdf$/i, "").replace(/\s*\(\d+\)\s*$/g, "").replace(/[_\-.]+/g, " ").replace(/\s+/g, " ").trim();
}
function tokenizeClinicalName(raw) {
	const STOP = /* @__PURE__ */ new Set([
		"the",
		"and",
		"for",
		"of",
		"in",
		"to",
		"pdf",
		"edition",
		"ed",
		"book",
		"textbook",
		"medical",
		"clinical"
	]);
	const tokens = normalizePdfFileName(raw).split(/[^a-z0-9]+/).filter((t) => t.length >= 3 && !STOP.has(t));
	return new Set(tokens);
}
function computeTokenContainment(a, b) {
	if (a.size === 0 || b.size === 0) return 0;
	let shared = 0;
	for (const t of a) if (b.has(t)) shared++;
	const minSize = Math.min(a.size, b.size);
	const unionSize = a.size + b.size - shared;
	return shared / minSize * .65 + shared / unionSize * .35;
}
/**
* Deterministically matches missing library textbooks against discovered local PDF files
* (from an Android SAF folder tree or Web folder/multi-file selection) in 4 ranked passes:
* 1. Exact normalized filename + exact byte size
* 2. Exact normalized filename (or raw lowercase filename)
* 3. Unique exact byte size match (handles renamed PDFs!)
* 4. High-confidence title/filename token overlap (>= 0.72)
*/
function matchMissingBooksToDiscoveredPdfs(missingBooks, candidates) {
	const remainingBooks = new Map(missingBooks.map((b) => [b.id, b]));
	const usedCandidateIds = /* @__PURE__ */ new Set();
	const matches = [];
	const claim = (book, candidate, strategy) => {
		matches.push({
			bookId: book.id,
			bookTitle: book.title,
			candidate,
			strategy
		});
		remainingBooks.delete(book.id);
		usedCandidateIds.add(candidate.id);
	};
	for (const book of Array.from(remainingBooks.values())) {
		const targetNorm = normalizePdfFileName(book.fileName);
		if (!targetNorm || book.fileSizeBytes <= 0) continue;
		const hit = candidates.find((c) => !usedCandidateIds.has(c.id) && normalizePdfFileName(c.fileName) === targetNorm && c.fileSizeBytes === book.fileSizeBytes);
		if (hit) claim(book, hit, "exact_name_and_size");
	}
	for (const book of Array.from(remainingBooks.values())) {
		const targetNorm = normalizePdfFileName(book.fileName);
		if (!targetNorm) continue;
		const hits = candidates.filter((c) => !usedCandidateIds.has(c.id) && normalizePdfFileName(c.fileName) === targetNorm);
		if (hits.length === 1) claim(book, hits[0], "normalized_name");
		else if (hits.length > 1) {
			hits.sort((a, b) => Math.abs(a.fileSizeBytes - book.fileSizeBytes) - Math.abs(b.fileSizeBytes - book.fileSizeBytes));
			claim(book, hits[0], "normalized_name");
		}
	}
	for (const book of Array.from(remainingBooks.values())) {
		if (book.fileSizeBytes <= 1024) continue;
		const sizeHits = candidates.filter((c) => !usedCandidateIds.has(c.id) && c.fileSizeBytes === book.fileSizeBytes);
		if (sizeHits.length === 1) claim(book, sizeHits[0], "exact_size_unique");
	}
	for (const book of Array.from(remainingBooks.values())) {
		const bookTokens = /* @__PURE__ */ new Set([...tokenizeClinicalName(book.title), ...tokenizeClinicalName(book.fileName)]);
		if (bookTokens.size < 2) continue;
		let bestCandidate = null;
		let bestScore = 0;
		for (const c of candidates) {
			if (usedCandidateIds.has(c.id)) continue;
			const candTokens = tokenizeClinicalName(c.fileName);
			if (candTokens.size < 2) continue;
			const score = computeTokenContainment(bookTokens, candTokens);
			if (score > bestScore) {
				bestScore = score;
				bestCandidate = c;
			}
		}
		if (bestCandidate && bestScore >= .72) claim(book, bestCandidate, "title_similarity");
	}
	return {
		matches,
		unmatchedBooks: Array.from(remainingBooks.values()).map((b) => ({
			id: b.id,
			title: b.title,
			fileName: b.fileName
		}))
	};
}
// src/lib/searchIndexBackup.ts
function normalizeTitleTokens(title) {
	const tokens = title.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w.length >= 3);
	return new Set(tokens);
}
function computeTitleOverlap(a, b) {
	const ta = normalizeTitleTokens(a);
	const tb = normalizeTitleTokens(b);
	if (ta.size === 0 || tb.size === 0) return 0;
	let shared = 0;
	for (const w of ta) if (tb.has(w)) shared++;
	return shared / Math.max(ta.size, tb.size);
}
/**
* Estimates raw and gzip-compressed byte sizes for displaying backup footprint in the UI.
*/
function estimateIndexBackupBytes(indexedPagesByBook) {
	let rawBytes = 0;
	for (const val of Object.values(indexedPagesByBook)) if (Array.isArray(val)) for (const entry of val) rawBytes += (entry.text?.length ?? 0) + 24;
	else if (val && typeof val.bytes === "number") rawBytes += val.bytes;
	const estimatedCompressedBytes = rawBytes > 0 ? Math.max(512, Math.round(rawBytes * .28)) : 0;
	return {
		rawBytes,
		estimatedCompressedBytes
	};
}
/**
* Validates and sanitizes an array of `VadeIndexBackupBook` objects (used both for
* standalone index archives and for optional `searchIndex` embedded inside full workspace backups).
*/
function validateIndexBackupBooks(rawBooks) {
	if (!Array.isArray(rawBooks)) throw new Error("Search index backup is missing its textbook index list.");
	const cleanBooks = [];
	for (const item of rawBooks) {
		if (!item || typeof item !== "object") throw new Error("Search index backup contains an invalid textbook record.");
		const rec = item;
		if (typeof rec.bookId !== "string" || typeof rec.title !== "string" || !Array.isArray(rec.pages)) throw new Error("Search index backup textbook entry is missing required fields.");
		const cleanPages = [];
		for (const pg of rec.pages) {
			if (!pg || typeof pg !== "object") continue;
			const pRec = pg;
			const pageNum = Number(pRec.p);
			if (!Number.isInteger(pageNum) || pageNum < 1) continue;
			const compact = {
				p: pageNum,
				t: typeof pRec.t === "string" ? pRec.t : ""
			};
			if (pRec.r === 1 || pRec.r === true) compact.r = 1;
			cleanPages.push(compact);
		}
		cleanBooks.push({
			bookId: rec.bookId,
			title: rec.title,
			fileName: typeof rec.fileName === "string" ? rec.fileName : "",
			fileSizeBytes: typeof rec.fileSizeBytes === "number" && Number.isFinite(rec.fileSizeBytes) ? rec.fileSizeBytes : 0,
			totalPages: typeof rec.totalPages === "number" && Number.isFinite(rec.totalPages) ? Math.max(cleanPages.length, Math.floor(rec.totalPages)) : cleanPages.length,
			indexVersion: typeof rec.indexVersion === "number" && Number.isFinite(rec.indexVersion) ? Math.max(1, Math.floor(rec.indexVersion)) : 1,
			pages: cleanPages
		});
	}
	return cleanBooks;
}
/**
* Parses and validates a plain UTF-8 JSON index backup string.
*/
function parseIndexBackupJson(rawJson) {
	const cleaned = typeof rawJson === "string" ? rawJson.replace(/^\uFEFF/, "").trim() : "";
	if (!cleaned) throw new Error("Selected index backup file is empty.");
	let parsed;
	try {
		parsed = JSON.parse(cleaned);
	} catch {
		throw new Error("Selected index backup file is not valid JSON.");
	}
	if (!parsed || typeof parsed !== "object") throw new Error("Index backup file is empty or malformed.");
	const obj = parsed;
	if (obj.app === "vade" && Number(obj.schemaVersion) === 1) {
		if (Array.isArray(obj.searchIndex) && obj.searchIndex.length > 0) return {
			app: "vade-index",
			schemaVersion: 1,
			exportedAt: typeof obj.exportedAt === "number" ? obj.exportedAt : Date.now(),
			books: validateIndexBackupBooks(obj.searchIndex)
		};
		throw new Error("This workspace backup does not include an embedded search index. Export again with \"Include extracted search text\" checked, or select a .vade-index.gz file.");
	}
	if (obj.app !== "vade-index" || Number(obj.schemaVersion) !== 1) throw new Error("Unsupported file format. Please choose a Vade Search Index Backup (.vade-index.gz or .json) or a Full Backup with search index.");
	return {
		app: "vade-index",
		schemaVersion: 1,
		exportedAt: typeof obj.exportedAt === "number" ? obj.exportedAt : Date.now(),
		books: validateIndexBackupBooks(obj.books)
	};
}
function isGzipBytes(bytes) {
	return bytes.length >= 2 && bytes[0] === 31 && bytes[1] === 139;
}
async function readStreamToUint8Array(stream) {
	const reader = stream.getReader();
	const chunks = [];
	let total = 0;
	for (;;) {
		const { done, value } = await reader.read();
		if (done) break;
		if (value) {
			chunks.push(value);
			total += value.byteLength;
		}
	}
	const out = new Uint8Array(total);
	let offset = 0;
	for (const chunk of chunks) {
		out.set(chunk, offset);
		offset += chunk.byteLength;
	}
	return out;
}
var STREAM_WRITE_CHUNK_BYTES = 262144;
async function writeBytesInChunks(writer, bytes) {
	for (let offset = 0; offset < bytes.byteLength; offset += STREAM_WRITE_CHUNK_BYTES) {
		const slice = bytes.subarray(offset, Math.min(bytes.byteLength, offset + STREAM_WRITE_CHUNK_BYTES));
		await writer.write(slice);
	}
	await writer.close();
}
/**
* Memory-bounded streaming JSON serializer for portable Search Index backups.
* Loads ONE textbook's indexed pages at a time via `loadBookPages(book.id)` and yields small
* UTF-8 chunks so peak JS heap stays tiny even for 30,000+ indexed medical textbook pages.
*/
async function* streamSerializeIndexBackupJsonChunks(books, loadBookPages, options) {
	const encoder = new TextEncoder();
	const allowedIds = options?.bookIds ? new Set(options.bookIds) : null;
	const candidateBooks = allowedIds ? books.filter((b) => allowedIds.has(b.id)) : books;
	const pagesPerChunk = Math.max(25, options?.pagesPerChunk ?? 150);
	const exportedAt = options?.nowMs ?? Date.now();
	yield encoder.encode(`{"app":"vade-index","schemaVersion":1,"exportedAt":${exportedAt},"books":[`);
	let exportedBooks = 0;
	let exportedPages = 0;
	for (let bi = 0; bi < candidateBooks.length; bi++) {
		const book = candidateBooks[bi];
		const rawEntries = await loadBookPages(book.id);
		if (!rawEntries || rawEntries.length === 0) {
			options?.onProgress?.({
				booksProcessed: bi + 1,
				totalBooks: candidateBooks.length,
				exportedBooks,
				exportedPages,
				currentBookTitle: book.title
			});
			continue;
		}
		const sorted = [...rawEntries].sort((a, b) => a.pageNumber - b.pageNumber);
		let minVersion = 2;
		for (let i = 0; i < sorted.length; i++) {
			const v = sorted[i].indexVersion ?? 1;
			if (v < minVersion) minVersion = v;
		}
		const bookPrefix = (exportedBooks > 0 ? "," : "") + `{"bookId":${JSON.stringify(book.id)},"title":${JSON.stringify(book.title)},"fileName":${JSON.stringify(book.fileName)},"fileSizeBytes":${Number.isFinite(book.fileSizeBytes) ? book.fileSizeBytes : 0},"totalPages":${Number.isFinite(book.totalPages) ? book.totalPages : sorted.length},"indexVersion":${minVersion},"pages":[`;
		yield encoder.encode(bookPrefix);
		for (let pi = 0; pi < sorted.length; pi += pagesPerChunk) {
			const end = Math.min(sorted.length, pi + pagesPerChunk);
			let sliceStr = "";
			for (let j = pi; j < end; j++) {
				const entry = sorted[j];
				const compact = {
					p: entry.pageNumber,
					t: entry.text ?? "",
					...entry.isReferencePage ? { r: 1 } : {}
				};
				if (j > 0) sliceStr += ",";
				sliceStr += JSON.stringify(compact);
			}
			yield encoder.encode(sliceStr);
		}
		yield encoder.encode("]}");
		exportedBooks++;
		exportedPages += sorted.length;
		options?.onProgress?.({
			booksProcessed: bi + 1,
			totalBooks: candidateBooks.length,
			exportedBooks,
			exportedPages,
			currentBookTitle: book.title
		});
	}
	yield encoder.encode("]}");
	return {
		exportedBooks,
		exportedPages
	};
}
/**
* Streams a Search Index backup book-by-book through native `CompressionStream('gzip')` (when
* available & preferred) directly into a chunk sink (`onChunk`), ensuring neither JS nor Android
* Java heap ever allocates the full uncompressed JSON string or full archive buffer at once.
*/
async function streamEncodeIndexBackupToSink(books, loadBookPages, onChunk, options) {
	const wantGzip = (options?.preferGzip ?? true) && typeof CompressionStream === "function";
	let bytesWritten = 0;
	let gzipStream = null;
	if (wantGzip) try {
		gzipStream = new CompressionStream("gzip");
	} catch {
		gzipStream = null;
	}
	if (gzipStream) {
		const cs = gzipStream;
		const writer = cs.writable.getWriter();
		const reader = cs.readable.getReader();
		let exportedBooks = 0;
		let exportedPages = 0;
		const pumpInput = (async () => {
			try {
				const gen = streamSerializeIndexBackupJsonChunks(books, loadBookPages, {
					bookIds: options?.bookIds,
					nowMs: options?.nowMs,
					onProgress: options?.onProgress
				});
				for (;;) {
					const step = await gen.next();
					if (step.done) {
						exportedBooks = step.value.exportedBooks;
						exportedPages = step.value.exportedPages;
						break;
					}
					if (step.value.byteLength > 0) await writer.write(step.value);
				}
				await writer.close();
			} catch (err) {
				await writer.abort(err).catch(() => {});
				throw err;
			}
		})();
		const pumpOutput = (async () => {
			for (;;) {
				const { done, value } = await reader.read();
				if (done) break;
				if (value && value.byteLength > 0) {
					bytesWritten += value.byteLength;
					await onChunk(value);
				}
			}
		})();
		await Promise.all([pumpInput, pumpOutput]);
		return {
			exportedBooks,
			exportedPages,
			bytesWritten,
			compressed: true,
			mimeType: "application/gzip",
			extension: ".vade-index.gz"
		};
	}
	const gen = streamSerializeIndexBackupJsonChunks(books, loadBookPages, {
		bookIds: options?.bookIds,
		nowMs: options?.nowMs,
		onProgress: options?.onProgress
	});
	let exportedBooks = 0;
	let exportedPages = 0;
	for (;;) {
		const step = await gen.next();
		if (step.done) {
			exportedBooks = step.value.exportedBooks;
			exportedPages = step.value.exportedPages;
			break;
		}
		if (step.value.byteLength > 0) {
			bytesWritten += step.value.byteLength;
			await onChunk(step.value);
		}
	}
	return {
		exportedBooks,
		exportedPages,
		bytesWritten,
		compressed: false,
		mimeType: "application/json;charset=utf-8",
		extension: ".vade-index.json"
	};
}
/**
* Parses either a gzip-compressed `.vade-index.gz` binary buffer OR a plain UTF-8 JSON string.
*/
async function parseIndexBackupInput(input) {
	if (typeof input === "string") return parseIndexBackupJson(input);
	const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
	if (bytes.byteLength === 0) throw new Error("Selected index backup file is empty.");
	if (isGzipBytes(bytes)) {
		if (typeof DecompressionStream !== "function") throw new Error("This browser does not support native gzip decompression. Export a plain JSON index backup instead.");
		let decompressed;
		try {
			const ds = new DecompressionStream("gzip");
			const writePromise = writeBytesInChunks(ds.writable.getWriter(), bytes);
			const readPromise = readStreamToUint8Array(ds.readable);
			[, decompressed] = await Promise.all([writePromise, readPromise]);
		} catch {
			throw new Error("Could not decompress this gzip search index backup. The file may be incomplete or corrupted.");
		}
		return parseIndexBackupJson(new TextDecoder("utf-8").decode(decompressed));
	}
	return parseIndexBackupJson(new TextDecoder("utf-8").decode(bytes));
}
/**
* Triggers a reliable browser download for binary/compressed index backup files or chunk arrays.
*/
function triggerWebBinaryDownload(fileName, bytesOrChunks, mimeType) {
	const blob = new Blob(Array.isArray(bytesOrChunks) ? bytesOrChunks : [bytesOrChunks], { type: mimeType });
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = fileName;
	a.rel = "noopener";
	a.style.display = "none";
	document.body.appendChild(a);
	a.click();
	document.body.removeChild(a);
	window.setTimeout(() => {
		URL.revokeObjectURL(url);
	}, 15e3);
}
/**
* Matches archived index books to the user's installed library books across reinstalls:
*   1. Exact `bookId`
*   2. Exact `fileName` (case-insensitive) + matching `fileSizeBytes`
*   3. Normalized `fileName` (strips copy suffixes & punctuation)
*   4. Title token similarity (>= 0.65 overlap, optionally reinforced by totalPages proximity)
*/
function matchIndexBackupBooksToLibrary(archiveBooks, libraryBooks) {
	const usedLibraryIds = /* @__PURE__ */ new Set();
	const matches = [];
	for (const arch of archiveBooks) {
		let target = null;
		let reason = "unmatched";
		let confidenceLabel = "Not in library yet";
		const exactId = libraryBooks.find((b) => b.id === arch.bookId && !usedLibraryIds.has(b.id));
		if (exactId) {
			target = exactId;
			reason = "exact_id";
			confidenceLabel = "Exact match";
		}
		if (!target && arch.fileName) {
			const archLower = arch.fileName.trim().toLowerCase();
			const byFileAndSize = libraryBooks.find((b) => !usedLibraryIds.has(b.id) && b.fileName.trim().toLowerCase() === archLower && arch.fileSizeBytes > 0 && b.fileSizeBytes === arch.fileSizeBytes);
			if (byFileAndSize) {
				target = byFileAndSize;
				reason = "filename_and_size";
				confidenceLabel = "Matched by file & size";
			}
		}
		if (!target && arch.fileName) {
			const archNorm = normalizePdfFileName(arch.fileName);
			if (archNorm.length >= 4) {
				const normHits = libraryBooks.filter((b) => !usedLibraryIds.has(b.id) && normalizePdfFileName(b.fileName) === archNorm);
				if (normHits.length > 1) normHits.sort((a, b) => Math.abs(a.fileSizeBytes - arch.fileSizeBytes) - Math.abs(b.fileSizeBytes - arch.fileSizeBytes) || Math.abs(a.totalPages - arch.totalPages) - Math.abs(b.totalPages - arch.totalPages));
				const byNormName = normHits[0];
				if (byNormName) {
					target = byNormName;
					reason = "normalized_filename";
					confidenceLabel = "Matched by filename";
				}
			}
		}
		if (!target && arch.title) {
			let bestBook = null;
			let bestScore = 0;
			for (const lib of libraryBooks) {
				if (usedLibraryIds.has(lib.id)) continue;
				const overlap = computeTitleOverlap(arch.title, lib.title);
				const score = overlap + (arch.totalPages > 0 && lib.totalPages > 0 && Math.abs(arch.totalPages - lib.totalPages) <= 4 ? .1 : 0);
				if (overlap >= .6 && score > bestScore) {
					bestScore = score;
					bestBook = lib;
				}
			}
			if (bestBook) {
				target = bestBook;
				reason = "title_similarity";
				confidenceLabel = "Matched by title";
			}
		}
		if (target) usedLibraryIds.add(target.id);
		matches.push({
			archiveBook: arch,
			targetBook: target,
			reason,
			confidenceLabel
		});
	}
	let matchedBookCount = 0;
	let unmatchedBookCount = 0;
	let totalArchivePages = 0;
	let restorablePages = 0;
	for (const m of matches) {
		totalArchivePages += m.archiveBook.pages.length;
		if (m.targetBook) {
			matchedBookCount++;
			restorablePages += m.archiveBook.pages.length;
		} else unmatchedBookCount++;
	}
	return {
		matches,
		matchedBookCount,
		unmatchedBookCount,
		totalArchivePages,
		restorablePages
	};
}
/**
* Converts a matched `IndexRestorePlan` into ready-to-persist `IndexedPageTextEntry[]`
* remapped to each installed textbook's current `bookId`.
*/
function buildRestoredIndexEntries(plan, existingPageNumsByBook, mode, nowMs = Date.now()) {
	const entriesToSave = [];
	const bookIdsToClearFirst = [];
	let booksUpdated = 0;
	let pagesAdded = 0;
	let pagesSkipped = 0;
	for (const match of plan.matches) {
		if (!match.targetBook) continue;
		const targetBookId = match.targetBook.id;
		const existingSet = existingPageNumsByBook[targetBookId] ?? /* @__PURE__ */ new Set();
		if (mode === "overwrite") bookIdsToClearFirst.push(targetBookId);
		let addedForBook = 0;
		for (const pg of match.archiveBook.pages) {
			if (mode === "merge" && existingSet.has(pg.p)) {
				pagesSkipped++;
				continue;
			}
			const isRef = pg.r === 1 ? true : detectReferenceOrIndexPage(pg.t);
			entriesToSave.push({
				id: buildPageTextEntryId(targetBookId, pg.p),
				bookId: targetBookId,
				pageNumber: pg.p,
				text: pg.t,
				updatedAt: nowMs,
				indexVersion: match.archiveBook.indexVersion || 2,
				...isRef ? { isReferencePage: true } : {}
			});
			addedForBook++;
			pagesAdded++;
		}
		if (addedForBook > 0) booksUpdated++;
	}
	return {
		entriesToSave,
		bookIdsToClearFirst,
		booksUpdated,
		pagesAdded,
		pagesSkipped
	};
}
// src/lib/backupRestore.ts
/**
* Formats a local filesystem-safe timestamp (`YYYY-MM-DD_HH-mm-ss`) for backup filenames
* so multiple exports on the same day are distinguishable by exact date and time.
*/
function formatBackupTimestampSlug(nowMs = Date.now()) {
	const d = new Date(nowMs);
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}_${String(d.getHours()).padStart(2, "0")}-${String(d.getMinutes()).padStart(2, "0")}-${String(d.getSeconds()).padStart(2, "0")}`;
}
function buildVadeBackupPayload(snapshot, nowMs = Date.now()) {
	return {
		app: "vade",
		schemaVersion: 1,
		exportedAt: nowMs,
		books: snapshot.books,
		annotations: snapshot.annotations,
		cards: snapshot.cards,
		logs: snapshot.logs,
		...snapshot.studyNotebooks && snapshot.studyNotebooks.length > 0 ? { studyNotebooks: snapshot.studyNotebooks } : {},
		...snapshot.studyNoteFolders && snapshot.studyNoteFolders.length > 0 ? { studyNoteFolders: snapshot.studyNoteFolders } : {},
		...snapshot.studyNotes && snapshot.studyNotes.length > 0 ? { studyNotes: snapshot.studyNotes } : {},
		...snapshot.noteMediaMeta && snapshot.noteMediaMeta.length > 0 ? { noteMediaMeta: snapshot.noteMediaMeta } : {},
		...snapshot.noteMedia && Object.keys(snapshot.noteMedia).length > 0 ? { noteMedia: snapshot.noteMedia } : {},
		...snapshot.cardImages && Object.keys(snapshot.cardImages).length > 0 ? { cardImages: snapshot.cardImages } : {},
		...snapshot.searchIndex && snapshot.searchIndex.length > 0 ? { searchIndex: snapshot.searchIndex } : {},
		...snapshot.speechCustomRules && snapshot.speechCustomRules.length > 0 ? { speechCustomRules: sanitizeCustomPronunciationRules(snapshot.speechCustomRules) } : {}
	};
}
function serializeVadeBackup(snapshot, nowMs = Date.now()) {
	const payload = buildVadeBackupPayload(snapshot, nowMs);
	if (payload.searchIndex && payload.searchIndex.length > 0) return JSON.stringify(payload);
	return JSON.stringify(payload, null, 2);
}
/**
* Streams a Full Workspace Backup or Cross-Device Sync Package (including diagram `cardImages`
* and optional per-book `searchIndex`) directly into a UTF-8 chunk sink without ever loading
* all indexed pages or allocating one giant JSON string.
*/
async function streamSerializeVadeBackupToSink(snapshot, onChunk, options) {
	const encoder = new TextEncoder();
	let bytesWritten = 0;
	const emit = async (text) => {
		if (!text) return;
		const bytes = encoder.encode(text);
		bytesWritten += bytes.byteLength;
		await onChunk(bytes);
	};
	const nowMs = options?.nowMs ?? Date.now();
	const exportBooks = options?.stripDeviceSafFields ? snapshot.books.map((book) => {
		const { nativeSafUri: _uri, nativeSafWritable: _writable, ...portable } = book;
		return portable;
	}) : snapshot.books;
	await emit(`{"app":"vade","schemaVersion":1,"exportedAt":${nowMs},"books":`);
	await emit(JSON.stringify(exportBooks));
	await emit(",\"annotations\":");
	await emit(JSON.stringify(snapshot.annotations));
	await emit(",\"cards\":");
	await emit(JSON.stringify(snapshot.cards));
	await emit(",\"logs\":");
	await emit(JSON.stringify(snapshot.logs));
	if (snapshot.studyNotebooks && snapshot.studyNotebooks.length > 0) {
		await emit(",\"studyNotebooks\":");
		await emit(JSON.stringify(snapshot.studyNotebooks));
	}
	if (snapshot.studyNoteFolders && snapshot.studyNoteFolders.length > 0) {
		await emit(",\"studyNoteFolders\":");
		await emit(JSON.stringify(snapshot.studyNoteFolders));
	}
	if (snapshot.studyNotes && snapshot.studyNotes.length > 0) {
		await emit(",\"studyNotes\":");
		await emit(JSON.stringify(snapshot.studyNotes));
	}
	if (snapshot.noteMediaMeta && snapshot.noteMediaMeta.length > 0) {
		await emit(",\"noteMediaMeta\":");
		await emit(JSON.stringify(snapshot.noteMediaMeta));
	}
	if (snapshot.speechCustomRules && snapshot.speechCustomRules.length > 0) {
		await emit(",\"speechCustomRules\":");
		await emit(JSON.stringify(sanitizeCustomPronunciationRules(snapshot.speechCustomRules)));
	}
	if (options?.streamCardImages) {
		const entries = Object.entries(options.streamCardImages.blobs);
		let openedImages = false;
		for (let i = 0; i < entries.length; i++) {
			const [id, blob] = entries[i];
			const dataUrl = await options.streamCardImages.encodeBlob(blob);
			if (!openedImages) {
				await emit(",\"cardImages\":{");
				openedImages = true;
			} else await emit(",");
			await emit(`${JSON.stringify(id)}:${JSON.stringify(dataUrl)}`);
			options.streamCardImages.onImageProgress?.(i + 1, entries.length);
		}
		if (openedImages) await emit("}");
	} else if (snapshot.cardImages && Object.keys(snapshot.cardImages).length > 0) {
		const entries = Object.entries(snapshot.cardImages);
		await emit(",\"cardImages\":{");
		for (let i = 0; i < entries.length; i++) {
			const [id, dataUrl] = entries[i];
			await emit(`${i > 0 ? "," : ""}${JSON.stringify(id)}:${JSON.stringify(dataUrl)}`);
		}
		await emit("}");
	}
	if (options?.streamNoteMedia) {
		const entries = Object.entries(options.streamNoteMedia.blobs);
		let openedMedia = false;
		for (let i = 0; i < entries.length; i++) {
			const [id, blob] = entries[i];
			const dataUrl = await options.streamNoteMedia.encodeBlob(blob);
			if (!openedMedia) {
				await emit(",\"noteMedia\":{");
				openedMedia = true;
			} else await emit(",");
			await emit(`${JSON.stringify(id)}:${JSON.stringify(dataUrl)}`);
			options.streamNoteMedia.onMediaProgress?.(i + 1, entries.length);
		}
		if (openedMedia) await emit("}");
	} else if (snapshot.noteMedia && Object.keys(snapshot.noteMedia).length > 0) {
		const entries = Object.entries(snapshot.noteMedia);
		await emit(",\"noteMedia\":{");
		for (let i = 0; i < entries.length; i++) {
			const [id, dataUrl] = entries[i];
			await emit(`${i > 0 ? "," : ""}${JSON.stringify(id)}:${JSON.stringify(dataUrl)}`);
		}
		await emit("}");
	}
	let exportedIndexBooks = 0;
	let exportedIndexPages = 0;
	if (options?.loadBookPages) {
		const pagesPerChunk = Math.max(25, options.pagesPerChunk ?? 150);
		let openedArray = false;
		for (let bi = 0; bi < snapshot.books.length; bi++) {
			const book = snapshot.books[bi];
			const rawEntries = await options.loadBookPages(book.id);
			if (!rawEntries || rawEntries.length === 0) {
				options.onIndexProgress?.(bi + 1, snapshot.books.length, exportedIndexPages);
				continue;
			}
			if (!openedArray) {
				await emit(",\"searchIndex\":[");
				openedArray = true;
			} else await emit(",");
			const sorted = [...rawEntries].sort((a, b) => a.pageNumber - b.pageNumber);
			let minVersion = 2;
			for (let i = 0; i < sorted.length; i++) {
				const v = sorted[i].indexVersion ?? 1;
				if (v < minVersion) minVersion = v;
			}
			await emit(`{"bookId":${JSON.stringify(book.id)},"title":${JSON.stringify(book.title)},"fileName":${JSON.stringify(book.fileName)},"fileSizeBytes":${Number.isFinite(book.fileSizeBytes) ? book.fileSizeBytes : 0},"totalPages":${Number.isFinite(book.totalPages) ? book.totalPages : sorted.length},"indexVersion":${minVersion},"pages":[`);
			for (let pi = 0; pi < sorted.length; pi += pagesPerChunk) {
				const end = Math.min(sorted.length, pi + pagesPerChunk);
				let sliceStr = "";
				for (let j = pi; j < end; j++) {
					const entry = sorted[j];
					const compact = {
						p: entry.pageNumber,
						t: entry.text ?? "",
						...entry.isReferencePage ? { r: 1 } : {}
					};
					if (j > 0) sliceStr += ",";
					sliceStr += JSON.stringify(compact);
				}
				await emit(sliceStr);
			}
			await emit("]}");
			exportedIndexBooks++;
			exportedIndexPages += sorted.length;
			options.onIndexProgress?.(bi + 1, snapshot.books.length, exportedIndexPages);
		}
		if (openedArray) await emit("]");
	}
	await emit("}");
	return {
		bytesWritten,
		exportedIndexPages,
		exportedIndexBooks
	};
}
function isGzipMagicBytes(bytes) {
	return bytes.length >= 2 && bytes[0] === 31 && bytes[1] === 139;
}
var GZIP_STREAM_CHUNK_BYTES = 262144;
async function writeUint8ChunksAndClose(writer, bytes) {
	for (let offset = 0; offset < bytes.byteLength; offset += GZIP_STREAM_CHUNK_BYTES) {
		const slice = bytes.subarray(offset, Math.min(bytes.byteLength, offset + GZIP_STREAM_CHUNK_BYTES));
		await writer.write(slice);
	}
	await writer.close();
}
async function readReadableStreamToBytes(stream) {
	const reader = stream.getReader();
	const chunks = [];
	let total = 0;
	for (;;) {
		const { done, value } = await reader.read();
		if (done) break;
		if (value) {
			chunks.push(value);
			total += value.byteLength;
		}
	}
	const out = new Uint8Array(total);
	let offset = 0;
	for (const chunk of chunks) {
		out.set(chunk, offset);
		offset += chunk.byteLength;
	}
	return out;
}
/**
* Streams a combined workspace + optional search-index backup through `CompressionStream('gzip')`
* directly into `onChunk`, producing a compact `.vade.json.gz` archive (~70-75% smaller than JSON)
* without holding the entire uncompressed payload in JS or Android Java heap. Falls back cleanly
* to uncompressed UTF-8 `.json` only if `CompressionStream` is unavailable.
*/
async function streamSerializeVadeBackupToGzipSink(snapshot, onChunk, options) {
	const wantGzip = (options?.preferGzip ?? true) && typeof CompressionStream === "function";
	let gzipStream = null;
	if (wantGzip) try {
		gzipStream = new CompressionStream("gzip");
	} catch {
		gzipStream = null;
	}
	if (gzipStream) {
		const cs = gzipStream;
		const writer = cs.writable.getWriter();
		const reader = cs.readable.getReader();
		let bytesWritten = 0;
		let stats = {
			bytesWritten: 0,
			exportedIndexPages: 0,
			exportedIndexBooks: 0
		};
		const pumpInput = (async () => {
			try {
				stats = await streamSerializeVadeBackupToSink(snapshot, async (chunk) => {
					if (chunk.byteLength > 0) await writer.write(chunk);
				}, options);
				await writer.close();
			} catch (err) {
				await writer.abort(err).catch(() => {});
				throw err;
			}
		})();
		const pumpOutput = (async () => {
			for (;;) {
				const { done, value } = await reader.read();
				if (done) break;
				if (value && value.byteLength > 0) {
					bytesWritten += value.byteLength;
					await onChunk(value);
				}
			}
		})();
		await Promise.all([pumpInput, pumpOutput]);
		return {
			bytesWritten,
			exportedIndexPages: stats.exportedIndexPages,
			exportedIndexBooks: stats.exportedIndexBooks,
			compressed: true,
			mimeType: "application/gzip",
			extension: ".vade.json.gz"
		};
	}
	const rawStats = await streamSerializeVadeBackupToSink(snapshot, onChunk, options);
	return {
		bytesWritten: rawStats.bytesWritten,
		exportedIndexPages: rawStats.exportedIndexPages,
		exportedIndexBooks: rawStats.exportedIndexBooks,
		compressed: false,
		mimeType: "application/json;charset=utf-8",
		extension: ".json"
	};
}
var SAFE_RASTER_IMAGE_DATA_URL_RE = /^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i;
var SAFE_NOTE_MEDIA_DATA_URL_RE = /^data:(?:image\/(?:png|jpeg|jpg|webp|gif|svg\+xml|bmp|avif)|audio\/(?:mpeg|mp3|wav|x-wav|mp4|ogg|aac|flac|webm)|video\/(?:mp4|webm|quicktime|ogg)|application\/pdf);base64,[A-Za-z0-9+/=\s]+$/i;
var FORBIDDEN_OBJECT_KEYS = /* @__PURE__ */ new Set([
	"__proto__",
	"constructor",
	"prototype"
]);
function sanitizeHttpSources(sources) {
	if (!Array.isArray(sources)) return void 0;
	return sources.filter((entry) => {
		if (!entry || typeof entry !== "object") return false;
		const rec = entry;
		if (typeof rec.title !== "string" || typeof rec.uri !== "string") return false;
		try {
			const parsed = new URL(rec.uri);
			return parsed.protocol === "https:" || parsed.protocol === "http:";
		} catch {
			return false;
		}
	});
}
/**
* Parses and validates a JSON backup file produced by Vade.
* Throws a human-readable Error if the file is corrupted or from an incompatible format.
*/
function parseAndValidateVadeBackup(rawJson) {
	const cleaned = typeof rawJson === "string" ? rawJson.replace(/^\uFEFF/, "").trim() : "";
	if (!cleaned) throw new Error("Selected backup file is empty.");
	let parsed;
	try {
		parsed = JSON.parse(cleaned);
	} catch {
		throw new Error("This file is not valid JSON.");
	}
	if (!parsed || typeof parsed !== "object") throw new Error("Backup file is empty or malformed.");
	const obj = parsed;
	if (obj.app === "vade-index") throw new Error("This is a standalone Search Index Backup. Use Restore Index in Search Index & Storage instead.");
	const schemaVer = Number(obj.schemaVersion);
	if (obj.app !== "vade" || schemaVer !== 1) throw new Error("Unsupported backup format. Please select a Vade backup JSON file.");
	const rawLogs = obj.logs === void 0 ? [] : obj.logs;
	if (!Array.isArray(obj.books) || !Array.isArray(obj.annotations) || !Array.isArray(obj.cards) || !Array.isArray(rawLogs)) throw new Error("Backup file is missing required library, annotation, card, or log sections.");
	const sanitizedBooks = [];
	for (const b of obj.books) {
		if (!b || typeof b !== "object" || typeof b.id !== "string" || typeof b.title !== "string" || !Array.isArray(b.topics)) throw new Error("Backup contains an invalid textbook entry.");
		const book = { ...b };
		if (book.bookInfo && typeof book.bookInfo === "object") {
			const safeSources = sanitizeHttpSources(book.bookInfo.sources);
			book.bookInfo = {
				...book.bookInfo,
				sources: safeSources ?? []
			};
		}
		if (book.aiProfile && typeof book.aiProfile === "object") {
			const safeSources = sanitizeHttpSources(book.aiProfile.sources);
			book.aiProfile = {
				...book.aiProfile,
				sources: safeSources ?? []
			};
		}
		sanitizedBooks.push(book);
	}
	for (const a of obj.annotations) if (!a || typeof a !== "object" || typeof a.id !== "string" || typeof a.bookId !== "string") throw new Error("Backup contains an invalid annotation entry.");
	for (const c of obj.cards) if (!c || typeof c !== "object" || typeof c.id !== "string" || typeof c.front !== "string") throw new Error("Backup contains an invalid flashcard entry.");
	for (const l of rawLogs) if (!l || typeof l !== "object" || typeof l.id !== "string" || typeof l.bookId !== "string") throw new Error("Backup contains an invalid reading log entry.");
	let cardImages;
	if (obj.cardImages && typeof obj.cardImages === "object" && !Array.isArray(obj.cardImages)) {
		const cleanImages = Object.create(null);
		for (const [key, val] of Object.entries(obj.cardImages)) if (typeof key === "string" && key.length > 0 && !FORBIDDEN_OBJECT_KEYS.has(key) && typeof val === "string" && SAFE_RASTER_IMAGE_DATA_URL_RE.test(val)) cleanImages[key] = val;
		if (Object.keys(cleanImages).length > 0) cardImages = cleanImages;
	}
	let searchIndex;
	if (Array.isArray(obj.searchIndex) && obj.searchIndex.length > 0) searchIndex = validateIndexBackupBooks(obj.searchIndex);
	const speechCustomRules = sanitizeCustomPronunciationRules(obj.speechCustomRules);
	const studyNotebooks = Array.isArray(obj.studyNotebooks) ? obj.studyNotebooks.filter((nb) => Boolean(nb) && typeof nb === "object" && typeof nb.id === "string" && typeof nb.name === "string") : void 0;
	const studyNoteFolders = Array.isArray(obj.studyNoteFolders) ? obj.studyNoteFolders.filter((f) => Boolean(f) && typeof f === "object" && typeof f.id === "string" && typeof f.name === "string") : void 0;
	const studyNotes = Array.isArray(obj.studyNotes) ? obj.studyNotes.filter((n) => Boolean(n) && typeof n === "object" && typeof n.id === "string" && typeof n.title === "string").map((n) => ({
		...n,
		content: typeof n.content === "string" ? n.content : "",
		tags: Array.isArray(n.tags) ? n.tags.filter((t) => typeof t === "string") : [],
		bookCitations: Array.isArray(n.bookCitations) ? n.bookCitations : [],
		...n.appearance && typeof n.appearance === "object" ? { appearance: normalizeNoteAppearance(n.appearance) } : { appearance: void 0 },
		createdAt: typeof n.createdAt === "number" ? n.createdAt : Date.now(),
		updatedAt: typeof n.updatedAt === "number" ? n.updatedAt : Date.now()
	})) : void 0;
	let noteMedia;
	if (obj.noteMedia && typeof obj.noteMedia === "object" && !Array.isArray(obj.noteMedia)) {
		const cleanMedia = Object.create(null);
		for (const [key, val] of Object.entries(obj.noteMedia)) if (typeof key === "string" && key.length > 0 && !FORBIDDEN_OBJECT_KEYS.has(key) && typeof val === "string" && SAFE_NOTE_MEDIA_DATA_URL_RE.test(val)) cleanMedia[key] = val;
		if (Object.keys(cleanMedia).length > 0) noteMedia = cleanMedia;
	}
	const noteMediaMeta = Array.isArray(obj.noteMediaMeta) ? obj.noteMediaMeta.filter((m) => Boolean(m) && typeof m === "object" && typeof m.id === "string" && typeof m.fileName === "string" && (m.kind === "image" || m.kind === "audio" || m.kind === "video" || m.kind === "pdf")) : void 0;
	return {
		app: "vade",
		schemaVersion: 1,
		exportedAt: typeof obj.exportedAt === "number" ? obj.exportedAt : Date.now(),
		books: sanitizedBooks,
		annotations: obj.annotations,
		cards: obj.cards,
		logs: rawLogs,
		...studyNotebooks && studyNotebooks.length > 0 ? { studyNotebooks } : {},
		...studyNoteFolders && studyNoteFolders.length > 0 ? { studyNoteFolders } : {},
		...studyNotes && studyNotes.length > 0 ? { studyNotes } : {},
		...noteMediaMeta && noteMediaMeta.length > 0 ? { noteMediaMeta } : {},
		...noteMedia ? { noteMedia } : {},
		...cardImages ? { cardImages } : {},
		...searchIndex ? { searchIndex } : {},
		...speechCustomRules.length > 0 ? { speechCustomRules } : {}
	};
}
/**
* Parses and validates either a plain UTF-8 `.json` Vade backup or a gzip-compressed
* `.vade.json.gz` combined workspace archive.
*/
async function parseAndValidateVadeBackupInput(input) {
	if (typeof input === "string") return parseAndValidateVadeBackup(input);
	const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
	if (bytes.byteLength === 0) throw new Error("Selected backup file is empty.");
	if (isGzipMagicBytes(bytes)) {
		if (typeof DecompressionStream !== "function") throw new Error("This browser does not support native gzip decompression. Please open in an updated browser or export an uncompressed JSON backup.");
		let decompressed;
		try {
			const ds = new DecompressionStream("gzip");
			const writePromise = writeUint8ChunksAndClose(ds.writable.getWriter(), bytes);
			const readPromise = readReadableStreamToBytes(ds.readable);
			[, decompressed] = await Promise.all([writePromise, readPromise]);
		} catch {
			throw new Error("Could not decompress this gzip backup file. The archive may be incomplete or corrupted.");
		}
		return parseAndValidateVadeBackup(new TextDecoder("utf-8").decode(decompressed));
	}
	return parseAndValidateVadeBackup(new TextDecoder("utf-8").decode(bytes));
}
function mergeTopicSections(existing, incoming) {
	const incomingById = new Map(incoming.map((t) => [t.id, t]));
	const merged = existing.map((cur) => {
		const inc = incomingById.get(cur.id);
		if (!inc) return cur;
		incomingById.delete(cur.id);
		const curLast = cur.lastReadAt ?? 0;
		const incLast = inc.lastReadAt ?? 0;
		const useIncomingProgress = inc.status === "completed" && cur.status !== "completed" || incLast > curLast;
		const mergedTopicTags = Array.from(/* @__PURE__ */ new Set([...cur.rotationTags ?? [], ...inc.rotationTags ?? []]));
		const mergedAiBrief = (inc.aiBrief?.fetchedAt ?? 0) > (cur.aiBrief?.fetchedAt ?? 0) ? inc.aiBrief : cur.aiBrief ?? inc.aiBrief;
		const mergedMedicalContext = (inc.medicalContext?.fetchedAt ?? 0) > (cur.medicalContext?.fetchedAt ?? 0) ? inc.medicalContext : cur.medicalContext ?? inc.medicalContext;
		const mergedPassages = (inc.passages?.length ?? 0) > (cur.passages?.length ?? 0) ? inc.passages : cur.passages ?? inc.passages;
		const mergedSubSections = (inc.subSections?.length ?? 0) > (cur.subSections?.length ?? 0) ? inc.subSections : cur.subSections ?? inc.subSections;
		const mergedBreadcrumb = (cur.contextBreadcrumb?.length ?? 0) >= (inc.contextBreadcrumb?.length ?? 0) ? cur.contextBreadcrumb : inc.contextBreadcrumb;
		const mergedConcepts = Array.from(/* @__PURE__ */ new Set([...cur.keyConcepts ?? [], ...inc.keyConcepts ?? []]));
		return {
			...cur,
			...mergedTopicTags.length > 0 ? { rotationTags: mergedTopicTags } : {},
			...mergedBreadcrumb && mergedBreadcrumb.length > 0 ? { contextBreadcrumb: mergedBreadcrumb } : {},
			...cur.subject || inc.subject ? { subject: inc.subject ?? cur.subject } : {},
			...cur.summary || inc.summary ? { summary: inc.summary ?? cur.summary } : {},
			...mergedConcepts.length > 0 ? { keyConcepts: mergedConcepts } : {},
			...mergedSubSections && mergedSubSections.length > 0 ? { subSections: mergedSubSections } : {},
			...mergedPassages && mergedPassages.length > 0 ? { passages: mergedPassages } : {},
			...mergedMedicalContext ? { medicalContext: mergedMedicalContext } : {},
			...mergedAiBrief ? { aiBrief: mergedAiBrief } : {},
			...cur.localExcerpt || inc.localExcerpt ? { localExcerpt: cur.localExcerpt ?? inc.localExcerpt } : {},
			...typeof cur.clinicalDensityScore === "number" || typeof inc.clinicalDensityScore === "number" ? { clinicalDensityScore: inc.clinicalDensityScore ?? cur.clinicalDensityScore } : {},
			...cur.aimedPickReason || inc.aimedPickReason ? { aimedPickReason: inc.aimedPickReason ?? cur.aimedPickReason } : {},
			...typeof cur.aiPriorityScore === "number" || typeof inc.aiPriorityScore === "number" ? { aiPriorityScore: inc.aiPriorityScore ?? cur.aiPriorityScore } : {},
			...cur.aiPickReason || inc.aiPickReason ? { aiPickReason: inc.aiPickReason ?? cur.aiPickReason } : {},
			...useIncomingProgress ? {
				status: inc.status,
				confidence: inc.confidence ?? cur.confidence,
				lastReadAt: inc.lastReadAt ?? cur.lastReadAt,
				nextDueAt: inc.nextDueAt ?? cur.nextDueAt,
				readCount: Math.max(cur.readCount, inc.readCount)
			} : { readCount: Math.max(cur.readCount, inc.readCount) }
		};
	});
	for (const extra of incomingById.values()) merged.push(extra);
	return merged;
}
function mergeBookAbbreviations(existing, incoming) {
	const byKey = /* @__PURE__ */ new Map();
	const keyOf = (entry) => `${entry.matchCase ? entry.abbr : entry.abbr.toLowerCase()}::${entry.wholeWord ? "1" : "0"}`;
	for (const item of existing ?? []) if (item && item.abbr && item.expansion) byKey.set(keyOf(item), item);
	for (const item of incoming ?? []) {
		if (!item || !item.abbr || !item.expansion) continue;
		const key = keyOf(item);
		if (!byKey.has(key)) byKey.set(key, item);
	}
	return Array.from(byKey.values());
}
function mergeBookRecords(existing, incoming) {
	const visitedSet = /* @__PURE__ */ new Set([...existing.visitedPages ?? [], ...incoming.visitedPages ?? []]);
	const visitedPages = Array.from(visitedSet).sort((a, b) => a - b);
	const mergedBookTags = Array.from(/* @__PURE__ */ new Set([...existing.rotationTags ?? [], ...incoming.rotationTags ?? []]));
	const mergedSubjects = Array.from(/* @__PURE__ */ new Set([...existing.subjects ?? [], ...incoming.subjects ?? []]));
	const mergedAbbreviations = mergeBookAbbreviations(existing.abbreviations, incoming.abbreviations);
	const mergedBookmarks = mergeBookBookmarks(existing.bookmarks, incoming.bookmarks);
	const mergedAiProfile = (incoming.aiProfile?.fetchedAt ?? 0) > (existing.aiProfile?.fetchedAt ?? 0) ? incoming.aiProfile : existing.aiProfile ?? incoming.aiProfile;
	const mergedBookInfo = (incoming.bookInfo?.fetchedAt ?? 0) > (existing.bookInfo?.fetchedAt ?? 0) ? incoming.bookInfo : existing.bookInfo ?? incoming.bookInfo;
	const mergedEnrichmentMeta = (incoming.enrichmentMeta?.importedAt ?? 0) > (existing.enrichmentMeta?.importedAt ?? 0) ? incoming.enrichmentMeta : existing.enrichmentMeta ?? incoming.enrichmentMeta;
	return {
		...existing,
		lastOpenedAt: Math.max(existing.lastOpenedAt ?? 0, incoming.lastOpenedAt ?? 0) || void 0,
		lastViewedPage: (incoming.lastOpenedAt ?? 0) > (existing.lastOpenedAt ?? 0) ? incoming.lastViewedPage ?? existing.lastViewedPage : existing.lastViewedPage ?? incoming.lastViewedPage,
		visitedPages,
		...mergedBookmarks.length > 0 ? { bookmarks: mergedBookmarks } : {},
		topics: mergeTopicSections(existing.topics, incoming.topics),
		...mergedBookTags.length > 0 ? { rotationTags: mergedBookTags } : {},
		...mergedSubjects.length > 0 ? { subjects: mergedSubjects } : {},
		...mergedAbbreviations.length > 0 ? { abbreviations: mergedAbbreviations } : {},
		...mergedEnrichmentMeta ? { enrichmentMeta: mergedEnrichmentMeta } : {},
		...mergedBookInfo ? { bookInfo: mergedBookInfo } : {},
		...mergedAiProfile ? { aiProfile: mergedAiProfile } : {},
		nativeSafUri: existing.nativeSafUri ?? incoming.nativeSafUri,
		nativeSafWritable: existing.nativeSafWritable ?? incoming.nativeSafWritable
	};
}
/**
* Recomputes each textbook's `unsavedAnnotationCount` from the authoritative annotations array
* so backup restores, cross-device merges, and deletions never leave stale counts.
*/
function reconcileBookUnsavedCounts(books, annotations) {
	const unsavedByBook = /* @__PURE__ */ new Map();
	for (const ann of annotations) if (ann.source === "vade" && !ann.syncedToPdf) unsavedByBook.set(ann.bookId, (unsavedByBook.get(ann.bookId) ?? 0) + 1);
	return books.map((book) => {
		const actual = unsavedByBook.get(book.id) ?? 0;
		return book.unsavedAnnotationCount === actual ? book : {
			...book,
			unsavedAnnotationCount: actual
		};
	});
}
function mergeByUpdatedAt(existingList, incomingList) {
	const map = new Map(existingList.map((item) => [item.id, item]));
	for (const inc of incomingList) {
		const existing = map.get(inc.id);
		if (!existing || (inc.updatedAt ?? 0) >= (existing.updatedAt ?? 0)) map.set(inc.id, inc);
	}
	return Array.from(map.values());
}
/**
* Merges or replaces workspace state cleanly without losing study progress.
*/
function mergeVadeBackup(current, incoming, mode) {
	if (mode === "replace") {
		const existingById = new Map(current.books.map((b) => [b.id, b]));
		const existingByFileName = new Map(current.books.filter((b) => b.nativeSafUri).map((b) => [b.fileName.trim().toLowerCase(), b]));
		const preservedBooks = incoming.books.map((incBook) => {
			const localMatch = existingById.get(incBook.id) ?? existingByFileName.get(incBook.fileName.trim().toLowerCase());
			if (localMatch?.nativeSafUri) return {
				...incBook,
				nativeSafUri: localMatch.nativeSafUri,
				nativeSafWritable: localMatch.nativeSafWritable
			};
			return incBook;
		});
		const replacedAnnots = [...incoming.annotations];
		const replacedSpeechRules = sanitizeCustomPronunciationRules(incoming.speechCustomRules ?? []);
		const replacedNotebooks = [...incoming.studyNotebooks ?? []];
		const replacedFolders = [...incoming.studyNoteFolders ?? []];
		const replacedNotes = [...incoming.studyNotes ?? []];
		const replacedNoteMediaMeta = [...incoming.noteMediaMeta ?? []];
		return {
			books: reconcileBookUnsavedCounts(preservedBooks, replacedAnnots),
			annotations: replacedAnnots,
			cards: [...incoming.cards],
			logs: [...incoming.logs],
			...replacedNotebooks.length > 0 ? { studyNotebooks: replacedNotebooks } : {},
			...replacedFolders.length > 0 ? { studyNoteFolders: replacedFolders } : {},
			...replacedNotes.length > 0 ? { studyNotes: replacedNotes } : {},
			...replacedNoteMediaMeta.length > 0 ? { noteMediaMeta: replacedNoteMediaMeta } : {},
			noteMedia: incoming.noteMedia ? { ...incoming.noteMedia } : void 0,
			cardImages: incoming.cardImages ? { ...incoming.cardImages } : void 0,
			...replacedSpeechRules.length > 0 ? { speechCustomRules: replacedSpeechRules } : {}
		};
	}
	const booksMap = new Map(current.books.map((b) => [b.id, b]));
	for (const incBook of incoming.books) {
		const existing = booksMap.get(incBook.id);
		booksMap.set(incBook.id, existing ? mergeBookRecords(existing, incBook) : incBook);
	}
	const annMap = new Map(current.annotations.map((a) => [a.id, a]));
	for (const incAnn of incoming.annotations) {
		const existing = annMap.get(incAnn.id);
		if (!existing) annMap.set(incAnn.id, incAnn);
		else {
			const existingTs = existing.updatedAt ?? existing.createdAt;
			const incomingTs = incAnn.updatedAt ?? incAnn.createdAt;
			if (incomingTs > existingTs) annMap.set(incAnn.id, {
				...existing,
				...incAnn
			});
			else if (incomingTs === existingTs && !existing.noteText && incAnn.noteText) annMap.set(incAnn.id, {
				...existing,
				noteText: incAnn.noteText
			});
		}
	}
	const cardMap = new Map(current.cards.map((c) => [c.id, c]));
	for (const incCard of incoming.cards) {
		const existing = cardMap.get(incCard.id);
		if (!existing || (incCard.lastReviewedAt ?? 0) > (existing.lastReviewedAt ?? 0)) cardMap.set(incCard.id, incCard);
	}
	const logMap = new Map(current.logs.map((l) => [l.id, l]));
	for (const incLog of incoming.logs) if (!logMap.has(incLog.id)) logMap.set(incLog.id, incLog);
	const mergedNotebooks = mergeByUpdatedAt(current.studyNotebooks ?? [], incoming.studyNotebooks ?? []).sort((a, b) => a.createdAt - b.createdAt);
	const mergedFolders = mergeByUpdatedAt(current.studyNoteFolders ?? [], incoming.studyNoteFolders ?? []).sort((a, b) => a.name.localeCompare(b.name));
	const mergedNotes = mergeByUpdatedAt(current.studyNotes ?? [], incoming.studyNotes ?? []).sort((a, b) => b.updatedAt - a.updatedAt);
	const mergedImages = {
		...current.cardImages ?? {},
		...incoming.cardImages ?? {}
	};
	const noteMediaMetaMap = new Map((current.noteMediaMeta ?? []).map((m) => [m.id, m]));
	for (const inc of incoming.noteMediaMeta ?? []) {
		const existing = noteMediaMetaMap.get(inc.id);
		if (!existing || (inc.createdAt ?? 0) >= (existing.createdAt ?? 0)) noteMediaMetaMap.set(inc.id, inc);
	}
	const mergedNoteMediaMeta = Array.from(noteMediaMetaMap.values()).sort((a, b) => b.createdAt - a.createdAt);
	const mergedNoteMedia = {
		...current.noteMedia ?? {},
		...incoming.noteMedia ?? {}
	};
	const mergedAnnotations = Array.from(annMap.values());
	const mergedBooks = reconcileBookUnsavedCounts(Array.from(booksMap.values()).sort((a, b) => b.addedAt - a.addedAt), mergedAnnotations);
	const mergedSpeechRules = mergeCustomPronunciationLists(current.speechCustomRules ?? [], incoming.speechCustomRules ?? []);
	return {
		books: mergedBooks,
		annotations: mergedAnnotations,
		cards: Array.from(cardMap.values()).sort((a, b) => a.dueAt - b.dueAt),
		logs: Array.from(logMap.values()).sort((a, b) => b.completedAt - a.completedAt),
		...mergedNotebooks.length > 0 ? { studyNotebooks: mergedNotebooks } : {},
		...mergedFolders.length > 0 ? { studyNoteFolders: mergedFolders } : {},
		...mergedNotes.length > 0 ? { studyNotes: mergedNotes } : {},
		...mergedNoteMediaMeta.length > 0 ? { noteMediaMeta: mergedNoteMediaMeta } : {},
		...Object.keys(mergedNoteMedia).length > 0 ? { noteMedia: mergedNoteMedia } : {},
		...Object.keys(mergedImages).length > 0 ? { cardImages: mergedImages } : {},
		...mergedSpeechRules.length > 0 ? { speechCustomRules: mergedSpeechRules } : {}
	};
}
/**
* Serializes a compact Cross-Device Sync Package (reading progress, highlights, bookmarks,
* standalone study notes, and FSRS cards) stripped of device-specific Android SAF URIs
* and optionally without diagram blobs for ultra-fast transfer via AirDrop, Nearby Share,
* Syncthing, or Drive.
*/
function serializeLightweightSyncPackage(snapshot, nowMs = Date.now()) {
	return serializeVadeBackup({
		books: snapshot.books.map((book) => {
			const { nativeSafUri: _uri, nativeSafWritable: _writable, ...portable } = book;
			return portable;
		}),
		annotations: snapshot.annotations,
		cards: snapshot.cards,
		logs: snapshot.logs,
		studyNotebooks: snapshot.studyNotebooks,
		studyNoteFolders: snapshot.studyNoteFolders,
		studyNotes: snapshot.studyNotes,
		noteMediaMeta: snapshot.noteMediaMeta,
		noteMedia: snapshot.noteMedia,
		cardImages: snapshot.cardImages,
		speechCustomRules: snapshot.speechCustomRules
	}, nowMs);
}
export { saveSavedTextbookFolder as _, parseAndValidateVadeBackupInput as a, streamSerializeVadeBackupToSink as c, matchIndexBackupBooksToLibrary as d, parseIndexBackupInput as f, matchMissingBooksToDiscoveredPdfs as g, loadSavedTextbookFolder as h, parseAndValidateVadeBackup as i, buildRestoredIndexEntries as l, triggerWebBinaryDownload as m, formatBackupTimestampSlug as n, serializeLightweightSyncPackage as o, streamEncodeIndexBackupToSink as p, mergeVadeBackup as r, streamSerializeVadeBackupToGzipSink as s, buildVadeBackupPayload as t, estimateIndexBackupBytes as u };
