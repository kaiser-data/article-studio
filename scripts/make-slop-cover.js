#!/usr/bin/env node
/* ============================================================
   Cover for "Who Protects Maintainers From AI Slop? 72 Tools Mapped".

   The seven layers of the article as a ladder, cheapest first. Layer 4
   ("Prove it works") is the one the article is about: built five times,
   one star between them. Same render stack as the other covers
   (svg → librsvg → magick).

     node scripts/make-slop-cover.js
   ============================================================ */

const path = require("path");
const Render = require("./collage/render.js");
const { FONTS } = require("./collage/brand.js");

const ROOT = path.join(__dirname, "..");
const DIR = "articles/tools/2026-11-ai-slop-defense/images";
const C = { bg: "#121417", ink: "#F4F1EA", soft: "#8B9099", row: "#1E2227", accent: "#F2B544", accentInk: "#121417" };

const LAYERS = [
  ["Write a policy", "6"],
  ["Gate the person", "7"],
  ["Gate the pull request", "14"],
  ["Prove it works", "built 5× · 1 ★"],
  ["Lint the code", "14"],
  ["Prevent at the source", "8"],
  ["Clean up after", "1"],
];
const HOT = 3;

const OUT = [
  { file: `${DIR}/ai-slop-cover-16x9.jpg`, w: 1600, h: 900 },
  { file: `${DIR}/ai-slop-cover-4x5.jpg`, w: 1080, h: 1350 },
];

const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const text = (x, y, size, weight, fill, s, anchor = "start") =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${FONTS.family}" font-weight="${weight}" font-size="${size}" fill="${fill}">${esc(s)}</text>`;

function ladder(x, y, w, rowH, gap, u) {
  const parts = [];
  LAYERS.forEach(([name, count], i) => {
    const hot = i === HOT;
    const ry = y + i * (rowH + gap);
    const mid = ry + rowH / 2 + 1.3 * u;
    parts.push(`<rect x="${x}" y="${ry}" width="${w}" height="${rowH}" rx="${rowH * 0.18}" fill="${hot ? C.accent : C.row}"/>`);
    parts.push(text(x + 2.4 * u, mid, 3.4 * u, 800, hot ? C.accentInk : C.soft, String(i + 1)));
    parts.push(text(x + 7 * u, mid, 3.6 * u, hot ? 800 : 600, hot ? C.accentInk : C.ink, name));
    parts.push(text(x + w - 2.4 * u, mid, 3.2 * u, hot ? 800 : 500, hot ? C.accentInk : C.soft, count, "end"));
  });
  return parts.join("");
}

function svg(w, h) {
  const u = Math.min(w, h) / 100;
  const wide = w > h;
  const parts = [`<rect width="${w}" height="${h}" fill="${C.bg}"/>`];

  const x = wide ? w * 0.06 : w * 0.08;
  const titleSize = wide ? 7.2 * u : 8.4 * u;
  const titleLines = ["Who protects", "maintainers", "from AI slop?"];
  let y = wide ? h * 0.25 : h * 0.13;
  parts.push(text(x, y - titleSize * 1.05, 3.2 * u, 700, C.accent, "72 TOOLS MAPPED"));
  for (const l of titleLines) { parts.push(text(x, y + titleSize * 0.2, titleSize, 800, C.ink, l)); y += titleSize * 1.12; }

  if (wide) {
    parts.push(text(x, h * 0.82, 3.6 * u, 500, C.soft, "Cheapest control first."));
    parts.push(text(x, h * 0.82 + 5.2 * u, 3.6 * u, 500, C.soft, "The one that checks the work"));
    parts.push(text(x, h * 0.82 + 10.4 * u, 3.6 * u, 500, C.soft, "has almost no users."));
    const lx = w * 0.52, lw = w * 0.42, rowH = 9.6 * u, gap = 2.2 * u;
    const total = LAYERS.length * rowH + (LAYERS.length - 1) * gap;
    parts.push(ladder(lx, (h - total) / 2, lw, rowH, gap, u));
  } else {
    // The ladder sits on the bottom margin; the title above already carries the claim.
    const lw = w - 2 * x, rowH = 8.6 * u, gap = 2 * u;
    const total = LAYERS.length * rowH + (LAYERS.length - 1) * gap;
    parts.push(ladder(x, h - x - total, lw, rowH, gap, u));
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${parts.join("")}</svg>`;
}

for (const o of OUT) {
  Render.write(svg(o.w, o.h), { out: path.join(ROOT, o.file), width: o.w, height: o.h, quality: 90 });
  console.log("✓", o.file, `${o.w}×${o.h}`);
}
