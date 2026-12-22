export interface InkPoint {
  /** Normalized X coordinate in [0, 1] relative to the displayed image box. */
  x: number;
  /** Normalized Y coordinate in [0, 1] relative to the displayed image box. */
  y: number;
  /** Pointer pressure in [0.1, 1.0]. */
  pressure: number;
}

export interface InkStroke {
  id: string;
  color: string;
  widthPx: number;
  points: InkPoint[];
}

export const INK_COLORS = [
  { id: 'crimson', label: 'Crimson ink', hex: '#D9383A' },
  { id: 'amber', label: 'Amber ink', hex: '#D98A16' },
  { id: 'teal', label: 'Teal ink', hex: '#0F766E' },
] as const;

export function clampUnit(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(1, n));
}

export function normalizeInkPressure(rawPressure: number | undefined, pointerType?: string): number {
  if (typeof rawPressure === 'number' && Number.isFinite(rawPressure) && rawPressure > 0) {
    return Math.max(0.2, Math.min(1, rawPressure));
  }
  return pointerType === 'pen' ? 0.55 : 0.65;
}

/**
 * Draws a set of normalized ink strokes onto a 2D canvas context using smooth quadratic curves.
 */
export function renderInkStrokesToContext(
  ctx: CanvasRenderingContext2D,
  strokes: ReadonlyArray<InkStroke>,
  width: number,
  height: number,
  scaleFactor = 1
): void {
  if (!strokes.length || width <= 0 || height <= 0) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (const stroke of strokes) {
    const pts = stroke.points;
    if (pts.length === 0) continue;
    ctx.strokeStyle = stroke.color;
    ctx.fillStyle = stroke.color;

    if (pts.length === 1) {
      const p = pts[0];
      const radius = Math.max(1.2, (stroke.widthPx * scaleFactor * (0.65 + p.pressure * 0.6)) / 2);
      ctx.beginPath();
      ctx.arc(p.x * width, p.y * height, radius, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }

    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1];
      const curr = pts[i];
      const avgPressure = (prev.pressure + curr.pressure) / 2;
      ctx.lineWidth = Math.max(
        1.2,
        stroke.widthPx * scaleFactor * (0.55 + avgPressure * 0.85)
      );
      ctx.beginPath();
      ctx.moveTo(prev.x * width, prev.y * height);
      ctx.lineTo(curr.x * width, curr.y * height);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * Composites the base image element and any freehand stylus ink strokes into a single PNG data URL
 * so exports to Study Notes or Occlusion cards preserve the user's markup.
 */
export function compositeImageWithInk(
  img: HTMLImageElement,
  strokes: ReadonlyArray<InkStroke>,
  fallbackDataUrl: string
): string {
  if (strokes.length === 0 || typeof document === 'undefined') {
    return fallbackDataUrl;
  }
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  if (!w || !h) return fallbackDataUrl;

  try {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return fallbackDataUrl;
    ctx.drawImage(img, 0, 0, w, h);
    const scaleFactor = Math.max(1, w / Math.max(320, img.getBoundingClientRect().width || 320));
    renderInkStrokesToContext(ctx, strokes, w, h, scaleFactor);
    return canvas.toDataURL('image/png');
  } catch {
    return fallbackDataUrl;
  }
}
