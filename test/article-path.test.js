/* Layout knowledge lives in exactly one module so the server, the bridge and
   the migration cannot disagree about where an article's files are.

   safeRelPath is the server's traversal defence. It is tested here rather
   than over HTTP because it is the one function in the project that can open
   a path-traversal hole, and a unit test can cover payloads a smoke test
   would not.
   Run: node test/article-path.test.js */
const assert = require("assert");
const P = require("../shared/article-path.js");

let passed = 0;
function check(name, fn) { fn(); passed++; console.log("  ✓ " + name); }

console.log("article paths:");

check("articleDir strips the draft filename", () => {
  assert.strictEqual(P.articleDir("bilt-mobile-hackathon/article.md"), "bilt-mobile-hackathon");
});

check("articleDir understands the OLD flat layout too", () => {
  // The migration and any half-migrated state need this to not explode.
  assert.strictEqual(P.articleDir("bilt-mobile-hackathon.md"), "bilt-mobile-hackathon");
});

check("draftPath builds the foldered path", () => {
  assert.strictEqual(P.draftPath("bilt-mobile-hackathon"), "bilt-mobile-hackathon/article.md");
});

check("assetPath joins against the article folder", () => {
  assert.strictEqual(P.assetPath("slug/article.md", "images/a.png"), "slug/images/a.png");
  assert.strictEqual(P.assetPath("slug/article.md", "sources/notes.md"), "slug/sources/notes.md");
});

check("isFoldered distinguishes the two layouts", () => {
  assert.strictEqual(P.isFoldered("slug/article.md"), true);
  assert.strictEqual(P.isFoldered("slug.md"), false);
});

check("safeRelPath allows a normal foldered draft", () => {
  assert.strictEqual(P.safeRelPath("slug/article.md"), "slug/article.md");
  assert.strictEqual(P.safeRelPath("slug/images/a.png"), "slug/images/a.png");
});

check("safeRelPath refuses parent traversal", () => {
  assert.strictEqual(P.safeRelPath("../secrets.md"), null);
  assert.strictEqual(P.safeRelPath("slug/../../etc/passwd"), null);
  assert.strictEqual(P.safeRelPath("a/b/../../.."), null);
});

check("safeRelPath refuses absolute paths", () => {
  assert.strictEqual(P.safeRelPath("/etc/passwd"), null);
  assert.strictEqual(P.safeRelPath("//etc/passwd"), null);
});

check("safeRelPath refuses backslash traversal", () => {
  // Windows separators must not sneak past a forward-slash-only check.
  assert.strictEqual(P.safeRelPath("..\\secrets.md"), null);
  assert.strictEqual(P.safeRelPath("slug\\..\\..\\x"), null);
});

check("safeRelPath refuses empty and dot segments", () => {
  assert.strictEqual(P.safeRelPath(""), null);
  assert.strictEqual(P.safeRelPath(null), null);
  assert.strictEqual(P.safeRelPath("."), null);
  assert.strictEqual(P.safeRelPath("slug//article.md"), null);
  assert.strictEqual(P.safeRelPath("./slug/article.md"), null);
});

check("safeRelPath refuses NUL bytes", () => {
  assert.strictEqual(P.safeRelPath("slug/article.md\u0000.png"), null);
});

check("safeRelPath caps the depth", () => {
  // An article is at most <slug>/<kind>/<name>. Anything deeper is not ours.
  assert.strictEqual(P.safeRelPath("a/b/c/d/e.md"), null);
});

console.log(`\n${passed} checks passed.\n`);
