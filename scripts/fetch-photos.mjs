import fs from 'node:fs/promises';
import sharp from 'sharp';
import path from 'node:path';

const OUT_DIR = 'public/assets/photos';
const OUT_TS = 'src/data/photos.ts';
const WIDTH = 1600;
const UA = 'DosaafStudentProject/1.0 (educational; contact: student@example.com)';

const PICKS = [
  { id: 'hero', title: 'Parachuting sport.jpg', alt: 'Парашютисты в небе' },
  { id: 'driving', title: 'A close-up of a manual gear shift.jpg', alt: 'Механическая коробка передач' },
  { id: 'shooting', title: '210126-A-DO858-0050 - M17 pistol training (Image 3 of 9).jpg', alt: 'Стрельба в тире' },
  { id: 'sky', title: 'Parachute landing area - panoramio.jpg', alt: 'Площадка приземления парашютистов' },
  { id: 'karting', title: 'Kart racing (256584996).jpg', alt: 'Заезд на картинге' },
  { id: 'medical', title: 'CPR training-04.jpg', alt: 'Отработка сердечно-лёгочной реанимации' },
  { id: 'cyno', title: '01 Pug Dog Agility.jpg', alt: 'Собака на полосе препятствий' },
  { id: 'airsoft', title: 'Airsoft players.jpg', alt: 'Игроки в страйкбол' },
  { id: 'airfield', title: 'Light aircraft at Meppershall Airfield - geograph.org.uk - 4619128.jpg', alt: 'Самолёт на аэродроме' },
  { id: 'coffee', title: 'Cup of coffee (Serbian cuisine, Grand kava).jpg', alt: 'Чашка кофе' },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function clean(html) {
  return String(html ?? '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

async function getInfo(title) {
  const api =
    'https://commons.wikimedia.org/w/api.php?action=query&format=json&titles=' +
    encodeURIComponent('File:' + title) +
    '&prop=imageinfo&iiprop=url|extmetadata|size&iiurlwidth=1600';
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch(api, { headers: { 'User-Agent': UA } });
    if (res.status === 429) {
      await sleep(2000 * (attempt + 1));
      continue;
    }
    if (!res.ok) throw new Error(`Commons ${res.status} for ${title}`);
    const json = await res.json();
    const page = Object.values(json?.query?.pages ?? {})[0];
    const info = page?.imageinfo?.[0];
    if (!info) throw new Error(`no imageinfo for ${title}`);
    return {
      url: (info.thumburl ?? info.url).split('?')[0],
      pageUrl: info.descriptionurl,
      license: clean(info.extmetadata?.LicenseShortName?.value) || 'Wikimedia Commons',
      author: clean(info.extmetadata?.Artist?.value) || 'Wikimedia Commons',
    };
  }
  throw new Error(`rate limited for ${title}`);
}

async function main() {
  await fs.rm(OUT_DIR, { recursive: true, force: true });
  await fs.mkdir(OUT_DIR, { recursive: true });
  const picked = [];

  for (const item of PICKS) {
    const info = await getInfo(item.title);
    let buf;
    for (let attempt = 0; attempt < 4; attempt++) {
      const res = await fetch(info.url, { headers: { 'User-Agent': UA } });
      if (res.status === 429 || res.status === 403) {
        await sleep(2000 * (attempt + 1));
        continue;
      }
      if (!res.ok) throw new Error(`photo ${item.id}: ${res.status}`);
      buf = Buffer.from(await res.arrayBuffer());
      break;
    }
    if (!buf) throw new Error(`photo ${item.id}: no data`);

    const file = `${item.id}.webp`;
    await sharp(buf)
      .resize({ width: WIDTH, withoutEnlargement: true })
      .webp({ quality: 78 })
      .toFile(path.join(OUT_DIR, file));

    picked.push({
      id: item.id,
      src: `assets/photos/${file}`,
      alt: item.alt,
      author: info.author.replace(/"/g, "'").slice(0, 120),
      license: info.license,
      sourceUrl: info.pageUrl,
    });
    console.log(`ok ${item.id} [${info.license}]`);
    await sleep(800);
  }

  const ts = `/* Сгенерировано scripts/fetch-photos.mjs. Источники — Wikimedia Commons. */
export type Photo = {
  id: string;
  src: string;
  alt: string;
  author: string;
  license: string;
  sourceUrl: string;
};

export const PHOTOS: Photo[] = ${JSON.stringify(picked, null, 2)};

export const PHOTO_BY_ID: Record<string, Photo> = Object.fromEntries(PHOTOS.map((p) => [p.id, p]));
`;
  await fs.writeFile(OUT_TS, ts, 'utf8');
  console.log(`photos: ${picked.length}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
