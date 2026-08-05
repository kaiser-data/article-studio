#!/usr/bin/env node
/**
 * Build the club-night collage for every channel from one config file.
 *
 *   node scripts/make-collage.js articles/<slug>/collage.json
 *   node scripts/make-collage.js articles/<slug>/collage.json --format=whatsapp --svg
 *
 *   --format=whatsapp|linkedin|all   default all
 *   --out=<dir>                      default <config dir>/images/
 *   --svg                            keep the intermediate SVG for hand-tuning
 *   --preview                        also write a contact sheet showing what was detected
 *
 * The config carries the content; composition is solved per channel (see collage/layout.js),
 * so the same file yields a 9:16 status image and a 4:5 feed image without hand-placement.
 * Paths inside the config resolve relative to the config file.
 *
 * Output lands in the article's images/ folder because that is the one place the app
 * looks: the Images tab renders whatever front-matter `images:` lists, resolved through
 * articles/<slug>/<path>. Written anywhere else the collage is invisible in the studio.
 */
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const { FORMATS } = require("./collage/brand.js");
const Layout = require("./collage/layout.js");
const Render = require("./collage/render.js");
const Anchor = require("./collage/anchor.js");
const Preview = require("./collage/preview.js");

const REQUIRED = ["headline", "logo", "photos"];

function fail(message) {
  console.error(message);
  process.exit(2);
}

function parseArgs(argv) {
  const opts = { format: "all", out: null, svg: false, preview: false };
  const positional = [];

  for (const arg of argv) {
    if (arg === "--svg") {
      opts.svg = true;
    } else if (arg === "--preview") {
      opts.preview = true;
    } else if (arg.startsWith("--format=")) {
      opts.format = arg.slice(9);
    } else if (arg.startsWith("--out=")) {
      opts.out = arg.slice(6);
    } else if (arg.startsWith("--")) {
      fail(`unknown option ${arg}`);
    } else {
      positional.push(arg);
    }
  }

  if (positional.length !== 1) {
    fail("usage: node scripts/make-collage.js <collage.json> [--format=whatsapp|linkedin|all] [--out=dir] [--svg] [--preview]");
  }
  if (opts.format !== "all" && !FORMATS[opts.format]) {
    fail(`--format must be one of: ${Object.keys(FORMATS).join(", ")}, all`);
  }
  return { configPath: positional[0], opts };
}

function loadConfig(configPath) {
  if (!fs.existsSync(configPath)) fail(`config not found: ${configPath}`);

  let spec;
  try {
    spec = JSON.parse(fs.readFileSync(configPath, "utf8"));
  } catch (err) {
    fail(`config is not valid JSON: ${err.message}`);
  }

  const missing = REQUIRED.filter((k) => !spec[k]);
  if (missing.length) fail(`config is missing: ${missing.join(", ")}`);
  if (!Array.isArray(spec.photos) || !spec.photos.length) fail("config needs at least one photo");

  // Resolve every path against the config so the file can be moved with its article.
  const base = path.dirname(path.resolve(configPath));
  const resolve = (p) => (path.isAbsolute(p) ? p : path.resolve(base, p));

  spec.logo = resolve(spec.logo);
  spec.photos = spec.photos.map((p) => {
    const entry = typeof p === "string" ? { file: p } : { ...p };
    entry.file = resolve(entry.file);
    return entry;
  });

  const absent = [spec.logo, ...spec.photos.map((p) => p.file)].filter((f) => !fs.existsSync(f));
  if (absent.length) fail(`image not found:\n  ${absent.join("\n  ")}`);

  return { spec, base };
}

function probeAspect(file) {
  const out = execFileSync("magick", ["identify", "-format", "%w %h", file], { encoding: "utf8" });
  const [w, h] = out.trim().split(/\s+/).map(Number);
  if (!w || !h) fail(`could not read image dimensions: ${file}`);
  return { aspect: w / h, w, h };
}

function main() {
  const { configPath, opts } = parseArgs(process.argv.slice(2));
  const { spec: raw, base } = loadConfig(configPath);

  // Measure before laying out: a named photo gets its crop and its badges from the faces
  // in it, so the config never has to carry a coordinate.
  const { spec, notes } = Anchor.enrich(raw);
  for (const note of notes) console.log(`⚠ ${note}`);

  for (const photo of spec.photos) {
    Object.assign(photo, probeAspect(photo.file));
    // A cropped photo is laid out at the crop's shape, not the file's, or the solver
    // would size a box for pixels the crop already threw away.
    if (photo.crop) {
      photo.aspect = (photo.w * photo.crop.w) / (photo.h * photo.crop.h);
    }
  }
  const logoAspect = probeAspect(spec.logo).aspect;

  const outDir = opts.out ? path.resolve(opts.out) : path.join(base, "images");
  const slug = spec.slug || path.basename(base);
  const formats = opts.format === "all" ? Object.keys(FORMATS) : [opts.format];
  const written = [];

  for (const key of formats) {
    const format = FORMATS[key];
    const plan = Layout.solve(spec, format, logoAspect);
    if (!plan) fail(`could not lay out ${key} — check that the photos and awards are not oversized`);

    const svg = Layout.render(plan);
    const out = path.join(outDir, `${slug}-${key}.jpg`);
    const { bytes } = Render.write(svg, {
      out,
      width: format.w,
      height: format.h,
      quality: format.quality,
      keepSvg: opts.svg,
    });

    const dropped = spec.photos.length - plan.photos.length;
    const notes = [
      `${plan.photos.length} Foto${plan.photos.length === 1 ? "" : "s"} · ${plan.composition}`,
      plan.awardMode === "grid" ? "Sieger 2-spaltig" : "Sieger 1-spaltig",
    ];
    if (dropped > 0) notes.push(`${dropped} Foto ausgelassen (kein Platz in ${format.w}×${format.h})`);
    if (Layout.badgesDropped(plan)) {
      notes.push("Badges ausgelassen — das Hauptfoto ist zu klein, die Sieger stehen nur in der Karte");
    }

    console.log(
      `✓ ${format.label.padEnd(17)} ${String(format.w).padStart(4)}×${format.h}  ` +
        `${String(Math.round(bytes / 1024)).padStart(4)} KB  ${path.relative(process.cwd(), out)}`,
    );
    console.log(`  ${notes.join(" · ")}`);
    written.push(path.relative(base, out));
  }

  if (opts.preview) {
    const out = path.join(outDir, `${slug}-kontaktbogen.jpg`);
    const svg = Preview.sheet(spec);
    const height = Number(svg.match(/height="(\d+)"/)[1]);
    const { bytes } = Render.write(svg, {
      out, width: Preview.SHEET_W, height, quality: 86, keepSvg: false,
    });
    console.log(
      `✓ ${"Kontaktbogen".padEnd(17)} ${String(Preview.SHEET_W).padStart(4)}×${height}  ` +
        `${String(Math.round(bytes / 1024)).padStart(4)} KB  ${path.relative(process.cwd(), out)}`,
    );
  }

  reportFrontmatter(base, written);
}

/**
 * The studio only shows images its front matter lists, so a freshly built collage is
 * invisible until it is registered. Say so rather than editing article.md behind the
 * author's back — the draft is the one file that is always hand-owned.
 */
function reportFrontmatter(base, written) {
  const draft = path.join(base, "article.md");
  if (!written.length || !fs.existsSync(draft)) return;

  const head = fs.readFileSync(draft, "utf8").split(/\r?\n/).slice(0, 40).join("\n");
  const missing = written.filter((rel) => !head.includes(rel));
  if (!missing.length) return;

  console.log("\n→ Noch nicht in article.md eingetragen — sonst zeigt der Images-Tab sie nicht:");
  for (const rel of missing) console.log(`     ${rel}`);
}

main();
