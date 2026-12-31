/* Qué pelota le toca a cada uno en cada hoyo */
import { azar, semillaPara } from '../../comun/azar';
import { DEPORTES } from './deportes';

/** En cada hoyo hay por lo menos una. A cada uno de los demás le toca la mitad de las veces */
const CUANTOS = 1 / 2;

/** La semilla la pone quien arma la partida y viaja con la cancha: así en línea todos ven lo mismo */
export const sorteo = (): number => (1 + Math.random() * 1e6) | 0;

type Reparto = (number | undefined)[];
/** El último reparto: se pregunta en cada cuadro, y cambia recién en el otro hoyo */
let ultimo: { clave: string; reparto: Reparto } = { clave: '', reparto: [] };

/** Qué pelota usa cada jugador en un hoyo, o ninguna. En un mismo hoyo no se repiten.
    paraTodos: a nadie le queda la de siempre. También con la semilla en negativo, que sirve para probar */
export function repartirPelotas(
  semilla: number,
  hoyo: number,
  jugadores: number,
  paraTodos = semilla < 0
): Reparto {
  const clave = `${semilla}/${hoyo}/${jugadores}/${paraTodos}`;
  if (ultimo.clave !== clave) {
    ultimo = { clave, reparto: repartir(semilla, hoyo, jugadores, paraTodos) };
  }

  return ultimo.reparto;
}

function repartir(semilla: number, hoyo: number, jugadores: number, paraTodos: boolean): Reparto {
  const siguiente = azar(semillaPara(semilla, hoyo));
  const mezcladas = DEPORTES.map((_, i) => i);
  // el primer número sale muy parecido entre semillas cercanas: no se usa
  siguiente();
  for (let i = mezcladas.length - 1; i > 0; i--) {
    const j = (siguiente() * (i + 1)) | 0;
    [mezcladas[i], mezcladas[j]] = [mezcladas[j], mezcladas[i]];
  }

  const seguro = (siguiente() * jugadores) | 0;
  return Array.from({ length: jugadores }, (_, jugador) => {
    const leToca = siguiente() < CUANTOS || jugador === seguro || paraTodos;
    return leToca ? mezcladas[jugador % mezcladas.length] : undefined;
  });
}
