import { and, eq, isNotNull, isNull, ne, or } from "drizzle-orm";

import { ADMIN_ROLE, DEFAULT_ROLE } from "@/config/roles";

import { hashPassword, insertPassword, insertUser, type Transaction, writeTransaction } from "./accounts";
import { auth } from "./auth";
import { db } from "./db";
import { account, session, user } from "./db/schema";
import { roleExists } from "./roles";

export type UserError = "emailTaken" | "lastAdmin" | "notFound" | "roleNotFound";
type Result = UserError | null;

const passwordOf = (userId: string) => and(eq(account.userId, userId), eq(account.providerId, "credential"));

export function listUsers() {
  return db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      banned: user.banned,
      mustChangePassword: user.mustChangePassword,
      createdAt: user.createdAt,
    })
    .from(user)
    .orderBy(user.name)
    .all()
    .map(({ banned, mustChangePassword, role, ...row }) => ({
      ...row,
      role: role ?? DEFAULT_ROLE,
      status: getStatus(banned, mustChangePassword),
    }));
}

function getStatus(banned: boolean | null, mustChangePassword: boolean | null): "active" | "waiting" | "inactive" {
  if (banned) return "inactive";
  return mustChangePassword ? "waiting" : "active";
}

export type UserRow = ReturnType<typeof listUsers>[number] & { roleName: string };

/** Admins without a password cannot sign in, so they do not count. */
function isLastAdmin(tx: Transaction, userId: string) {
  const isActiveAdmin = and(eq(user.role, ADMIN_ROLE), or(isNull(user.banned), eq(user.banned, false)));
  const canSignIn = isNotNull(account.password);
  const admins = tx
    .selectDistinct({ id: user.id })
    .from(user)
    .innerJoin(account, and(eq(account.userId, user.id), eq(account.providerId, "credential")))
    .where(and(isActiveAdmin, canSignIn))
    .all();
  return admins.length === 1 && admins[0].id === userId;
}

export async function createUser(values: {
  name: string;
  email: string;
  role: string;
  password: string;
}): Promise<Result> {
  const { password, ...details } = values;
  const hash = await hashPassword(password);

  return writeTransaction((tx) => {
    if (tx.select({ id: user.id }).from(user).where(eq(user.email, details.email)).get()) return "emailTaken";
    if (!roleExists(tx, details.role)) return "roleNotFound";
    insertUser(tx, { ...details, mustChangePassword: true }, hash);
    return null;
  });
}

export function setUserRole(userId: string, role: string): Result {
  return writeTransaction((tx) => {
    if (!roleExists(tx, role)) return "roleNotFound";
    if (role !== ADMIN_ROLE && isLastAdmin(tx, userId)) return "lastAdmin";
    return tx.update(user).set({ role }).where(eq(user.id, userId)).run().changes ? null : "notFound";
  });
}

export function setUserActive(userId: string, active: boolean): Result {
  return writeTransaction((tx) => {
    if (!active && isLastAdmin(tx, userId)) return "lastAdmin";
    if (!active) tx.delete(session).where(eq(session.userId, userId)).run();
    return tx.update(user).set({ banned: !active }).where(eq(user.id, userId)).run().changes ? null : "notFound";
  });
}

export async function setTemporaryPassword(userId: string, password: string): Promise<Result> {
  const hash = await hashPassword(password);

  return writeTransaction((tx) => {
    if (!tx.update(user).set({ mustChangePassword: true }).where(eq(user.id, userId)).run().changes) return "notFound";
    if (!tx.update(account).set({ password: hash }).where(passwordOf(userId)).run().changes) {
      insertPassword(tx, userId, hash);
    }
    tx.delete(session).where(eq(session.userId, userId)).run();
    return null;
  });
}

export function setUserName(userId: string, name: string) {
  db.update(user).set({ name }).where(eq(user.id, userId)).run();
}

export async function isCurrentPassword(userId: string, password: string) {
  const current = db.select({ hash: account.password }).from(account).where(passwordOf(userId)).get();
  return Boolean(current?.hash && (await (await auth.$context).password.verify({ hash: current.hash, password })));
}

/** Returns false when the new password is the same as the current one. Other devices are signed out. */
export async function changePassword(userId: string, sessionId: string, password: string) {
  if (await isCurrentPassword(userId, password)) return false;

  const hash = await hashPassword(password);
  writeTransaction((tx) => {
    tx.update(account).set({ password: hash }).where(passwordOf(userId)).run();
    tx.update(user).set({ mustChangePassword: false }).where(eq(user.id, userId)).run();
    tx.delete(session)
      .where(and(eq(session.userId, userId), ne(session.id, sessionId)))
      .run();
  });
  return true;
}
