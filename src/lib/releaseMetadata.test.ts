import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { androidVersionCode, releaseTag, signingPlan } from '../../scripts/release-metadata.mjs';

test('Android codes increase with workflow runs and remain stable on reruns',()=>{
  const properties='android.useAndroidX=true\r\nvadeVersionCode=102\r\n';
  assert.equal(androidVersionCode(properties,'53'),155);
  assert.equal(androidVersionCode(properties,'54'),156);
  assert.equal(androidVersionCode(properties,'53'),155);
  assert.equal(androidVersionCode(properties,'2099999898'),2100000000);
  for(const run of [undefined,'','0','-1','1.5','3x','2099999899']) {
    assert.throws(()=>androidVersionCode(properties,run));
  }
  for(const raw of ['',properties+properties,'vadeVersionCode=-2','vadeVersionCode=0']){
    assert.throws(()=>androidVersionCode(raw,'1'));
  }
});

const options = {
  event: 'workflow_dispatch', ref: 'refs/heads/main', defaultBranch: 'main',
  input: 'v6.9.0', version: '6.9.0', androidVersion: '6.9.0',
};

test('release dry run checks tracked metadata and extracts only the requested notes', t => {
  const cwd = mkdtempSync(join(tmpdir(), 'vade-release-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  mkdirSync(join(cwd, 'android/app'), { recursive: true });
  for (const file of ['package.json', 'package-lock.json', 'CHANGELOG.md', 'android/app/build.gradle', 'android/gradle.properties']) {
    copyFileSync(file, join(cwd, file));
  }
  const version = JSON.parse(readFileSync(join(cwd, 'package.json'), 'utf8')).version;
  const output = join(cwd, 'outputs');
  const run = () => spawnSync(process.execPath, [resolve('scripts/release-metadata.mjs')], {
    cwd, encoding: 'utf8', env: {
      GITHUB_EVENT_NAME: 'workflow_dispatch', GITHUB_REF: 'refs/heads/main', DEFAULT_BRANCH: 'main',
      GITHUB_RUN_NUMBER: '60', GITHUB_OUTPUT: output, RELEASE_TAG: `v${version}`,
    },
  });
  const result = run();
  assert.equal(result.status, 0, result.stderr);
  assert.ok(readFileSync(output, 'utf8').includes(`tag=v${version}\nsigning_version=v${version}\n`));
  const notes = readFileSync(join(cwd, 'release-notes.md'), 'utf8');
  assert.ok(notes.startsWith(`## v${version} `));
  assert.equal(notes.match(/^## v/gm)?.length, 1);
  writeFileSync(join(cwd, 'package-lock.json'), '{}');
  const stale = run();
  assert.notEqual(stale.status, 0);
  assert.match(stale.stderr, /package-lock\.json/);
});

test('pull requests, branch pushes, and empty manual runs never select a release', () => {
  assert.equal(releaseTag({ ...options, event: 'pull_request', ref: 'refs/pull/1/merge' }), '');
  assert.equal(releaseTag({ ...options, event: 'push' }), '');
  assert.equal(releaseTag({ ...options, input: '' }), '');
});

test('manual signing produces a versioned artifact without authorizing publication', () => {
  const request = { ...options, signOnly: true, input: '' };
  assert.deepEqual(signingPlan(request), { tag:'', signingVersion:'v6.9.0' });
  assert.deepEqual(signingPlan(options), { tag:'v6.9.0', signingVersion:'v6.9.0' });
  assert.deepEqual(signingPlan({ ...options, input:'' }), { tag:'', signingVersion:'' });
  assert.throws(() => signingPlan({ ...request, ref:'refs/heads/feature' }));
  assert.throws(() => signingPlan({ ...request, event:'pull_request' }));
  assert.throws(() => signingPlan({ ...request, event:'push' }));
  assert.throws(() => signingPlan({ ...request, input:options.input }));
});

test('release selection requires the correct ref and matching package, tag and APK versions', () => {
  assert.equal(releaseTag(options), 'v6.9.0');
  assert.equal(releaseTag({ ...options, event: 'push', ref: 'refs/tags/v6.9.0' }), 'v6.9.0');
  assert.throws(() => releaseTag({ ...options, ref: 'refs/heads/other' }));
  assert.throws(() => releaseTag({ ...options, event: 'push', ref: 'refs/tags/v1.0.0' }));
  assert.throws(() => releaseTag({ ...options, input: 'v6.9.0\nother=1' }));
  assert.throws(() => releaseTag({ ...options, androidVersion: '6.3.0' }));
});
