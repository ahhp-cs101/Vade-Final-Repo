package com.vade.clinicalreader;

import android.os.Bundle;
import android.os.SystemClock;
import androidx.test.core.app.ActivityScenario;
import androidx.test.platform.app.InstrumentationRegistry;
import com.getcapacitor.JSObject;
import com.getcapacitor.PluginCall;
import java.io.File;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.TimeUnit;
import org.junit.Test;
import static org.junit.Assert.*;

/** Synthetic text only. Never change the system engine or MultiTTS settings. */
public class MultiTtsSpeedTest {
    private final ArrayBlockingQueue<JSObject> replies = new ArrayBlockingQueue<>(1);

    private PluginCall request(String method, JSObject data) {
        return new PluginCall(null, "NativeTts", "benchmark", method, data) {
            @Override public void resolve(JSObject result) { replies.offer(result); }
        };
    }

    @Test public void files() throws Exception {
        var instrumentation = InstrumentationRegistry.getInstrumentation();
        assertEquals("com.vade.clinicalreader.devicetest", instrumentation.getTargetContext().getPackageName());
        try (var scenario = ActivityScenario.launch(MainActivity.class)) {
            NativeTtsPlugin[] plugins = new NativeTtsPlugin[1];
            scenario.onActivity(a -> plugins[0] = (NativeTtsPlugin) a.getBridge().getPlugin("NativeTts").getInstance());
            NativeTtsPlugin plugin = plugins[0];
            plugin.getCapabilities(request("getCapabilities", new JSObject()));
            JSObject caps = replies.poll(10, TimeUnit.SECONDS);
            assertNotNull(caps);
            assertEquals("org.nobody.multitts", caps.optString("enginePackage"));
            assertTrue(caps.optBoolean("available"));
            StringBuilder report = new StringBuilder("\nvoices=").append(caps.getJSONArray("voices").length());
            var voices = caps.getJSONArray("voices");
            Bundle options = InstrumentationRegistry.getArguments();
            boolean paragraph = options.containsKey("paragraph");
            String sample = options.containsKey("section") ? "3, Assessment of breathing and circulation." : paragraph
                ? "As oxygen demand rises during sustained exercise, the heart beats faster. "
                    + "However, the response varies from person to person. "
                    + "For example, a trained athlete may have a lower resting heart rate."
                    + (options.containsKey("longSample") ? " After exercise, the heart rate gradually returns to normal." : "")
                : "The heart beats faster to meet the increased demand for oxygen.";
            int tested = 0;
            int eligible = 0;
            for (int i = -1; i < voices.length(); i++) {
                if (options.containsKey("voiceIndex") && i != Integer.parseInt(options.getString("voiceIndex"))) continue;
                var voice = i < 0 ? null : voices.getJSONObject(i);
                if (voice != null && (!voice.optString("locale").startsWith("en") || voice.optBoolean("requiresNetwork"))) continue;
                report.append("\nvoice ").append(i);
                eligible++;
                for (boolean prime : new boolean[]{true, false}) {
                    JSObject data = new JSObject();
                    data.put("text", sample);
                    data.put("lang", "en");
                    if (voice != null) data.put("voiceId", voice.getString("id"));
                    data.put("multiTts", true);
                    data.put("cacheOnly", prime);
                    data.put("utteranceId", "test_" + System.nanoTime());
                    long start = SystemClock.elapsedRealtime();
                    plugin.synthesizeToFile(request("synthesizeToFile", data));
                    JSObject clip = replies.poll(35, TimeUnit.SECONDS);
                    assertNotNull(clip);
                    if (!clip.optBoolean("ok")) {
                        report.append(" failed=").append(clip.optString("error"));
                        plugin.stop(new PluginCall(null, "NativeTts", "benchmark", "stop", new JSObject()) {
                            @Override public void resolve() {}
                        });
                        break;
                    }
                    report.append(prime ? " prepareMs=" : " replayMs=").append(SystemClock.elapsedRealtime() - start);
                    if (prime) {
                        assertFalse(clip.has("filePath"));
                        if (voice != null) {
                            plugin.getCapabilities(request("getCapabilities", new JSObject()));
                            assertEquals(voice.getString("id"), replies.poll(10, TimeUnit.SECONDS).getString("activeVoiceId"));
                        }
                    } else {
                        File file = new File(clip.getString("filePath"));
                        try {
                            assertTrue(clip.optBoolean("cacheHit"));
                            assertTrue(clip.optInt("durationMs") > (paragraph ? 8000 : 0));
                            tested++;
                            report.append(" durationMs=").append(clip.optInt("durationMs"));
                        } finally { file.delete(); }
                    }
                }
            }
            report.append("\ntested=").append(tested);
            Bundle result = new Bundle();
            result.putString("stream", report.toString());
            instrumentation.sendStatus(0, result);
            assertTrue(eligible > 0);
            assertEquals(eligible, tested);
        }
    }
}
