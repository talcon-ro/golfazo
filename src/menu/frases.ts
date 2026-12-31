/* Las frases que pasan debajo del nombre. Para sumar una, se agrega a la lista */

import { mezclar } from '../comun/azar';

/** Las que van pasando debajo del nombre. La primera es la que ve quien llega por primera vez */
const FRASES = [
  'Minigolf entre torres gigantes, con 24 poderes para arruinarles el tiro a tus amigos.',
  '72 hoyos. 24 poderes. Cero piedad.',
  'Si la pelota se cayó, fue el viento. Siempre es el viento.',
  'El que emboca en uno grita el nombre del juego. Son las reglas.',
  'Ningún carpincho fue molestado durante este hoyo.',
  'Técnicamente, un agujero negro también es un hoyo.',
  'Apuntá con calma. Los demás ya te tiraron un tornado.',
  '"Par 3", dijeron. "Va a ser fácil", dijeron.',
  'En este menú hay secretos. Nosotros no dijimos nada.',
  'La gravedad funciona perfecto. Lo comprobamos muchas veces.',
  'Hoy la pelota está de tu lado. El bumper, no.',
  'Si te roban un poder, sonreí: ya les va a tocar.',
  'Golpe suave, corazón fuerte.'
];
/** Segundos que se ve cada una */
const DURA = 9;

export class Frases {
  private orden: number[] = [];
  private cual = 0;
  private resta = DURA;

  /** Se abrió la portada: se mezclan de nuevo. Las primeras veces empieza por la que explica el juego */
  empezar(portada: HTMLElement, visitas: number) {
    this.orden = mezclar(FRASES.map((_, i) => i));
    if (visitas <= 2) {
      this.orden = [0, ...this.orden.filter(i => i)];
    }

    this.cual = 0;
    this.resta = DURA;
    portada.querySelector('.frase span')!.textContent = FRASES[this.orden[0]];
  }

  actualizar(dt: number) {
    this.resta -= dt;
    if (this.resta <= 0) {
      this.resta = DURA;
      this.pasar();
    }
  }

  private pasar() {
    const nodo = document.querySelector<HTMLElement>('.frase span');
    if (nodo) {
      nodo.classList.add('sale');
      setTimeout(() => {
        this.cual = (this.cual + 1) % this.orden.length;
        nodo.textContent = FRASES[this.orden[this.cual]];
        nodo.classList.remove('sale');
      }, 260);
    }
  }
}
