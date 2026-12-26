# Building the Native Vade Android APK (OnePlus Ace 5)

Vade includes a complete **Capacitor 8** native Android wrapper under `/android/` plus a custom **Android Storage Access Framework (`SafPdfPlugin`)** plugin that enables:

- **Zero-duplication reading of 400–500 MB textbooks** directly from your phone's storage via positional byte-range streaming.
- **Persistable read+write permissions** across app restarts.
- **Direct in-place PDF annotation saving** (writes standard ISO 32000 `/Highlight`, `/Underline`, `/Ink`, and `/Text` annotations back into your original `.pdf` file so Xodo, Adobe, and Preview show every mark natively).

### File safety and device testing

Vade accepts external PDFs through `content://` grants. Temporary shares are copied into private storage. Private PDF saves validate the staged file and replace the original by rename. For a writable document provider, Vade stages the new PDF and keeps a private recovery copy while writing. Allow free space for both copies. Provider rollback is best-effort: if the write and rollback both fail, Vade reports the retained recovery path in app-private storage. Do not clear app data or uninstall in this situation.

Android automatic backup and device transfer are disabled. Keep independent copies of textbooks and a full workspace export. Before shipping, use disposable PDFs to check Open With, Share, relinking, read-only grants, and save/reopen on a device with the target document providers. The JVM tests simulate provider failures and cannot confirm a cloud provider's write behavior.

---

## Option A: GitHub Actions

Pull requests and pushes to `main` or `master` run a clean npm install, TypeScript checks, unit tests, a production web build, Capacitor sync, Chromium smoke tests, Android unit tests and an unsigned release build. The `unsigned-apk` artifact is for validation. Manual runs with a blank `release_tag` also stop here.

### One-time release protection

1. In **Settings → Environments**, create `android-release`. Restrict deployments to the default branch and release tags (`v*`). Configure required reviewers, prevent self-review where supported, and protect the default branch and `v*` tags with GitHub rulesets. These controls require repository administrator configuration.
2. Put the signing secrets listed below in **that environment**. Move any existing repository signing secrets there and remove the repository copies. Continue using your existing release keystore for upgrades.
3. Allow GitHub Actions to publish releases. Only the publication job requests `contents: write`. Signing runs separately on a fresh runner with the unsigned APK and Android SDK tools.

### Publish a version

1. Set `package.json` and Android `versionName` to the same version and update `package-lock.json`. Add a matching `## v6.4.0` section to `CHANGELOG.md` for custom notes. Otherwise GitHub generates the notes. Merge the tested commit into the default branch.
2. Choose **one** trigger:
   - **Manual:** Select **Actions → Build & Release Vade Android APK → Run workflow**, choose the default branch and enter the matching version (e.g. `v6.4.0`) in `release_tag`.
   - **Tag:** Push a matching tag on a commit already in the default branch, e.g. `git tag v6.4.0` followed by `git push origin v6.4.0`.
3. Review the commit and approve the `android-release` deployment. CI verifies the app ID, version, alignment and signature before publishing `Vade-v6.4.0.apk` on **Releases**. Existing release assets are never overwritten.

CI sets `versionCode` to `23 + GITHUB_RUN_NUMBER`. Keep the workflow run history when migrating the project, or raise the offset above the highest shipped code.

---

## Seamless In-Place APK Upgrades (Fixing Signature Conflicts)

Android only allows updating an installed APK in place when the new APK is signed with the **exact same signing certificate** (and has a higher `versionCode`). Without a persistent keystore, each GitHub Actions runner generates a fresh random debug key, causing Android to reject updates with a signature conflict.

### Signing secrets

1. **For a new app only**, generate a signing keystore once. Store it outside the repository and keep a secure backup:
   ```bash
   keytool -genkeypair -v \
     -keystore vade-release.jks \
     -keyalg RSA -keysize 2048 -validity 10000 \
     -alias vade
   ```
2. **Base64-encode the keystore file:**
   - **macOS:** `base64 -i vade-release.jks | pbcopy`
   - **Linux:** `base64 -w 0 vade-release.jks`
   - **Windows (PowerShell):** `[Convert]::ToBase64String([IO.File]::ReadAllBytes("vade-release.jks")) | Set-Clipboard`
3. Add these four **environment secrets** under `android-release`:
   - `KEYSTORE_BASE64` — Base64 from step 2
   - `KEYSTORE_PASSWORD` — keystore password
   - `KEY_ALIAS` — e.g. `vade`
   - `KEY_PASSWORD` — signing key password
4. Switching certificates requires uninstalling the old app. Verify a full backup and retain the original PDF files before doing so.

---

## Option B: Build Locally with Android Studio or Gradle

**Prerequisites:** Node.js 22.22.2 with npm 10.9.7, JDK 21, Android SDK platform 36 and build-tools 35.0.0. Set `ANDROID_HOME` to your SDK directory.

```bash
npm ci
npm run android:sync
(cd android && ./gradlew :app:testDebugUnitTest :app:assembleRelease)
```

Without signing variables, the build produces `android/app/build/outputs/apk/release/app-release-unsigned.apk`. For an installable build, use either:
- **Android Studio:** Run `npm run android:open`, wait for Gradle sync, and click **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
- **Command Line (Signed Release APK):**
  ```bash
  export VADE_KEYSTORE_PATH="/path/to/vade-release.jks"
  export VADE_KEYSTORE_PASSWORD="your-keystore-password"
  export VADE_KEY_ALIAS="vade"
  export VADE_KEY_PASSWORD="your-key-password"
  cd android
   ./gradlew assembleRelease -PversionCode=100
  ```
   Choose a `versionCode` higher than the installed build. The signed APK is generated at:
  `android/app/build/outputs/apk/release/app-release.apk`

