import { r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { i as require_react, r as require_react_dom, t as require_jsx_runtime } from "./react-vendor-EPqYEHRJ.js";
import { C as Sparkles, Ct as Highlighter, E as Sigma, Et as Heading1, G as Pencil, Ht as Eye, J as Paperclip, Kt as Ellipsis, R as Redo2, Sn as Bold, Tt as Heading2, Y as Palette, _ as Table2, b as Strikethrough, bn as BookOpen, bt as Italic, c as Undo2, ct as List, dt as ListOrdered, en as Columns2, et as Minus, ft as ListIndentIncrease, ht as Link2, mt as ListChecks, nt as MessageSquareQuote, pt as ListIndentDecrease, r as X, tn as CodeXml, vt as LayoutTemplate, wt as Heading3, z as Quote } from "./ui-vendor-CY2dek4P.js";
import { c as canUndoEditHistory, d as pushEditHistory, f as redoEditHistory, l as createEditHistory, o as applyMarkdownEditAction, p as undoEditHistory, s as canRedoEditHistory, t as detectEditorAutocompleteTrigger, u as detectActiveMarkdownFormats } from "./studyNoteWorkflow-CyFS3um6.js";
import { c as MarkdownRichText, i as applySlashCommandInsertion, o as detectSlashCommandTrigger, r as CLINICAL_NOTE_TEMPLATES, s as filterSlashCommands, t as NoteStyledCanvas } from "./NoteStyledCanvas-4Eg_penR.js";
import { i as updateNthMarkdownTableSizing, r as detectMarkdownTableAtCursor, t as applyTableDraftToText } from "./markdownTableBuilder-EvEvHkxe.js";
import { d as loadWorkspaceNoteAppearance, m as saveWorkspaceNoteAppearance, p as resolveEffectiveNoteAppearance } from "./noteAppearance-B46F5IEj.js";
import { h as toggleMarkdownChecklistLine } from "./markdownEngine-V6dI1S59.js";
import { n as useKeyboardViewport, t as PROSE_IME_PROPS } from "./keyboardViewport-CfAlrmqE.js";
import { t as TableBuilderPopover } from "./TableBuilderPopover-C8mFmck7.js";
import { t as CalloutPickerPopover } from "./CalloutPickerPopover-DCxnazJU.js";
import { t as NoteAppearancePopover } from "./NoteAppearancePopover-DqMCCPyb.js";
// src/components/noteEditor/UnifiedMarkdownEditor.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_react_dom = require_react_dom();
var import_jsx_runtime = require_jsx_runtime();
var UnifiedMarkdownEditor = ({ value, onChange, editorKey = "default", density = "compact", mode: controlledMode, defaultMode = "edit", onModeChange, hideViewModeTabs = false, placeholder = "Write Markdown, type / for templates & callouts, or [[ to link…", ariaLabel = "Rich Markdown note editor", textareaId, textareaRef: externalTextareaRef, rows, autoFocus = false, displayTheme, renderVariant, clozeMode = "none", appearance: noteAppearance, onAppearanceChange, onResetAppearance, noteTitle, noteMetaLabel, notesForWikilinks = [], noteMediaList, onInsertWikilink, onInsertBookCitation, onInsertHighlight, onInsertMedia, onApplyTemplate, onWikilinkClick, onBookCitationClick, onSubmitShortcut, onBlurSave, testIdPrefix = "md-editor", textareaTestId, className = "" }) => {
	const internalTextareaRef = (0, import_react.useRef)(null);
	const textareaRef = externalTextareaRef ?? internalTextareaRef;
	const previewScrollRef = (0, import_react.useRef)(null);
	const syncingScrollRef = (0, import_react.useRef)(false);
	const { bottomInset } = useKeyboardViewport();
	const [uncontrolledMode, setUncontrolledMode] = (0, import_react.useState)(defaultMode);
	const viewMode = controlledMode ?? uncontrolledMode;
	const setViewMode = (0, import_react.useCallback)((next) => {
		if (controlledMode === void 0) setUncontrolledMode(next);
		onModeChange?.(next);
	}, [controlledMode, onModeChange]);
	const [workspaceDefaultAppearance, setWorkspaceDefaultAppearance] = (0, import_react.useState)(() => loadWorkspaceNoteAppearance());
	const [localAppearance, setLocalAppearance] = (0, import_react.useState)(noteAppearance ?? null);
	(0, import_react.useEffect)(() => {
		setLocalAppearance(noteAppearance ?? null);
	}, [noteAppearance]);
	const effectiveAppearance = (0, import_react.useMemo)(() => resolveEffectiveNoteAppearance(onAppearanceChange ? noteAppearance : localAppearance, workspaceDefaultAppearance), [
		onAppearanceChange,
		noteAppearance,
		localAppearance,
		workspaceDefaultAppearance
	]);
	const [historyStack, setHistoryStack] = (0, import_react.useState)(() => createEditHistory(editorKey, value));
	const lastCommittedKeyRef = (0, import_react.useRef)(editorKey);
	(0, import_react.useEffect)(() => {
		if (lastCommittedKeyRef.current !== editorKey) {
			lastCommittedKeyRef.current = editorKey;
			setHistoryStack(createEditHistory(editorKey, value));
			return;
		}
		setHistoryStack((prev) => {
			const head = prev.entries[prev.index];
			if (head && head.text === value) return prev;
			return pushEditHistory(prev, {
				text: value,
				selStart: value.length,
				selEnd: value.length,
				source: "toolbar"
			});
		});
	}, [editorKey, value]);
	const [cursorRange, setCursorRange] = (0, import_react.useState)({
		start: value.length,
		end: value.length
	});
	const [tableBuilderOpen, setTableBuilderOpen] = (0, import_react.useState)(false);
	const [detectedTable, setDetectedTable] = (0, import_react.useState)(null);
	const [calloutPickerOpen, setCalloutPickerOpen] = (0, import_react.useState)(false);
	const [calloutInitialBody, setCalloutInitialBody] = (0, import_react.useState)("");
	const [appearanceOpen, setAppearanceOpen] = (0, import_react.useState)(false);
	const [templatesOpen, setTemplatesOpen] = (0, import_react.useState)(false);
	const [moreToolsOpen, setMoreToolsOpen] = (0, import_react.useState)(false);
	const [slashTrigger, setSlashTrigger] = (0, import_react.useState)(null);
	const [slashIdx, setSlashIdx] = (0, import_react.useState)(0);
	const [autoTrigger, setAutoTrigger] = (0, import_react.useState)(null);
	const [autoIdx, setAutoIdx] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		if (autoFocus && viewMode !== "rendered") {
			const timer = window.setTimeout(() => textareaRef.current?.focus(), 25);
			return () => window.clearTimeout(timer);
		}
	}, [
		autoFocus,
		viewMode,
		textareaRef
	]);
	(0, import_react.useEffect)(() => {
		setSlashTrigger(null);
		setAutoTrigger(null);
	}, [editorKey, viewMode]);
	const activeFormats = (0, import_react.useMemo)(() => detectActiveMarkdownFormats(value, cursorRange.start, cursorRange.end), [
		value,
		cursorRange.start,
		cursorRange.end
	]);
	const slashOptions = (0, import_react.useMemo)(() => slashTrigger ? filterSlashCommands(slashTrigger.query, 10) : [], [slashTrigger]);
	const wikilinkOptions = (0, import_react.useMemo)(() => {
		if (!autoTrigger || autoTrigger.kind !== "wikilink" || notesForWikilinks.length === 0) return [];
		const q = autoTrigger.query.trim().toLowerCase();
		return notesForWikilinks.filter((n) => !q || n.title.toLowerCase().includes(q)).slice(0, 6);
	}, [autoTrigger, notesForWikilinks]);
	(0, import_react.useEffect)(() => setSlashIdx(0), [slashTrigger?.query]);
	(0, import_react.useEffect)(() => setAutoIdx(0), [autoTrigger?.query]);
	const restoreCursor = (0, import_react.useCallback)((start, end) => {
		setCursorRange({
			start,
			end
		});
		window.setTimeout(() => {
			const el = textareaRef.current;
			if (!el) return;
			el.focus();
			el.setSelectionRange(start, end);
		}, 15);
	}, [textareaRef]);
	const commitEditedText = (0, import_react.useCallback)((nextText, nextStart, nextEnd, source = "toolbar") => {
		setHistoryStack((prev) => {
			const seeded = source === "toolbar" ? pushEditHistory(prev, {
				text: value,
				selStart: cursorRange.start,
				selEnd: cursorRange.end,
				source: "toolbar"
			}) : prev;
			return pushEditHistory(seeded, {
				text: nextText,
				selStart: nextStart,
				selEnd: nextEnd,
				source
			});
		});
		onChange(nextText);
	}, [
		value,
		cursorRange.start,
		cursorRange.end,
		onChange
	]);
	const canUndo = canUndoEditHistory(historyStack);
	const canRedo = canRedoEditHistory(historyStack);
	const handleUndo = (0, import_react.useCallback)(() => {
		const { nextStack, snapshot } = undoEditHistory(historyStack);
		if (!snapshot) return;
		setHistoryStack(nextStack);
		onChange(snapshot.text);
		if (viewMode === "rendered") setViewMode("edit");
		restoreCursor(snapshot.selStart, snapshot.selEnd);
	}, [
		historyStack,
		onChange,
		viewMode,
		setViewMode,
		restoreCursor
	]);
	const handleRedo = (0, import_react.useCallback)(() => {
		const { nextStack, snapshot } = redoEditHistory(historyStack);
		if (!snapshot) return;
		setHistoryStack(nextStack);
		onChange(snapshot.text);
		if (viewMode === "rendered") setViewMode("edit");
		restoreCursor(snapshot.selStart, snapshot.selEnd);
	}, [
		historyStack,
		onChange,
		viewMode,
		setViewMode,
		restoreCursor
	]);
	const getSelectionBounds = (0, import_react.useCallback)(() => {
		const el = textareaRef.current;
		const start = el ? el.selectionStart ?? cursorRange.start ?? value.length : value.length;
		const end = el ? el.selectionEnd ?? start : start;
		return {
			start: Math.max(0, Math.min(value.length, start)),
			end: Math.max(0, Math.min(value.length, end))
		};
	}, [
		textareaRef,
		cursorRange.start,
		value.length
	]);
	const handleFormat = (0, import_react.useCallback)((kind) => {
		const { start, end } = getSelectionBounds();
		const res = applyMarkdownEditAction(value, kind, start, end);
		commitEditedText(res.nextValue, res.nextCursorStart, res.nextCursorEnd, "toolbar");
		if (viewMode === "rendered") setViewMode("edit");
		restoreCursor(res.nextCursorStart, res.nextCursorEnd);
	}, [
		getSelectionBounds,
		value,
		commitEditedText,
		viewMode,
		setViewMode,
		restoreCursor
	]);
	const handleOpenTableBuilder = (0, import_react.useCallback)(() => {
		const { start, end } = getSelectionBounds();
		setCursorRange({
			start,
			end
		});
		setDetectedTable(detectMarkdownTableAtCursor(value, start));
		setTableBuilderOpen(true);
	}, [getSelectionBounds, value]);
	const handleConfirmTableBuilder = (0, import_react.useCallback)((draft) => {
		const res = applyTableDraftToText(value, draft, {
			start: cursorRange.start,
			end: cursorRange.end,
			existingRange: detectedTable ? {
				startOffset: detectedTable.startOffset,
				endOffset: detectedTable.endOffset
			} : null
		});
		setTableBuilderOpen(false);
		setDetectedTable(null);
		commitEditedText(res.nextValue, res.nextCursorStart, res.nextCursorEnd, "toolbar");
		if (viewMode === "rendered") setViewMode("edit");
		restoreCursor(res.nextCursorStart, res.nextCursorEnd);
	}, [
		value,
		cursorRange.start,
		cursorRange.end,
		detectedTable,
		commitEditedText,
		viewMode,
		setViewMode,
		restoreCursor
	]);
	const handleOpenCalloutPicker = (0, import_react.useCallback)(() => {
		const { start, end } = getSelectionBounds();
		setCursorRange({
			start,
			end
		});
		setCalloutInitialBody(value.slice(start, end));
		setCalloutPickerOpen(true);
	}, [getSelectionBounds, value]);
	const handleInsertCallout = (0, import_react.useCallback)((calloutMd) => {
		const { start, end } = cursorRange;
		const before = value.slice(0, start);
		const after = value.slice(end);
		const leading = before.length === 0 ? "" : before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n";
		const nextVal = before + `${leading}${calloutMd}${after.length === 0 || after.startsWith("\n") ? "" : "\n"}` + after;
		const nextCursor = before.length + leading.length + calloutMd.length;
		setCalloutPickerOpen(false);
		commitEditedText(nextVal, nextCursor, nextCursor, "toolbar");
		if (viewMode === "rendered") setViewMode("edit");
		restoreCursor(nextCursor, nextCursor);
	}, [
		cursorRange,
		value,
		commitEditedText,
		viewMode,
		setViewMode,
		restoreCursor
	]);
	const handleInsertTemplate = (0, import_react.useCallback)((tpl) => {
		setTemplatesOpen(false);
		if (onApplyTemplate) {
			onApplyTemplate(tpl);
			return;
		}
		const { start, end } = getSelectionBounds();
		const isBlank = value.trim().length === 0;
		const nextVal = isBlank ? tpl.body : `${value.slice(0, start)}${start > 0 && value[start - 1] !== "\n" ? "\n\n" : ""}${tpl.body}${value.slice(end)}`;
		const nextCursor = isBlank ? tpl.body.length : start + (start > 0 && value[start - 1] !== "\n" ? 2 : 0) + tpl.body.length;
		commitEditedText(nextVal, nextCursor, nextCursor, "toolbar");
		if (viewMode === "rendered") setViewMode("edit");
		restoreCursor(nextCursor, nextCursor);
	}, [
		onApplyTemplate,
		getSelectionBounds,
		value,
		commitEditedText,
		viewMode,
		setViewMode,
		restoreCursor
	]);
	const handleCommitSlash = (0, import_react.useCallback)((cmd) => {
		if (!slashTrigger) return;
		if (cmd.id === "table") {
			const cleaned = value.slice(0, slashTrigger.startIdx) + value.slice(slashTrigger.endIdx);
			setSlashTrigger(null);
			commitEditedText(cleaned, slashTrigger.startIdx, slashTrigger.startIdx, "toolbar");
			setCursorRange({
				start: slashTrigger.startIdx,
				end: slashTrigger.startIdx
			});
			setDetectedTable(null);
			setTableBuilderOpen(true);
			return;
		}
		if (cmd.kind === "wikilink") {
			const res = applySlashCommandInsertion(value, slashTrigger, cmd);
			setSlashTrigger(null);
			commitEditedText(res.nextValue, res.nextCursor, res.nextCursor, "toolbar");
			setAutoTrigger({
				kind: "wikilink",
				startIdx: slashTrigger.startIdx,
				endIdx: res.nextCursor,
				query: ""
			});
			restoreCursor(res.nextCursor, res.nextCursor);
			return;
		}
		if (cmd.kind === "template" && cmd.templateId) {
			const tpl = CLINICAL_NOTE_TEMPLATES.find((t) => t.id === cmd.templateId);
			const remainder = value.slice(0, slashTrigger.startIdx) + value.slice(slashTrigger.endIdx);
			if (tpl && !remainder.trim() && onApplyTemplate) {
				setSlashTrigger(null);
				onApplyTemplate(tpl);
				return;
			}
		}
		const res = applySlashCommandInsertion(value, slashTrigger, cmd);
		setSlashTrigger(null);
		commitEditedText(res.nextValue, res.nextCursor, res.nextCursor, "toolbar");
		restoreCursor(res.nextCursor, res.nextCursor);
	}, [
		slashTrigger,
		value,
		commitEditedText,
		restoreCursor,
		onApplyTemplate
	]);
	const handleCommitWikilink = (0, import_react.useCallback)((targetTitle) => {
		if (!autoTrigger) return;
		const replacement = `[[${targetTitle}]]`;
		const nextVal = value.slice(0, autoTrigger.startIdx) + replacement + value.slice(autoTrigger.endIdx);
		const cursor = autoTrigger.startIdx + replacement.length;
		setAutoTrigger(null);
		commitEditedText(nextVal, cursor, cursor, "toolbar");
		restoreCursor(cursor, cursor);
	}, [
		autoTrigger,
		value,
		commitEditedText,
		restoreCursor
	]);
	const handleTextareaChange = (nextVal, selStart, selEnd) => {
		const start = selStart ?? nextVal.length;
		const end = selEnd ?? start;
		setCursorRange({
			start,
			end
		});
		commitEditedText(nextVal, start, end, "typing");
		if (selStart !== null) {
			const nextAuto = detectEditorAutocompleteTrigger(nextVal, selStart);
			setAutoTrigger(nextAuto);
			setSlashTrigger(nextAuto ? null : detectSlashCommandTrigger(nextVal, selStart));
		} else {
			setAutoTrigger(null);
			setSlashTrigger(null);
		}
	};
	const handleTextareaScroll = () => {
		if (viewMode !== "split" || syncingScrollRef.current) return;
		const ta = textareaRef.current;
		const pv = previewScrollRef.current;
		if (!ta || !pv) return;
		const maxTa = ta.scrollHeight - ta.clientHeight;
		const maxPv = pv.scrollHeight - pv.clientHeight;
		if (maxTa <= 0 || maxPv <= 0) return;
		const ratio = ta.scrollTop / maxTa;
		syncingScrollRef.current = true;
		pv.scrollTop = ratio * maxPv;
		window.requestAnimationFrame(() => {
			syncingScrollRef.current = false;
		});
	};
	const preventBlur = (e) => {
		e.preventDefault();
	};
	const resolvedRenderVariant = renderVariant ?? (density === "floating" ? "compact" : "note");
	const isCompactDensity = density === "floating" || density === "compact";
	const btnCls = (active = false) => `relative ${density === "floating" ? "min-h-[30px] min-w-[30px] px-1.5 sm:min-h-[34px] sm:min-w-[34px] sm:px-2" : "min-h-[34px] min-w-[34px] px-2"} inline-flex items-center justify-center rounded-lg border transition-colors shrink-0 touch-manipulation before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 disabled:opacity-35 disabled:pointer-events-none ${active ? "border-[var(--vade-accent-border)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black font-semibold" : "border-transparent text-[var(--vade-ink)] eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900"}`;
	const chipBtnCls = (active = false) => `relative ${density === "floating" ? "min-h-[30px] px-2 sm:min-h-[34px] sm:px-2.5" : "min-h-[34px] px-2.5"} inline-flex items-center gap-1 rounded-lg border text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors touch-manipulation before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 ${active ? "border-[var(--vade-accent-border)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black font-semibold" : "border-[var(--vade-border)] eink:border-black eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-[var(--vade-ink)] eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]"}`;
	const divider = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		"aria-hidden": "true",
		className: "h-4 w-px bg-[var(--vade-border)] eink:bg-black/40 eink-dark:bg-white/40 mx-0.5 shrink-0"
	});
	const renderedPreviewNode = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		ref: previewScrollRef,
		"data-testid": `${testIdPrefix}-rendered-pane`,
		className: `${viewMode === "split" ? density === "floating" ? "max-h-[115px] min-h-[64px] overflow-y-auto overscroll-contain" : "max-h-[240px] md:max-h-[420px] min-h-[110px] overflow-y-auto overscroll-contain" : density === "floating" ? "max-h-[195px] min-h-[76px] overflow-y-auto overscroll-contain" : "min-h-[100px] max-h-[440px] overflow-y-auto overscroll-contain"} rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black p-2.5 sm:p-3`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoteStyledCanvas, {
			appearance: effectiveAppearance,
			compact: isCompactDensity,
			headerLabel: noteTitle,
			headerMeta: noteMetaLabel,
			children: value.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownRichText, {
				text: value,
				variant: resolvedRenderVariant,
				clozeMode,
				displayTheme,
				noteMediaList,
				isEinkMode: displayTheme === "eink" || displayTheme === "eink-dark",
				wikilinkExists: (target) => notesForWikilinks.some((n) => n.title.trim().toLowerCase() === target.trim().toLowerCase()),
				onToggleTaskLine: (lineIndex) => {
					const toggled = toggleMarkdownChecklistLine(value, lineIndex);
					if (toggled !== value) commitEditedText(toggled, cursorRange.start, cursorRange.end, "toolbar");
				},
				onResizeTable: (tableIdx, nextCols, nextRows) => {
					const updated = updateNthMarkdownTableSizing(value, tableIdx, nextCols, nextRows);
					if (updated !== value) commitEditedText(updated, cursorRange.start, cursorRange.end, "toolbar");
				},
				onWikilinkClick,
				onBookCitationClick
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs italic text-[var(--vade-ink-muted)] eink:text-neutral-700 eink-dark:text-neutral-400",
				children: "Nothing written yet — switch to Edit or Split to compose with Markdown, callouts, tables, and math."
			})
		})
	});
	const editorTextareaNode = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative min-w-0",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
				id: textareaId,
				ref: textareaRef,
				dir: "auto",
				...PROSE_IME_PROPS,
				rows: rows ?? (density === "floating" ? viewMode === "split" ? 2 : value.includes("\n") ? 4 : 3 : density === "compact" ? value.includes("\n") ? 4 : 3 : 12),
				value,
				placeholder,
				"aria-label": ariaLabel,
				"data-testid": textareaTestId ?? `${testIdPrefix}-textarea`,
				onChange: (e) => handleTextareaChange(e.target.value, e.target.selectionStart, e.target.selectionEnd),
				onSelect: (e) => {
					setCursorRange({
						start: e.currentTarget.selectionStart ?? 0,
						end: e.currentTarget.selectionEnd ?? 0
					});
				},
				onScroll: handleTextareaScroll,
				onKeyDown: (e) => {
					if (autoTrigger?.kind === "wikilink" && wikilinkOptions.length > 0) {
						if (e.key === "ArrowDown") {
							e.preventDefault();
							setAutoIdx((i) => (i + 1) % wikilinkOptions.length);
							return;
						}
						if (e.key === "ArrowUp") {
							e.preventDefault();
							setAutoIdx((i) => (i - 1 + wikilinkOptions.length) % wikilinkOptions.length);
							return;
						}
						if (e.key === "Enter" || e.key === "Tab") {
							e.preventDefault();
							const chosen = wikilinkOptions[autoIdx] ?? wikilinkOptions[0];
							if (chosen) handleCommitWikilink(chosen.title);
							return;
						}
						if (e.key === "Escape") {
							e.preventDefault();
							setAutoTrigger(null);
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
							if (chosen) handleCommitSlash(chosen);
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
						if (k === "enter" && onSubmitShortcut) {
							e.preventDefault();
							onSubmitShortcut();
							return;
						}
						if (k === "z") {
							e.preventDefault();
							if (e.shiftKey) handleRedo();
							else handleUndo();
							return;
						}
						if (k === "y") {
							e.preventDefault();
							handleRedo();
							return;
						}
						if (k === "b") {
							e.preventDefault();
							handleFormat("bold");
							return;
						}
						if (k === "i") {
							e.preventDefault();
							handleFormat("italic");
							return;
						}
						if (k === "h" && e.shiftKey) {
							e.preventDefault();
							handleFormat("highlight");
							return;
						}
					}
				},
				onKeyUp: (e) => {
					if ((autoTrigger || slashTrigger) && [
						"ArrowDown",
						"ArrowUp",
						"Enter",
						"Tab",
						"Escape"
					].includes(e.key)) return;
					const pos = e.currentTarget.selectionStart ?? e.currentTarget.value.length;
					setCursorRange({
						start: pos,
						end: e.currentTarget.selectionEnd ?? pos
					});
					const nextAuto = detectEditorAutocompleteTrigger(e.currentTarget.value, pos);
					setAutoTrigger(nextAuto);
					setSlashTrigger(nextAuto ? null : detectSlashCommandTrigger(e.currentTarget.value, pos));
				},
				onBlur: () => {
					onBlurSave?.(value);
					window.setTimeout(() => {
						setSlashTrigger(null);
						setAutoTrigger(null);
					}, 160);
				},
				className: `w-full rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black px-3 py-2 text-[var(--vade-ink)] eink:text-black eink-dark:text-white placeholder:text-[var(--vade-ink-muted)] eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-[var(--vade-accent-ring)] resize-y ${density === "floating" ? "text-xs leading-relaxed min-h-[64px]" : "text-sm leading-relaxed min-h-[96px]"} ${effectiveAppearance.fontPreset === "mono" ? "[font-family:var(--font-mono)]" : ""}`
			}),
			autoTrigger?.kind === "wikilink" && wikilinkOptions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				role: "listbox",
				"aria-label": "Link existing note",
				"data-testid": `${testIdPrefix}-wikilink-menu`,
				className: "mt-1 rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-lg divide-y divide-[var(--vade-border-subtle)] max-h-40 overflow-y-auto",
				children: wikilinkOptions.map((n, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					role: "option",
					"aria-selected": idx === autoIdx,
					onMouseDown: (e) => {
						e.preventDefault();
						handleCommitWikilink(n.title);
					},
					className: `w-full px-3 py-2 text-left text-xs truncate ${idx === autoIdx ? "bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black font-semibold" : "text-[var(--vade-ink)] eink:text-black eink-dark:text-white"}`,
					children: n.title || "Untitled Note"
				}, n.id))
			}),
			!autoTrigger && slashTrigger && slashOptions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				role: "listbox",
				"aria-label": "Slash commands",
				"data-testid": `${testIdPrefix}-slash-menu`,
				className: "mt-1 rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-lg divide-y divide-[var(--vade-border-subtle)] max-h-44 overflow-y-auto",
				children: slashOptions.map((cmd, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					role: "option",
					"aria-selected": idx === slashIdx,
					onMouseDown: (e) => {
						e.preventDefault();
						handleCommitSlash(cmd);
					},
					className: `w-full px-3 py-2 flex items-center justify-between gap-2 text-left text-xs ${idx === slashIdx ? "bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black font-semibold" : "text-[var(--vade-ink)] eink:text-black eink-dark:text-white"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "truncate font-medium",
						children: cmd.label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-mono-num text-[11px] opacity-70 shrink-0",
						children: cmd.sublabel
					})]
				}, cmd.id))
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `space-y-1.5 min-w-0 ${className}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-1 min-w-0",
				children: [!hideViewModeTabs && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: "tablist",
					"aria-label": "Editor view mode",
					className: "vade-segmented-track inline-flex items-center gap-0.5 shrink-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							role: "tab",
							"aria-selected": viewMode === "edit",
							"data-testid": `${testIdPrefix}-mode-edit`,
							onClick: () => setViewMode("edit"),
							className: `min-h-[28px] sm:min-h-[30px] px-2 sm:px-2.5 rounded-lg inline-flex items-center justify-center gap-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${viewMode === "edit" ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white hover:text-[var(--vade-ink)]"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {
								className: "hidden min-[390px]:inline w-3 h-3 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Edit" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							role: "tab",
							"aria-selected": viewMode === "split",
							"data-testid": `${testIdPrefix}-mode-split`,
							onClick: () => setViewMode("split"),
							className: `min-h-[28px] sm:min-h-[30px] px-2 sm:px-2.5 rounded-lg inline-flex items-center justify-center gap-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${viewMode === "split" ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white hover:text-[var(--vade-ink)]"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Columns2, {
								className: "hidden min-[390px]:inline w-3 h-3 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Split" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							role: "tab",
							"aria-selected": viewMode === "rendered",
							"data-testid": `${testIdPrefix}-mode-rendered`,
							onClick: () => setViewMode("rendered"),
							className: `min-h-[28px] sm:min-h-[30px] px-2 sm:px-2.5 rounded-lg inline-flex items-center justify-center gap-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${viewMode === "rendered" ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white hover:text-[var(--vade-ink)]"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
								className: "hidden min-[390px]:inline w-3 h-3 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Rendered" })]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-0.5 sm:gap-1 shrink-0 ml-auto",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": `${testIdPrefix}-undo`,
							disabled: !canUndo,
							onMouseDown: preventBlur,
							onClick: handleUndo,
							"aria-label": "Undo edit",
							title: "Undo (Ctrl+Z)",
							className: btnCls(false),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Undo2, {
								className: "w-3.5 h-3.5 shrink-0",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": `${testIdPrefix}-redo`,
							disabled: !canRedo,
							onMouseDown: preventBlur,
							onClick: handleRedo,
							"aria-label": "Redo edit",
							title: "Redo (Ctrl+Shift+Z)",
							className: btnCls(false),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Redo2, {
								className: "w-3.5 h-3.5 shrink-0",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": `${testIdPrefix}-templates`,
							onMouseDown: preventBlur,
							onClick: () => setTemplatesOpen(true),
							"aria-label": "Clinical templates",
							title: "Insert Clinical Template",
							className: chipBtnCls(false),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutTemplate, {
								className: "w-3.5 h-3.5 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden sm:inline",
								children: "Templates"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": `${testIdPrefix}-appearance`,
							onMouseDown: preventBlur,
							onClick: () => setAppearanceOpen(true),
							"aria-label": "Typography and card style",
							title: "Typography, Spacing & Note Card Style",
							className: chipBtnCls(false),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Palette, {
								className: "w-3.5 h-3.5 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden sm:inline",
								children: "Style"
							})]
						})
					]
				})]
			}),
			viewMode !== "rendered" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				role: "toolbar",
				"aria-label": "Rich Markdown formatting tools",
				"data-testid": `${testIdPrefix}-toolbar`,
				className: "relative rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-nowrap items-center gap-1 px-1.5 py-1 overflow-x-auto overscroll-x-contain vade-no-scrollbar",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": `${testIdPrefix}-h1`,
							onMouseDown: preventBlur,
							onClick: () => handleFormat("h1"),
							"aria-label": "Heading 1",
							"aria-pressed": activeFormats.h1,
							title: "Heading 1",
							className: btnCls(activeFormats.h1),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heading1, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": `${testIdPrefix}-h2`,
							onMouseDown: preventBlur,
							onClick: () => handleFormat("h2"),
							"aria-label": "Heading 2",
							"aria-pressed": activeFormats.h2,
							title: "Heading 2",
							className: btnCls(activeFormats.h2),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heading2, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": `${testIdPrefix}-h3`,
							onMouseDown: preventBlur,
							onClick: () => handleFormat("h3"),
							"aria-label": "Heading 3",
							"aria-pressed": activeFormats.h3,
							title: "Heading 3",
							className: btnCls(activeFormats.h3),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heading3, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							})
						}),
						divider,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": `${testIdPrefix}-bold`,
							onMouseDown: preventBlur,
							onClick: () => handleFormat("bold"),
							"aria-label": "Bold",
							"aria-pressed": activeFormats.bold,
							title: "Bold (**text**)",
							className: btnCls(activeFormats.bold),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bold, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": `${testIdPrefix}-italic`,
							onMouseDown: preventBlur,
							onClick: () => handleFormat("italic"),
							"aria-label": "Italic",
							"aria-pressed": activeFormats.italic,
							title: "Italic (*text*)",
							className: btnCls(activeFormats.italic),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Italic, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": `${testIdPrefix}-strike`,
							onMouseDown: preventBlur,
							onClick: () => handleFormat("strike"),
							"aria-label": "Strikethrough",
							"aria-pressed": activeFormats.strike,
							title: "Strikethrough (~~text~~)",
							className: btnCls(activeFormats.strike),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Strikethrough, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": `${testIdPrefix}-highlight`,
							onMouseDown: preventBlur,
							onClick: () => handleFormat("highlight"),
							"aria-label": "Highlight text",
							"aria-pressed": activeFormats.highlight,
							title: "Highlight (==text==)",
							className: btnCls(activeFormats.highlight),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": `${testIdPrefix}-code`,
							onMouseDown: preventBlur,
							onClick: () => handleFormat("code"),
							"aria-label": "Code formatting",
							"aria-pressed": activeFormats.code,
							title: "Inline or block code",
							className: btnCls(activeFormats.code),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CodeXml, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": `${testIdPrefix}-math`,
							onMouseDown: preventBlur,
							onClick: () => handleFormat("math"),
							"aria-label": "Insert MathJax equation",
							"aria-pressed": activeFormats.math,
							title: "MathJax ($...$ / $$...$$)",
							className: btnCls(activeFormats.math),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sigma, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							})
						}),
						divider,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": `${testIdPrefix}-list`,
							onMouseDown: preventBlur,
							onClick: () => handleFormat("list"),
							"aria-label": "Bullet list",
							"aria-pressed": activeFormats.list,
							title: "Bullet list (- )",
							className: btnCls(activeFormats.list),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(List, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": `${testIdPrefix}-numbered`,
							onMouseDown: preventBlur,
							onClick: () => handleFormat("numbered_list"),
							"aria-label": "Numbered list",
							"aria-pressed": activeFormats.numbered_list,
							title: "Numbered list (1. )",
							className: btnCls(activeFormats.numbered_list),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListOrdered, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": `${testIdPrefix}-checklist`,
							onMouseDown: preventBlur,
							onClick: () => handleFormat("checklist"),
							"aria-label": "Checklist",
							"aria-pressed": activeFormats.checklist,
							title: "Checklist (- [ ])",
							className: btnCls(activeFormats.checklist),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListChecks, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							})
						}),
						divider,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": `${testIdPrefix}-callout`,
							onMouseDown: preventBlur,
							onClick: handleOpenCalloutPicker,
							"aria-label": "Color-coded callout picker",
							"aria-pressed": activeFormats.callout,
							title: "Color-Coded Callout Picker",
							className: chipBtnCls(activeFormats.callout),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquareQuote, {
								className: "w-3.5 h-3.5 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Callout" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": `${testIdPrefix}-table`,
							onMouseDown: preventBlur,
							onClick: handleOpenTableBuilder,
							"aria-label": "Interactive table builder",
							"aria-pressed": activeFormats.table,
							title: "Interactive Table Builder",
							className: chipBtnCls(activeFormats.table),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Table2, {
								className: "w-3.5 h-3.5 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Table" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": `${testIdPrefix}-blockquote`,
							onMouseDown: preventBlur,
							onClick: () => handleFormat("blockquote"),
							"aria-label": "Blockquote",
							"aria-pressed": activeFormats.blockquote,
							title: "Blockquote (>)",
							className: btnCls(activeFormats.blockquote),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Quote, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": `${testIdPrefix}-hr`,
							onMouseDown: preventBlur,
							onClick: () => handleFormat("hr"),
							"aria-label": "Horizontal divider",
							title: "Divider (---)",
							className: btnCls(false),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": `${testIdPrefix}-outdent`,
							onMouseDown: preventBlur,
							onClick: () => handleFormat("outdent"),
							"aria-label": "Decrease indentation",
							title: "Outdent line",
							className: btnCls(false),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListIndentDecrease, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": `${testIdPrefix}-indent`,
							onMouseDown: preventBlur,
							onClick: () => handleFormat("indent"),
							"aria-label": "Increase indentation",
							title: "Indent line",
							className: btnCls(false),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListIndentIncrease, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							})
						}),
						(onInsertWikilink || onInsertBookCitation || onInsertHighlight || onInsertMedia) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							divider,
							onInsertWikilink && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": `${testIdPrefix}-wikilink`,
								onMouseDown: preventBlur,
								onClick: onInsertWikilink,
								className: chipBtnCls(false),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link2, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "[[Link]]" })]
							}),
							onInsertBookCitation && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": `${testIdPrefix}-cite-book`,
								onMouseDown: preventBlur,
								onClick: onInsertBookCitation,
								className: chipBtnCls(false),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cite" })]
							}),
							onInsertHighlight && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": `${testIdPrefix}-pull-highlight`,
								onMouseDown: preventBlur,
								onClick: onInsertHighlight,
								className: chipBtnCls(false),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Highlighter, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Highlight" })]
							}),
							onInsertMedia && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": `${testIdPrefix}-media`,
								onMouseDown: preventBlur,
								onClick: onInsertMedia,
								className: chipBtnCls(false),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Paperclip, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Media" })]
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": `${testIdPrefix}-more-tools`,
							onMouseDown: preventBlur,
							onClick: () => setMoreToolsOpen(true),
							"aria-label": "More formatting & slash commands",
							title: "All formatting tools & templates",
							className: btnCls(false),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ellipsis, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							})
						})
					]
				})
			}),
			viewMode === "rendered" ? renderedPreviewNode : viewMode === "split" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: density === "full" ? "grid grid-cols-1 md:grid-cols-2 gap-3 items-start" : "flex flex-col gap-2",
				children: [editorTextareaNode, renderedPreviewNode]
			}) : editorTextareaNode,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBuilderPopover, {
				open: tableBuilderOpen,
				initialDraft: detectedTable?.draft ?? null,
				isEditingExisting: Boolean(detectedTable),
				onClose: () => {
					setTableBuilderOpen(false);
					setDetectedTable(null);
				},
				onConfirm: handleConfirmTableBuilder
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalloutPickerPopover, {
				open: calloutPickerOpen,
				initialBody: calloutInitialBody,
				onClose: () => setCalloutPickerOpen(false),
				onInsert: handleInsertCallout
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoteAppearancePopover, {
				open: appearanceOpen,
				appearance: effectiveAppearance,
				hasPerNoteOverride: Boolean(onAppearanceChange ? noteAppearance : localAppearance),
				onChange: (next) => {
					if (onAppearanceChange) onAppearanceChange(next);
					else setLocalAppearance(next);
				},
				onSaveAsWorkspaceDefault: (next) => {
					const saved = saveWorkspaceNoteAppearance(next);
					setWorkspaceDefaultAppearance(saved);
				},
				onResetToDefault: () => {
					if (onResetAppearance) onResetAppearance();
					else setLocalAppearance(null);
				},
				onClose: () => setAppearanceOpen(false)
			}),
			templatesOpen && typeof document !== "undefined" && (0, import_react_dom.createPortal)(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				role: "dialog",
				"aria-modal": "true",
				"aria-label": "Clinical Note Templates",
				"data-testid": `${testIdPrefix}-templates-modal`,
				onClick: (e) => {
					e.stopPropagation();
					if (e.target === e.currentTarget) setTemplatesOpen(false);
				},
				onPointerDown: (e) => e.stopPropagation(),
				style: bottomInset > 0 ? { paddingBottom: `${bottomInset}px` } : void 0,
				className: "fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs px-0 sm:px-4 pt-[calc(0.5rem+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))] overscroll-none",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					onClick: (e) => e.stopPropagation(),
					className: "w-full sm:max-w-md vade-vv-modal-max-h sm:max-h-[80dvh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-4 py-3 border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutTemplate, {
								className: "w-4 h-4 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-display text-sm sm:text-base font-semibold text-[var(--vade-ink)] eink:text-black eink-dark:text-white",
								children: "Clinical Templates"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setTemplatesOpen(false),
							"aria-label": "Close templates",
							className: "vade-icon-btn",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "p-3 divide-y divide-[var(--vade-border-subtle)] eink:divide-black/30 eink-dark:divide-white/30 overflow-y-auto overscroll-contain",
						children: CLINICAL_NOTE_TEMPLATES.map((tpl) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": `${testIdPrefix}-template-${tpl.id}`,
							onClick: () => handleInsertTemplate(tpl),
							className: "w-full px-3 py-3 text-left hover:bg-[var(--vade-surface-hover)] rounded-xl transition-colors",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold text-[var(--vade-ink)] eink:text-black eink-dark:text-white",
								children: tpl.label
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-0.5 text-[11px] text-[var(--vade-ink-muted)] eink:text-neutral-700 eink-dark:text-neutral-300",
								children: tpl.shortDesc
							})]
						}, tpl.id))
					})]
				})
			}), document.body),
			moreToolsOpen && typeof document !== "undefined" && (0, import_react_dom.createPortal)(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				role: "dialog",
				"aria-modal": "true",
				"aria-label": "Formatting & Insertion Tools",
				onClick: (e) => {
					e.stopPropagation();
					if (e.target === e.currentTarget) setMoreToolsOpen(false);
				},
				onPointerDown: (e) => e.stopPropagation(),
				style: bottomInset > 0 ? { paddingBottom: `${bottomInset}px` } : void 0,
				className: "fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs px-0 sm:px-4 pt-[calc(0.5rem+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))] overscroll-none",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					onClick: (e) => e.stopPropagation(),
					className: "w-full sm:max-w-md vade-vv-modal-max-h sm:max-h-[80dvh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-4 py-3 border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-display text-sm sm:text-base font-semibold text-[var(--vade-ink)] eink:text-black eink-dark:text-white",
							children: "Note Curation Tools"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setMoreToolsOpen(false),
							"aria-label": "Close tools menu",
							className: "vade-icon-btn",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-4 grid grid-cols-2 gap-2 overflow-y-auto overscroll-contain",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setMoreToolsOpen(false);
									handleOpenCalloutPicker();
								},
								className: "vade-btn-secondary justify-start text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquareQuote, { className: "w-3.5 h-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Callout Picker" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setMoreToolsOpen(false);
									handleOpenTableBuilder();
								},
								className: "vade-btn-secondary justify-start text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Table2, { className: "w-3.5 h-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Table Builder" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setMoreToolsOpen(false);
									setTemplatesOpen(true);
								},
								className: "vade-btn-secondary justify-start text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutTemplate, { className: "w-3.5 h-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Templates" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setMoreToolsOpen(false);
									setAppearanceOpen(true);
								},
								className: "vade-btn-secondary justify-start text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Palette, { className: "w-3.5 h-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Typography & Style" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setMoreToolsOpen(false);
									handleFormat("highlight");
								},
								className: "vade-btn-secondary justify-start text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "==Highlight==" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setMoreToolsOpen(false);
									handleFormat("math");
								},
								className: "vade-btn-secondary justify-start text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sigma, { className: "w-3.5 h-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Math Formula" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setMoreToolsOpen(false);
									handleFormat("code");
								},
								className: "vade-btn-secondary justify-start text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CodeXml, { className: "w-3.5 h-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Code Block" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setMoreToolsOpen(false);
									handleFormat("hr");
								},
								className: "vade-btn-secondary justify-start text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { className: "w-3.5 h-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Divider ---" })]
							})
						]
					})]
				})
			}), document.body)
		]
	});
};
export { UnifiedMarkdownEditor as t };
