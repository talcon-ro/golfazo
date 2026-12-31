/* Piso Fantasma: lo que no se ve puede sostener a la pelota o no, y mirando no se tiene que poder saber */

import { empujar, nuevaBola } from '../../src/fisica/bola';
import { nuevoEntorno } from '../../src/fisica/entorno';
import { adentro } from '../../src/mundo/geometria';
import { suelo } from '../../src/mundo/suelo';
import type { V3 } from '../../src/comun/tipos';
import type { Mundo } from '../../src/mundo/tipos';
import { sinProblemas } from '../comun/comprobar';
import { HOYOS } from '../comun/hoyos';
import { rodarHastaElFinal } from '../comun/pelotas';
import '../comun/azar';

const PELOTAS_POR_PISO = 12;

/** Un punto cualquiera adentro de un piso */
function puntoDe(contorno: V3[]): V3 {
  const alAzar = (valores: number[]) => {
    const menor = Math.min(...valores);
    return menor + Math.random() * (Math.max(...valores) - menor);
  };
  for (;;) {
    const x = alAzar(contorno.map(punta => punta.x));
    const z = alAzar(contorno.map(punta => punta.z));
    if (adentro(contorno, x, z)) {
      return { x, y: contorno[0].y, z };
    }
  }
}

/** ¿Se cae una pelota apoyada ahí, sin empujarla? */
function seCae(mundo: Mundo, lugar: V3): boolean {
  const bola = nuevaBola(lugar);
  empujar(bola, 0, 0, 0);
  return rodarHastaElFinal(mundo, bola, nuevoEntorno(), { segundos: 4 }).estado === 'caida';
}

const problemas: string[] = [];
let probadas = 0;
for (const { nombre, mundo } of HOYOS) {
  const { pisos } = mundo.datos;
  for (const [i, contorno] of mundo.contornos.entries()) {
    if (!pisos[i].n) {
      continue;
    }

    for (let n = 0; n < PELOTAS_POR_PISO; n++) {
      const lugar = puntoDe(contorno);
      // cerca del borde la puede sostener el piso de al lado
      if (!Number.isNaN(suelo(mundo, lugar.x, lugar.z))) {
        continue;
      }

      probadas++;
      if (!seCae(mundo, lugar)) {
        problemas.push(`${nombre}: el piso falso ${i} sostiene`);
      }
    }
  }

  // con un solo tipo de piso invisible ya se sabría qué es cada uno
  const [hayFantasmas, hayFalsos] = [pisos.some(piso => piso.i), pisos.some(piso => piso.n)];
  if (hayFantasmas !== hayFalsos) {
    problemas.push(`${nombre}: tiene pisos fantasma o falsos, pero no los dos`);
  }

  const invisibles = pisos.filter(piso => piso.i || piso.n).length;
  if (mundo.noSeVen.length !== invisibles) {
    problemas.push(`${nombre}: la mira delata alguno de los que no se ven`);
  }
}

sinProblemas(
  problemas,
  `piso falso: se ve igual que el fantasma y no sostiene (${probadas} pelotas)`,
  probadas > 50
);
