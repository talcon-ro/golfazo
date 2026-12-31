/* Dónde poner la cámara para que una pieza entre justa en su ficha */

import { bordes, caras } from '../../src/mapas/caras';
import { con, esCamino, esVista } from '../../src/mapas/piezas';
import type { Pieza } from '../../src/mapas/tipos';
import type { BufferGeometry } from 'three';
import { ADORNOS, geoAdorno, geoHojas } from '../../src/escena/adornos/adornos';
import { nadar } from '../../src/escena/anime/peces';

type Punto = [number, number, number];
/** Cuánto ocupa la pieza: medio ancho y alto. Alto 0: alcanza con mirar su base */
type Tamano = [radio: number, alto: number];

export const FOV = 34;
/** El segundo en que se dibuja lo que se mueve */
export const HORA_DE_LA_FOTO = 3;
/** Qué parte de la ficha ocupa el dibujo */
const MARGEN = 0.9;

function tamano(pieza: Pieza): Tamano {
  const completa = con(pieza);
  switch (pieza.t) {
    case 'muro':
      return [(completa.la / 2) * (completa.as ? 1.15 : 1), 0.5];
    case 'caja':
      return [Math.max(completa.an, completa.la) / 2, completa.al * (pieza.as ? 1.4 : 1)];
    case 'movil':
      return [2, 0.9];
    case 'aspa':
      return [2, 0.8];
    case 'ventilador':
      return [1.5, 2.2];
    case 'adorno':
      return [(ADORNOS[completa.q]?.radio ?? 1) * completa.s, 0];
    case 'torre':
      return [completa.an * 0.7, 0];
    case 'gente':
      return [1.5, 1.6];
    case 'hoyo':
      return pieza.mas ? [1, 0] : [0.9, 2.5];
    case 'negro':
      return [2.2, 0.4];
    case 'tornado':
      return [1.5, 2];
    case 'impulso':
      return [1.3, 0.2];
    case 'paso':
      return [1.5, 0.9];
    case 'salto':
      return [1, 0.5];
    case 'viento':
      return [1.4, 0.5];
    default:
      return [0.85, 0.7];
  }
}

/** Un pedazo de piso redondo y sin paredes para apoyar lo que va sobre la cancha */
export function pisoPara(pieza: Pieza): Pieza | null {
  if (esCamino(pieza) || esVista(pieza)) {
    return null;
  }

  const [radio] = tamano(pieza);
  const disco: Pieza = { i: 2, t: 'disco', x: 0, v: 0, h: 0, g: 0, r: Math.max(1.3, radio + 0.55), n: 32 };
  return { ...disco, ab: bordes(disco).map(borde => borde.nombre) };
}
/** Corre un camino para que su centro quede en el medio */
export function centrar(pieza: Pieza) {
  const puntos = caras(pieza).flatMap(cara => cara.puntos);
  const medio = (l: number[]) => (Math.min(...l) + Math.max(...l)) / 2;
  pieza.x = -medio(puntos.map(q => q[0]));
  pieza.v = -medio(puntos.map(q => q[1]));
}

/** Todo lo que tiene que entrar en la ficha */
function puntosParaVer(pieza: Pieza): Punto[] {
  if (esCamino(pieza)) {
    return caras(pieza).flatMap(cara =>
      cara.puntos.flatMap((q, k) => [-0.9, 0.45].map((y): Punto => [q[0], cara.alturas[k] + y, -q[1]]))
    );
  }

  return pieza.t === 'adorno' ? puntosDelAdorno(pieza) : puntosAlrededor(pieza);
}
function puntosDelAdorno(pieza: Pieza): Punto[] {
  const { anima } = ADORNOS[pieza.q!];
  const variante = pieza.c ?? 0;
  const hojas = geoHojas(pieza.q!, variante);
  const puntos = [...puntosDe(geoAdorno(pieza.q!, variante)), ...(hojas ? puntosDeHojas(hojas) : [])];
  // la carpa se dibuja nadando: hay que mirar a donde está en ese momento
  const pez = nadar({ x: 0, z: 0, giro: 0, variante, tamano: 1 }, HORA_DE_LA_FOTO);
  return puntos.map(([x, y, z]): Punto => {
    if (anima === 'vapor') {
      // sube y se agranda mientras se anima
      return [x * 1.15 + 0.65, y * 1.15 + 2, z * 1.15];
    }

    if (anima === 'nada') {
      const [c, s] = [Math.cos(pez.giro), Math.sin(pez.giro)];
      return [pez.x + x * c + z * s, y, pez.z - x * s + z * c];
    }

    return [x, y, z];
  });
}
const puntosDe = ({ attributes: { position } }: BufferGeometry) =>
  Array.from({ length: position.count }, (_, k): Punto => [
    position.getX(k),
    position.getY(k),
    position.getZ(k)
  ]);
/** De cada lámina, el centro y sus esquinas, abiertas como si mirara de frente */
const puntosDeHojas = ({ attributes: { position, esquina } }: BufferGeometry) =>
  puntosDe({ attributes: { position } } as unknown as BufferGeometry).map(([x, y, z], k): Punto => [
    x + esquina.getX(k) * 0.7,
    y + esquina.getY(k) * 0.7,
    z
  ]);
function puntosAlrededor(pieza: Pieza): Punto[] {
  const [radio, alto] = tamano(pieza);
  const esTorre = pieza.t === 'torre';
  const base = esTorre ? pieza.an! / 2 : (pisoPara(pieza)?.r ?? radio);
  const arriba = Math.min(base, Math.max(0.4, radio)) * 0.75;
  const puntos: Punto[] = [];
  for (let k = 0; k < 16; k++) {
    const a = (k * Math.PI) / 8;
    puntos.push([Math.cos(a) * base, esTorre ? -1 : -0.35, Math.sin(a) * base]);
    if (alto) {
      puntos.push([Math.cos(a) * arriba, alto, Math.sin(a) * arriba]);
    }
  }

  if (pieza.t === 'hoyo' && !pieza.mas) {
    puntos.push([1.3, 3.2, 0]);
  }

  if (pieza.t === 'gente') {
    puntos.push([0, 3, 0], [0, -1.6, 0]);
  }

  return puntos;
}

const CUESTAS = ['sube', 'baja', 'escalera', 'loma'];
const CHATAS = ['muro', 'impulso', 'negro', 'portal', 'aspa', 'movil', 'salto', 'salida', 'viento'];
/** Los caminos se miran casi desde arriba; las cuestas, de costado, para que se note cuánto suben */
function desdeDonde(pieza: Pieza, id: string): { yaw: number; pitch: number } {
  const deFrente = Math.PI / 2;
  if (CUESTAS.includes(id)) {
    return { yaw: deFrente - 0.85, pitch: 0.42 };
  }

  if (esCamino(pieza)) {
    return { yaw: deFrente, pitch: 0.98 };
  }

  if (CHATAS.includes(pieza.t) || pieza.mas || (pieza.t === 'adorno' && ADORNOS[pieza.q!].plano)) {
    return { yaw: deFrente - 0.5, pitch: 0.8 };
  }

  return { yaw: deFrente - 0.5, pitch: pieza.t === 'torre' ? 0.6 : 0.42 };
}

const escalar = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** La cámara que deja la pieza centrada y del tamaño de la ficha: la acerca y la corre de a poco hasta que entra justa */
export function encuadrar(p: Pieza, id: string) {
  const puntos = puntosParaVer(p);
  const { yaw, pitch } = desdeDonde(p, id);
  const cp = Math.cos(pitch);
  const adelante = [Math.cos(yaw) * cp, -Math.sin(pitch), -Math.sin(yaw) * cp];
  const largo = Math.hypot(adelante[0], adelante[2]);
  const derecha = [-adelante[2] / largo, 0, adelante[0] / largo];
  const arriba = [
    derecha[1] * adelante[2] - derecha[2] * adelante[1],
    derecha[2] * adelante[0] - derecha[0] * adelante[2],
    derecha[0] * adelante[1] - derecha[1] * adelante[0]
  ];
  const mitadDeLaFicha = Math.tan(((FOV / 2) * Math.PI) / 180) * MARGEN;
  const centro = [0, 0, 0];
  let dist = 12;
  for (let vuelta = 0; vuelta < 30; vuelta++) {
    const enPantalla = puntos.map(q => {
      const r = q.map((n, j) => n - centro[j]);
      const lejos = Math.max(0.1, dist + escalar(r, adelante));
      return [escalar(r, derecha) / lejos, escalar(r, arriba) / lejos];
    });
    const [x0, y0] = [0, 1].map(j => Math.min(...enPantalla.map(q => q[j])));
    const [x1, y1] = [0, 1].map(j => Math.max(...enPantalla.map(q => q[j])));
    for (let j = 0; j < 3; j++) {
      centro[j] += ((derecha[j] * (x0 + x1)) / 2 + (arriba[j] * (y0 + y1)) / 2) * dist;
    }

    dist *= Math.max(0.5, Math.min(2, Math.max(x1 - x0, y1 - y0) / 2 / mitadDeLaFicha));
  }

  return { x: centro[0], y: centro[1], z: centro[2], yaw, pitch, dist, fov: FOV };
}
