import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const scripts = [...html.matchAll(/<script>([\\s\\S]*?)<\\/script>/g)];
assert.equal(scripts.length, 1, 'index.html tek bir ana script içermeli');
new Function(scripts[0][1]);
const ids = [...html.matchAll(/\\bid="([^"]+)"/g)].map(x => x[1]);
const duplicates = ids.filter((id, i) => ids.indexOf(id) !== i);
assert.deepEqual([...new Set(duplicates)], [], 'HTML id değerleri benzersiz olmalı');
for (const required of ['heroGrid','enemySlots','allySlots','itemCounterResults','patchDetailOverlay','profileOverlay','rankingList']) {
  assert.ok(html.includes('id="'+required+'"'), 'Eksik arayüz öğesi: '+required);
}
assert.ok(!scripts[0][1].includes('\\\\nfunction bindHeroClicks'), 'Script içinde kaçak \\n dizisi bulunuyor');
console.log('DKN doğrulama başarılı: JavaScript sözdizimi, benzersiz HTML kimlikleri ve temel modüller.');
