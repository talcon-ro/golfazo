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
const contacto = { x: 0, y: 0, z: 0, material: Mat.PISO, distancia2: 0, altura: 0 };
/** Punto del triángulo más cercano a la pelota, en `cerca`. Devuelve a qué altura se la considera */
function acercarATriangulo({ mundo, bola, esXL, deMas }: Tramo, triangulo: number): number {
  const { p, r } = bola;
  // el centro de una XL queda más alto que las paredes: contra ellas choca a la altura de una pelota normal, así no se les trepa. El costado de un borde abierto queda todo debajo de la pelota: ese no la frena
  if (esXL && mundo.materiales[triangulo] !== Mat.PISO) {
    cercanoTri(mundo.triangulos, triangulo * 9, p.x, p.y - deMas, p.z);
    if (p.y - deMas - cerca.y < r * 0.5 && cerca.y > p.y - r + 0.06) {
      return p.y - deMas;
    }
  }

  cercanoTri(mundo.triangulos, triangulo * 9, p.x, p.y, p.z);
  return p.y;
}
function buscarContacto(tramo: Tramo, lista: ArrayLike<number>): boolean {
  const { mundo, bola, copa } = tramo;
  const p = bola.p;
  let menor = bola.r * bola.r;
  let hay = false;
  for (let k = 0; k < lista.length; k++) {
    const triangulo = lista[k];
    const altura = acercarATriangulo(tramo, triangulo);
    const dx = p.x - cerca.x;
    const dy = altura - cerca.y;
    const dz = p.z - cerca.z;
    const distancia2 = dx * dx + dy * dy + dz * dz;
    if (distancia2 >= menor) {
      continue;
    }

    const material = mundo.materiales[triangulo];
    if (
      material === Mat.PISO &&
      copa >= 0 &&
      Math.hypot(cerca.x - mundo.hoyos[copa].x, cerca.z - mundo.hoyos[copa].z) < MEDIDAS.RADIO_HOYO
    ) {
      continue;
    }

    menor = distancia2;
    hay = true;
    contacto.x = cerca.x;
    contacto.y = cerca.y;
    contacto.z = cerca.z;
    contacto.material = material;
    contacto.altura = altura;
  }

  contacto.distancia2 = menor;
  return hay && menor >= 1e-12;
}
/** Pisos y paredes: resuelve siempre el contacto más hundido primero */
export function chocarTriangulos(tramo: Tramo, celdas: ArrayLike<number>[]) {
  const { mundo, bola } = tramo;
  const { p, v, r } = bola;
  const columna = Math.floor(p.x - mundo.celdasX);
  const fila = Math.floor(p.z - mundo.celdasZ);
  if (columna < 0 || fila < 0 || columna >= mundo.columnas || fila >= mundo.filas) {
    return;
  }

  const lista = celdas[fila * mundo.columnas + columna];
  for (let vuelta = 0; vuelta < 4 && buscarContacto(tramo, lista); vuelta++) {
    const distancia = Math.sqrt(contacto.distancia2);
    const n = {
      x: (p.x - contacto.x) / distancia,
      y: (contacto.altura - contacto.y) / distancia,
      z: (p.z - contacto.z) / distancia
    };
    const hundida = r - distancia;
    p.x += n.x * hundida;
    p.y += n.y * hundida;
    p.z += n.z * hundida;
    const vn = v.x * n.x + v.y * n.y + v.z * n.z;
    if (contacto.material === Mat.PISO && n.y > 0.4) {
      tramo.tocaPiso = true;
      tramo.derecho = Math.min(tramo.derecho, n.y);
      if (vn < 0) {
        apoyar(tramo, n, vn);
      }

      continue;
    }

    tramo.tocaAlgo = true;
    if (n.y < 0.4) {
      tramo.paredX = n.x;
      tramo.paredZ = n.z;
    }

    if (vn < 0) {
      chocarPared(tramo, n, vn);
    }
  }
}
/** Llega al piso: pica si viene cayendo; si no, sigue la pendiente sin perder velocidad */
function apoyar({ bola, aviso }: Tramo, n: V3, vn: number) {
  const { v, mods } = bola;
  const donde = { x: contacto.x, y: contacto.y, z: contacto.z };
  const antes = Math.hypot(v.x, v.y, v.z);
  if (-vn <= 1.6 || -vn / antes <= 0.3) {
    v.x -= vn * n.x;
    v.y -= vn * n.y;
    v.z -= vn * n.z;
    const despues = Math.hypot(v.x, v.y, v.z);
    if (vn < -0.3 && antes > 2.5 && despues > 0) {
      const recupera = Math.min(1.08, antes / despues);
      v.x *= recupera;
      v.y *= recupera;
      v.z *= recupera;
    }

    return;
  }

  // al aterrizar de un salto pierde algo de envión
  if (bola.acelerador === -2) {
    bola.acelerador = -1;
    v.x *= 0.8;
    v.z *= 0.8;
    bola.w.x *= 0.8;
    bola.w.z *= 0.8;
  }

  if (mods.sticky) {
    parar(v);
    aviso({ tipo: 'pegote', p: donde, pared: false });
    return;
  }

  // pica y el roce le cambia el giro
  const pique = mods.zany ? 0.82 : FISICA.PIQUE;
  roce(bola, n.x, n.y, n.z, 0.32 * (1 + pique) * -vn);
  const vm = v.x * n.x + v.y * n.y + v.z * n.z;
  v.x -= vm * n.x + vn * pique * n.x;
  v.y -= vm * n.y + vn * pique * n.y;
  v.z -= vm * n.z + vn * pique * n.z;
  aviso({ tipo: 'pique', p: donde, fuerza: -vn });
}
function chocarPared({ mundo, bola, entorno, aviso }: Tramo, n: V3, vn: number) {
  const { p, v, mods } = bola;
  const donde = { x: contacto.x, y: contacto.y, z: contacto.z };
  if (mods.sticky) {
    parar(v);
    aviso({ tipo: 'pegote', p: donde, pared: false });
  } else if (entorno.moco && n.y < 0.5) {
    // Sticky Walls
    v.x = (v.x - vn * n.x) * 0.12 - vn * 0.05 * n.x;
    v.z = (v.z - vn * n.z) * 0.12 - vn * 0.05 * n.z;
    if (v.y > 0) {
      v.y = 0;
    }

    if (vn < -0.5) {
      aviso({ tipo: 'pegote', p: donde, pared: true });
    }

    rodar(bola);
  } else {
    rebotarEnPared(bola, n, vn);
    if (vn < -0.5) {
      aviso({ tipo: 'rebote', p: donde, fuerza: -vn });
    }
  }

  // no se queda arriba de una pared. En el filo de un piso, en cambio, tiene que poder caerse
  if (n.y > 0.5 && contacto.material !== Mat.BORDE) {
    v.x += Number.isNaN(suelo(mundo, p.x + 0.5, p.z)) ? -1.2 : 1.2;
  }
}
function rebotarEnPared(bola: Bola, n: V3, vn: number) {
  const { v, mods } = bola;
  let rebote = FISICA.REBOTE;
  if (mods.zany) {
    rebote = bola.t < 6 ? 0.9 + Math.random() * 0.35 : 0.5;
  }

  v.x = (v.x - vn * n.x) * FISICA.CONSERVA_AL_ROZAR - vn * rebote * n.x;
  v.y = (v.y - vn * n.y) * FISICA.CONSERVA_AL_ROZAR - vn * rebote * n.y;
  v.z = (v.z - vn * n.z) * FISICA.CONSERVA_AL_ROZAR - vn * rebote * n.z;
  // Zany Ball sale para cualquier lado
  if (mods.zany && vn < -1) {
    const desvio = (Math.random() - 0.5) * 0.9;
    girar(v, Math.cos(desvio), Math.sin(desvio));
  }

  const rapidez = Math.hypot(v.x, v.z);
  if (rapidez > 24) {
    v.x *= 24 / rapidez;
    v.z *= 24 / rapidez;
  }

  if (n.y < 0.5) {
    rodar(bola, 0.92);
  }
}
/** Apretada entre un bumper, un aspa o un bloque móvil y una pared: nunca termina del otro lado */
export function sacarDeLaPared({ mundo, bola, deMas, antesX, antesZ }: Tramo) {
  const { p, v, r } = bola;
  for (const caja of mundo.cajas) {
    if (p.y - deMas > caja.y + caja.alto || p.y < caja.y - 0.3) {
      continue;
    }

    const [u, w] = enCaja(caja, p.x, p.z);
    if (Math.abs(u) >= caja.ancho / 2 || Math.abs(w) >= caja.largo / 2) {
      continue;
    }

    const [antesU, antesW] = enCaja(caja, antesX, antesZ);
    if (Math.abs(antesU) < caja.ancho / 2 && Math.abs(antesW) < caja.largo / 2) {
      const saleU = (caja.ancho / 2 - Math.abs(u) + r) * (Math.sign(u) || 1);
      const saleW = (caja.largo / 2 - Math.abs(w) + r) * (Math.sign(w) || 1);
      const [x1, z1] = enCaja({ x: 0, z: 0, giro: caja.giro }, 1, 0);
      const [x2, z2] = enCaja({ x: 0, z: 0, giro: caja.giro }, 0, 1);
      const porU = Math.abs(saleU) < Math.abs(saleW);
      p.x += porU ? x1 * saleU : z1 * saleW;
      p.z += porU ? x2 * saleU : z2 * saleW;
    } else {
      p.x = antesX;
      p.z = antesZ;
    }

    v.x *= -0.5;
    v.z *= -0.5;
    rodar(bola);
    return;
  }
}
