/* Piso Fantasma: solo se ven las islas. El piso que las une está, pero aparece recién donde anda la pelota */

import { rombo } from './cascada';
import type { DatosHoyo } from './tipos';
import { hoyo as H } from './trazo';

/* Nunca hay que adivinar: las paredes, los bumpers y los aceleradores del piso fantasma sí se ven, y marcan por dónde
   sigue. */
export const fantasma: DatosHoyo[] = [
  // las dos paredes que flotan dibujan el camino
  H('Ahora lo ves', 2, trazo =>
    trazo
      .losa(-3, 0, 3, 5.6, 0, [1.6, 1.6])
      .fantasma(t => t.losa(-2.2, 5.6, 2.2, 13))
      .losa(-3, 13, 3, 19, 0, [0, 0, 2, 2])
      .pon({
        hoyos: [[0, 16.4]],
        impulsos: [[-1.2, 8.4, 90, 2, 1.5]],
        bumpers: [[1.9, 16.4]],
        bloques: [
          [1.6, 4],
          [1.1, 9.4],
          [-1.9, 14.4]
        ]
      })
  ),
  // el ochavo que flota manda la pelota derecho a la otra isla
  H('Ahora no lo ves', 3, trazo =>
    trazo
      .losa(-3.4, 0, 3.4, 6, 0, [1.6, 1.6])
      .fantasma(t => t.losa(-3.4, 6, 8, 13.4, 0, [0, 0, 0, 4]))
      .losa(8, 6.8, 14.6, 13.4, 0, [0, 1.6, 1.6, 0])
      .pon({
        abiertos: [
          [3.6, 6, 8, 6],
          [3, 13.4, 8, 13.4]
        ],
        hoyos: [[12, 10.2]],
        bumpers: [
          [4.4, 7],
          [4.4, 12.6]
        ],
        cajas: [rombo(10.2, 8.2, 1)],
        bloques: [
          [2, 4],
          [1.4, 8],
          [6.6, 9.4],
          [13, 12.2]
        ]
      })
  ),
  // cada terraza está más abajo y más a la derecha
  H('Escalones de aire', 3, trazo =>
    trazo
      .losa(-5, 0, 1.6, 5.4, 0, [1.6, 1.6])
      .fantasma(t =>
        t.losa(-4.4, 5.4, 2.6, 11, 0).losa(-1.2, 11, 6, 16.6, -0.5).losa(2.4, 16.6, 9.8, 22.2, -1)
      )
      .losa(3.2, 22.2, 11.4, 29.4, -1.5, [0, 0, 2.4, 2.4])
      .pon({
        salida: [-1.7, 1.7],
        abiertos: [
          [2.6, 8, 2.6, 11],
          [6, 13.6, 6, 16.6],
          [9.8, 19.2, 9.8, 22.2]
        ],
        hoyos: [[7.4, 26.6]],
        impulsos: [
          [-2.2, 8, 60, 2, 1.6],
          [1.2, 13.8, 60, 2, 1.6]
        ],
        bumpers: [
          [1.7, 10.1],
          [5.1, 15.7],
          [8.9, 21.3]
        ],
        bloques: [
          [-3.6, 3.6],
          [0.6, 9],
          [6, 19],
          [9.8, 25]
        ]
      })
  ),
  // un rombo en el medio y las cuatro puntas abiertas: se pasa tocando la banda, o por la izquierda si deja el aspa
  H('La galera', 3, trazo =>
    trazo
      .losa(-3.2, 0, 3.2, 6, 0, [1.6, 1.6])
      .fantasma(t => t.marco(-8, 6, 8, 22, [0, 10.6, 3, 14, 0, 17.4, -3, 14], 0, [3.4, 3.4, 3.4, 3.4]))
      .losa(-3.2, 22, 3.2, 28, 0, [0, 0, 1.8, 1.8])
      .pon({
        abiertos: [
          [-8, 9.4, -4.6, 6],
          [4.6, 6, 8, 9.4],
          [8, 18.6, 4.6, 22],
          [-4.6, 22, -8, 18.6]
        ],
        hoyos: [[0, 25.4]],
        aspas: [[-5.4, 14, 4, 1.9, 6, 0]],
        impulsos: [[5.4, 14, 90, 2.2, 1.6]],
        bumpers: [
          [-1.6, 24.2],
          [1.6, 24.2]
        ],
        bloques: [
          [-1.8, 4],
          [-4, 9.6],
          [4, 18.4],
          [0, 8.6]
        ]
      })
  ),
  // dos islas de paso: cada una tiene un ochavo que manda la pelota a la que sigue
  H('Nada por aquí', 4, trazo =>
    trazo
      .losa(-3, 0, 3, 5.6, 0, [1.6, 1.6])
      .fantasma(t => t.losa(-3, 5.6, 3, 12.6).losa(-13.6, 14, -4, 19.4).losa(-24.4, 21.4, -17, 28))
      .losa(-4, 12.6, 3, 19.4, 0, [0, 0, 4.4, 0])
      .losa(-20.4, 14, -13.6, 21.4, 0, [4.4, 0, 0, 0])
      .losa(-26, 28, -15.6, 35, 0, [0, 0, 2.4, 2.4])
      .pon({
        salida: [1.2, 1.7],
        abiertos: [
          [3, 7, 3, 12.6],
          [-3, 7, -3, 12.6],
          [-13.6, 14, -5.4, 14],
          [-13.6, 19.4, -5.4, 19.4],
          [-17, 23, -17, 28],
          [-24.4, 23, -24.4, 28]
        ],
        hoyos: [[-21.6, 31.6]],
        moviles: [[0, 9, 1.8, 0.7, 0.8, 0, 1.5, 0, 3.2, 0]],
        impulsos: [[-9, 17, 172, 2.2, 1.8]],
        aspas: [[-18.8, 30.4, 3, 2, 5, 0]],
        bumpers: [
          [-22.8, 33.4],
          [-20.2, 33.4]
        ],
        bloques: [
          [-1.8, 4],
          [-2.6, 17.8],
          [-15, 15.4],
          [-18.8, 25]
        ]
      })
  ),
  // el viento empuja para el lado que no tiene pared
  H('Corriente de aire', 4, trazo =>
    trazo
      .losa(-4, 0, 4, 5.6, 0, [1.6, 1.6])
      .fantasma(t =>
        t.losa(-4, 5.6, 4, 14).losa(-9.4, 14, 4, 19.4, 0, [0, 0, 3.6, 0]).losa(-9.4, 19.4, -2, 28)
      )
      .losa(-9.4, 28, 0.6, 35.4, 0, [0, 0, 2.4, 2.4])
      .pon({
        salida: [1.4, 1.7],
        abiertos: [
          [4, 9.4, 4, 14],
          [-8.2, 14, -5.4, 14],
          [-2, 19.4, 0.4, 19.4],
          [-2, 21, -2, 28],
          [-9.4, 20.2, -9.4, 26]
        ],
        hoyos: [[-3.4, 32.4]],
        ventiladores: [
          [-6.2, 10, 0, 12, 2.2, 5],
          [1.6, 23.6, 180, 12.6, 2.2, 5]
        ],
        moviles: [[-4.6, 29.8, 1.4, 0.7, 0.8, 0, 2.8, 0, 3.4, 0]],
        aspas: [[-7.2, 21.8, 3, 1.7, 6, 0]],
        bumpers: [
          [-7.6, 15.2],
          [-3, 18.4]
        ],
        impulsos: [[2.4, 9, 90, 2.2, 1.6]],
        bloques: [
          [-2.6, 4],
          [2.4, 12.4],
          [-8, 18],
          [-3.2, 26.4]
        ]
      })
  )
];
