import { r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { i as require_react, t as require_jsx_runtime } from "./react-vendor-EPqYEHRJ.js";
import { At as GripHorizontal, Z as NotebookPen, f as Trash2, mn as Check, r as X, rt as MessageSquarePlus, x as StickyNote } from "./ui-vendor-CY2dek4P.js";
import { t as HIGHLIGHT_STYLES } from "./highlightPalette-CRCLIDvY.js";
import { c as MarkdownRichText, t as NoteStyledCanvas } from "./NoteStyledCanvas-4Eg_penR.js";
import { t as UnifiedMarkdownEditor } from "./UnifiedMarkdownEditor-Djb7PDEZ.js";
import { p as resolveEffectiveNoteAppearance } from "./noteAppearance-B46F5IEj.js";
import { n as useKeyboardViewport } from "./keyboardViewport-CfAlrmqE.js";
import { n as useFloatingWindowDrag } from "./floatingWindowDrag-K_IqUHqK.js";
// src/components/reader/ReaderAnnotationInspector.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var ReaderAnnotationInspector = import_react.memo(({ annotation, resolvedText, autoEditNote = false, chromeVisible = true, wordPacerEnabled = false, onClose, onUpdateAnnotation, onDeleteAnnotation, onCreateFlashcard, onSendToStudyNote }) => {
	const [noteDraft, setNoteDraft] = (0, import_react.useState)("");
	const [editingNote, setEditingNote] = (0, import_react.useState)(false);
	const inspectorRef = (0, import_react.useRef)(null);
	const noteInputRef = (0, import_react.useRef)(null);
	const { visualWidth, visualHeight, visualOffsetTop, safeAreaTop, isCompactLandscape, isKeyboardOpen, bottomInset } = useKeyboardViewport();
	const topClearance = isKeyboardOpen ? 8 : chromeVisible ? 62 : 12;
	const bottomClearance = isKeyboardOpen ? 8 : wordPacerEnabled ? chromeVisible ? 136 : 82 : chromeVisible ? 72 : 16;
	const { manualCoords, isDragging, handleDragPointerDown, resetPosition } = useFloatingWindowDrag({
		containerRef: inspectorRef,
		isOpen: Boolean(annotation),
		resetKey: annotation?.id ?? "",
		viewport: {
			visualWidth,
			visualHeight,
			visualOffsetTop,
			safeAreaTop,
			isKeyboardOpen
		},
		margin: 10,
		topClearance,
		bottomClearance
	});
	(0, import_react.useEffect)(() => {
		if (!annotation) return;
		setNoteDraft(annotation.noteText ?? "");
		setEditingNote(Boolean(autoEditNote && annotation.source === "vade"));
	}, [annotation?.id, autoEditNote]);
	(0, import_react.useEffect)(() => {
		if (!annotation) return;
		setNoteDraft(annotation.noteText ?? "");
	}, [annotation?.noteText]);
	(0, import_react.useEffect)(() => {
		if (editingNote) {
			const timer = window.setTimeout(() => noteInputRef.current?.focus(), 30);
			return () => window.clearTimeout(timer);
		}
	}, [editingNote]);
	if (!annotation) return null;
	const kindLabel = annotation.kind === "underline" ? "underline" : annotation.kind === "ink" ? "pen drawing" : annotation.kind === "note" ? "clinical note" : "highlight";
	const canEdit = annotation.source === "vade";
	const handleRecolor = (nextColor) => {
		if (!canEdit || nextColor === annotation.color) return;
		onUpdateAnnotation({
			...annotation,
			color: nextColor,
			updatedAt: Date.now(),
			syncedToPdf: false
		});
	};
	const handleSaveNote = (e) => {
		e.preventDefault();
		if (!canEdit) return;
		const trimmed = noteDraft.trim();
		onUpdateAnnotation({
			...annotation,
			noteText: trimmed.length > 0 ? trimmed : void 0,
			updatedAt: Date.now(),
			syncedToPdf: false
		});
		setEditingNote(false);
	};
	const handleSendToStudy = (draftOverride) => {
		if (!onSendToStudyNote) return;
		onSendToStudyNote(annotation, resolvedText, (draftOverride !== void 0 ? draftOverride.trim() : annotation.noteText) || void 0);
	};
	const summaryText = annotation.kind === "ink" ? `Freehand pen annotation on page ${annotation.pageNumber}` : annotation.kind === "note" && !annotation.selectedText?.trim() ? `Clinical note on page ${annotation.pageNumber}` : resolvedText || `Annotated passage on page ${annotation.pageNumber}`;
	const sourceLabel = annotation.source === "imported_pdf" ? `Embedded PDF ${kindLabel}` : annotation.syncedToPdf ? `Saved inside PDF · ${kindLabel}` : `Local ${kindLabel} · p. ${annotation.pageNumber}`;
	const studyChipClass = "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[32px] px-2.5 py-1 rounded-lg bg-[var(--vade-surface-subtle)] hover:bg-[var(--vade-surface-hover)] text-[var(--vade-ink)] border border-[var(--vade-border)] eink:bg-white eink:border-black eink:text-black eink:hover:bg-black eink:hover:text-white eink-dark:bg-black eink-dark:border-white eink-dark:text-white eink-dark:hover:bg-white eink-dark:hover:text-black text-xs font-medium whitespace-nowrap transition-colors";
	if (isCompactLandscape) {
		const landscapeBottom = isKeyboardOpen ? bottomInset + 6 : wordPacerEnabled ? chromeVisible ? 126 : 74 : chromeVisible ? 64 : 10;
		const landscapeStyle = manualCoords ? {
			left: `${manualCoords.left}px`,
			top: `${manualCoords.top}px`
		} : { bottom: `${landscapeBottom}px` };
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: inspectorRef,
			"data-testid": "highlight-inspector",
			"data-annotation-color": annotation.color,
			"data-floating-moved": manualCoords ? "true" : "false",
			onClick: (e) => e.stopPropagation(),
			onPointerDown: (e) => e.stopPropagation(),
			style: landscapeStyle,
			className: `fixed ${manualCoords ? "w-[min(896px,calc(100vw-20px))]" : "left-2 right-2 mx-auto max-w-4xl"} z-50 vade-vv-sheet-max-h overflow-y-auto overscroll-contain rounded-2xl bg-[var(--vade-surface-card)]/96 eink:bg-white eink-dark:bg-black text-[var(--vade-ink)] eink:text-black eink-dark:text-white border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white px-3.5 pt-1.5 pb-3.5 shadow-xl backdrop-blur-md eink:shadow-none eink-dark:shadow-none ${isDragging ? "transition-none select-none" : "vade-popover-in"}`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				role: "group",
				"aria-label": "Drag to move floating annotation window",
				title: "Drag to move window (double-tap to re-anchor)",
				"data-testid": "inspector-window-drag-handle",
				onPointerDown: handleDragPointerDown,
				onDoubleClick: resetPosition,
				className: "flex items-center justify-center gap-2 py-1 mb-1.5 cursor-grab active:cursor-grabbing touch-none select-none",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-9 h-1 rounded-full bg-[var(--vade-border-strong)] eink:bg-black eink-dark:bg-white opacity-70" })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-12 gap-3 items-start",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "col-span-5 space-y-2.5 min-w-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							onPointerDown: handleDragPointerDown,
							onDoubleClick: resetPosition,
							className: "flex items-start gap-1.5 cursor-grab active:cursor-grabbing touch-none",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GripHorizontal, {
								className: "w-3.5 h-3.5 mt-0.5 text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] font-medium text-[var(--vade-ink-muted)] eink:text-neutral-700 eink-dark:text-white/75 truncate",
									children: sourceLabel
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									dir: "auto",
									className: "mt-1 text-xs text-[var(--vade-ink)] eink:text-black eink-dark:text-white line-clamp-3 leading-relaxed text-start",
									children: summaryText
								})]
							})]
						}),
						canEdit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center gap-1.5 flex-wrap",
							children: Object.keys(HIGHLIGHT_STYLES).map((col) => {
								const selected = annotation.color === col;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"data-testid": `inspector-color-${col}`,
									"aria-label": `Change color to ${HIGHLIGHT_STYLES[col].label}`,
									"aria-pressed": selected,
									onClick: () => handleRecolor(col),
									className: `w-6 h-6 rounded-full ${HIGHLIGHT_STYLES[col].swatch} border border-black/15 dark:border-white/20 eink:border-black/40 eink-dark:border-white/50 transition-transform ${selected ? "ring-2 ring-offset-2 ring-[var(--vade-ink)] ring-offset-[var(--vade-surface-card)] eink:ring-black eink:ring-offset-white eink-dark:ring-white eink-dark:ring-offset-black scale-110" : "opacity-75 hover:opacity-100"}`
								}, col);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-1.5 pt-1 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white/40",
							children: [
								canEdit && !editingNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "inspector-edit-note-btn",
									onClick: () => setEditingNote(true),
									className: "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15 whitespace-nowrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StickyNote, {
										className: "w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-current eink-dark:text-current",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: annotation.noteText ? "Edit Note" : "Add Note" })]
								}),
								annotation.kind !== "ink" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										onCreateFlashcard(annotation.noteText ? `${resolvedText}\n\nNote: ${annotation.noteText}` : resolvedText, annotation.pageNumber);
										onClose();
									},
									className: "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15 whitespace-nowrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquarePlus, {
										className: "w-3.5 h-3.5",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Make Card" })]
								}),
								canEdit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										onDeleteAnnotation(annotation.id);
										onClose();
									},
									className: "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 eink:text-black eink-dark:text-white hover:bg-rose-50 dark:hover:bg-rose-950/30 eink:hover:bg-neutral-100 eink-dark:hover:bg-white/15 whitespace-nowrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
										className: "w-3.5 h-3.5",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Remove" })]
								})
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "col-span-7 min-w-0 space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[11px] font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white",
							children: "Clinical Note"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5",
							children: [onSendToStudyNote && !editingNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": "inspector-send-to-note-btn",
								onClick: () => handleSendToStudy(),
								className: studyChipClass,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
									className: "w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-current eink-dark:text-current",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Study Note" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-label": "Close annotation detail",
								onClick: onClose,
								className: "vade-icon-btn shrink-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
							})]
						})]
					}), editingNote && canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleSaveNote,
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UnifiedMarkdownEditor, {
							editorKey: `insp-${annotation.id}`,
							density: "floating",
							defaultMode: "edit",
							value: noteDraft,
							onChange: setNoteDraft,
							textareaRef: noteInputRef,
							textareaTestId: "inspector-note-input",
							testIdPrefix: "inspector-note-md",
							autoFocus: true,
							onSubmitShortcut: () => handleSaveNote({ preventDefault() {} }),
							placeholder: "Add clinical pearl, / for callouts & templates, or build a table…",
							ariaLabel: "Clinical note for highlight"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: onSendToStudyNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": "inspector-send-to-note-btn",
								onClick: () => handleSendToStudy(noteDraft),
								className: studyChipClass,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
									className: "w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-current eink-dark:text-current",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Study Note" })]
							}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										setNoteDraft(annotation.noteText ?? "");
										setEditingNote(false);
									},
									className: "vade-btn-ghost text-xs",
									children: "Cancel"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "submit",
									"data-testid": "inspector-note-save",
									className: "vade-btn-primary text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
										className: "w-3.5 h-3.5",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Save Note" })]
								})]
							})]
						})]
					}) : annotation.noteText ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						"data-testid": "inspector-saved-note",
						className: "rounded-xl bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-black eink-dark:border-white px-3 py-2 text-xs text-[var(--vade-ink)] eink:text-black eink-dark:text-white max-h-40 overflow-y-auto overscroll-contain space-y-1",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoteStyledCanvas, {
							appearance: resolveEffectiveNoteAppearance(),
							compact: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownRichText, {
								text: annotation.noteText,
								variant: "note"
							})
						})
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-xl border border-dashed border-[var(--vade-border)] eink:border-black eink-dark:border-white px-3 py-3 text-xs text-[var(--vade-ink-muted)] eink:text-neutral-800 eink-dark:text-neutral-300",
						children: canEdit ? "Tap Add Note on the left to attach a clinical pearl or send it to a Study Note." : "Embedded PDF highlight (read-only)."
					})]
				})]
			})]
		});
	}
	const bottomStyle = manualCoords ? {
		left: `${manualCoords.left}px`,
		top: `${manualCoords.top}px`
	} : isKeyboardOpen ? { bottom: `${bottomInset + 8}px` } : void 0;
	const bottomPositionClass = bottomStyle ? "" : wordPacerEnabled ? chromeVisible ? "bottom-[calc(132px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]" : "bottom-[calc(78px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]" : chromeVisible ? "bottom-[calc(68px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]" : "bottom-[calc(16px+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))]";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: inspectorRef,
		"data-testid": "highlight-inspector",
		"data-annotation-color": annotation.color,
		"data-floating-moved": manualCoords ? "true" : "false",
		onClick: (e) => e.stopPropagation(),
		onPointerDown: (e) => e.stopPropagation(),
		style: bottomStyle,
		className: `fixed ${bottomPositionClass} ${manualCoords ? "w-[min(28rem,calc(100vw-20px))]" : "left-4 right-4 sm:left-1/2 sm:-translate-x-1/2 sm:w-full sm:max-w-md"} z-50 vade-vv-modal-max-h overflow-y-auto overscroll-contain rounded-2xl bg-[var(--vade-surface-card)]/96 eink:bg-white eink-dark:bg-black text-[var(--vade-ink)] eink:text-black eink-dark:text-white border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white px-4 pt-1.5 pb-4 shadow-xl backdrop-blur-md eink:shadow-none eink-dark:shadow-none space-y-3 ${isDragging ? "transition-none select-none" : "vade-popover-in"}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "group",
				"aria-label": "Drag to move floating annotation window",
				title: "Drag to move window (double-tap to re-anchor)",
				"data-testid": "inspector-window-drag-handle",
				onPointerDown: handleDragPointerDown,
				onDoubleClick: resetPosition,
				className: "space-y-1 cursor-grab active:cursor-grabbing touch-none select-none",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex justify-center pt-0.5",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-9 h-1 rounded-full bg-[var(--vade-border-strong)] eink:bg-black eink-dark:bg-white opacity-70" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between gap-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GripHorizontal, {
							className: "w-3.5 h-3.5 mt-0.5 text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white shrink-0",
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] font-medium text-[var(--vade-ink-muted)] eink:text-neutral-700 eink-dark:text-white/75",
								children: sourceLabel
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								dir: "auto",
								className: "mt-1 text-sm text-[var(--vade-ink)] eink:text-black eink-dark:text-white line-clamp-3 text-start",
								children: summaryText
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": "Close annotation detail",
							onClick: onClose,
							className: "vade-icon-btn shrink-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})
					]
				})]
			}),
			canEdit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2 pt-0.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[11px] font-medium text-[var(--vade-ink-muted)] eink:text-black eink-dark:text-white",
					children: "Color"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex items-center gap-2",
					children: Object.keys(HIGHLIGHT_STYLES).map((col) => {
						const selected = annotation.color === col;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": `inspector-color-${col}`,
							"aria-label": `Change color to ${HIGHLIGHT_STYLES[col].label}`,
							"aria-pressed": selected,
							onClick: () => handleRecolor(col),
							className: `w-7 h-7 rounded-full ${HIGHLIGHT_STYLES[col].swatch} border border-black/15 dark:border-white/20 eink:border-black/40 eink-dark:border-white/50 transition-transform ${selected ? "ring-2 ring-offset-2 ring-[var(--vade-ink)] ring-offset-[var(--vade-surface-card)] eink:ring-black eink:ring-offset-white eink-dark:ring-white eink-dark:ring-offset-black scale-110" : "opacity-75 hover:opacity-100"}`
						}, col);
					})
				})]
			}),
			editingNote && canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleSaveNote,
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UnifiedMarkdownEditor, {
					editorKey: `insp-${annotation.id}`,
					density: "floating",
					defaultMode: "edit",
					value: noteDraft,
					onChange: setNoteDraft,
					textareaRef: noteInputRef,
					textareaTestId: "inspector-note-input",
					testIdPrefix: "inspector-note-md",
					autoFocus: true,
					onSubmitShortcut: () => handleSaveNote({ preventDefault() {} }),
					placeholder: "Add clinical pearl, / for callouts & templates, or build a table…",
					ariaLabel: "Clinical note for highlight"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: onSendToStudyNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-testid": "inspector-send-to-note-btn",
						onClick: () => handleSendToStudy(noteDraft),
						className: studyChipClass,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
							className: "w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-current eink-dark:text-current",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Study Note" })]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								setNoteDraft(annotation.noteText ?? "");
								setEditingNote(false);
							},
							className: "vade-btn-ghost text-xs",
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "submit",
							"data-testid": "inspector-note-save",
							className: "vade-btn-primary text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Save Note" })]
						})]
					})]
				})]
			}) : annotation.noteText ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				"data-testid": "inspector-saved-note",
				className: "rounded-xl bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-black eink-dark:border-white px-3 py-2 text-xs text-[var(--vade-ink)] eink:text-black eink-dark:text-white max-h-52 overflow-y-auto overscroll-contain space-y-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white",
						children: "Clinical Note"
					}), onSendToStudyNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-testid": "inspector-send-to-note-btn",
						onClick: () => handleSendToStudy(),
						className: studyChipClass,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
							className: "w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-current eink-dark:text-current",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Study Note" })]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoteStyledCanvas, {
					appearance: resolveEffectiveNoteAppearance(),
					compact: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownRichText, {
						text: annotation.noteText,
						variant: "note"
					})
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white/40",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5 flex-wrap",
					children: [
						canEdit && !editingNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": "inspector-edit-note-btn",
							onClick: () => setEditingNote(true),
							className: "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] eink-dark:hover:bg-white/15 whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StickyNote, {
								className: "w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-current eink-dark:text-current",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: annotation.noteText ? "Edit Note" : "Add Note" })]
						}),
						!canEdit && onSendToStudyNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": "inspector-send-to-note-btn",
							onClick: () => handleSendToStudy(),
							className: studyChipClass,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
								className: "w-3.5 h-3.5 text-[var(--vade-accent-text)] eink:text-current eink-dark:text-current",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Study Note" })]
						}),
						annotation.kind !== "ink" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								onCreateFlashcard(annotation.noteText ? `${resolvedText}\n\nNote: ${annotation.noteText}` : resolvedText, annotation.pageNumber);
								onClose();
							},
							className: "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] eink-dark:hover:bg-white/15 whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquarePlus, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Make Flashcard" })]
						})
					]
				}), canEdit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => {
						onDeleteAnnotation(annotation.id);
						onClose();
					},
					className: "relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 eink:text-black eink-dark:text-white hover:bg-rose-50 dark:hover:bg-rose-950/30 eink-dark:hover:bg-white/15 whitespace-nowrap",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
						className: "w-3.5 h-3.5",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Remove" })]
				})]
			})
		]
	});
});
ReaderAnnotationInspector.displayName = "ReaderAnnotationInspector";
export { ReaderAnnotationInspector };
