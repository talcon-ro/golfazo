/* El dibujo de un poder: un cubo "?" con su ícono */

import { colorDe, PODERES, type IdPoder } from '../configuracion/poderes';

const CUBO = `<svg class="cb" viewBox="0 0 64 70" aria-hidden="true">
  <path class="ta" d="M12 1h40c1.500 0 2.500.7 3.200 1.900L62 14H2L8.800 2.900C9.500 1.700 10.500 1 12 1z"/>
  <path class="ma" d="M2 13h60v48a7 7 0 0 1-7 7H9a7 7 0 0 1-7-7z"/>
  <path class="ab" d="M2 58.500h60V61a7 7 0 0 1-7 7H9a7 7 0 0 1-7-7z"/>
  <path class="fr" d="M9 18.500h46v36a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3z"/>
  <path class="so" d="M9 47h46v7.500a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3z"/>
  <path class="br" d="M9 18.500h46v3.500H9z"/>
</svg>`;
/** Un cubo de ese color con un dibujo adelante */
export const cuboCon = (color: string, dibujo: string): string =>
  `<span class="cubo" style="--c:${color}">${CUBO}${dibujo}</span>`;
/** El cubo "?" de la cancha convertido en poder: marco claro, tapa a la vista y el frente del color de su clase */
export const cubo = (id: IdPoder): string => cuboCon(colorDe(id), PODERES[id].icono);
