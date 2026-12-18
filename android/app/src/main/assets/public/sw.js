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
    "revision": "4361f5755db3fdf9a28797b22a50b979"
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
    "url": "assets/viewSessionState-GkL5r3Ks.js",
    "revision": null
  }, {
    "url": "assets/vadeStorage-B12e0yMj.js",
    "revision": null
  }, {
    "url": "assets/ui-vendor-BORrCYVD.js",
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
    "url": "assets/speechPreferences-Dslj1Po-.js",
    "revision": null
  }, {
    "url": "assets/smartClozeEngine-CDO7Cvkc.js",
    "revision": null
  }, {
    "url": "assets/searchIndexEngine-D-utRm3M.js",
    "revision": null
  }, {
    "url": "assets/rolldown-runtime-Dl_DZoUm.js",
    "revision": null
  }, {
    "url": "assets/reviewArchiveFilter-CyFdDtgP.js",
    "revision": null
  }, {
    "url": "assets/readerBookmarks-BPbOgesR.js",
    "revision": null
  }, {
    "url": "assets/react-vendor-BvdF64T4.js",
    "revision": null
  }, {
    "url": "assets/pdfjs-vendor-Buisi7Vc.js",
    "revision": null
  }, {
    "url": "assets/pdfZoom-C-2mbTSC.js",
    "revision": null
  }, {
    "url": "assets/pdfReaderEngine-vbEw0CKf.js",
    "revision": null
  }, {
    "url": "assets/pdfReaderEngine-D3Xl-nOy.js",
    "revision": null
  }, {
    "url": "assets/pdfEngineAdapter-CX7tdCDp.js",
    "revision": null
  }, {
    "url": "assets/pdfCoordinateTransform-BXLve01c.js",
    "revision": null
  }, {
    "url": "assets/pdfAnnotationWriter-DOPdg2if.js",
    "revision": null
  }, {
    "url": "assets/pdf-lib-vendor-BYltRrIp.js",
    "revision": null
  }, {
    "url": "assets/noteMediaCache-Bo0mJWo8.js",
    "revision": null
  }, {
    "url": "assets/noteAppearance-BKzvHR6z.js",
    "revision": null
  }, {
    "url": "assets/nativeSafBridge-DP60U5oX.js",
    "revision": null
  }, {
    "url": "assets/mupdf-vendor-CIqNcWkh.js",
    "revision": null
  }, {
    "url": "assets/mupdf-DhfgIMVD.js",
    "revision": null
  }, {
    "url": "assets/md3Theme-D3r8phKl.js",
    "revision": null
  }, {
    "url": "assets/mathjaxRenderer-CQDq0i7K.js",
    "revision": null
  }, {
    "url": "assets/markdownEngine-FNjnWpjq.js",
    "revision": null
  }, {
    "url": "assets/keyboardViewport-B-WE2gX0.js",
    "revision": null
  }, {
    "url": "assets/intelligenceWorker-D7_GbEcf.js",
    "revision": null
  }, {
    "url": "assets/intelligenceClient-DvV1N3-8.js",
    "revision": null
  }, {
    "url": "assets/index-Cvi26U1v.js",
    "revision": null
  }, {
    "url": "assets/index-C1v0L3zr.css",
    "revision": null
  }, {
    "url": "assets/hybridSpeechEngine-Booy79pc.js",
    "revision": null
  }, {
    "url": "assets/focusManagement-B0KNGr8P.js",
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
    "url": "assets/bookMetadata-xNxWy9xN.js",
    "revision": null
  }, {
    "url": "assets/bionicReading-CUrE7Ndt.js",
    "revision": null
  }, {
    "url": "assets/backupRestore-B1k4H9Ud.js",
    "revision": null
  }, {
    "url": "assets/backNavigation-d9TV-cVo.js",
    "revision": null
  }, {
    "url": "assets/annotationGeometry-DQvxwiAs.js",
    "revision": null
  }, {
    "url": "assets/__vite-browser-external_node_fs-DcJpXVlF.js",
    "revision": null
  }, {
    "url": "assets/__vite-browser-external_module-CvMe3aQy.js",
    "revision": null
  }, {
    "url": "assets/WorkspacePreferencesDrawer-ndxZP2bo.js",
    "revision": null
  }, {
    "url": "assets/UnifiedMarkdownEditor-CD6B0uJe.js",
    "revision": null
  }, {
    "url": "assets/TocEditorModal-B5JZVyvn.js",
    "revision": null
  }, {
    "url": "assets/SmartClozeComposerModal-55isPATi.js",
    "revision": null
  }, {
    "url": "assets/SendToStudyNoteModal-CE-IDJ3Z.js",
    "revision": null
  }, {
    "url": "assets/ReviewView-CKt25Km3.js",
    "revision": null
  }, {
    "url": "assets/ReaderWordPacerDock-CoxcEhfL.js",
    "revision": null
  }, {
    "url": "assets/PdfReaderView-Dfij06cT.js",
    "revision": null
  }, {
    "url": "assets/NotebookView-plMDYQ3B.js",
    "revision": null
  }, {
    "url": "assets/NoteStyledCanvas-BP7Oi5XX.js",
    "revision": null
  }, {
    "url": "assets/LibraryView-l1p7tnG3.js",
    "revision": null
  }, {
    "url": "assets/JobAlertModal-B1ACdgCg.js",
    "revision": null
  }, {
    "url": "assets/GlobalSearchModal-Dby1VtCI.js",
    "revision": null
  }, {
    "url": "assets/FirstRunSetupView-r0ZYnOJc.js",
    "revision": null
  }, {
    "url": "assets/DeleteBookModal-CHrXpjjE.js",
    "revision": null
  }, {
    "url": "assets/BookMetadataModal-BaJ3cSGm.js",
    "revision": null
  }, {
    "url": "assets/BookAbbreviationsModal-G8PD3rcF.js",
    "revision": null
  }, {
    "url": "assets/BackupRestoreModal-8SwCSIdN.js",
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
