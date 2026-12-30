/* Los bots: cuándo tiran y qué poder usan. Cómo eligen el tiro está en bots/planear.ts */

import { ERROR, normal } from '../bots/planear';
import type { V3 } from '../comun/tipos';
import { RANGO_TELE } from '../configuracion/reglas';
import { copiaBola } from '../fisica/bola';
import { copiaEntorno } from '../fisica/entorno';
import { distNav } from '../mundo/navegar';
import { suelo } from '../mundo/suelo';
import { distanciaAlHoyo, estorbaMucho, motivoNoLugar } from './lugares';
import { tresMiras } from './mira';
import type { Partida } from './partida';
import { canjeables, motivoNoUsar, usarPoder } from './poderes';
import type { Jugador } from './tipos';

/* ---- bots ---- */
export function pensarBot(partida: Partida, j: Jugador, dt: number) {
  const b = j.bot;
  b.pausa -= dt;
  if (b.pausa > 0) {
    return;
  }

  if (!b.pide) {
    if (j.poderes.length && Math.random() < 0.55 && usarPoderBot(partida, j)) {
      b.pausa = 1;
      return;
    }

    b.pide = true;
    b.t = partida.en.t + 1;
    const gen = partida.gen;
    const g = j.golpes;
    const pos = { ...j.bola.p };
    const bola = copiaBola(j.bola);
    const en = copiaEntorno(partida.en);
    en.t = b.t;
    partida
      .pedirPlan({
        cancha: partida.cfg.canchas[partida.iC],
        hoyo: partida.iH,
        bola,
        mods: partida.mods(j),
        entorno: en,
        error: { ang: ERROR.ang * j.mano, fuerza: ERROR.fuerza * j.mano },
        visto: j.hist
          .map(q => q.p)
          .filter((q, i, l) => !i || Math.hypot(q.x - l[i - 1].x, q.z - l[i - 1].z) > 0.05)
          .slice(-20)
      })
      .then(p => {
        if (
          gen === partida.gen &&
          j.golpes === g &&
          b.pide &&
          Math.hypot(pos.x - j.bola.p.x, pos.z - j.bola.p.z) < 0.05
        ) {
          b.plan = p;
        }
      });
    return;
  }

  if (!b.plan) {
    if (partida.en.t > b.t + 6) {
      b.pide = false;
    }

    return;
  }

  const c = partida.m.ciclo;
  if (partida.en.t > b.t + dt) {
    if (!c) {
      b.t = partida.en.t;
    } else {
      while (b.t < partida.en.t) {
        b.t += c;
      }
    }
  } // espera que lo que se mueve vuelva a esa posición

  if (partida.en.t < b.t - dt / 2) {
    return;
  }

  const p = b.plan;
  const e = j.prox;
  const k =
    j.mano * (e.steady ? 0.35 : 1) * (e.twisted ? 4 : 1) * (e.guess ? 2.4 : 1) * (e.reversi ? 1.5 : 1);
  const ang =
    p.ang + normal() * ERROR.ang * k + (e.toomany ? tresMiras(partida.en.t)[(Math.random() * 3) | 0] : 0);
  partida.disparar(
    j,
    ang,
    p.fuerza * (1 + Math.max(-0.3, Math.min(0.3, normal() * ERROR.fuerza * j.mano * (e.guess ? 2.4 : 1))))
  );
}
export function usarPoderBot(partida: Partida, j: Jugador): boolean {
  const m = partida.m;
  const nav = m.nav;
  const b = j.bola.p;
  const d = distNav(nav, b.x, b.z);
  const riv = partida.rivales(j);
  const azar = () => {
    const c = m.caja;
    return { x: c.x0 + Math.random() * (c.x1 - c.x0), y: 0, z: c.z0 + Math.random() * (c.z1 - c.z0) };
  };

  const uno = <T>(l: T[]) => l[(Math.random() * l.length) | 0];
  for (const k of j.poderes.map((_, i) => i).sort(() => Math.random() - 0.5)) {
    const id = j.poderes[k];
    if (motivoNoUsar(partida, j, id)) {
      continue;
    }

    switch (id) {
      case 'magnet':
        if (d > 16) {
          continue;
        }

        break;
      case 'ghost':
      case 'chip':
        if (d < 9) {
          continue;
        }

        break;
      case 'rewind': {
        const h = j.hist[j.hist.length - 1].p;
        if (distNav(nav, h.x, h.z) - d > 4) {
          continue;
        }

        break;
      }
      case 'unlova':
        if (!riv.some(q => Math.hypot(q.bola.p.x - b.x, q.bola.p.z - b.z) < 7) && Math.random() < 0.8) {
          continue;
        }

        break;
      case 'steal':
        return usarPoder(partida, j, k, { otro: uno(partida.jug.filter(q => q !== j && q.poderes.length)) });
      case 'swap': {
        const q = canjeables(partida, j).sort(
          (a, b) => distanciaAlHoyo(partida, a) - distanciaAlHoyo(partida, b)
        )[0];
        if (d - distanciaAlHoyo(partida, q) < 5) {
          continue;
        }

        return usarPoder(partida, j, k, { otro: q });
      }
      case 'teleport': {
        let mejor: V3 | null = null;
        let dm = d - 5;
        for (let n = 0; n < 60; n++) {
          const a = Math.random() * 6.283;
          const r = RANGO_TELE * Math.sqrt(Math.random());
          const p = { x: b.x + Math.cos(a) * r, y: 0, z: b.z + Math.sin(a) * r };
          if (suelo(m, p.x, p.z) !== suelo(m, p.x, p.z)) {
            continue;
          }

          const q = distNav(nav, p.x, p.z);
          if (q < dm && !motivoNoLugar(partida, j, id, p.x, p.z)) {
            dm = q;
            mejor = p;
          }
        }

        if (!mejor) {
          continue;
        }

        return usarPoder(partida, j, k, { p: mejor });
      }
      case 'wind': {
        if (!riv.length) {
          continue;
        }

        const q = uno(riv).bola.p;
        const h = m.hoyos[0];
        const a = Math.atan2(-(q.z - h.z), q.x - h.x) + (Math.random() - 0.5) * 1.6;
        const l = 1.5 + Math.random() * 3;
        return usarPoder(partida, j, k, {
          dir: a,
          p: { x: q.x - Math.cos(a) * l, y: q.y, z: q.z + Math.sin(a) * l }
        });
      }
      case 'bumper':
      case 'negro':
      case 'tornado': {
        const q = riv.length ? uno(riv).bola.p : b;
        for (let n = 0; n < 14; n++) {
          const p =
            n < 9 ? { x: q.x + (Math.random() - 0.5) * 9, y: 0, z: q.z + (Math.random() - 0.5) * 9 } : azar();
          if (motivoNoLugar(partida, j, id, p.x, p.z) || estorbaMucho(partida, id, p.x, p.z)) {
            continue;
          }

          return usarPoder(partida, j, k, { p });
        }

        continue;
      }
    }

    return usarPoder(partida, j, k);
  }

  return false;
}
