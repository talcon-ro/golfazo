/* Barrio Rosquilla: un domingo adentro del dibujito */

import type { DatosHoyo } from './tipos';
import { hoyo as H } from './trazo';

/* ------------------------------------------------------------------
   Canchas especiales: mundos con dibujo propio. Para sumar otra:
   sus hoyos acá, su entrada en ESPECIALES, sus colores en
   configuracion/colores/canchas.ts y su foto en public/canchas/<id>.jpg.
   ------------------------------------------------------------------ */

/* Barrio Rosquilla: homenaje a los dibujos animados de los domingos. Colores planos, contorno negro y un paseo por
   el barrio: la cuadra, el living, la escuela, la usina, la rosquillería y la vuelta a casa. Todo es propio. */
export const rosquilla: DatosHoyo[] = [
  H(
    'La cuadra',
    3,
    trazo =>
      trazo
        .colores('#85807d', '#bdbac4')
        .recto(10)
        .impulso(-5.1, -0.2)
        .bloques([-3, 1.2])
        .adorno('raya', -7.2, 0)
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
    trazo =>
      trazo
        .colores('#1f8a72', '#d58496')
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
    trazo =>
      trazo
        .colores('#9f7146', '#dba883')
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
    trazo =>
      trazo
        .colores('#85807d', '#c28f4a', '#d9763f')
        .escalon(2.6)
        .recto(5)
        .bloques([-1.6, 1.4])
        .adorno('raya', -2.2, 0)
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
    trazo => {
      trazo.colores('#99445f', '#d9a35f', '#e58fb5').recto(6).bloques([-2.6, 0]);
      const n = 32;
      const R0 = 4;
      const R1 = 8.6;
      const cv = 13.4;
      trazo.crudo(
        ...Array.from({ length: n }, (_, i) => {
          const a = (i * 2 * Math.PI) / n;
          const b = ((i + 1) * 2 * Math.PI) / n;
          const q = (r: number, f: number) => [r * Math.cos(f), cv + r * Math.sin(f)];
          return { p: [...q(R0, a), ...q(R1, a), ...q(R1, b), ...q(R0, b)], h: [0, 0, 0, 0] };
        })
      );
      trazo.ir(0, cv);
      for (const [s, l, g] of [
        [-4.4, -4.4, 0],
        [-4.4, 4.4, 60],
        [0, -6.3, 20],
        [0, 6.3, 100],
        [4.4, -4.4, 10],
        [4.4, 4.4, 70]
      ]) {
        trazo.adorno('granas', s, l, g, 0, 1.1, g % 3 ? 1 : 0);
      }

      trazo
        .bumper([-3.1, -6.9], [-2.9, 6.5])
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
      trazo.pon({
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
      trazo
        .ir(0, cv + 8.2)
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
    trazo =>
      trazo
        .colores('#6a767a', '#a8b858')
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
