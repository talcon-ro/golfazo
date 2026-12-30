/* Elegir contra quién se usa un poder */

import { aviso } from '../../interfaz/avisos';
import { cara } from '../../interfaz/cara';
import { el, txt } from '../../interfaz/dom';
import { ventana } from '../../interfaz/ventanas';
import { distanciaAlHoyo } from '../../partida/lugares';
import type { Jugador } from '../../partida/tipos';
import { juego } from '../estado';
import { confirmar, pideRival, rivalesPosibles } from './colocar';

const metrosAlHoyo = (j: Jugador) => Math.round(distanciaAlHoyo(juego.partida, j));

/** Abre la lista para elegir a quién. Se pone al día sola: si uno deja de valer, desaparece */
export function abrirListaDeRivales() {
  const { coloca } = juego;
  if (!coloca) {
    return;
  }

  const esCambio = coloca.id === 'swap';
  const { n, cuerpo } = ventana(esCambio ? '¿Con quién?' : '¿A quién?', 290);
  n.classList.add('rob');
  cuerpo.classList.add('elige');
  let anterior = '';
  const dato = (q: Jugador) => (esCambio ? metrosAlHoyo(q) : q.poderes.length);
  const pintar = () => {
    const rivales = rivalesPosibles();
    if (esCambio) {
      rivales.sort((a, b) => distanciaAlHoyo(juego.partida, a) - distanciaAlHoyo(juego.partida, b));
    }

    // se vuelve a armar solo si cambió algo: si no, se pierde el botón que se está señalando
    const ahora = rivales.map(q => `${q.i}:${dato(q)}`).join() + metrosAlHoyo(coloca.jugador);
    if (ahora === anterior) {
      return;
    }

    anterior = ahora;
    const botones = rivales.map(q => botonDeRival(q, esCambio));
    cuerpo.replaceChildren(...(esCambio ? [notaDelCambio(coloca.jugador, rivales.length)] : []), ...botones);
  };

  pintar();
  coloca.panel = n;
  coloca.pintar = pintar;
  document.body.append(n);
}
function notaDelCambio(j: Jugador, cuantos: number) {
  const espera = cuantos ? '' : ' Esperá a que alguna pelota quede quieta.';
  return el(`<p class="nota">A vos te faltan ${metrosAlHoyo(j)} m para el hoyo.${espera}</p>`);
}
function botonDeRival(q: Jugador, esCambio: boolean) {
  const cuantos = q.poderes.length;
  const dato = esCambio ? `a ${metrosAlHoyo(q)} m` : `${cuantos} ${cuantos === 1 ? 'poder' : 'poderes'}`;
  const boton = el(`<button class="b s">${cara(q.color, q.i)}${txt(q.nombre)}
    <span class="nota">${dato}</span>
  </button>`);
  boton.onclick = () => elegirRival(q);
  // al señalarlo en la lista, su pelota se marca en la cancha
  boton.onpointerenter = boton.onfocus = () => senalar(q.i);
  boton.onpointerleave = boton.onblur = () => {
    if (juego.coloca?.mira === q.i) {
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
export function elegirRival(q: Jugador | undefined) {
  const { coloca } = juego;
  if (!coloca || !pideRival() || !q) {
    return;
  }

  if (!rivalesPosibles().includes(q)) {
    aviso(`${q.nombre} ya no tiene ${coloca.id === 'swap' ? 'la pelota quieta' : 'poderes'}`);
    return;
  }

  confirmar({ otro: q });
}
