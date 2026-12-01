// Draws the app icon (white tile, rising bar chart in jade shades, black dumbbell on top) and writes
// every size the web app and Android app use. Run: node scripts/make-icons.js
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');
const root = path.join(__dirname, '..');
const res = p => path.join(root, 'android/app/src/main/res', p);

const BG = '#ffffff';
const JADE = ['#9be3c4', '#5fcf9f', '#00a86b', '#00865a', '#005f40'];   // light to deep jade
const INK = '#111111';

// The art on a 512 grid, scaled about the centre by `k`.
function art(k) {
  // bar chart: five bars rising left to right, sitting on a soft baseline
  const w = 56, gap = 18, x0 = 80, base = 404, hs = [118, 168, 218, 268, 318];
  const bars = hs.map((h, i) => `<rect x="${x0 + i * (w + gap)}" y="${base - h}" width="${w}" height="${h}" rx="12" fill="${JADE[i]}"/>`).join('');
  // dumbbell: heavy plates inside, smaller plates and end caps outside
  const parts = [
    [186, 242, 140, 28, 12],                         // handle
    [146, 176, 42, 160, 14], [324, 176, 42, 160, 14], // inner plates
    [112, 202, 32, 108, 12], [368, 202, 32, 108, 12], // outer plates
    [96, 238, 18, 36, 7], [398, 238, 18, 36, 7],      // end caps
  ];
  const db = fill => parts.map(([x, y, w, h, r]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`).join('');
  return `<g transform="translate(256 256) scale(${k}) translate(-256 -256)">
    <rect x="66" y="${base}" width="380" height="10" rx="5" fill="#d9efe5"/>
    ${bars}
    <g stroke="${BG}" stroke-width="16" stroke-linejoin="round">${db(BG)}</g>
    ${db(INK)}
    <rect x="152" y="186" width="7" height="140" rx="3.5" fill="#ffffff" opacity=".16"/>
    <rect x="330" y="186" width="7" height="140" rx="3.5" fill="#ffffff" opacity=".16"/>
  </g>`;
}
// shape: 'full' (square, full bleed), 'rounded', 'circle'
function svg(k, shape) {
  const clip = shape === 'circle' ? '<circle cx="256" cy="256" r="256"/>'
    : shape === 'rounded' ? '<rect width="512" height="512" rx="112"/>' : '<rect width="512" height="512"/>';
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
    <defs><clipPath id="c">${clip}</clipPath></defs>
    <g clip-path="url(#c)"><rect width="512" height="512" fill="${BG}"/>${art(k)}</g></svg>`);
}
const png = (k, shape, size, out, flatten) => {
  let img = sharp(svg(k, shape), { density: 72 * size / 512 * 4 }).resize(size, size);
  if (flatten) img = img.flatten({ background: BG });
  return img.png().toFile(out).then(() => console.log('wrote', path.relative(root, out), size));
};

(async () => {
  // web app
  await png(.9, 'full', 512, path.join(root, 'app/icons/icon-512.png'), true);
  await png(.9, 'full', 192, path.join(root, 'app/icons/icon-192.png'), true);
  await png(.86, 'full', 180, path.join(root, 'app/icons/apple-touch-icon.png'), true);
  await png(.62, 'full', 512, path.join(root, 'app/icons/icon-maskable-512.png'), true);
  // source art kept in assets/
  await png(.9, 'full', 512, path.join(root, 'assets/icon-only.png'), true);
  await png(.5, 'full', 512, path.join(root, 'assets/icon-foreground.png'), true);
  // Android launcher icons (legacy square + round), and the adaptive-icon foreground (108dp, full bleed)
  const dens = { ldpi: .75, mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
  for (const [d, m] of Object.entries(dens)) {
    await png(.82, 'rounded', Math.round(48 * m), res(`mipmap-${d}/ic_launcher.png`));
    await png(.74, 'circle', Math.round(48 * m), res(`mipmap-${d}/ic_launcher_round.png`));
    await png(.5, 'full', Math.round(108 * m), res(`mipmap-${d}/ic_launcher_foreground.png`), true);
  }
  // launch screen: icon centred on the app's dark background, same sizes as before
  const splashes = [];
  (function walk(dir) { for (const f of fs.readdirSync(dir)) { const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) walk(p); else if (f === 'splash.png') splashes.push(p); } })(res(''));
  for (const f of splashes) {
    const { width, height } = await sharp(f).metadata();
    const s = Math.round(Math.min(width, height) * .3);
    const icon = await sharp(svg(.82, 'rounded'), { density: 72 * s / 512 * 4 }).resize(s, s).png().toBuffer();
    await sharp({ create: { width, height, channels: 3, background: '#0e1411' } })
      .composite([{ input: icon, left: Math.round((width - s) / 2), top: Math.round((height - s) / 2) }]).png().toFile(f + '.tmp');
    fs.renameSync(f + '.tmp', f);
    console.log('wrote', path.relative(root, f), width + 'x' + height);
  }
})().catch(e => { console.error(e); process.exit(1); });
