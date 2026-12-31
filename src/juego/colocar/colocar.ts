/* Los poderes que piden un lugar o un rival se resuelven en la
   cancha, sin ventanas. Hasta confirmar no se gasta nada */

import { clamp } from '../../comun/numeros';
import type { V3 } from '../../comun/tipos';
import { PODERES } from '../../configuracion/poderes';
import { ALCANCE_TELEPORT } from '../../configuracion/reglas';
import { aviso } from '../../interfaz/avisos';
import { apuntarLugar } from '../../partida/lugares';
import { canjeables, usarPoder } from '../../partida/poderes';
import type { Jugador, OpPoder } from '../../partida/tipos';
import { juego, type Colocando } from '../estado';

/** ¿El poder que se está por usar necesita que se elija a alguien? */
export const pideRival = () => !!juego.coloca && PODERES[juego.coloca.id].pide === 'rival';

/** A quiénes se les puede usar el poder que se está apuntando */
export function rivalesPosibles(): Jugador[] {
  const { coloca, partida } = juego;
  if (!coloca || !pideRival()) {
    return [];
  }

  if (coloca.id === 'swap') {
    return canjeables(partida, coloca.jugador);
  }

  return partida.jugadores.filter(jugador => jugador !== coloca.jugador && jugador.poderes.length > 0);
}

/** Deja de colocar, con o sin haberlo usado, y devuelve la cámara a como estaba */
export function terminarColocar() {
  const { coloca, escena } = juego;
  if (!coloca) {
    return;
  }

  juego.coloca = null;
  coloca.panel?.remove();
  escena.previa.ocultar();
  Object.assign(escena.cam, coloca.camara);
}
/** Usa el poder con el lugar o el rival elegido */
export function confirmar(opciones: OpPoder) {
  const { coloca, partida } = juego;
  if (!coloca) {
    return;
  }

  const { id, jugador, propio } = coloca;
  terminarColocar();
  if (propio) {
    propio.usar(opciones.p!);
    return;
  }

  if (!usarPoder(partida, jugador, jugador.poderes.indexOf(id), opciones)) {
    aviso('Ya no se puede usar');
  }
}

/** Lleva la vista previa a donde está el cursor. Se llama una vez por cuadro */
export function moverPrevia() {
  const { coloca, escena } = juego;
  if (!coloca || pideRival()) {
    return;
  }

  const { id, jugador, cursor, propio } = coloca;
  const { p: bola, r: radio } = jugador.bola;
  const suelo = bola.y - radio;
  if (cursor) {
    const punto = escena.alPiso(...cursor, suelo);
    coloca.cursor = null;
    if (propio) {
      coloca.lugar = punto;
      coloca.motivo = propio.motivo(punto);
    } else if (id === 'wind') {
      apuntarViento(coloca, punto);
    } else {
      ({ lugar: coloca.lugar, motivo: coloca.motivo } = apuntarLugar(juego.partida, jugador, id, punto));
    }
  }

  const alcance = { centro: { x: bola.x, y: suelo, z: bola.z }, rango: propio?.alcance ?? ALCANCE_TELEPORT };
  escena.previa.mostrar(id, coloca.lugar, {
    ok: !coloca.motivo,
    dir: coloca.direccion,
    radio,
    ...(id === 'teleport' ? alcance : {})
  });
}
/** Primero se elige de dónde sale el viento y después se arrastra hacia dónde va */
function apuntarViento(coloca: Colocando, punto: V3) {
  if (!coloca.fijo || !coloca.lugar) {
    const { x0, x1, z0, z1 } = juego.partida.mundo.caja;
    coloca.lugar = { x: clamp(punto.x, x0 - 3, x1 + 3), y: punto.y, z: clamp(punto.z, z0 - 3, z1 + 3) };
    return;
  }

  const dx = punto.x - coloca.lugar.x;
  const dz = punto.z - coloca.lugar.z;
  const largo = Math.hypot(dx, dz);
  coloca.lejos = largo > 0.9;
  if (largo > 0.4) {
    coloca.direccion = Math.atan2(-dz, dx);
  }
}
