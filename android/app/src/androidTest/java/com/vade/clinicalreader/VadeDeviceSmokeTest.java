package com.vade.clinicalreader;

import android.media.AudioManager;
import android.media.MediaPlayer;
import android.speech.tts.TextToSpeech;
import android.os.SystemClock;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import java.lang.reflect.Field;
import java.lang.ref.WeakReference;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.TimeUnit;
import org.junit.Test;
import org.junit.runner.RunWith;
import static org.junit.Assert.*;
import static org.junit.Assume.assumeTrue;

/** Exercises the packaged app and real Capacitor bridge in a separate sandbox. */
@RunWith(AndroidJUnit4.class)
public class VadeDeviceSmokeTest {
    private ActivityScenario<MainActivity> app;

    private String js(String expression) throws Exception {
        ArrayBlockingQueue<String> reply = new ArrayBlockingQueue<>(1);
        app.onActivity(activity -> activity.getBridge().getWebView()
            .evaluateJavascript(expression, reply::offer));
        String value = reply.poll(5, TimeUnit.SECONDS);
        assertNotNull("WebView did not respond", value);
        return value;
    }

    private void await(String condition) throws Exception {
        long deadline = SystemClock.elapsedRealtime() + 15000;
        do {
            if ("true".equals(js("Boolean(" + condition + ")"))) return;
            SystemClock.sleep(100);
        } while (SystemClock.elapsedRealtime() < deadline);
        fail("Timed out waiting for " + condition);
    }

    private void focus(int change) throws Exception {
        Field instance = VadeSpeechService.class.getDeclaredField("activeInstance");
        instance.setAccessible(true);
        Field listener = VadeSpeechService.class.getDeclaredField("focusListener");
        listener.setAccessible(true);
        long deadline = SystemClock.elapsedRealtime() + 5000;
        while (instance.get(null) == null && SystemClock.elapsedRealtime() < deadline) {
            SystemClock.sleep(100);
        }
        Object service = instance.get(null);
        assertNotNull("Speech service unavailable; check installed Android voice", service);
        AudioManager.OnAudioFocusChangeListener callback =
            (AudioManager.OnAudioFocusChangeListener) listener.get(service);
        app.onActivity(activity -> callback.onAudioFocusChange(change));
    }

    private void awaitPlayback(boolean expected) throws Exception {
        Field active = NativeTtsPlugin.class.getDeclaredField("activePluginRef");
        Field wav = NativeTtsPlugin.class.getDeclaredField("wavPlayer");
        Field tts = NativeTtsPlugin.class.getDeclaredField("tts");
        active.setAccessible(true);
        wav.setAccessible(true);
        tts.setAccessible(true);
        Object plugin = ((WeakReference<?>) active.get(null)).get();
        assertNotNull("Missing native speech plugin", plugin);
        long deadline = SystemClock.elapsedRealtime() + 15000;
        do {
            MediaPlayer player = (MediaPlayer) wav.get(plugin);
            TextToSpeech engine = (TextToSpeech) tts.get(plugin);
            try {
                boolean playing = player != null ? player.isPlaying() && player.getCurrentPosition() > 0
                    : engine != null && engine.isSpeaking();
                if (playing == expected) return;
            } catch (IllegalStateException releasedBetweenChunks) {
                // Re-read the player after a chunk transition.
            }
            SystemClock.sleep(100);
        } while (SystemClock.elapsedRealtime() < deadline);
        fail("Native playback did not become " + (expected ? "active" : "paused"));
    }

    @Test public void summariesAndInterruptedSpeech() throws Exception {
        assumeTrue("com.vade.clinicalreader.devicetest".equals(
            InstrumentationRegistry.getInstrumentation().getTargetContext().getPackageName()));
        try (ActivityScenario<MainActivity> scenario = ActivityScenario.launch(MainActivity.class)) {
            app = scenario;
            await("document.querySelector('[data-testid=first-run-setup-view], nav button')");
            js("""
                (() => {
                  window.seedingDeviceTest = true;
                  const request = indexedDB.open('vade_offline_library_v1');
                  request.onsuccess = () => {
                    const db = request.result;
                    if (db.version !== 9) return;
                    const tx = db.transaction(['books','study_notes','study_note_summaries'],'readwrite');
                    tx.objectStore('books').put({id:'probe',title:'Test volume',fileName:'probe.pdf',
                      fileSizeBytes:0,totalPages:2,addedAt:1,lastViewedPage:1,coreStartPage:1,coreEndPage:2,
                      detectionMethod:'outline',unsavedAnnotationCount:0,topics:[{id:'topic',bookId:'probe',
                      title:'Test chapter',startPage:1,endPage:2,pageCount:2,depth:1,excluded:false,status:'unread',readCount:0}]});
                    const content = 'This is a synthetic playback test. '.repeat(40);
                    for(let i=0;i<200;i++){
                      const note={id:'probe'+i,title:'Test note '+i,tags:[],bookCitations:[],createdAt:1,updatedAt:200-i};
                      tx.objectStore('study_notes').put({...note,content});
                      tx.objectStore('study_note_summaries').put({...note,wordCount:240,contentLength:content.length,citedBookIds:[]});
                    }
                    tx.oncomplete = () => {
                      db.close();
                      localStorage.vade_settings_v1=JSON.stringify({version:1,values:{startup:'library'},favorites:[],
                        books:{},weekdays:[1,2,3,4,5],profiles:[],accentColor:'#1e4d45'});
                      location.reload();
                    };
                  };
                })()
                """);
            await("!window.seedingDeviceTest && document.querySelector('[data-testid=book-actions-btn-probe]')");
            js("""
                window.reads={};
                const originalRead=IDBObjectStore.prototype.getAll;
                IDBObjectStore.prototype.getAll=function(...args){
                  reads[this.name]=(reads[this.name]||0)+1;
                  return originalRead.apply(this,args);
                };
                window.tab=name=>[...document.querySelectorAll('nav button')]
                  .find(b=>b.offsetWidth && b.textContent.includes(name)).click();
                tab('Explore')
                """);
            await("reads.study_note_summaries > 0");
            assertEquals("0", js("reads.study_notes || 0"));
            js("tab('Notebook')");
            await("document.querySelector('[data-testid=study-note-list-item-probe0]')");
            assertEquals("1", js("reads.study_notes"));
            js("document.querySelector('[data-testid=study-note-list-item-probe0]').click()");
            String button = "document.querySelector('[data-testid=study-note-tts-btn]')";
            await(button);
            js(button + ".click()");
            String playing = button + "?.getAttribute('aria-label') === 'Pause Follow & Listen'";
            String paused = "document.querySelector('[aria-label=\"Stop note read aloud\"]') && !(" + playing + ")";
            await(playing);
            awaitPlayback(true);
            focus(AudioManager.AUDIOFOCUS_LOSS_TRANSIENT);
            await(paused);
            // Allow a delayed JS metadata echo to reach the service before gain.
            SystemClock.sleep(1000);
            awaitPlayback(false);
            focus(AudioManager.AUDIOFOCUS_GAIN);
            await(playing);
            awaitPlayback(true);
            js(button + ".click()");
            await(paused);
            focus(AudioManager.AUDIOFOCUS_GAIN);
            SystemClock.sleep(750);
            awaitPlayback(false);
            assertEquals("true", js("Boolean(" + paused + ")"));
            js("document.querySelector('[aria-label=\"Stop note read aloud\"]').click()");
        }
    }
}
