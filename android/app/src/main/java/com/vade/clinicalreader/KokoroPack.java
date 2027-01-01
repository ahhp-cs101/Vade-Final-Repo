package com.vade.clinicalreader;

import java.io.*;
import java.net.URL;
import java.security.MessageDigest;
import javax.net.ssl.HttpsURLConnection;
import org.apache.commons.compress.archivers.tar.TarArchiveEntry;
import org.apache.commons.compress.archivers.tar.TarArchiveInputStream;
import org.apache.commons.compress.compressors.bzip2.BZip2CompressorInputStream;

/** Only the fixed, authenticated model release can enter the native runtime. */
final class KokoroPack {
    static final String NAME = "kokoro-int8-multi-lang-v1_0";
    static final long SIZE = 132371493L;
    static final String SHA = "986f8279096a8feeba7debbb229c9d878cb52caed46ad53279b2a0557bf121d7";
    static final String SOURCE = "https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/" + NAME + ".tar.bz2";
    final File root;
    volatile int progress;
    volatile int unpackProgress;
    volatile boolean cancelled;

    KokoroPack(File base) { root = new File(base, NAME); }

    boolean installed() {
        return new File(root, SHA).isFile() && complete(root);
    }

    private static boolean complete(File dir) {
        return new File(dir, "model.int8.onnx").length() == 114260535L &&
            new File(dir, "tokens.txt").length() == 687 &&
            new File(dir, "voices.bin").length() == 28200960L &&
            new File(dir, "espeak-ng-data/phondata").length() > 0 &&
            new File(dir, "espeak-ng-data/en_dict").length() > 0 &&
            new File(dir, "espeak-ng-data/lang/gmw/en").length() > 0 &&
            new File(dir, "espeak-ng-data/lang/gmw/en-US").length() > 0;
    }

    void install() throws IOException {
        HttpsURLConnection connection = (HttpsURLConnection) new URL(SOURCE).openConnection();
        connection.setConnectTimeout(20000);
        connection.setReadTimeout(30000);
        connection.setRequestProperty("Accept-Encoding", "identity");
        try {
            if (connection.getResponseCode() != 200) throw new IOException("Download failed");
            try (InputStream in = new BufferedInputStream(connection.getInputStream())) {
                install(in);
            }
        } finally {
            connection.disconnect();
        }
    }

    void install(InputStream in) throws IOException {
        File base = root.getParentFile();
        File stage = new File(base, NAME + ".stage");
        File archive = new File(base, NAME + ".download");
        delete(stage);
        delete(archive);
        if (base.getUsableSpace() < 400_000_000L) throw new IOException("Insufficient space");
        try {
            download(in, archive);
            extract(archive, stage);
            check();
            if (!complete(stage) || !new File(stage, SHA).createNewFile()) throw new IOException("Incomplete pack");
            delete(root);
            if (!stage.renameTo(root)) throw new IOException("Install failed");
        } finally {
            delete(archive);
            delete(stage);
        }
    }

    private void check() throws InterruptedIOException {
        if (cancelled || Thread.currentThread().isInterrupted()) throw new InterruptedIOException();
    }

    void download(InputStream in, File archive) throws IOException {
        MessageDigest digest;
        try { digest = MessageDigest.getInstance("SHA-256"); }
        catch (java.security.NoSuchAlgorithmException impossible) { throw new IOException(impossible); }
        byte[] buf = new byte[65536];
        long bytes = 0;
        try (OutputStream out = new FileOutputStream(archive)) {
            for (int n; (n = in.read(buf)) != -1;) {
                check();
                bytes += n;
                if (bytes > SIZE) throw new IOException("Unexpected download size");
                digest.update(buf, 0, n);
                out.write(buf, 0, n);
                progress = (int)(100L * bytes / SIZE);
            }
        }
        StringBuilder hex = new StringBuilder();
        for (byte b : digest.digest()) hex.append(String.format("%02x", b & 255));
        if (bytes != SIZE || !SHA.contentEquals(hex)) throw new IOException("Invalid voice pack");
    }

    void extract(File archive, File stage) throws IOException {
        if (!stage.mkdir()) throw new IOException("Cannot stage voices");
        try (TarArchiveInputStream tar = new TarArchiveInputStream(new BZip2CompressorInputStream(
                new BufferedInputStream(new FileInputStream(archive), 65536)))) {
            byte[] buffer = new byte[65536];
            long bytes = 0;
            for (TarArchiveEntry e; (e = tar.getNextEntry()) != null;) {
                check();
                if (!e.isFile() || e.isLink() || e.isSymbolicLink() || !e.getName().startsWith(NAME + "/")) continue;
                String name = e.getName().substring(NAME.length() + 1);
                if (!name.startsWith("espeak-ng-data/") && !name.equals("model.int8.onnx") &&
                    !name.equals("tokens.txt") && !name.equals("voices.bin") &&
                    !name.toLowerCase(java.util.Locale.ROOT).startsWith("license")) continue;
                File target = new File(stage, name);
                if (!target.getCanonicalPath().startsWith(stage.getCanonicalPath() + "/"))
                    throw new IOException("Invalid model path");
                target.getParentFile().mkdirs();
                try (OutputStream out = new FileOutputStream(target)) {
                    for (int n; (n = tar.read(buffer)) != -1;) {
                        check();
                        bytes += n;
                        unpackProgress = (int)Math.min(99, bytes * 100 / 160465191L);
                        if (bytes > 250_000_000L) throw new IOException("Expanded model too large");
                        out.write(buffer, 0, n);
                    }
                }
            }
        }
    }

    static void delete(File file) throws IOException {
        File[] children = file.listFiles();
        if (children != null) for (File child : children) delete(child);
        if (file.exists() && !file.delete()) throw new IOException("Cannot remove model data");
    }
}
