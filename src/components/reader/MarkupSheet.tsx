import { useEffect, useRef, useState } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { Check, ChevronDown, ChevronUp, ArrowLeft, ArrowRight, Minimize2, Maximize2, Trash2 } from 'lucide-react';
import type { PdfAnnotation, PdfInkPoint, HighlightColor, TextbookMeta } from '../../types/vade';
import { adjustMarkup, lassoHits, type MarkupPreset } from '../../lib/markupTools';
import { HIGHLIGHT_COLOR_LIST, HIGHLIGHT_SEMANTIC_META } from '../../lib/clinicalNotebook';
import { OcrEditor } from './OcrEditor';
import { WorkspaceSheet } from '../WorkspaceSheet';
import { VadeDisclosure, VadeSelect } from '../VadeSelect';

import { presetsKey as presetKey } from '../../lib/portableStudy';
function loadPresets(): MarkupPreset[] {
  try {
    return JSON.parse(localStorage.getItem(presetKey) ?? '[]').filter((p: MarkupPreset) =>
      typeof p?.name === 'string' && HIGHLIGHT_COLOR_LIST.includes(p.color) && p.width >= 1 && p.width <= 12 &&
      ['highlight','underline','pen'].includes(p.tool));
  } catch { return []; }
}

const TOOL_LABELS: Record<MarkupPreset['tool'], string> = {
  pen: 'Pen',
  highlight: 'Highlight',
  underline: 'Underline',
};

export function MarkupSheet({ book, page, width, height, canvas, pdfDoc, annotations, initial, onPreset, onClose, onEdit, onOcr, startOcr }: {
  book: TextbookMeta; page: number; width: number; height: number; canvas: HTMLCanvasElement | null;
  pdfDoc: PDFDocumentProxy | null; annotations: PdfAnnotation[]; initial: MarkupPreset;
  onPreset: (p: MarkupPreset) => void; onClose: () => void; onEdit: (a: PdfAnnotation, b: PdfAnnotation) => void;
  onOcr: (text: string) => void; startOcr: boolean;
}) {
  const [selected, setSelected] = useState<string[]>([]);
  const [polygon, setPolygon] = useState<PdfInkPoint[]>([]);
  const [preset, setPreset] = useState(initial);
  const [presets, setPresets] = useState(loadPresets);
  const [message, setMessage] = useState('');
  const pointer = useRef<number | null>(null);
  const polygonRef = useRef<PdfInkPoint[]>([]);
  const previewRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const target = previewRef.current;
    if (!target || !canvas || !canvas.width || !Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return;
    target.width = 650;
    target.height = Math.max(1, Math.min(2400, Math.round(650 * height / width)));
    target.getContext('2d')?.drawImage(canvas, 0, 0, target.width, target.height);
  }, [canvas, width, height, page]);

  const editable = annotations.filter((a) => a.source === 'vade');
  const chosen = editable.filter((a) => selected.includes(a.id));

  function edit(transform: (a: PdfAnnotation) => PdfAnnotation, notice?: string) {
    for (const ann of chosen) {
      const next = transform(ann);
      if (next !== ann) onEdit(ann, { ...next, updatedAt: Date.now(), syncedToPdf: false });
    }
    if (notice) setMessage(notice);
  }

  function point(event: React.PointerEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    return { x: (event.clientX - box.left) * width / box.width, y: height - (event.clientY - box.top) * height / box.height };
  }

  function save(next: MarkupPreset[], notice = 'Presets updated.') {
    try {
      localStorage.setItem(presetKey, JSON.stringify(next));
      setPresets(next);
      setMessage(notice);
    } catch {
      setMessage('Unable to save presets. Check storage.');
    }
  }

  return (
    <WorkspaceSheet title={`Page ${page} · Annotations & OCR`} onClose={onClose}>
      <VadeDisclosure
        title="Verify & correct page OCR text"
        subtitle="Compare embedded PDF text against offline English OCR"
        defaultOpen={startOcr}
      >
        <OcrEditor book={book} page={page} pdfDoc={pdfDoc} onOcr={onOcr} />
      </VadeDisclosure>

      <VadeDisclosure
        title={`Manage page annotations (${editable.length})`}
        subtitle="Select highlights, underlines, or ink to recolor, nudge, or add a note"
        defaultOpen={!startOcr}
      >
        {editable.length === 0 ? (
          <p className="text-xs text-[var(--vade-ink-muted)] py-1">
            No Vade highlights, underlines, or ink strokes on this page yet. Highlight text or draw on the PDF first to manage them here.
          </p>
        ) : (
          <>
            <p className="text-xs text-[var(--vade-ink-muted)]">
              Draw a loop around any highlight, underline, or ink stroke on the preview below—or tap items in the list. Moving a highlight keeps its original excerpt.
            </p>
            <div
              className="relative mx-auto my-2 max-w-full rounded-xl overflow-hidden border border-[var(--vade-border)] bg-white"
              style={{ width: `min(100%, ${40 * width / height}dvh)`, aspectRatio: `${width}/${height}` }}
            >
              <canvas className="w-full h-full block" ref={previewRef} />
              <svg
                className="absolute inset-0 w-full h-full touch-none"
                viewBox={`0 0 ${width} ${height}`}
                aria-label="Annotation lasso selector"
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  pointer.current = e.pointerId;
                  const start = [point(e)];
                  polygonRef.current = start;
                  setPolygon(start);
                }}
                onPointerMove={(e) => {
                  if (pointer.current === e.pointerId && polygonRef.current.length < 512) {
                    const next = [...polygonRef.current, point(e)];
                    polygonRef.current = next;
                    setPolygon(next);
                  }
                }}
                onPointerCancel={() => {
                  pointer.current = null;
                  polygonRef.current = [];
                  setPolygon([]);
                }}
                onPointerUp={(e) => {
                  if (pointer.current !== e.pointerId) return;
                  pointer.current = null;
                  const finalPolygon = polygonRef.current;
                  polygonRef.current = [];
                  const hits = lassoHits(editable, finalPolygon).map((a) => a.id);
                  setSelected(hits);
                  setPolygon([]);
                  setMessage(hits.length ? `Selected ${hits.length} annotation${hits.length === 1 ? '' : 's'}.` : 'No annotations inside lasso.');
                }}
              >
                {editable.map((a) => (
                  <g
                    key={a.id}
                    stroke={selected.includes(a.id) ? '#007cff' : HIGHLIGHT_SEMANTIC_META[a.color]?.swatchHex ?? '#cc9900'}
                    strokeWidth={selected.includes(a.id) ? 6 : 4}
                  >
                    {a.kind === 'ink'
                      ? a.strokes?.map((s, i) => (
                          <polyline key={i} fill="none" points={s.map((p) => `${p.x},${height - p.y}`).join(' ')} />
                        ))
                      : a.rects.map((r, i) => (
                          <rect key={i} x={r.x1} y={height - r.y2} width={r.x2 - r.x1} height={r.y2 - r.y1} fill={selected.includes(a.id) ? '#007cff1a' : 'none'} />
                        ))}
                  </g>
                ))}
                {polygon.length > 0 && (
                  <polygon points={polygon.map((p) => `${p.x},${height - p.y}`).join(' ')} fill="#007cff33" stroke="#007cff" strokeWidth="3" />
                )}
              </svg>
            </div>

            <div className="max-h-40 overflow-y-auto rounded-xl border border-[var(--vade-border)] bg-[var(--vade-surface-subtle)] divide-y divide-[var(--vade-border-subtle)]">
              {editable.map((a, i) => {
                const isChecked = selected.includes(a.id);
                const meta = HIGHLIGHT_SEMANTIC_META[a.color];
                return (
                  <label key={a.id} className="flex items-center gap-2.5 px-3 py-2.5 min-h-[44px] cursor-pointer hover:bg-[var(--vade-surface-card)] transition-colors">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={(e) => setSelected(e.target.checked ? [...selected, a.id] : selected.filter((id) => id !== a.id))}
                    />
                    <span className="w-3 h-3 rounded-full shrink-0 border border-black/15" style={{ backgroundColor: meta?.swatchHex ?? '#cc9900' }} aria-hidden="true" />
                    <span className="text-xs font-medium truncate flex-1">
                      {i + 1}. {a.kind} · {a.noteText || a.selectedText || a.color}
                    </span>
                  </label>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2 text-xs text-[var(--vade-ink-muted)]">
              <span role="status">{chosen.length} selected</span>
              {selected.length > 0 && (
                <button type="button" className="text-[var(--vade-accent-text)] font-medium hover:underline" onClick={() => setSelected([])}>
                  Clear selection
                </button>
              )}
            </div>

            {chosen.length > 0 && (
              <div className="rounded-xl border border-[var(--vade-border)] bg-[var(--vade-surface-subtle)] p-3 space-y-3">
                <div className="space-y-1.5">
                  <span className="block text-xs font-semibold text-[var(--vade-ink)]">Recolor selected</span>
                  <div className="flex flex-wrap gap-2">
                    {HIGHLIGHT_COLOR_LIST.map((c) => {
                      const meta = HIGHLIGHT_SEMANTIC_META[c];
                      return (
                        <button
                          key={c}
                          type="button"
                          title={meta?.label ?? c}
                          aria-label={`Recolor to ${c}`}
                          onClick={() => edit((a) => ({ ...a, color: c }), `Updated color to ${c}.`)}
                          className="min-h-[36px] px-2.5 rounded-lg border border-[var(--vade-border)] bg-[var(--vade-surface-card)] hover:border-[var(--vade-accent)] flex items-center gap-1.5 text-xs capitalize transition-colors"
                        >
                          <span className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0" style={{ backgroundColor: meta?.swatchHex ?? '#cc9900' }} />
                          <span>{c}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="block text-xs font-semibold text-[var(--vade-ink)]">Nudge &amp; scale</span>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                    {([
                      ['Left', -4, 0, 1, ArrowLeft],
                      ['Right', 4, 0, 1, ArrowRight],
                      ['Up', 0, 4, 1, ChevronUp],
                      ['Down', 0, -4, 1, ChevronDown],
                      ['Shrink', 0, 0, 0.9, Minimize2],
                      ['Enlarge', 0, 0, 1.1, Maximize2],
                    ] as const).map(([label, x, y, s, Icon]) => (
                      <button
                        key={label}
                        type="button"
                        className="vade-choice !min-h-[38px] px-2 flex items-center justify-center gap-1 text-xs font-medium"
                        onClick={() => edit((a) => adjustMarkup(a, width, height, x, y, s))}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {chosen.length === 1 && (
                  <form
                    key={chosen[0].id}
                    className="space-y-2"
                    onSubmit={(event) => {
                      event.preventDefault();
                      const noteText = String(new FormData(event.currentTarget).get('description') ?? '').trim();
                      edit((a) => ({ ...a, noteText }), 'Description saved.');
                    }}
                  >
                    <label className="block space-y-1">
                      <span className="block text-xs font-semibold text-[var(--vade-ink)]">Searchable description</span>
                      <textarea name="description" rows={2} className="vade-field text-xs" defaultValue={chosen[0].noteText} placeholder="Add a short note to make this annotation searchable…" />
                    </label>
                    <button type="submit" className="vade-btn-secondary !min-h-[38px] text-xs">Save description</button>
                  </form>
                )}
              </div>
            )}
          </>
        )}
      </VadeDisclosure>

      <div className="rounded-xl border border-[var(--vade-border)] bg-[var(--vade-surface-card)] p-3.5 space-y-3">
        <div>
          <h3 className="text-sm font-semibold text-[var(--vade-ink)]">Quick tool presets</h3>
          <p className="text-xs text-[var(--vade-ink-muted)] mt-0.5">
            Save favorite combinations of tool, color, and pen width so you can switch immediately with one tap.
          </p>
        </div>

        {presets.length > 0 ? (
          <div className="space-y-1.5">
            {presets.map((p) => {
              const meta = HIGHLIGHT_SEMANTIC_META[p.color];
              return (
                <div key={p.name} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onPreset(p)}
                    className="flex-1 min-h-[42px] px-3 py-2 rounded-xl border border-[var(--vade-border)] bg-[var(--vade-surface-subtle)] hover:border-[var(--vade-accent)] flex items-center gap-2.5 text-left text-xs font-medium transition-colors"
                  >
                    <span className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0" style={{ backgroundColor: meta?.swatchHex ?? '#cc9900' }} />
                    <span className="font-semibold text-[var(--vade-ink)] truncate flex-1">{p.name}</span>
                    <span className="text-[var(--vade-ink-muted)] capitalize shrink-0">
                      {TOOL_LABELS[p.tool]}{p.tool === 'pen' ? ` · ${p.width} pt` : ''}
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove preset ${p.name}`}
                    onClick={() => save(presets.filter((v) => v !== p), `Removed “${p.name}”.`)}
                    className="vade-icon-btn !min-w-[40px] !min-h-[40px] text-[var(--vade-ink-muted)] hover:text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-[var(--vade-ink-muted)] rounded-lg bg-[var(--vade-surface-subtle)] px-3 py-2">
            No saved presets yet. Pick a tool and color below, enter a name, and tap Save preset.
          </p>
        )}

        <div className="space-y-2.5 pt-2 border-t border-[var(--vade-border-subtle)]">
          <input
            className="vade-field text-sm"
            aria-label="Preset name"
            placeholder="Preset name (e.g. Drug doses)"
            maxLength={60}
            value={preset.name}
            onChange={(e) => setPreset({ ...preset, name: e.target.value })}
          />
          <div className="space-y-1">
            <span className="block text-xs font-semibold text-[var(--vade-ink)]">Tool</span>
            <VadeSelect
              aria-label="Preset tool"
              value={preset.tool}
              options={[
                { value: 'pen', label: 'Pen' },
                { value: 'highlight', label: 'Highlight' },
                { value: 'underline', label: 'Underline' },
              ]}
              onChange={(next) => setPreset({ ...preset, tool: next as MarkupPreset['tool'] })}
            />
          </div>
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-[var(--vade-ink)]">Color</span>
            <div className="flex flex-wrap gap-2">
              {HIGHLIGHT_COLOR_LIST.map((c) => {
                const meta = HIGHLIGHT_SEMANTIC_META[c];
                const active = preset.color === c;
                return (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setPreset({ ...preset, color: c })}
                    className={`min-h-[36px] px-2.5 rounded-lg border flex items-center gap-1.5 text-xs capitalize transition-colors ${
                      active
                        ? 'border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] font-semibold text-[var(--vade-accent-text)]'
                        : 'border-[var(--vade-border)] bg-[var(--vade-surface-subtle)] text-[var(--vade-ink)]'
                    }`}
                  >
                    <span className="w-3.5 h-3.5 rounded-full border border-black/15 flex items-center justify-center shrink-0" style={{ backgroundColor: meta?.swatchHex ?? '#cc9900' }}>
                      {active && <Check className="w-2.5 h-2.5 text-white drop-shadow" aria-hidden="true" />}
                    </span>
                    <span>{c}</span>
                  </button>
                );
              })}
            </div>
          </div>
          {preset.tool === 'pen' && (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--vade-ink)]">Pen thickness</span>
                <span className="font-mono-num text-[var(--vade-ink-muted)]">{preset.width} pt</span>
              </div>
              <input
                type="range"
                className="w-full"
                min="1"
                max="12"
                step=".1"
                value={preset.width}
                onChange={(e) => setPreset({ ...preset, width: Number(e.target.value) })}
              />
            </div>
          )}
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              className="vade-btn-secondary flex-1"
              disabled={!preset.name.trim()}
              onClick={() => {
                const normalized = { ...preset, name: preset.name.trim() };
                save([...presets.filter((p) => p.name.trim() !== normalized.name), normalized], `Saved preset “${normalized.name}”.`);
              }}
            >
              Save preset
            </button>
            <button type="button" className="vade-btn-primary flex-1" onClick={() => onPreset(preset)}>
              Apply tool
            </button>
          </div>
        </div>
      </div>

      {message && <p role="status" className="text-xs font-medium text-[var(--vade-accent-text)]">{message}</p>}
    </WorkspaceSheet>
  );
}
