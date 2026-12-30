import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { caja, cil, cono, fundir, TAU, type Pieza } from './util';

/* ------------------------------------------------------------------
   Las piezas con que se arman los personajes del fondo. Son juguetes del
   mismo mundo que la cancha: baldosas, bordes gordos y bordes redondos.
   Lo que va en blanco toma el color de cada personaje; lo que no se tiñe
   (ojos, bocas, suelas) va en una pieza aparte. Miran todas hacia +z.
   ------------------------------------------------------------------ */
type T3 = [number, number, number];

/** Detalle de las curvas: 1 para verlos de cerca, menos para los que están lejos */
let K = 1;
export function conDetalle<T>(k: number, f: () => T): T {
  K = k;
  try {
    return f();
  } finally {
    K = 1;
  }
}

const sg = (n: number, min: number) => (K === 1 ? n : Math.min(n, Math.max(min, Math.round(n * K))));
const esf = (r: number, a = 14, b = 10) => new THREE.SphereGeometry(r, sg(a, 6), sg(b, 4));
const rb = (x: number, y: number, z: number, r = 0.04, s = 2) =>
  K < 1 ? caja(x, y, z) : new RoundedBoxGeometry(x, y, z, s, r);
const caps = (r: number, h: number, a = 9) => new THREE.CapsuleGeometry(r, h, K < 1 ? 1 : 3, sg(a, 5));
const aro = (r: number, t: number, a = TAU, n = 16, k = 6) =>
  new THREE.TorusGeometry(r, t, sg(k, 3), sg(n, 7), a);
const torno = (l: number[][], n = 22) =>
  new THREE.LatheGeometry(
    l.map(([x, y]) => new THREE.Vector2(x, y)),
    sg(n, 10)
  );
const vuelta = (n: number, f: (a: number, i: number) => Pieza | Pieza[]): Pieza[] =>
  Array.from({ length: n }, (_, i) => f((i * TAU) / n, i)).flat();
const dos = (f: (s: 1 | -1) => Pieza | Pieza[]): Pieza[] => ([-1, 1] as const).flatMap(s => f(s));
/** Hoja o pétalo acostado: sale del eje con giro a e inclinación t */
const hoja = (a: number, r: number, y: number, s: T3, c: string, t = 0, k = 10): Pieza => ({
  g: esf(1, k, 6),
  c,
  p: [Math.cos(a) * r, y, Math.sin(a) * r],
  r: [0, -a, t],
  s
});
const NEGRO = '#1c1626';
const BLANCO = '#ffffff';
/** Boca abierta: media luna con dientes arriba y lengua abajo */
const bocaza = (w: number, h: number): Pieza[] => {
  const s = new THREE.Shape();
  s.moveTo(-w, 0);
  s.quadraticCurveTo(0, h * 0.16, w, 0);
  s.bezierCurveTo(w, -h * 1.25, -w, -h * 1.25, -w, 0);
  const l = new THREE.Shape();
  l.absellipse(0, -h * 0.72, w * 0.52, h * 0.24, 0, TAU, false, 0);
  return [
    {
      g: new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false, curveSegments: 10 }),
      c: '#5a1230',
      p: [0, 0, -0.008]
    },
    {
      g: new THREE.ExtrudeGeometry(l, { depth: 0.02, bevelEnabled: false, curveSegments: 8 }),
      c: '#ff6f86',
      p: [0, 0, -0.002]
    },
    { g: rb(w * 1.25, h * 0.2, 0.02, 0.008, 1), c: BLANCO, p: [0, -h * 0.06, 0.008] }
  ];
};

const T = (x: number, y: number, z: number): T3 => [x, y, z];

export const PARTES = {
  /* ---- caras: sirven para todos ---- */
  ojo: () => fundir([{ g: esf(0.09, 14, 10), c: BLANCO, s: [1, 1.2, 0.5] }], true),
  pupila: () =>
    fundir(
      [
        { g: esf(0.053, 12, 9), c: NEGRO, s: [1, 1.18, 0.42] },
        { g: esf(0.019, 7, 5), c: BLANCO, p: [0.02, 0.03, 0.018] },
        { g: esf(0.009, 6, 4), c: BLANCO, p: [-0.018, -0.024, 0.02] }
      ],
      true
    ),
  parpado: () => fundir([{ g: esf(0.098, 14, 8), c: BLANCO, s: [1, 1.2, 0.56] }], true),
  ceja: () => fundir([{ g: caps(0.016, 0.085, 6), c: '#2b1f30', r: [0, 0, Math.PI / 2] }], true),
  cachete: () => fundir([{ g: esf(0.044, 10, 6), c: '#ff8fa0', s: [1.15, 0.8, 0.35] }], true),
  bSon: () =>
    fundir(
      [
        { g: aro(0.068, 0.014, Math.PI, 12, 5), c: NEGRO, p: [0, 0.03, 0], r: [0, 0, Math.PI] },
        ...dos(s => ({ g: esf(0.018, 6, 5), c: NEGRO, p: [s * 0.068, 0.03, 0] }))
      ],
      true
    ),
  bRie: () => fundir(bocaza(0.095, 0.13)),
  bMal: () =>
    fundir(
      [
        { g: aro(0.06, 0.014, Math.PI, 12, 5), c: NEGRO, p: [0, -0.045, 0] },
        ...dos(s => ({ g: esf(0.018, 6, 5), c: NEGRO, p: [s * 0.06, -0.045, 0] }))
      ],
      true
    ),
  bAy: () =>
    fundir(
      [
        { g: esf(0.05, 12, 8), c: '#5a1230', s: [0.85, 1.1, 0.3] },
        { g: esf(0.03, 8, 6), c: '#ff6f86', p: [0, -0.022, 0.008], s: [1, 0.7, 0.3] }
      ],
      true
    ),

  /* ---- brazos y piernas ---- */
  brazo: () => fundir([{ g: caps(0.05, 0.17), c: BLANCO, p: [0, -0.12, 0] }], true),
  guante: () =>
    fundir(
      [
        { g: aro(0.055, 0.024, TAU, 12), c: '#e4e2f0', p: [0, -0.225, 0], r: [Math.PI / 2, 0, 0] },
        { g: esf(0.083, 12, 9), c: BLANCO, p: [0, -0.3, 0], s: [0.92, 1, 0.8] },
        { g: caps(0.03, 0.045, 7), c: BLANCO, p: [0.02, -0.275, 0.075], r: [0.7, 0, 0] }
      ],
      true
    ),
  zapa: () =>
    fundir(
      [
        { g: rb(0.155, 0.1, 0.235, 0.045), c: BLANCO, p: [0, -0.17, 0.04] },
        { g: esf(0.075, 10, 7), c: BLANCO, p: [0, -0.15, 0.0], s: [1, 0.9, 1] }
      ],
      true
    ),
  suela: () =>
    fundir(
      [
        { g: caps(0.043, 0.13), c: '#4a3a56', p: [0, -0.055, 0] },
        { g: aro(0.05, 0.018, TAU, 10, 5), c: BLANCO, p: [0, -0.105, 0], r: [Math.PI / 2, 0, 0] },
        { g: rb(0.175, 0.04, 0.265, 0.018, 1), c: BLANCO, p: [0, -0.215, 0.043] },
        ...[0, 1].map(i => ({
          g: caja(0.09, 0.012, 0.018),
          c: BLANCO,
          p: T(0, -0.121 - i * 0.012, 0.075 + i * 0.038),
          r: T(0.35, 0, 0)
        }))
      ],
      true
    ),

  /* ---- Macetas ---- */
  maceta: () =>
    fundir(
      [
        {
          g: torno([
            [0, 0],
            [0.19, 0],
            [0.235, 0.015],
            [0.258, 0.05],
            [0.335, 0.41],
            [0.338, 0.45]
          ]),
          c: BLANCO
        },
        {
          g: torno([
            [0.33, 0.44],
            [0.4, 0.445],
            [0.428, 0.47],
            [0.43, 0.56],
            [0.408, 0.595],
            [0.362, 0.598],
            [0.345, 0.575],
            [0.34, 0.5]
          ]),
          c: '#fff6ee'
        },
        { g: aro(0.424, 0.012, TAU, 24, 5), c: '#d9cfd6', p: [0, 0.515, 0], r: [Math.PI / 2, 0, 0] }
      ],
      true
    ),
  tierra: () =>
    fundir(
      [
        { g: esf(0.345, 18, 8), c: '#6b4630', p: [0, 0.53, 0], s: [1, 0.16, 1] },
        ...vuelta(6, (a, i) => ({
          g: esf(0.035 + (i % 3) * 0.012, 6, 5),
          c: ['#83593d', '#54351f', '#9a7a62'][i % 3],
          p: [Math.cos(a + 0.4) * 0.24, 0.575, Math.sin(a + 0.4) * 0.24]
        })),
        ...dos(s => ({
          g: esf(0.04, 6, 5),
          c: '#4cb944',
          p: [s * 0.27, 0.6, -0.05],
          r: [0, 0, s * 0.5],
          s: [0.6, 1.4, 0.3]
        }))
      ],
      true
    ),
  /** Guarda de baldosas, salteadas, en el borde de arriba */
  guarda: () =>
    fundir(
      vuelta(11, a => ({
        g: caja(0.118, 0.082, 0.03),
        c: BLANCO,
        p: [Math.sin(a) * 0.426, 0.517, Math.cos(a) * 0.426],
        r: [0, a, 0]
      })),
      true
    ),
  flor: () =>
    fundir(
      [
        { g: cil(0.026, 0.034, 0.36, 7), c: '#2f9e55', p: [0, 0.18, 0] },
        hoja(0.3, 0.15, 0.1, [0.15, 0.02, 0.075], '#38b468', 0.45),
        hoja(3.5, 0.15, 0.15, [0.14, 0.02, 0.07], '#2fa25b', 0.45),
        ...vuelta(9, a => ({
          g: esf(1, 9, 6),
          c: '#ff7fb5',
          p: [Math.cos(a) * 0.2, 0.42 + Math.sin(a) * 0.2, 0.02],
          r: [0, 0, a],
          s: [0.115, 0.066, 0.03]
        })),
        ...vuelta(9, a => ({
          g: esf(1, 8, 5),
          c: '#ffb3d2',
          p: [Math.cos(a + 0.35) * 0.14, 0.42 + Math.sin(a + 0.35) * 0.14, 0.045],
          r: [0, 0, a + 0.35],
          s: [0.09, 0.05, 0.025]
        })),
        { g: esf(0.1, 12, 8), c: '#ffc928', p: [0, 0.42, 0.05], s: [1, 1, 0.55] },
        ...vuelta(6, a => ({
          g: esf(0.016, 5, 4),
          c: '#e08a10',
          p: [Math.cos(a) * 0.05, 0.42 + Math.sin(a) * 0.05, 0.1]
        }))
      ],
      true
    ),
  girasol: () =>
    fundir(
      [
        { g: cil(0.03, 0.04, 0.44, 7), c: '#3a9c46', p: [0, 0.22, 0] },
        hoja(0.2, 0.17, 0.12, [0.17, 0.022, 0.09], '#4cb944', 0.5),
        hoja(3.4, 0.17, 0.2, [0.17, 0.022, 0.09], '#3fa53c', 0.5),
        ...vuelta(14, (a, i) => ({
          g: esf(1, 8, 5),
          c: i % 2 ? '#ffc21f' : '#ffd957',
          p: [Math.cos(a) * 0.225, 0.53 + Math.sin(a) * 0.225, i % 2 ? 0.01 : 0.035],
          r: [0, 0, a],
          s: [0.115, 0.046, 0.024]
        })),
        { g: esf(0.165, 16, 10), c: '#7a4a22', p: [0, 0.53, 0.04], s: [1, 1, 0.4] },
        ...vuelta(8, a => ({
          g: esf(0.018, 5, 4),
          c: '#4f2d12',
          p: [Math.cos(a) * 0.09, 0.53 + Math.sin(a) * 0.09, 0.1]
        }))
      ],
      true
    ),
  cactus: () => {
    const b = (r: number, h: number, x: number, y: number, k = 8): Pieza[] => [
      { g: caps(r * 0.86, h, 12), c: '#2a9a5b', p: [x, y, 0] },
      ...vuelta(k, a => ({
        g: caps(r * 0.2, h * 1.02, 5),
        c: '#3cc079',
        p: T(x + Math.cos(a) * r * 0.82, y, Math.sin(a) * r * 0.82)
      }))
    ];
    return fundir(
      [
        ...b(0.16, 0.22, 0, 0.22),
        ...b(0.062, 0.1, 0.285, 0.33, 6),
        { g: caps(0.055, 0.1, 8), c: '#2a9a5b', p: [0.21, 0.22, 0], r: [0, 0, 1.45] },
        ...b(0.055, 0.06, -0.265, 0.27, 6),
        { g: caps(0.05, 0.08, 8), c: '#2a9a5b', p: [-0.2, 0.17, 0], r: [0, 0, -1.45] },
        ...vuelta(6, a => hoja(a, 0.06, 0.515, [0.065, 0.022, 0.04], '#ff6f9f', 0.5, 8)),
        { g: esf(0.036, 8, 6), c: '#ffd23f', p: [0, 0.53, 0] }
      ],
      true
    );
  },
  helecho: () =>
    fundir(
      [
        ...vuelta(9, (a, i) =>
          [0, 1, 2].map(q =>
            hoja(
              a,
              0.06 + q * 0.095,
              0.14 + q * 0.1 - q * q * 0.028,
              [0.085, 0.018, 0.055 - q * 0.012],
              i % 2 ? '#7bd13f' : '#4cb944',
              0.95 - q * 0.55,
              7
            )
          )
        ),
        ...vuelta(5, a => hoja(a + 0.3, 0.06, 0.26, [0.13, 0.018, 0.045], '#a2e35a', 1.15, 7))
      ],
      true
    ),
  arbolito: () =>
    fundir(
      [
        { g: cil(0.035, 0.055, 0.3, 8), c: '#8a5a34', p: [0, 0.14, 0] },
        { g: esf(0.23, 16, 12), c: '#39ad4e', p: [0, 0.42, 0] },
        { g: esf(0.15, 12, 9), c: '#56c95f', p: [0.13, 0.55, 0.06] },
        { g: esf(0.14, 12, 9), c: '#2f9c45', p: [-0.15, 0.5, -0.03] },
        ...[
          [0.1, 0.4, 0.2],
          [-0.13, 0.45, 0.17],
          [0.0, 0.58, 0.19],
          [0.2, 0.5, 0.1],
          [-0.2, 0.36, 0.08]
        ].map(p => ({ g: esf(0.036, 8, 6), c: BLANCO, p: p as T3 }))
      ],
      true
    ),
  tulipanes: () =>
    fundir(
      [-1, 0, 1].flatMap(i => {
        const x = i * 0.15;
        const h = i ? 0.3 : 0.42;
        const c = ['#ff5470', '#ffc928', '#b14dff'][i + 1];
        return [
          { g: cil(0.018, 0.024, h, 6), c: '#2f9e55', p: T(x * 0.75, h / 2, 0), r: T(0, 0, -i * 0.22) },
          { g: esf(0.075, 10, 8), c, p: T(x * 1.05, h + 0.05, 0), s: T(1, 1.15, 1) },
          ...vuelta(3, a => ({
            g: cono(0.045, 0.1, 6),
            c,
            p: T(x * 1.05 + Math.cos(a) * 0.035, h + 0.125, Math.sin(a) * 0.035)
          })),
          hoja(i * 1.1 + 1.5, 0.07, 0.12, [0.05, 0.02, 0.03], '#38b468', 1.2, 7)
        ];
      }),
      true
    ),
  suculenta: () =>
    fundir(
      [0, 1, 2]
        .flatMap(n =>
          vuelta(8 - n * 2, a => ({
            g: esf(1, 8, 6),
            c: ['#4fae8f', '#7fd0a8', '#c6f0c2'][n],
            p: T(
              Math.cos(a + n * 0.4) * (0.19 - n * 0.066),
              0.06 + n * 0.065,
              Math.sin(a + n * 0.4) * (0.19 - n * 0.066)
            ),
            r: T(0, -a - n * 0.4, 0.35 + n * 0.32),
            s: T(0.12 - n * 0.02, 0.035, 0.07 - n * 0.012)
          }))
        )
        .concat({ g: esf(0.035, 8, 6), c: '#ff9bbd', p: [0, 0.24, 0] }),
      true
    ),

  /* ---- Carpinchos ---- */
  capi: () =>
    fundir(
      [
        { g: esf(0.4, 18, 13), c: BLANCO, p: [0, 0.54, -0.08], s: [0.86, 0.84, 1.28] },
        { g: esf(0.29, 13, 9), c: BLANCO, p: [0, 0.6, 0.3], s: [0.95, 0.95, 1] },
        { g: esf(0.34, 14, 10), c: '#fff0dc', p: [0, 0.43, -0.03], s: [0.84, 0.72, 1.25] },
        ...[-0.42, -0.28, -0.13, 0.02, 0.17].map((z, i) => ({
          g: cono(0.055, 0.12, 6),
          c: '#c9ab8d',
          p: T(((i % 2) - 0.5) * 0.05, 0.865 - Math.abs(z + 0.1) * 0.16, z),
          r: T(-0.95, 0, 0)
        })),
        ...dos(s =>
          [0, 1].map(i => ({
            g: caps(0.012, 0.07, 5),
            c: '#c9ab8d',
            p: T(s * (0.325 - i * 0.015), 0.56 - i * 0.1, -0.2 + i * 0.13),
            r: T(0.5, 0, s * 0.25)
          }))
        )
      ],
      true
    ),
  capiCab: () =>
    fundir(
      [
        { g: esf(0.25, 18, 14), c: BLANCO, p: [0, 0.07, 0.06], s: [0.93, 0.95, 1.06] },
        { g: rb(0.34, 0.27, 0.36, 0.11, 3), c: BLANCO, p: [0, 0, 0.28] },
        { g: rb(0.26, 0.1, 0.1, 0.045, 2), c: BLANCO, p: [0, -0.115, 0.4] },
        ...dos(s => ({
          g: esf(0.075, 10, 8),
          c: '#d9b797',
          p: [s * 0.175, 0.275, -0.02],
          r: [0, 0, -s * 0.35],
          s: [0.85, 1.05, 0.5]
        })),
        ...[-1, 0, 1].map(i => ({
          g: cono(0.026, 0.07, 5),
          c: '#c9ab8d',
          p: T(i * 0.05, 0.305, 0.04),
          r: T(-0.5, 0, -i * 0.4)
        }))
      ],
      true
    ),
  capiDet: () =>
    fundir(
      [
        { g: rb(0.235, 0.13, 0.05, 0.024, 2), c: '#6b4a40', p: [0, 0.045, 0.452] },
        ...dos(s => [
          { g: esf(0.021, 8, 6), c: '#241612', p: T(s * 0.058, 0.055, 0.478), s: T(1, 1.25, 0.5) },
          {
            g: esf(0.045, 8, 6),
            c: '#f0a6a0',
            p: T(s * 0.178, 0.272, 0.012),
            r: T(0, 0, -s * 0.35),
            s: T(0.8, 1.05, 0.35)
          }
        ]),
        ...dos(s => ({
          g: aro(0.033, 0.008, Math.PI * 0.8, 8, 5),
          c: '#4a2f28',
          p: [s * 0.033, -0.03, 0.465],
          r: [0, 0, Math.PI * 1.1]
        }))
      ],
      true
    ),
  capiPata: () =>
    fundir(
      [
        { g: caps(0.085, 0.14), c: '#e2c5a8', p: [0, -0.1, 0] },
        { g: rb(0.17, 0.09, 0.2, 0.04), c: '#a98367', p: [0, -0.255, 0.03] },
        ...[-1, 0, 1].map(i => ({ g: esf(0.022, 6, 5), c: '#4a342c', p: T(i * 0.05, -0.275, 0.125) }))
      ],
      true
    ),
  mandarina: () =>
    fundir(
      [
        { g: esf(0.135, 16, 11), c: '#ff9420', p: [0, 0.115, 0], s: [1, 0.88, 1] },
        { g: esf(0.03, 8, 5), c: '#c96a08', p: [0, 0.228, 0], s: [1, 0.4, 1] },
        { g: cil(0.012, 0.014, 0.05, 5), c: '#6b4a2a', p: [0, 0.25, 0] },
        hoja(0.5, 0.07, 0.255, [0.075, 0.014, 0.038], '#35a853', 0.25, 8),
        hoja(3.2, 0.055, 0.25, [0.055, 0.014, 0.03], '#4cc264', 0.3, 8)
      ],
      true
    ),
  mate: () =>
    fundir(
      [
        { g: esf(0.12, 14, 10), c: '#8a4b26', p: [0, 0.1, 0], s: [1, 0.95, 1] },
        { g: cil(0.09, 0.1, 0.08, 14), c: '#8a4b26', p: [0, 0.18, 0] },
        { g: aro(0.094, 0.02, TAU, 16), c: '#e8ebf2', p: [0, 0.222, 0], r: [Math.PI / 2, 0, 0] },
        { g: esf(0.084, 12, 6), c: '#6fae3a', p: [0, 0.215, 0], s: [1, 0.35, 1] },
        { g: cil(0.012, 0.012, 0.25, 6), c: '#e8ebf2', p: [0.05, 0.31, 0.02], r: [0.1, 0, -0.35] },
        { g: cil(0.014, 0.014, 0.07, 6), c: '#ffc928', p: [0.115, 0.43, 0.035], r: [0.1, 0, -0.9] }
      ],
      true
    ),
  gorra: () =>
    fundir(
      [
        { g: new THREE.SphereGeometry(0.225, 18, 8, 0, TAU, 0, Math.PI / 2), c: BLANCO, s: [1, 0.82, 1.05] },
        { g: esf(0.2, 16, 5), c: '#e8e4f0', p: [0, 0.015, 0.22], s: [0.92, 0.1, 0.85] },
        { g: esf(0.026, 8, 5), c: '#e8e4f0', p: [0, 0.186, 0] },
        ...[0, 1, 2].map(i => ({
          g: aro(0.224, 0.006, Math.PI, 20, 4),
          c: '#d2ccde',
          r: T(0, (i * Math.PI) / 3 + 0.52, 0),
          s: T(1, 0.825, 1)
        })),
        { g: aro(0.222, 0.014, TAU, 20, 5), c: '#d2ccde', r: [Math.PI / 2, 0, 0], p: [0, 0.008, 0] }
      ],
      true
    ),
  lentes: () =>
    fundir(
      [
        ...dos(s => [
          { g: rb(0.17, 0.115, 0.035, 0.035, 3), c: '#17131f', p: T(s * 0.1, 0, 0) },
          { g: caja(0.05, 0.014, 0.01), c: '#8fd3ff', p: T(s * 0.1 - 0.025, 0.028, 0.018), r: T(0, 0, 0.5) },
          { g: caja(0.018, 0.022, 0.24), c: '#17131f', p: T(s * 0.187, 0.01, -0.12) }
        ]),
        { g: caja(0.05, 0.022, 0.025), c: '#17131f', p: [0, 0.02, 0] }
      ],
      true
    ),
  bufanda: () =>
    fundir(
      [
        { g: aro(0.235, 0.062, TAU, 18, 8), c: BLANCO, r: [Math.PI / 2, 0, 0], s: [1, 1, 0.95] },
        { g: rb(0.12, 0.3, 0.05, 0.022), c: BLANCO, p: [0.13, -0.17, 0.22], r: [-0.12, 0.4, 0.1] },
        ...[0, 1].map(i => ({
          g: caja(0.124, 0.035, 0.056),
          c: '#b9b4c8',
          p: T(0.128 + i * 0.006, -0.2 - i * 0.07, 0.222),
          r: T(-0.12, 0.4, 0.1)
        })),
        ...[-1, 0, 1].map(i => ({
          g: caja(0.022, 0.05, 0.02),
          c: '#e8e4f0',
          p: T(0.145 + i * 0.034, -0.335, 0.235 - i * 0.015),
          r: T(-0.12, 0.4, 0.1)
        }))
      ],
      true
    ),

  /* ---- Baldosas: bichos de bloque con cuernitos y la bandera de un hoyo en la cabeza ---- */
  cubo: () => {
    const l: Pieza[] = [{ g: rb(0.66, 0.6, 0.58, 0.05), c: '#efeaf6', p: [0, 0.53, 0] }];
    const C = ['#ffffff', '#dcd6e8', '#f3eefa', '#e6e0f0'];
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const c = C[(i * 2 + j * 3 + ((i * j) % 2)) % 4];
        const u = (i - 1) * 0.185;
        const y = 0.34 + j * 0.185;
        for (const s of [-1, 1]) {
          l.push({
            g: caja(0.03, 0.168, 0.168),
            c: C[(i + j * 2 + (s > 0 ? 1 : 0)) % 4],
            p: [s * 0.331, y, u]
          });
        }

        l.push({ g: caja(0.185, 0.168, 0.03), c, p: [u * 1.07, y, -0.291] });
        if (!j || (i !== 1 && j === 2)) {
          l.push({ g: caja(0.185, 0.168, 0.03), c, p: [u * 1.07, y - (j ? 0 : 0.015), 0.284] });
        }
      }
    }

    return fundir(l, true);
  },
  labio: () =>
    fundir(
      [
        { g: rb(0.77, 0.13, 0.69, 0.05), c: BLANCO, p: [0, 0.85, 0] },
        ...dos(s => [
          { g: cono(0.075, 0.24, 12), c: BLANCO, p: T(s * 0.3, 1, 0.12), r: T(0.1, 0, -s * 0.28) },
          {
            g: aro(0.066, 0.02, TAU, 12, 5),
            c: '#e6e0f0',
            p: T(s * 0.277, 0.925, 0.113),
            r: T(Math.PI / 2, 0, 0)
          }
        ])
      ],
      true
    ),
  tapete: () =>
    fundir(
      [
        { g: rb(0.58, 0.03, 0.5, 0.012, 1), c: BLANCO, p: [0, 0.912, 0] },
        ...[0, 1, 2].flatMap(i =>
          [0, 1].map(j => ({
            g: caja(0.17, 0.012, 0.22),
            c: (i + j) % 2 ? '#e2e2ee' : BLANCO,
            p: T((i - 1) * 0.185, 0.927, (j - 0.5) * 0.235)
          }))
        )
      ],
      true
    ),
  asta: () =>
    fundir(
      [
        { g: cil(0.018, 0.018, 0.56, 7), c: BLANCO, p: [0, 0.28, 0] },
        { g: esf(0.032, 9, 7), c: BLANCO, p: [0, 0.57, 0] },
        { g: aro(0.06, 0.016, TAU, 14, 5), c: '#2a2440', p: [0, 0.006, 0], r: [Math.PI / 2, 0, 0] }
      ],
      true
    ),
  pano: () => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(0.3, 0);
    s.lineTo(0.235, 0.1);
    s.lineTo(0.3, 0.2);
    s.lineTo(0, 0.2);
    return fundir([
      {
        g: new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false }),
        c: BLANCO,
        p: [0.012, 0.33, -0.01]
      }
    ]);
  },

  /* ---- Hoyuelos: pelotas de golf con brazos y piernas ---- */
  golf: () => new THREE.SphereGeometry(0.37, sg(26, 14), sg(18, 10)).translate(0, 0.59, 0),
  visera: () =>
    fundir(
      [
        { g: new THREE.CylinderGeometry(0.335, 0.36, 0.1, 26, 1, true), c: BLANCO, p: [0, 0.77, 0] },
        { g: aro(0.336, 0.016, TAU, 26, 5), c: '#e4dff0', p: [0, 0.82, 0], r: [Math.PI / 2, 0, 0] },
        { g: esf(0.27, 18, 5), c: '#f2eefa', p: [0, 0.735, 0.33], s: [1, 0.085, 0.8] },
        { g: rb(0.1, 0.07, 0.02, 0.01, 1), c: '#ffd23f', p: [0, 0.775, 0.358] }
      ],
      true
    ),

  /* ---- Topos: viven en un hoyo ---- */
  topo: () =>
    fundir(
      [
        { g: caps(0.285, 0.34, 18), c: BLANCO, p: [0, 0.36, 0] },
        { g: esf(0.24, 16, 12), c: '#ecdcf2', p: [0, 0.24, 0.085], s: [0.92, 1.25, 0.9] },
        { g: esf(0.15, 14, 10), c: '#ecdcf2', p: [0, 0.5, 0.235], s: [1, 0.74, 1] }
      ],
      true
    ),
  topoDet: () =>
    fundir(
      [
        { g: esf(0.068, 12, 9), c: '#ff7d9c', p: [0, 0.545, 0.375], s: [1.1, 0.85, 0.9] },
        { g: esf(0.02, 6, 5), c: '#ffd5df', p: [0.022, 0.568, 0.425] },
        ...dos(s => [
          { g: rb(0.036, 0.055, 0.02, 0.008, 1), c: BLANCO, p: T(s * 0.02, 0.425, 0.345) },
          ...[0, 1].map(i => ({
            g: cil(0.005, 0.005, 0.17, 4),
            c: '#3a2c44',
            p: T(s * 0.19, 0.5 - i * 0.045, 0.3),
            r: T(0, -s * 0.35, Math.PI / 2 + s * (i * 0.3 - 0.1))
          }))
        ])
      ],
      true
    ),
  topoMano: () =>
    fundir(
      [
        { g: caps(0.05, 0.07), c: '#ffb0c0', p: [0, -0.07, 0] },
        { g: esf(0.09, 12, 8), c: '#ffb0c0', p: [0, -0.17, 0.01], s: [1.1, 0.85, 0.6] },
        ...[-1, 0, 1].map(i => ({
          g: cono(0.02, 0.07, 5),
          c: '#fff3ea',
          p: T(i * 0.05, -0.255, 0.02),
          r: T(Math.PI, 0, 0)
        }))
      ],
      true
    ),
  casco: () =>
    fundir(
      [
        {
          g: new THREE.SphereGeometry(0.245, 20, 9, 0, TAU, 0, Math.PI / 2),
          c: '#ffc21f',
          s: [1, 0.85, 1.05]
        },
        { g: cil(0.31, 0.315, 0.03, 22), c: '#ffb000', p: [0, 0.01, 0.03] },
        { g: rb(0.07, 0.035, 0.42, 0.015, 1), c: '#ffd95a', p: [0, 0.2, 0] },
        { g: cil(0.055, 0.062, 0.06, 12), c: '#d8dbe6', p: [0, 0.1, 0.245], r: [Math.PI / 2 - 0.2, 0, 0] },
        { g: esf(0.045, 10, 6), c: '#fffbd8', p: [0, 0.107, 0.27], s: [1, 1, 0.5] }
      ],
      true
    ),
  hoyito: () =>
    fundir(
      [
        {
          g: aro(0.42, 0.05, TAU, 26, 5),
          c: BLANCO,
          p: [0, 0.02, 0],
          r: [Math.PI / 2, 0, 0],
          s: [1, 1, 0.7]
        },
        {
          g: new THREE.CircleGeometry(0.41, sg(26, 12)),
          c: '#1a1226',
          p: [0, 0.022, 0],
          r: [-Math.PI / 2, 0, 0]
        },
        ...vuelta(9, (a, i) => ({
          g: caja(0.13, 0.1, 0.12),
          c: ['#8a5f43', '#6b4630', '#a87c5c'][i % 3],
          p: [Math.cos(a) * 0.53, 0.03, Math.sin(a) * 0.53],
          r: [i * 0.7, a, i * 0.4]
        }))
      ],
      true
    ),

  /* ---- Ranas: saltan de torre en torre ---- */
  rana: () =>
    fundir(
      [
        { g: esf(0.33, 20, 14), c: BLANCO, p: [0, 0.3, 0], s: [1.05, 0.82, 0.98] },
        ...dos(s => [
          { g: esf(0.125, 12, 9), c: BLANCO, p: T(s * 0.175, 0.54, 0.1) },
          { g: esf(0.035, 7, 5), c: '#b7e08a', p: T(s * 0.2, 0.46, -0.2), s: T(1, 0.6, 1) },
          { g: esf(0.028, 7, 5), c: '#b7e08a', p: T(s * 0.09, 0.53, -0.2), s: T(1, 0.6, 1) }
        ])
      ],
      true
    ),
  ranaDet: () =>
    fundir(
      [
        { g: esf(0.29, 18, 10), c: '#fff6d2', p: [0, 0.215, 0.055], s: [0.98, 0.72, 0.98] },
        {
          g: aro(0.19, 0.013, Math.PI, 18, 5),
          c: '#2c3a1c',
          p: [0, 0.335, 0.262],
          r: [-0.35, 0, Math.PI],
          s: [1, 0.5, 1]
        },
        ...dos(s => ({ g: esf(0.011, 5, 4), c: '#2c3a1c', p: [s * 0.035, 0.435, 0.29] }))
      ],
      true
    ),
  ranaPata: () =>
    fundir(
      [
        { g: esf(0.135, 12, 9), c: BLANCO, p: [0, 0, 0], s: [0.72, 0.8, 1.25] },
        { g: caps(0.045, 0.2, 8), c: BLANCO, p: [0.02, -0.09, -0.02], r: [1.1, 0, 0] },
        ...[-1, 0, 1].map(i => ({
          g: caps(0.026, 0.09, 6),
          c: '#ffe9a8',
          p: T(0.02 + i * 0.05, -0.145, 0.13),
          r: T(Math.PI / 2, 0, -i * 0.4)
        }))
      ],
      true
    ),
  ranaMano: () =>
    fundir(
      [
        { g: caps(0.038, 0.13, 7), c: BLANCO, p: [0, -0.075, 0] },
        ...[-1, 0, 1].map(i => ({ g: esf(0.026, 6, 5), c: '#ffe9a8', p: T(i * 0.04, -0.165, 0.035) }))
      ],
      true
    ),

  /* ---- Loritos ---- */
  loro: () =>
    fundir(
      [
        { g: esf(0.17, 16, 12), c: BLANCO, p: [0, 0.2, 0], s: [0.92, 1.12, 1] },
        { g: esf(0.14, 14, 10), c: BLANCO, p: [0, 0.38, 0.035] },
        ...[-1, 0, 1].map(i => ({
          g: esf(1, 7, 5),
          c: '#d8e0ee',
          p: T(i * 0.035, 0.11, -0.24 - (i ? 0 : 0.04)),
          r: T(0.55, i * 0.2, 0),
          s: T(0.032, 0.014, 0.15)
        })),
        ...[0, 1, 2].map(i => ({
          g: cono(0.02, 0.1, 5),
          c: '#ffffff',
          p: T(0, 0.525 - i * 0.02, 0.03 - i * 0.045),
          r: T(-0.35 - i * 0.4, 0, 0)
        }))
      ],
      true
    ),
  loroDet: () =>
    fundir(
      [
        { g: esf(0.13, 14, 9), c: '#fff4cf', p: [0, 0.185, 0.065], s: [0.85, 1.05, 0.9] },
        { g: cono(0.05, 0.12, 8), c: '#ffa51f', p: [0, 0.355, 0.195], r: [2.05, 0, 0] },
        { g: esf(0.05, 9, 6), c: '#ffb83f', p: [0, 0.378, 0.165] },
        ...dos(s => [
          { g: esf(0.04, 9, 7), c: BLANCO, p: T(s * 0.085, 0.415, 0.118), s: T(0.7, 1, 0.7) },
          { g: esf(0.023, 7, 6), c: NEGRO, p: T(s * 0.092, 0.417, 0.143) },
          { g: cil(0.011, 0.011, 0.07, 5), c: '#ff9a3a', p: T(s * 0.06, 0.02, 0.02) },
          { g: caja(0.05, 0.014, 0.085), c: '#ff9a3a', p: T(s * 0.06, -0.01, 0.04) }
        ])
      ],
      true
    ),
  ala: () =>
    fundir(
      [
        { g: esf(1, 10, 6), c: BLANCO, p: [0.13, 0, -0.01], s: [0.15, 0.024, 0.1] },
        ...[0, 1, 2].map(i => ({
          g: esf(1, 7, 5),
          c: ['#dfe6f2', '#f2f6ff', '#c9d4e6'][i],
          p: T(0.2 + i * 0.035, -0.004, -0.075 + i * 0.045),
          r: T(0, -0.25 + i * 0.12, 0),
          s: T(0.105, 0.015, 0.036)
        }))
      ],
      true
    ),

  /* ---- Ovejas nube ---- */
  nube: () =>
    fundir(
      [
        { g: esf(0.62, 18, 13), c: BLANCO, s: [1.12, 0.82, 1.35] },
        ...[
          [0.42, 0.28, 0.3, 0.4],
          [-0.44, 0.24, 0.25, 0.42],
          [0.0, 0.5, 0.1, 0.46],
          [0.4, 0.2, -0.42, 0.42],
          [-0.38, 0.26, -0.45, 0.44],
          [0.05, 0.42, -0.55, 0.42],
          [0.5, -0.12, -0.05, 0.36],
          [-0.52, -0.1, -0.08, 0.38],
          [0, 0.3, 0.62, 0.36],
          [0, -0.02, -0.86, 0.28]
        ].map(([x, y, z, r]) => ({ g: esf(r, 13, 10), c: BLANCO, p: T(x, y, z) }))
      ],
      true
    ),
  nubeDet: () =>
    fundir(
      [
        { g: esf(0.32, 18, 13), c: '#4b3f66', p: [0, 0.12, 0.98], s: [0.88, 1.02, 0.92] },
        ...dos(s => [
          {
            g: esf(0.15, 10, 7),
            c: '#5b4d7a',
            p: T(s * 0.37, 0.2, 0.92),
            r: T(0, 0, -s * 0.35),
            s: T(1.3, 0.5, 0.6)
          },
          {
            g: esf(0.09, 8, 6),
            c: '#ffb0c0',
            p: T(s * 0.385, 0.19, 0.965),
            r: T(0, 0, -s * 0.35),
            s: T(1.3, 0.4, 0.4)
          },
          ...[0.32, -0.5].map(z => ({ g: caps(0.085, 0.24, 8), c: '#4b3f66', p: T(s * 0.28, -0.5, z) }))
        ]),
        { g: esf(0.24, 12, 9), c: BLANCO, p: [0, 0.42, 0.93], s: [1.1, 0.7, 0.9] },
        ...dos(s => ({ g: esf(0.02, 6, 5), c: '#2a2140', p: [s * 0.055, 0.03, 1.265] }))
      ],
      true
    ),

  /* ---- cosas para tener en la mano: cuelgan de donde termina el brazo ---- */
  banderin: () => {
    const s = new THREE.Shape();
    s.moveTo(0, 0.14);
    s.lineTo(0.44, 0);
    s.lineTo(0, -0.14);
    return fundir([
      { g: cil(0.016, 0.016, 0.72, 6), c: BLANCO, p: [0, -0.5, 0] },
      {
        g: new THREE.ExtrudeGeometry(s, { depth: 0.018, bevelEnabled: false }),
        c: BLANCO,
        p: [0.01, -0.7, -0.009]
      },
      { g: caja(0.03, 0.28, 0.03), c: '#d8d4e4', p: [0.012, -0.7, 0] }
    ]);
  },
  dedo: () =>
    fundir(
      [
        { g: rb(0.28, 0.3, 0.11, 0.045, 2), c: BLANCO, p: [0, -0.42, 0] },
        { g: rb(0.095, 0.32, 0.1, 0.042, 2), c: BLANCO, p: [-0.075, -0.68, 0] },
        { g: rb(0.075, 0.17, 0.1, 0.034, 2), c: BLANCO, p: [0.17, -0.42, 0], r: [0, 0, 0.5] },
        ...[0, 1].map(i => ({
          g: caps(0.045, 0.03, 8),
          c: '#eeeaf6',
          p: T(0.02 + i * 0.078, -0.545, 0.012)
        })),
        { g: rb(0.12, 0.12, 0.02, 0.01, 1), c: '#d0cadf', p: [0, -0.4, 0.055] }
      ],
      true
    ),
  largavista: () =>
    fundir(
      [
        ...dos(s => [
          { g: cil(0.05, 0.066, 0.17, 12), c: '#2a2440', p: T(s * 0.066, 0, 0.06), r: T(Math.PI / 2, 0, 0) },
          { g: cil(0.056, 0.056, 0.02, 12), c: '#7fd0ff', p: T(s * 0.066, 0, 0.15), r: T(Math.PI / 2, 0, 0) },
          { g: aro(0.062, 0.012, TAU, 14, 5), c: '#ffc21f', p: T(s * 0.066, 0, 0.145) }
        ]),
        { g: caja(0.07, 0.04, 0.08), c: '#3a3252', p: [0, 0, 0.04] }
      ],
      true
    ),
  corneta: () =>
    fundir(
      [
        { g: cil(0.022, 0.03, 0.3, 9), c: BLANCO, p: [0, 0, 0.15], r: [Math.PI / 2, 0, 0] },
        {
          g: new THREE.CylinderGeometry(0.13, 0.03, 0.2, 16, 1, true),
          c: BLANCO,
          p: [0, 0, 0.39],
          r: [Math.PI / 2, 0, 0]
        },
        { g: aro(0.13, 0.016, TAU, 18, 5), c: '#ffd23f', p: [0, 0, 0.49] },
        { g: new THREE.CircleGeometry(0.12, 16), c: '#6a3a10', p: [0, 0, 0.44] }
      ],
      true
    )
};
export type Parte = keyof typeof PARTES;

/** Un personaje quieto en una sola malla, con sus colores ya aplicados */
export function posar(
  l: { q: Parte; c?: string; p?: T3; r?: T3; s?: number | T3 }[],
  extra: Pieza[] = []
): THREE.BufferGeometry {
  const pos: number[] = [];
  const nor: number[] = [];
  const col: number[] = [];
  const m = new THREE.Matrix4();
  const n = new THREE.Matrix3();
  const v = new THREE.Vector3();
  const k = new THREE.Color();
  const u = new THREE.Quaternion();
  const meter = (g: THREE.BufferGeometry) => {
    const P = g.attributes.position;
    const N = g.attributes.normal;
    const C = g.attributes.color;
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(m);
      pos.push(v.x, v.y, v.z);
      v.fromBufferAttribute(N, i).applyMatrix3(n).normalize();
      nor.push(v.x, v.y, v.z);
      col.push(C.getX(i) * k.r, C.getY(i) * k.g, C.getZ(i) * k.b);
    }

    g.dispose();
  };

  for (const { q, c, p, r, s = 1 } of l) {
    m.compose(
      new THREE.Vector3(...(p ?? [0, 0, 0])),
      u.setFromEuler(new THREE.Euler(...(r ?? [0, 0, 0]))),
      typeof s === 'number' ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s)
    );
    n.getNormalMatrix(m);
    k.set(c ?? '#ffffff');
    meter(PARTES[q]());
  }

  if (extra.length) {
    m.identity();
    n.identity();
    k.set('#ffffff');
    meter(fundir(extra, true));
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}
