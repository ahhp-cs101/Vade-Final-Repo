import "./rolldown-runtime-CdJHXlWv.js";
import { i as require_react, r as require_react_dom, t as require_jsx_runtime } from "./react-vendor-EPqYEHRJ.js";
import { Ht as Eye, P as Ruler, Y as Palette, bn as BookOpen, kn as ArrowLeft, lt as ListTree, o as Volume2, r as X, vt as LayoutTemplate, yt as Layers } from "./ui-vendor-CY2dek4P.js";
import { d as clampSpeechRate } from "./speechPreferences-DyIPaLSp.js";
import { g as normalizeNoteTitleKey } from "./studyNotesVault-hZbDwfho.js";
import { c as MarkdownRichText, r as CLINICAL_NOTE_TEMPLATES, t as NoteStyledCanvas } from "./NoteStyledCanvas-CrjiCPN5.js";
import { n as ReaderFocusRuler, t as ReaderWordPacerDock } from "./ReaderWordPacerDock-Dsh1KLoI.js";
require_react();
var import_react_dom = require_react_dom();
var import_jsx_runtime = require_jsx_runtime();
function toPaperMode(theme) {
	if (theme === "dark") return "night";
	if (theme === "eink") return "eink";
	if (theme === "eink-dark") return "eink-dark";
	return "paper";
}
var StudyNoteFocusReadModal = ({ open, note, displayTheme, activeNotebookMeta, activeFolderLabel, wordCount, noteMediaMeta, activeFolderSegments, noteFontSize, bionicConfig, rulerConfig, readerHandedness, effectiveNoteAppearance, noteOutline, showFocusOutlineMenu, setShowFocusOutlineMenu, focusOutlineMenuRef, focusOutlineDropdownRef, focusPreviewRef, focusHistoryIds, onPopHistory, onClose, onSelectOutlineItem, onAdjustNoteFontSize, onToggleBionicNotes, onUpdateRulerConfig, onTopListenButtonClick, onOpenAppearance, onCreateFlashcard, isNoteDockActive, noteDockOpen, isSpeechActive, isSpeakingThisNote, pacerIsPlaying, pacerConfig, pacerCursorStore, noteWordsCount, localSpeechPrefs, noteSpeechStatus, noteSpeechSource, onChangeNoteDockMode, onToggleNoteSpeechPlay, onNoteSpeechRewind, onNoteSpeechStepWord, onNoteSpeechStepSentence, onUpdateNoteSpeechPrefs, onToggleNotePacerPlay, onStepNotePacer, onStepNotePacerSentence, onAdjustNotePacerWpm, onCycleNotePacerChunkSize, onCloseNoteDock, onNotePacerWordsChange, onNoteSelectWord, onRelinkMissingMedia, onImportMediaPdfToLibrary, resolveEmbedNote, wikilinkExists, onToggleChecklistAtLine, onFocusOpenWikilink, onSelectTagFromFocus, findBarOpen, findQuery, findMatchIdx, onOpenLocation }) => {
	if (!open) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-label": `Focus reading: ${note.title || "Study Note"}`,
		"data-testid": "study-note-focus-read-modal",
		"data-paper-mode": toPaperMode(displayTheme),
		"data-bionic-dim": bionicConfig.dimSuffix ? "true" : "false",
		className: "fixed inset-0 z-50 flex flex-col bg-[var(--vade-surface-canvas)] eink:bg-white eink-dark:bg-black text-[var(--vade-ink)] eink:text-black eink-dark:text-white overscroll-none",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "relative px-4 sm:px-6 py-2.5 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white flex flex-wrap items-center justify-between gap-2 bg-[var(--vade-surface-bar)] eink:bg-white eink-dark:bg-black backdrop-blur-md pt-safe",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 min-w-0",
						children: [focusHistoryIds.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: onPopHistory,
							className: "vade-btn-secondary min-h-[34px] px-3.5 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Back" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "min-w-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-base sm:text-lg font-semibold truncate",
								children: note.title || "Untitled Note"
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1.5 min-w-0 max-w-full",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5 overflow-x-auto vade-no-scrollbar min-w-0 py-1",
							children: [
								noteOutline.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									ref: focusOutlineMenuRef,
									className: "relative shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										"data-testid": "study-note-focus-outline-btn",
										onClick: () => setShowFocusOutlineMenu((v) => !v),
										"aria-expanded": showFocusOutlineMenu,
										"aria-haspopup": "menu",
										className: showFocusOutlineMenu ? "vade-btn-primary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs" : "vade-btn-secondary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListTree, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Outline" })]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "inline-flex items-center rounded-lg border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white overflow-hidden shrink-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => onAdjustNoteFontSize(-1),
											"aria-label": "Decrease note font size",
											disabled: noteFontSize <= 14,
											className: "min-h-[38px] sm:min-h-[34px] px-3 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-[#1A2129] disabled:opacity-40",
											children: "A-"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "px-2 font-mono-num text-[11px] text-slate-500 dark:text-slate-400",
											children: [noteFontSize, "px"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => onAdjustNoteFontSize(1),
											"aria-label": "Increase note font size",
											disabled: noteFontSize >= 22,
											className: "min-h-[38px] sm:min-h-[34px] px-3 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-[#1A2129] disabled:opacity-40",
											children: "A+"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: onToggleBionicNotes,
									"aria-pressed": bionicConfig.enabled,
									className: bionicConfig.enabled ? "vade-btn-primary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs" : "vade-btn-secondary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Bionic" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => onUpdateRulerConfig((prev) => ({
										...prev,
										enabled: !prev.enabled
									})),
									"aria-pressed": rulerConfig.enabled,
									className: rulerConfig.enabled ? "vade-btn-primary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs" : "vade-btn-secondary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ruler, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Ruler" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: onTopListenButtonClick,
									"aria-pressed": noteDockOpen,
									className: noteDockOpen || isSpeakingThisNote ? "vade-btn-primary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs" : "vade-btn-secondary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isSpeechActive ? "Pause" : pacerIsPlaying ? "Following" : isSpeakingThisNote ? "Resume" : "Listen" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: onOpenAppearance,
									"aria-label": "Typography and card style",
									className: "vade-btn-secondary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Palette, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Style" })]
								}),
								onCreateFlashcard && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: onCreateFlashcard,
									className: "vade-btn-secondary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs text-[var(--vade-accent-text)]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "+ Card" })]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onClose,
							"aria-label": "Exit focus reading",
							"data-testid": "close-focus-read-btn",
							className: "vade-icon-btn shrink-0 min-w-[44px] min-h-[44px]",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})]
					}),
					showFocusOutlineMenu && noteOutline.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						ref: focusOutlineDropdownRef,
						role: "menu",
						"aria-label": "Headings in this note",
						className: "absolute right-4 sm:right-6 top-full mt-1.5 z-[70] w-[min(17rem,calc(100vw-2rem))] max-h-72 overflow-y-auto rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-2xl py-1.5 divide-y divide-[var(--vade-border-subtle)]/60",
						children: noteOutline.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							role: "menuitem",
							onClick: () => onSelectOutlineItem(item, true),
							style: { paddingLeft: `${Math.min(item.depth - 1, 3) * 12 + 12}px` },
							className: "w-full min-h-[38px] pr-3 py-2 text-left text-xs text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate",
								children: item.text
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-mono-num text-[10px] text-slate-400 shrink-0",
								children: ["H", item.depth]
							})]
						}, `focus-${item.lineIndex}-${item.domId}`))
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative flex-1 min-h-0 flex flex-col overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex-1 overflow-y-auto overscroll-contain",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("article", {
						ref: focusPreviewRef,
						style: {
							fontSize: `${noteFontSize}px`,
							lineHeight: 1.7
						},
						className: `mx-auto max-w-[74ch] px-4 sm:px-8 py-8 space-y-5 ${isNoteDockActive ? "pb-32" : "pb-24"}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(NoteStyledCanvas, {
							appearance: effectiveNoteAppearance,
							headerLabel: activeNotebookMeta?.name,
							headerMeta: activeFolderLabel || `${wordCount} words`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
									className: "space-y-1.5 pb-4 mb-4 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
										className: "font-display text-2xl sm:text-3xl font-semibold leading-tight",
										children: note.title || "Untitled Note"
									}), note.tags.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-mono-num text-xs text-slate-500 dark:text-slate-400",
										children: note.tags.map((t) => `#${t}`).join(" · ")
									})]
								}),
								note.content.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownRichText, {
									text: note.content,
									variant: "default",
									displayTheme,
									noteMediaList: noteMediaMeta,
									noteFolderSegments: activeFolderSegments,
									onRelinkMissingMedia,
									onImportMediaPdfToLibrary,
									bionicConfig,
									resolveEmbedNote,
									wordPacerEnabled: isNoteDockActive && open,
									spotlightActive: Boolean(isNoteDockActive && open && localSpeechPrefs.spotlightMode && (localSpeechPrefs.dockMode === "pacer" ? pacerIsPlaying : noteSpeechStatus === "playing" || noteSpeechStatus === "paused" || noteSpeechStatus === "loading")),
									pacerPageNumber: 1,
									pacerCursorStore,
									pacerChunkSize: pacerConfig.chunkSize,
									wordHighlightStyle: localSpeechPrefs.wordHighlightStyle,
									sentenceTrack: localSpeechPrefs.sentenceTrack,
									isEinkMode: displayTheme === "eink" || displayTheme === "eink-dark",
									onPacerWordsChange: open ? onNotePacerWordsChange : void 0,
									onPacerSelectWord: onNoteSelectWord,
									wikilinkExists: (target) => Boolean(wikilinkExists(normalizeNoteTitleKey(target))),
									onToggleTaskLine: onToggleChecklistAtLine,
									onWikilinkClick: (target) => onFocusOpenWikilink(target),
									onTagClick: (tag) => onSelectTagFromFocus(tag),
									highlightQuery: findBarOpen ? findQuery : "",
									activeHighlightIndex: findMatchIdx,
									onBookCitationClick: (bookId, pageNumber, topicId) => {
										onClose();
										onOpenLocation(bookId, pageNumber, topicId);
									}
								}, note.id) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm italic text-slate-500 dark:text-slate-400",
									children: "Nothing written in this note yet."
								}),
								note.bookCitations.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
									className: "mt-6 pt-6 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold text-slate-500 dark:text-slate-400",
										children: "Linked Textbook Pages"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex flex-wrap gap-2",
										children: note.bookCitations.map((cite) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												onClose();
												onOpenLocation(cite.bookId, cite.pageNumber, cite.topicId);
											},
											className: "vade-btn-secondary",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "w-3.5 h-3.5 text-[var(--vade-accent-text)]" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: cite.bookTitle }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-mono-num text-slate-500",
													children: ["p. ", cite.pageNumber]
												})
											]
										}, cite.id))
									})]
								})
							]
						})
					})
				}), rulerConfig.enabled && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderFocusRuler, {
					config: rulerConfig,
					paperMode: toPaperMode(displayTheme),
					readerHandedness: readerHandedness ?? "right",
					reflowMode: true,
					zoom: 1,
					reflowMetrics: {
						fontSize: noteFontSize,
						lineHeight: 1.7
					},
					topInset: 16,
					bottomInset: isNoteDockActive ? 92 : 16,
					onChangeConfig: onUpdateRulerConfig
				})]
			}),
			isNoteDockActive && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderWordPacerDock, {
				config: {
					...pacerConfig,
					enabled: true
				},
				paperMode: toPaperMode(displayTheme),
				isPlaying: pacerIsPlaying,
				chromeVisible: false,
				activePage: 1,
				totalPages: 1,
				activePageWordCount: noteWordsCount,
				hasScannedNoWords: noteWordsCount === 0,
				dockMode: localSpeechPrefs.dockMode,
				speechPrefs: localSpeechPrefs,
				speechStatus: noteSpeechStatus,
				speechActiveSource: noteSpeechSource,
				onChangeDockMode: onChangeNoteDockMode,
				onToggleSpeechPlay: onToggleNoteSpeechPlay,
				onSpeechRewind: onNoteSpeechRewind,
				onSpeechStepPrevWord: () => onNoteSpeechStepWord(-1),
				onSpeechStepNextWord: () => onNoteSpeechStepWord(1),
				onSpeechStepPrevSentence: () => onNoteSpeechStepSentence(-1),
				onSpeechStepNextSentence: () => onNoteSpeechStepSentence(1),
				onSetSpeechRate: (nextRate) => onUpdateNoteSpeechPrefs((prev) => ({
					...prev,
					rate: clampSpeechRate(nextRate)
				})),
				onTogglePlay: onToggleNotePacerPlay,
				onStepPrev: () => onStepNotePacer(-1),
				onStepNext: () => onStepNotePacer(1),
				onStepPrevSentence: () => onStepNotePacerSentence(-1),
				onStepNextSentence: () => onStepNotePacerSentence(1),
				onAdjustWpm: onAdjustNotePacerWpm,
				onCycleChunkSize: onCycleNotePacerChunkSize,
				onSkipToNextReadablePage: () => {},
				onClose: onCloseNoteDock,
				contextLabel: "note",
				zClassName: "z-[60]"
			})
		]
	});
};
var StudyNoteTemplatesModal = ({ open, onClose, onSelectTemplate }) => {
	if (!open || typeof document === "undefined") return null;
	return (0, import_react_dom.createPortal)(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Insert Clinical Template",
		"data-testid": "study-note-templates-modal",
		onClick: (e) => {
			e.stopPropagation();
			if (e.target === e.currentTarget) onClose();
		},
		onPointerDown: (e) => e.stopPropagation(),
		className: "fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs px-0 sm:px-4 pt-[calc(0.5rem+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))] overscroll-none",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			onClick: (e) => e.stopPropagation(),
			className: "w-full sm:max-w-md vade-vv-modal-max-h sm:max-h-[80dvh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-4 py-3 border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutTemplate, {
						className: "w-4 h-4 text-[var(--vade-accent-text)] shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-display text-sm sm:text-base font-semibold text-[var(--vade-ink)] eink:text-black eink-dark:text-white",
						children: "Clinical Templates"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					"aria-label": "Close templates",
					className: "vade-icon-btn",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "p-3 divide-y divide-[var(--vade-border-subtle)] eink:divide-black/30 eink-dark:divide-white/30 overflow-y-auto overscroll-contain",
				children: CLINICAL_NOTE_TEMPLATES.map((tpl) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => {
						onClose();
						onSelectTemplate(tpl);
					},
					className: "w-full px-3 py-3 text-left hover:bg-[var(--vade-surface-hover)] rounded-xl transition-colors",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold text-[var(--vade-ink)] eink:text-black eink-dark:text-white",
						children: tpl.label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-0.5 text-[11px] text-[var(--vade-ink-muted)] eink:text-neutral-700 eink-dark:text-neutral-300",
						children: tpl.shortDesc
					})]
				}, tpl.id))
			})]
		})
	}), document.body);
};
export { StudyNoteFocusReadModal, StudyNoteTemplatesModal };
