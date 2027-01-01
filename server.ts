import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import { createServer as createHttpServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const NEURAL_TTS_VOICES = new Set(['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr']);

// Audio generation requires v1beta + aistudio-build header per @google/genai SDK contract
const audioAi = process.env.GEMINI_API_KEY?.trim()
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY.trim(),
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

function parseCliArg(flag: string): string | undefined {
  const argv = process.argv.slice(2);
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === flag && argv[i + 1]) return argv[i + 1];
    if (argv[i].startsWith(`${flag}=`)) return argv[i].slice(flag.length + 1);
  }
  return undefined;
}

const cliPort = Number(parseCliArg('--port'));
const envPort = Number(process.env.PORT);
const isProd = process.env.NODE_ENV === 'production';
// Always default dev server to port 3000 (avoiding Cloud Run nginx PORT=8080 collision)
const PORT =
  Number.isFinite(cliPort) && cliPort > 0
    ? cliPort
    : isProd && Number.isFinite(envPort) && envPort > 0
    ? envPort
    : Number.isFinite(envPort) && envPort > 0 && envPort !== 8080
    ? envPort
    : 3000;
const HOST = parseCliArg('--host') || process.env.HOST || '0.0.0.0';

async function createServer() {
  const app = express();
  const httpServer = createHttpServer(app);
  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
    next();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      mode: 'zero-cost-offline-first',
      neuralTtsConfigured: Boolean(audioAi),
    });
  });

  app.post(
    '/api/tts',
    express.json({ limit: '64kb' }),
    async (req: Request, res: Response) => {
      if (!audioAi) {
        res.status(503).json({
          error: 'Neural voice service is not configured (missing GEMINI_API_KEY).',
        });
        return;
      }

      const rawText = typeof req.body?.text === 'string' ? req.body.text : '';
      const cleanText = rawText.replace(/\s+/g, ' ').trim();
      if (!cleanText) {
        res.status(400).json({ error: 'Text is required for speech synthesis.' });
        return;
      }
      if (cleanText.length > 2400) {
        res.status(400).json({ error: 'Text exceeds 2400 character segment limit.' });
        return;
      }

      const requestedVoice =
        typeof req.body?.voice === 'string' ? req.body.voice.trim() : 'Kore';
      const voice = NEURAL_TTS_VOICES.has(requestedVoice) ? requestedVoice : 'Kore';
      const isHeading = req.body?.isHeading === true;

      try {
        const style = isHeading
          ? 'Calm, articulate medical educator signaling a new section heading clearly with slight emphasis'
          : 'Calm, natural, well-paced medical textbook narrator speaking clearly and conversationally';
        const interaction = await audioAi.interactions.create({
          model: 'gemini-3.8-flash-lite-tts',
          input: [
            {
              type: 'text',
              text: cleanText,
              annotations: [
                {
                  type: 'speech_metadata',
                  style,
                },
              ],
            },
          ],
          response_format: { type: 'audio' },
          generation_config: {
            speech_config: [
              {
                language: 'en-US',
                voice,
              },
            ],
          },
          store: false,
        });

        const outputAudio = (interaction as { output_audio?: { data?: string; mime_type?: string } })
          ?.output_audio;
        if (!outputAudio?.data) {
          res.status(502).json({ error: 'Neural TTS returned an empty audio payload.' });
          return;
        }

        res.json({
          audioBase64: outputAudio.data,
          mimeType: outputAudio.mime_type || 'audio/wav',
          voice,
        });
      } catch (err) {
        const statusCandidate =
          typeof (err as { status?: number })?.status === 'number'
            ? (err as { status: number }).status
            : 500;
        const statusCode =
          statusCandidate >= 400 && statusCandidate < 600 ? statusCandidate : 500;
        const message =
          err instanceof Error && err.message
            ? err.message
            : 'Neural speech generation failed.';
        console.error('[Vade] /api/tts error:', message);
        res.status(statusCode).json({
          error: statusCode >= 500 ? 'Neural speech generation failed.' : message,
        });
      }
    }
  );

  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'Not found.' });
  });

  app.use(
    (
      err: Error & { status?: number; type?: string },
      req: Request,
      res: Response,
      next: express.NextFunction
    ) => {
      if (!req.path.startsWith('/api')) {
        next(err);
        return;
      }
      if (err?.type === 'entity.too.large') {
        res.status(413).json({ error: 'Request payload is too large.' });
        return;
      }
      if (err?.type === 'entity.parse.failed') {
        res.status(400).json({ error: 'Invalid JSON request body.' });
        return;
      }
      console.error('[Vade] API error:', err?.message || err);
      res.status(500).json({ error: 'Internal server error.' });
    }
  );

  // Frontend serving: Vite dev middleware in development, static dist/ in production
  if (!isProd) {
    const disableHmr = process.env.DISABLE_HMR === 'true';
    const vitePromise = (async () => {
      const { createServer: createViteServer } = await import('vite');
      return createViteServer({
        plugins: disableHmr
          ? [
              {
                name: 'vade-disable-hmr-client-ws',
                enforce: 'post',
                transform(code: string, id: string) {
                  if (id.replace(/\\/g, '/').endsWith('/vite/dist/client/client.mjs')) {
                    return code.replace(
                      /const transport = normalizeModuleRunnerTransport\(\(\(\) => \{[\s\S]*?\}\)\(\)\);/,
                      'const transport = normalizeModuleRunnerTransport({ async connect() {}, async disconnect() {}, send() {} });'
                    );
                  }
                  return null;
                },
              },
            ]
          : [],
        server: {
          middlewareMode: true,
          allowedHosts: true,
          // Attach Vite 8 HMR WebSocket directly to the Express HTTP server on port 3000
          // instead of falling back to unreachable port 24678.
          hmr: disableHmr ? false : { server: httpServer },
          ws: disableHmr ? false : undefined,
          watch: disableHmr
            ? null
            : {
                ignored: ['**/android/**', '**/dist/**', '**/.aistudio/**'],
              },
        },
        appType: 'spa',
      });
    })();

    vitePromise.catch((err) => {
      console.error('[Vade] Fatal Vite initialization error:', err);
      process.exit(1);
    });

    app.use(async (req, res, next) => {
      try {
        const vite = await vitePromise;
        vite.middlewares(req, res, next);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const hashedAssetsDir = path.join(distDir, 'assets') + path.sep;
    app.use(
      express.static(distDir, {
        dotfiles: 'ignore',
        setHeaders(res, filePath) {
          const base = path.basename(filePath);
          if (
            base === 'index.html' ||
            base === 'sw.js' ||
            base === 'manifest.webmanifest' ||
            /^workbox-.*\.js$/.test(base)
          ) {
            res.setHeader('Cache-Control', 'no-cache');
          } else if (filePath.startsWith(hashedAssetsDir)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else {
            res.setHeader('Cache-Control', 'public, max-age=3600');
          }
        },
      })
    );
    app.get('*', (_req: Request, res: Response) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  await new Promise<void>((resolve, reject) => {
    httpServer.once('error', reject);
    httpServer.listen(PORT, HOST, () => {
      console.log(`[Vade] Server listening on http://${HOST}:${PORT}`);
      resolve();
    });
  });
}

createServer().catch((err) => {
  console.error('[Vade] Fatal server startup error:', err);
  process.exit(1);
});
