import { grantAdmin, setUser } from './server.mjs';
import { loginToClaude } from './claude-profile.mjs';

const [command, identifier] = process.argv.slice(2);

try {
  if (command === 'user') await setUser(identifier);
  else if (command === 'admin') grantAdmin(identifier);
  else if (command === 'claude-login') loginToClaude(identifier);
  else throw new Error('Usage: node server/cli.mjs <user|admin|claude-login> <username-or-email>');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
