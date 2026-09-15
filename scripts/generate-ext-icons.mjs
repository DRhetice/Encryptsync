// Génère les icônes de l'extension à partir de icon-512.png du PWA
// Usage: node scripts/generate-ext-icons.mjs

import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';

const SIZES = [16, 48, 128];
const OUT_DIR = join(import.meta.dirname, '..', 'extension', 'icons');

mkdirSync(OUT_DIR, { recursive: true });

// Pour une vraie génération, utiliser sharp ou @resvg/resvg-wasm
// Ici, on crée un SVG simple utilisable comme placeholder
for (const size of SIZES) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${size * 0.2}" fill="#0a0c10"/>
  <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#00f2ff" font-family="sans-serif" font-weight="bold" font-size="${size * 0.45}">CS</text>
</svg>`;
  writeFileSync(join(OUT_DIR, `icon-${size}.svg`), svg);
  console.log(`✅ icon-${size}.svg`);
}

console.log('\n⚠️  Convertissez les SVGs en PNGs pour une utilisation réelle :');
console.log('   https://convertio.co/svg-png/');
