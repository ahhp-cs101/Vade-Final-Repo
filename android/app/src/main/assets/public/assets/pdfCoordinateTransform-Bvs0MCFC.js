// src/lib/pdfCoordinateTransform.ts
function applyAffine(m, x, y) {
	return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
}
function invertAffine(m) {
	const [a, b, c, d, e, f] = m;
	const det = a * d - b * c;
	if (!Number.isFinite(det) || Math.abs(det) < 1e-10) return [
		1,
		0,
		0,
		1,
		0,
		0
	];
	const invDet = 1 / det;
	const ia = d * invDet;
	const ib = -b * invDet;
	const ic = -c * invDet;
	const id = a * invDet;
	return [
		ia,
		ib,
		ic,
		id,
		-(ia * e + ic * f),
		-(ib * e + id * f)
	];
}
function normalizePdfRotation(angle) {
	if (typeof angle !== "number" || !Number.isFinite(angle)) return 0;
	const mod = (Math.round(angle) % 360 + 360) % 360;
	if (mod === 90 || mod === 180 || mod === 270) return mod;
	return 0;
}
/**
* Computes the exact PDF.js scale=1 top-down viewport transform matrix `[a, b, c, d, e, f]`
* and visible `{ width, height }` for a page given its effective CropBox (or MediaBox)
* and `/Rotate` angle (0, 90, 180, or 270 degrees clockwise).
*
* Matches PDF.js `PageViewport` math byte-for-byte so `pdf-lib` annotation writes invert
* PDF.js viewport rendering with sub-pixel accuracy.
*/
function buildScale1ViewportFromBox(box, rotationAngle = 0) {
	const rot = normalizePdfRotation(rotationAngle);
	const xMin = box.x;
	const yMin = box.y;
	const xMax = box.x + box.width;
	const yMax = box.y + box.height;
	let width;
	let height;
	let transform;
	switch (rot) {
		case 90:
			width = box.height;
			height = box.width;
			transform = [
				0,
				1,
				1,
				0,
				-yMin,
				-xMin
			];
			break;
		case 180:
			width = box.width;
			height = box.height;
			transform = [
				-1,
				0,
				0,
				1,
				xMax,
				-yMin
			];
			break;
		case 270:
			width = box.height;
			height = box.width;
			transform = [
				0,
				-1,
				-1,
				0,
				yMax,
				xMax
			];
			break;
		default:
			width = box.width;
			height = box.height;
			transform = [
				1,
				0,
				0,
				-1,
				-xMin,
				yMax
			];
	}
	return {
		width,
		height,
		transform
	};
}
/**
* Converts a raw PDF user-space point `(rx, ry)` into canonical Vade bottom-up page space.
*/
function rawPdfPointToCanonical(viewport, rx, ry) {
	const [vx, vy] = applyAffine(viewport.transform, rx, ry);
	return {
		x: vx,
		y: viewport.height - vy
	};
}
/**
* Converts a canonical Vade bottom-up page point `(px, py)` back into raw PDF user-space.
*/
function canonicalPointToRawPdf(viewport, px, py) {
	const [rx, ry] = applyAffine(invertAffine(viewport.transform), px, viewport.height - py);
	return {
		x: rx,
		y: ry
	};
}
/**
* Converts a raw PDF `[x1, y1, x2, y2]` rectangle into canonical Vade bottom-up page space,
* properly transforming all 4 corners under CropBox translation and `/Rotate`.
*/
function rawPdfRectToCanonical(viewport, rawRect) {
	const rx1 = Number(rawRect[0]);
	const ry1 = Number(rawRect[1]);
	const rx2 = Number(rawRect[2]);
	const ry2 = Number(rawRect[3]);
	const c1 = rawPdfPointToCanonical(viewport, rx1, ry1);
	const c2 = rawPdfPointToCanonical(viewport, rx2, ry1);
	const c3 = rawPdfPointToCanonical(viewport, rx1, ry2);
	const c4 = rawPdfPointToCanonical(viewport, rx2, ry2);
	return {
		x1: Math.min(c1.x, c2.x, c3.x, c4.x),
		y1: Math.min(c1.y, c2.y, c3.y, c4.y),
		x2: Math.max(c1.x, c2.x, c3.x, c4.x),
		y2: Math.max(c1.y, c2.y, c3.y, c4.y)
	};
}
/**
* Converts an 8-number ISO 32000-1 `/QuadPoints` slice into a canonical Vade `PdfRect`.
*/
function rawPdfQuadToCanonical(viewport, quad8, offset = 0) {
	const pts = [
		rawPdfPointToCanonical(viewport, Number(quad8[offset]), Number(quad8[offset + 1])),
		rawPdfPointToCanonical(viewport, Number(quad8[offset + 2]), Number(quad8[offset + 3])),
		rawPdfPointToCanonical(viewport, Number(quad8[offset + 4]), Number(quad8[offset + 5])),
		rawPdfPointToCanonical(viewport, Number(quad8[offset + 6]), Number(quad8[offset + 7]))
	];
	return {
		x1: Math.min(pts[0].x, pts[1].x, pts[2].x, pts[3].x),
		y1: Math.min(pts[0].y, pts[1].y, pts[2].y, pts[3].y),
		x2: Math.max(pts[0].x, pts[1].x, pts[2].x, pts[3].x),
		y2: Math.max(pts[0].y, pts[1].y, pts[2].y, pts[3].y)
	};
}
/**
* Converts a PDF.js text item (`rawItem.transform`, `rawItem.width`, `rawItem.height`, `rawItem.str`)
* into a canonical Vade bottom-up bounding box `{ x1, y1, x2, y2 }` aligned precisely with the
* rendered canvas on cropped and rotated pages.
*/
function rawPdfTextItemToCanonicalBox(viewport, rawItem) {
	const tx = rawItem.transform;
	const fontHeight = (typeof rawItem.height === "number" && Number.isFinite(rawItem.height) && rawItem.height > 0 ? rawItem.height : 0) || Math.hypot(tx[2], tx[3]) || Math.hypot(tx[0], tx[1]) || 10;
	const itemWidth = typeof rawItem.width === "number" && Number.isFinite(rawItem.width) && rawItem.width > 0 ? rawItem.width : rawItem.str.length * fontHeight * .45;
	const baseLen = Math.hypot(tx[0], tx[1]);
	const ux = baseLen > 1e-6 ? tx[0] / baseLen : 1;
	const uy = baseLen > 1e-6 ? tx[1] / baseLen : 0;
	const upLen = Math.hypot(tx[2], tx[3]);
	const vx = upLen > 1e-6 ? tx[2] / upLen : -uy;
	const vy = upLen > 1e-6 ? tx[3] / upLen : ux;
	const descent = fontHeight * .2;
	const ascent = fontHeight * .95;
	const x0 = tx[4];
	const y0 = tx[5];
	const mapped = [
		[x0 - vx * descent, y0 - vy * descent],
		[x0 + ux * itemWidth - vx * descent, y0 + uy * itemWidth - vy * descent],
		[x0 + vx * ascent, y0 + vy * ascent],
		[x0 + ux * itemWidth + vx * ascent, y0 + uy * itemWidth + vy * ascent]
	].map(([rx, ry]) => rawPdfPointToCanonical(viewport, rx, ry));
	return {
		x1: Math.min(mapped[0].x, mapped[1].x, mapped[2].x, mapped[3].x),
		y1: Math.min(mapped[0].y, mapped[1].y, mapped[2].y, mapped[3].y),
		x2: Math.max(mapped[0].x, mapped[1].x, mapped[2].x, mapped[3].x),
		y2: Math.max(mapped[0].y, mapped[1].y, mapped[2].y, mapped[3].y)
	};
}
/**
* Converts a canonical Vade bottom-up `PdfRect` into 8 raw PDF `/QuadPoints` coordinates
* in ISO 32000-1 order: (topLeft, topRight, bottomLeft, bottomRight) of the visual quad.
*/
function canonicalRectToRawPdfQuad(viewport, rect) {
	const xLeft = Math.min(rect.x1, rect.x2);
	const xRight = Math.max(rect.x1, rect.x2);
	const yBottom = Math.min(rect.y1, rect.y2);
	const yTop = Math.max(rect.y1, rect.y2);
	const tl = canonicalPointToRawPdf(viewport, xLeft, yTop);
	const tr = canonicalPointToRawPdf(viewport, xRight, yTop);
	const bl = canonicalPointToRawPdf(viewport, xLeft, yBottom);
	const br = canonicalPointToRawPdf(viewport, xRight, yBottom);
	return [
		tl.x,
		tl.y,
		tr.x,
		tr.y,
		bl.x,
		bl.y,
		br.x,
		br.y
	];
}
/**
* Converts a canonical Vade `PdfRect` into a raw PDF bounding box `[minX, minY, maxX, maxY]`.
*/
function canonicalRectToRawPdfRect(viewport, rect) {
	const q = canonicalRectToRawPdfQuad(viewport, rect);
	const xs = [
		q[0],
		q[2],
		q[4],
		q[6]
	];
	const ys = [
		q[1],
		q[3],
		q[5],
		q[7]
	];
	return [
		Math.min(...xs),
		Math.min(...ys),
		Math.max(...xs),
		Math.max(...ys)
	];
}
/**
* Converts a canonical Vade freehand stroke into raw PDF user-space coordinates.
*/
function canonicalStrokeToRawPdf(viewport, stroke) {
	return stroke.map((pt) => canonicalPointToRawPdf(viewport, pt.x, pt.y));
}
/**
* Extracts canonical Vade `PositionedPdfTextItem[]` from a PDF.js `getTextContent()` result
* using the page's scale=1 viewport transform (CropBox + `/Rotate` safe).
*/
function extractCanonicalPositionedTextItems(viewport, items) {
	const out = [];
	for (const rawItem of items) {
		if (!rawItem || typeof rawItem !== "object" || !("str" in rawItem)) continue;
		const item = rawItem;
		if (!item.str || !Array.isArray(item.transform) || item.transform.length < 6) continue;
		const box = rawPdfTextItemToCanonicalBox(viewport, {
			str: item.str,
			transform: item.transform,
			width: item.width,
			height: item.height
		});
		if (!Number.isFinite(box.x1) || !Number.isFinite(box.y1) || !Number.isFinite(box.x2) || !Number.isFinite(box.y2)) continue;
		out.push({
			str: item.str,
			x1: box.x1,
			y1: box.y1,
			x2: box.x2,
			y2: box.y2
		});
	}
	return out;
}
export { extractCanonicalPositionedTextItems as a, rawPdfRectToCanonical as c, canonicalStrokeToRawPdf as i, rawPdfTextItemToCanonicalBox as l, canonicalRectToRawPdfQuad as n, rawPdfPointToCanonical as o, canonicalRectToRawPdfRect as r, rawPdfQuadToCanonical as s, buildScale1ViewportFromBox as t };
