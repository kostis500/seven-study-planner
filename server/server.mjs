import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createHash, randomBytes, randomInt, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { DatabaseSync } from 'node:sqlite';
import { dashboardStore, initialDashboard, validDashboard } from './dashboard-store.mjs';
import { friendsStore } from './friends-store.mjs';
import { togetherStore, TOGETHER_MINUTES } from './together-store.mjs';
import { dotBrain } from './dot-brain.mjs';
import { homeworkInbox, MESSAGE_LIMIT } from './homework-inbox.mjs';
import { demoDashboard } from './demo-dashboard.mjs';

const DATA = process.env.SEVEN_DATA || resolve('data');
const PORT = Number(process.env.PORT) || 7777;
const DAY = 86400_000;

/* ================================================================ the database */
mkdirSync(DATA, { recursive: true, mode: 0o700 });
const db = new DatabaseSync(join(DATA, 'seven.db'));
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password TEXT NOT NULL,              -- salt:hash, never the password itself
    created_at INTEGER NOT NULL
  ) STRICT;
  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,              -- a hash of the cookie, so a copy of this file can't be used to log in
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  ) STRICT;
  CREATE TABLE IF NOT EXISTS admins (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE
  ) STRICT;
  CREATE TABLE IF NOT EXISTS demo_accounts (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  ) STRICT;
`);
db.exec('PRAGMA busy_timeout = 5000');
export const dashboards = dashboardStore(db);
const friends = friendsStore(db);
const together = togetherStore(db);
const dot = dotBrain();
const inbox = homeworkInbox();

/* ================================================================ passwords and sessions */
const derive = promisify(scrypt);
const COST = { N: 2 ** 17, r: 8, p: 1, maxmem: 256 * 1024 * 1024 };
const hash = async (password, salt = randomBytes(16)) => `${salt.toString('hex')}:${(await derive(password, salt, 32, COST)).toString('hex')}`;
const matches = async (password, stored) => {
  const made = await hash(password, Buffer.from(stored.split(':')[0], 'hex'));
  return timingSafeEqual(Buffer.from(made), Buffer.from(stored));
};
const sha = (token) => createHash('sha256').update(token).digest('hex');
const tokenOf = (req) => /(?:^|;\s*)seven=([\w-]+)/.exec(req.headers.cookie ?? '')?.[1] ?? '';
const findSessionUser = db.prepare(`SELECT u.id, u.email, a.user_id IS NOT NULL AS admin, d.user_id IS NOT NULL AS demo
  FROM sessions s JOIN users u ON u.id = s.user_id LEFT JOIN admins a ON a.user_id = u.id
  LEFT JOIN demo_accounts d ON d.user_id = u.id
  WHERE s.token = ? AND s.expires_at > ?`);
export const userOf = (req) => findSessionUser.get(sha(tokenOf(req)), Date.now());
// Real accounts stay positive so an expired guest's ID can never become a real account.
const nextAccountId = '(SELECT COALESCE(MAX(id), 0) + 1 FROM users WHERE id > 0)';

/* ================================================================ node server/cli.mjs user <username-or-email> */
export async function setUser(identifier) {
  if (!/^(?:[\w-]+|\S+@\S+\.\S+)$/.test(identifier ?? '')) {
    throw new Error('Give a username or full email: node server/cli.mjs user <username-or-email>');
  }
  const password = await askPassword(`Password for ${identifier} (8 characters or more): `);
  if (password.length < 8) throw new Error('That password is too short. Nothing was saved.');
  const { id } = db.prepare(`INSERT INTO users (id, email, password, created_at) VALUES (${nextAccountId}, ?, ?, ?)
    ON CONFLICT (email) DO UPDATE SET password = excluded.password RETURNING id`).get(identifier, await hash(password), Date.now());
  db.prepare('DELETE FROM sessions WHERE user_id = ?').run(id);   // a new password logs out everywhere
  console.log(`Saved. ${identifier} can log in.`);
}

export function grantAdmin(identifier) {
  const user = db.prepare('SELECT id, email FROM users WHERE id > 0 AND email = ?').get(identifier ?? '');
  if (!user) throw new Error('Choose an existing account: node server/cli.mjs admin <username-or-email>');
  db.prepare('INSERT OR IGNORE INTO admins (user_id) VALUES (?)').run(user.id);
  console.log(`Admin access granted to ${user.email}.`);
}

// reads one line without showing it
function askPassword(question) {
  const { stdin, stdout } = process;
  stdout.write(question);
  if (stdin.isTTY) stdin.setRawMode(true);
  stdin.setEncoding('utf8');
  return new Promise((resolve) => {
    let typed = '';
    const done = () => { if (stdin.isTTY) stdin.setRawMode(false); stdin.pause(); stdout.write('\n'); resolve(typed); };
    stdin.on('end', done);
    stdin.on('data', (chunk) => {
      for (const ch of chunk) {
        if (ch === '\r' || ch === '\n') { stdin.removeAllListeners(); done(); return; }
        if (ch === '\u0003') { stdin.setRawMode(false); stdout.write('\n'); process.exit(130); }
        if (ch === '\u007f' || ch === '\b') typed = typed.slice(0, -1);
        else typed += ch;
      }
    });
  });
}

/* ================================================================ the requests */
const reply = (res, status, body = {}, headers = {}) => {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers });
  res.end(JSON.stringify(body));
};

async function readJson(req, limit = 10_000) {
  let text = '';
  let tooLarge = false;
  req.setEncoding('utf8');
  for await (const chunk of req) {
    if (tooLarge) continue;
    if (text.length + chunk.length > limit) { tooLarge = true; continue; }
    text += chunk;
  }
  if (tooLarge) return null;
  try { return JSON.parse(text); } catch { return null; }
}

// ten wrong tries for an email, then a 15-minute wait; kept in memory, so a restart clears it
const tries = new Map();
let unknownPasswordHash;

async function logIn(req, res) {
  const { email, password, remember } = await readJson(req) ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') return reply(res, 400);
  const now = Date.now();
  for (const [k, t] of tries) if (t.until < now) tries.delete(k);
  const key = email.toLowerCase();
  const t = tries.get(key) ?? { count: 0, until: now + 15 * 60_000 };
  if (t.count >= 10) return reply(res, 429);
  t.count++; tries.set(key, t);            // counted before the check, so tries sent all at once count too

  const user = db.prepare('SELECT id, password FROM users WHERE email = ? AND id NOT IN (SELECT user_id FROM demo_accounts)').get(email);
  const fallback = await (unknownPasswordHash ??= hash('nobody'));
  const right = await matches(password, user?.password ?? fallback);
  if (!user || !right) return reply(res, 401);
  tries.delete(key);

  const cookie = startSession(user.id, remember, now);
  reply(res, 200, {}, { 'Set-Cookie': cookie });
}

function startSession(userId, remember, now, lifetime = (remember ? 30 : 1) * DAY) {
  const token = randomBytes(32).toString('base64url');
  db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(now);
  db.prepare('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)').run(sha(token), userId, now + lifetime);
  return `seven=${token}; Path=/; HttpOnly; SameSite=Lax${remember ? `; Max-Age=${30 * 86400}` : ''}`;
}

const DEMO_LIFETIME = 2 * 60 * 60_000;
const MAX_ACTIVE_DEMOS = 100;
const deleteDemo = db.prepare('DELETE FROM users WHERE id = ? AND id IN (SELECT user_id FROM demo_accounts)');
const pruneDemos = db.prepare('DELETE FROM users WHERE id IN (SELECT user_id FROM demo_accounts WHERE expires_at <= ?)');
const countDemos = db.prepare('SELECT COUNT(*) AS count FROM demo_accounts');
const insertDemoUser = db.prepare("INSERT INTO users (id, email, password, created_at) VALUES (?, ?, '', ?)");
const insertDemo = db.prepare('INSERT INTO demo_accounts (user_id, expires_at) VALUES (?, ?)');

async function tryDemo(req, res) {
  if (!/^application\/json(?:$|;)/i.test(req.headers['content-type'] ?? '')) return reply(res, 415);
  const { date } = await readJson(req, 256) ?? {};
  const user = userOf(req);
  if (user?.demo) return reply(res, 200);
  if (user) return reply(res, 409, { error: 'You’re already signed in. Open an incognito window to try the sample workspace.' });

  const now = Date.now();
  const utcDay = Math.floor(now / DAY) * DAY;
  const requested = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date) ? Date.parse(`${date}T00:00:00Z`) : NaN;
  const today = new Date(Math.abs(requested - utcDay) <= DAY ? requested : utcDay);

  let cookie;
  db.exec('BEGIN IMMEDIATE');
  try {
    pruneDemos.run(now);
    if (countDemos.get().count < MAX_ACTIVE_DEMOS) {
      const id = -randomInt(1, 2 ** 47);
      insertDemoUser.run(id, `guest-${randomBytes(16).toString('hex')}@demo`, now);
      insertDemo.run(id, now + DEMO_LIFETIME);
      dashboards.save(id, 0, demoDashboard(today));
      cookie = startSession(id, false, now, DEMO_LIFETIME);
    }
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
  return cookie
    ? reply(res, 201, {}, { 'Set-Cookie': cookie })
    : reply(res, 429, { error: 'All sample workspaces are in use. Try again in a little while.' });
}

const SIGNUP_WINDOW = 15 * 60_000;
let signupWindowEnd = 0;
let signupAttempts = 0;
let signupsInProgress = 0;

async function signUp(req, res) {
  if (!/^application\/json(?:$|;)/i.test(req.headers['content-type'] ?? '')) return reply(res, 415);
  const { email, password, remember } = await readJson(req) ?? {};
  const identity = typeof email === 'string' ? email.trim() : '';
  const username = /^[a-zA-Z0-9_-]{3,32}$/.test(identity);
  const address = identity.length <= 254 && /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/.test(identity);
  if (!username && !address) return reply(res, 400, { field: 'email' });
  if (typeof password !== 'string' || password.length > 256 || [...password].length < 8 || [...password].length > 128) {
    return reply(res, 400, { field: 'password' });
  }

  const now = Date.now();
  if (now >= signupWindowEnd) {
    signupWindowEnd = now + SIGNUP_WINDOW;
    signupAttempts = 0;
  }
  if (signupAttempts >= 12) return reply(res, 429, {}, { 'Retry-After': String(Math.ceil((signupWindowEnd - now) / 1000)) });
  if (signupsInProgress >= 2) return reply(res, 429, {}, { 'Retry-After': '2' });
  signupAttempts++;
  signupsInProgress++;
  let storedPassword;
  try { storedPassword = await hash(password); }
  finally { signupsInProgress--; }

  let cookie;
  db.exec('BEGIN IMMEDIATE');
  try {
    const created = db.prepare(`INSERT INTO users (id, email, password, created_at) VALUES (${nextAccountId}, ?, ?, ?)
      ON CONFLICT (email) DO NOTHING RETURNING id`).get(identity, storedPassword, now);
    if (created) {
      dashboards.save(created.id, 0, initialDashboard());
      cookie = startSession(created.id, remember === true, now);
    }
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
  return cookie ? reply(res, 201, {}, { 'Set-Cookie': cookie }) : reply(res, 409);
}

function adminUser(req, res) {
  const user = userOf(req);
  if (!user?.admin) reply(res, user ? 403 : 401);
  return user?.admin ? user : null;
}

const listAccounts = db.prepare(`
  SELECT u.id, u.email, u.created_at AS createdAt, a.user_id IS NOT NULL AS admin,
    COALESCE(json_type(d.state, '$.profile.step') = 'integer', 0) AS inSetup
  FROM users u LEFT JOIN dashboards d ON d.user_id = u.id LEFT JOIN admins a ON a.user_id = u.id
  WHERE u.id NOT IN (SELECT user_id FROM demo_accounts)
  ORDER BY u.email COLLATE NOCASE
`);
const accountExists = db.prepare('SELECT 1 FROM users WHERE id = ?');
const revokeOtherSessions = db.prepare('DELETE FROM sessions WHERE user_id = ? AND token != ?');

async function resetAccount(req, res) {
  if (!adminUser(req, res)) return;
  if (!/^application\/json(?:$|;)/i.test(req.headers['content-type'] ?? '')) return reply(res, 415);
  const { account, target } = await readJson(req) ?? {};
  const admin = adminUser(req, res);
  if (!admin) return;
  if (account !== admin.id) return reply(res, 403);
  if (!Number.isSafeInteger(target) || target <= 0) return reply(res, 400);
  if (!accountExists.get(target)) return reply(res, 404);
  db.exec('BEGIN IMMEDIATE');
  try {
    dashboards.reset(target);
    revokeOtherSessions.run(target, sha(tokenOf(req)));
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
  reply(res, 200);
}

function friendsUser(req, res) {
  const user = userOf(req);
  if (!user) reply(res, 401, { error: 'Log in again to use Friends.' });
  else if (user.demo) reply(res, 403, { error: 'Friend invitations are available with a Seven account.' });
  else if (req.headers['x-seven-account'] !== String(user.id)) {
    reply(res, 403, { error: 'Your signed-in account changed. Reload the dashboard.' });
  } else return user;
}

async function changeFriends(req, res) {
  if (!friendsUser(req, res)) return;
  if (!/^application\/json(?:$|;)/i.test(req.headers['content-type'] ?? '')) return reply(res, 415);
  const { action, identifier, id } = await readJson(req) ?? {};
  const user = friendsUser(req, res);
  if (!user) return;

  if (action === 'send') {
    const target = typeof identifier === 'string' ? identifier.trim() : '';
    if (!/^[\w-]{1,32}$/.test(target)) {
      return reply(res, 400, { error: 'Enter a Seven username or friend code.' });
    }
    const result = friends.send(user.id, target);
    if (result === 'missing') return reply(res, 404, { error: 'No match. Check the username or friend code and try again.' });
    if (result === 'self') return reply(res, 400, { error: 'That’s your own account.' });
    if (result === 'exists') {
      return reply(res, 409, { ...friends.overview(user.id), error: 'There’s already a connection or request for this account.' });
    }
  } else {
    if (!['accept', 'decline', 'cancel', 'remove'].includes(action) || typeof id !== 'string' || id.length !== 36) {
      return reply(res, 400, { error: 'Choose a friend or request first.' });
    }
    if (!friends.manage(user.id, id, action)) {
      return reply(res, 409, { ...friends.overview(user.id), error: 'This connection changed. The lists are up to date.' });
    }
  }
  return reply(res, 200, friends.overview(user.id));
}

async function changeTogether(req, res) {
  if (!friendsUser(req, res)) return;
  if (!/^application\/json(?:$|;)/i.test(req.headers['content-type'] ?? '')) return reply(res, 415);
  const { action, id, friend, at, minutes, note } = await readJson(req) ?? {};
  const user = friendsUser(req, res);
  if (!user) return;
  if (action === 'invite') {
    const what = typeof note === 'string' ? note.trim() : '';
    if (!Number.isSafeInteger(friend) || !Number.isSafeInteger(at) || !TOGETHER_MINUTES.includes(minutes) || !what || what.length > 80) {
      return reply(res, 400, { error: 'Choose a friend, a time and what you’ll work on.' });
    }
    const made = together.invite(user.id, { friend, at, minutes, note: what });
    if (made === 'friend') return reply(res, 404, { ...together.overview(user.id), error: 'You can only ask friends. Check your friends list.' });
    if (made === 'when') return reply(res, 400, { error: 'Pick a time in the next 60 days.' });
    if (made === 'busy') return reply(res, 429, { error: 'You have 30 sessions planned already. Cancel one first.' });
    return reply(res, 200, { ...together.overview(user.id), made });
  }
  if (!['accept', 'decline', 'cancel', 'join'].includes(action) || typeof id !== 'string' || id.length !== 36) {
    return reply(res, 400, { error: 'Choose a session first.' });
  }
  if (!together.change(user.id, id, action)) {
    return reply(res, 409, { ...together.overview(user.id), error: 'This session changed. Here’s the latest.' });
  }
  return reply(res, 200, together.overview(user.id));
}

const API = {
  'POST /api/login': logIn,
  'POST /api/signup': signUp,
  'POST /api/demo': tryDemo,
  'GET /api/admin/users': (req, res) => {
    const user = adminUser(req, res);
    if (user) reply(res, 200, { account: user.id, users: listAccounts.all() });
  },
  'POST /api/admin/reset': resetAccount,
  'GET /api/friends': (req, res) => {
    const user = friendsUser(req, res);
    if (user) reply(res, 200, friends.overview(user.id));
  },
  'POST /api/friends': changeFriends,
  'GET /api/together': (req, res) => {
    const user = friendsUser(req, res);
    if (user) reply(res, 200, together.overview(user.id));
  },
  'POST /api/together': changeTogether,
  'GET /api/dashboard': (req, res) => {
    const user = userOf(req);
    return user ? reply(res, 200, dashboards.get(user.id)) : reply(res, 401);
  },
  'PUT /api/dashboard': async (req, res) => {
    const user = userOf(req);
    if (!user) return reply(res, 401);
    if (!/^application\/json(?:$|;)/i.test(req.headers['content-type'] ?? '')) return reply(res, 415);
    const { account, revision, state } = await readJson(req, user.demo ? 128_000 : 2_000_000) ?? {};
    if (!userOf(req)) return reply(res, 401);
    if (account !== user.id) return reply(res, 403, { error: 'Your signed-in account changed.' });
    if (!Number.isSafeInteger(revision) || revision < 0 || !validDashboard(state)) {
      return reply(res, 400, { error: 'Invalid dashboard data.' });
    }
    const saved = dashboards.save(user.id, revision, state);
    return saved ? reply(res, 200, saved) : reply(res, 409, dashboards.get(user.id));
  },
  'POST /api/dot': async (req, res) => {    // Dot's answer from Claude, through Claude Code on this computer (dot-brain.mjs)
    const user = userOf(req);
    if (!user) return reply(res, 401);
    if (!/^application\/json(?:$|;)/i.test(req.headers['content-type'] ?? '')) return reply(res, 415);
    if (req.headers['x-seven-account'] !== String(user.id)) return reply(res, 403, { error: 'Your signed-in account changed. Reload the dashboard.' });
    const body = await readJson(req, 90_000);
    if (!body) return reply(res, 400, { error: 'Write a question first.' });
    const { status, body: answer } = await dot.ask(user, body);
    return reply(res, status, answer);
  },
  'POST /api/inbox': async (req, res) => {  // the tasks and due dates in a teacher's message (homework-inbox.mjs); saves nothing
    const user = userOf(req);
    if (!user) return reply(res, 401, { error: 'Log in again to use the inbox.' });
    if (!/^application\/json(?:$|;)/i.test(req.headers['content-type'] ?? '')) return reply(res, 415);
    if (req.headers['x-seven-account'] !== String(user.id)) return reply(res, 403, { error: 'Your signed-in account changed. Reload the dashboard.' });
    const body = await readJson(req, MESSAGE_LIMIT * 6 + 1000);
    if (!body) return reply(res, 400, { error: 'That message is too long. Paste the part with the homework.' });
    const { status, body: found } = await inbox.read(user, body, dashboards.get(user.id).state.subjects);
    return reply(res, status, found);
  },
  'POST /api/logout': (req, res) => {
    const expected = req.headers['x-seven-account'];
    const user = userOf(req);
    if (expected !== undefined && String(user?.id) !== expected) return reply(res, 403);
    if (user?.demo) deleteDemo.run(user.id);
    else db.prepare('DELETE FROM sessions WHERE token = ?').run(sha(tokenOf(req)));
    reply(res, 200, {}, { 'Set-Cookie': 'seven=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0' });
  },
  'GET /api/me': (req, res) => {           // who is logged in: { email }, or 401
    const user = userOf(req);
    reply(res, user ? 200 : 401, user ? { email: user.email } : {});
  },
};

export function isLocalRequest(req) {
  const host = req.headers.host;
  if (![`localhost:${PORT}`, `127.0.0.1:${PORT}`].includes(host)) return false;
  return ['GET', 'HEAD'].includes(req.method) || !req.headers.origin || req.headers.origin === `http://${host}`;
}

export async function handleApi(req, res, segments) {
  if (!isLocalRequest(req)) return reply(res, 403);
  const api = API[`${req.method} /api/${segments.join('/')}`];
  if (!api) return reply(res, 404);
  try {
    await api(req, res);
  } catch (error) {
    console.error(error);
    if (res.headersSent) res.destroy();
    else reply(res, 500);
  }
}
