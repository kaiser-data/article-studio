/* The collage layout SOLVES rather than assumes: the same config has to produce a
   9:16 status image and a 4:5 feed image, and 4:5 has far less height to give. The
   risk worth testing is silent ugliness — photos squeezed into strips, ribbons
   narrower than their own labels, text running off the canvas. Those never throw,
   so only assertions catch them.
   Run: node test/collage.test.js */
const assert = require("assert");
const path = require("path");

const { FORMATS, FONTS } = require("../scripts/collage/brand.js");
const T = require("../scripts/collage/text.js");
const S = require("../scripts/collage/svg.js");
const Layout = require("../scripts/collage/layout.js");

let passed = 0;
function check(name, fn) { fn(); passed++; console.log("  ✓ " + name); }

const LOGO = path.join(__dirname, "..", "assets", "toastmasters-logo.png");
const LOGO_ASPECT = 300 / 252;

/** A spec shaped like a real club night, with photo aspects already probed. */
function spec(overrides = {}) {
  return {
    slug: "test-night",
    kicker: "Berliner Rhetorikmeister · Clubabend",
    headline: "Die beste Rede des Abends handelte von ungehaltenen Reden",
    logo: LOGO,
    awardsTitle: "Sieger des Abends",
    awards: [
      { award: "Beste Rede", winners: [{ name: "Gabi Becker" }] },
      { award: "Beste Bewertung", winners: [{ name: "Torsten Beckers" }] },
      { award: "Beste Stegreifrede", winners: [{ name: "Torsten Beckers" }] },
      {
        award: "Top Toastmaster/in",
        winners: [
          { name: "Kaso Schnell", role: "Stegreifmoderator" },
          { name: "Markus Wagner", role: "Sprachstilbewerter" },
        ],
      },
    ],
    photos: [
      { file: LOGO, aspect: 16 / 9 },
      { file: LOGO, aspect: 1450 / 816 },
    ],
    footer: { lines: ["Sei dabei!", "Jeden 2. und 4. Montag"], url: "brm-toastmasters.de" },
    ...overrides,
  };
}

console.log("collage text metrics:");

check("measure returns real pixel dimensions, not an estimate", () => {
  const short = T.measure("BESTE REDE", "Avenir-Next-Bold", 40);
  const long = T.measure("BESTE STEGREIFREDE", "Avenir-Next-Bold", 40);
  assert.ok(short.w > 0 && short.h > 0, "measured a zero-size box");
  assert.ok(long.w > short.w, "the longer label must measure wider");
});

check("measure survives a font that does not exist", () => {
  // A missing font must degrade to an estimate, never take the whole render down.
  const m = T.measure("BESTE REDE", "No-Such-Font-Here", 40);
  assert.ok(m.w > 0 && m.h > 0);
});

check("wrap breaks against the real width, not a character count", () => {
  const lines = T.wrap("Die beste Rede des Abends handelte von ungehaltenen Reden",
    "Avenir-Next-Bold", 56, 600);
  assert.ok(lines.length > 1, "a long headline at 600px must wrap");
  for (const line of lines) {
    assert.ok(T.measure(line, "Avenir-Next-Bold", 56).w <= 600, `line overflows: ${line}`);
  }
});

check("the measuring face matches the weight actually rendered", () => {
  // Measuring Bold and rendering weight 800 picks the Heavy face — ~7% wider — and the
  // fitted text silently overruns its margin. The two must not drift apart again.
  assert.strictEqual(FONTS.forWeight(800), FONTS.measure.heavy);
  assert.strictEqual(FONTS.forWeight(700), FONTS.measure.bold);
  assert.strictEqual(FONTS.forWeight(500), FONTS.measure.medium);
  assert.strictEqual(FONTS.forWeight(400), FONTS.measure.book);

  const line = "Reden, die heute nicht gehalten wurden";
  const bold = T.measure(line, FONTS.measure.bold, 56).w;
  const heavy = T.measure(line, FONTS.measure.heavy, 56).w;
  assert.ok(heavy > bold, "heavy must measure wider than bold — otherwise the guard is moot");
});

check("fitLines shrinks until the line budget is met", () => {
  const fitted = T.fitLines("Ein wirklich sehr langer Titel fuer einen Clubabend im Sommer",
    "Avenir-Next-Bold", 60, 500, 2);
  assert.ok(fitted.lines.length <= 2, "must respect maxLines");
  assert.ok(fitted.size <= 60);
});

console.log("collage svg:");

check("text is escaped so an ampersand cannot break the document", () => {
  const out = S.text("Caso & Markus <Wagner>", { x: 0, y: 0, size: 20 });
  assert.ok(out.includes("&amp;"), "& must be escaped");
  assert.ok(!/<Wagner>/.test(out), "angle brackets must not survive raw");
});

check("photos are embedded as data URIs, not file references", () => {
  // librsvg will not follow some external refs; an inline document renders anywhere.
  const out = S.photo(LOGO, { x: 0, y: 0, w: 100, h: 100, id: "p0" });
  assert.ok(out.includes("data:image/png;base64,"), "expected an inline data URI");
  assert.ok(!out.includes(LOGO), "the raw path must not leak into the SVG");
});

check("an unsupported image type is refused", () => {
  assert.throws(() => S.dataUri("photo.tiff"), /unsupported image type/);
});

console.log("collage layout:");

for (const key of Object.keys(FORMATS)) {
  const format = FORMATS[key];

  check(`${key}: every block fits inside the canvas`, () => {
    const plan = Layout.solve(spec(), format, LOGO_ASPECT);
    assert.ok(plan, "solver returned no plan");

    const used = plan.header.height + plan.awards.height + plan.footer.height +
      plan.heights.reduce((a, b) => a + b, 0);
    const blocks = 2 + plan.photos.length;
    const total = used + plan.gap * (blocks - 1) + plan.leftover + plan.m.margin * 2;
    assert.ok(total <= format.h,
      `layout needs ${total}px of ${format.h}px`);
  });

  check(`${key}: photos never collapse into strips`, () => {
    const plan = Layout.solve(spec(), format, LOGO_ASPECT);
    for (const h of plan.heights) {
      assert.ok(h >= plan.contentW / 2.25, `photo is ${h}px tall — too thin to read`);
    }
  });

  check(`${key}: the plan is built for the canvas it will be rasterised onto`, () => {
    // A plan solved against a different height renders squashed, because the caller
    // rasterises at the channel's real size regardless of the SVG's viewBox.
    const plan = Layout.solve(spec(), format, LOGO_ASPECT);
    assert.strictEqual(plan.format.h, format.h, "plan height diverged from the format");
    assert.strictEqual(plan.format.w, format.w, "plan width diverged from the format");
  });

  check(`${key}: renders a well-formed SVG of the right size`, () => {
    const svg = Layout.render(Layout.solve(spec(), format, LOGO_ASPECT));
    assert.ok(svg.startsWith("<?xml"), "missing XML declaration");
    assert.ok(svg.includes(`width="${format.w}" height="${format.h}"`), "wrong canvas size");
    // Every id the layout mints must be unique or the clip paths collide.
    const ids = [...svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.strictEqual(new Set(ids).size, ids.length, `duplicate ids: ${ids}`);
  });
}

check("the tighter 4:5 canvas drops to a denser composition than 9:16", () => {
  // This is the whole point of solving: LinkedIn must not inherit WhatsApp's plan.
  const wide = Layout.solve(spec(), FORMATS.whatsapp, LOGO_ASPECT);
  const tall = Layout.solve(spec(), FORMATS.linkedin, LOGO_ASPECT);
  const denser = tall.photos.length < wide.photos.length || tall.awardMode !== wide.awardMode;
  assert.ok(denser, "the 4:5 layout must compress relative to 9:16");
});

check("a single-photo night still lays out", () => {
  const one = spec({ photos: [{ file: LOGO, aspect: 16 / 9 }] });
  for (const key of Object.keys(FORMATS)) {
    const plan = Layout.solve(one, FORMATS[key], LOGO_ASPECT);
    assert.ok(plan && plan.photos.length === 1, `${key} failed on one photo`);
  }
});

check("a night with no awards yet still lays out", () => {
  const none = spec({ awards: [] });
  const plan = Layout.solve(none, FORMATS.whatsapp, LOGO_ASPECT);
  assert.ok(plan, "an empty award list must not break the solver");
  assert.ok(Layout.render(plan).includes("<?xml"));
});

check("a shared award keeps every winner and their role", () => {
  // At this club the Toastmaster-of-the-evening award covers the functionaries, so two
  // names with different roles share one row. Dropping either loses the point.
  const svg = Layout.render(Layout.solve(spec(), FORMATS.whatsapp, LOGO_ASPECT));
  for (const s of ["Kaso Schnell", "Stegreifmoderator", "Markus Wagner", "Sprachstilbewerter"]) {
    assert.ok(svg.includes(s), `missing from the awards card: ${s}`);
  }
});

check("the plain winner shorthand still works", () => {
  const legacy = spec({ awards: [{ award: "Beste Rede", winner: "Gabi Becker" }] });
  const svg = Layout.render(Layout.solve(legacy, FORMATS.whatsapp, LOGO_ASPECT));
  assert.ok(svg.includes("Gabi Becker"));
});

check("a very long headline does not overflow the canvas width", () => {
  const long = spec({ headline: "Ein ausserordentlich langer Rueckblicktitel ueber einen Abend" });
  const plan = Layout.solve(long, FORMATS.linkedin, LOGO_ASPECT);
  const svg = Layout.render(plan);
  const xs = [...svg.matchAll(/<text x="([\d.]+)"/g)].map((m) => Number(m[1]));
  for (const x of xs) assert.ok(x <= FORMATS.linkedin.w, `text anchored off-canvas at x=${x}`);
});

console.log("collage faces:");

const F = require("../scripts/collage/faces.js");

check("the cache sits next to the photo it describes", () => {
  // The sidecar has to travel with the article folder, so it is a sibling of the image
  // rather than a file in some central cache directory.
  const p = F.cachePath("/tmp/nacht/images/gruppe.jpg");
  assert.strictEqual(p, "/tmp/nacht/images/gruppe.jpg.faces.json");
});

check("detection on a missing file yields null, never a throw", () => {
  // A render must survive a machine without Vision, so every failure path returns null
  // and the caller falls back to the old behaviour.
  assert.strictEqual(F.detect("/tmp/does-not-exist-4711.jpg"), null);
});

console.log(`\n${passed} checks passed.`);
