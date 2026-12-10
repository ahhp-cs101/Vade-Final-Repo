import { n as __toESM } from "./rolldown-runtime-C78Zp_UF.js";
import { i as require_react, t as require_jsx_runtime } from "./react-vendor-CWbqSnoh.js";
import { d as TriangleAlert, ft as Layers, in as Check, r as X } from "./ui-vendor-CDnfzs-w.js";
import { i as extractClozeCandidates, n as buildStructuredQaCard, o as normalizeMarkdownClozeText, r as detectSimilarExistingCards, s as selectDefaultClozeIds, t as buildClozeCard } from "./smartClozeEngine-C2xESI6J.js";
import { c as MarkdownRichText } from "./markdownEditActions-g_Mg3amE.js";
import { t as MarkdownFormatToolbar } from "./MarkdownFormatToolbar-CfzEoLLj.js";
import { t as useBackHandler } from "./backNavigation-DcH8YYhD.js";
import { t as useDialogFocus } from "./focusManagement-BWsW1hTO.js";
import { n as useScrollLock } from "./scrollLock-ebcE9Eb-.js";
import { n as useKeyboardViewport, t as PROSE_IME_PROPS } from "./keyboardViewport-CXW76ODj.js";
// src/components/SmartClozeComposerModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var SmartClozeComposerModal = ({ open, seed, existingCards, onClose, onSaveCard }) => {
	const [sourceText, setSourceText] = (0, import_react.useState)("");
	const [mode, setMode] = (0, import_react.useState)("cloze");
	const [selectedIds, setSelectedIds] = (0, import_react.useState)(() => /* @__PURE__ */ new Set());
	const [customFront, setCustomFront] = (0, import_react.useState)(null);
	const [customBack, setCustomBack] = (0, import_react.useState)(null);
	const [previewFront, setPreviewFront] = (0, import_react.useState)(false);
	const [previewBack, setPreviewBack] = (0, import_react.useState)(false);
	const [savedNotice, setSavedNotice] = (0, import_react.useState)(false);
	const dialogRef = (0, import_react.useRef)(null);
	const frontInputRef = (0, import_react.useRef)(null);
	const backInputRef = (0, import_react.useRef)(null);
	const closeTimerRef = (0, import_react.useRef)(null);
	const { isCompactLandscape, isKeyboardOpen, bottomInset } = useKeyboardViewport();
	(0, import_react.useEffect)(() => {
		return () => {
			if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
		};
	}, []);
	useScrollLock(open && Boolean(seed));
	useDialogFocus(open && Boolean(seed), { containerRef: dialogRef });
	useBackHandler(() => {
		if (open) {
			onClose();
			return true;
		}
		return false;
	}, open, { dismissOnEscape: true });
	(0, import_react.useEffect)(() => {
		if (!open || !seed) {
			if (closeTimerRef.current !== null) {
				window.clearTimeout(closeTimerRef.current);
				closeTimerRef.current = null;
			}
			return;
		}
		const clean = normalizeMarkdownClozeText(seed.sourceText);
		setSourceText(clean);
		setMode("cloze");
		setCustomFront(null);
		setCustomBack(null);
		setPreviewFront(false);
		setPreviewBack(false);
		setSavedNotice(false);
		const detected = extractClozeCandidates(clean);
		setSelectedIds(new Set(selectDefaultClozeIds(detected, 2)));
	}, [open, seed]);
	const candidates = (0, import_react.useMemo)(() => extractClozeCandidates(sourceText), [sourceText]);
	(0, import_react.useEffect)(() => {
		if (candidates.length === 0) return;
		setSelectedIds((prev) => {
			const valid = new Set(candidates.map((c) => c.id));
			const kept = Array.from(prev).filter((id) => valid.has(id));
			if (kept.length > 0) return new Set(kept);
			return new Set(selectDefaultClozeIds(candidates, 2));
		});
	}, [candidates]);
	const generated = (0, import_react.useMemo)(() => {
		if (mode === "cloze") return buildClozeCard(sourceText, candidates, selectedIds, seed?.noteContext, {
			topicTitle: seed?.topicTitle,
			contextBreadcrumb: seed?.contextBreadcrumb
		});
		return buildStructuredQaCard(sourceText, candidates, selectedIds, seed?.topicTitle);
	}, [
		mode,
		sourceText,
		candidates,
		selectedIds,
		seed?.noteContext,
		seed?.topicTitle,
		seed?.contextBreadcrumb
	]);
	const effectiveFront = customFront !== null ? customFront : generated.front;
	const effectiveBack = customBack !== null ? customBack : generated.back;
	const duplicateWarnings = (0, import_react.useMemo)(() => detectSimilarExistingCards(effectiveFront, effectiveBack, existingCards, .48, 2), [
		effectiveFront,
		effectiveBack,
		existingCards
	]);
	if (!open || !seed) return null;
	const toggleCandidate = (id) => {
		setCustomFront(null);
		setCustomBack(null);
		setSelectedIds((prev) => {
			const next = new Set(prev);
			if (next.has(id)) next.delete(id);
			else next.add(id);
			return next;
		});
	};
	const handleSave = () => {
		if (effectiveFront.trim().length < 4 || effectiveBack.trim().length < 2) return;
		onSaveCard({
			front: effectiveFront.trim(),
			back: effectiveBack.trim(),
			bookId: seed.bookId,
			bookTitle: seed.bookTitle,
			topicId: seed.topicId,
			topicTitle: seed.topicTitle,
			pageNumber: seed.pageNumber
		});
		setSavedNotice(true);
		if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
		closeTimerRef.current = window.setTimeout(() => {
			closeTimerRef.current = null;
			onClose();
		}, 320);
	};
	const contextPanel = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3 min-w-0",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "tablist",
				"aria-label": "Card format",
				className: "grid grid-cols-2 gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black eink:border eink:border-black eink-dark:border eink-dark:border-white",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					role: "tab",
					"aria-selected": mode === "cloze",
					"data-testid": "cloze-mode-cloze",
					onClick: () => {
						setMode("cloze");
						setCustomFront(null);
						setCustomBack(null);
					},
					className: `min-h-[40px] rounded-xl text-xs font-semibold transition-colors ${mode === "cloze" ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-slate-900 dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white"}`,
					children: "Cloze Deletion"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					role: "tab",
					"aria-selected": mode === "qa",
					"data-testid": "cloze-mode-qa",
					onClick: () => {
						setMode("qa");
						setCustomFront(null);
						setCustomBack(null);
					},
					className: `min-h-[40px] rounded-xl text-xs font-semibold transition-colors ${mode === "qa" ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-slate-900 dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white"}`,
					children: "Clinical Q&A"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
						children: "Tap clinical terms to test"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-mono-num text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300",
						children: [selectedIds.size, " selected"]
					})]
				}), candidates.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-1.5",
					"data-testid": "cloze-candidate-list",
					children: candidates.map((cand) => {
						const active = selectedIds.has(cand.id);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"aria-pressed": active,
							onClick: () => toggleCandidate(cand.id),
							className: `min-h-[40px] sm:min-h-[36px] px-2.5 py-1 rounded-xl text-xs font-medium transition-colors inline-flex items-center gap-1.5 ${active ? "bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black" : "border border-slate-200 dark:border-[#2A333E] eink:border eink:border-black eink-dark:border eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129]"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono-num",
								children: cand.text
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[10px] opacity-75",
								children: ["· ", cand.categoryLabel]
							})]
						}, cand.id);
					})
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300",
					children: "No doses, thresholds, or drugs detected automatically—edit the prompt below directly."
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-3 rounded-xl border border-slate-200/85 dark:border-[#232B35] eink:border eink:border-black eink-dark:border eink-dark:border-white bg-slate-50/60 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black space-y-1 min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-[11px] font-medium text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300",
					children: "Recall Preview (Before Reveal)"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					"data-testid": "cloze-front-preview",
					className: "text-xs sm:text-sm leading-relaxed text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white min-w-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownRichText, {
						text: effectiveFront,
						variant: "compact",
						clozeMode: mode === "cloze" ? "masked" : "none"
					})
				})]
			}),
			duplicateWarnings.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				"data-testid": "cloze-duplicate-warning",
				className: "p-3 rounded-xl border border-amber-300/90 dark:border-amber-700/60 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-amber-50/75 dark:bg-amber-950/25 eink:bg-white eink-dark:bg-black space-y-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5 text-xs font-semibold text-amber-900 dark:text-amber-300 eink:text-black eink-dark:text-white",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
						className: "w-3.5 h-3.5 shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Similar card already in your deck" })]
				}), duplicateWarnings.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-[11px] text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200 line-clamp-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-mono-num font-semibold",
							children: [w.overlapPercent, "% match:"]
						}),
						" ",
						w.card.front
					]
				}, w.card.id))]
			})
		]
	});
	const editFieldsPanel = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2.5 min-w-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-1.5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					htmlFor: "cloze-front-textarea",
					className: "block text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
					children: ["Front Prompt ", mode === "cloze" ? "(uses {{c1::answer}} syntax · Markdown & tables)" : "(Markdown & tables)"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownFormatToolbar, {
					textareaRef: frontInputRef,
					value: effectiveFront,
					onChange: (next) => setCustomFront(next),
					preview: previewFront,
					onTogglePreview: () => setPreviewFront((p) => !p),
					compact: true,
					testIdPrefix: "cloze-front-md"
				}),
				previewFront ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "min-h-[78px] p-2.5 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white",
					children: effectiveFront.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownRichText, {
						text: effectiveFront,
						variant: "compact",
						clozeMode: mode === "cloze" ? "masked" : "none"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-slate-400 dark:text-slate-500 eink:text-neutral-700 eink-dark:text-neutral-400 italic",
						children: "Nothing to preview yet."
					})
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					id: "cloze-front-textarea",
					ref: frontInputRef,
					...PROSE_IME_PROPS,
					rows: isCompactLandscape ? 3 : effectiveFront.includes("\n") ? 4 : 3,
					value: effectiveFront,
					onChange: (e) => setCustomFront(e.target.value),
					className: "w-full p-2.5 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white focus:outline-none focus:border-[#1E4D45]"
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-1.5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					htmlFor: "cloze-back-textarea",
					className: "block text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
					children: "Back Answer & Context (Markdown & tables)"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownFormatToolbar, {
					textareaRef: backInputRef,
					value: effectiveBack,
					onChange: (next) => setCustomBack(next),
					preview: previewBack,
					onTogglePreview: () => setPreviewBack((p) => !p),
					compact: true,
					testIdPrefix: "cloze-back-md"
				}),
				previewBack ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "min-h-[78px] p-2.5 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white",
					children: effectiveBack.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownRichText, {
						text: effectiveBack,
						variant: "compact",
						clozeMode: "plain"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-slate-400 dark:text-slate-500 eink:text-neutral-700 eink-dark:text-neutral-400 italic",
						children: "Nothing to preview yet."
					})
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					id: "cloze-back-textarea",
					ref: backInputRef,
					...PROSE_IME_PROPS,
					rows: isCompactLandscape ? 3 : effectiveBack.includes("\n") ? 4 : 3,
					value: effectiveBack,
					onChange: (e) => setCustomBack(e.target.value),
					className: "w-full p-2.5 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white focus:outline-none focus:border-[#1E4D45]"
				})
			]
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Smart Cloze Flashcard Composer",
		"data-testid": "smart-cloze-composer",
		onClick: (e) => {
			if (e.target === e.currentTarget) onClose();
		},
		style: isKeyboardOpen && bottomInset > 0 ? { paddingBottom: `${bottomInset}px` } : void 0,
		className: "fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs sm:p-3 overscroll-none vade-backdrop-in",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: dialogRef,
			className: `w-full ${isCompactLandscape ? "sm:max-w-4xl" : "sm:max-w-xl"} vade-vv-modal-max-h flex flex-col rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border-t sm:border border-slate-200 dark:border-[#26303B] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden vade-sheet-up sm:vade-modal-in`,
			children: [
				!isCompactLandscape && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "sm:hidden pt-2.5 pb-1 flex justify-center shrink-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700 eink:bg-black eink-dark:bg-white" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `px-4 sm:px-5 ${isCompactLandscape ? "py-2" : "pt-2.5 sm:pt-4 pb-3"} border-b border-slate-200 dark:border-[#232B35] eink:border-black eink-dark:border-white flex items-center justify-between gap-2 shrink-0`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex items-baseline gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-base sm:text-lg font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white truncate",
							children: "Flashcard Builder"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300 truncate font-mono-num",
							children: [
								seed.bookTitle,
								" · p. ",
								seed.pageNumber
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-label": "Close flashcard builder",
						onClick: onClose,
						className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					"data-vade-scroll-container": "true",
					className: `flex-1 min-h-0 overflow-y-auto overscroll-contain ${isCompactLandscape ? "px-4 py-3" : "px-4 sm:px-5 py-4 space-y-4"}`,
					children: isCompactLandscape ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-12 gap-3.5 items-start",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "col-span-5 min-w-0",
							children: contextPanel
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "col-span-7 min-w-0",
							children: editFieldsPanel
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [contextPanel, editFieldsPanel] })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `px-4 sm:px-5 ${isCompactLandscape ? "py-2" : "pt-3 pb-[calc(0.75rem+max(0px,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]"} border-t border-slate-200 dark:border-[#232B35] eink:border-black eink-dark:border-white flex items-center justify-end gap-2 bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black shrink-0`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						className: "min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
						children: "Cancel"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-testid": "cloze-save-btn",
						disabled: effectiveFront.trim().length < 4 || savedNotice,
						onClick: handleSave,
						className: "inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold disabled:opacity-45",
						children: savedNotice ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Saved" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Save Flashcard" })] })
					})]
				})
			]
		})
	});
};
export { SmartClozeComposerModal };
