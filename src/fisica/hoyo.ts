/* El hoyo: cuándo entra, cómo la escupe el borde y qué hace adentro */

import type { V3 } from '../comun/tipos';
import { FISICA } from '../configuracion/fisica';
import { MEDIDAS } from '../configuracion/medidas';
import type { Mundo } from '../mundo/tipos';
import { rodar } from './bola';
import { pasarSobreElPropio } from './defensas';
import type { Bola } from './tipos';
import { parar, type Tramo } from './tramo';

/** Sin piso debajo cae; el borde del hoyo la frena, la desvía o la escupe. Devuelve si ya está adentro */
export function pasarPorLasCopas(tramo: Tramo, dt: number): boolean {
  const { bola, mundo, esXL } = tramo;
  const { p, v, r, mods } = bola;
  tramo.copa = -1;
  for (let i = 0; i < mundo.hoyos.length; i++) {
    const hoyo = mundo.hoyos[i];
    const dx = p.x - hoyo.x;
    const dz = p.z - hoyo.z;
    const distancia = Math.hypot(dx, dz);
    const dy = p.y - hoyo.y;
    if (distancia >= MEDIDAS.RADIO_HOYO || dy > 1 || dy < -MEDIDAS.PROFUNDIDAD_HOYO) {
      continue;
    }

    tramo.copa = i;
    if (!esXL && pasarSobreElPropio(tramo, hoyo)) {
      tramo.tocaPiso ||= dy <= r;
      continue;
    }

    if (!esXL && dy < -r * 0.5) {
      return true;
    }

    const rapidez = Math.hypot(v.x, v.z);
    const tope = mods.magnet ? 30 : FISICA.VELOCIDAD_QUE_EMBOCA;
    if (dy < r + 0.06 && rapidez < tope) {
      const cuanto = mods.magnet ? 1 : 1 - Math.pow(rapidez / tope, 4);
      v.y -= 62 * cuanto * dt;
      const frena = 1 - 9 * cuanto * dt;
      v.x = v.x * frena - dx * 42 * cuanto * dt;
      v.z = v.z * frena - dz * 42 * cuanto * dt;
      if (mods.magnet && rapidez > 5) {
        v.x *= 0.97;
        v.z *= 0.97;
      }
    }

    // la XL es más ancha que el hoyo: se hunde hasta donde le da el borde y se queda ahí, trabada en el medio
    if (esXL && distancia < 0.04 && rapidez < 1.5 && dy < r) {
      p.x = hoyo.x;
      p.z = hoyo.z;
      p.y = hoyo.y + Math.sqrt(r * r - MEDIDAS.RADIO_HOYO * MEDIDAS.RADIO_HOYO);
      parar(v);
      tramo.tocaPiso = true;
      continue;
    }

    chocarLabio(tramo, dx, dy, dz, distancia);
  }

  return false;
}
/** El borde redondo del hoyo */
function chocarLabio({ bola, aviso }: Tramo, dx: number, dy: number, dz: number, alCentro: number) {
  const { p, v, r } = bola;
  const alBorde = MEDIDAS.RADIO_HOYO - alCentro;
  const distancia = Math.hypot(alBorde, dy);
  if (distancia >= r || alCentro <= 1e-6) {
    return;
  }

  const nx = ((-dx / alCentro) * alBorde) / distancia;
  const nz = ((-dz / alCentro) * alBorde) / distancia;
  const ny = dy / distancia;
  const vn = v.x * nx + v.y * ny + v.z * nz;
  const hundida = r - distancia;
  p.x += nx * hundida;
  p.y += ny * hundida;
  p.z += nz * hundida;
  if (vn >= 0) {
    return;
  }

  v.x -= 1.25 * vn * nx;
  v.y -= 1.25 * vn * ny;
  v.z -= 1.25 * vn * nz;
  // salta un poco, sin llegar a pasar las paredes
  v.y = Math.min(v.y, 2.4);
  if (vn < -2) {
    aviso({ tipo: 'labio', p: { ...p } });
  }
}
/** A un paso de una copa: ahí no se la frena por más que venga rodando hace rato */
export const llegando = (mundo: Mundo, p: V3) =>
  mundo.hoyos.some(copa => Math.hypot(copa.x - p.x, copa.z - p.z) < 1.2);
/** Una pelota XL no entra en el hoyo: ¿está trabada en la boca? */
export const enBoca = (mundo: Mundo, bola: Bola) =>
  bola.r > MEDIDAS.RADIO_HOYO &&
  mundo.hoyos.some(copa => {
    const y = bola.p.y - copa.y;
    return (
      y > 0 && y < bola.r - 0.02 && Math.hypot(copa.x - bola.p.x, copa.z - bola.p.z) < MEDIDAS.RADIO_HOYO
    );
  });
/** Ya embocó: sigue cayendo adentro del hoyo, choca contra la pared del cilindro y se queda en el fondo. No afecta las reglas */
export function pasoCopa(hoyo: V3, bola: Bola) {
  const p = bola.p;
  const v = bola.v;
  const r = bola.r;
  const juego = Math.max(0.02, MEDIDAS.RADIO_HOYO - r);
  v.y -= FISICA.GRAVEDAD * FISICA.PASO;
  p.x += v.x * FISICA.PASO;
  p.y += v.y * FISICA.PASO;
  p.z += v.z * FISICA.PASO;
  const dx = p.x - hoyo.x;
  const dz = p.z - hoyo.z;
  const distancia = Math.hypot(dx, dz);
  if (distancia > juego) {
    const nx = dx / distancia;
    const nz = dz / distancia;
    const vn = v.x * nx + v.z * nz;
    p.x = hoyo.x + nx * juego;
    p.z = hoyo.z + nz * juego;
    if (vn > 0) {
      v.x -= 1.55 * vn * nx;
      v.z -= 1.55 * vn * nz;
      rodar(bola, 0.8);
    }
  }

  const fondo = hoyo.y - MEDIDAS.PROFUNDIDAD_HOYO + r;
  if (p.y < fondo) {
    p.y = fondo;
    if (v.y < 0) {
      v.y = v.y < -1.2 ? -v.y * 0.36 : 0;
    }

    const frena = 1 - 3.5 * FISICA.PASO;
    v.x *= frena;
    v.z *= frena;
    rodar(bola);
  }
}
