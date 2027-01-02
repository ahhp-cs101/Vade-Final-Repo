package com.vade.clinicalreader;

import android.content.Context;
import android.content.Intent;
import android.media.AudioAttributes;
import android.media.AudioFormat;
import android.media.AudioManager;
import android.media.AudioTrack;
import android.media.MediaPlayer;
import android.media.PlaybackParams;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.lang.ref.WeakReference;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Capacitor Plugin for Offline Android TextToSpeech + Lock-Screen MediaSession.
 *
 * Supports:
 * - Selecting among installed Android TTS engines (Google TTS, Samsung TTS, RHVoice, eSpeak, etc.)
 * - Listing and applying installed device voices + pitch & playback speed controls
 * - English narration using the selected voice or an installed English variant
 * - Opening Android Text-to-Speech system settings directly when no usable voice/engine is ready
 * - Real-time word-range progress (`ttsProgress`), completion (`ttsDone`), and media controls (`mediaAction`)
 */
@CapacitorPlugin(name = "NativeTts")
public class NativeTtsPlugin extends Plugin {

    private static volatile WeakReference<NativeTtsPlugin> activePluginRef =
        new WeakReference<>(null);

    private static final long INIT_WAIT_TIMEOUT_MS = 2500L;
    private static final int MAX_VOICES_TO_EXPOSE = 300;

    private final Object ttsLock = new Object();
    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private final List<PluginCall> pendingCapabilityCalls = new ArrayList<>();

    private TextToSpeech tts;
    private int initGeneration = 0;
    private volatile boolean ttsInitialized = false;
    private volatile boolean ttsAvailable = false;
    private volatile boolean needsTtsSetup = false;
    private volatile String lastErrorReason = null;
    private String requestedEnginePackage = null;
    private String activeVoiceId = null;
    private boolean explicitVoice;
    private String activeLocaleTag = null;

    private static final long MIN_SILENCE_MS = 20L;
    private static final long MAX_SILENCE_MS = 2000L;

    private static final class PendingTtsRequest {
        final String utteranceId;
        final String text;
        final long silenceDurationMs;
        final boolean isSilence;
        final float rate;
        final float pitch;
        final String voiceId;
        final String langHint;
        final int queueMode;

        static PendingTtsRequest speech(
            String utteranceId,
            String text,
            float rate,
            float pitch,
            String voiceId,
            String langHint,
            int queueMode
        ) {
            return new PendingTtsRequest(utteranceId, text, 0L, false, rate, pitch, voiceId, langHint, queueMode);
        }

        static PendingTtsRequest silence(String utteranceId, long durationMs, int queueMode) {
            return new PendingTtsRequest(utteranceId, null, durationMs, true, 1.0f, 1.0f, null, null, queueMode);
        }

        private PendingTtsRequest(
            String utteranceId,
            String text,
            long silenceDurationMs,
            boolean isSilence,
            float rate,
            float pitch,
            String voiceId,
            String langHint,
            int queueMode
        ) {
            this.utteranceId = utteranceId;
            this.text = text;
            this.silenceDurationMs = silenceDurationMs;
            this.isSilence = isSilence;
            this.rate = rate;
            this.pitch = pitch;
            this.voiceId = voiceId;
            this.langHint = langHint;
            this.queueMode = queueMode;
        }
    }

    private final List<PendingTtsRequest> pendingRequests = new ArrayList<>();
    private final Map<String, PendingSynthRequest> pendingSynths = new HashMap<>();
    private final ExecutorService audioExecutor = Executors.newSingleThreadExecutor();
    private float lastAppliedRate = -1f;
    private float lastAppliedPitch = -1f;
    private volatile float currentVolume = 1.0f;

    private MediaPlayer wavPlayer;
    private String activeWavUtteranceId = null;
    private volatile boolean wavProgressRunning = false;

    // Never share clips between voices, even when two voices have the same locale.
    private record MultiKey(int generation, String voice, String locale, float pitch, String text) {}
    private final android.util.LruCache<MultiKey, byte[]> multiClips =
        new android.util.LruCache<>(6 * 1024 * 1024) {
            @Override protected int sizeOf(MultiKey key, byte[] value) { return value.length; }
        };
    private final Runnable expireMultiClips = multiClips::evictAll;

    private static final class PendingSynthRequest {
        final PluginCall call;
        final File outputFile;
        final MultiKey key;
        final boolean cacheOnly;
        PendingSynthRequest(PluginCall call, File outputFile, MultiKey key, boolean cacheOnly) {
            this.call = call;
            this.outputFile = outputFile;
            this.key = key;
            this.cacheOnly = cacheOnly;
        }
    }

    private final Runnable wavProgressTick = new Runnable() {
        @Override
        public void run() {
            MediaPlayer mp;
            String uttId;
            synchronized (ttsLock) {
                if (!wavProgressRunning || wavPlayer == null || activeWavUtteranceId == null) {
                    return;
                }
                mp = wavPlayer;
                uttId = activeWavUtteranceId;
            }
            try {
                if (mp.isPlaying()) {
                    JSObject ev = new JSObject();
                    ev.put("utteranceId", uttId);
                    ev.put("positionMs", Math.max(0, mp.getCurrentPosition()));
                    ev.put("durationMs", Math.max(0, mp.getDuration()));
                    notifyListeners("wavProgress", ev);
                }
            } catch (Throwable ignored) {
                // Ignore transient state errors
            }
            if (wavProgressRunning) {
                mainHandler.postDelayed(this, 60L);
            }
        }
    };


    public static void emitMediaActionFromService(String action) {
        NativeTtsPlugin plugin = activePluginRef.get();
        if (plugin == null || action == null) return;
        JSObject payload = new JSObject();
        payload.put("action", action);
        plugin.notifyListeners("mediaAction", payload);
    }

    @Override
    public void load() {
        super.load();
        activePluginRef = new WeakReference<>(this);
        initTextToSpeech(null, false);
    }

    @Override
    protected void handleOnResume() {
        super.handleOnResume();
        // MultiTTS can change its voice mapping outside Vade.
        multiClips.evictAll();
        // If TTS previously needed setup, re-probe when user returns from Android TTS Settings
        boolean shouldReprobe;
        synchronized (ttsLock) {
            shouldReprobe = ttsInitialized && !ttsAvailable;
        }
        if (shouldReprobe) {
            initTextToSpeech(requestedEnginePackage, true);
        }
    }

    private static String normalizeOptionalString(String raw) {
        if (raw == null) return null;
        String trimmed = raw.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private static int parseQueueMode(String rawMode) {
        if (rawMode != null && "add".equalsIgnoreCase(rawMode.trim())) {
            return TextToSpeech.QUEUE_ADD;
        }
        return TextToSpeech.QUEUE_FLUSH;
    }

    private static long clampSilenceDuration(long durationMs) {
        return Math.max(MIN_SILENCE_MS, Math.min(MAX_SILENCE_MS, durationMs));
    }

    private void initTextToSpeech(String engineOverride, boolean forceReinit) {
        TextToSpeech oldTtsToShutdown = null;
        int myGeneration;
        String targetEngine;

        synchronized (ttsLock) {
            String normalizedEngine = normalizeOptionalString(engineOverride);
            boolean engineChanged = engineOverride != null
                && ((normalizedEngine == null && requestedEnginePackage != null)
                    || (normalizedEngine != null && !normalizedEngine.equals(requestedEnginePackage)));

            if (tts != null && !forceReinit && !engineChanged) {
                return;
            }

            if (engineOverride != null) {
                requestedEnginePackage = normalizedEngine;
            }
            targetEngine = requestedEnginePackage;

            oldTtsToShutdown = tts;
            tts = null;
            initGeneration += 1;
            multiClips.evictAll();
            myGeneration = initGeneration;
            ttsInitialized = false;
            ttsAvailable = false;
            needsTtsSetup = false;
            lastErrorReason = null;
            activeVoiceId = null;
            explicitVoice = false;
            activeLocaleTag = null;
            lastAppliedRate = -1f;
            lastAppliedPitch = -1f;
        }

        if (oldTtsToShutdown != null) {
            try {
                oldTtsToShutdown.stop();
                oldTtsToShutdown.shutdown();
            } catch (Throwable ignored) {
                // Ignore cleanup failure
            }
        }

        try {
            Context appCtx = getContext().getApplicationContext();
            TextToSpeech.OnInitListener listener = status -> onTtsEngineInitialized(myGeneration, status);
            TextToSpeech created = targetEngine != null
                ? new TextToSpeech(appCtx, listener, targetEngine)
                : new TextToSpeech(appCtx, listener);
            synchronized (ttsLock) {
                if (myGeneration == initGeneration) {
                    tts = created;
                } else {
                    try {
                        created.shutdown();
                    } catch (Throwable ignored) {
                        // Ignore stale instance
                    }
                }
            }
        } catch (Throwable err) {
            synchronized (ttsLock) {
                if (myGeneration == initGeneration) {
                    ttsInitialized = true;
                    ttsAvailable = false;
                    needsTtsSetup = true;
                    lastErrorReason = "missing_engine";
                }
            }
            flushPendingCapabilityCalls();
        }
    }

    private void onTtsEngineInitialized(int generation, int status) {
        List<PendingTtsRequest> toDispatch = new ArrayList<>();
        String failedReason = null;

        synchronized (ttsLock) {
            if (generation != initGeneration) {
                return;
            }
            ttsInitialized = true;
            if (status == TextToSpeech.SUCCESS && tts != null) {
                try {
                    tts.setAudioAttributes(
                        new AudioAttributes.Builder()
                            .setUsage(AudioAttributes.USAGE_MEDIA)
                            .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                            .build()
                    );
                } catch (Throwable ignored) {
                    // Older/custom engines may ignore custom attributes
                }
                configureProgressListener(tts);
                String firstVoice = null;
                String firstLang = null;
                for (PendingTtsRequest req : pendingRequests) {
                    if (!req.isSilence) {
                        firstVoice = req.voiceId;
                        firstLang = req.langHint;
                        break;
                    }
                }
                boolean configured = configureLanguageAndVoiceLocked(tts, firstVoice, firstLang);
                ttsAvailable = configured;
                needsTtsSetup = !configured;
                if (!configured) {
                    List<TextToSpeech.EngineInfo> engines = safeGetEngines(tts);
                    lastErrorReason = engines.isEmpty() ? "missing_engine" : "missing_voice_data";
                    failedReason = lastErrorReason;
                } else {
                    lastErrorReason = null;
                }
                if (!pendingRequests.isEmpty()) {
                    toDispatch.addAll(pendingRequests);
                    pendingRequests.clear();
                }
            } else {
                ttsAvailable = false;
                needsTtsSetup = true;
                List<TextToSpeech.EngineInfo> engines = tts != null ? safeGetEngines(tts) : Collections.emptyList();
                lastErrorReason = engines.isEmpty() ? "missing_engine" : "init_failed";
                failedReason = lastErrorReason;
                if (!pendingRequests.isEmpty()) {
                    toDispatch.addAll(pendingRequests);
                    pendingRequests.clear();
                }
            }
        }

        flushPendingCapabilityCalls();

        if (!toDispatch.isEmpty()) {
            if (failedReason != null) {
                for (PendingTtsRequest req : toDispatch) {
                    JSObject ev = new JSObject();
                    ev.put("utteranceId", req.utteranceId);
                    ev.put("completed", false);
                    ev.put("error", failedReason);
                    notifyListeners("ttsDone", ev);
                }
            } else {
                for (int i = 0; i < toDispatch.size(); i++) {
                    PendingTtsRequest req = toDispatch.get(i);
                    int mode = i == 0 ? req.queueMode : TextToSpeech.QUEUE_ADD;
                    boolean started = req.isSilence
                        ? playSilenceInternal(req.utteranceId, req.silenceDurationMs, mode)
                        : speakInternal(req.utteranceId, req.text, req.rate, req.pitch, req.voiceId, req.langHint, mode);
                    if (!started) {
                        JSObject ev = new JSObject();
                        ev.put("utteranceId", req.utteranceId);
                        ev.put("completed", false);
                        ev.put("error", "tts_speak_failed");
                        notifyListeners("ttsDone", ev);
                    }
                }
            }
        }
    }

    private void configureProgressListener(TextToSpeech instance) {
        instance.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override
            public void onStart(String utteranceId) {
                JSObject ev = new JSObject();
                ev.put("utteranceId", utteranceId);
                ev.put("startChar", 0);
                ev.put("endChar", 0);
                notifyListeners("ttsProgress", ev);
            }

            @Override
            public void onRangeStart(String utteranceId, int start, int end, int frame) {
                JSObject ev = new JSObject();
                ev.put("utteranceId", utteranceId);
                ev.put("startChar", Math.max(0, start));
                ev.put("endChar", Math.max(start, end));
                notifyListeners("ttsProgress", ev);
            }

            @Override
            public void onDone(String utteranceId) {
                PendingSynthRequest synth = takePendingSynth(utteranceId);
                if (synth != null) {
                    resolveSynthRequestAsync(synth, true, null);
                    return;
                }
                JSObject ev = new JSObject();
                ev.put("utteranceId", utteranceId);
                ev.put("completed", true);
                notifyListeners("ttsDone", ev);
            }

            @Override
            @Deprecated
            public void onError(String utteranceId) {
                PendingSynthRequest synth = takePendingSynth(utteranceId);
                if (synth != null) {
                    resolveSynthRequestAsync(synth, false, "tts_error");
                    return;
                }
                JSObject ev = new JSObject();
                ev.put("utteranceId", utteranceId);
                ev.put("completed", false);
                ev.put("error", "tts_error");
                notifyListeners("ttsDone", ev);
            }

            @Override
            public void onError(String utteranceId, int errorCode) {
                PendingSynthRequest synth = takePendingSynth(utteranceId);
                if (synth != null) {
                    resolveSynthRequestAsync(synth, false, "tts_error_" + errorCode);
                    return;
                }
                JSObject ev = new JSObject();
                ev.put("utteranceId", utteranceId);
                ev.put("completed", false);
                ev.put("error", "tts_error_" + errorCode);
                notifyListeners("ttsDone", ev);
            }

            @Override
            public void onStop(String utteranceId, boolean interrupted) {
                PendingSynthRequest synth = takePendingSynth(utteranceId);
                if (synth != null) {
                    resolveSynthRequestAsync(synth, false, "interrupted");
                    return;
                }
                JSObject ev = new JSObject();
                ev.put("utteranceId", utteranceId);
                ev.put("completed", false);
                notifyListeners("ttsDone", ev);
            }
        });
    }

    private PendingSynthRequest takePendingSynth(String utteranceId) {
        if (utteranceId == null) return null;
        synchronized (ttsLock) {
            return pendingSynths.remove(utteranceId);
        }
    }

    private void resolveSynthRequestAsync(PendingSynthRequest req, boolean ok, String error) {
        audioExecutor.execute(() -> {
            JSObject ret = new JSObject();
            if (!ok || req.outputFile == null || !req.outputFile.exists() || req.outputFile.length() <= 44) {
                if (req.outputFile != null) req.outputFile.delete();
                ret.put("ok", false);
                ret.put("error", error != null ? error : "empty_wav");
                try {
                    req.call.resolve(ret);
                } catch (Throwable ignored) {
                    // Ignore stale call
                }
                return;
            }
            boolean stored = false;
            if (req.key != null && req.outputFile.length() <= multiClips.maxSize()) {
                try (var input = new java.io.DataInputStream(new FileInputStream(req.outputFile))) {
                    byte[] bytes = new byte[(int) req.outputFile.length()];
                    input.readFully(bytes);
                    multiClips.put(req.key, bytes);
                    mainHandler.removeCallbacks(expireMultiClips);
                    mainHandler.postDelayed(expireMultiClips, 60_000);
                    stored = true;
                } catch (java.io.IOException ignored) {
                    // The original WAV can still play if caching fails.
                }
            }
            if (req.cacheOnly) {
                req.outputFile.delete();
                ret.put("ok", stored);
                req.call.resolve(ret);
                return;
            }
            try {
                req.call.resolve(wavResult(req.outputFile, req.key == null ? 140 : 600));
            } catch (Throwable ignored) {
                // Ignore stale call
            }
        });
    }

    static JSObject wavResult(File file, int bins) {
        WavEnvelopeInfo info = computeWavEnvelope(file, bins);
        JSObject result = new JSObject();
        result.put("ok", true);
        result.put("filePath", file.getAbsolutePath());
        result.put("durationMs", info.durationMs);
        JSArray envelope = new JSArray();
        for (float v : info.envelope) envelope.put(Float.valueOf(Float.isFinite(v) ? v : 0f));
        result.put("envelope", envelope);
        return result;
    }

    @PluginMethod
    public void kokoroPack(PluginCall call) {
        KokoroEngine.get(getContext()).manage(call);
    }

    @PluginMethod
    public void kokoroPrepare(PluginCall call) {
        KokoroEngine.get(getContext()).prepare(call.getInt("speaker", 16));
        call.resolve();
    }

    @PluginMethod
    public void kokoroSynthesize(PluginCall call) {
        KokoroEngine.get(getContext()).synthesize(call);
    }

    private static final class WavEnvelopeInfo {
        final long durationMs;
        final float[] envelope;
        WavEnvelopeInfo(long durationMs, float[] envelope) {
            this.durationMs = durationMs;
            this.envelope = envelope;
        }
    }

    private static WavEnvelopeInfo computeWavEnvelope(File wavFile, int targetBins) {
        try {
            long fileLen = wavFile.length();
            if (fileLen < 44 || fileLen > 40L * 1024L * 1024L) {
                return new WavEnvelopeInfo(0L, new float[0]);
            }
            byte[] bytes = new byte[(int) fileLen];
            try (FileInputStream fis = new FileInputStream(wavFile)) {
                int read = 0;
                while (read < bytes.length) {
                    int n = fis.read(bytes, read, bytes.length - read);
                    if (n < 0) break;
                    read += n;
                }
            }
            if (bytes.length < 44) return new WavEnvelopeInfo(0L, new float[0]);
            ByteBuffer buf = ByteBuffer.wrap(bytes).order(ByteOrder.LITTLE_ENDIAN);
            int channels = Math.max(1, buf.getShort(22) & 0xFFFF);
            int sampleRate = buf.getInt(24);
            int bitsPerSample = buf.getShort(34) & 0xFFFF;
            if (sampleRate < 4000 || sampleRate > 96000) sampleRate = 22050;
            int dataOffset = 44;
            int dataSize = bytes.length - 44;
            // Walk RIFF chunks cleanly in case extra metadata chunks precede 'data'
            int pos = 12;
            while (pos + 8 <= bytes.length) {
                int chunkId = buf.getInt(pos);
                int chunkSize = buf.getInt(pos + 4);
                if (chunkSize < 0) break;
                if (chunkId == 0x61746164) { // "data" little-endian
                    dataOffset = pos + 8;
                    dataSize = Math.min(chunkSize, bytes.length - dataOffset);
                    break;
                }
                pos += 8 + chunkSize + (chunkSize & 1);
            }
            int bytesPerSample = Math.max(1, bitsPerSample / 8);
            int frameSize = Math.max(1, channels * bytesPerSample);
            int totalFrames = dataSize / frameSize;
            if (totalFrames < 16 || bitsPerSample != 16) {
                long estMs = Math.max(0L, (totalFrames * 1000L) / Math.max(1, sampleRate));
                return new WavEnvelopeInfo(estMs, new float[0]);
            }
            long durationMs = (totalFrames * 1000L) / sampleRate;
            int bins = Math.max(8, Math.min(targetBins, totalFrames / 16));
            float[] env = new float[bins];
            float maxRms = 0f;
            for (int b = 0; b < bins; b++) {
                int startF = (int) (((long) b * totalFrames) / bins);
                int endF = (int) (((long) (b + 1) * totalFrames) / bins);
                double sumSq = 0.0;
                int count = 0;
                int step = Math.max(1, (endF - startF) / 180);
                for (int f = startF; f < endF; f += step) {
                    int byteIdx = dataOffset + f * frameSize;
                    if (byteIdx + 2 > bytes.length) break;
                    short s = buf.getShort(byteIdx);
                    double norm = s / 32768.0;
                    sumSq += norm * norm;
                    count++;
                }
                float rms = count > 0 ? (float) Math.sqrt(sumSq / count) : 0f;
                env[b] = rms;
                if (rms > maxRms) maxRms = rms;
            }
            if (maxRms > 1e-5f) {
                for (int b = 0; b < bins; b++) {
                    env[b] = Math.round((env[b] / maxRms) * 1000f) / 1000f;
                }
            }
            return new WavEnvelopeInfo(durationMs, env);
        } catch (Throwable ignored) {
            return new WavEnvelopeInfo(0L, new float[0]);
        }
    }

    private static boolean isLanguageCodeUsable(int code) {
        return code >= TextToSpeech.LANG_AVAILABLE;
    }


    private boolean configureLanguageAndVoiceLocked(
        TextToSpeech instance,
        String preferredVoiceId,
        String langHint
    ) {
        if (instance == null) return false;

        boolean isExplicitEnglish = langHint != null && langHint.toLowerCase(Locale.US).startsWith("en");

        String cleanVoiceId = normalizeOptionalString(preferredVoiceId);

        // Fast-path: if already on an English voice/locale when English is explicitly requested,
        // avoid redundant setVoice/setLanguage reloads that stall Android TTS engines.
        if (isExplicitEnglish && activeLocaleTag != null && activeLocaleTag.toLowerCase(Locale.US).startsWith("en")) {
            if (cleanVoiceId == null ? !explicitVoice : cleanVoiceId.equals(activeVoiceId)) {
                return true;
            }
        }

        // 1. Honor explicit user-selected Voice if installed and compatible with langHint
        if (cleanVoiceId != null) {
            try {
                Set<Voice> voices = instance.getVoices();
                if (voices != null) {
                    for (Voice v : voices) {
                        if (v != null && cleanVoiceId.equals(v.getName())) {
                            Locale vLoc = v.getLocale();
                            if (vLoc == null || !"en".equalsIgnoreCase(vLoc.getLanguage())) {
                                continue;
                            }
                            if (vLoc == null || isLanguageCodeUsable(instance.isLanguageAvailable(vLoc))) {
                                int res = instance.setVoice(v);
                                if (res == TextToSpeech.SUCCESS) {
                                    activeVoiceId = v.getName();
                                    explicitVoice = true;
                                    activeLocaleTag = vLoc != null ? vLoc.toLanguageTag() : null;
                                    return true;
                                }
                            }
                        }
                    }
                }
            } catch (Throwable ignored) {
                // Fall through to multi-locale fallback
            }
        }

        // 2. Prefer the local English variant.
        explicitVoice = false;
        List<Locale> candidates = new ArrayList<>();
        Locale deviceDefault = Locale.getDefault();
        if (deviceDefault != null && "en".equalsIgnoreCase(deviceDefault.getLanguage())) {
            candidates.add(deviceDefault);
        }
        candidates.add(Locale.US);
        candidates.add(Locale.UK);
        candidates.add(Locale.CANADA);
        candidates.add(new Locale("en", "AU"));
        candidates.add(new Locale("en", "IN"));
        candidates.add(new Locale("en"));

        for (Locale loc : candidates) {
            if (loc == null) continue;
            try {
                int avail = instance.isLanguageAvailable(loc);
                if (isLanguageCodeUsable(avail)) {
                    int setRes = instance.setLanguage(loc);
                    if (isLanguageCodeUsable(setRes)) {
                        Voice currentVoice = safeGetCurrentVoice(instance);
                        activeVoiceId = currentVoice != null ? currentVoice.getName() : null;
                        activeLocaleTag = currentVoice != null && currentVoice.getLocale() != null
                            ? currentVoice.getLocale().toLanguageTag()
                            : loc.toLanguageTag();
                        return true;
                    }
                }
            } catch (Throwable ignored) {
                // Try next locale
            }
        }

        // 3. Fallback to engine's default voice if its locale works
        Voice defaultVoice = null;
        try {
            defaultVoice = instance.getDefaultVoice();
        } catch (Throwable ignored) {
            // Ignore
        }
        if (defaultVoice != null) {
            try {
                Locale vLoc = defaultVoice.getLocale();
                if (vLoc != null && "en".equals(vLoc.getLanguage()) && isLanguageCodeUsable(instance.isLanguageAvailable(vLoc))) {
                    if (instance.setVoice(defaultVoice) == TextToSpeech.SUCCESS) {
                        activeVoiceId = defaultVoice.getName();
                        activeLocaleTag = vLoc != null ? vLoc.toLanguageTag() : null;
                        return true;
                    }
                }
            } catch (Throwable ignored) {
                // Continue
            }
        }

        // 4. Prefer offline English voices.
        List<Voice> usableVoices = safeGetSortedVoices(instance);
        for (Voice v : usableVoices) {
            try {
                if (instance.setVoice(v) == TextToSpeech.SUCCESS) {
                    activeVoiceId = v.getName();
                    activeLocaleTag = v.getLocale() != null ? v.getLocale().toLanguageTag() : null;
                    return true;
                }
            } catch (Throwable ignored) {
                // Continue
            }
        }

        // 5. Other English locales reported by the engine.
        try {
            Set<Locale> availableLangs = instance.getAvailableLanguages();
            if (availableLangs != null) {
                for (Locale loc : availableLangs) {
                    if (loc == null || !"en".equals(loc.getLanguage())) continue;
                    int setRes = instance.setLanguage(loc);
                    if (isLanguageCodeUsable(setRes)) {
                        Voice currentVoice = safeGetCurrentVoice(instance);
                        activeVoiceId = currentVoice != null ? currentVoice.getName() : null;
                        activeLocaleTag = loc.toLanguageTag();
                        return true;
                    }
                }
            }
        } catch (Throwable ignored) {
            // Ignore
        }

        activeVoiceId = null;
        activeLocaleTag = null;
        return false;
    }

    private static Voice safeGetCurrentVoice(TextToSpeech instance) {
        try {
            return instance.getVoice();
        } catch (Throwable ignored) {
            return null;
        }
    }

    private static List<TextToSpeech.EngineInfo> safeGetEngines(TextToSpeech instance) {
        if (instance == null) return Collections.emptyList();
        try {
            List<TextToSpeech.EngineInfo> raw = instance.getEngines();
            return raw != null ? raw : Collections.emptyList();
        } catch (Throwable ignored) {
            return Collections.emptyList();
        }
    }

    private static List<Voice> safeGetSortedVoices(TextToSpeech instance) {
        if (instance == null) return Collections.emptyList();
        Set<Voice> rawVoices;
        try {
            rawVoices = instance.getVoices();
        } catch (Throwable ignored) {
            return Collections.emptyList();
        }
        if (rawVoices == null || rawVoices.isEmpty()) {
            return Collections.emptyList();
        }

        Locale defLocale = Locale.getDefault();
        String defLang = defLocale != null ? defLocale.getLanguage() : "en";

        List<Voice> filtered = new ArrayList<>();
        Set<String> seenNames = new HashSet<>();
        for (Voice v : rawVoices) {
            if (v == null || v.getName() == null || !seenNames.add(v.getName())) continue;
            Locale loc = v.getLocale();
            if (loc == null || !"en".equals(loc.getLanguage())) continue;
            if (loc != null) {
                try {
                    if (!isLanguageCodeUsable(instance.isLanguageAvailable(loc))) {
                        continue;
                    }
                } catch (Throwable ignored) {
                    continue;
                }
            }
            filtered.add(v);
        }

        Collections.sort(filtered, (a, b) -> {
            Locale la = a.getLocale();
            Locale lb = b.getLocale();
            String langA = la != null ? la.getLanguage() : "";
            String langB = lb != null ? lb.getLanguage() : "";

            int prioA = "en".equalsIgnoreCase(langA) ? 0 : (defLang.equalsIgnoreCase(langA) ? 1 : 2);
            int prioB = "en".equalsIgnoreCase(langB) ? 0 : (defLang.equalsIgnoreCase(langB) ? 1 : 2);
            if (prioA != prioB) return Integer.compare(prioA, prioB);

            // Offline voices ahead of network-only voices
            if (a.isNetworkConnectionRequired() != b.isNetworkConnectionRequired()) {
                return a.isNetworkConnectionRequired() ? 1 : -1;
            }

            // US/UK/Default country near top among English voices
            String tagA = la != null ? la.toLanguageTag() : "";
            String tagB = lb != null ? lb.toLanguageTag() : "";
            int tagCmp = tagA.compareToIgnoreCase(tagB);
            if (tagCmp != 0) return tagCmp;

            int qCmp = Integer.compare(b.getQuality(), a.getQuality());
            if (qCmp != 0) return qCmp;

            return a.getName().compareToIgnoreCase(b.getName());
        });

        if (filtered.size() > MAX_VOICES_TO_EXPOSE) {
            return filtered.subList(0, MAX_VOICES_TO_EXPOSE);
        }
        return filtered;
    }

    private JSObject buildCapabilitiesPayload() {
        JSObject ret = new JSObject();
        JSArray enginesJson = new JSArray();
        JSArray voicesJson = new JSArray();

        boolean available;
        boolean setupNeeded;
        String errReason;
        String currentEnginePkg = null;
        String defaultEnginePkg = null;
        String curVoiceId;
        String curLocale;
        List<TextToSpeech.EngineInfo> engineInfos = Collections.emptyList();
        List<Voice> sortedVoices = Collections.emptyList();
        TextToSpeech localTts;

        synchronized (ttsLock) {
            localTts = tts;
            available = localTts != null && ttsInitialized && ttsAvailable;
            setupNeeded = needsTtsSetup;
            errReason = lastErrorReason;
            curVoiceId = activeVoiceId;
            curLocale = activeLocaleTag;
            currentEnginePkg = requestedEnginePackage;
        }

        if (localTts != null) {
            try {
                defaultEnginePkg = localTts.getDefaultEngine();
            } catch (Throwable ignored) {
                defaultEnginePkg = null;
            }
            if (currentEnginePkg == null) {
                currentEnginePkg = defaultEnginePkg;
            }
            engineInfos = safeGetEngines(localTts);
            sortedVoices = safeGetSortedVoices(localTts);
        }

        for (TextToSpeech.EngineInfo info : engineInfos) {
            if (info == null || info.name == null) continue;
            JSObject obj = new JSObject();
            obj.put("name", info.name);
            obj.put("label", info.label != null && !info.label.trim().isEmpty() ? info.label : info.name);
            obj.put("isDefault", info.name.equals(defaultEnginePkg));
            enginesJson.put(obj);
        }

        for (Voice v : sortedVoices) {
            Locale loc = v.getLocale();
            String locTag = loc != null ? loc.toLanguageTag() : "";
            String langLabel = loc != null ? loc.getDisplayName(Locale.getDefault()) : "Default";
            JSObject obj = new JSObject();
            obj.put("id", v.getName());
            obj.put("name", v.getName());
            obj.put("locale", locTag);
            obj.put("languageLabel", langLabel);
            obj.put("requiresNetwork", v.isNetworkConnectionRequired());
            obj.put("quality", v.getQuality());
            voicesJson.put(obj);
        }

        ret.put("available", available);
        ret.put("needsTtsSetup", setupNeeded);
        if (errReason != null) {
            ret.put("errorReason", errReason);
        }
        if (currentEnginePkg != null) {
            ret.put("enginePackage", currentEnginePkg);
        }
        if (defaultEnginePkg != null) {
            ret.put("defaultEnginePackage", defaultEnginePkg);
        }
        if (curVoiceId != null) {
            ret.put("activeVoiceId", curVoiceId);
        }
        if (curLocale != null) {
            ret.put("activeLocale", curLocale);
        }
        ret.put("engines", enginesJson);
        ret.put("voices", voicesJson);
        return ret;
    }

    private void resolveCapabilityCallWhenReady(PluginCall call) {
        boolean readyNow;
        synchronized (ttsLock) {
            readyNow = ttsInitialized;
            if (!readyNow) {
                pendingCapabilityCalls.add(call);
            }
        }
        if (readyNow) {
            call.resolve(buildCapabilitiesPayload());
            return;
        }
        mainHandler.postDelayed(() -> {
            boolean removed;
            synchronized (ttsLock) {
                removed = pendingCapabilityCalls.remove(call);
            }
            if (removed) {
                call.resolve(buildCapabilitiesPayload());
            }
        }, INIT_WAIT_TIMEOUT_MS);
    }

    private void flushPendingCapabilityCalls() {
        List<PluginCall> toResolve;
        synchronized (ttsLock) {
            if (pendingCapabilityCalls.isEmpty()) return;
            toResolve = new ArrayList<>(pendingCapabilityCalls);
            pendingCapabilityCalls.clear();
        }
        JSObject payload = buildCapabilitiesPayload();
        for (PluginCall call : toResolve) {
            try {
                call.resolve(payload);
            } catch (Throwable ignored) {
                // Ignore stale bridge call
            }
        }
    }

    private boolean speakInternal(
        String utteranceId,
        String text,
        float rate,
        float pitch,
        String voiceId,
        String langHint,
        int queueMode
    ) {
        String effectiveLang = normalizeOptionalString(langHint);
        TextToSpeech localTts;
        boolean shouldSetRate;
        boolean shouldSetPitch;
        float safeRate = Math.max(0.5f, Math.min(2.5f, rate));
        float safePitch = Math.max(0.5f, Math.min(2.0f, pitch));
        synchronized (ttsLock) {
            if (tts == null || !ttsAvailable) return false;
            localTts = tts;
            configureLanguageAndVoiceLocked(localTts, voiceId, effectiveLang);
            shouldSetRate = lastAppliedRate < 0f || Math.abs(safeRate - lastAppliedRate) > 0.005f;
            shouldSetPitch = lastAppliedPitch < 0f || Math.abs(safePitch - lastAppliedPitch) > 0.005f;
        }
        try {
            // Avoid redundant setSpeechRate/setPitch calls that can stall or reset neural TTS wrappers (e.g. MultiTTS).
            if (shouldSetRate) {
                if (localTts.setSpeechRate(safeRate) == TextToSpeech.SUCCESS) {
                    synchronized (ttsLock) {
                        if (localTts == tts) lastAppliedRate = safeRate;
                    }
                }
            }
            if (shouldSetPitch) {
                if (localTts.setPitch(safePitch) == TextToSpeech.SUCCESS) {
                    synchronized (ttsLock) {
                        if (localTts == tts) lastAppliedPitch = safePitch;
                    }
                }
            }
            Bundle params = new Bundle();
            params.putString(TextToSpeech.Engine.KEY_PARAM_UTTERANCE_ID, utteranceId);
            params.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, Math.max(0.05f, Math.min(1.0f, currentVolume)));
            int res = localTts.speak(text, queueMode, params, utteranceId);
            return res == TextToSpeech.SUCCESS;
        } catch (Throwable ignored) {
            return false;
        }
    }

    private boolean playSilenceInternal(String utteranceId, long durationMs, int queueMode) {
        TextToSpeech localTts;
        synchronized (ttsLock) {
            if (tts == null || !ttsAvailable) return false;
            localTts = tts;
        }
        try {
            int res = localTts.playSilentUtterance(
                clampSilenceDuration(durationMs),
                queueMode,
                utteranceId
            );
            return res == TextToSpeech.SUCCESS;
        } catch (Throwable ignored) {
            return false;
        }
    }

    @PluginMethod
    public void isAvailable(PluginCall call) {
        boolean shouldReprobe;
        synchronized (ttsLock) {
            shouldReprobe = tts == null || (ttsInitialized && !ttsAvailable);
        }
        if (shouldReprobe) {
            initTextToSpeech(requestedEnginePackage, true);
        }
        boolean available;
        boolean setupNeeded;
        String enginePkg = null;
        String errReason;
        synchronized (ttsLock) {
            available = tts != null && (!ttsInitialized || ttsAvailable);
            setupNeeded = needsTtsSetup;
            errReason = lastErrorReason;
            enginePkg = requestedEnginePackage;
            if (enginePkg == null && tts != null) {
                try {
                    enginePkg = tts.getDefaultEngine();
                } catch (Throwable ignored) {
                    enginePkg = null;
                }
            }
        }
        JSObject ret = new JSObject();
        ret.put("available", available);
        ret.put("needsTtsSetup", setupNeeded);
        if (errReason != null) {
            ret.put("errorReason", errReason);
        }
        if (enginePkg != null) {
            ret.put("enginePackage", enginePkg);
        }
        call.resolve(ret);
    }

    @PluginMethod
    public void getCapabilities(PluginCall call) {
        boolean shouldReprobe;
        synchronized (ttsLock) {
            shouldReprobe = tts == null || (ttsInitialized && !ttsAvailable);
        }
        if (shouldReprobe) {
            initTextToSpeech(requestedEnginePackage, true);
        }
        resolveCapabilityCallWhenReady(call);
    }

    @PluginMethod
    public void setEngine(PluginCall call) {
        String nextEngine = normalizeOptionalString(call.getString("enginePackage", null));
        initTextToSpeech(nextEngine == null ? "" : nextEngine, true);
        resolveCapabilityCallWhenReady(call);
    }

    @PluginMethod
    public void openTtsSettings(PluginCall call) {
        Context ctx = getContext();
        if (ctx == null) {
            JSObject ret = new JSObject();
            ret.put("opened", false);
            call.resolve(ret);
            return;
        }

        boolean opened = false;
        String[] actions = new String[] {
            "com.android.settings.TTS_SETTINGS",
            Settings.ACTION_ACCESSIBILITY_SETTINGS,
            Settings.ACTION_SETTINGS
        };
        for (String action : actions) {
            try {
                Intent intent = new Intent(action);
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                ctx.startActivity(intent);
                opened = true;
                break;
            } catch (Throwable ignored) {
                // Try next settings target
            }
        }

        JSObject ret = new JSObject();
        ret.put("opened", opened);
        call.resolve(ret);
    }

    @PluginMethod
    public void speak(PluginCall call) {
        String utteranceId = call.getString("utteranceId", "vade_utt_" + System.currentTimeMillis());
        String text = call.getString("text", "");
        Double rawRate = call.getDouble("rate", 1.0);
        Double rawPitch = call.getDouble("pitch", 1.0);
        String voiceId = normalizeOptionalString(call.getString("voiceId", null));
        String langHint = normalizeOptionalString(call.getString("lang", null));
        String enginePkg = call.hasOption("enginePackage")
            ? call.getString("enginePackage", "")
            : null;
        int queueMode = parseQueueMode(call.getString("queueMode", "flush"));
        float rate = rawRate != null ? rawRate.floatValue() : 1.0f;
        float pitch = rawPitch != null ? rawPitch.floatValue() : 1.0f;

        if (text == null || text.trim().isEmpty()) {
            JSObject ret = new JSObject();
            ret.put("started", false);
            ret.put("needsTtsSetup", false);
            call.resolve(ret);
            return;
        }

        boolean shouldReinit;
        synchronized (ttsLock) {
            String normalizedRequested = normalizeOptionalString(enginePkg);
            boolean engineMismatch = enginePkg != null
                && ((normalizedRequested == null && requestedEnginePackage != null)
                    || (normalizedRequested != null && !normalizedRequested.equals(requestedEnginePackage)));
            shouldReinit = tts == null || engineMismatch || (ttsInitialized && !ttsAvailable);
        }
        if (shouldReinit) {
            initTextToSpeech(enginePkg, true);
        }

        boolean shouldQueuePending;
        synchronized (ttsLock) {
            if (!ttsInitialized) {
                if (queueMode == TextToSpeech.QUEUE_FLUSH) {
                    pendingRequests.clear();
                }
                pendingRequests.add(
                    PendingTtsRequest.speech(utteranceId, text, rate, pitch, voiceId, langHint, queueMode)
                );
                shouldQueuePending = true;
            } else {
                shouldQueuePending = false;
            }
        }

        if (shouldQueuePending) {
            JSObject ret = new JSObject();
            ret.put("started", true);
            ret.put("needsTtsSetup", false);
            call.resolve(ret);
            return;
        }

        boolean started = speakInternal(utteranceId, text, rate, pitch, voiceId, langHint, queueMode);
        JSObject ret = new JSObject();
        ret.put("started", started);
        ret.put("needsTtsSetup", !started && needsTtsSetup);
        if (!started && lastErrorReason != null) {
            ret.put("errorReason", lastErrorReason);
        }
        call.resolve(ret);
    }

    @PluginMethod
    public void playSilence(PluginCall call) {
        String utteranceId = call.getString("utteranceId", "vade_sil_" + System.currentTimeMillis());
        Integer rawDuration = call.getInt("durationMs", 250);
        int queueMode = parseQueueMode(call.getString("queueMode", "add"));
        long durationMs = clampSilenceDuration(rawDuration != null ? rawDuration.longValue() : 250L);

        boolean shouldQueuePending;
        synchronized (ttsLock) {
            if (tts == null || !ttsInitialized) {
                if (queueMode == TextToSpeech.QUEUE_FLUSH) {
                    pendingRequests.clear();
                }
                pendingRequests.add(PendingTtsRequest.silence(utteranceId, durationMs, queueMode));
                shouldQueuePending = true;
            } else {
                shouldQueuePending = false;
            }
        }
        if (shouldQueuePending) {
            JSObject ret = new JSObject();
            ret.put("started", true);
            call.resolve(ret);
            return;
        }

        boolean started = playSilenceInternal(utteranceId, durationMs, queueMode);
        JSObject ret = new JSObject();
        ret.put("started", started);
        call.resolve(ret);
    }

    // MultiTTS occasionally accepts a request but leaves just the WAV
    // header. Restart only that job. The separate MediaPlayer keeps playing.
    private void retryEmptyMultiTts(String id, TextToSpeech engine) {
        synchronized (ttsLock) {
            PendingSynthRequest req = pendingSynths.get(id);
            if (req == null || req.key == null || engine != tts || pendingSynths.size() != 1 ||
                req.outputFile.length() > 44 || !java.util.Objects.equals(req.key.voice(), activeVoiceId)) return;
            pendingSynths.remove(id);
            String retryId = id + "_retry";
            File file = new File(req.outputFile.getParentFile(), req.outputFile.getName() + ".retry.wav");
            PendingSynthRequest retry = new PendingSynthRequest(req.call, file, req.key, req.cacheOnly);
            try {
                engine.stop();
                req.outputFile.delete();
                Bundle params = new Bundle();
                params.putString(TextToSpeech.Engine.KEY_PARAM_UTTERANCE_ID, retryId);
                pendingSynths.put(retryId, retry);
                if (engine.synthesizeToFile(req.key.text(), params, file, retryId) == TextToSpeech.SUCCESS) return;
            } catch (RuntimeException ignored) {
                // Let the reader fall back to queued speech.
            }
            pendingSynths.remove(retryId);
            resolveSynthRequestAsync(retry, false, "retry_failed");
        }
    }

    @PluginMethod
    public void synthesizeToFile(PluginCall call) {
        boolean cacheOnly = call.getBoolean("cacheOnly", false);
        String utteranceId = call.getString("utteranceId", "vade_syn_" + System.currentTimeMillis());
        String text = call.getString("text", "");
        Double rawPitch = call.getDouble("pitch", 1.0);
        String voiceId = normalizeOptionalString(call.getString("voiceId", null));
        String langHint = normalizeOptionalString(call.getString("lang", null));
        float pitch = rawPitch != null ? Math.max(0.5f, Math.min(2.0f, rawPitch.floatValue())) : 1.0f;

        if (text == null || text.trim().isEmpty()) {
            JSObject ret = new JSObject();
            ret.put("ok", false);
            ret.put("error", "empty_text");
            call.resolve(ret);
            return;
        }

        TextToSpeech localTts;
        boolean shouldSetRate;
        boolean shouldSetPitch;
        File outDir = new File(getContext().getCacheDir(), "vade_tts_wav");
        if (!outDir.exists()) {
            outDir.mkdirs();
        }
        String safeName = utteranceId.replaceAll("[^a-zA-Z0-9_-]", "_");
        File outFile = new File(outDir, safeName + ".wav");

        synchronized (ttsLock) {
            if (tts == null || !ttsInitialized || !ttsAvailable) {
                JSObject ret = new JSObject();
                ret.put("ok", false);
                ret.put("error", "tts_not_ready");
                call.resolve(ret);
                return;
            }
            localTts = tts;
            boolean multi = call.getBoolean("multiTts", false) && "org.nobody.multitts".equals(
                requestedEnginePackage != null ? requestedEnginePackage : localTts.getDefaultEngine());
            if (cacheOnly && !multi) {
                JSObject result = new JSObject();
                result.put("ok", false);
                call.resolve(result);
                return;
            }
            configureLanguageAndVoiceLocked(localTts, voiceId, langHint);
            MultiKey key = multi ? new MultiKey(initGeneration, activeVoiceId, activeLocaleTag, pitch, text) : null;
            byte[] cached = key == null ? null : multiClips.get(key);
            if (cached != null) {
                audioExecutor.execute(() -> {
                    JSObject result = new JSObject();
                    result.put("ok", true);
                    if (!cacheOnly) {
                        try (var output = new FileOutputStream(outFile)) {
                            output.write(cached);
                            result = wavResult(outFile, 600);
                        } catch (java.io.IOException failed) {
                            outFile.delete();
                            result.put("ok", false);
                        }
                    }
                    result.put("cacheHit", true);
                    call.resolve(result);
                });
                return;
            }
            shouldSetRate = lastAppliedRate < 0f || Math.abs(1.0f - lastAppliedRate) > 0.005f;
            shouldSetPitch = lastAppliedPitch < 0f || Math.abs(pitch - lastAppliedPitch) > 0.005f;
            pendingSynths.put(utteranceId, new PendingSynthRequest(call, outFile, key, cacheOnly));
            if (cacheOnly) {
                mainHandler.postDelayed(() -> {
                    PendingSynthRequest stalled = takePendingSynth(utteranceId);
                    if (stalled == null) stalled = takePendingSynth(utteranceId + "_retry");
                    if (stalled != null) resolveSynthRequestAsync(stalled, false, "timeout");
                }, 8000);
            }
        }

        try {
            if (shouldSetRate && localTts.setSpeechRate(1.0f) == TextToSpeech.SUCCESS) {
                synchronized (ttsLock) {
                    if (localTts == tts) lastAppliedRate = 1.0f;
                }
            }
            if (shouldSetPitch && localTts.setPitch(pitch) == TextToSpeech.SUCCESS) {
                synchronized (ttsLock) {
                    if (localTts == tts) lastAppliedPitch = pitch;
                }
            }
            Bundle params = new Bundle();
            params.putString(TextToSpeech.Engine.KEY_PARAM_UTTERANCE_ID, utteranceId);
            int res = localTts.synthesizeToFile(text, params, outFile, utteranceId);
            if (res == TextToSpeech.SUCCESS && call.getBoolean("multiTts", false) && text.length() <= 280) {
                mainHandler.postDelayed(() -> {
                    if (!audioExecutor.isShutdown()) audioExecutor.execute(() -> retryEmptyMultiTts(utteranceId, localTts));
                }, text.length() <= 180 ? 3500 : 4200);
            }
            if (res != TextToSpeech.SUCCESS) {
                takePendingSynth(utteranceId);
                JSObject ret = new JSObject();
                ret.put("ok", false);
                ret.put("error", "synth_rejected");
                call.resolve(ret);
            }
        } catch (Throwable err) {
            takePendingSynth(utteranceId);
            JSObject ret = new JSObject();
            ret.put("ok", false);
            ret.put("error", "synth_exception");
            call.resolve(ret);
        }
    }

    @PluginMethod
    public void playWav(PluginCall call) {
        String utteranceId = call.getString("utteranceId", "vade_wav_" + System.currentTimeMillis());
        String filePath = call.getString("filePath", "");
        Double rawRate = call.getDouble("rate", 1.0);
        Integer rawStartMs = call.getInt("startPositionMs", 0);
        float rate = rawRate != null ? Math.max(0.5f, Math.min(2.5f, rawRate.floatValue())) : 1.0f;
        int startMs = rawStartMs != null ? Math.max(0, rawStartMs) : 0;

        File wavFile = filePath != null && !filePath.isEmpty() ? new File(filePath) : null;
        if (wavFile == null || !wavFile.exists() || wavFile.length() < 44) {
            JSObject ret = new JSObject();
            ret.put("started", false);
            call.resolve(ret);
            return;
        }
        // Only allow playback of files inside our own cache directory
        try {
            String cacheCanon = new File(getContext().getCacheDir(), "vade_tts_wav").getCanonicalPath();
            if (!wavFile.getCanonicalPath().startsWith(cacheCanon)) {
                JSObject ret = new JSObject();
                ret.put("started", false);
                call.resolve(ret);
                return;
            }
        } catch (Throwable ignored) {
            JSObject ret = new JSObject();
            ret.put("started", false);
            call.resolve(ret);
            return;
        }

        releaseWavPlayer();
        try {
            MediaPlayer mp = new MediaPlayer();
            mp.setAudioAttributes(
                new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                    .build()
            );
            mp.setDataSource(wavFile.getAbsolutePath());
            mp.prepare();
            float vol = Math.max(0.05f, Math.min(1.0f, currentVolume));
            mp.setVolume(vol, vol);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                PlaybackParams params = mp.getPlaybackParams();
                params.setSpeed(rate);
                mp.setPlaybackParams(params);
            }
            if (startMs > 0 && startMs < mp.getDuration() - 80) {
                mp.seekTo(startMs);
            }
            mp.setOnCompletionListener(completedMp -> {
                stopWavProgressLoop();
                JSObject ev = new JSObject();
                ev.put("utteranceId", utteranceId);
                ev.put("completed", true);
                notifyListeners("wavDone", ev);
            });
            mp.setOnErrorListener((errMp, what, extra) -> {
                stopWavProgressLoop();
                JSObject ev = new JSObject();
                ev.put("utteranceId", utteranceId);
                ev.put("completed", false);
                ev.put("error", "wav_error_" + what);
                notifyListeners("wavDone", ev);
                return true;
            });
            synchronized (ttsLock) {
                wavPlayer = mp;
                activeWavUtteranceId = utteranceId;
                wavProgressRunning = true;
            }
            mp.start();
            mainHandler.post(wavProgressTick);
            JSObject ret = new JSObject();
            ret.put("started", true);
            ret.put("durationMs", Math.max(0, mp.getDuration()));
            call.resolve(ret);
        } catch (Throwable err) {
            releaseWavPlayer();
            JSObject ret = new JSObject();
            ret.put("started", false);
            call.resolve(ret);
        }
    }

    @PluginMethod
    public void setWavRate(PluginCall call) {
        Double rawRate = call.getDouble("rate", 1.0);
        float rate = rawRate != null ? Math.max(0.5f, Math.min(2.5f, rawRate.floatValue())) : 1.0f;
        MediaPlayer mp;
        synchronized (ttsLock) {
            mp = wavPlayer;
        }
        boolean applied = false;
        if (mp != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            try {
                boolean wasPlaying = mp.isPlaying();
                PlaybackParams params = mp.getPlaybackParams();
                params.setSpeed(rate);
                mp.setPlaybackParams(params);
                if (!wasPlaying && mp.isPlaying()) {
                    mp.pause();
                }
                applied = true;
            } catch (Throwable ignored) {
                applied = false;
            }
        }
        JSObject ret = new JSObject();
        ret.put("applied", applied);
        call.resolve(ret);
    }

    @PluginMethod
    public void seekWav(PluginCall call) {
        Integer rawPos = call.getInt("positionMs", 0);
        int pos = rawPos != null ? Math.max(0, rawPos) : 0;
        MediaPlayer mp;
        synchronized (ttsLock) {
            mp = wavPlayer;
        }
        if (mp != null) {
            try {
                int clamped = Math.max(0, Math.min(Math.max(0, mp.getDuration() - 50), pos));
                mp.seekTo(clamped);
            } catch (Throwable ignored) {
                // Ignore
            }
        }
        call.resolve();
    }

    @PluginMethod
    public void pauseWav(PluginCall call) {
        MediaPlayer mp;
        synchronized (ttsLock) {
            mp = wavPlayer;
            wavProgressRunning = false;
        }
        mainHandler.removeCallbacks(wavProgressTick);
        if (mp != null) {
            try {
                if (mp.isPlaying()) mp.pause();
            } catch (Throwable ignored) {
                // Ignore
            }
        }
        call.resolve();
    }

    @PluginMethod
    public void resumeWav(PluginCall call) {
        MediaPlayer mp;
        synchronized (ttsLock) {
            mp = wavPlayer;
            if (mp != null) wavProgressRunning = true;
        }
        if (mp != null) {
            try {
                mp.start();
                mainHandler.post(wavProgressTick);
            } catch (Throwable ignored) {
                // Ignore
            }
        }
        call.resolve();
    }

    @PluginMethod
    public void stopWav(PluginCall call) {
        releaseWavPlayer();
        call.resolve();
    }

    @PluginMethod
    public void setVolume(PluginCall call) {
        Double rawVol = call.getDouble("volume", 1.0);
        float vol = rawVol != null ? Math.max(0.05f, Math.min(1.0f, rawVol.floatValue())) : 1.0f;
        currentVolume = vol;
        MediaPlayer mp;
        synchronized (ttsLock) {
            mp = wavPlayer;
        }
        if (mp != null) {
            try {
                mp.setVolume(vol, vol);
            } catch (Throwable ignored) {
                // Ignore
            }
        }
        call.resolve();
    }

    @PluginMethod
    public void clearWavCache(PluginCall call) {
        String singlePath = normalizeOptionalString(call.getString("filePath", null));
        audioExecutor.execute(() -> {
            try {
                File dir = new File(getContext().getCacheDir(), "vade_tts_wav");
                if (singlePath != null) {
                    File f = new File(singlePath);
                    if (f.exists() && f.getCanonicalPath().startsWith(dir.getCanonicalPath())) {
                        f.delete();
                    }
                } else if (dir.exists()) {
                    File[] files = dir.listFiles();
                    if (files != null) {
                        for (File f : files) {
                            f.delete();
                        }
                    }
                }
            } catch (Throwable ignored) {
                // Ignore cleanup failure
            }
        });
        call.resolve();
    }

    @PluginMethod
    public void playEarcon(PluginCall call) {
        String kind = normalizeOptionalString(call.getString("kind", "callout"));
        audioExecutor.execute(() -> {
            try {
                int sampleRate = 22050;
                int durationMs = "table".equals(kind) ? 95 : "figure".equals(kind) ? 80 : 110;
                int numSamples = (sampleRate * durationMs) / 1000;
                short[] pcm = new short[numSamples];
                double freqA = "table".equals(kind) ? 523.25 : "figure".equals(kind) ? 587.33 : 440.0;
                double freqB = "table".equals(kind) ? 659.25 : "figure".equals(kind) ? 783.99 : 554.37;
                float vol = Math.min(0.18f, 0.16f * currentVolume);
                for (int i = 0; i < numSamples; i++) {
                    double t = (double) i / sampleRate;
                    double env = Math.sin(Math.PI * i / numSamples);
                    double f = i < numSamples / 2 ? freqA : freqB;
                    pcm[i] = (short) (Math.sin(2.0 * Math.PI * f * t) * env * vol * Short.MAX_VALUE);
                }
                int bufBytes = pcm.length * 2;
                AudioTrack track = new AudioTrack(
                    new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_MEDIA)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                        .build(),
                    new AudioFormat.Builder()
                        .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                        .setSampleRate(sampleRate)
                        .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                        .build(),
                    bufBytes,
                    AudioTrack.MODE_STATIC,
                    AudioManager.AUDIO_SESSION_ID_GENERATE
                );
                track.write(pcm, 0, pcm.length);
                track.play();
                Thread.sleep(durationMs + 40);
                track.release();
            } catch (Throwable ignored) {
                // Earcon is strictly best-effort
            }
        });
        call.resolve();
    }

    private void stopWavProgressLoop() {
        synchronized (ttsLock) {
            wavProgressRunning = false;
        }
        mainHandler.removeCallbacks(wavProgressTick);
    }

    private void releaseWavPlayer() {
        MediaPlayer mp;
        synchronized (ttsLock) {
            wavProgressRunning = false;
            activeWavUtteranceId = null;
            mp = wavPlayer;
            wavPlayer = null;
        }
        mainHandler.removeCallbacks(wavProgressTick);
        if (mp != null) {
            try {
                if (mp.isPlaying()) mp.stop();
            } catch (Throwable ignored) {
                // Ignore
            }
            try {
                mp.release();
            } catch (Throwable ignored) {
                // Ignore
            }
        }
    }

    @PluginMethod
    public void stop(PluginCall call) {
        KokoroEngine.get(getContext()).stop();
        releaseWavPlayer();
        TextToSpeech localTts;
        synchronized (ttsLock) {
            pendingRequests.clear();
            for (PendingSynthRequest pending : pendingSynths.values()) {
                resolveSynthRequestAsync(pending, false, "stopped");
            }
            pendingSynths.clear();
            localTts = tts;
        }
        if (localTts != null) {
            try {
                localTts.stop();
            } catch (Throwable ignored) {
                // Ignore
            }
        }
        call.resolve();
    }

    @PluginMethod
    public void startMediaSession(PluginCall call) {
        String title = call.getString("title", "Vade Clinical Reader");
        String subtitle = call.getString("subtitle", "Read Aloud");
        Boolean isPlaying = call.getBoolean("isPlaying", true);
        VadeSpeechService.startOrUpdate(
            getContext(),
            title,
            subtitle,
            isPlaying != null ? isPlaying : true
        );
        call.resolve();
    }

    @PluginMethod
    public void updateMediaSession(PluginCall call) {
        String title = call.getString("title", "Vade Clinical Reader");
        String subtitle = call.getString("subtitle", "Read Aloud");
        Boolean isPlaying = call.getBoolean("isPlaying", false);
        Integer rawPos = call.getInt("positionMs", -1);
        Integer rawDur = call.getInt("durationMs", -1);
        Double rawSpeed = call.getDouble("speed", 1.0);
        VadeSpeechService.updateIfRunning(
            title,
            subtitle,
            isPlaying != null ? isPlaying : false,
            rawPos != null && rawPos >= 0 ? rawPos.longValue() : -1L,
            rawDur != null && rawDur > 0 ? rawDur.longValue() : -1L,
            rawSpeed != null ? rawSpeed.floatValue() : 1.0f
        );
        call.resolve();
    }

    @PluginMethod
    public void stopMediaSession(PluginCall call) {
        VadeSpeechService.stopServiceDirect(getContext());
        call.resolve();
    }

    @Override
    protected void handleOnDestroy() {
        KokoroEngine.get(getContext()).stop();
        activePluginRef = new WeakReference<>(null);
        mainHandler.removeCallbacksAndMessages(null);
        releaseWavPlayer();
        TextToSpeech localTts;
        synchronized (ttsLock) {
            initGeneration += 1;
            pendingRequests.clear();
            pendingSynths.clear();
            ttsInitialized = false;
            ttsAvailable = false;
            lastAppliedRate = -1f;
            lastAppliedPitch = -1f;
            localTts = tts;
            tts = null;
        }
        flushPendingCapabilityCalls();
        if (localTts != null) {
            try {
                localTts.stop();
                localTts.shutdown();
            } catch (Throwable ignored) {
                // Ignore
            }
        }
        audioExecutor.shutdownNow();
        VadeSpeechService.stopServiceDirect(getContext());
        super.handleOnDestroy();
    }
}
