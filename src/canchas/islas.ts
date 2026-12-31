/* Islas Vaivén: bordes que llevan a otra isla */

import { rombo } from './piezas';
import { linea } from './jardin';
import type { DatosHoyo } from './tipos';
import { hoyo as H } from './trazo';

/* Islas Vaivén: islas sueltas, sin puentes. Los bordes pintados van de a pares: la pelota que cruza uno sigue de largo por el otro, con la misma velocidad.
   Salir de frente es entrar de frente, así que se puede apuntar "a través" del borde. */
export const islas: DatosHoyo[] = [
  H('El borde azul', 2, trazo =>
    trazo
      .losa(-3.4, 0, 3.4, 9.4, 0, [1.6, 1.6])
      .losa(6.4, 4, 13.2, 17.4, 0, [0, 0, 2, 2])
      .pon({
        pasos: [[-2.4, 9.4, 2.4, 9.4, 7.4, 4, 12.2, 4, 3]],
        hoyos: [[11.3, 13.6]],
        cajas: [rombo(9.8, 9.4, 1.3), rombo(11.7, 11.9, 0.85)],
        bumpers: [
          [8.2, 14.4],
          [8, 5.2]
        ],
        bloques: [
          [-2, 5.6],
          [2, 5.6],
          [8, 9.6]
        ]
      })
  ),
  H('Da la vuelta', 3, trazo =>
    trazo
      .losa(-5.4, 0, 5.4, 12.6, 0, [1.6, 1.6, 1.6, 1.6])
      .losa(9, 9, 16.4, 21.4, 0, [0, 0, 2, 2])
      .pon({
        salida: [-2.6, 1.7],
        pasos: [
          [-5.4, 3.2, -5.4, 8.6, 5.4, 3.2, 5.4, 8.6, 2],
          [0.7, 12.6, 3.5, 12.6, 11.2, 9, 14, 9, 3]
        ],
        hoyos: [[11.2, 18.2]],
        muros: linea([0, 0.2], [0, 12.4]),
        moviles: [[12.7, 14, 1.6, 0.7, 0.8, 0, 1.4, 0, 3.4, 0]],
        bumpers: [
          [-2.8, 9.8],
          [14.4, 17.6]
        ],
        cajas: [rombo(2.2, 10.2, 1), rombo(4.1, 8.9, 0.85)],
        bloques: [
          [-2.6, 6],
          [2.4, 3],
          [10.6, 11.6]
        ]
      })
  ),
  // el tiro derecho por la izquierda cruza las tres islas: el ochavo de la segunda lo manda para arriba
  H('Tres islas', 3, trazo =>
    trazo
      .losa(-3.2, 0, 3.2, 9, 0, [1.4, 1.4])
      .losa(6.2, 1.8, 14.8, 9, 0, [3.4, 0, 1.4, 0])
      .losa(6.2, 12.6, 16, 20, 0, [0, 1.6, 2, 0])
      .pon({
        salida: [-1.6, 1.7],
        pasos: [
          [-2.2, 9, 2.2, 9, 14.8, 2.8, 14.8, 7.2, 1],
          [6.5, 9, 10.1, 9, 6.2, 13.6, 6.2, 17.2, 0]
        ],
        hoyos: [[13.6, 17.6]],
        cajas: [rombo(0, 5.4, 1), rombo(13.1, 3.5, 0.85)],
        bumpers: [[11.2, 6.6]],
        aspas: [[10.4, 15.6, 3, 1.5, 5, 0]],
        ventiladores: [[16.6, 14.6, 180, 8, 2.2, 5]],
        bloques: [
          [-2, 6.6],
          [2, 6.6],
          [11.4, 3.4],
          [7.6, 18.6]
        ]
      })
  ),
  H('Los lomos', 3, trazo => {
    for (const [x, v, w] of [
      [-3.2, 3.6, 6.4],
      [6.4, 4.2, 6.4]
    ]) {
      trazo.cuesta(x, v, x + w, v + 1.6, 0, 0.3).cuesta(x, v + 1.6, x + w, v + 3.2, 0.3, 0);
    }

    return trazo
      .losa(-3.2, 0, 3.2, 3.6, 0, [1.4, 1.4])
      .losa(-3.2, 6.8, 3.2, 10)
      .losa(6.4, 1, 12.8, 4.2)
      .losa(6.4, 7.4, 12.8, 11)
      .loma(16, 1, 24, 15.4, 20, 10.6, 0, 0.5, 1.1, 1.6, [0, 0, 1.2, 1.2])
      .pon({
        pasos: [
          [-2.2, 10, 2.2, 10, 7.4, 11, 11.8, 11, 1],
          [7.4, 1, 11.8, 1, 17.8, 1, 22.2, 1, 0]
        ],
        muros: [[19.3, 3.1, 17.9, 3.5]],
        hoyos: [[20, 10.6]],
        cajas: [rombo(0, 8.2, 1), rombo(8.2, 2.8, 0.9)],
        bumpers: [
          [11.2, 9],
          [20, 4.8]
        ],
        aspas: [[17.5, 6.6, 2, 1.1, 5, 0]],
        bloques: [
          [-2, 2.8],
          [2, 8.4],
          [9.6, 5.8],
          [22.4, 5.6]
        ]
      });
  }),
  H('La escalera', 4, trazo =>
    trazo
      .losa(-3.2, 0, 3.2, 8.4, 0, [1.4, 1.4])
      .losa(5.6, 5, 12.4, 13, 0.9, [0, 0, 0, 3])
      .losa(15, 7.6, 22.4, 16.4, 1.8, [0, 3.6, 0, 0])
      .losa(24.8, 13, 32.2, 25, 2.7, [0, 0, 2.2, 2.2])
      .pon({
        salida: [-1.4, 1.7],
        pasos: [
          [-2, 8.4, 2, 8.4, 6, 5, 10, 5, 2],
          [12.4, 9, 12.4, 12.6, 15, 8.2, 15, 11.8, 1],
          [18.2, 16.4, 21.6, 16.4, 25.4, 13, 28.8, 13, 0]
        ],
        hoyos: [[27.4, 21.8]],
        ventiladores: [[-3.8, 4.6, 0, 8, 2.2, 5]],
        impulsos: [[19.9, 14.4, 90, 2.4, 2.2]],
        cajas: [rombo(10, 8, 0.9)],
        moviles: [[17.6, 10.4, 0.7, 1.6, 0.8, 0, 0, 1.2, 3.2, 0]],
        aspas: [[28.6, 17.4, 3, 1.7, 5, 0]],
        bumpers: [
          [16.8, 14.6],
          [30.4, 21.8]
        ],
        bloques: [
          [2, 5.8],
          [7.6, 7],
          [16, 9],
          [30.6, 15]
        ]
      })
  ),
  H('La herradura', 4, trazo =>
    trazo
      .planta([-9, 0, -3.4, 0, -3.4, 10.6, 3.4, 10.6, 3.4, 0, 9, 0, 9, 17, -9, 17])
      .losa(-5, 21, 5, 32.6, 0, [2, 2, 0, 0])
      .pon({
        salida: [-7.2, 1.6],
        pasos: [
          [-8.2, 17, -4.4, 17, 4.4, 17, 8.2, 17, 0],
          [-1.9, 17, 1.9, 17, -1.9, 21, 1.9, 21, 1],
          [4.4, 0, 8, 0, -1.8, 32.6, 1.8, 32.6, 2]
        ],
        hoyos: [[0, 27]],
        muros: [
          ...linea([-2.4, 29.4], [-2.4, 25], [2.4, 25], [2.4, 29.4]),
          ...linea([3.4, 13.4], [3.4, 16.8]),
          ...linea([3.6, 9.4], [5.2, 9.4]),
          ...linea([8.8, 5.6], [7.2, 5.6])
        ],
        aspas: [
          [-6.2, 9.4, 3, 1.7, 5, 0],
          [0, 13.8, 2, 1.7, -5, 0]
        ],
        cajas: [rombo(-6.2, 5, 0.9), rombo(-2.6, 31, 0.7)],
        impulsos: [[5.4, 7.4, -90, 2, 2.2]],
        moviles: [[6.2, 2.7, 1.2, 0.6, 0.8, 0, 1.4, 0, 3, 0]],
        bumpers: [
          [-7.8, 14.4],
          [-3.7, 23],
          [3.7, 23]
        ],
        bloques: [
          [-7.8, 6.4],
          [-3.2, 13.8],
          [7.6, 12.6],
          [0, 23]
        ]
      })
  )
];
