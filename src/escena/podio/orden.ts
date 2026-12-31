/* El orden de la ceremonia: primero quienes no llegan al podio, después 3.º, 2.º y, con redoble, quien ganó */
import { ALTO_TORRE } from './piezas';
import type { Puesto3D, Turno } from './tipos';

/** Lo que tarda cada pelota en el aire, y cada torre en subir */
export const VUELO = 1.2;
/** Segundos que tarda una pelota en subir a su torre */
export const SUBIDA = 0.62;
/** Segundos desde que cae quien ganó hasta que entra la tabla */
const FESTEJO = 2.2;
const ENTRE_PUESTOS = 1.45;

const X_TORRE = [0, -3.05, 3.05];
const X_ABAJO = [-1.95, 1.95, -4.6, 4.6, -5.95];
const RADIO_TORRE = [0.76, 0.68, 0.64];

/** La espera extra de quien ganó, para el redoble */
function suspenso(jugadores: number, puestosDistintos: number) {
  if (jugadores < 2) {
    return 0;
  }

  return puestosDistintos > 1 ? 1.65 : 0.9;
}

/** Los jugadores ya vienen ordenados por puesto. gana: cuándo cae quien ganó; fin: cuándo entra la tabla */
export function ordenar(jugadores: Puesto3D[]): { turnos: Turno[]; gana: number; fin: number } {
  const cuantos = jugadores.length;
  // del último al primero; los empatados salen juntos
  const puestos = [...new Set(jugadores.slice(0, 3).map(j => j.puesto))].sort((a, b) => b - a);
  const empieza = (cuantos > 1 ? 1 : 0.5) + (cuantos > 3 ? 1.1 : 0);
  const sale = new Map(
    puestos.map((puesto, k) => [
      puesto,
      empieza + k * ENTRE_PUESTOS + (puesto === 1 ? suspenso(cuantos, puestos.length) : 0)
    ])
  );
  const turnos = jugadores.map((jugador, k): Turno => {
    if (k < 3) {
      const alto = ALTO_TORRE[jugador.puesto - 1];
      const x = X_TORRE[k];
      return {
        jugador,
        conTorre: true,
        x,
        z: -0.35,
        alto,
        radio: RADIO_TORRE[k],
        sale: sale.get(jugador.puesto)!
      };
    }

    return {
      jugador,
      conTorre: false,
      x: X_ABAJO[k - 3],
      z: 3.35,
      alto: 0.1,
      radio: 0.44,
      sale: 0.5 + (k - 3) * 0.2
    };
  });
  const gana = sale.get(1)! + VUELO;
  return { turnos, gana, fin: gana + FESTEJO };
}
