import { r as __toESM } from "./rolldown-runtime-nwr4M8im.js";
import { i as require_react, t as require_jsx_runtime } from "./react-vendor-tkdAD2fG.js";
import { n as parseMarkdownBlocks } from "./markdownEngine-CxdwY_7h.js";
// src/components/MarkdownRichText.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var ALIGN_CLASS = {
	left: "text-left",
	center: "text-center",
	right: "text-right"
};
function renderInlineNodes(nodes, clozeMode, keyPrefix) {
	return nodes.map((node, idx) => {
		const key = `${keyPrefix}-${idx}`;
		switch (node.type) {
			case "text": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Fragment, { children: node.text }, key);
			case "break": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}, key);
			case "strong": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
				className: "font-semibold text-inherit",
				children: renderInlineNodes(node.children, clozeMode, key)
			}, key);
			case "em": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", {
				className: "italic text-inherit",
				children: renderInlineNodes(node.children, clozeMode, key)
			}, key);
			case "del": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("del", {
				className: "line-through opacity-75",
				children: renderInlineNodes(node.children, clozeMode, key)
			}, key);
			case "mark": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("mark", {
				className: "px-1 py-0.5 rounded bg-amber-200/75 dark:bg-amber-400/25 eink:bg-neutral-200 eink-dark:bg-neutral-800 text-inherit",
				children: renderInlineNodes(node.children, clozeMode, key)
			}, key);
			case "code": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
				className: "font-mono-num text-[0.88em] px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-[#1E252D] eink:bg-neutral-100 eink-dark:bg-neutral-900 text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white border border-slate-200/70 dark:border-[#2A333E] eink:border-black/40 eink-dark:border-white/40 break-words",
				children: node.text
			}, key);
			case "link": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: node.href,
				target: node.href.startsWith("#") ? void 0 : "_blank",
				rel: node.href.startsWith("#") ? void 0 : "noopener noreferrer",
				className: "underline decoration-slate-400/70 dark:decoration-slate-500 underline-offset-2 text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white hover:opacity-80 break-words",
				children: renderInlineNodes(node.children, clozeMode, key)
			}, key);
			case "cloze": {
				if (clozeMode === "plain") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Fragment, { children: node.answer }, key);
				if (clozeMode === "none") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Fragment, { children: `{{c${node.index}::${node.answer}${node.hint ? `::${node.hint}` : ""}}}` }, key);
				const revealed = clozeMode === "revealed";
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"data-testid": revealed ? "cloze-revealed-blank" : "cloze-hidden-blank",
					className: `inline-block mx-0.5 px-2 py-0.5 rounded-lg font-mono-num text-[0.88em] font-semibold align-baseline ${revealed ? "bg-[#1E4D45]/15 dark:bg-[#4DA897]/25 eink:bg-black eink-dark:bg-white text-[#1E4D45] dark:text-[#7CD0BF] eink:text-white eink-dark:text-black" : "bg-slate-200/80 dark:bg-[#232C37] eink:bg-neutral-200 eink-dark:bg-neutral-800 text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white"}`,
					children: revealed ? node.answer : node.hint ? `[ ${node.hint} ]` : "[ … ]"
				}, key);
			}
		}
	});
}
function renderListItems(items, ordered, clozeMode, keyPrefix) {
	return items.map((item, idx) => {
		const key = `${keyPrefix}-li-${idx}`;
		const isTask = typeof item.checked === "boolean";
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
			className: isTask ? "list-none -ml-4 flex items-start gap-2" : "leading-relaxed",
			children: isTask ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				"aria-hidden": "true",
				className: `mt-1 inline-flex items-center justify-center w-3.5 h-3.5 rounded border text-[9px] font-bold shrink-0 ${item.checked ? "border-[#1E4D45] bg-[#1E4D45] text-white dark:border-[#4DA897] dark:bg-[#4DA897] dark:text-[#0B0E11] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-slate-300 dark:border-slate-600 eink:border-black eink-dark:border-white bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black"}`,
				children: item.checked ? "✓" : ""
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 flex-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: renderInlineNodes(item.children, clozeMode, key) }), item.subItems && item.subItems.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-1 ml-4 list-disc space-y-0.5",
					children: renderListItems(item.subItems, false, clozeMode, `${key}-sub`)
				})]
			})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: renderInlineNodes(item.children, clozeMode, key) }), item.subItems && item.subItems.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: `mt-1 ml-4 space-y-0.5 ${ordered ? "list-disc" : "list-[circle]"}`,
				children: renderListItems(item.subItems, false, clozeMode, `${key}-sub`)
			})] })
		}, key);
	});
}
function renderBlock(block, idx, variant, clozeMode, singleParagraphPrompt) {
	const key = `blk-${idx}`;
	const isCompact = variant === "note" || variant === "compact";
	switch (block.type) {
		case "heading": {
			const sizeCls = block.depth === 1 ? isCompact ? "text-sm font-semibold" : "font-display text-lg sm:text-xl font-semibold" : block.depth === 2 ? isCompact ? "text-[13px] font-semibold" : "font-display text-base sm:text-lg font-semibold" : isCompact ? "text-xs font-semibold" : "text-sm sm:text-base font-semibold";
			const Tag = block.depth <= 2 ? "h3" : "h4";
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tag, {
				className: `${sizeCls} text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white leading-snug break-words`,
				children: renderInlineNodes(block.children, clozeMode, key)
			}, key);
		}
		case "paragraph":
			if (singleParagraphPrompt) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-display text-xl sm:text-2xl leading-snug text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white break-words",
				children: renderInlineNodes(block.children, clozeMode, key)
			}, key);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "leading-relaxed break-words",
				children: renderInlineNodes(block.children, clozeMode, key)
			}, key);
		case "blockquote": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("blockquote", {
			className: `rounded-xl border border-slate-200/85 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/75 dark:bg-[#0E1217]/80 eink:bg-white eink-dark:bg-black ${isCompact ? "px-3 py-2 space-y-1.5" : "px-3.5 py-2.5 space-y-2"} text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200`,
			children: block.blocks.map((inner, innerIdx) => renderBlock(inner, innerIdx, variant, clozeMode, false))
		}, key);
		case "code": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
			className: `max-w-full overflow-x-auto overscroll-x-contain rounded-xl border border-slate-200/85 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50 dark:bg-[#0B0E11] eink:bg-neutral-50 eink-dark:bg-black ${isCompact ? "px-3 py-2 text-[11px]" : "px-3.5 py-2.5 text-xs"} font-mono-num text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white leading-relaxed`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: block.code })
		}, key);
		case "hr": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("hr", { className: "border-0 border-t border-slate-200/90 dark:border-[#232B35] eink:border-black eink-dark:border-white/50 my-2" }, key);
		case "list":
			if (block.ordered) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				start: block.start,
				className: `pl-5 list-decimal space-y-1 ${isCompact ? "text-xs" : ""}`,
				children: renderListItems(block.items, true, clozeMode, key)
			}, key);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: `pl-5 list-disc space-y-1 ${isCompact ? "text-xs" : ""}`,
				children: renderListItems(block.items, false, clozeMode, key)
			}, key);
		case "table": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			"data-testid": "markdown-table-wrap",
			className: "max-w-full overflow-x-auto overscroll-x-contain rounded-xl border border-slate-200/90 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: `w-full border-collapse tabular-nums ${isCompact ? "text-[11px] sm:text-xs" : "text-xs sm:text-[13px]"}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
					className: "bg-slate-50/95 dark:bg-[#192029] eink:bg-neutral-100 eink-dark:bg-neutral-900 border-b border-slate-200 dark:border-[#26303B] eink:border-b-[1.5px] eink:border-black eink-dark:border-b-[1.5px] eink-dark:border-white",
					children: block.headers.map((hdr, colIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						scope: "col",
						className: `${ALIGN_CLASS[block.alignments[colIdx] ?? "left"]} ${isCompact ? "px-2.5 py-1.5" : "px-3 py-2"} font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white border-r last:border-r-0 border-slate-200/75 dark:border-[#26303B] eink:border-black/45 eink-dark:border-white/45 align-bottom`,
						children: renderInlineNodes(hdr, clozeMode, `${key}-h-${colIdx}`)
					}, `${key}-h-${colIdx}`))
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
					className: "divide-y divide-slate-200/80 dark:divide-[#232B35] eink:divide-black/40 eink-dark:divide-white/40",
					children: block.rows.map((row, rowIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
						className: rowIdx % 2 === 1 ? "bg-slate-50/45 dark:bg-[#121820]/60 eink:bg-white eink-dark:bg-black" : "bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black",
						children: row.map((cell, colIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: `${ALIGN_CLASS[block.alignments[colIdx] ?? "left"]} ${isCompact ? "px-2.5 py-1.5" : "px-3 py-2"} text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white border-r last:border-r-0 border-slate-200/65 dark:border-[#232B35] eink:border-black/35 eink-dark:border-white/35 align-top break-words`,
							children: renderInlineNodes(cell, clozeMode, `${key}-r-${rowIdx}-c-${colIdx}`)
						}, `${key}-r-${rowIdx}-c-${colIdx}`))
					}, `${key}-r-${rowIdx}`))
				})]
			})
		}, key);
	}
}
var MarkdownRichText = import_react.memo(({ text, variant = "default", clozeMode = "none", className = "", "data-testid": testId }) => {
	const blocks = (0, import_react.useMemo)(() => parseMarkdownBlocks(text, { parseCloze: clozeMode !== "none" }), [text, clozeMode]);
	if (blocks.length === 0) return null;
	const singleParagraphPrompt = variant === "prompt" && blocks.length === 1 && blocks[0].type === "paragraph";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		"data-testid": testId,
		className: `min-w-0 ${variant === "compact" ? "space-y-1.5 text-xs sm:text-sm" : variant === "note" ? "space-y-2 text-xs leading-relaxed" : variant === "prompt" ? "space-y-2.5 text-[15px] sm:text-base" : "space-y-2.5 text-[15px] leading-relaxed"} ${className}`.trim(),
		children: blocks.map((blk, idx) => renderBlock(blk, idx, variant, clozeMode, singleParagraphPrompt))
	});
});
MarkdownRichText.displayName = "MarkdownRichText";
export { MarkdownRichText as t };
