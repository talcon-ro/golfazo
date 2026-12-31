/* Sonidos de cada momento del día: muy bajitos, detrás del
   juego y con silencios en el medio para que no cansen.
   Van con el volumen del mundo. */

import type { Momento } from '../../canchas/tipos';
import { mesa, volumenes } from '../mesa';
import { brisa, chicharras, grillo, lechuza, pajaro, rana } from './bichos';

type Fondo = Momento | 'nublado';
interface Turno {
  /** suena cada tantos segundos: como poco y como mucho */
  cada: [number, number];
  suena: () => void;
}

/** Qué se escucha en cada momento */
const FONDOS: Record<Fondo, Turno[]> = {
  amanecer: [
    { cada: [9, 15], suena: () => brisa(520, 0.1) },
    { cada: [1.6, 4.5], suena: () => pajaro(0.11) },
    { cada: [4, 9], suena: () => pajaro(0.07) }
  ],
  dia: [
    { cada: [9, 16], suena: () => brisa(620, 0.11) },
    { cada: [5, 12], suena: () => pajaro(0.09) }
  ],
  tarde: [
    { cada: [9, 15], suena: () => brisa(460, 0.11) },
    { cada: [9, 16], suena: () => chicharras(0.12) },
    { cada: [10, 20], suena: () => pajaro(0.06) }
  ],
  noche: [
    { cada: [12, 20], suena: () => brisa(330, 0.11) },
    { cada: [3.5, 7], suena: () => grillo(0.045) },
    { cada: [6, 12], suena: () => grillo(0.03) },
    { cada: [22, 40], suena: () => lechuza(0.12) },
    { cada: [15, 30], suena: () => rana(0.07) }
  ],
  nublado: [
    { cada: [4, 7], suena: () => brisa(430, 0.19) },
    { cada: [9, 15], suena: () => brisa(760, 0.09) }
  ]
};

let actual: Fondo | null = null;
/** Cuándo le toca de nuevo a cada uno */
const proximo = new Map<Turno, number>();

/** Elige qué se escucha alrededor. null: nada */
export function sonidoDeFondo(cual: Fondo | null) {
  if (cual !== actual) {
    proximo.clear();
    actual = cual;
  }
}

/** Se llama en cada cuadro de la partida */
export function actualizarFondo() {
  if (mesa?.audio.state !== 'running' || !actual || volumenes.vMun <= 0) {
    return;
  }

  const ahora = mesa.audio.currentTime;
  for (const turno of FONDOS[actual]) {
    const [minimo, maximo] = turno.cada;
    const toca = proximo.get(turno);
    if (toca === undefined) {
      proximo.set(turno, ahora + 0.6 + Math.random() * minimo);
    } else if (ahora >= toca) {
      proximo.set(turno, ahora + minimo + Math.random() * (maximo - minimo));
      turno.suena();
    }
  }
}
