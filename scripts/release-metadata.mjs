import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';

export function releaseTag({ event, ref, defaultBranch, input, version, androidVersion }) {
  if (!/^\d+\.\d+\.\d+(?:-[a-zA-Z0-9.-]+)?$/.test(version) || version !== androidVersion) {
    throw new Error('package.json and Android versionName must have the same release version.');
  }
  let requested;
  if (event === 'push' && ref.startsWith('refs/tags/')) {
    requested = ref.slice('refs/tags/'.length);
  } else if (event === 'workflow_dispatch' && input) {
    if (ref !== `refs/heads/${defaultBranch}`) {
      throw new Error('Manual releases must run on the default branch.');
    }
    requested = input;
  } else {
    return '';
  }
  const tag = `v${version}`;
  if (requested !== tag) throw new Error(`Release tag must match ${tag}.`);
  return tag;
}

if (import.meta.main) {
  const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
  const gradle = readFileSync('android/app/build.gradle', 'utf8');
  const tag = releaseTag({
    event: process.env.GITHUB_EVENT_NAME,
    ref: process.env.GITHUB_REF,
    defaultBranch: process.env.DEFAULT_BRANCH,
    input: process.env.RELEASE_TAG,
    version,
    androidVersion: gradle.match(/^\s*versionName\s+"([^"]+)"/m)?.[1],
  });
  appendFileSync(process.env.GITHUB_OUTPUT, `tag=${tag}\n`);
  if (tag) {
    const sections = readFileSync('CHANGELOG.md', 'utf8').split(/(?=^## v)/m);
    const notes = sections.find((section) => section.split(/\s+/, 2)[1] === tag);
    writeFileSync('release-notes.md', notes?.trim() ?? '');
  }
}
