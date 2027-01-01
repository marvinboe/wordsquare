// Generates PWA icons from an inline SVG (4x4 cream grid on the board's
// dark background) using sharp. Run: node scripts/make-icons.mjs
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const outDir = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'icons');
await mkdir(outDir, { recursive: true });

const SIZE = 512;
const BG = '#20262e';
const FACE = '#f6efdd';

// 4x4 grid of rounded cream squares, centered on a dark background.
function svg(scale) {
  const cell = 70;
  const gap = 12;
  const span = 4 * cell + 3 * gap; // 316
  const start = (SIZE - span) / 2;
  let rects = '';
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const x = start + c * (cell + gap);
      const y = start + r * (cell + gap);
      rects += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="10" fill="${FACE}"/>`;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}">
  <rect width="${SIZE}" height="${SIZE}" fill="${BG}"/>
  <g transform="translate(256 256) scale(${scale}) translate(-256 -256)">${rects}</g>
</svg>`;
}

const targets = [
  { file: 'icon-192.png', size: 192, scale: 1 },
  { file: 'icon-512.png', size: 512, scale: 1 },
  // Maskable: content shrunk into the inner ~80% safe zone (any shape the
  // launcher crops to stays inside).
  { file: 'maskable-icon-512.png', size: 512, scale: 0.78 },
  { file: 'apple-touch-icon.png', size: 180, scale: 1 },
];

for (const { file, size, scale } of targets) {
  await sharp(Buffer.from(svg(scale))).resize(size, size).png().toFile(`${outDir}/${file}`);
  console.log(`wrote public/icons/${file} (${size}x${size})`);
}