import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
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
const glossaryMatch = source.match(/const termGlossary=(\[[\s\S]*?\n\];)/);
assert.ok(glossaryMatch, 'Türkçe terim sözlüğü bulunamadı.');
const glossary = new Function('return '+glossaryMatch[1])();
assert.ok(glossary.length >= 60, 'Türkçe oyun sözlüğü en az 60 terim içermeli.');
assert.equal(new Set(glossary.map(term => term[0])).size, glossary.length, 'Türkçe oyun sözlüğünde yinelenen kaynak terim olmamalı.');
assert.ok(source.includes('Promise.allSettled'), 'API uç noktaları birbirinden bağımsız yüklenmeli.');
assert.ok(source.includes('function formatRate(value)'), 'Eksik meta oranları güvenli biçimde gösterilmeli.');
assert.ok(source.includes('formatRate(h.winRate)'), 'Kazanma oranı güvenli biçimlendirilmeli.');
assert.equal((source.match(/\$\('refreshItemCounters'\)\.addEventListener\('click',loadItemCounters\);/g)||[]).length,1,'Eşya yenileme düğmesine tek olay dinleyicisi bağlanmalı.');
assert.ok(sw.includes("dkn-mlbb-shell-v30"), 'PWA önbellek sürümü beklenen sürümde olmalı.');
assert.ok(source.includes('Kısmi Türkçe editoryal'), 'Eşya çevirilerinin kapsamı açıkça belirtilmeli.');
assert.ok(source.includes('patchNotes') && source.includes('balance_changes'), 'Yama alanları için Türkçe etiketler genişletilmeli.');
assert.ok(source.includes("'created_at','updated_at'"), 'Yama ayrıntılarında teknik metadata gizlenmeli.');
console.log('DKN doğrulama başarılı: JavaScript, benzersiz kimlikler, 60+ terim, kısmi API yükleme, olay dinleyicileri, Türkçe etiketler ve PWA sürümü.');
