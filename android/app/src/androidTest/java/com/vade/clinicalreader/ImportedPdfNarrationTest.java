package com.vade.clinicalreader;

import android.os.Bundle;
import android.os.SystemClock;
import androidx.test.core.app.ActivityScenario;
import androidx.test.platform.app.InstrumentationRegistry;
import com.getcapacitor.JSObject;
import com.getcapacitor.PluginCall;
import com.getcapacitor.CapConfig;
import com.getcapacitor.Logger;
import java.io.File;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.TimeUnit;
import org.json.JSONObject;
import org.json.JSONTokener;
import org.junit.Test;
import static org.junit.Assert.*;
import static org.junit.Assume.assumeTrue;

/** Explicit opt-in only. Never seed, navigate, log document text, or invoke an external voice. */
public class ImportedPdfNarrationTest {
    private String evaluate(ActivityScenario<MainActivity> app, String expression) throws Exception {
        var result = new ArrayBlockingQueue<String>(1);
        app.onActivity(a -> a.getBridge().getWebView().evaluateJavascript(expression, result::offer));
        String value = result.poll(30, TimeUnit.SECONDS);
        assertNotNull("WebView did not respond", value);
        return value;
    }

    @Test public void sample() throws Exception {
        var args = InstrumentationRegistry.getArguments();
        assumeTrue("true".equals(args.getString("imported")));
        var runner = InstrumentationRegistry.getInstrumentation();
        var context = runner.getTargetContext();
        assertEquals("com.vade.clinicalreader.devicetest", context.getPackageName());
        String script;
        try (var input = runner.getContext().getAssets().open("narration.js")) {
            script = new String(input.readAllBytes(), StandardCharsets.UTF_8);
        }
        var previous = Logger.config;
        try (var app = ActivityScenario.launch(MainActivity.class)) {
            previous = Logger.config;
            Logger.init(new CapConfig.Builder(context).setLoggingEnabled(false).create());
            long deadline = SystemClock.elapsedRealtime() + 180_000;
            while (!"true".equals(evaluate(app, "document.readyState==='complete' && !!document.querySelector('#root > *')"))) {
                assertTrue("Reader did not load", SystemClock.elapsedRealtime() < deadline);
                SystemClock.sleep(200);
            }
            evaluate(app, "window.__narrationAudio=" + "true".equals(args.getString("localAudio")) +
                ";try {" + script + "\n} catch { window.__narrationResult={errors:1,initErrors:1}; } void 0");
            while (!"true".equals(evaluate(app, "!!window.__narrationResult"))) {
                assertTrue("Reader probe timed out", SystemClock.elapsedRealtime() < deadline);
                SystemClock.sleep(300);
            }
            var stats = new JSONObject(evaluate(app, "window.__narrationResult"));
            StringBuilder report = new StringBuilder();
            for (var keys = stats.keys(); keys.hasNext();) {
                String key = keys.next();
                if (key.matches("[A-Za-z0-9_]+") && stats.get(key) instanceof Number)
                    report.append("\n").append(key).append("=").append(stats.getLong(key));
            }
            if ("true".equals(args.getString("localAudio"))) {
                assertTrue("Local pack missing", new KokoroPack(context.getNoBackupFilesDir()).installed());
                var engine = KokoroEngine.get(context);
                for (int i = 0; i < stats.optInt("samples"); i++) {
                    // Remains in the target process; no text sent through the logging Capacitor bridge.
                    String text = (String) new JSONTokener(evaluate(app, "window.__narrationSamples.shift()")).nextValue();
                    JSObject data = new JSObject();
                    data.put("text", text);
                    data.put("speaker", 16);
                    data.put("speed", 1.5);
                    var replies = new ArrayBlockingQueue<JSObject>(1);
                    long start = SystemClock.elapsedRealtime();
                    engine.synthesize(new PluginCall(null, "NativeTts", "probe", "kokoroSynthesize", data) {
                        @Override public void resolve(JSObject value) { replies.offer(value); }
                    });
                    JSObject clip = replies.poll(60, TimeUnit.SECONDS);
                    assertNotNull("Kokoro timed out", clip);
                    assertTrue("Kokoro failed", clip.optBoolean("ok"));
                    File file = new File(clip.getString("filePath"));
                    try {
                        assertTrue(clip.optLong("durationMs") > 0);
                        report.append("\nrenderMs=").append(SystemClock.elapsedRealtime() - start)
                            .append(" adjustedMs=").append(Math.round(1.5 * clip.optLong("durationMs")));
                    } finally { assertTrue(file.delete()); }
                }
            }
            evaluate(app, "delete window.__narrationSamples;delete window.__narrationResult;delete window.__narrationAudio");
            Bundle status = new Bundle();
            status.putString("stream", report.toString());
            runner.sendStatus(0, status);
            assertTrue("No readable pages", stats.optInt("readable") > 0);
            assertEquals(0, stats.optInt("mappingErrors"));
            assertEquals(0, stats.optInt("errors"));
        } finally {
            Logger.init(previous);
        }
    }
}
