import { NONE, type PlayerValues, playerSchema } from "./schema";

export const MAX_IMPORT_ROWS = 500;

const COLUMNS = ["name", "handicap", "gender", "division", "tee", "team"] as const;
type Column = (typeof COLUMNS)[number];
export type ImportRow = Record<Column, string>;

/** Words that people use as column titles, in Indonesian and English. */
const COLUMN_TITLES: Record<Column, string[]> = {
  name: ["nama", "name", "nama pemain", "nama lengkap", "pemain", "peserta", "player"],
  handicap: ["handicap", "hcp", "hdcp", "hc", "hdc", "handicap index"],
  gender: ["gender", "jenis kelamin", "l/p", "kelamin", "sex"],
  division: ["divisi", "division", "kategori", "category", "flight"],
  tee: ["tee", "tee box"],
  team: ["tim", "team", "nama tim", "regu"],
};

const GENDER_WORDS: Record<"male" | "female", string[]> = {
  male: ["l", "m", "laki-laki", "laki laki", "laki", "pria", "male", "men", "man"],
  female: ["p", "f", "w", "perempuan", "wanita", "female", "ladies", "lady", "women", "woman"],
};

const normalize = (text: string) => text.trim().toLowerCase().replace(/\s+/g, " ");

/** Excel puts tabs between cells, and quotes around cells that contain a line break. */
function splitCells(text: string) {
  const rows: string[][] = [[""]];
  let isQuoted = false;

  for (let index = 0; index < text.length; index++) {
    const character = text[index];
    const row = rows[rows.length - 1];
    const cell = row[row.length - 1];
    if (character === '"' && isQuoted && text[index + 1] === '"') {
      row[row.length - 1] += '"';
      index++;
    } else if (character === '"' && (isQuoted || cell === "")) isQuoted = !isQuoted;
    else if (character === "\t" && !isQuoted) row.push("");
    else if (character === "\n" && !isQuoted) rows.push([""]);
    else if (character !== "\r") row[row.length - 1] += character === "\n" ? " " : character;
  }
  return rows.filter((row) => row.some((cell) => cell.trim() !== ""));
}

function findColumns(cells: string[]) {
  const found = cells.map((cell) => COLUMNS.find((column) => COLUMN_TITLES[column].includes(normalize(cell))));
  return found.includes("name") ? found : null;
}

/** Uses the titles in the first row, or the standard column order when there are no titles. */
export function parsePastedRows(text: string): ImportRow[] {
  const [first, ...rest] = splitCells(text);
  if (!first) return [];

  const titles = findColumns(first);
  const columns: (Column | undefined)[] = titles ?? [...COLUMNS];
  return (titles ? rest : [first, ...rest]).map((cells) => {
    const row: ImportRow = { name: "", handicap: "", gender: "", division: "", tee: "", team: "" };
    columns.forEach((column, index) => {
      if (column) row[column] = (cells[index] ?? "").trim();
    });
    return row;
  });
}

export interface ImportContext {
  divisions: { id: string; name: string }[];
  teeNames: string[];
  existingNames: string[];
}

export type ImportProblem = "name" | "handicap" | "gender" | "division" | "tee" | "team" | "exists";
export type CheckedRow = { row: ImportRow } & ({ player: PlayerValues } | { problem: ImportProblem });

function checkRow(row: ImportRow, { divisions, teeNames }: ImportContext): PlayerValues | ImportProblem {
  const gender = (["male", "female"] as const).find((key) => GENDER_WORDS[key].includes(normalize(row.gender)));
  if (row.gender !== "" && !gender) return "gender";

  const division = divisions.find((item) => normalize(item.name) === normalize(row.division));
  if (row.division !== "" && !division) return "division";

  const teeName = teeNames.find((name) => normalize(name) === normalize(row.tee));
  if (row.tee !== "" && !teeName) return "tee";

  const parsed = playerSchema.safeParse({
    name: row.name,
    handicap: row.handicap,
    gender: gender ?? "none",
    teeName: teeName ?? NONE,
    divisionId: division?.id ?? NONE,
    teamName: row.team,
  });
  if (parsed.success) return parsed.data;
  const field = parsed.error.issues[0]?.path[0];
  if (field === "handicap") return "handicap";
  return field === "teamName" ? "team" : "name";
}

/** Rows with a name that is already in the list are skipped, so pasting twice never adds people twice. */
export function checkImportRows(rows: ImportRow[], context: ImportContext): CheckedRow[] {
  const names = new Set(context.existingNames.map(normalize));

  return rows.map((row) => {
    const result = checkRow(row, context);
    if (typeof result === "string") return { row, problem: result };
    if (names.has(normalize(result.name))) return { row, problem: "exists" };
    names.add(normalize(result.name));
    return { row, player: result };
  });
}
