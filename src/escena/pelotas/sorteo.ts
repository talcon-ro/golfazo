/* Qué pelota le toca a cada uno en cada hoyo */
import { azar } from '../../comun/azar';
import { DEPORTES } from './deportes';

/** En cada hoyo hay por lo menos una. A cada uno de los demás le toca la mitad de las veces */
const CUANTOS = 1 / 2;

/** La semilla la pone quien arma la partida y viaja con la cancha: así en línea todos ven lo mismo */
export const sorteo = (): number => (1 + Math.random() * 1e6) | 0;

/** Un número bien distinto para cada partida y hoyo, aunque sean seguidos */
function semillaDelHoyo(semilla: number, hoyo: number): number {
  let mezclado = Math.imul(Math.abs(semilla) ^ Math.imul(hoyo + 1, 0x9e3779b1), 0x85ebca6b);
  mezclado = Math.imul(mezclado ^ (mezclado >>> 13), 0xc2b2ae35);
  return (((mezclado ^ (mezclado >>> 16)) >>> 0) % 2147483645) + 1;
}

type Reparto = (number | undefined)[];
/** El último reparto: se pregunta en cada cuadro, y cambia recién en el otro hoyo */
let ultimo: { clave: string; reparto: Reparto } = { clave: '', reparto: [] };

/** Qué pelota usa cada jugador en un hoyo, o ninguna. En un mismo hoyo no se repiten.
    Con la semilla en negativo les toca siempre a todos: sirve para probar */
export function repartirPelotas(semilla: number, hoyo: number, jugadores: number): Reparto {
  const clave = `${semilla}/${hoyo}/${jugadores}`;
  if (ultimo.clave !== clave) {
    ultimo = { clave, reparto: repartir(semilla, hoyo, jugadores) };
  }

  return ultimo.reparto;
}

function repartir(semilla: number, hoyo: number, jugadores: number): Reparto {
  const siguiente = azar(semillaDelHoyo(semilla, hoyo));
  const mezcladas = DEPORTES.map((_, i) => i);
  // el primer número sale muy parecido entre semillas cercanas: no se usa
  siguiente();
  for (let i = mezcladas.length - 1; i > 0; i--) {
    const j = (siguiente() * (i + 1)) | 0;
    [mezcladas[i], mezcladas[j]] = [mezcladas[j], mezcladas[i]];
  }

  const seguro = (siguiente() * jugadores) | 0;
  return Array.from({ length: jugadores }, (_, jugador) => {
    const leToca = siguiente() < CUANTOS || jugador === seguro || semilla < 0;
    return leToca ? mezcladas[jugador % mezcladas.length] : undefined;
  });
}
