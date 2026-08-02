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

/* ---------------- filter panel ---------------- */

function activeFilterCount() {
  return Object.values(filters).reduce((n, arr) => n + arr.length, 0);
}

/* A row renders only when it can discriminate: with every article on one
   platform, a platform row would be one live chip beside four dead ones. */
function dynamicRows() {
  const rows = FILTER_ROWS.slice();
  const pool = tabArticles();
  const plats = [...new Set(pool.map(a => a.platform))];
  if (plats.length > 1) {
    rows.push({ key: "platform", label: "Platform",
      chips: plats.map(p => ({ id: p, label: (PLATFORMS[p] || {}).label || p })) });
  }
  const cols = Collections.userCollections(state.collections || Collections.EMPTY);
  if (cols.length) {
    rows.push({ key: "collection", label: "Collection",
      chips: cols.map(c => ({ id: c.id, label: c.label })) });
  }
  return rows;
}

function renderFilterPanel() {
  const panel = $("#filterPanel");
  if (!panel) return;
  if (activeTab === "focus") { panel.innerHTML = ""; return; }   // Focus ignores filters

  const today = todayISO();
  const pool = tabArticles();
  const ctx = Facets.context(pool, today);
  const n = activeFilterCount();

  const rows = dynamicRows().map(row => {
    const chips = row.chips.map(chip => {
      // Count as if this row's other selections were not applied, so the
      // number shows what clicking would actually reveal.
      const probe = { ...filters, [row.key]: [chip.id] };
      const count = pool.filter(a => matches(a, probe, ctx, today)).length;
      const on = filters[row.key].includes(chip.id);
      const dead = count === 0 && !on;
      return `<button class="fchip ${on ? "on" : ""} ${dead ? "dead" : ""}"
        data-row="${row.key}" data-chip="${esc(chip.id)}" ${dead ? "disabled" : ""}
        aria-pressed="${on}">${chip.label} <b>${count}</b></button>`;
    }).join("");
    return `<div class="frow"><div class="frow-label">${row.label}</div>
      <div class="frow-chips">${chips}</div></div>`;
  }).join("");

  panel.innerHTML = `
    <button class="filter-head" id="filterToggle" aria-expanded="${filtersOpen}">
      <span>Filters</span>
      ${n ? `<span class="fcount">${n}</span>` : ""}
      <span class="fcaret">${filtersOpen ? "▾" : "▸"}</span>
    </button>
    ${filtersOpen ? `<div class="frows">
      <div class="fhint">within a row: any · across rows: all</div>
      ${rows}
      ${n ? `<button class="btn ghost sm fclear" id="filterClear">Clear all</button>` : ""}
    </div>` : ""}`;

  $("#filterToggle").onclick = () => {
    filtersOpen = !filtersOpen;
    localStorage.setItem("articleStudio.filtersOpen", filtersOpen ? "1" : "0");
    renderFilterPanel();
  };
  const clear = $("#filterClear");
  if (clear) clear.onclick = () => {
    filters = { status: [], when: [], needs: [], platform: [], collection: [] };
    renderSidebar();
  };
  $$("#filterPanel .fchip:not([disabled])").forEach(c => c.onclick = () => {
    const row = c.dataset.row, id = c.dataset.chip;
    filters[row] = filters[row].includes(id)
      ? filters[row].filter(x => x !== id)
      : filters[row].concat(id);
    renderSidebar();
  });
}

/* ---------------- cards ---------------- */

/* One severity badge per card, highest precedence wins, so cards stay
   scannable. The duplicate marker is orthogonal and may appear alongside. */
function badgeFor(f) {
  if (f.blocked)  return `<span class="badge b-block" title="Cannot publish as-is">⛔ ${esc(f.blockReason)}</span>`;
  if (f.todo)     return `<span class="badge b-todo" title="Unfinished scaffolding in the draft">⚠ TODO</span>`;
  if (f.stale)    return `<span class="badge b-stale" title="Untouched for ${f.staleDays} days">💤 ${f.staleDays}d</span>`;
  if (f.postable) return `<span class="badge b-ok" title="Every gate passes">✓</span>`;
  return "";
}

function cardHtml(a, ctx, extra) {
  const p = PLATFORMS[a.platform] || PLATFORMS.blog;
  const f = Facets.of(a, ctx);
  const sch = scheduleChip(a);
  return `<div class="card ${a.id === currentId ? "sel" : ""}" data-id="${a.id}">
    <div class="c-title">${esc(a.title) || '<span style="color:var(--text-dim2)">Untitled</span>'}</div>
    <div class="c-meta">
      <span class="pill" style="border-color:${p.color};color:${p.color}">${p.label}</span>
      <span>${f.expWords} words</span>
      ${sch ? `<span class="sch-chip ${sch.cls}">${sch.label}</span>` : ""}
      ${badgeFor(f)}
      ${f.duplicate ? '<span class="badge b-dupe" title="Another article has this exact title">⧉ dupe</span>' : ""}
    </div>
    ${extra || ""}
  </div>`;
}

/* ---------------- the three tabs ---------------- */

function renderSidebar() {
  $$("#sideTabs button").forEach(b => b.setAttribute("aria-selected", String(b.dataset.tab === activeTab)));
  renderFilterPanel();
  const lanes = $("#lanes");
  if (!lanes) return;
  const today = todayISO();
  lanes.innerHTML = activeTab === "focus" ? focusHtml(today) : listHtml(today);
  $$("#lanes .card").forEach(c => c.onclick = () => { currentId = c.dataset.id; renderSidebar(); openEditor(); });
  const ideas = $("#focusIdeas");
  if (ideas) ideas.onclick = () => {
    setLayout({ sideTab: "all" });
    filters.status = ["idea"];
    renderSidebar();
  };
}

/* Counts for the collapsed 36px rail (app/layout.js). Focus counts what the
   Focus tab would actually show, not every active article — the rail badge has
   to mean the same thing the tab does. */
function sidebarCounts() {
  const today = todayISO();
  const active = state.articles.filter(a => !isArchived(a));
  return {
    focus: Ranking.focus(active, today).reduce((n, b) => n + b.items.length, 0),
    all: active.length,
    archive: state.articles.length - active.length
  };
}

function focusHtml(today) {
  const pool = state.articles.filter(a => !isArchived(a));
  const ctx = Facets.context(pool, today);
  const buckets = Ranking.focus(pool, today);
  let html = "";
  for (const b of buckets) {
    if (!b.items.length) continue;
    if (b.key === "ideas") {
      html += `<button class="lane-more" id="focusIdeas">${b.items.length} idea${b.items.length === 1 ? "" : "s"} →</button>`;
      continue;
    }
    const cls = b.key === "overdue" ? "over" : "";
    html += `<div class="lane-head ${cls}"><span>${b.key === "overdue" ? "⚠ " : ""}${b.label}</span>
      <span class="count">${b.items.length}</span></div>`;
    for (const it of b.items) {
      const needs = it.blockers.length
        ? `<div class="c-needs">needs: ${esc(it.blockers.slice(0, 2).join(", "))}${it.blockers.length > 2 ? ` +${it.blockers.length - 2}` : ""}</div>`
        : "";
      html += cardHtml(it.article, ctx, needs);
    }
  }
  return html || `<div class="empty-hint">Nothing waiting.<br/>Everything is posted or archived.</div>`;
}

function listHtml(today) {
  const arts = sidebarArticles();
  const ctx = Facets.context(tabArticles(), today);
  let html = "";
  for (const st of STATUSES) {
    const inLane = arts.filter(a => a.status === st.key);
    if (!inLane.length) continue;
    html += `<div class="lane-head"><span class="swatch" style="background:${st.color}"></span>${st.label}
      <span class="count">${inLane.length}</span></div>`;
    for (const a of inLane) html += cardHtml(a, ctx);
  }
  if (!html) {
    html = activeFilterCount()
      ? `<div class="empty-hint">No articles match these filters.<br/><b>Clear all</b> to see everything.</div>`
      : activeTab === "archive"
        ? `<div class="empty-hint">Archive is empty.<br/>📥 on an article moves it here.</div>`
        : `<div class="empty-hint">No articles yet.<br/>Hit <b>+ New article</b> to start.</div>`;
  }
  return html;
}
