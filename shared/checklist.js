/* ============================================================
   Article Studio — pre-publish gates (single source of truth)
   Shared by the Guidance tab, the NEEDS WORK facets and the Focus
   ranking. Every gate measures the EXPORTED text, never raw Markdown:
   HTML comments and image embeds exist in the draft but never publish.
   ============================================================ */
(function (root, factory) {
  const P = (typeof module === "object" && module.exports) ? require("./platform.js") : root.Platform;
  const api = factory(P);
  if (typeof module === "object" && module.exports) module.exports = api;   // Node
  else root.Checklist = api;                                                // browser -> window.Checklist
})(typeof self !== "undefined" ? self : this, function (P) {

  function firstLine(body) { return ((body || "").split("\n").find(l => l.trim()) || "").trim(); }

  const CHECKLISTS = {
    linkedin: [
      { id: "hook", label: "Hook fits before ‘see more’ (first line ≤ 210 chars)",
        auto: a => { const l = firstLine(a.body).length; return l > 0 && l <= 210; } },
      { id: "hashtags", label: "3–5 hashtags",
        auto: a => { const n = ((a.body || "").match(/#[\p{L}\w]+/gu) || []).length; return n >= 3 && n <= 5; } },
      { id: "len", label: "Under 3000 characters",
        auto: a => { const m = P.measure(a); return m.chars > 0 && !m.over; } },
      // Tests the EXPORT: a URL inside <!-- --> is stripped and never publishes,
      // so flagging it was a false positive on 1 of the 4 articles this caught.
      { id: "links", label: "Links moved to the first comment (none in body)",
        auto: a => !/\bhttps?:\/\//.test(P.platformReady(a).text) },
      { id: "mention", label: "Tagged relevant people / added @mentions" },
      { id: "cta", label: "Ends with a clear question or CTA" }
    ],
    medium: [
      { id: "subheads", label: "Has subheadings (## …)", auto: a => /^##\s/m.test(a.body || "") },
      { id: "len", label: "Substantial (≥ 800 words)", auto: a => P.wordCount(a.body) >= 800 },
      { id: "cover", label: "Cover image added", auto: a => (a.images || []).length >= 1 },
      { id: "tags", label: "1–5 tags set", auto: a => (a.tags || []).length >= 1 && (a.tags || []).length <= 5 },
      { id: "quote", label: "Pull quote or takeaways added" }
    ],
    toastmasters: [
      { id: "len", label: "500–800 words",
        auto: a => { const w = P.wordCount(a.body); return w >= 500 && w <= 800; } },
      { id: "cta", label: "Ends with an invitation / call to action" },
      { id: "pathways", label: "Ties back to Pathways / roles" }
    ],
    luma: [
      { id: "date", label: "Event / publish date set", auto: a => !!a.publishDate },
      { id: "cover", label: "Cover image (16:9) added", auto: a => (a.images || []).length >= 1 },
      { id: "agenda", label: "Agenda / timeline included" },
      { id: "logistics", label: "Date, time, location & RSVP clear" }
    ],
    blog: [
      { id: "heads", label: "Clear heading structure (## …)", auto: a => /^##\s/m.test(a.body || "") },
      { id: "meta", label: "Meta description set (Summary)", auto: a => !!(a.summary || "").trim() },
      { id: "links", label: "Links checked" }
    ]
  };

  const CHECK_UNIVERSAL = [
    { id: "alt", label: "All images have alt text", fix: "alttext",
      auto: a => { const imgs = [...(a.body || "").matchAll(/!\[([^\]]*)\]\([^)]+\)/g)];
        return imgs.length === 0 || imgs.every(m => m[1].trim().length > 0); } }
  ];

  function itemsFor(a) {
    return (CHECKLISTS[a.platform] || CHECKLISTS.blog).concat(CHECK_UNIVERSAL);
  }

  /* Only auto-gates are scored — manual checkboxes are the writer's judgement
     and would make "how nearly done" depend on remembering to tick a box. */
  function score(a) {
    const auto = itemsFor(a).filter(i => i.auto);
    const failing = auto.filter(i => !i.auto(a)).map(i => i.label);
    return { passed: auto.length - failing.length, total: auto.length, failing };
  }

  return { firstLine, itemsFor, score, CHECKLISTS, CHECK_UNIVERSAL };
});
