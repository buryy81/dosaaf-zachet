import fs from 'node:fs/promises';

const TXT = 'data/_extracted/Список 105 ачивок.txt';
const MANIFEST = 'src/data/icon-manifest.json';
const OUT = 'src/data/achievements.ts';

const SECTION_CATEGORY = {
  'Автошкола и вождение': 'driving',
  'Стрельба и тир': 'shooting',
  'Небо и парашюты': 'sky',
  'Техника, спорт и экстрим': 'sport',
  'Выживание и тактическая медицина': 'medical',
  'Кинология, радиоспорт и моделизм': 'cyno',
  'Социальная активность и комьюнити': 'social',
  'Приложение, регулярность и тайминг': 'app',
  'Секретные ачивки и пасхалки': 'secret',
};

// Ручные соответствия там, где имя файла иконки отличается от названия достижения.
const ICON_OVERRIDES = {
  'Король параллельной парковки': 'Король паралельной',
  'Заглох, но не сдался': 'Заглох но не',
  'Хруст? Нет, профи!': 'Хруст',
  'Мамкин страйкболист': 'мамкин стракболист',
  'Серебряная пуля': 'серебрянная пуля',
  'Жгут наложил': 'Жгут налодил',
  'Разведчик': 'разведтчик',
  'Вербовщик': 'Вырбовщик',
  'С днем рождения': 'с др',
  'Ранний подъем': 'рота подъем',
  'Женщина за рулем': 'Женщина - богиня',
  'Стойкий оловянный солдат': 'стройкий оловянный солдат',
  'На одной волне': 'На 1 волне',
  'Охотник на лис': 'Охота на лис',
  'Собрал всех покемонов': 'Собрал всех',
  'Спортсмен, комсомолец': 'Спортсмен и комсомолец',
  'Беар Гриллс': 'Беар грилз',
  'Небесный тихоход': 'небесный тихоход',
  'Шеф, два счетчика': 'Шеф два счетчика',
  'Пятница-развратница': 'пятница-развратница',
  'Человек-птица': 'Человек птица',
  'Икар, но с запаской': 'Икар но с запаской',
  'Форсаж': 'Форсаж ДОСААФ дрифт',
  'Поул-позишн': 'Поул позишн',
  'Капитан Джек Воробей': 'Капитан джек воробей',
  'От винта': 'от винта',
  'Мухтар': 'Мухтар ко мне',
  'Азбука Морзе': 'Азбука морзе',
  'Критик': 'Секретное достижение',
  'Звезда ТикТока': 'Звезда Тик-ток',
  'Двухколесный монстр': 'Двуколесный монстр',
};

const ICON_BY_SLUG = {
  'Мастер перезарядки':
    'novaya-kvadratnaya-emblema-dostizheniya-dlya-avtoshkolno-sportivnoy-serii-izobrazhenie-1-tolko',
};

const ID_OVERRIDES = {
  'Мастер перезарядки': 'master-perezaryadki',
};

function norm(s) {
  return s
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[^a-zа-я0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function score(a, b) {
  if (a === b) return 1;
  if (a.length >= 6 && b.length >= 6 && (a.startsWith(b) || b.startsWith(a))) return 0.92;
  const A = new Set(a.split(' '));
  const B = new Set(b.split(' '));
  let inter = 0;
  for (const t of A) if (B.has(t)) inter++;
  return inter / Math.max(A.size, B.size);
}

function slugifyIcon(file) {
  const manifest = JSON.parse(manifestRaw);
  const m = manifest.find((x) => x.file === file);
  if (!m) return null;
  return m.slug;
}

let manifestRaw = '';

function tierFor(condition, category) {
  if (category === 'secret') return { tier: 'secret', points: 500 };
  const numbers = [...condition.matchAll(/\d+/g)].map((m) => Number(m[0]));
  const rare = numbers.some((n) => n >= 3) || /100\s?%/.test(condition);
  return rare ? { tier: 'rare', points: 250 } : { tier: 'common', points: 100 };
}

async function main() {
  manifestRaw = await fs.readFile(MANIFEST, 'utf8');
  const manifest = JSON.parse(manifestRaw);
  const text = await fs.readFile(TXT, 'utf8');

  const items = [];
  let category = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    if (SECTION_CATEGORY[line]) {
      category = SECTION_CATEGORY[line];
      continue;
    }
    const sectionName = Object.keys(SECTION_CATEGORY).find((k) => line.startsWith(k));
    if (sectionName) {
      category = SECTION_CATEGORY[sectionName];
      continue;
    }
    const m = line.match(/^«([^»]+)»\s*[–—-]\s*(.+)$/);
    if (m && category) {
      items.push({ title: m[1].trim(), condition: m[2].trim(), category });
    }
  }

  const used = new Set();
  const rows = [];
  const report = [];

  for (const item of items) {
    const pool = manifest.filter((x) => x.category === item.category && !used.has(x.slug));
    let best = null;
    let bestScore = 0;

    const overrideName = Object.keys(ICON_OVERRIDES).find((k) => item.title.includes(k));
    if (overrideName) {
      const target = ICON_OVERRIDES[overrideName];
      const found = manifest.find(
        (x) => x.file.replace(/\.png$/i, '') === target || x.file.replace(/\.png$/i, '').toLowerCase() === target.toLowerCase(),
      );
      if (found) {
        best = found;
        bestScore = 1;
      }
    }

    const slugOverride = Object.keys(ICON_BY_SLUG).find((k) => item.title.includes(k));
    if (!best && slugOverride) {
      const found = manifest.find((x) => x.slug === ICON_BY_SLUG[slugOverride]);
      if (found) {
        best = found;
        bestScore = 1;
      }
    }

    if (!best) {
      for (const icon of pool) {
        const s = score(norm(item.title), norm(icon.file.replace(/\.png$/i, '')));
        if (s > bestScore) {
          bestScore = s;
          best = icon;
        }
      }
    }

    if (!best || bestScore < 0.5) {
      report.push(`UNMATCHED  ${item.category} | ${item.title}`);
      continue;
    }
    used.add(best.slug);
    rows.push({ ...item, slug: best.slug, score: bestScore });
    if (bestScore < 0.95) report.push(`LOW ${bestScore.toFixed(2)}  ${item.title} -> ${best.file.replace(/\.png$/i, '')}`);
  }

  console.log(report.join('\n'));
  console.log(`\nachievements: ${rows.length}, icons used: ${used.size}, icons total: ${manifest.length}`);

  const byCat = {};
  for (const r of rows) byCat[r.category] = (byCat[r.category] ?? 0) + 1;
  console.log('by category:', byCat);

  const ids = new Set();
  const entries = rows.map((r) => {
    let id = ID_OVERRIDES[r.title] ?? r.slug;
    if (ids.has(id)) throw new Error(`duplicate id ${id}`);
    ids.add(id);
    const { tier, points } = tierFor(r.condition, r.category);
    const condition = r.condition.replace(/\s*\.$/, '');
    const cleanCondition = condition.charAt(0).toUpperCase() + condition.slice(1);
    return { id, title: r.title, condition: cleanCondition, category: r.category, points, tier, icon: r.slug };
  });

  const body = entries
    .map(
      (e) =>
        `  { id: '${e.id}', title: ${JSON.stringify(e.title)}, condition: ${JSON.stringify(e.condition)}, category: '${e.category}', points: ${e.points}, tier: '${e.tier}', icon: '${e.icon}'${e.tier === 'secret' ? ', secret: true' : ''} },`,
    )
    .join('\n');

  const ts = `import type { Achievement } from './types';

/** 105 достижений из концепции программы лояльности. Сгенерировано scripts/build-achievements.mjs */
export const ACHIEVEMENTS: Achievement[] = [
${body}
];

export const ACHIEVEMENT_BY_ID: Record<string, Achievement> = Object.fromEntries(
  ACHIEVEMENTS.map((a) => [a.id, a]),
);

export const ACHIEVEMENTS_TOTAL = ACHIEVEMENTS.length;
`;
  await fs.writeFile(OUT, ts, 'utf8');
  console.log(`written ${OUT}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
