import { r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { i as require_react, r as require_react_dom, t as require_jsx_runtime } from "./react-vendor-EPqYEHRJ.js";
import { An as ArrowLeftRight, B as Plus, Dn as ArrowUpDown, I as RotateCcw, _ as Table2, et as Minus, g as TextAlignCenter, h as TextAlignEnd, mn as Check, p as TextAlignStart, r as X } from "./ui-vendor-CY2dek4P.js";
import { i as clampTableRowHeight, r as clampTableColWidth } from "./markdownEngine-V6dI1S59.js";
import { n as createEmptyTableDraft } from "./markdownTableBuilder-EvEvHkxe.js";
import { n as useKeyboardViewport } from "./keyboardViewport-CfAlrmqE.js";
// src/components/noteEditor/TableBuilderPopover.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_react_dom = require_react_dom();
var import_jsx_runtime = require_jsx_runtime();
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
export { TableBuilderPopover as t };
