import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { V3 } from '../tipos';
import { matCancha, normalesGolf } from './materiales';
import { posar } from './modelos';
import { matDeporte } from './pelotas';
import { Publico, Serpentina } from './personajes';
import { COLORES, type Tema } from './temas';
import { azar, caja, cil, clamp, cono, fundir, matColor, mezcla, soltar, TAU, type Pieza } from './util';

/* ------------------------------------------------------------------
   El hoyo 19: la ceremonia del final. Es una cancha más, con su pared, su
   borde y su piso de baldosas, y un hoyo gigante adelante. Las pelotas
   salen disparadas de ese hoyo y caen cada una en su torre, del último
   puesto al primero. Quien gana recibe la corona y levanta la copa.
   Unidad: metros de cancha. El público mira hacia -z, la cámara desde +z.
   ------------------------------------------------------------------ */

export interface Puesto3D {
  i: number;
  color: number;
  puesto: number;
  /** pelota de otro deporte */ piel?: number;
}
export interface Salvas {
  (p: V3, n: number, modo: 'lluvia' | 'canon' | 'cohete' | 'polvo', dir?: V3): void;
}
type T3 = [number, number, number];

/** Contornos de Bungee en milésimas: [avance, 'contorno|agujero'] */
const GLIFOS: Record<string, [number, string]> = {
  '1': [
    601,
    '526,0 84,0 57,9 48,36 48,157 57,184 84,193 196,193 196,527 104,527 77,536 68,563 68,684 77,711 104,720 394,720 421,711 430,684 430,193 526,193 553,184 562,157 562,36 553,9'
  ],
  '2': [
    639,
    '552,0 76,0 49,9 40,36 40,208 45,277 60,328 84,365 116,392 154,411 197,427 331,469 344,475 352,482 357,491 358,505 356,518 352,526 344,530 331,531 114,531 87,540 78,567 78,684 87,711 114,720 409,720 485,709 540,678 574,625 585,554 585,460 575,393 544,345 494,310 429,283 293,240 280,236 272,232 268,224 267,210 267,189 552,189 579,180 588,153 588,36 579,9'
  ],
  '3': [
    637,
    '85,189 336,189 356,191 367,198 372,208 374,219 374,246 372,257 367,266 356,273 336,275 166,275 139,284 130,311 130,418 139,445 166,454 271,454 291,456 302,463 307,473 309,484 309,499 307,510 302,520 291,527 271,529 85,529 58,538 49,565 49,684 58,711 85,720 364,720 436,710 488,682 518,636 528,577 528,519 525,484 515,453 497,428 469,411 529,396 568,368 588,324 595,266 595,166 583,97 546,44 485,11 401,0 85,0 58,9 49,36 49,153 58,180'
  ],
  H: [
    759,
    '260,0 105,0 78,9 69,36 69,684 78,711 105,720 260,720 287,711 296,684 296,467 463,467 463,684 472,711 499,720 654,720 681,711 690,684 690,36 681,9 654,0 499,0 472,9 463,36 463,258 296,258 296,36 287,9'
  ],
  Y: [
    705,
    '434,0 272,0 245,9 236,36 236,164 83,369 70,389 60,406 52,423 48,442 46,464 45,492 45,684 54,711 81,720 235,720 262,711 271,684 271,520 271,510 272,500 274,489 280,478 326,406 337,393 350,389 360,389 373,393 384,406 430,478 436,489 438,500 439,510 439,520 439,684 448,711 475,720 624,720 651,711 660,684 660,492 659,464 657,442 653,423 646,406 635,389 622,369 470,163 470,36 461,9'
  ],
  '9': [
    693,
    '409,272 352,261 282,257 202,262 140,277 97,302 68,338 52,383 47,437 47,533 53,590 71,640 105,680 158,710 233,729 335,735 419,731 486,720 538,703 578,680 605,650 622,616 632,577 635,533 635,205 630,148 613,98 583,57 538,26 474,6 389,0 159,0 132,9 123,36 123,154 132,181 159,190 346,190 377,193 396,202 406,219 409,250|409,458 409,517 406,532 398,544 378,551 342,554 305,551 285,544 276,532 273,517 273,458 276,444 285,432 305,425 342,422 378,425 398,432 406,444'
  ],
  O: [
    737,
    '679,189 678,159 673,131 666,106 654,82 638,60 618,41 599,28 577,17 552,8 524,0 503,-5 480,-8 455,-11 428,-13 399,-15 369,-15 339,-15 310,-13 283,-11 259,-9 236,-5 214,0 186,8 160,17 139,28 120,41 100,60 84,82 72,106 64,132 60,159 58,189 58,530 60,560 64,588 72,614 84,638 100,659 120,678 139,691 161,702 186,712 214,720 235,725 258,728 283,731 310,733 339,735 369,735 399,735 428,733 455,731 479,728 502,725 524,720 552,712 578,702 599,691 618,678 638,659 654,637 666,614 673,588 678,560 679,530|285,225 287,212 292,201 300,192 314,184 337,180 369,178 401,180 424,184 438,192 446,201 451,212 453,225 453,494 451,507 447,518 438,527 424,534 401,539 369,540 337,539 314,534 300,527 292,518 287,507 285,494'
  ]
};
const METAL = ['#ffbe1a', '#bcc6de', '#e0894a'];
const ALTO = [2.45, 1.72, 1.12];
const TINTA = '#2a1f45';
const BLANCO = '#ffffff';
const HZ = 3.05;
const RHOYO = 0.86;
const T_VUELO = 1.2;
const T_SUBE = 0.62;
const G = 16;
const cl = (a: THREE.ColorRepresentation, b: THREE.ColorRepresentation, k: number) =>
  new THREE.Color(a).lerp(new THREE.Color(b), k);
const rb = (x: number, y: number, z: number, r = 0.06, s = 2) => new RoundedBoxGeometry(x, y, z, s, r);
const suave = (t: number) => {
  t = clamp(t, 0, 1);
  return t * t * (3 - 2 * t);
};

const salto = (t: number) => {
  t = clamp(t, 0, 1) - 1;
  return 1 + t * t * (2.4 * t + 1.4);
};

/** Un texto en relieve, centrado y mirando a +z */
function relieve(txt: string, alto: number, hondo: number, bisel: number): THREE.BufferGeometry[] {
  const k = alto / 0.72;
  const l: THREE.BufferGeometry[] = [];
  let x = 0;
  for (const ch of txt) {
    if (ch === ' ') {
      x += 0.3;
      continue;
    }

    const [an, s] = GLIFOS[ch];
    const cs = s.split('|').map(c =>
      c.split(' ').map(q => {
        const [a, b] = q.split(',');
        return new THREE.Vector2((+a / 1000 + x) * k, (+b / 1000 - 0.36) * k);
      })
    );
    const f = new THREE.Shape(cs[0]);
    f.holes.push(...cs.slice(1).map(c => new THREE.Path(c)));
    l.push(
      new THREE.ExtrudeGeometry(f, {
        depth: hondo,
        bevelEnabled: true,
        bevelThickness: bisel * 0.7,
        bevelSize: bisel,
        bevelSegments: 1
      })
    );
    x += an / 1000 - 0.02;
  }

  for (const g of l) {
    g.translate((-x * k) / 2, 0, 0);
  }

  return l;
}

/** Le pone a una geometría lo que pide el material de la cancha (sin moco, sin hielo y sin agujero) */
function dePista(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const n = g.attributes.position.count;
  const a = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    a[i * 4 + 1] = a[i * 4 + 2] = 1e5;
  }

  g.setAttribute('aux', new THREE.BufferAttribute(a, 4));
  g.setAttribute('ih', new THREE.BufferAttribute(new Float32Array(n).fill(-9), 1));
  return g;
}

/** Borde gordo y claro alrededor de un rectángulo, como el de todas las torres */
const borde = (
  w: number,
  d: number,
  y: number,
  c: THREE.ColorRepresentation,
  a = 0.26,
  h = 0.24
): Pieza[] => [
  ...[-1, 1].map(s => ({ g: rb(w + 0.04, h, a), c, p: [0, y, s * (d / 2 - a / 2)] as T3 })),
  ...[-1, 1].map(s => ({ g: rb(a, h, d - a), c, p: [s * (w / 2 - a / 2), y, 0] as T3 }))
];

/* ---- cada pelota, con la misma cara que en el tablero ---- */
/** Cara, orejas o gorra de una pelota de radio 1. Las pupilas y los párpados van aparte */
function rostro(i: number, color: string, puesto: number): THREE.BufferGeometry {
  const osc = '#' + cl(color, '#1d1538', 0.62).getHexString();
  const claro = '#' + cl(color, '#1d1538', 0.34).getHexString();
  const en = (a: number, b: number, r = 1): T3 => [
    Math.sin(a) * Math.cos(b) * r,
    Math.sin(b) * r,
    Math.cos(a) * Math.cos(b) * r
  ];
  const ex: Pieza[] = [];
  if (i % 4 === 0) {
    for (const s of [-1, 1]) {
      ex.push(
        {
          g: cono(0.3, 0.62, 4),
          c: osc,
          p: [s * 0.52, 1, 0],
          r: [0, Math.PI / 4, -s * 0.38],
          s: [1, 1, 0.62]
        },
        {
          g: cono(0.17, 0.38, 4),
          c: '#ff9db0',
          p: [s * 0.515, 0.96, 0.09],
          r: [0.06, Math.PI / 4, -s * 0.38],
          s: [1, 1, 0.62]
        }
      );
    }
  } else if (i % 4 === 1) {
    ex.push(
      { g: new THREE.SphereGeometry(1.045, 36, 12, 0, TAU, 0, Math.PI * 0.34), c: osc },
      {
        g: new THREE.SphereGeometry(0.62, 24, 8),
        c: claro,
        p: [0, 0.5, 0.86],
        s: [1.12, 0.1, 0.95],
        r: [0.12, 0, 0]
      },
      { g: new THREE.TorusGeometry(0.918, 0.035, 6, 40), c: claro, p: [0, 0.5, 0], r: [Math.PI / 2, 0, 0] },
      { g: new THREE.SphereGeometry(0.1, 12, 8), c: claro, p: [0, 1.05, 0], s: [1, 0.6, 1] }
    );
  } else if (i % 4 === 2) {
    for (const s of [-1, 1]) {
      ex.push(
        { g: new THREE.SphereGeometry(0.33, 20, 14), c: osc, p: [s * 0.72, 0.78, -0.05], s: [1, 1, 0.6] },
        { g: new THREE.SphereGeometry(0.19, 16, 10), c: '#ffc9b8', p: [s * 0.73, 0.78, 0.1], s: [1, 1, 0.5] }
      );
    }
  } else {
    ex.push(
      { g: cono(0.42, 0.72, 22), c: osc, p: [0, 1.22, 0] },
      { g: new THREE.TorusGeometry(0.4, 0.075, 8, 26), c: claro, p: [0, 0.9, 0], r: [Math.PI / 2, 0, 0] },
      { g: new THREE.SphereGeometry(0.12, 12, 9), c: '#fff4d8', p: [0, 1.6, 0] }
    );
  }

  const gana = puesto === 1;
  const y = 0.14;
  return posar(
    [
      ...[-1, 1].flatMap(s => [
        { q: 'ojo' as const, p: en(s * 0.36, y, 0.945), r: [-y, s * 0.36, 0] as T3, s: 2.55 },
        {
          q: 'ceja' as const,
          c: osc,
          p: en(s * 0.37, y + (gana ? 0.43 : 0.39), 1.005),
          r: [-y - 0.3, s * 0.36, s * (gana ? -0.16 : -0.05)] as T3,
          s: 2.7
        },
        { q: 'cachete' as const, p: en(s * 0.66, -0.17, 0.975), r: [0.17, s * 0.66, 0] as T3, s: 2.9 }
      ]),
      {
        q: puesto <= 3 ? 'bRie' : 'bSon',
        p: en(0, puesto <= 3 ? -0.18 : -0.2, 0.985),
        r: [0.22, 0, 0],
        s: gana ? 3.3 : puesto <= 3 ? 2.8 : 2.9
      }
    ],
    ex
  );
}

const manopla = () =>
  fundir(
    [
      { g: new THREE.SphereGeometry(0.25, 18, 13), c: BLANCO, s: [0.95, 1, 0.82] },
      { g: new THREE.CapsuleGeometry(0.085, 0.12, 3, 9), c: BLANCO, p: [0.17, 0.1, 0.1], r: [0.5, 0, -0.7] },
      {
        g: new THREE.TorusGeometry(0.17, 0.07, 8, 20),
        c: '#e4e2f0',
        p: [0, -0.23, 0],
        r: [Math.PI / 2, 0, 0]
      }
    ],
    true
  );
const corona = () => {
  const l: Pieza[] = [
    { g: new THREE.CylinderGeometry(0.68, 0.6, 0.34, 28, 1, true), c: '#ffc21f' },
    { g: new THREE.CylinderGeometry(0.62, 0.55, 0.34, 28, 1, true), c: '#c9820e', s: [-1, 1, 1] },
    { g: new THREE.TorusGeometry(0.61, 0.07, 8, 32), c: '#ffb000', p: [0, -0.16, 0], r: [Math.PI / 2, 0, 0] },
    { g: new THREE.TorusGeometry(0.67, 0.035, 8, 32), c: '#ffe27a', p: [0, 0.17, 0], r: [Math.PI / 2, 0, 0] }
  ];
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6;
    const x = Math.sin(a) * 0.64;
    const z = Math.cos(a) * 0.64;
    l.push(
      { g: cono(0.21, 0.42, 4), c: '#ffc21f', p: [x, 0.36, z], r: [0, a + Math.PI / 4, 0] },
      { g: new THREE.SphereGeometry(0.1, 12, 9), c: BLANCO, p: [x * 1.02, 0.6, z * 1.02] },
      {
        g: rb(0.15, 0.15, 0.06, 0.02, 1),
        c: ['#ff3d5e', '#2f8cff', '#22c96a'][i % 3],
        p: [Math.sin(a) * 0.66, 0.01, Math.cos(a) * 0.66],
        r: [0, a, Math.PI / 4]
      }
    );
  }

  return fundir(l, true);
};

/** La copa: base de bloques con chapa, y una pelota de golf con la banderita del 1 adentro */
function copa(bandera: string): THREE.BufferGeometry {
  const o = '#ffbe1a';
  const o2 = '#e39a0c';
  const torno = (l: number[][]) =>
    new THREE.LatheGeometry(
      l.map(([x, y]) => new THREE.Vector2(x, y)),
      32
    );
  const f = new THREE.Shape();
  f.moveTo(0, 0);
  f.lineTo(0.42, 0);
  f.lineTo(0.33, 0.15);
  f.lineTo(0.42, 0.3);
  f.lineTo(0, 0.3);
  return fundir(
    [
      { g: rb(0.74, 0.2, 0.74, 0.04), c: TINTA, p: [0, 0.1, 0] },
      { g: rb(0.56, 0.16, 0.56, 0.04), c: '#3c2f62', p: [0, 0.27, 0] },
      { g: rb(0.36, 0.1, 0.04, 0.012, 1), c: '#ffe27a', p: [0, 0.1, 0.375] },
      {
        g: torno([
          [0, 0.34],
          [0.2, 0.34],
          [0.2, 0.39],
          [0.085, 0.46],
          [0.07, 0.58],
          [0.12, 0.64],
          [0.07, 0.7],
          [0.1, 0.76],
          [0.3, 0.84],
          [0.43, 1.02],
          [0.48, 1.3],
          [0.5, 1.36],
          [0.45, 1.36],
          [0.42, 1.28]
        ]),
        c: o
      },
      {
        g: new THREE.TorusGeometry(0.475, 0.035, 8, 36),
        c: '#ffe27a',
        p: [0, 1.36, 0],
        r: [Math.PI / 2, 0, 0]
      },
      ...[-1, 1].map(s => ({
        g: new THREE.TorusGeometry(0.2, 0.055, 8, 20, Math.PI * 1.15),
        c: o2,
        p: [s * 0.46, 1.1, 0] as T3,
        r: [0, 0, s > 0 ? -Math.PI * 0.6 : Math.PI * 0.45] as T3
      })),
      { g: rb(0.24, 0.24, 0.06, 0.03, 1), c: '#fff3c0', p: [0, 1.08, 0.43], r: [-0.22, 0, Math.PI / 4] },
      { g: new THREE.SphereGeometry(0.36, 28, 18), c: BLANCO, p: [0, 1.42, 0] },
      { g: cil(0.022, 0.022, 0.8, 8), c: BLANCO, p: [0, 2, 0] },
      {
        g: new THREE.ExtrudeGeometry(f, { depth: 0.04, bevelEnabled: false }),
        c: bandera,
        p: [0.015, 2.06, -0.02]
      }
    ],
    true
  );
}

/** Haz de luz: nace en la punta y se abre hacia -y. Se apaga hacia los bordes y hacia abajo */
const matHaz = (c: string) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { uC: { value: new THREE.Color(c) }, uK: { value: 0 } },
    vertexShader:
      'varying float vA; varying vec3 vN, vV; void main(){ vA = uv.y; vec4 p = modelViewMatrix * vec4( position, 1. ); vN = normalize( normalMatrix * normal ); vV = normalize( -p.xyz ); gl_Position = projectionMatrix * p; }',
    fragmentShader:
      'uniform vec3 uC; uniform float uK; varying float vA; varying vec3 vN, vV; void main(){ float b = pow( abs( dot( normalize( vN ), normalize( vV ) ) ), 1.6 ); gl_FragColor = vec4( uC, b * ( .1 + .5 * vA * vA ) * smoothstep( 0., .18, vA ) * uK ); }'
  });

interface Torre {
  g: THREE.Group;
  h: number;
  t0: number;
  x: number;
  polvo: boolean;
}

interface Muneco {
  i: number;
  g: THREE.Group;
  pup: THREE.Mesh;
  par: THREE.Mesh;
  mano: THREE.Group[];
  corona?: THREE.Mesh;
  copa?: THREE.Mesh;
  r: number;
  x: number;
  z: number;
  piso: number;
  sale: number;
  cae: number;
  salio: boolean;
  cayo: boolean;
  f: number;
  puesto: number;
  abajo: boolean;
  guino: number;
}

export class Podio3D {
  g = new THREE.Group();
  t = 0;
  /** cuándo cae quien ganó, y cuándo entra la tabla */ gran = 0;
  fin = 0;
  private m: Muneco[] = [];
  private torres: Torre[] = [];
  private pub: Publico;
  private serp: Serpentina;
  private luces!: THREE.InstancedMesh;
  private haces: { g: THREE.Group; m: THREE.ShaderMaterial; x: number }[] = [];
  private canon: { g: THREE.Group; tubo: THREE.Group; s: number; atras: number }[] = [];
  private lluvia = 0;
  private rafaga = 0;
  private cohete = 0;
  private ojo = new THREE.Vector3();
  private mira = new THREE.Vector3();
  private primera = true;
  private libre = { x: 0, y: 0 };
  private k = new THREE.Color();
  private v = new THREE.Vector3();
  private redoblo = false;

  constructor(
    l: Puesto3D[],
    private tema: Tema,
    semilla: number,
    private alCaer: (puesto: number, p: V3) => void,
    private suena: (q: 'sale' | 'sube' | 'redoble' | 'salva') => void
  ) {
    const az = azar(semilla * 71 + 3);
    const mat = matColor({ roughness: 0.42 });
    const pared = matCancha('pared', { roughness: 0.5 });
    const piso = matCancha('piso', { roughness: 0.46 });
    const claro = '#' + cl(tema.pared, '#ffffff', 0.66).getHexString();
    const malla = (g: THREE.BufferGeometry, m: THREE.Material, donde: THREE.Object3D = this.g) => {
      const q = new THREE.Mesh(g, m);
      q.castShadow = q.receiveShadow = true;
      donde.add(q);
      return q;
    };

    // --- la plataforma: torre de la cancha con un hoyo gigante de verdad ---
    const W = 15.4;
    const D = 8.8;
    const H = 34;
    const pz: Pieza[] = [
      ...[-1, 1].map(s => ({
        g: rb(W, H, 0.5, 0.1),
        c: tema.pared,
        p: [0, -H / 2 + 0.02, s * (D / 2 - 0.25)] as T3
      })),
      ...[-1, 1].map(s => ({
        g: rb(0.5, H, D, 0.1),
        c: tema.pared,
        p: [s * (W / 2 - 0.25), -H / 2 + 0.02, 0] as T3
      }))
    ];
    for (let i = 0; i < 15; i++) {
      const e = 0.5 + az() * 1;
      pz.push({
        g: rb(e, e, e, 0.05),
        c: cl(tema.pared, '#ffffff', az() * 0.22),
        p: [-7 + az() * 14, -1.4 - az() * 7, D / 2 - 0.1 + (az() - 0.5) * 0.3]
      });
    }

    malla(dePista(fundir(pz, true)), pared);
    malla(fundir(borde(W + 0.1, D + 0.1, 0.1, claro, 0.34, 0.34), true), mat);
    const pl = new THREE.Shape(
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1]
      ].map(([a, b]) => new THREE.Vector2(a * (W / 2 - 0.2), b * (D / 2 - 0.2)))
    );
    const hueco = new THREE.Path();
    hueco.absarc(0, -HZ, RHOYO, 0, TAU, true);
    pl.holes.push(hueco);
    malla(
      dePista(fundir([{ g: new THREE.ShapeGeometry(pl, 40), c: tema.piso, r: [-Math.PI / 2, 0, 0] }], true)),
      piso
    ).castShadow = false;
    const aro: Pieza[] = [
      {
        g: new THREE.TorusGeometry(RHOYO + 0.05, 0.075, 10, 56),
        c: BLANCO,
        p: [0, 0.03, HZ],
        r: [Math.PI / 2, 0, 0],
        s: [1, 1, 0.7]
      }
    ];
    for (let i = 0; i < 28; i++) {
      const a = (i * TAU) / 28;
      aro.push({
        g: caja(0.2, 0.03, 0.1),
        c: BLANCO,
        p: [Math.cos(a) * 1.28, 0.016, HZ + Math.sin(a) * 1.28],
        r: [0, -a + Math.PI / 2, 0]
      });
    }

    malla(fundir(aro, true), mat);
    const vaso = malla(
      fundir(
        [
          {
            g: new THREE.CylinderGeometry(RHOYO, RHOYO, 1.7, 48, 1, true),
            c: cl(tema.piso, '#120b22', 0.55),
            p: [0, -0.85, HZ]
          },
          { g: new THREE.CircleGeometry(RHOYO, 40), c: '#120b22', p: [0, -1.7, HZ], r: [-Math.PI / 2, 0, 0] }
        ],
        true
      ),
      matColor({ side: THREE.DoubleSide, roughness: 0.8 })
    );
    vaso.castShadow = false;
    // --- el arco: dos pilares, un travesaño con luces y el cartel del hoyo 19 ---
    const AZ = -2.95;
    const AY = 6.75;
    const PX = 6.05;
    const arco: Pieza[] = [];
    const bul: V3[] = [];
    for (const s of [-1, 1]) {
      arco.push({ g: rb(1.15, AY + 0.1, 1.15, 0.07), c: tema.pared, p: [s * PX, AY / 2, AZ] });
    }

    arco.push({ g: rb(PX * 2 + 1.7, 1.05, 1.3, 0.08), c: tema.pared, p: [0, AY + 0.5, AZ] });
    malla(dePista(fundir(arco, true)), pared);
    const deco: Pieza[] = [
      ...borde(PX * 2 + 1.9, 1.5, AY + 1.08, claro, 0.3, 0.22),
      { g: rb(PX * 2 + 1.5, 0.08, 1.1, 0.03), c: tema.piso, p: [0, AY + 1.04, AZ] }
    ];
    for (const p of deco.slice(0, 4)) {
      p.p = [p.p![0], p.p![1], p.p![2] + AZ];
    }

    for (const s of [-1, 1]) {
      deco.push(
        { g: rb(1.55, 0.3, 1.55, 0.08), c: claro, p: [s * PX, 0.17, AZ] },
        { g: rb(1.42, 0.22, 1.42, 0.07), c: claro, p: [s * PX, AY - 0.12, AZ] },
        { g: new THREE.SphereGeometry(0.52, 28, 18), c: BLANCO, p: [s * (PX + 0.1), AY + 1.6, AZ] }
      );
    }

    deco.push(
      { g: rb(5.7, 1.72, 0.5, 0.12), c: TINTA, p: [0, AY + 0.62, AZ + 0.74] },
      { g: rb(5.42, 1.44, 0.5, 0.1), c: BLANCO, p: [0, AY + 0.62, AZ + 0.8] },
      ...relieve('HOYO 19', 0.86, 0.12, 0.035).map(g => ({
        g,
        c: tema.bandera,
        p: [0, AY + 0.62, AZ + 1.05] as T3
      }))
    );
    malla(fundir(deco, true), mat);
    for (let i = 0; i < 9; i++) {
      for (const s of [-1, 1]) {
        if (i > 0) {
          bul.push({ x: s * (2.85 + i * 0.44), y: AY + 0.5, z: AZ + 0.7 });
        }
      }
    }

    for (let i = 0; i < 9; i++) {
      for (const s of [-1, 1]) {
        bul.push({ x: s * PX, y: 0.85 + i * 0.68, z: AZ + 0.62 });
      }
    }

    this.luces = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.13, 12, 8),
      new THREE.MeshStandardMaterial({ roughness: 0.3, emissive: '#ffffff', emissiveIntensity: 0.12 }),
      bul.length
    );
    const o = new THREE.Object3D();
    bul.forEach((b, i) => {
      o.position.set(b.x, b.y, b.z);
      o.updateMatrix();
      this.luces.setMatrixAt(i, o.matrix);
      this.luces.setColorAt(i, this.k.set('#ffffff'));
    });
    this.g.add(this.luces);
    // reflectores colgados del travesaño: siguen a quien va a caer
    const foco = fundir(
      [
        { g: cil(0.2, 0.34, 0.5, 18), c: TINTA, p: [0, 0.1, 0] },
        { g: new THREE.TorusGeometry(0.33, 0.05, 8, 22), c: claro, p: [0, -0.15, 0], r: [Math.PI / 2, 0, 0] },
        { g: new THREE.CircleGeometry(0.31, 20), c: '#fff6cf', p: [0, -0.14, 0], r: [Math.PI / 2, 0, 0] },
        { g: rb(0.12, 0.4, 0.12, 0.03), c: TINTA, p: [0, 0.42, 0] }
      ],
      true
    );
    const hz = new THREE.ConeGeometry(0.17, 1, 28, 1, true).translate(0, -0.5, 0);
    for (const x of [-4.1, -1.9, 1.9, 4.1]) {
      const g = new THREE.Group();
      const m = matHaz('#fff3c4');
      const c = new THREE.Mesh(hz, m);
      const f = new THREE.Mesh(foco, mat);
      c.name = 'haz';
      c.position.y = -0.1;
      g.position.set(x, AY - 0.42, AZ + 0.3);
      f.castShadow = true;
      g.add(f, c);
      this.g.add(g);
      this.haces.push({ g, m, x });
    }

    // --- cañones de papel picado ---
    const tubo = fundir(
      [
        { g: new THREE.CylinderGeometry(0.46, 0.36, 1.5, 24, 1, true), c: tema.mec[0], p: [0, 0.55, 0] },
        {
          g: new THREE.CylinderGeometry(0.38, 0.3, 1.5, 24, 1, true),
          c: '#33203f',
          p: [0, 0.55, 0],
          s: [-1, 1, 1]
        },
        ...[0.2, 0.75].map(y => ({
          g: new THREE.CylinderGeometry(0.375 + y * 0.07, 0.36 + y * 0.065, 0.22, 24, 1, true),
          c: BLANCO,
          p: [0, y, 0] as T3,
          s: 1.02
        })),
        {
          g: new THREE.TorusGeometry(0.44, 0.07, 8, 28),
          c: '#ffbe1a',
          p: [0, 1.3, 0],
          r: [Math.PI / 2, 0, 0]
        },
        { g: new THREE.SphereGeometry(0.38, 20, 12), c: tema.mec[0], p: [0, -0.2, 0] }
      ],
      true
    );
    const cure = fundir(
      [
        { g: rb(1, 0.5, 0.9, 0.07), c: claro, p: [0, 0.32, 0] },
        ...[-1, 1].flatMap(s => [
          {
            g: cil(0.42, 0.42, 0.16, 26),
            c: BLANCO,
            p: [s * 0.58, 0.42, 0] as T3,
            r: [0, 0, Math.PI / 2] as T3
          },
          {
            g: cil(0.18, 0.18, 0.2, 16),
            c: tema.mec[0],
            p: [s * 0.59, 0.42, 0] as T3,
            r: [0, 0, Math.PI / 2] as T3
          }
        ])
      ],
      true
    );
    for (const s of [-1, 1]) {
      const g = new THREE.Group();
      const tu = new THREE.Group();
      malla(cure, mat, g);
      malla(tubo, mat, tu);
      tu.position.y = 0.72;
      g.add(tu);
      g.position.set(s * 6.2, 0, 1.15);
      g.rotation.y = -s * 0.35;
      this.g.add(g);
      this.canon.push({ g, tubo: tu, s, atras: 0 });
    }

    // --- torres con el resto del público ---
    const lug: V3[] = [];
    const tz: Pieza[] = [];
    for (const [x, z, y, w] of [
      [-10.6, -1.6, -1.4, 3],
      [10.6, -1.8, -1, 3],
      [-10.2, -6.6, 1.1, 3.4],
      [10.4, -7, 1.6, 3.4],
      [-4.2, -9, 1.6, 3.4],
      [4.4, -9.4, 1.1, 3.4],
      [-14.6, -4.6, 0.2, 3.2],
      [14.8, -4.8, 0.6, 3.2]
    ]) {
      const c = tema.mono[(az() * 3) | 0];
      const n = cl(c, '#ffffff', 0.4);
      tz.push(
        { g: rb(w, 40, w, 0.1), c, p: [x, y - 20.02, z] },
        { g: rb(w + 0.12, 0.26, w + 0.12, 0.07), c: n, p: [x, y - 0.08, z] }
      );
      lug.push({ x, y: y + 0.06, z });
    }

    malla(dePista(fundir(tz, true)), pared);
    this.pub = new Publico(lug, [], semilla, tema);
    this.pub.reaccionar('festejo', 1e6);
    this.serp = new Serpentina({ x: 0, y: -1, z: -31 }, 24, 6, tema.bicho);
    this.g.add(this.pub.g, this.serp.g);

    // --- el orden: primero quienes no llegan al podio, después 3.º, 2.º y, con redoble, quien ganó ---
    const X = [0, -3.05, 3.05];
    const lado = [-1.95, 1.95, -4.6, 4.6, -5.95];
    const hay = [...new Set(l.slice(0, 3).map(q => q.puesto))].sort((a, b) => b - a);
    const resto = l.length > 3 ? 1.1 : 0;
    const turno = new Map(
      hay.map((p, k) => [
        p,
        (l.length > 1 ? 1 : 0.5) +
          resto +
          k * 1.45 +
          (p === 1 && l.length > 1 ? (hay.length > 1 ? 1.65 : 0.9) : 0)
      ])
    );
    this.gran = turno.get(1)! + T_VUELO;
    this.fin = this.gran + 2.2;
    const esf = new THREE.SphereGeometry(1, 48, 32);
    const guante = manopla();
    const gm = matColor({ roughness: 0.35 });
    const oro = matColor({ roughness: 0.22, metalness: 0.38 });
    const pu = posar(
      [-1, 1].map(s => ({
        q: 'pupila' as const,
        p: [Math.sin(s * 0.36) * 1.045, 0.165, Math.cos(s * 0.36) * 1.045] as T3,
        r: [-0.14, s * 0.36, 0] as T3,
        s: 2.5
      }))
    );
    l.forEach((q, k) => {
      const enTorre = k < 3;
      const r = enTorre ? [0.76, 0.68, 0.64][k] : 0.44;
      const h = enTorre ? ALTO[q.puesto - 1] : 0.1;
      const x = enTorre ? X[k] : lado[k - 3];
      const z = enTorre ? -0.35 : 3.35;
      const sale = enTorre ? turno.get(q.puesto)! : 0.5 + (k - 3) * 0.2;
      const c3 = COLORES[q.color][1];
      const c = new THREE.Color(c3);
      if (enTorre) {
        const g = new THREE.Group();
        const me = METAL[q.puesto - 1];
        const lm = cl(me, '#ffffff', 0.55);
        const w = 2.85;
        const d = 2.6;
        const pl = Math.min(1.45, h - 0.22);
        const cy = h - 0.12 - pl / 2 - 0.02;
        malla(
          dePista(fundir([{ g: rb(w, h + 1, d, 0.08), c: me, p: [0, (h - 1) / 2 - 0.02, 0] }], true)),
          pared,
          g
        );
        malla(
          dePista(
            fundir(
              [
                {
                  g: new THREE.PlaneGeometry(w - 0.3, d - 0.3),
                  c: tema.piso,
                  p: [0, h + 0.02, 0],
                  r: [-Math.PI / 2, 0, 0]
                }
              ],
              true
            )
          ),
          piso,
          g
        ).castShadow = false;
        const f: Pieza[] = borde(w + 0.08, d + 0.08, h + 0.05, lm, 0.24, 0.24);
        f.push(
          { g: rb(pl + 0.14, pl + 0.14, 0.2, 0.09), c: TINTA, p: [0, cy, d / 2 + 0.02] },
          { g: rb(pl, pl, 0.2, 0.08), c: BLANCO, p: [0, cy, d / 2 + 0.08] },
          ...relieve(String(q.puesto), pl * 0.66, 0.08, 0.025).map(e => ({
            g: e,
            c: TINTA,
            p: [0, cy, d / 2 + 0.18] as T3
          }))
        );
        if (q.puesto === 1) {
          for (const a of [-1, 1]) {
            for (const b of [-1, 1]) {
              f.push({
                g: rb(0.36, 0.36, 0.36, 0.06),
                c: '#ffe27a',
                p: [a * (w / 2 - 0.02), h + 0.07, b * (d / 2 - 0.02)]
              });
            }
          }
        }

        malla(fundir(f, true), mat, g);
        g.position.set(x, -h - 0.4, z);
        this.g.add(g);
        this.torres.push({ g, h, t0: sale - T_SUBE + 0.05, x, polvo: false });
      } else {
        malla(fundir([{ g: rb(1.1, 0.1, 1.1, 0.03), c: BLANCO, p: [x, 0.05, z] }], true), mat);
      }

      const g = new THREE.Group();
      const b = new THREE.Mesh(
        esf,
        q.piel !== undefined
          ? matDeporte(q.piel, c)
          : new THREE.MeshPhysicalMaterial({
              color: c,
              roughness: 0.32,
              clearcoat: 0.6,
              clearcoatRoughness: 0.2,
              normalMap: normalesGolf(),
              emissive: c,
              emissiveIntensity: 0.08
            })
      );
      const pup = new THREE.Mesh(pu, gm);
      b.castShadow = true;
      const ca = new THREE.Mesh(rostro(q.i, c3, q.puesto), gm);
      const par = new THREE.Mesh(
        posar(
          [-1, 1].map(s => ({
            q: 'parpado' as const,
            c: '#' + cl(c3, '#1d1538', 0.22).getHexString(),
            p: [Math.sin(s * 0.36) * 0.945, 0.135, Math.cos(s * 0.36) * 0.945] as T3,
            r: [-0.14, s * 0.36, 0] as T3,
            s: 2.62
          }))
        ),
        gm
      );
      ca.castShadow = true;
      par.visible = false;
      g.add(b, ca, pup, par);
      const mano = [-1, 1].map(s => {
        const n = new THREE.Group();
        const e = new THREE.Mesh(guante, gm);
        e.scale.x = -s;
        e.castShadow = true;
        n.add(e);
        g.add(n);
        return n;
      });
      const mu: Muneco = {
        i: q.i,
        g,
        pup,
        par,
        mano,
        r,
        x,
        z,
        piso: h + (enTorre ? 0.02 : 0) + r,
        sale,
        cae: sale + T_VUELO,
        salio: false,
        cayo: false,
        f: az() * 9,
        puesto: q.puesto,
        abajo: !enTorre,
        guino: 1 + az() * 3
      };
      if (q.puesto === 1) {
        mu.corona = new THREE.Mesh(corona(), oro);
        mu.copa = new THREE.Mesh(copa(tema.bandera), oro);
        mu.corona.castShadow = mu.copa.castShadow = true;
        mu.copa.scale.setScalar(0.001);
        mano[1].add(mu.copa);
        mu.copa.position.set(0, 0.12, 0.04);
        g.add(mu.corona);
      }

      g.scale.setScalar(r);
      g.visible = false;
      this.g.add(g);
      this.m.push(mu);
    });
  }

  /** Punto arriba de la cabeza de cada jugador, para su cartel. Vacío mientras no apareció */
  cabezas(): { i: number; p: V3; abajo: boolean }[] {
    return this.m
      .filter(m => m.cayo && this.t > m.cae + 0.25)
      .map(m => ({
        i: m.i,
        abajo: m.abajo,
        p: m.abajo
          ? { x: m.x, y: 0, z: m.z + 0.62 }
          : { x: m.x, y: m.piso + m.r * (m.puesto === 1 ? 2.25 : 1.75) + 0.1, z: m.z }
      }));
  }

  get listo() {
    return this.t >= this.fin;
  }

  /** Va derecho al final, con todos en su lugar */
  saltar() {
    if (this.t < this.gran - 0.05) {
      this.t = this.gran - 0.05;
    } else if (this.t < this.fin) {
      this.t = this.fin;
    }

    for (const m of this.m) {
      if (m.puesto > 1 && this.t > m.cae) {
        m.salio = true;
      }
    }

    this.redoblo = true;
  }

  actualizar(dt: number, reloj: number, salva: Salvas) {
    this.t += dt;
    const T = this.t;
    const gran = T > this.gran;
    const blanco = this.v;
    for (const q of this.torres) {
      const u = (T - q.t0) / T_SUBE;
      const k = salto(u);
      q.g.position.y = mezcla(-q.h - 0.4, 0, k);
      q.g.visible = u > 0;
      if (u > 0 && !q.polvo) {
        q.polvo = true;
        this.suena('sube');
        for (const a of [-1, 0, 1]) {
          salva({ x: q.x + a, y: 0.1, z: 1.1 }, 7, 'polvo');
        }
      }
    }

    if (!this.redoblo && this.m.length > 1 && T > this.gran - T_VUELO - 0.9) {
      this.redoblo = true;
      this.suena('redoble');
    }

    for (const m of this.m) {
      const t = T - m.sale;
      if (t < 0) {
        m.g.visible = false;
        continue;
      }

      m.g.visible = true;
      if (!m.salio) {
        m.salio = true;
        this.suena('sale');
        salva({ x: 0, y: 0.1, z: HZ }, 16, 'polvo');
      }

      let x = m.x;
      let y = 0;
      let z = m.z;
      let gx = 0;
      let gy = 0;
      let sq = 1;
      const e = T - m.cae;
      if (e < 0) {
        // en el aire: sale del hoyo gigante y cae en su lugar dando vueltas
        const y0 = -1.3;
        const y1 = m.piso;
        const vy = (y1 - y0 + 0.5 * G * T_VUELO * T_VUELO) / T_VUELO;
        const s = clamp((t - 0.16) / (T_VUELO - 0.16), 0, 1);
        x = m.x * s;
        z = mezcla(HZ, m.z, s);
        y = y0 + vy * t - 0.5 * G * t * t - m.piso;
        gx = -TAU * (1 - suave(t / T_VUELO)) * 1;
        sq = 1 + 0.16 * clamp(1 - t * 3, 0, 1);
      } else {
        if (!m.cayo) {
          m.cayo = true;
          this.alCaer(m.puesto, { x: m.x, y: m.piso - m.r, z: m.z });
          if (m.puesto === 1) {
            for (const c of this.canon) {
              c.atras = 1;
              this.tirar(c, 60, salva);
            }

            this.suena('salva');
            this.rafaga = 2.6;
            this.cohete = 0.5;
          }
        }

        const viva = !m.abajo;
        const per = m.puesto === 1 ? 0.7 : viva ? 0.8 + m.puesto * 0.04 : 1.05;
        const k = e / per;
        const u = k % 1;
        const amp =
          (m.puesto === 1 ? 0.62 : viva ? 0.4 : 0.2) *
          clamp(e * 1.1 + 0.15, 0, 1) *
          (m.puesto === 1 && e < 1.3 ? 0.35 : 1);
        y = 4 * u * (1 - u) * amp;
        sq = 1 + (u < 0.14 ? -(0.14 - u) * 1.3 : u > 0.9 ? -(u - 0.9) : 0.04) - Math.max(0, 0.2 - e) * 0.8;
        if (viva && Math.floor(k) % 5 === 4 && m.puesto !== 1) {
          gy = suave(u) * TAU;
        }
      }

      m.g.position.set(x, m.piso + y - (1 - sq) * m.r, z);
      m.g.rotation.set(gx, gy + Math.sin(T * 1.5 + m.f) * 0.2, Math.sin(T * 2.9 + m.f) * 0.07);
      m.g.scale.set(m.r * (2 - sq), m.r * sq, m.r * (2 - sq));
      // ojos: miran a quien va cayendo y después a la cámara; pestañean
      const ot = this.m.find(q => q !== m && T > q.sale && T < q.cae);
      const mx = ot
        ? clamp((ot.g.position.x - x) * 0.02, -0.07, 0.07)
        : gran && m.puesto > 1 && Math.sin(T * 0.7 + m.f) > 0.2
          ? clamp(-x * 0.03, -0.07, 0.07)
          : Math.sin(T * 0.9 + m.f) * 0.025;
      m.pup.position.set(mx, ot ? 0.05 : 0, 0);
      if ((m.guino -= dt) < -0.12) {
        m.guino = 1.4 + Math.random() * 3;
      }

      m.par.visible = m.guino < 0;
      this.manos(m, e, T);
    }

    if (gran) {
      if ((this.lluvia -= dt) <= 0) {
        this.lluvia = 0.1;
        salva(
          { x: (Math.random() - 0.5) * 15, y: 8.6 + Math.random(), z: -2 + Math.random() * 5.5 },
          2,
          'lluvia'
        );
      }

      if ((this.rafaga -= dt) <= 0) {
        this.rafaga = 3 + Math.random() * 1.8;
        const c = this.canon[Math.random() < 0.5 ? 0 : 1];
        c.atras = 1;
        this.tirar(c, 34, salva);
      }

      if ((this.cohete -= dt) <= 0 && T < this.gran + 14) {
        this.cohete = 0.75 + Math.random() * 0.9;
        salva(
          { x: (Math.random() - 0.5) * 20, y: 8 + Math.random() * 4.5, z: -10 - Math.random() * 5 },
          56,
          'cohete'
        );
      }
    }

    for (const c of this.canon) {
      c.atras = Math.max(0, c.atras - dt * 2.4);
      const k = c.atras * c.atras;
      c.tubo.rotation.z = c.s * 0.42;
      c.tubo.scale.set(1 + k * 0.16, 1 - k * 0.3, 1 + k * 0.16);
      c.g.position.x = c.s * (6.2 + k * 0.22);
    }

    // luces del arco: corren antes, titilan todas cuando hay ganador
    const col = this.tema.mec;
    const n = this.luces.count;
    for (let i = 0; i < n; i++) {
      const on = gran ? (Math.floor(T * 5) + (i >> 1)) % 2 === 0 : ((i >> 1) - Math.floor(T * 14)) % 6 === 0;
      this.k.set(on ? '#ffe9a0' : i % 4 < 2 ? col[0] : '#ffffff').multiplyScalar(on ? 2.3 : 0.82);
      this.luces.setColorAt(i, this.k);
    }

    this.luces.instanceColor!.needsUpdate = true;
    const sig = this.m
      .filter(m => !m.abajo && T > m.sale - 1 && T < m.cae + 0.9)
      .sort((a, b) => a.puesto - b.puesto)[0];
    for (const h of this.haces) {
      const vaga = !sig || (T < this.gran - 0.2 && sig.puesto === 1 && T < sig.sale);
      const gana = this.m.filter(m => m.puesto === 1);
      const d = gran ? gana[h.x < 0 ? 0 : gana.length - 1] : sig;
      if (vaga && !gran) {
        blanco.set(Math.sin(T * 1.9 + h.x) * 4.6, 1, 0.6 + Math.cos(T * 1.3 + h.x * 2) * 1.5);
      } else {
        blanco.set(d!.x, gran ? ALTO[0] : 1.2, d!.z + 0.1);
      }

      const dx = blanco.x - h.g.position.x;
      const dy = blanco.y - h.g.position.y;
      const dz = blanco.z - h.g.position.z;
      const L = Math.hypot(dx, dy, dz);
      const s = Math.min(1, dt * 7);
      this.ojo.set(-dx / L, -dy / L, -dz / L);
      const q = new THREE.Quaternion().setFromUnitVectors(Podio3D.ARRIBA, this.ojo);
      if (this.primera) {
        h.g.quaternion.copy(q);
      } else {
        h.g.quaternion.slerp(q, s);
      }

      const c = h.g.getObjectByName('haz')!;
      c.scale.set(6.4, L + 1.1, 6.4);
      h.m.uniforms.uK.value = mezcla(
        h.m.uniforms.uK.value,
        T < 0.4 ? 0 : gran ? 0.5 : 0.85,
        Math.min(1, dt * 3)
      );
    }

    this.pub.actualizar(dt, reloj, { x: 0, y: 1.5, z: 0 });
    this.serp.actualizar(dt, reloj);
  }

  private static ARRIBA = new THREE.Vector3(0, 1, 0);

  private tirar(c: Podio3D['canon'][0], n: number, salva: Salvas) {
    const d = { x: -c.s * 3.6, y: 5.5, z: 0.6 };
    salva({ x: c.s * 5.65, y: 1.95, z: 1.2 }, n, 'canon', d);
  }

  /** Manos sueltas, como las de la gente del fondo: vuelan abiertas, aplauden, y quien gana levanta la copa */
  private manos(m: Muneco, e: number, T: number) {
    const [a, b] = m.mano;
    if (e < 0) {
      a.position.set(-1.25, 0.55, 0);
      b.position.set(1.25, 0.55, 0);
      a.rotation.z = 0.7;
      b.rotation.z = -0.7;
      if (m.corona) {
        m.corona.visible = false;
      }

      if (m.copa) {
        m.copa.visible = false;
      }

      return;
    }

    if (m.puesto === 1) {
      const k = suave((e - 0.75) / 0.5);
      const w = Math.sin(T * 7 + m.f);
      a.position.set(-1.22 - w * 0.06, mezcla(0.1, 0.72, k) + w * 0.1, 0.3);
      a.rotation.set(0, 0, 0.5 + w * 0.35);
      b.position.set(1.24, mezcla(-0.1, 0.62, k) + Math.sin(T * 4.5) * 0.05, 0.38);
      b.rotation.set(0, 0, -0.12 + Math.sin(T * 2.2) * 0.06);
      m.copa!.visible = e > 0.7;
      m.copa!.scale.setScalar(Math.max(0.001, salto((e - 0.75) / 0.45) * 1.02));
      m.copa!.rotation.y = T * 1.1;
      const c = m.corona!;
      const u = clamp((e - 0.1) / 0.5, 0, 1);
      const alto = m.i % 4 === 3 ? 1.12 : m.i % 4 === 1 ? 1.12 : 1.02;
      const bo = e > 0.6 && e < 0.95 ? Math.sin(((e - 0.6) / 0.35) * Math.PI) * 0.16 : 0;
      c.visible = e > 0.1;
      c.position.set(0, alto + 5 * (1 - u * u) + bo, 0);
      c.rotation.set(0, (1 - u) * 6 + 0.3, -0.08);
      c.scale.setScalar(m.i % 4 === 2 ? 0.88 : 1);
    } else {
      const ap = Math.abs(Math.sin(T * (m.abajo ? 6 : 7) + m.f));
      const y = -0.62;
      a.position.set(-0.2 - ap * 0.72, y + ap * 0.12, 1.02 - ap * 0.2);
      b.position.set(0.2 + ap * 0.72, y + ap * 0.12, 1.02 - ap * 0.2);
      a.rotation.set(-0.5, 0, -0.9 + ap * 0.5);
      b.rotation.set(-0.5, 0, 0.9 - ap * 0.5);
    }
  }

  /** Cámara: baja del cielo, se arrima a cada torre y se abre al final. libre: qué parte de la pantalla tapa la tabla */
  camara(c: THREE.PerspectiveCamera, w: number, h: number, libre: { x: number; y: number }, dt: number) {
    const T = this.t;
    const tv = Math.tan((c.fov * Math.PI) / 360);
    const s = this.primera ? 1 : 1 - Math.exp(-dt * 3.2);
    this.libre.x += (libre.x - this.libre.x) * s;
    this.libre.y += (libre.y - this.libre.y) * s;
    const L = this.libre;
    const asp = w / h;
    const cerca = this.m
      .filter(m => !m.abajo && T > m.sale + 0.1 && T < m.cae + (m.puesto === 1 ? 1.7 : 0.75))
      .sort((a, b) => a.puesto - b.puesto)[0];
    const ent = 1 - Math.pow(1 - clamp(T / 1.6, 0, 1), 3);
    const entra =
      Math.max(
        3.95 / (tv * (1 - L.y)),
        (this.m.length > 7 ? 6.9 : this.m.length > 5 ? 6.4 : 5.35) / (tv * asp * (1 - L.x))
      ) + 1.2;
    let d = entra * (1 + (1 - ent) * 0.55);
    let x = 0;
    let y = (asp * (1 - L.x)) / (1 - L.y) < 1.3 ? 3.1 : 3.35;
    if (cerca && !this.listo) {
      const k = cerca.puesto === 1 ? 0.9 : 0.7;
      d = Math.max(entra * k, 8.5);
      x = cerca.x * 0.6;
      y = cerca.puesto === 1 ? 3.7 : cerca.piso * 0.75 + 0.55;
    }

    const a = Math.sin(T * 0.2) * 0.2 + (1 - ent) * 0.8 - x * 0.03;
    const e = 0.13 + (1 - ent) * 0.5;
    const p = this.v.set(
      x + Math.sin(a) * Math.cos(e) * d,
      y + 0.35 + Math.sin(e) * d,
      Math.cos(a) * Math.cos(e) * d
    );
    if (this.primera) {
      this.ojo.copy(p);
      this.pos.copy(p);
      this.mira.set(x, y, 0);
    } else {
      const k = 1 - Math.exp(-dt * 3.4);
      this.pos.lerp(p, k);
      this.mira.lerp(this.ojo.set(x, y, 0), k);
    }

    this.primera = false;
    c.aspect = asp;
    c.setViewOffset(w, h, (w * L.x) / 2, (h * L.y) / 2, w, h);
    c.position.copy(this.pos);
    c.up.set(0, 1, 0);
    c.lookAt(this.mira);
    c.updateMatrixWorld();
  }

  private pos = new THREE.Vector3();

  soltar() {
    this.pub.soltar();
    this.serp.soltar();
    soltar(this.g);
  }
}
