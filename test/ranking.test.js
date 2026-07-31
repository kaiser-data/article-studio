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

check("a far-future scheduled article is not lost", () => {
  const a = art({ publishDate: "2026-12-25", title: "xmas" });
  const all = R.focus([a], TODAY).reduce((n, b) => n + b.items.length, 0);
  assert.strictEqual(all, 1, "every unposted article must land in exactly one bucket");
});

check("bucket assignment is timezone-independent for bare dates", () => {
  const a = art({ publishDate: "2026-07-30", title: "yesterday" });
  assert.deepStrictEqual(titles(bucket([a], "overdue")), ["yesterday"]);
});

console.log(`\n${passed} checks passed.\n`);
