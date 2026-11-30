// Public stable releases start at 1.0.0. Pre-1.0 gaps are audited separately;
// never synthesize historical tags or npm publications.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

export const repository = 'tbielich/ui-foundations-runtime';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const stable = /^(?:[1-9]\d*)\.\d+\.\d+$/;
export function compareVersions(a, b) {
  const x = a.split('.').map(Number), y = b.split('.').map(Number);
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
}
export function releaseNotes(changelog, version) {
  const sections = [...changelog.matchAll(/^## (\d+\.\d+\.\d+)\b[^\n]*\n([\s\S]*?)(?=^## |$(?![\s\S]))/gm)];
  const matches = sections.filter(m => m[1] === version);
  if (matches.length !== 1 || !matches[0][2].trim()) throw new Error(`${version}: require exactly one nonempty tagged CHANGELOG.md section`);
  let notes = matches[0][2].trim();
  // Frozen v1.0.0 editorial defect: its tagged changelog retained this
  // pre-release paragraph. The public release correctly omitted it.
  if (version === '1.0.0') notes = notes.replace(/\n\nThe package version remains at 0\.9\.0 until the final human-approved release cut\.[\s\S]*$/, '');
  return notes;
}
export function validateIdentity({ tag, sha, pkg, lock, changelog, published }) {
  const version = tag.replace(/^v/, '');
  if (tag !== `v${version}` || !stable.test(version)) throw new Error(`Expected stable release tag vMAJOR.MINOR.PATCH (>=1.0.0), got ${tag}`);
  for (const [label, value] of [['package.json', pkg], ['package-lock.json', lock], ['lock root', lock.packages?.['']]]) {
    if (value?.version !== version || value?.name !== 'ui-foundations') throw new Error(`${tag}: ${label} must identify ui-foundations@${version}`);
  }
  if (!/^[a-f0-9]{40}$/.test(sha)) throw new Error(`${tag}: unresolved Git commit`);
  if (published !== undefined && (!published || published.version !== version || published.gitHead !== sha)) {
    throw new Error(`${tag}: public npm version/gitHead must match ${sha}; approve the CI stage first; never republish or move the tag`);
  }
  return releaseNotes(changelog, version);
}
function command(program, args, input) {
  const r = spawnSync(program, args, { cwd: root, encoding: 'utf8', input, maxBuffer: 32 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(`${program} ${args.join(' ')}: ${r.stderr || r.error || `exit ${r.status}`}`);
  return r.stdout.trim();
}
function identity(tag, git) {
  const sha = git('rev-parse', '--verify', `refs/tags/${tag}^{commit}`);
  const read = file => git('show', `${sha}:${file}`);
  return { tag, sha, pkg: JSON.parse(read('package.json')), lock: JSON.parse(read('package-lock.json')), changelog: read('CHANGELOG.md') };
}
export function planRelease(release, tag, notes) {
  if (!release) return 'create';
  if (release.tag_name !== tag || release.draft || release.prerelease) throw new Error(`${tag}: existing GitHub Release must be public and stable; review manually`);
  if (!release.body?.trim()) return 'fill-notes';
  if (!release.body.replaceAll('\r\n', '\n').includes(notes)) throw new Error(`${tag}: GitHub notes differ from tagged changelog; review manually (existing notes will not be overwritten)`);
  return 'none';
}
export async function run({ mode = 'audit', tag, execute = command, request = fetch } = {}) {
  const git = (...args) => execute('git', args);
  if (!['audit', 'finalize', 'prepare'].includes(mode)) throw new Error(`Unknown mode ${mode}`);
  if (tag && !/^v[1-9]\d*\.\d+\.\d+$/.test(tag)) throw new Error(`Invalid stable tag: ${tag}`);
  const current = JSON.parse(fs.readFileSync(path.join(root, 'package.json')));
  const lock = JSON.parse(fs.readFileSync(path.join(root, 'package-lock.json')));
  for (const value of [lock, lock.packages?.['']]) {
    if (value?.version !== current.version || value?.name !== current.name) throw new Error('Checkout package.json/package-lock.json identity mismatch');
  }
  if (mode === 'prepare') {
    if (!tag) throw new Error('prepare requires --tag vMAJOR.MINOR.PATCH');
    const data = identity(tag, git);
    validateIdentity(data);
    if (git('rev-parse', 'HEAD') !== data.sha) throw new Error(`${tag}: staging checkout must equal tag commit ${data.sha}`);
    const publicVersion = await request(`https://registry.npmjs.org/ui-foundations/${data.pkg.version}`, { signal: AbortSignal.timeout(30000) });
    if (publicVersion.ok) throw new Error(`${tag}: npm version already public; use finalize, never stage or republish it`);
    if (publicVersion.status !== 404) throw new Error(`${tag}: npm HTTP ${publicVersion.status}; cannot safely stage`);
    console.log(`${tag}: local identity and changelog verified; staging is not public publication`);
    return;
  }
  const response = await request('https://registry.npmjs.org/ui-foundations', { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(`Public npm registry HTTP ${response.status}; retry audit without publishing`);
  const registry = await response.json();
  const releases = JSON.parse(execute('gh', ['api', '--paginate', '--slurp', `repos/${repository}/releases?per_page=100`])).flat();
  const tags = git('tag', '--list').split('\n').filter(t => stable.test(t.slice(1)) && t.startsWith('v'));
  const versions = [...new Set([
    ...tags.map(t => t.slice(1)),
    ...Object.keys(registry.versions).filter(v => stable.test(v)),
    ...releases.map(r => r.tag_name.replace(/^v/, '')).filter(v => stable.test(v)),
    ...[...fs.readFileSync(path.join(root, 'CHANGELOG.md'), 'utf8').matchAll(/^## (\d+\.\d+\.\d+)\b/gm)].map(m => m[1]).filter(v => stable.test(v)),
    current.version,
  ])].sort(compareVersions);
  const failures = [];
  for (const version of tag ? [tag.slice(1)] : versions) {
    const target = `v${version}`;
    try {
      const data = identity(target, git);
      const notes = validateIdentity({ ...data, published: registry.versions[version] ?? null });
      if (git('ls-remote', 'origin', `refs/tags/${target}`, `refs/tags/${target}^{}`).split('\n').at(-1)?.split(/\s/)[0] !== data.sha) throw new Error(`${target}: remote tag differs from audited commit`);
      const existing = releases.find(r => r.tag_name === target);
      const action = planRelease(existing, target, notes);
      if (action !== 'none') {
        if (mode !== 'finalize') throw new Error(`${target}: ${action === 'create' ? 'missing GitHub Release' : 'empty GitHub notes'}; run finalize after reviewing tagged changelog and public npm identity`);
        // Recheck immutable tag and npm metadata before writing; --verify-tag
        // prevents gh from creating an absent tag. Never edit nonempty notes.
        const fresh = await request(`https://registry.npmjs.org/ui-foundations/${version}`, { signal: AbortSignal.timeout(30000) });
        if (!fresh.ok) throw new Error(`${target}: npm readback HTTP ${fresh.status}`);
        validateIdentity({ ...data, published: await fresh.json() });
        if (action === 'create') execute('gh', ['release', 'create', target, '--repo', repository, '--verify-tag', '--title', target, '--notes-file', '-', '--latest=false'], notes);
        else execute('gh', ['release', 'edit', target, '--repo', repository, '--notes-file', '-'], notes);
        const verified = JSON.parse(execute('gh', ['api', `repos/${repository}/releases/tags/${target}`]));
        if (planRelease(verified, target, notes) !== 'none') throw new Error(`${target}: correction readback failed`);
      }
      console.log(`${target}: Git ${data.sha}, public npm gitHead, lockfile and GitHub notes consistent (${action})`);
    } catch (error) { failures.push(error.message); }
  }
  const expectedLatest = versions.at(-1);
  if (registry['dist-tags'].latest !== expectedLatest) failures.push(`npm latest=${registry['dist-tags'].latest}; expected ${expectedLatest}; review dist-tags manually`);
  if (!failures.length && !tag) {
    const latest = JSON.parse(execute('gh', ['api', `repos/${repository}/releases/latest`]));
    if (latest.tag_name !== `v${expectedLatest}`) {
      if (mode === 'finalize') {
        execute('gh', ['release', 'edit', `v${expectedLatest}`, '--repo', repository, '--latest']);
        const readback = JSON.parse(execute('gh', ['api', `repos/${repository}/releases/latest`]));
        if (readback.tag_name !== `v${expectedLatest}`) failures.push('GitHub latest correction readback failed');
      } else failures.push(`GitHub latest=${latest.tag_name}; expected v${expectedLatest}; run finalize`);
    }
  }
  if (failures.length) throw new Error(failures.join('\n'));
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  let mode = 'audit', tag;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--mode') { mode = args[++i]; if (!mode) throw new Error('--mode requires a value'); }
    else if (args[i] === '--tag') { tag = args[++i]; if (!tag) throw new Error('--tag requires a value'); }
    else throw new Error(`Unknown argument ${args[i]}`);
  }
  run({ mode, tag }).catch(error => { console.error(error.message); process.exitCode = 1; });
}
