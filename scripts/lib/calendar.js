/**
 * Read docs/editorial-calendar.md — the operative truth for date and time.
 *
 * Shared by check-calendar.js (which compares it against article frontmatter)
 * and build-plan.js (which renders it as a page). One parser, so the check and
 * the board can never disagree about what a row says.
 *
 * The markdown carries decoration (**bold**, ~~struck~~, `code`) and German
 * commentary inside cells. Everything here strips decoration before comparing
 * and keeps the raw cell around for display.
 */
const fs = require("fs");

const CALENDAR = "docs/editorial-calendar.md";
const COLUMNS = ["story", "group", "channel", "owner", "target_datetime", "ready_by",
                 "status", "source_article", "blocker", "last_verified", "live_url"];
const OPEN_STATUSES = ["planned", "drafting", "blocked", "review", "ready"];
const CLOSED_STATUSES = ["posted", "skipped"];
const EMPTY = ["—", "-", "", "?", "❓ fehlt", "❓"];

function plain(cell) {
  return String(cell == null ? "" : cell)
    .replace(/~~/g, "")
    .replace(/\*\*/g, "")
    .replace(/[*`]/g, "")
    .trim();
}

function isEmpty(cell) {
  const v = plain(cell);
  return EMPTY.includes(v) || v.startsWith("❓");
}

/**
 * Status cells carry commentary that itself names statuses — "skipped — falls doch
 * verschickt, bitte auf posted korrigieren". Only the LEADING keyword is the status,
 * so scan tokens in order instead of substring-matching the whole cell.
 */
function statusOf(cell) {
  const known = [...OPEN_STATUSES, ...CLOSED_STATUSES];
  const tokens = plain(cell).toLowerCase().split(/[\s—(),]+/).filter(Boolean);
  return tokens.find(t => known.includes(t)) || tokens[0] || "";
}

/**
 * First ISO date in a cell, plus first HH:MM if present. A window ("15:00–17:30")
 * keeps its START — that is when the slot opens, and what the board sorts by.
 * Cells with no date return null, correct for "so früh wie möglich" and
 * "time-unconfirmed".
 */
function whenOf(cell) {
  // A struck-through date (~~Sa 2026-12-05, 10:00~~) is a slot the row moved away from.
  const v = plain(String(cell == null ? "" : cell).replace(/~~[^~]*~~/g, ""));
  const date = v.match(/\d{4}-\d{2}-\d{2}/);
  if (!date) return null;
  const time = v.match(/\b([01]\d|2[0-3]):([0-5]\d)\b/);
  return new Date(`${date[0]}T${time ? time[0] : "23:59"}:00`);
}

/**
 * When the slot is irrevocably gone — the END of a window, not its start.
 * A post scheduled 15:00–17:30 is not late at 15:24, it is inside its window;
 * treating the start as the deadline would flag every window the moment it opens.
 */
function deadlineOf(cell) {
  const start = whenOf(cell);
  if (!start) return null;
  const v = plain(String(cell).replace(/~~[^~]*~~/g, ""));
  const window = v.match(/([01]\d|2[0-3]):[0-5]\d\s*[–-]\s*(([01]\d|2[0-3]):[0-5]\d)/);
  if (!window) return start;
  const end = new Date(start);
  const [h, m] = window[2].split(":").map(Number);
  end.setHours(h, m, 0, 0);
  return end;
}

/** The time as written, for display — "15:00–17:30", "so früh wie möglich", "12:00". */
function timeLabelOf(cell) {
  const v = plain(cell);
  const window = v.match(/([01]\d|2[0-3]):[0-5]\d\s*[–-]\s*([01]\d|2[0-3]):[0-5]\d/);
  if (window) return window[0].replace(/\s*[–-]\s*/, "–");
  const time = v.match(/\b([01]\d|2[0-3]):[0-5]\d\b/);
  if (time) return time[0];
  if (/so früh wie möglich/i.test(v)) return "asap";
  if (/time-unconfirmed/i.test(v)) return "offen";
  return "—";
}

function parseRows(md) {
  return md.split("\n")
    .filter(l => l.trim().startsWith("|"))
    .map(l => l.replace(/^\||\|$/g, "").split("|"))
    .filter(cells => cells.length === COLUMNS.length)
    .filter(cells => plain(cells[0]) !== "story" && !/^-+$/.test(plain(cells[0])))
    .map(cells => {
      const row = Object.fromEntries(COLUMNS.map((c, i) => [c, cells[i]]));
      return {
        ...row,
        title: plain(row.story),
        channel: plain(row.channel),
        status: statusOf(row.status),
        when: whenOf(row.target_datetime),
        deadline: deadlineOf(row.target_datetime),
        timeLabel: timeLabelOf(row.target_datetime),
        article: isEmpty(row.source_article) ? null : plain(row.source_article),
        isOpen: OPEN_STATUSES.includes(statusOf(row.status)),
        isClosed: CLOSED_STATUSES.includes(statusOf(row.status)),
      };
    });
}

function load(file = CALENDAR) {
  return parseRows(fs.readFileSync(file, "utf8"));
}

module.exports = {
  CALENDAR, COLUMNS, OPEN_STATUSES, CLOSED_STATUSES,
  plain, isEmpty, statusOf, whenOf, deadlineOf, timeLabelOf, parseRows, load,
};
