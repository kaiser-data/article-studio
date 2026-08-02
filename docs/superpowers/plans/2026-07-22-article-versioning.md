# Article Studio Text Versioning Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give every article a milestone-based version history — snapshot before each destructive edit (especially AI rewrites), review changes as a word-level diff, and restore any prior version.

**Architecture:** A new dependency-free `shared/diff.js` (UMD, used by both browser and Node) produces word-level diffs. The Node backend writes full-fidelity Markdown snapshots to `articles/.versions/<slug>/`, exposed via `/api/versions/*`. The browser takes snapshots before each destructive write (dual path: backend when connected, localStorage otherwise), shows AI results as a diff before applying, and lists/restores versions in a new History inspector tab.

**Tech Stack:** Vanilla Node `http` server (no framework), single-file vanilla-JS frontend (`index.html`), UMD shared modules, `node`'s `assert` for tests. No new dependencies.

## Global Constraints

- **No new dependencies.** `package.json` has none; keep it that way.
- **UMD wrapper** for shared modules: `module.exports` for Node, `window.<Name>` for browser (copy the pattern from `shared/frontmatter.js`).
- **Snapshot failure never blocks an edit** — `console.error` + non-blocking toast, then proceed.
- **All `/api/*` handlers run under the existing `localOnly` guard and must be `await`ed** in the router (unawaited async handlers crash the process — the bug just fixed for `/api/run`).
- **Path safety:** version file ids must match `^[\w.\-]+$` (no path separators); reuse `path.basename` + normalize-under-root checks as `articlePath` does.
- **Snapshots are full articles** serialized with `FM.toFrontmatter`, plus keys `versionOf`, `versionReason`, `pinned`.
- **Retention:** keep 30 newest per article; pinned never pruned and never counted toward the 30.
- **Restore** replaces `title`/`summary`/`body` only; never `id` or `created`; refresh `updated`.

---

### Task 1: `shared/diff.js` — word-level diff

**Files:**
- Create: `shared/diff.js`
- Test: `test/diff.test.js`
- Modify: `package.json` (test script runs both test files)

**Interfaces:**
- Consumes: nothing.
- Produces: `ArticleDiff.diffWords(oldStr, newStr) -> Array<{op: "eq"|"add"|"del", text: string}>`. Segments concatenate back to `newStr` when you take `eq`+`add` text, and to `oldStr` when you take `eq`+`del` text. In Node it's `require("../shared/diff.js")`; in browser it's `window.ArticleDiff`.

- [ ] **Step 1: Write the failing test**

Create `test/diff.test.js`:

```js
/* Word-level diff tests. Run: node test/diff.test.js */
const assert = require("assert");
const D = require("../shared/diff.js");

let passed = 0;
function check(name, fn) { fn(); passed++; console.log("  ✓ " + name); }

// Rebuild the "old" side from eq+del, the "new" side from eq+add.
function oldSide(segs) { return segs.filter(s => s.op !== "add").map(s => s.text).join(""); }
function newSide(segs) { return segs.filter(s => s.op !== "del").map(s => s.text).join(""); }

console.log("diffWords:");

check("identical input yields only eq segments", () => {
  const segs = D.diffWords("the quick brown fox", "the quick brown fox");
  assert.ok(segs.every(s => s.op === "eq"), "all eq");
  assert.strictEqual(newSide(segs), "the quick brown fox");
});

check("pure insertion", () => {
  const segs = D.diffWords("the fox", "the quick fox");
  assert.ok(segs.some(s => s.op === "add"), "has add");
  assert.ok(!segs.some(s => s.op === "del"), "no del");
  assert.strictEqual(oldSide(segs), "the fox");
  assert.strictEqual(newSide(segs), "the quick fox");
});

check("pure deletion", () => {
  const segs = D.diffWords("the quick fox", "the fox");
  assert.ok(segs.some(s => s.op === "del"), "has del");
  assert.ok(!segs.some(s => s.op === "add"), "no add");
  assert.strictEqual(oldSide(segs), "the quick fox");
  assert.strictEqual(newSide(segs), "the fox");
});

check("mid-sentence replacement", () => {
  const segs = D.diffWords("answers with false confidence", "answers with honest citations");
  assert.strictEqual(oldSide(segs), "answers with false confidence");
  assert.strictEqual(newSide(segs), "answers with honest citations");
});

check("empty to content", () => {
  const segs = D.diffWords("", "brand new text");
  assert.ok(!segs.some(s => s.op === "del"), "no del");
  assert.strictEqual(newSide(segs), "brand new text");
});

check("content to empty", () => {
  const segs = D.diffWords("old text goes away", "");
  assert.ok(!segs.some(s => s.op === "add"), "no add");
  assert.strictEqual(oldSide(segs), "old text goes away");
});

check("large article round-trip reconstructs both sides", () => {
  const a = ("word ".repeat(600)).trim();
  const b = ("word ".repeat(300) + "CHANGED " + "word ".repeat(300)).trim();
  const segs = D.diffWords(a, b);
  assert.strictEqual(oldSide(segs), a);
  assert.strictEqual(newSide(segs), b);
});

console.log(`\n${passed} checks passed.`);
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node test/diff.test.js`
Expected: FAIL — `Cannot find module '../shared/diff.js'`.

- [ ] **Step 3: Write minimal implementation**

Create `shared/diff.js`:

```js
/* ============================================================
   Article Studio — word-level diff (dependency-free).
   Used by BOTH the browser app (index.html, via <script>) and
   the Node backend/tests (via require). UMD wrapper mirrors
   shared/frontmatter.js.
   ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;   // Node
  else root.ArticleDiff = api;                                              // browser -> window.ArticleDiff
})(typeof self !== "undefined" ? self : this, function () {

  // Split into tokens that concatenate back to the original: words + the
  // whitespace/punctuation runs between them are all preserved as tokens.
  function tokenize(s) {
    return (s || "").match(/\s+|[^\s]+/g) || [];
  }

  // Classic LCS over tokens, then walk the table into eq/add/del segments.
  function diffWords(oldStr, newStr) {
    const a = tokenize(oldStr), b = tokenize(newStr);
    const n = a.length, m = b.length;
    // lcs[i][j] = LCS length of a[i:] and b[j:]
    const lcs = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        lcs[i][j] = a[i] === b[j]
          ? lcs[i + 1][j + 1] + 1
          : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
      }
    }
    const raw = [];
    let i = 0, j = 0;
    while (i < n && j < m) {
      if (a[i] === b[j]) { raw.push({ op: "eq", text: a[i] }); i++; j++; }
      else if (lcs[i + 1][j] >= lcs[i][j + 1]) { raw.push({ op: "del", text: a[i] }); i++; }
      else { raw.push({ op: "add", text: b[j] }); j++; }
    }
    while (i < n) { raw.push({ op: "del", text: a[i] }); i++; }
    while (j < m) { raw.push({ op: "add", text: b[j] }); j++; }

    // Merge adjacent same-op tokens into runs for compact rendering.
    const out = [];
    for (const seg of raw) {
      const last = out[out.length - 1];
      if (last && last.op === seg.op) last.text += seg.text;
      else out.push({ op: seg.op, text: seg.text });
    }
    return out;
  }

  return { diffWords, tokenize };
});
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node test/diff.test.js`
Expected: `7 checks passed.`

- [ ] **Step 5: Wire into `npm test`**

Modify `package.json` test script so both suites run:

```json
    "test": "node test/frontmatter.test.js && node test/diff.test.js",
```

Run: `npm test`
Expected: frontmatter checks pass, then `7 checks passed.`

- [ ] **Step 6: Commit**

```bash
git add shared/diff.js test/diff.test.js package.json
git commit -m "feat: add dependency-free word-level diff module"
```

---

### Task 2: Backend version API + storage

**Files:**
- Modify: `server.js` (add handlers, router entries, `.versions` helpers, test export)
- Modify: `.gitignore` (add `articles/.versions/`)
- Possibly modify: `shared/frontmatter.js` (only if the 3 new scalar keys don't round-trip — verified in Step 4)
- Test: `test/versions.test.js`

**Interfaces:**
- Consumes: `FM.toFrontmatter`, `FM.parseFrontmatter`, `FM.nowISO`, `FM.uid` from `shared/frontmatter.js`; `ARTICLES_DIR`, `safeArticleFile`, `sendJson`, `readJson` from `server.js`.
- Produces (module-internal, tested directly, exported as `module.exports.__versions`):
  - `writeVersion(fileName, reason, article) -> {id, ts, reason, pinned, chars}`
  - `listVersions(fileName) -> Array<{id, ts, reason, pinned, chars}>` (newest first)
  - `readVersion(fileName, id) -> string | null` (snapshot Markdown)
  - `setVersionPin(fileName, id, pinned) -> boolean`
  - `pruneVersions(fileName) -> void`
- Produces (HTTP): `POST /api/versions/<file>`, `GET /api/versions/<file>`, `GET /api/versions/<file>/<id>`, `POST /api/versions/<file>/<id>/pin`.

- [ ] **Step 1: Write the failing test**

Create `test/versions.test.js`:

```js
/* Version storage round-trip. Run: node test/versions.test.js
   Uses a temp dir via VERSIONS_TEST_DIR so it never touches real data. */
const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "vers-"));
process.env.VERSIONS_TEST_DIR = tmp;                 // server.js honors this override
const V = require("../server.js").__versions;        // server exports internals for tests

let passed = 0;
function check(name, fn) { fn(); passed++; console.log("  ✓ " + name); }

const article = { id: "a1", title: "T", summary: "S", body: "hello world", platform: "linkedin", status: "drafting" };

console.log("versions:");

check("write then read reproduces body", () => {
  const meta = V.writeVersion("demo.md", "before apply", article);
  assert.ok(meta.id, "returns id");
  assert.strictEqual(meta.reason, "before apply");
  assert.strictEqual(meta.pinned, false);
  const text = V.readVersion("demo.md", meta.id);
  assert.ok(text.includes("hello world"), "body present in snapshot");
});

check("list returns newest first", () => {
  V.writeVersion("demo.md", "second", { ...article, body: "v2" });
  const list = V.listVersions("demo.md");
  assert.ok(list.length >= 2, "has entries");
  assert.strictEqual(list[0].reason, "second", "newest first");
});

check("pin survives and reports back", () => {
  const meta = V.writeVersion("demo.md", "keep me", article);
  assert.strictEqual(V.setVersionPin("demo.md", meta.id, true), true);
  const found = V.listVersions("demo.md").find(v => v.id === meta.id);
  assert.strictEqual(found.pinned, true, "pin persisted");
});

check("prune keeps 30 newest non-pinned", () => {
  for (let i = 0; i < 35; i++) V.writeVersion("prune.md", "r" + i, { ...article, body: "b" + i });
  V.pruneVersions("prune.md");
  const list = V.listVersions("prune.md");
  assert.ok(list.length <= 30, "capped at 30, got " + list.length);
});

console.log(`\n${passed} checks passed.`);
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node test/versions.test.js`
Expected: FAIL — `Cannot read properties of undefined (reading 'writeVersion')` (no `__versions` export yet).

- [ ] **Step 3: Add the storage helpers to `server.js`**

After `const ARTICLES_DIR = ...`, add a test-overridable versions root:

```js
// Tests point this at a temp dir; production uses the real articles folder.
const VERSIONS_DIR = path.join(process.env.VERSIONS_TEST_DIR || ARTICLES_DIR, ".versions");
```

Add these functions next to `articlePath`/`readJsonSidecar`:

```js
const VERSION_KEEP = 30;

function versionDir(fileName) {
  const slug = safeArticleFile(fileName).replace(/\.md$/, "");
  const dir = path.normalize(path.join(VERSIONS_DIR, slug));
  if (!dir.startsWith(path.normalize(VERSIONS_DIR) + path.sep)) throw new Error("Invalid version path.");
  return dir;
}

function safeVersionId(id) {
  if (!/^[\w.\-]+$/.test(id || "")) throw new Error("Invalid version id.");
  return id;
}

function versionMeta(dir, file) {
  const parsed = FM.parseFrontmatter(fs.readFileSync(path.join(dir, file), "utf8"), file);
  return {
    id: file.replace(/\.md$/, ""),
    ts: parsed.created || "",
    reason: parsed.versionReason || "",
    pinned: parsed.pinned === true || parsed.pinned === "true",
    chars: (parsed.body || "").length
  };
}

function writeVersion(fileName, reason, article) {
  const dir = versionDir(fileName);
  fs.mkdirSync(dir, { recursive: true });
  const ts = FM.nowISO();
  const id = ts.replace(/[:.]/g, "-") + "-" + FM.uid();
  const snapshot = {
    ...article,
    versionOf: safeArticleFile(fileName),
    versionReason: reason || "snapshot",
    pinned: false,
    created: ts
  };
  fs.writeFileSync(path.join(dir, id + ".md"), FM.toFrontmatter(snapshot), "utf8");
  pruneVersions(fileName);
  return { id, ts, reason: snapshot.versionReason, pinned: false, chars: (article.body || "").length };
}

function listVersions(fileName) {
  const dir = versionDir(fileName);
  let files;
  try { files = fs.readdirSync(dir).filter(f => f.endsWith(".md")); }
  catch (e) { return []; }
  return files.map(f => versionMeta(dir, f)).sort((x, y) => y.ts.localeCompare(x.ts));
}

function readVersion(fileName, id) {
  const dir = versionDir(fileName);
  try { return fs.readFileSync(path.join(dir, safeVersionId(id) + ".md"), "utf8"); }
  catch (e) { return null; }
}

function setVersionPin(fileName, id, pinned) {
  const dir = versionDir(fileName);
  const file = path.join(dir, safeVersionId(id) + ".md");
  const parsed = FM.parseFrontmatter(fs.readFileSync(file, "utf8"), id);
  parsed.pinned = !!pinned;
  fs.writeFileSync(file, FM.toFrontmatter(parsed), "utf8");
  return true;
}

function pruneVersions(fileName) {
  const all = listVersions(fileName);           // newest-first
  const toDelete = all.filter(v => !v.pinned).slice(VERSION_KEEP);
  const dir = versionDir(fileName);
  for (const v of toDelete) { try { fs.unlinkSync(path.join(dir, v.id + ".md")); } catch (e) {} }
}
```

At the **very bottom** of `server.js` (inert when run as an entry point):

```js
module.exports = { __versions: { writeVersion, listVersions, readVersion, setVersionPin, pruneVersions } };
```

> The snapshot stores three keys the app doesn't otherwise use — `versionOf`, `versionReason`, `pinned`. Step 4 confirms `FM.toFrontmatter`/`parseFrontmatter` round-trip them; if `reason`/`pinned` come back empty, add them as plain scalar keys to the serializer/parser in `shared/frontmatter.js`.

- [ ] **Step 4: Run test to verify it passes**

Run: `node test/versions.test.js`
Expected: `4 checks passed.` If `reason` or `pinned` are empty, patch `shared/frontmatter.js` to serialize/parse those scalar keys, then re-run.

- [ ] **Step 5: Add the HTTP routes**

In the `http.createServer` router, alongside the other `/api` lines and **awaited**, before the `/api/run` line:

```js
    if (url.pathname.startsWith("/api/versions/")) return await handleVersions(req, res, url);
```

Add the handler near `handleRun`:

```js
async function handleVersions(req, res, url) {
  // /api/versions/<file>[/<id>[/pin]]
  const parts = url.pathname.replace(/^\/api\/versions\//, "").split("/").filter(Boolean).map(decodeURIComponent);
  const fileName = safeArticleFile(parts[0] || "");
  const id = parts[1];
  const action = parts[2];

  if (req.method === "GET" && !id) return sendJson(res, 200, { ok: true, versions: listVersions(fileName) });
  if (req.method === "GET" && id) {
    const text = readVersion(fileName, id);
    if (text == null) return sendJson(res, 404, { error: "Version not found." });
    return sendJson(res, 200, { ok: true, text });
  }
  if (req.method === "POST" && id && action === "pin") {
    const body = await readJson(req);
    setVersionPin(fileName, id, !!body.pinned);
    return sendJson(res, 200, { ok: true });
  }
  if (req.method === "POST" && !id) {
    const body = await readJson(req);
    const meta = writeVersion(fileName, body.reason, body.article || {});
    return sendJson(res, 200, { ok: true, ...meta });
  }
  return sendJson(res, 405, { error: "Method not allowed." });
}
```

- [ ] **Step 6: Update `.gitignore`**

Add under the personal-content section:

```
# Version-history snapshots (local only, like drafts)
articles/.versions/
```

- [ ] **Step 7: Manual smoke test**

Shell A: `node server.js`
Shell B:

```bash
curl -s -XPOST localhost:8765/api/versions/smoke.md -H 'Content-Type: application/json' \
  -d '{"reason":"test","article":{"id":"s1","title":"Smoke","body":"first body"}}'
curl -s localhost:8765/api/versions/smoke.md
```

Expected: first prints `{"ok":true,"id":...,"reason":"test",...}`; second lists one version. Clean up: `rm -rf articles/.versions/smoke`.

- [ ] **Step 8: Commit**

```bash
git add server.js .gitignore test/versions.test.js shared/frontmatter.js
git commit -m "feat: version snapshot storage and /api/versions endpoints"
```

---

### Task 3: Frontend snapshot layer

**Files:**
- Modify: `index.html` (snapshot helpers + calls at hook points)

**Interfaces:**
- Consumes: `bridgeConnected()`, `current()`, `toast()`, `slugify()`, `LS_KEY`, `Frontmatter.parseFrontmatter`, `/api/versions` (Task 2).
- Produces:
  - `async snapshotArticle(a, reason) -> void` — backend when connected, else `localStorage[LS_KEY + ":versions"][a.id]`. Never throws; logs + toasts on failure.
  - `async listArticleVersions(a) -> Array<{id, ts, reason, pinned, chars, local?}>`
  - `async readArticleVersion(a, id) -> {title, summary, body} | null`
  - `async pinArticleVersion(a, id, pinned) -> void`

- [ ] **Step 1: Add the snapshot module**

Add near `commitSave` in `index.html`:

```js
/* ---------------- version snapshots ---------------- */
const VERSIONS_LS = LS_KEY + ":versions";

function localVersions() {
  try { return JSON.parse(localStorage.getItem(VERSIONS_LS)) || {}; }
  catch (e) { return {}; }
}
function saveLocalVersions(map) {
  try { localStorage.setItem(VERSIONS_LS, JSON.stringify(map)); } catch (e) {}
}
function versionFile(a) { return a._file || `${slugify(a.title)}.md`; }

async function snapshotArticle(a, reason) {
  if (!a) return;
  const payload = { id: a.id, title: a.title, summary: a.summary || "", body: a.body || "",
    platform: a.platform, status: a.status, tags: a.tags || [], created: a.created };
  try {
    if (bridgeConnected()) {
      const res = await fetch(`/api/versions/${encodeURIComponent(versionFile(a))}`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason, article: payload })
      });
      if (!res.ok) throw new Error("backend " + res.status);
      return;
    }
    const map = localVersions();
    const list = map[a.id] || [];
    const id = new Date().toISOString().replace(/[:.]/g, "-");
    list.unshift({ id, ts: new Date().toISOString(), reason: reason || "snapshot",
      pinned: false, chars: payload.body.length, local: true, snapshot: payload });
    // keep all pinned + 30 newest non-pinned
    map[a.id] = list.filter(v => v.pinned).concat(list.filter(v => !v.pinned).slice(0, 30));
    saveLocalVersions(map);
  } catch (e) {
    console.error("snapshot failed:", e);
    toast("Couldn't save a version snapshot — your edit still went through.", "bad");
  }
}

async function listArticleVersions(a) {
  if (!a) return [];
  if (bridgeConnected()) {
    try {
      const res = await fetch(`/api/versions/${encodeURIComponent(versionFile(a))}`);
      const data = await res.json();
      return data.versions || [];
    } catch (e) { return []; }
  }
  return localVersions()[a.id] || [];
}

async function readArticleVersion(a, id) {
  if (!a) return null;
  if (bridgeConnected()) {
    try {
      const res = await fetch(`/api/versions/${encodeURIComponent(versionFile(a))}/${encodeURIComponent(id)}`);
      if (!res.ok) return null;
      const data = await res.json();
      const parsed = Frontmatter.parseFrontmatter(data.text, a.id);
      return { title: parsed.title, summary: parsed.summary, body: parsed.body };
    } catch (e) { return null; }
  }
  const entry = (localVersions()[a.id] || []).find(v => v.id === id);
  return entry ? { title: entry.snapshot.title, summary: entry.snapshot.summary, body: entry.snapshot.body } : null;
}

async function pinArticleVersion(a, id, pinned) {
  if (!a) return;
  if (bridgeConnected()) {
    await fetch(`/api/versions/${encodeURIComponent(versionFile(a))}/${encodeURIComponent(id)}/pin`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pinned })
    });
    return;
  }
  const map = localVersions();
  const entry = (map[a.id] || []).find(v => v.id === id);
  if (entry) { entry.pinned = pinned; saveLocalVersions(map); }
}
```

- [ ] **Step 2: Snapshot before the agent run**

In `runAiAssist()`, immediately after `aiAssistResult = null;` (before `renderInspector()`), add:

```js
  await snapshotArticle(a, `before ${agentTask} · ${(AGENT_TARGETS[agentTarget] || AGENT_TARGETS.codex).label}`);
```

- [ ] **Step 3: Snapshot before applying the agent result**

Change `function applyAiAssistResult()` to `async function applyAiAssistResult()`, and before the first `a.title = ...` assignment add:

```js
  await snapshotArticle(a, "before apply");
```

Verify the Apply button's `onclick` (in `wireAgents`) doesn't rely on a return value.

- [ ] **Step 4: Snapshot before the platform convert**

Change `function applyPlatformReadyToDraft()` to `async function applyPlatformReadyToDraft()`, and after `if (!confirm(warning)) return;` add:

```js
  await snapshotArticle(a, "before " + out.label + " convert");
```

Verify its button caller ignores the return value.

- [ ] **Step 5: Manual verification**

Start the app, open an article, run a Polish task. In DevTools console:

```js
await listArticleVersions(current())
```

Expected: a `before Polish · <engine>` entry, and after clicking Apply, a `before apply` entry too.

- [ ] **Step 6: Commit**

```bash
git add index.html
git commit -m "feat: snapshot articles before agent runs, applies, and converts"
```

---

### Task 4: History tab + diff renderer

**Files:**
- Modify: `index.html` (script include, tab button, routing, `diffToHtml`, `renderHistory`, `wireHistory`, `restoreVersion`, CSS)

**Interfaces:**
- Consumes: `listArticleVersions`, `readArticleVersion`, `pinArticleVersion`, `snapshotArticle` (Task 3), `window.ArticleDiff.diffWords` (Task 1), `esc`, `current`, `openEditor`, `scheduleSave`, `renderInspector`, `toast`.
- Produces: `diffToHtml(oldStr, newStr) -> string`; `renderHistory(body, a)`; `wireHistory()`; `restoreVersion(id)`.

- [ ] **Step 1: Load the diff script**

After `<script src="shared/frontmatter.js"></script>` (index.html:635):

```html
<script src="shared/diff.js"></script>
```

- [ ] **Step 2: Add the tab button**

In `#inspTabs` (index.html:494-499), after the People button:

```html
        <button data-tab="history">History</button>
```

- [ ] **Step 3: Route the tab**

In `renderInspector()`, in the render dispatch add before the `else` (renderAgents):

```js
  else if (inspTab === "history") renderHistory(body, a);
```

and in the wiring block:

```js
  if (inspTab === "history") wireHistory();
```

- [ ] **Step 4: CSS + diff-to-HTML helper**

Add to the app's `<style>` block:

```css
.diff ins { background: #d6f5d6; text-decoration: none; }
.diff del { background: #ffd6d6; text-decoration: line-through; }
.diff { white-space: pre-wrap; font: 13px/1.5 ui-monospace, monospace; max-height: 320px; overflow: auto; padding: 8px; border: 1px solid var(--line, #ddd); border-radius: 6px; }
.hist-row { padding: 8px 0; border-bottom: 1px solid var(--line, #eee); }
.hist-meta { font-size: 12px; opacity: 0.7; }
.hist-actions { margin-top: 4px; display: flex; gap: 6px; }
```

Add the helper (uses existing `esc`):

```js
function diffToHtml(oldStr, newStr) {
  const segs = ArticleDiff.diffWords(oldStr || "", newStr || "");
  return '<div class="diff">' + segs.map(s =>
    s.op === "add" ? `<ins>${esc(s.text)}</ins>` :
    s.op === "del" ? `<del>${esc(s.text)}</del>` : esc(s.text)
  ).join("") + "</div>";
}
```

- [ ] **Step 5: Render + wire the History tab**

```js
function renderHistory(body, a) {
  if (!a) { body.innerHTML = `<div class="empty-hint">No article open.</div>`; return; }
  body.innerHTML = `<div class="hist-head" style="margin-bottom:8px">
      <button id="pinNow" class="btn-secondary">Pin current version</button>
    </div>
    <div id="histList" class="empty-hint">Loading…</div>`;
  listArticleVersions(a).then(list => {
    const el = document.getElementById("histList");
    if (!el) return;
    if (!list.length) {
      el.className = "empty-hint";
      el.textContent = "No versions yet. Snapshots are taken before each AI run, apply, and format convert.";
      return;
    }
    el.className = "";
    el.innerHTML = list.map(v => `
      <div class="hist-row" data-id="${esc(v.id)}">
        <div><b>${esc(v.reason || "snapshot")}</b>${v.pinned ? " 📌" : ""}${v.local ? ' <span class="tag">local only</span>' : ""}</div>
        <div class="hist-meta">${esc((v.ts || "").replace("T", " ").slice(0, 16))} · ${v.chars} chars</div>
        <div class="hist-actions">
          <button data-act="diff" data-id="${esc(v.id)}">Diff</button>
          <button data-act="restore" data-id="${esc(v.id)}">Restore</button>
          <button data-act="pin" data-id="${esc(v.id)}">${v.pinned ? "Unpin" : "Pin"}</button>
        </div>
        <div class="hist-diff" id="diff-${esc(v.id)}"></div>
      </div>`).join("");
  });
}

function wireHistory() {
  const pin = document.getElementById("pinNow");
  if (pin) pin.onclick = async () => {
    const a = current();
    await snapshotArticle(a, "pinned");
    const list = await listArticleVersions(a);
    if (list[0]) await pinArticleVersion(a, list[0].id, true);
    renderInspector();
  };
  document.querySelectorAll(".hist-actions button").forEach(btn => {
    btn.onclick = async () => {
      const a = current(); const id = btn.dataset.id; const act = btn.dataset.act;
      if (act === "diff") {
        const target = document.getElementById("diff-" + id);
        if (target.innerHTML) { target.innerHTML = ""; return; }   // toggle off
        const ver = await readArticleVersion(a, id);
        if (ver) target.innerHTML = diffToHtml(ver.body, a.body);  // old = snapshot, new = current draft
      } else if (act === "restore") {
        await restoreVersion(id);
      } else if (act === "pin") {
        const list = await listArticleVersions(a);
        const cur = list.find(v => v.id === id);
        await pinArticleVersion(a, id, !(cur && cur.pinned));
        renderInspector();
      }
    };
  });
}

async function restoreVersion(id) {
  const a = current();
  if (!a) return;
  const ver = await readArticleVersion(a, id);
  if (!ver) return toast("Couldn't read that version.", "bad");
  if (!confirm("Restore this version? Your current draft is snapshotted first, so this is undoable.")) return;
  await snapshotArticle(a, "before restore");
  if (ver.title) a.title = ver.title;
  a.summary = ver.summary || "";
  a.body = ver.body || "";
  openEditor();
  scheduleSave();
  renderInspector();
  toast("Version restored. Review before publishing.", "good");
}
```

- [ ] **Step 6: Manual verification**

Start app, open an article that has history, open the History tab.
- **Diff** on a row → inline green/red diff against the current draft; click again to collapse.
- **Restore** → confirm dialog, draft reverts, a new `before restore` row appears at top.
- **Pin** → row shows 📌; create 30+ newer versions and confirm the pinned one survives.

- [ ] **Step 7: Commit**

```bash
git add index.html
git commit -m "feat: History tab with word-level diff, restore, and pin"
```

---

### Task 5: Diff gate on the agent result

**Files:**
- Modify: `index.html` (`renderAgents` result block + `wireAgents` diff population)

**Interfaces:**
- Consumes: `aiAssistResult` (`{title, summary, body, notes}`), `current()`, `diffToHtml` (Task 4), `applyAiAssistResult` (Task 3, async).
- Produces: the agent result area renders a word-level diff of `current().body` → `aiAssistResult.body` in place of the truncated `<pre>`.

- [ ] **Step 1: Replace the raw preview with a diff container**

In `renderAgents()` (result block at index.html:2038-2042), replace the `<pre>…</pre>` line with:

```js
      <div id="aiResultDiff"></div>
```

Leave the surrounding block, notes line, and the existing Apply/Discard buttons untouched (reuse their current element ids).

- [ ] **Step 2: Populate the diff after render**

At the end of `wireAgents()`, after the existing apply/discard wiring, add:

```js
  const diffBox = document.getElementById("aiResultDiff");
  if (diffBox && aiAssistResult) {
    const a = current();
    diffBox.innerHTML = diffToHtml(a ? a.body : "", aiAssistResult.body || "");
  }
```

Confirm the existing Apply button calls `applyAiAssistResult()` (now async, snapshots `before apply`), and Discard still does `aiAssistResult = null; renderInspector();` (index.html:2156).

- [ ] **Step 3: Manual verification**

Start app, run a Polish task. The result area shows the rewrite as an inline diff (green additions, red deletions) vs the current draft. **Apply** commits it and leaves a `before apply` snapshot in History; **Discard** drops it.

- [ ] **Step 4: Full regression + commit**

Run: `npm test`
Expected: all frontmatter, diff, and versions checks pass.

```bash
git add index.html
git commit -m "feat: show AI rewrites as a diff before applying"
```

---

## Self-Review

**Spec coverage:**
- Blind overwrite + on-disk rewrite problem → Task 3 snapshots before the POST and before apply. ✓
- `shared/diff.js` UMD, word-level, no deps → Task 1. ✓
- Sidecar storage `articles/.versions/<slug>/` with `versionOf`/`versionReason`/`pinned` → Task 2. ✓
- localStorage fallback labelled "local only" → Task 3 (`local: true`) + Task 4 render. ✓
- History tab, diff vs current, restore → Task 4. ✓
- Backend API under `localOnly`, awaited handlers, id path guard → Task 2. ✓
- Diff gate replacing blind apply → Task 5. ✓
- Retention 30 + pinned never pruned/counted → Task 2 `pruneVersions` (filters pinned before slicing). ✓
- Snapshot failure never blocks edit → Task 3 `snapshotArticle` try/catch. ✓
- Restore replaces title/summary/body only → Task 4 `restoreVersion`. ✓
- `.gitignore` + `package.json` → Task 2 / Task 1. ✓
- Tests for diff + snapshot round-trip → Task 1 / Task 2. ✓

**Placeholder scan:** No TBD/TODO. The "reuse existing ids" notes in Task 5 are verify-against-reality instructions with concrete code given, not placeholders.

**Type consistency:** `diffWords` returns `{op,text}`, consumed identically in `diffToHtml` (Tasks 1,4,5). Frontend `snapshotArticle(a,reason)` / `listArticleVersions(a)` / `readArticleVersion(a,id)` / `pinArticleVersion(a,id,pinned)` signatures match across Tasks 3–5. Backend `writeVersion/listVersions/readVersion/setVersionPin/pruneVersions` names match the test (Task 2 Step 1) and routes (Step 5). Metadata shape `{id,ts,reason,pinned,chars}` is identical in backend, localStorage fallback, and render.

**One risk flagged:** Task 2 assumes `FM.toFrontmatter`/`parseFrontmatter` round-trip the three new scalar keys; Step 4 verifies and points at the fix location if not. This is the only place the plan touches an existing shared contract.
