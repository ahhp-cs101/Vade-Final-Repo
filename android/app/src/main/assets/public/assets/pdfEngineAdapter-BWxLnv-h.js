import { i as registerPlugin, t as Capacitor } from "./dist-BsfMueFZ.js";
import { s as isNativeAndroid } from "./nativeSafBridge-Cyzr51NX.js";
import { a as computeSafeCanvasDpr } from "./pdfZoom-DqzX4K-s.js";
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
export { sharedPdfDocumentPool as a, triggerNativePdfPrerender as i, getPdfEnginePreference as n, renderNativePdfPageToCanvas as r, clearNativePdfBookCache as t };
