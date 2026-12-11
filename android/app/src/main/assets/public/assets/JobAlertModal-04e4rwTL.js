import { n as __toESM } from "./rolldown-runtime-C78Zp_UF.js";
import { i as require_react, t as require_jsx_runtime } from "./react-vendor-CWbqSnoh.js";
import { Ht as Copy, P as RefreshCw, Yt as CircleX, an as Check, d as TriangleAlert, ht as Info, r as X } from "./ui-vendor-qGPtsrPQ.js";
import { t as useBackHandler } from "./backNavigation-DcH8YYhD.js";
import { t as useDialogFocus } from "./focusManagement-BWsW1hTO.js";
import { n as useScrollLock } from "./scrollLock-ebcE9Eb-.js";
import { t as copyTextWithFallback } from "./clipboard-ZbRLLtnZ.js";
// src/components/JobAlertModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
/**
* Accessible pop-up dialog shown whenever a background task or job
* (indexing, batch relink, backup/restore, deep scan, PDF save) halts,
* encounters partial failures, or cannot finish.
*/
var JobAlertModal = ({ alert, onDismiss, onRetry }) => {
	const [copied, setCopied] = (0, import_react.useState)(false);
	const dialogRef = (0, import_react.useRef)(null);
	const copiedTimerRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		return () => {
			if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
		};
	}, []);
	useScrollLock(Boolean(alert));
	useDialogFocus(Boolean(alert), { containerRef: dialogRef });
	useBackHandler(() => {
		if (alert) {
			onDismiss();
			return true;
		}
		return false;
	}, Boolean(alert), { dismissOnEscape: true });
	if (!alert) return null;
	const effectiveRetry = onRetry ?? alert.onRetry;
	const isError = alert.severity === "error";
	const isWarning = alert.severity === "warning";
	const handleCopyDetails = async () => {
		const payload = [
			`${alert.title}`,
			`${alert.summary}`,
			...alert.details ?? []
		].join("\n");
		if (await copyTextWithFallback(payload)) {
			setCopied(true);
			if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
			copiedTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "alertdialog",
		"aria-modal": "true",
		"aria-labelledby": "vade-job-alert-title",
		"aria-describedby": "vade-job-alert-summary",
		"data-testid": "job-alert-modal",
		"data-severity": alert.severity,
		className: "fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px] eink:bg-black/35 eink-dark:bg-black/80 overscroll-none vade-backdrop-in",
		onClick: onDismiss,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: dialogRef,
			onClick: (e) => e.stopPropagation(),
			className: "w-full max-w-md max-h-[85dvh] flex flex-col overflow-hidden rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl vade-modal-in",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between gap-3 px-5 pt-5 pb-3 border-b border-slate-100 dark:border-[#232B35] eink:border-black/25 eink-dark:border-white/30",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start gap-3 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: `shrink-0 mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl border ${isError ? "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-900/60 eink:bg-white eink:text-black eink:border-black eink-dark:bg-black eink-dark:text-white eink-dark:border-white" : isWarning ? "bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-900/60 eink:bg-white eink:text-black eink:border-black eink-dark:bg-black eink-dark:text-white eink-dark:border-white" : "bg-[var(--vade-accent-soft)] text-[var(--vade-accent-muted)] border-[var(--vade-accent-border)] eink:bg-white eink:text-black eink:border-black eink-dark:bg-black eink-dark:text-white eink-dark:border-white"}`,
							children: isError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "w-5 h-5" }) : isWarning ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-5 h-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, { className: "w-5 h-5" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-[#98A6B5] eink:text-black/75 eink-dark:text-white/80",
								children: isError ? "Task Halted" : isWarning ? "Task Completed With Warnings" : "Task Update"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								id: "vade-job-alert-title",
								className: "text-base font-semibold text-slate-900 dark:text-[#E8EDF2] eink:text-black eink-dark:text-white leading-snug break-words",
								children: alert.title
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onDismiss,
						"aria-label": "Close alert",
						className: "vade-icon-btn shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					"data-vade-scroll-container": "true",
					className: "flex-1 overflow-y-auto overscroll-contain px-5 py-4 space-y-3 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						id: "vade-job-alert-summary",
						className: "text-sm leading-relaxed text-slate-700 dark:text-[#C5D0DC] eink:text-black eink-dark:text-white break-words",
						children: alert.summary
					}), alert.details && alert.details.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-[var(--vade-border)] eink:border-black eink-dark:border-white bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black p-3 space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-[#8E9CAC] eink:text-black eink-dark:text-white",
								children: [
									"Diagnostics (",
									alert.details.length,
									")"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleCopyDetails,
								className: "vade-btn-ghost !min-h-[30px] !px-2.5 !py-1 text-[11px]",
								children: [copied ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3 h-3" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-3 h-3" }), copied ? "Copied" : "Copy"]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							"data-vade-scroll-container": "true",
							className: "space-y-1.5 text-xs font-mono text-slate-700 dark:text-[#B9C5D3] eink:text-black eink-dark:text-white max-h-48 overflow-y-auto overscroll-contain pr-1",
							children: alert.details.map((line, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "leading-relaxed break-words",
								children: ["• ", line]
							}, idx))
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-end gap-2 px-5 py-3.5 border-t border-[var(--vade-border-subtle)] eink:border-black/25 eink-dark:border-white/30 bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black",
					children: [effectiveRetry && alert.retryLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-testid": "job-alert-retry-btn",
						onClick: () => {
							onDismiss();
							effectiveRetry();
						},
						className: "vade-btn-secondary text-xs font-semibold",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3.5 h-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: alert.retryLabel })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-testid": "job-alert-dismiss-btn",
						onClick: onDismiss,
						className: "vade-btn-primary text-xs",
						children: "Got it"
					})]
				})
			]
		})
	});
};
export { JobAlertModal };
