/* Choques contra bumpers, aspas y bloques que se mueven */

import type { V3 } from '../comun/tipos';
import { MEDIDAS } from '../configuracion/medidas';
import { posMovil } from '../mundo/mecanismos';
import type { Aspa } from '../mundo/tipos';
import { rodar } from './bola';
import { distanciaAPared } from './entradas';
import type { Tapon } from './entorno';
import type { Bola, Evento } from './tipos';
import { parar, rebotar, type Tramo } from './tramo';

/** Bumpers de la cancha y los que pusieron los jugadores */
export function chocarBumpers(tramo: Tramo) {
  const { mundo, entorno } = tramo;
  for (let i = 0; i < mundo.bumpers.length; i++) {
    chocarBumper(tramo, mundo.bumpers[i], p => ({ tipo: 'bumper', p, i }));
  }

  for (let i = entorno.puestos.length - 1; i >= 0; i--) {
    const puesto = entorno.puestos[i];
    if (puesto) {
      chocarBumper(tramo, puesto.p, p => ({ tipo: 'puesto', p, id: puesto.id }));
    }
  }
}
/** Qué parte de la velocidad devuelve una XL trabada: es una pelota, no un bumper */
const REBOTE_EN_TAPON = 0.35;
/** Una XL trabada tapa el hoyo: no se mueve, y la que llega rebota despacio y se queda afuera */
export function chocarTapones(tramo: Tramo) {
  for (const tapon of tramo.entorno.tapones) {
    if (tapon.de !== tramo.bola.de) {
      chocarTapon(tramo, tapon);
    }
  }
}
function chocarTapon(tramo: Tramo, { p: centro, r, boca }: Tapon) {
  const { p, v, r: suRadio } = tramo.bola;
  const dx = p.x - centro.x;
  const dz = p.z - centro.z;
  // rodando se tocan de costado; si viene por el aire, cuenta también cuánto más arriba está
  const arriba = p.y - boca > suRadio + 0.05 ? p.y - centro.y : 0;
  const distancia = Math.hypot(dx, arriba, dz);
  const contacto = r + suRadio;
  // la que ya estaba cayendo cuando llegó la XL sigue de largo
  const yaEntraba = Math.hypot(dx, dz) < MEDIDAS.RADIO_HOYO && p.y - boca < suRadio * 0.4;
  if (distancia >= contacto || distancia < 1e-6 || yaEntraba) {
    return;
  }

  tramo.tocaAlgo = true;
  const [nx, ny, nz] = [dx / distancia, arriba / distancia, dz / distancia];
  // si estaba muy adentro sale de a poco, no de un salto
  const sale = Math.min(contacto - distancia, 0.1);
  p.x += nx * sale;
  p.y += ny * sale;
  p.z += nz * sale;
  const contraElla = -(v.x * nx + v.y * ny + v.z * nz);
  if (contraElla <= 0) {
    return;
  }

  const devuelve = contraElla * (1 + REBOTE_EN_TAPON);
  v.x += nx * devuelve;
  v.y += ny * devuelve;
  v.z += nz * devuelve;
  if (contraElla > 0.5) {
    tramo.aviso({ tipo: 'tapon', p: { ...p }, fuerza: contraElla });
  }
}
function chocarBumper(tramo: Tramo, centro: V3, evento: (p: V3) => Evento) {
  const { bola, aviso } = tramo;
  const { p, v } = bola;
  const dx = p.x - centro.x;
  const dz = p.z - centro.z;
  const distancia = Math.hypot(dx, dz);
  const contacto = MEDIDAS.RADIO_BUMPER + bola.r;
  if (
    distancia >= contacto ||
    distancia < 1e-6 ||
    p.y - centro.y > MEDIDAS.ALTO_BUMPER + bola.r ||
    p.y < centro.y - 0.2
  ) {
    return;
  }

  tramo.tocaAlgo = true;
  const nx = dx / distancia;
  const nz = dz / distancia;
  p.x = centro.x + nx * contacto;
  p.z = centro.z + nz * contacto;
  const vn = v.x * nx + v.z * nz;
  if (vn >= 0) {
    return;
  }

  if (bola.mods.sticky) {
    parar(v);
    aviso({ tipo: 'pegote', p: { ...p }, pared: false });
    return;
  }

  // cada empujón seguido es más flojo: así no queda rebotando para siempre
  const velocidadDeSalida = Math.max(-vn * 0.95, 9 * Math.pow(0.84, bola.empujes));
  v.x += (velocidadDeSalida - vn) * nx;
  v.z += (velocidadDeSalida - vn) * nz;
  rodar(bola);
  bola.empujes++;
  aviso(evento({ x: centro.x + nx * MEDIDAS.RADIO_BUMPER, y: p.y, z: centro.z + nz * MEDIDAS.RADIO_BUMPER }));
}
/** Aspas: cápsulas que giran con el reloj del hoyo */
export function chocarAspas(tramo: Tramo, reloj: number) {
  const { mundo, bola, deMas } = tramo;
  const p = bola.p;
  for (const aspa of mundo.aspas) {
    const dx = p.x - aspa.x;
    const dz = p.z - aspa.z;
    const distancia = Math.hypot(dx, dz);
    if (distancia > aspa.largo + 1 || Math.abs(p.y - deMas - aspa.y - MEDIDAS.ALTO_ASPA) > 0.55) {
      continue;
    }

    tramo.tocaAlgo = true;
    chocarEje(tramo, aspa, dx, dz, distancia);
    for (let i = 0; i < aspa.brazos; i++) {
      chocarBrazo(tramo, aspa, aspa.fase + aspa.velocidad * reloj + (i * Math.PI * 2) / aspa.brazos, dx, dz);
    }
  }
}
function chocarEje({ bola, aviso }: Tramo, aspa: Aspa, dx: number, dz: number, distancia: number) {
  const { p, v } = bola;
  const contacto = MEDIDAS.RADIO_EJE + bola.r;
  if (distancia >= contacto || distancia <= 1e-6) {
    return;
  }

  const nx = dx / distancia;
  const nz = dz / distancia;
  const vn = v.x * nx + v.z * nz;
  p.x = aspa.x + nx * contacto;
  p.z = aspa.z + nz * contacto;
  if (vn < 0) {
    rebotar(v, vn, 1.7, nx, nz);
    rodar(bola);
    aviso({ tipo: 'rebote', p: { ...p }, fuerza: -vn });
  }
}
function chocarBrazo({ bola, aviso }: Tramo, aspa: Aspa, angulo: number, dx: number, dz: number) {
  const { p, v } = bola;
  const contacto = MEDIDAS.RADIO_ASPA + bola.r;
  const haciaX = Math.cos(angulo);
  const haciaZ = -Math.sin(angulo);
  const largo = Math.max(0, Math.min(aspa.largo, dx * haciaX + dz * haciaZ));
  const ex = p.x - aspa.x - haciaX * largo;
  const ez = p.z - aspa.z - haciaZ * largo;
  const distancia = Math.hypot(ex, ez);
  if (distancia >= contacto || distancia < 1e-6) {
    return;
  }

  const nx = ex / distancia;
  const nz = ez / distancia;
  p.x += nx * (contacto - distancia);
  p.z += nz * (contacto - distancia);
  // velocidad del punto de contacto: giro antihorario visto desde arriba
  const suVx = -Math.sin(angulo) * aspa.velocidad * largo;
  const suVz = -Math.cos(angulo) * aspa.velocidad * largo;
  const vn = (v.x - suVx) * nx + (v.z - suVz) * nz;
  if (vn < 0) {
    rebotar(v, vn, bola.mods.sticky ? 1 : 1.6, nx, nz);
    rodar(bola);
    if (vn < -0.8) {
      aviso({ tipo: 'aspa', p: { ...p }, fuerza: -vn });
    }
  }
}
/** Bloques que se deslizan */
export function chocarBloques(tramo: Tramo, reloj: number) {
  const { mundo, bola, esXL, aviso } = tramo;
  const { p, v, r } = bola;
  for (const movil of mundo.moviles) {
    if (p.y - movil.y > movil.alto + r || p.y < movil.y - 0.3) {
      continue;
    }

    const ahora = posMovil(movil, reloj);
    const dx = p.x - ahora.x;
    const dz = p.z - ahora.z;
    if (Math.hypot(dx, dz) > Math.hypot(movil.ancho, movil.largo) / 2 + r) {
      continue;
    }

    const coseno = Math.cos(movil.giro);
    const seno = Math.sin(movil.giro);
    const lado = contraRectangulo(
      movil.ancho / 2,
      movil.largo / 2,
      dx * coseno - dz * seno,
      -dx * seno - dz * coseno,
      r
    );
    if (!lado) {
      continue;
    }

    const nx = lado.u * coseno - lado.w * seno;
    const nz = -lado.u * seno - lado.w * coseno;
    // la XL no entra entre el bloque y la pared: se queda apretada hasta que el bloque vuelve
    if (esXL && nx * tramo.paredX + nz * tramo.paredZ < -0.3) {
      v.x = v.z = 0;
      continue;
    }

    if (laAplasta(tramo, nx, nz, lado.hundida)) {
      escurrir(bola, { x: nx, z: nz }, dx * -nz + dz * nx, Math.hypot(ahora.vx, ahora.vz));
      continue;
    }

    p.x += nx * lado.hundida;
    p.z += nz * lado.hundida;
    const vn = (v.x - ahora.vx) * nx + (v.z - ahora.vz) * nz;
    if (vn < 0) {
      rebotar(v, vn, bola.mods.sticky ? 1 : 1.66, nx, nz);
      rodar(bola);
      if (vn < -0.8) {
        aviso({ tipo: 'aspa', p: { ...p }, fuerza: -vn });
      }
    }
  }
}
/** Apretada entre un bloque y una pared, se escurre para el costado que le queda más cerca, a la velocidad del bloque.
    empuje: hacia dónde va el bloque. corrida: cuánto está hacia un costado del centro del bloque */
function escurrir(bola: Bola, empuje: { x: number; z: number }, corrida: number, rapidez: number) {
  const costado = corrida < 0 ? -1 : 1;
  bola.v.x = -empuje.z * costado * rapidez;
  bola.v.z = empuje.x * costado * rapidez;
  rodar(bola);
}
/** ¿El bloque la está empujando derecho contra una pared? Rebotando entre los dos ganaba velocidad en cada ida y vuelta, y
    salía disparada de la cancha.
    Mira todo el recorrido del empujón y no solo dónde termina: puede quedar del otro lado de una pared finita */
function laAplasta({ mundo, bola: { p, r } }: Tramo, nx: number, nz: number, hundida: number): boolean {
  const antes = distanciaAPared(mundo, p.x, p.z, p.y);
  if (antes - hundida >= r) {
    return false; // no llega a ninguna
  }

  const miradas = Math.ceil(hundida / (r / 4));
  for (let i = 1; i <= miradas; i++) {
    const avanzo = (hundida * i) / miradas;
    const ahora = distanciaAPared(mundo, p.x + nx * avanzo, p.z + nz * avanzo, p.y);
    if (ahora < r - 0.01 && antes - ahora > avanzo * 0.7) {
      return true;
    }
  }

  return false;
}
/** Un círculo de radio r en (u, w) contra un rectángulo centrado: hacia dónde sale y cuánto está metido */
function contraRectangulo(medioAncho: number, medioLargo: number, u: number, w: number, r: number) {
  const afueraU = u - Math.max(-medioAncho, Math.min(medioAncho, u));
  const afueraW = w - Math.max(-medioLargo, Math.min(medioLargo, w));
  const distancia = Math.hypot(afueraU, afueraW);
  if (distancia >= r) {
    return null;
  }

  // el centro ya está adentro: sale por el lado que le queda más cerca
  if (distancia < 1e-6) {
    const faltaEnU = medioAncho - Math.abs(u);
    const faltaEnW = medioLargo - Math.abs(w);
    const porU = faltaEnU < faltaEnW;
    return {
      u: porU ? Math.sign(u) || 1 : 0,
      w: porU ? 0 : Math.sign(w) || 1,
      hundida: r + Math.min(faltaEnU, faltaEnW)
    };
  }

  return { u: afueraU / distancia, w: afueraW / distancia, hundida: r - distancia };
}
