/* Qué pelota le toca a cada uno en cada hoyo */
import { azar } from '../../comun/azar';
import { DEPORTES } from './deportes';

/** A cuántos les toca una de otro deporte: a uno de cada tres */
const CUANTOS = 1 / 3;

/** La semilla la pone quien arma la partida y viaja con la cancha: así en línea todos ven lo mismo */
export const sorteo = (): number => (1 + Math.random() * 1e6) | 0;

/** Un número bien distinto para cada partida y hoyo, aunque sean seguidos */
function semillaDelHoyo(semilla: number, hoyo: number): number {
  let mezclado = Math.imul(Math.abs(semilla) ^ Math.imul(hoyo + 1, 0x9e3779b1), 0x85ebca6b);
  mezclado = Math.imul(mezclado ^ (mezclado >>> 13), 0xc2b2ae35);
  return (((mezclado ^ (mezclado >>> 16)) >>> 0) % 2147483645) + 1;
}

/** Qué pelota usa un jugador en un hoyo, o ninguna. En un mismo hoyo no se repiten.
    Con la semilla en negativo les toca siempre a todos: sirve para probar */
export function pielDe(semilla: number, hoyo: number, jugador: number): number | undefined {
  const siguiente = azar(semillaDelHoyo(semilla, hoyo));
  const mezcladas = DEPORTES.map((_, i) => i);
  // el primer número sale muy parecido entre semillas cercanas: no se usa
  siguiente();
  for (let i = mezcladas.length - 1; i > 0; i--) {
    const j = (siguiente() * (i + 1)) | 0;
    [mezcladas[i], mezcladas[j]] = [mezcladas[j], mezcladas[i]];
  }

  const suertes = Array.from({ length: jugador + 1 }, siguiente);
  const leToca = semilla < 0 || (suertes.at(-1) ?? 0) < CUANTOS;
  return leToca ? mezcladas[jugador % mezcladas.length] : undefined;
}
