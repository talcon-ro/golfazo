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
type Manijas = (completa: PiezaCompleta, y: number, ed: Editor) => EnLaPieza[];

/** Las manijas a la vista, con su lugar en la pantalla */
export function asasDeLaPieza(ed: Editor): Manija[] {
  const pieza = ed.una;
  const ocupado = ed.gesto && ed.gesto.tipo !== 'manija';
  if (!pieza || ed.herramienta !== 'mano' || pieza.fija || ed.previa || ocupado) {
    return [];
  }

  const y = altoDePieza(ed, pieza);
  const manijas = [...(MANIJAS[pieza.t]?.(con(pieza), y, ed) ?? []), ...paraSubir(ed, pieza, y)];
  return manijas.flatMap(({ nombre, l, s, h, dibujo, hacia, masArriba = 0 }): Manija[] => {
    const [x, v] = aHoyo(pieza, l, s);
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
    return [hacia === undefined ? lugar : { ...lugar, giro: anguloEnPantalla(ed, pieza, hacia) }];
  });
}
/** Ángulo en pantalla de una dirección de la pieza */
export function anguloEnPantalla(ed: Editor, pieza: Pieza, a: number) {
  const [x, v] = [pieza.x, pieza.v];
  const y = altoDePieza(ed, pieza);
  const e = (pieza.g + a + 90) * GRADO;
  const q = enPantalla(ed, x, v, y);
  const w = enPantalla(ed, x + Math.cos(e), v + Math.sin(e), y);
  return Math.atan2(w.y - q.y, w.x - q.x);
}

const [ADELANTE, ATRAS, DERECHA, IZQUIERDA] = [0, 180, -90, 90];
const MANIJAS: Partial<Record<Tipo, Manijas>> = {
  recto: tramo,
  escalera: tramo,
  curva: (completa, y) => {
    const [, { l, s, hacia }] = puntas(completa);
    const afuera = completa.gr > 0 ? 1 : -1;
    return [
      { nombre: 'arco', l, s, h: completa.h + completa.su, dibujo: 'flecha', hacia },
      {
        nombre: 'ancho',
        l: -afuera * (completa.an / 2 + 0.2),
        s: 0,
        h: y,
        dibujo: 'flecha',
        hacia: 90 * afuera
      },
      { nombre: 'gira', l: afuera * (completa.an / 2 + 1), s: 0, h: y, dibujo: 'gira' },
      { nombre: 'rampa', l, s, h: completa.h + completa.su, dibujo: 'alto', masArriba: 52 }
    ];
  },
  esquina: (completa, y) => [
    { nombre: 'gira', l: (completa.lado < 0 ? 1 : -1) * (completa.an / 2 + 1), s: 0, h: y, dibujo: 'gira' }
  ],
  disco: (completa, y) => [
    { nombre: 'radio', l: completa.r, s: 0, h: y, dibujo: 'flecha', hacia: DERECHA },
    { nombre: 'gira', l: -completa.r - 1, s: 0, h: y, dibujo: 'gira' }
  ],
  anillo: (completa, y) => [
    { nombre: 'radio', l: completa.r, s: 0, h: y, dibujo: 'flecha', hacia: DERECHA },
    { nombre: 'radio2', l: 0, s: -completa.ri, h: y, dibujo: 'flecha', hacia: ADELANTE },
    { nombre: 'gira', l: -completa.r - 1, s: 0, h: y, dibujo: 'gira' }
  ],
  forma: (completa, y, ed) => [
    ...deLosVertices(completa, true),
    { nombre: 'gira', l: bordeDerecho(completa) + 1.2, s: 0, h: y, dibujo: 'gira' },
    ...delVerticeElegido(completa, ed)
  ],
  trazo: (completa, y, ed) => [
    ...deLosVertices(completa, false),
    { nombre: 'gira', l: bordeDerecho(completa) + completa.an / 2 + 1.2, s: 0, h: y, dibujo: 'gira' },
    { nombre: 'anchoT', l: 0, s: 0, h: completa.h, dibujo: 'flecha', hacia: IZQUIERDA, masArriba: 34 },
    ...delVerticeElegido(completa, ed)
  ],
  muro: (completa, y) =>
    completa.as
      ? [
          { nombre: 'largo2', l: -completa.la / 2 - 0.5, s: 0, h: y, dibujo: 'flecha', hacia: IZQUIERDA },
          { nombre: 'gira', l: completa.la / 2 + 1, s: 0, h: y, dibujo: 'gira' }
        ]
      : [
          { nombre: 'punta1', l: completa.la / 2, s: 0, h: y + 0.5, dibujo: 'flecha', hacia: DERECHA },
          { nombre: 'punta0', l: -completa.la / 2, s: 0, h: y + 0.5, dibujo: 'flecha', hacia: IZQUIERDA }
        ],
  caja: (completa, y) => rectangulo(completa, y),
  torre: (completa, y) => rectangulo(completa, y),
  movil: (completa, y) => [
    ...rectangulo(completa, y),
    { nombre: 'va', l: completa.rx, s: completa.rv, h: y + 0.2, dibujo: 'va' }
  ],
  impulso: (completa, y, ed) => {
    // en una rampa, la punta queda más alta o más baja que el centro
    const enLaPunta = alturaDelPiso(ed, ...aHoyo(completa, 0, completa.la / 2 - 0.05));
    return rectangulo(completa, y, Math.abs(enLaPunta - y) < completa.la ? enLaPunta : y);
  },
  ventilador: (completa, y) => [
    { nombre: 'largo2', l: 0, s: completa.la, h: y + 1, dibujo: 'flecha', hacia: ADELANTE },
    { nombre: 'gira', l: 1.5, s: 0, h: y + 1, dibujo: 'gira' }
  ],
  aspa: (completa, y) => [
    { nombre: 'largo2', l: 0, s: completa.la, h: y + 0.3, dibujo: 'flecha', hacia: ADELANTE }
  ],
  adorno: (completa, y) => {
    const radio = (ADORNOS[completa.q]?.radio ?? 1) * completa.s;
    return [
      { nombre: 'tam', l: -radio - 0.1, s: 0, h: y, dibujo: 'flecha', hacia: IZQUIERDA },
      { nombre: 'gira', l: radio + 0.8, s: 0, h: y, dibujo: 'gira' }
    ];
  },
  portal: (_, y) => [{ nombre: 'gira', l: 1.5, s: 0, h: y, dibujo: 'gira' }],
  paso: (completa, y) => [
    { nombre: 'largo3', l: completa.la / 2 + 0.1, s: 0, h: y, dibujo: 'flecha', hacia: DERECHA }
  ],
  viento: (_, y) => [{ nombre: 'gira', l: 0, s: 2.6, h: y, dibujo: 'gira' }],
  salto: (completa, y) => [{ nombre: 'salto', l: 0, s: 0, h: y + completa.al, dibujo: 'alto' }]
};

function tramo(completa: PiezaCompleta, y: number): EnLaPieza[] {
  return [
    {
      nombre: 'fin',
      l: 0,
      s: completa.la / 2,
      h: completa.h + completa.su,
      dibujo: 'flecha',
      hacia: ADELANTE
    },
    { nombre: 'ini', l: 0, s: -completa.la / 2, h: completa.h, dibujo: 'flecha', hacia: ATRAS },
    { nombre: 'ancho', l: -completa.an / 2 - 0.2, s: 0, h: y, dibujo: 'flecha', hacia: IZQUIERDA },
    { nombre: 'gira', l: completa.an / 2 + 1, s: 0, h: y, dibujo: 'gira' },
    { nombre: 'rampa', l: 0, s: completa.la / 2, h: completa.h + completa.su, dibujo: 'alto', masArriba: 52 }
  ];
}
function rectangulo(completa: PiezaCompleta, y: number, enLaPunta = y): EnLaPieza[] {
  return [
    { nombre: 'largo', l: 0, s: completa.la / 2 + 0.1, h: enLaPunta, dibujo: 'flecha', hacia: ADELANTE },
    { nombre: 'ancho', l: -completa.an / 2 - 0.1, s: 0, h: y, dibujo: 'flecha', hacia: IZQUIERDA },
    { nombre: 'gira', l: completa.an / 2 + 0.9, s: 0, h: y, dibujo: 'gira' }
  ];
}

/* ---------- formas libres y caminos dibujados ---------- */
const verticesDe = ({ pts }: PiezaCompleta) =>
  Array.from({ length: pts.length / 3 }, (_, i) => pts.slice(i * 3, i * 3 + 3));
const bordeDerecho = (completa: PiezaCompleta) => Math.max(...verticesDe(completa).map(([l]) => l));

/** Un punto en cada vértice y un "+" en la mitad de cada borde. Con demasiados vértices, los "+" no entran */
function deLosVertices(completa: PiezaCompleta, cerrada: boolean): EnLaPieza[] {
  const vertices = verticesDe(completa);
  const n = vertices.length;
  const conMas = n < 60 ? vertices.slice(0, cerrada ? n : n - 1) : [];
  return [
    ...conMas.map((q, i): EnLaPieza => {
      const w = vertices[(i + 1) % n];
      return {
        nombre: 'm' + i,
        l: (q[0] + w[0]) / 2,
        s: (q[1] + w[1]) / 2,
        h: completa.h + (q[2] + w[2]) / 2,
        dibujo: 'mas'
      };
    }),
    ...vertices.map(([l, s, h], i): EnLaPieza => ({
      nombre: 'v' + i,
      l,
      s,
      h: completa.h + h,
      dibujo: 'punto'
    }))
  ];
}
function delVerticeElegido(completa: PiezaCompleta, { puntoElegido: vert }: Editor): EnLaPieza[] {
  const elegido = verticesDe(completa)[vert];
  return elegido
    ? [
        {
          nombre: 'vh',
          l: elegido[0],
          s: elegido[1],
          h: completa.h + elegido[2],
          dibujo: 'alto',
          masArriba: 50
        }
      ]
    : [];
}

/** Lo que va sobre la cancha tiene la altura del piso, así que no se puede subir a mano */
function paraSubir(ed: Editor, pieza: Pieza, y: number): EnLaPieza[] {
  const suelto = pieza.t === 'adorno' && Number.isNaN(alturaDelPiso(ed, pieza.x, pieza.v));
  if (!esCamino(pieza) && pieza.t !== 'torre' && pieza.t !== 'gente' && !suelto) {
    return [];
  }

  return [{ nombre: 'alza', l: 0, s: 0, h: y, dibujo: 'alto', masArriba: pieza.t === 'trazo' ? 78 : 40 }];
}
