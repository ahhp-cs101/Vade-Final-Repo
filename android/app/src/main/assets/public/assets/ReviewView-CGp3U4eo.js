import { n as __toESM } from "./rolldown-runtime-C78Zp_UF.js";
import { i as require_react, t as require_jsx_runtime } from "./react-vendor-CWbqSnoh.js";
import { E as Search, L as Plus, Lt as Download, Nt as Eye, Pt as EyeOff, Xt as CircleCheck, c as Undo2, f as Trash2, o as Volume2, un as BookOpen, y as Square } from "./ui-vendor-CDnfzs-w.js";
import { w as resolveReviewQueueState, x as previewFsrsIntervals } from "./topicEngine-DOO-oYna.js";
import { t as useBackHandler } from "./backNavigation-DcH8YYhD.js";
import { o as resolveReviewShortcutAction, r as isEditableEventTarget } from "./ergonomicsPreferences-DzUkjaSL.js";
import { D as getCardImageBlob } from "./vadeStorage-CYKTKyoh.js";
import { c as MarkdownRichText } from "./markdownEditActions-g_Mg3amE.js";
import { t as MarkdownFormatToolbar } from "./MarkdownFormatToolbar-CfzEoLLj.js";
import { a as isClozeCardText } from "./smartClozeEngine-C2xESI6J.js";
import { g as saveTextFileWithAndroidSafFallback } from "./nativeSafBridge-yTDSVMwr.js";
import { n as useKeyboardViewport, t as PROSE_IME_PROPS } from "./keyboardViewport-CXW76ODj.js";
import { d as loadSpeechPreferences } from "./speechPreferences-Tyo4beRP.js";
import { i as speakClinicalPassage, o as stopAllActiveVadeSpeech, r as openAndroidTtsSettings } from "./hybridSpeechEngine-DLr1eePv.js";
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
		className: "mt-3 relative inline-block rounded-lg overflow-hidden border border-slate-200 dark:border-[#2A333E] eink:border-black eink-dark:border-white bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black",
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
			className: "rounded-xl overflow-hidden border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black flex justify-center p-1.5",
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
				className: "inline-flex items-center gap-1 font-medium text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white hover:underline",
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
		toneClass: "border-[#1E4D45]/40 dark:border-[#4DA897]/50 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-[#1E4D45] dark:text-[#7CD0BF] eink:text-white eink-dark:text-black bg-[#1E4D45]/5 dark:bg-[#4DA897]/10 eink:bg-black eink-dark:bg-white hover:bg-[#1E4D45]/10 dark:hover:bg-[#4DA897]/20 eink:hover:bg-neutral-800 eink-dark:hover:bg-neutral-200"
	},
	{
		rating: "easy",
		label: "Easy",
		shortcutKey: "4",
		toneClass: "border-slate-300 dark:border-slate-700 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white eink:bg-white eink-dark:bg-black hover:bg-slate-100 dark:hover:bg-slate-800/70 eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900"
	}
];
var ARCHIVE_PAGE_STEP = 40;
var ReviewView = ({ cards, books, onGradeCard, onDeleteCard, onJumpToSource, onAddManualCard, onOpenSmartCloze, onNotify, speechPreferences, shortcutsDisabled = false, nowMs, canUndoGrade = false, lastGradedRating = null, onUndoGrade }) => {
	const [subMode, setSubMode] = (0, import_react.useState)("queue");
	const [revealed, setRevealed] = (0, import_react.useState)(false);
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const deferredSearchQuery = (0, import_react.useDeferredValue)(searchQuery);
	const [archiveVisibleLimit, setArchiveVisibleLimit] = (0, import_react.useState)(ARCHIVE_PAGE_STEP);
	const [showAddForm, setShowAddForm] = (0, import_react.useState)(false);
	const [manualFront, setManualFront] = (0, import_react.useState)("");
	const [manualBack, setManualBack] = (0, import_react.useState)("");
	const [previewManualFront, setPreviewManualFront] = (0, import_react.useState)(false);
	const [previewManualBack, setPreviewManualBack] = (0, import_react.useState)(false);
	const [formError, setFormError] = (0, import_react.useState)("");
	const [earlyReviewCardId, setEarlyReviewCardId] = (0, import_react.useState)(null);
	const [fallbackNow, setFallbackNow] = (0, import_react.useState)(() => Date.now());
	const [speakingSection, setSpeakingSection] = (0, import_react.useState)(null);
	const manualFrontRef = (0, import_react.useRef)(null);
	const manualBackRef = (0, import_react.useRef)(null);
	const speechSessionRef = (0, import_react.useRef)(null);
	const speechRunNonceRef = (0, import_react.useRef)(0);
	const autoReadCardIdRef = (0, import_react.useRef)(null);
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
		if (showAddForm) {
			setShowAddForm(false);
			return true;
		}
		return false;
	}, showAddForm, { dismissOnEscape: true });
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
		stopCardSpeech();
	}, [activeCard?.id, stopCardSpeech]);
	(0, import_react.useEffect)(() => {
		if (subMode !== "queue" || showAddForm || shortcutsDisabled) stopCardSpeech();
	}, [
		subMode,
		showAddForm,
		shortcutsDisabled,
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
	}, [subMode, deferredSearchQuery]);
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
	const filteredArchive = (0, import_react.useMemo)(() => {
		const q = deferredSearchQuery.trim().toLowerCase();
		if (!q) return cards;
		return cards.filter((c) => c.front.toLowerCase().includes(q) || c.back.toLowerCase().includes(q) || c.topicTitle.toLowerCase().includes(q) || c.bookTitle.toLowerCase().includes(q));
	}, [cards, deferredSearchQuery]);
	const visibleArchiveCards = (0, import_react.useMemo)(() => filteredArchive.slice(0, archiveVisibleLimit), [filteredArchive, archiveVisibleLimit]);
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
		if (shortcutsDisabled || subMode !== "queue" || showAddForm) return;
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
	const handleManualSubmit = (e) => {
		e.preventDefault();
		if (manualFront.trim().length < 4 || manualBack.trim().length < 4) {
			setFormError("Enter both a clinical prompt and answer (at least 4 characters each).");
			return;
		}
		onAddManualCard(manualFront.trim(), manualBack.trim());
		setManualFront("");
		setManualBack("");
		setPreviewManualFront(false);
		setPreviewManualBack(false);
		setFormError("");
		setShowAddForm(false);
		onNotify?.({
			tone: "success",
			message: "Flashcard saved to Spaced Recall."
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8 pt-6 pb-[calc(6.5rem+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] md:pb-12",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-200/80 dark:border-[#1E252D] eink:border-b-[1.5px] eink:border-black eink-dark:border-b-[1.5px] eink-dark:border-white",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display vade-fluid-heading font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white",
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
							className: "inline-flex items-center gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200/70 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white max-w-full",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setSubMode("queue"),
								className: `min-h-[40px] px-3 py-1.5 vade-fluid-btn font-medium rounded-xl transition-colors whitespace-nowrap ${subMode === "queue" ? "bg-white dark:bg-[#1F2833] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-800 dark:hover:text-slate-200"}`,
								children: [
									"Queue (",
									dueCards.length,
									")"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setSubMode("archive"),
								className: `min-h-[40px] px-3 py-1.5 vade-fluid-btn font-medium rounded-xl transition-colors whitespace-nowrap ${subMode === "archive" ? "bg-white dark:bg-[#1F2833] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-800 dark:hover:text-slate-200"}`,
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
							className: "inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white eink:bg-white eink-dark:bg-black vade-fluid-btn font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1A2129] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 whitespace-nowrap",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Undo2, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Undo" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", {
									className: "hidden md:inline-flex items-center justify-center px-1.5 py-0.5 rounded border border-slate-200 dark:border-[#2A333E] eink:border-black eink-dark:border-white text-[10px] font-mono-num text-slate-400 dark:text-slate-500 eink:text-black eink-dark:text-white",
									children: "Z"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setShowAddForm((v) => !v),
							className: "inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white eink:bg-white eink-dark:bg-black vade-fluid-btn font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1A2129] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 whitespace-nowrap",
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
				className: `mt-4 rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white ${isCompactLandscape ? "p-3.5 space-y-3" : "mt-5 p-5 space-y-4"}`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
							children: "Add Clinical Pearl to Deck"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [onOpenSmartCloze && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									setShowAddForm(false);
									onOpenSmartCloze(manualFront.trim() || manualBack.trim() || void 0);
								},
								className: "min-h-[44px] sm:min-h-[40px] px-3 rounded-xl border border-[#1E4D45]/35 dark:border-[#4DA897]/40 eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white",
								children: "Auto-Cloze Builder"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setShowAddForm(false),
								className: "min-h-[44px] sm:min-h-[40px] px-2.5 text-xs font-medium text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-800 dark:hover:text-slate-200 hover:underline",
								children: "Cancel"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: isCompactLandscape ? "grid grid-cols-12 gap-3 items-start" : "space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `${isCompactLandscape ? "col-span-6" : ""} space-y-1.5 min-w-0`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									htmlFor: "manual-card-front",
									className: "block text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
									children: "Clinical Question / Cue"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownFormatToolbar, {
									textareaRef: manualFrontRef,
									value: manualFront,
									onChange: (next) => {
										setManualFront(next);
										setFormError("");
									},
									preview: previewManualFront,
									onTogglePreview: () => setPreviewManualFront((p) => !p),
									compact: true,
									testIdPrefix: "manual-card-front-md"
								}),
								previewManualFront ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "min-h-[72px] rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white",
									children: manualFront.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownRichText, {
										text: manualFront,
										variant: "compact",
										clozeMode: "masked"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-400 dark:text-slate-500 eink:text-neutral-700 eink-dark:text-neutral-400 italic",
										children: "Nothing to preview yet."
									})
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									id: "manual-card-front",
									ref: manualFrontRef,
									rows: isCompactLandscape ? 3 : manualFront.includes("\n") ? 4 : 2,
									...PROSE_IME_PROPS,
									value: manualFront,
									onChange: (e) => {
										setManualFront(e.target.value);
										setFormError("");
									},
									placeholder: "Prompt (supports Markdown, {{c1::cloze}}, & | tables |)...",
									className: "w-full rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-[#1E4D45]/40 dark:focus:ring-[#4DA897]/40 eink:focus:ring-black eink-dark:focus:ring-white"
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `${isCompactLandscape ? "col-span-6" : ""} space-y-1.5 min-w-0`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									htmlFor: "manual-card-back",
									className: "block text-xs font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
									children: "Answer / Mechanism"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownFormatToolbar, {
									textareaRef: manualBackRef,
									value: manualBack,
									onChange: (next) => {
										setManualBack(next);
										setFormError("");
									},
									preview: previewManualBack,
									onTogglePreview: () => setPreviewManualBack((p) => !p),
									compact: true,
									testIdPrefix: "manual-card-back-md"
								}),
								previewManualBack ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "min-h-[84px] rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white",
									children: manualBack.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownRichText, {
										text: manualBack,
										variant: "compact",
										clozeMode: "plain"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-400 dark:text-slate-500 eink:text-neutral-700 eink-dark:text-neutral-400 italic",
										children: "Nothing to preview yet."
									})
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									id: "manual-card-back",
									ref: manualBackRef,
									rows: isCompactLandscape ? 3 : manualBack.includes("\n") ? 4 : 3,
									...PROSE_IME_PROPS,
									value: manualBack,
									onChange: (e) => {
										setManualBack(e.target.value);
										setFormError("");
									},
									placeholder: "Answer, Markdown list, or | comparison | table |...",
									className: "w-full rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-[#1E4D45]/40 dark:focus:ring-[#4DA897]/40 eink:focus:ring-black eink-dark:focus:ring-white"
								})
							]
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
							className: "min-h-[44px] px-5 py-2 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink:hover:bg-neutral-800 eink-dark:bg-white eink-dark:hover:bg-neutral-200 text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-sm font-semibold transition-colors",
							children: "Save Card"
						})
					})
				]
			}),
			subMode === "queue" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-6",
				children: activeCard ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-2xl min-h-[calc(100dvh-16rem)] sm:min-h-0 flex flex-col justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200/90 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-6 sm:p-8 overflow-hidden",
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
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										"data-testid": "review-listen-front-btn",
										onClick: () => speakCardSection("front"),
										"aria-label": speakingSection === "front" ? "Stop reading prompt aloud" : "Read clinical prompt aloud",
										className: `inline-flex items-center gap-1.5 min-h-[40px] px-2.5 rounded-xl border text-xs font-medium transition-colors ${speakingSection === "front" ? "border-[#1E4D45] dark:border-[#4DA897] eink:border-black eink-dark:border-white bg-[#1E4D45]/[0.08] dark:bg-[#4DA897]/20 eink:bg-black eink-dark:bg-white text-[#1E4D45] dark:text-[#7CD0BF] eink:text-white eink-dark:text-black" : "border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1B222B]"}`,
										children: [speakingSection === "front" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: speakingSection === "front" ? "Stop" : "Listen" })]
									}), activeCard.bookId !== "manual" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										"data-testid": "review-open-source-btn",
										onClick: () => {
											stopCardSpeech();
											onJumpToSource(activeCard.bookId, activeCard.pageNumber, activeCard.topicId);
										},
										className: "inline-flex items-center gap-1.5 min-h-[40px] px-2.5 -mr-1.5 rounded-xl text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white eink:underline eink-dark:underline font-medium hover:underline shrink-0",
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
												className: "hidden md:inline-flex items-center justify-center px-1.5 py-0.5 rounded border border-slate-200 dark:border-[#2A333E] eink:border-black eink-dark:border-white text-[10px] font-mono-num text-slate-400 dark:text-slate-500 eink:text-black eink-dark:text-white",
												children: "S"
											})
										]
									})]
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
										className: "min-h-[36px] px-2.5 rounded-lg bg-[#1E4D45] dark:bg-[#4DA897] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-[11px] font-semibold whitespace-nowrap",
										children: "Open Android TTS Settings"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setTtsPrompt(null),
										className: "min-h-[36px] px-2 rounded-lg text-[11px] font-medium text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white",
										children: "Dismiss"
									})]
								})]
							}),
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
									"data-testid": "review-card-front",
									className: "mt-2 text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white min-w-0",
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
								className: "mt-6 pt-6 border-t border-slate-200/80 dark:border-[#232B35] eink:border-black eink-dark:border-white min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-medium text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white eink:font-semibold eink-dark:font-semibold",
										children: "Clinical Answer"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										"data-testid": "review-listen-back-btn",
										onClick: () => speakCardSection("back"),
										"aria-label": speakingSection === "back" ? "Stop reading answer aloud" : "Read clinical answer aloud",
										className: `inline-flex items-center gap-1.5 min-h-[36px] px-2.5 rounded-xl border text-xs font-medium transition-colors ${speakingSection === "back" ? "border-[#1E4D45] dark:border-[#4DA897] eink:border-black eink-dark:border-white bg-[#1E4D45]/[0.08] dark:bg-[#4DA897]/20 eink:bg-black eink-dark:bg-white text-[#1E4D45] dark:text-[#7CD0BF] eink:text-white eink-dark:text-black" : "border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1B222B]"}`,
										children: [speakingSection === "back" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, {
											className: "w-3 h-3 shrink-0",
											"aria-hidden": "true"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {
											className: "w-3 h-3 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: speakingSection === "back" ? "Stop" : "Read Answer" })]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownRichText, {
									text: activeCard.back,
									variant: "default",
									clozeMode: "plain",
									className: "mt-2 text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white"
								})]
							})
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
								className: `relative flex flex-col items-center justify-center min-h-[56px] px-3 py-2.5 rounded-xl border text-sm font-medium transition-colors ${btn.toneClass}`,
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
							className: "w-full inline-flex items-center justify-center gap-2 min-h-[52px] px-5 py-3 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink:hover:bg-neutral-800 eink-dark:bg-white eink-dark:hover:bg-neutral-200 text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-sm font-semibold transition-colors",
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
					className: "mx-auto max-w-lg rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200/90 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-8 text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
							className: "w-10 h-10 mx-auto text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white",
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-4 font-display text-xl font-medium text-[#14191F] dark:text-[#F1F5F9] eink:text-black eink-dark:text-white",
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
								className: "inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-[#1E4D45] hover:bg-[#173D37] dark:bg-[#4DA897] dark:hover:bg-[#5DBBA9] eink:bg-black eink-dark:bg-white text-white dark:text-[#0B0E11] eink:text-white eink-dark:text-black text-xs font-semibold transition-colors",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Create Flashcard" })]
							}), onOpenSmartCloze && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => onOpenSmartCloze(),
								className: "inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1B222B] transition-colors",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cloze Builder" })
							})]
						}),
						nextUpcomingMinutes !== null && nextUpcomingCard && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 flex flex-col items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								"data-testid": "review-next-due-countdown",
								className: "text-xs font-mono-num font-medium text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white",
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
								className: "inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl border border-[#1E4D45]/35 dark:border-[#4DA897]/45 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[#1E4D45]/[0.06] dark:bg-[#4DA897]/15 eink:bg-white eink-dark:bg-black text-xs font-semibold text-[#1E4D45] dark:text-[#7CD0BF] eink:text-black eink-dark:text-white hover:bg-[#1E4D45]/10 dark:hover:bg-[#4DA897]/25",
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
								className: "inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-[#2A333E] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1A2129]",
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
					className: "flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3",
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
							className: "w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-slate-200 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-[#1E4D45]/35 dark:focus:ring-[#4DA897]/35 eink:focus:ring-black eink-dark:focus:ring-white"
						})]
					}), cards.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: handleExportMarkdown,
						className: "inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1A2129] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 whitespace-nowrap",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
							className: "w-3.5 h-3.5",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Export Markdown Backup" })]
					})]
				}), filteredArchive.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "py-10 text-center space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300",
						children: cards.length === 0 ? "No flashcards created yet." : "No matching study pearls found."
					}), searchQuery.trim().length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setSearchQuery(""),
						className: "min-h-[44px] px-4 rounded-xl text-xs font-semibold text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white hover:underline",
						children: "Clear search"
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "divide-y divide-slate-200/80 dark:divide-[#1E252D] eink:divide-black eink-dark:divide-white rounded-2xl bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black border border-slate-200/90 dark:border-[#232B35] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white overflow-hidden",
						children: visibleArchiveCards.map((card) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 min-w-0",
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
											})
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
								children: [card.bookId !== "manual" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => onJumpToSource(card.bookId, card.pageNumber, card.topicId),
									"aria-label": card.bookId === "__study_note__" ? `Open study note ${card.topicTitle}` : `Open page ${card.pageNumber} for ${card.topicTitle}`,
									className: "min-h-[44px] px-3 rounded-xl text-xs font-medium text-[#1E4D45] dark:text-[#66BFAF] eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900",
									children: card.bookId === "__study_note__" ? "Open Note" : `Open p. ${card.pageNumber}`
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => onDeleteCard(card.id),
									"aria-label": `Delete card "${card.front}"`,
									className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 eink:text-black eink-dark:text-white hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-[#1D252F] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-4 h-4" })
								})]
							})]
						}, card.id))
					}), filteredArchive.length > archiveVisibleLimit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex justify-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setArchiveVisibleLimit((lim) => lim + ARCHIVE_PAGE_STEP),
							className: "min-h-[44px] px-5 rounded-xl border border-slate-200 dark:border-[#26303B] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-white dark:bg-[#14191F] eink:bg-white eink-dark:bg-black text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-50 dark:hover:bg-[#1B222B] transition-colors font-mono-num",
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
