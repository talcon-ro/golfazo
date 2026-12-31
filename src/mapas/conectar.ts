/* Lo que en las canchas del juego está escrito a mano y en un mapa del creador se calcula: adónde lleva cada trampolín,
   qué huecos se pueden saltar y el par */

import type { DatosHoyo, Piso } from '../canchas/tipos';
import { compilar } from '../mundo/compilar';
import { distNav } from '../mundo/navegar';
import { suelo } from '../mundo/suelo';
import type { Mundo } from '../mundo/tipos';
import { r3 } from './piezas';
import type { HoyoMapa, Par } from './tipos';

/** El centro de un piso (0, 0 si no hay) */
export const medio = (piso?: Piso): Par => {
  if (!piso) {
    return [0, 0];
  }

  const cuantas = piso.h.length;
  let x = 0;
  let v = 0;
  for (let i = 0; i < cuantas; i++) {
    x += piso.p[i * 2] / cuantas;
    v += piso.p[i * 2 + 1] / cuantas;
  }

  return [r3(x), r3(v)];
};

/** Completa los datos de un hoyo y devuelve su mundo ya armado. Cada trampolín o salto nuevo puede abrir el paso a otro,
    así que se repite hasta que no cambia nada */
export function conectar(datos: DatosHoyo, hoyo: HoyoMapa): Mundo {
  // a los que ya les eligieron dónde caer no se los toca
  const trampolines = hoyo.piezas
    .filter(pieza => pieza.t === 'salto')
    .map(pieza => ({ esAutomatico: pieza.dx === undefined, menor: Infinity }));
  let mundo = compilar(datos, true);
  for (let ronda = 0; ronda < 5; ronda++) {
    let cambio = false;
    trampolines.forEach((trampolin, cual) => {
      const caida = trampolin.esAutomatico && mejorCaida(mundo, datos, cual, trampolin.menor);
      if (caida) {
        trampolin.menor = caida.falta;
        [datos.trampolines![cual][2], datos.trampolines![cual][3]] = caida.lugar;
        cambio = true;
      }
    });
    for (const costado of mundo.costados) {
      const salto = saltoDesde(mundo, costado);
      if (salto) {
        datos.enlaces!.push(salto);
        cambio = true;
      }
    }

    if (!cambio) {
      break;
    }

    mundo = compilar(datos, true);
  }

  if (!hoyo.par) {
    datos.par = parAutomatico(mundo);
    mundo.par = datos.par;
  }

  return mundo;
}

/** Dónde le conviene caer a un trampolín: el lugar a su alcance que queda más cerca del hoyo. Nada si no mejora lo que
    ya tenía (`menor`) */
function mejorCaida(mundo: Mundo, datos: DatosHoyo, cual: number, menor: number) {
  const { x, y, z } = mundo.trampolines[cual];
  const altoDelSalto = datos.trampolines![cual][4];
  const tope = y + altoDelSalto - 0.25;
  let mejor: { lugar: Par; falta: number } | null = null;
  for (let rumbo = 0; rumbo < 24; rumbo++) {
    const angulo = (rumbo * Math.PI) / 12;
    for (let distancia = 2; distancia < 13; distancia += 0.75) {
      const suX = x + Math.cos(angulo) * distancia;
      const suZ = z + Math.sin(angulo) * distancia;
      // si no hay piso, la altura es NaN y la comparación da falso
      const llega = suelo(mundo, suX, suZ) <= tope;
      if (!llega) {
        continue;
      }

      const falta = distNav(mundo.nav, suX, suZ) + 6 + distancia * 0.3;
      if (falta < (mejor?.falta ?? menor) - 0.5) {
        mejor = { lugar: [r3(suX), r3(-suZ)], falta };
      }
    }
  }

  return mejor;
}

/** Desde un borde abierto, el salto a otro piso que más camino ahorra: de dónde sale y dónde cae (x, v de cada uno) */
function saltoDesde(
  mundo: Mundo,
  { a, b, pared, paso, alto }: Mundo['costados'][number]
): [number, number, number, number] | null {
  if (pared || paso || alto < 5) {
    return null;
  }

  const { nav } = mundo;
  const largo = Math.hypot(b.x - a.x, b.z - a.z);
  // para dónde es afuera
  const afueraX = -(b.z - a.z) / largo;
  const afueraZ = (b.x - a.x) / largo;
  let masAhorra = 2;
  let mejor: [number, number, number, number] | null = null;
  for (let t = Math.min(0.6, largo / 2); t < largo; t += 1.1) {
    const x = a.x + ((b.x - a.x) * t) / largo;
    const z = a.z + ((b.z - a.z) * t) / largo;
    const y = a.y + ((b.y - a.y) * t) / largo;
    const deAca = distNav(nav, x - afueraX * 0.8, z - afueraZ * 0.8);
    const metros = primerPiso(mundo, x, z, y + 0.35, afueraX, afueraZ);
    if (!metros) {
      continue;
    }

    const caeX = x + afueraX * metros;
    const caeZ = z + afueraZ * metros;
    const deAlla = distNav(nav, caeX + afueraX * 0.6, caeZ + afueraZ * 0.6) + 3 + metros;
    const ahorra = (deAca === Infinity ? 1e6 : deAca) - deAlla;
    if (deAlla < Infinity && ahorra > masAhorra) {
      masAhorra = ahorra;
      mejor = [
        r3(x - afueraX * 0.8),
        r3(-(z - afueraZ * 0.8)),
        r3(caeX + afueraX * 0.5),
        r3(-(caeZ + afueraZ * 0.5))
      ];
    }
  }

  const hayPiso = (suX: number, suV: number) => !Number.isNaN(suelo(mundo, suX, -suV));
  return mejor && hayPiso(mejor[0], mejor[1]) && hayPiso(mejor[2], mejor[3]) ? mejor : null;
}
/** A cuántos metros para afuera aparece otro piso donde se pueda caer. Nada si no hay */
function primerPiso(mundo: Mundo, x: number, z: number, tope: number, afueraX: number, afueraZ: number) {
  for (let metros = 0.7; metros < 9; metros += 0.4) {
    if (suelo(mundo, x + afueraX * metros, z + afueraZ * metros) <= tope) {
      return metros;
    }
  }
}

/** Un golpe cada 18 metros, más uno: entre 2 y 12. Si no hay camino al hoyo, se calcula en línea recta */
function parAutomatico({ nav, salida, hoyos }: Mundo): number {
  const porElCamino = distNav(nav, salida.x, salida.z);
  const enLineaRecta = () =>
    Math.min(...hoyos.map(hoyo => Math.hypot(hoyo.x - salida.x, hoyo.z - salida.z))) * 1.4;
  const metros = porElCamino < Infinity ? porElCamino : enLineaRecta();
  return Math.max(2, Math.min(12, Math.round(metros / 18 + 1.3)));
}
