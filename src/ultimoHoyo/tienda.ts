/* La tiendita: se compra con las monedas de las bochitas, estando en la propia base o mientras se espera para volver */

import { OBJETOS, type IdObjeto } from '../configuracion/objetos';
import { MAX_OBJETOS } from '../configuracion/ultimoHoyo';
import { corazonesMaximos, enSuBase } from './luchador';
import type { Luchador } from './tipos';
import type { UltimoHoyo } from './ultimoHoyo';

export const tiendaAbierta = (luchador: Luchador) =>
  !luchador.eliminado && (luchador.jugador.fase === 'cae' || enSuBase(luchador));

/** Por qué no lo puede comprar. Vacío: puede */
export function porQueNoCompra(partida: UltimoHoyo, luchador: Luchador, id: IdObjeto): string {
  const { objetos, monedas } = luchador;
  if (objetos.includes(id)) {
    return 'Ya lo tenés';
  }

  if (id === 'tapa' && partida.sinDefensas) {
    return 'Ya no se vende: gana quien llegue primero';
  }

  if (objetos.length >= MAX_OBJETOS) {
    return `No entran más de ${MAX_OBJETOS}`;
  }

  if (monedas < OBJETOS[id].precio) {
    return `Te faltan ${OBJETOS[id].precio - monedas}`;
  }

  return tiendaAbierta(luchador) ? '' : 'Volvé a tu base para comprar';
}

export function comprar(partida: UltimoHoyo, luchador: Luchador, id: IdObjeto): boolean {
  if (partida.estado !== 'juego' || porQueNoCompra(partida, luchador, id)) {
    return false;
  }

  const antes = corazonesMaximos(luchador);
  luchador.monedas -= OBJETOS[id].precio;
  luchador.objetos.push(id);
  luchador.corazones += corazonesMaximos(luchador) - antes;
  partida.suceder(luchador, { q: 'compra', id });
  return true;
}
