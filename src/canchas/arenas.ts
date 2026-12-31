/* Las arenas de Último Hoyo. Un cuadrado con una base en cada esquina que se usa, tres caminos entre una y otra, y un lago
   helado en el cruce del medio.
   Se dibuja una sola esquina y las demás salen de girarla: así ninguna tiene ventaja por el lugar que le tocó */

import type { DatosCancha, DatosHoyo } from './tipos';

type Punto = [x: number, v: number];

/** La mitad del lado del cuadrado */
const MEDIO = 13;
/** Cuánto se le corta a cada esquina: es la pared del fondo de la base */
const CORTE = 5;
/** La mitad del lado del lago */
const LAGO = 2.6;
/** A qué distancia del centro está cada cosa de la base. Va sobre la diagonal: es la x, y también la v */
const EN_LA_DIAGONAL = { guardian: 5.7, hoyo: 8, salida: 9.7 };
/** Los rombos que separan los caminos */
const ROMBO = { distancia: 7.4, lado: 3.8 };

/** Lo gira un cuarto de vuelta tantas veces */
const girar = ([x, v]: Punto, cuartos: number): Punto => {
  let punto: Punto = [x, v];
  for (let i = 0; i < cuartos; i++) {
    punto = [-punto[1], punto[0]];
  }

  return punto;
};
const enTodas = (punto: Punto, esquinas: number[]) => esquinas.map(esquina => girar(punto, esquina));
const LAS_CUATRO = [0, 1, 2, 3];

/** Qué esquinas se usan según cuántos juegan: con dos, una enfrente de la otra */
const ESQUINAS: Record<number, number[]> = { 2: [0, 2], 4: LAS_CUATRO };

/** Dónde está cada cosa de cada base, en el orden de los jugadores */
export interface Base {
  guardian: Punto;
  hoyo: Punto;
  salida: Punto;
}
export const basesPara = (cuantos: number): Base[] =>
  ESQUINAS[cuantos].map(esquina => {
    const lugar = (d: number) => girar([d, d], esquina);
    return {
      guardian: lugar(EN_LA_DIAGONAL.guardian),
      hoyo: lugar(EN_LA_DIAGONAL.hoyo),
      salida: lugar(EN_LA_DIAGONAL.salida)
    };
  });

/** Un cuarto del piso: del borde del lago a la pared de afuera */
const cuartoDePiso = (cuartos: number) => {
  const punta = MEDIO - CORTE / 2;
  const contorno: Punto[] = [
    [LAGO, LAGO],
    [punta, punta],
    [MEDIO - CORTE, MEDIO],
    [CORTE - MEDIO, MEDIO],
    [-punta, punta],
    [-LAGO, LAGO]
  ];
  const p = contorno.flatMap(punto => girar(punto, cuartos));
  return { p, h: contorno.map(() => 0) };
};

function arena(cuantos: number): DatosHoyo {
  const bases = basesPara(cuantos);
  return {
    nombre: 'El Cruce',
    par: 3,
    salida: bases[0].salida,
    hoyos: bases.map(({ hoyo }) => hoyo),
    pisos: [
      { p: enTodas([LAGO, LAGO], LAS_CUATRO).flat(), h: [0, 0, 0, 0], f: true },
      ...LAS_CUATRO.map(cuartoDePiso)
    ],
    cajas: enTodas([ROMBO.distancia, 0], LAS_CUATRO).map(([x, v]) => [x, v, ROMBO.lado, ROMBO.lado, 0.9, 45]),
    reloj: -1
  };
}

/** Los caminos de una base a otra, para las bochitas: por el medio, y por cada costado cuando las bases están enfrentadas */
export function caminosEntre(desde: Base, hasta: Base): Punto[][] {
  const medio: Punto[] = [desde.hoyo, [0, 0], hasta.guardian];
  const costado = MEDIO - 1.6;
  const enfrentadas =
    Math.abs(desde.hoyo[0] + hasta.hoyo[0]) < 0.1 && Math.abs(desde.hoyo[1] + hasta.hoyo[1]) < 0.1;
  if (!enfrentadas) {
    const mitad: Punto = [(desde.hoyo[0] + hasta.hoyo[0]) / 2, (desde.hoyo[1] + hasta.hoyo[1]) / 2];
    const lejos = costado / Math.hypot(...mitad);
    return [[desde.hoyo, [mitad[0] * lejos, mitad[1] * lejos], hasta.guardian]];
  }

  const porUnLado = (lado: number): Punto[] => {
    const [x, v] = girar(desde.hoyo, lado);
    const k = (costado - 1.2) / Math.abs(x);
    return [desde.hoyo, [x * k, v * k], hasta.guardian];
  };

  return [medio, porUnLado(1), medio, porUnLado(3)];
}

/** Van aparte de CANCHAS: no se eligen para jugar al golf. Se piden con un número negativo (ver mapas/cancha.ts) */
export const ARENAS: DatosCancha[] = [2, 4].map(cuantos => ({
  id: 'plaza',
  nombre: 'El Cruce',
  lema: 'El último hoyo en pie gana',
  hoyos: [arena(cuantos)]
}));
/** El número con que se pide la arena para tantos jugadores */
export const arenaPara = (cuantos: number) => (cuantos <= 2 ? -1 : -2);
