import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { archive } from '../skills/delulint/scripts/archive.mjs';

function repo() {
  const root = mkdtempSync(join(tmpdir(), 'delulint-'));
  execFileSync('git', ['init', '-q', root]);
  mkdirSync(join(root, 'docs'));
  writeFileSync(join(root, 'docs', 'old.md'), 'stale\n');
  execFileSync('git', ['-C', root, 'add', '.']);
  return root;
}

test('moves a tracked file under .archive and adds .ignore', t => {
  const root = repo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  archive(root, ['docs/old.md']);
  assert.ok(!existsSync(join(root, 'docs', 'old.md')));
  assert.equal(readFileSync(join(root, '.archive', 'docs', 'old.md'), 'utf8'), 'stale\n');
  assert.equal(readFileSync(join(root, '.archive', '.ignore'), 'utf8'), '*\n');
  const staged = execFileSync('git', ['-C', root, 'diff', '--cached', '--name-only'], { encoding: 'utf8' });
  assert.match(staged, /\.archive\/docs\/old\.md/);
  assert.match(staged, /\.archive\/\.ignore/);
});

test('rejects escapes, archived and missing paths before moving anything', t => {
  const root = repo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  assert.throws(() => archive(root, ['docs/old.md', '../x']), /inside the repo/);
  assert.throws(() => archive(root, ['.archive/a']), /already archived/);
  assert.throws(() => archive(root, ['nope.md']), /missing/);
  assert.throws(() => archive(join(root, 'docs'), ['old.md']), /repository root/);
  assert.throws(() => archive(root, ['.Archive/a']), /already archived/);
  assert.throws(() => archive(root, ['docs/old.md', 'docs/old.md']), /listed twice/);
  writeFileSync(join(root, 'docs', 'new.md'), 'untracked\n');
  assert.throws(() => archive(root, ['docs/old.md', 'docs/new.md']), /not tracked/);
  assert.ok(existsSync(join(root, 'docs', 'old.md')));
  assert.ok(!existsSync(join(root, '.archive')));
});

test('works when .archive is gitignored', t => {
  const root = repo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  writeFileSync(join(root, '.gitignore'), '.archive/\n');
  archive(root, ['docs/old.md']);
  assert.ok(existsSync(join(root, '.archive', 'docs', 'old.md')));
});

test('runs as a CLI through a symlinked path', t => {
  const root = repo();
  const link = mkdtempSync(join(tmpdir(), 'delulint-link-'));
  t.after(() => [root, link].forEach(dir => rmSync(dir, { recursive: true, force: true })));
  const scripts = fileURLToPath(new URL('../skills/delulint/scripts', import.meta.url));
  symlinkSync(scripts, join(link, 's'), 'junction');
  execFileSync(process.execPath, [join(link, 's', 'archive.mjs'), root, 'docs/old.md']);
  assert.ok(existsSync(join(root, '.archive', 'docs', 'old.md')));
});
