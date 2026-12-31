/* Cascada de la Suerte: cinco copas al fondo, cada una con su puntaje */

import { linea, type M4 } from './jardin';
import { rombo, type Caja } from './piezas';
import type { DatosHoyo } from './tipos';
import { hoyo as H, type Trazo } from './trazo';

/* Cascada de la Suerte: después de la salida todo es bajada, y la bajada desemboca derecho en cinco copas. La del medio es la buena; las otras suman golpes.
   No hay ningún piso plano antes de las copas: ahí alguien frenaría y le apuntaría tranquilo a la del medio. */
/** La última rampa, de v0 a v1 y desde la altura h hasta 0, con las cinco copas al pie: la pelota que entra en ella termina en alguna.
    El medio está levantado (lomo) y la rampa se abre hacia las copas que suman: a la buena se llega con suerte o con un tiro muy fino */
const caida = (trazo: Trazo, v0: number, v1: number, h: number, lomo: number) => {
  const vf = v1 - 1.4;
  const hf = (h * 1.4) / (v1 - v0);
  const m = (v0 + vf) / 2;
  const cima = (h + hf) / 2 + lomo; // el lomo no llega a las paredes ni a las bocas: apretaba a la pelota contra la pared y ahí se frenaba
  return trazo
    .cuesta(-3.9, v0, -2.6, vf, h, hf)
    .cuesta(2.6, v0, 3.9, vf, h, hf)
    .crudo(
      ...[-2.6, 2.6].flatMap(x => {
        const l = (p: number[], q: number[]) => ({
          p: x < 0 ? p : [p[2], p[3], p[0], p[1], p[4], p[5]],
          h: x < 0 ? q : [q[1], q[0], q[2]]
        });
        return [
          l([x, v0, 0, v0, 0, m], [h, h, cima]),
          l([x, v0, 0, m, x, vf], [h, cima, hf]),
          l([x, vf, 0, m, 0, vf], [hf, cima, hf])
        ];
      })
    )
    .cuesta(-3.9, vf, 3.9, v1, hf, 0)
    .losa(-3.9, v1, 3.9, v1 + 1.1)
    .pon({
      hoyos: [0, -1.632, 1.632, -3.264, 3.264].map((x): [number, number] => [x, v1 + 0.5]),
      suma: [0, 1, 1, 2, 2],
      muros: SEPARAN.map((x): M4 => [x, v1 - 1, x, v1 + 1.1]),
      cajas: SEPARAN.map((x): Caja => [x, v1 - 1, 0.3, 0.3, 0.56, 45])
    });
};
/** Los cuatro separadores dejan las cinco bocas del mismo ancho. Terminan en punta: contra un frente plano la pelota se quedaba apoyada */
const SEPARAN = [-2.448, -0.816, 0.816, 2.448];
/** Un rombo que va y viene: por más que alguien se aprenda el tiro, el resultado depende del momento */
const baila = (
  x: number,
  v: number,
  l: number,
  a: number,
  seg: number
): NonNullable<DatosHoyo['moviles']>[number] => [x, v, l, l, 0.8, 45, a, 0, seg, 0];
export const cascada: DatosHoyo[] = [
  H('Dos caídas', 2, trazo =>
    caida(
      trazo.losa(-3.9, 0, 3.9, 3, 3.4, [1.4, 1.4]).cuesta(-3.9, 3, 3.9, 9, 3.4, 2.3),
      9,
      18,
      1.85,
      0.25
    ).pon({
      salida: [0, 1.4],
      cajas: [rombo(0.07, 7.2, 1.2)],
      moviles: [
        baila(0, 10.2, 0.8, 1.2, 3),
        ...[
          [11.8, 1],
          [14.6, -1]
        ].flatMap(([v, a]) => [-1.7, 1.7].map(x => baila(x, v, 0.8, a, 3))),
        // el arquero: va y viene justo antes de la copa buena
        baila(0, 15.7, 0.7, 0.9, 2.4)
      ],
      bumpers: [
        [-2.1, 5.8],
        [2.1, 5.8]
      ],
      bloques: [
        [-3, 8],
        [3, 8],
        [0, 4.6]
      ]
    })
  ),
  H('Los clavos', 2, trazo =>
    caida(trazo.losa(-3.9, 0, 3.9, 3, 2.5, [1.4, 1.4]), 3, 15.4, 2.5, 0.2).pon({
      salida: [0, 1.4],
      cajas: [5.8, 10.4].flatMap(v => [rombo(-1.3, v, 0.6), rombo(1.3, v, 0.6)]),
      moviles: [
        baila(0, 4.6, 0.9, 1.4, 3),
        ...[
          [8.1, -0.5],
          [12.7, 0.5]
        ].flatMap(([v, a]) => [-2.3, 0, 2.3].map(x => baila(x, v, 0.6, a, 2.6))),
        baila(0, 13.9, 0.6, 1, 2)
      ],
      bloques: [
        [-2.8, 5.8],
        [2.8, 5.8],
        [0, 10.4]
      ]
    })
  ),
  H('El partidor', 2, trazo =>
    caida(
      trazo
        .losa(-3.9, 0, 3.9, 3.4, 2.4, [1.4, 1.4])
        .crudo(
          { p: [-3.9, 3.4, -1.6, 3.4, -1.6, 10.4, -3.9, 10.4], h: [2.4, 2.4, 2, 2] },
          { p: [3.9, 3.4, 3.9, 10.4, 1.6, 10.4, 1.6, 3.4], h: [2.4, 2, 2, 2.4] },
          { p: [-1.6, 3.4, 0, 5, 0, 9, -1.6, 10.4], h: [2.4, 2.76, 2.5, 2] },
          { p: [1.6, 3.4, 1.6, 10.4, 0, 9, 0, 5], h: [2.4, 2, 2.5, 2.76] },
          { p: [-1.6, 3.4, 1.6, 3.4, 0, 5], h: [2.4, 2.4, 2.76] },
          { p: [-1.6, 10.4, 0, 9, 1.6, 10.4], h: [2, 2.5, 2] }
        ),
      10.4,
      20.6,
      2,
      0.25
    ).pon({
      salida: [0, 1.4],
      ventiladores: [
        [-4.2, 5, 20, 8, 2.2, 4],
        [4.2, 7.6, 160, 8, 2.2, 4]
      ],
      cajas: [
        [-2, 13, 2.2, 0.5, 0.6, -52],
        [2, 13, 2.2, 0.5, 0.6, 52]
      ],
      aspas: [[0, 16.2, 2, 1.3, 5, 0]],
      moviles: [
        baila(0, 5, 0.9, 1.4, 3),
        baila(-1.6, 17.6, 0.7, 0.8, 2.6),
        baila(1.6, 17.6, 0.7, 0.8, 2.6),
        baila(0, 18.7, 0.6, 0.9, 2.2)
      ],
      bloques: [
        [-2.8, 7.2],
        [2.8, 7.2],
        [0, 12.2]
      ]
    })
  ),
  H('Tres filas', 2, trazo =>
    caida(trazo.losa(-3.9, 0, 3.9, 3, 3.3, [1.4, 1.4]), 3, 18, 3.3, 0.2).pon({
      salida: [0, 1.4],
      cajas: [
        rombo(0.07, 6, 1.4),
        ...[
          [-2.8, 8.6],
          [2.8, 8.6]
        ].map(([x, v]): Caja => [x, v, 0.5, 0.5, 2.2, 45])
      ],
      bumpers: [
        [0, 9],
        [-2.1, 11.4],
        [2.1, 11.4],
        [-1.7, 14.2],
        [0, 14.2],
        [1.7, 14.2]
      ],
      bloques: [
        [-2.6, 5.6],
        [2.6, 5.6],
        [0, 11.4]
      ]
    })
  ),
  H('Los aceleradores', 2, trazo =>
    caida(trazo.losa(-3.9, 0, 3.9, 9, 2.4, [1.4, 1.4]), 9, 20, 2.4, 0.25).pon({
      salida: [-2.4, 1.4],
      muros: [
        ...linea([-3.7, 3.6], [-0.4, 3.6]),
        ...linea([1.6, 1.8], [1.6, 5]),
        ...linea([3.7, 6.6], [-0.6, 6.6]),
        ...linea([-2.6, 5.4], [-2.6, 8.4])
      ],
      impulsos: [
        [-2.5, 10.8, 65, 2.2, 1.8],
        [0.1, 11.4, 110, 2.2, 1.8],
        [2.6, 11, 100, 2.2, 1.8],
        [-1.4, 14, 100, 2.2, 1.8],
        [1.5, 14, 75, 2.2, 1.8]
      ],
      cajas: [rombo(-1.6, 16.8, 0.8), rombo(1.6, 16.8, 0.8), rombo(0.07, 17.4, 0.7)],
      bloques: [
        [2.8, 3.4],
        [-3.2, 7],
        [3, 8]
      ]
    })
  ),
  H('Salto al vacío', 2, trazo =>
    caida(
      trazo
        .losa(-3.9, 0, 3.9, 4, 5.2, [1.4, 1.4])
        .cuesta(-3.9, 4, 3.9, 9, 5.2, 4)
        .cuesta(-3.9, 10.6, 3.9, 17, 3.2, 2.5),
      17,
      29,
      2.5,
      0.3
    )
      .borde(-3.9, 9, 3.9, 10.6)
      .pon({
        salida: [0, 1.4],
        enlaces: [-2.6, 0, 2.6].map((x): M4 => [x, 8.6, x, 11]),
        muros: [...linea([-1.1, 3.4], [1.1, 3.4])],
        impulsos: [
          [-2.8, 7, 80, 2.2, 1.8],
          [2.8, 7, 100, 2.2, 1.8]
        ],
        cajas: [
          rombo(0.07, 7, 1),
          rombo(-0.07, 13.8, 1.3),
          [-2, 20.2, 2.2, 0.5, 0.6, -52],
          [2, 20.2, 2.2, 0.5, 0.6, 52],
          rombo(-1.6, 26.2, 0.7),
          rombo(1.6, 26.2, 0.7)
        ],
        ventiladores: [[-4.3, 15.6, 0, 8, 2.2, 5]],
        aspas: [[0, 23.2, 2, 1.5, 5, 0]],
        bumpers: [
          [-2.6, 12.2],
          [2.6, 12.2]
        ],
        bloques: [
          [-2.9, 14],
          [2.9, 14],
          [0, 11.6],
          [0, 18.6]
        ]
      })
  )
];
