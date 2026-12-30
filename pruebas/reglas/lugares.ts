/* Los poderes van justo donde se apunta: nunca se corren
   solos. Donde no entran, o taparían un hoyo, no se puede */

import { CANCHAS } from '../../src/canchas/indice';
import { MEDIDAS } from '../../src/configuracion/medidas';
import type { IdPoder } from '../../src/configuracion/poderes';
import { nuevaBola } from '../../src/fisica/bola';
import { nuevoEntorno } from '../../src/fisica/entorno';
import { entradas } from '../../src/fisica/entradas';
import { simular } from '../../src/fisica/simular';
import { suelo } from '../../src/mundo/suelo';
import { apuntarLugar, motivoNoLugar } from '../../src/partida/lugares';
import { usarPoder } from '../../src/partida/poderes';
import { comprobar } from '../comun/comprobar';
import { HOYOS } from '../comun/hoyos';
import { partidaNueva } from '../comun/partida';
import '../comun/azar';

const PUNTO: IdPoder[] = ['bumper', 'negro', 'tornado', 'teleport'];

const no: string[] = [];
const vale: Record<string, number> = {};
const total: Record<string, number> = {};
const R = MEDIDAS.RADIO_HOYO + MEDIDAS.RADIO_BUMPER + MEDIDAS.RADIO_PELOTA;
let n = 0;
let ms = 0;
let peor = 0;
let pegados = 0;
let puestos = 0;
let tiros = 0;
let entran = 0;
for (const [c, C] of CANCHAS.entries()) {
  for (let h = 0; h < C.hoyos.length; h++) {
    const { p } = partidaNueva(1, { c, h });
    const j = p.jugadores[0];
    const mundo = p.mundo;
    const H0 = mundo.hoyos[0];
    const q = `${C.id} ${h + 1}`;
    j.salio = true;
    const enCopa = (x: number, z: number) =>
      mundo.hoyos.find(o => Math.hypot(o.x - x, o.z - z) < MEDIDAS.RADIO_HOYO + 0.06);
    const prueba = (id: IdPoder, x: number, z: number, donde: string) => {
      if (id === 'teleport') {
        const y = suelo(mundo, x + 0.9, z);
        Object.assign(j.bola.p, {
          x: x + 0.9,
          y: !Number.isNaN(y) ? y + MEDIDAS.RADIO_PELOTA : H0.y + MEDIDAS.RADIO_PELOTA,
          z
        });
      }

      const t0 = performance.now();
      const l = apuntarLugar(p, j, id, { x, y: H0.y, z });
      const t = performance.now() - t0;
      ms += t;
      peor = Math.max(peor, t);
      n++;
      total[id] = (total[id] ?? 0) + 1;
      if (!l.mal) {
        vale[id] = (vale[id] ?? 0) + 1;
      }

      const D = (id === 'teleport' && !l.mal && enCopa(x, z)) || { x, z };
      if (l.p.x !== D.x || l.p.z !== D.z || Number.isNaN(l.p.y)) {
        no.push(`${q} ${id} ${donde}: se corrió a ${l.p.x.toFixed(2)}, ${l.p.z.toFixed(2)}`);
      }

      j.poderes = [id];
      const pone = l.mal ? usarPoder(p, j, 0, { p: l.p }) : false;
      if (pone) {
        no.push(`${q} ${id} ${donde}: se pudo poner igual (${l.mal})`);
      }
    };

    for (const id of PUNTO) {
      for (const d of [0, 0.3, 0.6, 0.8, 1, 1.5]) {
        for (let k = 0; k < 8; k++) {
          prueba(id, H0.x + Math.cos(k * 0.785) * d, H0.z + Math.sin(k * 0.785) * d, `a ${d} del hoyo`);
        }
      }

      for (let x = mundo.caja.x0; x < mundo.caja.x1; x += 1.13) {
        for (let z = mundo.caja.z0; z < mundo.caja.z1; z += 1.13) {
          if (suelo(mundo, x, z) === suelo(mundo, x, z)) {
            prueba(id, x, z, `en ${x.toFixed(1)}, ${z.toFixed(1)}`);
          }
        }
      }

      prueba(id, mundo.salida.x, mundo.salida.z, 'en la salida');
    }

    // contra el hoyo: un pelito más cerca de lo permitido, nunca; un pelito más lejos, siempre que haya piso y nada en el medio
    for (const H of mundo.hoyos) {
      for (let k = 0; k < 24; k++) {
        for (const id of ['bumper', 'negro'] as IdPoder[]) {
          const a = (k * Math.PI) / 12;
          const P = (d: number) => [H.x + Math.cos(a) * d, H.z + Math.sin(a) * d] as const;
          if (!motivoNoLugar(p, j, id, ...P(R - 0.01))) {
            no.push(`${q}: ${id} encima del hoyo`);
          }

          const w = motivoNoLugar(p, j, id, ...P(R + 0.01));
          if (!w) {
            pegados++;
          }
        }
      }
    }

    // siete bumpers tirados a propósito contra el hoyo, donde se pueda: siempre queda una entrada, y una pelota tirada por ahí emboca (en una loma hay que apuntar un poquito al costado)
    for (const id of ['bumper', 'negro'] as IdPoder[]) {
      p.entorno.puestos = [];
      for (let k = 0; k < 160 && p.entorno.puestos.length < 7; k++) {
        const a = Math.random() * 6.283;
        const d = R + Math.random() * 0.5;
        const x = H0.x + Math.cos(a) * d;
        const z = H0.z + Math.sin(a) * d;
        const l = apuntarLugar(p, j, id, { x, y: 0, z });
        if (!l.mal) {
          p.entorno.puestos.push({ id: 50 + k, tipo: id as 'bumper', p: l.p, golpes: 0, de: 0 });
          puestos++;
        }
      }

      const E0 = entradas(mundo, []);
      const E = entradas(
        mundo,
        p.entorno.puestos.map(puesto => puesto.p)
      );
      E.forEach((e, k) => {
        if (E0[k].rumbos.length && !e.rumbos.length) {
          no.push(`${q}: siete ${id} cerraron la copa ${k + 1}`);
        }
      });
      if (
        E[0].rumbos.length &&
        !mundo.aspas.length &&
        !mundo.moviles.length &&
        !mundo.ventiladores.length &&
        !mundo.impulsos.length
      ) {
        tiros++;
        if (
          E[0].rumbos.some(([x, z]) =>
            [0, 0.05, -0.05, 0.1, -0.1, 0.16, -0.16, 0.24, -0.24].some(g =>
              [0.12, 0.16, 0.2, 0.25, 0.3, 0.4].some(f => {
                const bola = nuevaBola({
                  x: H0.x + x * 1.9,
                  y: suelo(mundo, H0.x + x * 1.9, H0.z + z * 1.9),
                  z: H0.z + z * 1.9
                });
                const entorno = nuevoEntorno(0);
                entorno.puestos = p.entorno.puestos.map(puesto => ({ ...puesto }));
                return (
                  !Number.isNaN(bola.p.y) &&
                  simular(
                    mundo,
                    bola,
                    z * Math.sin(g) - x * Math.cos(g),
                    -z * Math.cos(g) - x * Math.sin(g),
                    f,
                    {},
                    entorno
                  ).fin === 'hoyo'
                );
              })
            )
          )
        ) {
          entran++;
        } else {
          no.push(`${q}: con siete ${id} no hay cómo embocar`);
        }
      }
    }

    p.entorno.puestos = [];
  }
}

comprobar(
  !no.length && pegados > 1000,
  `lugares: ${n} puntos en los ${HOYOS.length} hoyos, siempre justo donde se apunta; ${pegados} pegados al borde de una copa (a ${R.toFixed(2)} del centro) y ${puestos} de a siete alrededor: la pelota emboca en ${entran} de ${tiros}. ${no.length} mal${no.length ? ': ' + no.slice(0, 8).join('; ') : ''}. ${(ms / n).toFixed(3)} ms por punto, el peor ${peor.toFixed(1)}`
);
console.log(
  '  se puede poner en: ' + PUNTO.map(id => `${id} ${((vale[id] / total[id]) * 100).toFixed(0)} %`).join(', ')
);
