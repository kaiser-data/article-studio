/* ============================================================
   Article Studio — document model (single Markdown parse)

   The PDF path needs HTML and the .docx path needs OOXML. Two independent
   Markdown parsers is exactly the drift shared/platform.js exists to end, so
   both renderers walk THIS tree instead.

   What makes this different from platform.js: emphasis stays STRUCTURAL.
   toLinkedIn() turns **bold** into Unicode mathematical alphanumerics, which
   is right for a LinkedIn textarea and wrong in a document, where it breaks
   font substitution, search and spellcheck. Here bold is `bold: true` and the
   renderer decides how to say it. For the same reason :script[…] directives
   render as their plain inner text.

   Shape:
     block  = {type:"h", level:1-6, inline:[run]} | {type:"p", inline:[run]}
            | {type:"li", inline:[run]}
     run    = {text} | {text, bold} | {text, italic} | {text, href}
   Flags are OMITTED when false — never `bold: false` — so tests and renderers
   can compare runs structurally.
   ============================================================ */
(function (root, factory) {
  const isNode = (typeof module === "object" && module.exports);
  const U = isNode ? require("./unicode.js") : root.Unicode;
  const P = isNode ? require("./platform.js") : root.Platform;
  const api = factory(U, P);
  if (isNode) module.exports = api;        // Node
  else root.DocModel = api;                // browser -> window.DocModel
})(typeof self !== "undefined" ? self : this, function (U, P) {

  // Same directive grammar as platform.js. Content is taken literally, so a
  // directive can hold asterisks without being re-read as Markdown.
  const DIRECTIVE_RE = /:([a-z]+)\[([^\]]*)\]/g;
  const TOKEN = "\u0000";                          // never a literal NUL in source
  const IMAGE_RE = /!\[[^\]]*\]\([^)]+\)/g;        // images upload separately
  const HR_RE = /^\s*(-{3,}|\*{3,})\s*$/;
  const HEADING_RE = /^(#{1,6})\s+(.*)$/;
  const BULLET_RE = /^\s*[-*+]\s+(.*)$/;
  const QUOTE_RE = /^\s*>\s?/;

  // Link | bold | italic | code, tried in that order at each position, so
  // `**x**` is bold rather than two italics.
  const INLINE_RE = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`/g;

  /* Directives are pulled out BEFORE any Markdown pass and put back after the
     runs are split, which is what keeps their content literal. Unknown keys
     stay as written — a typo should look like a typo, not vanish. */
  function protectDirectives(text, store) {
    return text.replace(DIRECTIVE_RE, (whole, key, content) => {
      if (!U.STYLES[key]) return whole;
      return TOKEN + (store.push(content) - 1) + TOKEN;
    });
  }
  function restore(text, store) {
    return text.replace(/\u0000(\d+)\u0000/g, (m, i) => store[Number(i)]);
  }

  function parseInline(raw) {
    const styled = [];
    const text = protectDirectives(String(raw), styled).replace(IMAGE_RE, "");
    const runs = [];
    const push = (t, extra) => {
      const body = restore(t, styled);
      if (!body) return;
      runs.push(extra ? Object.assign({ text: body }, extra) : { text: body });
    };

    let last = 0, m;
    INLINE_RE.lastIndex = 0;
    while ((m = INLINE_RE.exec(text)) !== null) {
      push(text.slice(last, m.index));
      if (m[1] !== undefined) push(m[1], { href: m[2] });
      else if (m[3] !== undefined) push(m[3], { bold: true });
      else if (m[4] !== undefined) push(m[4], { italic: true });
      else push(m[5]);                                  // `code` -> plain text
      last = m.index + m[0].length;
    }
    push(text.slice(last));
    return runs;
  }

  /* Line-based on purpose: a heading or a bullet ends the paragraph above it
     without needing a blank line, which is how these drafts are actually
     written. */
  function parseBlocks(md) {
    const src = P.stripComments(md == null ? "" : String(md));
    const blocks = [];
    let para = [];

    const flush = () => {
      if (!para.length) return;
      const inline = parseInline(para.join("\n"));
      if (inline.length) blocks.push({ type: "p", inline });
      para = [];
    };
    const block = (type, inline, level) => {
      if (!inline.length) return;
      blocks.push(level ? { type, level, inline } : { type, inline });
    };

    for (const rawLine of src.split("\n")) {
      const line = rawLine.replace(QUOTE_RE, "");
      if (!line.trim() || HR_RE.test(line)) { flush(); continue; }

      const h = line.match(HEADING_RE);
      if (h) { flush(); block("h", parseInline(h[2]), h[1].length); continue; }

      const li = line.match(BULLET_RE);
      if (li) { flush(); block("li", parseInline(li[1])); continue; }

      para.push(line);
    }
    flush();
    return blocks;
  }

  /* An article body is authored text, so `[x](javascript:…)` in a draft would
     become a live handler in the print iframe and a live link in Word. Allow
     only the schemes a shared draft legitimately needs; anything else keeps its
     text and loses the link. Relative URLs are refused too — neither a printed
     page nor a Word document has an origin to resolve them against.
     One policy, here, because both renderers must agree. */
  const SAFE_SCHEME = /^(https?:|mailto:)/i;
  function safeHref(url) {
    const clean = String(url == null ? "" : url).trim();
    return SAFE_SCHEME.test(clean) ? clean : null;
  }

  /* Links stay inline in the document AND get listed at the end — the opposite
     of toLinkedIn(), which strips them out for the first comment. In a PDF the
     URLs are the useful part; a printed page cannot be clicked. */
  function collectLinks(blocks) {
    const out = [], seen = new Set();
    for (const b of blocks || []) {
      for (const r of b.inline || []) {
        // Filtered by the same policy the renderers use, so the list can never
        // reprint a url that no renderer would make clickable.
        const url = r.href ? safeHref(r.href) : null;
        if (!url || seen.has(url)) continue;
        seen.add(url);
        out.push({ text: r.text, url });
      }
    }
    return out;
  }

  return { parseBlocks, parseInline, collectLinks, safeHref };
});
