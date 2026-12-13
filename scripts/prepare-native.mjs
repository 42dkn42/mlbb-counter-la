import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { resolve, join } from 'node:path';

const root = process.cwd();
const output = resolve(root, 'native/www');
const required = ['index.html', 'manifest.webmanifest', 'icon.svg', 'data/manifest.json'];

for (const file of required) {
  if (!existsSync(resolve(root, file))) {
    throw new Error(`iOS paketi için gerekli dosya bulunamadı: ${file}. Önce scripts/sync-data.mjs çalıştırılmalı.`);
  }
}

await mkdir(output, { recursive: true });

for (const file of ['index.html', 'manifest.webmanifest', 'icon.svg']) {
  await cp(resolve(root, file), join(output, file));
}

await cp(resolve(root, 'data'), join(output, 'data'), { recursive: true });

const htmlPath = join(output, 'index.html');
let html = await readFile(htmlPath, 'utf8');
// WKWebView içinde PWA service worker gerekli değildir; web sürümünün davranışı değişmez.
html = html.replace(
  "if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));",
  "if(!window.Capacitor?.isNativePlatform?.()&&'serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));"
);
await writeFile(htmlPath, html, 'utf8');

console.log('iOS web paketi hazır:', output);
console.log('Veri manifesti:', await readFile(resolve(root, 'data/manifest.json'), 'utf8'));
