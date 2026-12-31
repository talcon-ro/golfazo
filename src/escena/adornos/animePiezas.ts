/* Las partes con que se arman los adornos de Colina Sakura: flores, farolitos de papel y peces de tela */
import { TAU } from '../../comun/numeros';
import { aLosLados, cilindro, cono, enRonda, type Pieza } from '../comun/piezas';
import { aro, BLANCO, enFila, esfera, pieza } from './piezas';

/** El color de las líneas y de lo más oscuro */
export const TINTA = '#3b3040';

/** Un bollo de flores: claro arriba, y asomando por abajo otro más oscuro */
export const bollo = (x: number, y: number, z: number, radio: number, [clara, oscura]: string[]): Pieza[] => [
  pieza(esfera(radio, 14, 10), oscura, x, y - radio * 0.16, z, undefined, [1.03, 0.92, 1.03]),
  pieza(esfera(radio, 14, 10), clara, x, y + radio * 0.1, z, undefined, [0.98, 0.86, 0.98])
];

/** Lámina de cinco pétalos, parada mirando a +z */
export const flor = (radio: number, color: string, centro: string): Pieza[] => [
  ...enRonda(5, a =>
    pieza(
      esfera(radio * 0.46, 10, 7),
      color,
      Math.sin(a) * radio * 0.55,
      Math.cos(a) * radio * 0.55,
      0,
      [0, 0, -a],
      [0.8, 1.05, 0.28]
    )
  ),
  pieza(esfera(radio * 0.2, 8, 6), centro, 0, 0, radio * 0.12, undefined, [1, 1, 0.5])
];

/** Un farolito de papel con sus aros. (x, y, z): el centro */
export const farolito = (x: number, y: number, z: number, color: string, radio = 0.24): Pieza[] => [
  pieza(esfera(radio, 14, 10), color, x, y, z, undefined, [1, 1.2, 1]),
  ...[-1, 1].map(lado =>
    pieza(cilindro(radio * 0.52, radio * 0.52, radio * 0.26, 12), TINTA, x, y + lado * radio * 1.16, z)
  ),
  ...[-0.42, 0, 0.42].map(k =>
    pieza(aro(radio * Math.sqrt(1 - k * k * 0.9), 0.012, TAU, 16, 4), TINTA, x, y + k * radio * 1.2, z, [
      Math.PI / 2,
      0,
      0
    ])
  )
];

/** Un pez de tela que flamea, con la boca abierta. Mira a +x */
export const pezDeTela = (y: number, largo: number, color: string): Pieza[] => [
  pieza(cilindro(0.2, 0.14, largo, 12), color, largo / 2 + 0.12, y, 0, [0, 0, Math.PI / 2]),
  pieza(aro(0.2, 0.035, TAU, 16, 5), BLANCO, 0.12, y, 0, [0, Math.PI / 2, 0]),
  ...aLosLados(lado => pieza(esfera(0.075, 10, 7), BLANCO, 0.32, y + 0.07, lado * 0.165)),
  ...aLosLados(lado => pieza(esfera(0.04, 8, 6), TINTA, 0.32, y + 0.07, lado * 0.215)),
  ...enFila(3, largo * 0.2, (x, i) =>
    pieza(aro(0.175 - i * 0.012, 0.02, TAU, 14, 4), BLANCO, x + largo * 0.58 + 0.1, y, 0, [0, Math.PI / 2, 0])
  ),
  ...aLosLados(lado =>
    pieza(
      cono(0.12, 0.34, 4),
      color,
      largo + 0.24,
      y + lado * 0.09,
      0,
      [0, 0, Math.PI / 2 + lado * 0.45],
      [1, 1, 0.35]
    )
  )
];
