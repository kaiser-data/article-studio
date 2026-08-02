/* Document model — the ONE Markdown parse behind both the PDF and the .docx.
   The rule these guard: this AST is the contract, and it is deliberately
   NOT the LinkedIn transform. Emphasis stays structural (bold: true), never
   Unicode mathematical alphanumerics, because documents are searched,
   spellchecked and edited.
   Run: node test/doc-model.test.js */
const assert = require("assert");
const D = require("../shared/doc-model.js");

let passed = 0;
function check(name, fn) { fn(); passed++; console.log("  ✓ " + name); }

console.log("doc model:");

/* ---------------- blocks ---------------- */

check("a bare line is a paragraph", () => {
  assert.deepStrictEqual(D.parseBlocks("Hello there"),
    [{ type: "p", inline: [{ text: "Hello there" }] }]);
});

check("blank lines split paragraphs", () => {
  const b = D.parseBlocks("One\n\nTwo");
  assert.deepStrictEqual(b.map(x => x.type), ["p", "p"]);
  assert.strictEqual(b[1].inline[0].text, "Two");
});

check("a soft line break stays inside one paragraph", () => {
  const b = D.parseBlocks("One\nstill one");
  assert.strictEqual(b.length, 1);
  assert.strictEqual(b[0].inline[0].text, "One\nstill one");
});

check("headings carry their level", () => {
  assert.deepStrictEqual(D.parseBlocks("# Top"),
    [{ type: "h", level: 1, inline: [{ text: "Top" }] }]);
  assert.strictEqual(D.parseBlocks("### Third").pop().level, 3);
});

check("a heading ends the paragraph before it without a blank line", () => {
  const b = D.parseBlocks("text\n## Head");
  assert.deepStrictEqual(b.map(x => x.type), ["p", "h"]);
});

check("bullets become list items, one per line", () => {
  const b = D.parseBlocks("- one\n- two");
  assert.deepStrictEqual(b.map(x => x.type), ["li", "li"]);
  assert.strictEqual(b[0].inline[0].text, "one");
});

check("*, + and - all start a bullet", () => {
  assert.strictEqual(D.parseBlocks("* a").pop().type, "li");
  assert.strictEqual(D.parseBlocks("+ a").pop().type, "li");
});

check("a horizontal rule is dropped", () => {
  assert.deepStrictEqual(D.parseBlocks("a\n\n---\n\nb").map(x => x.type), ["p", "p"]);
});

check("blockquote markers are stripped, text is kept", () => {
  assert.deepStrictEqual(D.parseBlocks("> quoted"),
    [{ type: "p", inline: [{ text: "quoted" }] }]);
});

check("an empty body yields no blocks", () => {
  assert.deepStrictEqual(D.parseBlocks(""), []);
  assert.deepStrictEqual(D.parseBlocks("   \n\n  "), []);
  assert.deepStrictEqual(D.parseBlocks(null), []);
});

/* ---------------- inline ---------------- */

check("**bold** is a structural flag, never Unicode bold", () => {
  const runs = D.parseBlocks("**We built**").pop().inline;
  assert.deepStrictEqual(runs, [{ text: "We built", bold: true }]);
});

check("*italic* is a structural flag", () => {
  assert.deepStrictEqual(D.parseBlocks("*quietly*").pop().inline,
    [{ text: "quietly", italic: true }]);
});

check("emphasis splits a line into runs, in order", () => {
  assert.deepStrictEqual(D.parseBlocks("a **b** c").pop().inline,
    [{ text: "a " }, { text: "b", bold: true }, { text: " c" }]);
});

check("a link keeps its text INLINE and carries the href", () => {
  assert.deepStrictEqual(D.parseBlocks("See [the repo](https://example.com) now").pop().inline,
    [{ text: "See " }, { text: "the repo", href: "https://example.com" }, { text: " now" }]);
});

check("images are dropped", () => {
  assert.deepStrictEqual(D.parseBlocks("![alt](images/a.png)text").pop().inline,
    [{ text: "text" }]);
});

check("backticks are stripped, not turned into a code run", () => {
  assert.deepStrictEqual(D.parseBlocks("`cognost`").pop().inline, [{ text: "cognost" }]);
});

check("HTML comments never reach the model", () => {
  assert.deepStrictEqual(D.parseBlocks("a<!-- TODO fix -->b").pop().inline, [{ text: "ab" }]);
});

/* ---------------- directives ---------------- */

check("a directive renders as PLAIN inner text, not Unicode styling", () => {
  const runs = D.parseBlocks(":script[Cognost] shipped").pop().inline;
  assert.deepStrictEqual(runs, [{ text: "Cognost shipped" }]);
});

check("directive content is never re-processed as Markdown", () => {
  assert.deepStrictEqual(D.parseBlocks(":mono[**not bold**]").pop().inline,
    [{ text: "**not bold**" }]);
});

check("an unknown directive is left as literal text", () => {
  assert.deepStrictEqual(D.parseBlocks(":bogus[x]").pop().inline, [{ text: ":bogus[x]" }]);
});

/* ---------------- links collection ---------------- */

check("collectLinks gathers every href in document order", () => {
  const blocks = D.parseBlocks("[a](https://a.com)\n\ntext [b](https://b.com)");
  assert.deepStrictEqual(D.collectLinks(blocks),
    [{ text: "a", url: "https://a.com" }, { text: "b", url: "https://b.com" }]);
});

check("collectLinks de-duplicates the same url", () => {
  const blocks = D.parseBlocks("[a](https://a.com) and [a again](https://a.com)");
  assert.strictEqual(D.collectLinks(blocks).length, 1);
});

check("collectLinks returns empty for a body with no links", () => {
  assert.deepStrictEqual(D.collectLinks(D.parseBlocks("plain")), []);
});

check("collectLinks omits urls no renderer would make live", () => {
  // Otherwise the trailing "Links" list reprints a javascript: url as text,
  // handing the reader something to copy that no renderer would honour.
  const blocks = D.parseBlocks("[click](javascript:alert(1)) [ok](https://a.com)");
  assert.deepStrictEqual(D.collectLinks(blocks), [{ text: "ok", url: "https://a.com" }]);
});

check("safeHref allows http, https and mailto and refuses the rest", () => {
  assert.strictEqual(D.safeHref("https://e.com"), "https://e.com");
  assert.strictEqual(D.safeHref("mailto:a@e.com"), "mailto:a@e.com");
  assert.strictEqual(D.safeHref(" https://e.com "), "https://e.com", "trimmed");
  assert.strictEqual(D.safeHref("javascript:alert(1)"), null);
  assert.strictEqual(D.safeHref("JavaScript:alert(1)"), null, "scheme is case-insensitive");
  assert.strictEqual(D.safeHref("/relative/path"), null, "no origin to resolve against");
  assert.strictEqual(D.safeHref(""), null);
  assert.strictEqual(D.safeHref(null), null);
});

console.log(`\n${passed} checks passed.\n`);
