# Building the Native Vade Android APK (OnePlus Ace 5)

### Settings checks before release

Run `./gradlew :app:testDebugUnitTest` from `android/`. On a device, set a secure Android screen lock and enable **Privacy & security → Require Android device authentication**. Check cold start, prompt cancellation, timeout on return, screenshot blocking and the recent-apps preview. If Android’s screen lock is removed, set one again in Android Settings and reopen Vade. Authentication uses the device credential or supported strong biometrics; this gate does not encrypt the workspace database.

Test a `.vade-sec` manual export and restore preview through the Android document picker. Confirm TalkBack navigation, stylus pressure and battery saver on hardware. Keep test archives and passwords out of release artifacts.

Vade includes a complete **Capacitor 8** native Android wrapper under `/android/` plus a custom **Android Storage Access Framework (`SafPdfPlugin`)** plugin that enables:

- **Zero-duplication reading of 400–500 MB textbooks** directly from your phone's storage via positional byte-range streaming.
- **Persistable read+write permissions** across app restarts.
- **Direct in-place PDF annotation saving** (writes standard ISO 32000 `/Highlight`, `/Underline`, `/Ink`, and `/Text` annotations back into your original `.pdf` file so Xodo, Adobe, and Preview show every mark natively).

### File safety and device testing

Vade accepts external PDFs through `content://` grants. Temporary shares are copied into private storage. Private PDF saves validate the staged file and replace the original by rename. For a writable document provider, Vade stages the new PDF and keeps a private recovery copy while writing. Allow free space for both copies. Provider rollback is best-effort: if the write and rollback both fail, Vade reports the retained recovery path in app-private storage. Do not clear app data or uninstall in this situation.

Android automatic backup and device transfer are disabled. Keep independent copies of textbooks and a full workspace export. Before shipping, use disposable PDFs to check Open With, Share, relinking, read-only grants, and save/reopen on a device with the target document providers. The JVM tests simulate provider failures and cannot confirm a cloud provider's write behavior.

### Study preview device checks

- On a test profile, interrupt a note save by stopping the app. Reopen it and check the committed note or recover the draft as a separate copy. Repeat with low storage. Keep an independent backup throughout.
- With a pressure-capable pen, compare light and heavy strokes with pressure enabled and disabled. Lasso two strokes, move them, reopen the book, and undo. Save twice after editing a highlight and check the result in another reader.
- In airplane mode, use **Annotations & OCR** on a sideways two-column page containing decimals and units. Check reading order and numbers, save a distinctive correction to the index, restart, and search for the corrected text. Compare the cited note with the original PDF.
- Check notes containing tables with TalkBack in both orientations, with the keyboard open. Confirm that closing **Check sources** restores focus to its trigger and that navigation behind the PDF reader is inaccessible while reading.
- Restore a full backup on a second device (with the optional search index omitted). Verify plan dates and weekdays, preset colors and widths, pen pressure, toolbar order, and that approved OCR corrections and rollback snapshots still recover. Relink PDFs separately.
- Alternate between two large books at fixed zoom. Record switching latency, peak memory, and battery use for identical reading sessions with battery saver enabled and disabled. Use the same display brightness and refresh rate.

---

## Optional Kokoro narration (Android)

In **Settings → Read aloud & speech**, open **Kokoro**, download the
132 MB pack over Wi-Fi, then tap **Use Kokoro** or choose a narrator. Keep
Vade open during installation. Allow 400 MB of free space. On interruption
retry from the start. The download contains all five selectable English
voices; narration needs no connection. Android's selected voice and Vade's
system-engine mode remain separate. Removing the active pack switches back
to the Android voice. A restored preference may require a fresh download.

Gradle fetches [Sherpa-ONNX 1.12.23](https://github.com/k2-fsa/sherpa-onnx/releases/tag/v1.12.23)
once, verifying the AAR against its pinned SHA-256. To seed an offline
build, place `sherpa-onnx-1.12.23.aar` in
`$GRADLE_USER_HOME/caches/vade/` and prime Maven dependencies, including
Commons Compress. The APK includes the JNI runtime; model data stays in
Android's private no-backup directory. Before distributing, review the
runtime and model licenses, including linked eSpeak NG and ONNX Runtime.

For an offline physical-device test use `npm run test:device -- --kokoro`.
Install the pack in **Vade Test** first, or set `VADE_KOKORO_ARCHIVE` to
the absolute path of the [official compressed archive](https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/kokoro-int8-multi-lang-v1_0.tar.bz2)
outside the repository. The runner transfers the file into the isolated
app and uses the same SHA-256 check and extraction as an in-app download.
The test requires a real Kokoro WAV and exercises synthetic note playback,
focus loss and manual pause. It does not test the phone's HTTPS connection.
On API 35+ `KokoroPdfTest` also extracts text from a temporary PDF and
checks that all five speakers generate audio, including a switch between
US and British English. To run just that test on an already provisioned
Vade Test installation, without seeding the notebook or changing preferences:

```
adb shell am instrument -w -e class com.vade.clinicalreader.KokoroPdfTest com.vade.clinicalreader.devicetest.test/androidx.test.runner.AndroidJUnitRunner
```

**Faster synthesis** is on by default for Kokoro. It renders at up to 1.5×
and compensates with Android playback speed. Turn it off to compare the
unmodified voice. Rendering time depends on the phone, passage and thermal
conditions. Three CPU threads were fastest in the initial PKG110 trial.
To measure warm startup and three transitions without touching the library,
use the provisioned test APK and instrumentation with the phone unlocked:

```
adb shell am instrument -w -e class 'com.vade.clinicalreader.KokoroSpeedTest#consecutiveClips' com.vade.clinicalreader.devicetest.test/androidx.test.runner.AndroidJUnitRunner
```

This uses muted MediaPlayer playback and native Kokoro synthesis with
synthetic sentences. It measures callback-to-start intervals, not audible
silence. Add `-e prime true` before `-e class` to prepare the first clip
in memory, simulate a session stop and report preparation and subsequent
startup separately. Both runs exclude model loading and reader processing.
Use `#compareThreads` to measure the raw model; add `-e rates true`
for a rate comparison on three threads.

### MultiTTS (optional Android engine)

Use Android device speech with MultiTTS (`org.nobody.multitts`) as the
system engine, and Auto or WAV-Ahead. Vade adjusts the buffer to measured
render time and listening speed, with up to seven upcoming clips, and
prepares the next page when auto-advance is enabled. To send
the opening passage to MultiTTS before playback, enable **Prepare MultiTTS
before Play** under Offline Android Audio Mode. This is off by default.
Choose offline voices in MultiTTS; Vade cannot verify the external app's
network behavior. Stream mode bypasses these file optimizations.

With the isolated APK and instrumentation installed, the following checks
the default and each English voice reported as offline. It sends synthetic
text to MultiTTS, checks voice IDs, and times preparation and cached WAV
retrieval without playing sound. Voice `-1` is the default.

```
adb shell am instrument -w -e class com.vade.clinicalreader.MultiTtsSpeedTest com.vade.clinicalreader.devicetest.test/androidx.test.runner.AndroidJUnitRunner
```

For connected prose add `-e paragraph true` before `-e class` (three
sentences), optionally with `-e longSample true` (four sentences).
Use `-e voiceIndex 0` to test the first voice independently. Rapid
switches between voices have intermittently timed out even when the
same voice worked on its own. The test checks WAV generation and duration;
use **Test Voice** to judge rhythm and intonation.

MultiTTS groups ordinary prose within the same paragraph, targeting
175 characters at the opening and 280 thereafter. Keep **Multi-sentence
paragraph flow** on for connected speech. Lecturer keeps ordinary prose
at the chosen rate and uses a smaller slowdown for clinical material.
Steady disables Vade's contextual slowdowns and additional pauses.

### Opt-in imported PDF check

With the user's permission, an unlocked Vade Test installation and the
Android build environment configured, run:

```sh
node scripts/test-imported-narration.mjs --imported --local-audio
```

This installs the instrumentation APK only. It bundles current workspace
speech code for a read-only sample of up to six imported books, using
the installed app's WebView and PDF worker. It compares original text
and text-only reflow plans for both engines and reports counts and timing.
`--local-audio` requires the Kokoro pack, generates sample WAVs on the
phone and deletes them. Omit it for planning only. No imported text is
sent to MultiTTS. Use `-e section true` with `MultiTtsSpeedTest` for a
synthetic section heading. Do not run the seeding smoke suite on a
populated installation. This sample does not exercise OCR, visual reflow
graphics, audible playback or highlighting against a real-time clock.

### Lecturer listening checks

For both Kokoro and MultiTTS, check an unpunctuated list in a note and
PDF. Try numbered items, checkboxes, nested bullets, and a wrapped dose.
Lecturer targets a 480 ms item break at 1×, accounting for up to 120 ms
of existing WAV padding. Steady keeps separate utterances with terminal
punctuation but adds no timed pause. PDF detection needs list structure
or extractable markers; image-only bullets may require reflow or OCR.

In Vade Test, compare **Lecturer** and **Steady** at the same voice and
speed. Use synthetic material in a clean profile. Include a question, a
definition, a warning, a table with labelled cells and a sentence split
between two PDF pages. Check the exact spoken values and Word Glow for
`0.05mcg/kg/min`, `q4–6h`, `HbA1c=6.5%` and `PaO₂/FiO₂`. Repeat at 1×,
1.25×, 1.5× and 2×. Per-voice timing estimates live only in memory.
Benchmark intervals exclude audible output latency. The reader can run
out of prepared audio when synthesis stays slower than playback.

## Option A: GitHub Actions

Pull requests and pushes to `main` or `master` run a clean install, TypeScript, large-backup tests, a production web build, Capacitor sync, startup size and offline asset checks, Chromium layout and offline restore tests, Android unit tests and an unsigned release build. The `unsigned-apk` artifact is for validation. Manual runs with a blank `release_tag` and `sign_only` unchecked also stop here. The signing job compares the downloaded APK with the SHA-256 digest recorded after package validation before it loads signing secrets.

### Download a signed APK without publishing

After configuring the four signing secrets below, go to **Actions → Build & Release Vade Android APK → Run workflow**. Select the default branch, leave `release_tag` blank and check **Sign the APK without publishing**. Approve the `android-release` deployment if prompted. Download `signed-apk` from the run's **Artifacts** section and extract the APK. This signs with the release key and creates no tag or public release. A missing secret fails signing.

### One-time release protection

1. In **Settings → Environments**, create `android-release`. Restrict deployments to the default branch and release tags (`v*`). Configure required reviewers, prevent self-review where supported, and protect the default branch and `v*` tags with GitHub rulesets. These controls require repository administrator configuration.
2. Put the signing secrets listed below in **that environment**. Move any existing repository signing secrets there and remove the repository copies. Continue using your existing release keystore for upgrades.
3. Allow GitHub Actions to publish releases. Only the publication job requests `contents: write`. Signing runs separately on a fresh runner with the unsigned APK and Android SDK tools.

### Publish a version

1. Choose an unused release version. Set `package.json` and Android `versionName` to that version and update `package-lock.json`. Add a matching `## v<version> — Title` section to `CHANGELOG.md`. The release dry run in `npm test` verifies these files without creating a tag. Merge the tested commit into the default branch.
2. Choose **one** trigger:
   - **Manual:** Select **Actions → Build & Release Vade Android APK → Run workflow**, choose the default branch and enter the version prefixed with `v` in `release_tag`.
   - **Tag:** Push a matching `v<version>` tag on a commit already in the default branch.
3. Review the commit and approve the `android-release` deployment. CI verifies the app ID, version name, version code, alignment and signature before publishing `Vade-v<version>.apk` on **Releases**. Existing release assets are never overwritten.

Local builds default to `vadeVersionCode` in `android/gradle.properties` (currently `202`). CI adds `GITHUB_RUN_NUMBER` to that base, so run 60 produces `262` and a rerun keeps the same code. The workflow checks the packaged code and version name before signing and reports both in the Actions summary. Keep the workflow run history when migrating the project, or raise the base above the highest shipped code. Use a new version name for a new release if the old tag already points to another commit.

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

## Automated USB device check

With the local build prerequisites below, `npm ci`, and `adb` on PATH, connect
one unlocked Android device and approve USB debugging for this computer.
Run `npm run test:device` from the repository root. Set `ANDROID_SERIAL` if
more than one device is attached. Use `npm run test:device -- --build-only`
to compile both debug APKs without connecting a device.

The runner builds with `-PvadeDeviceTest`, checks the APK output metadata,
then installs **Vade Test** (`com.vade.clinicalreader.devicetest`) and its
instrumentation APK. Keep this sandbox for synthetic data only. Approve the
installation prompts and keep the device unlocked. Speech may be audible.
The runner stops the test app afterward and leaves both packages installed
for repeat tests. The normal Vade package and release keys are not needed.

The suite exercises SQLite, a synthetic 200-note vault, Explore summary reads,
Notebook body loading and the Android speech bridge. It injects transient
loss and gain callbacks into the running service and checks the UI and
native playback state after automatic resume and manual pause. It cannot verify audible output, real
calls, lock-screen playback or Bluetooth routing. Share the final test
summary and any failure message, omitting identifiers and private data.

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
   ./gradlew assembleRelease -PversionCode=261
  ```
   Choose a `versionCode` higher than the installed build. The signed APK is generated at:
  `android/app/build/outputs/apk/release/app-release.apk`

