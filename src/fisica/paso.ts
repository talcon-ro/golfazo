/* El corazón del juego: avanza una pelota 1/240 de segundo. Cada cosa que puede tocar tiene su función en los archivos de al lado */

import { FISICA } from '../configuracion/fisica';
import { MEDIDAS } from '../configuracion/medidas';
import { celdasDe } from '../mundo/malla';
import { suelo } from '../mundo/suelo';
import type { Mundo } from '../mundo/tipos';
import { detener, rodar } from './bola';
import { estaTapado, type Entorno } from './entorno';
import { empuje, fuerzas } from './fuerzas';
import { llegando, pasarPorLasCopas } from './hoyo';
import { acomodar, enRampa } from './lugares';
import { chocarAspas, chocarBloques, chocarBumpers, chocarTapones } from './obstaculos';
import { chocarTriangulos, sacarDeLaPared } from './paredes';
import { chocarDefensas } from './defensas';
import { acelerar, frenarConElPiso, frio } from './suelo';
import type { Bola, Resultado } from './tipos';
import { nada, type Aviso, type Tramo } from './tramo';
import { arrastranTornados, cruzarBorde, cruzarPortal, saltar } from './traslados';

/** Avanza una pelota un paso fijo. No conoce turnos, gráficos ni sonido */
export function paso(mundo: Mundo, bola: Bola, entorno: Entorno, aviso: Aviso = nada): Resultado {
  if (bola.mods.ghost) {
    return pasoFantasma(mundo, bola, entorno);
  }

  const { p, v } = bola;
  bola.t += FISICA.PASO;
  if (bola.espera > 0) {
    bola.espera -= FISICA.PASO;
  }

  fuerzas(mundo, bola, entorno);
  const viento = empuje.x * empuje.x + empuje.z * empuje.z;
  v.x += empuje.x * FISICA.PASO;
  v.z += empuje.z * FISICA.PASO;
  v.y -= FISICA.GRAVEDAD * FISICA.PASO;
  if (bola.espera <= 0) {
    arrastranTornados(bola, entorno, aviso);
  }

  if (bola.enPiso) {
    frenarConElPiso(mundo, bola, entorno);
    acelerar(mundo, bola, aviso);
  }

  const esXL = bola.r > MEDIDAS.RADIO_HOYO;
  const tramo: Tramo = {
    mundo,
    bola,
    entorno,
    aviso,
    esXL,
    deMas: esXL ? bola.r - MEDIDAS.RADIO_PELOTA : 0,
    antesX: p.x,
    antesZ: p.z,
    copa: -1,
    tocaPiso: false,
    derecho: 1,
    tocaAlgo: false,
    paredX: 0,
    paredZ: 0
  };
  // en cada tramo avanza menos de medio radio: así no se saltea nada
  const partes = Math.max(1, Math.ceil((Math.hypot(v.x, v.y, v.z) * FISICA.PASO) / (bola.r * 0.45)));
  const dt = FISICA.PASO / partes;
  const celdas = celdasDe(mundo, bola.r);
  for (let parte = 0; parte < partes; parte++) {
    if (avanzarTramo(tramo, dt, celdas, entorno.t + (parte + 1) * dt)) {
      return 'hoyo';
    }
  }

  bola.enPiso = tramo.tocaPiso;
  bola.pendiente = tramo.tocaPiso ? Math.sqrt(Math.max(0, 1 - tramo.derecho * tramo.derecho)) : 0;
  if (tramo.tocaAlgo) {
    bola.toca = true;
  }

  return comoSigue(mundo, bola, entorno, viento);
}
/** Mueve la pelota un pedacito y resuelve todo lo que toca. Devuelve si cayó en el hoyo */
function avanzarTramo(tramo: Tramo, dt: number, celdas: ArrayLike<number>[], reloj: number): boolean {
  const { p, v } = tramo.bola;
  tramo.antesX = p.x;
  tramo.antesZ = p.z;
  tramo.paredX = tramo.paredZ = 0;
  p.x += v.x * dt;
  p.y += v.y * dt;
  p.z += v.z * dt;
  if (pasarPorLasCopas(tramo, dt)) {
    return true;
  }

  chocarTriangulos(tramo, celdas);
  chocarBumpers(tramo);
  chocarTapones(tramo);
  chocarDefensas(tramo, reloj);
  chocarAspas(tramo, reloj);
  chocarBloques(tramo, reloj);
  if (tramo.tocaAlgo) {
    sacarDeLaPared(tramo);
  }

  if (tramo.tocaPiso && tramo.bola.espera <= 0) {
    saltar(tramo);
  }

  cruzarBorde(tramo);
  cruzarPortal(tramo);
  return false;
}
/** Apretada contra una pared justo donde no hay piso: no rueda ni se termina de caer */
const trabadaEnElVacio = (mundo: Mundo, { p, v, enPiso }: Bola, avanzo: number) =>
  !enPiso && avanzo < 0.06 && Math.hypot(v.x, v.y, v.z) < 0.25 && Number.isNaN(suelo(mundo, p.x, p.z, p.y));

/** ¿Sigue rodando, se cayó o se queda quieta? Se detiene por lenta o porque no avanza (viento contra una pared, rincones) */
function comoSigue(mundo: Mundo, bola: Bola, entorno: Entorno, viento: number): Resultado {
  const { p, v, enPiso } = bola;
  if (p.y < mundo.caja.y0 - 6) {
    return 'caida';
  }

  const rapidez = Math.hypot(v.x, v.y, v.z);
  const tope = FISICA.ROCE * (frio(mundo, bola, entorno) ? FISICA.EN_HIELO.ROCE : 1);
  const llano = bola.pendiente < FISICA.PENDIENTE_MINIMA;
  if (enPiso && rapidez < 0.11 && llano && viento < tope * tope) {
    return detener(bola);
  }

  if (bola.mods.sticky && rapidez < 0.3 && bola.t > 0.1 && llano) {
    return detener(bola);
  }

  bola.controlT += FISICA.PASO;
  if (bola.controlT > 0.8) {
    // en una rampa solo se queda si algo la traba
    const avanzo = Math.hypot(p.x - bola.controlX, p.z - bola.controlZ);
    if (enPiso && (llano ? avanzo < 0.2 : avanzo < 0.06 && bola.toca && rapidez < 0.25)) {
      return detener(bola);
    }

    if (trabadaEnElVacio(mundo, bola, avanzo)) {
      return 'caida';
    }

    bola.controlT = 0;
    bola.controlX = p.x;
    bola.controlZ = p.z;
    bola.toca = false;
  }

  // en el aire se espera a que apoye, y llegando a la copa se la deja entrar
  if (
    bola.t > FISICA.SEGUNDOS_MAXIMOS &&
    (llano || bola.t > FISICA.SEGUNDOS_MAXIMOS * 2) &&
    !llegando(mundo, p)
  ) {
    if (enPiso) {
      return detener(bola);
    }

    if (bola.t > FISICA.SEGUNDOS_MAXIMOS * 3) {
      return 'caida';
    }
  }

  return 'rueda';
}
/** Ghost Ball: pasa por paredes y obstáculos y flota sobre los huecos. Si frena en el vacío, cae. */
function pasoFantasma(mundo: Mundo, bola: Bola, entorno: Entorno): Resultado {
  const p = bola.p;
  const v = bola.v;
  bola.t += FISICA.PASO;
  if (bola.mods.magnet) {
    fuerzas(mundo, bola, { ...entorno, puestos: [], tornados: [], rafagas: [], repelen: [] });
    v.x += empuje.x * FISICA.PASO;
    v.z += empuje.z * FISICA.PASO;
  }

  const rapidez = Math.hypot(v.x, v.z);
  const queda = Math.max(0, rapidez - (FISICA.ROCE + FISICA.ROCE_POR_VELOCIDAD * rapidez) * FISICA.PASO);
  if (rapidez > 0) {
    v.x *= queda / rapidez;
    v.z *= queda / rapidez;
  }

  rodar(bola);
  p.x += v.x * FISICA.PASO;
  p.z += v.z * FISICA.PASO;
  const y = suelo(mundo, p.x, p.z);
  if (!Number.isNaN(y)) {
    const falta = y + bola.r - p.y;
    const sube = 9 * FISICA.PASO;
    p.y += Math.max(-sube, Math.min(sube, falta));
  }

  v.y = 0;
  bola.enPiso = !Number.isNaN(y);
  if (
    mundo.hoyos.some(
      copa =>
        Math.hypot(copa.x - p.x, copa.z - p.z) < MEDIDAS.RADIO_HOYO &&
        Math.abs(p.y - copa.y - bola.r) < 0.2 &&
        !estaTapado(entorno, copa)
    ) &&
    (rapidez < FISICA.VELOCIDAD_QUE_EMBOCA || bola.mods.magnet)
  ) {
    bola.mods = { ...bola.mods, ghost: false };
  }

  if (queda < 0.11 || bola.t > FISICA.SEGUNDOS_MAXIMOS) {
    if (!Number.isNaN(y) && Math.abs(p.y - y - bola.r) < 0.3) {
      acomodar(mundo, bola);
      if (!enRampa(mundo, p)) {
        return detener(bola);
      }

      bola.mods = { ...bola.mods, ghost: false };
    }

    if (Number.isNaN(y)) {
      bola.mods = { ...bola.mods, ghost: false };
    }
  }

  return 'rueda';
}
