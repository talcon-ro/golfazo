/* Saltadores, pasos, portales y tornados: lo que manda la pelota a otro lado */

import { FISICA } from '../configuracion/fisica';
import { MEDIDAS } from '../configuracion/medidas';
import { cruzar, giroPaso } from '../mundo/pasos';
import { rodar } from './bola';
import { posTornado, type Entorno } from './entorno';
import type { Bola } from './tipos';
import { girar, type Aviso, type Tramo } from './tramo';

/** Los tornados arrastran en espiral y en el centro la revolean. A todas, también a la de quien lo puso */
export function arrastranTornados(bola: Bola, entorno: Entorno, aviso: Aviso) {
  const { p, v } = bola;
  for (const tornado of entorno.tornados) {
    if (entorno.t > tornado.fin) {
      continue;
    }

    const centro = posTornado(tornado, entorno.t);
    const dx = p.x - centro.x;
    const dz = p.z - centro.z;
    const distancia = Math.hypot(dx, dz);
    if (distancia > FISICA.RADIO_TORNADO || p.y - centro.y > 4 || p.y < centro.y - 0.6) {
      continue;
    }

    if (distancia < 0.85) {
      const angulo = entorno.t * 7 + bola.de;
      v.x = Math.cos(angulo) * 7.5;
      v.z = Math.sin(angulo) * 7.5;
      v.y = 7;
      bola.enPiso = false;
      bola.espera = 1.1;
      aviso({ tipo: 'tornado', p: { ...p } });
    } else {
      const cuanto = (1 - distancia / FISICA.RADIO_TORNADO) * FISICA.PASO;
      v.x += ((-dz / distancia) * 34 - (dx / distancia) * 24) * cuanto;
      v.z += ((dx / distancia) * 34 - (dz / distancia) * 24) * cuanto;
    }
  }
}
/** Saltadores: impulso hacia arriba; hacia adelante sigue con el rumbo y la velocidad que traía */
export function saltar(tramo: Tramo) {
  const { mundo, bola, aviso } = tramo;
  const { p, v } = bola;
  const i = mundo.trampolines.findIndex(
    c =>
      Math.abs(p.x - c.x) <= MEDIDAS.RADIO_TRAMPOLIN &&
      Math.abs(p.z - c.z) <= MEDIDAS.RADIO_TRAMPOLIN &&
      Math.abs(p.y - c.y - bola.r) <= 0.3
  );
  if (i < 0 || bola.botes >= 4) {
    return;
  }

  const trampolin = mundo.trampolines[i];
  v.x *= 1.06;
  v.z *= 1.06;
  v.y = trampolin.impulso * Math.pow(0.74, bola.botes);
  bola.botes++;
  rodar(bola, 0.6);
  tramo.tocaPiso = false;
  bola.espera = 0.12;
  bola.acelerador = -2;
  aviso({ tipo: 'trampolin', p: { x: trampolin.x, y: trampolin.y, z: trampolin.z }, i });
}
/** Pasos: la que cruza un borde pintado sigue de largo por el borde gemelo */
export function cruzarBorde({ mundo, bola, aviso, antesX, antesZ }: Tramo) {
  const { p, v } = bola;
  for (let i = 0; i < mundo.pasos.length; i++) {
    const borde = mundo.pasos[i];
    const dx = p.x - borde.x;
    const dz = p.z - borde.z;
    const pasada = dx * borde.nx + dz * borde.nz;
    if (pasada <= 0 || pasada > 1 || (antesX - borde.x) * borde.nx + (antesZ - borde.z) * borde.nz > 0.02) {
      continue;
    }

    const aLoLargo = dx * borde.tx + dz * borde.tz;
    const y = borde.y + borde.sube * aLoLargo;
    if (Math.abs(aLoLargo) > borde.largo / 2 + 0.1 || p.y - y < -0.4 || p.y - y > 4) {
      continue;
    }

    const gemelo = mundo.pasos[borde.pareja];
    const antes = { ...p };
    const llegada = cruzar(
      borde,
      gemelo,
      Math.max(-borde.largo / 2, Math.min(borde.largo / 2, aLoLargo)),
      pasada + 0.005
    );
    const [coseno, seno] = giroPaso(borde, gemelo);
    p.x = llegada.x;
    p.z = llegada.z;
    p.y +=
      gemelo.y + gemelo.sube * ((llegada.x - gemelo.x) * gemelo.tx + (llegada.z - gemelo.z) * gemelo.tz) - y;
    girar(v, coseno, seno);
    girar(bola.w, coseno, seno);
    bola.portal = -1;
    bola.controlT = 0;
    contarSalto(bola);
    aviso({ tipo: 'paso', de: i, a: borde.pareja, p: antes, q: { ...p } });
    return;
  }
}
/** Salió por otro lado: desde acá se vuelve a medir si avanza */
function contarSalto(bola: Bola) {
  bola.saltosPortal++;
  bola.controlX = bola.p.x;
  bola.controlZ = bola.p.z;
}
/** Portales: entra por uno y sale por su pareja, para donde mira ese */
export function cruzarPortal({ mundo, bola, aviso }: Tramo) {
  const { p, v } = bola;
  // recién se puede volver a usar el portal por el que salió cuando se aleja
  if (bola.portal >= 0) {
    const ultimo = mundo.portales[bola.portal];
    if (Math.hypot(p.x - ultimo.x, p.z - ultimo.z) > MEDIDAS.RADIO_PORTAL + 0.25) {
      bola.portal = -1;
    }
  }

  if (bola.saltosPortal >= FISICA.MAX_PORTALES) {
    return;
  }

  const entrada = mundo.portales.findIndex(
    (c, k) =>
      k !== bola.portal &&
      Math.hypot(p.x - c.x, p.z - c.z) <= MEDIDAS.RADIO_PORTAL - 0.08 &&
      Math.abs(p.y - c.y) <= 1.2
  );
  if (entrada < 0) {
    return;
  }

  const salida = mundo.portales[entrada].pareja;
  const destino = mundo.portales[salida];
  const rapidez = Math.max(2.8, Math.hypot(v.x, v.z));
  p.x = destino.x;
  p.y = destino.y + bola.r;
  p.z = destino.z;
  v.x = destino.dx * rapidez;
  v.y = 0;
  v.z = destino.dz * rapidez;
  rodar(bola);
  bola.portal = salida;
  contarSalto(bola);
  aviso({ tipo: 'portal', de: entrada, a: salida });
}
