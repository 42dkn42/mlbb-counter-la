import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const match = html.match(/const counterRules=(\[[\s\S]*?\]);/);
assert.ok(match, 'Eşya karşılık kuralları bulunamadı.');
const rules = new Function('return '+match[1])();
const cases = [
  ['healing and lifesteal', 'antiheal'],
  ['critical damage from basic attacks', 'crit'],
  ['high attack speed', 'attackSpeed'],
  ['magic damage burst', 'magicBurst'],
  ['burn damage over time', 'multiMagic'],
  ['physical skill damage', 'physicalSkill'],
  ['stun and immobilize', 'crowdControl'],
  ['shielding effect', 'shield']
];
for (const [sample, expected] of cases) {
  assert.ok(rules.some(rule => rule.id === expected && rule.signals.some(signal => sample.includes(signal))), 'Eşleşme kuralı eksik: '+expected);
}
console.log('Eşya karşılık kural testleri başarılı: '+cases.length+' senaryo.');
