/* Último Hoyo es un modo aparte: sus arenas no pueden aparecer nunca en el golf de siempre, ni en un torneo, ni en un
   sorteo, ni en el menú de canchas */

import { ARENAS, arenaPara } from '../../src/canchas/arenas';
import { CANCHAS } from '../../src/canchas/indice';
import { hoyosTorneo } from '../../src/partida/torneo';
import { azar } from '../../src/comun/azar';
import { comprobar } from '../comun/comprobar';

const deUltimoHoyo = new Set(ARENAS.flatMap(({ hoyos }) => hoyos));
comprobar(
  CANCHAS.every(({ hoyos }) => hoyos.every(hoyo => !deUltimoHoyo.has(hoyo))) &&
    [2, 4].every(cuantos => CANCHAS[arenaPara(cuantos)] === undefined),
  'las arenas de Último Hoyo no están en la lista de canchas'
);

const TORNEOS = 2000;
let salieron = 0;
for (let k = 0; k < TORNEOS; k++) {
  for (const cuantos of [3, 6, 9]) {
    const hoyos = hoyosTorneo(cuantos, azar(k * 7919 + cuantos));
    salieron += hoyos.filter(({ i, hoyo }) => !CANCHAS[i] || deUltimoHoyo.has(CANCHAS[i].hoyos[hoyo])).length;
  }
}

comprobar(salieron === 0, `en ${TORNEOS * 3} torneos sorteados no tocó nunca un hoyo de Último Hoyo`);
