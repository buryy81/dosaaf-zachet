import fs from 'node:fs/promises';

const OUT_DIR = 'src/assets/fonts';
const CSS_OUT = 'src/styles/fonts.css';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
const URL = 'https://fonts.googleapis.com/css2?family=Golos+Text:wght@400;500;700;900&display=swap';

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  await fs.mkdir('src/styles', { recursive: true });
  const res = await fetch(URL, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`Google Fonts: ${res.status}`);
  let css = await res.text();

  const urls = [...new Set(css.match(/https:\/\/[^)]+\.woff2/g) ?? [])];
  let n = 0;
  let total = 0;
  for (const url of urls) {
    const r = await fetch(url, { headers: { 'User-Agent': UA } });
    if (!r.ok) throw new Error(`font ${url}: ${r.status}`);
    const buf = Buffer.from(await r.arrayBuffer());
    const name = `golos-${n++}.woff2`;
    await fs.writeFile(`${OUT_DIR}/${name}`, buf);
    total += buf.length;
    css = css.split(url).join(`../assets/fonts/${name}`);
  }

  await fs.writeFile(CSS_OUT, `/* Golos Text, OFL. Сгенерировано scripts/fetch-fonts.mjs */\n${css}`, 'utf8');
  console.log(`fonts: ${urls.length} files, ${(total / 1024).toFixed(0)} KB`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
