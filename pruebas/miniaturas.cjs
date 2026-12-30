/* Genera public/canchas/*.jpg con el visor (hace falta "npx vite --port 5199" corriendo). Todas, o solo las que se nombren: node pruebas/miniaturas.cjs jardin */
const { chromium } = require('playwright');
/* id: [cancha, hoyo, desde dónde se la mira] */
const G = { dist: 50, pitch: 0.78, yaw: 1.2 };
const V = {
  plaza: [0, 0, G],
  rebote: [1, 0, G],
  salto: [2, 0, G],
  ventolera: [3, 0, G],
  neon: [4, 0, G],
  puertas: [5, 0, G],
  bahia: [7, 4, { dist: 40, pitch: 0.5, yaw: 2.2 }],
  jardin: [8, 1, { dist: 44, pitch: 0.8, yaw: 1.2 }],
  cascada: [9, 1, { dist: 38, pitch: 0.85, yaw: 1.3 }]
};
(async () => {
  const b = await chromium.launch({
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const p = await b.newPage({ viewport: { width: 520, height: 400 }, deviceScaleFactor: 1 });
  await p.goto('http://localhost:5199/golfazo/pruebas/visor.html');
  await p.waitForFunction(() => document.title === 'listo');
  for (const id of process.argv[2] ? process.argv.slice(2) : Object.keys(V)) {
    const [c, h, o] = V[id];
    await p.evaluate(
      ([c, h, o]) => {
        visor(c, h, { general: true, cuadros: 12, sinBola: true, ...o });
      },
      [c, h, o]
    );
    await p.screenshot({ path: `${__dirname}/../public/canchas/${id}.jpg`, type: 'jpeg', quality: 82 });
  }

  await b.close();
})();
