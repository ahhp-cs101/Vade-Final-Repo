import test from 'node:test';
import assert from 'node:assert/strict';
import { releaseTag } from '../../scripts/release-metadata.mjs';

const options = {
  event: 'workflow_dispatch', ref: 'refs/heads/main', defaultBranch: 'main',
  input: 'v6.4.0', version: '6.4.0', androidVersion: '6.4.0',
};

test('pull requests, branch pushes, and empty manual runs never select a release', () => {
  assert.equal(releaseTag({ ...options, event: 'pull_request', ref: 'refs/pull/1/merge' }), '');
  assert.equal(releaseTag({ ...options, event: 'push' }), '');
  assert.equal(releaseTag({ ...options, input: '' }), '');
});

test('release selection requires the correct ref and matching package, tag and APK versions', () => {
  assert.equal(releaseTag(options), 'v6.4.0');
  assert.equal(releaseTag({ ...options, event: 'push', ref: 'refs/tags/v6.4.0' }), 'v6.4.0');
  assert.throws(() => releaseTag({ ...options, ref: 'refs/heads/other' }));
  assert.throws(() => releaseTag({ ...options, event: 'push', ref: 'refs/tags/v1.0.0' }));
  assert.throws(() => releaseTag({ ...options, input: 'v6.4.0\nother=1' }));
  assert.throws(() => releaseTag({ ...options, androidVersion: '6.3.0' }));
});
