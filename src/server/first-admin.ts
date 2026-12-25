import { hashPassword, insertUser, writeTransaction } from "./accounts";
import { db } from "./db";
import { user } from "./db/schema";

export function hasUsers() {
  return db.select({ id: user.id }).from(user).limit(1).get() !== undefined;
}

/** Returns false when an account already exists. */
export async function createFirstAdmin({ name, email, password }: { name: string; email: string; password: string }) {
  const hash = await hashPassword(password);

  return writeTransaction((tx) => {
    if (tx.select({ id: user.id }).from(user).limit(1).get()) return false;
    insertUser(tx, { name, email, role: "admin" }, hash);
    return true;
  });
}
