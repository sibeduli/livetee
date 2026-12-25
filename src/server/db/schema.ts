import { sql } from "drizzle-orm";
import { blob, check, index, integer, primaryKey, real, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

import type {
  AwardCategory,
  DivisionMethod,
  PlayType,
  Scoring,
  ScrambleLabel,
  StartType,
  TieBreak,
  TournamentStatus,
} from "@/lib/tournament/options";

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

export const tournament = sqliteTable("tournament", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  status: text("status").$type<TournamentStatus>().notNull(),
  playType: text("play_type").$type<PlayType>().notNull(),
  /** Only a label to show on screen. It never changes the scoring. */
  scrambleLabel: text("scramble_label").$type<ScrambleLabel>().notNull(),
  scoring: text("scoring").$type<Scoring>().notNull(),
  startType: text("start_type").$type<StartType>().notNull(),
  divisionMethod: text("division_method").$type<DivisionMethod>().notNull(),
  tieBreak: text("tie_break").$type<TieBreak>().notNull(),
});

export const round = sqliteTable(
  "round",
  {
    id: text("id").primaryKey(),
    tournamentId: text("tournament_id")
      .notNull()
      .references(() => tournament.id, { onDelete: "cascade" }),
    /** A calendar date (2027-01-31) and a clock time (07:00) in the time zone of the course. */
    date: text("date").notNull(),
    startTime: text("start_time").notNull(),
  },
  (table) => [index("round_tournament_idx").on(table.tournamentId)],
);

export const division = sqliteTable(
  "division",
  {
    id: text("id").primaryKey(),
    tournamentId: text("tournament_id")
      .notNull()
      .references(() => tournament.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    position: integer("position").notNull(),
    /** Both are empty when players are placed by hand, for example Ladies. */
    minHandicap: integer("min_handicap"),
    maxHandicap: integer("max_handicap"),
  },
  (table) => [index("division_tournament_idx").on(table.tournamentId)],
);

/** The par of each hole, copied when the event starts, so later changes to the course never change results. */
export const tournamentHole = sqliteTable(
  "tournament_hole",
  {
    tournamentId: text("tournament_id")
      .notNull()
      .references(() => tournament.id, { onDelete: "cascade" }),
    number: integer("number").notNull(),
    par: integer("par").notNull(),
  },
  (table) => [primaryKey({ columns: [table.tournamentId, table.number] })],
);

/** Only used in scramble events, where a team has one score. */
export const team = sqliteTable(
  "team",
  {
    id: text("id").primaryKey(),
    tournamentId: text("tournament_id")
      .notNull()
      .references(() => tournament.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    divisionId: text("division_id").references(() => division.id, { onDelete: "set null" }),
  },
  (table) => [index("team_tournament_idx").on(table.tournamentId)],
);

export const player = sqliteTable(
  "player",
  {
    id: text("id").primaryKey(),
    tournamentId: text("tournament_id")
      .notNull()
      .references(() => tournament.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    /** Better than par is below zero. Golfers write that as +2. */
    handicap: real("handicap"),
    gender: text("gender").$type<"male" | "female">(),
    teeName: text("tee_name"),
    /** Empty means that the division follows from the handicap. */
    divisionId: text("division_id").references(() => division.id, { onDelete: "set null" }),
    teamId: text("team_id").references(() => team.id, { onDelete: "set null" }),
  },
  (table) => [index("player_tournament_idx").on(table.tournamentId), index("player_team_idx").on(table.teamId)],
);

/** Up to four players who walk the course together in one round. */
export const playingGroup = sqliteTable(
  "playing_group",
  {
    id: text("id").primaryKey(),
    roundId: text("round_id")
      .notNull()
      .references(() => round.id, { onDelete: "cascade" }),
    startHole: integer("start_hole").notNull(),
    /** Shotgun: several groups can start on one hole, as 1A and 1B. */
    letter: text("letter"),
    /** Tee time: the clock time of the first shot. */
    teeTime: text("tee_time"),
  },
  (table) => [index("playing_group_round_idx").on(table.roundId)],
);

export const playingGroupMember = sqliteTable(
  "playing_group_member",
  {
    roundId: text("round_id")
      .notNull()
      .references(() => round.id, { onDelete: "cascade" }),
    playerId: text("player_id")
      .notNull()
      .references(() => player.id, { onDelete: "cascade" }),
    groupId: text("group_id")
      .notNull()
      .references(() => playingGroup.id, { onDelete: "cascade" }),
  },
  // A player can only be in one group per round.
  (table) => [
    primaryKey({ columns: [table.roundId, table.playerId] }),
    index("playing_group_member_group_idx").on(table.groupId),
  ],
);

/** Strokes on one hole, for one player or for one scramble team. */
export const score = sqliteTable(
  "score",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    roundId: text("round_id")
      .notNull()
      .references(() => round.id, { onDelete: "cascade" }),
    playerId: text("player_id").references(() => player.id, { onDelete: "cascade" }),
    teamId: text("team_id").references(() => team.id, { onDelete: "cascade" }),
    hole: integer("hole").notNull(),
    strokes: integer("strokes").notNull(),
    /** Who entered it last, and when. */
    enteredBy: text("entered_by").references(() => user.id, { onDelete: "set null" }),
    enteredAt: integer("entered_at", { mode: "timestamp_ms" }).notNull(),
  },
  (table) => [
    uniqueIndex("score_player_idx").on(table.roundId, table.playerId, table.hole),
    uniqueIndex("score_team_idx").on(table.roundId, table.teamId, table.hole),
    check("score_owner", sql`(${table.playerId} is null) <> (${table.teamId} is null)`),
  ],
);

/** A score card that was compared with the paper card. While it is locked, its scores cannot change. */
export const lockedCard = sqliteTable(
  "locked_card",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    roundId: text("round_id")
      .notNull()
      .references(() => round.id, { onDelete: "cascade" }),
    playerId: text("player_id").references(() => player.id, { onDelete: "cascade" }),
    teamId: text("team_id").references(() => team.id, { onDelete: "cascade" }),
    lockedBy: text("locked_by").references(() => user.id, { onDelete: "set null" }),
    lockedAt: integer("locked_at", { mode: "timestamp_ms" }).notNull(),
  },
  (table) => [
    uniqueIndex("locked_card_player_idx").on(table.roundId, table.playerId),
    uniqueIndex("locked_card_team_idx").on(table.roundId, table.teamId),
    check("locked_card_owner", sql`(${table.playerId} is null) <> (${table.teamId} is null)`),
  ],
);

/** A confirmed winner. The title is kept as text, so later changes to divisions never change a prize. */
export const award = sqliteTable(
  "award",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    tournamentId: text("tournament_id")
      .notNull()
      .references(() => tournament.id, { onDelete: "cascade" }),
    category: text("category").$type<AwardCategory>().notNull(),
    /** The division, or the name of a special prize. */
    title: text("title"),
    place: integer("place").notNull(),
    playerId: text("player_id").references(() => player.id, { onDelete: "cascade" }),
    teamId: text("team_id").references(() => team.id, { onDelete: "cascade" }),
    decidedBy: text("decided_by").references(() => user.id, { onDelete: "set null" }),
    decidedAt: integer("decided_at", { mode: "timestamp_ms" }).notNull(),
  },
  (table) => [index("award_tournament_idx").on(table.tournamentId)],
);

/** A TV in the clubhouse. The state is stored, so a TV recovers after a refresh or a lost connection. */
export const tvScreen = sqliteTable("tv_screen", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  /** The secret part of the public link. A new code stops the old link. */
  code: text("code").notNull().unique(),
  tournamentId: text("tournament_id").references(() => tournament.id, { onDelete: "set null" }),
  /** How many people to show per ranking. */
  rowLimit: integer("row_limit").notNull(),
  secondsPerSlide: integer("seconds_per_slide").notNull(),
  isPlaying: integer("is_playing", { mode: "boolean" }).notNull(),
  /** The slide that was on at slideAt. TVs count on from there by themselves. */
  slide: integer("slide").notNull(),
  slideAt: integer("slide_at", { mode: "timestamp_ms" }).notNull(),
});
