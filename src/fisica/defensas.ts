/* Lo que defiende un hoyo en el modo Último Hoyo: el guardián, que es una columna, y el escudo, una pared redonda que gira
   alrededor de la copa con un solo hueco. A la pelota del dueño no la tocan: sus propias defensas la dejan pasar, y rodando
   pasa por arriba de su hoyo */

import type { V3 } from '../comun/tipos';
import type { Copa } from '../mundo/tipos';
import { rodar } from './bola';
import { rebotar, type Tramo } from './tramo';

/** Un guardián en pie */
export interface Columna extends V3 {
  /** de qué jugador es */
  de: number;
  radio: number;
}
/** Un escudo */
export interface Escudo extends V3 {
  de: number;
  radio: number;
  grosor: number;
  /** la mitad de la abertura, en radianes. 0 = cerrado del todo, π = no queda pared */
  hueco: number;
  /** radianes por segundo, y dónde está el medio del hueco cuando el reloj marca 0 */
  giro: number;
  fase: number;
}
export interface Defensas {
  columnas: Columna[];
  escudos: Escudo[];
}

/** Qué tan alta es la pared del escudo: una pelota en el aire le puede pasar por arriba */
export const ALTO_ESCUDO = 0.5;
/** Cuánto devuelve cada uno: 1 = la pelota queda pegada, 2 = rebota con toda la velocidad que traía */
const REBOTE = { guardian: 1.75, escudo: 1.6 };

/** Más despacio que esto, el dueño también se cae en su hoyo: nadie se puede quedar parado ahí arriba */
const PASA_DE_LARGO = 1.5;

/** Hacia dónde mira el hueco en ese momento, en radianes */
export const anguloDelHueco = ({ fase, giro }: Escudo, reloj: number) => fase + giro * reloj;

export function chocarDefensas(tramo: Tramo, reloj: number) {
  const { defensas } = tramo.entorno;
  if (!defensas) {
    return;
  }

  const { de } = tramo.bola;
  for (const columna of defensas.columnas) {
    if (columna.de !== de) {
      chocarColumna(tramo, columna);
    }
  }

  for (const escudo of defensas.escudos) {
    if (escudo.de !== de) {
      chocarEscudo(tramo, escudo, reloj);
    }
  }
}

/** Desde la base, su hoyo queda justo adelante: si se lo tragara, arruinaría los tiros más comunes */
export function pasarSobreElPropio({ bola, entorno }: Tramo, copa: Copa): boolean {
  const { p, v, r, de } = bola;
  const esSuyo = entorno.defensas?.escudos.some(q => q.de === de && q.x === copa.x && q.z === copa.z);
  const altura = copa.y + r;
  if (!esSuyo || Math.hypot(v.x, v.z) < PASA_DE_LARGO || p.y < altura - r) {
    return false;
  }

  p.y = Math.max(p.y, altura);
  v.y = Math.max(v.y, 0);
  return true;
}

function chocarColumna(tramo: Tramo, columna: Columna) {
  const { p, r } = tramo.bola;
  const dx = p.x - columna.x;
  const dz = p.z - columna.z;
  const distancia = Math.hypot(dx, dz);
  const contacto = columna.radio + r;
  if (distancia >= contacto || distancia < 1e-6) {
    return;
  }

  const nx = dx / distancia;
  const nz = dz / distancia;
  p.x = columna.x + nx * contacto;
  p.z = columna.z + nz * contacto;
  const fuerza = devolver(tramo, nx, nz, REBOTE.guardian);
  if (fuerza > 0) {
    tramo.aviso({ tipo: 'guardian', p: { ...p }, de: columna.de, fuerza });
  }
}

function chocarEscudo(tramo: Tramo, escudo: Escudo, reloj: number) {
  const { p, r } = tramo.bola;
  const dx = p.x - escudo.x;
  const dz = p.z - escudo.z;
  const distancia = Math.hypot(dx, dz);
  const contacto = escudo.grosor + r;
  const pasaPorArriba = p.y - r > escudo.y + ALTO_ESCUDO;
  if (Math.abs(distancia - escudo.radio) >= contacto || distancia < 1e-6 || pasaPorArriba) {
    return;
  }

  const giro = Math.atan2(-dz, dx) - anguloDelHueco(escudo, reloj);
  const separada = Math.abs(Math.atan2(Math.sin(giro), Math.cos(giro)));
  // tiene que pasar la pelota entera, no solo su centro
  const loQueOcupa = Math.asin(Math.min(1, r / escudo.radio));
  if (escudo.hueco >= Math.PI || separada < escudo.hueco - loQueOcupa) {
    return;
  }

  // sale para el lado del que venía: si no, el escudo la podría meter solo
  const venia = Math.hypot(tramo.antesX - escudo.x, tramo.antesZ - escudo.z);
  const lado = venia < escudo.radio ? -1 : 1;
  const nx = (dx / distancia) * lado;
  const nz = (dz / distancia) * lado;
  const justo = Math.max(0, escudo.radio + lado * contacto);
  p.x = escudo.x + (dx / distancia) * justo;
  p.z = escudo.z + (dz / distancia) * justo;
  const fuerza = devolver(tramo, nx, nz, REBOTE.escudo);
  if (fuerza > 0) {
    tramo.aviso({ tipo: 'escudo', p: { ...p }, de: escudo.de, fuerza });
  }
}

/** Rebota si venía contra el choque. Devuelve con cuánta velocidad le pegó */
function devolver(tramo: Tramo, nx: number, nz: number, cuanto: number): number {
  const { bola } = tramo;
  const vn = bola.v.x * nx + bola.v.z * nz;
  tramo.tocaAlgo = true;
  if (vn >= 0) {
    return 0;
  }

  rebotar(bola.v, vn, cuanto, nx, nz);
  rodar(bola);
  return -vn;
}
