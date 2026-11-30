// Draws the app icon (barbell: big plates inside, smaller plates outside) and writes every size
// the web app and Android app use. Run: node scripts/make-icons.js
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');
const root = path.join(__dirname, '..');
const res = p => path.join(root, 'android/app/src/main/res', p);

const BG_A = '#34d058', BG_B = '#047a4c';      // vibrant green gradient
const BAR = '#ffffff', BIG = '#0d1b14', SMALL = '#ffd23f';

// The barbell on a 512 grid, scaled about the centre by `k`.
function barbell(k) {
  return `<g transform="translate(256 256) scale(${k}) translate(-256 -256)">
    <rect x="44" y="243" width="424" height="26" rx="13" fill="${BAR}"/>
    <rect x="78" y="220" width="16" height="72" rx="6" fill="${BAR}"/>
    <rect x="418" y="220" width="16" height="72" rx="6" fill="${BAR}"/>
    <rect x="100" y="178" width="36" height="156" rx="12" fill="${SMALL}"/>
    <rect x="376" y="178" width="36" height="156" rx="12" fill="${SMALL}"/>
    <rect x="146" y="132" width="44" height="248" rx="15" fill="${BIG}"/>
    <rect x="322" y="132" width="44" height="248" rx="15" fill="${BIG}"/>
    <rect x="153" y="146" width="8" height="220" rx="4" fill="#ffffff" opacity=".14"/>
    <rect x="329" y="146" width="8" height="220" rx="4" fill="#ffffff" opacity=".14"/>
  </g>`;
}
// shape: 'full' (square, full bleed), 'rounded', 'circle'
function svg(k, shape) {
  const clip = shape === 'circle' ? '<circle cx="256" cy="256" r="256"/>'
    : shape === 'rounded' ? '<rect width="512" height="512" rx="112"/>' : '<rect width="512" height="512"/>';
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${BG_A}"/><stop offset="1" stop-color="${BG_B}"/></linearGradient>
    <radialGradient id="h" cx=".3" cy=".2" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <clipPath id="c">${clip}</clipPath></defs>
    <g clip-path="url(#c)"><rect width="512" height="512" fill="url(#g)"/><rect width="512" height="512" fill="url(#h)"/>${barbell(k)}</g></svg>`);
}
const png = (k, shape, size, out, flatten) => {
  let img = sharp(svg(k, shape), { density: 72 * size / 512 * 4 }).resize(size, size);
  if (flatten) img = img.flatten({ background: BG_B });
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
  await png(.6, 'full', 512, path.join(root, 'assets/icon-foreground.png'), true);
  // Android launcher icons (legacy square + round), and the adaptive-icon foreground (108dp, full bleed)
  const dens = { ldpi: .75, mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
  for (const [d, m] of Object.entries(dens)) {
    await png(.82, 'rounded', Math.round(48 * m), res(`mipmap-${d}/ic_launcher.png`));
    await png(.74, 'circle', Math.round(48 * m), res(`mipmap-${d}/ic_launcher_round.png`));
    await png(.6, 'full', Math.round(108 * m), res(`mipmap-${d}/ic_launcher_foreground.png`), true);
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
