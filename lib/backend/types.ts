import type { Locale } from "@/content/routes";

/** A blog article in one language. Translations are separate posts that share a slug. */
export type Post = {
  id: string;
  locale: Locale;
  slug: string;
  title: string;
  /** A key of `topicIds` in content/routes.ts. In a draft, topic, cover and service can still be empty. */
  topic: string;
  /** A photo key from content/photos.ts, or a picture staff uploaded (see "Cover photos" in docs/backend.md). */
  cover: string;
  alt: string;
  /** Plain text. A blank line starts a section; its first line is the heading. */
  body: string;
  sources: string;
  /** The service page this article belongs to: an id from `routeId` in content/routes.ts. */
  service: number;
  seoTitle: string;
  description: string;
  updatedAt?: string;
  /** First publication. */
  publishedAt?: string;
  published: boolean;
  /** Set on versions made by `posts.translate`: the language they were translated from. */
  translatedFrom?: Locale;
};

/** A consultation request. `fields` holds the answers accepted by `project()` in lib/intake.ts. */
export type Submission = {
  id: string;
  /** ISO date. */
  created: string;
  unread: boolean;
  fields: Record<string, string>;
};

export type Role = "editor" | "super";
export type Staff = { id: string; email: string; role: Role; pending: boolean };
export type Session = { id: string; role: Role; email: string };
export type TicketKind = "session" | "recovery";

/**
 * Everything the site needs from a backend. Pages, server actions and the API route
 * use only this contract, so a real database or service replaces lib/backend/local.ts
 * without touching the interface. See docs/backend.md.
 */
export interface Backend {
  /** True while sign-in is only simulated. The staff area then opens on localhost only. */
  readonly simulatedAccess: boolean;
  posts: {
    /** Published articles in every language, in editorial order. */
    published(): Promise<Post[]>;
    /** Every article, drafts included. */
    all(): Promise<Post[]>;
    /** One article, draft or published. */
    get(id: string): Promise<Post | undefined>;
    /** `missing`: the id does not exist (or already exists when creating). `duplicate`: the slug is taken in that language. */
    save(post: Post, create: boolean): Promise<"saved" | "missing" | "duplicate">;
    remove(id: string): Promise<void>;
    /**
     * Creates or updates the other languages of an article from this version, published, with the same slug.
     * Leave it out while there is no translation service: the editor then says so.
     */
    translate?(id: string): Promise<void>;
  };
  submissions: {
    /** Newest first. */
    list(): Promise<Submission[]>;
    get(id: string): Promise<Submission | undefined>;
    /** Must be idempotent: a retry sends the same id again. Rejects when the request was not stored. */
    add(id: string, fields: Record<string, string>): Promise<void>;
    /** False when the id does not exist. */
    mark(id: string, unread: boolean): Promise<boolean>;
  };
  staff: {
    list(): Promise<Staff[]>;
    /** False when the email address is already used. */
    invite(email: string, role: Role): Promise<boolean>;
    /** False when this is the last active super administrator, or the id does not exist. */
    remove(id: string): Promise<boolean>;
  };
  access: {
    /** Returns a token, or null when the account cannot sign in. */
    issue(accountId: string, kind: TicketKind, seconds: number): Promise<string | null>;
    session(token: string): Promise<Session | null>;
    revoke(token: string): Promise<void>;
    /** Ends every session of the account. False when the token is invalid or expired. */
    completeRecovery(token: string): Promise<boolean>;
  };
  /** Restores the sample data. Only the local backend has it. */
  reset?(): Promise<void>;
}
