package com.vade.clinicalreader;

import android.content.Context;
import android.os.Bundle;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import androidx.test.core.app.ApplicationProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.PluginCall;
import java.io.File;
import java.io.RandomAccessFile;
import java.util.ArrayList;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.TimeUnit;
import org.junit.After;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.annotation.Config;
import org.robolectric.util.ReflectionHelpers;
import static org.junit.Assert.*;
import static org.robolectric.Shadows.shadowOf;

@RunWith(RobolectricTestRunner.class)
@Config(sdk = 34)
public class MultiTtsRecoveryTest {
    private NativeTtsPlugin plugin;
    private final ArrayList<String> ids = new ArrayList<>();
    private ExecutorService worker;
    private File output;

    @Before public void setup() {
        Context context = ApplicationProvider.getApplicationContext();
        plugin = new NativeTtsPlugin() {
            @Override public Context getContext() { return context; }
        };
        TextToSpeech stalled = new TextToSpeech(context, status -> {}) {
            @Override public int synthesizeToFile(CharSequence text, Bundle params, File file, String id) {
                ids.add(id);
                output = file;
                return SUCCESS; // accept, then deliberately omit the completion callback
            }
        };
        ReflectionHelpers.setField(plugin, "tts", stalled);
        ReflectionHelpers.setField(plugin, "ttsInitialized", true);
        ReflectionHelpers.setField(plugin, "ttsAvailable", true);
        ReflectionHelpers.setField(plugin, "activeLocaleTag", "en-US");
        ReflectionHelpers.setField(plugin, "requestedEnginePackage", "org.nobody.multitts");
        worker = ReflectionHelpers.getField(plugin, "audioExecutor");
        JSObject data = new JSObject();
        data.put("multiTts", true);
        data.put("utteranceId", "synthetic");
        data.put("text", "Check the pulse. ".repeat(13));
        data.put("lang", "en");
        plugin.synthesizeToFile(new PluginCall(null, "NativeTts", "test", "synthesizeToFile", data) {
            @Override public void resolve(JSObject result) {}
        });
    }

    private void advance() throws Exception {
        shadowOf(Looper.getMainLooper()).idleFor(5, TimeUnit.SECONDS);
        worker.submit(() -> {}).get(5, TimeUnit.SECONDS);
    }

    @After public void close() {
        if (output != null) output.delete();
        worker.shutdownNow();
    }

    @Test public void retriesEmptyRequestOnceWithDistinctId() throws Exception {
        advance();
        advance();
        assertEquals(java.util.List.of("synthetic", "synthetic_retry"), ids);
    }

    @Test public void neverInterruptsAudioBeingWritten() throws Exception {
        try (RandomAccessFile file = new RandomAccessFile(output, "rw")) { file.setLength(128); }
        advance();
        assertEquals(java.util.List.of("synthetic"), ids);
    }

    @Test public void stoppedRequestCannotRestart() throws Exception {
        plugin.stop(new PluginCall(null, "NativeTts", "test", "stop", new JSObject()) {
            @Override public void resolve() {}
        });
        advance();
        assertEquals(java.util.List.of("synthetic"), ids);
    }
}
