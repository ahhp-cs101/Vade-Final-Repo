import { r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { i as require_react, t as require_jsx_runtime } from "./react-vendor-EPqYEHRJ.js";
import { $ as Moon, B as Plus, It as FolderOpen, Jt as Database, O as ShieldCheck, Qt as Contrast, S as Square, Y as Palette, f as Trash2, kt as Hand, mn as Check, o as Volume2, r as X, u as Type, v as Sun, w as SlidersHorizontal, zt as FileText } from "./ui-vendor-CY2dek4P.js";
import { c as isAnyEinkTheme } from "./displayTheme-DLCqsuDr.js";
import { r as getMd3PresetPreviewSwatch, t as MD3_COLOR_PRESETS } from "./md3Theme-CQVo-QRF.js";
import { t as useBackHandler } from "./backNavigation-Dy65qZnq.js";
import { t as useDialogFocus } from "./focusManagement-CwK6rY44.js";
import { n as useScrollLock } from "./scrollLock-DQ9Cnjho.js";
import { t as PROSE_IME_PROPS } from "./keyboardViewport-CfAlrmqE.js";
import { t as UI_TEXT_SCALE_OPTIONS } from "./ergonomicsPreferences-DzUkjaSL.js";
import { a as NEURAL_VOICE_OPTIONS, c as SPEECH_RATE_OPTIONS, f as formatSpeechRate, g as saveSpeechPreferences, i as MIN_SPEECH_RATE, l as adjustSpeechRate, o as SPEECH_PITCH_OPTIONS, p as loadSpeechPreferences, r as MAX_SPEECH_RATE, s as SPEECH_RATE_FINE_STEP } from "./speechPreferences-DyIPaLSp.js";
import { d as getNeuralAudioCacheStats, i as speakClinicalPassage, l as checkNeuralTtsServerConfigured, o as stopAllActiveVadeSpeech, p as normalizeClinicalTextForSpeech, r as openAndroidTtsSettings, s as subscribeDeviceVoicesChanged, t as getDeviceSpeechCapabilities, u as clearNeuralAudioCache } from "./hybridSpeechEngine-B-Yg2XAI.js";
// src/components/WorkspacePreferencesDrawer.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var WorkspacePreferencesDrawer = ({ open, onClose, displayTheme, onChangeDisplayTheme, einkSmoothMotion = true, onChangeEinkSmoothMotion, md3ColorPreset = "system", onChangeMd3ColorPreset, nativeDynamicPalette = null, isMobileOrTablet = false, uiTextScale, onChangeUiTextScale, readerHandedness, onChangeReaderHandedness, autoBackupDue, speechPreferences, onChangeSpeechPreferences, onOpenBackup, onOpenStorageHealth, onOpenSetup }) => {
	const drawerRef = (0, import_react.useRef)(null);
	const previewSessionRef = (0, import_react.useRef)(null);
	const previewNonceRef = (0, import_react.useRef)(0);
	const [localSpeechPrefs, setLocalSpeechPrefs] = (0, import_react.useState)(() => loadSpeechPreferences());
	const [isPreviewingVoice, setIsPreviewingVoice] = (0, import_react.useState)(false);
	const [speechCaps, setSpeechCaps] = (0, import_react.useState)(null);
	const [loadingSpeechCaps, setLoadingSpeechCaps] = (0, import_react.useState)(false);
	const [systemTtsNote, setSystemTtsNote] = (0, import_react.useState)(null);
	const [speechPreviewError, setSpeechPreviewError] = (0, import_react.useState)(null);
	const [neuralConfigured, setNeuralConfigured] = (0, import_react.useState)(null);
	const [audioCacheStats, setAudioCacheStats] = (0, import_react.useState)(null);
	const [clearingAudioCache, setClearingAudioCache] = (0, import_react.useState)(false);
	const [newRulePattern, setNewRulePattern] = (0, import_react.useState)("");
	const [newRuleSpoken, setNewRuleSpoken] = (0, import_react.useState)("");
	const [newRuleMatchCase, setNewRuleMatchCase] = (0, import_react.useState)(true);
	const [ruleError, setRuleError] = (0, import_react.useState)("");
	const activeSpeechPrefs = speechPreferences ?? localSpeechPrefs;
	const updateSpeechPrefs = (updater) => {
		if (onChangeSpeechPreferences) onChangeSpeechPreferences(updater);
		else setLocalSpeechPrefs((prev) => {
			const next = typeof updater === "function" ? updater(prev) : updater;
			return saveSpeechPreferences(next);
		});
	};
	const refreshDeviceSpeechCapabilities = async () => {
		setLoadingSpeechCaps(true);
		try {
			const caps = await getDeviceSpeechCapabilities();
			setSpeechCaps(caps);
		} finally {
			setLoadingSpeechCaps(false);
		}
	};
	const refreshNeuralVoiceStatus = async (forceRefresh = false) => {
		const [configured, stats] = await Promise.all([checkNeuralTtsServerConfigured(forceRefresh), getNeuralAudioCacheStats()]);
		setNeuralConfigured(configured);
		setAudioCacheStats(stats);
	};
	(0, import_react.useEffect)(() => {
		if (!open) return;
		setSpeechPreviewError(null);
		setSystemTtsNote(null);
		if (activeSpeechPrefs.voiceId !== null || activeSpeechPrefs.androidEnginePackage !== null) updateSpeechPrefs((prev) => ({
			...prev,
			voiceId: null,
			androidEnginePackage: null
		}));
		refreshDeviceSpeechCapabilities();
		refreshNeuralVoiceStatus(false);
		const unsub = subscribeDeviceVoicesChanged(() => {
			refreshDeviceSpeechCapabilities();
		});
		const onFocusOrVisible = () => {
			if (document.visibilityState === "visible") refreshDeviceSpeechCapabilities();
		};
		window.addEventListener("focus", onFocusOrVisible);
		document.addEventListener("visibilitychange", onFocusOrVisible);
		return () => {
			unsub();
			window.removeEventListener("focus", onFocusOrVisible);
			document.removeEventListener("visibilitychange", onFocusOrVisible);
		};
	}, [open]);
	(0, import_react.useEffect)(() => {
		previewSessionRef.current?.updatePreferences(activeSpeechPrefs);
	}, [activeSpeechPrefs]);
	(0, import_react.useEffect)(() => {
		if (!open && previewSessionRef.current) {
			previewNonceRef.current += 1;
			previewSessionRef.current.stop();
			previewSessionRef.current = null;
			setIsPreviewingVoice(false);
		}
	}, [open]);
	(0, import_react.useEffect)(() => {
		return () => {
			previewNonceRef.current += 1;
			if (previewSessionRef.current) {
				previewSessionRef.current.stop();
				previewSessionRef.current = null;
			}
		};
	}, []);
	useScrollLock(open);
	useDialogFocus(open, { containerRef: drawerRef });
	useBackHandler(() => {
		if (open) {
			onClose();
			return true;
		}
		return false;
	}, open, { dismissOnEscape: true });
	if (!open) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "workspace-preferences-title",
		"data-testid": "preferences-drawer",
		className: "fixed inset-0 z-50 flex items-end md:items-stretch md:justify-end bg-black/50 backdrop-blur-xs overscroll-none vade-backdrop-in",
		onClick: (e) => {
			if (e.target === e.currentTarget) onClose();
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: drawerRef,
			className: "vade-md3-sheet w-full md:max-w-md vade-vv-sheet-max-h md:max-h-none md:h-full flex flex-col rounded-t-3xl md:rounded-tr-none md:rounded-l-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border-t md:border-t-0 md:border-l border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe vade-sheet-up md:vade-drawer-right",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "md:hidden pt-2.5 pb-1 flex justify-center shrink-0",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700 eink:bg-black eink-dark:bg-white" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-5 py-3.5 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white flex items-center justify-between gap-3 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, {
							className: "w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								id: "workspace-preferences-title",
								className: "font-display text-base sm:text-lg font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate",
								children: "Display & Settings"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300 truncate",
								children: "Themes, reading ergonomics & backups"
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						"aria-label": "Close display and settings",
						"data-testid": "preferences-drawer-close",
						className: "vade-icon-btn shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
							className: "w-4 h-4",
							"aria-hidden": "true"
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					"data-vade-scroll-container": "true",
					className: "flex-1 overflow-y-auto overscroll-contain px-5 py-4 space-y-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							"aria-labelledby": "pref-display-heading",
							className: "space-y-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									id: "pref-display-heading",
									className: "text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
									children: "Display Mode"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									role: "radiogroup",
									"aria-label": "Display mode",
									"data-testid": "display-theme-switcher",
									className: "grid grid-cols-2 gap-2",
									children: [
										{
											id: "light",
											label: "Daylight",
											sub: "Calm paper",
											Icon: Sun
										},
										{
											id: "dark",
											label: "Night Call",
											sub: "Low-glare OLED",
											Icon: Moon
										},
										{
											id: "eink",
											label: "E-Ink Paper",
											sub: "High-contrast mono",
											Icon: FileText
										},
										{
											id: "eink-dark",
											label: "E-Ink Dark",
											sub: "Inverted mono",
											Icon: Contrast
										}
									].map(({ id, label, sub, Icon }) => {
										const active = displayTheme === id;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											role: "radio",
											"aria-checked": active,
											"data-testid": `theme-btn-${id}`,
											onClick: () => onChangeDisplayTheme(id),
											className: `min-h-[48px] px-3.5 py-2 rounded-lg border text-left flex items-center gap-2.5 transition-colors ${active ? "border-[var(--vade-accent)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black" : "border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
												className: "w-4 h-4 shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "block text-xs font-semibold truncate",
													children: label
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "block text-[10px] opacity-75 truncate",
													children: sub
												})]
											})]
										}, id);
									})
								}),
								isAnyEinkTheme(displayTheme) && onChangeEinkSmoothMotion && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									role: "switch",
									"aria-checked": einkSmoothMotion,
									"data-testid": "eink-smooth-motion-toggle",
									onClick: () => onChangeEinkSmoothMotion(!einkSmoothMotion),
									className: "w-full min-h-[48px] px-3.5 py-2.5 rounded-lg border-[1.5px] border-black dark:border-white bg-white dark:bg-black text-black dark:text-white flex items-center justify-between gap-3 text-left transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-900",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block text-xs font-semibold",
											children: "Smooth animations"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block text-[10px] leading-snug opacity-75",
											children: einkSmoothMotion ? "Fluid scrolling & transitions for phones and tablets" : "Reduced motion to prevent ghosting on real E-Ink screens"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										className: `shrink-0 px-2 py-0.5 rounded border text-[10px] font-bold tracking-wide ${einkSmoothMotion ? "bg-black text-white border-black dark:bg-white dark:text-black dark:border-white" : "bg-white text-black border-black dark:bg-black dark:text-white dark:border-white"}`,
										children: einkSmoothMotion ? "ON" : "OFF"
									})]
								}),
								isMobileOrTablet && onChangeMd3ColorPreset && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "pt-3 space-y-2",
									"data-testid": "md3-theme-section",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-200",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Palette, {
												className: "w-3.5 h-3.5 vade-md3-accent",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Material 3 Color Theme" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[11px] text-slate-500 dark:text-slate-400",
											children: nativeDynamicPalette?.supported ? "Material You ready" : "Mobile & Tablet"
										})]
									}), isAnyEinkTheme(displayTheme) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "rounded-xl border border-black dark:border-white px-3 py-2 text-[11px] leading-snug text-black dark:text-white",
										children: "Color palettes pause automatically in E-Ink mode to preserve crisp monochrome contrast."
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										role: "radiogroup",
										"aria-label": "Material Design 3 color theme",
										"data-testid": "md3-preset-grid",
										className: "grid grid-cols-2 gap-2",
										children: MD3_COLOR_PRESETS.map((preset) => {
											const active = md3ColorPreset === preset.id;
											const swatch = getMd3PresetPreviewSwatch(preset.id, displayTheme === "dark", nativeDynamicPalette);
											const subtitle = preset.id === "system" ? nativeDynamicPalette?.supported ? "Matches wallpaper" : "Default teal fallback" : preset.description;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												role: "radio",
												"aria-checked": active,
												"data-testid": `md3-preset-${preset.id}`,
												onClick: () => onChangeMd3ColorPreset(preset.id),
												style: active ? {
													borderColor: swatch.primary,
													backgroundColor: `${swatch.container}55`
												} : void 0,
												className: `min-h-[48px] px-3 py-2 rounded-2xl border text-left flex items-center gap-2.5 transition-colors ${active ? "text-slate-950 dark:text-white font-semibold" : "border-[var(--vade-border)] bg-white/80 dark:bg-[#10151B] text-slate-700 dark:text-slate-200 hover:bg-[var(--vade-surface-hover)]"}`,
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													"aria-hidden": "true",
													className: "w-7 h-7 rounded-full shrink-0 border border-black/10 dark:border-white/15 flex items-center justify-center relative overflow-hidden",
													style: { backgroundColor: swatch.container },
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "w-3.5 h-3.5 rounded-full flex items-center justify-center",
														style: { backgroundColor: swatch.primary },
														children: active && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
															className: "w-2.5 h-2.5 text-white dark:text-black stroke-[3]",
															"aria-hidden": "true"
														})
													})
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "min-w-0",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "block text-xs font-semibold truncate",
														children: preset.label
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "block text-[10px] opacity-75 truncate",
														children: subtitle
													})]
												})]
											}, preset.id);
										})
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							"aria-labelledby": "pref-ergonomics-heading",
							className: "pt-5 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									id: "pref-ergonomics-heading",
									className: "text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
									children: "Reading Ergonomics"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1.5 font-medium",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Type, {
												className: "w-3.5 h-3.5 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "UI Comfort Size" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-mono-num text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
											children: [UI_TEXT_SCALE_OPTIONS.find((o) => o.id === uiTextScale)?.percent ?? 100, "%"]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										role: "radiogroup",
										"aria-label": "Interface text size",
										"data-testid": "ui-scale-switcher",
										className: "vade-segmented-track grid grid-cols-3 gap-1",
										children: UI_TEXT_SCALE_OPTIONS.map((opt) => {
											const active = uiTextScale === opt.id;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												role: "radio",
												"aria-checked": active,
												"data-testid": `ui-scale-${opt.id}`,
												onClick: () => onChangeUiTextScale(opt.id),
												className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${active ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white eink:hover:text-black eink-dark:hover:text-white"}`,
												children: opt.label
											}, opt.id);
										})
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1.5 font-medium",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hand, {
												className: "w-3.5 h-3.5 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Reader Thumb Dock" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
											children: "Mirrors bottom tools"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										role: "radiogroup",
										"aria-label": "Reader thumb dock handedness",
										"data-testid": "reader-handedness-switcher",
										className: "vade-segmented-track grid grid-cols-2 gap-1",
										children: [{
											id: "right",
											label: "Right-Handed"
										}, {
											id: "left",
											label: "Left-Handed"
										}].map((opt) => {
											const active = readerHandedness === opt.id;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												role: "radio",
												"aria-checked": active,
												"data-testid": `reader-handedness-${opt.id}`,
												onClick: () => onChangeReaderHandedness(opt.id),
												className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${active ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white eink:hover:text-black eink-dark:hover:text-white"}`,
												children: opt.label
											}, opt.id);
										})
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							"aria-labelledby": "pref-data-heading",
							className: "pt-5 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white space-y-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									id: "pref-data-heading",
									className: "text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
									children: "Offline Data & Search"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "pref-open-backup-btn",
									onClick: () => {
										onClose();
										onOpenBackup();
									},
									className: "w-full min-h-[48px] px-3.5 py-2.5 rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black hover:bg-[var(--vade-surface-hover)] flex items-center justify-between gap-3 text-left transition-colors",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex items-center gap-2.5 min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Database, {
											className: "w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "block text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate",
												children: "Backup & Restore"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "block text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
												children: "Export notes, highlights, flashcards & scheduled backups"
											})]
										})]
									}), autoBackupDue && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] font-semibold text-amber-700 dark:text-amber-400 eink:text-black eink-dark:text-white shrink-0",
										children: "Due"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "pref-open-health-btn",
									onClick: () => {
										onClose();
										onOpenStorageHealth();
									},
									className: "w-full min-h-[46px] px-3.5 py-2 rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black hover:bg-[var(--vade-surface-hover)] flex items-center gap-2.5 text-left transition-colors",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
										className: "w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate",
											children: "Search Index & Storage"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
											children: "Full-text indexing, PDF relinking & local storage cleanup"
										})]
									})]
								}),
								onOpenSetup && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "pref-open-setup-btn",
									onClick: () => {
										onClose();
										onOpenSetup();
									},
									className: "w-full min-h-[46px] px-3.5 py-2 rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black hover:bg-[var(--vade-surface-hover)] flex items-center gap-2.5 text-left transition-colors",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderOpen, {
										className: "w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate",
											children: "Setup & Folder Permissions"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
											children: "Persistent storage, textbook folder, alerts & initial restore"
										})]
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							"aria-labelledby": "pref-voice-heading",
							className: "pt-5 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
										id: "pref-voice-heading",
										className: "inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {
											className: "w-3.5 h-3.5 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Voice & Read Aloud" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										"data-testid": "pref-voice-preview-btn",
										onClick: () => {
											if (isPreviewingVoice) {
												previewNonceRef.current += 1;
												previewSessionRef.current?.stop();
												previewSessionRef.current = null;
												stopAllActiveVadeSpeech();
												setIsPreviewingVoice(false);
												return;
											}
											previewNonceRef.current += 1;
											const runNonce = previewNonceRef.current;
											previewSessionRef.current?.stop();
											setSpeechPreviewError(null);
											const sampleText = newRulePattern.trim() && newRuleSpoken.trim() ? `${newRulePattern.trim()}. Administer 0.5–1.5 mcg/kg/min IV q4h PRN.` : "Start norepinephrine at 0.5–1.5 mcg/kg/min IV q4h for refractory septic shock.";
											setIsPreviewingVoice(true);
											previewSessionRef.current = speakClinicalPassage({
												text: sampleText,
												prefs: activeSpeechPrefs,
												mediaContext: {
													title: "Vade Voice Preview",
													subtitle: "On-Device Medical Voice"
												},
												onSpeechUnavailable: (info) => {
													if (previewNonceRef.current !== runNonce) return;
													setSpeechPreviewError(info.message);
													setIsPreviewingVoice(false);
												},
												onComplete: () => {
													if (previewNonceRef.current !== runNonce) return;
													previewSessionRef.current = null;
													setIsPreviewingVoice(false);
													getNeuralAudioCacheStats().then(setAudioCacheStats);
												}
											});
										},
										className: "vade-btn-secondary !min-h-[32px] !px-3 !py-1 text-[11px] font-semibold text-[var(--vade-accent-text)]",
										children: [isPreviewingVoice ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, {
											className: "w-3 h-3 shrink-0",
											"aria-hidden": "true"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {
											className: "w-3 h-3 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isPreviewingVoice ? "Stop Preview" : "Test Voice" })]
									})]
								}),
								(speechCaps?.needsTtsSetup || speechPreviewError) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									role: "alert",
									"data-testid": "android-tts-setup-banner",
									className: "rounded-xl border border-amber-300 dark:border-amber-700/70 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-amber-50/80 dark:bg-amber-950/30 eink:bg-white eink-dark:bg-black p-3 space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-medium text-amber-950 dark:text-amber-100 eink:text-black eink-dark:text-white",
										children: speechPreviewError || (speechCaps?.errorReason === "missing_engine" ? "No Android text-to-speech engine was detected on this device." : speechCaps?.errorReason === "missing_voice_data" ? "No usable speech voice pack is installed on this device yet." : "On-device speech synthesis needs system TTS setup.")
									}), speechCaps?.platform === "android" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											"data-testid": "open-android-tts-settings-btn",
											onClick: () => {
												openAndroidTtsSettings();
											},
											className: "vade-btn-primary text-xs",
											children: "Open Android TTS Settings"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											"data-testid": "refresh-android-tts-btn",
											onClick: () => {
												setSpeechPreviewError(null);
												refreshDeviceSpeechCapabilities();
											},
											className: "vade-btn-secondary text-xs",
											children: "Refresh"
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-medium",
											children: "Voice Engine"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
											children: activeSpeechPrefs.voiceProvider === "neural" ? "Studio Neural + Offline Memory" : "Offline Device Engine"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										role: "radiogroup",
										"aria-label": "Speech voice source",
										"data-testid": "speech-voice-provider-selector",
										className: "vade-segmented-track grid grid-cols-2 gap-1",
										children: [{
											id: "device",
											label: "On-Device (Offline)"
										}, {
											id: "neural",
											label: "Studio Neural"
										}].map((opt) => {
											const active = activeSpeechPrefs.voiceProvider === opt.id;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												role: "radio",
												"aria-checked": active,
												"data-testid": `speech-provider-${opt.id}`,
												onClick: () => updateSpeechPrefs((prev) => ({
													...prev,
													voiceProvider: opt.id
												})),
												className: `min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${active ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white"}`,
												children: opt.label
											}, opt.id);
										})
									})]
								}),
								activeSpeechPrefs.voiceProvider === "neural" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									"data-testid": "neural-voice-panel",
									className: "rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-3 space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white",
												children: "Neural Narrator Voice"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												role: "radiogroup",
												"aria-label": "Neural narrator voice persona",
												className: "grid grid-cols-1 sm:grid-cols-2 gap-1.5",
												children: NEURAL_VOICE_OPTIONS.map((voiceOpt) => {
													const selected = activeSpeechPrefs.neuralVoice === voiceOpt.id;
													return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														role: "radio",
														"aria-checked": selected,
														"data-testid": `neural-voice-${voiceOpt.id}`,
														onClick: () => updateSpeechPrefs((prev) => ({
															...prev,
															neuralVoice: voiceOpt.id
														})),
														className: `min-h-[44px] px-3 py-2 rounded-lg border text-left transition-colors ${selected ? "border-[var(--vade-accent)] bg-[var(--vade-accent-tint)] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white" : "border-[var(--vade-border)] eink:border-black eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black hover:bg-[var(--vade-surface-hover)]"}`,
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: `block text-xs font-semibold ${selected ? "text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black" : "text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"}`,
															children: voiceOpt.label
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: `block text-[11px] leading-snug ${selected ? "text-[var(--vade-accent-text)]/85 eink:text-white/90 eink-dark:text-black/80" : "text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300"}`,
															children: voiceOpt.tone
														})]
													}, voiceOpt.id);
												})
											})]
										}),
										neuralConfigured === false && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											role: "status",
											"data-testid": "neural-voice-offline-note",
											className: "rounded-lg border border-amber-300 dark:border-amber-700/70 eink:border-black eink-dark:border-white bg-amber-50/70 dark:bg-amber-950/30 eink:bg-white eink-dark:bg-black px-3 py-2 text-[11px] text-amber-950 dark:text-amber-100 eink:text-black eink-dark:text-white leading-relaxed",
											children: "Studio Neural synthesis requires an active server connection. Cached paragraphs replay offline; uncached text automatically uses your On-Device voice."
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[var(--vade-border-subtle)] eink:border-black/25 eink-dark:border-white/25",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[11px] font-semibold text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white",
													children: "Paragraph Audio Memory"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
													children: audioCacheStats ? `${audioCacheStats.count} cached ${audioCacheStats.count === 1 ? "clip" : "clips"} · ${audioCacheStats.totalBytes >= 1048576 ? `${(audioCacheStats.totalBytes / 1048576).toFixed(1)} MB` : `${Math.round(audioCacheStats.totalBytes / 1024)} KB`}` : "Checking cached clips…"
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												"data-testid": "clear-neural-audio-cache-btn",
												disabled: clearingAudioCache || !audioCacheStats || audioCacheStats.count === 0,
												onClick: async () => {
													setClearingAudioCache(true);
													try {
														await clearNeuralAudioCache();
														const nextStats = await getNeuralAudioCacheStats();
														setAudioCacheStats(nextStats);
													} finally {
														setClearingAudioCache(false);
													}
												},
												className: "vade-btn-secondary !min-h-[32px] !px-3 !py-1 text-[11px] font-semibold disabled:opacity-45",
												children: clearingAudioCache ? "Clearing…" : "Clear Audio Cache"
											})]
										})
									]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-3 space-y-2.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex items-start justify-between gap-2",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white",
													children: "System Speech Engine & Voice"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 leading-relaxed",
													children: ["Choose your preferred TTS engine and voice pack in your device's system settings.", speechCaps && !loadingSpeechCaps && speechCaps.activeLocale ? ` Active locale: ${speechCaps.activeLocale}.` : ""]
												})]
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											"data-testid": "open-system-tts-settings-btn",
											onClick: async () => {
												setSpeechPreviewError(null);
												setSystemTtsNote(null);
												if (activeSpeechPrefs.voiceId !== null || activeSpeechPrefs.androidEnginePackage !== null) updateSpeechPrefs((prev) => ({
													...prev,
													voiceId: null,
													androidEnginePackage: null
												}));
												if (!await openAndroidTtsSettings()) setSystemTtsNote("This browser cannot open OS settings directly. Choose your default voice in your device Accessibility or Text-to-Speech settings.");
											},
											className: "vade-btn-secondary w-full !min-h-[38px] text-xs font-semibold text-[var(--vade-accent-text)]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, {
												className: "w-3.5 h-3.5 shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open System TTS Settings" })]
										}),
										systemTtsNote && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											role: "status",
											className: "text-[11px] text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-200 leading-relaxed",
											children: systemTtsNote
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-medium",
											children: "Default Read Speed"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													"aria-label": "Decrease default speed by 0.05x",
													disabled: activeSpeechPrefs.rate <= MIN_SPEECH_RATE + .005,
													onClick: () => updateSpeechPrefs((prev) => ({
														...prev,
														rate: adjustSpeechRate(prev.rate, -SPEECH_RATE_FINE_STEP)
													})),
													className: "relative before:content-[''] before:absolute before:-inset-1.5 min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg border border-[var(--vade-border)] eink:border-black eink-dark:border-white font-mono-num text-[11px] font-semibold disabled:opacity-35 hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15",
													children: "−"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-mono-num tabular-nums text-[11px] min-w-[44px] text-center font-semibold",
													children: formatSpeechRate(activeSpeechPrefs.rate)
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													"aria-label": "Increase default speed by 0.05x",
													disabled: activeSpeechPrefs.rate >= MAX_SPEECH_RATE - .005,
													onClick: () => updateSpeechPrefs((prev) => ({
														...prev,
														rate: adjustSpeechRate(prev.rate, SPEECH_RATE_FINE_STEP)
													})),
													className: "relative before:content-[''] before:absolute before:-inset-1.5 min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg border border-[var(--vade-border)] eink:border-black eink-dark:border-white font-mono-num text-[11px] font-semibold disabled:opacity-35 hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15",
													children: "+"
												})
											]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										role: "radiogroup",
										"aria-label": "Read aloud playback speed",
										className: "vade-segmented-track grid grid-cols-6 gap-1",
										children: SPEECH_RATE_OPTIONS.map((rate) => {
											const active = Math.abs(activeSpeechPrefs.rate - rate) < .025;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												role: "radio",
												"aria-checked": active,
												onClick: () => updateSpeechPrefs((prev) => ({
													...prev,
													rate
												})),
												className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] min-w-0 px-0.5 sm:px-1.5 py-1 rounded-lg font-mono-num text-[11px] font-semibold transition-colors ${active ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white eink:hover:text-black eink-dark:hover:text-white"}`,
												children: [rate, "×"]
											}, rate);
										})
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-medium",
											children: "Voice Pitch"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-mono-num text-[11px]",
											children: activeSpeechPrefs.pitch.toFixed(2)
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										role: "radiogroup",
										"aria-label": "Read aloud voice pitch",
										"data-testid": "speech-pitch-selector",
										className: "vade-segmented-track grid grid-cols-6 gap-1",
										children: SPEECH_PITCH_OPTIONS.map((pitch) => {
											const active = Math.abs(activeSpeechPrefs.pitch - pitch) < .03;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												role: "radio",
												"aria-checked": active,
												"data-testid": `speech-pitch-${pitch}`,
												onClick: () => updateSpeechPrefs((prev) => ({
													...prev,
													pitch
												})),
												className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] min-w-0 px-0.5 sm:px-1.5 py-1 rounded-lg font-mono-num text-[11px] font-semibold transition-colors ${active ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white eink:hover:text-black eink-dark:hover:text-white"}`,
												children: pitch === 1 ? "1.0" : pitch
											}, pitch);
										})
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-medium",
												children: "Tables & Figures in Read Aloud"
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											role: "radiogroup",
											"aria-label": "How read aloud handles tables and figures",
											"data-testid": "speech-table-figure-mode-selector",
											className: "vade-segmented-track grid grid-cols-3 gap-1",
											children: [
												{
													id: "summary",
													label: "Summary Cue"
												},
												{
													id: "skip",
													label: "Skip"
												},
												{
													id: "read",
													label: "Read All"
												}
											].map((modeOpt) => {
												const active = activeSpeechPrefs.tableFigureMode === modeOpt.id;
												return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													role: "radio",
													"aria-checked": active,
													"data-testid": `speech-table-mode-${modeOpt.id}`,
													onClick: () => updateSpeechPrefs((prev) => ({
														...prev,
														tableFigureMode: modeOpt.id
													})),
													className: `min-h-[34px] px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors ${active ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white"}`,
													children: modeOpt.label
												}, modeOpt.id);
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
											children: activeSpeechPrefs.tableFigureMode === "summary" ? "Announces table titles and continues seamlessly with the main prose." : activeSpeechPrefs.tableFigureMode === "skip" ? "Skips dense comparison tables and figure captions during hands-free listening." : "Reads every cell and figure caption sequentially."
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-medium",
												children: "Word Highlight Style (Follow & Listen)"
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											role: "radiogroup",
											"aria-label": "Follow and Listen word highlight style",
											"data-testid": "speech-highlight-style-selector",
											className: "vade-segmented-track grid grid-cols-3 gap-1",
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
													label: "High Contrast"
												}
											].map((styleOpt) => {
												const active = activeSpeechPrefs.wordHighlightStyle === styleOpt.id;
												return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													role: "radio",
													"aria-checked": active,
													"data-testid": `speech-highlight-style-${styleOpt.id}`,
													onClick: () => updateSpeechPrefs((prev) => ({
														...prev,
														wordHighlightStyle: styleOpt.id
													})),
													className: `min-h-[34px] px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors ${active ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white"}`,
													children: styleOpt.label
												}, styleOpt.id);
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
											children: activeSpeechPrefs.wordHighlightStyle === "pill" ? "Smooth gliding translucent marker pill without fuzzy halo blur." : activeSpeechPrefs.wordHighlightStyle === "underline" ? "Crisp gliding accent bar beneath the active word — leaves textbook highlights unobstructed." : "Solid high-contrast badge designed for bright daylight and E-Ink screens."
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-2",
									children: [
										{
											key: "cleanNarration",
											label: "Clean narration (skip citations & refs)",
											sub: "Keeps [14], (Smith et al., 2021), & (see Fig. X) visible while skipping them aloud"
										},
										{
											key: "naturalPauses",
											label: "Natural section & heading cadence",
											sub: "Adds breath pauses after paragraphs, callouts, lists & subtle lift on headings"
										},
										{
											key: "sentenceTrack",
											label: "Dual-layer sentence track",
											sub: "Shows a soft ribbon across the active sentence in PDF and Reflow views"
										},
										{
											key: "spotlightMode",
											label: "Visual spotlight (dim inactive blocks)",
											sub: "Softly fades surrounding paragraphs while Follow & Listen highlights the active sentence"
										},
										{
											key: "expandClinicalNotation",
											label: "Expand clinical abbreviations & dosing",
											sub: "Reads mcg/kg/min, q4h, 0.5–1.5, and labs naturally"
										},
										{
											key: "autoAdvancePages",
											label: "Auto-advance textbook pages",
											sub: "Turns pages cleanly during hands-free listening"
										},
										{
											key: "autoReadReviewCards",
											label: "Auto-read Spaced Recall prompts",
											sub: "Speaks front prompt when a flashcard appears (clozes stay hidden)"
										}
									].map((item) => {
										const enabled = activeSpeechPrefs[item.key];
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											role: "switch",
											"aria-checked": enabled,
											"data-testid": `speech-toggle-${item.key}`,
											onClick: () => updateSpeechPrefs((prev) => ({
												...prev,
												[item.key]: !prev[item.key]
											})),
											className: "w-full min-h-[46px] px-3.5 py-2 rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black hover:bg-[var(--vade-surface-hover)] flex items-center justify-between gap-3 text-left transition-colors",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "block text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white",
													children: item.label
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "block text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
													children: item.sub
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												"aria-hidden": "true",
												className: `shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${enabled ? "bg-[var(--vade-accent)] eink:bg-black eink-dark:bg-white text-[var(--vade-on-accent)] eink:text-white eink-dark:text-black" : "bg-[var(--vade-surface-elevated)] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#2B3542] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
												children: enabled ? "On" : "Off"
											})]
										}, item.key);
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "pt-2 space-y-2.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
											className: "text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
											children: "Custom Pronunciation Dictionary"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
											children: "Teach Vade institution-specific acronyms, trials, or drug names. Synced inside workspace backups."
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-3 space-y-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "grid grid-cols-1 sm:grid-cols-2 gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														type: "text",
														value: newRulePattern,
														onChange: (e) => {
															setNewRulePattern(e.target.value);
															setRuleError("");
														},
														placeholder: "Written term (e.g. ROTEM)",
														"aria-label": "Written clinical term",
														"data-testid": "custom-pron-pattern-input",
														className: "min-h-[36px] rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black px-3 text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white focus:outline-hidden"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														type: "text",
														...PROSE_IME_PROPS,
														value: newRuleSpoken,
														onChange: (e) => {
															setNewRuleSpoken(e.target.value);
															setRuleError("");
														},
														placeholder: "Spoken as (e.g. row-tem)",
														"aria-label": "Spoken pronunciation",
														"data-testid": "custom-pron-spoken-input",
														className: "min-h-[36px] rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black px-3 text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white focus:outline-hidden"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex flex-wrap items-center justify-between gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => setNewRuleMatchCase((v) => !v),
														"aria-pressed": newRuleMatchCase,
														className: "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] px-3 py-1 rounded-lg border border-[var(--vade-border)] eink:border-black eink-dark:border-white text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
														children: newRuleMatchCase ? "Case-sensitive: On" : "Case-sensitive: Off"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center gap-1.5",
														children: [newRulePattern.trim() && newRuleSpoken.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															onClick: () => {
																previewNonceRef.current += 1;
																const runNonce = previewNonceRef.current;
																previewSessionRef.current?.stop();
																const tempRule = {
																	id: "preview",
																	pattern: newRulePattern.trim(),
																	spoken: newRuleSpoken.trim(),
																	matchCase: newRuleMatchCase,
																	wholeWord: true
																};
																const normalized = normalizeClinicalTextForSpeech(newRulePattern.trim(), {
																	expandClinicalNotation: activeSpeechPrefs.expandClinicalNotation,
																	customRules: [tempRule, ...activeSpeechPrefs.customPronunciations]
																});
																setIsPreviewingVoice(true);
																previewSessionRef.current = speakClinicalPassage({
																	text: normalized || newRuleSpoken.trim(),
																	prefs: {
																		...activeSpeechPrefs,
																		customPronunciations: [tempRule, ...activeSpeechPrefs.customPronunciations]
																	},
																	onComplete: () => {
																		if (previewNonceRef.current !== runNonce) return;
																		previewSessionRef.current = null;
																		setIsPreviewingVoice(false);
																	}
																});
															},
															className: "vade-btn-secondary !min-h-[32px] !px-3 !py-1 text-[11px] font-semibold",
															children: "Hear"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
															type: "button",
															"data-testid": "custom-pron-add-btn",
															onClick: () => {
																const pattern = newRulePattern.trim();
																const spoken = newRuleSpoken.trim();
																if (!pattern || !spoken) {
																	setRuleError("Enter both a written term and how it should sound.");
																	return;
																}
																const id = `pron_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
																updateSpeechPrefs((prev) => ({
																	...prev,
																	customPronunciations: [{
																		id,
																		pattern,
																		spoken,
																		matchCase: newRuleMatchCase,
																		wholeWord: true
																	}, ...prev.customPronunciations.filter((r) => !((newRuleMatchCase ? r.pattern : r.pattern.toLowerCase()) === (newRuleMatchCase ? pattern : pattern.toLowerCase())))]
																}));
																setNewRulePattern("");
																setNewRuleSpoken("");
																setRuleError("");
															},
															className: "vade-btn-primary !min-h-[32px] !px-3 !py-1 text-[11px]",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
																className: "w-3.5 h-3.5 shrink-0",
																"aria-hidden": "true"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Add Rule" })]
														})]
													})]
												}),
												ruleError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[11px] font-medium text-rose-600 dark:text-rose-400 eink:text-black eink-dark:text-white",
													children: ruleError
												})
											]
										}),
										activeSpeechPrefs.customPronunciations.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "divide-y divide-[var(--vade-border-subtle)] eink:divide-black eink-dark:divide-white rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white overflow-hidden",
											children: activeSpeechPrefs.customPronunciations.map((rule) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "px-3 py-2 bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black flex items-center justify-between gap-2 text-xs",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "min-w-0",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white break-all",
															children: rule.pattern
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "mx-1.5 text-slate-400 dark:text-slate-500 eink:text-black eink-dark:text-white",
															"aria-hidden": "true",
															children: "→"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-200 break-words",
															children: rule.spoken
														})
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													"aria-label": `Remove pronunciation rule for ${rule.pattern}`,
													onClick: () => updateSpeechPrefs((prev) => ({
														...prev,
														customPronunciations: prev.customPronunciations.filter((item) => item.id !== rule.id)
													})),
													className: "vade-icon-btn !w-8 !h-8 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 shrink-0",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
														className: "w-3.5 h-3.5",
														"aria-hidden": "true"
													})
												})]
											}, rule.id))
										})
									]
								})
							]
						})
					]
				})
			]
		})
	});
};
export { WorkspacePreferencesDrawer };
