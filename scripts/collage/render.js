/**
 * Rasterise the SVG. rsvg-convert is the fast path; Inkscape is the fallback because it
 * ships its own text stack and rescues the odd font librsvg cannot resolve.
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");

const INKSCAPE = "/Applications/Inkscape.app/Contents/MacOS/inkscape";

function run(cmd, args) {
  return execFileSync(cmd, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
}

function has(cmd) {
  try {
    run("command", ["-v", cmd]);
    return true;
  } catch {
    try {
      run(cmd, ["--version"]);
      return true;
    } catch {
      return false;
    }
  }
}

function toPng(svg, width, height) {
  const tmp = path.join(os.tmpdir(), `collage-${process.pid}-${width}x${height}`);
  const svgFile = `${tmp}.svg`;
  const pngFile = `${tmp}.png`;
  fs.writeFileSync(svgFile, svg, "utf8");

  try {
    run("rsvg-convert", ["-w", String(width), "-h", String(height), "-o", pngFile, svgFile]);
  } catch (err) {
    if (!fs.existsSync(INKSCAPE)) {
      throw new Error(`rsvg-convert failed and Inkscape is not installed:\n${err.stderr || err.message}`);
    }
    run(INKSCAPE, [svgFile, "--export-type=png", `--export-width=${width}`, `--export-filename=${pngFile}`]);
  }

  return { pngFile, svgFile };
}

/** PNG → JPEG at the channel's quality, stripped of metadata and pinned to sRGB. */
function encode(pngFile, out, quality) {
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const args = [pngFile, "-colorspace", "sRGB", "-strip"];
  if (/\.jpe?g$/i.test(out)) args.push("-quality", String(quality), "-sampling-factor", "4:2:0");
  args.push(out);
  run("magick", args);
}

function write(svg, { out, width, height, quality, keepSvg }) {
  const { pngFile, svgFile } = toPng(svg, width, height);
  encode(pngFile, out, quality);

  if (keepSvg) fs.copyFileSync(svgFile, out.replace(/\.[^.]+$/, ".svg"));
  fs.unlinkSync(pngFile);
  fs.unlinkSync(svgFile);

  const bytes = fs.statSync(out).size;
  return { out, bytes };
}

module.exports = { write, has };
