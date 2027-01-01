# Vade — Offline-First Clinical Reader & Active Recall Companion

Vade is a **100% offline-first** clinical textbook PDF reader, annotation workbench, full-text search engine, and FSRS spaced-repetition companion built with React, TypeScript, Tailwind CSS, PDF.js, and Capacitor for Android.

Zero cloud LLMs, zero API keys, and zero external accounts are required. Every study intelligence capability—medical BM25F / native SQLite FTS5 search, deterministic clinical fact extraction, Concept Dossiers, Smart Cloze flashcard generation, and FSRS v4 scheduling—runs locally on-device.

## Key Capabilities

- **PDF Reader & Clinical Study Surfaces**: Fast PDF.js rendering with adjacent page pre-rendering, Single Page / 2-Page Spread / Vertical Scroll / Distraction-Free Reflow modes, pen & highlight ink embedding into PDFs, Table of Contents drawer, in-document search, and diagram image lightbox.
- **Hybrid Offline Search & Concept Intelligence**:
  - **Web / PWA**: IndexedDB inverted index (`BM25F` with medical synonym expansion, typo recovery, and clinical dose/threshold/red-flag boosting).
  - **Android (Capacitor)**: Native SQLite WAL + `FTS5` (with automatic `FTS4` fallback) via `NativeSearchPlugin` & `VadeSearchDatabaseHelper` for millisecond searches across 30,000+ textbook pages, plus Android Foreground Indexing Service support.
  - **Concept Dossiers**: Cross-textbook deterministic dosing, threshold, red-flag, and protocol aggregation with page jumps.
- **Active Recall & Spaced Repetition**: FSRS v4 scheduling, Smart Cloze suggestions, Image Occlusion cards from PDF snips, and Markdown/JSON export.
- **Offline Storage, Backups & Android SAF**: Storage Access Framework (`SafPdfPlugin`) zero-copy PDF linking, batch folder relinking, streaming/chunked backup & portable `.vade-index.gz` archive export/restore, and local storage health diagnostics.
- **Adaptive Ergonomics**: Daylight, Warm Paper, OLED Night, E-Ink Light, and E-Ink Dark themes; adjustable UI text scale; left/right-handed reader ergonomics; and Rotation Focus exam countdown.

## Study and reader tools

- **Reader → Compare** searches across textbooks. Expand **Notes citing matched pages** beneath a book to open a linked note. In the note, **Highlights and cards on cited pages** groups saved excerpts and cards by PDF and page. Expand a card to see its text answer without changing its review schedule. Choose **Preview source** to check the page in the reader. These links use the exact book and page; a shared page alone does not establish clinical agreement.
- **Explore → Study plans** schedules unfinished topics across books and selected weekdays. Missed work is redistributed when the plan opens, the day changes, or reading progress changes. The heatmap links to individual topics. Finish estimates use up to 28 days of recent completed-topic reading dates. By default, weak topics have at least four card reviews and a lapse-to-review ratio of at least 25%. Adjust both thresholds in Settings → Study planning.
- **Settings → Interface & layout** controls density, AMOLED dark surfaces, the floating shortcut, and reader toolbar order. Study mode starts the reader with its bars hidden; use **Bars** to exit. Battery saver skips adjacent-page rendering and warm bitmap reuse in single-page mode.
- **Reader → Annotations & OCR** opens the page preview. Circle handwriting or select annotations from the list to move, resize, recolor, or describe them. Moving a highlight preserves its original excerpt. Search descriptions in the notebook and filter by date, color, type, and chapter. Annotations embedded with older versions lack stable IDs and can appear twice if edited and embedded again.
- **Reader → Annotations & OCR** offers offline English OCR. Automatic rotation, deskew and column ordering are estimates; override rotation and verify order, numbers and units. **Replace indexed page text** saves your correction independently of sending it to a note. The PDF stays unchanged. Workspace backups include approved corrections and rollback text even when you omit the optional search index.
- **Search** recognizes English questions using similarity to example phrasing plus keyword rules. Try “Who should not receive aspirin?” Inspect the interpreted category and use quoted text to search literally.
- **Check sources** previews the original PDF at a saved annotation or matching text. Text boundaries are approximate; pages without a usable match appear in full. The preview identifies the matched phrase, page, edition and index origin when available. New reader citations record file metadata and capture date. Metadata changes prompt a recheck; matching metadata cannot prove file identity.
- **Possible disagreements** compares retrieved excerpts from different books for opposite wording or different quantities with matching units. It can miss conflicts or flag different clinical contexts. Verify the population, indication, date, units and full passages before drawing conclusions.
- **Study notes** shows a table of contents for three or more Markdown headings. **Find duplicate notes** compares nonempty note bodies across the vault after whitespace normalization. It never deletes or merges notes.
- Full manual and automatic workspace backups include plans, annotation presets, toolbar order, pen pressure and the versioned Settings store. Merge keeps local plans with matching IDs and presets with matching names; replace imports the saved lists. Both restore the saved toolbar and pressure settings. Older backups without these fields leave them unchanged. These settings stay outside WebDAV sync. Reader undo history stays local, with up to 25 undo and redo entries per book across sessions, subject to storage space, a 120,000-character limit, and matching annotation revisions.

## Settings and portable preferences

Search Settings for **Tables & figures** to choose **Read**, **Skip** or **Summarize**. Summarize announces a caption or heading preview. PDF behavior depends on whether Vade detects a table in the page text.

Open Settings from the workspace or reader. Phones show one category at a time; wider screens keep navigation beside the controls and offer a live theme preview. The shortcuts open theme, text size, reading mode and pen width. In **Appearance**, toggle **Rounded corners** off to use square corners throughout the app.

Use **Ctrl/Cmd + K** inside Settings to search, **Down** to focus the first match or **Enter** to open it. Back or **Escape** returns to the previous results; press it again to clear the query. Star a control to pin it. Undo reverses the last change, including a full slider drag. For text sizes outside 90–130%, select **Keep size** within 15 seconds, before closing Settings.

- **Profiles** saves current defaults, including interface, theme, notes, OCR and speech options. Pronunciation rules and device voice selections stay independent of profile switches. Book-specific PDF and pen overrides take priority on the next open.
- **Advanced & diagnostics** exports preferences as plain JSON. This can include profile names, book IDs and pronunciation rules. Keep it private. Import validates the file before confirmation. Reset preserves study content and pronunciation rules. The new `vade_settings_v1` store supplies defaults for missing fields and works alongside existing theme, speech and interface preferences.
- **Backup & sync** shows automatic backup status and the last 20 manual export requests. Workspace restore offers a separate checkbox to replace profiles, favorites, overrides and study defaults. Use the preferences JSON to transfer other current settings. Credentials, Android privacy controls and backup destinations stay on the device.
- **Manual backup protection & verification** supports password-protected `.vade-sec` archives (AES-GCM with PBKDF2). Enter the restore password before selecting the file. There is no password recovery. Protected or verified exports process up to 64 MiB of generated archive data; ordinary streaming exports retain the 256 MiB limit. Verification checks the generated bytes before saving. Reopen the saved file to check it in restore preview. Automatic backups and WebDAV do not use this password.
- Study and review reminders run while Vade is open. A wake lock depends on device support and may be released by the operating system.

## WebDAV sync and local saves

- Update all devices before syncing. Older clients can overwrite newer revisions or discard deletion records. Keep a full backup of each workspace before the first sync.
- WebDAV transfers study records and attachment metadata. Use a full backup to move card images and note attachments, and copy or relink textbook PDFs separately.
- Use an HTTPS WebDAV server that honors `If-Match` and `If-None-Match` and returns strong `ETag` headers. For cross-origin access, allow those request headers and expose `ETag` to the browser. Vade stops an unsafe update if it cannot read a strong ETag.
- Sync retains the latest deletion timestamp per record so offline devices can reconcile later. A newer edit wins over a deletion; a tie favors deletion. Keep device clocks in sync. Older records restored from a backup can be deleted again on the next sync.
- If a note or book autosave fails, keep Vade open. It retries automatically and offers **Retry save**. When local storage is available, Vade journals pending saves there until IndexedDB commits. After restarting, close other tabs before reviewing **Interrupted saves**. Recover notes as copies, or merge visited pages and completed topics. This does not recover all book metadata, attachments, or edits made before autosave was scheduled. Full, blocked, or cleared storage can prevent recovery.
- Use a direct folder URL without embedded credentials, query parameters, fragments, or redirects. Sync times out after 60 seconds. After a timeout, run **Sync Now** again to reconcile any upload that reached the server.

## Storage upgrades and recovery

- Before upgrading, export a full workspace backup, keep separate copies of your PDFs and close older Vade tabs. On first launch, Vade upgrades the offline database to version 9, adding indexes and note summaries while retaining full notes. Older builds that request version 8 cannot open the upgraded database. If storage is unavailable, use **Retry opening library** after closing other tabs or freeing space. Clearing site or app data can erase unsynced work and local PDFs.
- **Library → Book actions → OCR quality report** compares embedded text with OCR without changing the index. Resume skips completed pages and retries failures. Clear comparisons to run a fresh check. A match means normalized text agrees; both sources can contain errors. Check medications, doses and negations against the PDF before approving changes. To undo one edit, load the previous revision and approve it. Reports and the previous revision stay local and are removed when the book is relinked or its index is cleared.
- Compressed workspace backups support up to 768 MiB of expanded JSON and 256 MiB on disk. Plain JSON, standalone search index archives and WebDAV snapshots retain the 256 MiB limit. If a combined export is too large, omit the search text and rebuild the index from the PDFs. Keep your previous backup until you verify the new one.
- In **Backup & Restore**, use **Backup** for manual or scheduled archives, **Sync** for WebDAV and **Storage** for PDF relinking and index maintenance. After a rollback, free space and retry the same preview. If the workspace restored but search indexing was interrupted, rebuild the index in Storage. Keep the original archive until you have checked the restored notes, attachments and PDFs.
- Export checks the workspace records and warns about missing attachment references. Select the saved file in **Verify / Restore Backup** to check its format and compare added, changed, and removed records. Cancel after verification to leave the workspace unchanged. This check does not authenticate the archive or confirm the contents of every media file.
- Android automatic backup and device transfer are disabled for app data. Export before reinstalling, and keep separate copies of your textbooks. Imported backups cannot grant file access. Use the Android picker to relink missing files.

## Architecture Overview

For ongoing refactoring, see the [roadmap and current handoff](docs/architecture.md)
and [contributor instructions](AGENTS.md).

To measure startup on synthetic libraries, run `npm run build` followed by
`npm run bench:startup`. See the [benchmark methodology](docs/architecture.md#b1--baseline)
for the fixtures and limitations. The benchmark runs in temporary Chromium profiles.

- `src/App.tsx` — Top-level workspace shell composing focused domain hooks:
  - `src/hooks/useStudyWorkspace.ts` — Shared collections, preferences and reader sessions. `useWorkspaceBootstrap.ts` loads the library via `src/lib/workspaceStartup.ts`; `useAnnotationPersistence.ts` and `useNotebookPersistence.ts` coordinate edits and storage.
  - `src/hooks/useIndexingController.ts` — Offline full-text indexing pipeline, signature-guarded search engine backfill, legacy index upgrades, and Android foreground service coordination.
  - `src/hooks/useRelinkAndRestore.ts` — Import, restore and automatic backup. `usePdfRelinking.ts` handles missing PDFs; `WorkspaceFilePickers.tsx` connects browser file inputs.
- `src/components/PdfReaderView.tsx` — PDF reader surface paired with:
  - `src/hooks/usePdfDocumentLifecycle.ts` — PDF.js open/destroy lifecycle, pre-render cache & `page.cleanup()`, text layer binding, passive page indexing, and in-doc search scanning.
  - `src/hooks/useReaderReadingAids.ts` — Preferences and shared cursor state. `useReaderPacerPosition.ts` and `useReaderPacerPlayback.ts` handle pacing.
  - `src/hooks/useReaderNavigation.ts`, `useReaderLayoutControls.ts` and `useReaderPdfExport.ts` — Link history, reading modes, PDF embedding and XFDF export.
  - `src/hooks/useReaderCapture.ts` — PDF snips, reflow crops, flashcard composition and preview cleanup. `src/lib/readerCapture.ts` selects the destination note and appends cited figures.
  - `src/components/reader/ReaderOverlays.tsx` — TOC drawer, in-doc search bar, Save/Embed sheet, Section Complete sheet, Flashcard/Snip/Image Occlusion modal, and overflow settings menu.
- `src/components/StudyNotesWorkspace.tsx` — Notebook panes, supported by `useNoteEditing.ts`, `useNoteNavigation.ts`, `useNotePlayback.ts`, `useStudyNoteFind.ts` and `useStudyNoteSuggestions.ts`.
- `src/components/MarkdownRichText.tsx` — Inline rendering and speech offsets. `ResizableMarkdownTableBlock.tsx` renders tables and manages resizing in edit mode.
- `src/components/BackupRestoreModal.tsx` — Manual archive controls backed by `useBackupExport.ts`, `useBackupRestore.ts` and `useIndexBackup.ts`.
- `src/lib/workspaceDb.ts` — Shared IndexedDB schema and transaction helpers for the app and worker. `vadeStorage.ts` exposes workspace operations and `pageIndexStorage.ts` manages page text and study vault indexing.
- `src/lib/syncProvider.ts` — WebDAV requests and configuration. `syncMerge.ts` resolves conflicts and `syncTombstones.ts` tracks deletions. `archiveInput.ts` bounds archive and network reads.
- `android/app/src/main/java/com/vade/clinicalreader/` — Native Capacitor plugins, including `SafPdfPlugin`, with descriptor management in `SafReadCache` and file replacement in `PdfFileCommit`.

## Development & Testing

Use npm and commit changes to `package-lock.json`. The CI toolchain is Node.js 22.22.2 (`.nvmrc`) with npm 10.9.7. `npm ci` requires the manifest and lockfile to agree.

```bash
# Install dependencies
npm ci

# Run local dev server (Express + Vite on http://localhost:3000)
npm run dev

# Run TypeScript unit tests (node:test via tsx)
npm test

# Type-check with TypeScript
npm run lint

# Build production web bundle
npm run build
npm run test:production

# Install the matching Chromium headless shell and test the built app
./node_modules/.bin/playwright-core install --only-shell chromium
npm run test:ui
npm run test:links
```

On Linux CI runners, add `--with-deps` to the browser install command if system libraries are missing. For release verification run `VADE_LARGE_BACKUP=1 npm test`. The production check measures initial JS and verifies offline assets. `test:links` exercises a failed restore, retry, PDF relinking and offline restart in disposable Chromium profiles.

The Chromium suite uses isolated 360×780 and 1024×768 browser contexts. It simulates denied storage access and recovery, seeds the database created by the app, and checks the workspace and PDF annotation export. To save screenshots, run `npm run test:ui -- --screenshots /tmp/vade-smoke`.

### Android Build & Native Unit Tests

See `ANDROID_BUILD.md` for full Capacitor + Android Studio packaging instructions.

```bash
# Build web assets and sync into android/
npm run android:sync

# Run JVM / Robolectric unit tests for VadeSearchDatabaseHelper & SafPdfPlugin
cd android && ./gradlew testDebugUnitTest
```
