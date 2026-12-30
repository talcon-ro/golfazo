import { CANCHAS } from './canchas';
import { TEMAS, type Tema } from './escena/temas';
import { AIRE_MURO, entradas, ocupado, pisaCopa, pisaTornado } from './copa';
import {
  adentro,
  alturaLista,
  compilar,
  distNav,
  distSeg,
  enCaja,
  suelo,
  triangular,
  M,
  type Mundo
} from './mundo';
import { IDS, type IdPoder } from './poderes';
import type { Adorno, Ambientacion, DatosCancha, DatosHoyo, Hora, Piso } from './tipos';

/* Mapas hechos con el creador. Un mapa es una lista de hoyos y cada hoyo una lista de piezas sueltas: el fácil y el experto
   editan lo mismo. Acá está el formato (.golfazo), la forma de cada pieza y cómo todo eso se convierte en una cancha.
   Ejes: x a la derecha, v hacia adelante, h la altura, g el giro en grados (positivo = a la izquierda). */
export const VERSION = 1;

export type Tipo =
  | 'recto'
  | 'curva'
  | 'esquina'
  | 'disco'
  | 'anillo'
  | 'escalera'
  | 'forma'
  | 'trazo'
  | 'salida'
  | 'hoyo'
  | 'muro'
  | 'caja'
  | 'bumper'
  | 'salto'
  | 'ventilador'
  | 'aspa'
  | 'portal'
  | 'impulso'
  | 'movil'
  | 'cubo'
  | 'negro'
  | 'tornado'
  | 'viento'
  | 'torre'
  | 'adorno'
  | 'gente';
export interface Pieza {
  i: number;
  t: Tipo;
  x: number;
  v: number;
  h: number;
  g: number;
  /** ancho, largo, alto, cuánto sube, radio, radio de adentro, grados, corte de la esquina, cantidad (lados, brazos, escalones), lado (1 derecha, -1 izquierda) */
  an?: number;
  la?: number;
  al?: number;
  su?: number;
  r?: number;
  ri?: number;
  gr?: number;
  co?: number;
  n?: number;
  lado?: number;
  /** golpes que suma embocar en esta copa */
  mas?: number;
  /** formas libres y caminos dibujados: l, s, altura extra, l, s… desde el lugar de la pieza. rec = esquinas sin redondear */
  pts?: number[];
  rec?: boolean;
  /** bordes sin pared */
  ab?: string[];
  /** período, fase 0..1, fuerza, recorrido a lo ancho y a lo largo */
  per?: number;
  fase?: number;
  fz?: number;
  rx?: number;
  rv?: number;
  /** qué adorno es, aspecto de un obstáculo, variante de color, tamaño */
  q?: string;
  as?: number;
  c?: number;
  s?: number;
  /** color propio (piso, torre) y de la pared; hielo */
  col?: string;
  cw?: string;
  hie?: boolean;
  /** poderes que da un cubo; pareja de un portal; grupo; trabada */
  po?: IdPoder[];
  par?: number;
  gru?: number;
  fija?: boolean;
  /** adónde manda un trampolín (solo guía a los bots); si falta, se calcula */
  dx?: number;
  dv?: number;
}
export interface HoyoMapa {
  nombre: string;
  /** 0 = se calcula */ par: number;
  piezas: Pieza[];
  col?: { piso?: string; pared?: string; obst?: string };
  hielo?: boolean;
  moco?: boolean;
  /** dibujo del piso en un mundo de vidrio */ suelo?: number;
  poderes?: IdPoder[];
  /** segundos; 0 = según el par; -1 = sin límite */ reloj?: number;
}
export const COLORES_MAPA = {
  piso: 'Piso',
  pared: 'Paredes',
  obst: 'Obstáculos',
  bandera: 'Bandera',
  mec1: 'Mecanismos',
  mec2: 'Mecanismos, detalle',
  cielo1: 'Cielo, arriba',
  cielo2: 'Cielo, abajo',
  mono1: 'Torres del fondo 1',
  mono2: 'Torres del fondo 2',
  mono3: 'Torres del fondo 3',
  bicho1: 'Serpentina 1',
  bicho2: 'Serpentina 2',
  bicho3: 'Serpentina 3',
  sol: 'Luz del sol'
};
export type ClaveColor = keyof typeof COLORES_MAPA;
export interface Ambiente {
  /** cancha que da el punto de partida */ tema: string;
  col: Partial<Record<ClaveColor, string>>;
  /** dibujito con contorno; si falta, como el tema */ tinta?: boolean;
  estrellas?: boolean;
  hora: Hora;
  luz: number;
  torres: number;
  gente: number;
  bicho: boolean;
  musica: number;
  sucesos: string[];
  cada: number;
}
export interface Mapa {
  id: string;
  rev: number;
  nombre: string;
  autor: string;
  lema: string;
  amb: Ambiente;
  hoyos: HoyoMapa[];
  foto?: string;
  creado: number;
}

/** Medidas de una pieza recién puesta */
export const DEF: Record<Tipo, Partial<Pieza>> = {
  recto: { an: 4.4, la: 8, su: 0 },
  curva: { an: 4.4, r: 5, gr: 90, su: 0 },
  esquina: { an: 4.4, la: 4.4, co: 2, lado: 1 },
  disco: { r: 5, n: 20 },
  anillo: { r: 8, ri: 3.6, n: 24, gr: 360 },
  escalera: { an: 4.4, la: 5, su: -1.8, n: 4 },
  forma: { pts: [-4, -3, 0, 4, -3, 0, 4, 3, 0, -4, 3, 0] },
  trazo: { an: 4.4, pts: [0, -4, 0, 0, 4, 0] },
  salida: {},
  hoyo: { mas: 0 },
  muro: { la: 3 },
  caja: { an: 1.2, la: 1.2, al: 0.8, as: 0 },
  bumper: {},
  salto: { al: 1.8 },
  ventilador: { la: 8, an: 2.2, fz: 7 },
  aspa: { n: 3, la: 2, per: 6, fase: 0 },
  portal: { par: 0 },
  impulso: { la: 2.2, an: 1.8 },
  movil: { an: 1.4, la: 1.2, al: 0.8, rx: 1.4, rv: 0, per: 4, fase: 0, as: 0 },
  cubo: {},
  negro: {},
  tornado: {},
  viento: { fz: 6 },
  torre: { an: 6, la: 6, c: 0 },
  adorno: { q: 'arbol', s: 1, c: 0 },
  gente: {}
};
/** Paredes con forma: hacia dónde sale cada brazo (as: 0 recta, 1 en Y, 2 en T, 3 en L, 4 en cruz) */
export const BRAZOS: Record<number, number[]> = {
  1: [90, 210, 330],
  2: [0, 180, 270],
  3: [0, 90],
  4: [0, 90, 180, 270]
};
export const CAMINO: Tipo[] = ['recto', 'curva', 'esquina', 'disco', 'anillo', 'escalera', 'forma', 'trazo'];
export const VISTA: Tipo[] = ['torre', 'adorno', 'gente'];
export const esCamino = (p: Pieza) => CAMINO.includes(p.t);
export const esVista = (p: Pieza) => VISTA.includes(p.t);
/** Va apoyada en el piso, a la altura que tenga ahí */
export const vaEnPiso = (p: Pieza) => !esCamino(p) && !esVista(p) && p.t !== 'viento' && p.t !== 'ventilador';
/** La pieza con lo que le falte completado */
export const con = (p: Pieza) =>
  ({ ...DEF[p.t], ...p }) as Pieza &
    Required<
      Pick<
        Pieza,
        | 'an'
        | 'la'
        | 'al'
        | 'su'
        | 'r'
        | 'ri'
        | 'gr'
        | 'co'
        | 'n'
        | 'lado'
        | 'pts'
        | 'per'
        | 'fase'
        | 'fz'
        | 'rx'
        | 'rv'
        | 'q'
        | 'as'
        | 'c'
        | 's'
        | 'par'
        | 'mas'
      >
    >;

const G = Math.PI / 180;
const r3 = (n: number) => Math.round(n * 1000) / 1000;
type Par = [number, number];
/** De las coordenadas de la pieza (l a la derecha, s adelante) a las del hoyo, y al revés */
export const aHoyo = (p: { x: number; v: number; g: number }, l: number, s: number): Par => {
  const c = Math.cos(p.g * G);
  const n = Math.sin(p.g * G);
  return [r3(p.x + l * c - s * n), r3(p.v + l * n + s * c)];
};

export const aPieza = (p: { x: number; v: number; g: number }, x: number, v: number): Par => {
  const c = Math.cos(p.g * G);
  const n = Math.sin(p.g * G);
  const a = x - p.x;
  const b = v - p.v;
  return [r3(a * c + b * n), r3(-a * n + b * c)];
};

/* ---------- forma de cada pedazo de camino ---------- */
/** Un polígono de piso. k: nombre de cada borde (para sacarle la pared); null = unión de adentro */
export interface Cara {
  p: Par[];
  h: number[];
  k: (string | null)[];
}

const corta = (a: Par, b: Par, c: Par, d: Par): Par | null => {
  const x = b[0] - a[0];
  const y = b[1] - a[1];
  const z = d[0] - c[0];
  const w = d[1] - c[1];
  const e = x * w - y * z;
  if (Math.abs(e) < 1e-9) {
    return null;
  }

  const t = ((c[0] - a[0]) * w - (c[1] - a[1]) * z) / e;
  const u = ((c[0] - a[0]) * y - (c[1] - a[1]) * x) / e;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? [a[0] + x * t, a[1] + y * t] : null;
};

/** Cinta de ancho parejo a lo largo de una línea [l, s, altura]. seg: de qué tramo del dibujo original sale cada punto */
function cinta(q: number[][], seg: number[], an: number): Cara[] {
  const n = q.length;
  const lado = (s: number) => {
    const P: Par[] = [];
    const H = q.map(a => a[2]);
    for (let i = 0; i < n; i++) {
      const N = (a: number[], b: number[]) => {
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
      };

      const a = N(q[Math.max(0, i - 1)], q[Math.max(1, i)]);
      const b = N(q[Math.min(n - 2, i)], q[Math.min(n - 1, i + 1)]);
      const k = Math.max(0.5, 1 + a[0] * b[0] + a[1] * b[1]);
      P.push([
        q[i][0] + ((((a[0] + b[0]) / k) * an) / 2) * s,
        q[i][1] + ((((a[1] + b[1]) / k) * an) / 2) * s
      ]);
    }

    // del lado de adentro de una curva cerrada los bordes se cruzan: se juntan en un punto
    for (let i = 0; i < n - 2; i++) {
      for (let j = Math.min(n - 2, i + 60); j >= i + 2; j--) {
        let L = 0;
        for (let k = i; k <= j; k++) {
          L += Math.hypot(q[k + 1][0] - q[k][0], q[k + 1][1] - q[k][1]);
        }

        if (L > an * 3.6) {
          continue;
        }

        const X = corta(P[i], P[i + 1], P[j], P[j + 1]);
        if (X) {
          const h = (H[i + 1] + H[j]) / 2;
          for (let k = i + 1; k <= j; k++) {
            P[k] = X;
            H[k] = h;
          }

          i = j - 1;
          break;
        }
      }
    }

    return { P, H };
  };

  const D = lado(1);
  const I = lado(-1);
  const r: Cara[] = [];
  for (let i = 0; i < n - 1; i++) {
    r.push({
      p: [I.P[i], D.P[i], D.P[i + 1], I.P[i + 1]],
      h: [I.H[i], D.H[i], D.H[i + 1], I.H[i + 1]],
      k: [i ? null : 'a', 'd' + seg[i], i === n - 2 ? 'b' : null, 'i' + seg[i]]
    });
  }

  return r;
}

/** Línea central de un camino dibujado, ya suavizada: puntos [l, s, altura] y el tramo de cada uno */
export function centro(p: Pieza): { q: number[][]; seg: number[] } {
  const a = con(p);
  const c: number[][] = [];
  for (let i = 0; i + 2 < a.pts.length; i += 3) {
    const z = [a.pts[i], a.pts[i + 1], a.pts[i + 2]];
    const u = c[c.length - 1];
    if (!u || Math.hypot(u[0] - z[0], u[1] - z[1]) > 0.05) {
      c.push(z);
    }
  }

  if (c.length === 1) {
    c.push([c[0][0], c[0][1] + 1, c[0][2]]);
  }

  if (!c.length) {
    return { q: [], seg: [] };
  }

  const q: number[][] = [];
  const seg: number[] = [];
  const n = c.length;
  if (a.rec || n < 3) {
    // tramos rectos con la punta de afuera cortada, como las esquinas de siempre
    c.forEach((z, i) => {
      if (!i || i === n - 1) {
        q.push(z);
        seg.push(Math.min(i, n - 2));
        return;
      }

      for (const [o, s] of [
        [c[i - 1], i - 1],
        [c[i + 1], i]
      ] as [number[], number][]) {
        const L = Math.hypot(o[0] - z[0], o[1] - z[1]);
        const k = Math.min(a.an * 0.34, L * 0.45) / L;
        q.push(z.map((e, j) => e + (o[j] - e) * k));
        seg.push(s);
      }
    });
    return { q, seg };
  }

  for (let i = 0; i < n - 1; i++) {
    const A = c[Math.max(0, i - 1)];
    const B = c[i];
    const C = c[i + 1];
    const D = c[Math.min(n - 1, i + 2)];
    const m = Math.max(1, Math.round(Math.hypot(C[0] - B[0], C[1] - B[1]) / 0.9));
    for (let k = 0; k < m; k++) {
      const t = k / m;
      const t2 = t * t;
      const t3 = t2 * t;
      q.push(
        [0, 1, 2].map(
          j =>
            0.5 *
            (2 * B[j] +
              (C[j] - A[j]) * t +
              (2 * A[j] - 5 * B[j] + 4 * C[j] - D[j]) * t2 +
              (3 * B[j] - A[j] - 3 * C[j] + D[j]) * t3)
        )
      );
      seg.push(i);
    }
  }

  q.push(c[n - 1]);
  seg.push(n - 2);
  return { q, seg };
}

/** Polígonos de piso de una pieza, en las coordenadas del hoyo */
export function caras(p: Pieza): Cara[] {
  const a = con(p);
  const k = a.an / 2;
  const m = a.la / 2;
  const l: Cara[] = [];
  switch (p.t) {
    case 'recto':
      l.push({
        p: [
          [-k, -m],
          [k, -m],
          [k, m],
          [-k, m]
        ],
        h: [0, 0, a.su, a.su],
        k: ['a', 'd', 'b', 'i']
      });
      break;
    case 'escalera': {
      const n = Math.max(2, Math.round(a.n));
      for (let i = 0; i < n; i++) {
        const s0 = -m + (a.la * i) / n;
        const s1 = -m + (a.la * (i + 1)) / n;
        const h = (a.su * i) / (n - 1);
        l.push({
          p: [
            [-k, s0],
            [k, s0],
            [k, s1],
            [-k, s1]
          ],
          h: [h, h, h, h],
          k: [i ? null : 'a', 'd', i === n - 1 ? 'b' : null, 'i']
        });
      }

      break;
    }
    case 'curva': {
      const s = Math.sign(a.gr) || 1;
      const n = Math.max(2, Math.round(Math.abs(a.gr) / 11.25));
      const en = (R: number, i: number): Par => {
        const f = (i / n - 0.5) * Math.abs(a.gr) * G;
        return [s * (a.r - R * Math.cos(f)), R * Math.sin(f)];
      };

      const R0 = Math.max(0.01, a.r - k);
      const R1 = a.r + k;
      for (let i = 0; i < n; i++) {
        const h0 = (a.su * i) / n;
        const h1 = (a.su * (i + 1)) / n;
        const I = s > 0 ? R1 : R0;
        const D = s > 0 ? R0 : R1;
        l.push({
          p: [en(I, i), en(D, i), en(D, i + 1), en(I, i + 1)],
          h: [h0, h0, h1, h1],
          k: [i ? null : 'a', 'd', i === n - 1 ? 'b' : null, 'i']
        });
      }

      break;
    }
    case 'esquina': {
      const s = a.lado < 0 ? -1 : 1;
      const w = a.la;
      const c = Math.max(0, Math.min(a.co, a.an - 0.4, w - 0.4));
      const P = (z: number, u: number): Par => [u * s, z - w / 2];
      const q: Par[] =
        c > 0
          ? [P(0, -k), P(0, k), P(w, k), P(w, -k + c), P(w - c, -k)]
          : [P(0, -k), P(0, k), P(w, k), P(w, -k)];
      l.push({ p: q, h: q.map(() => 0), k: c > 0 ? ['a', 'b', 'e', 'c', 'i'] : ['a', 'b', 'e', 'i'] });
      break;
    }
    case 'disco': {
      const n = Math.max(3, Math.round(a.n));
      const q = Array.from({ length: n }, (_, i): Par => {
        const f = ((i + 0.5) * 2 * Math.PI) / n - Math.PI / 2;
        return [a.r * Math.cos(f), a.r * Math.sin(f)];
      });
      l.push({ p: q, h: q.map(() => 0), k: q.map((_, i) => 'e' + i) });
      break;
    }
    case 'anillo': {
      const n = Math.max(3, Math.round(a.n));
      const T = Math.min(360, Math.max(10, Math.abs(a.gr)));
      const all = T >= 359.9;
      const R0 = Math.max(0.05, Math.min(a.ri, a.r - 0.3));
      const en = (R: number, i: number): Par => {
        const f = ((i / n) * T - T / 2 - 90) * G;
        return [R * Math.cos(f), R * Math.sin(f)];
      };

      for (let i = 0; i < n; i++) {
        l.push({
          p: [en(R0, i), en(a.r, i), en(a.r, i + 1), en(R0, i + 1)],
          h: [0, 0, 0, 0],
          k: [all || i ? null : 'a', 'e' + i, all || i < n - 1 ? null : 'b', 'n' + i]
        });
      }

      break;
    }
    case 'forma': {
      const q: Par[] = [];
      const h: number[] = [];
      for (let i = 0; i + 2 < a.pts.length; i += 3) {
        q.push([a.pts[i], a.pts[i + 1]]);
        h.push(a.pts[i + 2]);
      }

      if (q.length > 2) {
        l.push({ p: q, h, k: q.map((_, i) => 'e' + i) });
      }

      break;
    }
    case 'trazo': {
      const { q, seg } = centro(p);
      if (q.length > 1) {
        l.push(...cinta(q, seg, a.an));
      }

      break;
    }
  }

  return l.map(c => ({ k: c.k, h: c.h.map(y => r3(y + p.h)), p: c.p.map(([u, s]) => aHoyo(p, u, s)) }));
}

/** Los bordes de afuera de una pieza: por dónde se le puede enganchar otra */
export interface Borde {
  a: Par;
  b: Par;
  ha: number;
  hb: number;
  k: string;
  /** hacia afuera */ nx: number;
  nv: number;
}
export function bordes(p: Pieza): Borde[] {
  return caras(p).flatMap(c => {
    let s = 0;
    c.p.forEach((a, i) => {
      const b = c.p[(i + 1) % c.p.length];
      s += a[0] * b[1] - b[0] * a[1];
    });
    const q = s < 0 ? -1 : 1;
    return c.p.flatMap((a, i) => {
      const b = c.p[(i + 1) % c.p.length];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return c.k[i] && L > 0.05
        ? [
            {
              a,
              b,
              ha: c.h[i],
              hb: c.h[(i + 1) % c.p.length],
              k: c.k[i]!,
              nx: ((b[1] - a[1]) / L) * q,
              nv: (-(b[0] - a[0]) / L) * q
            }
          ]
        : [];
    });
  });
}

/** Puntas de una pieza: lugar, altura sobre la pieza y hacia dónde sale (grados, 0 = adelante) */
export function puntas(p: Pieza): { l: number; s: number; h: number; a: number; an: number }[] {
  const a = con(p);
  const m = a.la / 2;
  switch (p.t) {
    case 'recto':
    case 'escalera':
      return [
        { l: 0, s: -m, h: 0, a: 180, an: a.an },
        { l: 0, s: m, h: a.su, a: 0, an: a.an }
      ];
    case 'curva': {
      const s = Math.sign(a.gr) || 1;
      const f = Math.abs(a.gr) / 2;
      const x = s * a.r * (1 - Math.cos(f * G));
      const y = a.r * Math.sin(f * G);
      return [
        { l: x, s: -y, h: 0, a: 180 + s * f, an: a.an },
        { l: x, s: y, h: a.su, a: -s * f, an: a.an }
      ];
    }
    case 'esquina':
      return [
        { l: 0, s: -m, h: 0, a: 180, an: a.an },
        { l: ((a.lado < 0 ? -1 : 1) * a.an) / 2, s: 0, h: 0, a: a.lado < 0 ? 90 : -90, an: a.la }
      ];
    case 'trazo': {
      const { q } = centro(p);
      const n = q.length;
      if (n < 2) {
        return [];
      }

      const d = (u: number[], w: number[]) => Math.atan2(w[1] - u[1], w[0] - u[0]) / G - 90;
      return [
        { l: q[0][0], s: q[0][1], h: q[0][2], a: d(q[1], q[0]), an: a.an },
        { l: q[n - 1][0], s: q[n - 1][1], h: q[n - 1][2], a: d(q[n - 2], q[n - 1]), an: a.an }
      ];
    }
    case 'disco':
    case 'anillo':
      return Array.from({ length: 8 }, (_, i) => ({
        l: Math.sin(i * 45 * G) * a.r * 0.96,
        s: Math.cos(i * 45 * G) * a.r * 0.96,
        h: 0,
        a: -i * 45,
        an: Math.min(4.4, a.r)
      }));
    case 'forma':
      return bordes({ ...p, x: 0, v: 0, h: 0, g: 0 }).map(b => ({
        l: (b.a[0] + b.b[0]) / 2,
        s: (b.a[1] + b.b[1]) / 2,
        h: (b.ha + b.hb) / 2,
        a: Math.atan2(b.nv, b.nx) / G - 90,
        an: Math.hypot(b.b[0] - b.a[0], b.b[1] - b.a[1])
      }));
  }

  return [];
}

const enCara = (c: Cara, x: number, v: number) =>
  adentro(
    c.p.map(q => ({ x: q[0], z: q[1] })),
    x,
    v
  );
/** Altura de un polígono en un punto; afuera, la de la prolongación del borde más cercano */
const alturaCara = (c: Cara, x: number, v: number) => {
  if (new Set(c.h).size === 1) {
    return c.h[0];
  }

  const y = alturaDe([{ p: c.p.flat(), h: c.h }], x, v);
  if (y === y) {
    return y;
  }

  let a = 0;
  let b = 0;
  c.p.forEach((q, i) => {
    const w = 1 / (0.001 + (q[0] - x) ** 2 + (q[1] - v) ** 2);
    a += w;
    b += w * c.h[i];
  });
  return b / a;
};

/** Altura del piso en un punto, la más alta si hay varios; NaN si no hay */
export function alturaDe(P: Piso[], x: number, v: number): number {
  let r = NaN;
  for (const q of P) {
    const V = q.h.map((y, i) => ({ x: q.p[i * 2], y, z: -q.p[i * 2 + 1] }));
    if (!adentro(V, x, -v)) {
      continue;
    }

    let A = 0;
    V.forEach((a, i) => {
      const b = V[(i + 1) % V.length];
      A += a.x * -b.z + b.x * a.z;
    });
    if (A < 0) {
      V.reverse();
    }

    const l: number[] = [];
    for (const i of triangular(V)) {
      l.push(V[i].x, V[i].y, V[i].z);
    }

    const y = alturaLista(l, x, -v);
    if (y === y && !(y < r)) {
      r = y;
    }
  }

  return r;
}

/** Altura del camino de una lista de piezas en un punto */
export const pisoEn = (l: Pieza[], x: number, v: number) =>
  alturaDe(
    l.filter(esCamino).flatMap(p => caras(p).map(c => ({ p: c.p.flat(), h: c.h }))),
    x,
    v
  );

/* ---------- las piezas como vías de tren: enganchar una atrás de otra y que lo que sigue acompañe ---------- */
/** Punta k de una pieza en el hoyo: lugar, altura y hacia dónde sale */
export const puntaDe = (p: Pieza, k: number) => {
  const u = puntas(p)[k];
  if (!u) {
    return null;
  }

  const [x, v] = aHoyo(p, u.l, u.s);
  return { x, v, h: p.h + u.h, a: p.g + u.a, an: u.an };
};

const junto = (p: Pieza, x: number, v: number, h: number) =>
  esCamino(p) &&
  caras(p).some(
    c =>
      (enCara(c, x, v) ||
        c.p.some(
          (a, i) =>
            distSeg(x, v, a[0], a[1], c.p[(i + 1) % c.p.length][0], c.p[(i + 1) % c.p.length][1]) < 0.12
        )) &&
      Math.abs(alturaCara(c, x, v) - h) < 1.2
  );
/** Puntas de una pieza que no tienen nada enganchado */
export const puntasLibres = (p: Pieza, l: Pieza[]) =>
  puntas(p)
    .map((_, k) => k)
    .filter(k => {
      const u = puntaDe(p, k)!;
      const a = (u.a + 90) * G;
      const x = u.x + Math.cos(a) * 0.3;
      const v = u.v + Math.sin(a) * 0.3;
      return !l.some(q => q.i !== p.i && junto(q, x, v, u.h));
    });
/** Acomoda p con su punta w contra la punta k de base */
export function pegar(p: Pieza, w: number, base: Pieza, k: number) {
  const u = puntaDe(base, k);
  const z = puntas(p)[w];
  if (!u || !z) {
    return;
  }

  const re = base.t === 'disco' || base.t === 'anillo' || p.t === 'disco' || p.t === 'anillo' ? 0.3 : 0;
  p.g = r3(u.a + 180 - z.a);
  const [x, v] = aHoyo({ x: 0, v: 0, g: p.g }, z.l, z.s);
  const a = (u.a + 90) * G;
  p.x = r3(u.x - x - Math.cos(a) * re);
  p.v = r3(u.v - v - Math.sin(a) * re);
  p.h = r3(u.h - z.h);
}

/** Piezas de camino enganchadas después de la punta k, siguiendo la cadena. Vacío si dan toda la vuelta */
export function cola(p: Pieza, k: number, l: Pieza[]): Pieza[] {
  const C = l.filter(q => esCamino(q) && q.i !== p.i);
  const toca = (a: Pieza, b: Pieza) =>
    puntas(a).some((_, i) => {
      const u = puntaDe(a, i)!;
      const e = (u.a + 90) * G;
      return junto(b, u.x + Math.cos(e) * 0.2, u.v + Math.sin(e) * 0.2, u.h);
    });
  const U = (k: number) => {
    const u = puntaDe(p, k)!;
    const e = (u.a + 90) * G;
    return C.filter(q => junto(q, u.x + Math.cos(e) * 0.3, u.v + Math.sin(e) * 0.3, u.h));
  };

  if (!puntas(p)[k]) {
    return [];
  }

  const r = new Set(U(k));
  const pend = [...r];
  while (pend.length) {
    const a = pend.pop()!;
    for (const b of C) {
      if (!r.has(b) && (toca(a, b) || toca(b, a))) {
        r.add(b);
        pend.push(b);
      }
    }
  }

  const o = puntas(p).length === 2 ? U(1 - k) : [];
  return o.some(q => r.has(q)) ? [] : [...r];
}

/** Lo que está apoyado en estas piezas y en ninguna otra más alta */
export const encima = (C: Pieza[], l: Pieza[]) => {
  const s = new Set(C.map(p => p.i));
  const R = l.filter(p => esCamino(p) && !s.has(p.i));
  return l
    .filter(p => !esCamino(p) && !s.has(p.i) && p.t !== 'viento' && p.t !== 'torre' && p.t !== 'gente')
    .filter(p => {
      const y = pisoEn(C, p.x, p.v);
      if (y !== y) {
        return false;
      }

      const z = pisoEn(R, p.x, p.v);
      return !(z > y + 0.01);
    });
};

/** Mueve piezas todas juntas: giro alrededor de un punto y después un corrimiento */
export function mover(l: Pieza[], cx: number, cv: number, g: number, dx: number, dv: number, dh = 0) {
  for (const p of l) {
    const [x, v] = aHoyo({ x: cx, v: cv, g }, p.x - cx, p.v - cv);
    p.x = r3(x + dx);
    p.v = r3(v + dv);
    if (g) {
      p.g = r3(p.g + g);
    }

    if (dh && !vaEnPiso(p)) {
      p.h = r3(p.h + dh);
    }
  }
}

/** Cambia una pieza de camino y hace que todo lo que sigue después de su punta final la acompañe */
export function conCola(p: Pieza, l: Pieza[], f: () => void) {
  const k = 1;
  const u = puntaDe(p, k);
  const c = u && puntas(p).length === 2 ? cola(p, k, l) : [];
  const T = [...c, ...encima(c, l).filter(q => !c.includes(q))];
  const ini = puntaDe(p, 0);
  f();
  const z = puntaDe(p, 0);
  if (ini && z && u && puntas(p).length === 2) {
    const [a, b] = [ini.x - z.x, ini.v - z.v];
    p.x = r3(p.x + a);
    p.v = r3(p.v + b);
  }

  const w = puntaDe(p, k);
  if (!T.length || !u || !w) {
    return;
  }

  const g = ((((w.a - u.a + 180) % 360) + 360) % 360) - 180;
  mover(T, u.x, u.v, g, w.x - u.x, w.v - u.v, w.h - u.h);
}

/** Da vuelta como en un espejo, de izquierda a derecha, alrededor de cx */
export function espejo(l: Pieza[], cx: number) {
  for (const p of l) {
    p.x = r3(2 * cx - p.x);
    p.g = r3(-p.g);
    if (p.gr && p.t === 'curva') {
      p.gr = -p.gr;
    }

    if (p.lado || p.t === 'esquina') {
      p.lado = -(p.lado ?? 1);
    }

    if (p.per && p.t === 'aspa') {
      p.per = -p.per;
    }

    if (p.t === 'muro' && p.as === 3) {
      p.g += 90;
    }

    if (p.rx) {
      p.rx = -p.rx;
    }

    if (p.dx) {
      p.dx = -p.dx;
    }

    if (p.pts) {
      p.pts = p.pts.map((n, i) => {
        if (i % 3) {
          return n;
        }

        if (n) {
          return -n;
        }

        return 0;
      });
    }

    if (p.ab) {
      p.ab = p.ab.map(k =>
        /^[di]\d*$/.test(k) && p.t !== 'esquina' ? (k[0] === 'd' ? 'i' : 'd') + k.slice(1) : k
      );
    }
  }
}

/* ---------- de piezas a hoyo ---------- */
/** Datos del hoyo tal como está. borrador: para verlo mientras se edita, aunque le falten cosas */
export function aDatos(h: HoyoMapa, borrador = false): DatosHoyo {
  const d: DatosHoyo = {
    nombre: h.nombre || 'Sin nombre',
    par: h.par || 3,
    salida: [0, 0],
    hoyos: [],
    suma: [],
    pisos: [],
    abiertos: [],
    muros: [],
    cajas: [],
    bumpers: [],
    trampolines: [],
    ventiladores: [],
    aspas: [],
    portales: [],
    impulsos: [],
    moviles: [],
    bloques: [],
    enlaces: [],
    negros: [],
    tornados: [],
    vientos: [],
    torres: [],
    adornos: [],
    gradas: [],
    deCubo: []
  };
  if (h.hielo) {
    d.hielo = true;
  }

  if (h.moco) {
    d.moco = true;
  }

  if (h.suelo !== undefined) {
    d.suelo = h.suelo;
  }

  if (h.poderes?.length) {
    d.poderes = h.poderes;
  }

  if (h.reloj) {
    d.reloj = h.reloj;
  }

  if (h.col && Object.keys(h.col).length) {
    d.colores = { ...h.col };
  }

  let sale: Par | null = null;
  const radios = new Map<Adorno, number>();
  const po = new Map<number, Pieza[]>();
  for (const z of h.piezas) {
    const p = con(z);
    const { x, v, g } = p;
    if (esCamino(p)) {
      const ab = new Set(p.ab ?? []);
      for (const c of caras(p)) {
        let A = 0;
        c.p.forEach((a, i) => {
          const b = c.p[(i + 1) % c.p.length];
          A += a[0] * b[1] - b[0] * a[1];
        });
        if (Math.abs(A) < 0.01) {
          continue;
        }

        const q: Piso = { p: c.p.flat(), h: c.h };
        if (p.col) {
          q.c = p.col;
        }

        if (p.cw) {
          q.w = p.cw;
        }

        if (p.hie) {
          q.f = true;
        }

        d.pisos.push(q);
        c.k.forEach((k, i) => {
          if (k && ab.has(k)) {
            d.abiertos!.push([...c.p[i], ...c.p[(i + 1) % c.p.length]]);
          }
        });
      }

      continue;
    }

    switch (p.t) {
      case 'salida':
        sale = [x, v];
        break;
      case 'hoyo':
        d.hoyos.push([x, v]);
        d.suma!.push(p.mas);
        break;
      case 'bumper':
        d.bumpers!.push([x, v]);
        break;
      case 'muro': {
        const r = p.la / 2;
        const B = BRAZOS[p.as ?? 0];
        if (!B) {
          d.muros!.push([...aHoyo(p, -r, 0), ...aHoyo(p, r, 0)]);
        } else {
          for (const a of B) {
            d.muros!.push([x, v, ...aHoyo(p, r * Math.cos(a * G), r * Math.sin(a * G))]);
          }
        }

        break;
      }
      case 'caja':
        d.cajas!.push([x, v, p.an, p.la, p.al, g, p.as]);
        break;
      case 'salto':
        d.trampolines!.push([
          x,
          v,
          ...(p.dx === undefined ? ([x, v] as Par) : aHoyo(p, p.dx, p.dv ?? 0)),
          p.al
        ]);
        break;
      case 'ventilador':
        d.ventiladores!.push([x, v, 90 + g, p.la, p.an, p.fz]);
        break;
      case 'impulso':
        d.impulsos!.push([x, v, 90 + g, p.la, p.an]);
        break;
      case 'aspa':
        d.aspas!.push([x, v, Math.max(1, Math.round(p.n)), p.la, p.per || 6, p.fase + g / 360]);
        break;
      case 'movil': {
        const [a, b] = aHoyo({ x: 0, v: 0, g }, p.rx, p.rv);
        d.moviles!.push([x, v, p.an, p.la, p.al, g, a, b, Math.max(0.4, Math.abs(p.per)), p.fase, p.as]);
        break;
      }
      case 'cubo':
        d.bloques!.push([x, v]);
        d.deCubo!.push(p.po?.length ? p.po : null);
        break;
      case 'portal':
        po.set(p.par, [...(po.get(p.par) ?? []), p]);
        break;
      case 'negro':
        d.negros!.push([x, v]);
        break;
      case 'tornado':
        d.tornados!.push([x, v]);
        break;
      case 'viento':
        d.vientos!.push([90 + g, p.fz]);
        break;
      case 'torre':
        d.torres!.push([x, v, p.an, p.la, p.h, g, p.c, ...(p.col ? ([p.col] as [string]) : ([] as []))]);
        break;
      case 'adorno': {
        const a = [p.q, x, v, p.h, g, p.s, p.c] as Adorno;
        if (z.r) {
          radios.set(a, z.r);
        }

        d.adornos!.push(a);
        break;
      }
      case 'gente':
        d.gradas!.push([x, v, p.h]);
        break;
    }
  }

  for (const l of po.values()) {
    for (let i = 0; i < l.length; i += 2) {
      const a = l[i];
      const b = l[i + 1] ?? (borrador ? a : null);
      if (b) {
        d.portales!.push([a.x, a.v, 90 + a.g, b.x, b.v, 90 + b.g]);
      }
    }
  }

  // un adorno apoyado en el camino estorba de verdad: la pelota rebota contra él
  for (const a of d.adornos!) {
    const y = alturaDe(d.pisos, a[1], a[2]);
    if (y !== y) {
      continue;
    }

    a[3] = y;
    const r = radios.get(a) ?? 0;
    if (r) {
      d.cajas!.push([a[1], a[2], r3(r * a[5] * 1.15), r3(r * a[5] * 1.15), 1.4, a[4], -1]);
    }
  }

  if (borrador) {
    d.falta = (sale ? '' : 's') + (d.hoyos.length ? '' : 'h');
  }

  if (!d.pisos.length && !borrador) {
    const [x, v] = sale ?? d.hoyos[0] ?? [0, 0];
    d.pisos.push({
      p: [x - 2.2, v - 2.2, x + 2.2, v - 2.2, x + 2.2, v + 2.2, x - 2.2, v + 2.2],
      h: [0, 0, 0, 0]
    });
  }

  if (!sale) {
    sale = medio(d.pisos[0]);
  }

  if (!d.hoyos.length) {
    d.hoyos.push(medio(d.pisos[d.pisos.length - 1]));
  }

  d.salida = sale;
  return d;
}

const medio = (q?: Piso): Par => {
  if (!q) {
    return [0, 0];
  }

  const n = q.h.length;
  let x = 0;
  let v = 0;
  for (let i = 0; i < n; i++) {
    x += q.p[i * 2] / n;
    v += q.p[i * 2 + 1] / n;
  }

  return [r3(x), r3(v)];
};

/** Lo que en las canchas de siempre está escrito a mano: adónde lleva cada trampolín, qué huecos se pueden saltar y el par */
export function conectar(d: DatosHoyo, h: HoyoMapa): Mundo {
  const autos = h.piezas.filter(p => p.t === 'salto').map(p => p.dx === undefined);
  const mejor = autos.map(() => Infinity);
  let m = compilar(d, true);
  for (let ronda = 0; ronda < 5; ronda++) {
    let cambio = false;
    const N = m.nav;
    const S = (x: number, z: number) => suelo(m, x, z);
    m.trampolines.forEach((t, i) => {
      if (!autos[i]) {
        return;
      }

      let b = mejor[i];
      let q: Par | null = null;
      const tope = t.y + d.trampolines![i][4] - 0.25;
      for (let a = 0; a < 24; a++) {
        for (let r = 2; r < 13; r += 0.75) {
          const x = t.x + Math.cos((a * Math.PI) / 12) * r;
          const z = t.z + Math.sin((a * Math.PI) / 12) * r;
          const y = S(x, z);
          if (!(y <= tope)) {
            continue;
          }

          const e = distNav(N, x, z) + 6 + r * 0.3;
          if (e < b - 0.5) {
            b = e;
            q = [r3(x), r3(-z)];
          }
        }
      }

      if (q) {
        mejor[i] = b;
        d.trampolines![i][2] = q[0];
        d.trampolines![i][3] = q[1];
        cambio = true;
      }
    });
    for (const c of m.costados) {
      if (c.pared || c.paso || c.h < 5) {
        continue;
      }

      const L = Math.hypot(c.b.x - c.a.x, c.b.z - c.a.z);
      const nx = -(c.b.z - c.a.z) / L;
      const nz = (c.b.x - c.a.x) / L;
      let b = 2;
      let e: [number, number, number, number] | null = null;
      for (let t = Math.min(0.6, L / 2); t < L; t += 1.1) {
        const x = c.a.x + ((c.b.x - c.a.x) * t) / L;
        const z = c.a.z + ((c.b.z - c.a.z) * t) / L;
        const y = c.a.y + ((c.b.y - c.a.y) * t) / L;
        const D0 = distNav(N, x - nx * 0.8, z - nz * 0.8);
        for (let r = 0.7; r < 9; r += 0.4) {
          const u = x + nx * r;
          const w = z + nz * r;
          const k = S(u, w);
          if (!(k <= y + 0.35)) {
            continue;
          }

          const D = distNav(N, u + nx * 0.6, w + nz * 0.6) + 3 + r;
          const g = (D0 === Infinity ? 1e6 : D0) - D;
          if (D < Infinity && g > b) {
            b = g;
            e = [r3(x - nx * 0.8), r3(-(z - nz * 0.8)), r3(u + nx * 0.5), r3(-(w + nz * 0.5))];
          }

          break;
        }
      }

      if (
        e &&
        suelo(m, e[2], -e[3]) === suelo(m, e[2], -e[3]) &&
        suelo(m, e[0], -e[1]) === suelo(m, e[0], -e[1])
      ) {
        d.enlaces!.push(e);
        cambio = true;
      }
    }

    if (!cambio) {
      break;
    }

    m = compilar(d, true);
  }

  if (!h.par) {
    const q = distNav(m.nav, m.salida.x, m.salida.z);
    const w =
      q < Infinity ? q : Math.min(...m.hoyos.map(o => Math.hypot(o.x - m.salida.x, o.z - m.salida.z))) * 1.4;
    d.par = Math.max(2, Math.min(12, Math.round(w / 18 + 1.3)));
    m.par = d.par;
  }

  return m;
}

/** Al revés: un hoyo ya hecho convertido en piezas, para usar una cancha del juego como punto de partida */
export function deDatos(d: DatosHoyo): HoyoMapa {
  const P: Pieza[] = [];
  const pon = (q: Partial<Pieza> & { t: Tipo }) => {
    P.push({ i: P.length + 1, x: 0, v: 0, h: 0, g: 0, ...q } as Pieza);
  };

  const libre = (x: number, v: number) =>
    (d.abiertos ?? []).some(s => distSeg(x, v, s[0], s[1], s[2], s[3]) < 0.12);
  for (const q of d.pisos) {
    const V: number[][] = [];
    const n = q.h.length;
    for (let i = 0; i < n; i++) {
      V.push([q.p[i * 2], q.p[i * 2 + 1], q.h[i]]);
    }

    // donde el borde se abre a mitad de camino hace falta un vértice más
    const W: number[][] = [];
    V.forEach((a, i) => {
      const b = V[(i + 1) % n];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const t: number[] = [];
      if (L > 0.1 && d.abiertos?.length) {
        const n = Math.ceil(L / 0.05);
        const A = (k: number) => libre(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k);
        let u = A(0.5 / n);
        for (let j = 1; j < n; j++) {
          const w = A((j + 0.5) / n);
          if (w !== u) {
            u = w;
            if ((j / n) * L > 0.12 && (1 - j / n) * L > 0.12) {
              t.push(j / n);
            }
          }
        }
      }

      W.push(a);
      t.sort((x, y) => x - y).forEach((k, j) => {
        if (!j || (k - t[j - 1]) * L > 0.05) {
          W.push(a.map((e, m) => e + (b[m] - e) * k));
        }
      });
    });
    const x = r3(W.reduce((s, a) => s + a[0], 0) / W.length);
    const v = r3(W.reduce((s, a) => s + a[1], 0) / W.length);
    const h = Math.min(...W.map(a => a[2]));
    const ab = W.flatMap((a, i) => {
      const b = W[(i + 1) % W.length];
      const mx = (a[0] + b[0]) / 2;
      const mv = (a[1] + b[1]) / 2;
      return libre(mx, mv) ? ['e' + i] : [];
    });
    pon({
      t: 'forma',
      x,
      v,
      h: r3(h),
      pts: W.flatMap(a => [r3(a[0] - x), r3(a[1] - v), r3(a[2] - h)]),
      ...(ab.length ? { ab } : {}),
      ...(q.c ? { col: q.c } : {}),
      ...(q.w ? { cw: q.w } : {}),
      ...(q.f ? { hie: true } : {})
    });
  }

  const m = compilar(d, true);
  const giro = (g: number) => r3(((((g - 90 + 180) % 360) + 360) % 360) - 180);
  pon({ t: 'salida', x: d.salida[0], v: d.salida[1] });
  d.hoyos.forEach(([x, v], i) => pon({ t: 'hoyo', x, v, ...(d.suma?.[i] ? { mas: d.suma[i] } : {}) }));
  for (const [a, b, c, e] of d.muros ?? []) {
    pon({
      t: 'muro',
      x: r3((a + c) / 2),
      v: r3((b + e) / 2),
      la: r3(Math.hypot(c - a, e - b)),
      g: r3(Math.atan2(e - b, c - a) / G)
    });
  }

  for (const c of d.cajas ?? []) {
    pon({ t: 'caja', x: c[0], v: c[1], an: c[2], la: c[3], al: c[4], g: c[5], as: c[6] ?? 0 });
  }

  for (const [x, v] of d.bumpers ?? []) {
    pon({ t: 'bumper', x, v });
  }

  for (const t of d.trampolines ?? []) {
    pon({ t: 'salto', x: t[0], v: t[1], al: t[4], dx: r3(t[2] - t[0]), dv: r3(t[3] - t[1]) });
  }

  m.ventiladores.forEach((f, i) => {
    const q = d.ventiladores![i];
    pon({ t: 'ventilador', x: q[0], v: q[1], h: r3(f.y), g: giro(q[2]), la: q[3], an: q[4], fz: q[5] });
  });
  for (const a of d.aspas ?? []) {
    pon({ t: 'aspa', x: a[0], v: a[1], n: a[2], la: a[3], per: a[4], fase: a[5] });
  }

  (d.portales ?? []).forEach((p, i) => {
    pon({ t: 'portal', x: p[0], v: p[1], g: giro(p[2]), par: i });
    pon({ t: 'portal', x: p[3], v: p[4], g: giro(p[5]), par: i });
  });
  for (const q of d.impulsos ?? []) {
    pon({ t: 'impulso', x: q[0], v: q[1], g: giro(q[2]), la: q[3], an: q[4] });
  }

  for (const q of d.moviles ?? []) {
    const [rx, rv] = aHoyo({ x: 0, v: 0, g: -q[5] }, q[6], q[7]);
    pon({
      t: 'movil',
      x: q[0],
      v: q[1],
      an: q[2],
      la: q[3],
      al: q[4],
      g: q[5],
      rx,
      rv,
      per: q[8],
      fase: q[9],
      as: q[10] ?? 0
    });
  }

  (d.bloques ?? []).forEach(([x, v], i) =>
    pon({ t: 'cubo', x, v, ...(d.deCubo?.[i] ? { po: d.deCubo[i] as IdPoder[] } : {}) })
  );
  for (const [x, v] of d.negros ?? []) {
    pon({ t: 'negro', x, v });
  }

  for (const [x, v] of d.tornados ?? []) {
    pon({ t: 'tornado', x, v });
  }

  for (const [a, f] of d.vientos ?? []) {
    pon({ t: 'viento', x: d.salida[0] - 4, v: d.salida[1], g: giro(a), fz: f });
  }

  for (const t of d.torres ?? []) {
    pon({
      t: 'torre',
      x: t[0],
      v: t[1],
      an: t[2],
      la: t[3],
      h: t[4],
      g: t[5],
      c: t[6],
      ...(t[7] ? { col: t[7] } : {})
    });
  }

  for (const a of d.adornos ?? []) {
    pon({ t: 'adorno', q: a[0], x: a[1], v: a[2], h: a[3], g: a[4], s: a[5], c: a[6] });
  }

  for (const [x, v, y] of d.gradas ?? []) {
    pon({ t: 'gente', x, v, h: y });
  }

  return {
    nombre: d.nombre,
    par: d.par,
    piezas: P,
    ...(d.colores ? { col: { ...d.colores } } : {}),
    ...(d.hielo ? { hielo: true } : {}),
    ...(d.moco ? { moco: true } : {}),
    ...(d.suelo !== undefined ? { suelo: d.suelo } : {}),
    ...(d.poderes ? { poderes: d.poderes as IdPoder[] } : {}),
    ...(d.reloj ? { reloj: d.reloj } : {})
  };
}

/** Hoyo k de un mapa, listo para jugar */
const listos = new Map<string, DatosHoyo>();

function hoyoListo(m: Mapa, k: number): DatosHoyo {
  const c = `${m.id}@${m.rev}#${k}`;
  let d = listos.get(c);
  if (!d) {
    d = aDatos(m.hoyos[k]);
    conectar(d, m.hoyos[k]);
    if (listos.size > 240) {
      listos.clear();
    }

    listos.set(c, d);
  }

  return d;
}

/* ---------- de mapa a cancha ---------- */
const mez = (a: string, b: string, k: number) =>
  '#' +
  [1, 3, 5]
    .map(i =>
      Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k)
        .toString(16)
        .padStart(2, '0')
    )
    .join('');
const luz = (c: string) =>
  [1, 3, 5].reduce(
    (s, i, j) => s + Math.pow(parseInt(c.slice(i, i + 2), 16) / 255, 2.2) * [0.2126, 0.7152, 0.0722][j],
    0
  );
/** El tema de un mapa: el de una cancha del juego con los colores que se hayan cambiado */
export function temaDeMapa(a: Ambiente): Tema {
  const t = TEMAS[a.tema] ?? TEMAS.plaza;
  const c = a.col;
  const tinta = a.tinta ?? !!t.tinta;
  const L = tinta === !!t.tinta ? t : tinta ? TEMAS.rosquilla : TEMAS.plaza;
  const r: Tema = {
    ...t,
    piso: c.piso ?? t.piso,
    pared: c.pared ?? t.pared,
    obst: c.obst ?? t.obst,
    bandera: c.bandera ?? t.bandera,
    mec: [c.mec1 ?? t.mec[0], c.mec2 ?? t.mec[1]],
    cielo: [c.cielo1 ?? t.cielo[0], c.cielo2 ?? t.cielo[1]],
    mono: [c.mono1 ?? t.mono[0], c.mono2 ?? t.mono[1], c.mono3 ?? t.mono[2]],
    bicho: [c.bicho1 ?? t.bicho[0], c.bicho2 ?? t.bicho[1], c.bicho3 ?? t.bicho[2]],
    sol: c.sol ?? t.sol,
    fuerzaSol: L.fuerzaSol * a.luz,
    ambiente: L.ambiente * Math.sqrt(a.luz),
    reflejo: L.reflejo,
    tinta: tinta ? (t.tinta ?? '#1a1226') : undefined,
    estrellas: a.estrellas ?? t.estrellas
  };
  if (c.piso) {
    r.oscuro = luz(c.piso) < 0.03;
  }

  if (c.pared || c.piso) {
    let b = r.pared;
    while (luz(b) > 0.16) {
      b = mez(b, '#000000', 0.12);
    }

    if (luz(b) < 0.012) {
      b = mez(b, '#5a4a90', 0.35);
    }

    r.ui = {
      barra: b,
      barra2: mez(b, '#000000', 0.3),
      acento: mez(r.piso, '#ffffff', luz(r.piso) < 0.15 ? 0.45 : 0.12),
      borde: mez(r.piso, '#ffffff', luz(r.piso) < 0.15 ? 0.45 : 0.12)
    };
  }

  return r;
}

const hechas = new Map<string, DatosCancha>();
/** La cancha que se eligió: una del juego o un mapa del creador */
export function canchaDe(c: { i: number; m?: Mapa }): DatosCancha {
  const m = c.m;
  if (!m) {
    return CANCHAS[c.i];
  }

  const k = `${m.id}@${m.rev}`;
  let r = hechas.get(k);
  if (!r) {
    const a = m.amb;
    const clima: Ambientacion = {
      hora: a.hora,
      torres: a.torres,
      gente: a.gente,
      bicho: a.bicho,
      musica: a.musica,
      sucesos: a.sucesos,
      cada: a.cada,
      aire: true
    };
    r = {
      id: k,
      nombre: m.nombre || 'Mapa sin nombre',
      lema: m.lema || (m.autor ? `De ${m.autor}` : 'Hecho con el creador'),
      hoyos: m.hoyos.map((_, i) => hoyoListo(m, i)),
      tema: temaDeMapa(a),
      clima,
      foto: m.foto ?? ''
    };
    if (hechas.size > 8) {
      hechas.clear();
    }

    hechas.set(k, r);
  }

  r.foto = m.foto ?? '';
  return r;
}

/** Un solo hoyo, sin preparar los demás (para el Worker de los bots) */
export const hoyoDe = (c: { i: number; m?: Mapa }, k: number): DatosHoyo =>
  c.m ? hoyoListo(c.m, k) : CANCHAS[c.i].hoyos[k];
export const claveDe = (c: { i: number; m?: Mapa }) => (c.m ? `${c.m.id}@${c.m.rev}` : String(c.i));
export const temaDe = (c: DatosCancha): Tema => c.tema ?? TEMAS[c.id];
/** Número propio de cada cancha, para el sorteo del decorado y la música */
export const semillaDe = (c: { i: number; m?: Mapa }) =>
  c.m ? [...c.m.id].reduce((a, q) => (a * 31 + q.charCodeAt(0)) % 9973, 7) + 1 : c.i + 1;

/* ---------- mapas nuevos ---------- */
export const nuevoId = () =>
  Array.from({ length: 10 }, () => 'abcdefghijkmnpqrstuvwxyz23456789'[(Math.random() * 32) | 0]).join('');
export const ambienteNuevo = (tema = 'plaza'): Ambiente => ({
  tema,
  col: {},
  hora: 'dia',
  luz: 1,
  torres: 1,
  gente: 1,
  bicho: true,
  musica: Math.max(
    0,
    CANCHAS.findIndex(c => c.id === tema)
  ),
  sucesos: [],
  cada: 40
});
/** Un hoyo ya jugable, para no empezar nunca con la pantalla vacía */
export const hoyoNuevo = (nombre = ''): HoyoMapa => ({
  nombre,
  par: 0,
  piezas: [
    { i: 1, t: 'recto', x: 0, v: 0, h: 0, g: 0, la: 12 },
    { i: 2, t: 'salida', x: 0, v: -4.4, h: 0, g: 0 },
    { i: 3, t: 'hoyo', x: 0, v: 4, h: 0, g: 0 }
  ]
});
export const mapaNuevo = (nombre: string, autor = ''): Mapa => ({
  id: nuevoId(),
  rev: Date.now(),
  nombre,
  autor,
  lema: '',
  amb: ambienteNuevo(),
  hoyos: [hoyoNuevo('Hoyo 1')],
  creado: Date.now()
});

/* ---------- avisos: nunca prohíben nada, dicen qué pasa y ofrecen arreglarlo ---------- */
export interface Aviso {
  id: string;
  /** no se puede terminar así */ mal: boolean;
  t: string;
  p?: number;
  /** texto del botón que lo arregla */ arreglo?: string;
}
/** Punto del piso más cercano a (x, v), con aire a los bordes. plano: que no sea una rampa */
export function pisoCerca(
  m: Mundo,
  x: number,
  v: number,
  aire = 0.7,
  plano = false,
  libre: (x: number, v: number) => boolean = () => true
): Par | null {
  const vale = (a: number, b: number) => {
    const y = suelo(m, a, -b);
    if (y !== y || !libre(a, b)) {
      return false;
    }

    for (let k = 0; k < 8; k++) {
      const q = suelo(m, a + Math.cos((k * Math.PI) / 4) * aire, -(b + Math.sin((k * Math.PI) / 4) * aire));
      if (q !== q || (plano && Math.abs(q - y) > 0.03)) {
        return false;
      }
    }

    return true;
  };

  if (vale(x, v)) {
    return [r3(x), r3(v)];
  }

  for (let r = 0.2; r < 90; r += r < 8 ? 0.2 : 0.8) {
    for (let i = 0, n = Math.max(12, Math.ceil(r * 5)); i < n; i++) {
      const a = x + Math.cos((i / n) * 2 * Math.PI) * r;
      const b = v + Math.sin((i / n) * 2 * Math.PI) * r;
      if (vale(a, b)) {
        return [r3(a), r3(b)];
      }
    }
  }

  if (aire > 0.25) {
    return pisoCerca(m, x, v, aire - 0.25, plano, libre);
  }

  if (plano) {
    return pisoCerca(m, x, v, 0.5, false, libre);
  }

  return null;
}

/** Algo macizo en (x, v) que no deja lugar para un radio r */
const tapado = (m: Mundo, x: number, v: number, r: number, salvo?: Par) =>
  m.cajas.some(c => {
    const s = Math.sin(c.ang);
    const k = Math.cos(c.ang);
    const a = x - c.x;
    const b = -v - c.z;
    return (
      Math.hypot(
        Math.max(0, Math.abs(a * k - b * s) - c.w / 2),
        Math.max(0, Math.abs(-a * s - b * k) - c.d / 2)
      ) < r
    );
  }) ||
  m.bumpers.some(b => Math.hypot(b.x - x, -b.z - v) < M.R_BUMPER + r) ||
  m.portales.some(b => Math.hypot(b.x - x, -b.z - v) < M.R_PORTAL + r) ||
  m.trampolines.some(b => Math.hypot(b.x - x, -b.z - v) < M.R_TRAMPOLIN + r) ||
  (!!salvo &&
    m.hoyos.some(
      b => Math.hypot(b.x - salvo[0], -b.z - salvo[1]) > 0.01 && Math.hypot(b.x - x, -b.z - v) < M.RH * 2
    ));
/* ---------- nada tapa un hoyo ---------- */
/** Medio ancho de lo redondo y macizo */
const REDONDO: Partial<Record<Tipo, number>> = {
  bumper: M.R_BUMPER,
  negro: M.R_BUMPER,
  salto: M.R_TRAMPOLIN,
  portal: M.R_PORTAL,
  aspa: M.R_EJE
};

/** La pieza q pisa el hoyo o no deja que la pelota pase entre ella y el borde. Un bloque que va y viene lo destapa solo, así que no cuenta */
function pisa(q: Pieza, h: { x: number; v: number }): boolean {
  const c = { x: h.x, z: -h.v };
  const R = REDONDO[q.t];
  if (R) {
    return pisaCopa(c, q.x, -q.v, R);
  }

  if (q.t === 'tornado') {
    return pisaTornado(c, q.x, -q.v);
  }

  if (!['muro', 'caja', 'movil', 'adorno'].includes(q.t)) {
    return false;
  }

  const p = con(q);
  const d = aDatos({ nombre: '', par: 0, piezas: [q] }, true);
  const fuera = (x: number, v: number, w: number, l: number, g: number) => {
    const [a, b] = enCaja({ x, z: -v, ang: g * G }, c.x, c.z);
    return Math.hypot(Math.max(0, Math.abs(a) - w / 2), Math.max(0, Math.abs(b) - l / 2)) < AIRE_MURO;
  };

  if (q.t === 'muro') {
    return d.muros!.some(m => distSeg(h.x, h.v, m[0], m[1], m[2], m[3]) < AIRE_MURO + M.ANCHO_MURO / 2);
  }

  if (q.t === 'adorno') {
    const l = (q.r ?? 0) * p.s * 1.15;
    return l > 0 && fuera(q.x, q.v, l, l, q.g);
  }

  return !(q.t === 'movil' && Math.hypot(p.rx, p.rv) > 0.3) && fuera(q.x, q.v, p.an, p.la, q.g);
}

/** Qué pieza tapa qué hoyo: lo pisa, o entre todas le cierran la última entrada (y ahí la culpa es de cualquiera que, sacándola, la abra) */
export function tapan(h: HoyoMapa, solo?: Set<number>): { p: Pieza; h: Pieza }[] {
  const H = h.piezas.filter(p => p.t === 'hoyo');
  const C = h.piezas
    .filter(p => vaEnPiso(p) || (p.t === 'adorno' && p.r))
    .filter(p => p.t !== 'hoyo' && p.t !== 'salida' && p.t !== 'cubo' && p.t !== 'impulso');
  const l: { p: Pieza; h: Pieza }[] = [];
  if (!H.length) {
    return l;
  }

  for (const q of H) {
    for (const p of C) {
      if (pisa(p, q)) {
        l.push({ p, h: q });
      }
    }
  }

  const abre = (P: Pieza[]) => {
    const d = aDatos({ ...h, piezas: P }, true);
    const m = compilar(d, true);
    const n = [
      ...d.negros!,
      ...d.trampolines!,
      ...d.portales!.flatMap(o => [
        [o[0], o[1]],
        [o[3], o[4]]
      ])
    ].map(o => ({ x: o[0], z: -o[1] }));
    return entradas(m, n).map(e => e.l.length);
  };

  const cerca = C.filter(
    p =>
      (!solo || solo.has(p.i)) &&
      !['tornado'].includes(p.t) &&
      H.some(q => Math.hypot(p.x - q.x, p.v - q.v) < 4.5 + Math.max(con(p).la ?? 0, con(p).an ?? 0) / 2)
  );
  if (!cerca.length || !h.piezas.some(esCamino)) {
    return l;
  }

  const T = abre(h.piezas);
  H.forEach((q, k) => {
    if (T[k] === 0) {
      for (const p of cerca) {
        if (!l.some(a => a.p === p && a.h === q) && abre(h.piezas.filter(o => o !== p))[k] > 0) {
          l.push({ p, h: q });
        }
      }
    }
  });
  return l;
}

/** Corre la pieza al lugar más cercano donde no tape ningún hoyo (o, si es un hoyo, donde nada lo tape), sin encimarla con otra. false = no hay dónde */
export function destapar(h: HoyoMapa, p: Pieza): boolean {
  const otras = h.piezas.filter(q => q !== p);
  const H = otras.filter(q => q.t === 'hoyo');
  const m = compilar(aDatos({ ...h, piezas: otras }, true), true);
  const R = REDONDO[p.t] ?? 0.3;
  const hoyo = p.t === 'hoyo';
  const de: Par = [p.x, p.v];
  const lejos = (x: number, v: number) =>
    hoyo ? !otras.some(q => pisa(q, { x, v })) : !H.some(q => pisa({ ...p, x, v }, q));
  const suelta = (x: number, v: number) =>
    lejos(x, v) && (hoyo || !ocupado(m, [], x, -v, suelo(m, x, -v), R));
  const abierta = (x: number, v: number) => {
    [p.x, p.v] = [x, v];
    const ok = !tapan(h, new Set([hoyo ? -1 : p.i])).some(a => a.p === p || a.h === p);
    [p.x, p.v] = de;
    return ok;
  };

  const q =
    pisoCerca(m, ...de, hoyo ? 0.95 : 0.3, hoyo, (x, v) => suelta(x, v) && abierta(x, v)) ??
    pisoCerca(m, ...de, 0.1, false, (x, v) => lejos(x, v) && abierta(x, v));
  if (!q) {
    return false;
  }

  [p.x, p.v] = q;
  return true;
}

/** Cómo estaba cada pieza antes de un cambio, para saber cuáles se tocaron */
export const foto = (P: Pieza[]) => new Map(P.map(p => [p.i, JSON.stringify(p)]));
/** Qué piezas recién tocadas quedaron tapando un hoyo (o qué hoyo quedó tapado). Lo que ya tapaba de antes no cuenta */
export function tapones(h: HoyoMapa, antes: Map<number, string>): Pieza[] {
  const S = new Set(h.piezas.filter(p => !esCamino(p) && antes.get(p.i) !== JSON.stringify(p)).map(p => p.i));
  if (!S.size) {
    return [];
  }

  const T = tapan(h).filter(a => S.has(a.p.i) || S.has(a.h.i));
  if (!T.length) {
    return [];
  }

  const k = (a: { p: Pieza; h: Pieza }) => `${a.p.i}-${a.h.i}`;
  const ya = new Set(tapan({ ...h, piezas: [...antes.values()].map(j => JSON.parse(j) as Pieza) }).map(k));
  return T.filter(a => !ya.has(k(a))).map(a => (S.has(a.p.i) ? a.p : a.h));
}

/** Después de un cambio, nada queda tapando un hoyo. Lo que ya estaba vuelve a como estaba, sin correrse a otro lado; lo que apareció sin que nadie eligiera el lugar (una ficha tocada, una copia) busca uno libre. Devuelve cuántas piezas volvieron atrás */
export function despejar(h: HoyoMapa, antes: Map<number, string>): number {
  const n = new Set<number>();
  for (let v = 0; v < 24; v++) {
    const q = tapones(h, antes)[0];
    if (!q) {
      break;
    }

    const j = antes.get(q.i);
    if (j) {
      n.add(q.i);
      h.piezas[h.piezas.indexOf(q)] = JSON.parse(j);
    } else if (!destapar(h, q)) {
      n.add(q.i);
      h.piezas = h.piezas.filter(p => p !== q);
    }
  }

  return n.size;
}

const NOMBRE: Partial<Record<Tipo, string>> = {
  muro: 'Un muro',
  caja: 'Un obstáculo',
  bumper: 'Un bumper',
  salto: 'Un trampolín',
  aspa: 'Un molino',
  portal: 'Un portal',
  impulso: 'Un acelerador',
  movil: 'Un bloque móvil',
  cubo: 'Un cubo "?"',
  negro: 'Un agujero negro',
  tornado: 'Un tornado'
};
export function avisos(h: HoyoMapa): Aviso[] {
  const l: Aviso[] = [];
  const P = h.piezas;
  const caminos = P.filter(esCamino);
  if (!caminos.some(p => caras(p).length)) {
    return [
      {
        id: 'sinpiso',
        mal: true,
        t: 'Todavía no hay camino: la pelota no tiene por dónde rodar.',
        arreglo: 'Poner un camino'
      }
    ];
  }

  const S = P.filter(p => p.t === 'salida');
  const H = P.filter(p => p.t === 'hoyo');
  if (!S.length) {
    l.push({
      id: 'sinsalida',
      mal: true,
      t: 'Falta la salida: ¿de dónde arranca la pelota?',
      arreglo: 'Poner la salida'
    });
  }

  if (!H.length) {
    l.push({ id: 'sinhoyo', mal: true, t: 'Falta el hoyo: no hay dónde embocar.', arreglo: 'Poner el hoyo' });
  }

  const d = aDatos(h);
  const m = conectar(d, h);
  const hay = (p: Pieza) => {
    const y = suelo(m, p.x, -p.v);
    return y === y;
  };

  for (const p of S) {
    if (!hay(p)) {
      l.push({
        id: 'aire',
        mal: true,
        p: p.i,
        t: 'La salida quedó en el aire: la pelota se cae apenas empieza.',
        arreglo: 'Llevarla al camino'
      });
    } else if (tapado(m, p.x, p.v, M.RB)) {
      l.push({ id: 'tapado', mal: true, p: p.i, t: 'Hay algo encima de la salida.', arreglo: 'Correrla' });
    }
  }

  for (const p of H) {
    if (!hay(p)) {
      l.push({
        id: 'aire',
        mal: true,
        p: p.i,
        t: 'Un hoyo quedó en el aire.',
        arreglo: 'Llevarlo al camino'
      });
    } else if (tapado(m, p.x, p.v, 0.1, [p.x, p.v])) {
      l.push({
        id: 'tapado',
        mal: H.length === 1,
        p: p.i,
        t: 'Hay algo encima del hoyo.',
        arreglo: 'Correrlo'
      });
    } else if (
      [0, 1, 2, 3].some(k => {
        const y = suelo(
          m,
          p.x + Math.cos((k * Math.PI) / 2) * 0.55,
          -(p.v + Math.sin((k * Math.PI) / 2) * 0.55)
        );
        return !(Math.abs(y - suelo(m, p.x, -p.v)) < 0.06);
      })
    ) {
      l.push({
        id: 'chueco',
        mal: false,
        p: p.i,
        t: 'Un hoyo está sobre una rampa o pegado al borde: la pelota puede pasar de largo.',
        arreglo: 'Llevarlo a un lugar plano'
      });
    }
  }

  for (const p of P) {
    if (vaEnPiso(p) && p.t !== 'salida' && p.t !== 'hoyo' && !hay(p)) {
      l.push({
        id: 'aire',
        mal: false,
        p: p.i,
        t: `${NOMBRE[p.t] ?? 'Algo'} quedó en el aire.`,
        arreglo: 'Llevarlo al camino'
      });
    }

    if (p.t === 'portal' && P.filter(q => q.t === 'portal' && q.par === p.par).length % 2) {
      l.push({
        id: 'portalsolo',
        mal: false,
        p: p.i,
        t: 'Este portal no tiene pareja: no lleva a ningún lado.',
        arreglo: 'Ponerle pareja'
      });
    }
  }

  for (const p of caminos) {
    if (p.t === 'forma') {
      const q = caras(p)[0]?.p ?? [];
      const n = q.length;
      let cruza = false;
      for (let i = 0; i < n && !cruza; i++) {
        for (let j = i + 2; j < n; j++) {
          if ((j + 1) % n !== i && corta(q[i], q[(i + 1) % n], q[j], q[(j + 1) % n])) {
            cruza = true;
            break;
          }
        }
      }

      if (cruza) {
        l.push({
          id: 'cruzada',
          mal: false,
          p: p.i,
          t: 'Los bordes de esta forma se cruzan: una parte queda sin piso.',
          arreglo: 'Desenredarla'
        });
      }
    }
  }

  if (!l.some(a => a.mal) && !(distNav(m.nav, m.salida.x, m.salida.z) < Infinity)) {
    l.push({
      id: 'sincamino',
      mal: false,
      t: 'No encuentro cómo llegar de la salida al hoyo. Quizás se pueda con un poder, pero los bots se van a perder.',
      arreglo: 'Tender un puente'
    });
  }

  for (const { p, h: q } of tapan(h)) {
    if (!l.some(a => (a.id === 'tapado' && a.p === q.i) || (a.id === 'estrecho' && a.p === p.i))) {
      l.push({
        id: 'estrecho',
        mal: false,
        p: p.i,
        t: `${NOMBRE[p.t] ?? 'Algo'} ${p.t === 'tornado' ? 'pasa por arriba del' : 'no deja entrar bien la pelota al'} hoyo.`,
        arreglo: 'Correrlo'
      });
    }
  }

  // dos pedazos encimados a distinta altura: el de abajo queda tapado por la torre del de arriba
  const C = caminos.map(p => ({ p, c: caras(p) }));
  let choque = 0;
  for (let i = 0; i < C.length && choque < 3; i++) {
    for (let j = i + 1; j < C.length && choque < 3; j++) {
      let d = 0;
      for (const a of C[i].c) {
        for (const b of C[j].c) {
          const x = a.p.reduce((s, q) => s + q[0], 0) / a.p.length;
          const v = a.p.reduce((s, q) => s + q[1], 0) / a.p.length;
          const y = b.p.reduce((s, q) => s + q[0], 0) / b.p.length;
          const w = b.p.reduce((s, q) => s + q[1], 0) / b.p.length;
          if (enCara(b, x, v)) {
            d = Math.max(d, Math.abs(alturaCara(a, x, v) - alturaCara(b, x, v)));
          }

          if (enCara(a, y, w)) {
            d = Math.max(d, Math.abs(alturaCara(a, y, w) - alturaCara(b, y, w)));
          }
        }
      }

      if (d > 0.5) {
        choque++;
        l.push({
          id: 'encimados',
          mal: false,
          p: C[i].p.i,
          t: 'Dos pedazos de camino se enciman a distinta altura: el más alto tapa al de abajo.'
        });
      }
    }
  }

  if (P.length > 260 || m.caja.x1 - m.caja.x0 > 130 || m.caja.z1 - m.caja.z0 > 130) {
    l.push({
      id: 'enorme',
      mal: false,
      t: 'Este hoyo es enorme. Se puede jugar igual, pero en un celular viejo puede ir lento.'
    });
  }

  return l;
}

export const libreId = (h: HoyoMapa) => h.piezas.reduce((a, p) => Math.max(a, p.i), 0) + 1;
/** Arregla un aviso tocando el hoyo. Devuelve la pieza que cambió o agregó */
export function arreglar(h: HoyoMapa, a: Aviso): number | undefined {
  const P = h.piezas;
  const p = P.find(q => q.i === a.p);
  const nueva = (q: Partial<Pieza> & { t: Tipo }) => {
    const z = { i: libreId(h), x: 0, v: 0, h: 0, g: 0, ...q } as Pieza;
    P.push(z);
    return z.i;
  };

  const mundo = () => compilar(aDatos(h), true);
  switch (a.id) {
    case 'sinpiso': {
      const s = P.find(q => q.t === 'salida') ?? { x: 0, v: 0 };
      return nueva({ t: 'recto', x: s.x, v: s.v + 4, la: 12 });
    }
    case 'sinsalida':
    case 'sinhoyo': {
      const c = P.filter(esCamino);
      const z = a.id === 'sinsalida' ? c[0] : c[c.length - 1];
      const u = puntas(z);
      const e = u[a.id === 'sinsalida' ? 0 : Math.min(1, u.length - 1)];
      const [x, v] = e ? aHoyo(z, e.l * 0.75, e.s * 0.75) : [z.x, z.v];
      const m = mundo();
      const q = pisoCerca(
        m,
        x,
        v,
        0.9,
        true,
        (x, v) =>
          !tapado(m, x, v, 0.6) && (a.id === 'sinsalida' || Math.hypot(x - m.salida.x, v + m.salida.z) > 2)
      ) ?? [x, v];
      return nueva({ t: a.id === 'sinsalida' ? 'salida' : 'hoyo', x: q[0], v: q[1] });
    }
    case 'aire':
    case 'tapado':
    case 'chueco': {
      if (!p) {
        return;
      }

      const m = mundo();
      const g = p.t === 'salida' || p.t === 'hoyo';
      const q = pisoCerca(
        m,
        p.x,
        p.v,
        p.t === 'hoyo' ? 0.95 : 0.7,
        g,
        (x, v) => !g || !tapado(m, x, v, p.t === 'hoyo' ? 0.55 : 0.3, p.t === 'hoyo' ? [p.x, p.v] : undefined)
      );
      if (q) {
        [p.x, p.v] = q;
      }

      return p.i;
    }
    case 'estrecho':
      return p && destapar(h, p) ? p.i : undefined;
    case 'portalsolo': {
      if (!p) {
        return;
      }

      const m = mundo();
      const q = pisoCerca(
        m,
        p.x,
        p.v,
        0.9,
        true,
        (x, v) => Math.hypot(x - p.x, v - p.v) > 5 && !tapado(m, x, v, 0.8)
      ) ??
        pisoCerca(m, p.x + 2, p.v, 0.7) ?? [p.x + 3, p.v];
      return nueva({ t: 'portal', x: q[0], v: q[1], g: p.g, par: p.par });
    }
    case 'cruzada': {
      if (!p?.pts) {
        return;
      }

      const q: number[][] = [];
      for (let i = 0; i + 2 < p.pts.length; i += 3) {
        q.push(p.pts.slice(i, i + 3));
      }

      const cx = q.reduce((s, z) => s + z[0], 0) / q.length;
      const cy = q.reduce((s, z) => s + z[1], 0) / q.length;
      p.pts = q.sort((a, b) => Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx)).flat();
      return p.i;
    }
    case 'sincamino': {
      // el tramo más corto entre lo que se alcanza desde la salida y lo que llega al hoyo
      const d = aDatos(h);
      const m = conectar(d, h);
      const c = m.caja;
      const A: number[][] = [];
      const B: number[][] = [];
      const al = { ...d, hoyos: [d.salida] as Par[] };
      const n = compilar(al, true).nav;
      for (let x = c.x0; x <= c.x1; x += 0.8) {
        for (let z = c.z0; z <= c.z1; z += 0.8) {
          const y = suelo(m, x, z);
          if (y !== y) {
            continue;
          }

          if (distNav(m.nav, x, z) < Infinity) {
            B.push([x, z, y]);
          } else if (distNav(n, x, z) < Infinity) {
            A.push([x, z, y]);
          }
        }
      }

      let b = Infinity;
      let q: number[][] | null = null;
      for (const u of A) {
        for (const w of B) {
          const e = Math.hypot(u[0] - w[0], u[1] - w[1]) + Math.abs(u[2] - w[2]) * 3;
          if (e < b) {
            b = e;
            q = [u, w];
          }
        }
      }

      if (!q) {
        return;
      }

      const [u, w] = q;
      const L = Math.hypot(w[0] - u[0], w[1] - u[1]) || 1;
      const e = 0.7;
      const dx = (w[0] - u[0]) / L;
      const dz = (w[1] - u[1]) / L;
      return nueva({
        t: 'recto',
        x: r3((u[0] + w[0]) / 2),
        v: r3(-(u[1] + w[1]) / 2),
        h: r3(u[2]),
        g: r3(Math.atan2(-dz, dx) / G - 90),
        an: 3,
        la: r3(L + e * 2),
        su: r3(w[2] - u[2])
      });
    }
  }
}

/* ---------- archivo .golfazo ---------- */
/** Texto del archivo: legible, para poder abrirlo, compararlo o mandárselo a alguien */
export function escribir(m: Mapa): string {
  const { foto, ...q } = m;
  return JSON.stringify(
    {
      golfazo: VERSION,
      que: 'Mapa de Golfazo. Se abre desde el Creador de mapas.',
      mapa: {
        ...q,
        hoyos: q.hoyos.map(h => ({ ...h, piezas: h.piezas.map(p => JSON.stringify(p)) })),
        ...(foto ? { foto } : {})
      }
    },
    null,
    1
  ).replace(/"(\{\\"i\\".*?\})"(,?)$/gm, (_, s: string, c: string) => JSON.parse(`"${s}"`) + c);
}

const esNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const num = (v: unknown, d: number, a = -400, b = 400) => (esNum(v) ? Math.max(a, Math.min(b, v)) : d);
const txt = (v: unknown, n: number) =>
  typeof v === 'string'
    ? v
        .replace(/[\u0000-\u001f]/g, ' ')
        .trim()
        .slice(0, n)
    : '';
const hex = (v: unknown) =>
  typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : undefined;
/** Hasta dónde llega un hoyo, desde su centro */
export const LEJOS = 2000;

const LIM: Record<string, [number, number]> = {
  an: [0.2, 200],
  la: [0.2, 200],
  al: [0.05, 40],
  su: [-60, 60],
  r: [0.3, 200],
  ri: [0, 200],
  gr: [-720, 720],
  co: [0, 100],
  n: [1, 200],
  mas: [0, 9],
  lado: [-1, 1],
  per: [-600, 600],
  fase: [-10, 10],
  fz: [-200, 200],
  rx: [-200, 200],
  rv: [-200, 200],
  as: [0, 13],
  c: [0, 99],
  s: [0.05, 30],
  par: [0, 1e9],
  gru: [0, 1e9],
  dx: [-LEJOS, LEJOS],
  dv: [-LEJOS, LEJOS]
};

/** Una pieza que viene de afuera: se queda solo con lo que se entiende */
function leerPieza(q: Record<string, unknown>, i: number): Pieza | null {
  if (!q || typeof q !== 'object' || !(String(q.t) in DEF)) {
    return null;
  }

  const p: Record<string, unknown> = {
    i,
    t: q.t,
    x: num(q.x, 0, -LEJOS, LEJOS),
    v: num(q.v, 0, -LEJOS, LEJOS),
    h: num(q.h, 0, -200, 200),
    g: num(q.g, 0, -1e5, 1e5)
  };
  for (const [k, [a, b]] of Object.entries(LIM)) {
    if (esNum(q[k])) {
      p[k] = num(q[k], 0, a, b);
    }
  }

  for (const k of ['rec', 'hie', 'fija']) {
    if (q[k] === true) {
      p[k] = true;
    }
  }

  for (const k of ['col', 'cw']) {
    if (hex(q[k])) {
      p[k] = hex(q[k]);
    }
  }

  if (Array.isArray(q.pts)) {
    const l = q.pts.slice(0, 3000).map(n => num(n, 0, -LEJOS, LEJOS));
    p.pts = l.slice(0, l.length - (l.length % 3));
  }

  if (Array.isArray(q.ab)) {
    p.ab = q.ab.filter(k => typeof k === 'string' && k.length < 8).slice(0, 999);
  }

  if (typeof q.q === 'string') {
    p.q = q.q.slice(0, 24);
  }

  if (Array.isArray(q.po)) {
    p.po = q.po.filter(k => (IDS as string[]).includes(k as string));
  }

  return p as unknown as Pieza;
}

/** Lee un archivo .golfazo o un mapa guardado. Tira un Error con un texto para mostrar */
export function leer(texto: string | object): Mapa {
  let o: Record<string, unknown>;
  try {
    o = (typeof texto === 'string' ? JSON.parse(texto) : texto) as Record<string, unknown>;
  } catch {
    throw new Error('Ese archivo no es un mapa de Golfazo o está dañado.');
  }

  if (!o || typeof o !== 'object' || !esNum(o.golfazo) || !o.mapa || typeof o.mapa !== 'object') {
    throw new Error('Ese archivo no es un mapa de Golfazo.');
  }

  if (o.golfazo > VERSION) {
    throw new Error(
      'Este mapa se hizo con una versión más nueva del juego. Recargá la página y probá de nuevo.'
    );
  }

  const m = o.mapa as Record<string, unknown>;
  const a = (m.amb ?? {}) as Record<string, unknown>;
  const c = (a.col ?? {}) as Record<string, unknown>;
  const B = ambienteNuevo(typeof a.tema === 'string' && a.tema in TEMAS ? a.tema : 'plaza');
  const amb: Ambiente = {
    ...B,
    col: Object.fromEntries(Object.keys(COLORES_MAPA).flatMap(k => (hex(c[k]) ? [[k, hex(c[k])]] : []))),
    hora: ['dia', 'tarde', 'noche', 'nublado'].includes(a.hora as string) ? (a.hora as Hora) : 'dia',
    luz: num(a.luz, 1, 0.2, 2.5),
    torres: num(a.torres, 1, 0, 3),
    gente: num(a.gente, 1, 0, 3),
    bicho: a.bicho !== false,
    musica: num(a.musica, B.musica, -1, 20) | 0,
    sucesos: Array.isArray(a.sucesos)
      ? a.sucesos.filter((k): k is string => typeof k === 'string').slice(0, 40)
      : [],
    cada: num(a.cada, 40, 5, 600)
  };
  if (typeof a.tinta === 'boolean') {
    amb.tinta = a.tinta;
  }

  if (typeof a.estrellas === 'boolean') {
    amb.estrellas = a.estrellas;
  }

  const hoyos = (Array.isArray(m.hoyos) ? m.hoyos : [])
    .slice(0, 200)
    .map((q: Record<string, unknown>): HoyoMapa => {
      const vis = new Set<number>();
      let sig = 1;
      const l = (Array.isArray(q?.piezas) ? q.piezas : []).slice(0, 5000);
      const piezas: Pieza[] = [];
      for (const z of l) {
        const w = z as Record<string, unknown>;
        let i = esNum(w?.i) && w.i > 0 && !vis.has(w.i | 0) ? w.i | 0 : 0;
        if (!i) {
          while (vis.has(sig)) {
            sig++;
          }

          i = sig;
        }

        const p = leerPieza(w, i);
        if (p) {
          vis.add(i);
          piezas.push(p);
        }
      }

      const h: HoyoMapa = { nombre: txt(q?.nombre, 32), par: num(q?.par, 0, 0, 99) | 0, piezas };
      const k = (q?.col ?? {}) as Record<string, unknown>;
      const col = Object.fromEntries(
        ['piso', 'pared', 'obst'].flatMap(z => (hex(k[z]) ? [[z, hex(k[z])]] : []))
      );
      if (Object.keys(col).length) {
        h.col = col;
      }

      if (q?.hielo === true) {
        h.hielo = true;
      }

      if (q?.moco === true) {
        h.moco = true;
      }

      if (esNum(q?.suelo)) {
        h.suelo = num(q.suelo, 0, 0, 5) | 0;
      }

      if (Array.isArray(q?.poderes)) {
        const w = q.poderes.filter((z): z is IdPoder => (IDS as string[]).includes(z as string));
        if (w.length) {
          h.poderes = w;
        }
      }

      if (esNum(q?.reloj) && q.reloj) {
        h.reloj = q.reloj < 0 ? -1 : num(q.reloj, 0, 5, 36000);
      }

      return h;
    });
  const foto =
    typeof m.foto === 'string' &&
    /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(m.foto) &&
    m.foto.length < 6e5
      ? m.foto
      : undefined;
  return {
    id: typeof m.id === 'string' && /^[a-z0-9-]{4,40}$/.test(m.id) ? m.id : nuevoId(),
    rev: num(m.rev, Date.now(), 0, 9e15),
    nombre: txt(m.nombre, 28) || 'Mapa sin nombre',
    autor: txt(m.autor, 24),
    lema: txt(m.lema, 60),
    amb,
    hoyos: hoyos.length ? hoyos : [hoyoNuevo('Hoyo 1')],
    creado: num(m.creado, Date.now(), 0, 9e15),
    ...(foto ? { foto } : {})
  };
}

/* ---------- enganche: un pedazo de camino se acomoda contra el borde de otro ---------- */
export interface Enganche {
  x: number;
  v: number;
  g: number;
  h: number;
  en: Par;
  d: number;
}
/** Mejor lugar para una pieza que se está arrastrando. Quedan flojos los bordes que ya tienen algo al lado */
export function enganchar(p: Pieza, otras: Pieza[], alcance = 1.8): Enganche | null {
  const T = otras
    .filter(q => esCamino(q) && q.i !== p.i)
    .map(q => ({
      q,
      c: caras(q),
      b: bordes(q),
      u: puntas(q).length === 2 ? [0, 1].map(k => puntaDe(q, k)!) : []
    }));
  let m: Enganche | null = null;
  let mejor = Infinity;
  for (const { q, c, b, u: Q } of T) {
    for (const e of b) {
      const mx = (e.a[0] + e.b[0]) / 2;
      const mv = (e.a[1] + e.b[1]) / 2;
      const L = Math.hypot(e.b[0] - e.a[0], e.b[1] - e.a[1]);
      const hm = (e.ha + e.hb) / 2;
      const gana = Q.some(z => Math.hypot(z.x - mx, z.v - mv) < 0.2) ? 1.6 : 0;
      if (
        T.some(
          o =>
            o.q !== q &&
            o.c.some(
              z => enCara(z, mx + e.nx * 0.25, mv + e.nv * 0.25) && Math.abs(alturaCara(z, mx, mv) - hm) < 1
            )
        )
      ) {
        continue;
      }

      for (const u of puntas(p)) {
        const [px, pv] = aHoyo(p, u.l, u.s);
        const t = ((px - e.a[0]) * (e.b[0] - e.a[0]) + (pv - e.a[1]) * (e.b[1] - e.a[1])) / L;
        const libre = Math.max(0, L - u.an) / 2;
        const k = Math.max(L / 2 - libre, Math.min(L / 2 + libre, t));
        const z = Math.abs(k - L / 2) < 1 ? L / 2 : k;
        const X = e.a[0] + ((e.b[0] - e.a[0]) * z) / L;
        const V = e.a[1] + ((e.b[1] - e.a[1]) * z) / L;
        const d = Math.hypot(px - X, pv - V);
        if (d > alcance + gana * 0.6 || d - gana >= mejor) {
          continue;
        }

        mejor = d - gana;
        let hu = 0;
        const tx = (e.b[0] - e.a[0]) / L;
        const tv = (e.b[1] - e.a[1]) / L;
        const w = u.an / 2 - 0.03;
        if (u.an > L + 0.02) {
          for (; hu < 1.8; hu += 0.06) {
            if (
              [-1, 1].every(s =>
                c.some(o => enCara(o, X - e.nx * hu + tx * w * s, V - e.nv * hu + tv * w * s))
              )
            ) {
              break;
            }
          }
        }

        if (hu >= 1.8) {
          hu = Math.min(0.3, L * 0.1);
        }

        let g = Math.atan2(-e.nv, -e.nx) / G - 90 - u.a;
        g = ((((g - p.g + 180) % 360) + 360) % 360) - 180 + p.g;
        const o = aHoyo({ x: 0, v: 0, g }, u.l, u.s);
        m = {
          x: r3(X - e.nx * hu - o[0]),
          v: r3(V - e.nv * hu - o[1]),
          g: r3(g),
          h: r3(e.ha + ((e.hb - e.ha) * z) / L - u.h),
          en: [r3(X), r3(V)],
          d
        };
      }
    }
  }

  return m;
}

/** Distancia de un punto al borde de una pieza de camino, para saber qué pared se está tocando */
export const bordeCerca = (p: Pieza, x: number, v: number): { k: string; d: number; b: Borde } | null => {
  let m: { k: string; d: number; b: Borde } | null = null;
  for (const b of bordes(p)) {
    const d = distSeg(x, v, b.a[0], b.a[1], b.b[0], b.b[1]);
    if (!m || d < m.d) {
      m = { k: b.k, d, b };
    }
  }

  return m;
};
