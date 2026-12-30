/* Qué manijas tiene la pieza elegida y dónde va cada una */

import { GRADO } from '../../comun/numeros';
import { ADORNOS } from '../../escena/adornos/adornos';
import { aHoyo, con, esCamino, type PiezaCompleta } from '../../mapas/piezas';
import { puntas } from '../../mapas/puntas';
import type { Pieza, Tipo } from '../../mapas/tipos';
import { altoDePieza, alturaDelPiso } from '../armar';
import { enPantalla } from '../camara';
import type { Editor } from '../editor';
import { type Manija } from '../tipos';

/** Una manija, en las medidas de la pieza: l a la derecha, s adelante y h la altura en el hoyo */
interface EnLaPieza {
  /** cuál es: dice qué se hace al tirar (ver tirar.ts) */
  nombre: string;
  l: number;
  s: number;
  h: number;
  dibujo: Manija['dibujo'];
  /** hacia dónde apunta la flecha, en grados: 0 es adelante */
  hacia?: number;
  /** píxeles que va más arriba, para no encimarse con otra */
  masArriba?: number;
}
type Manijas = (a: PiezaCompleta, y: number, ed: Editor) => EnLaPieza[];

/** Las manijas a la vista, con su lugar en la pantalla */
export function asasDeLaPieza(ed: Editor): Manija[] {
  const p = ed.una;
  const ocupado = ed.gesto && ed.gesto.tipo !== 'manija';
  if (!p || ed.herramienta !== 'mano' || p.fija || ed.previa || ocupado) {
    return [];
  }

  const y = altoDePieza(ed, p);
  const manijas = [...(MANIJAS[p.t]?.(con(p), y, ed) ?? []), ...paraSubir(ed, p, y)];
  return manijas.flatMap(({ nombre, l, s, h, dibujo, hacia, masArriba = 0 }): Manija[] => {
    const [x, v] = aHoyo(p, l, s);
    const enLaPantalla = enPantalla(ed, x, v, h);
    if (enLaPantalla.z >= 1) {
      return [];
    }

    const lugar = {
      nombre,
      x,
      v,
      h,
      dibujo,
      pantallaX: enLaPantalla.x,
      pantallaY: enLaPantalla.y - masArriba
    };
    return [hacia === undefined ? lugar : { ...lugar, giro: anguloEnPantalla(ed, p, hacia) }];
  });
}
/** Ángulo en pantalla de una dirección de la pieza */
export function anguloEnPantalla(ed: Editor, p: Pieza, a: number) {
  const [x, v] = [p.x, p.v];
  const y = altoDePieza(ed, p);
  const e = (p.g + a + 90) * GRADO;
  const q = enPantalla(ed, x, v, y);
  const w = enPantalla(ed, x + Math.cos(e), v + Math.sin(e), y);
  return Math.atan2(w.y - q.y, w.x - q.x);
}

const [ADELANTE, ATRAS, DERECHA, IZQUIERDA] = [0, 180, -90, 90];
const MANIJAS: Partial<Record<Tipo, Manijas>> = {
  recto: tramo,
  escalera: tramo,
  curva: (a, y) => {
    const [, { l, s, hacia }] = puntas(a);
    const afuera = a.gr > 0 ? 1 : -1;
    return [
      { nombre: 'arco', l, s, h: a.h + a.su, dibujo: 'flecha', hacia },
      { nombre: 'ancho', l: -afuera * (a.an / 2 + 0.2), s: 0, h: y, dibujo: 'flecha', hacia: 90 * afuera },
      { nombre: 'gira', l: afuera * (a.an / 2 + 1), s: 0, h: y, dibujo: 'gira' },
      { nombre: 'rampa', l, s, h: a.h + a.su, dibujo: 'alto', masArriba: 52 }
    ];
  },
  esquina: (a, y) => [
    { nombre: 'gira', l: (a.lado < 0 ? 1 : -1) * (a.an / 2 + 1), s: 0, h: y, dibujo: 'gira' }
  ],
  disco: (a, y) => [
    { nombre: 'radio', l: a.r, s: 0, h: y, dibujo: 'flecha', hacia: DERECHA },
    { nombre: 'gira', l: -a.r - 1, s: 0, h: y, dibujo: 'gira' }
  ],
  anillo: (a, y) => [
    { nombre: 'radio', l: a.r, s: 0, h: y, dibujo: 'flecha', hacia: DERECHA },
    { nombre: 'radio2', l: 0, s: -a.ri, h: y, dibujo: 'flecha', hacia: ADELANTE },
    { nombre: 'gira', l: -a.r - 1, s: 0, h: y, dibujo: 'gira' }
  ],
  forma: (a, y, ed) => [
    ...deLosVertices(a, true),
    { nombre: 'gira', l: bordeDerecho(a) + 1.2, s: 0, h: y, dibujo: 'gira' },
    ...delVerticeElegido(a, ed)
  ],
  trazo: (a, y, ed) => [
    ...deLosVertices(a, false),
    { nombre: 'gira', l: bordeDerecho(a) + a.an / 2 + 1.2, s: 0, h: y, dibujo: 'gira' },
    { nombre: 'anchoT', l: 0, s: 0, h: a.h, dibujo: 'flecha', hacia: IZQUIERDA, masArriba: 34 },
    ...delVerticeElegido(a, ed)
  ],
  muro: (a, y) =>
    a.as
      ? [
          { nombre: 'largo2', l: -a.la / 2 - 0.5, s: 0, h: y, dibujo: 'flecha', hacia: IZQUIERDA },
          { nombre: 'gira', l: a.la / 2 + 1, s: 0, h: y, dibujo: 'gira' }
        ]
      : [
          { nombre: 'punta1', l: a.la / 2, s: 0, h: y + 0.5, dibujo: 'flecha', hacia: DERECHA },
          { nombre: 'punta0', l: -a.la / 2, s: 0, h: y + 0.5, dibujo: 'flecha', hacia: IZQUIERDA }
        ],
  caja: (a, y) => rectangulo(a, y),
  torre: (a, y) => rectangulo(a, y),
  movil: (a, y) => [...rectangulo(a, y), { nombre: 'va', l: a.rx, s: a.rv, h: y + 0.2, dibujo: 'va' }],
  impulso: (a, y, ed) => {
    // en una rampa, la punta queda más alta o más baja que el centro
    const enLaPunta = alturaDelPiso(ed, ...aHoyo(a, 0, a.la / 2 - 0.05));
    return rectangulo(a, y, Math.abs(enLaPunta - y) < a.la ? enLaPunta : y);
  },
  ventilador: (a, y) => [
    { nombre: 'largo2', l: 0, s: a.la, h: y + 1, dibujo: 'flecha', hacia: ADELANTE },
    { nombre: 'gira', l: 1.5, s: 0, h: y + 1, dibujo: 'gira' }
  ],
  aspa: (a, y) => [{ nombre: 'largo2', l: 0, s: a.la, h: y + 0.3, dibujo: 'flecha', hacia: ADELANTE }],
  adorno: (a, y) => {
    const radio = (ADORNOS[a.q]?.radio ?? 1) * a.s;
    return [
      { nombre: 'tam', l: -radio - 0.1, s: 0, h: y, dibujo: 'flecha', hacia: IZQUIERDA },
      { nombre: 'gira', l: radio + 0.8, s: 0, h: y, dibujo: 'gira' }
    ];
  },
  portal: (_, y) => [{ nombre: 'gira', l: 1.5, s: 0, h: y, dibujo: 'gira' }],
  viento: (_, y) => [{ nombre: 'gira', l: 0, s: 2.6, h: y, dibujo: 'gira' }],
  salto: (a, y) => [{ nombre: 'salto', l: 0, s: 0, h: y + a.al, dibujo: 'alto' }]
};

function tramo(a: PiezaCompleta, y: number): EnLaPieza[] {
  return [
    { nombre: 'fin', l: 0, s: a.la / 2, h: a.h + a.su, dibujo: 'flecha', hacia: ADELANTE },
    { nombre: 'ini', l: 0, s: -a.la / 2, h: a.h, dibujo: 'flecha', hacia: ATRAS },
    { nombre: 'ancho', l: -a.an / 2 - 0.2, s: 0, h: y, dibujo: 'flecha', hacia: IZQUIERDA },
    { nombre: 'gira', l: a.an / 2 + 1, s: 0, h: y, dibujo: 'gira' },
    { nombre: 'rampa', l: 0, s: a.la / 2, h: a.h + a.su, dibujo: 'alto', masArriba: 52 }
  ];
}
function rectangulo(a: PiezaCompleta, y: number, enLaPunta = y): EnLaPieza[] {
  return [
    { nombre: 'largo', l: 0, s: a.la / 2 + 0.1, h: enLaPunta, dibujo: 'flecha', hacia: ADELANTE },
    { nombre: 'ancho', l: -a.an / 2 - 0.1, s: 0, h: y, dibujo: 'flecha', hacia: IZQUIERDA },
    { nombre: 'gira', l: a.an / 2 + 0.9, s: 0, h: y, dibujo: 'gira' }
  ];
}

/* ---------- formas libres y caminos dibujados ---------- */
const verticesDe = ({ pts }: PiezaCompleta) =>
  Array.from({ length: pts.length / 3 }, (_, i) => pts.slice(i * 3, i * 3 + 3));
const bordeDerecho = (a: PiezaCompleta) => Math.max(...verticesDe(a).map(([l]) => l));

/** Un punto en cada vértice y un "+" en la mitad de cada borde. Con demasiados vértices, los "+" no entran */
function deLosVertices(a: PiezaCompleta, cerrada: boolean): EnLaPieza[] {
  const vertices = verticesDe(a);
  const n = vertices.length;
  const conMas = n < 60 ? vertices.slice(0, cerrada ? n : n - 1) : [];
  return [
    ...conMas.map((q, i): EnLaPieza => {
      const w = vertices[(i + 1) % n];
      return {
        nombre: 'm' + i,
        l: (q[0] + w[0]) / 2,
        s: (q[1] + w[1]) / 2,
        h: a.h + (q[2] + w[2]) / 2,
        dibujo: 'mas'
      };
    }),
    ...vertices.map(([l, s, h], i): EnLaPieza => ({ nombre: 'v' + i, l, s, h: a.h + h, dibujo: 'punto' }))
  ];
}
function delVerticeElegido(a: PiezaCompleta, { puntoElegido: vert }: Editor): EnLaPieza[] {
  const elegido = verticesDe(a)[vert];
  return elegido
    ? [{ nombre: 'vh', l: elegido[0], s: elegido[1], h: a.h + elegido[2], dibujo: 'alto', masArriba: 50 }]
    : [];
}

/** Lo que va sobre la cancha tiene la altura del piso, así que no se puede subir a mano */
function paraSubir(ed: Editor, p: Pieza, y: number): EnLaPieza[] {
  const suelto = p.t === 'adorno' && Number.isNaN(alturaDelPiso(ed, p.x, p.v));
  if (!esCamino(p) && p.t !== 'torre' && p.t !== 'gente' && !suelto) {
    return [];
  }

  return [{ nombre: 'alza', l: 0, s: 0, h: y, dibujo: 'alto', masArriba: p.t === 'trazo' ? 78 : 40 }];
}
