package com.vade.clinicalreader;

import android.content.Context;
import android.graphics.Paint;
import android.graphics.pdf.PdfDocument;
import android.graphics.pdf.PdfRenderer;
import android.os.ParcelFileDescriptor;
import androidx.test.core.app.ActivityScenario;
import androidx.test.filters.SdkSuppress;
import androidx.test.platform.app.InstrumentationRegistry;
import com.getcapacitor.JSObject;
import com.getcapacitor.PluginCall;
import java.io.File;
import java.io.FileOutputStream;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.TimeUnit;
import org.junit.Test;
import static org.junit.Assert.*;
import static org.junit.Assume.assumeTrue;

/** Uses a synthetic PDF without seeding the library or changing speech preferences. */
@SdkSuppress(minSdkVersion = 35)
public class KokoroPdfTest {
    @Test public void narratesPdfTextAcrossEnglishVoices() throws Exception {
        Context context = InstrumentationRegistry.getInstrumentation().getTargetContext();
        assumeTrue("com.vade.clinicalreader.devicetest".equals(context.getPackageName()));
        assumeTrue(new KokoroPack(context.getNoBackupFilesDir()).installed());
        // Keep the test process foregrounded: some phones freeze background
        // instrumentation workers during inference, even with the screen on.
        try (ActivityScenario<MainActivity> scenario = ActivityScenario.launch(MainActivity.class)) {
            checkSpeakers(context);
        }
    }

    private void checkSpeakers(Context context) throws Exception {
        File file = File.createTempFile("voice-test-", ".pdf", context.getCacheDir());
        String text;
        try {
            PdfDocument pdf = new PdfDocument();
            try (FileOutputStream out = new FileOutputStream(file)) {
                PdfDocument.Page page = pdf.startPage(new PdfDocument.PageInfo.Builder(600, 800, 1).create());
                Paint paint = new Paint();
                paint.setTextSize(16);
                page.getCanvas().drawText("Check the pulse after exercise.", 30, 40, paint);
                pdf.finishPage(page);
                pdf.writeTo(out);
            } finally {
                pdf.close();
            }
            try (PdfRenderer renderer = new PdfRenderer(ParcelFileDescriptor.open(file, ParcelFileDescriptor.MODE_READ_ONLY));
                 PdfRenderer.Page page = renderer.openPage(0)) {
                text = page.getTextContents().get(0).getText();
                assertTrue(text.contains("pulse"));
            }
        } finally {
            file.delete();
        }
        KokoroEngine engine = KokoroEngine.get(context);
        StringBuilder report = new StringBuilder();
        int previous = -1;
        for (int speaker : new int[]{26, 21, 16, 16, 3, 2, 26}) {
            JSObject data = new JSObject();
            data.put("text", text);
            data.put("speaker", speaker);
            data.put("speed", 1.5);
            long start = android.os.SystemClock.elapsedRealtime();
            ArrayBlockingQueue<JSObject> replies = new ArrayBlockingQueue<>(1);
            engine.synthesize(new PluginCall(null, "NativeTts", "test", "kokoroSynthesize", data) {
                @Override public void resolve(JSObject result) { replies.offer(result); }
            });
            JSObject result = replies.poll(45, TimeUnit.SECONDS);
            assertNotNull("No reply for speaker " + speaker, result);
            assertTrue("Synthesis failed for speaker " + speaker, result.optBoolean("ok"));
            report.append("\nSpeaker ").append(speaker).append(previous == speaker ? " replay" : "")
                .append(": synthesisMs=").append(android.os.SystemClock.elapsedRealtime() - start)
                .append(" adjustedAudioMs=").append(Math.round(result.optLong("durationMs") * 1.5));
            previous = speaker;
            File wav = new File(result.getString("filePath"));
            try {
                assertTrue(wav.length() > 44);
                assertTrue(result.optLong("durationMs") > 250);
            } finally {
                wav.delete();
            }
        }
        android.os.Bundle measurements = new android.os.Bundle();
        measurements.putString("stream", report.toString());
        InstrumentationRegistry.getInstrumentation().sendStatus(0, measurements);
    }
}
