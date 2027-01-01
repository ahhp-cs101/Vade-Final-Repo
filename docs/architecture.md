# Vade architecture roadmap

**Resume here.** The current checkpoint is the source of truth across sessions.
For agents that do not discover `AGENTS.md`, use this prompt:

> Read AGENTS.md and docs/architecture.md, inspect the working tree, and resume
> the first unfinished item. Preserve behavior, run its checks and update the
> checkpoint. Do not release or push.

## Current checkpoint

- **Phase A (A1–A10) complete.** Baseline `d7154c6` (7.1.1). The local
  working tree or cumulative `vade-b2.patch` is required; the baseline
  alone lacks these changes. No version, dependency, schema or native changes.
- Phase A checks: Node 22.22.2, TypeScript, **501/501 tests** including the large
  backup case, Vite production build, `git diff --check` and Chromium at
  360×780 and 1024×768 (zero overlaps and errors). Vite warned about chunk
  size. The handoff patch was verified against the baseline with a temporary
  index. Hardware and failure scenarios still to verify are in the log.
- **Active: B2 — isolate startup reads.** B1 Chromium comparison complete.
  `src/lib/workspaceStartup.ts` now supplies `useWorkspaceBootstrap`. TypeScript
  and three focused tests passed. Full tests, rebuild, benchmark and viewport
  suite pending. No Android device attached. Do not migrate data or change
  storage formats without a separate decision.

## A — Split oversized components

Work in order, one independently verifiable change at a time. File sizes at the
baseline help locate the problem; the goal is clear ownership of behavior.

| ID | Owner to extract | Behavioral checks before completion |
|---|---|---|
| A1 ✓ | PDF reader (5,433 lines): capture and card composer | Destination choice, citations, mask modes, save/cancel and preview cleanup |
| A2 ✓ | PDF reader: internal links and return history | Same-page destinations, cross-page scroll restoration, named actions, Android Back, book switch |
| A3 ✓ | PDF reader: word pacer | Pause during overlays, re-anchor on page/mode changes, timer cleanup and speech handoff |
| A4 ✓ | PDF reader: page surfaces and reader controls | Vertical, horizontal, spread and reflow; selection, zoom, pen and export |
| A5 ✓ | StudyNotesWorkspace (4,546): note listening and pacing | Paused preference changes, tables and note switches |
| A6 ✓ | StudyNotesWorkspace: editor, drafts and navigation | Autosave, undo, daily notes, mobile Back, desktop split, read-only tables |
| A7 ✓ | MarkdownRichText (2,413): table renderer | Token offsets, scrolling, edit-only resizing, links and narration |
| A8 ✓ | BackupRestoreModal (1,876): export and restore workflows | Protected/plain archives, cancellation, verification, merge/replace and failed writes |
| A9 ✓ | Workspace hooks and App: separate bootstrap, persistence and relinking | First run, denied storage, interrupted restore and missing PDFs |
| A10 ✓ | Review remaining responsibilities, including PDF and reflow engines | Document outstanding coupling and add follow-up items before closing A |

Keep React hooks unconditional. Let the owning feature expose typed actions;
keep pure transformations independently testable. Avoid introducing global
state, changing storage formats or redesigning UI during extraction. Preserve
existing lazy loading, DOM identifiers, accessibility and native fallbacks.

## B — Storage and scalability

1. **B1: measure first.** Run `npm run build` then `npm run bench:startup`
   on a quiet machine. Use `npm run bench:startup -- 1` for a quick check.
   Record the runtime, fixture counts, time to usable Library, concurrent
   IndexedDB transaction window and sampled JavaScript heap. Separately
   measure Android WebView startup and process memory on hardware.
2. **B2: isolate startup reads.** Introduce a typed read interface around the
   existing eight collections. Preserve parallel execution, sorting, legacy
   normalization, retry, first-run decisions and the loading gate. Test a
   failed read alongside successful ones. Repeat the B1 benchmark.
3. **B3: evaluate incremental loading.** Trace consumers of the expensive
   collections, including background jobs, export and sync. Distinguish
   unloaded from empty before deferring any read. Check concurrent edits,
   navigation, search, recovery and backups against the eager baseline.
4. **B4: validate on device.** Compare repeated cold starts and memory under
   pressure; verify offline operation, denied access, kill/relaunch and retry.
   Require a separately approved migration and tested rollback before changing
   the primary store.

### B1 — Baseline

`scripts/benchmark-startup.mjs` and `package.json` add a local benchmark.
Use `npm run bench:startup -- 5 --compare` to also omit annotations, cards
or notes in turn. Each sample seeds the app-created schema in an isolated
temporary profile and restarts Chromium, blocking service workers and disabling
HTTP caching. OS caches can remain warm. The app opens directly to Library
with setup completed. The script verifies the eight record counts and observes
the first enabled Library control across two consecutive frames.

Five runs per fixture on Linux x64, Node 22.22.2, headless Chromium at 360×780
before B2 (medians):

| Fixture | Library ready | Overlapping getAll transaction window | Sampled peak JS heap |
|---|---:|---:|---:|
| Empty | 263.2 ms | 4.4 ms | 5.49 MiB |
| Large | 827.1 ms | 493.8 ms | 29.28 MiB |

Large: 20 books, 10,000 highlights, 5,000 cards, 2,000 logs, 20 notebooks,
100 folders, 1,793 notes (~8 KiB each), 500 media metadata records. No PDF
or media binaries or page indexes. Transaction times include shared queue
delays; do not sum them. Frame samples can miss short peaks and exclude
native allocations. These results do not estimate Android process memory.

The comparison run rotated all five fixtures on the same host (Ryzen 7 PRO
5875U, Chromium 161.0.8219.4; five starts each). Each omission uses the same
large fixture with just that store empty.

| Fixture | Library ready | Transaction window | Sampled peak JS heap |
|---|---:|---:|---:|
| Empty | 268.2 ms | 5.1 ms | 5.47 MiB |
| Large | 838.8 ms | 500.9 ms | 30.00 MiB |
| Without annotations | 605.1 ms | 302.7 ms | 26.11 MiB |
| Without cards | 685.3 ms | 392.9 ms | 27.95 MiB |
| Without notes | 592.3 ms | 289.6 ms | 15.45 MiB |

Notes have the largest observed heap difference (14.55 MiB) and a 246.5 ms
ready-time difference. The annotation difference is also substantial (233.7 ms).
These are whole-app comparisons, including work downstream of each read.
They are neither additive nor guaranteed savings from deferring a collection.

### B2 — Startup read interface

`src/lib/workspaceStartup.ts` maps `WorkspaceStartupReader` to the existing
IndexedDB functions. All eight reads start together and reject as a group
on failure. This is a readiness guarantee; the separate transactions do not
give a single point-in-time database snapshot. `src/hooks/useWorkspaceBootstrap.ts`
still requests persistent storage concurrently, checks cancellation and owns
first-run and error behavior. `src/lib/workspaceStartup.test.ts` checks parallel
launch, failed-read retry, ordering and legacy defaults using synthetic data.

### B3 — Consumers to protect before deferring note bodies

- `App.tsx` mounts `RecoveryReview` as soon as loading finishes. `ExploreView`
  uses notes for topic matches; the reader, notebook and send-to-note flows
  read and update notes directly. Never expose placeholder content to editors.
- `useIndexingController` computes `studyVaultSyncSig` and schedules vault
  synchronization 650 ms after loading. An unloaded vault must not trigger
  removal of existing indexed notes.
- `useRelinkAndRestore` uses `studyNotesRef` for Android automatic backup and
  restore merge. `BackupRestoreModal` supplies notes to manual backup and
  WebDAV. Require a complete snapshot before any of these operations.
- First experiment: vary note body size at fixed note count. IndexedDB stores
  whole records, so discarding bodies after `getAll()` still pays the full
  read cost. Compare key-only and bounded reads on a disposable fixture.
  Test edits during loading, failed reads, retries, and startup with only
  notes present before changing the app's loading gate.

## Later phases (proposed, require separate scope)

- C — Durability: separate user corrections and revision history from disposable
  indexes. Verify recovery with the optional index omitted.
- D — PDF performance: benchmark rendering, pen latency and memory on real
  devices before changing rendering paths.
- E — Design system: consolidate shared controls, scrolling, spacing and themes.
- F — Clinical concepts: link evidence, notes and cards across books with source
  references. Verify links survive backup, restore and relinking.

## Moving between machines

With a shared working tree the checkpoint is enough. On a different machine,
use the same Git revision plus all work in progress. A patch made with only
`git diff` omits new and staged files. To use the cumulative B2 patch, start on a
clean checkout of `d7154c6` on a fresh branch:

```sh
git apply --check ../vade-b2.patch
git apply ../vade-b2.patch
git status --short --untracked-files=all
```

The cumulative patch includes all of Phase A. Do not stack it on an earlier patch.
To regenerate it from this uncommitted tree, review `git status --short
--untracked-files=all` first. Run the following only when **every** change
under the listed paths belongs to the handoff. Use a new output filename
if a patch already exists. The temporary index leaves staging untouched.

```sh
(
  set -eu
  tmp=$(mktemp -d)
  trap 'rm -f "$tmp/index" "$tmp/index.lock"; rmdir "$tmp"' EXIT
  export GIT_INDEX_FILE="$tmp/index"
  git read-tree d7154c6
  git add -- AGENTS.md README.md docs/architecture.md package.json scripts/benchmark-startup.mjs scripts/playwright-viewport-smoke.mjs src
  git diff --cached --check d7154c6
  git diff --cached --binary d7154c6 > ../vade-b2.patch
  expected=$(git write-tree)
  git read-tree d7154c6
  git apply --cached ../vade-b2.patch
  test "$(git write-tree)" = "$expected"
)
```

For committed work, a local Git bundle can transfer the changes without publishing:

```sh
# Source: from a clean tree with completed work committed locally
git bundle create ../vade-handoff.bundle HEAD ^d7154c6
# Destination: from an existing Vade clone containing d7154c6, clean tree
git bundle verify ../vade-handoff.bundle
git fetch ../vade-handoff.bundle HEAD
git switch -c resume-vade FETCH_HEAD
```

Use a fresh branch name if `resume-vade` exists. Inspect the log and diff
before continuing. The bundle contains all commits since the baseline; review
them before sharing. Reinstall dependencies on the destination machine.

## Reproducible checks

Use Node from `.nvmrc` and npm from `package.json`. In a fresh checkout run
`npm ci` and `./node_modules/.bin/playwright-core install --only-shell chromium`.
Run from the repository root:

```sh
npm run lint
npm test
npm run build
npm run test:ui
git diff --check
```

The UI suite uses the built `dist/` and port 4177. Run it after the build,
without a competing preview server. For backup work also run
`VADE_LARGE_BACKUP=1 npm test`. See `ANDROID_BUILD.md` for native changes.
Record actual results, distinguish simulated checks from hardware tests, and
keep unverified items explicit. Never relax existing tests to finish a step.

## Handoff log

Append completed items with paths, behavior preserved, test evidence and any
deferred checks. Replace the current checkpoint with the next concrete action.
For a partially finished item, use this format in the checkpoint:

```text
Active item / last known good revision:
Changed files (include new files):
Decisions and behavior to preserve:
Checks passed / failed / pending (exact command and error if any):
Next action (file, symbol and expected result):
Blockers or outstanding device checks:
```

### A1 — PDF capture

- `src/components/PdfReaderView.tsx` (5,433 → 4,972 lines) retains reader tools,
  chrome, navigation and the study drawer. `src/components/reader/ReaderModalHost.tsx`
  (606 → 398) renders the existing dialogs using `destination` and `composer`.
- `src/hooks/useReaderCapture.ts` owns draft state, capture actions and modal
  props. A preview can move between dialogs in a single render. Revoke it after
  neither dialog uses it or on unmount; direct reflow insertion uses `finally`.
- `src/lib/readerCapture.ts` chooses the open note, latest related note, latest
  note, then leaves daily-note creation to the caller. The single pass preserves
  ties without sorting the vault. Citation identity remains book ID plus page.
- `src/lib/readerCapture.test.ts` exercises destination priority, tags, quoted
  captions and citation deduplication. `checkReaderCapture` in
  `scripts/playwright-viewport-smoke.mjs` exercises validation, cancel/reopen,
  card submission, drag capture, transfer to occlusion and preview release.
  Existing `src/lib/imageOcclusion.test.ts` covers both mask generation modes.
- Final checks passed on Node 22.22.2: TypeScript, 495 web tests (including
  five capture/occlusion tests), Vite production build, `git diff --check` and
  Chromium at 360×780 and 1024×768 with zero reported overlaps or errors.
- No storage, dependency, release or Android code changes. Hardware stylus testing
  and end-to-end reflow capture with failed media storage remain unverified.

### A2 — Reader navigation

- `src/hooks/useReaderNavigation.ts` owns history, named actions, link destinations
  and same-book citation jumps. `useLinkLanding` runs before document lifecycle;
  keep `pendingScrollRestoreRef` shared with zoom/crop. The keyboard and Back
  handlers use the same boolean result to decide whether a return was consumed.
- `src/components/reader/ReaderReturnControls.tsx` renders the existing controls.
  `ReaderModalHost` calls `jumpToCitation` instead of manipulating history.
  `PdfReaderView.tsx` went from 4,972 to 4,770 lines.
- `checkReaderLinks` passed on both Chromium sizes before and after extraction:
  same-page and cross-page jumps, Alt+Left, overlay dismissal, return and
  preservation of links plus highlight in PDF export. TypeScript, Vite, diff
  check and 495 tests passed. Physical Android Back, exact restored offsets
  and switching between real volumes remain device checks.

### A3 — Word pacer

- `src/hooks/useReaderPacerPosition.ts` tracks surface and page changes, pending
  words and overlay pauses. `useReaderPacerPlayback.ts` owns stepping, controls,
  timer and subscription cleanup. `src/lib/pacerStep.ts` and `pacerStep.test.ts`
  distinguish unloaded pages from scanned pages and test backward steps.
- `PdfReaderView.tsx` reduced to 4,331 lines. TypeScript, 497 tests, Vite and
  `checkReaderPacer` on both viewports passed (pause on TOC, step, switch
  to speech and close). Device audio and timing are unverified.

### A4 — Reader surfaces and layout

- `PdfReaderView.tsx` (4,155 lines) retains the shared canvas, text and
  selection refs. `src/hooks/useReaderLayoutControls.ts` handles mode changes;
  `src/components/reader/{ReaderGestureFeedback,ReaderCaptureOverlay,ReaderPassageMarker}.tsx`
  render gesture indicators, drag capture and destination markers.
- TypeScript, 497 tests and build passed. `checkReaderLayouts` passed before
  and after extraction on both viewports, including zoom, continuous, reflow,
  single-page and tablet spread. Real pen and native selection remain untested.

### A5–A6 — Notebook playback, editing and navigation

- `src/hooks/useNotePlayback.ts` owns the note dock, speech session, pending
  preference rebuild, cursor and pacing timers. `useNoteEditing.ts` owns edit
  history, draft status, blur, immediate and scheduled saves. `useNoteNavigation.ts`
  owns return history, daily notes and wikilink navigation. The workspace
  (4,546 → 3,604 lines) retains pane layout and Back handler order.
- TypeScript, 497 tests, production build and both Chromium viewports passed.
  `scripts/playwright-viewport-smoke.mjs` now checks typing, undo, desktop
  split-view resize handles and read-only protection. Narration tests use
  simulated speech for read/skip/summary. The mounted `uiRegression.test.ts`
  fixture changes table preferences while paused, resumes and switches notes.
  Keep preference object identity stable between changes to avoid an effect
  loop in the fixture. Device audio and native Back remain hardware checks.

### A7–A8 — Markdown tables and manual archives

- `src/components/MarkdownRichText.tsx` retains inline callbacks and collects
  speech tokens in document order. `ResizableMarkdownTableBlock.tsx` owns
  scrolling, resize previews, pointer cleanup and keyboard controls. Without
  `onResizeTable`, cells have no resize handles.
- `src/components/BackupRestoreModal.tsx` retains sync and storage health.
  `src/hooks/useBackupExport.ts`, `useBackupRestore.ts` and `useIndexBackup.ts`
  own manual export, workspace restore and index archives. Close and cancel
  clear pending payloads and replacement approval. Keep restore result type
  re-exports for existing callers. No archive format changes.
- TypeScript, 497 tests with `VADE_LARGE_BACKUP=1`, production build and both
  viewports passed, including narration, resizing, plain and protected export,
  restore preview and replacement cancellation. `src/lib/uiRegression.test.ts`
  additionally checks failed writes retain the preview and allow retry.
  Native file-picker cancellation and device storage exhaustion remain unverified.

### A9 — Workspace startup, writes and relinking

- `src/hooks/useStudyWorkspace.ts` keeps shared collections and refs.
  `useWorkspaceBootstrap.ts` loads the initial snapshot and manages first run,
  denied storage and retry. On failure keep `loading` true: background jobs
  must not run against an empty workspace. `useAnnotationPersistence.ts` and
  `useNotebookPersistence.ts` own annotation and notebook updates respectively.
  Preserve the existing autosave and IndexedDB transaction boundaries.
- `src/hooks/useRelinkAndRestore.ts` delegates single and batch PDF replacement
  to `usePdfRelinking.ts`. `src/App.tsx` mounts `WorkspaceFilePickers.tsx`.
  Directory traversal in `src/lib/browserPdfDirectory.ts` has synthetic tests
  for nesting, identical filenames, depth limits, unreadable files and denial.
  Real Android URI permission expiry and process death during restore remain
  unverified. Keep web and native fallback behavior when revisiting this code.
- The final suite covers denied IndexedDB access, retry, first run, restored
  draft recovery, rollback on transaction failure, missing PDFs and browser
  directory traversal. The large gzip case includes 32,523 indexed pages.

### A10 — Remaining responsibilities and follow-ups

This pass separated specific workflows. Several components still coordinate
multiple features. The following are candidates for further work, each with
a starting point and a verification target. They are outside A1–A9.

| Area | Remaining coupling | Next independent check and extraction |
|---|---|---|
| PDF reader (4,144 lines) | `PdfReaderView` still coordinates page gestures, zoom, selection, annotation mutations and control props. | Record selection bounds before and after zoom and crop. Extract the horizontal surface with its canvas and text-layer refs together. Keep one scroll restoration ref and test native selection on Android. |
| Notebook (3,604) | `StudyNotesWorkspace` still combines folder browsing, editor commands, media insertion, and desktop and mobile markup. | Test cancelling media selection and switching notes during import. Split the folder browser from the editor pane; preserve focus and Back priority. |
| PDF engine (3,545) | `src/lib/pdfReaderEngine.ts` mixes outline analysis, link decoding, indexing, search and raster extraction. | Start with `readPageInternalLinks` and `readEmbeddedPdfAnnotations` using the A2 fixture. Keep document acquisition, page cleanup and cancellation with their existing owners. |
| Reflow engine (2,844) | `src/lib/pdfReflowEngine.ts` groups visual detection, reading order, annotations and token projection. | Build a two-column fixture with a table, equations and a cross-page paragraph. Isolate `classifyAndMergeVisualRegions` before changing `buildReflowBlocksFromPositionedPage`. Compare ordered text, rectangles and speech offsets. |
| Reflow and vertical views | `ReaderReflowView` shares a page window, cache, selection and speech focus. `ReaderVerticalScrollView` combines tile rendering, gestures and scroll anchoring. | Test scrolling during asynchronous page insertion, then separate window management from tile rendering. Check for stale renders, shifted anchors and retained canvases. |
| Markdown and speech | `MarkdownRichText` (1,983) still builds an inline token stream during rendering. `useNotePlayback` shares the cursor with two playback modes. | Add nested callout, citation and table fixtures before splitting token collection from rendering. Compare word indexes across both modes. |
| Storage and recovery | `useStudyWorkspace` still handles grading, reader tabs and topic progress. `useRelinkAndRestore` retains import, automatic backup and restore. `BackupRestoreModal` still manages WebDAV conflicts. | Measure bootstrap before changing load order. Test rejected writes, recovery with missing files and competing edits during sync before separating these workflows. |

For the proposed storage phase, begin with a synthetic cold-start measurement
around `useWorkspaceBootstrap` and its eight collection reads. Record dataset
sizes, device, elapsed time to usable library and peak memory. Compare an
empty library with a large one. Keep instrumentation free of titles, paths,
document contents and credentials. Establish a baseline before selecting a
storage change. No migration, schema change or mandatory network service
is implied by this audit.
