import type { DatosCancha, DatosHoyo, Piso } from './tipos';
import { ASPECTO, hoyo as H, type Trazo } from './trazo';

/* ------------------------------------------------------------------
   Canchas especiales: mundos con dibujo propio. Para sumar otra:
   sus hoyos acá, su entrada en ESPECIALES, sus colores en
   escena/temas.ts y su foto en public/canchas/<id>.jpg.
   ------------------------------------------------------------------ */

/* Barrio Rosquilla: homenaje a los dibujos animados de los domingos. Colores planos, contorno negro y un paseo por
   el barrio: la cuadra, el living, la escuela, la usina, la rosquillería y la vuelta a casa. Todo es propio. */
const rosquilla: DatosHoyo[] = [
  H(
    'La cuadra',
    3,
    t =>
      t
        .colores('#8d93b8', '#ffd21f')
        .recto(10)
        .impulso(-5.1, -0.2)
        .bloques([-3, 1.2])
        .adorno('raya', -7.6, 0)
        .adorno('senda', -2.4, 0, 90)
        .lote(
          -6,
          -7.4,
          7.4,
          9,
          -0.2,
          3,
          ['casa', -0.6, 0.2, 90, 0.82, 0],
          ['cerca', 3, 3, 90, 1],
          ['cerca', 3, -3.2, 90, 1],
          ['buzon', 3, 0.6, 90, 1, 1]
        )
        .lote(
          -5.2,
          6.2,
          5.6,
          9.6,
          -0.2,
          3,
          ['chalet', 0.5, 1.2, -90, 0.78, 1],
          ['arbol', 0.4, -3, 0, 1],
          ['cerca', -2.4, 3.2, 90, 1, 1],
          ['hidrante', -2.2, -0.6, 0, 1],
          ['flores', -2, -2.2, 0, 1, 1]
        )
        .esquina(1)
        .lote(
          3.6,
          -7.2,
          7,
          7.4,
          -0.2,
          3,
          ['casa', -0.6, 0.2, 90, 0.84, 2],
          ['arbol', 2.2, -2.8, 0, 0.9, 1],
          ['buzon', 3, -0.4, 90, 1],
          ['cerca', 3.1, 2.4, 90, 1, 2]
        )
        .recto(9)
        .impulso(-7.2, -0.4)
        .movil(-4, 0, 2.3, 1.15, 1.25, 0, 3.6, 0, 'auto')
        .adorno('raya', -7, 0)
        .bloques([-1.6, 1.2])
        .lote(
          1.5,
          6.8,
          7,
          7.4,
          -0.2,
          3,
          ['casa', 0.8, 0, -90, 0.78, 3],
          ['ligustro', -3, 2, 90, 1],
          ['farol', -3, -2.8, 90, 1]
        )
        .esquina(-1)
        .recto(8)
        .caja(-4.6, 1.4, 1.9, 1.3, 0.6, 0, 'rosquillas')
        .bloques([-4.6, -1.3])
        .lote(
          -2.4,
          7.2,
          7,
          9,
          -0.2,
          3,
          ['casa', 0.8, -0.6, -90, 0.8, 4],
          ['arbol', -2.2, 3.6, 0, 0.9],
          ['buzon', -3, 0.8, -90, 1, 2]
        )
        .lote(5.2, 0, 8, 5, -0.2, 3, ['local', 0, 0, 0, 0.78, 0])
        .hoyo(-3, 0.4)
        .pon({
          abiertos: [
            [11.5, 23, 16.5, 23],
            [16.5, 19.6, 16.5, 23]
          ]
        }),
    5
  ),

  H(
    'El living',
    3,
    t =>
      t
        .colores('#b48ae0', '#ff9cc8')
        .escalon(2.4)
        .recto(8)
        .impulso(-3.4)
        .bloques([-3.4, 1.5])
        .escalon(-0.6)
        .recto(1.5)
        .escalon(-0.6)
        .recto(1.5)
        .escalon(-0.6)
        .recto(1.5)
        .escalon(-0.6)
        .lote(-6, -5.6, 5, 7, -2.4, 0, ['relojpie', 0.8, 2, 90, 1.3], ['planta', 0.8, -1, 0, 1.4])
        .sala(16, 13)
        .adorno('alfombra', -8, 0, 90, 0, 1.45)
        .caja(-11, 0, 3.6, 1.4, 1.1, 180, 'sofa')
        .caja(-7.4, 3, 1.8, 1, 0.6, 0, 'mesa')
        .caja(-3.4, 0, 1.9, 1, 1.75, 0, 'tele')
        .caja(-7.6, -2.6, 1.5, 1.5, 1.1, 90, 'sofa')
        .caja(-3, -4, 3.6, 1.4, 1.1, 0, 'sofa')
        .bumper([-12.7, 4.6], [-5.2, 4.6])
        .bloques([-13, -4.6], [-8, 0], [-8, 5.2])
        .lote(
          2.2,
          0,
          15,
          2.6,
          0,
          1,
          ['pared', -4.8, -0.5, 0, 0.96, 0],
          ['pared', 0, -0.5, 0, 0.96, 0],
          ['pared', 4.8, -0.5, 0, 0.96, 0],
          ['lampara', -6.6, -0.9, 0, 1.2],
          ['lampara', 6.6, -0.9, 0, 1.2, 1]
        )
        .lote(
          -8,
          8.6,
          2.8,
          13,
          0,
          1,
          ['pared', 0.3, 3.4, 90, 0.96, 1],
          ['biblioteca', 0.1, -1.4, -90, 1.1],
          ['planta', -0.4, -4.2, 0, 1.3, 1]
        )
        .hoyo(-1.3, -1.2)
        .pon({
          abiertos: [
            [-6.5, 14.5, -6.5, 24],
            [2.5, 3, 2.5, 12.4]
          ]
        }),
    5
  ),

  H(
    'La escuela',
    3,
    t =>
      t
        .colores('#ffbf6b', '#4fa8f0')
        .recto(8)
        .bloques([-4, 0])
        .caja(-2.4, -1.9, 1.2, 0.8, 0.84, 0, 'pupitre')
        .caja(-5, 1.9, 1.2, 0.8, 0.84, 0, 'pupitre')
        .lote(
          -4,
          -5,
          3.2,
          8,
          0,
          0,
          ['locker', 0.2, 2.6, 90, 1, 0],
          ['locker', 0.2, 0, 90, 1, 1],
          ['locker', 0.2, -2.6, 90, 1, 2]
        )
        .sala(10, 12)
        .caja(-7.6, -3.6, 1.4, 0.9, 0.9, 0, 'pupitre')
        .caja(-8, 3.4, 1.4, 0.9, 0.9, 0, 'pupitre')
        .caja(-5.4, -4, 1.4, 0.9, 0.9, 0, 'pupitre')
        .caja(-5.4, 4, 1.4, 0.9, 0.9, 0, 'pupitre')
        .caja(-2.4, -4, 1.4, 0.9, 0.9, 0, 'pupitre')
        .bloques([-7.6, 0], [-1.4, -3.4])
        .lote(
          1.8,
          0,
          13,
          2.6,
          0,
          1,
          ['pizarron', 0, 0, 0, 1.5],
          ['globoterraqueo', -4.6, 0, 0, 1.4],
          ['campana', 4.6, 0, 0, 1.2]
        )
        .muro(-4.8, -2.4, -0.6, 1.8)
        .mueve(-2.6, 6, 90)
        .recto(3)
        .impulso(-1.4, 0)
        .recto(6, -1.8)
        .sala(12, 11)
        .adorno('rayuela', -9, -3.4, 90, 0, 1)
        .adorno('estrella', -2.4, 3.6, 0, 0, 1.2)
        .aspa(-7.1, 0.1, 3, 3, 7)
        .bloques([-7.4, -4.4], [-7.4, 4.2])
        .lote(
          -6,
          -8.8,
          5,
          12,
          0,
          3,
          ['tobogan', 0, -3.4, 90, 1.1],
          ['hamaca', -0.2, 1.4, 90, 1.1],
          ['arbol', -0.4, 4.6, 0, 1]
        )
        .lote(-6, 8.2, 4.4, 12, 0, 4, ['colectivo', 0.3, -0.6, 90, 1.15], ['parada', -0.8, 4.6, 180, 1])
        .lote(8.4, 0, 13, 7, 0, 3, ['escuela', 0, 0.4, 0, 1, 0])
        .hoyo(-5.8, 2.6)
        .pon({
          abiertos: [
            [9, 17.9, 15, 17.9],
            [9, 12.9, 15, 12.9],
            [6, 8.4, 6, 12.6],
            [27, 11, 27, 19.8]
          ],
          impulsos: [[23.1, 11.6, 0, 2.2, 1.8]]
        }),
    5
  ),

  H(
    'Vuelta a casa',
    4,
    t =>
      t
        .colores('#8d93b8', '#8a5be0', '#ff9a4d')
        .escalon(2.6)
        .recto(5)
        .bloques([-1.6, 1.4])
        .adorno('raya', -3.4, 0)
        .recto(5, -1.4)
        .impulso(-2.4)
        .recto(3.4)
        .movil(-1.4, 0, 2.3, 1.15, 1.25, 0, 3.4, 0, 'auto')
        .bloques([-2.8, -1.6])
        .lote(-5, -7.4, 7, 10, -1, 3, ['casa', -0.4, 0, 90, 0.82, 2], ['arbol', 2, 4, 0, 1, 2])
        .lote(
          -7,
          7.2,
          7,
          9,
          -1,
          3,
          ['chalet', 0.6, 0, -90, 0.9, 0],
          ['ligustro', -2.8, 2.6, 90, 1],
          ['hidrante', -2.6, -1.4, 0, 1, 1]
        )
        .esquina(1)
        .ancho(6)
        .recto(10)
        .impulso(-8.9, -1)
        .adorno('senda', -4.5, 0, 90, 0, 1.3)
        .movil(-5, 0, 3.6, 1.4, 1.2, 0, 4.4, 0.25, 'colectivo')
        .bloques([-1.4, 2], [-7, 2])
        .lote(
          -8.4,
          -7.4,
          8,
          7,
          0,
          3,
          ['casa', -0.3, 0, 0, 0.8, 1],
          ['arbol', 3.2, -1.8, 0, 0.9, 1],
          ['cerca', -2.4, -3, 0, 1]
        )
        .lote(
          1.6,
          7.4,
          8,
          7,
          0,
          3,
          ['piletita', -1.4, 1, 0, 1.2],
          ['parrilla', 1.6, 1, 0, 1.3],
          ['globos', 2.8, -1.6, 0, 1.2]
        )
        .ancho(5)
        .esquina(-1)
        .recto(4, -1.2)
        .sala(11, 12)
        .adorno('alfombra', -5.4, 0, 90, 0, 1.4, 1)
        .caja(-8.4, 0, 3.6, 1.4, 1.1, 0, 'sofa')
        .caja(-5, -3.6, 1.8, 1, 0.6, 90, 'mesa')
        .caja(-1.4, 0, 1.9, 1, 1.75, 0, 'tele')
        .bumper([-8.4, -3], [-9.8, 3.9])
        .bloques([-3, -4.8], [-6.6, 4.4])
        .lote(
          2.2,
          0,
          14,
          2.6,
          0,
          1,
          ['pared', -4.8, -0.4, 0, 0.96, 2],
          ['pared', 0, -0.4, 0, 0.96, 2],
          ['pared', 4.8, -0.4, 0, 0.96, 2],
          ['lampara', 6.4, -0.9, 0, 1.2, 2],
          ['planta', -6.4, -0.9, 0, 1.4, 1]
        )
        .lote(
          -5,
          8,
          2.8,
          11,
          0,
          1,
          ['biblioteca', 0.1, 2.4, -90, 1.1],
          ['relojpie', 0.1, -0.4, -90, 1.2],
          ['planta', 0, -3.4, 0, 1.4, 2]
        )
        .hoyo(-7.4, -4.6)
        .pon({ abiertos: [[9, 23.6, 9, 32]], impulsos: [[13.3, 30.8, 180, 2.2, 1.8]] }),
    5
  ),

  H(
    'La rosquillería',
    4,
    t => {
      t.colores('#ff86bd', '#e0a458', '#7fdcc0').recto(6).bloques([-2.6, 0]);
      const n = 32;
      const R0 = 4;
      const R1 = 8.6;
      const cv = 13.4;
      t.crudo(
        ...Array.from({ length: n }, (_, i) => {
          const a = (i * 2 * Math.PI) / n;
          const b = ((i + 1) * 2 * Math.PI) / n;
          const q = (r: number, f: number) => [r * Math.cos(f), cv + r * Math.sin(f)];
          return { p: [...q(R0, a), ...q(R1, a), ...q(R1, b), ...q(R0, b)], h: [0, 0, 0, 0] };
        })
      );
      t.ir(0, cv);
      for (const [s, l, g] of [
        [-4.4, -4.4, 0],
        [-4.4, 4.4, 60],
        [0, -6.3, 20],
        [0, 6.3, 100],
        [4.4, -4.4, 10],
        [4.4, 4.4, 70]
      ]) {
        t.adorno('granas', s, l, g, 0, 1.1, g % 3 ? 1 : 0);
      }

      t.bumper([-3.1, -6.9], [-2.9, 6.5])
        .impulso(1.4, -6.4, 0)
        .impulso(0.8, 6.8, 0)
        .bloques([3.4, -5.6], [3.4, 5.6], [-6.4, 0])
        .caja(4.6, -4.6, 2, 0.9, 1, 40, 'mostrador')
        .caja(4.6, 4.6, 2, 0.9, 1, -40, 'mostrador')
        .lote(0, 0, 4.4, 4.4, -0.4, 5, ['rosca', 0, 0, 0, 1.05, 1])
        .adorno('vaso', -2.2, -12.4, 0, -0.4, 1.6)
        .lote(-2.2, -12.4, 4, 4, -0.4, 0)
        .lote(
          1,
          12.8,
          5,
          5,
          -0.4,
          1,
          ['cajita', 0, 0, -90, 1.7],
          ['taburete', -1.7, 1.8, 0, 1.2],
          ['taburete', -1.7, -1.8, 0, 1.2, 1]
        );
      t.pon({
        abiertos: [
          [-4.2, 28, -4.2, 34],
          [4.2, 28, 4.2, 34],
          [-4.2, 35.6, 4.2, 35.6]
        ],
        impulsos: [
          [0, 22.8, 90, 2.2, 2.4],
          [-2.7, 31.4, 180, 2, 1.8],
          [2.7, 31.4, 0, 2, 1.8]
        ]
      });
      t.ir(0, cv + 8.2)
        .recto(4, 1.6)
        .ancho(8.4)
        .recto(10)
        .caja(-7.6, -2.8, 1.9, 1.3, 0.6, 0, 'rosquillas')
        .caja(-7.6, 2.8, 1.9, 1.3, 0.6, 0, 'rosquillas')
        .bloques([-7, 0], [-1.4, -2.8])
        .adorno('granas', -2.4, 2.4, 0, 0, 1)
        .lote(
          4.6,
          0,
          11,
          6,
          0,
          3,
          ['local', 0, 0, 0, 1, 0],
          ['farol', 4.6, 1.8, 180, 1],
          ['auto', -3.6, 2, 0, 0.9, 0]
        )
        .hoyo(-5.6, -1.6);
    },
    5
  ),

  H(
    'La usina',
    4,
    t =>
      t
        .colores('#a9b4cc', '#7ccb45')
        .recto(8)
        .bloques([-2.4, 0])
        .caja(-4.6, -1.4, 1.84, 0.9, 1.1, 0, 'barriles')
        .lote(
          -3,
          -9,
          9,
          9,
          -1,
          4,
          ['torre', 0, 0, 0, 1, 0],
          ['vapor', 0, 0, 0, 1.4, 0],
          ['vapor', 0.6, 0.4, 0, 1.1, 0],
          ['vapor', -0.4, -0.5, 0, 1.2, 0]
        )
        .adorno('vapor', -3, -9, 0, 6, 1.5)
        .adorno('vapor', -2.6, -8.4, 0, 6, 1.2)
        .adorno('vapor', -3.6, -9.5, 0, 6, 1.35)
        .sala(12, 10)
        .aspa(-7, 0, 4, 3.4, 9)
        .adorno('charco', -10.6, 3.6, 0, 0, 1)
        .adorno('charco', -1.6, -3.4, 40, 0, 1.2)
        .bloques([-7, -4.2], [-7, 4.2])
        .caja(-1, -3.4, 2.4, 1, 1.5, 0, 'tablero')
        .lote(
          -6,
          -8.4,
          5,
          10,
          0,
          4,
          ['usina', 0, 0, 90, 0.9],
          ['cano', 1.6, 3.6, -90, 1, 1],
          ['barril', 1.6, -3.8, 0, 1]
        )
        .mueve(-2.5, 5, 90)
        .recto(8, -1.2)
        .impulso(-6.6, 0, 0)
        .bloques([-2, 1.4])
        .lote(-2, 8.2, 8, 7.4, -0.6, 4, ['torre', 0, 0, 0, 0.9, 1])
        .adorno('vapor', -2, 8.2, 0, 5.4, 1.4)
        .adorno('vapor', -1.4, 7.8, 0, 5.4, 1.1)
        .lote(-3, -5.6, 4, 4, 0, 4, ['tanque', 0, 0, 0, 0.95, 1])
        .esquina(-1)
        .recto(9)
        .adorno('charco', -7, 1.2, 0, 0, 0.8, 0)
        .caja(-5.4, 1.4, 1.84, 0.9, 1.1, 0, 'barriles')
        .bumper([-5.4, -1.5])
        .bloques([-3.6, -1.2])
        .impulso(-7.3, 0)
        .lote(-5, 6.6, 6, 6, 0, 4, ['tanque', 0, 0, 0, 1, 2], ['cano', -2.4, -2, 0, 0.9, 0])
        .hoyo(-1.4, 0.1)
        .pon({
          abiertos: [
            [9.6, 15, 12.6, 15],
            [13, 29, 18, 29]
          ]
        }),
    5
  )
];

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
const puente = (t: Trazo, der: number[][], izq: number[][], h0: number, h1: number) => {
  const n = der.length - 1;
  for (let i = 0; i < n; i++) {
    const a = r3(h0 + ((h1 - h0) * i) / n);
    const b = r3(h0 + ((h1 - h0) * (i + 1)) / n);
    t.crudo({ p: [...izq[i], ...der[i], ...der[i + 1], ...izq[i + 1]], h: [a, a, b, b] });
    for (const l of [der, izq]) {
      t.d.abiertos!.push([l[i][0], l[i][1], l[i + 1][0], l[i + 1][1]]);
    }
  }
};

const bahia: DatosHoyo[] = [
  H('Gota de rocío', 2, t => {
    t.colores('#58cf33', '#b9f28a').losa(-1.6, 0, 1.6, 5.4);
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
      t.crudo({ p: [a - w, v, a + w, v, b + z, u, b - z, u].map(r3), h: [0, 0, 0, 0] });
    }

    t.pon({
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

  H('Ciudad brisa', 3, t => {
    t.colores('#62cf3c', '#dff5ff', '#4fc3f0')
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
    t.crudo(...cuello(11.85, 31.4, 4.3, 26.6, 16, 20, 1.8), ...anillo(11.85, 31.4, 0, 4.3, 1.8, 1.8, 24)).pon(
      {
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
      }
    );
  }),

  H('Dale play', 3, t => {
    t.colores('#1d4f7c', '#e9f4fb', '#3fd0ff').losa(-6.6, 0, -2.2, 4.4).losa(-6.6, 4.4, 6.6, 15.4);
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
    t.crudo(
      ...cuello(0, cv, 7, 15.4, 16, 18),
      ...anillo(0, cv, 2.9, 7, 0, 0, 24, '#f2f8fc'),
      ...anillo(0, cv, 1.7, 2.9, 0.45, 0, 24, '#cfe3ef'),
      ...anillo(0, cv, 0, 1.7, 0.45, 0.45, 24, '#f2f8fc')
    );
    t.pon({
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

  H('El acuario', 3, t =>
    t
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

  H('Mundo de vidrio', 4, t => {
    t.colores('#2f9be0', '#c9f2ff', '#ffb02e').losa(-2.122, 0, 2.122, 4);
    const cv = 13.2;
    const R = (a: number, r: number, c: number) => [
      r3(r * Math.cos((a * Math.PI) / 180)),
      r3(c + r * Math.sin((a * Math.PI) / 180))
    ];
    t.crudo(
      ...cuello(0, cv, 8.2, 4, 17, 19),
      ...anillo(0, cv, 0, 8.2, 0, 0),
      ...anillo(0, 29, 0, 5, 0.6, 0.6)
    );
    puente(
      t,
      [R(30, 8.2, cv), [8.8, 19.6], [9.6, 22.4], [9, 25.4], [7.3, 28.7], R(15, 5, 29)],
      [R(45, 8.2, cv), [6.8, 20.7], [7.3, 22.6], [6.8, 24.3], [6, 26.2], R(-15, 5, 29)],
      0,
      0.6
    );
    const ab = (c: number, r: number, i: number, n: number) => {
      for (let k = 0; k < n; k++) {
        t.d.abiertos!.push([...R((i + k) * 15, r, c), ...R((i + k + 1) * 15, r, c)] as [
          number,
          number,
          number,
          number
        ]);
      }
    };

    ab(cv, 8.2, 5, 2);
    ab(29, 5, 16, 4);
    t.pon({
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
    t =>
      t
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
].map((h, i) => ({ ...h, suelo: [0, 3, 2, 1, 4, 5][i] })); // el dibujo de cada piso, ver escena/vidrio.ts

export const ESPECIALES: DatosCancha[] = [
  {
    id: 'rosquilla',
    nombre: 'Barrio Rosquilla',
    lema: 'Un domingo adentro del dibujito',
    hoyos: rosquilla,
    especial: true
  },
  {
    id: 'bahia',
    nombre: 'Bahía Burbuja',
    lema: 'El futuro como lo soñábamos en 2006',
    hoyos: bahia,
    especial: true,
    clima: { hora: 'dia', torres: 1, gente: 0, bicho: false, musica: 7, sucesos: [], cada: 40 }
  }
];
