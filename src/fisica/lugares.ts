/* Dónde puede quedarse quieta una pelota, y a dónde se la corre si no puede */

import type { V3 } from '../comun/tipos';
import { FISICA } from '../configuracion/fisica';
import { MEDIDAS } from '../configuracion/medidas';
import { distSeg, enCaja } from '../mundo/geometria';
import { celdasDe, Mat } from '../mundo/malla';
import { posMovil } from '../mundo/mecanismos';
import { distNav } from '../mundo/navegar';
import { suelo } from '../mundo/suelo';
import type { Mundo } from '../mundo/tipos';
import type { Bola } from './tipos';
import { cerca, cercanoTri } from './triangulo';

/** ¿Alguna de estas cosas está a menos de `distancia` de (x, z)? */
const hayCerca = (cosas: { x: number; z: number }[], x: number, z: number, distancia: number) =>
  cosas.some(cosa => Math.hypot(cosa.x - x, cosa.z - z) < distancia);

/** Un lugar donde nada la va a molestar: sin aspas, pendientes, bumpers, hoyos ni bordes abiertos al lado */
const esTranquilo = (mundo: Mundo, x: number, z: number, altura: number) => {
  const y = suelo(mundo, x, z, altura + 0.5);
  return (
    Math.abs(y - altura) < 0.7 &&
    !barrido(mundo, x, z, y) &&
    !enRampa(mundo, { x, y, z }) &&
    !hayCerca(mundo.bumpers, x, z, MEDIDAS.RADIO_BUMPER + MEDIDAS.RADIO_PELOTA + 0.05) &&
    !hayCerca(mundo.hoyos, x, z, MEDIDAS.RADIO_HOYO + MEDIDAS.RADIO_PELOTA) &&
    !mundo.costados.some(
      ({ pared, a, b }) => !pared && distSeg(x, z, a.x, a.z, b.x, b.z) < MEDIDAS.RADIO_PELOTA + 0.1
    )
  );
};

/** ¿Está arriba de un saltador o de un portal? */
export const enUnMecanismo = (mundo: Mundo, x: number, z: number) =>
  hayCerca(mundo.trampolines, x, z, MEDIDAS.RADIO_TRAMPOLIN + 0.1) ||
  hayCerca(mundo.portales, x, z, MEDIDAS.RADIO_PORTAL + 0.1);

/** Punto libre del recorrido más cercano a (x, z). Con la altura y, además queda lejos de aspas, bloques, bumpers y rampas */
export function lugarLibre(mundo: Mundo, x: number, z: number, y = NaN): V3 {
  const { nav } = mundo;
  let menor = Infinity;
  let mejorX = mundo.salida.x;
  let mejorZ = mundo.salida.z;
  for (let celda = 0; celda < nav.distancias.length; celda++) {
    if (nav.distancias[celda] === Infinity) {
      continue;
    }

    const suX = nav.x0 + (celda % nav.columnas) * nav.lado;
    const suZ = nav.z0 + ((celda / nav.columnas) | 0) * nav.lado;
    const distancia = Math.hypot(suX - x, suZ - z);
    if (
      distancia < menor &&
      !enUnMecanismo(mundo, suX, suZ) &&
      (Number.isNaN(y) || esTranquilo(mundo, suX, suZ, y))
    ) {
      menor = distancia;
      mejorX = suX;
      mejorZ = suZ;
    }
  }

  return { x: mejorX, y: suelo(mundo, mejorX, mejorZ), z: mejorZ };
}

/** ¿Hay pendiente ahí? Una pelota quieta se tiene que ir para abajo */
export function enRampa(mundo: Mundo, { x, y, z }: V3): boolean {
  const altura = suelo(mundo, x, z, y + 0.1);
  if (Number.isNaN(altura)) {
    return false;
  }

  // se compara con la altura del piso cinco centímetros para cada lado
  const CERCA = 0.05;
  let pendiente = 0;
  for (const [dx, dz] of [
    [CERCA, 0],
    [-CERCA, 0],
    [0, CERCA],
    [0, -CERCA]
  ]) {
    const alLado = suelo(mundo, x + dx, z + dz, y + 0.1);
    const diferencia = Math.abs(alLado - altura);
    // más de 6 cm de golpe es un escalón, no una pendiente
    if (!Number.isNaN(alLado) && diferencia < 0.06) {
      pendiente = Math.max(pendiente, diferencia / CERCA);
    }
  }

  return pendiente > FISICA.PENDIENTE_MINIMA * 1.5;
}

/** ¿Un aspa o un bloque que se desliza está llegando a esta pelota quieta? Es el mismo contacto que resuelve la física,
    pero solo cuenta si viene hacia ella */
export function laEmpujan(mundo: Mundo, bola: Bola, t: number): boolean {
  return (
    mundo.aspas.some(aspa => laAlcanzaElAspa(aspa, bola, t)) ||
    mundo.moviles.some(movil => laAlcanzaElMovil(movil, bola, t))
  );
}

function laAlcanzaElAspa(aspa: Mundo['aspas'][number], { p, r }: Bola, t: number): boolean {
  const dx = p.x - aspa.x;
  const dz = p.z - aspa.z;
  // una XL se mide como si fuera de las comunes, apoyada en el mismo piso
  const deMas = Math.max(0, r - MEDIDAS.RADIO_PELOTA);
  const contacto = MEDIDAS.RADIO_ASPA + r;
  if (
    Math.hypot(dx, dz) > aspa.largo + contacto ||
    Math.abs(p.y - deMas - aspa.y - MEDIDAS.ALTO_ASPA) > 0.55
  ) {
    return false;
  }

  for (let brazo = 0; brazo < aspa.brazos; brazo++) {
    const angulo = aspa.fase + aspa.velocidad * t + (brazo * Math.PI * 2) / aspa.brazos;
    const haciaX = Math.cos(angulo);
    const haciaZ = -Math.sin(angulo);
    // el punto del brazo más cercano a la pelota, y de ahí a la pelota
    const largo = Math.max(0, Math.min(aspa.largo, dx * haciaX + dz * haciaZ));
    const ex = dx - haciaX * largo;
    const ez = dz - haciaZ * largo;
    const vieneHaciaElla = (-Math.sin(angulo) * ex - Math.cos(angulo) * ez) * aspa.velocidad * largo > 0;
    if (Math.hypot(ex, ez) < contacto && vieneHaciaElla) {
      return true;
    }
  }

  return false;
}

function laAlcanzaElMovil(movil: Mundo['moviles'][number], { p, r }: Bola, t: number): boolean {
  if (p.y - movil.y > movil.alto + r || p.y < movil.y - 0.3) {
    return false;
  }

  const ahora = posMovil(movil, t);
  const dx = p.x - ahora.x;
  const dz = p.z - ahora.z;
  if (Math.hypot(dx, dz) > Math.hypot(movil.ancho, movil.largo) / 2 + r) {
    return false;
  }

  // en las coordenadas del bloque: cuánto se sale la pelota de él, a lo ancho y a lo largo
  const coseno = Math.cos(movil.giro);
  const seno = Math.sin(movil.giro);
  const u = dx * coseno - dz * seno;
  const w = -dx * seno - dz * coseno;
  const afueraU = u - Math.max(-movil.ancho / 2, Math.min(movil.ancho / 2, u));
  const afueraW = w - Math.max(-movil.largo / 2, Math.min(movil.largo / 2, w));
  const distancia = Math.hypot(afueraU, afueraW);
  if (distancia >= r) {
    return false;
  }

  const estaAdentro = distancia < 1e-6;
  const vieneHaciaElla =
    ahora.vx * (afueraU * coseno - afueraW * seno) + ahora.vz * (-afueraU * seno - afueraW * coseno) > 0;
  return estaAdentro || vieneHaciaElla;
}

/** Hasta dónde llegan las aspas y los bloques: ahí una pelota quieta no puede esperar tranquila */
export function barrido(mundo: Mundo, x: number, z: number, y: number, r = MEDIDAS.RADIO_PELOTA): boolean {
  const margen = r + MEDIDAS.RADIO_ASPA + 0.12;
  const llegaUnAspa = mundo.aspas.some(
    aspa => Math.abs(y - aspa.y) < 0.6 && Math.hypot(aspa.x - x, aspa.z - z) < aspa.largo + margen
  );
  if (llegaUnAspa) {
    return true;
  }

  return mundo.moviles.some(movil => {
    if (Math.abs(y - movil.y) > 0.6) {
      return false;
    }

    // el bloque en 13 lugares de su recorrido, de una punta a la otra
    const coseno = Math.cos(movil.giro);
    const seno = Math.sin(movil.giro);
    for (let parte = -6; parte <= 6; parte++) {
      const dx = x - movil.x - (movil.recorridoX * parte) / 6;
      const dz = z - movil.z - (movil.recorridoZ * parte) / 6;
      if (
        Math.abs(dx * coseno - dz * seno) < movil.ancho / 2 + margen &&
        Math.abs(-dx * seno - dz * coseno) < movil.largo / 2 + margen
      ) {
        return true;
      }
    }

    return false;
  });
}

/** Si la pelota quedó en el aire, adentro de un muro o sobre una pared, la lleva al piso libre más cercano.
    Devuelve si la tuvo que correr */
export function acomodar(mundo: Mundo, bola: Bola): boolean {
  const { p, r } = bola;
  const y = suelo(mundo, p.x, p.z, p.y + 0.05);
  const estaApoyada = !Number.isNaN(y) && p.y - y < r + 0.1;
  if (estaApoyada && distNav(mundo.nav, p.x, p.z) < Infinity && !adentroDeUnaCaja(mundo, p)) {
    return false;
  }

  const lugar = lugarLibre(mundo, p.x, p.z);
  p.x = lugar.x;
  p.z = lugar.z;
  p.y = lugar.y + r;
  bola.portal = -1;
  return true;
}
export const adentroDeUnaCaja = (mundo: Mundo, { x, y, z }: V3) =>
  mundo.cajas.some(caja => {
    const [u, w] = enCaja(caja, x, z);
    return (
      Math.abs(u) < caja.ancho / 2 + MEDIDAS.RADIO_PELOTA - 0.03 &&
      Math.abs(w) < caja.largo / 2 + MEDIDAS.RADIO_PELOTA - 0.03 &&
      y < caja.y + caja.alto
    );
  });

/** Saca a una pelota quieta de adentro de paredes y pisos (al crecer con Super Size). De a un contacto por vuelta: el
    más hundido primero, porque al sacarla de uno puede quedar metida en otro */
export function despegar(mundo: Mundo, { p, r }: Bola) {
  for (let vuelta = 0; vuelta < 12; vuelta++) {
    const contacto = contactoMasHundido(mundo, p, r);
    if (!contacto) {
      return;
    }

    const { x, y, z, altura, distancia } = contacto;
    const empuje = (r - distancia) / distancia;
    p.x += (p.x - x) * empuje;
    p.y += (altura - y) * empuje;
    p.z += (p.z - z) * empuje;
  }
}
function contactoMasHundido(mundo: Mundo, p: V3, r: number) {
  const columna = Math.floor(p.x - mundo.celdasX);
  const fila = Math.floor(p.z - mundo.celdasZ);
  if (columna < 0 || fila < 0 || columna >= mundo.columnas || fila >= mundo.filas) {
    return null;
  }

  // contra las paredes, una XL choca a la altura de una pelota común
  const deMas = r > MEDIDAS.RADIO_HOYO ? r - MEDIDAS.RADIO_PELOTA : 0;
  let menor = r * r - 1e-6;
  let contacto: (V3 & { altura: number }) | null = null;
  for (const triangulo of celdasDe(mundo, r)[fila * mundo.columnas + columna]) {
    const altura = mundo.materiales[triangulo] === Mat.PISO ? p.y : p.y - deMas;
    cercanoTri(mundo.triangulos, triangulo * 9, p.x, altura, p.z);
    const distancia2 = (p.x - cerca.x) ** 2 + (altura - cerca.y) ** 2 + (p.z - cerca.z) ** 2;
    if (distancia2 < menor && distancia2 > 1e-10) {
      menor = distancia2;
      contacto = { x: cerca.x, y: cerca.y, z: cerca.z, altura };
    }
  }

  return contacto && { ...contacto, distancia: Math.sqrt(menor) };
}
