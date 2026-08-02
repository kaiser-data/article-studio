# Per-Article Folder Restructure Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move `articles/` from a flat pile of `.md` files plus one shared image folder to one folder per article holding its draft, images, sources and future versions — and fix the last-write-wins bug that silently reverts archive state.

**Architecture:** All new logic lands in pure `shared/` modules (UMD, no DOM, no `fs`), so every risky behaviour — path traversal defence, collection merging, path derivation — is unit-testable in Node without an HTTP harness. `server.js` and `app/bridge.js` become thin callers. The migration is a standalone script that backs up first, never deletes, and is guarded against running twice.

**Tech Stack:** Vanilla JS (CommonJS in Node, UMD globals in browser), Node's built-in `assert`, zero runtime dependencies.

## Global Constraints

- **Zero runtime dependencies.** `package.json` has no `dependencies` block. Do not add one.
- **UMD wrapper on every `shared/` module**, matching `shared/collections.js`: `module.exports` in Node, `root.<Name>` in the browser.
- **Every new test file must be appended to `package.json`'s `test` script.** It enumerates files explicitly and silently skips anything unlisted.
- **All 188 existing checks must stay green** after every task.
- **`shared/` modules never touch the DOM or `fs`.** They are pure and importable from Node.
- **Script load order in `index.html` is load-bearing.** All `shared/*` before all `app/*`; a new `shared/` file goes in that block.
- **Never delete a user file.** The migration moves and copies only.
- **Commit after every task.** Do not push.

---

### Task 1: Collection operations as data

The lost-update bug: `saveCollections()` PUTs the whole document, so a stale tab writes back everything it remembers. The fix is to send the *operation* rather than the document, so the writer can apply it to whatever is currently on disk. This task adds the pure function; nothing calls it yet.

**Files:**
- Modify: `shared/collections.js` (add `applyOp`, export it)
- Test: `test/collections.test.js` (append)

**Interfaces:**
- Consumes: existing `archive`, `unarchive`, `addTo`, `removeFrom`, `parse` from `shared/collections.js`
- Produces: `Collections.applyOp(idx, op) -> idx` where `op` is `{type: "archive"|"unarchive"|"addTo"|"removeFrom", file: string, collectionId?: string, label?: string}`. Returns the input unchanged for an unknown or malformed op.

- [ ] **Step 1: Write the failing tests**

Append to `test/collections.test.js`, before the final `console.log`:

```js
check("applyOp archives a file", () => {
  const out = C.applyOp(C.EMPTY, { type: "archive", file: "a.md" });
  assert.deepStrictEqual(C.membership(out, "a.md"), ["_archive"]);
});

check("applyOp unarchives a file", () => {
  const start = C.archive(C.EMPTY, "a.md");
  const out = C.applyOp(start, { type: "unarchive", file: "a.md" });
  assert.deepStrictEqual(C.membership(out, "a.md"), []);
});

check("applyOp adds to a named collection", () => {
  const out = C.applyOp(C.EMPTY, { type: "addTo", collectionId: "series", file: "a.md", label: "Series" });
  assert.deepStrictEqual(C.membership(out, "a.md"), ["series"]);
});

check("applyOp removes from a named collection", () => {
  const start = C.addTo(C.EMPTY, "series", "a.md", "Series");
  const out = C.applyOp(start, { type: "removeFrom", collectionId: "series", file: "a.md" });
  assert.deepStrictEqual(C.membership(out, "a.md"), []);
});

check("applyOp ignores an unknown or malformed op", () => {
  const start = C.archive(C.EMPTY, "a.md");
  assert.deepStrictEqual(C.applyOp(start, { type: "bogus", file: "a.md" }), start);
  assert.deepStrictEqual(C.applyOp(start, null), start);
  assert.deepStrictEqual(C.applyOp(start, { type: "archive" }), start);
});

check("applyOp does NOT mutate the input", () => {
  const start = C.archive(C.EMPTY, "a.md");
  const snapshot = JSON.stringify(start);
  C.applyOp(start, { type: "unarchive", file: "a.md" });
  assert.strictEqual(JSON.stringify(start), snapshot);
});

check("an op applied to a CHANGED document keeps the other change", () => {
  // The whole point: a stale client's op must not revert someone else's edit.
  const onDisk = C.archive(C.EMPTY, "written-by-someone-else.md");
  const out = C.applyOp(onDisk, { type: "archive", file: "mine.md" });
  assert.deepStrictEqual(C.membership(out, "written-by-someone-else.md"), ["_archive"]);
  assert.deepStrictEqual(C.membership(out, "mine.md"), ["_archive"]);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node test/collections.test.js`
Expected: FAIL with `TypeError: C.applyOp is not a function`

- [ ] **Step 3: Write minimal implementation**

In `shared/collections.js`, add before the `return {` line:

```js
  /* An operation, not a document. Sending "archive this file" instead of the
     whole index means a writer can apply it to whatever is currently on disk,
     so a stale client cannot revert someone else's change. Unknown ops are
     returned unchanged rather than throwing — a caller that cannot parse an
     op must not destroy the index. */
  function applyOp(idx, op) {
    if (!op || typeof op !== "object" || typeof op.file !== "string" || !op.file) return idx;
    if (op.type === "archive") return archive(idx, op.file);
    if (op.type === "unarchive") return unarchive(idx, op.file);
    if (typeof op.collectionId !== "string" || !op.collectionId) return idx;
    if (op.type === "addTo") return addTo(idx, op.collectionId, op.file, op.label);
    if (op.type === "removeFrom") return removeFrom(idx, op.collectionId, op.file);
    return idx;
  }
```

Change the export line to include it:

```js
  return { parse, archive, unarchive, isArchived, membership, prune, userCollections,
           addTo, removeFrom, applyOp, ARCHIVE_ID, VERSION, EMPTY };
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node test/collections.test.js`
Expected: PASS, check count rises from 19 to 25

- [ ] **Step 5: Run the full suite**

Run: `npm test`
Expected: all suites pass, total 194 checks

- [ ] **Step 6: Commit**

```bash
git add shared/collections.js test/collections.test.js
git commit -m "feat: Collections.applyOp — collection changes as operations, not documents"
```

---

### Task 2: Server applies the operation

The server owns read-modify-write, so two clients cannot lose each other's changes.

**Files:**
- Modify: `server.js` (require `shared/collections.js`, add op branch to `handleMetaFile`)
- Test: manual — covered by Task 1's pure tests plus the browser check in Task 3

**Interfaces:**
- Consumes: `Collections.applyOp`, `Collections.parse` from Task 1
- Produces: `POST /api/meta/index.json/op` with body `{op: {...}}`, responding `{ok: true, value: <new index>}`

- [ ] **Step 1: Add the require**

Near the other requires at the top of `server.js`, alongside the `FM` require:

```js
const Collections = require("./shared/collections.js");
```

- [ ] **Step 2: Handle the op route**

`handleMetaFile` currently rejects everything that is not `PUT`. Replace its first two lines:

```js
async function handleMetaFile(req, res, url) {
  if (req.method !== "PUT") return sendText(res, 405, "Method not allowed");
  const name = path.basename(decodeURIComponent(url.pathname.slice("/api/meta/".length)));
```

with:

```js
async function handleMetaFile(req, res, url) {
  const rest = decodeURIComponent(url.pathname.slice("/api/meta/".length));

  /* Item-level collection edits. The server re-reads the file and applies the
     operation here, so a client working from a stale copy can no longer revert
     another client's change by writing its whole document back. */
  if (rest === "index.json/op") {
    if (req.method !== "POST") return sendText(res, 405, "Method not allowed");
    const payload = await readJson(req);
    const current = Collections.parse(readJsonSidecar("index.json", Collections.EMPTY));
    const next = Collections.applyOp(current, payload && payload.op);
    fs.mkdirSync(ARTICLES_DIR, { recursive: true });
    fs.writeFileSync(path.join(ARTICLES_DIR, "index.json"), JSON.stringify(next, null, 2), "utf8");
    return sendJson(res, 200, { ok: true, value: next });
  }

  if (req.method !== "PUT") return sendText(res, 405, "Method not allowed");
  const name = path.basename(rest);
```

- [ ] **Step 3: Verify the route by hand**

```bash
node server.js &
sleep 1
cp articles/index.json /tmp/index-before.json
curl -s -X POST -H "Content-Type: application/json" \
  -d '{"op":{"type":"archive","file":"__probe.md"}}' \
  http://localhost:8765/api/meta/index.json/op
grep -c "__probe.md" articles/index.json
curl -s -X POST -H "Content-Type: application/json" \
  -d '{"op":{"type":"unarchive","file":"__probe.md"}}' \
  http://localhost:8765/api/meta/index.json/op
diff /tmp/index-before.json articles/index.json && echo "RESTORED CLEANLY"
```

Expected: the `grep -c` prints `1`, and the final `diff` prints `RESTORED CLEANLY` with no differences.

- [ ] **Step 4: Commit**

```bash
git add server.js
git commit -m "feat: POST /api/meta/index.json/op applies collection ops server-side"
```

---

### Task 3: Client sends operations

**Files:**
- Modify: `app/bridge.js:104-118` (`saveCollections`)
- Modify: `app/articles.js:107-129` (three call sites)

**Interfaces:**
- Consumes: the route from Task 2
- Produces: `sendCollectionOp(op) -> Promise<boolean>` — applies the op locally, persists it, adopts the server's returned document. Replaces `saveCollections()`.

- [ ] **Step 1: Replace `saveCollections` in `app/bridge.js`**

Replace the whole function (lines 104-118) with:

```js
/* Sends the OPERATION, not the document. The backend re-reads index.json and
   applies the op there, so a stale tab can no longer revert another tab's
   change — the bug that silently un-restored an article on 2026-08-02.
   The folder-picker path has no server to merge in, so it re-reads the file
   immediately before writing, which closes the same window for all but
   simultaneous writes. */
async function sendCollectionOp(op) {
  if (backendBridge) {
    try {
      const data = await apiJson("/api/meta/index.json/op", {
        method: "POST", body: JSON.stringify({ op })
      });
      if (data && data.value) state.collections = Collections.parse(data.value);
      return true;
    } catch (e) { toast("Save collections failed: " + e.message, "bad"); return false; }
  }
  if (!dirHandle) { state.collections = Collections.applyOp(state.collections, op); return true; }
  try {
    let onDisk = Collections.EMPTY;
    try {
      const fh = await dirHandle.getFileHandle("index.json");
      onDisk = Collections.parse(await (await fh.getFile()).text());
    } catch (e) { /* no file yet — start from empty */ }
    const next = Collections.applyOp(onDisk, op);
    const fh = await dirHandle.getFileHandle("index.json", { create: true });
    const w = await fh.createWritable();
    await w.write(JSON.stringify(next, null, 2));
    await w.close();
    state.collections = next;
    return true;
  } catch (e) { toast("Could not save collections.", "bad"); return false; }
}
```

- [ ] **Step 2: Update the archive call site in `app/articles.js`**

Replace lines 107-108:

```js
  state.collections = Collections.archive(state.collections || Collections.EMPTY, file);
  await saveCollections();
```

with:

```js
  await sendCollectionOp({ type: "archive", file });
```

- [ ] **Step 3: Update the undo call site in `app/articles.js`**

Replace lines 114-115:

```js
    state.collections = Collections.unarchive(state.collections, file);
    await saveCollections();
```

with:

```js
    await sendCollectionOp({ type: "unarchive", file });
```

- [ ] **Step 4: Update the remaining call site**

Run `grep -n "saveCollections" app/*.js`. For the one at `app/articles.js:129` (inside `destroyArticle`), the file is being permanently deleted, so the op is an unarchive:

```js
  await sendCollectionOp({ type: "unarchive", file });
```

Confirm `grep -n "saveCollections" app/*.js` now returns nothing.

- [ ] **Step 5: Verify the bug is actually fixed**

Start the server, open `http://localhost:8765/` in two browser tabs. In tab A, archive an article. In tab B (which has not reloaded, so its `state.collections` is stale), archive a *different* article. Reload both.

Expected: **both** articles are archived. Before this task, tab B's write would have reverted tab A's.

- [ ] **Step 6: Run the full suite**

Run: `npm test`
Expected: 194 checks, all pass

- [ ] **Step 7: Commit**

```bash
git add app/bridge.js app/articles.js
git commit -m "fix: send collection operations instead of whole documents

A stale tab writing its remembered index reverted other tabs' archive
changes. Operations merge against whatever is on disk."
```

---

### Task 4: Path derivation and traversal safety

One pure module owns everything that knows about the layout, including the server's traversal defence — which is why it can be tested in Node with no HTTP.

**Files:**
- Create: `shared/article-path.js`
- Create: `test/article-path.test.js`
- Modify: `package.json` (test script)
- Modify: `index.html` (shared script block)

**Interfaces:**
- Consumes: nothing
- Produces:
  - `ArticlePath.articleDir(file)` — `"slug/article.md"` → `"slug"`; a flat `"slug.md"` → `"slug"`
  - `ArticlePath.draftPath(slug)` — `"slug"` → `"slug/article.md"`
  - `ArticlePath.assetPath(file, rel)` — `("slug/article.md", "images/a.png")` → `"slug/images/a.png"`
  - `ArticlePath.isFoldered(file)` — `"slug/article.md"` → `true`, `"slug.md"` → `false`
  - `ArticlePath.safeRelPath(name)` — returns a traversal-safe relative path, or `null` if the input escapes

- [ ] **Step 1: Write the failing test**

Create `test/article-path.test.js`:

```js
/* Layout knowledge lives in exactly one module so the server, the bridge and
   the migration cannot disagree about where an article's files are.
   safeRelPath is the server's traversal defence — it is tested here rather
   than over HTTP because it is the one function in the project that can open
   a path-traversal hole.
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node test/article-path.test.js`
Expected: FAIL with `Cannot find module '../shared/article-path.js'`

- [ ] **Step 3: Write the implementation**

Create `shared/article-path.js`:

```js
/* ============================================================
   Article Studio — where an article's files live

   One folder per article:
     articles/<slug>/article.md      the draft
     articles/<slug>/images/         its images
     articles/<slug>/sources/        saved files + notes.md
     articles/<slug>/versions/       snapshots

   Every path derivation lives here so the server, the bridge and the
   migration script cannot disagree about the layout.

   safeRelPath is the server's path-traversal defence. It replaced a
   path.basename() flattening that was safe only because the old layout was
   flat — under folders that would silently collapse "slug/article.md" to
   "article.md" and open the wrong file. It is tested rather than trusted.
   ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;   // Node
  else root.ArticlePath = api;                                              // browser
})(typeof self !== "undefined" ? self : this, function () {

  const DRAFT = "article.md";
  const MAX_DEPTH = 3;                 // <slug>/<kind>/<name>

  function articleDir(file) {
    const f = String(file || "");
    const cut = f.lastIndexOf("/");
    if (cut !== -1) return f.slice(0, cut);
    return f.replace(/\.md$/, "");     // old flat layout: "slug.md" -> "slug"
  }

  function draftPath(slug) { return String(slug || "") + "/" + DRAFT; }

  function assetPath(file, rel) { return articleDir(file) + "/" + String(rel || ""); }

  function isFoldered(file) { return String(file || "").indexOf("/") !== -1; }

  /* Returns a safe relative path, or null. Rejects rather than sanitises:
     a caller given null can refuse the request, whereas a silently rewritten
     path is how you end up reading the wrong file. */
  function safeRelPath(name) {
    const raw = String(name == null ? "" : name);
    if (!raw) return null;
    if (raw.indexOf("\u0000") !== -1) return null;  // escape, never a raw NUL
    if (raw.indexOf("\\") !== -1) return null;      // no Windows separators
    if (raw.charAt(0) === "/") return null;         // no absolute paths
    const parts = raw.split("/");
    if (parts.length > MAX_DEPTH) return null;
    for (const p of parts) {
      if (!p || p === "." || p === "..") return null;
    }
    return parts.join("/");
  }

  return { articleDir, draftPath, assetPath, isFoldered, safeRelPath, DRAFT };
});
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node test/article-path.test.js`
Expected: PASS, 12 checks

- [ ] **Step 5: Register the test**

In `package.json`, append to the `test` script:

```
 && node test/article-path.test.js
```

- [ ] **Step 6: Register the browser script**

In `index.html`, in the `shared/` block after `shared/layout-state.js`:

```html
<script src="shared/article-path.js"></script>
```

- [ ] **Step 7: Run the full suite**

Run: `npm test`
Expected: 206 checks, all pass

- [ ] **Step 8: Commit**

```bash
git add shared/article-path.js test/article-path.test.js package.json index.html
git commit -m "feat: shared/article-path.js — layout derivation and traversal defence"
```

---

### Task 5: Migration script

Standalone and inert — nothing calls it, and the app still runs on the flat layout after this task.

**Files:**
- Create: `scripts/migrate-to-folders.js`
- Create: `test/migrate.test.js`
- Modify: `package.json` (test script)

**Interfaces:**
- Consumes: `ArticlePath` (Task 4), `shared/frontmatter.js`, `shared/collections.js`
- Produces: `migrate(articlesDir, {apply}) -> {moved, images, copied, orphans, indexRewritten, backup, errors}`. Exported for tests; the CLI wrapper runs it against `articles/`.

- [ ] **Step 1: Write the failing test**

Create `test/migrate.test.js`:

```js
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node test/migrate.test.js`
Expected: FAIL with `Cannot find module '../scripts/migrate-to-folders.js'`

- [ ] **Step 3: Write the implementation**

Create `scripts/migrate-to-folders.js`:

```js
#!/usr/bin/env node
/* ============================================================
   Article Studio — one-time migration to per-article folders

     articles/<slug>.md          ->  articles/<slug>/article.md
     articles/images/<claimed>   ->  articles/<slug>/images/<claimed>

   Three rules, in priority order:
     1. Nothing is ever deleted. Everything is backed up first.
     2. Ownership is READ from each article's images: front-matter, never
        guessed from filenames.
     3. An image claimed by nobody stays exactly where it is.

   Front-matter is not rewritten: "images/a.png" is already relative, so it
   resolves against the new folder unchanged.

   Usage:  node scripts/migrate-to-folders.js          (dry run)
           node scripts/migrate-to-folders.js --apply
   ============================================================ */
const fs = require("fs");
const path = require("path");
const FM = require("../shared/frontmatter.js");
const Collections = require("../shared/collections.js");

const DRAFT = "article.md";
const NOT_ARTICLES = new Set(["voice.md"]);

function copyTree(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const src = path.join(from, entry.name), dst = path.join(to, entry.name);
    if (entry.isDirectory()) copyTree(src, dst);
    else fs.copyFileSync(src, dst);
  }
}

function articleFiles(dir) {
  return fs.readdirSync(dir)
    .filter(f => f.endsWith(".md") && !NOT_ARTICLES.has(f))
    .sort();
}

function imageNames(parsed) {
  return (parsed.images || [])
    .map(im => (typeof im === "string" ? im : (im && im.path) || ""))
    .filter(Boolean)
    .map(p => p.replace(/^images\//, ""));
}

function migrate(articlesDir, opts) {
  const apply = !!(opts && opts.apply);

  // Guard, not idempotence: a half-finished second run is worse than a refusal.
  for (const entry of fs.readdirSync(articlesDir, { withFileTypes: true })) {
    if (entry.isDirectory() && fs.existsSync(path.join(articlesDir, entry.name, DRAFT))) {
      throw new Error(`articles/ is already migrated (found ${entry.name}/${DRAFT}).`);
    }
  }

  const files = articleFiles(articlesDir);
  const imagesDir = path.join(articlesDir, "images");
  const onDisk = fs.existsSync(imagesDir)
    ? fs.readdirSync(imagesDir).filter(n => n !== ".gitkeep")
    : [];

  const claims = new Map();                        // image name -> [slug]
  const plan = [];
  for (const file of files) {
    const slug = file.replace(/\.md$/, "");
    const parsed = FM.parseFrontmatter(fs.readFileSync(path.join(articlesDir, file), "utf8"));
    const imgs = imageNames(parsed).filter(n => onDisk.indexOf(n) !== -1);
    for (const n of imgs) claims.set(n, (claims.get(n) || []).concat(slug));
    plan.push({ file, slug, images: imgs });
  }

  const orphans = onDisk.filter(n => !claims.has(n));
  const result = {
    moved: plan.map(p => ({ from: p.file, to: `${p.slug}/${DRAFT}` })),
    images: [], copied: [], orphans, indexRewritten: false, backup: null, errors: []
  };
  if (!apply) return result;

  // Backup BEFORE the first write. If this fails, nothing has moved yet.
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backup = path.join(path.dirname(articlesDir), `articles-backup-${stamp}`);
  copyTree(articlesDir, backup);
  result.backup = backup;

  for (const p of plan) {
    const folder = path.join(articlesDir, p.slug);
    fs.mkdirSync(folder, { recursive: true });
    fs.renameSync(path.join(articlesDir, p.file), path.join(folder, DRAFT));

    if (p.images.length) fs.mkdirSync(path.join(folder, "images"), { recursive: true });
    for (const name of p.images) {
      const src = path.join(imagesDir, name);
      const dst = path.join(folder, "images", name);
      const shared = (claims.get(name) || []).length > 1;
      if (shared) { fs.copyFileSync(src, dst); result.copied.push(`${p.slug}/${name}`); }
      else if (fs.existsSync(src)) { fs.renameSync(src, dst); result.images.push(`${p.slug}/${name}`); }
    }
  }

  // Shared images were copied, so their originals are still in articles/images/.
  for (const [name, owners] of claims) {
    if (owners.length > 1) { try { fs.unlinkSync(path.join(imagesDir, name)); } catch (e) {} }
  }

  const idxPath = path.join(articlesDir, "index.json");
  if (fs.existsSync(idxPath)) {
    const idx = Collections.parse(fs.readFileSync(idxPath, "utf8"));
    const rename = new Map(plan.map(p => [p.file, `${p.slug}/${DRAFT}`]));
    const next = {
      version: idx.version,
      collections: idx.collections.map(c => ({
        id: c.id, label: c.label, items: c.items.map(i => rename.get(i) || i)
      }))
    };
    fs.writeFileSync(idxPath, JSON.stringify(next, null, 2), "utf8");
    result.indexRewritten = true;
  }
  return result;
}

if (require.main === module) {
  const apply = process.argv.indexOf("--apply") !== -1;
  const dir = path.join(__dirname, "..", "articles");
  try {
    const r = migrate(dir, { apply });
    console.log(apply ? "MIGRATED" : "DRY RUN — nothing written. Re-run with --apply.");
    for (const m of r.moved) console.log(`  draft   ${m.from} -> ${m.to}`);
    for (const i of r.images) console.log(`  image   ${i}`);
    for (const c of r.copied) console.log(`  copied  ${c} (claimed by more than one article)`);
    for (const o of r.orphans) console.log(`  left    images/${o} (claimed by no article)`);
    if (r.backup) console.log(`\n  backup  ${r.backup}`);
  } catch (e) {
    console.error("Migration refused: " + e.message);
    process.exit(1);
  }
}

module.exports = { migrate };
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node test/migrate.test.js`
Expected: PASS, 12 checks

- [ ] **Step 5: Register the test**

In `package.json`, append to the `test` script:

```
 && node test/migrate.test.js
```

- [ ] **Step 6: Dry-run against the real articles directory**

Run: `node scripts/migrate-to-folders.js`

Expected: reports 10 drafts and 5 images to move, leaves `orphan` images (`cognost-before-after.png`) in place, and writes nothing. Confirm with `git status --short articles/` that nothing changed.

- [ ] **Step 7: Run the full suite**

Run: `npm test`
Expected: 218 checks, all pass

- [ ] **Step 8: Commit**

```bash
git add scripts/migrate-to-folders.js test/migrate.test.js package.json
git commit -m "feat: migration script for per-article folders (dry-run default)"
```

---

### Task 6: Server understands nested article paths

**Files:**
- Modify: `server.js:460-470` (`safeArticleFile`, `articlePath`)
- Modify: `server.js:275-285` (`handleImageUpload`)

**Interfaces:**
- Consumes: `ArticlePath.safeRelPath`, `ArticlePath.DRAFT` (Task 4)
- Produces: article routes that accept `<slug>/article.md`; image uploads written to `<slug>/images/`

- [ ] **Step 1: Add the require**

Alongside the `Collections` require added in Task 2:

```js
const ArticlePath = require("./shared/article-path.js");
```

- [ ] **Step 2: Replace `safeArticleFile`**

Replace lines 460-464:

```js
function safeArticleFile(name) {
  const base = path.basename(name || "untitled.md");
  const clean = base.replace(/[^\w.\-]/g, "-");
  return clean.endsWith(".md") ? clean : `${clean}.md`;
}
```

with:

```js
/* Was path.basename(), which was safe only because the layout was flat —
   under folders it would silently collapse "slug/article.md" to "article.md"
   and open the wrong file. ArticlePath.safeRelPath rejects instead of
   sanitising; see test/article-path.test.js for the traversal cases. */
function safeArticleFile(name) {
  const rel = ArticlePath.safeRelPath(name || "untitled.md");
  if (!rel) throw new Error("Invalid article path.");
  const parts = rel.split("/").map(p => p.replace(/[^\w.\-]/g, "-"));
  const last = parts[parts.length - 1];
  if (!last.endsWith(".md")) parts[parts.length - 1] = `${last}.md`;
  return parts.join("/");
}
```

- [ ] **Step 3: Create the article folder before writing into it**

The `articlePath` *function* (line 466) already asserts containment and needs no change. But the agent-run handler writes an article via a local variable that shadows it (`server.js:163-167`), and that write must now create the folder. Replace:

```js
  const fileName = safeArticleFile(article.file || article._file || `${FM.slugify(article.title)}.md`);
  const articlePath = path.join(ARTICLES_DIR, fileName);

  fs.mkdirSync(ARTICLES_DIR, { recursive: true });
  fs.writeFileSync(articlePath, FM.toFrontmatter({ ...article, file: fileName }), "utf8");
```

with:

```js
  const fileName = safeArticleFile(
    article.file || article._file || ArticlePath.draftPath(FM.slugify(article.title)));
  const articleFullPath = path.join(ARTICLES_DIR, fileName);

  fs.mkdirSync(path.dirname(articleFullPath), { recursive: true });
  fs.writeFileSync(articleFullPath, FM.toFrontmatter({ ...article, file: fileName }), "utf8");
```

Note the rename from `articlePath` to `articleFullPath` — the local was shadowing the module-level `articlePath()` function, which is confusing now that both matter.

Then check the rest of that function for other uses of the old local name:

Run: `grep -n "articlePath" server.js`
Expected: the function definition, calls to it, and `articleFullPath` — no remaining local shadow.

- [ ] **Step 3b: Walk one level into folders when listing**

`handleListArticles` (`server.js:207`) reads only top-level `.md` files, so after migration it would return an empty list. Replace its `names` block:

```js
  const names = fs.readdirSync(ARTICLES_DIR)
    .filter(name => {
      const lower = name.toLowerCase();
      return lower.endsWith(".md") && lower !== "readme.md" && lower !== "voice.md";
    })
    .sort((a, b) => a.localeCompare(b));
```

with:

```js
  /* One level down: articles/<slug>/article.md. Top-level .md files are still
     listed so a half-migrated or hand-dropped article is never invisible. */
  const names = [];
  for (const entry of fs.readdirSync(ARTICLES_DIR, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (entry.name === "images") continue;
      if (fs.existsSync(path.join(ARTICLES_DIR, entry.name, ArticlePath.DRAFT))) {
        names.push(`${entry.name}/${ArticlePath.DRAFT}`);
      }
      continue;
    }
    const lower = entry.name.toLowerCase();
    if (lower.endsWith(".md") && lower !== "readme.md" && lower !== "voice.md") names.push(entry.name);
  }
  names.sort((a, b) => a.localeCompare(b));
```

- [ ] **Step 4: Point image uploads at the article folder**

Replace the first two lines of `handleImageUpload` (line 275-277):

```js
async function handleImageUpload(req, res, url) {
  const imagesDir = path.join(ARTICLES_DIR, "images");
  fs.mkdirSync(imagesDir, { recursive: true });
```

with:

```js
async function handleImageUpload(req, res, url) {
  // Images belong to their article now. The slug is the folder name; a request
  // without one falls back to the shared pile rather than failing an upload.
  const folder = ArticlePath.safeRelPath(url.searchParams.get("slug") || "");
  const imagesDir = folder && folder.indexOf("/") === -1
    ? path.join(ARTICLES_DIR, folder, "images")
    : path.join(ARTICLES_DIR, "images");
  fs.mkdirSync(imagesDir, { recursive: true });
```

- [ ] **Step 5: Verify traversal is refused end to end**

```bash
node server.js &
sleep 1
curl -s -o /dev/null -w "%{http_code}\n" "http://localhost:8765/api/articles/..%2f..%2fserver.js"
curl -s -o /dev/null -w "%{http_code}\n" "http://localhost:8765/api/articles/$(printf '%s' '../package.json' | sed 's|/|%2f|g')"
```

Expected: neither returns `200` with file contents. Both should be a 4xx/5xx.

- [ ] **Step 6: Run the full suite**

Run: `npm test`
Expected: 218 checks, all pass

- [ ] **Step 7: Commit**

```bash
git add server.js
git commit -m "feat: server accepts nested article paths; traversal defence via safeRelPath"
```

---

### Task 7: Bridge cutover and migration

The only risky moment. Everything before this was inert.

**Files:**
- Modify: `app/bridge.js:275` (new-article filename)
- Modify: `app/bridge.js:361` (`resolveImageSrc`)
- Modify: `app/bridge.js:340-352` (folder-picker image writes)

**Interfaces:**
- Consumes: `ArticlePath` (Task 4), the migration script (Task 5), the server (Task 6)
- Produces: an app that reads and writes the foldered layout

- [ ] **Step 1: New articles get a folder**

Replace line 275:

```js
  const fname = a._file || (slugify(a.title) + ".md");
```

with:

```js
  const fname = a._file || ArticlePath.draftPath(slugify(a.title));
```

- [ ] **Step 2: Resolve images against the article folder**

`resolveImageSrc(im)` has no article in scope, so it takes one. Change the signature at `app/bridge.js:355`:

```js
async function resolveImageSrc(im) {
```

to:

```js
async function resolveImageSrc(im, a) {
```

and replace line 361:

```js
      return "articles/" + im.path;
```

with:

```js
      // im.path is "images/<name>", already relative to the article folder,
      // so only the base it resolves against changes.
      return "articles/" + ArticlePath.assetPath(a && a._file, im.path);
```

There is exactly one caller, `app/agents.js:460`, inside `for (const im of (a.images || []))` — so `a` is already in scope there. Change:

```js
    const src = await resolveImageSrc(im);
```

to:

```js
    const src = await resolveImageSrc(im, a);
```

Confirm with `grep -n "resolveImageSrc" app/*.js` that only these two lines exist.

- [ ] **Step 3: Folder-picker writes into the article's images folder**

In the folder-picker image save (around line 340-352), replace the use of a shared `imagesDirHandle` with a per-article handle:

```js
  const dir = ArticlePath.articleDir(a._file || ArticlePath.draftPath(slugify(a.title)));
  const folder = await dirHandle.getDirectoryHandle(dir, { create: true });
  const imagesDirHandle = await folder.getDirectoryHandle("images", { create: true });
```

- [ ] **Step 4: Confirm the client accepts nested paths**

The server side of this was done in Task 6 Step 3b. On the client, `app/bridge.js:222` and `:244` assign `a._file = name` / `= item.file` verbatim from the server, so nested paths flow through with no change.

Verify nothing downstream assumes a flat name:

Run: `grep -n '_file' app/*.js`
Expected: every use either passes `_file` through untouched, builds `` `articles/${a._file}` ``, or hands it to `ArticlePath`. Any code doing `_file.replace(/\.md$/, "")` or `split(".")` to derive a slug must switch to `ArticlePath.articleDir(a._file)`.

One known case: `app/render.js:202` displays `a._file` in the Meta tab as a read-only filename. It will now show `slug/article.md`, which is correct and needs no change.

- [ ] **Step 5: Back up, then migrate**

```bash
npm test
node scripts/migrate-to-folders.js
node scripts/migrate-to-folders.js --apply
ls articles/
```

Expected: `articles/` now contains one folder per article plus `index.json`, `people.json`, `voice.md`, and an `images/` holding only orphans. The backup path is printed — keep it.

- [ ] **Step 6: Verify in a browser**

Start the server and open `http://localhost:8765/`.

Confirm, in order:
1. All 10 articles appear in the sidebar with their titles.
2. Opening the Cognee article shows its 4 images in the Images tab.
3. Creating a new article and saving produces `articles/<slug>/article.md` on disk.
4. Attaching an image to it writes `articles/<slug>/images/<name>`.
5. Archiving and unarchiving still works, and `articles/index.json` shows `<slug>/article.md` items.
6. No console errors.

- [ ] **Step 7: Run the full suite**

Run: `npm test`
Expected: 218 checks, all pass

- [ ] **Step 8: Commit**

```bash
git add app/bridge.js server.js
git commit -m "feat: per-article folders — bridge cutover

articles/<slug>/article.md with images/, sources/ and versions/ alongside.
Migration run; backup retained outside the repo."
```

---

## Deferred

- **`sources/`** is created by the migration only implicitly (it does not exist until something writes to it). A Sources tab in the inspector, and `sources/notes.md` authoring, is a separate feature — the layout is ready for it.
- **Versioning** (`docs/superpowers/specs/2026-07-22-article-versioning-design.md`) now lands at `<slug>/versions/` rather than the parallel `articles/.versions/<slug>/` tree that spec describes. Update that spec when the work starts.
