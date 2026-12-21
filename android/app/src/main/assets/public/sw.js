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
    "revision": "44e76cbef387b4622334c2569ca3a42f"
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
    "url": "assets/viewSessionState-PrX9xi4f.js",
    "revision": null
  }, {
    "url": "assets/vadeStorage-D3_Y9yDh.js",
    "revision": null
  }, {
    "url": "assets/ui-vendor-S7WlESxh.js",
    "revision": null
  }, {
    "url": "assets/topicEngine-BnDk3IgS.js",
    "revision": null
  }, {
    "url": "assets/tocTree-DaMbIWn4.js",
    "revision": null
  }, {
    "url": "assets/textTokenizer-CqsGLZhi.js",
    "revision": null
  }, {
    "url": "assets/studyNotesVault-DYC81Lt0.js",
    "revision": null
  }, {
    "url": "assets/studyNoteWorkflow-DOHT25JM.js",
    "revision": null
  }, {
    "url": "assets/speechPreferences-Dslj1Po-.js",
    "revision": null
  }, {
    "url": "assets/smartClozeEngine-BScvBle7.js",
    "revision": null
  }, {
    "url": "assets/searchIndexEngine-DLcF6byw.js",
    "revision": null
  }, {
    "url": "assets/scrollLock-CBYFY5sg.js",
    "revision": null
  }, {
    "url": "assets/rolldown-runtime-K-lb0aDH.js",
    "revision": null
  }, {
    "url": "assets/reviewArchiveFilter-CyFdDtgP.js",
    "revision": null
  }, {
    "url": "assets/reflowWorkerClient-fAkm1wGM.js",
    "revision": null
  }, {
    "url": "assets/reflowWorker-CZOLUNwP.js",
    "revision": null
  }, {
    "url": "assets/readingRuler-BSZgKeO7.js",
    "revision": null
  }, {
    "url": "assets/readerBookmarks-BPbOgesR.js",
    "revision": null
  }, {
    "url": "assets/react-vendor-ro3GQ3kI.js",
    "revision": null
  }, {
    "url": "assets/preload-helper-DdBB-4Xk.js",
    "revision": null
  }, {
    "url": "assets/pdfjs-vendor-DtXud4AK.js",
    "revision": null
  }, {
    "url": "assets/pdfZoom-CyknO6e8.js",
    "revision": null
  }, {
    "url": "assets/pdfReaderEngine-G39dIy_P.js",
    "revision": null
  }, {
    "url": "assets/pdfReaderEngine-D8uOnt5_.js",
    "revision": null
  }, {
    "url": "assets/pdfEngineAdapter-jIAe3-Mi.js",
    "revision": null
  }, {
    "url": "assets/pdfCoordinateTransform-BXLve01c.js",
    "revision": null
  }, {
    "url": "assets/pdfAnnotationWriter-CW67T7IL.js",
    "revision": null
  }, {
    "url": "assets/pacerCursorStore-CyRnBvDn.js",
    "revision": null
  }, {
    "url": "assets/obsidianImporter-Du1iRbeA.js",
    "revision": null
  }, {
    "url": "assets/noteMediaCache-C72_aKrE.js",
    "revision": null
  }, {
    "url": "assets/noteMedia-B-tOWgfI.js",
    "revision": null
  }, {
    "url": "assets/noteAppearance-BKzvHR6z.js",
    "revision": null
  }, {
    "url": "assets/nativeSafBridge-ppJWPGuJ.js",
    "revision": null
  }, {
    "url": "assets/md3Theme-CTdy892A.js",
    "revision": null
  }, {
    "url": "assets/markdownTableBuilder-B84PbLYD.js",
    "revision": null
  }, {
    "url": "assets/markdownEngine-De9NrvFr.js",
    "revision": null
  }, {
    "url": "assets/keyboardViewport-Ri9vU1MV.js",
    "revision": null
  }, {
    "url": "assets/intelligenceWorker-BsGlHEXj.js",
    "revision": null
  }, {
    "url": "assets/intelligenceClient-Cgx_jHAo.js",
    "revision": null
  }, {
    "url": "assets/index-nSvMopGp.css",
    "revision": null
  }, {
    "url": "assets/index-D0goAWvB.js",
    "revision": null
  }, {
    "url": "assets/hybridSpeechEngine-CJybKSdl.js",
    "revision": null
  }, {
    "url": "assets/highlightPalette-IzZdj5Ge.js",
    "revision": null
  }, {
    "url": "assets/glidingHighlightOverlay-CwNOFIpN.js",
    "revision": null
  }, {
    "url": "assets/focusManagement-cXZZFZDl.js",
    "revision": null
  }, {
    "url": "assets/floatingWindowDrag-tFEmfJ4A.js",
    "revision": null
  }, {
    "url": "assets/firstRunSetup-mlr1W-VM.js",
    "revision": null
  }, {
    "url": "assets/ergonomicsPreferences-DpiRyrOt.js",
    "revision": null
  }, {
    "url": "assets/dist-Cgdejvvw.js",
    "revision": null
  }, {
    "url": "assets/displayTheme-D3SycDr2.js",
    "revision": null
  }, {
    "url": "assets/crossTextbookLookup-JkoE8SVn.js",
    "revision": null
  }, {
    "url": "assets/clipboard-BQ15gG_f.js",
    "revision": null
  }, {
    "url": "assets/clinicalNotebook-DxPe0Xj1.js",
    "revision": null
  }, {
    "url": "assets/chapterDistiller-Dqe2NlR3.js",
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
    "url": "assets/bionicReading-CUrE7Ndt.js",
    "revision": null
  }, {
    "url": "assets/bidiText-BX-HKPo9.js",
    "revision": null
  }, {
    "url": "assets/backupRestore-CWQfAIf0.js",
    "revision": null
  }, {
    "url": "assets/backNavigation-CNxDADMC.js",
    "revision": null
  }, {
    "url": "assets/annotationGeometry-DQvxwiAs.js",
    "revision": null
  }, {
    "url": "assets/ankiApkg-DsEiVYDu.js",
    "revision": null
  }, {
    "url": "assets/__vite-browser-external_node_fs-TkXtIFyE.js",
    "revision": null
  }, {
    "url": "assets/__vite-browser-external_module-C1zMziMP.js",
    "revision": null
  }, {
    "url": "assets/WorkspacePreferencesDrawer-BW0_Q2GJ.js",
    "revision": null
  }, {
    "url": "assets/UnifiedMarkdownEditor-D9kwJIzp.js",
    "revision": null
  }, {
    "url": "assets/UnifiedMarkdownEditor-B5rr-N3u.js",
    "revision": null
  }, {
    "url": "assets/TocEditorModal-B0e2F2oX.js",
    "revision": null
  }, {
    "url": "assets/TableBuilderPopover-CR7MD7Rt.js",
    "revision": null
  }, {
    "url": "assets/TableBuilderPopover-3uRsSP1J.js",
    "revision": null
  }, {
    "url": "assets/StudyVaultDrawerSheet-CwIJIzyE.js",
    "revision": null
  }, {
    "url": "assets/StudyNoteOverflowSheet-BYX_iHRU.js",
    "revision": null
  }, {
    "url": "assets/StudyNoteFocusReadModal-BM6RU46J.js",
    "revision": null
  }, {
    "url": "assets/SmartClozeComposerModal-CpB1fyiG.js",
    "revision": null
  }, {
    "url": "assets/SendToStudyNoteModal-D6tt21Fk.js",
    "revision": null
  }, {
    "url": "assets/ReviewView-DEW3ra48.js",
    "revision": null
  }, {
    "url": "assets/ReaderWordPacerDock-DqoJhQ4t.js",
    "revision": null
  }, {
    "url": "assets/ReaderVerticalScrollView-DtfrSqGE.js",
    "revision": null
  }, {
    "url": "assets/ReaderTopicDivider-Bfa5lQVt.js",
    "revision": null
  }, {
    "url": "assets/ReaderToolsSheet-DylbrhnE.js",
    "revision": null
  }, {
    "url": "assets/ReaderStudyNoteDrawer-VXy5OOZK.js",
    "revision": null
  }, {
    "url": "assets/ReaderSpeechRuleModal-O_DpBLcq.js",
    "revision": null
  }, {
    "url": "assets/ReaderReflowView-DdN5Ztm8.js",
    "revision": null
  }, {
    "url": "assets/ReaderPdfWordGlowOverlay-73xp-X5b.js",
    "revision": null
  }, {
    "url": "assets/ReaderCrossLookupDrawer-DgbYrfI0.js",
    "revision": null
  }, {
    "url": "assets/ReaderBookmarksDrawer-D5yfhEN5.js",
    "revision": null
  }, {
    "url": "assets/ReaderAnnotationInspector-DN9rGwPA.js",
    "revision": null
  }, {
    "url": "assets/PdfReaderView-BY69K0Zi.js",
    "revision": null
  }, {
    "url": "assets/ObsidianImportModal-BchnZGAW.js",
    "revision": null
  }, {
    "url": "assets/NotebookView-BzQafWTl.js",
    "revision": null
  }, {
    "url": "assets/NoteStyledCanvas-7bpUVWL4.js",
    "revision": null
  }, {
    "url": "assets/NoteAppearancePopover-CTu6ZGg3.js",
    "revision": null
  }, {
    "url": "assets/NoteAppearancePopover-0x3IiTrM.js",
    "revision": null
  }, {
    "url": "assets/LibraryView-ByGR1l8_.js",
    "revision": null
  }, {
    "url": "assets/JobAlertModal-B59_ApvG.js",
    "revision": null
  }, {
    "url": "assets/HighlightPickerModal-5gzGtnXk.js",
    "revision": null
  }, {
    "url": "assets/GlobalSearchModal-DZa30Mpl.js",
    "revision": null
  }, {
    "url": "assets/FirstRunSetupView-BdJrD32F.js",
    "revision": null
  }, {
    "url": "assets/DeleteBookModal-DIHAGdMl.js",
    "revision": null
  }, {
    "url": "assets/CitationPeekPopover-BT9cH9NS.js",
    "revision": null
  }, {
    "url": "assets/CalloutPickerPopover-Dw1wWkFJ.js",
    "revision": null
  }, {
    "url": "assets/CalloutPickerPopover-DE1wsdAH.js",
    "revision": null
  }, {
    "url": "assets/BookMetadataModal-YHNBIYQw.js",
    "revision": null
  }, {
    "url": "assets/BookAbbreviationsModal-Cwf-ZBYP.js",
    "revision": null
  }, {
    "url": "assets/BackupRestoreModal-CRbjsp8O.js",
    "revision": null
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
