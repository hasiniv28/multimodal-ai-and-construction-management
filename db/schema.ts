import { boolean, integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const projects = pgTable("projects", {
  id: uuid().defaultRandom().primaryKey(),
  name: text().notNull(),
  phase: text().notNull(),
  progress: integer().notNull().default(0),
});
export const tasks = pgTable("tasks", {
  id: uuid().defaultRandom().primaryKey(),
  title: text().notNull(),
  done: boolean().notNull().default(false),
});
export const observations = pgTable("observations", {
  id: uuid().defaultRandom().primaryKey(),
  title: text().notNull(),
  done: boolean().notNull().default(false),
});
export const documents = pgTable("documents", {
  id: uuid().primaryKey(),
  name: text().notNull(),
  mime: text().notNull(),
  size: integer().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
