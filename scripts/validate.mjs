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
assert.ok(html.includes('profileNavBtn') && html.includes('profile-builds') && html.includes('profile-skills') && html.includes('profile-counters') && html.includes('profile-matchups'), 'Kahraman detayında dizilim, yetenek, karşı eşya ve eşleşme sekmeleri bulunmalı.');
assert.ok(html.includes("/heroes/'+encodeURIComponent(id)+'/builds") && html.includes('profileCounterResults') && html.includes('profileMatchupResults'), 'Kahraman detayında gerçek dizilim, karşı eşya ve eşleşme alanları bulunmalı.');
assert.ok(html.includes('group.strong') && html.includes('group.weak') && html.includes('advantage'), 'Kahraman eşleşmeleri güçlü/zayıf ölçüm listelerini kullanmalı.');
assert.ok(html.includes('matchupHeroCard') && html.includes('matchupPortrait'), 'Eşleşme kartlarında kahraman görselleri bulunmalı.');
assert.ok(html.includes('data-matchup-hero') && html.includes("openHeroProfile(card.dataset.matchupHero,'matchup')") && html.includes('profileBack') && html.includes('profileStack'), 'Eşleşme kartları aynı profil ekranında kahraman ayrıntılarını açmalı ve geri dönüş sağlamalı.');
assert.ok(html.includes('setTimeout(()=>controller.abort(),15000)') && html.includes("endpoint.label==='kahramanlar'"), 'API istekleri zaman aşımına uğramalı ve kahraman kataloğu diğer API uç noktalarını beklemeden çizilmeli.');
assert.ok(html.includes('buildItemVisual') && html.includes('itemVisual'), 'Dizilim ve karşı eşya kartlarında eşya görselleri bulunmalı.');
assert.ok(html.includes('async function loadHeroPortraits') && html.includes("api('/heroes/'+encodeURIComponent(slug(h)))") && html.includes('detail.images.portrait'), 'Kahraman kataloğu tam profil API kaynağından portre görsellerini yüklemeli.');
assert.ok(html.includes('.card .portrait{width:68px') && html.includes('loadHeroPortraits();'), 'Katalog kahraman portreleri yeterli boyutta gösterilmeli ve açılışta yüklenmeli.');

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
assert.ok(source.includes('Promise.all(endpoints.map') && source.includes('endpoint.apply(payload)'), 'API uç noktaları birbirinden bağımsız yüklenmeli.');
assert.ok(source.includes('function normalizeSearch(value)'), 'Türkçe karakter duyarsız arama normalizasyonu bulunmalı.');
assert.ok(source.includes(".normalize('NFD')") && source.includes("replace(/ı/g,'i')"), 'Arama normalizasyonu Türkçe aksanları ve noktasız ı harfini ele almalı.');
const normalizerMatch = source.match(/function normalizeSearch\(value\)\{[\s\S]*?\}/);
assert.ok(normalizerMatch, 'Türkçe arama normalizasyonu fonksiyonu ayrıştırılabilmeli.');
const normalizeSearch = new Function(normalizerMatch[0]+'; return normalizeSearch;')();
for (const [left, right] of [['ŞÖVALYE','sovalye'],['Işık','isik'],['Çığ','cig'],['GÖL','gol']]) {
  assert.equal(normalizeSearch(left), normalizeSearch(right), 'Türkçe arama eşdeğerliği: '+left+' / '+right);
}
assert.ok(source.includes('normalizeSearch([name(h),roleLabel(h),laneLabel(h)].join(\' \'))'), 'Kahraman araması ad, rol ve koridor alanlarını kapsamalı.');
assert.ok(source.includes('normalizeSearch(x.join(\' \'))'), 'Sözlük araması Türkçe karakter duyarsız olmalı.');
assert.ok(source.includes('function formatRate(value)'), 'Eksik meta oranları güvenli biçimde gösterilmeli.');
assert.ok(source.includes('formatRate(h.winRate)'), 'Kazanma oranı güvenli biçimlendirilmeli.');
assert.equal((source.match(/\$\('refreshItemCounters'\)\.addEventListener\('click',loadItemCounters\);/g)||[]).length,1,'Eşya yenileme düğmesine tek olay dinleyicisi bağlanmalı.');
assert.ok(sw.includes("dkn-mlbb-shell-v41"), 'PWA önbellek sürümü beklenen sürümde olmalı.');
assert.ok(source.includes('Kısmi Türkçe editoryal'), 'Eşya çevirilerinin kapsamı açıkça belirtilmeli.');
assert.ok(source.includes('patchNotes') && source.includes('balance_changes'), 'Yama alanları için Türkçe etiketler genişletilmeli.');
assert.ok(source.includes("'created_at','updated_at'"), 'Yama ayrıntılarında teknik metadata gizlenmeli.');
const translationsMatch = source.match(/const itemTranslations=(\{[\s\S]*?\n\};)/);
assert.ok(translationsMatch, 'Karşı eşya Türkçe çeviri sözlüğü bulunmalı.');
const translations = new Function('return '+translationsMatch[1])();
const extensionMatch = source.match(/for\(const \[slug,fields\] of Object\.entries\((\{[\s\S]*?\})\)\)\{const previous=/);
assert.ok(extensionMatch, 'Genişletilmiş Türkçe eşya sözlüğü bulunmalı.');
const extendedTranslations = new Function('return '+extensionMatch[1])();
for (const [slug, fields] of Object.entries(extendedTranslations)) translations[slug] = { ...(translations[slug] || {}), ...fields };
assert.equal(Object.keys(translations).length, 102, '102 eşyanın tamamında Türkçe ad ve özet bulunmalı.');
for (const [slug, fields] of Object.entries(translations)) {
  assert.ok(fields.summary && fields.nameTr, slug+' için Türkçe ad ve özet veya kaynakta özet bulunmadığı bilgisi bulunmalı.');
}
assert.ok(source.includes("labels[value.toLocaleLowerCase('en-US')]"), 'Eşya kategorileri büyük/küçük harften bağımsız Türkçeleştirilmeli.');
assert.ok(source.includes('itemTranslations[item.slug]?') && source.includes('Kısmi Türkçe editoryal'), 'Eşya ayrıntısında kısmi çeviri etiketi gösterilmeli.');
assert.ok(source.includes('function itemDisplayValue(item,field,fallback)') && source.includes('function trStats(value)'), 'Türkçe eşya alanları için güvenli kaynak yedeklemeli çeviri yardımcısı bulunmalı.');
assert.ok(source.includes("esc(itemTranslations[x.slug]?.nameTr||x.name") && source.includes("textContent=itemTranslations[item.slug]?.nameTr||item.name"), 'Türkçe eşya adları hem katalogda hem ayrıntı penceresinde gösterilmeli.');
assert.ok(source.includes("itemDisplayValue(x,'summary'") && source.includes("itemDisplayValue(x,'passive'") && source.includes("itemDisplayValue(item,'bonus'"), 'Eşya kartları ve ayrıntıları mevcut Türkçe çevirileri gerçekten göstermeli.');
assert.ok(source.includes('Toplam Fiziksel Savunmanın %2’si') && source.includes('kahraman seviyen × 120'), 'Blade Armor ve Rose Gold Meteor formülleri kaynakla uyumlu olmalı.');
assert.ok(source.includes('5 + kahraman seviyen başına 1 Büyü Savunması'), 'Radiant Armor seviye katsayısını göstermeli.');
assert.ok(source.includes('tetikleyen hasar da dâhil'), 'Valkyrie’s Shield tetikleyen hasarı da kapsamalı.');
assert.ok(source.includes('%[20 + Toplam Canının %0,2’si]') && source.includes('2 saniye içinde azami Canının %20’sini'), 'Twilight Armor ve Chastise Pauldron etkileri doğru süre ve formülle gösterilmeli.');
console.log('DKN doğrulama başarılı: JavaScript, benzersiz kimlikler, 60+ terim, kısmi API yükleme, olay dinleyicileri, Türkçe etiketler ve PWA sürümü.');
