/**
 * Priority score for calendar rows: how important the topic is, how current, and
 * whether the slot hits the right moment.
 *
 *   score = 45 % Wichtigkeit (1–5, per group in docs/priority.json)
 *         + 30 % Aktualität  (0–10, from the group's `anlass` date)
 *         + 25 % Timing      (0–10, the row's slot against the ideal window for its kind)
 *
 * Aktualität: a past occasion loses one point every three days (a month later it is
 * zero). A coming event is fully current in its last week and never drops below 4
 * before that, so an announcement keeps its place while registrations still matter.
 * Without an occasion a topic counts as timeless: 5.
 *
 * Timing matters most for recurring events: a reminder a week early or a recap ten
 * days late reaches nobody. The kind comes from the story text; each kind has an ideal
 * window relative to the occasion, and every day outside it costs one point.
 */
const fs = require("fs");
const path = require("path");

const FILE = path.join(__dirname, "..", "..", "docs", "priority.json");
const MS_DAY = 86400000;
const DEFAULT_WICHTIGKEIT = 2;

/** [from, to] in days relative to the occasion (negative = before). First match wins. */
const KINDS = [
  { kind: "Rückblick",   re: /rückblick|recap|gewinner/i,                        window: [1, 4] },
  { kind: "Erinnerung",  re: /erinnerung|heute abend|agenda|last call|foto vom tag/i, window: [-2, 0] },
  { kind: "Ankündigung", re: /ankündigung|anlegen|einladung|announcement|teilen|tracks/i, window: [-21, -5] },
];

function load(file = FILE) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch (e) { return {}; }
}

function dateOf(anlass) {
  const d = anlass ? new Date(`${anlass}T12:00:00`) : null;
  return d && !isNaN(d) ? d : null;
}

function aktualitaet(anlass, now) {
  const d = dateOf(anlass);
  if (!d) return 5;
  const days = (d - now) / MS_DAY;
  if (days < 0) return Math.max(0, 10 + days / 3);
  if (days <= 7) return 10;
  return Math.max(4, 10 - (days - 7) / 3);
}

/** Neutral 5 when there is nothing to measure against: no slot, no occasion, no kind. */
function timing(story, when, anlass) {
  const d = dateOf(anlass);
  const k = KINDS.find(x => x.re.test(String(story || "")));
  if (!when || !d || !k) return { value: 5, kind: k ? k.kind : null };
  const offset = Math.round((new Date(when.getFullYear(), when.getMonth(), when.getDate(), 12) - d) / MS_DAY);
  const [from, to] = k.window;
  const miss = offset < from ? from - offset : offset > to ? offset - to : 0;
  return { value: Math.max(0, 10 - miss), kind: k.kind };
}

function score(row, table, now = new Date()) {
  const entry = table[row.group] || {};
  const w = Math.min(5, Math.max(1, Number(entry.wichtigkeit) || DEFAULT_WICHTIGKEIT));
  const a = aktualitaet(entry.anlass, now);
  const t = timing(row.story, row.when, entry.anlass);
  return {
    score: Math.round(45 * w / 5 + 30 * a / 10 + 25 * t.value / 10),
    wichtigkeit: w,
    aktualitaet: Math.round(a),
    timing: t.value,
    kind: t.kind,
    known: Boolean(table[row.group]),
  };
}

module.exports = { load, score, aktualitaet, timing, KINDS };
