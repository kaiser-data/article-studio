/* Unicode alphabet tables. Guards the hole substitutions that break naive
   codepoint-offset implementations, and asserts no output is ever an
   unassigned codepoint (which renders as a tofu box on LinkedIn).
   Run: node test/unicode.test.js */
const assert = require("assert");
const U = require("../shared/unicode.js");

let passed = 0;
function check(name, fn) { fn(); passed++; console.log("  ✓ " + name); }

console.log("unicode alphabets:");

const ALPHA = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

check("existing export behaviour is unchanged (sans-bold / sans-italic)", () => {
  assert.strictEqual(U.toStyle("bold", "bold"), "\u{1D5EF}\u{1D5FC}\u{1D5F9}\u{1D5F1}");
  assert.strictEqual(U.toStyle("A", "bold"), "\u{1D5D4}");
  assert.strictEqual(U.toStyle("0", "bold"), "\u{1D7EC}");
  assert.strictEqual(U.toStyle("Hi", "italic"), "\u{1D60F}\u{1D62A}");
});

check("no style ever emits an unassigned codepoint", () => {
  for (const key of U.STYLE_KEYS) {
    const out = U.toStyle(ALPHA + "0123456789", key);
    assert.ok(!/\p{Cn}/u.test(out), `style "${key}" emitted an unassigned codepoint: ${out}`);
  }
});

check("hole substitutions resolve to Letterlike Symbols", () => {
  assert.strictEqual(U.toStyle("h", "serifitalic"), "ℎ");
  assert.strictEqual(U.toStyle("B", "script"), "ℬ");
  assert.strictEqual(U.toStyle("g", "script"), "ℊ");
  assert.strictEqual(U.toStyle("H", "fraktur"), "ℌ");
  assert.strictEqual(U.toStyle("R", "double"), "ℝ");
});

check("small caps covers a-z, falling back to plain x", () => {
  const out = U.toStyle("abcdefghijklmnopqrstuvwxyz", "smallcaps");
  assert.strictEqual(out, "ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘꞯʀꜱᴛᴜᴠᴡxʏᴢ");
  assert.ok(out.includes("x"), "x has no small-cap form and must pass through");
});

check("circled digits handle zero out of sequence", () => {
  assert.strictEqual(U.toStyle("0", "circled"), "⓪");
  assert.strictEqual(U.toStyle("1", "circled"), "①");
  assert.strictEqual(U.toStyle("9", "circled"), "⑨");
});

check("squared is uppercase-only and folds lowercase up", () => {
  assert.strictEqual(U.toStyle("a", "squared"), U.toStyle("A", "squared"));
});

check("styles without digit forms leave digits plain", () => {
  assert.strictEqual(U.toStyle("2026", "script"), "2026");
  assert.strictEqual(U.toStyle("2026", "italic"), "2026");
});

check("non-alphanumerics pass through untouched", () => {
  assert.strictEqual(U.toStyle("a-b, c!", "bold"), "\u{1D5EE}-\u{1D5EF}, \u{1D5F0}!");
});

check("combining styles append the mark after each character", () => {
  assert.strictEqual(U.toStyle("ab", "strike"), "a̶b̶");
  assert.strictEqual(U.toStyle("ab", "under"), "a̲b̲");
});

check("fromStyle inverts every alphabet back to ASCII", () => {
  for (const key of U.STYLE_KEYS) {
    if (key === "squared" || key === "smallcaps") continue;   // lossy on case
    assert.strictEqual(U.fromStyle(U.toStyle(ALPHA, key)), ALPHA, `round-trip failed for "${key}"`);
  }
});

check("fromStyle strips combining marks", () => {
  assert.strictEqual(U.fromStyle(U.toStyle("hello", "strike")), "hello");
});

check("fromStyle leaves plain text alone", () => {
  assert.strictEqual(U.fromStyle("already plain, 2026!"), "already plain, 2026!");
});

check("STYLES metadata declares cost and accessibility for every key", () => {
  for (const key of U.STYLE_KEYS) {
    const m = U.STYLES[key];
    assert.ok(m, `missing metadata for "${key}"`);
    assert.ok(typeof m.label === "string" && m.label.length, `"${key}" needs a label`);
    assert.ok(m.cost === 1 || m.cost === 2, `"${key}" cost must be 1 or 2, got ${m.cost}`);
    assert.strictEqual(typeof m.safe, "boolean", `"${key}" needs a safe flag`);
  }
});

check("declared cost matches measured UTF-16 cost", () => {
  for (const key of U.STYLE_KEYS) {
    assert.strictEqual(U.toStyle("a", key).length, U.STYLES[key].cost,
      `"${key}" declares cost ${U.STYLES[key].cost} but measured ${U.toStyle("a", key).length}`);
  }
});

console.log("\nnormalizeToMarkdown:");

check("sans-bold run becomes **bold**", () => {
  assert.strictEqual(U.normalizeToMarkdown(U.toStyle("We built", "bold")), "**We built**");
});

check("sans-italic run becomes *italic*", () => {
  assert.strictEqual(U.normalizeToMarkdown(U.toStyle("quietly", "italic")), "*quietly*");
});

check("exotic alphabets become directives", () => {
  assert.strictEqual(U.normalizeToMarkdown(U.toStyle("Cognost", "script")), ":script[Cognost]");
  assert.strictEqual(U.normalizeToMarkdown(U.toStyle("code", "mono")), ":mono[code]");
});

check("plain text is returned untouched", () => {
  assert.strictEqual(U.normalizeToMarkdown("nothing to do here"), "nothing to do here");
});

check("mixed plain and styled text keeps the plain parts", () => {
  const input = "We " + U.toStyle("built", "bold") + " a brain";
  assert.strictEqual(U.normalizeToMarkdown(input), "We **built** a brain");
});

check("adjacent runs of different styles stay separate", () => {
  const input = U.toStyle("big", "bold") + " " + U.toStyle("idea", "italic");
  assert.strictEqual(U.normalizeToMarkdown(input), "**big** *idea*");
});

check("spaces inside a single styled run stay inside it", () => {
  assert.strictEqual(U.normalizeToMarkdown(U.toStyle("two words", "bold")), "**two words**");
});

check("combining strikethrough becomes a directive", () => {
  assert.strictEqual(U.normalizeToMarkdown(U.toStyle("gone", "strike")), ":strike[gone]");
});

check("normalizing is idempotent", () => {
  const once = U.normalizeToMarkdown(U.toStyle("We built", "bold"));
  assert.strictEqual(U.normalizeToMarkdown(once), once);
});

console.log(`\n${passed} checks passed.\n`);
