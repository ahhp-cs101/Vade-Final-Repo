package com.vade.clinicalreader;

import android.content.Context;
import android.net.Uri;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Locale;

/** Private imports support rename. SAF providers only promise a stream, so keep a rollback copy. */
final class PdfFileCommit {
    private PdfFileCommit() {}

    interface Document {
        InputStream read() throws Exception;
        OutputStream truncate() throws Exception;
    }

    static File importedFile(Context context, Uri uri) throws IOException {
        if (!"file".equals(uri.getScheme()) || uri.getPath() == null ||
            (uri.getAuthority() != null && !uri.getAuthority().isEmpty())) {
            throw new IOException("Invalid private PDF URI");
        }
        File root = new File(context.getFilesDir(), "imported_pdfs").getCanonicalFile();
        File file = new File(uri.getPath()).getCanonicalFile();
        if (!root.equals(file.getParentFile()) || !file.isFile() ||
            !file.getName().toLowerCase(Locale.ROOT).endsWith(".pdf")) {
            throw new IOException("Expected a private imported PDF");
        }
        return file;
    }

    static void checkPdf(File file, long expected) throws IOException {
        if (expected <= 0 || file.length() != expected) {
            throw new IOException("PDF size changed. Reopen or relink it before saving.");
        }
        try (FileInputStream in = new FileInputStream(file)) {
            byte[] prefix = new byte[1024];
            int n = in.read(prefix);
            if (n < 5 || !new String(prefix, 0, n, StandardCharsets.ISO_8859_1).contains("%PDF-")) {
                throw new IOException("Expected PDF data");
            }
        }
    }

    static void replacePrivate(File target, File staged, long originalSize, long newSize) throws IOException {
        checkPdf(staged, newSize);
        checkPdf(target, originalSize);
        // Both files live on the app's private filesystem. Never fall back to truncation.
        if (!staged.renameTo(target)) throw new IOException("Could not replace private PDF");
    }

    private static void copy(InputStream in, OutputStream out, long expected) throws IOException {
        if (in == null || out == null) throw new IOException("Provider denied PDF stream access");
        byte[] buffer = new byte[64 * 1024];
        long total = 0;
        int count;
        while ((count = in.read(buffer)) != -1) {
            total += count;
            if (total > expected || count == 0) throw new IOException("PDF size changed during save");
            out.write(buffer, 0, count);
        }
        if (total != expected) throw new IOException("Incomplete PDF stream");
        out.flush();
    }

    private static void write(Document document, File source, long size) throws Exception {
        try (InputStream in = new FileInputStream(source); OutputStream out = document.truncate()) {
            copy(in, out, size);
        }
    }

    static void replaceDocument(Document document, File recoveryDir, File staged,
                                long originalSize, long newSize) throws Exception {
        checkPdf(staged, newSize);
        if (originalSize <= 0) throw new IOException("Original PDF size unknown");
        File original = File.createTempFile("pdf-recovery-", ".pdf", recoveryDir);
        boolean keep = false;
        try {
            try (InputStream in = document.read(); FileOutputStream out = new FileOutputStream(original)) {
                copy(in, out, originalSize);
                out.getFD().sync();
            }
            checkPdf(original, originalSize);
            try {
                write(document, staged, newSize);
            } catch (Exception failure) {
                try {
                    write(document, original, originalSize);
                } catch (Exception rollback) {
                    keep = true;
                    failure.addSuppressed(rollback);
                    throw new IOException("Provider failed to save and restore. Original retained at "
                        + original.getAbsolutePath(), failure);
                }
                throw new IOException("Save failed. Original PDF restored.", failure);
            }
        } finally {
            if (!keep) original.delete();
        }
    }
}
