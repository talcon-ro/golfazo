/* Bahía Burbuja: redonda y de vidrio, como el futuro de 2006 */

import { GRADO } from '../comun/numeros';
import type { DatosHoyo, Piso } from './tipos';
import { ASPECTO, hoyo as H, type Trazo } from './trazo';

/* Bahía Burbuja: el futuro como se lo imaginaba en 2006. Vidrio, agua, cielo celeste y pasto que brilla. Un mundo por hoyo:
   la hoja con rocío, el acuario, el reproductor de música, la ciudad verde, el globo de vidrio y la aurora. */
/** Anillo de n gajos entre dos radios, cada uno a su altura. Con radio 0 adentro, un disco */
const anillo = (
  cx: number,
  cv: number,
  r0: number,
  r1: number,
  h0: number,
  h1: number,
  n = 24,
  c?: string
): Piso[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (i * 2 * Math.PI) / n;
    const b = ((i + 1) * 2 * Math.PI) / n;
    const q = (r: number, f: number) => [r3(cx + r * Math.cos(f)), r3(cv + r * Math.sin(f))];
    return r0
      ? { p: [...q(r0, a), ...q(r1, a), ...q(r1, b), ...q(r0, b)], h: [h0, h1, h1, h0], c }
      : { p: [cx, cv, ...q(r1, a), ...q(r1, b)], h: [h0, h1, h1], c };
  });
const r3 = (n: number) => Math.round(n * 1000) / 1000;
/** Une una entrada recta (que termina en v0) con la rueda de n gajos que tiene arriba: sigue sus puntas de la i a la j, de derecha a izquierda */
const cuello = (
  cx: number,
  cv: number,
  R: number,
  v0: number,
  i: number,
  j: number,
  h = 0,
  n = 24,
  c?: string
): Piso[] =>
  Array.from({ length: j - i }, (_, k) => {
    const q = (m: number) => {
      const f = (m * 2 * Math.PI) / n;
      return [r3(cx + R * Math.cos(f)), r3(cv + R * Math.sin(f))];
    };

    const a = q(i + k);
    const b = q(i + k + 1);
    return { p: [a[0], v0, b[0], v0, ...b, ...a], h: [h, h, h, h], c };
  });
/** Puentecito curvo sin paredes entre dos filas de puntos; sube de h0 a h1 */
const puente = (trazo: Trazo, der: number[][], izq: number[][], h0: number, h1: number) => {
  const n = der.length - 1;
  for (let i = 0; i < n; i++) {
    const a = r3(h0 + ((h1 - h0) * i) / n);
    const b = r3(h0 + ((h1 - h0) * (i + 1)) / n);
    trazo.crudo({ p: [...izq[i], ...der[i], ...der[i + 1], ...izq[i + 1]], h: [a, a, b, b] });
    for (const l of [der, izq]) {
      trazo.datos.abiertos!.push([l[i][0], l[i][1], l[i + 1][0], l[i + 1][1]]);
    }
  }
};
export const bahia: DatosHoyo[] = [
  H('Gota de rocío', 2, trazo => {
    trazo.colores('#58cf33', '#b9f28a').losa(-1.6, 0, 1.6, 5.4);
    const N = 18;
    const q = (i: number): [number, number, number] => {
      const f = i / N;
      return [
        1.9 * f * f,
        5.4 + 18 * f,
        1.6 * (1 - f) + 4.7 * Math.pow(Math.sin(Math.PI * f), 0.8) + 0.5 * f
      ];
    }; // la hoja: gajos cada vez más angostos, con la punta doblada

    for (let i = 0; i < N; i++) {
      const [a, v, w] = q(i);
      const [b, u, z] = q(i + 1);
      trazo.crudo({ p: [a - w, v, a + w, v, b + z, u, b - z, u].map(r3), h: [0, 0, 0, 0] });
    }

    trazo.pon({
      salida: [0, 1.7],
      hoyos: [[-1.3, 18.9]],
      bumpers: [
        [0.1, 10.6],
        [-2.7, 13],
        [3.5, 14.4],
        [-0.4, 16.6],
        [-2.3, 16.9]
      ],
      bloques: [
        [0, 7],
        [-3.4, 10.8],
        [4.2, 11.2]
      ]
    });
  }),

  H('Ciudad brisa', 3, trazo => {
    trazo
      .colores('#62cf3c', '#dff5ff', '#4fc3f0')
      .losa(-2.2, 0, 2.2, 6.4, 2.4)
      .cuesta(-2.2, 6.4, 2.2, 12, 2.4, 0.6)
      .marco(
        -2.2,
        12,
        14,
        22.6,
        [2.4, 16.2, 4, 14.6, 8, 14.6, 9.6, 16.2, 9.6, 18.4, 8, 20, 4, 20, 2.4, 18.4],
        0.6,
        [0, 2, 0, 2]
      )
      .cuesta(9.7, 22.6, 14, 26.6, 0.6, 1.8);
    trazo
      .crudo(...cuello(11.85, 31.4, 4.3, 26.6, 16, 20, 1.8), ...anillo(11.85, 31.4, 0, 4.3, 1.8, 1.8, 24))
      .pon({
        hoyos: [[12.2, 32]],
        ventiladores: [
          [-2.6, 21.2, 0, 9, 2.2, 6],
          [14.4, 13.4, 180, 9, 2.2, 6],
          [7, 29.2, 0, 7, 2.2, 6]
        ],
        abiertos: [
          [2.4, 16.2, 4, 14.6],
          [4, 14.6, 8, 14.6],
          [8, 14.6, 9.6, 16.2],
          [9.6, 16.2, 9.6, 18.4],
          [9.6, 18.4, 8, 20],
          [8, 20, 4, 20],
          [4, 20, 2.4, 18.4],
          [2.4, 18.4, 2.4, 16.2],
          [14, 14.6, 14, 19.6],
          [16.15, 31.4, 15.574, 33.55],
          [15.574, 33.55, 14, 35.124]
        ],
        bumpers: [
          [10.4, 32.6],
          [14.6, 33]
        ],
        bloques: [
          [0, 13.6],
          [6, 13.2],
          [6, 21.4],
          [11.9, 25]
        ],
        impulsos: [
          [0, 4.6, 90, 2.2, 1.8],
          [2, 21.4, 0, 2.2, 1.8]
        ],
        muros: [[12.9, 21.3, 14, 22.4]],
        aspas: [[12, 16.6, 3, 1.4, 5, 0]]
      });
  }),

  H('Dale play', 3, trazo => {
    trazo.colores('#1d4f7c', '#e9f4fb', '#3fd0ff').losa(-6.6, 0, -2.2, 4.4).losa(-6.6, 4.4, 6.6, 15.4);
    const cv = 24.4;
    const barra = (
      x: number,
      per: number,
      f: number
    ): [number, number, number, number, number, number, number, number, number, number] => [
      x,
      9.9,
      1.2,
      2.6,
      0.8,
      0,
      0,
      2.2,
      per,
      f
    ];
    trazo.crudo(
      ...cuello(0, cv, 7, 15.4, 16, 18),
      ...anillo(0, cv, 2.9, 7, 0, 0, 24, '#f2f8fc'),
      ...anillo(0, cv, 1.7, 2.9, 0.45, 0, 24, '#cfe3ef'),
      ...anillo(0, cv, 0, 1.7, 0.45, 0.45, 24, '#f2f8fc')
    );
    trazo.pon({
      salida: [-4.4, 1.7],
      hoyos: [[0, cv]],
      moviles: [
        barra(-6.05, 3.4, 0),
        barra(-4, 2.6, 0.3),
        barra(-1.6, 4, 0.6),
        barra(0.8, 2.9, 0.15),
        barra(3.2, 3.6, 0.45),
        barra(5.6, 3.1, 0.8)
      ],
      bumpers: [
        [3.5, 27.9],
        [-3.5, 27.9],
        [-3.5, 20.9],
        [3.5, 20.9]
      ],
      bloques: [
        [-1.3, 14.4],
        [3.4, 14.4],
        [-4.2, 25.9],
        [4.2, 22.9]
      ],
      adornos: [
        ['mando', 0, cv - 4.8, 0, 0, 1.15, 0],
        ['mando', 4.8, cv, 0, 0, 1.15, 1],
        ['mando', -4.8, cv, 0, 0, 1.15, 2],
        ['mando', 0, cv + 4.8, 0, 0, 1.15, 3]
      ]
    });
  }),

  H('El acuario', 3, trazo =>
    trazo
      .colores('#27b6dc', '#8fe6f5', '#ff8f5a')
      .losa(-2.2, 0, 2.2, 6)
      .losa(-7, 6, 7, 11.6, 0, [1.2, 1.2, 0, 0])
      .cuesta(-7, 11.6, -4.6, 15.4, 0, 1.4)
      .losa(-7, 15.4, 7, 21, 1.4, [0, 0, 1.2, 1.2])
      .pon({
        salida: [-1.2, 1.7],
        hoyos: [[6.4, 17.6]],
        abiertos: [
          [-4.6, 11.6, 7, 11.6],
          [-4.6, 11.6, -4.6, 15.4],
          [-4.6, 15.4, 7, 15.4]
        ],
        portales: [
          [4.8, 10.3, 0, -5.4, 20, 0],
          [-5.6, 8.2, 0, 1.6, 17.4, 180]
        ],
        cajas: [
          [-3.4, 8.6, 1.3, 1.3, 0.8, 20],
          [2.2, 9.6, 1.2, 1.2, 0.8, 50],
          [3.4, 17.6, 1.2, 1.2, 0.8, 30]
        ],
        moviles: [[2.9, 7.6, 2.5, 0.8, 1, 0, 1.7, 0, 3, 0, ASPECTO.pez]],
        bumpers: [
          [-0.4, 10],
          [-3.2, 17.8]
        ],
        bloques: [
          [0, 7.4],
          [-5.8, 13.4],
          [3.4, 17]
        ]
      })
  ),

  H('Dos burbujas', 4, trazo => {
    trazo.colores('#2f9be0', '#c9f2ff', '#ffb02e').losa(-2.122, 0, 2.122, 4);
    const cv = 13.2;
    const R = (a: number, r: number, c: number) => [
      r3(r * Math.cos(a * GRADO)),
      r3(c + r * Math.sin(a * GRADO))
    ];
    trazo.crudo(
      ...cuello(0, cv, 8.2, 4, 17, 19),
      ...anillo(0, cv, 0, 8.2, 0, 0),
      ...anillo(0, 29, 0, 5, 0.6, 0.6)
    );
    puente(
      trazo,
      [R(30, 8.2, cv), [8.8, 19.6], [9.6, 22.4], [9, 25.4], [7.3, 28.7], R(15, 5, 29)],
      [R(45, 8.2, cv), [6.8, 20.7], [7.3, 22.6], [6.8, 24.3], [6, 26.2], R(-15, 5, 29)],
      0,
      0.6
    );
    const ab = (c: number, r: number, i: number, n: number) => {
      for (let k = 0; k < n; k++) {
        trazo.datos.abiertos!.push([...R((i + k) * 15, r, c), ...R((i + k + 1) * 15, r, c)] as [
          number,
          number,
          number,
          number
        ]);
      }
    };

    ab(cv, 8.2, 5, 2);
    ab(29, 5, 16, 4);
    trazo.pon({
      salida: [-1, 1.7],
      hoyos: [[-3.7, 30.4]],
      aspas: [[0, cv, 3, 2.9, -9, 0]],
      trampolines: [[-2.9, 18.6, -3.6, 27, 1.8]],
      bumpers: [
        [5.4, 17.4],
        [-0.6, 28],
        [-1.6, 32]
      ],
      bloques: [
        [-4.6, 9],
        [4.6, 9],
        [6.8, 14],
        [8.2, 22.4]
      ]
    });
  }),

  H(
    'Aurora',
    5,
    trazo =>
      trazo
        .colores('#123a7a', '#9ff5e0', '#b48cff')
        .ancho(4)
        .recto(5)
        .impulso(-1.6)
        .recto(3, 1)
        .curva(32, 9)
        .cornisa()
        .curva(-32, 9)
        .cornisa(false)
        .sala(11, 11)
        .muro(-3.5, -0.7, -2.1, 0.7)
        .aspa(-7, 2.8, 4, 3, 6)
        .bumper([-9.2, -3.8], [-2, -3.8])
        .bloques([-5.4, -3.8], [-1.6, 3.8])
        .mueve(-2.8, 5.5, 90)
        .ancho(3.2)
        .recto(3, -0.8)
        .impulso(-1.4)
        .cornisa()
        .recto(7.5)
        .viento(-3.6, -4, -90, 8, 2.2, 8)
        .cornisa(false)
        .recto(1)
        .disco(6.4)
        .bumper([3, -2.8], [3.2, 2.6], [6.6, -1.5], [9, -3.4], [9, 3.4])
        .bloques([6.1, -4.6], [6.1, 4.6])
        .hoyo(10.4, 0.5)
        .pon({
          abiertos: [
            [-2.764, 20.5, -2.764, 25.5],
            [31.582, 28.644, 32.201, 26.739],
            [32.201, 26.739, 32.201, 24.737],
            [32.201, 24.737, 31.582, 22.832]
          ]
        }),
    4
  )
].map((datos, i) => ({ ...datos, suelo: [0, 3, 2, 1, 4, 5][i] })); // el dibujo de cada piso, ver escena/vidrio.ts
