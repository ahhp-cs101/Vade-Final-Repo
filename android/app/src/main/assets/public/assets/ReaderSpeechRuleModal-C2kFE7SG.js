import { r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { i as require_react, t as require_jsx_runtime } from "./react-vendor-EPqYEHRJ.js";
import { B as Plus, S as Square, f as Trash2, mn as Check, o as Volume2, r as X, wn as AudioLines } from "./ui-vendor-CY2dek4P.js";
import { t as useBackHandler } from "./backNavigation-Dy65qZnq.js";
import { t as useDialogFocus } from "./focusManagement-CwK6rY44.js";
import { n as useScrollLock } from "./scrollLock-DQ9Cnjho.js";
import { i as speakClinicalPassage, p as normalizeClinicalTextForSpeech } from "./hybridSpeechEngine-CdmGEDI6.js";
import { n as useKeyboardViewport, t as PROSE_IME_PROPS } from "./keyboardViewport-CfAlrmqE.js";
// src/components/reader/ReaderSpeechRuleModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var ReaderSpeechRuleModal = ({ open, initialPattern, speechPrefs, bookTitle, bookAbbreviations, bookAbbreviationCount = 0, onOpenBookAbbreviations, onSaveRule, onDeleteRule, onClose }) => {
	const modalRef = (0, import_react.useRef)(null);
	const patternInputRef = (0, import_react.useRef)(null);
	const spokenInputRef = (0, import_react.useRef)(null);
	const previewSessionRef = (0, import_react.useRef)(null);
	const previewNonceRef = (0, import_react.useRef)(0);
	const [pattern, setPattern] = (0, import_react.useState)("");
	const [spoken, setSpoken] = (0, import_react.useState)("");
	const [matchCase, setMatchCase] = (0, import_react.useState)(true);
	const [wholeWord, setWholeWord] = (0, import_react.useState)(true);
	const [errorMsg, setErrorMsg] = (0, import_react.useState)("");
	const [isPreviewing, setIsPreviewing] = (0, import_react.useState)(false);
	useScrollLock(open);
	useDialogFocus(open, { containerRef: modalRef });
	const { isCompactLandscape, isKeyboardOpen, bottomInset } = useKeyboardViewport();
	useBackHandler(() => {
		if (open) {
			onClose();
			return true;
		}
		return false;
	}, open, { dismissOnEscape: true });
	(0, import_react.useEffect)(() => {
		if (!open) {
			previewNonceRef.current += 1;
			previewSessionRef.current?.stop();
			previewSessionRef.current = null;
			setIsPreviewing(false);
			return;
		}
		const cleanedInit = initialPattern.replace(/\s+/g, " ").trim().slice(0, 80);
		const existing = cleanedInit ? speechPrefs.customPronunciations.find((r) => r.matchCase ? r.pattern === cleanedInit : r.pattern.toLowerCase() === cleanedInit.toLowerCase()) : void 0;
		setPattern(cleanedInit);
		setSpoken(existing?.spoken ?? "");
		setMatchCase(existing?.matchCase ?? true);
		setWholeWord(existing?.wholeWord ?? true);
		setErrorMsg("");
		window.setTimeout(() => {
			if (cleanedInit) spokenInputRef.current?.focus();
			else patternInputRef.current?.focus();
		}, 35);
	}, [
		open,
		initialPattern,
		speechPrefs.customPronunciations
	]);
	(0, import_react.useEffect)(() => {
		return () => {
			previewNonceRef.current += 1;
			previewSessionRef.current?.stop();
			previewSessionRef.current = null;
		};
	}, []);
	if (!open) return null;
	const handleTogglePreview = () => {
		if (isPreviewing) {
			previewNonceRef.current += 1;
			previewSessionRef.current?.stop();
			previewSessionRef.current = null;
			setIsPreviewing(false);
			return;
		}
		const cleanPattern = pattern.trim();
		const cleanSpoken = spoken.trim();
		if (!cleanSpoken && !cleanPattern) {
			setErrorMsg("Enter a written term and how it should sound first.");
			return;
		}
		const tempRule = {
			id: "preview",
			pattern: cleanPattern || cleanSpoken,
			spoken: cleanSpoken || cleanPattern,
			matchCase,
			wholeWord
		};
		const previewInput = cleanPattern || cleanSpoken;
		const mergedRules = [tempRule, ...speechPrefs.customPronunciations];
		const spokenSample = normalizeClinicalTextForSpeech(previewInput, {
			expandClinicalNotation: speechPrefs.expandClinicalNotation,
			customRules: mergedRules,
			bookAbbreviations
		});
		previewNonceRef.current += 1;
		const nonce = previewNonceRef.current;
		previewSessionRef.current?.stop();
		setIsPreviewing(true);
		previewSessionRef.current = speakClinicalPassage({
			text: spokenSample || cleanSpoken || cleanPattern,
			prefs: {
				...speechPrefs,
				customPronunciations: mergedRules
			},
			bookAbbreviations,
			onSpeechUnavailable: (info) => {
				if (previewNonceRef.current !== nonce) return;
				previewSessionRef.current = null;
				setIsPreviewing(false);
				setErrorMsg(info.message);
			},
			onComplete: () => {
				if (previewNonceRef.current !== nonce) return;
				previewSessionRef.current = null;
				setIsPreviewing(false);
			}
		});
	};
	const handleSubmit = (e) => {
		e.preventDefault();
		const cleanPattern = pattern.trim().slice(0, 80);
		const cleanSpoken = spoken.trim().slice(0, 160);
		if (!cleanPattern || !cleanSpoken) {
			setErrorMsg("Enter both the written term and how it should sound.");
			return;
		}
		onSaveRule({
			pattern: cleanPattern,
			spoken: cleanSpoken,
			matchCase,
			wholeWord
		});
		onClose();
	};
	const hasSavedRules = speechPrefs.customPronunciations.length > 0;
	const useLandscapeSplit = isCompactLandscape && hasSavedRules;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "reader-speech-rule-title",
		"data-testid": "reader-speech-rule-modal",
		onClick: (e) => {
			if (e.target === e.currentTarget) onClose();
		},
		style: isKeyboardOpen && bottomInset > 0 ? { paddingBottom: `${bottomInset}px` } : void 0,
		className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4 overscroll-none vade-backdrop-in",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: modalRef,
			className: `w-full ${useLandscapeSplit ? "sm:max-w-2xl" : isCompactLandscape ? "sm:max-w-lg" : "sm:max-w-md"} vade-vv-modal-max-h flex flex-col rounded-t-3xl sm:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border-t sm:border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe vade-sheet-up sm:vade-modal-in`,
			children: [
				!isCompactLandscape && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "sm:hidden flex justify-center pt-2.5 pb-0.5",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700 eink:bg-black eink-dark:bg-white" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `${isCompactLandscape ? "px-4 py-2" : "px-5 py-3.5"} border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-between gap-3`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AudioLines, {
							className: "w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								id: "reader-speech-rule-title",
								className: "font-display text-base font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate",
								children: "Reading Pronunciation Rule"
							}), !isCompactLandscape && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
								children: "Applies immediately to Follow & Listen read-aloud"
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						"aria-label": "Close reading rule composer",
						className: "vade-icon-btn shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					"data-vade-scroll-container": "true",
					className: `flex-1 overflow-y-auto overscroll-contain ${isCompactLandscape ? "px-4 py-3" : "px-5 py-4"} ${useLandscapeSplit ? "grid grid-cols-12 gap-4 items-start" : "space-y-4"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleSubmit,
						className: `${useLandscapeSplit ? "col-span-7" : ""} space-y-3`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: isCompactLandscape ? "grid grid-cols-2 gap-2.5" : "space-y-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										htmlFor: "reader-rule-pattern",
										className: "block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
										children: "Written term in PDF"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										ref: patternInputRef,
										id: "reader-rule-pattern",
										"data-testid": "reader-rule-pattern-input",
										type: "text",
										autoCorrect: "off",
										autoCapitalize: "none",
										spellCheck: false,
										value: pattern,
										onChange: (e) => {
											setPattern(e.target.value);
											setErrorMsg("");
										},
										placeholder: "e.g. ROTEM, q.d., SpO2",
										className: "w-full min-h-[38px] rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black px-3 text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white focus:outline-hidden"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										htmlFor: "reader-rule-spoken",
										className: "block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
										children: "Read aloud as"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										ref: spokenInputRef,
										id: "reader-rule-spoken",
										"data-testid": "reader-rule-spoken-input",
										type: "text",
										...PROSE_IME_PROPS,
										value: spoken,
										onChange: (e) => {
											setSpoken(e.target.value);
											setErrorMsg("");
										},
										placeholder: "e.g. row-tem, once daily",
										className: "w-full min-h-[38px] rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black px-3 text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white focus:outline-hidden"
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"aria-pressed": matchCase,
									onClick: () => setMatchCase((v) => !v),
									className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] px-3 py-1 rounded-lg border text-[11px] font-medium transition-colors ${matchCase ? "border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white font-semibold" : "border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
									children: ["Match case: ", matchCase ? "On" : "Off"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"aria-pressed": wholeWord,
									onClick: () => setWholeWord((v) => !v),
									className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] px-3 py-1 rounded-lg border text-[11px] font-medium transition-colors ${wholeWord ? "border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink:border-black eink-dark:bg-white eink-dark:text-black eink-dark:border-white font-semibold" : "border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
									children: ["Whole word: ", wholeWord ? "On" : "Off"]
								})]
							}),
							errorMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								role: "alert",
								className: "text-[11px] font-medium text-rose-600 dark:text-rose-400 eink:text-black eink-dark:text-white",
								children: errorMsg
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-end gap-2 pt-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "reader-rule-hear-btn",
									onClick: handleTogglePreview,
									className: "vade-btn-secondary text-xs font-semibold",
									children: [isPreviewing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isPreviewing ? "Stop" : "Hear" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "submit",
									"data-testid": "reader-rule-save-btn",
									className: "vade-btn-primary text-xs",
									children: [pattern.trim() && spoken.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Save Rule" })]
								})]
							}),
							onOpenBookAbbreviations && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-2 border-t border-slate-200/70 dark:border-[#1E252D] eink:border-black eink-dark:border-white flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
									children: bookTitle ? `${bookTitle} dictionary` : "Per-book abbreviations"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "reader-open-book-abbrs-btn",
									onClick: () => {
										onClose();
										onOpenBookAbbreviations();
									},
									className: "vade-btn-secondary !min-h-[32px] !px-3 !py-1 text-[11px] font-semibold text-[var(--vade-accent-text)]",
									children: [
										"Book Abbreviations (",
										bookAbbreviationCount,
										")"
									]
								})]
							})
						]
					}), hasSavedRules && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `${useLandscapeSplit ? "col-span-5 pl-4 border-l border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white" : "pt-3 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white"} space-y-2 min-w-0`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white",
							children: [
								"Saved Rules (",
								speechPrefs.customPronunciations.length,
								")"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: `${useLandscapeSplit ? "max-h-52" : "max-h-44"} overflow-y-auto divide-y divide-[var(--vade-border-subtle)] eink:divide-black eink-dark:divide-white rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white`,
							children: speechPrefs.customPronunciations.map((rule) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "px-3 py-2 bg-white dark:bg-[#10151B] eink:bg-white eink-dark:bg-black flex items-center justify-between gap-2 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white break-all",
											children: rule.pattern
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "mx-1.5 text-slate-400",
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
									"aria-label": `Remove reading rule for ${rule.pattern}`,
									onClick: () => onDeleteRule(rule.id),
									className: "vade-icon-btn hover:text-rose-600 dark:hover:text-rose-400 shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
										className: "w-3.5 h-3.5",
										"aria-hidden": "true"
									})
								})]
							}, rule.id))
						})]
					})]
				})
			]
		})
	});
};
export { ReaderSpeechRuleModal };
