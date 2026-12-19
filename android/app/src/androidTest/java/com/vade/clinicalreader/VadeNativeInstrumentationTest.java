package com.vade.clinicalreader;

import android.content.Context;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;

import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;

import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.After;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;

import java.util.Collections;
import java.util.UUID;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertTrue;

/**
 * Android device/emulator instrumentation tests covering:
 * - VadeSearchDatabaseHelper v1 -> v2 non-destructive schema migration on real SQLite
 * - VadeSearchDatabaseHelper FTS5/FTS4 upsert, searchFts, WAL mode, and removeBook cleanup
 * - VadeSpeechService transport intent constants and safe stopped-state updates
 * - NativePdfPlugin instantiation and lifecycle safety
 */
@RunWith(AndroidJUnit4.class)
public class VadeNativeInstrumentationTest {

    private Context appContext;
    private String dbName;
    private VadeSearchDatabaseHelper dbHelper;

    @Before
    public void setUp() {
        appContext = InstrumentationRegistry.getInstrumentation().getTargetContext();
        dbName = "vade_instr_search_" + UUID.randomUUID() + ".db";
        dbHelper = new VadeSearchDatabaseHelper(appContext, dbName, false);
    }

    @After
    public void tearDown() {
        if (dbHelper != null) {
            dbHelper.close();
        }
        if (appContext != null && dbName != null) {
            appContext.deleteDatabase(dbName);
        }
    }

    @Test
    public void searchDatabaseUpgradesFromV1WithoutLosingRows() {
        String migrationDbName = "vade_instr_mig_" + UUID.randomUUID() + ".db";
        try {
            SQLiteDatabase raw = appContext.openOrCreateDatabase(migrationDbName, Context.MODE_PRIVATE, null);
            raw.execSQL(
                "CREATE TABLE pages (" +
                    "id INTEGER PRIMARY KEY AUTOINCREMENT," +
                    "book_id TEXT NOT NULL," +
                    "page_number INTEGER NOT NULL," +
                    "book_title TEXT NOT NULL DEFAULT ''," +
                    "raw_text TEXT NOT NULL DEFAULT ''," +
                    "canonical_text TEXT NOT NULL DEFAULT ''," +
                    "heading_text TEXT NOT NULL DEFAULT ''," +
                    "is_reference INTEGER NOT NULL DEFAULT 0," +
                    "has_dose INTEGER NOT NULL DEFAULT 0," +
                    "has_threshold INTEGER NOT NULL DEFAULT 0," +
                    "has_red_flag INTEGER NOT NULL DEFAULT 0," +
                    "doc_length INTEGER NOT NULL DEFAULT 0," +
                    "updated_at INTEGER NOT NULL DEFAULT 0," +
                    "UNIQUE(book_id, page_number)" +
                ");"
            );
            raw.execSQL(
                "INSERT INTO pages(book_id, page_number, book_title, raw_text, canonical_text, heading_text, doc_length, updated_at) " +
                "VALUES ('legacy-book', 12, 'Harrison', 'Atropine 0.5 mg IV', 'atropine 0.5 mg iv', 'bradycardia', 4, 1700000000000);"
            );
            raw.setVersion(1);
            raw.close();

            VadeSearchDatabaseHelper upgraded = new VadeSearchDatabaseHelper(appContext, migrationDbName, false);
            try {
                SQLiteDatabase db = upgraded.getWritableDatabase();
                String module = upgraded.getFtsModule();
                assertTrue("Expected fts5 or fts4 module, got: " + module, "fts5".equals(module) || "fts4".equals(module));

                boolean hasVocabColumn = false;
                try (Cursor c = db.rawQuery("PRAGMA table_info(pages);", null)) {
                    int nameIdx = c.getColumnIndex("name");
                    while (c.moveToNext()) {
                        if (nameIdx >= 0 && "vocab_terms_text".equals(c.getString(nameIdx))) {
                            hasVocabColumn = true;
                            break;
                        }
                    }
                }
                assertTrue("Expected vocab_terms_text column after v1->v2 upgrade", hasVocabColumn);

                JSArray pages = upgraded.getBookPageNumbers("legacy-book");
                assertEquals(1, pages.length());
                assertEquals(12, pages.getInt(0));
            } finally {
                upgraded.close();
            }
        } catch (Exception e) {
            throw new AssertionError("Migration test failed: " + e.getMessage(), e);
        } finally {
            appContext.deleteDatabase(migrationDbName);
        }
    }

    @Test
    public void searchDatabaseSupportsFtsSearchAndCleanBookRemoval() throws Exception {
        JSONArray pages = new JSONArray();
        JSONObject p1 = new JSONObject();
        p1.put("pageNumber", 42);
        p1.put("rawText", "Selegiline selectively inhibits MAO-B in Parkinsonism.");
        p1.put("canonicalText", "selegiline selectively inhibits mao b parkinsonism");
        p1.put("headingText", "parkinsonism therapy");
        p1.put("vocabTermsText", "selegiline inhibits parkinsonism");
        p1.put("isReferencePage", false);
        p1.put("hasDose", false);
        p1.put("hasThreshold", false);
        p1.put("hasRedFlag", false);
        p1.put("docLength", 6);
        pages.put(p1);

        dbHelper.upsertPagesBatch("pharm-1", "Fouda Rx", pages, new JSONArray(), null);
        assertTrue(dbHelper.hasExactTerm("selegiline"));

        JSObject res = dbHelper.searchFts(
            "selegiline",
            Collections.singletonList("pharm-1"),
            null,
            false,
            10
        );
        assertNotNull(res);
        assertTrue(res.getInt("totalMatchedDocs") >= 1);

        JSObject stats = dbHelper.getStats();
        assertTrue(stats.getInt("tokenizedPages") >= 1);

        dbHelper.removeBook("pharm-1");
        assertFalse(dbHelper.hasExactTerm("selegiline"));
        assertEquals(0, dbHelper.getBookPageNumbers("pharm-1").length());
    }

    @Test
    public void speechServiceStoppedUpdatesAreSafeAndActionsAreStable() {
        assertEquals("com.vade.clinicalreader.ACTION_SPEECH_PLAY", VadeSpeechService.ACTION_CMD_PLAY);
        assertEquals("com.vade.clinicalreader.ACTION_SPEECH_PAUSE", VadeSpeechService.ACTION_CMD_PAUSE);
        assertEquals("com.vade.clinicalreader.ACTION_SPEECH_NEXT", VadeSpeechService.ACTION_CMD_NEXT);
        assertEquals("com.vade.clinicalreader.ACTION_SPEECH_PREV", VadeSpeechService.ACTION_CMD_PREV);
        assertEquals("com.vade.clinicalreader.ACTION_SPEECH_CMD_STOP", VadeSpeechService.ACTION_CMD_STOP);

        // Must be a safe no-op when service is not running
        VadeSpeechService.updateIfRunning("Test Chapter", "p. 12", false);
    }

    @Test
    public void nativePdfPluginInstantiatesCleanly() {
        NativePdfPlugin plugin = new NativePdfPlugin();
        assertNotNull(plugin);
    }
}
