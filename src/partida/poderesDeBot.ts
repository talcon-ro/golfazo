/* Qué poder usa un bot, y cómo */

import { entre, mezclar, uno } from '../comun/azar';
import { TAU } from '../comun/numeros';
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
export function usarPoderBot(partida: Partida, jugador: Jugador): boolean {
  for (const cual of mezclar([...jugador.poderes.keys()])) {
    const id = jugador.poderes[cual];
    if (motivoNoUsar(partida, jugador, id)) {
      continue;
    }

    const como = COMO_LO_USA[id];
    const datos = como ? como(partida, jugador, id) : {};
    if (datos) {
      return usarPoder(partida, jugador, cual, datos);
    }
  }

  return false;
}

/** Dónde o contra quién lo usa. null: ahora no le conviene. Los que no están acá se usan apenas se puede */
type Como = (partida: Partida, jugador: Jugador, id: IdPoder) => OpPoder | null;
const COMO_LO_USA: Partial<Record<IdPoder, Como>> = {
  magnet: (partida, jugador) => (distanciaAlHoyo(partida, jugador) > 16 ? null : {}),
  ghost: soloDeLejos,
  chip: soloDeLejos,
  rewind: (partida, jugador) => {
    const { p } = jugador.historia[jugador.historia.length - 1];
    const deVuelta = distNav(partida.mundo.nav, p.x, p.z);
    return deVuelta - distanciaAlHoyo(partida, jugador) > 4 ? null : {};
  },
  unlova: (partida, jugador) => {
    const cerca = ({ bola: { p } }: Jugador) =>
      Math.hypot(p.x - jugador.bola.p.x, p.z - jugador.bola.p.z) < 7;
    return !partida.rivales(jugador).some(cerca) && Math.random() < 0.8 ? null : {};
  },
  steal: (partida, jugador) => ({
    otro: uno(partida.jugadores.filter(otro => otro !== jugador && otro.poderes.length))
  }),
  swap: (partida, jugador) => {
    const lejania = (otro: Jugador) => distanciaAlHoyo(partida, otro);
    const [mejor] = canjeables(partida, jugador).sort((a, b) => lejania(a) - lejania(b));
    return lejania(jugador) - lejania(mejor) < 5 ? null : { otro: mejor };
  },
  teleport: elegirDondeAparecer,
  wind: soplarAUnRival,
  bumper: ponerCercaDeUnRival,
  negro: ponerCercaDeUnRival,
  tornado: ponerCercaDeUnRival
};

function soloDeLejos(partida: Partida, jugador: Jugador): OpPoder | null {
  return distanciaAlHoyo(partida, jugador) < 9 ? null : {};
}

/** Entre muchos lugares al azar, el más cercano al hoyo, si le ahorra bastante camino */
function elegirDondeAparecer(partida: Partida, jugador: Jugador, id: IdPoder): OpPoder | null {
  const { mundo } = partida;
  const { p: desde } = jugador.bola;
  let mejor: V3 | null = null;
  let menor = distanciaAlHoyo(partida, jugador) - 5;
  for (let intento = 0; intento < 60; intento++) {
    const angulo = Math.random() * TAU;
    // con la raíz, los lugares quedan repartidos parejo por todo el círculo y no amontonados en el medio
    const lejos = ALCANCE_TELEPORT * Math.sqrt(Math.random());
    const x = desde.x + Math.cos(angulo) * lejos;
    const z = desde.z + Math.sin(angulo) * lejos;
    if (Number.isNaN(suelo(mundo, x, z))) {
      continue;
    }

    const falta = distNav(mundo.nav, x, z);
    if (falta < menor && !motivoNoLugar(partida, jugador, id, x, z)) {
      menor = falta;
      mejor = { x, y: 0, z };
    }
  }

  return mejor && { p: mejor };
}

/** Para alejarlo del hoyo, más o menos */
function soplarAUnRival(partida: Partida, jugador: Jugador): OpPoder | null {
  const rivales = partida.rivales(jugador);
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
function ponerCercaDeUnRival(partida: Partida, jugador: Jugador, id: IdPoder): OpPoder | null {
  const rivales = partida.rivales(jugador);
  const { p: centro } = (rivales.length ? uno(rivales) : jugador).bola;
  const { x0, x1, z0, z1 } = partida.mundo.caja;
  for (let intento = 0; intento < 14; intento++) {
    const esCerca = intento < 9;
    const x = esCerca ? centro.x + entre(-4.5, 4.5) : entre(x0, x1);
    const z = esCerca ? centro.z + entre(-4.5, 4.5) : entre(z0, z1);
    if (!motivoNoLugar(partida, jugador, id, x, z) && !estorbaMucho(partida, id, x, z)) {
      return { p: { x, y: 0, z } };
    }
  }

  return null;
}
