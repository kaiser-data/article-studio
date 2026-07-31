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
  // No Z suffix: parsed as LOCAL time, so both are unambiguously the same
  // local calendar day in any timezone. A UTC-suffixed 23:59 would be the
  // *next* local day east of Greenwich — a different day, not a different
  // time of day, and the wrong thing to assert here.
  const late = { platform: "linkedin", body: "x", status: "idea", updated: "2026-07-24T23:59:00" };
  const early = { platform: "linkedin", body: "x", status: "idea", updated: "2026-07-24T00:01:00" };
  assert.strictEqual(one(late).stale, one(early).stale,
    "time of day within one local calendar day must not decide staleness");
  assert.strictEqual(one(late).staleDays, one(early).staleDays);
  assert.strictEqual(one(late).staleDays, 7);
});

check("exactly STALE_DAYS old is stale; one day younger is not", () => {
  assert.strictEqual(one({ platform: "linkedin", body: "x", status: "idea", updated: "2026-07-24" }).stale, true);
  assert.strictEqual(one({ platform: "linkedin", body: "x", status: "idea", updated: "2026-07-25" }).stale, false);
});

check("a bare YYYY-MM-DD today is a calendar date, not UTC midnight", () => {
  // `new Date("2026-07-31")` is UTC midnight — the PREVIOUS local day west of
  // Greenwich. The app builds today from local getters, so mis-parsing it
  // would silently shift every staleness age by a day in the Americas.
  const a = { platform: "linkedin", body: "x", status: "idea", updated: "2026-07-24T12:00:00" };
  assert.strictEqual(one(a).staleDays, 7, "7 whole days regardless of timezone");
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
