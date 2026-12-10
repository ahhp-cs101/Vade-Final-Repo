import { n as __toESM } from "./rolldown-runtime-C78Zp_UF.js";
import { i as require_react, t as require_jsx_runtime } from "./react-vendor-CWbqSnoh.js";
import { d as TriangleAlert, f as Trash2, r as X } from "./ui-vendor-CDnfzs-w.js";
import { t as useBackHandler } from "./backNavigation-DcH8YYhD.js";
import { t as useDialogFocus } from "./focusManagement-BWsW1hTO.js";
import { n as useScrollLock } from "./scrollLock-ebcE9Eb-.js";
// src/components/DeleteBookModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var DeleteBookModal = ({ impact, onClose, onConfirm }) => {
	const [deleteLinkedCards, setDeleteLinkedCards] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const dialogRef = (0, import_react.useRef)(null);
	const open = Boolean(impact);
	useScrollLock(open);
	useDialogFocus(open, { containerRef: dialogRef });
	useBackHandler(() => {
		if (open && !busy) {
			onClose();
			return true;
		}
		return false;
	}, open, { dismissOnEscape: true });
	if (!impact) return null;
	const handleConfirm = async () => {
		setBusy(true);
		try {
			await onConfirm(impact.bookId, { deleteLinkedCards });
			setDeleteLinkedCards(false);
			onClose();
		} finally {
			setBusy(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "delete-book-modal-title",
		"data-testid": "delete-book-modal",
		onClick: (e) => {
			if (e.target === e.currentTarget && !busy) onClose();
		},
		className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 overscroll-none vade-backdrop-in",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: dialogRef,
			className: "w-full sm:max-w-md vade-vv-sheet-max-h flex flex-col rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#26303B] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe vade-sheet-up sm:vade-modal-in",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-5 py-4 border-b border-slate-200 dark:border-[#232B35] eink:border-black eink-dark:border-white flex items-start justify-between gap-3 shrink-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-2.5 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-0.5 w-8 h-8 rounded-xl bg-rose-500/12 text-rose-700 dark:text-rose-400 eink:bg-white eink:border eink:border-black eink:text-black eink-dark:bg-black eink-dark:border eink-dark:border-white eink-dark:text-white flex items-center justify-center shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
							className: "w-4 h-4",
							"aria-hidden": "true"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "delete-book-modal-title",
							className: "font-display text-base sm:text-lg font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white",
							children: "Remove Textbook"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
							children: impact.bookTitle
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: busy,
					"aria-label": "Cancel textbook removal",
					onClick: onClose,
					className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1E2630] shrink-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				"data-vade-scroll-container": "true",
				className: "flex-1 overflow-y-auto overscroll-contain p-5 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-slate-200/80 dark:border-[#1E252D] eink:border eink:border-black eink-dark:border eink-dark:border-white p-3.5 text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white space-y-1 break-words",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
							children: "Removing this volume clears its local PDF cache, search index, and:"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-mono-num text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300",
							children: [
								impact.annotationCount,
								" highlight",
								impact.annotationCount === 1 ? "" : "s",
								" ·",
								" ",
								impact.bookmarkCount,
								" pinned bookmark",
								impact.bookmarkCount === 1 ? "" : "s",
								" ·",
								" ",
								impact.linkedCardCount,
								" linked flashcard",
								impact.linkedCardCount === 1 ? "" : "s",
								impact.exclusiveImageBlobIds.length > 0 ? ` · ${impact.exclusiveImageBlobIds.length} snipped diagram${impact.exclusiveImageBlobIds.length === 1 ? "" : "s"}` : ""
							]
						})]
					}),
					impact.linkedCardCount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						role: "radiogroup",
						"aria-label": "Linked flashcards cleanup choice",
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							role: "radio",
							"aria-checked": !deleteLinkedCards,
							"data-testid": "delete-choice-keep-cards",
							onClick: () => setDeleteLinkedCards(false),
							className: `w-full text-left p-3 rounded-xl border transition-colors break-words ${!deleteLinkedCards ? "border-[#1E4D45] bg-[#1E4D45]/[0.05] dark:border-[#4DA897] dark:bg-[#4DA897]/10 eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white eink-dark:bg-black" : "border-slate-200 dark:border-[#2A333E] eink:border-neutral-400 eink-dark:border-neutral-600"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white",
								children: [
									"Remove Textbook Only (Keep ",
									impact.linkedCardCount,
									" Flashcard",
									impact.linkedCardCount === 1 ? "" : "s",
									")"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
								children: "Preserves your FSRS review schedule and snipped diagram images in Review."
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							role: "radio",
							"aria-checked": deleteLinkedCards,
							"data-testid": "delete-choice-delete-cards",
							onClick: () => setDeleteLinkedCards(true),
							className: `w-full text-left p-3 rounded-xl border transition-colors break-words ${deleteLinkedCards ? "border-rose-500 bg-rose-50/70 dark:border-rose-400 dark:bg-rose-950/25 eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white eink-dark:bg-black" : "border-slate-200 dark:border-[#2A333E] eink:border-neutral-400 eink-dark:border-neutral-600"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white",
								children: "Delete Textbook & Linked Flashcards"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
								children: [
									"Also deletes ",
									impact.linkedCardCount,
									" flashcard",
									impact.linkedCardCount === 1 ? "" : "s",
									impact.exclusiveImageBlobIds.length > 0 ? ` and reclaims ${impact.exclusiveImageBlobIds.length} unreferenced diagram image${impact.exclusiveImageBlobIds.length === 1 ? "" : "s"}.` : "."
								]
							})]
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 break-words",
						children: "No flashcards are linked to this textbook. Your original PDF on device storage is never deleted."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-[#1E252D] eink:border-black eink-dark:border-white",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: busy,
							onClick: onClose,
							className: "min-h-[40px] px-4 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F]",
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: busy,
							"data-testid": "confirm-delete-book-btn",
							onClick: () => void handleConfirm(),
							className: "inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-rose-600 hover:bg-rose-700 eink:bg-black eink-dark:bg-white text-white eink-dark:text-black text-xs font-semibold transition-colors disabled:opacity-60",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: busy ? "Removing…" : deleteLinkedCards && impact.linkedCardCount > 0 ? "Delete Book & Cards" : "Remove Textbook" })]
						})]
					})
				]
			})]
		})
	});
};
export { DeleteBookModal };
