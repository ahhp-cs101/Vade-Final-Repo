# Vade Changelog

## v7.2.0 — Offline study links, safer recovery and accessible controls

- Follow citations from cross-book lookup to notes and back to the exact PDF page. Check file and edition warnings before relying on a citation.
- Workspace backups include approved OCR corrections and their rollback text even when search text is omitted. Keep independent copies of PDFs and relink them after restoring to a new device.
- Merge preserves records absent from the incoming snapshot. A failed workspace write rolls back changes to notes, attachments and corrections. If the optional index import is interrupted, Storage can rebuild it.
- Backup, Sync and Storage have separate tabs. Textbook removal shows the full title and defaults to keeping linked flashcards.
- Use arrow keys in setup, Explore, Notebook, Review and reader lookup. Scalable controls and short-window scrolling improve access at larger text sizes.
- Explore linked notes, textbooks and tags in **Notebook → Map**, with a list view for keyboard navigation.
- Android read-aloud adds offline voice controls, background playback improvements and a sleep timer.
- Deferred note loading and PDF layout work reduce startup costs. The offline database upgrades to version 9 with new indexes and note summaries. Export a workspace backup and keep copies of your PDFs before updating. Close older tabs; version 8 clients cannot reopen an upgraded database.

## v7.1.1 — Unified menus, consistent design, and streamlined Settings

- Replaced all remaining native browser dropdowns and disclosure triangles with custom Vade select menus and disclosure panels matching Light, Dark, and E-Ink themes.
- Unified corner radii, heights, and padding across buttons, inputs, cards, and segmented controls so controls sit symmetrically without mixed pill and square shapes.
- Decluttered Settings by hiding redundant mobile shortcut tiles, duplicate cross-links, repeated preview cards, and disabled per-row reset icons while grouping related fields into clean bordered cards.
- Updated Android and web release metadata to `v7.1.1` (`vadeVersionCode=201`).

## v7.0.0 — OCR review and safer textbook search

- Open **Library → Book actions → OCR quality report** to verify a textbook offline, resume unfinished scans, retry failures and jump to the original PDF.
- Review differences in doses, numbers, units, negations, wording and reading order. A match means normalized text agrees; always check clinical details against the source.
- Whole-book verification leaves indexed text untouched. Compare text side by side, approve corrections and restore the previous revision. Passive indexing preserves existing OCR and manual corrections.
- Improved Arabic and English reading order, voice selection, reflow and text selection.
- The offline database upgrades to version 8. Close older tabs before upgrading. Include the search index in backups to preserve approved corrections. Reports and undo history stay on this device.

## v6.9.0 — Settings, study tools and recovery

- Replaced the preferences drawer with 21 adaptive Settings categories, individual search, favorites, profiles, previews, undo, section resets, portable preferences and Arabic labels.
- Added Settings shortcuts, a tablet theme preview, keyboard search navigation, Arabic search with optional diacritics and one-step undo for slider drags.
- Added per-textbook reader and pen defaults, scheduled themes, accessibility controls, review intervals, in-app reminders and storage and rendering controls.
- Added Android device authentication, screenshot protection, optional password protection for manual backups, verification and local export history.

- Search settings, customize the reader dock, choose interface density and a floating shortcut, and enable RTL layout, AMOLED dark surfaces, battery saver or immersive study mode.
- Create multi-book plans in Explore. View chapter progress, recent pace estimates and review difficulties. Remaining work is redistributed over the selected study days.
- Review interrupted note and reading-progress saves. Check backup records, attachment references and the effects of a merge or replacement before restoring.
- Reuse the last single-page bitmap when switching textbooks. Select handwriting with a lasso, adjust annotation geometry, save presets and search ink descriptions. Undo history can survive reader restarts.
- Interpret English and Arabic clinical questions offline, preview matching PDF regions and review possible disagreements across textbooks. Reader citations track source metadata.
- Bundle Arabic and English OCR with rotation, deskew, column ordering and persistent search-index corrections.
- Include study plans, annotation presets, pressure and toolbar settings in full backups. Standardize dialog focus and styling and mirror reader and notebook controls in RTL layouts.
- Navigate long notes by heading and find duplicate note bodies across the vault.

See the README for device-local data, recovery limits and OCR support.

## v6.3.0 (Android `versionCode 22`)

### Performance & Bundle Size Optimization
- **Removed Duplicate 10 MB MuPDF WASM Binary:** Stripped the duplicate Vite-hashed `dist/assets/mupdf-wasm-*.wasm` emitted alongside `/mupdf-wasm.wasm`, cutting ~10 MB from both web builds and Android APKs.
- **On-Demand Service Worker Caching & Preload Isolation:** Moved lazy-loaded chunks (`mathjaxRenderer`, `pdf-lib-vendor`, `mupdf-vendor`, `sql-wasm-browser`) from eager PWA precache to `CacheFirst` runtime caching and isolated Vite's preload helper so cold start never statically imports `mupdf-vendor`.
- **Optimized App Icons (-84%):** Re-encoded the 5 PWA/launcher PNG icons from 16-bit to 8-bit stripped PNGs (`~1.98 MB` → `~311 kB`) with identical dimensions and quality.
- **Lazy-Loaded Reader Modes & Drawers:** Split `ReaderReflowView`, `ReaderVerticalScrollView`, `ReaderToolsSheet`, `ReaderCrossLookupDrawer`, `ReaderStudyNoteDrawer`, and `ReaderSpeechRuleModal` out of the initial `PdfReaderView` chunk via `React.lazy`.
- **Smooth Scrolling with `content-visibility: auto`:** Enabled offscreen layout/paint skipping for Study Notes list rows, Library book cards, Notebook highlight cards, and reflowed textbook pages.
- **Off-Thread Reflow Layout Web Worker:** Moved CPU-heavy shaded-box extraction, equation detection, vector table/diagram clustering, and reflow block reconstruction into a dedicated lazy Web Worker (`reflowWorker.ts`) with synchronous fallback and automatic cleanup on reader exit.
- **Lazy-Loaded Notebook Modals & Reflow Editor:** Split 10 secondary Study Notes modals, sheets, drawers, and popovers (including the Obsidian vault importer) out of `NotebookView`, and lazy-loaded `UnifiedMarkdownEditor` inside `ReaderReflowView`.
- **Memoized Reader Focus Ruler & MuPDF Memory Hygiene:** Wrapped `ReaderFocusRuler` in `React.memo` to skip unrelated re-renders, reset failed MuPDF load promises cleanly, and added a cache-release helper.

### Reader & Notebook UX
- **Quick New Folder Access:** Added a direct **New Folder** action across mobile, tablet, and desktop Notebook toolbars, an inline creation form on compact screens, and a `+` subfolder button inside the folder browser header.
- **Xodo-Style Search Results List & Restored Selection Loupe:** Added an expandable search hits panel in the PDF Reader and restored the magnified selection loupe with Light/Dark/E-Ink contrast.

## v6.2.0 (Android `versionCode 21`)

### Study & Recall Interoperability
- **Anki `.apkg` Import & Export (Cloze & Image Occlusion):** Import existing `.apkg` decks (converting Anki `{{cN::...}}` clozes, HTML notes, and embedded media into local FSRS cards) or export Vade recall decks back to `.apkg` with preserved occlusion images/SVG masks and cloze prompts.
- **1-Tap Distill Chapter Highlights to Study Note:** Collect highlights, underlines, pinned protocols, and margin notes for the active chapter or topic into a structured Markdown Study Note complete with clickable page citations.
- **Inline Citation Peek & Anchor Return:** Preview cited textbook snippets inline directly from Study Notes via a popover before jumping into the PDF, and return to the originating note in one tap via the reader return trail.

### Reader, Reflow, Speech & Offline Sync
- **Audio-Weighted Neural Word Timing:** Keeps the Follow & Listen word highlight locked closely to spoken syllable pacing on Neural TTS playback clips.
- **Multi-Page Split Tables in Reflow:** Detects and stitches tables that continue across page boundaries with repeated headers so long clinical charts stay unified in Reflow mode.
- **Offline Scanned-Page OCR Fallback:** Adds on-demand page OCR (`Scan OCR` / `Run Page OCR`) in Reflow and PDF reading banners to recover selectable, indexable text from scanned handouts without requiring cloud uploads.
- **Cross-Device Sync Provider (WebDAV & Synced Folder):** Adds optional workspace sync to a WebDAV endpoint or local/SAF synced folder alongside `.vade` manual backups.

### Performance, Architecture & Viewport Polish
- **Modular Reader Architecture & Lazy MathJax:** Split large reader and reflow modules into focused hooks/parsers and moved `mathjaxRenderer` to on-demand dynamic loading so math assets only load when equations appear.
- **Mobile & Tablet Viewport Polish:** Fixed bottom-bar overlap on compact screens in Review, hardened legacy note defaults in vault indexing, and added an automated Playwright viewport regression suite across `360×780` and `1024×768`.

## v6.1.0 (Android `versionCode 20`)

### In-Reader Quick Study Notes, Templates & Clinical Workflow
- **In-Reader Quick Study Note Drawer:** Added a responsive Study Note drawer directly inside the PDF Reader (side-by-side split column on desktop/tablets, full-height slide-over drawer on mobile) with 1-tap **Cite p. N**, **Append Selection**, Read/Edit mode switching, clickable citations and wikilinks, and jump-to-Notebook support.
- **Clinical Templates, `/` Slash Commands & Read-Mode Search Highlights:** Added built-in clinical note templates (Drug Monograph, Morning Report, Differential Diagnosis, Daily Clinical Log), an inline `/` slash-command picker, multi-style callout presets (`[!warning]`, `[!tip]`, `[!question]`, etc.), and persistent visual match highlighting when searching inside Read mode.

### Offline Vault Search, Explore Links & Library Batch Tools
- **Study Notes & Vault Offline Indexing:** Extended Vade's offline BM25 search engine to index Study Notes and Obsidian Vault content automatically in the background and on demand from Backup & Storage Health.
- **Global Search Keyboard Ergonomics & Linked Notes in Explore:** Added `Ctrl/Cmd+K` toggling, `ArrowUp`/`ArrowDown`/`Enter` navigation, and `#tag` filtering in Global Search, and surfaced Linked Study Notes alongside cross-textbook matches in Explore.
- **Library Subject Filters & Batch Indexing:** Added interactive Subject, Rotation, and Unindexed filter chips plus a 1-tap **Index All Unindexed** queue action in Library.

## v6.0.0 (Android `versionCode 19`)

### Dynamic Material Design 3 & Follow & Listen Polish
- **Full Dynamic Theme Coverage Across Reader & Workspace:** Extended Material Design 3 / Android Dynamic Color tokens (`System Dynamic`, `Clinical Teal`, `Indigo Atlas`, `Warm Amber`, `Botanical Sage`, `Anatomical Rose`) to the Follow & Listen active word pill and glow (across PDF canvas SVG, Reflow mode, and Study Notes), the Follow & Listen floating dock, Focus Reading Ruler, text selection handles and action bars, lightbox, inline PDF links, navigation chrome, and workspace surfaces—while preserving pure monochrome E-Ink modes.

### Library, Reader & Build Reliability
- **Open PDF from Page 1 in Library:** Added a dedicated **Open PDF** action button (and book actions menu option) alongside **Continue** so textbooks can be opened directly from page 1 without losing resume-reading support.
- **Quiet MuPDF Diagnostics & Lockfile Sync:** Silenced non-fatal MuPDF font ascent/descent stderr warnings during PDF layout extraction and synced `package-lock.json` and CI dependency installation for clean builds.

## v5.3.1 (Android `versionCode 18`)

### Bionic Reading & Word Glow Pacer
- **Direct On-Page Bionic Reading & Word Glow Across All Layouts:** Added darkened word-stem emphasis with softened endings and a live Word Glow reading pacer across Horizontal Page Flip, Continuous Vertical Scroll, 2-Page Landscape Spread, and Distraction-Free Reflow modes—with automatic re-anchoring to newly visible pages when paused and a scanned-page notice with 1-tap **Skip to Text**.
- **Smart Content-Only Filtering & Ergonomic Dock Controls:** Filters out running headers, footers, and page numbers from both Bionic Reading and Word Glow pacing (with manual tap override to jump straight to any word), paired with compact, thumb-friendly pacer dock spacing and padding.

### UI, Accessibility & Performance Polish
- **Safe-Area, Viewport & Overlay Clearance:** Switched modal, sheet, and reader skeleton heights to dynamic viewport (`dvh`) sizing, fixed CSS cascade conflicts with safe-area bottom insets, and aligned floating toasts, notices, and pacer docks above bottom bars without overlap.
- **Touch Targets, Modal Focus Trapping & LIFO Escape Dismissal:** Upgraded small controls, highlight color swatches, tab close buttons, and dismiss triggers to comfortable touch targets; unified LIFO `Escape` dismissal across overlays; and added focus trapping and restoration to modals, drawers, and the media lightbox.
- **Reader, Library & Search Optimization:** Memoized reader callbacks to prevent unnecessary child view rebinds, keyed global workspace search on book identity to avoid restarting searches on page-progress updates, aligned Explore deferred search state, and moved Library topic counting to single-pass memoized calculations.

## v5.0.0 (Android `versionCode 17`)

### Stage 1 Native Android PDF Rendering Engine
- **Native `PdfRenderer` Capacitor Plugin (`NativePdfPlugin`):** Added a native Android PDF rendering bridge using `android.graphics.pdf.PdfRenderer` with direct SAF `ParcelFileDescriptor` access, synchronized thread-safe page rendering, and a bounded 3-document LRU pool for zero-lag textbook reading.
- **Zero-Base64 WebP Disk Cache & `±2` Pre-Rendering:** Renders bitmap pages directly into a bounded 96 MB WebP disk cache served via `Capacitor.convertFileSrc`, paired with background `±2` adjacent-page pre-rendering in both Continuous Vertical Scroll and Page Flip modes.
- **Automatic Cross-Platform Fallback (`pdfEngineAdapter`):** Routes Android native builds through `NativePdfPlugin` when available while seamlessly falling back to `pdf.js` on web browsers, desktop PWAs, and non-SAF documents without breaking existing backups or annotations.

### Reading Ruler & Focus Mask
- **Focus Mask Across PDF & Text Reflow:** Added an adjustable Reading Ruler overlay (`ReaderFocusRuler`) spanning Continuous Vertical Scroll, Horizontal Page Flip, and Text Reflow modes with `translate3d` hardware-accelerated curtains, `1L` / `2L` / `3L` line height calibration, and `Soft` / `Medium` / `Deep` dimming presets.
- **Unobstructed Edge Handle & Outside-Window Controls:** Positioned the handedness-aware drag clip strictly outside the active reading lines (below the bottom guide line with automatic above-top-line flipping near the bottom dock) and placed expandable lock/line/dim controls in the dimmed margin so text is never covered while reading.
- **4-Theme Parity & Reader Tools Integration:** Syncs cleanly across `Daylight`, `Night Call`, `E-Ink Paper`, and `E-Ink Dark` themes with persisted user preferences and quick access inside the Reader Tools sheet.

### Continuous Vertical Scroll & Reader Flow Polish
- **Smooth Continuous Scroll & Warm Multi-Book Tab Pool:** Supports lazy intersection-tiled vertical page scrolling alongside horizontal page-flip mode, warm multi-book switching, and a grouped Reader Tools sheet.

## v4.1.0 (Android `versionCode 16`)

### Hybrid Native Android SQLite FTS5 & Foreground Indexing Service
- **Native Android SQLite FTS5 Engine (Zero APK Bloat):** Implemented a dedicated Capacitor `NativeSearch` plugin backed by Android's built-in SQLite in WAL mode (`VadeSearchDatabaseHelper`), automatically using `FTS5` (with graceful `FTS4` fallback on older OEM builds) and native C-level BM25 ranking behind Vade's `SearchBackendAdapter` seam (`native-sqlite-fts5`). Queries across 30,000+ indexed textbook pages run in milliseconds on native threads with near-zero WebView RAM.
- **Screen-Off Foreground Indexing Service (`dataSync`):** Added `VadeIndexingService` with a quiet low-priority progress notification, bounded partial wake lock, and a native **Stop** action button wired directly into Vade's indexing abort controller—keeping long textbook indexing and FTS5 sync jobs alive reliably when locking the screen or switching apps on Android.
- **Seamless Cross-Platform Hybrid Routing:** Android devices automatically activate `Native SQLite FTS5` and incrementally sync existing IndexedDB `page_text_index` books without re-reading PDFs, while Web, Desktop, PWA, and older APK installs seamlessly continue using the v4.0 Off-Thread Web Worker BM25 engine.

## v4.0.0 (Android `versionCode 15`)

### Zero-Cloud Clinical Intelligence & High-Performance Local Engine
- **Off-Thread Inverted BM25F Search Engine (IndexedDB v4 + Web Worker):** Upgraded local indexing with a sharded inverted posting index (`inverted_postings`, `index_meta`, `concept_facts`) running inside a dedicated Web Worker via a pluggable `SearchBackendAdapter` seam. Searches across 30,000+ textbook pages execute in milliseconds with zero main-thread RAM bloat, instant vocabulary autocomplete, bounded typo correction (e.g., `suggamadex` → `sugammadex`), heading/clinical-richness ranking, and optional reference-page filtering.
- **Zero-Hallucination Clinical Concept Dossier:** Added a 1-tap offline Concept Dossier accessible from Global Search, Cross-Textbook Lookup, and Retention Radar. Synthesizes **verbatim textbook passages** across your entire library into `Overview`, `Doses & Targets`, `Red Flags`, `Compare Books`, and `Notes & Cards` tabs—complete with UK/US spelling & drug synonym unification (`adrenaline` ↔ `epinephrine`, `suxamethonium` ↔ `succinylcholine`) and automatic **Cross-Book Numerical Discrepancy Detection**.
- **Deterministic Smart Cloze & Q&A Card Builder:** Create high-yield spaced-recall cards in 1–2 taps from any Concept Dossier passage, Clinical Notebook highlight, or Review deck. Automatically detects clinical doses, physiological thresholds, crisis actions, and mechanisms, supports native `{{c1::...}}` masked-recall rendering in Review, and flags near-duplicate cards already in your deck.
- **Adaptive Weakness Radar & Cross-Book Companion Chapters:** Retention Radar on Today now tracks your FSRS fragile & leech concepts with direct 1-tap `Dossier` and source-page jumps, computes deterministic exam-countdown pacing targets, and surfaces cross-book **Companion Chapters** matching your active daily reading passage.
- **Non-Destructive Upgrade & Full Backup Compatibility:** Existing IndexedDB v3 page indexes automatically backfill into the v4 inverted BM25 & clinical-facts engine in low-priority background batches without re-reading your PDFs, while `.vade-index.gz` backups remain 100% compatible.

## v3.1.0 (Android `versionCode 14`)

### Calm Ergonomics & Accessible UI Redesign
- **Unified Workspace Preferences Drawer:** Consolidated Display Theme (`Daylight`, `Night Call`, `E-Ink Paper`, `E-Ink Dark`), UI Comfort Text Scale (`Standard`, `Comfortable`, `Large`), Reader Handedness (`Right-Handed` / `Left-Handed`), Active Rotation Filter, Target Exam Countdown, Backup & Storage Health shortcuts, and quiet Optional AI Helpers status into a single calm slide-over / bottom-sheet drawer accessible from the top bar.
- **Streamlined 3-Zone Top Bar & Decluttered Today Desk:** Simplified the top navigation to Brand | 4 Workspace Views | Search + Preferences. Replaced the always-on utility strip on Today with a conditional 1-line active-focus banner, consolidated Reading Granularity, Length, and Passage Stepper into one top row, and flattened clinical briefs with hairline dividers (zero nested boxes) so `Begin Reading` sits comfortably above the fold.
- **Library Progressive Disclosure (`···` Manage Sheet):** Replaced cluttered multi-button textbook cards with calm 3-tier cards (`Active on Today`, dot-separated unboxed rotation tags, and a 2-button `Continue` + `Outline` footer) paired with a full-width `>= 48px` Manage Actions Sheet containing inline Rotation Tag management, Book Info & Fixed PDF Export, Offline Search Indexing, Deep Scan Structure, Relink Local PDF, and Removal.
- **Thumb-First PDF Reader Ergonomics & 1-Tap Cross-Book Compare:** Slimmed the mobile reader top bar so chapter titles stay legible, promoted 1-tap **Compare** directly into the primary bottom dock, moved **Table of Contents**, **Bookmarks & Protocols**, and **Rotate** into the thumb-reachable overflow menu, and added **Left-Handed / Right-Handed** bottom dock mirroring.
- **Mobile-First Notebook & Ergonomic Spaced Recall:** Added collapsible mobile filter disclosure in Clinical Notebook, flattened card styling with hairline dividers, positioned Review's Reveal & 4-button FSRS grading dock in the lower thumb zone (`>= 52–56px` targets), and added full desktop keyboard shortcuts (`Space`/`Enter` reveal, `1`–`4` FSRS grade, `S` open source).
- **Accessibility & Touch Polish:** Enforced `>= 44px` minimum touch targets across navigation, reader controls, and cards, added a Skip-to-Main-Content link, polite live status announcements, high-contrast `:focus-visible` rings, `@media (prefers-reduced-motion: reduce)` guards, and full 4-theme (`Daylight`, `Night Call`, `E-Ink Paper`, `E-Ink Dark`) visual parity.

## v3.0.0 (Android `versionCode 13`)

### Refined Book Indexing Engine v2
- **Clean Multi-Column Clinical Text Extraction:** Upgraded the offline indexing pipeline (`indexVersion: 2`) to normalize PDF ligatures (`ﬁ`, `ﬂ`, `ﬀ`, `ﬃ`, `ﬄ`, `ﬅ`, `ﬆ`), de-hyphenate line-wrapped drug and anatomy terms (`dantro-\nlene` → `dantrolene`), and preserve strict 2-column textbook reading order using vertical-gutter column detection.
- **Reference & Index Noise Tagging:** Automatically identifies bibliography/reference pages and back-of-book subject indexes during indexing so clinical lookup prioritizes actionable textbook chapters over citation lists.
- **Faster Parallel Indexing & Per-Book Controls:** Uses bounded 3-page concurrent extraction with live `pages/sec` and ETA reporting, per-book **Index / Resume / Upgrade v2 / Reindex** controls in Storage Health and Library, and passive background v2 indexing as you read.

### Portable Offline Search Index Backup & Restore
- **Never Re-Index After Reinstalling:** Export your entire offline full-text search index as a dedicated gzip-compressed archive (`.vade-index.gz` on Web, `.vade-index.json` via Android SAF) or bundle it directly inside a Full Workspace Backup via the opt-in **Include offline search index** checkbox (while keeping Lightweight Cross-Device Sync packages small and fast).
- **Smart Cross-Reinstall Book Remapping:** Restoring an index backup on a freshly installed app automatically remaps every book by exact ID, filename + file size, normalized filename, or title overlap with a pre-restore match preview and **Merge Missing** vs. **Overwrite Existing** controls.

### Clinical-Grade Cross-Textbook Lookup (Today & Inside Reader)
- **UK/US Medical Orthography & Drug Synonyms:** Cross-book lookup now expands common clinical spelling and drug/acronym equivalents offline (`adrenaline` ↔ `epinephrine`, `lignocaine` ↔ `lidocaine`, `suxamethonium` ↔ `succinylcholine`, `anaesthesia` ↔ `anesthesia`, `haemorrhage` ↔ `hemorrhage`, `MH`, `LAST`, `RSI`, `PONV`, and more).
- **Grouped Textbook Comparison & Highlighted Context:** Replaces flat noisy hit lists with per-textbook comparison cards, custom query search, **Other Books / All Library / Notes & Pins** scope tabs, reference-page suppression, and bold highlighted matched terms inside the highest-signal clinical sentence.
- **In-Reader Cross-Book Lookup & 1-Tap Return Trail:** Tap **Compare** on any selected text in Page View or Reading Mode—or open **Cross-Book Lookup** from the reader overflow menu—to compare parallel passages across your library and jump straight back with the 1-tap **Return: `<Book>` · p. N** trail.

## v2.1.0 (Android `versionCode 12`)

### Reading Mode Annotations & Two-Way PDF Sync
- **Highlights, Underlines, Clinical Notes & Flashcards in Reading Mode:** Select any passage in Reading Mode to open a compact Floating Selection Bar with 1-tap 6-color clinical highlights, underlines, direct inline clinical notes, `+ Card` flashcard creation, and passage copying.
- **Bottom Toolbar Rapid Marking Mode:** Choosing **Highlight** or **Underline** from the bottom dock now keeps you inside Reading Mode with an adapted 6-color swatch sub-bar so every text selection is marked immediately without leaving text reflow.
- **Two-Way Sync with Page View & Save PDF:** Recovers exact per-line PDF coordinates for Reading Mode annotations and hydrates rect-only Page View and embedded PDF annotations back into Reading Mode—keeping Page View SVG overlays, Clinical Notebook, and **Save PDF** export fully synchronized.
- **Full E-Ink Dark Parity:** Added high-contrast monochrome styling across Reading Mode inline marks, the floating selection bar, the top tool sub-bar, the bottom reader dock, and the tap-to-edit annotation inspector.

### Reading Mode Figures, Clinical Tables & Peek Page
- **Inline Cropped Figures & Clinical Tables:** Automatically detects embedded figures, vector flowcharts, and bordered or borderless clinical dosing tables and renders crisp cropped snapshots inline while suppressing duplicated table text.
- **Zoomable Media Lightbox & Per-Page Peek:** Tap any inline figure or table to inspect it up close in a zoomable lightbox, or tap **Peek Page** on any reflowed page to glance at the original PDF page layout without leaving Reading Mode.

### Reading Mode Text Extraction & Stability Fixes
- **Accurate Single- vs. Two-Column Detection:** Replaced span-center heuristics with strict vertical-gutter 2-column detection so single-column publisher PDFs with ligatures, italics, or bold spans are never falsely split or dropped.
- **Typography & Spacing Fidelity:** Normalized PDF ligatures (`ﬀ`, `ﬁ`, `ﬂ`, `ﬃ`, `ﬄ`, `ﬅ`/`ﬆ`), fixed span width overestimation and dropped inter-word spaces, kept inline superscripts/subscripts (`mmol.L⁻¹`) unbroken, preserved standalone subheadings in obfuscated fonts, normalized CropBox offsets, and filtered stray dotted footer rules.
- **Reader Polish & Audit Fixes:** Fixed annotation inspector note-saving state transitions, pinned reader chrome while the Reading Mode selection bar is open, prevented transient status toasts from overlapping selection bars or inspectors, and expanded automated unit tests to 109 passing checks.

## v2.0.0 (Android `versionCode 11`)

### Modular PDF Reader Architecture & Reader Ergonomics
- **Modularized `PdfReaderView`:** Decomposed the monolithic PDF Reader into `React.memo`-isolated subcomponents (`ReaderTopBar`, `ReaderAnnotationLayer`, `ReaderAnnotationInspector`, `ReaderBookmarksDrawer`, `ReaderSearchBar`, `ReaderSpreadSecondaryPage`, and `ReaderBottomDock`) so ink strokes, highlight drags, and tool switches no longer re-render unrelated reader chrome on mid-range Android tablets and E-Ink devices.
- **Quick Bookmarks & Pinned Protocols:** Pin dosing tables, crisis algorithms, and high-yield figures with category labels (`Protocol`, `Crisis`, `Dosing`, `Figure`, `General`) per textbook for 1-tap jump recall inside the reader's Bookmarks drawer.
- **Tap-to-Edit & Recolor Highlights & Notes:** Tap any existing highlight, underline, or sticky note directly on the page to recolor its clinical semantic highlight palette or edit its clinical note inline without deleting and recreating it.
- **Optional 2-Page Landscape Spread:** On wide landscape tablets and desktops (`>= 900px`), toggle side-by-side 2-page spread reading with synchronized 2-page stepping and companion page rendering.

### Full-Book Persistent Offline Search & Bounded Memory Cache
- **Zero 180-Page Search Cap:** Global and in-document textbook search now scans every page across 1,000–1,500+ page medical references (e.g., Miller's, Marino's) with live page progress reporting.
- **Incremental IndexedDB Offline Search Index:** Persists extracted page text in IndexedDB (`page_text_index`) with 1-tap full-book offline indexing so subsequent searches across entire libraries are instant and 100% offline.
- **Bounded LRU Memory Cache:** Replaced unbounded in-memory page text caching with a strict dual-limit LRU cache (`320` pages / `1.6 MB` text cap) to prevent memory growth during cross-book searches.

### Android SAF Multi-Import, Missing-PDF Relink & Storage Hygiene
- **Multi-File Android SAF Import:** Updated native `SafPdfPlugin` with `Intent.EXTRA_ALLOW_MULTIPLE` and `ClipData` batch persistence so multiple textbooks can be imported in a single Android document picker session.
- **Missing-PDF Detection & 1-Tap Relink PDF:** Automatically detects missing local PDF blobs or revoked/moved Android SAF URIs and provides 1-tap **Relink PDF** recovery in both the Library and PDF Reader while preserving all highlights, bookmarks, progress, and flashcards.
- **Smart Textbook Deletion Choice & Storage Health Diagnostics:** Removing a textbook now presents an explicit impact modal (**Keep Linked Flashcards** vs. **Delete Textbook & Linked Flashcards** including unreferenced diagram blobs), paired with a dedicated **Storage Health** tab tracking storage quota/usage, offline search index coverage, unsynced PDF annotations, missing PDFs, and 1-tap orphaned diagram image cleanup.
- **Portable Cross-Device Sync Package:** Added a lightweight `.json` Sync Package export (stripped of device-specific Android SAF URIs) paired with Smart Merge restore and 1-tap Relink PDF so highlights, pinned protocols, progress, and FSRS cards transfer cleanly between phone, tablet, and desktop while keeping large PDFs local.

## v1.7.0 (Android `versionCode 10`)

### Native PDF Internal Hyperlinks & Cross-Reference Navigation
- **Clickable Internal PDF Links:** Full support for ISO 32000-1 PDF `/Link` annotations inside the PDF Reader—including Table of Contents rows, inline cross-references (e.g., *"See Chapter 5"* / *"Table 1-1"*), Subject Index entries, named destinations, explicit `/XYZ` / `/FitH` / `/FitR` / `/Fit` destinations, and standard PDF named navigation actions (`FirstPage`, `PrevPage`, `NextPage`, `LastPage`, `GoBack`).
- **Exact Mid-Page Destination Landing:** When a PDF internal link specifies a vertical coordinate (`/XYZ` or `/FitH`), Vade scrolls smoothly to the exact target position on the destination page and marks it with a calm, dismissible `Linked destination · p. N` cue.
- **Jump-Back History Stack:** Following any internal hyperlink records your origin page and scroll offset and surfaces a 1-tap **`Back to p. N`** button (also accessible via Android Back gesture and `Alt+Left`) so you can hop to a figure, dosing table, or crisis protocol and return right where you left off.
- **Non-Interfering & Secure by Default:** Link hit-targets activate only in **Read** mode (never interfering with Highlight, Underline, Freehand Pen, or Diagram Snip tools) and strictly allow only `https:`, `http:`, and `mailto:` external URIs.

### Zero-Cost Intelligent Reading & Focused Passage Selection
- **On-Device Focused Passage Selection (100% Offline):** Automatically parses textbook structure (sub-headings, printed Table of Contents pages, clinical tables, dosing rules, and high-yield paragraphs) to surface exact 2–5 minute focused passages with mid-page Y-coordinate jump landing and structured local clinical takeaways—zero API keys, zero quota errors, and zero cloud dependency.
- **Free Public Medical Reference Enrichment (Offline-Cached):** Enriches textbook metadata and clinical topics using free, keyless public APIs (Open Library, Crossref, and PubMed/Wikipedia) with permanent local IndexedDB caching so every fetched book profile and clinical summary remains available offline.
- **Deep Scan Structure & Book Info:** Added 1-tap **Deep Scan Structure** (printed TOC parser + typographic heading extractor) and **Book Info** modal in the Library for TOC-less and scanned medical PDFs.
- **Import Metadata Review, Online Lookup & Fixed-Metadata PDF Export:** Every imported PDF opens a **Review Textbook Info** modal that flags garbled embedded titles (e.g., `Microsoft Word`, `Untitled`), auto-detects opening-page ISBNs and publication years, supports 1-tap Open Library & Crossref edition lookup plus full manual editing (Title, Authors, Edition, Publisher, Year, ISBN, Clinical Summary, Rotation Tags), and includes an optional **Export Fixed PDF** action that writes corrected ISO 32000 `/Info` metadata into a portable PDF copy on Web and Android SAF.

### Android Backup & Restore + Upgrade Signing Fixes
- **Native Android SAF Backup & Restore (`ACTION_CREATE_DOCUMENT` / `ACTION_OPEN_DOCUMENT`):** Fixed silent export failures and greyed-out `.json` file selection in Android/HarmonyOS WebViews by routing manual backup export and restore directly through Android's native Storage Access Framework, and fixed `Invalid mode: wt` stream errors in Automatic Local Folder Sync.
- **Reliable Web Downloads & Strict Restore Sync:** Deferred blob URL cleanup for reliable browser downloads, added UTF-8 BOM / `FileReader` tolerance when importing `.json` files, and ensured active textbook state refreshes cleanly after Smart Merge or Replace Workspace restores.
- **Persistent Release APK Signing:** Added environment-driven `signingConfigs.release` and GitHub Actions secret keystore signing so future APK upgrades install cleanly over previous builds without signature conflicts.

## v1.6.2 (Android `versionCode 9`)

### HarmonyOS 3.0 & Older Android WebView Compatibility Fix
- **Fixed `Uncaught ReferenceError: Iterator is not defined` on HarmonyOS 3.0 / Huawei MatePad:** Switched both the main PDF engine import (`pdfjs-dist/legacy/build/pdf.mjs`) and the bundled PDF Web Worker (`public/pdf.worker.min.mjs`) to Mozilla's official legacy PDF.js builds, which include full polyfills for `Iterator`, `Uint8Array.fromBase64/toBase64`, `Map.prototype.getOrInsertComputed`, `Promise.withResolvers`, `Promise.try`, and `URL.parse` inside both the main thread and the isolated PDF worker thread.
- **Pre-Module WebView Safety Shims:** Added lightweight pre-module shims in `index.html` and `src/polyfills.ts` (`Iterator`, `Object.hasOwn`, `Uint8Array` base64 helpers, `Promise.withResolvers`, `Promise.try`, `URL.parse`) that execute before ES modules evaluate so older Chromium System WebViews (Chromium 91–125, HarmonyOS 3.0, and E-Ink Android tablets) boot cleanly and render textbooks without startup crashes.

## v1.6.1 (Android `versionCode 8`)

### Android Startup & Upgrade Stability Hotfix
- **Fixed Blank Dark Screen After Splash on Android Upgrades:** Disabled PWA Service Worker registration inside native Capacitor Android APKs (which already bundle all web assets locally) and added native pre-boot cleanup in `MainActivity` that clears stale Chromium `Service Worker` and `CacheStorage` files on APK version upgrades—strictly preserving `IndexedDB` textbooks, highlights, and flashcards.
- **Broad Android WebView & E-Ink Compatibility:** Added lightweight runtime polyfills (`Promise.withResolvers`, `Promise.try`, `URL.parse`, `Map.prototype.getOrInsertComputed`) before `pdfjs-dist` initialization and set Vite's build target to `chrome91` / `es2020`.
- **Startup Recovery Guard & Offline APK Cleanliness:** Added a React ErrorBoundary and boot recovery watchdog so startup errors never leave an empty dark screen, validated `VITE_AI_API_BASE_URL` strictly as an HTTP(S) URL, and kept standalone Android APKs cleanly offline when no remote AI server URL is configured.

## v1.6.0 (Android `versionCode 7`)

### Intelligence & Offline-First AI Caching
- **Gemini + Google Search Grounding (Offline-Cached):** Added server-side Gemini integration with Google Search grounding that understands each medical textbook in your collection (edition context, clinical scope, suggested anesthesia rotation tags, and verifiable reference citations) and persists every fetched profile locally in IndexedDB.
- **Smart Clinical Topic Briefs:** Replaced static placeholder text on Today's Read with concise, high-yield clinical summaries, bulleted recall pearls, and an active-recall focus question grounded in the actual PDF opening pages and Google Search. Once fetched, every brief is permanently cached offline (with automatic local PDF excerpt fallback whenever offline).
- **AI Topic & Chapter Recognition for TOC-less Books:** For scanned or unbookmarked PDFs, Vade samples representative pages and uses Gemini + Google Search to recognize real clinical chapters and page ranges, saving the structured TOC locally for offline study.
- **Smarter Single-Textbook Topic Selection:** Added an on-demand **Smart** AI draw button that prioritizes high-yield unread and weak topics within the active textbook and caches priority weights locally so offline draws stay smarter too.

### Calmer Home Screen & Single-Textbook Focus
- **Interactive Library Shelf Selector:** Today's Read and random topic draws now pull strictly from **one selected textbook at a time**—tap any textbook in the **Library Shelf** to switch your active reading source instantly.
- **Collapsible Retention Radar:** Tap the Retention Radar header bar to collapse it down to a compact 1-line summary (streak, retention %, flagged weak topics) and reclaim screen space; state persists automatically across sessions.
- **Reduced Stimulatory Overload:** Consolidated the Home Screen utility strip into clean, icon-led controls (theme switcher, rotation filter, exam countdown, backup trigger) with fewer redundant text labels and a calmer editorial hierarchy.

### Responsive Fluid Typography & Zero-Overspill Fixes
- **App-Wide Overflow Elimination:** Fixed button and text overspill on narrow portrait phones (including 5-digit page ranges like `Continue · p.11631` alongside `Topics` in Library cards), landscape phones, and tablets using fluid `clamp()` typography, `min-w-0` truncation, and responsive wrapping across Library, Today, Notebook, Review, and Backup modals.

## v1.5.0 (Android `versionCode 6`)

### Clinical Study & Organization
- **Clinical Pearls & Highlight Notebook (Obsidian / Markdown Export):** Dedicated **Notebook** tab aggregating every highlight, underline, and sticky note across all textbooks—filterable by book, semantic color (e.g., Red Flags & Critical Doses, Core Concepts, Pharmacology), annotation type, and keyword, grouped by Book, Chapter, or Color, with 1-tap Obsidian Markdown copy/export and direct `+ Card` flashcard creation.
- **Exam / Rotation Focus Mode:** Tag textbooks or individual chapters across 30+ organized **Anesthesia Subspecialties** (*Cardiothoracic, Neuroanesthesia, Obstetric, Pediatric, Regional & Acute Pain, Chronic Pain, ICU / Critical Care, Trauma & Burn, Transplant, Thoracic & OLV, Ambulatory / NORA, Vascular, Bariatric & ENT, Geriatric*), **Core Anesthesia Topics** (*Airway Management, Pharmacology & TIVA, Hemodynamics & Shock, Mechanical Ventilation, Acid-Base & Fluids, Coagulation & Transfusion, POCUS & TEE, Perioperative Crises, Monitoring & Physics, Preoperative Assessment, Neuromuscular Blockade, PACU & Complications*), and **Exams & Board Prep** (*Board Prep, ABA Basic / Advanced, EDAIC / FRCA, ITE, Oral Boards / OSCE*) plus custom tags—filtering Today's Reading Desk and the FSRS Review queue with an optional exam countdown.
- **Compact Offline Retention Radar & Weak-Topic Radar:** Space-efficient 12-week study activity grid paired side-by-side with FSRS retention metrics, daily streak, and ranked weak topics on landscape phones and tablets for zero wasted whitespace and 1-tap chapter jump-back.

### PDF Reader & Stylus Enhancements
- **Automatic Margin Crop & 2-Column Smart Snap Zoom:** Auto-detects and trims wide white textbook margins and supports double-tap / 1-tap 2-column snap zoom (`Left Column` / `Right Column` / `Full Page`) for 2-column medical references on phones and 7–10" E-Ink slates.
- **Freehand Single-Stroke Eraser, Undo/Redo & Straight-Line Highlighter Mode:** Upgraded stylus/pen toolkit with single-stroke eraser hit-testing, stroke-level Undo/Redo history, and a Straight-Line Highlighter toggle for crisp horizontal line highlights by stylus or drag.
- **In-Document Page Search & Match Highlighting:** Fast search inside the active textbook (`Ctrl/Cmd+F` or reader header Search) with Prev/Next match jumping and exact bounding-box match highlights rendered directly on the PDF page.
- **Split-Screen Tablet Docking (`>= 1024px`):** On tablets, foldables, and large E-Ink slates, the Chapter Outline (left) and Flashcard Composer (right) dock cleanly beside the live PDF page instead of covering your reading area.

### Android Native & Offline Resilience
- **Automatic Local Backup Reminders & Android SAF Folder Sync:** Pick a single local folder once (e.g., `Documents/VadeBackups` via Android `ACTION_OPEN_DOCUMENT_TREE`, syncable with Syncthing/Drive) and configure session, daily, or weekly timestamped `.json` backups with a subtle `Backup Due` badge when overdue.
- **Open-With / Share PDF Intent (`ACTION_VIEW` / `ACTION_SEND`):** Registered Vade as a native Android PDF handler so tapping or sharing a clinical guideline PDF from Downloads, WhatsApp, or email imports and opens it straight inside Vade.
- **Android Home-Screen Study Widget:** Minimal launcher widget showing today's clinical topic, textbook reference, and due flashcard count for 1-tap launch to Today or Review between cases.

## v1.4.0 (Android `versionCode 5`)

### PDF Annotation & Stylus Upgrades
- **Uniform, High-Legibility Highlighter + 6-Color Palette:** Replaced overlapping highlight boxes with merged, normalized line geometry rendered in a single-pass SVG layer (`mix-blend-mode: multiply` on Daylight White Paper, `screen` on OLED Night Paper) across 6 clinical colors (Clinical Amber, Clinical Sage, Cerulean Sky, Alert Rose, Neuro Violet, Warm Peach).
- **Underline & Freehand Pen Tools:** Added dedicated Underline and Freehand Pen (Fine / Med / Bold + Undo) tools with full ISO 32000 PDF embedding (`/Highlight`, `/Underline`, `/Ink`, `/Text`) and XFDF sidecar export.
- **Stylus / Pen Support with Palm Rejection:** Supports pressure-sensitive stylus drawing, Stylus Auto-Ink in Read mode, and automatic/toggleable Palm Rejection so resting palms and fingers scroll cleanly without leaving stray marks.

### Performance & Study Workflow
- **Adjacent Page Pre-Rendering:** Off-screen bounded `[page - 1, page, page + 1]` canvas pre-render cache for instant, zero-lag page turns on large textbooks.
- **Image Occlusion Flashcards:** Draw numbered opaque occlusion masks directly over snipped anatomical diagrams, ECGs, and clinical flowcharts with both single interactive cards and Anki-style 1-card-per-mask FSRS scheduling.
- **WebP Diagram Storage (`card_images`):** Compresses snipped diagrams to binary `image/webp` Blobs stored in a dedicated IndexedDB v2 store instead of Base64 PNG strings, with reference-safe cleanup and lossless Backup/Restore support.
