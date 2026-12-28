package com.vade.clinicalreader;

import android.app.Activity;
import android.content.Context;
import android.content.res.Configuration;
import android.graphics.Color;
import android.os.Build;
import android.view.Window;

import androidx.annotation.RequiresApi;
import androidx.core.content.ContextCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Exposes Android 12+ Material You (Monet) dynamic color palettes and MD3 system bar
 * coloring/icon appearance to Vade's mobile/tablet theme engine.
 */
@CapacitorPlugin(name = "NativeTheme")
public class NativeThemePlugin extends Plugin {
    @PluginMethod
    public void preferences(PluginCall call) {
        Activity host = getActivity();
        if (!(host instanceof MainActivity)) { call.reject("No active workspace"); return; }
        host.runOnUiThread(() -> {
            WorkspacePrivacy privacy = ((MainActivity)host).privacy;
            if (privacy == null) call.reject("Activity unavailable");
            else privacy.configure(call);
        });
    }

    @PluginMethod
    public void getDynamicPalette(PluginCall call) {
        Context ctx = getContext();
        if (ctx == null) {
            JSObject fallback = new JSObject();
            fallback.put("supported", false);
            fallback.put("isSystemDark", false);
            call.resolve(fallback);
            return;
        }

        int nightMask = ctx.getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK;
        boolean isSystemDark = nightMask == Configuration.UI_MODE_NIGHT_YES;

        JSObject res = new JSObject();
        res.put("isSystemDark", isSystemDark);

        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) {
            res.put("supported", false);
            call.resolve(res);
            return;
        }

        try {
            JSObject light = buildLightScheme(ctx);
            JSObject dark = buildDarkScheme(ctx);
            res.put("supported", true);
            res.put("light", light);
            res.put("dark", dark);
            call.resolve(res);
        } catch (Throwable err) {
            res.put("supported", false);
            call.resolve(res);
        }
    }

    @PluginMethod
    public void setSystemBarAppearance(PluginCall call) {
        Activity activity = getActivity();
        if (activity == null) {
            call.resolve();
            return;
        }

        String statusBarHex = call.getString("statusBarColor");
        String navBarHex = call.getString("navigationBarColor");
        boolean isDarkIcons = Boolean.TRUE.equals(call.getBoolean("isDarkIcons", false));

        activity.runOnUiThread(() -> {
            try {
                Window window = activity.getWindow();
                if (window == null) {
                    call.resolve();
                    return;
                }

                WindowInsetsControllerCompat controller =
                    WindowCompat.getInsetsController(window, window.getDecorView());
                if (controller != null) {
                    controller.setAppearanceLightStatusBars(isDarkIcons);
                    controller.setAppearanceLightNavigationBars(isDarkIcons);
                }

                if (Build.VERSION.SDK_INT < Build.VERSION_CODES.VANILLA_ICE_CREAM) {
                    applyLegacyBarColors(window, statusBarHex, navBarHex);
                }
            } catch (Throwable ignored) {
                // Non-fatal on restricted system windows
            }
            call.resolve();
        });
    }

    @SuppressWarnings("deprecation")
    private static void applyLegacyBarColors(Window window, String statusBarHex, String navBarHex) {
        if (statusBarHex != null && !statusBarHex.isEmpty()) {
            try {
                window.setStatusBarColor(Color.parseColor(statusBarHex));
            } catch (IllegalArgumentException ignored) {}
        }
        if (navBarHex != null && !navBarHex.isEmpty()) {
            try {
                window.setNavigationBarColor(Color.parseColor(navBarHex));
            } catch (IllegalArgumentException ignored) {}
        }
    }

    @RequiresApi(api = Build.VERSION_CODES.S)
    private static JSObject buildLightScheme(Context ctx) {
        int a1_0 = ContextCompat.getColor(ctx, android.R.color.system_accent1_0);
        int a1_100 = ContextCompat.getColor(ctx, android.R.color.system_accent1_100);
        int a1_600 = ContextCompat.getColor(ctx, android.R.color.system_accent1_600);
        int a1_900 = ContextCompat.getColor(ctx, android.R.color.system_accent1_900);

        int a2_0 = ContextCompat.getColor(ctx, android.R.color.system_accent2_0);
        int a2_100 = ContextCompat.getColor(ctx, android.R.color.system_accent2_100);
        int a2_600 = ContextCompat.getColor(ctx, android.R.color.system_accent2_600);
        int a2_900 = ContextCompat.getColor(ctx, android.R.color.system_accent2_900);

        int a3_100 = ContextCompat.getColor(ctx, android.R.color.system_accent3_100);
        int a3_600 = ContextCompat.getColor(ctx, android.R.color.system_accent3_600);
        int a3_900 = ContextCompat.getColor(ctx, android.R.color.system_accent3_900);

        int n1_0 = ContextCompat.getColor(ctx, android.R.color.system_neutral1_0);
        int n1_10 = ContextCompat.getColor(ctx, android.R.color.system_neutral1_10);
        int n1_50 = ContextCompat.getColor(ctx, android.R.color.system_neutral1_50);
        int n1_100 = ContextCompat.getColor(ctx, android.R.color.system_neutral1_100);
        int n1_900 = ContextCompat.getColor(ctx, android.R.color.system_neutral1_900);

        int n2_200 = ContextCompat.getColor(ctx, android.R.color.system_neutral2_200);
        int n2_500 = ContextCompat.getColor(ctx, android.R.color.system_neutral2_500);
        int n2_700 = ContextCompat.getColor(ctx, android.R.color.system_neutral2_700);

        JSObject light = new JSObject();
        light.put("primary", toHex(a1_600));
        light.put("onPrimary", toHex(a1_0));
        light.put("primaryContainer", toHex(a1_100));
        light.put("onPrimaryContainer", toHex(a1_900));
        light.put("secondary", toHex(a2_600));
        light.put("onSecondary", toHex(a2_0));
        light.put("secondaryContainer", toHex(a2_100));
        light.put("onSecondaryContainer", toHex(a2_900));
        light.put("tertiary", toHex(a3_600));
        light.put("tertiaryContainer", toHex(a3_100));
        light.put("onTertiaryContainer", toHex(a3_900));
        light.put("surface", toHex(blendRgb(n1_10, n1_50, 0.25f)));
        light.put("surfaceContainerLowest", toHex(n1_0));
        light.put("surfaceContainerLow", toHex(blendRgb(n1_10, n1_50, 0.75f)));
        light.put("surfaceContainer", toHex(blendRgb(n1_50, n1_100, 0.20f)));
        light.put("surfaceContainerHigh", toHex(blendRgb(n1_50, n1_100, 0.60f)));
        light.put("surfaceContainerHighest", toHex(n1_100));
        light.put("onSurface", toHex(n1_900));
        light.put("onSurfaceVariant", toHex(n2_700));
        light.put("outline", toHex(n2_500));
        light.put("outlineVariant", toHex(n2_200));
        return light;
    }

    @RequiresApi(api = Build.VERSION_CODES.S)
    private static JSObject buildDarkScheme(Context ctx) {
        int a1_100 = ContextCompat.getColor(ctx, android.R.color.system_accent1_100);
        int a1_200 = ContextCompat.getColor(ctx, android.R.color.system_accent1_200);
        int a1_700 = ContextCompat.getColor(ctx, android.R.color.system_accent1_700);
        int a1_800 = ContextCompat.getColor(ctx, android.R.color.system_accent1_800);

        int a2_100 = ContextCompat.getColor(ctx, android.R.color.system_accent2_100);
        int a2_200 = ContextCompat.getColor(ctx, android.R.color.system_accent2_200);
        int a2_700 = ContextCompat.getColor(ctx, android.R.color.system_accent2_700);
        int a2_800 = ContextCompat.getColor(ctx, android.R.color.system_accent2_800);

        int a3_100 = ContextCompat.getColor(ctx, android.R.color.system_accent3_100);
        int a3_200 = ContextCompat.getColor(ctx, android.R.color.system_accent3_200);
        int a3_700 = ContextCompat.getColor(ctx, android.R.color.system_accent3_700);

        int n1_100 = ContextCompat.getColor(ctx, android.R.color.system_neutral1_100);
        int n1_700 = ContextCompat.getColor(ctx, android.R.color.system_neutral1_700);
        int n1_800 = ContextCompat.getColor(ctx, android.R.color.system_neutral1_800);
        int n1_900 = ContextCompat.getColor(ctx, android.R.color.system_neutral1_900);
        int n1_1000 = ContextCompat.getColor(ctx, android.R.color.system_neutral1_1000);

        int n2_200 = ContextCompat.getColor(ctx, android.R.color.system_neutral2_200);
        int n2_300 = ContextCompat.getColor(ctx, android.R.color.system_neutral2_300);
        int n2_500 = ContextCompat.getColor(ctx, android.R.color.system_neutral2_500);
        int n2_700 = ContextCompat.getColor(ctx, android.R.color.system_neutral2_700);

        JSObject dark = new JSObject();
        dark.put("primary", toHex(a1_200));
        dark.put("onPrimary", toHex(a1_800));
        dark.put("primaryContainer", toHex(a1_700));
        dark.put("onPrimaryContainer", toHex(a1_100));
        dark.put("secondary", toHex(a2_200));
        dark.put("onSecondary", toHex(a2_800));
        dark.put("secondaryContainer", toHex(a2_700));
        dark.put("onSecondaryContainer", toHex(a2_100));
        dark.put("tertiary", toHex(a3_200));
        dark.put("tertiaryContainer", toHex(a3_700));
        dark.put("onTertiaryContainer", toHex(a3_100));
        dark.put("surface", toHex(blendRgb(n1_1000, n1_900, 0.60f)));
        dark.put("surfaceContainerLowest", toHex(blendRgb(n1_1000, n1_900, 0.40f)));
        dark.put("surfaceContainerLow", toHex(n1_900));
        dark.put("surfaceContainer", toHex(blendRgb(n1_900, n1_800, 0.20f)));
        dark.put("surfaceContainerHigh", toHex(blendRgb(n1_900, n1_800, 0.70f)));
        dark.put("surfaceContainerHighest", toHex(blendRgb(n1_800, n1_700, 0.20f)));
        dark.put("onSurface", toHex(n1_100));
        dark.put("onSurfaceVariant", toHex(n2_200));
        dark.put("outline", toHex(blendRgb(n2_500, n2_300, 0.50f)));
        dark.put("outlineVariant", toHex(n2_700));
        return dark;
    }

    private static int blendRgb(int c1, int c2, float ratio) {
        float inv = 1f - ratio;
        int r = Math.round(Color.red(c1) * inv + Color.red(c2) * ratio);
        int g = Math.round(Color.green(c1) * inv + Color.green(c2) * ratio);
        int b = Math.round(Color.blue(c1) * inv + Color.blue(c2) * ratio);
        return Color.rgb(r, g, b);
    }

    private static String toHex(int color) {
        return String.format(java.util.Locale.US, "#%06X", (0xFFFFFF & color));
    }
}
