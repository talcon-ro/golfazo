/* Genera public/canchas/*.jpg con el visor (hace falta "npx vite --port 5199" corriendo) */
const { chromium } = require('playwright');
const V = ['plaza', 'rebote', 'salto', 'ventolera', 'neon', 'puertas'];
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 520, height: 400 }, deviceScaleFactor: 1 });
  await p.goto('http://localhost:5199/golfazo/pruebas/visor.html'); await p.waitForFunction(() => document.title === 'listo');
  for (const [c, id] of V.entries()) { await p.evaluate(c => { visor(c, 0, { general: true, dist: 50, pitch: .78, yaw: 1.2, cuadros: 12, sinBola: true }); }, c); await p.screenshot({ path: `${__dirname}/../public/canchas/${id}.jpg`, type: 'jpeg', quality: 82 }); }
  await p.evaluate(() => { visor(7, 4, { general: true, dist: 40, pitch: .5, yaw: 2.2, cuadros: 12, sinBola: true }); }); await p.screenshot({ path: `${__dirname}/../public/canchas/bahia.jpg`, type: 'jpeg', quality: 82 });
  await b.close();
})();
