import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const openTag = '<script>';
const closeTag = '</script>';
const start = html.indexOf(openTag);
const end = html.lastIndexOf(closeTag);
assert.ok(start >= 0 && end > start, 'Ana JavaScript bölümü bulunamadı.');
const source = html.slice(start + openTag.length, end);
new Function(source);

const ids = html.split('id="').slice(1).map(part => part.split('"', 1)[0]);
const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
assert.deepEqual([...new Set(duplicates)], [], 'HTML id değerleri benzersiz olmalı.');

for (const required of ['heroGrid','enemySlots','allySlots','itemCounterResults','patchDetailOverlay','profileOverlay','rankingList']) {
  assert.ok(html.includes('id="'+required+'"'), 'Eksik arayüz öğesi: '+required);
}
assert.equal((source.match(/const counterRules=/g) || []).length, 1, 'Eşya karşılık kuralı tek kez tanımlanmalı.');
assert.equal((source.match(/async function loadItemCounters/g) || []).length, 1, 'Eşya hesaplayıcısı tek kez tanımlanmalı.');
console.log('DKN doğrulama başarılı: JavaScript sözdizimi, benzersiz HTML kimlikleri ve temel modüller.');
