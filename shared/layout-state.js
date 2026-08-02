/* ============================================================
   Article Studio — panel layout state

   Two layers, deliberately kept apart:

     intent    what the user last chose. Changes only on a toggle or a
               drag, and is the only thing persisted.
     effective what actually renders — derived from intent plus the
               viewport width.

   Width may only ever COLLAPSE. It never opens a panel the user closed,
   and resolve() never writes back into intent, so squeezing the window
   and widening it again returns exactly the layout you had. That is the
   whole reason this is a pure function instead of a pile of DOM classes.
   ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Layout = api;
})(typeof self !== "undefined" ? self : this, function () {

  const SIDEBAR_MODES = ["expanded", "rail"];
  const INSP_TABS = ["tips", "images", "meta", "people", "agents"];
  const SIDE_TABS = ["focus", "all", "archive"];

  const DEFAULTS = Object.freeze({
    sidebar: "expanded",   // "expanded" | "rail"
    rail: true,            // live publish preview column
    inspector: false,      // details panel
    sidebarW: 280,
    inspectorW: 340,
    railPct: 45,           // rail's share of the editor row
    inspTab: "tips",
    sideTab: "focus"
  });

  /* railPct is the PREVIEW column's share of the editor row, so its upper
     bound is what stops the writing column shrinking. 70% left the writing
     side stuck at 30% — too wide when you want to read the styled preview and
     only glance at the Markdown. 85% lets the writing column become a narrow
     strip while staying wide enough to grab the drag handle back.
     Use the rail toggle (⌘.) to hide the preview entirely. */
  const LIMITS = Object.freeze({
    sidebarW: [220, 420],
    inspectorW: [280, 520],
    railPct: [15, 85]
  });

  /* Below each width that panel cannot earn its space. The sidebar is the
     gentle one — it drops to its 36px icon rail rather than vanishing, so
     nothing becomes unreachable at narrow widths. */
  const BREAKPOINTS = Object.freeze({
    inspector: 1200,
    sidebar: 950,
    rail: 760
  });

  function clamp(key, value) {
    const range = LIMITS[key];
    const n = Number(value);
    if (!Number.isFinite(n)) return DEFAULTS[key];
    if (!range) return n;
    return Math.min(range[1], Math.max(range[0], Math.round(n)));
  }

  const oneOf = (list, value, fallback) => list.includes(value) ? value : fallback;

  /* Tolerant by design: this parses whatever localStorage hands back, which
     may be from an older build, a half-written write, or nothing at all. */
  function normalize(raw) {
    const r = (raw && typeof raw === "object") ? raw : {};
    return {
      sidebar: oneOf(SIDEBAR_MODES, r.sidebar, DEFAULTS.sidebar),
      rail: "rail" in r ? !!r.rail : DEFAULTS.rail,
      inspector: "inspector" in r ? !!r.inspector : DEFAULTS.inspector,
      sidebarW: clamp("sidebarW", "sidebarW" in r ? r.sidebarW : DEFAULTS.sidebarW),
      inspectorW: clamp("inspectorW", "inspectorW" in r ? r.inspectorW : DEFAULTS.inspectorW),
      railPct: clamp("railPct", "railPct" in r ? r.railPct : DEFAULTS.railPct),
      inspTab: oneOf(INSP_TABS, r.inspTab, DEFAULTS.inspTab),
      sideTab: oneOf(SIDE_TABS, r.sideTab, DEFAULTS.sideTab)
    };
  }

  /* `forced` says a panel is hidden because of the window, not because of a
     choice — which is what lets the toggle explain itself instead of just
     looking broken. A panel the user already closed is never "forced". */
  function resolve(intent, width) {
    const i = normalize(intent);
    const w = Number.isFinite(Number(width)) ? Number(width) : Infinity;

    const railRoom = w >= BREAKPOINTS.rail;
    const inspRoom = w >= BREAKPOINTS.inspector;
    const sideRoom = w >= BREAKPOINTS.sidebar;

    return {
      sidebar: (i.sidebar === "rail" || !sideRoom) ? "rail" : "expanded",
      rail: i.rail && railRoom,
      inspector: i.inspector && inspRoom,
      sidebarW: i.sidebarW,
      inspectorW: i.inspectorW,
      railPct: i.railPct,
      inspTab: i.inspTab,
      sideTab: i.sideTab,
      forced: {
        sidebar: i.sidebar === "expanded" && !sideRoom,
        rail: i.rail && !railRoom,
        inspector: i.inspector && !inspRoom
      }
    };
  }

  return { DEFAULTS, LIMITS, BREAKPOINTS, SIDEBAR_MODES, INSP_TABS, SIDE_TABS, clamp, normalize, resolve };
});
