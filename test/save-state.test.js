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
    backendBridge: true,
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
    PLATFORMS: {
      linkedin: { label: "LinkedIn", color: "blue" },
      blog: { label: "Blog", color: "gray" }
    },
    ArticlePath: {
      isFoldered() { return true; },
      articleDir() { return "saved-article"; }
    },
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
