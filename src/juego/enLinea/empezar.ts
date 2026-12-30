/* Empieza una partida en línea para todos a la vez */

import { colorLibre } from '../../interfaz/armado/armar';
import { nickLibre } from '../../interfaz/armado/nicks';
import type { QueJugar } from '../../interfaz/armado/tipos';
import type { Ficha } from '../../partida/tipos';
import type { Mensaje } from '../../red/sala';
import { comenzar } from '../comenzar';
import { juego } from '../estado';
import { sortearCanchas } from '../sorteos';

/** Cuántos juegan a la vez. Los demás miran y entran en la próxima ronda */
export const LUGARES = 8;

/** Lo que eligió el anfitrión en la sala de espera */
export const eleccion: QueJugar & { bots: number } = {
  modo: 'casual',
  cancha: 0,
  cuantas: 3,
  bots: 0,
  mapa: undefined
};
/** Quiénes ya tienen los datos de la partida: a los que llegan después hay que mandárselos aparte */
export const avisados = new Set<string>();

/** El anfitrión empieza una partida y se la manda a todos */
export function empezarEnLinea(que: QueJugar) {
  const sala = juego.sala!;
  const jugadores: Ficha[] = sala.gente.slice(0, LUGARES).map(({ id, nombre, color }) => ({
    nombre,
    color,
    tipo: id === sala.yo ? 'humano' : 'remoto',
    red: id
  }));
  for (let i = 0; i < eleccion.bots && jugadores.length < LUGARES; i++) {
    jugadores.push({ nombre: nickLibre(jugadores), color: colorLibre(jugadores), tipo: 'bot' });
  }

  juego.jugandoEnSala = true;
  avisados.clear();
  sala.gente.forEach(persona => avisados.add(persona.id));
  comenzar({ modo: que.modo, canchas: sortearCanchas(que), jugadores, turnos: false });
  sala.enviar(datosDeLaPartida());
}
/** Con esto, otro equipo arma la misma partida */
export function datosDeLaPartida(): Mensaje {
  const { config: cfg, jugadores } = juego.partida;
  return {
    k: 'partida',
    m: cfg.modo,
    c: cfg.canchas,
    j: jugadores.map(({ nombre, color, tipo, red }) => ({
      nombre,
      color,
      bot: tipo === 'bot',
      red: red || ''
    }))
  };
}
