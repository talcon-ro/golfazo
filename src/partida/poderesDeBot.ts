/* Qué poder usa un bot, y cómo */

import { entre, mezclar, uno } from '../comun/azar';
import type { V3 } from '../comun/tipos';
import type { IdPoder } from '../configuracion/poderes';
import { ALCANCE_TELEPORT } from '../configuracion/reglas';
import { distNav } from '../mundo/navegar';
import { suelo } from '../mundo/suelo';
import { distanciaAlHoyo, estorbaMucho, motivoNoLugar } from './lugares';
import type { Partida } from './partida';
import { canjeables, motivoNoUsar, usarPoder } from './poderes';
import type { Jugador, OpPoder } from './tipos';

/** Prueba sus poderes en cualquier orden y usa el primero que le convenga. Devuelve si usó alguno */
export function usarPoderBot(partida: Partida, j: Jugador): boolean {
  for (const k of mezclar(j.poderes.map((_, i) => i))) {
    const id = j.poderes[k];
    if (motivoNoUsar(partida, j, id)) {
      continue;
    }

    const como = COMO_LO_USA[id];
    const datos = como ? como(partida, j, id) : {};
    if (datos) {
      return usarPoder(partida, j, k, datos);
    }
  }

  return false;
}

/** Dónde o contra quién lo usa. null: ahora no le conviene. Los que no están acá se usan apenas se puede */
type Como = (partida: Partida, j: Jugador, id: IdPoder) => OpPoder | null;
const COMO_LO_USA: Partial<Record<IdPoder, Como>> = {
  magnet: (partida, j) => (distanciaAlHoyo(partida, j) > 16 ? null : {}),
  ghost: soloDeLejos,
  chip: soloDeLejos,
  rewind: (partida, j) => {
    const { p } = j.historia[j.historia.length - 1];
    const deVuelta = distNav(partida.mundo.nav, p.x, p.z);
    return deVuelta - distanciaAlHoyo(partida, j) > 4 ? null : {};
  },
  unlova: (partida, j) => {
    const cerca = ({ bola: { p } }: Jugador) => Math.hypot(p.x - j.bola.p.x, p.z - j.bola.p.z) < 7;
    return !partida.rivales(j).some(cerca) && Math.random() < 0.8 ? null : {};
  },
  steal: (partida, j) => ({ otro: uno(partida.jugadores.filter(q => q !== j && q.poderes.length)) }),
  swap: (partida, j) => {
    const lejania = (q: Jugador) => distanciaAlHoyo(partida, q);
    const [mejor] = canjeables(partida, j).sort((a, b) => lejania(a) - lejania(b));
    return lejania(j) - lejania(mejor) < 5 ? null : { otro: mejor };
  },
  teleport: elegirDondeAparecer,
  wind: soplarAUnRival,
  bumper: ponerCercaDeUnRival,
  negro: ponerCercaDeUnRival,
  tornado: ponerCercaDeUnRival
};

function soloDeLejos(partida: Partida, j: Jugador): OpPoder | null {
  return distanciaAlHoyo(partida, j) < 9 ? null : {};
}

/** Entre muchos lugares al azar, el más cercano al hoyo, si le ahorra bastante camino */
function elegirDondeAparecer(partida: Partida, j: Jugador, id: IdPoder): OpPoder | null {
  const { mundo } = partida;
  const { p: desde } = j.bola;
  let mejor: V3 | null = null;
  let menor = distanciaAlHoyo(partida, j) - 5;
  for (let n = 0; n < 60; n++) {
    const a = Math.random() * 6.283;
    const r = ALCANCE_TELEPORT * Math.sqrt(Math.random());
    const p = { x: desde.x + Math.cos(a) * r, y: 0, z: desde.z + Math.sin(a) * r };
    if (Number.isNaN(suelo(mundo, p.x, p.z))) {
      continue;
    }

    const d = distNav(mundo.nav, p.x, p.z);
    if (d < menor && !motivoNoLugar(partida, j, id, p.x, p.z)) {
      menor = d;
      mejor = p;
    }
  }

  return mejor && { p: mejor };
}

/** Para alejarlo del hoyo, más o menos */
function soplarAUnRival(partida: Partida, j: Jugador): OpPoder | null {
  const rivales = partida.rivales(j);
  if (!rivales.length) {
    return null;
  }

  const { p } = uno(rivales).bola;
  const [copa] = partida.mundo.hoyos;
  const dir = Math.atan2(-(p.z - copa.z), p.x - copa.x) + (Math.random() - 0.5) * 1.6;
  const atras = 1.5 + Math.random() * 3;
  return { dir, p: { x: p.x - Math.cos(dir) * atras, y: p.y, z: p.z + Math.sin(dir) * atras } };
}

/** Cerca de un rival, o en cualquier lado si ahí no hay lugar */
function ponerCercaDeUnRival(partida: Partida, j: Jugador, id: IdPoder): OpPoder | null {
  const rivales = partida.rivales(j);
  const { p: centro } = (rivales.length ? uno(rivales) : j).bola;
  const { x0, x1, z0, z1 } = partida.mundo.caja;
  for (let n = 0; n < 14; n++) {
    const p =
      n < 9
        ? { x: centro.x + (Math.random() - 0.5) * 9, y: 0, z: centro.z + (Math.random() - 0.5) * 9 }
        : { x: entre(x0, x1), y: 0, z: entre(z0, z1) };
    if (!motivoNoLugar(partida, j, id, p.x, p.z) && !estorbaMucho(partida, id, p.x, p.z)) {
      return { p };
    }
  }

  return null;
}
