import sharp from 'sharp';
import { writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PUBLIC = join(__dirname, '..', 'public');

// SVG logo CRYPTOSYNC — fond sombre, "CS" cyan
function makeSvg(size) {
  const fontSize = Math.round(size * 0.32);
  const subSize = Math.round(size * 0.12);
  const radius = Math.round(size * 0.18);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#05070A"/>
      <stop offset="100%" style="stop-color:#111417"/>
    </linearGradient>
    <linearGradient id="glow" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#00f2ff;stop-opacity:0.15"/>
      <stop offset="100%" style="stop-color:#44f6a3;stop-opacity:0.08"/>
    </linearGradient>
  </defs>
  <!-- Fond -->
  <rect width="${size}" height="${size}" rx="${radius}" fill="url(#bg)"/>
  <!-- Cercle glow -->
  <circle cx="${size/2}" cy="${size*0.45}" r="${size*0.38}" fill="url(#glow)"/>
  <!-- Bord cyan subtil -->
  <rect width="${size}" height="${size}" rx="${radius}" fill="none" stroke="#00f2ff" stroke-width="${Math.max(1, size*0.015)}" stroke-opacity="0.3"/>
  <!-- Icône terminal -->
  <text x="${size/2}" y="${size*0.48}" font-family="monospace" font-size="${fontSize}" font-weight="700"
        fill="#00f2ff" text-anchor="middle" dominant-baseline="middle" letter-spacing="-1">CS</text>
  <!-- Sous-texte -->
  <text x="${size/2}" y="${size*0.72}" font-family="monospace" font-size="${subSize}" font-weight="400"
        fill="#00f2ff" fill-opacity="0.5" text-anchor="middle" dominant-baseline="middle" letter-spacing="3">SYNC</text>
</svg>`;
}

const SIZES = [72, 96, 128, 144, 152, 192, 384, 512];

async function generate() {
  console.log('Generating PWA icons...');
  for (const size of SIZES) {
    const svg = Buffer.from(makeSvg(size));
    await sharp(svg)
      .resize(size, size)
      .png({ compressionLevel: 9 })
      .toFile(join(PUBLIC, `icon-${size}x${size}.png`));
    console.log(`  ✓ icon-${size}x${size}.png`);
  }

  // Apple touch icon 180x180
  const svg180 = Buffer.from(makeSvg(180));
  await sharp(svg180).resize(180, 180).png().toFile(join(PUBLIC, 'apple-touch-icon.png'));
  console.log('  ✓ apple-touch-icon.png (180x180)');

  // Favicon 32x32
  const svg32 = Buffer.from(makeSvg(32));
  await sharp(svg32).resize(32, 32).png().toFile(join(PUBLIC, 'favicon-32x32.png'));
  console.log('  ✓ favicon-32x32.png');

  // Splash screen placeholder (simple dark bg)
  const splash = `<svg xmlns="http://www.w3.org/2000/svg" width="2048" height="2732" viewBox="0 0 2048 2732">
    <rect width="2048" height="2732" fill="#05070A"/>
    <text x="1024" y="1366" font-family="monospace" font-size="120" font-weight="700"
          fill="#00f2ff" text-anchor="middle" dominant-baseline="middle" letter-spacing="-4">CRYPTOSYNC</text>
  </svg>`;
  await sharp(Buffer.from(splash)).resize(2048, 2732).png({ compressionLevel: 9 }).toFile(join(PUBLIC, 'splash.png'));
  console.log('  ✓ splash.png (2048x2732)');

  console.log('\nAll icons generated!');
}

generate().catch(console.error);
