import { n as __toESM } from "./rolldown-runtime-C78Zp_UF.js";
import { i as require_react, t as require_jsx_runtime } from "./react-vendor-CWbqSnoh.js";
import { U as NotebookPen, Xt as Check, Zt as Calendar, nn as BookOpen, r as X, w as Search, wt as FilePlus2 } from "./ui-vendor-PWNKF627.js";
import { n as HIGHLIGHT_SEMANTIC_META, t as HIGHLIGHT_COLOR_LIST } from "./clinicalNotebook-CHk3MnRB.js";
import { d as formatLocalDateIso, u as formatHighlightSnippetForNote } from "./studyNotesVault-D0PbBJ48.js";
import { t as useBackHandler } from "./backNavigation-DcH8YYhD.js";
import { t as useDialogFocus } from "./focusManagement-BWsW1hTO.js";
import { n as useScrollLock } from "./scrollLock-ebcE9Eb-.js";
import { n as useKeyboardViewport } from "./keyboardViewport-CXW76ODj.js";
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
		setPersonalComment("");
		setAlsoSaveHighlight(Boolean(payload.canSavePdfHighlight));
		setHighlightColor("amber");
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
			const markdownSnippet = formatHighlightSnippetForNote({
				bookId: payload.bookId,
				bookTitle: payload.bookTitle,
				pageNumber: payload.pageNumber,
				topicId: payload.topicId,
				topicTitle: payload.topicTitle,
				excerpt: payload.excerpt,
				noteText: combinedNoteText || void 0
			});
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
			className: "w-full sm:max-w-lg vade-vv-sheet-max-h flex flex-col rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe vade-sheet-up sm:vade-modal-in",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-5 py-4 border-b border-slate-200 dark:border-[#232B35] eink:border-black eink-dark:border-white flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
						className: "w-4 h-4 text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "send-to-note-title",
						className: "font-display text-base font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white truncate",
						children: "Send to Study Note"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: submitting,
					onClick: onClose,
					"aria-label": "Close Send to Study Note sheet",
					className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F]",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-5 space-y-4 overflow-y-auto overscroll-contain",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-slate-200/85 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/75 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black px-3.5 py-2.5 space-y-1.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 text-xs font-medium text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white",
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
							payload.excerpt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200 line-clamp-3 leading-relaxed italic",
								children: [
									"“",
									payload.excerpt,
									"”"
								]
							}),
							payload.existingNoteText && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200 line-clamp-2",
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
							className: "grid grid-cols-3 gap-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "send-note-dest-daily",
									onClick: () => setDestinationMode("daily"),
									"aria-pressed": destinationMode === "daily",
									className: `min-h-[42px] px-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${destinationMode === "daily" ? "border-[#1E4D45] bg-[#1E4D45] text-white dark:border-[#4DA897] dark:bg-[#4DA897] dark:text-[#0B0E11] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-slate-200 dark:border-[#2A333E] bg-white dark:bg-[#0E1217] text-slate-700 dark:text-slate-200 eink:border-black eink:text-black eink-dark:border-white eink-dark:text-white"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Today’s Log" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "send-note-dest-existing",
									onClick: () => setDestinationMode("existing"),
									"aria-pressed": destinationMode === "existing",
									className: `min-h-[42px] px-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${destinationMode === "existing" ? "border-[#1E4D45] bg-[#1E4D45] text-white dark:border-[#4DA897] dark:bg-[#4DA897] dark:text-[#0B0E11] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-slate-200 dark:border-[#2A333E] bg-white dark:bg-[#0E1217] text-slate-700 dark:text-slate-200 eink:border-black eink:text-black eink-dark:border-white eink-dark:text-white"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Existing" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "send-note-dest-new",
									onClick: () => setDestinationMode("new"),
									"aria-pressed": destinationMode === "new",
									className: `min-h-[42px] px-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${destinationMode === "new" ? "border-[#1E4D45] bg-[#1E4D45] text-white dark:border-[#4DA897] dark:bg-[#4DA897] dark:text-[#0B0E11] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-slate-200 dark:border-[#2A333E] bg-white dark:bg-[#0E1217] text-slate-700 dark:text-slate-200 eink:border-black eink:text-black eink-dark:border-white eink-dark:text-white"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilePlus2, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "New Note" })]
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
								className: "w-full min-h-[40px] pl-8 pr-3 rounded-xl bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "max-h-40 overflow-y-auto overscroll-contain divide-y divide-slate-100 dark:divide-[#1E252D] eink:divide-black/30 eink-dark:divide-white/30 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white",
							children: filteredNotes.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "p-3 text-xs text-slate-500 dark:text-slate-400 text-center",
								children: "No matching study notes found."
							}) : filteredNotes.map((n) => {
								const active = selectedExistingNoteId === n.id;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setSelectedExistingNoteId(n.id),
									className: `w-full min-h-[42px] px-3 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors ${active ? "bg-[#1E4D45]/10 dark:bg-[#4DA897]/15 text-[#1E4D45] dark:text-[#7CD0BF] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black font-semibold" : "text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#192028]"}`,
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
								className: "w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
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
								className: "w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white",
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
						className: "space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "send-personal-comment",
							className: "block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
							children: "Add personal note / clinical pearl (optional)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							id: "send-personal-comment",
							rows: 2,
							value: personalComment,
							onChange: (e) => setPersonalComment(e.target.value),
							placeholder: "Write why this matters or add [[wikilinks]] and #tags…",
							className: "w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white resize-y"
						})]
					}),
					payload.canSavePdfHighlight && payload.onAlsoSavePdfHighlight && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2 rounded-xl border border-slate-200/85 dark:border-[#26303B] eink:border eink:border-black eink-dark:border eink-dark:border-white px-3 py-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-2.5 min-h-[36px] text-xs text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: alsoSaveHighlight,
								onChange: (e) => setAlsoSaveHighlight(e.target.checked),
								className: "rounded border-slate-300 text-[#1E4D45] focus:ring-[#1E4D45]"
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
							className: "min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black text-xs font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#192028] disabled:opacity-45",
							children: "Save & Keep Reading"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: submitting || destinationMode === "existing" && !selectedExistingNoteId,
							onClick: () => handleConfirm(true),
							"data-testid": "confirm-send-open-btn",
							className: "inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold disabled:opacity-45",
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
