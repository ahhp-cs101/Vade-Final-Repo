package com.vade.clinicalreader;

import android.content.BroadcastReceiver;
import android.content.Intent;
import android.media.AudioManager;
import org.junit.After;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.android.controller.ServiceController;
import org.robolectric.annotation.Config;
import org.robolectric.util.ReflectionHelpers;

import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

@RunWith(RobolectricTestRunner.class)
@Config(sdk = 34)
public class VadeSpeechServiceTest {
    private ServiceController<VadeSpeechService> controller;
    private VadeSpeechService service;
    private AudioManager.OnAudioFocusChangeListener focus;

    @Before public void interruptPlayback() {
        controller = Robolectric.buildService(VadeSpeechService.class).create();
        service = controller.get();
        focus = ReflectionHelpers.getField(service, "focusListener");
        VadeSpeechService.updateIfRunning("Test", "Page 1", true);
        assertTrue(playing());
        focus.onAudioFocusChange(AudioManager.AUDIOFOCUS_LOSS_TRANSIENT);
        assertFalse(playing());
    }

    @After public void destroy() {
        controller.destroy();
    }

    private boolean playing() {
        return ReflectionHelpers.getField(service, "currentIsPlaying");
    }

    @Test public void gainResumesInterruptedSpeech() {
        focus.onAudioFocusChange(AudioManager.AUDIOFOCUS_GAIN);
        assertTrue(playing());
    }

    @Test public void manualPauseCancelsResume() {
        VadeSpeechService.updateIfRunning("Test", "Page 1", false);
        focus.onAudioFocusChange(AudioManager.AUDIOFOCUS_GAIN);
        assertFalse(playing());
    }

    @Test public void permanentLossCancelsResume() {
        focus.onAudioFocusChange(AudioManager.AUDIOFOCUS_LOSS);
        focus.onAudioFocusChange(AudioManager.AUDIOFOCUS_GAIN);
        assertFalse(playing());
    }

    @Test public void headsetRemovalDuringInterruptionCancelsResume() {
        BroadcastReceiver noisy = ReflectionHelpers.getField(service, "becomingNoisyReceiver");
        noisy.onReceive(service, new Intent(AudioManager.ACTION_AUDIO_BECOMING_NOISY));
        focus.onAudioFocusChange(AudioManager.AUDIOFOCUS_GAIN);
        assertFalse(playing());
    }
}
