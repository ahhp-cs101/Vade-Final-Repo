package com.vade.clinicalreader;

import static org.junit.Assert.*;
import android.app.Activity;
import android.content.Context;
import android.view.View;
import android.view.WindowManager;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.annotation.Config;

@RunWith(RobolectricTestRunner.class)
@Config(sdk = 34)
public class WorkspacePrivacyTest {
    private Activity activity;
    @Before public void setup() {
        activity = Robolectric.buildActivity(Activity.class).setup().get();
        activity.setContentView(new View(activity));
        activity.getSharedPreferences("workspace_privacy", Context.MODE_PRIVATE).edit().clear().commit();
    }
    private boolean protectedWindow() {
        return (activity.getWindow().getAttributes().flags & WindowManager.LayoutParams.FLAG_SECURE) != 0;
    }
    @Test public void biometricPromptPermissionIsDeclared() throws Exception {
        android.content.pm.PackageInfo info = activity.getPackageManager().getPackageInfo(
            activity.getPackageName(), android.content.pm.PackageManager.GET_PERMISSIONS);
        assertTrue(java.util.Arrays.asList(info.requestedPermissions).contains(android.Manifest.permission.USE_BIOMETRIC));
    }
    @Test public void noLockKeepsWorkspaceVisible() {
        WorkspacePrivacy privacy = new WorkspacePrivacy(activity);
        privacy.stop();
        privacy.start();
        assertFalse(protectedWindow());
        assertEquals(View.VISIBLE, activity.findViewById(android.R.id.content).getVisibility());
    }
    @Test public void secureScreenAloneDoesNotPrompt() {
        activity.getSharedPreferences("workspace_privacy", Context.MODE_PRIVATE).edit().putBoolean("secure", true).commit();
        WorkspacePrivacy privacy = new WorkspacePrivacy(activity);
        privacy.start();
        assertTrue(protectedWindow());
        assertEquals(View.VISIBLE, activity.findViewById(android.R.id.content).getVisibility());
    }
    @Test public void missingDeviceLockKeepsContentCovered() {
        activity.getSharedPreferences("workspace_privacy", Context.MODE_PRIVATE).edit().putBoolean("lock", true).commit();
        WorkspacePrivacy privacy = new WorkspacePrivacy(activity);
        privacy.start();
        assertTrue(protectedWindow());
        assertEquals(View.INVISIBLE, activity.findViewById(android.R.id.content).getVisibility());
        assertTrue(activity.getSharedPreferences("workspace_privacy", Context.MODE_PRIVATE).getBoolean("lock", false));
    }
    @Test public void coldStartCoversContentBeforeAuthentication() {
        activity.getSharedPreferences("workspace_privacy", Context.MODE_PRIVATE).edit().putBoolean("lock", true).commit();
        WorkspacePrivacy privacy = new WorkspacePrivacy(activity);
        assertTrue(protectedWindow());
        assertEquals(View.INVISIBLE, activity.findViewById(android.R.id.content).getVisibility());
        privacy.finish(true); // An unsolicited result cannot unlock the screen.
        assertEquals(View.INVISIBLE, activity.findViewById(android.R.id.content).getVisibility());
    }
}
