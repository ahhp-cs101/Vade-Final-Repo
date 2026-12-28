/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-afac4cd2'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "vade-icon-light.png",
    "revision": "98ebc5e5f0e935162b9a128dc345839c"
  }, {
    "url": "vade-icon-dark.png",
    "revision": "235a6eaafcebaf511b30655986b50557"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "bc6aae524a6ec181cea6d257330c629a"
  }, {
    "url": "pwa-192x192.png",
    "revision": "da8e67dae79e54da00eec1fd8452601a"
  }, {
    "url": "pdf.worker.min.mjs",
    "revision": "8841af8d647d71fecca8f783e1e35f8b"
  }, {
    "url": "index.html",
    "revision": "37984410057f5b019f16f842fdfb9e4d"
  }, {
    "url": "icon.svg",
    "revision": "96f47408bd0f889ff9a7180cdab2139f"
  }, {
    "url": "favicon.ico",
    "revision": "be02d06d32706c3ac5efd9e47bbf08f2"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "924a61b03dce4fb74f7c7b00c7b0af72"
  }, {
    "url": "ocr/worker.min.js",
    "revision": "c868f1d219b4b1e7157f7cb504d33323"
  }, {
    "url": "ocr/core.wasm.js",
    "revision": "38af0fbe3cd931d59ecbd6faf9e8d3fa"
  }, {
    "url": "assets/viewSessionState-C06iGQN9.js",
    "revision": null
  }, {
    "url": "assets/vadeStorage-CoPRtmBB.js",
    "revision": null
  }, {
    "url": "assets/ui-vendor-K2zU6n0O.js",
    "revision": null
  }, {
    "url": "assets/topicEngine-DAtgVgqM.js",
    "revision": null
  }, {
    "url": "assets/tocTree-DaMbIWn4.js",
    "revision": null
  }, {
    "url": "assets/textTokenizer-BPlOB-ni.js",
    "revision": null
  }, {
    "url": "assets/syncProvider-D5JVkNv8.js",
    "revision": null
  }, {
    "url": "assets/studyNotesVault-Bni9OsN8.js",
    "revision": null
  }, {
    "url": "assets/speechPreferences-B_U_rZus.js",
    "revision": null
  }, {
    "url": "assets/smartClozeEngine-C_VgacT-.js",
    "revision": null
  }, {
    "url": "assets/settings-Bvk_2J9I.js",
    "revision": null
  }, {
    "url": "assets/searchIndexEngine-CcLhD19Y.js",
    "revision": null
  }, {
    "url": "assets/scrollLock-B1tlwRwt.js",
    "revision": null
  }, {
    "url": "assets/rolldown-runtime-DUjHZjTj.js",
    "revision": null
  }, {
    "url": "assets/reviewArchiveFilter-CyFdDtgP.js",
    "revision": null
  }, {
    "url": "assets/reflowWorkerClient-DSetzloL.js",
    "revision": null
  }, {
    "url": "assets/reflowWorker-CuC628l9.js",
    "revision": null
  }, {
    "url": "assets/readingRuler-Tsp9GGkl.js",
    "revision": null
  }, {
    "url": "assets/readerBookmarks-BPbOgesR.js",
    "revision": null
  }, {
    "url": "assets/react-vendor-CcqI_Y7g.js",
    "revision": null
  }, {
    "url": "assets/preload-helper-DdBB-4Xk.js",
    "revision": null
  }, {
    "url": "assets/portableStudy-Pl5jD7uN.js",
    "revision": null
  }, {
    "url": "assets/pdfjs-vendor-DEJtCejc.js",
    "revision": null
  }, {
    "url": "assets/pdfZoom-CyknO6e8.js",
    "revision": null
  }, {
    "url": "assets/pdfReaderEngine-C9WMvRVe.js",
    "revision": null
  }, {
    "url": "assets/pdfReaderEngine-BQOpENo2.js",
    "revision": null
  }, {
    "url": "assets/pdfRangeTransports-BDJpQuEa.js",
    "revision": null
  }, {
    "url": "assets/pdfEngineAdapter-ByyFc7zT.js",
    "revision": null
  }, {
    "url": "assets/pdfCoordinateTransform-BXLve01c.js",
    "revision": null
  }, {
    "url": "assets/pdfAnnotationWriter-BsL197aJ.js",
    "revision": null
  }, {
    "url": "assets/pacerCursorStore-bOc3LJra.js",
    "revision": null
  }, {
    "url": "assets/offlineOcr-DRx8iN-l.js",
    "revision": null
  }, {
    "url": "assets/ocrPreferences-BU46altU.js",
    "revision": null
  }, {
    "url": "assets/obsidianImporter-BrCT1ciN.js",
    "revision": null
  }, {
    "url": "assets/noteMediaCache-BithnDte.js",
    "revision": null
  }, {
    "url": "assets/noteMedia-B-tOWgfI.js",
    "revision": null
  }, {
    "url": "assets/noteAppearance-coCdkLAD.js",
    "revision": null
  }, {
    "url": "assets/nativeSafBridge-CYFsTNB2.js",
    "revision": null
  }, {
    "url": "assets/md3Theme-7sZioGoV.js",
    "revision": null
  }, {
    "url": "assets/markdownTableBuilder-B84PbLYD.js",
    "revision": null
  }, {
    "url": "assets/markdownEngine-De9NrvFr.js",
    "revision": null
  }, {
    "url": "assets/markdownEditActions-DGbvDAjx.js",
    "revision": null
  }, {
    "url": "assets/keyboardViewport-BY9gjyOJ.js",
    "revision": null
  }, {
    "url": "assets/jobResilience-CIrIH6pC.js",
    "revision": null
  }, {
    "url": "assets/intelligenceWorker-B88flPlh.js",
    "revision": null
  }, {
    "url": "assets/intelligenceClient-D_8oXaVB.js",
    "revision": null
  }, {
    "url": "assets/index-C6JiUEqm.js",
    "revision": null
  }, {
    "url": "assets/index-BsokFBuR.css",
    "revision": null
  }, {
    "url": "assets/inDocSearch-CES-DgFV.js",
    "revision": null
  }, {
    "url": "assets/hybridSpeechEngine-Bl2EbUfw.js",
    "revision": null
  }, {
    "url": "assets/highlightPalette-IzZdj5Ge.js",
    "revision": null
  }, {
    "url": "assets/globalSearch-CGG7m0cg.js",
    "revision": null
  }, {
    "url": "assets/glidingHighlightOverlay-BFSZ-59T.js",
    "revision": null
  }, {
    "url": "assets/focusManagement-BpgbQ_8x.js",
    "revision": null
  }, {
    "url": "assets/floatingWindowDrag-D2_ZykKi.js",
    "revision": null
  }, {
    "url": "assets/firstRunSetup-mlr1W-VM.js",
    "revision": null
  }, {
    "url": "assets/dist-Cgdejvvw.js",
    "revision": null
  }, {
    "url": "assets/displayTheme-BfLQPnI3.js",
    "revision": null
  }, {
    "url": "assets/crossTextbookLookup-DzsMmtVW.js",
    "revision": null
  }, {
    "url": "assets/clipboard-BQ15gG_f.js",
    "revision": null
  }, {
    "url": "assets/clinicalNotebook-B3HTNVw5.js",
    "revision": null
  }, {
    "url": "assets/chapterDistiller-BhGfp1zl.js",
    "revision": null
  }, {
    "url": "assets/cardImageCodec-j1jU9Wgr.js",
    "revision": null
  }, {
    "url": "assets/browser-CpGm-U8n.js",
    "revision": null
  }, {
    "url": "assets/bookMetadata-xNxWy9xN.js",
    "revision": null
  }, {
    "url": "assets/bionicReading-pRUaLfqL.js",
    "revision": null
  }, {
    "url": "assets/bidiText-BxHVju-m.js",
    "revision": null
  }, {
    "url": "assets/backupRestore-BwCT5Jgr.js",
    "revision": null
  }, {
    "url": "assets/backNavigation-o8Aj4fUS.js",
    "revision": null
  }, {
    "url": "assets/autoBackupScheduler-BhlNmL8Y.js",
    "revision": null
  }, {
    "url": "assets/annotationGeometry-DQvxwiAs.js",
    "revision": null
  }, {
    "url": "assets/ankiApkg-B4CT0oki.js",
    "revision": null
  }, {
    "url": "assets/__vite-browser-external_node_fs-Cn0JyDVB.js",
    "revision": null
  }, {
    "url": "assets/__vite-browser-external_module-Bt81HW11.js",
    "revision": null
  }, {
    "url": "assets/WorkspaceSheet-Bl46fpds.js",
    "revision": null
  }, {
    "url": "assets/WorkspacePreferencesDrawer-UviVdxy3.js",
    "revision": null
  }, {
    "url": "assets/UnifiedMarkdownEditor-CF3LO3GB.js",
    "revision": null
  }, {
    "url": "assets/UnifiedMarkdownEditor-BvRLSGGw.js",
    "revision": null
  }, {
    "url": "assets/TocEditorModal-GImuhIEF.js",
    "revision": null
  }, {
    "url": "assets/TableBuilderPopover-CuPrDXpE.js",
    "revision": null
  }, {
    "url": "assets/TableBuilderPopover-BSa04sNF.js",
    "revision": null
  }, {
    "url": "assets/StudyVaultDrawerSheet-C5imsfXl.js",
    "revision": null
  }, {
    "url": "assets/StudyNoteOverflowSheet-DNt3kJUm.js",
    "revision": null
  }, {
    "url": "assets/StudyNoteFocusReadModal-j3NfgeqK.js",
    "revision": null
  }, {
    "url": "assets/SourcePreview-eaLAiq2j.js",
    "revision": null
  }, {
    "url": "assets/SmartClozeComposerModal-CUSqoyRt.js",
    "revision": null
  }, {
    "url": "assets/SendToStudyNoteModal-i-uF3Gor.js",
    "revision": null
  }, {
    "url": "assets/ReviewView-BQKImXVI.js",
    "revision": null
  }, {
    "url": "assets/ReaderWordPacerDock-BjtY0efI.js",
    "revision": null
  }, {
    "url": "assets/ReaderVerticalScrollView-DEC554AL.js",
    "revision": null
  }, {
    "url": "assets/ReaderTopicDivider-BsN3xhTb.js",
    "revision": null
  }, {
    "url": "assets/ReaderToolsSheet-BDP8YAE1.js",
    "revision": null
  }, {
    "url": "assets/ReaderStudyNoteDrawer-Cnk6xwmw.js",
    "revision": null
  }, {
    "url": "assets/ReaderSpeechRuleModal-qGP7omq0.js",
    "revision": null
  }, {
    "url": "assets/ReaderReflowView-C_AbAMbk.js",
    "revision": null
  }, {
    "url": "assets/ReaderPdfWordGlowOverlay-p7pw1PqU.js",
    "revision": null
  }, {
    "url": "assets/ReaderCrossLookupDrawer-Coa1D35x.js",
    "revision": null
  }, {
    "url": "assets/ReaderBookmarksDrawer-DbW9yJwd.js",
    "revision": null
  }, {
    "url": "assets/ReaderAnnotationInspector-C2sdMIky.js",
    "revision": null
  }, {
    "url": "assets/PdfReaderView-rPB7d8Kc.js",
    "revision": null
  }, {
    "url": "assets/ObsidianImportModal-pqReavR0.js",
    "revision": null
  }, {
    "url": "assets/NotebookView-DprkUTax.js",
    "revision": null
  }, {
    "url": "assets/NoteStyledCanvas-hnvG3Kcv.js",
    "revision": null
  }, {
    "url": "assets/NoteAppearancePopover-W-yZnYuw.js",
    "revision": null
  }, {
    "url": "assets/NoteAppearancePopover-CVn6SiFG.js",
    "revision": null
  }, {
    "url": "assets/LibraryView-DWeWDoXS.js",
    "revision": null
  }, {
    "url": "assets/JobAlertModal-CAdYUJyU.js",
    "revision": null
  }, {
    "url": "assets/HighlightPickerModal-BRIYcSVX.js",
    "revision": null
  }, {
    "url": "assets/GlobalSearchModal-fzc-ewdS.js",
    "revision": null
  }, {
    "url": "assets/FirstRunSetupView-CWg_B3fK.js",
    "revision": null
  }, {
    "url": "assets/DeleteBookModal-BXdNKKqm.js",
    "revision": null
  }, {
    "url": "assets/CitationPeekPopover-Bu-TJUfr.js",
    "revision": null
  }, {
    "url": "assets/CalloutPickerPopover-DptmWpJY.js",
    "revision": null
  }, {
    "url": "assets/CalloutPickerPopover-BotFFlo4.js",
    "revision": null
  }, {
    "url": "assets/BookMetadataModal-Dg7r1lFq.js",
    "revision": null
  }, {
    "url": "assets/BookAbbreviationsModal-fdnebYUn.js",
    "revision": null
  }, {
    "url": "assets/BackupRestoreModal-B8V8xaQJ.js",
    "revision": null
  }, {
    "url": "ocr/eng.traineddata",
    "revision": "d9877f36a803d5fb12c5ae9db45b519b"
  }, {
    "url": "ocr/ara.traineddata",
    "revision": "b29183cfbeb2c4736009ed4b8aa62aa9"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "924a61b03dce4fb74f7c7b00c7b0af72"
  }, {
    "url": "favicon.ico",
    "revision": "be02d06d32706c3ac5efd9e47bbf08f2"
  }, {
    "url": "pdf.worker.min.mjs",
    "revision": "8841af8d647d71fecca8f783e1e35f8b"
  }, {
    "url": "pwa-192x192.png",
    "revision": "da8e67dae79e54da00eec1fd8452601a"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "bc6aae524a6ec181cea6d257330c629a"
  }, {
    "url": "vade-icon-dark.png",
    "revision": "235a6eaafcebaf511b30655986b50557"
  }, {
    "url": "vade-icon-light.png",
    "revision": "98ebc5e5f0e935162b9a128dc345839c"
  }, {
    "url": "manifest.webmanifest",
    "revision": "98842b775d16e39a06c0905a04871c4f"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));
  workbox.registerRoute(/\/assets\/(mathjaxRenderer|pdf-lib-vendor|mupdf-|sql-wasm-browser).*\.js$/i, new workbox.CacheFirst({
    "cacheName": "vade-lazy-chunks-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 12,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/\.wasm$/i, new workbox.CacheFirst({
    "cacheName": "mupdf-wasm-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 2,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.gstatic\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "gstatic-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 15,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
