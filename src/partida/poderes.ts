/* Usar un poder: cuándo se puede y qué hace */

import type { V3 } from '../comun/tipos';
import { MEDIDAS } from '../configuracion/medidas';
import { PODERES, type IdPoder } from '../configuracion/poderes';
import {
  FUERZA_WIND,
  SEGUNDOS_GAS,
  SEGUNDOS_UNLOVABALL,
  SEGUNDOS_TORNADO,
  SEGUNDOS_TRABADA,
  SEGUNDOS_WIND
} from '../configuracion/reglas';
import { empujar, nuevaBola } from '../fisica/bola';
import type { Puesto } from '../fisica/entorno';
import { enBoca } from '../fisica/hoyo';
import { enRampa } from '../fisica/lugares';
import { suelo } from '../mundo/suelo';
import type { Mundo } from '../mundo/tipos';
import { alturaEn, copaEn, motivoNoLugar } from './lugares';
import { ajustarTamano, lugarDe, mudar, olvidarPlan } from './movimiento';
import type { Partida } from './partida';
import type { Efecto, Jugador, Lugar, OpPoder } from './tipos';

/** Con quién se puede cambiar de lugar: rivales con la pelota quieta y ya en juego */
export function canjeables(partida: Partida, jugador: Jugador) {
  return partida.jugadores.filter(otro => otro !== jugador && otro.fase === 'apunta' && otro.salio);
}
/** Por qué no se puede usar ahora, para contárselo al jugador. Vacío: se puede */
export function motivoNoUsar(partida: Partida, jugador: Jugador, id: IdPoder): string {
  const { clase, pide } = PODERES[id];
  const yaTermino = partida.esperando(jugador);
  if (yaTermino && (clase === 'personal' || id === 'swap')) {
    return 'Ya terminaste este hoyo: guardalo para el próximo.';
  }

  if (!yaTermino && !partida.puede(jugador)) {
    return partida.config.turnos
      ? 'Se usa en tu turno, antes de tirar, o cuando ya embocaste.'
      : 'Se usa con la pelota quieta, o cuando ya embocaste.';
  }

  const propio = MOTIVOS[id];
  if (propio) {
    return propio(partida, jugador);
  }

  if (clase === 'personal' && !pide) {
    return jugador.proximoTiro[id as Efecto] ? YA_ACTIVO : '';
  }

  if (clase === 'grupal') {
    return partida.rivales(jugador).length ? '' : 'No quedan rivales jugando este hoyo.';
  }

  return '';
}
const YA_ACTIVO = 'Ya está activo.';
/** Los poderes que tienen su propia condición */
const MOTIVOS: Partial<Record<IdPoder, (partida: Partida, jugador: Jugador) => string>> = {
  rewind: (_, jugador) => (jugador.historia.length ? '' : 'Todavía no hiciste ningún tiro en este hoyo.'),
  steal: (partida, jugador) =>
    partida.jugadores.some(otro => otro !== jugador && otro.poderes.length)
      ? ''
      : 'Ningún rival tiene poderes ahora.',
  swap: (partida, jugador) =>
    canjeables(partida, jugador).length ? '' : 'Ningún rival tiene la pelota quieta en la cancha.',
  walls: ({ entorno }) => (entorno.moco ? 'Las paredes ya están pegajosas.' : ''),
  ice: ({ entorno }) => (entorno.hielo ? 'El piso ya está congelado.' : ''),
  unlova: (partida, jugador) => {
    if (jugador.quedaUnlovaball > 0) {
      return YA_ACTIVO;
    }

    return partida.jugadores.length > 1 ? '' : 'No hay rivales.';
  }
};

/** Usa el poder del casillero k. Devuelve si se pudo */
export function usarPoder(partida: Partida, jugador: Jugador, k: number, op: OpPoder = {}): boolean {
  const id = jugador.poderes[k];
  if (!id || motivoNoUsar(partida, jugador, id) || !tieneLoQuePide(partida, jugador, id, op)) {
    return false;
  }

  jugador.poderes.splice(k, 1);
  const de = { ...jugador.bola.p };
  const robado = id === 'steal' ? robar(jugador, op.otro!) : undefined;
  const canje = id === 'swap' ? canjear(partida, jugador, op.otro!) : undefined;
  const pid = op.id ?? jugador.i * 1000 + ++partida.ultimoPuesto;
  aplicarPoder(partida, jugador, id, { ...op, id: pid });
  if (id === 'rewind') {
    rebobinar(partida, jugador);
  }

  const enLaCopa = id === 'teleport' && teletransportar(partida, jugador, op.p!);
  olvidarPlan(jugador);
  partida.avisar({ a: 'poder', j: jugador, id, otro: op.otro, robado, p: op.p, dir: op.dir, de, pid, canje });
  if (enLaCopa || (id === 'teleport' && enRampa(partida.mundo, jugador.bola.p))) {
    dejarCaer(partida, jugador, enLaCopa);
  }

  return true;
}
/** Un punto libre, una dirección o un rival, según el poder */
function tieneLoQuePide(
  partida: Partida,
  jugador: Jugador,
  id: IdPoder,
  { p: lugar, dir, otro }: OpPoder
): boolean {
  switch (PODERES[id].pide) {
    case 'punto':
      return !!lugar && !motivoNoLugar(partida, jugador, id, lugar.x, lugar.z);
    case 'viento':
      return !!lugar && dir !== undefined;
    case 'rival':
      return (
        !!otro && (id === 'swap' ? canjeables(partida, jugador).includes(otro) : otro.poderes.length > 0)
      );
    default:
      return true;
  }
}

function robar(jugador: Jugador, { poderes }: Jugador): IdPoder {
  const [robado] = poderes.splice((Math.random() * poderes.length) | 0, 1);
  jugador.poderes.push(robado);
  return robado;
}
/** Devuelve el lugar que dejó, que es donde quedó el otro */
function canjear(partida: Partida, jugador: Jugador, otro: Jugador): Lugar {
  const elDelOtro = lugarDe(otro);
  const elMio = lugarDe(jugador);
  mudar(partida, jugador, elDelOtro);
  mudar(partida, otro, elMio);
  return elMio;
}
function rebobinar(partida: Partida, jugador: Jugador) {
  const { p, portal } = jugador.historia.pop()!;
  jugador.bola = nuevaBola({ x: p.x, y: p.y - MEDIDAS.RADIO_PELOTA, z: p.z }, jugador.i);
  jugador.bola.portal = portal;
  jugador.golpes = Math.max(0, jugador.golpes - 1);
  jugador.salio = jugador.golpes > 0;
  ajustarTamano(partida, jugador);
}
/** Si se eligió una copa aparece ya adentro: un aspa que pase por encima no se la lleva. Devuelve si cayó en una */
function teletransportar(partida: Partida, jugador: Jugador, elegido: V3): boolean {
  const copa = copaEn(partida, elegido.x, elegido.z);
  const { x, z } = copa || elegido;
  const { r } = jugador.bola;
  const bajoTierra = copa && r <= MEDIDAS.RADIO_HOYO;
  const y = copa ? copa.y : suelo(partida.mundo, x, z);
  jugador.bola = nuevaBola({ x, y, z }, jugador.i);
  jugador.bola.r = r;
  if (bajoTierra) {
    jugador.bola.p.y = y - r;
  } else {
    // una XL no entra: queda apoyada en el borde
    jugador.bola.p.y = copa ? y + Math.sqrt(r * r - MEDIDAS.RADIO_HOYO * MEDIDAS.RADIO_HOYO) : y + r;
  }

  jugador.salio = true;
  return !!copa;
}
/** Sobre una rampa no se queda quieta, y en el hoyo cae y cuenta (si está XL, queda trabada en la boca) */
function dejarCaer(partida: Partida, jugador: Jugador, enLaCopa: boolean) {
  jugador.previa = {
    p: { ...jugador.bola.p, y: jugador.bola.p.y - jugador.bola.r + MEDIDAS.RADIO_PELOTA },
    portal: -1
  };
  jugador.vecesCorrida = 0;
  jugador.fase = 'rueda';
  jugador.empujado = true;
  jugador.esRoce = false;
  empujar(jugador.bola, 0, 0, 0);
  partida.avisar({ a: 'empuje', j: jugador, por: 'rampa' });
  if (enLaCopa && enBoca(partida.mundo, jugador.bola)) {
    jugador.quedaTrabada = SEGUNDOS_TRABADA;
    partida.avisar({ a: 'trabada', j: jugador });
  }
}

/** Lo que el poder les hace a la cancha y a los demás. También se llama para los que llegan por la red */
export function aplicarPoder(partida: Partida, jugador: Jugador, id: IdPoder, op: OpPoder = {}) {
  const enLaCancha = EN_LA_CANCHA[id];
  if (enLaCancha) {
    enLaCancha(partida, jugador, op);
    // cambió por dónde se puede pasar: los tiros que tenían pensados los bots ya no sirven
    partida.jugadores.filter(otro => otro.fase === 'apunta').forEach(olvidarPlan);
  } else if (EN_UNO_MISMO.includes(id)) {
    jugador.proximoTiro[id as Efecto] = true;
  } else if (id === 'unlova') {
    jugador.quedaUnlovaball = SEGUNDOS_UNLOVABALL;
  } else if (id === 'gas') {
    for (const otro of partida.rivales(jugador)) {
      otro.quedaGas = SEGUNDOS_GAS;
      otro.proximoGas = 0.8 + Math.random() * 1.5;
    }
  } else if (!SOLO_AL_USARLO.includes(id)) {
    partida.rivales(jugador).forEach(otro => complicarElTiro(partida, otro, id as Efecto));
  }
}
const EN_UNO_MISMO: IdPoder[] = ['ghost', 'magnet', 'steady', 'chip'];
/** Todo lo que hacen pasa en usarPoder */
const SOLO_AL_USARLO: IdPoder[] = ['rewind', 'teleport', 'steal', 'swap'];

function complicarElTiro(partida: Partida, rival: Jugador, efecto: Efecto) {
  rival.proximoTiro[efecto] = true;
  if (efecto === 'super') {
    rival.proximoTiro.fun = false;
  }

  if (efecto === 'fun') {
    rival.proximoTiro.super = false;
  }

  if (rival.fase === 'apunta') {
    ajustarTamano(partida, rival);
  }

  olvidarPlan(rival);
}

type EnLaCancha = (partida: Partida, jugador: Jugador, op: OpPoder) => void;
const EN_LA_CANCHA: Partial<Record<IdPoder, EnLaCancha>> = {
  bumper: ponerEnElPiso('bumper'),
  negro: ponerEnElPiso('negro'),
  tornado: ({ mundo, entorno }, jugador, { p: lugar }) => {
    entorno.tornados.push({
      p: apoyado(mundo, lugar!),
      t0: entorno.t,
      fin: entorno.t + SEGUNDOS_TORNADO,
      de: jugador.i
    });
  },
  wind: ({ entorno, jugadores: jug }, jugador, { p: lugar, dir }) => {
    entorno.rafagas.push({
      dx: Math.cos(dir!),
      dz: -Math.sin(dir!),
      fuerza: FUERZA_WIND,
      fin: entorno.t + SEGUNDOS_WIND,
      de: jugador.i,
      ...(lugar ? { x: lugar.x, z: lugar.z } : {})
    });
    for (const otro of jug) {
      otro.revisarViento = 0;
      otro.vecesQueLaLlevo = 0;
    }
  },
  walls: ({ entorno }) => {
    entorno.moco = true;
  },
  ice: ({ entorno }) => {
    entorno.hielo = true;
  }
};
function ponerEnElPiso(tipo: Puesto['tipo']): EnLaCancha {
  return ({ mundo, entorno }, jugador, { p: lugar, id }) => {
    entorno.puestos.push({ id: id!, tipo, p: apoyado(mundo, lugar!), golpes: 0, de: jugador.i });
  };
}
/** A la altura del piso, si ahí hay piso */
function apoyado(mundo: Mundo, { x, y, z }: V3): V3 {
  const piso = alturaEn(mundo, x, z);
  return { x, y: Number.isNaN(piso) ? y : piso, z };
}
