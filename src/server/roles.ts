import { count, eq } from "drizzle-orm";
import { getTranslations } from "next-intl/server";

import { type PageId, pages } from "@/config/navigation";
import { ADMIN_ROLE, DEFAULT_ROLE } from "@/config/roles";

import { type Transaction, writeTransaction } from "./accounts";
import { db } from "./db";
import { role, rolePage, user } from "./db/schema";
import { randomUUID } from "node:crypto";

export type RoleError = "nameTaken" | "inUse" | "notFound";
type Result = RoleError | null;

// The built-in roles are shown with these translated names.
const RESERVED_NAMES = ["admin", "user", "pengguna"];

/** Admin-only pages can never be opened by another role, even if the database says so. */
export function getViewablePages(roleId: string | null | undefined): PageId[] {
  if (roleId === ADMIN_ROLE) return pages.map((page) => page.id);

  const allowed = db
    .select({ pageId: rolePage.pageId })
    .from(rolePage)
    .where(eq(rolePage.roleId, roleId ?? DEFAULT_ROLE))
    .all();
  return pages.filter((page) => !page.adminOnly && allowed.some((row) => row.pageId === page.id)).map(({ id }) => id);
}

export async function listRoles() {
  const t = await getTranslations("RoleNames");
  const userCounts = new Map(
    db
      .select({ roleId: user.role, users: count() })
      .from(user)
      .groupBy(user.role)
      .all()
      .map((row) => [row.roleId ?? DEFAULT_ROLE, row.users]),
  );
  const custom = db
    .select()
    .from(role)
    .orderBy(role.name)
    .all()
    .filter(({ id }) => id !== DEFAULT_ROLE);

  return [{ id: ADMIN_ROLE, name: t("admin") }, { id: DEFAULT_ROLE, name: t("user") }, ...custom].map((item) => ({
    ...item,
    users: userCounts.get(item.id) ?? 0,
    pages: getViewablePages(item.id),
  }));
}

export type RoleRow = Awaited<ReturnType<typeof listRoles>>[number];

export async function getRoleOptions() {
  return (await listRoles()).map(({ id, name }) => ({ value: id, label: name }));
}

export type RoleOption = Awaited<ReturnType<typeof getRoleOptions>>[number];

export function roleExists(tx: Transaction, roleId: string) {
  return roleId === ADMIN_ROLE || tx.select().from(role).where(eq(role.id, roleId)).get() !== undefined;
}

/** Creates the role when there is no id. The name of the default role stays as it is. */
export function saveRole(roleId: string | null, name: string, pageIds: PageId[]): Result {
  return writeTransaction((tx) => {
    if (roleId !== null && (roleId === ADMIN_ROLE || !roleExists(tx, roleId))) return "notFound";

    const id = roleId ?? randomUUID();
    if (id !== DEFAULT_ROLE) {
      const lowerName = name.toLowerCase();
      const others = tx.select().from(role).all();
      const isTaken = others.some((other) => other.id !== id && other.name.toLowerCase() === lowerName);
      if (isTaken || RESERVED_NAMES.includes(lowerName)) return "nameTaken";
      tx.insert(role).values({ id, name }).onConflictDoUpdate({ target: role.id, set: { name } }).run();
    }

    tx.delete(rolePage).where(eq(rolePage.roleId, id)).run();
    const allowed = pages.filter((page) => !page.adminOnly && pageIds.includes(page.id));
    if (allowed.length) {
      tx.insert(rolePage)
        .values(allowed.map((page) => ({ roleId: id, pageId: page.id })))
        .run();
    }
    return null;
  });
}

export function deleteRole(roleId: string): Result {
  return writeTransaction((tx) => {
    if (roleId === ADMIN_ROLE || roleId === DEFAULT_ROLE) return "notFound";
    if (tx.select({ id: user.id }).from(user).where(eq(user.role, roleId)).get()) return "inUse";
    return tx.delete(role).where(eq(role.id, roleId)).run().changes ? null : "notFound";
  });
}
