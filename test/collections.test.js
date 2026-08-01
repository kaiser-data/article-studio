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

check("the shape is an object, not an array", () => {
  // server.js coerces sidecar JSON to arrays; an object index sent through
  // that path without the OBJECT_SIDECARS fix is written as [] — total loss.
  const idx = Col.archive(Col.EMPTY, "x.md");
  assert.ok(!Array.isArray(idx), "index.json must be an object sidecar");
  assert.strictEqual(typeof idx, "object");
  assert.ok(Array.isArray(idx.collections));
});

console.log(`\n${passed} checks passed.\n`);
