package com.vade.clinicalreader;

import android.content.ContentResolver;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import java.io.IOException;
import java.nio.channels.FileChannel;
import java.util.LinkedHashMap;

/** Eviction retires a descriptor; the last positional reader closes it. */
final class SafReadCache implements AutoCloseable {
    private static final int LIMIT = 2;
    private final LinkedHashMap<String, Entry> entries = new LinkedHashMap<>(4, 0.75f, true);
    private boolean closed;
    private long generation;

    private static final class Entry {
        final FileChannel channel;
        int readers;
        boolean retired;

        Entry(ParcelFileDescriptor descriptor) {
            channel = new ParcelFileDescriptor.AutoCloseInputStream(descriptor).getChannel();
        }

        void closeIfIdle() {
            if (retired && readers == 0) {
                try { channel.close(); } catch (IOException ignored) {}
            }
        }
    }

    final class Lease implements AutoCloseable {
        private final Entry entry;
        private boolean released;
        final FileChannel channel;

        private Lease(Entry entry) {
            this.entry = entry;
            entry.readers++;
            channel = entry.channel;
        }

        @Override public void close() {
            synchronized (SafReadCache.this) {
                if (released) return;
                released = true;
                entry.readers--;
                entry.closeIfIdle();
            }
        }
    }

    Lease acquire(ContentResolver resolver, Uri uri) throws IOException {
        String key = uri.toString();
        long before;
        synchronized (this) {
            if (closed) throw new IOException("PDF cache closed");
            Entry hit = entries.get(key);
            if (hit != null && hit.channel.isOpen()) return new Lease(hit);
            before = generation;
        }
        ParcelFileDescriptor fd = resolver.openFileDescriptor(uri, "r");
        if (fd == null) throw new IOException("Unable to open PDF descriptor");
        synchronized (this) {
            if (closed || before != generation) {
                fd.close();
                throw new IOException("PDF invalidated during open");
            }
            Entry hit = entries.get(key);
            if (hit != null && hit.channel.isOpen()) {
                fd.close();
                return new Lease(hit);
            }
            Entry fresh = new Entry(fd);
            entries.put(key, fresh);
            if (entries.size() > LIMIT) retire(entries.keySet().iterator().next());
            return new Lease(fresh);
        }
    }

    private void retire(String key) {
        Entry removed = entries.remove(key);
        if (removed != null) {
            removed.retired = true;
            removed.closeIfIdle();
        }
    }

    synchronized void invalidate(String key) {
        generation++;
        retire(key);
    }

    @Override public synchronized void close() {
        closed = true;
        while (!entries.isEmpty()) retire(entries.keySet().iterator().next());
    }
}
