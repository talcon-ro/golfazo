/* Por dónde se puede correr un poquito a una pelota quieta sin perjudicar a su dueño */

import type { V3 } from '../comun/tipos';
import { FISICA } from '../configuracion/fisica';
import { MEDIDAS } from '../configuracion/medidas';
import { distSeg } from '../mundo/geometria';
import { suelo } from '../mundo/suelo';
import type { Mundo } from '../mundo/tipos';
import { copiaBola } from './bola';
import type { Entorno } from './entorno';
import { empuje, fuerzas } from './fuerzas';
import { adentroDeUnaCaja, barrido, enRampa, enUnMecanismo } from './lugares';
import { frio } from './suelo';
import type { Bola } from './tipos';

/** Cada cuántos metros se mira el camino */
const PASITO = 0.1;
/** Cuánto puede cambiar el piso de altura entre una mirada y la otra */
const ESCALON = 0.06;

/** ¿Puede rodar despacio `largo` metros hacia ahí sin caerse, embocar, irse por una rampa ni que algo la agarre? */
export function caminoFirme(
  mundo: Mundo,
  entorno: Entorno,
  bola: Bola,
  [haciaX, haciaZ]: [number, number],
  largo: number
): boolean {
  const { p, r } = bola;
  if (laLlevaElAire(mundo, entorno, bola, p)) {
    return false;
  }

  let altura = p.y - r;
  // si ya estaba al borde de algo se la puede correr igual, mientras no se arrime más
  const lugarAlPrincipio = Math.min(0, cuantoLugarHay(mundo, entorno, p.x, p.z, altura, r));
  const yaLlegaUnAspa = barrido(mundo, p.x, p.z, altura, r);
  for (let metros = PASITO; metros < largo + PASITO; metros += PASITO) {
    const x = p.x + haciaX * Math.min(metros, largo);
    const z = p.z + haciaZ * Math.min(metros, largo);
    const y = suelo(mundo, x, z, altura + ESCALON * 2);
    // sin piso, y es NaN y la comparación da falso
    const sigueElPiso = Math.abs(y - altura) < ESCALON;
    if (
      !sigueElPiso ||
      enRampa(mundo, { x, y, z }) ||
      enUnMecanismo(mundo, x, z) ||
      enUnAcelerador(mundo, x, z) ||
      adentroDeUnaCaja(mundo, { x, y: y + r, z }) ||
      laLlevaElAire(mundo, entorno, bola, { x, y: y + r, z }) ||
      (!yaLlegaUnAspa && barrido(mundo, x, z, y, r)) ||
      cuantoLugarHay(mundo, entorno, x, z, y, r) < lugarAlPrincipio
    ) {
      return false;
    }

    altura = y;
  }

  return true;
}

/** Metros que sobran hasta el hoyo, el bumper o el borde abierto más cercano. Negativo: está muy encima */
function cuantoLugarHay(mundo: Mundo, entorno: Entorno, x: number, z: number, y: number, r: number): number {
  let menor = Infinity;
  const mirar = (distancia: number, laNecesaria: number) => {
    menor = Math.min(menor, distancia - laNecesaria);
  };
  for (const hoyo of mundo.hoyos) {
    mirar(Math.hypot(hoyo.x - x, hoyo.z - z), MEDIDAS.RADIO_HOYO + 0.1);
  }

  for (const bumper of [...mundo.bumpers, ...entorno.puestos.map(({ p }) => p)]) {
    mirar(Math.hypot(bumper.x - x, bumper.z - z), MEDIDAS.RADIO_BUMPER + r + 0.03);
  }

  for (const { pared, a, b } of mundo.costados) {
    const estaAlRas = Math.min(a.y, b.y) < y + 0.5 && Math.max(a.y, b.y) > y - 0.5;
    if (!pared && estaAlRas) {
      mirar(distSeg(x, z, a.x, a.z, b.x, b.z), r + 0.05);
    }
  }

  return menor;
}

/** En un chorro de aire puede estar quieta, trabada con algo, pero apenas ruede se la lleva el viento */
function laLlevaElAire(mundo: Mundo, entorno: Entorno, bola: Bola, p: V3): boolean {
  const ahi = { ...copiaBola(bola), p, t: 0 };
  fuerzas(mundo, ahi, entorno);
  const agarre = FISICA.ROCE * (frio(mundo, ahi, entorno) ? FISICA.EN_HIELO.ROCE : 1);
  return Math.hypot(empuje.x, empuje.z) > agarre * 0.9;
}

const enUnAcelerador = (mundo: Mundo, x: number, z: number) =>
  mundo.impulsos.some(
    impulso => Math.hypot(impulso.x - x, impulso.z - z) < Math.hypot(impulso.largo, impulso.ancho) / 2
  );
