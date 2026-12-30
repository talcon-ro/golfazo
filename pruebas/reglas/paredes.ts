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
    const m = p.mundo;
    const j = p.jugadores[0];
    const en = nuevoEntorno();
    for (let k = 0; k < 14; k++) {
      const q = apuntarLugar(p, j, 'bumper', {
        x: m.caja.x0 + Math.random() * (m.caja.x1 - m.caja.x0),
        y: 0,
        z: m.caja.z0 + Math.random() * (m.caja.z1 - m.caja.z0)
      });
      if (q.mal) {
        continue;
      }

      const u = { id: k, tipo: k % 3 ? 'bumper' : 'negro', p: q.p, golpes: 0, de: 0 } as never;
      p.entorno.puestos.push(u);
    }

    let b = nuevaBola(m.salida);
    for (let k = 0; k < 90; k++) {
      en.puestos = p.entorno.puestos.map(q => ({ ...q, golpes: 0 }));
      en.t = Math.random() * 16;
      const q = copiaBola(b);
      const a = Math.random() * 6.283;
      n++;
      golpear(q, Math.cos(a), Math.sin(a), 0.1 + Math.random() * 0.9, {});
      let r;
      let cr = false;
      do {
        const px = q.p.x;
        const pz = q.p.z;
        r = paso(m, q, en, e => {
          if (e.tipo === 'puesto') {
            const i = en.puestos.findIndex(x => x.id === e.id);
            if (i >= 0 && ++en.puestos[i].golpes >= VIDAS_DEL_BUMPER) {
              en.puestos.splice(i, 1);
            }
          }
        });
        en.t += FISICA.PASO;
        if (
          r === 'rueda' &&
          q.p.y < suelo(m, q.p.x, q.p.z) + 0.35 &&
          Math.hypot(px - q.p.x, pz - q.p.z) < 0.5
        ) {
          for (const w of m.cajas) {
            const [u, y] = enCaja(w, q.p.x, q.p.z);
            if (Math.abs(u) < w.ancho / 2 && Math.abs(y) < w.largo / 2) {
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
        acomodar(m, q);
        if (!(distNav(m.nav, q.p.x, q.p.z) < Infinity)) {
          atrap++;
          mal.push(`${C.id} ${h + 1} atrapada`);
        }

        b = q;
      } else {
        b = nuevaBola(m.salida);
      }
    }
  }
}

comprobar(
  !cruces && !atrap,
  `paredes: ${n} tiros entre bumpers pegados a las paredes, ${cruces} las cruzaron y ${atrap} quedaron atrapadas. El más largo, ${tMax.toFixed(1)} s${mal.length ? ' | ' + [...new Set(mal)].slice(0, 8).join('; ') : ''}`
);
