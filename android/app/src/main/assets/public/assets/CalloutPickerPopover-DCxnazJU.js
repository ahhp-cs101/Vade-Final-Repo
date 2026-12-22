import { r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { i as require_react, r as require_react_dom, t as require_jsx_runtime } from "./react-vendor-EPqYEHRJ.js";
import { C as Sparkles, Lt as FlaskConical, X as OctagonAlert, an as CircleQuestionMark, d as TriangleAlert, gt as Lightbulb, mn as Check, nt as MessageSquareQuote, on as CircleCheck, r as X, xt as Info, zt as FileText } from "./ui-vendor-CY2dek4P.js";
import { l as buildCalloutMarkdown, t as CALLOUT_VISUAL_PRESETS } from "./noteAppearance-B46F5IEj.js";
import { n as useKeyboardViewport } from "./keyboardViewport-CfAlrmqE.js";
// src/components/noteEditor/CalloutPickerPopover.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_react_dom = require_react_dom();
var import_jsx_runtime = require_jsx_runtime();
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
export { CalloutPickerPopover as t };
