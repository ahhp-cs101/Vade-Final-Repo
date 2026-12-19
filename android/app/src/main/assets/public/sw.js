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
    "revision": "97749f24a87fa409c8f377d994f20f70"
  }, {
    "url": "vade-icon-dark.png",
    "revision": "92112f7cf64acf8401a446ed867d8405"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "4dcd5cf48a39117990aa62c62c3ff6d7"
  }, {
    "url": "pwa-192x192.png",
    "revision": "7cb7b3fd4a8ded8f49622c02e3adec29"
  }, {
    "url": "pdf.worker.min.mjs",
    "revision": "8841af8d647d71fecca8f783e1e35f8b"
  }, {
    "url": "index.html",
    "revision": "efef9e0c7e482be804fdc82184896079"
  }, {
    "url": "icon.svg",
    "revision": "96f47408bd0f889ff9a7180cdab2139f"
  }, {
    "url": "favicon.ico",
    "revision": "be02d06d32706c3ac5efd9e47bbf08f2"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "9c795a921f4f03b90c6c2afddd1f8b36"
  }, {
    "url": "assets/viewSessionState-DsGKOlOq.js",
    "revision": null
  }, {
    "url": "assets/vadeStorage-FG1-jLTk.js",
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
    "url": "assets/textTokenizer-DQeWFTh2.js",
    "revision": null
  }, {
    "url": "assets/sql-wasm-browser-DTrh1Kgz.js",
    "revision": null
  }, {
    "url": "assets/speechPreferences-Dslj1Po-.js",
    "revision": null
  }, {
    "url": "assets/smartClozeEngine-CDO7Cvkc.js",
    "revision": null
  }, {
    "url": "assets/searchIndexEngine-D-utRm3M.js",
    "revision": null
  }, {
    "url": "assets/rolldown-runtime-K-lb0aDH.js",
    "revision": null
  }, {
    "url": "assets/reviewArchiveFilter-CyFdDtgP.js",
    "revision": null
  }, {
    "url": "assets/readerBookmarks-BPbOgesR.js",
    "revision": null
  }, {
    "url": "assets/react-vendor-ro3GQ3kI.js",
    "revision": null
  }, {
    "url": "assets/pdfjs-vendor-gzU5ddK0.js",
    "revision": null
  }, {
    "url": "assets/pdfZoom-C-2mbTSC.js",
    "revision": null
  }, {
    "url": "assets/pdfReaderEngine-D8Gk6K1r.js",
    "revision": null
  }, {
    "url": "assets/pdfReaderEngine-CpRaLZlC.js",
    "revision": null
  }, {
    "url": "assets/pdfEngineAdapter-Ck22kQT7.js",
    "revision": null
  }, {
    "url": "assets/pdfCoordinateTransform-BXLve01c.js",
    "revision": null
  }, {
    "url": "assets/pdfAnnotationWriter-CW67T7IL.js",
    "revision": null
  }, {
    "url": "assets/pdf-lib-vendor-BzQFrZU3.js",
    "revision": null
  }, {
    "url": "assets/noteMediaCache-CN5VsQlu.js",
    "revision": null
  }, {
    "url": "assets/noteAppearance-BKzvHR6z.js",
    "revision": null
  }, {
    "url": "assets/nativeSafBridge-DP60U5oX.js",
    "revision": null
  }, {
    "url": "assets/mupdf-vendor-DVAWNxv9.js",
    "revision": null
  }, {
    "url": "assets/mupdf-eVfYNJ9-.js",
    "revision": null
  }, {
    "url": "assets/md3Theme-D3r8phKl.js",
    "revision": null
  }, {
    "url": "assets/mathjaxRenderer-zzfSFBVB.js",
    "revision": null
  }, {
    "url": "assets/markdownEngine-FNjnWpjq.js",
    "revision": null
  }, {
    "url": "assets/keyboardViewport-Ri9vU1MV.js",
    "revision": null
  }, {
    "url": "assets/intelligenceWorker-D7_GbEcf.js",
    "revision": null
  }, {
    "url": "assets/intelligenceClient-2qX6PoHV.js",
    "revision": null
  }, {
    "url": "assets/index-CCCfVsEz.css",
    "revision": null
  }, {
    "url": "assets/index-6VjfkbSH.js",
    "revision": null
  }, {
    "url": "assets/hybridSpeechEngine-BbOzkbKj.js",
    "revision": null
  }, {
    "url": "assets/focusManagement-cXZZFZDl.js",
    "revision": null
  }, {
    "url": "assets/firstRunSetup-mlr1W-VM.js",
    "revision": null
  }, {
    "url": "assets/ergonomicsPreferences-DpiRyrOt.js",
    "revision": null
  }, {
    "url": "assets/displayTheme-D3SycDr2.js",
    "revision": null
  }, {
    "url": "assets/clipboard-BQ15gG_f.js",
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
    "url": "assets/backupRestore-BvswIEi9.js",
    "revision": null
  }, {
    "url": "assets/backNavigation-BDNfg9x5.js",
    "revision": null
  }, {
    "url": "assets/annotationGeometry-DQvxwiAs.js",
    "revision": null
  }, {
    "url": "assets/ankiApkg-CLALBACb.js",
    "revision": null
  }, {
    "url": "assets/__vite-browser-external_node_fs-TkXtIFyE.js",
    "revision": null
  }, {
    "url": "assets/__vite-browser-external_module-C1zMziMP.js",
    "revision": null
  }, {
    "url": "assets/WorkspacePreferencesDrawer-CE_wE_ZK.js",
    "revision": null
  }, {
    "url": "assets/UnifiedMarkdownEditor-CdYYM4Ng.js",
    "revision": null
  }, {
    "url": "assets/TocEditorModal-KoOJGdVl.js",
    "revision": null
  }, {
    "url": "assets/SmartClozeComposerModal-5riHAAFr.js",
    "revision": null
  }, {
    "url": "assets/SendToStudyNoteModal-D-AhUM5f.js",
    "revision": null
  }, {
    "url": "assets/ReviewView-CdcB6-gQ.js",
    "revision": null
  }, {
    "url": "assets/ReaderWordPacerDock-Dq--CUob.js",
    "revision": null
  }, {
    "url": "assets/PdfReaderView-61A5Ydci.js",
    "revision": null
  }, {
    "url": "assets/NotebookView-hckphTG3.js",
    "revision": null
  }, {
    "url": "assets/NoteStyledCanvas-CkPvutin.js",
    "revision": null
  }, {
    "url": "assets/LibraryView-Dfn6psdQ.js",
    "revision": null
  }, {
    "url": "assets/JobAlertModal-Cyn-IPP1.js",
    "revision": null
  }, {
    "url": "assets/GlobalSearchModal-CfE-1GBt.js",
    "revision": null
  }, {
    "url": "assets/FirstRunSetupView-BDVo8aLo.js",
    "revision": null
  }, {
    "url": "assets/DeleteBookModal-C0kEdBFG.js",
    "revision": null
  }, {
    "url": "assets/BookMetadataModal-CMsQIJEG.js",
    "revision": null
  }, {
    "url": "assets/BookAbbreviationsModal-Bu9dLbh4.js",
    "revision": null
  }, {
    "url": "assets/BackupRestoreModal-wigVmuNr.js",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "9c795a921f4f03b90c6c2afddd1f8b36"
  }, {
    "url": "favicon.ico",
    "revision": "be02d06d32706c3ac5efd9e47bbf08f2"
  }, {
    "url": "pdf.worker.min.mjs",
    "revision": "8841af8d647d71fecca8f783e1e35f8b"
  }, {
    "url": "pwa-192x192.png",
    "revision": "7cb7b3fd4a8ded8f49622c02e3adec29"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "4dcd5cf48a39117990aa62c62c3ff6d7"
  }, {
    "url": "vade-icon-dark.png",
    "revision": "92112f7cf64acf8401a446ed867d8405"
  }, {
    "url": "vade-icon-light.png",
    "revision": "97749f24a87fa409c8f377d994f20f70"
  }, {
    "url": "manifest.webmanifest",
    "revision": "98842b775d16e39a06c0905a04871c4f"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));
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
