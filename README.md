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

## WebDAV sync and local saves

- Update all devices before syncing. Older clients can overwrite newer revisions or discard deletion records. Keep a full backup of each workspace before the first sync.
- WebDAV transfers study records and attachment metadata. Use a full backup to move card images and note attachments, and copy or relink textbook PDFs separately.
- Use an HTTPS WebDAV server that honors `If-Match` and `If-None-Match` and returns strong `ETag` headers. For cross-origin access, allow those request headers and expose `ETag` to the browser. Vade stops an unsafe update if it cannot read a strong ETag.
- Sync retains the latest deletion timestamp per record so offline devices can reconcile later. A newer edit wins over a deletion; a tie favors deletion. Keep device clocks in sync. Older records restored from a backup can be deleted again on the next sync.
- If a note or book autosave fails, keep Vade open. It retries automatically and offers **Retry save**. Pending changes remain in memory until the save succeeds; closing the app can lose them.
- Use a direct folder URL without embedded credentials, query parameters, fragments, or redirects. Sync times out after 60 seconds. After a timeout, run **Sync Now** again to reconcile any upload that reached the server.

## Storage upgrades and recovery

- On first launch, Vade upgrades the offline database to version 7. This adds missing stores and indexes, including note stores that an earlier search worker could omit. Close older Vade tabs before upgrading. If storage is unavailable, use **Retry opening library** after closing other tabs or freeing space. Clearing site or app data can erase unsynced work and local PDFs.
- Workspace and search index archives have a 256 MiB limit, applied to both the file and its expanded UTF-8 JSON. WebDAV snapshots have the same limit. If a combined export is too large, omit the search text and rebuild the index from the PDFs. Keep your previous backup until you verify the new one.
- Android automatic backup and device transfer are disabled for app data. Export before reinstalling, and keep separate copies of your textbooks. Imported backups cannot grant file access. Use the Android picker to relink missing files.

## Architecture Overview

- `src/App.tsx` — Top-level workspace shell composing focused domain hooks:
  - `src/hooks/useStudyWorkspace.ts` — Workspace state, IndexedDB/localStorage hydration & persistence, display/ergonomics preferences, rotation focus, and study entity CRUD.
  - `src/hooks/useIndexingController.ts` — Offline full-text indexing pipeline, signature-guarded search engine backfill, legacy index upgrades, and Android foreground service coordination.
  - `src/hooks/useRelinkAndRestore.ts` — PDF import, single/batch/folder SAF relinking, backup/index archive restore, and app-private imported PDF cleanup.
- `src/components/PdfReaderView.tsx` — PDF reader surface paired with:
  - `src/hooks/usePdfDocumentLifecycle.ts` — PDF.js open/destroy lifecycle, pre-render cache & `page.cleanup()`, text layer binding, passive page indexing, and in-doc search scanning.
  - `src/hooks/useReaderReadingAids.ts` and `useReaderPdfExport.ts` — Reading preferences, pacing, PDF embedding, and XFDF export.
  - `src/components/reader/ReaderOverlays.tsx` — TOC drawer, in-doc search bar, Save/Embed sheet, Section Complete sheet, Flashcard/Snip/Image Occlusion modal, and overflow settings menu.
- `src/hooks/useStudyNoteFind.ts` and `useStudyNoteSuggestions.ts` — In-note search, links, tags, and slash commands.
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

# Install the matching Chromium headless shell and test the built app
./node_modules/.bin/playwright-core install --only-shell chromium
npm run test:ui
```

On Linux CI runners, add `--with-deps` to the browser install command if system libraries are missing.

The Chromium suite uses isolated 360×780 and 1024×768 browser contexts. It simulates denied storage access and recovery, seeds the database created by the app, and checks the workspace and PDF annotation export. To save screenshots, run `npm run test:ui -- --screenshots /tmp/vade-smoke`.

### Android Build & Native Unit Tests

See `ANDROID_BUILD.md` for full Capacitor + Android Studio packaging instructions.

```bash
# Build web assets and sync into android/
npm run android:sync

# Run JVM / Robolectric unit tests for VadeSearchDatabaseHelper & SafPdfPlugin
cd android && ./gradlew testDebugUnitTest
```
