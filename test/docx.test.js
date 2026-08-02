/* Real OOXML .docx — a ZIP of XML parts, written by hand so the project keeps
   its empty `dependencies`.

   Two independent oracles, because a hand-rolled zip fails LATE and BINARY
   ("Word cannot open this file") with no clue which field is wrong:
     - zlib.crc32, an implementation we did not write, for the checksums
     - the system `unzip`, for the container itself
   Neither replaces opening the result in Word and saving it.
   Run: node test/docx.test.js */
const assert = require("assert");
const zlib = require("zlib");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const X = require("../shared/docx.js");

let passed = 0;
function check(name, fn) { fn(); passed++; console.log("  ✓ " + name); }
const xml = md => X.buildDocumentXml({ body: md });
const dec = new TextDecoder();
// Everything a reader would actually see, with the markup taken back out.
const visibleText = out =>
  (out.match(/<w:t[^>]*>([\s\S]*?)<\/w:t>/g) || [])
    .map(t => t.replace(/<[^>]+>/g, "")).join("");

console.log("docx:");

/* ---------------- document.xml ---------------- */

check("the root element declares the w and r namespaces", () => {
  const out = xml("hi");
  assert.ok(out.startsWith("<?xml"), "needs the XML declaration");
  assert.ok(out.includes('xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"'));
  assert.ok(out.includes('xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"'));
  assert.ok(out.includes("</w:document>"));
});

check("a paragraph is w:p / w:r / w:t", () => {
  assert.ok(xml("hi").includes("<w:p><w:r><w:t xml:space=\"preserve\">hi</w:t></w:r></w:p>"));
});

check("EVERY w:t preserves space, or runs weld together at each bold edge", () => {
  const out = xml("a **b** c");
  const opens = (out.match(/<w:t/g) || []).length;
  const preserved = (out.match(/<w:t xml:space="preserve">/g) || []).length;
  assert.strictEqual(preserved, opens, "found a w:t without xml:space");
  assert.ok(out.includes('>a </w:t>'), "leading run keeps its trailing space");
  assert.ok(out.includes('> c</w:t>'), "trailing run keeps its leading space");
});

check("headings map to Heading styles by level", () => {
  assert.ok(xml("# Top").includes('<w:pStyle w:val="Heading1"/>'));
  assert.ok(xml("### Third").includes('<w:pStyle w:val="Heading3"/>'));
});

check("bold and italic are real run properties", () => {
  assert.ok(xml("**x**").includes("<w:rPr><w:b/></w:rPr>"));
  assert.ok(xml("*x*").includes("<w:rPr><w:i/></w:rPr>"));
});

check("bold is NOT Unicode mathematical bold", () => {
  assert.ok(!/[\u{1D400}-\u{1D7FF}]/u.test(xml("**We built**")));
});

check("XML special characters in body text are escaped", () => {
  const out = xml("5 < 6 & 7 > 2");
  assert.ok(out.includes("5 &lt; 6 &amp; 7 &gt; 2"));
});

check("a bullet is a ListParagraph whose visible text starts with the bullet", () => {
  const out = xml("- one");
  assert.ok(out.includes('<w:pStyle w:val="ListParagraph"/>'));
  // Asserted on the visible text, not on run boundaries: the marker is its own
  // run so that a bold list item does not also embolden the bullet.
  assert.strictEqual(visibleText(out), "Untitled• one");
});

check("an empty body still produces a well-formed document", () => {
  const out = X.buildDocumentXml({ title: "T", body: "" });
  assert.ok(out.includes("</w:body>") && out.includes("</w:document>"));
  assert.ok(out.includes("T"), "the title paragraph survives");
});

check("the title, date and tags lead the document", () => {
  const out = X.buildDocumentXml({ title: "My hack", publishDate: "2026-08-02", tags: ["bilt"], body: "BODYWORD" });
  assert.ok(out.includes("My hack"));
  assert.ok(out.includes("2026-08-02"));
  assert.ok(out.includes("#bilt"));
  assert.strictEqual(visibleText(out), "My hack2026-08-02 · #biltBODYWORD", "title, then meta, then body");
});

check("a missing title never writes the word undefined", () => {
  assert.ok(!/undefined/.test(X.buildDocumentXml({ body: "hi" })));
});

/* ---------------- hyperlinks + rels ---------------- */

check("a link becomes w:hyperlink with an r:id backed by the rels part", () => {
  const parts = X.buildParts({ body: "See [repo](https://example.com)" });
  const doc = parts["word/document.xml"];
  const rels = parts["word/_rels/document.xml.rels"];
  const id = (doc.match(/<w:hyperlink r:id="(rId\d+)"/) || [])[1];
  assert.ok(id, "no hyperlink emitted");
  assert.ok(rels.includes(`Id="${id}"`), "r:id has no matching relationship");
  assert.ok(rels.includes('Target="https://example.com"'));
  assert.ok(rels.includes('TargetMode="External"'), "external links need TargetMode");
});

check("the same url reuses one relationship id", () => {
  const parts = X.buildParts({ body: "[a](https://a.com) and [b](https://a.com)" });
  const ids = parts["word/document.xml"].match(/r:id="(rId\d+)"/g) || [];
  // Three references: the two inline links plus the trailing Links list.
  assert.ok(ids.length >= 2, "both links render");
  assert.strictEqual(new Set(ids).size, 1, "one url, one relationship id");
  const rels = parts["word/_rels/document.xml.rels"].match(/<Relationship /g) || [];
  assert.strictEqual(rels.length, 1, "the rels part must not repeat the url");
});

check("a javascript: url is refused but its text still reads", () => {
  const parts = X.buildParts({ body: "[click](javascript:alert(1))" });
  assert.ok(!/javascript:/i.test(parts["word/document.xml"] + parts["word/_rels/document.xml.rels"]));
  assert.ok(parts["word/document.xml"].includes("click"));
});

check("a url with an ampersand is escaped in the rels part", () => {
  const parts = X.buildParts({ body: "[q](https://e.com/?a=1&b=2)" });
  assert.ok(parts["word/_rels/document.xml.rels"].includes("&amp;b=2"));
});

check("links are also listed at the end of the document", () => {
  const doc = X.buildParts({ body: "[repo](https://example.com)" })["word/document.xml"];
  assert.ok(doc.includes("Links"));
  assert.ok(doc.includes("https://example.com"), "the url is readable as text");
});

/* ---------------- parts ---------------- */

check("the four required parts are present and no others", () => {
  const names = Object.keys(X.buildParts({ body: "x" })).sort();
  assert.deepStrictEqual(names, [
    "[Content_Types].xml",
    "_rels/.rels",
    "word/_rels/document.xml.rels",
    "word/document.xml"
  ]);
});

check("content types declare the document part", () => {
  const ct = X.buildParts({ body: "x" })["[Content_Types].xml"];
  assert.ok(ct.includes("wordprocessingml.document.main+xml"));
  assert.ok(ct.includes('Extension="rels"'), "the rels extension must be declared");
});

check("the root relationship points at word/document.xml", () => {
  const rels = X.buildParts({ body: "x" })["_rels/.rels"];
  assert.ok(rels.includes('Target="word/document.xml"'));
  assert.ok(rels.includes("officeDocument"));
});

/* ---------------- the zip container ---------------- */

check("output starts with the local file header signature", () => {
  const bytes = X.zipStore({ "a.txt": "hello" });
  assert.deepStrictEqual([...bytes.slice(0, 4)], [0x50, 0x4b, 0x03, 0x04]);
});

check("STORE means the content bytes are literally present", () => {
  const bytes = X.zipStore({ "a.txt": "hello world" });
  assert.ok(dec.decode(bytes).includes("hello world"));
});

check("the end-of-central-directory records the real entry count", () => {
  const bytes = X.zipStore({ "a.txt": "x", "b/c.txt": "y", "d.txt": "z" });
  const buf = Buffer.from(bytes);
  const eocd = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  assert.ok(eocd > 0, "no EOCD record");
  assert.strictEqual(buf.readUInt16LE(eocd + 10), 3, "entry count");
});

check("sizes are UTF-8 BYTE counts, not character counts", () => {
  // The bug this guards: passes on ASCII drafts, corrupts every article with
  // an emoji. "héllo 📱" is 7 characters and 12 bytes.
  const content = "héllo 📱";
  const bytes = Buffer.from(X.zipStore({ "a.txt": content }));
  assert.strictEqual(content.length, 8, "sanity: 8 UTF-16 units");
  assert.strictEqual(Buffer.byteLength(content, "utf8"), 11, "sanity: 11 bytes");
  assert.strictEqual(bytes.readUInt32LE(18), 11, "compressed size field");
  assert.strictEqual(bytes.readUInt32LE(22), 11, "uncompressed size field");
});

check("the CRC matches an independent implementation", () => {
  const content = "héllo 📱 the quick brown fox";
  const bytes = Buffer.from(X.zipStore({ "a.txt": content }));
  const expected = zlib.crc32(Buffer.from(content, "utf8")) >>> 0;
  assert.strictEqual(bytes.readUInt32LE(14), expected, "local header CRC");
});

check("the central directory CRC matches the local header CRC", () => {
  const buf = Buffer.from(X.zipStore({ "a.txt": "héllo 📱" }));
  const cd = buf.indexOf(Buffer.from([0x50, 0x4b, 0x01, 0x02]));
  assert.ok(cd > 0, "no central directory");
  assert.strictEqual(buf.readUInt32LE(cd + 16), buf.readUInt32LE(14), "CRCs disagree");
});

check("the archive is byte-identical across calls (no clock in the headers)", () => {
  const a = Buffer.from(X.buildDocx({ title: "T", body: "hi" }));
  const b = Buffer.from(X.buildDocx({ title: "T", body: "hi" }));
  assert.ok(a.equals(b), "a real date field would make output non-deterministic");
});

/* ---------------- external validation ---------------- */

let unzipAvailable = true;
try { execFileSync("unzip", ["-v"], { stdio: "ignore" }); } catch (e) { unzipAvailable = false; }

if (!unzipAvailable) {
  console.log("  ! system unzip not found — container checks skipped");
} else {
  const tmp = path.join(os.tmpdir(), "article-studio-docx-test.docx");

  check("the system unzip accepts the archive", () => {
    fs.writeFileSync(tmp, Buffer.from(X.buildDocx({
      title: "My first hackathon 📱",
      publishDate: "2026-08-02",
      tags: ["bilt", "mobile"],
      body: "Intro **bold** and *italic*.\n\n## Head\n\n- one\n- two\n\nSee [the repo](https://example.com)."
    })));
    execFileSync("unzip", ["-t", tmp], { stdio: "ignore" });   // throws on failure
  });

  check("unzip reads back the document part intact", () => {
    const out = execFileSync("unzip", ["-p", tmp, "word/document.xml"]).toString("utf8");
    assert.ok(out.includes("</w:document>"));
    assert.ok(out.includes("My first hackathon 📱"), "emoji survives the round trip");
    assert.ok(out.includes("<w:b/>"));
  });

  check("every declared part actually exists in the archive", () => {
    const listing = execFileSync("unzip", ["-l", tmp]).toString("utf8");
    for (const name of Object.keys(X.buildParts({ body: "x" }))) {
      assert.ok(listing.includes(name), "missing from archive: " + name);
    }
  });

  fs.unlinkSync(tmp);
}

console.log(`\n${passed} checks passed.\n`);
