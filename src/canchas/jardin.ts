/* Jardín Laberinto: un laberinto de paredes */

import { GRADO } from '../comun/numeros';
import { rombo } from './piezas';
import type { DatosHoyo } from './tipos';
import { hoyo as H } from './trazo';

/* ------------------------------------------------------------------
   Canchas que se sumaron después de las seis primeras. Cada una tiene
   una idea propia, y sus hoyos van de más fácil a más difícil.
   ------------------------------------------------------------------ */
/** Una pared, de una punta a la otra: x, v, x, v */
export type M4 = [number, number, number, number];
/** Paredes sueltas con forma: brazos que salen de un punto, cada uno [dirección°, largo] */
const brazos = (x: number, v: number, ...l: [number, number][]): M4[] =>
  l.map(([a, r]) => [
    x,
    v,
    +(x + Math.cos(a * GRADO) * r).toFixed(3),
    +(v + Math.sin(a * GRADO) * r).toFixed(3)
  ]);
const Y = (x: number, v: number, r: number, gira = 0) =>
  brazos(x, v, [90 + gira, r], [210 + gira, r], [330 + gira, r]);
/** Pared que dobla: une los puntos en orden. En cada codo los tramos se estiran un poco, así la esquina queda llena */
export const linea = (...p: [number, number][]): M4[] =>
  p.slice(1).map((q, i) => {
    const o = p[i];
    const l = Math.hypot(q[0] - o[0], q[1] - o[1]);
    const u = [(q[0] - o[0]) / l, (q[1] - o[1]) / l];
    const codo = (a?: [number, number], b?: [number, number], c?: [number, number]) => {
      if (!a || !b || !c) {
        return 0;
      }

      const g = Math.abs(Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]));
      return 0.18 * Math.min(1, Math.tan(Math.min(g, 2 * Math.PI - g) / 2));
    };

    const e = codo(p[i - 1], o, q);
    const f = codo(o, q, p[i + 2]);
    return [o[0] - u[0] * e, o[1] - u[1] * e, q[0] + u[0] * f, q[1] + u[1] * f].map(
      k => Math.round(k * 1000) / 1000
    ) as M4;
  });
/* Jardín Laberinto: un laberinto de paredes, todo a la misma altura y sin pozos. Lo difícil es encontrar la banda justa. */
export const jardin: DatosHoyo[] = [
  H('La horqueta', 2, trazo =>
    trazo.losa(-5, 0, 5, 16.4, 0, [2, 2, 2.4, 2.4]).pon({
      hoyos: [[0, 11.4]],
      muros: Y(0, 8.6, 3, 180),
      cajas: [
        [-3.6, 13.8, 1.2, 1.2, 0.8, 45],
        [-2, 4.6, 1.9, 0.6, 0.9, 30, 9]
      ],
      bumpers: [[1.5, 13.4]],
      bloques: [
        [-3.6, 7.4],
        [3.6, 7.4]
      ]
    })
  ),
  H('Dos codos', 3, trazo =>
    trazo.losa(-6.4, 0, 6.4, 18, 0, [2.2, 2.2, 2.2, 2.2]).pon({
      salida: [-4, 1.9],
      hoyos: [[4, 14.4]],
      muros: [...linea([-1.6, 0.2], [-1.6, 7.2], [3.2, 7.2]), ...linea([1, 17.8], [1, 11.2], [-3.2, 11.2])],
      aspas: [[0.4, 9.2, 2, 1.1, 6, 0]],
      bumpers: [[4.8, 9.4]],
      bloques: [
        [-4.4, 9.4],
        [3.6, 3.6],
        [-1.6, 14.2]
      ]
    })
  ),
  H('Dos diagonales', 3, trazo =>
    trazo
      .planta([
        -4.6, 0, 4.6, 0, 7, 2.4, 7, 12.6, 4.6, 15, 0.8, 15, 0.8, 18.2, -1.4, 20.4, -5, 20.4, -7, 18.4, -7, 2.4
      ])
      .pon({
        hoyos: [[-2.6, 17]],
        muros: [
          ...linea([-6.8, 3.4], [-0.6, 9]),
          ...linea([-1.4, 3], [4.8, 8.6]),
          ...linea([-6.8, 13], [-3, 13]),
          ...linea([-3, 13], [-3, 14.6]),
          ...linea([3.4, 14.8], [3.4, 11.6])
        ],
        bumpers: [[-4.9, 17.4]],
        ventiladores: [[-7.4, 15.4, 0, 8, 2.2, 5]],
        bloques: [
          [4.4, 4],
          [-5, 9.4],
          [5.2, 12.4]
        ]
      })
  ),
  H('Dos banderas', 3, trazo =>
    trazo
      .planta([
        -3.2, 0, 3.2, 0, 5, 1.8, 5, 7.6, 7.6, 7.6, 10, 10, 10, 17, 7.6, 19.4, -7.6, 19.4, -10, 17, -10, 10,
        -7.6, 7.6, -5, 7.6, -5, 1.8
      ])
      .pon({
        hoyos: [
          [-3, 16.6],
          [2.7, 15.2]
        ],
        muros: [
          ...Y(0, 5, 2.4, 180),
          ...linea([-6, 9.8], [6, 9.8]),
          ...linea([0, 9.8], [0, 19.2]),
          ...linea([-0.2, 13.4], [-5.6, 13.4]),
          ...linea([-5.2, 19.2], [-5.2, 15.3]),
          ...linea([0.2, 13.4], [5.6, 13.4]),
          ...linea([5.2, 19.2], [5.2, 15.3])
        ],
        aspas: [[-7.8, 11.8, 3, 1.5, 5, 0]],
        ventiladores: [[10.4, 12.6, 180, 8, 2.2, 5]],
        bumpers: [
          [-7.6, 15.6],
          [7.6, 15.6],
          [3.7, 7.5]
        ],
        bloques: [
          [-3.4, 3],
          [3.4, 3],
          [-3, 11.6],
          [3, 11.6]
        ]
      })
  ),
  H('Los pasadizos', 4, trazo =>
    trazo.losa(-7, 0, 7, 21, 0, [2.2, 2.2, 2.2, 2.2]).pon({
      salida: [-4.4, 1.9],
      hoyos: [[5.6, 17.4]],
      muros: [
        ...linea([-6.8, 5.4], [-3.6, 5.4]),
        ...linea([-2, 5.4], [3.6, 5.4], [3.6, 7.6]),
        ...linea([6.8, 10.6], [0.7, 10.6], [0.7, 9]),
        ...linea([-6.8, 15.4], [0.4, 15.4]),
        ...linea([0.4, 13.8], [0.4, 17]),
        ...linea([6.8, 15.4], [3.4, 15.4])
      ],
      moviles: [[1.9, 15.4, 0.7, 0.7, 0.8, 0, 0.5, 0, 3.2, 0]],
      aspas: [[-2.6, 8.2, 2, 1.5, 5, 0]],
      impulsos: [[5.2, 8, 90, 2.2, 1.8]],
      bumpers: [[-2.6, 12.8]],
      bloques: [
        [4.8, 3],
        [1.8, 7.8],
        [-4.8, 12.8],
        [-3.6, 18.4]
      ]
    })
  ),
  H('El caracol', 4, trazo =>
    trazo.losa(-9, 0, 9, 23, 0, [3.6, 3.6, 3.6, 3.6]).pon({
      cajas: [rombo(0.6, 15, 0.85)],
      hoyos: [[0.4, 13]],
      muros: [
        ...linea([2.2, 19.6], [-5.4, 19.6], [-5.4, 6.4], [5.4, 6.4], [5.4, 19.6]),
        ...linea(
          [-0.7, 14.2],
          [-0.7, 11.4],
          [2.2, 11.4],
          [2.2, 15.4],
          [1, 16.6],
          [-1, 16.6],
          [-2.2, 15.4],
          [-2.2, 11.4]
        ),
        ...linea([2.4, 13.6], [5.2, 13.6]),
        ...linea([-8.8, 11], [-7.4, 11])
      ],
      trampolines: [[0.9, 4.5, 0.9, 8.4, 0.8]],
      bumpers: [
        [3.6, 8.2],
        [7.6, 17]
      ],
      aspas: [
        [-3.4, 9.4, 3, 1.3, 4.4, 0],
        [-3.8, 15, 2, 1.2, -4.6, 0.2],
        [7.2, 9, 2, 1.4, 4.6, 0]
      ],
      bloques: [
        [-5, 3.6],
        [5, 3.6],
        [0, 21.2],
        [0, 18],
        [3.8, 11.2]
      ]
    })
  )
];
