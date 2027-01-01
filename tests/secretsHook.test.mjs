// Runs the real hook script in a throwaway git repo. It is a .mjs file because it
// uses Node's own modules, and the project has no Node type definitions.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, describe, expect, test } from 'vitest';

// Built from pieces, so this file itself never holds a secret.
const fake = { supabaseSecret: 'sb_' + 'secret_' + 'x'.repeat(32) };

describe('the hook script', () => {
  const script = resolve('.claude/hooks/block-secrets.mjs');
  let dir = '';

  afterEach(() => {
    if (dir) rmSync(dir, { recursive: true, force: true });
    dir = '';
  });

  function repoWith(content) {
    dir = mkdtempSync(join(tmpdir(), 'charted-secrets-'));
    const git = (...args) => spawnSync('git', args, { cwd: dir, encoding: 'utf8' });
    git('init', '-q');
    writeFileSync(join(dir, 'config.ts'), content);
    git('add', 'config.ts');
    return dir;
  }

  function runHook(cwd, command) {
    const input = JSON.stringify({ tool_name: 'Bash', tool_input: { command }, cwd });
    return spawnSync(process.execPath, [script], { cwd, input, encoding: 'utf8' });
  }

  test('blocks a commit that adds a secret, and says where without showing it', () => {
    const result = runHook(repoWith(`export const key = "${fake.supabaseSecret}";\n`), 'git commit -m "x"');
    expect(result.status).toBe(2);
    expect(result.stderr).toContain('config.ts');
    expect(result.stderr).not.toContain(fake.supabaseSecret);
  });

  test('lets a clean commit through', () => {
    expect(runHook(repoWith('export const ok = 1;\n'), 'git commit -m "x"').status).toBe(0);
  });

  test('does nothing for a command that is not a commit', () => {
    expect(runHook(repoWith(`export const key = "${fake.supabaseSecret}";\n`), 'git status').status).toBe(0);
  });
});
