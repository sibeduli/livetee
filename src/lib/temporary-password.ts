// Letters and numbers that look alike (0/o, 1/l/i) are left out, so the password is easy to read and type.
const CHARACTERS = "abcdefghjkmnpqrstuvwxyz23456789";
const GROUPS = 3;
const GROUP_LENGTH = 4;

function randomCharacter() {
  const limit = 256 - (256 % CHARACTERS.length);
  let value = limit;
  while (value >= limit) value = crypto.getRandomValues(new Uint8Array(1))[0];
  return CHARACTERS[value % CHARACTERS.length];
}

export function generateTemporaryPassword() {
  return Array.from({ length: GROUPS }, () => Array.from({ length: GROUP_LENGTH }, randomCharacter).join("")).join("-");
}
