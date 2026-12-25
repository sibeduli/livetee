import { auth } from "./auth";
import { db } from "./db";
import { account, user } from "./db/schema";
import { randomUUID } from "node:crypto";

export type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

/** Takes the write lock first, so checks and changes inside cannot be mixed with another request. */
export function writeTransaction<Result>(run: (tx: Transaction) => Result) {
  return db.transaction(run, { behavior: "immediate" });
}

export async function hashPassword(password: string) {
  return (await auth.$context).password.hash(password);
}

export function insertPassword(tx: Transaction, userId: string, hash: string) {
  tx.insert(account)
    .values({ id: randomUUID(), accountId: userId, providerId: "credential", userId, password: hash })
    .run();
}

export function insertUser(tx: Transaction, values: Omit<typeof user.$inferInsert, "id">, hash: string) {
  const id = randomUUID();
  tx.insert(user)
    .values({ ...values, id, emailVerified: true })
    .run();
  insertPassword(tx, id, hash);
}
