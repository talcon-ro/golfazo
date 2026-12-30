/* Deja el juego a mano para las pruebas automáticas */

import { planear } from '../bots/planear';
import { FISICA } from '../configuracion/fisica';
import { suelo } from '../mundo/suelo';
import { nivelSalida } from '../sonido/mesa';
import { tocarPoder } from './colocar/tocarPoder';
import { comenzar } from './comenzar';
import { avanzar } from './cuadro/avanzar';
import { juego, yo } from './estado';
import { ceremonia } from './pantallas/ceremonia';
import { punteria, tirar } from './punteria/miras';

/** Con ?prueba en la dirección, deja el juego a mano en la consola como `gm`. Lo usan las pruebas automáticas:
 * gm.p es la partida, gm.esc la escena, gm.comenzar({…}) empieza una partida y gm.tirar(ángulo, fuerza) tira */
export function abrirParaPruebas() {
  const gm = {
    get p() {
      return juego.partida;
    },
    get esc() {
      return juego.escena;
    },
    get red() {
      return juego.sala;
    },
    get ed() {
      return juego.editor;
    },
    get coloca() {
      return juego.coloca;
    },
    get demo() {
      return juego.demo;
    },
    hud: juego.hud,
    menu: juego.menu,
    alr: juego.alrededor,
    apunte: () => juego.arrastre,
    yo,
    tirar,
    punteria,
    usarPoder: tocarPoder,
    comenzar,
    avanzar,
    final: ceremonia,
    planear,
    suelo,
    F: FISICA,
    nivelSalida
  };
  Object.assign(window, { gm });
}
