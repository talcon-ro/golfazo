/* Todo lo que se dibuja encima de la escena mientras se edita, en orden: lo último queda arriba */

import { bordes, caras } from '../../mapas/caras';
import { esCamino } from '../../mapas/piezas';
import type { Pieza } from '../../mapas/tipos';
import { enPantalla } from '../camara';
import { bordeDebajo } from '../debajo';
import type { Editor } from '../editor';
import { asasDeLaPieza } from '../manijas/lugares';
import type { GestoDibujo, GestoMarco, GestoMover } from '../tipos';
import { trazoAPieza } from '../trazo';
import { dibujarAvisos, dibujarChapa, dibujarViento } from './carteles';
import { dibujarContorno } from './contorno';
import { dibujarAsa, dibujarMedida } from './manija';
import {
  ABIERTO,
  BLANCO,
  dibujarLinea,
  dibujarRotulo,
  ELEGIDO,
  MAL,
  puntasDelBorde,
  recorrer,
  TINTA
} from './pincel';

export function dibujarAyudas(ed: Editor) {
  prepararLienzo(ed);
  if (ed.previa) {
    return;
  }

  const gesto = ed.gesto;
  const seArrastra = (pieza: Pieza) =>
    gesto?.tipo === 'mover' && gesto.piezas.some(otra => otra.i === pieza.i);
  const quietas = ed.hoyo.piezas.filter(pieza => !seArrastra(pieza));
  quietas.filter(pieza => pieza.t === 'viento').forEach(pieza => dibujarViento(ed, pieza));
  if (gesto?.tipo === 'mover') {
    dibujarArrastre(ed, gesto);
  } else {
    const color = gesto?.tipo === 'manija' && gesto.tapaUnHoyo ? MAL : ELEGIDO;
    ed.elegidas.forEach(pieza => dibujarContorno(ed, pieza, color));
  }

  if (gesto?.tipo === 'dibujo' && gesto.puntos.length > 1) {
    dibujarTrazo(ed, gesto);
  } else if (gesto?.tipo === 'marco') {
    dibujarMarco(ed, gesto);
  }

  if (ed.herramienta === 'pared') {
    dibujarParedes(ed);
  }

  const conPoderes = quietas.filter(pieza => pieza.t === 'cubo' && pieza.po?.length);
  conPoderes
    .filter(pieza => !ed.avisos.some(aviso => aviso.pieza === pieza.i))
    .forEach(pieza => dibujarChapa(ed, pieza));
  if (!gesto) {
    dibujarAvisos(ed);
  }

  dibujarManijas(ed);
}

/** Del tamaño de la pantalla, y en blanco */
function prepararLienzo({ lienzo, pincel }: Editor) {
  const k = Math.min(2, devicePixelRatio);
  const [ancho, alto] = [Math.round(innerWidth * k), Math.round(innerHeight * k)];
  if (lienzo.width !== ancho || lienzo.height !== alto) {
    lienzo.width = ancho;
    lienzo.height = alto;
  }

  pincel.setTransform(k, 0, 0, k, 0, 0);
  pincel.clearRect(0, 0, innerWidth, innerHeight);
}

/** Lo que se arrastra ya se ve en 3D: solo se marca lo que no tiene cuerpo, adónde se engancha y si tapa un hoyo */
function dibujarArrastre(ed: Editor, { ahora: pieza, tapaUnHoyo: tapa, enganche: en }: GestoMover) {
  if (tapa) {
    dibujarContorno(ed, pieza, MAL);
    if (ed.cursor) {
      dibujarRotulo(ed, 'Tapa el hoyo', ed.cursor, '#d81f45');
    }
  } else if (pieza.t === 'negro' || pieza.t === 'tornado') {
    dibujarContorno(ed, pieza, BLANCO);
  } else if (pieza.t === 'viento') {
    dibujarViento(ed, pieza);
  }

  if (en) {
    const pincel = ed.pincel;
    const { x, y } = enPantalla(ed, en[0], en[1], pieza.h);
    pincel.beginPath();
    pincel.arc(x, y, 13 + Math.sin(ed.latido * 9) * 3, 0, 7);
    pincel.strokeStyle = TINTA;
    pincel.lineWidth = 9;
    pincel.stroke();
    pincel.strokeStyle = ELEGIDO;
    pincel.lineWidth = 5;
    pincel.stroke();
  }
}
/** El camino que va a quedar si se suelta ahora */
function dibujarTrazo(ed: Editor, gesto: GestoDibujo) {
  const pieza = trazoAPieza(ed, gesto.puntos, gesto.altura);
  if (!pieza) {
    return;
  }

  const pincel = ed.pincel;
  pincel.globalAlpha = 0.75;
  pincel.fillStyle = pincel.strokeStyle = ed.tema.piso;
  pincel.lineWidth = 1;
  for (const { puntos: p, alturas: h } of caras(pieza)) {
    recorrer(
      pincel,
      p.map(([x, v], i) => enPantalla(ed, x, v, h[i])),
      true
    );
    pincel.fill();
    pincel.stroke();
  }

  pincel.globalAlpha = 1;
  for (const borde of bordes(pieza)) {
    dibujarLinea(ed, puntasDelBorde(ed, borde), { color: BLANCO, ancho: 3 });
  }
}
function dibujarMarco({ pincel }: Editor, { x, y, x1, y1 }: GestoMarco) {
  pincel.fillStyle = '#ffc83d33';
  pincel.strokeStyle = ELEGIDO;
  pincel.lineWidth = 3;
  pincel.setLineDash([8, 6]);
  pincel.fillRect(x, y, x1 - x, y1 - y);
  pincel.strokeRect(x, y, x1 - x, y1 - y);
  pincel.setLineDash([]);
}
/** Los bordes que ya no tienen pared, y el que se va a cambiar: verde si se pone, rojo si se saca */
function dibujarParedes(ed: Editor) {
  const debajo = ed.cursor && bordeDebajo(ed, ed.cursor.x, ed.cursor.y);
  if (debajo) {
    const color = debajo.abierto ? ABIERTO : '#ff5b6e';
    dibujarLinea(ed, puntasDelBorde(ed, debajo.b, 0.3), { color, ancho: 7 });
  }

  for (const pieza of ed.hoyo.piezas.filter(esCamino)) {
    for (const borde of bordes(pieza).filter(b => pieza.ab?.includes(b.nombre))) {
      dibujarLinea(ed, puntasDelBorde(ed, borde, 0.05), { color: ABIERTO, ancho: 3, raya: [6, 7] });
    }
  }
}
/** Mientras se tira de una, las otras no molestan */
function dibujarManijas(ed: Editor) {
  const gesto = ed.gesto?.tipo === 'manija' ? ed.gesto : null;
  for (const manija of asasDeLaPieza(ed)) {
    if (!gesto || manija.nombre === gesto.manija) {
      dibujarAsa(ed, manija, manija.nombre === gesto?.manija);
    }
  }

  if (gesto?.movio) {
    dibujarMedida(ed, gesto);
  }
}
