import "./rolldown-runtime-C78Zp_UF.js";
import { i as require_react, t as require_jsx_runtime } from "./react-vendor-CWbqSnoh.js";
import { C as Sigma, H as Pencil, Nt as Eye, fn as Bold, h as Table2, ht as Highlighter, lt as Link2, rt as List, un as BookOpen } from "./ui-vendor-CDnfzs-w.js";
import { t as applyMarkdownEditAction } from "./markdownEditActions-g_Mg3amE.js";
require_react();
var import_jsx_runtime = require_jsx_runtime();
function applyMarkdownSnippetToValue(value, kind, selStart, selEnd) {
	return applyMarkdownEditAction(value, kind, selStart, selEnd);
}
var MarkdownFormatToolbar = ({ textareaRef, value, onChange, preview, onTogglePreview, onInsertWikilink, onInsertBookCitation, onInsertHighlight, compact = false, testIdPrefix = "md-toolbar" }) => {
	const handleInsert = (kind) => {
		const el = textareaRef.current;
		const res = applyMarkdownSnippetToValue(value, kind, el ? el.selectionStart ?? value.length : value.length, el ? el.selectionEnd ?? value.length : value.length);
		onChange(res.nextValue);
		if (preview) onTogglePreview();
		window.setTimeout(() => {
			const target = textareaRef.current;
			if (!target) return;
			target.focus();
			target.setSelectionRange(res.nextCursorStart, res.nextCursorEnd);
		}, 15);
	};
	const btnHeight = compact ? "min-h-[36px] px-2" : "min-h-[40px] px-2.5";
	const btnCls = `${btnHeight} inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-[#2A333E] eink:border eink:border-black eink-dark:border eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black text-[11px] font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129] whitespace-nowrap shrink-0 transition-colors`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-wrap items-center justify-between gap-1.5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-1 flex-wrap",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					"data-testid": `${testIdPrefix}-bold`,
					onClick: () => handleInsert("bold"),
					"aria-label": "Insert bold formatting",
					className: btnCls,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bold, {
						className: "w-3 h-3 shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Bold" })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					"data-testid": `${testIdPrefix}-list`,
					onClick: () => handleInsert("list"),
					"aria-label": "Insert bullet list",
					className: btnCls,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(List, {
						className: "w-3 h-3 shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "List" })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					"data-testid": `${testIdPrefix}-table`,
					onClick: () => handleInsert("table"),
					"aria-label": "Insert Markdown comparison table",
					className: btnCls,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Table2, {
						className: "w-3 h-3 shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Table" })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					"data-testid": `${testIdPrefix}-math`,
					onClick: () => handleInsert("math"),
					"aria-label": "Insert MathJax formula",
					className: btnCls,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sigma, {
						className: "w-3 h-3 shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Math" })]
				}),
				onInsertWikilink && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					"data-testid": `${testIdPrefix}-wikilink`,
					onClick: onInsertWikilink,
					"aria-label": "Insert note wikilink",
					className: btnCls,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link2, {
						className: "w-3 h-3 shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "[[Link]]" })]
				}),
				onInsertBookCitation && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					"data-testid": `${testIdPrefix}-cite-book`,
					onClick: onInsertBookCitation,
					"aria-label": "Cite a textbook page",
					className: btnCls,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
						className: "w-3 h-3 shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cite Book" })]
				}),
				onInsertHighlight && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					"data-testid": `${testIdPrefix}-pull-highlight`,
					onClick: onInsertHighlight,
					"aria-label": "Insert highlight from a textbook",
					className: btnCls,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Highlighter, {
						className: "w-3 h-3 shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Highlight" })]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			"data-testid": `${testIdPrefix}-preview`,
			"aria-pressed": preview,
			onClick: onTogglePreview,
			className: `${btnHeight} inline-flex items-center gap-1 rounded-lg border text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors ${preview ? "border-[#1E4D45] bg-[#1E4D45] text-white dark:border-[#4DA897] dark:bg-[#4DA897] dark:text-[#0B0E11] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-slate-200 dark:border-[#2A333E] eink:border eink:border-black eink-dark:border eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129]"}`,
			children: preview ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {
				className: "w-3 h-3 shrink-0",
				"aria-hidden": "true"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Edit" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
				className: "w-3 h-3 shrink-0",
				"aria-hidden": "true"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Preview" })] })
		})]
	});
};
export { applyMarkdownSnippetToValue as n, MarkdownFormatToolbar as t };
