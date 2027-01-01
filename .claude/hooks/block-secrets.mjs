// Claude Code runs this before every shell command (see .claude/settings.json).
// For a git commit, it reads what the commit adds and stops the commit
// (exit code 2) if it finds a secret. It names the file, never the secret.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { commitIncludesUnstaged, findSecrets, isCommit } from './secrets.mjs';

const input = JSON.parse(readFileSync(0, 'utf8') || '{}');
const command = input.tool_input?.command ?? '';
if (!isCommit(command)) process.exit(0);

const cwd = input.cwd || process.cwd();
const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

let diff = git('diff', '--cached', '--no-color', '--unified=0');
if (commitIncludesUnstaged(command)) diff += '\n' + git('diff', '--no-color', '--unified=0');

const findings = findSecrets(diff);
if (findings.length === 0) process.exit(0);

const lines = findings.map(({ file, kind }) => `- ${file}: ${kind}`);
console.error(
  [
    'Commit blocked: it looks like it adds a secret.',
    ...lines,
    'Keep keys in a .env file (it is in .gitignore), unstage the file, and commit again.',
  ].join('\n'),
);
process.exit(2);
