#!/usr/bin/env node
/**
 * Render docs/editorial-calendar.md as redaktionsplan.html — a subpage of the
 * Studio, served by the existing static handler at /redaktionsplan.html.
 *
 *   node scripts/build-plan.js            # writes redaktionsplan.html
 *   node scripts/build-plan.js --open     # ...and opens it
 *
 * WHY GENERATED: the board existed as a hand-written page for exactly one day
 * before the calendar moved underneath it. The markdown stays the single source
 * of truth; this file is a view. Never hand-edit redaktionsplan.html — the next
 * build overwrites it.
 *
 * The narrative blocks (the six workflow steps, the two-deadline rule) are
 * stable process documentation and live in this file as constants. Everything
 * date-, status- or blocker-shaped comes from the calendar.
 */
const fs = require("fs");
const { execFileSync } = require("child_process");

const Cal = require("./lib/calendar.js");
const Priority = require("./lib/priority.js");

const OUT = "redaktionsplan.html";
const DAYS = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const MONTHS = ["Jan", "Feb", "März", "Apr", "Mai", "Juni", "Juli", "Aug", "Sep", "Okt", "Nov", "Dez"];
const MS_DAY = 86400000;

const now = new Date();
const today = dayKey(now);

/* Local calendar day, never UTC.
 *
 * toISOString() converts first: local midnight in Berlin is 22:00 UTC the day BEFORE, so
 * any Date built from local parts came back a day early — the week board marked Wednesday
 * as today and struck Tuesday's post through as done. The same slip made `openToday` wrong
 * for the first two hours of every day, quietly, since a post is only "today" until 02:00
 * UTC-shifted. A calendar's day is the one on the wall clock. */
function dayKey(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }

/** Calendar cells are written as markdown. Render the inline subset, escape the rest. */
function inline(cell) {
  return esc(String(cell || "").trim())
    .replace(/~~(.+?)~~/g, "<s>$1</s>")
    .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
    .replace(/`(.+?)`/g, "<code>$1</code>");
}

function dayLabel(d) {
  if (!d) return "offen";
  const k = dayKey(d);
  if (k === today) return "heute";
  if (k === dayKey(new Date(now.getTime() + MS_DAY))) return "morgen";
  return `${DAYS[d.getDay()]} ${d.getDate()}. ${MONTHS[d.getMonth()]}`;
}

/** ISO week, so rows group the way the calendar's own week overview does. */
function isoWeek(d) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  return Math.ceil(((t - Date.UTC(t.getUTCFullYear(), 0, 1)) / MS_DAY + 1) / 7);
}

/** Late is measured from the window's END, so an open window never reads as missed. */
function daysLate(row) {
  return row.deadline ? Math.floor((now - row.deadline) / MS_DAY) : 0;
}

// ---------- classify every row into exactly one bucket ----------
const rows = Cal.load();
const late = rows.filter(r => r.isOpen && r.deadline && r.deadline < now).sort((a, b) => a.when - b.when);
const upcoming = rows.filter(r => r.isOpen && !late.includes(r)).sort((a, b) => (a.when || 0) - (b.when || 0));
const closed = rows.filter(r => r.isClosed).sort((a, b) => (b.when || 0) - (a.when || 0));

// Overdue rows are hidden, not nagged about: a missed slot is a decision already
// made. They stay in the calendar; set them to `skipped` there to clear the count.
const PRIO = Priority.load();
const prio = row => Priority.score({ group: Cal.plain(row.group), story: Cal.plain(row.story), when: row.when }, PRIO, now);
const ranked = upcoming.slice().sort((a, b) => prio(b).score - prio(a).score || (a.when || Infinity) - (b.when || Infinity));

const openToday = upcoming.filter(r => r.when && dayKey(r.when) === today);
const later = upcoming.filter(r => !openToday.includes(r));
// A row without a date is a queue position, not a departure. Announcing one as the
// next departure is how an undated backlog item comes to look scheduled.
const next = openToday[0] || later.find(r => r.when) || null;

// ---------- markup helpers ----------
function chip(row) {
  if (isReserved(row)) return `<span class="chip chip-free">frei</span>`;
  // Inside an open window right now — the one state that is neither upcoming nor late.
  if (row.isOpen && row.when && row.deadline && row.when <= now && now <= row.deadline) {
    return `<span class="chip chip-now">Fenster offen</span>`;
  }
  return `<span class="chip chip-${esc(row.status)}">${esc(row.status)}</span>`;
}

/** live_url missing on a posted row is the one thing worth nagging about in the board. */
function chipSub(row) {
  if (isReserved(row)) return `<span class="chip-sub">Entscheidung am Vorabend</span>`;
  if (row.status === "posted" && Cal.isEmpty(row.live_url)) return `<span class="chip-sub">live_url fehlt</span>`;
  if (row.status === "blocked") return `<span class="chip-sub">blockiert</span>`;
  if (row.status === "review") return `<span class="chip-sub">wartet auf Freigabe</span>`;
  return "";
}

const NOTE_LEAD = 240;

/**
 * Blocker cells run to a thousand characters once a row has real history. A board
 * where one row is a wall of text is a board nobody scans, so the lead sentences
 * show and the rest folds. Split on a sentence boundary — never mid-word, and never
 * inside the markdown that inline() is about to parse.
 */
/**
 * A sentence boundary can still sit inside `**bold**` or `` `code` `` — and half a
 * marker in each half renders as literal asterisks. Walk the cut back to before the
 * unclosed marker; if that leaves nothing to show, walk it forward past the closer.
 */
function balance(raw, at) {
  const odd = (s) => (s.match(/\*\*/g) || []).length % 2 === 1 || (s.match(/`/g) || []).length % 2 === 1;
  if (!odd(raw.slice(0, at))) return at;

  const back = Math.max(raw.slice(0, at).lastIndexOf("**"), raw.slice(0, at).lastIndexOf("`"));
  if (back > 60) return back;

  const rest = raw.slice(at);
  const fwd = [rest.indexOf("**"), rest.indexOf("`")].filter((i) => i >= 0);
  return fwd.length ? at + Math.min(...fwd) + 2 : at;
}

function note(cell) {
  const raw = String(cell || "").trim();
  if (raw.length <= NOTE_LEAD + 80) return `<p class="slot-note">${inline(raw)}</p>`;

  const cut = raw.slice(0, NOTE_LEAD).search(/\.[^.]*$/) > 0
    ? raw.slice(0, NOTE_LEAD).lastIndexOf(". ") + 1
    : raw.slice(0, NOTE_LEAD).lastIndexOf(" ");
  const split = balance(raw, cut > 60 ? cut : NOTE_LEAD);

  return `<p class="slot-note">${inline(raw.slice(0, split))}</p>
          <details class="more"><summary>Rest anzeigen</summary><p class="slot-note">${inline(raw.slice(split))}</p></details>`;
}

/** Held-open capacity is not work to do — it reads as a gap on purpose. */
function isReserved(row) {
  return Cal.plain(row.group) === "kapazitaet-frisch" || /frei für frisches/i.test(Cal.plain(row.story));
}

function slot(row, { id = null } = {}) {
  return `      <div class="slot${row.isClosed ? " is-closed" : ""}${isReserved(row) ? " is-reserved" : ""}"${id ? ` id="${id}" tabindex="-1" data-kind="${isJob(row) ? "job" : "privat"}"` : ""}>
        <div class="slot-time">${esc(row.timeLabel)}<span class="slot-day">${esc(dayLabel(row.when))}</span></div>
        <div>
          <h3 class="slot-title">${inline(row.story)}</h3>
          <p class="slot-chan">${esc(row.channel)}</p>
          ${Cal.isEmpty(row.blocker) ? "" : note(row.blocker)}
          ${row.article ? `<p class="slot-file">${esc(row.article)}</p>` : ""}
        </div>
        <div class="slot-status">${row.isOpen && !isReserved(row) ? scoreChip(row) : ""}${chip(row)}${chipSub(row)}</div>
      </div>`;
}

/** Score first, so the list reads top-down by priority; the parts sit in the tooltip. */
function scoreChip(row) {
  const p = prio(row);
  const tip = `Wichtigkeit ${p.wichtigkeit}/5 · Aktualität ${p.aktualitaet}/10 · Timing ${p.timing}/10${p.kind ? ` (${p.kind})` : ""}${p.known ? "" : " · Wichtigkeit geschätzt (nicht in docs/priority.json)"}`;
  const band = p.score >= 70 ? "hi" : p.score >= 50 ? "mid" : "lo";
  return `<span class="chip chip-score score-${band}" title="${esc(tip)}">${p.score}</span><span class="chip-sub">W ${p.wichtigkeit}/5 · A ${p.aktualitaet}/10 · T ${p.timing}/10</span>`;
}

function section(title, list, { cls = "", count = null } = {}) {
  if (!list.length) return "";
  return `  <section class="sec ${cls}">
    <div class="sec-head">
      <h2 class="sec-title">${esc(title)}</h2>
      <span class="sec-count">${esc(count || `${list.length} ${list.length === 1 ? "Eintrag" : "Einträge"}`)}</span>
    </div>
${list.map(r => slot(r)).join("\n")}
  </section>`;
}

// ---------- the week board ----------

/**
 * Monday to Sunday of the current week, every day shown — including the empty ones.
 *
 * The sections below answer "what is due next". They cannot answer "how full is Thursday",
 * because a list sorted by time hides the shape of the week: three posts on one day and
 * nothing on the next read the same. That shape is exactly what the plan keeps getting
 * wrong — a week looks manageable until two long posts land on consecutive mornings.
 *
 * So an empty day is drawn, not skipped. A gap is information: it is where the next event
 * of the week goes, and the reason the calendar reserves one long-form slot per week
 * instead of filling every day at planning time.
 */
function startOfWeek(d) {
  const t = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  t.setDate(t.getDate() - ((t.getDay() + 6) % 7));   // Monday, local time
  return t;
}

/**
 * Every week from the first dated row to the last, one page each, paged in the browser.
 *
 * The board used to show only the current week, which answered "how full is Thursday" and
 * nothing else: looking back at what went out, or ahead at whether the week after next is
 * already overloaded, meant reading the markdown table. Now every week is rendered once at
 * build time and a few lines of script show one at a time — ‹ › and the arrow keys step,
 * the page numbers jump, "Diese Woche" comes back, and the URL hash (#kw-2026-50) keeps the
 * week across a reload or the Dock app's rebuild.
 *
 * Empty weeks inside the range are drawn too, for the same reason empty days are.
 */
function isoYear(d) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  return t.getUTCFullYear();
}

function rangeLabel(a, b) {
  if (a.getFullYear() !== b.getFullYear()) {
    return `${a.getDate()}. ${MONTHS[a.getMonth()]} ${a.getFullYear()} – ${b.getDate()}. ${MONTHS[b.getMonth()]} ${b.getFullYear()}`;
  }
  if (a.getMonth() !== b.getMonth()) {
    return `${a.getDate()}. ${MONTHS[a.getMonth()]} – ${b.getDate()}. ${MONTHS[b.getMonth()]} ${b.getFullYear()}`;
  }
  return `${a.getDate()}.–${b.getDate()}. ${MONTHS[a.getMonth()]} ${a.getFullYear()}`;
}

function relLabel(diff) {
  if (diff === 0) return "diese Woche";
  if (diff === 1) return "nächste Woche";
  if (diff === -1) return "letzte Woche";
  return diff > 0 ? `in ${diff} Wochen` : `vor ${-diff} Wochen`;
}

/**
 * The day job, drawn into the week so the plan is visibly separate from it.
 *
 * docs/work.json holds the hours and the pattern that marks a post as job-related. Three
 * things come out of it: a grey band for the working hours on work days (a post inside
 * it goes live while Marty is at work, so it must sit in the scheduler — otherwise the
 * card turns red), a night band 22:00–01:30 that is the editorial window where texts and
 * reviews happen, and an "S&S" tag on job posts so they can be filtered apart.
 */
const WORK = (() => {
  const def = { employer: "Job", short: "Job", days: [1, 2, 3, 4, 5], start: "09:00", end: "17:00",
    night: { start: "22:00", end: "01:30", label: "Nachtblock" }, jobPattern: "$^" };
  try { return { ...def, ...JSON.parse(fs.readFileSync("docs/work.json", "utf8")) }; } catch { return def; }
})();
const toMin = hhmm => { const [h, m] = String(hhmm).split(":").map(Number); return h * 60 + (m || 0); };
const WORK_START = toMin(WORK.start), WORK_END = toMin(WORK.end);
const NIGHT_START = toMin(WORK.night.start), NIGHT_END = toMin(WORK.night.end);
const JOB_RE = new RegExp(WORK.jobPattern, "i");
const hm = min => `${Math.floor(min / 60)}${min % 60 ? `:${String(min % 60).padStart(2, "0")}` : ""}`;

const isWorkDay = d => WORK.days.includes(d.getDay() || 7);
const isJob = row => JOB_RE.test(`${Cal.plain(row.story)} ${Cal.plain(row.group)} ${row.article || ""}`);
/** Struck-through history ("~~Mo 7.12.~~") must not count as "im Scheduler". */
const isScheduled = row => /scheduler/i.test(String(row.target_datetime || "").replace(/~~.+?~~/g, ""));

/** Which part of the day an entry falls in: before work, work, evening, night. */
function band(row) {
  const min = row.when.getHours() * 60 + row.when.getMinutes();
  if (min >= NIGHT_START || min < NIGHT_END) return "night";
  if (isWorkDay(row.when) && min >= WORK_START && min < WORK_END) return "work";
  if (isWorkDay(row.when) && min < WORK_START) return "early";
  return "day";
}
/** Goes live at work and nobody queued it: the one thing worth a red card. */
const clashes = row => row.isOpen && !isReserved(row) && band(row) === "work" && !isScheduled(row);

/** Posted and skipped are both closed, but only one of them went out — history needs the difference. */
function cardState(row) {
  if (isReserved(row)) return "free";
  if (row.status === "posted") return "done";
  if (row.isClosed) return "skipped";
  if (row.isOpen && daysLate(row) > 0) return "late";
  if (row.status === "blocked") return "blocked";
  if (row.status === "review") return "review";
  return "open";
}

/** One card per entry — time, title, channel, state. Terse on purpose: a click opens the
 *  full row (note, file, score) in the week's detail list underneath. */
function weekCard(row) {
  const job = isJob(row), clash = clashes(row);
  return `          <li><button type="button" class="wk-card wk-${cardState(row)}${job ? " is-job" : ""}${clash ? " is-clash" : ""}" data-kind="${job ? "job" : "privat"}" data-entry="e${rows.indexOf(row)}"${clash ? ` title="Geht in der Arbeitszeit live und liegt nicht im Scheduler"` : ""}>
            <span class="wk-time">${esc(row.timeLabel)}${job ? `<span class="wk-tag">${esc(WORK.short)}</span>` : ""}</span>
            <span class="wk-title">${inline(row.story)}</span>
            <span class="wk-chan">${esc(row.channel)}</span>
            ${clash ? `<span class="wk-warn">Arbeitszeit · nicht im Scheduler</span>` : ""}
          </button></li>`;
}

const thisMonday = startOfWeek(now);
const visible = rows.filter(r => r.when && !late.includes(r));
const dated = rows.filter(r => r.when).map(r => r.when.getTime());
const firstMonday = startOfWeek(new Date(Math.min(thisMonday.getTime(), ...dated)));
const lastMonday = startOfWeek(new Date(Math.max(thisMonday.getTime(), ...dated)));

const weekPages = [];
for (let m = new Date(firstMonday); m <= lastMonday; m.setDate(m.getDate() + 7)) {
  const monday = new Date(m);
  const sunday = new Date(monday); sunday.setDate(sunday.getDate() + 6);
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday); d.setDate(d.getDate() + i);
    const key = dayKey(d);
    return {
      d, key,
      isToday: key === today,
      isPast: key < today,
      entries: visible.filter(r => dayKey(r.when) === key).sort((a, b) => a.when - b.when),
    };
  });
  const entries = days.flatMap(d => d.entries);
  const diff = Math.round((monday - thisMonday) / (7 * MS_DAY));
  weekPages.push({
    id: `kw-${isoYear(monday)}-${String(isoWeek(monday)).padStart(2, "0")}`,
    kw: isoWeek(monday),
    range: rangeLabel(monday, sunday),
    rel: relLabel(diff),
    diff,
    days,
    entries,
    out: entries.filter(r => r.status === "posted").length,
    open: entries.filter(r => r.isOpen && !isReserved(r)).length,
    free: days.filter(d => !d.entries.length).length,
  });
}
const currentIdx = weekPages.findIndex(w => w.diff === 0);

function weekSummary(w) {
  const parts = [`${w.entries.length} ${w.entries.length === 1 ? "Eintrag" : "Einträge"}`];
  if (w.out) parts.push(`${w.out} draußen`);
  if (w.open) parts.push(`${w.open} offen`);
  const job = w.entries.filter(isJob).length;
  if (job) parts.push(`${job} ${WORK.short}`);
  const clash = w.entries.filter(clashes).length;
  if (clash) parts.push(`${clash} in der Arbeitszeit ohne Scheduler`);
  parts.push(`${w.free} ${w.free === 1 ? "freier Tag" : "freie Tage"}`);
  return parts.join(" · ");
}

function list(entries, empty = "") {
  if (!entries.length) return empty ? `          <ul class="wk-list"><li class="wk-none">${empty}</li></ul>` : "";
  return `          <ul class="wk-list">
${entries.map(weekCard).join("\n")}
          </ul>`;
}

/** Before work · work band · evening · night band. Both bands are drawn even when empty:
 *  an empty work band is the point (the day belongs to the job), an empty night band is
 *  the window the next text goes into. */
function dayBody(day) {
  const of = b => day.entries.filter(r => band(r) === b);
  const work = isWorkDay(day.d);
  return [
    list(of("early")),
    work ? `          <div class="wk-band wk-band-work" title="${esc(WORK.employer)}, ${esc(WORK.start)}–${esc(WORK.end)}">
            <span class="wk-band-label">${esc(WORK.short)} ${hm(WORK_START)}–${hm(WORK_END)}</span>
${list(of("work"))}
          </div>` : "",
    list(of("day"), day.entries.length ? "" : (work ? "" : "frei")),
    `          <div class="wk-band wk-band-night" title="${esc(WORK.night.label)}: Texte, Reviews, Scheduler">
            <span class="wk-band-label">${esc(WORK.night.label)} ${hm(NIGHT_START)}–${hm(NIGHT_END)}</span>
${list(of("night"))}
          </div>`,
  ].filter(Boolean).join("\n");
}

function weekPage(w) {
  return `    <div class="wk-page${w.diff < 0 ? " is-past" : ""}${w.diff === 0 ? " is-current" : ""}" id="${w.id}" data-kw="${w.kw}" data-range="${esc(w.range)}" data-rel="${esc(w.rel)}" data-sum="${esc(weekSummary(w))}"${w.diff === 0 ? "" : " hidden"}>
      <div class="wk-grid">
${w.days.map(day => `        <div class="wk-day${day.isToday ? " is-today" : ""}${day.isPast && w.diff === 0 ? " is-past" : ""}${day.entries.length ? "" : " is-empty"}">
          <div class="wk-head"><span class="wk-dow">${DAYS[day.d.getDay()]}</span><span class="wk-date">${day.d.getDate()}.${day.d.getMonth() + 1}.</span></div>
${dayBody(day)}
        </div>`).join("\n")}
      </div>
${w.entries.length ? `      <details class="wk-detail">
        <summary>Alle ${w.entries.length} ${w.entries.length === 1 ? "Eintrag" : "Einträge"} der KW ${w.kw} mit Notizen</summary>
${w.entries.map(r => slot(r, { id: `e${rows.indexOf(r)}` })).join("\n")}
      </details>` : ""}
    </div>`;
}

const cur = weekPages[currentIdx];
const weekBoard = `  <section class="sec wk-sec" aria-label="Wochenansicht">
    <div class="sec-head">
      <h2 class="sec-title">Wochenansicht</h2>
      <span class="sec-count">${weekPages.length} Wochen<span class="wk-keys"> · ← → blättern · H = diese Woche</span></span>
    </div>
    <nav class="wk-nav" aria-label="Wochen blättern">
      <button type="button" class="wk-step" data-step="-1" aria-label="Vorige Woche" title="Vorige Woche (←)">‹</button>
      <ol class="wk-pager" aria-label="Seiten"></ol>
      <button type="button" class="wk-step" data-step="1" aria-label="Nächste Woche" title="Nächste Woche (→)">›</button>
      <button type="button" class="wk-home" title="Zur aktuellen Woche (H)">Diese Woche</button>
    </nav>
    <div class="wk-filter" role="group" aria-label="Filter">
      <span class="wk-filter-label">Zeigen:</span>
      <button type="button" data-filter="alle" aria-pressed="true">Alles</button>
      <button type="button" data-filter="privat" aria-pressed="false">Privat</button>
      <button type="button" data-filter="job" aria-pressed="false">Job (${esc(WORK.short)})</button>
      <span class="wk-legend"><i class="lg-work"></i>${esc(WORK.employer)} ${esc(WORK.start)}–${esc(WORK.end)} <i class="lg-night"></i>${esc(WORK.night.label)}</span>
    </div>
    <div class="wk-title-row" aria-live="polite">
      <span class="wk-kw">KW ${cur.kw}</span>
      <span class="wk-range">${esc(cur.range)}</span>
      <span class="wk-rel">${esc(cur.rel)}</span>
      <span class="wk-sum">${esc(weekSummary(cur))}</span>
    </div>
    <div class="wk-pages">
${weekPages.map(weekPage).join("\n")}
    </div>
    <div class="wk-foot">
      <button type="button" class="wk-step wk-step-text" data-step="-1">‹ Vorige Woche</button>
      <button type="button" class="wk-step wk-step-text" data-step="1">Nächste Woche ›</button>
    </div>
  </section>`;

/* Weeks as data for the pager; the pages themselves are already in the markup. */
const WEEK_DATA = weekPages.map(w => ({ id: w.id, kw: w.kw, n: w.entries.length, diff: w.diff }));

const WEEK_SCRIPT = `<script>
(() => {
  const W = ${JSON.stringify(WEEK_DATA)};
  const HOME = ${currentIdx};
  const sec = document.querySelector(".wk-sec");
  const pager = sec.querySelector(".wk-pager");
  const pages = W.map(w => document.getElementById(w.id));
  const title = {
    kw: sec.querySelector(".wk-kw"), range: sec.querySelector(".wk-range"),
    rel: sec.querySelector(".wk-rel"), sum: sec.querySelector(".wk-sum"),
  };
  let idx = HOME;

  /* First, last, this week, and a window around the shown one (on a phone only the window
     and this week, so ‹ › stay on one line with it); a gap of one page shows the
     page instead of an ellipsis that would hide just as much as it saves. */
  function windowed() {
    const narrow = matchMedia("(max-width: 560px)").matches;
    const r = narrow ? 1 : 2;
    const keep = new Set(narrow ? [HOME] : [0, W.length - 1, HOME]);
    for (let i = idx - r; i <= idx + r; i++) if (i >= 0 && i < W.length) keep.add(i);
    const list = [...keep].sort((a, b) => a - b);
    const out = [];
    list.forEach((i, k) => {
      if (k && i - list[k - 1] === 2) out.push(i - 1);
      else if (k && i - list[k - 1] > 2) out.push(null);
      out.push(i);
    });
    return out;
  }

  function renderPager() {
    pager.innerHTML = windowed().map(i => {
      if (i === null) return '<li class="wk-gap" aria-hidden="true">…</li>';
      const w = W[i];
      const cls = ["wk-num", i === idx ? "is-sel" : "", i === HOME ? "is-home" : "", w.n ? "" : "is-zero"].join(" ").trim();
      const label = "KW " + w.kw + ", " + w.n + (w.n === 1 ? " Eintrag" : " Einträge") + (i === HOME ? ", diese Woche" : "");
      return '<li><button type="button" class="' + cls + '" data-idx="' + i + '" aria-label="' + label + '"' +
        (i === idx ? ' aria-current="page"' : "") + '><b>' + w.kw + '</b><small>' + w.n + '</small></button></li>';
    }).join("");
  }

  function show(i, { focus = false } = {}) {
    idx = Math.max(0, Math.min(W.length - 1, i));
    pages.forEach((p, k) => { p.hidden = k !== idx; });
    const p = pages[idx];
    title.kw.textContent = "KW " + p.dataset.kw;
    title.range.textContent = p.dataset.range;
    title.rel.textContent = p.dataset.rel;
    title.rel.classList.toggle("is-home", idx === HOME);
    title.sum.textContent = p.dataset.sum;
    sec.querySelectorAll('[data-step="-1"]').forEach(b => { b.disabled = idx === 0; });
    sec.querySelectorAll('[data-step="1"]').forEach(b => { b.disabled = idx === W.length - 1; });
    sec.querySelector(".wk-home").disabled = idx === HOME;
    renderPager();
    history.replaceState(null, "", idx === HOME ? location.pathname + location.search : "#" + W[idx].id);
    if (focus) pager.querySelector(".is-sel")?.focus();
  }

  sec.addEventListener("click", e => {
    const step = e.target.closest("[data-step]");
    if (step) return show(idx + Number(step.dataset.step));
    const num = e.target.closest(".wk-num");
    if (num) return show(Number(num.dataset.idx), { focus: true });
    if (e.target.closest(".wk-home")) return show(HOME);
    const f = e.target.closest(".wk-filter [data-filter]");
    if (f) return setFilter(f.dataset.filter);
    const card = e.target.closest(".wk-card");
    if (card) {
      const row = document.getElementById(card.dataset.entry);
      const det = row && row.closest("details");
      if (!row) return;
      if (det) det.open = true;
      row.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      row.classList.remove("is-flash"); void row.offsetWidth; row.classList.add("is-flash");
      row.focus({ preventScroll: true });
    }
  });

  document.addEventListener("keydown", e => {
    if (e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable) return;
    if (e.key === "ArrowLeft") { e.preventDefault(); show(idx - 1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); show(idx + 1); }
    else if (e.key === "h" || e.key === "H") show(HOME);
  });

  function setFilter(v) {
    sec.dataset.show = v;
    sec.querySelectorAll(".wk-filter [data-filter]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.filter === v)));
    try { localStorage.setItem("plan-filter", v); } catch (_) {}
  }
  try { setFilter(localStorage.getItem("plan-filter") || "alle"); } catch (_) { setFilter("alle"); }

  addEventListener("resize", renderPager);
  const fromHash = () => W.findIndex(w => "#" + w.id === location.hash);
  addEventListener("hashchange", () => { const i = fromHash(); if (i >= 0) show(i); });
  show(fromHash() >= 0 ? fromHash() : HOME);
})();
</script>`;

// ---------- the narrative blocks: process, not data ----------
const FLOW = [
  ["Kit ziehen", "<code>npm run kit &lt;artikel&gt; -- --copy</code> — Gates, Textdatei, Bildpfad, Alt-Text, erster Kommentar und Slot in einer Ausgabe. Der Text liegt danach in der Zwischenablage."],
  ["Gates lesen", "Höchstens 3.000 Zeichen, Hook höchstens 210, 3–5 Hashtags, <b>null Links im Body</b>. Ein ✗ heißt: nicht postfertig, egal wie gut der Text ist."],
  ["Freigabe holen", "Ohne ausdrückliches Ja wird nichts terminiert und nichts veröffentlicht. Kein Skript hier postet."],
  ["Vorabend 20:00 einplanen", "Post sitzt im Scheduler mit Timer auf <code>target_datetime</code>. Wer um 08:15 anfängt zu schreiben, verpasst 08:30. Geht das nicht, wird es ein <b>Fenster</b> — mit Obergrenze."],
  ["Einfügen", "Text einfügen, Bild mit Alt-Text anhängen, die Links als <b>ersten Kommentar</b> nachschieben — nie in den Body, LinkedIn drückt sonst die Reichweite."],
  ["Nachtragen und prüfen", "<code>live_url</code> und echte Uhrzeit in den Kalender, Frontmatter auf <code>posted</code>, dann <code>npm run check</code>. Läuft der sauber, stimmt der Plan wieder."],
];

const RULE = `<b>Die Regel hinter der Reihenfolge</b><br>
    <code>ready_by</code> ist der Vorabend um 20:00, <code>target_datetime</code> die Minute im Feed.
    Ein verpasstes <code>ready_by</code> ist noch kein verlorener Slot, aber die Warnung — dann wird
    <b>am selben Abend</b> entschieden: fertig machen oder bewusst schieben. Nicht am nächsten Morgen
    improvisieren.`;

/**
 * Decisions, derived from the rows themselves — a scannable checklist, NOT a second
 * copy of the blocker text. The detail lives in the row above; this section answers
 * "what needs a decision from me and by when", in one line each.
 */
const asks = [
  ...rows.filter(r => r.status === "blocked").map(r => ({
    q: Cal.plain(r.story),
    a: r.when
      ? `Slot ${dayLabel(r.when)} ${r.timeLabel} · ready_by ${Cal.plain(r.ready_by)} — Blocker bis dahin lösen oder Slot bewusst aufgeben.`
      : "Kein Termin gesetzt — erst der Blocker, dann der Slot.",
    soft: false,
  })),
  ...rows.filter(r => r.status === "posted" && r.article && Cal.isEmpty(r.live_url)).map(r => ({
    q: Cal.plain(r.story),
    a: "live_url nachtragen — ohne sie ist die Reichweite nicht messbar und später nicht prüfbar, was gelaufen ist.",
    soft: true,
  })),
];

// ---------- weeks ----------
const weeks = [...new Set(later.filter(r => r.when).map(r => isoWeek(r.when)))].sort((a, b) => a - b);
const weekSections = weeks.map(w => {
  const list = later.filter(r => r.when && isoWeek(r.when) === w);
  return section(`KW ${w}`, list, { count: `${list.length} Einträge` });
}).join("\n");
const undated = later.filter(r => !r.when);

const html = `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Redaktionsplan · Article Studio</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='10' fill='%23ff8a3d'/%3E%3Crect x='8' y='9' width='16' height='3' rx='1.5' fill='%23221200'/%3E%3Crect x='8' y='15' width='16' height='3' rx='1.5' fill='%23221200'/%3E%3Crect x='8' y='21' width='10' height='3' rx='1.5' fill='%23221200'/%3E%3C/svg%3E" />
<!-- styles.css first: plan.css inherits its tokens and overrides only the shell's overflow lock -->
<link rel="stylesheet" href="styles.css" />
<link rel="stylesheet" href="plan.css" />
</head>
<body>

<header class="plan-top">
  <div class="brand">
    <div class="dot"></div>
    <div>Redaktionsplan <small>· Abfahrtsplan</small></div>
  </div>
  <div class="spacer"></div>
  <span class="plan-stamp">Stand ${esc(`${DAYS[now.getDay()]} ${now.getDate()}. ${MONTHS[now.getMonth()]} ${now.getFullYear()}, ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`)} · Europe/Berlin</span>
  <a class="plan-back" href="/">← Studio</a>
</header>

<div class="plan">
${next ? `  <section class="next">
    <div class="next-label">Nächste Abfahrt</div>
    <div class="next-row">
      <div class="next-time">${esc(next.timeLabel)}</div>
      <div>
        <div class="next-title">${inline(next.story)}</div>
        <div class="next-meta">${esc(next.channel)} · ${esc(dayLabel(next.when))} · Status ${esc(next.status)}</div>
      </div>
    </div>
    ${next.article ? `<p class="next-note">Alles für die Veröffentlichung in einem Befehl — der Text landet direkt in der Zwischenablage:</p>
    <code class="next-cmd">npm run kit ${esc(next.article)} -- --copy</code>` : ""}
  </section>` : ""}

${weekBoard}

${section("Heute", openToday)}
${section("Nach Priorität", ranked, { count: "Score = 45 % Wichtigkeit + 30 % Aktualität + 25 % Timing" })}
${late.length ? `  <p class="plan-hidden">${late.length} überfällige ${late.length === 1 ? "Eintrag ist" : "Einträge sind"} ausgeblendet. Im Kalender auf <code>skipped</code> setzen, dann verschwinden sie ganz.</p>` : ""}

${asks.length ? `  <section class="sec">
    <div class="sec-head">
      <h2 class="sec-title">Wartet auf dich</h2>
      <span class="sec-count">${asks.length} ${asks.length === 1 ? "Entscheidung" : "Entscheidungen"}</span>
    </div>
${asks.map(a => `    <div class="ask${a.soft ? " soft" : ""}">
      <h3>${esc(a.q)}</h3>
      <p>${esc(a.a)}</p>
    </div>`).join("\n")}
  </section>` : ""}

  <section class="sec">
    <div class="sec-head">
      <h2 class="sec-title">Ablauf pro Post</h2>
      <span class="sec-count">dieselbe Reihenfolge, jedes Mal</span>
    </div>
    <ol class="flow">
${FLOW.map(([h, p]) => `      <li><h3>${h}</h3><p>${p}</p></li>`).join("\n")}
    </ol>
    <div class="rule">${RULE}</div>
  </section>

${section("Draußen", closed, { cls: "done", count: `${closed.length} erledigt` })}

  <p class="plan-foot">
    Generiert aus docs/editorial-calendar.md · <b>Nicht von Hand bearbeiten</b> — <code>npm run plan</code> überschreibt diese Datei ·
    Stand prüfen mit <code>npm run check</code> · Nichts hier veröffentlicht etwas
  </p>
</div>
${WEEK_SCRIPT}
</body>
</html>
`;

fs.writeFileSync(OUT, html);
console.log(`✓ ${OUT}`);
console.log(`  ${rows.length} Zeilen · ${late.length} verspätet · ${openToday.length} heute · ${later.length} später · ${closed.length} draußen`);
if (next) console.log(`  nächste Abfahrt: ${next.timeLabel} — ${Cal.plain(next.story)}`);
if (process.argv.includes("--open")) execFileSync("open", [OUT]);
