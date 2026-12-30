import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { seedPosts } from "@/content/posts";
import type { Backend, InboxFilters, Post, Role, Session, Staff, Submission, TicketKind } from "./types";

/**
 * Sample backend for local development: a SQLite file with fictional data and simulated sign-in.
 * Replace it by implementing `Backend` (see types.ts) and pointing index.ts at it.
 */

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
      kind TEXT, expires INTEGER, filters TEXT
    );
    CREATE TABLE IF NOT EXISTS inbox (
      id TEXT PRIMARY KEY, created TEXT, unread INTEGER, fields TEXT
    );
    CREATE TABLE IF NOT EXISTS articles (id TEXT PRIMARY KEY, content TEXT);
  `);
  transaction(sql, () => {
    if (!sql.prepare("SELECT 1 FROM staff LIMIT 1").get()) seed(sql);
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
  const examples = [
    {
      name: "Nora Sample",
      language: "ar",
      purpose: "6",
      profile: "employee",
      stage: "partner",
      destination: "spain",
      visa: "yes",
      notes: "Which questions should I prepare for a family consultation?",
    },
    {
      name: "Sam Demo",
      language: "fr",
      purpose: "7",
      profile: "student",
      stage: "admitted",
      destination: "spain",
      visa: "no",
      notes: "I have a place at a university. Can we review my admission letter?",
    },
    {
      name: "Alex Example",
      language: "en",
      purpose: "14",
      profile: "entrepreneur",
      stage: "idea",
      notes: "I want to open a small shop in Morocco.",
    },
    {
      name: "Dani Sample",
      language: "es",
      purpose: "8",
      profile: "employee",
      stage: "offer",
      destination: "spain",
      visa: "no",
      notes: "I have received a job offer. What should I ask my employer?",
    },
  ];
  const insert = sql.prepare("INSERT INTO inbox VALUES (?, ?, ?, ?)");
  examples.forEach((example, i) => {
    insert.run(
      `sample-${i + 1}`,
      new Date(Date.now() - i * 86400000).toISOString(),
      i < 2 ? 1 : 0,
      JSON.stringify({
        role: "applicant",
        email: `sample${i + 1}@example.test`,
        phone: `+000 000 000 00${i}`,
        ...example,
        consent: "yes",
      }),
    );
  });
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
      `SELECT staff.id, staff.role, tickets.filters FROM staff
    JOIN tickets ON tickets.account = staff.id
    WHERE token = ? AND kind = 'session' AND expires > ? AND pending = 0`,
    )
    .get(token, Date.now());
  if (!row) return null;
  return {
    id: String(row.id),
    role: row.role as Role,
    filters: row.filters ? (JSON.parse(String(row.filters)) as InboxFilters) : undefined,
  };
}

function setFilters(token: string, filters: InboxFilters | null) {
  db()
    .prepare("UPDATE tickets SET filters = ? WHERE token = ? AND kind = 'session'")
    .run(filters ? JSON.stringify(filters) : null, token);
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
    all: async () => staffPosts(),
    save: async (post, create) => savePost(post, create),
    remove: async (id) => deletePost(id),
  },
  submissions: {
    list: async () => submissions(),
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
    setFilters: async (token, filters) => setFilters(token, filters),
    revoke: async (token) => revokeTicket(token),
    completeRecovery: async (token) => completeRecovery(token) > 0,
  },
  reset: async () => resetDemo(),
};
