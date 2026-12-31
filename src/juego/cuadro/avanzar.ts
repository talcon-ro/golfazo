/* Hace pasar el tiempo: mueve la partida, los bots y la mira. No dibuja nada */

import { FISICA } from '../../configuracion/fisica';
import { hayModal } from '../../interfaz/ventanas';
import { motivoNoUsar } from '../../partida/poderes';
import type { Jugador } from '../../partida/tipos';
import { sonar } from '../../sonido/sonar';
import { terminarColocar } from '../colocar/colocar';
import { mandarPosiciones } from '../enLinea/posiciones';
import { correrLoProgramado } from '../espera';
import { esDeAca, juego, yo } from '../estado';
import { recordarLugares } from '../pelotas';
import { cargar } from '../punteria/conTeclado';

/** Cuando ya terminaron todas las personas, los bots se apuran tantas veces */
const APURO = 3.5;
/** Pasos de las reglas por cuadro, como mucho: si la computadora no llega, el juego va más lento en vez de trabarse */
const PASOS = 260;
/** Radianes por segundo que da vueltas la mira con Twisted */
const VUELTAS_TWISTED = 3.2;
/** Desde cuántos segundos hace tictac el reloj */
const ULTIMOS_SEGUNDOS = 10;

/** Hace pasar el tiempo del juego. Todavía no dibuja nada */
export function avanzar(dt: number) {
  // puede empezar otra partida: lo demás se mira después
  correrLoProgramado(dt);
  const { sala, demo, escena, partida } = juego;
  if (hayModal() && !sala && !demo) {
    return; // con una ventana abierta el juego queda en pausa
  }

  if (!demo && partida.estado === 'intro' && !escena.cam.enIntro) {
    partida.empezar();
  }

  juego.hoyo.acumulado += dt * velocidad();
  const jugador = yo();
  moverMira(jugador, dt);
  darPasos();
  hacerTictac(jugador);
  if (!sePuedeSeguirColocando(jugador)) {
    terminarColocar();
  }

  mandarPosiciones(dt);
}

/** Salvo que alguna persona que ya terminó todavía tenga poderes para tirarles a los demás */
function velocidad(): number {
  const { partida, demo, sala, hoyo, coloca } = juego;
  const personas = partida.jugadores.filter(jugador => jugador.tipo !== 'bot');
  const terminaron = personas.length > 0 && personas.every(jugador => jugador.fase === 'listo');
  const seApura = !demo && !sala && terminaron && !hoyo.fijo && !coloca;
  return seApura && (hoyo.apurar || !conPoderesParaUsar().length) ? APURO : 1;
}
/** Las personas de este equipo que ya embocaron y todavía pueden usar algún poder */
export function conPoderesParaUsar(): Jugador[] {
  const { partida } = juego;
  return partida.jugadores.filter(
    jugador =>
      esDeAca(jugador) &&
      partida.esperando(jugador) &&
      jugador.poderes.some(id => !motivoNoUsar(partida, jugador, id))
  );
}

function moverMira(jugador: Jugador | null, dt: number) {
  const { partida, hoyo, tecla } = juego;
  if (jugador?.proximoTiro.twisted && partida.puede(jugador)) {
    hoyo.vueltas += dt * VUELTAS_TWISTED;
  } else {
    hoyo.vueltas = 0;
  }

  if (tecla?.carga) {
    cargar(tecla, dt);
  }
}

/** Las reglas van siempre de a pasos iguales, sin importar cuántos cuadros por segundo dé la computadora */
function darPasos() {
  const { partida, hoyo } = juego;
  for (let n = 0; hoyo.acumulado >= FISICA.PASO && n < PASOS; n++) {
    if (hoyo.acumulado < FISICA.PASO * 2) {
      recordarLugares();
    }

    const { estado } = partida;
    partida.paso();
    hoyo.acumulado -= FISICA.PASO;
    if (partida.estado !== estado) {
      hoyo.acumulado = 0;
      return;
    }
  }
}

let ultimoTictac = 0;
function hacerTictac(jugador: Jugador | null) {
  const { partida } = juego;
  if (!jugador || jugador.fase !== 'apunta' || !partida.puede(jugador)) {
    return;
  }

  const quedan = Math.ceil(jugador.reloj);
  if (quedan <= ULTIMOS_SEGUNDOS && quedan > 0 && quedan !== ultimoTictac) {
    ultimoTictac = quedan;
    sonar('tictac', 0.8);
  }
}

/** Se corta si le robaron el poder, si le tocó a otro o si terminó el hoyo */
function sePuedeSeguirColocando(controlado: Jugador | null): boolean {
  const { coloca, partida } = juego;
  if (!coloca) {
    return true;
  }

  const { jugador, id, propio } = coloca;
  if (propio) {
    return jugador.fase === 'apunta' || jugador.fase === 'rueda'; // no es un poder: alcanza con seguir en la cancha
  }

  const espera = partida.esperando(jugador);
  const leToca = jugador === controlado && partida.puede(jugador);
  return (leToca || espera) && jugador.poderes.includes(id);
}
