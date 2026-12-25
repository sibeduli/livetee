import { readFileSync } from "node:fs";

const load = (locale) => JSON.parse(readFileSync(new URL(`../messages/${locale}.json`, import.meta.url), "utf8"));

const listKeys = (node, prefix = "") =>
  Object.entries(node).flatMap(([key, value]) =>
    typeof value === "object" ? listKeys(value, `${prefix}${key}.`) : [`${prefix}${key}`],
  );

const en = new Set(listKeys(load("en")));
const id = new Set(listKeys(load("id")));
const problems = [
  ...[...en].filter((key) => !id.has(key)).map((key) => `Missing in id.json: ${key}`),
  ...[...id].filter((key) => !en.has(key)).map((key) => `Missing in en.json: ${key}`),
];

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`Messages match: ${en.size} keys in both languages.`);
