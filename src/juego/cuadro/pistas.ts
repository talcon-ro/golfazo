/* La ayuda de una línea que se lee abajo mientras se juega */

import { PODERES } from '../../configuracion/poderes';
import { txt } from '../../interfaz/dom';
import type { Jugador } from '../../partida/tipos';
import { pideRival, rivalesPosibles } from '../colocar/colocar';
import { juego, type Colocando } from '../estado';
import { preferencias } from '../preferencias';
import { conPoderesParaUsar } from './avanzar';
import { tiroALaVista } from './mira';
import type { Cuadro } from './tipos';

type Boton = 'seguir' | 'apurar' | 'cancelar';
type Pista = [texto: string, botones?: Boton[]];
const NADA: Pista = [''];
const hayDedo = () => matchMedia('(hover:none)').matches;

/** El renglón de ayuda de abajo: qué se puede hacer ahora */
export function ponerPista(cuadro: Cuadro) {
  juego.hud.pista(...queDecir(cuadro));
}
function queDecir(cuadro: Cuadro): Pista {
  const { coloca, partida } = juego;
  if (coloca) {
    return [comoColocar(coloca), ['cancelar']];
  }

  if (tiroALaVista(cuadro) || partida.estado !== 'juego') {
    return NADA;
  }

  const { controlado, puedeTirar } = cuadro;
  if (puedeTirar && controlado!.proximoTiro.guess) {
    return ['Guess Work: tirás a ciegas'];
  }

  if (puedeTirar && !preferencias.visto) {
    return [comoTirar()];
  }

  return cuandoTermino(cuadro);
}

function comoTirar(): string {
  const girar = hayDedo() ? 'Con dos dedos' : 'Con el botón derecho';
  return `Arrastrá hacia atrás desde cualquier parte y soltá. ${girar} girás la cámara`;
}

function comoColocar({ id, lugar, motivo: mal, fijo, lejos }: Colocando): string {
  if (pideRival()) {
    return id === 'swap' && !rivalesPosibles().length
      ? 'Esperá a que alguna pelota rival quede quieta'
      : 'Tocá la pelota de un rival o elegilo en la lista';
  }

  if (lugar && mal) {
    return mal;
  }

  if (id !== 'wind') {
    return `Elegí dónde va ${PODERES[id].nombre}`;
  }

  if (!fijo) {
    const donde = hayDedo() ? 'Tocá dónde nace la ráfaga' : 'Hacé clic donde nace la ráfaga';
    return `${donde} y arrastrá hacia dónde sopla`;
  }

  return lejos ? 'Soltá para que sople hacia ahí' : 'Ahora arrastrá hacia dónde sopla';
}

/** Ya terminó el hoyo y los demás siguen */
function cuandoTermino({ controlado, actual }: Cuadro): Pista {
  const { partida, hoyo, sala } = juego;
  if (hoyo.fijo || partida.config.turnos) {
    return NADA;
  }

  if (conPoderesParaUsar().length) {
    const que = controlado?.embocada ? 'Ya embocaste' : 'Terminaste el hoyo';
    return [`${que}: podés seguir usando tus poderes`, sala ? ['seguir'] : ['seguir', 'apurar']];
  }

  const { seguido } = hoyo;
  const juega = (jugador: Jugador | null) => !!jugador && jugador.fase !== 'listo';
  return !juega(actual) && juega(seguido) ? [`Mirando a ${txt(seguido!.nombre)}`, ['seguir']] : NADA;
}
