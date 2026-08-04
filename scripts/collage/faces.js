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

module.exports = { detect, cachePath };
