// Manually invoked on an unlocked Vade Test device with an existing library.
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';

if (!process.argv.includes('--imported')) throw Error('Explicit --imported opt-in required');
const adb = (...args) => execFileSync('adb', args, {encoding:'utf8',timeout:510_000});
const pkg = 'com.vade.clinicalreader.devicetest';
if (!adb('shell','pm','path',pkg).includes('package:')) throw Error('Install Vade Test first');
await build({
  entryPoints:['scripts/imported-pdf-narration.ts'],
  outfile:'android/app/build/generated/narrationProbe/narration.js',
  bundle:true, format:'iife', minify:true, platform:'browser', target:'chrome120',
  define:{'import.meta.url':'location.href'},
});
execFileSync('./gradlew',['-PvadeDeviceTest',':app:assembleDebugAndroidTest','--offline','--max-workers=3','-q'],
  {cwd:'android',stdio:'inherit'});
adb('install','-r','-t','android/app/build/outputs/apk/androidTest/debug/app-debug-androidTest.apk');
const report = adb('shell','am','instrument','-w','-e','imported','true',
  '-e','localAudio',String(process.argv.includes('--local-audio')),
  '-e','class','com.vade.clinicalreader.ImportedPdfNarrationTest',
  pkg+'.test/androidx.test.runner.AndroidJUnitRunner');
console.log(report);
if (!report.includes('OK (1 test)')) process.exitCode=1;
