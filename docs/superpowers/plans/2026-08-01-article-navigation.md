# Article Navigation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the flat pipeline sidebar with Focus / All / Archive tabs, multi-select facet filters, honest card markers, and archive-before-delete — so "what do I publish next" and "what is dead weight" are answerable at a glance.

**Architecture:** Four pure `shared/*.js` modules (checklist, facets, ranking, collections) computed from **exported** text, plus one DOM module `app/sidebar.js`. Grouping lives in `articles/index.json`; everything intrinsic to an article stays in front-matter, so the two can never disagree.

**Tech Stack:** Vanilla ES2015+, no build step, no dependencies. UMD wrapper (as `shared/frontmatter.js`) so `shared/*` load via `<script>` and `require()`. Tests are plain `node:assert`.

**Spec:** `docs/superpowers/specs/2026-07-31-article-navigation-design.md`

## Global Constraints

- **No build step, no dependencies.** Classic `<script>` tags, one global scope. `app/main.js` MUST stay last.
- **Measure the export, never raw Markdown.** Every facet, count and card word total goes through `Platform.measure` / `Platform.platformReady`. Raw-Markdown measurement is the root cause of three of the five bugs this plan fixes.
- **Front-matter owns intrinsic state; `index.json` owns only grouping and order.** Never mirror status/date/platform into the JSON.
- **`articles/` is gitignored, has no backups, and a bad write is unrecoverable.** Probe with throwaway articles only. Back it up to the scratchpad before any browser test that can write.
- **Inspector/sidebar panels re-render wholesale** — handlers re-bind every render; in-progress form state must be mirrored into a global (see `skillDraft`).
- **Filter state is in-memory only** and resets on reload. Only the panel's folded/unfolded state persists.
- **`STALE_DAYS = 7`**, compared as calendar dates normalised to local midnight — never raw timestamps.
- Verify loop: `npm test`, `node --check`, boot harness, then browser against `:8765` with an empty console.

---

## Known trap, verified before planning

`server.js` coerces **both** sidecar directions to arrays:

```js
readJsonSidecar()  → Array.isArray(value) ? value : fallback           // :476
handleMetaFile()   → Array.isArray(payload.value) ? payload.value : [] // :268
```

Writing `{version, collections}` through that endpoint puts `[]` on disk — total silent loss of the index. Task 4 fixes read and write together, and its test asserts an object survives a round-trip. **Do not add `index.json` to the whitelist without that fix.**

---

## File Structure

**Created:**

| File | Responsibility |
|---|---|
| `shared/checklist.js` | Gate definitions per platform (moved out of `app/render.js`) |
| `shared/facets.js` | `blocked` / `todo` / `stale` / `postable` / `duplicate`, and `facetCounts()` |
| `shared/ranking.js` | Focus bucket assignment and within-bucket order |
| `shared/collections.js` | `index.json` schema, membership, archive, orphan pruning |
| `app/sidebar.js` | Tab shell, filter rows, card rendering, lane grouping |
| `test/checklist.test.js`, `test/facets.test.js`, `test/ranking.test.js`, `test/collections.test.js` | |
| `test/fixtures/corpus.json` | Frozen 9-article snapshot with injected `today` |

**Modified:**

| File | Change |
|---|---|
| `app/render.js:152-189` | Checklist definitions removed; delegate to `Checklist.*` |
| `app/render.js:4-50` | `renderPlatformFilters` / `visibleArticles` / `renderLanes` removed → `app/sidebar.js` |
| `server.js:262,268,476,224` | Object sidecars + `index.json` whitelist + `/api/articles` payload |
| `app/bridge.js:206` | Consume `data.collections`; add `saveCollections()` |
| `app/state.js:18` | `filterPlatform` → structured `filters` object; add `activeTab` |
| `app/articles.js:87` | `deleteCurrent` becomes archive-or-delete by context |
| `index.html` | Sidebar markup + 5 script tags |
| `styles.css` | Tabs, filter rows, chips with counts, card badges |
| `package.json` | 4 new test files |

---

# PHASE 1 — Pure logic (no UI)

*Every task here is Node-testable and ships behind no visual change.*

---

### Task 1: Extract the checklist and fix the links gate

The `links` gate tests raw Markdown, so it flags `clickhouse-trigger-hackathon` for two URLs that live inside `<!-- -->` and never publish. Facets depend on this being correct.

**Files:**
- Create: `shared/checklist.js`, `test/checklist.test.js`
- Modify: `app/render.js:152-189`, `index.html`, `package.json`

**Interfaces:**
- Consumes: `Platform.measure`, `Platform.platformReady`, `Platform.wordCount`.
- Produces:
  - `Checklist.itemsFor(article) -> [{id, label, auto?, fix?}]`
  - `Checklist.score(article) -> {passed, total, failing: [label]}` — `failing` lists only auto-gates that fail.
  - `Checklist.CHECKLISTS`, `Checklist.CHECK_UNIVERSAL` (for `renderChecklist`).

- [ ] **Step 1: Write the failing test**

Create `test/checklist.test.js`:

```js
/* Pre-publish gates. The links gate MUST test the exported text: URLs inside
   HTML comments never reach LinkedIn, so flagging them is a false positive.
   Run: node test/checklist.test.js */
const assert = require("assert");
const C = require("../shared/checklist.js");

let passed = 0;
function check(name, fn) { fn(); passed++; console.log("  ✓ " + name); }
const li = body => ({ platform: "linkedin", body, images: [], tags: [] });

console.log("checklist gates:");

check("a bare URL in the body fails the links gate", () => {
  const items = C.itemsFor(li("Join us at https://example.com today"));
  const gate = items.find(i => i.id === "links");
  assert.strictEqual(gate.auto(li("Join us at https://example.com today")), false);
});

check("a URL only inside an HTML comment PASSES the links gate", () => {
  const a = li("Clean body text.\n<!-- source: https://example.com -->");
  const gate = C.itemsFor(a).find(i => i.id === "links");
  assert.strictEqual(gate.auto(a), true, "comments are stripped on export — not a real link");
});

check("a markdown link fails, because its URL survives to the first comment", () => {
  const a = li("See [the repo](https://example.com) now");
  const gate = C.itemsFor(a).find(i => i.id === "links");
  assert.strictEqual(gate.auto(a), true, "toLinkedIn pulls it out of the body entirely");
});

check("length gate measures the export, not the raw markdown", () => {
  const a = li("hi![a very long alt text indeed](images/x.png)");
  const gate = C.itemsFor(a).find(i => i.id === "len");
  assert.strictEqual(gate.auto(a), true);
});

check("hook gate measures the first line only", () => {
  const a = li("Short hook.\n\n" + "x".repeat(400));
  assert.strictEqual(C.itemsFor(a).find(i => i.id === "hook").auto(a), true);
  const b = li("x".repeat(300) + "\n\nrest");
  assert.strictEqual(C.itemsFor(b).find(i => i.id === "hook").auto(b), false);
});

check("hashtag gate wants 3 to 5", () => {
  const g = a => C.itemsFor(a).find(i => i.id === "hashtags").auto(a);
  assert.strictEqual(g(li("a #one #two")), false);
  assert.strictEqual(g(li("a #one #two #three")), true);
  assert.strictEqual(g(li("a #1 #2 #3 #4 #5 #6")), false);
});

check("score counts only auto gates and names the failures", () => {
  const a = li("Hook.\n\n#one #two #three\n\nBody.");
  const s = C.score(a);
  assert.ok(s.total > 0 && s.passed <= s.total);
  assert.ok(Array.isArray(s.failing));
  const bad = C.score(li("Hook.\n\nhttps://example.com"));
  assert.ok(bad.failing.length > 0, "a failing gate must be named");
  assert.ok(bad.failing.every(f => typeof f === "string"));
});

check("unknown platform falls back to the blog checklist", () => {
  assert.ok(C.itemsFor({ platform: "nope", body: "x" }).length > 0);
});

check("medium and toastmasters keep their own gates", () => {
  assert.ok(C.itemsFor({ platform: "medium", body: "## H\n\nx", images: [], tags: [] })
    .some(i => i.id === "subheads"));
  assert.ok(C.itemsFor({ platform: "toastmasters", body: "x", images: [], tags: [] })
    .some(i => i.id === "len"));
});

console.log(`\n${passed} checks passed.\n`);
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node test/checklist.test.js`
Expected: FAIL — `Cannot find module '../shared/checklist.js'`

- [ ] **Step 3: Write the implementation**

Create `shared/checklist.js`. Move `firstLine`, `CHECKLISTS`, `CHECK_UNIVERSAL` and `checklistItems` verbatim from `app/render.js:152-189`, changing **only** the `links` gate and adding `score`:

```js
/* ============================================================
   Article Studio — pre-publish gates (single source of truth)
   Shared by the Guidance tab, the NEEDS WORK facets and the Focus
   ranking. Every gate measures the EXPORTED text, never raw Markdown:
   HTML comments and image embeds exist in the draft but never publish.
   ============================================================ */
(function (root, factory) {
  const P = (typeof module === "object" && module.exports) ? require("./platform.js") : root.Platform;
  const api = factory(P);
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Checklist = api;
})(typeof self !== "undefined" ? self : this, function (P) {

  function firstLine(body) { return ((body || "").split("\n").find(l => l.trim()) || "").trim(); }

  const CHECKLISTS = {
    linkedin: [
      { id: "hook", label: "Hook fits before ‘see more’ (first line ≤ 210 chars)",
        auto: a => { const l = firstLine(a.body).length; return l > 0 && l <= 210; } },
      { id: "hashtags", label: "3–5 hashtags",
        auto: a => { const n = ((a.body || "").match(/#[\p{L}\w]+/gu) || []).length; return n >= 3 && n <= 5; } },
      { id: "len", label: "Under 3000 characters",
        auto: a => { const m = P.measure(a); return m.chars > 0 && !m.over; } },
      // Tests the EXPORT: a URL inside <!-- --> is stripped and never publishes,
      // so flagging it was a false positive on 1 of the 4 articles this caught.
      { id: "links", label: "Links moved to the first comment (none in body)",
        auto: a => !/\bhttps?:\/\//.test(P.platformReady(a).text) },
      { id: "mention", label: "Tagged relevant people / added @mentions" },
      { id: "cta", label: "Ends with a clear question or CTA" }
    ],
    medium: [
      { id: "subheads", label: "Has subheadings (## …)", auto: a => /^##\s/m.test(a.body || "") },
      { id: "len", label: "Substantial (≥ 800 words)", auto: a => P.wordCount(a.body) >= 800 },
      { id: "cover", label: "Cover image added", auto: a => (a.images || []).length >= 1 },
      { id: "tags", label: "1–5 tags set", auto: a => (a.tags || []).length >= 1 && (a.tags || []).length <= 5 },
      { id: "quote", label: "Pull quote or takeaways added" }
    ],
    toastmasters: [
      { id: "len", label: "500–800 words",
        auto: a => { const w = P.wordCount(a.body); return w >= 500 && w <= 800; } },
      { id: "cta", label: "Ends with an invitation / call to action" },
      { id: "pathways", label: "Ties back to Pathways / roles" }
    ],
    luma: [
      { id: "date", label: "Event / publish date set", auto: a => !!a.publishDate },
      { id: "cover", label: "Cover image (16:9) added", auto: a => (a.images || []).length >= 1 },
      { id: "agenda", label: "Agenda / timeline included" },
      { id: "logistics", label: "Date, time, location & RSVP clear" }
    ],
    blog: [
      { id: "heads", label: "Clear heading structure (## …)", auto: a => /^##\s/m.test(a.body || "") },
      { id: "meta", label: "Meta description set (Summary)", auto: a => !!(a.summary || "").trim() },
      { id: "links", label: "Links checked" }
    ]
  };

  const CHECK_UNIVERSAL = [
    { id: "alt", label: "All images have alt text", fix: "alttext",
      auto: a => { const imgs = [...(a.body || "").matchAll(/!\[([^\]]*)\]\([^)]+\)/g)];
        return imgs.length === 0 || imgs.every(m => m[1].trim().length > 0); } }
  ];

  function itemsFor(a) {
    return (CHECKLISTS[a.platform] || CHECKLISTS.blog).concat(CHECK_UNIVERSAL);
  }

  /* Only auto-gates are scored — manual checkboxes are the writer's judgement
     and would make "how nearly done" depend on remembering to tick a box. */
  function score(a) {
    const auto = itemsFor(a).filter(i => i.auto);
    const failing = auto.filter(i => !i.auto(a)).map(i => i.label);
    return { passed: auto.length - failing.length, total: auto.length, failing };
  }

  return { firstLine, itemsFor, score, CHECKLISTS, CHECK_UNIVERSAL };
});
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node test/checklist.test.js`
Expected: PASS — `9 checks passed.`

- [ ] **Step 5: Delegate from `app/render.js`**

Delete `app/render.js:152-189` (`firstLine` through `checklistItems`) and replace with:

```js
/* ---------------- pre-publish checklist ----------------
   Definitions live in shared/checklist.js so the facets and the Focus
   ranking score articles with the same gates the Guidance tab shows. */
const firstLine = (body) => Checklist.firstLine(body);
const checklistItems = (a) => Checklist.itemsFor(a);
```

`renderChecklist` and `wireChecklist` are unchanged — they call `checklistItems(a)`.

- [ ] **Step 6: Load it and wire the test**

`index.html`, after `shared/platform.js`:

```html
<script src="shared/checklist.js"></script>
```

`package.json` test script — append ` && node test/checklist.test.js`.

- [ ] **Step 7: Verify nothing regressed**

Run: `npm test` → all suites green.
Run: `node --check app/render.js && node --check shared/checklist.js` → no output.

Run this to confirm the gate fix changed exactly one article:

```bash
node -e '
const FM=require("./shared/frontmatter.js"),C=require("./shared/checklist.js"),fs=require("fs");
for(const f of fs.readdirSync("articles").filter(x=>x.endsWith(".md")&&x!=="voice.md")){
  const a=FM.parseFrontmatter(fs.readFileSync("articles/"+f,"utf8"),f);
  const g=C.itemsFor(a).find(i=>i.id==="links");
  if(g && !g.auto(a)) console.log("still link-blocked:", f);
}'
```

Expected: exactly three files — `brm-clubabend-ankuendigung.md`, `brm-sommerfest.md`, `untitled.md`. **`clickhouse-trigger-hackathon.md` must NOT appear** (that was the false positive).

- [ ] **Step 8: Commit**

```bash
git add shared/checklist.js test/checklist.test.js app/render.js index.html package.json
git commit -m "refactor: extract pre-publish gates to shared/checklist.js, fix links gate

The links gate tested raw Markdown, so URLs inside <!-- --> comments —
which are stripped before publishing — counted as body links. That was a
false positive on 1 of the 4 articles it flagged."
```

---

### Task 2: Facets

**Files:**
- Create: `shared/facets.js`, `test/facets.test.js`, `test/fixtures/corpus.json`
- Modify: `index.html`, `package.json`

**Interfaces:**
- Consumes: `Checklist.score`, `Platform.measure`, `Platform.platformReady`.
- Produces:
  - `Facets.of(article, ctx) -> {blocked, blockReason, todo, stale, staleDays, postable, duplicate, expWords, chars}`
    where `ctx = {today: "YYYY-MM-DD", titles: Map<lowerTitle, count>}`.
  - `Facets.context(articles, todayISO) -> ctx` — builds the duplicate-title map once.
  - `Facets.counts(articles, ctx) -> {blocked, todo, stale, postable, duplicate}`
  - `Facets.STALE_DAYS`

- [ ] **Step 1: Build the frozen fixture**

Run this to snapshot the real corpus (run once; the file is committed):

```bash
node -e '
const FM=require("./shared/frontmatter.js"),fs=require("fs");
const arts=fs.readdirSync("articles").filter(f=>f.endsWith(".md")&&f!=="voice.md")
 .map(f=>{const a=FM.parseFrontmatter(fs.readFileSync("articles/"+f,"utf8"),f);
   return {file:f,title:a.title,status:a.status,platform:a.platform,body:a.body,
     publishDate:a.publishDate||null,created:a.created,updated:a.updated,
     images:a.images||[],tags:a.tags||[],summary:a.summary||""}});
fs.mkdirSync("test/fixtures",{recursive:true});
fs.writeFileSync("test/fixtures/corpus.json",
  JSON.stringify({today:"2026-07-31",articles:arts},null,2));
console.log("froze",arts.length,"articles");'
```

Expected: `froze 9 articles`.

- [ ] **Step 2: Write the failing test**

Create `test/facets.test.js`:

```js
/* Derived article properties. The counts at the bottom are a frozen
   regression against the real 9-article corpus with an injected date, so
   they cannot drift with the wall clock.
   Run: node test/facets.test.js */
const assert = require("assert");
const F = require("../shared/facets.js");
const corpus = require("./fixtures/corpus.json");

let passed = 0;
function check(name, fn) { fn(); passed++; console.log("  ✓ " + name); }
const TODAY = "2026-07-31";
const one = (a, today = TODAY) => F.of(a, F.context([a], today));

console.log("facets:");

check("over the character limit is blocked, and says so", () => {
  const a = { platform: "linkedin", body: "x".repeat(3200), status: "ready", updated: TODAY };
  const f = one(a);
  assert.strictEqual(f.blocked, true);
  assert.match(f.blockReason, /3200\/3000/);
});

check("a URL surviving to the export is blocked, and counts them", () => {
  const a = { platform: "linkedin", body: "Go to https://a.com and https://b.com", status: "idea", updated: TODAY };
  const f = one(a);
  assert.strictEqual(f.blocked, true);
  assert.match(f.blockReason, /2 links/);
});

check("a URL only inside a comment is NOT blocked", () => {
  const a = { platform: "linkedin", body: "Clean.\n<!-- ref https://a.com -->", status: "idea", updated: TODAY };
  assert.strictEqual(one(a).blocked, false);
});

check("over-limit AND linked yields one badge, length first", () => {
  const a = { platform: "linkedin", body: "https://a.com " + "x".repeat(3200), status: "ready", updated: TODAY };
  const f = one(a);
  assert.strictEqual(f.blocked, true);
  assert.match(f.blockReason, /\/3000/, "length is the more actionable cause");
});

check("todo detects a TODO inside an HTML comment", () => {
  assert.strictEqual(one({ platform: "linkedin", body: "x\n<!-- TODO: fix hook -->", updated: TODAY }).todo, true);
  assert.strictEqual(one({ platform: "linkedin", body: "x\n<!-- just a note -->", updated: TODAY }).todo, false);
  assert.strictEqual(one({ platform: "linkedin", body: "the word todo in prose", updated: TODAY }).todo, false);
});

check("stale compares calendar dates, not timestamps", () => {
  const late = { platform: "linkedin", body: "x", status: "idea", updated: "2026-07-24T23:59:00.000Z" };
  const early = { platform: "linkedin", body: "x", status: "idea", updated: "2026-07-24T00:01:00.000Z" };
  assert.strictEqual(one(late).stale, one(early).stale,
    "time of day must not decide staleness");
  assert.strictEqual(one(late).staleDays, 7);
});

check("exactly STALE_DAYS old is stale; one day younger is not", () => {
  assert.strictEqual(one({ platform: "linkedin", body: "x", status: "idea", updated: "2026-07-24" }).stale, true);
  assert.strictEqual(one({ platform: "linkedin", body: "x", status: "idea", updated: "2026-07-25" }).stale, false);
});

check("a posted article is never stale", () => {
  assert.strictEqual(one({ platform: "linkedin", body: "x", status: "posted", updated: "2026-01-01" }).stale, false);
});

check("an article with no updated falls back to created", () => {
  const a = { platform: "linkedin", body: "x", status: "idea", created: "2026-01-01" };
  assert.strictEqual(one(a).stale, true);
});

check("postable requires gates AND no TODO scaffolding", () => {
  const clean = { platform: "linkedin", body: "Hook line.\n\nBody.\n\n#a #b #c", status: "drafting", updated: TODAY };
  assert.strictEqual(one(clean).postable, true);
  const withTodo = { ...clean, body: clean.body + "\n<!-- TODO: sharpen -->" };
  assert.strictEqual(one(withTodo).postable, false, "unfinished scaffolding disqualifies it");
});

check("duplicate ignores case and surrounding space", () => {
  const arts = [
    { platform: "linkedin", body: "a", title: "BRM Sommerfest", updated: TODAY },
    { platform: "linkedin", body: "b", title: "  brm sommerfest ", updated: TODAY },
    { platform: "linkedin", body: "c", title: "Something Else", updated: TODAY }
  ];
  const ctx = F.context(arts, TODAY);
  assert.strictEqual(F.of(arts[0], ctx).duplicate, true);
  assert.strictEqual(F.of(arts[1], ctx).duplicate, true);
  assert.strictEqual(F.of(arts[2], ctx).duplicate, false);
});

check("untitled articles are not all duplicates of each other", () => {
  const arts = [
    { platform: "linkedin", body: "a", title: "", updated: TODAY },
    { platform: "linkedin", body: "b", title: "", updated: TODAY }
  ];
  const ctx = F.context(arts, TODAY);
  assert.strictEqual(F.of(arts[0], ctx).duplicate, false, "empty titles are not a collision");
});

check("expWords counts the exported text", () => {
  const a = { platform: "linkedin", body: "one two\n<!-- TODO: three four five -->", updated: TODAY };
  assert.strictEqual(one(a).expWords, 2);
});

console.log("\nfrozen corpus regression:");

check("real corpus produces the counts the spec claims", () => {
  const ctx = F.context(corpus.articles, corpus.today);
  const c = F.counts(corpus.articles, ctx);
  assert.deepStrictEqual(c, { blocked: 4, todo: 4, stale: 7, postable: 2, duplicate: 2 });
});

console.log(`\n${passed} checks passed.\n`);
```

- [ ] **Step 3: Run test to verify it fails**

Run: `node test/facets.test.js`
Expected: FAIL — `Cannot find module '../shared/facets.js'`

- [ ] **Step 4: Write the implementation**

Create `shared/facets.js`:

```js
/* ============================================================
   Article Studio — derived article properties ("NEEDS WORK")
   Everything here is computed from the EXPORTED text, so a card can
   never claim a problem that publishing would not actually have.
   ============================================================ */
(function (root, factory) {
  const isNode = typeof module === "object" && module.exports;
  const P = isNode ? require("./platform.js") : root.Platform;
  const C = isNode ? require("./checklist.js") : root.Checklist;
  const api = factory(P, C);
  if (isNode) module.exports = api; else root.Facets = api;
})(typeof self !== "undefined" ? self : this, function (P, C) {

  const STALE_DAYS = 7;

  // Normalise to local midnight: comparing raw timestamps would let an
  // article flip to stale partway through the day depending on when it
  // was last saved.
  function dayNumber(value) {
    const d = new Date(value);
    if (isNaN(d)) return null;
    return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  }

  function titleKey(a) { return String(a.title || "").trim().toLowerCase(); }

  function context(articles, todayISO) {
    const titles = new Map();
    for (const a of articles || []) {
      const k = titleKey(a);
      if (!k) continue;                       // untitled is not a collision
      titles.set(k, (titles.get(k) || 0) + 1);
    }
    return { today: dayNumber(todayISO || new Date()), titles };
  }

  function of(a, ctx) {
    const m = P.measure(a);
    const exported = P.platformReady(a).text || "";
    const urls = exported.match(/\bhttps?:\/\/\S+/g) || [];

    // Length first: it is the more actionable of the two block causes.
    let blockReason = "";
    if (m.over) blockReason = `${m.chars}/${m.limit}`;
    else if (urls.length) blockReason = `${urls.length} link${urls.length === 1 ? "" : "s"}`;

    const todo = /<!--[\s\S]*?TODO[\s\S]*?-->/i.test(a.body || "");

    const updatedDay = dayNumber(a.updated || a.created);
    const age = (ctx.today != null && updatedDay != null) ? ctx.today - updatedDay : 0;
    const stale = a.status !== "posted" && age >= STALE_DAYS;

    const key = titleKey(a);

    return {
      blocked: !!blockReason,
      blockReason,
      todo,
      stale,
      staleDays: age,
      // Gates alone pass articles whose titles still say "TODO:", because
      // comments are stripped on export. Postable must mean postable.
      postable: C.score(a).failing.length === 0 && !todo,
      duplicate: !!key && (ctx.titles.get(key) || 0) > 1,
      expWords: P.wordCount(exported),
      chars: m.chars
    };
  }

  function counts(articles, ctx) {
    const out = { blocked: 0, todo: 0, stale: 0, postable: 0, duplicate: 0 };
    for (const a of articles || []) {
      const f = of(a, ctx);
      for (const k of Object.keys(out)) if (f[k]) out[k]++;
    }
    return out;
  }

  return { of, context, counts, STALE_DAYS };
});
```

- [ ] **Step 5: Run test to verify it passes**

Run: `node test/facets.test.js`
Expected: PASS — `15 checks passed.`

If the frozen-corpus check fails, a definition drifted. Print the per-article table before changing any threshold — the spec's numbers were themselves verified against this corpus.

- [ ] **Step 6: Load it and wire the test**

`index.html`, after `shared/checklist.js`: `<script src="shared/facets.js"></script>`
`package.json`: append ` && node test/facets.test.js`.

- [ ] **Step 7: Commit**

```bash
git add shared/facets.js test/facets.test.js test/fixtures/corpus.json index.html package.json
git commit -m "feat: derived article facets (blocked, todo, stale, postable, duplicate)

Computed from exported text, with a frozen-corpus regression asserting
blocked 4, todo 4, stale 7, postable 2, duplicate 2 at an injected date."
```

---

### Task 3: Focus ranking

**Files:**
- Create: `shared/ranking.js`, `test/ranking.test.js`
- Modify: `index.html`, `package.json`

**Interfaces:**
- Consumes: `Checklist.score`, `Facets.context`.
- Produces: `Ranking.focus(articles, todayISO) -> [{key, label, items: [{article, blockers: [string]}]}]`
  Bucket keys in order: `overdue`, `soon`, `readyNoDate`, `inProgress`, `ideas`.

- [ ] **Step 1: Write the failing test**

Create `test/ranking.test.js`:

```js
/* Focus ordering. Boundary cases matter more than the happy path here.
   Run: node test/ranking.test.js */
const assert = require("assert");
const R = require("../shared/ranking.js");

let passed = 0;
function check(name, fn) { fn(); passed++; console.log("  ✓ " + name); }
const TODAY = "2026-07-31";
const art = o => Object.assign(
  { platform: "linkedin", body: "Hook.\n\n#a #b #c", status: "drafting", updated: TODAY, title: "t" }, o);
const bucket = (arts, k) => R.focus(arts, TODAY).find(b => b.key === k);
const titles = b => b.items.map(i => i.article.title);

console.log("focus ranking:");

check("a past date with an unposted article is overdue", () => {
  const a = art({ publishDate: "2026-07-20", title: "late" });
  assert.deepStrictEqual(titles(bucket([a], "overdue")), ["late"]);
});

check("today counts as NEXT 7 DAYS, not overdue", () => {
  const a = art({ publishDate: TODAY, title: "today" });
  assert.strictEqual(bucket([a], "overdue").items.length, 0);
  assert.deepStrictEqual(titles(bucket([a], "soon")), ["today"]);
});

check("exactly 7 days out is still soon; 8 is not", () => {
  const seven = art({ publishDate: "2026-08-07", title: "d7" });
  const eight = art({ publishDate: "2026-08-08", title: "d8" });
  assert.deepStrictEqual(titles(bucket([seven, eight], "soon")), ["d7"]);
});

check("a posted article with a past date is not overdue", () => {
  const a = art({ publishDate: "2026-01-01", status: "posted", title: "done" });
  assert.strictEqual(bucket([a], "overdue").items.length, 0);
});

check("posted articles never appear in any bucket", () => {
  const buckets = R.focus([art({ status: "posted", title: "gone" })], TODAY);
  assert.strictEqual(buckets.reduce((n, b) => n + b.items.length, 0), 0);
});

check("ready without a date lands in readyNoDate", () => {
  const a = art({ status: "ready", title: "needs date" });
  assert.deepStrictEqual(titles(bucket([a], "readyNoDate")), ["needs date"]);
});

check("a dated ready article appears only in its date bucket", () => {
  const a = art({ status: "ready", publishDate: "2026-08-02", title: "scheduled" });
  assert.strictEqual(bucket([a], "readyNoDate").items.length, 0);
  assert.deepStrictEqual(titles(bucket([a], "soon")), ["scheduled"]);
});

check("ideas collapse into their own bucket", () => {
  assert.deepStrictEqual(titles(bucket([art({ status: "idea", title: "spark" })], "ideas")), ["spark"]);
});

check("in-progress orders by gates passed, most complete first", () => {
  const good = art({ title: "good", body: "Hook.\n\n#a #b #c" });
  const bad  = art({ title: "bad",  body: "Hook.\n\nhttps://x.com no tags" });
  assert.deepStrictEqual(titles(bucket([bad, good], "inProgress")), ["good", "bad"]);
});

check("equal gate scores fall back to most recently updated", () => {
  const older = art({ title: "older", updated: "2026-07-01" });
  const newer = art({ title: "newer", updated: "2026-07-30" });
  assert.deepStrictEqual(titles(bucket([older, newer], "inProgress")), ["newer", "older"]);
});

check("date buckets sort ascending by date", () => {
  const a = art({ publishDate: "2026-08-05", title: "later" });
  const b = art({ publishDate: "2026-08-02", title: "sooner" });
  assert.deepStrictEqual(titles(bucket([a, b], "soon")), ["sooner", "later"]);
});

check("blockers name the failing gates", () => {
  const a = art({ title: "x", body: "Hook.\n\nhttps://x.com" });
  const item = bucket([a], "inProgress").items[0];
  assert.ok(item.blockers.length > 0);
  assert.ok(item.blockers.some(b => /link/i.test(b)));
});

check("undated ready articles are told they need a date", () => {
  const a = art({ status: "ready", title: "x" });
  assert.ok(bucket([a], "readyNoDate").items[0].blockers.some(b => /date/i.test(b)));
});

check("every bucket is returned even when empty", () => {
  const keys = R.focus([], TODAY).map(b => b.key);
  assert.deepStrictEqual(keys, ["overdue", "soon", "readyNoDate", "inProgress", "ideas"]);
});

console.log(`\n${passed} checks passed.\n`);
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node test/ranking.test.js`
Expected: FAIL — `Cannot find module '../shared/ranking.js'`

- [ ] **Step 3: Write the implementation**

Create `shared/ranking.js`:

```js
/* ============================================================
   Article Studio — Focus ordering
   Answers "what do I finish next". Posted and archived work never
   appears; filters never apply, because a filter silently hiding an
   overdue article would defeat the tab.
   ============================================================ */
(function (root, factory) {
  const isNode = typeof module === "object" && module.exports;
  const C = isNode ? require("./checklist.js") : root.Checklist;
  const api = factory(C);
  if (isNode) module.exports = api; else root.Ranking = api;
})(typeof self !== "undefined" ? self : this, function (C) {

  const SOON_DAYS = 7;

  function dayNumber(value) {
    const d = new Date(value);
    if (isNaN(d)) return null;
    return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  }

  const BUCKETS = [
    { key: "overdue",     label: "Overdue" },
    { key: "soon",        label: "Next 7 days" },
    { key: "readyNoDate", label: "Ready, no date" },
    { key: "inProgress",  label: "In progress" },
    { key: "ideas",       label: "Ideas" }
  ];

  function blockersFor(a, bucketKey) {
    const out = C.score(a).failing.slice();
    if (bucketKey === "readyNoDate") out.unshift("publish date");
    return out;
  }

  function focus(articles, todayISO) {
    const today = dayNumber(todayISO || new Date());
    const groups = {}; BUCKETS.forEach(b => groups[b.key] = []);

    for (const a of articles || []) {
      if (a.status === "posted") continue;
      const day = a.publishDate ? dayNumber(a.publishDate) : null;
      let key;
      if (day != null && day < today) key = "overdue";
      else if (day != null && day <= today + SOON_DAYS) key = "soon";
      else if (day != null) key = "inProgress";        // scheduled far out
      else if (a.status === "ready") key = "readyNoDate";
      else if (a.status === "idea") key = "ideas";
      else key = "inProgress";
      groups[key].push(a);
    }

    const byDate = (x, y) =>
      String(x.publishDate).localeCompare(String(y.publishDate)) ||
      String(x.title || "").localeCompare(String(y.title || ""));

    // Most nearly finished first; ties broken by most recently touched.
    const byReadiness = (x, y) => {
      const sx = C.score(x), sy = C.score(y);
      return (sy.passed - sy.total) - (sx.passed - sx.total)
        || sy.passed - sx.passed
        || String(y.updated || y.created || "").localeCompare(String(x.updated || x.created || ""));
    };

    return BUCKETS.map(b => {
      const items = groups[b.key];
      items.sort(b.key === "overdue" || b.key === "soon" ? byDate : byReadiness);
      return {
        key: b.key, label: b.label,
        items: items.map(a => ({ article: a, blockers: blockersFor(a, b.key) }))
      };
    });
  }

  return { focus, BUCKETS, SOON_DAYS };
});
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node test/ranking.test.js`
Expected: PASS — `14 checks passed.`

- [ ] **Step 5: Load it and wire the test**

`index.html`, after `shared/facets.js`: `<script src="shared/ranking.js"></script>`
`package.json`: append ` && node test/ranking.test.js`.

- [ ] **Step 6: Commit**

```bash
git add shared/ranking.js test/ranking.test.js index.html package.json
git commit -m "feat: Focus ranking — overdue, soon, ready-no-date, in-progress, ideas"
```

---

### Task 4: Collections and the object-sidecar server fix

**The trap:** both sidecar directions coerce to arrays, so `{version, collections}` would be written as `[]`. Fix read and write together, or the index is destroyed on first save.

**Files:**
- Create: `shared/collections.js`, `test/collections.test.js`
- Modify: `server.js:224,262,268,476`, `app/bridge.js:206`, `index.html`, `package.json`

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `Collections.parse(raw) -> {version, collections}` — never throws.
  - `Collections.isArchived(index, file) -> boolean`
  - `Collections.archive(index, file) -> newIndex` / `Collections.unarchive(index, file) -> newIndex`
  - `Collections.membership(index, file) -> [collectionId]`
  - `Collections.prune(index, knownFiles) -> newIndex`
  - `Collections.userCollections(index) -> [{id,label,items}]` (excludes `_archive`)
  - `Collections.ARCHIVE_ID = "_archive"`, `Collections.EMPTY`

All mutators return new objects — the codebase's immutability rule.

- [ ] **Step 1: Write the failing test**

Create `test/collections.test.js`:

```js
/* index.json — grouping and archive membership. Must never throw on bad
   input and must never mutate its argument.
   Run: node test/collections.test.js */
const assert = require("assert");
const Col = require("../shared/collections.js");

let passed = 0;
function check(name, fn) { fn(); passed++; console.log("  ✓ " + name); }

console.log("collections:");

check("parse returns the empty index for missing or junk input", () => {
  assert.deepStrictEqual(Col.parse(null), Col.EMPTY);
  assert.deepStrictEqual(Col.parse(""), Col.EMPTY);
  assert.deepStrictEqual(Col.parse("{ not json"), Col.EMPTY);
  assert.deepStrictEqual(Col.parse("[]"), Col.EMPTY, "an array is the wrong shape");
  assert.deepStrictEqual(Col.parse('{"collections":"nope"}'), Col.EMPTY);
});

check("parse accepts an object or an already-parsed value", () => {
  const raw = '{"version":1,"collections":[{"id":"a","label":"A","items":["x.md"]}]}';
  assert.strictEqual(Col.parse(raw).collections.length, 1);
  assert.strictEqual(Col.parse(JSON.parse(raw)).collections.length, 1);
});

check("an unknown version still loads its collections", () => {
  const idx = Col.parse('{"version":99,"collections":[{"id":"a","items":["x.md"]}]}');
  assert.strictEqual(idx.collections.length, 1);
});

check("malformed entries are dropped, good ones kept", () => {
  const idx = Col.parse('{"collections":[{"id":"ok","items":["x.md"]},{"noId":true},"junk"]}');
  assert.strictEqual(idx.collections.length, 1);
  assert.strictEqual(idx.collections[0].id, "ok");
});

check("archive adds membership without mutating the input", () => {
  const before = Col.EMPTY;
  const after = Col.archive(before, "x.md");
  assert.strictEqual(Col.isArchived(after, "x.md"), true);
  assert.strictEqual(Col.isArchived(before, "x.md"), false, "input must not be mutated");
});

check("archiving twice does not duplicate the entry", () => {
  let idx = Col.archive(Col.EMPTY, "x.md");
  idx = Col.archive(idx, "x.md");
  const arch = idx.collections.find(c => c.id === Col.ARCHIVE_ID);
  assert.deepStrictEqual(arch.items, ["x.md"]);
});

check("unarchive removes it and is safe on an unknown file", () => {
  const idx = Col.unarchive(Col.archive(Col.EMPTY, "x.md"), "x.md");
  assert.strictEqual(Col.isArchived(idx, "x.md"), false);
  assert.doesNotThrow(() => Col.unarchive(Col.EMPTY, "ghost.md"));
});

check("prune drops entries whose files are gone", () => {
  let idx = Col.parse('{"collections":[{"id":"a","items":["keep.md","gone.md"]}]}');
  idx = Col.prune(idx, ["keep.md"]);
  assert.deepStrictEqual(idx.collections[0].items, ["keep.md"]);
});

check("prune keeps an empty user collection but drops an empty archive", () => {
  let idx = Col.parse('{"collections":[{"id":"a","items":["gone.md"]},{"id":"_archive","items":["gone.md"]}]}');
  idx = Col.prune(idx, []);
  assert.ok(idx.collections.find(c => c.id === "a"), "a named collection survives being emptied");
  assert.ok(!idx.collections.find(c => c.id === Col.ARCHIVE_ID), "archive is implicit when empty");
});

check("membership lists every collection holding the file", () => {
  const idx = Col.parse('{"collections":[{"id":"a","items":["x.md"]},{"id":"b","items":["x.md"]}]}');
  assert.deepStrictEqual(Col.membership(idx, "x.md").sort(), ["a", "b"]);
});

check("userCollections hides the archive", () => {
  const idx = Col.archive(Col.parse('{"collections":[{"id":"a","label":"A","items":[]}]}'), "x.md");
  assert.deepStrictEqual(Col.userCollections(idx).map(c => c.id), ["a"]);
});

check("a round-trip through JSON is stable", () => {
  const idx = Col.archive(Col.EMPTY, "x.md");
  assert.deepStrictEqual(Col.parse(JSON.stringify(idx)), idx);
});

console.log(`\n${passed} checks passed.\n`);
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node test/collections.test.js`
Expected: FAIL — `Cannot find module '../shared/collections.js'`

- [ ] **Step 3: Write the implementation**

Create `shared/collections.js`:

```js
/* ============================================================
   Article Studio — articles/index.json
   Owns ONLY grouping and order. Everything intrinsic to an article
   (title, status, platform, publishDate) stays in front-matter, so the
   two sources can never disagree — which is the whole reason
   shared/frontmatter.js exists.

   `_archive` is a reserved collection id, not a separate mechanism:
   archiving is membership, so un-archiving is one removal.
   Later, each collection id becomes a real directory name.
   ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Collections = api;
})(typeof self !== "undefined" ? self : this, function () {

  const ARCHIVE_ID = "_archive";
  const VERSION = 1;
  const EMPTY = Object.freeze({ version: VERSION, collections: [] });

  const clone = idx => ({
    version: idx.version || VERSION,
    collections: idx.collections.map(c => ({ id: c.id, label: c.label, items: c.items.slice() }))
  });

  /* Never throws. An unrecognised shape yields EMPTY rather than a
     partially-understood index, because callers write what they read. */
  function parse(raw) {
    let value = raw;
    if (typeof raw === "string") {
      try { value = JSON.parse(raw); } catch (e) { return EMPTY; }
    }
    if (!value || typeof value !== "object" || Array.isArray(value)) return EMPTY;
    if (!Array.isArray(value.collections)) return EMPTY;
    const collections = value.collections
      .filter(c => c && typeof c === "object" && typeof c.id === "string" && c.id)
      .map(c => ({
        id: c.id,
        label: typeof c.label === "string" ? c.label : c.id,
        items: Array.isArray(c.items) ? c.items.filter(f => typeof f === "string") : []
      }));
    return { version: typeof value.version === "number" ? value.version : VERSION, collections };
  }

  function addTo(idx, collectionId, file, label) {
    const next = clone(idx);
    let col = next.collections.find(c => c.id === collectionId);
    if (!col) { col = { id: collectionId, label: label || collectionId, items: [] }; next.collections.push(col); }
    if (!col.items.includes(file)) col.items.push(file);
    return next;
  }

  function removeFrom(idx, collectionId, file) {
    const next = clone(idx);
    const col = next.collections.find(c => c.id === collectionId);
    if (col) col.items = col.items.filter(f => f !== file);
    if (col && col.id === ARCHIVE_ID && !col.items.length) {
      next.collections = next.collections.filter(c => c.id !== ARCHIVE_ID);
    }
    return next;
  }

  const archive   = (idx, file) => addTo(idx, ARCHIVE_ID, file, "Archive");
  const unarchive = (idx, file) => removeFrom(idx, ARCHIVE_ID, file);
  const isArchived = (idx, file) => membership(idx, file).includes(ARCHIVE_ID);

  function membership(idx, file) {
    return idx.collections.filter(c => c.items.includes(file)).map(c => c.id);
  }

  /* Drop entries for files that no longer exist. An emptied *named*
     collection is kept — you created it deliberately — but an empty
     archive is removed, since archive membership is the only thing that
     makes it exist. */
  function prune(idx, knownFiles) {
    const known = new Set(knownFiles || []);
    const next = clone(idx);
    next.collections = next.collections
      .map(c => ({ ...c, items: c.items.filter(f => known.has(f)) }))
      .filter(c => c.id !== ARCHIVE_ID || c.items.length);
    return next;
  }

  const userCollections = idx => idx.collections.filter(c => c.id !== ARCHIVE_ID);

  return { parse, archive, unarchive, isArchived, membership, prune, userCollections,
           addTo, removeFrom, ARCHIVE_ID, VERSION, EMPTY };
});
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node test/collections.test.js`
Expected: PASS — `12 checks passed.`

- [ ] **Step 5: Teach the server about object sidecars**

In `server.js`, above `readJsonSidecar` (`:472`):

```js
// Sidecars that are objects, not arrays. The array-coercion below is a
// safety net against writing garbage; without this set it would silently
// write [] over index.json and destroy every collection.
const OBJECT_SIDECARS = new Set(["index.json"]);
```

Replace `readJsonSidecar` (`:472-478`):

```js
function readJsonSidecar(name, fallback) {
  try {
    const full = path.join(ARTICLES_DIR, name);
    const value = JSON.parse(fs.readFileSync(full, "utf8"));
    if (OBJECT_SIDECARS.has(name)) {
      return (value && typeof value === "object" && !Array.isArray(value)) ? value : fallback;
    }
    return Array.isArray(value) ? value : fallback;
  } catch (e) { return fallback; }
}
```

In `handleMetaFile`, extend the whitelist (`:262`) and the write coercion (`:268`):

```js
  const allowed = new Set(["people.json", "tagsets.json", "writing-skills.json", "voice.md", "index.json"]);
```

```js
  const text = name.endsWith(".json")
    ? JSON.stringify(coerceSidecar(name, payload.value), null, 2)
    : String(payload.text || "");
```

and add beside it:

```js
// Object sidecars keep their shape; everything else stays array-only.
function coerceSidecar(name, value) {
  if (OBJECT_SIDECARS.has(name)) {
    return (value && typeof value === "object" && !Array.isArray(value)) ? value : { version: 1, collections: [] };
  }
  return Array.isArray(value) ? value : [];
}
```

Add to the `/api/articles` payload (`:224`):

```js
    collections: readJsonSidecar("index.json", { version: 1, collections: [] }),
```

- [ ] **Step 6: Prove the round-trip survives the server**

Restart the backend, then:

```bash
curl -s -X PUT http://localhost:8765/api/meta/index.json \
  -H 'Content-Type: application/json' \
  -d '{"value":{"version":1,"collections":[{"id":"_archive","label":"Archive","items":["probe.md"]}]}}'
cat articles/index.json
curl -s http://localhost:8765/api/articles | node -e 'let d="";process.stdin.on("data",c=>d+=c).on("end",()=>console.log(JSON.stringify(JSON.parse(d).collections)))'
```

Expected: the file contains the object with its `collections` array intact — **not** `[]` — and `/api/articles` returns the same shape.

Then remove the probe file so it doesn't linger: `rm articles/index.json`.

- [ ] **Step 7: Consume it in the bridge**

In `app/bridge.js`, inside `importFromBackendData` (`:206`), after the `voice` line:

```js
  if (data.collections) state.collections = Collections.parse(data.collections);
```

And add a writer beside the existing people sidecar helper (`:73`):

```js
/* index.json mirrored to articles/ so grouping survives a reload and agents
   can see it. Grouping only — never per-article state. */
async function saveCollections() {
  const idx = state.collections || Collections.EMPTY;
  if (backendBridge) {
    try { await apiJson("/api/meta/index.json", { method: "PUT", body: JSON.stringify({ value: idx }) }); }
    catch (e) { toast("Could not save collections.", "bad"); }
  } else if (dirHandle) {
    try {
      const fh = await dirHandle.getFileHandle("index.json", { create: true });
      const w = await fh.createWritable();
      await w.write(JSON.stringify(idx, null, 2));
      await w.close();
    } catch (e) { toast("Could not save collections.", "bad"); }
  }
}
```

In `app/state.js`, add to the initial state (`:2`): `collections: { version: 1, collections: [] }`, and ensure `loadLocal` restores it (mirroring how `people` is handled).

- [ ] **Step 8: Load it and wire the test**

`index.html`, after `shared/ranking.js`: `<script src="shared/collections.js"></script>`
`package.json`: append ` && node test/collections.test.js`.

- [ ] **Step 9: Verify and commit**

Run: `npm test` → all suites green.
Run: `node --check server.js && node --check app/bridge.js && node --check shared/collections.js`

```bash
git add shared/collections.js test/collections.test.js server.js app/bridge.js app/state.js index.html package.json
git commit -m "feat: articles/index.json collections with object-safe sidecar I/O

Both sidecar directions coerced JSON to an array, so an object payload
was silently written as []. Object sidecars now keep their shape on read
and write; arrays still coerce, so garbage is never persisted."
```

---

# PHASE 2 — The sidebar

---

### Task 5: Tab shell and filter state

**Files:**
- Create: `app/sidebar.js`
- Modify: `app/state.js:18`, `index.html`, `styles.css`, `app/render.js:1-50`, `app/main.js`

**Interfaces:**
- Consumes: everything from Phase 1.
- Produces:
  - `renderSidebar()` — the single entry point replacing `renderPlatformFilters()` + `renderLanes()`.
  - `sidebarArticles()` — the filtered, non-archived set for the current tab.
  - Globals: `activeTab` (`"focus"|"all"|"archive"`), `filters` object.

- [ ] **Step 1: Replace the filter globals**

In `app/state.js`, replace `let filterPlatform = "all";` (`:18`) with:

```js
// Sidebar navigation. Filters are in-memory only and reset on reload, so a
// filter set last night can never hide this morning's work.
let activeTab = "focus";                       // "focus" | "all" | "archive"
let filters = { status: [], when: [], needs: [], platform: [], collection: [] };
let filtersOpen = localStorage.getItem("articleStudio.filtersOpen") === "1";
```

- [ ] **Step 2: Replace the sidebar markup**

In `index.html`, replace the `.side-head` + `.filters` + `.lanes` block:

```html
    <aside class="sidebar">
      <div class="side-tabs" id="sideTabs" role="tablist">
        <button data-tab="focus" role="tab" aria-selected="true">Focus</button>
        <button data-tab="all" role="tab" aria-selected="false">All</button>
        <button data-tab="archive" role="tab" aria-selected="false">Archive</button>
      </div>
      <div class="side-head">
        <input class="sb-search" id="search" placeholder="Search articles…" aria-label="Search articles" />
      </div>
      <div class="filter-panel" id="filterPanel"></div>
      <div class="lanes" id="lanes"></div>
    </aside>
```

- [ ] **Step 3: Write `app/sidebar.js`**

Move `visibleArticles` out of `app/render.js` and build the rest around it:

```js
/* ---------------- sidebar: tabs, filters, cards ----------------
   Focus answers "what do I finish next" and deliberately ignores the
   filter rows — a filter silently hiding an overdue article would defeat
   the tab. All and Archive are filterable. */

const FILTER_ROWS = [
  { key: "status", label: "Status", chips: [
    { id: "idea", label: "Idea" }, { id: "drafting", label: "Drafting" },
    { id: "ready", label: "Ready" }, { id: "posted", label: "Posted" }
  ]},
  { key: "when", label: "When", chips: [
    { id: "overdue", label: "Overdue" }, { id: "soon", label: "Next 7d" },
    { id: "later", label: "Later" }, { id: "nodate", label: "No date" }
  ]},
  { key: "needs", label: "Needs work", chips: [
    { id: "blocked", label: "⛔ Blocked" }, { id: "todo", label: "⚠ TODO" },
    { id: "stale", label: "💤 Stale" }, { id: "postable", label: "✓ Postable" }
  ]}
];

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}
function articleFile(a) { return a._file || null; }
function isArchived(a) {
  const f = articleFile(a);
  return !!f && Collections.isArchived(state.collections || Collections.EMPTY, f);
}

function whenBucket(a, today) {
  if (!a.publishDate) return "nodate";
  if (a.publishDate < today) return "overdue";
  const d = new Date(today); d.setDate(d.getDate() + 7);
  const soonEnd = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
  return a.publishDate <= soonEnd ? "soon" : "later";
}

/* Within a row: OR. Across rows: AND.
   Chip counts call this with a probe filter set (this row replaced by the
   single chip), so a count shows what clicking that chip would reveal. */
function matches(a, f, ctx, today) {
  const st = f.status;
  if (st.length && !st.includes(a.status)) return false;
  const wh = f.when;
  if (wh.length && !wh.includes(whenBucket(a, today))) return false;
  const nd = f.needs;
  if (nd.length) {
    const facets = Facets.of(a, ctx);
    if (!nd.some(k => facets[k])) return false;
  }
  const pl = f.platform;
  if (pl.length && !pl.includes(a.platform)) return false;
  const cl = f.collection;
  if (cl.length) {
    const file = articleFile(a);
    const mine = file ? Collections.membership(state.collections || Collections.EMPTY, file) : [];
    if (!cl.some(id => mine.includes(id))) return false;
  }
  if (searchText) {
    const hay = (a.title + " " + a.body + " " + (a.tags||[]).join(" ")).toLowerCase();
    if (!hay.includes(searchText)) return false;
  }
  return true;
}

function tabArticles() {
  const archived = activeTab === "archive";
  return state.articles.filter(a => isArchived(a) === archived);
}

function sidebarArticles() {
  const today = todayISO();
  const pool = tabArticles();
  const ctx = Facets.context(pool, today);
  return pool.filter(a => matches(a, filters, ctx, today));
}
```

Rendering follows in Task 6; this step ends with `renderSidebar()` delegating to `renderLanes()` so the app still boots.

- [ ] **Step 4: Delete the old sidebar code from `render.js`**

Remove `renderPlatformFilters` (`:4-10`) and `visibleArticles` (`:12-21`). Change `renderAll` (`:2`) to:

```js
function renderAll() { renderSidebar(); renderInspector(); }
```

- [ ] **Step 5: Wire the tabs**

In `app/main.js`, beside the inspector tab wiring:

```js
$$("#sideTabs button").forEach(b => b.onclick = () => {
  activeTab = b.dataset.tab;
  $$("#sideTabs button").forEach(x => x.setAttribute("aria-selected", String(x === b)));
  renderSidebar();
});
```

Load `app/sidebar.js` in `index.html` after `app/render.js`.

- [ ] **Step 6: Verify the app still boots**

Run: `node /private/tmp/.../scratchpad/boot.js` (the DOM-stub harness from the previous arc).
Expected: all scripts execute, no null element lookups.

- [ ] **Step 7: Commit**

```bash
git add app/sidebar.js app/state.js app/render.js app/main.js index.html
git commit -m "refactor: extract sidebar to app/sidebar.js with tab + filter state"
```

---

### Task 6: Filter rows, cards and badges

**Files:**
- Modify: `app/sidebar.js`, `styles.css`

- [ ] **Step 1: Render the filter panel**

Append to `app/sidebar.js`:

```js
function activeFilterCount() {
  return Object.values(filters).reduce((n, arr) => n + arr.length, 0);
}

/* A row renders only when it can discriminate: with every article on one
   platform, a platform row would be one live chip beside four dead ones. */
function dynamicRows() {
  const rows = FILTER_ROWS.slice();
  const pool = tabArticles();
  const plats = [...new Set(pool.map(a => a.platform))];
  if (plats.length > 1) {
    rows.push({ key: "platform", label: "Platform",
      chips: plats.map(p => ({ id: p, label: (PLATFORMS[p] || {}).label || p })) });
  }
  const cols = Collections.userCollections(state.collections || Collections.EMPTY);
  if (cols.length) {
    rows.push({ key: "collection", label: "Collection",
      chips: cols.map(c => ({ id: c.id, label: c.label })) });
  }
  return rows;
}

function renderFilterPanel() {
  const panel = $("#filterPanel");
  if (!panel) return;
  if (activeTab === "focus") { panel.innerHTML = ""; return; }   // Focus ignores filters

  const today = todayISO();
  const pool = tabArticles();
  const ctx = Facets.context(pool, today);
  const n = activeFilterCount();

  const rows = dynamicRows().map(row => {
    const chips = row.chips.map(chip => {
      // Count as if this row's other selections were not applied, so the
      // number shows what clicking would actually reveal.
      const count = pool.filter(a => {
        const probe = { ...filters, [row.key]: [chip.id] };
        return matches(a, probe, ctx, today);
      }).length;
      const on = filters[row.key].includes(chip.id);
      const dead = count === 0 && !on;
      return `<button class="fchip ${on ? "on" : ""} ${dead ? "dead" : ""}"
        data-row="${row.key}" data-chip="${chip.id}" ${dead ? "disabled" : ""}
        aria-pressed="${on}">${chip.label} <b>${count}</b></button>`;
    }).join("");
    return `<div class="frow"><div class="frow-label">${row.label}</div>
      <div class="frow-chips">${chips}</div></div>`;
  }).join("");

  panel.innerHTML = `
    <button class="filter-head" id="filterToggle" aria-expanded="${filtersOpen}">
      <span>Filters</span>
      ${n ? `<span class="fcount">${n}</span>` : ""}
      <span class="fcaret">${filtersOpen ? "▾" : "▸"}</span>
    </button>
    ${filtersOpen ? `<div class="frows">
      <div class="fhint">within a row: any · across rows: all</div>
      ${rows}
      ${n ? `<button class="btn ghost sm fclear" id="filterClear">Clear all</button>` : ""}
    </div>` : ""}`;

  $("#filterToggle").onclick = () => {
    filtersOpen = !filtersOpen;
    localStorage.setItem("articleStudio.filtersOpen", filtersOpen ? "1" : "0");
    renderFilterPanel();
  };
  const clear = $("#filterClear");
  if (clear) clear.onclick = () => {
    filters = { status: [], when: [], needs: [], platform: [], collection: [] };
    renderSidebar();
  };
  $$("#filterPanel .fchip:not([disabled])").forEach(c => c.onclick = () => {
    const row = c.dataset.row, id = c.dataset.chip;
    filters[row] = filters[row].includes(id)
      ? filters[row].filter(x => x !== id)
      : filters[row].concat(id);
    renderSidebar();
  });
}
```

- [ ] **Step 2: Render cards with badges**

```js
/* One severity badge per card, highest precedence wins, so cards stay
   scannable. The duplicate marker is orthogonal and may appear alongside. */
function badgeFor(f) {
  if (f.blocked)  return `<span class="badge b-block" title="Cannot publish as-is">⛔ ${esc(f.blockReason)}</span>`;
  if (f.todo)     return `<span class="badge b-todo" title="Unfinished scaffolding in the draft">⚠ TODO</span>`;
  if (f.stale)    return `<span class="badge b-stale" title="Untouched for ${f.staleDays} days">💤 ${f.staleDays}d</span>`;
  if (f.postable) return `<span class="badge b-ok" title="Every gate passes">✓</span>`;
  return "";
}

function cardHtml(a, ctx, extra) {
  const p = PLATFORMS[a.platform] || PLATFORMS.blog;
  const f = Facets.of(a, ctx);
  const sch = scheduleChip(a);
  return `<div class="card ${a.id === currentId ? "sel" : ""}" data-id="${a.id}">
    <div class="c-title">${esc(a.title) || '<span style="color:var(--text-dim2)">Untitled</span>'}</div>
    <div class="c-meta">
      <span class="pill" style="border-color:${p.color};color:${p.color}">${p.label}</span>
      <span>${f.expWords} words</span>
      ${sch ? `<span class="sch-chip ${sch.cls}">${sch.label}</span>` : ""}
      ${badgeFor(f)}
      ${f.duplicate ? '<span class="badge b-dupe" title="Another article has this exact title">⧉ dupe</span>' : ""}
    </div>
    ${extra || ""}
  </div>`;
}
```

- [ ] **Step 3: Render the three tabs**

```js
function renderSidebar() {
  $$("#sideTabs button").forEach(b => b.setAttribute("aria-selected", String(b.dataset.tab === activeTab)));
  renderFilterPanel();
  const lanes = $("#lanes");
  const today = todayISO();
  lanes.innerHTML = activeTab === "focus" ? focusHtml(today) : listHtml(today);
  $$("#lanes .card").forEach(c => c.onclick = () => { currentId = c.dataset.id; renderSidebar(); openEditor(); });
  const ideas = $("#focusIdeas");
  if (ideas) ideas.onclick = () => { activeTab = "all"; filters.status = ["idea"]; renderSidebar(); };
}

function focusHtml(today) {
  const pool = state.articles.filter(a => !isArchived(a));
  const ctx = Facets.context(pool, today);
  const buckets = Ranking.focus(pool, today);
  let html = "";
  for (const b of buckets) {
    if (!b.items.length) continue;
    if (b.key === "ideas") {
      html += `<button class="lane-more" id="focusIdeas">${b.items.length} idea${b.items.length===1?"":"s"} →</button>`;
      continue;
    }
    const cls = b.key === "overdue" ? "over" : "";
    html += `<div class="lane-head ${cls}"><span>${b.key === "overdue" ? "⚠ " : ""}${b.label}</span>
      <span class="count">${b.items.length}</span></div>`;
    for (const it of b.items) {
      const needs = it.blockers.length
        ? `<div class="c-needs">needs: ${esc(it.blockers.slice(0, 2).join(", "))}${it.blockers.length > 2 ? ` +${it.blockers.length - 2}` : ""}</div>`
        : "";
      html += cardHtml(it.article, ctx, needs);
    }
  }
  return html || `<div class="empty-hint">Nothing waiting.<br/>Everything is posted or archived.</div>`;
}

function listHtml(today) {
  const arts = sidebarArticles();
  const ctx = Facets.context(tabArticles(), today);
  let html = "";
  for (const st of STATUSES) {
    const inLane = arts.filter(a => a.status === st.key);
    if (!inLane.length) continue;
    html += `<div class="lane-head"><span class="swatch" style="background:${st.color}"></span>${st.label}
      <span class="count">${inLane.length}</span></div>`;
    for (const a of inLane) html += cardHtml(a, ctx);
  }
  if (!html) {
    html = activeFilterCount()
      ? `<div class="empty-hint">No articles match these filters.<br/><b>Clear all</b> to see everything.</div>`
      : activeTab === "archive"
        ? `<div class="empty-hint">Archive is empty.<br/>🗑 on an article moves it here.</div>`
        : `<div class="empty-hint">No articles yet.<br/>Hit <b>New article</b> to start.</div>`;
  }
  return html;
}
```

- [ ] **Step 4: Style it**

Append to `styles.css`:

```css
  /* ---------- sidebar tabs ---------- */
  .side-tabs { display: flex; border-bottom: 1px solid var(--line); }
  .side-tabs button {
    flex: 1; background: transparent; border: none; color: var(--text-dim);
    padding: 10px 4px; font-size: 12px; font-weight: 600; border-bottom: 2px solid transparent;
  }
  .side-tabs button[aria-selected="true"] { color: var(--text); border-bottom-color: var(--accent); }

  /* ---------- filter panel ---------- */
  .filter-panel { border-bottom: 1px solid var(--line); }
  .filter-head {
    display: flex; align-items: center; gap: 8px; width: 100%;
    background: transparent; border: none; color: var(--text-dim);
    padding: 8px 14px; font-size: 11px; font-weight: 700;
    text-transform: uppercase; letter-spacing: .5px;
  }
  .filter-head:hover { color: var(--text); }
  .filter-head .fcount {
    background: var(--accent); color: #221200; border-radius: 10px;
    padding: 0 6px; font-size: 10px;
  }
  .filter-head .fcaret { margin-left: auto; }
  .frows { padding: 0 14px 10px; }
  .fhint { font-size: 10px; color: var(--text-dim2); margin-bottom: 8px; }
  .frow { margin-bottom: 9px; }
  .frow-label {
    font-size: 10px; text-transform: uppercase; letter-spacing: .5px;
    color: var(--text-dim2); font-weight: 700; margin-bottom: 4px;
  }
  .frow-chips { display: flex; flex-wrap: wrap; gap: 4px; }
  .fchip {
    font-size: 11px; padding: 3px 8px; border-radius: 20px; background: transparent;
    border: 1px solid var(--line-2); color: var(--text-dim); transition: .12s;
  }
  .fchip b { color: var(--text-dim2); font-weight: 700; margin-left: 2px; }
  .fchip:hover:not([disabled]) { border-color: var(--accent); color: var(--text); }
  .fchip.on { background: var(--panel-2); color: var(--text); border-color: var(--accent); }
  .fchip.on b { color: var(--accent); }
  .fchip.dead { opacity: .32; cursor: default; }
  .fclear { width: 100%; margin-top: 4px; }

  /* ---------- card badges ---------- */
  .badge {
    font-size: 10px; font-weight: 700; padding: 1px 6px; border-radius: 20px;
    border: 1px solid transparent; white-space: nowrap;
  }
  .b-block { color: var(--danger); border-color: var(--danger); }
  .b-todo  { color: var(--draft); border-color: var(--draft); }
  .b-stale { color: var(--text-dim2); border-color: var(--line-2); }
  .b-ok    { color: var(--ready); border-color: var(--ready); }
  .b-dupe  { color: var(--idea); border-color: var(--idea); }
  .c-needs { font-size: 10.5px; color: var(--text-dim2); margin-top: 5px; line-height: 1.4; }
  .lane-head.over { color: var(--danger); }
  .lane-more {
    display: block; width: calc(100% - 4px); margin: 8px 2px; padding: 7px;
    background: transparent; border: 1px dashed var(--line-2); border-radius: 8px;
    color: var(--text-dim2); font-size: 11.5px;
  }
  .lane-more:hover { border-color: var(--accent); color: var(--text); }
```

- [ ] **Step 5: Verify in the browser**

Back up first: `cp -R articles "$SCRATCH/articles-backup"`.

Reload `:8765`. Expected, against your real corpus:

- **Focus** opens by default. `Next 7 days` holds `cognee-hackathon` with `✓`. `In progress` is ordered most-complete-first. Ideas collapse to a `2 ideas →` row.
- **All** shows status lanes. The `NEEDS WORK` row reads `⛔ Blocked 4 · ⚠ TODO 4 · 💤 Stale 7 · ✓ Postable 2`.
- **PLATFORM row is absent** (all 9 are LinkedIn). **COLLECTION row is absent** (none defined).
- `clickhouse-trigger-hackathon` shows `⛔ 4011/3000` in the Ready lane.
- Both BRM Sommerfest cards show `⛔ 3 links` and `⧉ dupe`.
- Clicking `⛔ Blocked` leaves 4 cards; adding `[Ready]` narrows to 1.
- Zero-count chips are dimmed and unclickable.

Check `list_console_messages` — expected empty.

- [ ] **Step 6: Commit**

```bash
git add app/sidebar.js styles.css
git commit -m "feat: facet filter rows with live counts, Focus buckets, card badges"
```

---

### Task 7: Archive and safe delete

**Files:**
- Modify: `app/articles.js:87`, `app/sidebar.js`, `app/main.js`, `styles.css`

- [ ] **Step 1: Replace `deleteCurrent`**

In `app/articles.js`, replace `deleteCurrent` (`:87-98`):

```js
/* 🗑 archives an active article and hard-deletes an already-archived one.
   articles/ is gitignored with no backups, so destruction takes two
   deliberate steps. */
async function deleteCurrent() {
  const a = current();
  if (!a) return;
  isArchived(a) ? await destroyArticle(a) : await archiveArticle(a);
}

async function archiveArticle(a) {
  let file = a._file;
  if (!file) {                       // never saved — give it a file first
    await writeArticleFile(a);
    file = a._file;
    if (!file) return toast("Could not archive: article has no file yet.", "bad");
  }
  state.collections = Collections.archive(state.collections || Collections.EMPTY, file);
  await saveCollections();
  saveLocal();
  renderSidebar();
  closeEditor();
  currentId = null;
  toastUndo(`Archived “${a.title || "Untitled"}”.`, async () => {
    state.collections = Collections.unarchive(state.collections, file);
    await saveCollections();
    saveLocal(); renderSidebar();
    toast("Restored.", "good");
  });
}

async function destroyArticle(a) {
  const name = a.title || "Untitled";
  if (!confirm(`Permanently delete “${name}”?\n\nThis removes ${a._file || "its file"} from disk. There are no backups.`)) return;
  deleteArticleFile(a);
  state.articles = state.articles.filter(x => x.id !== a.id);
  if (a._file) state.collections = Collections.prune(state.collections || Collections.EMPTY,
    state.articles.map(x => x._file).filter(Boolean));
  await saveCollections();
  currentId = null;
  saveLocal(); renderSidebar(); closeEditor();
  toast("Deleted permanently.");
}
```

- [ ] **Step 2: Add the Undo toast**

In `app/export.js` beside `toast`:

```js
/* A toast with one action. Used for reversible destructive steps, where a
   confirm dialog would be friction and a plain toast would be a dead end. */
function toastUndo(msg, onUndo) {
  const t = document.createElement("div");
  t.className = "toast";
  t.innerHTML = `<span>${esc(msg)}</span>`;
  const b = document.createElement("button");
  b.className = "toast-action"; b.textContent = "Undo";
  b.onclick = () => { t.remove(); onUndo(); };
  t.appendChild(b);
  $("#toasts").appendChild(t);
  setTimeout(() => { t.style.opacity = "0"; t.style.transition = ".3s"; }, 6000);
  setTimeout(() => t.remove(), 6400);
}
```

```css
  .toast-action {
    background: transparent; border: 1px solid var(--accent); color: var(--accent);
    border-radius: 6px; padding: 2px 9px; font-size: 12px; font-weight: 600; margin-left: 10px;
  }
  .toast-action:hover { background: var(--accent); color: #221200; }
```

- [ ] **Step 3: Make the button say what it does**

In `openEditor()` (`app/render.js`), after the agent-button block:

```js
  // 🗑 means archive on an active article and permanent deletion on an
  // archived one — say which, so the icon is never ambiguous.
  const del = $("#deleteBtn");
  if (del) {
    const archived = isArchived(a);
    del.title = archived ? "Delete permanently (no backups)" : "Archive this article";
    del.textContent = archived ? "🗑" : "📥";
  }
```

- [ ] **Step 4: Verify on a throwaway probe**

Back up `articles/` to the scratchpad first. Then in the browser:

1. New article, title `ZZ probe`, type a line so it saves.
2. 🗑 (shows 📥) → toast `Archived “ZZ probe”. [Undo]`; card leaves All.
3. Archive tab → the card is there.
4. Undo → it returns to All. Confirm `articles/index.json` no longer lists it.
5. Archive it again, open it in Archive, 🗑 → confirm dialog names it and mentions no backups.
6. Confirm → gone from the app; `ls articles/` shows the `.md` removed and `index.json` pruned.

Then verify nothing else moved:

```bash
diff -rq articles "$SCRATCH/articles-backup" | grep -v "ZZ probe\|index.json"
```

Expected: no output.

- [ ] **Step 5: Commit**

```bash
git add app/articles.js app/render.js app/export.js app/sidebar.js styles.css
git commit -m "feat: archive-before-delete with undo; permanent delete only from Archive"
```

---

### Task 8: Documentation and final verification

**Files:** `docs/ARCHITECTURE.md`, `README.md`, `HANDOFF.md`

- [ ] **Step 1: Update the module map**

Add to the `docs/ARCHITECTURE.md` table:

```markdown
| `shared/checklist.js` | Pre-publish gates, shared by the Guidance tab, facets and ranking |
| `shared/facets.js` | Derived properties: blocked / todo / stale / postable / duplicate |
| `shared/ranking.js` | Focus bucket assignment and order |
| `shared/collections.js` | `articles/index.json` — grouping, order, archive membership |
| `app/sidebar.js` | Tabs, filter rows, card rendering |
```

Update the load order line to:

```
frontmatter → unicode → platform → checklist → facets → ranking → collections
→ config → state → bridge → articles → render → sidebar → toolbar → agents → export → main
```

Add to the `articles/` constraints section:

```markdown
- **`index.json` is an object sidecar.** Unlike the other sidecars it is
  `{version, collections}`, not an array. `server.js` keeps object shape for names in
  `OBJECT_SIDECARS`; array coercion still applies to everything else.
```

- [ ] **Step 2: Document the navigation in `README.md`**

```markdown
## Finding your way around

**Focus** answers "what do I publish next": overdue first, then the next seven days, then
ready-but-undated, then drafts ordered by how close they are to passing their gates. Each
card names what is blocking it. Posted and archived work never appears.

**All** is everything, grouped by status, with filter rows that combine — within a row any,
across rows all. Every chip shows a live count, and chips matching nothing are dimmed.
Rows appear only when they can discriminate: the platform row stays hidden until you have
a second platform.

**NEEDS WORK** is computed, not stored:

| Chip | Means |
|---|---|
| ⛔ Blocked | Over 3000 characters, or a URL that survives into the body |
| ⚠ TODO | Unfinished `<!-- TODO … -->` scaffolding |
| 💤 Stale | Untouched for 7+ days |
| ✓ Postable | Every gate passes and no scaffolding remains |

Cards also mark `⧉ dupe` when another article shares the exact title, and show **exported**
word counts — what actually publishes, not what the draft file contains.

**Archive** holds cleared work. 🗑 on an active article archives it (with Undo); permanent
deletion is only offered inside Archive, because `articles/` has no backups.
```

- [ ] **Step 3: Full verification**

```bash
npm test
for f in server.js app/*.js shared/*.js scripts/*.js; do node --check "$f" || echo "FAIL $f"; done
node scripts/measure-post.js articles/cognee-hackathon.md
```

Expected: 8 suites green; no syntax output; cognee still `2962/3000`, `hook 59/210`.

Then the browser click-through, including the Phase-1 regressions: publish modal all four segments, calendar, all five inspector tabs, rail actions — plus the new tabs, filters and archive. Console empty.

- [ ] **Step 4: Re-index and commit**

```bash
graphify update .
git add docs/ARCHITECTURE.md README.md HANDOFF.md
git commit -m "docs: article navigation — tabs, facets, collections"
```

---

## Out of scope

Physical folder migration (collections stay logical), command palette, zen mode,
drag-to-reorder, bulk multi-select, and merging the two BRM Sommerfest articles — the
`⧉ dupe` badge surfaces them; resolving them is an editorial decision.

Still open from earlier arcs: `.ics` line folding, modal a11y, alt-text storage,
`publishDate` having no time component, article version history.

## Self-review notes

- **Spec coverage:** tabs → Tasks 5–6; ranking → 3; facets → 2; filters → 6; collections
  and the sidecar trap → 4; archive/delete → 7; gate fix → 1.
- **Naming consistency:** `Checklist.score/itemsFor`, `Facets.of/context/counts`,
  `Ranking.focus`, `Collections.archive/unarchive/isArchived/prune`,
  `renderSidebar/sidebarArticles/tabArticles` — used identically throughout.
- **Ordering constraint:** `checklist → facets → ranking` (facets need checklist for
  `postable`; ranking needs checklist for ordering). `app/main.js` stays last.
- **Verified before planning:** the array-coercion trap in Task 4 was reproduced against
  `server.js`, not assumed; the five facet counts in Task 2's fixture were measured
  against the live corpus.
