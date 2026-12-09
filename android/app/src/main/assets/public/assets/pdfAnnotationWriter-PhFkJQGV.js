import { a as PDFArray, i as PDFName, n as PDFString, o as PDFNumber, r as PDFHexString, t as PDFDocument } from "./pdf-lib-vendor-p3bLnZtP.js";
import { i as normalizeHighlightRects, t as computeInkStrokeBounds } from "./annotationGeometry-awbS-uSb.js";
import { i as canonicalStrokeToRawPdf, n as canonicalRectToRawPdfQuad, r as canonicalRectToRawPdfRect, t as buildScale1ViewportFromBox } from "./pdfCoordinateTransform-Bvs0MCFC.js";
// src/lib/pdfAnnotationWriter.ts
var HIGHLIGHT_RGB = {
	amber: [
		.97,
		.85,
		.3
	],
	sage: [
		.49,
		.88,
		.71
	],
	slate: [
		.49,
		.77,
		.97
	],
	rose: [
		.99,
		.64,
		.69
	],
	violet: [
		.77,
		.71,
		.99
	],
	peach: [
		.99,
		.73,
		.45
	]
};
function formatPdfDate(ts) {
	const d = new Date(ts);
	const pad = (n) => String(n).padStart(2, "0");
	return `D:${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;
}
/**
* Embeds Vade highlights, underlines, freehand ink strokes, and sticky notes directly into
* an existing PDF binary as standard ISO 32000-1 /Annot dictionaries (/Highlight, /Underline,
* /Ink with /InkList, and /Text). Preserves all pre-existing annotations (e.g. Xodo, Adobe).
*/
async function embedAnnotationsIntoPdf(pdfBytes, annotations) {
	const pdfDoc = await PDFDocument.load(pdfBytes, {
		ignoreEncryption: true,
		updateMetadata: false
	});
	const pending = annotations.filter((a) => a.source === "vade" && !a.syncedToPdf);
	if (pending.length === 0) return {
		bytes: pdfBytes,
		embeddedCount: 0
	};
	const pages = pdfDoc.getPages();
	let embeddedCount = 0;
	for (const ann of pending) {
		const pageIndex = ann.pageNumber - 1;
		if (pageIndex < 0 || pageIndex >= pages.length) continue;
		const page = pages[pageIndex];
		const [r, g, b] = HIGHLIGHT_RGB[ann.color] ?? HIGHLIGHT_RGB.amber;
		const rawCropBox = typeof page.getCropBox === "function" ? page.getCropBox() : page.getMediaBox();
		const rawRotation = typeof page.getRotation === "function" ? page.getRotation().angle : 0;
		const pageViewport = buildScale1ViewportFromBox(rawCropBox, rawRotation);
		const colorArray = pdfDoc.context.obj([
			PDFNumber.of(r),
			PDFNumber.of(g),
			PDFNumber.of(b)
		]);
		const contentsText = ann.noteText?.trim() || ann.selectedText?.trim() || "";
		let annotDict;
		if (ann.kind === "ink") {
			const validStrokes = (ann.strokes ?? []).filter((s) => s.length >= 2);
			if (validStrokes.length === 0) continue;
			const rawStrokes = validStrokes.map((stroke) => canonicalStrokeToRawPdf(pageViewport, stroke));
			const rawBounds = computeInkStrokeBounds(rawStrokes, Math.max(2, ann.strokeWidth ?? 2));
			if (!rawBounds) continue;
			const inkListArray = pdfDoc.context.obj(rawStrokes.map((stroke) => pdfDoc.context.obj(stroke.flatMap((pt) => [PDFNumber.of(Number(pt.x.toFixed(2))), PDFNumber.of(Number(pt.y.toFixed(2)))]))));
			annotDict = pdfDoc.context.obj({
				Type: PDFName.of("Annot"),
				Subtype: PDFName.of("Ink"),
				Rect: pdfDoc.context.obj([
					PDFNumber.of(Number(rawBounds.x1.toFixed(2))),
					PDFNumber.of(Number(rawBounds.y1.toFixed(2))),
					PDFNumber.of(Number(rawBounds.x2.toFixed(2))),
					PDFNumber.of(Number(rawBounds.y2.toFixed(2)))
				]),
				InkList: inkListArray,
				C: colorArray,
				CA: PDFNumber.of(.95),
				BS: pdfDoc.context.obj({
					W: PDFNumber.of(Number((ann.strokeWidth ?? 2).toFixed(2))),
					S: PDFName.of("S")
				}),
				Contents: PDFHexString.fromText(contentsText || "Freehand clinical ink"),
				T: PDFString.of("Vade"),
				M: PDFString.of(formatPdfDate(ann.createdAt)),
				F: PDFNumber.of(4)
			});
		} else {
			const normalizedRects = ann.kind === "highlight" || ann.kind === "underline" ? normalizeHighlightRects(ann.rects) : ann.rects;
			if (normalizedRects.length === 0) continue;
			if (ann.kind === "note") {
				const anchor = normalizedRects[0];
				const anchorBox = {
					x1: Math.min(anchor.x1, anchor.x2),
					y1: Math.min(anchor.y1, anchor.y2),
					x2: Math.min(anchor.x1, anchor.x2) + 20,
					y2: Math.min(anchor.y1, anchor.y2) + 20
				};
				const [rx1, ry1, rx2, ry2] = canonicalRectToRawPdfRect(pageViewport, anchorBox);
				annotDict = pdfDoc.context.obj({
					Type: PDFName.of("Annot"),
					Subtype: PDFName.of("Text"),
					Rect: pdfDoc.context.obj([
						PDFNumber.of(Number(rx1.toFixed(2))),
						PDFNumber.of(Number(ry1.toFixed(2))),
						PDFNumber.of(Number(rx2.toFixed(2))),
						PDFNumber.of(Number(ry2.toFixed(2)))
					]),
					Name: PDFName.of("Comment"),
					C: colorArray,
					Contents: PDFHexString.fromText(contentsText || "Clinical note"),
					T: PDFString.of("Vade"),
					M: PDFString.of(formatPdfDate(ann.createdAt)),
					F: PDFNumber.of(4)
				});
			} else {
				const quadNumbers = [];
				let minRawX = 1e400;
				let minRawY = 1e400;
				let maxRawX = -1e400;
				let maxRawY = -1e400;
				for (const rc of normalizedRects) {
					const q = canonicalRectToRawPdfQuad(pageViewport, rc);
					for (let qi = 0; qi < 8; qi += 2) {
						const qx = Number(q[qi].toFixed(2));
						const qy = Number(q[qi + 1].toFixed(2));
						if (qx < minRawX) minRawX = qx;
						if (qx > maxRawX) maxRawX = qx;
						if (qy < minRawY) minRawY = qy;
						if (qy > maxRawY) maxRawY = qy;
						quadNumbers.push(PDFNumber.of(qx), PDFNumber.of(qy));
					}
				}
				const rectArray = pdfDoc.context.obj([
					PDFNumber.of(Number(minRawX.toFixed(2))),
					PDFNumber.of(Number(minRawY.toFixed(2))),
					PDFNumber.of(Number(maxRawX.toFixed(2))),
					PDFNumber.of(Number(maxRawY.toFixed(2)))
				]);
				const isUnderline = ann.kind === "underline";
				annotDict = pdfDoc.context.obj({
					Type: PDFName.of("Annot"),
					Subtype: PDFName.of(isUnderline ? "Underline" : "Highlight"),
					Rect: rectArray,
					QuadPoints: pdfDoc.context.obj(quadNumbers),
					C: colorArray,
					CA: PDFNumber.of(isUnderline ? .92 : .42),
					Contents: PDFHexString.fromText(contentsText),
					T: PDFString.of("Vade"),
					M: PDFString.of(formatPdfDate(ann.createdAt)),
					F: PDFNumber.of(4)
				});
			}
		}
		const annotRef = pdfDoc.context.register(annotDict);
		const existingAnnots = page.node.lookupMaybe(PDFName.of("Annots"), PDFArray);
		if (existingAnnots) existingAnnots.push(annotRef);
		else page.node.set(PDFName.of("Annots"), pdfDoc.context.obj([annotRef]));
		embeddedCount += 1;
	}
	return {
		bytes: await pdfDoc.save({ useObjectStreams: false }),
		embeddedCount
	};
}
/**
* Embeds corrected bibliographic metadata directly into an existing PDF's ISO 32000-1
* /Info dictionary (Title, Author, Subject, Keywords, ModificationDate) while preserving
* all pages, bookmarks, internal hyperlinks, and existing annotations intact.
*/
async function embedMetadataIntoPdf(pdfBytes, metadata) {
	const pdfDoc = await PDFDocument.load(pdfBytes, {
		ignoreEncryption: true,
		updateMetadata: false
	});
	const cleanTitle = metadata.title.trim();
	if (cleanTitle) pdfDoc.setTitle(cleanTitle);
	const authorString = (metadata.authors ?? []).map((a) => a.trim()).filter(Boolean).join(", ");
	pdfDoc.setAuthor(authorString);
	const subjectParts = [
		metadata.edition?.trim() || null,
		metadata.publisher?.trim() || null,
		metadata.publishYear ? String(metadata.publishYear) : null,
		metadata.isbn?.trim() ? `ISBN ${metadata.isbn.trim()}` : null,
		metadata.overview?.trim() || null
	].filter((part) => Boolean(part));
	pdfDoc.setSubject(subjectParts.join(" · "));
	const keywords = [...(metadata.rotationTags ?? []).map((t) => t.trim()).filter(Boolean), ...metadata.isbn?.trim() ? [`ISBN:${metadata.isbn.trim()}`] : []];
	pdfDoc.setKeywords(keywords);
	pdfDoc.setModificationDate(/* @__PURE__ */ new Date());
	return pdfDoc.save({ useObjectStreams: false });
}
function buildFixedMetadataPdfFileName(title, fallbackFileName) {
	const cleaned = title.replace(/[<>:"/\\|?*\u0000-\u001f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 110);
	if (cleaned) return cleaned.toLowerCase().endsWith(".pdf") ? cleaned : `${cleaned}.pdf`;
	return `${(fallbackFileName || "textbook.pdf").replace(/\.pdf$/i, "").trim() || "textbook"} - metadata fixed.pdf`;
}
function triggerWebPdfDownload(fileName, pdfBytes) {
	const copy = new Uint8Array(pdfBytes.byteLength);
	copy.set(pdfBytes);
	const blob = new Blob([copy.buffer], { type: "application/pdf" });
	const url = URL.createObjectURL(blob);
	const anchor = document.createElement("a");
	anchor.href = url;
	anchor.download = fileName;
	anchor.rel = "noopener";
	anchor.style.display = "none";
	document.body.appendChild(anchor);
	anchor.click();
	document.body.removeChild(anchor);
	window.setTimeout(() => {
		URL.revokeObjectURL(url);
	}, 15e3);
}
function escapeXml(str) {
	return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
function rgbToHex(color) {
	const [r, g, b] = HIGHLIGHT_RGB[color] ?? HIGHLIGHT_RGB.amber;
	const h = (v) => Math.round(v * 255).toString(16).padStart(2, "0");
	return `#${h(r)}${h(g)}${h(b)}`;
}
/**
* Generates an Adobe / Xodo standards-compliant XFDF sidecar annotation file.
* Supports Highlight, Underline, Ink (freehand strokes), and Text notes.
*/
function exportAnnotationsAsXfdf(bookFileName, annotations) {
	const items = annotations.filter((a) => a.source === "vade" && (a.rects.length > 0 || (a.strokes?.length ?? 0) > 0)).map((ann) => {
		const page0 = Math.max(0, ann.pageNumber - 1);
		const hex = rgbToHex(ann.color);
		const contents = escapeXml(ann.noteText?.trim() || ann.selectedText?.trim() || "");
		const dateStr = formatPdfDate(ann.createdAt);
		if (ann.kind === "ink" && ann.strokes && ann.strokes.length > 0) {
			const bounds = computeInkStrokeBounds(ann.strokes, ann.strokeWidth ?? 2) ?? ann.rects[0];
			if (!bounds) return "";
			return `    <ink page="${page0}" rect="${`${bounds.x1.toFixed(2)},${bounds.y1.toFixed(2)},${bounds.x2.toFixed(2)},${bounds.y2.toFixed(2)}`}" color="${hex}" width="${(ann.strokeWidth ?? 2).toFixed(2)}" opacity="0.95" title="Vade" date="${dateStr}"><inklist>${ann.strokes.filter((s) => s.length >= 2).map((s) => `<gesture>${s.map((pt) => `${pt.x.toFixed(2)},${pt.y.toFixed(2)}`).join(";")}</gesture>`).join("")}</inklist><contents>${contents}</contents></ink>`;
		}
		const normalizedRects = ann.kind === "highlight" || ann.kind === "underline" ? normalizeHighlightRects(ann.rects) : ann.rects;
		if (normalizedRects.length === 0) return "";
		const minX = Math.min(...normalizedRects.map((rc) => Math.min(rc.x1, rc.x2)));
		const minY = Math.min(...normalizedRects.map((rc) => Math.min(rc.y1, rc.y2)));
		const maxX = Math.max(...normalizedRects.map((rc) => Math.max(rc.x1, rc.x2)));
		const maxY = Math.max(...normalizedRects.map((rc) => Math.max(rc.y1, rc.y2)));
		const rect = `${minX.toFixed(2)},${minY.toFixed(2)},${maxX.toFixed(2)},${maxY.toFixed(2)}`;
		if (ann.kind === "note") return `    <text page="${page0}" rect="${rect}" color="${hex}" title="Vade" icon="Comment" date="${dateStr}"><contents>${contents}</contents></text>`;
		const coords = normalizedRects.map((rc) => {
			const xl = Math.min(rc.x1, rc.x2).toFixed(2);
			const xr = Math.max(rc.x1, rc.x2).toFixed(2);
			const yb = Math.min(rc.y1, rc.y2).toFixed(2);
			const yt = Math.max(rc.y1, rc.y2).toFixed(2);
			return `${xl},${yt},${xr},${yt},${xl},${yb},${xr},${yb}`;
		}).join(",");
		const tag = ann.kind === "underline" ? "underline" : "highlight";
		return `    <${tag} page="${page0}" rect="${rect}" coords="${coords}" color="${hex}" opacity="${ann.kind === "underline" ? "0.92" : "0.42"}" title="Vade" date="${dateStr}"><contents>${contents}</contents></${tag}>`;
	}).filter(Boolean).join("\n");
	return `<?xml version="1.0" encoding="UTF-8"?>
<xfdf xmlns="http://ns.adobe.com/xfdf/" xml:space="preserve">
  <f href="${escapeXml(bookFileName)}"/>
  <annots>
${items}
  </annots>
</xfdf>
`;
}
export { buildFixedMetadataPdfFileName, embedAnnotationsIntoPdf, embedMetadataIntoPdf, exportAnnotationsAsXfdf, triggerWebPdfDownload };
