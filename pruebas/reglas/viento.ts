/* Wind es un chorro fino, del ancho de una hélice, que llega hasta el final del mapa: se lleva a las quietas
   que toca, también en la salida, hasta que algo las ataja, y no mueve a las de al lado */

import { CANCHAS } from '../../src/canchas/indice';
import { FISICA } from '../../src/configuracion/fisica';
import { MEDIDAS } from '../../src/configuracion/medidas';
import { nuevaBola } from '../../src/fisica/bola';
import { enChorro, nuevoEntorno } from '../../src/fisica/entorno';
import { acomodar } from '../../src/fisica/lugares';
import { laLleva, simular } from '../../src/fisica/simular';
import { distNav } from '../../src/mundo/navegar';
import { copaCerca, suelo } from '../../src/mundo/suelo';
import type { Mundo } from '../../src/mundo/tipos';
import { usarPoder } from '../../src/partida/poderes';
import { comprobar } from '../comun/comprobar';
import { HOYOS } from '../comun/hoyos';
import { correr, partidaNueva } from '../comun/partida';
import '../comun/azar';

let n = 0;
let afuera = 0;
let aspas = 0;
let mov = 0;
let cae = 0;
let media = 0;
let peor = 0;
const mal: string[] = [];
for (let c = 0; c < CANCHAS.length; c++) {
  for (let h = 0; h < CANCHAS[c].hoyos.length; h++) {
    for (let k = 0; k < 4; k++) {
      const { p, l } = partidaNueva(4, { c, h, turnos: k === 3 });
      const mundo = p.mundo;
      const en0 = p.entorno;
      const dir = (k * Math.PI) / 2 + 0.35 + h;
      p.entorno = nuevoEntorno();
      p.jugadores.forEach((j, i) => {
        if (!i) {
          return;
        }

        let q = { x: 0, z: 0 };
        let y = NaN;
        do {
          q = {
            x: mundo.caja.x0 + Math.random() * (mundo.caja.x1 - mundo.caja.x0),
            z: mundo.caja.z0 + Math.random() * (mundo.caja.z1 - mundo.caja.z0)
          };
          y = suelo(mundo, q.x, q.z);
        } while (Number.isNaN(y) || !(distNav(mundo.nav, q.x, q.z) < Infinity));

        j.salio = true;
        Object.assign(j.bola.p, { x: q.x, y: y + MEDIDAS.RADIO_PELOTA, z: q.z });
        acomodar(mundo, j.bola);
      });
      p.entorno = en0;
      const donde = `${CANCHAS[c].id} ${h + 1}`;
      const antes = p.jugadores.map(j => ({ ...j.bola.p }));
      p.turno = p.config.turnos ? p.jugadores[0] : null;
      p.jugadores[0].poderes = ['wind'];
      const o = antes[k];
      usarPoder(p, p.jugadores[0], 0, {
        dir,
        p: { x: o.x - Math.cos(dir) * 2, y: o.y, z: o.z + Math.sin(dir) * 2 }
      });
      if (!p.entorno.rafagas.length) {
        mal.push(`${donde}: no sopla`);
        continue;
      }

      const toca = antes.map(q => enChorro(p.entorno.rafagas[0], q));
      const T = [0, 0, 0, 0];
      if (!toca[k]) {
        mal.push(`${donde}: no llega a la pelota elegida`);
      }

      for (let t = 0; t < 27; t += FISICA.PASO) {
        p.paso();
        p.jugadores.forEach((j, i) => {
          if (j.fase === 'rueda') {
            T[i] = t;
          }
        });
      }

      p.jugadores.forEach((j, i) => {
        const cayo = l.some(aviso => aviso.a === 'caida' && aviso.j === j);
        const d = Math.hypot(j.bola.p.x - antes[i].x, j.bola.p.z - antes[i].z);
        if (l.some(aviso => aviso.a === 'empuje' && aviso.j === j && aviso.por === 'aspa')) {
          aspas++;
          return;
        }

        if (!toca[i]) {
          afuera++;
          if (d > 0.01 || cayo) {
            mal.push(`${donde}: movió una que estaba afuera del chorro`);
          }

          return;
        }

        n++;
        media += T[i];
        peor = Math.max(peor, T[i]);
        if (cayo) {
          cae++;
        }

        if (d > 0.3 || cayo) {
          mov++;
        }

        if (j.golpes > (j.embocada ? 1 + copaCerca(mundo, j.bola.p).suma : 0)) {
          mal.push(`${donde}: le sumó ${j.golpes} golpes`);
        }

        if (j.fase === 'rueda' && T[i] > 26) {
          mal.push(`${donde}: sigue rodando a los 27 s`);
        }

        if (
          j.fase === 'apunta' &&
          !j.vecesQueLaLlevo &&
          enChorro(p.entorno.rafagas[0], j.bola.p) &&
          laLleva(mundo, j.bola, p.entorno)
        ) {
          mal.push(`${donde}: quedó una sin mover en ${j.bola.p.x.toFixed(1)}, ${j.bola.p.z.toFixed(1)}`);
        }
      });
      correr(p, 4);
      if (p.entorno.rafagas.length) {
        mal.push(`${donde}: no para de soplar`);
      }

      if (p.jugadores.some(j => j.fase === 'rueda')) {
        correr(p, 6);
        if (p.jugadores.some(j => j.fase === 'rueda')) {
          mal.push(`${donde}: sin viento sigue rodando`);
        }
      }
    }
  }
}

comprobar(
  !mal.length && mov > n * 0.75 && afuera > n,
  `Wind: ${n} pelotas quietas en el chorro en ${HOYOS.length} hoyos, ${mov} se las llevó el viento y al resto la atajaba algo; ${afuera} de afuera, ninguna se movió; ${aspas} en el camino de un aspa o un bloque no cuentan; ${cae} cayeron al vacío, sin sumar golpes. Frenan a los ${(media / n).toFixed(1)} s de media, la peor a los ${peor.toFixed(0)}${mal.length ? ': ' + mal.slice(0, 6).join('; ') : ''}`
);
{
  // un tiro cruzado se corre; caerse por el viento no se repite
  const plano: Mundo = HOYOS[0].m;
  const entorno = nuevoEntorno();
  const s = plano.salida;
  const h = plano.hoyos[0];
  const l = Math.hypot(h.x - s.x, h.z - s.z);
  const ux = (h.x - s.x) / l;
  const uz = (h.z - s.z) / l;
  let min = 9;
  for (const lado of [1, -1]) {
    entorno.rafagas = [{ dx: -uz * lado, dz: ux * lado, fuerza: 6, fin: 99, de: 0 }];
    const A = simular(plano, nuevaBola(s), ux, uz, 0.3, {}, nuevoEntorno()).b.p;
    const B = simular(plano, nuevaBola(s), ux, uz, 0.3, {}, entorno).b.p;
    min = Math.min(min, (B.x - A.x) * -uz * lado + (B.z - A.z) * ux * lado);
  }

  comprobar(min > 0.3, `Wind: un tiro corto se corre ${min.toFixed(2)} hacia donde sopla`);
}

{
  // el aire mide lo mismo que la hélice, en los ventiladores y en el poder
  const f = { dx: 1, dz: 0, fuerza: 6, fin: 9, de: 0, x: 0, z: 0 };
  const en = (x: number, z: number) => enChorro(f, { x, y: 0, z });
  comprobar(
    en(0.1, 0) &&
      en(80, 1) &&
      en(80, -1) &&
      !en(5, 1.2) &&
      !en(5, -1.2) &&
      !en(-0.1, 0) &&
      CANCHAS.every(c =>
        c.hoyos.every(datos => (datos.ventiladores ?? []).every(v => v[4] === MEDIDAS.ANCHO_VIENTO))
      ),
    `viento: el chorro mide ${MEDIDAS.ANCHO_VIENTO} de ancho en todos los ventiladores y en Wind, y Wind llega hasta el final`
  );
}
