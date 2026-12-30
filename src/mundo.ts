import type { Adorno, DatosHoyo, V3 } from './tipos';

/** Medidas del mundo (1 unidad ≈ 1 baldosa chica) */
export const M = {
  G: 22, // gravedad
  RB: 0.2, // radio normal de la pelota
  RXL: 0.56, // Super Size: es más grande que el hoyo, así que queda trabada en la boca
  RXS: 0.11, // Fun Size
  RH: 0.5, // radio del hoyo: dos pelotas y media de ancho
  PROF: 1.5, // profundidad del hoyo
  ALTO_PARED: 0.5,
  ANCHO_PARED: 0.4,
  ANCHO_MURO: 0.36,
  ANCHO_AIRE: 2.2,
  ALTO_AIRE: 2.4, // el chorro de viento mide lo mismo que la hélice
  R_BUMPER: 0.56,
  ALTO_BUMPER: 0.3,
  R_TRAMPOLIN: 0.8,
  R_ASPA: 0.17,
  ALTO_ASPA: 0.25,
  R_EJE: 0.34,
  R_PORTAL: 0.66
};
export const enum Mat {
  PISO = 0,
  BORDE = 1,
  MURO = 2
}

export interface Pared {
  /** tira continua: puntos internos (sobre el borde del piso) y externos */
  ix: number[];
  iz: number[];
  ox: number[];
  oz: number[];
  y: number[];
  cerrada: boolean;
  /** color propio de cada tramo */
  col: (string | undefined)[];
}
export interface Costado {
  a: V3;
  b: V3;
  h: number;
  w?: string;
  /** ya lo tapa una pared */ pared: boolean;
  /** lleva a otra isla: no es un hueco */ paso?: true;
}
export interface Caja {
  x: number;
  z: number;
  y: number;
  w: number;
  d: number;
  h: number;
  ang: number;
  muro: boolean;
  esq: [number, number][];
  piel: number;
}
/** El saltador no tiene dirección: vy es su único impulso. destino: adónde conviene ir, solo para el mapa de los bots */
export interface Trampolin {
  x: number;
  y: number;
  z: number;
  destino: V3;
  arco: number;
  vy: number;
}
export interface Ventilador {
  x: number;
  y: number;
  z: number;
  dx: number;
  dz: number;
  largo: number;
  ancho: number;
  fuerza: number;
}
export interface Aspa {
  x: number;
  y: number;
  z: number;
  n: number;
  largo: number;
  w: number;
  fase: number;
}
/** Medio paso: un borde de isla. a → b es el borde, (nx, nz) mira para afuera y (tx, tz) lo recorre; par = el índice del otro borde */
export interface Paso {
  a: V3;
  b: V3;
  x: number;
  y: number;
  z: number;
  nx: number;
  nz: number;
  tx: number;
  tz: number;
  largo: number;
  sube: number;
  par: number;
  color: number;
}
export interface Portal {
  x: number;
  y: number;
  z: number;
  dx: number;
  dz: number;
  par: number;
  color: number;
}
/** ys: altura del piso debajo, en una malla de LI × AI cuadros (de atrás para adelante, y de un costado al otro). Así se acuesta sobre una rampa, una loma o un quiebre, esté girado como esté */
export interface Impulso {
  x: number;
  y: number;
  z: number;
  dx: number;
  dz: number;
  largo: number;
  ancho: number;
  ys: number[];
}
export const LI = 16;
export const AI = 8;
/** Altura y pendiente hacia adelante de un acelerador, a l del centro (hacia donde empuja) y w de costado */
export const enImpulso = (q: Impulso, l: number, w: number): [number, number] => {
  const u = Math.max(0, Math.min(LI - 1e-6, (l / q.largo + 0.5) * LI));
  const v = Math.max(0, Math.min(AI - 1e-6, (w / q.ancho + 0.5) * AI));
  const i = Math.floor(u);
  const j = Math.floor(v);
  const f = v - j;
  const k = i * (AI + 1) + j;
  const Y = q.ys;
  const a = Y[k] + (Y[k + 1] - Y[k]) * f;
  const b = Y[k + AI + 1] + (Y[k + AI + 2] - Y[k + AI + 1]) * f;
  return [a + (b - a) * (u - i), ((b - a) * LI) / q.largo];
};

/** Lo apoya sobre el piso que tiene debajo, desde el medio hacia afuera. Donde no hay piso, o hay un escalón, sigue derecho */
function asentar(m: Mundo, q: Impulso) {
  const Y: number[] = Array((LI + 1) * (AI + 1)).fill(q.y);
  const recorre = (
    n: number,
    paso: number,
    y0: number,
    en: (k: number) => [number, number],
    pon: (k: number, y: number) => void
  ) => {
    for (const s of [1, -1]) {
      let y = y0;
      let d = 0;
      for (let k = 1; k <= n; k++) {
        const [l, w] = en(s * k);
        const t = paso * 1.6 + 0.05;
        const h = suelo(m, q.x + (q.dx * l + q.dz * w) * 0.998, q.z + (q.dz * l - q.dx * w) * 0.998, y + t);
        if (Math.abs(h - y) < t) {
          d = h - y;
          y = h;
        } else {
          y += d;
        }

        pon(s * k, y);
      }
    }
  };

  const pl = q.largo / LI;
  const pa = q.ancho / AI;
  const c = AI / 2;
  const medio = (k: number) => (k + LI / 2) * (AI + 1) + c;
  recorre(
    LI / 2,
    pl,
    q.y,
    k => [k * pl, 0],
    (k, y) => {
      Y[medio(k)] = y;
    }
  );
  for (let i = -LI / 2; i <= LI / 2; i++) {
    recorre(
      c,
      pa,
      Y[medio(i)],
      k => [i * pl, k * pa],
      (k, y) => {
        Y[medio(i) + k] = y;
      }
    );
  }

  q.ys = Y;
}

export interface Movil {
  x: number;
  y: number;
  z: number;
  w: number;
  d: number;
  h: number;
  ang: number;
  mx: number;
  mz: number;
  om: number;
  fase: number;
  piel: number;
}
/** Cuánto camino vale un golpe: una copa que suma queda, para los bots, así de lejos */
export const GOLPE = 8;
export interface Nav {
  x0: number;
  z0: number;
  nx: number;
  nz: number;
  paso: number;
  d: Float64Array;
}

/** suma: golpes de más por embocar ahí */
export interface Copa extends V3 {
  suma: number;
}

export interface Mundo {
  datos: DatosHoyo;
  par: number;
  salida: V3;
  /** la que menos suma va primera: esa lleva la bandera */ hoyos: Copa[];
  /** triángulos físicos: 9 números cada uno */
  tri: Float64Array;
  mat: Uint8Array;
  nTri: number;
  /** triángulos de piso, para dibujo, y de qué piso sale cada uno */
  piso: number[];
  pisoDe: number[];
  /** pisos congelados */
  helados: V3[][];
  /** contornos de cada piso, en el mundo */
  polis: V3[][];
  costados: Costado[];
  paredes: Pared[];
  cajas: Caja[];
  bumpers: V3[];
  trampolines: Trampolin[];
  ventiladores: Ventilador[];
  aspas: Aspa[];
  portales: Portal[];
  pasos: Paso[];
  impulsos: Impulso[];
  moviles: Movil[];
  bloques: V3[];
  enlaces: [V3, V3][];
  /** cada cuántos segundos se repite la posición de todo lo que se mueve */
  ciclo: number;
  caja: { x0: number; z0: number; x1: number; z1: number; y0: number; y1: number };
  /** triángulos cerca de cada celda, para una pelota normal. Las de una XL se arman recién cuando hace falta: ver celdasDe */
  celdas: Int32Array[];
  anchas?: Int32Array[];
  cx: number;
  cz: number;
  nx: number;
  nz: number;
  readonly nav: Nav;
}

const area2 = (p: V3[]) => {
  let a = 0;
  for (let i = 0; i < p.length; i++) {
    const q = p[(i + 1) % p.length];
    a += p[i].x * -q.z - q.x * -p[i].z;
  }

  return a;
};

/** ¿(x, z) está adentro del contorno? */
export const adentro = (P: { x: number; z: number }[], x: number, z: number): boolean => {
  let r = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    if (P[i].z > z !== P[j].z > z && x < ((P[j].x - P[i].x) * (z - P[i].z)) / (P[j].z - P[i].z) + P[i].x) {
      r = !r;
    }
  }

  return r;
};

/** El hoyo más cercano a un punto: un mapa puede tener varios */
export const copaCerca = (m: Mundo, p: { x: number; z: number }): Copa => {
  let c = m.hoyos[0];
  let d = Infinity;
  for (const h of m.hoyos) {
    const q = Math.hypot(h.x - p.x, h.z - p.z);
    if (q < d) {
      d = q;
      c = h;
    }
  }

  return c;
};

/** Triangulación por orejas en planta (los contornos son simples y chicos) */
export function triangular(p: { x: number; z: number }[]): number[] {
  const idx = p.map((_, i) => i);
  const res: number[] = [];
  const cr = (a: number, b: number, c: number) =>
    (p[b].x - p[a].x) * -(p[c].z - p[a].z) + (p[b].z - p[a].z) * (p[c].x - p[a].x);
  let guarda = 0;
  while (idx.length > 3 && guarda++ < 500) {
    let ok = false;
    for (let i = 0; i < idx.length; i++) {
      const a = idx[(i + idx.length - 1) % idx.length];
      const b = idx[i];
      const c = idx[(i + 1) % idx.length];
      if (cr(a, b, c) <= 1e-9) {
        continue;
      }

      if (
        idx.some(
          k =>
            k !== a &&
            k !== b &&
            k !== c &&
            cr(a, b, k) >= -1e-9 &&
            cr(b, c, k) >= -1e-9 &&
            cr(c, a, k) >= -1e-9
        )
      ) {
        continue;
      }

      res.push(a, b, c);
      idx.splice(i, 1);
      ok = true;
      break;
    }

    if (!ok) {
      break;
    }
  }

  if (idx.length === 3) {
    res.push(idx[0], idx[1], idx[2]);
  }

  return res;
}

/** Altura del triángulo que empieza en i en (x, z), o NaN si cae afuera */
function yTri(t: ArrayLike<number>, i: number, x: number, z: number): number {
  const ax = t[i];
  const ay = t[i + 1];
  const az = t[i + 2];
  const bx = t[i + 3];
  const by = t[i + 4];
  const bz = t[i + 5];
  const cx = t[i + 6];
  const cy = t[i + 7];
  const cz = t[i + 8];
  const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
  const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d;
  const v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d;
  const w = 1 - u - v;
  return u >= -1e-6 && v >= -1e-6 && w >= -1e-6 ? u * ay + v * by + w * cy : NaN;
}

export function alturaLista(piso: ArrayLike<number>, x: number, z: number): number {
  let m = NaN;
  for (let i = 0; i < piso.length; i += 9) {
    const y = yTri(piso, i, x, z);
    if (y === y && !(y <= m)) {
      m = y;
    }
  }

  return m;
}

/** Piso más alto en (x, z), opcionalmente por debajo de yMax. NaN = vacío */
export function suelo(m: Mundo, x: number, z: number, yMax = Infinity): number {
  const i = Math.floor(x - m.cx);
  const j = Math.floor(z - m.cz);
  let r = NaN;
  if (i < 0 || j < 0 || i >= m.nx || j >= m.nz) {
    return r;
  }

  for (const k of m.celdas[j * m.nx + i]) {
    if (m.mat[k] === Mat.PISO) {
      const y = yTri(m.tri, k * 9, x, z);
      if (y <= yMax && !(y <= r)) {
        r = y;
      }
    }
  }

  return r;
}

export const distSeg = (x: number, z: number, ax: number, az: number, bx: number, bz: number) => {
  const dx = bx - ax;
  const dz = bz - az;
  const l = dx * dx + dz * dz;
  let t = l ? ((x - ax) * dx + (z - az) * dz) / l : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  return Math.hypot(x - ax - dx * t, z - az - dz * t);
};

/** Punto del mundo en coordenadas propias de una caja (u = ancho, w = largo) */
export const enCaja = (c: { x: number; z: number; ang: number }, x: number, z: number): [number, number] => {
  const dx = x - c.x;
  const dz = z - c.z;
  const s = Math.sin(c.ang);
  const k = Math.cos(c.ang);
  return [dx * k - dz * s, -dx * s - dz * k];
};

/** Centro de un bloque móvil en el instante t */
export const posMovil = (b: Movil, t: number): { x: number; z: number; vx: number; vz: number } => {
  const a = b.om * t + b.fase;
  const s = Math.sin(a);
  const c = Math.cos(a) * b.om;
  return { x: b.x + b.mx * s, z: b.z + b.mz * s, vx: b.mx * c, vz: b.mz * c };
};

/** Versión espejada de un hoyo */
export function espejar(d: DatosHoyo): DatosHoyo {
  const s = <T extends (number | undefined)[]>(l: T[] | undefined, neg: number[], ang: number[] = []) =>
    l?.map(
      a =>
        (a as number[]).map((n, i) => {
          if (neg.includes(i)) {
            return -n;
          }

          if (ang.includes(i)) {
            return 180 - n;
          }

          return n;
        }) as T
    );
  return {
    ...d,
    salida: [-d.salida[0], d.salida[1]],
    hoyos: s(d.hoyos, [0])!,
    pisos: d.pisos.map(p => ({ ...p, p: p.p.map((n, i) => (i % 2 ? n : -n)) })),
    abiertos: s(d.abiertos, [0, 2]),
    muros: s(d.muros, [0, 2]),
    cajas: s(d.cajas, [0, 5]),
    bumpers: s(d.bumpers, [0]),
    trampolines: s(d.trampolines, [0, 2]),
    ventiladores: s(d.ventiladores, [0], [2]),
    aspas: s(d.aspas, [0, 4])?.map(a => [a[0], a[1], a[2], a[3], a[4], 0.5 - a[5]]),
    portales: s(d.portales, [0, 3], [2, 5]),
    pasos: s(d.pasos, [0, 2, 4, 6]),
    impulsos: s(d.impulsos, [0], [2]),
    moviles: s(d.moviles, [0, 5, 6]),
    bloques: s(d.bloques, [0]),
    enlaces: s(d.enlaces, [0, 2]),
    negros: s(d.negros, [0]),
    tornados: s(d.tornados, [0]),
    vientos: s(d.vientos, [], [0]),
    gradas: s(d.gradas, [0]),
    torres: d.torres?.map(
      a => [-a[0], a[1], a[2], a[3], a[4], -a[5], a[6], a[7]] as NonNullable<DatosHoyo['torres']>[0]
    ),
    adornos: d.adornos?.map(a => [a[0], -a[1], a[2], a[3], -a[4], a[5], a[6]] as Adorno)
  };
}

/** Qué triángulos hay cerca de cada celda de 1 × 1, con g de margen */
function repartir(
  tri: ArrayLike<number>,
  cuantos: number,
  cx: number,
  cz: number,
  nx: number,
  nz: number,
  g: number
): Int32Array[] {
  const l: number[][] = Array.from({ length: nx * nz }, () => []);
  for (let i = 0; i < cuantos; i++) {
    const k = i * 9;
    const xa = Math.min(tri[k], tri[k + 3], tri[k + 6]) - g;
    const xb = Math.max(tri[k], tri[k + 3], tri[k + 6]) + g;
    const za = Math.min(tri[k + 2], tri[k + 5], tri[k + 8]) - g;
    const zb = Math.max(tri[k + 2], tri[k + 5], tri[k + 8]) + g;
    for (let z = Math.max(0, Math.floor(za - cz)); z <= Math.min(nz - 1, Math.floor(zb - cz)); z++) {
      for (let x = Math.max(0, Math.floor(xa - cx)); x <= Math.min(nx - 1, Math.floor(xb - cx)); x++) {
        l[z * nx + x].push(i);
      }
    }
  }

  return l.map(q => Int32Array.from(q));
}

/** Las celdas que le tocan a una pelota de radio r: la XL mira más lejos */
export const celdasDe = (m: Mundo, r: number) =>
  r <= M.RB + 0.001 ? m.celdas : (m.anchas ??= repartir(m.tri, m.nTri, m.cx, m.cz, m.nx, m.nz, M.RXL + 0.06));

/** blando: no se queja de lo que quedó en el aire; lo pone a la altura del piso más cercano (para el creador de mapas) */
export function compilar(d: DatosHoyo, blando = false): Mundo {
  const tri: number[] = [];
  const mat: number[] = [];
  const rad = Math.PI / 180;
  // los que no tienen superficie (dos puntas en el mismo lugar) no se guardan: confunden al choque y la pelota terminaba cayendo a través del piso
  const T = (m: Mat, ...n: number[]) => {
    const ax = n[3] - n[0];
    const ay = n[4] - n[1];
    const az = n[5] - n[2];
    const bx = n[6] - n[0];
    const by = n[7] - n[1];
    const bz = n[8] - n[2];
    if (Math.hypot(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx) < 1e-6) {
      return;
    }

    tri.push(...n);
    mat.push(m);
  };

  const Q = (m: Mat, a: V3, b: V3, c: V3, e: V3) => {
    T(m, a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    T(m, a.x, a.y, a.z, c.x, c.y, c.z, e.x, e.y, e.z);
  };

  // --- pisos: los vértices casi iguales se unen para que no queden rendijas ---
  const vs: V3[] = [];
  const unir = (x: number, y: number, z: number): V3 => {
    const q = vs.find(v => Math.abs(v.x - x) < 0.03 && Math.abs(v.z - z) < 0.03 && Math.abs(v.y - y) < 0.03);
    if (q) {
      return q;
    }

    const n = { x, y, z };
    vs.push(n);
    return n;
  };

  const polis = d.pisos.map(q => {
    const p = q.h
      .map((y, i) => unir(q.p[i * 2], y, -q.p[i * 2 + 1]))
      .filter((v, i, l) => v !== l[(i + 1) % l.length]);
    return area2(p) < 0 ? p.reverse() : p;
  });
  const piso: number[] = [];
  const pisoDe: number[] = [];
  const porPoli: number[][] = [];
  for (const p of polis) {
    const mio: number[] = [];
    const ix = triangular(p);
    for (let i = 0; i < ix.length; i++) {
      const v = p[ix[i]];
      mio.push(v.x, v.y, v.z);
    }

    for (let i = 0; i < mio.length; i += 9) {
      pisoDe.push(porPoli.length);
    }

    porPoli.push(mio);
    piso.push(...mio);
  }

  for (let i = 0; i < piso.length; i += 9) {
    T(Mat.PISO, ...piso.slice(i, i + 9));
  }

  // --- pasos: los bordes pintados no llevan pared ---
  const pasos: Paso[] = [];
  const alBorde = (x0: number, v0: number, x1: number, v1: number): Paso | null => {
    const l = Math.hypot(x1 - x0, v1 - v0);
    const x = (x0 + x1) / 2;
    const z = -(v0 + v1) / 2;
    if (l < 0.3) {
      return null;
    }

    const tx = (x1 - x0) / l;
    const tz = -(v1 - v0) / l;
    const Y = (s: number, n: number) => alturaLista(piso, x + tx * s + -tz * n, z + tz * s + tx * n);
    const y1 = Y(0, 0.1);
    const y2 = Y(0, -0.1);
    const k = y1 === y1 && !(y2 >= y1 - 3.2) ? -1 : y2 === y2 && !(y1 >= y2 - 3.2) ? 1 : 0;
    if (!k) {
      return null;
    }

    const nx = -tz * k;
    const nz = tx * k;
    const q = l / 2 - 0.08;
    const a = Y(-q, -0.06 * k);
    const b = Y(q, -0.06 * k);
    const y = Y(0, -0.06 * k);
    if (y !== y) {
      return null;
    }

    const A = a === a ? a : y;
    const B = b === b ? b : y;
    const p = {
      a: { x: x0, y: A, z: -v0 },
      b: { x: x1, y: B, z: -v1 },
      x,
      y: (A + B) / 2,
      z,
      nx,
      nz,
      tx: -nz,
      tz: nx,
      largo: l,
      sube: 0,
      par: 0,
      color: 0
    };
    p.sube = ((B - A) / l) * (p.tx * tx + p.tz * tz);
    return p;
  };

  (d.pasos || []).forEach((q, i) => {
    const a = alBorde(q[0], q[1], q[2], q[3]);
    const b = alBorde(q[4], q[5], q[6], q[7]);
    if (a && b) {
      a.par = pasos.length + 1;
      b.par = pasos.length;
      a.color = b.color = q[8] ?? i;
      pasos.push(a, b);
    } else if (!blando) {
      throw new Error(`${d.nombre}: el paso ${i + 1} no está sobre un borde`);
    }
  });

  // --- bordes: pared donde no hay otro piso al lado ---
  const dePaso = (x: number, z: number) => pasos.some(p => distSeg(x, z, p.a.x, p.a.z, p.b.x, p.b.z) < 0.12);
  const abierto = (x: number, z: number) =>
    (d.abiertos || []).some(a => distSeg(x, -z, a[0], a[1], a[2], a[3]) < 0.12);
  const marcos = polis.map(p => [
    Math.min(...p.map(v => v.x)) - 0.01,
    Math.max(...p.map(v => v.x)) + 0.01,
    Math.min(...p.map(v => v.z)) - 0.01,
    Math.max(...p.map(v => v.z)) + 0.01
  ]);
  const costados: Costado[] = [];
  const segs: { a: V3; b: V3; w?: string }[] = [];
  polis.forEach((p, k) => {
    for (let i = 0; i < p.length; i++) {
      const a = p[i];
      const b = p[(i + 1) % p.length];
      const l = Math.hypot(b.x - a.x, b.z - a.z);
      const n = Math.max(1, Math.round(l / 0.2));
      const nx = -(b.z - a.z) / l;
      const nz = (b.x - a.x) / l;
      const en = (t: number): V3 => {
        if (t <= 0) {
          return a;
        }

        if (t >= 1) {
          return b;
        }

        return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t };
      };

      let ini = 0;
      let est = -1;
      let baja = 0;
      const cerrar = (fin: number) => {
        if (est < 0 || fin === ini) {
          return;
        }

        const s = { a: en(ini / n), b: en(fin / n), w: d.pisos[k].w };
        if (est === 1) {
          segs.push(s);
        }

        if (est !== 3) {
          // cara lateral: honda si da al vacío, corta si hay un escalón
          const h = est === 2 && baja > 0 ? baja + 0.2 : 40;
          const q = Math.min(h, 7);
          costados.push({
            a: s.a,
            b: s.b,
            h,
            pared: est === 1,
            w: s.w,
            ...(est === 4 ? { paso: true } : {})
          });
          Q(Mat.BORDE, s.a, { ...s.a, y: s.a.y - q }, { ...s.b, y: s.b.y - q }, s.b);
        }
      };

      for (let j = 0; j <= n; j++) {
        let e = -1;
        let dif = 0;
        if (j < n) {
          const m = en((j + 0.5) / n);
          const x = m.x + nx * 0.07;
          const z = m.z + nz * 0.07;
          let v = NaN;
          for (let q = 0; q < polis.length; q++) {
            if (q !== k && x > marcos[q][0] && x < marcos[q][1] && z > marcos[q][2] && z < marcos[q][3]) {
              const y = alturaLista(porPoli[q], x, z);
              if (y === y && (v !== v || Math.abs(y - m.y) < Math.abs(v - m.y))) {
                v = y;
              }
            }
          }

          // 1 pared · 2 borde abierto o escalón hacia abajo · 3 piso continuo o pie de un escalón · 4 paso a otra isla
          if (v !== v || v < m.y - 3.2) {
            e = dePaso(m.x, m.z) ? 4 : abierto(m.x, m.z) ? 2 : 1;
          } else if (Math.abs(v - m.y) <= 0.12 || v > m.y) {
            e = 3;
          } else {
            e = 2;
            dif = m.y - v;
          }
        }

        if (e !== est) {
          cerrar(j);
          ini = j;
          est = e;
          baja = dif;
        } else {
          baja = Math.max(baja, dif);
        }
      }
    }
  });

  // --- encadenar segmentos de pared en tiras con ingletes ---
  const igual = (a: V3, b: V3) =>
    Math.abs(a.x - b.x) < 0.05 && Math.abs(a.z - b.z) < 0.05 && Math.abs(a.y - b.y) < 0.15;
  type Seg = (typeof segs)[0];

  const usados = new Set<Seg>();
  const paredes: Pared[] = [];
  const cadena = (s0: Seg) => {
    const pts: V3[] = [s0.a];
    const col: (string | undefined)[] = [];
    let s: Seg | undefined = s0;
    let cerrada = false;
    while (s) {
      usados.add(s);
      pts.push(s.b);
      col.push(s.w);
      const fin: V3 = s.b;
      if (igual(fin, s0.a)) {
        cerrada = true;
        pts.pop();
        break;
      }

      s = segs.find(q => !usados.has(q) && igual(q.a, fin));
    }

    const n = pts.length;
    const w: Pared = { ix: [], iz: [], ox: [], oz: [], y: [], cerrada, col };
    const norm = (a: V3, b: V3) => {
      const l = Math.hypot(b.x - a.x, b.z - a.z) || 1;
      return [-(b.z - a.z) / l, (b.x - a.x) / l];
    };

    for (let i = 0; i < n; i++) {
      const pre = i > 0 ? norm(pts[i - 1], pts[i]) : cerrada ? norm(pts[n - 1], pts[0]) : null;
      const sig = i < n - 1 ? norm(pts[i], pts[i + 1]) : cerrada ? norm(pts[n - 1], pts[0]) : null;
      const a = pre || sig!;
      const b = sig || pre!;
      const k = Math.max(0.35, 1 + a[0] * b[0] + a[1] * b[1]);
      w.ix.push(pts[i].x);
      w.iz.push(pts[i].z);
      w.y.push(pts[i].y);
      w.ox.push(pts[i].x + ((a[0] + b[0]) / k) * M.ANCHO_PARED);
      w.oz.push(pts[i].z + ((a[1] + b[1]) / k) * M.ANCHO_PARED);
    }

    paredes.push(w);
  };

  for (const s of segs) {
    if (!usados.has(s) && !segs.some(q => igual(q.b, s.a))) {
      cadena(s);
    }
  }

  for (const s of segs) {
    if (!usados.has(s)) {
      cadena(s);
    }
  }

  for (const w of paredes) {
    const n = w.ix.length;
    const P = (i: number, o: boolean, y: number): V3 => ({
      x: o ? w.ox[i] : w.ix[i],
      y: w.y[i] + y,
      z: o ? w.oz[i] : w.iz[i]
    });
    const H = M.ALTO_PARED;
    for (let i = 0; i < (w.cerrada ? n : n - 1); i++) {
      const j = (i + 1) % n;
      Q(Mat.BORDE, P(i, false, -0.1), P(j, false, -0.1), P(j, false, H), P(i, false, H));
      Q(Mat.BORDE, P(i, false, H), P(j, false, H), P(j, true, H), P(i, true, H));
      Q(Mat.BORDE, P(j, true, -7), P(i, true, -7), P(i, true, H), P(j, true, H));
    }

    if (!w.cerrada) {
      for (const i of [0, n - 1]) {
        Q(Mat.BORDE, P(i, false, -0.1), P(i, true, -0.1), P(i, true, H), P(i, false, H));
      }
    }
  }

  const yEn = (x: number, v: number) => {
    let y = alturaLista(piso, x, -v);
    if (y !== y && blando) {
      let m = Infinity;
      y = 0;
      for (const p of polis) {
        p.forEach((a, i) => {
          const b = p[(i + 1) % p.length];
          const q = distSeg(x, -v, a.x, a.z, b.x, b.z);
          if (q < m) {
            m = q;
            const L = (b.x - a.x) ** 2 + (b.z - a.z) ** 2 || 1;
            const t = Math.max(0, Math.min(1, ((x - a.x) * (b.x - a.x) + (-v - a.z) * (b.z - a.z)) / L));
            y = a.y + (b.y - a.y) * t;
          }
        });
      }
    }

    if (y !== y) {
      throw new Error(`${d.nombre}: no hay piso en (${x.toFixed(1)}, ${v.toFixed(1)})`);
    }

    return y;
  };

  const en = (x: number, v: number): V3 => ({ x, y: yEn(x, v), z: -v });

  // --- cajas y muros interiores ---
  const cajas: Caja[] = [];
  const agregarCaja = (
    x: number,
    v: number,
    w: number,
    l: number,
    h: number,
    ang: number,
    muro: boolean,
    piel = 0
  ) => {
    const y = yEn(x, v);
    const c = Math.cos(ang);
    const s = Math.sin(ang);
    const esq = (
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1]
      ] as const
    ).map(([a, b]) => {
      const ex = (a * w) / 2;
      const ev = (b * l) / 2;
      return [x + ex * c - ev * s, -(v + ex * s + ev * c)] as [number, number];
    });
    cajas.push({ x, y, z: -v, w, d: l, h, ang, muro, esq, piel });
    for (let i = 0; i < 4; i++) {
      const a = esq[i];
      const b = esq[(i + 1) % 4];
      Q(
        Mat.MURO,
        { x: a[0], y: y - 0.3, z: a[1] },
        { x: b[0], y: y - 0.3, z: b[1] },
        { x: b[0], y: y + h, z: b[1] },
        { x: a[0], y: y + h, z: a[1] }
      );
    }

    Q(Mat.MURO, ...(esq.map(e => ({ x: e[0], y: y + h, z: e[1] })) as [V3, V3, V3, V3]));
  };

  for (const c of d.cajas || []) {
    agregarCaja(c[0], c[1], c[2], c[3], c[4], c[5] * rad, false, c[6]);
  }

  for (const m of d.muros || []) {
    const l = Math.hypot(m[2] - m[0], m[3] - m[1]);
    agregarCaja(
      (m[0] + m[2]) / 2,
      (m[1] + m[3]) / 2,
      l,
      M.ANCHO_MURO,
      M.ALTO_PARED,
      Math.atan2(m[3] - m[1], m[2] - m[0]),
      true
    );
  }

  // --- mecanismos ---
  const portales: Portal[] = [];
  (d.portales || []).forEach((p, i) => {
    portales.push({
      ...en(p[0], p[1]),
      dx: Math.cos(p[2] * rad),
      dz: -Math.sin(p[2] * rad),
      par: i * 2 + 1,
      color: i
    });
    portales.push({
      ...en(p[3], p[4]),
      dx: Math.cos(p[5] * rad),
      dz: -Math.sin(p[5] * rad),
      par: i * 2,
      color: i
    });
  });
  const per = [...(d.aspas || []).map(a => Math.abs(a[4]) / a[2]), ...(d.moviles || []).map(a => a[8])];
  let ciclo = 0;
  if (per.length) {
    const mx = Math.max(...per);
    ciclo = mx;
    for (let k = 1; k <= 6; k++) {
      if (per.every(p => Math.abs((mx * k) / p - Math.round((mx * k) / p)) < 0.02)) {
        ciclo = mx * k;
        break;
      }
    }
  }

  // --- límites y celdas de búsqueda ---
  const c = { x0: Infinity, z0: Infinity, x1: -Infinity, z1: -Infinity, y0: Infinity, y1: -Infinity };
  for (let i = 0; i < piso.length; i += 3) {
    c.x0 = Math.min(c.x0, piso[i]);
    c.x1 = Math.max(c.x1, piso[i]);
    c.y0 = Math.min(c.y0, piso[i + 1]);
    c.y1 = Math.max(c.y1, piso[i + 1]);
    c.z0 = Math.min(c.z0, piso[i + 2]);
    c.z1 = Math.max(c.z1, piso[i + 2]);
  }

  if (!piso.length) {
    Object.assign(c, { x0: -2, x1: 2, z0: -2, z1: 2, y0: 0, y1: 0 });
  }

  const cx = Math.floor(c.x0 - 2);
  const cz = Math.floor(c.z0 - 2);
  const nx = Math.ceil(c.x1 + 2) - cx;
  const nz = Math.ceil(c.z1 + 2) - cz;

  let nav: Nav | null = null;
  const m: Mundo = {
    datos: d,
    par: d.par,
    salida: en(...d.salida),
    hoyos: d.hoyos
      .map((h, i): Copa => ({ ...en(...h), suma: d.suma?.[i] ?? 0 }))
      .sort((a, b) => a.suma - b.suma),
    tri: Float64Array.from(tri),
    mat: Uint8Array.from(mat),
    nTri: mat.length,
    piso,
    pisoDe,
    helados: polis.filter((_, i) => d.pisos[i].f),
    polis,
    costados,
    paredes,
    cajas,
    bumpers: (d.bumpers || []).map(b => en(...b)),
    trampolines: (d.trampolines || []).map(t => {
      const o = en(t[0], t[1]);
      const destino = en(t[2], t[3]);
      return { ...o, destino, arco: t[4], vy: Math.sqrt(2 * M.G * (Math.max(0, destino.y - o.y) + t[4])) };
    }),
    ventiladores: (d.ventiladores || []).map(f => {
      const dx = Math.cos(f[2] * rad);
      const dz = -Math.sin(f[2] * rad);
      let y = NaN;
      for (let k = 0; k < f[3] && y !== y; k += 0.5) {
        y = alturaLista(piso, f[0] + dx * k, -f[1] + dz * k);
      }

      return { x: f[0], y: y === y ? y : 0, z: -f[1], dx, dz, largo: f[3], ancho: f[4], fuerza: f[5] };
    }),
    aspas: (d.aspas || []).map(a => ({
      ...en(a[0], a[1]),
      n: a[2],
      largo: a[3],
      w: (Math.PI * 2) / a[4],
      fase: a[5] * Math.PI * 2
    })),
    portales,
    pasos,
    impulsos: (d.impulsos || []).map(p => ({
      ...en(p[0], p[1]),
      dx: Math.cos(p[2] * rad),
      dz: -Math.sin(p[2] * rad),
      largo: p[3],
      ancho: p[4],
      ys: []
    })),
    moviles: (d.moviles || []).map(b => ({
      ...en(b[0], b[1]),
      w: b[2],
      d: b[3],
      h: b[4],
      ang: b[5] * rad,
      mx: b[6],
      mz: -b[7],
      om: (Math.PI * 2) / b[8],
      fase: b[9] * Math.PI * 2,
      piel: b[10] ?? 0
    })),
    bloques: (d.bloques || []).map(b => en(...b)),
    enlaces: (d.enlaces || []).map(e => [en(e[0], e[1]), en(e[2], e[3])]),
    ciclo,
    caja: c,
    celdas: repartir(tri, mat.length, cx, cz, nx, nz, M.RB + 0.06),
    cx,
    cz,
    nx,
    nz,
    get nav() {
      return (nav ??= navegar(m, []));
    }
  };
  for (const q of m.impulsos) {
    asentar(m, q);
  }

  return m;
}

/** Dónde aparece del lado de q lo que cruzó el borde p a la altura s y ya entró n: se gira como un cuerpo rígido, para que salir de frente sea entrar de frente */
export const cruzar = (p: Paso, q: Paso, s: number, n: number) => {
  const k = (-s * q.largo) / p.largo;
  return { x: q.x + q.tx * k - q.nx * n, z: q.z + q.tz * k - q.nz * n };
};

/** Cuánto gira la dirección al pasar de p a q: coseno y seno sobre (x, z) */
export const giroPaso = (p: Paso, q: Paso): [number, number] => [
  -(p.nx * q.nx + p.nz * q.nz),
  -(p.nx * q.nz - p.nz * q.nx)
];

/* ---------- mapa de distancias al hoyo ---------- */
interface Rejilla {
  x0: number;
  z0: number;
  nx: number;
  nz: number;
  y: Float32Array;
}

const PASO = 0.4;
const rejillas = new WeakMap<Mundo, Rejilla>();

/** Celdas donde entra la pelota, con su altura */
function rejilla(m: Mundo): Rejilla {
  const ya = rejillas.get(m);
  if (ya) {
    return ya;
  }

  const x0 = m.caja.x0;
  const z0 = m.caja.z0;
  const nx = Math.ceil((m.caja.x1 - x0) / PASO) + 1;
  const nz = Math.ceil((m.caja.z1 - z0) / PASO) + 1;
  const y = new Float32Array(nx * nz).fill(NaN);
  const R = M.RB + 0.04;
  const cada = (
    xa: number,
    za: number,
    xb: number,
    zb: number,
    f: (k: number, x: number, z: number) => void
  ) => {
    for (
      let j = Math.max(0, Math.ceil((za - z0) / PASO));
      j <= Math.min(nz - 1, Math.floor((zb - z0) / PASO));
      j++
    ) {
      for (
        let i = Math.max(0, Math.ceil((xa - x0) / PASO));
        i <= Math.min(nx - 1, Math.floor((xb - x0) / PASO));
        i++
      ) {
        f(j * nx + i, x0 + i * PASO, z0 + j * PASO);
      }
    }
  };

  const t = m.piso;
  for (let k = 0; k < t.length; k += 9) {
    cada(
      Math.min(t[k], t[k + 3], t[k + 6]),
      Math.min(t[k + 2], t[k + 5], t[k + 8]),
      Math.max(t[k], t[k + 3], t[k + 6]),
      Math.max(t[k + 2], t[k + 5], t[k + 8]),
      (i, x, z) => {
        const h = yTri(t, k, x, z);
        if (h === h && !(h <= y[i])) {
          y[i] = h;
        }
      }
    );
  }

  for (const w of m.paredes) {
    for (let i = 0; i < w.ix.length - (w.cerrada ? 0 : 1); i++) {
      const j = (i + 1) % w.ix.length;
      const a = w.ix[i];
      const b = w.iz[i];
      const c = w.ix[j];
      const e = w.iz[j];
      cada(Math.min(a, c) - R, Math.min(b, e) - R, Math.max(a, c) + R, Math.max(b, e) + R, (k, x, z) => {
        if (Math.abs(w.y[i] - y[k]) < 1 && distSeg(x, z, a, b, c, e) < M.RB * 0.9) {
          y[k] = NaN;
        }
      });
    }
  }

  for (const c of m.cajas) {
    const r = Math.hypot(c.w, c.d) / 2 + R;
    cada(c.x - r, c.z - r, c.x + r, c.z + r, (k, x, z) => {
      const [u, w] = enCaja(c, x, z);
      if (Math.hypot(Math.max(0, Math.abs(u) - c.w / 2), Math.max(0, Math.abs(w) - c.d / 2)) < R) {
        y[k] = NaN;
      }
    });
  }

  for (const b of m.bumpers) {
    const r = M.R_BUMPER + R;
    cada(b.x - r, b.z - r, b.x + r, b.z + r, (k, x, z) => {
      if (Math.hypot(x - b.x, z - b.z) < r) {
        y[k] = NaN;
      }
    });
  }

  const g = { x0, z0, nx, nz, y };
  rejillas.set(m, g);
  return g;
}

/** Distancia de juego de cada celda al hoyo (Dijkstra inverso, con portales, trampolines, saltos y escalones) */
export function navegar(m: Mundo, extra: { x: number; z: number }[]): Nav {
  const { x0, z0, nx, nz, y: base } = rejilla(m);
  const N = nx * nz;
  const y = base.slice();
  const d = new Float64Array(N).fill(Infinity);
  const X = (i: number) => x0 + (i % nx) * PASO;
  const Z = (i: number) => z0 + ((i / nx) | 0) * PASO;
  const cel = (x: number, z: number) =>
    Math.max(0, Math.min(nz - 1, Math.round((z - z0) / PASO))) * nx +
    Math.max(0, Math.min(nx - 1, Math.round((x - x0) / PASO)));
  const cercanas = (x: number, z: number, r: number) => {
    const l: number[] = [];
    const a = Math.ceil(r / PASO) + 1;
    const c = cel(x, z);
    const ci = c % nx;
    const cj = (c / nx) | 0;
    for (let j = Math.max(0, cj - a); j <= Math.min(nz - 1, cj + a); j++) {
      for (let i = Math.max(0, ci - a); i <= Math.min(nx - 1, ci + a); i++) {
        const k = j * nx + i;
        if (y[k] === y[k] && Math.hypot(X(k) - x, Z(k) - z) < r) {
          l.push(k);
        }
      }
    }

    return l;
  };

  for (const e of extra) {
    for (const k of cercanas(e.x, e.z, M.R_BUMPER + M.RB + 0.04)) {
      y[k] = NaN;
    }
  }

  // enlaces especiales: al llegar a "destino" se puede venir de cualquiera de "origen"
  const enl = new Map<number, [number, number][]>();
  const bloqueada = new Set<number>();
  const unir = (dest: number, or: number, c: number) => {
    if (!enl.has(dest)) {
      enl.set(dest, []);
    }

    enl.get(dest)!.push([or, c]);
  };

  const firme = (x: number, z: number) => {
    let b = cel(x, z);
    let q = Infinity;
    for (const k of cercanas(x, z, 1.3)) {
      const e = Math.hypot(X(k) - x, Z(k) - z);
      if (e < q) {
        q = e;
        b = k;
      }
    }

    return b;
  };

  for (const t of m.trampolines) {
    const a = firme(t.destino.x, t.destino.z);
    for (const o of cercanas(t.x, t.z, M.R_TRAMPOLIN - 0.1)) {
      unir(a, o, 6);
      bloqueada.add(o);
    }
  }

  for (const p of m.portales) {
    const q = m.portales[p.par];
    const a = firme(q.x + q.dx * 1, q.z + q.dz * 1);
    for (const o of cercanas(p.x, p.z, M.R_PORTAL - 0.1)) {
      unir(a, o, 6);
      bloqueada.add(o);
    }
  }

  for (const p of m.pasos) {
    const q = m.pasos[p.par];
    for (let s = -p.largo / 2 + 0.3; s <= p.largo / 2 - 0.25; s += PASO) {
      const o = firme(p.x + p.tx * s - p.nx * 0.3, p.z + p.tz * s - p.nz * 0.3);
      const r = cruzar(p, q, s, 0.3);
      unir(firme(r.x, r.z), o, 0.6);
    }
  }

  for (const [o, q] of m.enlaces) {
    const a = firme(q.x, q.z);
    for (const k of cercanas(o.x, o.z, 1.3)) {
      unir(a, k, 3);
    }
  }

  const cola: [number, number][] = [];
  const poner = (i: number, v: number) => {
    if (v >= d[i]) {
      return;
    }

    d[i] = v;
    let k = cola.length;
    cola.push([v, i]);
    while (k) {
      const p = (k - 1) >> 1;
      if (cola[p][0] <= v) {
        break;
      }

      cola[k] = cola[p];
      k = p;
    }

    cola[k] = [v, i];
  };

  const sacar = () => {
    const r = cola[0];
    const u = cola.pop()!;
    if (cola.length) {
      let k = 0;
      for (;;) {
        let h = 2 * k + 1;
        if (h >= cola.length) {
          break;
        }

        if (h + 1 < cola.length && cola[h + 1][0] < cola[h][0]) {
          h++;
        }

        if (cola[h][0] >= u[0]) {
          break;
        }

        cola[k] = cola[h];
        k = h;
      }

      cola[k] = u;
    }

    return r;
  };

  for (const h of m.hoyos) {
    const i = cel(h.x, h.z);
    if (y[i] !== y[i]) {
      y[i] = h.y;
    }

    poner(i, h.suma * GOLPE);
  }

  while (cola.length) {
    const [v, i] = sacar();
    if (v > d[i]) {
      continue;
    }

    for (const [o, c] of enl.get(i) || []) {
      poner(o, v + c);
    }

    const a = i % nx;
    const b = (i / nx) | 0;
    for (let q = -1; q <= 1; q++) {
      for (let p = -1; p <= 1; p++) {
        if ((!p && !q) || a + p < 0 || a + p >= nx || b + q < 0 || b + q >= nz) {
          continue;
        }

        const j = (b + q) * nx + a + p;
        if (y[j] !== y[j] || bloqueada.has(j)) {
          continue;
        } // de un trampolín o portal no se sale caminando

        const dy = y[i] - y[j]; // avanzar de j hacia i
        if (dy > 0.35 || dy < -3.3) {
          continue;
        }

        if (
          Math.abs(dy) <= 0.35 &&
          p &&
          q &&
          (y[b * nx + a + p] !== y[b * nx + a + p] || y[(b + q) * nx + a] !== y[(b + q) * nx + a])
        ) {
          continue;
        }

        poner(j, v + PASO * Math.hypot(p, q) * (1 + Math.max(0, dy) * 1.5));
      }
    }
  }

  return { x0, z0, nx, nz, paso: PASO, d };
}

export function distNav(n: Nav, x: number, z: number): number {
  const i = Math.round((x - n.x0) / n.paso);
  const j = Math.round((z - n.z0) / n.paso);
  let m = Infinity;
  for (let r = 0; r <= 2 && m === Infinity; r++) {
    for (let b = -r; b <= r; b++) {
      for (let a = -r; a <= r; a++) {
        if (Math.max(Math.abs(a), Math.abs(b)) !== r) {
          continue;
        }

        const p = i + a;
        const q = j + b;
        if (p < 0 || q < 0 || p >= n.nx || q >= n.nz) {
          continue;
        }

        m = Math.min(m, n.d[q * n.nx + p] + r * n.paso);
      }
    }
  }

  return m;
}
