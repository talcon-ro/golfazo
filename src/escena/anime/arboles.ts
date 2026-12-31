/* Los árboles y las matas del valle: troncos torcidos y copas de hojas sueltas. Diseños propios */
import { cilindro, trio, type Pieza } from '../comun/piezas';
import type { Copa, Penacho, Tonos } from './hojas';

/** Una planta entera: lo macizo y lo que lleva hojas */
export interface Planta {
  tronco: Pieza[];
  hojas: (Copa | Penacho)[];
  /** lugar que ocupa */
  radio: number;
}

const CORTEZA = '#75605c';
const ROBLE: Tonos = ['#a3c264', '#2f6359'];
const ALAMO: Tonos = ['#b4c969', '#3c7359'];
const PINO: Tonos = ['#7ba363', '#2a5a58'];
const SAKURA: Tonos = ['#f0bccb', '#a9688f'];
const PASTIZAL: Tonos = ['#bcd27c', '#3f7d66'];

/** Una rama: de su base sale inclinada. giro: hacia dónde */
const rama = (x: number, y: number, z: number, largo: number, grueso: number, giro: number): Pieza => ({
  forma: cilindro(grueso * 0.55, grueso, largo, 7),
  color: CORTEZA,
  lugar: trio(x, y, z),
  giro: trio(0, 0, giro)
});

const copa = (
  centro: [number, number, number],
  radio: [number, number, number],
  cuantas: number,
  tamano: number,
  tonos: Tonos,
  dibujos: Copa['dibujos'] = ['hoja', 'hojita']
): Copa => ({ centro, radio, cuantas, tamano, dibujos, tonos });

/** Árboles del valle, de a uno por especie. Miden de 6 a 9 metros */
export const ARBOLES: Planta[] = [
  {
    radio: 2.6,
    tronco: [
      rama(0, 1.3, 0, 2.9, 0.42, 0.06),
      rama(-0.7, 3, 0, 1.9, 0.24, 0.72),
      rama(0.8, 3.1, 0.1, 1.9, 0.24, -0.66)
    ],
    hojas: [
      copa([0, 5, 0], [2.6, 2, 2.6], 24, 2.5, ROBLE),
      copa([-1.7, 3.8, 0.5], [1.5, 1.1, 1.5], 9, 1.9, ROBLE),
      copa([1.8, 4, -0.4], [1.6, 1.2, 1.6], 10, 1.9, ROBLE)
    ]
  },
  {
    radio: 1.7,
    tronco: [rama(0, 1.6, 0, 3.4, 0.28, -0.04)],
    hojas: [copa([0, 5.4, 0], [1.5, 3.3, 1.5], 24, 1.9, ALAMO, ['hojita'])]
  },
  {
    radio: 1.9,
    tronco: [rama(0, 1.2, 0, 2.6, 0.3, 0.03)],
    hojas: [
      copa([0, 2.9, 0], [2, 1, 2], 12, 1.9, PINO, ['hoja']),
      copa([0, 4.5, 0], [1.5, 1, 1.5], 9, 1.7, PINO, ['hoja']),
      copa([0, 6, 0], [0.9, 1.1, 0.9], 6, 1.5, PINO, ['hoja'])
    ]
  },
  {
    radio: 2.4,
    tronco: [
      rama(0, 1.1, 0, 2.5, 0.36, -0.1),
      rama(-0.6, 2.6, 0, 1.7, 0.2, 0.8),
      rama(0.9, 2.6, 0, 1.8, 0.2, -0.8)
    ],
    hojas: [
      copa([0.1, 4.2, 0], [2.3, 1.5, 2.3], 20, 2.2, SAKURA, ['flor', 'petalo']),
      copa([-1.7, 3.3, 0.3], [1.3, 0.9, 1.3], 8, 1.7, SAKURA, ['petalo', 'flor']),
      copa([1.8, 3.3, -0.2], [1.4, 0.9, 1.4], 8, 1.7, SAKURA, ['petalo', 'flor'])
    ]
  }
];

/** Matorrales redondos, para el pie de los árboles y de las barrancas */
export const MATORRALES: Planta[] = [
  { radio: 1.2, tronco: [], hojas: [copa([0, 0.55, 0], [1.2, 0.8, 1.2], 9, 1.4, ROBLE)] },
  {
    radio: 1,
    tronco: [],
    hojas: [
      copa([0, 0.5, 0], [0.9, 0.7, 0.9], 7, 1.2, ALAMO, ['hojita']),
      copa([0.9, 0.35, 0.3], [0.6, 0.5, 0.6], 4, 0.9, PINO, ['hoja'])
    ]
  }
];

const penacho = (x: number, z: number, alto: number, dibujo: Penacho['dibujo'], tonos: Tonos): Penacho => ({
  lugar: [x, -0.03, z],
  ancho: alto * 1.15,
  alto,
  dibujo,
  tonos
});

/** Pastos altos: tres penachos juntos */
export const PASTOS: Planta[] = [
  {
    radio: 0.4,
    tronco: [],
    hojas: [
      penacho(-0.22, 0.1, 0.62, 'pasto', PASTIZAL),
      penacho(0.24, 0, 0.5, 'pastito', PASTIZAL),
      penacho(0, -0.24, 0.7, 'pastito', PASTIZAL)
    ]
  },
  {
    radio: 0.4,
    tronco: [],
    hojas: [
      penacho(0, 0.12, 0.6, 'pasto', PASTIZAL),
      penacho(0.26, -0.12, 0.66, 'florcitas', ['#f2ecd0', '#4b8560'])
    ]
  },
  {
    radio: 0.4,
    tronco: [],
    hojas: [
      penacho(-0.12, 0, 0.72, 'florcitas', ['#e6c0d4', '#4b8560']),
      penacho(0.2, 0.14, 0.46, 'pasto', PASTIZAL)
    ]
  }
];
