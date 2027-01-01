package com.vade.clinicalreader;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.IOException;
import java.io.InterruptedIOException;
import org.junit.Rule;
import org.junit.Test;
import org.junit.rules.TemporaryFolder;
import static org.junit.Assert.*;

public class KokoroPackTest {
    @Rule public TemporaryFolder folder = new TemporaryFolder();

    @Test public void shortDownloadLeavesNoPartialInstall() throws Exception {
        KokoroPack pack = new KokoroPack(folder.getRoot());
        assertThrows(IOException.class, () -> pack.install(new ByteArrayInputStream(new byte[2048])));
        assertFalse(pack.installed());
        assertEquals(0, folder.getRoot().list().length);
    }

    @Test public void cancellationCleansUpAndPreservesUnrelatedFiles() throws Exception {
        File sibling = folder.newFile("unrelated");
        KokoroPack pack = new KokoroPack(folder.getRoot());
        pack.cancelled = true;
        assertThrows(InterruptedIOException.class, () -> pack.install(new ByteArrayInputStream(new byte[100])));
        assertFalse(pack.installed());
        assertTrue(sibling.isFile());
        assertEquals(1, folder.getRoot().list().length);
    }

    @Test public void markerAloneCannotActivateAPartialModel() throws Exception {
        KokoroPack pack = new KokoroPack(folder.getRoot());
        assertTrue(pack.root.mkdirs());
        assertTrue(new File(pack.root, KokoroPack.SHA).createNewFile());
        assertFalse(pack.installed());
    }
}
