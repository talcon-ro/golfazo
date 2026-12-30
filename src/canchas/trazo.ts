/* Las herramientas para dibujar un hoyo con pocas palabras: losas, cuestas, muros y un lápiz que avanza */

import type { DatosHoyo, Piso } from './tipos';

const G = Math.PI / 180;
const r3 = (n: number) => Math.round(n * 1000) / 1000;
type Par = [number, number];
/** Número de cada aspecto de obstáculo: el orden es el de ASPECTOS, en escena/adornos/aspectos.ts */
export const ASPECTO: Record<string, number> = {
  sofa: 1,
  auto: 2,
  mesa: 3,
  pupitre: 4,
  colectivo: 5,
  rosquillas: 6,
  tele: 7,
  tablero: 8,
  cerco: 9,
  barriles: 10,
  armarios: 11,
  mostrador: 12,
  pez: 13
};
/**
 * Lápiz para dibujar hoyos: avanza por el recorrido y va dejando piso.
 * Las posiciones de los objetos son (s, l) desde donde está el lápiz: s hacia adelante
 * (negativo = hacia atrás, sobre lo ya dibujado) y l hacia la derecha.
 */
export class Trazo {
  x = 0;
  v = 0;
  a = 90;
  h = 0;
  private ab = false;
  private medio: [number, number, number] | null = null;
  d: DatosHoyo = {
    nombre: '',
    par: 3,
    salida: [0, 1.6],
    hoyos: [],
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
    enlaces: []
  };

  constructor(public w = 4.4) {}

  /** Punto (s, l) en coordenadas de la cancha */
  P(s: number, l: number): Par {
    const c = Math.cos(this.a * G);
    const n = Math.sin(this.a * G);
    return [r3(this.x + c * s + n * l), r3(this.v + n * s - c * l)];
  }

  private poli(p: Par[], h: number[]) {
    this.d.pisos.push({ p: p.flat(), h } as Piso);
    return this;
  }

  private abrir(a: Par, b: Par) {
    this.d.abiertos!.push([...a, ...b]);
  }

  /* ---- recorrido ---- */
  ancho(w: number) {
    this.w = w;
    return this;
  }

  /** Desde acá los costados quedan sin pared (true) o con pared (false) */
  cornisa(si = true) {
    this.ab = si;
    return this;
  }

  recto(L: number, sube = 0) {
    const k = this.w / 2;
    const q = [this.P(0, -k), this.P(0, k), this.P(L, k), this.P(L, -k)];
    this.poli(q, [this.h, this.h, this.h + sube, this.h + sube]);
    if (this.ab) {
      this.abrir(q[1], q[2]);
      this.abrir(q[3], q[0]);
    }

    this.ir(...this.P(L, 0));
    this.h += sube;
    return this;
  }

  /** Tramo de otro ancho, sin cambiar el del camino; corrido l hacia la derecha */
  sala(L: number, W: number, l = 0) {
    const w = this.w;
    const [x, v] = this.P(0, l);
    this.x = x;
    this.v = v;
    this.w = W;
    this.recto(L);
    this.w = w;
    this.ir(...this.P(0, -l));
    return this;
  }

  /** Curva: grados > 0 dobla a la derecha; r = radio del centro del camino */
  curva(gr: number, r: number, sube = 0) {
    const s = Math.sign(gr);
    const n = Math.max(2, Math.round(Math.abs(gr) / 11.25));
    const [cx, cv] = this.P(0, s * r);
    const f0 = this.a + s * 90;
    const k = this.w / 2;
    const en = (R: number, i: number): Par => {
      const f = (f0 - (gr * i) / n) * G;
      return [r3(cx + R * Math.cos(f)), r3(cv + R * Math.sin(f))];
    };

    for (let i = 0; i < n; i++) {
      const a = this.h + (sube * i) / n;
      const b = this.h + (sube * (i + 1)) / n;
      const q = [en(r - k, i), en(r + k, i), en(r + k, i + 1), en(r - k, i + 1)];
      this.poli(q, [a, a, b, b]);
      if (this.ab) {
        this.abrir(q[1], q[2]);
        this.abrir(q[3], q[0]);
      }
    }

    this.ir(...en(r, n));
    this.a -= gr;
    this.h += sube;
    return this;
  }

  /** Esquina de 90° (1 derecha, -1 izquierda) con la punta de afuera cortada para hacer banda */
  esquina(s: 1 | -1, corte = 2, w2 = this.w) {
    const k = this.w / 2;
    const c = Math.min(corte, this.w - 0.4, w2 - 0.4);
    const q =
      c > 0
        ? [
            this.P(0, -k * s),
            this.P(0, k * s),
            this.P(w2, k * s),
            this.P(w2, -k * s + c * s),
            this.P(w2 - c, -k * s)
          ]
        : [this.P(0, -k * s), this.P(0, k * s), this.P(w2, k * s), this.P(w2, -k * s)];
    this.poli(
      q,
      q.map(() => this.h)
    );
    this.ir(...this.P(w2 / 2, k * s));
    this.a -= 90 * s;
    this.w = w2;
    return this;
  }

  disco(r: number, n = 20) {
    const [cx, cv] = this.P(r * 0.96, 0);
    const p: Par[] = Array.from({ length: n }, (_, i) => [
      r3(cx + r * Math.cos(((i + 0.5) * 2 * Math.PI) / n)),
      r3(cv + r * Math.sin(((i + 0.5) * 2 * Math.PI) / n))
    ]);
    return this.poli(
      p,
      p.map(() => this.h)
    );
  }

  /** Hueco: el piso termina sin pared y sigue L más adelante, a otra altura */
  hueco(L: number, dh = 0, w2 = this.w) {
    const k = this.w / 2;
    this.abrir(this.P(0, -k), this.P(0, k));
    this.ir(...this.P(L, 0));
    this.h += dh;
    this.w = w2;
    const j = w2 / 2;
    this.abrir(this.P(0, -j), this.P(0, j));
    return this;
  }

  escalon(dh: number) {
    this.h += dh;
    return this;
  }

  abre(s0: number, l0: number, s1: number, l1: number) {
    this.abrir(this.P(s0, l0), this.P(s1, l1));
    return this;
  }

  ir(x: number, v: number, a = this.a, h = this.h) {
    this.x = x;
    this.v = v;
    this.a = a;
    this.h = h;
    return this;
  }

  /** Dibuja otra rama y vuelve al punto de partida */
  rama(f: (t: Trazo) => void) {
    const { x, v, a, h, w, ab } = this;
    f(this);
    Object.assign(this, { x, v, a, h, w, ab });
    return this;
  }

  mueve(s: number, l: number, gira = 0) {
    this.ir(...this.P(s, l));
    this.a -= gira;
    return this;
  }

  crudo(...p: Piso[]) {
    this.d.pisos.push(...p);
    return this;
  }

  /* ---- por baldosas: coordenadas (x, v) de la cancha, sin mover el lápiz ---- */
  /** Losa entre dos esquinas. cortes = cuánto se corta cada punta, en orden: abajo izquierda, abajo derecha, arriba derecha, arriba izquierda */
  losa(x0: number, v0: number, x1: number, v1: number, h = 0, cortes: number[] = []) {
    const [a = 0, b = 0, c = 0, d = 0] = cortes;
    return this.planta(
      [
        ...(a ? [x0, v0 + a, x0 + a, v0] : [x0, v0]),
        ...(b ? [x1 - b, v0, x1, v0 + b] : [x1, v0]),
        ...(c ? [x1, v1 - c, x1 - c, v1] : [x1, v1]),
        ...(d ? [x0 + d, v1, x0, v1 - d] : [x0, v1])
      ],
      h
    );
  }

  /** Losa de cualquier forma: x, v, x, v… */
  planta(p: number[], h = 0) {
    this.d.pisos.push({ p: p.map(r3), h: Array.from({ length: p.length / 2 }, () => h) });
    return this;
  }

  /** Rampa: de h0 a h1 hacia adelante, o hacia la derecha con eje 'x' */
  cuesta(x0: number, v0: number, x1: number, v1: number, h0: number, h1: number, eje: 'v' | 'x' = 'v') {
    this.d.pisos.push({
      p: [x0, v0, x1, v0, x1, v1, x0, v1],
      h: eje === 'v' ? [h0, h0, h1, h1] : [h0, h1, h1, h0]
    });
    return this;
  }

  /** Losa con un pozo en el medio (cualquier forma convexa: x, v, x, v…): se parte en dos por las puntas de arriba y de abajo del pozo */
  marco(
    x0: number,
    v0: number,
    x1: number,
    v1: number,
    pozo: number[],
    h = 0,
    [ca = 0, cb = 0, cc = 0, cd = 0]: number[] = []
  ) {
    const q: Par[] = [];
    for (let i = 0; i < pozo.length; i += 2) {
      q.push([pozo[i], pozo[i + 1]]);
    }

    const n = q.length;
    const mn = q.reduce((a, b, i) => (b[1] < q[a][1] - 1e-6 ? i : a), 0);
    const mx = q.reduce((a, b, i) => (b[1] > q[a][1] + 1e-6 ? i : a), 0);
    const va = (d: number) => {
      const l: Par[] = [];
      for (let i = mn; ; i = (i + d + n) % n) {
        l.push(q[i]);
        if (i === mx) {
          return l;
        }
      }
    };

    const A = va(1);
    const B = va(-1);
    const der =
      A.reduce((s, p) => s + p[0], 0) / A.length > B.reduce((s, p) => s + p[0], 0) / B.length
        ? [A, B]
        : [B, A];
    const [a, b] = [q[mn], q[mx]];
    return this.planta(
      [
        a[0],
        v0,
        ...(cb ? [x1 - cb, v0, x1, v0 + cb] : [x1, v0]),
        ...(cc ? [x1, v1 - cc, x1 - cc, v1] : [x1, v1]),
        b[0],
        v1,
        ...[...der[0]].reverse().flat()
      ],
      h
    ).planta(
      [
        ...(ca ? [x0, v0 + ca, x0 + ca, v0] : [x0, v0]),
        a[0],
        v0,
        ...der[1].flat(),
        b[0],
        v1,
        ...(cd ? [x0 + cd, v1, x0, v1 - cd] : [x0, v1])
      ],
      h
    );
  }

  /** Losa con una loma cuadrada: la copa va arriba, y la pelota que no llega o se pasa vuelve a bajar. r = medio lado de la cima, falda = largo de la ladera */
  loma(
    x0: number,
    v0: number,
    x1: number,
    v1: number,
    x: number,
    v: number,
    h = 0,
    alto = 0.6,
    r = 1.1,
    falda = 1.5,
    cortes?: number[]
  ) {
    const R = r + falda;
    const a = h + alto;
    const q = (k: number): Par[] => [
      [x - k, v - k],
      [x + k, v - k],
      [x + k, v + k],
      [x - k, v + k]
    ];
    const A = q(R);
    const B = q(r);
    this.marco(x0, v0, x1, v1, A.flat(), h, cortes).losa(x - r, v - r, x + r, v + r, a);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      this.d.pisos.push({ p: [...A[i], ...A[j], ...B[j], ...B[i]].map(r3), h: [h, h, a, a] });
    }

    return this;
  }

  /** Deja sin pared los cuatro lados de un rectángulo: un pozo abierto en el piso, o una isla sin bordes */
  borde(x0: number, v0: number, x1: number, v1: number) {
    this.d.abiertos!.push([x0, v0, x1, v0], [x1, v0, x1, v1], [x1, v1, x0, v1], [x0, v1, x0, v0]);
    return this;
  }

  /** Suma objetos en coordenadas de la cancha, con el mismo formato de DatosHoyo */
  pon(o: Partial<DatosHoyo>) {
    for (const [k, l] of Object.entries(o)) {
      const d = this.d as unknown as Record<string, unknown[]>;
      if (Array.isArray(l) && k !== 'salida') {
        (d[k] ??= []).push(...l);
      } else {
        d[k] = l as unknown[];
      }
    }

    return this;
  }

  /* ---- objetos ---- */
  hoyo(s: number, l = 0) {
    this.d.hoyos.push(this.P(s, l));
    return this;
  }

  bloques(...q: Par[]) {
    for (const [s, l] of q) {
      this.d.bloques!.push(this.P(s, l));
    }

    return this;
  }

  bumper(...q: Par[]) {
    for (const [s, l] of q) {
      this.d.bumpers!.push(this.P(s, l));
    }

    return this;
  }

  caja(s: number, l: number, ancho = 1.2, largo = 1.2, alto = 0.8, gira = 0, piel?: string) {
    this.d.cajas!.push([
      ...this.P(s, l),
      ancho,
      largo,
      alto,
      this.a - 90 - gira,
      ...(piel ? ([ASPECTO[piel]] as [number]) : ([] as []))
    ]);
    return this;
  }

  muro(s0: number, l0: number, s1: number, l1: number) {
    this.d.muros!.push([...this.P(s0, l0), ...this.P(s1, l1)]);
    return this;
  }

  tramp(s: number, l: number, s2: number, l2: number, arco = 1.8) {
    this.d.trampolines!.push([...this.P(s, l), ...this.P(s2, l2), arco]);
    return this;
  }

  /** Trampolín al final del tramo, con un portón que obliga a pisarlo */
  largada(s2: number, l2 = 0, arco = 2) {
    const k = this.w / 2;
    this.muro(-1.6, -k, -1.6, -1.12).muro(-1.6, k, -1.6, 1.12);
    return this.tramp(-1.5, 0, s2, l2, arco);
  }

  /** dir relativa: 0 = hacia adelante, 90 = hacia la izquierda, -90 = hacia la derecha */
  viento(s: number, l: number, dir: number, largo: number, ancho: number, fuerza: number) {
    this.d.ventiladores!.push([...this.P(s, l), this.a + dir, largo, ancho, fuerza]);
    return this;
  }

  aspa(s: number, l: number, n: number, largo: number, per: number, fase = 0) {
    this.d.aspas!.push([...this.P(s, l), n, largo, per, fase]);
    return this;
  }

  impulso(s: number, l = 0, dir = 0, largo = 2.2, ancho = 1.8) {
    this.d.impulsos!.push([...this.P(s, l), this.a + dir, largo, ancho]);
    return this;
  }

  /** Bloque que va y viene: rl = recorrido a los costados, rs = recorrido a lo largo */
  movil(
    s: number,
    l: number,
    ancho: number,
    largo: number,
    rl: number,
    rs: number,
    per: number,
    fase = 0,
    piel?: string
  ) {
    const [x, v] = this.P(s, l);
    const [x2, v2] = this.P(s + rs, l + rl);
    this.d.moviles!.push([
      x,
      v,
      ancho,
      largo,
      0.8,
      this.a - 90,
      r3(x2 - x),
      r3(v2 - v),
      per,
      fase,
      ...(piel ? ([ASPECTO[piel]] as [number]) : ([] as []))
    ]);
    return this;
  }

  /** Los portales van de a pares: el primero entra, el segundo sale. dir = hacia dónde despide */
  portal(s: number, l: number, dir = 180) {
    const q = this.P(s, l);
    const a = this.a + dir;
    if (!this.medio) {
      this.medio = [...q, a];
    } else {
      this.d.portales!.push([...this.medio, ...q, a]);
      this.medio = null;
    }

    return this;
  }

  enlace(s0: number, l0: number, s1: number, l1: number) {
    this.d.enlaces!.push([...this.P(s0, l0), ...this.P(s1, l1)]);
    return this;
  }

  /* ---- vista: no cambian el juego ---- */
  colores(piso: string, pared: string, obst?: string) {
    this.d.colores = { piso, pared, ...(obst ? { obst } : {}) };
    return this;
  }

  /** Adorno a la altura del lápiz + y. gira: 0 = mira hacia atrás, a quien juega; 90 = hacia la derecha */
  adorno(que: string, s: number, l: number, gira = 0, y = 0, tam = 1, color = 0) {
    (this.d.adornos ??= []).push([que, ...this.P(s, l), r3(this.h + y), this.a - 90 + gira, tam, color]);
    return this;
  }

  /** Torre de fondo con la tapa a la altura del lápiz + y, y adornos encima ubicados desde su centro [qué, l, s, gira, tamaño, color] */
  lote(
    s: number,
    l: number,
    ancho: number,
    largo: number,
    y: number,
    color: number,
    ...sobre: [string, number, number, number?, number?, number?][]
  ) {
    (this.d.torres ??= []).push([...this.P(s, l), ancho, largo, r3(this.h + y), this.a - 90, color]);
    for (const [q, dl, ds, g, t, c] of sobre) {
      this.adorno(q, s + ds, l + dl, g, y, t, c);
    }

    return this;
  }
}
export function hoyo(nombre: string, par: number, f: (t: Trazo) => void, w = 4.4): DatosHoyo {
  const t = new Trazo(w);
  f(t);
  return { ...t.d, nombre, par };
}
