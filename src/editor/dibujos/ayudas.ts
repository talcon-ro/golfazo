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

  const g = ed.gesto;
  const seArrastra = (p: Pieza) => g?.tipo === 'mover' && g.piezas.some(q => q.i === p.i);
  const quietas = ed.hoyo.piezas.filter(p => !seArrastra(p));
  quietas.filter(p => p.t === 'viento').forEach(p => dibujarViento(ed, p));
  if (g?.tipo === 'mover') {
    dibujarArrastre(ed, g);
  } else {
    const color = g?.tipo === 'manija' && g.tapaUnHoyo ? MAL : ELEGIDO;
    ed.elegidas.forEach(p => dibujarContorno(ed, p, color));
  }

  if (g?.tipo === 'dibujo' && g.puntos.length > 1) {
    dibujarTrazo(ed, g);
  } else if (g?.tipo === 'marco') {
    dibujarMarco(ed, g);
  }

  if (ed.herramienta === 'pared') {
    dibujarParedes(ed);
  }

  const conPoderes = quietas.filter(p => p.t === 'cubo' && p.po?.length);
  conPoderes.filter(p => !ed.avisos.some(aviso => aviso.pieza === p.i)).forEach(p => dibujarChapa(ed, p));
  if (!g) {
    dibujarAvisos(ed);
  }

  dibujarManijas(ed);
}

/** Del tamaño de la pantalla, y en blanco */
function prepararLienzo({ lienzo, pincel: c }: Editor) {
  const k = Math.min(2, devicePixelRatio);
  const [ancho, alto] = [Math.round(innerWidth * k), Math.round(innerHeight * k)];
  if (lienzo.width !== ancho || lienzo.height !== alto) {
    lienzo.width = ancho;
    lienzo.height = alto;
  }

  c.setTransform(k, 0, 0, k, 0, 0);
  c.clearRect(0, 0, innerWidth, innerHeight);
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
    const c = ed.pincel;
    const { x, y } = enPantalla(ed, en[0], en[1], pieza.h);
    c.beginPath();
    c.arc(x, y, 13 + Math.sin(ed.latido * 9) * 3, 0, 7);
    c.strokeStyle = TINTA;
    c.lineWidth = 9;
    c.stroke();
    c.strokeStyle = ELEGIDO;
    c.lineWidth = 5;
    c.stroke();
  }
}
/** El camino que va a quedar si se suelta ahora */
function dibujarTrazo(ed: Editor, g: GestoDibujo) {
  const pieza = trazoAPieza(ed, g.puntos, g.altura);
  if (!pieza) {
    return;
  }

  const c = ed.pincel;
  c.globalAlpha = 0.75;
  c.fillStyle = c.strokeStyle = ed.tema.piso;
  c.lineWidth = 1;
  for (const { puntos: p, alturas: h } of caras(pieza)) {
    recorrer(
      c,
      p.map(([x, v], i) => enPantalla(ed, x, v, h[i])),
      true
    );
    c.fill();
    c.stroke();
  }

  c.globalAlpha = 1;
  for (const borde of bordes(pieza)) {
    dibujarLinea(ed, puntasDelBorde(ed, borde), { color: BLANCO, ancho: 3 });
  }
}
function dibujarMarco({ pincel: c }: Editor, { x, y, x1, y1 }: GestoMarco) {
  c.fillStyle = '#ffc83d33';
  c.strokeStyle = ELEGIDO;
  c.lineWidth = 3;
  c.setLineDash([8, 6]);
  c.fillRect(x, y, x1 - x, y1 - y);
  c.strokeRect(x, y, x1 - x, y1 - y);
  c.setLineDash([]);
}
/** Los bordes que ya no tienen pared, y el que se va a cambiar: verde si se pone, rojo si se saca */
function dibujarParedes(ed: Editor) {
  const debajo = ed.cursor && bordeDebajo(ed, ed.cursor.x, ed.cursor.y);
  if (debajo) {
    const color = debajo.abierto ? ABIERTO : '#ff5b6e';
    dibujarLinea(ed, puntasDelBorde(ed, debajo.b, 0.3), { color, ancho: 7 });
  }

  for (const p of ed.hoyo.piezas.filter(esCamino)) {
    for (const borde of bordes(p).filter(b => p.ab?.includes(b.nombre))) {
      dibujarLinea(ed, puntasDelBorde(ed, borde, 0.05), { color: ABIERTO, ancho: 3, raya: [6, 7] });
    }
  }
}
/** Mientras se tira de una, las otras no molestan */
function dibujarManijas(ed: Editor) {
  const g = ed.gesto?.tipo === 'manija' ? ed.gesto : null;
  for (const manija of asasDeLaPieza(ed)) {
    if (!g || manija.nombre === g.manija) {
      dibujarAsa(ed, manija, manija.nombre === g?.manija);
    }
  }

  if (g?.movio) {
    dibujarMedida(ed, g);
  }
}
