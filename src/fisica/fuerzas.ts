/* Lo que empuja sin tocar: viento, ventiladores, agujeros negros, imán y rechazo */

import { FISICA } from '../configuracion/fisica';
import { MEDIDAS } from '../configuracion/medidas';
import type { Mundo } from '../mundo/tipos';
import { haciaElEnemigo } from './defensas';
import { enChorro, type Entorno } from './entorno';
import { frio } from './suelo';
import type { Bola } from './tipos';

/** Fuerza del aire y los poderes sobre la pelota en este paso. La calcula fuerzas() */
export const empuje = { x: 0, z: 0 };
const alcance = (distancia: number, dy: number, radio: number, alto: number) =>
  distancia < radio && distancia > 0.01 && Math.abs(dy) < alto;
/** Una pelota chica vuela más con el viento; una XL, menos */
function liviandad(bola: Bola): number {
  if (bola.r < 0.15) {
    return 1.7;
  }

  return bola.r > 0.3 ? 0.6 : 1;
}
/** Suma en `empuje` lo que hacen los ventiladores, el viento, los agujeros negros, el rechazo y el imán */
export function fuerzas(mundo: Mundo, bola: Bola, entorno: Entorno) {
  empuje.x = empuje.z = 0;
  soplanVentiladores(mundo, bola);
  if (entorno.rafagas.length) {
    soplaWind(mundo, bola, entorno);
  }

  tiranAgujerosNegros(bola, entorno);
  rechazan(bola, entorno);
  if (bola.mods.magnet) {
    atraeElHoyo(mundo, bola);
  }

  // si no se queda quieta nunca, el aire se va apagando
  if (bola.t > FISICA.SEGUNDOS_HASTA_FRENAR) {
    const queda = Math.max(0, 1 - (bola.t - FISICA.SEGUNDOS_HASTA_FRENAR) * 0.5);
    empuje.x *= queda;
    empuje.z *= queda;
  }

  const lleva = entorno.defensas && haciaElEnemigo(bola, entorno.defensas);
  if (lleva) {
    empuje.x += lleva.x;
    empuje.z += lleva.z;
  }
}
function soplanVentiladores(mundo: Mundo, bola: Bola) {
  const p = bola.p;
  const liviana = liviandad(bola);
  for (const ventilador of mundo.ventiladores) {
    const dx = p.x - ventilador.x;
    const dz = p.z - ventilador.z;
    const aLoLargo = dx * ventilador.dx + dz * ventilador.dz;
    const enElChorro =
      aLoLargo > 0 &&
      aLoLargo < ventilador.largo &&
      Math.abs(dx * ventilador.dz - dz * ventilador.dx) < ventilador.ancho / 2;
    if (enElChorro && p.y > ventilador.y - 0.5 && p.y < ventilador.y + MEDIDAS.ALTO_VIENTO) {
      const fuerza = ventilador.fuerza * FISICA.VIENTO * liviana * (1 - (0.45 * aLoLargo) / ventilador.largo);
      empuje.x += ventilador.dx * fuerza;
      empuje.z += ventilador.dz * fuerza;
    }
  }
}
/** Wind: a todas las pelotas que toca. En el piso las arrastra a una velocidad pareja hasta que algo las frena; a las que ya van más rápido les ahorra una parte del roce */
function soplaWind(mundo: Mundo, bola: Bola, entorno: Entorno) {
  const liviana = liviandad(bola);
  const rapidez = Math.hypot(bola.v.x, bola.v.z);
  for (const rafaga of entorno.rafagas) {
    if (entorno.t >= rafaga.fin || !rafaga.fuerza || !enChorro(rafaga, bola.p)) {
      continue;
    }

    const fuerza = Math.abs(rafaga.fuerza) * FISICA.VIENTO * liviana;
    const sentido = Math.sign(rafaga.fuerza);
    const dx = rafaga.dx * sentido;
    const dz = rafaga.dz * sentido;
    if (!bola.enPiso) {
      empuje.x += dx * fuerza;
      empuje.z += dz * fuerza;
      continue;
    }

    const velocidadDelAire = fuerza * FISICA.ARRASTRE_DE_WIND;
    const roce =
      (FISICA.ROCE + FISICA.ROCE_POR_VELOCIDAD * rapidez) *
      (frio(mundo, bola, entorno) ? FISICA.EN_HIELO.ROCE : 1);
    const tope =
      rapidez < velocidadDelAire
        ? roce + 3 * (velocidadDelAire - rapidez)
        : roce * (1 - 0.2 * Math.min(2, rapidez - velocidadDelAire));
    if (rapidez > 0.3) {
      const aFavor = (dx * bola.v.x + dz * bola.v.z) / rapidez;
      const corrige = Math.min(fuerza * aFavor, tope) - fuerza * aFavor;
      empuje.x += dx * fuerza + (bola.v.x / rapidez) * corrige;
      empuje.z += dz * fuerza + (bola.v.z / rapidez) * corrige;
      continue;
    }

    const arranque = Math.min(fuerza, tope);
    if (arranque > FISICA.ROCE * 1.05 || frio(mundo, bola, entorno)) {
      empuje.x += dx * arranque;
      empuje.z += dz * arranque;
    }
  }
}
function tiranAgujerosNegros(bola: Bola, entorno: Entorno) {
  for (const puesto of entorno.puestos) {
    if (puesto.tipo !== 'negro') {
      continue;
    }

    const dx = puesto.p.x - bola.p.x;
    const dz = puesto.p.z - bola.p.z;
    const distancia = Math.hypot(dx, dz);
    if (alcance(distancia, bola.p.y - puesto.p.y, FISICA.RADIO_AGUJERO_NEGRO, 1.5)) {
      const fuerza = 19 * (1 - distancia / FISICA.RADIO_AGUJERO_NEGRO) + 3;
      empuje.x += (dx / distancia) * fuerza;
      empuje.z += (dz / distancia) * fuerza;
    }
  }
}
/** Unlovaball: las pelotas de los rivales salen corridas */
function rechazan(bola: Bola, entorno: Entorno) {
  for (const rival of entorno.repelen) {
    if (rival.de === bola.de) {
      continue;
    }

    const dx = bola.p.x - rival.p.x;
    const dz = bola.p.z - rival.p.z;
    const distancia = Math.hypot(dx, dz);
    if (alcance(distancia, bola.p.y - rival.p.y, FISICA.RADIO_RECHAZO, 1.8)) {
      const fuerza = FISICA.FUERZA_RECHAZO * Math.pow(1 - distancia / FISICA.RADIO_RECHAZO, 0.8);
      empuje.x += (dx / distancia) * fuerza;
      empuje.z += (dz / distancia) * fuerza;
    }
  }
}
/** Ball Magnet: el hoyo la atrae y además la endereza */
function atraeElHoyo(mundo: Mundo, bola: Bola) {
  const { p, v } = bola;
  for (const hoyo of mundo.hoyos) {
    const dx = hoyo.x - p.x;
    const dz = hoyo.z - p.z;
    const distancia = Math.hypot(dx, dz);
    if (alcance(distancia, p.y - hoyo.y, 4, 1.2)) {
      const fuerza = 30 * (1 - distancia / 6);
      const deCostado = (v.x * dz - v.z * dx) / distancia;
      const endereza = Math.min(1, FISICA.PASO * 7);
      v.x -= (dz / distancia) * deCostado * endereza;
      v.z += (dx / distancia) * deCostado * endereza;
      empuje.x += (dx / distancia) * fuerza;
      empuje.z += (dz / distancia) * fuerza;
    }
  }
}
