/* Un acelerador puesto en una rampa, o en el quiebre entre la rampa y lo plano, se apoya en el piso y empuja
   siguiendo la pendiente */

import { FISICA } from '../../src/configuracion/fisica';
import { golpear, nuevaBola } from '../../src/fisica/bola';
import { nuevoEntorno } from '../../src/fisica/entorno';
import { paso } from '../../src/fisica/paso';
import { aDatos } from '../../src/mapas/aDatos';
import type { Pieza } from '../../src/mapas/tipos';
import { compilar } from '../../src/mundo/compilar';
import { enImpulso } from '../../src/mundo/impulsos';
import { suelo } from '../../src/mundo/suelo';
import { comprobar } from '../comun/comprobar';
import '../comun/azar';

let peor = 0;
let n = 0;
let lejos = 0;
let floja = 99;
const mal: string[] = [];
const P = (i: number, q: Partial<Pieza>) => ({ i, x: 0, v: 0, h: 0, g: 0, ...q }) as Pieza;
for (const su of [-3, -1.2, -0.4, 0.4, 1.2, 3]) {
  for (const v of [0, -3, 3]) {
    for (const g of [0, 30, 45, 90, 180]) {
      const mundo = compilar(
        aDatos({
          nombre: 'rampa',
          par: 2,
          piezas: [
            P(1, { t: 'recto', v: -7, an: 9, la: 8 }),
            P(2, { t: 'recto', an: 9, la: 6, su }),
            P(3, { t: 'recto', v: 7, h: su, an: 9, la: 8 }),
            P(4, { t: 'salida', v: -10 }),
            P(5, { t: 'hoyo', v: 10 }),
            P(6, { t: 'impulso', v, g, la: 2.4, an: 1.8 })
          ]
        })
      );
      const q = mundo.impulsos[0];
      const e = `sube ${su}, en ${v}, a ${g}°`;
      n++;
      for (let l = -0.48; l <= 0.481; l += 0.08) {
        for (let w = -0.48; w <= 0.481; w += 0.16) {
          const [y] = enImpulso(q, l * q.largo, w * q.ancho);
          const a = l * q.largo;
          const b = w * q.ancho;
          const d = Math.abs(y - suelo(mundo, q.x + q.dx * a + q.dz * b, q.z + q.dz * a - q.dx * b));
          if (d > peor) {
            peor = d;
          }

          if (d > 0.06) {
            mal.push(`${e}: separado del piso ${d.toFixed(2)}`);
          }
        }
      }

      // una pelota que apenas entra tiene que salir rápido por donde apunta, sin despegar ni quedarse
      const bola = nuevaBola({ x: q.x - q.dx * 1.1, y: enImpulso(q, -1.1, 0)[0], z: q.z - q.dz * 1.1 });
      const entorno = nuevoEntorno(0);
      golpear(bola, q.dx, q.dz, 0.05, {});
      let toco = false;
      let vm = 0;
      for (let k = 0; k < 120; k++) {
        paso(mundo, bola, entorno, evento => {
          if (evento.tipo === 'impulso') {
            toco = true;
          }
        });
        entorno.t += FISICA.PASO;
        const l = (bola.p.x - q.x) * q.dx + (bola.p.z - q.z) * q.dz;
        if (l > q.largo / 2) {
          break;
        }

        vm = Math.max(vm, (bola.v.x * q.dx + bola.v.z * q.dz) * Math.hypot(1, enImpulso(q, l, 0)[1]));
        lejos = Math.max(lejos, bola.p.y - bola.r - enImpulso(q, l, 0)[0]);
      }

      floja = Math.min(floja, vm);
      if (!toco) {
        mal.push(`${e}: no la tomó`);
      }

      if (vm < 12) {
        mal.push(`${e}: sale a ${vm.toFixed(1)}`);
      }
    }
  }
}

comprobar(
  !mal.length,
  `aceleradores en pendiente: ${n} casos, separados del piso ${peor.toFixed(3)} como mucho, y la pelota sale por lo menos a ${floja.toFixed(1)} sin levantarse más de ${lejos.toFixed(2)}${mal.length ? ': ' + [...new Set(mal)].slice(0, 6).join('; ') : ''}`
);
