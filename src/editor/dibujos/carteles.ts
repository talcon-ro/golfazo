/* Los carteles sobre las piezas: avisos, cajas con poderes propios y vientos */

import type { Pieza } from '../../mapas/tipos';
import { altoDePieza } from '../armar';
import { enPantalla } from '../camara';
import type { Editor } from '../editor';
import { anguloEnPantalla } from '../manijas/lugares';
import { BLANCO, dibujarRedondel, ELEGIDO, MAL, recorrer, TINTA } from './pincel';

/** Un "!" que salta sobre cada pieza que tiene algo para avisar: rojo si así no se puede jugar */
export function dibujarAvisos(ed: Editor) {
  const c = ed.pincel;
  for (const { pieza: numero, grave: mal } of ed.avisos) {
    const p = numero ? ed.pieza(numero) : null;
    const lugar = p && enPantalla(ed, p.x, p.v, altoDePieza(ed, p) + 1.2);
    if (!lugar || lugar.z > 1) {
      continue;
    }

    const salto = Math.sin(ed.latido * 5) * 3;
    dibujarRedondel(c, [lugar.x, lugar.y - 14 + salto, 13], mal ? MAL : '#e5a353', '#fff');
    c.fillStyle = '#fff';
    c.font = '900 17px Rubik';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('!', lugar.x, lugar.y - 13 + salto);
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
export function dibujarChapa(ed: Editor, p: Pieza) {
  const c = ed.pincel;
  const lugar = enPantalla(ed, p.x, p.v, altoDePieza(ed, p) + 1.15);
  if (lugar.z > 1) {
    return;
  }

  const cuantos = String(p.po!.length);
  c.save();
  c.translate(lugar.x, lugar.y - 13);
  c.font = '900 15px Rubik';
  const ancho = 23 + c.measureText(cuantos).width;
  c.beginPath();
  c.roundRect(-ancho / 2 - 6, -12, ancho + 12, 24, 7);
  c.fillStyle = ELEGIDO;
  c.strokeStyle = TINTA;
  c.lineWidth = 3;
  c.fill();
  c.stroke();
  c.fillStyle = TINTA;
  const izquierda = -ancho / 2 + 6;
  recorrer(
    c,
    RAYO.map(([x, y]) => ({ x: izquierda + x, y })),
    true
  );
  c.fill();
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillText(cuantos, izquierda + 11, 1);
  c.restore();
}

/** Un viento no se ve en la cancha: se muestra con un botón redondo y rayitas que van para donde sopla */
export function dibujarViento(ed: Editor, p: Pieza) {
  const c = ed.pincel;
  const lugar = enPantalla(ed, p.x, p.v, ed.mundo.salida.y + 2);
  if (lugar.z > 1) {
    return;
  }

  const haciaDonde = anguloEnPantalla(ed, p, 0);
  c.save();
  c.translate(lugar.x, lugar.y);
  dibujarRedondel(c, [0, 0, 25], ed.seleccion.has(p.i) ? ELEGIDO : BLANCO, TINTA);
  c.rotate(haciaDonde);
  c.strokeStyle = '#36a9d5';
  c.lineWidth = 4;
  c.lineCap = 'round';
  for (const costado of [-8, 0, 8]) {
    const avance = ((((ed.latido * 30 + costado * 3) % 12) + 12) % 12) - 6;
    c.beginPath();
    c.moveTo(-9 + avance, costado);
    c.lineTo(5 + avance, costado);
    c.stroke();
  }

  c.restore();
}
