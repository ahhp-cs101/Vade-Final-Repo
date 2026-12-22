import { r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { i as require_react, t as require_jsx_runtime } from "./react-vendor-EPqYEHRJ.js";
import { H as Pin, Ht as Eye, J as Paperclip, Mt as Folder, P as Ruler, U as PinOff, Z as NotebookPen, Zt as Copy, f as Trash2, it as Maximize2, k as Search, mn as Check, qt as Download, r as X, wn as AudioLines, yt as Layers } from "./ui-vendor-CY2dek4P.js";
import { n as STUDY_NOTEBOOK_COLOR_META } from "./studyNotesVault-hZbDwfho.js";
import { a as countStudyNoteWords } from "./markdownEngine-V6dI1S59.js";
import { t as useBackHandler } from "./backNavigation-Dy65qZnq.js";
import { n as useScrollLock } from "./scrollLock-DQ9Cnjho.js";
// src/components/StudyNoteOverflowSheet.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var StudyNoteOverflowSheet = ({ open, onClose, note, notebooks, availableFolders, bionicEnabled, rulerEnabled, followListenOpen, canCreateFlashcard, copiedJustNow, onChangeNotebook, onChangeFolder, onToggleBionic, onToggleRuler, onToggleFollowListen, onOpenFocusRead, onOpenFind, onCreateFlashcard, onTogglePin, onCopyMarkdown, onExportMarkdown, onAttachMedia, onDeleteNote }) => {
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
			className: "w-full md:max-w-md rounded-t-3xl md:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border-t border-x md:border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white vade-vv-sheet-max-h overflow-y-auto overscroll-contain pb-safe-sheet md:pb-5 vade-sheet-up md:vade-modal-in shadow-2xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "md:hidden pt-3 pb-1 flex justify-center",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						className: "w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700 eink:bg-black eink-dark:bg-white"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-3 px-4 sm:px-5 pt-2 md:pt-4 pb-3 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-base font-semibold text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate",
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
						className: "vade-icon-btn",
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
										className: "w-full min-h-[44px] px-3 rounded-xl bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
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
										className: "w-full min-h-[44px] px-3 rounded-xl bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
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
							className: "space-y-1 pt-2 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white",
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
											className: "w-4 h-4 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Follow & Listen Bar" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `text-xs font-semibold px-2.5 py-1 rounded-lg border ${followListenOpen ? "border-[var(--vade-accent)] bg-[var(--vade-accent)] text-[var(--vade-on-accent)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-500 dark:text-slate-400"}`,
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
											className: "w-4 h-4 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Focus Reading Mode" })]
									})
								}),
								onOpenFind && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										onClose();
										onOpenFind();
									},
									"data-testid": "study-note-overflow-find-btn",
									className: rowCls,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
											className: "w-4 h-4 text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Find in Note" })]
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
										className: `text-xs font-semibold px-2.5 py-1 rounded-lg border ${bionicEnabled ? "border-[var(--vade-accent)] bg-[var(--vade-accent)] text-[var(--vade-on-accent)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-500 dark:text-slate-400"}`,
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
										className: `text-xs font-semibold px-2.5 py-1 rounded-lg border ${rulerEnabled ? "border-[var(--vade-accent)] bg-[var(--vade-accent)] text-[var(--vade-on-accent)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-500 dark:text-slate-400"}`,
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
											className: "w-4 h-4 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Create Flashcard / Smart Cloze" })]
									})
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1 pt-2 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 px-1 pb-1",
									children: "Note Actions"
								}),
								onAttachMedia && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"data-testid": "study-note-overflow-attach-media",
									onClick: () => {
										onClose();
										onAttachMedia();
									},
									className: rowCls,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Paperclip, {
											className: "w-4 h-4 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Attach Image / Audio / Video / PDF" })]
									})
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
											className: "w-4 h-4 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white",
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
											className: "w-4 h-4 text-[var(--vade-accent-muted)]",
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
											className: "vade-btn-ghost",
											children: "Keep"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											"data-testid": "confirm-delete-study-note-btn",
											onClick: () => {
												onDeleteNote();
												onClose();
											},
											className: "relative min-h-[36px] px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 eink:bg-black eink-dark:bg-white text-white eink-dark:text-black text-xs font-semibold whitespace-nowrap touch-manipulation before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0",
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
export { StudyNoteOverflowSheet };
