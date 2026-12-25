const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/StudyNoteOverflowSheet-BlwAAqYm.js","assets/rolldown-runtime-CdJHXlWv.js","assets/react-vendor-EPqYEHRJ.js","assets/ui-vendor-CY2dek4P.js","assets/studyNotesVault-hZbDwfho.js","assets/clinicalNotebook-ZF-Smmrl.js","assets/topicEngine-DOO-oYna.js","assets/markdownEngine-V6dI1S59.js","assets/noteMedia-B0nIVLRh.js","assets/backNavigation-Dy65qZnq.js","assets/scrollLock-DQ9Cnjho.js","assets/StudyVaultDrawerSheet-RzT1GkTg.js","assets/ObsidianImportModal-wk5HNx7D.js","assets/obsidianImporter-vvQilVwE.js","assets/browser-DZti6xSh.js","assets/nativeSafBridge-Cyzr51NX.js","assets/dist-BsfMueFZ.js","assets/focusManagement-CwK6rY44.js","assets/keyboardViewport-CfAlrmqE.js","assets/HighlightPickerModal-CILR5CD-.js","assets/TableBuilderPopover-Od7Eebqf.js","assets/TableBuilderPopover-C8mFmck7.js","assets/markdownTableBuilder-EvEvHkxe.js","assets/CalloutPickerPopover-Bt8KalVI.js","assets/CalloutPickerPopover-DCxnazJU.js","assets/noteAppearance-B46F5IEj.js","assets/NoteAppearancePopover-DJJBkeQ0.js","assets/NoteAppearancePopover-DqMCCPyb.js","assets/StudyNoteFocusReadModal-Bj-ukJIB.js","assets/speechPreferences-DyIPaLSp.js","assets/NoteStyledCanvas-4Eg_penR.js","assets/vadeStorage-BiyJNgSw.js","assets/searchIndexEngine-Cub6ymz7.js","assets/bidiText-CWnxhQDj.js","assets/displayTheme-DLCqsuDr.js","assets/pdfReaderEngine-B62OsR3d.js","assets/pdfjs-vendor-CyAl2OoX.js","assets/reflowWorkerClient-ZePPRkBs.js","assets/bionicReading-x2NHrMGH.js","assets/preload-helper-DCCMlpyX.js","assets/bookMetadata-CndXFhVS.js","assets/pdfCoordinateTransform-Bvs0MCFC.js","assets/pdfZoom-DqzX4K-s.js","assets/noteMediaCache-pAp2dHWw.js","assets/glidingHighlightOverlay-VURcYQ89.js","assets/ReaderWordPacerDock-Dsh1KLoI.js","assets/readingRuler-DrGgAGIk.js","assets/CitationPeekPopover-Bdsj05S1.js"])))=>i.map(i=>d[i]);
import { r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { i as require_react, t as require_jsx_runtime } from "./react-vendor-EPqYEHRJ.js";
import { B as Plus, C as Sparkles, Ct as Highlighter, Dt as Hash, E as Sigma, En as ArrowUpRight, Et as Heading1, Ft as FolderPlus, G as Pencil, H as Pin, Ht as Eye, It as FolderOpen, J as Paperclip, Kt as Ellipsis, Mn as Archive, Mt as Folder, R as Redo2, S as Square, Sn as Bold, Tt as Heading2, V as Play, Y as Palette, Z as NotebookPen, Zt as Copy, _ as Table2, b as Strikethrough, bn as BookOpen, bt as Italic, c as Undo2, ct as List, dn as ChevronRight, dt as ListOrdered, en as Columns2, et as Minus, f as Trash2, ft as ListIndentIncrease, gn as CalendarDays, ht as Link2, k as Search, kn as ArrowLeft, lt as ListTree, mn as Check, mt as ListChecks, nt as MessageSquareQuote, o as Volume2, pn as ChevronDown, pt as ListIndentDecrease, q as Pause, qt as Download, r as X, s as Upload, tn as CodeXml, un as ChevronUp, vt as LayoutTemplate, w as SlidersHorizontal, wt as Heading3, yt as Layers, z as Quote, zt as FileText } from "./ui-vendor-CY2dek4P.js";
import { a as filterAndGroupNotebookEntries, i as exportNotebookToMarkdown, n as HIGHLIGHT_SEMANTIC_META, o as getDefaultExpandedTopicGroupIds, r as buildTextbookHighlightSummaries } from "./clinicalNotebook-ZF-Smmrl.js";
import { s as isNativeAndroid, x as saveTextFileWithAndroidSafFallback, y as saveBinaryFileWithAndroidSafFallback } from "./nativeSafBridge-Cyzr51NX.js";
import { t as copyTextWithFallback } from "./clipboard-ZbRLLtnZ.js";
import { _ as resolveNoteLinkGraph, a as createVaultEntityId, c as exportStudyNotesCollectionToMarkdown, d as formatLocalDateIso, f as formatTextbookCitationMarkdown, g as normalizeNoteTitleKey, h as mergeTagsWithInlineContent, i as collectStudyNoteTagStats, l as filterStudyNotes, m as getFolderBreadcrumbPath, n as STUDY_NOTEBOOK_COLOR_META, o as ensureDailyStudyLogNote, r as buildFolderTree, s as exportStudyNoteToMarkdown, t as NOTEBOOK_COLOR_ORDER, v as toSafeMarkdownFileName } from "./studyNotesVault-hZbDwfho.js";
import { t as useBackHandler } from "./backNavigation-Dy65qZnq.js";
import { a as applyTemplateToNoteContent, c as MarkdownRichText, i as applySlashCommandInsertion, n as CALLOUT_PRESETS, o as detectSlashCommandTrigger, r as CLINICAL_NOTE_TEMPLATES, s as filterSlashCommands, t as NoteStyledCanvas } from "./NoteStyledCanvas-4Eg_penR.js";
import { t as buildObsidianVaultZipBytes } from "./obsidianImporter-vvQilVwE.js";
import { a as collectReferencedNoteMediaIds, c as extractTargetPathAndPage, d as formatNoteMediaMarkdown, h as parseVadeMediaUrl, i as classifyNoteMediaFile } from "./noteMedia-B0nIVLRh.js";
import { L as getNoteMediaBlobsByIds } from "./vadeStorage-BiyJNgSw.js";
import { i as getNotebookViewSession, s as updateNotebookViewSession, t as attachWindowScrollPreservation } from "./viewSessionState-BDumEm5L.js";
import { _ as resolveReadableWordRange, a as computePacerChunkDwellMs, b as saveWordPacerConfig, c as findLastReadableChunkStartIndex, d as findNextSentenceStartWordIndex, g as loadWordPacerConfig, h as loadBionicConfig, s as findFirstReadableWordIndex, u as findNextReadableWordIndex, y as saveBionicConfig } from "./bionicReading-x2NHrMGH.js";
import { t as createPacerCursorStore } from "./pacerCursorStore-C2Tb6-X9.js";
import { l as saveReadingRulerConfig, s as loadReadingRulerConfig } from "./readingRuler-DrGgAGIk.js";
import { a as startHybridSpeechSession, f as buildPageSpeechChunks, o as stopAllActiveVadeSpeech, r as openAndroidTtsSettings } from "./hybridSpeechEngine-B-Yg2XAI.js";
import { d as clampSpeechRate, g as saveSpeechPreferences, t as DEFAULT_SPEECH_PREFERENCES } from "./speechPreferences-DyIPaLSp.js";
import { n as useScrollLock } from "./scrollLock-DQ9Cnjho.js";
import { n as useKeyboardViewport, t as PROSE_IME_PROPS } from "./keyboardViewport-CfAlrmqE.js";
import { a as countStudyNoteWords, h as toggleMarkdownChecklistLine, m as stripObsidianMarkdownForPreview } from "./markdownEngine-V6dI1S59.js";
import { a as pushNoteNavigationHistory, c as canUndoEditHistory, d as pushEditHistory, f as redoEditHistory, i as popNoteNavigationHistory, l as createEditHistory, n as extractMarkdownOutline, o as applyMarkdownEditAction, p as undoEditHistory, r as findNoteTextMatches, s as canRedoEditHistory, t as detectEditorAutocompleteTrigger, u as detectActiveMarkdownFormats } from "./studyNoteWorkflow-CyFS3um6.js";
import { i as updateNthMarkdownTableSizing, r as detectMarkdownTableAtCursor, t as applyTableDraftToText } from "./markdownTableBuilder-EvEvHkxe.js";
import { d as loadWorkspaceNoteAppearance, m as saveWorkspaceNoteAppearance, p as resolveEffectiveNoteAppearance, t as CALLOUT_VISUAL_PRESETS } from "./noteAppearance-B46F5IEj.js";
import { n as ReaderFocusRuler, t as ReaderWordPacerDock } from "./ReaderWordPacerDock-Dsh1KLoI.js";
import { t as useDialogFocus } from "./focusManagement-CwK6rY44.js";
import { t as __vitePreload } from "./preload-helper-DCCMlpyX.js";
// src/lib/studyNotesFileActions.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
async function exportActiveStudyNoteMarkdown(params) {
	const { note, notebooks, folders, onNotify } = params;
	const markdown = exportStudyNoteToMarkdown(note, {
		notebooks,
		folders
	});
	const fileName = toSafeMarkdownFileName(note.title, "study-note");
	await saveTextFileWithAndroidSafFallback(fileName, markdown, "text/markdown");
	onNotify?.({
		tone: "success",
		message: `Exported "${fileName}".`
	});
}
async function copyActiveStudyNoteMarkdown(params) {
	const { note, notebooks, folders, onCopied, onNotify } = params;
	const markdown = exportStudyNoteToMarkdown(note, {
		notebooks,
		folders
	});
	if (await copyTextWithFallback(markdown)) {
		onCopied(note.id);
		onNotify?.({
			tone: "success",
			message: "Copied study note Markdown to clipboard."
		});
		window.setTimeout(() => onCopied(""), 1800);
	} else await exportActiveStudyNoteMarkdown({
		note,
		notebooks,
		folders,
		onNotify
	});
}
async function exportStudyVaultCollectionMarkdown(params) {
	const { notes, filteredNotes, notebooks, folders, notebooksById, activeNotebookId, activeTag, onNotify } = params;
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
}
async function exportStudyVaultZipArchive(params) {
	const { notes, filteredNotes, notebooks, folders, noteMediaMeta, onNotify } = params;
	const targetNotes = filteredNotes.length > 0 ? filteredNotes : notes;
	if (targetNotes.length === 0) return;
	try {
		const referencedIds = collectReferencedNoteMediaIds(targetNotes, noteMediaMeta);
		const mediaBlobsById = referencedIds.size > 0 ? await getNoteMediaBlobsByIds(Array.from(referencedIds)) : {};
		const { zipBytes, fileCount, folderCount, attachmentCount, fileName } = await buildObsidianVaultZipBytes({
			notes: targetNotes,
			notebooks,
			folders,
			noteMediaMeta,
			mediaBlobsById
		});
		if ((await saveBinaryFileWithAndroidSafFallback(fileName, zipBytes, "application/zip")).cancelled) return;
		onNotify?.({
			tone: "success",
			message: attachmentCount > 0 ? `Exported ${fileCount} note${fileCount === 1 ? "" : "s"} and ${attachmentCount} attachment${attachmentCount === 1 ? "" : "s"} across ${folderCount} folder${folderCount === 1 ? "" : "s"} to .zip.` : `Exported ${fileCount} note${fileCount === 1 ? "" : "s"} across ${folderCount} folder${folderCount === 1 ? "" : "s"} to .zip.`
		});
	} catch (err) {
		onNotify?.({
			tone: "error",
			message: err instanceof Error ? err.message : "Unable to export .zip vault archive."
		});
	}
}
// src/components/StudyNoteDockedToolbar.tsx
var import_jsx_runtime = require_jsx_runtime();
var StudyNoteDockedToolbar = ({ canUndo, canRedo, onUndo, onRedo, onFormat, activeFormats, onInsertCalloutPreset, onOpenCalloutPicker, onOpenTableBuilder, onOpenTemplates, onOpenAppearance, onInsertWikilink, onInsertBookCitation, onInsertHighlight, onInsertMedia, isKeyboardOpen = false, bottomInset = 0, dockedOnMobile = true }) => {
	const [calloutMenuOpen, setCalloutMenuOpen] = (0, import_react.useState)(false);
	const calloutMenuRef = (0, import_react.useRef)(null);
	const calloutDropdownRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (!calloutMenuOpen) return;
		const onPointerDown = (e) => {
			const target = e.target;
			if (calloutMenuRef.current && target && !calloutMenuRef.current.contains(target) && !calloutDropdownRef.current?.contains(target)) setCalloutMenuOpen(false);
		};
		const onKey = (e) => {
			if (e.key === "Escape") setCalloutMenuOpen(false);
		};
		window.addEventListener("pointerdown", onPointerDown);
		window.addEventListener("keydown", onKey);
		return () => {
			window.removeEventListener("pointerdown", onPointerDown);
			window.removeEventListener("keydown", onKey);
		};
	}, [calloutMenuOpen]);
	const preventBlur = (e) => {
		e.preventDefault();
	};
	const iconBtnCls = (active = false) => `relative min-h-[36px] min-w-[36px] px-2 inline-flex items-center justify-center rounded-lg border transition-colors disabled:opacity-35 disabled:pointer-events-none shrink-0 touch-manipulation before:content-[""] before:absolute before:-inset-y-1 before:inset-x-0 active:scale-[0.96] ${active ? "border-[var(--vade-accent-border)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black font-semibold" : "border-transparent text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-white/[0.08] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900"}`;
	const labelBtnCls = (active = false) => `vade-btn-secondary !min-h-[36px] !px-3 !py-1.5 text-xs ${active ? "!border-[var(--vade-accent-border)] !bg-[var(--vade-accent-soft)] !text-[var(--vade-accent-text)]" : ""}`;
	const divider = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		"aria-hidden": "true",
		className: "h-4 w-px bg-slate-200 dark:bg-[#26303B] eink:bg-black/40 eink-dark:bg-white/40 mx-1 shrink-0"
	});
	const mobileBottomStyle = dockedOnMobile && bottomInset > 0 ? { bottom: `${bottomInset}px` } : void 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "toolbar",
		"aria-label": "Markdown formatting toolbar",
		"data-testid": "study-note-format-toolbar",
		style: mobileBottomStyle,
		className: dockedOnMobile ? `fixed left-0 right-0 bottom-0 z-40 lg:static lg:z-auto border-t border-[var(--vade-border)] eink:border-t-[1.5px] eink:border-black eink-dark:border-t-[1.5px] eink-dark:border-white lg:border lg:rounded-xl bg-white/98 dark:bg-[#11161C]/98 eink:bg-white eink-dark:bg-black backdrop-blur-md ${isKeyboardOpen ? "pb-1" : "pb-safe lg:pb-0"}` : "border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white rounded-xl bg-white dark:bg-[#11161C] eink:bg-white eink-dark:bg-black",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-nowrap lg:flex-wrap items-center gap-1.5 lg:gap-1 px-2.5 py-1.5 overflow-x-auto lg:overflow-visible overscroll-x-contain vade-no-scrollbar",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-testid": "study-note-md-undo",
						disabled: !canUndo,
						onMouseDown: preventBlur,
						onClick: onUndo,
						"aria-label": "Undo edit",
						title: "Undo (Ctrl+Z)",
						className: iconBtnCls(false),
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
						className: iconBtnCls(false),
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
						"aria-pressed": Boolean(activeFormats?.h1),
						title: "Heading 1",
						className: iconBtnCls(Boolean(activeFormats?.h1)),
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
						"aria-pressed": Boolean(activeFormats?.h2),
						title: "Heading 2",
						className: iconBtnCls(Boolean(activeFormats?.h2)),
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
						"aria-pressed": Boolean(activeFormats?.h3),
						title: "Heading 3",
						className: iconBtnCls(Boolean(activeFormats?.h3)),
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
						"aria-pressed": Boolean(activeFormats?.bold),
						title: "Bold (**text**)",
						className: iconBtnCls(Boolean(activeFormats?.bold)),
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
						"aria-pressed": Boolean(activeFormats?.italic),
						title: "Italic (*text*)",
						className: iconBtnCls(Boolean(activeFormats?.italic)),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Italic, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-testid": "study-note-md-strike",
						onMouseDown: preventBlur,
						onClick: () => onFormat("strike"),
						"aria-label": "Strikethrough",
						"aria-pressed": Boolean(activeFormats?.strike),
						title: "Strikethrough (~~text~~)",
						className: iconBtnCls(Boolean(activeFormats?.strike)),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Strikethrough, {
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
						"aria-pressed": Boolean(activeFormats?.highlight),
						title: "Highlight (==text==)",
						className: iconBtnCls(Boolean(activeFormats?.highlight)),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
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
						"aria-pressed": Boolean(activeFormats?.code),
						title: "Inline or block code",
						className: iconBtnCls(Boolean(activeFormats?.code)),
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
						"aria-pressed": Boolean(activeFormats?.math),
						title: "MathJax formula ($...$ / $$...$$)",
						className: iconBtnCls(Boolean(activeFormats?.math)),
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
						"aria-pressed": Boolean(activeFormats?.blockquote),
						title: "Blockquote (>)",
						className: iconBtnCls(Boolean(activeFormats?.blockquote)),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Quote, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						ref: calloutMenuRef,
						className: "relative inline-flex items-center shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": "study-note-md-callout",
							onMouseDown: preventBlur,
							onClick: () => {
								if (onOpenCalloutPicker) onOpenCalloutPicker();
								else onFormat("callout");
							},
							"aria-label": "Color-coded callout picker",
							"aria-pressed": Boolean(activeFormats?.callout),
							title: "Color-Coded Callout Picker",
							className: iconBtnCls(Boolean(activeFormats?.callout)),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquareQuote, {
								className: "w-4 h-4 shrink-0",
								"aria-hidden": "true"
							})
						}), onInsertCalloutPreset && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": "study-note-callout-preset-trigger",
							onMouseDown: preventBlur,
							onClick: () => setCalloutMenuOpen((v) => !v),
							"aria-label": "Choose quick callout preset",
							"aria-expanded": calloutMenuOpen,
							"aria-haspopup": "menu",
							title: "Quick Callout Presets",
							className: "relative min-h-[36px] w-6 inline-flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-white/[0.08] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 shrink-0 -ml-1 before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
								className: "w-3 h-3 shrink-0",
								"aria-hidden": "true"
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-testid": "study-note-md-hr",
						onMouseDown: preventBlur,
						onClick: () => onFormat("hr"),
						"aria-label": "Insert horizontal divider",
						title: "Divider (---)",
						className: iconBtnCls(false),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						})
					}),
					divider,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-testid": "study-note-md-list",
						onMouseDown: preventBlur,
						onClick: () => onFormat("list"),
						"aria-label": "Insert bullet list",
						"aria-pressed": Boolean(activeFormats?.list),
						title: "Bullet list (- )",
						className: iconBtnCls(Boolean(activeFormats?.list)),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(List, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-testid": "study-note-md-numbered",
						onMouseDown: preventBlur,
						onClick: () => onFormat("numbered_list"),
						"aria-label": "Insert numbered list",
						"aria-pressed": Boolean(activeFormats?.numbered_list),
						title: "Numbered list (1. )",
						className: iconBtnCls(Boolean(activeFormats?.numbered_list)),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListOrdered, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-testid": "study-note-md-checklist",
						onMouseDown: preventBlur,
						onClick: () => onFormat("checklist"),
						"aria-label": "Insert checklist item",
						"aria-pressed": Boolean(activeFormats?.checklist),
						title: "Checklist (- [ ])",
						className: iconBtnCls(Boolean(activeFormats?.checklist)),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListChecks, {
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
						className: iconBtnCls(false),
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
						className: iconBtnCls(false),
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
						onClick: () => {
							if (onOpenTableBuilder) onOpenTableBuilder();
							else onFormat("table");
						},
						"aria-label": "Interactive table builder",
						"aria-pressed": Boolean(activeFormats?.table),
						className: labelBtnCls(Boolean(activeFormats?.table)),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Table2, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Table" })]
					}),
					onOpenTemplates && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-testid": "study-note-md-templates",
						onMouseDown: preventBlur,
						onClick: onOpenTemplates,
						"aria-label": "Insert clinical template",
						className: labelBtnCls(false),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutTemplate, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Templates" })]
					}),
					onOpenAppearance && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-testid": "study-note-md-appearance",
						onMouseDown: preventBlur,
						onClick: onOpenAppearance,
						"aria-label": "Typography, spacing, and card style",
						className: labelBtnCls(false),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Palette, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Style" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-testid": "study-note-md-wikilink",
						onMouseDown: preventBlur,
						onClick: onInsertWikilink,
						"aria-label": "Insert note wikilink",
						className: labelBtnCls(false),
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
						className: labelBtnCls(false),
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
						className: labelBtnCls(false),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Highlighter, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Highlight" })]
					}),
					onInsertMedia && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-testid": "study-note-md-media",
						onMouseDown: preventBlur,
						onClick: onInsertMedia,
						"aria-label": "Attach image, audio, video, or PDF",
						className: labelBtnCls(false),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Paperclip, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Media" })]
					})
				]
			}), onInsertCalloutPreset && calloutMenuOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				ref: calloutDropdownRef,
				role: "menu",
				"aria-label": "Callout presets",
				"data-testid": "study-note-callout-preset-menu",
				className: `${dockedOnMobile ? "absolute right-2.5 bottom-full mb-1.5 lg:bottom-auto lg:top-full lg:mt-1.5 lg:mb-0 z-50 w-[min(15.5rem,calc(100vw-1.5rem))]" : "absolute right-2.5 top-full mt-1.5 z-50 w-[min(15.5rem,calc(100vw-2rem))]"} rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-xl py-1 overflow-hidden`,
				children: [onOpenCalloutPicker && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					role: "menuitem",
					"data-testid": "callout-preset-custom-builder",
					onMouseDown: preventBlur,
					onClick: () => {
						setCalloutMenuOpen(false);
						onOpenCalloutPicker();
					},
					className: "w-full min-h-[38px] px-3 py-1.5 flex items-center justify-between gap-2 text-left text-xs font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white border-b border-[var(--vade-border-subtle)] hover:bg-[var(--vade-surface-hover)] transition-colors",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "inline-flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquareQuote, {
							className: "w-3.5 h-3.5 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Custom Callout Picker…" })]
					})
				}), CALLOUT_PRESETS.map((preset) => {
					const visual = CALLOUT_VISUAL_PRESETS.find((v) => v.id === preset.id);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						role: "menuitem",
						"data-testid": `callout-preset-${preset.id}`,
						onMouseDown: preventBlur,
						onClick: () => {
							setCalloutMenuOpen(false);
							onInsertCalloutPreset(preset);
						},
						className: "w-full min-h-[38px] px-3 py-1.5 flex items-center justify-between gap-2 text-left text-xs font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 transition-colors",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-2 min-w-0",
							children: [visual && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `w-2.5 h-2.5 rounded-full shrink-0 border border-black/15 eink:bg-black eink-dark:bg-white ${visual.swatchClass}`,
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate",
								children: preset.label
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-mono-num text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 shrink-0",
							children: [
								"[!",
								preset.id,
								"]"
							]
						})]
					}, preset.id);
				})]
			})]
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
			className: "w-full sm:max-w-md vade-vv-sheet-max-h flex flex-col rounded-t-3xl sm:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe vade-sheet-up sm:vade-modal-in",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-5 py-4 border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
						className: "w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "cite-book-modal-title",
						className: "font-display text-base font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate",
						children: "Cite Textbook Page"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					"aria-label": "Close textbook citation picker",
					className: "vade-icon-btn",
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
							className: "w-full min-h-[38px] px-3 rounded-lg bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white",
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
							className: "w-full min-h-[38px] px-3 rounded-lg bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white",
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
							className: "w-full min-h-[38px] px-3 rounded-lg font-mono-num bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2.5 min-h-[44px] text-xs text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: insertQuoteBlock,
							onChange: (e) => setInsertQuoteBlock(e.target.checked),
							className: "rounded border-slate-300 accent-[var(--vade-accent)] text-[var(--vade-accent-text)] focus:ring-[var(--vade-accent)]"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Also insert source reference line into note text" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-end gap-2 pt-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onClose,
							className: "vade-btn-ghost",
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "submit",
							"data-testid": "confirm-cite-book-btn",
							className: "vade-btn-primary",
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
		className: "space-y-4 pt-4 border-t border-[var(--vade-border)] eink:border-black eink-dark:border-white",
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
					className: "vade-btn-secondary min-h-[34px] px-3.5 text-xs text-[var(--vade-accent-text)]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
						className: "w-3.5 h-3.5 shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cite Page" })]
				})]
			}), note.bookCitations.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
				children: "No textbook pages cited yet. Link pages for one-tap jump into the PDF Reader."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "divide-y divide-[var(--vade-border-subtle)] eink:divide-black/30 eink-dark:divide-white/30 border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white rounded-xl overflow-hidden bg-slate-50/50 dark:bg-[#0E1217]/60 eink:bg-white eink-dark:bg-black",
				children: note.bookCitations.map((cite) => {
					const bookExists = booksById.has(cite.bookId);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2 px-3 py-1.5 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: !bookExists,
							onClick: () => onOpenBookCitation(cite.bookId, cite.pageNumber, cite.topicId),
							className: "flex-1 min-w-0 min-h-[40px] flex items-center gap-2 text-left text-xs text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white hover:text-[var(--vade-accent-text)] disabled:opacity-55",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
									className: "w-3.5 h-3.5 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0",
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
							className: "vade-icon-btn !w-8 !h-8 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 shrink-0",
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
						className: "w-full text-left rounded-xl border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217]/70 eink:bg-white eink-dark:bg-black px-3.5 py-2.5 hover:border-[var(--vade-accent-border)] transition-colors",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								dir: "auto",
								className: "text-xs font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white truncate text-start",
								children: entry.sourceNote.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] font-mono-num text-slate-400 dark:text-slate-500 shrink-0",
								children: new Date(entry.sourceNote.updatedAt).toLocaleDateString()
							})]
						}), entry.snippets.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							dir: "auto",
							className: "mt-1 text-xs text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-200 line-clamp-2 break-words text-start",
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
							className: `inline-flex items-center gap-1 min-h-[32px] underline underline-offset-2 ${link.resolvedNote ? "text-[var(--vade-accent-text)] decoration-[var(--vade-accent-border)] eink:text-black eink-dark:text-white" : "text-slate-500 dark:text-slate-400 decoration-dashed decoration-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300"}`,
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
// src/components/notes/StudyNoteListItem.tsx
/**
* Memoized Study Note row so typing in the active editor, toggling popovers,
* or changing toolbar state skips re-rendering untouched list items.
*/
var StudyNoteListItem = import_react.memo(({ note, notebook, folderPathLabel, isSelected, onSelect }) => {
	const meta = notebook ? STUDY_NOTEBOOK_COLOR_META[notebook.color] : null;
	const cleanPreview = import_react.useMemo(() => stripObsidianMarkdownForPreview(note.content, 115), [note.content]);
	const updatedLabel = import_react.useMemo(() => new Date(note.updatedAt).toLocaleDateString(void 0, {
		month: "short",
		day: "numeric"
	}), [note.updatedAt]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		"data-testid": `study-note-list-item-${note.id}`,
		onClick: () => onSelect(note.id),
		className: `w-full min-h-[68px] px-4 py-3.5 text-left flex items-center justify-between gap-3 transition-colors [content-visibility:auto] [contain-intrinsic-size:auto_76px] ${isSelected ? "lg:bg-[var(--vade-accent-soft)] lg:eink:bg-neutral-100 lg:eink-dark:bg-neutral-900 hover:bg-[var(--vade-surface-hover)]" : "hover:bg-[var(--vade-surface-hover)]"}`,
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
						}), updatedLabel]
					})]
				}),
				cleanPreview && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-xs text-slate-600 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 line-clamp-1",
					children: cleanPreview
				}),
				(notebook || folderPathLabel || note.tags.length > 0 || note.bookCitations.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-1 flex items-center gap-1.5 text-[11px] font-mono-num text-slate-400 dark:text-slate-500 truncate",
					children: [
						notebook && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "shrink-0",
							children: notebook.name
						}),
						folderPathLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-1 truncate",
							children: [notebook ? "· " : "", folderPathLabel]
						}),
						note.tags.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "truncate",
							children: [notebook || folderPathLabel ? "· " : "", note.tags.slice(0, 3).map((t) => `#${t}`).join(" ")]
						}),
						note.bookCitations.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "shrink-0",
							children: [
								notebook || folderPathLabel || note.tags.length > 0 ? "· " : "",
								note.bookCitations.length,
								" ",
								note.bookCitations.length === 1 ? "citation" : "citations"
							]
						})
					]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
			className: "w-4 h-4 text-slate-300 dark:text-slate-600 eink:text-black eink-dark:text-white shrink-0 lg:hidden",
			"aria-hidden": "true"
		})]
	});
});
StudyNoteListItem.displayName = "StudyNoteListItem";
// src/components/notes/StudyNotesDesktopVaultRail.tsx
var StudyNotesDesktopVaultRail = ({ searchQuery, setSearchQuery, totalNotesCount, dailyNoteCount, unfiledNoteCount, notebooks, noteCountsByNotebook, activeNotebookId, setActiveNotebookId, onDeleteNotebook, showNewNotebookForm, setShowNewNotebookForm, newNotebookName, setNewNotebookName, newNotebookColor, setNewNotebookColor, handleCreateNotebookSubmit, folders, folderTree, activeFolderId, setActiveFolderId, showNewFolderForm, setShowNewFolderForm, newFolderParentId, setNewFolderParentId, newFolderName, setNewFolderName, desktopNewFolderInputRef, handleCreateFolderSubmit, renderFolderTreeNodes, tagStats, activeTag, setActiveTag }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "hidden lg:block p-3 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative flex items-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
					className: "w-4 h-4 text-slate-400 dark:text-slate-500 eink:text-black eink-dark:text-white absolute left-3 pointer-events-none",
					"aria-hidden": "true"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "text",
					dir: "auto",
					value: searchQuery,
					onChange: (e) => setSearchQuery(e.target.value),
					placeholder: "Filter notes, #tags, citations...",
					"aria-label": "Filter study notes",
					"data-testid": "study-notes-search-input",
					className: "w-full min-h-[36px] pl-9 pr-8 rounded-lg bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 text-start"
				}),
				searchQuery && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-label": "Clear note filter",
					onClick: () => setSearchQuery(""),
					className: "vade-icon-btn !w-7 !h-7 !absolute right-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" })
				})
			]
		})
	}),
	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "hidden lg:block p-3 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white space-y-1.5",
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
					className: "vade-btn-ghost min-h-[32px] px-3 text-xs font-semibold text-[var(--vade-accent-text)]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
						className: "w-3.5 h-3.5",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Add" })]
				})]
			}),
			showNewNotebookForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleCreateNotebookSubmit,
				className: "pt-1 pb-2 space-y-2 border-b border-[var(--vade-border-subtle)]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "text",
						dir: "auto",
						value: newNotebookName,
						onChange: (e) => setNewNotebookName(e.target.value),
						placeholder: "Notebook name (e.g. ICU Pearls)",
						"aria-label": "New notebook name",
						"data-testid": "new-notebook-name-input",
						className: "w-full min-h-[38px] px-2.5 rounded-lg bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white text-start"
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
								className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1 min-h-[30px] px-3 py-1 rounded-lg text-[11px] border ${newNotebookColor === col ? "border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black font-semibold" : "border-[var(--vade-border)] text-slate-600 dark:text-slate-300"}`,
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
							className: "vade-btn-ghost min-h-[34px] px-3.5 text-xs",
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							"data-testid": "create-notebook-submit-btn",
							className: "vade-btn-primary min-h-[34px] px-4 text-xs",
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
							setActiveNotebookId(scope.id);
							setActiveFolderId("all");
						},
						className: `w-full min-h-[38px] px-3.5 py-2 rounded-xl flex items-center justify-between gap-2 text-xs transition-colors ${active ? "bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black font-semibold" : "text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100/80 dark:hover:bg-[#192029]"}`,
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
						className: `group flex items-center gap-1 rounded-xl pr-1 transition-colors ${active ? "bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black" : "text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100/80 dark:hover:bg-[#192029]"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								setActiveNotebookId(nb.id);
								setActiveFolderId("all");
							},
							className: "flex-1 min-w-0 min-h-[38px] px-3.5 py-2 flex items-center gap-2 text-left text-xs font-medium",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "w-2.5 h-2.5 rounded-full border border-black/20 shrink-0",
									style: { backgroundColor: meta.swatchHex },
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									dir: "auto",
									className: "truncate flex-1 text-start",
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
							className: "vade-icon-btn !w-7 !h-7 opacity-0 group-hover:opacity-100 hover:text-rose-600 dark:hover:text-rose-400 shrink-0",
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
		className: "hidden lg:block p-3 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white space-y-1.5",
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
						className: "vade-btn-ghost min-h-[32px] px-3 text-xs",
						children: "All"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-testid": "add-folder-toggle-btn",
						onClick: () => {
							setNewFolderParentId(null);
							setShowNewFolderForm((v) => !v);
						},
						"aria-label": "Create folder",
						className: "vade-btn-ghost min-h-[32px] px-3 text-xs font-semibold text-[var(--vade-accent-text)]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderPlus, {
							className: "w-3.5 h-3.5",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Folder" })]
					})]
				})]
			}),
			showNewFolderForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleCreateFolderSubmit,
				className: "pt-1 pb-2 space-y-2 border-b border-[var(--vade-border-subtle)]",
				children: [
					newFolderParentId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[11px] text-slate-500 dark:text-slate-400 truncate",
						children: [
							"Inside:",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								dir: "auto",
								className: "font-medium text-slate-700 dark:text-slate-200",
								children: folders.find((f) => f.id === newFolderParentId)?.name
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						ref: desktopNewFolderInputRef,
						type: "text",
						dir: "auto",
						value: newFolderName,
						onChange: (e) => setNewFolderName(e.target.value),
						placeholder: "Folder name (e.g. Airway)",
						"aria-label": "New folder name",
						"data-testid": "new-folder-name-input",
						className: "w-full min-h-[38px] px-2.5 rounded-lg bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white text-start"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-end gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								setShowNewFolderForm(false);
								setNewFolderParentId(null);
							},
							className: "vade-btn-ghost min-h-[34px] px-3.5 text-xs",
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							"data-testid": "create-folder-submit-btn",
							className: "vade-btn-primary min-h-[34px] px-4 text-xs",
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
		className: "hidden lg:block p-3 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white space-y-1.5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between px-1",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-[11px] font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
				children: "Tags"
			}), activeTag && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => setActiveTag(null),
				className: "text-[11px] text-[var(--vade-accent-text)] hover:underline",
				children: ["Clear #", activeTag]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex flex-wrap items-center gap-x-2.5 gap-y-1 px-1",
			children: tagStats.slice(0, 18).map((item) => {
				const selected = activeTag === item.tag;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setActiveTag(selected ? null : item.tag),
					className: `inline-flex items-center gap-0.5 min-h-[32px] text-xs font-mono-num transition-colors ${selected ? "font-semibold underline underline-offset-2 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white" : "text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:text-[var(--vade-accent-text)]"}`,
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
	})
] });
// src/components/notes/StudyNotesModalsHost.tsx
var StudyNoteOverflowSheet = (0, import_react.lazy)(() => __vitePreload(() => import("./StudyNoteOverflowSheet-BlwAAqYm.js").then((m) => ({ default: m.StudyNoteOverflowSheet })), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10])));
var StudyVaultDrawerSheet = (0, import_react.lazy)(() => __vitePreload(() => import("./StudyVaultDrawerSheet-RzT1GkTg.js").then((m) => ({ default: m.StudyVaultDrawerSheet })), __vite__mapDeps([11,1,2,3,4,5,6,7,8,9,10])));
var ObsidianImportModal = (0, import_react.lazy)(() => __vitePreload(() => import("./ObsidianImportModal-wk5HNx7D.js").then((m) => ({ default: m.ObsidianImportModal })), __vite__mapDeps([12,1,2,3,13,14,4,5,6,7,8,15,16,9,17,10,18])));
var HighlightPickerModal = (0, import_react.lazy)(() => __vitePreload(() => import("./HighlightPickerModal-CILR5CD-.js").then((m) => ({ default: m.HighlightPickerModal })), __vite__mapDeps([19,1,2,3,5,6,4,7,8,9,17,10,18])));
var TableBuilderPopover = (0, import_react.lazy)(() => __vitePreload(() => import("./TableBuilderPopover-Od7Eebqf.js").then((m) => ({ default: m.TableBuilderPopover })), __vite__mapDeps([20,21,1,2,3,7,8,22,18])));
var CalloutPickerPopover = (0, import_react.lazy)(() => __vitePreload(() => import("./CalloutPickerPopover-Bt8KalVI.js").then((m) => ({ default: m.CalloutPickerPopover })), __vite__mapDeps([23,24,1,2,3,25,18])));
var NoteAppearancePopover = (0, import_react.lazy)(() => __vitePreload(() => import("./NoteAppearancePopover-DJJBkeQ0.js").then((m) => ({ default: m.NoteAppearancePopover })), __vite__mapDeps([26,27,1,2,3,18,25])));
var StudyNoteFocusReadModal = (0, import_react.lazy)(() => __vitePreload(() => import("./StudyNoteFocusReadModal-Bj-ukJIB.js").then((m) => ({ default: m.StudyNoteFocusReadModal })), __vite__mapDeps([28,1,2,3,29,4,5,6,7,8,30,31,32,33,10,34,15,16,35,36,37,38,39,40,41,42,25,43,9,17,44,45,46])));
var StudyNoteTemplatesModal = (0, import_react.lazy)(() => __vitePreload(() => import("./StudyNoteFocusReadModal-Bj-ukJIB.js").then((m) => ({ default: m.StudyNoteTemplatesModal })), __vite__mapDeps([28,1,2,3,29,4,5,6,7,8,30,31,32,33,10,34,15,16,35,36,37,38,39,40,41,42,25,43,9,17,44,45,46])));
var CitationPeekPopover = (0, import_react.lazy)(() => __vitePreload(() => import("./CitationPeekPopover-Bdsj05S1.js").then((m) => ({ default: m.CitationPeekPopover })), __vite__mapDeps([47,1,2,3,31,32,33,4,5,6,7,8,9])));
var StudyNotesModalsHost = (props) => {
	const { activeNote, books, annotations, notebooks, folders, notes, noteMediaMeta, folderTree, tagStats, dailyNoteCount, unfiledNoteCount, noteCountsByNotebook, activeNotebookId, setActiveNotebookId, activeFolderId, setActiveFolderId, activeTag, setActiveTag, setIncludeSubfolderNotes, setExpandedFolderIds, setActiveNoteId, setNoteMode, setMobilePane, openExistingNoteInReadMode, showOverflowSheet, setShowOverflowSheet, availableFoldersForActiveNote, bionicConfig, rulerConfig, noteDockOpen, canCreateFlashcard, copiedNoteId, handleUpdateActiveNote, handleToggleBionicNotes, handleUpdateRulerConfig, handleToggleFollowListenDock, setFocusHistoryIds, setFocusReadOpen, setFindBarOpen, findInputRef, handleCreateFlashcardFromActiveNote, handleCopyActiveNoteMarkdown, handleExportActiveNoteMarkdown, mediaInputRef, onSaveNoteMediaAsset, onDeleteNote, onDeleteNotebook, onNotify, showVaultDrawer, setShowVaultDrawer, showNewNotebookForm, setShowNewNotebookForm, newNotebookName, setNewNotebookName, newNotebookColor, setNewNotebookColor, handleCreateNotebookSubmit, showNewFolderForm, setShowNewFolderForm, newFolderParentId, setNewFolderParentId, newFolderName, setNewFolderName, handleCreateFolderSubmit, renderFolderTreeNodes, setShowObsidianImport, onImportVault, handleExportVaultCollection, handleExportVaultZip, showCitePicker, setShowCitePicker, handleAddCitation, showHighlightPicker, setShowHighlightPicker, handleInsertPickedHighlight, showObsidianImport, focusReadOpen, displayTheme, activeNotebookMeta, activeFolderLabel, wordCount, activeFolderSegments, noteFontSize, readerHandedness, effectiveNoteAppearance, noteOutline, showFocusOutlineMenu, setShowFocusOutlineMenu, focusOutlineMenuRef, focusOutlineDropdownRef, focusPreviewRef, focusHistoryIds, handleSelectOutlineItem, handleAdjustNoteFontSize, handleTopListenButtonClick, setAppearanceOpen, isNoteDockActive, isSpeechActive, isSpeakingThisNote, pacerIsPlaying, pacerConfig, pacerCursorStore, noteWordsCount, localSpeechPrefs, noteSpeechStatus, noteSpeechSource, handleChangeNoteDockMode, handleToggleNoteSpeechPlay, handleNoteSpeechRewindSeconds, handleNoteSpeechStepWord, handleNoteSpeechStepSentence, updateNoteSpeechPrefs, handleToggleNotePacerPlay, handleStepNotePacer, handleStepNotePacerSentence, handleAdjustNotePacerWpm, handleCycleNotePacerChunkSize, handleCloseNoteDock, handleNotePacerWordsChange, handleNoteSelectWord, handleRelinkMissingMedia, onImportMediaPdfToLibrary, resolveEmbedNoteForReader, linkGraph, handleToggleChecklistAtLine, handleFocusOpenWikilink, findBarOpen, findQuery, findMatchIdx, handlePeekBookCitation, citationPeekTarget, setCitationPeekTarget, onOpenLocation, onOpenLocationWithNoteContext, tableBuilderOpen, setTableBuilderOpen, detectedTable, setDetectedTable, handleConfirmTableBuilder, calloutPickerOpen, setCalloutPickerOpen, calloutInitialBody, handleInsertCustomCallout, appearanceOpen, setWorkspaceDefaultAppearance, templatesModalOpen, setTemplatesModalOpen, handleApplyTemplateToActiveNote } = props;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		activeNote && showOverflowSheet && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
			fallback: null,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudyNoteOverflowSheet, {
				open: showOverflowSheet,
				onClose: () => setShowOverflowSheet(false),
				note: activeNote,
				notebooks,
				availableFolders: availableFoldersForActiveNote,
				bionicEnabled: bionicConfig.enabled,
				rulerEnabled: rulerConfig.enabled,
				followListenOpen: noteDockOpen,
				canCreateFlashcard,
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
				onOpenFind: () => {
					setFindBarOpen(true);
					window.setTimeout(() => {
						findInputRef.current?.focus();
						findInputRef.current?.select();
					}, 35);
				},
				onCreateFlashcard: handleCreateFlashcardFromActiveNote,
				onTogglePin: () => handleUpdateActiveNote({ pinned: !activeNote.pinned }, true),
				onCopyMarkdown: () => void handleCopyActiveNoteMarkdown(),
				onExportMarkdown: () => void handleExportActiveNoteMarkdown(),
				onAttachMedia: onSaveNoteMediaAsset ? () => mediaInputRef.current?.click() : void 0,
				onDeleteNote: () => {
					const toDelete = activeNote.id;
					onDeleteNote(toDelete);
					setActiveNoteId(null);
					setMobilePane("browse");
					onNotify?.({
						tone: "info",
						message: "Deleted study note."
					});
				}
			})
		}),
		showVaultDrawer && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
			fallback: null,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudyVaultDrawerSheet, {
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
				onExportVaultZip: () => void handleExportVaultZip(),
				canExportNotes: notes.length > 0
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextbookCitationPickerModal, {
			open: showCitePicker,
			books,
			onClose: () => setShowCitePicker(false),
			onAddCitation: handleAddCitation
		}),
		showHighlightPicker && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
			fallback: null,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HighlightPickerModal, {
				open: showHighlightPicker,
				annotations,
				books,
				onClose: () => setShowHighlightPicker(false),
				onInsertHighlight: handleInsertPickedHighlight
			})
		}),
		onImportVault && showObsidianImport && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
			fallback: null,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ObsidianImportModal, {
				open: showObsidianImport,
				existingNotebooks: notebooks,
				existingFolders: folders,
				existingNotes: notes,
				existingMedia: noteMediaMeta,
				onClose: () => setShowObsidianImport(false),
				onConfirmImport: async (plan) => {
					await onImportVault(plan);
					const importedNotes = [...plan.notesToCreate, ...plan.notesToUpdate];
					const count = importedNotes.length;
					const mediaCount = plan.mediaToSave?.length ?? 0;
					const folderCount = plan.foldersToCreate.length;
					onNotify?.({
						tone: "success",
						message: mediaCount > 0 ? `Imported ${count} note${count === 1 ? "" : "s"} across ${folderCount} folder${folderCount === 1 ? "" : "s"} and ${mediaCount} attachment${mediaCount === 1 ? "" : "s"}.` : folderCount > 0 ? `Imported ${count} note${count === 1 ? "" : "s"} across ${folderCount} folder${folderCount === 1 ? "" : "s"}.` : `Imported ${count} note${count === 1 ? "" : "s"} from Obsidian vault.`
					});
					if (plan.foldersToCreate.length > 0) setExpandedFolderIds((prev) => {
						const next = new Set(prev);
						for (const f of plan.foldersToCreate) next.add(f.id);
						return next;
					});
					const targetNotebookIds = new Set(importedNotes.map((n) => n.notebookId).filter((id) => Boolean(id)));
					if (targetNotebookIds.size === 1) setActiveNotebookId(Array.from(targetNotebookIds)[0]);
					else if (targetNotebookIds.size > 1) setActiveNotebookId("all");
					setActiveFolderId("all");
					setIncludeSubfolderNotes(false);
					const openedNote = plan.notesToCreate[0] ?? plan.notesToUpdate[0];
					if (openedNote && count === 1 && folderCount === 0) openExistingNoteInReadMode(openedNote.id);
					else {
						if (openedNote) {
							setActiveNoteId(openedNote.id);
							setNoteMode("read");
						}
						setMobilePane("browse");
					}
				}
			})
		}),
		activeNote && focusReadOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
			fallback: null,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudyNoteFocusReadModal, {
				open: focusReadOpen,
				note: activeNote,
				displayTheme,
				activeNotebookMeta,
				activeFolderLabel,
				wordCount,
				noteMediaMeta,
				activeFolderSegments,
				noteFontSize,
				bionicConfig,
				rulerConfig,
				readerHandedness,
				effectiveNoteAppearance,
				noteOutline,
				showFocusOutlineMenu,
				setShowFocusOutlineMenu,
				focusOutlineMenuRef,
				focusOutlineDropdownRef,
				focusPreviewRef,
				focusHistoryIds,
				onPopHistory: () => {
					const prevId = focusHistoryIds[focusHistoryIds.length - 1];
					setFocusHistoryIds((h) => h.slice(0, -1));
					if (prevId) setActiveNoteId(prevId);
				},
				onClose: () => setFocusReadOpen(false),
				onSelectOutlineItem: handleSelectOutlineItem,
				onAdjustNoteFontSize: handleAdjustNoteFontSize,
				onToggleBionicNotes: handleToggleBionicNotes,
				onUpdateRulerConfig: handleUpdateRulerConfig,
				onTopListenButtonClick: handleTopListenButtonClick,
				onOpenAppearance: () => setAppearanceOpen(true),
				onCreateFlashcard: canCreateFlashcard ? handleCreateFlashcardFromActiveNote : void 0,
				isNoteDockActive,
				noteDockOpen,
				isSpeechActive,
				isSpeakingThisNote,
				pacerIsPlaying,
				pacerConfig,
				pacerCursorStore,
				noteWordsCount,
				localSpeechPrefs,
				noteSpeechStatus,
				noteSpeechSource,
				onChangeNoteDockMode: handleChangeNoteDockMode,
				onToggleNoteSpeechPlay: handleToggleNoteSpeechPlay,
				onNoteSpeechRewind: () => handleNoteSpeechRewindSeconds(10),
				onNoteSpeechStepWord: handleNoteSpeechStepWord,
				onNoteSpeechStepSentence: handleNoteSpeechStepSentence,
				onUpdateNoteSpeechPrefs: updateNoteSpeechPrefs,
				onToggleNotePacerPlay: handleToggleNotePacerPlay,
				onStepNotePacer: handleStepNotePacer,
				onStepNotePacerSentence: handleStepNotePacerSentence,
				onAdjustNotePacerWpm: handleAdjustNotePacerWpm,
				onCycleNotePacerChunkSize: handleCycleNotePacerChunkSize,
				onCloseNoteDock: handleCloseNoteDock,
				onNotePacerWordsChange: handleNotePacerWordsChange,
				onNoteSelectWord: handleNoteSelectWord,
				onRelinkMissingMedia: onSaveNoteMediaAsset ? handleRelinkMissingMedia : void 0,
				onImportMediaPdfToLibrary,
				resolveEmbedNote: resolveEmbedNoteForReader,
				wikilinkExists: (normalizedKey) => linkGraph.byNormalizedTitle.has(normalizedKey),
				onToggleChecklistAtLine: handleToggleChecklistAtLine,
				onFocusOpenWikilink: handleFocusOpenWikilink,
				onSelectTagFromFocus: (tag) => {
					setActiveTag(tag);
					setFocusReadOpen(false);
					setMobilePane("browse");
				},
				findBarOpen,
				findQuery,
				findMatchIdx,
				onOpenLocation: handlePeekBookCitation
			})
		}),
		citationPeekTarget && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
			fallback: null,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CitationPeekPopover, {
				target: citationPeekTarget,
				books,
				annotations,
				onOpenInReader: (bookId, pageNumber, topicId) => {
					if (activeNote && onOpenLocationWithNoteContext) onOpenLocationWithNoteContext(bookId, pageNumber, topicId, {
						noteId: activeNote.id,
						noteTitle: activeNote.title || "Study Note"
					});
					else onOpenLocation(bookId, pageNumber, topicId);
				},
				onClose: () => setCitationPeekTarget(null)
			})
		}),
		tableBuilderOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
			fallback: null,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBuilderPopover, {
				open: tableBuilderOpen,
				initialDraft: detectedTable?.draft ?? null,
				isEditingExisting: Boolean(detectedTable),
				onClose: () => {
					setTableBuilderOpen(false);
					setDetectedTable(null);
				},
				onConfirm: handleConfirmTableBuilder
			})
		}),
		calloutPickerOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
			fallback: null,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalloutPickerPopover, {
				open: calloutPickerOpen,
				initialBody: calloutInitialBody,
				onClose: () => setCalloutPickerOpen(false),
				onInsert: handleInsertCustomCallout
			})
		}),
		activeNote && appearanceOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
			fallback: null,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoteAppearancePopover, {
				open: appearanceOpen,
				appearance: effectiveNoteAppearance,
				hasPerNoteOverride: Boolean(activeNote.appearance),
				onChange: (next) => handleUpdateActiveNote({ appearance: next }, true),
				onSaveAsWorkspaceDefault: (next) => {
					const saved = saveWorkspaceNoteAppearance(next);
					setWorkspaceDefaultAppearance(saved);
					onNotify?.({
						tone: "success",
						message: "Saved default note styling."
					});
				},
				onResetToDefault: () => handleUpdateActiveNote({ appearance: void 0 }, true),
				onClose: () => setAppearanceOpen(false)
			})
		}),
		activeNote && templatesModalOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
			fallback: null,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudyNoteTemplatesModal, {
				open: templatesModalOpen,
				onClose: () => setTemplatesModalOpen(false),
				onSelectTemplate: handleApplyTemplateToActiveNote
			})
		})
	] });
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
var VISIBLE_NOTES_PAGE_SIZE = 60;
function findTextRangeInContainer(container, query, occurrenceIndex) {
	const needle = query.trim().toLowerCase();
	if (!needle) return null;
	const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
	let remaining = Math.max(0, occurrenceIndex);
	let node = walker.nextNode();
	while (node) {
		const lower = (node.textContent ?? "").toLowerCase();
		let from = 0;
		while (from <= lower.length - needle.length) {
			const idx = lower.indexOf(needle, from);
			if (idx === -1) break;
			if (remaining === 0) {
				const range = document.createRange();
				range.setStart(node, idx);
				range.setEnd(node, idx + needle.length);
				return {
					range,
					element: node.parentElement
				};
			}
			remaining -= 1;
			from = idx + Math.max(1, needle.length);
		}
		node = walker.nextNode();
	}
	return null;
}
var StudyNotesWorkspace = ({ books, annotations = [], notebooks, folders, notes, noteMediaMeta = [], displayTheme = "light", readerHandedness = "right", speechPreferences = DEFAULT_SPEECH_PREFERENCES, onUpdateSpeechPreferences, onNoteSpeechDockActiveChange, externalActiveNoteId, onClearExternalActiveNoteId, onMobileFullScreenChange, onSaveNotebook, onDeleteNotebook, onSaveFolder, onDeleteFolder, onSaveNoteImmediate, onScheduleNoteAutosave, onDeleteNote, onSaveNoteMediaAsset, onImportMediaPdfToLibrary, onOpenOrCreateDailyNote, onImportVault, onCreateFlashcardFromNote, onOpenLocation, onOpenLocationWithNoteContext, onNotify }) => {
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
	const [noteHistoryIds, setNoteHistoryIds] = (0, import_react.useState)([]);
	const [showOutlineMenu, setShowOutlineMenu] = (0, import_react.useState)(false);
	const [showFocusOutlineMenu, setShowFocusOutlineMenu] = (0, import_react.useState)(false);
	const [findBarOpen, setFindBarOpen] = (0, import_react.useState)(false);
	const [findQuery, setFindQuery] = (0, import_react.useState)("");
	const [findMatchIdx, setFindMatchIdx] = (0, import_react.useState)(0);
	const [expandedFolderIds, setExpandedFolderIds] = (0, import_react.useState)(() => /* @__PURE__ */ new Set());
	const [includeSubfolderNotes, setIncludeSubfolderNotes] = (0, import_react.useState)(false);
	const [copiedNoteId, setCopiedNoteId] = (0, import_react.useState)(null);
	const [showCitePicker, setShowCitePicker] = (0, import_react.useState)(false);
	const [showObsidianImport, setShowObsidianImport] = (0, import_react.useState)(false);
	const [showHighlightPicker, setShowHighlightPicker] = (0, import_react.useState)(false);
	const [showOverflowSheet, setShowOverflowSheet] = (0, import_react.useState)(false);
	const [showVaultDrawer, setShowVaultDrawer] = (0, import_react.useState)(false);
	const [focusReadOpen, setFocusReadOpen] = (0, import_react.useState)(false);
	const [focusHistoryIds, setFocusHistoryIds] = (0, import_react.useState)([]);
	const [visibleNotesLimit, setVisibleNotesLimit] = (0, import_react.useState)(VISIBLE_NOTES_PAGE_SIZE);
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
	const mobileNewFolderInputRef = (0, import_react.useRef)(null);
	const desktopNewFolderInputRef = (0, import_react.useRef)(null);
	const openQuickNewFolder = (0, import_react.useCallback)((parentId) => {
		setNewFolderParentId(parentId);
		setShowNewFolderForm(true);
		window.setTimeout(() => {
			(typeof window !== "undefined" && window.innerWidth >= 1024 ? desktopNewFolderInputRef.current : mobileNewFolderInputRef.current)?.focus();
		}, 40);
	}, []);
	const titleInputRef = (0, import_react.useRef)(null);
	const textareaRef = (0, import_react.useRef)(null);
	const mediaInputRef = (0, import_react.useRef)(null);
	const findInputRef = (0, import_react.useRef)(null);
	const readPreviewRef = (0, import_react.useRef)(null);
	const focusPreviewRef = (0, import_react.useRef)(null);
	const outlineMenuRef = (0, import_react.useRef)(null);
	const focusOutlineMenuRef = (0, import_react.useRef)(null);
	const focusOutlineDropdownRef = (0, import_react.useRef)(null);
	const [isDraggingMedia, setIsDraggingMedia] = (0, import_react.useState)(false);
	const [autocompleteTrigger, setAutocompleteTrigger] = (0, import_react.useState)(null);
	const [autocompleteIdx, setAutocompleteIdx] = (0, import_react.useState)(0);
	const [slashTrigger, setSlashTrigger] = (0, import_react.useState)(null);
	const [slashIdx, setSlashIdx] = (0, import_react.useState)(0);
	const [showTemplateMenu, setShowTemplateMenu] = (0, import_react.useState)(false);
	const templateMenuRef = (0, import_react.useRef)(null);
	const [workspaceDefaultAppearance, setWorkspaceDefaultAppearance] = (0, import_react.useState)(() => loadWorkspaceNoteAppearance());
	const [cursorRange, setCursorRange] = (0, import_react.useState)({
		start: 0,
		end: 0
	});
	const [tableBuilderOpen, setTableBuilderOpen] = (0, import_react.useState)(false);
	const [detectedTable, setDetectedTable] = (0, import_react.useState)(null);
	const [calloutPickerOpen, setCalloutPickerOpen] = (0, import_react.useState)(false);
	const [calloutInitialBody, setCalloutInitialBody] = (0, import_react.useState)("");
	const [appearanceOpen, setAppearanceOpen] = (0, import_react.useState)(false);
	const [templatesModalOpen, setTemplatesModalOpen] = (0, import_react.useState)(false);
	const syncingSplitScrollRef = (0, import_react.useRef)(false);
	const [saveState, setSaveState] = (0, import_react.useState)("idle");
	const saveIndicatorTimerRef = (0, import_react.useRef)(null);
	const [historyStack, setHistoryStack] = (0, import_react.useState)(() => createEditHistory(null, ""));
	(0, import_react.useEffect)(() => {
		setLocalSpeechPrefs(speechPreferences);
		speechPrefsRef.current = speechPreferences;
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
	const [citationPeekTarget, setCitationPeekTarget] = (0, import_react.useState)(null);
	const handlePeekBookCitation = (0, import_react.useCallback)((bookId, pageNumber, topicId) => {
		setCitationPeekTarget({
			bookId,
			pageNumber,
			topicId
		});
	}, []);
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
	const isFolderNavActive = activeNotebookId !== "daily" && activeNotebookId !== "unfiled" && folderTree.length > 0 && !deferredSearch.trim() && !activeTag;
	const { currentFolderNode, activeFolderTrail } = (0, import_react.useMemo)(() => {
		if (activeFolderId === "all") return {
			currentFolderNode: null,
			activeFolderTrail: []
		};
		const findInTree = (nodes, ancestors) => {
			for (const node of nodes) {
				const nextTrail = [...ancestors, node.folder];
				if (node.folder.id === activeFolderId) return {
					node,
					trail: nextTrail
				};
				const childHit = findInTree(node.children, nextTrail);
				if (childHit) return childHit;
			}
			return null;
		};
		const hit = findInTree(folderTree, []);
		return {
			currentFolderNode: hit?.node ?? null,
			activeFolderTrail: hit?.trail ?? []
		};
	}, [folderTree, activeFolderId]);
	const childFolderNodes = (0, import_react.useMemo)(() => {
		if (!isFolderNavActive) return [];
		if (activeFolderId === "all") return folderTree;
		return currentFolderNode?.children ?? [];
	}, [
		isFolderNavActive,
		activeFolderId,
		folderTree,
		currentFolderNode
	]);
	const shouldRestrictToDirectNotes = isFolderNavActive && !includeSubfolderNotes;
	const filteredNotes = (0, import_react.useMemo)(() => filterStudyNotes({
		notes,
		folders,
		notebooks,
		notebookScope: activeNotebookId,
		folderId: activeFolderId,
		includeSubfolders: !shouldRestrictToDirectNotes,
		tag: activeTag,
		query: deferredSearch
	}), [
		notes,
		folders,
		notebooks,
		activeNotebookId,
		activeFolderId,
		shouldRestrictToDirectNotes,
		activeTag,
		deferredSearch
	]);
	(0, import_react.useEffect)(() => {
		setVisibleNotesLimit(VISIBLE_NOTES_PAGE_SIZE);
	}, [
		activeNotebookId,
		activeFolderId,
		activeTag,
		deferredSearch,
		includeSubfolderNotes
	]);
	const visibleNotes = (0, import_react.useMemo)(() => filteredNotes.slice(0, visibleNotesLimit), [filteredNotes, visibleNotesLimit]);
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
	const effectiveNoteMode = noteMode;
	const isEditingNote = effectiveNoteMode === "edit" || effectiveNoteMode === "split";
	const effectiveNoteAppearance = (0, import_react.useMemo)(() => resolveEffectiveNoteAppearance(activeNote?.appearance, workspaceDefaultAppearance), [activeNote?.appearance, workspaceDefaultAppearance]);
	const activeFormats = (0, import_react.useMemo)(() => activeNote ? detectActiveMarkdownFormats(activeNote.content, cursorRange.start, cursorRange.end) : void 0, [
		activeNote,
		cursorRange.start,
		cursorRange.end
	]);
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
	const noteOutline = (0, import_react.useMemo)(() => activeNote ? extractMarkdownOutline(activeNote.content) : [], [activeNote]);
	const findMatches = (0, import_react.useMemo)(() => activeNote && findBarOpen ? findNoteTextMatches(activeNote.content, findQuery) : [], [
		activeNote,
		findBarOpen,
		findQuery
	]);
	(0, import_react.useEffect)(() => {
		setFindMatchIdx(0);
	}, [findQuery, activeNote?.id]);
	(0, import_react.useEffect)(() => {
		setShowOutlineMenu(false);
		setShowFocusOutlineMenu(false);
		setSlashTrigger(null);
	}, [activeNote?.id, effectiveNoteMode]);
	(0, import_react.useEffect)(() => {
		if (!showTemplateMenu) return;
		const onPointerDown = (e) => {
			const target = e.target;
			if (templateMenuRef.current && target && !templateMenuRef.current.contains(target)) setShowTemplateMenu(false);
		};
		const onKey = (e) => {
			if (e.key === "Escape") setShowTemplateMenu(false);
		};
		window.addEventListener("pointerdown", onPointerDown);
		window.addEventListener("keydown", onKey);
		return () => {
			window.removeEventListener("pointerdown", onPointerDown);
			window.removeEventListener("keydown", onKey);
		};
	}, [showTemplateMenu]);
	(0, import_react.useEffect)(() => {
		if (!showOutlineMenu && !showFocusOutlineMenu) return;
		const onPointerDown = (e) => {
			const target = e.target;
			if (showOutlineMenu && outlineMenuRef.current && target && !outlineMenuRef.current.contains(target)) setShowOutlineMenu(false);
			if (showFocusOutlineMenu && focusOutlineMenuRef.current && target && !focusOutlineMenuRef.current.contains(target) && !focusOutlineDropdownRef.current?.contains(target)) setShowFocusOutlineMenu(false);
		};
		const onKey = (e) => {
			if (e.key === "Escape") {
				setShowOutlineMenu(false);
				setShowFocusOutlineMenu(false);
			}
		};
		window.addEventListener("pointerdown", onPointerDown);
		window.addEventListener("keydown", onKey);
		return () => {
			window.removeEventListener("pointerdown", onPointerDown);
			window.removeEventListener("keydown", onKey);
		};
	}, [showOutlineMenu, showFocusOutlineMenu]);
	(0, import_react.useEffect)(() => {
		if (!activeNote) return;
		const onKeyDown = (e) => {
			if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === "f" && (isDesktopSplit || isMobileNoteOpen) && !focusReadOpen && !showCitePicker && !showHighlightPicker && !showObsidianImport && !showOverflowSheet) {
				e.preventDefault();
				setFindBarOpen(true);
				window.setTimeout(() => {
					findInputRef.current?.focus();
					findInputRef.current?.select();
				}, 20);
			}
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [
		activeNote,
		isDesktopSplit,
		isMobileNoteOpen,
		focusReadOpen,
		showCitePicker,
		showHighlightPicker,
		showObsidianImport,
		showOverflowSheet
	]);
	const autocompleteOptions = (0, import_react.useMemo)(() => {
		if (!autocompleteTrigger) return [];
		const q = autocompleteTrigger.query.trim();
		const qLower = q.toLowerCase();
		if (autocompleteTrigger.kind === "wikilink") {
			const matches = notes.filter((n) => !activeNote || n.id !== activeNote.id).filter((n) => !qLower || n.title.toLowerCase().includes(qLower)).slice(0, 6).map((n) => ({
				key: `note-${n.id}`,
				kind: "wikilink",
				label: n.title || "Untitled Note",
				sublabel: "Link note",
				value: n.title || "Untitled Note"
			}));
			if (q.length > 0 && !linkGraph.byNormalizedTitle.has(normalizeNoteTitleKey(q))) matches.push({
				key: `create-note-${qLower}`,
				kind: "wikilink",
				label: `Link & create [[${q}]]`,
				sublabel: "New note",
				value: q,
				isCreate: true
			});
			return matches;
		}
		const tagMatches = tagStats.filter((t) => !qLower || t.tag.toLowerCase().includes(qLower)).slice(0, 6).map((t) => ({
			key: `tag-${t.tag}`,
			kind: "tag",
			label: `#${t.tag}`,
			sublabel: `${t.count} ${t.count === 1 ? "note" : "notes"}`,
			value: t.tag
		}));
		if (q.length > 0 && !tagStats.some((t) => t.tag.toLowerCase() === qLower)) tagMatches.push({
			key: `create-tag-${qLower}`,
			kind: "tag",
			label: `Add tag #${q}`,
			sublabel: "New tag",
			value: q,
			isCreate: true
		});
		return tagMatches;
	}, [
		autocompleteTrigger,
		notes,
		activeNote,
		linkGraph.byNormalizedTitle,
		tagStats
	]);
	(0, import_react.useEffect)(() => {
		setAutocompleteIdx(0);
	}, [autocompleteTrigger?.kind, autocompleteTrigger?.query]);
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
	const activeFolderSegments = (0, import_react.useMemo)(() => {
		const segs = [];
		if (activeNotebookMeta) segs.push(activeNotebookMeta.name);
		if (activeNote?.folderId) segs.push(...getFolderBreadcrumbPath(activeNote.folderId, folders));
		return segs;
	}, [
		activeNotebookMeta,
		activeNote?.folderId,
		folders
	]);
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
	const openExistingNoteInReadMode = (0, import_react.useCallback)((noteId, options) => {
		if (options?.pushHistory && activeNote && activeNote.id !== noteId) setNoteHistoryIds((prev) => pushNoteNavigationHistory(prev, activeNote.id, noteId));
		else if (!options?.pushHistory) setNoteHistoryIds([]);
		setActiveNoteId(noteId);
		setNoteMode("read");
		setMobilePane("editor");
		setAutocompleteTrigger(null);
		setShowOutlineMenu(false);
	}, [activeNote]);
	const handleNavigateBackNote = (0, import_react.useCallback)(() => {
		const existingIds = new Set(notes.map((n) => n.id));
		let remaining = noteHistoryIds;
		while (remaining.length > 0) {
			const { previousNoteId, nextHistory } = popNoteNavigationHistory(remaining);
			remaining = nextHistory;
			if (previousNoteId && existingIds.has(previousNoteId)) {
				setNoteHistoryIds(nextHistory);
				setActiveNoteId(previousNoteId);
				setNoteMode("read");
				setAutocompleteTrigger(null);
				setShowOutlineMenu(false);
				return;
			}
		}
		setNoteHistoryIds([]);
	}, [noteHistoryIds, notes]);
	const slashOptions = (0, import_react.useMemo)(() => slashTrigger ? filterSlashCommands(slashTrigger.query, 10) : [], [slashTrigger]);
	(0, import_react.useEffect)(() => {
		setSlashIdx(0);
	}, [slashTrigger?.query]);
	const handleCreateNote = (0, import_react.useCallback)((overrides) => {
		const now = Date.now();
		const targetNotebookId = activeNotebookId !== "all" && activeNotebookId !== "daily" && activeNotebookId !== "unfiled" ? activeNotebookId : void 0;
		const targetFolderId = activeFolderId !== "all" ? activeFolderId : void 0;
		const initialContent = overrides?.content ?? "";
		const seedTags = [...activeTag ? [activeTag] : [], ...overrides?.tags ?? []];
		const initialTags = mergeTagsWithInlineContent(seedTags, initialContent);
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
		if (overrides?.pushHistoryFromId) setNoteHistoryIds((prev) => pushNoteNavigationHistory(prev, overrides.pushHistoryFromId, created.id));
		else setNoteHistoryIds([]);
		onSaveNoteImmediate(created);
		setActiveNoteId(created.id);
		setHistoryStack(createEditHistory(created.id, initialContent));
		setNoteMode("edit");
		setMobilePane("editor");
		setAutocompleteTrigger(null);
		setSlashTrigger(null);
		setShowOutlineMenu(false);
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
		setNoteHistoryIds([]);
		setActiveNoteId(note.id);
		setHistoryStack(createEditHistory(note.id, note.content));
		const isFreshDaily = !note.content.trim();
		setNoteMode(isFreshDaily ? "edit" : "read");
		setMobilePane("editor");
		setAutocompleteTrigger(null);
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
			openExistingNoteInReadMode(existing.id, { pushHistory: true });
			return;
		}
		const created = handleCreateNote({
			title: targetTitle.trim(),
			content: "",
			pushHistoryFromId: activeNote?.id
		});
		onNotify?.({
			tone: "success",
			message: `Created linked note "${created.title}".`
		});
	}, [
		linkGraph.byNormalizedTitle,
		openExistingNoteInReadMode,
		handleCreateNote,
		activeNote?.id,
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
		const prevContentTags = new Set(mergeTagsWithInlineContent([], activeNote.content));
		const baseTags = patch.tags !== void 0 ? patch.tags : activeNote.tags.filter((t) => !prevContentTags.has(t));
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
	const handleEnterEditMode = (0, import_react.useCallback)((mode = "edit") => {
		if (!activeNote) return;
		setNoteMode(mode);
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
		setAutocompleteTrigger(null);
		setSlashTrigger(null);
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
		setCursorRange({
			start,
			end
		});
		setHistoryStack((prev) => pushEditHistory(prev, {
			text: nextVal,
			selStart: start,
			selEnd: end,
			source: "typing"
		}));
		handleUpdateActiveNote({ content: nextVal }, false);
		if (selStart !== null) {
			const nextAuto = detectEditorAutocompleteTrigger(nextVal, selStart);
			setAutocompleteTrigger(nextAuto);
			setSlashTrigger(nextAuto ? null : detectSlashCommandTrigger(nextVal, selStart));
		} else {
			setAutocompleteTrigger(null);
			setSlashTrigger(null);
		}
	};
	const restoreCursorSelection = (start, end) => {
		setCursorRange({
			start,
			end
		});
		window.setTimeout(() => {
			const target = textareaRef.current;
			if (!target) return;
			target.focus();
			target.setSelectionRange(start, end);
		}, 15);
	};
	const handleSelectOutlineItem = (0, import_react.useCallback)((item, inFocusModal = false) => {
		setShowOutlineMenu(false);
		setShowFocusOutlineMenu(false);
		if (inFocusModal || effectiveNoteMode !== "edit") {
			const target = (inFocusModal ? focusPreviewRef.current : readPreviewRef.current)?.querySelector(`[id="${CSS.escape(item.domId)}"]`) ?? document.getElementById(item.domId);
			if (target) {
				target.scrollIntoView({
					behavior: "smooth",
					block: "start"
				});
				return;
			}
		}
		const el = textareaRef.current;
		if (el && activeNote) {
			const end = Math.min(activeNote.content.length, item.charOffset + item.text.length);
			el.focus();
			el.setSelectionRange(item.charOffset, end);
			const totalLines = Math.max(1, activeNote.content.split("\n").length);
			const ratio = Math.max(0, Math.min(1, (item.lineIndex - 1) / totalLines));
			el.scrollTop = Math.max(0, ratio * el.scrollHeight - 40);
		}
	}, [effectiveNoteMode, activeNote]);
	const handleJumpFindMatch = (0, import_react.useCallback)((targetIdx) => {
		if (!activeNote || findMatches.length === 0) return;
		const wrapped = (targetIdx % findMatches.length + findMatches.length) % findMatches.length;
		setFindMatchIdx(wrapped);
		const match = findMatches[wrapped];
		if (!match) return;
		if (effectiveNoteMode === "edit" || effectiveNoteMode === "split") {
			const el = textareaRef.current;
			if (el) {
				el.focus();
				el.setSelectionRange(match.start, match.end);
				const linesBefore = activeNote.content.slice(0, match.start).split("\n").length;
				const totalLines = Math.max(1, activeNote.content.split("\n").length);
				const ratio = Math.max(0, Math.min(1, (linesBefore - 2) / totalLines));
				el.scrollTop = Math.max(0, ratio * el.scrollHeight - 48);
			}
		}
		if (effectiveNoteMode === "read" || effectiveNoteMode === "split") {
			const container = readPreviewRef.current;
			if (container) {
				const markEl = container.querySelector(`[data-testid="note-search-match"][data-match-index="${wrapped}"]`);
				if (markEl) markEl.scrollIntoView({
					behavior: "smooth",
					block: "center"
				});
				else {
					const hit = findTextRangeInContainer(container, findQuery, wrapped);
					if (hit) {
						hit.element?.scrollIntoView({
							behavior: "smooth",
							block: "center"
						});
						const sel = window.getSelection();
						if (sel) {
							sel.removeAllRanges();
							sel.addRange(hit.range);
						}
					}
				}
			}
		}
	}, [
		activeNote,
		findMatches,
		effectiveNoteMode,
		findQuery
	]);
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
		if (noteMode === "read") setNoteMode("edit");
		restoreCursorSelection(res.nextCursorStart, res.nextCursorEnd);
	}, [
		activeNote,
		handleUpdateActiveNote,
		noteMode
	]);
	const handleInsertCalloutPreset = (0, import_react.useCallback)((preset) => {
		if (!activeNote) return;
		const el = textareaRef.current;
		const content = activeNote.content;
		const start = el ? el.selectionStart ?? content.length : content.length;
		const end = el ? el.selectionEnd ?? start : start;
		const insertion = `${start > 0 && content[start - 1] !== "\n" ? "\n\n" : ""}${preset.syntax}`;
		const nextContent = content.slice(0, start) + insertion + content.slice(end);
		const nextCursor = start + insertion.length;
		setHistoryStack((prev) => {
			const seeded = pushEditHistory(prev, {
				text: content,
				selStart: start,
				selEnd: end,
				source: "toolbar"
			});
			return pushEditHistory(seeded, {
				text: nextContent,
				selStart: nextCursor,
				selEnd: nextCursor,
				source: "toolbar"
			});
		});
		handleUpdateActiveNote({ content: nextContent }, false);
		if (noteMode === "read") setNoteMode("edit");
		restoreCursorSelection(nextCursor, nextCursor);
	}, [
		activeNote,
		handleUpdateActiveNote,
		noteMode
	]);
	const handleCreateNoteFromTemplate = (0, import_react.useCallback)((tpl) => {
		setShowTemplateMenu(false);
		handleCreateNote({
			title: tpl.defaultTitle,
			content: tpl.body,
			tags: tpl.defaultTags
		});
		onNotify?.({
			tone: "success",
			message: `Created note from ${tpl.label} template.`
		});
	}, [handleCreateNote, onNotify]);
	const handleApplyTemplateToActiveNote = (0, import_react.useCallback)((tpl) => {
		if (!activeNote) return;
		const applied = applyTemplateToNoteContent(activeNote.title, activeNote.content, activeNote.tags, tpl);
		setHistoryStack((prev) => pushEditHistory(prev, {
			text: applied.nextContent,
			selStart: applied.nextContent.length,
			selEnd: applied.nextContent.length,
			source: "toolbar"
		}));
		handleUpdateActiveNote({
			title: applied.nextTitle,
			content: applied.nextContent,
			tags: applied.nextTags
		}, true);
		setNoteMode("edit");
		setSlashTrigger(null);
		window.setTimeout(() => textareaRef.current?.focus(), 35);
		onNotify?.({
			tone: "info",
			message: `Applied ${tpl.label} template.`
		});
	}, [
		activeNote,
		handleUpdateActiveNote,
		onNotify
	]);
	const handleOpenTableBuilder = (0, import_react.useCallback)(() => {
		if (!activeNote) return;
		const el = textareaRef.current;
		const start = el ? el.selectionStart ?? activeNote.content.length : activeNote.content.length;
		const end = el ? el.selectionEnd ?? start : start;
		setCursorRange({
			start,
			end
		});
		setDetectedTable(detectMarkdownTableAtCursor(activeNote.content, start));
		setTableBuilderOpen(true);
	}, [activeNote]);
	const handleConfirmTableBuilder = (0, import_react.useCallback)((draft) => {
		if (!activeNote) return;
		const res = applyTableDraftToText(activeNote.content, draft, {
			start: cursorRange.start,
			end: cursorRange.end,
			existingRange: detectedTable ? {
				startOffset: detectedTable.startOffset,
				endOffset: detectedTable.endOffset
			} : null
		});
		setTableBuilderOpen(false);
		setDetectedTable(null);
		setHistoryStack((prev) => {
			const seeded = pushEditHistory(prev, {
				text: activeNote.content,
				selStart: cursorRange.start,
				selEnd: cursorRange.end,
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
		if (noteMode === "read") setNoteMode("edit");
		restoreCursorSelection(res.nextCursorStart, res.nextCursorEnd);
	}, [
		activeNote,
		cursorRange.start,
		cursorRange.end,
		detectedTable,
		handleUpdateActiveNote,
		noteMode
	]);
	const handleOpenCalloutPicker = (0, import_react.useCallback)(() => {
		if (!activeNote) return;
		const el = textareaRef.current;
		const start = el ? el.selectionStart ?? activeNote.content.length : activeNote.content.length;
		const end = el ? el.selectionEnd ?? start : start;
		setCursorRange({
			start,
			end
		});
		setCalloutInitialBody(activeNote.content.slice(start, end));
		setCalloutPickerOpen(true);
	}, [activeNote]);
	const handleInsertCustomCallout = (0, import_react.useCallback)((calloutMd) => {
		if (!activeNote) return;
		const content = activeNote.content;
		const { start, end } = cursorRange;
		const before = content.slice(0, start);
		const after = content.slice(end);
		const leading = before.length === 0 ? "" : before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n";
		const nextContent = before + `${leading}${calloutMd}${after.length === 0 || after.startsWith("\n") ? "" : "\n"}` + after;
		const nextCursor = before.length + leading.length + calloutMd.length;
		setCalloutPickerOpen(false);
		setHistoryStack((prev) => {
			const seeded = pushEditHistory(prev, {
				text: content,
				selStart: start,
				selEnd: end,
				source: "toolbar"
			});
			return pushEditHistory(seeded, {
				text: nextContent,
				selStart: nextCursor,
				selEnd: nextCursor,
				source: "toolbar"
			});
		});
		handleUpdateActiveNote({ content: nextContent }, false);
		if (noteMode === "read") setNoteMode("edit");
		restoreCursorSelection(nextCursor, nextCursor);
	}, [
		activeNote,
		cursorRange,
		handleUpdateActiveNote,
		noteMode
	]);
	const handleSplitEditorScroll = (0, import_react.useCallback)(() => {
		if (effectiveNoteMode !== "split" || syncingSplitScrollRef.current) return;
		const ta = textareaRef.current;
		const pv = readPreviewRef.current;
		if (!ta || !pv) return;
		const maxTa = ta.scrollHeight - ta.clientHeight;
		const maxPv = pv.scrollHeight - pv.clientHeight;
		if (maxTa <= 0 || maxPv <= 0) return;
		syncingSplitScrollRef.current = true;
		pv.scrollTop = ta.scrollTop / maxTa * maxPv;
		window.requestAnimationFrame(() => {
			syncingSplitScrollRef.current = false;
		});
	}, [effectiveNoteMode]);
	const handleCommitSlashCommand = (0, import_react.useCallback)((cmd) => {
		if (!activeNote || !slashTrigger) return;
		const content = activeNote.content;
		if (cmd.id === "table") {
			const cleaned = content.slice(0, slashTrigger.startIdx) + content.slice(slashTrigger.endIdx);
			setSlashTrigger(null);
			handleUpdateActiveNote({ content: cleaned }, false);
			setCursorRange({
				start: slashTrigger.startIdx,
				end: slashTrigger.startIdx
			});
			setDetectedTable(null);
			setTableBuilderOpen(true);
			return;
		}
		if (cmd.kind === "wikilink") {
			const res = applySlashCommandInsertion(content, slashTrigger, cmd);
			setHistoryStack((prev) => pushEditHistory(prev, {
				text: res.nextValue,
				selStart: res.nextCursor,
				selEnd: res.nextCursor,
				source: "toolbar"
			}));
			handleUpdateActiveNote({ content: res.nextValue }, false);
			setSlashTrigger(null);
			setAutocompleteTrigger({
				kind: "wikilink",
				startIdx: slashTrigger.startIdx,
				endIdx: res.nextCursor,
				query: ""
			});
			restoreCursorSelection(res.nextCursor, res.nextCursor);
			return;
		}
		if (cmd.kind === "template" && cmd.templateId) {
			const tpl = CLINICAL_NOTE_TEMPLATES.find((t) => t.id === cmd.templateId);
			if (tpl) {
				if (!(content.slice(0, slashTrigger.startIdx) + content.slice(slashTrigger.endIdx)).trim()) {
					const applied = applyTemplateToNoteContent(activeNote.title, "", activeNote.tags, tpl);
					setHistoryStack((prev) => pushEditHistory(prev, {
						text: applied.nextContent,
						selStart: 0,
						selEnd: 0,
						source: "toolbar"
					}));
					handleUpdateActiveNote({
						title: applied.nextTitle,
						content: applied.nextContent,
						tags: applied.nextTags
					}, true);
					setSlashTrigger(null);
					window.setTimeout(() => textareaRef.current?.focus(), 20);
					return;
				}
			}
		}
		const res = applySlashCommandInsertion(content, slashTrigger, cmd);
		setHistoryStack((prev) => pushEditHistory(prev, {
			text: res.nextValue,
			selStart: res.nextCursor,
			selEnd: res.nextCursor,
			source: "toolbar"
		}));
		handleUpdateActiveNote({ content: res.nextValue }, false);
		setSlashTrigger(null);
		restoreCursorSelection(res.nextCursor, res.nextCursor);
	}, [
		activeNote,
		slashTrigger,
		handleUpdateActiveNote
	]);
	const handleUndoEdit = (0, import_react.useCallback)(() => {
		if (!activeNote) return;
		const { nextStack, snapshot } = undoEditHistory(historyStack);
		if (!snapshot) return;
		setHistoryStack(nextStack);
		handleUpdateActiveNote({ content: snapshot.text }, false);
		setAutocompleteTrigger(detectEditorAutocompleteTrigger(snapshot.text, snapshot.selStart));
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
		setAutocompleteTrigger(detectEditorAutocompleteTrigger(snapshot.text, snapshot.selStart));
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
	const handleResizeTableInActiveNote = (0, import_react.useCallback)((tableIdx, nextCols, nextRows) => {
		if (!activeNote) return;
		const nextContent = updateNthMarkdownTableSizing(activeNote.content, tableIdx, nextCols, nextRows);
		if (nextContent === activeNote.content) return;
		setHistoryStack((prev) => pushEditHistory(prev, {
			text: nextContent,
			selStart: 0,
			selEnd: 0,
			source: "toolbar"
		}));
		handleUpdateActiveNote({ content: nextContent }, true);
	}, [activeNote, handleUpdateActiveNote]);
	const handleCommitAutocompleteSelection = (option) => {
		if (!activeNote) return;
		const trigger = autocompleteTrigger;
		const content = activeNote.content;
		const replacement = option.kind === "wikilink" ? `[[${option.value}]]` : `#${option.value} `;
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
		setAutocompleteTrigger(null);
		restoreCursorSelection(nextCursor, nextCursor);
	};
	const handleInsertWikilinkFromToolbar = () => {
		if (!activeNote) return;
		if (noteMode === "read") setNoteMode("edit");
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
		if (!selected) setAutocompleteTrigger({
			kind: "wikilink",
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
	const handleAttachMediaFiles = (0, import_react.useCallback)(async (rawFiles) => {
		if (!activeNote || !onSaveNoteMediaAsset) return;
		const list = Array.from(rawFiles);
		if (list.length === 0) return;
		const snippets = [];
		let skippedCount = 0;
		let oversizedCount = 0;
		for (const file of list) {
			const classified = classifyNoteMediaFile(file.name, file.type);
			if (!classified) {
				skippedCount += 1;
				continue;
			}
			if (file.size > 26214400) {
				oversizedCount += 1;
				continue;
			}
			try {
				const saved = await onSaveNoteMediaAsset(file, {
					fileName: file.name,
					mimeType: classified.mimeType
				});
				const captionBase = saved.fileName.replace(/\.[^.]+$/, "").trim();
				snippets.push(formatNoteMediaMarkdown({
					mediaId: saved.id,
					fileName: saved.fileName,
					caption: captionBase || saved.fileName,
					kind: saved.kind
				}));
			} catch {
				skippedCount += 1;
			}
		}
		if (snippets.length > 0) {
			const el = textareaRef.current;
			const content = activeNote.content;
			const start = isEditingNote && el ? el.selectionStart ?? content.length : content.length;
			const end = isEditingNote && el ? el.selectionEnd ?? start : start;
			const blockText = snippets.join("\n\n");
			const before = content.slice(0, start);
			const after = content.slice(end);
			const prefix = before.length === 0 ? "" : before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n";
			const nextContent = `${before}${prefix}${blockText}${after.length === 0 ? "" : after.startsWith("\n\n") ? "" : after.startsWith("\n") ? "\n" : "\n\n"}${after}`;
			const nextCursor = before.length + prefix.length + blockText.length;
			setHistoryStack((prev) => pushEditHistory(prev, {
				text: nextContent,
				selStart: nextCursor,
				selEnd: nextCursor,
				source: "toolbar"
			}));
			handleUpdateActiveNote({ content: nextContent }, true);
			if (isEditingNote) restoreCursorSelection(nextCursor, nextCursor);
			onNotify?.({
				tone: "success",
				message: `Embedded ${snippets.length} attachment${snippets.length === 1 ? "" : "s"} into note.`
			});
		}
		if (oversizedCount > 0) onNotify?.({
			tone: "warning",
			message: `${oversizedCount} file${oversizedCount === 1 ? "" : "s"} exceeded the 25 MB offline attachment limit.`
		});
		else if (skippedCount > 0 && snippets.length === 0) onNotify?.({
			tone: "warning",
			message: "Unsupported file type. Attach PNG, JPG, WebP, GIF, SVG, audio, video, or PDF files."
		});
	}, [
		activeNote,
		onSaveNoteMediaAsset,
		noteMode,
		handleUpdateActiveNote,
		onNotify
	]);
	const handleRelinkMissingMedia = (0, import_react.useCallback)(async (missingTarget, file) => {
		if (!onSaveNoteMediaAsset) return;
		const classified = classifyNoteMediaFile(file.name, file.type);
		if (!classified) {
			onNotify?.({
				tone: "warning",
				message: "Unsupported attachment format. Choose an image, audio, video, or PDF."
			});
			return;
		}
		if (file.size > 26214400) {
			onNotify?.({
				tone: "warning",
				message: `"${file.name}" exceeds the 25 MB offline attachment limit.`
			});
			return;
		}
		const parsedId = parseVadeMediaUrl(missingTarget);
		const { cleanTarget } = extractTargetPathAndPage(missingTarget);
		const saved = await onSaveNoteMediaAsset(file, {
			...parsedId ? { id: parsedId.mediaId } : {},
			fileName: !parsedId && cleanTarget ? cleanTarget.split(/[\\/]/).filter(Boolean).pop() || file.name : file.name,
			...!parsedId && cleanTarget ? { vaultPath: cleanTarget } : {},
			mimeType: classified.mimeType
		});
		onNotify?.({
			tone: "success",
			message: `Attached "${saved.fileName}" locally.`
		});
	}, [onSaveNoteMediaAsset, onNotify]);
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
	const isNoteDockActive = Boolean(activeNote) && effectiveNoteMode === "read" && noteDockOpen && (isMobileNoteOpen || isDesktopSplit);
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
		const next = saveSpeechPreferences(updater(speechPrefsRef.current));
		speechPrefsRef.current = next;
		setLocalSpeechPrefs(next);
		onUpdateSpeechPreferences?.(next);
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
			cleanNarration: prefs.cleanNarration,
			naturalPauses: prefs.naturalPauses,
			tableFigureMode: prefs.tableFigureMode,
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
	const lastNoteSpeechNotationRef = (0, import_react.useRef)("");
	(0, import_react.useEffect)(() => {
		noteSpeechSessionRef.current?.updatePreferences(localSpeechPrefs);
		const notationKey = JSON.stringify({
			expand: localSpeechPrefs.expandClinicalNotation,
			clean: localSpeechPrefs.cleanNarration,
			pauses: localSpeechPrefs.naturalPauses,
			tables: localSpeechPrefs.tableFigureMode,
			rules: localSpeechPrefs.customPronunciations
		});
		if (lastNoteSpeechNotationRef.current && lastNoteSpeechNotationRef.current !== notationKey && noteSpeechSessionRef.current && (noteSpeechStatusRef.current === "playing" || noteSpeechStatusRef.current === "loading" || noteSpeechStatusRef.current === "paused")) {
			const snap = pacerCursorStore.getSnapshot();
			const wasPaused = noteSpeechStatusRef.current === "paused";
			startNoteSpeechFromWord(snap.wordIndex ?? 0, false);
			if (wasPaused) noteSpeechSessionRef.current?.pause();
		}
		lastNoteSpeechNotationRef.current = notationKey;
	}, [
		localSpeechPrefs,
		pacerCursorStore,
		startNoteSpeechFromWord
	]);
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
	const handleNoteSpeechRewindSeconds = (0, import_react.useCallback)((seconds = 10) => {
		if (noteSpeechSessionRef.current) {
			noteSpeechSessionRef.current.rewindSeconds(seconds);
			return;
		}
		const words = noteWordsRef.current;
		const snap = pacerCursorStore.getSnapshot();
		const prevIdx = findNextSentenceStartWordIndex(words, snap.wordIndex, -1);
		if (prevIdx !== null) startNoteSpeechFromWord(prevIdx, false);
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
		if (effectiveNoteMode !== "read") handleDoneEditing();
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
			if (effectiveNoteMode !== "read") handleDoneEditing();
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
		const sourceText = ((isEditingNote && selEnd > selStart ? activeNote.content.slice(selStart, selEnd).trim() : "") || activeNote.content).trim();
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
		isEditingNote,
		onCreateFlashcardFromNote,
		onNotify
	]);
	const handleFocusOpenWikilink = (0, import_react.useCallback)((targetTitle) => {
		if (activeNote) setFocusHistoryIds((prev) => [...prev.slice(-14), activeNote.id]);
		handleOpenOrCreateWikilinkTarget(targetTitle);
	}, [activeNote, handleOpenOrCreateWikilinkTarget]);
	const handleExportActiveNoteMarkdown = async () => {
		if (!activeNote) return;
		await exportActiveStudyNoteMarkdown({
			note: activeNote,
			notebooks,
			folders,
			onNotify
		});
	};
	const handleCopyActiveNoteMarkdown = async () => {
		if (!activeNote) return;
		await copyActiveStudyNoteMarkdown({
			note: activeNote,
			notebooks,
			folders,
			onCopied: (id) => setCopiedNoteId(id || null),
			onNotify
		});
	};
	const handleExportVaultCollection = async () => {
		await exportStudyVaultCollectionMarkdown({
			notes,
			filteredNotes,
			notebooks,
			folders,
			notebooksById,
			activeNotebookId,
			activeTag,
			onNotify
		});
	};
	const handleExportVaultZip = async () => {
		await exportStudyVaultZipArchive({
			notes,
			filteredNotes,
			notebooks,
			folders,
			noteMediaMeta,
			onNotify
		});
	};
	const renderFolderTreeNodes = (nodes, closeDrawerOnSelect = false) => nodes.map((node) => {
		const hasChildren = node.children.length > 0;
		const expanded = expandedFolderIds.has(node.folder.id);
		const isSelected = activeFolderId === node.folder.id;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			style: { paddingLeft: `${Math.min(node.depth, 4) * 14 + 4}px` },
			className: `group flex items-center gap-1 rounded-xl pr-1 transition-colors ${isSelected ? "bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black" : "text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100/80 dark:hover:bg-[#192029]"}`,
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
							dir: "auto",
							className: "truncate flex-1 text-start",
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
					className: "vade-icon-btn min-w-[44px] min-h-[44px] lg:min-w-0 lg:min-h-0 lg:!w-8 lg:!h-8 opacity-75 lg:opacity-0 lg:group-hover:opacity-100 shrink-0",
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
					className: "vade-icon-btn min-w-[44px] min-h-[44px] lg:min-w-0 lg:min-h-0 lg:!w-8 lg:!h-8 opacity-75 lg:opacity-0 lg:group-hover:opacity-100 hover:text-rose-600 dark:hover:text-rose-400 shrink-0",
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
		className: isMobileNoteOpen ? "" : "mt-2.5 lg:mt-5",
		children: [
			!isMobileNoteOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center gap-2 lg:gap-1.5 xl:gap-2 w-full lg:w-auto min-w-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "daily-study-log-btn",
									onClick: handleOpenDaily,
									title: dailyNoteExistsToday ? `Today's Log (${todayIso})` : `Daily Note (${todayIso})`,
									className: "vade-btn-secondary w-full sm:w-auto !px-2.5 sm:!px-3.5 lg:!px-2.5 xl:!px-4 min-h-[42px] sm:min-h-[38px] text-xs lg:text-xs xl:text-[13px] whitespace-nowrap border-[var(--vade-accent-border)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] font-semibold",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, {
											className: "w-4 h-4 shrink-0",
											"aria-hidden": "true"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "hidden sm:inline",
											children: [dailyNoteExistsToday ? "Today's Log" : "Daily Note", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "hidden xl:inline",
												children: [
													" (",
													todayIso,
													")"
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "sm:hidden truncate",
											children: "Daily Note"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "new-study-note-btn",
									onClick: () => handleCreateNote(),
									className: "vade-btn-primary w-full sm:w-auto !px-2.5 sm:!px-3.5 lg:!px-3 xl:!px-4 min-h-[42px] sm:min-h-[38px] text-xs lg:text-xs xl:text-[13px] whitespace-nowrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
										className: "w-4 h-4 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "New Note" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									ref: templateMenuRef,
									className: "relative w-full sm:w-auto min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										"data-testid": "study-note-template-menu-btn",
										"aria-haspopup": "menu",
										"aria-expanded": showTemplateMenu,
										onClick: () => setShowTemplateMenu((v) => !v),
										className: "vade-btn-secondary w-full sm:w-auto !px-2.5 sm:!px-3 lg:!px-2.5 xl:!px-3.5 min-h-[42px] sm:min-h-[38px] text-xs lg:text-xs xl:text-[13px] whitespace-nowrap",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Templates" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										})]
									}), showTemplateMenu && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										role: "menu",
										"aria-label": "Clinical note templates",
										"data-testid": "study-note-template-menu",
										className: "absolute left-0 top-full mt-1.5 z-40 w-[min(300px,calc(100vw-2rem))] max-w-[calc(100vw-2rem)] sm:w-[272px] rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-xl py-1 overflow-hidden",
										children: CLINICAL_NOTE_TEMPLATES.map((tpl) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											role: "menuitem",
											"data-testid": `create-template-${tpl.id}`,
											onClick: () => handleCreateNoteFromTemplate(tpl),
											className: "w-full px-3.5 py-2.5 text-left hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 transition-colors",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate",
												children: tpl.label
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 leading-snug break-words",
												children: tpl.shortDesc
											})]
										}, tpl.id))
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "quick-new-folder-btn",
									onClick: () => openQuickNewFolder(activeFolderId !== "all" ? activeFolderId : null),
									className: "vade-btn-secondary w-full sm:w-auto !px-2.5 sm:!px-3 lg:!px-2.5 xl:!px-3.5 min-h-[42px] sm:min-h-[38px] text-xs lg:text-xs xl:text-[13px] whitespace-nowrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderPlus, {
										className: "w-4 h-4 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "New Folder" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "study-vault-drawer-trigger",
									onClick: () => setShowVaultDrawer(true),
									className: `lg:hidden col-span-2 sm:col-span-1 vade-btn-secondary w-full sm:w-auto !px-2.5 sm:!px-4 min-h-[42px] sm:min-h-[38px] text-xs sm:text-[13px] ${activeFilterCount > 0 ? "border-[var(--vade-accent-border)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black" : ""}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, {
										className: "w-4 h-4 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Vault", activeFilterCount > 0 ? ` (${activeFilterCount})` : ""] })]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "hidden lg:flex items-center gap-1.5 xl:gap-2 shrink-0",
							children: [
								onImportVault && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setShowObsidianImport(true),
									"data-testid": "open-obsidian-import-btn",
									className: "vade-btn-secondary !px-2.5 xl:!px-3.5 min-h-[38px] text-xs xl:text-[13px] whitespace-nowrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, {
										className: "w-4 h-4 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Import Vault" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: notes.length === 0,
									onClick: () => void handleExportVaultZip(),
									"data-testid": "export-study-vault-zip-btn",
									className: "vade-btn-secondary !px-2.5 xl:!px-3.5 min-h-[38px] text-xs xl:text-[13px] whitespace-nowrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Archive, {
										className: "w-4 h-4 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Export .zip" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: notes.length === 0,
									onClick: () => void handleExportVaultCollection(),
									"data-testid": "export-study-vault-md-btn",
									className: "vade-btn-secondary !px-2.5 xl:!px-3.5 min-h-[38px] text-xs xl:text-[13px] whitespace-nowrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
										className: "w-4 h-4 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Export .md" })]
								})
							]
						})]
					}),
					showNewFolderForm && !showVaultDrawer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleCreateFolderSubmit,
						"data-testid": "mobile-new-folder-form",
						className: "lg:hidden rounded-xl p-3 bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white space-y-2.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate",
									children: newFolderParentId ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										"New subfolder inside",
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
											children: folders.find((f) => f.id === newFolderParentId)?.name
										})
									] }) : "New root folder"
								}), newFolderParentId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setNewFolderParentId(null),
									className: "text-xs font-medium text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white hover:underline whitespace-nowrap shrink-0",
									children: "Create at root"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								ref: mobileNewFolderInputRef,
								type: "text",
								value: newFolderName,
								onChange: (e) => setNewFolderName(e.target.value),
								onKeyDown: (e) => {
									if (e.key === "Escape") {
										setShowNewFolderForm(false);
										setNewFolderParentId(null);
									}
								},
								placeholder: "Folder name (e.g. Cardiology)",
								"aria-label": "New folder name",
								"data-testid": "mobile-new-folder-name-input",
								className: "w-full min-h-[42px] px-3 rounded-lg bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-end gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										setShowNewFolderForm(false);
										setNewFolderParentId(null);
									},
									className: "vade-btn-ghost min-h-[38px] px-3.5 text-xs",
									children: "Cancel"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: !newFolderName.trim(),
									"data-testid": "mobile-create-folder-submit-btn",
									className: "vade-btn-primary min-h-[38px] px-4 text-xs disabled:opacity-45",
									children: "Create Folder"
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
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
										className: "w-full min-h-[44px] pl-10 pr-11 rounded-lg bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400"
									}),
									searchQuery && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"aria-label": "Clear note filter",
										onClick: () => setSearchQuery(""),
										className: "vade-icon-btn min-w-[44px] min-h-[44px] !absolute right-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								role: "tablist",
								"aria-label": "Filter notes by notebook",
								className: "flex flex-nowrap items-center gap-1.5 overflow-x-auto overscroll-x-contain vade-no-scrollbar py-1",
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
										className: `relative inline-flex items-center gap-1.5 min-h-[34px] px-3.5 py-1.5 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 transition-colors touch-manipulation before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 ${active ? "border-[var(--vade-accent)] bg-[var(--vade-accent)] text-[var(--vade-on-accent)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black font-semibold" : "border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"}`,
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
										className: `relative inline-flex items-center gap-1.5 min-h-[34px] px-3.5 py-1.5 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 transition-colors touch-manipulation before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 ${active ? "border-[var(--vade-accent)] bg-[var(--vade-accent)] text-[var(--vade-on-accent)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black font-semibold" : "border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"}`,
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
									className: "vade-btn-secondary min-h-[32px] px-3 text-xs",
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
									className: "vade-btn-secondary min-h-[32px] px-3 text-xs font-mono-num",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["#", activeTag] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
										className: "w-3 h-3 opacity-70",
										"aria-hidden": "true"
									})]
								})]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: isMobileNoteOpen ? "" : "mt-2.5 lg:mt-5 grid grid-cols-1 lg:grid-cols-[310px_minmax(0,1fr)] gap-4 lg:gap-5 items-start",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					"data-testid": "study-notes-rail",
					className: `${mobilePane === "editor" ? "hidden lg:block" : "block"} rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white overflow-hidden`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudyNotesDesktopVaultRail, {
							searchQuery,
							setSearchQuery,
							totalNotesCount: notes.length,
							dailyNoteCount,
							unfiledNoteCount,
							notebooks,
							noteCountsByNotebook,
							activeNotebookId,
							setActiveNotebookId,
							onDeleteNotebook,
							showNewNotebookForm,
							setShowNewNotebookForm,
							newNotebookName,
							setNewNotebookName,
							newNotebookColor,
							setNewNotebookColor,
							handleCreateNotebookSubmit,
							folders,
							folderTree,
							activeFolderId,
							setActiveFolderId,
							showNewFolderForm,
							setShowNewFolderForm,
							newFolderParentId,
							setNewFolderParentId,
							newFolderName,
							setNewFolderName,
							desktopNewFolderInputRef,
							handleCreateFolderSubmit,
							renderFolderTreeNodes,
							tagStats,
							activeTag,
							setActiveTag
						}),
						isFolderNavActive && (activeFolderId !== "all" || childFolderNodes.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							"data-testid": "study-notes-folder-browser",
							className: "border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "px-3 py-2 flex items-center justify-between gap-2 bg-slate-50/75 dark:bg-[#111720]/75 eink:bg-neutral-50 eink-dark:bg-neutral-950 border-b border-[var(--vade-border-subtle)]/70",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex items-center gap-1 min-w-0 overflow-x-auto vade-no-scrollbar",
									children: activeFolderId !== "all" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											"aria-label": "Go up one folder",
											onClick: () => setActiveFolderId(activeFolderTrail.length >= 2 ? activeFolderTrail[activeFolderTrail.length - 2].id : "all"),
											className: "vade-icon-btn !w-8 !h-8 shrink-0 text-slate-600 dark:text-slate-300",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
												className: "w-3.5 h-3.5",
												"aria-hidden": "true"
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setActiveFolderId("all"),
											className: "px-1.5 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[var(--vade-accent-text)] whitespace-nowrap shrink-0",
											children: "Root"
										}),
										activeFolderTrail.map((crumb, idx) => {
											const isLast = idx === activeFolderTrail.length - 1;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_react.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
												className: "w-3.5 h-3.5 text-slate-400 shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setActiveFolderId(crumb.id),
												className: `px-1.5 py-1 rounded-md text-xs whitespace-nowrap shrink-0 ${isLast ? "font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white" : "font-medium text-slate-600 dark:text-slate-300 hover:text-[var(--vade-accent-text)]"}`,
												children: crumb.name
											})] }, crumb.id);
										})
									] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1.5 px-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderOpen, {
											className: "w-3.5 h-3.5",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
											"Folders (",
											childFolderNodes.length,
											")"
										] })]
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1 shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"data-testid": "folder-browser-add-subfolder-btn",
										onClick: () => openQuickNewFolder(activeFolderId !== "all" ? activeFolderId : null),
										"aria-label": activeFolderId !== "all" ? "New subfolder here" : "New folder",
										title: activeFolderId !== "all" ? "New subfolder" : "New folder",
										className: "vade-icon-btn !w-8 !h-8 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderPlus, {
											className: "w-3.5 h-3.5",
											"aria-hidden": "true"
										})
									}), childFolderNodes.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"data-testid": "toggle-subfolder-notes-btn",
										onClick: () => setIncludeSubfolderNotes((v) => !v),
										className: `shrink-0 min-h-[30px] px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-colors whitespace-nowrap ${includeSubfolderNotes ? "border-[var(--vade-accent-border)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black font-semibold" : "border-[var(--vade-border)] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"}`,
										children: includeSubfolderNotes ? "By Folder" : "All Notes"
									})]
								})]
							}), childFolderNodes.length > 0 && !includeSubfolderNotes && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "lg:hidden divide-y divide-[var(--vade-border-subtle)]/70 eink:divide-black/25 eink-dark:divide-white/25",
								children: childFolderNodes.map((node) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": `folder-row-${node.folder.id}`,
									onClick: () => {
										setActiveFolderId(node.folder.id);
										setExpandedFolderIds((prev) => new Set(prev).add(node.folder.id));
									},
									className: "w-full min-h-[48px] px-4 py-2.5 text-left flex items-center justify-between gap-3 hover:bg-[var(--vade-surface-hover)] transition-colors",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-2.5 min-w-0 flex-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Folder, {
											className: "w-4 h-4 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-sm font-medium text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate",
											children: node.folder.name
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-2 font-mono-num text-[11px] text-slate-400 dark:text-slate-500 shrink-0",
										children: [
											node.children.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [node.children.length, " dir ·"] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: node.recursiveNoteCount }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
												className: "w-4 h-4 opacity-70",
												"aria-hidden": "true"
											})
										]
									})]
								}, node.folder.id))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-[var(--vade-border-subtle)] eink:divide-black/30 eink-dark:divide-white/30 lg:max-h-[480px] lg:overflow-y-auto lg:overscroll-contain",
							children: filteredNotes.length === 0 ? isFolderNavActive && childFolderNodes.length > 0 && !includeSubfolderNotes ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "px-4 py-3 text-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setIncludeSubfolderNotes(true),
									className: "text-xs font-medium text-[var(--vade-accent-text)] hover:underline",
									children: [
										"Show all notes across ",
										childFolderNodes.length,
										" ",
										childFolderNodes.length === 1 ? "subfolder" : "subfolders"
									]
								})
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-6 text-center space-y-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
									children: notes.length === 0 ? "Start your personal study vault" : "No matching notes"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-xs mx-auto",
									children: notes.length === 0 ? "Capture clinical findings, link thoughts with [[Wikilinks]], or open today’s Daily Study Log." : "Try clearing a folder, notebook, or #tag filter."
								})]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [visibleNotes.map((note) => {
								const isSelected = activeNote?.id === note.id;
								const nb = note.notebookId ? notebooksById.get(note.notebookId) : void 0;
								const folderPathLabel = note.folderId ? getFolderBreadcrumbPath(note.folderId, folders).join(" / ") : "";
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudyNoteListItem, {
									note,
									notebook: nb,
									folderPathLabel,
									isSelected,
									onSelect: openExistingNoteInReadMode
								}, note.id);
							}), filteredNotes.length > visibleNotesLimit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "p-3 text-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "study-notes-show-more-btn",
									onClick: () => setVisibleNotesLimit((prev) => prev + VISIBLE_NOTES_PAGE_SIZE),
									className: "vade-btn-secondary w-full justify-center min-h-[44px] text-xs",
									children: [
										"Show more notes (",
										filteredNotes.length - visibleNotesLimit,
										" remaining)"
									]
								})
							})] })
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
					"aria-label": "Study note workspace",
					className: mobilePane === "browse" ? "hidden lg:block rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-6 min-w-0" : isMobileNoteOpen ? "fixed inset-0 z-30 flex flex-col bg-[var(--vade-surface-canvas)] eink:bg-white eink-dark:bg-black lg:static lg:z-auto lg:rounded-2xl lg:bg-[var(--vade-surface-card)] lg:border lg:border-[var(--vade-border)] lg:eink:border-[1.5px] lg:eink:border-black lg:eink-dark:border-[1.5px] lg:eink-dark:border-white lg:p-6 min-w-0" : "block rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-5 sm:p-6 min-w-0",
					children: !activeNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "py-12 text-center space-y-3 max-w-md mx-auto",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
								className: "w-9 h-9 mx-auto text-slate-300 dark:text-slate-600 eink:text-black eink-dark:text-white",
								"aria-hidden": "true"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-lg font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white",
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
									className: "vade-btn-secondary border-[var(--vade-accent-border)] text-[var(--vade-accent-text)]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, {
										className: "w-4 h-4",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open Today's Log" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => handleCreateNote(),
									className: "vade-btn-primary",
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
								className: isMobileNoteOpen ? "shrink-0 pt-safe px-3 py-2 border-b border-[var(--vade-border-subtle)] eink:border-b-[1.5px] eink:border-black eink-dark:border-b-[1.5px] eink-dark:border-white bg-[var(--vade-surface-bar)] eink:bg-white eink-dark:bg-black backdrop-blur-md flex flex-wrap sm:flex-nowrap items-center gap-x-2 gap-y-2" : "flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: `flex items-center gap-1.5 min-w-0 ${isMobileNoteOpen ? "order-1 shrink-0 mr-auto" : ""}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											"data-testid": "study-note-back-to-list-btn",
											onClick: () => {
												if (isEditingNote) onSaveNoteImmediate(activeNote);
												setAutocompleteTrigger(null);
												setMobilePane("browse");
											},
											"aria-label": "Back to study notes list",
											className: "lg:hidden vade-btn-ghost shrink-0 -ml-2 !px-2.5 sm:!px-3 text-sm font-medium text-slate-700 dark:text-slate-200",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
												className: "w-4 h-4 shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Notes" })]
										}),
										noteHistoryIds.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											"data-testid": "study-note-nav-back-btn",
											onClick: handleNavigateBackNote,
											title: "Back to previous linked note",
											"aria-label": "Back to previous linked note",
											className: "vade-btn-secondary !min-h-[34px] !px-2.5 sm:!px-3 text-xs shrink-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
												className: "w-3.5 h-3.5 shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Back" })]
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
													className: "min-h-[36px] max-w-[125px] px-2.5 rounded-lg bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white truncate",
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
													className: "min-h-[36px] max-w-[125px] px-2.5 rounded-lg bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white truncate",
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
									className: isMobileNoteOpen ? "contents sm:flex sm:items-center sm:gap-2 sm:shrink-0" : "flex flex-wrap items-center gap-1.5 shrink-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: `flex items-center gap-2 sm:gap-1.5 shrink-0 ${isMobileNoteOpen ? "order-2" : ""}`,
											children: [
												noteOutline.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													ref: outlineMenuRef,
													className: "relative",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														"data-testid": "study-note-outline-btn",
														onClick: () => setShowOutlineMenu((v) => !v),
														"aria-expanded": showOutlineMenu,
														"aria-haspopup": "menu",
														"aria-label": "Note headings outline",
														title: "Note outline",
														className: `vade-icon-btn xl:w-auto xl:px-3 xl:gap-1.5 text-xs font-medium ${showOutlineMenu ? "bg-[var(--vade-accent-tint)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black" : ""}`,
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListTree, {
															className: "w-4 h-4 shrink-0",
															"aria-hidden": "true"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "hidden xl:inline",
															children: "Outline"
														})]
													}), showOutlineMenu && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														role: "menu",
														"data-testid": "study-note-outline-menu",
														"aria-label": "Headings in this note",
														className: "absolute right-0 top-full mt-1.5 z-50 w-[min(16rem,calc(100vw-2rem))] max-h-72 overflow-y-auto rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-xl py-1.5 divide-y divide-[var(--vade-border-subtle)]/60",
														children: noteOutline.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
															type: "button",
															role: "menuitem",
															onClick: () => handleSelectOutlineItem(item, false),
															style: { paddingLeft: `${Math.min(item.depth - 1, 3) * 12 + 12}px` },
															className: "w-full min-h-[38px] pr-3 py-2 text-left text-xs text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] flex items-center justify-between gap-2",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: `truncate ${item.depth === 1 ? "font-semibold" : item.depth === 2 ? "font-medium" : "opacity-85"}`,
																children: item.text
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																className: "font-mono-num text-[10px] text-slate-400 shrink-0",
																children: ["H", item.depth]
															})]
														}, `${item.lineIndex}-${item.domId}`))
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													"data-testid": "study-note-find-toggle-btn",
													onClick: () => {
														setFindBarOpen((prev) => {
															const next = !prev;
															if (next) window.setTimeout(() => {
																findInputRef.current?.focus();
																findInputRef.current?.select();
															}, 20);
															return next;
														});
													},
													"aria-pressed": findBarOpen,
													"aria-label": "Find in note",
													title: "Find in note (Ctrl+F)",
													className: `hidden sm:inline-flex vade-icon-btn ${findBarOpen ? "bg-[var(--vade-accent-tint)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black" : ""}`,
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
														className: "w-4 h-4 shrink-0",
														"aria-hidden": "true"
													})
												}),
												onCreateFlashcardFromNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													"data-testid": "study-note-quick-card-btn",
													onClick: handleCreateFlashcardFromActiveNote,
													title: "Create flashcard or Smart Cloze from this note",
													className: "hidden lg:inline-flex vade-btn-secondary !min-h-[36px] !px-3 text-xs text-[var(--vade-accent-text)]",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, {
														className: "w-3.5 h-3.5 shrink-0",
														"aria-hidden": "true"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "+ Card" })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: handleTopListenButtonClick,
													"data-testid": "study-note-tts-btn",
													"aria-label": isFollowingOrSpeaking ? "Pause Follow & Listen" : "Open Follow & Listen bar and read aloud",
													title: "Follow & Listen",
													className: `vade-icon-btn sm:w-auto sm:px-3 sm:gap-1.5 text-xs font-medium ${noteDockOpen || isSpeakingThisNote ? "bg-[var(--vade-accent-tint)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black" : ""}`,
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
													className: "vade-icon-btn",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, { className: "w-3.5 h-3.5 fill-current" })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													"data-testid": "study-note-read-style-btn",
													onClick: () => setAppearanceOpen(true),
													"aria-label": "Note typography, spacing, and card style",
													title: "Note typography & card style",
													className: "vade-icon-btn sm:w-auto sm:px-2.5 sm:gap-1.5 text-xs font-medium",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Palette, {
														className: "w-4 h-4 shrink-0",
														"aria-hidden": "true"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "hidden xl:inline",
														children: "Style"
													})]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											role: "tablist",
											"aria-label": "Note view mode",
											className: `${isMobileNoteOpen ? "order-4 sm:order-3 w-full sm:w-auto grid sm:inline-grid" : "inline-grid"} grid-cols-3 vade-segmented-track gap-0.5 shrink-0`,
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													role: "tab",
													"aria-selected": effectiveNoteMode === "read",
													"data-testid": "study-note-mode-read-btn",
													onClick: handleDoneEditing,
													className: `w-full min-h-[34px] sm:min-h-[32px] min-w-0 px-2 lg:px-2.5 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors whitespace-nowrap overflow-hidden ${effectiveNoteMode === "read" ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white"}`,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
														className: "w-3.5 h-3.5 shrink-0",
														"aria-hidden": "true"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Read" })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													role: "tab",
													"aria-selected": effectiveNoteMode === "split",
													"data-testid": "study-note-mode-split-btn",
													onClick: () => handleEnterEditMode("split"),
													className: `w-full min-h-[34px] sm:min-h-[32px] min-w-0 px-2 lg:px-2.5 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors whitespace-nowrap overflow-hidden ${effectiveNoteMode === "split" ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white"}`,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Columns2, {
														className: "w-3.5 h-3.5 shrink-0",
														"aria-hidden": "true"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Split" })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													role: "tab",
													"aria-selected": effectiveNoteMode === "edit",
													"data-testid": "study-note-mode-edit-btn",
													onClick: () => handleEnterEditMode("edit"),
													className: `w-full min-h-[34px] sm:min-h-[32px] min-w-0 px-2 lg:px-2.5 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors whitespace-nowrap overflow-hidden ${effectiveNoteMode === "edit" ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white"}`,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {
														className: "w-3.5 h-3.5 shrink-0",
														"aria-hidden": "true"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Edit" })]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											"data-testid": "study-note-overflow-btn",
											onClick: () => setShowOverflowSheet(true),
											"aria-label": "More note actions and options",
											title: "More note actions",
											className: `vade-icon-btn ${isMobileNoteOpen ? "order-3 sm:order-4" : ""}`,
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ellipsis, {
												className: "w-4 h-4",
												"aria-hidden": "true"
											})
										})
									]
								})]
							}),
							findBarOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								"data-testid": "study-note-find-bar",
								className: `${isMobileNoteOpen ? "px-3 py-2 border-b" : "px-3 py-2 rounded-xl border"} border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black flex items-center gap-2`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
										className: "w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0",
										"aria-hidden": "true"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										ref: findInputRef,
										type: "text",
										value: findQuery,
										onChange: (e) => setFindQuery(e.target.value),
										onKeyDown: (e) => {
											if (e.key === "Enter") {
												e.preventDefault();
												handleJumpFindMatch(findMatchIdx + (e.shiftKey ? -1 : 1));
											} else if (e.key === "Escape") {
												e.preventDefault();
												setFindBarOpen(false);
											}
										},
										placeholder: "Find in this note...",
										"aria-label": "Find text in current note",
										"data-testid": "study-note-find-input",
										className: "vade-borderless-input flex-1 min-w-0 bg-transparent text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 focus:outline-none"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono-num text-[11px] text-slate-500 dark:text-slate-400 shrink-0 whitespace-nowrap",
										children: findQuery.trim() ? findMatches.length > 0 ? `${Math.min(findMatchIdx + 1, findMatches.length)}/${findMatches.length}` : "0 matches" : ""
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1 shrink-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												"data-testid": "study-note-find-prev",
												disabled: findMatches.length === 0,
												onClick: () => handleJumpFindMatch(findMatchIdx - 1),
												"aria-label": "Previous match",
												className: "vade-icon-btn !w-8 !h-8",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, {
													className: "w-3.5 h-3.5",
													"aria-hidden": "true"
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												"data-testid": "study-note-find-next",
												disabled: findMatches.length === 0,
												onClick: () => handleJumpFindMatch(findMatchIdx + 1),
												"aria-label": "Next match",
												className: "vade-icon-btn !w-8 !h-8",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
													className: "w-3.5 h-3.5",
													"aria-hidden": "true"
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setFindBarOpen(false),
												"aria-label": "Close find bar",
												className: "vade-icon-btn !w-8 !h-8",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
													className: "w-3.5 h-3.5",
													"aria-hidden": "true"
												})
											})
										]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: isMobileNoteOpen ? "relative flex-1 min-h-0 flex flex-col overflow-hidden" : "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									style: isMobileNoteOpen && bottomInset > 0 ? { paddingBottom: `${bottomInset + (isEditingNote ? 88 : isNoteDockActive ? 104 : 28)}px` } : void 0,
									className: isMobileNoteOpen ? `flex-1 overflow-y-auto overscroll-contain ${isEditingNote ? "pb-24" : isNoteDockActive ? "pb-28" : "pb-12"}` : `space-y-4 ${isNoteDockActive ? "pb-24" : ""}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: isMobileNoteOpen ? "mx-auto max-w-[70ch] px-4 sm:px-6 pt-5 space-y-5" : "space-y-4",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [isEditingNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												ref: titleInputRef,
												type: "text",
												dir: "auto",
												value: activeNote.title,
												onChange: (e) => handleUpdateActiveNote({ title: e.target.value }, false),
												placeholder: "Note title...",
												"aria-label": "Study note title",
												"data-testid": "study-note-title-input",
												className: "vade-borderless-input w-full bg-transparent font-display text-2xl sm:text-[1.65rem] font-semibold text-[var(--vade-ink)] eink:text-black eink-dark:text-white placeholder:text-slate-400 border-b border-transparent focus:border-[var(--vade-accent-border)] pb-1 transition-colors focus:outline-hidden focus-visible:outline-none text-start"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
												dir: "auto",
												"data-testid": "study-note-read-title",
												className: "font-display text-2xl sm:text-[1.65rem] font-semibold leading-tight text-[var(--vade-ink)] eink:text-black eink-dark:text-white text-start",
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
											effectiveNoteMode === "read" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												ref: readPreviewRef,
												"data-testid": "study-note-preview",
												"data-paper-mode": toPaperMode(displayTheme),
												"data-bionic-dim": bionicConfig.dimSuffix ? "true" : "false",
												className: "relative min-h-[220px]",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoteStyledCanvas, {
													appearance: effectiveNoteAppearance,
													headerLabel: activeNotebookMeta?.name,
													headerMeta: activeFolderLabel || `${wordCount} words`,
													children: activeNote.content.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownRichText, {
														text: activeNote.content,
														variant: "default",
														displayTheme,
														noteMediaList: noteMediaMeta,
														noteFolderSegments: activeFolderSegments,
														onRelinkMissingMedia: onSaveNoteMediaAsset ? handleRelinkMissingMedia : void 0,
														onImportMediaPdfToLibrary,
														bionicConfig,
														resolveEmbedNote: resolveEmbedNoteForReader,
														wordPacerEnabled: isNoteDockActive && !focusReadOpen,
														spotlightActive: Boolean(isNoteDockActive && !focusReadOpen && localSpeechPrefs.spotlightMode && (localSpeechPrefs.dockMode === "pacer" ? pacerIsPlaying : noteSpeechStatus === "playing" || noteSpeechStatus === "paused" || noteSpeechStatus === "loading")),
														pacerPageNumber: 1,
														pacerCursorStore,
														pacerChunkSize: pacerConfig.chunkSize,
														wordHighlightStyle: localSpeechPrefs.wordHighlightStyle,
														sentenceTrack: localSpeechPrefs.sentenceTrack,
														isEinkMode: displayTheme === "eink" || displayTheme === "eink-dark",
														onPacerWordsChange: focusReadOpen ? void 0 : handleNotePacerWordsChange,
														onPacerSelectWord: handleNoteSelectWord,
														wikilinkExists: (target) => linkGraph.byNormalizedTitle.has(normalizeNoteTitleKey(target)),
														onToggleTaskLine: handleToggleChecklistAtLine,
														onResizeTable: handleResizeTableInActiveNote,
														onWikilinkClick: (target) => handleOpenOrCreateWikilinkTarget(target),
														onTagClick: (tag) => {
															setActiveTag(tag);
															setMobilePane("browse");
														},
														onBookCitationClick: (bookId, pageNumber, topicId) => handlePeekBookCitation(bookId, pageNumber, topicId),
														highlightQuery: findBarOpen ? findQuery : "",
														activeHighlightIndex: findMatchIdx
													}, activeNote.id) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "py-8 border-t border-b border-[var(--vade-border-subtle)] eink:border-black/30 eink-dark:border-white/30 text-center space-y-4",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																className: "text-sm text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
																children: [
																	"This note is blank. Start writing in Markdown, use ",
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
																		className: "font-mono-num",
																		children: "/"
																	}),
																	" for commands, or pick a clinical template."
																]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																className: "flex flex-wrap items-center justify-center gap-2",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
																	type: "button",
																	onClick: () => handleEnterEditMode("edit"),
																	className: "vade-btn-primary",
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {
																		className: "w-3.5 h-3.5",
																		"aria-hidden": "true"
																	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Start Writing" })]
																})
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																className: "flex flex-wrap items-center justify-center gap-1.5 pt-1",
																children: CLINICAL_NOTE_TEMPLATES.map((tpl) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																	type: "button",
																	"data-testid": `blank-note-template-${tpl.id}`,
																	onClick: () => handleApplyTemplateToActiveNote(tpl),
																	className: "vade-btn-secondary !min-h-[34px] !px-3 !py-1.5 text-xs",
																	children: tpl.label
																}, tpl.id))
															})
														]
													})
												}), rulerConfig.enabled && !isMobileNoteOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderFocusRuler, {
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
												children: [isDesktopSplit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudyNoteDockedToolbar, {
													canUndo,
													canRedo,
													onUndo: handleUndoEdit,
													onRedo: handleRedoEdit,
													onFormat: handleApplyMarkdownEdit,
													activeFormats,
													onInsertCalloutPreset: handleInsertCalloutPreset,
													onOpenCalloutPicker: handleOpenCalloutPicker,
													onOpenTableBuilder: handleOpenTableBuilder,
													onOpenTemplates: () => setTemplatesModalOpen(true),
													onOpenAppearance: () => setAppearanceOpen(true),
													onInsertWikilink: handleInsertWikilinkFromToolbar,
													onInsertBookCitation: () => setShowCitePicker(true),
													onInsertHighlight: () => setShowHighlightPicker(true),
													onInsertMedia: onSaveNoteMediaAsset ? () => mediaInputRef.current?.click() : void 0,
													dockedOnMobile: false
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: effectiveNoteMode === "split" ? "grid grid-cols-1 lg:grid-cols-2 gap-3 lg:gap-4 items-start" : "",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: `relative rounded-xl transition-colors ${isDraggingMedia ? "ring-2 ring-[var(--vade-accent)] bg-[var(--vade-accent-soft)]/35" : ""}`,
														onDragOver: (e) => {
															if (!onSaveNoteMediaAsset) return;
															if (e.dataTransfer?.types?.includes("Files")) {
																e.preventDefault();
																setIsDraggingMedia(true);
															}
														},
														onDragLeave: (e) => {
															if (e.currentTarget === e.target || !e.currentTarget.contains(e.relatedTarget)) setIsDraggingMedia(false);
														},
														onDrop: (e) => {
															setIsDraggingMedia(false);
															if (!onSaveNoteMediaAsset) return;
															const files = e.dataTransfer?.files;
															if (files && files.length > 0) {
																e.preventDefault();
																handleAttachMediaFiles(files);
															}
														},
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
																ref: textareaRef,
																dir: "auto",
																...PROSE_IME_PROPS,
																value: activeNote.content,
																onChange: (e) => handleTextareaChange(e.target.value, e.target.selectionStart, e.target.selectionEnd),
																onPaste: (e) => {
																	if (!onSaveNoteMediaAsset) return;
																	const dt = e.clipboardData;
																	if (!dt) return;
																	const pastedFiles = [];
																	if (dt.files && dt.files.length > 0) for (let i = 0; i < dt.files.length; i++) {
																		const f = dt.files[i];
																		if (f && classifyNoteMediaFile(f.name, f.type)) pastedFiles.push(f);
																	}
																	else if (dt.items && dt.items.length > 0) for (let i = 0; i < dt.items.length; i++) {
																		const item = dt.items[i];
																		if (item.kind === "file") {
																			const f = item.getAsFile();
																			if (f && classifyNoteMediaFile(f.name, f.type)) pastedFiles.push(f);
																		}
																	}
																	if (pastedFiles.length > 0) {
																		e.preventDefault();
																		handleAttachMediaFiles(pastedFiles);
																	}
																},
																onKeyDown: (e) => {
																	if (autocompleteTrigger && autocompleteOptions.length > 0) {
																		if (e.key === "ArrowDown") {
																			e.preventDefault();
																			setAutocompleteIdx((i) => (i + 1) % autocompleteOptions.length);
																			return;
																		}
																		if (e.key === "ArrowUp") {
																			e.preventDefault();
																			setAutocompleteIdx((i) => (i - 1 + autocompleteOptions.length) % autocompleteOptions.length);
																			return;
																		}
																		if (e.key === "Enter" || e.key === "Tab") {
																			e.preventDefault();
																			const chosen = autocompleteOptions[autocompleteIdx] ?? autocompleteOptions[0];
																			if (chosen) handleCommitAutocompleteSelection(chosen);
																			return;
																		}
																		if (e.key === "Escape") {
																			e.preventDefault();
																			setAutocompleteTrigger(null);
																			return;
																		}
																	}
																	if (slashTrigger && slashOptions.length > 0) {
																		if (e.key === "ArrowDown") {
																			e.preventDefault();
																			setSlashIdx((i) => (i + 1) % slashOptions.length);
																			return;
																		}
																		if (e.key === "ArrowUp") {
																			e.preventDefault();
																			setSlashIdx((i) => (i - 1 + slashOptions.length) % slashOptions.length);
																			return;
																		}
																		if (e.key === "Enter" || e.key === "Tab") {
																			e.preventDefault();
																			const chosen = slashOptions[slashIdx] ?? slashOptions[0];
																			if (chosen) handleCommitSlashCommand(chosen);
																			return;
																		}
																		if (e.key === "Escape") {
																			e.preventDefault();
																			setSlashTrigger(null);
																			return;
																		}
																	}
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
																onKeyUp: (e) => {
																	setCursorRange({
																		start: e.currentTarget.selectionStart ?? e.currentTarget.value.length,
																		end: e.currentTarget.selectionEnd ?? e.currentTarget.value.length
																	});
																	if ((autocompleteTrigger || slashTrigger) && (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter" || e.key === "Tab" || e.key === "Escape")) return;
																	const pos = e.currentTarget.selectionStart ?? e.currentTarget.value.length;
																	const nextAuto = detectEditorAutocompleteTrigger(e.currentTarget.value, pos);
																	setAutocompleteTrigger(nextAuto);
																	setSlashTrigger(nextAuto ? null : detectSlashCommandTrigger(e.currentTarget.value, pos));
																},
																onSelect: (e) => {
																	setCursorRange({
																		start: e.currentTarget.selectionStart ?? 0,
																		end: e.currentTarget.selectionEnd ?? 0
																	});
																},
																onScroll: handleSplitEditorScroll,
																onBlur: () => {
																	onSaveNoteImmediate(activeNote);
																	markSavedFeedback(true);
																	window.setTimeout(() => {
																		setAutocompleteTrigger(null);
																		setSlashTrigger(null);
																	}, 160);
																},
																placeholder: "Write study pearls, checklists (- [ ]), or tables in Markdown. Type / for commands & templates, [[ to link, or # for tags...",
																"aria-label": "Study note Markdown content",
																"data-testid": "study-note-body-textarea",
																rows: isMobileNoteOpen ? effectiveNoteMode === "split" ? 8 : 14 : effectiveNoteMode === "split" ? 16 : 13,
																className: `w-full text-[15px] leading-relaxed text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 focus:outline-none focus-visible:outline-none ${effectiveNoteAppearance.fontPreset === "mono" ? "[font-family:var(--font-mono)]" : ""} ${isMobileNoteOpen ? effectiveNoteMode === "split" ? "min-h-[26dvh] rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/40 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-3 resize-y" : "vade-borderless-input min-h-[42dvh] bg-transparent border-0 p-0 resize-none" : effectiveNoteMode === "split" ? "min-h-[380px] rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/40 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-4 focus:ring-2 focus:ring-[var(--vade-accent-ring)] resize-y" : "min-h-[280px] rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/40 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-4 focus:ring-2 focus:ring-[var(--vade-accent-ring)] resize-y"}`
															}),
															autocompleteTrigger && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																"data-testid": "wikilink-autocomplete-menu",
																role: "listbox",
																"aria-label": autocompleteTrigger.kind === "wikilink" ? "Note link suggestions" : "Tag suggestions",
																style: isMobileNoteOpen ? { bottom: `${(bottomInset || 0) + 54}px` } : void 0,
																className: isMobileNoteOpen ? "fixed left-2 right-2 z-40 max-h-[205px] overflow-y-auto rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-xl divide-y divide-[var(--vade-border-subtle)]" : "sticky bottom-2 z-30 mt-2 max-h-[220px] overflow-y-auto rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-lg divide-y divide-[var(--vade-border-subtle)]",
																children: autocompleteOptions.length > 0 ? autocompleteOptions.map((opt, idx) => {
																	const selected = idx === autocompleteIdx;
																	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
																		type: "button",
																		role: "option",
																		"aria-selected": selected,
																		onMouseEnter: () => setAutocompleteIdx(idx),
																		onMouseDown: (e) => {
																			e.preventDefault();
																			handleCommitAutocompleteSelection(opt);
																		},
																		className: `w-full px-3.5 py-2.5 min-h-[42px] flex items-center justify-between gap-2 text-left text-xs transition-colors ${selected ? "bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black" : "text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]"} ${opt.isCreate ? "font-semibold" : ""}`,
																		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																			className: "inline-flex items-center gap-2 min-w-0",
																			children: [opt.isCreate ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
																				className: "w-3.5 h-3.5 shrink-0",
																				"aria-hidden": "true"
																			}) : opt.kind === "tag" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hash, {
																				className: "w-3.5 h-3.5 shrink-0 opacity-75",
																				"aria-hidden": "true"
																			}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																				className: "truncate",
																				children: opt.label
																			})]
																		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																			className: "text-[11px] font-mono-num opacity-70 shrink-0",
																			children: opt.sublabel
																		})]
																	}, opt.key);
																}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																	className: "px-3.5 py-2.5 text-xs text-slate-500 dark:text-slate-400",
																	children: autocompleteTrigger.kind === "wikilink" ? "Type a note title to link or create a new note..." : "Type a tag name (e.g. #airway)..."
																})
															}),
															!autocompleteTrigger && slashTrigger && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																"data-testid": "slash-command-menu",
																role: "listbox",
																"aria-label": "Slash commands and clinical templates",
																style: isMobileNoteOpen ? { bottom: `${(bottomInset || 0) + 54}px` } : void 0,
																className: isMobileNoteOpen ? "fixed left-2 right-2 z-40 max-h-[225px] overflow-y-auto rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-xl divide-y divide-[var(--vade-border-subtle)]" : "sticky bottom-2 z-30 mt-2 max-h-[240px] overflow-y-auto rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-lg divide-y divide-[var(--vade-border-subtle)]",
																children: slashOptions.length > 0 ? slashOptions.map((cmd, idx) => {
																	const selected = idx === slashIdx;
																	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
																		type: "button",
																		role: "option",
																		"aria-selected": selected,
																		"data-testid": `slash-cmd-${cmd.id}`,
																		onMouseEnter: () => setSlashIdx(idx),
																		onMouseDown: (e) => {
																			e.preventDefault();
																			handleCommitSlashCommand(cmd);
																		},
																		className: `w-full px-3.5 py-2.5 min-h-[42px] flex items-center justify-between gap-2 text-left text-xs transition-colors ${selected ? "bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black" : "text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]"}`,
																		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																			className: "truncate font-medium",
																			children: cmd.label
																		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																			className: "text-[11px] font-mono-num opacity-70 shrink-0",
																			children: cmd.sublabel
																		})]
																	}, cmd.id);
																}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																	className: "px-3.5 py-2.5 text-xs text-slate-500 dark:text-slate-400",
																	children: [
																		"No matching slash commands for “/",
																		slashTrigger.query,
																		"”"
																	]
																})
															})
														]
													}), effectiveNoteMode === "split" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														ref: readPreviewRef,
														"data-testid": "study-note-split-preview",
														"data-paper-mode": toPaperMode(displayTheme),
														"data-bionic-dim": bionicConfig.dimSuffix ? "true" : "false",
														className: "min-h-[220px] lg:min-h-[380px] max-h-[44dvh] lg:max-h-[68vh] overflow-y-auto overscroll-contain rounded-xl border border-[var(--vade-border-subtle)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-canvas)]/55 dark:bg-[#0D1116]/75 eink:bg-white eink-dark:bg-black p-3.5 sm:p-4",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoteStyledCanvas, {
															appearance: effectiveNoteAppearance,
															compact: !isDesktopSplit,
															headerLabel: activeNotebookMeta?.name,
															headerMeta: activeFolderLabel ?? void 0,
															children: activeNote.content.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownRichText, {
																text: activeNote.content,
																variant: "default",
																displayTheme,
																noteMediaList: noteMediaMeta,
																noteFolderSegments: activeFolderSegments,
																onRelinkMissingMedia: onSaveNoteMediaAsset ? handleRelinkMissingMedia : void 0,
																onImportMediaPdfToLibrary,
																bionicConfig,
																resolveEmbedNote: resolveEmbedNoteForReader,
																isEinkMode: displayTheme === "eink" || displayTheme === "eink-dark",
																wikilinkExists: (target) => linkGraph.byNormalizedTitle.has(normalizeNoteTitleKey(target)),
																onToggleTaskLine: handleToggleChecklistAtLine,
																onResizeTable: handleResizeTableInActiveNote,
																onWikilinkClick: (target) => handleOpenOrCreateWikilinkTarget(target),
																onTagClick: (tag) => setActiveTag(tag),
																onBookCitationClick: (bookId, pageNumber, topicId) => handlePeekBookCitation(bookId, pageNumber, topicId),
																highlightQuery: findBarOpen ? findQuery : "",
																activeHighlightIndex: findMatchIdx
															}, activeNote.id) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "text-xs italic text-slate-400 dark:text-slate-500",
																children: "Live Markdown, MathJax, tables, and callouts render here as you write."
															})
														})
													})]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudyNoteConnectionsPanel, {
												note: activeNote,
												outgoingLinks: activeNoteGraph.outgoing,
												backlinks: activeNoteGraph.backlinks,
												booksById,
												onOpenBookCitation: handlePeekBookCitation,
												onRemoveCitation: (citationId) => handleUpdateActiveNote({ bookCitations: activeNote.bookCitations.filter((c) => c.id !== citationId) }, true),
												onOpenCitePicker: () => setShowCitePicker(true),
												onSelectOrCreateNoteByTitle: handleOpenOrCreateWikilinkTarget,
												onOpenNoteById: (noteId) => openExistingNoteInReadMode(noteId, { pushHistory: true })
											})
										]
									})
								}), rulerConfig.enabled && isMobileNoteOpen && effectiveNoteMode === "read" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderFocusRuler, {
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
									bottomInset: isNoteDockActive ? 92 : 16,
									onChangeConfig: handleUpdateRulerConfig
								})]
							}),
							!isDesktopSplit && isEditingNote && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudyNoteDockedToolbar, {
								canUndo,
								canRedo,
								onUndo: handleUndoEdit,
								onRedo: handleRedoEdit,
								onFormat: handleApplyMarkdownEdit,
								activeFormats,
								onInsertCalloutPreset: handleInsertCalloutPreset,
								onOpenCalloutPicker: handleOpenCalloutPicker,
								onOpenTableBuilder: handleOpenTableBuilder,
								onOpenTemplates: () => setTemplatesModalOpen(true),
								onOpenAppearance: () => setAppearanceOpen(true),
								onInsertWikilink: handleInsertWikilinkFromToolbar,
								onInsertBookCitation: () => setShowCitePicker(true),
								onInsertHighlight: () => setShowHighlightPicker(true),
								onInsertMedia: onSaveNoteMediaAsset ? () => mediaInputRef.current?.click() : void 0,
								isKeyboardOpen,
								bottomInset,
								dockedOnMobile: true
							}),
							onSaveNoteMediaAsset && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								ref: mediaInputRef,
								type: "file",
								multiple: true,
								accept: ".png,.jpg,.jpeg,.webp,.gif,.svg,.bmp,.avif,.mp3,.wav,.m4a,.ogg,.oga,.opus,.aac,.flac,.weba,.mp4,.m4v,.webm,.mov,.ogv,.pdf,image/*,audio/*,video/*,application/pdf",
								"data-testid": "study-note-media-input",
								className: "hidden",
								onChange: (e) => {
									const files = e.target.files;
									if (files && files.length > 0) handleAttachMediaFiles(files);
									e.target.value = "";
								}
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
				onSpeechRewind: () => handleNoteSpeechRewindSeconds(10),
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudyNotesModalsHost, {
				activeNote,
				books,
				annotations,
				notebooks,
				folders,
				notes,
				noteMediaMeta,
				folderTree,
				tagStats,
				dailyNoteCount,
				unfiledNoteCount,
				noteCountsByNotebook,
				activeNotebookId,
				setActiveNotebookId,
				activeFolderId,
				setActiveFolderId,
				activeTag,
				setActiveTag,
				setIncludeSubfolderNotes,
				setExpandedFolderIds,
				setActiveNoteId,
				setNoteMode,
				setMobilePane,
				openExistingNoteInReadMode,
				showOverflowSheet,
				setShowOverflowSheet,
				availableFoldersForActiveNote,
				bionicConfig,
				rulerConfig,
				noteDockOpen,
				canCreateFlashcard: Boolean(onCreateFlashcardFromNote),
				copiedNoteId,
				handleUpdateActiveNote,
				handleToggleBionicNotes,
				handleUpdateRulerConfig,
				handleToggleFollowListenDock,
				setFocusHistoryIds,
				setFocusReadOpen,
				setFindBarOpen,
				findInputRef,
				handleCreateFlashcardFromActiveNote,
				handleCopyActiveNoteMarkdown,
				handleExportActiveNoteMarkdown,
				mediaInputRef,
				onSaveNoteMediaAsset,
				onDeleteNote,
				onDeleteNotebook,
				onNotify,
				showVaultDrawer,
				setShowVaultDrawer,
				showNewNotebookForm,
				setShowNewNotebookForm,
				newNotebookName,
				setNewNotebookName,
				newNotebookColor,
				setNewNotebookColor,
				handleCreateNotebookSubmit,
				showNewFolderForm,
				setShowNewFolderForm,
				newFolderParentId,
				setNewFolderParentId,
				newFolderName,
				setNewFolderName,
				handleCreateFolderSubmit,
				renderFolderTreeNodes,
				setShowObsidianImport,
				onImportVault,
				handleExportVaultCollection,
				handleExportVaultZip,
				showCitePicker,
				setShowCitePicker,
				handleAddCitation,
				showHighlightPicker,
				setShowHighlightPicker,
				handleInsertPickedHighlight,
				showObsidianImport,
				focusReadOpen,
				displayTheme,
				activeNotebookMeta,
				activeFolderLabel,
				wordCount,
				activeFolderSegments,
				noteFontSize,
				readerHandedness,
				effectiveNoteAppearance,
				noteOutline,
				showFocusOutlineMenu,
				setShowFocusOutlineMenu,
				focusOutlineMenuRef,
				focusOutlineDropdownRef,
				focusPreviewRef,
				focusHistoryIds,
				handleSelectOutlineItem,
				handleAdjustNoteFontSize,
				handleTopListenButtonClick,
				setAppearanceOpen,
				isNoteDockActive,
				isSpeechActive,
				isSpeakingThisNote,
				pacerIsPlaying,
				pacerConfig,
				pacerCursorStore,
				noteWordsCount,
				localSpeechPrefs,
				noteSpeechStatus,
				noteSpeechSource,
				handleChangeNoteDockMode,
				handleToggleNoteSpeechPlay,
				handleNoteSpeechRewindSeconds,
				handleNoteSpeechStepWord,
				handleNoteSpeechStepSentence,
				updateNoteSpeechPrefs,
				handleToggleNotePacerPlay,
				handleStepNotePacer,
				handleStepNotePacerSentence,
				handleAdjustNotePacerWpm,
				handleCycleNotePacerChunkSize,
				handleCloseNoteDock,
				handleNotePacerWordsChange,
				handleNoteSelectWord,
				handleRelinkMissingMedia,
				onImportMediaPdfToLibrary,
				resolveEmbedNoteForReader,
				linkGraph,
				handleToggleChecklistAtLine,
				handleFocusOpenWikilink,
				findBarOpen,
				findQuery,
				findMatchIdx,
				handlePeekBookCitation,
				citationPeekTarget,
				setCitationPeekTarget,
				onOpenLocation,
				onOpenLocationWithNoteContext,
				tableBuilderOpen,
				setTableBuilderOpen,
				detectedTable,
				setDetectedTable,
				handleConfirmTableBuilder,
				calloutPickerOpen,
				setCalloutPickerOpen,
				calloutInitialBody,
				handleInsertCustomCallout,
				appearanceOpen,
				setWorkspaceDefaultAppearance,
				templatesModalOpen,
				setTemplatesModalOpen,
				handleApplyTemplateToActiveNote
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
var NotebookView = ({ books, annotations, studyNotebooks = [], studyNoteFolders = [], studyNotes = [], noteMediaMeta = [], displayTheme, readerHandedness, speechPreferences, onUpdateSpeechPreferences, onNoteSpeechDockActiveChange, externalActiveNoteId, onClearExternalActiveNoteId, onMobileFullScreenChange, onSaveStudyNotebook = noop, onDeleteStudyNotebook = noop, onSaveStudyNoteFolder = noop, onDeleteStudyNoteFolder = noop, onSaveStudyNoteImmediate = noop, onScheduleStudyNoteAutosave = noop, onDeleteStudyNote = noop, onSaveNoteMediaAsset, onImportMediaPdfToLibrary, onOpenOrCreateDailyStudyNote, onImportStudyVault, onCreateFlashcardFromNote, onSendEntryToStudyNote, onOpenLocation, onOpenLocationFromNote, onCreateCardFromEntry, onOpenSmartClozeFromEntry, onDistillChapterToNote, onDeleteAnnotation, onNotify }) => {
	const [mode, setMode] = (0, import_react.useState)(() => externalActiveNoteId ? "notes" : getNotebookViewSession().mode);
	const [selectedBookId, setSelectedBookId] = (0, import_react.useState)(() => getNotebookViewSession().selectedBookId);
	const [selectedColor, setSelectedColor] = (0, import_react.useState)(() => getNotebookViewSession().selectedColor);
	const [selectedKind, setSelectedKind] = (0, import_react.useState)(() => getNotebookViewSession().selectedKind);
	const [bookGroupBy, setBookGroupBy] = (0, import_react.useState)(() => getNotebookViewSession().bookGroupBy);
	const [expandedTopicIdsByBook, setExpandedTopicIdsByBook] = (0, import_react.useState)(() => getNotebookViewSession().expandedTopicIdsByBook);
	const [expandedCardIds, setExpandedCardIds] = (0, import_react.useState)(() => new Set(getNotebookViewSession().expandedHighlightCardIds));
	const [showShelfMatchingPassages, setShowShelfMatchingPassages] = (0, import_react.useState)(false);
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
	const prevFilterSigRef = (0, import_react.useRef)(`${selectedBookId}|${selectedColor}|${selectedKind}|${bookGroupBy}|${deferredSearchQuery}`);
	(0, import_react.useEffect)(() => {
		const nextSig = `${selectedBookId}|${selectedColor}|${selectedKind}|${bookGroupBy}|${deferredSearchQuery}`;
		if (prevFilterSigRef.current !== nextSig) {
			prevFilterSigRef.current = nextSig;
			setVisibleEntryLimit(NOTEBOOK_PAGE_STEP);
		}
	}, [
		selectedBookId,
		selectedColor,
		selectedKind,
		bookGroupBy,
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
			bookGroupBy,
			expandedTopicIdsByBook,
			expandedHighlightCardIds: Array.from(expandedCardIds),
			searchQuery,
			visibleEntryLimit
		});
	}, [
		mode,
		selectedBookId,
		selectedColor,
		selectedKind,
		bookGroupBy,
		expandedTopicIdsByBook,
		expandedCardIds,
		searchQuery,
		visibleEntryLimit
	]);
	useBackHandler(() => {
		if (mode === "highlights" && selectedBookId !== "all") {
			setSelectedBookId("all");
			return true;
		}
		return false;
	}, mode === "highlights" && selectedBookId !== "all", { dismissOnEscape: false });
	(0, import_react.useEffect)(() => attachWindowScrollPreservation(() => getNotebookViewSession().scrollY, (scrollY) => updateNotebookViewSession({ scrollY })), []);
	const isShelfView = selectedBookId === "all";
	const isSearchActive = deferredSearchQuery.trim().length > 0;
	const activeBookMeta = (0, import_react.useMemo)(() => selectedBookId !== "all" ? books.find((b) => b.id === selectedBookId) ?? null : null, [books, selectedBookId]);
	const activeFilterCount = (selectedColor !== "all" ? 1 : 0) + (selectedKind !== "all" ? 1 : 0) + (!isShelfView && bookGroupBy !== "chapter" ? 1 : 0);
	const { entries, groups } = (0, import_react.useMemo)(() => filterAndGroupNotebookEntries({
		annotations,
		books,
		bookId: selectedBookId,
		color: selectedColor,
		kind: selectedKind,
		query: deferredSearchQuery,
		groupBy: isShelfView ? "chapter" : bookGroupBy
	}), [
		annotations,
		books,
		selectedBookId,
		selectedColor,
		selectedKind,
		deferredSearchQuery,
		isShelfView,
		bookGroupBy
	]);
	const shelfSummaries = (0, import_react.useMemo)(() => buildTextbookHighlightSummaries(entries, books), [entries, books]);
	const activeBookTitle = (0, import_react.useMemo)(() => {
		if (isShelfView) return "";
		return activeBookMeta?.title ?? entries[0]?.bookTitle ?? "Selected Textbook";
	}, [
		isShelfView,
		activeBookMeta,
		entries
	]);
	const effectiveExpandedTopicIds = (0, import_react.useMemo)(() => {
		if (groups.length === 0) return /* @__PURE__ */ new Set();
		if (isSearchActive) return new Set(groups.map((g) => g.id));
		const saved = expandedTopicIdsByBook[selectedBookId];
		if (saved) return new Set(saved);
		return new Set(getDefaultExpandedTopicGroupIds(groups, false));
	}, [
		groups,
		isSearchActive,
		expandedTopicIdsByBook,
		selectedBookId
	]);
	const allTopicsExpanded = groups.length > 0 && groups.every((g) => effectiveExpandedTopicIds.has(g.id));
	const allCardsExpanded = entries.length > 0 && entries.every((e) => expandedCardIds.has(e.annotation.id));
	const toggleTopicSection = (topicGroupId) => {
		setExpandedTopicIdsByBook((prev) => {
			const base = prev[selectedBookId] ?? getDefaultExpandedTopicGroupIds(groups, isSearchActive);
			const nextSet = new Set(base);
			if (nextSet.has(topicGroupId)) nextSet.delete(topicGroupId);
			else nextSet.add(topicGroupId);
			return {
				...prev,
				[selectedBookId]: Array.from(nextSet)
			};
		});
	};
	const toggleAllTopics = () => {
		setExpandedTopicIdsByBook((prev) => ({
			...prev,
			[selectedBookId]: allTopicsExpanded ? [] : groups.map((g) => g.id)
		}));
	};
	const toggleHighlightCard = (annotationId) => {
		setExpandedCardIds((prev) => {
			const next = new Set(prev);
			if (next.has(annotationId)) next.delete(annotationId);
			else next.add(annotationId);
			return next;
		});
	};
	const toggleAllVisibleCards = () => {
		setExpandedCardIds((prev) => {
			const next = new Set(prev);
			if (allCardsExpanded) for (const e of entries) next.delete(e.annotation.id);
			else for (const e of entries) next.add(e.annotation.id);
			return next;
		});
	};
	const openTextbookOnShelf = (bookId) => {
		setSelectedBookId(bookId);
		setShowShelfMatchingPassages(false);
		if (typeof window !== "undefined" && typeof window.scrollTo === "function") window.scrollTo({
			top: 0,
			behavior: "auto"
		});
	};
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
	const renderHighlightCard = (entry, options) => {
		const isCardExpanded = expandedCardIds.has(entry.annotation.id);
		const created = cardCreatedId === entry.annotation.id;
		const cardHeaderLabel = options?.headerLabel ?? entry.colorMeta.shortLabel;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
			"data-testid": `highlight-card-${entry.annotation.id}`,
			className: "rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white flex flex-col justify-between min-w-0 overflow-hidden [content-visibility:auto] [contain-intrinsic-size:auto_140px]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				"aria-expanded": isCardExpanded,
				onClick: () => toggleHighlightCard(entry.annotation.id),
				className: "w-full p-3.5 sm:p-4 text-left hover:bg-[var(--vade-surface-hover)]/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--vade-accent-ring)]",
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
								children: cardHeaderLabel
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-1 font-mono-num shrink-0 whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"p. ",
								entry.pageNumber,
								" · ",
								entry.annotation.kind,
								entry.noteText ? " · Note" : ""
							] }), isCardExpanded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
								className: "w-3.5 h-3.5 opacity-75",
								"aria-hidden": "true"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
								className: "w-3.5 h-3.5 opacity-75",
								"aria-hidden": "true"
							})]
						})]
					}),
					options?.showTopicSubtitle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs font-medium text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white truncate",
						children: entry.chapterTitle
					}),
					entry.excerpt ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("blockquote", {
						className: `mt-2 text-sm leading-relaxed text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white break-words ${isCardExpanded ? "" : "line-clamp-2"}`,
						children: [
							"“",
							entry.excerpt,
							"”"
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-xs italic text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
						children: ["Highlighted passage on page ", entry.pageNumber]
					}),
					entry.noteText && !isCardExpanded && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1.5 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 line-clamp-1",
						children: ["Note: ", entry.noteText]
					})
				]
			}), isCardExpanded && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-3.5 sm:px-4 pb-3.5 space-y-3",
				children: [entry.noteText && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pt-2.5 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white text-xs leading-relaxed text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white space-y-1 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
						children: "Note"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownRichText, {
						text: entry.noteText,
						variant: "note"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pt-2.5 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white flex flex-wrap items-center justify-between gap-2 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-1.5 min-w-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: (e) => {
									e.stopPropagation();
									onOpenLocation(entry.bookId, entry.pageNumber, entry.topicId);
								},
								className: "vade-btn-secondary text-xs min-w-0",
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
								onClick: (e) => {
									e.stopPropagation();
									onSendEntryToStudyNote(entry);
								},
								className: "vade-btn-secondary text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "To Note" })]
							}),
							onOpenSmartClozeFromEntry && (entry.excerpt || entry.noteText) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"data-testid": `notebook-smart-cloze-${entry.annotation.id}`,
								onClick: (e) => {
									e.stopPropagation();
									onOpenSmartClozeFromEntry(entry);
								},
								className: "vade-btn-secondary text-xs font-semibold border-[var(--vade-accent-border)] text-[var(--vade-accent-text)]",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cloze" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: (e) => {
									e.stopPropagation();
									onCreateCardFromEntry(entry);
									setCardCreatedId(entry.annotation.id);
									onNotify?.({
										tone: "success",
										message: `Added flashcard from ${entry.bookTitle} (p. ${entry.pageNumber}).`
									});
									if (cardCreatedTimerRef.current !== null) window.clearTimeout(cardCreatedTimerRef.current);
									cardCreatedTimerRef.current = window.setTimeout(() => setCardCreatedId(null), 1800);
								},
								className: "vade-btn-ghost text-xs font-semibold text-[var(--vade-accent-muted)]",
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
						onClick: (e) => {
							e.stopPropagation();
							onDeleteAnnotation(entry.annotation.id);
						},
						className: "vade-icon-btn text-slate-400 hover:text-rose-600 dark:hover:text-rose-400",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-4 h-4" })
					})]
				})]
			})]
		}, entry.annotation.id);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-testid": "notebook-view",
		className: hideOuterHeaderOnMobile ? "mx-auto w-full max-w-6xl lg:px-8 lg:pt-6 lg:pb-12" : "mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 pt-3.5 sm:pt-6 pb-[calc(6.5rem+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] md:pb-12",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `${hideOuterHeaderOnMobile ? "hidden lg:flex" : "flex"} flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3 pb-3 sm:pb-4 border-b border-[var(--vade-border-subtle)] eink:border-b-[1.5px] eink:border-black eink-dark:border-b-[1.5px] eink-dark:border-white`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display vade-fluid-heading font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white",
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
					] }) : isShelfView ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: entries.length }),
						" ",
						entries.length === 1 ? "passage" : "passages",
						" ·",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: shelfSummaries.length }),
						" ",
						shelfSummaries.length === 1 ? "textbook" : "textbooks"
					] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: entries.length }),
						" ",
						entries.length === 1 ? "passage" : "passages",
						" ·",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: groups.length }),
						" ",
						bookGroupBy === "color" ? groups.length === 1 ? "category" : "categories" : groups.length === 1 ? "topic" : "topics"
					] })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2 w-full sm:w-auto",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: "tablist",
					"aria-label": "Notebook workspace mode",
					className: "vade-segmented-track grid grid-cols-2 w-full sm:w-auto sm:inline-grid gap-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						role: "tab",
						"aria-selected": mode === "notes",
						"data-testid": "notebook-mode-notes",
						onClick: () => setMode("notes"),
						className: `relative inline-flex items-center justify-center gap-1.5 min-h-[34px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap before:content-[''] before:absolute before:-inset-y-1.5 before:inset-x-0 ${mode === "notes" ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white"}`,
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
						className: `relative inline-flex items-center justify-center gap-1.5 min-h-[34px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap before:content-[''] before:absolute before:-inset-y-1.5 before:inset-x-0 ${mode === "highlights" ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white"}`,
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
					className: "vade-btn-secondary vade-fluid-btn",
					children: [copiedNotice ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
						className: "w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0",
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
					className: "vade-btn-primary vade-fluid-btn",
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
			noteMediaMeta,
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
			onSaveNoteMediaAsset,
			onImportMediaPdfToLibrary,
			onOpenOrCreateDailyNote: onOpenOrCreateDailyStudyNote ?? (() => ensureDailyStudyLogNote({
				notes: studyNotes,
				notebooks: studyNotebooks
			}).note),
			onImportVault: onImportStudyVault,
			onCreateFlashcardFromNote,
			onOpenLocation,
			onOpenLocationWithNoteContext: onOpenLocationFromNote,
			onNotify
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			!isShelfView && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				"data-testid": "highlights-book-header",
				className: "mt-4 pb-3 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white flex flex-wrap items-center justify-between gap-2.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-testid": "highlights-back-to-shelf-btn",
						onClick: () => setSelectedBookId("all"),
						className: "vade-btn-secondary min-h-[40px] px-3 text-xs shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "All Textbooks" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-base sm:text-lg font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate",
							children: activeBookTitle
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-mono-num text-[11px] text-slate-500 dark:text-slate-400",
							children: [
								entries.length,
								" ",
								entries.length === 1 ? "entry" : "entries",
								bookGroupBy !== "book" ? ` · ${groups.length} ${bookGroupBy === "color" ? "colors" : "topics"}` : ""
							]
						})]
					})]
				}), entries.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-1.5 shrink-0",
					children: [
						onDistillChapterToNote && activeBookMeta && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": "notebook-distill-book-btn",
							onClick: () => onDistillChapterToNote({
								bookId: activeBookMeta.id,
								topicTitle: activeBookMeta.title
							}),
							className: "vade-btn-secondary min-h-[38px] px-3 text-xs font-semibold whitespace-nowrap border-[var(--vade-accent-border)] text-[var(--vade-accent-text)]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, {
								className: "w-3.5 h-3.5 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Distill to Note" })]
						}),
						bookGroupBy !== "book" && groups.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": "toggle-all-topics-btn",
							onClick: toggleAllTopics,
							className: "vade-btn-ghost min-h-[38px] px-3 text-xs font-medium whitespace-nowrap",
							children: allTopicsExpanded ? "Collapse Topics" : "Expand Topics"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": "toggle-all-cards-btn",
							onClick: toggleAllVisibleCards,
							className: "vade-btn-ghost min-h-[38px] px-3 text-xs font-medium whitespace-nowrap",
							children: allCardsExpanded ? "Compact Cards" : "Expand Cards"
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 md:grid-cols-12 gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `${isShelfView ? "md:col-span-12" : "md:col-span-7"} flex items-center gap-2 min-w-0`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative flex-1 flex items-center min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
								className: "w-4 h-4 text-slate-400 dark:text-slate-500 eink:text-black eink-dark:text-white absolute left-3.5 pointer-events-none",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: searchQuery,
								onChange: (e) => setSearchQuery(e.target.value),
								placeholder: isShelfView ? "Search textbooks, topics, drugs, highlights..." : `Filter highlights in ${activeBookTitle}...`,
								"aria-label": "Filter clinical notebook",
								className: "w-full min-h-[44px] pl-10 pr-3 rounded-xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": "notebook-filters-toggle",
							"aria-expanded": showMobileFilters,
							onClick: () => setShowMobileFilters((v) => !v),
							className: `vade-btn-secondary md:hidden text-xs ${showMobileFilters || activeFilterCount > 0 ? "border-[var(--vade-accent-border)] eink:border-black eink-dark:border-white bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black" : ""}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, {
								className: "w-4 h-4 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Filters", activeFilterCount > 0 ? ` (${activeFilterCount})` : ""] })]
						})]
					}), !isShelfView && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						role: "group",
						"aria-label": "Group textbook highlights by",
						className: `${showMobileFilters ? "grid" : "hidden"} md:grid md:col-span-5 grid-cols-3 gap-1 vade-segmented-track`,
						children: [
							{
								id: "chapter",
								label: "Topic"
							},
							{
								id: "color",
								label: "Color"
							},
							{
								id: "book",
								label: "Page Order"
							}
						].map((opt) => {
							const active = bookGroupBy === opt.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setBookGroupBy(opt.id),
								className: `relative min-h-[34px] min-w-0 px-1.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap truncate before:content-[''] before:absolute before:-inset-y-1.5 before:inset-x-0 ${active ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs font-semibold" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white eink:hover:text-black eink-dark:hover:text-white"}`,
								children: opt.label
							}, opt.id);
						})
					})]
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
							className: `relative min-h-[34px] px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 ${selectedColor === "all" ? "bg-[var(--vade-accent)] border-[var(--vade-accent)] text-[var(--vade-on-accent)] eink:bg-black eink:border-black eink:text-white eink-dark:bg-white eink-dark:border-white eink-dark:text-black font-semibold" : "bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
							children: "All Colors"
						}), COLOR_ORDER.map((colorKey) => {
							const meta = HIGHLIGHT_SEMANTIC_META[colorKey];
							const active = selectedColor === colorKey;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setSelectedColor(active ? "all" : colorKey),
								className: `relative inline-flex items-center gap-1.5 min-h-[34px] px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 ${active ? "bg-[#14191F] border-[#14191F] text-white dark:bg-[#F1F5F9] dark:border-[#F1F5F9] dark:text-[#0B0E11] eink:bg-black eink:border-black eink:text-white eink-dark:bg-white eink-dark:border-white eink-dark:text-black font-semibold" : "bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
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
							className: `relative min-h-[34px] px-3 py-1.5 rounded-lg font-medium transition-colors whitespace-nowrap before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 ${selectedKind === k.id ? "bg-slate-200/80 dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-slate-900 dark:text-white eink:text-white eink-dark:text-black font-semibold" : "text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-800 dark:hover:text-slate-200 eink:hover:text-black eink-dark:hover:text-white"}`,
							children: k.label
						}, k.id))
					})]
				})]
			}),
			entries.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-8 rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-8 text-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Highlighter, {
					className: "w-8 h-8 mx-auto text-slate-300 dark:text-slate-600 eink:text-black eink-dark:text-white",
					"aria-hidden": "true"
				}), annotations.some((a) => a.kind !== "ink") && (selectedBookId !== "all" || selectedColor !== "all" || selectedKind !== "all" || searchQuery.trim().length > 0) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-3 font-display text-lg font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white",
						children: "No matching highlights or notes"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300 max-w-md mx-auto",
						children: selectedBookId !== "all" ? `No highlights match your active filters inside ${activeBookTitle}.` : "None of your saved passages match the active filters."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 flex flex-wrap items-center justify-center gap-2",
						children: [selectedBookId !== "all" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setSelectedBookId("all"),
							className: "vade-btn-secondary text-xs",
							children: "Back to all textbooks"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								setSelectedColor("all");
								setSelectedKind("all");
								setSearchQuery("");
							},
							className: "vade-btn-primary text-xs",
							children: "Clear filters"
						})]
					})
				] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-3 font-display text-lg font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white",
					children: "No highlights captured here yet"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300 max-w-md mx-auto",
					children: "Highlight or underline passages while reading any textbook. Color-code Red Flags (Rose), Core Concepts (Amber), or Pharmacology (Violet) and organize them by textbook and topic."
				})] })]
			}) : isShelfView ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-5 space-y-5",
				"data-testid": "highlights-textbook-shelf",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-medium text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
							children: isSearchActive ? `Matching textbooks (${shelfSummaries.length})` : `Select a textbook to browse by topic (${shelfSummaries.length})`
						}), isSearchActive && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": "toggle-shelf-matching-passages-btn",
							onClick: () => setShowShelfMatchingPassages((v) => !v),
							className: "vade-btn-secondary min-h-[36px] px-3 text-xs",
							children: showShelfMatchingPassages ? "Hide matching passages" : `Show ${entries.length} matching ${entries.length === 1 ? "passage" : "passages"}`
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3",
						children: shelfSummaries.map((summary) => {
							const metaParts = [];
							if (summary.highlightCount > 0) metaParts.push(`${summary.highlightCount} ${summary.highlightCount === 1 ? "highlight" : "highlights"}`);
							if (summary.underlineCount > 0) metaParts.push(`${summary.underlineCount} ${summary.underlineCount === 1 ? "underline" : "underlines"}`);
							if (summary.withNoteCount > 0 || summary.stickyNoteCount > 0) {
								const noteTotal = Math.max(summary.withNoteCount, summary.stickyNoteCount);
								metaParts.push(`${noteTotal} ${noteTotal === 1 ? "note" : "notes"}`);
							}
							metaParts.push(`${summary.topicCount} ${summary.topicCount === 1 ? "topic" : "topics"}`);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": `highlight-shelf-card-${summary.bookId}`,
								onClick: () => openTextbookOnShelf(summary.bookId),
								className: "group text-left rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-4 sm:p-5 flex flex-col justify-between gap-3.5 min-h-[120px] hover:bg-[var(--vade-surface-hover)] hover:border-[var(--vade-accent-border)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--vade-accent-ring)]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start justify-between gap-3 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0 flex-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
											className: "font-display text-base sm:text-lg font-medium leading-snug text-[var(--vade-ink)] eink:text-black eink-dark:text-white line-clamp-2",
											children: summary.bookTitle
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1.5 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 leading-relaxed",
											children: metaParts.join(" · ")
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1 font-mono-num text-xs font-semibold text-[var(--vade-accent-text)] shrink-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: summary.totalCount }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
											className: "w-4 h-4 text-slate-400 group-hover:text-[var(--vade-accent-text)] transition-colors",
											"aria-hidden": "true"
										})]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-1.5 w-full rounded-full overflow-hidden flex bg-slate-100 dark:bg-[#1E252D] eink:bg-neutral-200 eink-dark:bg-neutral-800",
										"aria-hidden": "true",
										children: COLOR_ORDER.map((colorKey) => {
											const count = summary.colorCounts[colorKey] ?? 0;
											if (count === 0) return null;
											const pct = count / Math.max(1, summary.totalCount) * 100;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: {
												width: `${pct}%`,
												backgroundColor: HIGHLIGHT_SEMANTIC_META[colorKey].swatchHex
											} }, colorKey);
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "font-mono-num text-[11px] text-slate-400 dark:text-slate-500 truncate",
										children: ["Starts p. ", summary.firstPageNumber]
									})]
								})]
							}, summary.bookId);
						})
					}),
					isSearchActive && showShelfMatchingPassages && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "pt-2 space-y-4",
						children: [visibleGroups.map((group) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "space-y-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-baseline justify-between gap-2 pb-1.5 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-display text-base font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate",
										children: group.title
									}), group.subtitle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
										children: group.subtitle
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-mono-num text-xs text-slate-500 shrink-0",
									children: group.entries.length
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-1 md:grid-cols-2 gap-2.5",
								children: group.entries.map((entry) => renderHighlightCard(entry))
							})]
						}, group.id)), entries.length > visibleEntryLimit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex justify-center pt-1",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setVisibleEntryLimit((limit) => limit + NOTEBOOK_PAGE_STEP),
								className: "vade-btn-secondary text-xs",
								children: [
									"Show more (",
									entries.length - visibleEntryLimit,
									" remaining)"
								]
							})
						})]
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 space-y-3.5",
				"data-testid": "highlights-book-topics",
				children: [(bookGroupBy === "book" ? visibleGroups : groups).map((group) => {
					const showAccordionHeader = bookGroupBy !== "book";
					const isTopicExpanded = !showAccordionHeader || effectiveExpandedTopicIds.has(group.id);
					const pageLabel = group.minPage !== void 0 && group.maxPage !== void 0 ? group.minPage === group.maxPage ? `p. ${group.minPage}` : `pp. ${group.minPage}–${group.maxPage}` : "";
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "space-y-2.5",
						children: [showAccordionHeader && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-stretch gap-2 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"aria-expanded": isTopicExpanded,
								"data-testid": `topic-accordion-${group.id}`,
								onClick: () => toggleTopicSection(group.id),
								className: "flex-1 min-w-0 min-h-[48px] px-4 py-2.5 rounded-xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white flex items-center justify-between gap-3 text-left hover:bg-[var(--vade-surface-hover)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--vade-accent-ring)]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-2.5 min-w-0 flex-1",
									children: [isTopicExpanded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
										className: "w-4 h-4 text-[var(--vade-accent-text)] shrink-0",
										"aria-hidden": "true"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
										className: "w-4 h-4 text-slate-400 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-display text-sm sm:text-base font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate",
										children: group.title
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono-num text-xs text-slate-500 dark:text-slate-400 shrink-0 whitespace-nowrap",
									children: [pageLabel ? `${pageLabel} · ` : "", group.entries.length]
								})]
							}), onDistillChapterToNote && activeBookMeta && bookGroupBy === "chapter" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": `topic-distill-${group.id}`,
								onClick: () => onDistillChapterToNote({
									bookId: activeBookMeta.id,
									topicId: group.entries[0]?.topicId,
									topicTitle: group.title,
									currentPage: group.minPage
								}),
								title: `Distill "${group.title}" highlights into a Study Note`,
								className: "vade-btn-secondary shrink-0 min-h-[48px] px-3 text-xs font-medium whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "hidden sm:inline",
									children: "Distill"
								})]
							})]
						}), isTopicExpanded && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-1 md:grid-cols-2 gap-2.5",
							children: group.entries.map((entry) => renderHighlightCard(entry, {
								headerLabel: bookGroupBy === "color" ? entry.chapterTitle : entry.colorMeta.shortLabel,
								showTopicSubtitle: bookGroupBy === "book"
							}))
						})]
					}, group.id);
				}), bookGroupBy === "book" && entries.length > visibleEntryLimit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex justify-center pt-1",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setVisibleEntryLimit((limit) => limit + NOTEBOOK_PAGE_STEP),
						className: "vade-btn-secondary text-xs",
						children: [
							"Show more (",
							entries.length - visibleEntryLimit,
							" remaining)"
						]
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-8 rounded-xl bg-slate-50 dark:bg-[#12171D] eink:bg-white eink-dark:bg-black border border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white px-4 py-3 flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-neutral-200",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, {
					className: "w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0 mt-0.5",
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
