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
    "revision": "b64fa15b7358d709e58bb0ed4ac6ba77"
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
    "url": "assets/vadeStorage-BNAdo1-z.js",
    "revision": null
  }, {
    "url": "assets/ui-vendor-CU-vZWD0.js",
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
    "url": "assets/studyNotesVault-Bql-qld5.js",
    "revision": null
  }, {
    "url": "assets/speechPreferences-CeEI-12M.js",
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
    "url": "assets/pdfReaderEngine-DKTBuGpa.js",
    "revision": null
  }, {
    "url": "assets/pdfReaderEngine-CJ8Ii5ma.js",
    "revision": null
  }, {
    "url": "assets/pdfEngineAdapter-BSzTTS3Z.js",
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
    "url": "assets/noteMediaCache-BMTaAhsP.js",
    "revision": null
  }, {
    "url": "assets/noteMedia-B-tOWgfI.js",
    "revision": null
  }, {
    "url": "assets/nativeSafBridge-Bjfj8uCk.js",
    "revision": null
  }, {
    "url": "assets/mupdf-vendor-CIqNcWkh.js",
    "revision": null
  }, {
    "url": "assets/mupdf-DhfgIMVD.js",
    "revision": null
  }, {
    "url": "assets/md3Theme-D7kaRmn1.js",
    "revision": null
  }, {
    "url": "assets/mathjaxRenderer-CQDq0i7K.js",
    "revision": null
  }, {
    "url": "assets/markdownEngine-DhflUb3a.js",
    "revision": null
  }, {
    "url": "assets/markdownEditActions-lVc3W1ym.js",
    "revision": null
  }, {
    "url": "assets/keyboardViewport-CYda2vE4.js",
    "revision": null
  }, {
    "url": "assets/intelligenceWorker-D7_GbEcf.js",
    "revision": null
  }, {
    "url": "assets/intelligenceClient-CSxI6yLz.js",
    "revision": null
  }, {
    "url": "assets/index-DQj-1zSb.js",
    "revision": null
  }, {
    "url": "assets/index-BBdgJycX.css",
    "revision": null
  }, {
    "url": "assets/hybridSpeechEngine-kn3IOL6r.js",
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
    "url": "assets/cardImageCodec-gYvoRnM-.js",
    "revision": null
  }, {
    "url": "assets/bookMetadata-xNxWy9xN.js",
    "revision": null
  }, {
    "url": "assets/bionicReading-C94dd4Cr.js",
    "revision": null
  }, {
    "url": "assets/backupRestore-DmLZiGAk.js",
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
    "url": "assets/WorkspacePreferencesDrawer-iKhr4SNY.js",
    "revision": null
  }, {
    "url": "assets/TocEditorModal-DvABcPes.js",
    "revision": null
  }, {
    "url": "assets/SmartClozeComposerModal-DTIt5nlY.js",
    "revision": null
  }, {
    "url": "assets/SendToStudyNoteModal-DXbog5Z6.js",
    "revision": null
  }, {
    "url": "assets/ReviewView-a_eM21bT.js",
    "revision": null
  }, {
    "url": "assets/ReaderWordPacerDock-CefB5xmF.js",
    "revision": null
  }, {
    "url": "assets/PdfReaderView-kwBXu57S.js",
    "revision": null
  }, {
    "url": "assets/NotebookView-BNmW2G77.js",
    "revision": null
  }, {
    "url": "assets/MarkdownFormatToolbar-C8QrKOw0.js",
    "revision": null
  }, {
    "url": "assets/LibraryView-CyVrh3iU.js",
    "revision": null
  }, {
    "url": "assets/JobAlertModal-BhHKsncv.js",
    "revision": null
  }, {
    "url": "assets/GlobalSearchModal-na7mg8Gu.js",
    "revision": null
  }, {
    "url": "assets/FirstRunSetupView-BpGxPBKZ.js",
    "revision": null
  }, {
    "url": "assets/DeleteBookModal-Bz0-_dPT.js",
    "revision": null
  }, {
    "url": "assets/BookMetadataModal-DXLDdnXR.js",
    "revision": null
  }, {
    "url": "assets/BookAbbreviationsModal-DIjw4zZz.js",
    "revision": null
  }, {
    "url": "assets/BackupRestoreModal-CojFBAYo.js",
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
