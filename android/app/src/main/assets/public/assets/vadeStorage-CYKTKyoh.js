import "./searchIndexEngine-Trvq3N8d.js";
// src/lib/storageHygiene.ts
/**
* Computes exactly what deleting a textbook will affect so the user can make an
* informed choice between keeping linked flashcards/diagrams or removing them too.
*/
function computeBookDeleteImpact(book, allAnnotations, allCards) {
	const annotationCount = allAnnotations.filter((a) => a.bookId === book.id).length;
	const bookmarkCount = book.bookmarks?.length ?? 0;
	const linkedCards = allCards.filter((c) => c.bookId === book.id);
	const otherCards = allCards.filter((c) => c.bookId !== book.id);
	const otherImageIds = new Set(otherCards.map((c) => c.imageBlobId).filter((id) => Boolean(id)));
	const exclusiveSet = /* @__PURE__ */ new Set();
	const sharedSet = /* @__PURE__ */ new Set();
	for (const card of linkedCards) {
		if (!card.imageBlobId) continue;
		if (otherImageIds.has(card.imageBlobId)) sharedSet.add(card.imageBlobId);
		else exclusiveSet.add(card.imageBlobId);
	}
	return {
		bookId: book.id,
		bookTitle: book.title,
		annotationCount,
		bookmarkCount,
		linkedCardCount: linkedCards.length,
		exclusiveImageBlobIds: Array.from(exclusiveSet),
		sharedImageBlobCount: sharedSet.size
	};
}
/**
* Identifies diagram image blobs stored in IndexedDB `card_images` that are no longer
* referenced by any StudyCard (orphans left behind by interrupted operations or legacy deletes).
*/
function findOrphanedCardImageIds(storedImageIds, cards) {
	const referenced = new Set(cards.map((c) => c.imageBlobId).filter((id) => Boolean(id)));
	return storedImageIds.filter((id) => !referenced.has(id));
}
/**
* Computes which books lack a local PDF file (neither an IndexedDB blob nor a valid Android SAF URI).
*/
function findMissingPdfBookIds(books, existingBlobBookIds, accessibleSafUris) {
	const missing = [];
	for (const book of books) {
		const hasBlob = existingBlobBookIds.has(book.id);
		const hasValidSaf = Boolean(book.nativeSafUri && (accessibleSafUris ? accessibleSafUris.has(book.nativeSafUri) : true));
		if (!hasBlob && !hasValidSaf) missing.push(book.id);
	}
	return missing;
}
/**
* Pure aggregation for the Storage Health & Hygiene diagnostics panel.
*/
function buildStorageHealthSummary(params) {
	const missingPdfBookIds = findMissingPdfBookIds(params.books, params.existingBlobBookIds, params.accessibleSafUris);
	const orphanedIds = findOrphanedCardImageIds(params.storedCardImages.map((img) => img.id), params.cards);
	const orphanSet = new Set(orphanedIds);
	const orphanedCardImageBytes = params.storedCardImages.filter((img) => orphanSet.has(img.id)).reduce((sum, img) => sum + img.sizeBytes, 0);
	const unsavedByBookMap = /* @__PURE__ */ new Map();
	for (const ann of params.annotations) if (ann.source === "vade" && !ann.syncedToPdf) unsavedByBookMap.set(ann.bookId, (unsavedByBookMap.get(ann.bookId) ?? 0) + 1);
	const bookTitleById = new Map(params.books.map((b) => [b.id, b.title]));
	const unsavedByBook = Array.from(unsavedByBookMap.entries()).map(([bookId, count]) => ({
		bookId,
		bookTitle: bookTitleById.get(bookId) ?? "Removed textbook",
		count
	})).sort((a, b) => b.count - a.count);
	const totalUnsavedAnnotations = unsavedByBook.reduce((sum, item) => sum + item.count, 0);
	const totalLibraryPages = params.books.reduce((sum, b) => sum + Math.max(0, b.totalPages), 0);
	const totalIndexedPages = params.books.reduce((sum, b) => sum + Math.min(b.totalPages, params.indexedPageCountsByBook[b.id] ?? 0), 0);
	const indexedPercent = totalLibraryPages > 0 ? Math.min(100, Math.round(totalIndexedPages / totalLibraryPages * 100)) : 0;
	const indexStatsByBook = {};
	let totalIndexBytes = 0;
	let legacyIndexedBooksCount = 0;
	const hasDeepIndexStats = params.indexStatsByBook !== void 0;
	for (const book of params.books) {
		const raw = params.indexStatsByBook?.[book.id];
		const total = raw?.total ?? params.indexedPageCountsByBook[book.id] ?? 0;
		const v2 = hasDeepIndexStats ? raw?.v2 ?? 0 : total;
		const legacy = hasDeepIndexStats ? raw?.legacy ?? Math.max(0, total - v2) : 0;
		const bytes = raw?.bytes ?? 0;
		indexStatsByBook[book.id] = {
			total,
			v2,
			legacy,
			bytes
		};
		totalIndexBytes += bytes;
		if (legacy > 0) legacyIndexedBooksCount++;
	}
	const usagePercent = typeof params.usageBytes === "number" && typeof params.quotaBytes === "number" && params.quotaBytes > 0 ? Math.min(100, Math.round(params.usageBytes / params.quotaBytes * 1e3) / 10) : void 0;
	return {
		persisted: params.persisted,
		usageBytes: params.usageBytes,
		quotaBytes: params.quotaBytes,
		usagePercent,
		totalBooks: params.books.length,
		totalPdfBlobs: params.existingBlobBookIds.size,
		missingPdfBookIds,
		totalAnnotations: params.annotations.length,
		totalUnsavedAnnotations,
		unsavedByBook,
		totalCards: params.cards.length,
		totalCardImageBlobs: params.storedCardImages.length,
		orphanedCardImageIds: orphanedIds,
		orphanedCardImageBytes,
		totalIndexedPages,
		totalLibraryPages,
		indexedPercent,
		indexStatsByBook,
		totalIndexBytes,
		legacyIndexedBooksCount,
		hasDeepStats: params.hasDeepStats ?? hasDeepIndexStats
	};
}
// src/lib/vadeStorage.ts
var VADE_DB_NAME = "vade_offline_library_v1";
var DB_NAME = VADE_DB_NAME;
var DB_VERSION = 5;
var STORE_BLOBS = "pdf_blobs";
var STORE_BOOKS = "books";
var STORE_ANNOTATIONS = "annotations";
var STORE_CARDS = "cards";
var STORE_LOGS = "logs";
var STORE_CARD_IMAGES = "card_images";
var STORE_PAGE_TEXT = "page_text_index";
var STORE_INVERTED_POSTINGS = "inverted_postings";
var STORE_INDEX_META = "index_meta";
var STORE_CONCEPT_FACTS = "concept_facts";
var STORE_STUDY_NOTEBOOKS = "study_notebooks";
var STORE_STUDY_NOTE_FOLDERS = "study_note_folders";
var STORE_STUDY_NOTES = "study_notes";
var dbPromise = null;
function openDb() {
	if (dbPromise) return dbPromise;
	dbPromise = new Promise((resolve, reject) => {
		const req = indexedDB.open(DB_NAME, DB_VERSION);
		req.onupgradeneeded = () => {
			const db = req.result;
			if (!db.objectStoreNames.contains(STORE_BLOBS)) db.createObjectStore(STORE_BLOBS);
			if (!db.objectStoreNames.contains(STORE_BOOKS)) db.createObjectStore(STORE_BOOKS, { keyPath: "id" });
			if (!db.objectStoreNames.contains(STORE_ANNOTATIONS)) db.createObjectStore(STORE_ANNOTATIONS, { keyPath: "id" }).createIndex("by_book", "bookId", { unique: false });
			if (!db.objectStoreNames.contains(STORE_CARDS)) db.createObjectStore(STORE_CARDS, { keyPath: "id" });
			if (!db.objectStoreNames.contains(STORE_LOGS)) db.createObjectStore(STORE_LOGS, { keyPath: "id" });
			if (!db.objectStoreNames.contains(STORE_CARD_IMAGES)) db.createObjectStore(STORE_CARD_IMAGES);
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
			if (!db.objectStoreNames.contains(STORE_STUDY_NOTEBOOKS)) db.createObjectStore(STORE_STUDY_NOTEBOOKS, { keyPath: "id" });
			if (!db.objectStoreNames.contains(STORE_STUDY_NOTE_FOLDERS)) db.createObjectStore(STORE_STUDY_NOTE_FOLDERS, { keyPath: "id" }).createIndex("by_notebook", "notebookId", { unique: false });
			if (!db.objectStoreNames.contains(STORE_STUDY_NOTES)) {
				const noteStore = db.createObjectStore(STORE_STUDY_NOTES, { keyPath: "id" });
				noteStore.createIndex("by_notebook", "notebookId", { unique: false });
				noteStore.createIndex("by_folder", "folderId", { unique: false });
				noteStore.createIndex("by_daily_date", "dailyDateIso", { unique: false });
			}
		};
		req.onsuccess = () => {
			const db = req.result;
			db.onversionchange = () => {
				db.close();
				dbPromise = null;
			};
			db.onclose = () => {
				dbPromise = null;
			};
			resolve(db);
		};
		req.onerror = () => {
			dbPromise = null;
			reject(req.error ?? /* @__PURE__ */ new Error("Failed to open offline IndexedDB database."));
		};
		req.onblocked = () => {
			dbPromise = null;
			reject(/* @__PURE__ */ new Error("Offline database upgrade is blocked by another open tab."));
		};
	});
	return dbPromise;
}
function txPromise(storeName, mode, fn) {
	return openDb().then((db) => new Promise((resolve, reject) => {
		let settled = false;
		let hasResult = false;
		let result;
		const fail = (err) => {
			if (settled) return;
			settled = true;
			reject(err ?? /* @__PURE__ */ new Error(`IndexedDB transaction failed on ${storeName}`));
		};
		const tx = db.transaction(storeName, mode);
		const req = fn(tx.objectStore(storeName));
		req.onsuccess = () => {
			hasResult = true;
			result = req.result;
			if (mode === "readonly" && !settled) {
				settled = true;
				resolve(result);
			}
		};
		req.onerror = () => fail(req.error);
		tx.oncomplete = () => {
			if (!settled) {
				settled = true;
				resolve(hasResult ? result : void 0);
			}
		};
		tx.onerror = () => fail(tx.error);
		tx.onabort = () => fail(tx.error ?? /* @__PURE__ */ new Error(`IndexedDB transaction aborted on ${storeName}`));
	}));
}
/**
* Requests persistent browser storage quota so Android Chrome / OnePlus
* does not evict large imported medical textbooks under storage pressure.
*/
async function requestPersistentStorage() {
	try {
		let persisted = false;
		if (navigator.storage?.persisted) {
			persisted = await navigator.storage.persisted();
			if (!persisted && navigator.storage.persist) persisted = await navigator.storage.persist();
		}
		const estimate = navigator.storage?.estimate ? await navigator.storage.estimate() : void 0;
		return {
			persisted,
			usageBytes: estimate?.usage,
			quotaBytes: estimate?.quota
		};
	} catch {
		return { persisted: false };
	}
}
async function savePdfBlob(bookId, blob) {
	await txPromise(STORE_BLOBS, "readwrite", (store) => store.put(blob, bookId));
}
async function getPdfBlob(bookId) {
	return txPromise(STORE_BLOBS, "readonly", (store) => store.get(bookId));
}
async function deletePdfBlob(bookId) {
	await txPromise(STORE_BLOBS, "readwrite", (store) => store.delete(bookId));
}
async function getExistingPdfBlobBookIds() {
	const keys = await txPromise(STORE_BLOBS, "readonly", (store) => store.getAllKeys());
	const out = /* @__PURE__ */ new Set();
	for (const key of keys) if (typeof key === "string") out.add(key);
	return out;
}
async function getAllBooks() {
	return (await txPromise(STORE_BOOKS, "readonly", (store) => store.getAll())).sort((a, b) => b.addedAt - a.addedAt);
}
async function saveBookMeta(book) {
	pendingBookMetaWrites.delete(book.id);
	const timer = pendingBookMetaTimers.get(book.id);
	if (timer !== void 0) {
		clearTimeout(timer);
		pendingBookMetaTimers.delete(book.id);
	}
	await txPromise(STORE_BOOKS, "readwrite", (store) => store.put(book));
}
var pendingBookMetaWrites = /* @__PURE__ */ new Map();
var pendingBookMetaTimers = /* @__PURE__ */ new Map();
/**
* Coalesces rapid `TextbookMeta` writes (e.g. visited-page turns while skimming)
* into a single IndexedDB transaction per `book.id`.
*/
function scheduleCoalescedBookSave(book, delayMs = 600) {
	pendingBookMetaWrites.set(book.id, book);
	const existingTimer = pendingBookMetaTimers.get(book.id);
	if (existingTimer !== void 0) clearTimeout(existingTimer);
	const timer = setTimeout(() => {
		pendingBookMetaTimers.delete(book.id);
		const latest = pendingBookMetaWrites.get(book.id);
		if (!latest) return;
		pendingBookMetaWrites.delete(book.id);
		txPromise(STORE_BOOKS, "readwrite", (store) => store.put(latest)).catch(() => {});
	}, Math.max(0, delayMs));
	pendingBookMetaTimers.set(book.id, timer);
}
function cancelCoalescedBookSave(bookId) {
	pendingBookMetaWrites.delete(bookId);
	const timer = pendingBookMetaTimers.get(bookId);
	if (timer !== void 0) {
		clearTimeout(timer);
		pendingBookMetaTimers.delete(bookId);
	}
}
async function flushCoalescedBookSaves(bookId) {
	const entries = [];
	if (bookId) {
		const timer = pendingBookMetaTimers.get(bookId);
		if (timer !== void 0) {
			clearTimeout(timer);
			pendingBookMetaTimers.delete(bookId);
		}
		const pending = pendingBookMetaWrites.get(bookId);
		if (pending) {
			pendingBookMetaWrites.delete(bookId);
			entries.push(pending);
		}
	} else {
		for (const timer of pendingBookMetaTimers.values()) clearTimeout(timer);
		pendingBookMetaTimers.clear();
		for (const pending of pendingBookMetaWrites.values()) entries.push(pending);
		pendingBookMetaWrites.clear();
	}
	if (entries.length === 0) return;
	const db = await openDb();
	await new Promise((resolve, reject) => {
		const tx = db.transaction(STORE_BOOKS, "readwrite");
		const store = tx.objectStore(STORE_BOOKS);
		for (const book of entries) store.put(book);
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Coalesced book save flush aborted"));
	});
}
async function deleteBookWithOptions(bookId, options) {
	cancelCoalescedBookSave(bookId);
	const db = await openDb();
	const deletedCardIds = [];
	const deletedImageIds = [];
	await new Promise((resolve, reject) => {
		const stores = options.deleteLinkedCards ? [
			STORE_BOOKS,
			STORE_BLOBS,
			STORE_ANNOTATIONS,
			STORE_PAGE_TEXT,
			STORE_CONCEPT_FACTS,
			STORE_CARDS,
			STORE_CARD_IMAGES
		] : [
			STORE_BOOKS,
			STORE_BLOBS,
			STORE_ANNOTATIONS,
			STORE_PAGE_TEXT,
			STORE_CONCEPT_FACTS
		];
		const tx = db.transaction(stores, "readwrite");
		tx.objectStore(STORE_BOOKS).delete(bookId);
		tx.objectStore(STORE_BLOBS).delete(bookId);
		const annCursorReq = tx.objectStore(STORE_ANNOTATIONS).index("by_book").openCursor(IDBKeyRange.only(bookId));
		annCursorReq.onsuccess = () => {
			const cursor = annCursorReq.result;
			if (cursor) {
				cursor.delete();
				cursor.continue();
			}
		};
		const pageCursorReq = tx.objectStore(STORE_PAGE_TEXT).index("by_book").openCursor(IDBKeyRange.only(bookId));
		pageCursorReq.onsuccess = () => {
			const cursor = pageCursorReq.result;
			if (cursor) {
				cursor.delete();
				cursor.continue();
			}
		};
		if (db.objectStoreNames.contains("concept_facts")) {
			const factCursorReq = tx.objectStore(STORE_CONCEPT_FACTS).index("by_book").openCursor(IDBKeyRange.only(bookId));
			factCursorReq.onsuccess = () => {
				const cursor = factCursorReq.result;
				if (cursor) {
					cursor.delete();
					cursor.continue();
				}
			};
		}
		if (options.deleteLinkedCards) {
			const cardStore = tx.objectStore(STORE_CARDS);
			const imgStore = tx.objectStore(STORE_CARD_IMAGES);
			const getAllReq = cardStore.getAll();
			getAllReq.onsuccess = () => {
				const allCards = getAllReq.result ?? [];
				const remainingCards = allCards.filter((c) => c.bookId !== bookId);
				const stillReferencedImages = new Set(remainingCards.map((c) => c.imageBlobId).filter((id) => Boolean(id)));
				const candidateImageIds = /* @__PURE__ */ new Set();
				for (const card of allCards) {
					if (card.bookId !== bookId) continue;
					cardStore.delete(card.id);
					deletedCardIds.push(card.id);
					if (card.imageBlobId && !stillReferencedImages.has(card.imageBlobId)) candidateImageIds.add(card.imageBlobId);
				}
				for (const imgId of candidateImageIds) {
					imgStore.delete(imgId);
					deletedImageIds.push(imgId);
				}
			};
		}
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Book deletion transaction aborted"));
	});
	return {
		deletedCardIds,
		deletedImageIds
	};
}
async function getAnnotationsForBook(bookId) {
	const db = await openDb();
	return new Promise((resolve, reject) => {
		const tx = db.transaction(STORE_ANNOTATIONS, "readonly");
		const req = tx.objectStore(STORE_ANNOTATIONS).index("by_book").getAll(IDBKeyRange.only(bookId));
		req.onsuccess = () => resolve(req.result);
		req.onerror = () => reject(req.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Annotation read aborted"));
	});
}
async function saveAnnotation(annotation) {
	await txPromise(STORE_ANNOTATIONS, "readwrite", (store) => store.put(annotation));
}
async function saveAnnotationsBatch(annotations) {
	if (annotations.length === 0) return;
	const db = await openDb();
	await new Promise((resolve, reject) => {
		const tx = db.transaction(STORE_ANNOTATIONS, "readwrite");
		const store = tx.objectStore(STORE_ANNOTATIONS);
		for (const ann of annotations) store.put(ann);
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Annotation batch save aborted"));
	});
}
async function deleteAnnotation(id) {
	await txPromise(STORE_ANNOTATIONS, "readwrite", (store) => store.delete(id));
}
async function saveCardImageBlob(imageBlobId, blob) {
	await txPromise(STORE_CARD_IMAGES, "readwrite", (store) => store.put(blob, imageBlobId));
}
async function getCardImageBlob(imageBlobId) {
	return txPromise(STORE_CARD_IMAGES, "readonly", (store) => store.get(imageBlobId));
}
async function getAllCardImageBlobs() {
	const db = await openDb();
	return new Promise((resolve, reject) => {
		const out = {};
		const tx = db.transaction(STORE_CARD_IMAGES, "readonly");
		const req = tx.objectStore(STORE_CARD_IMAGES).openCursor();
		req.onsuccess = () => {
			const cursor = req.result;
			if (cursor) {
				if (typeof cursor.key === "string" && cursor.value instanceof Blob) out[cursor.key] = cursor.value;
				cursor.continue();
			}
		};
		tx.oncomplete = () => resolve(out);
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Card image cursor aborted"));
	});
}
/**
* Key-only scan of `card_images` so routine startup/lifecycle diagnostics can count
* diagram blobs and detect orphans without deserializing multi-megabyte WebP blobs.
*/
async function getAllCardImageKeys() {
	const db = await openDb();
	return new Promise((resolve, reject) => {
		const keys = [];
		const tx = db.transaction(STORE_CARD_IMAGES, "readonly");
		const req = tx.objectStore(STORE_CARD_IMAGES).openKeyCursor();
		req.onsuccess = () => {
			const cursor = req.result;
			if (cursor) {
				keys.push(String(cursor.key));
				cursor.continue();
			}
		};
		tx.oncomplete = () => resolve(keys);
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Card image key scan aborted"));
	});
}
async function getAllCards() {
	return (await txPromise(STORE_CARDS, "readonly", (store) => store.getAll())).sort((a, b) => a.dueAt - b.dueAt);
}
async function saveCard(card) {
	await txPromise(STORE_CARDS, "readwrite", (store) => store.put(card));
}
async function saveCardsBatch(cards) {
	if (cards.length === 0) return;
	const db = await openDb();
	await new Promise((resolve, reject) => {
		const tx = db.transaction(STORE_CARDS, "readwrite");
		const store = tx.objectStore(STORE_CARDS);
		for (const card of cards) store.put(card);
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Card batch save aborted"));
	});
}
/**
* Deletes a StudyCard and removes its orphaned WebP diagram Blob from `card_images`
* only if no other card shares the same `imageBlobId` (safe for multi-card image occlusion).
*/
async function deleteCard(id) {
	const db = await openDb();
	await new Promise((resolve, reject) => {
		const tx = db.transaction([STORE_CARDS, STORE_CARD_IMAGES], "readwrite");
		const cardStore = tx.objectStore(STORE_CARDS);
		const imgStore = tx.objectStore(STORE_CARD_IMAGES);
		const getAllReq = cardStore.getAll();
		getAllReq.onsuccess = () => {
			const allCards = getAllReq.result ?? [];
			const target = allCards.find((c) => c.id === id);
			cardStore.delete(id);
			if (target?.imageBlobId) {
				if (!allCards.some((c) => c.id !== id && c.imageBlobId === target.imageBlobId)) imgStore.delete(target.imageBlobId);
			}
		};
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Card deletion aborted"));
	});
}
async function getAllLogs() {
	return (await txPromise(STORE_LOGS, "readonly", (store) => store.getAll())).sort((a, b) => b.completedAt - a.completedAt);
}
async function saveLog(log) {
	await txPromise(STORE_LOGS, "readwrite", (store) => store.put(log));
}
async function getAllAnnotations() {
	return (await txPromise(STORE_ANNOTATIONS, "readonly", (store) => store.getAll())).sort((a, b) => b.createdAt - a.createdAt);
}
/**
* Atomically writes a merged or replaced workspace snapshot (books, annotations, cards, logs,
* standalone study notebooks/folders/notes, and optional card image WebP blobs) into IndexedDB
* without touching local PDF binary blobs.
*/
async function restoreWorkspaceSnapshot(snapshot) {
	pendingStudyNoteWrites.clear();
	for (const timer of pendingStudyNoteTimers.values()) clearTimeout(timer);
	pendingStudyNoteTimers.clear();
	const db = await openDb();
	await new Promise((resolve, reject) => {
		const storeNames = [
			STORE_BOOKS,
			STORE_ANNOTATIONS,
			STORE_CARDS,
			STORE_LOGS,
			STORE_CARD_IMAGES,
			STORE_STUDY_NOTEBOOKS,
			STORE_STUDY_NOTE_FOLDERS,
			STORE_STUDY_NOTES
		];
		const tx = db.transaction(storeNames, "readwrite");
		const bookStore = tx.objectStore(STORE_BOOKS);
		bookStore.clear();
		for (const book of snapshot.books) bookStore.put(book);
		const annStore = tx.objectStore(STORE_ANNOTATIONS);
		annStore.clear();
		for (const ann of snapshot.annotations) annStore.put(ann);
		const cardStore = tx.objectStore(STORE_CARDS);
		cardStore.clear();
		for (const card of snapshot.cards) cardStore.put(card);
		const logStore = tx.objectStore(STORE_LOGS);
		logStore.clear();
		for (const log of snapshot.logs) logStore.put(log);
		const notebookStore = tx.objectStore(STORE_STUDY_NOTEBOOKS);
		notebookStore.clear();
		for (const nb of snapshot.studyNotebooks ?? []) notebookStore.put(nb);
		const folderStore = tx.objectStore(STORE_STUDY_NOTE_FOLDERS);
		folderStore.clear();
		for (const folder of snapshot.studyNoteFolders ?? []) folderStore.put(folder);
		const noteStore = tx.objectStore(STORE_STUDY_NOTES);
		noteStore.clear();
		for (const note of snapshot.studyNotes ?? []) noteStore.put(note);
		const imgStore = tx.objectStore(STORE_CARD_IMAGES);
		if (snapshot.replaceCardImages) imgStore.clear();
		if (snapshot.cardImageBlobs) for (const [id, blob] of Object.entries(snapshot.cardImageBlobs)) imgStore.put(blob, id);
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Workspace restore aborted"));
	});
}
var pendingStudyNoteWrites = /* @__PURE__ */ new Map();
var pendingStudyNoteTimers = /* @__PURE__ */ new Map();
async function getAllStudyNotebooks() {
	return (await txPromise(STORE_STUDY_NOTEBOOKS, "readonly", (store) => store.getAll())).sort((a, b) => a.createdAt - b.createdAt);
}
async function saveStudyNotebook(notebook) {
	await txPromise(STORE_STUDY_NOTEBOOKS, "readwrite", (store) => store.put(notebook));
}
async function saveStudyNotebooksBatch(notebooks) {
	if (notebooks.length === 0) return;
	const db = await openDb();
	await new Promise((resolve, reject) => {
		const tx = db.transaction(STORE_STUDY_NOTEBOOKS, "readwrite");
		const store = tx.objectStore(STORE_STUDY_NOTEBOOKS);
		for (const notebook of notebooks) store.put(notebook);
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Study notebooks batch save aborted"));
	});
}
async function deleteStudyNotebook(id) {
	await txPromise(STORE_STUDY_NOTEBOOKS, "readwrite", (store) => store.delete(id));
}
async function getAllStudyNoteFolders() {
	return (await txPromise(STORE_STUDY_NOTE_FOLDERS, "readonly", (store) => store.getAll())).sort((a, b) => a.name.localeCompare(b.name));
}
async function saveStudyNoteFolder(folder) {
	await txPromise(STORE_STUDY_NOTE_FOLDERS, "readwrite", (store) => store.put(folder));
}
async function saveStudyNoteFoldersBatch(folders) {
	if (folders.length === 0) return;
	const db = await openDb();
	await new Promise((resolve, reject) => {
		const tx = db.transaction(STORE_STUDY_NOTE_FOLDERS, "readwrite");
		const store = tx.objectStore(STORE_STUDY_NOTE_FOLDERS);
		for (const folder of folders) store.put(folder);
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Folder batch save aborted"));
	});
}
async function deleteStudyNoteFoldersBatch(folderIds) {
	if (folderIds.length === 0) return;
	const db = await openDb();
	await new Promise((resolve, reject) => {
		const tx = db.transaction(STORE_STUDY_NOTE_FOLDERS, "readwrite");
		const store = tx.objectStore(STORE_STUDY_NOTE_FOLDERS);
		for (const id of folderIds) store.delete(id);
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Folder batch delete aborted"));
	});
}
async function getAllStudyNotes() {
	return (await txPromise(STORE_STUDY_NOTES, "readonly", (store) => store.getAll())).sort((a, b) => b.updatedAt - a.updatedAt);
}
async function saveStudyNote(note) {
	pendingStudyNoteWrites.delete(note.id);
	const timer = pendingStudyNoteTimers.get(note.id);
	if (timer !== void 0) {
		clearTimeout(timer);
		pendingStudyNoteTimers.delete(note.id);
	}
	await txPromise(STORE_STUDY_NOTES, "readwrite", (store) => store.put(note));
}
async function saveStudyNotesBatch(notes) {
	if (notes.length === 0) return;
	for (const n of notes) {
		pendingStudyNoteWrites.delete(n.id);
		const timer = pendingStudyNoteTimers.get(n.id);
		if (timer !== void 0) {
			clearTimeout(timer);
			pendingStudyNoteTimers.delete(n.id);
		}
	}
	const db = await openDb();
	await new Promise((resolve, reject) => {
		const tx = db.transaction(STORE_STUDY_NOTES, "readwrite");
		const store = tx.objectStore(STORE_STUDY_NOTES);
		for (const note of notes) store.put(note);
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Study notes batch save aborted"));
	});
}
function scheduleCoalescedStudyNoteSave(note, delayMs = 450) {
	pendingStudyNoteWrites.set(note.id, note);
	const existingTimer = pendingStudyNoteTimers.get(note.id);
	if (existingTimer !== void 0) clearTimeout(existingTimer);
	const timer = setTimeout(() => {
		pendingStudyNoteTimers.delete(note.id);
		const latest = pendingStudyNoteWrites.get(note.id);
		if (!latest) return;
		pendingStudyNoteWrites.delete(note.id);
		txPromise(STORE_STUDY_NOTES, "readwrite", (store) => store.put(latest)).catch(() => {});
	}, Math.max(0, delayMs));
	pendingStudyNoteTimers.set(note.id, timer);
}
function cancelCoalescedStudyNoteSave(noteId) {
	pendingStudyNoteWrites.delete(noteId);
	const timer = pendingStudyNoteTimers.get(noteId);
	if (timer !== void 0) {
		clearTimeout(timer);
		pendingStudyNoteTimers.delete(noteId);
	}
}
async function flushCoalescedStudyNoteSaves(noteId) {
	const entries = [];
	if (noteId) {
		const timer = pendingStudyNoteTimers.get(noteId);
		if (timer !== void 0) {
			clearTimeout(timer);
			pendingStudyNoteTimers.delete(noteId);
		}
		const pending = pendingStudyNoteWrites.get(noteId);
		if (pending) {
			pendingStudyNoteWrites.delete(noteId);
			entries.push(pending);
		}
	} else {
		for (const timer of pendingStudyNoteTimers.values()) clearTimeout(timer);
		pendingStudyNoteTimers.clear();
		for (const pending of pendingStudyNoteWrites.values()) entries.push(pending);
		pendingStudyNoteWrites.clear();
	}
	if (entries.length === 0) return;
	const db = await openDb();
	await new Promise((resolve, reject) => {
		const tx = db.transaction(STORE_STUDY_NOTES, "readwrite");
		const store = tx.objectStore(STORE_STUDY_NOTES);
		for (const note of entries) store.put(note);
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Coalesced study note save flush aborted"));
	});
}
async function deleteStudyNote(id) {
	cancelCoalescedStudyNoteSave(id);
	await txPromise(STORE_STUDY_NOTES, "readwrite", (store) => store.delete(id));
}
async function savePageTextEntries(entries) {
	if (entries.length === 0) return;
	const db = await openDb();
	await new Promise((resolve, reject) => {
		const tx = db.transaction(STORE_PAGE_TEXT, "readwrite");
		const store = tx.objectStore(STORE_PAGE_TEXT);
		for (const entry of entries) store.put(entry);
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Page text index save aborted"));
	});
}
async function savePageTextEntriesChunked(entries, chunkSize = 400, onProgress) {
	if (entries.length === 0) return;
	const step = Math.max(50, chunkSize);
	let saved = 0;
	for (let i = 0; i < entries.length; i += step) {
		const slice = entries.slice(i, i + step);
		await savePageTextEntries(slice);
		saved += slice.length;
		onProgress?.(saved, entries.length);
		if (i + step < entries.length) await new Promise((r) => setTimeout(r, 0));
	}
}
async function getIndexedPageEntry(bookId, pageNumber) {
	const id = `${bookId}::${pageNumber}`;
	return txPromise(STORE_PAGE_TEXT, "readonly", (store) => store.get(id));
}
async function getIndexedPagesForBook(bookId) {
	const db = await openDb();
	return new Promise((resolve, reject) => {
		const tx = db.transaction(STORE_PAGE_TEXT, "readonly");
		const store = tx.objectStore(STORE_PAGE_TEXT);
		const req = store.index("by_book").getAll(IDBKeyRange.only(bookId));
		req.onsuccess = () => {
			const byIndex = req.result ?? [];
			if (byIndex.length > 0) {
				resolve(byIndex);
				return;
			}
			const keyReq = store.getAll(IDBKeyRange.bound(`${bookId}::`, `${bookId}::\uffff`));
			keyReq.onsuccess = () => resolve(keyReq.result ?? []);
			keyReq.onerror = () => resolve([]);
		};
		req.onerror = () => reject(req.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Page text index read aborted"));
	});
}
async function getBookIndexStatsByBook() {
	const db = await openDb();
	return new Promise((resolve, reject) => {
		const stats = {};
		const tx = db.transaction(STORE_PAGE_TEXT, "readonly");
		const req = tx.objectStore(STORE_PAGE_TEXT).openCursor();
		req.onsuccess = () => {
			const cursor = req.result;
			if (cursor) {
				const entry = cursor.value;
				if (entry && entry.bookId) {
					const cur = stats[entry.bookId] ?? {
						total: 0,
						v2: 0,
						legacy: 0,
						bytes: 0
					};
					cur.total += 1;
					if ((entry.indexVersion ?? 1) >= 2) cur.v2 += 1;
					else cur.legacy += 1;
					cur.bytes += (entry.text?.length ?? 0) + 28;
					stats[entry.bookId] = cur;
				}
				cursor.continue();
			}
		};
		tx.oncomplete = () => resolve(stats);
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Page text stats scan aborted"));
	});
}
async function getAllIndexedPageCountsByBook() {
	const db = await openDb();
	return new Promise((resolve, reject) => {
		const counts = {};
		const tx = db.transaction(STORE_PAGE_TEXT, "readonly");
		const req = tx.objectStore(STORE_PAGE_TEXT).index("by_book").openKeyCursor();
		req.onsuccess = () => {
			const cursor = req.result;
			if (cursor) {
				const bookId = String(cursor.key);
				counts[bookId] = (counts[bookId] ?? 0) + 1;
				cursor.continue();
			}
		};
		tx.oncomplete = () => resolve(counts);
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Page text count aborted"));
	});
}
/**
* Scans ONLY primary keys (`${bookId}::${pageNumber}`) via openKeyCursor() without
* reading any page text strings into memory — safe for 30,000+ indexed pages on mobile.
*/
async function getIndexedPageNumbersByBook() {
	const db = await openDb();
	return new Promise((resolve, reject) => {
		const byBook = {};
		const tx = db.transaction(STORE_PAGE_TEXT, "readonly");
		const req = tx.objectStore(STORE_PAGE_TEXT).openKeyCursor();
		req.onsuccess = () => {
			const cursor = req.result;
			if (cursor) {
				const key = String(cursor.key);
				const sepIdx = key.lastIndexOf("::");
				if (sepIdx > 0) {
					const bookId = key.slice(0, sepIdx);
					const pageNum = Number(key.slice(sepIdx + 2));
					if (Number.isInteger(pageNum) && pageNum >= 1) {
						let set = byBook[bookId];
						if (!set) {
							set = /* @__PURE__ */ new Set();
							byBook[bookId] = set;
						}
						set.add(pageNum);
					}
				}
				cursor.continue();
			}
		};
		tx.oncomplete = () => resolve(byBook);
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Indexed page number scan aborted"));
	});
}
async function deletePageTextIndexForBook(bookId) {
	const db = await openDb();
	await new Promise((resolve, reject) => {
		const tx = db.transaction(STORE_PAGE_TEXT, "readwrite");
		const req = tx.objectStore(STORE_PAGE_TEXT).index("by_book").openCursor(IDBKeyRange.only(bookId));
		req.onsuccess = () => {
			const cursor = req.result;
			if (cursor) {
				cursor.delete();
				cursor.continue();
			}
		};
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Page text index deletion aborted"));
	});
}
async function clearAllPageTextIndexes() {
	await txPromise(STORE_PAGE_TEXT, "readwrite", (store) => store.clear());
}
/**
* Deletes any diagram image blobs in `card_images` that are no longer referenced by any StudyCard.
*/
async function purgeOrphanedCardImages() {
	const [cards, imageKeys] = await Promise.all([getAllCards(), getAllCardImageKeys()]);
	const orphanIds = findOrphanedCardImageIds(imageKeys, cards);
	if (orphanIds.length === 0) return {
		purgedCount: 0,
		freedBytes: 0
	};
	let freedBytes = 0;
	const db = await openDb();
	await new Promise((resolve, reject) => {
		const tx = db.transaction(STORE_CARD_IMAGES, "readwrite");
		const store = tx.objectStore(STORE_CARD_IMAGES);
		for (const id of orphanIds) {
			const getReq = store.get(id);
			getReq.onsuccess = () => {
				const val = getReq.result;
				if (val instanceof Blob) freedBytes += val.size;
				store.delete(id);
			};
		}
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Orphaned image cleanup aborted"));
	});
	return {
		purgedCount: orphanIds.length,
		freedBytes
	};
}
/**
* Computes offline Storage Health & Hygiene diagnostics.
* - Default (`deep: false`): key-only IndexedDB cursors (`getAllIndexedPageCountsByBook`,
*   `getAllCardImageKeys`) so startup, imports, indexing batches, and live scans never
*   deserialize tens of megabytes of stored page text or diagram image blobs.
* - Deep (`deep: true`): reserved for the Storage Health tab inside BackupRestoreModal,
*   computing exact v2/legacy page counts, raw index byte size, and orphaned diagram blob bytes.
*/
async function getStorageHealthDiagnostics(accessibleSafUris, options) {
	const deep = Boolean(options?.deep);
	const preloaded = options?.preloaded;
	if (!deep) {
		const [storage, books, existingBlobBookIds, annotations, cards, imageKeys, indexedCounts] = await Promise.all([
			preloaded?.storage ? Promise.resolve(preloaded.storage) : requestPersistentStorage(),
			preloaded?.books ? Promise.resolve(preloaded.books) : getAllBooks(),
			getExistingPdfBlobBookIds(),
			preloaded?.annotations ? Promise.resolve(preloaded.annotations) : getAllAnnotations(),
			preloaded?.cards ? Promise.resolve(preloaded.cards) : getAllCards(),
			getAllCardImageKeys(),
			getAllIndexedPageCountsByBook()
		]);
		const storedCardImages = imageKeys.map((id) => ({
			id,
			sizeBytes: 0
		}));
		return buildStorageHealthSummary({
			persisted: storage.persisted,
			usageBytes: storage.usageBytes,
			quotaBytes: storage.quotaBytes,
			books,
			existingBlobBookIds,
			accessibleSafUris,
			annotations,
			cards,
			storedCardImages,
			indexedPageCountsByBook: indexedCounts,
			hasDeepStats: false
		});
	}
	const [storage, books, existingBlobBookIds, annotations, cards, blobsMap, indexedCounts, indexStatsByBook] = await Promise.all([
		requestPersistentStorage(),
		getAllBooks(),
		getExistingPdfBlobBookIds(),
		getAllAnnotations(),
		getAllCards(),
		getAllCardImageBlobs(),
		getAllIndexedPageCountsByBook(),
		getBookIndexStatsByBook()
	]);
	const storedCardImages = Object.entries(blobsMap).map(([id, blob]) => ({
		id,
		sizeBytes: blob.size
	}));
	return buildStorageHealthSummary({
		persisted: storage.persisted,
		usageBytes: storage.usageBytes,
		quotaBytes: storage.quotaBytes,
		books,
		existingBlobBookIds,
		accessibleSafUris,
		annotations,
		cards,
		storedCardImages,
		indexedPageCountsByBook: indexedCounts,
		indexStatsByBook,
		hasDeepStats: true
	});
}
export { scheduleCoalescedStudyNoteSave as $, getIndexedPagesForBook as A, saveCardImageBlob as B, getAllStudyNoteFolders as C, getCardImageBlob as D, getAnnotationsForBook as E, restoreWorkspaceSnapshot as F, savePdfBlob as G, saveLog as H, saveAnnotation as I, saveStudyNoteFoldersBatch as J, saveStudyNote as K, saveAnnotationsBatch as L, getStorageHealthDiagnostics as M, purgeOrphanedCardImages as N, getIndexedPageEntry as O, requestPersistentStorage as P, scheduleCoalescedBookSave as Q, saveBookMeta as R, getAllLogs as S, getAllStudyNotes as T, savePageTextEntries as U, saveCardsBatch as V, savePageTextEntriesChunked as W, saveStudyNotebooksBatch as X, saveStudyNotebook as Y, saveStudyNotesBatch as Z, getAllAnnotations as _, VADE_DB_NAME as a, getAllCards as b, deleteBookWithOptions as c, deletePdfBlob as d, computeBookDeleteImpact as et, deleteStudyNote as f, flushCoalescedStudyNoteSaves as g, flushCoalescedBookSaves as h, STORE_PAGE_TEXT as i, getPdfBlob as j, getIndexedPageNumbersByBook as k, deleteCard as l, deleteStudyNotebook as m, STORE_INDEX_META as n, clearAllPageTextIndexes as o, deleteStudyNoteFoldersBatch as p, saveStudyNoteFolder as q, STORE_INVERTED_POSTINGS as r, deleteAnnotation as s, STORE_CONCEPT_FACTS as t, deletePageTextIndexForBook as u, getAllBooks as v, getAllStudyNotebooks as w, getAllIndexedPageCountsByBook as x, getAllCardImageBlobs as y, saveCard as z };
