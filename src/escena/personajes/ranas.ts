/* Ranas que saltan de una torre a otra cercana y descansan inflando el buche */
import * as THREE from 'three';
import { giro, mezcla } from '../../comun/numeros';
import type { V3 } from '../../comun/tipos';
import { GESTO, ponerCara } from './cara';
import type { Sorteo } from './nacer';
import type { Cuadro } from './tipos';
import type { Tropa } from './tropa';

const { sin, min, sqrt } = Math;
const COLORES = ['#7bba6a', '#e69b57', '#31b8a0', '#9c7fd6'];

/** Una rana, quieta o en pleno salto */
export interface Rana {
  desde: V3;
  hasta: V3;
  /** cuánto lleva del salto, de 0 a 1. En 1 está quieta */
  avance: number;
  dura: number;
  /** segundos que faltan para el próximo salto */
  espera: number;
  tamano: number;
  giro: number;
  fase: number;
  color: string;
}

/** Las ranas de una cancha y los lugares donde pueden parar */
export interface Charca {
  pistas: V3[];
  ranas: Rana[];
}

const MUNDO = new THREE.Matrix4();
const cuerpo = new THREE.Matrix4();

/** Las ranas de una cancha y las torres en las que se pueden parar */
export function poblarCharca(pistas: V3[], sorteo: Sorteo): Charca {
  const ranas: Rana[] = [];
  const cuantas = min(COLORES.length, pistas.length - 1);
  for (let i = 0; i < cuantas; i++) {
    const pista = pistas[(i * 2) % pistas.length];
    ranas.push({
      desde: pista,
      hasta: pista,
      avance: 1,
      dura: 1,
      espera: 1 + sorteo.azar() * 5,
      tamano: 1.5 + sorteo.azar() * 0.5,
      giro: sorteo.azar() * 6,
      fase: sorteo.azar() * 9,
      color: COLORES[i]
    });
  }

  return { pistas, ranas };
}

/** Elige una de las tres pistas libres más cercanas */
function saltar(rana: Rana, { pistas, ranas }: Charca) {
  const cercanas = pistas
    .filter(punto => punto !== rana.hasta && !ranas.some(otra => otra !== rana && otra.hasta === punto))
    .map(pista => ({ pista, lejos: Math.hypot(pista.x - rana.hasta.x, pista.z - rana.hasta.z) }))
    .sort((a, b) => a.lejos - b.lejos)
    .slice(0, 3);
  rana.desde = rana.hasta;
  if (!cercanas.length) {
    rana.espera = 3;
    return;
  }

  const { pista, lejos } = cercanas[(Math.random() * cercanas.length) | 0];
  rana.hasta = pista;
  rana.dura = 0.7 + lejos * 0.035;
  rana.avance = 0;
}

function pasarElTiempo(rana: Rana, charca: Charca, dt: number) {
  if (rana.avance < 1) {
    rana.avance = min(1, rana.avance + dt / rana.dura);
    if (rana.avance === 1) {
      rana.espera = 2 + Math.random() * 6;
    }

    return;
  }

  rana.espera -= dt;
  if (rana.espera < 0 && dt) {
    saltar(rana, charca);
  }
}

/** Un cuadro de una rana: descansa o salta */
export function actualizarRana(rana: Rana, charca: Charca, tropa: Tropa, { dt, reloj }: Cuadro) {
  pasarElTiempo(rana, charca, dt);
  const { desde, hasta, avance, tamano, color } = rana;
  const t = reloj + rana.fase;
  const vuela = avance < 1;
  const dx = hasta.x - desde.x;
  const dz = hasta.z - desde.z;
  const altura = (2 + Math.hypot(dx, dz) * 0.22) * 4 * avance * (1 - avance);
  if (vuela) {
    rana.giro = giro(rana.giro, Math.atan2(dx, dz), min(1, dt * 12));
  }

  // se agacha antes de saltar y se estira en el aire
  const seAgacha = !vuela && rana.espera < 0.3 ? 1 - rana.espera / 0.3 : 0;
  const estira = vuela ? 1.12 : 1 - seAgacha * 0.3 + sin(t * 2.6) * 0.02;
  const patas = vuela ? min(1, avance * 6, (1 - avance) * 6) : 0;
  const ancho = tamano / sqrt(estira);
  tropa.ubicar(cuerpo, MUNDO, {
    x: mezcla(desde.x, hasta.x, avance),
    y: mezcla(desde.y, hasta.y, avance) + altura,
    z: mezcla(desde.z, hasta.z, avance),
    rx: vuela ? (avance - 0.5) * 1.1 : 0,
    ry: rana.giro,
    tamano: [ancho, tamano * estira, ancho]
  });
  tropa.poner('rana', cuerpo, {}, color);
  tropa.poner('ranaDet', cuerpo);
  for (const lado of [1, -1]) {
    tropa.poner(
      'ranaPata',
      cuerpo,
      { x: lado * 0.28, y: 0.17 - patas * 0.06, z: -0.08 - patas * 0.2, rx: patas * 1.5, ry: lado * 0.35 },
      color
    );
    tropa.poner(
      'ranaMano',
      cuerpo,
      { x: lado * 0.19, y: 0.2, z: 0.2, rx: -patas * 1.3, rz: lado * 0.22 },
      color
    );
  }

  ponerCara(
    tropa,
    cuerpo,
    {
      ojos: 2,
      separacion: 0.175,
      y: 0.565,
      z: 0.19,
      giro: 0.22,
      tamano: 0.84,
      colorParpado: color,
      boca: { y: 0, z: 0 }
    },
    { ...GESTO, parpado: sin(t * 1.6) > 0.97 ? 1 : 0, miraX: sin(t * 0.6) }
  );
}
