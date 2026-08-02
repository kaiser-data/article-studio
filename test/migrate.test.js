/* The migration is the one irreversible moment in this project, so it is
   tested against a real fixture tree rather than mocks. The assertions that
   matter most are the negative ones: nothing deleted, dry-run writes nothing,
   the guard refuses a second run.
   Run: node test/migrate.test.js */
const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { migrate } = require("../scripts/migrate-to-folders.js");

let passed = 0;
function check(name, fn) { fn(); passed++; console.log("  ✓ " + name); }

function fixture() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "as-migrate-"));
  const article = (id, title, images) =>
    `---\ntitle: ${title}\nplatform: linkedin\nstatus: draft\ntags: []\nsummary: \n` +
    `publishDate: \ngroup: \nimages: [${images.join(", ")}]\nimageTags: []\n` +
    `created: 2026-01-01T00:00:00.000Z\nupdated: 2026-01-01T00:00:00.000Z\nid: ${id}\n---\nBody of ${title}.\n`;

  fs.writeFileSync(path.join(dir, "alpha.md"), article("aaa", "Alpha", ["images/a1.png", "images/a2.png"]));
  fs.writeFileSync(path.join(dir, "beta.md"), article("bbb", "Beta", ["images/b1.png"]));
  fs.writeFileSync(path.join(dir, "voice.md"), "voice guide, not an article\n");
  fs.mkdirSync(path.join(dir, "images"));
  for (const n of ["a1.png", "a2.png", "b1.png", "orphan.png"]) {
    fs.writeFileSync(path.join(dir, "images", n), "PNGDATA-" + n);
  }
  fs.writeFileSync(path.join(dir, "index.json"), JSON.stringify({
    version: 1, collections: [{ id: "_archive", label: "Archive", items: ["beta.md"] }]
  }, null, 2));
  return dir;
}
const read = (d, ...p) => fs.readFileSync(path.join(d, ...p), "utf8");
const exists = (d, ...p) => fs.existsSync(path.join(d, ...p));

console.log("migration:");

check("dry run reports the plan and writes NOTHING", () => {
  const dir = fixture();
  const before = JSON.stringify(fs.readdirSync(dir).sort());
  const r = migrate(dir, { apply: false });
  assert.strictEqual(r.moved.length, 2, "two articles planned");
  assert.strictEqual(JSON.stringify(fs.readdirSync(dir).sort()), before, "directory changed");
  assert.ok(!exists(dir, "alpha"), "created a folder during a dry run");
});

check("apply moves each draft into its own folder", () => {
  const dir = fixture();
  migrate(dir, { apply: true });
  assert.ok(exists(dir, "alpha", "article.md"));
  assert.ok(exists(dir, "beta", "article.md"));
  assert.ok(!exists(dir, "alpha.md"), "old flat file left behind");
  assert.ok(read(dir, "alpha", "article.md").includes("Body of Alpha."));
});

check("voice.md is NOT treated as an article", () => {
  const dir = fixture();
  migrate(dir, { apply: true });
  assert.ok(exists(dir, "voice.md"), "voice.md must stay at the top level");
  assert.ok(!exists(dir, "voice"), "voice.md must not get a folder");
});

check("claimed images move into their article's folder", () => {
  const dir = fixture();
  migrate(dir, { apply: true });
  assert.ok(exists(dir, "alpha", "images", "a1.png"));
  assert.ok(exists(dir, "alpha", "images", "a2.png"));
  assert.ok(exists(dir, "beta", "images", "b1.png"));
  assert.strictEqual(read(dir, "alpha", "images", "a1.png"), "PNGDATA-a1.png", "content changed");
});

check("front-matter image paths are NOT rewritten", () => {
  // "images/a1.png" is already correct relative to the new folder.
  const dir = fixture();
  migrate(dir, { apply: true });
  assert.ok(read(dir, "alpha", "article.md").includes("images/a1.png"));
  assert.ok(!read(dir, "alpha", "article.md").includes("alpha/images/a1.png"));
});

check("an orphan image is left exactly where it was", () => {
  const dir = fixture();
  const r = migrate(dir, { apply: true });
  assert.ok(exists(dir, "images", "orphan.png"), "orphan must never be moved or deleted");
  assert.deepStrictEqual(r.orphans, ["orphan.png"]);
});

check("an image claimed by two articles is COPIED, not moved", () => {
  const dir = fixture();
  const alpha = read(dir, "alpha.md").replace("images/a2.png", "images/b1.png");
  fs.writeFileSync(path.join(dir, "alpha.md"), alpha);
  migrate(dir, { apply: true });
  assert.ok(exists(dir, "alpha", "images", "b1.png"), "missing from first claimant");
  assert.ok(exists(dir, "beta", "images", "b1.png"), "missing from second claimant");
});

check("index.json items are rewritten to the new paths", () => {
  const dir = fixture();
  migrate(dir, { apply: true });
  const idx = JSON.parse(read(dir, "index.json"));
  assert.deepStrictEqual(idx.collections[0].items, ["beta/article.md"]);
});

check("a backup is written before anything moves", () => {
  const dir = fixture();
  const r = migrate(dir, { apply: true });
  assert.ok(r.backup && fs.existsSync(r.backup), "no backup directory");
  assert.ok(fs.existsSync(path.join(r.backup, "alpha.md")), "backup missing the original draft");
  assert.ok(fs.existsSync(path.join(r.backup, "images", "a1.png")), "backup missing images");
});

check("NOTHING is deleted — every original file survives in the backup", () => {
  const dir = fixture();
  const originals = ["alpha.md", "beta.md", "voice.md", "index.json",
                     "images/a1.png", "images/a2.png", "images/b1.png", "images/orphan.png"];
  const r = migrate(dir, { apply: true });
  for (const rel of originals) {
    assert.ok(fs.existsSync(path.join(r.backup, rel)), "lost from backup: " + rel);
  }
});

check("the guard refuses to run twice", () => {
  const dir = fixture();
  migrate(dir, { apply: true });
  assert.throws(() => migrate(dir, { apply: true }), /already migrated/i);
});

check("the guard also blocks a dry run on a migrated tree", () => {
  const dir = fixture();
  migrate(dir, { apply: true });
  assert.throws(() => migrate(dir, { apply: false }), /already migrated/i);
});

console.log(`\n${passed} checks passed.\n`);
