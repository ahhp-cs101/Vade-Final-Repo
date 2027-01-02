package com.vade.clinicalreader;

import android.content.Context;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PluginCall;
import com.k2fsa.sherpa.onnx.GeneratedAudio;
import com.k2fsa.sherpa.onnx.OfflineTts;
import com.k2fsa.sherpa.onnx.OfflineTtsConfig;
import com.k2fsa.sherpa.onnx.OfflineTtsKokoroModelConfig;
import java.io.File;
import java.io.IOException;
import java.util.concurrent.ScheduledThreadPoolExecutor;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

/** One serialized model owner per process, including across Activity recreation. */
final class KokoroEngine {
    private static KokoroEngine instance;
    static synchronized KokoroEngine get(Context context) {
        if (instance == null) instance = new KokoroEngine(context);
        return instance;
    }

    private final ScheduledThreadPoolExecutor worker = new ScheduledThreadPoolExecutor(1);
    private final AtomicInteger generation = new AtomicInteger();
    private final AtomicInteger preparation = new AtomicInteger();
    private final KokoroPack pack;
    private final File wavDir;
    private volatile boolean busy;
    private volatile String error;
    private OfflineTts engine;
    // Keep recent audio for rewind and page handoff. Never persist source
    // text or cache WAV paths that playback can delete. Limit PCM to 6 MiB.
    private record ClipKey(int speaker, float speed, String text) {}
    private record Clip(GeneratedAudio audio, JSArray lengths) {}
    private final android.util.LruCache<ClipKey, Clip> clips =
        new android.util.LruCache<>(6 * 1024 * 1024) {
            @Override protected int sizeOf(ClipKey key, Clip clip) {
                return clip.audio().getSamples().length * 4 + key.text().length() * 2 + 128;
            }
        };
    private boolean british;
    private ScheduledFuture<?> unload;

    private KokoroEngine(Context context) {
        pack = new KokoroPack(context.getNoBackupFilesDir());
        wavDir = new File(context.getCacheDir(), "vade_tts_wav");
        worker.setRemoveOnCancelPolicy(true);
    }

    void stop() { generation.incrementAndGet(); }

    private void release() {
        clips.evictAll();
        if (engine != null) engine.release();
        engine = null;
    }

    private void scheduleRelease() {
        if (unload != null) unload.cancel(false);
        unload = worker.schedule(this::release, 60, TimeUnit.SECONDS);
    }

    /** Load weights while the reader opens. No document text is needed. */
    void prepare(int speaker) {
        if (busy || !pack.installed()) return;
        int token = generation.get();
        worker.execute(() -> {
            if (token != generation.get() || busy || !pack.installed()) return;
            try {
                if (engine == null) model(speaker);
            } catch (RuntimeException | LinkageError ignored) {
                // Explicit playback retries and reports failures to the listener.
            } finally {
                scheduleRelease();
            }
        });
    }

    private JSObject status() {
        JSObject state = new JSObject();
        state.put("busy", busy);
        state.put("installed", pack.installed());
        state.put("progress", pack.progress);
        state.put("unpackProgress", pack.unpackProgress);
        if (error != null) state.put("error", error);
        return state;
    }

    synchronized void manage(PluginCall call) {
        String action = call.getString("action", "status");
        if ("cancel".equals(action)) pack.cancelled = true;
        if (!busy && ("remove".equals(action) || ("install".equals(action) && !pack.installed()))) {
            boolean remove = "remove".equals(action);
            busy = true;
            error = null;
            pack.cancelled = false;
            pack.progress = 0;
            pack.unpackProgress = 0;
            stop();
            worker.execute(() -> {
                try {
                    release();
                    if (remove) KokoroPack.delete(pack.root);
                    else pack.install();
                } catch (IOException | RuntimeException failed) {
                    if (!pack.cancelled) error = remove ? "Unable to remove the pack. Try again."
                        : "Voice pack not installed. Check the connection and free space, then retry.";
                } finally {
                    busy = false;
                    if (remove) call.resolve(status());
                }
            });
            if (remove) return;
        }
        call.resolve(status());
    }

    private OfflineTts model(int speaker) {
        boolean uk = speaker >= 20;
        if (engine != null && british != uk) release();
        if (engine == null) {
            OfflineTtsConfig config = new OfflineTtsConfig();
            config.getModel().setNumThreads(3);
            OfflineTtsKokoroModelConfig kokoro = config.getModel().getKokoro();
            kokoro.setModel(new File(pack.root, "model.int8.onnx").getPath());
            kokoro.setVoices(new File(pack.root, "voices.bin").getPath());
            kokoro.setTokens(new File(pack.root, "tokens.txt").getPath());
            kokoro.setDataDir(new File(pack.root, "espeak-ng-data").getPath());
            // Sherpa passes a voice name to eSpeak, not a BCP-47 locale.
            // This pack's British voice is gmw/en; "en-gb" aborts in JNI.
            kokoro.setLang(uk ? "en" : "en-us");
            engine = new OfflineTts(null, config);
            british = uk;
        }
        return engine;
    }

    void synthesize(PluginCall call) {
        int token = generation.get();
        String text = call.getString("text", "").trim();
        int speaker = call.getInt("speaker", -1);
        float speed = call.getDouble("speed", 1.0).floatValue();
        boolean cacheOnly = call.getBoolean("cacheOnly", false);
        int ticket = preparation.incrementAndGet();
        if (busy || !pack.installed()) {
            fail(call, "Download the Kokoro voices in Read aloud & speech before listening.");
            return;
        }
        if (text.isEmpty() || text.length() > 4000 || speaker < 0 || speaker > 27 ||
            !Float.isFinite(speed) || speed < 1 || speed > 1.5f) {
            fail(call, "Unsupported Kokoro passage or narrator.");
            return;
        }
        worker.execute(() -> {
            File output = null;
            try {
                if (generation.get() != token || !pack.installed() ||
                    (cacheOnly && preparation.get() != ticket)) throw new IOException();
                if (unload != null) unload.cancel(false);
                OfflineTts tts = model(speaker);
                ClipKey key = new ClipKey(speaker, speed, text);
                Clip clip = clips.get(key);
                if (clip == null) {
                    JSArray lengths = new JSArray();
                    // JNI requires invoke(float[]): Integer, not an erased Java lambda.
                    GeneratedAudio audio = tts.generateWithCallback(text, speaker, speed,
                        new kotlin.jvm.functions.Function1<float[], Integer>() {
                            @Override @androidx.annotation.Keep
                            public Integer invoke(float[] samples) {
                                lengths.put(samples.length);
                                // Play stops the old session first. Finish an already
                                // running warm-up so Play can reuse the complete clip.
                                return cacheOnly || generation.get() == token ? 1 : 0;
                            }
                        });
                    if ((!cacheOnly && generation.get() != token) || audio.getSamples().length == 0) throw new IOException();
                    clip = new Clip(audio, lengths);
                    clips.put(key, clip);
                }
                if (cacheOnly) {
                    JSObject result = new JSObject();
                    result.put("ok", true);
                    call.resolve(result);
                    return;
                }
                wavDir.mkdirs();
                output = File.createTempFile("kokoro-", ".wav", wavDir);
                if (!clip.audio().save(output.getPath()) || generation.get() != token) throw new IOException();
                JSObject result = NativeTtsPlugin.wavResult(output, 600);
                result.put("segmentSamples", clip.lengths());
                call.resolve(result);
            } catch (IOException | RuntimeException | LinkageError failed) {
                if (output != null) output.delete();
                fail(call, "Kokoro could not synthesize this passage. Retry or choose another voice.");
            } finally {
                scheduleRelease();
            }
        });
    }

    private static void fail(PluginCall call, String message) {
        JSObject result = new JSObject();
        result.put("ok", false);
        result.put("error", message);
        call.resolve(result);
    }
}
