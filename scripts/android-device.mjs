// Run from the repository root. Never clear, replace or inspect the production app.
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { closeSync, existsSync, openSync, readFileSync } from 'node:fs';

const id = 'com.vade.clinicalreader.devicetest';
const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT;
const adb = sdk && existsSync(join(sdk, 'platform-tools/adb')) ? join(sdk, 'platform-tools/adb') : 'adb';
const run = (command, args) => execFileSync(command, args, { encoding: 'utf8', timeout: 180000 });
const buildOnly = process.argv.includes('--build-only');
const kokoro = process.argv.includes('--kokoro');
const archive = process.env.VADE_KOKORO_ARCHIVE;
const devices = buildOnly ? [] : run(adb, ['devices']).trim().split(/\r?\n/).slice(1)
  .map(line => line.split(/\s+/)).filter(([serial]) => !process.env.ANDROID_SERIAL || serial === process.env.ANDROID_SERIAL);
if (!buildOnly && (devices.length !== 1 || devices[0][1] !== 'device')) {
  console.error('Connect one unlocked Android device, authorize USB debugging and retry. Use ANDROID_SERIAL to select a device.');
  process.exit(1);
}
const android = resolve('android');
const windows = process.platform === 'win32';
const build = (cmd, args, cwd) => execFileSync(cmd, args, { cwd, stdio: 'inherit', shell: windows });
build('npm', ['run', 'android:sync']);
build(windows ? 'gradlew.bat' : './gradlew',
  ['-PvadeDeviceTest', ':app:assembleDebug', ':app:assembleDebugAndroidTest'], android);
const apks = ['debug', 'androidTest/debug'].map((variant, index) => {
  const dir = join(android, 'app/build/outputs/apk', variant);
  const metadata = JSON.parse(readFileSync(join(dir, 'output-metadata.json'), 'utf8'));
  if (metadata.applicationId !== (index ? `${id}.test` : id) || metadata.elements.length !== 1)
    throw Error('Refusing unexpected APK package or split build');
  return join(dir, metadata.elements[0].outputFile);
});
if (buildOnly) process.exit(0);
const device = (...args) => run(adb, ['-s', devices[0][0], ...args]);
console.log('Android API', device('shell', 'getprop', 'ro.build.version.sdk').trim());
for (const apk of apks) {
  if (!device('install', '-r', '-t', apk).includes('Success')) throw Error('Vade Test installation failed');
}
const classes = ['VadeNativeInstrumentationTest', 'VadeDeviceSmokeTest', ...(kokoro ? ['KokoroPdfTest'] : [])]
  .map(name => `com.vade.clinicalreader.${name}`).join(',');
try {
  if (kokoro && archive) {
    const fd = openSync(archive, 'r');
    try {
      execFileSync(adb, ['-s', devices[0][0], 'shell', '-T', 'run-as', id, 'dd',
        'of=cache/kokoro-test.tar.bz2', 'bs=65536'], { stdio: [fd, 'inherit', 'inherit'] });
    } finally { closeSync(fd); }
  }
  const report = execFileSync(adb, ['-s', devices[0][0], 'shell', 'am', 'instrument', '-w',
    ...(kokoro ? ['-e', 'kokoro', 'true'] : []), '-e', 'class', classes,
    `${id}.test/androidx.test.runner.AndroidJUnitRunner`], { encoding:'utf8', timeout:kokoro ? 420000 : 180000 });
  console.log(report);
  if (!/OK \([1-9]\d* tests?\)/.test(report)) process.exitCode = 1;
} finally {
  device('shell', 'am', 'force-stop', id);
}
