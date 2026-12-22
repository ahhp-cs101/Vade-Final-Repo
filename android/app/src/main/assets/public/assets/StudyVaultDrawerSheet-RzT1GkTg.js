import "./rolldown-runtime-CdJHXlWv.js";
import { i as require_react, r as require_react_dom, t as require_jsx_runtime } from "./react-vendor-EPqYEHRJ.js";
import { B as Plus, Dt as Hash, Ft as FolderPlus, Mn as Archive, f as Trash2, qt as Download, r as X, s as Upload } from "./ui-vendor-CY2dek4P.js";
import { n as STUDY_NOTEBOOK_COLOR_META, t as NOTEBOOK_COLOR_ORDER } from "./studyNotesVault-hZbDwfho.js";
import { t as useBackHandler } from "./backNavigation-Dy65qZnq.js";
import { n as useScrollLock } from "./scrollLock-DQ9Cnjho.js";
require_react();
var import_react_dom = require_react_dom();
var import_jsx_runtime = require_jsx_runtime();
var StudyVaultDrawerSheet = ({ open, onClose, notebooks, folders, folderTree, tagStats, totalNotesCount, dailyNoteCount, unfiledNoteCount, noteCountsByNotebook, activeNotebookId, activeFolderId, activeTag, onSelectNotebook, onSelectFolder, onSelectTag, onDeleteNotebook, showNewNotebookForm, onToggleNewNotebookForm, newNotebookName, onChangeNewNotebookName, newNotebookColor, onChangeNewNotebookColor, onSubmitNewNotebook, showNewFolderForm, newFolderParentId, onStartNewFolder, onCancelNewFolder, newFolderName, onChangeNewFolderName, onSubmitNewFolder, renderFolderTree, onOpenObsidianImport, onExportVaultCollection, onExportVaultZip, canExportNotes }) => {
	useScrollLock(open);
	useBackHandler(() => {
		if (open) {
			onClose();
			return true;
		}
		return false;
	}, open, { dismissOnEscape: true });
	if (!open) return null;
	const sheetNode = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-xs eink:backdrop-blur-none eink-dark:backdrop-blur-none lg:hidden vade-backdrop-in",
		onClick: onClose,
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Vault notebooks, folders, and tags",
		"data-testid": "study-vault-drawer-sheet",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			onClick: (e) => e.stopPropagation(),
			className: "w-full rounded-t-3xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border-t border-x border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white vade-vv-sheet-max-h overflow-y-auto overscroll-contain pb-safe-sheet vade-sheet-up shadow-2xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pt-3 pb-1 flex justify-center",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						className: "w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700 eink:bg-black eink-dark:bg-white"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-3 px-4 pt-1 pb-3 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-base font-semibold text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate",
							children: "Vault & Organization"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
							children: [
								notebooks.length,
								" notebooks · ",
								folders.length,
								" folders · ",
								tagStats.length,
								" tags"
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						"aria-label": "Close vault filters",
						className: "vade-icon-btn shrink-0",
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
										className: "vade-btn-ghost min-h-[34px] px-3 text-xs font-semibold text-[var(--vade-accent-text)]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
											className: "w-3.5 h-3.5",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Add Notebook" })]
									})]
								}),
								showNewNotebookForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
									onSubmit: onSubmitNewNotebook,
									className: "p-3 rounded-xl bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white space-y-2.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											value: newNotebookName,
											onChange: (e) => onChangeNewNotebookName(e.target.value),
											placeholder: "Notebook name (e.g. ICU Pearls)",
											"aria-label": "New notebook name",
											className: "w-full min-h-[38px] px-3 rounded-lg bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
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
													className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[32px] px-3 py-1 rounded-lg text-xs border ${newNotebookColor === col ? "border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black font-semibold" : "border-[var(--vade-border)] text-slate-600 dark:text-slate-300"}`,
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
												className: "vade-btn-ghost",
												children: "Cancel"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "submit",
												className: "vade-btn-primary",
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
											className: `w-full min-h-[44px] px-4 py-2.5 rounded-xl flex items-center justify-between gap-2 text-sm transition-colors ${active ? "bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black font-semibold" : "text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100/80 dark:hover:bg-[#192029]"}`,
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
											className: `flex items-center gap-1 rounded-xl pr-1 transition-colors ${active ? "bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black" : "text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100/80 dark:hover:bg-[#192029]"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => {
													onSelectNotebook(nb.id);
													onClose();
												},
												className: "flex-1 min-w-0 min-h-[44px] px-4 py-2.5 flex items-center gap-2.5 text-left text-sm font-medium",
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
												className: "vade-icon-btn !w-8 !h-8 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 shrink-0",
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
							className: "space-y-2 pt-3 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white",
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
											className: "vade-btn-ghost min-h-[34px] px-3 text-xs",
											children: "Show All"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => onStartNewFolder(null),
											className: "vade-btn-ghost min-h-[34px] px-3 text-xs font-semibold text-[var(--vade-accent-text)]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderPlus, {
												className: "w-3.5 h-3.5",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "New Folder" })]
										})]
									})]
								}),
								showNewFolderForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
									onSubmit: onSubmitNewFolder,
									className: "p-3 rounded-xl bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white space-y-2.5",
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
											className: "w-full min-h-[38px] px-3 rounded-lg bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-end gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: onCancelNewFolder,
												className: "vade-btn-ghost",
												children: "Cancel"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "submit",
												className: "vade-btn-primary",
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
							className: "space-y-2 pt-3 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white",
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
									className: "text-xs text-[var(--vade-accent-text)] hover:underline",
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
										className: `inline-flex items-center gap-0.5 min-h-[38px] text-xs font-mono-num transition-colors ${selected ? "font-semibold underline underline-offset-2 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white" : "text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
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
							className: "pt-3 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white space-y-2.5",
							children: [onOpenObsidianImport && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									onClose();
									onOpenObsidianImport();
								},
								"data-testid": "drawer-open-obsidian-import-btn",
								className: "vade-btn-secondary w-full !min-h-[44px] whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Import Vault" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-2.5",
								children: [onExportVaultZip && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: !canExportNotes,
									onClick: () => {
										onClose();
										onExportVaultZip();
									},
									"data-testid": "drawer-export-vault-zip-btn",
									className: "vade-btn-secondary w-full !min-h-[44px] whitespace-nowrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Archive, {
										className: "w-4 h-4 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Export .zip" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: !canExportNotes,
									onClick: () => {
										onClose();
										onExportVaultCollection();
									},
									"data-testid": "drawer-export-vault-md-btn",
									className: `vade-btn-secondary w-full !min-h-[44px] whitespace-nowrap ${onExportVaultZip ? "" : "col-span-2"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
										className: "w-4 h-4 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Export .md" })]
								})]
							})]
						})
					]
				})
			]
		})
	});
	return typeof document !== "undefined" ? (0, import_react_dom.createPortal)(sheetNode, document.body) : sheetNode;
};
export { StudyVaultDrawerSheet };
