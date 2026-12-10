import { pgTable, serial, text, timestamp, integer } from "drizzle-orm/pg-core";

export const games = pgTable("games", {
  id: serial().primaryKey(),
  title: text().notNull(),
  url: text().notNull(),
  emoji: text().notNull().default("🎮"),
  tagline: text().notNull().default(""),
  deleteToken: text("delete_token").notNull(),
  plays: integer().notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
});
