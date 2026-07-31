/* ============================================================
   Article Studio — platform export transforms (single source of truth)
   Used by the browser app (app/export.js), the CLI (scripts/measure-post.js)
   and the tests. Previously duplicated between the first two, which is how
   the length gate drifted from reality.

   Invariant: measure() counts exactly the string platformReady() returns.
   test/platform.test.js asserts it.
   ============================================================ */
(function (root, factory) {
  const U = (typeof module === "object" && module.exports)
    ? require("./unicode.js")
    : root.Unicode;
  const api = factory(U);
  if (typeof module === "object" && module.exports) module.exports = api;   // Node
  else root.Platform = api;                                                 // browser -> window.Platform
})(typeof self !== "undefined" ? self : this, function (U) {

  const LINKEDIN_LIMIT = 3000;
  const LINKEDIN_HOOK_LIMIT = 210;      // chars visible before "…see more"
  const LINKEDIN_WARN_AT = 2200;

  // HTML comments are authoring scaffolding (TODO notes, structure hints) —
  // never publishable text.
  function stripComments(md) { return (md || "").replace(/<!--[\s\S]*?-->/g, ""); }

  function wordCount(s) { return (s || "").trim() ? s.trim().split(/\s+/).length : 0; }

  // Inline style directive: :styleName[content]
  // Content is taken literally — no nested Markdown — so a directive can hold
  // asterisks and backticks without surprises.
  const DIRECTIVE_RE = /:([a-z]+)\[([^\]]*)\]/g;

  // Placeholder tokens keep already-styled runs out of the later Markdown
  // passes. Written as an escape, never as a literal control character — a raw
  // NUL in a source file makes grep and diff tools treat it as binary.
  const TOKEN = "\u0000";
  function protectDirectives(text, store) {
    return text.replace(DIRECTIVE_RE, (whole, key, content) => {
      if (!U.STYLES[key]) return whole;                 // unknown -> literal
      store.push(U.toStyle(content, key));
      return TOKEN + (store.length - 1) + TOKEN;
    });
  }
  function restore(text, store) {
    return text.replace(/\u0000(\d+)\u0000/g, (m, i) => store[Number(i)]);
  }
  function dropDirectives(text) {
    return text.replace(DIRECTIVE_RE, (whole, key, content) => U.STYLES[key] ? content : whole);
  }

  function toLinkedIn(md) {
    const links = [];
    const styled = [];
    let t = stripComments(md);
    t = t.replace(/!\[[^\]]*\]\([^)]+\)/g, "");                          // images upload separately
    t = t.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (m, text, url) => { links.push({ text, url }); return text; });
    t = protectDirectives(t, styled);
    t = t.split("\n").map(line => {
      const h = line.match(/^(#{1,6})\s+(.*)$/);
      if (h) return U.toStyle(h[2], "bold");                             // heading -> bold line
      if (/^\s*(-{3,}|\*{3,})\s*$/.test(line)) return "";                // hr -> blank
      return line.replace(/^\s*[-*+]\s+/, "• ").replace(/^\s*>\s?/, "");
    }).join("\n");
    t = t.replace(/\*\*([^*]+)\*\*/g, (m, x) => U.toStyle(x, "bold"));
    t = t.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, (m, pre, x) => pre + U.toStyle(x, "italic"));
    t = t.replace(/`([^`]+)`/g, "$1");
    t = restore(t, styled);
    t = t.replace(/\n{3,}/g, "\n\n").trim();
    return { text: t, links };
  }

  function toPlain(md) {
    return dropDirectives(stripComments(md))
      .replace(/!\[[^\]]*\]\([^)]+\)/g, "")
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1 ($2)")
      .replace(/^#{1,6}\s+/gm, "")
      .replace(/\*\*([^*]+)\*\*/g, "$1").replace(/(^|[^*])\*([^*]+)\*/g, "$1$2")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/^\s*>\s?/gm, "").replace(/^\s*[-*+]\s+/gm, "• ")
      .replace(/\n{3,}/g, "\n\n").trim();
  }

  function formatFor(a) {
    return a.platform === "medium" || a.platform === "blog" ? "medium"
      : a.platform === "luma" ? "luma"
      : a.platform === "toastmasters" ? "plain" : "linkedin";
  }

  function platformReady(a, fmt) {
    const format = fmt || formatFor(a);
    if (format === "linkedin") {
      const out = toLinkedIn(a.body);
      return { format, label: "LinkedIn", text: out.text, links: out.links,
        hint: "Ready for LinkedIn: Unicode formatting, no Markdown, links pulled out for the first comment." };
    }
    if (format === "medium") {
      const text = dropDirectives(stripComments(a.body)).replace(/\n{3,}/g, "\n\n").trim();
      return { format, label: "Medium / blog", text, links: [],
        hint: "Medium and most blogs understand Markdown, so the draft stays in Markdown." };
    }
    if (format === "luma") {
      return { format, label: "Luma", text: toPlain(a.body), links: [],
        hint: "Luma event descriptions work best as clean plain text. Use Export when you also need the .ics file." };
    }
    return { format, label: "Plain text", text: toPlain(a.body), links: [],
      hint: "Markdown markers are removed and bullets are normalized for newsletters, email, and plain-text channels." };
  }

  /* The one function every counter, gate and meter must call. Counts the
     exported string, in UTF-16 units, which is what LinkedIn enforces. */
  function measure(a, fmt) {
    const out = platformReady(a, fmt);
    const text = out.text || "";
    const chars = text.length;
    const firstLine = (text.split("\n").find(l => l.trim()) || "").trim();
    const isLinkedIn = out.format === "linkedin";
    return {
      format: out.format,
      chars,
      words: wordCount(text),
      limit: isLinkedIn ? LINKEDIN_LIMIT : null,
      hook: firstLine.length,
      hookLimit: isLinkedIn ? LINKEDIN_HOOK_LIMIT : null,
      over: isLinkedIn ? chars > LINKEDIN_LIMIT : false,
      warn: isLinkedIn ? chars > LINKEDIN_WARN_AT && chars <= LINKEDIN_LIMIT : false
    };
  }

  return { stripComments, toLinkedIn, toPlain, platformReady, measure, formatFor, wordCount,
           LINKEDIN_LIMIT, LINKEDIN_HOOK_LIMIT };
});
