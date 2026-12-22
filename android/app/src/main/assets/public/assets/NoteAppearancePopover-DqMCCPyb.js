import { r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { i as require_react, r as require_react_dom, t as require_jsx_runtime } from "./react-vendor-EPqYEHRJ.js";
import { I as RotateCcw, Y as Palette, r as X } from "./ui-vendor-CY2dek4P.js";
import { n as useKeyboardViewport } from "./keyboardViewport-CfAlrmqE.js";
import { a as NOTE_FONT_OPTIONS, c as NOTE_SPACING_OPTIONS, i as NOTE_CARD_STYLE_OPTIONS, n as DEFAULT_NOTE_APPEARANCE, o as NOTE_MEASURE_OPTIONS, r as NOTE_ACCENT_TONES, s as NOTE_SIZE_OPTIONS } from "./noteAppearance-B46F5IEj.js";
// src/components/noteEditor/NoteAppearancePopover.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_react_dom = require_react_dom();
var import_jsx_runtime = require_jsx_runtime();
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
export { NoteAppearancePopover as t };
