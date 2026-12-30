/* Qué manijas tiene la pieza elegida y dónde va cada una */

import { ADORNOS } from '../../escena/adornos/adornos';
import { aHoyo, con, esCamino, type PiezaCompleta } from '../../mapas/piezas';
import { puntas } from '../../mapas/puntas';
import type { Pieza, Tipo } from '../../mapas/tipos';
import { altoDePieza, alturaDelPiso } from '../armar';
import { enPantalla } from '../camara';
import type { Editor } from '../editor';
import { G, type Asa } from '../tipos';

/** Una manija, en las medidas de la pieza: l a la derecha, s adelante y h la altura en el hoyo */
interface Manija {
  /** cuál es: dice qué se hace al tirar (ver tirar.ts) */
  k: string;
  l: number;
  s: number;
  h: number;
  ic: Asa['ic'];
  /** hacia dónde apunta la flecha, en grados: 0 es adelante */
  hacia?: number;
  /** píxeles que va más arriba, para no encimarse con otra */
  sube?: number;
}
type Manijas = (a: PiezaCompleta, y: number, ed: Editor) => Manija[];

/** Las manijas a la vista, con su lugar en la pantalla */
export function asasDeLaPieza(ed: Editor): Asa[] {
  const p = ed.una;
  const ocupado = ed.gesto && ed.gesto.t !== 'asa';
  if (!p || ed.herr !== 'mano' || p.fija || ed.previa || ocupado) {
    return [];
  }

  const y = altoDePieza(ed, p);
  const manijas = [...(MANIJAS[p.t]?.(con(p), y, ed) ?? []), ...paraSubir(ed, p, y)];
  return manijas.flatMap(({ k, l, s, h, ic, hacia, sube = 0 }): Asa[] => {
    const [x, v] = aHoyo(p, l, s);
    const enLaPantalla = enPantalla(ed, x, v, h);
    if (enLaPantalla.z >= 1) {
      return [];
    }

    const lugar = { k, x, v, h, ic, sx: enLaPantalla.x, sy: enLaPantalla.y - sube };
    return [hacia === undefined ? lugar : { ...lugar, a: anguloEnPantalla(ed, p, hacia) }];
  });
}
/** Ángulo en pantalla de una dirección de la pieza */
export function anguloEnPantalla(ed: Editor, p: Pieza, a: number) {
  const [x, v] = [p.x, p.v];
  const y = altoDePieza(ed, p);
  const e = (p.g + a + 90) * G;
  const q = enPantalla(ed, x, v, y);
  const w = enPantalla(ed, x + Math.cos(e), v + Math.sin(e), y);
  return Math.atan2(w.y - q.y, w.x - q.x);
}

const [ADELANTE, ATRAS, DERECHA, IZQUIERDA] = [0, 180, -90, 90];
const MANIJAS: Partial<Record<Tipo, Manijas>> = {
  recto: tramo,
  escalera: tramo,
  curva: (a, y) => {
    const [, { l, s, a: hacia }] = puntas(a);
    const afuera = a.gr > 0 ? 1 : -1;
    return [
      { k: 'arco', l, s, h: a.h + a.su, ic: 'flecha', hacia },
      { k: 'ancho', l: -afuera * (a.an / 2 + 0.2), s: 0, h: y, ic: 'flecha', hacia: 90 * afuera },
      { k: 'gira', l: afuera * (a.an / 2 + 1), s: 0, h: y, ic: 'gira' },
      { k: 'rampa', l, s, h: a.h + a.su, ic: 'alto', sube: 52 }
    ];
  },
  esquina: (a, y) => [{ k: 'gira', l: (a.lado < 0 ? 1 : -1) * (a.an / 2 + 1), s: 0, h: y, ic: 'gira' }],
  disco: (a, y) => [
    { k: 'radio', l: a.r, s: 0, h: y, ic: 'flecha', hacia: DERECHA },
    { k: 'gira', l: -a.r - 1, s: 0, h: y, ic: 'gira' }
  ],
  anillo: (a, y) => [
    { k: 'radio', l: a.r, s: 0, h: y, ic: 'flecha', hacia: DERECHA },
    { k: 'radio2', l: 0, s: -a.ri, h: y, ic: 'flecha', hacia: ADELANTE },
    { k: 'gira', l: -a.r - 1, s: 0, h: y, ic: 'gira' }
  ],
  forma: (a, y, ed) => [
    ...deLosVertices(a, true),
    { k: 'gira', l: bordeDerecho(a) + 1.2, s: 0, h: y, ic: 'gira' },
    ...delVerticeElegido(a, ed)
  ],
  trazo: (a, y, ed) => [
    ...deLosVertices(a, false),
    { k: 'gira', l: bordeDerecho(a) + a.an / 2 + 1.2, s: 0, h: y, ic: 'gira' },
    { k: 'anchoT', l: 0, s: 0, h: a.h, ic: 'flecha', hacia: IZQUIERDA, sube: 34 },
    ...delVerticeElegido(a, ed)
  ],
  muro: (a, y) =>
    a.as
      ? [
          { k: 'largo2', l: -a.la / 2 - 0.5, s: 0, h: y, ic: 'flecha', hacia: IZQUIERDA },
          { k: 'gira', l: a.la / 2 + 1, s: 0, h: y, ic: 'gira' }
        ]
      : [
          { k: 'punta1', l: a.la / 2, s: 0, h: y + 0.5, ic: 'flecha', hacia: DERECHA },
          { k: 'punta0', l: -a.la / 2, s: 0, h: y + 0.5, ic: 'flecha', hacia: IZQUIERDA }
        ],
  caja: (a, y) => rectangulo(a, y),
  torre: (a, y) => rectangulo(a, y),
  movil: (a, y) => [...rectangulo(a, y), { k: 'va', l: a.rx, s: a.rv, h: y + 0.2, ic: 'va' }],
  impulso: (a, y, ed) => {
    // en una rampa, la punta queda más alta o más baja que el centro
    const enLaPunta = alturaDelPiso(ed, ...aHoyo(a, 0, a.la / 2 - 0.05));
    return rectangulo(a, y, Math.abs(enLaPunta - y) < a.la ? enLaPunta : y);
  },
  ventilador: (a, y) => [
    { k: 'largo2', l: 0, s: a.la, h: y + 1, ic: 'flecha', hacia: ADELANTE },
    { k: 'gira', l: 1.5, s: 0, h: y + 1, ic: 'gira' }
  ],
  aspa: (a, y) => [{ k: 'largo2', l: 0, s: a.la, h: y + 0.3, ic: 'flecha', hacia: ADELANTE }],
  adorno: (a, y) => {
    const radio = (ADORNOS[a.q]?.radio ?? 1) * a.s;
    return [
      { k: 'tam', l: -radio - 0.1, s: 0, h: y, ic: 'flecha', hacia: IZQUIERDA },
      { k: 'gira', l: radio + 0.8, s: 0, h: y, ic: 'gira' }
    ];
  },
  portal: (_, y) => [{ k: 'gira', l: 1.5, s: 0, h: y, ic: 'gira' }],
  viento: (_, y) => [{ k: 'gira', l: 0, s: 2.6, h: y, ic: 'gira' }],
  salto: (a, y) => [{ k: 'salto', l: 0, s: 0, h: y + a.al, ic: 'alto' }]
};

function tramo(a: PiezaCompleta, y: number): Manija[] {
  return [
    { k: 'fin', l: 0, s: a.la / 2, h: a.h + a.su, ic: 'flecha', hacia: ADELANTE },
    { k: 'ini', l: 0, s: -a.la / 2, h: a.h, ic: 'flecha', hacia: ATRAS },
    { k: 'ancho', l: -a.an / 2 - 0.2, s: 0, h: y, ic: 'flecha', hacia: IZQUIERDA },
    { k: 'gira', l: a.an / 2 + 1, s: 0, h: y, ic: 'gira' },
    { k: 'rampa', l: 0, s: a.la / 2, h: a.h + a.su, ic: 'alto', sube: 52 }
  ];
}
function rectangulo(a: PiezaCompleta, y: number, enLaPunta = y): Manija[] {
  return [
    { k: 'largo', l: 0, s: a.la / 2 + 0.1, h: enLaPunta, ic: 'flecha', hacia: ADELANTE },
    { k: 'ancho', l: -a.an / 2 - 0.1, s: 0, h: y, ic: 'flecha', hacia: IZQUIERDA },
    { k: 'gira', l: a.an / 2 + 0.9, s: 0, h: y, ic: 'gira' }
  ];
}

/* ---------- formas libres y caminos dibujados ---------- */
const verticesDe = ({ pts }: PiezaCompleta) =>
  Array.from({ length: pts.length / 3 }, (_, i) => pts.slice(i * 3, i * 3 + 3));
const bordeDerecho = (a: PiezaCompleta) => Math.max(...verticesDe(a).map(([l]) => l));

/** Un punto en cada vértice y un "+" en la mitad de cada borde. Con demasiados vértices, los "+" no entran */
function deLosVertices(a: PiezaCompleta, cerrada: boolean): Manija[] {
  const vertices = verticesDe(a);
  const n = vertices.length;
  const conMas = n < 60 ? vertices.slice(0, cerrada ? n : n - 1) : [];
  return [
    ...conMas.map((q, i): Manija => {
      const w = vertices[(i + 1) % n];
      return {
        k: 'm' + i,
        l: (q[0] + w[0]) / 2,
        s: (q[1] + w[1]) / 2,
        h: a.h + (q[2] + w[2]) / 2,
        ic: 'mas'
      };
    }),
    ...vertices.map(([l, s, h], i): Manija => ({ k: 'v' + i, l, s, h: a.h + h, ic: 'punto' }))
  ];
}
function delVerticeElegido(a: PiezaCompleta, { vert }: Editor): Manija[] {
  const elegido = verticesDe(a)[vert];
  return elegido
    ? [{ k: 'vh', l: elegido[0], s: elegido[1], h: a.h + elegido[2], ic: 'alto', sube: 50 }]
    : [];
}

/** Lo que va sobre la cancha tiene la altura del piso, así que no se puede subir a mano */
function paraSubir(ed: Editor, p: Pieza, y: number): Manija[] {
  const suelto = p.t === 'adorno' && Number.isNaN(alturaDelPiso(ed, p.x, p.v));
  if (!esCamino(p) && p.t !== 'torre' && p.t !== 'gente' && !suelto) {
    return [];
  }

  return [{ k: 'alza', l: 0, s: 0, h: y, ic: 'alto', sube: p.t === 'trazo' ? 78 : 40 }];
}
