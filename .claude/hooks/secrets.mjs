// Finds secrets (keys, tokens, passwords) in the lines a commit adds.
// Used by block-secrets.mjs, which Claude Code runs before every commit.

/** Each pattern matches one kind of secret. The secret itself is never reported. */
const PATTERNS = [
  { kind: 'Supabase secret key', regex: /\bsb_secret_[A-Za-z0-9_-]{20,}/ },
  { kind: 'JSON Web Token (for example a Supabase service key)', regex: /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/ },
  { kind: 'private key', regex: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { kind: 'API key starting with sk-', regex: /\bsk-[A-Za-z0-9_-]{20,}/ },
  { kind: 'GitHub token', regex: /\bgh[pousr]_[A-Za-z0-9]{30,}/ },
  { kind: 'AWS access key', regex: /\bAKIA[0-9A-Z]{16}\b/ },
];

/** A .env file holds secrets, except a template named .env.example. */
function isEnvFile(path) {
  const name = path.split('/').pop() ?? '';
  return (name === '.env' || name.startsWith('.env.')) && name !== '.env.example';
}

/**
 * @param {string} diff Output of `git diff`, for example `git diff --cached`.
 * @returns {{ file: string, kind: string }[]}
 */
export function findSecrets(diff) {
  const findings = [];
  let file = '';
  for (const line of diff.split('\n')) {
    if (line.startsWith('+++ ')) {
      file = line.replace(/^\+\+\+ (b\/)?/, '');
      if (file !== '/dev/null' && isEnvFile(file)) findings.push({ file, kind: '.env file' });
      continue;
    }
    if (!line.startsWith('+')) continue;
    for (const { kind, regex } of PATTERNS) {
      if (regex.test(line)) findings.push({ file, kind });
    }
  }
  return findings;
}

/** True when a shell command makes a git commit. */
export function isCommit(command) {
  return /\bgit\s+(-\S+\s+)*commit\b/.test(command);
}

/** True when the commit also takes changed files that were not staged (-a / --all). */
export function commitIncludesUnstaged(command) {
  return /\bcommit\b.*(\s--all\b|\s-[A-Za-z]*a[A-Za-z]*\b)/.test(command);
}
