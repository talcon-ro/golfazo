/* Dibuja un cuadro entero, en orden */

import { rotulosPodio } from '../../interfaz/podio';
import { tocarMusica } from '../../sonido/musica/musica';
import { moverPrevia } from '../colocar/colocar';
import { juego, yo } from '../estado';
import { escucharDesde } from '../oido';
import { ubicarPelotas } from '../pelotas';
import { moverSorpresasDelMapa } from '../sorpresasDelMapa';
import { ponerCarteles } from './carteles';
import { aDondeMirar, aQuienSeguir, elegirAQuienMirar } from './foco';
import { dibujarMira } from './mira';
import { ubicarNombre } from './nombreEn3d';
import { dibujarPelotas, entraEnLaCopa, seVe } from './pelotas';
import { ponerPista } from './pistas';
import { dibujarPodio } from './podio';
import type { Cuadro } from './tipos';

/** Lo que se ve en este instante: la escena 3D y todo lo que va encima */
export function dibujar(dt: number) {
  if (juego.escena.podio) {
    dibujarPodio(dt);
  } else {
    rotulosPodio([]);
    dibujarCancha(dt);
  }

  tocarMusica();
}

function dibujarCancha(dt: number) {
  const { escena, partida, demo, menu, hoyo } = juego;
  escena.cam.picado = !!hoyo.fijo && !demo;
  const cuadro = mirarElJuego(dt);
  const foco = aDondeMirar(cuadro);
  escucharDesde(foco);
  if (demo) {
    menu.actualizar(dt);
  }

  dibujarPelotas(cuadro);
  escena.poderes.actualizar(partida.entorno, dt);
  moverPrevia();
  dibujarMira(cuadro);
  const cerca = pelotasCercaDeCadaCopa();
  ubicarNombre();
  const { v: velocidad } = cuadro.seguido?.bola ?? { v: { x: 0, z: 0 } };
  escena.dibujar(dt, {
    foco,
    rapida: Math.hypot(velocidad.x, velocidad.z) > 6,
    tiempo: partida.entorno.t + (partida.estado === 'juego' ? hoyo.acumulado : 0),
    cajas: partida.bloques,
    cerca,
    pelotas: partida.jugadores.filter(jugador => seVe(jugador, cuadro)).map(({ i }) => cuadro.lugares.get(i)!)
  });
  if (demo) {
    juego.hud.rotulos([]);
  } else {
    moverLosAlrededores(dt);
    ponerElHud(cuadro);
  }
}
function mirarElJuego(dt: number): Cuadro {
  const { partida, escena } = juego;
  const controlado = yo();
  const actual = partida.turno || controlado;
  const lugares = ubicarPelotas(dt);
  const puedeTirar = !!controlado && partida.puede(controlado) && !escena.cam.enIntro;
  elegirAQuienMirar(dt);
  return { dt, controlado, actual, seguido: aQuienSeguir(actual), lugares, puedeTirar };
}

/** Metros desde cada copa hasta la pelota más cercana: la bandera se levanta */
function pelotasCercaDeCadaCopa(): number[] {
  const { partida } = juego;
  const pelotas = partida.jugadores.filter(
    jugador => (jugador.fase !== 'listo' && jugador.salio) || entraEnLaCopa(jugador)
  );
  return partida.mundo.hoyos.map(copa =>
    Math.min(9, ...pelotas.map(({ bola: { p } }) => Math.hypot(copa.x - p.x, copa.z - p.z)))
  );
}
function moverLosAlrededores(dt: number) {
  const { alrededor, partida, escena } = juego;
  alrededor.actualizar(dt, partida.estado === 'juego' && !escena.cam.enIntro);
  moverSorpresasDelMapa(dt);
}
function ponerElHud(cuadro: Cuadro) {
  const { hud, partida, escena, coloca } = juego;
  const enUso = coloca && { jugador: coloca.jugador.i, id: coloca.id };
  hud.actualizar(partida, cuadro.controlado, escena.cam.modo, enUso);
  coloca?.pintar?.();
  ponerPista(cuadro);
  ponerCarteles(cuadro);
}
