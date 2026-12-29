/* Genera public/canchas/*.jpg con el visor (hace falta "npx vite --port 5199" corriendo) */
const { chromium } = require('playwright');
const V = [['pradera', 0, 5, { yaw: 1.25, pitch: .5, dist: 17, en: [6, 0, -14] }], ['rebote', 1, 2, { yaw: 1.2, pitch: .55, dist: 14, en: [0, 0, -9] }], ['salto', 2, 4, { yaw: 1.15, pitch: .5, dist: 19, en: [2, 0, -13] }], ['ventolera', 3, 2, { yaw: 1.95, pitch: .45, dist: 15, en: [0, 1, -11] }], ['molinete', 4, 2, { yaw: 1.2, pitch: .55, dist: 14, en: [2, 0, -8] }], ['puertas', 5, 5, { yaw: 1.3, pitch: .6, dist: 22, en: [1, 1, -12] }]];
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 520, height: 320 }, deviceScaleFactor: 1 });
  await p.goto('http://localhost:5199/golpe-maestro-3d/pruebas/visor.html'); await p.waitForFunction(() => document.title === 'listo');
  for (const [id, c, h, op] of V) { await p.evaluate(([c, h, op]) => { visor(c, h, 1, { ...op, cuadros: 12 }); }, [c, h, op]); await p.screenshot({ path: `${__dirname}/../public/canchas/${id}.jpg`, type: 'jpeg', quality: 80 }); }
  await b.close();
})();
