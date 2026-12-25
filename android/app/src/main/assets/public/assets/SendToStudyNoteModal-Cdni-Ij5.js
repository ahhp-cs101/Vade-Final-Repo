import { r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { i as require_react, t as require_jsx_runtime } from "./react-vendor-EPqYEHRJ.js";
import { Bt as FilePlus2, Z as NotebookPen, bn as BookOpen, hn as Calendar, k as Search, mn as Check, r as X } from "./ui-vendor-CY2dek4P.js";
import { n as HIGHLIGHT_SEMANTIC_META, t as HIGHLIGHT_COLOR_LIST } from "./clinicalNotebook-ZF-Smmrl.js";
import { d as formatNoteMediaMarkdown } from "./noteMedia-B0nIVLRh.js";
import { d as formatLocalDateIso, u as formatHighlightSnippetForNote } from "./studyNotesVault-hZbDwfho.js";
import { t as useBackHandler } from "./backNavigation-Dy65qZnq.js";
import { t as useDialogFocus } from "./focusManagement-CwK6rY44.js";
import { n as useScrollLock } from "./scrollLock-DQ9Cnjho.js";
import { n as useKeyboardViewport } from "./keyboardViewport-CfAlrmqE.js";
import { t as UnifiedMarkdownEditor } from "./UnifiedMarkdownEditor-Djb7PDEZ.js";
// src/components/SendToStudyNoteModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var SendToStudyNoteModal = ({ open, payload, notes, notebooks, onClose, onCommit }) => {
	const dialogRef = (0, import_react.useRef)(null);
	const [destinationMode, setDestinationMode] = (0, import_react.useState)("daily");
	const [noteQuery, setNoteQuery] = (0, import_react.useState)("");
	const [selectedExistingNoteId, setSelectedExistingNoteId] = (0, import_react.useState)("");
	const [newTitle, setNewTitle] = (0, import_react.useState)("");
	const [newNotebookId, setNewNotebookId] = (0, import_react.useState)("");
	const [personalComment, setPersonalComment] = (0, import_react.useState)("");
	const [alsoSaveHighlight, setAlsoSaveHighlight] = (0, import_react.useState)(false);
	const [highlightColor, setHighlightColor] = (0, import_react.useState)("amber");
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	useScrollLock(open);
	useDialogFocus(open, { containerRef: dialogRef });
	const { isKeyboardOpen, bottomInset } = useKeyboardViewport();
	useBackHandler(() => {
		if (open && !submitting) {
			onClose();
			return true;
		}
		return false;
	}, open, { dismissOnEscape: !submitting });
	const sortedNotes = (0, import_react.useMemo)(() => [...notes].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || b.updatedAt - a.updatedAt), [notes]);
	const filteredNotes = (0, import_react.useMemo)(() => {
		const q = noteQuery.trim().toLowerCase();
		if (!q) return sortedNotes.slice(0, 30);
		return sortedNotes.filter((n) => `${n.title}\n${n.tags.join(" ")}`.toLowerCase().includes(q)).slice(0, 30);
	}, [sortedNotes, noteQuery]);
	(0, import_react.useEffect)(() => {
		if (!open || !payload) return;
		setDestinationMode("daily");
		setNoteQuery("");
		setSelectedExistingNoteId(sortedNotes[0]?.id ?? "");
		const defaultTitle = payload.topicTitle ? `${payload.topicTitle} — Notes` : `${payload.bookTitle} (p. ${payload.pageNumber})`;
		setNewTitle(defaultTitle);
		setNewNotebookId(notebooks[0]?.id ?? "");
		setPersonalComment(payload.initialPersonalComment?.trim() ?? "");
		setAlsoSaveHighlight(Boolean(payload.canSavePdfHighlight));
		setHighlightColor(payload.initialHighlightColor ?? "amber");
		setSubmitting(false);
	}, [open, payload]);
	if (!open || !payload) return null;
	const todayIso = formatLocalDateIso();
	const handleConfirm = async (openNoteAfter) => {
		if (submitting) return;
		if (destinationMode === "existing" && !selectedExistingNoteId) return;
		setSubmitting(true);
		try {
			const combinedNoteText = [payload.existingNoteText?.trim(), personalComment.trim()].filter(Boolean).join("\n\n");
			if (alsoSaveHighlight && payload.onAlsoSavePdfHighlight) await payload.onAlsoSavePdfHighlight(highlightColor, personalComment.trim() || void 0);
			const citationSnippet = formatHighlightSnippetForNote({
				bookId: payload.bookId,
				bookTitle: payload.bookTitle,
				pageNumber: payload.pageNumber,
				topicId: payload.topicId,
				topicTitle: payload.topicTitle,
				excerpt: payload.excerpt,
				noteText: combinedNoteText || void 0
			});
			const markdownSnippet = payload.mediaEmbed ? `${formatNoteMediaMarkdown({
				mediaId: payload.mediaEmbed.mediaId,
				fileName: payload.mediaEmbed.fileName,
				caption: payload.mediaEmbed.caption
			})}\n\n${citationSnippet}` : citationSnippet;
			await onCommit({
				destination: destinationMode === "daily" ? { mode: "daily" } : destinationMode === "existing" ? {
					mode: "existing",
					noteId: selectedExistingNoteId
				} : {
					mode: "new",
					title: newTitle.trim() || `${payload.bookTitle} (p. ${payload.pageNumber})`,
					...newNotebookId ? { notebookId: newNotebookId } : {}
				},
				markdownSnippet,
				citation: {
					bookId: payload.bookId,
					bookTitle: payload.bookTitle,
					pageNumber: payload.pageNumber,
					...payload.topicId ? { topicId: payload.topicId } : {},
					...payload.topicTitle ? { topicTitle: payload.topicTitle } : {}
				},
				openNoteAfter
			});
			onClose();
		} finally {
			setSubmitting(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "send-to-note-title",
		onClick: (e) => {
			if (e.target === e.currentTarget && !submitting) onClose();
		},
		style: isKeyboardOpen && bottomInset > 0 ? { paddingBottom: `${bottomInset}px` } : void 0,
		className: "fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4 overscroll-none vade-backdrop-in",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: dialogRef,
			className: "w-full sm:max-w-lg vade-vv-sheet-max-h flex flex-col rounded-t-3xl sm:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe vade-sheet-up sm:vade-modal-in",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-5 py-4 border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
						className: "w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "send-to-note-title",
						className: "font-display text-base font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate",
						children: "Send to Study Note"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: submitting,
					onClick: onClose,
					"aria-label": "Close Send to Study Note sheet",
					className: "vade-icon-btn shrink-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-5 space-y-4 overflow-y-auto overscroll-contain",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/75 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black px-3.5 py-2.5 space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 text-xs font-medium text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate",
										children: payload.bookTitle
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-mono-num shrink-0",
										children: ["· p. ", payload.pageNumber]
									})
								]
							}),
							payload.mediaEmbed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2.5 pt-0.5",
								children: [payload.mediaEmbed.previewUrl && payload.mediaEmbed.kind === "image" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: payload.mediaEmbed.previewUrl,
									alt: payload.mediaEmbed.caption || payload.mediaEmbed.fileName,
									className: "w-16 h-12 rounded-lg object-cover border border-[var(--vade-border)] eink:border-black eink-dark:border-white eink-monochrome-media shrink-0 bg-white dark:bg-[#14191F]"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										dir: "auto",
										className: "text-xs font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white truncate text-start",
										children: payload.mediaEmbed.caption || payload.mediaEmbed.fileName
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
										children: ["PDF snip diagram · ", payload.mediaEmbed.fileName]
									})]
								})]
							}),
							payload.excerpt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								dir: "auto",
								className: "text-xs text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200 line-clamp-3 leading-relaxed italic text-start",
								children: [
									"“",
									payload.excerpt,
									"”"
								]
							}),
							payload.existingNoteText && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								dir: "auto",
								className: "text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200 line-clamp-2 text-start",
								children: payload.existingNoteText
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
							children: "Destination"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "vade-segmented-track grid grid-cols-3 gap-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "send-note-dest-daily",
									onClick: () => setDestinationMode("daily"),
									"aria-pressed": destinationMode === "daily",
									className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] min-w-0 px-1.5 sm:px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1 sm:gap-1.5 transition-colors ${destinationMode === "daily" ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate",
										children: "Today’s Log"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "send-note-dest-existing",
									onClick: () => setDestinationMode("existing"),
									"aria-pressed": destinationMode === "existing",
									className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] min-w-0 px-1.5 sm:px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1 sm:gap-1.5 transition-colors ${destinationMode === "existing" ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate",
										children: "Existing"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "send-note-dest-new",
									onClick: () => setDestinationMode("new"),
									"aria-pressed": destinationMode === "new",
									className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] min-w-0 px-1.5 sm:px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1 sm:gap-1.5 transition-colors ${destinationMode === "new" ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilePlus2, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate",
										children: "New Note"
									})]
								})
							]
						})]
					}),
					destinationMode === "daily" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200",
						children: [
							"Appends this clickable citation directly to",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono-num font-semibold",
								children: todayIso
							}),
							" in your Daily Study Logs notebook."
						]
					}),
					destinationMode === "existing" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
								className: "w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "search",
								value: noteQuery,
								onChange: (e) => setNoteQuery(e.target.value),
								placeholder: "Search existing study notes…",
								className: "w-full min-h-[36px] pl-8 pr-3 rounded-lg bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "max-h-40 overflow-y-auto overscroll-contain divide-y divide-[var(--vade-border-subtle)] eink:divide-black/30 eink-dark:divide-white/30 rounded-lg border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white",
							children: filteredNotes.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "p-3 text-xs text-slate-500 dark:text-slate-400 text-center",
								children: "No matching study notes found."
							}) : filteredNotes.map((n) => {
								const active = selectedExistingNoteId === n.id;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setSelectedExistingNoteId(n.id),
									className: `w-full min-h-[42px] px-3.5 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors ${active ? "bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black font-semibold" : "text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#192028]"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate",
										children: n.title || "Untitled Note"
									}), active && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5 shrink-0" })]
								}, n.id);
							})
						})]
					}),
					destinationMode === "new" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "send-new-note-title",
								className: "block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
								children: "New Note Title"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "send-new-note-title",
								type: "text",
								value: newTitle,
								onChange: (e) => setNewTitle(e.target.value),
								className: "w-full min-h-[38px] px-3 rounded-lg bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
							})]
						}), notebooks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "send-new-note-notebook",
								className: "block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
								children: "Notebook (optional)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								id: "send-new-note-notebook",
								value: newNotebookId,
								onChange: (e) => setNewNotebookId(e.target.value),
								className: "w-full min-h-[38px] px-3 rounded-lg bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "Unfiled Study Notes"
								}), notebooks.map((nb) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: nb.id,
									children: nb.name
								}, nb.id))]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "send-personal-comment",
							className: "block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
							children: "Add personal note / clinical pearl (optional)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UnifiedMarkdownEditor, {
							editorKey: `send-to-note:${payload.bookId}:${payload.pageNumber}:${payload.topicId || ""}`,
							density: "compact",
							defaultMode: "edit",
							textareaId: "send-personal-comment",
							value: personalComment,
							onChange: setPersonalComment,
							rows: 2,
							renderVariant: "note",
							notesForWikilinks: notes,
							noteTitle: "Personal Pearl",
							placeholder: "Write why this matters, type / for callouts & tables, or [[ to link…",
							ariaLabel: "Add personal note or clinical pearl",
							testIdPrefix: "send-note-md",
							textareaTestId: "send-personal-comment-input"
						})]
					}),
					payload.canSavePdfHighlight && payload.onAlsoSavePdfHighlight && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2 rounded-xl border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white px-3 py-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-2.5 min-h-[36px] text-xs text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: alsoSaveHighlight,
								onChange: (e) => setAlsoSaveHighlight(e.target.checked),
								className: "rounded border-slate-300 accent-[var(--vade-accent)] text-[var(--vade-accent-text)] focus:ring-[var(--vade-accent)]"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Also save highlight directly on this PDF page" })]
						}), alsoSaveHighlight && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center gap-2 pl-6",
							children: HIGHLIGHT_COLOR_LIST.map((color) => {
								const meta = HIGHLIGHT_SEMANTIC_META[color];
								const active = highlightColor === color;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setHighlightColor(color),
									title: meta.label,
									"aria-label": `Highlight color ${meta.label}`,
									className: `w-7 h-7 rounded-full border-2 flex items-center justify-center transition-transform ${active ? "scale-110 border-[#14191F] dark:border-white" : "border-transparent"}`,
									style: { backgroundColor: meta.swatchHex }
								}, color);
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-end gap-2 pt-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: submitting || destinationMode === "existing" && !selectedExistingNoteId,
							onClick: () => handleConfirm(false),
							"data-testid": "confirm-send-stay-btn",
							className: "vade-btn-secondary text-xs",
							children: "Save & Keep Reading"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: submitting || destinationMode === "existing" && !selectedExistingNoteId,
							onClick: () => handleConfirm(true),
							"data-testid": "confirm-send-open-btn",
							className: "vade-btn-primary text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
								className: "w-4 h-4 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Save & Open Note" })]
						})]
					})
				]
			})]
		})
	});
};
export { SendToStudyNoteModal };
