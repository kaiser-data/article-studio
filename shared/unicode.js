/* ============================================================
   Article Studio — Unicode style alphabets (single source of truth)
   Used by BOTH the browser app (via <script>) and Node (via require).

   These glyphs exist so formatting survives on platforms that strip
   Markdown — LinkedIn above all. They are produced at EXPORT time only:
   the draft on disk stays plain Markdown so agents can still read and
   correct it. Nothing here may ever be written into an article body.

   The hole maps below are not optional. Five of these alphabets have
   unassigned codepoints inside their range (Unicode scattered the
   missing letters into the Letterlike Symbols block), and a naive
   base+offset conversion emits tofu boxes for them. test/unicode.test.js
   asserts no output is ever an unassigned codepoint.
   ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;   // Node
  else root.Unicode = api;                                                  // browser -> window.Unicode
})(typeof self !== "undefined" ? self : this, function () {

  const ALPHABETS = {
    bold:        { label: "Bold",           safe: true,  base: [0x1D5D4, 0x1D5EE, 0x1D7EC], holes: {} },
    italic:      { label: "Italic",         safe: true,  base: [0x1D608, 0x1D622, null],    holes: {} },
    bolditalic:  { label: "Bold italic",    safe: true,  base: [0x1D63C, 0x1D656, null],    holes: {} },
    sans:        { label: "Sans",           safe: true,  base: [0x1D5A0, 0x1D5BA, 0x1D7E2], holes: {} },
    serif:       { label: "Serif bold",     safe: true,  base: [0x1D400, 0x1D41A, 0x1D7CE], holes: {} },
    serifitalic: { label: "Serif italic",   safe: true,  base: [0x1D434, 0x1D44E, null],
                   holes: { h: 0x210E } },
    script:      { label: "Script",         safe: false, base: [0x1D49C, 0x1D4B6, null],
                   holes: { B: 0x212C, E: 0x2130, F: 0x2131, H: 0x210B, I: 0x2110, L: 0x2112,
                            M: 0x2133, R: 0x211B, e: 0x212F, g: 0x210A, o: 0x2134 } },
    scriptbold:  { label: "Script bold",    safe: false, base: [0x1D4D0, 0x1D4EA, null],    holes: {} },
    fraktur:     { label: "Fraktur",        safe: false, base: [0x1D504, 0x1D51E, null],
                   holes: { C: 0x212D, H: 0x210C, I: 0x2111, R: 0x211C, Z: 0x2128 } },
    frakturbold: { label: "Fraktur bold",   safe: false, base: [0x1D56C, 0x1D586, null],    holes: {} },
    double:      { label: "Double-struck",  safe: false, base: [0x1D538, 0x1D552, 0x1D7D8],
                   holes: { C: 0x2102, H: 0x210D, N: 0x2115, P: 0x2119, Q: 0x211A,
                            R: 0x211D, Z: 0x2124 } },
    mono:        { label: "Monospace",      safe: true,  base: [0x1D670, 0x1D68A, 0x1D7F6], holes: {} },
    fullwidth:   { label: "Fullwidth",      safe: true,  base: [0xFF21,  0xFF41,  0xFF10],  holes: {} }
  };

  const SMALLCAPS = {
    a: 0x1D00, b: 0x0299, c: 0x1D04, d: 0x1D05, e: 0x1D07, f: 0xA730, g: 0x0262,
    h: 0x029C, i: 0x026A, j: 0x1D0A, k: 0x1D0B, l: 0x029F, m: 0x1D0D, n: 0x0274,
    o: 0x1D0F, p: 0x1D18, q: 0xA7AF, r: 0x0280, s: 0xA731, t: 0x1D1B, u: 0x1D1C,
    v: 0x1D20, w: 0x1D21,            y: 0x028F, z: 0x1D22
  };

  const COMBINING = { strike: 0x0336, under: 0x0332 };

  const A = 65, Z = 90, a = 97, z = 122, ZERO = 48, NINE = 57;

  function mapChar(ch, key) {
    const cp = ch.codePointAt(0);

    if (key === "smallcaps") {
      const lower = ch.toLowerCase();
      const hit = SMALLCAPS[lower];
      return hit ? String.fromCodePoint(hit) : ch;
    }
    if (key === "circled") {
      if (cp >= A && cp <= Z) return String.fromCodePoint(0x24B6 + (cp - A));
      if (cp >= a && cp <= z) return String.fromCodePoint(0x24D0 + (cp - a));
      if (cp === ZERO) return String.fromCodePoint(0x24EA);
      if (cp > ZERO && cp <= NINE) return String.fromCodePoint(0x2460 + (cp - ZERO - 1));
      return ch;
    }
    if (key === "squared") {
      const up = ch.toUpperCase().codePointAt(0);
      if (up >= A && up <= Z) return String.fromCodePoint(0x1F130 + (up - A));
      return ch;
    }
    if (COMBINING[key]) {
      return /\s/.test(ch) ? ch : ch + String.fromCodePoint(COMBINING[key]);
    }

    const def = ALPHABETS[key];
    if (!def) return ch;
    if (Object.prototype.hasOwnProperty.call(def.holes, ch)) {
      return String.fromCodePoint(def.holes[ch]);
    }
    const [upper, lower, digit] = def.base;
    if (cp >= A && cp <= Z) return String.fromCodePoint(upper + (cp - A));
    if (cp >= a && cp <= z) return String.fromCodePoint(lower + (cp - a));
    if (digit && cp >= ZERO && cp <= NINE) return String.fromCodePoint(digit + (cp - ZERO));
    return ch;
  }

  function toStyle(str, key) {
    if (!str || !key) return str || "";
    return [...String(str)].map(ch => mapChar(ch, key)).join("");
  }

  const STYLE_KEYS = Object.keys(ALPHABETS)
    .concat(["smallcaps", "circled", "squared"])
    .concat(Object.keys(COMBINING));

  const REVERSE = (() => {
    const m = new Map();
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    for (const key of STYLE_KEYS) {
      if (COMBINING[key]) continue;
      for (const ch of chars) {
        const styled = mapChar(ch, key);
        if (styled !== ch && !m.has(styled)) m.set(styled, ch);
      }
    }
    return m;
  })();

  const COMBINING_RE = new RegExp(
    "[" + Object.values(COMBINING).map(cp => "\\u" + cp.toString(16).padStart(4, "0")).join("") + "]",
    "g"
  );

  function fromStyle(str) {
    if (!str) return "";
    return [...String(str).replace(COMBINING_RE, "")]
      .map(ch => REVERSE.get(ch) || ch)
      .join("");
  }

  const STYLES = {};
  for (const key of STYLE_KEYS) {
    const def = ALPHABETS[key];
    STYLES[key] = {
      label: def ? def.label
        : key === "smallcaps" ? "Small caps"
        : key === "circled"   ? "Circled"
        : key === "squared"   ? "Squared"
        : key === "strike"    ? "Strikethrough"
        : "Underline",
      cost: toStyle("a", key).length,
      safe: def ? def.safe : (key === "smallcaps" || key === "circled" || COMBINING[key] ? true : false)
    };
  }

  const NATIVE_SYNTAX = { bold: "**", italic: "*" };

  const GLYPH_STYLE = (() => {
    const m = new Map();
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    for (const key of STYLE_KEYS) {
      if (COMBINING[key]) continue;
      for (const ch of chars) {
        const styled = mapChar(ch, key);
        if (styled !== ch && !m.has(styled)) m.set(styled, key);
      }
    }
    return m;
  })();

  function wrap(text, key) {
    const native = NATIVE_SYNTAX[key];
    return native ? native + text + native : ":" + key + "[" + text + "]";
  }

  function normalizeToMarkdown(str) {
    if (!str) return "";
    const chars = [...String(str)];
    let out = "", runKey = null, runText = "";

    const flush = () => {
      if (runKey === null) { out += runText; }
      else {
        const trail = runText.match(/\s+$/);
        const core = trail ? runText.slice(0, -trail[0].length) : runText;
        out += (core ? wrap(core, runKey) : "") + (trail ? trail[0] : "");
      }
      runKey = null; runText = "";
    };

    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      const next = chars[i + 1];
      const combiningKey = next && next.codePointAt(0) === COMBINING.strike ? "strike"
        : next && next.codePointAt(0) === COMBINING.under ? "under" : null;

      let key = combiningKey || GLYPH_STYLE.get(ch) || null;
      let plain = combiningKey ? ch : (GLYPH_STYLE.has(ch) ? fromStyle(ch) : ch);
      if (combiningKey) i++;

      if (key === null && runKey !== null && /\s/.test(ch)) { runText += ch; continue; }
      if (key !== runKey) flush();
      runKey = key; runText += plain;
    }
    flush();
    return out;
  }

  return { STYLES, STYLE_KEYS, toStyle, fromStyle, normalizeToMarkdown };
});
