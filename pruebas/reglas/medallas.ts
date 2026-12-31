/* Las medallas del podio: cada jugador tiene que recibir una sola, distinta de las demás y con su porqué */

import { cuentasEnCero, type Cuentas } from '../../src/partida/cuentas';
import { repartirMedallas } from '../../src/partida/medallas';
import type { Partida } from '../../src/partida/partida';
import { comprobar, sinProblemas } from '../comun/comprobar';
import { partidaNueva } from '../comun/partida';
import '../comun/azar';

/** Estas las pueden tener varios a la vez */
const SE_REPITEN = ['empate', 'deporte'];

/** Letras que entran en un renglón del celular, al lado del nombre de la medalla */
const ENTRA = 39;

/** Una partida ya terminada, con estas tarjetas y, si hace falta, lo que hizo cada uno */
function terminada(pares: number[], tarjetas: number[][], cuentas: Partial<Cuentas>[] = []): Partida {
  const { partida } = partidaNueva(tarjetas.length);
  partida.pares = pares;
  partida.jugadores.forEach((jugador, i) => {
    jugador.tarjeta = tarjetas[i];
    jugador.cuentas = { ...cuentasEnCero(), ...cuentas[i] };
  });
  return partida;
}
/** El nombre y el porqué de la medalla de cada uno, en orden */
const medallasDe = (partida: Partida) => {
  const medallas = repartirMedallas(partida);
  return partida.jugadores.map(jugador => medallas.get(jugador));
};

const alAzar = (desde: number, hasta: number) => desde + Math.floor(Math.random() * (hasta - desde + 1));
/** Muchas partidas sorteadas, de 1 a 8 jugadores y de 1 a 9 hoyos */
function unaParaCadaUno() {
  const PARTIDAS = 4000;
  const problemas: string[] = [];
  const salieron = new Map<string, number>();
  for (let vez = 0; vez < PARTIDAS; vez++) {
    const hoyos = alAzar(1, 9);
    const pares = Array.from({ length: hoyos }, () => alAzar(2, 5));
    const jugadores = Array.from({ length: alAzar(1, 8) });
    // unos juegan mejor que otros, y cada uno hace más de una cosa que de otra
    const tarjetas = jugadores.map(() => {
      const nivel = alAzar(-1, 2);
      return pares.map(par => Math.max(1, par + alAzar(-2, 2) + Math.max(0, nivel) * alAzar(0, 2)));
    });
    const cuentas = jugadores.map(() => {
      const suyas = cuentasEnCero();
      for (const cual of Object.keys(suyas) as (keyof Cuentas)[]) {
        suyas[cual] = alAzar(0, 3) ? alAzar(0, hoyos) : alAzar(0, hoyos * 3);
      }

      suyas.sinTiempo = alAzar(0, 9) ? 0 : 1;
      return suyas;
    });
    const partida = terminada(pares, tarjetas, cuentas);
    const medallas = medallasDe(partida);
    const unicas = medallas.flatMap(medalla =>
      medalla && !SE_REPITEN.includes(medalla.id) ? medalla.id : []
    );
    if (medallas.some(medalla => !medalla) || new Set(unicas).size !== unicas.length) {
      problemas.push(`${tarjetas.length} jugadores: ${medallas.map(medalla => medalla?.id).join()}`);
    }

    for (const medalla of medallas) {
      salieron.set(medalla!.id, (salieron.get(medalla!.id) ?? 0) + 1);
      if (/undefined|NaN|-\d|\b1 (golpes|hoyos)\b/.test(medalla!.porque) || medalla!.porque.length > ENTRA) {
        problemas.push(medalla!.porque);
      }
    }
  }

  const deConsuelo = (salieron.get('deporte') ?? 0) / [...salieron.values()].reduce((a, b) => a + b, 0);
  sinProblemas(
    problemas,
    `medallas: ${PARTIDAS} partidas, a cada jugador una y sin repetir; salieron ${salieron.size} distintas, la de consuelo el ${(deConsuelo * 100).toFixed(1)} %`,
    salieron.size === 31 && deConsuelo < 0.05
  );
}

/** Quien gana haciendo todo bien es el éxito. Con caídas o perdiendo, no */
function esElExito() {
  const pares = [3, 3, 4, 4];
  const [ganador, otro] = medallasDe(
    terminada(
      pares,
      [
        [2, 3, 3, 4],
        [4, 4, 4, 5]
      ],
      [{ usados: 9 }, {}]
    )
  );
  comprobar(
    ganador!.nombre === 'Es el éxito' && otro!.id !== 'exito',
    `medalla de quien gana haciendo todo bien: ${ganador!.nombre}, porque ${ganador!.porque}`
  );
  const [aLosTumbos] = medallasDe(
    terminada(
      pares,
      [
        [2, 3, 3, 4],
        [4, 4, 4, 5]
      ],
      [{ caidas: 3 }, {}]
    )
  );
  const [solo] = medallasDe(terminada(pares, [[2, 3, 3, 4]]));
  comprobar(
    aLosTumbos!.id === 'tumbos' && solo!.id === 'exito',
    `con caídas gana ${aLosTumbos!.nombre}; jugando solo también hay: ${solo!.nombre}, ${solo!.porque}`
  );
}

/** Lo que cuenta la partida mientras se juega */
function seCuentaLoQuePasa() {
  const { partida } = partidaNueva(2);
  const [j] = partida.jugadores;
  const p = { x: 0, y: 0, z: 0 };
  partida.avisar({ a: 'golpe', j, fuerza: 1 });
  partida.avisar({ a: 'golpe', j, fuerza: 0.1 });
  partida.avisar({ a: 'golpe', j, fuerza: 0.5 });
  partida.avisar({ a: 'caida', j, p, sola: true });
  partida.avisar({ a: 'caida', j, p, sola: false });
  partida.avisar({ a: 'bloque', j, i: 0, poder: 'ice' });
  partida.avisar({ a: 'empuje', j, por: 'tornado' });
  partida.avisar({ a: 'empuje', j, por: 'rampa' });
  partida.avisar({ a: 'fisica', j, e: { tipo: 'bumper', p, i: 0 } });
  partida.avisar({ a: 'fisica', j, e: { tipo: 'trampolin', p, i: 0 } });
  partida.avisar({ a: 'fisica', j, e: { tipo: 'portal', de: 0, a: 1 } });
  const { usados, sinTiempo, ...unaVez } = j.cuentas;
  comprobar(
    Object.values(unaVez).every(veces => veces === 1) && !usados && !sinTiempo,
    `se cuenta lo que hace cada uno: ${JSON.stringify(j.cuentas)}`
  );
}

unaParaCadaUno();
esElExito();
seCuentaLoQuePasa();
