/* ============================================================
   Article Studio — document model -> real OOXML .docx

   A .docx is a ZIP of XML parts. The ZIP is written here by hand rather than
   pulled from jszip/fflate, because ZIP does not require compression: STORE
   (method 0) is valid and Word accepts it, which keeps package.json's
   `dependencies` empty — a deliberate property of this project, not an
   accident.

   Four parts, the minimum Word will open:
     [Content_Types].xml            declares part types
     _rels/.rels                    root -> word/document.xml
     word/document.xml              the content
     word/_rels/document.xml.rels   REQUIRED for hyperlinks

   Headings carry BOTH a pStyle and direct run formatting. Built-in style
   definitions live in a styles.xml this package omits, so a reader that does
   not synthesise them would otherwise render every heading as body text.

   Two things here fail late and silently if you get them wrong, so both are
   pinned by tests: sizes in the zip headers are UTF-8 BYTE counts (character
   counts pass on ASCII drafts and corrupt every article with an emoji), and
   xml:space="preserve" on every w:t (without it Word eats the spaces around
   bold runs and words weld together).
   ============================================================ */
(function (root, factory) {
  const isNode = (typeof module === "object" && module.exports);
  const D = isNode ? require("./doc-model.js") : root.DocModel;
  const api = factory(D);
  if (isNode) module.exports = api;        // Node
  else root.Docx = api;                    // browser -> window.Docx
})(typeof self !== "undefined" ? self : this, function (D) {

  const W_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
  const R_NS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
  const PKG_REL_NS = "http://schemas.openxmlformats.org/package/2006/relationships";
  const CT_NS = "http://schemas.openxmlformats.org/package/2006/content-types";
  const DECL = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';

  function esc(s) {
    return (s == null ? "" : String(s))
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function attr(s) { return esc(s).replace(/"/g, "&quot;"); }

  /* ---------------- document.xml ---------------- */

  const HEADING_SIZE = { 1: 32, 2: 28, 3: 26 };        // half-points
  const TITLE_SIZE = 40;
  const META_SIZE = 18;

  function rPr(parts) { return parts.length ? `<w:rPr>${parts.join("")}</w:rPr>` : ""; }

  function textRun(text, props) {
    return `<w:r>${rPr(props || [])}<w:t xml:space="preserve">${esc(text)}</w:t></w:r>`;
  }

  function inlineRuns(runs, linkIds, extraProps) {
    return (runs || []).map(r => {
      const props = (extraProps || []).slice();
      if (r.bold) props.push("<w:b/>");
      if (r.italic) props.push("<w:i/>");
      const id = r.href ? linkIds.get(D.safeHref(r.href)) : null;
      if (!id) return textRun(r.text, props);
      // Hyperlink runs get the built-in character style so they read as links
      // even though styles.xml is absent, plus explicit colour and underline.
      return `<w:hyperlink r:id="${attr(id)}">${
        textRun(r.text, props.concat([
          '<w:rStyle w:val="Hyperlink"/>', '<w:color w:val="1A4F9C"/>', '<w:u w:val="single"/>'
        ]))}</w:hyperlink>`;
    }).join("");
  }

  function para(inner, style, props) {
    const pPr = [];
    if (style) pPr.push(`<w:pStyle w:val="${attr(style)}"/>`);
    if (props && props.length) pPr.push(props.join(""));
    return `<w:p>${pPr.length ? `<w:pPr>${pPr.join("")}</w:pPr>` : ""}${inner}</w:p>`;
  }

  /* Bullets are a literal "• " prefix with the ListParagraph style rather than
     real numbering, which would need a fifth part (word/numbering.xml) plus
     abstract numbering definitions. These are review drafts — the recipient can
     convert to a real list in one click if they care. */
  function blockXml(b, linkIds) {
    if (b.type === "h") {
      const level = Math.min(Math.max(b.level || 1, 1), 6);
      const size = HEADING_SIZE[level] || 24;
      return para(inlineRuns(b.inline, linkIds, ["<w:b/>", `<w:sz w:val="${size}"/>`]),
        "Heading" + level, [`<w:spacing w:before="240" w:after="80"/>`, "<w:keepNext/>"]);
    }
    if (b.type === "li") {
      return para(textRun("• ") + inlineRuns(b.inline, linkIds), "ListParagraph",
        ['<w:ind w:left="360"/>']);
    }
    return para(inlineRuns(b.inline, linkIds));
  }

  function metaText(a) {
    const bits = [];
    if (a.publishDate) bits.push(String(a.publishDate));
    const tags = (a.tags || []).filter(Boolean);
    if (tags.length) bits.push(tags.map(t => "#" + t).join(" "));
    return bits.join(" · ");
  }

  // rId1 is taken by the root relationship in a DIFFERENT part, so hyperlink
  // ids can start at 1 here without colliding.
  function linkIdMap(links) {
    const map = new Map();
    links.forEach((l, i) => {
      const safe = D.safeHref(l.url);
      if (safe && !map.has(safe)) map.set(safe, "rId" + (i + 1));
    });
    return map;
  }

  function buildDocumentXml(a) {
    const article = a || {};
    const blocks = D.parseBlocks(article.body);
    const links = D.collectLinks(blocks);
    const ids = linkIdMap(links);

    let body = para(textRun(article.title || "Untitled", ["<w:b/>", `<w:sz w:val="${TITLE_SIZE}"/>`]),
      "Title", ['<w:spacing w:after="60"/>']);

    const meta = metaText(article);
    if (meta) {
      body += para(textRun(meta, [`<w:sz w:val="${META_SIZE}"/>`, '<w:color w:val="666666"/>']),
        null, ['<w:spacing w:after="240"/>']);
    }

    body += blocks.map(b => blockXml(b, ids)).join("");

    // The URLs again as text: a printed or exported page cannot be clicked.
    if (links.length) {
      body += para(textRun("Links", ["<w:b/>", `<w:sz w:val="${HEADING_SIZE[2]}"/>`]),
        "Heading2", ['<w:spacing w:before="360" w:after="80"/>', "<w:keepNext/>"]);
      for (const l of links) {
        body += para(inlineRuns(
          [{ text: (l.text || l.url) + " — " }, { text: l.url, href: l.url }], ids));
      }
    }

    return DECL +
      `<w:document xmlns:w="${W_NS}" xmlns:r="${R_NS}"><w:body>${body}` +
      `<w:sectPr><w:pgSz w:w="11906" w:h="16838"/>` +
      `<w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134"/></w:sectPr>` +
      `</w:body></w:document>`;
  }

  function buildDocumentRels(a) {
    const links = D.collectLinks(D.parseBlocks((a || {}).body));
    const ids = linkIdMap(links);
    const entries = [];
    for (const [url, id] of ids) {
      entries.push(`<Relationship Id="${attr(id)}" Type="${R_NS}/hyperlink" ` +
        `Target="${attr(url)}" TargetMode="External"/>`);
    }
    return DECL + `<Relationships xmlns="${PKG_REL_NS}">${entries.join("")}</Relationships>`;
  }

  function buildParts(a) {
    return {
      "[Content_Types].xml": DECL + `<Types xmlns="${CT_NS}">` +
        `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
        `<Default Extension="xml" ContentType="application/xml"/>` +
        `<Override PartName="/word/document.xml" ` +
        `ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>` +
        `</Types>`,
      "_rels/.rels": DECL + `<Relationships xmlns="${PKG_REL_NS}">` +
        `<Relationship Id="rId1" Type="${R_NS}/officeDocument" Target="word/document.xml"/>` +
        `</Relationships>`,
      "word/document.xml": buildDocumentXml(a),
      "word/_rels/document.xml.rels": buildDocumentRels(a)
    };
  }

  /* ---------------- the zip ---------------- */

  let CRC_TABLE = null;
  function crcTable() {
    if (CRC_TABLE) return CRC_TABLE;
    CRC_TABLE = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      CRC_TABLE[n] = c >>> 0;
    }
    return CRC_TABLE;
  }
  function crc32(bytes) {
    const t = crcTable();
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) c = t[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  // Fixed 1980-01-01. Nothing reads these fields, and a real clock would make
  // the output non-deterministic, which no test could then assert on — the
  // same constraint toICS() lives under.
  const DOS_TIME = 0, DOS_DATE = 0x0021;
  const UTF8_FLAG = 0x0800;                 // filenames and content are UTF-8

  function u16(out, v) { out.push(v & 0xff, (v >>> 8) & 0xff); }
  function u32(out, v) { out.push(v & 0xff, (v >>> 8) & 0xff, (v >>> 16) & 0xff, (v >>> 24) & 0xff); }
  function bytes(out, arr) { for (let i = 0; i < arr.length; i++) out.push(arr[i]); }

  /* STORE only. Every length below is a BYTE length taken from the encoded
     array — never a string .length, which counts UTF-16 units and silently
     truncates any article containing an emoji. */
  function zipStore(files) {
    const enc = new TextEncoder();
    const local = [], central = [];
    let offset = 0, count = 0;

    for (const name of Object.keys(files)) {
      const nameBytes = enc.encode(name);
      const data = enc.encode(files[name] == null ? "" : String(files[name]));
      const crc = crc32(data);
      const start = offset;

      const head = [];
      u32(head, 0x04034b50); u16(head, 20); u16(head, UTF8_FLAG); u16(head, 0);
      u16(head, DOS_TIME); u16(head, DOS_DATE);
      u32(head, crc); u32(head, data.length); u32(head, data.length);
      u16(head, nameBytes.length); u16(head, 0);
      bytes(head, nameBytes);
      bytes(local, head); bytes(local, data);
      offset += head.length + data.length;

      u32(central, 0x02014b50); u16(central, 20); u16(central, 20);
      u16(central, UTF8_FLAG); u16(central, 0);
      u16(central, DOS_TIME); u16(central, DOS_DATE);
      u32(central, crc); u32(central, data.length); u32(central, data.length);
      u16(central, nameBytes.length); u16(central, 0); u16(central, 0);
      u16(central, 0); u16(central, 0); u32(central, 0);
      u32(central, start);
      bytes(central, nameBytes);
      count++;
    }

    const eocd = [];
    u32(eocd, 0x06054b50); u16(eocd, 0); u16(eocd, 0);
    u16(eocd, count); u16(eocd, count);
    u32(eocd, central.length); u32(eocd, offset); u16(eocd, 0);

    return Uint8Array.from(local.concat(central, eocd));
  }

  function buildDocx(a) { return zipStore(buildParts(a)); }

  return { buildDocumentXml, buildDocumentRels, buildParts, zipStore, buildDocx, crc32 };
});
