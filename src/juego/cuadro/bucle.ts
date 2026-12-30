/* El corazón del juego: se repite en cada cuadro, primero avanza y después dibuja */

import { cuadroDelEditor } from '../../editor/camara';
import { juego } from '../estado';
import { medirCuadro } from '../graficos';
import { avanzar } from './avanzar';
import { dibujar } from './dibujar';

/** Si un cuadro tarda más que esto, en segundos, el juego va más lento en vez de pegar un salto */
const CUADRO_MAXIMO = 0.1;

let anterior = 0;
function cuadro(ahora: number) {
  requestAnimationFrame(cuadro);
  const { editor } = juego;
  const ms = ahora - anterior;
  anterior = ahora;
  const dt = Math.min(CUADRO_MAXIMO, Math.max(0, ms / 1000));
  // puede cambiar la resolución, y eso borra la imagen: va antes de dibujar
  medirCuadro(ms);
  if (editor?.vivo) {
    cuadroDelEditor(editor, dt);
    return;
  }

  avanzar(dt);
  dibujar(dt);
}
export function empezarBucle() {
  seguirConLaPestanaOculta();
  anterior = performance.now();
  requestAnimationFrame(cuadro);
}

/** El navegador no dibuja las pestañas ocultas, pero en línea la partida tiene que seguir */
function seguirConLaPestanaOculta() {
  let ultimo = 0;
  setInterval(() => {
    const ahora = performance.now();
    if (document.hidden && juego.sala && !juego.demo) {
      avanzar(Math.min(1.5, (ahora - ultimo) / 1000));
    }

    ultimo = ahora;
  }, 250);
}
