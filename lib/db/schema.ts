import { boolean, date, integer, jsonb, pgTable, primaryKey, text, timestamp } from "drizzle-orm/pg-core";

// ---- Better Auth tables ----
export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// ---- App tables (all keyed by user, all cascade on user delete) ----
const owner = () => text("user_id").notNull().references(() => user.id, { onDelete: "cascade" });

/** Extracted resume profile only. The PDF is never stored. */
export const profiles = pgTable("profiles", {
  userId: owner().primaryKey(),
  profile: jsonb("profile").notNull(),
  profileHash: text("profile_hash").notNull(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const userPrefs = pgTable("user_prefs", {
  userId: owner().primaryKey(),
  prefs: jsonb("prefs").notNull(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

/** What the student wants, plus the AI/tag scores computed for it (hash = which tags+note they belong to). */
export const userInterests = pgTable("user_interests", {
  userId: owner().primaryKey(),
  data: jsonb("data").notNull(),
  scores: jsonb("scores").notNull().default({}),
  hash: text("hash").notNull().default(""),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

/** Last ranking: AI results + local scores, re-joined with live openings at read time. */
export const rankings = pgTable("rankings", {
  userId: owner().primaryKey(),
  data: jsonb("data").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const picks = pgTable("picks", {
  userId: owner().primaryKey(),
  ids: jsonb("ids").$type<number[]>().notNull().default([]),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const notes = pgTable("notes", {
  userId: owner(),
  openingId: integer("opening_id").notNull(),
  profileHash: text("profile_hash").notNull(),
  body: jsonb("body").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => [primaryKey({ columns: [t.userId, t.openingId] })]);

/** Per-user daily counters for AI endpoints. */
export const usage = pgTable("usage", {
  userId: owner(),
  day: date("day").notNull(),
  kind: text("kind").notNull(),
  count: integer("count").notNull().default(0),
}, (t) => [primaryKey({ columns: [t.userId, t.day, t.kind] })]);

/** Last good portal pull, served when the portal cookie has expired. */
export const openingsSnapshot = pgTable("openings_snapshot", {
  id: integer("id").primaryKey(),
  data: jsonb("data").notNull(),
  fetchedAt: timestamp("fetched_at").notNull().defaultNow(),
});
