/* Lo que dan las cajas de un hoyo, y lo que hace falta para probarlas */

import { IDS, PODERES, type IdPoder } from '../../../configuracion/poderes';
import type { HoyoMapa, Pieza } from '../../../mapas/tipos';

/** Las cajas del hoyo que se está armando. cambiar pasa por el creador, así se puede deshacer y se guarda solo */
export interface Cajas {
  hoyo(): HoyoMapa;
  /** cajas elegidas en el creador; ninguna: se habla de todas */
  elegidas(): Pieza[];
  cambiar(cambio: () => void): void;
  bots(): number;
}
const todas = (cajas: Cajas) => cajas.hoyo().piezas.filter(pieza => pieza.t === 'cubo');
/** Las que no siguen la lista del hoyo */
export const conPoderesPropios = (cajas: Cajas) => todas(cajas).filter(pieza => pieza.po?.length);
/** Cambia si cambia lo que da alguna caja */
export const firmaDe = (cajas: Cajas) =>
  JSON.stringify([cajas.hoyo().poderes ?? [], ...todas(cajas).map(pieza => pieza.po ?? [])]);

/** En pocas palabras, para los botones que abren la lista */
export function resumen(poderes?: IdPoder[]): string {
  if (!poderes?.length) {
    return 'cualquiera';
  }

  return poderes.length === 1 ? PODERES[poderes[0]].nombre : `${poderes.length} poderes`;
}
/** Qué hay que saber antes de probar: si faltan cajas o rivales. Vacío si está todo bien */
export function queFalta(cajas: Cajas): string {
  const lista = todas(cajas);
  if (!lista.length) {
    return 'Este hoyo no tiene cajas “?”. Agregale una desde Juego para que den poderes.';
  }

  const laDaAlguna = (id: IdPoder) =>
    lista.some(pieza => (pieza.po?.length ? pieza.po : cajas.hoyo().poderes)?.includes(id));
  const conRival = cajas.bots() ? [] : IDS.filter(id => !PODERES[id].solo && laDaAlguna(id));
  if (!conRival.length) {
    return '';
  }

  const nombres = conRival.map(id => PODERES[id].nombre).join(', ');
  return conRival.length > 1
    ? `${nombres}: necesitan un rival. Para probarlos, sumá al menos un bot.`
    : `${nombres}: necesita un rival. Para probarlo, sumá al menos un bot.`;
}
