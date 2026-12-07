/**
 * Social share cards (Open Graph / Twitter), one per page, 1200x630 JPEG.
 *
 *   node scripts/build-og.js
 *
 * Each card is the page's own hero photo with a grape gradient, the logo on a
 * white pill and the page name, so a link shared on WhatsApp, Facebook,
 * LinkedIn or X shows the right page instead of a bare logo. Pages and photos
 * come from app/_data/pages.json; output goes to public/Assets/og/<key>.jpg.
 */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = path.join(__dirname, '..');
const MEDIA = path.join(ROOT, 'public', 'Assets', 'media');
const OUT = path.join(ROOT, 'public', 'Assets', 'og');
const LOGO = path.join(ROOT, 'public', 'Assets', 'dreamasia-logo.png');
const { pages } = require('../app/_data/pages.json');

const W = 1200;
const H = 630;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Break a line of text into rows of at most `max` characters. */
function wrap(text, max) {
  const rows = [];
  let row = '';
  for (const word of text.split(' ')) {
    if ((row + ' ' + word).trim().length > max && row) {
      rows.push(row);
      row = word;
    } else row = (row + ' ' + word).trim();
  }
  if (row) rows.push(row);
  return rows;
}

function overlay(page) {
  const title = wrap(page.card, 20);
  const sub = wrap(page.cardSub, 44);
  const titleSize = title.length > 1 ? 64 : 76;
  const titleTop = 380 - (title.length - 1) * titleSize;
  const titleRows = title
    .map((t, i) => `<text x="64" y="${titleTop + i * (titleSize + 4)}" font-size="${titleSize}" font-weight="900" fill="#fff">${esc(t)}</text>`)
    .join('');
  const subTop = titleTop + (title.length - 1) * (titleSize + 4) + 58;
  const subRows = sub
    .map((t, i) => `<text x="64" y="${subTop + i * 38}" font-size="30" font-weight="600" fill="#fff" fill-opacity="0.92">${esc(t)}</text>`)
    .join('');
  return Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#2E0B36" stop-opacity="0.92"/>
        <stop offset="0.55" stop-color="#2E0B36" stop-opacity="0.6"/>
        <stop offset="1" stop-color="#2E0B36" stop-opacity="0.05"/>
      </linearGradient>
      <linearGradient id="b" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0.6" stop-color="#2E0B36" stop-opacity="0"/>
        <stop offset="1" stop-color="#2E0B36" stop-opacity="0.75"/>
      </linearGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#g)"/>
    <rect width="${W}" height="${H}" fill="url(#b)"/>
    <rect x="48" y="40" width="268" height="128" rx="22" fill="#fff"/>
    <g font-family="Arial Black, Segoe UI Black, Arial, sans-serif">${titleRows}</g>
    <g font-family="Segoe UI, Arial, sans-serif">${subRows}</g>
    <rect x="64" y="560" width="8" height="30" rx="2" fill="#FFB703"/>
    <text x="86" y="585" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="700" fill="#FFB703">dreamasiaworld.com</text>
    <text x="330" y="585" font-family="Segoe UI, Arial, sans-serif" font-size="24" fill="#fff" fill-opacity="0.85">Tarabodi, Nagpur</text>
  </svg>`);
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const logo = await sharp(LOGO).resize({ width: 240, height: 108, fit: 'inside' }).png().toBuffer();
  for (const page of pages) {
    const photo = path.join(MEDIA, `${page.photo}.webp`);
    if (!fs.existsSync(photo)) {
      console.warn('missing photo', page.photo);
      continue;
    }
    const out = path.join(OUT, `${page.key}.jpg`);
    await sharp(photo)
      .resize(W, H, { fit: 'cover', position: 'attention' })
      .composite([
        { input: overlay(page), top: 0, left: 0 },
        { input: logo, top: 50, left: 62 },
      ])
      .jpeg({ quality: 82, mozjpeg: true })
      .toFile(out);
    console.log(`og     ${page.key.padEnd(11)} ${Math.round(fs.statSync(out).size / 1024)} KB`);
  }
})();
