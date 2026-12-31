/* Lo que pasa en pantalla al empezar y al terminar un hoyo o un turno */

import { anuncio } from '../../interfaz/avisos';
import { sonar } from '../../sonido/sonar';
import { terminarColocar } from '../colocar/colocar';
import { colorEnCarteles, juego, soltarMira } from '../estado';
import { ir } from '../ir';
import type { Datos } from './tipos';

/** Terminó la presentación: ya se puede tirar */
export function empezarElJuego() {
  if (!juego.demo && !juego.partida.config.turnos) {
    sonar('turno', 0.7);
  }
}

/** Le toca a otro: se suelta lo que hubiera a medio hacer y la cámara va con esa pelota */
export function empezarElTurno({ j: jugador }: Datos<'turno'>) {
  const { hud, escena, hoyo, demo } = juego;
  hud.soltar();
  hoyo.girado = false;
  hoyo.fijo = null;
  escena.cam.modo = 1;
  escena.cam.encarar(jugador.bola.p);
  if (!demo) {
    anuncio(`Turno de ${jugador.nombre}`, '', colorEnCarteles(jugador));
    sonar('turno');
  }
}

/** Se terminó el hoyo: a la tabla de golpes */
export function terminarElHoyo() {
  soltarMira();
  terminarColocar();
  ir.aLoQueSigue();
}
