import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import {gunzipSync} from 'node:zlib';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

// Keep OCR completely same-origin, including the worker's dynamic imports.
const ocrFiles = new Map([
  ['worker.min.js','tesseract.js/dist/worker.min.js'],
  ['core.wasm.js','tesseract.js-core/tesseract-core-lstm.wasm.js'],
  ...['ara','eng'].map((lang):[string,string] => [`${lang}.traineddata`,`@tesseract.js-data/${lang}/4.0.0_best_int/${lang}.traineddata.gz`]),
].map(([name,file]):[string,string]=>[name,path.resolve(import.meta.dirname,'node_modules',file)]));
// Android's asset packager expands .gz and strips its suffix. Use identical
// model bytes and paths for Vite dev, service-worker cache and Capacitor.
function ocrAsset(file:string) {
  const bytes=fs.readFileSync(file);
  return file.endsWith('.gz') ? gunzipSync(bytes) : bytes;
}

export default defineConfig(() => {
  const mathjaxPkgPath = path.resolve(
    import.meta.dirname,
    'node_modules/mathjax-full/package.json'
  );
  let mathjaxVersion = '3.2.1';
  try {
    if (fs.existsSync(mathjaxPkgPath)) {
      const parsed = JSON.parse(fs.readFileSync(mathjaxPkgPath, 'utf8')) as { version?: string };
      if (parsed.version) mathjaxVersion = parsed.version;
    }
  } catch {
    // Fallback to installed mathjax-full major/minor/patch version
  }

  return {
    define: {
      PACKAGE_VERSION: JSON.stringify(mathjaxVersion),
    },
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'vade-offline-ocr',
        configureServer(server) {
          server.middlewares.use('/ocr', (req,res,next) => {
            const name=req.url?.slice(1).split('?')[0] ?? '';
            const file=ocrFiles.get(name);
            if (!file) return next();
            res.setHeader('Content-Type',name.endsWith('.js')?'application/javascript':'application/octet-stream');
            res.end(ocrAsset(file));
          });
        },
        generateBundle() {
          for (const [name,file] of ocrFiles) this.emitFile({type:'asset',fileName:`ocr/${name}`,source:ocrAsset(file)});
        },
      },
      VitePWA({
        registerType: 'autoUpdate',
        // Managed selectively in index.html so Capacitor Android APKs never register a stale Service Worker
        injectRegister: null,
        includeAssets: ['vade-icon-light.png', 'vade-icon-dark.png', 'favicon.ico', 'apple-touch-icon.png', 'pwa-192x192.png', 'pwa-maskable-512x512.png', 'pdf.worker.min.mjs'],
        manifest: {
          id: '/',
          name: 'Vade — Clinical Textbook Reading & Recall',
          short_name: 'Vade',
          description: 'Calm, offline-first medical textbook discovery, native PDF annotation, and spaced active-recall companion for Anesthesia and Critical Care.',
          theme_color: '#1E4D45',
          background_color: '#0B0E11',
          display: 'standalone',
          orientation: 'portrait-primary',
          start_url: '/',
          scope: '/',
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/vade-icon-dark.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,mjs,css,html,ico,png,svg,woff,woff2}', 'ocr/*.traineddata'],
          globIgnores: [
            'assets/aistudio/**',
            'assets/mathjaxRenderer-*.js',
            'assets/pdf-lib-vendor-*.js',
            'assets/mupdf-*.js',
            'assets/sql-wasm-browser-*.js',
            'assets/mupdf-wasm-*.wasm',
          ],
          maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
          runtimeCaching: [
            {
              urlPattern: /\/assets\/(mathjaxRenderer|pdf-lib-vendor|mupdf-|sql-wasm-browser).*\.js$/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'vade-lazy-chunks-cache',
                expiration: {
                  maxEntries: 12,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /\.wasm$/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'mupdf-wasm-cache',
                expiration: {
                  maxEntries: 2,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 15,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: false,
        },
      }),
      // Serve and bundle MuPDF's WASM binary cleanly at /mupdf-wasm.wasm for web PWA + Capacitor Android
      {
        name: 'vade-mupdf-wasm-asset',
        configureServer(server) {
          server.middlewares.use('/mupdf-wasm.wasm', (_req, res, next) => {
            const wasmPath = path.resolve(
              import.meta.dirname,
              'node_modules/mupdf/dist/mupdf-wasm.wasm'
            );
            if (!fs.existsSync(wasmPath)) {
              next();
              return;
            }
            res.setHeader('Content-Type', 'application/wasm');
            res.setHeader('Cache-Control', 'public, max-age=86400');
            fs.createReadStream(wasmPath).pipe(res);
          });
        },
        closeBundle(error?: Error): void {
          if (error) return;
          const rootDir = import.meta.dirname;
          const wasmSrc = path.resolve(rootDir, 'node_modules/mupdf/dist/mupdf-wasm.wasm');
          const distDir = path.resolve(rootDir, 'dist');
          if (fs.existsSync(wasmSrc) && fs.existsSync(distDir)) {
            fs.copyFileSync(wasmSrc, path.resolve(distDir, 'mupdf-wasm.wasm'));
            // Remove duplicate hashed WASM copy emitted by Vite since locateFile always serves /mupdf-wasm.wasm
            const assetsDir = path.resolve(distDir, 'assets');
            if (fs.existsSync(assetsDir)) {
              for (const entry of fs.readdirSync(assetsDir)) {
                if (/^mupdf-wasm-.*\.wasm$/i.test(entry)) {
                  fs.rmSync(path.resolve(assetsDir, entry), { force: true });
                }
              }
            }
          }
          const sqlWasmSrc = path.resolve(rootDir, 'node_modules/sql.js/dist/sql-wasm.wasm');
          if (fs.existsSync(sqlWasmSrc) && fs.existsSync(distDir)) {
            fs.copyFileSync(sqlWasmSrc, path.resolve(distDir, 'sql-wasm.wasm'));
          }
        },
      },
      // Serve sql.js WASM cleanly during dev for offline Anki .apkg import/export
      {
        name: 'vade-sql-wasm-asset',
        configureServer(server) {
          server.middlewares.use('/sql-wasm.wasm', (_req, res, next) => {
            const wasmPath = path.resolve(
              import.meta.dirname,
              'node_modules/sql.js/dist/sql-wasm.wasm'
            );
            if (!fs.existsSync(wasmPath)) {
              next();
              return;
            }
            res.setHeader('Content-Type', 'application/wasm');
            res.setHeader('Cache-Control', 'public, max-age=86400');
            fs.createReadStream(wasmPath).pipe(res);
          });
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const rootDir = import.meta.dirname;
          const distDir = path.resolve(rootDir, 'dist');
          const srcAssets = path.resolve(rootDir, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
          // Strip dev/attachment assets from production dist and Android APK bundles
          const distAiStudio = path.resolve(distDir, 'assets/aistudio');
          if (fs.existsSync(distAiStudio)) {
            fs.rmSync(distAiStudio, {recursive: true, force: true});
          }
        },
      },
    ],
    optimizeDeps: {
      entries: ['index.html'],
      exclude: ['mupdf'],
    },
    build: {
      target: ['es2022', 'chrome91', 'safari15'],
      rolldownOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('preload-helper')) return 'preload-helper';
            if (!id.includes('node_modules')) return undefined;
            if (id.includes('/node_modules/pdfjs-dist/')) return 'pdfjs-vendor';
            if (id.includes('/node_modules/pdf-lib/') || id.includes('/node_modules/@pdf-lib/')) {
              return 'pdf-lib-vendor';
            }
            if (id.includes('/react/') || id.includes('/react-dom/') || id.includes('/scheduler/')) {
              return 'react-vendor';
            }
            if (id.includes('/node_modules/lucide-react/') || id.includes('/node_modules/motion/')) {
              return 'ui-vendor';
            }
            return undefined;
          },
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch:
        process.env.DISABLE_HMR === 'true'
          ? null
          : {
              ignored: ['**/android/**', '**/dist/**', '**/.aistudio/**'],
            },
    },
  };
});
