/* Las habilidades: cuándo se pueden usar y qué hace cada una al activarse. Lo que cambia mientras duran está donde
   corresponde: por ejemplo, que nadie mueva a quien se planta está en choques.ts */

import type { V3 } from '../comun/tipos';
import { MEDIDAS } from '../configuracion/medidas';
import { ALCANCE_DESTELLO, type IdHabilidad } from '../configuracion/personajes';
import { ESCUDO } from '../configuracion/ultimoHoyo';
import { nuevaBola } from '../fisica/bola';
import { adentroDeUnaCaja } from '../fisica/lugares';
import { suelo } from '../mundo/suelo';
import { olvidarPlan } from '../partida/movimiento';
import { distanciaAPared } from '../fisica/entradas';
import { enElCirculo, guardianEnPie } from './guardianes';
import { enLaCancha, esperaDe } from './luchador';
import type { Luchador } from './tipos';
import type { UltimoHoyo } from './ultimoHoyo';

/** Lo que pasa en el momento de usarla */
const AL_USAR: Partial<Record<IdHabilidad, (partida: UltimoHoyo, luchador: Luchador, lugar?: V3) => void>> = {
  embestida(_, luchador) {
    luchador.armada = true;
  },
  plantarse(_, { jugador }) {
    // frena en seco donde está
    const { v, w } = jugador.bola;
    v.x = v.z = w.x = w.y = w.z = 0;
  },
  destello(partida, { jugador }, lugar) {
    jugador.bola = nuevaBola({ ...lugar!, y: suelo(partida.mundo, lugar!.x, lugar!.z) }, jugador.i);
    jugador.fase = 'apunta';
    jugador.empujado = false;
  }
};

/** Por qué no se puede usar ahora. Vacío: se puede, aunque a Destello todavía le falte el lugar */
export function porQueNo(partida: UltimoHoyo, luchador: Luchador, casillero: number): string {
  if (partida.estado !== 'juego' || !enLaCancha(luchador)) {
    return 'Ahora no';
  }

  if (luchador.esperas[casillero] > 0) {
    return `Vuelve en ${Math.ceil(luchador.esperas[casillero])} s`;
  }

  const { id } = luchador.personaje.habilidades[casillero];
  return id === 'embestida' && luchador.armada ? 'Ya está lista para tu próximo tiro' : '';
}
/** Destello: hasta cierta distancia, en el piso libre, y nunca adentro de la defensa de otro */
export function porQueNoAhi(partida: UltimoHoyo, luchador: Luchador, lugar: V3): string {
  const { mundo, entorno } = partida;
  const { p } = luchador.jugador.bola;
  if (Math.hypot(lugar.x - p.x, lugar.z - p.z) > ALCANCE_DESTELLO) {
    return 'Queda muy lejos';
  }

  const y = suelo(mundo, lugar.x, lugar.z);
  const entra =
    !Number.isNaN(y) &&
    distanciaAPared(mundo, lugar.x, lugar.z, y) > MEDIDAS.RADIO_PELOTA + 0.05 &&
    !adentroDeUnaCaja(mundo, { ...lugar, y });
  if (!entra) {
    return 'Ahí no entra';
  }

  const defendido = partida.luchadores.some(
    otro =>
      otro !== luchador && ((guardianEnPie(otro) && enElCirculo(otro, lugar)) || pisaElEscudo(otro, lugar))
  );
  if (defendido) {
    return 'No llega adentro de una defensa enemiga';
  }

  const haySobreOtra = partida.luchadores.some(
    otro =>
      otro !== luchador &&
      enLaCancha(otro) &&
      Math.hypot(otro.jugador.bola.p.x - lugar.x, otro.jugador.bola.p.z - lugar.z) < 0.8
  );
  return haySobreOtra || entorno.t < 0 ? 'Ahí hay otra pelota' : '';
}
/** Adentro del escudo, aunque esté apagado: si no, se aparecería al lado de la copa */
const pisaElEscudo = ({ base: { hoyo } }: Luchador, { x, z }: V3) =>
  Math.hypot(hoyo.x - x, hoyo.z - z) < ESCUDO.RADIO + ESCUDO.GROSOR + 0.5;

/** La usa. Devuelve si pudo */
export function usarHabilidad(
  partida: UltimoHoyo,
  luchador: Luchador,
  casillero: number,
  lugar?: V3
): boolean {
  const { id, dura, pideLugar } = luchador.personaje.habilidades[casillero];
  const malLugar = pideLugar && (!lugar || porQueNoAhi(partida, luchador, lugar));
  if (malLugar || porQueNo(partida, luchador, casillero)) {
    return false;
  }

  const de = { ...luchador.jugador.bola.p };
  luchador.esperas[casillero] = esperaDe(luchador, casillero);
  luchador.activas[casillero] = dura;
  AL_USAR[id]?.(partida, luchador, lugar);
  olvidarPlan(luchador.jugador);
  partida.suceder(luchador, { q: 'habilidad', id, de });
  return true;
}

/** Corren las esperas y se van gastando las que están activas */
export function pasarHabilidades(partida: UltimoHoyo, dt: number) {
  for (const { esperas, activas } of partida.vivos) {
    for (let i = 0; i < esperas.length; i++) {
      esperas[i] = Math.max(0, esperas[i] - dt);
      activas[i] = Math.max(0, activas[i] - dt);
    }
  }
}
