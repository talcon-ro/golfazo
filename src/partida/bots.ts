/* Los bots: cuándo tiran y con qué pulso. Cómo eligen el tiro está en bots/planear.ts, y los poderes en poderesDeBot.ts */

import { ERROR, normal, type Plan } from '../bots/planear';
import { uno } from '../comun/azar';
import type { V3 } from '../comun/tipos';
import { MEDIDAS } from '../configuracion/medidas';
import { copiaBola } from '../fisica/bola';
import { copiaEntorno } from '../fisica/entorno';
import { tresMiras } from './mira';
import type { Partida } from './partida';
import { usarPoderBot } from './poderesDeBot';
import type { Jugador } from './tipos';

/** Un paso de un bot al que le toca: primero ve si usa un poder, después pide un tiro y espera el momento de hacerlo */
export function pensarBot(partida: Partida, jugador: Jugador, dt: number) {
  const { bot } = jugador;
  if (hayQueEsperar(partida, jugador)) {
    return;
  }

  bot.pausa -= dt;
  if (bot.pausa > 0) {
    return;
  }

  if (!bot.pide) {
    if (jugador.poderes.length && Math.random() < 0.55 && usarPoderBot(partida, jugador)) {
      bot.pausa = 1;
    } else {
      pedirTiro(partida, jugador);
    }
  } else if (!bot.plan) {
    // tarda demasiado: se vuelve a pedir
    if (partida.entorno.t > bot.t + 6) {
      bot.pide = false;
    }
  } else if (esElMomento(partida, jugador, dt)) {
    tirarBot(partida, jugador, bot.plan);
  }
}

/** Con una XL en la boca del hoyo no se entra: conviene esperar a que se achique y caiga. Una que quedó quieta al lado
    no se va sola, así que a esa no se la espera */
const hayQueEsperar = ({ entorno, mundo }: Partida, { bola }: Jugador) =>
  entorno.tapones.some(
    ({ de, p }) =>
      de !== bola.de && mundo.hoyos.some(copa => Math.hypot(copa.x - p.x, copa.z - p.z) < MEDIDAS.RADIO_HOYO)
  );

/** El plan se calcula aparte, para que el juego no se trabe. Cuando llega, solo sirve si nada cambió mientras tanto */
function pedirTiro(partida: Partida, jugador: Jugador) {
  const { bot, golpes, pulso } = jugador;
  bot.pide = true;
  bot.t = partida.entorno.t + 1;
  const { hoyosArmados: hoyoDeAhora } = partida;
  const desde = { ...jugador.bola.p };
  const entorno = copiaEntorno(partida.entorno);
  entorno.t = bot.t;
  void partida
    .pedirPlan({
      cancha: partida.config.canchas[partida.iCancha],
      hoyo: partida.iHoyo,
      bola: copiaBola(jugador.bola),
      mods: partida.mods(jugador),
      entorno,
      error: { angulo: ERROR.angulo * pulso, fuerza: ERROR.fuerza * pulso },
      visto: lugaresVistos(jugador)
    })
    .then(plan => {
      const sigueIgual = hoyoDeAhora === partida.hoyosArmados && jugador.golpes === golpes && bot.pide;
      if (sigueIgual && Math.hypot(desde.x - jugador.bola.p.x, desde.z - jugador.bola.p.z) < 0.05) {
        bot.plan = plan;
      }
    });
}
/** De dónde salieron sus últimos tiros, sin repetir los que salieron del mismo lugar */
const lugaresVistos = (jugador: Jugador): V3[] =>
  jugador.historia
    .map(({ p }) => p)
    .filter((p, i, l) => !i || Math.hypot(p.x - l[i - 1].x, p.z - l[i - 1].z) > 0.05)
    .slice(-20);

/** El plan es para un instante: si ya pasó, espera a que lo que se mueve vuelva a esa posición */
function esElMomento({ entorno: { t }, mundo: { ciclo } }: Partida, { bot }: Jugador, dt: number): boolean {
  if (t > bot.t + dt) {
    if (!ciclo) {
      bot.t = t;
    } else {
      while (bot.t < t) {
        bot.t += ciclo;
      }
    }
  }

  return t >= bot.t - dt / 2;
}

/** Tira con error, como una persona. Los poderes que complican la puntería también lo complican a él */
function tirarBot(partida: Partida, jugador: Jugador, plan: Plan) {
  const { pulso, proximoTiro: efectos } = jugador;
  const aCiegas = efectos.guess ? 2.4 : 1;
  const k =
    pulso * (efectos.steady ? 0.35 : 1) * (efectos.twisted ? 4 : 1) * aCiegas * (efectos.reversi ? 1.5 : 1);
  const desvio = normal() * ERROR.angulo * k;
  const deTres = efectos.toomany ? uno(tresMiras(partida.entorno.t)) : 0;
  const errorDeFuerza = normal() * ERROR.fuerza * pulso * aCiegas;
  partida.disparar(
    jugador,
    plan.angulo + desvio + deTres,
    plan.fuerza * (1 + Math.max(-0.3, Math.min(0.3, errorDeFuerza)))
  );
}
