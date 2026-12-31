/* Los espíritus de Colina Sakura, de los cuentos populares de Japón: objetos viejos que cobraron vida. Un farol de papel que
   flota y un paraguas que anda a los saltos sobre una sola pata. Son diseños propios */
import { TAU } from '../../../comun/numeros';
import { aLosLados, caja, cilindro, cono, enRonda, fundir, trio, type Pieza } from '../../comun/piezas';
import { aro, BLANCO, capsula, esfera, torno } from './piezas';

const MADERA = '#6b4a42';
const LENGUA = '#d9808a';
const PIEL = '#e9c3a4';

/** Las costillas de alambre del farol: a qué altura va cada una */
const COSTILLAS = [-0.26, -0.13, 0, 0.13, 0.26];
/** El ancho del farol a esa altura, contada desde el medio */
const anchoDelFarol = (y: number) => 0.36 * Math.sqrt(Math.max(0.05, 1 - (y / 0.47) ** 2));

export const ESPIRITUS = {
  /** El cero es el medio del farol */
  esFarol: () => fundir([{ forma: esfera(0.36, 20, 15), color: BLANCO, escala: [1, 1.24, 1] }], true),
  esFarolDet: () =>
    fundir(
      [
        ...COSTILLAS.map((y): Pieza => ({
          forma: aro(anchoDelFarol(y) + 0.004, 0.009, TAU, 26, 5),
          color: '#c79a6a',
          lugar: [0, y, 0],
          giro: [Math.PI / 2, 0, 0]
        })),
        ...aLosLados(lado => ({
          forma: cilindro(0.19, 0.19, 0.09, 18),
          color: MADERA,
          lugar: trio(0, lado * 0.42, 0)
        })),
        { forma: aro(0.1, 0.018, Math.PI, 14, 5), color: MADERA, lugar: [0, 0.46, 0] },
        // cachetes
        ...aLosLados(lado => ({
          forma: esfera(0.055, 10, 7),
          color: '#e79a83',
          lugar: trio(lado * 0.235, -0.045, 0.265),
          giro: trio(0, lado * 0.75, 0),
          escala: trio(1.15, 0.6, 0.35)
        }))
      ],
      true
    ),
  /** La borla que le cuelga. El cero es de donde cuelga */
  esBorla: () =>
    fundir(
      [
        { forma: cilindro(0.01, 0.01, 0.16, 6), color: '#c8604f', lugar: [0, -0.08, 0] },
        { forma: esfera(0.045, 10, 7), color: '#e2b75c', lugar: [0, -0.17, 0] },
        { forma: cono(0.06, 0.2, 9), color: '#c8604f', lugar: [0, -0.27, 0] }
      ],
      true
    ),

  /** El paraguas cerrado. El cero es el borde de abajo */
  esParaguas: () =>
    fundir(
      [
        {
          forma: torno([
            [0.4, 0],
            [0.42, 0.03],
            [0.33, 0.3],
            [0.2, 0.62],
            [0.07, 0.92],
            [0, 0.95]
          ]),
          color: BLANCO
        }
      ],
      true
    ),
  esParaguasDet: () =>
    fundir(
      [
        // las varillas: ninguna pasa por el medio de la cara
        ...enRonda(10, vuelta => {
          const a = vuelta + TAU / 20;
          return {
            forma: capsula(0.014, 0.9, 6),
            color: '#e6d3b0',
            lugar: [Math.sin(a) * 0.268, 0.46, Math.cos(a) * 0.268],
            giro: [-0.375 * Math.cos(a), 0, 0.375 * Math.sin(a)]
          };
        }),
        {
          forma: aro(0.395, 0.02, TAU, 26, 5),
          color: '#e6d3b0',
          lugar: [0, 0.03, 0],
          giro: [Math.PI / 2, 0, 0]
        },
        { forma: cilindro(0.03, 0.05, 0.16, 10), color: MADERA, lugar: [0, 0.99, 0] },
        // la lengua afuera, como en los cuentos
        {
          forma: capsula(0.055, 0.13, 9),
          color: LENGUA,
          lugar: [0.04, 0.07, 0.392],
          giro: [-0.2, 0, 0],
          escala: [1, 1, 0.4]
        }
      ],
      true
    ),
  /** La única pata, con su sandalia de madera de dos dientes. El cero es el piso */
  esPata: () =>
    fundir(
      [
        { forma: capsula(0.055, 0.3, 10), color: PIEL, lugar: [0, 0.27, 0] },
        { forma: esfera(0.085, 12, 9), color: PIEL, lugar: [0, 0.13, 0.05], escala: [0.9, 0.55, 1.5] },
        { forma: caja(0.2, 0.035, 0.36), color: '#a5714f', lugar: [0, 0.085, 0.04] },
        ...aLosLados(lado => ({
          forma: caja(0.2, 0.075, 0.045),
          color: '#a5714f',
          lugar: trio(0, 0.035, 0.04 + lado * 0.09)
        })),
        { forma: caja(0.17, 0.025, 0.04), color: '#c8604f', lugar: [0, 0.165, 0.09] }
      ],
      true
    )
};
