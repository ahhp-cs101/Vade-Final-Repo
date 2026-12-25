import { i as parseAndValidateVadeBackup, o as serializeLightweightSyncPackage, r as mergeVadeBackup, t as buildVadeBackupPayload } from "./backupRestore-Bzgo8sJH.js";
// src/lib/syncProvider.ts
/**
* Cross-Device Incremental Sync Engine (WebDAV + Sync Folder Manifest).
*
* Uses deterministic updatedAt timestamps + SHA-style FNV-1a checksums to sync
* Vade lightweight payloads (annotations, flashcards, study notes, logs, book metadata)
* incrementally without bundling gigabytes of PDF binaries.
*/
var SYNC_CONFIG_STORAGE_KEY = "vade_sync_provider_config_v1";
var DEFAULT_SYNC_CONFIG = {
	mode: "none",
	endpointUrl: "",
	username: "",
	password: "",
	rememberCredentials: false,
	conflictStrategy: "prefer_newest"
};
function sanitizeConflictStrategy(raw) {
	if (raw === "prefer_local" || raw === "prefer_remote") return raw;
	return "prefer_newest";
}
function loadSyncProviderConfig() {
	try {
		const raw = localStorage.getItem(SYNC_CONFIG_STORAGE_KEY);
		if (!raw) return { ...DEFAULT_SYNC_CONFIG };
		const parsed = JSON.parse(raw);
		return {
			mode: parsed.mode === "webdav" ? "webdav" : "none",
			endpointUrl: typeof parsed.endpointUrl === "string" ? parsed.endpointUrl.trim() : "",
			username: typeof parsed.username === "string" ? parsed.username : "",
			password: parsed.rememberCredentials && typeof parsed.password === "string" ? parsed.password : "",
			rememberCredentials: Boolean(parsed.rememberCredentials),
			conflictStrategy: sanitizeConflictStrategy(parsed.conflictStrategy),
			lastSyncedAt: typeof parsed.lastSyncedAt === "number" ? parsed.lastSyncedAt : void 0,
			lastSyncChecksum: typeof parsed.lastSyncChecksum === "string" ? parsed.lastSyncChecksum : void 0,
			lastSyncError: typeof parsed.lastSyncError === "string" ? parsed.lastSyncError : void 0
		};
	} catch {
		return { ...DEFAULT_SYNC_CONFIG };
	}
}
function saveSyncProviderConfig(config) {
	const sanitized = {
		...config,
		endpointUrl: config.endpointUrl.trim(),
		password: config.rememberCredentials ? config.password : "",
		conflictStrategy: sanitizeConflictStrategy(config.conflictStrategy)
	};
	try {
		localStorage.setItem(SYNC_CONFIG_STORAGE_KEY, JSON.stringify(sanitized));
	} catch {}
	return sanitized;
}
var SYNC_TOMBSTONES_KEY = "vade_sync_tombstones_v1";
var TOMBSTONE_TTL_MS = 7776e6;
function loadSyncTombstones(now = Date.now()) {
	try {
		const raw = localStorage.getItem(SYNC_TOMBSTONES_KEY);
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		if (!Array.isArray(parsed)) return [];
		return parsed.filter((t) => Boolean(t) && typeof t === "object" && typeof t.entityType === "string" && typeof t.id === "string" && typeof t.deletedAt === "number" && now - t.deletedAt <= TOMBSTONE_TTL_MS);
	} catch {
		return [];
	}
}
function recordSyncTombstone(entityType, id, deletedAt = Date.now()) {
	const next = [...loadSyncTombstones(deletedAt).filter((t) => !(t.entityType === entityType && t.id === id)), {
		entityType,
		id,
		deletedAt
	}];
	try {
		localStorage.setItem(SYNC_TOMBSTONES_KEY, JSON.stringify(next));
	} catch {}
	return next;
}
function summarizeEntityPreview(item) {
	if (!item || typeof item !== "object") return "";
	const obj = item;
	const candidates = [
		obj.content,
		obj.noteText,
		obj.selectedText,
		obj.front,
		obj.back,
		obj.title,
		obj.name
	];
	for (const val of candidates) if (typeof val === "string" && val.trim().length > 0) return val.replace(/\s+/g, " ").trim().slice(0, 180);
	return "";
}
/**
* Applies a single user-selected conflict resolution ('local' | 'remote') to a merged
* backup payload so side-by-side picker edits update the workspace cleanly without data loss.
*/
function applyConflictResolution(payload, conflict, choice, resolvedAt = Date.now()) {
	const snapshot = choice === "local" ? conflict.localSnapshot : conflict.remoteSnapshot;
	if (!snapshot || typeof snapshot !== "object") return payload;
	const nextTs = Math.max(resolvedAt, conflict.localUpdatedAt, conflict.remoteUpdatedAt);
	const localBookFields = conflict.entityType === "book" && conflict.localSnapshot && typeof conflict.localSnapshot === "object" ? {
		nativeSafUri: conflict.localSnapshot.nativeSafUri,
		nativeSafWritable: conflict.localSnapshot.nativeSafWritable
	} : null;
	const stamped = {
		...snapshot,
		...localBookFields && localBookFields.nativeSafUri ? {
			nativeSafUri: localBookFields.nativeSafUri,
			nativeSafWritable: localBookFields.nativeSafWritable
		} : {},
		...conflict.entityType === "book" ? { lastOpenedAt: nextTs } : conflict.entityType === "card" ? { lastReviewedAt: nextTs } : conflict.entityType === "log" ? { completedAt: nextTs } : { updatedAt: nextTs }
	};
	const replaceById = (list) => {
		if (!list || list.length === 0) return [stamped];
		if (!list.some((item) => item.id === conflict.id)) return [...list, stamped];
		return list.map((item) => item.id === conflict.id ? stamped : item);
	};
	switch (conflict.entityType) {
		case "book": return buildVadeBackupPayload({
			...payload,
			books: replaceById(payload.books)
		});
		case "annotation": return buildVadeBackupPayload({
			...payload,
			annotations: replaceById(payload.annotations)
		});
		case "card": return buildVadeBackupPayload({
			...payload,
			cards: replaceById(payload.cards)
		});
		case "log": return buildVadeBackupPayload({
			...payload,
			logs: replaceById(payload.logs)
		});
		case "notebook": return buildVadeBackupPayload({
			...payload,
			studyNotebooks: replaceById(payload.studyNotebooks)
		});
		case "folder": return buildVadeBackupPayload({
			...payload,
			studyNoteFolders: replaceById(payload.studyNoteFolders)
		});
		case "note": return buildVadeBackupPayload({
			...payload,
			studyNotes: replaceById(payload.studyNotes)
		});
	}
}
function getOrCreateDeviceId() {
	const key = "vade_sync_device_id";
	try {
		const existing = localStorage.getItem(key);
		if (existing) return existing;
		const created = `dev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
		localStorage.setItem(key, created);
		return created;
	} catch {
		return "dev_local";
	}
}
/**
* Computes a fast deterministic 64-bit hex digest (dual FNV-1a) for sync diffing.
*/
function computeSyncChecksum(payloadText) {
	let h1 = 0x811c9dc5;
	let h2 = 0x9e3779b1;
	for (let i = 0; i < payloadText.length; i++) {
		const c = payloadText.charCodeAt(i);
		h1 ^= c;
		h1 = Math.imul(h1, 16777619);
		h2 ^= c ^ i & 255;
		h2 = Math.imul(h2, 0x85ebca6b);
	}
	return `${(h1 >>> 0).toString(16).padStart(8, "0")}${(h2 >>> 0).toString(16).padStart(8, "0")}`;
}
function buildSyncManifest(payload, serializedJson) {
	return {
		version: 1,
		deviceId: getOrCreateDeviceId(),
		updatedAt: Date.now(),
		checksum: computeSyncChecksum(serializedJson),
		counts: {
			books: payload.books.length,
			annotations: payload.annotations.length,
			cards: payload.cards.length,
			logs: payload.logs.length,
			studyNotes: payload.studyNotes?.length ?? 0
		}
	};
}
function buildAuthHeaders(config) {
	const headers = {};
	if (config.username.trim() || config.password) {
		const raw = `${config.username}:${config.password}`;
		headers.Authorization = `Basic ${typeof btoa === "function" ? btoa(unescape(encodeURIComponent(raw))) : Buffer.from(raw, "utf8").toString("base64")}`;
	}
	return headers;
}
function validateSyncEndpointUrl(rawUrl) {
	const trimmed = rawUrl.trim();
	if (!trimmed) throw new Error("Enter a valid HTTPS WebDAV URL (for example, your Nextcloud or Syncthing folder URL).");
	let parsed;
	try {
		parsed = new URL(trimmed);
	} catch {
		throw new Error("Sync endpoint must be a valid URL starting with https:// or http://localhost.");
	}
	const isLocal = parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
	if (parsed.protocol !== "https:" && !(parsed.protocol === "http:" && isLocal)) throw new Error("For security, remote WebDAV sync endpoints must use HTTPS.");
	return parsed.toString().replace(/\/+$/, "");
}
function stableEntitySignature(item) {
	try {
		if (!item || typeof item !== "object") return String(item);
		const obj = item;
		const sorted = {};
		for (const key of Object.keys(obj).sort()) {
			if (key === "nativeSafUri" || key === "nativeSafWritable" || key === "unsavedAnnotationCount") continue;
			sorted[key] = obj[key];
		}
		return JSON.stringify(sorted);
	} catch {
		return "";
	}
}
function mergeEntityCollection(opts) {
	const { entityType, localItems, remoteItems, getTimestamp, getLabel, strategy, lastSyncedAt, tombstones, preserveLocalFields, summary } = opts;
	const tombstoneById = /* @__PURE__ */ new Map();
	if (tombstones) {
		for (const t of tombstones) if (t.entityType === entityType) tombstoneById.set(t.id, Math.max(tombstoneById.get(t.id) ?? 0, t.deletedAt));
	}
	const map = new Map(localItems.map((item) => [item.id, item]));
	for (const remoteItem of remoteItems) {
		const remoteTs = getTimestamp(remoteItem);
		const deletedAt = tombstoneById.get(remoteItem.id);
		if (typeof deletedAt === "number" && deletedAt >= remoteTs && !map.has(remoteItem.id)) {
			summary.unchangedCount += 1;
			continue;
		}
		const localItem = map.get(remoteItem.id);
		if (!localItem) {
			map.set(remoteItem.id, remoteItem);
			summary.addedCount += 1;
			continue;
		}
		if (stableEntitySignature(localItem) === stableEntitySignature(remoteItem)) {
			summary.unchangedCount += 1;
			continue;
		}
		const localTs = getTimestamp(localItem);
		let winnerSide;
		if (strategy === "prefer_local") winnerSide = "local";
		else if (strategy === "prefer_remote") winnerSide = "remote";
		else winnerSide = remoteTs >= localTs ? "remote" : "local";
		if (typeof lastSyncedAt === "number" && lastSyncedAt > 0 && localTs > lastSyncedAt && remoteTs > lastSyncedAt || localTs === remoteTs) summary.conflicts.push({
			entityType,
			id: remoteItem.id,
			label: getLabel(winnerSide === "remote" ? remoteItem : localItem),
			localUpdatedAt: localTs,
			remoteUpdatedAt: remoteTs,
			resolution: winnerSide,
			localPreview: summarizeEntityPreview(localItem),
			remotePreview: summarizeEntityPreview(remoteItem),
			localSnapshot: localItem,
			remoteSnapshot: remoteItem
		});
		const chosen = winnerSide === "remote" ? remoteItem : localItem;
		map.set(remoteItem.id, preserveLocalFields ? preserveLocalFields(localItem, chosen) : chosen);
		if (winnerSide === "remote") summary.updatedCount += 1;
		else summary.unchangedCount += 1;
	}
	return Array.from(map.values());
}
/**
* Performs a deterministic, per-entity sync merge across notes, folders, notebooks,
* highlights/annotations, flashcards, reading logs, and textbook metadata without
* overwriting non-conflicting edits from either device.
*/
function mergeVadePayloadsWithConflicts(local, remote, strategy = "prefer_newest", lastSyncedAt, tombstones) {
	const summary = {
		addedCount: 0,
		updatedCount: 0,
		unchangedCount: 0,
		conflictCount: 0,
		conflicts: []
	};
	const activeTombstones = tombstones ?? loadSyncTombstones();
	const baseMerged = mergeVadeBackup(local, remote, "merge");
	const books = mergeEntityCollection({
		entityType: "book",
		localItems: local.books,
		remoteItems: remote.books,
		getTimestamp: (b) => b.lastOpenedAt ?? b.addedAt ?? 0,
		getLabel: (b) => b.title || b.fileName || b.id,
		strategy,
		lastSyncedAt,
		tombstones: activeTombstones,
		preserveLocalFields: (localBook, winner) => localBook.nativeSafUri ? {
			...winner,
			nativeSafUri: localBook.nativeSafUri,
			nativeSafWritable: localBook.nativeSafWritable
		} : winner,
		summary
	});
	const annotations = mergeEntityCollection({
		entityType: "annotation",
		localItems: local.annotations,
		remoteItems: remote.annotations,
		getTimestamp: (a) => a.updatedAt ?? a.createdAt ?? 0,
		getLabel: (a) => (a.noteText || a.selectedText || `Page ${a.pageNumber}`).slice(0, 60),
		strategy,
		lastSyncedAt,
		tombstones: activeTombstones,
		summary
	});
	const cards = mergeEntityCollection({
		entityType: "card",
		localItems: local.cards,
		remoteItems: remote.cards,
		getTimestamp: (c) => c.lastReviewedAt ?? c.createdAt ?? 0,
		getLabel: (c) => (c.front || c.id).slice(0, 60),
		strategy,
		lastSyncedAt,
		tombstones: activeTombstones,
		summary
	});
	const logs = mergeEntityCollection({
		entityType: "log",
		localItems: local.logs,
		remoteItems: remote.logs,
		getTimestamp: (l) => l.completedAt ?? 0,
		getLabel: (l) => `${l.topicTitle || l.bookTitle} (${l.pageRange})`,
		strategy,
		lastSyncedAt,
		tombstones: activeTombstones,
		summary
	});
	const studyNotebooks = mergeEntityCollection({
		entityType: "notebook",
		localItems: local.studyNotebooks ?? [],
		remoteItems: remote.studyNotebooks ?? [],
		getTimestamp: (nb) => nb.updatedAt ?? nb.createdAt ?? 0,
		getLabel: (nb) => nb.name || nb.id,
		strategy,
		lastSyncedAt,
		tombstones: activeTombstones,
		summary
	});
	const studyNoteFolders = mergeEntityCollection({
		entityType: "folder",
		localItems: local.studyNoteFolders ?? [],
		remoteItems: remote.studyNoteFolders ?? [],
		getTimestamp: (f) => f.updatedAt ?? f.createdAt ?? 0,
		getLabel: (f) => f.name || f.id,
		strategy,
		lastSyncedAt,
		tombstones: activeTombstones,
		summary
	});
	const studyNotes = mergeEntityCollection({
		entityType: "note",
		localItems: local.studyNotes ?? [],
		remoteItems: remote.studyNotes ?? [],
		getTimestamp: (n) => n.updatedAt ?? n.createdAt ?? 0,
		getLabel: (n) => n.title || n.id,
		strategy,
		lastSyncedAt,
		tombstones: activeTombstones,
		summary
	});
	summary.conflictCount = summary.conflicts.length;
	return {
		merged: buildVadeBackupPayload({
			...baseMerged,
			books,
			annotations,
			cards,
			logs,
			studyNotebooks,
			studyNoteFolders,
			studyNotes
		}),
		summary
	};
}
/**
* Pushes a resolved workspace snapshot directly to the configured WebDAV endpoint so
* manual conflict-picker overrides propagate immediately to other devices.
*/
async function pushWebDavSnapshot(config, payload, fetchImpl = fetch) {
	try {
		const baseUrl = validateSyncEndpointUrl(config.endpointUrl);
		const headers = buildAuthHeaders(config);
		const dataUrl = `${baseUrl}/vade-sync.json`;
		const manifestUrl = `${baseUrl}/vade-sync-manifest.json`;
		const outgoingJson = serializeLightweightSyncPackage(payload);
		const outgoingManifest = buildSyncManifest(payload, outgoingJson);
		const putDataRes = await fetchImpl(dataUrl, {
			method: "PUT",
			headers: {
				...headers,
				"Content-Type": "application/json"
			},
			body: outgoingJson
		});
		if (!putDataRes.ok) return {
			ok: false,
			message: `Saved locally, but could not upload resolved changes (HTTP ${putDataRes.status}).`
		};
		await fetchImpl(manifestUrl, {
			method: "PUT",
			headers: {
				...headers,
				"Content-Type": "application/json"
			},
			body: JSON.stringify(outgoingManifest)
		}).catch(() => void 0);
		return {
			ok: true,
			checksum: outgoingManifest.checksum,
			syncedAt: outgoingManifest.updatedAt,
			message: "Uploaded resolved conflicts to WebDAV."
		};
	} catch (err) {
		return {
			ok: false,
			message: err instanceof Error ? `Saved locally, upload failed: ${err.message}` : "Saved locally, but could not upload resolved conflicts."
		};
	}
}
/**
* Performs an incremental pull -> checksum compare -> per-entity timestamp merge -> push cycle
* against a user-configured WebDAV endpoint (`vade-sync.json` + `vade-sync-manifest.json`).
*/
async function runWebDavIncrementalSync(config, localPayload, fetchImpl = fetch) {
	try {
		const baseUrl = validateSyncEndpointUrl(config.endpointUrl);
		const headers = buildAuthHeaders(config);
		const dataUrl = `${baseUrl}/vade-sync.json`;
		const manifestUrl = `${baseUrl}/vade-sync-manifest.json`;
		const strategy = sanitizeConflictStrategy(config.conflictStrategy);
		const localChecksum = computeSyncChecksum(serializeLightweightSyncPackage(localPayload));
		let remoteManifest = null;
		try {
			const mRes = await fetchImpl(manifestUrl, {
				method: "GET",
				headers
			});
			if (mRes.ok) remoteManifest = await mRes.json();
		} catch {}
		if (remoteManifest && remoteManifest.checksum === localChecksum) return {
			ok: true,
			action: "up_to_date",
			message: "Workspace is already in sync with remote folder.",
			checksum: localChecksum,
			syncedAt: Date.now()
		};
		let finalPayload = localPayload;
		let mergeSummary;
		let mergedFromRemote = false;
		const getRes = await fetchImpl(dataUrl, {
			method: "GET",
			headers
		});
		if (getRes.ok) {
			const remoteText = await getRes.text();
			if (remoteText.trim().length > 0) {
				const mergeResult = mergeVadePayloadsWithConflicts(localPayload, parseAndValidateVadeBackup(remoteText), strategy, config.lastSyncedAt);
				finalPayload = mergeResult.merged;
				mergeSummary = mergeResult.summary;
				mergedFromRemote = true;
			}
		} else if (getRes.status === 401 || getRes.status === 403) return {
			ok: false,
			action: "error",
			message: "WebDAV authentication failed. Check username and app password."
		};
		else if (getRes.status !== 404) return {
			ok: false,
			action: "error",
			message: `WebDAV returned HTTP ${getRes.status} while checking remote sync file.`
		};
		const outgoingJson = serializeLightweightSyncPackage(finalPayload);
		const outgoingManifest = buildSyncManifest(finalPayload, outgoingJson);
		const putDataRes = await fetchImpl(dataUrl, {
			method: "PUT",
			headers: {
				...headers,
				"Content-Type": "application/json"
			},
			body: outgoingJson
		});
		if (!putDataRes.ok) return {
			ok: false,
			action: "error",
			message: `Could not upload sync snapshot (HTTP ${putDataRes.status}).`
		};
		await fetchImpl(manifestUrl, {
			method: "PUT",
			headers: {
				...headers,
				"Content-Type": "application/json"
			},
			body: JSON.stringify(outgoingManifest)
		}).catch(() => void 0);
		const conflictNote = mergeSummary && mergeSummary.conflictCount > 0 ? ` · resolved ${mergeSummary.conflictCount} conflict${mergeSummary.conflictCount === 1 ? "" : "s"} (${strategy.replace("prefer_", "")})` : "";
		return {
			ok: true,
			action: mergedFromRemote ? "pulled_and_merged" : "pushed",
			message: mergedFromRemote ? `Synced & merged (${finalPayload.studyNotes?.length ?? 0} notes, ${finalPayload.cards.length} cards, ${finalPayload.annotations.length} highlights${conflictNote}).` : `Uploaded initial sync snapshot (${finalPayload.studyNotes?.length ?? 0} notes, ${finalPayload.cards.length} cards).`,
			mergedPayload: mergedFromRemote ? finalPayload : void 0,
			mergeSummary,
			checksum: outgoingManifest.checksum,
			syncedAt: outgoingManifest.updatedAt
		};
	} catch (err) {
		return {
			ok: false,
			action: "error",
			message: err instanceof Error ? err.message : "Incremental sync failed."
		};
	}
}
export { runWebDavIncrementalSync as a, recordSyncTombstone as i, loadSyncProviderConfig as n, saveSyncProviderConfig as o, pushWebDavSnapshot as r, applyConflictResolution as t };
