import "./rolldown-runtime-CdJHXlWv.js";
import { i as require_react, t as require_jsx_runtime } from "./react-vendor-EPqYEHRJ.js";
import { $ as Moon, An as ArrowLeftRight, B as Plus, Ct as Highlighter, Dn as ArrowUpDown, F as RotateCw, Ht as Eye, K as PenTool, L as RefreshCw, N as ScanLine, Q as MousePointerClick, Qt as Contrast, Yt as Crop, Z as NotebookPen, at as Lock, bn as BookOpen, en as Columns2, et as Minus, it as Maximize2, j as Scan, jt as Gauge, k as Search, kt as Hand, l as Underline, n as ZoomIn, on as CircleCheck, ot as LockOpen, p as TextAlignStart, r as X, t as ZoomOut, u as Type, v as Sun, wn as AudioLines, zt as FileText } from "./ui-vendor-CY2dek4P.js";
import { n as RULER_DIM_LABELS } from "./readingRuler-DrGgAGIk.js";
import { t as BIONIC_STRENGTH_LABELS } from "./bionicReading-x2NHrMGH.js";
import { o as formatZoomPercent } from "./pdfZoom-DqzX4K-s.js";
import { n as useScrollLock } from "./scrollLock-DQ9Cnjho.js";
import { t as HIGHLIGHT_STYLES } from "./highlightPalette-CRCLIDvY.js";
require_react();
var import_jsx_runtime = require_jsx_runtime();
/**
* Grouped Reader Tools Sheet organizing all reading layout, display paper, and study capture
* tools into 3 scannable sections. Renders as a responsive bottom sheet on phones and an
* anchored floating panel on desktop/tablets.
*/
var ReaderToolsSheet = ({ open, sheetRef, readerHandedness, scrollMode, reflowMode, zoom, autoCropMargins, columnSnap, canSpread, twoPageSpread, isVisualLandscape, orientationMode, immersiveMode, readingRuler, bionicReading, wordPacer, paperMode, isEinkReader, einkTapZones, tool, highlightColor, palmRejection, onClose, onSelectReadingMode, onZoomOut, onZoomReset, onZoomIn, onToggleAutoCrop, onCycleColumnSnap, onToggleTwoPageSpread, onToggleOrientation, onToggleImmersive, onToggleReadingRuler, onChangeRulerLines, onChangeRulerDimLevel, onToggleRulerLock, onRecenterRuler, onToggleBionicReading, onChangeBionicStrength, onToggleBionicDimSuffix, onToggleWordPacer, onChangePacerWpm, onChangePacerChunkSize, onTogglePacerPunctuationPauses, wordHighlightStyle = "pill", sentenceTrack = true, onChangeWordHighlightStyle, onToggleSentenceTrack, onSelectPaperMode, onToggleEinkTapZones, onTriggerEinkRefresh, onSelectTool, onSelectColor, onTogglePalmRejection, onOpenNewCardModal, onSendPageToStudyNote, onOpenStudyNotesDrawer, onDistillChapterToNote, onOpenCompleteSheet, onOpenGlobalSearch }) => {
	useScrollLock(open);
	if (!open) return null;
	const activeReadingMode = reflowMode ? "reflow" : scrollMode;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		"aria-hidden": "true",
		onClick: onClose,
		className: "fixed inset-0 z-40 bg-black/35 sm:bg-transparent backdrop-blur-[1px] sm:backdrop-blur-none overscroll-none vade-backdrop-in sm:animate-none"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: sheetRef,
		role: "dialog",
		"aria-modal": "false",
		"aria-label": "Reader tools",
		"data-testid": "reader-tools-sheet",
		"data-vade-scroll-container": "true",
		className: `fixed z-50 inset-x-0 bottom-0 sm:inset-x-auto ${readerHandedness === "left" ? "sm:left-4" : "sm:right-4"} sm:bottom-[calc(66px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] w-full sm:w-[372px] max-h-[82dvh] overflow-y-auto overscroll-contain rounded-t-3xl sm:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border-t sm:border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white shadow-2xl pb-safe vade-sheet-up sm:vade-popover-in`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "sticky top-0 z-10 bg-[var(--vade-surface-bar)] eink:bg-white eink-dark:bg-black backdrop-blur-md px-4 pt-2.5 pb-2 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white/40",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sm:hidden mx-auto mb-2 w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600 eink:bg-black eink-dark:bg-white" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white",
					children: "Reader Tools"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					"aria-label": "Close reader tools",
					className: "vade-icon-btn shrink-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "p-3.5 space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-label": "Reading and layout",
					className: "space-y-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "px-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 eink:text-neutral-700 eink-dark:text-neutral-300",
							children: "Reading & Layout"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							role: "radiogroup",
							"aria-label": "Reading layout mode",
							"data-testid": "reader-layout-mode-switcher",
							className: "vade-segmented-track grid grid-cols-3 gap-1",
							children: [
								{
									id: "vertical",
									label: "Scroll",
									Icon: ArrowUpDown
								},
								{
									id: "horizontal",
									label: "Page Flip",
									Icon: ArrowLeftRight
								},
								{
									id: "reflow",
									label: "Reflow",
									Icon: TextAlignStart
								}
							].map(({ id, label, Icon }) => {
								const active = activeReadingMode === id;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									role: "radio",
									"aria-checked": active,
									"data-testid": `layout-mode-${id}`,
									onClick: () => onSelectReadingMode(id),
									className: `min-h-[34px] px-3 py-1.5 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-medium transition-colors whitespace-nowrap ${active ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-slate-900 dark:text-white eink:text-white eink-dark:text-black shadow-xs font-semibold" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-slate-100"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label })]
								}, id);
							})
						}),
						!reflowMode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2 px-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
								children: "Page Zoom"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: zoom <= .75,
										"aria-label": "Zoom out",
										onClick: onZoomOut,
										className: "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] disabled:opacity-35",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ZoomOut, { className: "w-4 h-4" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"aria-label": `Current zoom ${formatZoomPercent(zoom)}. Tap to reset to 100%`,
										onClick: onZoomReset,
										className: "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[36px] min-w-[56px] px-3 py-1.5 rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white font-mono-num text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]",
										children: formatZoomPercent(zoom)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: zoom >= 3,
										"aria-label": "Zoom in",
										onClick: onZoomIn,
										className: "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] disabled:opacity-35",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ZoomIn, { className: "w-4 h-4" })
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-1.5",
							children: [
								!reflowMode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"aria-pressed": autoCropMargins,
									"data-testid": "auto-crop-toggle",
									onClick: onToggleAutoCrop,
									className: `min-h-[38px] px-3 py-1.5 rounded-lg border flex items-center justify-between gap-2 text-xs font-medium transition-colors ${autoCropMargins ? "border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white" : "border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1.5 truncate",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scan, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate",
											children: "Auto-Crop"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-semibold opacity-80",
										children: autoCropMargins ? "On" : "Off"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "column-snap-toggle",
									onClick: onCycleColumnSnap,
									className: `min-h-[38px] px-3 py-1.5 rounded-lg border flex items-center justify-between gap-2 text-xs font-medium transition-colors ${columnSnap !== "full" ? "border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white" : "border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1.5 truncate",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Columns2, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate",
											children: "2-Col Snap"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-semibold capitalize opacity-80",
										children: columnSnap
									})]
								})] }),
								canSpread && !reflowMode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"aria-pressed": twoPageSpread,
									"data-testid": "two-page-spread-toggle",
									onClick: onToggleTwoPageSpread,
									className: `min-h-[38px] px-3 py-1.5 rounded-lg border flex items-center justify-between gap-2 text-xs font-medium transition-colors ${twoPageSpread ? "border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white" : "border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1.5 truncate",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate",
											children: "2-Page Spread"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-semibold opacity-80",
										children: twoPageSpread ? "On" : "Off"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "tools-rotate-btn",
									onClick: onToggleOrientation,
									className: "min-h-[38px] px-3 py-1.5 rounded-lg border border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-between gap-2 text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] transition-colors",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1.5 truncate",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCw, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate",
											children: isVisualLandscape ? "Portrait" : "Landscape"
										})]
									}), orientationMode !== "auto" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-semibold capitalize opacity-75",
										children: orientationMode
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"aria-pressed": readingRuler.enabled,
									"data-testid": "tools-focus-ruler-toggle",
									onClick: onToggleReadingRuler,
									className: `min-h-[38px] px-3 py-1.5 rounded-lg border flex items-center justify-between gap-2 text-xs font-medium transition-colors ${readingRuler.enabled ? "border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white" : "border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1.5 truncate",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanLine, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate",
											children: "Focus Ruler"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-semibold opacity-80",
										children: readingRuler.enabled ? `${readingRuler.lines}L` : "Off"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"aria-pressed": immersiveMode,
									"data-testid": "tools-immersive-toggle",
									onClick: onToggleImmersive,
									className: `min-h-[38px] px-3 py-1.5 rounded-lg border flex items-center justify-between gap-2 text-xs font-medium transition-colors ${immersiveMode ? "border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white" : "border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1.5 truncate",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Maximize2, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate",
											children: "Immersive"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-semibold opacity-80",
										children: immersiveMode ? "On" : "Off"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"aria-pressed": bionicReading.enabled,
									"data-testid": "tools-bionic-reading-toggle",
									onClick: onToggleBionicReading,
									className: `min-h-[38px] px-3 py-1.5 rounded-lg border flex items-center justify-between gap-2 text-xs font-medium transition-colors ${bionicReading.enabled ? "border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white" : "border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1.5 truncate",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Type, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate",
											children: "Bionic Text"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-semibold opacity-80",
										children: bionicReading.enabled ? BIONIC_STRENGTH_LABELS[bionicReading.strength] : "Off"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"aria-pressed": wordPacer.enabled,
									"data-testid": "tools-word-pacer-toggle",
									onClick: onToggleWordPacer,
									className: `min-h-[38px] px-3 py-1.5 rounded-lg border flex items-center justify-between gap-2 text-xs font-medium transition-colors ${wordPacer.enabled ? "border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white" : "border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1.5 truncate",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AudioLines, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate",
											children: "Follow & Listen"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-mono-num font-semibold opacity-80",
										children: wordPacer.enabled ? `${wordPacer.wpm}` : "Off"
									})]
								})
							]
						}),
						readingRuler.enabled && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							"data-testid": "tools-focus-ruler-panel",
							className: "rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/80 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-2.5 space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
										children: "Window Height"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										role: "radiogroup",
										"aria-label": "Focus ruler height in lines",
										className: "inline-flex items-center gap-1",
										children: [
											1,
											2,
											3
										].map((n) => {
											const active = readingRuler.lines === n;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												role: "radio",
												"aria-checked": active,
												"data-testid": `tools-ruler-lines-${n}`,
												onClick: () => onChangeRulerLines(n),
												className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] min-w-[40px] px-3 py-1 rounded-lg border text-[11px] font-mono-num font-medium transition-colors ${active ? "border-[var(--vade-accent)] bg-[var(--vade-accent-tint)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white font-semibold" : "border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
												children: [n, "L"]
											}, n);
										})
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
										children: "Mask Dim"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										role: "radiogroup",
										"aria-label": "Focus ruler dimming strength",
										className: "inline-flex items-center gap-1",
										children: [
											"soft",
											"medium",
											"deep"
										].map((level) => {
											const active = readingRuler.dimLevel === level;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												role: "radio",
												"aria-checked": active,
												"data-testid": `tools-ruler-dim-${level}`,
												onClick: () => onChangeRulerDimLevel(level),
												className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] px-3 py-1 rounded-lg border text-[11px] font-medium transition-colors whitespace-nowrap ${active ? "border-[var(--vade-accent)] bg-[var(--vade-accent-tint)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white font-semibold" : "border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
												children: RULER_DIM_LABELS[level]
											}, level);
										})
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5 pt-0.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										"aria-pressed": readingRuler.locked,
										"data-testid": "tools-ruler-lock-toggle",
										onClick: onToggleRulerLock,
										className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 flex-1 min-h-[34px] px-3 py-1 rounded-lg border inline-flex items-center justify-center gap-1.5 text-[11px] font-medium transition-colors whitespace-nowrap ${readingRuler.locked ? "border-[var(--vade-accent)] bg-[var(--vade-accent-tint)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white font-semibold" : "border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"}`,
										children: [readingRuler.locked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockOpen, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: readingRuler.locked ? "Position Locked" : "Lock Position" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"data-testid": "tools-ruler-recenter-btn",
										onClick: onRecenterRuler,
										className: "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] px-3.5 py-1 rounded-lg border border-[var(--vade-border)] eink:border-black eink-dark:border-white text-[11px] font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] whitespace-nowrap",
										children: "Center"
									})]
								})
							]
						}),
						bionicReading.enabled && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							"data-testid": "tools-bionic-panel",
							className: "rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/80 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-2.5 space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
									children: "Fixation Strength"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									role: "radiogroup",
									"aria-label": "Bionic fixation strength",
									className: "inline-flex items-center gap-1",
									children: [
										"subtle",
										"balanced",
										"strong"
									].map((strength) => {
										const active = bionicReading.strength === strength;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											role: "radio",
											"aria-checked": active,
											"data-testid": `tools-bionic-strength-${strength}`,
											onClick: () => onChangeBionicStrength(strength),
											className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] px-3 py-1 rounded-lg border text-[11px] font-medium transition-colors whitespace-nowrap ${active ? "border-[var(--vade-accent)] bg-[var(--vade-accent-tint)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white font-semibold" : "border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
											children: BIONIC_STRENGTH_LABELS[strength]
										}, strength);
									})
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
									children: "Soften Word Endings"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"aria-pressed": bionicReading.dimSuffix,
									"data-testid": "tools-bionic-dim-toggle",
									onClick: onToggleBionicDimSuffix,
									className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] px-3 py-1 rounded-lg border inline-flex items-center gap-1.5 text-[11px] font-medium transition-colors whitespace-nowrap ${bionicReading.dimSuffix ? "border-[var(--vade-accent)] bg-[var(--vade-accent-tint)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white font-semibold" : "border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: bionicReading.dimSuffix ? "Softened" : "Full Ink" })]
								})]
							})]
						}),
						wordPacer.enabled && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							"data-testid": "tools-word-pacer-panel",
							className: "rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/80 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-2.5 space-y-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gauge, {
												className: "w-3.5 h-3.5 shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Pacing Speed" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													"aria-label": "Decrease WPM by 25",
													disabled: wordPacer.wpm <= 120,
													onClick: () => onChangePacerWpm(wordPacer.wpm - 25),
													className: "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg border border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white disabled:opacity-35",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, {
														className: "w-3 h-3",
														"aria-hidden": "true"
													})
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													"data-testid": "tools-pacer-wpm-value",
													className: "min-w-[66px] text-center font-mono-num text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
													children: [wordPacer.wpm, " WPM"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													"aria-label": "Increase WPM by 25",
													disabled: wordPacer.wpm >= 600,
													onClick: () => onChangePacerWpm(wordPacer.wpm + 25),
													className: "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg border border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white disabled:opacity-35",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
														className: "w-3 h-3",
														"aria-hidden": "true"
													})
												})
											]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "range",
										"aria-label": "Word pacer speed in words per minute",
										"data-testid": "tools-pacer-wpm-slider",
										min: 120,
										max: 600,
										step: 10,
										value: wordPacer.wpm,
										onChange: (e) => onChangePacerWpm(Number(e.target.value)),
										className: "w-full accent-[var(--vade-accent)] eink:accent-black eink-dark:accent-white cursor-pointer"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
										children: "Words Per Step"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										role: "radiogroup",
										"aria-label": "Words highlighted per pacer step",
										className: "inline-flex items-center gap-1",
										children: [
											1,
											2,
											3
										].map((size) => {
											const active = wordPacer.chunkSize === size;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												role: "radio",
												"aria-checked": active,
												"data-testid": `tools-pacer-chunk-${size}`,
												onClick: () => onChangePacerChunkSize(size),
												className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] min-w-[44px] px-2.5 py-1 rounded-lg border text-[11px] font-mono-num font-medium transition-colors whitespace-nowrap ${active ? "border-[var(--vade-accent)] bg-[var(--vade-accent-tint)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white font-semibold" : "border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
												children: [
													size,
													" ",
													size === 1 ? "word" : "words"
												]
											}, size);
										})
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
										children: "Natural Punctuation Pause"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"aria-pressed": wordPacer.punctuationPauses,
										"data-testid": "tools-pacer-pause-toggle",
										onClick: onTogglePacerPunctuationPauses,
										className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] px-3 py-1 rounded-lg border text-[11px] font-medium transition-colors whitespace-nowrap ${wordPacer.punctuationPauses ? "border-[var(--vade-accent)] bg-[var(--vade-accent-tint)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white font-semibold" : "border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
										children: wordPacer.punctuationPauses ? "On" : "Off"
									})]
								}),
								onChangeWordHighlightStyle && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
										children: "Highlight Style"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										role: "radiogroup",
										"aria-label": "Follow and Listen word highlight style",
										className: "grid grid-cols-3 gap-1",
										children: [
											{
												id: "pill",
												label: "Soft Pill"
											},
											{
												id: "underline",
												label: "Underline"
											},
											{
												id: "contrast",
												label: "Contrast"
											}
										].map((opt) => {
											const active = wordHighlightStyle === opt.id;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												role: "radio",
												"aria-checked": active,
												"data-testid": `tools-pacer-style-${opt.id}`,
												onClick: () => onChangeWordHighlightStyle(opt.id),
												className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] px-2 py-1 rounded-lg border text-[11px] font-medium transition-colors whitespace-nowrap ${active ? "border-[var(--vade-accent)] bg-[var(--vade-accent-tint)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white font-semibold" : "border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
												children: opt.label
											}, opt.id);
										})
									})]
								}),
								onToggleSentenceTrack && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
										children: "Sentence Track Band"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"aria-pressed": sentenceTrack,
										"data-testid": "tools-pacer-sentence-track-toggle",
										onClick: onToggleSentenceTrack,
										className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] px-3 py-1 rounded-lg border text-[11px] font-medium transition-colors whitespace-nowrap ${sentenceTrack ? "border-[var(--vade-accent)] bg-[var(--vade-accent-tint)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white font-semibold" : "border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
										children: sentenceTrack ? "On" : "Off"
									})]
								})
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white/40" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-label": "Paper and display",
					className: "space-y-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "px-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 eink:text-neutral-700 eink-dark:text-neutral-300",
							children: "Paper & Display"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							role: "radiogroup",
							"aria-label": "Reader paper display mode",
							"data-testid": "reader-paper-mode-switcher",
							className: "grid grid-cols-2 gap-1.5",
							children: [
								{
									id: "paper",
									label: "Daylight",
									Icon: Sun,
									swatch: "bg-[#FAF9F6] border-slate-300"
								},
								{
									id: "night",
									label: "Night Call",
									Icon: Moon,
									swatch: "bg-[#181C21] border-slate-600"
								},
								{
									id: "eink",
									label: "E-Ink",
									Icon: FileText,
									swatch: "bg-white border-black"
								},
								{
									id: "eink-dark",
									label: "E-Ink Dark",
									Icon: Contrast,
									swatch: "bg-black border-white"
								}
							].map(({ id, label, Icon, swatch }) => {
								const active = paperMode === id;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									role: "radio",
									"aria-checked": active,
									"data-testid": `paper-mode-${id}`,
									onClick: () => onSelectPaperMode(id),
									className: `min-h-[40px] px-3 py-2 rounded-lg border flex items-center justify-between gap-2 text-xs font-medium transition-colors ${active ? "border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white font-semibold" : "border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-2 truncate",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate",
											children: label
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										className: `w-3.5 h-3.5 rounded-full border shrink-0 ${swatch}`
									})]
								}, id);
							})
						}),
						isEinkReader && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": "eink-tap-zones-toggle",
								onClick: onToggleEinkTapZones,
								className: "min-h-[40px] px-3 py-2 rounded-lg border border-black eink-dark:border-white flex items-center justify-between gap-1.5 text-xs font-medium text-black eink-dark:text-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate",
									children: "Tap Zones"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] font-bold",
									children: einkTapZones ? "ON" : "OFF"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": "eink-refresh-btn",
								onClick: onTriggerEinkRefresh,
								className: "min-h-[40px] px-3 py-2 rounded-lg border border-black eink-dark:border-white flex items-center justify-center gap-1.5 text-xs font-medium text-black eink-dark:text-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate",
									children: "Full Refresh"
								})]
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white/40" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-label": "Study and capture",
					className: "space-y-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "px-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 eink:text-neutral-700 eink-dark:text-neutral-300",
							children: "Study & Capture"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-5 gap-1",
							children: [
								{
									id: "read",
									label: "Read",
									Icon: MousePointerClick
								},
								{
									id: "highlight",
									label: "Highlight",
									Icon: Highlighter
								},
								{
									id: "underline",
									label: "Underline",
									Icon: Underline
								},
								{
									id: "pen",
									label: "Pen",
									Icon: PenTool
								},
								{
									id: "snip",
									label: "Snip",
									Icon: Crop
								}
							].map(({ id, label, Icon }) => {
								const active = tool === id;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"aria-pressed": active,
									"data-testid": `tools-mode-${id}`,
									onClick: () => onSelectTool(id),
									className: `min-h-[44px] px-2 py-1.5 rounded-lg border flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors ${active ? "border-[var(--vade-accent)] bg-[var(--vade-accent-tint)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white font-semibold" : "border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
										className: "w-4 h-4 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate max-w-full",
										children: label
									})]
								}, id);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2 px-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex items-center gap-1.5",
								children: Object.keys(HIGHLIGHT_STYLES).map((col) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-label": `Default highlight color ${HIGHLIGHT_STYLES[col].label}`,
									"aria-pressed": highlightColor === col,
									onClick: () => onSelectColor(col),
									className: `w-7 h-7 rounded-full ${HIGHLIGHT_STYLES[col].swatch} eink:border eink:border-black/40 eink-dark:border eink-dark:border-white/50 transition-transform ${highlightColor === col ? "ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-[#14191F] eink:ring-black eink-dark:ring-white eink-dark:ring-offset-black scale-105" : "opacity-75 hover:opacity-100"}`
								}, col))
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"aria-pressed": palmRejection,
								onClick: onTogglePalmRejection,
								className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 rounded-lg border text-[11px] font-medium transition-colors whitespace-nowrap ${palmRejection ? "border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white" : "border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hand, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: palmRejection ? "Stylus Only" : "Palm Guard" })]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: onOpenNewCardModal,
									className: "w-full min-h-[40px] px-3.5 py-2 rounded-lg flex items-center gap-2.5 text-xs font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15 transition-colors",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
										className: "w-4 h-4 shrink-0 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "New Clinical Pearl Flashcard" })]
								}),
								onOpenStudyNotesDrawer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "tools-open-study-note-drawer-btn",
									onClick: onOpenStudyNotesDrawer,
									className: "w-full min-h-[40px] px-3.5 py-2 rounded-lg flex items-center gap-2.5 text-xs font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15 transition-colors",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
										className: "w-4 h-4 shrink-0 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open Quick Study Note Drawer" })]
								}),
								onSendPageToStudyNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "tools-cite-page-in-note-btn",
									onClick: onSendPageToStudyNote,
									className: "w-full min-h-[40px] px-3.5 py-2 rounded-lg flex items-center gap-2.5 text-xs font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15 transition-colors",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
										className: "w-4 h-4 shrink-0 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cite Current Page in Study Note" })]
								}),
								onDistillChapterToNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "tools-distill-chapter-btn",
									onClick: onDistillChapterToNote,
									className: "w-full min-h-[40px] px-3.5 py-2 rounded-lg flex items-center gap-2.5 text-xs font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15 transition-colors",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, {
										className: "w-4 h-4 shrink-0 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Distill Chapter Highlights to Note" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: onOpenCompleteSheet,
									className: "w-full min-h-[40px] px-3.5 py-2 rounded-lg flex items-center gap-2.5 text-xs font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15 transition-colors",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
										className: "w-4 h-4 shrink-0 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Mark Section Complete" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: onOpenGlobalSearch,
									className: "w-full min-h-[40px] px-3.5 py-2 rounded-lg flex items-center gap-2.5 text-xs font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15 transition-colors",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
										className: "w-4 h-4 shrink-0 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Search Entire Library & Notes" })]
								})
							]
						})
					]
				})
			]
		})]
	})] });
};
export { ReaderToolsSheet };
