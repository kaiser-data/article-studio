/* ============================================================
   Article Studio — document model -> HTML (the PDF path)

   The output is injected into a hidden iframe and printed, so every piece of
   article text crosses into markup here. Escaping is a security boundary, not
   formatting: a draft is user-authored text that may contain angle brackets, and
   a link URL may contain a quote. Both are handled below and both are tested.

   Print-to-PDF, deliberately: zero dependencies, selectable text, live
   hyperlinks, and print CSS controls page breaks. The cost is one extra click
   in the system dialog.
   ============================================================ */
(function (root, factory) {
  const isNode = (typeof module === "object" && module.exports);
  const D = isNode ? require("./doc-model.js") : root.DocModel;
  const api = factory(D);
  if (isNode) module.exports = api;        // Node
  else root.DocHtml = api;                 // browser -> window.DocHtml
})(typeof self !== "undefined" ? self : this, function (D) {

  function esc(s) {
    return (s == null ? "" : String(s))
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function attr(s) { return esc(s).replace(/"/g, "&quot;"); }

  // URL policy lives in doc-model so this renderer and the .docx one cannot
  // disagree about which links are safe to make live.
  const safeHref = D.safeHref;

  function renderInline(runs) {
    return (runs || []).map(r => {
      let html = esc(r.text);
      if (r.bold) html = `<strong>${html}</strong>`;
      if (r.italic) html = `<em>${html}</em>`;
      if (r.href) {
        const href = safeHref(r.href);
        if (href) html = `<a href="${attr(href)}">${html}</a>`;
      }
      return html;
    }).join("");
  }

  /* Bullets arrive as a flat run of `li` blocks — the model has no nesting —
     so the list wrapper is opened and closed here, where the neighbours are
     visible. */
  function renderBlocks(blocks) {
    let html = "", inList = false;
    const closeList = () => { if (inList) { html += "</ul>"; inList = false; } };

    for (const b of blocks || []) {
      if (b.type === "li") {
        if (!inList) { html += "<ul>"; inList = true; }
        html += `<li>${renderInline(b.inline)}</li>`;
        continue;
      }
      closeList();
      if (b.type === "h") {
        const level = Math.min(Math.max(b.level || 1, 1), 6);
        html += `<h${level}>${renderInline(b.inline)}</h${level}>`;
      } else {
        html += `<p>${renderInline(b.inline)}</p>`;
      }
    }
    closeList();
    return html;
  }

  /* Print CSS is the whole reason this is a full document rather than a
     fragment: widow/orphan control and "never break a heading off its
     paragraph" are the difference between a shareable PDF and a shuffled one. */
  const PRINT_CSS = `
    @page { margin: 20mm 18mm; }
    body { font: 11.5pt/1.65 Georgia, "Times New Roman", serif; color: #111; max-width: 42em; margin: 0 auto; }
    h1, h2, h3, h4, h5, h6 { font-family: -apple-system, "Segoe UI", Helvetica, Arial, sans-serif; line-height: 1.25; break-after: avoid; page-break-after: avoid; }
    h1 { font-size: 20pt; margin: 0 0 4pt; }
    h2 { font-size: 14pt; margin: 18pt 0 4pt; }
    h3 { font-size: 12pt; margin: 14pt 0 4pt; }
    p, li { orphans: 3; widows: 3; }
    p { margin: 0 0 9pt; }
    ul { margin: 0 0 9pt; padding-left: 1.2em; }
    a { color: #1a4f9c; }
    .doc-meta { font-family: -apple-system, "Segoe UI", Helvetica, Arial, sans-serif; font-size: 9pt; color: #666; margin: 0 0 16pt; padding-bottom: 8pt; border-bottom: 1px solid #ddd; }
    .doc-links { margin-top: 20pt; padding-top: 8pt; border-top: 1px solid #ddd; break-inside: avoid; page-break-inside: avoid; }
    .doc-links h2 { font-size: 10pt; margin: 0 0 4pt; text-transform: uppercase; letter-spacing: .06em; color: #666; }
    .doc-links li { font-size: 9pt; word-break: break-all; }
    @media print { a { text-decoration: none; } }`;

  function metaLine(a) {
    const bits = [];
    if (a.publishDate) bits.push(esc(a.publishDate));
    const tags = (a.tags || []).filter(Boolean);
    if (tags.length) bits.push(tags.map(t => "#" + esc(t)).join(" "));
    return bits.join(" · ");
  }

  function linksSection(links) {
    if (!links.length) return "";
    const items = links.map(l => {
      const href = safeHref(l.url);
      const label = esc(l.text || l.url);
      return `<li>${label} — ${href ? `<a href="${attr(href)}">${esc(l.url)}</a>` : esc(l.url)}</li>`;
    }).join("");
    return `<div class="doc-links"><h2>Links</h2><ul>${items}</ul></div>`;
  }

  /* Standalone by construction: no external stylesheet, no script, nothing to
     fetch. It has to print correctly from an iframe with no network. */
  function buildHtmlDoc(a) {
    const article = a || {};
    const blocks = D.parseBlocks(article.body);
    const title = esc(article.title || "Untitled");
    const meta = metaLine(article);
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${title}</title>
<style>${PRINT_CSS}
</style>
</head>
<body>
<h1>${title}</h1>
${meta ? `<div class="doc-meta">${meta}</div>` : ""}
${renderBlocks(blocks)}
${linksSection(D.collectLinks(blocks))}
</body>
</html>
`;
  }

  return { renderInline, renderBlocks, buildHtmlDoc, esc, attr, safeHref };
});
