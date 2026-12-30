/* Usar un poder: cuándo se puede y qué hace */

import { M } from '../configuracion/medidas';
import { PODERES, type IdPoder } from '../configuracion/poderes';
import { F_VIENTO, T_GAS, T_REPELE, T_TORNADO, T_TRABA, T_VIENTO } from '../configuracion/reglas';
import { empujar, nuevaBola } from '../fisica/bola';
import type { Puesto } from '../fisica/entorno';
import { enBoca } from '../fisica/hoyo';
import { enRampa } from '../fisica/lugares';
import { suelo } from '../mundo/suelo';
import { alturaEn, copaEn, motivoNoLugar } from './lugares';
import { ajustarTamano, lugarDe, mudar, olvidarPlan } from './movimiento';
import type { Partida } from './partida';
import type { Efecto, Jugador, Lugar, OpPoder } from './tipos';

/** Con quién se puede cambiar de lugar: rivales con la pelota quieta y ya en juego */
export function canjeables(partida: Partida, j: Jugador) {
  return partida.jug.filter(q => q !== j && q.fase === 'apunta' && q.salio);
}
export function motivoNoUsar(partida: Partida, j: Jugador, id: IdPoder): string {
  const P = PODERES[id];
  const fuera = partida.esperando(j);
  if (fuera && (P.clase === 'personal' || id === 'swap')) {
    return 'Ya terminaste este hoyo: guardalo para el próximo.';
  }

  if (!fuera && !partida.puede(j)) {
    return partida.cfg.turnos
      ? 'Se usa en tu turno, antes de tirar, o cuando ya embocaste.'
      : 'Se usa con la pelota quieta, o cuando ya embocaste.';
  }

  if (id === 'rewind') {
    return j.hist.length ? '' : 'Todavía no hiciste ningún tiro en este hoyo.';
  }

  if (id === 'steal') {
    return partida.jug.some(q => q !== j && q.poderes.length) ? '' : 'Ningún rival tiene poderes ahora.';
  }

  if (id === 'swap') {
    return canjeables(partida, j).length ? '' : 'Ningún rival tiene la pelota quieta en la cancha.';
  }

  if (id === 'walls') {
    return partida.en.moco ? 'Las paredes ya están pegajosas.' : '';
  }

  if (id === 'ice') {
    return partida.en.hielo ? 'El piso ya está congelado.' : '';
  }

  if (id === 'unlova') {
    if (j.repele > 0) {
      return 'Ya está activo.';
    }

    if (partida.jug.length > 1) {
      return '';
    }

    return 'No hay rivales.';
  }

  if (P.clase === 'personal' && !P.pide) {
    return j.prox[id as Efecto] ? 'Ya está activo.' : '';
  }

  if (P.clase === 'grupal') {
    return partida.rivales(j).length ? '' : 'No quedan rivales jugando este hoyo.';
  }

  return '';
}
export function usarPoder(partida: Partida, j: Jugador, k: number, op: OpPoder = {}): boolean {
  const id = j.poderes[k];
  if (!id || motivoNoUsar(partida, j, id)) {
    return false;
  }

  const P = PODERES[id];
  if (P.pide === 'punto' && (!op.p || motivoNoLugar(partida, j, id, op.p.x, op.p.z))) {
    return false;
  }

  if (P.pide === 'viento' && (op.dir === undefined || !op.p)) {
    return false;
  }

  if (
    P.pide === 'rival' &&
    !(op.otro && (id === 'swap' ? canjeables(partida, j).includes(op.otro) : op.otro.poderes.length))
  ) {
    return false;
  }

  j.poderes.splice(k, 1);
  let robado: IdPoder | undefined;
  let canje: Lugar | undefined;
  const de = { ...j.bola.p };
  if (id === 'steal') {
    const l = op.otro!.poderes;
    robado = l.splice((Math.random() * l.length) | 0, 1)[0];
    j.poderes.push(robado);
  }

  if (id === 'swap') {
    const q = op.otro!;
    const b = lugarDe(q);
    canje = lugarDe(j);
    mudar(partida, j, b);
    mudar(partida, q, canje);
  }

  const pid = op.id ?? j.i * 1000 + ++partida.nPuesto;
  aplicarPoder(partida, j, id, { ...op, id: pid });
  if (id === 'rewind') {
    const h = j.hist.pop()!;
    j.bola = nuevaBola({ x: h.p.x, y: h.p.y - M.RB, z: h.p.z }, j.i);
    j.bola.portal = h.portal;
    j.golpes = Math.max(0, j.golpes - 1);
    j.salio = j.golpes > 0;
    ajustarTamano(partida, j);
  }

  const copa = id === 'teleport' && copaEn(partida, op.p!.x, op.p!.z);
  if (id === 'teleport') {
    const q = copa || op.p!;
    const y = copa ? copa.y : suelo(partida.m, q.x, q.z);
    const r = j.bola.r;
    j.bola = nuevaBola({ x: q.x, y, z: q.z }, j.i);
    j.bola.r = r;
    j.bola.p.y = !copa ? y + r : r > M.RH ? y + Math.sqrt(r * r - M.RH * M.RH) : y - r;
    j.salio = true;
  } // en el hoyo aparece ya adentro: un aspa que pase por encima no se la lleva

  olvidarPlan(j);
  partida.avisar({ a: 'poder', j, id, otro: op.otro, robado, p: op.p, dir: op.dir, de, pid, canje });
  if (copa || (id === 'teleport' && enRampa(partida.m, j.bola.p))) {
    j.previa = { p: { ...j.bola.p, y: j.bola.p.y - j.bola.r + M.RB }, portal: -1 };
    j.corrida = 0;
    j.fase = 'rueda';
    j.empujado = true;
    empujar(j.bola, 0, 0, 0);
    partida.avisar({ a: 'empuje', j, por: 'rampa' });
    if (copa && enBoca(partida.m, j.bola)) {
      j.traba = T_TRABA;
      partida.avisar({ a: 'trabada', j });
    }
  } // sobre una rampa no se queda quieta, y en el hoyo cae y cuenta (si está XL, queda trabada en la boca)

  return true;
}
/** Efecto sobre el estado compartido (también para poderes que llegan por la red) */
export function aplicarPoder(partida: Partida, j: Jugador, id: IdPoder, op: OpPoder = {}) {
  const en = partida.en;
  const t = en.t;
  const p = op.p && { x: op.p.x, y: alturaEn(partida.m, op.p.x, op.p.z), z: op.p.z };
  if (p && p.y !== p.y) {
    p.y = op.p!.y;
  }

  switch (id) {
    case 'rewind':
    case 'teleport':
    case 'steal':
    case 'swap':
      return;
    case 'ghost':
    case 'magnet':
    case 'steady':
    case 'chip':
      j.prox[id] = true;
      return;
    case 'unlova':
      j.repele = T_REPELE;
      return;
    case 'bumper':
    case 'negro':
      en.puestos.push({ id: op.id!, tipo: id, p: p!, golpes: 0, de: j.i } as Puesto);
      break;
    case 'tornado':
      en.tornados.push({ p: p!, t0: t, fin: t + T_TORNADO, de: j.i });
      break;
    case 'wind':
      en.rafagas.push({
        dx: Math.cos(op.dir!),
        dz: -Math.sin(op.dir!),
        fuerza: F_VIENTO,
        fin: t + T_VIENTO,
        de: j.i,
        ...(op.p ? { x: op.p.x, z: op.p.z } : {})
      });
      for (const q of partida.jug) {
        q.aire = q.soplos = 0;
      }

      break;
    case 'walls':
      en.moco = true;
      break;
    case 'ice':
      en.hielo = true;
      break;
    case 'gas':
      for (const q of partida.rivales(j)) {
        q.gas = T_GAS;
        q.tGas = 0.8 + Math.random() * 1.5;
      }

      return;
    default:
      for (const q of partida.rivales(j)) {
        q.prox[id] = true;
        if (id === 'super') {
          q.prox.fun = false;
        }

        if (id === 'fun') {
          q.prox.super = false;
        }

        if (q.fase === 'apunta') {
          ajustarTamano(partida, q);
        }

        olvidarPlan(q);
      }

      return;
  }

  for (const q of partida.jug) {
    if (q.fase === 'apunta') {
      olvidarPlan(q);
    }
  }
}
