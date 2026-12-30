/* Rehace src/editor/mano.webp y mano.json, la mano animada del creador. Con el servidor de desarrollo andando: node pruebas/mano.cjs [url] */
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const url = (process.argv[2] ?? 'http://localhost:5173/golfazo/') + 'pruebas/mano.html';
(async () => {
  const b = await chromium.launch({
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const p = await b.newPage();
  p.on('pageerror', e => console.error(e));
  await p.goto(url);
  await p.waitForFunction(() => document.title === 'listo');
  const { imagen, datos } = await p.evaluate(() => hoja());
  const en = f => path.join(__dirname, '../src/editor', f);
  fs.writeFileSync(en('mano.webp'), Buffer.from(imagen.split(',')[1], 'base64'));
  fs.writeFileSync(en('mano.json'), JSON.stringify(datos) + '\n');
  console.log(datos.cuadros.length, 'cuadros y', datos.puntero.length, 'punteros');
  await b.close();
})();
