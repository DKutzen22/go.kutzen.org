import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import QRCode from 'qrcode';

const BASE_URL = 'https://go.kutzen.org';
const LINKS_PATH = path.resolve(process.cwd(), 'links.json');
const OUT_DIR = path.resolve(process.cwd(), 'qr');

const links = JSON.parse(readFileSync(LINKS_PATH, 'utf8'));
mkdirSync(OUT_DIR, { recursive: true });

const entries = [
  ['index', `${BASE_URL}/`],
  ...Object.keys(links).map((slug) => [slug, `${BASE_URL}/${slug}`]),
];

for (const [name, shortUrl] of entries) {
  const svg = await QRCode.toString(shortUrl, {
    type: 'svg',
    errorCorrectionLevel: 'M',
    margin: 2,
    width: 320,
    color: { dark: '#222222', light: '#ffffff' },
  });
  writeFileSync(path.join(OUT_DIR, `${name}.svg`), svg, 'utf8');

  await QRCode.toFile(path.join(OUT_DIR, `${name}.png`), shortUrl, {
    errorCorrectionLevel: 'M',
    margin: 2,
    width: 640,
    color: { dark: '#222222', light: '#ffffff' },
  });
}

console.log(`Generated ${entries.length} SVG + PNG QR codes in ${OUT_DIR}/`);
