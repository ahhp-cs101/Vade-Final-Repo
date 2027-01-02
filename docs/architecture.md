# Vade architecture roadmap

**Resume here.** The current checkpoint is the source of truth across sessions.
For agents that do not discover `AGENTS.md`, use this prompt:

> Read AGENTS.md and docs/architecture.md, inspect the working tree, and resume
> the first unfinished item. Preserve behavior, run its checks and update the
> checkpoint. Do not release or push.

## Current checkpoint

- **Imported PDF narration on PKG110 (Vade Test only).** `android/app/build.gradle`,
  `ImportedPdfNarrationTest.java`, `scripts/imported-pdf-narration.ts`,
  `scripts/test-imported-narration.mjs`, `ANDROID_BUILD.md`: explicit read-only
  sampling, aggregate metrics, optional local Kokoro WAV generation and deletion.
  Three linked books, 109 pages (106 readable); baseline 22,039 original
  and 22,161 text-reflow words. Four number-only headings per reflow plan;
  five original MultiTTS clips over 300 characters. `clinicalSpeechNormalizer.ts`,
  `hybridSpeechEngine.ts`, `androidNarration.test.ts`: join section numbers,
  remove leading pause punctuation and split expanded prose only when
  normalization agrees. `MultiTtsSpeedTest.java`: synthetic heading option.
  TypeScript, 565 app tests, 39 JVM tests, Vite, asset checks, sync and
  isolated build and Chromium (360×780 and 1024×768) passed.
  In-place Vade Test install and repeat comparison passed after an initial
  background timeout. Per engine: number-only reflow clips 4→1; >300
  character clips across both views Kokoro 4→1, MultiTTS 7→1. No missing
  or non-monotonic word mappings. One table and one ambiguous numeric
  heading remain. Kokoro generated five distinct local WAVs (2.58–4.98 s
  render); two took longer than their adjusted duration. Synthetic MultiTTS
  section: default and 0–7 passed, 8 timed out then passed alone (530 ms).
  Next: sustained playback and audible checks. No audible judgment, OCR
  or complete visual reflow coverage. `/tmp/opencode/Vade-Test-PDF-Narration.apk`,
  `/tmp/opencode/vade-pdf-narration.patch` (base `c55e271`).

- **List narration installed in Vade Test on PKG110.** `MarkdownRichText.tsx`
  retains a unique block per note item, including tasks and nested items.
  `markdownEngine.ts` and `hybridSpeechEngine.ts` retain item boundaries
  for passage and flashcard speech. `bionicReading.ts` and
  `clinicalSpeechNormalizer.ts` detect original PDF bullets before filtering
  punctuation, keep line-start ordinals with their text, and preserve
  reflow list blocks and Word Glow indices. Both Android engines get
  item-ending punctuation and separate clips even in Steady. Lecturer
  targets 480 ms between items at 1× with up to 120 ms WAV silence credit.
  `androidNarration.test.ts`, `scripts/playwright-viewport-smoke.mjs` and
  `ANDROID_BUILD.md`: 563 app tests, 39 JVM tests, TypeScript, Vite, asset
  checks (673,944 raw / 219,193 gzip), Capacitor sync, isolated builds and
  in-place install passed. Chromium passed at 360×780 and 1024×768 with
  no overlaps or errors; the tablet run checked separate note utterances
  for bullets and a checkbox across all three table narration modes.
  Next: listen to real lists; unmarked lines and image-only PDF bullets
  may not identify item boundaries. Avoid seeding the phone's library.
  `/tmp/opencode/Vade-Test-List-Narration.apk` and cumulative
  `/tmp/opencode/vade-list-narration.patch` (base `c55e271`).

- **MultiTTS phrasing follow-up, installed in Vade Test on PKG110.**
  `clinicalSpeechNormalizer.ts`, `hybridSpeechEngine.ts`, `useOfflineSpeechLead.ts`,
  `useReaderSpeechController.ts`, `useNotePlayback.ts`, `WorkspacePreferencesDrawer.tsx`:
  leave normal clauses intact, group related prose (175 character opening
  target, 280 thereafter), retain punctuation around asides, avoid extra
  pauses before contrasts, keep ordinary sentences at the listener's rate,
  slow dense material 3–5%. Match previews, idle preparation, page handoff
  and seek offsets to the grouped text. Kokoro keeps its shorter clips.
  `NativeTtsPlugin.java`, `MultiTtsRecoveryTest.java`, `MultiTtsSpeedTest.java`,
  `androidNarration.test.ts`, `ANDROID_BUILD.md`: extend the empty-file
  retry to 280 characters (4.2 s above 180). TypeScript, 561 application
  tests, 39 JVM tests, Vite, asset checks (673,841 raw / 219,066 gzip),
  Chromium, Capacitor and isolated Android builds passed. Rapid paragraph
  voice switching timed out on index 7 twice (four sentences) and index 5
  once (three). Individual four-sentence runs passed for 0–7 (480–688 ms
  preparation); 8 timed out alone, then passed on rerun (1,962 ms).
  Switching is not required for a stall. Next: listen with Test Voice and
  actual textbook passages, check sustained single-voice delivery and
  investigate external MultiTTS stalls. No claim of listener preference.
  APK `/tmp/opencode/Vade-Test-MultiTTS-Flow.apk`; cumulative handoff
  `/tmp/opencode/vade-multitts-flow.patch` (base `c55e271`).

- **Adaptive Lecturer build installed in Vade Test (PKG110).**
  `offlineNarration.ts`, `hybridSpeechEngine.ts`, `neuralAudioTiming.ts`,
  `useReaderSpeechController.ts`: bounded per-voice render estimates,
  5–17.6 s target at playback rate (up to seven upcoming WAVs, four if
  duration unavailable), account for recorded silence in breath pauses,
  calibrate Word Glow from energy and clinical weights. Reuse prepared
  page chunks only for identical tokens/settings; prioritize unfinished
  sentences without moving words between pages. `clinicalSpeechNormalizer.ts`,
  `bionicReading.ts`, `MarkdownRichText.tsx`, `pdfReflowEngine.ts`,
  `WorkspacePreferencesDrawer.tsx`: definition, warning and list cadence,
  expanded lab/dose grammar, editable pronunciation examples, structured
  note and reflow table labels, figure cues. `NativeTtsPlugin.java`:
  one retry after 3.5 s for a lone short MultiTTS request with no audio;
  keep existing fallback. Earlier stalls varied by voice (5 and 8).
  `offlineNarration.test.ts`, `androidNarration.test.ts`, `MultiTtsRecoveryTest.java`,
  `playwright-viewport-smoke.mjs`, `ANDROID_BUILD.md`: 560 app and 39 JVM
  tests, TypeScript, Vite, asset checks (673,841 raw / 219,067 gzip),
  Chromium phone/tablet including spoken note tables, Capacitor sync,
  isolated builds and in-place install passed. Final synthetic device run:
  default plus nine MultiTTS voices (8–35 ms explicit cached retrieval),
  five Kokoro PDF voices, muted Kokoro four clips (5,713 ms preparation,
  164 ms primed start, 73/73/89 ms callback-to-start). These are native
  measurements, not full reader timing. Next: listen at multiple speeds,
  check real page handoff, clinical pronunciations, offline engine behavior,
  sustained buffering and thermal limits. No guaranteed gapless playback
  or exact timestamps. Preserve personal library; avoid device fixture seeding.
  Latest `/tmp/opencode/Vade-Test-Lecturer.apk` and cumulative
  `/tmp/opencode/vade-lecturer.patch` (base `c55e271`). No release or push.

- **MultiTTS latency follow-up, installed in Vade Test on PKG110.**
  `useOfflineSpeechLead.ts` replaces `useKokoroLead.ts`; `PdfReaderView.tsx`,
  `useNotePlayback.ts`, `useReaderSpeechController.ts`, `clinicalSpeechNormalizer.ts`,
  `hybridSpeechEngine.ts`, `nativeTtsBridge.ts` and `NativeTtsPlugin.java`
  extend short openings, four-clip lookahead and next-page preparation
  to `org.nobody.multitts` in Auto/WAV-Ahead. Cache up to 6 MiB of WAV
  bytes in RAM by engine generation, voice, locale, pitch and text, cleared
  after 60 s without new entries or on resume. `speechPreferences.ts` and
  `WorkspacePreferencesDrawer.tsx`: opt in to pre-Play preparation because
  the engine is external. Keep normal synthesis speed: requesting 1.5×
  yielded 3,625 vs 4,251 ms audio with only 21 ms warm synthesis savings.
  `androidNarration.test.ts`, `MultiTtsSpeedTest.java`, `ANDROID_BUILD.md`:
  TypeScript, 554 app tests, 36 JVM tests, production build (673,841 raw /
  219,065 gzip), offline checks, sync and isolated APK builds passed.
  Final native synthetic run verified the default plus nine reported
  offline English voices, 6–28 ms cached retrieval for explicit voices,
  77 ms default. Voice index 8 intermittently timed out before passing
  on rerun. File synthesis falls back to queued speech after 8 s. Next:
  investigate that external voice, check offline availability, audible
  pacing and end-to-end PDF/note playback. Do not seed the personal library.
  `/tmp/opencode/Vade-Test-MultiTTS.apk` and cumulative
  `/tmp/opencode/vade-multitts.patch` (base `c55e271`) include both engines.

- **Opening clip preparation, installed in Vade Test on PKG110.** Base
  `34a814a` already includes the latency work below. `useKokoroLead.ts`,
  `PdfReaderView.tsx` and `useNotePlayback.ts` use available tokens after
  350 ms in the visible idle speech dock, for cursors in the opening chunk
  only (128-token scan, 180 spoken characters maximum). `hybridSpeechEngine.ts`,
  `nativeTtsBridge.ts` and `KokoroEngine.java` prepare this and the next
  page lead in memory without playback or temporary WAVs. Superseded queued
  preparations are skipped; running preparation finishes across a session
  stop so Play can reuse it. A different request can wait for that work.
  `androidNarration.test.ts`, `KokoroSpeedTest.java`, `ANDROID_BUILD.md`:
  TypeScript, 553 app tests, 36 JVM tests, Vite, asset checks (673,782 raw /
  219,031 gzip), Capacitor sync and both isolated APK builds passed. All
  five synthetic PDF voices passed. Muted native four-clip runs with
  weights loaded: 3,123 ms startup without priming; 3,000 ms preparation
  plus 74 ms startup with priming, then 72/61/78 ms callback-to-start.
  Immediate Play and note auto-start may have no time to prime. Next:
  measure end-to-end PDF/note playback and page handoff with synthetic
  fixtures in a clean profile; check audible quality and sustained rates.
  Keep the personal library out of fixture tests. Artifacts below include
  this follow-up; cumulative patch base `c55e271`.

- **Kokoro latency follow-up, installed in Vade Test (PKG110).** In
  `KokoroEngine.java`, `NativeTtsPlugin.java`, `nativeTtsBridge.ts` and
  both reader hooks, prepare weights when opening a reader with Kokoro
  selected. A 6 MiB PCM cache keyed by speaker, speed and exact spoken text
  is evicted on model release (60 s idle). `clinicalSpeechNormalizer.ts`,
  `hybridSpeechEngine.ts`, `speechPreferences.ts`, `KokoroSettings.tsx`
  and `WorkspacePreferencesDrawer.tsx`: shorter opening clauses, bounded
  lookahead up to four clips, first clip of next PDF page with auto-advance,
  and default-on Faster synthesis. Render at up to 1.5× and compensate via
  pitch-preserving MediaPlayer speed. Disable to compare normal timbre.
  `androidNarration.test.ts`, `KokoroSpeedTest.java`, `KokoroPdfTest.java`:
  TypeScript, 553 app tests, 36 JVM tests, Vite, budgets (673,740 raw /
  219,020 gzip), Capacitor and isolated builds passed. The phone passed all
  five voices and a muted native four-clip benchmark: 3,210 ms warm start,
  59/107/75 ms from completion callback to next start request (1× nominal).
  This excludes JS, PDF extraction, intentional pauses and audio output
  latency. Next: listen for stretching, clinical accuracy, long sessions,
  high rates and page transitions. Avoid the seeding smoke test with user
  documents installed. Current artifacts `/tmp/opencode/Vade-Test-Kokoro-Fast.apk`
  and `/tmp/opencode/vade-kokoro-fast.patch` supersede previous versions.

- **PDF narration crash fixed in Vade Test on PKG110.** Both reported
  native aborts said `Failed to set eSpeak-ng voice`. Reproduced on the
  previous APK with George and a generated PDF. `KokoroEngine.java` now
  selects the pack's British eSpeak voice `en` instead of `en-gb`;
  `KokoroPack.java` checks the English dictionary and voice files.
  Updated the isolated APK in place. `KokoroPdfTest.java` passed in the
  foreground on Android 17: extracted synthetic PDF text and generated WAVs
  with George, Emma, Michael, Heart, Bella, then George again. Background-only
  instrumentation timed out on this phone. 36 JVM tests and diff check passed.
  `scripts/android-device.mjs` includes this regression with `--kokoro`;
  `ANDROID_BUILD.md` documents the standalone test. Avoid running the seeding
  smoke test on this installation now that it contains user data. No access to
  the reported PDF was needed. Verify listening in the actual reader next.
  Updated build `/tmp/opencode/Vade-Test-Kokoro-PDF-fix.apk` and cumulative
  `/tmp/opencode/vade-kokoro-pdf-fix.patch` supersede the artifacts below.

- **Kokoro for Android, working tree on `c55e271`.** Includes the narration
  work below. `android/app/build.gradle` fetches the SHA-pinned Sherpa-ONNX
  1.12.23 AAR; `KokoroPack.java`, `KokoroEngine.java` and `NativeTtsPlugin.java`
  install and run Kokoro v1.0 INT8 on a serial worker. The optional GitHub
  model is staged, checked and atomically installed in no-backup storage;
  the APK contains the runtime only. No silent provider fallback. Five
  English speaker IDs, stored separately from system TTS, use local WAV
  playback with one chunk ahead. `src/lib/{speechPreferences,nativeTtsBridge,
  hybridSpeechEngine}.ts`, `src/components/{KokoroSettings,WorkspacePreferencesDrawer}.tsx`,
  `settingsCatalog.ts` and both reader hooks cover selection, control and
  errors. Word Glow uses measured segment lengths when the counts correspond
  and estimates within segments using clinical weights and waveform energy.
  No word timestamps or semantic emphasis instructions are supplied by this
  model. Android TTS remains the default; pack removal and profile restore
  do not change Android's preferences.
  `androidNarration.test.ts`, `KokoroPackTest.java`, `VadeDeviceSmokeTest.java`,
  `scripts/android-device.mjs`, `ANDROID_BUILD.md`: TypeScript, 552 app tests,
  36 Android JVM tests, Vite, budget (673,697 raw / 219,001 gzip), sync and
  isolated APK builds passed. Android 17 PKG110: **5/5 system voice and
  5/5 Kokoro** instrumentation tests passed on the final build. Installed
  the official 132,371,493-byte pack over USB through the SHA-verified
  installer; confirmed a synthetic note advances through two real WAVs,
  pauses/resumes on transient focus and stays paused after manual pause.
  Use an explicit `invoke(float[]): Integer` implementation for the JNI
  callback; a Java lambda crashed ART. Start with one sentence as a full
  paragraph initially exceeded 15 s. Test app stopped, pack installed,
  production app untouched. `/tmp/opencode/Vade-Test-Kokoro.apk` is the
  isolated debug build; `/tmp/opencode/vade-kokoro.patch` includes this
  checkpoint and prior narration work against `c55e271`. Next: verify the
  in-app HTTPS download, listen with a synthetic PDF and note, and check
  dose pronunciation, alignment, long-session gaps, CPU and battery.
  Review native dependency licenses before distribution. No release or push.

- **Offline narration follow-up on `c55e271` (working tree).**
  `src/lib/hybridSpeechEngine.ts` previously chose Auto before default-engine
  discovery completed and sent the base rate for queued speech. Both notes
  and PDFs share this engine. Auto now waits up to 1.8 s for identification;
  WAV file synthesis has a 30 s timeout and streaming fallback. Both paths
  use contextual rates. `src/lib/clinicalSpeechNormalizer.ts` plans pauses
  before grouping sentences and preserves numeric ranges in dash formatting.
  `src/components/WorkspacePreferencesDrawer.tsx` offers Steady and Lecturer
  presets for the existing natural pauses and context pacing settings.
  `src/lib/androidNarration.test.ts` simulates delayed default MultiTTS
  discovery, file/playback failure, stream rates, silence and grouped resume.
  TypeScript, 551/551 tests, production build, startup checks (673,425 raw /
  218,905 gzip bytes), Capacitor sync, isolated debug and instrumentation
  APK builds and 33/33 Android JVM tests passed. Verified `.devicetest`
  package and Lecturer assets in `/tmp/opencode/Vade-Test-Narration.apk`.
  No device attached. **Next:** use the isolated device runner below, then
  Settings → Read aloud & speech → device voice → Test Voice with each
  preset at 1×. Record preview mode, voice pack and listener preference.
  Compare a synthetic PDF and note with the same question, contrast and dose.
  Expected requests include a 440 ms pause after a question and 260 ms
  before “However”. Measure actual gaps and check focus recovery on both
  paths; the bridge tests cannot establish the audible result.

- **USB automation committed in `c55e271` (prior baseline).** Run
  `npm run test:device` with one authorized device (see `ANDROID_BUILD.md`).
  `scripts/android-device.mjs`, `package.json`, `android/app/build.gradle`,
  the device-test labels and `VadeDeviceSmokeTest.java` build and exercise
  an isolated `.devicetest` app. Do not reinstall or clear normal Vade.
  Production browser build on physical Android 17 (Brave over USB, one
  synthetic run): Library 525 ms, Explore 404 ms to read 1,793 summaries
  with zero full reads, Notebook 614 ms to show a top-level note with one
  full read. The initial fixture put the target inside a collapsed folder.
  A separate USB browser probe followed an exact PDF citation, used one
  `by_cited_book` query, loaded full notes once on opening Notebook and
  returned to page 3 of the correct same-title volume. The instrumentation
  fixture and selectors passed a desktop Chromium rehearsal. Cached JDK 21
  and SDK 36 located; fixed `NativeTtsPlugin.java` compilation by boxing
  finite envelope values for `JSONArray.put(Object)`. **33 Android JVM tests
  passed** including Robolectric service tests. **5/5 device tests passed**
  on Android 17 (API 37, MultiTTS configured) with `npm run test:device`.
  The final run verified actual native playback state before, during and
  after injected transient focus loss and after manual pause plus gain.
  Vade Test and the test runner remain installed; the test app is stopped.
  No release install or production library was touched. Physical calls,
  audible quality, Bluetooth and locked-screen behavior remain manual checks.

- **Phase G recheck on `639d65e` (7.2.0, Android base 202, IndexedDB 9).**
  Phases E/F/G, notebook map, v9 and Android speech are committed. Earlier
  missing-lockfile and v8-only notes below describe previous revisions.
  `package-lock.json` is present. In an isolated checkout, `npm ci` with
  Node 22.22.2 and npm 10.9.7, `npm run lint`, all 545 existing tests with
  `VADE_LARGE_BACKUP=1`, `npm run android:sync` and `npm run test:production`
  passed. Initial JS: 46 modules, 673,123 bytes (219,773 gzip); optional
  PDF.js and MathJax still exceed Vite's 500 kB warning threshold. Local
  production server checks passed for health, API 404, malformed JSON 400
  and no-cache headers on `/` and `/sw.js`.
- **Uncommitted verification changes:** `src/lib/workspaceDbMigration.test.ts`
  simulates a failed summary backfill, verifies the original note bodies and
  v8 schema, and retries successfully. `scripts/playwright-viewport-smoke.mjs`
  checks the new table summary wording and rejects the retired prompt.
  `scripts/playwright-source-links.mjs` waits for an activated controller and
  allows 30 seconds for navigation after a network-idle timeout and a failed
  offline start with DOM readiness alone. `README.md`, `CHANGELOG.md` and this
  checkpoint now describe the v9 upgrade and handoff. Final clean-install checks:
  TypeScript and **546/546** tests passed (large backup enabled); Chromium UI
  passed at 360×780 and 1024×768 including Map and speech, with zero reported
  overlaps/errors. Simulated quota failure, retry, both PDF relinks and offline
  restarts passed at both widths. No runtime code changed in this recheck.
- **Follow-up on the same base (uncommitted).** `VadeSpeechService.java`,
  `nativeTtsBridge.ts` and `hybridSpeechEngine.ts` distinguish temporary
  focus loss from manual pause. The service retains focus registration while
  speech is interrupted. Only that interruption can trigger automatic resume.
  An explicit pause, permanent loss or headset disconnect cancels it.
  `androidSpeechFocus.test.ts` exercises the simulated Capacitor bridge;
  `VadeSpeechServiceTest.java` covers service transitions under Robolectric.
- **IndexedDB v9 in use.** `useWorkspaceBootstrap` no longer schedules an
  unconditional full read. Explore shows title/citation matches from summaries
  and searches bodies when a related panel opens. Reader lookup uses
  `by_cited_book` for one book and summaries for mixed hits. `vadeStorage.ts`
  falls back to full rows if counts disagree. Full notes still take precedence
  after loading. Editors, captures, recovery, media cleanup, search, backups
  and vault indexing require full data. `notesReadiness.ts` preserves edits
  made before hydration. The handoff command below lists every changed path.
  Browser regressions check IDB reads in Library, Explore and reader lookup.
  TypeScript, `VADE_LARGE_BACKUP=1 npm test` (548/548), production build,
  Capacitor Android sync and production asset checks passed in an isolated
  install (43 startup modules, 673,425 bytes / 218,902 gzip). In one Chromium
  `npm run bench:startup -- 1` run, Library and Explore read zero full note
  collections with 1,793 synthetic notes. Explore read all 1,793 summaries.
  The large Library sample was usable at 769 ms (15.16 MiB peak JS heap).
  This single sample checks the read path; it does not establish a speedup.
  Final Chromium UI and offline link reruns passed at 360×780 and 1024×768
  with zero reported overlaps or errors. Single-book lookup used the citation
  index without reading full notes. Opening the linked note triggered one full
  read. Export, quota rollback, retry, both PDF relinks and offline restart passed.
- **Next:** Run Android CI (including unsigned release APK checks)
  and physical B4/D3 tests. Validate
  a populated v8 upgrade with limited space, process interruption and retry,
  large text/TalkBack, stylus, SAF relinks, offline speech, Bluetooth, audio
  focus interruptions and lock-screen controls. Keep independent backups;
  a v8 build cannot open an upgraded v9 database.
  No signing, tagging, publishing or further migration authorized here.

## Previous checkpoints (historical)

- **IndexedDB v9 schema optimization migration complete (`VADE_DB_VERSION = 9`).**
  Approved and implemented strictly additively in `src/lib/workspaceDb.ts`:
  secondary indexes on `cards` (`by_book`, `by_dueAt`), `logs` (`by_book`,
  `by_completedAt`), and `study_notes` (`by_updatedAt`, multi-entry `by_tag`);
  compound `by_book_page` (`['bookId', 'pageNumber']`) on `page_text_index` and
  `concept_facts`; and companion hot/cold store `study_note_summaries` (omitting
  Markdown `content`, indexed by `by_notebook`, `by_folder`, `by_updatedAt`,
  `by_tag`, and multi-entry `by_cited_book`) with transactional `oldVersion < 9`
  backfill inside `onupgradeneeded`. Dual-writes wired across `noteSaves`,
  `commitStudyVaultImport`, `saveStudyNotesBatch`, `deleteStudyNote`, and
  `restoreWorkspaceSnapshot` in `src/lib/vadeStorage.ts`. Eliminated full
  `cardStore.getAll()` scan in `deleteBookWithOptions` via `by_book` (scanning
  remaining cards only when a deleted card references an `imageBlobId`), added
  indexed helpers (`getCardsForBook`, `getDueCards`, `getLogsForBook`,
  `getAllStudyNoteSummaries` with fallback, `getStudyNoteSummariesForBook`,
  `getStudyNotesByTag`), and added `by_book_page` fallback in
  `src/lib/pageIndexStorage.ts`. Added `src/lib/workspaceDbMigration.test.ts`
  (`12/12` DB & startup tests pass). Verified `compile_applet`, `tsc --noEmit`,
  `NODE_ENV=production npm run build && npm run test:production` (`46 modules,
  668,000 bytes / 219,078 gzip`, `155` SW precache entries),
  `VADE_LARGE_BACKUP=1 npm test` (**534/536**, only absent `package-lock.json`
  failures), and `scripts/playwright-source-links.mjs` (reader→note→cited PDF,
  quota rollback/retry, relink, and offline restarts at `1024px` & `360px`).
  (Note: the container shell defaults `NODE_ENV=development`; pass
  `NODE_ENV=production` for SW-enabled production builds.)

- **A10 pass #2, clinical relationship map, and notebook/reader refinements
  complete.**
  - **Expanded clinical relationship visualization:** Added pure deterministic
    graph builder & layout engine `src/lib/clinicalRelationshipGraph.ts` (`723`),
    unit tests `src/lib/clinicalRelationshipGraph.test.ts` (`3/3` pass), and
    lazy-loaded interactive SVG/list view `src/components/notes/ClinicalRelationshipMap.tsx`
    (`856`, separate `35.48 kB` / `9.10 kB` gzip chunk). Wired as the 3rd
    segmented tab (`Study Notes` | `Highlights` | `Map`) in `src/components/NotebookView.tsx`
    (`viewSessionState.ts` updated to `'notes' | 'highlights' | 'map'`), with
    pan/zoom, scopes (`All Vault`, `Focused`, `By Textbook`, `Unlinked`),
    `Books`/`Tags`/`Unlinked` toggles, search, accessible `List` mode, changed/missing
    citation flags, and one-tap **Open Note**, **Open Textbook**, and **Focus Here**.
  - **Component decompositions (A10 pass #2):**
    - `src/components/StudyNotesWorkspace.tsx` (`3,504 → 3,404`): extracted
      `src/components/notes/StudyNoteAutocompleteMenus.tsx` (`154`).
    - `src/components/NotebookView.tsx` (`1,347 → 1,331`, adding Map tab + color
      strip): extracted `src/components/notes/BookHighlightsShelf.tsx` (`175`).
    - `src/components/PdfReaderView.tsx` (`4,008 → 3,993`): extracted
      `src/components/reader/ReaderFloatingAids.tsx` (`157`, using
      `WordPacerConfig` from `src/lib/bionicReading.ts` and `activePageWordCount`).
  - **Workflow refinements:** In `src/components/StudyNoteCitationsAndBacklinks.tsx`,
    added **Explore Map** button in the Backlinks header (`onExploreNoteMap`),
    one-tap **Copy Citation** button on each textbook citation row, and
    uncreated outgoing wikilink count (`· N uncreated`). In `NotebookView.tsx`,
    added clickable unboxed semantic color breakdown strip in the drilled-in
    textbook header (`book-semantic-breakdown`) that toggles the color filter.
    Updated `scripts/playwright-viewport-smoke.mjs` for the 3-tab keyboard order
    and added `Notebook-Map` geometry audit.
  - **Verification:** `compile_applet` and `lint_applet` (`tsc --noEmit`) passed;
    `node --import tsx --test src/lib/clinicalRelationshipGraph.test.ts` passed
    **3/3**; `npm run build && npm run test:production` passed (**exit 0**,
    `46 modules, 893,248 bytes / 281,612 gzip`, `156` SW precache entries);
    `VADE_LARGE_BACKUP=1 npm test` passed **533/535** (only pre-existing
    missing `package-lock.json` failures); Playwright viewport smoke passed
    across `360×780` & `1024×768` (**0 overlaps & 0 errors**, including
    `Notebook-Map`).
  - **IndexedDB v9 proposal:** Documented below; awaiting explicit user
    approval before modifying `src/lib/workspaceDb.ts`.
  - **Open items:** Restore `package-lock.json` before `npm ci` / release
    dry-run; physical Android checks (**B4**, **D3**) remain open.

- **Phase G — Production readiness complete (desktop web/server).** No version,
  dependency, schema (`VADE_DB_VERSION = 8`), or native Android changes;
  release checks remain aligned (`package.json` & `build.gradle` `7.2.0`,
  `vadeVersionCode=202`, `CHANGELOG.md` `## v7.2.0`).
  - **Initial JS startup budget fixed** (without altering `scripts/check-production.mjs`
    max `900,000` raw / `290,000` gzip): reduced from `50 modules, 1,079,327 bytes (337,621 gzip)`
    to **`46 modules, 892,620 bytes (281,473 gzip)`** (`-186,707` raw / `-56,148` gzip).
    Extracted zero-dependency `src/lib/globalSpeechState.ts` (re-exported by
    `src/lib/hybridSpeechEngine.ts`), lazy-loaded `ExploreView` in `src/App.tsx`,
    lazily imported `reflowWorkerClient` in `src/lib/pdfMemoryHygiene.ts`,
    switched `recordSyncTombstone(s)` in `useStudyWorkspace.ts`,
    `useNotebookPersistence.ts`, `useAnnotationPersistence.ts`, and
    `useRelinkAndRestore.ts` to `src/lib/syncTombstones.ts`, and lazily loaded
    `intelligenceClient` / `backupRestore` in `useIndexingController.ts`,
    `usePdfRelinking.ts`, and `useRelinkAndRestore.ts`.
  - **Production server hardened (`server.ts`):** Added `Permissions-Policy`
    header (without `X-Frame-Options` so iframe preview works), sanitized
    5xx `/api/tts` errors, added JSON `404` handler for unmatched `/api/*`
    routes, clean JSON `400`/`413` body-parser errors, `dotfiles: 'ignore'`,
    and `Cache-Control` policies (`immutable` for hashed `/assets/*`,
    `no-cache` for `index.html`, `sw.js`, `manifest.webmanifest`, `workbox-*.js`,
    and SPA fallback). Removed stale root duplicate `.smoke-probe.mjs`.
  - **Verification:** `compile_applet` and `tsc --noEmit` (`lint_applet`) passed;
    `npm run test:production` passed (**exit 0**, `46 modules, 892,620 bytes / 281,473 gzip`,
    PDF worker/OCR/WASM/SW precache 155 entries); `VADE_LARGE_BACKUP=1 npm test`
    passed **530/532** (only `releaseMetadata.test.ts:28` and `v23Features.test.ts:110`
    failed due to absent `package-lock.json` in this container); Playwright
    viewport smoke (`360×780` & `1024×768`) passed with **0 overlaps & 0 errors**;
    `scripts/playwright-source-links.mjs` passed all offline round-trip checks;
    production HTTP probe verified headers, `/api` 404 JSON, malformed-JSON 400,
    and `Cache-Control`.
  - **Remaining blockers / hardware checks:** `package-lock.json` is absent in
    `/app/applet` (do not fabricate; restore from repo checkout before release
    dry-run / `npm ci`). Physical Android checks (**B4**, **D3**, stylus,
    large-text/TalkBack, SAF, storage pressure, process death during restore)
    remain open. No device attached.

- **Phase E refinement after F1–F3.** Base `fe59946`. Preserve all 26 paths
  including the three new files. The handoff recipe below includes both phases.
  `src/index.css`, `src/App.tsx`, `src/components/{BackupRestoreModal,DeleteBookModal,SegmentedTabs}.tsx`,
  `src/lib/{focusManagement,backupRestore}.ts` and `src/lib/uiRegression.test.ts`:
  full book title, native keep/delete options, scrollable short dialogs, scalable
  labels, contrast and keyboard tabs for Backup / Sync / Storage and reader lookup.
  `src/components/{ExploreView,LibraryView,StudyNotesWorkspace,ReviewView}.tsx`
  and `src/components/reader/{ReaderBottomDock,ReaderCrossLookupDrawer}.tsx`:
  prioritize study plans, compact PDF drop area, phone folders in Vault,
  clearer answers and larger reader controls.
  `scripts/playwright-viewport-smoke.mjs` checks keyboard selection, enlarged
  text, short landscape, reachable actions and Review before navigating away.
  **Desktop verification complete** (Node 22.22.2): TypeScript, all 528 tests
  with `VADE_LARGE_BACKUP=1`, production build (140 precached entries, existing
  chunk-size warning), `npm run test:ui` and `npm run test:links` passed.
  Zero reported overlaps/errors at 360×780 and 1024×768. Removal and Backup
  checked at 130% and 200% on phone and 200% at 640×320 including wheel scroll.
  Next: verify touch scrolling and focus with Android large text and TalkBack
  alongside the hardware checks below. No device attached.
- **Phase F (F1–F3) complete.** Earlier results below cover Phase F alone.
- **F2 — note to sources.**
  `src/App.tsx`, `src/components/{NotebookView,StudyNotesWorkspace,StudyNoteCitationsAndBacklinks}.tsx`
  and `src/lib/clinicalSourceLinks.ts` show annotations and cards grouped by
  exact citation, with source preview and missing/changed file handling.
  TypeScript and `src/lib/crossTextbookLookup.test.ts` passed. `README.md`
  covers the workflow.
- **F3 — offline round trip.** `package.json` and `scripts/playwright-source-links.mjs`
  add `npm run test:links`. Restore, relink, and offline Chromium restarts
  passed at 1024×768 and 360×780, including the renamed PDF and missing book.
- **F1 — source links in Cross-Book Lookup.**
  `src/lib/clinicalSourceLinks.ts` joins existing note citations to ranked
  results by book ID and exact page. `src/lib/crossTextbookLookup.ts` keeps
  note cards out of Other Books. No schema, backup format or native changes.
- `src/App.tsx`, `src/components/PdfReaderView.tsx` and
  `src/components/reader/{ReaderModalHost,ReaderCrossLookupDrawer}.tsx` pass
  note readiness and open cited notes or note-backed cards. Manual cards and
  unavailable sources have no PDF action. `src/components/StudyNoteCitationsAndBacklinks.tsx`
  shares the file and edition warning with the reader.
- TypeScript and focused tests passed in `src/lib/crossTextbookLookup.test.ts`
  and `src/lib/uiRegression.test.ts`: backup round-trip, merge and replace,
  simulated file change, duplicate citations, deferred readiness and navigation.
  All 528 tests passed with `VADE_LARGE_BACKUP=1` on Node 22.22.2.
  Production build passed (139 precached entries, existing chunk-size warning).
  Final Chromium viewport smoke passed at 360×780 and 1024×768 with
  zero overlaps and zero errors.
- **Remaining hardware checks:** Physical Android validation remains open (B4, D3,
  stylus, native navigation, file access, storage pressure and process death
  during restore). No device attached. Migrations require separate approval.

## Earlier implementation and verification records

These entries describe earlier environments and results. Use the checkpoint
above for current status and the repository commands below for verification.

- **Restore and installation fixes committed in `fe59946` (7.1.1).** No schema, native,
  version or dependency manifest changes. `package-lock.json` again matches
  the manifest, including `@streamparser/json` 0.0.22. Clean `npm ci` and
  parser import passed in an isolated directory with npm 10.9.7.
- `src/components/BackupRestoreModal.tsx`, `src/hooks/useBackupRestore.ts`
  and `src/hooks/useRelinkAndRestore.ts` require local notes before preview
  and merge. A failed read blocks the operation. `src/lib/vadeStorage.ts`
  retains absent notes on merge; sync and replace still apply removals.
  Workspace writes, replacement index clears, OCR corrections and rollback
  text now share a transaction with `src/lib/ocrCorrections.ts`. A failed
  write aborts the restore. Cache updates follow commit. Preferences and
  optional search index imports remain separate.
- Tests: `src/lib/workspaceRestore.test.ts`, `src/lib/uiRegression.test.ts`
  and `src/lib/v23Features.test.ts` cover rollback and retry, deferred notes
  and dependency alignment. TypeScript and all 525 tests passed with
  `VADE_LARGE_BACKUP=1` on Node 22.22.2. Vite production build passed
  (existing chunk-size warning, 138 precached entries). Chromium viewport
  smoke passed at 360×780 and 1024×768 with zero overlaps or errors.
- **Roadmap:** A, B1–B3, C1–C2, D1–D2 and E implemented. Physical Android
  validation remains open (B4, D3, stylus, native navigation and file access,
  storage pressure and process death during restore). No device attached.

- **A10 cleanups complete (extracted 6 focused modules from PDF engine, reflow engine, markdown renderer, notebook workspace, and PDF reader).**
  No version, dependency, schema (`VADE_DB_VERSION = 8`), or native Android changes.
  - Changed & created files:
    - `src/lib/pdfReaderEngine.ts` (`3,545 → 3,267`) → `src/lib/pdfPageLinksAndAnnotations.ts` (`287`, re-exported `readEmbeddedPdfAnnotations` & `readPageInternalLinks`).
    - `src/lib/pdfReflowEngine.ts` (`2,844 → 2,042`) → `src/lib/pdfReflowVisualRegions.ts` (`823`, re-exported `extractShadedBoxesFromVectors`, `classifyAndMergeVisualRegions`, `detectEquationRegionsFromSpans`).
    - `src/components/MarkdownRichText.tsx` (`1,983 → 1,666`) → `src/components/MarkdownCalloutPrimitives.tsx` (`262`) & `src/lib/markdownRichTextTokens.ts` (`124`).
    - `src/components/StudyNotesWorkspace.tsx` (`3,604 → 3,491`) → `src/components/notes/StudyNotesFolderBrowser.tsx` (`157`).
    - `src/components/PdfReaderView.tsx` (`4,147 → 4,005`) → `src/components/reader/ReaderHorizontalSurface.tsx` (`402`, all canvas/text/selection/scroll refs kept owned by `PdfReaderView`).
    - Added focused unit tests in `src/lib/a10Extractions.test.ts` (6/6 passed via `node:test`).
  - Checks passed: `compile_applet`, `tsc --noEmit` (`lint_applet`), `node --import tsx --test src/lib/a10Extractions.test.ts` (**6/6 passed**), `npm test` (**522/523 passed**, only pre-existing `package-lock.json` absence in `src/lib/v23Features.test.ts:110` failed unrelatedly), and Playwright viewport smoke across `360×780` & `1024×768` (**0 overlaps & 0 errors**).
  - Remaining roadmap items: **Phase F** (clinical concepts cross-book linking), deferred Android hardware checks (**B4**, **D3**, **C/A**), optional unapproved schema migrations, and minor Phase E mobile Backup tab label polish.
- **Phase E complete (design system consolidation: shared CSS primitives, semantic theme tokens, and standardized modal/sheet/drawer shells).**
  No version, dependency, schema (`VADE_DB_VERSION = 8`), or native Android changes.
  - Changed files: `src/index.css`, `src/components/WorkspaceSheet.tsx`,
    `src/components/VadeSelect.tsx`, `src/components/SyncConflictPickerModal.tsx`,
    `src/components/DeleteBookModal.tsx`, `src/components/StudyVaultDrawerSheet.tsx`,
    `src/components/StudyNoteOverflowSheet.tsx`, `src/components/HighlightPickerModal.tsx`,
    `src/components/ObsidianImportModal.tsx`, `src/components/SendToStudyNoteModal.tsx`,
    `src/components/StudyNoteCitationsAndBacklinks.tsx`, `src/components/JobAlertModal.tsx`,
    `src/components/BookMetadataModal.tsx`, `src/components/SmartClozeComposerModal.tsx`,
    `src/components/BackupRestoreModal.tsx`, `src/components/GlobalSearchModal.tsx`,
    `src/components/CitationPeekPopover.tsx`, `src/components/noteEditor/CalloutPickerPopover.tsx`,
    `src/components/noteEditor/NoteAppearancePopover.tsx`,
    `src/components/noteEditor/TableBuilderPopover.tsx`,
    `src/components/notes/StudyNoteFocusReadModal.tsx`,
    `src/components/noteEditor/UnifiedMarkdownEditor.tsx`,
    `src/components/LibraryView.tsx`, `src/components/TocEditorModal.tsx`,
    `src/components/BookAbbreviationsModal.tsx`, `src/components/BookEnrichmentModal.tsx`,
    `src/components/reader/ReaderCrossLookupDrawer.tsx`,
    `src/components/reader/ReaderToolsSheet.tsx`,
    `src/components/reader/ReaderBookmarksDrawer.tsx`.
  - Preserved behavior: `data-shape="square"` corner preference (`@layer vadeCorners`),
    all 4 display themes (`light`, `dark`, `eink`, `eink-dark`), lazy loading,
    DOM identifiers / `data-testid` attributes, accessibility, and native fallbacks.
  - Checks passed: `compile_applet`, `tsc --noEmit` (`lint_applet`),
    Playwright viewport smoke (`scripts/playwright-viewport-smoke.mjs` via
    `/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell`)
    across `360×780` & `1024×768` (**0 overlaps & 0 errors**), and visual
    inspection of 5 captured screenshots (temporary `.phase-e-shots/` removed).
  - Unit tests (`npm test`): **516/517 passed, 1 failed** — pre-existing
    environment failure in `src/lib/v23Features.test.ts:110` (`ENOENT` on absent
    `package-lock.json` in `/app/applet`), unrelated to Phase E and left
    untouched. No `.git` repo is present in `/app/applet`, so `git diff --check`
    was unavailable.
  - Minor visual polish noted (non-blocking): on `360px` mobile width inside
    `BackupRestoreModal.tsx`, the `"Search Index & Storage"` tab label wraps to
    two lines beside `"Backup & Restore"`.
  - Remaining / deferred items: **B4** & **D3** physical Android hardware
    validation, and **Phase F** (clinical concepts cross-book linking).
- **Phase A (A1–A10) complete.** Baseline `d7154c6` (7.1.1). The work
  through B2 was committed in `f7bb333`.
- Phase A checks: Node 22.22.2, TypeScript, **501/501 tests** including the large
  backup case, Vite production build, `git diff --check` and Chromium at
  360×780 and 1024×768 (zero overlaps and errors). Vite warned about chunk
  size. The handoff patch was verified against the baseline with a temporary
  index. Hardware and failure scenarios still to verify are in the log.
- **Phase D1 + D2 complete (desktop PDF benchmark baseline + direct-DOM live pen strokes; D3 Android hardware validation deferred).**
  No version, dependency, schema (`VADE_DB_VERSION = 8`), or native changes.
  - Changed files: `scripts/benchmark-pdf.mjs`, `package.json` (`bench:pdf`),
    `src/components/reader/ReaderAnnotationLayer.tsx`,
    `src/hooks/useReaderAnnotationPointerTools.ts`,
    `src/components/PdfReaderView.tsx`.
  - Baseline & verification (`npm run bench:pdf -- 3`, Linux x64, Node 22.24.0,
    Chromium `155.0.8059.12`, 40 synthetic clinical pages, `2×` DPR):
    - `phone_360x780@2x`: `openMs = 398.1`, `turnMs = 69.3`,
      `penMedMs = 32.2` (includes 2-rAF Playwright input round-trip),
      `penLiveInk = true`, `penCommitted = 1/1/1`, `peakCanvases = 10`
      (`10` non-zero), `peakCanvasMiB = 11.16`, `peakHeapMiB = 23.80`,
      `reflowMs = 2109.3`.
    - `tablet_1024x768@2x`: `openMs = 394.6`, `turnMs = 100.4`,
      `penMedMs = 32.4` (`penP95Ms = 93.1`, `penMaxMs = 154.4`),
      `penLiveInk = true`, `penCommitted = 1/1/1`, `peakCanvases = 10`
      (`10` non-zero), `peakCanvasMiB = 88.34` (up to `101.87` in single-run
      probe), `peakHeapMiB = 21.35`, `reflowMs = 1275.4`.
  - Concrete findings uncovered by measurement (kept untouched per roadmap
    until real Android hardware measurements confirm priorities):
    1. On `tablet_1024x768@2x`, vertical scroll holds 5 live tile canvases
       (`~20.2 MiB` each at `2023×2619` = `~88–102 MiB` DOM pixels) **plus**
       duplicate `offscreen` bitmaps inside `sharedPdfDocumentPool.bitmapCache`
       (no byte-budget cap; only `5` mobile / `8` desktop count cap), so peak
       GPU/backing memory for one book can reach `~189–263 MiB`.
    2. `pdf-selection-loupe` mounts 5 permanent `312×136` canvases inside
       vertical scroll tiles even when no text selection is active (explaining
       `peakNonZeroCanvases = 10` with `overscan = 2`).
    3. **D2 implemented:** `useReaderAnnotationPointerTools` now mutates
       `liveInkPathRef.current`'s SVG `d` attribute in a coalesced
       `requestAnimationFrame` instead of calling `setLiveInkStroke` on every
       `pointermove`, eliminating per-move full `PdfReaderView` (4,145-line)
       re-renders while keeping identical styling and committed ink geometry.
  - Checks passed: `compile_applet`, `tsc --noEmit` (`lint_applet`),
    **517/517 tests** (`npm test`), `npm run build`, `npm run bench:pdf -- 3`,
    and Playwright viewport smoke across `360×780` & `1024×768` (0 overlaps,
    0 errors; temporary `.smoke-probe.mjs` / `.pdf-probe.mjs` deleted).
  - Remaining Phase D items (**D3**): measure rendering, real stylus latency,
    and process memory on Android hardware; then evaluate byte-budgeted
    `PdfDocumentPool`, lazy `pdf-selection-loupe` canvas mounting, and
    lower-DPR overscan ±2 rendering.
- **Phase C complete (C1 + C2: durable OCR corrections, review decisions, and rollback snapshots separated from disposable search indexes and comparisons).**
  No version, dependency, schema (`VADE_DB_VERSION = 8`), or native changes.
  - Changed files (C1): `src/lib/ocrCorrections.ts`, `src/lib/pageIndexStorage.ts`,
    `src/lib/backupRestore.ts`, `src/lib/restorePreview.ts`,
    `src/hooks/useBackupExport.ts`, `src/hooks/useBackupRestore.ts`,
    `src/hooks/useRelinkAndRestore.ts`, `src/components/BackupRestoreModal.tsx`,
    `src/lib/ocrCorrections.test.ts`, `src/lib/ocrReview.test.ts`,
    `src/lib/uiRegression.test.ts`.
  - Changed files (C2): `src/lib/ocrReview.ts`,
    `src/components/OcrQualityReport.tsx`,
    `src/components/reader/OcrEditor.tsx`,
    `src/components/BackupRestoreModal.tsx`,
    `scripts/playwright-viewport-smoke.mjs`,
    `src/lib/ocrReview.test.ts`, `src/lib/ocrCorrections.test.ts`.
  - Decisions: `deletePageTextIndexForBook` and `clearAllPageTextIndexes` default
    to `includeUserCorrections: false`, preserving `correctedAt` page entries,
    `'previous'` rollback snapshots, and `'reviewed'` rows (only full `replace`
    restore and explicit book deletion pass `includeUserCorrections: true`).
    `clearReport(bookId)` now deletes only non-reviewed comparison rows and
    disposable `'text'` caches while preserving `'reviewed'` decisions and
    `'previous'` rollback snapshots; `OcrQualityReport` reloads surviving rows
    and only shows `Clear report…` when unreviewed rows exist. `OcrEditor` and
    `BackupRestoreModal` copy explicitly clarify that approved OCR corrections
    save durably and travel independently of the optional `searchIndex` in
    manual backups (plain/gzip/verified/encrypted), auto-backups, restore
    previews (`OCR Fixes`), and WebDAV/lightweight sync. `merge` restores
    preserve newer local corrections while backfilling missing rollback
    snapshots.
  - Checks passed (Node 22.24.0): `compile_applet`, `tsc --noEmit` (`lint_applet`),
    **517/517 tests** with `VADE_LARGE_BACKUP=1 npm test` (covering index clear/
    rebuild preservation, `clearReport` preserving reviewed decisions and
    rollbacks, per-book deletion isolation, corrupt backup rejection, and full
    recovery with `searchIndex` omitted), `npm run build`, and Playwright
    viewport smoke across `360×780` & `1024×768` (0 overlaps, 0 errors;
    temporary `.smoke-probe.mjs` deleted).
  - Separately approvable / deferred items: physical Android hardware checks
    (backup/sync, offline operation, kill/relaunch; deferred), and optional
    future `VADE_DB_VERSION = 9` physical `ocr_corrections` IndexedDB object
    store migration.
- **Phase B3 complete (B3a + B3b: deferred `studyNotes` behind `notesLoaded`; no schema migration).**
  **B4 remains open pending physical Android hardware.** No version, dependency,
  schema (`VADE_DB_VERSION = 8`), or native changes.
  - Changed files (B3b): `src/lib/vadeStorage.ts` (`hasAnyStudyNotes`),
    `src/lib/workspaceStartup.ts` (`readWorkspaceStartupCore`),
    `src/hooks/useWorkspaceBootstrap.ts`, `src/hooks/useStudyWorkspace.ts`,
    `src/hooks/useNotebookPersistence.ts`, `src/hooks/useRelinkAndRestore.ts`,
    `src/hooks/useBackupExport.ts`, `src/components/BackupRestoreModal.tsx`,
    `src/components/GlobalSearchModal.tsx`, `src/App.tsx`,
    `src/lib/workspaceStartup.test.ts`, `scripts/benchmark-startup.mjs`.
  - Decisions: Startup now reads only the 7 lightweight collections via
    `readWorkspaceStartupCore()`, uses an O(1) `openCursor()` check
    (`hasAnyStudyNotes()`) when core stores are empty so note-only workspaces
    bypass first-run setup without loading all note bodies, and releases
    Library immediately. Full `studyNotes` hydration runs via
    `createNotesCoordinator` after two animation frames + 150 ms (or immediately
    on demand when opening Notebook, Global Search, Backup/Export, or WebDAV
    sync). Concurrent edits/deletes/imports route through `recordNoteUpsert` /
    `recordNoteDelete`, and backup restores call `replaceAllNotes` so older
    in-flight loads can never overwrite fresh changes. Notebook displays a
    loading/retryable-error panel while `!notesLoaded`.
  - Startup benchmark (Linux x64, Node 22.24.0, Chromium `155.0.8059.12`, 3 runs
    per fixture — same host/browser as B2):
    - `empty`: `libraryMs = 444.9 ms`, `readSpanMs = 8.0 ms`, `heapMiB = 7.36 MiB`, `deferredNotes = 1`
    - `large`: `libraryMs = 1190.2 ms` (vs B2 `1330.4 ms`, **-140.2 ms / -10.5%**),
      `readSpanMs = 451.9 ms` (vs B2 `811.2 ms`, **-359.3 ms / -44.3%**),
      `heapMiB = 17.76 MiB` (vs B2 `30.61 MiB`, **-12.85 MiB / -42.0%**),
      `deferredNotes = 1`.
  - Checks passed: `compile_applet`, `tsc --noEmit` (`lint_applet`),
    **515/515 tests** with `VADE_LARGE_BACKUP=1 npm test`, `npm run build`,
    Playwright viewport smoke across `360×780` & `1024×768` (0 overlaps,
    0 errors), and `scripts/benchmark-startup.mjs` (temporary `.smoke-probe.mjs`
    and `.bench-probe.mjs` deleted).
  - Remaining Phase B item: **B4 — real Android hardware validation** (cold
    starts, memory under pressure, offline operation, denied access,
    kill/relaunch, and retry; no device attached here).
- **B2 complete** (full checks passed on Node 22.24.0: `tsc --noEmit`,
  **504/504 tests** including `workspaceStartup.test.ts`, Vite build, Chromium
  smoke at 360×780 and 1024×768 with zero overlaps/errors, and B2 startup
  benchmark). Do not migrate data or change storage formats without a separate
  decision.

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

### B2 — Startup read interface (complete)

`src/lib/workspaceStartup.ts` maps `WorkspaceStartupReader` to the existing
IndexedDB functions. All eight reads start together and reject as a group
on failure. This is a readiness guarantee; the separate transactions do not
give a single point-in-time database snapshot. `src/hooks/useWorkspaceBootstrap.ts`
still requests persistent storage concurrently, checks cancellation and owns
first-run and error behavior. `src/lib/workspaceStartup.test.ts` checks parallel
launch, failed-read retry, ordering and legacy defaults using synthetic data.

Verification (Linux x64, Node 22.24.0, Chromium `155.0.8059.12`, 3 runs per
fixture; different host/browser than B1 so compare proportions, not raw ms):

| Fixture | Library ready | Transaction window | Sampled peak JS heap |
|---|---:|---:|---:|
| Empty | 362.4 ms | 7.6 ms | 6.33 MiB |
| Large | 1330.4 ms | 811.2 ms | 30.61 MiB |

`tsc --noEmit`, **504/504 tests**, Vite production build, and Playwright
viewport smoke (`360×780` & `1024×768`, 0 overlaps, 0 errors) all passed.
Large peak heap (30.61 MiB) matches B1 (29.28–30.00 MiB), confirming the B2
interface adds negligible overhead and preserves parallel launch.

### B3 — Consumers & note-body experiment (complete)

Consumers that require a complete `studyNotes` snapshot (or explicit loaded
guard) before any deferred/partial loading can be enabled:

- `App.tsx` mounts `RecoveryReview` as soon as loading finishes. `ExploreView`
  uses notes for topic matches; the reader, notebook and send-to-note flows
  read and update notes directly. Never expose placeholder content to editors.
- `useIndexingController` computes `studyVaultSyncSig` and schedules vault
  synchronization 650 ms after loading. An unloaded vault must not trigger
  removal of existing indexed notes.
- `useRelinkAndRestore` uses `studyNotesRef` for Android automatic backup and
  restore merge. `BackupRestoreModal` supplies notes to manual backup, WebDAV,
  and vault index progress (`/{studyNotes.length} notes indexed`, disabling
  re-indexing when `studyNotes.length === 0`).
- `GlobalSearchModal` builds `notesById` and displays the total note count.
- `useReaderCapture` calls `selectCaptureNote(studyNotes, ...)` during PDF
  capture.
- `useNotebookPersistence` mutates `studyNotesRef.current` directly on create,
  update, delete, and reorder.
- `src/lib/vadeStorage.ts:793` also calls `getAllStudyNotes()` directly
  outside `workspaceStartup.ts`.

First experiment — fixed `1,793` notes, disposable Chromium `155.0.8059.12`
profile (3 runs, medians, `bounded = 50` via `by_updatedAt` cursor):

| Note body size | `count()` | `getAllKeys()` | Bounded (50) | `getAll()` (all) | Bounded heap delta | `getAll()` heap delta |
|---:|---:|---:|---:|---:|---:|---:|
| `1 KiB` | 2.7 ms | 7.7 ms | 5.6 ms | 57.0 ms | 0.08 MiB | 2.27 MiB |
| `8 KiB` | 27.5 ms | 17.9 ms | 14.3 ms | 245.5 ms | 0.43 MiB | 14.48 MiB |
| `32 KiB` | 46.4 ms | 45.5 ms | 53.1 ms | 863.4 ms | 1.67 MiB | 56.10 MiB |

Findings:
- `getAll()` scales linearly with body size (`57 → 246 → 863 ms`, heap
  `2.27 → 14.48 → 56.10 MiB`).
- Bounded cursor reads cut read latency by ~16–17× and heap delta by ~33× at
  8–32 KiB, but even `count()` and `getAllKeys()` grow with inline record size.
- **Completed (B3a + B3b — no schema migration):** `createNotesCoordinator`
  state machine (`src/lib/notesReadiness.ts`), `readWorkspaceStartupCore()`
  (`src/lib/workspaceStartup.ts`), O(1) `hasAnyStudyNotes()` cursor check
  (`src/lib/vadeStorage.ts`), deferred hydration scheduled after two animation
  frames + 150 ms (and triggered immediately on demand for Notebook, Search,
  Backup, and WebDAV sync), concurrent edit/delete/restore protection, consumer
  guards across vault indexing / `RecoveryReview` / `BackupRestoreModal` /
  `GlobalSearchModal` / `NotebookView`, and full test coverage
  (`notesReadiness.test.ts`, `workspaceStartup.test.ts`). On the large fixture
  (`1,793` notes × `8 KiB`), peak startup JS heap dropped from `30.61 MiB` to
  `17.76 MiB` (**-42.0%**), IDB read span dropped from `811.2 ms` to `451.9 ms`
  (**-44.3%**), and Library ready dropped from `1,330.4 ms` to `1,190.2 ms`
  (**-10.5%**).
- An optional future schema migration splitting note metadata from note bodies
  remains separate and unapproved; **B4** requires real Android hardware.

## C–F — Durability, PDF performance, design and clinical concepts

- C — Durability (implemented): preserve approved corrections and rollback
  text when clearing indexes and restoring without a search index.
- D — PDF performance (desktop complete): verify rendering, pen latency and
  memory on physical Android hardware (D3).
- E — Design system (implemented): shared controls, spacing and theme tokens.
- F — Clinical concepts (complete): link evidence, notes and cards across books
  with source references. Verify links survive backup, restore and relinking.

### F — Clinical concept relationships

1. **F1: reader to notes.** For each book in Cross-Book Lookup, show notes
   citing the pages of returned results, including card sources. Limit links
   to existing ranked hits. A shared page does not establish agreement or
   imply that a note discusses the query. Never match by book title alone.
   Inspect citation metadata only while the drawer is open.
2. **F2: note to sources.** Group text annotations and flashcards by exact
   cited page across volumes. Duplicate citations share a group. Display
   filename and page, allow reading text answers without scheduling a
   review, and open the existing citation preview. Missing books and invalid
   pages cannot trigger navigation. Legacy citations without a source snapshot
   cannot detect changes in file metadata.
3. **F3: verify round trips.** `npm run test:links` creates two synthetic
   PDFs with identical titles and a note with a third missing citation.
   It follows reader → note → source, exports the workspace, restores it in
   a fresh profile, and relinks both PDFs with one renamed. After Chromium
   restarts offline, verify the change warning, excerpts and card answers,
   selected book ID, page number and rendered canvas. No device data is used.

## Moving between machines

With a shared working tree the checkpoint is enough. On a different machine,
use the same Git revision plus all work in progress. A patch made with only
`git diff` omits new and staged files. For uncommitted work, record the exact
base with `git rev-parse HEAD`. Review `git status --short --untracked-files=all`
and include only intended paths. This example covers the recheck on `639d65e`.
Choose an unused output filename. The temporary index leaves staging untouched.

```sh
(
  set -eu
  tmp=$(mktemp -d)
  trap 'rm -f "$tmp/index" "$tmp/index.lock"; rmdir "$tmp"' EXIT
  export GIT_INDEX_FILE="$tmp/index"
  git read-tree HEAD
  git add -- README.md CHANGELOG.md docs/architecture.md scripts/playwright-source-links.mjs \
    ANDROID_BUILD.md package.json android/app/build.gradle scripts/android-device.mjs \
    android/app/src/deviceTest/res/values/strings.xml \
    android/app/src/androidTest/java/com/vade/clinicalreader/VadeDeviceSmokeTest.java \
    scripts/playwright-viewport-smoke.mjs scripts/benchmark-startup.mjs \
    android/app/src/main/java/com/vade/clinicalreader/VadeSpeechService.java \
    android/app/src/main/java/com/vade/clinicalreader/NativeTtsPlugin.java \
    android/app/src/test/java/com/vade/clinicalreader/VadeSpeechServiceTest.java \
    src/App.tsx src/components/ExploreView.tsx src/components/PdfReaderView.tsx \
    src/components/reader/ReaderCrossLookupDrawer.tsx src/components/reader/ReaderModalHost.tsx \
    src/hooks/useReaderCapture.ts src/hooks/useStudyWorkspace.ts src/hooks/useWorkspaceBootstrap.ts \
    src/lib/clinicalSourceLinks.ts src/lib/globalSearch.ts src/lib/hybridSpeechEngine.ts \
    src/lib/nativeTtsBridge.ts src/lib/androidSpeechFocus.test.ts src/lib/notesReadiness.ts \
    src/lib/notesReadiness.test.ts src/lib/vadeStorage.ts src/lib/workspaceDbMigration.test.ts
  git diff --cached --check HEAD
  git diff --cached --binary HEAD > ../vade-phase-g-check.patch
  expected=$(git write-tree)
  git read-tree HEAD
  git apply --cached ../vade-phase-g-check.patch
  test "$(git write-tree)" = "$expected"
)
```

On a clean checkout of that exact base, run `git apply --check ../vade-phase-g-check.patch`
then `git apply ../vade-phase-g-check.patch`. Inspect status including untracked files.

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
npm run test:production
npm run test:ui
npm run test:links
git diff --check
```

The source link suite uses `localhost:4189` for PWA service-worker support
and temporary browser profiles. The UI suite uses the built `dist/` and port 4177. Run it after the build,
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

### E — Design system consolidation

- **Shared primitives (`src/index.css`):** Migrated `.vade-btn-secondary`,
  `.vade-btn-ghost`, `.vade-icon-btn`, and `.vade-segmented-track` to semantic
  `--vade-*` CSS variables while keeping explicit `html.eink` / `html.eink-dark`
  overrides. Added `.vade-btn-danger` with 4-theme support, 44px touch expansion
  halo, and `data-density="compact"|"spacious"` integration. Added unified modal
  and sheet layout primitives inside `@layer components`: `.vade-dialog-backdrop`,
  `.vade-dialog-surface`, `.vade-dialog-header`, `.vade-dialog-body`,
  `.vade-dialog-footer`, and `.vade-sheet-handle`. Kept `@layer vadeCorners`
  (`--ui-corner: 10px` and `data-shape="square"`) intact.
- **Standardized modals, sheets, drawers, and popovers:** Adopted the shared
  `vade-dialog-*` and `vade-sheet-handle` classes across all 28 dialog/sheet/
  drawer/popover components listed in the Current checkpoint. Restored the 44px
  modal close-button hitbox in `VadeSelect.tsx` (removed `!min-w-[36px]
  !min-h-[36px]`). Pinned headers/drag handles outside inner
  `data-vade-scroll-container="true"` scroll bodies in
  `StudyVaultDrawerSheet.tsx` and `StudyNoteOverflowSheet.tsx`, and moved
  `DeleteBookModal.tsx` actions into a pinned `.vade-dialog-footer` using
  `.vade-btn-danger`. Added missing `useScrollLock`, `useBackHandler`,
  `data-vade-scroll-container="true"`, `vade-vv-*-max-h`, and `pb-safe` across
  `SyncConflictPickerModal.tsx`, `CitationPeekPopover.tsx`,
  `CalloutPickerPopover.tsx`, `NoteAppearancePopover.tsx`,
  `TableBuilderPopover.tsx`, `StudyNoteFocusReadModal.tsx`,
  `UnifiedMarkdownEditor.tsx`, `JobAlertModal.tsx`, `BookMetadataModal.tsx`,
  `SmartClozeComposerModal.tsx`, and the reader drawers.
- **Verification:** `compile_applet` succeeded; `tsc --noEmit` (`lint_applet`)
  passed with 0 errors; `npm test` passed **516/517** (only pre-existing
  `src/lib/v23Features.test.ts:110` failed due to absent `package-lock.json`);
  Playwright viewport smoke passed at `360×780` & `1024×768` with 0 overlaps
  and 0 errors; 5 screenshots were visually inspected and cleaned up.
- **Follow-ups:** Optional label polish on `BackupRestoreModal.tsx` mobile
  (`360px`) segmented tab `"Search Index & Storage"` wrapping to 2 lines;
  hardware checks for **B4** & **D3** remain deferred; **Phase F** is next.

### A10 cleanups — First structural split pass

- **PDF engine (`src/lib/pdfReaderEngine.ts` `3,545 → 3,267`):** Extracted
  `mapRgbToHighlightColor`, `readEmbeddedPdfAnnotations`, and
  `readPageInternalLinks` into `src/lib/pdfPageLinksAndAnnotations.ts` (`287`),
  re-exporting both public functions from `pdfReaderEngine.ts` so all callers
  remain unchanged.
- **Reflow engine (`src/lib/pdfReflowEngine.ts` `2,844 → 2,042`):** Extracted
  `findCaptionNearRect`, `extractShadedBoxesFromVectors`,
  `classifyAndMergeVisualRegions`, and `detectEquationRegionsFromSpans` into
  `src/lib/pdfReflowVisualRegions.ts` (`823`), re-exporting all three public
  functions from `pdfReflowEngine.ts`.
- **Markdown renderer (`src/components/MarkdownRichText.tsx` `1,983 → 1,666`):**
  Extracted `getCalloutStyle`, `ObsidianCalloutShell`, and
  `ObsidianFrontmatterCard` into `src/components/MarkdownCalloutPrimitives.tsx`
  (`262`) and extracted `getExtendedTaskGlyph`, `appendTrackedWordToken`,
  `collectInlineFootnotesFromBlocks`, `collectWordTokensFromText`, and
  `WordTrackerState` into `src/lib/markdownRichTextTokens.ts` (`124`).
- **Notebook workspace (`src/components/StudyNotesWorkspace.tsx` `3,604 → 3,491`):**
  Extracted the hierarchical folder breadcrumb and mobile subfolder list into
  `src/components/notes/StudyNotesFolderBrowser.tsx` (`157`) with zero hook or
  Back-handler changes.
- **PDF reader (`src/components/PdfReaderView.tsx` `4,147 → 4,005`):**
  Extracted the horizontal single-page + spread surface into
  `src/components/reader/ReaderHorizontalSurface.tsx` (`402`), keeping all
  canvas, text-layer, selection-overlay, drag-overlay, and scroll-restoration
  refs owned by `PdfReaderView`.
- **Tests & verification:** Added `src/lib/a10Extractions.test.ts` (`6/6` pass
  via `node --import tsx --test`). `compile_applet`, `tsc --noEmit`
  (`lint_applet`), and Playwright viewport smoke across `360×780` & `1024×768`
  passed with **0 overlaps & 0 errors**. Full `npm test` passed **522/523**;
  only pre-existing `v23Features.test.ts:110` (`package-lock.json` absent)
  failed unrelatedly.
- **Remaining optional A10 splits:** Further splitting `ReaderReflowView` /
  `ReaderVerticalScrollView` windowing, `useStudyWorkspace` /
  `useRelinkAndRestore` / `BackupRestoreModal` WebDAV logic, and remaining
  sections of `PdfReaderView` / `StudyNotesWorkspace` can be scheduled
  independently if desired.

### Phase G — Production readiness

- **Startup bundle budget fix (`scripts/check-production.mjs` unchanged):**
  Initial JS dropped from `50 modules, 1,079,327 bytes (337,621 gzip)` to
  **`46 modules, 892,620 bytes (281,473 gzip)`** (`-17.3%` raw / `-16.6%` gzip),
  clearing the `900,000` raw / `290,000` gzip ceiling with PDF worker, OCR,
  WASM, and SW precache (`155` entries) checks passing.
- **Changed & created files:**
  - Created `src/lib/globalSpeechState.ts` (zero-dependency speech transport pub/sub).
  - Modified `src/lib/hybridSpeechEngine.ts` (import & re-export from `globalSpeechState.ts`).
  - Modified `src/App.tsx` (import global speech state from `globalSpeechState.ts`; lazy-load `ExploreView` inside `Suspense`).
  - Modified `src/lib/pdfMemoryHygiene.ts` (dynamic import of `reflowWorkerClient` when trimming without an injected callback).
  - Modified `src/hooks/useStudyWorkspace.ts`, `src/hooks/useNotebookPersistence.ts`, `src/hooks/useAnnotationPersistence.ts` (import `recordSyncTombstone` from `src/lib/syncTombstones.ts` instead of `syncProvider.ts`).
  - Modified `src/hooks/usePdfRelinking.ts`, `src/hooks/useIndexingController.ts`, `src/hooks/useRelinkAndRestore.ts` (lazy dynamic imports for `intelligenceClient` and `backupRestore`; `recordSyncTombstones` from `syncTombstones.ts`).
  - Modified `server.ts` (`Permissions-Policy`, sanitized 5xx `/api/tts` errors, `/api` 404 JSON catch-all, JSON `400`/`413` parser error responses, `dotfiles: 'ignore'`, and `Cache-Control` headers for immutable `/assets/*` vs `no-cache` shell/SW).
  - Deleted stale root duplicate `.smoke-probe.mjs` (kept `scripts/playwright-viewport-smoke.mjs`).
- **Verification:** `compile_applet`, `lint_applet` (`tsc --noEmit`), and
  `npm run test:production` passed. `VADE_LARGE_BACKUP=1 npm test` passed
  **530/532** (only `releaseMetadata.test.ts:28` and `v23Features.test.ts:110`
  failed on missing `package-lock.json`). `playwright-source-links.mjs` passed
  reader→note→cited PDF, quota rollback/retry, relink, and offline restarts at
  `1024px` and `360px`. `playwright-viewport-smoke.mjs` passed across `360×780`
  & `1024×768` with **0 overlaps & 0 errors** (re-run standalone after parallel
  CPU contention caused a transient 4s timeout). Production HTTP probe verified
  `/api/health` (`200`, headers, no `X-Powered-By`), `/api/does-not-exist`
  (`404` JSON), malformed `POST /api/tts` (`400` JSON), `/` & `/sw.js` &
  `/library` (`Cache-Control: no-cache`), and `/assets/*.js`
  (`public, max-age=31536000, immutable`).
- **Open items:** Restore `package-lock.json` from the repository checkout
  before `npm ci` or release dry-runs; physical Android validation (**B4**,
  **D3**, stylus, TalkBack/large text, SAF, storage pressure, process death)
  remains open.

### A10 pass #2, clinical relationship map, and workflow refinements

- **Changed & created files:**
  - Created `src/lib/clinicalRelationshipGraph.ts` (`723`), `src/lib/clinicalRelationshipGraph.test.ts` (`226`).
  - Created `src/components/notes/ClinicalRelationshipMap.tsx` (`856`), `src/components/notes/StudyNoteAutocompleteMenus.tsx` (`154`), `src/components/notes/BookHighlightsShelf.tsx` (`175`), `src/components/reader/ReaderFloatingAids.tsx` (`157`).
  - Modified `src/lib/viewSessionState.ts`, `src/components/StudyNoteCitationsAndBacklinks.tsx`, `src/components/StudyNotesWorkspace.tsx` (`3,504 → 3,404`), `src/components/NotebookView.tsx` (`1,347 → 1,331`), `src/components/PdfReaderView.tsx` (`4,008 → 3,993`), `scripts/playwright-viewport-smoke.mjs`.
- **Verification:** `tsc --noEmit` (`lint_applet`) passed; `npm run build && npm run test:production` passed (`46 modules, 893,248 bytes / 281,612 gzip`, `ClinicalRelationshipMap` lazy chunk `35.48 kB / 9.10 kB gzip`, `156` SW precache entries); `clinicalRelationshipGraph.test.ts` **3/3**; `VADE_LARGE_BACKUP=1 npm test` **533/535** (only absent `package-lock.json` failures); Playwright viewport smoke (`360×780` & `1024×768`) passed with **0 overlaps & 0 errors**.

### IndexedDB v9 schema optimization migration (completed)

- **Changed & created files:**
  - Modified `src/lib/workspaceDb.ts` (`VADE_DB_VERSION = 8 → 9`; added
    `STORE_STUDY_NOTE_SUMMARIES`, `StudyNoteSummary`, `buildStudyNoteSummary`,
    secondary/compound indexes across `cards`, `logs`, `page_text_index`,
    `concept_facts`, `study_notes`, and `study_note_summaries`, and atomic
    `oldVersion < 9` cursor backfill).
  - Modified `src/lib/vadeStorage.ts` (re-exported summary store helpers,
    dual-wrote `study_note_summaries` atomically in `noteSaves`,
    `commitStudyVaultImport`, `saveStudyNotesBatch`, `deleteStudyNote`, and
    `restoreWorkspaceSnapshot`; switched `deleteBookWithOptions` to
    `cards.index('by_book')` and conditional cursor image check; exported
    `getCardsForBook`, `getDueCards`, `getLogsForBook`,
    `getAllStudyNoteSummaries`, `getStudyNoteSummariesForBook`,
    `getStudyNotesByTag`).
  - Modified `src/lib/pageIndexStorage.ts` (compound `by_book_page` fallback on
    `getIndexedPageEntry`).
  - Created `src/lib/workspaceDbMigration.test.ts` (full v8→v9 upgrade,
    backfill, content omission, deduplicated `citedBookIds`, shared image
    preservation on book delete, dual-write sync, and indexed query checks).
- **Verification:** `compile_applet` and `lint_applet` (`tsc --noEmit`) passed;
  `workspaceDbMigration.test.ts` + `workspaceDb.test.ts` +
  `workspaceStartup.test.ts` passed **12/12**;
  `NODE_ENV=production npm run build && npm run test:production` passed
  (`46 modules, 668,000 bytes / 219,078 gzip`, `155` SW precache entries);
  `VADE_LARGE_BACKUP=1 npm test` passed **534/536** (only absent
  `package-lock.json` checks failed); `scripts/playwright-source-links.mjs`
  passed reader→note→cited PDF, quota rollback/retry, relink, and offline
  restarts at `1024px` & `360px`.
- **Open items:** Restore `package-lock.json` before `npm ci` / release
  dry-run; physical Android checks (**B4**, **D3**) remain open.


