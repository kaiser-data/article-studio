/* Platform export transforms. The rule these guard: what measure() counts
   MUST be byte-identical to what platformReady() hands you to paste.
   Run: node test/platform.test.js */
const assert = require("assert");
const P = require("../shared/platform.js");
const U = require("../shared/unicode.js");

let passed = 0;
function check(name, fn) { fn(); passed++; console.log("  ✓ " + name); }

console.log("platform transforms:");

check("existing behaviour: ** becomes sans-bold", () => {
  assert.strictEqual(P.toLinkedIn("**We built**").text, U.toStyle("We built", "bold"));
});

check("existing behaviour: * becomes sans-italic", () => {
  assert.strictEqual(P.toLinkedIn("*quietly*").text, U.toStyle("quietly", "italic"));
});

check("existing behaviour: headings become a bold line", () => {
  assert.strictEqual(P.toLinkedIn("## The problem").text, U.toStyle("The problem", "bold"));
});

check("existing behaviour: backticks are stripped, not restyled", () => {
  assert.strictEqual(P.toLinkedIn("`cognost`").text, "cognost");
});

check("existing behaviour: HTML comments never reach the output", () => {
  assert.strictEqual(P.toLinkedIn("a<!-- TODO fix -->b").text, "ab");
});

check("existing behaviour: links are pulled out of the body", () => {
  const out = P.toLinkedIn("See [the repo](https://example.com) now");
  assert.strictEqual(out.text, "See the repo now");
  assert.deepStrictEqual(out.links, [{ text: "the repo", url: "https://example.com" }]);
});

check("existing behaviour: images are dropped", () => {
  assert.strictEqual(P.toLinkedIn("![alt](images/a.png)text").text, "text");
});

check("directive applies an exotic alphabet", () => {
  assert.strictEqual(P.toLinkedIn(":script[Cognost]").text, U.toStyle("Cognost", "script"));
  assert.strictEqual(P.toLinkedIn(":mono[npm test]").text, U.toStyle("npm test", "mono"));
  assert.strictEqual(P.toLinkedIn(":smallcaps[the problem]").text, U.toStyle("the problem", "smallcaps"));
});

check("directive works mid-sentence", () => {
  assert.strictEqual(P.toLinkedIn("We built :script[Cognost] fast").text,
    "We built " + U.toStyle("Cognost", "script") + " fast");
});

check("an unknown directive is left as literal text", () => {
  assert.strictEqual(P.toLinkedIn(":bogus[x]").text, ":bogus[x]");
});

check("directive content is never re-processed as Markdown", () => {
  assert.strictEqual(P.toLinkedIn(":mono[**not bold**]").text, U.toStyle("**not bold**", "mono"));
});

check("directives are removed for non-Unicode platforms", () => {
  assert.strictEqual(P.toPlain(":script[Cognost] shipped"), "Cognost shipped");
  assert.strictEqual(P.platformReady({ platform: "medium", body: ":mono[x]" }).text, "x");
});

check("measure counts the EXPORTED text, not the raw Markdown", () => {
  // Image markdown is long in source and absent from the export.
  const a = { platform: "linkedin", body: "hi![a very long alt text here](images/whatever.png)" };
  assert.strictEqual(P.measure(a).chars, 2, "must count 'hi', not the image markdown");
});

check("measure counts UTF-16 units so styled runs cost double", () => {
  const a = { platform: "linkedin", body: "**ab**" };
  assert.strictEqual(P.measure(a).chars, 4, "two sans-bold chars = 4 UTF-16 units");
});

check("measure counts small caps as one unit each", () => {
  const a = { platform: "linkedin", body: ":smallcaps[ab]" };
  assert.strictEqual(P.measure(a).chars, 2, "small caps live in the BMP");
});

check("hook measures the FIRST LINE, not the whole body", () => {
  const a = { platform: "linkedin", body: "Short hook.\n\n" + "x".repeat(500) };
  assert.strictEqual(P.measure(a).hook, 11, "regression guard for the 210/210 bug");
  assert.strictEqual(P.measure(a).hookLimit, 210);
});

check("measure flags over and warn against the 3000 limit", () => {
  assert.strictEqual(P.measure({ platform: "linkedin", body: "x".repeat(3001) }).over, true);
  assert.strictEqual(P.measure({ platform: "linkedin", body: "x".repeat(2500) }).warn, true);
  assert.strictEqual(P.measure({ platform: "linkedin", body: "x".repeat(100) }).over, false);
});

check("measured length equals the pasted length exactly", () => {
  const a = { platform: "linkedin", body: "# Head\n\n**bold** and :script[fancy] and [link](https://e.com)" };
  assert.strictEqual(P.measure(a).chars, P.platformReady(a).text.length);
});

console.log(`\n${passed} checks passed.\n`);
