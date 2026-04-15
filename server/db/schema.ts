import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

export const nodes = sqliteTable("nodes", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(), // ss, vmess, vless, trojan, hysteria2
  server: text("server").notNull(),
  port: integer("port").notNull(),
  credentials: text("credentials").notNull(), // JSON string with type-specific fields
  tags: text("tags").notNull().default("[]"), // JSON array of tag strings
  enabled: integer("enabled", { mode: "boolean" }).notNull().default(true),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  token: text("token").notNull().unique(), // subscription token
  tags: text("tags").notNull().default("[]"), // JSON array, nodes with matching tags are included
  subconverterId: text("subconverter_id"), // which subconverter to use
  enabled: integer("enabled", { mode: "boolean" }).notNull().default(true),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

export const subconverters = sqliteTable("subconverters", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  url: text("url").notNull(), // base URL of the subconverter service
  config: text("config").notNull().default("{}"), // JSON config options
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

export type Node = typeof nodes.$inferSelect;
export type NewNode = typeof nodes.$inferInsert;
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Subconverter = typeof subconverters.$inferSelect;
export type NewSubconverter = typeof subconverters.$inferInsert;
