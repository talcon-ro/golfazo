/* Colina Sakura: los árboles y las plantas. El tronco es macizo y las hojas son láminas pintadas (ver escena/anime/hojas.ts) */
import type { Copa, Penacho, Tonos } from '../anime/hojas';
import { cilindro, enRonda, trio, type Pieza, type Trio } from '../comun/piezas';
import { alternar, enFila, pieza } from './piezas';
import type { Adorno } from './tipos';

const CORTEZA = '#75565a';
const CORTEZA_OSCURA = '#6f5e58';

/** Las flores de cada cerezo, a la luz y a la sombra */
const FLORES: Tonos[] = [
  ['#f6c4d1', '#b06f95'],
  ['#fbe3e8', '#c592b0'],
  ['#ee9fb5', '#9c5380']
];
const VERDES: Tonos[] = [
  ['#a3c264', '#2f6359'],
  ['#c3c862', '#4c7350']
];
const HORTENSIAS: Tonos[] = [
  ['#a9c4ee', '#5f74b8'],
  ['#d3b6e6', '#8161ab'],
  ['#f3c3d3', '#b0678f']
];
const HOJA_OSCURA: Tonos = ['#86ae5f', '#2c5c56'];
const PASTO: Tonos = ['#bcd27c', '#3f7d66'];

/** Las cañas del bambú: [x, z, alto] */
const CANAS = [
  [-0.3, 0.1, 3.4],
  [0.12, -0.24, 4.1],
  [0.36, 0.2, 2.9],
  [-0.05, 0.36, 2.4]
];
/** Las flores redondas de la hortensia: [x, y, z, radio] */
const BOCHAS = [
  [0, 0.92, 0.05, 0.3],
  [-0.48, 0.72, 0.25, 0.27],
  [0.46, 0.74, 0.22, 0.27],
  [0.08, 0.6, 0.6, 0.27],
  [-0.32, 0.72, -0.42, 0.25],
  [0.4, 0.68, -0.42, 0.25]
];

/** Un tramo de tronco o de rama, de un punto a otro, más fino en la punta */
function tramo([x0, y0, z0]: Trio, [x1, y1, z1]: Trio, grueso: number, fino: number, color: string): Pieza {
  const [dx, dy, dz] = [x1 - x0, y1 - y0, z1 - z0];
  const largo = Math.hypot(dx, dy, dz);
  const acostado = Math.acos(dy / largo);
  const rumbo = Math.atan2(dx, dz);
  return {
    // se inclina y recién después se gira: por eso el giro ya va en la forma
    forma: cilindro(fino, grueso, largo * 1.04, 9)
      .rotateX(acostado)
      .rotateY(rumbo),
    color,
    lugar: trio((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)
  };
}

const copa = (
  centro: Trio,
  radio: Trio,
  cuantas: number,
  tamano: number,
  tonos: Tonos,
  dibujos: Copa['dibujos']
): Copa => ({ centro, radio, cuantas, tamano, tonos, dibujos });

const penacho = (x: number, z: number, alto: number, dibujo: Penacho['dibujo'], tonos: Tonos): Penacho => ({
  lugar: [x, -0.02, z],
  ancho: alto * 1.1,
  alto,
  dibujo,
  tonos
});

/** Las raíces que asoman alrededor del tronco */
const raices = (cuantas: number, lejos: number, grueso: number, color: string) =>
  enRonda(cuantas, (a, i) => {
    const l = lejos * (i % 2 ? 0.8 : 1);
    return tramo([Math.cos(a) * l, 0, Math.sin(a) * l], [0, l * 0.75, 0], grueso * 0.4, grueso, color);
  });

export const PLANTAS_DE_ANIME: Record<string, Adorno> = {
  cerezo: {
    nombre: 'Cerezo',
    grupo: 'anime',
    variantes: 3,
    radio: 1.6,
    armar: () => [
      ...raices(5, 0.42, 0.17, CORTEZA),
      tramo([0, 0, 0], [0.14, 0.75, 0.03], 0.29, 0.21, CORTEZA),
      tramo([0.14, 0.7, 0.03], [0, 1.5, 0], 0.21, 0.17, CORTEZA),
      tramo([0, 1.4, 0], [-0.75, 2.35, 0.12], 0.14, 0.07, CORTEZA),
      tramo([0.02, 1.42, 0], [0.85, 2.3, -0.1], 0.14, 0.07, CORTEZA),
      tramo([0, 1.45, 0], [0.12, 2.6, 0.3], 0.13, 0.06, CORTEZA),
      tramo([0.02, 1.45, 0], [-0.05, 2.5, -0.5], 0.1, 0.05, CORTEZA)
    ],
    hojas: variante => {
      const flores = alternar(FLORES, variante);
      return [
        copa([0.05, 3.05, 0], [1.25, 0.85, 1.2], 24, 1.05, flores, ['flor', 'petalo']),
        copa([-1.15, 2.5, 0.2], [0.85, 0.55, 0.8], 12, 0.85, flores, ['petalo', 'flor']),
        copa([1.2, 2.5, -0.15], [0.85, 0.55, 0.8], 12, 0.85, flores, ['petalo', 'flor']),
        copa([0.25, 2.4, 0.95], [0.75, 0.45, 0.6], 9, 0.8, flores, ['petalo', 'flor']),
        copa([-0.15, 2.45, -0.95], [0.8, 0.45, 0.6], 9, 0.8, flores, ['flor', 'petalo'])
      ];
    }
  },
  bambu: {
    nombre: 'Bambú',
    grupo: 'anime',
    variantes: 1,
    radio: 0.7,
    armar: () =>
      CANAS.flatMap(([x, z, alto]) =>
        enFila(Math.round(alto / 0.6), 0.6, (y, n) =>
          pieza(cilindro(0.065, 0.07, 0.56, 8), n % 2 ? '#7fae72' : '#92bd80', x, y + alto / 2, z)
        )
      ),
    hojas: () =>
      CANAS.map(([x, z, alto]) =>
        copa([x, alto - 0.35, z], [0.5, 0.75, 0.5], 9, 0.85, ['#b0cc70', '#3f7a58'], ['hoja'])
      )
  },
  alcanfor: {
    nombre: 'Árbol frondoso',
    grupo: 'anime',
    variantes: 2,
    radio: 2.2,
    armar: () => [
      ...raices(7, 0.85, 0.3, CORTEZA_OSCURA),
      tramo([0, 0, 0], [0.05, 1.7, 0], 0.55, 0.4, CORTEZA_OSCURA),
      tramo([0, 1.5, 0], [-1.1, 2.9, 0.2], 0.26, 0.12, CORTEZA_OSCURA),
      tramo([0.05, 1.5, 0], [1.15, 2.8, -0.2], 0.26, 0.12, CORTEZA_OSCURA),
      tramo([0.05, 1.6, 0], [0.15, 3.3, 0.5], 0.24, 0.1, CORTEZA_OSCURA),
      tramo([0, 1.6, 0], [0, 3, -0.8], 0.2, 0.1, CORTEZA_OSCURA)
    ],
    hojas: variante => {
      const verdes = alternar(VERDES, variante);
      return [
        copa([0, 4.1, 0], [1.75, 1.25, 1.7], 34, 1.4, verdes, ['hojita', 'hoja']),
        copa([-1.65, 3.2, 0.3], [1.15, 0.75, 1.1], 16, 1.15, verdes, ['hoja', 'hojita']),
        copa([1.7, 3.15, -0.2], [1.15, 0.75, 1.1], 16, 1.15, verdes, ['hojita', 'hoja']),
        copa([0.3, 3, 1.4], [1.05, 0.6, 0.8], 11, 1.05, verdes, ['hoja', 'hojita']),
        copa([-0.2, 3.1, -1.4], [1.05, 0.6, 0.8], 11, 1.05, verdes, ['hojita', 'hoja'])
      ];
    }
  },
  hortensias: {
    nombre: 'Hortensias',
    grupo: 'anime',
    variantes: 3,
    radio: 0.9,
    armar: () => [],
    hojas: variante => [
      copa([0, 0.42, 0], [0.8, 0.5, 0.8], 13, 0.85, HOJA_OSCURA, ['hoja']),
      ...BOCHAS.map(([x, y, z, r], i) =>
        copa([x, y, z], [r, r, r], 5, r * 2.1, alternar(HORTENSIAS, variante + (i % 4 ? 0 : 1)), ['flor'])
      )
    ]
  },
  matorral: {
    nombre: 'Matorral',
    grupo: 'anime',
    variantes: 2,
    radio: 1.1,
    armar: () => [],
    hojas: variante => [
      copa([0, 0.5, 0], [1, 0.72, 0.95], 16, 1.05, alternar(VERDES, variante), ['hojita', 'hoja']),
      copa([0.85, 0.3, 0.25], [0.55, 0.42, 0.5], 7, 0.8, HOJA_OSCURA, ['hoja']),
      copa([-0.8, 0.34, 0.2], [0.5, 0.45, 0.5], 7, 0.8, alternar(VERDES, variante), ['hojita'])
    ]
  },
  pastoalto: {
    nombre: 'Pasto alto',
    grupo: 'anime',
    variantes: 3,
    radio: 0.6,
    armar: () => [],
    hojas: variante => [
      penacho(-0.3, 0.12, 0.7, 'pasto', PASTO),
      penacho(0.3, 0.16, 0.6, 'pastito', PASTO),
      penacho(0.02, -0.28, 0.85, 'pastito', PASTO),
      penacho(0.1, 0.34, 0.74, 'florcitas', [
        alternar(['#f4eed2', '#eebfd0', '#efd27a'], variante),
        '#4b8560'
      ])
    ]
  }
};
