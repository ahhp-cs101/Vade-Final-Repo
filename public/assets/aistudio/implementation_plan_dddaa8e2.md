# Embedded Media Support for Study Notes

Add full offline support for embedded **images, audio, video, and PDF attachments** inside Study Notes—spanning toolbar picking, clipboard paste and drag-and-drop, direct PDF reader snips, inline media playback/viewing, and full Obsidian `.zip` attachment round-tripping.

## User Review & Critical Decisions

> [!IMPORTANT]
> This plan implements your confirmed requirements from clarification:
> - **Confirmed Media Scope**: Support embedded **images** (PNG, JPG, WebP, GIF, SVG, AVIF), **audio clips** (MP3, WAV, M4A, OGG, AAC, FLAC), **video clips** (MP4, WebM, MOV), and **PDF embeds** (with optional `#page=N` targeting).
> - **Confirmed Input Workflows**: Insert media via a **Toolbar Media Picker**, **clipboard paste and drag-and-drop** in the note editor, and **Send Snip to Study Note** directly from the PDF Reader snip tool.
> - **Confirmed Obsidian Round-Trip**: Store imported attachments locally in offline device storage and package note media inside **`attachments/`** when exporting Study Notes to `.zip` vaults.

---

## 1. Overview & Core Concept

- **What It Does**: Transforms Study Notes from text-only Markdown into a true multimedia clinical notebook. Readers and students can embed radiology scans, ECG strips, auscultation heart-murmur audio recordings, short procedure clips, and guideline PDFs directly inside notes, preview them inline in Read Mode and Focus Read Mode, tap images/PDFs to inspect them full-screen, and keep every attachment intact across offline backups and Obsidian vault `.zip` imports and exports.
- **Target Audience & Context**: Medical students, residents, and clinicians studying offline across Android tablets, mobile browsers, desktop workstations, and E-Ink devices who combine textbook captures with personal Obsidian vaults.
- **Key Value**: Eliminates broken `![[image.png]]` links after Obsidian imports, turns the PDF Reader Snip tool into a two-tap diagram-to-note pipeline, and keeps all media strictly local and offline with zero cloud dependencies.

---

## 2. User Experience & Visual Design

### Key User Flows

1. **Attach via Editor Toolbar, Paste, or Drag-and-Drop**:
   - In Note Edit Mode, tapping the new **Media** button on the formatting toolbar (or overflow actions) opens a native multi-format picker accepting images, audio, video, and PDFs.
   - Dragging files over the editor or pasting an image/screenshot from the clipboard automatically saves the binary asset locally, inserts clean Markdown at the cursor position, and shows a subtle confirmation notice.
   - Clicking **Preview / Done** immediately renders the embedded media inline.

2. **PDF Reader Snip to Study Note**:
   - Drawing a crop box with the existing PDF **Snip** tool opens the capture modal showing the cropped diagram.
   - Alongside creating an occlusion flashcard, a dedicated **Save to Note** action saves the cropped image and opens the **Send to Study Note** sheet pre-loaded with the image embed, textbook citation link, and page number—ready to append to today's Daily Log, an existing note, or a new note.

3. **Reading, Playback & Inspection**:
   - **Images**: Render responsively within the reading column (`70ch` measure), honoring Obsidian width/dimension modifiers (`![[ecg.png|420]]`) and caption alt text below the frame. Tapping any image opens a full-screen pan-and-zoom lightbox.
   - **Audio**: Renders as a compact, single-elevation media player row with file title, format/size metadata, and native playback controls (`play`, `scrub`, `volume`) sized for `>= 44px` mobile touch comfort.
   - **Video**: Renders inline with native controls (`playsInline` for iOS/Android mobile browsers) inside a clean bounded frame so video never overflows narrow phone viewports.
   - **Embedded PDFs**: Because Android WebViews cannot render PDFs inside HTML iframes, embedded PDFs render an interactive card showing a live first-page (or `#page=N`) canvas preview rendered via PDF.js, unboxed `·`-separated metadata (filename, file size, target page), and tactile **Inspect Pages** (multi-page PDF.js lightbox), **Import to Library**, and **Download** actions.
   - **Missing Attachment Recovery**: If a note references an external filename or deleted attachment (`![[missing.png]]`) that isn't stored locally, a clean recovery card displays the filename with an **Attach File** button so the user can relink it on the spot instead of seeing a broken image icon.

4. **Obsidian Vault Import & `.zip` Export Round-Trip**:
   - Importing a `.zip` vault, desktop folder, or Android SAF folder now preserves supported media files alongside Markdown notes, automatically resolving Obsidian shortest-path links (`![[ecg.png]]`, `![label](assets/ecg.png)`) even when attachments live inside nested `Attachments/` folders.
   - Exporting to `.zip` writes each referenced media file into `attachments/` inside the archive and translates internal media references into standard Obsidian-compatible relative Markdown links so the exported `.zip` opens seamlessly in Obsidian on any device.

### Visual Identity & Theme Integration

- **Material Design 3 & Display Themes**: All media frames, audio/PDF attachment cards, and lightbox controls inherit active `--vade-surface-card`, `--vade-border`, `--vade-ink`, and `--vade-accent` tokens across Light, Dark, and Android dynamic MD3 themes.
- **E-Ink Monochrome Discipline**: E-Ink Light (`#FFFFFF` / `#000000`) and E-Ink Dark (`#000000` / `#FFFFFF`) keep crisp `1.5px` high-contrast borders, zero blurs/shadows, and grayscale-calibrated image media treatment without altering monochrome legibility.
- **Zero-Pill Metadata & Clean Layout**: File sizes, formats, dimensions, and page numbers use quiet inline monospace text separated by `·` (never capsule pills or thick left accent stripes). Mobile action buttons maintain `>= 44px` touch hitboxes while desktop split panes keep comfortable single-column reading proportions.

---

## 3. Key Product Decisions & Trade-Offs

- **Offline Blob Storage + Portable Syntax**:
  - *Chosen Approach*: Store binary media blobs in a dedicated local IndexedDB object store paired with lightweight searchable metadata (`id`, `fileName`, `vaultPath`, `mimeType`, `kind`, `sizeBytes`, `createdAt`). Notes created inside Vade insert `![caption](vade-media://<id>)`, while imported Obsidian notes preserve their native `![[filename.ext]]` or `![](path/file.ext)` syntax and resolve dynamically against the metadata index.
  - *Why*: Preserves 100% clean, collision-free embeds for user-created and PDF-snipped media while keeping imported Obsidian notes faithful to the user's original Markdown text.
  - *Alternatives Considered*: Converting all imported files to Base64 data URLs inline inside Markdown strings—rejected because multi-megabyte images, audio, and videos would freeze the plain-text Markdown editor, bloat search indexes, and break Obsidian compatibility.

- **PDF.js Canvas Previews Over `<iframe>` / `<object>` PDF Embeds**:
  - *Chosen Approach*: Render embedded PDF pages via the app's existing PDF.js engine inside both compact inline preview cards and a multi-page lightbox modal, with an option to add/open the PDF directly in the main Library reader.
  - *Why*: Android WebViews and most mobile browsers block or fail to render `blob:` PDFs inside `<iframe>` elements; canvas rendering guarantees identical offline reliability across desktop, mobile web, and Android.
  - *Alternatives Considered*: `<iframe src="blob:...">`—rejected due to silent blank frames on Android Capacitor and mobile Safari/Chrome.

- **Sandboxed SVG Image Rendering**:
  - *Chosen Approach*: Render `.svg` attachments strictly through `<img src="blob:...">` object URLs rather than inline SVG DOM injection.
  - *Why*: Browsers isolate scripts inside `<img>` SVG rendering, eliminating XSS risks from third-party Obsidian vault graphics while preserving crisp vector scaling.

- **ObjectURL Lifecycle & Storage Hygiene**:
  - *Chosen Approach*: Manage blob URLs through a reference-counted in-memory cache with per-file size caps (`25 MB` per embedded attachment; `100 MB` `.zip` vault limit), full inclusion in workspace backups, and automatic orphan pruning when notes or media references are removed.
  - *Why*: Prevents mobile WebView memory exhaustion and unbounded IndexedDB growth when users attach high-resolution scans or videos.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### Architecture & Component Hierarchy

```
┌──────────────────────────────────────────────────────────────────────────┐
│                        Note & Media Inputs                               │
│  Toolbar Picker │ Paste / Drop │ PDF Snip Modal │ Obsidian Folder / .zip │
└────────┬────────┴───────┬──────┴───────┬────────┴──────────┬─────────────┘
         │                │              │                   │
         ▼                ▼              ▼                   ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                 Media Ingestion & Storage Pipeline                       │
│  • Validate MIME/extension & sanitize filenames                          │
│  • Persist binary Blob + metadata in local IndexedDB (note_media)        │
│  • Reference-counted ObjectURL cache + PDF.js page thumbnail generator   │
└────────┬───────────────────────────────────────────────────┬─────────────┘
         │                                                   │
         ▼                                                   ▼
┌─────────────────────────────────┐       ┌────────────────────────────────┐
│   Markdown Parser & AST         │       │  Vault Export & Backup Sync    │
│  • Standard ![alt](src)         │       │  • Package attachments/ in .zip│
│  • Obsidian ![[file|size]]      │       │  • Rewrite vade-media:// links │
│  • Safe URL + vade-media://     │       │  • Include blobs in backups    │
└────────┬────────────────────────┘       └────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                    Markdown Rich Media Renderer                          │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌─────────────────┐  │
│  │ Image Figure │ │ Audio Card   │ │ Video Player │ │ PDF Embed Card  │  │
│  │ + Lightbox   │ │ (Controls)   │ │ (Inline)     │ │ (PDF.js Viewer) │  │
│  └──────────────┘ └──────────────┘ └──────────────┘ └─────────────────┘  │
└──────────────────────────────────────────────────────────────────────────┘
```

### Data Model & State

- **Note Media Asset Record**: Stores `id`, `kind` (`'image' | 'audio' | 'video' | 'pdf'`), `fileName`, optional `vaultPath` (from Obsidian imports), `mimeType`, `sizeBytes`, optional `width`/`height`/`pageCount`, and `createdAt`.
- **Binary Blob Store & ObjectURL Cache**: IndexedDB stores raw `Blob` payloads keyed by `id`; a lightweight cache hydrates active media into temporary `blob:` URLs on demand and evicts/revokes unused entries cleanly.
- **Markdown AST Additions**: Extends the inline/block Markdown AST with an `image` / `media` node carrying `src`, `alt`, optional `width` / `height`, optional `pageNumber` (`#page=N`), and `isObsidianEmbed` flag, plus speech-stripping support so Read Aloud reads image captions meaningfully instead of raw URLs.

### Interactive Component & State Mapping

- **Note Editor (`Edit` Mode)**:
  - Toolbar **Media** button triggers a multi-select file input (`image/*,audio/*,video/*,application/pdf`).
  - `onPaste` and `onDrop` inspect `clipboardData.files` / `dataTransfer.files`, persist valid media blobs, and splice Markdown embeds at the active cursor selection while pushing to the Undo/Redo stack.
- **PDF Reader Snip Flow**:
  - Adding **Save to Note** inside the snip composer stores the cropped WebP diagram as a note media asset, formats an embed + textbook citation snippet, and hands off cleanly to **Send to Study Note**—updating the target note and navigation state end-to-end.
- **Note Preview & Focus Read (`Read` Mode)**:
  - Resolves `vade-media://<id>`, relative Obsidian paths, and `![[filename.ext]]` targets against stored media metadata.
  - Clicking an image opens a zoomable lightbox overlay with Esc/Android-back dismissal; clicking a PDF embed opens a multi-page PDF.js viewer modal or saves/opens it in the textbook library; clicking **Attach File** on an unresolved embed links the chosen file directly without editing note syntax manually.
- **Vault `.zip` Import & Export + Workspace Backup**:
  - Import collects media blobs inside the same confirmation transaction as notes/folders and deduplicates identical filenames cleanly.
  - Export bundles all referenced media blobs under `attachments/` and rewrites internal URLs to Obsidian-friendly relative paths; full workspace backup/restore serializes and restores stored note media blobs alongside flashcard diagram blobs.
