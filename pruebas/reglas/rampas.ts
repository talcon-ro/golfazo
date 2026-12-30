/* Una pelota apoyada en cualquier punto de cualquier rampa tiene que irse para abajo y terminar en un piso
   plano, en el hoyo o afuera */

import { empujar, nuevaBola } from '../../src/fisica/bola';
import { nuevoEntorno } from '../../src/fisica/entorno';
import type { Mundo } from '../../src/mundo/tipos';
import { sinProblemas } from '../comun/comprobar';
import { HOYOS } from '../comun/hoyos';
import { apoyoEn } from '../comun/lugares';
import { rodarHastaElFinal } from '../comun/pelotas';
import { conTope, enPlena, recostada } from '../comun/rampas';
import '../comun/azar';

/** Cada cuántos metros se suelta una pelota */
const CADA = 0.61;

/** Un bloque cerca, o uno que se mueve, la podría sostener */
const algoLaSostiene = (mundo: Mundo, x: number, z: number) =>
  mundo.moviles.length > 0 ||
  mundo.cajas.some(caja => Math.hypot(caja.x - x, caja.z - z) < Math.max(caja.ancho, caja.largo));

/** Suelta una pelota sin empujarla. Devuelve si quedó frenada en la pendiente y si le costó arrancar */
function soltar(mundo: Mundo, x: number, z: number) {
  const bola = nuevaBola(apoyoEn(mundo, x, z));
  const entorno = nuevoEntorno();
  let arranco = Infinity;
  empujar(bola, 0, 0, 0);
  const { estado } = rodarHastaElFinal(mundo, bola, entorno, {
    segundos: 30,
    enCadaPaso: () => {
      if (arranco === Infinity && Math.hypot(bola.p.x - x, bola.p.z - z) > 0.5) {
        arranco = entorno.t;
      }
    }
  });
  const enLaPendiente =
    estado === 'quieta' &&
    enPlena(mundo, bola.p.x, bola.p.z) &&
    !conTope(mundo, bola.p.x, bola.p.z) &&
    !recostada(mundo, bola.p);
  return { frenada: estado === 'rueda' || enLaPendiente, lenta: arranco > 3 };
}

const problemas: string[] = [];
let puntos = 0;
let lentas = 0;
for (const { nombre, mundo } of HOYOS) {
  const { x0, x1, z0, z1 } = mundo.caja;
  for (let x = x0; x < x1; x += CADA) {
    for (let z = z0; z < z1; z += CADA) {
      if (!enPlena(mundo, x, z) || algoLaSostiene(mundo, x, z)) {
        continue;
      }

      const { frenada, lenta } = soltar(mundo, x, z);
      puntos++;
      lentas += Number(lenta);
      if (frenada) {
        problemas.push(`${nombre} (${x.toFixed(1)}, ${z.toFixed(1)})`);
      }
    }
  }
}

sinProblemas(problemas, `rampas: ${puntos} puntos de apoyo, ninguna pelota frena en la pendiente`);
console.log(`  tardan más de 3 s en moverse medio metro: ${lentas}`);
