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
    "revision": "c25fe6a6d93bd8cc7385e37c215e1804"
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
    "url": "assets/viewSessionState-BmLZvI14.js",
    "revision": null
  }, {
    "url": "assets/vadeStorage-DIbX2fm5.js",
    "revision": null
  }, {
    "url": "assets/vadeStorage-B7w5mEag.js",
    "revision": null
  }, {
    "url": "assets/ui-vendor-DPYKh7Xa.js",
    "revision": null
  }, {
    "url": "assets/topicEngine-DIRFw2Kj.js",
    "revision": null
  }, {
    "url": "assets/tocTree-DaMbIWn4.js",
    "revision": null
  }, {
    "url": "assets/textTokenizer-DQeWFTh2.js",
    "revision": null
  }, {
    "url": "assets/sql-wasm-browser-BhoVzcAV.js",
    "revision": null
  }, {
    "url": "assets/speechPreferences-Dslj1Po-.js",
    "revision": null
  }, {
    "url": "assets/smartClozeEngine-CElHnSHH.js",
    "revision": null
  }, {
    "url": "assets/searchIndexEngine-IlfJGrUn.js",
    "revision": null
  }, {
    "url": "assets/rolldown-runtime-BrVfq_k5.js",
    "revision": null
  }, {
    "url": "assets/reviewArchiveFilter-CyFdDtgP.js",
    "revision": null
  }, {
    "url": "assets/readerBookmarks-BPbOgesR.js",
    "revision": null
  }, {
    "url": "assets/react-vendor-COsxnt6g.js",
    "revision": null
  }, {
    "url": "assets/pdfjs-vendor-CsKeoBir.js",
    "revision": null
  }, {
    "url": "assets/pdfZoom-C-2mbTSC.js",
    "revision": null
  }, {
    "url": "assets/pdfReaderEngine-Dz8v7phb.js",
    "revision": null
  }, {
    "url": "assets/pdfReaderEngine-CEL3v3je.js",
    "revision": null
  }, {
    "url": "assets/pdfEngineAdapter-DJNjaeyL.js",
    "revision": null
  }, {
    "url": "assets/pdfCoordinateTransform-BXLve01c.js",
    "revision": null
  }, {
    "url": "assets/pdfAnnotationWriter-DNWv9l5T.js",
    "revision": null
  }, {
    "url": "assets/pdf-lib-vendor-DYX3Lq_6.js",
    "revision": null
  }, {
    "url": "assets/noteMediaCache-Bl_dABhh.js",
    "revision": null
  }, {
    "url": "assets/noteMedia-BWpIB6V1.js",
    "revision": null
  }, {
    "url": "assets/noteAppearance-BKzvHR6z.js",
    "revision": null
  }, {
    "url": "assets/nativeSafBridge-Dl0HYRmn.js",
    "revision": null
  }, {
    "url": "assets/mupdf-vendor-WvsQ7BLI.js",
    "revision": null
  }, {
    "url": "assets/mupdf-A7Mp8fAg.js",
    "revision": null
  }, {
    "url": "assets/md3Theme-DnzB0_8q.js",
    "revision": null
  }, {
    "url": "assets/markdownEngine-B0-NTBPW.js",
    "revision": null
  }, {
    "url": "assets/keyboardViewport-CVV1E6SV.js",
    "revision": null
  }, {
    "url": "assets/intelligenceWorker-D7_GbEcf.js",
    "revision": null
  }, {
    "url": "assets/intelligenceClient-DVwftM88.js",
    "revision": null
  }, {
    "url": "assets/index-SoinyLKK.js",
    "revision": null
  }, {
    "url": "assets/index-BTFKjxGp.css",
    "revision": null
  }, {
    "url": "assets/hybridSpeechEngine-CEg6b_sQ.js",
    "revision": null
  }, {
    "url": "assets/focusManagement-BQGcH1o-.js",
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
    "url": "assets/browser-BHTyx8Ig.js",
    "revision": null
  }, {
    "url": "assets/bookMetadata-xNxWy9xN.js",
    "revision": null
  }, {
    "url": "assets/bionicReading-CUrE7Ndt.js",
    "revision": null
  }, {
    "url": "assets/backupRestore-DsVy6L7G.js",
    "revision": null
  }, {
    "url": "assets/backNavigation-Bpl0gV_T.js",
    "revision": null
  }, {
    "url": "assets/annotationGeometry-Bb0hvoWf.js",
    "revision": null
  }, {
    "url": "assets/ankiPackage-DKXlqNxs.js",
    "revision": null
  }, {
    "url": "assets/__vite-browser-external_node_path-D5AhKv64.js",
    "revision": null
  }, {
    "url": "assets/__vite-browser-external_node_fs-DLWqWtXB.js",
    "revision": null
  }, {
    "url": "assets/__vite-browser-external_module-z6iJ9uJB.js",
    "revision": null
  }, {
    "url": "assets/WorkspacePreferencesDrawer-Cd5P5_a3.js",
    "revision": null
  }, {
    "url": "assets/UnifiedMarkdownEditor-A_0TD08o.js",
    "revision": null
  }, {
    "url": "assets/TocEditorModal-BRYpgiC-.js",
    "revision": null
  }, {
    "url": "assets/SmartClozeComposerModal-zotU0pTX.js",
    "revision": null
  }, {
    "url": "assets/SendToStudyNoteModal-DWK32_lR.js",
    "revision": null
  }, {
    "url": "assets/ReviewView-BZIqCywJ.js",
    "revision": null
  }, {
    "url": "assets/ReaderWordPacerDock-BYq8nc_d.js",
    "revision": null
  }, {
    "url": "assets/PdfReaderView-GpI5E1w8.js",
    "revision": null
  }, {
    "url": "assets/NotebookView-C8QvpcXZ.js",
    "revision": null
  }, {
    "url": "assets/NoteStyledCanvas-Bx_QCxNM.js",
    "revision": null
  }, {
    "url": "assets/LibraryView-CgZTocGS.js",
    "revision": null
  }, {
    "url": "assets/JobAlertModal-C2h6le3K.js",
    "revision": null
  }, {
    "url": "assets/GlobalSearchModal-9zHtUlOL.js",
    "revision": null
  }, {
    "url": "assets/FirstRunSetupView-BIHYw74N.js",
    "revision": null
  }, {
    "url": "assets/DeleteBookModal-DdHkQSjL.js",
    "revision": null
  }, {
    "url": "assets/BookMetadataModal-DQl30NC8.js",
    "revision": null
  }, {
    "url": "assets/BookAbbreviationsModal-CVfRg-Wr.js",
    "revision": null
  }, {
    "url": "assets/BackupRestoreModal-BuOv4b8g.js",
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
  workbox.registerRoute(/\/assets\/(?:mathjaxRenderer|sqljs)-.*\.js$/i, new workbox.CacheFirst({
    "cacheName": "vade-lazy-engines-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 6,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/\.wasm$/i, new workbox.CacheFirst({
    "cacheName": "mupdf-wasm-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 4,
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
