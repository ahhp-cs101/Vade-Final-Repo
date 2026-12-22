import { r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { i as require_react, t as require_jsx_runtime } from "./react-vendor-EPqYEHRJ.js";
import { B as Plus, Ct as Highlighter, En as ArrowUpRight, G as Pencil, Ht as Eye, Y as Palette, Z as NotebookPen, bn as BookOpen, en as Columns2, gn as CalendarDays, pn as ChevronDown, r as X, yt as Layers } from "./ui-vendor-CY2dek4P.js";
import { _ as resolveNoteLinkGraph, a as createVaultEntityId, f as formatTextbookCitationMarkdown, g as normalizeNoteTitleKey, h as mergeTagsWithInlineContent } from "./studyNotesVault-hZbDwfho.js";
import { a as applyTemplateToNoteContent, c as MarkdownRichText, r as CLINICAL_NOTE_TEMPLATES, t as NoteStyledCanvas } from "./NoteStyledCanvas-CrjiCPN5.js";
import { t as distillChapterToStudyNote } from "./chapterDistiller-5NW1UWgj.js";
import { c as findTopicForPage } from "./topicEngine-DOO-oYna.js";
import { d as loadWorkspaceNoteAppearance, m as saveWorkspaceNoteAppearance, p as resolveEffectiveNoteAppearance } from "./noteAppearance-B46F5IEj.js";
import { h as toggleMarkdownChecklistLine } from "./markdownEngine-V6dI1S59.js";
import { t as useBackHandler } from "./backNavigation-Dy65qZnq.js";
import { n as useScrollLock } from "./scrollLock-DQ9Cnjho.js";
import { n as useKeyboardViewport, t as PROSE_IME_PROPS } from "./keyboardViewport-CfAlrmqE.js";
import { t as UnifiedMarkdownEditor } from "./UnifiedMarkdownEditor-BfbfmftQ.js";
import { t as NoteAppearancePopover } from "./NoteAppearancePopover-DqMCCPyb.js";
// src/components/reader/ReaderStudyNoteDrawer.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var ReaderStudyNoteDrawer = import_react.memo(({ open, book, currentPage, currentTopicId, currentTopicTitle, selectionText, displayTheme, notes, notebooks, annotations = [], noteMediaMeta = [], activeNoteId, onSelectNoteId, onSaveNoteImmediate, onScheduleNoteAutosave, onOpenOrCreateDailyNote, onOpenBookCitation, onOpenNoteInTab, onFlashNotice, onClose, openEditRequestNonce = 0 }) => {
	const { layoutWidth, bottomInset, isKeyboardOpen } = useKeyboardViewport();
	const isDesktopSplit = layoutWidth >= 1024;
	useScrollLock(open && !isDesktopSplit);
	useBackHandler(() => {
		if (open) {
			onClose();
			return true;
		}
		return false;
	}, open, { dismissOnEscape: true });
	const [mode, setMode] = (0, import_react.useState)("read");
	const [showTemplates, setShowTemplates] = (0, import_react.useState)(false);
	const [readAppearanceOpen, setReadAppearanceOpen] = (0, import_react.useState)(false);
	const [workspaceDefaultAppearance, setWorkspaceDefaultAppearance] = (0, import_react.useState)(() => loadWorkspaceNoteAppearance());
	const titleInputRef = (0, import_react.useRef)(null);
	const textareaRef = (0, import_react.useRef)(null);
	const templateMenuRef = (0, import_react.useRef)(null);
	const templateDropdownRef = (0, import_react.useRef)(null);
	const sortedNotes = (0, import_react.useMemo)(() => {
		return [...notes].sort((a, b) => {
			if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
			const aCitesBook = a.bookCitations.some((c) => c.bookId === book.id);
			if (aCitesBook !== b.bookCitations.some((c) => c.bookId === book.id)) return aCitesBook ? -1 : 1;
			return b.updatedAt - a.updatedAt;
		});
	}, [notes, book.id]);
	const activeNote = (0, import_react.useMemo)(() => {
		if (activeNoteId) {
			const hit = notes.find((n) => n.id === activeNoteId);
			if (hit) return hit;
		}
		return sortedNotes[0] ?? null;
	}, [
		activeNoteId,
		notes,
		sortedNotes
	]);
	const notebooksById = (0, import_react.useMemo)(() => new Map(notebooks.map((nb) => [nb.id, nb])), [notebooks]);
	const linkGraph = (0, import_react.useMemo)(() => resolveNoteLinkGraph(notes), [notes]);
	const effectiveAppearance = (0, import_react.useMemo)(() => resolveEffectiveNoteAppearance(activeNote?.appearance, workspaceDefaultAppearance), [activeNote?.appearance, workspaceDefaultAppearance]);
	(0, import_react.useEffect)(() => {
		if (!open) {
			setShowTemplates(false);
			setReadAppearanceOpen(false);
		}
	}, [open]);
	const prevEditRequestNonceRef = (0, import_react.useRef)(openEditRequestNonce);
	(0, import_react.useEffect)(() => {
		if (open && openEditRequestNonce > 0 && openEditRequestNonce !== prevEditRequestNonceRef.current) {
			prevEditRequestNonceRef.current = openEditRequestNonce;
			setMode(isDesktopSplit ? "split" : "edit");
			window.setTimeout(() => {
				const el = textareaRef.current;
				if (el) {
					el.focus();
					el.setSelectionRange(el.value.length, el.value.length);
					el.scrollTop = el.scrollHeight;
				}
			}, 60);
		} else prevEditRequestNonceRef.current = openEditRequestNonce;
	}, [
		open,
		openEditRequestNonce,
		isDesktopSplit
	]);
	(0, import_react.useEffect)(() => {
		if (!showTemplates) return;
		const onPointerDown = (e) => {
			const target = e.target;
			if (templateMenuRef.current && target && !templateMenuRef.current.contains(target) && !templateDropdownRef.current?.contains(target)) setShowTemplates(false);
		};
		const onKey = (e) => {
			if (e.key === "Escape") setShowTemplates(false);
		};
		window.addEventListener("pointerdown", onPointerDown);
		window.addEventListener("keydown", onKey);
		return () => {
			window.removeEventListener("pointerdown", onPointerDown);
			window.removeEventListener("keydown", onKey);
		};
	}, [showTemplates]);
	const updateActiveNote = (0, import_react.useCallback)((patch, immediate = false) => {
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
	}, [
		activeNote,
		onSaveNoteImmediate,
		onScheduleNoteAutosave
	]);
	const createNewNote = (0, import_react.useCallback)((overrides) => {
		const now = Date.now();
		const initialContent = overrides?.content ?? "";
		const created = {
			id: createVaultEntityId("note"),
			title: overrides?.title?.trim() || (currentTopicTitle ? `${currentTopicTitle} Notes` : `${book.title} Notes`),
			content: initialContent,
			tags: mergeTagsWithInlineContent(overrides?.tags ?? [], initialContent),
			bookCitations: [],
			pinned: false,
			createdAt: now,
			updatedAt: now
		};
		onSaveNoteImmediate(created);
		onSelectNoteId(created.id);
		setMode("edit");
		setShowTemplates(false);
		window.setTimeout(() => {
			if (!overrides?.title && titleInputRef.current) {
				titleInputRef.current.focus();
				titleInputRef.current.select();
			} else textareaRef.current?.focus();
		}, 40);
		return created;
	}, [
		book.title,
		currentTopicTitle,
		onSaveNoteImmediate,
		onSelectNoteId
	]);
	const handleOpenDaily = () => {
		const daily = onOpenOrCreateDailyNote();
		onSelectNoteId(daily.id);
		setMode(daily.content.trim() ? "read" : "edit");
		onFlashNotice?.(`Daily Note (${daily.dailyDateIso ?? "today"})`);
	};
	const handleApplyTemplate = (tpl) => {
		setShowTemplates(false);
		if (!activeNote || activeNote.content.trim().length > 0) {
			createNewNote({
				title: tpl.defaultTitle,
				content: tpl.body,
				tags: tpl.defaultTags
			});
			onFlashNotice?.(`New note from ${tpl.label}`);
			return;
		}
		const applied = applyTemplateToNoteContent(activeNote.title, activeNote.content, activeNote.tags, tpl);
		updateActiveNote({
			title: applied.nextTitle,
			content: applied.nextContent,
			tags: applied.nextTags
		}, true);
		setMode("edit");
		window.setTimeout(() => textareaRef.current?.focus(), 30);
	};
	const handleCiteOrAppendSelection = (includeSelection) => {
		const citationRecord = {
			id: createVaultEntityId("cit"),
			bookId: book.id,
			bookTitle: book.title,
			pageNumber: currentPage,
			topicId: currentTopicId,
			topicTitle: currentTopicTitle
		};
		const citationMarkdown = formatTextbookCitationMarkdown(citationRecord);
		const trimmedSel = includeSelection ? (selectionText ?? "").trim() : "";
		const snippet = trimmedSel ? `> ${trimmedSel.replace(/\r?\n/g, "\n> ")}\n${citationMarkdown}` : citationMarkdown;
		const targetNote = activeNote ?? createNewNote({
			title: currentTopicTitle || `${book.title} Notes`,
			content: ""
		});
		const nextCitations = targetNote.bookCitations.some((c) => c.bookId === book.id && c.pageNumber === currentPage) ? targetNote.bookCitations : [...targetNote.bookCitations, citationRecord];
		const nextContent = targetNote.content.trim() ? `${targetNote.content.trimEnd()}\n\n${snippet}` : snippet;
		const updated = {
			...targetNote,
			content: nextContent,
			bookCitations: nextCitations,
			tags: mergeTagsWithInlineContent(targetNote.tags, nextContent),
			updatedAt: Date.now()
		};
		onSaveNoteImmediate(updated);
		onSelectNoteId(updated.id);
		onFlashNotice?.(trimmedSel ? `Appended passage & p. ${currentPage} citation to "${updated.title}"` : `Cited p. ${currentPage} in "${updated.title}"`);
	};
	const handleDistillChapter = () => {
		if (activeNote) onSaveNoteImmediate(activeNote);
		const resolvedTopic = (currentTopicId ? book.topics.find((t) => t.id === currentTopicId) : null) ?? findTopicForPage(book.topics, currentPage) ?? null;
		const res = distillChapterToStudyNote({
			book,
			topic: resolvedTopic,
			annotations
		});
		onSaveNoteImmediate(res.note);
		onSelectNoteId(res.note.id);
		setMode("read");
		const annotationTotal = res.stats.highlightCount + res.stats.underlineCount + res.stats.noteCount;
		const details = [`${annotationTotal} highlight${annotationTotal === 1 ? "" : "s"}`, ...res.stats.bookmarkCount > 0 ? [`${res.stats.bookmarkCount} protocol${res.stats.bookmarkCount === 1 ? "" : "s"}`] : []].join(" & ");
		onFlashNotice?.(`Distilled ${details} into "${res.note.title}"`);
	};
	if (!open) return null;
	const resolveEmbedNote = (target) => {
		const hit = linkGraph.byNormalizedTitle.get(normalizeNoteTitleKey(target));
		if (!hit || hit.id === activeNote?.id) return null;
		return {
			title: hit.title,
			content: hit.content
		};
	};
	const activeNotebook = activeNote?.notebookId ? notebooksById.get(activeNote.notebookId) : void 0;
	const drawerSurface = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
		"aria-label": "Quick Study Note Drawer",
		"data-testid": "reader-study-note-drawer",
		onClick: (e) => e.stopPropagation(),
		className: isDesktopSplit ? "relative z-40 w-[390px] xl:w-[440px] shrink-0 h-full bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border-l border-[var(--vade-border)] eink:border-l-[1.5px] eink:border-black eink-dark:border-l-[1.5px] eink-dark:border-white flex flex-col overflow-hidden" : "w-full max-w-md h-full rounded-l-2xl overflow-hidden bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border-l border-[var(--vade-border)] eink:border-l-[1.5px] eink:border-black eink-dark:border-l-[1.5px] eink-dark:border-white flex flex-col vade-drawer-right",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pt-safe border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white shrink-0",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative px-4 py-3 flex items-center justify-between gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
										className: "w-4 h-4 shrink-0 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "font-display text-sm sm:text-base font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate",
										children: "Quick Study Notes"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-0.5 text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
									children: [
										book.title,
										" · p. ",
										currentPage,
										currentTopicTitle ? ` · ${currentTopicTitle}` : ""
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1 shrink-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"data-testid": "drawer-daily-note-btn",
										onClick: handleOpenDaily,
										title: "Open Today's Daily Note",
										"aria-label": "Open Today's Daily Note",
										className: "vade-icon-btn",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, { className: "w-4 h-4" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										ref: templateMenuRef,
										className: "relative",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											"data-testid": "drawer-template-menu-btn",
											onClick: () => setShowTemplates((v) => !v),
											title: "Clinical Templates",
											"aria-label": "Create note from clinical template",
											"aria-expanded": showTemplates,
											"aria-haspopup": "menu",
											className: "vade-icon-btn",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "w-4 h-4" })
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"data-testid": "drawer-new-note-btn",
										onClick: () => createNewNote(),
										title: "New Study Note",
										"aria-label": "Create new study note",
										className: "vade-icon-btn",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4" })
									}),
									activeNote && onOpenNoteInTab && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"data-testid": "drawer-open-in-notebook-btn",
										onClick: () => {
											onSaveNoteImmediate(activeNote);
											onOpenNoteInTab(activeNote.id);
										},
										title: "Open full view in Notebook tab",
										"aria-label": "Open note in Notebook tab",
										className: "vade-icon-btn",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "w-4 h-4" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"data-testid": "drawer-close-btn",
										onClick: () => {
											if (activeNote) onSaveNoteImmediate(activeNote);
											onClose();
										},
										"aria-label": "Close Quick Study Notes",
										className: "vade-icon-btn",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
									})
								]
							}),
							showTemplates && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								ref: templateDropdownRef,
								role: "menu",
								"aria-label": "Clinical note templates",
								className: "absolute right-3 top-full mt-1 z-50 w-[min(15rem,calc(100%-1.5rem))] rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-xl py-1 overflow-hidden",
								children: CLINICAL_NOTE_TEMPLATES.map((tpl) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									role: "menuitem",
									onClick: () => handleApplyTemplate(tpl),
									className: "w-full px-3 py-2 text-left hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate",
										children: tpl.label
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 leading-snug break-words",
										children: tpl.shortDesc
									})]
								}, tpl.id))
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-4 pb-2.5 flex flex-col sm:flex-row sm:items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							"aria-label": "Active study note",
							"data-testid": "drawer-note-select",
							value: activeNote?.id ?? "",
							onChange: (e) => {
								if (activeNote) onSaveNoteImmediate(activeNote);
								onSelectNoteId(e.target.value);
								setMode("read");
							},
							className: "w-full sm:flex-1 sm:min-w-[160px] min-h-[38px] px-2.5 rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black text-xs font-medium text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white",
							children: sortedNotes.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "No study notes yet"
							}) : sortedNotes.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: n.id,
								children: [n.pinned ? "★ " : "", n.title || "Untitled Note"]
							}, n.id))
						}), activeNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							role: "tablist",
							"aria-label": "Drawer note view mode",
							className: "vade-segmented-track w-full sm:w-auto grid sm:inline-grid grid-cols-3 gap-0.5 shrink-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									role: "tab",
									"aria-selected": mode === "read",
									"data-testid": "drawer-mode-read",
									onClick: () => {
										onSaveNoteImmediate(activeNote);
										setMode("read");
									},
									className: `w-full min-h-[34px] sm:min-h-[32px] min-w-0 px-2.5 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-semibold whitespace-nowrap overflow-hidden transition-colors ${mode === "read" ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Read" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									role: "tab",
									"aria-selected": mode === "split",
									"data-testid": "drawer-mode-split",
									onClick: () => setMode("split"),
									className: `w-full min-h-[34px] sm:min-h-[32px] min-w-0 px-2.5 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-semibold whitespace-nowrap overflow-hidden transition-colors ${mode === "split" ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Columns2, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Split" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									role: "tab",
									"aria-selected": mode === "edit",
									"data-testid": "drawer-mode-edit",
									onClick: () => {
										setMode("edit");
										window.setTimeout(() => textareaRef.current?.focus(), 30);
									},
									className: `w-full min-h-[34px] sm:min-h-[32px] min-w-0 px-2.5 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-semibold whitespace-nowrap overflow-hidden transition-colors ${mode === "edit" ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Edit" })]
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-4 pb-3 flex flex-wrap items-center gap-1.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": "drawer-cite-page-btn",
								onClick: () => handleCiteOrAppendSelection(false),
								className: "vade-btn-secondary !min-h-[34px] !px-3 !py-1 text-xs font-semibold border-[var(--vade-accent-border)] text-[var(--vade-accent-text)] whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Cite p. ", currentPage] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": "drawer-distill-chapter-btn",
								onClick: handleDistillChapter,
								title: "Compile all highlights, notes, and pinned protocols from this chapter into a structured Study Note",
								className: "vade-btn-secondary !min-h-[34px] !px-3 !py-1 text-xs font-medium whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Distill Chapter" })]
							}),
							Boolean(selectionText && selectionText.trim()) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": "drawer-append-selection-btn",
								onClick: () => handleCiteOrAppendSelection(true),
								className: "vade-btn-primary !min-h-[34px] !px-3 !py-1 text-xs whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Highlighter, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Append Selection" })]
							}),
							activeNote && mode === "read" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": "drawer-read-style-btn",
								onClick: () => setReadAppearanceOpen(true),
								"aria-label": "Note typography and card style",
								className: "vade-btn-secondary !min-h-[34px] !px-2.5 !py-1 text-xs ml-auto whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Palette, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Style" })]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				"data-vade-scroll-container": "true",
				style: !isDesktopSplit && isKeyboardOpen && bottomInset > 0 ? { paddingBottom: `${bottomInset + 16}px` } : void 0,
				className: "flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 pb-safe space-y-3",
				children: !activeNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "py-8 text-center space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs sm:text-sm text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white leading-relaxed",
						children: [
							"Keep study notes open beside your textbook. Create a blank note, start from a template, or tap ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: ["Cite p. ", currentPage] }),
							" above."
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap justify-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => createNewNote(),
							className: "vade-btn-primary text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "New Note" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: handleOpenDaily,
							className: "vade-btn-secondary text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Daily Note" })]
						})]
					})]
				}) : mode === "read" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoteStyledCanvas, {
					appearance: effectiveAppearance,
					compact: true,
					headerLabel: activeNotebook?.name,
					headerMeta: activeNote.tags.length > 0 ? activeNote.tags.map((t) => `#${t}`).join(" ") : `${activeNote.bookCitations.length} citations`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							"data-testid": "drawer-note-title",
							className: "font-display text-lg font-semibold leading-snug text-[var(--vade-ink)] eink:text-black eink-dark:text-white break-words",
							children: activeNote.title || "Untitled Note"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
							children: [activeNotebook ? `${activeNotebook.name} · ` : "", activeNote.tags.length > 0 ? activeNote.tags.map((t) => `#${t}`).join(" ") : `${activeNote.bookCitations.length} citations`]
						})] }), activeNote.content.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownRichText, {
							text: activeNote.content,
							variant: "note",
							displayTheme,
							noteMediaList: noteMediaMeta,
							resolveEmbedNote,
							isEinkMode: displayTheme === "eink" || displayTheme === "eink-dark",
							wikilinkExists: (target) => linkGraph.byNormalizedTitle.has(normalizeNoteTitleKey(target)),
							onToggleTaskLine: (lineIndex) => {
								const nextContent = toggleMarkdownChecklistLine(activeNote.content, lineIndex);
								if (nextContent !== activeNote.content) updateActiveNote({ content: nextContent }, true);
							},
							onWikilinkClick: (target) => {
								const hit = linkGraph.byNormalizedTitle.get(normalizeNoteTitleKey(target));
								if (hit) onSelectNoteId(hit.id);
								else createNewNote({
									title: target.trim(),
									content: ""
								});
							},
							onBookCitationClick: (citBookId, citPage, citTopicId) => onOpenBookCitation(citBookId, citPage, citTopicId)
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "py-6 border-t border-b border-[var(--vade-border-subtle)] eink:border-black/30 eink-dark:border-white/30 text-center space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
								children: [
									"This note is blank. Tap Edit, Cite p. ",
									currentPage,
									", or pick a template:"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap justify-center gap-1.5",
								children: CLINICAL_NOTE_TEMPLATES.map((tpl) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => handleApplyTemplate(tpl),
									className: "vade-btn-secondary !min-h-[32px] !px-2.5 !py-1 text-[11px]",
									children: tpl.label
								}, tpl.id))
							})]
						})]
					})
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2.5 relative",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						ref: titleInputRef,
						type: "text",
						...PROSE_IME_PROPS,
						value: activeNote.title,
						onChange: (e) => updateActiveNote({ title: e.target.value }, false),
						placeholder: "Note title...",
						"aria-label": "Study note title",
						"data-testid": "drawer-note-title-input",
						className: "w-full min-h-[38px] px-2.5 rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-transparent font-display text-base font-semibold text-[var(--vade-ink)] eink:text-black eink-dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[var(--vade-accent-ring)]"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UnifiedMarkdownEditor, {
						editorKey: activeNote.id,
						density: "compact",
						mode: mode === "split" ? "split" : "edit",
						hideViewModeTabs: true,
						onModeChange: (nextMode) => setMode(nextMode === "rendered" ? "read" : nextMode),
						value: activeNote.content,
						onChange: (nextContent) => updateActiveNote({ content: nextContent }, false),
						textareaRef,
						textareaTestId: "drawer-note-textarea",
						testIdPrefix: "drawer-md",
						rows: mode === "split" ? 7 : 13,
						displayTheme,
						renderVariant: "note",
						appearance: activeNote.appearance,
						onAppearanceChange: (next) => updateActiveNote({ appearance: next }, true),
						onResetAppearance: () => updateActiveNote({ appearance: void 0 }, true),
						noteTitle: activeNote.title || "Untitled Note",
						noteMetaLabel: activeNotebook?.name,
						notesForWikilinks: notes,
						noteMediaList: noteMediaMeta,
						onApplyTemplate: handleApplyTemplate,
						onInsertBookCitation: () => handleCiteOrAppendSelection(false),
						onWikilinkClick: (target) => {
							const hit = linkGraph.byNormalizedTitle.get(normalizeNoteTitleKey(target));
							if (hit) onSelectNoteId(hit.id);
							else createNewNote({
								title: target.trim(),
								content: ""
							});
						},
						onBookCitationClick: (citBookId, citPage, citTopicId) => onOpenBookCitation(citBookId, citPage, citTopicId),
						onBlurSave: () => onSaveNoteImmediate(activeNote),
						placeholder: "Write Markdown notes, type / for templates & callouts, or [[ to link notes...",
						ariaLabel: "Study note Markdown editor"
					})]
				})
			}),
			activeNote && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoteAppearancePopover, {
				open: readAppearanceOpen,
				appearance: effectiveAppearance,
				hasPerNoteOverride: Boolean(activeNote.appearance),
				onChange: (next) => updateActiveNote({ appearance: next }, true),
				onSaveAsWorkspaceDefault: (next) => {
					const saved = saveWorkspaceNoteAppearance(next);
					setWorkspaceDefaultAppearance(saved);
				},
				onResetToDefault: () => updateActiveNote({ appearance: void 0 }, true),
				onClose: () => setReadAppearanceOpen(false)
			})
		]
	});
	if (isDesktopSplit) return drawerSurface;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Quick Study Notes",
		onClick: (e) => {
			if (e.target === e.currentTarget) {
				if (activeNote) onSaveNoteImmediate(activeNote);
				onClose();
			}
		},
		className: "fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs overscroll-none vade-backdrop-in",
		children: drawerSurface
	});
});
ReaderStudyNoteDrawer.displayName = "ReaderStudyNoteDrawer";
export { ReaderStudyNoteDrawer };
