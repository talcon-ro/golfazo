/* Con qué se inventa la música de cada cancha */

import type { NombreDeVoz } from './voces';

/** Las notas se cuentan en semitonos desde la raíz */
interface Partitura {
  /** qué instrumento canta */
  voz: NombreDeVoz;
  /** notas que puede elegir la melodía */
  escala: number[];
  /** los cuatro acordes que se repiten: bajo y contestación */
  bajos: number[][];
  /** negras por minuto */
  pulso: number;
  raiz: number;
}

const ESCALA = [0, 2, 4, 7, 9, 12, 14, 16];
const BAJOS = [
  [0, 7],
  [9, 4],
  [5, 9],
  [7, 2]
];
/** La de siempre, para un mapa que pida un tema que no está */
const COMUN: Partitura = { voz: 'marimba', escala: ESCALA, bajos: BAJOS, pulso: 92, raiz: 0 };

/** Cada cancha tiene su instrumento, su escala, sus bajos, su pulso y su nota de base */
const PARTITURAS: Record<number, Partitura> = {
  // la plaza: tranquila, para entrar en calor
  0: COMUN,
  // los rebotes: a los saltitos entre dos acordes
  1: {
    voz: 'guitarra',
    escala: [0, 2, 4, 5, 7, 9, 12, 14],
    bajos: [
      [0, 12],
      [5, 12],
      [0, 12],
      [7, 14]
    ],
    pulso: 104,
    raiz: 3
  },
  // los saltos: alguien silba mientras va para arriba
  2: {
    voz: 'silbido',
    escala: ESCALA,
    bajos: [
      [0, 7],
      [5, 12],
      [9, 4],
      [7, 14]
    ],
    pulso: 104,
    raiz: 5
  },
  // el viento: aire de los Andes, menor y con cinco notas
  3: {
    voz: 'flauta',
    escala: [0, 3, 5, 7, 10, 12, 15, 17],
    bajos: [
      [0, 7],
      [3, 10],
      [-2, 5],
      [0, 7]
    ],
    pulso: 100,
    raiz: -2
  },
  // la noche de neón: teclados de los ochenta, en menor
  4: {
    voz: 'teclado',
    escala: [0, 2, 3, 5, 7, 10, 12, 14],
    bajos: [
      [0, 12],
      [-4, 8],
      [3, 15],
      [-2, 10]
    ],
    pulso: 112,
    raiz: 2
  },
  // las puertas: misteriosa, con el segundo grado bien pegado al primero
  5: {
    voz: 'vibrafono',
    escala: [0, 1, 4, 5, 7, 8, 12, 13],
    bajos: [
      [0, 7],
      [1, 8],
      [0, 7],
      [-2, 5]
    ],
    pulso: 96,
    raiz: -4
  },
  // el barrio: organito de vereda, alegre
  6: {
    voz: 'organito',
    escala: [0, 2, 4, 6, 7, 9, 12, 14],
    bajos: [
      [0, 7],
      [2, 9],
      [5, 12],
      [7, 14]
    ],
    pulso: 118,
    raiz: 0
  },
  // el jardín: danza de laberinto, en modo dórico
  8: {
    voz: 'flauta',
    escala: [0, 2, 3, 5, 7, 9, 12, 14],
    bajos: [
      [0, 7],
      [5, 9],
      [3, 7],
      [-2, 5]
    ],
    pulso: 100,
    raiz: 2
  },
  // la cascada: saltarina y con la cuarta alta, en modo lidio
  9: {
    voz: 'marimba',
    escala: [0, 2, 4, 6, 7, 9, 11, 14],
    bajos: [
      [0, 7],
      [2, 9],
      [-3, 4],
      [-5, 2]
    ],
    pulso: 116,
    raiz: 5
  },
  // las islas: va y viene entre dos acordes vecinos, como una hamaca, en modo mixolidio
  10: {
    voz: 'guitarra',
    escala: [0, 2, 4, 5, 7, 9, 10, 14],
    bajos: [
      [0, 7],
      [-2, 5],
      [0, 7],
      [5, 9]
    ],
    pulso: 106,
    raiz: 3
  },
  // la cuerda floja: música de circo en puntas de pie, mayor con la sexta bajada
  11: {
    voz: 'organito',
    escala: [0, 2, 4, 5, 7, 8, 11, 14],
    bajos: [
      [0, 7],
      [5, 12],
      [0, 7],
      [-5, 2]
    ],
    pulso: 98,
    raiz: 4
  },
  // el piso fantasma: escala de tonos enteros, que no termina de apoyarse en ningún lado
  12: {
    voz: 'vibrafono',
    escala: [0, 2, 4, 6, 8, 10, 12, 14],
    bajos: [
      [0, 8],
      [-2, 6],
      [0, 8],
      [2, 10]
    ],
    pulso: 90,
    raiz: 1
  },
  // el campo abierto: aire de chacarera, menor y al trote
  13: {
    voz: 'guitarra',
    escala: [0, 3, 5, 7, 8, 10, 12, 15],
    bajos: [
      [0, 7],
      [-4, 3],
      [-2, 5],
      [-5, 2]
    ],
    pulso: 112,
    raiz: 2
  }
};

/** La partitura de una cancha, según su número */
export const partituraDe = (cancha: number): Partitura => PARTITURAS[cancha] ?? COMUN;
