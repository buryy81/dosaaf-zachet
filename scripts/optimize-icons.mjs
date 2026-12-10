import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';

const SRC = 'data/Лояльность к ДОСААФ/ачивки';
const OUT = 'public/assets/icons';
const MANIFEST = 'src/data/icon-manifest.json';

const FOLDER_CATEGORY = {
  'вождение': 'driving',
  'Тир': 'shooting',
  'Парашют': 'sky',
  'Техника и спорт': 'sport',
  'Такт медицина': 'medical',
  'Кинология радио': 'cyno',
  'Соц активность': 'social',
  'Приложение': 'app',
  'Секретный': 'secret',
};

const TRANSLIT = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i',
  й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't',
  у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '',
  э: 'e', ю: 'yu', я: 'ya',
};

export function slugify(name) {
  return name
    .toLowerCase()
    .replace(/[а-яё]/g, (ch) => TRANSLIT[ch] ?? '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function main() {
  await fs.rm(OUT, { recursive: true, force: true });
  await fs.mkdir(OUT, { recursive: true });
  const manifest = [];
  let total = 0;

  for (const [folder, category] of Object.entries(FOLDER_CATEGORY)) {
    const dir = path.join(SRC, folder);
    const files = (await fs.readdir(dir)).filter((f) => f.toLowerCase().endsWith('.png'));
    for (const file of files.sort()) {
      const base = file.replace(/\.png$/i, '');
      const slug = slugify(base);
      const src = path.join(dir, file);
      const meta = await sharp(src).metadata();
      for (const size of [256, 448]) {
        const out = path.join(OUT, `${slug}-${size}.webp`);
        await sharp(src)
          .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
          .webp({ quality: size === 448 ? 46 : 64 })
          .toFile(out);
        total += (await fs.stat(out)).size;
      }
      manifest.push({
        slug,
        file,
        folder,
        category,
        width: meta.width,
        height: meta.height,
      });
    }
  }

  await fs.writeFile(MANIFEST, JSON.stringify(manifest, null, 2), 'utf8');

  console.log('folder | file | slug');
  for (const m of manifest) console.log(`${m.folder} | ${m.file} | ${m.slug}`);
  console.log(`\nicons: ${manifest.length}, total webp: ${(total / 1024 / 1024).toFixed(2)} MB`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
