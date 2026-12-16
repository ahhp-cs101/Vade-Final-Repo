const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/mathjaxRenderer-DtRF3Hjb.js","assets/rolldown-runtime-C78Zp_UF.js"])))=>i.map(i=>d[i]);
import { n as __toESM } from "./rolldown-runtime-C78Zp_UF.js";
import { i as require_react, r as require_react_dom, t as require_jsx_runtime } from "./react-vendor-CWbqSnoh.js";
import { An as ArrowLeftRight, B as Plus, C as Sparkles, Dn as ArrowUpDown, Ht as Eye, I as RotateCcw, J as Paperclip, Lt as FlaskConical, Rt as Film, St as ImageOff, Wt as ExternalLink, X as OctagonAlert, Y as Palette, _ as Table2, an as CircleQuestionMark, bn as BookOpen, d as TriangleAlert, dn as ChevronRight, et as Minus, fn as ChevronLeft, g as TextAlignCenter, gt as Lightbulb, h as TextAlignEnd, mn as Check, nt as MessageSquareQuote, o as Volume2, on as CircleCheck, p as TextAlignStart, pn as ChevronDown, qt as Download, r as X, s as Upload, st as LoaderCircle, ut as ListTodo, w as SlidersHorizontal, xt as Info, yn as BookPlus, z as Quote, zt as FileText } from "./ui-vendor-Bm-vUtlk.js";
import { P as getNoteMediaBlob } from "./vadeStorage-DCEVdsW2.js";
import { _ as latexToSpokenText, d as serializeTableSizingComment, g as formatLatexDisplayFallback, i as clampTableRowHeight, l as parseTableSizingCommentLine, n as OBSIDIAN_CALLOUT_TEMPLATE, o as parseInlineMarkdown, r as clampTableColWidth, s as parseMarkdownDocument, t as MARKDOWN_TABLE_TEMPLATE } from "./markdownEngine-2-irQ3tz.js";
import { B as formatCompactByteSize, F as classifyNoteMediaFile, V as formatMediaKindLabel, q as resolveAttachmentTarget, v as saveBinaryFileWithAndroidSafFallback, z as extractTargetPathAndPage } from "./nativeSafBridge-Bu-O9h3X.js";
import { r as useScrollLock, t as useBackHandler } from "./backNavigation-ClvomH0w.js";
import { p as openPdfDocumentFromBlob } from "./pdfReaderEngine-Bk5jga6D.js";
import { i as loadOrGetNoteMediaUrl, r as getCachedNoteMediaUrl } from "./noteMediaCache-CUdjrzKu.js";
import { B as __vitePreload } from "./mupdf-vendor-Cqf34nDm.js";
import { a as NOTE_FONT_OPTIONS, c as NOTE_SPACING_OPTIONS, i as NOTE_CARD_STYLE_OPTIONS, l as buildCalloutMarkdown, n as DEFAULT_NOTE_APPEARANCE, o as NOTE_MEASURE_OPTIONS, r as NOTE_ACCENT_TONES, s as NOTE_SIZE_OPTIONS, t as CALLOUT_VISUAL_PRESETS, u as getNoteStyledCanvasPresentation } from "./noteAppearance-B46F5IEj.js";
import { _ as resolveReadableWordRange, b as splitTextIntoWordTokens, i as computeBionicSplit } from "./bionicReading-BHPj6982.js";
import { t as useDialogFocus } from "./focusManagement-BWsW1hTO.js";
import { n as useKeyboardViewport } from "./keyboardViewport-P65RSyUK.js";
// src/components/MathJaxFormula.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var cachedCompiler = null;
var pendingCompilerPromise = null;
function ensureMathJaxVersionGlobal() {
	const g = globalThis;
	if (typeof g.PACKAGE_VERSION === "undefined") g.PACKAGE_VERSION = "3.2.1";
}
function loadMathJaxCompiler() {
	if (cachedCompiler) return Promise.resolve(cachedCompiler);
	if (!pendingCompilerPromise) {
		ensureMathJaxVersionGlobal();
		pendingCompilerPromise = __vitePreload(() => import("./mathjaxRenderer-DtRF3Hjb.js").then((mod) => {
			cachedCompiler = mod.compileTeXToSvgAst;
			return mod.compileTeXToSvgAst;
		}), __vite__mapDeps([0,1])).catch((err) => {
			pendingCompilerPromise = null;
			throw err;
		});
	}
	return pendingCompilerPromise;
}
var ATTR_NAME_MAP = {
	class: "className",
	for: "htmlFor",
	tabindex: "tabIndex",
	"stroke-width": "strokeWidth",
	"stroke-dasharray": "strokeDasharray",
	"stroke-dashoffset": "strokeDashoffset",
	"stroke-linecap": "strokeLinecap",
	"stroke-linejoin": "strokeLinejoin",
	"stroke-miterlimit": "strokeMiterlimit",
	"stroke-opacity": "strokeOpacity",
	"fill-opacity": "fillOpacity",
	"fill-rule": "fillRule",
	"clip-rule": "clipRule",
	"clip-path": "clipPath",
	"font-family": "fontFamily",
	"font-size": "fontSize",
	"font-style": "fontStyle",
	"font-weight": "fontWeight",
	"text-anchor": "textAnchor",
	"dominant-baseline": "dominantBaseline",
	"alignment-baseline": "alignmentBaseline",
	"xlink:href": "xlinkHref",
	"xmlns:xlink": "xmlnsXlink",
	"xml:space": "xmlSpace"
};
function parseCssStyleText(cssText) {
	const style = {};
	for (const decl of cssText.split(";")) {
		const colonIdx = decl.indexOf(":");
		if (colonIdx <= 0) continue;
		const rawProp = decl.slice(0, colonIdx).trim();
		const rawVal = decl.slice(colonIdx + 1).trim();
		if (!rawProp || !rawVal) continue;
		const camelProp = rawProp.replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
		style[camelProp] = rawVal;
	}
	return style;
}
function renderAstNode(node, key) {
	if (node.type === "text") return node.value;
	const props = { key };
	for (const [rawName, value] of Object.entries(node.attrs)) {
		const reactName = ATTR_NAME_MAP[rawName] ?? rawName;
		props[reactName] = value;
	}
	if (node.styleText) props.style = parseCssStyleText(node.styleText);
	const children = node.children.map((child, idx) => renderAstNode(child, `${key}-${idx}`));
	return import_react.createElement(node.tag, props, ...children);
}
var MathJaxFormula = import_react.memo(({ tex, display = false, compact = false }) => {
	const [compiler, setCompiler] = (0, import_react.useState)(() => cachedCompiler);
	(0, import_react.useEffect)(() => {
		if (compiler) return;
		let active = true;
		loadMathJaxCompiler().then((fn) => {
			if (active) setCompiler(() => fn);
		}).catch(() => {});
		return () => {
			active = false;
		};
	}, [compiler]);
	const spokenLabel = (0, import_react.useMemo)(() => latexToSpokenText(tex) || tex, [tex]);
	const readableFallback = (0, import_react.useMemo)(() => formatLatexDisplayFallback(tex) || tex, [tex]);
	const renderedElement = (0, import_react.useMemo)(() => {
		if (!compiler || !tex.trim()) return null;
		try {
			return renderAstNode(compiler(tex, display), "mjx");
		} catch {
			return null;
		}
	}, [
		compiler,
		tex,
		display
	]);
	if (!renderedElement) {
		if (display) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			role: "math",
			"aria-label": spokenLabel,
			"data-testid": "mathjax-display",
			className: `max-w-full overflow-x-auto overscroll-x-contain text-center text-inherit ${compact ? "my-1.5 text-xs" : "my-2.5 text-sm"}`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "inline-block px-2 py-1 font-serif tracking-wide",
				children: readableFallback
			})
		});
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			role: "math",
			"aria-label": spokenLabel,
			"data-testid": "mathjax-inline",
			className: "inline align-baseline mx-[0.04em] text-inherit",
			children: readableFallback
		});
	}
	if (display) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "math",
		"aria-label": spokenLabel,
		"data-testid": "mathjax-display",
		"data-mjx-jax": "SVG",
		"data-mjx-display": "true",
		className: `vade-mathjax max-w-full overflow-x-auto overscroll-x-contain text-center text-inherit ${compact ? "my-1.5 py-0.5 text-[0.95em]" : "my-2.5 py-1"}`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "inline-block max-w-none",
			children: renderedElement
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		role: "math",
		"aria-label": spokenLabel,
		"data-testid": "mathjax-inline",
		"data-mjx-jax": "SVG",
		className: "vade-mathjax inline align-baseline mx-[0.08em] text-inherit",
		children: renderedElement
	});
});
MathJaxFormula.displayName = "MathJaxFormula";
// src/components/NoteMediaRenderer.tsx
var NoteMediaRenderer = ({ src, alt, width, height, pageNumber, noteMediaList = [], noteFolderSegments, standalone = false, compact = false, onOpenLightbox, onRelinkMissingMedia, onImportToLibrary }) => {
	const resolved = resolveAttachmentTarget(src, noteMediaList, noteFolderSegments);
	const resolvedMeta = resolved?.meta ?? null;
	const effectivePage = pageNumber ?? resolved?.pageNumber ?? 1;
	const isExternalHttp = !resolvedMeta && /^https?:\/\//i.test(src.trim());
	const { cleanTarget } = extractTargetPathAndPage(src);
	const fallbackName = cleanTarget.split(/[\\/]/).filter(Boolean).pop() || resolvedMeta?.fileName || alt || "Attachment";
	const kind = (resolvedMeta ? {
		kind: resolvedMeta.kind,
		mimeType: resolvedMeta.mimeType
	} : classifyNoteMediaFile(fallbackName))?.kind ?? "image";
	const [objectUrl, setObjectUrl] = (0, import_react.useState)(() => resolvedMeta ? getCachedNoteMediaUrl(resolvedMeta.id) : isExternalHttp ? src.trim() : void 0);
	const [loadingUrl, setLoadingUrl] = (0, import_react.useState)(Boolean(resolvedMeta && !getCachedNoteMediaUrl(resolvedMeta.id)));
	const [renderFailed, setRenderFailed] = (0, import_react.useState)(false);
	const pdfThumbCanvasRef = (0, import_react.useRef)(null);
	const [pdfPageCount, setPdfPageCount] = (0, import_react.useState)(0);
	const [pdfThumbReady, setPdfThumbReady] = (0, import_react.useState)(false);
	const [pdfThumbFailed, setPdfThumbFailed] = (0, import_react.useState)(false);
	const relinkInputRef = (0, import_react.useRef)(null);
	const [relinking, setRelinking] = (0, import_react.useState)(false);
	const [importingPdf, setImportingPdf] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!resolvedMeta) {
			setObjectUrl(isExternalHttp ? src.trim() : void 0);
			setLoadingUrl(false);
			return;
		}
		if (resolvedMeta.kind === "pdf") {
			setLoadingUrl(false);
			return;
		}
		const cached = getCachedNoteMediaUrl(resolvedMeta.id);
		if (cached) {
			setObjectUrl(cached);
			setLoadingUrl(false);
			setRenderFailed(false);
			return;
		}
		let cancelled = false;
		setLoadingUrl(true);
		setRenderFailed(false);
		loadOrGetNoteMediaUrl(resolvedMeta.id).then((url) => {
			if (cancelled) return;
			setObjectUrl(url);
			setLoadingUrl(false);
			if (!url) setRenderFailed(true);
		});
		return () => {
			cancelled = true;
		};
	}, [
		resolvedMeta,
		isExternalHttp,
		src
	]);
	(0, import_react.useEffect)(() => {
		if (!resolvedMeta || resolvedMeta.kind !== "pdf") return;
		let cancelled = false;
		let handleRef = null;
		setPdfThumbReady(false);
		setPdfThumbFailed(false);
		(async () => {
			try {
				const blob = await getNoteMediaBlob(resolvedMeta.id);
				if (!blob || cancelled) {
					if (!cancelled) setPdfThumbFailed(true);
					return;
				}
				const handle = await openPdfDocumentFromBlob(blob);
				handleRef = handle;
				if (cancelled) {
					handle.destroy();
					return;
				}
				const total = handle.pdfDoc.numPages;
				setPdfPageCount(total);
				const clampedPage = Math.max(1, Math.min(total, effectivePage));
				const page = await handle.pdfDoc.getPage(clampedPage);
				if (cancelled) return;
				const canvas = pdfThumbCanvasRef.current;
				if (!canvas) return;
				const base = page.getViewport({ scale: 1 });
				const targetW = compact ? 96 : 124;
				const dpr = Math.min(2, typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1);
				const scale = targetW / Math.max(1, base.width) * dpr;
				const viewport = page.getViewport({ scale });
				canvas.width = Math.max(1, Math.floor(viewport.width));
				canvas.height = Math.max(1, Math.floor(viewport.height));
				canvas.style.width = `${Math.round(viewport.width / dpr)}px`;
				canvas.style.height = `${Math.round(viewport.height / dpr)}px`;
				const ctx = canvas.getContext("2d");
				if (!ctx) return;
				await page.render({
					canvasContext: ctx,
					viewport,
					canvas
				}).promise;
				if (!cancelled) setPdfThumbReady(true);
			} catch {
				if (!cancelled) setPdfThumbFailed(true);
			} finally {
				if (handleRef) handleRef.destroy();
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [
		resolvedMeta,
		effectivePage,
		compact
	]);
	const handleSaveCopy = async () => {
		if (!resolvedMeta) return;
		const blob = await getNoteMediaBlob(resolvedMeta.id);
		if (!blob) return;
		const bytes = new Uint8Array(await blob.arrayBuffer());
		await saveBinaryFileWithAndroidSafFallback(resolvedMeta.fileName, bytes, resolvedMeta.mimeType || blob.type || "application/octet-stream");
	};
	const handleImportPdf = async () => {
		if (!resolvedMeta || !onImportToLibrary || importingPdf) return;
		setImportingPdf(true);
		try {
			await onImportToLibrary(resolvedMeta);
		} finally {
			setImportingPdf(false);
		}
	};
	const handleRelinkFilePicked = async (e) => {
		const file = e.target.files?.[0];
		e.target.value = "";
		if (!file || !onRelinkMissingMedia) return;
		setRelinking(true);
		try {
			await onRelinkMissingMedia(src, file);
		} finally {
			setRelinking(false);
		}
	};
	if (!resolvedMeta && !isExternalHttp) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(standalone ? "div" : "span", {
		"data-testid": "note-media-missing",
		className: `${standalone ? "my-2 flex" : "inline-flex my-1"} items-center justify-between gap-3 rounded-xl border border-dashed border-[var(--vade-border)] eink:border-black eink-dark:border-white bg-slate-50/75 dark:bg-[#0E1319]/80 eink:bg-white eink-dark:bg-black px-3.5 py-2.5 text-xs`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "flex items-center gap-2.5 min-w-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "w-8 h-8 rounded-lg border border-[var(--vade-border-subtle)] eink:border-black/40 eink-dark:border-white/40 flex items-center justify-center shrink-0 text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white",
				children: kind === "image" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageOff, {
					className: "w-4 h-4",
					"aria-hidden": "true"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Paperclip, {
					className: "w-4 h-4",
					"aria-hidden": "true"
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "min-w-0 block",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white truncate",
					children: alt || fallbackName
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "block text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
					children: [formatMediaKindLabel(kind), " · Not stored offline yet"]
				})]
			})]
		}), onRelinkMissingMedia && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			ref: relinkInputRef,
			type: "file",
			accept: ".png,.jpg,.jpeg,.webp,.gif,.svg,.bmp,.avif,.mp3,.wav,.m4a,.ogg,.oga,.opus,.aac,.flac,.weba,.mp4,.m4v,.webm,.mov,.ogv,.pdf,image/*,audio/*,video/*,application/pdf",
			className: "hidden",
			onChange: (e) => void handleRelinkFilePicked(e)
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			disabled: relinking,
			onClick: () => relinkInputRef.current?.click(),
			className: "vade-btn-secondary min-h-[40px] px-3 text-xs shrink-0",
			children: [relinking ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
				className: "w-3.5 h-3.5 animate-spin",
				"aria-hidden": "true"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, {
				className: "w-3.5 h-3.5",
				"aria-hidden": "true"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Attach" })]
		})] })]
	});
	if (kind === "image") {
		if (renderFailed) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			"data-testid": "note-media-error",
			className: "inline-flex items-center gap-2 rounded-xl border border-dashed border-[var(--vade-border)] px-3 py-2 text-xs text-slate-500 dark:text-slate-400",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageOff, {
				className: "w-4 h-4 shrink-0",
				"aria-hidden": "true"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "truncate",
				children: alt || fallbackName
			})]
		});
		const displayCaption = alt.trim();
		const imgStyle = {
			...width ? {
				width: `${width}px`,
				maxWidth: "100%"
			} : { maxWidth: "100%" },
			...height ? { maxHeight: `${height}px` } : { maxHeight: compact ? "240px" : "480px" }
		};
		const imageControl = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			"data-testid": "note-media-image-btn",
			onClick: () => {
				if (!objectUrl) return;
				onOpenLightbox?.({
					kind: "image",
					srcUrl: objectUrl,
					mediaId: resolvedMeta?.id,
					mediaMeta: resolvedMeta ?? void 0,
					title: displayCaption || fallbackName,
					fileName: resolvedMeta?.fileName ?? fallbackName,
					mimeType: resolvedMeta?.mimeType,
					sizeBytes: resolvedMeta?.sizeBytes
				});
			},
			"aria-label": `Inspect image: ${displayCaption || fallbackName}`,
			className: "group inline-block max-w-full rounded-xl overflow-hidden border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50 dark:bg-[#0B0E11] eink:bg-white eink-dark:bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--vade-accent)]",
			children: loadingUrl || !objectUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "flex items-center justify-center gap-2 px-6 py-8 text-xs font-mono-num text-slate-500",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
					className: "w-4 h-4 animate-spin",
					"aria-hidden": "true"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Loading image…" })]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: objectUrl,
				alt: displayCaption || fallbackName,
				loading: "lazy",
				style: imgStyle,
				onError: () => setRenderFailed(true),
				className: "block h-auto object-contain eink-monochrome-media transition-opacity group-hover:opacity-95"
			})
		});
		if (!standalone) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "inline-block align-middle my-1 max-w-full",
			children: imageControl
		});
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figure", {
			"data-testid": "note-media-figure",
			className: "my-2 space-y-1.5 max-w-full",
			children: [imageControl, (displayCaption || resolvedMeta) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figcaption", {
				className: "text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
				children: [displayCaption || resolvedMeta?.fileName, resolvedMeta ? ` · ${formatCompactByteSize(resolvedMeta.sizeBytes)}` : ""]
			})]
		});
	}
	if (kind === "audio") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(standalone ? "div" : "span", {
		"data-testid": "note-media-audio-card",
		className: `${standalone ? "my-2 block" : "inline-block my-1 align-middle"} w-full max-w-lg rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black px-3.5 py-2.5 space-y-2`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "flex items-center justify-between gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "flex items-center gap-2 min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {
					className: "w-4 h-4 shrink-0 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white",
					"aria-hidden": "true"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "min-w-0 block",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate",
						children: alt.trim() || fallbackName
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "block text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
						children: ["Audio", resolvedMeta ? ` · ${formatCompactByteSize(resolvedMeta.sizeBytes)}` : ""]
					})]
				})]
			}), resolvedMeta && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => void handleSaveCopy(),
				"aria-label": `Save copy of ${resolvedMeta.fileName}`,
				className: "vade-icon-btn min-w-[44px] min-h-[44px]",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
					className: "w-3.5 h-3.5",
					"aria-hidden": "true"
				})
			})]
		}), objectUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("audio", {
			controls: true,
			preload: "metadata",
			src: objectUrl,
			className: "w-full h-10"
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "block text-[11px] font-mono-num text-slate-500 py-1",
			children: loadingUrl ? "Loading audio clip…" : "Audio unavailable"
		})]
	});
	if (kind === "video") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(standalone ? "figure" : "span", {
		"data-testid": "note-media-video-card",
		className: `${standalone ? "my-2 block" : "inline-block my-1 align-middle"} w-full max-w-xl rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black overflow-hidden`,
		children: [objectUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
			controls: true,
			playsInline: true,
			preload: "metadata",
			src: objectUrl,
			style: { maxHeight: compact ? "240px" : "420px" },
			className: "w-full bg-black eink-monochrome-media block"
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "flex items-center justify-center gap-2 py-8 text-xs font-mono-num text-slate-500",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Film, {
				className: "w-4 h-4",
				"aria-hidden": "true"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: loadingUrl ? "Loading video…" : "Video unavailable" })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "flex items-center justify-between gap-2 px-3.5 py-2 border-t border-[var(--vade-border-subtle)] eink:border-black/40 eink-dark:border-white/40",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "min-w-0 block",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block text-xs font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white truncate",
					children: alt.trim() || fallbackName
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "block text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
					children: ["Video", resolvedMeta ? ` · ${formatCompactByteSize(resolvedMeta.sizeBytes)}` : ""]
				})]
			}), resolvedMeta && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => void handleSaveCopy(),
				"aria-label": `Save copy of ${resolvedMeta.fileName}`,
				className: "vade-icon-btn min-w-[44px] min-h-[44px]",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
					className: "w-3.5 h-3.5",
					"aria-hidden": "true"
				})
			})]
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(standalone ? "div" : "span", {
		"data-testid": "note-media-pdf-card",
		className: `${standalone ? "my-2 flex" : "inline-flex my-1 align-middle"} w-full max-w-xl items-start gap-3 rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black p-3`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: () => {
				if (!resolvedMeta) return;
				onOpenLightbox?.({
					kind: "pdf",
					mediaId: resolvedMeta.id,
					mediaMeta: resolvedMeta,
					title: alt.trim() || resolvedMeta.fileName,
					fileName: resolvedMeta.fileName,
					mimeType: resolvedMeta.mimeType,
					sizeBytes: resolvedMeta.sizeBytes,
					initialPage: effectivePage
				});
			},
			disabled: !resolvedMeta,
			"aria-label": `Inspect PDF: ${alt.trim() || fallbackName}`,
			className: "shrink-0 rounded-lg border border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white bg-slate-50 dark:bg-[#0B0E11] eink:bg-neutral-50 eink-dark:bg-black overflow-hidden flex items-center justify-center min-w-[78px] min-h-[104px]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
				ref: pdfThumbCanvasRef,
				className: `${pdfThumbReady ? "block" : "hidden"} eink-monochrome-media`
			}), !pdfThumbReady && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "flex flex-col items-center justify-center gap-1 px-3 py-5 text-[11px] font-mono-num text-slate-500",
				children: [pdfThumbFailed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, {
					className: "w-5 h-5",
					"aria-hidden": "true"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
					className: "w-4 h-4 animate-spin",
					"aria-hidden": "true"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "PDF" })]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "min-w-0 flex-1 flex flex-col justify-between gap-2.5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "block space-y-0.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block text-sm font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white break-words",
					children: alt.trim() || fallbackName
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "block text-xs font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
					children: [
						"PDF",
						pdfPageCount > 0 ? ` · p. ${Math.min(pdfPageCount, effectivePage)} of ${pdfPageCount}` : effectivePage > 1 ? ` · p. ${effectivePage}` : "",
						resolvedMeta ? ` · ${formatCompactByteSize(resolvedMeta.sizeBytes)}` : ""
					]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "flex flex-wrap items-center gap-2",
				children: resolvedMeta ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-testid": "note-media-pdf-inspect-btn",
						onClick: () => onOpenLightbox?.({
							kind: "pdf",
							mediaId: resolvedMeta.id,
							mediaMeta: resolvedMeta,
							title: alt.trim() || resolvedMeta.fileName,
							fileName: resolvedMeta.fileName,
							mimeType: resolvedMeta.mimeType,
							sizeBytes: resolvedMeta.sizeBytes,
							initialPage: effectivePage
						}),
						className: "vade-btn-secondary min-h-[40px] px-3 text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, {
							className: "w-3.5 h-3.5 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Inspect Pages" })]
					}),
					onImportToLibrary && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-testid": "note-media-pdf-import-library-btn",
						disabled: importingPdf,
						onClick: () => void handleImportPdf(),
						className: "vade-btn-secondary min-h-[40px] px-3 text-xs",
						children: [importingPdf ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
							className: "w-3.5 h-3.5 shrink-0 animate-spin",
							"aria-hidden": "true"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookPlus, {
							className: "w-3.5 h-3.5 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Import to Library" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => void handleSaveCopy(),
						className: "vade-btn-secondary min-h-[40px] px-3 text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
							className: "w-3.5 h-3.5 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Save Copy" })]
					})
				] }) : isExternalHttp && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					href: src.trim(),
					target: "_blank",
					rel: "noopener noreferrer",
					className: "vade-btn-secondary min-h-[40px] px-3 text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, {
						className: "w-3.5 h-3.5 shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open PDF" })]
				})
			})]
		})]
	});
};
// src/components/NoteMediaLightbox.tsx
var import_react_dom = require_react_dom();
var MIN_ZOOM = 1;
var MAX_ZOOM = 3;
var ZOOM_STEPS = [
	1,
	1.5,
	2,
	2.5,
	3
];
var NoteMediaLightbox = ({ media, displayTheme, onImportToLibrary, onClose }) => {
	const dialogRef = (0, import_react.useRef)(null);
	const canvasRef = (0, import_react.useRef)(null);
	const pdfHandleRef = (0, import_react.useRef)(null);
	const lastTapAtRef = (0, import_react.useRef)(0);
	const panDragRef = (0, import_react.useRef)(null);
	const [zoom, setZoom] = (0, import_react.useState)(1);
	const [pan, setPan] = (0, import_react.useState)({
		x: 0,
		y: 0
	});
	const [showOriginalColors, setShowOriginalColors] = (0, import_react.useState)(false);
	const [imgError, setImgError] = (0, import_react.useState)(false);
	const [pdfPage, setPdfPage] = (0, import_react.useState)(() => Math.max(1, media.initialPage ?? 1));
	const [pdfTotalPages, setPdfTotalPages] = (0, import_react.useState)(0);
	const [pdfLoading, setPdfLoading] = (0, import_react.useState)(media.kind === "pdf");
	const [pdfError, setPdfError] = (0, import_react.useState)(null);
	const [downloading, setDownloading] = (0, import_react.useState)(false);
	const [importingToLibrary, setImportingToLibrary] = (0, import_react.useState)(false);
	const isEink = displayTheme === "eink" || displayTheme === "eink-dark";
	const isDark = displayTheme === "dark" || displayTheme === "eink-dark";
	useScrollLock(true);
	useDialogFocus(true, { containerRef: dialogRef });
	useBackHandler(() => {
		onClose();
		return true;
	}, true, { dismissOnEscape: true });
	const clampPan = (0, import_react.useCallback)((nextX, nextY, currentZoom) => {
		if (currentZoom <= 1.02) return {
			x: 0,
			y: 0
		};
		const vw = typeof window !== "undefined" ? window.innerWidth || 800 : 800;
		const vh = typeof window !== "undefined" ? window.innerHeight || 600 : 600;
		const maxX = Math.max(80, Math.round(vw * (currentZoom - 1) * .6));
		const maxY = Math.max(80, Math.round(vh * (currentZoom - 1) * .6));
		return {
			x: Math.max(-maxX, Math.min(maxX, nextX)),
			y: Math.max(-maxY, Math.min(maxY, nextY))
		};
	}, []);
	(0, import_react.useEffect)(() => {
		setPan((prev) => clampPan(prev.x, prev.y, zoom));
	}, [zoom, clampPan]);
	(0, import_react.useEffect)(() => {
		setPan({
			x: 0,
			y: 0
		});
	}, [
		media.mediaId,
		media.srcUrl,
		pdfPage
	]);
	const stepZoom = (0, import_react.useCallback)((direction) => {
		setZoom((prev) => {
			if (direction > 0) return ZOOM_STEPS.find((s) => s > prev + .05) ?? MAX_ZOOM;
			const lower = ZOOM_STEPS.filter((s) => s < prev - .05);
			return lower.length > 0 ? lower[lower.length - 1] : MIN_ZOOM;
		});
	}, []);
	(0, import_react.useEffect)(() => {
		if (media.kind !== "pdf" || !media.mediaId) return;
		let cancelled = false;
		setPdfLoading(true);
		setPdfError(null);
		(async () => {
			try {
				const blob = await getNoteMediaBlob(media.mediaId);
				if (!blob) throw new Error("Attachment file was not found in local offline storage.");
				const handle = await openPdfDocumentFromBlob(blob);
				if (cancelled) {
					handle.destroy();
					return;
				}
				pdfHandleRef.current = handle;
				setPdfTotalPages(handle.pdfDoc.numPages);
				setPdfPage((prev) => Math.max(1, Math.min(handle.pdfDoc.numPages, prev)));
			} catch (err) {
				if (!cancelled) setPdfError(err instanceof Error ? err.message : "Unable to open embedded PDF.");
			} finally {
				if (!cancelled) setPdfLoading(false);
			}
		})();
		return () => {
			cancelled = true;
			const active = pdfHandleRef.current;
			pdfHandleRef.current = null;
			if (active) active.destroy();
		};
	}, [media.kind, media.mediaId]);
	(0, import_react.useEffect)(() => {
		if (media.kind !== "pdf") return;
		const handle = pdfHandleRef.current;
		const canvas = canvasRef.current;
		if (!handle || !canvas || pdfTotalPages <= 0) return;
		let cancelled = false;
		let renderTask = null;
		setPdfLoading(true);
		(async () => {
			try {
				const page = await handle.pdfDoc.getPage(pdfPage);
				if (cancelled) return;
				const baseViewport = page.getViewport({ scale: 1 });
				const fitScale = Math.min(880, Math.max(300, (window.innerWidth || 800) - 48)) / Math.max(1, baseViewport.width);
				const dpr = Math.min(2.2, window.devicePixelRatio || 1);
				const viewport = page.getViewport({ scale: fitScale * zoom * dpr });
				canvas.width = Math.max(1, Math.floor(viewport.width));
				canvas.height = Math.max(1, Math.floor(viewport.height));
				canvas.style.width = `${Math.round(viewport.width / dpr)}px`;
				canvas.style.height = `${Math.round(viewport.height / dpr)}px`;
				const ctx = canvas.getContext("2d");
				if (!ctx) return;
				ctx.clearRect(0, 0, canvas.width, canvas.height);
				renderTask = page.render({
					canvasContext: ctx,
					viewport,
					canvas
				});
				await renderTask.promise;
				if (!cancelled) setPdfError(null);
			} catch (err) {
				if (!cancelled) {
					if (!(err instanceof Error ? err.message : String(err)).toLowerCase().includes("cancel")) setPdfError("Unable to render this PDF page.");
				}
			} finally {
				if (!cancelled) setPdfLoading(false);
			}
		})();
		return () => {
			cancelled = true;
			try {
				renderTask?.cancel();
			} catch {}
		};
	}, [
		media.kind,
		pdfPage,
		pdfTotalPages,
		zoom
	]);
	(0, import_react.useEffect)(() => {
		const handleKey = (e) => {
			if (e.key === "+" || e.key === "=") {
				e.preventDefault();
				stepZoom(1);
			} else if (e.key === "-" || e.key === "_") {
				e.preventDefault();
				stepZoom(-1);
			} else if (e.key === "0") {
				e.preventDefault();
				setZoom(1);
			} else if (media.kind === "pdf" && e.key === "ArrowLeft") {
				e.preventDefault();
				setPdfPage((p) => Math.max(1, p - 1));
			} else if (media.kind === "pdf" && e.key === "ArrowRight") {
				e.preventDefault();
				setPdfPage((p) => pdfTotalPages > 0 ? Math.min(pdfTotalPages, p + 1) : p);
			}
		};
		window.addEventListener("keydown", handleKey);
		return () => window.removeEventListener("keydown", handleKey);
	}, [
		media.kind,
		pdfTotalPages,
		stepZoom
	]);
	const handleDownload = async () => {
		if (downloading) return;
		setDownloading(true);
		try {
			if (media.mediaId) {
				const blob = await getNoteMediaBlob(media.mediaId);
				if (blob) {
					const bytes = new Uint8Array(await blob.arrayBuffer());
					await saveBinaryFileWithAndroidSafFallback(media.fileName, bytes, media.mimeType || blob.type || "application/octet-stream");
					return;
				}
			}
			if (media.srcUrl && typeof document !== "undefined") {
				const a = document.createElement("a");
				a.href = media.srcUrl;
				a.download = media.fileName;
				a.target = "_blank";
				a.rel = "noopener noreferrer";
				document.body.appendChild(a);
				a.click();
				document.body.removeChild(a);
			}
		} finally {
			setDownloading(false);
		}
	};
	const handleImportToLibraryClick = async () => {
		if (!media.mediaMeta || !onImportToLibrary || importingToLibrary) return;
		setImportingToLibrary(true);
		try {
			await onImportToLibrary(media.mediaMeta);
		} finally {
			setImportingToLibrary(false);
		}
	};
	const handleImageDoubleTap = () => {
		const now = Date.now();
		if (now - lastTapAtRef.current < 280) {
			setZoom((prev) => {
				const next = prev > 1.1 ? 1 : 2;
				if (next <= 1.05) setPan({
					x: 0,
					y: 0
				});
				return next;
			});
			lastTapAtRef.current = 0;
		} else lastTapAtRef.current = now;
	};
	const handlePanPointerDown = (e) => {
		if (zoom <= 1.02) return;
		if (e.button !== 0 && e.pointerType === "mouse") return;
		panDragRef.current = {
			pointerId: e.pointerId,
			startX: e.clientX,
			startY: e.clientY,
			origX: pan.x,
			origY: pan.y,
			moved: false
		};
		e.currentTarget.setPointerCapture?.(e.pointerId);
	};
	const handlePanPointerMove = (e) => {
		const drag = panDragRef.current;
		if (!drag || drag.pointerId !== e.pointerId) return;
		const dx = e.clientX - drag.startX;
		const dy = e.clientY - drag.startY;
		if (Math.hypot(dx, dy) > 4) drag.moved = true;
		setPan(clampPan(drag.origX + dx, drag.origY + dy, zoom));
	};
	const handlePanPointerUp = (e) => {
		const drag = panDragRef.current;
		if (!drag || drag.pointerId !== e.pointerId) return;
		panDragRef.current = null;
		try {
			e.currentTarget.releasePointerCapture?.(e.pointerId);
		} catch {}
	};
	const content = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: dialogRef,
		role: "dialog",
		"aria-modal": "true",
		"aria-label": media.title,
		"data-testid": "note-media-lightbox",
		className: "fixed inset-0 z-[70] flex flex-col bg-neutral-950/95 eink:bg-white eink-dark:bg-black text-white eink:text-black eink-dark:text-white",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "shrink-0 px-3 sm:px-5 py-2.5 flex items-center justify-between gap-3 border-b border-white/15 eink:border-b-[1.5px] eink:border-black eink-dark:border-b-[1.5px] eink-dark:border-white bg-neutral-950/90 eink:bg-white eink-dark:bg-black pt-safe",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex items-center gap-2.5",
					children: [media.kind === "pdf" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, {
						className: "w-4 h-4 shrink-0 text-[var(--vade-accent)] eink:text-black eink-dark:text-white",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-semibold truncate",
							children: media.title || media.fileName
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] font-mono-num opacity-75 truncate",
							children: [
								media.fileName,
								media.sizeBytes ? ` · ${formatCompactByteSize(media.sizeBytes)}` : "",
								media.kind === "pdf" && pdfTotalPages > 0 ? ` · Page ${pdfPage} of ${pdfTotalPages}` : ""
							]
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5 shrink-0",
					children: [
						isEink && media.kind === "image" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setShowOriginalColors((v) => !v),
							className: "min-h-[38px] px-2.5 rounded-lg border border-current text-xs font-medium inline-flex items-center gap-1.5",
							title: "Toggle E-Ink monochrome filter",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden sm:inline",
								children: showOriginalColors ? "Monochrome" : "Original"
							})]
						}),
						media.kind === "pdf" && media.mediaMeta && onImportToLibrary && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => void handleImportToLibraryClick(),
							disabled: importingToLibrary,
							"aria-label": "Import PDF to Library",
							"data-testid": "note-media-lightbox-import-library",
							className: "min-h-[40px] px-2.5 rounded-lg border border-white/25 eink:border-black eink-dark:border-white text-xs font-medium inline-flex items-center gap-1.5 hover:bg-white/10 transition-colors",
							children: [importingToLibrary ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
								className: "w-3.5 h-3.5 animate-spin",
								"aria-hidden": "true"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookPlus, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden sm:inline",
								children: "Add to Library"
							})]
						}),
						(media.mediaId || media.srcUrl) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => void handleDownload(),
							disabled: downloading,
							"aria-label": "Download attachment",
							"data-testid": "note-media-lightbox-download",
							className: "min-h-[40px] px-2.5 rounded-lg border border-white/25 eink:border-black eink-dark:border-white text-xs font-medium inline-flex items-center gap-1.5 hover:bg-white/10 transition-colors",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden sm:inline",
								children: "Save Copy"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onClose,
							"aria-label": "Close attachment viewer",
							"data-testid": "note-media-lightbox-close",
							className: "min-w-[44px] min-h-[44px] rounded-lg border border-white/25 eink:border-black eink-dark:border-white inline-flex items-center justify-center hover:bg-white/10 transition-colors",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex-1 min-h-0 overflow-auto overscroll-contain flex items-center justify-center p-3 sm:p-6",
				onClick: (e) => {
					if (e.target === e.currentTarget && zoom <= 1.05) onClose();
				},
				children: media.kind === "image" ? imgError || !media.srcUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm opacity-80",
					children: "Unable to display this image attachment."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					onClick: handleImageDoubleTap,
					onPointerDown: handlePanPointerDown,
					onPointerMove: handlePanPointerMove,
					onPointerUp: handlePanPointerUp,
					onPointerCancel: handlePanPointerUp,
					style: { touchAction: zoom > 1.02 ? "none" : "auto" },
					className: `inline-flex items-center justify-center select-none ${zoom > 1.02 ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in"}`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: media.srcUrl,
						alt: media.title || media.fileName,
						draggable: false,
						style: {
							transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
							transformOrigin: "center center"
						},
						onError: () => setImgError(true),
						className: `max-h-[80vh] max-w-[92vw] object-contain rounded-lg transition-transform duration-150 ${!showOriginalColors ? "eink-monochrome-media" : ""} ${media.mimeType === "image/svg+xml" ? "bg-white p-3" : isDark ? "bg-black/20" : ""}`
					})
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					onPointerDown: handlePanPointerDown,
					onPointerMove: handlePanPointerMove,
					onPointerUp: handlePanPointerUp,
					onPointerCancel: handlePanPointerUp,
					style: {
						touchAction: zoom > 1.02 ? "none" : "auto",
						transform: zoom > 1.02 ? `translate3d(${pan.x}px, ${pan.y}px, 0)` : void 0
					},
					className: `flex flex-col items-center justify-center gap-3 max-w-full ${zoom > 1.02 ? "cursor-grab active:cursor-grabbing" : ""}`,
					children: [
						pdfLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-xs font-mono-num opacity-85 py-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
								className: "w-4 h-4 animate-spin",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"Rendering page ",
								pdfPage,
								"…"
							] })]
						}),
						pdfError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-rose-300 eink:text-black eink-dark:text-white px-4 py-3 rounded-xl border border-rose-400/50",
							children: pdfError
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
							ref: canvasRef,
							"data-testid": "note-media-lightbox-pdf-canvas",
							className: `max-w-full rounded-lg shadow-lg bg-white ${pdfTotalPages === 0 ? "hidden" : "block"} ${!showOriginalColors ? "eink-monochrome-media" : ""}`
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
				className: "shrink-0 px-3 sm:px-5 py-2.5 border-t border-white/15 eink:border-t-[1.5px] eink:border-black eink-dark:border-t-[1.5px] eink-dark:border-white bg-neutral-950/90 eink:bg-white eink-dark:bg-black pb-safe flex flex-wrap items-center justify-center gap-2",
				children: [media.kind === "pdf" && pdfTotalPages > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5 mr-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setPdfPage((p) => Math.max(1, p - 1)),
							disabled: pdfPage <= 1,
							"aria-label": "Previous PDF page",
							className: "min-w-[38px] min-h-[38px] rounded-lg border border-white/25 eink:border-black eink-dark:border-white inline-flex items-center justify-center disabled:opacity-35",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "w-4 h-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-mono-num text-xs px-2",
							children: [
								pdfPage,
								" / ",
								pdfTotalPages
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setPdfPage((p) => Math.min(pdfTotalPages, p + 1)),
							disabled: pdfPage >= pdfTotalPages,
							"aria-label": "Next PDF page",
							className: "min-w-[38px] min-h-[38px] rounded-lg border border-white/25 eink:border-black eink-dark:border-white inline-flex items-center justify-center disabled:opacity-35",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-4 h-4" })
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => stepZoom(-1),
							disabled: zoom <= MIN_ZOOM,
							"aria-label": "Zoom out",
							className: "min-w-[44px] min-h-[44px] rounded-lg border border-white/25 eink:border-black eink-dark:border-white inline-flex items-center justify-center disabled:opacity-35",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { className: "w-4 h-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-mono-num text-xs px-2",
							children: [Math.round(zoom * 100), "%"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => stepZoom(1),
							disabled: zoom >= MAX_ZOOM,
							"aria-label": "Zoom in",
							className: "min-w-[44px] min-h-[44px] rounded-lg border border-white/25 eink:border-black eink-dark:border-white inline-flex items-center justify-center disabled:opacity-35",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4" })
						}),
						zoom !== 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								setZoom(1);
								setPan({
									x: 0,
									y: 0
								});
							},
							"aria-label": "Reset zoom",
							className: "min-h-[44px] px-2.5 rounded-lg border border-white/25 eink:border-black eink-dark:border-white inline-flex items-center gap-1 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Reset" })]
						})
					]
				})]
			})
		]
	});
	return typeof document !== "undefined" ? (0, import_react_dom.createPortal)(content, document.body) : content;
};
// src/components/MarkdownRichText.tsx
var ALIGN_CLASS = {
	left: "text-left",
	center: "text-center",
	right: "text-right"
};
function renderTokenTextContent(tokenText, bionic, keyPrefix) {
	if (!bionic?.enabled) return tokenText;
	const split = computeBionicSplit(tokenText, bionic.strength);
	if (!split.isReadable || split.segments.length === 0) return tokenText;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		split.leading,
		split.segments.map((seg, sIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_react.Fragment, { children: [
			seg.prefix && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
				className: "font-semibold text-inherit",
				children: seg.prefix
			}),
			seg.suffix && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: bionic.dimSuffix ? "vade-bionic-suffix opacity-70" : "",
				children: seg.suffix
			}),
			seg.sep
		] }, `${keyPrefix}-b-${sIdx}`)),
		split.trailing
	] });
}
function renderWordTokensForRun(text, keyPrefix, tracker, bionic, allowWordClick) {
	if (!tracker?.enabled && !bionic?.enabled) return text;
	return splitTextIntoWordTokens(text).map((tok, idx) => {
		const tokKey = `${keyPrefix}-t-${idx}`;
		if (tok.isSpace) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Fragment, { children: tok.text }, tokKey);
		if (tracker?.enabled) {
			const wordIdx = tracker.words.length;
			tracker.words.push({
				text: tok.text,
				isBodyContent: tok.isReadable
			});
			const canClickWord = allowWordClick && tok.isReadable && Boolean(tracker.onSelectWord);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				"data-pacer-page": tracker.pageNumber,
				"data-pacer-word-idx": wordIdx,
				onClick: canClickWord ? (e) => {
					e.stopPropagation();
					tracker.onSelectWord(wordIdx);
				} : void 0,
				className: `vade-pacer-word ${canClickWord ? "cursor-pointer" : ""}`,
				children: renderTokenTextContent(tok.text, bionic, tokKey)
			}, tokKey);
		}
		if (!tok.isReadable) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Fragment, { children: tok.text }, tokKey);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: renderTokenTextContent(tok.text, bionic, tokKey) }, tokKey);
	});
}
function renderInteractiveWordsRun(text, keyPrefix, callbacks, allowWordClick = true) {
	const tracker = callbacks?.wordTracker;
	const bionic = callbacks?.bionicConfig;
	const search = callbacks?.searchTracker;
	const needle = search?.query ? search.query.toLowerCase() : "";
	if (!needle) return renderWordTokensForRun(text, keyPrefix, tracker, bionic, allowWordClick);
	const lower = text.toLowerCase();
	const firstHit = lower.indexOf(needle);
	if (firstHit === -1) return renderWordTokensForRun(text, keyPrefix, tracker, bionic, allowWordClick);
	const parts = [];
	let cursor = 0;
	let hitIdx = firstHit;
	let segmentSeq = 0;
	while (hitIdx !== -1) {
		if (hitIdx > cursor) {
			const plainSlice = text.slice(cursor, hitIdx);
			parts.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Fragment, { children: renderWordTokensForRun(plainSlice, `${keyPrefix}-p-${segmentSeq}`, tracker, bionic, allowWordClick) }, `${keyPrefix}-seg-${segmentSeq++}`));
		}
		const matchSlice = text.slice(hitIdx, hitIdx + needle.length);
		const matchIndex = search.count;
		search.count += 1;
		const isActive = matchIndex === search.activeIndex;
		parts.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("mark", {
			"data-testid": "note-search-match",
			"data-match-index": matchIndex,
			"data-active": isActive ? "true" : "false",
			className: isActive ? "px-0.5 rounded bg-amber-400 text-slate-950 ring-2 ring-amber-500/80 dark:bg-amber-300 dark:text-slate-950 eink:bg-black eink:text-white eink:ring-black eink-dark:bg-white eink-dark:text-black eink-dark:ring-white font-semibold" : "px-0.5 rounded bg-amber-200/80 dark:bg-amber-500/35 eink:bg-neutral-300 eink-dark:bg-neutral-700 text-inherit",
			children: renderWordTokensForRun(matchSlice, `${keyPrefix}-ms-${matchIndex}`, tracker, bionic, allowWordClick)
		}, `${keyPrefix}-m-${matchIndex}`));
		cursor = hitIdx + needle.length;
		hitIdx = lower.indexOf(needle, cursor);
	}
	if (cursor < text.length) {
		const tailSlice = text.slice(cursor);
		parts.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Fragment, { children: renderWordTokensForRun(tailSlice, `${keyPrefix}-tail`, tracker, bionic, allowWordClick) }, `${keyPrefix}-seg-${segmentSeq++}`));
	}
	return parts;
}
function renderInlineNodes(nodes, clozeMode, keyPrefix, callbacks) {
	const tracker = callbacks?.wordTracker;
	return nodes.map((node, idx) => {
		const key = `${keyPrefix}-${idx}`;
		switch (node.type) {
			case "text": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Fragment, { children: renderInteractiveWordsRun(node.text, key, callbacks) }, key);
			case "break": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}, key);
			case "strong": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
				className: "font-semibold text-inherit",
				children: renderInlineNodes(node.children, clozeMode, key, callbacks)
			}, key);
			case "em": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", {
				className: "italic text-inherit",
				children: renderInlineNodes(node.children, clozeMode, key, callbacks)
			}, key);
			case "del": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("del", {
				className: "line-through opacity-75",
				children: renderInlineNodes(node.children, clozeMode, key, callbacks)
			}, key);
			case "mark": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("mark", {
				className: "px-1 py-0.5 rounded bg-amber-200/75 dark:bg-amber-400/25 eink:bg-neutral-200 eink-dark:bg-neutral-800 text-inherit",
				children: renderInlineNodes(node.children, clozeMode, key, callbacks)
			}, key);
			case "code":
				if (tracker?.enabled) {
					const wordIdx = tracker.words.length;
					tracker.words.push({
						text: node.text,
						isBodyContent: true
					});
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
						"data-pacer-page": tracker.pageNumber,
						"data-pacer-word-idx": wordIdx,
						className: "vade-pacer-word font-mono-num text-[0.88em] px-1.5 py-0.5 rounded-md bg-[var(--vade-surface-elevated)] eink:bg-neutral-100 eink-dark:bg-neutral-900 text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white border border-slate-200/70 dark:border-[#2A333E] eink:border-black/40 eink-dark:border-white/40 break-words",
						children: node.text
					}, key);
				}
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
					className: "font-mono-num text-[0.88em] px-1.5 py-0.5 rounded-md bg-[var(--vade-surface-elevated)] eink:bg-neutral-100 eink-dark:bg-neutral-900 text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white border border-slate-200/70 dark:border-[#2A333E] eink:border-black/40 eink-dark:border-white/40 break-words",
					children: node.text
				}, key);
			case "math":
				if (tracker?.enabled) {
					const spokenTex = latexToSpokenText(node.tex) || "formula";
					const wordIdx = tracker.words.length;
					tracker.words.push({
						text: spokenTex,
						isBodyContent: true
					});
					const canClickWord = Boolean(tracker.onSelectWord);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"data-pacer-page": tracker.pageNumber,
						"data-pacer-word-idx": wordIdx,
						onClick: canClickWord ? (e) => {
							e.stopPropagation();
							tracker.onSelectWord(wordIdx);
						} : void 0,
						className: `vade-pacer-word ${node.display ? "block" : "inline"} ${canClickWord ? "cursor-pointer" : ""}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MathJaxFormula, {
							tex: node.tex,
							display: node.display
						})
					}, key);
				}
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MathJaxFormula, {
					tex: node.tex,
					display: node.display
				}, key);
			case "link": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: node.href,
				target: node.href.startsWith("#") ? void 0 : "_blank",
				rel: node.href.startsWith("#") ? void 0 : "noopener noreferrer",
				className: "underline decoration-slate-400/70 dark:decoration-slate-500 underline-offset-2 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white hover:opacity-80 break-words",
				children: renderInlineNodes(node.children, clozeMode, key, callbacks)
			}, key);
			case "citation": {
				const renderedLabel = renderInteractiveWordsRun(node.label, key, callbacks, false);
				if (callbacks?.onBookCitationClick) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					"data-testid": "inline-book-citation",
					onClick: (e) => callbacks.onBookCitationClick(node.bookId, node.pageNumber, node.topicId, e),
					title: `Open textbook page ${node.pageNumber}`,
					className: "inline-flex items-center gap-1 mx-0.5 px-1.5 py-0.5 rounded-md border border-[var(--vade-accent-border)] eink:border-black eink-dark:border-white bg-[var(--vade-accent-soft)] eink:bg-white eink-dark:bg-black text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white text-[0.88em] font-medium align-baseline hover:bg-[var(--vade-accent-tint)] transition-colors break-words text-left",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "w-3 h-3 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-mono-num",
						children: renderedLabel
					})]
				}, key);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "inline-flex items-center gap-1 mx-0.5 px-1.5 py-0.5 rounded-md border border-slate-300/80 dark:border-[#2E3845] eink:border-black eink-dark:border-white text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white text-[0.88em] font-medium align-baseline",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "w-3 h-3 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-mono-num",
						children: renderedLabel
					})]
				}, key);
			}
			case "wikilink": {
				const noteTarget = node.noteTarget ?? node.target;
				const defaultDisplay = node.heading ? noteTarget ? `${noteTarget} › ${node.heading}` : `#${node.heading}` : node.blockId ? noteTarget || `#^${node.blockId}` : node.target;
				const display = node.label ?? defaultDisplay;
				const renderedDisplay = renderInteractiveWordsRun(display, key, callbacks, false);
				const clickTarget = noteTarget || node.target;
				const resolved = !noteTarget ? true : callbacks?.wikilinkExists ? callbacks.wikilinkExists(noteTarget) : true;
				const handleAnchorScroll = () => {
					if (typeof document === "undefined") return;
					if (node.blockId) document.getElementById(`vade-block-${node.blockId}`)?.scrollIntoView({
						behavior: "smooth",
						block: "center"
					});
					else if (node.heading) {
						const slug = node.heading.trim().toLowerCase().replace(/\s+/g, "-");
						document.getElementById(`vade-heading-${slug}`)?.scrollIntoView({
							behavior: "smooth",
							block: "start"
						});
					}
				};
				if (callbacks?.onWikilinkClick || !noteTarget) {
					const activateWikilink = (e) => {
						if (!noteTarget) {
							handleAnchorScroll();
							return;
						}
						callbacks?.onWikilinkClick?.(clickTarget, e);
					};
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						role: "button",
						tabIndex: 0,
						onClick: activateWikilink,
						onKeyDown: (e) => {
							if (e.key === "Enter" || e.key === " ") {
								e.preventDefault();
								activateWikilink(e);
							}
						},
						title: !noteTarget ? `Jump to ${display}` : resolved ? `Open note: ${clickTarget}` : `Create note: ${clickTarget}`,
						className: `inline cursor-pointer font-medium underline underline-offset-2 transition-opacity hover:opacity-80 break-words ${resolved ? "text-[var(--vade-accent-text)] decoration-[var(--vade-accent-border)] eink:text-black eink-dark:text-white" : "text-slate-600 dark:text-slate-400 decoration-dashed decoration-slate-400 dark:decoration-slate-500 eink:text-neutral-700 eink-dark:text-neutral-300"}`,
						children: [
							node.embed ? `[Embed: ` : null,
							renderedDisplay,
							node.embed ? `]` : null
						]
					}, key);
				}
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "inline font-medium underline underline-offset-2 decoration-[var(--vade-accent-border)] text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white break-words",
					children: [
						node.embed ? `[Embed: ` : null,
						renderedDisplay,
						node.embed ? `]` : null
					]
				}, key);
			}
			case "hashtag": {
				const renderedTag = renderInteractiveWordsRun(node.tag, key, callbacks, false);
				if (callbacks?.onTagClick) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					role: "button",
					tabIndex: 0,
					onClick: (e) => callbacks.onTagClick(node.tag.toLowerCase(), e),
					onKeyDown: (e) => {
						if (e.key === "Enter" || e.key === " ") {
							e.preventDefault();
							callbacks.onTagClick(node.tag.toLowerCase(), e);
						}
					},
					className: "inline cursor-pointer font-mono-num text-[0.92em] font-medium text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white hover:underline underline-offset-2 break-words",
					children: ["#", renderedTag]
				}, key);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "font-mono-num text-[0.92em] font-medium text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white break-words",
					children: ["#", renderedTag]
				}, key);
			}
			case "footnoteRef": {
				const numLabel = callbacks?.footnoteIndexMap?.get(node.id) ?? node.id;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("sup", {
					className: "ml-0.5 align-super text-[0.72em] font-mono-num",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: `#vade-fn-${encodeURIComponent(node.id)}`,
						onClick: (e) => {
							const target = document.getElementById(`vade-fn-${node.id}`);
							if (target) {
								e.preventDefault();
								target.scrollIntoView({
									behavior: "smooth",
									block: "center"
								});
							}
						},
						className: "font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white hover:underline",
						children: [
							"[",
							numLabel,
							"]"
						]
					})
				}, key);
			}
			case "inlineFootnote": {
				const baseCount = callbacks?.footnoteIndexMap?.size ?? 0;
				const idxPos = callbacks?.inlineFootnotes ? callbacks.inlineFootnotes.indexOf(node.children) + 1 : 0;
				const displayNum = idxPos > 0 ? String(baseCount + idxPos) : "*";
				const anchorId = `inline-${idxPos || idx}`;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("sup", {
					className: "ml-0.5 align-super text-[0.72em] font-mono-num",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: `#vade-fn-${anchorId}`,
						onClick: (e) => {
							const target = document.getElementById(`vade-fn-${anchorId}`);
							if (target) {
								e.preventDefault();
								target.scrollIntoView({
									behavior: "smooth",
									block: "center"
								});
							}
						},
						className: "font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white hover:underline",
						children: [
							"[",
							displayNum,
							"]"
						]
					})
				}, key);
			}
			case "cloze": {
				const answerContainsMath = /\$|\\\(|\\\[/.test(node.answer);
				const renderAnswerContent = () => answerContainsMath ? renderInlineNodes(parseInlineMarkdown(node.answer, { parseCloze: false }), "none", `${key}-cloze`, callbacks) : node.answer;
				if (clozeMode === "plain") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Fragment, { children: renderAnswerContent() }, key);
				if (clozeMode === "none") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Fragment, { children: `{{c${node.index}::${node.answer}${node.hint ? `::${node.hint}` : ""}}}` }, key);
				const revealed = clozeMode === "revealed";
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"data-testid": revealed ? "cloze-revealed-blank" : "cloze-hidden-blank",
					className: `inline-block mx-0.5 px-2 py-0.5 rounded-lg font-mono-num text-[0.88em] font-semibold align-baseline ${revealed ? "bg-[var(--vade-accent-tint)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black" : "bg-slate-200/80 dark:bg-[#232C37] eink:bg-neutral-200 eink-dark:bg-neutral-800 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white"}`,
					children: revealed ? renderAnswerContent() : node.hint ? `[ ${node.hint} ]` : "[ … ]"
				}, key);
			}
			case "media": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoteMediaRenderer, {
				src: node.src,
				alt: node.alt,
				width: node.width,
				height: node.height,
				pageNumber: node.pageNumber,
				noteMediaList: callbacks?.noteMediaList,
				noteFolderSegments: callbacks?.noteFolderSegments,
				compact: callbacks?.compactMedia,
				standalone: false,
				onOpenLightbox: callbacks?.onOpenMediaLightbox,
				onRelinkMissingMedia: callbacks?.onRelinkMissingMedia,
				onImportToLibrary: callbacks?.onImportMediaPdfToLibrary
			}, key);
		}
	});
}
function getExtendedTaskGlyph(mark, checked) {
	if (checked || mark === "x") return "✓";
	switch (mark) {
		case "/": return "◐";
		case "-": return "—";
		case ">": return "→";
		case "<": return "←";
		case "!": return "!";
		case "?": return "?";
		case "*": return "★";
		default: return "";
	}
}
function renderListItems(items, ordered, clozeMode, keyPrefix, callbacks) {
	return items.map((item, idx) => {
		const key = `${keyPrefix}-li-${idx}`;
		const isTask = typeof item.checked === "boolean";
		const isCancelled = item.taskMark === "-";
		const isMarkedImportant = item.taskMark === "!" || item.taskMark === "*";
		const canToggleTask = isTask && typeof callbacks?.onToggleTaskLine === "function" && typeof item.lineIndex === "number";
		const glyph = getExtendedTaskGlyph(item.taskMark, item.checked);
		const checkboxVisual = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			"aria-hidden": "true",
			className: `inline-flex items-center justify-center w-4 h-4 rounded border text-[10px] font-bold shrink-0 transition-colors ${item.checked ? "border-[var(--vade-accent)] bg-[var(--vade-accent)] text-[var(--vade-on-accent)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : isMarkedImportant ? "border-amber-500 text-amber-700 bg-amber-50 dark:border-amber-400 dark:text-amber-300 dark:bg-amber-950/30 eink:border-black eink:text-black eink-dark:border-white eink-dark:text-white" : "border-slate-300 dark:border-slate-600 eink:border-black eink-dark:border-white bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"}`,
			children: glyph
		});
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
			id: item.blockId ? `vade-block-${item.blockId}` : void 0,
			className: isTask ? "list-none -ml-4 flex items-start gap-1.5" : "leading-relaxed",
			children: isTask ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [canToggleTask ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				role: "checkbox",
				"aria-checked": item.checked,
				"aria-label": item.checked ? "Mark task incomplete" : "Mark task complete",
				onClick: (e) => {
					e.stopPropagation();
					callbacks.onToggleTaskLine(item.lineIndex);
				},
				className: "-ml-2 -my-1.5 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-[var(--vade-surface-hover)]/80 shrink-0",
				children: checkboxVisual
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "mt-1 shrink-0",
				children: checkboxVisual
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 flex-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: item.checked || isCancelled ? "line-through opacity-70" : "",
					children: renderInlineNodes(item.children, clozeMode, key, callbacks)
				}), item.subItems && item.subItems.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-1 ml-4 list-disc space-y-0.5",
					children: renderListItems(item.subItems, false, clozeMode, `${key}-sub`, callbacks)
				})]
			})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: renderInlineNodes(item.children, clozeMode, key, callbacks) }), item.subItems && item.subItems.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: `mt-1 ml-4 space-y-0.5 ${ordered ? "list-disc" : "list-[circle]"}`,
				children: renderListItems(item.subItems, false, clozeMode, `${key}-sub`, callbacks)
			})] })
		}, key);
	});
}
function getCalloutStyle(calloutType) {
	const kind = calloutType.toLowerCase();
	const baseEink = "eink:border-[1.5px] eink:border-black eink:bg-white eink-dark:border-[1.5px] eink-dark:border-white eink-dark:bg-black";
	const titleEink = "eink:text-black eink-dark:text-white";
	if (kind === "tip" || kind === "hint" || kind === "important") return {
		containerCls: `border-[var(--vade-accent-border)] bg-[var(--vade-accent-soft)] ${baseEink}`,
		titleCls: `text-[var(--vade-accent-text)] ${titleEink}`,
		Icon: Lightbulb
	};
	if (kind === "success" || kind === "check" || kind === "done") return {
		containerCls: `border-emerald-300/80 dark:border-emerald-700/50 bg-emerald-50/75 dark:bg-emerald-950/25 ${baseEink}`,
		titleCls: `text-emerald-800 dark:text-emerald-300 ${titleEink}`,
		Icon: CircleCheck
	};
	if (kind === "warning" || kind === "caution" || kind === "attention" || kind === "question" || kind === "help" || kind === "faq") return {
		containerCls: `border-amber-300/85 dark:border-amber-700/55 bg-amber-50/75 dark:bg-amber-950/25 ${baseEink}`,
		titleCls: `text-amber-900 dark:text-amber-300 ${titleEink}`,
		Icon: kind === "question" || kind === "help" || kind === "faq" ? CircleQuestionMark : TriangleAlert
	};
	if (kind === "failure" || kind === "fail" || kind === "missing" || kind === "danger" || kind === "error" || kind === "bug") return {
		containerCls: `border-rose-300/85 dark:border-rose-800/60 bg-rose-50/75 dark:bg-rose-950/25 ${baseEink}`,
		titleCls: `text-rose-800 dark:text-rose-300 ${titleEink}`,
		Icon: OctagonAlert
	};
	if (kind === "example") return {
		containerCls: `border-violet-300/80 dark:border-violet-800/55 bg-violet-50/65 dark:bg-violet-950/25 ${baseEink}`,
		titleCls: `text-violet-800 dark:text-violet-300 ${titleEink}`,
		Icon: FlaskConical
	};
	if (kind === "quote" || kind === "cite") return {
		containerCls: `border-[var(--vade-border)] bg-slate-50/75 dark:bg-[#0E1217]/80 ${baseEink}`,
		titleCls: `text-slate-700 dark:text-slate-200 ${titleEink}`,
		Icon: Quote
	};
	if (kind === "todo") return {
		containerCls: `border-sky-300/80 dark:border-sky-800/55 bg-sky-50/70 dark:bg-sky-950/25 ${baseEink}`,
		titleCls: `text-sky-800 dark:text-sky-300 ${titleEink}`,
		Icon: ListTodo
	};
	if (kind === "abstract" || kind === "summary" || kind === "tldr") return {
		containerCls: `border-cyan-300/80 dark:border-cyan-800/55 bg-cyan-50/70 dark:bg-cyan-950/25 ${baseEink}`,
		titleCls: `text-cyan-800 dark:text-cyan-300 ${titleEink}`,
		Icon: FileText
	};
	return {
		containerCls: `border-slate-200/90 dark:border-[#293542] bg-slate-50/85 dark:bg-[#11171F]/85 ${baseEink}`,
		titleCls: `text-[var(--vade-accent-text)] ${titleEink}`,
		Icon: Info
	};
}
var ObsidianCalloutShell = ({ calloutType, foldable, expanded, hasBody, isCompact, titleNode, bodyNode, onToggle }) => {
	const spec = getCalloutStyle(calloutType);
	const { Icon } = spec;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-testid": `obsidian-callout-${calloutType}`,
		className: `rounded-xl border ${spec.containerCls} ${isCompact ? "px-3 py-2" : "px-3.5 py-2.5"}`,
		children: [
			foldable ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: onToggle,
				"aria-expanded": expanded,
				className: `w-full flex items-center justify-between gap-2 text-left font-semibold text-xs sm:text-[13px] ${spec.titleCls}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "inline-flex items-center gap-2 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
						className: "w-4 h-4 shrink-0",
						"aria-hidden": true
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "break-words",
						children: titleNode
					})]
				}), expanded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
					className: "w-3.5 h-3.5 shrink-0 opacity-75",
					"aria-hidden": "true"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
					className: "w-3.5 h-3.5 shrink-0 opacity-75",
					"aria-hidden": "true"
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `flex items-center gap-2 font-semibold text-xs sm:text-[13px] ${spec.titleCls}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
					className: "w-4 h-4 shrink-0",
					"aria-hidden": true
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "break-words",
					children: titleNode
				})]
			}),
			hasBody && (!foldable || expanded) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-1.5 space-y-1.5 text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-neutral-200",
				children: bodyNode
			}),
			hasBody && foldable && !expanded && bodyNode !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "hidden",
				"aria-hidden": "true",
				children: bodyNode
			})
		]
	});
};
var ObsidianFrontmatterCard = ({ frontmatter, onTagClick }) => {
	const [open, setOpen] = (0, import_react.useState)(false);
	if (frontmatter.properties.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-testid": "obsidian-properties-card",
		className: "rounded-xl border border-slate-200/85 dark:border-[#242D37] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/60 dark:bg-[#0E1319]/80 eink:bg-white eink-dark:bg-black overflow-hidden",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: () => setOpen((prev) => !prev),
			"aria-expanded": open,
			className: "w-full min-h-[40px] px-3.5 py-2 flex items-center justify-between gap-2 text-left text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100/70 dark:hover:bg-[#192029]/70 transition-colors",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "inline-flex items-center gap-2 min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, {
					className: "w-3.5 h-3.5 shrink-0 opacity-75",
					"aria-hidden": "true"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "truncate",
					children: [
						"Properties (",
						frontmatter.properties.length,
						")"
					]
				})]
			}), open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
				className: "w-3.5 h-3.5 shrink-0 opacity-70",
				"aria-hidden": "true"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
				className: "w-3.5 h-3.5 shrink-0 opacity-70",
				"aria-hidden": "true"
			})]
		}), open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
			className: "border-t border-slate-200/80 dark:border-[#242D37] eink:border-black eink-dark:border-white divide-y divide-slate-200/60 dark:divide-[#202832] eink:divide-black/30 eink-dark:divide-white/30 text-xs",
			children: frontmatter.properties.map((prop, idx) => {
				const isTagProp = prop.key.toLowerCase() === "tags" || prop.key.toLowerCase() === "tag";
				const values = Array.isArray(prop.value) ? prop.value : [prop.value];
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-[minmax(88px,auto)_1fr] gap-3 px-3 py-2 items-baseline",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
						className: "font-mono-num text-[11px] font-medium text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
						children: prop.key
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
						className: "min-w-0 text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white break-words",
						children: isTagProp && onTagClick ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-x-2.5 gap-y-1",
							children: values.map((v, vi) => {
								const clean = v.replace(/^#+/, "").trim();
								if (!clean) return null;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: (e) => onTagClick(clean.toLowerCase(), e),
									className: "font-mono-num text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white hover:underline",
									children: ["#", clean]
								}, `${clean}-${vi}`);
							})
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: values.filter(Boolean).join(", ") || "—" })
					})]
				}, `${prop.key}-${idx}`);
			})
		})]
	});
};
var ResizableMarkdownTableBlock = ({ block, blockKey, isCompact, clozeMode, callbacks = {} }) => {
	const onResizeTable = callbacks.onResizeTable;
	const tableIndex = block.tableIndex;
	const canResize = Boolean(onResizeTable && typeof tableIndex === "number");
	const colCount = block.headers.length;
	const rowCount = 1 + block.rows.length;
	const [previewColWidths, setPreviewColWidths] = (0, import_react.useState)(null);
	const [previewRowHeights, setPreviewRowHeights] = (0, import_react.useState)(null);
	const [activeDragLabel, setActiveDragLabel] = (0, import_react.useState)(null);
	const thRefs = (0, import_react.useRef)([]);
	const trRefs = (0, import_react.useRef)([]);
	const dragCleanupRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		return () => {
			dragCleanupRef.current?.();
			dragCleanupRef.current = null;
		};
	}, []);
	const baseColWidths = (0, import_react.useMemo)(() => Array.from({ length: colCount }, (_, c) => block.colWidths?.[c] ?? null), [colCount, block.colWidths]);
	const baseRowHeights = (0, import_react.useMemo)(() => Array.from({ length: rowCount }, (_, r) => block.rowHeights?.[r] ?? null), [rowCount, block.rowHeights]);
	const effectiveColWidths = previewColWidths ?? baseColWidths;
	const effectiveRowHeights = previewRowHeights ?? baseRowHeights;
	const hasColWidths = effectiveColWidths.some((w) => typeof w === "number" && w > 0);
	const allColsExplicit = hasColWidths && effectiveColWidths.every((w) => typeof w === "number" && w > 0);
	const totalExplicitWidth = allColsExplicit ? effectiveColWidths.reduce((sum, w) => sum + (w ?? 0), 0) : 0;
	const headerHeight = effectiveRowHeights[0] ?? null;
	const commitDimensions = (nextCols, nextRows) => {
		if (!onResizeTable || typeof tableIndex !== "number") return;
		onResizeTable(tableIndex, nextCols, nextRows);
	};
	const handleStartColResize = (colIdx, e) => {
		if (!canResize) return;
		if (e.button !== 0 && e.pointerType === "mouse") return;
		e.preventDefault();
		e.stopPropagation();
		dragCleanupRef.current?.();
		const thEl = thRefs.current[colIdx];
		const measuredWidth = thEl ? Math.round(thEl.getBoundingClientRect().width) : 0;
		const initialWidth = effectiveColWidths[colIdx] ?? (measuredWidth > 0 ? measuredWidth : 120);
		const startX = e.clientX;
		let latestCols = [...effectiveColWidths];
		const latestRows = [...effectiveRowHeights];
		setActiveDragLabel(`${initialWidth}px`);
		const onMove = (ev) => {
			const clamped = clampTableColWidth(initialWidth + (ev.clientX - startX));
			if (clamped === null) return;
			latestCols = latestCols.map((w, idx) => idx === colIdx ? clamped : w);
			setPreviewColWidths(latestCols);
			setActiveDragLabel(`${clamped}px`);
		};
		const cleanup = () => {
			window.removeEventListener("pointermove", onMove);
			window.removeEventListener("pointerup", onUp);
			window.removeEventListener("pointercancel", onCancel);
			dragCleanupRef.current = null;
		};
		const onUp = () => {
			cleanup();
			setPreviewColWidths(null);
			setActiveDragLabel(null);
			commitDimensions(latestCols, latestRows);
		};
		const onCancel = () => {
			cleanup();
			setPreviewColWidths(null);
			setActiveDragLabel(null);
		};
		window.addEventListener("pointermove", onMove);
		window.addEventListener("pointerup", onUp);
		window.addEventListener("pointercancel", onCancel);
		dragCleanupRef.current = cleanup;
	};
	const handleStartRowResize = (rowIdx, e) => {
		if (!canResize) return;
		if (e.button !== 0 && e.pointerType === "mouse") return;
		e.preventDefault();
		e.stopPropagation();
		dragCleanupRef.current?.();
		const trEl = trRefs.current[rowIdx];
		const measuredHeight = trEl ? Math.round(trEl.getBoundingClientRect().height) : 0;
		const initialHeight = effectiveRowHeights[rowIdx] ?? (measuredHeight > 0 ? measuredHeight : 36);
		const startY = e.clientY;
		const latestCols = [...effectiveColWidths];
		let latestRows = [...effectiveRowHeights];
		setActiveDragLabel(`${initialHeight}px`);
		const onMove = (ev) => {
			const clamped = clampTableRowHeight(initialHeight + (ev.clientY - startY));
			if (clamped === null) return;
			latestRows = latestRows.map((h, idx) => idx === rowIdx ? clamped : h);
			setPreviewRowHeights(latestRows);
			setActiveDragLabel(`${clamped}px`);
		};
		const cleanup = () => {
			window.removeEventListener("pointermove", onMove);
			window.removeEventListener("pointerup", onUp);
			window.removeEventListener("pointercancel", onCancel);
			dragCleanupRef.current = null;
		};
		const onUp = () => {
			cleanup();
			setPreviewRowHeights(null);
			setActiveDragLabel(null);
			commitDimensions(latestCols, latestRows);
		};
		const onCancel = () => {
			cleanup();
			setPreviewRowHeights(null);
			setActiveDragLabel(null);
		};
		window.addEventListener("pointermove", onMove);
		window.addEventListener("pointerup", onUp);
		window.addEventListener("pointercancel", onCancel);
		dragCleanupRef.current = cleanup;
	};
	const handleColKeyDown = (colIdx, e) => {
		if (!canResize) return;
		if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
			e.preventDefault();
			const thEl = thRefs.current[colIdx];
			const measured = thEl ? Math.round(thEl.getBoundingClientRect().width) : 0;
			const cur = effectiveColWidths[colIdx] ?? (measured > 0 ? measured : 120);
			const next = clampTableColWidth(cur + (e.key === "ArrowRight" ? 16 : -16));
			if (next !== null) commitDimensions(effectiveColWidths.map((w, i) => i === colIdx ? next : w), effectiveRowHeights);
		} else if (e.key === "Backspace" || e.key === "Delete") {
			e.preventDefault();
			commitDimensions(effectiveColWidths.map((w, i) => i === colIdx ? null : w), effectiveRowHeights);
		}
	};
	const handleRowKeyDown = (rowIdx, e) => {
		if (!canResize) return;
		if (e.key === "ArrowUp" || e.key === "ArrowDown") {
			e.preventDefault();
			const trEl = trRefs.current[rowIdx];
			const measured = trEl ? Math.round(trEl.getBoundingClientRect().height) : 0;
			const cur = effectiveRowHeights[rowIdx] ?? (measured > 0 ? measured : 36);
			const next = clampTableRowHeight(cur + (e.key === "ArrowDown" ? 12 : -12));
			if (next !== null) commitDimensions(effectiveColWidths, effectiveRowHeights.map((h, i) => i === rowIdx ? next : h));
		} else if (e.key === "Backspace" || e.key === "Delete") {
			e.preventDefault();
			commitDimensions(effectiveColWidths, effectiveRowHeights.map((h, i) => i === rowIdx ? null : h));
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-testid": "markdown-table-wrap",
		className: "relative max-w-full overflow-x-auto overscroll-x-contain rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black",
		children: [activeDragLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			"aria-live": "polite",
			className: "pointer-events-none absolute right-2 top-2 z-20 rounded-md bg-slate-900/90 dark:bg-slate-100/95 eink:bg-black eink-dark:bg-white px-2 py-0.5 font-mono-num text-[10px] font-semibold text-white dark:text-slate-900 eink:text-white eink-dark:text-black shadow-sm",
			children: activeDragLabel
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
			style: allColsExplicit ? {
				width: `${totalExplicitWidth}px`,
				minWidth: `${totalExplicitWidth}px`,
				tableLayout: "fixed"
			} : void 0,
			className: `${allColsExplicit ? "" : "w-full"} border-collapse tabular-nums ${isCompact ? "text-[11px] sm:text-xs" : "text-xs sm:text-[13px]"}`,
			children: [
				hasColWidths && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("colgroup", { children: block.headers.map((_, colIdx) => {
					const colW = effectiveColWidths[colIdx];
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("col", { style: colW ? {
						width: `${colW}px`,
						minWidth: `${colW}px`
					} : void 0 }, `${blockKey}-col-${colIdx}`);
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
					ref: (el) => {
						trRefs.current[0] = el;
					},
					style: headerHeight ? { height: `${headerHeight}px` } : void 0,
					className: "bg-slate-50/95 dark:bg-[#192029] eink:bg-neutral-100 eink-dark:bg-neutral-900 border-b border-[var(--vade-border)] eink:border-b-[1.5px] eink:border-black eink-dark:border-b-[1.5px] eink-dark:border-white",
					children: block.headers.map((hdr, colIdx) => {
						const colW = effectiveColWidths[colIdx] ?? null;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("th", {
							ref: (el) => {
								thRefs.current[colIdx] = el;
							},
							scope: "col",
							style: colW || headerHeight ? {
								...colW ? {
									width: `${colW}px`,
									minWidth: `${colW}px`
								} : {},
								...headerHeight ? { height: `${headerHeight}px` } : {}
							} : void 0,
							className: `relative ${ALIGN_CLASS[block.alignments[colIdx] ?? "left"]} ${isCompact ? "px-2.5 py-1.5" : "px-3 py-2"} font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white border-r last:border-r-0 border-slate-200/75 dark:border-[#26303B] eink:border-black/45 eink-dark:border-white/45 align-bottom`,
							children: [renderInlineNodes(hdr, clozeMode, `${blockKey}-h-${colIdx}`, callbacks), canResize && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								role: "separator",
								"aria-orientation": "vertical",
								"aria-label": `Resize column ${colIdx + 1}`,
								"data-testid": `table-col-resize-${colIdx}`,
								tabIndex: 0,
								title: "Drag to resize column (double-click to auto-fit)",
								onPointerDown: (e) => handleStartColResize(colIdx, e),
								onDoubleClick: (e) => {
									e.preventDefault();
									e.stopPropagation();
									commitDimensions(effectiveColWidths.map((w, i) => i === colIdx ? null : w), effectiveRowHeights);
								},
								onKeyDown: (e) => handleColKeyDown(colIdx, e),
								className: "group/colresize absolute -right-1.5 top-0 bottom-0 z-10 w-3 cursor-col-resize touch-none select-none flex items-center justify-center focus-visible:outline-none",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-4 w-[2px] rounded-full bg-slate-300/70 dark:bg-slate-600/70 eink:bg-black/40 eink-dark:bg-white/45 group-hover/colresize:bg-[var(--vade-accent)] group-active/colresize:bg-[var(--vade-accent)] group-focus-visible/colresize:bg-[var(--vade-accent)] transition-colors" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								role: colIdx === 0 ? "separator" : void 0,
								"aria-orientation": colIdx === 0 ? "horizontal" : void 0,
								"aria-label": colIdx === 0 ? "Resize header row" : void 0,
								"data-testid": colIdx === 0 ? "table-row-resize-0" : void 0,
								tabIndex: colIdx === 0 ? 0 : void 0,
								title: "Drag to resize row (double-click to auto-fit)",
								onPointerDown: (e) => handleStartRowResize(0, e),
								onDoubleClick: (e) => {
									e.preventDefault();
									e.stopPropagation();
									commitDimensions(effectiveColWidths, effectiveRowHeights.map((h, i) => i === 0 ? null : h));
								},
								onKeyDown: colIdx === 0 ? (e) => handleRowKeyDown(0, e) : void 0,
								className: "group/rowresize absolute left-0 right-0 -bottom-1 z-10 h-2.5 cursor-row-resize touch-none select-none flex items-center justify-center focus-visible:outline-none",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-[2px] w-full opacity-0 group-hover/rowresize:opacity-100 group-active/rowresize:opacity-100 group-focus-visible/rowresize:opacity-100 bg-[var(--vade-accent)] transition-opacity" })
							})] })]
						}, `${blockKey}-h-${colIdx}`);
					})
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
					className: "divide-y divide-[var(--vade-border-subtle)] eink:divide-black/40 eink-dark:divide-white/40",
					children: block.rows.map((row, bodyRowIdx) => {
						const rowSizeIdx = bodyRowIdx + 1;
						const rowH = effectiveRowHeights[rowSizeIdx] ?? null;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
							ref: (el) => {
								trRefs.current[rowSizeIdx] = el;
							},
							style: rowH ? { height: `${rowH}px` } : void 0,
							className: bodyRowIdx % 2 === 1 ? "bg-slate-50/45 dark:bg-[#121820]/60 eink:bg-white eink-dark:bg-black" : "bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black",
							children: row.map((cell, colIdx) => {
								const colW = effectiveColWidths[colIdx] ?? null;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									style: colW || rowH ? {
										...colW ? {
											width: `${colW}px`,
											minWidth: `${colW}px`
										} : {},
										...rowH ? { height: `${rowH}px` } : {}
									} : void 0,
									className: `relative ${ALIGN_CLASS[block.alignments[colIdx] ?? "left"]} ${isCompact ? "px-2.5 py-1.5" : "px-3 py-2"} text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white border-r last:border-r-0 border-slate-200/65 dark:border-[#232B35] eink:border-black/35 eink-dark:border-white/35 align-top break-words`,
									children: [renderInlineNodes(cell, clozeMode, `${blockKey}-r-${bodyRowIdx}-c-${colIdx}`, callbacks), canResize && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										role: colIdx === 0 ? "separator" : void 0,
										"aria-orientation": colIdx === 0 ? "horizontal" : void 0,
										"aria-label": colIdx === 0 ? `Resize row ${bodyRowIdx + 1}` : void 0,
										"data-testid": colIdx === 0 ? `table-row-resize-${rowSizeIdx}` : void 0,
										tabIndex: colIdx === 0 ? 0 : void 0,
										title: "Drag to resize row (double-click to auto-fit)",
										onPointerDown: (e) => handleStartRowResize(rowSizeIdx, e),
										onDoubleClick: (e) => {
											e.preventDefault();
											e.stopPropagation();
											commitDimensions(effectiveColWidths, effectiveRowHeights.map((h, i) => i === rowSizeIdx ? null : h));
										},
										onKeyDown: colIdx === 0 ? (e) => handleRowKeyDown(rowSizeIdx, e) : void 0,
										className: "group/rowresize absolute left-0 right-0 -bottom-1 z-10 h-2.5 cursor-row-resize touch-none select-none flex items-center justify-center focus-visible:outline-none",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-[2px] w-full opacity-0 group-hover/rowresize:opacity-100 group-active/rowresize:opacity-100 group-focus-visible/rowresize:opacity-100 bg-[var(--vade-accent)] transition-opacity" })
									})]
								}, `${blockKey}-r-${bodyRowIdx}-c-${colIdx}`);
							})
						}, `${blockKey}-r-${bodyRowIdx}`);
					})
				})
			]
		})]
	});
};
function renderBlock(block, idx, variant, clozeMode, singleParagraphPrompt, callbacks, keyPrefix = "root") {
	const key = `${keyPrefix}-blk-${idx}`;
	const isCompact = variant === "note" || variant === "compact";
	switch (block.type) {
		case "heading": {
			const sizeCls = block.depth === 1 ? isCompact ? "text-sm font-semibold" : "font-display text-lg sm:text-xl font-semibold" : block.depth === 2 ? isCompact ? "text-[13px] font-semibold" : "font-display text-base sm:text-lg font-semibold" : isCompact ? "text-xs font-semibold" : "text-sm sm:text-base font-semibold";
			const Tag = block.depth <= 2 ? "h3" : "h4";
			const plainHeadingText = block.children.map((c) => c.type === "text" ? c.text : "").join("").trim().toLowerCase().replace(/\s+/g, "-");
			const headingId = block.blockId ? `vade-block-${block.blockId}` : plainHeadingText ? `vade-heading-${plainHeadingText}` : void 0;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tag, {
				id: headingId,
				className: `${sizeCls} text-[var(--vade-ink)] eink:text-black eink-dark:text-white leading-snug break-words`,
				children: renderInlineNodes(block.children, clozeMode, key, callbacks)
			}, key);
		}
		case "paragraph":
			if (block.children.length === 1 && block.children[0].type === "wikilink" && block.children[0].embed && callbacks?.resolveEmbedNote && (callbacks.embedDepth ?? 0) < 2) {
				const embedNode = block.children[0];
				const targetNoteTitle = embedNode.noteTarget ?? embedNode.target;
				const normalizedTargetKey = targetNoteTitle.trim().replace(/\s+/g, " ").toLowerCase();
				const embedded = !Boolean(normalizedTargetKey && callbacks.embedVisited?.has(normalizedTargetKey)) && targetNoteTitle ? callbacks.resolveEmbedNote(targetNoteTitle) : null;
				if (embedded) {
					const nextVisited = new Set(callbacks.embedVisited);
					if (normalizedTargetKey) nextVisited.add(normalizedTargetKey);
					const embeddedTitleKey = embedded.title.trim().replace(/\s+/g, " ").toLowerCase();
					if (embeddedTitleKey) nextVisited.add(embeddedTitleKey);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						"data-testid": "obsidian-embed-card",
						className: "rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217]/85 eink:bg-white eink-dark:bg-black px-3.5 py-2.5 space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center justify-between gap-2 border-b border-slate-200/75 dark:border-[#232B35] eink:border-black/40 eink-dark:border-white/40 pb-1.5",
							children: callbacks.onWikilinkClick ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: (e) => callbacks.onWikilinkClick(targetNoteTitle, e),
								className: "inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white hover:underline text-left",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: embedNode.label ?? embedded.title })]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: embedNode.label ?? embedded.title })]
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownRichText, {
							text: embedded.content,
							variant: "compact",
							clozeMode,
							showFrontmatterProperties: false,
							onWikilinkClick: callbacks.onWikilinkClick,
							onTagClick: callbacks.onTagClick,
							onBookCitationClick: callbacks.onBookCitationClick,
							wikilinkExists: callbacks.wikilinkExists,
							resolveEmbedNote: callbacks.resolveEmbedNote,
							bionicConfig: callbacks.bionicConfig,
							noteMediaList: callbacks.noteMediaList,
							embedDepth: (callbacks.embedDepth ?? 0) + 1,
							embedVisited: nextVisited,
							onRelinkMissingMedia: callbacks.onRelinkMissingMedia,
							onImportMediaPdfToLibrary: callbacks.onImportMediaPdfToLibrary
						})]
					}, key);
				}
			}
			if (block.children.length === 1 && block.children[0].type === "media") {
				const mediaNode = block.children[0];
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					id: block.blockId ? `vade-block-${block.blockId}` : void 0,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoteMediaRenderer, {
						src: mediaNode.src,
						alt: mediaNode.alt,
						width: mediaNode.width,
						height: mediaNode.height,
						pageNumber: mediaNode.pageNumber,
						noteMediaList: callbacks?.noteMediaList,
						noteFolderSegments: callbacks?.noteFolderSegments,
						compact: isCompact,
						standalone: true,
						onOpenLightbox: callbacks?.onOpenMediaLightbox,
						onRelinkMissingMedia: callbacks?.onRelinkMissingMedia,
						onImportToLibrary: callbacks?.onImportMediaPdfToLibrary
					})
				}, key);
			}
			if (singleParagraphPrompt) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				id: block.blockId ? `vade-block-${block.blockId}` : void 0,
				className: "font-display text-xl sm:text-2xl leading-snug text-[var(--vade-ink)] eink:text-black eink-dark:text-white break-words",
				children: renderInlineNodes(block.children, clozeMode, key, callbacks)
			}, key);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				id: block.blockId ? `vade-block-${block.blockId}` : void 0,
				className: "leading-relaxed break-words",
				children: renderInlineNodes(block.children, clozeMode, key, callbacks)
			}, key);
		case "blockquote": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("blockquote", {
			className: `rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/75 dark:bg-[#0E1217]/80 eink:bg-white eink-dark:bg-black ${isCompact ? "px-3 py-2 space-y-1.5" : "px-3.5 py-2.5 space-y-2"} text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200`,
			children: block.blocks.map((inner, innerIdx) => renderBlock(inner, innerIdx, variant, clozeMode, false, callbacks, `${key}-bq`))
		}, key);
		case "callout": {
			const foldable = block.fold === "open" || block.fold === "closed";
			const defaultExpanded = block.fold !== "closed";
			const hasBody = block.blocks.length > 0;
			const calloutKey = `${key}:${block.calloutType}:${block.title}`;
			const calloutTracker = callbacks?.calloutTracker;
			const expanded = foldable ? calloutTracker?.expandedOverrides[calloutKey] ?? defaultExpanded : true;
			const titleNode = renderInlineNodes(parseInlineMarkdown(block.title, { parseCloze: clozeMode !== "none" }), clozeMode, `${key}-title`, callbacks);
			const wordTracker = callbacks?.wordTracker;
			const bodyStartIdx = wordTracker?.enabled ? wordTracker.words.length : 0;
			const bodyNode = hasBody && (!foldable || expanded || Boolean(wordTracker?.enabled)) ? block.blocks.map((inner, innerIdx) => renderBlock(inner, innerIdx, variant, clozeMode, false, callbacks, `${key}-co`)) : null;
			const bodyEndIdx = wordTracker?.enabled ? wordTracker.words.length : 0;
			if (calloutTracker && foldable && hasBody && wordTracker?.enabled && bodyEndIdx > bodyStartIdx) calloutTracker.ranges.push({
				key: calloutKey,
				startIdx: bodyStartIdx,
				endIdx: bodyEndIdx,
				expanded
			});
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ObsidianCalloutShell, {
				calloutType: block.calloutType,
				foldable,
				expanded,
				hasBody,
				isCompact,
				titleNode,
				bodyNode,
				onToggle: () => calloutTracker?.onToggle(calloutKey, defaultExpanded)
			}, key);
		}
		case "code": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
			className: `max-w-full overflow-x-auto overscroll-x-contain rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50 dark:bg-[#0B0E11] eink:bg-neutral-50 eink-dark:bg-black ${isCompact ? "px-3 py-2 text-[11px]" : "px-3.5 py-2.5 text-xs"} font-mono-num text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white leading-relaxed`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: block.code })
		}, key);
		case "math": {
			const tracker = callbacks?.wordTracker;
			if (tracker?.enabled) {
				const spokenTex = latexToSpokenText(block.tex) || "formula";
				const wordIdx = tracker.words.length;
				tracker.words.push({
					text: spokenTex,
					isBodyContent: true
				});
				const canClickWord = Boolean(tracker.onSelectWord);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					"data-pacer-page": tracker.pageNumber,
					"data-pacer-word-idx": wordIdx,
					onClick: canClickWord ? (e) => {
						e.stopPropagation();
						tracker.onSelectWord(wordIdx);
					} : void 0,
					className: `vade-pacer-word block rounded-lg ${canClickWord ? "cursor-pointer" : ""}`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MathJaxFormula, {
						tex: block.tex,
						display: true,
						compact: isCompact
					})
				}, key);
			}
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MathJaxFormula, {
				tex: block.tex,
				display: true,
				compact: isCompact
			}, key);
		}
		case "hr": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("hr", { className: "border-0 border-t border-[var(--vade-border)] eink:border-black eink-dark:border-white/50 my-2" }, key);
		case "list":
			if (block.ordered) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				start: block.start,
				className: `pl-5 list-decimal space-y-1 ${isCompact ? "text-xs" : ""}`,
				children: renderListItems(block.items, true, clozeMode, key, callbacks)
			}, key);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: `pl-5 list-disc space-y-1 ${isCompact ? "text-xs" : ""}`,
				children: renderListItems(block.items, false, clozeMode, key, callbacks)
			}, key);
		case "table": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResizableMarkdownTableBlock, {
			block,
			blockKey: key,
			isCompact,
			clozeMode,
			callbacks
		}, key);
	}
}
function collectInlineFootnotesFromBlocks(blocks) {
	const out = [];
	const walkInline = (nodes) => {
		for (const n of nodes) if (n.type === "inlineFootnote") out.push(n.children);
		else if ("children" in n && Array.isArray(n.children)) walkInline(n.children);
	};
	const walkBlocks = (list) => {
		for (const b of list) if (b.type === "heading" || b.type === "paragraph") walkInline(b.children);
		else if (b.type === "blockquote" || b.type === "callout") walkBlocks(b.blocks);
		else if (b.type === "list") for (const it of b.items) {
			walkInline(it.children);
			if (it.subItems) for (const sub of it.subItems) walkInline(sub.children);
		}
		else if (b.type === "table") {
			for (const h of b.headers) walkInline(h);
			for (const r of b.rows) for (const c of r) walkInline(c);
		}
	};
	walkBlocks(blocks);
	return out;
}
var MarkdownRichText = import_react.memo(({ text, variant = "default", clozeMode = "none", className = "", "data-testid": testId, onWikilinkClick, onTagClick, onBookCitationClick, onToggleTaskLine, onResizeTable, wikilinkExists, resolveEmbedNote, bionicConfig, showFrontmatterProperties, wordPacerEnabled = false, pacerPageNumber = 1, pacerCursorStore, pacerChunkSize = 1, isEinkMode = false, displayTheme, noteMediaList, noteFolderSegments, embedDepth = 0, embedVisited, onRelinkMissingMedia, onImportMediaPdfToLibrary, onPacerWordsChange, onPacerSelectWord, highlightQuery, activeHighlightIndex }) => {
	const containerRef = (0, import_react.useRef)(null);
	const [activeLightboxMedia, setActiveLightboxMedia] = (0, import_react.useState)(null);
	const [calloutExpandedOverrides, setCalloutExpandedOverrides] = (0, import_react.useState)({});
	const calloutRangesRef = (0, import_react.useRef)([]);
	const lastAutoExpandedWordRef = (0, import_react.useRef)(null);
	const handleToggleCallout = import_react.useCallback((calloutKey, defaultExpanded) => {
		setCalloutExpandedOverrides((prev) => ({
			...prev,
			[calloutKey]: !(prev[calloutKey] ?? defaultExpanded)
		}));
	}, []);
	const { frontmatter, blocks, footnotes } = (0, import_react.useMemo)(() => parseMarkdownDocument(text, { parseCloze: clozeMode !== "none" }), [text, clozeMode]);
	const footnoteIndexMap = (0, import_react.useMemo)(() => {
		const m = /* @__PURE__ */ new Map();
		footnotes.forEach((fn, i) => m.set(fn.id, i + 1));
		return m;
	}, [footnotes]);
	const inlineFootnotes = (0, import_react.useMemo)(() => collectInlineFootnotesFromBlocks(blocks), [blocks]);
	const wordTracker = (0, import_react.useMemo)(() => ({
		enabled: wordPacerEnabled,
		pageNumber: pacerPageNumber,
		words: [],
		onSelectWord: onPacerSelectWord
	}), [
		wordPacerEnabled,
		pacerPageNumber,
		onPacerSelectWord
	]);
	wordTracker.words = [];
	const trimmedHighlightQuery = (highlightQuery ?? "").trim();
	const searchTracker = (0, import_react.useMemo)(() => ({
		query: trimmedHighlightQuery,
		activeIndex: Math.max(0, activeHighlightIndex ?? 0),
		count: 0
	}), [trimmedHighlightQuery, activeHighlightIndex]);
	searchTracker.count = 0;
	const calloutTracker = (0, import_react.useMemo)(() => ({
		expandedOverrides: calloutExpandedOverrides,
		ranges: [],
		onToggle: handleToggleCallout
	}), [calloutExpandedOverrides, handleToggleCallout]);
	calloutTracker.ranges = [];
	const callbacks = (0, import_react.useMemo)(() => ({
		onWikilinkClick,
		onTagClick,
		onBookCitationClick,
		onToggleTaskLine,
		onResizeTable,
		wikilinkExists,
		resolveEmbedNote,
		bionicConfig,
		wordTracker,
		footnoteIndexMap,
		inlineFootnotes,
		embedDepth,
		embedVisited,
		noteMediaList,
		noteFolderSegments,
		compactMedia: variant === "note" || variant === "compact",
		onOpenMediaLightbox: setActiveLightboxMedia,
		onRelinkMissingMedia,
		onImportMediaPdfToLibrary,
		searchTracker: trimmedHighlightQuery ? searchTracker : void 0,
		calloutTracker
	}), [
		onWikilinkClick,
		onTagClick,
		onBookCitationClick,
		onToggleTaskLine,
		onResizeTable,
		wikilinkExists,
		resolveEmbedNote,
		bionicConfig,
		wordTracker,
		footnoteIndexMap,
		inlineFootnotes,
		embedDepth,
		embedVisited,
		noteMediaList,
		noteFolderSegments,
		variant,
		onRelinkMissingMedia,
		onImportMediaPdfToLibrary,
		trimmedHighlightQuery,
		searchTracker,
		calloutTracker
	]);
	const showProps = Boolean(frontmatter && frontmatter.properties.length > 0) && (showFrontmatterProperties ?? variant === "default");
	const singleParagraphPrompt = variant === "prompt" && blocks.length === 1 && blocks[0].type === "paragraph";
	const renderedFootnotes = [...footnotes.map((fn, i) => ({
		key: `fn-${fn.id}-${i}`,
		domId: `vade-fn-${fn.id}`,
		label: String(i + 1),
		blocks: fn.blocks,
		inlineChildren: null
	})), ...inlineFootnotes.map((children, i) => ({
		key: `ifn-${i}`,
		domId: `vade-fn-inline-${i + 1}`,
		label: String(footnotes.length + i + 1),
		blocks: [],
		inlineChildren: children
	}))];
	const renderedBlocks = blocks.map((blk, idx) => renderBlock(blk, idx, variant, clozeMode, singleParagraphPrompt, callbacks, "root"));
	const renderedFootnoteNodes = renderedFootnotes.length > 0 && variant !== "compact" && variant !== "note" ? renderedFootnotes.map((fn) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		id: fn.domId,
		className: "flex items-start gap-2 leading-relaxed",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "font-mono-num font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white shrink-0",
			children: [
				"[",
				fn.label,
				"]"
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "min-w-0 flex-1 space-y-1",
			children: fn.inlineChildren ? renderInlineNodes(fn.inlineChildren, clozeMode, fn.key, callbacks) : fn.blocks.map((b, bi) => renderBlock(b, bi, "compact", clozeMode, false, callbacks, fn.key))
		})]
	}, fn.key)) : null;
	calloutRangesRef.current = calloutTracker.ranges;
	const pacerWordsRef = (0, import_react.useRef)([]);
	const lastEmittedSigRef = (0, import_react.useRef)("");
	const renderedWords = wordTracker.words;
	pacerWordsRef.current = renderedWords;
	const wordsSignature = (() => {
		if (!wordPacerEnabled) return "";
		let h = 0x811c9dc5;
		for (let i = 0; i < renderedWords.length; i++) {
			const w = renderedWords[i];
			const t = w.text;
			for (let j = 0; j < t.length; j++) {
				h ^= t.charCodeAt(j);
				h = Math.imul(h, 16777619);
			}
			h ^= w.isBodyContent === false ? 0 : 1;
			h = Math.imul(h, 16777619);
		}
		return `${renderedWords.length}:${h >>> 0}`;
	})();
	(0, import_react.useEffect)(() => {
		if (!onPacerWordsChange) return;
		if (!wordPacerEnabled) {
			if (lastEmittedSigRef.current !== "") {
				lastEmittedSigRef.current = "";
				onPacerWordsChange([]);
			}
			return;
		}
		if (wordsSignature !== lastEmittedSigRef.current) {
			lastEmittedSigRef.current = wordsSignature;
			onPacerWordsChange(pacerWordsRef.current);
		}
	}, [
		wordPacerEnabled,
		wordsSignature,
		onPacerWordsChange
	]);
	(0, import_react.useEffect)(() => {
		const root = containerRef.current;
		if (!root) return;
		const clearAll = () => {
			root.querySelectorAll("[data-pacer-active=\"true\"]").forEach((el) => {
				el.removeAttribute("data-pacer-active");
			});
		};
		if (!wordPacerEnabled || !pacerCursorStore) {
			clearAll();
			lastAutoExpandedWordRef.current = null;
			return;
		}
		let lastFocusNonce = -1;
		const syncHighlight = () => {
			clearAll();
			const snap = pacerCursorStore.getSnapshot();
			if (snap.activePage !== pacerPageNumber || snap.wordIndex === null) {
				lastAutoExpandedWordRef.current = null;
				return;
			}
			if (lastAutoExpandedWordRef.current !== snap.wordIndex) {
				lastAutoExpandedWordRef.current = snap.wordIndex;
				const hitCollapsed = calloutRangesRef.current.filter((r) => !r.expanded && snap.wordIndex >= r.startIdx && snap.wordIndex < r.endIdx);
				if (hitCollapsed.length > 0) setCalloutExpandedOverrides((prev) => {
					const next = { ...prev };
					for (const r of hitCollapsed) next[r.key] = true;
					return next;
				});
			}
			const activeIndices = resolveReadableWordRange(pacerWordsRef.current, snap.wordIndex, pacerChunkSize);
			let firstEl = null;
			for (const wIdx of activeIndices) {
				const matches = root.querySelectorAll(`[data-pacer-word-idx="${wIdx}"]`);
				for (let mIdx = 0; mIdx < matches.length; mIdx++) {
					const el = matches[mIdx];
					el.setAttribute("data-pacer-active", "true");
					if (firstEl === null && el instanceof HTMLElement) firstEl = el;
				}
			}
			const activeTargetEl = firstEl;
			const shouldScroll = !(activeTargetEl !== null && activeTargetEl.closest(".hidden") !== null) && (snap.focusNonce !== lastFocusNonce || activeTargetEl !== null && (activeTargetEl.getBoundingClientRect().top < 84 || activeTargetEl.getBoundingClientRect().bottom > (window.innerHeight || 800) - 132));
			lastFocusNonce = snap.focusNonce;
			if (shouldScroll && activeTargetEl) activeTargetEl.scrollIntoView({
				block: "center",
				behavior: isEinkMode ? "auto" : "smooth"
			});
		};
		syncHighlight();
		return pacerCursorStore.subscribe(syncHighlight);
	}, [
		wordPacerEnabled,
		pacerCursorStore,
		pacerPageNumber,
		pacerChunkSize,
		isEinkMode,
		wordsSignature,
		calloutExpandedOverrides
	]);
	if (blocks.length === 0 && !showProps && footnotes.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: containerRef,
		"data-testid": testId,
		className: `min-w-0 ${variant === "compact" ? "space-y-1.5 text-xs sm:text-sm" : variant === "note" ? "space-y-2 text-xs leading-relaxed" : variant === "prompt" ? "space-y-2.5 text-[15px] sm:text-base" : "space-y-2.5 text-[15px] leading-relaxed"} ${className}`.trim(),
		children: [
			showProps && frontmatter && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ObsidianFrontmatterCard, {
				frontmatter,
				onTagClick
			}),
			renderedBlocks,
			renderedFootnoteNodes && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				"aria-label": "Footnotes",
				"data-testid": "obsidian-footnotes-section",
				className: "mt-4 pt-3 border-t border-slate-200/85 dark:border-[#242D37] eink:border-black eink-dark:border-white/50 space-y-1.5 text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "space-y-1.5 list-none pl-0",
					children: renderedFootnoteNodes
				})
			}),
			activeLightboxMedia && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoteMediaLightbox, {
				media: activeLightboxMedia,
				displayTheme,
				onImportToLibrary: onImportMediaPdfToLibrary,
				onClose: () => setActiveLightboxMedia(null)
			})
		]
	});
});
MarkdownRichText.displayName = "MarkdownRichText";
// src/lib/markdownEditActions.ts
var MAX_EDIT_HISTORY_ENTRIES = 80;
var TYPING_COALESCE_WINDOW_MS = 650;
function createEditHistory(noteId, initialText, selStart = initialText.length, selEnd = initialText.length) {
	return {
		noteId,
		entries: [{
			text: initialText,
			selStart,
			selEnd,
			timestampMs: Date.now(),
			source: "init"
		}],
		index: 0
	};
}
function pushEditHistory(stack, snapshot) {
	const ts = snapshot.timestampMs ?? Date.now();
	const current = stack.entries[stack.index];
	if (current && current.text === snapshot.text) {
		const updated = stack.entries.slice();
		updated[stack.index] = {
			...current,
			selStart: snapshot.selStart,
			selEnd: snapshot.selEnd
		};
		return {
			...stack,
			entries: updated
		};
	}
	const nextEntry = {
		text: snapshot.text,
		selStart: snapshot.selStart,
		selEnd: snapshot.selEnd,
		timestampMs: ts,
		source: snapshot.source
	};
	if (current && stack.index === stack.entries.length - 1 && current.source === "typing" && snapshot.source === "typing" && ts - current.timestampMs <= TYPING_COALESCE_WINDOW_MS && Math.abs(snapshot.text.length - current.text.length) <= 4 && !snapshot.text.slice(Math.max(0, snapshot.selStart - 1), snapshot.selStart).includes("\n")) {
		const updated = stack.entries.slice();
		updated[stack.index] = nextEntry;
		return {
			...stack,
			entries: updated
		};
	}
	const truncated = stack.entries.slice(0, stack.index + 1);
	truncated.push(nextEntry);
	if (truncated.length > MAX_EDIT_HISTORY_ENTRIES) {
		const excess = truncated.length - MAX_EDIT_HISTORY_ENTRIES;
		const trimmed = truncated.slice(excess);
		return {
			...stack,
			entries: trimmed,
			index: trimmed.length - 1
		};
	}
	return {
		...stack,
		entries: truncated,
		index: truncated.length - 1
	};
}
function canUndoEditHistory(stack) {
	return stack.index > 0;
}
function canRedoEditHistory(stack) {
	return stack.index >= 0 && stack.index < stack.entries.length - 1;
}
function undoEditHistory(stack) {
	if (!canUndoEditHistory(stack)) return {
		nextStack: stack,
		snapshot: null
	};
	const nextIndex = stack.index - 1;
	return {
		nextStack: {
			...stack,
			index: nextIndex
		},
		snapshot: stack.entries[nextIndex] ?? null
	};
}
function redoEditHistory(stack) {
	if (!canRedoEditHistory(stack)) return {
		nextStack: stack,
		snapshot: null
	};
	const nextIndex = stack.index + 1;
	return {
		nextStack: {
			...stack,
			index: nextIndex
		},
		snapshot: stack.entries[nextIndex] ?? null
	};
}
function toggleInlineDelimiter(value, selStart, selEnd, delimiter, placeholder) {
	const dLen = delimiter.length;
	const before = value.slice(0, selStart);
	const selected = value.slice(selStart, selEnd);
	const after = value.slice(selEnd);
	if (selected.length >= dLen * 2 && selected.startsWith(delimiter) && selected.endsWith(delimiter) && !(delimiter === "*" && selected.startsWith("**") && selected.endsWith("**"))) {
		const unwrapped = selected.slice(dLen, selected.length - dLen);
		return {
			nextValue: before + unwrapped + after,
			nextCursorStart: selStart,
			nextCursorEnd: selStart + unwrapped.length
		};
	}
	if (before.endsWith(delimiter) && after.startsWith(delimiter) && !(delimiter === "*" && before.endsWith("**") && after.startsWith("**"))) return {
		nextValue: before.slice(0, before.length - dLen) + selected + after.slice(dLen),
		nextCursorStart: selStart - dLen,
		nextCursorEnd: selEnd - dLen
	};
	const inner = selected || placeholder;
	return {
		nextValue: before + `${delimiter}${inner}${delimiter}` + after,
		nextCursorStart: selStart + dLen,
		nextCursorEnd: selStart + dLen + inner.length
	};
}
function getLineRangeBounds(value, selStart, selEnd) {
	const blockStart = value.lastIndexOf("\n", Math.max(0, selStart - 1)) + 1;
	const adjustedEnd = selEnd > selStart && value[selEnd - 1] === "\n" ? selEnd - 1 : selEnd;
	const nextNewline = value.indexOf("\n", adjustedEnd);
	const blockEnd = nextNewline === -1 ? value.length : nextNewline;
	return {
		blockStart,
		blockEnd,
		lines: value.slice(blockStart, blockEnd).split("\n")
	};
}
function applyHeadingTransform(value, selStart, selEnd, targetLevel) {
	const { blockStart, blockEnd, lines } = getLineRangeBounds(value, selStart, selEnd);
	const line = lines[0] ?? "";
	const match = line.match(/^(\s*)(#{1,6})\s+(.*)$/);
	const leading = match ? match[1] : line.match(/^(\s*)/)?.[1] ?? "";
	const currentLevel = match ? match[2].length : 0;
	const rest = match ? match[3] : line.slice(leading.length);
	let nextLevel;
	if (targetLevel === "cycle") {
		if (currentLevel === 0) nextLevel = 1;
		else if (currentLevel === 1) nextLevel = 2;
		else if (currentLevel === 2) nextLevel = 3;
		else nextLevel = 0;
	} else nextLevel = currentLevel === targetLevel ? 0 : targetLevel;
	const prefix = nextLevel > 0 ? `${"#".repeat(nextLevel)} ` : "";
	const updatedFirstLine = `${leading}${prefix}${rest}`;
	const updatedBlock = [updatedFirstLine, ...lines.slice(1)].join("\n");
	const nextValue = value.slice(0, blockStart) + updatedBlock + value.slice(blockEnd);
	const oldPrefixLen = match ? leading.length + match[2].length + 1 : leading.length;
	const newPrefixLen = leading.length + prefix.length;
	const delta = newPrefixLen - oldPrefixLen;
	const cursorBase = Math.max(blockStart + newPrefixLen, selStart + delta);
	return {
		nextValue,
		nextCursorStart: cursorBase,
		nextCursorEnd: selEnd === selStart ? cursorBase : Math.max(cursorBase, Math.min(blockStart + updatedFirstLine.length, selEnd + delta))
	};
}
function transformSelectedLines(value, selStart, selEnd, mapper) {
	const { blockStart, blockEnd, lines } = getLineRangeBounds(value, selStart, selEnd);
	const { nextLines, firstLineDelta, totalDelta } = mapper(lines);
	const nextBlock = nextLines.join("\n");
	const nextValue = value.slice(0, blockStart) + nextBlock + value.slice(blockEnd);
	const nextCursorStart = Math.max(blockStart, selStart + firstLineDelta);
	return {
		nextValue,
		nextCursorStart,
		nextCursorEnd: selStart === selEnd ? Math.max(nextCursorStart, selEnd + totalDelta) : Math.max(nextCursorStart, Math.min(blockStart + nextBlock.length, selEnd + totalDelta))
	};
}
function applyMarkdownEditAction(value, kind, selStart, selEnd) {
	const start = Math.max(0, Math.min(value.length, selStart));
	const end = Math.max(start, Math.min(value.length, selEnd));
	const selected = value.slice(start, end);
	switch (kind) {
		case "bold": return toggleInlineDelimiter(value, start, end, "**", "key term");
		case "italic": return toggleInlineDelimiter(value, start, end, "*", "emphasis");
		case "strike": return toggleInlineDelimiter(value, start, end, "~~", "strikethrough");
		case "highlight": return toggleInlineDelimiter(value, start, end, "==", "key point");
		case "code":
			if (selected.includes("\n")) {
				const before = value.slice(0, start);
				const after = value.slice(end);
				const needTop = before.length > 0 && !before.endsWith("\n") ? "\n" : "";
				const fenced = `${needTop}\`\`\`\n${selected}\n\`\`\`${after.length > 0 && !after.startsWith("\n") ? "\n" : ""}`;
				const codeStart = before.length + needTop.length + 4;
				return {
					nextValue: before + fenced + after,
					nextCursorStart: codeStart,
					nextCursorEnd: codeStart + selected.length
				};
			}
			return toggleInlineDelimiter(value, start, end, "`", "code");
		case "math":
			if (selected.includes("\n")) {
				const before = value.slice(0, start);
				const after = value.slice(end);
				const needTop = before.length > 0 && !before.endsWith("\n") ? "\n" : "";
				const fenced = `${needTop}$$\n${selected}\n$$${after.length > 0 && !after.startsWith("\n") ? "\n" : ""}`;
				const mathStart = before.length + needTop.length + 3;
				return {
					nextValue: before + fenced + after,
					nextCursorStart: mathStart,
					nextCursorEnd: mathStart + selected.length
				};
			}
			return toggleInlineDelimiter(value, start, end, "$", "x^2");
		case "h1": return applyHeadingTransform(value, start, end, 1);
		case "h2": return applyHeadingTransform(value, start, end, 2);
		case "h3": return applyHeadingTransform(value, start, end, 3);
		case "heading": return applyHeadingTransform(value, start, end, "cycle");
		case "checklist": return transformSelectedLines(value, start, end, (lines) => {
			const nonEmpty = lines.filter((l) => l.trim().length > 0);
			const allAreChecklist = nonEmpty.length > 0 && nonEmpty.every((l) => /^\s*[-*+]\s+\[(?: |x|X|\/|-|>|<|!|\?|\*)\]\s*/.test(l));
			let firstDelta = 0;
			let totalDelta = 0;
			return {
				nextLines: lines.map((line, i) => {
					let nextLine = line;
					if (allAreChecklist) nextLine = line.replace(/^(\s*)[-*+]\s+\[(?: |x|X|\/|-|>|<|!|\?|\*)\]\s*/, "$1");
					else if (/^\s*[-*+]\s+\[(?: |x|X|\/|-|>|<|!|\?|\*)\]\s*/.test(line)) nextLine = line;
					else if (/^\s*[-*+]\s+/.test(line)) nextLine = line.replace(/^(\s*)[-*+]\s+/, "$1- [ ] ");
					else {
						const lead = line.match(/^(\s*)/)?.[1] ?? "";
						nextLine = `${lead}- [ ] ${line.slice(lead.length)}`;
					}
					const delta = nextLine.length - line.length;
					if (i === 0) firstDelta = delta;
					totalDelta += delta;
					return nextLine;
				}),
				firstLineDelta: firstDelta,
				totalDelta
			};
		});
		case "blockquote": return transformSelectedLines(value, start, end, (lines) => {
			const nonEmpty = lines.filter((l) => l.trim().length > 0);
			const allQuoted = nonEmpty.length > 0 && nonEmpty.every((l) => /^\s*>/.test(l));
			let firstDelta = 0;
			let totalDelta = 0;
			return {
				nextLines: lines.map((line, i) => {
					const nextLine = allQuoted ? line.replace(/^(\s*)>\s?/, "$1") : line.trim().length === 0 && lines.length > 1 ? line : `> ${line}`;
					const delta = nextLine.length - line.length;
					if (i === 0) firstDelta = delta;
					totalDelta += delta;
					return nextLine;
				}),
				firstLineDelta: firstDelta,
				totalDelta
			};
		});
		case "callout": {
			if (selected.trim().length > 0) {
				const quotedBody = selected.split("\n").map((line) => `> ${line}`).join("\n");
				const before = value.slice(0, start);
				const after = value.slice(end);
				const leading = before.length === 0 ? "" : before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n";
				const insertion = `${leading}> [!note] Clinical Pearl\n${quotedBody}${after.length === 0 || after.startsWith("\n") ? "" : "\n"}`;
				const titleStart = before.length + leading.length + 10;
				return {
					nextValue: before + insertion + after,
					nextCursorStart: titleStart,
					nextCursorEnd: titleStart + 14
				};
			}
			const before = value.slice(0, start);
			const after = value.slice(end);
			const leading = before.length === 0 ? "" : before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n";
			const trailing = after.length === 0 || after.startsWith("\n") ? "" : "\n";
			const insertion = `${leading}${OBSIDIAN_CALLOUT_TEMPLATE}${trailing}`;
			const titleStart = before.length + leading.length + 10;
			return {
				nextValue: before + insertion + after,
				nextCursorStart: titleStart,
				nextCursorEnd: titleStart + 14
			};
		}
		case "hr": {
			const before = value.slice(0, start);
			const after = value.slice(end);
			const insertion = `${before.length === 0 ? "" : before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n"}---${after.length === 0 ? "\n" : after.startsWith("\n\n") ? "" : after.startsWith("\n") ? "\n" : "\n\n"}`;
			const cursorPos = before.length + insertion.length;
			return {
				nextValue: before + insertion + after,
				nextCursorStart: cursorPos,
				nextCursorEnd: cursorPos
			};
		}
		case "indent": return transformSelectedLines(value, start, end, (lines) => {
			let firstDelta = 0;
			let totalDelta = 0;
			return {
				nextLines: lines.map((line, i) => {
					const nextLine = `  ${line}`;
					if (i === 0) firstDelta = 2;
					totalDelta += 2;
					return nextLine;
				}),
				firstLineDelta: firstDelta,
				totalDelta
			};
		});
		case "outdent": return transformSelectedLines(value, start, end, (lines) => {
			let firstDelta = 0;
			let totalDelta = 0;
			return {
				nextLines: lines.map((line, i) => {
					let nextLine = line;
					if (line.startsWith("  ")) nextLine = line.slice(2);
					else if (line.startsWith("	")) nextLine = line.slice(1);
					else if (line.startsWith(" ")) nextLine = line.slice(1);
					const delta = nextLine.length - line.length;
					if (i === 0) firstDelta = delta;
					totalDelta += delta;
					return nextLine;
				}),
				firstLineDelta: firstDelta,
				totalDelta
			};
		});
		case "list": {
			if (selected.includes("\n")) return transformSelectedLines(value, start, end, (lines) => {
				const nonEmpty = lines.filter((l) => l.trim().length > 0);
				const allBullets = nonEmpty.length > 0 && nonEmpty.every((l) => /^\s*[-*+]\s+/.test(l));
				let firstDelta = 0;
				let totalDelta = 0;
				return {
					nextLines: lines.map((line, i) => {
						const nextLine = allBullets ? line.replace(/^(\s*)[-*+]\s+/, "$1") : line.trim().length === 0 ? line : /^\s*[-*+]\s+/.test(line) ? line : `- ${line}`;
						const delta = nextLine.length - line.length;
						if (i === 0) firstDelta = delta;
						totalDelta += delta;
						return nextLine;
					}),
					firstLineDelta: firstDelta,
					totalDelta
				};
			});
			const before = value.slice(0, start);
			const prefix = before.length > 0 && !before.endsWith("\n") ? "\n- " : "- ";
			const inner = selected || "Clinical point";
			return {
				nextValue: before + `${prefix}${inner}` + value.slice(end),
				nextCursorStart: before.length + prefix.length,
				nextCursorEnd: before.length + prefix.length + inner.length
			};
		}
		case "numbered_list": {
			if (selected.includes("\n")) return transformSelectedLines(value, start, end, (lines) => {
				const nonEmpty = lines.filter((l) => l.trim().length > 0);
				const allOrdered = nonEmpty.length > 0 && nonEmpty.every((l) => /^\s*\d+\.\s+/.test(l));
				let firstDelta = 0;
				let totalDelta = 0;
				let seq = 1;
				return {
					nextLines: lines.map((line, i) => {
						const nextLine = allOrdered ? line.replace(/^(\s*)\d+\.\s+/, "$1") : line.trim().length === 0 ? line : /^\s*\d+\.\s+/.test(line) ? line : `${seq++}. ${line}`;
						const delta = nextLine.length - line.length;
						if (i === 0) firstDelta = delta;
						totalDelta += delta;
						return nextLine;
					}),
					firstLineDelta: firstDelta,
					totalDelta
				};
			});
			const { blockStart, blockEnd, lines } = getLineRangeBounds(value, start, end);
			const line = lines[0] ?? "";
			if (/^\s*\d+\.\s+/.test(line)) {
				const nextLine = line.replace(/^(\s*)\d+\.\s+/, "$1");
				const delta = nextLine.length - line.length;
				return {
					nextValue: value.slice(0, blockStart) + nextLine + value.slice(blockEnd),
					nextCursorStart: Math.max(blockStart, start + delta),
					nextCursorEnd: Math.max(blockStart, end + delta)
				};
			}
			if (line.trim().length > 0 && start === end) {
				const nextLine = `1. ${line}`;
				return {
					nextValue: value.slice(0, blockStart) + nextLine + value.slice(blockEnd),
					nextCursorStart: start + 3,
					nextCursorEnd: end + 3
				};
			}
			const before = value.slice(0, start);
			const prefix = before.length > 0 && !before.endsWith("\n") ? "\n1. " : "1. ";
			const inner = selected || "Step one";
			return {
				nextValue: before + `${prefix}${inner}` + value.slice(end),
				nextCursorStart: before.length + prefix.length,
				nextCursorEnd: before.length + prefix.length + inner.length
			};
		}
		case "table": {
			const before = value.slice(0, start);
			const after = value.slice(end);
			const leading = before.length === 0 ? "" : before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n";
			const trailing = after.length === 0 || after.startsWith("\n") ? "" : "\n";
			const nextValue = before + `${leading}${MARKDOWN_TABLE_TEMPLATE}${trailing}` + after;
			const cursorPos = before.length + leading.length + 2;
			return {
				nextValue,
				nextCursorStart: cursorPos,
				nextCursorEnd: cursorPos + 7
			};
		}
	}
}
function detectActiveMarkdownFormats(value, selStart, selEnd) {
	const start = Math.max(0, Math.min(value.length, selStart));
	const end = Math.max(start, Math.min(value.length, selEnd));
	const lineStart = value.lastIndexOf("\n", Math.max(0, start - 1)) + 1;
	const lineEndRaw = value.indexOf("\n", start);
	const lineEnd = lineEndRaw === -1 ? value.length : lineEndRaw;
	const line = value.slice(lineStart, lineEnd);
	const before = value.slice(0, start);
	const selected = value.slice(start, end);
	const after = value.slice(end);
	const isWrappedWith = (delim) => {
		if (selected.startsWith(delim) && selected.endsWith(delim) && selected.length >= delim.length * 2) return true;
		if (before.endsWith(delim) && after.startsWith(delim)) return true;
		const beforeInLine = line.slice(0, Math.max(0, start - lineStart));
		const afterInLine = line.slice(Math.max(0, end - lineStart));
		const countToken = (s) => {
			let c = 0;
			let idx = 0;
			while ((idx = s.indexOf(delim, idx)) !== -1) {
				c++;
				idx += delim.length;
			}
			return c;
		};
		return countToken(beforeInLine) % 2 === 1 && countToken(afterInLine) % 2 === 1;
	};
	const trimmed = line.trimStart();
	const isChecklist = /^[-*+]\s+\[(?: |x|X|\/|-|>|<|!|\?|\*)\]\s*/.test(trimmed);
	const isBullet = !isChecklist && /^[-*+]\s+/.test(trimmed);
	const isNumbered = /^\d+\.\s+/.test(trimmed);
	const isCallout = /^>\s*\[![a-zA-Z0-9_-]+\]/.test(trimmed);
	const isBlockquote = !isCallout && /^>\s?/.test(trimmed);
	const isTable = trimmed.includes("|") && trimmed.startsWith("|");
	return {
		h1: /^#\s+/.test(trimmed),
		h2: /^##\s+/.test(trimmed),
		h3: /^###\s+/.test(trimmed),
		bold: isWrappedWith("**"),
		italic: !isWrappedWith("**") && (selected.startsWith("*") && selected.endsWith("*") && selected.length >= 2 || before.endsWith("*") && !before.endsWith("**") && after.startsWith("*") && !after.startsWith("**")),
		strike: isWrappedWith("~~"),
		highlight: isWrappedWith("=="),
		code: isWrappedWith("`"),
		math: isWrappedWith("$"),
		blockquote: isBlockquote,
		callout: isCallout,
		checklist: isChecklist,
		list: isBullet,
		numbered_list: isNumbered,
		table: isTable
	};
}
// src/lib/markdownTableBuilder.ts
function createEmptyTableDraft(cols = 3, rows = 2) {
	const safeCols = Math.max(1, Math.min(8, Math.floor(cols)));
	const safeRows = Math.max(1, Math.min(12, Math.floor(rows)));
	return {
		headers: Array.from({ length: safeCols }, (_, idx) => `Column ${idx + 1}`),
		alignments: Array.from({ length: safeCols }, () => "left"),
		rows: Array.from({ length: safeRows }, () => Array.from({ length: safeCols }, () => ""))
	};
}
function splitPipeRowCells(line) {
	const trimmed = line.trim();
	if (!trimmed.includes("|")) return null;
	let body = trimmed;
	if (body.startsWith("|")) body = body.slice(1);
	if (body.endsWith("|")) body = body.slice(0, -1);
	const cells = [];
	let current = "";
	for (let i = 0; i < body.length; i++) {
		const ch = body[i];
		if (ch === "\\" && body[i + 1] === "|") {
			current += "\\|";
			i++;
			continue;
		}
		if (ch === "|") {
			cells.push(current.trim());
			current = "";
			continue;
		}
		current += ch;
	}
	cells.push(current.trim());
	return cells.length >= 1 ? cells : null;
}
function parseTableDelimiterCells(line) {
	const cells = splitPipeRowCells(line);
	if (!cells || cells.length === 0) return null;
	const alignments = [];
	for (const rawCell of cells) {
		const token = rawCell.trim();
		if (!/^:?-{2,}:?$/.test(token)) return null;
		const left = token.startsWith(":");
		const right = token.endsWith(":");
		if (left && right) alignments.push("center");
		else if (right) alignments.push("right");
		else alignments.push("left");
	}
	return alignments;
}
function escapeCellText(raw) {
	return raw.replace(/\r?\n/g, " ").replace(new RegExp("(?<!\\\\)\\|", "g"), "\\|").trim();
}
function serializeTableDraftToMarkdown(draft) {
	const colCount = Math.max(1, draft.headers.length);
	const normalizedHeaders = Array.from({ length: colCount }, (_, c) => escapeCellText(draft.headers[c] ?? "") || `Col ${c + 1}`);
	const normalizedAligns = Array.from({ length: colCount }, (_, c) => draft.alignments[c] ?? "left");
	const normalizedRows = (draft.rows.length > 0 ? draft.rows : [Array(colCount).fill("")]).map((row) => Array.from({ length: colCount }, (_, c) => escapeCellText(row[c] ?? "")));
	const normColWidths = Array.from({ length: colCount }, (_, c) => clampTableColWidth(draft.colWidths?.[c]));
	const normRowHeights = Array.from({ length: 1 + normalizedRows.length }, (_, r) => clampTableRowHeight(draft.rowHeights?.[r]));
	const sizingLine = serializeTableSizingComment(normColWidths, normRowHeights);
	const headerLine = `| ${normalizedHeaders.join(" | ")} |`;
	const delimLine = `| ${normalizedAligns.map((align) => align === "center" ? ":---:" : align === "right" ? "---:" : ":---").join(" | ")} |`;
	const rowLines = normalizedRows.map((row) => `| ${row.join(" | ")} |`);
	return sizingLine ? [
		sizingLine,
		headerLine,
		delimLine,
		...rowLines
	].join("\n") : [
		headerLine,
		delimLine,
		...rowLines
	].join("\n");
}
function detectMarkdownTableAtCursor(value, cursorPos) {
	if (!value) return null;
	const safeCursor = Math.max(0, Math.min(value.length, cursorPos));
	const lines = value.split("\n");
	const lineBounds = [];
	let offset = 0;
	for (let i = 0; i < lines.length; i++) {
		const text = lines[i];
		lineBounds.push({
			start: offset,
			end: offset + text.length,
			text
		});
		offset += text.length + 1;
	}
	let cursorLineIdx = lineBounds.findIndex((b, idx) => safeCursor >= b.start && (safeCursor <= b.end || idx === lineBounds.length - 1));
	if (cursorLineIdx === -1) return null;
	if (parseTableSizingCommentLine(lineBounds[cursorLineIdx].text) && cursorLineIdx + 1 < lineBounds.length && lineBounds[cursorLineIdx + 1].text.includes("|")) cursorLineIdx += 1;
	if (!lineBounds[cursorLineIdx].text.includes("|")) return null;
	let startLine = cursorLineIdx;
	while (startLine > 0 && lineBounds[startLine - 1].text.includes("|")) startLine--;
	let endLine = cursorLineIdx;
	while (endLine < lineBounds.length - 1 && lineBounds[endLine + 1].text.includes("|")) endLine++;
	if (endLine - startLine < 1) return null;
	const headerCells = splitPipeRowCells(lineBounds[startLine].text);
	const alignments = parseTableDelimiterCells(lineBounds[startLine + 1].text);
	if (!headerCells || !alignments || headerCells.length !== alignments.length) return null;
	const colCount = headerCells.length;
	const rows = [];
	for (let i = startLine + 2; i <= endLine; i++) {
		const rowCells = splitPipeRowCells(lineBounds[i].text);
		if (!rowCells) break;
		rows.push(Array.from({ length: colCount }, (_, c) => (rowCells[c] ?? "").replace(/\\\|/g, "|")));
	}
	if (rows.length === 0) rows.push(Array.from({ length: colCount }, () => ""));
	const sizing = startLine > 0 ? parseTableSizingCommentLine(lineBounds[startLine - 1].text) : null;
	const startOffset = sizing ? lineBounds[startLine - 1].start : lineBounds[startLine].start;
	const colWidths = sizing ? Array.from({ length: colCount }, (_, c) => sizing.colWidths[c] ?? null) : void 0;
	const rowHeights = sizing ? Array.from({ length: 1 + rows.length }, (_, r) => sizing.rowHeights[r] ?? null) : void 0;
	return {
		startOffset,
		endOffset: lineBounds[endLine].end,
		draft: {
			headers: headerCells.map((h) => h.replace(/\\\|/g, "|")),
			alignments,
			rows,
			...colWidths?.some((v) => v !== null) ? { colWidths } : {},
			...rowHeights?.some((v) => v !== null) ? { rowHeights } : {}
		}
	};
}
function applyTableDraftToText(value, draft, selection) {
	const tableMd = serializeTableDraftToMarkdown(draft);
	if (selection.existingRange) {
		const before = value.slice(0, selection.existingRange.startOffset);
		const after = value.slice(selection.existingRange.endOffset);
		const nextValue = before + tableMd + after;
		const cursorPos = before.length + tableMd.length;
		return {
			nextValue,
			nextCursorStart: cursorPos,
			nextCursorEnd: cursorPos
		};
	}
	const start = Math.max(0, Math.min(value.length, selection.start));
	const end = Math.max(start, Math.min(value.length, selection.end));
	const before = value.slice(0, start);
	const after = value.slice(end);
	const leading = before.length === 0 ? "" : before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n";
	const nextValue = before + `${leading}${tableMd}${after.length === 0 || after.startsWith("\n") ? "" : "\n"}` + after;
	const firstHeaderStart = before.length + leading.length + 2;
	return {
		nextValue,
		nextCursorStart: firstHeaderStart,
		nextCursorEnd: firstHeaderStart + ((draft.headers[0] ?? "Column 1").trim().length || 8)
	};
}
function stripQuotePrefix(line) {
	const m = line.match(/^((?:\s*>\s?)+)(.*)$/);
	if (m) return {
		prefix: m[1],
		content: m[2]
	};
	return {
		prefix: "",
		content: line
	};
}
function looksLikePipeTableRow(content) {
	const trimmed = content.trim();
	if (!trimmed.includes("|")) return false;
	if (/^\s*%%/.test(trimmed)) return false;
	return splitPipeRowCells(trimmed) !== null;
}
/**
* Updates (inserts, replaces, or removes) the `%%vade-table:{...}%%` metadata line
* immediately preceding the Nth GFM pipe table (`targetTableIndex`, 0-based) in Markdown text.
*/
function updateNthMarkdownTableSizing(markdown, targetTableIndex, colWidths, rowHeights) {
	if (!markdown || targetTableIndex < 0) return markdown;
	const usesCrlf = markdown.includes("\r\n");
	const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
	let startLineIdx = 0;
	if (lines[0]?.replace(/^\uFEFF/, "") === "---") {
		for (let i = 1; i < lines.length; i++) if (lines[i] === "---" || lines[i] === "...") {
			startLineIdx = i + 1;
			break;
		}
	}
	let tableCount = 0;
	let inFence = false;
	let i = startLineIdx;
	while (i < lines.length) {
		const { prefix, content } = stripQuotePrefix(lines[i]);
		const trimmedContent = content.trim();
		if (/^```/.test(trimmedContent)) {
			inFence = !inFence;
			i += 1;
			continue;
		}
		if (inFence) {
			i += 1;
			continue;
		}
		if (i + 1 < lines.length && looksLikePipeTableRow(content)) {
			const delimAligns = parseTableDelimiterCells(stripQuotePrefix(lines[i + 1]).content);
			if (delimAligns && delimAligns.length > 0) {
				if (tableCount === targetTableIndex) {
					const commentText = serializeTableSizingComment(colWidths, rowHeights);
					const formattedComment = commentText ? `${prefix}${commentText}` : null;
					const prevIdx = i - 1;
					const hasPrevSizing = prevIdx >= startLineIdx && parseTableSizingCommentLine(stripQuotePrefix(lines[prevIdx]).content) !== null;
					const nextLines = [...lines];
					if (formattedComment) {
						if (hasPrevSizing) nextLines[prevIdx] = formattedComment;
						else nextLines.splice(i, 0, formattedComment);
					} else if (hasPrevSizing) nextLines.splice(prevIdx, 1);
					return nextLines.join(usesCrlf ? "\r\n" : "\n");
				}
				tableCount += 1;
				i += 2;
				while (i < lines.length) {
					if (!looksLikePipeTableRow(stripQuotePrefix(lines[i]).content)) break;
					i += 1;
				}
				continue;
			}
		}
		i += 1;
	}
	return markdown;
}
// src/lib/studyNoteWorkflow.ts
/**
* Computes the exact DOM heading ID used by `MarkdownRichText.tsx`
* so Outline clicks smooth-scroll reliably to the rendered heading element.
*/
function buildMarkdownHeadingDomId(plainHeadingText, blockId) {
	if (blockId) return `vade-block-${blockId}`;
	const slug = plainHeadingText.trim().toLowerCase().replace(/\s+/g, "-");
	return slug ? `vade-heading-${slug}` : "";
}
function stripInlineHeadingSyntax(raw) {
	return raw.replace(/\s+\^([a-zA-Z0-9_-]+)\s*$/, "").replace(/`([^`]*)`/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\*([^*]+)\*/g, "$1").replace(/==([^=]+)==/g, "$1").replace(/~~([^~]+)~~/g, "$1").replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2").replace(/\[\[([^\]]+)\]\]/g, "$1").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").trim();
}
/**
* Extracts ATX headings (`#` .. `######`) from Markdown while skipping
* leading YAML frontmatter and fenced code blocks.
*/
function extractMarkdownOutline(markdown) {
	const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
	const headings = [];
	let lineStartOffset = 0;
	let idx = 0;
	if (lines.length >= 3 && lines[0].trim() === "---") {
		for (let j = 1; j < lines.length; j++) if (lines[j].trim() === "---") {
			for (let k = 0; k <= j; k++) lineStartOffset += lines[k].length + 1;
			idx = j + 1;
			break;
		}
	}
	let activeFence = null;
	for (; idx < lines.length; idx++) {
		const line = lines[idx];
		const trimmed = line.trim();
		if (trimmed.startsWith("```")) activeFence = activeFence === "```" ? null : activeFence ?? "```";
		else if (trimmed.startsWith("~~~")) activeFence = activeFence === "~~~" ? null : activeFence ?? "~~~";
		else if (!activeFence) {
			const m = line.match(/^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/);
			if (m) {
				const depth = Math.min(6, Math.max(1, m[1].length));
				const rawHeading = m[2];
				const blockId = rawHeading.match(/\s+\^([a-zA-Z0-9_-]+)\s*$/)?.[1];
				const cleanText = stripInlineHeadingSyntax(rawHeading);
				if (cleanText) {
					const domId = buildMarkdownHeadingDomId(cleanText, blockId);
					headings.push({
						id: `${idx}-${domId || cleanText}`,
						depth,
						text: cleanText,
						domId,
						lineIndex: idx,
						charOffset: lineStartOffset
					});
				}
			}
		}
		lineStartOffset += line.length + 1;
	}
	return headings;
}
/**
* Detects an active `[[wikilink` or inline `#tag` autocomplete trigger
* immediately preceding the caret.
*/
function detectEditorAutocompleteTrigger(text, cursorPos) {
	const safeCursor = Math.max(0, Math.min(text.length, cursorPos));
	const before = text.slice(0, safeCursor);
	const openWikiIdx = before.lastIndexOf("[[");
	if (openWikiIdx >= 0) {
		const segment = before.slice(openWikiIdx + 2);
		if (!segment.includes("]]") && !segment.includes("\n")) return {
			kind: "wikilink",
			startIdx: openWikiIdx,
			endIdx: safeCursor,
			query: segment
		};
	}
	const lastNewline = before.lastIndexOf("\n");
	const currentLineBefore = before.slice(lastNewline + 1);
	const tagMatch = currentLineBefore.match(/(?:^|[\s(])#([a-zA-Z0-9_/-]{0,40})$/);
	if (tagMatch) {
		const query = tagMatch[1] ?? "";
		const hashPosInLine = currentLineBefore.length - query.length - 1;
		if (!currentLineBefore.slice(hashPosInLine + 1).startsWith("#")) return {
			kind: "tag",
			startIdx: lastNewline + 1 + hashPosInLine,
			endIdx: safeCursor,
			query
		};
	}
	return null;
}
function findNoteTextMatches(content, query) {
	const clean = query.trim();
	if (!clean) return [];
	const haystack = content.toLowerCase();
	const needle = clean.toLowerCase();
	const matches = [];
	let cursor = 0;
	while (cursor <= haystack.length - needle.length) {
		const hit = haystack.indexOf(needle, cursor);
		if (hit === -1) break;
		matches.push({
			start: hit,
			end: hit + needle.length
		});
		cursor = hit + Math.max(1, needle.length);
	}
	return matches;
}
function pushNoteNavigationHistory(history, currentNoteId, targetNoteId, maxLength = 16) {
	if (!currentNoteId || currentNoteId === targetNoteId) return history;
	if (history[history.length - 1] === currentNoteId) return history;
	return [...history.slice(-(maxLength - 1)), currentNoteId];
}
function popNoteNavigationHistory(history) {
	if (history.length === 0) return {
		previousNoteId: null,
		nextHistory: []
	};
	return {
		previousNoteId: history[history.length - 1],
		nextHistory: history.slice(0, -1)
	};
}
// src/lib/studyNoteTemplates.ts
var CLINICAL_NOTE_TEMPLATES = [
	{
		id: "drug_monograph",
		label: "Drug Monograph",
		shortDesc: "Class, mechanism, dosing, pearls & contraindications",
		defaultTitle: "Drug Monograph",
		defaultTags: ["pharma"],
		body: [
			"## Overview",
			"- **Class:** ",
			"- **Mechanism:** ",
			"- **Key Indications:** ",
			"",
			"## Dosing & Kinetics",
			"| Parameter | Value |",
			"| --- | --- |",
			"| Adult Dose | |",
			"| Onset / Peak | |",
			"| Elimination / Half-life | |",
			"",
			"> [!clinical] Bedside Pearl",
			"> Key titration note or organ-failure adjustment.",
			"",
			"> [!warning] Contraindications & Hazards",
			"> Major adverse effects, drug interactions, or rescue antidote.",
			"",
			"## Monitoring",
			"- [ ] Baseline labs / ECG",
			"- [ ] Target clinical endpoint"
		].join("\n")
	},
	{
		id: "case_report",
		label: "Case / Morning Report",
		shortDesc: "Presentation, vitals, DDx, workup & clinical takeaway",
		defaultTitle: "Case Report",
		defaultTags: ["case", "rounds"],
		body: [
			"## Presentation",
			"- **Chief Complaint:** ",
			"- **Age / Sex / PMH:** ",
			"- **Vitals:** BP / HR / RR / SpO2 / Temp",
			"",
			"## Key Findings",
			"- **Exam:** ",
			"- **Labs / Imaging:** ",
			"",
			"## Assessment & Differential",
			"1. **Most Likely:** ",
			"2. **Must-Not-Miss:** ",
			"3. **Alternative:** ",
			"",
			"## Plan & Action Items",
			"- [ ] Stabilization / initial orders",
			"- [ ] Confirmatory test",
			"",
			"> [!tip] Takeaway Pearl",
			"> One clinical rule to remember from this case."
		].join("\n")
	},
	{
		id: "differential_dx",
		label: "Differential Diagnosis",
		shortDesc: "Structured matrix comparing etiology, red flags & first test",
		defaultTitle: "Differential Diagnosis",
		defaultTags: ["ddx"],
		body: [
			"## Clinical Syndrome",
			"Trigger symptom / abnormality: ",
			"",
			"## Must-Not-Miss Diagnoses",
			"| Diagnosis | Key Clue / Red Flag | First Test | Immediate Action |",
			"| --- | --- | --- | --- |",
			"| | | | |",
			"| | | | |",
			"| | | | |",
			"",
			"## Categorized Framework",
			"- **Vascular / Cardiac:** ",
			"- **Infectious / Inflammatory:** ",
			"- **Toxic / Metabolic:** ",
			"- **Structural / Mechanical:** ",
			"",
			"> [!question] Board / Pimping Prompt",
			"> What single bedside finding separates the top two mimics?"
		].join("\n")
	},
	{
		id: "daily_study_log",
		label: "Daily Study Log",
		shortDesc: "Focus goals, textbook pages, pearls & open questions",
		defaultTitle: "Daily Study Log",
		defaultTags: ["daily"],
		body: [
			"## Today’s Focus",
			"- [ ] Primary chapter / topic",
			"- [ ] Due spaced-recall cards",
			"",
			"## High-Yield Pearls",
			"- ",
			"",
			"## Open Questions to Look Up",
			"- [ ] ",
			"",
			"> [!note] End-of-Day Reflection",
			"> One weak concept to revisit tomorrow."
		].join("\n")
	}
];
var CALLOUT_PRESETS = [
	{
		id: "note",
		label: "Note",
		defaultHeading: "Clinical Note",
		syntax: "> [!note] Clinical Note\n> "
	},
	{
		id: "clinical",
		label: "Clinical Pearl",
		defaultHeading: "Clinical Pearl",
		syntax: "> [!clinical] Clinical Pearl\n> "
	},
	{
		id: "tip",
		label: "Tip",
		defaultHeading: "Bedside Tip",
		syntax: "> [!tip] Bedside Tip\n> "
	},
	{
		id: "warning",
		label: "Warning",
		defaultHeading: "Safety Warning",
		syntax: "> [!warning] Safety Warning\n> "
	},
	{
		id: "question",
		label: "Question",
		defaultHeading: "Check Yourself",
		syntax: "> [!question] Check Yourself\n> "
	},
	{
		id: "failure",
		label: "Pitfall",
		defaultHeading: "Common Pitfall",
		syntax: "> [!failure] Common Pitfall\n> "
	},
	{
		id: "abstract",
		label: "Summary",
		defaultHeading: "Key Summary",
		syntax: "> [!abstract] Key Summary\n> "
	},
	{
		id: "success",
		label: "Goal / Target",
		defaultHeading: "Clinical Target",
		syntax: "> [!success] Clinical Target\n> "
	},
	{
		id: "example",
		label: "Example",
		defaultHeading: "Worked Example",
		syntax: "> [!example] Worked Example\n> "
	}
];
var SLASH_COMMAND_CATALOG = [
	{
		id: "h1",
		label: "Heading 1",
		sublabel: "# Title",
		keywords: [
			"h1",
			"heading",
			"title"
		],
		kind: "block",
		insertText: "# "
	},
	{
		id: "h2",
		label: "Heading 2",
		sublabel: "## Section",
		keywords: [
			"h2",
			"heading",
			"section"
		],
		kind: "block",
		insertText: "## "
	},
	{
		id: "h3",
		label: "Heading 3",
		sublabel: "### Subsection",
		keywords: [
			"h3",
			"heading",
			"subsection"
		],
		kind: "block",
		insertText: "### "
	},
	{
		id: "checklist",
		label: "Checklist",
		sublabel: "- [ ] Task",
		keywords: [
			"todo",
			"task",
			"check",
			"checklist"
		],
		kind: "block",
		insertText: "- [ ] "
	},
	{
		id: "numbered-list",
		label: "Numbered List",
		sublabel: "1. Step",
		keywords: [
			"numbered",
			"ordered",
			"ol",
			"steps"
		],
		kind: "block",
		insertText: "1. "
	},
	{
		id: "table",
		label: "Table",
		sublabel: "3-column table",
		keywords: [
			"table",
			"matrix",
			"grid"
		],
		kind: "block",
		insertText: "| Column 1 | Column 2 | Column 3 |\n| --- | --- | --- |\n| | | |",
		cursorOffset: 2
	},
	{
		id: "callout-note",
		label: "Callout: Note",
		sublabel: "[!note]",
		keywords: [
			"callout",
			"note",
			"box"
		],
		kind: "callout",
		insertText: "> [!note] Clinical Note\n> "
	},
	{
		id: "callout-clinical",
		label: "Callout: Clinical Pearl",
		sublabel: "[!clinical]",
		keywords: [
			"callout",
			"clinical",
			"pearl"
		],
		kind: "callout",
		insertText: "> [!clinical] Clinical Pearl\n> "
	},
	{
		id: "callout-tip",
		label: "Callout: Tip",
		sublabel: "[!tip]",
		keywords: [
			"callout",
			"tip",
			"hint"
		],
		kind: "callout",
		insertText: "> [!tip] Bedside Tip\n> "
	},
	{
		id: "callout-warning",
		label: "Callout: Warning",
		sublabel: "[!warning]",
		keywords: [
			"callout",
			"warning",
			"caution",
			"alert",
			"hazard"
		],
		kind: "callout",
		insertText: "> [!warning] Safety Warning\n> "
	},
	{
		id: "callout-question",
		label: "Callout: Question",
		sublabel: "[!question]",
		keywords: [
			"callout",
			"question",
			"faq",
			"quiz"
		],
		kind: "callout",
		insertText: "> [!question] Check Yourself\n> "
	},
	{
		id: "callout-failure",
		label: "Callout: Pitfall",
		sublabel: "[!failure]",
		keywords: [
			"callout",
			"failure",
			"pitfall",
			"error",
			"mistake"
		],
		kind: "callout",
		insertText: "> [!failure] Common Pitfall\n> "
	},
	{
		id: "math",
		label: "Math Block",
		sublabel: "$$ formula $$",
		keywords: [
			"math",
			"equation",
			"latex",
			"formula"
		],
		kind: "block",
		insertText: "$$\n\n$$",
		cursorOffset: 3
	},
	{
		id: "code",
		label: "Code Block",
		sublabel: "``` snippet ```",
		keywords: [
			"code",
			"snippet",
			"mono"
		],
		kind: "block",
		insertText: "```\n\n```",
		cursorOffset: 4
	},
	{
		id: "divider",
		label: "Divider",
		sublabel: "---",
		keywords: [
			"hr",
			"divider",
			"line",
			"rule"
		],
		kind: "block",
		insertText: "---\n"
	},
	{
		id: "wikilink",
		label: "Link Note",
		sublabel: "[[Note]]",
		keywords: [
			"link",
			"wikilink",
			"note"
		],
		kind: "wikilink",
		insertText: "[["
	},
	...CLINICAL_NOTE_TEMPLATES.map((tpl) => ({
		id: `tpl-${tpl.id}`,
		label: `Template: ${tpl.label}`,
		sublabel: tpl.defaultTags.map((t) => `#${t}`).join(" "),
		keywords: [
			"template",
			tpl.label.toLowerCase(),
			...tpl.defaultTags
		],
		kind: "template",
		insertText: tpl.body,
		templateId: tpl.id
	}))
];
/**
* Detects an active `/` slash command at the start of a line or immediately after whitespace.
* Avoids triggering inside URLs (`https://`), file paths (`a/b`), or fractions (`16 mg/kg`).
*/
function detectSlashCommandTrigger(text, cursorPos) {
	const safeCursor = Math.max(0, Math.min(text.length, cursorPos));
	const before = text.slice(0, safeCursor);
	const lastNewline = before.lastIndexOf("\n");
	const currentLineBefore = before.slice(lastNewline + 1);
	const match = currentLineBefore.match(/(^|\s)\/([a-zA-Z0-9_-]{0,24})$/);
	if (!match) return null;
	const query = match[2] ?? "";
	const slashIdxInLine = currentLineBefore.length - query.length - 1;
	return {
		startIdx: lastNewline + 1 + slashIdxInLine,
		endIdx: safeCursor,
		query
	};
}
function filterSlashCommands(query, limit = 10) {
	const q = query.trim().toLowerCase();
	if (!q) return SLASH_COMMAND_CATALOG.slice(0, limit);
	const exactPrefix = [];
	const fuzzyContains = [];
	for (const item of SLASH_COMMAND_CATALOG) {
		const labelLower = item.label.toLowerCase();
		const matchPrefix = labelLower.startsWith(q) || item.keywords.some((kw) => kw.startsWith(q));
		const matchContains = labelLower.includes(q) || item.sublabel.toLowerCase().includes(q) || item.keywords.some((kw) => kw.includes(q));
		if (matchPrefix) exactPrefix.push(item);
		else if (matchContains) fuzzyContains.push(item);
	}
	return [...exactPrefix, ...fuzzyContains].slice(0, limit);
}
function applySlashCommandInsertion(text, trigger, command) {
	const before = text.slice(0, trigger.startIdx);
	const after = text.slice(trigger.endIdx);
	const nextValue = before + command.insertText + after;
	const offset = typeof command.cursorOffset === "number" ? command.cursorOffset : command.insertText.length;
	return {
		nextValue,
		nextCursor: trigger.startIdx + offset
	};
}
/**
* Inserts a clinical note template cleanly — replacing blank content (and optionally
* suggesting the template's default title/tags when the note is untitled/empty).
*/
function applyTemplateToNoteContent(currentTitle, currentContent, currentTags, template) {
	const isBlankBody = currentContent.trim().length === 0;
	const isDefaultTitle = currentTitle.trim().length === 0 || currentTitle.trim().toLowerCase() === "untitled note";
	const mergedTags = Array.from(/* @__PURE__ */ new Set([...currentTags, ...template.defaultTags]));
	if (isBlankBody) return {
		nextTitle: isDefaultTitle ? template.defaultTitle : currentTitle,
		nextContent: template.body,
		nextTags: mergedTags,
		replacedBlank: true
	};
	return {
		nextTitle: currentTitle,
		nextContent: `${currentContent.trimEnd()}\n\n${template.body}\n`,
		nextTags: mergedTags,
		replacedBlank: false
	};
}
// src/components/noteEditor/TableBuilderPopover.tsx
var MAX_GRID_COLS = 6;
var MAX_GRID_ROWS = 6;
var COL_WIDTH_PRESETS = [
	{
		label: "Auto",
		value: null
	},
	{
		label: "Compact",
		value: 96
	},
	{
		label: "Medium",
		value: 148
	},
	{
		label: "Wide",
		value: 224
	}
];
var ROW_HEIGHT_PRESETS = [
	{
		label: "Auto",
		value: null
	},
	{
		label: "Snug",
		value: 32
	},
	{
		label: "Medium",
		value: 52
	},
	{
		label: "Tall",
		value: 84
	}
];
var TableBuilderPopover = ({ open, initialDraft, isEditingExisting = false, onClose, onConfirm }) => {
	const [draft, setDraft] = (0, import_react.useState)(() => createEmptyTableDraft(3, 2));
	const [hoverDim, setHoverDim] = (0, import_react.useState)(null);
	const [activeColIdx, setActiveColIdx] = (0, import_react.useState)(0);
	const [activeRowTarget, setActiveRowTarget] = (0, import_react.useState)(0);
	const { bottomInset } = useKeyboardViewport();
	(0, import_react.useEffect)(() => {
		if (!open) return;
		if (initialDraft && initialDraft.headers.length > 0) {
			const cols = initialDraft.headers.length;
			const bodyRows = initialDraft.rows.length;
			setDraft({
				headers: [...initialDraft.headers],
				alignments: [...initialDraft.alignments],
				rows: initialDraft.rows.map((r) => [...r]),
				colWidths: Array.from({ length: cols }, (_, c) => clampTableColWidth(initialDraft.colWidths?.[c])),
				rowHeights: Array.from({ length: 1 + bodyRows }, (_, r) => clampTableRowHeight(initialDraft.rowHeights?.[r]))
			});
		} else setDraft(createEmptyTableDraft(3, 2));
		setHoverDim(null);
		setActiveColIdx(0);
		setActiveRowTarget(0);
	}, [open, initialDraft]);
	(0, import_react.useEffect)(() => {
		if (!open) return;
		const onKey = (e) => {
			if (e.key === "Escape") {
				e.stopPropagation();
				onClose();
			}
		};
		window.addEventListener("keydown", onKey, true);
		return () => window.removeEventListener("keydown", onKey, true);
	}, [open, onClose]);
	if (!open || typeof document === "undefined") return null;
	const colCount = draft.headers.length;
	const rowCount = draft.rows.length;
	const safeActiveCol = Math.max(0, Math.min(colCount - 1, activeColIdx));
	const safeActiveRow = Math.max(0, Math.min(rowCount, activeRowTarget));
	const activeColWidth = clampTableColWidth(draft.colWidths?.[safeActiveCol]);
	const activeRowHeight = clampTableRowHeight(draft.rowHeights?.[safeActiveRow]);
	const hasAnyCustomSize = Boolean(draft.colWidths?.some((w) => w !== null && w !== void 0) || draft.rowHeights?.some((h) => h !== null && h !== void 0));
	const resizeDraft = (nextCols, nextRows) => {
		const safeCols = Math.max(1, Math.min(8, nextCols));
		const safeRows = Math.max(1, Math.min(12, nextRows));
		setDraft((prev) => {
			return {
				headers: Array.from({ length: safeCols }, (_, c) => prev.headers[c] ?? `Column ${c + 1}`),
				alignments: Array.from({ length: safeCols }, (_, c) => prev.alignments[c] ?? "left"),
				rows: Array.from({ length: safeRows }, (_, r) => Array.from({ length: safeCols }, (_, c) => prev.rows[r]?.[c] ?? "")),
				colWidths: Array.from({ length: safeCols }, (_, c) => clampTableColWidth(prev.colWidths?.[c])),
				rowHeights: Array.from({ length: 1 + safeRows }, (_, r) => clampTableRowHeight(prev.rowHeights?.[r]))
			};
		});
		setActiveColIdx((c) => Math.min(c, safeCols - 1));
		setActiveRowTarget((r) => Math.min(r, safeRows));
	};
	const setColumnWidth = (colIdx, nextWidth) => {
		setDraft((prev) => {
			const nextWidths = Array.from({ length: prev.headers.length }, (_, c) => c === colIdx ? clampTableColWidth(nextWidth) : clampTableColWidth(prev.colWidths?.[c]));
			return {
				...prev,
				colWidths: nextWidths
			};
		});
	};
	const setRowHeight = (rowTarget, nextHeight) => {
		setDraft((prev) => {
			const nextHeights = Array.from({ length: 1 + prev.rows.length }, (_, r) => r === rowTarget ? clampTableRowHeight(nextHeight) : clampTableRowHeight(prev.rowHeights?.[r]));
			return {
				...prev,
				rowHeights: nextHeights
			};
		});
	};
	const resetAllSizes = () => {
		setDraft((prev) => ({
			...prev,
			colWidths: Array.from({ length: prev.headers.length }, () => null),
			rowHeights: Array.from({ length: 1 + prev.rows.length }, () => null)
		}));
	};
	const cycleAlignment = (colIdx) => {
		const order = [
			"left",
			"center",
			"right"
		];
		setActiveColIdx(colIdx);
		setDraft((prev) => {
			const cur = prev.alignments[colIdx] ?? "left";
			const next = order[(order.indexOf(cur) + 1) % order.length];
			const alignments = prev.alignments.slice();
			alignments[colIdx] = next;
			return {
				...prev,
				alignments
			};
		});
	};
	const setHeaderValue = (colIdx, val) => {
		setDraft((prev) => {
			const headers = prev.headers.slice();
			headers[colIdx] = val;
			return {
				...prev,
				headers
			};
		});
	};
	const setCellValue = (rowIdx, colIdx, val) => {
		setDraft((prev) => {
			const rows = prev.rows.map((r, ri) => {
				if (ri !== rowIdx) return r;
				const copy = r.slice();
				copy[colIdx] = val;
				return copy;
			});
			return {
				...prev,
				rows
			};
		});
	};
	const headerRowHeight = clampTableRowHeight(draft.rowHeights?.[0]);
	return (0, import_react_dom.createPortal)(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Interactive Table Builder",
		"data-testid": "table-builder-popover",
		onClick: (e) => {
			e.stopPropagation();
			if (e.target === e.currentTarget) onClose();
		},
		onPointerDown: (e) => e.stopPropagation(),
		style: bottomInset > 0 ? { paddingBottom: `${bottomInset}px` } : void 0,
		className: "fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs px-0 sm:px-4 pt-[calc(0.5rem+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))] overscroll-none",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			onClick: (e) => e.stopPropagation(),
			className: "w-full sm:max-w-xl vade-vv-modal-max-h sm:max-h-[85dvh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 py-3 border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-between gap-2 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 min-w-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Table2, {
								className: "w-4 h-4 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white shrink-0",
								"aria-hidden": "true"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-display text-sm sm:text-base font-semibold text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate",
								children: isEditingExisting ? "Edit Markdown Table" : "Interactive Table Builder"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-mono-num text-[11px] text-[var(--vade-ink-muted)] eink:text-neutral-700 eink-dark:text-neutral-300 shrink-0",
								children: [
									"· ",
									colCount,
									"×",
									rowCount
								]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						"aria-label": "Close table builder",
						className: "vade-icon-btn shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 space-y-4 overflow-y-auto overscroll-contain",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] font-medium text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white",
									children: [
										"Tap grid dimensions (",
										hoverDim ? `${hoverDim.cols}×${hoverDim.rows}` : `${colCount}×${rowCount}`,
										")"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "inline-grid gap-1 p-1.5 rounded-xl border border-[var(--vade-border)] eink:border-black eink-dark:border-white bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black",
									style: { gridTemplateColumns: `repeat(${MAX_GRID_COLS}, minmax(0, 1fr))` },
									onMouseLeave: () => setHoverDim(null),
									children: Array.from({ length: MAX_GRID_ROWS }, (_, rIdx) => Array.from({ length: MAX_GRID_COLS }, (_, cIdx) => {
										const targetC = cIdx + 1;
										const targetR = rIdx + 1;
										const activeCols = hoverDim ? hoverDim.cols : colCount;
										const activeRows = hoverDim ? hoverDim.rows : rowCount;
										const highlighted = targetC <= activeCols && targetR <= activeRows;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											"data-testid": `table-grid-${targetC}x${targetR}`,
											"aria-label": `Set table to ${targetC} columns by ${targetR} body rows`,
											onMouseEnter: () => setHoverDim({
												cols: targetC,
												rows: targetR
											}),
											onClick: () => resizeDraft(targetC, targetR),
											className: `w-5 h-5 rounded-sm border transition-colors ${highlighted ? "bg-[var(--vade-accent)] border-[var(--vade-accent)] eink:bg-black eink:border-black eink-dark:bg-white eink-dark:border-white" : "bg-[var(--vade-surface-card)] border-[var(--vade-border)] eink:bg-white eink:border-black/40 eink-dark:bg-black eink-dark:border-white/40"}`
										}, `${targetR}-${targetC}`);
									}))
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white",
										children: "Columns"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "inline-flex items-center gap-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: colCount <= 1,
												onClick: () => resizeDraft(colCount - 1, rowCount),
												"aria-label": "Remove column",
												className: "min-h-[34px] min-w-[34px] rounded-lg border border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-center disabled:opacity-40",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { className: "w-3.5 h-3.5" })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-mono-num w-6 text-center font-semibold",
												children: colCount
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: colCount >= 8,
												onClick: () => resizeDraft(colCount + 1, rowCount),
												"aria-label": "Add column",
												className: "min-h-[34px] min-w-[34px] rounded-lg border border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-center disabled:opacity-40",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5" })
											})
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white",
										children: "Rows"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "inline-flex items-center gap-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: rowCount <= 1,
												onClick: () => resizeDraft(colCount, rowCount - 1),
												"aria-label": "Remove row",
												className: "min-h-[34px] min-w-[34px] rounded-lg border border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-center disabled:opacity-40",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { className: "w-3.5 h-3.5" })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-mono-num w-6 text-center font-semibold",
												children: rowCount
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: rowCount >= 12,
												onClick: () => resizeDraft(colCount, rowCount + 1),
												"aria-label": "Add row",
												className: "min-h-[34px] min-w-[34px] rounded-lg border border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-center disabled:opacity-40",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5" })
											})
										]
									})]
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[11px] font-medium text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white",
									children: "Column & Row Sizes"
								}), hasAnyCustomSize && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "table-size-reset-btn",
									onClick: resetAllSizes,
									className: "inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[var(--vade-border)] eink:border-black eink-dark:border-white text-[11px] font-medium text-[var(--vade-ink-muted)] hover:text-[var(--vade-ink)]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, {
										className: "w-3 h-3 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Reset sizes" })]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									"data-testid": "table-col-size-panel",
									className: "rounded-xl border border-[var(--vade-border)] eink:border-black eink-dark:border-white bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black p-2.5 space-y-2 min-w-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--vade-ink)] eink:text-black eink-dark:text-white",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeftRight, {
													className: "w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white shrink-0",
													"aria-hidden": "true"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													"Col ",
													safeActiveCol + 1,
													" Width"
												] })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												"data-testid": "table-active-col-width-label",
												className: "font-mono-num text-[11px] font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white",
												children: activeColWidth ? `${activeColWidth}px` : "Auto"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex items-center gap-1 overflow-x-auto vade-no-scrollbar",
											children: draft.headers.map((_, cIdx) => {
												const selected = cIdx === safeActiveCol;
												const customW = clampTableColWidth(draft.colWidths?.[cIdx]);
												return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													"data-testid": `table-select-col-${cIdx}`,
													"aria-pressed": selected,
													onClick: () => setActiveColIdx(cIdx),
													className: `min-h-[28px] px-2 rounded-lg border text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors ${selected ? "border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-[var(--vade-border)] eink:border-black/50 eink-dark:border-white/50 text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white"}`,
													children: [
														"C",
														cIdx + 1,
														customW ? ` · ${customW}` : ""
													]
												}, `sel-col-${cIdx}`);
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "grid grid-cols-4 gap-1",
											children: COL_WIDTH_PRESETS.map((preset) => {
												const isMatch = activeColWidth === preset.value;
												return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													"data-testid": `table-col-preset-${preset.label.toLowerCase()}`,
													"aria-pressed": isMatch,
													onClick: () => setColumnWidth(safeActiveCol, preset.value),
													className: `min-h-[28px] px-1 rounded-lg border text-[10px] font-semibold truncate transition-colors ${isMatch ? "border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-[var(--vade-border)] eink:border-black/50 eink-dark:border-white/50 bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-[var(--vade-ink)] eink:text-black eink-dark:text-white"}`,
													children: preset.label
												}, `col-preset-${preset.label}`);
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													"data-testid": "table-col-width-dec",
													"aria-label": "Decrease column width",
													onClick: () => setColumnWidth(safeActiveCol, Math.max(64, (activeColWidth ?? 148) - 12)),
													className: "min-h-[30px] min-w-[30px] rounded-lg border border-[var(--vade-border)] eink:border-black eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black flex items-center justify-center shrink-0",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { className: "w-3 h-3" })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "range",
													"data-testid": "table-col-width-slider",
													"aria-label": `Width for column ${safeActiveCol + 1}`,
													min: 64,
													max: Math.min(360, 480),
													step: 4,
													value: activeColWidth ?? 148,
													onChange: (e) => setColumnWidth(safeActiveCol, Number(e.target.value)),
													className: "flex-1 min-w-0 accent-[var(--vade-accent)]"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													"data-testid": "table-col-width-inc",
													"aria-label": "Increase column width",
													onClick: () => setColumnWidth(safeActiveCol, Math.min(480, (activeColWidth ?? 148) + 12)),
													className: "min-h-[30px] min-w-[30px] rounded-lg border border-[var(--vade-border)] eink:border-black eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black flex items-center justify-center shrink-0",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3 h-3" })
												})
											]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									"data-testid": "table-row-size-panel",
									className: "rounded-xl border border-[var(--vade-border)] eink:border-black eink-dark:border-white bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black p-2.5 space-y-2 min-w-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--vade-ink)] eink:text-black eink-dark:text-white",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpDown, {
													className: "w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white shrink-0",
													"aria-hidden": "true"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: safeActiveRow === 0 ? "Header Height" : `Row ${safeActiveRow} Height` })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												"data-testid": "table-active-row-height-label",
												className: "font-mono-num text-[11px] font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white",
												children: activeRowHeight ? `${activeRowHeight}px` : "Auto"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex items-center gap-1 overflow-x-auto vade-no-scrollbar",
											children: Array.from({ length: 1 + rowCount }, (_, rTarget) => {
												const selected = rTarget === safeActiveRow;
												const customH = clampTableRowHeight(draft.rowHeights?.[rTarget]);
												const label = rTarget === 0 ? "Hdr" : `R${rTarget}`;
												return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													"data-testid": `table-select-row-${rTarget}`,
													"aria-pressed": selected,
													onClick: () => setActiveRowTarget(rTarget),
													className: `min-h-[28px] px-2 rounded-lg border text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors ${selected ? "border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-[var(--vade-border)] eink:border-black/50 eink-dark:border-white/50 text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white"}`,
													children: [label, customH ? ` · ${customH}` : ""]
												}, `sel-row-${rTarget}`);
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "grid grid-cols-4 gap-1",
											children: ROW_HEIGHT_PRESETS.map((preset) => {
												const isMatch = activeRowHeight === preset.value;
												return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													"data-testid": `table-row-preset-${preset.label.toLowerCase()}`,
													"aria-pressed": isMatch,
													onClick: () => setRowHeight(safeActiveRow, preset.value),
													className: `min-h-[28px] px-1 rounded-lg border text-[10px] font-semibold truncate transition-colors ${isMatch ? "border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-[var(--vade-border)] eink:border-black/50 eink-dark:border-white/50 bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-[var(--vade-ink)] eink:text-black eink-dark:text-white"}`,
													children: preset.label
												}, `row-preset-${preset.label}`);
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													"data-testid": "table-row-height-dec",
													"aria-label": "Decrease row height",
													onClick: () => setRowHeight(safeActiveRow, Math.max(28, (activeRowHeight ?? 44) - 8)),
													className: "min-h-[30px] min-w-[30px] rounded-lg border border-[var(--vade-border)] eink:border-black eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black flex items-center justify-center shrink-0",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { className: "w-3 h-3" })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "range",
													"data-testid": "table-row-height-slider",
													"aria-label": `Height for ${safeActiveRow === 0 ? "header row" : `row ${safeActiveRow}`}`,
													min: 28,
													max: Math.min(200, 240),
													step: 4,
													value: activeRowHeight ?? 44,
													onChange: (e) => setRowHeight(safeActiveRow, Number(e.target.value)),
													className: "flex-1 min-w-0 accent-[var(--vade-accent)]"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													"data-testid": "table-row-height-inc",
													"aria-label": "Increase row height",
													onClick: () => setRowHeight(safeActiveRow, Math.min(240, (activeRowHeight ?? 44) + 8)),
													className: "min-h-[30px] min-w-[30px] rounded-lg border border-[var(--vade-border)] eink:border-black eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black flex items-center justify-center shrink-0",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3 h-3" })
												})
											]
										})
									]
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] font-medium text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white",
								children: "Edit headings, alignment & cells (tap any cell or row badge to adjust its size)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "max-w-full overflow-x-auto overscroll-x-contain rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
									className: "w-full border-collapse text-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("colgroup", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("col", { style: {
											width: "44px",
											minWidth: "44px"
										} }), draft.headers.map((_, cIdx) => {
											const colW = clampTableColWidth(draft.colWidths?.[cIdx]);
											return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("col", { style: colW ? {
												width: `${colW}px`,
												minWidth: `${colW}px`
											} : { minWidth: "110px" } }, `tb-col-${cIdx}`);
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
											style: headerRowHeight ? { height: `${headerRowHeight}px` } : void 0,
											className: "bg-[var(--vade-surface-subtle)] eink:bg-neutral-100 eink-dark:bg-neutral-900 border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "p-1 border-r border-[var(--vade-border)] eink:border-black/40 eink-dark:border-white/40 align-middle text-center",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => setActiveRowTarget(0),
													className: `w-full min-h-[28px] rounded-md text-[10px] font-mono-num font-semibold ${safeActiveRow === 0 ? "bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black" : "text-[var(--vade-ink-muted)]"}`,
													children: "Hdr"
												})
											}), draft.headers.map((hdr, cIdx) => {
												const align = draft.alignments[cIdx] ?? "left";
												const colW = clampTableColWidth(draft.colWidths?.[cIdx]);
												const AlignIcon = align === "center" ? TextAlignCenter : align === "right" ? TextAlignEnd : TextAlignStart;
												return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													style: colW ? {
														width: `${colW}px`,
														minWidth: `${colW}px`
													} : void 0,
													className: `p-1.5 border-r last:border-r-0 border-[var(--vade-border)] eink:border-black/40 eink-dark:border-white/40 min-w-[110px] align-middle ${cIdx === safeActiveCol ? "bg-[var(--vade-accent-soft)]/35" : ""}`,
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center gap-1 h-full",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
															type: "text",
															value: hdr,
															onFocus: () => {
																setActiveColIdx(cIdx);
																setActiveRowTarget(0);
															},
															onChange: (e) => setHeaderValue(cIdx, e.target.value),
															"aria-label": `Header column ${cIdx + 1}`,
															placeholder: `Col ${cIdx + 1}`,
															className: `min-w-0 flex-1 min-h-[32px] h-full px-2 rounded-md border border-[var(--vade-border)] eink:border-black eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black font-semibold text-xs text-[var(--vade-ink)] eink:text-black eink-dark:text-white ${align === "center" ? "text-center" : align === "right" ? "text-right" : "text-left"}`
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															onClick: () => cycleAlignment(cIdx),
															title: `Column ${cIdx + 1} alignment: ${align}`,
															"aria-label": `Cycle column ${cIdx + 1} alignment (${align})`,
															className: "min-h-[32px] min-w-[30px] rounded-md border border-[var(--vade-border)] eink:border-black eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black flex items-center justify-center text-[var(--vade-ink-muted)] hover:text-[var(--vade-ink)] shrink-0",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlignIcon, {
																className: "w-3.5 h-3.5",
																"aria-hidden": "true"
															})
														})]
													})
												}, `tb-h-${cIdx}`);
											})]
										}) }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
											className: "divide-y divide-[var(--vade-border-subtle)] eink:divide-black/40 eink-dark:divide-white/40",
											children: draft.rows.map((row, rIdx) => {
												const rowTarget = rIdx + 1;
												const bodyRowHeight = clampTableRowHeight(draft.rowHeights?.[rowTarget]);
												return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
													style: bodyRowHeight ? { height: `${bodyRowHeight}px` } : void 0,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "p-1 border-r border-[var(--vade-border-subtle)] eink:border-black/30 eink-dark:border-white/30 align-middle text-center",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
															type: "button",
															onClick: () => setActiveRowTarget(rowTarget),
															className: `w-full min-h-[28px] rounded-md text-[10px] font-mono-num font-semibold ${safeActiveRow === rowTarget ? "bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black" : "text-[var(--vade-ink-muted)]"}`,
															children: ["R", rowTarget]
														})
													}), row.map((cell, cIdx) => {
														const align = draft.alignments[cIdx] ?? "left";
														const colW = clampTableColWidth(draft.colWidths?.[cIdx]);
														return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
															style: colW ? {
																width: `${colW}px`,
																minWidth: `${colW}px`
															} : void 0,
															className: `p-1.5 border-r last:border-r-0 border-[var(--vade-border-subtle)] eink:border-black/30 eink-dark:border-white/30 align-stretch ${cIdx === safeActiveCol || safeActiveRow === rowTarget ? "bg-[var(--vade-accent-soft)]/15" : ""}`,
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
																type: "text",
																value: cell,
																onFocus: () => {
																	setActiveColIdx(cIdx);
																	setActiveRowTarget(rowTarget);
																},
																onChange: (e) => setCellValue(rIdx, cIdx, e.target.value),
																"aria-label": `Row ${rIdx + 1} Column ${cIdx + 1}`,
																placeholder: "Cell…",
																className: `w-full min-h-[32px] h-full px-2 rounded-md border border-[var(--vade-border)]/75 eink:border-black/60 eink-dark:border-white/60 bg-transparent text-xs text-[var(--vade-ink)] eink:text-black eink-dark:text-white ${align === "center" ? "text-center" : align === "right" ? "text-right" : "text-left"}`
															})
														}, `tb-r-${rIdx}-c-${cIdx}`);
													})]
												}, `tb-r-${rIdx}`);
											})
										})
									]
								})
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 py-3 border-t border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-end gap-2 shrink-0 bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						className: "vade-btn-secondary text-xs",
						children: "Cancel"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-testid": "table-builder-confirm-btn",
						onClick: () => onConfirm(draft),
						className: "vade-btn-primary text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
							className: "w-3.5 h-3.5 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isEditingExisting ? "Update Table" : "Insert Table" })]
					})]
				})
			]
		})
	}), document.body);
};
// src/components/noteEditor/CalloutPickerPopover.tsx
var CALLOUT_ICONS = {
	clinical: Sparkles,
	note: Info,
	tip: Lightbulb,
	warning: TriangleAlert,
	question: CircleQuestionMark,
	failure: OctagonAlert,
	abstract: FileText,
	success: CircleCheck,
	example: FlaskConical
};
var CalloutPickerPopover = ({ open, initialBody = "", onClose, onInsert }) => {
	const [selectedType, setSelectedType] = (0, import_react.useState)("clinical");
	const [customTitle, setCustomTitle] = (0, import_react.useState)("Clinical Pearl");
	const [fold, setFold] = (0, import_react.useState)("static");
	const [bodyDraft, setBodyDraft] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (!open) return;
		setSelectedType("clinical");
		setCustomTitle("Clinical Pearl");
		setFold("static");
		setBodyDraft(initialBody.trim());
	}, [open, initialBody]);
	(0, import_react.useEffect)(() => {
		if (!open) return;
		const onKey = (e) => {
			if (e.key === "Escape") {
				e.stopPropagation();
				onClose();
			}
		};
		window.addEventListener("keydown", onKey, true);
		return () => window.removeEventListener("keydown", onKey, true);
	}, [open, onClose]);
	const { bottomInset } = useKeyboardViewport();
	if (!open || typeof document === "undefined") return null;
	const activePreset = CALLOUT_VISUAL_PRESETS.find((p) => p.id === selectedType) ?? CALLOUT_VISUAL_PRESETS[0];
	const ActiveIcon = CALLOUT_ICONS[activePreset.id];
	const handleSelectType = (nextId) => {
		const prevDefault = activePreset.defaultHeading;
		const nextPreset = CALLOUT_VISUAL_PRESETS.find((p) => p.id === nextId) ?? CALLOUT_VISUAL_PRESETS[0];
		setSelectedType(nextId);
		if (!customTitle.trim() || customTitle.trim() === prevDefault) setCustomTitle(nextPreset.defaultHeading);
	};
	return (0, import_react_dom.createPortal)(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Color-Coded Callout Picker",
		"data-testid": "callout-picker-popover",
		onClick: (e) => {
			e.stopPropagation();
			if (e.target === e.currentTarget) onClose();
		},
		onPointerDown: (e) => e.stopPropagation(),
		style: bottomInset > 0 ? { paddingBottom: `${bottomInset}px` } : void 0,
		className: "fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs px-0 sm:px-4 pt-[calc(0.5rem+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))] overscroll-none",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			onClick: (e) => e.stopPropagation(),
			className: "w-full sm:max-w-lg vade-vv-modal-max-h sm:max-h-[85dvh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 py-3 border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-between gap-2 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquareQuote, {
							className: "w-4 h-4 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-display text-sm sm:text-base font-semibold text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate",
							children: "Insert Semantic Callout"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						"aria-label": "Close callout picker",
						className: "vade-icon-btn shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 space-y-3.5 overflow-y-auto overscroll-contain",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-2 sm:grid-cols-3 gap-2",
							children: CALLOUT_VISUAL_PRESETS.map((preset) => {
								const Icon = CALLOUT_ICONS[preset.id];
								const isSelected = preset.id === selectedType;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": `callout-picker-option-${preset.id}`,
									"aria-pressed": isSelected,
									onClick: () => handleSelectType(preset.id),
									className: `min-h-[54px] px-2.5 py-2 rounded-xl border text-left transition-all flex flex-col justify-between gap-1 ${preset.cardPreviewClass} ${isSelected ? "ring-2 ring-[var(--vade-accent)] eink:ring-black eink-dark:ring-white" : "opacity-85 hover:opacity-100"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: `flex items-center gap-1.5 text-xs font-semibold ${preset.titleClass}`,
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: `w-2 h-2 rounded-full ${preset.swatchClass} eink:bg-black eink-dark:bg-white shrink-0`,
												"aria-hidden": "true"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
												className: "w-3.5 h-3.5 shrink-0",
												"aria-hidden": true
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "truncate",
												children: preset.label
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] text-[var(--vade-ink-muted)] eink:text-neutral-700 eink-dark:text-neutral-300 line-clamp-1",
										children: preset.shortDesc
									})]
								}, preset.id);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `rounded-xl border px-3.5 py-2.5 space-y-1 ${activePreset.cardPreviewClass}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: `flex items-center justify-between gap-2 text-xs font-semibold ${activePreset.titleClass}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1.5 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActiveIcon, {
										className: "w-4 h-4 shrink-0",
										"aria-hidden": true
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate",
										children: customTitle.trim() || activePreset.defaultHeading
									})]
								}), fold !== "static" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-mono-num text-[10px] opacity-75 shrink-0",
									children: fold === "open" ? "Expanded" : "Collapsed"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-[var(--vade-ink)] eink:text-black eink-dark:text-white opacity-85 whitespace-pre-wrap break-words",
								children: bodyDraft.trim() || activePreset.shortDesc
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									htmlFor: "callout-custom-title",
									className: "block text-[11px] font-medium text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white",
									children: "Callout Title"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									id: "callout-custom-title",
									type: "text",
									value: customTitle,
									onChange: (e) => setCustomTitle(e.target.value),
									placeholder: activePreset.defaultHeading,
									className: "w-full min-h-[38px] px-3 rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black text-xs text-[var(--vade-ink)] eink:text-black eink-dark:text-white"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-[11px] font-medium text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white",
									children: "Folding"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "vade-segmented-track grid grid-cols-3 gap-0.5",
									children: [
										{
											id: "static",
											label: "Static"
										},
										{
											id: "open",
											label: "Open"
										},
										{
											id: "closed",
											label: "Folded"
										}
									].map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setFold(opt.id),
										"aria-pressed": fold === opt.id,
										className: `w-full min-h-[34px] min-w-0 px-1.5 rounded-lg text-[11px] font-semibold overflow-hidden truncate transition-colors ${fold === opt.id ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white"}`,
										children: opt.label
									}, opt.id))
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "callout-body-text",
								className: "block text-[11px] font-medium text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white",
								children: "Callout Content (optional)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								id: "callout-body-text",
								rows: 2,
								value: bodyDraft,
								onChange: (e) => setBodyDraft(e.target.value),
								placeholder: "Write the pearl, warning, or diagnostic criteria…",
								className: "w-full px-3 py-2 rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black text-xs text-[var(--vade-ink)] eink:text-black eink-dark:text-white resize-y"
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 py-3 border-t border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-end gap-2 shrink-0 bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						className: "vade-btn-secondary text-xs",
						children: "Cancel"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-testid": "callout-picker-insert-btn",
						onClick: () => onInsert(buildCalloutMarkdown({
							calloutType: selectedType,
							title: customTitle,
							fold,
							body: bodyDraft
						})),
						className: "vade-btn-primary text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
							className: "w-3.5 h-3.5 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Insert Callout" })]
					})]
				})
			]
		})
	}), document.body);
};
// src/components/noteEditor/NoteAppearancePopover.tsx
var NoteAppearancePopover = ({ open, appearance, hasPerNoteOverride = false, onChange, onSaveAsWorkspaceDefault, onResetToDefault, onClose }) => {
	(0, import_react.useEffect)(() => {
		if (!open) return;
		const onKey = (e) => {
			if (e.key === "Escape") {
				e.stopPropagation();
				onClose();
			}
		};
		window.addEventListener("keydown", onKey, true);
		return () => window.removeEventListener("keydown", onKey, true);
	}, [open, onClose]);
	const { bottomInset } = useKeyboardViewport();
	if (!open || typeof document === "undefined") return null;
	const update = (patch) => {
		onChange({
			...appearance,
			...patch
		});
	};
	return (0, import_react_dom.createPortal)(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Note Typography and Card Styling",
		"data-testid": "note-appearance-popover",
		onClick: (e) => {
			e.stopPropagation();
			if (e.target === e.currentTarget) onClose();
		},
		onPointerDown: (e) => e.stopPropagation(),
		style: bottomInset > 0 ? { paddingBottom: `${bottomInset}px` } : void 0,
		className: "fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs px-0 sm:px-4 pt-[calc(0.5rem+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))] overscroll-none",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			onClick: (e) => e.stopPropagation(),
			className: "w-full sm:max-w-md vade-vv-modal-max-h sm:max-h-[85dvh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 py-3 border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-between gap-2 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Palette, {
							className: "w-4 h-4 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-display text-sm sm:text-base font-semibold text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate",
							children: "Note Typography & Card Style"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						"aria-label": "Close appearance studio",
						className: "vade-icon-btn shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 space-y-4 overflow-y-auto overscroll-contain",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-[11px] font-medium text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white",
								children: "Typeface Pairing"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-3 gap-1.5",
								children: NOTE_FONT_OPTIONS.map((opt) => {
									const active = appearance.fontPreset === opt.id;
									const fontCls = opt.id === "serif" ? "[font-family:var(--font-display)]" : opt.id === "mono" ? "[font-family:var(--font-mono)]" : "[font-family:var(--font-sans)]";
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										"data-testid": `note-style-font-${opt.id}`,
										"aria-pressed": active,
										onClick: () => update({ fontPreset: opt.id }),
										className: `min-h-[54px] px-2.5 py-2 rounded-xl border text-center transition-colors flex flex-col items-center justify-center gap-0.5 ${active ? "border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:border-2 eink:border-black eink:bg-black eink:text-white eink-dark:border-2 eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-[var(--vade-border)] eink:border-black eink-dark:border-white text-[var(--vade-ink)] eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `text-base font-semibold ${fontCls}`,
											children: opt.previewText
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[11px] font-medium truncate max-w-full",
											children: opt.label
										})]
									}, opt.id);
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 gap-3.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-[11px] font-medium text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white",
									children: "Text Size"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "vade-segmented-track grid grid-cols-3 gap-1",
									children: NOTE_SIZE_OPTIONS.map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"data-testid": `note-style-size-${opt.id}`,
										"aria-pressed": appearance.fontSize === opt.id,
										onClick: () => update({ fontSize: opt.id }),
										className: `w-full min-h-[36px] min-w-0 px-2 rounded-lg text-xs font-semibold overflow-hidden truncate transition-colors ${appearance.fontSize === opt.id ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white"}`,
										children: opt.label
									}, opt.id))
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-[11px] font-medium text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white",
									children: "Line Spacing"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "vade-segmented-track grid grid-cols-3 gap-1",
									children: NOTE_SPACING_OPTIONS.map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"data-testid": `note-style-spacing-${opt.id}`,
										"aria-pressed": appearance.lineSpacing === opt.id,
										onClick: () => update({ lineSpacing: opt.id }),
										className: `w-full min-h-[36px] min-w-0 px-2 rounded-lg text-xs font-semibold overflow-hidden truncate transition-colors ${appearance.lineSpacing === opt.id ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white"}`,
										children: opt.label
									}, opt.id))
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-[11px] font-medium text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white",
								children: "Reading Measure"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "vade-segmented-track grid grid-cols-3 gap-1",
								children: NOTE_MEASURE_OPTIONS.map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"data-testid": `note-style-measure-${opt.id}`,
									"aria-pressed": appearance.measure === opt.id,
									onClick: () => update({ measure: opt.id }),
									className: `w-full min-h-[36px] min-w-0 px-2 rounded-lg text-xs font-semibold overflow-hidden truncate transition-colors ${appearance.measure === opt.id ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white"}`,
									children: opt.label
								}, opt.id))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-[11px] font-medium text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white",
								children: "Note Card Frame"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-1 gap-1.5",
								children: NOTE_CARD_STYLE_OPTIONS.map((opt) => {
									const active = appearance.cardStyle === opt.id;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"data-testid": `note-style-card-${opt.id}`,
										"aria-pressed": active,
										onClick: () => update({ cardStyle: opt.id }),
										className: `min-h-[46px] px-3 py-2 rounded-xl border text-left transition-colors flex items-center justify-between gap-2 ${active ? "border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:border-2 eink:border-black eink:bg-black eink:text-white eink-dark:border-2 eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-[var(--vade-border)] eink:border-black eink-dark:border-white text-[var(--vade-ink)] eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]"}`,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs font-semibold",
												children: opt.label
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[11px] opacity-75",
												children: opt.desc
											})]
										})
									}, opt.id);
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-2 pt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] font-medium text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white",
								children: "Card Accent Tone"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap items-center gap-2",
								children: NOTE_ACCENT_TONES.map((tone) => {
									const active = appearance.accentTone === tone.id;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"data-testid": `note-style-tone-${tone.id}`,
										title: tone.label,
										"aria-label": `Select ${tone.label} card accent`,
										"aria-pressed": active,
										onClick: () => update({ accentTone: tone.id }),
										className: `w-6 h-6 rounded-full ${tone.swatchClass} border border-black/15 dark:border-white/25 transition-transform ${active ? "ring-2 ring-[var(--vade-ink)] ring-offset-2 ring-offset-[var(--vade-surface-card)] scale-110" : "opacity-80 hover:opacity-100"}`
									}, tone.id);
								})
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 py-3 border-t border-[var(--vade-border)] eink:border-black eink-dark:border-white flex flex-wrap items-center justify-between gap-2 shrink-0 bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1.5",
						children: [onResetToDefault ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: onResetToDefault,
							className: "vade-btn-ghost text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, {
								className: "w-3.5 h-3.5 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: hasPerNoteOverride ? "Use Default" : "Reset" })]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => onChange({ ...DEFAULT_NOTE_APPEARANCE }),
							className: "vade-btn-ghost text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, {
								className: "w-3.5 h-3.5 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Reset" })]
						}), onSaveAsWorkspaceDefault && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": "note-style-set-default-btn",
							onClick: () => onSaveAsWorkspaceDefault(appearance),
							className: "vade-btn-secondary text-xs",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Set Default" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						className: "vade-btn-primary text-xs",
						children: "Done"
					})]
				})
			]
		})
	}), document.body);
};
// src/components/noteEditor/NoteStyledCanvas.tsx
/**
* Renders live note prose inside the user's selected typography, spacing, measure,
* and hairline/header-strip visual card frame across Read, Split, and Focus views.
*/
var NoteStyledCanvas = ({ appearance, compact = false, headerLabel, headerMeta, className = "", children }) => {
	const pres = getNoteStyledCanvasPresentation(appearance, compact);
	if (!pres.isCardFramed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		"data-note-card-style": appearance.cardStyle,
		"data-note-font-preset": appearance.fontPreset,
		style: pres.typographyStyle,
		className: `${pres.measureClass} ${pres.fontClass} min-w-0 ${className}`,
		children
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-note-card-style": appearance.cardStyle,
		"data-note-font-preset": appearance.fontPreset,
		style: pres.typographyStyle,
		className: `${pres.measureClass} ${pres.fontClass} ${pres.cardFrameClass} min-w-0 ${className}`,
		children: [pres.hasHeaderStrip && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `${pres.headerBandClass} ${compact ? "px-3 py-1.5" : "px-4 py-2"} flex items-center justify-between gap-2 text-[11px] font-medium`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "truncate",
				children: headerLabel || "Study Note"
			}), headerMeta && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "font-mono-num opacity-80 shrink-0",
				children: headerMeta
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: compact ? "p-3" : "p-4 sm:p-5",
			children
		})]
	});
};
export { detectActiveMarkdownFormats as C, MarkdownRichText as D, undoEditHistory as E, createEditHistory as S, redoEditHistory as T, detectMarkdownTableAtCursor as _, CALLOUT_PRESETS as a, canRedoEditHistory as b, applyTemplateToNoteContent as c, detectEditorAutocompleteTrigger as d, extractMarkdownOutline as f, applyTableDraftToText as g, pushNoteNavigationHistory as h, TableBuilderPopover as i, detectSlashCommandTrigger as l, popNoteNavigationHistory as m, NoteAppearancePopover as n, CLINICAL_NOTE_TEMPLATES as o, findNoteTextMatches as p, CalloutPickerPopover as r, applySlashCommandInsertion as s, NoteStyledCanvas as t, filterSlashCommands as u, updateNthMarkdownTableSizing as v, pushEditHistory as w, canUndoEditHistory as x, applyMarkdownEditAction as y };
