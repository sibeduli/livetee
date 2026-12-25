import { auth } from "./auth";
import { db } from "./db";
import { account, user } from "./db/schema";
import { randomUUID } from "node:crypto";

export function hasUsers() {
  return db.select({ id: user.id }).from(user).limit(1).get() !== undefined;
}

/** Returns false when an account already exists. The write lock makes simultaneous requests wait for each other. */
export async function createFirstAdmin({ name, email, password }: { name: string; email: string; password: string }) {
  const { password: passwords } = await auth.$context;
  const hash = await passwords.hash(password);

  return db.transaction(
    (tx) => {
      if (tx.select({ id: user.id }).from(user).limit(1).get()) return false;

      const id = randomUUID();
      tx.insert(user).values({ id, name, email, role: "admin", emailVerified: true }).run();
      tx.insert(account)
        .values({ id: randomUUID(), accountId: id, providerId: "credential", userId: id, password: hash })
        .run();
      return true;
    },
    { behavior: "immediate" },
  );
}
