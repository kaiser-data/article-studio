/* AST -> HTML, the PDF path. This string gets injected into an iframe and
   printed, so escaping is a security boundary here, not a nicety.
   Run: node test/doc-html.test.js */
const assert = require("assert");
const D = require("../shared/doc-model.js");
const H = require("../shared/doc-html.js");

let passed = 0;
function check(name, fn) { fn(); passed++; console.log("  ✓ " + name); }
const body = md => H.renderBlocks(D.parseBlocks(md));

console.log("doc html:");

/* ---------------- blocks ---------------- */

check("a paragraph becomes <p>", () => {
  assert.strictEqual(body("Hello"), "<p>Hello</p>");
});

check("a heading becomes the matching level", () => {
  assert.strictEqual(body("## Head"), "<h2>Head</h2>");
  assert.strictEqual(body("# Top"), "<h1>Top</h1>");
});

check("consecutive bullets group into ONE list", () => {
  assert.strictEqual(body("- one\n- two"), "<ul><li>one</li><li>two</li></ul>");
});

check("a paragraph between bullets closes the first list", () => {
  assert.strictEqual(body("- one\n\ntext\n\n- two"),
    "<ul><li>one</li></ul><p>text</p><ul><li>two</li></ul>");
});

/* ---------------- inline ---------------- */

check("bold is <strong>, NOT Unicode mathematical bold", () => {
  const out = body("**We built**");
  assert.strictEqual(out, "<p><strong>We built</strong></p>");
  assert.ok(!/[\u{1D400}-\u{1D7FF}]/u.test(out), "no mathematical alphanumerics");
});

check("italic is <em>", () => {
  assert.strictEqual(body("*quietly*"), "<p><em>quietly</em></p>");
});

check("a link renders as an anchor with its href", () => {
  assert.strictEqual(body("[repo](https://example.com)"),
    `<p><a href="https://example.com">repo</a></p>`);
});

/* ---------------- escaping ---------------- */

check("text is escaped", () => {
  assert.strictEqual(body("5 < 6 & <script>alert(1)</script>"),
    "<p>5 &lt; 6 &amp; &lt;script&gt;alert(1)&lt;/script&gt;</p>");
});

check("a quote in a url cannot break out of the attribute", () => {
  const out = H.renderInline([{ text: "x", href: 'https://e.com/"onmouseover="alert(1)' }]);
  assert.ok(!/"onmouseover="alert/.test(out), "quote must be encoded");
  assert.ok(out.includes("&quot;"));
});

check("a javascript: url is refused, the text survives", () => {
  const out = H.renderInline([{ text: "click", href: "javascript:alert(1)" }]);
  assert.ok(!/javascript:/i.test(out), "must not emit a javascript: href");
  assert.ok(out.includes("click"), "link text is still shown");
});

check("http, https and mailto are allowed", () => {
  for (const u of ["https://e.com", "http://e.com", "mailto:a@e.com"]) {
    assert.ok(H.renderInline([{ text: "x", href: u }]).includes(`href="${u}"`), u);
  }
});

/* ---------------- whole document ---------------- */

const ARTICLE = {
  title: "My first hackathon",
  publishDate: "2026-08-02",
  tags: ["bilt", "mobile"],
  body: "Intro **here**.\n\nSee [the repo](https://example.com)."
};

check("the document is standalone and declares utf-8", () => {
  const doc = H.buildHtmlDoc(ARTICLE);
  assert.ok(doc.startsWith("<!doctype html>"));
  assert.ok(doc.includes('charset="utf-8"'), "emoji drafts need the declaration");
  assert.ok(!/<script/i.test(doc), "a printed page runs no script");
});

check("the title, date and tags appear in the header", () => {
  const doc = H.buildHtmlDoc(ARTICLE);
  assert.ok(doc.includes("My first hackathon"));
  assert.ok(doc.includes("2026-08-02"));
  assert.ok(doc.includes("#bilt"));
});

check("the title is escaped like any other text", () => {
  assert.ok(H.buildHtmlDoc({ title: "A & B", body: "" }).includes("A &amp; B"));
});

check("links are ALSO listed at the end, where a printed page can read them", () => {
  const doc = H.buildHtmlDoc(ARTICLE);
  assert.ok(doc.includes("https://example.com"));
  assert.ok(doc.includes("Links"));
});

check("no Links section when the body has none", () => {
  assert.ok(!H.buildHtmlDoc({ title: "T", body: "plain" }).includes("Links"));
});

check("an empty body still produces a valid document", () => {
  const doc = H.buildHtmlDoc({ title: "T", body: "" });
  assert.ok(doc.startsWith("<!doctype html>"));
  assert.ok(doc.trim().endsWith("</html>"));
});

check("a missing title does not print the word undefined", () => {
  assert.ok(!/undefined/.test(H.buildHtmlDoc({ body: "hi" })));
});

console.log(`\n${passed} checks passed.\n`);
