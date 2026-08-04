/**
 * Real text metrics, so ribbons fit their labels and headlines break where they should.
 *
 * Estimating character widths is what makes generated graphics look generated: labels
 * either overflow their badge or float in a too-wide one. ImageMagick can measure the
 * exact string, so we ask it and cache the answer.
 */
const { execFileSync } = require("child_process");

const cache = new Map();

function measure(text, font, size) {
  const key = `${font}|${size}|${text}`;
  if (cache.has(key)) return cache.get(key);

  let result;
  try {
    const out = execFileSync(
      "magick",
      ["-font", font, "-pointsize", String(size), `label:${text}`, "-format", "%wx%h", "info:"],
      { encoding: "utf8" },
    );
    const [w, h] = out.trim().split("x").map(Number);
    result = { w, h };
  } catch {
    // A missing font is not worth failing the whole render over — fall back to an
    // Arial-Bold-ish advance width so the layout stays sane.
    result = { w: Math.round(text.length * size * 0.58), h: Math.round(size * 1.2) };
  }

  cache.set(key, result);
  return result;
}

/** Greedy word wrap against a real pixel width. Long single words are left to overflow. */
function wrap(text, font, size, maxWidth) {
  const words = String(text).split(/\s+/).filter(Boolean);
  if (!words.length) return [];

  const lines = [];
  let line = words[0];

  for (const word of words.slice(1)) {
    const candidate = `${line} ${word}`;
    if (measure(candidate, font, size).w <= maxWidth) {
      line = candidate;
    } else {
      lines.push(line);
      line = word;
    }
  }
  lines.push(line);
  return lines;
}

/** Widest rendered line in a set — used to size cards and ribbons. */
function widest(lines, font, size) {
  return lines.reduce((max, line) => Math.max(max, measure(line, font, size).w), 0);
}

/**
 * Shrink until it fits. Returns the largest size in [min, size] whose wrap fits
 * maxLines, so a long club night title degrades gracefully instead of overflowing.
 */
function fitLines(text, font, size, maxWidth, maxLines, min = 18) {
  for (let s = size; s >= min; s -= 1) {
    const lines = wrap(text, font, s, maxWidth);
    if (lines.length <= maxLines) return { size: s, lines };
  }
  return { size: min, lines: wrap(text, font, min, maxWidth) };
}

module.exports = { measure, wrap, widest, fitLines };
