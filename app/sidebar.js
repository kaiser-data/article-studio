/* ---------------- sidebar: tabs, filters, cards ----------------
   Focus answers "what do I finish next" and deliberately ignores the filter
   rows — a filter silently hiding an overdue article would defeat the tab.
   All and Archive are filterable.

   Everything a card claims is computed from the EXPORTED text (shared/facets.js),
   so a card can never report a problem publishing would not actually have. */

const FILTER_ROWS = [
  { key: "status", label: "Status", chips: [
    { id: "idea", label: "Idea" }, { id: "drafting", label: "Drafting" },
    { id: "ready", label: "Ready" }, { id: "posted", label: "Posted" }
  ]},
  { key: "when", label: "When", chips: [
    { id: "overdue", label: "Overdue" }, { id: "soon", label: "Next 7d" },
    { id: "later", label: "Later" }, { id: "nodate", label: "No date" }
  ]},
  { key: "needs", label: "Needs work", chips: [
    { id: "blocked", label: "⛔ Blocked" }, { id: "todo", label: "⚠ TODO" },
    { id: "stale", label: "💤 Stale" }, { id: "postable", label: "✓ Postable" }
  ]}
];

// Local calendar date — never toISOString(), which is UTC and flips the day
// for anyone east or west of Greenwich at the edges.
function ymd(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function todayISO() { return ymd(new Date()); }

function articleFile(a) { return a._file || null; }
function isArchived(a) {
  const f = articleFile(a);
  return !!f && Collections.isArchived(state.collections || Collections.EMPTY, f);
}

function whenBucket(a, today) {
  if (!a.publishDate) return "nodate";
  if (a.publishDate < today) return "overdue";
  const d = new Date(today); d.setDate(d.getDate() + 7);
  return a.publishDate <= ymd(d) ? "soon" : "later";
}

/* Within a row: OR. Across rows: AND.
   Chip counts call this with a probe filter set (this row replaced by the
   single chip), so a count shows what clicking that chip would reveal. */
function matches(a, f, ctx, today) {
  if (f.status.length && !f.status.includes(a.status)) return false;
  if (f.when.length && !f.when.includes(whenBucket(a, today))) return false;
  if (f.needs.length) {
    const facets = Facets.of(a, ctx);
    if (!f.needs.some(k => facets[k])) return false;
  }
  if (f.platform.length && !f.platform.includes(a.platform)) return false;
  if (f.collection.length) {
    const file = articleFile(a);
    const mine = file ? Collections.membership(state.collections || Collections.EMPTY, file) : [];
    if (!f.collection.some(id => mine.includes(id))) return false;
  }
  if (searchText) {
    const hay = (a.title + " " + a.body + " " + (a.tags || []).join(" ")).toLowerCase();
    if (!hay.includes(searchText)) return false;
  }
  return true;
}

/* The tab decides the pool; the filters narrow it. Archive is a separate pool,
   not a filter, so archived work can never leak into Focus or All. */
function tabArticles() {
  const archived = activeTab === "archive";
  return state.articles.filter(a => isArchived(a) === archived);
}

function sidebarArticles() {
  const today = todayISO();
  const pool = tabArticles();
  const ctx = Facets.context(pool, today);
  return pool.filter(a => matches(a, filters, ctx, today));
}

function renderSidebar() {
  $$("#sideTabs button").forEach(b => b.setAttribute("aria-selected", String(b.dataset.tab === activeTab)));
  renderLanes();
}
