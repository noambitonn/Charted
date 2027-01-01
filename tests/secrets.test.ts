import { describe, expect, test } from 'vitest';
import { commitIncludesUnstaged, findSecrets, isCommit } from '../.claude/hooks/secrets.mjs';

// Fake secrets are built from pieces (the same ones are in secretsHook.test.mjs), so this file itself never holds one
// and the hook does not block committing it.
const fake = {
  supabaseSecret: 'sb_' + 'secret_' + 'x'.repeat(32),
  jwt: ['ey' + 'J' + 'a'.repeat(20), 'ey' + 'J' + 'b'.repeat(40), 'c'.repeat(43)].join('.'),
  privateKey: '-----BEGIN ' + 'PRIVATE KEY-----',
  openAi: 's' + 'k-' + 'proj' + 'A1b2C3d4'.repeat(4),
  github: 'gh' + 'p_' + 'A1b2C3d4E5f6'.repeat(3),
  aws: 'AK' + 'IA' + 'ABCDEFGHIJKLMNOP',
};

function addedLine(file: string, line: string): string {
  return [
    `diff --git a/${file} b/${file}`,
    `--- a/${file}`,
    `+++ b/${file}`,
    '@@ -1,1 +1,2 @@',
    ' const unchanged = 1;',
    `+${line}`,
  ].join('\n');
}

function newFile(file: string, line: string): string {
  return [
    `diff --git a/${file} b/${file}`,
    'new file mode 100644',
    '--- /dev/null',
    `+++ b/${file}`,
    '@@ -0,0 +1 @@',
    `+${line}`,
  ].join('\n');
}

describe('findSecrets', () => {
  test.each(Object.entries(fake))('finds a %s key on an added line', (_kind, secret) => {
    const findings = findSecrets(addedLine('src/config.ts', `const key = "${secret}";`));
    expect(findings).toHaveLength(1);
    expect(findings[0]!.file).toBe('src/config.ts');
  });

  test('never repeats the secret itself in what it reports', () => {
    const findings = findSecrets(addedLine('src/config.ts', `key=${fake.supabaseSecret}`));
    expect(JSON.stringify(findings)).not.toContain(fake.supabaseSecret);
  });

  test('flags a .env file that is added, and allows .env.example', () => {
    expect(findSecrets(newFile('.env', 'SUPABASE_URL=https://example.supabase.co'))).toHaveLength(1);
    expect(findSecrets(newFile('server/.env.local', 'A=1'))).toHaveLength(1);
    expect(findSecrets(newFile('.env.example', 'SUPABASE_URL='))).toHaveLength(0);
  });

  test('ignores a removed line, so deleting a secret is never blocked', () => {
    const diff = addedLine('src/config.ts', 'const fine = 1;').replace(' const unchanged = 1;', `-key=${fake.jwt}`);
    expect(findSecrets(diff)).toHaveLength(0);
  });

  test('passes ordinary code and song data', () => {
    const diff = [
      addedLine('src/game/game.ts', 'export const MIN_SONGS_PER_PLAYER = 15;'),
      addedLine('data/songs.json', '{ "deezerTrackId": 3135556, "title": "Skyfall", "year": 2012 },'),
      addedLine('README.md', 'Put the Supabase keys in a .env file, never in the code.'),
    ].join('\n');
    expect(findSecrets(diff)).toHaveLength(0);
  });
});

describe('isCommit and commitIncludesUnstaged', () => {
  test('checks only commands that make a commit', () => {
    expect(isCommit('git commit -m "Add mixes"')).toBe(true);
    expect(isCommit('git add . && git commit -F msg.txt')).toBe(true);
    expect(isCommit('git status')).toBe(false);
    expect(isCommit('npm test')).toBe(false);
  });

  test('knows when a commit also takes files that were not staged', () => {
    expect(commitIncludesUnstaged('git commit -am "x"')).toBe(true);
    expect(commitIncludesUnstaged('git commit --all -m "x"')).toBe(true);
    expect(commitIncludesUnstaged('git commit -m "x"')).toBe(false);
  });
});
