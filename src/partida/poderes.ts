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
export function canjeables(partida: Partida, j: Jugador) {
  return partida.jugadores.filter(q => q !== j && q.fase === 'apunta' && q.salio);
}
/** Por qué no se puede usar ahora, para contárselo al jugador. Vacío: se puede */
export function motivoNoUsar(partida: Partida, j: Jugador, id: IdPoder): string {
  const { clase, pide } = PODERES[id];
  const yaTermino = partida.esperando(j);
  if (yaTermino && (clase === 'personal' || id === 'swap')) {
    return 'Ya terminaste este hoyo: guardalo para el próximo.';
  }

  if (!yaTermino && !partida.puede(j)) {
    return partida.config.turnos
      ? 'Se usa en tu turno, antes de tirar, o cuando ya embocaste.'
      : 'Se usa con la pelota quieta, o cuando ya embocaste.';
  }

  const propio = MOTIVOS[id];
  if (propio) {
    return propio(partida, j);
  }

  if (clase === 'personal' && !pide) {
    return j.proximoTiro[id as Efecto] ? YA_ACTIVO : '';
  }

  if (clase === 'grupal') {
    return partida.rivales(j).length ? '' : 'No quedan rivales jugando este hoyo.';
  }

  return '';
}
const YA_ACTIVO = 'Ya está activo.';
/** Los poderes que tienen su propia condición */
const MOTIVOS: Partial<Record<IdPoder, (partida: Partida, j: Jugador) => string>> = {
  rewind: (_, j) => (j.historia.length ? '' : 'Todavía no hiciste ningún tiro en este hoyo.'),
  steal: (partida, j) =>
    partida.jugadores.some(q => q !== j && q.poderes.length) ? '' : 'Ningún rival tiene poderes ahora.',
  swap: (partida, j) =>
    canjeables(partida, j).length ? '' : 'Ningún rival tiene la pelota quieta en la cancha.',
  walls: ({ entorno }) => (entorno.moco ? 'Las paredes ya están pegajosas.' : ''),
  ice: ({ entorno }) => (entorno.hielo ? 'El piso ya está congelado.' : ''),
  unlova: (partida, j) => {
    if (j.quedaUnlovaball > 0) {
      return YA_ACTIVO;
    }

    return partida.jugadores.length > 1 ? '' : 'No hay rivales.';
  }
};

/** Usa el poder del casillero k. Devuelve si se pudo */
export function usarPoder(partida: Partida, j: Jugador, k: number, op: OpPoder = {}): boolean {
  const id = j.poderes[k];
  if (!id || motivoNoUsar(partida, j, id) || !tieneLoQuePide(partida, j, id, op)) {
    return false;
  }

  j.poderes.splice(k, 1);
  const de = { ...j.bola.p };
  const robado = id === 'steal' ? robar(j, op.otro!) : undefined;
  const canje = id === 'swap' ? canjear(partida, j, op.otro!) : undefined;
  const pid = op.id ?? j.i * 1000 + ++partida.ultimoPuesto;
  aplicarPoder(partida, j, id, { ...op, id: pid });
  if (id === 'rewind') {
    rebobinar(partida, j);
  }

  const enLaCopa = id === 'teleport' && teletransportar(partida, j, op.p!);
  olvidarPlan(j);
  partida.avisar({ a: 'poder', j, id, otro: op.otro, robado, p: op.p, dir: op.dir, de, pid, canje });
  if (enLaCopa || (id === 'teleport' && enRampa(partida.mundo, j.bola.p))) {
    dejarCaer(partida, j, enLaCopa);
  }

  return true;
}
/** Un punto libre, una dirección o un rival, según el poder */
function tieneLoQuePide(partida: Partida, j: Jugador, id: IdPoder, { p, dir, otro }: OpPoder): boolean {
  switch (PODERES[id].pide) {
    case 'punto':
      return !!p && !motivoNoLugar(partida, j, id, p.x, p.z);
    case 'viento':
      return !!p && dir !== undefined;
    case 'rival':
      return !!otro && (id === 'swap' ? canjeables(partida, j).includes(otro) : otro.poderes.length > 0);
    default:
      return true;
  }
}

function robar(j: Jugador, { poderes }: Jugador): IdPoder {
  const [robado] = poderes.splice((Math.random() * poderes.length) | 0, 1);
  j.poderes.push(robado);
  return robado;
}
/** Devuelve el lugar que dejó, que es donde quedó el otro */
function canjear(partida: Partida, j: Jugador, otro: Jugador): Lugar {
  const elDelOtro = lugarDe(otro);
  const elMio = lugarDe(j);
  mudar(partida, j, elDelOtro);
  mudar(partida, otro, elMio);
  return elMio;
}
function rebobinar(partida: Partida, j: Jugador) {
  const { p, portal } = j.historia.pop()!;
  j.bola = nuevaBola({ x: p.x, y: p.y - MEDIDAS.RADIO_PELOTA, z: p.z }, j.i);
  j.bola.portal = portal;
  j.golpes = Math.max(0, j.golpes - 1);
  j.salio = j.golpes > 0;
  ajustarTamano(partida, j);
}
/** Si se eligió una copa aparece ya adentro: un aspa que pase por encima no se la lleva. Devuelve si cayó en una */
function teletransportar(partida: Partida, j: Jugador, elegido: V3): boolean {
  const copa = copaEn(partida, elegido.x, elegido.z);
  const { x, z } = copa || elegido;
  const { r } = j.bola;
  const bajoTierra = copa && r <= MEDIDAS.RADIO_HOYO;
  const y = copa ? copa.y : suelo(partida.mundo, x, z);
  j.bola = nuevaBola({ x, y, z }, j.i);
  j.bola.r = r;
  if (bajoTierra) {
    j.bola.p.y = y - r;
  } else {
    // una XL no entra: queda apoyada en el borde
    j.bola.p.y = copa ? y + Math.sqrt(r * r - MEDIDAS.RADIO_HOYO * MEDIDAS.RADIO_HOYO) : y + r;
  }

  j.salio = true;
  return !!copa;
}
/** Sobre una rampa no se queda quieta, y en el hoyo cae y cuenta (si está XL, queda trabada en la boca) */
function dejarCaer(partida: Partida, j: Jugador, enLaCopa: boolean) {
  j.previa = { p: { ...j.bola.p, y: j.bola.p.y - j.bola.r + MEDIDAS.RADIO_PELOTA }, portal: -1 };
  j.vecesCorrida = 0;
  j.fase = 'rueda';
  j.empujado = true;
  empujar(j.bola, 0, 0, 0);
  partida.avisar({ a: 'empuje', j, por: 'rampa' });
  if (enLaCopa && enBoca(partida.mundo, j.bola)) {
    j.quedaTrabada = SEGUNDOS_TRABADA;
    partida.avisar({ a: 'trabada', j });
  }
}

/** Lo que el poder les hace a la cancha y a los demás. También se llama para los que llegan por la red */
export function aplicarPoder(partida: Partida, j: Jugador, id: IdPoder, op: OpPoder = {}) {
  const enLaCancha = EN_LA_CANCHA[id];
  if (enLaCancha) {
    enLaCancha(partida, j, op);
    // cambió por dónde se puede pasar: los tiros que tenían pensados los bots ya no sirven
    partida.jugadores.filter(q => q.fase === 'apunta').forEach(olvidarPlan);
  } else if (EN_UNO_MISMO.includes(id)) {
    j.proximoTiro[id as Efecto] = true;
  } else if (id === 'unlova') {
    j.quedaUnlovaball = SEGUNDOS_UNLOVABALL;
  } else if (id === 'gas') {
    for (const q of partida.rivales(j)) {
      q.quedaGas = SEGUNDOS_GAS;
      q.proximoGas = 0.8 + Math.random() * 1.5;
    }
  } else if (!SOLO_AL_USARLO.includes(id)) {
    partida.rivales(j).forEach(q => complicarElTiro(partida, q, id as Efecto));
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

type EnLaCancha = (partida: Partida, j: Jugador, op: OpPoder) => void;
const EN_LA_CANCHA: Partial<Record<IdPoder, EnLaCancha>> = {
  bumper: ponerEnElPiso('bumper'),
  negro: ponerEnElPiso('negro'),
  tornado: ({ mundo, entorno }, j, { p }) => {
    entorno.tornados.push({
      p: apoyado(mundo, p!),
      t0: entorno.t,
      fin: entorno.t + SEGUNDOS_TORNADO,
      de: j.i
    });
  },
  wind: ({ entorno, jugadores: jug }, j, { p, dir }) => {
    entorno.rafagas.push({
      dx: Math.cos(dir!),
      dz: -Math.sin(dir!),
      fuerza: FUERZA_WIND,
      fin: entorno.t + SEGUNDOS_WIND,
      de: j.i,
      ...(p ? { x: p.x, z: p.z } : {})
    });
    for (const q of jug) {
      q.revisarViento = 0;
      q.vecesQueLaLlevo = 0;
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
  return ({ mundo, entorno }, j, { p, id }) => {
    entorno.puestos.push({ id: id!, tipo, p: apoyado(mundo, p!), golpes: 0, de: j.i });
  };
}
/** A la altura del piso, si ahí hay piso */
function apoyado(mundo: Mundo, { x, y, z }: V3): V3 {
  const piso = alturaEn(mundo, x, z);
  return { x, y: Number.isNaN(piso) ? y : piso, z };
}
