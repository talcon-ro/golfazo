import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { caja, cil, cono, fundir, TAU, type Pieza } from './util';
import { aspasMolino, EDIFICIOS, mastil, nenufar, palmera, PECES } from './aero';

/* ------------------------------------------------------------------
   Adornos: todo lo que decora una cancha sin cambiar el juego, más los
   aspectos que pueden tomar los obstáculos macizos. Están hechos con las
   mismas piezas gordas del resto del mundo. Apoyan en y = 0 y miran hacia
   +z, que es de donde viene la pelota cuando el giro es 0.
   ------------------------------------------------------------------ */
type T3 = [number, number, number];

const rb = (x: number, y: number, z: number, r = 0.06) =>
  new RoundedBoxGeometry(x, y, z, 1, Math.min(r, x / 2.2, y / 2.2, z / 2.2));
const esf = (r: number, a = 14, b = 10) => new THREE.SphereGeometry(r, a, b);
const aro = (r: number, t: number, a = TAU, n = 24, k = 8) => new THREE.TorusGeometry(r, t, k, n, a);
const P = (
  g: THREE.BufferGeometry,
  c: THREE.ColorRepresentation,
  x = 0,
  y = 0,
  z = 0,
  r?: T3,
  s?: T3 | number
): Pieza => ({ g, c, p: [x, y, z], r, s });
/** Caja apoyada: (x, z) es el centro de la base */
const B = (
  w: number,
  h: number,
  d: number,
  c: THREE.ColorRepresentation,
  x = 0,
  y = 0,
  z = 0,
  r = 0.06,
  g?: T3
): Pieza => P(rb(w, h, d, r), c, x, y + h / 2, z, g);
const vuelta = (n: number, f: (a: number, i: number) => Pieza | Pieza[]): Pieza[] =>
  Array.from({ length: n }, (_, i) => f((i * TAU) / n, i)).flat();
const dos = (f: (s: 1 | -1) => Pieza | Pieza[]): Pieza[] => ([-1, 1] as const).flatMap(s => f(s));
const fila = (n: number, paso: number, f: (x: number, i: number) => Pieza | Pieza[]): Pieza[] =>
  Array.from({ length: n }, (_, i) => f((i - (n - 1) / 2) * paso, i)).flat();
/** Techo a dos aguas: frente triangular hacia ±z */
const techo = (
  w: number,
  h: number,
  d: number,
  c: string,
  x: number,
  y: number,
  z: number,
  r?: T3
): Pieza => {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(w / 2, 0);
  s.lineTo(0, h);
  s.closePath();
  return P(
    new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2),
    c,
    x,
    y,
    z,
    r
  );
};

/** Figura plana acostada en el piso */
const plana = (s: THREE.Shape, c: string, capa = 0, n = 14): Pieza => ({
  g: new THREE.ShapeGeometry(s, n).rotateX(-Math.PI / 2),
  c,
  p: [0, 0.012 + capa * 0.014, 0]
});
const ovalo = (a: number, b: number) => {
  const s = new THREE.Shape();
  s.absellipse(0, 0, a, b, 0, TAU, false, 0);
  return s;
};

const rect = (w: number, d: number, x = 0, z = 0) => {
  const s = new THREE.Shape();
  s.moveTo(x - w / 2, -z - d / 2);
  s.lineTo(x + w / 2, -z - d / 2);
  s.lineTo(x + w / 2, -z + d / 2);
  s.lineTo(x - w / 2, -z + d / 2);
  return s;
};

const NEGRO = '#1c1626';
const BLANCO = '#ffffff';
const VIDRIO = '#9fe0ff';
const MADERA = '#b9703c';
const METAL = '#aab3c8';
const de = <T>(l: T[], v: number) => l[((v % l.length) + l.length) % l.length];

/** Ventana con marco gordo y cortinas */
const ventana = (x: number, y: number, z: number, w = 1.1, h = 1.1, cor = '#ffd84f', r?: T3): Pieza[] => {
  const g = r?.[1] ?? 0;
  const c = Math.cos(g);
  const s = Math.sin(g);
  const en = (u: number, v: number, n: number): T3 => [x + u * c + n * s, y + v, z - u * s + n * c];
  return [
    { g: rb(w + 0.26, h + 0.26, 0.14, 0.04), c: BLANCO, p: en(0, 0, 0), r },
    { g: caja(w, h, 0.1), c: VIDRIO, p: en(0, 0, 0.04), r },
    ...dos(q => ({ g: caja(w * 0.24, h, 0.06), c: cor, p: en(q * w * 0.38, 0, 0.08), r })),
    { g: caja(0.07, h, 0.06), c: BLANCO, p: en(0, 0, 0.09), r },
    { g: rb(w + 0.5, 0.14, 0.3, 0.04), c: BLANCO, p: en(0, -h / 2 - 0.14, 0.08), r }
  ];
};

const puerta = (x: number, z: number, c: string): Pieza[] => [
  B(1.3, 2.05, 0.16, BLANCO, x, 0, z, 0.04),
  B(1.02, 1.86, 0.14, c, x, 0, z + 0.05, 0.04),
  P(esf(0.07, 8, 6), '#ffd21f', x + 0.34, 0.95, z + 0.15),
  B(1.7, 0.18, 0.8, '#d9d6e6', x, 0, z + 0.4, 0.04)
];
/** Rosca con baño y granas. ang = giro de las granas, para que no salgan todas iguales */
const rosca = (R: number, t: number, bano: string, masa = '#e0a458'): Pieza[] => {
  const G = ['#ffffff', '#ffd21f', '#4fc3f7', '#7ddc5a', '#ff5b6e', '#a06bff'];
  return [
    P(aro(R, t, TAU, 36, 14), masa, 0, 0, 0),
    P(aro(R, t * 1.04, TAU, 36, 14), bano, 0, 0, t * 0.16, undefined, [1, 1, 0.9]),
    ...vuelta(22, (a, i) => {
      const d = R + ((i % 3) - 1) * t * 0.5;
      const z = t * (0.16 + 0.94 * Math.sqrt(1 - (((i % 3) - 1) * 0.48) ** 2));
      return P(
        new THREE.CapsuleGeometry(t * 0.07, t * 0.24, 2, 6),
        de(G, i * 5 + (i >> 2)),
        Math.cos(a) * d,
        Math.sin(a) * d,
        z * 0.98,
        [0, 0, i * 2.4]
      );
    })
  ];
};

const BANO = ['#ff86bd', '#a47bea', '#7fdcc0', '#7a4526', '#fff3d6'];

export interface DefAdorno {
  n: string;
  g: Grupo;
  /** cuántas variantes de color */ v: number;
  f: (v: number) => Pieza[];
  /** espacio que ocupa */ r: number;
  /** va pintado en el piso */ plano?: boolean;
  anima?: 'vapor' | 'flota' | 'gira' | 'brilla';
}
export type Grupo =
  'barrio' | 'casa' | 'escuela' | 'usina' | 'rosquillas' | 'naturaleza' | 'juguetes' | 'bahia' | 'piso';

const CASAS: [string, string, string][] = [
  ['#ff9db0', '#7e57c8', '#3fae6a'],
  ['#8fe0c4', '#e2564f', '#ffd21f'],
  ['#c3a4f0', '#3f78d8', '#ff7fb6'],
  ['#ffe08a', '#c8643a', '#4aa8e8'],
  ['#8ecbf7', '#d14f8c', '#ffb02e']
];
const AUTOS = ['#ff5b6e', '#4fa8f0', '#ffd21f', '#8a5be0', '#5fc95a'];

export const ADORNOS: Record<string, DefAdorno> = {
  /* ---- barrio ---- */
  casa: {
    n: 'Casa',
    g: 'barrio',
    v: 5,
    r: 4.4,
    f: v => {
      const [c, t, p] = de(CASAS, v);
      return [
        B(5.4, 3.3, 4.6, c, -0.5, 0, 0, 0.08),
        B(5.6, 0.3, 4.8, BLANCO, -0.5, 0, 0, 0.05),
        techo(6.3, 2.3, 5.2, t, -0.5, 3.2, 0),
        B(6.4, 0.22, 5.3, BLANCO, -0.5, 3.12, 0, 0.05),
        B(0.9, 2.1, 0.9, '#d9705a', -2.1, 4, -0.8, 0.05),
        B(1.1, 0.26, 1.1, BLANCO, -2.1, 6, -0.8, 0.05),
        B(2.5, 2.3, 3.8, c, 3.2, 0, 0.1, 0.08),
        B(2.9, 0.34, 4.3, t, 3.2, 2.3, 0.1, 0.06),
        B(1.9, 1.75, 0.14, BLANCO, 3.2, 0, 2, 0.04),
        ...[0.35, 0.75, 1.15, 1.55].map(y => P(caja(1.7, 0.05, 0.06), '#c9c5da', 3.2, y, 2.08)),
        ...puerta(-0.5, 2.32, p),
        ...ventana(-2.15, 1.75, 2.32),
        ...ventana(1.15, 1.75, 2.32),
        ...ventana(-0.5, 4.15, 2.62, 0.8, 0.8),
        ...ventana(-3.22, 1.8, 0.2, 1.2, 1.1, '#ffd84f', [0, -Math.PI / 2, 0])
      ];
    }
  },
  chalet: {
    n: 'Casa alta',
    g: 'barrio',
    v: 5,
    r: 3.4,
    f: v => {
      const [c, t, p] = de(CASAS, v + 2);
      return [
        B(3.8, 5.2, 3.8, c, 0, 0, 0, 0.08),
        B(4, 0.3, 4, BLANCO, 0, 0, 0, 0.05),
        B(4, 0.24, 4, BLANCO, 0, 2.65, 0, 0.05),
        P(new THREE.CylinderGeometry(0, 3.1, 2.4, 4, 1).rotateY(Math.PI / 4), t, 0, 6.4, 0),
        P(cil(0.06, 0.06, 0.9, 6), METAL, 0, 7.8, 0),
        P(cono(0.16, 0.5, 4), '#ffd21f', 0.2, 8.1, 0, [0, 0, -Math.PI / 2]),
        ...puerta(0, 1.92, p),
        ...ventana(-1.2, 1.6, 1.92, 0.7, 0.9),
        ...ventana(1.2, 1.6, 1.92, 0.7, 0.9),
        ...ventana(-0.9, 4, 1.92, 0.9, 1),
        ...ventana(0.9, 4, 1.92, 0.9, 1),
        ...dos(s => ventana(s * 1.92, 4, 0, 1, 1, '#ffd84f', [0, (s * Math.PI) / 2, 0]))
      ];
    }
  },
  cerca: {
    n: 'Cerca',
    g: 'barrio',
    v: 3,
    r: 1.3,
    f: v => {
      const c = de([BLANCO, '#ffd21f', '#ff9cc8'], v);
      return [
        ...fila(6, 0.46, x => [
          B(0.28, 0.8, 0.12, c, x, 0, 0, 0.03),
          P(
            new THREE.CylinderGeometry(0, 0.2, 0.2, 4, 1).rotateY(Math.PI / 4),
            c,
            x,
            0.89,
            0,
            undefined,
            [1, 1, 0.45]
          )
        ]),
        ...[0.24, 0.56].map(y => P(rb(2.76, 0.11, 0.1, 0.03), c, 0, y, -0.08))
      ];
    }
  },
  buzon: {
    n: 'Buzón',
    g: 'barrio',
    v: 3,
    r: 0.5,
    f: v => [
      B(0.14, 0.95, 0.14, MADERA, 0, 0, 0, 0.03),
      B(0.44, 0.22, 0.74, de(AUTOS, v + 1), 0, 0.9, 0, 0.03),
      P(
        new THREE.CylinderGeometry(0.22, 0.22, 0.74, 16, 1, false, -Math.PI / 2, Math.PI).rotateX(
          Math.PI / 2
        ),
        de(AUTOS, v + 1),
        0,
        1.12,
        0,
        [0, 0, 0]
      ),
      P(cil(0.22, 0.22, 0.02, 16), BLANCO, 0, 1.12, 0.37, [Math.PI / 2, 0, 0]),
      B(0.05, 0.34, 0.05, '#ff4040', 0.26, 1.1, -0.1, 0.01),
      B(0.05, 0.15, 0.2, '#ff4040', 0.26, 1.36, -0.02, 0.01)
    ]
  },
  hidrante: {
    n: 'Hidrante',
    g: 'barrio',
    v: 2,
    r: 0.5,
    f: v => {
      const c = de(['#ff4a4a', '#ffd21f'], v);
      return [
        P(cil(0.26, 0.3, 0.12, 16), c, 0, 0.06, 0),
        P(cil(0.19, 0.21, 0.62, 16), c, 0, 0.4, 0),
        P(cil(0.27, 0.27, 0.09, 16), BLANCO, 0, 0.7, 0),
        P(esf(0.2, 14, 8), c, 0, 0.74, 0),
        P(cil(0.05, 0.05, 0.14, 8), BLANCO, 0, 0.97, 0),
        ...dos(s => P(cil(0.09, 0.09, 0.2, 10), BLANCO, s * 0.24, 0.46, 0, [0, 0, Math.PI / 2])),
        P(cil(0.12, 0.12, 0.16, 12), BLANCO, 0, 0.4, 0.22, [Math.PI / 2, 0, 0])
      ];
    }
  },
  farol: {
    n: 'Farol',
    g: 'barrio',
    v: 1,
    r: 0.6,
    f: () => [
      P(cil(0.2, 0.28, 0.3, 12), '#5a4d86', 0, 0.15, 0),
      P(cil(0.07, 0.09, 3.3, 10), '#5a4d86', 0, 1.8, 0),
      P(aro(0.4, 0.06, Math.PI / 2, 10, 8), '#5a4d86', 0.4, 3.4, 0, [0, 0, Math.PI / 2]),
      B(0.62, 0.16, 0.4, '#5a4d86', 0.72, 3.72, 0, 0.05),
      P(esf(0.2, 12, 8), '#fff2a0', 0.74, 3.7, 0, undefined, [1.2, 0.7, 0.9])
    ]
  },
  auto: {
    n: 'Auto',
    g: 'barrio',
    v: 5,
    r: 1.5,
    f: v => {
      const c = de(AUTOS, v);
      return [
        B(2.5, 0.5, 1.2, c, 0, 0.22, 0, 0.14),
        B(1.4, 0.5, 1.06, c, -0.12, 0.66, 0, 0.16),
        B(1.42, 0.34, 0.94, VIDRIO, -0.12, 0.72, 0, 0.06),
        ...dos(s => P(caja(1.16, 0.34, 0.03), VIDRIO, -0.12, 0.89, s * 0.53)),
        P(caja(0.09, 0.4, 1.1), c, -0.1, 0.88, 0),
        ...dos(s =>
          [-0.78, 0.78].flatMap(x => [
            P(cil(0.27, 0.27, 0.2, 16), NEGRO, x, 0.27, s * 0.56, [Math.PI / 2, 0, 0]),
            P(cil(0.13, 0.13, 0.22, 12), '#e6e3f2', x, 0.27, s * 0.56, [Math.PI / 2, 0, 0])
          ])
        ),
        ...dos(s => [
          P(esf(0.1, 10, 7), '#fff2a0', 1.22, 0.52, s * 0.38),
          B(0.08, 0.12, 0.22, '#ff4a4a', -1.24, 0.42, s * 0.38, 0.02)
        ]),
        B(0.12, 0.14, 1.16, '#e6e3f2', 1.24, 0.24, 0, 0.03),
        B(0.12, 0.14, 1.16, '#e6e3f2', -1.24, 0.24, 0, 0.03)
      ];
    }
  },
  parada: {
    n: 'Cartel de pare',
    g: 'barrio',
    v: 1,
    r: 0.5,
    f: () => [
      P(cil(0.05, 0.05, 1.8, 8), METAL, 0, 0.9, 0),
      P(cil(0.44, 0.44, 0.07, 8).rotateY(Math.PI / 8), BLANCO, 0, 1.95, 0, [Math.PI / 2, 0, 0]),
      P(cil(0.38, 0.38, 0.09, 8).rotateY(Math.PI / 8), '#ff3b3b', 0, 1.95, 0.005, [Math.PI / 2, 0, 0]),
      B(0.42, 0.11, 0.04, BLANCO, 0, 1.895, 0.05, 0.01)
    ]
  },
  parrilla: {
    n: 'Parrilla',
    g: 'barrio',
    v: 1,
    r: 0.6,
    f: () => [
      ...dos(s => [
        P(cil(0.035, 0.035, 0.8, 6), METAL, s * 0.28, 0.38, 0.16, [0.12, 0, s * -0.12]),
        P(cil(0.035, 0.035, 0.8, 6), METAL, s * 0.28, 0.38, -0.16, [-0.12, 0, s * -0.12])
      ]),
      P(new THREE.SphereGeometry(0.46, 18, 8, 0, TAU, Math.PI / 2, Math.PI / 2), '#ff4a4a', 0, 0.98, 0),
      P(cil(0.44, 0.44, 0.05, 18), NEGRO, 0, 0.97, 0),
      ...fila(3, 0.24, x =>
        P(new THREE.CapsuleGeometry(0.055, 0.24, 2, 8), '#c2512e', x, 1.03, 0, [Math.PI / 2, 0, 0])
      ),
      P(
        new THREE.SphereGeometry(0.46, 18, 8, 0, TAU, 0, Math.PI / 2),
        '#ff4a4a',
        0,
        1.1,
        -0.42,
        [-1.15, 0, 0]
      )
    ]
  },
  piletita: {
    n: 'Pelopincho',
    g: 'barrio',
    v: 2,
    r: 1.5,
    f: v => [
      P(cil(1.35, 1.35, 0.5, 24), de(['#4fa8f0', '#ff86bd'], v), 0, 0.25, 0),
      P(aro(1.32, 0.1, TAU, 28), BLANCO, 0, 0.5, 0, [Math.PI / 2, 0, 0]),
      P(cil(1.24, 1.24, 0.02, 24), '#7fe3ff', 0, 0.47, 0),
      P(aro(0.26, 0.1, TAU, 18), '#ffd21f', 0.4, 0.52, 0.3, [Math.PI / 2, 0, 0]),
      P(esf(0.2, 12, 8), '#ff5b6e', -0.5, 0.6, -0.3)
    ]
  },

  /* ---- adentro de casa ---- */
  sofa: {
    n: 'Sofá',
    g: 'casa',
    v: 4,
    r: 1.9,
    f: v => {
      const [c, k] = de(
        [
          ['#ff8a3d', '#ffb169'],
          ['#4fa8f0', '#86c8ff'],
          ['#8a5be0', '#b28cf2'],
          ['#ff6fae', '#ffa3cd']
        ],
        v
      );
      return [
        B(3.4, 0.42, 1.3, c, 0, 0.08, 0, 0.1),
        B(3.4, 1.05, 0.42, c, 0, 0.1, -0.5, 0.16),
        ...dos(s => B(0.46, 0.78, 1.36, c, s * 1.56, 0.08, 0.02, 0.18)),
        ...dos(s => [
          B(1.28, 0.24, 0.92, k, s * 0.66, 0.46, 0.12, 0.1),
          B(1.24, 0.56, 0.24, k, s * 0.66, 0.58, -0.26, 0.1)
        ]),
        ...dos(s => dos(q => P(cil(0.07, 0.05, 0.12, 8), MADERA, s * 1.5, 0.06, q * 0.5)))
      ];
    }
  },
  tele: {
    n: 'Televisor',
    g: 'casa',
    v: 2,
    r: 1,
    f: v => [
      B(1.7, 0.3, 0.9, MADERA, 0, 0.28, 0, 0.05),
      ...dos(s => dos(q => P(cil(0.06, 0.04, 0.32, 8), '#7a4526', s * 0.7, 0.15, q * 0.32))),
      B(1.5, 1.15, 0.8, de(['#b48ae8', '#ff9a4d'], v), 0, 0.58, 0, 0.12),
      B(1.02, 0.86, 0.1, NEGRO, -0.16, 0.72, 0.38, 0.08),
      B(0.92, 0.76, 0.1, '#8fe8ff', -0.16, 0.77, 0.4, 0.1),
      P(cil(0.09, 0.09, 0.08, 12), '#ffd21f', 0.56, 1.42, 0.4, [Math.PI / 2, 0, 0]),
      P(cil(0.09, 0.09, 0.08, 12), '#ffd21f', 0.56, 1.16, 0.4, [Math.PI / 2, 0, 0]),
      ...[0.9, 0.98, 1.06].map(y => P(caja(0.2, 0.03, 0.04), NEGRO, 0.56, y - 0.06, 0.41)),
      P(esf(0.14, 12, 6), NEGRO, 0, 1.74, 0, undefined, [1, 0.6, 1]),
      ...dos(s => [
        P(cil(0.018, 0.018, 0.9, 6), METAL, s * 0.28, 2.1, 0, [0, 0, s * -0.6]),
        P(esf(0.05, 8, 6), '#ff4a4a', s * 0.53, 2.47, 0)
      ])
    ]
  },
  lampara: {
    n: 'Lámpara',
    g: 'casa',
    v: 3,
    r: 0.6,
    f: v => [
      P(cil(0.32, 0.36, 0.1, 18), MADERA, 0, 0.05, 0),
      P(cil(0.045, 0.045, 1.9, 8), '#ffd21f', 0, 1, 0),
      P(
        new THREE.CylinderGeometry(0.3, 0.55, 0.62, 20, 1),
        de(['#ff86bd', '#7fdcc0', '#ffe08a'], v),
        0,
        2.1,
        0
      ),
      P(aro(0.55, 0.03, TAU, 22, 6), BLANCO, 0, 1.8, 0, [Math.PI / 2, 0, 0]),
      P(aro(0.3, 0.025, TAU, 18, 6), BLANCO, 0, 2.41, 0, [Math.PI / 2, 0, 0])
    ]
  },
  mesita: {
    n: 'Mesa ratona',
    g: 'casa',
    v: 2,
    r: 1,
    f: v => {
      const c = de([MADERA, '#8a5be0'], v);
      return [
        B(1.8, 0.16, 1, c, 0, 0.44, 0, 0.06),
        ...dos(s => dos(q => B(0.14, 0.44, 0.14, c, s * 0.74, 0, q * 0.36, 0.03))),
        B(1.5, 0.1, 0.7, c, 0, 0.16, 0, 0.04),
        P(cil(0.1, 0.08, 0.2, 12), BLANCO, 0.5, 0.7, 0.1),
        ...rosca(0.13, 0.06, '#ff86bd').map(p => ({
          ...p,
          g: p.g.clone().rotateX(-Math.PI / 2),
          p: [p.p![0] - 0.3, 0.66 + p.p![2], -p.p![1] - 0.05] as T3
        })),
        B(0.44, 0.07, 0.32, '#4fa8f0', -0.35, 0.6, 0.3, 0.02)
      ];
    }
  },
  biblioteca: {
    n: 'Biblioteca',
    g: 'casa',
    v: 1,
    r: 1,
    f: () => [
      B(1.9, 2.5, 0.5, '#8f5630', 0, 0, 0, 0.05),
      ...[0.22, 0.96, 1.7].flatMap((y, k) => [
        P(caja(1.66, 0.6, 0.3), '#5b3520', 0, y + 0.3, 0.13),
        ...fila(7, 0.22, (x, i) =>
          i === (k * 3 + 2) % 7
            ? []
            : B(
                0.17,
                0.4 + ((i * 7 + k * 3) % 4) * 0.05,
                0.26,
                de(['#ff5b6e', '#4fa8f0', '#ffd21f', '#5fc95a', '#a47bea', '#ffffff'], i * 2 + k),
                x,
                y + 0.02,
                0.18,
                0.02
              )
        )
      ])
    ]
  },
  pared: {
    n: 'Pared con ventana',
    g: 'casa',
    v: 3,
    r: 2.6,
    f: v => {
      const c = de(['#ff9cc8', '#a9d8ff', '#c9b0f5'], v);
      return [
        B(5, 3.4, 0.34, c, 0, 0, 0, 0.04),
        B(5.1, 0.34, 0.46, BLANCO, 0, 0, 0.02, 0.04),
        B(5.1, 0.2, 0.46, BLANCO, 0, 3.3, 0.02, 0.04),
        ...ventana(-1.2, 1.95, 0.2, 1.4, 1.3),
        B(1.15, 0.95, 0.1, '#ffd21f', 1.35, 1.55, 0.2, 0.04),
        B(0.95, 0.75, 0.1, '#8fe0ff', 1.35, 1.65, 0.23, 0.02),
        P(cil(0.02, 0.02, 0.5, 6), BLANCO, 1.35, 1.98, 0.3),
        P(cono(0.15, 0.3, 3), '#ff4a4a', 1.49, 2.13, 0.3, [0, 0, -Math.PI / 2]),
        B(0.95, 0.22, 0.06, '#5fc95a', 1.35, 1.65, 0.27, 0.02)
      ];
    }
  },
  relojpie: {
    n: 'Reloj de pie',
    g: 'casa',
    v: 1,
    r: 0.6,
    f: () => [
      B(0.95, 0.3, 0.6, MADERA, 0, 0, 0, 0.04),
      B(0.7, 1.7, 0.46, MADERA, 0, 0.3, 0, 0.04),
      B(0.95, 0.85, 0.56, MADERA, 0, 1.9, 0, 0.05),
      P(cil(0.34, 0.34, 0.06, 24), BLANCO, 0, 2.33, 0.29, [Math.PI / 2, 0, 0]),
      B(0.05, 0.24, 0.04, NEGRO, 0, 2.33, 0.33, 0.01),
      B(0.17, 0.05, 0.04, NEGRO, 0.07, 2.31, 0.33, 0.01),
      techo(1.1, 0.45, 0.6, MADERA, 0, 2.75, 0),
      B(0.4, 1.25, 0.06, '#5b3520', 0, 0.5, 0.22, 0.02),
      P(cil(0.12, 0.12, 0.04, 14), '#ffd21f', 0.04, 0.8, 0.27, [Math.PI / 2, 0, 0]),
      P(caja(0.03, 0.8, 0.02), '#ffd21f', 0.02, 1.2, 0.27)
    ]
  },
  planta: {
    n: 'Planta en maceta',
    g: 'casa',
    v: 3,
    r: 0.5,
    f: v => [
      P(cil(0.34, 0.24, 0.5, 16), de(['#ff8a3d', '#8a5be0', '#4fa8f0'], v), 0, 0.25, 0),
      P(aro(0.33, 0.06, TAU, 18), de(['#ffb169', '#b28cf2', '#86c8ff'], v), 0, 0.5, 0, [Math.PI / 2, 0, 0]),
      ...vuelta(7, (a, i) =>
        P(
          esf(1, 8, 6),
          i % 2 ? '#4db04a' : '#7ccf4a',
          Math.cos(a) * 0.24,
          0.95 + (i % 3) * 0.12,
          Math.sin(a) * 0.24,
          [Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7],
          [0.12, 0.46, 0.06]
        )
      )
    ]
  },

  /* ---- escuela ---- */
  escuela: {
    n: 'Escuela',
    g: 'escuela',
    v: 2,
    r: 6,
    f: v => {
      const c = de(['#ffb45c', '#ff9cc8'], v);
      return [
        B(10, 3.4, 4, c, 0, 0, 0, 0.08),
        B(10.2, 0.3, 4.2, BLANCO, 0, 0, 0, 0.05),
        B(10.4, 0.4, 4.4, '#d1563f', 0, 3.35, 0, 0.06),
        B(2.8, 4.8, 4.5, c, 0, 0, 0.1, 0.08),
        techo(3.6, 1.4, 5, '#d1563f', 0, 4.7, 0.1),
        P(cil(0.55, 0.55, 0.12, 26), BLANCO, 0, 4, 2.38, [Math.PI / 2, 0, 0]),
        B(0.07, 0.36, 0.06, NEGRO, 0, 4, 2.46, 0.01),
        B(0.26, 0.07, 0.06, NEGRO, 0.1, 3.97, 2.46, 0.01),
        B(1.8, 2.2, 0.2, BLANCO, 0, 0, 2.32, 0.04),
        ...dos(s => B(0.78, 2, 0.2, '#4fa8f0', s * 0.42, 0, 2.38, 0.03)),
        ...[-4, -2.4, 2.4, 4].flatMap(x => ventana(x, 1.9, 2, 1, 1.3, BLANCO)),
        P(cil(0.05, 0.05, 2.4, 8), METAL, 0, 7.2, 0.1),
        B(1.1, 0.6, 0.06, '#5fc95a', 0.6, 7.7, 0.1, 0.02),
        P(esf(0.1, 8, 6), '#ffd21f', 0, 8.45, 0.1)
      ];
    }
  },
  locker: {
    n: 'Armarios',
    g: 'escuela',
    v: 3,
    r: 1.3,
    f: v => {
      const c = de(['#4fa8f0', '#ff7fb6', '#5fc95a'], v);
      return [
        B(2.4, 2.1, 0.7, c, 0, 0, 0, 0.04),
        ...fila(4, 0.58, (x, i) => [
          B(
            0.5,
            1.84,
            0.08,
            i % 2 ? c : new THREE.Color(c).lerp(new THREE.Color('#fff'), 0.22),
            x,
            0.12,
            0.34,
            0.03
          ),
          ...[1.55, 1.65, 1.75].map(y => P(caja(0.28, 0.035, 0.03), NEGRO, x, y, 0.39)),
          B(0.07, 0.2, 0.07, '#ffd21f', x + 0.16, 0.9, 0.38, 0.02)
        ])
      ];
    }
  },
  pizarron: {
    n: 'Pizarrón',
    g: 'escuela',
    v: 1,
    r: 1.8,
    f: () => [
      B(3.4, 2, 0.16, MADERA, 0, 0.9, 0, 0.05),
      B(3.1, 1.7, 0.12, '#2f8f5b', 0, 1.05, 0.05, 0.03),
      ...dos(s => B(0.16, 2.9, 0.16, MADERA, s * 1.4, 0, -0.08, 0.03)),
      B(2, 0.1, 0.24, MADERA, 0, 0.86, 0.14, 0.03),
      B(0.24, 0.07, 0.07, BLANCO, 0.4, 0.96, 0.2, 0.02),
      P(aro(0.26, 0.025, TAU, 20, 5), BLANCO, -0.9, 1.95, 0.12),
      P(cil(0.02, 0.02, 0.7, 5), BLANCO, 0.1, 2.05, 0.12),
      P(cono(0.14, 0.3, 3), BLANCO, 0.24, 2.3, 0.12, [0, 0, -Math.PI / 2], [1, 1, 0.1]),
      ...fila(5, 0.22, x => P(caja(0.12, 0.035, 0.02), BLANCO, x - 0.4, 1.62, 0.12)),
      ...[1.95, 1.6].map(y => P(caja(0.6, 0.035, 0.02), '#ffd21f', 1, y, 0.12))
    ]
  },
  pupitre: {
    n: 'Pupitre',
    g: 'escuela',
    v: 2,
    r: 0.8,
    f: v => [
      B(1.2, 0.12, 0.8, '#ffb45c', 0, 0.72, 0, 0.04),
      B(1.1, 0.2, 0.7, METAL, 0, 0.54, 0, 0.03),
      ...dos(s => [
        P(cil(0.04, 0.04, 0.6, 6), METAL, s * 0.5, 0.3, 0.3),
        P(cil(0.04, 0.04, 0.6, 6), METAL, s * 0.5, 0.3, -0.3)
      ]),
      B(0.4, 0.06, 0.3, de(['#ff5b6e', '#4fa8f0'], v), -0.2, 0.84, 0.05, 0.02),
      P(esf(0.1, 10, 7), '#ff4a4a', 0.36, 0.92, -0.15)
    ]
  },
  colectivo: {
    n: 'Colectivo escolar',
    g: 'escuela',
    v: 1,
    r: 2.4,
    f: () => [
      B(4.4, 1.35, 1.6, '#ffb21f', -0.2, 0.34, 0, 0.16),
      B(0.8, 0.85, 1.5, '#ffb21f', 2.1, 0.34, 0, 0.14),
      B(4.2, 0.1, 1.62, NEGRO, -0.2, 0.78, 0, 0.02),
      ...dos(s => fila(5, 0.74, x => B(0.56, 0.5, 0.06, VIDRIO, x - 0.3, 1.02, s * 0.8, 0.03))),
      B(0.06, 0.55, 1.3, VIDRIO, 2.02, 1, 0, 0.03),
      ...dos(s =>
        [-1.6, 1.5].flatMap(x => [
          P(cil(0.36, 0.36, 0.24, 18), NEGRO, x, 0.36, s * 0.72, [Math.PI / 2, 0, 0]),
          P(cil(0.17, 0.17, 0.26, 12), '#e6e3f2', x, 0.36, s * 0.72, [Math.PI / 2, 0, 0])
        ])
      ),
      ...dos(s => [
        P(esf(0.13, 10, 7), '#fff2a0', 2.48, 0.82, s * 0.5),
        P(esf(0.1, 10, 7), '#ff4a4a', 1.7, 1.78, s * 0.55)
      ]),
      B(0.14, 0.2, 1.6, NEGRO, 2.5, 0.34, 0, 0.04)
    ]
  },
  tobogan: {
    n: 'Tobogán',
    g: 'escuela',
    v: 2,
    r: 1.6,
    f: v => {
      const c = de(['#ff5b6e', '#4fa8f0'], v);
      return [
        ...dos(s => [
          P(cil(0.06, 0.06, 2.3, 8), '#ffd21f', s * 0.4, 1.1, -1.1, [0.1, 0, 0]),
          P(cil(0.06, 0.06, 1.8, 8), '#ffd21f', s * 0.4, 0.85, -0.4)
        ]),
        ...[0.4, 0.8, 1.2, 1.55].map((y, i) =>
          P(rb(0.8, 0.08, 0.12, 0.03), '#ffd21f', 0, y, -1.18 + i * 0.04)
        ),
        B(0.9, 0.1, 0.8, c, 0, 1.68, -0.7, 0.03),
        P(rb(0.84, 0.1, 2.6, 0.03), c, 0, 0.95, 0.8, [0.6, 0, 0]),
        ...dos(s => P(rb(0.08, 0.24, 2.7, 0.03), BLANCO, s * 0.44, 1.02, 0.82, [0.6, 0, 0])),
        B(0.84, 0.1, 0.6, c, 0, 0.16, 2, 0.03)
      ];
    }
  },
  hamaca: {
    n: 'Hamacas',
    g: 'escuela',
    v: 1,
    r: 1.7,
    f: () => [
      P(cil(0.07, 0.07, 3.2, 8), '#ff5b6e', 0, 2.3, 0, [0, 0, Math.PI / 2]),
      ...dos(s =>
        dos(q => P(cil(0.07, 0.07, 2.45, 8), '#ff5b6e', s * 1.55, 1.15, q * 0.42, [q * -0.36, 0, 0]))
      ),
      ...dos(s => [
        B(0.6, 0.08, 0.26, '#ffd21f', s * 0.7, 0.6, s * 0.18, 0.02),
        ...dos(q => P(cil(0.02, 0.02, 1.7, 5), METAL, s * 0.7 + q * 0.26, 1.46, s * 0.09, [s * -0.1, 0, 0]))
      ])
    ]
  },
  campana: {
    n: 'Campana',
    g: 'escuela',
    v: 1,
    r: 0.8,
    f: () => [
      ...dos(s => B(0.18, 2.1, 0.3, MADERA, s * 0.62, 0, 0, 0.04)),
      B(1.6, 0.2, 0.36, MADERA, 0, 2.05, 0, 0.05),
      P(
        new THREE.LatheGeometry(
          [
            [0, 0.7],
            [0.16, 0.68],
            [0.26, 0.5],
            [0.3, 0.2],
            [0.42, 0],
            [0.38, 0]
          ].map(([x, y]) => new THREE.Vector2(x, y)),
          20
        ),
        '#ffd21f',
        0,
        1.25,
        0
      ),
      P(esf(0.1, 10, 7), '#c98a14', 0, 1.24, 0)
    ]
  },
  globoterraqueo: {
    n: 'Globo terráqueo',
    g: 'escuela',
    v: 1,
    r: 0.8,
    f: () => [
      P(cil(0.4, 0.46, 0.14, 20), MADERA, 0, 0.07, 0),
      P(cil(0.06, 0.06, 0.3, 8), '#ffd21f', 0, 0.28, 0),
      P(aro(0.7, 0.05, Math.PI * 1.1, 24, 8), '#ffd21f', 0, 1.1, 0, [0, 0, -1.4]),
      P(esf(0.6, 22, 16), '#4fb8f5', 0, 1.1, 0),
      ...[
        [0.4, 0.3, 0.32, 0.28],
        [-0.35, 0.1, 0.42, 0.3],
        [0.05, -0.35, 0.48, 0.24],
        [-0.2, 0.45, -0.25, 0.3],
        [0.3, -0.1, -0.45, 0.28]
      ].map(([x, y, z, r]) => P(esf(r, 10, 7), '#6fd05a', x * 0.92, 1.1 + y * 0.92, z * 0.92))
    ]
  },

  /* ---- usina ---- */
  torre: {
    n: 'Torre de la usina',
    g: 'usina',
    v: 3,
    r: 3.4,
    f: v => {
      const c = de(['#d9d4ea', '#ffe08a', '#bfe8d2'], v);
      const l = [
        [2.9, 0],
        [2.5, 1.4],
        [2.1, 3.2],
        [1.95, 4.8],
        [2.05, 6.2],
        [2.25, 7]
      ];
      const a = [
        [2.25, 7],
        [2.05, 7],
        [1.85, 6.2],
        [1.7, 5.4],
        [0, 5.2]
      ];
      return [
        P(
          new THREE.LatheGeometry(
            l.map(([x, y]) => new THREE.Vector2(x, y)),
            32
          ),
          c
        ),
        P(
          new THREE.LatheGeometry(
            a.map(([x, y]) => new THREE.Vector2(x, y)),
            32
          ),
          '#8d84ad'
        ),
        P(aro(2.16, 0.13, TAU, 36, 8), BLANCO, 0, 7, 0, [Math.PI / 2, 0, 0]),
        P(aro(2, 0.1, TAU, 36, 6), '#ff7fb6', 0, 5.2, 0, [Math.PI / 2, 0, 0]),
        P(aro(2.03, 0.1, TAU, 36, 6), '#ff7fb6', 0, 4.2, 0, [Math.PI / 2, 0, 0]),
        ...vuelta(10, a =>
          B(0.5, 0.7, 0.2, '#6d638f', Math.cos(a) * 2.76, 0, Math.sin(a) * 2.76, 0.04, [
            0,
            -a + Math.PI / 2,
            0
          ])
        )
      ];
    }
  },
  vapor: {
    n: 'Vapor',
    g: 'usina',
    v: 2,
    r: 1.5,
    anima: 'vapor',
    f: v => {
      const c = de([BLANCO, '#b6f27a'], v);
      return [
        P(esf(0.9, 14, 10), c),
        P(esf(0.62, 12, 8), c, 0.8, -0.1, 0.2),
        P(esf(0.66, 12, 8), c, -0.75, 0.05, -0.1),
        P(esf(0.5, 12, 8), c, 0.1, 0.5, 0.4)
      ];
    }
  },
  usina: {
    n: 'Edificio de la usina',
    g: 'usina',
    v: 1,
    r: 4.4,
    f: () => [
      B(6, 3, 4, '#a9d8c0', 0, 0, 0, 0.08),
      B(6.2, 0.3, 4.2, BLANCO, 0, 0, 0, 0.05),
      B(6.3, 0.3, 4.3, '#6d638f', 0, 3, 0, 0.05),
      P(cil(0.4, 0.5, 4.4, 16), '#ff7fb6', -2, 4.6, -0.6),
      P(cil(0.42, 0.42, 0.5, 16), BLANCO, -2, 6, -0.6),
      P(cil(0.4, 0.5, 3.4, 16), '#ff7fb6', -0.8, 4.2, -0.6),
      P(cil(0.42, 0.42, 0.5, 16), BLANCO, -0.8, 5.2, -0.6),
      P(new THREE.SphereGeometry(1.2, 22, 10, 0, TAU, 0, Math.PI / 2), '#ffd21f', 1.6, 3.3, 0),
      ...fila(4, 1.35, x => ventana(x, 1.9, 2, 0.8, 0.8, '#b6f27a')),
      B(1.1, 1.3, 0.1, '#6d638f', 0, 0, 2, 0.03)
    ]
  },
  barril: {
    n: 'Barril verde',
    g: 'usina',
    v: 3,
    r: 0.55,
    f: v => {
      const c = de(['#ffd21f', '#8a5be0', '#4fa8f0'], v);
      return [
        P(cil(0.42, 0.42, 1.05, 20), c, 0, 0.53, 0),
        ...[0.12, 0.53, 0.95].map(y => P(aro(0.42, 0.05, TAU, 22, 6), NEGRO, 0, y, 0, [Math.PI / 2, 0, 0])),
        P(cil(0.36, 0.36, 0.06, 20), '#8dff3a', 0, 1.05, 0),
        P(esf(0.14, 10, 7), '#8dff3a', 0.12, 1.08, 0.05),
        P(esf(0.1, 10, 7), '#c8ff7a', -0.14, 1.08, -0.06),
        P(cil(0.2, 0.2, 0.03, 3), NEGRO, 0, 0.74, 0.42, [Math.PI / 2, 0, 0])
      ];
    }
  },
  cano: {
    n: 'Caño',
    g: 'usina',
    v: 3,
    r: 1.2,
    f: v => {
      const c = de(['#5fc95a', '#ff7fb6', '#4fa8f0'], v);
      return [
        P(cil(0.32, 0.32, 1.3, 18), c, -0.7, 0.65, 0),
        P(aro(0.32, 0.32, Math.PI, 20, 14), c, 0, 1.3, 0, undefined, [2.19, 1.6, 1]),
        P(cil(0.32, 0.32, 1.3, 18), c, 0.7, 0.65, 0),
        ...dos(s => [
          P(cil(0.42, 0.42, 0.2, 18), c, s * 0.7, 0.1, 0),
          P(cil(0.4, 0.4, 0.16, 18), c, s * 0.7, 1.2, 0)
        ]),
        P(aro(0.26, 0.06, TAU, 18), '#ff4a4a', 0, 1.62, 0.42),
        P(cil(0.05, 0.05, 0.3, 8), METAL, 0, 1.62, 0.3, [Math.PI / 2, 0, 0])
      ];
    }
  },
  consola: {
    n: 'Tablero de control',
    g: 'usina',
    v: 1,
    r: 1.3,
    f: () => [
      B(2.4, 0.9, 0.9, '#7f8bb8', 0, 0, 0, 0.06),
      P(rb(2.4, 0.12, 1, 0.04), '#c9cfe6', 0, 0.98, 0.02, [0.35, 0, 0]),
      B(2.4, 1.1, 0.3, '#7f8bb8', 0, 0.9, -0.4, 0.05),
      ...fila(3, 0.72, (x, i) =>
        B(0.58, 0.5, 0.08, de(['#8dff3a', '#ffd21f', '#8fe8ff'], i), x, 1.24, -0.24, 0.04)
      ),
      ...fila(7, 0.3, (x, i) =>
        P(
          cil(0.07, 0.07, 0.1, 10),
          de(['#ff4a4a', '#ffd21f', '#5fc95a', '#ffffff'], i),
          x,
          1.05,
          0.1 + (i % 2) * 0.18,
          [0.35, 0, 0]
        )
      ),
      P(cil(0.03, 0.03, 0.34, 6), METAL, 0.95, 1.1, 0.3, [0.7, 0, 0]),
      P(esf(0.09, 10, 7), '#ff4a4a', 0.95, 1.23, 0.42)
    ]
  },
  tanque: {
    n: 'Tanque',
    g: 'usina',
    v: 3,
    r: 1.8,
    f: v => {
      const c = de(['#ff9a4d', '#8ecbf7', '#c3a4f0'], v);
      return [
        ...vuelta(4, a =>
          P(cil(0.1, 0.1, 1.4, 8), METAL, Math.cos(a + 0.78) * 1.1, 0.7, Math.sin(a + 0.78) * 1.1)
        ),
        P(cil(1.35, 1.35, 2, 26), c, 0, 2.2, 0),
        P(
          new THREE.SphereGeometry(1.35, 26, 8, 0, TAU, 0, Math.PI / 2),
          c,
          0,
          3.2,
          0,
          undefined,
          [1, 0.5, 1]
        ),
        P(cil(1.37, 1.37, 0.5, 26), BLANCO, 0, 2.3, 0),
        P(aro(1.36, 0.07, TAU, 28, 6), '#6d638f', 0, 1.25, 0, [Math.PI / 2, 0, 0]),
        P(cil(0.2, 0.2, 0.4, 12), '#6d638f', 0, 4, 0)
      ];
    }
  },

  /* ---- rosquillería ---- */
  rosca: {
    n: 'Rosca gigante',
    g: 'rosquillas',
    v: 5,
    r: 2,
    f: v => rosca(1.25, 0.6, de(BANO, v)).map(p => ({ ...p, p: [p.p![0], p.p![1] + 1.82, p.p![2]] as T3 }))
  },
  rosquita: {
    n: 'Rosquilla',
    g: 'rosquillas',
    v: 5,
    r: 0.7,
    f: v =>
      rosca(0.38, 0.2, de(BANO, v)).map(p => ({
        ...p,
        g: p.g.clone().rotateX(-Math.PI / 2),
        p: [p.p![0], 0.2 + p.p![2], -p.p![1]] as T3,
        r: p.r && ([0, p.r[2], 0] as T3)
      }))
  },
  local: {
    n: 'Rosquillería',
    g: 'rosquillas',
    v: 2,
    r: 4.6,
    f: v => {
      const c = de(['#8fe0c4', '#c3a4f0'], v);
      const t = '#ff7fb6';
      return [
        B(6.4, 3.2, 4.2, c, 0, 0, 0, 0.08),
        B(6.6, 0.3, 4.4, BLANCO, 0, 0, 0, 0.05),
        B(6.7, 0.4, 4.5, t, 0, 3.1, 0, 0.06),
        B(3.6, 1.6, 0.16, BLANCO, -1.1, 0.95, 2.08, 0.05),
        B(3.3, 1.35, 0.12, VIDRIO, -1.1, 1.08, 2.14, 0.03),
        ...puerta(2.1, 2.12, '#ff7fb6'),
        ...fila(9, 0.75, (x, i) =>
          P(
            new THREE.CylinderGeometry(0.375, 0.375, 1.1, 12, 1, false, 0, Math.PI)
              .rotateZ(Math.PI / 2)
              .rotateY(Math.PI / 2),
            i % 2 ? BLANCO : t,
            x,
            2.7,
            2.3,
            [0.45, 0, 0],
            [1, 0.55, 1]
          )
        ),
        ...fila(3, 0.9, (x, i) =>
          rosca(0.24, 0.13, de(BANO, i)).map(p => ({
            ...p,
            p: [p.p![0] + x - 1.1, p.p![1] + 1.5, p.p![2] * 0.6 + 2.22] as T3
          }))
        ),
        B(0.4, 1, 0.4, BLANCO, 0, 3.4, 0, 0.04),
        ...rosca(1.3, 0.62, '#ff86bd').map(p => ({ ...p, p: [p.p![0], p.p![1] + 5.9, p.p![2]] as T3 }))
      ];
    }
  },
  vaso: {
    n: 'Vaso de café',
    g: 'rosquillas',
    v: 2,
    r: 0.8,
    f: v => [
      P(new THREE.CylinderGeometry(0.62, 0.46, 1.5, 24), BLANCO, 0, 0.75, 0),
      P(
        new THREE.CylinderGeometry(0.6, 0.53, 0.6, 24),
        de(['#ff7fb6', '#8a5be0'], v),
        0,
        0.8,
        0,
        undefined,
        [1.02, 1, 1.02]
      ),
      P(cil(0.68, 0.68, 0.14, 24), '#7a4526', 0, 1.56, 0),
      P(cil(0.56, 0.6, 0.14, 24), '#7a4526', 0, 1.68, 0),
      P(esf(0.07, 8, 6), NEGRO, 0.3, 1.75, 0.2, undefined, [1, 0.3, 1])
    ]
  },
  cajita: {
    n: 'Caja de rosquillas',
    g: 'rosquillas',
    v: 1,
    r: 1.1,
    f: () => [
      B(1.9, 0.5, 1.3, '#ff9cc8', 0, 0, 0, 0.04),
      P(caja(1.76, 0.04, 1.16), '#fff3d6', 0, 0.49, 0),
      P(rb(1.9, 0.1, 1.3, 0.03), '#ff9cc8', 0, 1.06, -0.86, [-1.2, 0, 0]),
      ...[0, 1, 2, 3, 4, 5].flatMap(i =>
        rosca(0.2, 0.1, de(BANO, i)).map(p => ({
          ...p,
          g: p.g.clone().rotateX(-Math.PI / 2),
          p: [p.p![0] + ((i % 3) - 1) * 0.58, 0.56 + p.p![2], -p.p![1] + (i < 3 ? -0.28 : 0.28)] as T3,
          r: p.r && ([0, p.r[2], 0] as T3)
        }))
      )
    ]
  },
  taburete: {
    n: 'Taburete',
    g: 'rosquillas',
    v: 3,
    r: 0.5,
    f: v => [
      P(cil(0.3, 0.34, 0.08, 18), METAL, 0, 0.04, 0),
      P(cil(0.06, 0.06, 0.8, 8), METAL, 0, 0.45, 0),
      P(cil(0.36, 0.36, 0.2, 20), de(['#ff5b6e', '#ff86bd', '#7fdcc0'], v), 0, 0.94, 0),
      P(aro(0.36, 0.04, TAU, 22, 6), BLANCO, 0, 0.86, 0, [Math.PI / 2, 0, 0])
    ]
  },

  /* ---- naturaleza ---- */
  arbol: {
    n: 'Árbol',
    g: 'naturaleza',
    v: 4,
    r: 1.3,
    f: v => {
      const [a, b] = de(
        [
          ['#5fc046', '#86dc5c'],
          ['#ff9cc8', '#ffc4e0'],
          ['#ffb02e', '#ffd05a'],
          ['#3fae8a', '#74d8b4']
        ],
        v
      );
      return [
        P(cil(0.17, 0.25, 1.4, 10), '#9a5c34', 0, 0.7, 0),
        P(esf(0.85, 14, 10), a, 0, 2, 0),
        P(esf(0.62, 12, 9), a, 0.68, 1.75, 0.1),
        P(esf(0.62, 12, 9), a, -0.66, 1.8, -0.1),
        P(esf(0.6, 12, 9), b, 0.1, 2.6, 0.05),
        P(esf(0.45, 12, 8), b, -0.35, 2.15, 0.55)
      ];
    }
  },
  pino: {
    n: 'Pino',
    g: 'naturaleza',
    v: 2,
    r: 1.1,
    f: v => {
      const c = de(['#3fa35a', '#5b8fe0'], v);
      return [
        P(cil(0.15, 0.19, 0.6, 8), '#9a5c34', 0, 0.3, 0),
        P(cono(1, 1.3, 12), c, 0, 1.15, 0),
        P(cono(0.8, 1.15, 12), c, 0, 1.85, 0),
        P(cono(0.56, 1, 12), c, 0, 2.5, 0)
      ];
    }
  },
  arbusto: {
    n: 'Arbusto',
    g: 'naturaleza',
    v: 3,
    r: 0.9,
    f: v => {
      const c = de(['#5fc046', '#3fae8a', '#ff9cc8'], v);
      return [
        P(esf(0.5, 12, 8), c, 0, 0.36, 0),
        P(esf(0.38, 12, 8), c, 0.5, 0.27, 0.05),
        P(esf(0.4, 12, 8), c, -0.48, 0.28, 0),
        ...[
          [0.1, 0.7, 0.3],
          [-0.4, 0.5, 0.28],
          [0.5, 0.45, 0.3],
          [-0.05, 0.4, 0.48]
        ].map(([x, y, z]) => P(esf(0.07, 7, 5), de(['#ff5b6e', '#ffffff', '#ffd21f'], v), x, y, z))
      ];
    }
  },
  ligustro: {
    n: 'Cerco verde',
    g: 'naturaleza',
    v: 1,
    r: 1.3,
    f: () => [
      B(2.6, 0.8, 0.7, '#57b840', 0, 0, 0, 0.14),
      ...fila(4, 0.62, (x, i) => B(0.5, 0.18, 0.5, '#7fd455', x, 0.72 + (i % 2) * 0.03, 0, 0.07))
    ]
  },
  flores: {
    n: 'Flores',
    g: 'naturaleza',
    v: 3,
    r: 0.6,
    f: v =>
      [
        [-0.3, 0.1],
        [0.25, 0.2],
        [0, -0.25],
        [0.4, -0.2],
        [-0.4, -0.3]
      ].flatMap(([x, z], i) => {
        const h = 0.34 + ((i * 7) % 3) * 0.08;
        const c = de(
          [
            ['#ff5b6e', '#ffd21f'],
            ['#a47bea', '#ffffff'],
            ['#ff86bd', '#4fa8f0']
          ][v % 3],
          i
        );
        return [
          P(cil(0.025, 0.025, h, 5), '#4db04a', x, h / 2, z),
          ...vuelta(5, a =>
            P(esf(0.075, 7, 5), c, x + Math.cos(a) * 0.085, h + 0.02, z + Math.sin(a) * 0.085)
          ),
          P(esf(0.06, 7, 5), c === '#ffd21f' ? '#ff8a3d' : '#ffd21f', x, h + 0.05, z)
        ];
      })
  },
  roca: {
    n: 'Rocas',
    g: 'naturaleza',
    v: 2,
    r: 0.8,
    f: v => {
      const c = de(['#b9b4cc', '#d9a27a'], v);
      return [
        P(new THREE.DodecahedronGeometry(0.5, 0), c, 0, 0.3, 0, [0.3, 0.5, 0]),
        P(new THREE.DodecahedronGeometry(0.3, 0), c, 0.55, 0.18, 0.15, [0.8, 0.2, 0.4]),
        P(new THREE.DodecahedronGeometry(0.24, 0), c, -0.4, 0.14, 0.35, [0.1, 1, 0.3])
      ];
    }
  },
  nube: {
    n: 'Nube',
    g: 'naturaleza',
    v: 2,
    r: 3,
    anima: 'flota',
    f: v => {
      const c = de([BLANCO, '#ffe3f1'], v);
      return [
        P(esf(1.3, 18, 12), c, 0, 0.3, 0),
        P(esf(1, 16, 10), c, 1.3, 0, 0.1),
        P(esf(1.05, 16, 10), c, -1.35, 0, 0),
        P(esf(0.7, 14, 9), c, 2.2, -0.25, 0),
        P(esf(0.7, 14, 9), c, -2.25, -0.25, 0.1),
        P(esf(0.8, 14, 9), c, 0.5, 0.9, 0)
      ];
    }
  },
  sol: {
    n: 'Sol',
    g: 'naturaleza',
    v: 1,
    r: 2.4,
    anima: 'gira',
    f: () => [
      P(esf(1.3, 22, 14), '#ffd21f'),
      ...vuelta(10, a =>
        P(cono(0.32, 0.8, 4), '#ffa51f', Math.cos(a) * 1.85, Math.sin(a) * 1.85, 0, [0, 0, a - Math.PI / 2])
      )
    ]
  },

  /* ---- juguetes: combinan con cualquier cancha ---- */
  cubo: {
    n: 'Cubo',
    g: 'juguetes',
    v: 6,
    r: 0.8,
    f: v => [
      B(1, 1, 1, de(['#ff5b6e', '#4fa8f0', '#ffd21f', '#5fc95a', '#a47bea', '#ffffff'], v), 0, 0, 0, 0.08)
    ]
  },
  escalera: {
    n: 'Escalones',
    g: 'juguetes',
    v: 4,
    r: 1.2,
    f: v =>
      [0, 1, 2].map(i =>
        B(
          1.4,
          0.5 * (3 - i),
          0.6,
          de(['#ff5b6e', '#4fa8f0', '#ffd21f', '#a47bea'], v),
          0,
          0,
          -0.6 + i * 0.6,
          0.05
        )
      )
  },
  columna: {
    n: 'Columna',
    g: 'juguetes',
    v: 4,
    r: 0.7,
    f: v => {
      const c = de(['#ff5b6e', '#4fa8f0', '#8a5be0', '#5fc95a'], v);
      return [0, 1, 2, 3, 4]
        .map(i => P(cil(0.42, 0.42, 0.62, 20), i % 2 ? BLANCO : c, 0, 0.31 + i * 0.62, 0))
        .concat(P(esf(0.5, 16, 10), '#ffd21f', 0, 3.4, 0));
    }
  },
  arco: {
    n: 'Arco',
    g: 'juguetes',
    v: 4,
    r: 3.2,
    f: v => {
      const c = de(['#ff5b6e', '#4fa8f0', '#8a5be0', '#ffd21f'], v);
      return [
        ...dos(s => [
          B(0.7, 3.4, 0.7, c, s * 2.9, 0, 0, 0.08),
          B(0.9, 0.4, 0.9, BLANCO, s * 2.9, 3.3, 0, 0.06)
        ]),
        B(6.7, 0.8, 0.6, c, 0, 3.7, 0, 0.08),
        ...fila(8, 0.78, (x, i) => P(esf(0.13, 10, 7), i % 2 ? '#ffd21f' : BLANCO, x, 4.1, 0.33))
      ];
    }
  },
  bandera: {
    n: 'Banderín',
    g: 'juguetes',
    v: 5,
    r: 0.6,
    f: v => [
      P(cil(0.05, 0.05, 2.6, 8), BLANCO, 0, 1.3, 0),
      P(esf(0.1, 10, 7), '#ffd21f', 0, 2.64, 0),
      P(
        new THREE.CylinderGeometry(0.62, 0.62, 0.08, 3).rotateX(Math.PI / 2).rotateZ(Math.PI / 2),
        de(['#ff5b6e', '#4fa8f0', '#ffd21f', '#5fc95a', '#a47bea'], v),
        0.36,
        2.2,
        0,
        undefined,
        [1.1, 0.8, 1]
      )
    ]
  },
  pelota: {
    n: 'Pelota gigante',
    g: 'juguetes',
    v: 6,
    r: 1.1,
    f: v => [
      P(esf(1, 26, 18), de([BLANCO, '#ff5b6e', '#4fa8f0', '#ffd21f', '#5fc95a', '#a47bea'], v), 0, 1, 0),
      ...Array.from({ length: 60 }, (_, i) => {
        const y = 1 - (2 * (i + 0.5)) / 60;
        const r = Math.sqrt(1 - y * y);
        const a = i * 2.399963;
        return P(
          esf(0.075, 6, 4),
          v % 6 ? BLANCO : '#d2d0e2',
          Math.cos(a) * r * 0.97,
          1 + y * 0.97,
          Math.sin(a) * r * 0.97
        );
      })
    ]
  },
  globos: {
    n: 'Globos',
    g: 'juguetes',
    v: 1,
    r: 0.8,
    anima: 'flota',
    f: () =>
      [
        ['#ff5b6e', -0.35, 2.3, 0],
        ['#4fa8f0', 0.35, 2.5, 0.1],
        ['#ffd21f', 0, 2.9, -0.1]
      ].flatMap(([c, x, y, z]) => [
        P(esf(0.34, 14, 10), c as string, x as number, y as number, z as number, undefined, [1, 1.18, 1]),
        P(
          cil(0.012, 0.012, y as number, 4),
          BLANCO,
          (x as number) / 2,
          (y as number) / 2,
          (z as number) / 2,
          [0, 0, -(x as number) / (y as number)]
        )
      ])
  },
  molino: {
    n: 'Molino',
    g: 'juguetes',
    v: 2,
    r: 1.6,
    f: v => {
      const c = de(['#ff9cc8', '#8ecbf7'], v);
      return [
        P(cil(0.8, 1.2, 3, 8), c, 0, 1.5, 0),
        P(cono(1.05, 1, 8), '#8a5be0', 0, 3.5, 0),
        ...puerta(0, 1.02, '#ffd21f').slice(0, 3),
        P(cil(0.14, 0.14, 0.5, 10), NEGRO, 0, 2.7, 0.9, [Math.PI / 2, 0, 0]),
        ...vuelta(4, a =>
          P(
            rb(0.42, 1.5, 0.08, 0.02),
            BLANCO,
            Math.cos(a + 0.5) * 0.95,
            2.7 + Math.sin(a + 0.5) * 0.95,
            1.1,
            [0, 0, a + 0.5 - Math.PI / 2]
          )
        )
      ];
    }
  },

  /* ---- bahía: vidrio, agua y pasto brillante ---- */
  palmerita: { n: 'Palmera brillante', g: 'bahia', v: 1, r: 1.2, f: () => palmera(0, 0, 0, 1.1) },
  nenufar: { n: 'Nenúfar', g: 'bahia', v: 1, r: 1.5, f: () => nenufar() },
  eolico: {
    n: 'Molino de viento',
    g: 'bahia',
    v: 1,
    r: 0.7,
    f: () => [
      ...mastil(),
      ...aspasMolino(1).map(p => ({
        ...p,
        p: [p.p?.[0] ?? 0, 9.05 + (p.p?.[1] ?? 0), 0.62 + (p.p?.[2] ?? 0)] as T3
      }))
    ]
  },
  vidriera: { n: 'Torre de vidrio', g: 'bahia', v: 4, r: 3, f: v => EDIFICIOS()[v] },
  pez: { n: 'Pez tropical', g: 'bahia', v: 3, r: 0.8, anima: 'flota', f: v => PECES()[v] },
  /* ---- pintado en el piso ---- */
  alfombra: {
    n: 'Alfombra',
    g: 'piso',
    v: 4,
    r: 2.6,
    plano: true,
    f: v => {
      const [a, b, c] = de(
        [
          ['#ff6fae', '#ffd21f', '#8a5be0'],
          ['#4fa8f0', '#ffffff', '#ff9a4d'],
          ['#5fc95a', '#ffe08a', '#ff7fb6'],
          ['#8a5be0', '#ff9cc8', '#ffd21f']
        ],
        v
      );
      return [
        plana(ovalo(2.4, 1.6), a, 0, 40),
        plana(ovalo(2.05, 1.28), b, 1, 40),
        plana(ovalo(1.7, 0.98), a, 2, 40),
        plana(ovalo(1, 0.5), c, 3, 30)
      ];
    }
  },
  senda: {
    n: 'Senda peatonal',
    g: 'piso',
    v: 1,
    r: 2.4,
    plano: true,
    f: () => fila(6, 0.74, x => plana(rect(0.44, 1.9, x), BLANCO))
  },
  raya: {
    n: 'Líneas de calle',
    g: 'piso',
    v: 2,
    r: 3,
    plano: true,
    f: v => fila(3, 2, x => plana(rect(0.22, 1.2, 0, x), de(['#ffd21f', BLANCO], v)))
  },
  rayuela: {
    n: 'Rayuela',
    g: 'piso',
    v: 1,
    r: 2.6,
    plano: true,
    f: () =>
      [
        [0, 0],
        [0, 1],
        [-1, 2],
        [1, 2],
        [0, 3],
        [-1, 4],
        [1, 4],
        [0, 5]
      ].flatMap(([x, z], i) => [
        plana(rect(0.86, 0.86, x * 0.45, 2.2 - z * 0.88), BLANCO),
        plana(
          rect(0.7, 0.7, x * 0.45, 2.2 - z * 0.88),
          de(['#ff86bd', '#ffd21f', '#7fdcc0', '#a47bea'], i),
          1
        )
      ])
  },
  granas: {
    n: 'Granas de colores',
    g: 'piso',
    v: 2,
    r: 2,
    plano: true,
    f: v =>
      Array.from({ length: 16 }, (_, i) => {
        const a = i * 2.4 + v;
        const r = Math.sqrt((i + 0.5) / 16) * 1.9;
        const s = new THREE.Shape();
        const L = 0.17;
        const w = 0.06;
        s.absarc(L, 0, w, -Math.PI / 2, Math.PI / 2, false);
        s.absarc(-L, 0, w, Math.PI / 2, Math.PI * 1.5, false);
        const p = plana(s, de(['#ffffff', '#ffd21f', '#4fc3f7', '#7ddc5a', '#a06bff'], i), 0, 6);
        return { ...p, p: [Math.cos(a) * r, 0.014, Math.sin(a) * r] as T3, r: [0, i * 1.7, 0] as T3 };
      })
  },
  charco: {
    n: 'Charco verde',
    g: 'piso',
    v: 3,
    r: 1.1,
    plano: true,
    f: v => {
      const [a, b] = de(
        [
          ['#8dff3a', '#c8ff7a'],
          ['#7fd8ff', '#c8f0ff'],
          ['#ff9cc8', '#ffd0e6']
        ],
        v
      );
      const s = new THREE.Shape();
      for (let i = 0; i <= 40; i++) {
        const f = (i / 40) * TAU;
        const r = 0.9 + 0.16 * Math.sin(f * 3 + 1) + 0.1 * Math.sin(f * 5);
        if (i) {
          s.lineTo(Math.cos(f) * r, Math.sin(f) * r * 0.8);
        } else {
          s.moveTo(r, 0);
        }
      }

      return [
        plana(s, a),
        { ...plana(ovalo(0.3, 0.14), b, 1), p: [-0.3, 0.03, -0.25] },
        { ...plana(ovalo(0.12, 0.08), b, 1), p: [0.15, 0.03, -0.36] }
      ];
    }
  },
  estrella: {
    n: 'Estrella pintada',
    g: 'piso',
    v: 4,
    r: 1.1,
    plano: true,
    f: v => {
      const s = (k: number) => {
        const q = new THREE.Shape();
        for (let i = 0; i < 10; i++) {
          const a = (i * TAU) / 10 + Math.PI / 2;
          const r = (i % 2 ? 0.45 : 1) * k;
          if (i) {
            q.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          } else {
            q.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          }
        }

        return q;
      };

      return [plana(s(1), BLANCO), plana(s(0.78), de(['#ffd21f', '#ff5b6e', '#4fa8f0', '#a47bea'], v), 1)];
    }
  },
  flecha: {
    n: 'Flecha pintada',
    g: 'piso',
    v: 4,
    r: 1.1,
    plano: true,
    f: v => {
      const s = new THREE.Shape();
      [
        [0, 1],
        [0.62, 0.2],
        [0.24, 0.2],
        [0.24, -0.9],
        [-0.24, -0.9],
        [-0.24, 0.2],
        [-0.62, 0.2]
      ].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
      return [plana(s, de([BLANCO, '#ffd21f', '#ff5b6e', '#4fa8f0'], v))];
    }
  },
  mando: {
    n: 'Botón de reproductor',
    g: 'piso',
    v: 5,
    r: 0.8,
    plano: true,
    f: v => {
      const c = '#7fb2cf';
      const tri = (x: number, d: 1 | -1) => {
        const s = new THREE.Shape();
        s.moveTo(x - 0.3 * d, -0.36);
        s.lineTo(x + 0.34 * d, 0);
        s.lineTo(x - 0.3 * d, 0.36);
        s.closePath();
        return plana(s, c);
      };

      const pal = (x: number, w = 0.16) => plana(rect(w, 0.72, x), c);
      if (v === 0) {
        return [tri(-0.42, 1), pal(0.22), pal(0.5)];
      }

      if (v === 1) {
        return [tri(-0.32, 1), tri(0.3, 1), pal(0.7, 0.12)];
      }

      if (v === 2) {
        return [tri(0.32, -1), tri(-0.3, -1), pal(-0.7, 0.12)];
      }

      if (v === 3) {
        return [-0.26, 0, 0.26].map(z => plana(rect(0.95, 0.13, 0, z), c));
      }

      return [tri(0, 1)];
    }
  },
  damero: {
    n: 'Damero',
    g: 'piso',
    v: 3,
    r: 1.6,
    plano: true,
    f: v =>
      Array.from({ length: 16 }, (_, i) =>
        plana(
          rect(0.55, 0.55, ((i % 4) - 1.5) * 0.55, ((i >> 2) - 1.5) * 0.55),
          (i + (i >> 2)) % 2 ? BLANCO : de([NEGRO, '#ff86bd', '#4fa8f0'], v)
        )
      )
  }
};
export const GRUPOS: Record<Grupo, string> = {
  barrio: 'Barrio',
  casa: 'Casa',
  escuela: 'Escuela',
  usina: 'Usina',
  rosquillas: 'Rosquillas',
  naturaleza: 'Naturaleza',
  juguetes: 'Juguetes',
  bahia: 'Bahía',
  piso: 'En el piso'
};

/** Aspectos de los obstáculos macizos: adorno, medidas con que fue dibujado [ancho, alto, largo] y giro para que su largo caiga sobre el ancho de la caja */
export const ASPECTOS: { n: string; a: string; m: T3; v: number; giro?: number }[] = [
  { n: 'Liso', a: '', m: [1, 1, 1], v: 0 },
  { n: 'Sofá', a: 'sofa', m: [3.58, 1.15, 1.4], v: 0 },
  { n: 'Auto', a: 'auto', m: [2.6, 1.16, 1.32], v: 0 },
  { n: 'Mesa', a: 'mesita', m: [1.8, 0.6, 1], v: 0 },
  { n: 'Pupitre', a: 'pupitre', m: [1.2, 0.84, 0.8], v: 0 },
  { n: 'Colectivo', a: 'colectivo', m: [5, 1.7, 1.7], v: 0 },
  { n: 'Caja de rosquillas', a: 'cajita', m: [1.9, 0.6, 1.3], v: 0 },
  { n: 'Televisor', a: 'tele', m: [1.7, 1.73, 0.9], v: 0 },
  { n: 'Tablero', a: 'consola', m: [2.4, 1.5, 1], v: 0 },
  { n: 'Cerco verde', a: 'ligustro', m: [2.6, 0.9, 0.7], v: 0 },
  { n: 'Barriles', a: 'barriles', m: [1.84, 1.1, 0.88], v: 0 },
  { n: 'Armarios', a: 'locker', m: [2.4, 2.1, 0.76], v: 0 },
  { n: 'Mostrador', a: 'mostrador', m: [2.4, 1, 1], v: 0 },
  { n: 'Pez', a: 'pezote', m: [1.45, 0.95, 0.45], v: 0 }
];

// los que solo existen como obstáculo
ADORNOS.barriles = {
  n: 'Barriles',
  g: 'usina',
  v: 3,
  r: 1.1,
  f: v =>
    dos(s =>
      ADORNOS.barril
        .f(v + (s > 0 ? 1 : 0))
        .map(p => ({ ...p, p: [(p.p?.[0] ?? 0) + s * 0.46, p.p?.[1] ?? 0, p.p?.[2] ?? 0] as T3 }))
    )
};
ADORNOS.pezote = {
  n: 'Pez',
  g: 'bahia',
  v: 3,
  r: 0.8,
  f: v =>
    PECES()[v].map(p => ({ ...p, p: [(p.p?.[0] ?? 0) + 0.22, (p.p?.[1] ?? 0) + 0.46, p.p?.[2] ?? 0] as T3 }))
};
ADORNOS.mostrador = {
  n: 'Mostrador',
  g: 'rosquillas',
  v: 2,
  r: 1.4,
  f: v => [
    B(2.4, 0.86, 1, de(['#7fdcc0', '#c3a4f0'], v), 0, 0, 0, 0.05),
    B(2.5, 0.14, 1.1, BLANCO, 0, 0.86, 0, 0.05),
    ...fila(6, 0.4, (x, i) => B(0.2, 0.7, 0.06, i % 2 ? BLANCO : '#ff86bd', x, 0.08, 0.5, 0.02)),
    ...rosca(0.2, 0.1, '#ff86bd').map(p => ({
      ...p,
      g: p.g.clone().rotateX(-Math.PI / 2),
      p: [p.p![0] - 0.6, 1.1 + p.p![2], -p.p![1]] as T3,
      r: p.r && ([0, p.r[2], 0] as T3)
    }))
  ]
};

const hechas = new Map<string, THREE.BufferGeometry>();
/** Geometría de un adorno. Se arma una sola vez y se comparte: no hay que liberarla */
export function geoAdorno(id: string, v: number): THREE.BufferGeometry {
  const d = ADORNOS[id];
  const k = id + (v % d.v);
  let g = hechas.get(k);
  if (!g) {
    hechas.set(k, (g = fundir(d.f(v % d.v), true)));
  }

  return g;
}
