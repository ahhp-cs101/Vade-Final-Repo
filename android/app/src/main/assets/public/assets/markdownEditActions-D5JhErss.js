import { n as __toESM } from "./rolldown-runtime-C78Zp_UF.js";
import { i as require_react, t as require_jsx_runtime } from "./react-vendor-CWbqSnoh.js";
import { nn as BookOpen } from "./ui-vendor-PWNKF627.js";
import { b as splitTextIntoWordTokens, i as computeBionicSplit } from "./bionicReading-BHPj6982.js";
import { n as parseMarkdownBlocks, t as MARKDOWN_TABLE_TEMPLATE } from "./markdownEngine-B0_fi0a-.js";
// src/components/MarkdownRichText.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var ALIGN_CLASS = {
	left: "text-left",
	center: "text-center",
	right: "text-right"
};
function renderBionicTextRun(text, config, keyPrefix) {
	return splitTextIntoWordTokens(text).map((tok, idx) => {
		if (tok.isSpace || !tok.isReadable) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Fragment, { children: tok.text }, `${keyPrefix}-t-${idx}`);
		const split = computeBionicSplit(tok.text, config.strength);
		if (!split.isReadable || split.segments.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Fragment, { children: tok.text }, `${keyPrefix}-t-${idx}`);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
			split.leading,
			split.segments.map((seg, sIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_react.Fragment, { children: [
				seg.prefix && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
					className: "font-semibold text-inherit",
					children: seg.prefix
				}),
				seg.suffix && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: config.dimSuffix ? "opacity-70" : "",
					children: seg.suffix
				}),
				seg.sep
			] }, sIdx)),
			split.trailing
		] }, `${keyPrefix}-t-${idx}`);
	});
}
function renderInlineNodes(nodes, clozeMode, keyPrefix, callbacks) {
	const bionic = callbacks?.bionicConfig;
	return nodes.map((node, idx) => {
		const key = `${keyPrefix}-${idx}`;
		switch (node.type) {
			case "text":
				if (bionic?.enabled) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Fragment, { children: renderBionicTextRun(node.text, bionic, key) }, key);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Fragment, { children: node.text }, key);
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
			case "code": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
				className: "font-mono-num text-[0.88em] px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-[#1E252D] eink:bg-neutral-100 eink-dark:bg-neutral-900 text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white border border-slate-200/70 dark:border-[#2A333E] eink:border-black/40 eink-dark:border-white/40 break-words",
				children: node.text
			}, key);
			case "link": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: node.href,
				target: node.href.startsWith("#") ? void 0 : "_blank",
				rel: node.href.startsWith("#") ? void 0 : "noopener noreferrer",
				className: "underline decoration-slate-400/70 dark:decoration-slate-500 underline-offset-2 text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white hover:opacity-80 break-words",
				children: renderInlineNodes(node.children, clozeMode, key, callbacks)
			}, key);
			case "citation":
				if (callbacks?.onBookCitationClick) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					"data-testid": "inline-book-citation",
					onClick: (e) => callbacks.onBookCitationClick(node.bookId, node.pageNumber, node.topicId, e),
					title: `Open textbook page ${node.pageNumber}`,
					className: "inline-flex items-center gap-1 mx-0.5 px-1.5 py-0.5 rounded-md border border-[#1E4D45]/30 dark:border-[#4DA897]/35 eink:border-black eink-dark:border-white bg-[#1E4D45]/8 dark:bg-[#4DA897]/12 eink:bg-white eink-dark:bg-black text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white text-[0.88em] font-medium align-baseline hover:bg-[#1E4D45]/15 dark:hover:bg-[#4DA897]/20 transition-colors break-words text-left",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "w-3 h-3 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-mono-num",
						children: node.label
					})]
				}, key);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "inline-flex items-center gap-1 mx-0.5 px-1.5 py-0.5 rounded-md border border-slate-300/80 dark:border-[#2E3845] eink:border-black eink-dark:border-white text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white text-[0.88em] font-medium align-baseline",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "w-3 h-3 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-mono-num",
						children: node.label
					})]
				}, key);
			case "wikilink": {
				const display = node.label ?? node.target;
				const resolved = callbacks?.wikilinkExists ? callbacks.wikilinkExists(node.target) : true;
				if (callbacks?.onWikilinkClick) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: (e) => callbacks.onWikilinkClick(node.target, e),
					title: resolved ? `Open note: ${node.target}` : `Create note: ${node.target}`,
					className: `inline font-medium underline underline-offset-2 transition-opacity hover:opacity-80 break-words text-left ${resolved ? "text-[#1E4D45] dark:text-[#7CD0BF] decoration-[#1E4D45]/50 dark:decoration-[#7CD0BF]/50 eink:text-black eink-dark:text-white" : "text-slate-600 dark:text-slate-400 decoration-dashed decoration-slate-400 dark:decoration-slate-500 eink:text-neutral-700 eink-dark:text-neutral-300"}`,
					children: display
				}, key);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-medium underline underline-offset-2 decoration-[#1E4D45]/45 dark:decoration-[#7CD0BF]/45 text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white break-words",
					children: display
				}, key);
			}
			case "hashtag":
				if (callbacks?.onTagClick) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: (e) => callbacks.onTagClick(node.tag.toLowerCase(), e),
					className: "inline font-mono-num text-[0.92em] font-medium text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white hover:underline underline-offset-2 break-words",
					children: ["#", node.tag]
				}, key);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "font-mono-num text-[0.92em] font-medium text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white break-words",
					children: ["#", node.tag]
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
function renderListItems(items, ordered, clozeMode, keyPrefix, callbacks) {
	return items.map((item, idx) => {
		const key = `${keyPrefix}-li-${idx}`;
		const isTask = typeof item.checked === "boolean";
		const canToggleTask = isTask && typeof callbacks?.onToggleTaskLine === "function" && typeof item.lineIndex === "number";
		const checkboxVisual = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			"aria-hidden": "true",
			className: `inline-flex items-center justify-center w-4 h-4 rounded border text-[10px] font-bold shrink-0 transition-colors ${item.checked ? "border-[#1E4D45] bg-[#1E4D45] text-white dark:border-[#4DA897] dark:bg-[#4DA897] dark:text-[#0B0E11] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-slate-300 dark:border-slate-600 eink:border-black eink-dark:border-white bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black"}`,
			children: item.checked ? "✓" : ""
		});
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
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
				className: "-ml-2 -my-1.5 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-slate-100/80 dark:hover:bg-[#1D252F]/80 shrink-0",
				children: checkboxVisual
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "mt-1 shrink-0",
				children: checkboxVisual
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 flex-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: item.checked ? "line-through opacity-70" : "",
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
function renderBlock(block, idx, variant, clozeMode, singleParagraphPrompt, callbacks) {
	const key = `blk-${idx}`;
	const isCompact = variant === "note" || variant === "compact";
	switch (block.type) {
		case "heading": {
			const sizeCls = block.depth === 1 ? isCompact ? "text-sm font-semibold" : "font-display text-lg sm:text-xl font-semibold" : block.depth === 2 ? isCompact ? "text-[13px] font-semibold" : "font-display text-base sm:text-lg font-semibold" : isCompact ? "text-xs font-semibold" : "text-sm sm:text-base font-semibold";
			const Tag = block.depth <= 2 ? "h3" : "h4";
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tag, {
				className: `${sizeCls} text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white leading-snug break-words`,
				children: renderInlineNodes(block.children, clozeMode, key, callbacks)
			}, key);
		}
		case "paragraph":
			if (singleParagraphPrompt) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-display text-xl sm:text-2xl leading-snug text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white break-words",
				children: renderInlineNodes(block.children, clozeMode, key, callbacks)
			}, key);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "leading-relaxed break-words",
				children: renderInlineNodes(block.children, clozeMode, key, callbacks)
			}, key);
		case "blockquote": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("blockquote", {
			className: `rounded-xl border border-slate-200/85 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/75 dark:bg-[#0E1217]/80 eink:bg-white eink-dark:bg-black ${isCompact ? "px-3 py-2 space-y-1.5" : "px-3.5 py-2.5 space-y-2"} text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200`,
			children: block.blocks.map((inner, innerIdx) => renderBlock(inner, innerIdx, variant, clozeMode, false, callbacks))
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
				children: renderListItems(block.items, true, clozeMode, key, callbacks)
			}, key);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: `pl-5 list-disc space-y-1 ${isCompact ? "text-xs" : ""}`,
				children: renderListItems(block.items, false, clozeMode, key, callbacks)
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
						children: renderInlineNodes(hdr, clozeMode, `${key}-h-${colIdx}`, callbacks)
					}, `${key}-h-${colIdx}`))
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
					className: "divide-y divide-slate-200/80 dark:divide-[#232B35] eink:divide-black/40 eink-dark:divide-white/40",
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
var MarkdownRichText = import_react.memo(({ text, variant = "default", clozeMode = "none", className = "", "data-testid": testId, onWikilinkClick, onTagClick, onBookCitationClick, onToggleTaskLine, wikilinkExists, bionicConfig }) => {
	const blocks = (0, import_react.useMemo)(() => parseMarkdownBlocks(text, { parseCloze: clozeMode !== "none" }), [text, clozeMode]);
	const callbacks = (0, import_react.useMemo)(() => {
		if (!onWikilinkClick && !onTagClick && !onBookCitationClick && !onToggleTaskLine && !wikilinkExists && !bionicConfig?.enabled) return;
		return {
			onWikilinkClick,
			onTagClick,
			onBookCitationClick,
			onToggleTaskLine,
			wikilinkExists,
			bionicConfig
		};
	}, [
		onWikilinkClick,
		onTagClick,
		onBookCitationClick,
		onToggleTaskLine,
		wikilinkExists,
		bionicConfig
	]);
	if (blocks.length === 0) return null;
	const singleParagraphPrompt = variant === "prompt" && blocks.length === 1 && blocks[0].type === "paragraph";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		"data-testid": testId,
		className: `min-w-0 ${variant === "compact" ? "space-y-1.5 text-xs sm:text-sm" : variant === "note" ? "space-y-2 text-xs leading-relaxed" : variant === "prompt" ? "space-y-2.5 text-[15px] sm:text-base" : "space-y-2.5 text-[15px] leading-relaxed"} ${className}`.trim(),
		children: blocks.map((blk, idx) => renderBlock(blk, idx, variant, clozeMode, singleParagraphPrompt, callbacks))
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
		case "h1": return applyHeadingTransform(value, start, end, 1);
		case "h2": return applyHeadingTransform(value, start, end, 2);
		case "h3": return applyHeadingTransform(value, start, end, 3);
		case "heading": return applyHeadingTransform(value, start, end, "cycle");
		case "checklist": return transformSelectedLines(value, start, end, (lines) => {
			const nonEmpty = lines.filter((l) => l.trim().length > 0);
			const allAreChecklist = nonEmpty.length > 0 && nonEmpty.every((l) => /^\s*[-*+]\s+\[(?: |x|X)\]\s*/.test(l));
			let firstDelta = 0;
			let totalDelta = 0;
			return {
				nextLines: lines.map((line, i) => {
					let nextLine = line;
					if (allAreChecklist) nextLine = line.replace(/^(\s*)[-*+]\s+\[(?: |x|X)\]\s*/, "$1");
					else if (/^\s*[-*+]\s+\[(?: |x|X)\]\s*/.test(line)) nextLine = line;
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
