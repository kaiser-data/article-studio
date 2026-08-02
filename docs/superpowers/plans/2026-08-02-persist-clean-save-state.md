# Persist Clean Save State Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ensure a successful connected article save persists `_dirty: false`, so startup import displays the newest disk version.

**Architecture:** Keep the existing `commitSave()` lifecycle and merge policy. Exercise the real browser save function in a Node `vm` harness, mocking only the external write boundary, then add one post-success `saveLocal()` call after `_dirty` becomes false.

**Tech Stack:** Browser JavaScript, Node.js built-in `assert`/`vm`, existing dependency-free test runner.

## Global Constraints

- Preserve genuine unsaved edits when a write conflicts or fails.
- Do not change startup merge precedence, force-reload behavior, article content, or the storage schema.
- Preserve the user's unrelated modifications in `shared/docx.js` and `test/docx.test.js`.
- Use test-driven development: observe the regression test fail before changing production code.

---

### Task 1: Persist the clean flag after a successful connected save

**Files:**
- Create: `test/save-state.test.js`
- Modify: `app/articles.js:167-180`
- Modify: `package.json:9`

**Interfaces:**
- Consumes: `commitSave(opts?: object): Promise<void>`, `writeArticleFile(article, opts): Promise<true | false | "conflict">`, and `saveLocal(): void`.
- Produces: successful connected saves whose final persisted article snapshot has `_dirty === false`; conflict and failure snapshots retain `_dirty === true`.

- [x] **Step 1: Write the failing lifecycle regression test**

Create `test/save-state.test.js`. Load the real `app/articles.js` into a Node `vm` context. Provide an article with `_dirty: true`, capture each real `commitSave()` call to `saveLocal()`, and substitute only `writeArticleFile()` because it is the external filesystem/backend boundary.

```js
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const source = fs.readFileSync(path.join(__dirname, "..", "app", "articles.js"), "utf8");
let passed = 0;

async function check(name, fn) {
  await fn();
  passed++;
  console.log("  ✓ " + name);
}

function lifecycle(writeResult) {
  const article = {
    id: "a1",
    title: "Saved article",
    body: "newest body",
    platform: "linkedin",
    status: "drafting",
    tags: [],
    images: [],
    _dirty: true
  };
  const snapshots = [];
  const saveEl = {
    textContent: "",
    title: "",
    classList: { add() {}, remove() {} }
  };
  const context = {
    state: { articles: [article] },
    currentId: article.id,
    filters: { platform: [] },
    current() { return article; },
    nowISO() { return "2026-08-02T18:00:00.000Z"; },
    saveLocal() {
      snapshots.push(JSON.parse(JSON.stringify(context.state)));
    },
    bridgeConnected() { return true; },
    async writeArticleFile() { return writeResult; },
    renderSidebar() {},
    renderAll() {},
    openEditor() {},
    closeEditor() {},
    toast() {},
    toastUndo() {},
    sendCollectionOp: async () => true,
    isArchived() { return false; },
    deleteArticleFile: async () => {},
    uid() { return "a2"; },
    $() { return saveEl; },
    $$() { return []; },
    PLATFORMS: { linkedin: { label: "LinkedIn", color: "blue" }, blog: { label: "Blog", color: "gray" } },
    ArticlePath: { isFoldered() { return true; }, articleDir() { return "saved-article"; } },
    setTimeout,
    clearTimeout,
    console
  };
  vm.createContext(context);
  vm.runInContext(source, context, { filename: "app/articles.js" });
  return { article, snapshots, commit: () => context.commitSave() };
}

function lastDirty(run) {
  const last = run.snapshots[run.snapshots.length - 1];
  return last.articles[0]._dirty;
}

(async () => {
  console.log("save-state lifecycle:");

  await check("successful connected save persists a clean article", async () => {
    const run = lifecycle(true);
    await run.commit();
    assert.strictEqual(lastDirty(run), false);
  });

  await check("conflicting save keeps the persisted browser copy dirty", async () => {
    const run = lifecycle("conflict");
    await run.commit();
    assert.strictEqual(lastDirty(run), true);
  });

  await check("failed save does not persist a false clean state", async () => {
    const run = lifecycle(false);
    await run.commit();
    assert.strictEqual(lastDirty(run), true);
  });

  console.log(`\n${passed} checks passed.\n`);
})().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
```

- [x] **Step 2: Run the focused test and verify RED**

Run: `node test/save-state.test.js`

Expected: FAIL only at `successful connected save persists a clean article`, reporting `true !== false`. This proves the test detects the missing clean-state persistence; the conflict and failure cases already describe the preserved behavior.

- [x] **Step 3: Implement the minimal production repair**

In `commitSave()`, persist once more only after a connected write returns `true` and `_dirty` has been cleared:

```js
    if (r === true) {
      a._dirty = false;
      saveLocal();           // persist the clean flag and the write's new mtime
    }
```

Leave the `"conflict"`, `false`, and disconnected branches unchanged.

- [x] **Step 4: Run the focused test and verify GREEN**

Run: `node test/save-state.test.js`

Expected: `3 checks passed.` with exit code 0.

- [x] **Step 5: Register the regression test in the project suite**

Add `node test/save-state.test.js` to the `npm test` chain in `package.json`, immediately after `node test/layout.test.js`.

- [x] **Step 6: Run full verification**

Run: `npm test`

Expected: every existing test file plus `save-state lifecycle` passes with exit code 0.

Run: `git diff --check`

Expected: no output and exit code 0.

Run: `git status --short`

Expected: only `app/articles.js`, `package.json`, `test/save-state.test.js`, and this plan are part of this repair; `shared/docx.js` and `test/docx.test.js` remain as preserved pre-existing modifications.

- [x] **Step 7: Commit the repair without staging unrelated work**

```bash
git add app/articles.js package.json test/save-state.test.js docs/superpowers/plans/2026-08-02-persist-clean-save-state.md
git commit -m "fix: persist clean article state after save"
```
