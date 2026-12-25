import { blob, integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";

import { user } from "./auth-schema";

export * from "./auth-schema";

export const role = sqliteTable("role", {
  id: text("id").primaryKey(),
  name: text("name").notNull().unique(),
});

export const rolePage = sqliteTable(
  "role_page",
  {
    roleId: text("role_id")
      .notNull()
      .references(() => role.id, { onDelete: "cascade" }),
    pageId: text("page_id").notNull(),
  },
  (table) => [primaryKey({ columns: [table.roleId, table.pageId] })],
);

export const userPreference = sqliteTable("user_preference", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  themeMode: text("theme_mode"),
  textSize: text("text_size"),
  locale: text("locale"),
});

export const siteSetting = sqliteTable("site_setting", {
  key: text("key").primaryKey(),
  value: text("value", { mode: "json" }).notNull(),
});

export const image = sqliteTable("image", {
  id: text("id").primaryKey(),
  mimeType: text("mime_type").notNull(),
  data: blob("data", { mode: "buffer" }).notNull(),
});

export const hole = sqliteTable("hole", {
  number: integer("number").primaryKey(),
  par: integer("par").notNull(),
});

export const tee = sqliteTable("tee", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  position: integer("position").notNull(),
});
