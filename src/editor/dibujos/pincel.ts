/* Trazos básicos para dibujar encima de la escena */

import type { Borde } from '../../mapas/caras';
import { enPantalla } from '../camara';
import type { Editor } from '../editor';

/** Los colores de las ayudas */
export const TINTA = '#1d1538';
/** Colores de las marcas del creador */
export const ELEGIDO = '#ffc83d';
export const MAL = '#ff3d5e';
export const BLANCO = '#ffffff';
export const ABIERTO = '#7dff8a';

/** Un punto en la pantalla. Con z mayor que 1 está detrás de la cámara */
export type PuntoEnPantalla = ReturnType<typeof enPantalla>;
interface Linea {
  color: string;
  ancho: number;
  /** vuelve al primer punto */
  cierra?: boolean;
  /** cortada en rayitas que avanzan: [raya, espacio] */
  raya?: number[];
}

/** Una línea con contorno oscuro, para que se vea sobre cualquier color */
export function dibujarLinea(
  ed: Editor,
  puntos: PuntoEnPantalla[],
  { color, ancho, cierra = false, raya = [] }: Linea
) {
  if (puntos.some(q => q.z > 1)) {
    return;
  }

  const pincel = ed.pincel;
  const trazar = (tono: string, grosor: number, cortes: number[]) => {
    recorrer(pincel, puntos, cierra);
    pincel.setLineDash(cortes);
    pincel.lineDashOffset = -ed.latido * 18;
    pincel.strokeStyle = tono;
    pincel.lineWidth = grosor;
    pincel.lineJoin = pincel.lineCap = 'round';
    pincel.stroke();
  };

  trazar(TINTA, ancho + 4, []);
  trazar(color, ancho, raya);
  pincel.setLineDash([]);
}
/** Deja marcado el camino por esos puntos, sin pintarlo */
export function recorrer(
  pincel: CanvasRenderingContext2D,
  puntos: { x: number; y: number }[],
  cierra: boolean
) {
  pincel.beginPath();
  puntos.forEach(({ x, y }, i) => (i ? pincel.lineTo(x, y) : pincel.moveTo(x, y)));
  if (cierra) {
    pincel.closePath();
  }
}
/** Las dos puntas de un borde de camino. alza: cuánto más arriba del piso */
export const puntasDelBorde = (ed: Editor, { a, b, alturaA: ha, alturaB: hb }: Borde, alza = 0) => [
  enPantalla(ed, a[0], a[1], ha + alza),
  enPantalla(ed, b[0], b[1], hb + alza)
];
/** Un círculo relleno, con borde */
export function dibujarRedondel(
  pincel: CanvasRenderingContext2D,
  [x, y, radio]: [number, number, number],
  fondo: string,
  borde: string
) {
  pincel.beginPath();
  pincel.arc(x, y, radio, 0, 7);
  pincel.fillStyle = fondo;
  pincel.strokeStyle = borde;
  pincel.lineWidth = 3;
  pincel.fill();
  pincel.stroke();
}
/** Un cartelito al lado del dedo */
export function dibujarRotulo(ed: Editor, texto: string, { x, y }: { x: number; y: number }, fondo = TINTA) {
  const pincel = ed.pincel;
  pincel.font = '700 16px Rubik';
  const ancho = pincel.measureText(texto).width + 18;
  const izquierda = Math.min(x + 20, innerWidth - ancho - 6);
  pincel.fillStyle = fondo;
  pincel.beginPath();
  pincel.roundRect(izquierda, y - 46, ancho, 28, 7);
  pincel.fill();
  pincel.fillStyle = '#fff';
  pincel.textAlign = 'left';
  pincel.textBaseline = 'middle';
  pincel.fillText(texto, izquierda + 9, y - 31);
}
