// DANGEROUS: deletes every tournament with its players, flights and scores, then adds test data.
// Users, roles, the course and the appearance are kept. Only for local development.

import Database from "better-sqlite3";

import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { createInterface } from "node:readline/promises";

const CONFIRM_WORD = "HAPUS";
const HOLES = Array.from({ length: 18 }, (_, index) => index + 1);
const TEST_PARS = [4, 5, 3, 4, 4, 4, 3, 5, 4, 4, 4, 3, 5, 4, 4, 3, 4, 5];
const TIME_ZONES = { wib: "Asia/Jakarta", wita: "Asia/Makassar", wit: "Asia/Jayapura" };
const DIVISIONS = [
  ["A", 0, 12],
  ["B", 13, 18],
  ["C", 19, 36],
];
const MEN = ["Agus", "Bambang", "Cahyo", "Dedi", "Eko", "Fajar", "Gunawan", "Hendra", "Iwan", "Joko", "Rudi", "Yanto"];
const WOMEN = ["Ayu", "Dewi", "Fitri", "Indah", "Lestari", "Maya", "Putri", "Ratna", "Sari", "Wulan"];
const LAST_NAMES = ["Santoso", "Wijaya", "Pratama", "Hidayat", "Saputra", "Kusuma", "Nugroho", "Siregar", "Halim"];

const EVENTS = [
  { name: "Uji System 36", players: 148, days: 1, scoring: "system36", divisionMethod: "system36", start: "shotgun" },
  { name: "Uji Dua Hari", players: 60, days: 2, scoring: "strokePlay", divisionMethod: "handicap", start: "teeTime" },
  {
    name: "Uji Scramble",
    players: 72,
    days: 1,
    scoring: "strokePlay",
    divisionMethod: "handicap",
    start: "shotgun",
    teamSize: 2,
  },
];

function stop(message) {
  console.error(`\n${message}`);
  process.exit(1);
}

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const siteUrl = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
const isLocal = ["localhost", "127.0.0.1"].includes(new URL(siteUrl).hostname);
if (process.env.NODE_ENV === "production" || !isLocal) stop(`Refused: this is not local development (${siteUrl}).`);

const path = process.env.DATABASE_PATH ?? "./data/livetee.db";
if (!existsSync(path)) stop(`No database at ${path}. Start the site once first.`);
const db = new Database(path, { timeout: 5000 });
db.pragma("foreign_keys = ON");

const input = createInterface({ input: process.stdin });
const lines = input[Symbol.asyncIterator]();
async function ask(question) {
  process.stdout.write(question);
  const { value } = await lines.next();
  return (value ?? "").trim();
}

const random = (max) => Math.floor(Math.random() * max);
const pick = (list) => list[random(list.length)];
const count = (table) => db.prepare(`select count(*) as total from ${table}`).get().total;

/** Adds one row. The keys are column names from this file, never input from outside. */
function insert(table, row) {
  const columns = Object.keys(row);
  db.prepare(`insert into ${table} (${columns.join(", ")}) values (${columns.map(() => "?").join(", ")})`).run(
    ...Object.values(row),
  );
}

function getDate(daysAgo) {
  const saved = db.prepare("select value from site_setting where key = 'course'").get();
  const timeZone = TIME_ZONES[saved && JSON.parse(saved.value).timeZone] ?? TIME_ZONES.wib;
  return new Intl.DateTimeFormat("en-CA", { timeZone }).format(Date.now() - daysAgo * 86_400_000);
}

function getStart(index, start) {
  if (start === "shotgun")
    return { start_hole: (index % 18) + 1, letter: "ABCDEF"[Math.floor(index / 18)], tee_time: null };
  const minutes = 7 * 60 + index * 10;
  const time = [Math.floor(minutes / 60), minutes % 60].map((part) => String(part).padStart(2, "0")).join(":");
  return { start_hole: 1, letter: null, tee_time: time };
}

/** Players with a higher handicap lose more strokes, and good scores happen now and then. */
function playHole(par, handicap) {
  const luck = Math.random();
  const lost = Math.floor(handicap / 18 + Math.random());
  if (luck < 0.1) return Math.max(1, par - 1);
  return Math.max(1, par + lost + (luck > 0.85 ? 1 : 0));
}

function addCourseWhenEmpty() {
  if (count("hole") === 0) {
    for (const number of HOLES) insert("hole", { number, par: TEST_PARS[number - 1] });
  }
  if (count("tee") === 0) {
    for (const [position, name] of ["Putih", "Merah"].entries()) insert("tee", { id: randomUUID(), name, position });
  }
}

function addEvent(event, scores) {
  const tournamentId = randomUUID();
  insert("tournament", {
    id: tournamentId,
    name: event.name,
    status: "running",
    play_type: event.teamSize ? "scramble" : "individual",
    scramble_label: "none",
    scoring: event.scoring,
    start_type: event.start,
    division_method: event.divisionMethod,
    tie_break: "playoff",
  });
  const pars = db.prepare("select number, par from hole order by number").all();
  for (const { number, par } of pars) insert("tournament_hole", { tournament_id: tournamentId, number, par });

  const divisions = DIVISIONS.map(([name, min, max], position) => {
    const id = randomUUID();
    insert("division", { id, tournament_id: tournamentId, name, position, min_handicap: min, max_handicap: max });
    return id;
  });
  const teeNames = db
    .prepare("select name from tee order by position")
    .all()
    .map((tee) => tee.name);

  let teamId = null;
  const players = Array.from({ length: event.players }, (_, index) => {
    if (event.teamSize && index % event.teamSize === 0) {
      teamId = randomUUID();
      insert("team", {
        id: teamId,
        tournament_id: tournamentId,
        name: `Tim ${index / event.teamSize + 1}`,
        division_id: pick(divisions),
      });
    }
    const isWoman = index % 6 === 5;
    const player = { id: randomUUID(), teamId, handicap: random(33) };
    insert("player", {
      id: player.id,
      tournament_id: tournamentId,
      name: `${pick(isWoman ? WOMEN : MEN)} ${pick(LAST_NAMES)} ${index + 1}`,
      handicap: player.handicap,
      gender: isWoman ? "female" : "male",
      tee_name: teeNames.at(isWoman ? -1 : 0),
      team_id: teamId,
    });
    return player;
  });

  for (let day = 1; day <= event.days; day++) {
    const roundId = randomUUID();
    const isToday = day === event.days;
    insert("round", { id: roundId, tournament_id: tournamentId, date: getDate(event.days - day), start_time: "07:00" });

    for (let index = 0; index * 4 < players.length; index++) {
      const groupId = randomUUID();
      const start = getStart(index, event.start);
      const members = players.slice(index * 4, index * 4 + 4);
      insert("playing_group", { id: groupId, round_id: roundId, ...start });
      for (const { id } of members)
        insert("playing_group_member", { round_id: roundId, player_id: id, group_id: groupId });
      if (scores === "none") continue;

      const played = scores === "live" && isToday ? 3 + random(13) : HOLES.length;
      const owners = event.teamSize ? members.filter((_, place) => place % event.teamSize === 0) : members;
      for (const owner of owners) {
        for (const offset of HOLES.slice(0, played)) {
          const { number, par } = pars[(start.start_hole + offset - 2) % HOLES.length];
          insert("score", {
            round_id: roundId,
            player_id: event.teamSize ? null : owner.id,
            team_id: owner.teamId,
            hole: number,
            strokes: playHole(par, event.teamSize ? owner.handicap / 4 : owner.handicap),
            entered_at: Date.now(),
          });
        }
      }
    }
  }
}

console.log("DANGER: this deletes tournament data that cannot be typed back in.\n");
console.log(`Database: ${path}`);
console.log(
  `Will be deleted: ${count("tournament")} tournaments, ${count("player")} players, ${count("playing_group")} flights, ${count("score")} scores`,
);
for (const { name } of db.prepare("select name from tournament order by name").all()) console.log(`  - ${name}`);
console.log("Will be kept: users, roles, course, appearance\n");

if ((await ask(`Type ${CONFIRM_WORD} to continue: `)) !== CONFIRM_WORD) stop("Stopped. Nothing was changed.");

const SCORE_CHOICES = { 1: "none", 2: "live", 3: "full" };
console.log("\nAdd scores too?\n  1. No scores\n  2. Partly, as if play is going on now\n  3. All holes filled in");
const scores = SCORE_CHOICES[await ask("Choose 1, 2 or 3: ")];
if (!scores) stop("Stopped. Nothing was changed.");
input.close();

const backup = join(dirname(path), `livetee.before-reset-${new Date().toISOString().replace(/[:.]/g, "-")}.db`);
await db.backup(backup);
console.log(`\nSafety copy: ${backup}`);

// One transaction: when anything fails, the old data stays.
db.transaction(() => {
  db.prepare("delete from tournament").run();
  addCourseWhenEmpty();
  for (const event of EVENTS) addEvent(event, scores);
}).immediate();

console.log(
  `Done: ${count("tournament")} tournaments, ${count("player")} players, ${count("playing_group")} flights, ${count("score")} scores.`,
);
console.log("Refresh the site to see them.");
db.close();
