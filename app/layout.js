/* ---------------- panel layout: toggles, drags, persistence ----------------

   The state machine is shared/layout-state.js (pure, unit tested). This file
   is only its DOM side: read/write localStorage, turn `effective` into classes
   and custom properties, run the drag handles, and bind the shortcuts.

   railOpen / inspTab / activeTab are declared here and are READ-ONLY MIRRORS of
   the resolved layout. Reads are everywhere and stay plain; writes must go
   through setLayout(), or the change will not persist and will be reverted by
   the next applyLayout(). */

const LAYOUT_KEY = "articleStudio.layout";

let railOpen = true;      // mirror — see setLayout()
let inspTab = "tips";     // mirror
let activeTab = "focus";  // mirror

let layoutIntent = Layout.DEFAULTS;
let layoutEffective = null;

function readLayoutIntent() {
  try {
    return Layout.normalize(JSON.parse(localStorage.getItem(LAYOUT_KEY)));
  } catch (e) {
    return Layout.normalize(null);   // corrupt store — start from defaults, never throw at boot
  }
}

function writeLayoutIntent() {
  try {
    localStorage.setItem(LAYOUT_KEY, JSON.stringify(layoutIntent));
  } catch (e) {
    /* Quota is already reported loudly by saveLocal() for article text. A lost
       panel width is not worth a second toast on every drag. */
  }
}

/* The one way to change layout. `patch` is a partial intent. */
function setLayout(patch) {
  layoutIntent = Layout.normalize({ ...layoutIntent, ...patch });
  writeLayoutIntent();
  applyLayout();
}

function toggleSidebar() {
  setLayout({ sidebar: layoutEffective.sidebar === "rail" ? "expanded" : "rail" });
}
function toggleRail() {
  if (layoutEffective.forced.rail) return;
  setLayout({ rail: !layoutIntent.rail });
}
function toggleInspector() {
  if (layoutEffective.forced.inspector) return;
  setLayout({ inspector: !layoutIntent.inspector });
}

/* ---------------- applying ---------------- */

const FORCED_HINT = "Hidden — the window is too narrow. Widen it to bring this back.";

function applyLayout() {
  const app = document.querySelector(".app");
  if (!app) return;
  const prev = layoutEffective;
  const eff = Layout.resolve(layoutIntent, window.innerWidth);
  layoutEffective = eff;

  railOpen = eff.rail;
  inspTab = eff.inspTab;
  activeTab = eff.sideTab;

  app.classList.toggle("sidebar-rail", eff.sidebar === "rail");
  app.classList.toggle("details-open", eff.inspector);
  if (eff.sidebar !== "rail") app.classList.remove("sidebar-peek");
  app.style.setProperty("--sidebar-w", eff.sidebarW + "px");
  app.style.setProperty("--inspector-w", eff.inspectorW + "px");

  const main = $("#edMain");
  if (main) {
    main.classList.toggle("rail-off", !eff.rail);
    main.style.setProperty("--rail-pct", eff.railPct + "%");
  }

  syncToggleButton("#sidebarToggle", eff.sidebar === "expanded", false, "Show or hide the article list (⌘\\)");
  syncToggleButton("#focusToggle", eff.rail, eff.forced.rail, "Show or hide the publish preview (⌘.)");
  syncToggleButton("#detailsBtn", eff.inspector, eff.forced.inspector, "Meta, images, people, guidance (⌘/)");

  // Re-render a panel only when it actually appears, not on every resize frame.
  if (eff.sidebar === "rail") renderSideRail();
  if (eff.rail && (!prev || !prev.rail)) renderRail();
  if (eff.inspector && (!prev || !prev.inspector)) renderInspector();
}

function syncToggleButton(sel, on, forced, title) {
  const b = $(sel);
  if (!b) return;
  b.classList.toggle("active", on);
  b.disabled = !!forced;
  b.title = forced ? FORCED_HINT : title;
}

/* ---------------- the 36px icon rail ---------------- */

const RAIL_TABS = [
  { tab: "focus", glyph: "◉", label: "Focus" },
  { tab: "all", glyph: "≡", label: "All" },
  { tab: "archive", glyph: "▤", label: "Archive" }
];

function renderSideRail() {
  const rail = $("#sideRail");
  if (!rail) return;
  const counts = sidebarCounts();
  rail.innerHTML = `
    <button class="srail-btn srail-expand" data-act="expand" title="Expand the article list (⌘\\)" aria-label="Expand article list">▸</button>
    ${RAIL_TABS.map(t => `
      <button class="srail-btn ${activeTab === t.tab ? "on" : ""}" data-tab="${t.tab}"
              title="${t.label} — ${counts[t.tab]}" aria-label="${t.label}, ${counts[t.tab]} articles">
        <span class="srail-glyph">${t.glyph}</span>
        <span class="srail-count">${counts[t.tab]}</span>
      </button>`).join("")}
    <button class="srail-btn srail-search" data-act="search" title="Search articles" aria-label="Search articles">⌕</button>`;

  $$("#sideRail [data-tab]").forEach(b => b.onclick = () => {
    setLayout({ sidebar: "expanded", sideTab: b.dataset.tab });
    renderSidebar();
  });
  $("#sideRail [data-act=expand]").onclick = () => setLayout({ sidebar: "expanded" });
  $("#sideRail [data-act=search]").onclick = () => {
    setLayout({ sidebar: "expanded" });
    const s = $("#search");
    if (s) s.focus();
  };
}

/* Peek: overlay the full list above the editor rather than pushing it, so the
   write column never reflows when the pointer drifts left mid-sentence. The
   dwell is what keeps that drift from being a flash of sidebar. */
const PEEK_DWELL_MS = 250;
let peekTimer = null;

function wirePeek() {
  const sidebar = $("#sidebar");
  const app = document.querySelector(".app");
  if (!sidebar || !app) return;
  sidebar.addEventListener("pointerenter", () => {
    if (!app.classList.contains("sidebar-rail")) return;
    clearTimeout(peekTimer);
    peekTimer = setTimeout(() => app.classList.add("sidebar-peek"), PEEK_DWELL_MS);
  });
  sidebar.addEventListener("pointerleave", () => {
    clearTimeout(peekTimer);
    app.classList.remove("sidebar-peek");
  });
}

/* ---------------- drag handles ---------------- */

/* Each handle lives inside its own panel and is positioned absolutely, so the
   grid keeps its column count and no extra track has to be juggled. */
const DRAGS = {
  sidebar:   { key: "sidebarW",   sign: 1 },
  inspector: { key: "inspectorW", sign: -1 },
  rail:      { key: "railPct",    sign: -1 }
};

function wireDrags() {
  $$("[data-drag]").forEach(handle => {
    const spec = DRAGS[handle.dataset.drag];
    if (!spec) return;

    handle.addEventListener("pointerdown", e => {
      e.preventDefault();
      handle.setPointerCapture(e.pointerId);
      handle.classList.add("dragging");
      const startX = e.clientX;
      const startVal = layoutIntent[spec.key];
      const rowW = ($("#edMain") || document.body).getBoundingClientRect().width || 1;

      const move = ev => {
        const dxPx = (ev.clientX - startX) * spec.sign;
        // railPct is a percentage of the editor row; the other two are pixels.
        const delta = spec.key === "railPct" ? (dxPx / rowW) * 100 : dxPx;
        setLayout({ [spec.key]: startVal + delta });
      };
      const up = () => {
        handle.classList.remove("dragging");
        handle.removeEventListener("pointermove", move);
        handle.removeEventListener("pointerup", up);
        handle.removeEventListener("pointercancel", up);
      };
      handle.addEventListener("pointermove", move);
      handle.addEventListener("pointerup", up);
      handle.addEventListener("pointercancel", up);
    });

    handle.addEventListener("dblclick", () => setLayout({ [spec.key]: Layout.DEFAULTS[spec.key] }));
  });
}

/* ---------------- boot ---------------- */

function initLayout() {
  layoutIntent = readLayoutIntent();
  wireDrags();
  wirePeek();
  // Breakpoints are about the window, and the .app grid fills it.
  window.addEventListener("resize", applyLayout);
  applyLayout();
}
