/* Elige la música y la hace sonar a tiempo */

import { tocarAnime } from './anime';
import { mesa, volumenes } from '../mesa';
import { tocarBahia } from './bahia';
import { tocarInventada } from './inventada';
import { tocarNavidad } from './navidad';
import type { Toque } from './notas';

/** El número de la música de Bahía Burbuja */
export const MUSICA_BAHIA = 7;
/** Las canchas con música propia, por su número. A las demás se les inventa una */
const PROPIAS: Record<number, (toque: Toque, cuando: number) => number> = {
  [MUSICA_BAHIA]: tocarBahia,
  14: tocarNavidad,
  15: tocarAnime
};

const toque: Toque = { tema: 0, paso: 0, hoyo: 0, frase: [] };
/** Momento en que va la próxima corchea */
let proxima = 0;

/** Cambia de tema. Empieza desde el principio. hoyo: cuál se juega, desde 0 */
export function temaMusical(tema: number, hoyo = 0) {
  Object.assign(toque, { tema, paso: 0, hoyo, frase: [] });
}

/** Se llama en cada cuadro; agenda las notas un poco antes de que tengan que sonar */
export function tocarMusica() {
  if (mesa?.audio.state !== 'running' || volumenes.vMus <= 0 || toque.tema < 0) {
    return;
  }

  const ahora = mesa.audio.currentTime;
  if (proxima < ahora - 1) {
    proxima = ahora + 0.1;
  }

  const tocar = PROPIAS[toque.tema] ?? tocarInventada;
  while (proxima < ahora + 0.15) {
    proxima += tocar(toque, proxima - ahora);
    toque.paso++;
  }
}
