import sharp from 'sharp';
import fs from 'node:fs/promises';

const SRC = 'data/Лояльность к ДОСААФ/Главный экран.png';
// Эмблема в макете: красное кольцо занимает x 26..143, y 69..191, центр (84.5, 130).
const CROP = { left: 16, top: 61, width: 138, height: 138 };

async function main() {
  const cropped = await sharp(SRC).extract(CROP).resize(192, 192).png().toBuffer();
  const mask = Buffer.from(
    `<svg width="192" height="192"><circle cx="96" cy="96" r="95" fill="#fff"/></svg>`,
  );

  await fs.mkdir('public/assets', { recursive: true });
  await sharp(cropped)
    .composite([{ input: mask, blend: 'dest-in' }])
    .png({ compressionLevel: 9 })
    .toFile('public/assets/logo.png');

  await fs.mkdir('public', { recursive: true });
  await fs.writeFile(
    'public/favicon.svg',
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="7" fill="#C4161C"/>
  <path d="M16 5.5l2.35 6.62 7.03.2-5.6 4.25 2.02 6.74L16 19.2l-5.8 4.11 2.02-6.74-5.6-4.25 7.03-.2z" fill="#fff"/>
</svg>
`,
    'utf8',
  );

  console.log('logo + favicon ready');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
