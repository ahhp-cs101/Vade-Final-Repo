package com.vade.clinicalreader;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Rect;
import android.graphics.pdf.PdfRenderer;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.util.Base64;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.text.Text;
import com.google.mlkit.vision.text.TextRecognition;
import com.google.mlkit.vision.text.TextRecognizer;
import com.google.mlkit.vision.text.latin.TextRecognizerOptions;
import java.io.File;
import java.io.IOException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Unified on-device OCR Capacitor plugin for Vade Clinical Reader.
 *
 * Exposes both:
 *  - recognizePageText (normalized 0..1 coordinates for ocrEngine.ts)
 *  - recognizePageImageText (pixel coordinates for scannedPageOcr.ts)
 *
 * Runs completely offline via bundled ML Kit Latin text recognition.
 * Accepts either a base64 / data-URL image OR a SAF PDF URI + 1-based pageNumber.
 */
@CapacitorPlugin(name = "NativeOcr")
public class NativeOcrPlugin extends Plugin {
    private static final int MAX_RENDER_DIM_PX = 2200;
    private static final int MAX_IMAGE_BYTES = 24 * 1024 * 1024;
    private static final long MAX_BASE64_CHARS = (MAX_IMAGE_BYTES * 4L) / 3L + 64L;
    private final ExecutorService executor = Executors.newSingleThreadExecutor();
    private final AtomicBoolean destroyed = new AtomicBoolean(false);
    private final AtomicInteger activeTasks = new AtomicInteger(0);
    private volatile TextRecognizer latinRecognizer;

    private synchronized TextRecognizer getLatinRecognizer() {
        if (destroyed.get()) {
            return null;
        }
        if (latinRecognizer == null) {
            latinRecognizer = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS);
        }
        return latinRecognizer;
    }

    private synchronized void closeRecognizerIfIdle() {
        if (destroyed.get() && activeTasks.get() == 0 && latinRecognizer != null) {
            try {
                latinRecognizer.close();
            } catch (Throwable ignored) {
                // Ignore teardown failure
            }
            latinRecognizer = null;
        }
    }

    @Override
    protected void handleOnDestroy() {
        destroyed.set(true);
        super.handleOnDestroy();
        executor.shutdownNow();
        closeRecognizerIfIdle();
    }

    @PluginMethod
    public void getCapabilities(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("available", true);
        ret.put("provider", "android-mlkit");
        JSArray scripts = new JSArray();
        scripts.put("latin");
        ret.put("supportedScripts", scripts);
        ret.put("arabicBundled", false);
        call.resolve(ret);
    }

    /**
     * Used by ocrEngine.ts — returns normalized (0..1) line boxes from top-left.
     */
    @PluginMethod
    public void recognizePageText(PluginCall call) {
        runRecognition(call, true);
    }

    /**
     * Used by scannedPageOcr.ts — returns pixel-space line boxes matching canvas width/height.
     */
    @PluginMethod
    public void recognizePageImageText(PluginCall call) {
        runRecognition(call, false);
    }

    private void runRecognition(PluginCall call, boolean normalizedCoords) {
        final String imageBase64 = call.getString("imageBase64");
        final String imageDataUrl = call.getString("imageDataUrl");
        final String nativeSafUri = call.getString("nativeSafUri");
        final int pageNumber = call.getInt("pageNumber", 1);
        final String requestedScript = call.getString("script", "auto");

        if (destroyed.get()) {
            call.reject("OCR plugin has been destroyed.");
            return;
        }
        executor.execute(() -> {
            if (destroyed.get()) {
                call.reject("OCR plugin has been destroyed.");
                return;
            }
            Bitmap bitmap = null;
            boolean handedToMlKit = false;
            try {
                bitmap = loadBitmap(imageBase64, imageDataUrl, nativeSafUri, pageNumber);
                if (bitmap == null) {
                    call.reject("No valid page image or readable PDF URI provided for OCR.");
                    return;
                }

                TextRecognizer recognizer = getLatinRecognizer();
                if (recognizer == null || destroyed.get()) {
                    call.reject("OCR plugin is shutting down.");
                    return;
                }

                final int imgW = Math.max(1, bitmap.getWidth());
                final int imgH = Math.max(1, bitmap.getHeight());
                final InputImage inputImage = InputImage.fromBitmap(bitmap, 0);
                final Bitmap bitmapToRecycle = bitmap;
                bitmap = null; // Ownership transferred to async ML Kit callback
                handedToMlKit = true;
                activeTasks.incrementAndGet();

                recognizer
                    .process(inputImage)
                    .addOnSuccessListener(visionText -> {
                        try {
                            if (!destroyed.get()) {
                                JSObject result = buildResultJson(
                                    visionText,
                                    imgW,
                                    imgH,
                                    normalizedCoords,
                                    requestedScript
                                );
                                call.resolve(result);
                            }
                        } finally {
                            if (!bitmapToRecycle.isRecycled()) {
                                bitmapToRecycle.recycle();
                            }
                            activeTasks.decrementAndGet();
                            closeRecognizerIfIdle();
                        }
                    })
                    .addOnFailureListener(err -> {
                        try {
                            if (!destroyed.get()) {
                                String msg = err != null && err.getMessage() != null
                                    ? err.getMessage()
                                    : "On-device ML Kit text recognition failed.";
                                call.reject(msg);
                            }
                        } finally {
                            if (!bitmapToRecycle.isRecycled()) {
                                bitmapToRecycle.recycle();
                            }
                            activeTasks.decrementAndGet();
                            closeRecognizerIfIdle();
                        }
                    });
            } catch (Throwable err) {
                if (bitmap != null && !bitmap.isRecycled()) {
                    bitmap.recycle();
                }
                if (!handedToMlKit && !destroyed.get()) {
                    String msg = err.getMessage() != null
                        ? err.getMessage()
                        : "Unexpected OCR error.";
                    call.reject(msg);
                }
            }
        });
    }

    private Bitmap loadBitmap(
        String imageBase64,
        String imageDataUrl,
        String nativeSafUri,
        int pageNumber
    ) throws IOException {
        String encoded = null;
        if (imageBase64 != null && !imageBase64.trim().isEmpty()) {
            encoded = imageBase64.trim();
        } else if (imageDataUrl != null && !imageDataUrl.trim().isEmpty()) {
            String trimmed = imageDataUrl.trim();
            int comma = trimmed.indexOf(',');
            encoded = comma >= 0 ? trimmed.substring(comma + 1) : trimmed;
        }

        if (encoded != null && !encoded.isEmpty()) {
            if (encoded.length() > MAX_BASE64_CHARS) {
                throw new IOException("OCR image payload exceeds maximum allowed size.");
            }
            byte[] decoded = Base64.decode(encoded, Base64.DEFAULT);
            if (decoded == null || decoded.length == 0 || decoded.length > MAX_IMAGE_BYTES) {
                throw new IOException("OCR image payload is empty or exceeds size limit.");
            }
            Bitmap decodedBitmap = BitmapFactory.decodeByteArray(decoded, 0, decoded.length);
            if (decodedBitmap == null) {
                throw new IOException("Could not decode image bytes for OCR.");
            }
            return ensureArgb8888WhiteBg(decodedBitmap);
        }

        if (nativeSafUri != null && !nativeSafUri.trim().isEmpty()) {
            return renderPdfPageFromSaf(getContext(), nativeSafUri.trim(), pageNumber);
        }

        return null;
    }

    private Bitmap renderPdfPageFromSaf(Context context, String uriString, int pageNumber)
        throws IOException {
        if (context == null) {
            throw new IOException("Android context unavailable for PDF OCR.");
        }
        Uri uri = Uri.parse(uriString);
        String scheme = uri.getScheme();
        if ("file".equalsIgnoreCase(scheme)) {
            if (uri.getPath() == null) {
                throw new IOException("Invalid file URI for OCR.");
            }
            File target = new File(uri.getPath()).getCanonicalFile();
            File importedRoot = new File(context.getFilesDir(), "imported_pdfs").getCanonicalFile();
            File cacheRoot = context.getCacheDir().getCanonicalFile();
            String targetPath = target.getPath();
            boolean allowed =
                targetPath.startsWith(importedRoot.getPath() + File.separator) ||
                targetPath.startsWith(cacheRoot.getPath() + File.separator);
            if (!allowed) {
                throw new IOException("File URI is outside app-private PDF storage.");
            }
        } else if (!"content".equalsIgnoreCase(scheme)) {
            throw new IOException("Unsupported URI scheme for PDF OCR.");
        }
        ParcelFileDescriptor pfd = context.getContentResolver().openFileDescriptor(uri, "r");
        if (pfd == null) {
            throw new IOException("Could not open PDF file descriptor for OCR.");
        }
        try (ParcelFileDescriptor descriptor = pfd;
             PdfRenderer renderer = new PdfRenderer(descriptor)) {
            int count = renderer.getPageCount();
            if (count <= 0) {
                throw new IOException("PDF contains no pages.");
            }
            int safeIndex = Math.max(0, Math.min(count - 1, pageNumber - 1));
            try (PdfRenderer.Page page = renderer.openPage(safeIndex)) {
                int baseW = Math.max(1, page.getWidth());
                int baseH = Math.max(1, page.getHeight());
                float scale = Math.min(2.2f, (float) MAX_RENDER_DIM_PX / Math.max(baseW, baseH));
                scale = Math.max(1.25f, scale);
                int targetW = Math.max(1, Math.round(baseW * scale));
                int targetH = Math.max(1, Math.round(baseH * scale));
                Bitmap out = Bitmap.createBitmap(targetW, targetH, Bitmap.Config.ARGB_8888);
                out.eraseColor(Color.WHITE);
                page.render(out, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY);
                return out;
            }
        }
    }

    private static Bitmap ensureArgb8888WhiteBg(Bitmap src) {
        if (src.getConfig() == Bitmap.Config.ARGB_8888 && !src.hasAlpha()) {
            return src;
        }
        Bitmap out = Bitmap.createBitmap(
            Math.max(1, src.getWidth()),
            Math.max(1, src.getHeight()),
            Bitmap.Config.ARGB_8888
        );
        Canvas canvas = new Canvas(out);
        canvas.drawColor(Color.WHITE);
        canvas.drawBitmap(src, 0, 0, null);
        src.recycle();
        return out;
    }

    private static JSObject buildResultJson(
        Text visionText,
        int imgW,
        int imgH,
        boolean normalizedCoords,
        String requestedScript
    ) {
        JSArray lines = new JSArray();
        JSArray boxes = new JSArray();
        StringBuilder fullTextBuilder = new StringBuilder();

        if (visionText != null) {
            for (Text.TextBlock block : visionText.getTextBlocks()) {
                for (Text.Line line : block.getLines()) {
                    String lineText = line.getText() == null ? "" : line.getText().trim();
                    if (lineText.isEmpty()) continue;

                    Rect box = line.getBoundingBox();
                    double x = box != null ? Math.max(0, box.left) : 0;
                    double y = box != null ? Math.max(0, box.top) : 0;
                    double w = box != null ? Math.max(1, box.width()) : imgW * 0.85;
                    double h = box != null ? Math.max(1, box.height()) : 16;

                    JSObject entry = new JSObject();
                    entry.put("text", lineText);
                    if (normalizedCoords) {
                        entry.put("x", Math.min(1.0, x / imgW));
                        entry.put("y", Math.min(1.0, y / imgH));
                        entry.put("width", Math.min(1.0, w / imgW));
                        entry.put("height", Math.min(1.0, h / imgH));
                    } else {
                        entry.put("x", x);
                        entry.put("y", y);
                        entry.put("width", w);
                        entry.put("height", h);
                    }
                    lines.put(entry);
                    boxes.put(entry);

                    if (fullTextBuilder.length() > 0) {
                        fullTextBuilder.append('\n');
                    }
                    fullTextBuilder.append(lineText);
                }
            }
        }

        String text = visionText != null && visionText.getText() != null && !visionText.getText().trim().isEmpty()
            ? visionText.getText().trim()
            : fullTextBuilder.toString().trim();

        JSObject out = new JSObject();
        out.put("provider", "android-mlkit");
        out.put("text", text);
        out.put("lines", lines);
        out.put("boxes", boxes);
        out.put("requestedScript", requestedScript != null ? requestedScript : "auto");
        out.put("arabicBundled", false);
        return out;
    }
}
