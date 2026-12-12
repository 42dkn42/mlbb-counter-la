import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';

const API = 'https://mlbbdex.com/api/v1';
const ROOT = resolve('data');
const USER_AGENT = 'DKN-MLBB-Counter-Lab/1.0 (+GitHub Actions data snapshot)';
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
let nextRequestAt = 0;

async function fetchJson(path, attempts = 8) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    const wait = Math.max(0, nextRequestAt - Date.now());
    if (wait) await sleep(wait);
    nextRequestAt = Date.now() + 1200;

    try {
      const response = await fetch(API + path, {
        headers: { Accept: 'application/json', 'User-Agent': USER_AGENT },
        signal: AbortSignal.timeout(30000)
      });

      if (response.status === 429) {
        const retryAfter = Number(response.headers.get('retry-after'));
        const backoff = Number.isFinite(retryAfter) && retryAfter > 0
          ? retryAfter * 1000
          : Math.min(15000 * (2 ** (attempt - 1)), 180000);
        lastError = new Error(`HTTP 429 rate limit for ${path}`);
        if (attempt < attempts) {
          console.warn(`Hız sınırı: ${path}; ${Math.ceil(backoff / 1000)} sn bekleniyor (deneme ${attempt}/${attempts}).`);
          nextRequestAt = Math.max(nextRequestAt, Date.now() + backoff);
          continue;
        }
        throw lastError;
      }

      if (!response.ok) throw new Error(`HTTP ${response.status} for ${path}`);
      return await response.json();
    } catch (error) {
      lastError = error;
      if (attempt < attempts && !String(error.message).includes('HTTP 404')) {
        const backoff = Math.min(5000 * (2 ** (attempt - 1)), 60000);
        console.warn(`Tekrar denenecek: ${path}; ${error.message}; ${Math.ceil(backoff / 1000)} sn bekleniyor.`);
        nextRequestAt = Math.max(nextRequestAt, Date.now() + backoff);
        continue;
      }
      throw lastError;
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
if (!heroList.length) throw new Error('Kahraman listesi boş geldi; dağıtım durduruldu.');

await Promise.all([
  save('heroes.json', heroes),
  save('items.json', items),
  save('patches.json', patches),
  save('rankings.json', rankings)
]);
console.log(`Temel veriler kaydedildi: ${heroList.length} kahraman.`);

let heroDetails = 0, builds = 0, counters = 0, detailFailures = 0;
const failedHeroDetails = [];
// API hız sınırına takılmamak için tek işçi ve global istek aralığı kullanılır.
await pool(heroList, 1, async hero => {
  const id = String(hero.slug || hero.id || '');
  if (!id) return;
  const key = encodeURIComponent(id);

  try {
    const payload = await fetchJson('/heroes/' + key);
    await save(`heroes/${key}/detail.json`, payload);
    heroDetails++;
  } catch (error) {
    detailFailures++;
    failedHeroDetails.push(id);
    console.error(`ZORUNLU PROFİL EKSİK: ${id}: ${error.message}`);
  }

  for (const [kind, endpoint] of [
    ['builds', '/heroes/' + key + '/builds'],
    ['counters', '/heroes/' + key + '/counters']
  ]) {
    try {
      const payload = await fetchJson(endpoint);
      await save(`heroes/${key}/${kind}.json`, payload);
      if (kind === 'builds') builds++;
      if (kind === 'counters') counters++;
    } catch (error) {
      detailFailures++;
      console.warn(`İsteğe bağlı veri atlandı: ${id} / ${kind}: ${error.message}`);
    }
  }
});

if (failedHeroDetails.length) {
  throw new Error(`Eksik kahraman profilleri var (${failedHeroDetails.length}/${heroList.length}): ${failedHeroDetails.join(', ')}. Eksik veriyle yayın yapılmayacak.`);
}

const patchList = Array.isArray(patches?.data) ? patches.data : Array.isArray(patches) ? patches : [];
let patchDetails = 0;
await pool(patchList.slice(0, 40), 1, async patch => {
  const version = String(patch.version || patch.patch || patch.id || '');
  if (!version) return;
  try {
    const payload = await fetchJson('/patches/' + encodeURIComponent(version));
    await save(`patches/${encodeURIComponent(version)}.json`, payload);
    patchDetails++;
  } catch (error) {
    detailFailures++;
    console.warn(`Yama ayrıntısı atlandı: ${version}: ${error.message}`);
  }
});

const manifest = {
  source: 'MLBBDex Public API',
  generatedAt: new Date().toISOString(),
  heroes: heroList.length,
  heroDetails,
  builds,
  counters,
  patchDetails,
  patchListCached: Math.min(40, patchList.length),
  detailFailures,
  missingHeroDetails: failedHeroDetails
};
await save('manifest.json', manifest);
console.log('VERİ SENKRONİZASYONU TAMAMLANDI');
console.log(JSON.stringify(manifest, null, 2));
