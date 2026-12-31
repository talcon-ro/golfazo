/* Los hoyos especiales: cuántos salen, que nunca les toque a los que no deben, y que las cajas dobles den dos poderes */

import { CANCHAS } from '../../src/canchas/indice';
import { empujar, nuevaBola } from '../../src/fisica/bola';
import { Partida } from '../../src/partida/partida';
import { especialDe } from '../../src/partida/especiales';
import type { CanchaElegida } from '../../src/partida/tipos';
import { comprobar } from '../comun/comprobar';
import { jugadores, sinBots } from '../comun/partida';

const SEMILLAS = Array.from({ length: 3000 }, (_, i) => i * 7919 + 1);
const elegida = (caj?: number, mas: Partial<CanchaElegida> = {}): CanchaElegida => ({
  i: 0,
  espejo: false,
  caj,
  ...mas
});

/* ---- cuántos salen ---- */
const nombres = new Map<string, number>();
for (const semilla of SEMILLAS) {
  for (let numero = 1; numero < 6; numero++) {
    const { nombre } = especialDe(elegida(semilla), numero);
    nombres.set(nombre, (nombres.get(nombre) ?? 0) + 1);
  }
}

const total = SEMILLAS.length * 5;
const parte = 1 - (nombres.get('') ?? 0) / total;
const cadaUno = [...nombres].filter(([nombre]) => nombre).map(([nombre, veces]) => `${nombre} ${veces}`);
comprobar(
  Math.abs(parte - 1 / 3) < 0.02 && cadaUno.length === 3,
  `hoyos especiales: les toca al ${(parte * 100).toFixed(0)} % de los que pueden (${cadaUno.join(', ')})`
);

/* ---- a cuáles nunca ---- */
const alPrimero = SEMILLAS.some(semilla => especialDe(elegida(semilla), 0).nombre);
const sinSemilla = [0, 1, 2, 3, 4, 5].some(numero => especialDe(elegida(), numero).nombre);
comprobar(
  !alPrimero && !sinSemilla,
  'hoyos especiales: nunca el primero de una cancha ni los de un mapa propio'
);

/* ---- las cajas dobles ---- */
/** Rompe una caja del segundo hoyo y devuelve cuántos poderes dio */
function romperUna(semilla: number, yaTiene: number): number {
  const configuracion = { modo: 'casual' as const, canchas: [elegida(semilla)], jugadores: jugadores(2) };
  const partida = new Partida({ ...configuracion, turnos: false }, () => {}, sinBots);
  partida.iniciarHoyo(0, 1);
  partida.empezar();
  const [jugador] = partida.jugadores;
  const poderes = Array.from({ length: yaTiene }, () => 'ice' as const);
  const bola = nuevaBola({ ...partida.bloques[0].p });
  Object.assign(jugador, { poderes, reloj: 1e6, fase: 'rueda', salio: true, bola });
  empujar(bola, 1, 0, 0);
  partida.paso();
  return jugador.poderes.length - yaTiene;
}

const conNombre = (nombre: string) =>
  SEMILLAS.find(semilla => especialDe(elegida(semilla), 1).nombre === nombre)!;
const daba = [romperUna(conNombre(''), 0), romperUna(conNombre('Cajas dobles'), 0)];
const casiLleno = romperUna(conNombre('Cajas dobles'), 2);
comprobar(
  daba.join() === '1,2' && casiLleno === 1,
  `cajas dobles: una común da ${daba[0]} poder, una doble da ${daba[1]}, y con dos guardados entra ${casiLleno}`
);

const cajasEn = (semilla: number) => {
  const configuracion = { modo: 'casual' as const, canchas: [elegida(semilla)], jugadores: jugadores(1) };
  const partida = new Partida({ ...configuracion, turnos: false }, () => {}, sinBots);
  partida.iniciarHoyo(0, 1);
  return partida.bloques.length;
};
const comunes = CANCHAS[0].hoyos[1].bloques?.length ?? 0;
comprobar(
  cajasEn(conNombre('Lluvia de cajas')) === comunes * 2 && cajasEn(conNombre('')) === comunes,
  `lluvia de cajas: ${comunes * 2} en vez de ${comunes}`
);
