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

    const used = plan.header.height + plan.awards.height + plan.footer.height + plan.area.height;
    const blocks = 3 + (plan.awards.height ? 1 : 0);
    const total = used + plan.gap * (blocks - 1) + plan.leftover + plan.m.margin * 2;
    assert.ok(total <= format.h, `layout needs ${total}px of ${format.h}px`);
  });

  check(`${key}: no tile collapses into a strip`, () => {
    const plan = Layout.solve(spec(), format, LOGO_ASPECT);
    for (const t of plan.tiles) {
      assert.ok(t.h >= t.w / 2.9, `tile is ${t.w}x${t.h} — too thin to read`);
      assert.ok(t.w >= plan.contentW * 0.26, `tile is only ${t.w}px wide`);
    }
  });

  check(`${key}: tiles stay inside the photo block and do not overlap`, () => {
    const plan = Layout.solve(spec(), format, LOGO_ASPECT);
    for (const t of plan.tiles) {
      assert.ok(t.x >= plan.m.margin - 1, `tile left of the margin: ${t.x}`);
      assert.ok(t.x + t.w <= format.w - plan.m.margin + 1, `tile past the right margin`);
      assert.ok(t.y + t.h <= format.h, `tile past the bottom of the canvas`);
    }
    for (let i = 0; i < plan.tiles.length; i++) {
      for (let j = i + 1; j < plan.tiles.length; j++) {
        const a = plan.tiles[i], b = plan.tiles[j];
        const apart = a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
        assert.ok(apart, `tiles ${i} and ${j} overlap`);
      }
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
  // Two landscapes stack full-width on 9:16 and go side by side on 4:5 — same photos,
  // different arrangement, which is a richer answer than dropping one.
  const wide = Layout.solve(spec(), FORMATS.whatsapp, LOGO_ASPECT);
  const tall = Layout.solve(spec(), FORMATS.linkedin, LOGO_ASPECT);
  const denser =
    tall.photos.length < wide.photos.length ||
    tall.awardMode !== wide.awardMode ||
    tall.composition !== wide.composition;
  assert.ok(denser, `both canvases got ${wide.composition} — 4:5 must compress`);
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

/** Measured once against the real club photo; lets the suite run without Vision. */
const FACES = [
  { x: 22.88, y: 22.66, w: 5.21, h: 9.27 },  // Mirko Heilck
  { x: 36.72, y: 31.22, w: 4.41, h: 7.83 },  // Gabi Becker
  { x: 43.16, y: 22.85, w: 4.82, h: 8.57 },  // Markus Wagner
  { x: 53.86, y: 24.47, w: 4.20, h: 7.47 },  // Kaso Schnell
  { x: 66.36, y: 26.26, w: 4.79, h: 8.51 },  // Thorsten Beckers
];

check("the protected region encloses every face it was built from", () => {
  // This is the whole promise of the region: whatever the layout does to the box, no
  // face may fall outside what the crop declared worth keeping.
  const r = F.protectedRegion(FACES);
  for (const f of FACES) {
    assert.ok(f.x >= r.x, `face at ${f.x} left of region ${r.x}`);
    assert.ok(f.x + f.w <= r.x + r.w, `face at ${f.x + f.w} right of region`);
    assert.ok(f.y >= r.y, `face at ${f.y} above region ${r.y}`);
    assert.ok(f.y + f.h <= r.y + r.h, `face bottom below region`);
  }
});

check("the protected region leaves head room and body, and stays in frame", () => {
  const r = F.protectedRegion(FACES);
  const topFace = Math.min(...FACES.map((f) => f.y));
  const lowFace = Math.max(...FACES.map((f) => f.y + f.h));
  assert.ok(r.y < topFace, "no room above the heads");
  assert.ok(r.y + r.h > lowFace + 20, "the region stops at the chins instead of the bodies");
  assert.ok(r.x >= 0 && r.y >= 0, "region starts outside the image");
  assert.ok(r.x + r.w <= 100 && r.y + r.h <= 100, "region runs past the image edge");
});

check("the derived region lands close to the one measured by hand", () => {
  // The config for 27.07. was crop x 17.7 / y 15.7 by hand. Detection has to reproduce
  // that within a few points, or it is not a replacement for the author's eye.
  const r = F.protectedRegion(FACES);
  assert.ok(Math.abs(r.y - 15.7) < 6, `top edge ${r.y} drifted from the hand-set 15.7`);
  assert.ok(Math.abs(r.x - 17.7) < 6, `left edge ${r.x} drifted from the hand-set 17.7`);
});

check("no faces means no region — the whole frame stays in play", () => {
  assert.strictEqual(F.protectedRegion([]), null);
});

check("anchors sit in the middle of each face, in listed order", () => {
  const a = F.anchors(FACES);
  assert.strictEqual(a.length, 5);
  assert.ok(Math.abs(a[1].x - 38.9) < 1.5, `Gabi anchor ${a[1].x} — hand-set was 38.3`);
  assert.ok(Math.abs(a[4].x - 68.8) < 1.5, `Thorsten anchor ${a[4].x} — hand-set was 69.2`);
  for (let i = 1; i < a.length; i++) {
    assert.ok(a[i].x > a[i - 1].x, "anchors must stay left-to-right");
  }
});

const A = require("../scripts/collage/anchor.js");

/** Stands in for Vision: hands back the measured faces for any file. */
const fakeDetect = (faces) => () => ({ w: 1920, h: 1080, faces });

function nightSpec(photo) {
  return {
    awards: [
      { award: "Beste Rede", winners: [{ name: "Gabi Becker" }] },
      { award: "Beste Bewertung", winners: [{ name: "Thorsten Beckers" }] },
      { award: "Top Toastmaster/in", winners: [{ name: "Kaso Schnell", role: "Stegreifmoderator" }] },
    ],
    photos: [photo],
  };
}

check("naming people turns awards into badges on the right person", () => {
  // The join is by name, not by coordinate — that is what removes the hand measuring.
  const { spec: out } = A.enrich(
    nightSpec({
      file: "/tmp/gruppe.jpg",
      people: ["Mirko Heilck", "Gabi Becker", "Markus Wagner", "Kaso Schnell", "Thorsten Beckers"],
    }),
    { detect: fakeDetect(FACES) },
  );

  const badges = out.photos[0].badges;
  assert.strictEqual(badges.length, 3, "three of the five people won something");

  const gabi = badges.find((b) => b.award === "Beste Rede");
  assert.ok(Math.abs(gabi.x - 38.9) < 1.5, `Gabi badge at ${gabi.x}, hand-set was 38.3`);

  const thorsten = badges.find((b) => b.award === "Beste Bewertung");
  assert.ok(Math.abs(thorsten.x - 68.8) < 1.5, `Thorsten badge at ${thorsten.x}`);

  assert.ok(!badges.some((b) => b.award.includes("Mirko")), "a non-winner gets no badge");
});

check("a derived crop appears when the config sets none", () => {
  const { spec: out } = A.enrich(
    nightSpec({ file: "/tmp/gruppe.jpg", people: ["A", "B", "C", "D", "E"] }),
    { detect: fakeDetect(FACES) },
  );
  assert.ok(out.photos[0].crop, "no crop was derived");
  assert.ok(Math.abs(out.photos[0].crop.y - 15.7) < 6);
});

check("a hand-set crop wins over the derived one", () => {
  // The escape hatch has to actually work, or the author is stuck with the machine's taste.
  const mine = { x: 5, y: 5, w: 90, h: 90 };
  const { spec: out } = A.enrich(
    nightSpec({
      file: "/tmp/gruppe.jpg",
      // Real names, because the badges are the second half of what this check asserts.
      people: ["Mirko Heilck", "Gabi Becker", "Markus Wagner", "Kaso Schnell", "Thorsten Beckers"],
      crop: mine,
    }),
    { detect: fakeDetect(FACES) },
  );
  assert.deepStrictEqual(out.photos[0].crop, mine);
  assert.strictEqual(out.photos[0].badges.length, 3, "anchors survive a hand-set crop");
});

check("a count mismatch drops every badge and says so", () => {
  // Guessing here would pin an award on the wrong member. Silence is the safer failure.
  const { spec: out, notes } = A.enrich(
    nightSpec({ file: "/tmp/gruppe.jpg", people: ["Gabi Becker", "Kaso Schnell"] }),
    { detect: fakeDetect(FACES) },
  );
  assert.ok(!out.photos[0].badges, "badges must not be derived from a mismatched list");
  assert.ok(notes.some((n) => n.includes("5") && n.includes("2")), `expected a warning, got: ${notes}`);
});

check("no detection at all leaves the photo exactly as configured", () => {
  const original = { file: "/tmp/gruppe.jpg", people: ["A", "B"] };
  const { spec: out } = A.enrich(nightSpec(original), { detect: () => null });
  assert.strictEqual(out.photos[0].crop, undefined);
  assert.strictEqual(out.photos[0].badges, undefined);
});

check("hand-written badges are never overwritten", () => {
  const mine = [{ award: "Beste Rede", x: 10, y: 20 }];
  const { spec: out } = A.enrich(
    nightSpec({ file: "/tmp/gruppe.jpg", people: ["A", "B", "C", "D", "E"], badges: mine }),
    { detect: fakeDetect(FACES) },
  );
  assert.deepStrictEqual(out.photos[0].badges, mine);
});

check("a photo without people is passed through untouched", () => {
  const { spec: out, notes } = A.enrich(
    nightSpec({ file: "/tmp/raum.jpg" }),
    { detect: fakeDetect([]) },
  );
  assert.strictEqual(out.photos[0].badges, undefined);
  assert.strictEqual(out.photos[0].crop, undefined);
  assert.strictEqual(notes.length, 0, "silence is correct — nothing was asked for");
});

check("enrich does not mutate the spec it was given", () => {
  const input = nightSpec({ file: "/tmp/gruppe.jpg", people: ["A", "B", "C", "D", "E"] });
  A.enrich(input, { detect: fakeDetect(FACES) });
  assert.strictEqual(input.photos[0].crop, undefined, "the caller's spec was modified");
});

check("a four-photo night composes rather than stacks", () => {
  // The whole point of Baustein 2: more photos become an arrangement, not a queue.
  const many = spec({
    photos: [
      { file: LOGO, aspect: 1.6 },
      { file: LOGO, aspect: 0.72 },
      { file: LOGO, aspect: 1.5 },
      { file: LOGO, aspect: 1.4 },
    ],
  });
  const plan = Layout.solve(many, FORMATS.whatsapp, LOGO_ASPECT);
  assert.ok(plan, "four photos must lay out somehow");
  const sideBySide = plan.tiles.some((a) =>
    plan.tiles.some((b) => a !== b && a.y === b.y && a.x !== b.x));
  assert.ok(sideBySide, `nothing sits side by side — composition was ${plan.composition}`);
});

check("the hero keeps the largest tile", () => {
  const many = spec({
    photos: [
      { file: LOGO, aspect: 1.6 },
      { file: LOGO, aspect: 0.72 },
      { file: LOGO, aspect: 1.5 },
    ],
  });
  const plan = Layout.solve(many, FORMATS.whatsapp, LOGO_ASPECT);
  const area = (t) => t.w * t.h;
  const hero = plan.tiles.find((t) => t.photo === 0);
  for (const t of plan.tiles) {
    assert.ok(area(hero) >= area(t), `photo ${t.photo} outgrew the hero`);
  }
});

/** The five awards of the real club night, anchored where detection put the faces. */
const FIVE_BADGES = [
  { award: "Beste Rede", x: 38.9, y: 35.1 },
  { award: "Top Toastmaster/in", x: 45.6, y: 27.1 },
  { award: "Top Toastmaster/in", x: 56.0, y: 28.2 },
  { award: "Beste Bewertung", x: 68.8, y: 30.5 },
  { award: "Beste Stegreifrede", x: 68.8, y: 30.5 },
];

check("a full-width hero keeps its badges", () => {
  const one = spec({ photos: [{ file: LOGO, w: 1920, h: 1080, aspect: 1.35, badges: FIVE_BADGES }] });
  for (const key of Object.keys(FORMATS)) {
    const plan = Layout.solve(one, FORMATS[key], LOGO_ASPECT);
    assert.ok(!Layout.badgesDropped(plan), `${key} dropped badges from a full-width photo`);
    // The pill shape is badge-only; the award label alone also occurs in the card.
    assert.ok(Layout.render(plan).includes('rx="999"'), `${key} is missing the badges`);
  }
});

check("a hero shrunk to half width drops its badges instead of burying itself", () => {
  // Five labels stacked on a half-width tile cover the people they point at. The award
  // card still names every winner, so the information survives — the annotation does not.
  const two = spec({
    layout: "heroSide",
    photos: [
      { file: LOGO, w: 1920, h: 1080, aspect: 1.35, badges: FIVE_BADGES },
      { file: LOGO, w: 1450, h: 816, aspect: 1.78 },
    ],
  });
  const plan = Layout.solve(two, FORMATS.linkedin, LOGO_ASPECT);
  assert.ok(plan.composition.startsWith("heroSide"), `override ignored: ${plan.composition}`);
  assert.ok(Layout.badgesDropped(plan), "a half-width hero must give the badges up");

  const svg = Layout.render(plan);
  assert.ok(!svg.includes('rx="999"'), "badges survived onto a tile too small for them");
  assert.ok(!svg.includes("pscrim"), "the scrim outlived the badges it was darkening for");
});

check("badges land on the hero only", () => {
  const many = spec({
    photos: [
      { file: LOGO, aspect: 1.6, badges: [{ award: "Beste Rede", x: 40, y: 60 }] },
      { file: LOGO, aspect: 0.72, badges: [{ award: "Nebensache", x: 40, y: 60 }] },
    ],
  });
  const svg = Layout.render(Layout.solve(many, FORMATS.whatsapp, LOGO_ASPECT));
  assert.ok(svg.includes("BESTE REDE"), "the hero badge is missing");
  assert.ok(!svg.includes("NEBENSACHE"), "a badge escaped onto a small tile");
});

check("a layout override picks the named composition", () => {
  const many = spec({
    layout: "stack",
    photos: [{ file: LOGO, aspect: 1.6 }, { file: LOGO, aspect: 1.5 }],
  });
  const plan = Layout.solve(many, FORMATS.whatsapp, LOGO_ASPECT);
  assert.ok(plan.composition.startsWith("stack"), `got ${plan.composition}`);
});

check("a layout override can differ per channel", () => {
  // Both aspects are landscape on purpose: a portrait stacked under a landscape is
  // rightly refused, and the test would then be accusing a working solver.
  const many = spec({
    layout: { whatsapp: "stack", linkedin: "heroSide" },
    photos: [{ file: LOGO, aspect: 1.6 }, { file: LOGO, aspect: 1.5 }],
  });
  const wa = Layout.solve(many, FORMATS.whatsapp, LOGO_ASPECT);
  const li = Layout.solve(many, FORMATS.linkedin, LOGO_ASPECT);
  assert.ok(wa.composition.startsWith("stack"), `whatsapp got ${wa.composition}`);
  assert.ok(li.composition.startsWith("heroSide"), `linkedin got ${li.composition}`);
});

check("an impossible override falls back rather than failing the render", () => {
  // An override is a preference, not a contract — a blank image would be worse.
  const many = spec({ layout: "heroTall", photos: [{ file: LOGO, aspect: 1.6 }] });
  const plan = Layout.solve(many, FORMATS.linkedin, LOGO_ASPECT);
  assert.ok(plan, "the render must still produce something");
});

check("a per-channel crop reaches the right format", () => {
  const perChannel = spec({
    photos: [{ file: LOGO, aspect: 1.6, crop: { linkedin: { x: 10, y: 10, w: 50, h: 50 } } }],
  });
  const li = Layout.solve(perChannel, FORMATS.linkedin, LOGO_ASPECT);
  const wa = Layout.solve(perChannel, FORMATS.whatsapp, LOGO_ASPECT);
  assert.deepStrictEqual(li.spec.photos[0].crop, { x: 10, y: 10, w: 50, h: 50 });
  assert.strictEqual(wa.spec.photos[0].crop, undefined, "whatsapp must not inherit it");
});

console.log("collage composition:");

const C = require("../scripts/collage/compose.js");

const P = (...aspects) => aspects.map((aspect) => ({ aspect }));
const leaf = (i) => ({ photo: i });
const row = (...children) => ({ split: "row", children });
const col = (...children) => ({ split: "col", children });

check("a single photo is as tall as its aspect says", () => {
  assert.strictEqual(C.naturalHeight(leaf(0), P(2), 1000, 20), 500);
});

check("a row of equals splits the width and shares one height", () => {
  // Two 1:1 photos across 1000px with a 20px gap: each 490 wide, so 490 tall.
  const h = C.naturalHeight(row(leaf(0), leaf(1)), P(1, 1), 1000, 20);
  assert.strictEqual(h, 490);
});

check("a column adds heights plus the gaps between", () => {
  // 1000/2 + 1000/4 + one gap = 500 + 250 + 20
  const h = C.naturalHeight(col(leaf(0), leaf(1)), P(2, 4), 1000, 20);
  assert.strictEqual(h, 770);
});

check("placed tiles fill the box exactly, without overlapping", () => {
  // The invariant that keeps a mosaic from showing seams or spilling over its block.
  const photos = P(1.5, 0.7, 1.2, 1.8);
  const tree = row(col(leaf(0), row(leaf(2), leaf(3))), leaf(1));
  const box = { x: 60, y: 200, w: 960, h: 700 };
  const tiles = C.place(tree, photos, box, 16);

  assert.strictEqual(tiles.length, 4);
  for (const t of tiles) {
    assert.ok(t.x >= box.x - 1 && t.y >= box.y - 1, `tile starts outside the box: ${JSON.stringify(t)}`);
    assert.ok(t.x + t.w <= box.x + box.w + 1, `tile runs past the right edge: ${JSON.stringify(t)}`);
    assert.ok(t.y + t.h <= box.y + box.h + 1, `tile runs past the bottom: ${JSON.stringify(t)}`);
    assert.ok(t.w > 0 && t.h > 0, "a tile collapsed to nothing");
  }

  for (let i = 0; i < tiles.length; i++) {
    for (let j = i + 1; j < tiles.length; j++) {
      const a = tiles[i], b = tiles[j];
      const apart = a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
      assert.ok(apart, `tiles ${i} and ${j} overlap`);
    }
  }
});

check("every photo in the tree gets exactly one tile", () => {
  const tiles = C.place(col(leaf(0), row(leaf(1), leaf(2))), P(1, 1, 1),
    { x: 0, y: 0, w: 900, h: 900 }, 10);
  assert.deepStrictEqual(tiles.map((t) => t.photo).sort(), [0, 1, 2]);
});

check("a row reaches its right edge exactly despite rounding", () => {
  // Rounding three shares independently leaves a seam; the last child absorbs it.
  const tiles = C.place(row(leaf(0), leaf(1), leaf(2)), P(1.333, 1.777, 0.75),
    { x: 55, y: 0, w: 971, h: 300 }, 17);
  const rightmost = tiles.reduce((m, t) => Math.max(m, t.x + t.w), 0);
  assert.strictEqual(rightmost, 55 + 971);
});

check("placing at the natural height keeps tiles near their true shape", () => {
  // A tile whose box matches the tree's own maths should not need heavy cropping.
  const photos = P(1.5, 0.7);
  const tree = row(leaf(0), leaf(1));
  const w = 900, gap = 20;
  const h = C.naturalHeight(tree, photos, w, gap);
  const tiles = C.place(tree, photos, { x: 0, y: 0, w, h }, gap);
  for (const t of tiles) {
    const drift = (t.w / t.h) / photos[t.photo].aspect;
    assert.ok(drift > 0.97 && drift < 1.03, `tile ${t.photo} drifted by ${drift}`);
  }
});

check("the catalog leads with the richest composition and degrades", () => {
  const entries = C.catalog(3);
  assert.strictEqual(entries[0].uses, 3, "the first candidate must use every photo");
  assert.strictEqual(entries[entries.length - 1].uses, 1, "the last must fall back to one");
  for (let i = 1; i < entries.length; i++) {
    assert.ok(entries[i].uses <= entries[i - 1].uses, "candidates must not get richer");
  }
});

check("the catalog offers a mosaic with a full-height tile beside the hero", () => {
  // The signature look: hero plus small tiles on the left, one tall photo spanning right.
  const named = C.catalog(4).map((e) => e.name);
  assert.ok(named.some((n) => n.startsWith("heroTall")), `no mosaic candidate: ${named}`);
});

check("every catalog tree references each photo exactly once", () => {
  for (const n of [1, 2, 3, 4, 5, 6]) {
    for (const entry of C.catalog(n)) {
      const seen = [];
      (function walk(node) {
        if (node.photo !== undefined) return seen.push(node.photo);
        node.children.forEach(walk);
      })(entry.tree);
      assert.strictEqual(new Set(seen).size, seen.length, `${entry.name} repeats a photo`);
      assert.strictEqual(seen.length, entry.uses, `${entry.name} miscounts its photos`);
      assert.ok(seen.includes(0), `${entry.name} drops the hero`);
    }
  }
});

check("fit refuses a composition that would shave a tile to a strip", () => {
  // Squeezing is the failure this whole solver exists to prevent.
  const photos = P(1.5, 1.5, 1.5, 1.5);
  const entry = C.catalog(4).find((e) => e.name.startsWith("stack"));
  const tight = C.fit(entry, photos, { width: 960, maxHeight: 120, gap: 20, stretch: 1.18 });
  assert.strictEqual(tight, null, "a 120px slot cannot hold four stacked photos");
});

check("fit returns tiles inside the height it was given", () => {
  const photos = P(1.5, 0.7, 1.2);
  const entry = C.catalog(3)[0];
  const got = C.fit(entry, photos, { width: 960, maxHeight: 900, gap: 20, stretch: 1.18 });
  assert.ok(got, "the richest 3-photo composition should fit 960x900");
  assert.ok(got.height <= 900, `used ${got.height} of 900`);
  assert.strictEqual(got.tiles.length, 3);
  assert.strictEqual(got.name, entry.name);
});

check("fit rejects a tile cropped far past its own shape", () => {
  // A portrait forced into a wide slot loses the person; better to try another tree.
  const portrait = P(0.6, 0.6);
  const wide = C.fit(
    { name: "test", tree: row(leaf(0), leaf(1)), uses: 2 },
    portrait,
    { width: 960, maxHeight: 200, gap: 20, stretch: 1.18 },
  );
  assert.strictEqual(wide, null);
});

check("a taller canvas keeps a richer composition than a short one", () => {
  // This is the 9:16 versus 4:5 split, expressed at the composition layer.
  const photos = P(1.5, 0.7, 1.2, 1.8);
  const pickFor = (maxHeight) => {
    for (const entry of C.catalog(4)) {
      const got = C.fit(entry, photos, { width: 960, maxHeight, gap: 20, stretch: 1.18 });
      if (got) return got;
    }
    return null;
  };
  const tall = pickFor(1100);
  const short = pickFor(430);
  assert.ok(tall && short, "both canvases must produce something");
  assert.ok(short.tiles.length <= tall.tiles.length, "the short canvas must not get richer");
});

console.log("collage preview:");

const Preview = require("../scripts/collage/preview.js");

check("the contact sheet names every person it recognised", () => {
  // The sheet replaces a drag editor: the author has to see what the script saw.
  const svg = Preview.sheet(
    {
      photos: [{
        file: LOGO,
        w: 1920, h: 1080, aspect: 16 / 9,
        people: ["Mirko Heilck", "Gabi Becker", "Markus Wagner", "Kaso Schnell", "Thorsten Beckers"],
      }],
    },
    { detect: () => ({ w: 1920, h: 1080, faces: FACES }) },
  );
  assert.ok(svg.startsWith("<?xml"), "not a document");
  for (const name of ["Mirko Heilck", "Gabi Becker", "Thorsten Beckers"]) {
    assert.ok(svg.includes(name), `missing from the sheet: ${name}`);
  }
});

check("the sheet reports a mismatch instead of drawing names that do not fit", () => {
  const svg = Preview.sheet(
    { photos: [{ file: LOGO, w: 1920, h: 1080, aspect: 16 / 9, people: ["Nur Einer"] }] },
    { detect: () => ({ w: 1920, h: 1080, faces: FACES }) },
  );
  assert.ok(svg.includes("5 Gesichter erkannt, 1 Namen genannt"), "the counts must appear");
  assert.ok(!svg.includes(">Nur Einer<"), "a name must not be drawn on an unmatched face");
});

check("a photo without detection still appears on the sheet", () => {
  const svg = Preview.sheet(
    { photos: [{ file: LOGO, w: 100, h: 100, aspect: 1 }] },
    { detect: () => null },
  );
  assert.ok(svg.includes("<image"), "the photo itself is missing");
});

console.log(`\n${passed} checks passed.`);
