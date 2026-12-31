/* La partida de bots que se ve detrás del menú */

import { CANCHAS } from '../canchas/indice';
import { mezclar } from '../comun/azar';
import { guardarMemoria, leerJson } from '../comun/memoria';
import { COLORES } from '../configuracion/colores/jugadores';
import { IDS } from '../configuracion/poderes';
import { avisos } from '../mapas/avisos';
import { misMapas } from '../mapas/guardado';
import type { Mapa } from '../mapas/tipos';
import { comenzar } from './comenzar';
import { juego } from './estado';
import { direccion, enPrueba } from './preferencias';
import { pelotasDeEstaPartida } from './sorteos';

/** Los que ya salieron de fondo, para no repetir hasta que hayan salido todos */
const CLAVE = 'golfazo-fondo';

interface Fondo {
  clave: string;
  i: number;
  mapa?: Mapa;
  /** los hoyos que se pueden mostrar */
  hoyos: number[];
}

/** La partida del menú: mapa, hoyo, pelotas y poderes al azar, y todos bots */
export function jugarDeFondo() {
  const { i, mapa, hoyos } = elegirFondo();
  const colores = mezclar(COLORES.map((_, color) => color)).slice(0, (3 + Math.random() * 4) | 0);
  const [hoyo] = mezclar(hoyos);
  comenzar(
    {
      demo: true,
      modo: 'casual',
      canchas: [
        { i, espejo: Math.random() < 0.3, pel: pelotasDeEstaPartida(), ...(mapa ? { m: mapa } : {}) }
      ],
      turnos: false,
      jugadores: colores.map(color => ({ nombre: '', color, tipo: 'bot' }))
    },
    undefined,
    hoyo
  );
  for (const jugador of juego.partida.jugadores) {
    jugador.poderes = mezclar(IDS).slice(0, 2);
  }
}

/** Pasan todos los mapas: los clásicos, los especiales y los propios */
function elegirFondo(): Fondo {
  const todos: Fondo[] = CANCHAS.map((cancha, i) => ({
    clave: String(i),
    i,
    hoyos: cancha.hoyos.map((_, hoyo) => hoyo)
  }));
  if (enPrueba && direccion.has('cancha')) {
    return todos[Number(direccion.get('cancha'))] ?? todos[0];
  }

  for (const mapa of misMapas()) {
    const hoyos = hoyosTerminados(mapa);
    if (hoyos.length) {
      todos.push({ clave: mapa.id, i: 0, mapa, hoyos });
    }
  }

  const guardado = leerJson(CLAVE);
  let vistos = Array.isArray(guardado) ? (guardado as string[]) : [];
  let faltan = todos.filter(fondo => !vistos.includes(fondo.clave));
  if (!faltan.length) {
    const ultimo = vistos[vistos.length - 1];
    faltan = todos.filter(fondo => fondo.clave !== ultimo || todos.length < 2);
    vistos = [];
  }

  const [elegido] = mezclar(faltan);
  guardarMemoria(CLAVE, JSON.stringify([...vistos, elegido.clave]));
  return elegido;
}
/** Un mapa propio a medio hacer no se puede jugar: esos hoyos no salen */
function hoyosTerminados(mapa: Mapa): number[] {
  return mapa.hoyos.flatMap((hoyo, i) => {
    try {
      return avisos(hoyo).some(aviso => aviso.grave) ? [] : [i];
    } catch {
      return [];
    }
  });
}
