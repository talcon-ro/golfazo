/* Dibuja un cuadro de la entrega de premios */

import { rotulosPodio } from '../../interfaz/podio';
import { posicionesFinales } from '../../partida/resultados';
import { juego } from '../estado';
import { mostrarFinal } from '../pantallas/final';

/** Un cuadro de la ceremonia. Al terminar entra la tabla sola */
export function dibujarPodio(dt: number) {
  const { escena, hud } = juego;
  const podio = escena.podio!;
  if (!juego.tablaFinal && podio.listo) {
    mostrarFinal();
  }

  const tabla = document.querySelector('.final')?.getBoundingClientRect();
  escena.tapa = parteTapada(tabla);
  escena.dibujar(dt, { foco: { x: 0, y: 0, z: 0 }, rapida: false, tiempo: 0, cajas: [], cerca: [] });
  hud.rotulos([]);
  rotulosPodio(tabla ? nombresDelPodio() : []);
}
/** Qué parte de la pantalla ocupa la tabla, para correr el podio: a la derecha o, si es muy ancha, abajo */
function parteTapada(tabla: DOMRect | undefined): { x: number; y: number } {
  if (!tabla) {
    const placa = document.querySelector('.placa')?.getBoundingClientRect();
    return { x: 0, y: placa ? Math.min(0.3, ((innerHeight - placa.top) / innerHeight) * 0.8) : 0 };
  }

  if (tabla.width < innerWidth * 0.8) {
    return { x: (innerWidth - tabla.left) / innerWidth, y: 0 };
  }

  return { x: 0, y: (innerHeight - tabla.top) / innerHeight };
}
function nombresDelPodio() {
  const { escena, partida } = juego;
  const posiciones = posicionesFinales(partida);
  return escena.podio!.cabezas().map(({ i, p, abajo }) => {
    const { jugador, total } = posiciones.find(x => x.jugador.i === i)!;
    const { x, y } = escena.aPantalla(p);
    return { jugador, total, abajo, x, y };
  });
}
