import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { seedPosts } from "@/content/posts";
import { translationReady } from "@/lib/translate";
import { sampleRequests, samplesVersion } from "./samples";
import { translateArticle } from "./translate-article";
import type { Backend, Post, Role, Session, Staff, Submission, TicketKind } from "./types";

/**
 * Sample backend for local development: a SQLite file with fictional data and simulated sign-in.
 * Replace it by implementing `Backend` (see types.ts) and pointing index.ts at it.
 */

/** Lists answer at once. Set BIDAYATE_DEMO_DELAY (milliseconds) to imitate a slow database and see the skeletons. */
const delay = Number(process.env.BIDAYATE_DEMO_DELAY ?? 0);
const answer = async <T>(read: () => T) => {
  if (delay) await new Promise((done) => setTimeout(done, delay));
  return read();
};

// Shared by Node workers. Tests can supply an isolated file path or :memory:.
let connection: DatabaseSync | undefined;

function db() {
  if (connection) return connection;
  const directory = join(process.cwd(), ".next", "cache", "bidayate");
  const testPath = process.env.BIDAYATE_DEMO_DB;
  if (!testPath) mkdirSync(directory, { recursive: true, mode: 0o700 });
  const sql = new DatabaseSync(testPath || join(directory, "preview.sqlite"));
  sql.exec(`
    PRAGMA busy_timeout = 5000;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS staff (
      id TEXT PRIMARY KEY, email TEXT UNIQUE COLLATE NOCASE, role TEXT, pending INTEGER
    );
    CREATE TABLE IF NOT EXISTS tickets (
      token TEXT PRIMARY KEY, account TEXT REFERENCES staff(id) ON DELETE CASCADE,
      kind TEXT, expires INTEGER
    );
    CREATE TABLE IF NOT EXISTS inbox (
      id TEXT PRIMARY KEY, created TEXT, unread INTEGER, fields TEXT
    );
    CREATE TABLE IF NOT EXISTS articles (id TEXT PRIMARY KEY, content TEXT);
  `);
  transaction(sql, () => {
    if (!sql.prepare("SELECT 1 FROM staff LIMIT 1").get()) seed(sql);
    // Older sample databases get the newer sample requests without losing anything.
    else if (Number(sql.prepare("PRAGMA user_version").get()?.user_version) < samplesVersion) seedRequests(sql);
  });
  connection = sql;
  return sql;
}

function transaction<T>(sql: DatabaseSync, run: () => T): T {
  sql.exec("BEGIN IMMEDIATE");
  try {
    const result = run();
    sql.exec("COMMIT");
    return result;
  } catch (error) {
    sql.exec("ROLLBACK");
    throw error;
  }
}

function seed(sql: DatabaseSync) {
  sql.exec(`
    INSERT INTO staff VALUES ('office', 'office@example.test', 'super', 0);
    INSERT INTO staff VALUES ('editor', 'editor@example.test', 'editor', 0);
  `);
  seedRequests(sql);
}

/** Adds the sample requests that are not there yet. */
function seedRequests(sql: DatabaseSync) {
  const insert = sql.prepare("INSERT INTO inbox VALUES (?, ?, ?, ?) ON CONFLICT(id) DO NOTHING");
  sampleRequests.forEach(({ daysAgo, unread, fields }, i) => {
    insert.run(
      `sample-${i + 1}`,
      new Date(Date.now() - daysAgo * 86400000).toISOString(),
      Number(unread),
      JSON.stringify(fields),
    );
  });
  sql.exec(`PRAGMA user_version = ${samplesVersion}`);
}

function resetDemo(): void {
  const sql = db();
  transaction(sql, () => {
    sql.exec("DELETE FROM staff; DELETE FROM inbox; DELETE FROM articles;");
    seed(sql);
  });
}

function addSubmission(id: string, fields: Record<string, string>): void {
  db()
    .prepare("INSERT INTO inbox VALUES (?, ?, 1, ?) ON CONFLICT(id) DO NOTHING")
    .run(id, new Date().toISOString(), JSON.stringify(fields));
}

function submissions(): Submission[] {
  return db()
    .prepare("SELECT * FROM inbox ORDER BY created DESC, rowid DESC")
    .all()
    .map((row) => ({
      id: String(row.id),
      created: String(row.created),
      unread: Boolean(row.unread),
      fields: JSON.parse(String(row.fields)),
    }));
}

function markSubmission(id: string, unread: boolean) {
  return db().prepare("UPDATE inbox SET unread = ? WHERE id = ?").run(Number(unread), id).changes;
}

// Only edits are persisted. A null value hides a deleted fixture; unchanged
// seed articles still reflect changes to the editorial data in content/posts.
function staffPosts(): Post[] {
  const changes = db().prepare("SELECT * FROM articles ORDER BY rowid DESC").all();
  const changed = new Set(changes.map((row) => String(row.id)));
  const edits = changes.flatMap(({ content }) => (content === null ? [] : [JSON.parse(String(content)) as Post]));
  return [...edits, ...seedPosts.filter((post) => !changed.has(post.id))];
}

function getPosts(): Post[] {
  return staffPosts().filter((post) => post.published);
}

function savePost(post: Post, create: boolean) {
  const sql = db();
  return transaction(sql, () => {
    const posts = staffPosts();
    if (posts.some((p) => p.id === post.id) === create) return "missing";
    if (posts.some((p) => p.id !== post.id && p.locale === post.locale && p.slug === post.slug)) return "duplicate";
    const before = posts.find((p) => p.id === post.id);
    const now = new Date().toISOString();
    const publishedAt = before?.publishedAt ?? before?.updatedAt ?? (post.published ? now : undefined);
    const saved = post.published ? { ...post, updatedAt: now, publishedAt } : { ...post, publishedAt };
    sql.prepare("INSERT OR REPLACE INTO articles VALUES (?, ?)").run(post.id, JSON.stringify(saved));
    return "saved";
  });
}

function deletePost(id: string) {
  db().prepare("INSERT OR REPLACE INTO articles VALUES (?, NULL)").run(id);
}

function staffList(): Staff[] {
  return db()
    .prepare("SELECT * FROM staff ORDER BY rowid")
    .all()
    .map((row) => ({
      id: String(row.id),
      role: row.role === "super" ? "super" : "editor",
      email: String(row.email),
      pending: Boolean(row.pending),
    }));
}

function inviteStaff(email: string, role: Role) {
  return db()
    .prepare("INSERT INTO staff VALUES (?, ?, ?, 1) ON CONFLICT(email) DO NOTHING")
    .run(randomUUID(), email, role).changes;
}

function removeStaff(id: string) {
  return db()
    .prepare(
      `DELETE FROM staff WHERE id = ? AND (
    pending = 1 OR role != 'super' OR (SELECT COUNT(*) FROM staff WHERE role='super' AND pending=0) > 1
  )`,
    )
    .run(id).changes;
}

function issueTicket(id: string, kind: TicketKind, seconds: number) {
  const sql = db();
  const token = randomUUID();
  sql.prepare("DELETE FROM tickets WHERE expires <= ?").run(Date.now());
  const inserted = sql
    .prepare(
      `INSERT INTO tickets (token, account, kind, expires)
    SELECT ?, id, ?, ? FROM staff WHERE id = ? AND pending = 0`,
    )
    .run(token, kind, Date.now() + seconds * 1000, id);
  return inserted.changes ? token : null;
}

function session(token: string): Session | null {
  const row = db()
    .prepare(
      `SELECT staff.id, staff.role, staff.email FROM staff
    JOIN tickets ON tickets.account = staff.id
    WHERE token = ? AND kind = 'session' AND expires > ? AND pending = 0`,
    )
    .get(token, Date.now());
  if (!row) return null;
  return {
    id: String(row.id),
    role: row.role as Role,
    email: String(row.email),
  };
}

function revokeTicket(token: string) {
  db().prepare("DELETE FROM tickets WHERE token = ?").run(token);
}

function completeRecovery(token: string) {
  // No passwords are collected. The simulated reset signs out the demo account.
  return db()
    .prepare(
      `DELETE FROM tickets WHERE account = (
    SELECT account FROM tickets WHERE token = ? AND kind = 'recovery' AND expires > ?
  )`,
    )
    .run(token, Date.now()).changes;
}

export const localBackend: Backend = {
  simulatedAccess: true,
  posts: {
    published: async () => getPosts(),
    all: () => answer(staffPosts),
    get: async (id) => staffPosts().find((post) => post.id === id),
    save: async (post, create) => savePost(post, create),
    remove: async (id) => deletePost(id),
    // Only with a DeepL key: without it the editor says that translation is not connected.
    ...(translationReady() && { translate: (id: string) => translateArticle(localBackend.posts, id) }),
  },
  submissions: {
    list: () => answer(submissions),
    get: async (id) => submissions().find((request) => request.id === id),
    add: async (id, fields) => addSubmission(id, fields),
    mark: async (id, unread) => markSubmission(id, unread) > 0,
  },
  staff: {
    list: async () => staffList(),
    invite: async (email, role) => inviteStaff(email, role) > 0,
    remove: async (id) => removeStaff(id) > 0,
  },
  access: {
    issue: async (accountId, kind, seconds) => issueTicket(accountId, kind, seconds),
    session: async (token) => session(token),
    revoke: async (token) => revokeTicket(token),
    completeRecovery: async (token) => completeRecovery(token) > 0,
  },
  reset: async () => resetDemo(),
};
