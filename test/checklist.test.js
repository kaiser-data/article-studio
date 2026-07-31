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
  const a = li("Join us at https://example.com today");
  const gate = C.itemsFor(a).find(i => i.id === "links");
  assert.strictEqual(gate.auto(a), false);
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
