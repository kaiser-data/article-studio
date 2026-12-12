#!/usr/bin/env node
/**
 * Everything needed to publish one post, in one place, in posting order.
 *
 *   node scripts/publish-kit.js articles/<slug>/article.md [--copy] [--sheet]
 *
 * --sheet writes exports/sheets/<slug>.html: a copy sheet with one copy button per
 * composer field (text, first comment, alt texts, hashtags) and the images.
 *
 * --copy puts the post text on the clipboard (macOS pbcopy), so the paste is the
 * next thing that happens instead of a detour through the exports folder.
 *
 * It prints. It never posts, never schedules, never touches the calendar.
 */
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const FM = require("../shared/frontmatter.js");
const { gate } = require("./lib/post-gates.js");

const CALENDAR = "docs/editorial-calendar.md";
/** Comment blocks worth surfacing, by the marker their first line carries. */
const NOTE_MARKERS = [
  { match: /ERSTER KOMMENTAR|FIRST COMMENT/i, title: "Erster Kommentar" },
  { match: /^\s*BILD|ALT-TEXT|ALT TEXT/i, title: "Bild und Alt-Text" },
  { match: /PUBLISH AT/i, title: "Geplante Zeit" },
];

const file = process.argv[2];
const doCopy = process.argv.includes("--copy");
if (!file) {
  console.error("usage: node scripts/publish-kit.js articles/<slug>/article.md [--copy]");
  process.exit(2);
}
if (!fs.existsSync(file)) {
  console.error(`Datei nicht gefunden: ${file}`);
  process.exit(2);
}

const raw = fs.readFileSync(file, "utf8");
const article = FM.parseFrontmatter(raw, path.basename(file, ".md"));
if (!article.platform) article.platform = "linkedin";

const { checks, text, links, passed } = gate(article);
const rule = "─".repeat(64);

console.log(`\n${article.title}`);
console.log(`${rule}\n`);

// ---- 1. Gates ------------------------------------------------------------
console.log("1 · GATES");
for (const { label, value, ok } of checks) {
  console.log(`    ${ok ? "✓" : "✗"} ${label.padEnd(16)} ${value}`);
}
if (!passed) console.log("\n    ⚠ Nicht postfertig — erst die ✗-Zeilen lösen.");

// ---- 2. The text ---------------------------------------------------------
fs.mkdirSync("exports", { recursive: true });
// Named after the format it actually holds — a WhatsApp message in a .linkedin.txt is
// how the wrong text gets pasted into the wrong box.
const fmt = require("../shared/platform.js").formatFor(article);
const out = path.join("exports", `${path.basename(path.dirname(file))}.${fmt}.txt`);
fs.writeFileSync(out, text);

console.log(`\n2 · TEXT`);
console.log(`    ${out}`);
if (doCopy) {
  try {
    execFileSync("pbcopy", { input: text });
    console.log("    ✓ in der Zwischenablage — direkt einfügen");
  } catch (err) {
    console.log(`    ! Zwischenablage nicht erreichbar (${err.message}) — Datei oben benutzen`);
  }
} else {
  console.log("    (--copy legt den Text direkt in die Zwischenablage)");
}

// ---- 3. Assets ----------------------------------------------------------
const dir = path.dirname(file);
const images = (article.images || []).map(im => im.path || im.name || im);
console.log(`\n3 · BILD`);
if (!images.length) {
  console.log("    keins — text-only");
} else {
  for (const rel of images) {
    const abs = path.resolve(dir, rel);
    console.log(`    ${fs.existsSync(abs) ? "✓" : "✗ FEHLT"} ${abs}`);
  }
}

// ---- 4. First comment ---------------------------------------------------
// WhatsApp has no first comment — printing the section there is what teaches the
// mistake of moving a link out of a message that has nowhere else to put it.
if (fmt === "whatsapp") {
  console.log(`\n4 · LINKS`);
  console.log("    bleiben im Text — WhatsApp hat keinen ersten Kommentar");
} else {
  console.log(`\n4 · ERSTER KOMMENTAR`);
  if (!links.length) {
    console.log("    keine Links im Body gefunden — Kommentar-Notiz unten prüfen");
  } else {
    console.log("    Diese Links gehören NICHT in den Body:");
    for (const l of links) console.log(`    · ${l.text} → ${l.url}`);
  }
}

// ---- 5. Notes the draft carries ----------------------------------------
const comments = [...raw.matchAll(/<!--([\s\S]*?)-->/g)].map(m => m[1].trim());
// Ein Marker kann mehrfach vorkommen — zwei Bilder heissen zwei ALT-TEXT-Notizen.
// `find` hat die zweite verschluckt, und genau die faellt beim Hochladen auf.
const notes = NOTE_MARKERS.flatMap(marker =>
  comments
    .filter(c => marker.match.test(c.split("\n")[0]))
    .map(body => ({ title: marker.title, body })));

if (notes.length) {
  console.log(`\n5 · NOTIZEN IM ENTWURF`);
  for (const { title, body } of notes) {
    console.log(`\n    ${title}`);
    for (const line of body.split("\n")) console.log(`      ${line.trim()}`);
  }
}

// ---- 5b. Copy sheet (--sheet) -------------------------------------------
// One HTML page with a copy button per composer field; tyat's plan page links to it.
if (process.argv.includes("--sheet")) {
  const { writeSheet } = require("./lib/copy-sheet.js");
  const slug = path.relative("articles", path.dirname(file)).split(path.sep).filter(p => p && p !== "..").join("--");
  const sheet = writeSheet({ file, article, text, links, notes, checks, fmt,
    out: path.join("exports", "sheets", `${slug || "post"}.html`) });
  console.log(`\nSHEET ${path.resolve(sheet)}`);
}

// ---- 6. What the calendar says -----------------------------------------
const row = fs.existsSync(CALENDAR)
  ? fs.readFileSync(CALENDAR, "utf8").split("\n").find(l => l.includes(file))
  : null;
if (row) {
  const cells = row.replace(/^\||\|$/g, "").split("|").map(c => c.trim());
  console.log(`\n6 · KALENDER`);
  console.log(`    Slot    ${cells[4]}`);
  console.log(`    Status  ${cells[6]}`);
}

// ---- 7. After ----------------------------------------------------------
console.log(`\n7 · NACH DEM POSTEN`);
console.log("    · live_url und echte Uhrzeit in docs/editorial-calendar.md");
console.log("    · Frontmatter status: posted");
console.log("    · erste Stunde auf Kommentare antworten");
console.log("    · node scripts/check-calendar.js — muss danach sauber sein");

console.log(`\n${rule}`);
console.log(passed
  ? "Postfertig. Es fehlt nur die Freigabe — dieses Skript postet nichts.\n"
  : "NICHT postfertig, siehe Gates.\n");

process.exit(passed ? 0 : 1);
