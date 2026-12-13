import { execFile, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { promisify } from 'node:util';

const exec = promisify(execFile);
export const claudeCommand = process.env.SEVEN_CLAUDE || 'claude';
const normalize = (identifier = '') => identifier.trim().toLowerCase();

export function canUseLocalClaude(user) {
  const account = normalize(process.env.SEVEN_DOT_ACCOUNT);
  return !user.demo && process.env.SEVEN_DOT === 'local' && Boolean(account) && normalize(user.email) === account;
}

function claudeProfile(identifier) {
  const scope = JSON.stringify([process.cwd(), resolve(process.env.SEVEN_DATA || 'data'), normalize(identifier)]);
  const directory = join(homedir(), '.seven', 'claude', createHash('sha256').update(scope).digest('hex'));
  // Give Claude a dedicated login and omit credentials and provider settings from the server environment.
  return {
    cwd: tmpdir(),
    env: { HOME: homedir(), PATH: process.env.PATH || '/usr/local/bin:/usr/bin:/bin', CLAUDE_CONFIG_DIR: directory },
  };
}

export function loginToClaude(identifier) {
  if (!normalize(identifier)) throw new Error('Give the username or email you use to sign in to Seven.');
  const profile = claudeProfile(identifier);
  mkdirSync(profile.env.CLAUDE_CONFIG_DIR, { recursive: true, mode: 0o700 });
  const login = spawnSync(claudeCommand, ['auth', 'login'], { ...profile, stdio: 'inherit' });
  if (login.error) throw login.error;
  if (login.status !== 0) throw new Error('Claude sign-in did not finish.');
}

export async function verifiedClaudeProfile(user) {
  if (!canUseLocalClaude(user)) throw new Error('Claude is disabled for this account.', { cause: 'CLAUDE_PROFILE' });
  const profile = claudeProfile(user.email);
  try {
    const { stdout } = await exec(claudeCommand, ['auth', 'status'], { ...profile, timeout: 5000, maxBuffer: 64 * 1024 });
    const status = JSON.parse(stdout);
    if (status.loggedIn === true && status.authMethod === 'claude.ai' && status.configDirectory === profile.env.CLAUDE_CONFIG_DIR) {
      return profile;
    }
  } catch (error) {
    if (error.code === 'ENOENT') throw error;
  }
  throw new Error('Sign in with your Claude subscription using the Seven terminal setup.', { cause: 'CLAUDE_PROFILE' });
}
