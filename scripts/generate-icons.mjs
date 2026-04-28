/**
 * Generate build icons from SVG source.
 * Usage: node scripts/generate-icons.mjs
 *
 * Creates:
 *   build/icon-16.png ... icon-512.png
 *   build/icon.ico  (multi-size ICO for Windows)
 *   public/tray-icon.png
 */
import sharp from "sharp";
import { writeFileSync, mkdirSync, existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = join(__dirname, "..");
const buildDir = join(projectRoot, "build");
const svgPath = join(buildDir, "icon.svg");

if (!existsSync(svgPath)) {
  console.error("SVG source not found:", svgPath);
  process.exit(1);
}

mkdirSync(buildDir, { recursive: true });
mkdirSync(join(projectRoot, "public"), { recursive: true });

// ─── PNG generation ──────────────────────────────────────────────
const pngSizes = [16, 32, 48, 64, 128, 256, 512];
const pngBuffers = [];

for (const size of pngSizes) {
  const buf = await sharp(svgPath).resize(size, size).png().toBuffer();
  writeFileSync(join(buildDir, `icon-${size}.png`), buf);
  pngBuffers.push({ size, buf });
  console.log(`  ✓ icon-${size}.png`);
}

// ─── Tray icon ───────────────────────────────────────────────────
const trayBuf = await sharp(svgPath).resize(32, 32).png().toBuffer();
writeFileSync(join(projectRoot, "public", "tray-icon.png"), trayBuf);
console.log("  ✓ public/tray-icon.png");

// ─── ICO file (multi-size) ───────────────────────────────────────
// ICO file format: 6-byte header + 16-byte entries + image data
// We include 16, 32, 48, 256 for a good size range

const icoSizes = [16, 32, 48, 256];
const icoEntries = [];
const imageData = [];

for (const { size, buf } of pngBuffers) {
  if (!icoSizes.includes(size)) continue;

  const iconDirEntry = {
    width: size === 256 ? 0 : size, // 0 means 256
    height: size === 256 ? 0 : size,
    colorCount: 0,
    reserved: 0,
    planes: 1,
    bitCount: 32,
    bytesInRes: buf.length,
    imageOffset: 0, // will be calculated
  };
  icoEntries.push(iconDirEntry);
  imageData.push(buf);
}

// Calculate header + entries size
const headerSize = 6;
const entrySize = 16;
const entriesStart = headerSize;
const dataStart = entriesStart + icoEntries.length * entrySize;

let offset = dataStart;
for (const entry of icoEntries) {
  entry.imageOffset = offset;
  offset += entry.bytesInRes;
}

// Build ICO buffer
const icoBuffer = Buffer.alloc(offset);

// Header
icoBuffer.writeUInt16LE(0, 0); // reserved
icoBuffer.writeUInt16LE(1, 2); // type: 1 = ICO
icoBuffer.writeUInt16LE(icoEntries.length, 4); // count

// Entries
for (let i = 0; i < icoEntries.length; i++) {
  const entry = icoEntries[i];
  const base = entriesStart + i * entrySize;
  icoBuffer.writeUInt8(entry.width, base);
  icoBuffer.writeUInt8(entry.height, base + 1);
  icoBuffer.writeUInt8(entry.colorCount, base + 2);
  icoBuffer.writeUInt8(entry.reserved, base + 3);
  icoBuffer.writeUInt16LE(entry.planes, base + 4);
  icoBuffer.writeUInt16LE(entry.bitCount, base + 6);
  icoBuffer.writeUInt32LE(entry.bytesInRes, base + 8);
  icoBuffer.writeUInt32LE(entry.imageOffset, base + 12);
}

// Image data
for (let i = 0; i < imageData.length; i++) {
  imageData[i].copy(icoBuffer, icoEntries[i].imageOffset);
}

writeFileSync(join(buildDir, "icon.ico"), icoBuffer);
console.log("  ✓ icon.ico");

console.log("\n✅ All icons generated successfully!");
