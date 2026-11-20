import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { blocked } from '../hooks/guard.mjs';

const guard = fileURLToPath(new URL('../hooks/guard.mjs', import.meta.url));
const run = input => execFileSync(process.execPath, [guard], { input, encoding: 'utf8' });

test('blocks archived paths from Claude file tools', () => {
  assert.ok(blocked('Read', { file_path: 'F:\\repo\\.archive\\docs\\PLAN.md' }));
  assert.ok(blocked('Read', { file_path: '/repo/.archive/docs/PLAN.md' }));
  assert.ok(blocked('Read', { file_path: '.archive/PLAN.md' }));
  assert.ok(blocked('Edit', { file_path: 'F:\\repo\\.ARCHIVE\\x.md' }));
  assert.ok(blocked('NotebookEdit', { notebook_path: '/repo/.archive/n.ipynb' }));
  assert.ok(blocked('Grep', { pattern: 'x', path: '/repo/.archive' }));
  assert.ok(blocked('Grep', { pattern: 'x', glob: '.archive/**' }));
  assert.ok(blocked('Glob', { pattern: '**/.archive/*.md' }));
});

test('leaves look-alike paths and content alone', () => {
  assert.ok(!blocked('Read', { file_path: '/repo/docs/archive/x.md' }));
  assert.ok(!blocked('Read', { file_path: '/repo/my.archive/x.md' }));
  assert.ok(!blocked('Read', { file_path: '/repo/.archived/x.md' }));
  assert.ok(!blocked('Grep', { pattern: '\\.archive/', path: '/repo' }));
  assert.ok(!blocked('Write', { file_path: '/repo/a.md', content: 'see .archive/old.md' }));
  assert.ok(!blocked('Read', { file_path: 42 }));
  assert.ok(!blocked('Read', undefined));
});

test('blocks shell reads but allows git and the archive script', () => {
  assert.ok(blocked('Bash', { command: 'cat .archive/PLAN.md' }));
  assert.ok(blocked('PowerShell', { command: 'Get-Content F:\\repo\\.archive\\PLAN.md' }));
  assert.ok(blocked('shell', { command: ['bash', '-lc', 'rg foo .archive/'] }));
  assert.ok(blocked('Bash', { command: 'git -C r mv a .archive/a; cat .archive/a' }));
  assert.ok(blocked('Bash', { command: 'git log .archive && cat .archive/b' }));
  assert.ok(!blocked('Bash', { command: 'git -C /repo mv docs/old.md .archive/docs/old.md' }));
  assert.ok(!blocked('Bash', { command: 'node "/p/skills/delulint/scripts/archive.mjs" /repo docs/old.md' }));
  assert.ok(!blocked('Bash', { command: 'rg TODO src' }));
  assert.ok(!blocked('Bash', { command: 'git -C "$R" mv a .archive/a' }));
  assert.ok(!blocked('Bash', { command: 'git log .archive 2>&1' }));
  assert.ok(!blocked('PowerShell', { command: '& "C:\\Program Files\\Git\\cmd\\git.exe" mv a .archive\\a' }));
  assert.ok(!blocked('Bash', { command: 'grep -r foo . --exclude-dir=.archive' }));
  assert.ok(!blocked('Bash', { command: "rg foo --glob '!.archive'" }));
  assert.ok(blocked('Bash', { command: 'cat<.archive/x' }));
  assert.ok(blocked('PowerShell', { command: 'cat (.archive/x)' }));
});

test('blocks Codex apply_patch edits inside the archive', () => {
  assert.ok(blocked('apply_patch', { input: '*** Begin Patch\n*** Update File: .archive/a.md\n@@\n-x\n+y\n*** End Patch' }));
  assert.ok(blocked('apply_patch', { input: '*** Begin Patch\n*** Update File: docs/a.md\n*** Move to: .archive/a.md\n*** End Patch' }));
  assert.ok(!blocked('apply_patch', { input: '*** Begin Patch\n*** Update File: docs/a.md\n@@\n-.archive/x\n+y\n*** End Patch' }));
});

test('hook process emits a deny and fails open', () => {
  const deny = JSON.parse(run(JSON.stringify({ tool_name: 'Read', tool_input: { file_path: '/r/.archive/a.md' } })));
  assert.equal(deny.hookSpecificOutput.permissionDecision, 'deny');
  assert.equal(run(JSON.stringify({ tool_name: 'Read', tool_input: { file_path: '/r/a.md' } })), '');
  assert.equal(run('not json'), '');
});
