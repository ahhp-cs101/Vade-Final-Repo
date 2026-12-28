package com.vade.clinicalreader;

import android.app.Activity;
import android.app.KeyguardManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.hardware.biometrics.BiometricManager;
import android.hardware.biometrics.BiometricPrompt;
import android.os.Build;
import android.os.CancellationSignal;
import android.os.SystemClock;
import android.view.View;
import android.view.WindowManager;
import androidx.annotation.RequiresApi;
import com.getcapacitor.JSObject;
import com.getcapacitor.PluginCall;

/** Authentication is owned by Android; no PIN or biometric data enters the WebView. */
final class WorkspacePrivacy {
    static final int REQUEST_UNLOCK = 4751;
    private final Activity host;
    private final SharedPreferences prefs;
    private final KeyguardManager keyguard;
    private long leftAt = -1;
    private boolean unlocked;
    private boolean prompting;
    private CancellationSignal cancellation;

    WorkspacePrivacy(Activity activity) {
        host = activity;
        prefs = activity.getSharedPreferences("workspace_privacy", Context.MODE_PRIVATE);
        keyguard = activity.getSystemService(KeyguardManager.class);
        applyFlags();
        unlocked = !locked();
        if (!unlocked) cover(true);
    }

    private boolean locked() { return prefs.getBoolean("lock", false); }
    private void applyFlags() {
        int flag = WindowManager.LayoutParams.FLAG_SECURE;
        if (prefs.getBoolean("secure", false) || locked()) host.getWindow().addFlags(flag);
        else host.getWindow().clearFlags(flag);
    }
    private void cover(boolean hide) {
        View content = host.findViewById(android.R.id.content);
        if (content != null) content.setVisibility(hide ? View.INVISIBLE : View.VISIBLE);
    }
    void configure(PluginCall call) {
        if (!unlocked) { call.reject("Unlock Vade first"); return; }
        boolean available = keyguard != null && keyguard.isDeviceSecure();
        boolean lock = call.getBoolean("lock", locked());
        boolean secure = call.getBoolean("secure", prefs.getBoolean("secure", false));
        int timeout = call.getInt("timeout", prefs.getInt("timeout", 0));
        if (lock && !available) { call.reject("Set an Android screen lock first"); return; }
        if (timeout != 0 && timeout != 1 && timeout != 5 && timeout != 15) {
            call.reject("Invalid lock timeout"); return;
        }
        prefs.edit().putBoolean("lock", lock).putBoolean("secure", secure).putInt("timeout", timeout).apply();
        applyFlags();
        JSObject out = new JSObject();
        out.put("lock", lock);
        out.put("available", available);
        out.put("secure", secure);
        out.put("timeout", timeout);
        try {
            android.content.pm.PackageInfo info = host.getPackageManager().getPackageInfo(host.getPackageName(), 0);
            out.put("version", info.versionName);
            out.put("code", Build.VERSION.SDK_INT >= 28 ? info.getLongVersionCode() : info.versionCode);
        } catch (android.content.pm.PackageManager.NameNotFoundException ignored) { }
        call.resolve(out);
    }
    void stop() {
        if (!locked() || prompting) return;
        cover(true);
        leftAt = SystemClock.elapsedRealtime();
    }
    void start() {
        if (!locked() || prompting) return;
        if (unlocked && leftAt >= 0 && SystemClock.elapsedRealtime()-leftAt < prefs.getInt("timeout",0)*60000L) {
            cover(false);
            return;
        }
        unlocked = false;
        cover(true);
        prompting = true;
        if (keyguard == null || !keyguard.isDeviceSecure()) {
            android.widget.Toast.makeText(host, "Set a screen lock in Android Settings, then reopen Vade.",
                android.widget.Toast.LENGTH_LONG).show();
            finish(false);
            return;
        }
        if (Build.VERSION.SDK_INT >= 30) biometric();
        else credential();
    }
    @SuppressWarnings("deprecation")
    private void credential() {
        Intent intent = keyguard.createConfirmDeviceCredentialIntent("Unlock Vade", "Confirm your device screen lock");
        if (intent == null) { finish(false); return; }
        host.startActivityForResult(intent, REQUEST_UNLOCK);
    }
    @RequiresApi(30)
    private void biometric() {
        cancellation = new CancellationSignal();
        new BiometricPrompt.Builder(host).setTitle("Unlock Vade")
            .setAllowedAuthenticators(BiometricManager.Authenticators.BIOMETRIC_STRONG |
                BiometricManager.Authenticators.DEVICE_CREDENTIAL)
            .build().authenticate(cancellation, host.getMainExecutor(), new BiometricPrompt.AuthenticationCallback() {
                @Override public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult result) { finish(true); }
                @Override public void onAuthenticationError(int code, CharSequence message) { finish(false); }
            });
    }
    void finish(boolean ok) {
        if (!prompting || host.isDestroyed()) return;
        prompting = false;
        unlocked = ok;
        if (ok) cover(false);
        else host.finishAndRemoveTask();
    }
    void destroy() {
        prompting = false;
        if (cancellation != null) cancellation.cancel();
    }
}
