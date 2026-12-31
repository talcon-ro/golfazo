/* Convierte un mapa del creador en cancha oficial.
     npm run oficial -- ruta/mapa.golfazo              lo revisa, lo juega con bots y lo suma al juego
     npm run oficial -- ruta/mapa.golfazo --probar     solo lo revisa, sin tocar nada
     npm run oficial -- ruta/mapa.golfazo --id nombre  elige el nombre interno (si no, sale del nombre del mapa)
     npm run oficial -- ruta/mapa.golfazo --igual      lo suma aunque haya algo para corregir
     npm run oficial -- --quitar nombre                lo saca del juego
     npm run oficial -- --rehacer                      vuelve a convertir todos desde su archivo original */

import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ERROR, normal, planear } from '../src/bots/planear';
import { CANCHAS } from '../src/canchas/indice';
import type { DatosCancha } from '../src/canchas/tipos';
import { nuevaBola } from '../src/fisica/bola';
import { entornoDe } from '../src/fisica/entorno';
import { simular } from '../src/fisica/simular';
import { leer } from '../src/mapas/archivo';
import { avisos } from '../src/mapas/avisos';
import { canchaDe } from '../src/mapas/cancha';
import type { Mapa } from '../src/mapas/tipos';
import { compilar } from '../src/mundo/compilar';
import { espejar } from '../src/mundo/espejar';
import { distNav } from '../src/mundo/navegar';

const RAIZ = fileURLToPath(new URL('..', import.meta.url));
const DIR = `${RAIZ}src/canchas/oficiales/`;
const ORIG = `${DIR}mapas/`;
const FOTOS = `${RAIZ}public/canchas/`;
mkdirSync(ORIG, { recursive: true });
const a = process.argv.slice(2);
const op = (n: string) => a.includes('--' + n);
const valor = (n: string) => {
  const i = a.indexOf('--' + n);
  return i >= 0 ? a[i + 1] : undefined;
};
const archivo = a.find((q, i) => !q.startsWith('--') && !['--id', '--quitar'].includes(a[i - 1]));
const oficiales = () =>
  readdirSync(ORIG)
    .filter(f => f.endsWith('.golfazo'))
    .map(f => f.slice(0, -8))
    .sort();
const nombreId = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 30);
const corta = (t: string): never => {
  console.error('✗ ' + t);
  process.exit(1);
};
/** Lo revisa como si lo jugara alguien: cada hoyo, derecho y en espejo */
function revisar(mapa: Mapa, cancha: DatosCancha): { mal: string[]; ojo: string[] } {
  const mal: string[] = [];
  const ojo: string[] = [];
  cancha.hoyos.forEach((datos, i) => {
    const n = `Hoyo ${i + 1} (${datos.nombre})`;
    for (const aviso of avisos(mapa.hoyos[i])) {
      (aviso.grave ? mal : ojo).push(`${n}: ${aviso.texto}`);
    }

    if (mal.some(t => t.startsWith(n))) {
      return;
    }

    const res: string[] = [];
    for (const esp of [false, true]) {
      let w;
      try {
        w = compilar(esp ? espejar(datos) : datos);
      } catch (e) {
        mal.push(`${n}: no se puede armar${esp ? ' en espejo' : ''}: ${(e as Error).message}`);
        return;
      }

      if (!(distNav(w.nav, w.salida.x, w.salida.z) < Infinity)) {
        mal.push(`${n}: no hay camino de la salida al hoyo`);
        return;
      }

      const N = esp ? 2 : 6;
      const g: number[] = [];
      for (let k = 0; k < N; k++) {
        let bola = nuevaBola(w.salida);
        let t = 0;
        let listo = false;
        while (t < 16 && !listo) {
          const entorno = entornoDe(w, Math.random() * 16);
          const p = planear(w, bola, {}, entorno);
          const an = p.angulo + normal() * ERROR.angulo;
          const r = simular(
            w,
            bola,
            Math.cos(an),
            -Math.sin(an),
            Math.min(1, Math.max(0.04, p.fuerza * (1 + normal() * ERROR.fuerza))),
            {},
            entorno
          );
          t++;
          if (r.fin === 'hoyo') {
            listo = true;
          } else if (r.fin === 'caida') {
            t++;
          } else {
            bola = r.b;
          }
        }

        if (listo) {
          g.push(t);
        }
      }

      if (!g.length) {
        mal.push(`${n}: ningún bot pudo terminarlo${esp ? ' en espejo' : ''}`);
      } else if (g.length < N * 0.7) {
        ojo.push(`${n}: a los bots les cuesta${esp ? ' en espejo' : ''}, terminaron ${g.length} de ${N}`);
      }

      if (!esp && g.length) {
        const x = g.reduce((s, q) => s + q, 0) / g.length;
        res.push(`los bots tardan ${x.toFixed(1)} golpes`);
        if (Math.abs(x - datos.par) > 2.5) {
          ojo.push(`${n}: el par es ${datos.par} y los bots tardan ${x.toFixed(1)}`);
        }
      }
    }

    console.log(`  ${n}: par ${datos.par}, ${res.join(', ') || 'sin terminar'}`);
  });
  return { mal, ojo };
}
/** La cancha lista para jugar: lo mismo que arma el juego, ya calculado */
function convertir(mapa: Mapa, id: string, foto: boolean): DatosCancha {
  const { foto: _, ...c } = canchaDe({ i: 0, m: mapa });
  return {
    ...c,
    id,
    especial: true,
    amb: mapa.amb,
    hoyos: c.hoyos.map((datos, i) => ({ ...datos, nombre: datos.nombre || `Hoyo ${i + 1}` })),
    ...(foto ? {} : { foto: '' })
  };
}
function guardar(id: string, texto: string) {
  const mapa = leer(texto);
  const f = /^data:image\/(\w+);base64,(.+)$/.exec(mapa.foto ?? '');
  const hay = !!f && f[1] === 'jpeg';
  if (hay) {
    writeFileSync(`${FOTOS}${id}.jpg`, Buffer.from(f![2], 'base64'));
  } else {
    console.log(
      '  Sin foto: la tarjeta va a mostrar una bandera. Para que tenga, abrilo en el creador y descargalo de nuevo.'
    );
  }

  writeFileSync(`${ORIG}${id}.golfazo`, texto);
  writeFileSync(`${DIR}${id}.json`, JSON.stringify(convertir(mapa, id, hay)) + '\n');
}
function indice() {
  const l = oficiales();
  const v = (id: string) => 'c_' + id.replace(/-/g, '_');
  writeFileSync(
    `${DIR}indice.ts`,
    `/* Lo escribe herramientas/oficial.ts: no lo edites a mano */\nimport type { DatosCancha } from '../../tipos';\n${l.map(id => `import ${v(id)} from './${id}.json';\n`).join('')}export const OFICIALES = [${l.map(v).join(', ')}] as unknown as DatosCancha[];\n`
  );
}
if (op('quitar')) {
  const id = valor('quitar') ?? '';
  if (!oficiales().includes(id)) {
    corta(`No hay ninguna cancha oficial "${id}". Están: ${oficiales().join(', ') || 'ninguna'}.`);
  }

  for (const f of [`${ORIG}${id}.golfazo`, `${DIR}${id}.json`, `${FOTOS}${id}.jpg`]) {
    rmSync(f, { force: true });
  }

  indice();
  console.log(`✓ ${id} ya no está en el juego.`);
  process.exit(0);
}
if (op('rehacer')) {
  for (const id of oficiales()) {
    guardar(id, readFileSync(`${ORIG}${id}.golfazo`, 'utf8'));
    console.log('✓ ' + id);
  }

  indice();
  process.exit(0);
}
if (!archivo) {
  corta('Falta el archivo: npm run oficial -- ruta/mapa.golfazo');
}
if (!existsSync(archivo!)) {
  corta(`No existe ${archivo}.`);
}
const texto = readFileSync(archivo!, 'utf8');
let m!: Mapa;
try {
  m = leer(texto);
} catch (e) {
  corta((e as Error).message);
}
const id = nombreId(valor('id') ?? m.nombre);
if (!id) {
  corta('El mapa no tiene nombre. Elegí uno con --id.');
}
if (CANCHAS.some(cancha => cancha.id === id) && !oficiales().includes(id)) {
  corta(`"${id}" ya es una cancha del juego. Elegí otro nombre con --id.`);
}
if (oficiales().includes(id) && !op('probar')) {
  const mapa = leer(readFileSync(`${ORIG}${id}.golfazo`, 'utf8'));
  if (mapa.id !== m.id && !op('igual')) {
    corta(`Ya hay otra cancha oficial "${id}". Elegí otro nombre con --id, o reemplazala con --igual.`);
  }

  console.log(`Actualizo la cancha oficial "${id}".`);
}
console.log(
  `${m.nombre}${m.autor ? `, de ${m.autor}` : ''}: ${m.hoyos.length} hoyo${m.hoyos.length > 1 ? 's' : ''}`
);
const r = revisar(m, canchaDe({ i: 0, m }));
for (const t of r.ojo) {
  console.log('  ! ' + t);
}
for (const t of r.mal) {
  console.log('  ✗ ' + t);
}
if (op('probar')) {
  console.log(
    r.mal.length ? '\nHay cosas para corregir antes de sumarlo.' : '\n✓ Está listo para ser oficial.'
  );
  process.exit(r.mal.length ? 1 : 0);
}
if (r.mal.length && !op('igual')) {
  corta('No lo sumé. Corregilo en el creador, o sumalo como está con --igual.');
}
guardar(id, texto);
indice();
console.log(
  `\n✓ ${m.nombre} ya es oficial (${id}), en "Canchas especiales". Ahora:\n  npm test -- ${id}\n  npm run publicar`
);
