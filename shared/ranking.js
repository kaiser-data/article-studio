/* ============================================================
   Article Studio — Focus ordering
   Answers "what do I finish next". Posted and archived work never
   appears; filters never apply, because a filter silently hiding an
   overdue article would defeat the tab.
   ============================================================ */
(function (root, factory) {
  const isNode = typeof module === "object" && module.exports;
  const C = isNode ? require("./checklist.js") : root.Checklist;
  const api = factory(C);
  if (isNode) module.exports = api; else root.Ranking = api;
})(typeof self !== "undefined" ? self : this, function (C) {

  const SOON_DAYS = 7;

  /* Same calendar-day reduction as shared/facets.js: a bare YYYY-MM-DD is a
     date with no timezone, and passing it to `new Date` yields UTC midnight —
     the previous local day west of Greenwich. */
  function dayNumber(value) {
    if (value == null) return null;
    const s = typeof value === "string" ? value : String(value);
    const bare = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    if (bare) return Math.floor(Date.UTC(+bare[1], +bare[2] - 1, +bare[3]) / 86400000);
    const d = new Date(s);
    if (isNaN(d)) return null;
    return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  }

  const BUCKETS = [
    { key: "overdue",     label: "Overdue" },
    { key: "soon",        label: "Next 7 days" },
    { key: "readyNoDate", label: "Ready, no date" },
    { key: "inProgress",  label: "In progress" },
    { key: "ideas",       label: "Ideas" }
  ];

  function blockersFor(a, bucketKey) {
    const out = C.score(a).failing.slice();
    if (bucketKey === "readyNoDate") out.unshift("publish date");
    return out;
  }

  function focus(articles, todayISO) {
    const today = dayNumber(todayISO || new Date());
    const groups = {}; BUCKETS.forEach(b => groups[b.key] = []);

    for (const a of articles || []) {
      if (a.status === "posted") continue;
      const day = a.publishDate ? dayNumber(a.publishDate) : null;
      let key;
      if (day != null && day < today) key = "overdue";
      else if (day != null && day <= today + SOON_DAYS) key = "soon";
      else if (day != null) key = "inProgress";        // scheduled far out
      else if (a.status === "ready") key = "readyNoDate";
      else if (a.status === "idea") key = "ideas";
      else key = "inProgress";
      groups[key].push(a);
    }

    const byDate = (x, y) =>
      String(x.publishDate).localeCompare(String(y.publishDate)) ||
      String(x.title || "").localeCompare(String(y.title || ""));

    // Most nearly finished first; ties broken by most recently touched.
    const byReadiness = (x, y) => {
      const sx = C.score(x), sy = C.score(y);
      return (sy.passed - sy.total) - (sx.passed - sx.total)
        || sy.passed - sx.passed
        || String(y.updated || y.created || "").localeCompare(String(x.updated || x.created || ""));
    };

    return BUCKETS.map(b => {
      const items = groups[b.key];
      items.sort(b.key === "overdue" || b.key === "soon" ? byDate : byReadiness);
      return {
        key: b.key, label: b.label,
        items: items.map(a => ({ article: a, blockers: blockersFor(a, b.key) }))
      };
    });
  }

  return { focus, BUCKETS, SOON_DAYS };
});
