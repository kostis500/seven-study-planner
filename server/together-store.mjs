import { randomUUID } from 'node:crypto';

/* Study together: one friend asks another to a short focus session at a time. Both get it in their plan, both press
   "I'm here" when it starts, and the same timer runs for both. Only friends (friends-store.mjs) can ask each other. */
export const TOGETHER_MINUTES = [25, 50];
const EARLY = 10 * 60_000;                                       // you can come in ten minutes before the start
const KEEP = 2 * 86400_000;                                      // finished ones stay two days, for the recap

export function togetherStore(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS together (
      id TEXT PRIMARY KEY NOT NULL,
      host_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      guest_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      starts_at INTEGER NOT NULL,
      minutes INTEGER NOT NULL,
      note TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'invited' CHECK (status IN ('invited', 'accepted', 'declined')),
      host_in INTEGER,
      guest_in INTEGER,
      created_at INTEGER NOT NULL,
      CHECK (host_id != guest_id)
    ) STRICT;
    CREATE INDEX IF NOT EXISTS together_host ON together (host_id, starts_at);
    CREATE INDEX IF NOT EXISTS together_guest ON together (guest_id, starts_at);
  `);

  const friendsWith = db.prepare(`
    SELECT 1 FROM friendships WHERE low_id = min(:a, :b) AND high_id = max(:a, :b) AND accepted = 1
  `);
  const person = `
    COALESCE(NULLIF(trim(json_extract(d.state, '$.profile.name')), ''),
      CASE WHEN instr(u.email, '@') = 0 THEN u.email END, 'Seven member ' || u.id)`;
  const friends = db.prepare(`
    SELECT u.id, ${person} AS name, json_extract(d.state, '$.profile.look') AS look
    FROM friendships f
    JOIN users u ON u.id = CASE WHEN f.low_id = :me THEN f.high_id ELSE f.low_id END
    LEFT JOIN dashboards d ON d.user_id = u.id
    WHERE (f.low_id = :me OR f.high_id = :me) AND f.accepted = 1
    ORDER BY name COLLATE NOCASE, u.id
  `);
  // a guest never sees one they turned down; the host does, so they know to pick another time
  const list = db.prepare(`
    SELECT t.id, t.host_id = :me AS host, t.starts_at AS at, t.minutes, t.note, t.status,
      CASE WHEN t.host_id = :me THEN t.host_in ELSE t.guest_in END AS meIn,
      CASE WHEN t.host_id = :me THEN t.guest_in ELSE t.host_in END AS friendIn,
      u.id AS friendId, ${person} AS friendName, json_extract(d.state, '$.profile.look') AS friendLook
    FROM together t
    JOIN users u ON u.id = CASE WHEN t.host_id = :me THEN t.guest_id ELSE t.host_id END
    LEFT JOIN dashboards d ON d.user_id = u.id
    WHERE (t.host_id = :me OR (t.guest_id = :me AND t.status != 'declined'))
      AND t.starts_at + t.minutes * 60000 > :since
    ORDER BY t.starts_at, t.id
  `);
  const open = db.prepare(`SELECT count(*) AS n FROM together WHERE host_id = ? AND starts_at + minutes * 60000 > ?`);
  const insert = db.prepare(`
    INSERT INTO together (id, host_id, guest_id, starts_at, minutes, note, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const one = db.prepare('SELECT * FROM together WHERE id = ? AND ? IN (host_id, guest_id)');
  const answer = db.prepare(`UPDATE together SET status = :status WHERE id = :id AND guest_id = :me AND status != 'declined'`);
  const drop = db.prepare('DELETE FROM together WHERE id = ? AND host_id = ?');
  const joinHost = db.prepare('UPDATE together SET host_in = coalesce(host_in, ?) WHERE id = ?');
  const joinGuest = db.prepare('UPDATE together SET guest_in = coalesce(guest_in, ?) WHERE id = ?');
  const tidy = db.prepare('DELETE FROM together WHERE starts_at + minutes * 60000 < ?');

  const shape = (row) => ({
    id: row.id, host: Boolean(row.host), at: row.at, minutes: row.minutes, note: row.note, status: row.status,
    meIn: row.meIn ?? null, friendIn: row.friendIn ?? null,
    friend: { id: row.friendId, name: row.friendName, look: row.friendLook ?? null },
  });

  return {
    overview(me, now = Date.now()) {
      tidy.run(now - 30 * 86400_000);
      return { now, friends: friends.all({ me }), sessions: list.all({ me, since: now - KEEP }).map(shape) };
    },
    // 'friend', 'when', 'busy' or 'sent'
    invite(me, { friend, at, minutes, note }, now = Date.now()) {
      if (!friendsWith.get({ a: me, b: friend })) return 'friend';
      if (at < now - 5 * 60_000 || at > now + 60 * 86400_000) return 'when';
      if (open.get(me, now).n >= 30) return 'busy';
      const id = randomUUID();
      insert.run(id, me, friend, at, minutes, note, now);
      return id;
    },
    // 'accept', 'decline' (the guest), 'cancel' (the host), 'join' (either, once it's close): false when it can't be done
    change(me, id, action, now = Date.now()) {
      const row = one.get(id, me);
      if (!row) return false;
      const end = row.starts_at + row.minutes * 60_000;
      if (action === 'cancel') return row.host_id === me && drop.run(id, me).changes > 0;
      if (action === 'accept' || action === 'decline') {
        if (row.guest_id !== me || end <= now || (action === 'accept' && row.status !== 'invited')) return false;
        return answer.run({ id, me, status: action === 'accept' ? 'accepted' : 'declined' }).changes > 0;
      }
      if (action === 'join') {
        if (row.status !== 'accepted' || now < row.starts_at - EARLY || now >= end) return false;
        (row.host_id === me ? joinHost : joinGuest).run(now, id);
        return true;
      }
      return false;
    },
  };
}
