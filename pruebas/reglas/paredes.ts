/* Tiros al azar con bumpers apretados contra las paredes: nada las atraviesa ni queda atrapado */

import { CANCHAS } from '../../src/canchas/indice';
import { FISICA } from '../../src/configuracion/fisica';
import { VIDAS_DEL_BUMPER } from '../../src/configuracion/reglas';
import { copiaBola, golpear, nuevaBola } from '../../src/fisica/bola';
import { nuevoEntorno } from '../../src/fisica/entorno';
import { acomodar } from '../../src/fisica/lugares';
import { paso } from '../../src/fisica/paso';
import { enCaja } from '../../src/mundo/geometria';
import { distNav } from '../../src/mundo/navegar';
import { suelo } from '../../src/mundo/suelo';
import { apuntarLugar } from '../../src/partida/lugares';
import { comprobar } from '../comun/comprobar';
import { partidaNueva } from '../comun/partida';
import '../comun/azar';

let n = 0;
let cruces = 0;
let atrap = 0;
let tMax = 0;
const mal: string[] = [];
for (const [c, C] of CANCHAS.entries()) {
  for (let h = 0; h < C.hoyos.length; h++) {
    const { p } = partidaNueva(1, { c, h });
    const mundo = p.mundo;
    const j = p.jugadores[0];
    const entorno = nuevoEntorno();
    for (let k = 0; k < 14; k++) {
      const q = apuntarLugar(p, j, 'bumper', {
        x: mundo.caja.x0 + Math.random() * (mundo.caja.x1 - mundo.caja.x0),
        y: 0,
        z: mundo.caja.z0 + Math.random() * (mundo.caja.z1 - mundo.caja.z0)
      });
      if (q.mal) {
        continue;
      }

      const u = { id: k, tipo: k % 3 ? 'bumper' : 'negro', p: q.p, golpes: 0, de: 0 } as never;
      p.entorno.puestos.push(u);
    }

    let bola = nuevaBola(mundo.salida);
    for (let k = 0; k < 90; k++) {
      entorno.puestos = p.entorno.puestos.map(q => ({ ...q, golpes: 0 }));
      entorno.t = Math.random() * 16;
      const q = copiaBola(bola);
      const a = Math.random() * 6.283;
      n++;
      golpear(q, Math.cos(a), Math.sin(a), 0.1 + Math.random() * 0.9, {});
      let r;
      let cr = false;
      do {
        const px = q.p.x;
        const pz = q.p.z;
        r = paso(mundo, q, entorno, evento => {
          if (evento.tipo === 'puesto') {
            const i = entorno.puestos.findIndex(x => x.id === evento.id);
            if (i >= 0 && ++entorno.puestos[i].golpes >= VIDAS_DEL_BUMPER) {
              entorno.puestos.splice(i, 1);
            }
          }
        });
        entorno.t += FISICA.PASO;
        if (
          r === 'rueda' &&
          q.p.y < suelo(mundo, q.p.x, q.p.z) + 0.35 &&
          Math.hypot(px - q.p.x, pz - q.p.z) < 0.5
        ) {
          for (const caja of mundo.cajas) {
            const [u, y] = enCaja(caja, q.p.x, q.p.z);
            if (Math.abs(u) < caja.ancho / 2 && Math.abs(y) < caja.largo / 2) {
              cr = true;
            }
          }
        }
      } while (r === 'rueda');

      tMax = Math.max(tMax, q.t);
      if (cr) {
        cruces++;
        mal.push(`${C.id} ${h + 1}`);
      }

      if (r === 'quieta') {
        acomodar(mundo, q);
        if (!(distNav(mundo.nav, q.p.x, q.p.z) < Infinity)) {
          atrap++;
          mal.push(`${C.id} ${h + 1} atrapada`);
        }

        bola = q;
      } else {
        bola = nuevaBola(mundo.salida);
      }
    }
  }
}

comprobar(
  !cruces && !atrap,
  `paredes: ${n} tiros entre bumpers pegados a las paredes, ${cruces} las cruzaron y ${atrap} quedaron atrapadas. El más largo, ${tMax.toFixed(1)} s${mal.length ? ' | ' + [...new Set(mal)].slice(0, 8).join('; ') : ''}`
);
