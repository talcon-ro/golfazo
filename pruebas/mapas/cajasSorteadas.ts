/* Las cajas "?" cambian de lugar de una partida a otra. En los 96 hoyos, derechos y en espejo: están todas, se llega a
   cada una, ninguna molesta la salida ni el hoyo, y con la misma semilla caen siempre igual (si no, en línea cada equipo
   vería otra cosa) */

import { CANCHAS } from '../../src/canchas/indice';
import { MEDIDAS } from '../../src/configuracion/medidas';
import { ocupado } from '../../src/fisica/entradas';
import { repartirCajas } from '../../src/mapas/repartirCajas';
import { compilar } from '../../src/mundo/compilar';
import { espejar } from '../../src/mundo/espejar';
import { distNav } from '../../src/mundo/navegar';
import { sueloALaVista } from '../../src/mundo/suelo';
import type { Mundo } from '../../src/mundo/tipos';
import { sinProblemas } from '../comun/comprobar';

const SEMILLAS = [1, 77, 4021, 900001];

/** Lo que está mal en un reparto */
function revisar(mundo: Mundo, cuantas: number, semilla: number): string[] {
  const cajas = repartirCajas(mundo, cuantas, semilla);
  const nuevas = cajas.filter(caja => !mundo.bloques.includes(caja));
  const mal = nuevas.flatMap(({ x, y, z }) => [
    distNav(mundo.nav, x, z) === Infinity ? 'una caja donde no se puede llegar' : [],
    Number.isNaN(sueloALaVista(mundo, x, z)) ? 'una caja en el aire' : [],
    ocupado(mundo, [], x, z, y, MEDIDAS.RADIO_PELOTA) ? 'una caja metida en un obstáculo' : [],
    [mundo.salida, ...mundo.hoyos].some(lugar => Math.hypot(lugar.x - x, lugar.z - z) < 1.5)
      ? 'una caja pegada a la salida o al hoyo'
      : []
  ]);
  if (cajas.length < mundo.bloques.length) {
    mal.push('faltan cajas');
  }

  if (JSON.stringify(cajas) !== JSON.stringify(repartirCajas(mundo, cuantas, semilla))) {
    mal.push('la misma semilla dio otro reparto');
  }

  return mal.flat();
}

const problemas: string[] = [];
let quietas = 0;
let total = 0;
for (const { id, hoyos } of CANCHAS) {
  hoyos.forEach((hoyo, i) => {
    for (const datos of [hoyo, espejar(hoyo)]) {
      const mundo = compilar(datos);
      const cuantas = mundo.bloques.length;
      for (const semilla of SEMILLAS) {
        const mal = [...revisar(mundo, cuantas, semilla), ...revisar(mundo, cuantas * 2, semilla)];
        problemas.push(...mal.map(que => `${id} ${i + 1}: ${que}`));
        const cajas = repartirCajas(mundo, cuantas, semilla);
        total += cuantas;
        quietas += mundo.noSeVen.length ? 0 : cajas.filter(caja => mundo.bloques.includes(caja)).length;
      }
    }
  });
}

sinProblemas(
  problemas,
  `cajas sorteadas: ${total} repartidas en los hoyos de las ${CANCHAS.length} canchas, derechos y en espejo; ${quietas} quedaron donde siempre`,
  quietas < total * 0.05
);
