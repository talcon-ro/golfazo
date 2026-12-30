/* Un bumper encima de una pelota quieta la corre, sin golpes de más y sin trabarla */

import { CANCHAS } from '../../src/canchas/indice';
import { MEDIDAS } from '../../src/configuracion/medidas';
import type { IdPoder } from '../../src/configuracion/poderes';
import { nuevaBola } from '../../src/fisica/bola';
import { acomodar } from '../../src/fisica/lugares';
import { suelo } from '../../src/mundo/suelo';
import { apuntarLugar } from '../../src/partida/lugares';
import { usarPoder } from '../../src/partida/poderes';
import { comprobar } from '../comun/comprobar';
import { correr, partidaNueva } from '../comun/partida';
import '../comun/azar';

let n = 0;
let corridas = 0;
let rotos = 0;
const mal: string[] = [];
for (const [c, C] of CANCHAS.entries()) {
  for (let h = 0; h < C.hoyos.length; h++) {
    for (let k = 0; k < 6; k++) {
      const tee = k < 2;
      const { p, l } = partidaNueva(tee ? 4 : 2, { c, h });
      const mundo = p.mundo;
      const a = p.jugadores[0];
      const b = p.jugadores[1];
      for (const j of p.jugadores) {
        j.reloj = 1e6;
      }

      if (!tee) {
        const x = mundo.caja.x0 + Math.random() * (mundo.caja.x1 - mundo.caja.x0);
        const z = mundo.caja.z0 + Math.random() * (mundo.caja.z1 - mundo.caja.z0);
        const q = apuntarLugar(p, b, 'bumper', { x, y: 0, z });
        if (q.mal) {
          k--;
          continue;
        }

        b.salio = true;
        const o = Math.random() * 6.3;
        const d = Math.random() * 0.5;
        const bola = nuevaBola(
          {
            x: q.p.x + Math.cos(o) * d,
            y: suelo(mundo, q.p.x + Math.cos(o) * d, q.p.z + Math.sin(o) * d),
            z: q.p.z + Math.sin(o) * d
          },
          1
        );
        if (Number.isNaN(bola.p.y) || acomodar(mundo, bola)) {
          k--;
          continue;
        }

        b.bola = bola;
      }

      const id: IdPoder = k % 2 ? 'negro' : 'bumper';
      const q = apuntarLugar(p, a, id, { ...b.bola.p });
      if (q.mal) {
        k--;
        continue;
      }

      n++;
      a.poderes = [id];
      if (!usarPoder(p, a, 0, { p: q.p })) {
        mal.push(`${C.id} ${h + 1} no se pudo`);
        continue;
      }

      correr(p, 0.1);
      if (l.some(aviso => aviso.a === 'empuje' && aviso.por === 'bumper')) {
        corridas++;
      }

      if (l.some(aviso => aviso.a === 'rompe')) {
        rotos++;
      }

      correr(p, 25);
      for (let i = 0; i < 25 && p.jugadores.some(j => j.fase === 'rueda' || j.fase === 'cae'); i++) {
        correr(p, 1);
      } // un aspa la puede estar corriendo justo ahora

      for (const j of p.jugadores) {
        const P = j.bola.p;
        if (j.fase !== 'apunta' && j.fase !== 'listo') {
          mal.push(`${C.id} ${h + 1} sigue ${j.fase}`);
        } else if (j.golpes > 0 && !j.embocada) {
          mal.push(`${C.id} ${h + 1} sumó ${j.golpes}`);
        } else if (
          j.fase === 'apunta' &&
          p.entorno.puestos.some(
            ({ p: bumper }) =>
              Math.hypot(bumper.x - P.x, bumper.z - P.z) < MEDIDAS.RADIO_BUMPER + j.bola.r - 0.05 &&
              Math.abs(bumper.y - P.y + j.bola.r) < 0.3
          )
        ) {
          mal.push(`${C.id} ${h + 1} quedó adentro`);
        }
      }
    }
  }
}

comprobar(
  !mal.length,
  `encima: ${n} bumpers sobre pelotas quietas, ${corridas} las corrieron y ${rotos} se rompieron por falta de lugar${mal.length ? ' | MAL ' + mal.length + ': ' + mal.slice(0, 8).join('; ') : ''}`
);
