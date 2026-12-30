/* La carita de cada jugador */

import { COLORES } from '../configuracion/colores/jugadores';

/** Dónde va cada ojo */
const OJOS = [
  [9, 14],
  [10, 13],
  [8, 15],
  [9, 14]
];
const BOCAS = ['M8 16q4 4 8 0z', 'M9 16.500h6', 'M9 15.500q3 5 6 0z', 'M9 17q3-3 6 0'];
/** Corona, gorra, orejas y cuerno */
const SOMBREROS = [
  '<path d="M5 8l3-6 4 4 4-4 3 6z"/>',
  '<path d="M3 9a9 8 0 0 1 18 0z"/><path d="M12 9h12v2H12z"/>',
  '<circle cx="5" cy="5" r="3.500"/><circle cx="19" cy="5" r="3.500"/>',
  '<path d="M12 0l4 7H8z"/>'
];
const TINTA = '#1d1538';

/** Carita de cada jugador: fondo de su color; ojos, boca y sombrero según el número */
export function cara(color: number, numero = color): string {
  const [izq, der] = OJOS[numero % 4];
  const boca = BOCAS[(numero * 3 + 1) % 4];
  return `<svg class="cara" viewBox="0 0 24 24" aria-hidden="true">
    <rect width="24" height="24" fill="${COLORES[color][1]}"/>
    <g fill="${TINTA}" opacity=".78">${SOMBREROS[numero % 4]}</g>
    <g fill="#fff"><circle cx="${izq}" cy="11.500" r="2.700"/><circle cx="${der + 1}" cy="11.500" r="2.700"/></g>
    <g fill="${TINTA}"><circle cx="${izq + 0.5}" cy="11.800" r="1.200"/><circle cx="${der + 0.5}" cy="11.800" r="1.200"/></g>
    <path d="${boca}" fill="${TINTA}" stroke="${TINTA}" stroke-width="1.200" stroke-linejoin="round"/>
  </svg>`;
}
/** La carita de ese jugador, con su color */
export const caraDe = (j: { color: number; i: number }) => cara(j.color, j.i);
