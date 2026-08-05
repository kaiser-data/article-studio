/**
 * SVG building blocks for the collage.
 *
 * Everything returns a plain string. Images are embedded as data URIs so the SVG is
 * self-contained — librsvg refuses to follow some external file references, and an
 * inline document renders the same wherever it is opened.
 */
const fs = require("fs");
const path = require("path");

const { COLORS, BACKDROP, FONTS } = require("./brand.js");

const MIME = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" };

function esc(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function dataUri(file) {
  const ext = path.extname(file).toLowerCase();
  const mime = MIME[ext];
  if (!mime) throw new Error(`unsupported image type: ${file}`);
  return `data:${mime};base64,${fs.readFileSync(file).toString("base64")}`;
}

function backdrop(w, h) {
  const stops = BACKDROP.map(([offset, color]) =>
    `<stop offset="${(offset * 100).toFixed(1)}%" stop-color="${color}"/>`,
  ).join("");
  return `<defs><linearGradient id="backdrop" x1="0" y1="0" x2="0" y2="1">${stops}</linearGradient></defs>
<rect width="${w}" height="${h}" fill="url(#backdrop)"/>`;
}

/**
 * A photo, cover-cropped into its box with rounded corners and a hairline edge.
 * `slice` keeps the frame filled; the crop is centred, which is the right default for
 * group shots where the subject sits in the middle.
 */
function photo(file, { x, y, w, h, radius = 14, id }) {
  return photoCropped(file, { x, y, w, h, radius, id }).markup;
}

/**
 * A photo placed by explicit crop rather than by `preserveAspectRatio`, so the subject
 * can be framed instead of merely centred — group shots carry a lot of ceiling and floor
 * that a centre crop keeps and a chosen one drops.
 *
 * `crop` is {x, y, w, h} in percent of the source image; omitted means the whole frame.
 * Returns the markup plus `mapPoint`, which converts a point in source-percent into
 * canvas coordinates — that is what lets a badge stay pinned to a person across crops.
 */
/**
 * Grow a crop rect to the target aspect, staying inside the source. Widening pulls in
 * more of the sides; heightening pulls in more sky and floor. Either beats slicing into
 * the region the author explicitly asked to keep.
 */
function expandToAspect(rect, targetAspect, src) {
  let { x, y, w, h } = rect;
  const current = w / h;

  if (targetAspect > current) {
    w = Math.min(src.w, h * targetAspect);
    x = rect.x + rect.w / 2 - w / 2;
  } else if (targetAspect < current) {
    h = Math.min(src.h, w / targetAspect);
    y = rect.y + rect.h / 2 - h / 2;
  }

  // Slide back inside the frame; a rect larger than the source is simply the source.
  x = Math.max(0, Math.min(src.w - w, x));
  y = Math.max(0, Math.min(src.h - h, y));
  return { x, y, w, h };
}

/**
 * Where the image lands and how a point in it maps onto the canvas — the geometry of
 * photoCropped() without the base64 encode, so a caller can ask about placement (does a
 * badge stack still fit?) without paying to embed the picture.
 */
function placement({ x, y, w, h, crop, source }) {
  const src = source || { w: 1000, h: 1000 };
  const want = crop
    ? { x: (crop.x / 100) * src.w, y: (crop.y / 100) * src.h, w: (crop.w / 100) * src.w, h: (crop.h / 100) * src.h }
    : { x: 0, y: 0, w: src.w, h: src.h };

  // The crop says "keep at least this". When the box is a different shape, grow the
  // region outward into the surrounding image rather than cutting into it — cutting is
  // what lops the heads off a group shot the moment the layout flattens the box.
  const c = expandToAspect(want, w / h, src);

  const scale = Math.max(w / c.w, h / c.h);
  const imgW = src.w * scale;
  const imgH = src.h * scale;
  const imgX = x + w / 2 - (c.x + c.w / 2) * scale;
  const imgY = y + h / 2 - (c.y + c.h / 2) * scale;

  return {
    imgX, imgY, imgW, imgH,
    /** (percent of source) → canvas coordinates */
    mapPoint: (px, py) => ({ x: imgX + (px / 100) * src.w * scale, y: imgY + (py / 100) * src.h * scale }),
  };
}

function photoCropped(file, { x, y, w, h, radius = 14, id, crop, source }) {
  const { imgX, imgY, imgW, imgH, mapPoint } = placement({ x, y, w, h, crop, source });

  const markup = `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}"/></clipPath>
<image href="${dataUri(file)}" x="${imgX.toFixed(2)}" y="${imgY.toFixed(2)}"
       width="${imgW.toFixed(2)}" height="${imgH.toFixed(2)}"
       preserveAspectRatio="none" clip-path="url(#${id})"/>
<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}"
      fill="none" stroke="${COLORS.white}" stroke-opacity="0.55" stroke-width="2"/>`;

  return { markup, mapPoint };
}

function image(file, { x, y, w, h }) {
  return `<image href="${dataUri(file)}" x="${x}" y="${y}" width="${w}" height="${h}"
       preserveAspectRatio="xMidYMid meet"/>`;
}

function text(content, { x, y, size, weight = 700, fill = COLORS.white, anchor = "start", spacing = 0, opacity = 1 }) {
  const track = spacing ? ` letter-spacing="${spacing}"` : "";
  const fade = opacity === 1 ? "" : ` opacity="${opacity}"`;
  return `<text x="${x}" y="${y}" font-family="${FONTS.family}" font-size="${size}" font-weight="${weight}"
      fill="${fill}" text-anchor="${anchor}"${track}${fade}>${esc(content)}</text>`;
}

/** Rounded card with a soft offset shadow. A blur filter would be prettier but librsvg
 *  support varies by build, and a low-opacity offset rect is indistinguishable at this size. */
function card({ x, y, w, h, radius = 20, fill = COLORS.white, opacity = 0.95 }) {
  return `<rect x="${x}" y="${y + 5}" width="${w}" height="${h}" rx="${radius}" fill="#0b1f2b" opacity="0.16"/>
<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}" opacity="${opacity}"/>`;
}

function rule({ x, y, w, color = COLORS.gold, thickness = 3, opacity = 1 }) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${thickness}" fill="${color}" opacity="${opacity}" rx="${thickness / 2}"/>`;
}

/** Trophy glyph drawn on a 40x40 grid, scaled into place. */
function trophy({ cx, cy, size, fill = COLORS.gold }) {
  const s = size / 40;
  const tx = cx - size / 2;
  const ty = cy - size / 2;
  const stroke = Math.max(1.6, 2.6);
  return `<g transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${s.toFixed(4)})">
  <path d="M10 7 H30 V16.5 C30 22.6 25.5 26.5 20 26.5 C14.5 26.5 10 22.6 10 16.5 Z" fill="${fill}"/>
  <path d="M10 9.5 H6.2 C4 9.5 2.8 11.4 2.8 13.4 C2.8 17 5.6 20 9.4 20.4" fill="none" stroke="${fill}" stroke-width="${stroke}" stroke-linecap="round"/>
  <path d="M30 9.5 H33.8 C36 9.5 37.2 11.4 37.2 13.4 C37.2 17 34.4 20 30.6 20.4" fill="none" stroke="${fill}" stroke-width="${stroke}" stroke-linecap="round"/>
  <path d="M18.2 26.5 H21.8 V31 H18.2 Z" fill="${fill}"/>
  <path d="M12.4 31 H27.6 V34.8 H12.4 Z" fill="${fill}" />
</g>`;
}

/**
 * Award badge pinned over a photo: a maroon pill with a gold trophy and the award name,
 * plus a stem down to the person it belongs to. Drawn bottom-up from the anchor so a row
 * of badges can be stacked without the labels drifting away from their subject.
 */
function badge(label, { cx, bottom, w, h, stemTo, size, name, radius = 999 }) {
  const x = cx - w / 2;
  const y = bottom - h;
  const tR = h * (name ? 0.26 : 0.34);
  const parts = [];

  // The anchor sits above the badge, so the stem runs up from its top edge.
  if (stemTo < y - 6) {
    parts.push(
      `<line x1="${cx}" y1="${y}" x2="${cx}" y2="${stemTo}" stroke="${COLORS.white}"
        stroke-opacity="0.85" stroke-width="3" stroke-linecap="round"/>`,
      `<circle cx="${cx}" cy="${stemTo}" r="6" fill="${COLORS.gold}" stroke="${COLORS.white}" stroke-width="2"/>`,
    );
  }

  parts.push(
    `<rect x="${x}" y="${y + 3}" width="${w}" height="${h}" rx="${radius}" fill="#0b1f2b" opacity="0.28"/>`,
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${COLORS.maroon}"/>`,
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="none"
       stroke="${COLORS.gold}" stroke-opacity="0.85" stroke-width="2"/>`,
  );

  const iconCx = x + h * (name ? 0.42 : 0.56);
  const textX = iconCx + tR + h * 0.22;
  parts.push(trophy({ cx: iconCx, cy: y + h / 2, size: tR * 2, fill: COLORS.gold }));

  if (name) {
    // Two lines: the award, then who won it — so the badge stands alone without a legend.
    parts.push(
      text(label, {
        x: textX, y: y + h * 0.44, size: size * 0.86, weight: 800, fill: COLORS.gold, spacing: 0.5,
      }),
      text(name, { x: textX, y: y + h * 0.79, size, weight: 700, fill: COLORS.white }),
    );
  } else {
    parts.push(
      text(label, { x: textX, y: y + h / 2 + size * 0.35, size, weight: 800, fill: COLORS.white, spacing: 0.4 }),
    );
  }
  return parts.join("\n");
}

/** Numbered pin for marking a person in a group photo. Optional — off unless configured. */
function pin(number, { cx, cy, r, fill = COLORS.maroon }) {
  return `<circle cx="${cx}" cy="${cy}" r="${r + 3}" fill="${COLORS.white}" opacity="0.92"/>
<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>
${text(number, { x: cx, y: cy + r * 0.36, size: r * 1.15, weight: 800, anchor: "middle" })}`;
}

/** Gradient scrim so overlaid text stays readable on any photo. */
function scrim({ x, y, w, h, id, from = "#000000" }) {
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0%" stop-color="${from}" stop-opacity="0"/>
  <stop offset="100%" stop-color="${from}" stop-opacity="0.72"/>
</linearGradient></defs>
<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id})"/>`;
}

function document(w, h, body) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
     width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
${body}
</svg>`;
}

module.exports = {
  esc, dataUri, backdrop, photo, photoCropped, placement, image, text, card, rule, trophy,
  badge, pin, scrim, document,
};
