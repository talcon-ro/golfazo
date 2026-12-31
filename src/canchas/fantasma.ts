/* Piso Fantasma: solo se ven las islas. Entre una y otra hay piso que no se ve, y también lugares donde no hay nada */

import { rombo } from './cascada';
import type { DatosHoyo } from './tipos';
import { hoyo as H } from './trazo';

/* Mirando no se puede saber qué sostiene y qué no: las barandas y las cajas flotan igual en los dos. Pero siempre hay más de
   un camino bueno, caerse no suma golpes, y lo que se aprende vale para la próxima: los falsos no cambian de lugar. */
export const fantasma: DatosHoyo[] = [
  // tres pasillos iguales. El del medio, que va derecho al hoyo, no está
  H('Ahora lo ves', 2, trazo =>
    trazo
      .losa(-4.4, 0, 4.4, 5.6, 0, [1.6, 1.6])
      .fantasma(t => t.losa(-4.4, 5.6, -1.9, 13).losa(1.9, 5.6, 4.4, 13))
      .falso(t => t.losa(-1.1, 5.6, 1.1, 13))
      .losa(-4.4, 13, 4.4, 19.4, 0, [0, 0, 1.6, 1.6])
      .pon({
        hoyos: [[0, 16.2]],
        bumpers: [
          [-2.2, 15],
          [2.2, 15],
          [0, 17.9]
        ],
        bloques: [
          [0, 9.4],
          [3.1, 9.4],
          [-3.4, 3.8]
        ]
      })
  ),
  // un salón sin piso en el medio: se pasa pegado a la pared de afuera o cortando justo por la esquina de adentro
  H('Ahora no lo ves', 3, trazo =>
    trazo
      .losa(-3.4, 0, 3.4, 6, 0, [1.6, 1.6])
      .fantasma(t => t.marco(-3.4, 6, 8, 15, [2.4, 8, 5.6, 10.4, 2.4, 13, -1, 10.4], 0, [0, 0, 0, 4.4]))
      .falso(t => t.planta([2.4, 8, 5.6, 10.4, 2.4, 13, -1, 10.4]))
      .losa(8, 7.4, 14.6, 15, 0, [0, 1.6, 1.6, 0])
      .pon({
        hoyos: [[12, 11.4]],
        bumpers: [
          [7, 7.2],
          [11.4, 13.6],
          [8, 13.4],
          [-1, 5]
        ],
        cajas: [rombo(9.6, 10.4, 1.2)],
        bloques: [
          [2, 4],
          [2.4, 10.4],
          [0.6, 13.8],
          [13, 13.4]
        ]
      })
  ),
  // en cada escalón sostiene un solo lado, y nunca el mismo que en el anterior
  H('Escalones de aire', 3, trazo =>
    trazo
      .losa(-3.4, 0, 3.4, 5.4, 0, [1.6, 1.6])
      .fantasma(t =>
        t.losa(0, 5.4, 3.4, 10.2, -0.5).losa(-3.4, 11.8, 0, 16.6, -1).losa(0, 18.2, 3.4, 23, -1.5)
      )
      .falso(t => t.losa(-3.4, 5.4, 0, 10.2, -0.5).losa(0, 11.8, 3.4, 16.6, -1).losa(-3.4, 18.2, 0, 23, -1.5))
      .losa(-3.4, 10.2, 3.4, 11.8, -0.5)
      .losa(-3.4, 16.6, 3.4, 18.2, -1)
      .losa(-3.4, 23, 3.4, 29.4, -1.5, [0, 0, 2.4, 2.4])
      .pon({
        hoyos: [[-1.4, 27]],
        bumpers: [
          [-2.6, 11],
          [2.6, 17.4]
        ],
        bloques: [
          [-1.7, 7.8],
          [-1.7, 14.2],
          [1.7, 20.6],
          [2.4, 27]
        ]
      })
  ),
  // un rombo en el medio: por la izquierda hay que pasar el aspa; por la derecha, el acelerador lleva a un hueco que solo se
  // cruza con el tiro justo
  H('La galera', 3, trazo =>
    trazo
      .losa(-3.2, 0, 3.2, 6, 0, [1.6, 1.6])
      .fantasma(t =>
        t
          .planta([0, 6, 0, 10.6, -3, 14, 0, 17.4, 0, 22, -4.6, 22, -8, 18.6, -8, 9.4, -4.6, 6])
          .planta([0, 6, 4.6, 6, 8, 9.4, 8, 15, 3, 14, 0, 10.6])
      )
      .falso(t => t.planta([3, 14, 8, 15, 8, 18.6, 4.6, 22, 0, 22, 0, 17.4]))
      .losa(-3.2, 22, 3.2, 28.6, 0, [0, 0, 1.8, 1.8])
      .pon({
        hoyos: [[0, 25.6]],
        aspas: [[-5.4, 14, 4, 1.9, 6, 0]],
        impulsos: [[5.4, 12, 90, 2.2, 1.6]],
        bumpers: [
          [-1.6, 24.2],
          [1.6, 24.2]
        ],
        bloques: [
          [-1.8, 4],
          [-4, 9.6],
          [5, 18],
          [0, 8.6]
        ]
      })
  ),
  // la isla del medio tiene un ochavo que dobla el tiro hacia la última. El carril del centro nunca está
  H('Nada por aquí', 4, trazo =>
    trazo
      .losa(-3.6, 0, 3.6, 4.6, 0, [1.6, 1.6])
      .fantasma(t =>
        t
          .losa(-3.6, 4.6, -1.2, 10)
          .losa(1.2, 4.6, 3.6, 10)
          .losa(-10, 10, -3.6, 12)
          .losa(-10, 13.4, -3.6, 15.4)
      )
      .falso(t => t.losa(-1.2, 4.6, 1.2, 10).losa(-10, 12, -3.6, 13.4))
      .losa(-3.6, 10, 3.6, 15.4, 0, [0, 0, 4.2, 0])
      .losa(-16.6, 9, -10, 16.4, 0, [2, 0, 0, 2])
      .pon({
        salida: [-1.6, 1.7],
        hoyos: [[-14, 13.4]],
        moviles: [[0, 7.4, 1.8, 0.7, 0.8, 0, 1.8, 0, 3.2, 0]],
        impulsos: [[-6.8, 12.7, 180, 2.2, 1.2]],
        aspas: [[-1.4, 13.2, 2, 1.7, 5, 0]],
        bumpers: [
          [-12, 14.6],
          [-15, 10.6]
        ],
        bloques: [
          [0, 9],
          [-2.6, 14.4],
          [-8.6, 12.7],
          [-11, 10.2]
        ]
      })
  ),
  // cuatro filas de baldosas: en cada fila falta una. Y el viento empuja para el lado que no tiene baranda
  H('Corriente de aire', 4, trazo =>
    trazo
      .losa(-4.2, 0, 4.2, 5, 0, [1.6, 1.6])
      .fantasma(t =>
        t
          .losa(-4.2, 5, -1.2, 7.8)
          .losa(1.2, 5, 4.2, 7.8)
          .losa(-4.2, 7.8, 4.2, 8.8)
          .losa(-4.2, 8.8, 1.4, 11.6)
          .losa(-4.2, 11.6, 4.2, 12.6)
          .losa(-1.4, 12.6, 4.2, 15.4)
          .losa(-4.2, 15.4, 4.2, 16.4)
          .losa(-4.2, 16.4, -1.2, 19.2)
          .losa(1.2, 16.4, 4.2, 19.2)
      )
      .falso(t =>
        t
          .losa(-1.2, 5, 1.2, 7.8)
          .losa(1.4, 8.8, 4.2, 11.6)
          .losa(-4.2, 12.6, -1.4, 15.4)
          .losa(-1.2, 16.4, 1.2, 19.2)
      )
      .losa(-6.2, 19.2, 4.2, 25.6, 0, [0, 0, 2.6, 2.6])
      .pon({
        salida: [-2.8, 1.7],
        abiertos: [[4.2, 8.8, 4.2, 16.4]],
        hoyos: [[-3.6, 22.8]],
        ventiladores: [[-6.4, 12.4, 0, 12, 2.2, 5]],
        aspas: [[0.6, 22.4, 3, 1.8, 6, 0]],
        bumpers: [
          [-2, 21],
          [-4.8, 24]
        ],
        bloques: [
          [0, 6.4],
          [2.8, 10.2],
          [-2.8, 14],
          [0, 17.8],
          [3.4, 21]
        ]
      })
  )
];
