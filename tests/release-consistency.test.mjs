import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { releaseNotes, validateIdentity, planRelease, compareVersions, run } from '../scripts/release-consistency.mjs';

const sha = 'a'.repeat(40);
const pkg = { name: 'ui-foundations', version: '1.2.0' };
const changelog = '## 1.2.0 — today\n\n### Added\n\n- Content.\n\n## 1.1.0 — yesterday\n\n- Older.\n';
const data = () => ({ tag: 'v1.2.0', sha, pkg, lock: { ...pkg, packages: { '': pkg } }, changelog, published: { ...pkg, gitHead: sha } });

test('notes are bounded to the tagged section; duplicates and empty sections fail', () => {
  assert.equal(releaseNotes(changelog, '1.2.0'), '### Added\n\n- Content.');
  for (const text of ['', '## 1.2.0\n\n', changelog + '\n## 1.2.0\n- Duplicate']) assert.throws(() => releaseNotes(text, '1.2.0'));
  assert.ok(compareVersions('1.10.0', '1.9.0') > 0);
});

test('all package and lock identities and public npm commit must agree', () => {
  assert.ok(validateIdentity(data()));
  for (const alter of [
    d => { d.pkg = { ...pkg, version: '1.3.0' }; },
    d => { d.lock.version = '1.1.0'; },
    d => { d.lock.packages[''] = { ...pkg, name: 'other' }; },
    d => { d.published.gitHead = 'b'.repeat(40); },
    d => { d.published = null; },
    d => { d.sha = ''; },
    d => { d.tag = 'v1.2.0-beta'; },
  ]) { const d = data(); alter(d); assert.throws(() => validateIdentity(d)); }
});

test('existing notes are preserved; drafts and conflicting notes need manual review', () => {
  assert.equal(planRelease(null, 'v1.2.0', 'notes'), 'create');
  assert.equal(planRelease({ tag_name: 'v1.2.0', body: '' }, 'v1.2.0', 'notes'), 'fill-notes');
  assert.equal(planRelease({ tag_name: 'v1.2.0', body: 'notes\nextra' }, 'v1.2.0', 'notes'), 'none');
  for (const release of [{ draft: true }, { prerelease: true }, { body: 'conflicting' }]) assert.throws(() => planRelease({ tag_name: 'v1.2.0', ...release }, 'v1.2.0', 'notes'));
});

// Exercise orchestration against immutable real tagged inputs, with all external
// reads/writes replaced. This catches accidental publish/tag mutation and reruns.
function fixture() {
  const versions = ['1.0.0', '1.1.0', '1.2.0'];
  const registry = { versions: {}, 'dist-tags': { latest: '1.2.0' } };
  const identities = {};
  for (const v of versions) {
    const tag = `v${v}`;
    identities[tag] = execFileSync('git', ['rev-parse', `${tag}^{commit}`], { encoding: 'utf8' }).trim();
    registry.versions[v] = { version: v, gitHead: identities[tag] };
  }
  const releases = versions.slice(0, 2).map(v => ({ tag_name: `v${v}`, body: v === '1.1.0' ? '' : releaseNotes(execFileSync('git', ['show', `v${v}:CHANGELOG.md`], { encoding: 'utf8' }), v) }));
  let latest = 'v1.1.0';
  const writes = [];
  const execute = (program, args, input) => {
    if (program === 'git') {
      if (args[0] === 'ls-remote') return `${identities[args[2].replace('refs/tags/', '')]}\t${args[2]}`;
      return execFileSync(program, args, { encoding: 'utf8' }).trim();
    }
    assert.equal(program, 'gh');
    if (args[0] === 'api') {
      const url = args.at(-1);
      if (url.endsWith('/latest')) return JSON.stringify({ tag_name: latest });
      if (url.includes('/tags/')) return JSON.stringify(releases.find(r => r.tag_name === url.split('/').at(-1)));
      return JSON.stringify([releases]);
    }
    assert.equal(args[0], 'release');
    writes.push(args);
    const target = args[2];
    if (args.includes('--latest')) latest = target;
    else if (args[1] === 'create') { assert.ok(args.includes('--verify-tag')); releases.push({ tag_name: target, body: input }); }
    else releases.find(r => r.tag_name === target).body = input;
    return '';
  };
  const request = async url => ({ ok: true, json: async () => url.endsWith('/ui-foundations') ? registry : registry.versions[url.split('/').at(-1)] });
  return { execute, request, writes, registry, releases };
}

test('audit fails without mutations; finalize repairs notes and missing release, then is idempotent', async () => {
  const f = fixture();
  await assert.rejects(run(f), /empty GitHub notes[\s\S]*missing GitHub Release/);
  assert.equal(f.writes.length, 0);
  await run({ ...f, mode: 'finalize' });
  assert.equal(f.writes.length, 3); // fill 1.1 notes, create 1.2, latest pointer
  await run({ ...f, mode: 'finalize' });
  await run(f);
  assert.equal(f.writes.length, 3);
});

test('unpublished or wrong-commit npm versions cannot create GitHub Releases', async () => {
  for (const published of [undefined, { version: '1.2.0', gitHead: 'b'.repeat(40) }]) {
    const f = fixture(); f.registry.versions['1.2.0'] = published;
    await assert.rejects(run({ ...f, mode: 'finalize', tag: 'v1.2.0' }), /public npm version\/gitHead/);
    assert.equal(f.writes.length, 0);
  }
});

test('network failures and incorrect dist-tags fail closed', async () => {
  const f = fixture();
  await assert.rejects(run({ ...f, request: async () => ({ ok: false, status: 503 }) }), /HTTP 503/);
  f.registry['dist-tags'].latest = '1.1.0';
  await assert.rejects(run({ ...f, mode: 'finalize' }), /npm latest=1.1.0/);
  assert.ok(!f.writes.some(args => args.includes('--latest')));
});

test('workflow reuses staging, separates public finalization, and never publishes locally', () => {
  const workflow = readFileSync('.github/workflows/publish.yml', 'utf8');
  assert.match(workflow, /npm stage publish --access public/);
  assert.match(workflow, /--mode prepare/);
  assert.match(workflow, /schedule:/);
  assert.match(workflow, /CONSISTENCY_MODE:/);
  assert.match(workflow, /ref: main/);
  const scripts = JSON.parse(readFileSync('package.json')).scripts;
  assert.doesNotMatch(scripts['release:publish'], /npm publish/);
});

test('staging refuses an already-public version and fails closed on registry outages', async () => {
  const f = fixture();
  const execute = (program, args, input) => program === 'git' && args.join(' ') === 'rev-parse HEAD'
    ? f.registry.versions['1.2.0'].gitHead : f.execute(program, args, input);
  await assert.rejects(run({ ...f, execute, mode: 'prepare', tag: 'v1.2.0' }), /already public/);
  await assert.rejects(run({ ...f, execute, mode: 'prepare', tag: 'v1.2.0', request: async () => ({ ok: false, status: 503 }) }), /cannot safely stage/);
  await run({ ...f, execute, mode: 'prepare', tag: 'v1.2.0', request: async () => ({ ok: false, status: 404 }) });
  assert.equal(f.writes.length, 0);
});

test('remote tag drift blocks a GitHub correction', async () => {
  const f = fixture();
  const execute = (program, args, input) => program === 'git' && args[0] === 'ls-remote'
    ? `${'b'.repeat(40)}\t${args[2]}` : f.execute(program, args, input);
  await assert.rejects(run({ ...f, execute, mode: 'finalize', tag: 'v1.2.0' }), /remote tag differs/);
  assert.equal(f.writes.length, 0);
});
