const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/mathjaxRenderer-DtRF3Hjb.js","assets/rolldown-runtime-C78Zp_UF.js"])))=>i.map(i=>d[i]);
import { n as __toESM } from "./rolldown-runtime-C78Zp_UF.js";
import { i as require_react, t as require_jsx_runtime } from "./react-vendor-CWbqSnoh.js";
import { At as FlaskConical, I as Quote, K as OctagonAlert, Xt as CircleQuestionMark, Zt as CircleCheck, d as TriangleAlert, dt as Lightbulb, ht as Info, in as ChevronDown, jt as FileText, nn as ChevronRight, ot as ListTodo, un as BookOpen, x as SlidersHorizontal } from "./ui-vendor-qGPtsrPQ.js";
import { a as parseMarkdownDocument, f as formatLatexDisplayFallback, i as parseInlineMarkdown, n as OBSIDIAN_CALLOUT_TEMPLATE, p as latexToSpokenText, t as MARKDOWN_TABLE_TEMPLATE } from "./markdownEngine-CBgClRbe.js";
import { B as __vitePreload } from "./mupdf-vendor-Cqf34nDm.js";
import { _ as resolveReadableWordRange, b as splitTextIntoWordTokens, i as computeBionicSplit } from "./bionicReading-BHPj6982.js";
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
function renderInteractiveWordsRun(text, keyPrefix, callbacks, allowWordClick = true) {
	const tracker = callbacks?.wordTracker;
	const bionic = callbacks?.bionicConfig;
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
var ObsidianCalloutBlock = ({ block, variant, clozeMode, callbacks }) => {
	const [expanded, setExpanded] = (0, import_react.useState)(block.fold !== "closed");
	(0, import_react.useEffect)(() => {
		setExpanded(block.fold !== "closed");
	}, [block.fold, block.title]);
	const spec = getCalloutStyle(block.calloutType);
	const { Icon } = spec;
	const isCompact = variant === "note" || variant === "compact";
	const foldable = block.fold === "open" || block.fold === "closed";
	const hasBody = block.blocks.length > 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-testid": `obsidian-callout-${block.calloutType}`,
		className: `rounded-xl border ${spec.containerCls} ${isCompact ? "px-3 py-2" : "px-3.5 py-2.5"}`,
		children: [foldable ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: () => setExpanded((prev) => !prev),
			"aria-expanded": expanded,
			className: `w-full flex items-center justify-between gap-2 text-left font-semibold text-xs sm:text-[13px] ${spec.titleCls}`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "inline-flex items-center gap-2 min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
					className: "w-4 h-4 shrink-0",
					"aria-hidden": true
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "break-words",
					children: block.title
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
				children: block.title
			})]
		}), hasBody && (!foldable || expanded) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-1.5 space-y-1.5 text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-neutral-200",
			children: block.blocks.map((inner, innerIdx) => renderBlock(inner, innerIdx, variant, clozeMode, false, callbacks))
		})]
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
function renderBlock(block, idx, variant, clozeMode, singleParagraphPrompt, callbacks) {
	const key = `blk-${idx}`;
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
				const embedded = targetNoteTitle ? callbacks.resolveEmbedNote(targetNoteTitle) : null;
				if (embedded) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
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
						bionicConfig: callbacks.bionicConfig
					})]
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
			children: block.blocks.map((inner, innerIdx) => renderBlock(inner, innerIdx, variant, clozeMode, false, callbacks))
		}, key);
		case "callout": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ObsidianCalloutBlock, {
			block,
			variant,
			clozeMode,
			callbacks
		}, key);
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
		case "table": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			"data-testid": "markdown-table-wrap",
			className: "max-w-full overflow-x-auto overscroll-x-contain rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: `w-full border-collapse tabular-nums ${isCompact ? "text-[11px] sm:text-xs" : "text-xs sm:text-[13px]"}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
					className: "bg-slate-50/95 dark:bg-[#192029] eink:bg-neutral-100 eink-dark:bg-neutral-900 border-b border-[var(--vade-border)] eink:border-b-[1.5px] eink:border-black eink-dark:border-b-[1.5px] eink-dark:border-white",
					children: block.headers.map((hdr, colIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						scope: "col",
						className: `${ALIGN_CLASS[block.alignments[colIdx] ?? "left"]} ${isCompact ? "px-2.5 py-1.5" : "px-3 py-2"} font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white border-r last:border-r-0 border-slate-200/75 dark:border-[#26303B] eink:border-black/45 eink-dark:border-white/45 align-bottom`,
						children: renderInlineNodes(hdr, clozeMode, `${key}-h-${colIdx}`, callbacks)
					}, `${key}-h-${colIdx}`))
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
					className: "divide-y divide-[var(--vade-border-subtle)] eink:divide-black/40 eink-dark:divide-white/40",
					children: block.rows.map((row, rowIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
						className: rowIdx % 2 === 1 ? "bg-slate-50/45 dark:bg-[#121820]/60 eink:bg-white eink-dark:bg-black" : "bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black",
						children: row.map((cell, colIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: `${ALIGN_CLASS[block.alignments[colIdx] ?? "left"]} ${isCompact ? "px-2.5 py-1.5" : "px-3 py-2"} text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white border-r last:border-r-0 border-slate-200/65 dark:border-[#232B35] eink:border-black/35 eink-dark:border-white/35 align-top break-words`,
							children: renderInlineNodes(cell, clozeMode, `${key}-r-${rowIdx}-c-${colIdx}`, callbacks)
						}, `${key}-r-${rowIdx}-c-${colIdx}`))
					}, `${key}-r-${rowIdx}`))
				})]
			})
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
var MarkdownRichText = import_react.memo(({ text, variant = "default", clozeMode = "none", className = "", "data-testid": testId, onWikilinkClick, onTagClick, onBookCitationClick, onToggleTaskLine, wikilinkExists, resolveEmbedNote, bionicConfig, showFrontmatterProperties, wordPacerEnabled = false, pacerPageNumber = 1, pacerCursorStore, pacerChunkSize = 1, isEinkMode = false, onPacerWordsChange, onPacerSelectWord }) => {
	const containerRef = (0, import_react.useRef)(null);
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
	const callbacks = (0, import_react.useMemo)(() => ({
		onWikilinkClick,
		onTagClick,
		onBookCitationClick,
		onToggleTaskLine,
		wikilinkExists,
		resolveEmbedNote,
		bionicConfig,
		wordTracker,
		footnoteIndexMap,
		inlineFootnotes
	}), [
		onWikilinkClick,
		onTagClick,
		onBookCitationClick,
		onToggleTaskLine,
		wikilinkExists,
		resolveEmbedNote,
		bionicConfig,
		wordTracker,
		footnoteIndexMap,
		inlineFootnotes
	]);
	const pacerWordsRef = (0, import_react.useRef)([]);
	const lastEmittedSigRef = (0, import_react.useRef)("");
	const renderedWords = wordTracker.words;
	pacerWordsRef.current = renderedWords;
	const wordsSignature = (0, import_react.useMemo)(() => {
		if (!wordPacerEnabled) return "";
		return `${renderedWords.length}:${renderedWords.slice(0, 12).map((w) => w.text).join("|")}:${renderedWords[renderedWords.length - 1]?.text ?? ""}`;
	}, [wordPacerEnabled, renderedWords]);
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
			return;
		}
		let lastFocusNonce = -1;
		const syncHighlight = () => {
			clearAll();
			const snap = pacerCursorStore.getSnapshot();
			if (snap.activePage !== pacerPageNumber || snap.wordIndex === null) return;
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
			const shouldScroll = snap.focusNonce !== lastFocusNonce || activeTargetEl !== null && (activeTargetEl.getBoundingClientRect().top < 84 || activeTargetEl.getBoundingClientRect().bottom > (window.innerHeight || 800) - 132);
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
		wordsSignature
	]);
	const showProps = Boolean(frontmatter && frontmatter.properties.length > 0) && (showFrontmatterProperties ?? variant === "default");
	if (blocks.length === 0 && !showProps && footnotes.length === 0) return null;
	const singleParagraphPrompt = variant === "prompt" && blocks.length === 1 && blocks[0].type === "paragraph";
	const spacingClass = variant === "compact" ? "space-y-1.5 text-xs sm:text-sm" : variant === "note" ? "space-y-2 text-xs leading-relaxed" : variant === "prompt" ? "space-y-2.5 text-[15px] sm:text-base" : "space-y-2.5 text-[15px] leading-relaxed";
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: containerRef,
		"data-testid": testId,
		className: `min-w-0 ${spacingClass} ${className}`.trim(),
		children: [
			showProps && frontmatter && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ObsidianFrontmatterCard, {
				frontmatter,
				onTagClick
			}),
			blocks.map((blk, idx) => renderBlock(blk, idx, variant, clozeMode, singleParagraphPrompt, callbacks)),
			renderedFootnotes.length > 0 && variant !== "compact" && variant !== "note" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				"aria-label": "Footnotes",
				"data-testid": "obsidian-footnotes-section",
				className: "mt-4 pt-3 border-t border-slate-200/85 dark:border-[#242D37] eink:border-black eink-dark:border-white/50 space-y-1.5 text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "space-y-1.5 list-none pl-0",
					children: renderedFootnotes.map((fn) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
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
							children: fn.inlineChildren ? renderInlineNodes(fn.inlineChildren, clozeMode, fn.key, callbacks) : fn.blocks.map((b, bi) => renderBlock(b, bi, "compact", clozeMode, false, callbacks))
						})]
					}, fn.key))
				})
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
export { pushEditHistory as a, MarkdownRichText as c, createEditHistory as i, canRedoEditHistory as n, redoEditHistory as o, canUndoEditHistory as r, undoEditHistory as s, applyMarkdownEditAction as t };
