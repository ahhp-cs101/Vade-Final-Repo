import "./rolldown-runtime-nwr4M8im.js";
import { i as require_react, t as require_jsx_runtime } from "./react-vendor-tkdAD2fG.js";
import { Ft as Bold, I as Pencil, J as List, m as Table2, ut as Eye } from "./ui-vendor-FqEpM5yS.js";
import { t as MARKDOWN_TABLE_TEMPLATE } from "./markdownEngine-CxdwY_7h.js";
require_react();
var import_jsx_runtime = require_jsx_runtime();
function applyMarkdownSnippetToValue(value, kind, selStart, selEnd) {
	const start = Math.max(0, Math.min(value.length, selStart));
	const end = Math.max(start, Math.min(value.length, selEnd));
	const selected = value.slice(start, end);
	if (kind === "bold") {
		const inner = selected || "key term";
		const insertion = `**${inner}**`;
		return {
			nextValue: value.slice(0, start) + insertion + value.slice(end),
			nextCursorStart: start + 2,
			nextCursorEnd: start + 2 + inner.length
		};
	}
	if (kind === "list") {
		const before = value.slice(0, start);
		const prefix = before.length > 0 && !before.endsWith("\n") ? "\n- " : "- ";
		const inner = selected || "Clinical point";
		return {
			nextValue: before + `${prefix}${inner}` + value.slice(end),
			nextCursorStart: before.length + prefix.length,
			nextCursorEnd: before.length + prefix.length + inner.length
		};
	}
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
var MarkdownFormatToolbar = ({ textareaRef, value, onChange, preview, onTogglePreview, compact = false, testIdPrefix = "md-toolbar" }) => {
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
	const btnHeight = compact ? "min-h-[36px] px-2" : "min-h-[38px] px-2.5";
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
