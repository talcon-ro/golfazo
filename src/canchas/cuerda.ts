/* Cuerda Floja: atajos angostos y sin pared, sobre el vacío */

import { rombo } from './piezas';
import type { DatosHoyo } from './tipos';
import { hoyo as H } from './trazo';

/** Los senderos son de otro color: así se ve de lejos dónde no hay pared */
const SOGA = '#8a6d4c';

/* Cuerda Floja: plantas grandes unidas por senderos apenas más anchos que la pelota. Siempre hay un camino con paredes,
   más largo; por el sendero se llega antes, si no se cae. */
export const cuerda: DatosHoyo[] = [
  H('El primer paso', 2, trazo =>
    trazo
      .losa(-3.4, 0, 3.4, 7, 0, [1.6, 1.6])
      .sendero([0, 7], [0, 12.4], { ancho: 1.6, color: SOGA })
      .losa(-3.2, 12.4, 3.2, 18.4, 0, [0, 0, 2, 2])
      .pon({
        hoyos: [[1.9, 15.3]],
        cajas: [rombo(2, 5, 1)],
        bumpers: [[-1.9, 16]],
        bloques: [
          [-2, 5],
          [0, 9.7],
          [2, 14]
        ]
      })
  ),
  // por la soga se llega derecho al ochavo, que manda la pelota al hoyo; por la derecha hay que bajar y dar la vuelta
  H('El atajo', 3, trazo =>
    trazo
      .losa(-5, 0, 5, 6.6, 0, [1.6, 1.6])
      .sendero([-3, 6.6], [-3, 15], { ancho: 1.2, alturas: [0, -1], color: SOGA })
      .cuesta(1, 6.6, 5, 11, 0, -1)
      .losa(1, 11, 5, 15, -1)
      .losa(-5, 15, 5, 21.6, -1, [0, 0, 1.6, 4])
      .pon({
        salida: [-1.4, 1.7],
        muros: [[2.4, 2.5, 3.8, 2.9]],
        hoyos: [[1.4, 19.2]],
        cajas: [rombo(3, 13, 1.1)],
        bumpers: [
          [3.4, 17.4],
          [3.3, 14.9]
        ],
        bloques: [
          [-3, 5],
          [3, 5],
          [-3, 16.6]
        ]
      })
  ),
  H('Dos pozos', 3, trazo =>
    trazo
      .losa(-6.4, 0, 6.4, 6, 0, [2, 2])
      .sendero([-5.2, 6], [-5.2, 12], { ancho: 1.2, alturas: [0, -1], color: SOGA })
      .sendero([5.2, 6], [5.2, 12], { ancho: 1.2, alturas: [0, -1], color: SOGA })
      .cuesta(-2, 6, 2, 12, 0, -1)
      .marco(-6.4, 12, 0, 22.4, [-4, 15, -1.2, 15, -1.2, 17.6, -4, 17.6], -1, [0, 0, 0, 2.4])
      .marco(0, 12, 6.4, 22.4, [1.2, 15, 4, 15, 4, 17.6, 1.2, 17.6], -1, [0, 0, 2.4, 0])
      .borde(-4, 15, -1.2, 17.6)
      .borde(1.2, 15, 4, 17.6)
      .pon({
        hoyos: [[0, 20.4]],
        impulsos: [
          [-5.2, 4, 90, 2.2, 1.6],
          [5.2, 4, 90, 2.2, 1.6]
        ],
        cajas: [rombo(0, 13.6, 1.1), rombo(-5.3, 15.3, 0.85)],
        bumpers: [
          [0, 18.4],
          [5.2, 13.3]
        ],
        bloques: [
          [-3, 3],
          [3, 3],
          [0, 9]
        ]
      })
  ),
  // el viento empuja para un lado y después para el otro
  H('Cuatro cuerdas', 3, trazo =>
    trazo
      .losa(-5.2, 0, 5.2, 6.4, 0, [1.8, 1.8])
      .sendero([-4.2, 6.4], [-4.2, 16], { ancho: 1.2, alturas: [0, -1], color: SOGA })
      .sendero([-1.4, 6.4], [-1.4, 16], { ancho: 1.2, alturas: [0, -1], color: SOGA })
      .sendero([1.4, 6.4], [1.4, 16], { ancho: 1.2, alturas: [0, -1], color: SOGA })
      .sendero([4.2, 6.4], [4.2, 16], { ancho: 1.2, alturas: [0, -1], color: SOGA })
      .losa(-5.2, 16, 5.2, 26, -1, [0, 0, 3, 3])
      .pon({
        hoyos: [[0, 24]],
        impulsos: [
          [-4.2, 4.6, 90, 2, 1.4],
          [1.4, 4.6, 90, 2, 1.4]
        ],
        ventiladores: [
          [-7.4, 9.4, 0, 13, 2.2, 5],
          [7.4, 13, 180, 13, 2.2, 5]
        ],
        aspas: [[0, 19.6, 4, 2.2, 6, 0]],
        bumpers: [
          [-3.6, 21.6],
          [3.6, 21.6],
          [-3.2, 23.3]
        ],
        bloques: [
          [-2.8, 2.6],
          [2.8, 2.6],
          [0, 17.2]
        ]
      })
  ),
  // por la izquierda, la pared recta del rombo manda la pelota justo al segundo sendero
  H('La ronda', 4, trazo =>
    trazo
      .planta([0, 0, 4, 4, 0, 8, -4, 4])
      .sendero([-3, 5], [-5.5, 7.5], { ancho: 1.3, apoyo: [45, 45], color: SOGA })
      .sendero([2, 6], [4.5, 8.5], { ancho: 2.2, apoyo: [-45, -45], color: SOGA })
      .planta([-6.5, 6.5, -2.5, 10.5, -6.5, 14.5, -8, 13, -8, 8])
      .planta([6.5, 6.5, 8, 8, 8, 13, 6.5, 14.5, 2.5, 10.5])
      .sendero([-5.05, 13.05], [-2.92, 15.92], { ancho: 1.2, apoyo: [-45, -45], color: SOGA })
      .sendero([4.5, 12.5], [2, 15], { ancho: 2.2, apoyo: [45, 45], color: SOGA })
      .planta([0, 13, 4.4, 17.4, 0, 21.8, -4.4, 17.4])
      .pon({
        salida: [0, 2],
        cajas: [rombo(-6.4, 11.3, 0.85)],
        hoyos: [[-0.4, 19.2]],
        aspas: [[6.7, 10.5, 3, 1.2, 5, 0]],
        bumpers: [[2.4, 17.6]],
        bloques: [
          [0, 6],
          [-4.4, 10.5],
          [0, 15.4]
        ]
      })
  ),
  // cada ochavo manda la pelota al sendero que sigue: un solo tiro puede recorrerlos todos
  H('El gran abismo', 4, trazo =>
    trazo
      .losa(-10, 0, 3, 6, 0, [1.8, 1.8, 0, 0])
      .losa(-10, 6, -6.4, 22, 0)
      .sendero([-2.4, 6], [-2.4, 11], { ancho: 1.3, color: SOGA })
      .losa(-4, 11, -0.4, 15.4, 0, [0, 0, 0, 3.4])
      .sendero([-0.4, 13.6], [3, 14.1], { ancho: 1.3, apoyo: [90, 90], color: SOGA })
      .losa(3, 12.2, 7.4, 17.4, 0, [0, 4, 0, 0])
      .sendero([6.26, 17.4], [7.6, 22], { ancho: 1.3, color: SOGA })
      .losa(-10, 22, 9.6, 29, 0, [0, 0, 3.4, 2.6])
      .pon({
        salida: [-2.4, 1.7],
        hoyos: [[0, 25.8]],
        impulsos: [[6, 16.4, 74, 1.8, 1.6]],
        aspas: [[-5.4, 25.4, 3, 1.8, 5.5, 0]],
        moviles: [[-8.2, 17.4, 1.4, 0.8, 0.8, 0, 0.9, 0, 3.2, 0]],
        bumpers: [
          [-1.7, 26.2],
          [-1.7, 24.4]
        ],
        cajas: [rombo(-8.2, 10.4, 1.2)],
        bloques: [
          [0.6, 3.6],
          [-2, 12.4],
          [-8.2, 14],
          [4, 16]
        ]
      })
  )
];
