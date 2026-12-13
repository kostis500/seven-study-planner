import { randomBytes, randomUUID } from 'node:crypto';

export function friendsStore(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS friend_codes (
      user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      code TEXT NOT NULL UNIQUE
    ) STRICT;
    CREATE TABLE IF NOT EXISTS friendships (
      id TEXT PRIMARY KEY NOT NULL,
      low_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      high_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      sender_id INTEGER NOT NULL,
      accepted INTEGER NOT NULL DEFAULT 0 CHECK (accepted IN (0, 1)),
      UNIQUE (low_id, high_id),
      CHECK (low_id < high_id AND sender_id IN (low_id, high_id))
    ) STRICT;
    CREATE INDEX IF NOT EXISTS friendships_high ON friendships (high_id);
  `);

  const getCode = db.prepare('SELECT code FROM friend_codes WHERE user_id = ?');
  const addCode = db.prepare('INSERT OR IGNORE INTO friend_codes (user_id, code) VALUES (?, ?)');
  const lookupCode = db.prepare('SELECT user_id AS id FROM friend_codes WHERE code = ?');
  const lookupUsername = db.prepare('SELECT id FROM users WHERE email = ? AND instr(email, \'@\') = 0');
  const list = db.prepare(`
    SELECT f.id,
      CASE WHEN f.accepted THEN 'friend' WHEN f.sender_id = :me THEN 'sent' ELSE 'received' END AS status,
      u.id AS person,
      COALESCE(NULLIF(trim(json_extract(d.state, '$.profile.name')), ''),
        CASE WHEN instr(u.email, '@') = 0 THEN u.email END, 'Seven member ' || u.id) AS name,
      CASE WHEN instr(u.email, '@') = 0 THEN u.email END AS username,
      CASE WHEN f.accepted THEN json_extract(d.state, '$.profile.level') END AS level,
      CASE WHEN f.accepted THEN json_extract(d.state, '$.profile.goal') END AS goal
    FROM friendships f
    JOIN users u ON u.id = CASE WHEN f.low_id = :me THEN f.high_id ELSE f.low_id END
    LEFT JOIN dashboards d ON d.user_id = u.id
    WHERE f.low_id = :me OR f.high_id = :me
    ORDER BY name COLLATE NOCASE, u.id
  `);
  const insert = db.prepare(`
    INSERT INTO friendships (id, low_id, high_id, sender_id) VALUES (?, min(?, ?), max(?, ?), ?)
    ON CONFLICT (low_id, high_id) DO NOTHING
  `);
  const accept = db.prepare(`
    UPDATE friendships SET accepted = 1
    WHERE id = :id AND :me IN (low_id, high_id) AND sender_id != :me AND accepted = 0
  `);
  const remove = db.prepare(`
    DELETE FROM friendships WHERE id = :id AND :me IN (low_id, high_id) AND (
      (:action = 'remove' AND accepted = 1) OR
      (:action = 'cancel' AND accepted = 0 AND sender_id = :me) OR
      (:action = 'decline' AND accepted = 0 AND sender_id != :me)
    )
  `);

  return {
    overview(me) {
      let row = getCode.get(me);
      while (!row) {
        const code = '7-' + randomBytes(8).toString('hex').toUpperCase().match(/.{4}/g).join('-');
        addCode.run(me, code);
        row = getCode.get(me);
      }
      return { code: row.code, connections: list.all({ me }) };
    },
    send(me, identifier) {
      const looksLikeCode = /^7-(?:[0-9a-f]{4}-){3}[0-9a-f]{4}$/i.test(identifier);
      const byCode = looksLikeCode ? lookupCode.get(identifier.toUpperCase()) : null;
      const target = byCode ?? lookupUsername.get(identifier);
      if (!target) return 'missing';
      if (target.id === me) return 'self';
      const { id } = target;
      return insert.run(randomUUID(), me, id, me, id, me).changes ? 'sent' : 'exists';
    },
    manage(me, id, action) {
      const result = action === 'accept' ? accept.run({ me, id }) : remove.run({ me, id, action });
      return result.changes > 0;
    },
  };
}
