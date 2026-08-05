/**
 * Face detection for the collage, so the config can name people instead of carrying
 * measured coordinates.
 *
 * Vision lives behind a compiled Swift binary: `swift file.swift` recompiles on every
 * call (~30s), the binary answers in half a second. The build is cached in .bin/ and
 * redone only when the source is newer.
 *
 * The result is cached in a sidecar beside the image, keyed by the image's content hash —
 * replacing or rotating a photo invalidates it automatically, which is the failure mode
 * that would otherwise leave a badge sitting on the wrong person.
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { execFileSync } = require("child_process");

const SRC = path.join(__dirname, "faces.swift");
const BIN = path.join(__dirname, ".bin", "faces");

function cachePath(file) {
  return `${file}.faces.json`;
}

function hash(file) {
  return crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

/** Build on demand. Returns the binary path, or null when this machine cannot compile. */
function binary() {
  try {
    const srcTime = fs.statSync(SRC).mtimeMs;
    if (fs.existsSync(BIN) && fs.statSync(BIN).mtimeMs >= srcTime) return BIN;
  } catch {
    return null;
  }

  try {
    fs.mkdirSync(path.dirname(BIN), { recursive: true });
    execFileSync("swiftc", ["-O", SRC, "-o", BIN], { stdio: ["ignore", "pipe", "pipe"] });
    return BIN;
  } catch {
    // No Swift toolchain, or Vision unavailable. The caller keeps the old behaviour.
    return null;
  }
}

/**
 * Face rectangles for an image, in percent of the source with the origin top left,
 * sorted left to right. Returns null when detection is unavailable — never throws,
 * because a missing toolchain must not take a render down.
 */
function detect(file) {
  if (!fs.existsSync(file)) return null;

  let digest;
  try {
    digest = hash(file);
  } catch {
    return null;
  }

  const sidecar = cachePath(file);
  if (fs.existsSync(sidecar)) {
    try {
      const cached = JSON.parse(fs.readFileSync(sidecar, "utf8"));
      if (cached.hash === digest) return { w: cached.w, h: cached.h, faces: cached.faces };
    } catch {
      // A corrupt sidecar is not worth failing over; measure again and overwrite it.
    }
  }

  const bin = binary();
  if (!bin) return null;

  let result;
  try {
    result = JSON.parse(execFileSync(bin, [file], { encoding: "utf8" }));
  } catch {
    return null;
  }

  try {
    fs.writeFileSync(sidecar, JSON.stringify({ hash: digest, ...result }, null, 2), "utf8");
  } catch {
    // A read-only folder still allows rendering, just without the cache.
  }
  return result;
}

// Proportions of a face box, used to grow the hull into a region worth keeping.
// A standing person is roughly eight face-heights tall, so the body reaches well below
// the chins; the sides only need enough not to shave a shoulder.
const HEAD_ROOM = 0.9;   // face heights above the topmost face
const BODY_DROP = 5.5;   // face heights below the lowest chin
const SIDE_ROOM = 0.6;   // face widths outward

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/**
 * The area of the source worth keeping: the hull of all faces, grown into head room and
 * bodies. It stands in for a hand-set `crop`, and like one it is a floor rather than a
 * frame — expandToAspect() grows it outward to whatever shape the tile needs.
 */
function protectedRegion(faces) {
  if (!faces || !faces.length) return null;

  const left = Math.min(...faces.map((f) => f.x));
  const right = Math.max(...faces.map((f) => f.x + f.w));
  const top = Math.min(...faces.map((f) => f.y));
  const bottom = Math.max(...faces.map((f) => f.y + f.h));
  const faceH = faces.reduce((s, f) => s + f.h, 0) / faces.length;
  const faceW = faces.reduce((s, f) => s + f.w, 0) / faces.length;

  const x0 = clamp(left - faceW * SIDE_ROOM, 0, 100);
  const y0 = clamp(top - faceH * HEAD_ROOM, 0, 100);
  const x1 = clamp(right + faceW * SIDE_ROOM, 0, 100);
  const y1 = clamp(bottom + faceH * BODY_DROP, 0, 100);

  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

/** Face centres, in the order detected — left to right, matching the author's list. */
function anchors(faces) {
  return (faces || []).map((f) => ({ x: f.x + f.w / 2, y: f.y + f.h / 2 }));
}

module.exports = { detect, cachePath, protectedRegion, anchors };
