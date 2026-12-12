import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';

const API = 'https://mlbbdex.com/api/v1';
const ROOT = resolve('data');
const USER_AGENT = 'DKN-MLBB-Counter-Lab/1.0 (+GitHub Actions data snapshot)';
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function fetchJson(path, attempts = 3) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const response = await fetch(API + path, {
        headers: { Accept: 'application/json', 'User-Agent': USER_AGENT },
        signal: AbortSignal.timeout(25000)
      });
      if (!response.ok) throw new Error(`HTTP ${response.status} for ${path}`);
      return await response.json();
    } catch (error) {
      lastError = error;
      if (attempt < attempts) await sleep(attempt * 1200);
    }
  }
  throw lastError;
}

async function save(relativePath, value) {
  const target = join(ROOT, relativePath);
  await mkdir(resolve(target, '..'), { recursive: true });
  await writeFile(target, JSON.stringify(value), 'utf8');
}

async function pool(items, concurrency, worker) {
  let cursor = 0;
  const workers = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (cursor < items.length) {
      const item = items[cursor++];
      await worker(item);
    }
  });
  await Promise.all(workers);
}

await mkdir(ROOT, { recursive: true });
console.log('MLBBDex temel veri kümeleri indiriliyor…');
const [heroes, items, patches, rankings] = await Promise.all([
  fetchJson('/heroes'),
  fetchJson('/items?locale=en'),
  fetchJson('/patches'),
  fetchJson('/rankings')
]);

const heroList = Array.isArray(heroes?.data) ? heroes.data : Array.isArray(heroes) ? heroes : [];
if (!heroList.length) throw new Error('Kahraman listesi boş geldi; eski yayın korunması için dağıtım durduruldu.');

await Promise.all([
  save('heroes.json', heroes),
  save('items.json', items),
  save('patches.json', patches),
  save('rankings.json', rankings)
]);
console.log(`Temel veriler kaydedildi: ${heroList.length} kahraman.`);

let heroDetails = 0, builds = 0, counters = 0, detailFailures = 0;
await pool(heroList, 6, async hero => {
  const id = String(hero.slug || hero.id || '');
  if (!id) return;
  const key = encodeURIComponent(id);
  const requests = [
    ['heroes', 'detail', () => fetchJson('/heroes/' + key)],
    ['heroes', 'builds', () => fetchJson('/heroes/' + key + '/builds')],
    ['heroes', 'counters', () => fetchJson('/heroes/' + key + '/counters')]
  ];
  for (const [folder, kind, request] of requests) {
    try {
      const payload = await request();
      await save(`${folder}/${key}/${kind}.json`, payload);
      if (kind === 'detail') heroDetails++;
      if (kind === 'builds') builds++;
      if (kind === 'counters') counters++;
    } catch (error) {
      detailFailures++;
      console.warn(`Atlandı: ${id} / ${kind}: ${error.message}`);
    }
  }
});

const patchList = Array.isArray(patches?.data) ? patches.data : Array.isArray(patches) ? patches : [];
let patchDetails = 0;
await pool(patchList.slice(0, 40), 4, async patch => {
  const version = String(patch.version || patch.patch || patch.id || '');
  if (!version) return;
  try {
    const payload = await fetchJson('/patches/' + encodeURIComponent(version) + '?locale=en');
    await save(`patches/${encodeURIComponent(version)}.json`, payload);
    patchDetails++;
  } catch (error) {
    detailFailures++;
    console.warn(`Yama ayrıntısı atlandı: ${version}: ${error.message}`);
  }
});

await save('manifest.json', {
  source: 'MLBBDex Public API',
  generatedAt: new Date().toISOString(),
  heroes: heroList.length,
  heroDetails,
  builds,
  counters,
  patchDetails,
  patchListCached: Math.min(40, patchList.length),
  detailFailures
});
console.log(JSON.stringify({ heroes: heroList.length, heroDetails, builds, counters, patchDetails, detailFailures }, null, 2));
