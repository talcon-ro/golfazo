/** Con qué toca la marimba. Las notas se cuentan en semitonos desde la raíz */
interface Partitura {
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
const RAICES = [0, 3, 5, -2, 2, -4];

/** Las canchas que llegaron después tienen su escala, sus bajos, su pulso y su nota de base */
const PROPIAS: Record<number, Partitura> = {
  // el jardín: danza de laberinto, en modo dórico
  8: {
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
export const partituraDe = (cancha: number): Partitura =>
  PROPIAS[cancha] ?? {
    escala: ESCALA,
    bajos: BAJOS,
    pulso: 92 + (cancha % 7) * 6,
    raiz: RAICES[cancha % 6]
  };
