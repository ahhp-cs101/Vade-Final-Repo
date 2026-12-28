import test from 'node:test';
import assert from 'node:assert/strict';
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
