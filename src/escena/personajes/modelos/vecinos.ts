/* Los vecinos de Barrio Rosquilla: animales sentados, dibujados como en la tele. Colores planos, ojos saltones con la
   pupila chiquita y el jopo despeinado. Son diseños propios. Cada cabeza lleva dos piezas: la que toma el color de cada
   uno, y sus detalles (hocico, nariz, bigotes), que son siempre iguales */
import { TAU } from '../../../comun/numeros';
import { aLosLados, caja, cilindro, cono, fundir, trio, type Pieza } from '../../comun/piezas';
import { aro, BLANCO, capsula, esfera, redondeada, torno } from './piezas';

const TINTA = '#2a2427';

/** Mechones en punta, como cortados con tijera */
const jopo = (color: string, y: number, z: number, ancho = 0.05): Pieza[] =>
  [-1.4, -0.5, 0.4, 1.3].map((lado, i) => ({
    forma: cono(0.042, 0.13 + (i % 2) * 0.04, 5),
    color,
    lugar: trio(lado * ancho, y - Math.abs(lado) * 0.012, z),
    giro: trio(0.35, 0, -lado * 0.42)
  }));

const narices = (separacion: number, y: number, z: number, color: string): Pieza[] =>
  aLosLados(lado => ({
    forma: esfera(0.021, 8, 6),
    color,
    lugar: trio(lado * separacion, y, z),
    escala: trio(0.85, 1.35, 0.5)
  }));

export const VECINOS = {
  /** Panza de pera, y los muslos a los costados */
  veCuerpo: () =>
    fundir(
      [
        {
          forma: torno([
            [0, 0],
            [0.28, 0],
            [0.38, 0.08],
            [0.4, 0.2],
            [0.35, 0.4],
            [0.27, 0.58],
            [0.2, 0.74],
            [0, 0.84]
          ]),
          color: BLANCO
        },
        ...aLosLados(lado => ({
          forma: esfera(0.17, 12, 9),
          color: BLANCO,
          lugar: trio(lado * 0.3, 0.16, 0.08),
          escala: trio(0.72, 1, 1.25)
        }))
      ],
      true
    ),

  /** Pata de adelante: cuelga del hombro y llega al piso */
  vePata: () =>
    fundir(
      [
        { forma: capsula(0.07, 0.3), color: BLANCO, lugar: [0, -0.2, 0] },
        { forma: redondeada(0.16, 0.1, 0.2, 0.045), color: '#8f8488', lugar: [0, -0.4, 0.03] }
      ],
      true
    ),
  /** El pecho de otro color, apoyado sobre la panza */
  vePecho: () =>
    fundir(
      [
        {
          forma: esfera(0.2, 13, 10),
          color: BLANCO,
          lugar: [0, 0.42, 0.2],
          giro: [-0.35, 0, 0],
          escala: [0.9, 1.4, 0.86]
        }
      ],
      true
    ),
  veAla: () =>
    fundir(
      [{ forma: esfera(0.17, 12, 9), color: '#e9e4da', lugar: [0.02, -0.2, 0], escala: [0.36, 1.35, 0.95] }],
      true
    ),
  /** Pata de atrás: sale por debajo de la panza */
  vePie: () => fundir([{ forma: redondeada(0.17, 0.1, 0.28, 0.045), color: BLANCO }], true),
  veCola: () =>
    fundir(
      [
        { forma: aro(0.17, 0.045, Math.PI * 0.9, 12, 7), color: BLANCO, giro: [0, Math.PI / 2, 0] },
        { forma: esfera(0.06, 8, 6), color: BLANCO, lugar: [0, 0.05, -0.162] }
      ],
      true
    ),
  veCollar: () =>
    fundir([{ forma: aro(0.225, 0.035, TAU, 18, 7), color: BLANCO, giro: [Math.PI / 2, 0, 0] }], true),
  /** Sombrero de paja */
  vePaja: () =>
    fundir(
      [
        { forma: cilindro(0.34, 0.36, 0.03, 20), color: '#dcbc70' },
        { forma: cilindro(0.17, 0.2, 0.17, 16), color: '#dcbc70', lugar: [0, 0.09, 0] },
        { forma: cilindro(0.2, 0.207, 0.05, 16), color: '#b0554a', lugar: [0, 0.045, 0] }
      ],
      true
    ),

  /* ---- cabezas: el cero es la base del cráneo ---- */

  vePerro: () =>
    fundir(
      [
        { forma: esfera(0.22, 18, 13), color: BLANCO, lugar: [0, 0.13, 0], escala: [1, 1.1, 0.95] },
        { forma: esfera(0.14, 15, 10), color: BLANCO, lugar: [0, 0, 0.23], escala: [1.02, 0.8, 1.6] },
        ...aLosLados(lado => ({
          forma: esfera(0.1, 12, 9),
          color: '#a08a82',
          lugar: trio(lado * 0.24, 0.1, -0.02),
          giro: trio(0, 0, lado * 0.24),
          escala: trio(0.42, 1.75, 0.95)
        }))
      ],
      true
    ),
  vePerroDet: () =>
    fundir(
      [
        { forma: esfera(0.056, 12, 8), color: TINTA, lugar: [0, 0.07, 0.43], escala: [1.15, 0.8, 0.8] },
        // la lengua afuera, para un costado
        {
          forma: esfera(0.05, 10, 7),
          color: '#d9685f',
          lugar: [0.085, -0.13, 0.32],
          giro: [0.15, 0, 0.12],
          escala: [0.8, 1.5, 0.4]
        },
        ...jopo('#5a4336', 0.38, 0.02)
      ],
      true
    ),

  veGato: () =>
    fundir(
      [
        { forma: esfera(0.24, 18, 13), color: BLANCO, lugar: [0, 0.1, 0], escala: [1.12, 0.98, 0.92] },
        ...aLosLados(lado => ({
          forma: cono(0.1, 0.2, 4),
          color: BLANCO,
          lugar: trio(lado * 0.165, 0.34, -0.01),
          giro: trio(0, Math.PI / 4, -lado * 0.22),
          escala: trio(1, 1, 0.7)
        })),
        ...[-1, 0, 1].map(i => ({
          forma: capsula(0.014, 0.07, 5),
          color: '#7a7078',
          lugar: trio(i * 0.06, 0.325 - Math.abs(i) * 0.014, 0.075),
          giro: trio(-1, 0, -i * 0.2)
        }))
      ],
      true
    ),
  veGatoDet: () =>
    fundir(
      [
        ...aLosLados(lado => [
          {
            forma: esfera(0.075, 11, 8),
            color: '#f3eee6',
            lugar: trio(lado * 0.052, 0.005, 0.2),
            escala: trio(1.05, 0.85, 0.8)
          },
          ...[-1, 1].map(i => ({
            forma: caja(0.17, 0.009, 0.009),
            color: TINTA,
            lugar: trio(lado * 0.19, 0.012 + i * 0.022, 0.215),
            giro: trio(0, lado * 0.3, lado * i * 0.14)
          }))
        ]),
        { forma: esfera(0.032, 9, 7), color: '#cf808a', lugar: [0, 0.055, 0.262], escala: [1.2, 0.8, 0.8] }
      ],
      true
    ),

  veVaca: () =>
    fundir(
      [
        { forma: esfera(0.22, 18, 13), color: BLANCO, lugar: [0, 0.13, 0], escala: [0.98, 1.14, 0.95] },
        ...aLosLados(lado => ({
          forma: esfera(0.09, 11, 8),
          color: '#9a857c',
          lugar: trio(lado * 0.29, 0.17, -0.02),
          giro: trio(0, 0, -lado * 0.35),
          escala: trio(1.45, 0.62, 0.5)
        })),
        // la mancha de un ojo
        { forma: esfera(0.13, 12, 9), color: '#7d665b', lugar: [0.105, 0.21, 0.1], escala: [1, 1.1, 0.8] }
      ],
      true
    ),
  veVacaDet: () =>
    fundir(
      [
        {
          forma: esfera(0.165, 15, 10),
          color: '#e0a99c',
          lugar: [0, -0.045, 0.19],
          escala: [1.2, 0.75, 0.9]
        },
        ...narices(0.075, 0, 0.325, '#7a4a48'),
        ...aLosLados(lado => ({
          forma: cono(0.038, 0.14, 7),
          color: '#e8dcc0',
          lugar: trio(lado * 0.15, 0.37, -0.02),
          giro: trio(0, 0, -lado * 0.45)
        })),
        ...jopo('#6b4a35', 0.39, 0.03, 0.036)
      ],
      true
    ),

  veMapache: () =>
    fundir(
      [
        { forma: esfera(0.235, 18, 13), color: BLANCO, lugar: [0, 0.1, 0], escala: [1.14, 0.98, 0.92] },
        ...aLosLados(lado => ({
          forma: esfera(0.08, 11, 8),
          color: '#8d8790',
          lugar: trio(lado * 0.18, 0.3, -0.01),
          escala: trio(1, 1.1, 0.5)
        }))
      ],
      true
    ),
  veMapacheDet: () =>
    fundir(
      [
        ...aLosLados(lado => ({
          forma: esfera(0.14, 13, 9),
          color: '#45414f',
          lugar: trio(lado * 0.125, 0.12, 0.115),
          giro: trio(0, 0, -lado * 0.35),
          escala: trio(1.05, 0.78, 0.82)
        })),
        { forma: esfera(0.105, 13, 9), color: '#ece6dc', lugar: [0, -0.02, 0.2], escala: [1.15, 0.78, 1.1] },
        { forma: esfera(0.037, 10, 7), color: TINTA, lugar: [0, 0.035, 0.31], escala: [1.15, 0.85, 0.8] }
      ],
      true
    ),

  veGanso: () =>
    fundir(
      [
        { forma: cilindro(0.115, 0.215, 0.46, 14), color: BLANCO, lugar: [0, -0.04, 0] },
        { forma: esfera(0.185, 16, 12), color: BLANCO, lugar: [0, 0.23, 0.02], escala: [1, 1.05, 1.02] }
      ],
      true
    ),
  veGansoDet: () =>
    fundir(
      [
        { forma: esfera(0.13, 14, 8), color: '#dd9142', lugar: [0, 0.175, 0.23], escala: [1.02, 0.34, 1.3] },
        { forma: esfera(0.12, 12, 7), color: '#c27430', lugar: [0, 0.135, 0.2], escala: [0.95, 0.24, 1.2] },
        ...narices(0.035, 0.212, 0.29, '#8a4c22'),
        ...jopo('#f4f1e8', 0.44, 0, 0.03)
      ],
      true
    ),

  veChancho: () =>
    fundir(
      [
        { forma: esfera(0.24, 18, 13), color: BLANCO, lugar: [0, 0.11, 0], escala: [1.04, 1, 0.95] },
        {
          forma: cilindro(0.09, 0.11, 0.16, 16),
          color: '#e8cfca',
          lugar: [0, 0.015, 0.24],
          giro: [Math.PI / 2, 0, 0],
          escala: [1.15, 1, 0.92]
        },
        // orejas caídas hacia adelante
        ...aLosLados(lado => ({
          forma: cono(0.1, 0.22, 4),
          color: '#a88a88',
          lugar: trio(lado * 0.2, 0.27, 0.06),
          giro: trio(2.3, 0, lado * 0.45),
          escala: trio(1, 1, 0.45)
        })),
        { forma: esfera(0.13, 12, 9), color: '#77686c', lugar: [-0.11, 0.2, 0.08], escala: [1, 1.05, 0.85] }
      ],
      true
    ),
  veChanchoDet: () => fundir(narices(0.038, 0.015, 0.32, '#5f3f45'), true),

  veCaballo: () =>
    fundir(
      [
        { forma: esfera(0.2, 17, 12), color: BLANCO, lugar: [0, 0.17, 0], escala: [0.98, 1.12, 1] },
        {
          forma: esfera(0.15, 15, 10),
          color: BLANCO,
          lugar: [0, 0.02, 0.21],
          giro: [0.42, 0, 0],
          escala: [0.88, 0.95, 1.75]
        },
        { forma: esfera(0.115, 13, 9), color: '#d8cbc6', lugar: [0, -0.085, 0.38], escala: [1.1, 0.9, 0.95] },
        ...aLosLados(lado => ({
          forma: cono(0.055, 0.19, 6),
          color: BLANCO,
          lugar: trio(lado * 0.12, 0.43, -0.02),
          giro: trio(0, 0, -lado * 0.2),
          escala: trio(1, 1, 0.6)
        }))
      ],
      true
    ),
  veCaballoDet: () =>
    fundir(
      [
        // la crin baja por la nuca, y el flequillo cae entre los ojos
        ...[0, 1, 2, 3, 4].map(i => ({
          forma: esfera(0.085, 9, 7),
          color: '#4a3630',
          lugar: trio(0, 0.38 - i * 0.13, -0.1 - i * 0.035),
          giro: trio(0.5, 0, 0),
          escala: trio(0.5, 1.25, 0.9)
        })),
        ...jopo('#4a3630', 0.4, 0.09, 0.03),
        ...narices(0.05, -0.05, 0.475, '#3f2f33')
      ],
      true
    ),

  veMono: () =>
    fundir(
      [
        { forma: esfera(0.22, 17, 12), color: BLANCO, lugar: [0, 0.14, 0], escala: [1.04, 1.02, 0.95] },
        ...jopo(BLANCO, 0.38, 0.02, 0.04)
      ],
      true
    ),
  veMonoDet: () =>
    fundir(
      [
        // la cara pelada: los dos ojos y el hocico
        ...aLosLados(lado => [
          {
            forma: esfera(0.125, 12, 9),
            color: '#e0bb92',
            lugar: trio(lado * 0.09, 0.18, 0.105),
            escala: trio(1.05, 1.15, 0.85)
          },
          {
            forma: esfera(0.085, 11, 8),
            color: '#d6aa80',
            lugar: trio(lado * 0.245, 0.13, -0.01),
            escala: trio(0.95, 1.1, 0.5)
          }
        ]),
        { forma: esfera(0.145, 14, 10), color: '#e0bb92', lugar: [0, -0.005, 0.16], escala: [1.15, 0.8, 1] },
        ...narices(0.022, 0.062, 0.285, '#6b4636')
      ],
      true
    ),

  veElefante: () =>
    fundir(
      [
        { forma: esfera(0.26, 18, 13), color: BLANCO, lugar: [0, 0.14, 0], escala: [1, 1.08, 0.95] },
        ...aLosLados(lado => ({
          forma: esfera(0.25, 15, 11),
          color: '#e2dcea',
          lugar: trio(lado * 0.4, 0.2, -0.05),
          giro: trio(0, lado * 0.35, -lado * 0.12),
          escala: trio(1, 1.12, 0.17)
        })),
        // la trompa cae y se enrosca apenas hacia adelante
        {
          forma: aro(0.33, 0.08, Math.PI * 0.56, 14, 10),
          color: BLANCO,
          lugar: [0, 0, 0.55],
          giro: [0, -Math.PI / 2, Math.PI * 0.86]
        },
        { forma: esfera(0.1, 12, 9), color: BLANCO, lugar: [0, 0.12, 0.235] }
      ],
      true
    ),
  veElefanteDet: () =>
    fundir(
      [
        ...aLosLados(lado => ({
          forma: cono(0.038, 0.24, 8),
          color: '#f1ebdb',
          lugar: trio(lado * 0.145, -0.09, 0.27),
          giro: trio(2, 0, lado * 0.1)
        })),
        ...jopo('#5d6079', 0.42, 0, 0.022)
      ],
      true
    )
};

/** En los dibujos de la tele todos comparten los mismos ojos, cejas y boca: reemplazan a las de caras.ts */
export const CARAS_DE_TELE = {
  ojo: () => fundir([{ forma: esfera(0.105, 16, 12), color: BLANCO, escala: [1, 1.04, 0.62] }], true),
  pupila: () =>
    fundir([{ forma: esfera(0.024, 9, 7), color: TINTA, lugar: [0, 0, 0.03], escala: [1, 1, 0.45] }], true),
  parpado: () => fundir([{ forma: esfera(0.112, 16, 9), color: BLANCO, escala: [1, 1.06, 0.68] }], true),
  /** apoyada en el borde del ojo: más arriba parece flotar */
  ceja: () =>
    fundir(
      [
        { forma: capsula(0.01, 0.085, 5), color: TINTA, lugar: [0, -0.045, 0.012], giro: [0, 0, Math.PI / 2] }
      ],
      true
    ),
  /** Una línea apenas curva, con los dos dientes de arriba afuera */
  bSon: () =>
    fundir(
      [
        {
          forma: aro(0.15, 0.008, Math.PI * 0.42, 12, 5),
          color: TINTA,
          lugar: [0, 0.14, 0],
          giro: [0, 0, Math.PI * 1.29]
        },
        ...aLosLados(lado => ({
          forma: redondeada(0.034, 0.042, 0.014, 0.006, 1),
          color: BLANCO,
          lugar: trio(lado * 0.0185 + 0.012, -0.03, 0.002)
        }))
      ],
      true
    )
};
