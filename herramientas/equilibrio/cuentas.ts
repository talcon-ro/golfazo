/* De muchas partidas anotadas, cuánto gana cada personaje, cada objeto y cada esquina, y en cuánto tiempo */

import type { Anotado } from './partida';

export const promedio = (numeros: number[]) =>
  numeros.reduce((suma, n) => suma + n, 0) / (numeros.length || 1);
/** El valor que deja a esa parte de los demás por debajo: con 0.5, el del medio */
export function hastaDonde(numeros: number[], parte: number): number {
  const enOrden = [...numeros].sort((a, b) => a - b);
  return enOrden[Math.min(enOrden.length - 1, Math.floor(enOrden.length * parte))] ?? 0;
}

export interface Resultado {
  jugadas: number;
  /** qué parte ganó, contra lo que le tocaría: 1 = lo justo. Así sirve igual con dos o con cuatro jugadores */
  rendimiento: number;
  /** cuánto puede errarle esa cuenta por haber jugado pocas (dos desvíos) */
  margen: number;
  /** segundos que tarda en ganar, la partida del medio */
  tardaEnGanar: number;
}

/** Agrupa a los jugadores de todas las partidas por lo que diga `grupos`, y saca las cuentas de cada grupo */
export function porGrupo(
  partidas: Anotado[],
  grupos: (partida: Anotado, jugador: number) => string[]
): Map<string, Resultado> {
  const juntos = new Map<string, { gano: boolean; toca: number; segundos: number }[]>();
  for (const partida of partidas) {
    partida.puestos.forEach((puesto, jugador) => {
      for (const grupo of grupos(partida, jugador)) {
        const suyas = juntos.get(grupo) ?? [];
        suyas.push({ gano: puesto === 1, toca: 1 / partida.puestos.length, segundos: partida.segundos });
        juntos.set(grupo, suyas);
      }
    });
  }

  return new Map([...juntos].map(([grupo, suyas]) => [grupo, resumir(suyas)]));
}
function resumir(suyas: { gano: boolean; toca: number; segundos: number }[]): Resultado {
  const toca = promedio(suyas.map(q => q.toca));
  const gana = promedio(suyas.map(q => Number(q.gano)));
  return {
    jugadas: suyas.length,
    rendimiento: gana / toca,
    margen: (2 * Math.sqrt((toca * (1 - toca)) / suyas.length)) / toca,
    tardaEnGanar: hastaDonde(
      suyas.filter(q => q.gano).map(q => q.segundos),
      0.5
    )
  };
}
