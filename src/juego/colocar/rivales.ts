/* Elegir contra quién se usa un poder */

import { aviso } from '../../interfaz/avisos';
import { cara } from '../../interfaz/cara';
import { el, txt } from '../../interfaz/dom';
import { ventana } from '../../interfaz/ventanas';
import { distanciaAlHoyo } from '../../partida/lugares';
import type { Jugador } from '../../partida/tipos';
import { juego } from '../estado';
import { confirmar, pideRival, rivalesPosibles } from './colocar';

const metrosAlHoyo = (jugador: Jugador) => Math.round(distanciaAlHoyo(juego.partida, jugador));

/** Abre la lista para elegir a quién. Se pone al día sola: si uno deja de valer, desaparece */
export function abrirListaDeRivales() {
  const { coloca } = juego;
  if (!coloca) {
    return;
  }

  const esCambio = coloca.id === 'swap';
  const { n: nodo, cuerpo } = ventana(esCambio ? '¿Con quién?' : '¿A quién?', 290);
  nodo.classList.add('rob');
  cuerpo.classList.add('elige');
  let anterior = '';
  const dato = (jugador: Jugador) => (esCambio ? metrosAlHoyo(jugador) : jugador.poderes.length);
  const pintar = () => {
    const rivales = rivalesPosibles();
    if (esCambio) {
      rivales.sort(
        (jugador, b) => distanciaAlHoyo(juego.partida, jugador) - distanciaAlHoyo(juego.partida, b)
      );
    }

    // se vuelve a armar solo si cambió algo: si no, se pierde el botón que se está señalando
    const ahora =
      rivales.map(jugador => `${jugador.i}:${dato(jugador)}`).join() + metrosAlHoyo(coloca.jugador);
    if (ahora === anterior) {
      return;
    }

    anterior = ahora;
    const botones = rivales.map(jugador => botonDeRival(jugador, esCambio));
    cuerpo.replaceChildren(...(esCambio ? [notaDelCambio(coloca.jugador, rivales.length)] : []), ...botones);
  };

  pintar();
  coloca.panel = nodo;
  coloca.pintar = pintar;
  document.body.append(nodo);
}
function notaDelCambio(jugador: Jugador, cuantos: number) {
  const espera = cuantos ? '' : ' Esperá a que alguna pelota quede quieta.';
  return el(`<p class="nota">A vos te faltan ${metrosAlHoyo(jugador)} m para el hoyo.${espera}</p>`);
}
function botonDeRival(jugador: Jugador, esCambio: boolean) {
  const cuantos = jugador.poderes.length;
  const dato = esCambio
    ? `a ${metrosAlHoyo(jugador)} m`
    : `${cuantos} ${cuantos === 1 ? 'poder' : 'poderes'}`;
  const boton = el(`<button class="b s">${cara(jugador.color, jugador.i)}${txt(jugador.nombre)}
    <span class="nota">${dato}</span>
  </button>`);
  boton.onclick = () => elegirRival(jugador);
  // al señalarlo en la lista, su pelota se marca en la cancha
  boton.onpointerenter = boton.onfocus = () => senalar(jugador.i);
  boton.onpointerleave = boton.onblur = () => {
    if (juego.coloca?.mira === jugador.i) {
      senalar(undefined);
    }
  };

  return boton;
}
function senalar(jugador: number | undefined) {
  if (juego.coloca) {
    juego.coloca.mira = jugador;
  }
}

/** Desde la lista o tocando su pelota */
export function elegirRival(jugador: Jugador | undefined) {
  const { coloca } = juego;
  if (!coloca || !pideRival() || !jugador) {
    return;
  }

  if (!rivalesPosibles().includes(jugador)) {
    aviso(`${jugador.nombre} ya no tiene ${coloca.id === 'swap' ? 'la pelota quieta' : 'poderes'}`);
    return;
  }

  confirmar({ otro: jugador });
}
