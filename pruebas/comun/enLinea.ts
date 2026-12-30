/* Partidas en línea, sin red de verdad: cada equipo tiene su propia Partida, y la prueba decide cuándo le llega a cada
   uno lo que avisan los demás */

import { empacarAviso } from '../../src/partida/enRed';
import { Partida } from '../../src/partida/partida';
import type { AvisoRed } from '../../src/partida/tipos';
import { jugadores, sinBots } from './partida';

interface Opciones {
  iCancha?: number;
  iHoyo?: number;
  espejo?: boolean;
}
/** La partida como la tiene uno de los equipos, ya empezada: maneja al jugador que lleva su número, y los demás son de afuera.
    mandar: qué hacer con cada aviso que habría que enviarles a los otros */
export function partidaDeEquipo(
  equipo: number,
  cuantos: number,
  { iCancha = 0, iHoyo = 0, espejo = false }: Opciones,
  mandar: (aviso: AvisoRed) => void
): Partida {
  const partida: Partida = new Partida(
    {
      modo: 'casual',
      canchas: [{ i: iCancha, espejo }],
      turnos: false,
      jugadores: jugadores(cuantos).map((ficha, i) => ({
        ...ficha,
        tipo: i === equipo ? 'humano' : 'remoto'
      }))
    },
    aviso => {
      if ('j' in aviso && aviso.a !== 'fisica' && partida.propio(aviso.j)) {
        // de ida y vuelta por texto, como viaja en la red
        mandar(JSON.parse(JSON.stringify(empacarAviso(aviso))));
      }
    },
    sinBots
  );
  partida.iniciarHoyo(0, iHoyo);
  partida.empezar();
  return partida;
}
