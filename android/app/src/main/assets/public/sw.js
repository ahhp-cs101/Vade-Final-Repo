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
    "revision": "d593df9e37e3b3781a0cdef4b4c68cdd"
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
    "url": "assets/viewSessionState-C8nvEEbt.js",
    "revision": null
  }, {
    "url": "assets/vadeStorage-CnaYRhkI.js",
    "revision": null
  }, {
    "url": "assets/ui-vendor-Dxhmcmey.js",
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
    "url": "assets/studyNotesVault-Gi8C-nPP.js",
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
    "url": "assets/pdfReaderEngine-DpZ6ubWX.js",
    "revision": null
  }, {
    "url": "assets/pdfReaderEngine-DGLYP5tT.js",
    "revision": null
  }, {
    "url": "assets/pdfEngineAdapter-SdfwzSLZ.js",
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
    "url": "assets/noteMediaCache-BflrEi3y.js",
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
    "url": "assets/markdownEngine-rw9ThFAq.js",
    "revision": null
  }, {
    "url": "assets/markdownEditActions-TisLPC8g.js",
    "revision": null
  }, {
    "url": "assets/keyboardViewport-CYda2vE4.js",
    "revision": null
  }, {
    "url": "assets/intelligenceWorker-D4lFOVYf.js",
    "revision": null
  }, {
    "url": "assets/intelligenceClient-Bw8rFtms.js",
    "revision": null
  }, {
    "url": "assets/index-D_X_rRdX.js",
    "revision": null
  }, {
    "url": "assets/index-CFB81hWM.css",
    "revision": null
  }, {
    "url": "assets/hybridSpeechEngine-CqTqvL5o.js",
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
    "url": "assets/clinicalNotebook-DZkoOF2j.js",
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
    "url": "assets/WorkspacePreferencesDrawer-Betyy4Gv.js",
    "revision": null
  }, {
    "url": "assets/TocEditorModal-D2LO74KR.js",
    "revision": null
  }, {
    "url": "assets/SmartClozeComposerModal-qAX4F1cx.js",
    "revision": null
  }, {
    "url": "assets/SendToStudyNoteModal-mxzkrBNm.js",
    "revision": null
  }, {
    "url": "assets/ReviewView-D_REeSUo.js",
    "revision": null
  }, {
    "url": "assets/ReaderWordPacerDock-DB6khXXa.js",
    "revision": null
  }, {
    "url": "assets/PdfReaderView-DcZzpR1h.js",
    "revision": null
  }, {
    "url": "assets/NotebookView-I1F89Y6O.js",
    "revision": null
  }, {
    "url": "assets/MarkdownFormatToolbar-DtNItohT.js",
    "revision": null
  }, {
    "url": "assets/LibraryView-Cx6cZcWw.js",
    "revision": null
  }, {
    "url": "assets/JobAlertModal-QoxcNitO.js",
    "revision": null
  }, {
    "url": "assets/GlobalSearchModal-CSwOHxMp.js",
    "revision": null
  }, {
    "url": "assets/FirstRunSetupView-0Zqp5JHV.js",
    "revision": null
  }, {
    "url": "assets/DeleteBookModal-DxrSnWw2.js",
    "revision": null
  }, {
    "url": "assets/BookMetadataModal-X-pnfMdw.js",
    "revision": null
  }, {
    "url": "assets/BookAbbreviationsModal-ChbyHcOr.js",
    "revision": null
  }, {
    "url": "assets/BackupRestoreModal-DQp66mVw.js",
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
