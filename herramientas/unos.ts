/* Hoyo en uno: busca el tiro, lo guarda en pruebas/unos.json y mide la dificultad de cada hoyo con bots.
   Uso: npm run unos               todas las canchas (tarda unos minutos)
        npm run unos -- plaza 3    una cancha, o un solo hoyo
   La prueba (npm test) repite cada tiro guardado, también en espejo: si un hoyo cambia y el tiro ya no entra, falla. */

import { spawn } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { pathToFileURL } from 'node:url';
import { ERROR, normal, planear } from '../src/bots/planear';
import { CANCHAS } from '../src/canchas/indice';
import { FISICA } from '../src/configuracion/fisica';
import { copiaBola, golpear, nuevaBola } from '../src/fisica/bola';
import { nuevoEntorno } from '../src/fisica/entorno';
import { paso } from '../src/fisica/paso';
import { simular } from '../src/fisica/simular';
import { compilar } from '../src/mundo/compilar';
import { copaCerca } from '../src/mundo/suelo';
import type { Mundo } from '../src/mundo/tipos';

/** El pulso de una persona: a lo que se mueve también le erra, un cuarto de segundo */
const PULSO = { ...ERROR, t: 0.25 };
export type Uno = [ang: number, fuerza: number, reloj: number];
const ARCHIVO = new URL('../pruebas/unos.json', import.meta.url).pathname;
export const leer = (): Record<string, Uno[]> =>
  existsSync(ARCHIVO) ? JSON.parse(readFileSync(ARCHIVO, 'utf8')) : {};
/** En un solo golpe: las copas que suman no cuentan */
export const enUno = (m: Mundo, r: { fin: string; b: { p: { x: number; z: number } } }) =>
  r.fin === 'hoyo' && !copaCerca(m, r.b.p).suma;
export const tiro = (m: Mundo, a: number, f: number, t: number) =>
  enUno(
    m,
    simular(
      m,
      nuevaBola(m.salida),
      Math.cos(a),
      -Math.sin(a),
      Math.min(1, Math.max(0.1, f)),
      {},
      nuevoEntorno(((t % 60) + 60) % 60)
    )
  );
/** Cuán cerca pasó del hoyo: 0 = entró */
function cerca(m: Mundo, a: number, f: number, t: number): number {
  const b = copiaBola(nuevaBola(m.salida));
  const e = nuevoEntorno(t);
  golpear(b, Math.cos(a), -Math.sin(a), f, {});
  let d = 99;
  let r = 'rueda';
  for (let k = 0; r === 'rueda' && k < 3600; k++) {
    r = paso(m, b, e);
    e.t += FISICA.PASO;
    if (k % 4 === 0) {
      for (const h of m.hoyos) {
        if (!h.suma && Math.abs(b.p.y - h.y) < 0.8) {
          d = Math.min(
            d,
            Math.max(0, Math.hypot(b.p.x - h.x, b.p.z - h.z) - 0.4) +
              Math.max(0, Math.hypot(b.v.x, b.v.z) - 7) * 0.12
          );
        }
      }
    }
  }

  return enUno(m, { fin: r, b }) ? 0 : d + 0.01;
}
/** Busca tiros que entren y se queda con el que más error tolera: apuntando a 0,7°, 2,5 % de fuerza y una décima de segundo */
export function buscar(m: Mundo, seg = 14): { uno: Uno; firme: number } | null {
  const fijo = !m.aspas.length && !m.moviles.length;
  const t0 = Date.now();
  const fases = fijo ? [0] : [0, 0.25, 0.5, 0.75].map(k => k * m.ciclo + 0.3);
  const ent: Uno[] = [];
  let cand: [number, ...Uno][] = [];
  for (let vuelta = 0; Date.now() - t0 < seg * 600; vuelta++) {
    for (const t of fases) {
      const o = Math.random() * 0.03;
      for (let i = 0; i < 210; i++) {
        const a = o + (i * 2 * Math.PI) / 210;
        const f = 1 - Math.pow(Math.random(), 1.3) * 0.8;
        const c = cerca(m, a, f, t);
        if (!c) {
          ent.push([a, f, t]);
        } else if (c < 2.5) {
          cand.push([c, a, f, t]);
        }
      }

      cand = cand.sort((x, y) => x[0] - y[0]).slice(0, 80);
    }
  }

  for (let v = 0; Date.now() - t0 < seg * 1000 && cand.length; v++) {
    const c = cand[v % cand.length];
    const s = 0.06 / (1 + (((v / cand.length) | 0) % 5));
    const q: Uno = [
      c[1] + normal() * s,
      Math.min(1, Math.max(0.12, c[2] + normal() * s)),
      fijo ? 0 : c[3] + normal() * 0.15
    ];
    const d = cerca(m, ...q);
    if (!d) {
      ent.push(q);
      c[0] = 0;
    } else if (d < c[0]) {
      c[0] = d;
      c[1] = q[0];
      c[2] = q[1];
      c[3] = q[2];
    }
  }

  const firme = (u: Uno, n: number) => {
    let k = 0;
    for (let i = 0; i < n; i++) {
      if (
        tiro(m, u[0] + normal() * 0.012, u[1] * (1 + normal() * 0.025), u[2] + (fijo ? 0 : normal() * 0.1))
      ) {
        k++;
      }
    }

    return k / n;
  };

  const l = ent
    .sort(() => Math.random() - 0.5)
    .slice(0, 120)
    .map(u => [firme(u, 16), u] as const)
    .sort((a, b) => b[0] - a[0])
    .slice(0, 8)
    .map(([, u]) => [firme(u, 160), u] as const)
    .sort((a, b) => b[0] - a[0]);
  for (const [k, u] of l) {
    const r = u.map(n => Math.round(n * 1e4) / 1e4) as Uno;
    if (tiro(m, ...r)) {
      return { uno: r, firme: k };
    }
  }

  return null;
}
/** Partidas de bots, sin poderes y con el pulso de una persona: golpes de media, caídas y cada cuántas salidas hacen hoyo en uno */
export function bots(m: Mundo, N = 16) {
  let g = 0;
  let cae = 0;
  let peor = 0;
  let listos = 0;
  let unos = 0;
  let sal = 0;
  for (let k = 0; k < N; k++) {
    let b = nuevaBola(m.salida);
    let n = 0;
    let fin = false;
    const visto = [];
    while (n < 18 && !fin) {
      const e = nuevoEntorno(Math.random() * 30);
      const p = planear(m, b, {}, e, PULSO, visto);
      const va = () =>
        simular(
          m,
          b,
          ...((a: number) => [Math.cos(a), -Math.sin(a)] as [number, number])(
            p.angulo + normal() * ERROR.angulo
          ),
          Math.min(1, Math.max(0.04, p.fuerza * (1 + normal() * ERROR.fuerza))),
          {},
          nuevoEntorno(Math.max(0, e.t + normal() * PULSO.t))
        );
      if (!n) {
        for (let i = 0; i < 30; i++) {
          sal++;
          if (enUno(m, va())) {
            unos++;
          }
        }
      }

      const r = va();
      visto.push({ ...b.p });
      n++;
      if (r.fin === 'hoyo') {
        fin = true;
        n += copaCerca(m, r.b.p).suma;
      } else if (r.fin === 'caida') {
        cae++;
      } else {
        b = r.b;
      }
    }

    g += n;
    peor = Math.max(peor, n);
    if (fin) {
      listos++;
    }
  }

  return { media: g / N, cae: cae / N, peor, listos: listos / N, unos: unos / sal };
}
const [, yo, id, hoyo, solo] = process.argv;
if (yo && import.meta.url === pathToFileURL(yo).href) {
  if (solo) {
    const cancha = CANCHAS.find(c => c.id === id)!;
    const m = compilar(cancha.hoyos[+hoyo - 1]);
    const u = buscar(m);
    const b = bots(m);
    process.stdout.write(JSON.stringify({ id, h: +hoyo, u, b }));
  } else {
    const cola = CANCHAS.filter(c => !id || c.id === id)
      .flatMap(c => c.hoyos.map((_, h) => [c.id, String(h + 1)]))
      .filter(q => !hoyo || q[1] === hoyo);
    const res: { id: string; h: number; u: ReturnType<typeof buscar>; b: ReturnType<typeof bots> }[] = [];
    await Promise.all(
      Array.from({ length: Math.min(4, availableParallelism()) }, async () => {
        while (cola.length) {
          const q = cola.shift()!;
          await new Promise<void>(ok => {
            const p = spawn(process.execPath, [
              '--import',
              'tsx',
              new URL(import.meta.url).pathname,
              ...q,
              'solo'
            ]);
            let s = '';
            p.stdout.on('data', d => (s += d));
            p.stderr.on('data', d => process.stderr.write(d));
            p.on('close', () => {
              if (s) {
                res.push(JSON.parse(s));
              }

              ok();
            });
          });
        }
      })
    );
    const g = leer();
    let mal = 0;
    for (const c of CANCHAS) {
      const l = res.filter(r => r.id === c.id).sort((a, b) => a.h - b.h);
      if (!l.length) {
        continue;
      }

      g[c.id] ??= [];
      let de = 0;
      console.log(`\n${c.nombre}`);
      for (const r of l) {
        const d = c.hoyos[r.h - 1];
        de += r.b.media - d.par;
        if (r.u) {
          g[c.id][r.h - 1] = r.u.uno;
        } else {
          mal++;
        }

        console.log(
          `  ${r.h} ${d.nombre.padEnd(20)} par ${d.par}  bots ${r.b.media.toFixed(1).padStart(4)} (${(r.b.media - d.par >= 0 ? '+' : '') + (r.b.media - d.par).toFixed(1)})  peor ${String(r.b.peor).padStart(2)}  caídas ${r.b.cae.toFixed(1)}  terminan ${(r.b.listos * 100).toFixed(0)} %  hoyo en uno: bots ${(r.b.unos * 100).toFixed(1)} %, sabiendo el tiro ${r.u ? (r.u.firme * 100).toFixed(0) + ' %' : 'NO APARECE'}`
        );
      }

      console.log(`  en total ${(de >= 0 ? '+' : '') + de.toFixed(1)}`);
    }

    writeFileSync(
      ARCHIVO,
      '{\n' +
        Object.entries(g)
          .map(
            ([k, l]) =>
              `  ${JSON.stringify(k)}: [${Array.from(l, u => JSON.stringify(u ?? null)).join(', ')}]`
          )
          .join(',\n') +
        '\n}\n'
    );
    console.log(mal ? `\nFalta encontrar ${mal} hoyos en uno` : '\nTodos tienen su hoyo en uno');
    process.exitCode = mal ? 1 : 0;
  }
}
