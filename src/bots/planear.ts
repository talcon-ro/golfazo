/* Cómo elige un bot su tiro: prueba muchos con la física real y se queda con el que mejor sale aunque le falle el pulso */

import type { V3 } from '../comun/tipos';
import { CAMINO_POR_GOLPE } from '../configuracion/medidas';
import type { Entorno } from '../fisica/entorno';
import { simular } from '../fisica/simular';
import type { Bola, Evento, Mods } from '../fisica/tipos';
import { distNav, navegar } from '../mundo/navegar';
import { copaCerca } from '../mundo/suelo';
import type { Mundo } from '../mundo/tipos';
import { tirosPosibles, type Plan } from './candidatos';

export type { Plan };

/** Cuánto le erra al ángulo y a la fuerza. t: segundos de error al calcular lo que se mueve; los bots del juego no lo
 * usan, las mediciones sí, para tirar como una persona */
export interface Pulso {
  angulo: number;
  fuerza: number;
  t?: number;
}
/** El pulso de un bot: cuánto le erra al ángulo (radianes) y a la fuerza (1 = toda) */
export const ERROR: Pulso = { angulo: 0.045, fuerza: 0.08 };
/** Un número al azar que casi siempre está cerca de 0, como los errores de verdad (campana de Gauss) */
export const normal = (az: () => number = Math.random) =>
  Math.sqrt(-2 * Math.log(1 - az())) * Math.cos(6.28318 * az());

/** Los mejores se repiten con estos errores de ángulo y de fuerza, para preferir los que los toleran */
const TEMBLORES = [
  [1, 0.5],
  [-1, -0.5],
  [0.5, -1],
  [-0.5, 1]
];
const FINALISTAS = 7;

/** visto: desde dónde ya tiró en este hoyo. Volver ahí cuesta cada vez más, así nunca queda yendo y viniendo en un rincón */
export function planear(
  mundo: Mundo,
  bola: Bola,
  mods: Mods,
  entorno: Entorno,
  err = ERROR,
  visto: V3[] = []
): Plan {
  const calificar = calificador(mundo, bola, mods, entorno, visto);
  const finalistas = tirosPosibles(mundo, bola, entorno.hielo)
    .map(tiro => ({ ...tiro, nota: calificar(tiro) }))
    .sort((x, y) => x.nota - y.nota)
    .slice(0, FINALISTAS);
  let [mejor] = finalistas;
  let menor = Infinity;
  for (const tiro of finalistas) {
    const total = TEMBLORES.reduce((suma, [i, k]) => {
      const temblado = { angulo: tiro.angulo + i * err.angulo, fuerza: tiro.fuerza * (1 + k * err.fuerza) };
      return suma + calificar(temblado, k * (err.t ?? 0));
    }, tiro.nota);
    if (total < menor) {
      menor = total;
      mejor = tiro;
    }
  }

  return { angulo: mejor.angulo, fuerza: mejor.fuerza };
}

/** Lejos de todo: el camino más largo que se tiene en cuenta */
const LEJISIMOS = 300;
/** Devuelve la función que le pone nota a un tiro: cuánto camino le queda al hoyo. Menos es mejor */
function calificador(mundo: Mundo, bola: Bola, mods: Mods, en: Entorno, visto: V3[]) {
  const { nav, tapado } = caminoLibre(mundo, bola, en);
  const camino = ({ x, z }: V3) => Math.min(LEJISIMOS, distNav(nav, x, z));
  const antes = camino(bola.p);
  let toques = 0;
  const contarToques = ({ tipo }: Pick<Evento, 'tipo'>) => {
    if (tipo === 'puesto') {
      toques++;
    }
  };

  return ({ angulo: ang, fuerza }: Plan, demora = 0): number => {
    toques = 0;
    const entorno = demora ? { ...en, t: en.t + demora } : en;
    const { b: final, fin } = simular(
      mundo,
      bola,
      Math.cos(ang),
      -Math.sin(ang),
      Math.min(1, fuerza),
      mods,
      entorno,
      tapado ? contarToques : undefined
    );
    if (fin === 'hoyo') {
      return -14 + CAMINO_POR_GOLPE * copaCerca(mundo, final.p).suma;
    }

    // si de paso golpeó el bumper que tapa, algo avanzó
    const avance = 6 * Math.min(2, toques);
    if (fin === 'caida') {
      return antes + 9 - avance;
    }

    const muyLargo = final.t > 8 ? 1 : 0;
    return camino(final.p) + muyLargo - avance + (toques ? 0 : porQuedarse(final.p, bola.p, visto));
  };
}
/** Un bumper puede tapar el hoyo o el único camino: ahí conviene ir a romperlo, que aguanta tres golpes */
function caminoLibre(mundo: Mundo, bola: Bola, { puestos }: Entorno) {
  const lugares = puestos.map(({ p }) => p);
  const esquivando = lugares.length ? navegar(mundo, lugares) : mundo.nav;
  const hayPaso = distNav(esquivando, bola.p.x, bola.p.z) < Infinity;
  const tapaUnaCopa = lugares.some(p => mundo.hoyos.some(copa => Math.hypot(copa.x - p.x, copa.z - p.z) < 1));
  const tapado = !hayPaso || tapaUnaCopa;
  return { nav: tapado ? mundo.nav : esquivando, tapado };
}
/** Lo que se le suma por no moverse del lugar, o por volver a donde ya estuvo */
function porQuedarse(final: V3, salida: V3, visto: V3[]): number {
  const aMenosDe = (p: V3, d: number) => Math.hypot(final.x - p.x, final.z - p.z) < d;
  return (aMenosDe(salida, 0.5) ? 25 : 0) + 4 * visto.filter(p => aMenosDe(p, 1.2)).length;
}
