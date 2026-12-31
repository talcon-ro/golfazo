/* Los carteles sobre las piezas: avisos, cajas con poderes propios y vientos */

import type { Pieza } from '../../mapas/tipos';
import { altoDePieza } from '../armar';
import { enPantalla } from '../camara';
import type { Editor } from '../editor';
import { anguloEnPantalla } from '../manijas/lugares';
import { BLANCO, dibujarRedondel, ELEGIDO, MAL, recorrer, TINTA } from './pincel';

/** Un "!" que salta sobre cada pieza que tiene algo para avisar: rojo si así no se puede jugar */
export function dibujarAvisos(ed: Editor) {
  const pincel = ed.pincel;
  for (const { pieza: numero, grave: mal } of ed.avisos) {
    const pieza = numero ? ed.pieza(numero) : null;
    const lugar = pieza && enPantalla(ed, pieza.x, pieza.v, altoDePieza(ed, pieza) + 1.2);
    if (!lugar || lugar.z > 1) {
      continue;
    }

    const salto = Math.sin(ed.latido * 5) * 3;
    dibujarRedondel(pincel, [lugar.x, lugar.y - 14 + salto, 13], mal ? MAL : '#e5a353', '#fff');
    pincel.fillStyle = '#fff';
    pincel.font = '900 17px Rubik';
    pincel.textAlign = 'center';
    pincel.textBaseline = 'middle';
    pincel.fillText('!', lugar.x, lugar.y - 13 + salto);
  }
}

const RAYO = [
  [2, -8],
  [-5, 1.5],
  [-0.5, 1.5],
  [-2, 8],
  [5, -1.8],
  [0.6, -1.8]
];
/** Chapita sobre las cajas con poderes propios: un rayo y cuántos son */
export function dibujarChapa(ed: Editor, pieza: Pieza) {
  const pincel = ed.pincel;
  const lugar = enPantalla(ed, pieza.x, pieza.v, altoDePieza(ed, pieza) + 1.15);
  if (lugar.z > 1) {
    return;
  }

  const cuantos = String(pieza.po!.length);
  pincel.save();
  pincel.translate(lugar.x, lugar.y - 13);
  pincel.font = '900 15px Rubik';
  const ancho = 23 + pincel.measureText(cuantos).width;
  pincel.beginPath();
  pincel.roundRect(-ancho / 2 - 6, -12, ancho + 12, 24, 7);
  pincel.fillStyle = ELEGIDO;
  pincel.strokeStyle = TINTA;
  pincel.lineWidth = 3;
  pincel.fill();
  pincel.stroke();
  pincel.fillStyle = TINTA;
  const izquierda = -ancho / 2 + 6;
  recorrer(
    pincel,
    RAYO.map(([x, y]) => ({ x: izquierda + x, y })),
    true
  );
  pincel.fill();
  pincel.textAlign = 'left';
  pincel.textBaseline = 'middle';
  pincel.fillText(cuantos, izquierda + 11, 1);
  pincel.restore();
}

/** Un viento no se ve en la cancha: se muestra con un botón redondo y rayitas que van para donde sopla */
export function dibujarViento(ed: Editor, pieza: Pieza) {
  const pincel = ed.pincel;
  const lugar = enPantalla(ed, pieza.x, pieza.v, ed.mundo.salida.y + 2);
  if (lugar.z > 1) {
    return;
  }

  const haciaDonde = anguloEnPantalla(ed, pieza, 0);
  pincel.save();
  pincel.translate(lugar.x, lugar.y);
  dibujarRedondel(pincel, [0, 0, 25], ed.seleccion.has(pieza.i) ? ELEGIDO : BLANCO, TINTA);
  pincel.rotate(haciaDonde);
  pincel.strokeStyle = '#36a9d5';
  pincel.lineWidth = 4;
  pincel.lineCap = 'round';
  for (const costado of [-8, 0, 8]) {
    const avance = ((((ed.latido * 30 + costado * 3) % 12) + 12) % 12) - 6;
    pincel.beginPath();
    pincel.moveTo(-9 + avance, costado);
    pincel.lineTo(5 + avance, costado);
    pincel.stroke();
  }

  pincel.restore();
}
