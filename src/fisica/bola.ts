/* La pelota: crearla, pegarle, empujarla y cambiarle el tamaño */

import type { V3 } from '../comun/tipos';
import { FISICA } from '../configuracion/fisica';
import { MEDIDAS } from '../configuracion/medidas';
import type { Bola, Mods, Resultado } from './tipos';

export const nuevaBola = (s: V3, de = -1): Bola => ({
  p: { x: s.x, y: s.y + MEDIDAS.RADIO_PELOTA, z: s.z },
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
export const copiaBola = (b: Bola): Bola => ({
  ...b,
  p: { ...b.p },
  v: { ...b.v },
  w: { ...b.w },
  mods: { ...b.mods }
});
/** Deja la pelota lista para un movimiento nuevo */
function preparar(b: Bola, mods: Mods) {
  b.t = 0;
  b.saltosPortal = 0;
  b.empujes = 0;
  b.acelerador = -1;
  b.botes = 0;
  b.toca = false;
  b.mods = mods;
  b.controlX = b.p.x;
  b.controlZ = b.p.z;
  b.controlT = 0;
  b.espera = 0;
}
export function golpear(b: Bola, dx: number, dz: number, fuerza: number, mods: Mods) {
  const l = Math.hypot(dx, dz) || 1;
  const v = FISICA.VELOCIDAD_MAXIMA * fuerza * (mods.zany ? 1.1 + Math.random() * 0.45 : 1);
  preparar(b, mods);
  dx /= l;
  dz /= l;
  if (mods.chip) {
    b.v.x = dx * v * 0.6;
    b.v.z = dz * v * 0.6;
    b.v.y = v * 0.7 + 1;
    b.enPiso = false;
    b.w.x = (-dz * v * 0.5) / b.r;
    b.w.z = (dx * v * 0.5) / b.r;
    b.w.y = 0;
    return;
  } // globo con efecto hacia atrás

  b.v.x = dx * v;
  b.v.y = 0;
  b.v.z = dz * v;
  b.w.x = (b.v.z / b.r) * FISICA.GIRO_INICIAL;
  b.w.y = 0;
  b.w.z = (-b.v.x / b.r) * FISICA.GIRO_INICIAL;
}
/** Empujón que no cuenta como golpe */
export function empujar(b: Bola, x: number, y: number, z: number) {
  preparar(b, {});
  b.v.x = x;
  b.v.y = y;
  b.v.z = z;
  b.w.x = z / b.r;
  b.w.y = 0;
  b.w.z = -x / b.r;
  if (y > 0) {
    b.enPiso = false;
  }
}
/** Cambia el tamaño sin que la pelota quede hundida en el piso */
export function cambiarRadio(b: Bola, r: number) {
  b.p.y += r - b.r;
  b.r = r;
}
/** Roce en un contacto de normal n: cambia velocidad y giro hasta que el punto de apoyo deja de resbalar */
export function roce(b: Bola, nx: number, ny: number, nz: number, tope: number) {
  const { v, w, r } = b;
  const vn = v.x * nx + v.y * ny + v.z * nz;
  // velocidad del punto de contacto, sin la parte normal
  const ux = v.x - vn * nx - r * (w.y * nz - w.z * ny);
  const uy = v.y - vn * ny - r * (w.z * nx - w.x * nz);
  const uz = v.z - vn * nz - r * (w.x * ny - w.y * nx);
  const u = Math.hypot(ux, uy, uz);
  if (u < 1e-7) {
    return;
  }

  const j = Math.min(tope, (u * 2) / 7);
  const k = j / u;
  const g = (2.5 * k) / r;
  v.x -= ux * k;
  v.y -= uy * k;
  v.z -= uz * k;
  w.x += (ny * uz - nz * uy) * g;
  w.y += (nz * ux - nx * uz) * g;
  w.z += (nx * uy - ny * ux) * g;
}
export const rodar = (b: Bola, k = 1) => {
  b.w.x = (b.v.z / b.r) * k;
  b.w.y *= 0.5;
  b.w.z = (-b.v.x / b.r) * k;
};
export function detener(b: Bola): Resultado {
  b.v.x = b.v.y = b.v.z = b.w.x = b.w.y = b.w.z = 0;
  return 'quieta';
}
