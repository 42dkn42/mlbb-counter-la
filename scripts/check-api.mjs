import { readFileSync } from 'node:fs';
const base = 'https://mlbbdex.com/api/v1';
async function get(path) {
  const response = await fetch(base+'/'+path, {
    headers: { accept: 'application/json' },
    signal: AbortSignal.timeout(20000)
  });
  if (!response.ok) throw new Error(path+' HTTP '+response.status);
  return response.json();
}
const [heroesPayload, itemsPayload, patchesPayload, rankingsPayload, emblemsPayload, spellsPayload] = await Promise.all([
  get('heroes'), get('items?locale=en'), get('patches'), get('rankings'), get('emblems?locale=en'), get('spells?locale=en')
]);
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const translationMatch = html.match(/const itemTranslations=(\{[\s\S]*?\n\};)/);\nconst extensionMatch = html.match(/for\(const \[slug,fields\] of Object\.entries\((\{[\s\S]*?\})\)\)\{itemTranslations\[slug\]=/);
if (!translationMatch) throw new Error('Türkçe eşya çeviri sözlüğü bulunamadı');
const translations = new Function('return '+translationMatch[1])();
if (extensionMatch) for (const [slug,fields] of Object.entries(new Function('return '+extensionMatch[1])())) translations[slug] = { ...(translations[slug]||{}), ...fields };
const heroes = heroesPayload.data || [];
const items = itemsPayload.data || [];
const patches = patchesPayload.data || [];
const rankings = rankingsPayload.data?.heroes || [];
for (const [name, rows] of [['heroes',heroes],['items',items],['patches',patches],['rankings',rankings],['emblems',emblemsPayload.data||[]],['spells',spellsPayload.data||[]]]) {
  if (!rows.length) throw new Error(name+' boş veya beklenmeyen yanıt');
  console.log(name+': '+rows.length+' kayıt');
}
console.log('Kaynak: '+(itemsPayload.source?.name||'yanıtta belirtilmemiş'));
console.log('Ölçüm zamanı: '+(rankingsPayload.data?.measuredAt||'API yanıtında belirtilmemiş'));
console.log('İlk eşya alanları: '+Object.keys(items[0]||{}).join(', '));
console.log('Eşya yerelleştirme kapsamı: '+Object.keys(translations).length+' kayıt');
console.log('Örnek eşya: '+JSON.stringify(items[0]||{}).slice(0,700));
console.log('Athena eşya adları: '+items.filter(x=>/athena/i.test(String(x.name||x.title||''))).map(x=>x.name||x.title).join(' | '));
console.log('Savunma eşyaları: '+items.filter(x=>String(x.category||'').toLowerCase()==='defense').map(x=>x.name).join(' | '));
const wanted = ['Dominance Ice','Sea Halberd','Necklace of Durance','Blade Armor','Wind of Nature','Antique Cuirass','Radiant Armor','Tough Boots','Rose Gold Meteor','Valkyrie\'s Shield','Twilight Armor','Chastise Pauldron','Malefic Roar','Divine Glaive'];
const missingItems = [];
for (const name of wanted) {
  const match = items.find(x => String(x.name||x.title||'').toLowerCase() === name.toLowerCase());
  console.log('Eşya kataloğu '+name+': '+(match?'VAR':'YOK'));
  if (!match) missingItems.push(name);
  if (match) console.log('Karşı eşya metni '+name+': '+JSON.stringify({slug:match.slug,summary:match.summary,bonus:match.bonus,passive:match.passive,active:match.active}).slice(0,650));
}
if (missingItems.length) throw new Error('Karşı eşya kurallarında katalogda bulunmayan adlar: '+missingItems.join(', '));
const itemSlugs = new Set(items.map(item => item.slug));
const unknownTranslations = Object.keys(translations).filter(slug => !itemSlugs.has(slug));
if (unknownTranslations.length) throw new Error('Türkçe çeviri sözlüğünde API kataloğunda bulunmayan eşya slugları: '+unknownTranslations.join(', '));
for (const [slug, fields] of Object.entries(translations)) {
  if (!fields.nameTr || !fields.summary) throw new Error(slug+' çeviri kaydı eksik alan içeriyor');
}
console.log('API kataloğuyla eşleşen Türkçe editoryal çeviri: '+Object.keys(translations).length+'/'+items.length+' eşya');
const heroSlug = heroes[0]?.slug || 'argus';
const [profile,counters,builds] = await Promise.all([
  get('heroes/'+encodeURIComponent(heroSlug)),
  get('heroes/'+encodeURIComponent(heroSlug)+'/counters'),
  get('heroes/'+encodeURIComponent(heroSlug)+'/builds')
]);
console.log('Örnek kahraman '+heroSlug+' profil alanları: '+Object.keys(profile.data||profile).join(', '));
console.log('Örnek kahraman hasar bilgisi: '+JSON.stringify({damageType:profile.data?.damageType,attackType:profile.data?.attackType,specialties:profile.data?.specialties,firstSkill:profile.data?.skills?.[0]}).slice(0,900));
console.log('Örnek karşılaşma alanları: '+Object.keys(counters.data||counters).join(', '));
console.log('Örnek build koridorları: '+Object.keys(builds.data||builds).join(', '));
const latestPatch = patches[0];
const version = latestPatch?.version || latestPatch?.slug || latestPatch?.name;
if (version) {
  const detail = await get('patches/'+encodeURIComponent(version)+'?locale=en');
  console.log('Son yama '+version+' ayrıntı alanları: '+Object.keys(detail.data||detail).join(', '));
}
