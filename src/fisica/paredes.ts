/* Choques contra pisos y paredes */

import type { V3 } from '../comun/tipos';
import { FISICA } from '../configuracion/fisica';
import { MEDIDAS } from '../configuracion/medidas';
import { enCaja } from '../mundo/geometria';
import { Mat } from '../mundo/malla';
import { suelo } from '../mundo/suelo';
import { roce, rodar } from './bola';
import type { Bola } from './tipos';
import { girar, parar, type Tramo } from './tramo';
import { cerca, cercanoTri } from './triangulo';

/** El punto más hundido que encontró buscarContacto() */
const contacto = { x: 0, y: 0, z: 0, mat: Mat.PISO, d2: 0, altura: 0 };
/** Punto del triángulo más cercano a la pelota, en `cerca`. Devuelve a qué altura se la considera */
function acercarATriangulo({ mundo: m, bola: b, xl, baja }: Tramo, i: number): number {
  const { p, r } = b;
  // el centro de una XL queda más alto que las paredes: contra ellas choca a la altura de una pelota normal, así no se les trepa. El costado de un borde abierto queda todo debajo de la pelota: ese no la frena
  if (xl && m.materiales[i] !== Mat.PISO) {
    cercanoTri(m.triangulos, i * 9, p.x, p.y - baja, p.z);
    if (p.y - baja - cerca.y < r * 0.5 && cerca.y > p.y - r + 0.06) {
      return p.y - baja;
    }
  }

  cercanoTri(m.triangulos, i * 9, p.x, p.y, p.z);
  return p.y;
}
function buscarContacto(t: Tramo, lista: ArrayLike<number>): boolean {
  const { mundo: m, bola: b, copa } = t;
  const p = b.p;
  let peor = b.r * b.r;
  let hay = false;
  for (let q = 0; q < lista.length; q++) {
    const i = lista[q];
    const y = acercarATriangulo(t, i);
    const dx = p.x - cerca.x;
    const dy = y - cerca.y;
    const dz = p.z - cerca.z;
    const d = dx * dx + dy * dy + dz * dz;
    if (d >= peor) {
      continue;
    }

    const mat = m.materiales[i];
    if (
      mat === Mat.PISO &&
      copa >= 0 &&
      Math.hypot(cerca.x - m.hoyos[copa].x, cerca.z - m.hoyos[copa].z) < MEDIDAS.RADIO_HOYO
    ) {
      continue;
    }

    peor = d;
    hay = true;
    contacto.x = cerca.x;
    contacto.y = cerca.y;
    contacto.z = cerca.z;
    contacto.mat = mat;
    contacto.altura = y;
  }

  contacto.d2 = peor;
  return hay && peor >= 1e-12;
}
/** Pisos y paredes: resuelve siempre el contacto más hundido primero */
export function chocarTriangulos(t: Tramo, celdas: ArrayLike<number>[]) {
  const { mundo: m, bola: b } = t;
  const { p, v, r } = b;
  const ci = Math.floor(p.x - m.celdasX);
  const cj = Math.floor(p.z - m.celdasZ);
  if (ci < 0 || cj < 0 || ci >= m.columnas || cj >= m.filas) {
    return;
  }

  const lista = celdas[cj * m.columnas + ci];
  for (let it = 0; it < 4 && buscarContacto(t, lista); it++) {
    const d = Math.sqrt(contacto.d2);
    const n = { x: (p.x - contacto.x) / d, y: (contacto.altura - contacto.y) / d, z: (p.z - contacto.z) / d };
    const e = r - d;
    p.x += n.x * e;
    p.y += n.y * e;
    p.z += n.z * e;
    const vn = v.x * n.x + v.y * n.y + v.z * n.z;
    if (contacto.mat === Mat.PISO && n.y > 0.4) {
      t.piso = true;
      t.derecho = Math.min(t.derecho, n.y);
      if (vn < 0) {
        apoyar(t, n, vn);
      }

      continue;
    }

    t.toca = true;
    if (n.y < 0.4) {
      t.paredX = n.x;
      t.paredZ = n.z;
    }

    if (vn < 0) {
      chocarPared(t, n, vn);
    }
  }
}
/** Llega al piso: pica si viene cayendo; si no, sigue la pendiente sin perder velocidad */
function apoyar({ bola: b, aviso }: Tramo, n: V3, vn: number) {
  const { v, mods } = b;
  const donde = { x: contacto.x, y: contacto.y, z: contacto.z };
  const s = Math.hypot(v.x, v.y, v.z);
  if (-vn <= 1.6 || -vn / s <= 0.3) {
    v.x -= vn * n.x;
    v.y -= vn * n.y;
    v.z -= vn * n.z;
    const s2 = Math.hypot(v.x, v.y, v.z);
    if (vn < -0.3 && s > 2.5 && s2 > 0) {
      const q = Math.min(1.08, s / s2);
      v.x *= q;
      v.y *= q;
      v.z *= q;
    }

    return;
  }

  // al aterrizar de un salto pierde algo de envión
  if (b.acelerador === -2) {
    b.acelerador = -1;
    v.x *= 0.8;
    v.z *= 0.8;
    b.w.x *= 0.8;
    b.w.z *= 0.8;
  }

  if (mods.sticky) {
    parar(v);
    aviso({ tipo: 'pegote', p: donde, pared: false });
    return;
  }

  // pica y el roce le cambia el giro
  const el = mods.zany ? 0.82 : FISICA.PIQUE;
  roce(b, n.x, n.y, n.z, 0.32 * (1 + el) * -vn);
  const vm = v.x * n.x + v.y * n.y + v.z * n.z;
  v.x -= vm * n.x + vn * el * n.x;
  v.y -= vm * n.y + vn * el * n.y;
  v.z -= vm * n.z + vn * el * n.z;
  aviso({ tipo: 'pique', p: donde, fuerza: -vn });
}
function chocarPared({ mundo: m, bola: b, entorno: en, aviso }: Tramo, n: V3, vn: number) {
  const { p, v, mods } = b;
  const donde = { x: contacto.x, y: contacto.y, z: contacto.z };
  if (mods.sticky) {
    parar(v);
    aviso({ tipo: 'pegote', p: donde, pared: false });
  } else if (en.moco && n.y < 0.5) {
    // Sticky Walls
    v.x = (v.x - vn * n.x) * 0.12 - vn * 0.05 * n.x;
    v.z = (v.z - vn * n.z) * 0.12 - vn * 0.05 * n.z;
    if (v.y > 0) {
      v.y = 0;
    }

    if (vn < -0.5) {
      aviso({ tipo: 'pegote', p: donde, pared: true });
    }

    rodar(b);
  } else {
    rebotarEnPared(b, n, vn);
    if (vn < -0.5) {
      aviso({ tipo: 'rebote', p: donde, fuerza: -vn });
    }
  }

  // no se queda arriba de una pared
  if (n.y > 0.5) {
    v.x += Number.isNaN(suelo(m, p.x + 0.5, p.z)) ? -1.2 : 1.2;
  }
}
function rebotarEnPared(b: Bola, n: V3, vn: number) {
  const { v, mods } = b;
  let el = FISICA.REBOTE;
  if (mods.zany) {
    el = b.t < 6 ? 0.9 + Math.random() * 0.35 : 0.5;
  }

  v.x = (v.x - vn * n.x) * FISICA.CONSERVA_AL_ROZAR - vn * el * n.x;
  v.y = (v.y - vn * n.y) * FISICA.CONSERVA_AL_ROZAR - vn * el * n.y;
  v.z = (v.z - vn * n.z) * FISICA.CONSERVA_AL_ROZAR - vn * el * n.z;
  // Zany Ball sale para cualquier lado
  if (mods.zany && vn < -1) {
    const a = (Math.random() - 0.5) * 0.9;
    girar(v, Math.cos(a), Math.sin(a));
  }

  const q = Math.hypot(v.x, v.z);
  if (q > 24) {
    v.x *= 24 / q;
    v.z *= 24 / q;
  }

  if (n.y < 0.5) {
    rodar(b, 0.92);
  }
}
/** Apretada entre un bumper, un aspa o un bloque móvil y una pared: nunca termina del otro lado */
export function sacarDeLaPared({ mundo: m, bola: b, baja, x0, z0 }: Tramo) {
  const { p, v, r } = b;
  for (const c of m.cajas) {
    if (p.y - baja > c.y + c.alto || p.y < c.y - 0.3) {
      continue;
    }

    const [u, w] = enCaja(c, p.x, p.z);
    if (Math.abs(u) >= c.ancho / 2 || Math.abs(w) >= c.largo / 2) {
      continue;
    }

    const [u0, w0] = enCaja(c, x0, z0);
    if (Math.abs(u0) < c.ancho / 2 && Math.abs(w0) < c.largo / 2) {
      const q = (c.ancho / 2 - Math.abs(u) + r) * (Math.sign(u) || 1);
      const s = (c.largo / 2 - Math.abs(w) + r) * (Math.sign(w) || 1);
      const [x1, z1] = enCaja({ x: 0, z: 0, giro: c.giro }, 1, 0);
      const [x2, z2] = enCaja({ x: 0, z: 0, giro: c.giro }, 0, 1);
      const porU = Math.abs(q) < Math.abs(s);
      p.x += porU ? x1 * q : z1 * s;
      p.z += porU ? x2 * q : z2 * s;
    } else {
      p.x = x0;
      p.z = z0;
    }

    v.x *= -0.5;
    v.z *= -0.5;
    rodar(b);
    return;
  }
}
