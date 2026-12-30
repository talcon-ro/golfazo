/* Rehace src/editor/piezas.webp y piezas.json, los dibujos de la paleta del creador y su orden. Con el servidor de desarrollo andando: node pruebas/fichas.cjs [url] */
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const url = (process.argv[2] ?? 'http://localhost:5173/golfazo/') + 'pruebas/fichas.html';
(async () => {
  const b = await chromium.launch({
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const p = await b.newPage({ viewport: { width: 400, height: 400 } });
  p.on('pageerror', e => console.error(e));
  p.on('console', m => m.type() === 'error' && console.error(m.text()));
  await p.goto(url);
  await p.waitForFunction(() => document.title === 'listo');
  const n = await p.evaluate(() => total);
  const orden = [];
  for (let i = 0; i < n; i++) {
    orden.push(await p.evaluate(i => ficha(i), i));
  }

  const d = await p.evaluate(() => imagen());
  fs.writeFileSync(path.join(__dirname, '../src/editor/piezas.webp'), Buffer.from(d.split(',')[1], 'base64'));
  fs.writeFileSync(path.join(__dirname, '../src/editor/piezas.json'), JSON.stringify(orden) + '\n');
  console.log(n, 'fichas');
  await b.close();
})();
