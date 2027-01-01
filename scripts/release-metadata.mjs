import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';

export function androidVersionCode(properties, runNumber) {
  const entries = [...properties.matchAll(/^vadeVersionCode=(.*)$/gm)];
  const base = entries[0]?.[1];
  if (entries.length !== 1 || !/^[1-9]\d*$/.test(base) || !/^[1-9]\d*$/.test(runNumber)) {
    throw new Error('Expected one positive vadeVersionCode and a positive GITHUB_RUN_NUMBER.');
  }
  const code = Number(base) + Number(runNumber);
  if (!Number.isSafeInteger(code) || code > 2_100_000_000) {
    throw new Error('Android versionCode exceeds 2100000000.');
  }
  return code;
}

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

export function signingPlan(options) {
  const tag = releaseTag(options);
  if (!options.signOnly) return { tag, signingVersion: tag };
  if (options.event !== 'workflow_dispatch' || options.ref !== `refs/heads/${options.defaultBranch}` || tag) {
    throw new Error('Sign-only builds require a manual run on the default branch with a blank release_tag.');
  }
  return { tag: '', signingVersion: `v${options.version}` };
}

if (import.meta.main) {
  const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
  const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'));
  if (lock.version !== version || lock.packages?.['']?.version !== version) {
    throw new Error('Update package-lock.json to match the release version.');
  }
  const gradle = readFileSync('android/app/build.gradle', 'utf8');
  const code = androidVersionCode(readFileSync('android/gradle.properties', 'utf8'), process.env.GITHUB_RUN_NUMBER);
  const { tag, signingVersion } = signingPlan({
    signOnly: process.env.SIGN_ONLY === 'true',
    event: process.env.GITHUB_EVENT_NAME,
    ref: process.env.GITHUB_REF,
    defaultBranch: process.env.DEFAULT_BRANCH,
    input: process.env.RELEASE_TAG,
    version,
    androidVersion: gradle.match(/^\s*versionName\s+"([^"]+)"/m)?.[1],
  });
  appendFileSync(process.env.GITHUB_OUTPUT, `tag=${tag}\nsigning_version=${signingVersion}\nversion_code=${code}\nversion_name=${version}\n`);
  console.log(`Vade ${version} · Android versionCode ${code}`);
  if (tag) {
    const sections = readFileSync('CHANGELOG.md', 'utf8').split(/(?=^## v)/m);
    const notes = sections.find((section) => section.split(/\s+/, 2)[1] === tag);
    writeFileSync('release-notes.md', notes?.trim() ?? '');
  }
}
