/* Cada hoyo del juego admite hoyo en uno sin poderes, y cada cancha conserva su carácter.
   Repite los tiros guardados en unos.json, también en espejo, y los vuelve a hacer con pulso humano. Si un hoyo cambió y su tiro ya no entra: npm run unos -- <cancha> <hoyo>
   Uso: tsx pruebas/unos.ts [cancha] */

import { enUno, leer } from '../herramientas/unos';
import { normal } from '../src/bots/planear';
import { CANCHAS } from '../src/canchas/indice';
import type { DatosHoyo } from '../src/canchas/tipos';
import { nuevaBola } from '../src/fisica/bola';
import { nuevoEntorno } from '../src/fisica/entorno';
import { simular } from '../src/fisica/simular';
import { compilar } from '../src/mundo/compilar';
import { espejar } from '../src/mundo/espejar';
import './comun/azar';

const solo = process.argv[2];
const tiros = leer();
const mal: string[] = [];
let n = 0;
let peor = 1;
let cual = '';
for (const c of CANCHAS) {
  if (!solo || c.id === solo) {
    for (const [i, d] of c.hoyos.entries()) {
      const u = tiros[c.id]?.[i];
      const q = `${c.id} ${i + 1}`;
      n++;
      if (!u) {
        mal.push(`${q}: falta su tiro de hoyo en uno`);
        continue;
      }

      for (const esp of [false, true]) {
        const m = compilar(esp ? espejar(d) : d);
        const va = (a: number, f: number, t: number) => {
          const x = esp ? Math.PI - a : a;
          return enUno(
            m,
            simular(
              m,
              nuevaBola(m.salida),
              Math.cos(x),
              -Math.sin(x),
              Math.min(1, f),
              {},
              nuevoEntorno(Math.max(0, t))
            )
          );
        };

        if (!esp && !va(...u)) {
          mal.push(`${q}: el tiro guardado ya no entra`);
          break;
        }

        const tanda = (cuantos: number) => {
          let k = 0;
          for (let j = 0; j < cuantos; j++) {
            if (va(u[0] + normal() * 0.012, u[1] * (1 + normal() * 0.025), u[2] + normal() * 0.1)) {
              k++;
            }
          }

          return k / cuantos;
        };

        let r = tanda(200);
        if (r < 0.1) {
          r = tanda(2000);
        } // cerca del mínimo, 200 tiros no alcanzan para saber: el azar solo da vuelta el resultado

        if (r < 0.04) {
          mal.push(
            `${q}${esp ? ' en espejo' : ''}: con pulso humano entra el ${(r * 100).toFixed(1)} %, y el mínimo es 4 %`
          );
        }

        if (r < peor) {
          peor = r;
          cual = q;
        }
      }
    }
  }
}
console.log(
  `${mal.length ? '✗' : '✓'} hoyo en uno: ${n} hoyos, todos con un tiro que entra sin poderes, también en espejo. Sabiendo el tiro, el más difícil es ${cual} (entra ${(peor * 100).toFixed(0)} de cada 100)${mal.length ? ': ' + mal.join('; ') : ''}`
);
// el protagonista de cada cancha está en sus seis hoyos, y no aparece en las otras
type Lista = keyof DatosHoyo;
const hay = (d: DatosHoyo, k: Lista) => (d[k] as unknown[] | undefined)?.length ?? 0;
const raro: string[] = [];
const CARACTER: Record<string, { tiene: (d: DatosHoyo) => boolean; ajeno: Lista[] }> = {
  rebote: {
    tiene: d => hay(d, 'bumpers') > 1,
    ajeno: ['trampolines', 'ventiladores', 'portales', 'moviles', 'aspas']
  },
  salto: { tiene: d => hay(d, 'trampolines') > 0, ajeno: ['ventiladores', 'portales', 'moviles', 'aspas'] },
  ventolera: {
    tiene: d => hay(d, 'ventiladores') > 0,
    ajeno: ['trampolines', 'portales', 'moviles', 'aspas']
  },
  neon: {
    tiene: d => hay(d, 'moviles') + hay(d, 'aspas') > 0,
    ajeno: ['trampolines', 'ventiladores', 'portales', 'bumpers']
  },
  puertas: { tiene: d => hay(d, 'portales') > 0, ajeno: ['trampolines', 'ventiladores', 'moviles'] },
  rosquilla: {
    tiene: d => hay(d, 'impulsos') > 0 && hay(d, 'cajas') + hay(d, 'moviles') > 0,
    ajeno: ['trampolines', 'ventiladores', 'portales']
  },
  jardin: { tiene: d => hay(d, 'muros') > 2, ajeno: ['portales'] },
  cascada: { tiene: d => (d.suma?.length ?? 0) === 5, ajeno: ['trampolines', 'portales'] }
};
for (const c of CANCHAS) {
  if (CARACTER[c.id] && (!solo || c.id === solo)) {
    for (const [i, d] of c.hoyos.entries()) {
      const k = CARACTER[c.id];
      if (!k.tiene(d)) {
        raro.push(`${c.id} ${i + 1} no tiene su pieza`);
      }

      for (const a of k.ajeno) {
        if (hay(d, a)) {
          raro.push(`${c.id} ${i + 1} usa ${a}`);
        }
      }
    }
  }
}
console.log(
  `${raro.length ? '✗' : '✓'} carácter: cada cancha tiene su pieza en los seis hoyos y no usa las de las otras${raro.length ? ': ' + raro.join('; ') : ''}`
);
process.exitCode = mal.length || raro.length ? 1 : 0;
