/* Cambia números de las reglas solo para una medición, sin tocar los archivos: GUARDIAN.VIDA=30, bocha.peso=1.3,
   chispa.doblete.espera=7, acero.precio=60 */

import { OBJETOS } from '../../src/configuracion/objetos';
import { PERSONAJES } from '../../src/configuracion/personajes';
import * as REGLAS from '../../src/configuracion/ultimoHoyo';

type Caja = Record<string, unknown>;

/** Dónde se puede buscar el primer nombre de cada cambio */
const CAJAS = [REGLAS, PERSONAJES, OBJETOS] as unknown as Caja[];

export function probarCon(cambios: string[]) {
  for (const cambio of cambios) {
    const [camino, valor] = cambio.split('=');
    const nombres = camino.split('.');
    const ultimo = nombres.pop()!;
    let caja = CAJAS.find(q => nombres[0] in q);
    for (const nombre of nombres) {
      caja = entrar(caja, nombre);
    }

    if (!caja || !(ultimo in caja)) {
      throw new Error(`No existe ${camino}`);
    }

    caja[ultimo] = JSON.parse(valor);
  }
}
function entrar(caja: Caja | undefined, nombre: string): Caja | undefined {
  const habilidad = (caja?.habilidades as Caja[] | undefined)?.find(({ id }) => id === nombre);
  return habilidad ?? (caja?.[nombre] as Caja | undefined);
}
