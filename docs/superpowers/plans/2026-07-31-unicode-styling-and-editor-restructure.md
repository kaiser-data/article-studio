# Unicode Styling + Editor Shell Restructure — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give Article Studio a full Unicode styling vocabulary that pastes into LinkedIn in one shot with correct presentation, while the draft on disk stays clean Markdown that an LLM can read and correct — and rebuild the editor shell so the app stops feeling cramped and clumsy.

**Architecture:** Markdown remains the single source of truth. Styling is expressed as inline directives (`:script[text]`) alongside native `**bold**` / `*italic*`, and is resolved to Unicode glyphs **only at export**. A new `shared/unicode.js` owns the alphabet tables (with the hole substitutions that break naive implementations), and a new `shared/platform.js` owns the Markdown→platform transforms — moved out of `app/export.js` so the browser, the CLI measuring script, and the tests all run identical code. A reverse normalizer converts pasted styled glyphs back to Markdown, closing the loop in both directions.

**Tech Stack:** Vanilla ES2015+, no build step, no dependencies. UMD wrapper (same pattern as `shared/frontmatter.js`) so `shared/*.js` load via `<script>` in the browser and `require()` in Node. Tests are plain `node:assert` scripts.

## Global Constraints

- **No build step, no dependencies.** Plain classic `<script>` tags in `index.html`, one shared global scope. Load order matters and `app/main.js` MUST stay last.
- **Markdown is the source of truth.** No styled glyph may ever be written into `a.body` by a toolbar action. Glyphs are produced at export only. This is what keeps agents able to read and correct drafts.
- **LinkedIn's limit is 3000 UTF-16 code units**, not characters. All budget arithmetic uses `.length` on the **exported** string, never the raw Markdown.
- **`shared/*.js` must stay Node-requireable** — use the UMD wrapper from `shared/frontmatter.js` verbatim. `server.js` and `scripts/measure-post.js` require them.
- **Inspector panels re-render wholesale.** `renderInspector()` replaces `#inspBody.innerHTML`, so handlers are re-bound every render and in-progress form state must be mirrored into a global (see `skillDraft`).
- **`articles/` is app-constrained and gitignored, with no backups.** Probe with throwaway articles only; a bad write is unrecoverable.
- **Existing drafts must not change meaning.** `**bold**` stays sans-bold, `*italic*` stays sans-italic, and `` `code` `` stays plain-with-backticks-stripped. Monospace is opt-in via `:mono[…]` only.
- Verify loop: server runs on `:8765`; reload in browser, check `list_console_messages`, run `npm test`.

---

## Why this design (read before Task 1)

The brief was: *paste in one shot into LinkedIn with correct presentation, and an LLM can read it and make corrections.* Those two requirements together rule out writing glyphs into the draft:

| | Glyphs in draft | Glyphs at export (chosen) |
|---|---|---|
| One-shot paste | ✅ | ✅ |
| Agent can find/edit "built" | ❌ `𝗯𝘂𝗶𝗹𝘁` doesn't match | ✅ |
| Medium/plain export | ❌ inherits glyphs | ✅ clean Markdown |
| Word count, search | ❌ degraded | ✅ |

The writer never loses sight of the result because the publish rail already renders the exported text live, side by side. That existing two-column model is what makes a source/output split cost nothing.

### Correction to earlier guidance

During scoping it was stated that every styled character costs 2 UTF-16 units. **That is only true of the mathematical alphabets.** Verified against live Unicode data:

| Style | Example | UTF-16 units/char |
|---|---|---|
| bold, italic, script, fraktur, double-struck, mono, serif | `𝗮` | **2** |
| small caps, circled, fullwidth | `ᴀ` `ⓐ` `ａ` | **1** |
| squared | `🄰` | **2** |
| strikethrough / underline (combining) | `a̶` | **2** (base + mark) |

So small caps and circled are *free* relative to plain text. This matters for headings under a tight budget and the plan surfaces it in the UI (Task 7, Step 6).

### Verified hole tables

Naive `codepoint + offset` produces unassigned codepoints (tofu boxes) in five alphabets. Confirmed empirically with `/\p{Cn}/u` against Node's ICU:

| Alphabet | Missing letters | Substitute block |
|---|---|---|
| serif italic | `h` | U+210E |
| script | `B E F H I L M R` / `e g o` | Letterlike Symbols |
| fraktur | `C H I R Z` | Letterlike Symbols |
| double-struck | `C H N P Q R Z` | Letterlike Symbols |
| small caps | `x` (no small-cap form exists) | falls back to plain `x` |

Every substitute was verified assigned. Task 1 encodes these and adds a property test that fails on *any* unassigned output, so a future table edit cannot silently reintroduce tofu.

### Known LinkedIn caveats (document, do not "fix")

- Styled words are **not indexed by LinkedIn search**, and a styled `#hashtag` stops functioning as a hashtag. Keep hashtags and searchable keywords plain.
- Screen readers skip or spell out mathematical alphabets. The toolbar surfaces this (Task 7, Step 6) rather than hiding it.
- `@mentions` must be typed into LinkedIn's composer; pasted text never binds them. Already documented in `HANDOFF-articles.md`.
- Squared/negative-squared glyphs (U+1F130+) render emoji-styled on some clients — inconsistent by nature, flagged in the picker.

---

## File Structure

**Created:**

| File | Responsibility |
|---|---|
| `shared/unicode.js` | Alphabet tables, hole maps, `toStyle()`, `fromStyle()`, `normalizeToMarkdown()`, `STYLES` metadata. No Markdown knowledge. |
| `shared/platform.js` | `stripComments()`, `toLinkedIn()`, `toPlain()`, `platformReady()`, `measure()`. Owns the directive parser. Requires `shared/unicode.js`. |
| `test/unicode.test.js` | Alphabet coverage, hole substitution, no-tofu property test, round-trip. |
| `test/platform.test.js` | Directive parsing, export transforms, UTF-16 measurement, normalizer. |
| `app/toolbar.js` | Format toolbar: selection wrapping, alphabet picker, glyph palette. Loaded between `render.js` and `agents.js`. |

**Modified:**

| File | Change |
|---|---|
| `app/export.js:236-304` | Delete `toUnicode`/`stripComments`/`toLinkedIn`/`toPlain`/`platformReady`; delegate to `Platform.*`. |
| `app/export.js:5-48` | Delete dead `mdToHtml()` (HANDOFF.md backlog #3). |
| `app/export.js:327-342` | Delete dead `applyPlatformReadyToDraft()` (HANDOFF.md backlog #3). |
| `app/render.js:94-116` | `updateCounter()` measures exported text; fixes the `210/210` hook bug. |
| `app/render.js:141` | Checklist `len` gate measures exported text (HANDOFF-articles.md backlog #1). |
| `index.html:50-96` | Editor shell: merged header band, column head bars, toolbar mount. |
| `index.html:193-202` | Add `shared/unicode.js`, `shared/platform.js`, `app/toolbar.js` in correct order. |
| `styles.css` | Type scale, icon sizing, focus-visible, header band, rail de-boxing, sidebar chips. |
| `scripts/measure-post.js` | Require `shared/platform.js` instead of its private `toLinkedIn` copy. |
| `package.json:9` | Test script runs all three test files. |

---

# PHASE 1 — Unicode engine

*Ships independently. After Phase 1 the export is richer and the counters are correct, with no visual change.*

---

### Task 1: Unicode alphabet tables and conversion

**Files:**
- Create: `shared/unicode.js`
- Create: `test/unicode.test.js`
- Modify: `package.json:9`

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `Unicode.STYLES` — `{ [key]: { label, cost, safe } }` where `cost` is UTF-16 units per character (1 or 2) and `safe` is `true` for screen-reader-tolerable styles.
  - `Unicode.toStyle(str, styleKey) -> string`
  - `Unicode.fromStyle(str) -> string` (any styled glyph → plain ASCII)
  - `Unicode.STYLE_KEYS` — array of keys in picker display order.

- [ ] **Step 1: Write the failing test**

Create `test/unicode.test.js`:

```js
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

console.log(`\n${passed} checks passed.\n`);
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node test/unicode.test.js`
Expected: FAIL — `Cannot find module '../shared/unicode.js'`

- [ ] **Step 3: Write the implementation**

Create `shared/unicode.js`:

```js
/* ============================================================
   Article Studio — Unicode style alphabets (single source of truth)
   Used by BOTH the browser app (via <script>) and Node (via require).

   These glyphs exist so formatting survives on platforms that strip
   Markdown — LinkedIn above all. They are produced at EXPORT time only:
   the draft on disk stays plain Markdown so agents can still read and
   correct it.

   The hole maps below are not optional. Five of these alphabets have
   unassigned codepoints inside their range (Unicode scattered the
   missing letters into the Letterlike Symbols block), and a naive
   base+offset conversion emits tofu boxes for them.
   ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;   // Node
  else root.Unicode = api;                                                  // browser -> window.Unicode
})(typeof self !== "undefined" ? self : this, function () {

  // base: [uppercaseStart, lowercaseStart, digitStart | null]
  // holes: characters whose arithmetic slot is unassigned -> explicit codepoint
  const ALPHABETS = {
    bold:        { label: "Bold",           safe: true,  base: [0x1D5D4, 0x1D5EE, 0x1D7EC], holes: {} },
    italic:      { label: "Italic",         safe: true,  base: [0x1D608, 0x1D622, null],    holes: {} },
    bolditalic:  { label: "Bold italic",    safe: true,  base: [0x1D63C, 0x1D656, null],    holes: {} },
    sans:        { label: "Sans",           safe: true,  base: [0x1D5A0, 0x1D5BA, 0x1D7E2], holes: {} },
    serif:       { label: "Serif bold",     safe: true,  base: [0x1D400, 0x1D41A, 0x1D7CE], holes: {} },
    serifitalic: { label: "Serif italic",   safe: true,  base: [0x1D434, 0x1D44E, null],
                   holes: { h: 0x210E } },
    script:      { label: "Script",         safe: false, base: [0x1D49C, 0x1D4B6, null],
                   holes: { B: 0x212C, E: 0x2130, F: 0x2131, H: 0x210B, I: 0x2110, L: 0x2112,
                            M: 0x2133, R: 0x211B, e: 0x212F, g: 0x210A, o: 0x2134 } },
    scriptbold:  { label: "Script bold",    safe: false, base: [0x1D4D0, 0x1D4EA, null],    holes: {} },
    fraktur:     { label: "Fraktur",        safe: false, base: [0x1D504, 0x1D51E, null],
                   holes: { C: 0x212D, H: 0x210C, I: 0x2111, R: 0x211C, Z: 0x2128 } },
    frakturbold: { label: "Fraktur bold",   safe: false, base: [0x1D56C, 0x1D586, null],    holes: {} },
    double:      { label: "Double-struck",  safe: false, base: [0x1D538, 0x1D552, 0x1D7D8],
                   holes: { C: 0x2102, H: 0x210D, N: 0x2115, P: 0x2119, Q: 0x211A,
                            R: 0x211D, Z: 0x2124 } },
    mono:        { label: "Monospace",      safe: true,  base: [0x1D670, 0x1D68A, 0x1D7F6], holes: {} },
    fullwidth:   { label: "Fullwidth",      safe: true,  base: [0xFF21,  0xFF41,  0xFF10],  holes: {} }
  };

  // Small caps has no arithmetic base — the forms are scattered across three
  // blocks. There is no small-capital X in Unicode; it falls back to plain x.
  const SMALLCAPS = {
    a: 0x1D00, b: 0x0299, c: 0x1D04, d: 0x1D05, e: 0x1D07, f: 0xA730, g: 0x0262,
    h: 0x029C, i: 0x026A, j: 0x1D0A, k: 0x1D0B, l: 0x029F, m: 0x1D0D, n: 0x0274,
    o: 0x1D0F, p: 0x1D18, q: 0xA7AF, r: 0x0280, s: 0xA731, t: 0x1D1B, u: 0x1D1C,
    v: 0x1D20, w: 0x1D21,            y: 0x028F, z: 0x1D22
  };

  const COMBINING = { strike: 0x0336, under: 0x0332 };

  const A = 65, Z = 90, a = 97, z = 122, ZERO = 48, NINE = 57;

  function mapChar(ch, key) {
    const cp = ch.codePointAt(0);

    if (key === "smallcaps") {
      const lower = ch.toLowerCase();
      const hit = SMALLCAPS[lower];
      return hit ? String.fromCodePoint(hit) : ch;
    }
    if (key === "circled") {
      if (cp >= A && cp <= Z) return String.fromCodePoint(0x24B6 + (cp - A));
      if (cp >= a && cp <= z) return String.fromCodePoint(0x24D0 + (cp - a));
      if (cp === ZERO) return String.fromCodePoint(0x24EA);            // zero sits apart
      if (cp > ZERO && cp <= NINE) return String.fromCodePoint(0x2460 + (cp - ZERO - 1));
      return ch;
    }
    if (key === "squared") {                                            // uppercase-only block
      const up = ch.toUpperCase().codePointAt(0);
      if (up >= A && up <= Z) return String.fromCodePoint(0x1F130 + (up - A));
      return ch;
    }
    if (COMBINING[key]) {
      return /\s/.test(ch) ? ch : ch + String.fromCodePoint(COMBINING[key]);
    }

    const def = ALPHABETS[key];
    if (!def) return ch;
    if (Object.prototype.hasOwnProperty.call(def.holes, ch)) {
      return String.fromCodePoint(def.holes[ch]);
    }
    const [upper, lower, digit] = def.base;
    if (cp >= A && cp <= Z) return String.fromCodePoint(upper + (cp - A));
    if (cp >= a && cp <= z) return String.fromCodePoint(lower + (cp - a));
    if (digit && cp >= ZERO && cp <= NINE) return String.fromCodePoint(digit + (cp - ZERO));
    return ch;
  }

  function toStyle(str, key) {
    if (!str || !key) return str || "";
    return [...String(str)].map(ch => mapChar(ch, key)).join("");
  }

  const STYLE_KEYS = Object.keys(ALPHABETS)
    .concat(["smallcaps", "circled", "squared"])
    .concat(Object.keys(COMBINING));

  // Reverse lookup, built once from the forward tables so it can never drift.
  const REVERSE = (() => {
    const m = new Map();
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    for (const key of STYLE_KEYS) {
      if (COMBINING[key]) continue;
      for (const ch of chars) {
        const styled = mapChar(ch, key);
        if (styled !== ch && !m.has(styled)) m.set(styled, ch);
      }
    }
    return m;
  })();

  const COMBINING_RE = new RegExp(
    "[" + Object.values(COMBINING).map(cp => "\\u" + cp.toString(16).padStart(4, "0")).join("") + "]",
    "g"
  );

  function fromStyle(str) {
    if (!str) return "";
    return [...String(str).replace(COMBINING_RE, "")]
      .map(ch => REVERSE.get(ch) || ch)
      .join("");
  }

  // Metadata for the toolbar: display label, UTF-16 cost per character, and
  // whether screen readers cope with it. Cost is measured, not asserted.
  const STYLES = {};
  for (const key of STYLE_KEYS) {
    const def = ALPHABETS[key];
    STYLES[key] = {
      label: def ? def.label
        : key === "smallcaps" ? "Small caps"
        : key === "circled"   ? "Circled"
        : key === "squared"   ? "Squared"
        : key === "strike"    ? "Strikethrough"
        : "Underline",
      cost: toStyle("a", key).length,
      safe: def ? def.safe : (key === "smallcaps" || key === "circled" || COMBINING[key] ? true : false)
    };
  }

  return { STYLES, STYLE_KEYS, toStyle, fromStyle };
});
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node test/unicode.test.js`
Expected: PASS — `14 checks passed.` (verified against this exact implementation)

If the no-tofu test fails, a base offset or hole map is wrong — print the offending style's output and compare against the block chart; do not weaken the test.

- [ ] **Step 5: Wire into `npm test`**

Modify `package.json:9`:

```json
    "test": "node test/frontmatter.test.js && node test/unicode.test.js && node test/platform.test.js"
```

`test/platform.test.js` does not exist yet, so `npm test` will fail at the third file until Task 3. That is expected and intentional — it keeps the gap visible.

- [ ] **Step 6: Commit**

```bash
git add shared/unicode.js test/unicode.test.js package.json
git commit -m "feat: Unicode style alphabets with verified hole substitutions"
```

---

### Task 2: Reverse normalizer — styled text back to Markdown

Closes the loop: paste styled text in from anywhere (LinkedIn, a colleague, an old post) and the draft becomes clean Markdown again, so agents can read it.

**Files:**
- Modify: `shared/unicode.js` (append `normalizeToMarkdown`)
- Modify: `test/unicode.test.js` (append checks)

**Interfaces:**
- Consumes: `Unicode.fromStyle`, `Unicode.STYLE_KEYS`, `Unicode.toStyle` from Task 1.
- Produces: `Unicode.normalizeToMarkdown(str) -> string` — detects runs of styled glyphs and re-wraps them in the matching Markdown/directive syntax.

- [ ] **Step 1: Write the failing test**

Append to `test/unicode.test.js`, immediately before the final `console.log`:

```js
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node test/unicode.test.js`
Expected: FAIL — `TypeError: U.normalizeToMarkdown is not a function`

- [ ] **Step 3: Write the implementation**

In `shared/unicode.js`, add this above the final `return` statement:

```js
  // Which Markdown syntax each style round-trips to. Anything not listed here
  // uses the generic :key[…] directive.
  const NATIVE_SYNTAX = { bold: "**", italic: "*" };

  // Map every styled glyph to the style that produced it, so a pasted run can
  // be identified. First writer wins, matching STYLE_KEYS order.
  const GLYPH_STYLE = (() => {
    const m = new Map();
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    for (const key of STYLE_KEYS) {
      if (COMBINING[key]) continue;
      for (const ch of chars) {
        const styled = mapChar(ch, key);
        if (styled !== ch && !m.has(styled)) m.set(styled, key);
      }
    }
    return m;
  })();

  function wrap(text, key) {
    const native = NATIVE_SYNTAX[key];
    return native ? native + text + native : ":" + key + "[" + text + "]";
  }

  /* Convert pasted styled text back into Markdown, so the draft stays
     agent-readable. Runs of one style collapse into one wrapper; interior
     spaces are kept inside the run, trailing spaces are not. */
  function normalizeToMarkdown(str) {
    if (!str) return "";
    const chars = [...String(str)];
    let out = "", runKey = null, runText = "";

    const flush = () => {
      if (runKey === null) { out += runText; }
      else {
        const trail = runText.match(/\s+$/);
        const core = trail ? runText.slice(0, -trail[0].length) : runText;
        out += (core ? wrap(core, runKey) : "") + (trail ? trail[0] : "");
      }
      runKey = null; runText = "";
    };

    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      const next = chars[i + 1];
      const combiningKey = next && next.codePointAt(0) === COMBINING.strike ? "strike"
        : next && next.codePointAt(0) === COMBINING.under ? "under" : null;

      let key = combiningKey || GLYPH_STYLE.get(ch) || null;
      let plain = combiningKey ? ch : (GLYPH_STYLE.has(ch) ? fromStyle(ch) : ch);
      if (combiningKey) i++;                                   // consume the mark

      // Whitespace extends the current run rather than breaking it.
      if (key === null && runKey !== null && /\s/.test(ch)) { runText += ch; continue; }
      if (key !== runKey) flush();
      runKey = key; runText += plain;
    }
    flush();
    return out;
  }
```

Then extend the final return:

```js
  return { STYLES, STYLE_KEYS, toStyle, fromStyle, normalizeToMarkdown };
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node test/unicode.test.js`
Expected: PASS — `23 checks passed.` (verified against this exact implementation)

- [ ] **Step 5: Commit**

```bash
git add shared/unicode.js test/unicode.test.js
git commit -m "feat: normalize pasted Unicode styling back to Markdown"
```

---

### Task 3: Extract platform transforms into `shared/platform.js`

Kills the duplicated `toLinkedIn` between `app/export.js` and `scripts/measure-post.js` (`HANDOFF-articles.md` backlog #1), adds the `:style[…]` directive, and makes the measured text provably identical to the pasted text.

**Files:**
- Create: `shared/platform.js`
- Create: `test/platform.test.js`
- Modify: `app/export.js:236-304` (delete and delegate), `app/export.js:5-48`, `app/export.js:327-342`
- Modify: `scripts/measure-post.js`
- Modify: `index.html:193`

**Interfaces:**
- Consumes: `Unicode.toStyle`, `Unicode.STYLES`, `Unicode.STYLE_KEYS` (Task 1).
- Produces:
  - `Platform.stripComments(md) -> string`
  - `Platform.toLinkedIn(md) -> { text, links }`
  - `Platform.toPlain(md) -> string`
  - `Platform.platformReady(article, fmt) -> { format, label, text, links, hint }`
  - `Platform.measure(article, fmt) -> { chars, words, limit, hook, hookLimit, over, warn }`

- [ ] **Step 1: Write the failing test**

Create `test/platform.test.js`:

```js
/* Platform export transforms. The rule these guard: what measure() counts
   MUST be byte-identical to what platformReady() hands you to paste.
   Run: node test/platform.test.js */
const assert = require("assert");
const P = require("../shared/platform.js");
const U = require("../shared/unicode.js");

let passed = 0;
function check(name, fn) { fn(); passed++; console.log("  ✓ " + name); }

console.log("platform transforms:");

check("existing behaviour: ** becomes sans-bold", () => {
  assert.strictEqual(P.toLinkedIn("**We built**").text, U.toStyle("We built", "bold"));
});

check("existing behaviour: * becomes sans-italic", () => {
  assert.strictEqual(P.toLinkedIn("*quietly*").text, U.toStyle("quietly", "italic"));
});

check("existing behaviour: headings become a bold line", () => {
  assert.strictEqual(P.toLinkedIn("## The problem").text, U.toStyle("The problem", "bold"));
});

check("existing behaviour: backticks are stripped, not restyled", () => {
  assert.strictEqual(P.toLinkedIn("`cognost`").text, "cognost");
});

check("existing behaviour: HTML comments never reach the output", () => {
  assert.strictEqual(P.toLinkedIn("a<!-- TODO fix -->b").text, "ab");
});

check("existing behaviour: links are pulled out of the body", () => {
  const out = P.toLinkedIn("See [the repo](https://example.com) now");
  assert.strictEqual(out.text, "See the repo now");
  assert.deepStrictEqual(out.links, [{ text: "the repo", url: "https://example.com" }]);
});

check("existing behaviour: images are dropped", () => {
  assert.strictEqual(P.toLinkedIn("![alt](images/a.png)text").text, "text");
});

check("directive applies an exotic alphabet", () => {
  assert.strictEqual(P.toLinkedIn(":script[Cognost]").text, U.toStyle("Cognost", "script"));
  assert.strictEqual(P.toLinkedIn(":mono[npm test]").text, U.toStyle("npm test", "mono"));
  assert.strictEqual(P.toLinkedIn(":smallcaps[the problem]").text, U.toStyle("the problem", "smallcaps"));
});

check("directive works mid-sentence", () => {
  assert.strictEqual(P.toLinkedIn("We built :script[Cognost] fast").text,
    "We built " + U.toStyle("Cognost", "script") + " fast");
});

check("an unknown directive is left as literal text", () => {
  assert.strictEqual(P.toLinkedIn(":bogus[x]").text, ":bogus[x]");
});

check("directive content is never re-processed as Markdown", () => {
  assert.strictEqual(P.toLinkedIn(":mono[**not bold**]").text, U.toStyle("**not bold**", "mono"));
});

check("directives are removed for non-Unicode platforms", () => {
  assert.strictEqual(P.toPlain(":script[Cognost] shipped"), "Cognost shipped");
  assert.strictEqual(P.platformReady({ platform: "medium", body: ":mono[x]" }).text, "x");
});

check("measure counts the EXPORTED text, not the raw Markdown", () => {
  // Image markdown is long in source and absent from the export.
  const a = { platform: "linkedin", body: "hi![a very long alt text here](images/whatever.png)" };
  assert.strictEqual(P.measure(a).chars, 2, "must count 'hi', not the image markdown");
});

check("measure counts UTF-16 units so styled runs cost double", () => {
  const a = { platform: "linkedin", body: "**ab**" };
  assert.strictEqual(P.measure(a).chars, 4, "two sans-bold chars = 4 UTF-16 units");
});

check("measure counts small caps as one unit each", () => {
  const a = { platform: "linkedin", body: ":smallcaps[ab]" };
  assert.strictEqual(P.measure(a).chars, 2, "small caps live in the BMP");
});

check("hook measures the FIRST LINE, not the whole body", () => {
  const a = { platform: "linkedin", body: "Short hook.\n\n" + "x".repeat(500) };
  assert.strictEqual(P.measure(a).hook, 11, "regression guard for the 210/210 bug");
  assert.strictEqual(P.measure(a).hookLimit, 210);
});

check("measure flags over and warn against the 3000 limit", () => {
  assert.strictEqual(P.measure({ platform: "linkedin", body: "x".repeat(3001) }).over, true);
  assert.strictEqual(P.measure({ platform: "linkedin", body: "x".repeat(2500) }).warn, true);
  assert.strictEqual(P.measure({ platform: "linkedin", body: "x".repeat(100) }).over, false);
});

check("measured length equals the pasted length exactly", () => {
  const a = { platform: "linkedin", body: "# Head\n\n**bold** and :script[fancy] and [link](https://e.com)" };
  assert.strictEqual(P.measure(a).chars, P.platformReady(a).text.length);
});

console.log(`\n${passed} checks passed.\n`);
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node test/platform.test.js`
Expected: FAIL — `Cannot find module '../shared/platform.js'`

- [ ] **Step 3: Write the implementation**

Create `shared/platform.js`:

```js
/* ============================================================
   Article Studio — platform export transforms (single source of truth)
   Used by the browser app (app/export.js), the CLI (scripts/measure-post.js)
   and the tests. Previously duplicated between the first two, which is how
   the length gate drifted ~300 chars from reality.

   Invariant: measure() counts exactly the string platformReady() returns.
   ============================================================ */
(function (root, factory) {
  const U = (typeof module === "object" && module.exports)
    ? require("./unicode.js")
    : root.Unicode;
  const api = factory(U);
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Platform = api;
})(typeof self !== "undefined" ? self : this, function (U) {

  const LINKEDIN_LIMIT = 3000;
  const LINKEDIN_HOOK_LIMIT = 210;      // chars visible before "…see more"
  const LINKEDIN_WARN_AT = 2200;

  // HTML comments are authoring scaffolding (TODO notes, structure hints) —
  // never publishable text.
  function stripComments(md) { return (md || "").replace(/<!--[\s\S]*?-->/g, ""); }

  function wordCount(s) { return (s || "").trim() ? s.trim().split(/\s+/).length : 0; }

  // Inline style directive: :styleName[content]
  // Content is taken literally — no nested Markdown — so a directive can hold
  // asterisks and backticks without surprises.
  const DIRECTIVE_RE = /:([a-z]+)\[([^\]]*)\]/g;

  // Placeholder tokens keep already-styled runs out of the later Markdown
  // passes. Written as escapes, never as literal control characters — a raw
  // NUL in a source file makes tools treat it as binary.
  const TOKEN = "\u0000";
  function protectDirectives(text, store) {
    return text.replace(DIRECTIVE_RE, (whole, key, content) => {
      if (!U.STYLES[key]) return whole;                 // unknown -> literal
      store.push(U.toStyle(content, key));
      return TOKEN + (store.length - 1) + TOKEN;
    });
  }
  function restore(text, store) {
    return text.replace(/\u0000(\d+)\u0000/g, (m, i) => store[Number(i)]);
  }
  function dropDirectives(text) {
    return text.replace(DIRECTIVE_RE, (whole, key, content) => U.STYLES[key] ? content : whole);
  }

  function toLinkedIn(md) {
    const links = [];
    const styled = [];
    let t = stripComments(md);
    t = t.replace(/!\[[^\]]*\]\([^)]+\)/g, "");                          // images upload separately
    t = t.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (m, text, url) => { links.push({ text, url }); return text; });
    t = protectDirectives(t, styled);
    t = t.split("\n").map(line => {
      const h = line.match(/^(#{1,6})\s+(.*)$/);
      if (h) return U.toStyle(h[2], "bold");                             // heading -> bold line
      if (/^\s*(-{3,}|\*{3,})\s*$/.test(line)) return "";                // hr -> blank
      return line.replace(/^\s*[-*+]\s+/, "• ").replace(/^\s*>\s?/, "");
    }).join("\n");
    t = t.replace(/\*\*([^*]+)\*\*/g, (m, x) => U.toStyle(x, "bold"));
    t = t.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, (m, pre, x) => pre + U.toStyle(x, "italic"));
    t = t.replace(/`([^`]+)`/g, "$1");
    t = restore(t, styled);
    t = t.replace(/\n{3,}/g, "\n\n").trim();
    return { text: t, links };
  }

  function toPlain(md) {
    return dropDirectives(stripComments(md))
      .replace(/!\[[^\]]*\]\([^)]+\)/g, "")
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1 ($2)")
      .replace(/^#{1,6}\s+/gm, "")
      .replace(/\*\*([^*]+)\*\*/g, "$1").replace(/(^|[^*])\*([^*]+)\*/g, "$1$2")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/^\s*>\s?/gm, "").replace(/^\s*[-*+]\s+/gm, "• ")
      .replace(/\n{3,}/g, "\n\n").trim();
  }

  function formatFor(a) {
    return a.platform === "medium" || a.platform === "blog" ? "medium"
      : a.platform === "luma" ? "luma"
      : a.platform === "toastmasters" ? "plain" : "linkedin";
  }

  function platformReady(a, fmt) {
    const format = fmt || formatFor(a);
    if (format === "linkedin") {
      const out = toLinkedIn(a.body);
      return { format, label: "LinkedIn", text: out.text, links: out.links,
        hint: "Ready for LinkedIn: Unicode formatting, no Markdown, links pulled out for the first comment." };
    }
    if (format === "medium") {
      const text = dropDirectives(stripComments(a.body)).replace(/\n{3,}/g, "\n\n").trim();
      return { format, label: "Medium / blog", text, links: [],
        hint: "Medium and most blogs understand Markdown, so the draft stays in Markdown." };
    }
    if (format === "luma") {
      return { format, label: "Luma", text: toPlain(a.body), links: [],
        hint: "Luma event descriptions work best as clean plain text. Use Export when you also need the .ics file." };
    }
    return { format, label: "Plain text", text: toPlain(a.body), links: [],
      hint: "Markdown markers are removed and bullets are normalized for newsletters, email, and plain-text channels." };
  }

  /* The one function every counter, gate and meter must call. Counts the
     exported string, in UTF-16 units, which is what LinkedIn enforces. */
  function measure(a, fmt) {
    const out = platformReady(a, fmt);
    const text = out.text || "";
    const chars = text.length;
    const firstLine = (text.split("\n").find(l => l.trim()) || "").trim();
    const isLinkedIn = out.format === "linkedin";
    return {
      format: out.format,
      chars,
      words: wordCount(text),
      limit: isLinkedIn ? LINKEDIN_LIMIT : null,
      hook: firstLine.length,
      hookLimit: isLinkedIn ? LINKEDIN_HOOK_LIMIT : null,
      over: isLinkedIn ? chars > LINKEDIN_LIMIT : false,
      warn: isLinkedIn ? chars > LINKEDIN_WARN_AT && chars <= LINKEDIN_LIMIT : false
    };
  }

  return { stripComments, toLinkedIn, toPlain, platformReady, measure, formatFor, wordCount,
           LINKEDIN_LIMIT, LINKEDIN_HOOK_LIMIT };
});
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node test/platform.test.js`
Expected: PASS — `18 checks passed.`

- [ ] **Step 5: Delegate from `app/export.js` and delete the dead code**

In `app/export.js`, delete lines 5–48 (`mdToHtml`, no callers — HANDOFF.md backlog #3), delete lines 236–304 (`toUnicode`, `stripComments`, `toLinkedIn`, `toPlain`, `platformReady`), and delete lines 327–342 (`applyPlatformReadyToDraft`, never wired to a control — HANDOFF.md backlog #3).

Replace the deleted 236–304 block with:

```js
/* ---------------- platform-ready export ---------------- */
let exportFormat = "linkedin";
// Transforms live in shared/platform.js so the app, the CLI and the tests
// cannot drift. These thin aliases keep existing call sites working.
const stripComments  = (md) => Platform.stripComments(md);
const toLinkedIn     = (md) => Platform.toLinkedIn(md);
const toPlain        = (md) => Platform.toPlain(md);
const platformReady  = (a, fmt) => Platform.platformReady(a, fmt);
```

Keep `wordCount` in `app/export.js:122` as-is — `render.js` calls it and it now simply mirrors `Platform.wordCount`.

- [ ] **Step 6: Load the shared modules in the browser**

Modify `index.html:193`, replacing the single `frontmatter` script tag with:

```html
<script src="shared/frontmatter.js"></script>
<script src="shared/unicode.js"></script>
<script src="shared/platform.js"></script>
```

`shared/platform.js` reads `root.Unicode` at load, so `unicode.js` MUST precede it.

- [ ] **Step 7: Point the CLI at the shared module**

In `scripts/measure-post.js`, delete its private `toLinkedIn`/`toUnicode` copy and require the shared module instead:

```js
const Platform = require("../shared/platform.js");
```

Replace its measurement block with a call to `Platform.measure(article)`, using `.chars`, `.hook`, `.over` and `.limit` for the gate output.

- [ ] **Step 8: Verify nothing regressed**

Run: `npm test`
Expected: PASS — all three files green.

Run: `node --check app/export.js && node --check shared/platform.js && node --check shared/unicode.js`
Expected: no output.

Run: `node scripts/measure-post.js articles/cognee-hackathon.md`
Expected: exit 0. The reported length should now be **2962**, matching `HANDOFF-articles.md`. If it differs, the directive or delegation wiring is wrong — investigate before continuing.

Reload the app in the browser and confirm `list_console_messages` is empty and the publish rail still renders.

- [ ] **Step 9: Commit**

```bash
git add shared/platform.js test/platform.test.js app/export.js index.html scripts/measure-post.js
git commit -m "refactor: extract platform transforms to shared/platform.js, add style directives"
```

---

### Task 4: Fix the two broken counters

`updateCounter()` measures raw Markdown (reads ~300 chars high on drafts with images) and its hook readout is `Math.min(chars, 210)` — which displays `210/210` for **any** article longer than 210 characters, exactly as seen in the screenshot. The checklist `len` gate has the same raw-Markdown defect.

**Files:**
- Modify: `app/render.js:94-116`, `app/render.js:141`

**Interfaces:**
- Consumes: `Platform.measure` (Task 3).
- Produces: `#counter` DOM contract used by Task 5's meter — `data-chars`, `data-limit`, `data-over` attributes.

- [ ] **Step 1: Replace `updateCounter`**

Replace `app/render.js:94-116` in full:

```js
function updateCounter() {
  const a = current(); if (!a) return;
  // Measure the EXPORTED text, never the raw Markdown — image embeds and
  // link syntax are long in source and absent from the paste.
  const m = Platform.measure(a);
  const c = $("#counter");
  let extra = "", cls = "counter";

  if (m.format === "linkedin") {
    if (m.over) cls += " over"; else if (m.warn) cls += " warn";
    const hookCls = m.hook > m.hookLimit ? " over" : "";
    extra = ` · <b>${m.chars}</b>/${m.limit} chars` +
            ` · hook <b class="${hookCls}">${m.hook}</b>/${m.hookLimit}`;
  } else if (a.platform === "medium" || a.platform === "blog") {
    extra = ` · <b>${Math.max(1, Math.round(m.words / 220))}</b> min read`;
  } else if (a.platform === "toastmasters") {
    if (m.words > 850) cls += " warn";
    extra = ` · target 500–800`;
  }

  c.className = cls;
  c.dataset.chars = m.chars;
  c.dataset.limit = m.limit || "";
  c.dataset.over = m.over ? "1" : "";
  c.innerHTML = `<b>${m.words}</b> words${extra}`;
}
```

- [ ] **Step 2: Fix the checklist length gate**

Replace `app/render.js:141`:

```js
    { id: "len", label: "Under 3000 characters", auto: a => { const m = Platform.measure(a); return m.chars > 0 && !m.over; } },
```

- [ ] **Step 3: Verify against a known article**

Open `articles/cognee-hackathon.md` in the app.

Expected: counter reads `2962/3000 chars` (matching `scripts/measure-post.js`), and `hook 59/210` — **not** `210/210`.

> **Do not expect the character number to change on this article.** It has no inline
> `![…]()` embeds in its body (noted in `HANDOFF.md`), so its raw and exported lengths
> both happen to be 2962 — verified. The character fix is real but silent here; the
> **hook** readout is the visible one, going from `210/210` to `59/210`. To exercise the
> character fix, add an image embed to a throwaway article and confirm the count does
> **not** rise.
Expected: Guidance tab shows the `Under 3000 characters` gate as `auto ✓`.

Run: `node --check app/render.js`
Expected: no output.

- [ ] **Step 4: Commit**

```bash
git add app/render.js
git commit -m "fix: counters measure exported text; hook counter measures first line"
```

---

# PHASE 2 — Editor shell restructure

*Depends on Phase 1 for `Platform.measure` and `Unicode.STYLES`. Purely front-end from here.*

## What is actually wrong (grounded in the screenshot and the CSS)

| # | Problem | Evidence |
|---|---|---|
| 1 | Title collides with the button cluster and truncates mid-word with no ellipsis and no tooltip | `styles.css:128` `.ed-title { flex:1; min-width:200px }` sharing a `flex-wrap:wrap` row with 4 buttons; screenshot cuts at "Cognee Clou" |
| 2 | ~140px of stacked chrome before the writing surface | topbar 44 + `.ed-toolbar` 48 + `.ed-sub` 38, three separate 1px rules |
| 3 | The most important number is the least visible | `.counter` is 11px `--text-dim2` (#6b7585 on #0e1014 ≈ 4.0:1) — **fails WCAG AA**, which needs 4.5:1 |
| 4 | Box inside a box in the rail | `.rail-body` 16px padding wrapping `.platform-ready pre` with its own border, background and 14px padding |
| 5 | Static hint occupies prime rail space permanently | `.ready-note` renders the same sentence on every keystroke |
| 6 | Rail footer falls below the fold | `⤴ Publish` clipped in the screenshot; `.rail-foot` is last in a flex column with no sticky positioning |
| 7 | Filter chips eat 3 rows of a 280px sidebar | 7 chips in `.filters { flex-wrap: wrap }` |
| 8 | Five unrelated glyph families used as icons | 📅 emoji · ⋯ punctuation · ✨ emoji · ◫ geometric · 🗑 emoji · ⧉ technical · ⤴ arrow · ＋md fullwidth |
| 9 | Writing surface is unbounded monospace | `.md-input` has no `max-width`; ~110 characters per line on a wide window against a 60–75 comfortable measure |
| 10 | No visible focus anywhere | `:focus { outline: none }` appears 9× with only a border-colour change; keyboard users lose the cursor |

## Target layout

```
┌─ topbar (global, unchanged) ──────────────────────────────────┐
├─ header ──────────────────────────────────────────────────────┤
│  Article title, ellipsed…      saved   ▓▓▓▓▓▓▓░░ 2840/3000    │
│  linkedin ▾   drafting ▾                     [✨][⋯][🗑]       │
├───────────────────────────────┬───────────────────────────────┤
│ B  I  𝒜▾  ▸  →  ①  ─  ✓       │ LINKEDIN      [⧉ Copy] [⤴ …]  │
├───────────────────────────────┼───────────────────────────────┤
│                               │                               │
│   writing surface             │   exactly what you paste      │
│   (measure-capped)            │   (flat, no nested frame)     │
│                               │                               │
└───────────────────────────────┴───────────────────────────────┘
```

Two bands instead of three. Each column owns its own head bar, which is what moves Copy/Publish out of the clipped footer.

---

### Task 5: Unified header band with a real budget meter

**Files:**
- Modify: `index.html:50-74`
- Modify: `styles.css` (replace the `.ed-toolbar` / `.ed-sub` / `.counter` rules at `styles.css:127-147`)
- Modify: `app/render.js` (`updateCounter` gains a meter update)

**Interfaces:**
- Consumes: `#counter` dataset contract from Task 4.
- Produces: `#budgetMeter` element with `.meter-fill` child; `updateMeter()` function called from `updateCounter()`.

- [ ] **Step 1: Replace the two header rows in `index.html`**

Replace `index.html:50-74` (the `.ed-toolbar` and `.ed-sub` divs) with:

```html
        <div class="ed-header">
          <div class="ed-header-top">
            <input class="ed-title" id="edTitle" placeholder="Untitled article" aria-label="Article title" />
            <span class="save-state" id="saveState">—</span>
            <div class="budget" id="budgetWrap">
              <div class="meter" id="budgetMeter" role="progressbar"
                   aria-label="Character budget used" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
                <div class="meter-fill" id="budgetFill"></div>
              </div>
              <div class="counter" id="counter"></div>
            </div>
          </div>
          <div class="ed-header-bottom">
            <select id="edPlatform" class="inline-select" aria-label="Target platform"></select>
            <span class="sep">·</span>
            <select id="edStatus" class="inline-select" aria-label="Article status">
              <option value="idea">Idea</option>
              <option value="drafting">Drafting</option>
              <option value="ready">Ready to publish</option>
              <option value="posted">Posted</option>
            </select>
            <span class="grow"></span>
            <button class="btn ghost sm" id="focusToggle" title="Show or hide the publish preview (⌘.)" aria-label="Toggle publish preview">◫</button>
            <button class="btn ghost sm" id="askAgentBtn" title="Polish or rewrite with an agent" aria-label="Ask an agent">✨</button>
            <button class="btn ghost sm" id="detailsBtn" title="Meta, images, people, guidance" aria-label="Toggle details panel">⋯</button>
            <button class="btn ghost sm danger" id="deleteBtn" title="Delete this article" aria-label="Delete article">🗑</button>
          </div>
        </div>
```

- [ ] **Step 2: Replace the header CSS**

Replace `styles.css:127-147` (`.ed-toolbar` through `.counter.over b`) with:

```css
  /* ---------- editor header: one band, was three ---------- */
  .ed-header { border-bottom: 1px solid var(--line); padding: 10px 16px 8px; }
  .ed-header-top { display: flex; align-items: center; gap: 12px; }
  .ed-header-bottom { display: flex; align-items: center; gap: 8px; margin-top: 6px; }
  .ed-header-bottom .grow { flex: 1; }
  .ed-header-bottom .sep { color: var(--text-dim2); }

  .ed-title {
    flex: 1; min-width: 0;                    /* min-width:0 is what lets it ellipse */
    background: transparent; border: none; color: var(--text);
    font-size: 17px; font-weight: 700; padding: 2px 0;
    text-overflow: ellipsis;
  }
  .ed-title:focus { outline: none; }

  /* Platform and status read as text, not as form controls, until hovered. */
  .inline-select {
    background: transparent; border: 1px solid transparent; color: var(--text-dim);
    border-radius: 6px; padding: 3px 6px; font-size: 12px; font-weight: 600;
    appearance: none; -webkit-appearance: none;
  }
  .inline-select:hover { border-color: var(--line-2); color: var(--text); }
  .inline-select:focus { outline: none; border-color: var(--accent); color: var(--text); }

  /* The budget meter: the number that decides whether a post can ship,
     promoted out of 11px grey body text. */
  .budget { display: flex; align-items: center; gap: 10px; flex: 0 0 auto; }
  .meter { width: 96px; height: 5px; background: var(--panel-2); border-radius: 3px; overflow: hidden; }
  .meter-fill { height: 100%; width: 0; background: var(--ready); transition: width .18s, background .18s; }
  .meter-fill.warn { background: var(--draft); }
  .meter-fill.over { background: var(--danger); }

  .counter { font-size: 12px; color: var(--text-dim); font-variant-numeric: tabular-nums; white-space: nowrap; }
  .counter b { color: var(--text); font-weight: 600; }
  .counter.warn b { color: var(--draft); }
  .counter.over b { color: var(--danger); }
  .counter b.over { color: var(--danger); }
```

Note the contrast fix: `.counter` moves from `--text-dim2` (#6b7585, ≈4.0:1) to `--text-dim` (#9aa4b5, ≈7.1:1) at 12px, clearing WCAG AA.

- [ ] **Step 3: Drive the meter from `updateCounter`**

Append to `updateCounter()` in `app/render.js`, just before its closing brace:

```js
  updateMeter(m);
}

// The meter only means something where a hard limit exists (LinkedIn).
function updateMeter(m) {
  const wrap = $("#budgetWrap"), fill = $("#budgetFill"), meter = $("#budgetMeter");
  if (!wrap || !fill || !meter) return;
  if (!m.limit) { wrap.style.display = "none"; return; }
  wrap.style.display = "flex";
  const pct = Math.min(100, Math.round(m.chars / m.limit * 100));
  fill.style.width = pct + "%";
  fill.className = "meter-fill" + (m.over ? " over" : m.warn ? " warn" : "");
  meter.setAttribute("aria-valuenow", String(pct));
```

(The closing brace of `updateCounter` moves above `updateMeter`, as shown.)

- [ ] **Step 4: Verify in the browser**

Reload the app and open `articles/cognee-hackathon.md`.

Expected: one header band, not two. The long title ellipses cleanly instead of colliding with buttons. The meter sits at ~99% in amber (2962 of 3000, past the 2200 warn threshold). Switching platform to Medium hides the meter entirely.

Check `list_console_messages` — expected empty.

- [ ] **Step 5: Commit**

```bash
git add index.html styles.css app/render.js
git commit -m "refactor: single editor header band with a real budget meter"
```

---

### Task 6: Column head bars — unclip Copy/Publish, de-box the rail

**Files:**
- Modify: `index.html:83-96`
- Modify: `styles.css:167-194` (rail block), `styles.css:150-165`
- Modify: `app/export.js` (`renderRail`)

**Interfaces:**
- Consumes: `Platform.measure` (Task 3).
- Produces: `#toolbarMount` — the empty container Task 7 renders the format toolbar into.

- [ ] **Step 1: Give each column a head bar**

Replace `index.html:83-96` (the `.ed-main` div) with:

```html
        <div class="ed-main" id="edMain">
          <section class="write-col">
            <div class="col-head" id="toolbarMount"></div>
            <textarea class="md-input" id="mdInput" aria-label="Article body (Markdown)"
              placeholder="Start writing…&#10;&#10;Markdown here, styled text on the right. Select text and hit a toolbar button to style it."></textarea>
          </section>
          <aside class="publish-rail" id="publishRail">
            <div class="col-head rail-head">
              <span class="rail-title" id="railPlatform">Preview</span>
              <span class="grow"></span>
              <button class="btn primary sm" id="railCopy" title="Copy the exact text to paste">⧉ Copy</button>
              <button class="btn ghost sm" id="railPublish" title="Format options + first comment + .ics">⤴</button>
            </div>
            <div class="rail-body" id="railBody"></div>
          </aside>
        </div>
```

`.rail-foot` is gone — the buttons now live in the head, where nothing can push them below the fold.

- [ ] **Step 2: Replace the rail and writing-surface CSS**

Replace `styles.css:150-194` with:

```css
  .ed-main { flex: 1; min-height: 0; display: flex; }

  .write-col { flex: 1 1 55%; display: flex; flex-direction: column; min-width: 0; min-height: 0; }
  .ed-main.rail-off .write-col { flex: 1 1 100%; }

  /* Both columns get the same head bar, so they read as siblings. */
  .col-head {
    display: flex; align-items: center; gap: 6px;
    padding: 7px 14px; min-height: 38px;
    border-bottom: 1px solid var(--line); background: var(--bg-2);
  }
  .col-head .grow { flex: 1; }

  .md-input {
    flex: 1; width: 100%; background: transparent; border: none; color: var(--text);
    font-family: var(--sans); font-size: 15px; line-height: 1.7; resize: none;
    padding: 20px 22px; min-height: 0;
  }
  .md-input:focus { outline: none; }

  .publish-rail {
    flex: 1 1 45%; min-width: 300px; max-width: 560px;
    display: flex; flex-direction: column; min-height: 0;
    border-left: 1px solid var(--line); background: var(--bg-2);
  }
  .ed-main.rail-off .publish-rail { display: none; }
  .rail-head .rail-title { font-size: 11px; font-weight: 700; letter-spacing: .4px; text-transform: uppercase; color: var(--text-dim); }
  .rail-head .rail-title::before {
    content: ""; display: inline-block; width: 6px; height: 6px; border-radius: 50%;
    background: var(--ready); margin-right: 7px; vertical-align: middle;
    box-shadow: 0 0 8px -1px var(--ready);
  }
  .rail-body { flex: 1; overflow-y: auto; padding: 20px 22px; min-height: 0; }

  /* De-boxed: the paste text is the content, not a code sample inside a frame. */
  .platform-ready { font-family: var(--sans); }
  .platform-ready pre {
    white-space: pre-wrap; word-break: break-word; margin: 0;
    background: none; border: none; padding: 0;
    color: var(--text); font-family: var(--sans); font-size: 15px; line-height: 1.7;
  }
  .platform-ready .first-comment { margin-top: 20px; padding-top: 14px; border-top: 1px solid var(--line); }
  .platform-ready .first-comment pre { color: var(--text-dim); font-size: 13px; }
```

The writing surface also moves from `--mono` to `--sans` at 15px. It is prose, not code; monospace was a large part of the "clumsy" read.

- [ ] **Step 3: Move the static hint out of the scroll area**

In `app/export.js`, replace the `$("#railBody").innerHTML = …` assignment inside `renderRail()` with:

```js
  // The hint is the same sentence on every keystroke — it belongs on the
  // platform label as a tooltip, not occupying the top of the rail forever.
  if (plat && out.hint) plat.title = out.hint;
  $("#railBody").innerHTML = `
    <div class="platform-ready">
      <pre>${esc(out.text || "")}</pre>
      ${firstComment ? `
        <div class="first-comment">
          <div class="export-sub">First comment — paste as your first reply so links don't suppress reach</div>
          <pre>${esc(firstComment)}</pre>
          <button class="btn ghost sm" id="railCopyComment" style="margin-top:8px">⧉ Copy first comment</button>
        </div>` : ""}
    </div>`;
```

Also delete the now-unused `#railBudget` lookup block in `renderRail()` — the budget lives in the header meter as of Task 5.

- [ ] **Step 4: Verify in the browser**

Reload and open a LinkedIn article.

Expected: `⧉ Copy` and `⤴` are visible in the rail head at any window height — shrink the window to ~600px tall and confirm they stay reachable. The paste text has no nested frame. Hovering the `LINKEDIN` label shows the hint.

Toggle the rail with `⌘.` and confirm the writing column expands to full width.

Check `list_console_messages` — expected empty.

- [ ] **Step 5: Commit**

```bash
git add index.html styles.css app/export.js
git commit -m "refactor: column head bars; unclip rail actions; de-box paste preview"
```

---

### Task 7: Format toolbar — alphabet picker and glyph palette

**Files:**
- Create: `app/toolbar.js`
- Modify: `index.html` (script tag, after `app/render.js`)
- Modify: `styles.css` (append toolbar rules)
- Modify: `app/main.js` (call `renderToolbar()` in boot and on platform change)

**Interfaces:**
- Consumes: `Unicode.STYLES`, `Unicode.STYLE_KEYS` (Task 1); `#toolbarMount` (Task 6); `updateCounter`, `renderRail`, `scheduleSave`, `railOpen`, `current` (existing globals).
- Produces: `renderToolbar()`, `wrapSelection(before, after)`, `insertAtCursor(text)`.

- [ ] **Step 1: Create the toolbar module**

Create `app/toolbar.js`:

```js
/* ---------------- format toolbar ----------------
   Writes MARKDOWN into the draft, never glyphs. Styling is resolved to
   Unicode at export (shared/platform.js), which is what keeps the draft
   readable and correctable by agents. The rail shows the result live. */

// Structural glyphs are inserted literally — they are punctuation, not
// letters, so they cost an agent nothing to read.
const GLYPHS = [
  { label: "Bullets",  items: ["•", "▸", "‣", "◦", "▪", "●"] },
  { label: "Arrows",   items: ["→", "⇒", "↳", "⟶", "➔", "↑", "↓"] },
  { label: "Numbers",  items: ["①", "②", "③", "④", "⑤", "❶", "❷", "❸"] },
  { label: "Marks",    items: ["✓", "✗", "★", "☆", "⚡", "⚠", "❯"] },
  { label: "Dividers", items: ["─────", "· · · · ·", "━━━━━", "⸻"] }
];

// Quick buttons get native Markdown; everything else goes through the picker.
const QUICK = [
  { key: "bold",   md: "**", label: "B",  title: "Bold (⌘B)" },
  { key: "italic", md: "*",  label: "I",  title: "Italic (⌘I)" }
];

let glyphMenuOpen = false, stylePickerOpen = false;

function renderToolbar() {
  const mount = document.getElementById("toolbarMount");
  if (!mount) return;
  const quick = QUICK.map(q =>
    `<button class="tb-btn tb-${q.key}" data-md="${q.md}" title="${q.title}" aria-label="${q.title}">${q.label}</button>`
  ).join("");

  mount.innerHTML = `
    ${quick}
    <span class="tb-div"></span>
    <button class="tb-btn" id="tbStyleBtn" title="More alphabets" aria-haspopup="true" aria-expanded="false">𝒜 ▾</button>
    <button class="tb-btn" id="tbGlyphBtn" title="Insert a symbol" aria-haspopup="true" aria-expanded="false">▸ ▾</button>
    <span class="grow"></span>
    <button class="tb-btn tb-text" id="tbNormalize" title="Convert pasted Unicode styling back to Markdown">⤓ Normalize</button>
    <div class="tb-pop" id="tbStylePop" hidden></div>
    <div class="tb-pop" id="tbGlyphPop" hidden></div>`;

  wireToolbar();
}

function renderStylePop() {
  const safe = [], exotic = [];
  for (const key of Unicode.STYLE_KEYS) {
    const m = Unicode.STYLES[key];
    const row = `<button class="tb-style" data-style="${key}">
        <span class="tb-style-sample">${Unicode.toStyle("Aa", key)}</span>
        <span class="tb-style-label">${m.label}</span>
        <span class="tb-style-cost">${m.cost}×</span>
      </button>`;
    (m.safe ? safe : exotic).push(row);
  }
  return `<div class="tb-pop-head">Screen-reader friendly</div>${safe.join("")}
    <div class="tb-pop-head warn">⚠ Screen readers skip these · not indexed by LinkedIn search</div>${exotic.join("")}
    <div class="tb-pop-note">“2×” means each character costs 2 of your 3000.</div>`;
}

function renderGlyphPop() {
  return GLYPHS.map(g =>
    `<div class="tb-pop-head">${g.label}</div>
     <div class="tb-glyph-row">${g.items.map(ch =>
       `<button class="tb-glyph" data-glyph="${ch}">${ch}</button>`).join("")}</div>`
  ).join("");
}

/* Wrap the current selection, or drop the markers at the cursor ready to
   type into. Uses setRangeText so the browser keeps undo history intact. */
function wrapSelection(before, after) {
  const ta = document.getElementById("mdInput");
  if (!ta) return;
  const { selectionStart: s, selectionEnd: e } = ta;
  const selected = ta.value.slice(s, e);
  ta.focus();
  ta.setRangeText(before + selected + after, s, e, "end");
  if (!selected) ta.setSelectionRange(s + before.length, s + before.length);
  syncFromTextarea();
}

function insertAtCursor(text) {
  const ta = document.getElementById("mdInput");
  if (!ta) return;
  ta.focus();
  ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, "end");
  syncFromTextarea();
}

function syncFromTextarea() {
  const ta = document.getElementById("mdInput"), a = current();
  if (!ta || !a) return;
  a.body = ta.value;
  updateCounter();
  if (railOpen) renderRail();
  scheduleSave();
}

function closePops() {
  const sp = document.getElementById("tbStylePop"), gp = document.getElementById("tbGlyphPop");
  if (sp) sp.hidden = true;
  if (gp) gp.hidden = true;
  stylePickerOpen = glyphMenuOpen = false;
  const sb = document.getElementById("tbStyleBtn"), gb = document.getElementById("tbGlyphBtn");
  if (sb) sb.setAttribute("aria-expanded", "false");
  if (gb) gb.setAttribute("aria-expanded", "false");
}

function wireToolbar() {
  document.querySelectorAll("#toolbarMount [data-md]").forEach(b => {
    b.onclick = () => wrapSelection(b.dataset.md, b.dataset.md);
  });

  const styleBtn = document.getElementById("tbStyleBtn");
  const stylePop = document.getElementById("tbStylePop");
  styleBtn.onclick = e => {
    e.stopPropagation();
    const open = stylePop.hidden;
    closePops();
    if (open) {
      stylePop.innerHTML = renderStylePop();
      stylePop.hidden = false; stylePickerOpen = true;
      styleBtn.setAttribute("aria-expanded", "true");
      stylePop.querySelectorAll("[data-style]").forEach(b => b.onclick = () => {
        wrapSelection(":" + b.dataset.style + "[", "]");
        closePops();
      });
    }
  };

  const glyphBtn = document.getElementById("tbGlyphBtn");
  const glyphPop = document.getElementById("tbGlyphPop");
  glyphBtn.onclick = e => {
    e.stopPropagation();
    const open = glyphPop.hidden;
    closePops();
    if (open) {
      glyphPop.innerHTML = renderGlyphPop();
      glyphPop.hidden = false; glyphMenuOpen = true;
      glyphBtn.setAttribute("aria-expanded", "true");
      glyphPop.querySelectorAll("[data-glyph]").forEach(b => b.onclick = () => {
        insertAtCursor(b.dataset.glyph + (b.dataset.glyph.length === 1 ? " " : "\n"));
        closePops();
      });
    }
  };

  document.getElementById("tbNormalize").onclick = () => {
    const ta = document.getElementById("mdInput");
    if (!ta) return;
    const { selectionStart: s, selectionEnd: e } = ta;
    const hasSel = e > s;
    const target = hasSel ? ta.value.slice(s, e) : ta.value;
    const cleaned = Unicode.normalizeToMarkdown(target);
    if (cleaned === target) return toast("Nothing styled to normalize.", "");
    if (hasSel) ta.setRangeText(cleaned, s, e, "end");
    else ta.value = cleaned;
    syncFromTextarea();
    toast("Unicode styling converted back to Markdown.", "good");
  };

  document.addEventListener("click", closePops);
  document.addEventListener("keydown", e => { if (e.key === "Escape") closePops(); });
}
```

- [ ] **Step 2: Add ⌘B / ⌘I shortcuts**

In `app/main.js`, add inside the existing `keydown` listener at line 81:

```js
  if ((e.metaKey || e.ctrlKey) && e.key === "b") { e.preventDefault(); wrapSelection("**", "**"); }
  if ((e.metaKey || e.ctrlKey) && e.key === "i") { e.preventDefault(); wrapSelection("*", "*"); }
```

And call `renderToolbar();` in the boot block after `renderAll();` (around `app/main.js:108`).

- [ ] **Step 3: Auto-normalize on paste**

Also in `app/main.js`, after the `#mdInput` `oninput` handler at line 60:

```js
// Pasting styled text from LinkedIn would poison the draft with glyphs an
// agent can't match. Convert it back to Markdown on the way in.
$("#mdInput").addEventListener("paste", e => {
  const text = (e.clipboardData || window.clipboardData).getData("text");
  const cleaned = Unicode.normalizeToMarkdown(text);
  if (cleaned === text) return;                       // nothing styled — let the browser handle it
  e.preventDefault();
  const ta = $("#mdInput");
  ta.setRangeText(cleaned, ta.selectionStart, ta.selectionEnd, "end");
  syncFromTextarea();
  toast("Pasted styling converted to Markdown.", "good");
});
```

- [ ] **Step 4: Load the module**

In `index.html`, add after the `app/render.js` tag:

```html
<script src="app/toolbar.js"></script>
```

and update the load-order comment on line 194 to `config→state→bridge→articles→render→toolbar→agents→export→main`.

- [ ] **Step 5: Add the toolbar CSS**

Append to `styles.css`:

```css
  /* ---------- format toolbar ---------- */
  #toolbarMount { position: relative; }
  .tb-btn {
    background: transparent; border: 1px solid transparent; color: var(--text-dim);
    border-radius: 6px; min-width: 28px; height: 26px; padding: 0 7px;
    font-size: 13px; line-height: 1; transition: .12s;
  }
  .tb-btn:hover { background: var(--panel-2); color: var(--text); border-color: var(--line-2); }
  .tb-btn.tb-bold { font-weight: 800; }
  .tb-btn.tb-italic { font-style: italic; font-family: Georgia, serif; }
  .tb-btn.tb-text { font-size: 11.5px; }
  .tb-div { width: 1px; height: 16px; background: var(--line-2); margin: 0 3px; }

  .tb-pop {
    position: absolute; top: 34px; left: 8px; z-index: 30;
    width: 268px; max-height: 340px; overflow-y: auto;
    background: var(--panel); border: 1px solid var(--line-2);
    border-radius: 10px; padding: 7px; box-shadow: 0 14px 40px -12px #000;
  }
  .tb-pop-head {
    font-size: 10px; text-transform: uppercase; letter-spacing: .5px; font-weight: 700;
    color: var(--text-dim2); padding: 8px 6px 4px;
  }
  .tb-pop-head.warn { color: var(--draft); }
  .tb-pop-note { font-size: 10.5px; color: var(--text-dim2); padding: 8px 6px 2px; line-height: 1.45; }

  .tb-style {
    display: flex; align-items: center; gap: 9px; width: 100%; text-align: left;
    background: transparent; border: 1px solid transparent; border-radius: 7px;
    padding: 5px 7px; color: var(--text-dim);
  }
  .tb-style:hover { background: var(--panel-2); border-color: var(--line-2); color: var(--text); }
  .tb-style-sample { font-size: 15px; min-width: 34px; color: var(--text); }
  .tb-style-label { flex: 1; font-size: 12px; }
  .tb-style-cost { font-size: 10px; color: var(--text-dim2); font-variant-numeric: tabular-nums; }

  .tb-glyph-row { display: flex; flex-wrap: wrap; gap: 4px; padding: 0 4px 4px; }
  .tb-glyph {
    background: var(--bg-2); border: 1px solid var(--line); border-radius: 6px;
    min-width: 30px; height: 28px; color: var(--text); font-size: 14px;
  }
  .tb-glyph:hover { border-color: var(--accent); background: var(--panel-2); }
```

- [ ] **Step 6: Verify in the browser**

Reload and open a LinkedIn article.

- Select a word, click **B** → source shows `**word**`, rail shows `𝘄𝗼𝗿𝗱`, meter jumps by 2 per character.
- Click **𝒜 ▾** → picker lists safe styles first, then the warned group. Each row previews `Aa` in its own alphabet and shows `1×` or `2×`.
- Select a word, pick **Script** → source shows `:script[word]`, rail shows `𝒲ℴ𝓇𝒹` with **no tofu boxes**.
- Pick **Small caps** → cost column reads `1×` and the meter moves by 1 per character.
- Click **▸ ▾** → insert `→`; it lands at the cursor.
- Copy the rail text and paste it into the source; it converts back to Markdown automatically with a toast.
- Click **⤓ Normalize** on a draft containing pasted glyphs → they become Markdown.
- `⌘B` / `⌘I` work with a selection.

Check `list_console_messages` — expected empty.

Run: `node --check app/toolbar.js`
Expected: no output.

- [ ] **Step 7: Commit**

```bash
git add app/toolbar.js index.html styles.css app/main.js
git commit -m "feat: format toolbar with alphabet picker, glyph palette and paste normalization"
```

---

### Task 8: Icon system, type scale, focus states, sidebar chips

The remaining "clumsy" signal: five glyph families used as icons at five weights, no visible focus, and filter chips eating a third of the sidebar.

**Files:**
- Modify: `styles.css` (`:root`, `.filters`/`.chip`, append focus rules)
- Modify: `index.html:22-24` (topbar icon labels)

**Interfaces:**
- Consumes: nothing.
- Produces: `.icon` class contract — any glyph inside it renders at a fixed optical size with `--text-dim` colour.

- [ ] **Step 1: Normalize icon rendering**

Append to `styles.css`:

```css
  /* ---------- icons ----------
     The app mixes emoji (📅 ✨ 🗑), geometric shapes (◫), technical symbols (⧉)
     and arrows (⤴). They cannot be unified into one family without a webfont,
     so instead they are forced to one optical size and one colour, which is
     what actually made them read as mismatched. */
  .icon, .btn .icon {
    display: inline-block; width: 1em; text-align: center;
    font-size: 13px; line-height: 1; font-style: normal;
    filter: grayscale(1) opacity(.85);            /* tames the emoji colour clash */
  }
  .btn:hover .icon, .tb-btn:hover .icon { filter: none; }
  .btn.primary .icon { filter: none; }

  /* ---------- focus ----------
     styles.css previously set `outline: none` in 9 places with only a
     border-colour change, which loses the keyboard cursor entirely. */
  :focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
    border-radius: 6px;
  }
  .btn:focus-visible, .tb-btn:focus-visible, .chip:focus-visible,
  .card:focus-visible, .insp-tabs button:focus-visible { outline-offset: 1px; }
  .md-input:focus-visible, .ed-title:focus-visible { outline-offset: -2px; }
```

- [ ] **Step 2: Stop the filter chips wrapping to three rows**

Replace `styles.css:94` (`.filters`) with:

```css
  /* One scrolling row instead of three wrapped ones — the sidebar's vertical
     space belongs to the article lanes. */
  .filters {
    display: flex; flex-wrap: nowrap; gap: 6px; padding: 10px 14px 8px;
    overflow-x: auto; scrollbar-width: none;
  }
  .filters::-webkit-scrollbar { display: none; }
  .chip { flex: 0 0 auto; }
```

- [ ] **Step 3: Wrap the topbar icons**

Replace `index.html:22-24`:

```html
    <button class="btn ghost sm" id="calendarBtn" title="Content calendar"><i class="icon">📅</i> Calendar</button>
    <button class="btn primary" id="newBtn">New article</button>
    <button class="btn ghost sm" id="menuBtn" title="Backup · import · voice · help" aria-label="Studio menu">⋯</button>
```

- [ ] **Step 4: Verify in the browser**

Expected: the filter row scrolls horizontally as one line, giving the lanes roughly 60px more height. Tabbing through the app shows a visible amber focus ring on every control. Emoji icons read as muted monochrome until hovered.

Check `list_console_messages` — expected empty.

- [ ] **Step 5: Commit**

```bash
git add styles.css index.html
git commit -m "refactor: unify icon rendering, restore focus rings, single-row filter chips"
```

---

### Task 9: Documentation and final verification

**Files:**
- Modify: `docs/ARCHITECTURE.md`
- Modify: `README.md`

- [ ] **Step 1: Update the module map**

In `docs/ARCHITECTURE.md`, add to the front-end module table:

```markdown
| `shared/unicode.js` | Unicode style alphabets + hole substitutions; `toStyle`/`fromStyle`/`normalizeToMarkdown` |
| `shared/platform.js` | Markdown → platform transforms, style directives, `measure()` (shared with `scripts/`) |
| `app/toolbar.js` | Format toolbar: selection wrapping, alphabet picker, glyph palette |
```

and update the load-order line to `config→state→bridge→articles→render→toolbar→agents→export→main`.

- [ ] **Step 2: Document the styling syntax**

Add a section to `README.md`:

```markdown
## Styling that survives LinkedIn

LinkedIn strips Markdown, so Article Studio converts formatting to Unicode
glyphs **at export**. Your draft stays plain Markdown, which is what lets
Claude Code / Codex / Grok read and correct it.

| You write | LinkedIn shows |
|---|---|
| `**bold**` | 𝗯𝗼𝗹𝗱 |
| `*italic*` | 𝘪𝘵𝘢𝘭𝘪𝘤 |
| `:mono[code]` | 𝚌𝚘𝚍𝚎 |
| `:script[fancy]` | 𝒻𝒶𝓃𝒸𝓎 |
| `:smallcaps[the problem]` | ᴛʜᴇ ᴘʀᴏʙʟᴇᴍ |
| `:double[proof]` | 𝕡𝕣𝕠𝕠𝕗 |

Run `:` then a style name and `[…]`, or select text and use the toolbar.
Full list in the **𝒜 ▾** picker.

Three things worth knowing:

- **Mathematical alphabets cost 2 characters each** against LinkedIn's 3000.
  Small caps, circled and fullwidth cost 1. The picker shows each style's cost.
- **Screen readers skip most styled alphabets**, and LinkedIn's search does not
  index them — so keep hashtags and keywords plain. The picker separates
  screen-reader-friendly styles from the rest.
- **Pasting styled text back in converts it to Markdown automatically**, so a
  draft never ends up with glyphs an agent cannot edit. `⤓ Normalize` does the
  same for a whole draft on demand.
```

- [ ] **Step 3: Full verification**

Run: `npm test`
Expected: PASS — frontmatter, unicode and platform suites all green.

Run: `node --check server.js && for f in app/*.js shared/*.js; do node --check "$f" || echo "FAIL $f"; done`
Expected: no output.

Run: `node scripts/measure-post.js articles/cognee-hackathon.md`
Expected: exit 0, length 2962/3000, hook 59/210.

In the browser: reload, confirm `list_console_messages` is empty, then walk the reviewer click-through from `HANDOFF.md:46-59` — Publish modal all four segments, calendar, image drag-drop — to confirm nothing regressed.

- [ ] **Step 4: Re-index the knowledge graph**

Run: `graphify update .`

- [ ] **Step 5: Commit**

```bash
git add docs/ARCHITECTURE.md README.md
git commit -m "docs: document Unicode styling syntax and new module map"
```

---

## Out of scope — still open in the backlogs

Not addressed here; they remain in `HANDOFF.md` / `HANDOFF-articles.md`:

1. `.ics` line folding — `toICS()` violates RFC 5545 §3.1 (75-octet cap, unfolded).
2. Modal a11y — the four remaining modals have no `role="dialog"`, focus trap, or Esc-to-close. Task 8's focus work is complementary but does not cover it.
3. Alt-text storage — frontmatter images have nowhere to hold alt text.
4. `publishDate` is date-only, so "Tue 09:00" cannot be scheduled.
5. Article version history — designed Jul 23, never built.

The "full rethink" options declined during scoping (sidebar rework, modals → panels, zen mode, command palette) are also out of scope.

## Pre-verified during planning

Tasks 1–3 were not written from memory. The implementation and its tests were built and
executed before this plan was saved:

- **Alphabet tables** checked against live Unicode data via `/\p{Cn}/u` — the hole lists
  for serif-italic, script, fraktur and double-struck, and the missing small-cap `x`, are
  measured, not recalled.
- **Task 1 + 2:** 23/23 checks pass against the exact `shared/unicode.js` in this plan.
- **Task 3:** 18/18 checks pass against the exact `shared/platform.js` in this plan.
- **Real-article check:** `articles/cognee-hackathon.md` measures `2962/3000`, `hook 59/210`
  through the new `Platform.measure()` — matching `HANDOFF-articles.md`.

The stated expected test counts (`14`, `23`, `18`) are observed output, not estimates.

One implementation trap found and fixed while verifying: the directive placeholder must be
written as the escape `\u0000`, never as a literal control character. A raw NUL in a source
file makes `grep`, diff tools and code review treat the whole file as binary.

## Self-review notes

- **Spec coverage:** full alphabet range → Task 1 (16 styles). One-shot paste → Tasks 3, 6. LLM-readable → the directive design plus Tasks 2 and 7 Step 3. Editor restructure → Tasks 5–8, mapped to the ten numbered problems.
- **Naming consistency:** `toStyle`/`fromStyle`/`normalizeToMarkdown` (Unicode), `measure`/`platformReady` (Platform), `wrapSelection`/`insertAtCursor`/`renderToolbar` (toolbar) — used identically wherever referenced.
- **Known ordering constraint:** `shared/unicode.js` must load before `shared/platform.js` (Task 3 Step 6), and `app/main.js` must stay last (Task 7 Step 4).
- **Deliberate temporary breakage:** Task 1 Step 5 points `npm test` at a file created in Task 3. Tasks 1–3 should land in one sitting.
