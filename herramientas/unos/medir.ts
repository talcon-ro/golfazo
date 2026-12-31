/* Mide qué tan difícil es un hoyo con partidas de bots, sin poderes y con el pulso de una persona */

import { ERROR, normal, planear } from '../../src/bots/planear';
import { nuevaBola } from '../../src/fisica/bola';
import { nuevoEntorno } from '../../src/fisica/entorno';
import { simular } from '../../src/fisica/simular';
import type { Bola } from '../../src/fisica/tipos';
import { copaCerca } from '../../src/mundo/suelo';
import type { Mundo } from '../../src/mundo/tipos';
import { enUno } from './buscar';

/** El pulso de una persona: a lo que se mueve también le erra, un cuarto de segundo */
const PULSO = { ...ERROR, t: 0.25 };
/** Golpes después de los que el bot abandona, y salidas que se prueban por partida */
const MAS_GOLPES = 18;
const SALIDAS = 30;

/** Lo que dieron las partidas. Todo por partida, menos `peor` */
export interface Medida {
  /** Golpes */
  media: number;
  /** Caídas */
  cae: number;
  /** Los golpes de la peor partida */
  peor: number;
  /** Qué parte de los bots terminó el hoyo */
  listos: number;
  /** Qué parte de las salidas fue hoyo en uno */
  unos: number;
}

export function medirConBots(mundo: Mundo, partidas = 16): Medida {
  const jugadas = Array.from({ length: partidas }, () => jugar(mundo));
  const sumar = (cual: (jugada: (typeof jugadas)[number]) => number) =>
    jugadas.reduce((suma, jugada) => suma + cual(jugada), 0);
  return {
    media: sumar(jugada => jugada.golpes) / partidas,
    cae: sumar(jugada => jugada.caidas) / partidas,
    peor: Math.max(...jugadas.map(jugada => jugada.golpes)),
    listos: sumar(jugada => Number(jugada.termino)) / partidas,
    unos: sumar(jugada => jugada.unos) / (partidas * SALIDAS)
  };
}

/** Un bot solo, de la salida al hoyo */
function jugar(mundo: Mundo) {
  const visto: { x: number; y: number; z: number }[] = [];
  let bola = nuevaBola(mundo.salida);
  let [golpes, caidas, unos] = [0, 0, 0];
  let termino = false;
  while (golpes < MAS_GOLPES && !termino) {
    const entorno = nuevoEntorno(Math.random() * 30);
    const plan = planear(mundo, bola, {}, entorno, PULSO, visto);
    const tirar = () => tirarConPulso(mundo, bola, plan, entorno.t);
    if (golpes === 0) {
      unos = Array.from({ length: SALIDAS }, tirar).filter(tiro => enUno(mundo, tiro)).length;
    }

    const { fin, b } = tirar();
    visto.push({ ...bola.p });
    golpes++;
    if (fin === 'hoyo') {
      termino = true;
      golpes += copaCerca(mundo, b.p).suma;
    } else if (fin === 'caida') {
      caidas++;
    } else {
      bola = b;
    }
  }

  return { golpes, caidas, unos, termino };
}
/** El tiro que pensó, con el error que tendría una mano */
function tirarConPulso(mundo: Mundo, bola: Bola, plan: { angulo: number; fuerza: number }, reloj: number) {
  const angulo = plan.angulo + normal() * ERROR.angulo;
  const fuerza = Math.min(1, Math.max(0.04, plan.fuerza * (1 + normal() * ERROR.fuerza)));
  const entorno = nuevoEntorno(Math.max(0, reloj + normal() * PULSO.t));
  return simular(mundo, bola, Math.cos(angulo), -Math.sin(angulo), fuerza, {}, entorno);
}
