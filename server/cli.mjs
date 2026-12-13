import { grantAdmin, setUser } from './server.mjs';

const [command, identifier] = process.argv.slice(2);

try {
  if (command === 'user') await setUser(identifier);
  else if (command === 'admin') grantAdmin(identifier);
  else throw new Error('Usage: node server/cli.mjs <user|admin> <username-or-email>');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
