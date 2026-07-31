/* ============================================================
   Article Studio — derived article properties ("NEEDS WORK")
   Everything here is computed from the EXPORTED text, so a card can
   never claim a problem that publishing would not actually have.

   These are the facets the sidebar filters and badges on. They exist
   because the stored fields alone cannot answer "what is dead weight":
   an article can be status=ready and still be unpublishable.
   ============================================================ */
(function (root, factory) {
  const isNode = typeof module === "object" && module.exports;
  const P = isNode ? require("./platform.js") : root.Platform;
  const C = isNode ? require("./checklist.js") : root.Checklist;
  const api = factory(P, C);
  if (isNode) module.exports = api; else root.Facets = api;
})(typeof self !== "undefined" ? self : this, function (P, C) {

  const STALE_DAYS = 7;

  /* Reduce a value to a whole calendar day. Comparing raw timestamps would
     let an article flip to stale partway through the day depending on when
     it was last saved — a boundary that moves under you.

     Two input shapes, deliberately handled differently:
       "2026-07-31"              a calendar DATE (publishDate, today) — has no
                                 timezone, so read its parts directly. Passing
                                 it to `new Date` yields UTC midnight, which is
                                 the PREVIOUS local day west of Greenwich.
       "2026-07-31T14:24:00Z"    an INSTANT (updated, created) — map it to the
                                 local calendar day it happened on. */
  function dayNumber(value) {
    if (value == null) return null;
    const s = typeof value === "string" ? value : String(value);
    const bare = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    if (bare) return Math.floor(Date.UTC(+bare[1], +bare[2] - 1, +bare[3]) / 86400000);
    const d = new Date(s);
    if (isNaN(d)) return null;
    return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  }

  function titleKey(a) { return String(a.title || "").trim().toLowerCase(); }

  function context(articles, todayISO) {
    const titles = new Map();
    for (const a of articles || []) {
      const k = titleKey(a);
      if (!k) continue;                       // untitled is not a collision
      titles.set(k, (titles.get(k) || 0) + 1);
    }
    return { today: dayNumber(todayISO || new Date()), titles };
  }

  function of(a, ctx) {
    const m = P.measure(a);
    const exported = P.platformReady(a).text || "";
    const urls = exported.match(/\bhttps?:\/\/\S+/g) || [];

    // Length first: it is the more actionable of the two block causes.
    let blockReason = "";
    if (m.over) blockReason = `${m.chars}/${m.limit}`;
    else if (urls.length) blockReason = `${urls.length} link${urls.length === 1 ? "" : "s"}`;

    const todo = /<!--[\s\S]*?TODO[\s\S]*?-->/i.test(a.body || "");

    const updatedDay = dayNumber(a.updated || a.created);
    const age = (ctx.today != null && updatedDay != null) ? ctx.today - updatedDay : 0;
    const stale = a.status !== "posted" && age >= STALE_DAYS;

    const key = titleKey(a);

    return {
      blocked: !!blockReason,
      blockReason,
      todo,
      stale,
      staleDays: age,
      // Gates alone pass articles whose titles still say "TODO:", because
      // comments are stripped on export. Postable must mean postable.
      postable: C.score(a).failing.length === 0 && !todo,
      duplicate: !!key && (ctx.titles.get(key) || 0) > 1,
      expWords: P.wordCount(exported),
      chars: m.chars
    };
  }

  function counts(articles, ctx) {
    const out = { blocked: 0, todo: 0, stale: 0, postable: 0, duplicate: 0 };
    for (const a of articles || []) {
      const f = of(a, ctx);
      for (const k of Object.keys(out)) if (f[k]) out[k]++;
    }
    return out;
  }

  return { of, context, counts, STALE_DAYS };
});
