package com.vade.clinicalreader;

import android.content.Context;
import android.media.MediaPlayer;
import android.os.Bundle;
import android.os.SystemClock;
import androidx.test.core.app.ActivityScenario;
import androidx.test.platform.app.InstrumentationRegistry;
import com.getcapacitor.JSObject;
import com.getcapacitor.PluginCall;
import com.k2fsa.sherpa.onnx.GeneratedAudio;
import com.k2fsa.sherpa.onnx.OfflineTts;
import com.k2fsa.sherpa.onnx.OfflineTtsConfig;
import com.k2fsa.sherpa.onnx.OfflineTtsKokoroModelConfig;
import java.io.File;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.TimeUnit;
import org.junit.Test;
import static org.junit.Assert.*;

/** Opt-in CPU calibration with synthetic text only. No playback or settings changes. */
public class KokoroSpeedTest {
    @Test public void consecutiveClips() throws Exception {
        Context context = InstrumentationRegistry.getInstrumentation().getTargetContext();
        assertEquals("com.vade.clinicalreader.devicetest", context.getPackageName());
        assertTrue(new KokoroPack(context.getNoBackupFilesDir()).installed());
        try (ActivityScenario<MainActivity> scenario = ActivityScenario.launch(MainActivity.class)) {
            KokoroEngine engine = KokoroEngine.get(context);
            engine.prepare(16);
            // Barrier behind the queued model load, approximating a reader
            // opened before the user starts speech.
            java.lang.reflect.Field executor = KokoroEngine.class.getDeclaredField("worker");
            executor.setAccessible(true);
            ((java.util.concurrent.ExecutorService) executor.get(engine)).submit(() -> {}).get(30, TimeUnit.SECONDS);
            String[] sentences = {
                "The heart beats faster to meet the increased demand for oxygen.",
                "The pulse can be felt at the wrist or in the neck.",
                "After exercise, the heart rate gradually returns to normal.",
                "The time needed for recovery varies between people."
            };
            ArrayBlockingQueue<JSObject> clips = new ArrayBlockingQueue<>(sentences.length);
            StringBuilder report = new StringBuilder();
            boolean prime = InstrumentationRegistry.getArguments().containsKey("prime");
            if (prime) {
                JSObject data = new JSObject();
                data.put("text", sentences[0]);
                data.put("speaker", 16);
                data.put("speed", 1.5);
                data.put("cacheOnly", true);
                long start = SystemClock.elapsedRealtime();
                engine.synthesize(new PluginCall(null, "NativeTts", "test", "kokoroSynthesize", data) {
                    @Override public void resolve(JSObject result) { clips.offer(result); }
                });
                JSObject cached = clips.poll(45, TimeUnit.SECONDS);
                assertNotNull(cached);
                assertTrue(cached.optBoolean("ok"));
                assertFalse(cached.has("filePath"));
                report.append("\npreparationMs=").append(SystemClock.elapsedRealtime() - start);
                engine.stop();
            }
            long previousEnd = SystemClock.elapsedRealtime();
            for (String text : sentences) {
                JSObject data = new JSObject();
                data.put("text", text);
                data.put("speaker", 16);
                data.put("speed", 1.5);
                engine.synthesize(new PluginCall(null, "NativeTts", "test", "kokoroSynthesize", data) {
                    @Override public void resolve(JSObject result) { clips.offer(result); }
                });
            }
            for (int i = 0; i < sentences.length; i++) {
                JSObject clip = clips.poll(45, TimeUnit.SECONDS);
                assertNotNull(clip);
                assertTrue(clip.optBoolean("ok"));
                File file = new File(clip.getString("filePath"));
                MediaPlayer player = new MediaPlayer();
                try {
                    ArrayBlockingQueue<Long> done = new ArrayBlockingQueue<>(1);
                    player.setOnCompletionListener(mp -> done.offer(SystemClock.elapsedRealtime()));
                    player.setDataSource(file.getPath());
                    player.prepare();
                    player.setVolume(0, 0);
                    player.setPlaybackParams(player.getPlaybackParams().setSpeed(1f / 1.5f));
                    player.start();
                    long started = SystemClock.elapsedRealtime();
                    Long end = done.poll(30, TimeUnit.SECONDS);
                    assertNotNull(end);
                    report.append(i == 0 ? (prime ? "\nprimedStartMs=" : "\nwarmStartMs=") : "\ntransitionMs=")
                        .append(started - previousEnd).append(" playbackMs=").append(end - started);
                    previousEnd = end;
                } finally {
                    player.release();
                    file.delete();
                }
            }
            Bundle result = new Bundle();
            result.putString("stream", report.toString());
            InstrumentationRegistry.getInstrumentation().sendStatus(0, result);
        }
    }

    @Test public void compareThreads() {
        Context context = InstrumentationRegistry.getInstrumentation().getTargetContext();
        assertEquals("com.vade.clinicalreader.devicetest", context.getPackageName());
        KokoroPack pack = new KokoroPack(context.getNoBackupFilesDir());
        assertTrue(pack.installed());
        try (ActivityScenario<MainActivity> scenario = ActivityScenario.launch(MainActivity.class)) {
            boolean rates = InstrumentationRegistry.getArguments().containsKey("rates");
            if (rates) android.os.Process.setThreadPriority(android.os.Process.THREAD_PRIORITY_DISPLAY);
            for (int threads : rates ? new int[]{3} : new int[]{3, 1, 4, 2, 6}) {
                OfflineTtsConfig config = new OfflineTtsConfig();
                config.getModel().setNumThreads(threads);
                OfflineTtsKokoroModelConfig voice = config.getModel().getKokoro();
                voice.setModel(new File(pack.root, "model.int8.onnx").getPath());
                voice.setVoices(new File(pack.root, "voices.bin").getPath());
                voice.setTokens(new File(pack.root, "tokens.txt").getPath());
                voice.setDataDir(new File(pack.root, "espeak-ng-data").getPath());
                voice.setLang("en-us");
                long start = SystemClock.elapsedRealtime();
                OfflineTts model = new OfflineTts(null, config);
                try {
                    StringBuilder report = new StringBuilder("\nthreads=" + threads + " loadMs=" + (SystemClock.elapsedRealtime()-start));
                    for (float speed : rates ? new float[]{1f, 1.25f, 1.5f, 1f} : new float[]{1f}) {
                    report.append(" rate=").append(speed);
                    for (String text : new String[]{"What happens during exercise?",
                            "The heart beats faster to meet the increased demand for oxygen.",
                            "In a healthy adult, the heart rate gradually returns to normal after exercise."}) {
                        start = SystemClock.elapsedRealtime();
                        GeneratedAudio audio = model.generate(text, 16, speed);
                        long elapsed = SystemClock.elapsedRealtime()-start;
                        long duration = audio.getSamples().length * 1000L / audio.getSampleRate();
                        assertTrue(duration > 0);
                        report.append(" synth/audioMs=").append(elapsed).append('/').append(duration);
                    }
                    }
                    Bundle result = new Bundle();
                    result.putString("stream", report.toString());
                    InstrumentationRegistry.getInstrumentation().sendStatus(0, result);
                } finally { model.release(); }
            }
        }
    }
}
