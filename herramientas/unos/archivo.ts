/* pruebas/unos.json: el tiro de hoyo en uno de cada hoyo, por cancha */

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import type { Uno } from './buscar';

const ARCHIVO = new URL('../../pruebas/unos.json', import.meta.url).pathname;
/** id de la cancha → el tiro de cada hoyo, en orden. Y donde las copas dan distinto puntaje, claveDeCopas → el tiro que
    emboca en cada copa */
export type Unos = Record<string, Uno[]>;

/** Dónde se guardan los tiros a cada copa de un hoyo. El primer hoyo es el 1 */
export const claveDeCopas = (cancha: string, hoyo: number) => `${cancha} ${hoyo}, a cada copa`;

export const leerUnos = (): Unos => (existsSync(ARCHIVO) ? JSON.parse(readFileSync(ARCHIVO, 'utf8')) : {});

/** Una cancha por renglón, para que en git se vea cuál cambió */
export function guardarUnos(unos: Unos) {
  const renglones = Object.entries(unos).map(([cancha, tiros]) => {
    const textos = Array.from(tiros, tiro => JSON.stringify(tiro ?? null));
    return `  ${JSON.stringify(cancha)}: [${textos.join(', ')}]`;
  });
  writeFileSync(ARCHIVO, `{\n${renglones.join(',\n')}\n}\n`);
}
