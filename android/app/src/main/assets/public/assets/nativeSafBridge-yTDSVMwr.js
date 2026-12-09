import { i as registerPlugin, n as SystemBars, r as SystemBarsStyle, t as Capacitor } from "./dist-BsfMueFZ.js";
// src/lib/nativeSafBridge.ts
var SafPdfPlugin = registerPlugin("SafPdf");
var CHUNK_SIZE_BYTES = 1048576;
function isNativeAndroid() {
	try {
		return Capacitor.isNativePlatform() && Capacitor.getPlatform() === "android";
	} catch {
		return false;
	}
}
async function syncNativeSystemBarsStyle(isDark) {
	if (!isNativeAndroid()) return;
	try {
		await SystemBars.setStyle({ style: isDark ? SystemBarsStyle.Dark : SystemBarsStyle.Light });
	} catch {}
}
async function setNativeSystemBarsVisible(visible) {
	if (!isNativeAndroid()) return;
	try {
		if (visible) await SystemBars.show();
		else await SystemBars.hide();
	} catch {}
}
async function setReaderOrientation(mode) {
	if (isNativeAndroid()) {
		try {
			await SafPdfPlugin.setOrientation({ mode });
		} catch {}
		return;
	}
	try {
		const orientation = typeof screen !== "undefined" ? screen.orientation : void 0;
		if (!orientation) return;
		if (mode === "auto") orientation.unlock?.();
		else if (typeof orientation.lock === "function") await orientation.lock(mode);
	} catch {}
}
async function setNativePdfReaderActive(active) {
	if (!isNativeAndroid()) return;
	try {
		await SafPdfPlugin.setPdfReaderActive({ active });
	} catch {}
}
function uint8ArrayToBase64(bytes) {
	let binary = "";
	const sliceSize = 32768;
	for (let i = 0; i < bytes.length; i += sliceSize) {
		const chunk = bytes.subarray(i, Math.min(bytes.length, i + sliceSize));
		binary += String.fromCharCode(...chunk);
	}
	return btoa(binary);
}
function base64ToUint8Array(base64) {
	const binary = atob(base64);
	const out = new Uint8Array(binary.length);
	for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
	return out;
}
async function pickPdfViaNativeSaf() {
	return SafPdfPlugin.pickPdfDocument();
}
async function pickPdfsViaNativeSaf() {
	try {
		const res = await SafPdfPlugin.pickPdfDocuments();
		if (Array.isArray(res.files) && res.files.length > 0) return res.files;
	} catch (err) {
		if (isUserCancelledSafError(err)) throw err;
		const msg = err instanceof Error ? err.message : "";
		if (/not implemented|unimplemented/i.test(msg)) return [await SafPdfPlugin.pickPdfDocument()];
		throw err;
	}
	return [];
}
async function pickTextbookFolderAndScanViaNativeSaf() {
	return SafPdfPlugin.pickTextbookFolderAndScan();
}
async function scanSavedTextbookFolderViaNativeSaf(treeUri) {
	return SafPdfPlugin.scanSavedTextbookFolder({ treeUri });
}
async function checkNativeSafUriAccessible(uri) {
	if (!isNativeAndroid() || !uri) return false;
	try {
		const res = await SafPdfPlugin.checkUriAccessible({ uri });
		return Boolean(res.accessible);
	} catch {
		return false;
	}
}
async function readPdfRangeFromNativeSaf(uri, offset, length) {
	return base64ToUint8Array((await SafPdfPlugin.readRange({
		uri,
		offset,
		length
	})).base64);
}
/**
* Reads an entire PDF from a persistable Android SAF URI in 1 MB chunks
* so pdf-lib can embed ISO 32000 annotations without crossing WebView bridge limits.
*/
async function readFullPdfBytesFromNativeSaf(uri, fileSizeBytes, onProgress) {
	const out = new Uint8Array(fileSizeBytes);
	let offset = 0;
	while (offset < fileSizeBytes) {
		const len = Math.min(CHUNK_SIZE_BYTES, fileSizeBytes - offset);
		const chunk = await readPdfRangeFromNativeSaf(uri, offset, len);
		if (chunk.byteLength === 0) break;
		out.set(chunk, offset);
		offset += chunk.byteLength;
		onProgress?.(Math.min(100, Math.round(offset / fileSizeBytes * 100)));
	}
	return offset === fileSizeBytes ? out : out.subarray(0, offset);
}
/**
* Writes modified PDF bytes directly back into the original Android SAF document URI
* using chunked temporary staging + atomic ContentResolver stream overwrite.
*/
async function writePdfBytesInPlaceToNativeSaf(uri, bytes, onProgress) {
	const { sessionId } = await SafPdfPlugin.beginWriteSession({ uri });
	try {
		let offset = 0;
		while (offset < bytes.byteLength) {
			const slice = bytes.subarray(offset, Math.min(bytes.byteLength, offset + CHUNK_SIZE_BYTES));
			await SafPdfPlugin.appendWriteChunk({
				sessionId,
				base64: uint8ArrayToBase64(slice)
			});
			offset += slice.byteLength;
			onProgress?.(Math.min(99, Math.round(offset / bytes.byteLength * 100)));
		}
		const result = await SafPdfPlugin.commitWriteSession({
			sessionId,
			uri
		});
		onProgress?.(100);
		return result.bytesWritten;
	} catch (err) {
		try {
			await SafPdfPlugin.abortWriteSession({ sessionId });
		} catch {}
		throw err;
	}
}
/**
* Stages a modified PDF in 1 MB chunks and saves it via Android's native SAF
* ACTION_CREATE_DOCUMENT Save-As picker without exceeding WebView bridge payload limits.
*/
async function savePdfBytesAsNewDocumentViaNativeSaf(fileName, bytes, onProgress) {
	const { sessionId } = await SafPdfPlugin.beginWriteSession({ uri: "" });
	try {
		let offset = 0;
		while (offset < bytes.byteLength) {
			const slice = bytes.subarray(offset, Math.min(bytes.byteLength, offset + CHUNK_SIZE_BYTES));
			await SafPdfPlugin.appendWriteChunk({
				sessionId,
				base64: uint8ArrayToBase64(slice)
			});
			offset += slice.byteLength;
			onProgress?.(Math.min(95, Math.round(offset / bytes.byteLength * 95)));
		}
		const result = await SafPdfPlugin.saveWriteSessionAsDocument({
			sessionId,
			fileName,
			mimeType: "application/pdf"
		});
		onProgress?.(100);
		return result;
	} catch (err) {
		try {
			await SafPdfPlugin.abortWriteSession({ sessionId });
		} catch {}
		throw err;
	}
}
async function pickBackupFolderViaNativeSaf() {
	return SafPdfPlugin.pickBackupFolder();
}
async function writeBackupFileToNativeSafFolder(treeUri, fileName, content) {
	return SafPdfPlugin.writeFileToBackupFolder({
		treeUri,
		fileName,
		content
	});
}
var BACKUP_BRIDGE_CHUNK_BYTES = 524288;
var INLINE_BACKUP_THRESHOLD_BYTES = 262144;
/**
* Opens a chunked native Android file staging session (`beginWriteSession` -> 512 KB
* `appendWriteChunk` -> `saveWriteSessionAsDocument`) so 10–150 MB backup/index exports
* never cross Android WebView bridge limits or spike Java heap.
*/
async function openNativeChunkedWriteSession() {
	const { sessionId } = await SafPdfPlugin.beginWriteSession({ uri: "" });
	let closed = false;
	let pendingParts = [];
	let pendingLen = 0;
	const flushPending = async () => {
		if (pendingLen === 0) return;
		let combined;
		if (pendingParts.length === 1) combined = pendingParts[0];
		else {
			combined = new Uint8Array(pendingLen);
			let off = 0;
			for (const p of pendingParts) {
				combined.set(p, off);
				off += p.byteLength;
			}
		}
		pendingParts = [];
		pendingLen = 0;
		for (let offset = 0; offset < combined.byteLength; offset += BACKUP_BRIDGE_CHUNK_BYTES) {
			const slice = combined.subarray(offset, Math.min(combined.byteLength, offset + BACKUP_BRIDGE_CHUNK_BYTES));
			await SafPdfPlugin.appendWriteChunk({
				sessionId,
				base64: uint8ArrayToBase64(slice)
			});
		}
	};
	return {
		async write(chunk) {
			if (closed || chunk.byteLength === 0) return;
			const copy = chunk.slice();
			pendingParts.push(copy);
			pendingLen += copy.byteLength;
			if (pendingLen >= BACKUP_BRIDGE_CHUNK_BYTES) await flushPending();
		},
		async commitAsDocument(fileName, mimeType) {
			if (closed) throw new Error("Write session already closed");
			await flushPending();
			closed = true;
			return SafPdfPlugin.saveWriteSessionAsDocument({
				sessionId,
				fileName,
				mimeType
			});
		},
		async commitToBackupFolder(treeUri, fileName, options) {
			if (closed) throw new Error("Write session already closed");
			await flushPending();
			closed = true;
			return SafPdfPlugin.commitWriteSessionToBackupFolder({
				sessionId,
				treeUri,
				fileName,
				mimeType: options?.mimeType ?? "application/json",
				maxRetainedFiles: options?.maxRetainedFiles ?? 10,
				prunePrefix: options?.prunePrefix ?? "vade-autobackup-"
			});
		},
		async abort() {
			pendingParts = [];
			pendingLen = 0;
			if (closed) return;
			closed = true;
			try {
				await SafPdfPlugin.abortWriteSession({ sessionId });
			} catch {}
		}
	};
}
async function saveBackupFileViaNativeSaf(fileName, content, mimeType = "application/json") {
	if (content.length > INLINE_BACKUP_THRESHOLD_BYTES) {
		const encoder = new TextEncoder();
		const session = await openNativeChunkedWriteSession();
		try {
			const charStep = 131072;
			for (let i = 0; i < content.length; i += charStep) await session.write(encoder.encode(content.slice(i, i + charStep)));
			return await session.commitAsDocument(fileName, mimeType);
		} catch (err) {
			await session.abort();
			throw err;
		}
	}
	return SafPdfPlugin.saveBackupDocument({
		fileName,
		content
	});
}
/**
* Picks a backup or `.vade-index.gz` archive via Android SAF and streams it in 1 MB chunks
* via `readRange` so binary gzip files aren't corrupted by UTF-8 string conversion and large
* index archives never crash the WebView bridge. Falls back cleanly to `pickBackupDocument`
* on older APK builds.
*/
async function pickBackupBytesViaNativeSaf(onProgress) {
	try {
		const meta = await SafPdfPlugin.pickBackupDocumentMeta();
		const fileSize = Math.max(0, meta.fileSizeBytes || 0);
		const chunks = [];
		let offset = 0;
		const maxAllowedBytes = 268435456;
		while (offset < maxAllowedBytes) {
			const readLen = fileSize > 0 ? Math.min(CHUNK_SIZE_BYTES, Math.max(0, fileSize - offset)) : CHUNK_SIZE_BYTES;
			if (fileSize > 0 && readLen === 0) break;
			const chunk = await readPdfRangeFromNativeSaf(meta.uri, offset, readLen);
			if (chunk.byteLength === 0) break;
			chunks.push(chunk);
			offset += chunk.byteLength;
			if (fileSize > 0) {
				onProgress?.(Math.min(100, Math.round(offset / fileSize * 100)));
				if (offset >= fileSize) break;
			}
			if (chunk.byteLength < readLen) break;
		}
		const totalBytes = new Uint8Array(offset);
		let pos = 0;
		for (const c of chunks) {
			totalBytes.set(c, pos);
			pos += c.byteLength;
		}
		return {
			fileName: meta.fileName || "vade-backup",
			bytes: totalBytes
		};
	} catch (err) {
		if (isUserCancelledSafError(err)) throw err;
		const msg = err instanceof Error ? err.message : "";
		if (/not implemented|unimplemented/i.test(msg)) {
			const legacy = await SafPdfPlugin.pickBackupDocument();
			return {
				fileName: legacy.fileName || "vade-backup.json",
				bytes: new TextEncoder().encode(legacy.content)
			};
		}
		throw err;
	}
}
function isUserCancelledSafError(err) {
	const msg = err instanceof Error ? err.message : typeof err === "string" ? err : "";
	return /\bcancel(?:led|ed)\b/i.test(msg) || err instanceof DOMException && err.name === "AbortError";
}
async function consumePendingExternalPdfFromNative() {
	if (!isNativeAndroid()) return null;
	try {
		return (await SafPdfPlugin.getPendingExternalPdf()).pdf ?? null;
	} catch {
		return null;
	}
}
async function consumePendingLaunchTabFromNative() {
	if (!isNativeAndroid()) return null;
	try {
		return (await SafPdfPlugin.getPendingLaunchTab()).tab ?? null;
	} catch {
		return null;
	}
}
async function syncNativeStudyWidget(snapshot) {
	if (!isNativeAndroid()) return;
	try {
		await SafPdfPlugin.updateStudyWidget(snapshot);
	} catch {}
}
/**
* Deletes an app-private imported PDF copy (`file://.../imported_pdfs/...`) when its
* textbook entry is removed on Android so internal storage does not leak.
*/
async function deleteNativeImportedPdfFile(uri) {
	if (!isNativeAndroid() || !uri || !uri.startsWith("file://")) return false;
	if (typeof SafPdfPlugin.deleteImportedPdfFile !== "function") return false;
	try {
		const res = await SafPdfPlugin.deleteImportedPdfFile({ uri });
		return Boolean(res?.deleted);
	} catch {
		return false;
	}
}
/**
* Exports a UTF-8 text or Markdown file reliably across both Android WebView (using native SAF
* Save-As picker) and desktop/mobile web browsers (`<a download>`).
*/
async function saveTextFileWithAndroidSafFallback(fileName, content, mimeType = "text/markdown") {
	if (isNativeAndroid()) try {
		return {
			method: "saf",
			fileName: (await saveBackupFileViaNativeSaf(fileName, content, mimeType)).fileName || fileName
		};
	} catch (err) {
		if (isUserCancelledSafError(err)) return {
			method: "saf",
			fileName,
			cancelled: true
		};
		throw err;
	}
	const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
	const url = URL.createObjectURL(blob);
	try {
		const a = document.createElement("a");
		a.href = url;
		a.download = fileName;
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
	} finally {
		URL.revokeObjectURL(url);
	}
	return {
		method: "download",
		fileName
	};
}
export { writeBackupFileToNativeSafFolder as C, syncNativeSystemBarsStyle as S, scanSavedTextbookFolderViaNativeSaf as _, isNativeAndroid as a, setReaderOrientation as b, pickBackupBytesViaNativeSaf as c, pickPdfsViaNativeSaf as d, pickTextbookFolderAndScanViaNativeSaf as f, saveTextFileWithAndroidSafFallback as g, savePdfBytesAsNewDocumentViaNativeSaf as h, deleteNativeImportedPdfFile as i, pickBackupFolderViaNativeSaf as l, readPdfRangeFromNativeSaf as m, consumePendingExternalPdfFromNative as n, isUserCancelledSafError as o, readFullPdfBytesFromNativeSaf as p, consumePendingLaunchTabFromNative as r, openNativeChunkedWriteSession as s, checkNativeSafUriAccessible as t, pickPdfViaNativeSaf as u, setNativePdfReaderActive as v, writePdfBytesInPlaceToNativeSaf as w, syncNativeStudyWidget as x, setNativeSystemBarsVisible as y };
