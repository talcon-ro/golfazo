/* Campo Abierto: terrenos enormes con terrazas y hondonadas, y muchas maneras de cruzarlos */

import { rombo } from './piezas';
import type { DatosHoyo } from './tipos';
import { hoyo as H } from './trazo';

/** Lo hundido es de tierra, y lo alto, de un verde más claro: así se leen las alturas desde lejos */
const TIERRA = '#5e4a35';
const LOMA = '#4c6b3a';

/* Casi no hay paredes: solo en las esquinas y donde hacen falta para hacer banda. Al que cae en una hondonada lo saca
   un saltador, que manda la pelota para el lado que ya traía. */
export const campo: DatosHoyo[] = [
  // de la terraza se baja por las rampas o tirándose
  H('La terraza', 2, trazo =>
    trazo
      .pintado(LOMA, t =>
        t.losa(-8, 0, 8, 7, 1, [2.4, 2.4]).cuesta(-6.4, 7, -2.4, 11, 1, 0).cuesta(2.4, 7, 6.4, 11, 1, 0)
      )
      .losa(-8, 7, -6.4, 11)
      .losa(-2.4, 7, 2.4, 11)
      .losa(6.4, 7, 8, 11)
      .losa(-8, 11, 8, 20, 0, [0, 0, 3.4, 3.4])
      .pon({
        abiertos: [
          [-8, 4, -8, 13],
          [8, 4, 8, 13]
        ],
        cajas: [rombo(1, 5.1, 0.85)],
        hoyos: [[0, 16.8]],
        impulsos: [
          [-4.4, 5.6, 90, 2, 1.6],
          [4.4, 5.6, 90, 2, 1.6]
        ],
        bumpers: [
          [-2.6, 16.8],
          [2.6, 16.8],
          [-0.1, 14.9]
        ],
        bloques: [
          [-3.4, 3.4],
          [3.4, 3.4],
          [0, 9],
          [0, 13.4]
        ]
      })
  ),
  // aceleradores para todos lados: hay que elegir cuál conviene pisar
  H('Rosa de los vientos', 3, trazo =>
    trazo
      .losa(-9, 0, 9, 22, 0, [2.4, 2.4, 3.6, 3.6])
      .losa(-9, 22, -1, 29, 0, [0, 0, 2.4, 2.4])
      .pon({
        salida: [3, 1.8],
        abiertos: [
          [-9, 6, -9, 16],
          [9, 6, 9, 16]
        ],
        aspas: [[-3.7, 21.6, 3, 1.6, 5, 0]],
        hoyos: [[-5, 26]],
        ventiladores: [
          [-10.6, 11, 0, 13, 2.2, 5],
          [10.6, 16, 180, 13, 2.2, 5]
        ],
        impulsos: [
          [4.4, 7, 45, 2.2, 1.8],
          [-1, 7.6, 135, 2.2, 1.8],
          [1.6, 13, 0, 2.2, 1.8],
          [-5.4, 13.6, 90, 2.2, 1.8],
          [4.6, 18.6, 180, 2.2, 1.8]
        ],
        bumpers: [
          [-2.6, 26.4],
          [-7.2, 24]
        ],
        bloques: [
          [-4, 4.4],
          [2, 10],
          [-2, 17],
          [6.4, 13]
        ]
      })
  ),
  // la copa está arriba de la meseta, y se sube por cualquiera de los cuatro lados
  H('La meseta', 3, trazo =>
    trazo
      .marco(-9, 0, 9, 25, [-5.2, 10.2, 5.2, 10.2, 5.2, 20.6, -5.2, 20.6], 0, [2.4, 2.4, 3.6, 3.6])
      .pintado(LOMA, t => t.monte(0, 15.4, 0, 1, 2.6, 2.6))
      .pon({
        abiertos: [
          [-9, 6, -9, 18],
          [9, 6, 9, 18],
          [-3.4, 25, 3.4, 25]
        ],
        hoyos: [[0, 15.8]],
        bumpers: [
          [-1.8, 17.2],
          [1.8, 17.2],
          [-1.8, 13.8],
          [-0.3, 5],
          [6.9, 11.8]
        ],
        impulsos: [
          [-7, 15.4, 0, 2, 1.8],
          [7, 15.4, 180, 2, 1.8]
        ],
        aspas: [
          [-5, 6.6, 3, 1.8, 5, 0],
          [5, 6.6, 3, 1.8, -5, 0]
        ],
        bloques: [
          [0, 6.4],
          [-6, 21.6],
          [6, 21.6]
        ]
      })
  ),
  H('La hondonada', 3, trazo =>
    trazo.hondonada(-9, 0, 9, 24, [-3.4, 7, 3.4, 14.6], { cortes: [2.4, 2.4, 3.6, 3.6], color: TIERRA }).pon({
      abiertos: [
        [-9, 5, -9, 17],
        [9, 5, 9, 17]
      ],
      cajas: [rombo(7.9, 19.8, 0.85), rombo(4.6, 22.6, 0.85)],
      hoyos: [[5.4, 20.6]],
      trampolines: [
        [-1.6, 13.2, -1.6, 17.4, 2.2],
        [1.6, 13.2, 1.6, 17.4, 2.2]
      ],
      impulsos: [
        [-6.2, 9, 90, 2.2, 1.8],
        [6.2, 12.4, 90, 2.2, 1.8]
      ],
      bloques: [
        [-4.6, 4],
        [4.6, 4],
        [0, 10.4],
        [-5.6, 18]
      ]
    })
  ),
  // cada brazo de la cruz tiene sus dos saltadores
  H('La gran cruz', 4, trazo =>
    trazo
      .losa(-11, 0, 11, 5, 0, [2.4, 2.4])
      .losa(-11, 5, -2.2, 11)
      .losa(2.2, 5, 11, 11)
      .losa(-11, 11, -8, 15.4)
      .losa(8, 11, 11, 15.4)
      .losa(-11, 15.4, -2.2, 21.4)
      .losa(2.2, 15.4, 11, 21.4)
      .losa(-11, 21.4, 11, 30, 0, [0, 0, 3.6, 3.6])
      .pintado(TIERRA, t =>
        t.losa(-2.2, 5, 2.2, 21.4, -1.2).losa(-8, 11, -2.2, 15.4, -1.2).losa(2.2, 11, 8, 15.4, -1.2)
      )
      .pon({
        abiertos: [
          [-11, 4, -11, 24],
          [11, 4, 11, 24]
        ],
        hoyos: [[4.4, 26.8]],
        trampolines: [
          [-1.2, 6.2, -1.2, 3, 2.2],
          [1.2, 6.2, 1.2, 3, 2.2],
          [-1.2, 20.2, -1.2, 24, 2.2],
          [1.2, 20.2, 1.2, 24, 2.2],
          [-6.8, 12, -9.6, 12, 2.2],
          [-6.8, 14.4, -9.6, 14.4, 2.2],
          [6.8, 12, 9.6, 12, 2.2],
          [6.8, 14.4, 9.6, 14.4, 2.2]
        ],
        aspas: [
          [-6, 18.4, 3, 2, 5.5, 0],
          [6, 18.4, 3, 2, -5.5, 0],
          [2.6, 23.6, 3, 1.6, 5, 0]
        ],
        impulsos: [[-9.4, 13.2, 90, 2.2, 1.8]],
        bumpers: [
          [-5.4, 8],
          [5.4, 8],
          [2.4, 26.2],
          [6.2, 28],
          [-0.5, 15.2]
        ],
        bloques: [
          [-4, 3],
          [4, 3],
          [0, 13.2],
          [-6.4, 25]
        ]
      })
  ),
  // arriba se llega por una de las dos rampas, o saltando desde la hondonada
  H('Los molinos', 4, trazo =>
    trazo
      .hondonada(-9, 0, 9, 22, [-4, 12.6, 4, 17.4], { cortes: [2.4, 2.4], color: TIERRA })
      .pintado(LOMA, t =>
        t
          .cuesta(-9, 22, -4.4, 26, 0, 0.8)
          .cuesta(4.4, 22, 9, 26, 0, 0.8)
          .losa(-4.4, 22, 4.4, 26, 0.8)
          .losa(-9, 26, 9, 33, 0.8, [0, 0, 3.4, 3.4])
      )
      .pon({
        abiertos: [
          [-9, 4, -9, 20],
          [9, 4, 9, 20],
          [-9, 22, -9, 26],
          [9, 22, 9, 26]
        ],
        hoyos: [[0, 29.4]],
        aspas: [
          [-3.6, 8.4, 3, 2, 6, 0],
          [3.6, 8.4, 3, 2, -6, 0.5],
          [0, 24.2, 3, 1.7, 5, 0]
        ],
        trampolines: [
          [-2.4, 16, -2.4, 23, 2.6],
          [2.4, 16, 2.4, 23, 2.6]
        ],
        bumpers: [
          [-1.6, 30.8],
          [1.6, 30.8]
        ],
        impulsos: [
          [-6.7, 19.4, 90, 2.2, 1.8],
          [6.7, 19.4, 90, 2.2, 1.8]
        ],
        bloques: [
          [-3, 3.4],
          [3, 3.4],
          [0, 14],
          [-6.7, 28]
        ]
      })
  )
];
