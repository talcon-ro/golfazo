/* El corazón del juego: avanza una pelota 1/240 de segundo. Cada cosa que puede tocar tiene su función en los archivos de al lado */

import { FISICA } from '../configuracion/fisica';
import { MEDIDAS } from '../configuracion/medidas';
import { celdasDe } from '../mundo/malla';
import { suelo } from '../mundo/suelo';
import type { Mundo } from '../mundo/tipos';
import { detener, rodar } from './bola';
import type { Entorno } from './entorno';
import { empuje, fuerzas } from './fuerzas';
import { llegando, pasarPorLasCopas } from './hoyo';
import { acomodar, enRampa } from './lugares';
import { chocarAspas, chocarBloques, chocarBumpers } from './obstaculos';
import { chocarTriangulos, sacarDeLaPared } from './paredes';
import { acelerar, frenarConElPiso, frio } from './suelo';
import type { Bola, Resultado } from './tipos';
import { nada, type Aviso, type Tramo } from './tramo';
import { arrastranTornados, cruzarBorde, cruzarPortal, saltar } from './traslados';

/** Avanza una pelota un paso fijo. No conoce turnos, gráficos ni sonido */
export function paso(m: Mundo, b: Bola, en: Entorno, aviso: Aviso = nada): Resultado {
  if (b.mods.ghost) {
    return pasoFantasma(m, b, en);
  }

  const { p, v } = b;
  b.t += FISICA.PASO;
  if (b.espera > 0) {
    b.espera -= FISICA.PASO;
  }

  fuerzas(m, b, en);
  const viento = empuje.x * empuje.x + empuje.z * empuje.z;
  v.x += empuje.x * FISICA.PASO;
  v.z += empuje.z * FISICA.PASO;
  v.y -= FISICA.GRAVEDAD * FISICA.PASO;
  if (b.espera <= 0) {
    arrastranTornados(b, en, aviso);
  }

  if (b.enPiso) {
    frenarConElPiso(m, b, en);
    acelerar(m, b, aviso);
  }

  const xl = b.r > MEDIDAS.RADIO_HOYO;
  const t: Tramo = {
    mundo: m,
    bola: b,
    entorno: en,
    aviso,
    xl,
    baja: xl ? b.r - MEDIDAS.RADIO_PELOTA : 0,
    x0: p.x,
    z0: p.z,
    copa: -1,
    piso: false,
    derecho: 1,
    toca: false,
    paredX: 0,
    paredZ: 0
  };
  // en cada tramo avanza menos de medio radio: así no se saltea nada
  const n = Math.max(1, Math.ceil((Math.hypot(v.x, v.y, v.z) * FISICA.PASO) / (b.r * 0.45)));
  const h = FISICA.PASO / n;
  const celdas = celdasDe(m, b.r);
  for (let k = 0; k < n; k++) {
    if (avanzarTramo(t, h, celdas, en.t + (k + 1) * h)) {
      return 'hoyo';
    }
  }

  b.enPiso = t.piso;
  b.pendiente = t.piso ? Math.sqrt(Math.max(0, 1 - t.derecho * t.derecho)) : 0;
  if (t.toca) {
    b.toca = true;
  }

  return comoSigue(m, b, en, viento);
}
/** Mueve la pelota un pedacito y resuelve todo lo que toca. Devuelve si cayó en el hoyo */
function avanzarTramo(t: Tramo, h: number, celdas: ArrayLike<number>[], reloj: number): boolean {
  const { p, v } = t.bola;
  t.x0 = p.x;
  t.z0 = p.z;
  t.paredX = t.paredZ = 0;
  p.x += v.x * h;
  p.y += v.y * h;
  p.z += v.z * h;
  if (pasarPorLasCopas(t, h)) {
    return true;
  }

  chocarTriangulos(t, celdas);
  chocarBumpers(t);
  chocarAspas(t, reloj);
  chocarBloques(t, reloj);
  if (t.toca) {
    sacarDeLaPared(t);
  }

  if (t.piso && t.bola.espera <= 0) {
    saltar(t);
  }

  cruzarBorde(t);
  cruzarPortal(t);
  return false;
}
/** ¿Sigue rodando, se cayó o se queda quieta? Se detiene por lenta o porque no avanza (viento contra una pared, rincones) */
function comoSigue(m: Mundo, b: Bola, en: Entorno, viento: number): Resultado {
  const { p, v, enPiso } = b;
  if (p.y < m.caja.y0 - 6) {
    return 'caida';
  }

  const s = Math.hypot(v.x, v.y, v.z);
  const tope = FISICA.ROCE * (frio(m, b, en) ? FISICA.EN_HIELO.ROCE : 1);
  const llano = b.pendiente < FISICA.PENDIENTE_MINIMA;
  if (enPiso && s < 0.11 && llano && viento < tope * tope) {
    return detener(b);
  }

  if (b.mods.sticky && s < 0.3 && b.t > 0.1 && llano) {
    return detener(b);
  }

  b.controlT += FISICA.PASO;
  if (b.controlT > 0.8) {
    // en una rampa solo se queda si algo la traba
    const d = Math.hypot(p.x - b.controlX, p.z - b.controlZ);
    if (enPiso && (llano ? d < 0.2 : d < 0.06 && b.toca && s < 0.25)) {
      return detener(b);
    }

    b.controlT = 0;
    b.controlX = p.x;
    b.controlZ = p.z;
    b.toca = false;
  }

  // en el aire se espera a que apoye, y llegando a la copa se la deja entrar
  if (b.t > FISICA.SEGUNDOS_MAXIMOS && (llano || b.t > FISICA.SEGUNDOS_MAXIMOS * 2) && !llegando(m, p)) {
    if (enPiso) {
      return detener(b);
    }

    if (b.t > FISICA.SEGUNDOS_MAXIMOS * 3) {
      return 'caida';
    }
  }

  return 'rueda';
}
/** Ghost Ball: pasa por paredes y obstáculos y flota sobre los huecos. Si frena en el vacío, cae. */
function pasoFantasma(m: Mundo, b: Bola, en: Entorno): Resultado {
  const p = b.p;
  const v = b.v;
  b.t += FISICA.PASO;
  if (b.mods.magnet) {
    fuerzas(m, b, { ...en, puestos: [], tornados: [], rafagas: [], repelen: [] });
    v.x += empuje.x * FISICA.PASO;
    v.z += empuje.z * FISICA.PASO;
  }

  const s = Math.hypot(v.x, v.z);
  const n = Math.max(0, s - (FISICA.ROCE + FISICA.ROCE_POR_VELOCIDAD * s) * FISICA.PASO);
  if (s > 0) {
    v.x *= n / s;
    v.z *= n / s;
  }

  rodar(b);
  p.x += v.x * FISICA.PASO;
  p.z += v.z * FISICA.PASO;
  const y = suelo(m, p.x, p.z);
  if (!Number.isNaN(y)) {
    const q = y + b.r - p.y;
    const k = 9 * FISICA.PASO;
    p.y += Math.max(-k, Math.min(k, q));
  }

  v.y = 0;
  b.enPiso = !Number.isNaN(y);
  if (
    m.hoyos.some(
      h => Math.hypot(h.x - p.x, h.z - p.z) < MEDIDAS.RADIO_HOYO && Math.abs(p.y - h.y - b.r) < 0.2
    ) &&
    (s < FISICA.VELOCIDAD_QUE_EMBOCA || b.mods.magnet)
  ) {
    b.mods = { ...b.mods, ghost: false };
  }

  if (n < 0.11 || b.t > FISICA.SEGUNDOS_MAXIMOS) {
    if (!Number.isNaN(y) && Math.abs(p.y - y - b.r) < 0.3) {
      acomodar(m, b);
      if (!enRampa(m, p)) {
        return detener(b);
      }

      b.mods = { ...b.mods, ghost: false };
    }

    if (Number.isNaN(y)) {
      b.mods = { ...b.mods, ghost: false };
    }
  }

  return 'rueda';
}
