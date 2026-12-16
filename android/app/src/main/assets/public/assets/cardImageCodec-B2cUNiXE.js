// src/lib/cardImageCodec.ts
/**
* Encodes a cropped HTMLCanvasElement into a compact binary `image/webp` Blob
* (quality 0.85) with a graceful fallback to `image/png` if the runtime lacks WebP encoding.
* Reduces IndexedDB footprint by ~33-70% vs Base64 PNG strings inside StudyCard records.
*/
async function canvasToWebpBlob(canvas, quality = .85) {
	const tryEncode = (mime, q) => new Promise((resolve) => {
		if (typeof canvas.toBlob !== "function") {
			resolve(null);
			return;
		}
		canvas.toBlob((blob) => resolve(blob), mime, q);
	});
	const webpBlob = await tryEncode("image/webp", quality);
	if (webpBlob && webpBlob.size > 0 && webpBlob.type === "image/webp") return {
		blob: webpBlob,
		mimeType: "image/webp"
	};
	const pngBlob = await tryEncode("image/png");
	if (pngBlob && pngBlob.size > 0) return {
		blob: pngBlob,
		mimeType: pngBlob.type || "image/png"
	};
	const fallbackBlob = dataUrlToBlob(canvas.toDataURL("image/png"));
	return {
		blob: fallbackBlob,
		mimeType: fallbackBlob.type || "image/png"
	};
}
function blobToDataUrl(blob) {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onloadend = () => {
			if (typeof reader.result === "string") resolve(reader.result);
			else reject(/* @__PURE__ */ new Error("Failed to serialize image blob"));
		};
		reader.onerror = () => reject(reader.error ?? /* @__PURE__ */ new Error("FileReader error"));
		reader.readAsDataURL(blob);
	});
}
function dataUrlToBlob(dataUrl) {
	const [header, b64] = dataUrl.split(",");
	const mimeType = (header?.match(/data:([^;]+);base64/i))?.[1] || "image/webp";
	const binary = atob(b64 || "");
	const bytes = new Uint8Array(binary.length);
	for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
	return new Blob([bytes], { type: mimeType });
}
async function imageUrlToWebpDraft(imageUrl, quality = .85) {
	const img = await new Promise((resolve, reject) => {
		const el = new Image();
		el.onload = () => resolve(el);
		el.onerror = () => reject(/* @__PURE__ */ new Error("Unable to load cropped image"));
		el.src = imageUrl;
	});
	const width = Math.max(1, img.naturalWidth || img.width);
	const height = Math.max(1, img.naturalHeight || img.height);
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new Error("Canvas 2D context unavailable");
	ctx.drawImage(img, 0, 0, width, height);
	const { blob, mimeType } = await canvasToWebpBlob(canvas, quality);
	const previewUrl = URL.createObjectURL(blob);
	return {
		blob,
		mimeType,
		sizeBytes: blob.size,
		previewUrl
	};
}
export { imageUrlToWebpDraft as i, canvasToWebpBlob as n, dataUrlToBlob as r, blobToDataUrl as t };
