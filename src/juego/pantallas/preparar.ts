/* La pantalla para elegir jugadores y cancha */

import { armar, colorLibre } from '../../interfaz/armado/armar';
import { nickLibre } from '../../interfaz/armado/nicks';
import type { Armado } from '../../interfaz/armado/tipos';
import { aviso } from '../../interfaz/avisos';
import type { Mapa } from '../../mapas/tipos';
import type { Ficha } from '../../partida/tipos';
import { comenzar } from '../comenzar';
import { juego } from '../estado';
import { ir } from '../ir';
import { guardarPreferencias, preferencias } from '../preferencias';
import { sortearCanchas } from '../sorteos';

type Forma = 'solo' | 'bots' | 'turnos';
const TITULOS: Record<Forma, string> = {
  solo: 'Solitario',
  bots: 'Contra bots',
  turnos: 'Pasar el turno'
};
const BOTS_AL_EMPEZAR = 3;
/** Los nombres que se ponen solos: no se guardan como el del jugador */
const SIN_NOMBRE = { solo: 'Vos', bots: 'Vos', turnos: 'Jugador 1' };

/** Un modo opcional, distinto del golf. Se baja recién al tocarlo, así no le pesa a quien no lo juega */
const ULTIMO_HOYO = {
  nombre: 'Último Hoyo',
  desc: 'Un modo aparte: personajes con habilidades, y gana el último hoyo en pie',
  alTocar: () => {
    import('../ultimoHoyo/entrar')
      .then(({ entrar }) => entrar())
      .catch(() => aviso('No se pudo cargar. Fijate si tenés conexión y probá otra vez'));
  }
};

/** La pantalla donde se elige con quién y en qué cancha. mapa: uno propio, ya elegido */
export function preparar(forma: Forma, mapa?: Mapa) {
  const armado: Armado = {
    jugadores: jugadoresPara(forma),
    modo: 'casual',
    cancha: juego.partida.config.canchas[0].i,
    cuantas: 3,
    ...(mapa ? { mapa } : {})
  };
  const opciones = {
    minimo: forma === 'solo' ? 1 : 2,
    soloUno: forma === 'solo',
    ...(forma === 'bots' && !mapa ? { aparte: ULTIMO_HOYO } : {})
  };
  armar(TITULOS[forma], armado, opciones, () => empezar(armado), ir.alInicio);
}
function jugadoresPara(forma: Forma): Ficha[] {
  const { nombre, color } = preferencias;
  const jugadores: Ficha[] = [{ nombre: nombre || SIN_NOMBRE[forma], color, tipo: 'humano' }];
  if (forma === 'bots') {
    sumarBots(jugadores, BOTS_AL_EMPEZAR);
  } else if (forma === 'turnos') {
    jugadores.push({ nombre: 'Jugador 2', color: colorLibre(jugadores), tipo: 'humano' });
  }

  return jugadores;
}
/** Cada uno con un nombre y un color que no tenga nadie */
export function sumarBots(jugadores: Ficha[], cuantos: number) {
  for (let i = 0; i < cuantos; i++) {
    jugadores.push({ nombre: nickLibre(jugadores), color: colorLibre(jugadores), tipo: 'bot' });
  }
}
function empezar(armado: Armado) {
  const { jugadores, modo } = armado;
  const personas = jugadores.filter(ficha => ficha.tipo === 'humano');
  const [{ nombre, color }] = personas;
  preferencias.nombre = Object.values(SIN_NOMBRE).includes(nombre) ? '' : nombre;
  preferencias.color = color;
  guardarPreferencias();
  comenzar({
    modo,
    canchas: sortearCanchas(armado),
    jugadores: jugadores.map(ficha => ({ ...ficha })),
    turnos: personas.length > 1
  });
}
