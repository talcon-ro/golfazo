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

  const c = ed.pincel;
  const trazar = (tono: string, grosor: number, cortes: number[]) => {
    recorrer(c, puntos, cierra);
    c.setLineDash(cortes);
    c.lineDashOffset = -ed.latido * 18;
    c.strokeStyle = tono;
    c.lineWidth = grosor;
    c.lineJoin = c.lineCap = 'round';
    c.stroke();
  };

  trazar(TINTA, ancho + 4, []);
  trazar(color, ancho, raya);
  c.setLineDash([]);
}
/** Deja marcado el camino por esos puntos, sin pintarlo */
export function recorrer(c: CanvasRenderingContext2D, puntos: { x: number; y: number }[], cierra: boolean) {
  c.beginPath();
  puntos.forEach(({ x, y }, i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  if (cierra) {
    c.closePath();
  }
}
/** Las dos puntas de un borde de camino. alza: cuánto más arriba del piso */
export const puntasDelBorde = (ed: Editor, { a, b, alturaA: ha, alturaB: hb }: Borde, alza = 0) => [
  enPantalla(ed, a[0], a[1], ha + alza),
  enPantalla(ed, b[0], b[1], hb + alza)
];
/** Un círculo relleno, con borde */
export function dibujarRedondel(
  c: CanvasRenderingContext2D,
  [x, y, radio]: [number, number, number],
  fondo: string,
  borde: string
) {
  c.beginPath();
  c.arc(x, y, radio, 0, 7);
  c.fillStyle = fondo;
  c.strokeStyle = borde;
  c.lineWidth = 3;
  c.fill();
  c.stroke();
}
/** Un cartelito al lado del dedo */
export function dibujarRotulo(ed: Editor, texto: string, { x, y }: { x: number; y: number }, fondo = TINTA) {
  const c = ed.pincel;
  c.font = '700 16px Rubik';
  const ancho = c.measureText(texto).width + 18;
  const izquierda = Math.min(x + 20, innerWidth - ancho - 6);
  c.fillStyle = fondo;
  c.beginPath();
  c.roundRect(izquierda, y - 46, ancho, 28, 7);
  c.fill();
  c.fillStyle = '#fff';
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillText(texto, izquierda + 9, y - 31);
}
