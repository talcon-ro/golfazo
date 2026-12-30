/* La pelota: crearla, pegarle, empujarla y cambiarle el tamaño */

import type { V3 } from '../comun/tipos';
import { FISICA } from '../configuracion/fisica';
import { MEDIDAS } from '../configuracion/medidas';
import type { Bola, Mods, Resultado } from './tipos';

/** Una pelota quieta, apoyada en ese punto del piso. `de`: el jugador dueño */
export const nuevaBola = (apoyo: V3, de = -1): Bola => ({
  p: { x: apoyo.x, y: apoyo.y + MEDIDAS.RADIO_PELOTA, z: apoyo.z },
  v: { x: 0, y: 0, z: 0 },
  w: { x: 0, y: 0, z: 0 },
  r: MEDIDAS.RADIO_PELOTA,
  t: 0,
  enPiso: true,
  portal: -1,
  saltosPortal: 0,
  empujes: 0,
  acelerador: -1,
  pendiente: 0,
  botes: 0,
  toca: false,
  controlX: 0,
  controlZ: 0,
  controlT: 0,
  espera: 0,
  mods: {},
  de
});
/** Una copia suelta, para probar un tiro sin mover la de verdad */
export const copiaBola = (bola: Bola): Bola => ({
  ...bola,
  p: { ...bola.p },
  v: { ...bola.v },
  w: { ...bola.w },
  mods: { ...bola.mods }
});
/** Deja la pelota lista para un movimiento nuevo */
function preparar(bola: Bola, mods: Mods) {
  bola.t = 0;
  bola.saltosPortal = 0;
  bola.empujes = 0;
  bola.acelerador = -1;
  bola.botes = 0;
  bola.toca = false;
  bola.mods = mods;
  bola.controlX = bola.p.x;
  bola.controlZ = bola.p.z;
  bola.controlT = 0;
  bola.espera = 0;
}
/** Un golpe: hacia dónde (dx, dz; no importa el largo) y con qué fuerza, de 0 a 1 */
export function golpear(bola: Bola, dx: number, dz: number, fuerza: number, mods: Mods) {
  const largo = Math.hypot(dx, dz) || 1;
  const rapidez = FISICA.VELOCIDAD_MAXIMA * fuerza * (mods.zany ? 1.1 + Math.random() * 0.45 : 1);
  preparar(bola, mods);
  dx /= largo;
  dz /= largo;
  // un globo, con efecto hacia atrás
  if (mods.chip) {
    bola.v.x = dx * rapidez * 0.6;
    bola.v.z = dz * rapidez * 0.6;
    bola.v.y = rapidez * 0.7 + 1;
    bola.enPiso = false;
    bola.w.x = (-dz * rapidez * 0.5) / bola.r;
    bola.w.z = (dx * rapidez * 0.5) / bola.r;
    bola.w.y = 0;
    return;
  }

  bola.v.x = dx * rapidez;
  bola.v.y = 0;
  bola.v.z = dz * rapidez;
  bola.w.x = (bola.v.z / bola.r) * FISICA.GIRO_INICIAL;
  bola.w.y = 0;
  bola.w.z = (-bola.v.x / bola.r) * FISICA.GIRO_INICIAL;
}
/** Empujón que no cuenta como golpe */
export function empujar(bola: Bola, x: number, y: number, z: number) {
  preparar(bola, {});
  bola.v.x = x;
  bola.v.y = y;
  bola.v.z = z;
  bola.w.x = z / bola.r;
  bola.w.y = 0;
  bola.w.z = -x / bola.r;
  if (y > 0) {
    bola.enPiso = false;
  }
}
/** Cambia el tamaño sin que la pelota quede hundida en el piso */
export function cambiarRadio(bola: Bola, r: number) {
  bola.p.y += r - bola.r;
  bola.r = r;
}
/** Roce en un contacto de normal n: cambia velocidad y giro hasta que el punto de apoyo deja de resbalar */
export function roce(bola: Bola, nx: number, ny: number, nz: number, tope: number) {
  const { v, w, r } = bola;
  const vn = v.x * nx + v.y * ny + v.z * nz;
  // velocidad del punto de contacto, sin la parte normal
  const ux = v.x - vn * nx - r * (w.y * nz - w.z * ny);
  const uy = v.y - vn * ny - r * (w.z * nx - w.x * nz);
  const uz = v.z - vn * nz - r * (w.x * ny - w.y * nx);
  const resbala = Math.hypot(ux, uy, uz);
  if (resbala < 1e-7) {
    return;
  }

  const impulso = Math.min(tope, (resbala * 2) / 7);
  const cuanto = impulso / resbala;
  const giro = (2.5 * cuanto) / r;
  v.x -= ux * cuanto;
  v.y -= uy * cuanto;
  v.z -= uz * cuanto;
  w.x += (ny * uz - nz * uy) * giro;
  w.y += (nz * ux - nx * uz) * giro;
  w.z += (nx * uy - ny * ux) * giro;
}
/** Le pone el giro que corresponde a rodar sin patinar. cuanto: 1 = justo, menos = patina un poco */
export const rodar = (bola: Bola, cuanto = 1) => {
  bola.w.x = (bola.v.z / bola.r) * cuanto;
  bola.w.y *= 0.5;
  bola.w.z = (-bola.v.x / bola.r) * cuanto;
};
/** La deja quieta del todo */
export function detener(bola: Bola): Resultado {
  bola.v.x = bola.v.y = bola.v.z = bola.w.x = bola.w.y = bola.w.z = 0;
  return 'quieta';
}
