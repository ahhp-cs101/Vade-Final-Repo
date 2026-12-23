const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/ankiApkg-m2b16JJg.js","assets/rolldown-runtime-CdJHXlWv.js","assets/browser-DZti6xSh.js","assets/preload-helper-DCCMlpyX.js"])))=>i.map(i=>d[i]);
import { r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { i as require_react, t as require_jsx_runtime } from "./react-vendor-EPqYEHRJ.js";
import { B as Plus, G as Pencil, Ht as Eye, S as Square, Ut as EyeOff, bn as BookOpen, c as Undo2, f as Trash2, k as Search, o as Volume2, on as CircleCheck, qt as Download, s as Upload } from "./ui-vendor-CY2dek4P.js";
import { A as getCardImageBlob } from "./vadeStorage-C9VBYOf4.js";
import { t as blobToDataUrl } from "./cardImageCodec-B2cUNiXE.js";
import { w as resolveReviewQueueState, x as previewFsrsIntervals } from "./topicEngine-DOO-oYna.js";
import { n as computeReviewArchiveCounts, r as filterReviewArchiveCards } from "./reviewArchiveFilter-QRFamN2E.js";
import { t as useBackHandler } from "./backNavigation-Dy65qZnq.js";
import { o as resolveReviewShortcutAction, r as isEditableEventTarget } from "./ergonomicsPreferences-DzUkjaSL.js";
import { c as MarkdownRichText } from "./NoteStyledCanvas-C34Lf35q.js";
import { t as UnifiedMarkdownEditor } from "./UnifiedMarkdownEditor-C3U5RYHO.js";
import { a as isClozeCardText } from "./smartClozeEngine-DHHmfETb.js";
import { x as saveTextFileWithAndroidSafFallback } from "./nativeSafBridge-Cyzr51NX.js";
import { n as useKeyboardViewport } from "./keyboardViewport-CfAlrmqE.js";
import { p as loadSpeechPreferences } from "./speechPreferences-DyIPaLSp.js";
import { i as speakClinicalPassage, o as stopAllActiveVadeSpeech, r as openAndroidTtsSettings } from "./hybridSpeechEngine-C4Wi6jGt.js";
import { t as __vitePreload } from "./preload-helper-DCCMlpyX.js";
// src/lib/cardImagePreloadCache.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var DEFAULT_MAX_CARD_IMAGE_URLS = 6;
function createCardImagePreloadCache(options = {}) {
	const maxEntries = Math.max(1, options.maxEntries ?? DEFAULT_MAX_CARD_IMAGE_URLS);
	const loadBlob = options.loadBlob ?? getCardImageBlob;
	const createObjectUrl = options.createObjectUrl ?? ((blob) => URL.createObjectURL(blob));
	const revokeObjectUrl = options.revokeObjectUrl ?? ((url) => {
		try {
			URL.revokeObjectURL(url);
		} catch {}
	});
	const urlCache = /* @__PURE__ */ new Map();
	const inFlight = /* @__PURE__ */ new Map();
	const touch = (blobId, url) => {
		urlCache.delete(blobId);
		urlCache.set(blobId, url);
	};
	const evictOldestIfNeeded = () => {
		while (urlCache.size > maxEntries) {
			const oldest = urlCache.entries().next();
			if (oldest.done) break;
			const [oldestId, oldestUrl] = oldest.value;
			urlCache.delete(oldestId);
			revokeObjectUrl(oldestUrl);
		}
	};
	const getCachedUrl = (blobId) => {
		if (!blobId) return void 0;
		const hit = urlCache.get(blobId);
		if (!hit) return void 0;
		touch(blobId, hit);
		return hit;
	};
	const loadOrGetUrl = async (blobId) => {
		if (!blobId) return void 0;
		const cached = getCachedUrl(blobId);
		if (cached) return cached;
		const existingPromise = inFlight.get(blobId);
		if (existingPromise) return existingPromise;
		const promise = (async () => {
			try {
				const blob = await loadBlob(blobId);
				if (!blob) return void 0;
				const nextUrl = createObjectUrl(blob);
				touch(blobId, nextUrl);
				evictOldestIfNeeded();
				return nextUrl;
			} catch {
				return;
			} finally {
				inFlight.delete(blobId);
			}
		})();
		inFlight.set(blobId, promise);
		return promise;
	};
	const preloadIds = async (blobIds) => {
		const unique = [];
		for (const id of blobIds) {
			if (!id || unique.includes(id)) continue;
			unique.push(id);
			if (unique.length >= maxEntries) break;
		}
		await Promise.all(unique.map((id) => loadOrGetUrl(id)));
	};
	const evict = (blobId) => {
		if (!blobId) return;
		const existing = urlCache.get(blobId);
		if (existing) {
			urlCache.delete(blobId);
			revokeObjectUrl(existing);
		}
	};
	const clear = () => {
		for (const url of urlCache.values()) revokeObjectUrl(url);
		urlCache.clear();
	};
	return {
		getCachedUrl,
		loadOrGetUrl,
		preloadIds,
		evict,
		clear,
		size: () => urlCache.size
	};
}
var defaultCache = createCardImagePreloadCache();
function getCachedCardImageUrl(blobId) {
	return defaultCache.getCachedUrl(blobId);
}
function loadOrGetCardImageUrl(blobId) {
	return defaultCache.loadOrGetUrl(blobId);
}
function preloadCardImageIds(blobIds) {
	return defaultCache.preloadIds(blobIds);
}
/**
* Selects the active card + next `lookaheadCount` queued due cards' diagram blob IDs
* so occluded diagrams render synchronously with zero pop-in on card transitions.
*/
function selectUpcomingCardImageBlobIds(dueCards, activeCardId, lookaheadCount = 2) {
	if (dueCards.length === 0) return [];
	const startIdx = activeCardId ? Math.max(0, dueCards.findIndex((c) => c.id === activeCardId)) : 0;
	const maxSlice = Math.max(1, 1 + lookaheadCount);
	const out = [];
	for (let i = startIdx; i < dueCards.length && out.length < maxSlice; i++) {
		const blobId = dueCards[i]?.imageBlobId;
		if (blobId && !out.includes(blobId)) out.push(blobId);
	}
	return out;
}
// src/components/CardDiagramView.tsx
var import_jsx_runtime = require_jsx_runtime();
var CardDiagramView = ({ card, revealedAll = false, compact = false }) => {
	const [resolvedUrl, setResolvedUrl] = (0, import_react.useState)(() => card.imageBlobId ? getCachedCardImageUrl(card.imageBlobId) ?? card.imageDataUrl : card.imageDataUrl);
	const [revealedMaskIds, setRevealedMaskIds] = (0, import_react.useState)(() => /* @__PURE__ */ new Set());
	const [rehiddenAfterReveal, setRehiddenAfterReveal] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setRevealedMaskIds(/* @__PURE__ */ new Set());
		setRehiddenAfterReveal(false);
	}, [card.id]);
	(0, import_react.useEffect)(() => {
		if (!revealedAll) setRehiddenAfterReveal(false);
	}, [revealedAll]);
	(0, import_react.useEffect)(() => {
		let active = true;
		if (card.imageBlobId) {
			const immediateHit = getCachedCardImageUrl(card.imageBlobId);
			if (immediateHit) {
				setResolvedUrl(immediateHit);
				return () => {
					active = false;
				};
			}
			loadOrGetCardImageUrl(card.imageBlobId).then((url) => {
				if (!active) return;
				setResolvedUrl(url ?? card.imageDataUrl);
			}).catch(() => {
				if (active) setResolvedUrl(card.imageDataUrl);
			});
		} else setResolvedUrl(card.imageDataUrl);
		return () => {
			active = false;
		};
	}, [card.imageBlobId, card.imageDataUrl]);
	if (!resolvedUrl) return null;
	const masks = card.occlusionMasks ?? [];
	const hasMasks = masks.length > 0;
	if (compact) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-3 relative inline-block rounded-lg overflow-hidden border border-[var(--vade-border)] eink:border-black eink-dark:border-white bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: resolvedUrl,
			alt: `Diagram for ${card.topicTitle}`,
			referrerPolicy: "no-referrer",
			className: "block max-h-40 w-auto object-contain eink-monochrome-media"
		}), hasMasks && masks.map((mask, idx) => {
			const isTarget = !card.activeOcclusionMaskId || card.activeOcclusionMaskId === mask.id;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				style: {
					left: `${mask.x * 100}%`,
					top: `${mask.y * 100}%`,
					width: `${mask.width * 100}%`,
					height: `${mask.height * 100}%`
				},
				className: `absolute rounded-[3px] flex items-center justify-center text-[9px] font-mono-num font-bold text-white eink-dark:text-black ${isTarget ? "bg-[#D97706]/85 border border-amber-200/80 eink:bg-black eink:border-black eink-dark:bg-white eink-dark:border-white" : "bg-slate-700/75 border border-slate-400/60 eink:bg-neutral-700 eink:border-black eink-dark:bg-neutral-300 eink-dark:border-white"}`,
				children: idx + 1
			}, mask.id);
		})]
	});
	const toggleMask = (maskId) => {
		setRevealedMaskIds((prev) => {
			const next = new Set(prev);
			if (next.has(maskId)) next.delete(maskId);
			else next.add(maskId);
			return next;
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-5 space-y-2",
		"data-testid": "card-diagram-view",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "rounded-xl overflow-hidden border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black flex justify-center p-1.5",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative inline-block max-w-full",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: resolvedUrl,
					alt: `Snipped clinical diagram from ${card.topicTitle}`,
					referrerPolicy: "no-referrer",
					className: "block max-w-full max-h-80 w-auto h-auto rounded-lg eink-monochrome-media"
				}), hasMasks && masks.map((mask, idx) => {
					const isTarget = !card.activeOcclusionMaskId || card.activeOcclusionMaskId === mask.id;
					const isIndividuallyRevealed = revealedMaskIds.has(mask.id);
					const isMaskRevealed = revealedAll && !rehiddenAfterReveal || isIndividuallyRevealed;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-testid": "review-occlusion-mask",
						"data-revealed": isMaskRevealed ? "true" : "false",
						"aria-label": isMaskRevealed ? `Occlusion mask ${idx + 1} revealed. Tap to hide again` : `Tap to reveal occlusion mask ${idx + 1}`,
						onClick: () => toggleMask(mask.id),
						style: {
							left: `${mask.x * 100}%`,
							top: `${mask.y * 100}%`,
							width: `${mask.width * 100}%`,
							height: `${mask.height * 100}%`
						},
						className: `absolute rounded-[4px] flex items-center justify-center transition-all duration-150 cursor-pointer ${isMaskRevealed ? isTarget ? "bg-transparent border-2 border-dashed border-amber-500/80 eink:border-black eink-dark:border-white" : "bg-transparent border border-dashed border-slate-400/60 eink:border-neutral-600 eink-dark:border-neutral-400" : isTarget ? "bg-[#D97706] hover:bg-[#B45309] eink:bg-black eink:hover:bg-neutral-800 eink-dark:bg-white eink-dark:hover:bg-neutral-200 border border-amber-200/90 eink:border-black eink-dark:border-white shadow-md" : "bg-[#334155] hover:bg-[#475569] eink:bg-neutral-700 eink-dark:bg-neutral-300 border border-slate-400/70 eink:border-black eink-dark:border-white shadow-sm"}`,
						children: !isMaskRevealed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-mono-num text-xs font-bold text-white eink-dark:text-black drop-shadow-xs",
							children: idx + 1
						})
					}, mask.id);
				})]
			})
		}), hasMasks && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 px-0.5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
				"Tap any numbered box to peek · ",
				masks.length,
				" occlusion mask",
				masks.length === 1 ? "" : "s"
			] }), revealedAll && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => setRehiddenAfterReveal((v) => !v),
				className: "inline-flex items-center gap-1 font-medium text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white hover:underline",
				children: rehiddenAfterReveal ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
					className: "w-3 h-3",
					"aria-hidden": "true"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Reveal all" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, {
					className: "w-3 h-3",
					"aria-hidden": "true"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Re-hide masks" })] })
			})]
		})]
	});
};
// src/components/ReviewView.tsx
var RATING_BUTTONS = [
	{
		rating: "again",
		label: "Again",
		shortcutKey: "1",
		toneClass: "border-rose-300/80 dark:border-rose-900/70 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-rose-800 dark:text-rose-300 eink:text-black eink-dark:text-white eink:bg-white eink-dark:bg-black hover:bg-rose-50 dark:hover:bg-rose-950/40 eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900"
	},
	{
		rating: "hard",
		label: "Hard",
		shortcutKey: "2",
		toneClass: "border-amber-300/80 dark:border-amber-900/70 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-amber-800 dark:text-amber-300 eink:text-black eink-dark:text-white eink:bg-white eink-dark:bg-black hover:bg-amber-50 dark:hover:bg-amber-950/40 eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900"
	},
	{
		rating: "good",
		label: "Good",
		shortcutKey: "3",
		toneClass: "border-[var(--vade-accent-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white hover:bg-[var(--vade-accent-tint)] eink:hover:bg-neutral-800 eink-dark:hover:bg-neutral-200"
	},
	{
		rating: "easy",
		label: "Easy",
		shortcutKey: "4",
		toneClass: "border-slate-300 dark:border-slate-700 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white eink:bg-white eink-dark:bg-black hover:bg-slate-100 dark:hover:bg-slate-800/70 eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900"
	}
];
var ARCHIVE_PAGE_STEP = 40;
var ReviewView = ({ cards, books, onGradeCard, onUpdateCard, onDeleteCard, onJumpToSource, onAddManualCard, onImportCards, onOpenSmartCloze, onNotify, speechPreferences, shortcutsDisabled = false, nowMs, canUndoGrade = false, lastGradedRating = null, onUndoGrade }) => {
	const [subMode, setSubMode] = (0, import_react.useState)("queue");
	const [revealed, setRevealed] = (0, import_react.useState)(false);
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const deferredSearchQuery = (0, import_react.useDeferredValue)(searchQuery);
	const [archiveScope, setArchiveScope] = (0, import_react.useState)("all");
	const [archiveBookId, setArchiveBookId] = (0, import_react.useState)("all");
	const [archiveVisibleLimit, setArchiveVisibleLimit] = (0, import_react.useState)(ARCHIVE_PAGE_STEP);
	const [showAddForm, setShowAddForm] = (0, import_react.useState)(false);
	const [manualFront, setManualFront] = (0, import_react.useState)("");
	const [manualBack, setManualBack] = (0, import_react.useState)("");
	const [formError, setFormError] = (0, import_react.useState)("");
	const [editingCardId, setEditingCardId] = (0, import_react.useState)(null);
	const [editFront, setEditFront] = (0, import_react.useState)("");
	const [editBack, setEditBack] = (0, import_react.useState)("");
	const [editTopicTitle, setEditTopicTitle] = (0, import_react.useState)("");
	const [editError, setEditError] = (0, import_react.useState)("");
	const [earlyReviewCardId, setEarlyReviewCardId] = (0, import_react.useState)(null);
	const [fallbackNow, setFallbackNow] = (0, import_react.useState)(() => Date.now());
	const [speakingSection, setSpeakingSection] = (0, import_react.useState)(null);
	const speechSessionRef = (0, import_react.useRef)(null);
	const speechRunNonceRef = (0, import_react.useRef)(0);
	const autoReadCardIdRef = (0, import_react.useRef)(null);
	const ankiFileInputRef = (0, import_react.useRef)(null);
	const [ankiBusy, setAnkiBusy] = (0, import_react.useState)(false);
	const { isCompactLandscape } = useKeyboardViewport();
	const effectiveSpeechPrefs = (0, import_react.useMemo)(() => speechPreferences ?? loadSpeechPreferences(), [speechPreferences]);
	const stopCardSpeech = (0, import_react.useCallback)(() => {
		speechRunNonceRef.current += 1;
		if (speechSessionRef.current) {
			speechSessionRef.current.stop();
			speechSessionRef.current = null;
		} else stopAllActiveVadeSpeech();
		setSpeakingSection(null);
	}, []);
	(0, import_react.useEffect)(() => {
		return () => {
			speechRunNonceRef.current += 1;
			if (speechSessionRef.current) {
				speechSessionRef.current.stop();
				speechSessionRef.current = null;
			}
			stopAllActiveVadeSpeech();
		};
	}, []);
	(0, import_react.useEffect)(() => {
		if (typeof nowMs === "number") return;
		const id = window.setInterval(() => setFallbackNow(Date.now()), 15e3);
		return () => window.clearInterval(id);
	}, [nowMs]);
	const effectiveNow = typeof nowMs === "number" ? nowMs : fallbackNow;
	useBackHandler(() => {
		if (editingCardId) {
			setEditingCardId(null);
			setEditError("");
			return true;
		}
		if (showAddForm) {
			setShowAddForm(false);
			return true;
		}
		return false;
	}, showAddForm || Boolean(editingCardId), { dismissOnEscape: true });
	const { dueCards, nextUpcomingCard, nextUpcomingMinutes, activeCard, isEarlyReview, intervals } = (0, import_react.useMemo)(() => {
		const queue = resolveReviewQueueState(cards, effectiveNow, earlyReviewCardId);
		return {
			...queue,
			intervals: queue.activeCard ? previewFsrsIntervals(queue.activeCard, effectiveNow) : null
		};
	}, [
		cards,
		effectiveNow,
		earlyReviewCardId
	]);
	const activeCardBookAbbreviations = (0, import_react.useMemo)(() => activeCard ? books?.find((b) => b.id === activeCard.bookId)?.abbreviations : void 0, [books, activeCard]);
	(0, import_react.useEffect)(() => {
		speechSessionRef.current?.updatePreferences(effectiveSpeechPrefs, activeCardBookAbbreviations);
	}, [effectiveSpeechPrefs, activeCardBookAbbreviations]);
	(0, import_react.useEffect)(() => {
		if (dueCards.length > 0 && earlyReviewCardId !== null) setEarlyReviewCardId(null);
	}, [dueCards.length, earlyReviewCardId]);
	(0, import_react.useEffect)(() => {
		setRevealed(false);
		setEditingCardId(null);
		setEditError("");
		stopCardSpeech();
	}, [activeCard?.id, stopCardSpeech]);
	(0, import_react.useEffect)(() => {
		if (subMode !== "queue" || showAddForm || shortcutsDisabled || Boolean(editingCardId)) stopCardSpeech();
	}, [
		subMode,
		showAddForm,
		shortcutsDisabled,
		editingCardId,
		stopCardSpeech
	]);
	(0, import_react.useEffect)(() => {
		if (subMode !== "queue") return;
		const ids = selectUpcomingCardImageBlobIds(dueCards, activeCard?.id, 2);
		if (ids.length > 0) preloadCardImageIds(ids);
	}, [
		subMode,
		dueCards,
		activeCard?.id
	]);
	(0, import_react.useEffect)(() => {
		setArchiveVisibleLimit(ARCHIVE_PAGE_STEP);
	}, [
		subMode,
		deferredSearchQuery,
		archiveScope,
		archiveBookId
	]);
	const [ttsPrompt, setTtsPrompt] = (0, import_react.useState)(null);
	const speakCardSection = (0, import_react.useCallback)((section) => {
		if (!activeCard) return;
		if (speakingSection === section) {
			stopCardSpeech();
			return;
		}
		stopCardSpeech();
		setTtsPrompt(null);
		const runNonce = ++speechRunNonceRef.current;
		const rawText = section === "front" ? activeCard.front : activeCard.back;
		const shouldMaskCloze = section === "front" && !revealed;
		setSpeakingSection(section);
		speechSessionRef.current = speakClinicalPassage({
			text: rawText,
			pageNumber: activeCard.pageNumber,
			prefs: effectiveSpeechPrefs,
			bookAbbreviations: activeCardBookAbbreviations,
			maskCloze: shouldMaskCloze,
			mediaContext: {
				title: activeCard.topicTitle || "Spaced Recall",
				subtitle: activeCard.bookTitle || "Clinical Flashcard"
			},
			onStatusChange: (snap) => {
				if (speechRunNonceRef.current !== runNonce) return;
				if (snap.status === "idle") {
					speechSessionRef.current = null;
					setSpeakingSection(null);
				}
			},
			onSpeechUnavailable: (info) => {
				if (speechRunNonceRef.current !== runNonce) return;
				speechSessionRef.current = null;
				setSpeakingSection(null);
				setTtsPrompt(info);
				onNotify?.({
					tone: "warning",
					message: info.message
				});
			},
			onComplete: () => {
				if (speechRunNonceRef.current !== runNonce) return;
				speechSessionRef.current = null;
				setSpeakingSection(null);
			}
		});
	}, [
		activeCard,
		activeCardBookAbbreviations,
		effectiveSpeechPrefs,
		onNotify,
		revealed,
		speakingSection,
		stopCardSpeech
	]);
	(0, import_react.useEffect)(() => {
		if (!activeCard) {
			autoReadCardIdRef.current = null;
			return;
		}
		if (!effectiveSpeechPrefs.autoReadReviewCards || subMode !== "queue" || showAddForm || shortcutsDisabled) return;
		if (autoReadCardIdRef.current === activeCard.id) return;
		autoReadCardIdRef.current = activeCard.id;
		const runNonce = ++speechRunNonceRef.current;
		const rawText = activeCard.front;
		setSpeakingSection("front");
		speechSessionRef.current = speakClinicalPassage({
			text: rawText,
			pageNumber: activeCard.pageNumber,
			prefs: effectiveSpeechPrefs,
			bookAbbreviations: activeCardBookAbbreviations,
			maskCloze: true,
			mediaContext: {
				title: activeCard.topicTitle || "Spaced Recall",
				subtitle: activeCard.bookTitle || "Clinical Flashcard"
			},
			onStatusChange: (snap) => {
				if (speechRunNonceRef.current !== runNonce) return;
				if (snap.status === "idle") {
					speechSessionRef.current = null;
					setSpeakingSection(null);
				}
			},
			onSpeechUnavailable: (info) => {
				if (speechRunNonceRef.current !== runNonce) return;
				speechSessionRef.current = null;
				setSpeakingSection(null);
				setTtsPrompt(info);
			},
			onComplete: () => {
				if (speechRunNonceRef.current !== runNonce) return;
				speechSessionRef.current = null;
				setSpeakingSection(null);
			}
		});
	}, [
		activeCard,
		activeCardBookAbbreviations,
		effectiveSpeechPrefs,
		shortcutsDisabled,
		showAddForm,
		subMode
	]);
	const archiveCounts = (0, import_react.useMemo)(() => computeReviewArchiveCounts(cards, effectiveNow), [cards, effectiveNow]);
	const archiveBookOptions = (0, import_react.useMemo)(() => {
		const seen = /* @__PURE__ */ new Map();
		for (const c of cards) if (c.bookId !== "__study_note__" && c.bookId !== "manual" && !seen.has(c.bookId)) seen.set(c.bookId, c.bookTitle);
		return Array.from(seen.entries()).map(([id, title]) => ({
			id,
			title
		}));
	}, [cards]);
	const filteredArchive = (0, import_react.useMemo)(() => filterReviewArchiveCards(cards, {
		query: deferredSearchQuery,
		scope: archiveScope,
		bookId: archiveBookId,
		nowMs: effectiveNow
	}), [
		cards,
		deferredSearchQuery,
		archiveScope,
		archiveBookId,
		effectiveNow
	]);
	const visibleArchiveCards = (0, import_react.useMemo)(() => filteredArchive.slice(0, archiveVisibleLimit), [filteredArchive, archiveVisibleLimit]);
	const startEditingCard = (card) => {
		stopCardSpeech();
		setEditingCardId(card.id);
		setEditFront(card.front);
		setEditBack(card.back);
		setEditTopicTitle(card.topicTitle);
		setEditError("");
	};
	const cancelEditingCard = () => {
		setEditingCardId(null);
		setEditError("");
	};
	const handleSaveCardEdit = (e, cardId) => {
		e.preventDefault();
		if (!onUpdateCard) return;
		if (editFront.trim().length < 2 || editBack.trim().length < 2) {
			setEditError("Enter both a clinical prompt and answer (at least 2 characters each).");
			return;
		}
		onUpdateCard(cardId, {
			front: editFront.trim(),
			back: editBack.trim(),
			topicTitle: editTopicTitle.trim() || void 0
		});
		setEditingCardId(null);
		setEditError("");
		onNotify?.({
			tone: "success",
			message: "Flashcard updated."
		});
	};
	const handleGrade = (rating) => {
		if (!activeCard) return;
		autoReadCardIdRef.current = null;
		stopCardSpeech();
		onGradeCard(activeCard.id, rating);
		setEarlyReviewCardId(null);
		setRevealed(false);
	};
	const handleUndo = () => {
		if (!canUndoGrade || !onUndoGrade) return;
		autoReadCardIdRef.current = null;
		stopCardSpeech();
		onUndoGrade();
		setEarlyReviewCardId(null);
		setRevealed(false);
	};
	(0, import_react.useEffect)(() => {
		if (shortcutsDisabled || subMode !== "queue" || showAddForm || Boolean(editingCardId)) return;
		const undoAvailable = Boolean(canUndoGrade && onUndoGrade);
		if (!activeCard && !undoAvailable) return;
		const handleKeyDown = (e) => {
			if (document.querySelector("[role=\"dialog\"]")) return;
			const isUndoChord = (e.metaKey || e.ctrlKey) && !e.altKey && (e.key === "z" || e.key === "Z");
			const action = resolveReviewShortcutAction(e.key, {
				revealed,
				hasActiveCard: Boolean(activeCard),
				hasSourcePage: Boolean(activeCard && activeCard.bookId !== "manual"),
				isTypingInInput: isEditableEventTarget(e.target),
				hasModifierKey: Boolean(e.metaKey || e.ctrlKey || e.altKey),
				canUndo: undoAvailable,
				isUndoChord
			});
			if (!action) return;
			e.preventDefault();
			if (action.type === "reveal") setRevealed(true);
			else if (action.type === "grade" && activeCard) {
				stopCardSpeech();
				onGradeCard(activeCard.id, action.rating);
				setRevealed(false);
			} else if (action.type === "open_source" && activeCard) {
				stopCardSpeech();
				onJumpToSource(activeCard.bookId, activeCard.pageNumber, activeCard.topicId);
			} else if (action.type === "undo" && onUndoGrade) {
				stopCardSpeech();
				onUndoGrade();
				setRevealed(false);
			}
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [
		shortcutsDisabled,
		subMode,
		showAddForm,
		editingCardId,
		activeCard,
		revealed,
		canUndoGrade,
		onUndoGrade,
		onGradeCard,
		onJumpToSource,
		stopCardSpeech
	]);
	const formatCardFieldMd = (label, text) => {
		if (!text.includes("\n")) return `- **${label}:** ${text}`;
		return `- **${label}:**\n\n${text.replace(/\r\n?/g, "\n").split("\n").map((line) => line.trim() ? `  ${line}` : "").join("\n")}`;
	};
	const handleExportMarkdown = () => {
		const md = cards.map((c) => `### ${c.topicTitle} (${c.bookTitle}, p. ${c.pageNumber})\n${formatCardFieldMd("Prompt", c.front)}\n${formatCardFieldMd("Answer", c.back)}\n`).join("\n");
		const fileName = `vade_clinical_pearls_${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.md`;
		saveTextFileWithAndroidSafFallback(fileName, md, "text/markdown");
		onNotify?.({
			tone: "success",
			message: `Exported ${cards.length} flashcard${cards.length === 1 ? "" : "s"} to Markdown.`
		});
	};
	const handleExportAnkiApkg = async () => {
		if (cards.length === 0 || ankiBusy) return;
		setAnkiBusy(true);
		try {
			const { exportCardsToApkg, triggerBinaryDownload } = await __vitePreload(async () => {
				const { exportCardsToApkg, triggerBinaryDownload } = await import("./ankiApkg-m2b16JJg.js");
				return {
					exportCardsToApkg,
					triggerBinaryDownload
				};
			}, __vite__mapDeps([0,1,2,3]));
			const result = await exportCardsToApkg({
				deckName: "Vade Clinical Recall",
				cards,
				resolveCardImageDataUrl: async (card) => {
					if (!card.imageBlobId) return null;
					const blob = await getCardImageBlob(card.imageBlobId);
					return blob ? blobToDataUrl(blob) : null;
				}
			});
			triggerBinaryDownload(result.bytes, result.fileName, "application/octet-stream");
			onNotify?.({
				tone: "success",
				message: `Exported ${result.exportedCount} card${result.exportedCount === 1 ? "" : "s"} (${result.mediaCount} media) to ${result.fileName}.`
			});
		} catch (err) {
			onNotify?.({
				tone: "error",
				message: err instanceof Error ? err.message : "Could not export Anki .apkg deck."
			});
		} finally {
			setAnkiBusy(false);
		}
	};
	const handleImportAnkiApkgFile = async (e) => {
		const file = e.target.files?.[0];
		e.target.value = "";
		if (!file || !onImportCards) return;
		setAnkiBusy(true);
		try {
			const buf = await file.arrayBuffer();
			const { importCardsFromApkg } = await __vitePreload(async () => {
				const { importCardsFromApkg } = await import("./ankiApkg-m2b16JJg.js");
				return { importCardsFromApkg };
			}, __vite__mapDeps([0,1,2,3]));
			const imported = await importCardsFromApkg(new Uint8Array(buf), { fallbackDeckName: file.name.replace(/\.apkg$/i, "") || "Imported Anki Deck" });
			if (imported.cards.length === 0) {
				onNotify?.({
					tone: "warning",
					message: "No importable cards were found inside that .apkg file."
				});
				return;
			}
			onImportCards(imported.cards.map((c) => ({
				bookId: c.bookId,
				bookTitle: c.bookTitle,
				topicId: c.topicId,
				topicTitle: c.topicTitle,
				pageNumber: c.pageNumber,
				front: c.front,
				back: c.back,
				...c.imageDataUrl ? { imageDataUrl: c.imageDataUrl } : void 0
			})));
			onNotify?.({
				tone: "success",
				message: `Imported ${imported.cards.length} card${imported.cards.length === 1 ? "" : "s"} from "${imported.deckName}".`
			});
		} catch (err) {
			onNotify?.({
				tone: "error",
				message: err instanceof Error ? err.message : "Could not import Anki .apkg deck."
			});
		} finally {
			setAnkiBusy(false);
		}
	};
	const handleManualSubmit = (e) => {
		e.preventDefault();
		if (manualFront.trim().length < 4 || manualBack.trim().length < 4) {
			setFormError("Enter both a clinical prompt and answer (at least 4 characters each).");
			return;
		}
		onAddManualCard(manualFront.trim(), manualBack.trim());
		setManualFront("");
		setManualBack("");
		setFormError("");
		setShowAddForm(false);
		onNotify?.({
			tone: "success",
			message: "Flashcard saved to Spaced Recall."
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-[calc(6.5rem+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] md:pb-12",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-[var(--vade-border-subtle)] eink:border-b-[1.5px] eink:border-black eink-dark:border-b-[1.5px] eink-dark:border-white",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display vade-fluid-heading font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white",
						children: "Spaced Recall"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-0.5 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300 font-mono-num",
						children: [
							dueCards.length,
							" due · ",
							cards.length,
							" total"
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2 w-full sm:w-auto",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							role: "tablist",
							"aria-label": "Review view mode",
							className: "vade-segmented-track inline-flex items-center gap-1 max-w-full",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								role: "tab",
								"aria-selected": subMode === "queue",
								onClick: () => setSubMode("queue"),
								className: `relative min-h-[34px] px-3.5 py-1.5 vade-fluid-btn font-medium rounded-lg transition-colors whitespace-nowrap before:content-[''] before:absolute before:-inset-y-1.5 before:inset-x-0 ${subMode === "queue" ? "bg-white dark:bg-[#1F2833] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs font-semibold" : "text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-800 dark:hover:text-slate-200"}`,
								children: [
									"Queue (",
									dueCards.length,
									")"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								role: "tab",
								"aria-selected": subMode === "archive",
								onClick: () => setSubMode("archive"),
								className: `relative min-h-[34px] px-3.5 py-1.5 vade-fluid-btn font-medium rounded-lg transition-colors whitespace-nowrap before:content-[''] before:absolute before:-inset-y-1.5 before:inset-x-0 ${subMode === "archive" ? "bg-white dark:bg-[#1F2833] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs font-semibold" : "text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-800 dark:hover:text-slate-200"}`,
								children: [
									"All (",
									cards.length,
									")"
								]
							})]
						}),
						subMode === "queue" && canUndoGrade && onUndoGrade && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": "review-undo-btn",
							onClick: handleUndo,
							title: lastGradedRating ? `Undo last "${lastGradedRating}" rating (Z)` : "Undo last rating (Z)",
							"aria-label": lastGradedRating ? `Undo last ${lastGradedRating} rating` : "Undo last rating",
							className: "vade-btn-secondary vade-fluid-btn",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Undo2, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Undo" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", {
									className: "hidden md:inline-flex items-center justify-center px-1.5 py-0.5 rounded border border-[var(--vade-border)] eink:border-black eink-dark:border-white text-[10px] font-mono-num text-slate-400 dark:text-slate-500 eink:text-black eink-dark:text-white",
									children: "Z"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							ref: ankiFileInputRef,
							type: "file",
							accept: ".apkg",
							className: "hidden",
							onChange: (e) => void handleImportAnkiApkgFile(e)
						}),
						onImportCards && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: ankiBusy,
							"data-testid": "review-import-apkg-btn",
							onClick: () => ankiFileInputRef.current?.click(),
							title: "Import Anki .apkg deck",
							className: "vade-btn-ghost vade-fluid-btn text-xs disabled:opacity-50",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, {
								className: "w-3.5 h-3.5 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Import .apkg" })]
						}),
						cards.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: ankiBusy,
							"data-testid": "review-export-apkg-btn",
							onClick: () => void handleExportAnkiApkg(),
							title: "Export deck to Anki .apkg",
							className: "vade-btn-ghost vade-fluid-btn text-xs disabled:opacity-50",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
								className: "w-3.5 h-3.5 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Export .apkg" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setShowAddForm((v) => !v),
							className: "vade-btn-secondary vade-fluid-btn",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
								className: "w-4 h-4 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "New" })]
						})
					]
				})]
			}),
			showAddForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleManualSubmit,
				className: `mt-4 rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white ${isCompactLandscape ? "p-3.5 space-y-3" : "mt-5 p-5 space-y-4"}`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
							children: "Add Clinical Pearl to Deck"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [onOpenSmartCloze && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									setShowAddForm(false);
									onOpenSmartCloze(manualFront.trim() || manualBack.trim() || void 0);
								},
								className: "vade-btn-secondary text-xs font-semibold border-[var(--vade-accent-border)] text-[var(--vade-accent-text)]",
								children: "Auto-Cloze Builder"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setShowAddForm(false),
								className: "vade-btn-ghost text-xs",
								children: "Cancel"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: isCompactLandscape ? "grid grid-cols-12 gap-3 items-start" : "space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `${isCompactLandscape ? "col-span-6" : ""} space-y-1.5 min-w-0`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "manual-card-front",
								className: "block text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
								children: "Clinical Question / Cue"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UnifiedMarkdownEditor, {
								editorKey: "manual-card-front",
								density: "compact",
								defaultMode: "edit",
								textareaId: "manual-card-front",
								value: manualFront,
								onChange: (next) => {
									setManualFront(next);
									setFormError("");
								},
								rows: isCompactLandscape ? 3 : manualFront.includes("\n") ? 4 : 2,
								renderVariant: "compact",
								clozeMode: "masked",
								noteTitle: "Clinical Question / Cue",
								placeholder: "Prompt (supports Markdown, {{c1::cloze}}, / commands & | tables |)...",
								ariaLabel: "Clinical question or cue",
								testIdPrefix: "manual-card-front-md"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `${isCompactLandscape ? "col-span-6" : ""} space-y-1.5 min-w-0`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "manual-card-back",
								className: "block text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
								children: "Answer / Mechanism"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UnifiedMarkdownEditor, {
								editorKey: "manual-card-back",
								density: "compact",
								defaultMode: "edit",
								textareaId: "manual-card-back",
								value: manualBack,
								onChange: (next) => {
									setManualBack(next);
									setFormError("");
								},
								rows: isCompactLandscape ? 3 : manualBack.includes("\n") ? 4 : 3,
								renderVariant: "compact",
								clozeMode: "plain",
								noteTitle: "Answer / Mechanism",
								placeholder: "Answer, Markdown list, / commands, or | comparison | table |...",
								ariaLabel: "Answer or mechanism",
								testIdPrefix: "manual-card-back-md"
							})]
						})]
					}),
					formError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-medium text-rose-600 dark:text-rose-400 eink:text-black eink-dark:text-white",
						children: formError
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex justify-end",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							className: "vade-btn-primary text-sm",
							children: "Save Card"
						})
					})
				]
			}),
			subMode === "queue" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 sm:mt-6",
				children: activeCard ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-2xl min-h-0 flex flex-col gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-5 sm:p-8 overflow-hidden",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "min-w-0 break-words",
									children: [
										activeCard.bookTitle,
										" · ",
										activeCard.topicTitle
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5 shrink-0",
									children: [
										onUpdateCard && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											"data-testid": "review-edit-active-card-btn",
											onClick: () => editingCardId === activeCard.id ? cancelEditingCard() : startEditingCard(activeCard),
											"aria-label": "Edit current flashcard",
											className: "vade-btn-ghost text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {
												className: "w-3.5 h-3.5",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: editingCardId === activeCard.id ? "Close" : "Edit" })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											"data-testid": "review-listen-front-btn",
											onClick: () => speakCardSection("front"),
											"aria-label": speakingSection === "front" ? "Stop reading prompt aloud" : "Read clinical prompt aloud",
											className: `vade-btn-secondary text-xs ${speakingSection === "front" ? "border-[var(--vade-accent)] eink:border-black eink-dark:border-white bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black" : ""}`,
											children: [speakingSection === "front" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, {
												className: "w-3.5 h-3.5 shrink-0",
												"aria-hidden": "true"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {
												className: "w-3.5 h-3.5 shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: speakingSection === "front" ? "Stop" : "Listen" })]
										}),
										activeCard.bookId !== "manual" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											"data-testid": "review-open-source-btn",
											onClick: () => {
												stopCardSpeech();
												onJumpToSource(activeCard.bookId, activeCard.pageNumber, activeCard.topicId);
											},
											className: "vade-btn-ghost -mr-1.5 text-xs font-medium text-[var(--vade-accent-muted)]",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
													className: "w-3.5 h-3.5",
													"aria-hidden": "true"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-mono-num",
													children: activeCard.bookId === "__study_note__" ? "Open Note" : `Open p. ${activeCard.pageNumber}`
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", {
													className: "hidden md:inline-flex items-center justify-center px-1.5 py-0.5 rounded border border-[var(--vade-border)] eink:border-black eink-dark:border-white text-[10px] font-mono-num text-slate-400 dark:text-slate-500 eink:text-black eink-dark:text-white",
													children: "S"
												})
											]
										})
									]
								})]
							}),
							ttsPrompt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								role: "alert",
								"data-testid": "review-tts-setup-banner",
								className: "mt-4 rounded-xl border border-amber-300 dark:border-amber-700/70 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-amber-50/80 dark:bg-amber-950/30 eink:bg-white eink-dark:bg-black px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-medium text-amber-950 dark:text-amber-100 eink:text-black eink-dark:text-white",
									children: ttsPrompt.message
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [ttsPrompt.platform === "android" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											openAndroidTtsSettings();
										},
										className: "vade-btn-primary text-[11px]",
										children: "Open Android TTS Settings"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setTtsPrompt(null),
										className: "vade-btn-ghost text-[11px]",
										children: "Dismiss"
									})]
								})]
							}),
							editingCardId === activeCard.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								onSubmit: (e) => handleSaveCardEdit(e, activeCard.id),
								"data-testid": "review-inline-edit-form",
								className: "mt-5 pt-4 border-t border-[var(--vade-border)] eink:border-black eink-dark:border-white space-y-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											htmlFor: "review-edit-topic",
											className: "block text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
											children: "Topic / Label"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											id: "review-edit-topic",
											type: "text",
											value: editTopicTitle,
											onChange: (e) => setEditTopicTitle(e.target.value),
											className: "w-full min-h-[40px] px-3 rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[var(--vade-accent-ring)]"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5 min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											htmlFor: "review-edit-front",
											className: "block text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
											children: "Clinical Question / Cue"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UnifiedMarkdownEditor, {
											editorKey: `review-edit-front:${activeCard.id}`,
											density: "compact",
											defaultMode: "edit",
											textareaId: "review-edit-front",
											value: editFront,
											onChange: (next) => {
												setEditFront(next);
												setEditError("");
											},
											rows: 3,
											renderVariant: "compact",
											clozeMode: "masked",
											noteTitle: "Clinical Question / Cue",
											ariaLabel: "Clinical question or cue",
											testIdPrefix: "review-edit-front-md"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5 min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											htmlFor: "review-edit-back",
											className: "block text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
											children: "Answer / Mechanism"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UnifiedMarkdownEditor, {
											editorKey: `review-edit-back:${activeCard.id}`,
											density: "compact",
											defaultMode: "edit",
											textareaId: "review-edit-back",
											value: editBack,
											onChange: (next) => {
												setEditBack(next);
												setEditError("");
											},
											rows: 3,
											renderVariant: "compact",
											clozeMode: "plain",
											noteTitle: "Answer / Mechanism",
											ariaLabel: "Answer or mechanism",
											testIdPrefix: "review-edit-back-md"
										})]
									}),
									editError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-medium text-rose-600 dark:text-rose-400 eink:text-black eink-dark:text-white",
										children: editError
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-end gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: cancelEditingCard,
											className: "vade-btn-ghost text-xs",
											children: "Cancel"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "submit",
											"data-testid": "review-save-edit-btn",
											className: "vade-btn-primary text-xs",
											children: "Save Changes"
										})]
									})
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-5 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs font-medium text-slate-400 dark:text-slate-500 eink:text-neutral-700 eink-dark:text-neutral-400",
											children: [
												isClozeCardText(activeCard.front) ? "Cloze Recall" : "Prompt",
												activeCard.lapses >= 2 ? ` · ${activeCard.lapses} lapses` : "",
												isEarlyReview && nextUpcomingMinutes !== null ? ` · Early learning review (due in ${nextUpcomingMinutes}m)` : ""
											]
										}), isEarlyReview && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											"data-testid": "review-exit-early-btn",
											onClick: () => setEarlyReviewCardId(null),
											className: "text-xs font-medium text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:underline",
											children: "Wait until due"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										dir: "auto",
										"data-testid": "review-card-front",
										className: "mt-2 text-[var(--vade-ink)] eink:text-black eink-dark:text-white min-w-0",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownRichText, {
											text: activeCard.front,
											variant: "prompt",
											clozeMode: revealed ? "revealed" : "masked"
										})
									})]
								}),
								(activeCard.imageBlobId || activeCard.imageDataUrl) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDiagramView, {
									card: activeCard,
									revealedAll: revealed
								}),
								revealed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									"data-testid": "review-answer-section",
									className: "mt-6 pt-6 border-t border-[var(--vade-border)] eink:border-black eink-dark:border-white min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-medium text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white eink:font-semibold eink-dark:font-semibold",
											children: "Clinical Answer"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											"data-testid": "review-listen-back-btn",
											onClick: () => speakCardSection("back"),
											"aria-label": speakingSection === "back" ? "Stop reading answer aloud" : "Read clinical answer aloud",
											className: `vade-btn-secondary text-xs ${speakingSection === "back" ? "border-[var(--vade-accent)] eink:border-black eink-dark:border-white bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black" : ""}`,
											children: [speakingSection === "back" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, {
												className: "w-3 h-3 shrink-0",
												"aria-hidden": "true"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {
												className: "w-3 h-3 shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: speakingSection === "back" ? "Stop" : "Read Answer" })]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										dir: "auto",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownRichText, {
											text: activeCard.back,
											variant: "default",
											clozeMode: "plain",
											className: "mt-2 text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white"
										})
									})]
								})
							] })
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						"data-testid": "review-action-dock",
						className: "pt-1",
						children: revealed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-2 sm:grid-cols-4 gap-2.5",
							children: RATING_BUTTONS.map((btn) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": `rate-${btn.rating}-btn`,
								onClick: () => handleGrade(btn.rating),
								className: `relative flex flex-col items-center justify-center min-h-[48px] px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${btn.toneClass}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: btn.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", {
										className: "hidden md:inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded border border-current/25 text-[10px] font-mono-num opacity-65",
										children: btn.shortcutKey
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-mono-num text-[11px] opacity-75 mt-0.5",
									children: intervals?.[btn.rating]
								})]
							}, btn.rating))
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": "review-show-answer-btn",
							onClick: () => setRevealed(true),
							className: "w-full vade-btn-primary !min-h-[42px] !py-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
									className: "w-4 h-4",
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Show Answer" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", {
									className: "hidden md:inline-flex items-center justify-center px-1.5 py-0.5 rounded bg-white/15 dark:bg-black/15 eink:bg-white/20 eink-dark:bg-black/20 text-[10px] font-mono-num",
									children: "Space"
								})
							]
						})
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-lg rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-8 text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
							className: "w-10 h-10 mx-auto text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white",
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-4 font-display text-xl font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white",
							children: cards.length === 0 ? "Your recall deck is empty" : "All caught up for now"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-slate-600 dark:text-slate-400 eink:text-neutral-900 eink-dark:text-neutral-200",
							children: cards.length === 0 ? "Highlight passages or snip diagrams while reading to generate FSRS cards automatically, or create your first clinical pearl manually." : "No cards are due for spaced recall right now. Highlight passages or snip clinical figures while reading to keep your deck growing naturally."
						}),
						cards.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-5 flex flex-wrap items-center justify-center gap-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setShowAddForm(true),
								className: "vade-btn-primary text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Create Flashcard" })]
							}), onOpenSmartCloze && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => onOpenSmartCloze(),
								className: "vade-btn-secondary text-xs font-semibold",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cloze Builder" })
							})]
						}),
						nextUpcomingMinutes !== null && nextUpcomingCard && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 flex flex-col items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								"data-testid": "review-next-due-countdown",
								className: "text-xs font-mono-num font-medium text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white",
								children: [
									"Learning card due in ",
									nextUpcomingMinutes,
									" ",
									nextUpcomingMinutes === 1 ? "min" : "mins"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"data-testid": "review-early-btn",
								onClick: () => {
									setEarlyReviewCardId(nextUpcomingCard.id);
									setRevealed(false);
								},
								className: "vade-btn-secondary text-xs font-semibold border-[var(--vade-accent-border)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)]",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"Again card due in ",
									nextUpcomingMinutes,
									"m · Review early"
								] })
							})]
						}),
						canUndoGrade && onUndoGrade && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-4 flex justify-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": "review-empty-undo-btn",
								onClick: handleUndo,
								className: "vade-btn-secondary text-xs font-semibold",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Undo2, {
									className: "w-3.5 h-3.5",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Undo Last Rating" })]
							})
						})
					]
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative flex-1 max-w-md",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
								className: "w-4 h-4 text-slate-400 dark:text-slate-500 eink:text-black eink-dark:text-white absolute left-3.5 top-1/2 -translate-y-1/2",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "search",
								value: searchQuery,
								onChange: (e) => setSearchQuery(e.target.value),
								placeholder: "Search pearls, textbooks, or topics...",
								"aria-label": "Search study cards",
								className: "w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-[var(--vade-accent-ring)] eink:focus:ring-black eink-dark:focus:ring-white"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [archiveBookOptions.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								"aria-label": "Filter cards by textbook",
								value: archiveBookId,
								onChange: (e) => setArchiveBookId(e.target.value),
								className: "min-h-[44px] sm:min-h-[38px] max-w-[220px] px-3 rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-xs text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white truncate",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "all",
									children: "All Textbooks"
								}), archiveBookOptions.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: b.id,
									children: b.title
								}, b.id))]
							}), cards.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleExportMarkdown,
								className: "vade-btn-secondary text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
									className: "w-3.5 h-3.5",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Export Markdown" })]
							})]
						})]
					}), cards.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						role: "tablist",
						"aria-label": "Filter archive flashcards",
						className: "flex items-center gap-1.5 overflow-x-auto vade-no-scrollbar py-0.5",
						children: [
							{
								id: "all",
								label: "All",
								count: archiveCounts.all
							},
							{
								id: "due",
								label: "Due Now",
								count: archiveCounts.due
							},
							{
								id: "notes",
								label: "Notes & Manual",
								count: archiveCounts.notes
							},
							{
								id: "books",
								label: "Textbooks",
								count: archiveCounts.books
							}
						].map((scope) => {
							const active = archiveScope === scope.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								role: "tab",
								"aria-selected": active,
								"data-testid": `review-archive-scope-${scope.id}`,
								onClick: () => {
									setArchiveScope(scope.id);
									if (scope.id === "notes") setArchiveBookId("all");
								},
								className: `relative min-h-[34px] px-3.5 py-1.5 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 transition-colors touch-manipulation before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 ${active ? "border-[var(--vade-accent)] bg-[var(--vade-accent)] text-[var(--vade-on-accent)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black font-semibold" : "border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: scope.label }),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-mono-num opacity-80",
										children: [
											"(",
											scope.count,
											")"
										]
									})
								]
							}, scope.id);
						})
					})]
				}), filteredArchive.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "py-10 text-center space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300",
						children: cards.length === 0 ? "No flashcards created yet." : "No matching study pearls found."
					}), (searchQuery.trim().length > 0 || archiveScope !== "all" || archiveBookId !== "all") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							setSearchQuery("");
							setArchiveScope("all");
							setArchiveBookId("all");
						},
						className: "vade-btn-ghost text-xs font-semibold text-[var(--vade-accent-muted)]",
						children: "Clear filters"
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "divide-y divide-[var(--vade-border-subtle)] eink:divide-black eink-dark:divide-white rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white overflow-hidden",
						children: visibleArchiveCards.map((card) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "p-5 min-w-0",
							children: editingCardId === card.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								onSubmit: (e) => handleSaveCardEdit(e, card.id),
								"data-testid": `review-archive-edit-form-${card.id}`,
								className: "space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1.5 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "block text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
												children: "Clinical Question / Cue"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UnifiedMarkdownEditor, {
												editorKey: `review-archive-edit-front:${card.id}`,
												density: "compact",
												defaultMode: "edit",
												value: editFront,
												onChange: (next) => {
													setEditFront(next);
													setEditError("");
												},
												rows: 3,
												renderVariant: "compact",
												clozeMode: "masked",
												noteTitle: "Clinical Question / Cue",
												ariaLabel: "Clinical question or cue",
												testIdPrefix: "review-archive-front-md"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1.5 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "block text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
												children: "Answer / Mechanism"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UnifiedMarkdownEditor, {
												editorKey: `review-archive-edit-back:${card.id}`,
												density: "compact",
												defaultMode: "edit",
												value: editBack,
												onChange: (next) => {
													setEditBack(next);
													setEditError("");
												},
												rows: 3,
												renderVariant: "compact",
												clozeMode: "plain",
												noteTitle: "Answer / Mechanism",
												ariaLabel: "Answer or mechanism",
												testIdPrefix: "review-archive-back-md"
											})]
										})]
									}),
									editError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-medium text-rose-600 dark:text-rose-400",
										children: editError
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											value: editTopicTitle,
											onChange: (e) => setEditTopicTitle(e.target.value),
											"aria-label": "Card topic title",
											placeholder: "Topic title",
											className: "min-h-[36px] flex-1 max-w-xs px-3 rounded-lg border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: cancelEditingCard,
												className: "vade-btn-ghost text-xs",
												children: "Cancel"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "submit",
												"data-testid": `review-archive-save-btn-${card.id}`,
												className: "vade-btn-primary text-xs",
												children: "Save Card"
											})]
										})]
									})
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col sm:flex-row sm:items-start justify-between gap-4 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 flex-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "break-words",
													children: card.bookTitle
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													"aria-hidden": "true",
													children: "·"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "break-words",
													children: card.topicTitle
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													"aria-hidden": "true",
													children: "·"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-mono-num",
													children: card.bookId === "__study_note__" ? "Study Note" : `p. ${card.pageNumber}`
												}),
												card.dueAt <= effectiveNow && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													"aria-hidden": "true",
													children: "·"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white",
													children: "Due"
												})] })
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mt-1.5 font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white min-w-0",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownRichText, {
												text: card.front,
												variant: "compact",
												clozeMode: "plain"
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mt-1.5 text-slate-600 dark:text-slate-300 eink:text-neutral-900 eink-dark:text-neutral-200 min-w-0",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownRichText, {
												text: card.back,
												variant: "compact",
												clozeMode: "plain"
											})
										}),
										(card.imageBlobId || card.imageDataUrl) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDiagramView, {
											card,
											compact: true
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1 shrink-0",
									children: [
										card.bookId !== "manual" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => onJumpToSource(card.bookId, card.pageNumber, card.topicId),
											"aria-label": card.bookId === "__study_note__" ? `Open study note ${card.topicTitle}` : `Open page ${card.pageNumber} for ${card.topicTitle}`,
											className: "vade-btn-ghost text-xs font-medium text-[var(--vade-accent-muted)]",
											children: card.bookId === "__study_note__" ? "Open Note" : `Open p. ${card.pageNumber}`
										}),
										onUpdateCard && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											"data-testid": `review-edit-card-btn-${card.id}`,
											onClick: () => startEditingCard(card),
											"aria-label": `Edit card "${card.front}"`,
											className: "vade-icon-btn text-slate-400 hover:text-[var(--vade-accent-text)]",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "w-4 h-4" })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => onDeleteCard(card.id),
											"aria-label": `Delete card "${card.front}"`,
											className: "vade-icon-btn text-slate-400 hover:text-rose-600 dark:hover:text-rose-400",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-4 h-4" })
										})
									]
								})]
							})
						}, card.id))
					}), filteredArchive.length > archiveVisibleLimit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex justify-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setArchiveVisibleLimit((lim) => lim + ARCHIVE_PAGE_STEP),
							className: "vade-btn-secondary text-xs sm:text-sm font-mono-num",
							children: [
								"Show more cards (",
								filteredArchive.length - archiveVisibleLimit,
								" remaining)"
							]
						})
					})]
				})]
			})
		]
	});
};
export { ReviewView };
