/* Las sorpresas del cielo que eligió el autor de un mapa */

import type { Ambientacion } from '../canchas/tipos';
import { entre, uno } from '../comun/azar';
import type { IdFenomeno } from '../escena/sorpresas/tipos';
import { juego } from './estado';

/** Segundos que faltan para la próxima */
let falta = Infinity;

/** Un mapa del creador puede traer sus propias sorpresas en el cielo. Se llama al empezar cada hoyo */
export function empezarSorpresasDelMapa(clima: Ambientacion | undefined) {
  falta = clima?.sucesos.length ? entre(4, 12) : Infinity;
}
/** Cada tanto suelta una de las sorpresas que eligió el autor */
export function moverSorpresasDelMapa(dt: number) {
  const { clima } = juego.partida.cancha;
  if (!clima) {
    return;
  }

  falta -= dt;
  if (falta > 0) {
    return;
  }

  const { sorpresas } = juego.escena;
  const libres = (clima.sucesos as IdFenomeno[]).filter(cual => !sorpresas.activa(cual));
  falta = clima.cada * entre(0.7, 1.3);
  if (libres.length) {
    sorpresas.lanzar(uno(libres));
  }
}
