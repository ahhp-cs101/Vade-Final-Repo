import { n as __toESM } from "./rolldown-runtime-C78Zp_UF.js";
import { i as require_react, t as require_jsx_runtime } from "./react-vendor-CWbqSnoh.js";
import { $ as Maximize2, At as FileText, B as PinOff, C as Sigma, Dt as FolderPlus, E as Search, F as Redo2, Gt as CodeXml, H as Pencil, I as Quote, It as Ellipsis, K as NotebookPen, L as Plus, Lt as Download, Nt as Eye, Ot as FolderOpen, R as Play, Vt as Copy, W as Pause, Xt as CircleCheck, Z as MessageSquareQuote, Zt as CircleAlert, _t as Heading2, b as Sparkles, c as Undo2, ct as ListChecks, f as Trash2, fn as Bold, ft as Layers, gn as ArrowUpRight, gt as Heading3, h as Table2, ht as Highlighter, in as Check, j as Ruler, lt as Link2, mn as AudioLines, o as Volume2, on as CalendarDays, ot as ListIndentIncrease, pt as Italic, r as X, rn as ChevronDown, rt as List, s as Upload, st as ListIndentDecrease, tn as ChevronRight, un as BookOpen, vt as Heading1, wt as Folder, x as SlidersHorizontal, y as Square, yn as ArrowLeft, yt as Hash, z as Pin } from "./ui-vendor-CDnfzs-w.js";
import { i as filterAndGroupNotebookEntries, n as HIGHLIGHT_SEMANTIC_META, r as exportNotebookToMarkdown, t as HIGHLIGHT_COLOR_LIST } from "./clinicalNotebook-CHk3MnRB.js";
import { a as isNativeAndroid, g as saveTextFileWithAndroidSafFallback } from "./nativeSafBridge-yTDSVMwr.js";
import { t as copyTextWithFallback } from "./clipboard-ZbRLLtnZ.js";
import { _ as resolveNoteLinkGraph, a as createVaultEntityId, c as exportStudyNotesCollectionToMarkdown, d as formatLocalDateIso, f as formatTextbookCitationMarkdown, g as normalizeNoteTitleKey, h as mergeTagsWithInlineContent, i as collectStudyNoteTagStats, l as filterStudyNotes, m as getFolderBreadcrumbPath, n as STUDY_NOTEBOOK_COLOR_META, o as ensureDailyStudyLogNote, r as buildFolderTree, s as exportStudyNoteToMarkdown, t as NOTEBOOK_COLOR_ORDER, u as formatHighlightSnippetForNote, v as toSafeMarkdownFileName } from "./studyNotesVault-DX45roJb.js";
import { a as pushEditHistory, c as MarkdownRichText, i as createEditHistory, n as canRedoEditHistory, o as redoEditHistory, r as canUndoEditHistory, s as undoEditHistory, t as applyMarkdownEditAction } from "./markdownEditActions-g_Mg3amE.js";
import { i as getNotebookViewSession, s as updateNotebookViewSession, t as attachWindowScrollPreservation } from "./viewSessionState-D1jde7Vf.js";
import { _ as resolveReadableWordRange, a as computePacerChunkDwellMs, c as findLastReadableChunkStartIndex, d as findNextSentenceStartWordIndex, g as loadWordPacerConfig, h as loadBionicConfig, s as findFirstReadableWordIndex, u as findNextReadableWordIndex, v as saveBionicConfig, y as saveWordPacerConfig } from "./bionicReading-BHPj6982.js";
import { a as loadReadingRulerConfig, n as ReaderFocusRuler, o as saveReadingRulerConfig, s as createPacerCursorStore, t as ReaderWordPacerDock } from "./ReaderWordPacerDock-DFuQjpBY.js";
import { a as startHybridSpeechSession, l as buildPageSpeechChunks, o as stopAllActiveVadeSpeech, r as openAndroidTtsSettings } from "./hybridSpeechEngine-DLr1eePv.js";
import { l as clampSpeechRate, m as saveSpeechPreferences, t as DEFAULT_SPEECH_PREFERENCES } from "./speechPreferences-Tyo4beRP.js";
import { t as useBackHandler } from "./backNavigation-DcH8YYhD.js";
import { n as useScrollLock } from "./scrollLock-ebcE9Eb-.js";
import { n as useKeyboardViewport, t as PROSE_IME_PROPS } from "./keyboardViewport-CXW76ODj.js";
import { d as toggleMarkdownChecklistLine, r as countStudyNoteWords, u as stripObsidianMarkdownForPreview } from "./markdownEngine-DOAIRfAS.js";
import { t as useDialogFocus } from "./focusManagement-BWsW1hTO.js";
// src/components/StudyNoteDockedToolbar.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var StudyNoteDockedToolbar = ({ canUndo, canRedo, onUndo, onRedo, onFormat, onInsertWikilink, onInsertBookCitation, onInsertHighlight, isKeyboardOpen = false, bottomInset = 0, dockedOnMobile = true }) => {
	const preventBlur = (e) => {
		e.preventDefault();
	};
	const iconBtnCls = "min-h-[44px] min-w-[44px] lg:min-h-[36px] lg:min-w-[36px] px-2 inline-flex items-center justify-center rounded-xl text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 active:scale-[0.97] transition-colors disabled:opacity-35 disabled:pointer-events-none shrink-0";
	const labelBtnCls = "min-h-[44px] lg:min-h-[36px] px-2.5 inline-flex items-center gap-1.5 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 active:scale-[0.97] transition-colors whitespace-nowrap shrink-0";
	const divider = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		"aria-hidden": "true",
		className: "h-5 w-px bg-slate-200 dark:bg-[#26303B] eink:bg-black/40 eink-dark:bg-white/40 mx-0.5 shrink-0"
	});
	const mobileBottomStyle = dockedOnMobile && bottomInset > 0 ? { bottom: `${bottomInset}px` } : void 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "toolbar",
		"aria-label": "Markdown formatting toolbar",
		"data-testid": "study-note-format-toolbar",
		style: mobileBottomStyle,
		className: dockedOnMobile ? `fixed left-0 right-0 bottom-0 z-40 lg:static lg:z-auto border-t border-slate-200/90 dark:border-[#232B35] eink:border-t-[1.5px] eink:border-black eink-dark:border-t-[1.5px] eink-dark:border-white lg:border lg:rounded-xl bg-white/98 dark:bg-[#11161C]/98 eink:bg-white eink-dark:bg-black backdrop-blur-md ${isKeyboardOpen ? "pb-1" : "pb-safe lg:pb-0"}` : "border border-slate-200/90 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white rounded-xl bg-white dark:bg-[#11161C] eink:bg-white eink-dark:bg-black",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-nowrap items-center gap-0.5 px-2 py-1 lg:px-2 lg:py-1.5 overflow-x-auto overscroll-x-contain vade-no-scrollbar",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"data-testid": "study-note-md-undo",
					disabled: !canUndo,
					onMouseDown: preventBlur,
					onClick: onUndo,
					"aria-label": "Undo edit",
					title: "Undo (Ctrl+Z)",
					className: iconBtnCls,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Undo2, {
						className: "w-4 h-4 shrink-0",
						"aria-hidden": "true"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"data-testid": "study-note-md-redo",
					disabled: !canRedo,
					onMouseDown: preventBlur,
					onClick: onRedo,
					"aria-label": "Redo edit",
					title: "Redo (Ctrl+Shift+Z)",
					className: iconBtnCls,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Redo2, {
						className: "w-4 h-4 shrink-0",
						"aria-hidden": "true"
					})
				}),
				divider,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"data-testid": "study-note-md-h1",
					onMouseDown: preventBlur,
					onClick: () => onFormat("h1"),
					"aria-label": "Heading 1",
					title: "Heading 1",
					className: iconBtnCls,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heading1, {
						className: "w-4 h-4 shrink-0",
						"aria-hidden": "true"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"data-testid": "study-note-md-h2",
					onMouseDown: preventBlur,
					onClick: () => onFormat("h2"),
					"aria-label": "Heading 2",
					title: "Heading 2",
					className: iconBtnCls,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heading2, {
						className: "w-4 h-4 shrink-0",
						"aria-hidden": "true"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"data-testid": "study-note-md-h3",
					onMouseDown: preventBlur,
					onClick: () => onFormat("h3"),
					"aria-label": "Heading 3",
					title: "Heading 3",
					className: iconBtnCls,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heading3, {
						className: "w-4 h-4 shrink-0",
						"aria-hidden": "true"
					})
				}),
				divider,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"data-testid": "study-note-md-bold",
					onMouseDown: preventBlur,
					onClick: () => onFormat("bold"),
					"aria-label": "Bold",
					title: "Bold (**text**)",
					className: iconBtnCls,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bold, {
						className: "w-4 h-4 shrink-0",
						"aria-hidden": "true"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"data-testid": "study-note-md-italic",
					onMouseDown: preventBlur,
					onClick: () => onFormat("italic"),
					"aria-label": "Italic",
					title: "Italic (*text*)",
					className: iconBtnCls,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Italic, {
						className: "w-4 h-4 shrink-0",
						"aria-hidden": "true"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"data-testid": "study-note-md-code",
					onMouseDown: preventBlur,
					onClick: () => onFormat("code"),
					"aria-label": "Code formatting",
					title: "Inline or block code",
					className: iconBtnCls,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CodeXml, {
						className: "w-4 h-4 shrink-0",
						"aria-hidden": "true"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"data-testid": "study-note-md-math",
					onMouseDown: preventBlur,
					onClick: () => onFormat("math"),
					"aria-label": "Insert MathJax equation",
					title: "MathJax formula ($...$ / $$...$$)",
					className: iconBtnCls,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sigma, {
						className: "w-4 h-4 shrink-0",
						"aria-hidden": "true"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"data-testid": "study-note-md-blockquote",
					onMouseDown: preventBlur,
					onClick: () => onFormat("blockquote"),
					"aria-label": "Blockquote",
					title: "Blockquote (>)",
					className: iconBtnCls,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Quote, {
						className: "w-4 h-4 shrink-0",
						"aria-hidden": "true"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"data-testid": "study-note-md-callout",
					onMouseDown: preventBlur,
					onClick: () => onFormat("callout"),
					"aria-label": "Obsidian Callout",
					title: "Obsidian Callout (> [!note])",
					className: iconBtnCls,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquareQuote, {
						className: "w-4 h-4 shrink-0",
						"aria-hidden": "true"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"data-testid": "study-note-md-highlight",
					onMouseDown: preventBlur,
					onClick: () => onFormat("highlight"),
					"aria-label": "Highlight text",
					title: "Highlight (==text==)",
					className: iconBtnCls,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
						className: "w-4 h-4 shrink-0",
						"aria-hidden": "true"
					})
				}),
				divider,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"data-testid": "study-note-md-checklist",
					onMouseDown: preventBlur,
					onClick: () => onFormat("checklist"),
					"aria-label": "Insert checklist item",
					title: "Checklist (- [ ])",
					className: iconBtnCls,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListChecks, {
						className: "w-4 h-4 shrink-0",
						"aria-hidden": "true"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"data-testid": "study-note-md-list",
					onMouseDown: preventBlur,
					onClick: () => onFormat("list"),
					"aria-label": "Insert bullet list",
					title: "Bullet list (- )",
					className: iconBtnCls,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(List, {
						className: "w-4 h-4 shrink-0",
						"aria-hidden": "true"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"data-testid": "study-note-md-outdent",
					onMouseDown: preventBlur,
					onClick: () => onFormat("outdent"),
					"aria-label": "Decrease indentation",
					title: "Outdent line",
					className: iconBtnCls,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListIndentDecrease, {
						className: "w-4 h-4 shrink-0",
						"aria-hidden": "true"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"data-testid": "study-note-md-indent",
					onMouseDown: preventBlur,
					onClick: () => onFormat("indent"),
					"aria-label": "Increase indentation",
					title: "Indent line",
					className: iconBtnCls,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListIndentIncrease, {
						className: "w-4 h-4 shrink-0",
						"aria-hidden": "true"
					})
				}),
				divider,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					"data-testid": "study-note-md-table",
					onMouseDown: preventBlur,
					onClick: () => onFormat("table"),
					"aria-label": "Insert Markdown table",
					className: labelBtnCls,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Table2, {
						className: "w-4 h-4 shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Table" })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					"data-testid": "study-note-md-wikilink",
					onMouseDown: preventBlur,
					onClick: onInsertWikilink,
					"aria-label": "Insert note wikilink",
					className: labelBtnCls,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link2, {
						className: "w-4 h-4 shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "[[Link]]" })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					"data-testid": "study-note-md-cite-book",
					onMouseDown: preventBlur,
					onClick: onInsertBookCitation,
					"aria-label": "Cite a textbook page",
					className: labelBtnCls,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
						className: "w-4 h-4 shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cite Book" })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					"data-testid": "study-note-md-pull-highlight",
					onMouseDown: preventBlur,
					onClick: onInsertHighlight,
					"aria-label": "Insert highlight from textbook",
					className: labelBtnCls,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Highlighter, {
						className: "w-4 h-4 shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Highlight" })]
				})
			]
		})
	});
};
// src/components/StudyNoteOverflowSheet.tsx
var StudyNoteOverflowSheet = ({ open, onClose, note, notebooks, availableFolders, bionicEnabled, rulerEnabled, followListenOpen, canCreateFlashcard, copiedJustNow, onChangeNotebook, onChangeFolder, onToggleBionic, onToggleRuler, onToggleFollowListen, onOpenFocusRead, onCreateFlashcard, onTogglePin, onCopyMarkdown, onExportMarkdown, onDeleteNote }) => {
	const [confirmDelete, setConfirmDelete] = (0, import_react.useState)(false);
	useScrollLock(open);
	useBackHandler(() => {
		if (open) {
			onClose();
			return true;
		}
		return false;
	}, open, { dismissOnEscape: true });
	(0, import_react.useEffect)(() => {
		if (!open) setConfirmDelete(false);
	}, [open, note.id]);
	if (!open) return null;
	const rowCls = "w-full min-h-[48px] px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-3 text-left text-sm font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-slate-100/80 dark:hover:bg-[#1A2129] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 transition-colors";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/45 backdrop-blur-xs eink:backdrop-blur-none eink-dark:backdrop-blur-none vade-backdrop-in",
		onClick: onClose,
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Note actions and settings",
		"data-testid": "study-note-overflow-sheet",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			onClick: (e) => e.stopPropagation(),
			className: "w-full md:max-w-md rounded-t-3xl md:rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border-t border-x md:border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white vade-vv-sheet-max-h overflow-y-auto overscroll-contain pb-safe-sheet md:pb-5 vade-sheet-up md:vade-modal-in shadow-2xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "md:hidden pt-3 pb-1 flex justify-center",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						className: "w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700 eink:bg-black eink-dark:bg-white"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-3 px-4 sm:px-5 pt-2 md:pt-4 pb-3 border-b border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-base font-semibold text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white truncate",
							children: note.title || "Untitled Note"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
							children: [
								countStudyNoteWords(note.content),
								" words · ",
								note.bookCitations.length,
								" citations"
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						"aria-label": "Close note options",
						className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F]",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 sm:p-5 space-y-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 px-1",
								children: "Organization"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white px-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
											className: "w-3.5 h-3.5 opacity-75",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Notebook" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										"aria-label": "Assign study notebook",
										value: note.notebookId ?? "",
										onChange: (e) => onChangeNotebook(e.target.value || void 0),
										className: "w-full min-h-[44px] px-3 rounded-xl bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "",
											children: "Unfiled"
										}), notebooks.map((nb) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
											value: nb.id,
											children: [
												nb.name,
												" (",
												STUDY_NOTEBOOK_COLOR_META[nb.color].label,
												")"
											]
										}, nb.id))]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white px-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Folder, {
											className: "w-3.5 h-3.5 opacity-75",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Folder" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										"aria-label": "Assign folder",
										value: note.folderId ?? "",
										onChange: (e) => onChangeFolder(e.target.value || void 0),
										className: "w-full min-h-[44px] px-3 rounded-xl bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "",
											children: "No Folder"
										}), availableFolders.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: f.id,
											children: f.pathLabel
										}, f.id))]
									})]
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1 pt-2 border-t border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 px-1 pb-1",
									children: "Reading & Study Tools"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										onToggleFollowListen();
										onClose();
									},
									"aria-pressed": followListenOpen,
									"data-testid": "study-note-follow-listen-toggle",
									className: rowCls,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AudioLines, {
											className: "w-4 h-4 text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Follow & Listen Bar" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `text-xs font-semibold px-2.5 py-1 rounded-lg border ${followListenOpen ? "border-[#1E4D45] bg-[#1E4D45] text-white dark:border-[#4DA897] dark:bg-[#4DA897] dark:text-[#0B0E11] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white text-slate-500 dark:text-slate-400"}`,
										children: followListenOpen ? "On" : "Off"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										onClose();
										onOpenFocusRead();
									},
									"data-testid": "study-note-focus-read-btn",
									className: rowCls,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Maximize2, {
											className: "w-4 h-4 text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Focus Reading Mode" })]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: onToggleBionic,
									"aria-pressed": bionicEnabled,
									"data-testid": "study-note-bionic-toggle",
									className: rowCls,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
											className: "w-4 h-4 text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Bionic Reading" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `text-xs font-semibold px-2.5 py-1 rounded-lg border ${bionicEnabled ? "border-[#1E4D45] bg-[#1E4D45] text-white dark:border-[#4DA897] dark:bg-[#4DA897] dark:text-[#0B0E11] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white text-slate-500 dark:text-slate-400"}`,
										children: bionicEnabled ? "On" : "Off"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: onToggleRuler,
									"aria-pressed": rulerEnabled,
									"data-testid": "study-note-ruler-toggle",
									className: rowCls,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ruler, {
											className: "w-4 h-4 text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Reading Ruler" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `text-xs font-semibold px-2.5 py-1 rounded-lg border ${rulerEnabled ? "border-[#1E4D45] bg-[#1E4D45] text-white dark:border-[#4DA897] dark:bg-[#4DA897] dark:text-[#0B0E11] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white text-slate-500 dark:text-slate-400"}`,
										children: rulerEnabled ? "On" : "Off"
									})]
								}),
								canCreateFlashcard && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										onClose();
										onCreateFlashcard();
									},
									"data-testid": "study-note-create-card-btn",
									className: rowCls,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, {
											className: "w-4 h-4 text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Create Flashcard / Smart Cloze" })]
									})
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1 pt-2 border-t border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 px-1 pb-1",
									children: "Note Actions"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										onTogglePin();
									},
									className: rowCls,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-3",
										children: [note.pinned ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PinOff, {
											className: "w-4 h-4 text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white",
											"aria-hidden": "true"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pin, {
											className: "w-4 h-4 text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: note.pinned ? "Unpin from top" : "Pin note to top" })]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: onCopyMarkdown,
									className: rowCls,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-3",
										children: [copiedJustNow ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
											className: "w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF]",
											"aria-hidden": "true"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, {
											className: "w-4 h-4 text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: copiedJustNow ? "Copied Markdown" : "Copy as Obsidian Markdown" })]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										onExportMarkdown();
										onClose();
									},
									className: rowCls,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
											className: "w-4 h-4 text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Export Note (.md)" })]
									})
								}),
								confirmDelete ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-2 p-3 rounded-xl border border-rose-200 dark:border-rose-900/60 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-rose-50/70 dark:bg-rose-950/30 eink:bg-white eink-dark:bg-black flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-medium text-rose-800 dark:text-rose-200 eink:text-black eink-dark:text-white",
										children: "Delete this note permanently?"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5 shrink-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setConfirmDelete(false),
											className: "min-h-[40px] px-3 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-[#1D252F]",
											children: "Keep"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											"data-testid": "confirm-delete-study-note-btn",
											onClick: () => {
												onDeleteNote();
												onClose();
											},
											className: "min-h-[40px] px-3 rounded-xl bg-rose-600 eink:bg-black eink-dark:bg-white text-white eink-dark:text-black text-xs font-semibold",
											children: "Delete"
										})]
									})]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "delete-study-note-btn",
									onClick: () => setConfirmDelete(true),
									className: "w-full min-h-[48px] px-3.5 py-2.5 rounded-xl flex items-center gap-3 text-left text-sm font-medium text-rose-600 dark:text-rose-400 eink:text-black eink-dark:text-white hover:bg-rose-50/80 dark:hover:bg-rose-950/30 eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 transition-colors",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
										className: "w-4 h-4 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Delete Note" })]
								})
							]
						})
					]
				})
			]
		})
	});
};
// src/components/StudyVaultDrawerSheet.tsx
var StudyVaultDrawerSheet = ({ open, onClose, notebooks, folders, folderTree, tagStats, totalNotesCount, dailyNoteCount, unfiledNoteCount, noteCountsByNotebook, activeNotebookId, activeFolderId, activeTag, onSelectNotebook, onSelectFolder, onSelectTag, onDeleteNotebook, showNewNotebookForm, onToggleNewNotebookForm, newNotebookName, onChangeNewNotebookName, newNotebookColor, onChangeNewNotebookColor, onSubmitNewNotebook, showNewFolderForm, newFolderParentId, onStartNewFolder, onCancelNewFolder, newFolderName, onChangeNewFolderName, onSubmitNewFolder, renderFolderTree, onOpenObsidianImport, onExportVaultCollection, canExportNotes }) => {
	useScrollLock(open);
	useBackHandler(() => {
		if (open) {
			onClose();
			return true;
		}
		return false;
	}, open, { dismissOnEscape: true });
	if (!open) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-xs eink:backdrop-blur-none eink-dark:backdrop-blur-none lg:hidden vade-backdrop-in",
		onClick: onClose,
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Vault notebooks, folders, and tags",
		"data-testid": "study-vault-drawer-sheet",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			onClick: (e) => e.stopPropagation(),
			className: "w-full rounded-t-3xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border-t border-x border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white vade-vv-sheet-max-h overflow-y-auto overscroll-contain pb-safe-sheet vade-sheet-up shadow-2xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pt-3 pb-1 flex justify-center",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						className: "w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700 eink:bg-black eink-dark:bg-white"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-3 px-4 pt-1 pb-3 border-b border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-base font-semibold text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white",
						children: "Vault & Organization"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
						children: [
							notebooks.length,
							" notebooks · ",
							folders.length,
							" folders · ",
							tagStats.length,
							" tags"
						]
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						"aria-label": "Close vault filters",
						className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F]",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 space-y-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-xs font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
										children: "Notebooks"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: onToggleNewNotebookForm,
										className: "inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-xl text-xs font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
											className: "w-3.5 h-3.5",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Add Notebook" })]
									})]
								}),
								showNewNotebookForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
									onSubmit: onSubmitNewNotebook,
									className: "p-3 rounded-xl bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white space-y-2.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											value: newNotebookName,
											onChange: (e) => onChangeNewNotebookName(e.target.value),
											placeholder: "Notebook name (e.g. ICU Pearls)",
											"aria-label": "New notebook name",
											className: "w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex flex-wrap gap-1.5",
											role: "group",
											"aria-label": "Notebook color",
											children: NOTEBOOK_COLOR_ORDER.map((col) => {
												const meta = STUDY_NOTEBOOK_COLOR_META[col];
												return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => onChangeNewNotebookColor(col),
													className: `inline-flex items-center gap-1.5 min-h-[36px] px-2.5 rounded-lg text-xs border ${newNotebookColor === col ? "border-[#1E4D45] bg-[#1E4D45]/10 dark:border-[#4DA897] dark:bg-[#4DA897]/20 eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black font-semibold" : "border-slate-200 dark:border-[#26303B] text-slate-600 dark:text-slate-300"}`,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "w-2.5 h-2.5 rounded-full border border-black/20 shrink-0",
														style: { backgroundColor: meta.swatchHex },
														"aria-hidden": "true"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: meta.label })]
												}, col);
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-end gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: onToggleNewNotebookForm,
												className: "min-h-[40px] px-3 rounded-xl text-xs font-medium text-slate-500 hover:bg-slate-200/60 dark:hover:bg-[#1D252F]",
												children: "Cancel"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "submit",
												className: "min-h-[40px] px-4 rounded-xl bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold",
												children: "Create"
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [[
										{
											id: "all",
											label: "All Study Notes",
											count: totalNotesCount
										},
										{
											id: "daily",
											label: "Daily Study Logs",
											count: dailyNoteCount
										},
										{
											id: "unfiled",
											label: "Unfiled",
											count: unfiledNoteCount
										}
									].map((scope) => {
										const active = activeNotebookId === scope.id;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												onSelectNotebook(scope.id);
												onClose();
											},
											className: `w-full min-h-[44px] px-3 rounded-xl flex items-center justify-between gap-2 text-sm transition-colors ${active ? "bg-[#1E4D45]/10 dark:bg-[#4DA897]/15 eink:bg-black eink-dark:bg-white text-[#1E4D45] dark:text-[#7CD0BF] eink:text-white eink-dark:text-black font-semibold" : "text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100/80 dark:hover:bg-[#192029]"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: scope.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-mono-num text-xs opacity-80",
												children: scope.count
											})]
										}, scope.id);
									}), notebooks.map((nb) => {
										const active = activeNotebookId === nb.id;
										const meta = STUDY_NOTEBOOK_COLOR_META[nb.color];
										const count = noteCountsByNotebook.get(nb.id) ?? 0;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: `flex items-center gap-1 rounded-xl pr-1 transition-colors ${active ? "bg-[#1E4D45]/10 dark:bg-[#4DA897]/15 eink:bg-black eink-dark:bg-white text-[#1E4D45] dark:text-[#7CD0BF] eink:text-white eink-dark:text-black" : "text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100/80 dark:hover:bg-[#192029]"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => {
													onSelectNotebook(nb.id);
													onClose();
												},
												className: "flex-1 min-w-0 min-h-[44px] px-3 flex items-center gap-2.5 text-left text-sm font-medium",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "w-2.5 h-2.5 rounded-full border border-black/20 shrink-0",
														style: { backgroundColor: meta.swatchHex },
														"aria-hidden": "true"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "truncate flex-1",
														children: nb.name
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-mono-num text-xs opacity-80 shrink-0",
														children: count
													})
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												"aria-label": `Delete notebook ${nb.name}`,
												onClick: () => onDeleteNotebook(nb.id),
												className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 shrink-0",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
													className: "w-4 h-4",
													"aria-hidden": "true"
												})
											})]
										}, nb.id);
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "space-y-2 pt-3 border-t border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-xs font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
										children: "Folders"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1",
										children: [activeFolderId !== "all" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												onSelectFolder("all");
												onClose();
											},
											className: "min-h-[36px] px-2.5 rounded-xl text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-[#1D252F]",
											children: "Show All"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => onStartNewFolder(null),
											className: "inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-xl text-xs font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderPlus, {
												className: "w-3.5 h-3.5",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "New Folder" })]
										})]
									})]
								}),
								showNewFolderForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
									onSubmit: onSubmitNewFolder,
									className: "p-3 rounded-xl bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white space-y-2.5",
									children: [
										newFolderParentId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-slate-500 dark:text-slate-400 truncate",
											children: [
												"Inside:",
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-medium text-slate-700 dark:text-slate-200",
													children: folders.find((f) => f.id === newFolderParentId)?.name
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											value: newFolderName,
											onChange: (e) => onChangeNewFolderName(e.target.value),
											placeholder: "Folder name (e.g. Airway)",
											"aria-label": "New folder name",
											className: "w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-end gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: onCancelNewFolder,
												className: "min-h-[40px] px-3 rounded-xl text-xs font-medium text-slate-500 hover:bg-slate-200/60 dark:hover:bg-[#1D252F]",
												children: "Cancel"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "submit",
												className: "min-h-[40px] px-4 rounded-xl bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold",
												children: "Create"
											})]
										})
									]
								}),
								folderTree.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-500 dark:text-slate-400 py-1",
									children: "No folders yet."
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-0.5",
									children: renderFolderTree
								})
							]
						}),
						tagStats.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "space-y-2 pt-3 border-t border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-xs font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
									children: "Tags"
								}), activeTag && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										onSelectTag(null);
										onClose();
									},
									className: "text-xs text-[#1E4D45] dark:text-[#7CD0BF] hover:underline",
									children: ["Clear #", activeTag]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap items-center gap-x-3 gap-y-1.5",
								children: tagStats.slice(0, 24).map((item) => {
									const selected = activeTag === item.tag;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											onSelectTag(selected ? null : item.tag);
											onClose();
										},
										className: `inline-flex items-center gap-0.5 min-h-[38px] text-xs font-mono-num transition-colors ${selected ? "font-semibold underline underline-offset-2 text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white" : "text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hash, {
												className: "w-3 h-3 opacity-70",
												"aria-hidden": "true"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.tag }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-[11px] opacity-65",
												children: [
													"(",
													item.count,
													")"
												]
											})
										]
									}, item.tag);
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "pt-3 border-t border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white grid grid-cols-1 sm:grid-cols-2 gap-2.5",
							children: [onOpenObsidianImport && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									onClose();
									onOpenObsidianImport();
								},
								className: "w-full min-h-[48px] px-4 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white flex items-center justify-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Import Vault" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: !canExportNotes,
								onClick: () => {
									onClose();
									onExportVaultCollection();
								},
								className: "w-full min-h-[48px] px-4 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white flex items-center justify-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129] disabled:opacity-45",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Export Notes .md" })]
							})]
						})
					]
				})
			]
		})
	});
};
// src/lib/obsidianImporter.ts
var ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
function stripQuotes(raw) {
	const trimmed = raw.trim();
	if (trimmed.startsWith("\"") && trimmed.endsWith("\"") || trimmed.startsWith("'") && trimmed.endsWith("'")) return trimmed.slice(1, -1).trim();
	return trimmed;
}
function normalizeTagToken(raw) {
	return stripQuotes(raw).replace(/^#+/, "").trim().toLowerCase();
}
function parseYamlInlineList(rawValue, asTags = true) {
	const format = (part) => asTags ? normalizeTagToken(part) : stripQuotes(part);
	const trimmed = rawValue.trim();
	if (!trimmed) return [];
	if (trimmed.startsWith("[") && trimmed.endsWith("]")) return trimmed.slice(1, -1).split(",").map(format).filter(Boolean);
	if (trimmed.includes(",")) return trimmed.split(",").map(format).filter(Boolean);
	const single = format(trimmed);
	return single ? [single] : [];
}
/**
* Parses Obsidian-style YAML frontmatter (`--- ... ---`) at the very top of a Markdown file,
* supporting scalar `title`, `date`, `notebook`, `folder`, `pinned`, plus `tags` / `aliases`
* in both inline bracket arrays (`[a, b]`) and YAML bullet lists (`- a`).
*/
function parseObsidianFrontmatter(rawMarkdown) {
	const normalized = rawMarkdown.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
	const match = normalized.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
	if (!match) return {
		tags: [],
		aliases: [],
		body: normalized
	};
	const yamlBlock = match[1];
	const body = normalized.slice(match[0].length);
	const lines = yamlBlock.split("\n");
	let title;
	let dateIso;
	let notebookName;
	let folderPath;
	let pinned;
	const tags = [];
	const aliases = [];
	let activeListKey = null;
	for (const line of lines) {
		const bulletMatch = line.match(/^\s*-\s+(.+)$/);
		if (bulletMatch && activeListKey) {
			if (activeListKey === "tags") {
				const cleanTag = normalizeTagToken(bulletMatch[1]);
				if (cleanTag && !tags.includes(cleanTag)) tags.push(cleanTag);
			} else if (activeListKey === "aliases") {
				const cleanAlias = stripQuotes(bulletMatch[1]);
				if (cleanAlias && !aliases.includes(cleanAlias)) aliases.push(cleanAlias);
			}
			continue;
		}
		const kvMatch = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
		if (!kvMatch) {
			if (line.trim() === "") activeListKey = null;
			continue;
		}
		const key = kvMatch[1].toLowerCase();
		const rawVal = kvMatch[2].trim();
		activeListKey = null;
		if (key === "title") {
			const val = stripQuotes(rawVal);
			if (val) title = val;
		} else if (key === "date" || key === "daily_date") {
			const val = stripQuotes(rawVal).slice(0, 10);
			if (ISO_DATE_RE.test(val)) dateIso = val;
		} else if (key === "notebook") {
			const val = stripQuotes(rawVal);
			if (val) notebookName = val;
		} else if (key === "folder") {
			const val = stripQuotes(rawVal);
			if (val) folderPath = val;
		} else if (key === "pinned") {
			const val = stripQuotes(rawVal).toLowerCase();
			if (val === "true" || val === "yes") pinned = true;
			else if (val === "false" || val === "no") pinned = false;
		} else if (key === "tags" || key === "tag") {
			if (!rawVal) activeListKey = "tags";
			else for (const t of parseYamlInlineList(rawVal, true)) if (!tags.includes(t)) tags.push(t);
		} else if (key === "aliases" || key === "alias") {
			if (!rawVal) activeListKey = "aliases";
			else for (const a of parseYamlInlineList(rawVal, false)) if (!aliases.includes(a)) aliases.push(a);
		}
	}
	return {
		...title ? { title } : {},
		tags,
		aliases,
		...dateIso ? { dateIso } : {},
		...notebookName ? { notebookName } : {},
		...folderPath ? { folderPath } : {},
		...pinned !== void 0 ? { pinned } : {},
		body
	};
}
function stripMarkdownExt(fileName) {
	return fileName.replace(/\.(?:md|markdown)$/i, "").trim() || "Untitled Note";
}
function isHiddenPath(relativePath) {
	return relativePath.replace(/\\/g, "/").split("/").filter(Boolean).some((part) => part.startsWith("."));
}
function isMarkdownFileName(name) {
	return /\.(?:md|markdown)$/i.test(name);
}
/**
* Normalizes browser `FileList` (either from `<input webkitdirectory>` or multi-`.md` file picker)
* into clean Markdown entries while counting hidden (`.obsidian/`, `.trash/`) & binary files.
*/
async function readObsidianFilesFromFileList(fileList) {
	const files = Array.from(fileList);
	const markdownFiles = [];
	let skippedBinaryCount = 0;
	let skippedHiddenCount = 0;
	let detectedVaultName = "";
	for (const file of files) {
		const segments = (file.webkitRelativePath || file.name).replace(/\\/g, "/").split("/").filter(Boolean);
		if (!detectedVaultName && segments.length > 1) detectedVaultName = segments[0];
		const innerPath = segments.length > 1 ? segments.slice(1).join("/") : file.name;
		if (isHiddenPath(innerPath)) {
			skippedHiddenCount += 1;
			continue;
		}
		if (!isMarkdownFileName(file.name)) {
			skippedBinaryCount += 1;
			continue;
		}
		const content = await file.text();
		markdownFiles.push({
			relativePath: innerPath,
			name: file.name,
			content,
			lastModified: file.lastModified || Date.now()
		});
	}
	return {
		vaultName: detectedVaultName || "Imported Obsidian Vault",
		markdownFiles,
		skippedBinaryCount,
		skippedHiddenCount
	};
}
/**
* Walks a picked `FileSystemDirectoryHandle` recursively (Chrome / Android Chromium / Edge),
* skipping `.obsidian`, `.trash`, `.git` and non-Markdown attachments cleanly.
*/
async function readObsidianDirectoryHandle(rootHandle) {
	const markdownFiles = [];
	let skippedBinaryCount = 0;
	let skippedHiddenCount = 0;
	async function walk(dirHandle, prefix) {
		const iterable = dirHandle;
		for await (const entry of iterable.values()) {
			if (entry.name.startsWith(".")) {
				skippedHiddenCount += 1;
				continue;
			}
			const relPath = prefix ? `${prefix}/${entry.name}` : entry.name;
			if (entry.kind === "directory") await walk(entry, relPath);
			else if (entry.kind === "file") {
				if (!isMarkdownFileName(entry.name)) {
					skippedBinaryCount += 1;
					continue;
				}
				const file = await entry.getFile();
				const content = await file.text();
				markdownFiles.push({
					relativePath: relPath,
					name: file.name,
					content,
					lastModified: file.lastModified || Date.now()
				});
			}
		}
	}
	await walk(rootHandle, "");
	return {
		vaultName: rootHandle.name || "Imported Obsidian Vault",
		markdownFiles,
		skippedBinaryCount,
		skippedHiddenCount
	};
}
/**
* Pure planner converting Obsidian Markdown vault entries into Vade notebooks,
* recursively nested folders, and study notes with conflict resolution and duplicate avoidance.
*/
function planObsidianVaultImport(params) {
	const nowMs = params.nowMs ?? Date.now();
	const duplicateMode = params.duplicateResolution ?? "skip";
	const fallbackName = (params.fallbackNotebookName || "Imported Obsidian Vault").trim();
	const notebooksByName = /* @__PURE__ */ new Map();
	for (const nb of params.existingNotebooks) notebooksByName.set(nb.name.trim().toLowerCase(), nb);
	const notebooksToCreate = [];
	let colorCursor = params.existingNotebooks.length;
	const ensureNotebook = (rawName) => {
		const clean = rawName.trim() || fallbackName;
		const key = clean.toLowerCase();
		const existing = notebooksByName.get(key);
		if (existing) return existing;
		const created = {
			id: createVaultEntityId("nb"),
			name: clean,
			color: NOTEBOOK_COLOR_ORDER[colorCursor % NOTEBOOK_COLOR_ORDER.length],
			createdAt: nowMs,
			updatedAt: nowMs
		};
		colorCursor += 1;
		notebooksByName.set(key, created);
		notebooksToCreate.push(created);
		return created;
	};
	const folderByCompositeKey = /* @__PURE__ */ new Map();
	for (const folder of params.existingFolders) {
		const key = `${folder.notebookId ?? ""}::${folder.parentId ?? ""}::${folder.name.trim().toLowerCase()}`;
		folderByCompositeKey.set(key, folder);
	}
	const foldersToCreate = [];
	const ensureFolderChain = (notebookId, segments) => {
		let parentId;
		for (const seg of segments) {
			const cleanName = seg.trim();
			if (!cleanName) continue;
			const key = `${notebookId}::${parentId ?? ""}::${cleanName.toLowerCase()}`;
			let folder = folderByCompositeKey.get(key);
			if (!folder) {
				folder = {
					id: createVaultEntityId("fld"),
					name: cleanName,
					notebookId,
					...parentId ? { parentId } : {},
					createdAt: nowMs,
					updatedAt: nowMs
				};
				folderByCompositeKey.set(key, folder);
				foldersToCreate.push(folder);
			}
			parentId = folder.id;
		}
		return parentId;
	};
	const existingNoteByScopedTitle = /* @__PURE__ */ new Map();
	const existingNoteByTitle = /* @__PURE__ */ new Map();
	for (const note of params.existingNotes) {
		const normTitle = normalizeNoteTitleKey(note.title);
		if (!normTitle) continue;
		existingNoteByScopedTitle.set(`${note.notebookId ?? ""}::${normTitle}`, note);
		if (!existingNoteByTitle.has(normTitle)) existingNoteByTitle.set(normTitle, note);
	}
	const notesToCreate = [];
	const notesToUpdate = [];
	const updatedNoteIds = /* @__PURE__ */ new Set();
	const touchedNotebookNames = /* @__PURE__ */ new Set();
	let skippedDuplicateCount = 0;
	let skippedEmptyCount = 0;
	for (const entry of params.entries) {
		if (isHiddenPath(entry.relativePath) || !isMarkdownFileName(entry.name)) continue;
		const parsed = parseObsidianFrontmatter(entry.content);
		const bodyTrimmed = parsed.body.trim();
		const rawFileBase = stripMarkdownExt(entry.name);
		const title = (parsed.title || rawFileBase).trim();
		if (!title && !bodyTrimmed) {
			skippedEmptyCount += 1;
			continue;
		}
		const relParts = entry.relativePath.replace(/\\/g, "/").split("/").filter(Boolean);
		const dirParts = relParts.length > 1 ? relParts.slice(0, -1) : [];
		let targetNotebookName = parsed.notebookName || dirParts[0] || fallbackName;
		let folderSegments = [];
		if (parsed.folderPath) folderSegments = parsed.folderPath.split("/").map((s) => s.trim()).filter(Boolean);
		else if (!parsed.notebookName && dirParts.length > 1) folderSegments = dirParts.slice(1);
		else if (parsed.notebookName && dirParts.length > 0) folderSegments = dirParts;
		const notebook = ensureNotebook(targetNotebookName);
		touchedNotebookNames.add(notebook.name);
		const folderId = ensureFolderChain(notebook.id, folderSegments);
		const fileTimestamp = Number.isFinite(entry.lastModified) && entry.lastModified > 0 ? entry.lastModified : nowMs;
		const inferredDailyIso = parsed.dateIso ?? (ISO_DATE_RE.test(title) ? title : void 0);
		const isDailyNote = Boolean(inferredDailyIso);
		let finalContent = bodyTrimmed;
		const firstLineBreak = finalContent.indexOf("\n");
		const firstLine = (firstLineBreak >= 0 ? finalContent.slice(0, firstLineBreak) : finalContent).trim();
		if (firstLine.startsWith("# ") && normalizeNoteTitleKey(firstLine.slice(2)) === normalizeNoteTitleKey(title)) finalContent = (firstLineBreak >= 0 ? finalContent.slice(firstLineBreak + 1) : "").trimStart();
		const mergedTags = mergeTagsWithInlineContent(parsed.tags, finalContent);
		const normTitle = normalizeNoteTitleKey(title);
		const existingMatch = existingNoteByScopedTitle.get(`${notebook.id}::${normTitle}`) ?? existingNoteByTitle.get(normTitle);
		if (existingMatch && duplicateMode === "skip") {
			skippedDuplicateCount += 1;
			continue;
		}
		if (existingMatch && duplicateMode === "update_newer") {
			if (fileTimestamp <= existingMatch.updatedAt) {
				skippedDuplicateCount += 1;
				continue;
			}
			if (!updatedNoteIds.has(existingMatch.id)) {
				const updated = {
					...existingMatch,
					title,
					content: finalContent,
					notebookId: existingMatch.notebookId ?? notebook.id,
					...folderId ? { folderId } : existingMatch.folderId ? { folderId: existingMatch.folderId } : {},
					tags: Array.from(/* @__PURE__ */ new Set([...existingMatch.tags, ...mergedTags])),
					...parsed.pinned !== void 0 ? { pinned: parsed.pinned } : {},
					...inferredDailyIso ? {
						isDailyNote: true,
						dailyDateIso: inferredDailyIso
					} : {},
					updatedAt: Math.max(fileTimestamp, nowMs)
				};
				notesToUpdate.push(updated);
				updatedNoteIds.add(existingMatch.id);
			}
			continue;
		}
		const uniqueTitle = existingMatch && duplicateMode === "copy" ? `${title} (Imported)` : title;
		const createdNote = {
			id: createVaultEntityId("note"),
			title: uniqueTitle,
			content: finalContent,
			notebookId: notebook.id,
			...folderId ? { folderId } : {},
			tags: mergedTags,
			bookCitations: [],
			...isDailyNote ? {
				isDailyNote: true,
				dailyDateIso: inferredDailyIso
			} : {},
			pinned: Boolean(parsed.pinned),
			createdAt: fileTimestamp,
			updatedAt: fileTimestamp
		};
		notesToCreate.push(createdNote);
		existingNoteByScopedTitle.set(`${notebook.id}::${normalizeNoteTitleKey(uniqueTitle)}`, createdNote);
		if (!existingNoteByTitle.has(normalizeNoteTitleKey(uniqueTitle))) existingNoteByTitle.set(normalizeNoteTitleKey(uniqueTitle), createdNote);
	}
	return {
		notebooksToCreate,
		foldersToCreate,
		notesToCreate,
		notesToUpdate,
		skippedDuplicateCount,
		skippedEmptyCount,
		totalMarkdownFiles: params.entries.length,
		previewSummary: {
			notebookNames: Array.from(touchedNotebookNames),
			folderCount: foldersToCreate.length,
			newNoteCount: notesToCreate.length,
			updatedNoteCount: notesToUpdate.length
		}
	};
}
// src/components/ObsidianImportModal.tsx
var ObsidianImportModal = ({ open, existingNotebooks, existingFolders, existingNotes, onClose, onConfirmImport }) => {
	const dialogRef = (0, import_react.useRef)(null);
	const folderInputRef = (0, import_react.useRef)(null);
	const filesInputRef = (0, import_react.useRef)(null);
	const [collection, setCollection] = (0, import_react.useState)(null);
	const [fallbackNotebookName, setFallbackNotebookName] = (0, import_react.useState)("Imported Obsidian Vault");
	const [duplicateResolution, setDuplicateResolution] = (0, import_react.useState)("skip");
	const [readingFiles, setReadingFiles] = (0, import_react.useState)(false);
	const [importing, setImporting] = (0, import_react.useState)(false);
	const [errorMsg, setErrorMsg] = (0, import_react.useState)(null);
	useScrollLock(open);
	useDialogFocus(open, { containerRef: dialogRef });
	const { isKeyboardOpen, bottomInset } = useKeyboardViewport();
	useBackHandler(() => {
		if (open && !importing) {
			onClose();
			return true;
		}
		return false;
	}, open, { dismissOnEscape: !importing });
	(0, import_react.useEffect)(() => {
		if (open) {
			folderInputRef.current?.setAttribute("webkitdirectory", "");
			setCollection(null);
			setFallbackNotebookName("Imported Obsidian Vault");
			setDuplicateResolution("skip");
			setReadingFiles(false);
			setImporting(false);
			setErrorMsg(null);
		}
	}, [open]);
	const plan = (0, import_react.useMemo)(() => {
		if (!collection || collection.markdownFiles.length === 0) return null;
		return planObsidianVaultImport({
			entries: collection.markdownFiles,
			existingNotebooks,
			existingFolders,
			existingNotes,
			fallbackNotebookName,
			duplicateResolution
		});
	}, [
		collection,
		existingNotebooks,
		existingFolders,
		existingNotes,
		fallbackNotebookName,
		duplicateResolution
	]);
	if (!open) return null;
	const handlePickDirectory = async () => {
		setErrorMsg(null);
		const dirPicker = window.showDirectoryPicker;
		if (typeof dirPicker === "function") {
			try {
				setReadingFiles(true);
				const result = await readObsidianDirectoryHandle(await dirPicker({ mode: "read" }));
				setCollection(result);
				if (result.vaultName) setFallbackNotebookName(result.vaultName);
				if (result.markdownFiles.length === 0) setErrorMsg("No Markdown (.md) notes were found inside the selected folder.");
			} catch (err) {
				if (err?.name !== "AbortError") setErrorMsg(err instanceof Error ? err.message : "Unable to read the selected vault folder.");
			} finally {
				setReadingFiles(false);
			}
			return;
		}
		folderInputRef.current?.setAttribute("webkitdirectory", "");
		folderInputRef.current?.click();
	};
	const handleFileListSelected = async (files) => {
		if (!files || files.length === 0) return;
		setErrorMsg(null);
		setReadingFiles(true);
		try {
			const result = await readObsidianFilesFromFileList(files);
			setCollection(result);
			if (result.vaultName) setFallbackNotebookName(result.vaultName);
			if (result.markdownFiles.length === 0) setErrorMsg("No Markdown (.md) notes were found in that selection.");
		} catch (err) {
			setErrorMsg(err instanceof Error ? err.message : "Failed to parse selected Markdown files.");
		} finally {
			setReadingFiles(false);
		}
	};
	const handleConfirm = async () => {
		if (!plan) return;
		setImporting(true);
		setErrorMsg(null);
		try {
			await onConfirmImport(plan);
			onClose();
		} catch (err) {
			setErrorMsg(err instanceof Error ? err.message : "Vault import failed.");
		} finally {
			setImporting(false);
		}
	};
	const totalPendingChanges = (plan?.notesToCreate.length ?? 0) + (plan?.notesToUpdate.length ?? 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "obsidian-import-title",
		onClick: (e) => {
			if (e.target === e.currentTarget && !importing) onClose();
		},
		style: isKeyboardOpen && bottomInset > 0 ? { paddingBottom: `${bottomInset}px` } : void 0,
		className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4 overscroll-none vade-backdrop-in",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: dialogRef,
			className: "w-full sm:max-w-lg vade-vv-sheet-max-h flex flex-col rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe vade-sheet-up sm:vade-modal-in",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-5 py-4 border-b border-slate-200 dark:border-[#232B35] eink:border-black eink-dark:border-white flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, {
						className: "w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "obsidian-import-title",
						className: "font-display text-base font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white truncate",
						children: "Import Obsidian Vault"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: importing,
					onClick: onClose,
					"aria-label": "Close Obsidian vault importer",
					className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] disabled:opacity-50",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-5 space-y-4 overflow-y-auto overscroll-contain",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white leading-relaxed",
						children: [
							"Pick your Obsidian vault folder to preserve subfolders, YAML frontmatter tags, inline",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
								className: "font-mono-num",
								children: "#tags"
							}),
							", and",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
								className: "font-mono-num",
								children: "[[wikilinks]]"
							}),
							". Hidden folders like",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
								className: "font-mono-num",
								children: ".obsidian"
							}),
							" are skipped automatically."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						ref: folderInputRef,
						type: "file",
						multiple: true,
						className: "hidden",
						onChange: (e) => {
							handleFileListSelected(e.target.files);
							e.target.value = "";
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						ref: filesInputRef,
						type: "file",
						multiple: true,
						accept: ".md,.markdown,text/markdown",
						className: "hidden",
						onChange: (e) => {
							handleFileListSelected(e.target.files);
							e.target.value = "";
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: readingFiles || importing,
							onClick: handlePickDirectory,
							"data-testid": "pick-obsidian-folder-btn",
							className: "min-h-[48px] px-4 py-2.5 rounded-xl border border-[#1E4D45]/40 dark:border-[#4DA897]/45 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[#1E4D45]/8 dark:bg-[#4DA897]/12 eink:bg-white eink-dark:bg-black text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white text-xs font-semibold flex items-center justify-center gap-2 hover:bg-[#1E4D45]/15 transition-colors disabled:opacity-50",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderOpen, {
								className: "w-4 h-4 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: readingFiles ? "Scanning Vault…" : "Choose Vault Folder" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: readingFiles || importing,
							onClick: () => filesInputRef.current?.click(),
							"data-testid": "pick-obsidian-files-btn",
							className: "min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white text-xs font-medium flex items-center justify-center gap-2 hover:bg-slate-50 dark:hover:bg-[#1A2129] transition-colors disabled:opacity-50",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, {
								className: "w-4 h-4 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Pick .md Files" })]
						})]
					}),
					errorMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-rose-300 dark:border-rose-500/40 bg-rose-50/90 dark:bg-rose-950/30 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-200 flex items-start gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {
							className: "w-4 h-4 shrink-0 mt-0.5",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: errorMsg })]
					}),
					collection && plan && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3.5 pt-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/75 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-3.5 space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1.5 truncate",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
												className: "w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "truncate",
												children: collection.vaultName
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-mono-num text-[11px] text-slate-500 dark:text-slate-400 shrink-0",
											children: [collection.markdownFiles.length, " .md files"]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-2 sm:grid-cols-4 gap-2 text-center pt-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-xl border border-slate-200/80 dark:border-[#232B35] bg-white dark:bg-[#14191F] px-2 py-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "font-mono-num text-base font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white",
													children: plan.previewSummary.newNoteCount
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[11px] text-slate-500 dark:text-slate-400",
													children: "New Notes"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-xl border border-slate-200/80 dark:border-[#232B35] bg-white dark:bg-[#14191F] px-2 py-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "font-mono-num text-base font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
													children: plan.previewSummary.updatedNoteCount
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[11px] text-slate-500 dark:text-slate-400",
													children: "Updated"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-xl border border-slate-200/80 dark:border-[#232B35] bg-white dark:bg-[#14191F] px-2 py-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "font-mono-num text-base font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
													children: plan.previewSummary.notebookNames.length
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[11px] text-slate-500 dark:text-slate-400",
													children: "Notebooks"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-xl border border-slate-200/80 dark:border-[#232B35] bg-white dark:bg-[#14191F] px-2 py-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "font-mono-num text-base font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
													children: plan.previewSummary.folderCount
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[11px] text-slate-500 dark:text-slate-400",
													children: "Folders"
												})]
											})
										]
									}),
									(plan.skippedDuplicateCount > 0 || collection.skippedBinaryCount > 0 || collection.skippedHiddenCount > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px] font-mono-num text-slate-500 dark:text-slate-400 pt-1",
										children: [
											"Skipped: ",
											plan.skippedDuplicateCount,
											" duplicates · ",
											collection.skippedBinaryCount,
											" ",
											"attachments · ",
											collection.skippedHiddenCount,
											" hidden entries"
										]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									htmlFor: "obsidian-fallback-notebook",
									className: "block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
									children: "Fallback Notebook for Root Notes"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									id: "obsidian-fallback-notebook",
									type: "text",
									value: fallbackNotebookName,
									onChange: (e) => setFallbackNotebookName(e.target.value),
									className: "w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
									children: "Duplicate Title Handling"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-3 gap-1.5",
									children: [
										{
											id: "skip",
											label: "Skip Existing"
										},
										{
											id: "update_newer",
											label: "Update Newer"
										},
										{
											id: "copy",
											label: "Import Copies"
										}
									].map((mode) => {
										const active = duplicateResolution === mode.id;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setDuplicateResolution(mode.id),
											"aria-pressed": active,
											className: `min-h-[40px] px-2 rounded-xl border text-[11px] font-semibold transition-colors ${active ? "border-[#1E4D45] bg-[#1E4D45] text-white dark:border-[#4DA897] dark:bg-[#4DA897] dark:text-[#0B0E11] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-slate-200 dark:border-[#2A333E] bg-white dark:bg-[#0E1217] text-slate-700 dark:text-slate-200 eink:border-black eink:text-black eink-dark:border-white eink-dark:text-white"}`,
											children: mode.label
										}, mode.id);
									})
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-end gap-2 pt-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: importing,
							onClick: onClose,
							className: "min-h-[44px] px-4 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F]",
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: !plan || totalPendingChanges === 0 || importing,
							onClick: handleConfirm,
							"data-testid": "confirm-obsidian-import-btn",
							className: "inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold disabled:opacity-45",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, {
								className: "w-4 h-4 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: importing ? "Importing…" : totalPendingChanges > 0 ? `Import ${totalPendingChanges} Notes` : "Import Notes" })]
						})]
					})
				]
			})]
		})
	});
};
// src/components/HighlightPickerModal.tsx
var HighlightPickerModal = ({ open, annotations, books, onClose, onInsertHighlight }) => {
	const dialogRef = (0, import_react.useRef)(null);
	const [query, setQuery] = (0, import_react.useState)("");
	const [selectedBookId, setSelectedBookId] = (0, import_react.useState)("all");
	const [selectedColor, setSelectedColor] = (0, import_react.useState)("all");
	useScrollLock(open);
	useDialogFocus(open, { containerRef: dialogRef });
	const { isKeyboardOpen, bottomInset } = useKeyboardViewport();
	useBackHandler(() => {
		if (open) {
			onClose();
			return true;
		}
		return false;
	}, open, { dismissOnEscape: true });
	(0, import_react.useEffect)(() => {
		if (open) {
			setQuery("");
			setSelectedBookId("all");
			setSelectedColor("all");
		}
	}, [open]);
	const booksById = (0, import_react.useMemo)(() => new Map(books.map((b) => [b.id, b])), [books]);
	const textualAnnotations = (0, import_react.useMemo)(() => {
		return annotations.filter((ann) => Boolean(ann.selectedText?.trim() || ann.noteText?.trim())).slice().sort((a, b) => (b.updatedAt ?? b.createdAt) - (a.updatedAt ?? a.createdAt));
	}, [annotations]);
	const filteredAnnotations = (0, import_react.useMemo)(() => {
		const q = query.trim().toLowerCase();
		return textualAnnotations.filter((ann) => {
			if (selectedBookId !== "all" && ann.bookId !== selectedBookId) return false;
			if (selectedColor !== "all" && ann.color !== selectedColor) return false;
			if (q) {
				if (!`${booksById.get(ann.bookId)?.title ?? ""}\n${ann.selectedText ?? ""}\n${ann.noteText ?? ""}`.toLowerCase().includes(q)) return false;
			}
			return true;
		});
	}, [
		textualAnnotations,
		selectedBookId,
		selectedColor,
		query,
		booksById
	]);
	if (!open) return null;
	const handleSelectAnnotation = (ann) => {
		const book = booksById.get(ann.bookId);
		const bookTitle = book?.title ?? "Textbook";
		const matchingTopic = book?.topics.find((t) => !t.excluded && !t.isContainerNode && ann.pageNumber >= t.startPage && ann.pageNumber <= t.endPage);
		onInsertHighlight({
			markdown: formatHighlightSnippetForNote({
				bookId: ann.bookId,
				bookTitle,
				pageNumber: ann.pageNumber,
				topicId: matchingTopic?.id,
				topicTitle: matchingTopic?.title,
				excerpt: ann.selectedText,
				noteText: ann.noteText
			}),
			citation: {
				bookId: ann.bookId,
				bookTitle,
				pageNumber: ann.pageNumber,
				...matchingTopic ? {
					topicId: matchingTopic.id,
					topicTitle: matchingTopic.title
				} : {}
			}
		});
		onClose();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "highlight-picker-title",
		onClick: (e) => {
			if (e.target === e.currentTarget) onClose();
		},
		style: isKeyboardOpen && bottomInset > 0 ? { paddingBottom: `${bottomInset}px` } : void 0,
		className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4 overscroll-none vade-backdrop-in",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: dialogRef,
			className: "w-full sm:max-w-xl vade-vv-sheet-max-h flex flex-col rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe vade-sheet-up sm:vade-modal-in",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-5 py-4 border-b border-slate-200 dark:border-[#232B35] eink:border-black eink-dark:border-white flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Highlighter, {
							className: "w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "highlight-picker-title",
							className: "font-display text-base font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white truncate",
							children: "Insert Book Highlight"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						"aria-label": "Close highlight picker",
						className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F]",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 sm:p-5 space-y-3 border-b border-slate-200/80 dark:border-[#232B35] eink:border-black eink-dark:border-white",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
								className: "w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "search",
								value: query,
								onChange: (e) => setQuery(e.target.value),
								placeholder: "Search highlight quotes or notes…",
								className: "w-full min-h-[40px] pl-8 pr-3 rounded-xl bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: selectedBookId,
							onChange: (e) => setSelectedBookId(e.target.value),
							"aria-label": "Filter highlights by textbook",
							className: "w-full min-h-[40px] px-3 rounded-xl bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: "all",
								children: [
									"All Textbooks (",
									textualAnnotations.length,
									")"
								]
							}), books.map((book) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: book.id,
								children: book.title
							}, book.id))]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1.5 flex-wrap",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setSelectedColor("all"),
							className: `min-h-[32px] px-2.5 rounded-lg border text-[11px] font-medium transition-colors ${selectedColor === "all" ? "border-[#1E4D45] bg-[#1E4D45] text-white dark:border-[#4DA897] dark:bg-[#4DA897] dark:text-[#0B0E11] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-slate-200 dark:border-[#2A333E] bg-white dark:bg-[#0E1217] text-slate-700 dark:text-slate-300 eink:border-black eink:text-black eink-dark:border-white eink-dark:text-white"}`,
							children: "All Colors"
						}), HIGHLIGHT_COLOR_LIST.map((color) => {
							const meta = HIGHLIGHT_SEMANTIC_META[color];
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setSelectedColor(color),
								className: `min-h-[32px] px-2.5 rounded-lg border text-[11px] font-medium inline-flex items-center gap-1.5 transition-colors ${selectedColor === color ? "border-[#1E4D45] bg-[#1E4D45]/10 text-[#1E4D45] dark:border-[#4DA897] dark:bg-[#4DA897]/20 dark:text-[#7CD0BF] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-slate-200 dark:border-[#2A333E] bg-white dark:bg-[#0E1217] text-slate-700 dark:text-slate-300 eink:border-black eink:text-black eink-dark:border-white eink-dark:text-white"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "w-2.5 h-2.5 rounded-full shrink-0",
									style: { backgroundColor: meta.swatchHex }
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: meta.label })]
							}, color);
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-2.5",
					children: filteredAnnotations.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "py-10 text-center space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
							children: "No matching textbook highlights"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500 dark:text-slate-400",
							children: "Highlight passages or add notes in the PDF Reader to pull them straight into your Study Notes."
						})]
					}) : filteredAnnotations.slice(0, 80).map((ann) => {
						const book = booksById.get(ann.bookId);
						const meta = HIGHLIGHT_SEMANTIC_META[ann.color];
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							"data-testid": `picker-highlight-${ann.id}`,
							className: "rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-3 space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 min-w-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "w-2.5 h-2.5 rounded-full shrink-0",
												style: { backgroundColor: meta.swatchHex }
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
												className: "w-3.5 h-3.5 text-slate-400 shrink-0",
												"aria-hidden": "true"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs font-medium text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white truncate",
												children: book?.title ?? "Textbook"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-mono-num text-[11px] text-slate-500 dark:text-slate-400 shrink-0",
												children: ["p. ", ann.pageNumber]
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => handleSelectAnnotation(ann),
										"data-testid": `insert-highlight-btn-${ann.id}`,
										className: "inline-flex items-center gap-1 min-h-[36px] px-3 rounded-lg bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-[11px] font-semibold shrink-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Insert" })]
									})]
								}),
								ann.selectedText && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200 line-clamp-3 leading-relaxed",
									children: [
										"“",
										ann.selectedText,
										"”"
									]
								}),
								ann.noteText && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white line-clamp-2",
									children: ["Note: ", ann.noteText]
								})
							]
						}, ann.id);
					})
				})
			]
		})
	});
};
// src/components/StudyNoteCitationsAndBacklinks.tsx
var TextbookCitationPickerModal = ({ open, books, onClose, onAddCitation }) => {
	const dialogRef = (0, import_react.useRef)(null);
	const [selectedBookId, setSelectedBookId] = (0, import_react.useState)(() => books[0]?.id ?? "");
	const [selectedTopicId, setSelectedTopicId] = (0, import_react.useState)("");
	const [pageNumberInput, setPageNumberInput] = (0, import_react.useState)("1");
	const [insertQuoteBlock, setInsertQuoteBlock] = (0, import_react.useState)(true);
	useScrollLock(open);
	useDialogFocus(open, { containerRef: dialogRef });
	const { isKeyboardOpen, bottomInset } = useKeyboardViewport();
	useBackHandler(() => {
		if (open) {
			onClose();
			return true;
		}
		return false;
	}, open, { dismissOnEscape: true });
	(0, import_react.useEffect)(() => {
		if (!open) return;
		const initialBook = books.find((b) => b.id === selectedBookId) ?? books[0];
		if (initialBook) {
			setSelectedBookId(initialBook.id);
			const fallbackPage = initialBook.lastViewedPage ?? initialBook.coreStartPage ?? 1;
			setPageNumberInput(String(Math.max(1, fallbackPage)));
			setSelectedTopicId("");
		}
	}, [open, books]);
	const activeBook = (0, import_react.useMemo)(() => books.find((b) => b.id === selectedBookId) ?? null, [books, selectedBookId]);
	const activeTopics = (0, import_react.useMemo)(() => {
		if (!activeBook) return [];
		return activeBook.topics.filter((t) => !t.excluded && !t.isContainerNode);
	}, [activeBook]);
	if (!open) return null;
	const handleBookChange = (nextBookId) => {
		setSelectedBookId(nextBookId);
		setSelectedTopicId("");
		const nextBook = books.find((b) => b.id === nextBookId);
		if (nextBook) setPageNumberInput(String(Math.max(1, nextBook.lastViewedPage ?? nextBook.coreStartPage ?? 1)));
	};
	const handleTopicChange = (nextTopicId) => {
		setSelectedTopicId(nextTopicId);
		const topic = activeTopics.find((t) => t.id === nextTopicId);
		if (topic) setPageNumberInput(String(Math.max(1, topic.startPage)));
	};
	const handleConfirm = (e) => {
		e.preventDefault();
		if (!activeBook) return;
		const rawPage = Number.parseInt(pageNumberInput, 10);
		const maxPage = Math.max(1, activeBook.totalPages || 9999);
		const clampedPage = Number.isFinite(rawPage) ? Math.max(1, Math.min(maxPage, rawPage)) : 1;
		const topic = activeTopics.find((t) => t.id === selectedTopicId);
		onAddCitation({
			id: `cite_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
			bookId: activeBook.id,
			bookTitle: activeBook.title,
			pageNumber: clampedPage,
			...topic ? {
				topicId: topic.id,
				topicTitle: topic.title
			} : {}
		}, insertQuoteBlock);
		onClose();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "cite-book-modal-title",
		onClick: (e) => {
			if (e.target === e.currentTarget) onClose();
		},
		style: isKeyboardOpen && bottomInset > 0 ? { paddingBottom: `${bottomInset}px` } : void 0,
		className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4 overscroll-none vade-backdrop-in",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: dialogRef,
			className: "w-full sm:max-w-md vade-vv-sheet-max-h flex flex-col rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe vade-sheet-up sm:vade-modal-in",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-5 py-4 border-b border-slate-200 dark:border-[#232B35] eink:border-black eink-dark:border-white flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
						className: "w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "cite-book-modal-title",
						className: "font-display text-base font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white truncate",
						children: "Cite Textbook Page"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					"aria-label": "Close textbook citation picker",
					className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F]",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("form", {
				onSubmit: handleConfirm,
				className: "p-5 space-y-4 overflow-y-auto overscroll-contain",
				children: books.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white leading-relaxed",
					children: "Import a textbook PDF in the Library tab first to link page citations directly from your study notes."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "cite-book-select",
							className: "block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
							children: "Textbook"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							id: "cite-book-select",
							value: selectedBookId,
							onChange: (e) => handleBookChange(e.target.value),
							className: "w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white",
							children: books.map((book) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: book.id,
								children: book.title
							}, book.id))
						})]
					}),
					activeTopics.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "cite-topic-select",
							className: "block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
							children: "Chapter / Topic (optional)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							id: "cite-topic-select",
							value: selectedTopicId,
							onChange: (e) => handleTopicChange(e.target.value),
							className: "w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Custom page number"
							}), activeTopics.slice(0, 200).map((topic) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: topic.id,
								children: [
									topic.title,
									" (pp. ",
									topic.startPage,
									"–",
									topic.endPage,
									")"
								]
							}, topic.id))]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							htmlFor: "cite-page-input",
							className: "block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
							children: [
								"Page number",
								" ",
								activeBook ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono-num text-slate-500 dark:text-slate-400",
									children: [
										"(1–",
										activeBook.totalPages,
										")"
									]
								}) : null
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "cite-page-input",
							type: "number",
							min: 1,
							max: activeBook?.totalPages || 9999,
							value: pageNumberInput,
							onChange: (e) => setPageNumberInput(e.target.value),
							className: "w-full min-h-[44px] px-3 rounded-xl font-mono-num bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2.5 min-h-[44px] text-xs text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: insertQuoteBlock,
							onChange: (e) => setInsertQuoteBlock(e.target.checked),
							className: "rounded border-slate-300 text-[#1E4D45] focus:ring-[#1E4D45]"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Also insert source reference line into note text" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-end gap-2 pt-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onClose,
							className: "min-h-[44px] px-4 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F]",
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "submit",
							"data-testid": "confirm-cite-book-btn",
							className: "inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
								className: "w-4 h-4 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Attach Citation" })]
						})]
					})
				] })
			})]
		})
	});
};
var StudyNoteConnectionsPanel = ({ note, outgoingLinks, backlinks, booksById, onOpenBookCitation, onRemoveCitation, onOpenCitePicker, onSelectOrCreateNoteByTitle, onOpenNoteById }) => {
	const [backlinksExpanded, setBacklinksExpanded] = (0, import_react.useState)(true);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4 pt-4 border-t border-slate-200/80 dark:border-[#232B35] eink:border-black eink-dark:border-white",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "space-y-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
					children: [
						"Textbook Citations",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-mono-num text-slate-400 dark:text-slate-500",
							children: [
								"(",
								note.bookCitations.length,
								")"
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: onOpenCitePicker,
					"data-testid": "study-note-add-citation-btn",
					className: "inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-lg border border-slate-200 dark:border-[#2A333E] eink:border eink:border-black eink-dark:border eink-dark:border-white text-[11px] font-medium text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
						className: "w-3.5 h-3.5 shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cite Page" })]
				})]
			}), note.bookCitations.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
				children: "No textbook pages cited yet. Link pages for one-tap jump into the PDF Reader."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "divide-y divide-slate-100 dark:divide-[#1E252D] eink:divide-black/30 eink-dark:divide-white/30 border border-slate-200/85 dark:border-[#232B35] eink:border eink:border-black eink-dark:border eink-dark:border-white rounded-xl overflow-hidden bg-slate-50/50 dark:bg-[#0E1217]/60 eink:bg-white eink-dark:bg-black",
				children: note.bookCitations.map((cite) => {
					const bookExists = booksById.has(cite.bookId);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2 px-3 py-1.5 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: !bookExists,
							onClick: () => onOpenBookCitation(cite.bookId, cite.pageNumber, cite.topicId),
							className: "flex-1 min-w-0 min-h-[40px] flex items-center gap-2 text-left text-xs text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white hover:text-[#1E4D45] dark:hover:text-[#7CD0BF] disabled:opacity-55",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
									className: "w-3.5 h-3.5 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0",
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate font-medium",
									children: cite.bookTitle
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono-num text-[11px] text-slate-500 dark:text-slate-400 shrink-0",
									children: ["p. ", cite.pageNumber]
								}),
								cite.topicTitle && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "hidden sm:inline truncate text-[11px] text-slate-500 dark:text-slate-400",
									children: ["· ", cite.topicTitle]
								}),
								bookExists && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, {
									className: "w-3.5 h-3.5 shrink-0 opacity-70",
									"aria-hidden": "true"
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": `Remove citation ${cite.bookTitle} page ${cite.pageNumber}`,
							onClick: () => onRemoveCitation(cite.id),
							className: "min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 shrink-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
						})]
					}, cite.id);
				})
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "space-y-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => setBacklinksExpanded((v) => !v),
				"aria-expanded": backlinksExpanded,
				className: "w-full min-h-[40px] flex items-center justify-between gap-2 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "inline-flex items-center gap-1.5",
					children: [
						backlinksExpanded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
							className: "w-3.5 h-3.5 shrink-0",
							"aria-hidden": "true"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
							className: "w-3.5 h-3.5 shrink-0",
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link2, {
							className: "w-3.5 h-3.5 shrink-0",
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							"Backlinks",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-mono-num text-slate-400 dark:text-slate-500",
								children: [
									"(",
									backlinks.length,
									")"
								]
							}),
							outgoingLinks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-normal text-slate-500 dark:text-slate-400",
								children: [
									" ",
									"· ",
									outgoingLinks.length,
									" outgoing"
								]
							})
						] })
					]
				})
			}), backlinksExpanded && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [backlinks.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
					children: [
						"No other notes link to ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium",
							children: note.title || "this note"
						}),
						" yet. Mention",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("code", {
							className: "font-mono-num",
							children: [
								"[[",
								note.title || "Note Title",
								"]]"
							]
						}),
						" in any note to connect them."
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-2",
					children: backlinks.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => onOpenNoteById(entry.sourceNote.id),
						"data-testid": `backlink-item-${entry.sourceNote.id}`,
						className: "w-full text-left rounded-xl border border-slate-200/85 dark:border-[#232B35] eink:border eink:border-black eink-dark:border eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217]/70 eink:bg-white eink-dark:bg-black px-3.5 py-2.5 hover:border-[#1E4D45]/45 dark:hover:border-[#4DA897]/50 transition-colors",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white truncate",
								children: entry.sourceNote.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] font-mono-num text-slate-400 dark:text-slate-500 shrink-0",
								children: new Date(entry.sourceNote.updatedAt).toLocaleDateString()
							})]
						}), entry.snippets.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-200 line-clamp-2 break-words",
							children: entry.snippets[0]
						})]
					}, entry.sourceNote.id))
				}), outgoingLinks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pt-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 mb-1.5",
						children: "Linked from this note:"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap items-center gap-x-3 gap-y-1 text-xs",
						children: outgoingLinks.map((link) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => onSelectOrCreateNoteByTitle(link.target),
							className: `inline-flex items-center gap-1 min-h-[32px] underline underline-offset-2 ${link.resolvedNote ? "text-[#1E4D45] dark:text-[#7CD0BF] decoration-[#1E4D45]/45 eink:text-black eink-dark:text-white" : "text-slate-500 dark:text-slate-400 decoration-dashed decoration-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: link.label ?? link.target }), !link.resolvedNote && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] no-underline",
								children: "(new)"
							})]
						}, link.target))
					})]
				})]
			})]
		})]
	});
};
// src/components/StudyNotesWorkspace.tsx
var NOTE_FOCUS_FONT_SIZE_KEY = "vade_note_focus_font_size_v1";
function loadNoteFontSize() {
	try {
		const raw = typeof localStorage !== "undefined" ? localStorage.getItem(NOTE_FOCUS_FONT_SIZE_KEY) : null;
		const parsed = raw ? Number(raw) : 16;
		return Number.isFinite(parsed) ? Math.max(14, Math.min(22, Math.round(parsed))) : 16;
	} catch {
		return 16;
	}
}
function toPaperMode(theme) {
	if (theme === "dark") return "night";
	if (theme === "eink") return "eink";
	if (theme === "eink-dark") return "eink-dark";
	return "paper";
}
function useIsDesktopSplit() {
	const [isDesktop, setIsDesktop] = (0, import_react.useState)(() => typeof window !== "undefined" ? window.innerWidth >= 1024 : true);
	(0, import_react.useEffect)(() => {
		if (typeof window === "undefined") return;
		const mq = window.matchMedia("(min-width: 1024px)");
		const sync = () => setIsDesktop(mq.matches);
		sync();
		mq.addEventListener("change", sync);
		return () => mq.removeEventListener("change", sync);
	}, []);
	return isDesktop;
}
function detectWikilinkTrigger(text, cursorPos) {
	const before = text.slice(0, cursorPos);
	const openIdx = before.lastIndexOf("[[");
	if (openIdx < 0) return null;
	const segment = before.slice(openIdx + 2);
	if (segment.includes("]]") || segment.includes("\n")) return null;
	return {
		startIdx: openIdx,
		endIdx: cursorPos,
		query: segment
	};
}
var StudyNotesWorkspace = ({ books, annotations = [], notebooks, folders, notes, displayTheme = "light", readerHandedness = "right", speechPreferences = DEFAULT_SPEECH_PREFERENCES, onUpdateSpeechPreferences, onNoteSpeechDockActiveChange, externalActiveNoteId, onClearExternalActiveNoteId, onMobileFullScreenChange, onSaveNotebook, onDeleteNotebook, onSaveFolder, onDeleteFolder, onSaveNoteImmediate, onScheduleNoteAutosave, onDeleteNote, onOpenOrCreateDailyNote, onImportVault, onCreateFlashcardFromNote, onOpenLocation, onNotify }) => {
	const initialSession = getNotebookViewSession();
	const isDesktopSplit = useIsDesktopSplit();
	const { isKeyboardOpen, bottomInset } = useKeyboardViewport();
	const [activeNotebookId, setActiveNotebookId] = (0, import_react.useState)(() => initialSession.activeNotebookId);
	const [activeFolderId, setActiveFolderId] = (0, import_react.useState)(() => initialSession.activeFolderId);
	const [activeTag, setActiveTag] = (0, import_react.useState)(() => initialSession.activeTag);
	const [activeNoteId, setActiveNoteId] = (0, import_react.useState)(() => externalActiveNoteId ?? initialSession.activeNoteId);
	const [searchQuery, setSearchQuery] = (0, import_react.useState)(() => initialSession.noteSearchQuery);
	const deferredSearch = (0, import_react.useDeferredValue)(searchQuery);
	const [mobilePane, setMobilePane] = (0, import_react.useState)(() => externalActiveNoteId ? "editor" : initialSession.mobilePane);
	const [noteMode, setNoteMode] = (0, import_react.useState)(() => externalActiveNoteId ? "read" : initialSession.noteMode ?? "read");
	const [expandedFolderIds, setExpandedFolderIds] = (0, import_react.useState)(() => /* @__PURE__ */ new Set());
	const [copiedNoteId, setCopiedNoteId] = (0, import_react.useState)(null);
	const [showCitePicker, setShowCitePicker] = (0, import_react.useState)(false);
	const [showObsidianImport, setShowObsidianImport] = (0, import_react.useState)(false);
	const [showHighlightPicker, setShowHighlightPicker] = (0, import_react.useState)(false);
	const [showOverflowSheet, setShowOverflowSheet] = (0, import_react.useState)(false);
	const [showVaultDrawer, setShowVaultDrawer] = (0, import_react.useState)(false);
	const [focusReadOpen, setFocusReadOpen] = (0, import_react.useState)(false);
	const [focusHistoryIds, setFocusHistoryIds] = (0, import_react.useState)([]);
	const [bionicConfig, setBionicConfig] = (0, import_react.useState)(() => loadBionicConfig());
	const [rulerConfig, setRulerConfig] = (0, import_react.useState)(() => loadReadingRulerConfig());
	const [noteFontSize, setNoteFontSize] = (0, import_react.useState)(() => loadNoteFontSize());
	const [noteDockOpen, setNoteDockOpen] = (0, import_react.useState)(() => {
		try {
			return typeof localStorage !== "undefined" && localStorage.getItem("vade_notes_follow_dock_v1") === "1";
		} catch {
			return false;
		}
	});
	const [pacerConfig, setPacerConfig] = (0, import_react.useState)(() => loadWordPacerConfig());
	const [localSpeechPrefs, setLocalSpeechPrefs] = (0, import_react.useState)(speechPreferences);
	const speechPrefsRef = (0, import_react.useRef)(localSpeechPrefs);
	speechPrefsRef.current = localSpeechPrefs;
	const pacerCursorStore = (0, import_react.useMemo)(() => createPacerCursorStore(1), []);
	const noteWordsRef = (0, import_react.useRef)([]);
	const [noteWordsCount, setNoteWordsCount] = (0, import_react.useState)(0);
	const [noteWordsVersion, setNoteWordsVersion] = (0, import_react.useState)(0);
	const [pacerIsPlaying, setPacerIsPlaying] = (0, import_react.useState)(false);
	const pacerIsPlayingRef = (0, import_react.useRef)(false);
	pacerIsPlayingRef.current = pacerIsPlaying;
	const pacerTimerRef = (0, import_react.useRef)(null);
	const [noteSpeechStatus, setNoteSpeechStatus] = (0, import_react.useState)("idle");
	const noteSpeechStatusRef = (0, import_react.useRef)("idle");
	noteSpeechStatusRef.current = noteSpeechStatus;
	const [noteSpeechSource, setNoteSpeechSource] = (0, import_react.useState)(null);
	const noteSpeechSessionRef = (0, import_react.useRef)(null);
	const noteSpeechChunksRef = (0, import_react.useRef)([]);
	const noteSpeechChunkIdxRef = (0, import_react.useRef)(0);
	const noteSpeechRunNonceRef = (0, import_react.useRef)(0);
	const pendingAutoSpeechRef = (0, import_react.useRef)(false);
	const [showNewNotebookForm, setShowNewNotebookForm] = (0, import_react.useState)(false);
	const [newNotebookName, setNewNotebookName] = (0, import_react.useState)("");
	const [newNotebookColor, setNewNotebookColor] = (0, import_react.useState)("amber");
	const [newFolderParentId, setNewFolderParentId] = (0, import_react.useState)(null);
	const [showNewFolderForm, setShowNewFolderForm] = (0, import_react.useState)(false);
	const [newFolderName, setNewFolderName] = (0, import_react.useState)("");
	const titleInputRef = (0, import_react.useRef)(null);
	const textareaRef = (0, import_react.useRef)(null);
	const [wikilinkTrigger, setWikilinkTrigger] = (0, import_react.useState)(null);
	const [saveState, setSaveState] = (0, import_react.useState)("idle");
	const saveIndicatorTimerRef = (0, import_react.useRef)(null);
	const [historyStack, setHistoryStack] = (0, import_react.useState)(() => createEditHistory(null, ""));
	(0, import_react.useEffect)(() => {
		setLocalSpeechPrefs(speechPreferences);
	}, [speechPreferences]);
	(0, import_react.useEffect)(() => {
		return () => {
			if (saveIndicatorTimerRef.current !== null) window.clearTimeout(saveIndicatorTimerRef.current);
			if (pacerTimerRef.current !== null) window.clearTimeout(pacerTimerRef.current);
			noteSpeechSessionRef.current?.stop();
		};
	}, []);
	(0, import_react.useEffect)(() => {
		if (externalActiveNoteId) {
			setActiveNoteId(externalActiveNoteId);
			setNoteMode("read");
			setMobilePane("editor");
			onClearExternalActiveNoteId?.();
		}
	}, [externalActiveNoteId, onClearExternalActiveNoteId]);
	(0, import_react.useEffect)(() => {
		updateNotebookViewSession({
			activeNotebookId,
			activeFolderId,
			activeTag,
			activeNoteId,
			noteSearchQuery: searchQuery,
			mobilePane,
			noteMode
		});
	}, [
		activeNotebookId,
		activeFolderId,
		activeTag,
		activeNoteId,
		searchQuery,
		mobilePane,
		noteMode
	]);
	const booksById = (0, import_react.useMemo)(() => new Map(books.map((b) => [b.id, b])), [books]);
	const notebooksById = (0, import_react.useMemo)(() => new Map(notebooks.map((nb) => [nb.id, nb])), [notebooks]);
	const linkGraph = (0, import_react.useMemo)(() => resolveNoteLinkGraph(notes), [notes]);
	const tagStats = (0, import_react.useMemo)(() => collectStudyNoteTagStats(notes), [notes]);
	const folderTree = (0, import_react.useMemo)(() => buildFolderTree({
		folders,
		notes,
		notebookScope: activeNotebookId
	}), [
		folders,
		notes,
		activeNotebookId
	]);
	const filteredNotes = (0, import_react.useMemo)(() => filterStudyNotes({
		notes,
		folders,
		notebooks,
		notebookScope: activeNotebookId,
		folderId: activeFolderId,
		tag: activeTag,
		query: deferredSearch
	}), [
		notes,
		folders,
		notebooks,
		activeNotebookId,
		activeFolderId,
		activeTag,
		deferredSearch
	]);
	const activeNote = (0, import_react.useMemo)(() => {
		if (activeNoteId) {
			const exact = notes.find((n) => n.id === activeNoteId);
			if (exact) return exact;
		}
		return filteredNotes[0] ?? notes[0] ?? null;
	}, [
		notes,
		activeNoteId,
		filteredNotes
	]);
	const isMobileNoteOpen = !isDesktopSplit && mobilePane === "editor" && Boolean(activeNote);
	(0, import_react.useEffect)(() => {
		onMobileFullScreenChange?.(isMobileNoteOpen);
		return () => onMobileFullScreenChange?.(false);
	}, [isMobileNoteOpen, onMobileFullScreenChange]);
	(0, import_react.useEffect)(() => {
		if (!activeNote) {
			setHistoryStack(createEditHistory(null, ""));
			return;
		}
		setHistoryStack((prev) => prev.noteId === activeNote.id ? prev : createEditHistory(activeNote.id, activeNote.content));
	}, [activeNote?.id]);
	useScrollLock(focusReadOpen);
	useBackHandler(() => {
		if (focusReadOpen) {
			setFocusReadOpen(false);
			return true;
		}
		return false;
	}, focusReadOpen, { dismissOnEscape: true });
	useBackHandler(() => {
		if (isMobileNoteOpen) {
			setMobilePane("browse");
			return true;
		}
		return false;
	}, isMobileNoteOpen);
	const todayIso = formatLocalDateIso();
	const dailyNoteExistsToday = (0, import_react.useMemo)(() => notes.some((n) => n.dailyDateIso === todayIso), [notes, todayIso]);
	const noteCountsByNotebook = (0, import_react.useMemo)(() => {
		const counts = /* @__PURE__ */ new Map();
		for (const note of notes) if (note.notebookId) counts.set(note.notebookId, (counts.get(note.notebookId) ?? 0) + 1);
		return counts;
	}, [notes]);
	const unfiledNoteCount = (0, import_react.useMemo)(() => notes.filter((n) => !n.notebookId).length, [notes]);
	const dailyNoteCount = (0, import_react.useMemo)(() => notes.filter((n) => Boolean(n.isDailyNote || n.dailyDateIso)).length, [notes]);
	const wikilinkCandidates = (0, import_react.useMemo)(() => {
		if (!wikilinkTrigger) return [];
		const q = wikilinkTrigger.query.trim().toLowerCase();
		return notes.filter((n) => !activeNote || n.id !== activeNote.id).filter((n) => !q || n.title.toLowerCase().includes(q)).slice(0, 6);
	}, [
		wikilinkTrigger,
		notes,
		activeNote
	]);
	const availableFoldersForActiveNote = (0, import_react.useMemo)(() => {
		if (!activeNote) return [];
		return folders.filter((f) => activeNote.notebookId ? !f.notebookId || f.notebookId === activeNote.notebookId : true).map((f) => ({
			id: f.id,
			pathLabel: getFolderBreadcrumbPath(f.id, folders).join(" / ") || f.name
		})).sort((a, b) => a.pathLabel.localeCompare(b.pathLabel));
	}, [activeNote, folders]);
	const activeNoteGraph = (0, import_react.useMemo)(() => {
		if (!activeNote) return {
			outgoing: [],
			backlinks: []
		};
		return linkGraph.byNoteId.get(activeNote.id) ?? {
			outgoing: [],
			backlinks: []
		};
	}, [activeNote, linkGraph]);
	const activeNotebookMeta = (0, import_react.useMemo)(() => activeNote?.notebookId ? notebooksById.get(activeNote.notebookId) ?? null : null, [activeNote?.notebookId, notebooksById]);
	const activeFolderLabel = (0, import_react.useMemo)(() => {
		if (!activeNote?.folderId) return null;
		const path = getFolderBreadcrumbPath(activeNote.folderId, folders);
		return path.length > 0 ? path.join(" / ") : null;
	}, [activeNote?.folderId, folders]);
	const activeFilterFolderName = (0, import_react.useMemo)(() => {
		if (activeFolderId === "all") return null;
		return folders.find((f) => f.id === activeFolderId)?.name ?? null;
	}, [activeFolderId, folders]);
	const activeFilterCount = (activeNotebookId !== "all" ? 1 : 0) + (activeFolderId !== "all" ? 1 : 0) + (activeTag ? 1 : 0);
	const markSavedFeedback = (0, import_react.useCallback)((immediate) => {
		if (saveIndicatorTimerRef.current !== null) window.clearTimeout(saveIndicatorTimerRef.current);
		if (immediate) {
			setSaveState("saved");
			saveIndicatorTimerRef.current = window.setTimeout(() => setSaveState("idle"), 1600);
		} else {
			setSaveState("saving");
			saveIndicatorTimerRef.current = window.setTimeout(() => {
				setSaveState("saved");
				saveIndicatorTimerRef.current = window.setTimeout(() => setSaveState("idle"), 1400);
			}, 450);
		}
	}, []);
	const openExistingNoteInReadMode = (0, import_react.useCallback)((noteId) => {
		setActiveNoteId(noteId);
		setNoteMode("read");
		setMobilePane("editor");
		setWikilinkTrigger(null);
	}, []);
	const handleCreateNote = (0, import_react.useCallback)((overrides) => {
		const now = Date.now();
		const targetNotebookId = activeNotebookId !== "all" && activeNotebookId !== "daily" && activeNotebookId !== "unfiled" ? activeNotebookId : void 0;
		const targetFolderId = activeFolderId !== "all" ? activeFolderId : void 0;
		const initialContent = overrides?.content ?? "";
		const initialTags = mergeTagsWithInlineContent(activeTag ? [activeTag] : [], initialContent);
		const created = {
			id: createVaultEntityId("note"),
			title: overrides?.title?.trim() || "Untitled Note",
			content: initialContent,
			...targetNotebookId ? { notebookId: targetNotebookId } : {},
			...targetFolderId ? { folderId: targetFolderId } : {},
			tags: initialTags,
			bookCitations: [],
			pinned: false,
			createdAt: now,
			updatedAt: now
		};
		onSaveNoteImmediate(created);
		setActiveNoteId(created.id);
		setHistoryStack(createEditHistory(created.id, initialContent));
		setNoteMode("edit");
		setMobilePane("editor");
		setWikilinkTrigger(null);
		window.setTimeout(() => {
			if (!overrides?.title && titleInputRef.current) {
				titleInputRef.current.focus();
				titleInputRef.current.select();
			} else textareaRef.current?.focus();
		}, 45);
		return created;
	}, [
		activeNotebookId,
		activeFolderId,
		activeTag,
		onSaveNoteImmediate
	]);
	const handleOpenDaily = () => {
		const note = onOpenOrCreateDailyNote();
		setActiveNoteId(note.id);
		setHistoryStack(createEditHistory(note.id, note.content));
		const isFreshDaily = !note.content.trim();
		setNoteMode(isFreshDaily ? "edit" : "read");
		setMobilePane("editor");
		setWikilinkTrigger(null);
		if (isFreshDaily) window.setTimeout(() => textareaRef.current?.focus(), 45);
		onNotify?.({
			tone: "info",
			message: `Opened Daily Study Log (${note.dailyDateIso ?? todayIso}).`
		});
	};
	const handleOpenOrCreateWikilinkTarget = (0, import_react.useCallback)((targetTitle) => {
		const key = normalizeNoteTitleKey(targetTitle);
		const existing = linkGraph.byNormalizedTitle.get(key);
		if (existing) {
			openExistingNoteInReadMode(existing.id);
			return;
		}
		const created = handleCreateNote({
			title: targetTitle.trim(),
			content: ""
		});
		onNotify?.({
			tone: "success",
			message: `Created linked note "${created.title}".`
		});
	}, [
		linkGraph.byNormalizedTitle,
		openExistingNoteInReadMode,
		handleCreateNote,
		onNotify
	]);
	const handleCreateNotebookSubmit = (e) => {
		e.preventDefault();
		const trimmed = newNotebookName.trim();
		if (!trimmed) return;
		const now = Date.now();
		const nb = {
			id: createVaultEntityId("nb"),
			name: trimmed,
			color: newNotebookColor,
			createdAt: now,
			updatedAt: now
		};
		onSaveNotebook(nb);
		setActiveNotebookId(nb.id);
		setActiveFolderId("all");
		setNewNotebookName("");
		setShowNewNotebookForm(false);
		onNotify?.({
			tone: "success",
			message: `Created notebook "${nb.name}".`
		});
	};
	const handleCreateFolderSubmit = (e) => {
		e.preventDefault();
		const trimmed = newFolderName.trim();
		if (!trimmed) return;
		const now = Date.now();
		const scopedNotebookId = newFolderParentId ? folders.find((f) => f.id === newFolderParentId)?.notebookId : activeNotebookId !== "all" && activeNotebookId !== "daily" && activeNotebookId !== "unfiled" ? activeNotebookId : void 0;
		const folder = {
			id: createVaultEntityId("fld"),
			name: trimmed,
			...scopedNotebookId ? { notebookId: scopedNotebookId } : {},
			...newFolderParentId ? { parentId: newFolderParentId } : {},
			createdAt: now,
			updatedAt: now
		};
		onSaveFolder(folder);
		if (newFolderParentId) setExpandedFolderIds((prev) => new Set(prev).add(newFolderParentId));
		setActiveFolderId(folder.id);
		setNewFolderName("");
		setNewFolderParentId(null);
		setShowNewFolderForm(false);
		onNotify?.({
			tone: "success",
			message: `Created folder "${folder.name}".`
		});
	};
	const handleUpdateActiveNote = (0, import_react.useCallback)((patch, immediate = false) => {
		if (!activeNote) return;
		const nextContent = patch.content !== void 0 ? patch.content : activeNote.content;
		const baseTags = patch.tags !== void 0 ? patch.tags : activeNote.tags;
		const nextNote = {
			...activeNote,
			...patch,
			tags: mergeTagsWithInlineContent(baseTags, nextContent),
			updatedAt: Date.now()
		};
		if (immediate) onSaveNoteImmediate(nextNote);
		else onScheduleNoteAutosave(nextNote);
		markSavedFeedback(immediate);
	}, [
		activeNote,
		onSaveNoteImmediate,
		onScheduleNoteAutosave,
		markSavedFeedback
	]);
	const handleEnterEditMode = (0, import_react.useCallback)(() => {
		if (!activeNote) return;
		setNoteMode("edit");
		setHistoryStack((prev) => prev.noteId === activeNote.id ? prev : createEditHistory(activeNote.id, activeNote.content));
		window.setTimeout(() => {
			const target = textareaRef.current;
			if (target) target.focus();
		}, 35);
	}, [activeNote]);
	const handleDoneEditing = (0, import_react.useCallback)(() => {
		if (activeNote) {
			onSaveNoteImmediate(activeNote);
			markSavedFeedback(true);
		}
		setWikilinkTrigger(null);
		setNoteMode("read");
		if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
	}, [
		activeNote,
		onSaveNoteImmediate,
		markSavedFeedback
	]);
	const handleTextareaChange = (nextVal, selStart, selEnd) => {
		const start = selStart ?? nextVal.length;
		const end = selEnd ?? start;
		setHistoryStack((prev) => pushEditHistory(prev, {
			text: nextVal,
			selStart: start,
			selEnd: end,
			source: "typing"
		}));
		handleUpdateActiveNote({ content: nextVal }, false);
		if (selStart !== null) setWikilinkTrigger(detectWikilinkTrigger(nextVal, selStart));
		else setWikilinkTrigger(null);
	};
	const restoreCursorSelection = (start, end) => {
		window.setTimeout(() => {
			const target = textareaRef.current;
			if (!target) return;
			target.focus();
			target.setSelectionRange(start, end);
		}, 15);
	};
	const handleApplyMarkdownEdit = (0, import_react.useCallback)((kind) => {
		if (!activeNote) return;
		const el = textareaRef.current;
		const selStart = el ? el.selectionStart ?? activeNote.content.length : activeNote.content.length;
		const selEnd = el ? el.selectionEnd ?? selStart : selStart;
		const res = applyMarkdownEditAction(activeNote.content, kind, selStart, selEnd);
		setHistoryStack((prev) => {
			const seeded = pushEditHistory(prev, {
				text: activeNote.content,
				selStart,
				selEnd,
				source: "toolbar"
			});
			return pushEditHistory(seeded, {
				text: res.nextValue,
				selStart: res.nextCursorStart,
				selEnd: res.nextCursorEnd,
				source: "toolbar"
			});
		});
		handleUpdateActiveNote({ content: res.nextValue }, false);
		if (noteMode !== "edit") setNoteMode("edit");
		restoreCursorSelection(res.nextCursorStart, res.nextCursorEnd);
	}, [
		activeNote,
		handleUpdateActiveNote,
		noteMode
	]);
	const handleUndoEdit = (0, import_react.useCallback)(() => {
		if (!activeNote) return;
		const { nextStack, snapshot } = undoEditHistory(historyStack);
		if (!snapshot) return;
		setHistoryStack(nextStack);
		handleUpdateActiveNote({ content: snapshot.text }, false);
		setWikilinkTrigger(detectWikilinkTrigger(snapshot.text, snapshot.selStart));
		restoreCursorSelection(snapshot.selStart, snapshot.selEnd);
	}, [
		activeNote,
		historyStack,
		handleUpdateActiveNote
	]);
	const handleRedoEdit = (0, import_react.useCallback)(() => {
		if (!activeNote) return;
		const { nextStack, snapshot } = redoEditHistory(historyStack);
		if (!snapshot) return;
		setHistoryStack(nextStack);
		handleUpdateActiveNote({ content: snapshot.text }, false);
		setWikilinkTrigger(detectWikilinkTrigger(snapshot.text, snapshot.selStart));
		restoreCursorSelection(snapshot.selStart, snapshot.selEnd);
	}, [
		activeNote,
		historyStack,
		handleUpdateActiveNote
	]);
	const handleToggleChecklistAtLine = (0, import_react.useCallback)((lineIndex) => {
		if (!activeNote) return;
		const nextContent = toggleMarkdownChecklistLine(activeNote.content, lineIndex);
		if (nextContent === activeNote.content) return;
		setHistoryStack((prev) => pushEditHistory(prev, {
			text: nextContent,
			selStart: 0,
			selEnd: 0,
			source: "toolbar"
		}));
		handleUpdateActiveNote({ content: nextContent }, true);
	}, [activeNote, handleUpdateActiveNote]);
	const handleInsertWikilinkSelection = (targetTitle) => {
		if (!activeNote) return;
		const trigger = wikilinkTrigger;
		const content = activeNote.content;
		const replacement = `[[${targetTitle}]]`;
		let nextContent;
		let nextCursor;
		if (trigger) {
			nextContent = content.slice(0, trigger.startIdx) + replacement + content.slice(trigger.endIdx);
			nextCursor = trigger.startIdx + replacement.length;
		} else {
			const el = textareaRef.current;
			const start = el ? el.selectionStart ?? content.length : content.length;
			const end = el ? el.selectionEnd ?? content.length : content.length;
			nextContent = content.slice(0, start) + replacement + content.slice(end);
			nextCursor = start + replacement.length;
		}
		setHistoryStack((prev) => pushEditHistory(prev, {
			text: nextContent,
			selStart: nextCursor,
			selEnd: nextCursor,
			source: "toolbar"
		}));
		handleUpdateActiveNote({ content: nextContent }, true);
		setWikilinkTrigger(null);
		restoreCursorSelection(nextCursor, nextCursor);
	};
	const handleInsertWikilinkFromToolbar = () => {
		if (!activeNote) return;
		if (noteMode !== "edit") setNoteMode("edit");
		const el = textareaRef.current;
		const start = el ? el.selectionStart ?? activeNote.content.length : activeNote.content.length;
		const end = el ? el.selectionEnd ?? activeNote.content.length : activeNote.content.length;
		const selected = activeNote.content.slice(start, end).trim();
		const insertion = selected ? `[[${selected}]]` : "[[";
		const nextContent = activeNote.content.slice(0, start) + insertion + activeNote.content.slice(end);
		const cursorPos = start + insertion.length;
		setHistoryStack((prev) => pushEditHistory(prev, {
			text: nextContent,
			selStart: cursorPos,
			selEnd: cursorPos,
			source: "toolbar"
		}));
		handleUpdateActiveNote({ content: nextContent }, false);
		if (!selected) setWikilinkTrigger({
			startIdx: start,
			endIdx: cursorPos,
			query: ""
		});
		restoreCursorSelection(cursorPos, cursorPos);
	};
	const handleAddCitation = (citation, alsoInsertIntoBody) => {
		if (!activeNote) return;
		const nextCitations = [...activeNote.bookCitations, citation];
		let nextContent = activeNote.content;
		if (alsoInsertIntoBody) {
			const quoteLine = formatTextbookCitationMarkdown(citation);
			nextContent = nextContent.trimEnd() ? `${nextContent.trimEnd()}\n\n${quoteLine}\n` : `${quoteLine}\n`;
			setHistoryStack((prev) => pushEditHistory(prev, {
				text: nextContent,
				selStart: nextContent.length,
				selEnd: nextContent.length,
				source: "toolbar"
			}));
		}
		handleUpdateActiveNote({
			bookCitations: nextCitations,
			...alsoInsertIntoBody ? { content: nextContent } : {}
		}, true);
		onNotify?.({
			tone: "success",
			message: `Cited ${citation.bookTitle} (p. ${citation.pageNumber}).`
		});
	};
	const handleInsertPickedHighlight = (0, import_react.useCallback)((params) => {
		if (!activeNote) return;
		const el = textareaRef.current;
		const content = activeNote.content;
		const start = el ? el.selectionStart ?? content.length : content.length;
		const end = el ? el.selectionEnd ?? content.length : content.length;
		const before = content.slice(0, start).trimEnd();
		const after = content.slice(end).trimStart();
		const nextContent = [
			before,
			params.markdown,
			after
		].filter(Boolean).join("\n\n");
		const nextCitations = activeNote.bookCitations.some((c) => c.bookId === params.citation.bookId && c.pageNumber === params.citation.pageNumber && (c.topicId ?? "") === (params.citation.topicId ?? "")) ? activeNote.bookCitations : [...activeNote.bookCitations, {
			id: createVaultEntityId("cite"),
			...params.citation
		}];
		setHistoryStack((prev) => pushEditHistory(prev, {
			text: nextContent,
			selStart: nextContent.length,
			selEnd: nextContent.length,
			source: "toolbar"
		}));
		handleUpdateActiveNote({
			content: nextContent,
			bookCitations: nextCitations
		}, true);
		onNotify?.({
			tone: "success",
			message: `Inserted highlight from ${params.citation.bookTitle} (p. ${params.citation.pageNumber}).`
		});
	}, [
		activeNote,
		handleUpdateActiveNote,
		onNotify
	]);
	const handleToggleBionicNotes = (0, import_react.useCallback)(() => {
		setBionicConfig((prev) => {
			const next = {
				...prev,
				enabled: !prev.enabled
			};
			saveBionicConfig(next);
			return next;
		});
	}, []);
	const handleUpdateRulerConfig = (0, import_react.useCallback)((updater) => {
		setRulerConfig((prev) => {
			const next = updater(prev);
			saveReadingRulerConfig(next);
			return next;
		});
	}, []);
	const handleAdjustNoteFontSize = (0, import_react.useCallback)((delta) => {
		setNoteFontSize((prev) => {
			const next = Math.max(14, Math.min(22, prev + delta));
			try {
				localStorage.setItem(NOTE_FOCUS_FONT_SIZE_KEY, String(next));
			} catch {}
			return next;
		});
	}, []);
	const isNoteDockActive = Boolean(activeNote) && noteMode === "read" && noteDockOpen && (isMobileNoteOpen || isDesktopSplit);
	(0, import_react.useEffect)(() => {
		onNoteSpeechDockActiveChange?.(isNoteDockActive);
		return () => onNoteSpeechDockActiveChange?.(false);
	}, [isNoteDockActive, onNoteSpeechDockActiveChange]);
	const persistNoteDockOpen = (0, import_react.useCallback)((open) => {
		setNoteDockOpen(open);
		try {
			if (typeof localStorage !== "undefined") localStorage.setItem("vade_notes_follow_dock_v1", open ? "1" : "0");
		} catch {}
	}, []);
	const updateNoteSpeechPrefs = (0, import_react.useCallback)((updater) => {
		setLocalSpeechPrefs((prev) => {
			const next = saveSpeechPreferences(updater(prev));
			speechPrefsRef.current = next;
			onUpdateSpeechPreferences?.(next);
			return next;
		});
	}, [onUpdateSpeechPreferences]);
	const handleStopNoteSpeech = (0, import_react.useCallback)(() => {
		noteSpeechRunNonceRef.current += 1;
		pendingAutoSpeechRef.current = false;
		if (noteSpeechSessionRef.current) {
			noteSpeechSessionRef.current.stop();
			noteSpeechSessionRef.current = null;
		}
		noteSpeechChunksRef.current = [];
		noteSpeechChunkIdxRef.current = 0;
		setNoteSpeechStatus("idle");
		setNoteSpeechSource(null);
	}, []);
	(0, import_react.useEffect)(() => {
		if (!isNoteDockActive) {
			setPacerIsPlaying(false);
			handleStopNoteSpeech();
		}
	}, [isNoteDockActive, handleStopNoteSpeech]);
	(0, import_react.useEffect)(() => {
		setPacerIsPlaying(false);
		handleStopNoteSpeech();
		pacerCursorStore.setCursor(1, null, false);
	}, [
		activeNote?.id,
		handleStopNoteSpeech,
		pacerCursorStore
	]);
	const startNoteSpeechFromWord = (0, import_react.useCallback)((targetWordIndex = 0, preferLastChunk = false) => {
		if (!activeNote) return;
		const runNonce = ++noteSpeechRunNonceRef.current;
		setPacerIsPlaying(false);
		stopAllActiveVadeSpeech();
		if (noteSpeechSessionRef.current) {
			noteSpeechSessionRef.current.stop();
			noteSpeechSessionRef.current = null;
		}
		const words = noteWordsRef.current;
		const prefs = speechPrefsRef.current;
		const chunks = buildPageSpeechChunks(1, words, {
			expandClinicalNotation: prefs.expandClinicalNotation,
			customRules: prefs.customPronunciations
		});
		if (chunks.length === 0) {
			setNoteSpeechStatus("idle");
			onNotify?.({
				tone: "info",
				message: "Add readable text to this note before listening."
			});
			return;
		}
		let startChunkIdx = 0;
		if (preferLastChunk) startChunkIdx = chunks.length - 1;
		else if (targetWordIndex > 0) {
			const matchedIdx = chunks.findIndex((c) => c.endWordIndex >= targetWordIndex);
			startChunkIdx = matchedIdx >= 0 ? matchedIdx : 0;
		}
		const startWord = chunks[startChunkIdx].startWordIndex;
		pacerCursorStore.setCursor(1, startWord, true);
		noteSpeechChunksRef.current = chunks;
		noteSpeechChunkIdxRef.current = startChunkIdx;
		const session = startHybridSpeechSession({
			chunks,
			startChunkIndex: startChunkIdx,
			prefs,
			mediaContext: {
				title: activeNote.title || "Study Note",
				subtitle: activeNotebookMeta?.name ?? "Personal Study Notes"
			},
			callbacks: {
				onStatusChange: (snap) => {
					if (noteSpeechRunNonceRef.current !== runNonce) return;
					setNoteSpeechStatus(snap.status);
					setNoteSpeechSource(snap.source);
					noteSpeechChunkIdxRef.current = snap.chunkIndex;
				},
				onWordChange: (_chunkPg, wordIdx) => {
					if (noteSpeechRunNonceRef.current !== runNonce) return;
					pacerCursorStore.setCursor(1, wordIdx, false);
				},
				onChunkStart: (chunk) => {
					if (noteSpeechRunNonceRef.current !== runNonce) return;
					noteSpeechChunkIdxRef.current = chunk.chunkIndex;
				},
				onSpeechUnavailable: (info) => {
					if (noteSpeechRunNonceRef.current !== runNonce) return;
					noteSpeechSessionRef.current = null;
					setNoteSpeechStatus("idle");
					setNoteSpeechSource(null);
					onNotify?.({
						tone: "warning",
						message: info.message,
						...info.platform === "android" ? {
							actionLabel: "TTS Settings",
							onAction: () => {
								openAndroidTtsSettings();
							}
						} : {}
					});
				},
				onSequenceComplete: () => {
					if (noteSpeechRunNonceRef.current !== runNonce) return;
					noteSpeechSessionRef.current = null;
					setNoteSpeechStatus("idle");
				},
				onRequestPrevTrack: () => {
					startNoteSpeechFromWord(0, false);
				},
				onRequestNextTrack: () => {
					noteSpeechSessionRef.current?.stop();
					noteSpeechSessionRef.current = null;
					setNoteSpeechStatus("idle");
				}
			}
		});
		if (noteSpeechRunNonceRef.current !== runNonce) {
			session.stop();
			return;
		}
		noteSpeechSessionRef.current = session;
	}, [
		activeNote,
		activeNotebookMeta?.name,
		onNotify,
		pacerCursorStore
	]);
	(0, import_react.useEffect)(() => {
		noteSpeechSessionRef.current?.updatePreferences(localSpeechPrefs);
	}, [localSpeechPrefs]);
	(0, import_react.useEffect)(() => {
		if (!isNoteDockActive || localSpeechPrefs.dockMode === "speech" || !pacerIsPlaying) {
			if (pacerTimerRef.current !== null) {
				window.clearTimeout(pacerTimerRef.current);
				pacerTimerRef.current = null;
			}
			return;
		}
		let cancelled = false;
		const scheduleNextTick = () => {
			if (cancelled || !pacerIsPlayingRef.current) return;
			const words = noteWordsRef.current;
			if (words.length === 0) {
				setPacerIsPlaying(false);
				return;
			}
			const snap = pacerCursorStore.getSnapshot();
			const curIdx = snap.wordIndex ?? findFirstReadableWordIndex(words);
			if (curIdx === null) {
				setPacerIsPlaying(false);
				return;
			}
			if (snap.wordIndex === null) pacerCursorStore.setCursor(1, curIdx, false);
			const chunkTexts = resolveReadableWordRange(words, curIdx, pacerConfig.chunkSize).map((i) => words[i]?.text ?? "").filter(Boolean);
			const dwellMs = computePacerChunkDwellMs(chunkTexts, pacerConfig.wpm, pacerConfig.punctuationPauses);
			pacerTimerRef.current = window.setTimeout(() => {
				if (cancelled || !pacerIsPlayingRef.current) return;
				const latestWords = noteWordsRef.current;
				const nextIdx = findNextReadableWordIndex(latestWords, curIdx, 1, pacerConfig.chunkSize);
				if (nextIdx === null) {
					setPacerIsPlaying(false);
					onNotify?.({
						tone: "info",
						message: "Reached end of note."
					});
					return;
				}
				pacerCursorStore.setCursor(1, nextIdx, false);
				scheduleNextTick();
			}, dwellMs);
		};
		scheduleNextTick();
		return () => {
			cancelled = true;
			if (pacerTimerRef.current !== null) {
				window.clearTimeout(pacerTimerRef.current);
				pacerTimerRef.current = null;
			}
		};
	}, [
		isNoteDockActive,
		localSpeechPrefs.dockMode,
		pacerIsPlaying,
		pacerConfig.wpm,
		pacerConfig.chunkSize,
		pacerConfig.punctuationPauses,
		noteWordsVersion,
		pacerCursorStore,
		onNotify
	]);
	const handleNotePacerWordsChange = (0, import_react.useCallback)((words) => {
		noteWordsRef.current = words;
		setNoteWordsCount(words.length);
		setNoteWordsVersion((v) => v + 1);
		const snap = pacerCursorStore.getSnapshot();
		if (words.length === 0) {
			if (snap.wordIndex !== null) pacerCursorStore.setCursor(1, null, false);
			pendingAutoSpeechRef.current = false;
			return;
		}
		if (snap.wordIndex === null || snap.wordIndex >= words.length) {
			const first = findFirstReadableWordIndex(words);
			if (first !== null) pacerCursorStore.setCursor(1, first, false);
		}
		if (pendingAutoSpeechRef.current) {
			pendingAutoSpeechRef.current = false;
			const nextSnap = pacerCursorStore.getSnapshot();
			startNoteSpeechFromWord(nextSnap.wordIndex ?? 0, false);
		}
	}, [pacerCursorStore, startNoteSpeechFromWord]);
	const handleToggleNotePacerPlay = (0, import_react.useCallback)(() => {
		if (!isNoteDockActive) return;
		handleStopNoteSpeech();
		if (pacerIsPlayingRef.current) {
			setPacerIsPlaying(false);
			return;
		}
		const words = noteWordsRef.current;
		const first = findFirstReadableWordIndex(words);
		if (first === null) {
			onNotify?.({
				tone: "info",
				message: "No readable text in this note."
			});
			return;
		}
		const snap = pacerCursorStore.getSnapshot();
		if (snap.wordIndex === null || snap.wordIndex >= words.length) pacerCursorStore.setCursor(1, first, true);
		setPacerIsPlaying(true);
	}, [
		isNoteDockActive,
		handleStopNoteSpeech,
		pacerCursorStore,
		onNotify
	]);
	const handleStepNotePacer = (0, import_react.useCallback)((direction) => {
		const words = noteWordsRef.current;
		if (words.length === 0) return;
		const snap = pacerCursorStore.getSnapshot();
		const nextIdx = snap.wordIndex !== null ? findNextReadableWordIndex(words, snap.wordIndex, direction, pacerConfig.chunkSize) : direction === 1 ? findFirstReadableWordIndex(words) : findLastReadableChunkStartIndex(words, pacerConfig.chunkSize);
		if (nextIdx !== null) pacerCursorStore.setCursor(1, nextIdx, true);
		else setPacerIsPlaying(false);
	}, [pacerConfig.chunkSize, pacerCursorStore]);
	const handleStepNotePacerSentence = (0, import_react.useCallback)((direction) => {
		const words = noteWordsRef.current;
		if (words.length === 0) return;
		const snap = pacerCursorStore.getSnapshot();
		const nextIdx = findNextSentenceStartWordIndex(words, snap.wordIndex, direction);
		if (nextIdx !== null) pacerCursorStore.setCursor(1, nextIdx, true);
		else setPacerIsPlaying(false);
	}, [pacerCursorStore]);
	const handleAdjustNotePacerWpm = (0, import_react.useCallback)((delta) => {
		setPacerConfig((prev) => {
			const next = {
				...prev,
				wpm: Math.max(120, Math.min(600, prev.wpm + delta))
			};
			saveWordPacerConfig(next);
			return next;
		});
	}, []);
	const handleCycleNotePacerChunkSize = (0, import_react.useCallback)(() => {
		setPacerConfig((prev) => {
			const nextChunk = prev.chunkSize === 1 ? 2 : prev.chunkSize === 2 ? 3 : 1;
			const next = {
				...prev,
				chunkSize: nextChunk
			};
			saveWordPacerConfig(next);
			return next;
		});
	}, []);
	const handleToggleNoteSpeechPlay = (0, import_react.useCallback)(() => {
		if (!isNoteDockActive) return;
		if (noteSpeechStatusRef.current === "playing" || noteSpeechStatusRef.current === "loading") {
			noteSpeechSessionRef.current?.pause();
			return;
		}
		if (noteSpeechStatusRef.current === "paused" && noteSpeechSessionRef.current) {
			noteSpeechSessionRef.current.resume();
			return;
		}
		const snap = pacerCursorStore.getSnapshot();
		startNoteSpeechFromWord(snap.wordIndex ?? 0, false);
	}, [
		isNoteDockActive,
		pacerCursorStore,
		startNoteSpeechFromWord
	]);
	const handleNoteSpeechStepWord = (0, import_react.useCallback)((direction) => {
		const words = noteWordsRef.current;
		if (words.length === 0) return;
		const snap = pacerCursorStore.getSnapshot();
		const nextWordIdx = snap.wordIndex !== null ? findNextReadableWordIndex(words, snap.wordIndex, direction, 1) : direction === 1 ? findFirstReadableWordIndex(words) : findLastReadableChunkStartIndex(words, 1);
		if (nextWordIdx === null) return;
		pacerCursorStore.setCursor(1, nextWordIdx, true);
		if (noteSpeechSessionRef.current) {
			if (!noteSpeechSessionRef.current.jumpToWord(nextWordIdx) && noteSpeechStatusRef.current !== "paused") startNoteSpeechFromWord(nextWordIdx, false);
		}
	}, [pacerCursorStore, startNoteSpeechFromWord]);
	const handleNoteSpeechStepSentence = (0, import_react.useCallback)((direction) => {
		const chunks = noteSpeechChunksRef.current;
		const curChunkIdx = noteSpeechChunkIdxRef.current;
		if (noteSpeechSessionRef.current && chunks.length > 0) {
			const targetIdx = curChunkIdx + direction;
			if (targetIdx >= 0 && targetIdx < chunks.length) noteSpeechSessionRef.current.jumpToChunk(targetIdx);
			return;
		}
		const words = noteWordsRef.current;
		const snap = pacerCursorStore.getSnapshot();
		const nextSentenceIdx = findNextSentenceStartWordIndex(words, snap.wordIndex, direction);
		if (nextSentenceIdx !== null) startNoteSpeechFromWord(nextSentenceIdx, false);
	}, [pacerCursorStore, startNoteSpeechFromWord]);
	const handleChangeNoteDockMode = (0, import_react.useCallback)((nextMode) => {
		if (nextMode === "speech") setPacerIsPlaying(false);
		else handleStopNoteSpeech();
		updateNoteSpeechPrefs((prev) => ({
			...prev,
			dockMode: nextMode
		}));
	}, [handleStopNoteSpeech, updateNoteSpeechPrefs]);
	const handleNoteSelectWord = (0, import_react.useCallback)((wordIndex) => {
		const words = noteWordsRef.current;
		const resolvedIdx = (words.length > 0 ? resolveReadableWordRange(words, wordIndex, 1) : [wordIndex])[0] ?? wordIndex;
		pacerCursorStore.setCursor(1, resolvedIdx, true);
		if (speechPrefsRef.current.dockMode === "speech" && (noteSpeechSessionRef.current !== null || noteSpeechStatusRef.current !== "idle")) startNoteSpeechFromWord(resolvedIdx, false);
	}, [pacerCursorStore, startNoteSpeechFromWord]);
	const handleTopListenButtonClick = (0, import_react.useCallback)(() => {
		if (!activeNote) return;
		if (noteMode === "edit") handleDoneEditing();
		if (noteSpeechStatusRef.current === "playing" || noteSpeechStatusRef.current === "loading") {
			noteSpeechSessionRef.current?.pause();
			return;
		}
		if (pacerIsPlayingRef.current) {
			setPacerIsPlaying(false);
			return;
		}
		if (noteSpeechStatusRef.current === "paused" && noteSpeechSessionRef.current) {
			persistNoteDockOpen(true);
			updateNoteSpeechPrefs((prev) => ({
				...prev,
				dockMode: "speech"
			}));
			noteSpeechSessionRef.current.resume();
			return;
		}
		updateNoteSpeechPrefs((prev) => ({
			...prev,
			dockMode: "speech"
		}));
		if (isNoteDockActive && noteWordsRef.current.length > 0) {
			const snap = pacerCursorStore.getSnapshot();
			startNoteSpeechFromWord(snap.wordIndex ?? 0, false);
		} else {
			pendingAutoSpeechRef.current = true;
			persistNoteDockOpen(true);
		}
	}, [
		activeNote,
		noteMode,
		handleDoneEditing,
		persistNoteDockOpen,
		updateNoteSpeechPrefs,
		isNoteDockActive,
		pacerCursorStore,
		startNoteSpeechFromWord
	]);
	const handleToggleFollowListenDock = (0, import_react.useCallback)(() => {
		if (noteDockOpen) {
			setPacerIsPlaying(false);
			handleStopNoteSpeech();
			persistNoteDockOpen(false);
		} else {
			if (noteMode === "edit") handleDoneEditing();
			persistNoteDockOpen(true);
		}
	}, [
		noteDockOpen,
		noteMode,
		handleDoneEditing,
		handleStopNoteSpeech,
		persistNoteDockOpen
	]);
	const handleCloseNoteDock = (0, import_react.useCallback)(() => {
		setPacerIsPlaying(false);
		handleStopNoteSpeech();
		persistNoteDockOpen(false);
	}, [handleStopNoteSpeech, persistNoteDockOpen]);
	const resolveEmbedNoteForReader = (0, import_react.useCallback)((target) => {
		const clean = target.trim();
		if (!clean) return null;
		const match = linkGraph.byNormalizedTitle.get(normalizeNoteTitleKey(clean));
		if (!match || activeNote && match.id === activeNote.id) return null;
		return {
			title: match.title,
			content: match.content
		};
	}, [linkGraph.byNormalizedTitle, activeNote]);
	const handleCreateFlashcardFromActiveNote = (0, import_react.useCallback)(() => {
		if (!activeNote || !onCreateFlashcardFromNote) return;
		const el = textareaRef.current;
		const selStart = el?.selectionStart ?? 0;
		const selEnd = el?.selectionEnd ?? 0;
		const sourceText = ((noteMode === "edit" && selEnd > selStart ? activeNote.content.slice(selStart, selEnd).trim() : "") || activeNote.content).trim();
		if (!sourceText) {
			onNotify?.({
				tone: "info",
				message: "Write or select text in your note first."
			});
			return;
		}
		const primaryCite = activeNote.bookCitations[0];
		onCreateFlashcardFromNote({
			sourceText,
			noteContext: activeNote.title || void 0,
			bookId: primaryCite ? primaryCite.bookId : "__study_note__",
			bookTitle: primaryCite ? primaryCite.bookTitle : "Study Notes",
			topicId: primaryCite ? primaryCite.topicId ?? activeNote.id : activeNote.id,
			topicTitle: primaryCite ? primaryCite.topicTitle ?? (activeNote.title || "Study Note") : activeNote.title || "Untitled Note",
			pageNumber: primaryCite ? primaryCite.pageNumber : 1
		});
	}, [
		activeNote,
		noteMode,
		onCreateFlashcardFromNote,
		onNotify
	]);
	const handleFocusOpenWikilink = (0, import_react.useCallback)((targetTitle) => {
		if (activeNote) setFocusHistoryIds((prev) => [...prev.slice(-14), activeNote.id]);
		handleOpenOrCreateWikilinkTarget(targetTitle);
	}, [activeNote, handleOpenOrCreateWikilinkTarget]);
	const handleExportActiveNoteMarkdown = async () => {
		if (!activeNote) return;
		const markdown = exportStudyNoteToMarkdown(activeNote, {
			notebooks,
			folders
		});
		const fileName = toSafeMarkdownFileName(activeNote.title, "study-note");
		await saveTextFileWithAndroidSafFallback(fileName, markdown, "text/markdown");
		onNotify?.({
			tone: "success",
			message: `Exported "${fileName}".`
		});
	};
	const handleCopyActiveNoteMarkdown = async () => {
		if (!activeNote) return;
		const markdown = exportStudyNoteToMarkdown(activeNote, {
			notebooks,
			folders
		});
		if (await copyTextWithFallback(markdown)) {
			setCopiedNoteId(activeNote.id);
			onNotify?.({
				tone: "success",
				message: "Copied study note Markdown to clipboard."
			});
			window.setTimeout(() => setCopiedNoteId(null), 1800);
		} else handleExportActiveNoteMarkdown();
	};
	const handleExportVaultCollection = async () => {
		const targetNotes = filteredNotes.length > 0 ? filteredNotes : notes;
		if (targetNotes.length === 0) return;
		const scopeLabel = activeNotebookId === "daily" ? "Daily Study Logs" : activeNotebookId === "unfiled" ? "Unfiled" : activeNotebookId !== "all" ? notebooksById.get(activeNotebookId)?.name : activeTag ? `#${activeTag}` : "All Study Notes";
		const markdown = exportStudyNotesCollectionToMarkdown(targetNotes, {
			notebooks,
			folders,
			scopeLabel
		});
		const fileName = `vade-study-notes-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.md`;
		await saveTextFileWithAndroidSafFallback(fileName, markdown, "text/markdown");
		onNotify?.({
			tone: "success",
			message: `Exported ${targetNotes.length} study note${targetNotes.length === 1 ? "" : "s"} to Markdown.`
		});
	};
	const renderFolderTreeNodes = (nodes, closeDrawerOnSelect = false) => nodes.map((node) => {
		const hasChildren = node.children.length > 0;
		const expanded = expandedFolderIds.has(node.folder.id);
		const isSelected = activeFolderId === node.folder.id;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			style: { paddingLeft: `${Math.min(node.depth, 4) * 14 + 4}px` },
			className: `group flex items-center gap-1 rounded-xl pr-1 transition-colors ${isSelected ? "bg-[#1E4D45]/10 dark:bg-[#4DA897]/15 eink:bg-black eink-dark:bg-white text-[#1E4D45] dark:text-[#7CD0BF] eink:text-white eink-dark:text-black" : "text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100/80 dark:hover:bg-[#192029]"}`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => {
						if (!hasChildren) return;
						setExpandedFolderIds((prev) => {
							const next = new Set(prev);
							if (next.has(node.folder.id)) next.delete(node.folder.id);
							else next.add(node.folder.id);
							return next;
						});
					},
					"aria-label": hasChildren ? `Toggle ${node.folder.name}` : void 0,
					className: `min-h-[40px] min-w-[30px] flex items-center justify-center rounded-lg shrink-0 ${hasChildren ? "opacity-80 hover:opacity-100" : "opacity-0 pointer-events-none"}`,
					children: expanded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
						className: "w-3.5 h-3.5",
						"aria-hidden": "true"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
						className: "w-3.5 h-3.5",
						"aria-hidden": "true"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => {
						setActiveFolderId(isSelected ? "all" : node.folder.id);
						if (hasChildren && !expanded) setExpandedFolderIds((prev) => new Set(prev).add(node.folder.id));
						if (closeDrawerOnSelect) setShowVaultDrawer(false);
					},
					className: "flex-1 min-w-0 min-h-[40px] flex items-center gap-2 text-left text-xs sm:text-sm font-medium",
					children: [
						isSelected ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderOpen, {
							className: "w-3.5 h-3.5 shrink-0",
							"aria-hidden": "true"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Folder, {
							className: "w-3.5 h-3.5 shrink-0 opacity-75",
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate flex-1",
							children: node.folder.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `font-mono-num text-[11px] shrink-0 ${isSelected ? "opacity-90" : "text-slate-400 dark:text-slate-500"}`,
							children: node.recursiveNoteCount
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					title: `New subfolder inside ${node.folder.name}`,
					"aria-label": `New subfolder inside ${node.folder.name}`,
					onClick: () => {
						setNewFolderParentId(node.folder.id);
						setShowNewFolderForm(true);
					},
					className: "min-h-[38px] min-w-[32px] flex items-center justify-center rounded-lg opacity-75 lg:opacity-0 lg:group-hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/10 shrink-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
						className: "w-3.5 h-3.5",
						"aria-hidden": "true"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					title: `Delete folder ${node.folder.name}`,
					"aria-label": `Delete folder ${node.folder.name}`,
					onClick: () => {
						onDeleteFolder(node.folder.id);
						if (activeFolderId === node.folder.id) setActiveFolderId("all");
					},
					className: "min-h-[38px] min-w-[32px] flex items-center justify-center rounded-lg opacity-75 lg:opacity-0 lg:group-hover:opacity-100 hover:text-rose-600 dark:hover:text-rose-400 shrink-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
						className: "w-3.5 h-3.5",
						"aria-hidden": "true"
					})
				})
			]
		}), hasChildren && expanded && renderFolderTreeNodes(node.children, closeDrawerOnSelect)] }, node.folder.id);
	});
	const canUndo = canUndoEditHistory(historyStack);
	const canRedo = canRedoEditHistory(historyStack);
	const isSpeechActive = noteSpeechStatus === "playing" || noteSpeechStatus === "loading";
	const isSpeakingThisNote = noteSpeechStatus !== "idle";
	const isFollowingOrSpeaking = isSpeechActive || pacerIsPlaying;
	const wordCount = activeNote ? countStudyNoteWords(activeNote.content) : 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-testid": "study-notes-workspace",
		className: isMobileNoteOpen ? "" : "mt-4 lg:mt-5",
		children: [
			!isMobileNoteOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-[#1E252D] eink:border-black eink-dark:border-white",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 min-w-0 flex-1 sm:flex-initial",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": "daily-study-log-btn",
								onClick: handleOpenDaily,
								className: "inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 rounded-xl border border-[#1E4D45]/35 dark:border-[#4DA897]/45 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[#1E4D45]/[0.07] dark:bg-[#4DA897]/15 eink:bg-white eink-dark:bg-black text-xs font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white hover:bg-[#1E4D45]/12 transition-colors whitespace-nowrap shrink-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, {
										className: "w-4 h-4 shrink-0",
										"aria-hidden": "true"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "hidden sm:inline",
										children: dailyNoteExistsToday ? `Today's Log (${todayIso})` : `Daily Note (${todayIso})`
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "sm:hidden",
										children: "Daily Note"
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": "new-study-note-btn",
								onClick: () => handleCreateNote(),
								className: "inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold transition-colors whitespace-nowrap shrink-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "New Note" })]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": "study-vault-drawer-trigger",
							onClick: () => setShowVaultDrawer(true),
							className: `lg:hidden inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 rounded-xl border text-xs font-medium shrink-0 transition-colors ${activeFilterCount > 0 ? "border-[#1E4D45]/45 dark:border-[#4DA897]/50 eink:border-black eink-dark:border-white bg-[#1E4D45]/10 dark:bg-[#4DA897]/15 eink:bg-black eink-dark:bg-white text-[#1E4D45] dark:text-[#7CD0BF] eink:text-white eink-dark:text-black" : "border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, {
								className: "w-4 h-4 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Vault", activeFilterCount > 0 ? ` (${activeFilterCount})` : ""] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "hidden lg:flex items-center gap-2 shrink-0",
							children: [onImportVault && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setShowObsidianImport(true),
								"data-testid": "open-obsidian-import-btn",
								className: "inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129] whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Import Vault" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: notes.length === 0,
								onClick: () => void handleExportVaultCollection(),
								"data-testid": "export-study-vault-md-btn",
								className: "inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129] disabled:opacity-45 whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Export Notes .md" })]
							})]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:hidden space-y-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative flex items-center",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
									className: "w-4 h-4 text-slate-400 dark:text-slate-500 eink:text-black eink-dark:text-white absolute left-3.5 pointer-events-none",
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: searchQuery,
									onChange: (e) => setSearchQuery(e.target.value),
									placeholder: "Search notes, #tags, citations...",
									"aria-label": "Filter study notes",
									"data-testid": "study-notes-mobile-search-input",
									className: "w-full min-h-[44px] pl-10 pr-10 rounded-xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400"
								}),
								searchQuery && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-label": "Clear note filter",
									onClick: () => setSearchQuery(""),
									className: "absolute right-1 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							role: "tablist",
							"aria-label": "Filter notes by notebook",
							className: "flex flex-nowrap items-center gap-1.5 overflow-x-auto overscroll-x-contain vade-no-scrollbar pb-0.5",
							children: [[
								{
									id: "all",
									label: "All",
									count: notes.length
								},
								{
									id: "daily",
									label: "Daily Logs",
									count: dailyNoteCount
								},
								{
									id: "unfiled",
									label: "Unfiled",
									count: unfiledNoteCount
								}
							].map((scope) => {
								const active = activeNotebookId === scope.id;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									role: "tab",
									"aria-selected": active,
									onClick: () => {
										setActiveNotebookId(scope.id);
										setActiveFolderId("all");
									},
									className: `inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl border text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${active ? "border-[#1E4D45] bg-[#1E4D45] text-white dark:border-[#4DA897] dark:bg-[#4DA897] dark:text-[#0B0E11] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black font-semibold" : "border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: scope.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono-num text-[11px] opacity-80",
										children: scope.count
									})]
								}, scope.id);
							}), notebooks.map((nb) => {
								const active = activeNotebookId === nb.id;
								const meta = STUDY_NOTEBOOK_COLOR_META[nb.color];
								const count = noteCountsByNotebook.get(nb.id) ?? 0;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									role: "tab",
									"aria-selected": active,
									onClick: () => {
										setActiveNotebookId(nb.id);
										setActiveFolderId("all");
									},
									className: `inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl border text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${active ? "border-[#1E4D45] bg-[#1E4D45] text-white dark:border-[#4DA897] dark:bg-[#4DA897] dark:text-[#0B0E11] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black font-semibold" : "border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-2 h-2 rounded-full border border-black/20 shrink-0",
											style: { backgroundColor: meta.swatchHex },
											"aria-hidden": "true"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: nb.name }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-mono-num text-[11px] opacity-80",
											children: count
										})
									]
								}, nb.id);
							})]
						}),
						(activeFilterFolderName || activeTag) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300 px-0.5",
							children: [activeFilterFolderName && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setActiveFolderId("all"),
								className: "inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-lg border border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white bg-white dark:bg-[#14191F]",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Folder, {
										className: "w-3.5 h-3.5",
										"aria-hidden": "true"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: activeFilterFolderName }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
										className: "w-3 h-3 opacity-70",
										"aria-hidden": "true"
									})
								]
							}), activeTag && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setActiveTag(null),
								className: "inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-lg border border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white bg-white dark:bg-[#14191F] font-mono-num",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["#", activeTag] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
									className: "w-3 h-3 opacity-70",
									"aria-hidden": "true"
								})]
							})]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: isMobileNoteOpen ? "" : "mt-3 lg:mt-5 grid grid-cols-1 lg:grid-cols-[310px_minmax(0,1fr)] gap-5 items-start",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					"data-testid": "study-notes-rail",
					className: `${mobilePane === "editor" ? "hidden lg:block" : "block"} rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200/90 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white overflow-hidden`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "hidden lg:block p-3 border-b border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative flex items-center",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
										className: "w-4 h-4 text-slate-400 dark:text-slate-500 eink:text-black eink-dark:text-white absolute left-3 pointer-events-none",
										"aria-hidden": "true"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: searchQuery,
										onChange: (e) => setSearchQuery(e.target.value),
										placeholder: "Filter notes, #tags, citations...",
										"aria-label": "Filter study notes",
										"data-testid": "study-notes-search-input",
										className: "w-full min-h-[42px] pl-9 pr-8 rounded-xl bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400"
									}),
									searchQuery && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"aria-label": "Clear note filter",
										onClick: () => setSearchQuery(""),
										className: "absolute right-1 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" })
									})
								]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "hidden lg:block p-3 border-b border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white space-y-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between px-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
										children: "Notebooks"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										"data-testid": "add-notebook-toggle-btn",
										onClick: () => setShowNewNotebookForm((v) => !v),
										"aria-label": "Create color-coded study notebook",
										className: "inline-flex items-center gap-1 min-h-[34px] px-2 rounded-lg text-[11px] font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
											className: "w-3.5 h-3.5",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Add" })]
									})]
								}),
								showNewNotebookForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
									onSubmit: handleCreateNotebookSubmit,
									className: "pt-1 pb-2 space-y-2 border-b border-slate-100 dark:border-[#1E252D]",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											value: newNotebookName,
											onChange: (e) => setNewNotebookName(e.target.value),
											placeholder: "Notebook name (e.g. ICU Pearls)",
											"aria-label": "New notebook name",
											"data-testid": "new-notebook-name-input",
											className: "w-full min-h-[40px] px-2.5 rounded-lg bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex flex-wrap gap-1",
											role: "group",
											"aria-label": "Notebook color",
											children: NOTEBOOK_COLOR_ORDER.map((col) => {
												const meta = STUDY_NOTEBOOK_COLOR_META[col];
												return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => setNewNotebookColor(col),
													className: `inline-flex items-center gap-1 min-h-[32px] px-2 rounded-lg text-[11px] border ${newNotebookColor === col ? "border-[#1E4D45] bg-[#1E4D45]/10 dark:border-[#4DA897] dark:bg-[#4DA897]/20 eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black font-semibold" : "border-slate-200 dark:border-[#26303B] text-slate-600 dark:text-slate-300"}`,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "w-2.5 h-2.5 rounded-full border border-black/20 shrink-0",
														style: { backgroundColor: meta.swatchHex },
														"aria-hidden": "true"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: meta.label })]
												}, col);
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-end gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setShowNewNotebookForm(false),
												className: "min-h-[36px] px-2.5 rounded-lg text-[11px] text-slate-500 hover:bg-slate-200/60 dark:hover:bg-[#1D252F]",
												children: "Cancel"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "submit",
												"data-testid": "create-notebook-submit-btn",
												className: "min-h-[36px] px-3 rounded-lg bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-[11px] font-semibold",
												children: "Create"
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-0.5",
									children: [[
										{
											id: "all",
											label: "All Study Notes",
											count: notes.length
										},
										{
											id: "daily",
											label: "Daily Study Logs",
											count: dailyNoteCount
										},
										{
											id: "unfiled",
											label: "Unfiled",
											count: unfiledNoteCount
										}
									].map((scope) => {
										const active = activeNotebookId === scope.id;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												setActiveNotebookId(scope.id);
												setActiveFolderId("all");
											},
											className: `w-full min-h-[38px] px-2.5 rounded-xl flex items-center justify-between gap-2 text-xs transition-colors ${active ? "bg-[#1E4D45]/10 dark:bg-[#4DA897]/15 eink:bg-black eink-dark:bg-white text-[#1E4D45] dark:text-[#7CD0BF] eink:text-white eink-dark:text-black font-semibold" : "text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100/80 dark:hover:bg-[#192029]"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "truncate",
												children: scope.label
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-mono-num text-[11px] opacity-80 shrink-0",
												children: scope.count
											})]
										}, scope.id);
									}), notebooks.map((nb) => {
										const active = activeNotebookId === nb.id;
										const meta = STUDY_NOTEBOOK_COLOR_META[nb.color];
										const count = noteCountsByNotebook.get(nb.id) ?? 0;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: `group flex items-center gap-1 rounded-xl pr-1 transition-colors ${active ? "bg-[#1E4D45]/10 dark:bg-[#4DA897]/15 eink:bg-black eink-dark:bg-white text-[#1E4D45] dark:text-[#7CD0BF] eink:text-white eink-dark:text-black" : "text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100/80 dark:hover:bg-[#192029]"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => {
													setActiveNotebookId(nb.id);
													setActiveFolderId("all");
												},
												className: "flex-1 min-w-0 min-h-[38px] px-2.5 flex items-center gap-2 text-left text-xs font-medium",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "w-2.5 h-2.5 rounded-full border border-black/20 shrink-0",
														style: { backgroundColor: meta.swatchHex },
														"aria-hidden": "true"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "truncate flex-1",
														children: nb.name
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-mono-num text-[11px] opacity-80 shrink-0",
														children: count
													})
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												"aria-label": `Delete notebook ${nb.name}`,
												onClick: () => {
													onDeleteNotebook(nb.id);
													if (activeNotebookId === nb.id) setActiveNotebookId("all");
												},
												className: "min-h-[34px] min-w-[30px] flex items-center justify-center rounded-lg opacity-0 group-hover:opacity-100 hover:text-rose-600 dark:hover:text-rose-400 shrink-0",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
													className: "w-3 h-3",
													"aria-hidden": "true"
												})
											})]
										}, nb.id);
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "hidden lg:block p-3 border-b border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white space-y-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between px-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
										children: "Folders"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1",
										children: [activeFolderId !== "all" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setActiveFolderId("all"),
											className: "min-h-[34px] px-2 rounded-lg text-[11px] text-slate-500 hover:bg-slate-100 dark:hover:bg-[#1D252F]",
											children: "All"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											"data-testid": "add-folder-toggle-btn",
											onClick: () => {
												setNewFolderParentId(null);
												setShowNewFolderForm((v) => !v);
											},
											"aria-label": "Create folder",
											className: "inline-flex items-center gap-1 min-h-[34px] px-2 rounded-lg text-[11px] font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderPlus, {
												className: "w-3.5 h-3.5",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Folder" })]
										})]
									})]
								}),
								showNewFolderForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
									onSubmit: handleCreateFolderSubmit,
									className: "pt-1 pb-2 space-y-2 border-b border-slate-100 dark:border-[#1E252D]",
									children: [
										newFolderParentId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[11px] text-slate-500 dark:text-slate-400 truncate",
											children: [
												"Inside:",
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-medium text-slate-700 dark:text-slate-200",
													children: folders.find((f) => f.id === newFolderParentId)?.name
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											value: newFolderName,
											onChange: (e) => setNewFolderName(e.target.value),
											placeholder: "Folder name (e.g. Airway)",
											"aria-label": "New folder name",
											"data-testid": "new-folder-name-input",
											className: "w-full min-h-[40px] px-2.5 rounded-lg bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-end gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => {
													setShowNewFolderForm(false);
													setNewFolderParentId(null);
												},
												className: "min-h-[36px] px-2.5 rounded-lg text-[11px] text-slate-500 hover:bg-slate-200/60 dark:hover:bg-[#1D252F]",
												children: "Cancel"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "submit",
												"data-testid": "create-folder-submit-btn",
												className: "min-h-[36px] px-3 rounded-lg bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-[11px] font-semibold",
												children: "Create"
											})]
										})
									]
								}),
								folderTree.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "px-2 py-1 text-[11px] text-slate-500 dark:text-slate-400",
									children: "No folders yet."
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-0.5",
									children: renderFolderTreeNodes(folderTree)
								})
							]
						}),
						tagStats.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "hidden lg:block p-3 border-b border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between px-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[11px] font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
									children: "Tags"
								}), activeTag && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setActiveTag(null),
									className: "text-[11px] text-[#1E4D45] dark:text-[#7CD0BF] hover:underline",
									children: ["Clear #", activeTag]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap items-center gap-x-2.5 gap-y-1 px-1",
								children: tagStats.slice(0, 18).map((item) => {
									const selected = activeTag === item.tag;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setActiveTag(selected ? null : item.tag),
										className: `inline-flex items-center gap-0.5 min-h-[32px] text-xs font-mono-num transition-colors ${selected ? "font-semibold underline underline-offset-2 text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white" : "text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:text-[#1E4D45] dark:hover:text-[#7CD0BF]"}`,
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hash, {
												className: "w-3 h-3 opacity-70",
												"aria-hidden": "true"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.tag }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-[10px] opacity-65",
												children: [
													"(",
													item.count,
													")"
												]
											})
										]
									}, item.tag);
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-slate-100 dark:divide-[#1E252D] eink:divide-black/30 eink-dark:divide-white/30 lg:max-h-[480px] lg:overflow-y-auto lg:overscroll-contain",
							children: filteredNotes.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-6 text-center space-y-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
									children: notes.length === 0 ? "Start your personal study vault" : "No matching notes"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-xs mx-auto",
									children: notes.length === 0 ? "Capture clinical findings, link thoughts with [[Wikilinks]], or open today’s Daily Study Log." : "Try clearing a folder, notebook, or #tag filter."
								})]
							}) : filteredNotes.map((note) => {
								const isSelected = activeNote?.id === note.id;
								const nb = note.notebookId ? notebooksById.get(note.notebookId) : void 0;
								const meta = nb ? STUDY_NOTEBOOK_COLOR_META[nb.color] : null;
								const cleanPreview = stripObsidianMarkdownForPreview(note.content, 115);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": `study-note-list-item-${note.id}`,
									onClick: () => openExistingNoteInReadMode(note.id),
									className: `w-full min-h-[68px] px-4 py-3.5 text-left flex items-center justify-between gap-3 transition-colors ${isSelected ? "lg:bg-[#1E4D45]/[0.08] lg:dark:bg-[#4DA897]/15 lg:eink:bg-neutral-100 lg:eink-dark:bg-neutral-900 hover:bg-slate-50 dark:hover:bg-[#1A2129]" : "hover:bg-slate-50 dark:hover:bg-[#1A2129]"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0 flex-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between gap-2 min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center gap-2 min-w-0",
													children: [meta && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "w-2 h-2 rounded-full shrink-0 border border-black/20",
														style: { backgroundColor: meta.swatchHex },
														"aria-hidden": "true"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-sm lg:text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate",
														children: note.title || "Untitled Note"
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center gap-1 font-mono-num text-[11px] text-slate-400 dark:text-slate-500 shrink-0",
													children: [note.pinned && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pin, {
														className: "w-3 h-3",
														"aria-label": "Pinned"
													}), new Date(note.updatedAt).toLocaleDateString(void 0, {
														month: "short",
														day: "numeric"
													})]
												})]
											}),
											cleanPreview && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-1 text-xs text-slate-600 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 line-clamp-1",
												children: cleanPreview
											}),
											(nb || note.tags.length > 0 || note.bookCitations.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-1 flex items-center gap-1.5 text-[11px] font-mono-num text-slate-400 dark:text-slate-500 truncate",
												children: [
													nb && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: nb.name }),
													note.tags.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [nb ? "· " : "", note.tags.slice(0, 3).map((t) => `#${t}`).join(" ")] }),
													note.bookCitations.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
														nb || note.tags.length > 0 ? "· " : "",
														note.bookCitations.length,
														" ",
														note.bookCitations.length === 1 ? "citation" : "citations"
													] })
												]
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
										className: "w-4 h-4 text-slate-300 dark:text-slate-600 eink:text-black eink-dark:text-white shrink-0 lg:hidden",
										"aria-hidden": "true"
									})]
								}, note.id);
							})
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
					"aria-label": "Study note workspace",
					className: mobilePane === "browse" ? "hidden lg:block rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200/90 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-6 min-w-0" : isMobileNoteOpen ? "fixed inset-0 z-30 flex flex-col bg-white dark:bg-[#0B0E11] eink:bg-white eink-dark:bg-black lg:static lg:z-auto lg:rounded-2xl lg:bg-white lg:dark:bg-[#14191F] lg:border lg:border-slate-200/90 lg:dark:border-[#232B35] lg:eink:border-[1.5px] lg:eink:border-black lg:eink-dark:border-[1.5px] lg:eink-dark:border-white lg:p-6 min-w-0" : "block rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200/90 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-5 sm:p-6 min-w-0",
					children: !activeNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "py-12 text-center space-y-3 max-w-md mx-auto",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
								className: "w-9 h-9 mx-auto text-slate-300 dark:text-slate-600 eink:text-black eink-dark:text-white",
								"aria-hidden": "true"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-lg font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white",
								children: "Your Obsidian-Style Study Workspace"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs sm:text-sm text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-200 leading-relaxed",
								children: [
									"Write standalone clinical notes outside any textbook, connect ideas with",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
										className: "font-mono-num",
										children: "[[wikilinks]]"
									}),
									", tag topics with",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
										className: "font-mono-num",
										children: "#tags"
									}),
									", and cite textbook pages directly."
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-2 flex flex-wrap justify-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: handleOpenDaily,
									className: "inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl border border-[#1E4D45]/35 dark:border-[#4DA897]/45 text-xs font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:border-black eink:text-black eink-dark:border-white eink-dark:text-white",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, {
										className: "w-4 h-4",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open Today's Log" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => handleCreateNote(),
									className: "inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
										className: "w-4 h-4",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Create First Note" })]
								})]
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: isMobileNoteOpen ? "flex flex-col flex-1 min-h-0" : "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: isMobileNoteOpen ? "shrink-0 pt-safe px-3 py-1.5 border-b border-slate-200/80 dark:border-[#1E252D] eink:border-b-[1.5px] eink:border-black eink-dark:border-b-[1.5px] eink-dark:border-white bg-white/95 dark:bg-[#0E1217]/95 eink:bg-white eink-dark:bg-black backdrop-blur-md flex items-center justify-between gap-2" : "flex items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 min-w-0 flex-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											"data-testid": "study-note-back-to-list-btn",
											onClick: () => {
												if (noteMode === "edit") onSaveNoteImmediate(activeNote);
												setWikilinkTrigger(null);
												setMobilePane("browse");
											},
											"aria-label": "Back to study notes list",
											className: "lg:hidden inline-flex items-center gap-1 min-h-[44px] pl-1 pr-2.5 -ml-1 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] shrink-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
												className: "w-4 h-4 shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Notes" })]
										}),
										isMobileNoteOpen && saveState !== "idle" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "hidden sm:inline lg:hidden font-mono-num text-[11px] text-slate-400 dark:text-slate-500 truncate",
											children: saveState === "saving" ? "Saving…" : "Saved"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "hidden lg:flex items-center gap-2 min-w-0",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
													"aria-label": "Assign study notebook",
													value: activeNote.notebookId ?? "",
													onChange: (e) => {
														const nextNbId = e.target.value || void 0;
														const curFolder = activeNote.folderId ? folders.find((f) => f.id === activeNote.folderId) : void 0;
														const keepFolder = curFolder && (!curFolder.notebookId || curFolder.notebookId === nextNbId);
														handleUpdateActiveNote({
															notebookId: nextNbId,
															folderId: keepFolder ? activeNote.folderId : void 0
														}, true);
													},
													className: "min-h-[38px] max-w-[170px] px-2.5 rounded-xl bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white truncate",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "",
														children: "Unfiled"
													}), notebooks.map((nb) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: nb.id,
														children: nb.name
													}, nb.id))]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
													"aria-label": "Assign folder",
													value: activeNote.folderId ?? "",
													onChange: (e) => handleUpdateActiveNote({ folderId: e.target.value || void 0 }, true),
													className: "min-h-[38px] max-w-[160px] px-2.5 rounded-xl bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white truncate",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "",
														children: "No Folder"
													}), availableFoldersForActiveNote.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: f.id,
														children: f.pathLabel
													}, f.id))]
												}),
												saveState !== "idle" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-mono-num text-[11px] text-slate-400 dark:text-slate-500 whitespace-nowrap",
													children: saveState === "saving" ? "Saving…" : "Saved"
												})
											]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5 shrink-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: handleTopListenButtonClick,
											"data-testid": "study-note-tts-btn",
											"aria-label": isFollowingOrSpeaking ? "Pause Follow & Listen" : "Open Follow & Listen bar and read aloud",
											title: "Follow & Listen",
											className: `inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] lg:min-h-[38px] px-2.5 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${noteDockOpen || isSpeakingThisNote ? "border-[#1E4D45] bg-[#1E4D45] text-white dark:border-[#4DA897] dark:bg-[#4DA897] dark:text-[#0B0E11] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1D252F]"}`,
											children: [isFollowingOrSpeaking ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, {
												className: "w-4 h-4 shrink-0",
												"aria-hidden": "true"
											}) : isSpeakingThisNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {
												className: "w-4 h-4 shrink-0",
												"aria-hidden": "true"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {
												className: "w-4 h-4 shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "hidden sm:inline",
												children: isSpeechActive ? "Pause" : pacerIsPlaying ? "Following" : isSpeakingThisNote ? "Resume" : "Listen"
											})]
										}),
										isSpeakingThisNote && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: handleStopNoteSpeech,
											"aria-label": "Stop note read aloud",
											className: "min-h-[44px] min-w-[44px] lg:min-h-[38px] lg:min-w-[38px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1D252F]",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, { className: "w-3.5 h-3.5 fill-current" })
										}),
										noteMode === "read" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											"data-testid": "study-note-edit-toggle-btn",
											onClick: handleEnterEditMode,
											className: "inline-flex items-center justify-center gap-1.5 min-h-[44px] lg:min-h-[38px] px-3.5 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold transition-colors whitespace-nowrap shrink-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {
												className: "w-3.5 h-3.5 shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Edit" })]
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											"data-testid": "study-note-done-toggle-btn",
											onClick: handleDoneEditing,
											className: "inline-flex items-center justify-center gap-1.5 min-h-[44px] lg:min-h-[38px] px-3.5 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold transition-colors whitespace-nowrap shrink-0",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Done" })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											"data-testid": "study-note-overflow-btn",
											onClick: () => setShowOverflowSheet(true),
											"aria-label": "More note actions and options",
											title: "More note actions",
											className: "min-h-[44px] min-w-[44px] lg:min-h-[38px] lg:min-w-[38px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1D252F] shrink-0",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ellipsis, {
												className: "w-4 h-4",
												"aria-hidden": "true"
											})
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								style: isMobileNoteOpen && bottomInset > 0 ? { paddingBottom: `${bottomInset + (noteMode === "edit" ? 88 : isNoteDockActive ? 104 : 28)}px` } : void 0,
								className: isMobileNoteOpen ? `flex-1 overflow-y-auto overscroll-contain ${noteMode === "edit" ? "pb-24" : isNoteDockActive ? "pb-28" : "pb-12"}` : `space-y-4 ${isNoteDockActive ? "pb-24" : ""}`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: isMobileNoteOpen ? "mx-auto max-w-[70ch] px-4 sm:px-6 pt-5 space-y-5" : "space-y-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [noteMode === "edit" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											ref: titleInputRef,
											type: "text",
											value: activeNote.title,
											onChange: (e) => handleUpdateActiveNote({ title: e.target.value }, false),
											placeholder: "Note title...",
											"aria-label": "Study note title",
											"data-testid": "study-note-title-input",
											className: "w-full bg-transparent font-display text-2xl sm:text-[1.65rem] font-semibold text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white placeholder:text-slate-400 focus:outline-hidden"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
											"data-testid": "study-note-read-title",
											className: "font-display text-2xl sm:text-[1.65rem] font-semibold leading-tight text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white",
											children: activeNote.title || "Untitled Note"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-1.5 text-xs font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 flex flex-wrap items-center gap-x-2 gap-y-0.5",
											children: [
												activeNotebookMeta && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center gap-1.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "w-2 h-2 rounded-full border border-black/20 shrink-0",
														style: { backgroundColor: STUDY_NOTEBOOK_COLOR_META[activeNotebookMeta.color].swatchHex },
														"aria-hidden": "true"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: activeNotebookMeta.name })]
												}),
												activeFolderLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [activeNotebookMeta ? "· " : "", activeFolderLabel] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													activeNotebookMeta || activeFolderLabel ? "· " : "",
													"Updated",
													" ",
													new Date(activeNote.updatedAt).toLocaleString(void 0, {
														month: "short",
														day: "numeric",
														hour: "2-digit",
														minute: "2-digit"
													})
												] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													"· ",
													wordCount,
													" words"
												] }),
												activeNote.tags.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["· ", activeNote.tags.map((t) => `#${t}`).join(" ")] })
											]
										})] }),
										noteMode === "read" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											"data-testid": "study-note-preview",
											"data-paper-mode": toPaperMode(displayTheme),
											"data-bionic-dim": bionicConfig.dimSuffix ? "true" : "false",
											className: "relative min-h-[220px] max-w-[70ch]",
											children: [activeNote.content.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownRichText, {
												text: activeNote.content,
												variant: "default",
												bionicConfig,
												resolveEmbedNote: resolveEmbedNoteForReader,
												wordPacerEnabled: isNoteDockActive && !focusReadOpen,
												pacerPageNumber: 1,
												pacerCursorStore,
												pacerChunkSize: pacerConfig.chunkSize,
												isEinkMode: displayTheme === "eink" || displayTheme === "eink-dark",
												onPacerWordsChange: focusReadOpen ? void 0 : handleNotePacerWordsChange,
												onPacerSelectWord: handleNoteSelectWord,
												wikilinkExists: (target) => linkGraph.byNormalizedTitle.has(normalizeNoteTitleKey(target)),
												onToggleTaskLine: handleToggleChecklistAtLine,
												onWikilinkClick: (target) => handleOpenOrCreateWikilinkTarget(target),
												onTagClick: (tag) => {
													setActiveTag(tag);
													setMobilePane("browse");
												},
												onBookCitationClick: (bookId, pageNumber, topicId) => onOpenLocation(bookId, pageNumber, topicId)
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "py-8 border-t border-b border-slate-100 dark:border-[#1E252D] eink:border-black/30 eink-dark:border-white/30 text-center space-y-3",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
													children: "This note is blank. Start writing in Markdown, add checklists, or cite a textbook page."
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: handleEnterEditMode,
													className: "inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {
														className: "w-3.5 h-3.5",
														"aria-hidden": "true"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Start Writing" })]
												})]
											}), rulerConfig.enabled && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderFocusRuler, {
												config: rulerConfig,
												paperMode: toPaperMode(displayTheme),
												readerHandedness,
												reflowMode: true,
												zoom: 1,
												reflowMetrics: {
													fontSize: 15,
													lineHeight: 1.65
												},
												topInset: 8,
												bottomInset: 8,
												onChangeConfig: handleUpdateRulerConfig
											})]
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "hidden lg:block",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudyNoteDockedToolbar, {
													canUndo,
													canRedo,
													onUndo: handleUndoEdit,
													onRedo: handleRedoEdit,
													onFormat: handleApplyMarkdownEdit,
													onInsertWikilink: handleInsertWikilinkFromToolbar,
													onInsertBookCitation: () => setShowCitePicker(true),
													onInsertHighlight: () => setShowHighlightPicker(true),
													dockedOnMobile: false
												})
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "relative",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
													ref: textareaRef,
													...PROSE_IME_PROPS,
													value: activeNote.content,
													onChange: (e) => handleTextareaChange(e.target.value, e.target.selectionStart, e.target.selectionEnd),
													onKeyDown: (e) => {
														if ((e.metaKey || e.ctrlKey) && !e.altKey) {
															const k = e.key.toLowerCase();
															if (k === "z") {
																e.preventDefault();
																if (e.shiftKey) handleRedoEdit();
																else handleUndoEdit();
															} else if (k === "y") {
																e.preventDefault();
																handleRedoEdit();
															} else if (k === "b") {
																e.preventDefault();
																handleApplyMarkdownEdit("bold");
															} else if (k === "i") {
																e.preventDefault();
																handleApplyMarkdownEdit("italic");
															}
														}
													},
													onKeyUp: (e) => setWikilinkTrigger(detectWikilinkTrigger(e.currentTarget.value, e.currentTarget.selectionStart ?? e.currentTarget.value.length)),
													onBlur: () => {
														onSaveNoteImmediate(activeNote);
														markSavedFeedback(true);
														window.setTimeout(() => setWikilinkTrigger(null), 160);
													},
													placeholder: "Write study pearls, checklists (- [ ]), or tables in Markdown. Type [[ to link another note or #tag to organize...",
													"aria-label": "Study note Markdown content",
													"data-testid": "study-note-body-textarea",
													rows: isMobileNoteOpen ? 14 : 13,
													className: `w-full text-[15px] leading-relaxed text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 focus:outline-hidden ${isMobileNoteOpen ? "min-h-[42dvh] bg-transparent border-0 p-0 resize-none" : "min-h-[280px] rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/40 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-4 focus:ring-2 focus:ring-[#1E4D45]/35 dark:focus:ring-[#4DA897]/40 resize-y"}`
												}), wikilinkTrigger && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													"data-testid": "wikilink-autocomplete-menu",
													className: "mt-2 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black shadow-lg divide-y divide-slate-100 dark:divide-[#1E252D] overflow-hidden",
													children: [
														wikilinkCandidates.map((candidate) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
															type: "button",
															onMouseDown: (e) => {
																e.preventDefault();
																handleInsertWikilinkSelection(candidate.title);
															},
															className: "w-full px-3.5 py-2.5 min-h-[44px] flex items-center justify-between gap-2 text-left text-xs text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129]",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "font-medium truncate",
																children: candidate.title
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "text-[11px] font-mono-num text-slate-400 shrink-0",
																children: "Link note"
															})]
														}, candidate.id)),
														wikilinkTrigger.query.trim().length > 0 && !linkGraph.byNormalizedTitle.has(normalizeNoteTitleKey(wikilinkTrigger.query)) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
															type: "button",
															onMouseDown: (e) => {
																e.preventDefault();
																handleInsertWikilinkSelection(wikilinkTrigger.query.trim());
															},
															className: "w-full px-3.5 py-2.5 min-h-[44px] flex items-center gap-2 text-left text-xs font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129]",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
																className: "w-3.5 h-3.5 shrink-0",
																"aria-hidden": "true"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																className: "truncate",
																children: [
																	"Link & create [[",
																	wikilinkTrigger.query.trim(),
																	"]]"
																]
															})]
														}),
														wikilinkCandidates.length === 0 && wikilinkTrigger.query.trim().length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "px-3.5 py-2.5 text-xs text-slate-500 dark:text-slate-400",
															children: "Type a note title to link or create a new note..."
														})
													]
												})]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudyNoteConnectionsPanel, {
											note: activeNote,
											outgoingLinks: activeNoteGraph.outgoing,
											backlinks: activeNoteGraph.backlinks,
											booksById,
											onOpenBookCitation: onOpenLocation,
											onRemoveCitation: (citationId) => handleUpdateActiveNote({ bookCitations: activeNote.bookCitations.filter((c) => c.id !== citationId) }, true),
											onOpenCitePicker: () => setShowCitePicker(true),
											onSelectOrCreateNoteByTitle: handleOpenOrCreateWikilinkTarget,
											onOpenNoteById: (noteId) => openExistingNoteInReadMode(noteId)
										})
									]
								})
							}),
							noteMode === "edit" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "lg:hidden",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudyNoteDockedToolbar, {
									canUndo,
									canRedo,
									onUndo: handleUndoEdit,
									onRedo: handleRedoEdit,
									onFormat: handleApplyMarkdownEdit,
									onInsertWikilink: handleInsertWikilinkFromToolbar,
									onInsertBookCitation: () => setShowCitePicker(true),
									onInsertHighlight: () => setShowHighlightPicker(true),
									isKeyboardOpen,
									bottomInset,
									dockedOnMobile: true
								})
							})
						]
					})
				})]
			}),
			isNoteDockActive && !focusReadOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderWordPacerDock, {
				config: {
					...pacerConfig,
					enabled: true
				},
				paperMode: toPaperMode(displayTheme),
				isPlaying: pacerIsPlaying,
				chromeVisible: false,
				activePage: 1,
				totalPages: 1,
				activePageWordCount: noteWordsCount,
				hasScannedNoWords: noteWordsCount === 0,
				dockMode: localSpeechPrefs.dockMode,
				speechPrefs: localSpeechPrefs,
				speechStatus: noteSpeechStatus,
				speechActiveSource: noteSpeechSource,
				onChangeDockMode: handleChangeNoteDockMode,
				onToggleSpeechPlay: handleToggleNoteSpeechPlay,
				onSpeechStepPrevWord: () => handleNoteSpeechStepWord(-1),
				onSpeechStepNextWord: () => handleNoteSpeechStepWord(1),
				onSpeechStepPrevSentence: () => handleNoteSpeechStepSentence(-1),
				onSpeechStepNextSentence: () => handleNoteSpeechStepSentence(1),
				onSetSpeechRate: (nextRate) => updateNoteSpeechPrefs((prev) => ({
					...prev,
					rate: clampSpeechRate(nextRate)
				})),
				onTogglePlay: handleToggleNotePacerPlay,
				onStepPrev: () => handleStepNotePacer(-1),
				onStepNext: () => handleStepNotePacer(1),
				onStepPrevSentence: () => handleStepNotePacerSentence(-1),
				onStepNextSentence: () => handleStepNotePacerSentence(1),
				onAdjustWpm: handleAdjustNotePacerWpm,
				onCycleChunkSize: handleCycleNotePacerChunkSize,
				onSkipToNextReadablePage: () => {},
				onClose: handleCloseNoteDock,
				contextLabel: "note"
			}),
			activeNote && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudyNoteOverflowSheet, {
				open: showOverflowSheet,
				onClose: () => setShowOverflowSheet(false),
				note: activeNote,
				notebooks,
				availableFolders: availableFoldersForActiveNote,
				bionicEnabled: bionicConfig.enabled,
				rulerEnabled: rulerConfig.enabled,
				followListenOpen: noteDockOpen,
				canCreateFlashcard: Boolean(onCreateFlashcardFromNote),
				copiedJustNow: copiedNoteId === activeNote.id,
				onChangeNotebook: (nextNbId) => {
					const curFolder = activeNote.folderId ? folders.find((f) => f.id === activeNote.folderId) : void 0;
					const keepFolder = curFolder && (!curFolder.notebookId || curFolder.notebookId === nextNbId);
					handleUpdateActiveNote({
						notebookId: nextNbId,
						folderId: keepFolder ? activeNote.folderId : void 0
					}, true);
				},
				onChangeFolder: (nextFolderId) => handleUpdateActiveNote({ folderId: nextFolderId }, true),
				onToggleBionic: handleToggleBionicNotes,
				onToggleRuler: () => handleUpdateRulerConfig((prev) => ({
					...prev,
					enabled: !prev.enabled
				})),
				onToggleFollowListen: handleToggleFollowListenDock,
				onOpenFocusRead: () => {
					setFocusHistoryIds([]);
					setFocusReadOpen(true);
				},
				onCreateFlashcard: handleCreateFlashcardFromActiveNote,
				onTogglePin: () => handleUpdateActiveNote({ pinned: !activeNote.pinned }, true),
				onCopyMarkdown: () => void handleCopyActiveNoteMarkdown(),
				onExportMarkdown: () => void handleExportActiveNoteMarkdown(),
				onDeleteNote: () => {
					onDeleteNote(activeNote.id);
					setActiveNoteId(null);
					setMobilePane("browse");
					onNotify?.({
						tone: "info",
						message: "Deleted study note."
					});
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudyVaultDrawerSheet, {
				open: showVaultDrawer,
				onClose: () => setShowVaultDrawer(false),
				notebooks,
				folders,
				folderTree,
				tagStats,
				totalNotesCount: notes.length,
				dailyNoteCount,
				unfiledNoteCount,
				noteCountsByNotebook,
				activeNotebookId,
				activeFolderId,
				activeTag,
				onSelectNotebook: (nbId) => {
					setActiveNotebookId(nbId);
					setActiveFolderId("all");
				},
				onSelectFolder: (fldId) => setActiveFolderId(fldId),
				onSelectTag: (tag) => setActiveTag(tag),
				onDeleteNotebook: (nbId) => {
					onDeleteNotebook(nbId);
					if (activeNotebookId === nbId) setActiveNotebookId("all");
				},
				showNewNotebookForm,
				onToggleNewNotebookForm: () => setShowNewNotebookForm((v) => !v),
				newNotebookName,
				onChangeNewNotebookName: setNewNotebookName,
				newNotebookColor,
				onChangeNewNotebookColor: setNewNotebookColor,
				onSubmitNewNotebook: handleCreateNotebookSubmit,
				showNewFolderForm,
				newFolderParentId,
				onStartNewFolder: (parentId) => {
					setNewFolderParentId(parentId);
					setShowNewFolderForm(true);
				},
				onCancelNewFolder: () => {
					setShowNewFolderForm(false);
					setNewFolderParentId(null);
				},
				newFolderName,
				onChangeNewFolderName: setNewFolderName,
				onSubmitNewFolder: handleCreateFolderSubmit,
				renderFolderTree: renderFolderTreeNodes(folderTree, true),
				onOpenObsidianImport: onImportVault ? () => setShowObsidianImport(true) : void 0,
				onExportVaultCollection: () => void handleExportVaultCollection(),
				canExportNotes: notes.length > 0
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextbookCitationPickerModal, {
				open: showCitePicker,
				books,
				onClose: () => setShowCitePicker(false),
				onAddCitation: handleAddCitation
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HighlightPickerModal, {
				open: showHighlightPicker,
				annotations,
				books,
				onClose: () => setShowHighlightPicker(false),
				onInsertHighlight: handleInsertPickedHighlight
			}),
			onImportVault && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ObsidianImportModal, {
				open: showObsidianImport,
				existingNotebooks: notebooks,
				existingFolders: folders,
				existingNotes: notes,
				onClose: () => setShowObsidianImport(false),
				onConfirmImport: async (plan) => {
					await onImportVault(plan);
					const count = plan.notesToCreate.length + plan.notesToUpdate.length;
					onNotify?.({
						tone: "success",
						message: `Imported ${count} note${count === 1 ? "" : "s"} from Obsidian vault.`
					});
					if (plan.notesToCreate[0]) openExistingNoteInReadMode(plan.notesToCreate[0].id);
				}
			}),
			focusReadOpen && activeNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "dialog",
				"aria-modal": "true",
				"aria-label": `Focus reading: ${activeNote.title || "Study Note"}`,
				"data-testid": "study-note-focus-read-modal",
				"data-paper-mode": toPaperMode(displayTheme),
				"data-bionic-dim": bionicConfig.dimSuffix ? "true" : "false",
				className: "fixed inset-0 z-50 flex flex-col bg-[#FAF9F6] dark:bg-[#0B0E11] eink:bg-white eink-dark:bg-black text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white overscroll-none",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
						className: "px-4 sm:px-6 py-2.5 border-b border-slate-200/85 dark:border-[#1E252D] eink:border-black eink-dark:border-white flex flex-wrap items-center justify-between gap-2 bg-white/90 dark:bg-[#11161C]/95 eink:bg-white eink-dark:bg-black pt-safe",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 min-w-0",
							children: [focusHistoryIds.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									const prevId = focusHistoryIds[focusHistoryIds.length - 1];
									setFocusHistoryIds((h) => h.slice(0, -1));
									if (prevId) setActiveNoteId(prevId);
								},
								className: "inline-flex items-center gap-1 min-h-[44px] px-2.5 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs font-medium",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
									className: "w-3.5 h-3.5",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Back" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "min-w-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-display text-base sm:text-lg font-semibold truncate",
									children: activeNote.title || "Untitled Note"
								})
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5 overflow-x-auto vade-no-scrollbar max-w-full",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "inline-flex items-center rounded-xl border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white overflow-hidden shrink-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => handleAdjustNoteFontSize(-1),
											"aria-label": "Decrease note font size",
											disabled: noteFontSize <= 14,
											className: "min-h-[40px] px-2.5 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-[#1A2129] disabled:opacity-40",
											children: "A-"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "px-2 font-mono-num text-[11px] text-slate-500 dark:text-slate-400",
											children: [noteFontSize, "px"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => handleAdjustNoteFontSize(1),
											"aria-label": "Increase note font size",
											disabled: noteFontSize >= 22,
											className: "min-h-[40px] px-2.5 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-[#1A2129] disabled:opacity-40",
											children: "A+"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: handleToggleBionicNotes,
									"aria-pressed": bionicConfig.enabled,
									className: `inline-flex items-center gap-1 min-h-[40px] px-2.5 rounded-xl border text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${bionicConfig.enabled ? "border-[#1E4D45] bg-[#1E4D45] text-white dark:border-[#4DA897] dark:bg-[#4DA897] dark:text-[#0B0E11] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Bionic" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => handleUpdateRulerConfig((prev) => ({
										...prev,
										enabled: !prev.enabled
									})),
									"aria-pressed": rulerConfig.enabled,
									className: `inline-flex items-center gap-1 min-h-[40px] px-2.5 rounded-xl border text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${rulerConfig.enabled ? "border-[#1E4D45] bg-[#1E4D45] text-white dark:border-[#4DA897] dark:bg-[#4DA897] dark:text-[#0B0E11] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ruler, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Ruler" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: handleTopListenButtonClick,
									"aria-pressed": noteDockOpen,
									className: `inline-flex items-center gap-1 min-h-[40px] px-2.5 rounded-xl border text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${noteDockOpen || isSpeakingThisNote ? "border-[#1E4D45] bg-[#1E4D45] text-white dark:border-[#4DA897] dark:bg-[#4DA897] dark:text-[#0B0E11] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white hover:bg-slate-100 dark:hover:bg-[#1A2129]"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isSpeechActive ? "Pause" : pacerIsPlaying ? "Following" : isSpeakingThisNote ? "Resume" : "Listen" })]
								}),
								onCreateFlashcardFromNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: handleCreateFlashcardFromActiveNote,
									className: "inline-flex items-center gap-1 min-h-[40px] px-2.5 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs font-medium text-[#1E4D45] dark:text-[#7CD0BF] whitespace-nowrap shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "+ Card" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setFocusReadOpen(false),
									"aria-label": "Exit focus reading",
									"data-testid": "close-focus-read-btn",
									className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white hover:bg-slate-100 dark:hover:bg-[#1A2129] shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative flex-1 overflow-y-auto overscroll-contain",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
							style: {
								fontSize: `${noteFontSize}px`,
								lineHeight: 1.7
							},
							className: `mx-auto max-w-[68ch] px-5 sm:px-8 py-8 space-y-5 ${isNoteDockActive ? "pb-32" : "pb-24"}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
									className: "space-y-1.5 pb-4 border-b border-slate-200/80 dark:border-[#1E252D] eink:border-black eink-dark:border-white",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
										className: "font-display text-2xl sm:text-3xl font-semibold leading-tight",
										children: activeNote.title || "Untitled Note"
									}), activeNote.tags.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-mono-num text-xs text-slate-500 dark:text-slate-400",
										children: activeNote.tags.map((t) => `#${t}`).join(" · ")
									})]
								}),
								activeNote.content.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownRichText, {
									text: activeNote.content,
									variant: "default",
									bionicConfig,
									resolveEmbedNote: resolveEmbedNoteForReader,
									wordPacerEnabled: isNoteDockActive && focusReadOpen,
									pacerPageNumber: 1,
									pacerCursorStore,
									pacerChunkSize: pacerConfig.chunkSize,
									isEinkMode: displayTheme === "eink" || displayTheme === "eink-dark",
									onPacerWordsChange: focusReadOpen ? handleNotePacerWordsChange : void 0,
									onPacerSelectWord: handleNoteSelectWord,
									wikilinkExists: (target) => linkGraph.byNormalizedTitle.has(normalizeNoteTitleKey(target)),
									onToggleTaskLine: handleToggleChecklistAtLine,
									onWikilinkClick: (target) => handleFocusOpenWikilink(target),
									onTagClick: (tag) => {
										setActiveTag(tag);
										setFocusReadOpen(false);
										setMobilePane("browse");
									},
									onBookCitationClick: (bookId, pageNumber, topicId) => {
										setFocusReadOpen(false);
										onOpenLocation(bookId, pageNumber, topicId);
									}
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm italic text-slate-500 dark:text-slate-400",
									children: "Nothing written in this note yet."
								}),
								activeNote.bookCitations.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
									className: "pt-6 border-t border-slate-200/80 dark:border-[#1E252D] eink:border-black eink-dark:border-white space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold text-slate-500 dark:text-slate-400",
										children: "Linked Textbook Pages"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex flex-wrap gap-2",
										children: activeNote.bookCitations.map((cite) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												setFocusReadOpen(false);
												onOpenLocation(cite.bookId, cite.pageNumber, cite.topicId);
											},
											className: "inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white bg-white dark:bg-[#14191F] text-xs font-medium hover:border-[#1E4D45]",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "w-3.5 h-3.5 text-[#1E4D45] dark:text-[#7CD0BF]" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: cite.bookTitle }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-mono-num text-slate-500",
													children: ["p. ", cite.pageNumber]
												})
											]
										}, cite.id))
									})]
								})
							]
						}), rulerConfig.enabled && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderFocusRuler, {
							config: rulerConfig,
							paperMode: toPaperMode(displayTheme),
							readerHandedness,
							reflowMode: true,
							zoom: 1,
							reflowMetrics: {
								fontSize: noteFontSize,
								lineHeight: 1.7
							},
							topInset: 16,
							bottomInset: 16,
							onChangeConfig: handleUpdateRulerConfig
						})]
					}),
					isNoteDockActive && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderWordPacerDock, {
						config: {
							...pacerConfig,
							enabled: true
						},
						paperMode: toPaperMode(displayTheme),
						isPlaying: pacerIsPlaying,
						chromeVisible: false,
						activePage: 1,
						totalPages: 1,
						activePageWordCount: noteWordsCount,
						hasScannedNoWords: noteWordsCount === 0,
						dockMode: localSpeechPrefs.dockMode,
						speechPrefs: localSpeechPrefs,
						speechStatus: noteSpeechStatus,
						speechActiveSource: noteSpeechSource,
						onChangeDockMode: handleChangeNoteDockMode,
						onToggleSpeechPlay: handleToggleNoteSpeechPlay,
						onSpeechStepPrevWord: () => handleNoteSpeechStepWord(-1),
						onSpeechStepNextWord: () => handleNoteSpeechStepWord(1),
						onSpeechStepPrevSentence: () => handleNoteSpeechStepSentence(-1),
						onSpeechStepNextSentence: () => handleNoteSpeechStepSentence(1),
						onSetSpeechRate: (nextRate) => updateNoteSpeechPrefs((prev) => ({
							...prev,
							rate: clampSpeechRate(nextRate)
						})),
						onTogglePlay: handleToggleNotePacerPlay,
						onStepPrev: () => handleStepNotePacer(-1),
						onStepNext: () => handleStepNotePacer(1),
						onStepPrevSentence: () => handleStepNotePacerSentence(-1),
						onStepNextSentence: () => handleStepNotePacerSentence(1),
						onAdjustWpm: handleAdjustNotePacerWpm,
						onCycleChunkSize: handleCycleNotePacerChunkSize,
						onSkipToNextReadablePage: () => {},
						onClose: handleCloseNoteDock,
						contextLabel: "note",
						zClassName: "z-[60]"
					})
				]
			})
		]
	});
};
// src/components/NotebookView.tsx
var COLOR_ORDER = [
	"rose",
	"amber",
	"sage",
	"slate",
	"violet",
	"peach"
];
var NOTEBOOK_PAGE_STEP = 40;
var noop = () => {};
var NotebookView = ({ books, annotations, studyNotebooks = [], studyNoteFolders = [], studyNotes = [], displayTheme, readerHandedness, speechPreferences, onUpdateSpeechPreferences, onNoteSpeechDockActiveChange, externalActiveNoteId, onClearExternalActiveNoteId, onMobileFullScreenChange, onSaveStudyNotebook = noop, onDeleteStudyNotebook = noop, onSaveStudyNoteFolder = noop, onDeleteStudyNoteFolder = noop, onSaveStudyNoteImmediate = noop, onScheduleStudyNoteAutosave = noop, onDeleteStudyNote = noop, onOpenOrCreateDailyStudyNote, onImportStudyVault, onCreateFlashcardFromNote, onSendEntryToStudyNote, onOpenLocation, onCreateCardFromEntry, onOpenSmartClozeFromEntry, onDeleteAnnotation, onNotify }) => {
	const [mode, setMode] = (0, import_react.useState)(() => externalActiveNoteId ? "notes" : getNotebookViewSession().mode);
	const [selectedBookId, setSelectedBookId] = (0, import_react.useState)(() => getNotebookViewSession().selectedBookId);
	const [selectedColor, setSelectedColor] = (0, import_react.useState)(() => getNotebookViewSession().selectedColor);
	const [selectedKind, setSelectedKind] = (0, import_react.useState)(() => getNotebookViewSession().selectedKind);
	const [groupBy, setGroupBy] = (0, import_react.useState)(() => getNotebookViewSession().groupBy);
	const [searchQuery, setSearchQuery] = (0, import_react.useState)(() => getNotebookViewSession().searchQuery);
	const deferredSearchQuery = (0, import_react.useDeferredValue)(searchQuery);
	const [visibleEntryLimit, setVisibleEntryLimit] = (0, import_react.useState)(() => getNotebookViewSession().visibleEntryLimit);
	const [showMobileFilters, setShowMobileFilters] = (0, import_react.useState)(false);
	const [isMobileNoteFocused, setIsMobileNoteFocused] = (0, import_react.useState)(false);
	const [copiedNotice, setCopiedNotice] = (0, import_react.useState)(false);
	const [cardCreatedId, setCardCreatedId] = (0, import_react.useState)(null);
	const copiedTimerRef = (0, import_react.useRef)(null);
	const cardCreatedTimerRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		onMobileFullScreenChange?.(mode === "notes" && isMobileNoteFocused);
		return () => onMobileFullScreenChange?.(false);
	}, [
		mode,
		isMobileNoteFocused,
		onMobileFullScreenChange
	]);
	(0, import_react.useEffect)(() => {
		return () => {
			if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
			if (cardCreatedTimerRef.current !== null) window.clearTimeout(cardCreatedTimerRef.current);
		};
	}, []);
	const prevFilterSigRef = (0, import_react.useRef)(`${selectedBookId}|${selectedColor}|${selectedKind}|${groupBy}|${deferredSearchQuery}`);
	(0, import_react.useEffect)(() => {
		const nextSig = `${selectedBookId}|${selectedColor}|${selectedKind}|${groupBy}|${deferredSearchQuery}`;
		if (prevFilterSigRef.current !== nextSig) {
			prevFilterSigRef.current = nextSig;
			setVisibleEntryLimit(NOTEBOOK_PAGE_STEP);
		}
	}, [
		selectedBookId,
		selectedColor,
		selectedKind,
		groupBy,
		deferredSearchQuery
	]);
	(0, import_react.useEffect)(() => {
		if (externalActiveNoteId) setMode("notes");
	}, [externalActiveNoteId]);
	(0, import_react.useEffect)(() => {
		updateNotebookViewSession({
			mode,
			selectedBookId,
			selectedColor,
			selectedKind,
			groupBy,
			searchQuery,
			visibleEntryLimit
		});
	}, [
		mode,
		selectedBookId,
		selectedColor,
		selectedKind,
		groupBy,
		searchQuery,
		visibleEntryLimit
	]);
	(0, import_react.useEffect)(() => attachWindowScrollPreservation(() => getNotebookViewSession().scrollY, (scrollY) => updateNotebookViewSession({ scrollY })), []);
	const activeFilterCount = (selectedBookId !== "all" ? 1 : 0) + (selectedColor !== "all" ? 1 : 0) + (selectedKind !== "all" ? 1 : 0) + (groupBy !== "book" ? 1 : 0);
	const { entries, groups } = (0, import_react.useMemo)(() => filterAndGroupNotebookEntries({
		annotations,
		books,
		bookId: selectedBookId,
		color: selectedColor,
		kind: selectedKind,
		query: deferredSearchQuery,
		groupBy
	}), [
		annotations,
		books,
		selectedBookId,
		selectedColor,
		selectedKind,
		deferredSearchQuery,
		groupBy
	]);
	const visibleGroups = (0, import_react.useMemo)(() => {
		if (entries.length <= visibleEntryLimit) return groups;
		const sliced = [];
		let remaining = visibleEntryLimit;
		for (const group of groups) {
			if (remaining <= 0) break;
			if (group.entries.length <= remaining) {
				sliced.push(group);
				remaining -= group.entries.length;
			} else {
				sliced.push({
					...group,
					entries: group.entries.slice(0, remaining)
				});
				remaining = 0;
			}
		}
		return sliced;
	}, [
		groups,
		entries.length,
		visibleEntryLimit
	]);
	const filterSummary = (0, import_react.useMemo)(() => {
		const parts = [];
		if (selectedBookId !== "all") {
			const b = books.find((x) => x.id === selectedBookId);
			if (b) parts.push(b.title);
		}
		if (selectedColor !== "all") parts.push(HIGHLIGHT_SEMANTIC_META[selectedColor].label);
		if (selectedKind !== "all") parts.push(selectedKind);
		if (searchQuery.trim()) parts.push(`"${searchQuery.trim()}"`);
		return parts.length > 0 ? parts.join(" · ") : "All textbooks & highlights";
	}, [
		books,
		selectedBookId,
		selectedColor,
		selectedKind,
		searchQuery
	]);
	const handleExportMarkdown = async () => {
		const markdown = exportNotebookToMarkdown(groups, { filterSummary });
		const fileName = `vade-clinical-notebook-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.md`;
		if (!isNativeAndroid()) {
			const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
			const file = new File([blob], fileName, { type: "text/markdown" });
			if (typeof navigator !== "undefined" && typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) try {
				await navigator.share({
					files: [file],
					title: "Vade Clinical Pearls Notebook",
					text: `${entries.length} clinical highlights & notes exported for Obsidian / Markdown`
				});
				return;
			} catch {}
		}
		await saveTextFileWithAndroidSafFallback(fileName, markdown, "text/markdown");
		onNotify?.({
			tone: "success",
			message: `Exported ${entries.length} notebook ${entries.length === 1 ? "entry" : "entries"} to Markdown.`
		});
	};
	const handleCopyMarkdown = async () => {
		const markdown = exportNotebookToMarkdown(groups, { filterSummary });
		if (await copyTextWithFallback(markdown)) {
			setCopiedNotice(true);
			onNotify?.({
				tone: "success",
				message: "Copied clinical notebook Markdown to clipboard."
			});
			if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
			copiedTimerRef.current = window.setTimeout(() => setCopiedNotice(false), 2200);
		} else handleExportMarkdown();
	};
	const hideOuterHeaderOnMobile = mode === "notes" && isMobileNoteFocused;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-testid": "notebook-view",
		className: hideOuterHeaderOnMobile ? "mx-auto w-full max-w-6xl lg:px-8 lg:pt-6 lg:pb-12" : "mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 pt-5 sm:pt-6 pb-[calc(6.5rem+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] md:pb-12",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `${hideOuterHeaderOnMobile ? "hidden lg:flex" : "flex"} flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-200/80 dark:border-[#1E252D] eink:border-b-[1.5px] eink:border-black eink-dark:border-b-[1.5px] eink-dark:border-white`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display vade-fluid-heading font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white",
					children: "Clinical Notebook"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-xs font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300",
					children: mode === "notes" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: studyNotes.length }),
						" ",
						studyNotes.length === 1 ? "note" : "notes",
						" ·",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: studyNotebooks.length }),
						" ",
						studyNotebooks.length === 1 ? "notebook" : "notebooks"
					] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: entries.length }),
						" ",
						entries.length === 1 ? "passage" : "passages",
						" ·",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: books.length }),
						" ",
						books.length === 1 ? "volume" : "volumes"
					] })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2 w-full sm:w-auto",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: "tablist",
					"aria-label": "Notebook workspace mode",
					className: "grid grid-cols-2 w-full sm:w-auto sm:inline-grid p-0.5 rounded-xl bg-slate-100 dark:bg-[#12171D] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						role: "tab",
						"aria-selected": mode === "notes",
						"data-testid": "notebook-mode-notes",
						onClick: () => setMode("notes"),
						className: `inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3 rounded-[10px] text-xs font-semibold transition-colors whitespace-nowrap ${mode === "notes" ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
							className: "w-3.5 h-3.5 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Study Notes" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						role: "tab",
						"aria-selected": mode === "highlights",
						"data-testid": "notebook-mode-highlights",
						onClick: () => setMode("highlights"),
						className: `inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3 rounded-[10px] text-xs font-semibold transition-colors whitespace-nowrap ${mode === "highlights" ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Highlighter, {
							className: "w-3.5 h-3.5 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Book Highlights" })]
					})]
				}), mode === "highlights" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					disabled: entries.length === 0,
					onClick: () => void handleCopyMarkdown(),
					"data-testid": "notebook-copy-md-btn",
					className: "inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white eink-dark:bg-black vade-fluid-btn font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A2129] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 disabled:opacity-45",
					children: [copiedNotice ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
						className: "w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0",
						"aria-hidden": "true"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, {
						className: "w-4 h-4 shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: copiedNotice ? "Copied" : "Copy .md" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					disabled: entries.length === 0,
					onClick: () => void handleExportMarkdown(),
					"data-testid": "notebook-export-md-btn",
					className: "inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink:hover:bg-neutral-800 eink-dark:bg-white eink-dark:hover:bg-neutral-200 text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black vade-fluid-btn font-semibold disabled:opacity-45",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
						className: "w-4 h-4 shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Export .md" })]
				})] })]
			})]
		}), mode === "notes" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudyNotesWorkspace, {
			books,
			annotations,
			notebooks: studyNotebooks,
			folders: studyNoteFolders,
			notes: studyNotes,
			displayTheme,
			readerHandedness,
			speechPreferences,
			onUpdateSpeechPreferences,
			onNoteSpeechDockActiveChange,
			externalActiveNoteId,
			onClearExternalActiveNoteId,
			onMobileFullScreenChange: setIsMobileNoteFocused,
			onSaveNotebook: onSaveStudyNotebook,
			onDeleteNotebook: onDeleteStudyNotebook,
			onSaveFolder: onSaveStudyNoteFolder,
			onDeleteFolder: onDeleteStudyNoteFolder,
			onSaveNoteImmediate: onSaveStudyNoteImmediate,
			onScheduleNoteAutosave: onScheduleStudyNoteAutosave,
			onDeleteNote: onDeleteStudyNote,
			onOpenOrCreateDailyNote: onOpenOrCreateDailyStudyNote ?? (() => ensureDailyStudyLogNote({
				notes: studyNotes,
				notebooks: studyNotebooks
			}).note),
			onImportVault: onImportStudyVault,
			onCreateFlashcardFromNote,
			onOpenLocation,
			onNotify
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-5 space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 md:grid-cols-12 gap-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "md:col-span-5 flex items-center gap-2 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative flex-1 flex items-center min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
									className: "w-4 h-4 text-slate-400 dark:text-slate-500 eink:text-black eink-dark:text-white absolute left-3.5 pointer-events-none",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: searchQuery,
									onChange: (e) => setSearchQuery(e.target.value),
									placeholder: "Filter highlights, drugs, notes...",
									"aria-label": "Filter clinical notebook",
									className: "w-full min-h-[44px] pl-10 pr-3 rounded-xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": "notebook-filters-toggle",
								"aria-expanded": showMobileFilters,
								onClick: () => setShowMobileFilters((v) => !v),
								className: `md:hidden inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 rounded-xl border text-xs font-medium shrink-0 transition-colors ${showMobileFilters || activeFilterCount > 0 ? "border-[#1E4D45]/45 dark:border-[#4DA897]/50 eink:border-black eink-dark:border-white bg-[#1E4D45]/10 dark:bg-[#4DA897]/15 eink:bg-black eink-dark:bg-white text-[#1E4D45] dark:text-[#7CD0BF] eink:text-white eink-dark:text-black" : "border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Filters", activeFilterCount > 0 ? ` (${activeFilterCount})` : ""] })]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: `${showMobileFilters ? "block" : "hidden"} md:block md:col-span-4 min-w-0`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								"aria-label": "Filter by textbook",
								value: selectedBookId,
								onChange: (e) => setSelectedBookId(e.target.value),
								className: "w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white truncate",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
									value: "all",
									children: [
										"All Textbooks (",
										books.length,
										")"
									]
								}), books.map((book) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: book.id,
									children: book.title
								}, book.id))]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							role: "group",
							"aria-label": "Group notebook entries by",
							className: `${showMobileFilters ? "grid" : "hidden"} md:grid md:col-span-3 grid-cols-3 p-0.5 rounded-xl bg-slate-100 dark:bg-[#12171D] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white`,
							children: [
								{
									id: "book",
									label: "Book"
								},
								{
									id: "chapter",
									label: "Chapter"
								},
								{
									id: "color",
									label: "Color"
								}
							].map((opt) => {
								const active = groupBy === opt.id;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setGroupBy(opt.id),
									className: `min-h-[40px] rounded-[10px] text-xs font-medium transition-colors truncate px-1 ${active ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white eink:hover:text-black eink-dark:hover:text-white"}`,
									children: opt.label
								}, opt.id);
							})
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					"data-testid": "notebook-filters-panel",
					className: `${showMobileFilters ? "flex" : "hidden"} md:flex flex-wrap items-center justify-between gap-2`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-1.5",
						role: "group",
						"aria-label": "Filter by highlight color",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setSelectedColor("all"),
							className: `min-h-[40px] px-3 rounded-xl text-xs font-medium border transition-colors ${selectedColor === "all" ? "bg-[#1E4D45] border-[#1E4D45] text-white dark:bg-[#4DA897] dark:border-[#4DA897] dark:text-[#0B0E11] eink:bg-black eink:border-black eink:text-white eink-dark:bg-white eink-dark:border-white eink-dark:text-black" : "bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
							children: "All Colors"
						}), COLOR_ORDER.map((colorKey) => {
							const meta = HIGHLIGHT_SEMANTIC_META[colorKey];
							const active = selectedColor === colorKey;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setSelectedColor(active ? "all" : colorKey),
								className: `inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl text-xs font-medium border transition-colors ${active ? "bg-[#14191F] border-[#14191F] text-white dark:bg-[#F1F5F9] dark:border-[#F1F5F9] dark:text-[#0B0E11] eink:bg-black eink:border-black eink:text-white eink-dark:bg-white eink-dark:border-white eink-dark:text-black" : "bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "w-2.5 h-2.5 rounded-full shrink-0 border border-black/20 eink:border-black eink-dark:border-white",
									style: { backgroundColor: meta.swatchHex },
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: meta.shortLabel })]
							}, colorKey);
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap items-center gap-1 text-xs",
						children: [
							{
								id: "all",
								label: "All"
							},
							{
								id: "highlight",
								label: "Highlights"
							},
							{
								id: "underline",
								label: "Underlines"
							},
							{
								id: "note",
								label: "Notes"
							}
						].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setSelectedKind(k.id),
							className: `min-h-[40px] px-3 rounded-xl font-medium transition-colors ${selectedKind === k.id ? "bg-slate-200/80 dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-slate-900 dark:text-white eink:text-white eink-dark:text-black" : "text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-800 dark:hover:text-slate-200 eink:hover:text-black eink-dark:hover:text-white"}`,
							children: k.label
						}, k.id))
					})]
				})]
			}),
			groups.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-8 rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200/90 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-8 text-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Highlighter, {
					className: "w-8 h-8 mx-auto text-slate-300 dark:text-slate-600 eink:text-black eink-dark:text-white",
					"aria-hidden": "true"
				}), annotations.length > 0 && (selectedBookId !== "all" || selectedColor !== "all" || selectedKind !== "all" || searchQuery.trim().length > 0) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-3 font-display text-lg font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white",
						children: "No matching highlights or notes"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300 max-w-md mx-auto",
						children: [
							"Your notebook has ",
							annotations.length,
							" saved item",
							annotations.length === 1 ? "" : "s",
							", but none match the active filters."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							setSelectedBookId("all");
							setSelectedColor("all");
							setSelectedKind("all");
							setSearchQuery("");
						},
						className: "mt-4 inline-flex items-center justify-center min-h-[44px] px-4 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold transition-colors",
						children: "Clear all filters"
					})
				] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-3 font-display text-lg font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white",
					children: "No highlights captured here yet"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300 max-w-md mx-auto",
					children: "Highlight or underline passages while reading any textbook. Color-code Red Flags (Rose), Core Concepts (Amber), or Pharmacology (Violet) and export cleanly to Obsidian or Markdown anytime."
				})] })]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 space-y-6",
				children: [visibleGroups.map((group) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-baseline justify-between gap-2 pb-1.5 border-b border-slate-200/80 dark:border-[#1E252D] eink:border-black eink-dark:border-white",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-lg font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white truncate",
								children: group.title
							}), group.subtitle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
								children: group.subtitle
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-mono-num text-xs text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white shrink-0",
							children: [
								group.entries.length,
								" ",
								group.entries.length === 1 ? "entry" : "entries"
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 md:grid-cols-2 gap-3.5",
						children: group.entries.map((entry) => {
							const created = cardCreatedId === entry.annotation.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
								className: "rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200/90 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-4 sm:p-5 flex flex-col justify-between gap-3 min-w-0 overflow-hidden",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white truncate min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "w-2.5 h-2.5 rounded-full shrink-0 border border-black/20 eink:border-black eink-dark:border-white",
													style: { backgroundColor: entry.colorMeta.swatchHex },
													"aria-hidden": "true"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "truncate",
													children: entry.colorMeta.shortLabel
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-mono-num shrink-0",
												children: [
													"p. ",
													entry.pageNumber,
													" · ",
													entry.annotation.kind
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1.5 text-xs font-medium text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white truncate",
											children: entry.chapterTitle
										}),
										entry.excerpt ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("blockquote", {
											className: "mt-2.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white break-words",
											children: [
												"“",
												entry.excerpt,
												"”"
											]
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-2.5 text-xs italic text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
											children: ["Highlighted passage on page ", entry.pageNumber]
										}),
										entry.noteText && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-3 pt-2.5 border-t border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white text-xs leading-relaxed text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white space-y-1 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "block font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
												children: "Note"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownRichText, {
												text: entry.noteText,
												variant: "note"
											})]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "pt-2.5 border-t border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white flex flex-wrap items-center justify-between gap-2 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-1.5 min-w-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => onOpenLocation(entry.bookId, entry.pageNumber, entry.topicId),
												className: "inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1B222B] min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
													className: "w-3.5 h-3.5 shrink-0",
													"aria-hidden": "true"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-mono-num truncate",
													children: ["p.", entry.pageNumber]
												})]
											}),
											onSendEntryToStudyNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												"data-testid": `notebook-send-to-note-${entry.annotation.id}`,
												onClick: () => onSendEntryToStudyNote(entry),
												className: "inline-flex items-center gap-1 min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-black eink-dark:border-white text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1B222B] whitespace-nowrap",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
													className: "w-3.5 h-3.5 shrink-0",
													"aria-hidden": "true"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "To Note" })]
											}),
											onOpenSmartClozeFromEntry && (entry.excerpt || entry.noteText) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												"data-testid": `notebook-smart-cloze-${entry.annotation.id}`,
												onClick: () => onOpenSmartClozeFromEntry(entry),
												className: "inline-flex items-center gap-1 min-h-[44px] px-3 rounded-xl border border-[#1E4D45]/30 dark:border-[#4DA897]/35 eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white hover:bg-[#1E4D45]/[0.06] dark:hover:bg-[#4DA897]/15 whitespace-nowrap",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cloze" })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => {
													onCreateCardFromEntry(entry);
													setCardCreatedId(entry.annotation.id);
													onNotify?.({
														tone: "success",
														message: `Added flashcard from ${entry.bookTitle} (p. ${entry.pageNumber}).`
													});
													if (cardCreatedTimerRef.current !== null) window.clearTimeout(cardCreatedTimerRef.current);
													cardCreatedTimerRef.current = window.setTimeout(() => setCardCreatedId(null), 1800);
												},
												className: "inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl text-xs font-semibold text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1B222B]",
												children: created ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
													className: "w-3.5 h-3.5 shrink-0",
													"aria-hidden": "true"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Added" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, {
													className: "w-3.5 h-3.5 shrink-0",
													"aria-hidden": "true"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "+ Card" })] })
											})
										]
									}), entry.annotation.source === "vade" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"aria-label": "Delete highlight from notebook",
										onClick: () => onDeleteAnnotation(entry.annotation.id),
										className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 eink:text-black eink-dark:text-white hover:text-rose-600 dark:hover:text-rose-400 shrink-0",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-4 h-4" })
									})]
								})]
							}, entry.annotation.id);
						})
					})]
				}, group.id)), entries.length > visibleEntryLimit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex justify-center pt-1",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setVisibleEntryLimit((lim) => lim + NOTEBOOK_PAGE_STEP),
						className: "min-h-[44px] px-5 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1B222B] transition-colors font-mono-num",
						children: [
							"Show more entries (",
							entries.length - visibleEntryLimit,
							" remaining)"
						]
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-8 rounded-xl bg-slate-50 dark:bg-[#12171D] eink:bg-white eink-dark:bg-black border border-slate-200/80 dark:border-[#1E252D] eink:border-black eink-dark:border-white px-4 py-3 flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-neutral-200",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, {
					className: "w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0 mt-0.5",
					"aria-hidden": "true"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "leading-relaxed",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-semibold text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white",
							children: "Obsidian & Logseq Tip:"
						}),
						" ",
						"Exports include YAML frontmatter and semantic tags (",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
							className: "font-mono-num",
							children: "#red-flag"
						}),
						",",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
							className: "font-mono-num",
							children: "#core-concept"
						}),
						", ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
							className: "font-mono-num",
							children: "#pharmacology"
						}),
						") so your clinical pearls automatically link inside your vault."
					]
				})]
			})
		] })]
	});
};
export { NotebookView };
