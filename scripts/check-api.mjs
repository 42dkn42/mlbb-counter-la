const base = 'https://mlbbdex.com/api/v1';
const endpoints = ['heroes','items?locale=en','patches','rankings'];
for (const endpoint of endpoints) {
  const response = await fetch(base+'/'+endpoint, {
    headers: { accept: 'application/json' },
    signal: AbortSignal.timeout(20000)
  });
  if (!response.ok) throw new Error(endpoint+' HTTP '+response.status);
  const payload = await response.json();
  const data = payload?.data;
  const count = Array.isArray(data) ? data.length : Array.isArray(data?.heroes) ? data.heroes.length : 0;
  if (!count) throw new Error(endpoint+' boş veya beklenmeyen yanıt');
  console.log(endpoint+': '+count+' kayıt'+(payload?.source?.name?' · kaynak '+payload.source.name:''));
  if (endpoint==='rankings') console.log('Ölçüm zamanı: '+(data?.measuredAt||'API yanıtında belirtilmemiş'));
}
