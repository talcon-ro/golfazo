import type { DatosCancha, DatosHoyo } from './tipos';
import { hoyo as H, type Trazo } from './trazo';

/* ------------------------------------------------------------------
   Canchas que se sumaron después de las seis primeras. Cada una tiene
   una idea propia, y sus hoyos van de más fácil a más difícil.
   ------------------------------------------------------------------ */
type M4 = [number, number, number, number];

/** Paredes sueltas con forma: brazos que salen de un punto, cada uno [dirección°, largo] */
const brazos = (x: number, v: number, ...l: [number, number][]): M4[] =>
  l.map(([a, r]) => [
    x,
    v,
    +(x + Math.cos((a * Math.PI) / 180) * r).toFixed(3),
    +(v + Math.sin((a * Math.PI) / 180) * r).toFixed(3)
  ]);
const Y = (x: number, v: number, r: number, gira = 0) =>
  brazos(x, v, [90 + gira, r], [210 + gira, r], [330 + gira, r]);
/** Pared que dobla: une los puntos en orden. En cada codo los tramos se estiran un poco, así la esquina queda llena */
const linea = (...p: [number, number][]): M4[] =>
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

/* Jardín Enredado: un laberinto de paredes, todo a la misma altura y sin pozos. Lo difícil es encontrar la banda justa. */
const jardin: DatosHoyo[] = [
  H('La horqueta', 2, t =>
    t.losa(-5, 0, 5, 16.4, 0, [2, 2, 2.4, 2.4]).pon({
      hoyos: [[0, 11.4]],
      muros: Y(0, 8.6, 3, 180),
      cajas: [[-3.6, 13.8, 1.2, 1.2, 0.8, 45]],
      bumpers: [[1.5, 13.4]],
      bloques: [
        [-3.6, 7.4],
        [3.6, 7.4]
      ]
    })
  ),
  H('Dos codos', 3, t =>
    t.losa(-6.4, 0, 6.4, 18, 0, [2.2, 2.2, 2.2, 2.2]).pon({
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
  H('El embudo', 3, t =>
    t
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
  H('Dos salidas', 3, t =>
    t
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
          [7.6, 15.6]
        ],
        bloques: [
          [-3.4, 3],
          [3.4, 3],
          [-3, 11.6],
          [3, 11.6]
        ]
      })
  ),
  H('Cerraduras', 4, t =>
    t.losa(-7, 0, 7, 21, 0, [2.2, 2.2, 2.2, 2.2]).pon({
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
  H('El corazón', 4, t =>
    t.losa(-9, 0, 9, 23, 0, [3.6, 3.6, 3.6, 3.6]).pon({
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

type Caja = [number, number, number, number, number, number];

/* Cascada de la Suerte: después de la salida todo es bajada, y la bajada desemboca derecho en cinco copas. La del medio es la buena; las otras suman golpes.
   No hay ningún piso plano antes de las copas: ahí alguien frenaría y le apuntaría tranquilo a la del medio. */
/** La última rampa, de v0 a v1 y desde la altura h hasta 0, con las cinco copas al pie: la pelota que entra en ella termina en alguna.
    El medio está levantado (lomo) y la rampa se abre hacia las copas que suman: a la buena se llega con suerte o con un tiro muy fino */
const caida = (t: Trazo, v0: number, v1: number, h: number, lomo: number) => {
  const vf = v1 - 1.4;
  const hf = (h * 1.4) / (v1 - v0);
  const m = (v0 + vf) / 2;
  const H = (h + hf) / 2 + lomo; // el lomo no llega a las paredes ni a las bocas: apretaba a la pelota contra la pared y ahí se frenaba
  return t
    .cuesta(-3.9, v0, -2.6, vf, h, hf)
    .cuesta(2.6, v0, 3.9, vf, h, hf)
    .crudo(
      ...[-2.6, 2.6].flatMap(x => {
        const l = (p: number[], q: number[]) => ({
          p: x < 0 ? p : [p[2], p[3], p[0], p[1], p[4], p[5]],
          h: x < 0 ? q : [q[1], q[0], q[2]]
        });
        return [
          l([x, v0, 0, v0, 0, m], [h, h, H]),
          l([x, v0, 0, m, x, vf], [h, H, hf]),
          l([x, vf, 0, m, 0, vf], [hf, H, hf])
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
const rombo = (x: number, v: number, l = 0.7): Caja => [x, v, l, l, 0.8, 45];
/** Un rombo que va y viene: por más que alguien se aprenda el tiro, el resultado depende del momento */
const baila = (
  x: number,
  v: number,
  l: number,
  a: number,
  seg: number
): NonNullable<DatosHoyo['moviles']>[number] => [x, v, l, l, 0.8, 45, a, 0, seg, 0];
const cascada: DatosHoyo[] = [
  H('Dos caídas', 2, t =>
    caida(t.losa(-3.9, 0, 3.9, 3, 3.4, [1.4, 1.4]).cuesta(-3.9, 3, 3.9, 9, 3.4, 2.3), 9, 18, 1.85, 0.25).pon({
      salida: [0, 1.4],
      cajas: [rombo(0.07, 7.2, 1.2)],
      moviles: [
        [11.8, 1],
        [14.6, -1]
      ].flatMap(([v, a]) => [-1.7, 1.7].map(x => baila(x, v, 0.8, a, 3))),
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
  H('Los clavos', 2, t =>
    caida(t.losa(-3.9, 0, 3.9, 3, 2.5, [1.4, 1.4]), 3, 15.4, 2.5, 0.2).pon({
      salida: [0, 1.4],
      cajas: [5.8, 10.4].flatMap(v => [rombo(-1.3, v, 0.6), rombo(1.3, v, 0.6)]),
      moviles: [
        [8.1, -0.5],
        [12.7, 0.5]
      ].flatMap(([v, a]) => [-2.3, 0, 2.3].map(x => baila(x, v, 0.6, a, 2.6))),
      bloques: [
        [-2.8, 5.8],
        [2.8, 5.8],
        [0, 10.4]
      ]
    })
  ),
  H('El partidor', 2, t =>
    caida(
      t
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
      moviles: [baila(-1.6, 17.6, 0.7, 0.8, 2.6), baila(1.6, 17.6, 0.7, 0.8, 2.6)],
      bloques: [
        [-2.8, 7.2],
        [2.8, 7.2],
        [0, 12.2]
      ]
    })
  ),
  H('Tres filas', 2, t =>
    caida(t.losa(-3.9, 0, 3.9, 3, 3.3, [1.4, 1.4]), 3, 18, 3.3, 0.2).pon({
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
  H('La alfombra', 2, t =>
    caida(t.losa(-3.9, 0, 3.9, 9, 2.4, [1.4, 1.4]), 9, 20, 2.4, 0.25).pon({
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
  H('La cadena', 2, t =>
    caida(
      t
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

/* Islas Vaivén: islas sueltas, sin puentes. Los bordes pintados van de a pares: la pelota que cruza uno sigue de largo por el otro, con la misma velocidad.
   Salir de frente es entrar de frente, así que se puede apuntar "a través" del borde. */
const islas: DatosHoyo[] = [
  H('El borde azul', 2, t =>
    t
      .losa(-3.4, 0, 3.4, 9.4, 0, [1.6, 1.6])
      .losa(6.4, 4, 13.2, 17.4, 0, [0, 0, 2, 2])
      .pon({
        pasos: [[-2.4, 9.4, 2.4, 9.4, 7.4, 4, 12.2, 4, 3]],
        hoyos: [[11.3, 13.6]],
        cajas: [rombo(9.8, 9.4, 1.3)],
        bumpers: [[8.2, 14.4]],
        bloques: [
          [-2, 5.6],
          [2, 5.6],
          [8, 9.6]
        ]
      })
  ),
  H('Da la vuelta', 3, t =>
    t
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
        cajas: [rombo(2.2, 10.2, 1)],
        bloques: [
          [-2.6, 6],
          [2.4, 3],
          [10.6, 11.6]
        ]
      })
  ),
  H('Tres islas', 3, t =>
    t
      .losa(-3.2, 0, 3.2, 9, 0, [1.4, 1.4])
      .losa(6.6, 1.8, 17, 9, 0, [2.8, 0, 1.4, 0])
      .losa(6.6, 12.6, 17, 20, 0, [0, 1.6, 2, 0])
      .pon({
        pasos: [
          [-2.2, 9, 2.2, 9, 17, 2.8, 17, 7.2, 1],
          [7.2, 9, 10.8, 9, 6.6, 14.4, 6.6, 18, 0]
        ],
        hoyos: [[14.6, 17.4]],
        cajas: [rombo(0, 5.4, 1)],
        bumpers: [[12.4, 6.6]],
        aspas: [[11, 16.2, 3, 1.5, 5, 0]],
        ventiladores: [[17.6, 14.6, 180, 8, 2.2, 5]],
        bloques: [
          [-2, 6.6],
          [2, 6.6],
          [12.4, 3.4],
          [8, 13.6]
        ]
      })
  ),
  H('Los lomos', 3, t => {
    for (const [x, v, w] of [
      [-3.2, 3.6, 6.4],
      [6.4, 4.2, 6.4]
    ]) {
      t.cuesta(x, v, x + w, v + 1.6, 0, 0.3).cuesta(x, v + 1.6, x + w, v + 3.2, 0.3, 0);
    }

    return t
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
  H('La escalera', 4, t =>
    t
      .losa(-3.2, 0, 3.2, 8.4, 0, [1.4, 1.4])
      .losa(5.6, 5, 12.4, 13, 0.9, [0, 0, 0, 3])
      .losa(15, 8.4, 22.4, 16.4, 1.8, [0, 3, 0, 0])
      .losa(24.8, 13, 32.2, 25, 2.7, [0, 0, 2.2, 2.2])
      .pon({
        pasos: [
          [-2, 8.4, 2, 8.4, 6.6, 5, 10.6, 5, 2],
          [12.4, 8.6, 12.4, 12.2, 15, 9.4, 15, 13, 1],
          [18.4, 16.4, 21.8, 16.4, 26, 13, 29.4, 13, 0]
        ],
        hoyos: [[27.2, 21.8]],
        ventiladores: [[-3.8, 4.6, 0, 8, 2.2, 5]],
        cajas: [rombo(10.4, 10.6, 0.8)],
        moviles: [[18.2, 11, 0.7, 1.6, 0.8, 0, 0, 1.2, 3.2, 0]],
        aspas: [[28.4, 17.4, 3, 1.7, 5, 0]],
        bumpers: [
          [17, 14.6],
          [30.4, 21.8]
        ],
        bloques: [
          [2, 5.8],
          [7.6, 8.4],
          [16.4, 9.6],
          [30.6, 15]
        ]
      })
  ),
  H('La herradura', 4, t =>
    t
      .planta([-9, 0, -3.4, 0, -3.4, 10.6, 3.4, 10.6, 3.4, 0, 9, 0, 9, 17, -9, 17])
      .losa(-5, 21, 5, 32.6, 0, [2, 2, 0, 0])
      .pon({
        salida: [-6.2, 1.6],
        pasos: [
          [-8.2, 17, -4.4, 17, 4.4, 17, 8.2, 17, 0],
          [-1.9, 17, 1.9, 17, -1.9, 21, 1.9, 21, 1],
          [4.4, 0, 8, 0, -1.8, 32.6, 1.8, 32.6, 2]
        ],
        hoyos: [[0, 27]],
        muros: [
          ...linea([-2.4, 29.4], [-2.4, 25], [2.4, 25], [2.4, 29.4]),
          ...linea([3.4, 13.4], [3.4, 16.8]),
          ...linea([3.6, 9.4], [6.4, 9.4]),
          ...linea([8.8, 5.6], [6, 5.6])
        ],
        aspas: [
          [-6.2, 9.4, 3, 1.7, 5, 0],
          [0, 13.8, 2, 1.7, -5, 0]
        ],
        cajas: [rombo(-6.2, 5, 1), rombo(0, 30.2, 0.8)],
        impulsos: [[4.9, 7.4, -90, 2, 2.2]],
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

export const NUEVAS: DatosCancha[] = [
  {
    id: 'jardin',
    nombre: 'Jardín Enredado',
    lema: 'Paredes por todos lados: siempre hay otra salida',
    hoyos: jardin
  },
  {
    id: 'cascada',
    nombre: 'Cascada de la Suerte',
    lema: 'Cinco copas al fondo: la del medio es la buena',
    hoyos: cascada
  },
  {
    id: 'islas',
    nombre: 'Islas Vaivén',
    lema: 'Cruzá un borde y seguí de largo en otra isla',
    hoyos: islas,
    enObra: true
  }
];
