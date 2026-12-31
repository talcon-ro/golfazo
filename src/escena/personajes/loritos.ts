/* Bandadas de loritos: vuelan todos juntos de un pilar a otro y se posan cada uno en su esquina */
import * as THREE from 'three';
import { clamp, giro, mezcla } from '../../comun/numeros';
import type { V3 } from '../../comun/tipos';
import type { Sorteo } from './nacer';
import type { Cuadro } from './tipos';
import type { Tropa } from './tropa';

const { sin, cos, max, min, PI } = Math;
const PLUMAS = ['#6dbb74', '#df7973', '#5f9ee5', '#eac865', '#e084b2', '#2fbdaa'];

interface Lorito {
  /** en qué esquina del pilar se para */
  esquinaX: number;
  esquinaZ: number;
  fase: number;
  color: string;
  colorAla: string;
  lugar: V3;
  giro: number;
}

/** Unos loritos que vuelan siempre juntos */
export interface Bandada {
  desde: V3;
  hasta: V3;
  /** cuánto llevan del vuelo, de 0 a 1. En 1 están posados */
  avance: number;
  dura: number;
  espera: number;
  loritos: Lorito[];
}

/** Las bandadas de una cancha y los pilares donde pueden posarse */
export interface Cielo {
  perchas: V3[];
  bandadas: Bandada[];
}

const MUNDO = new THREE.Matrix4();
const cuerpo = new THREE.Matrix4();

const masClaro = (color: string) =>
  '#' + new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.28).getHexString();

function nuevoLorito(j: number, bandada: number, percha: V3, { azar }: Sorteo): Lorito {
  const esquinaX = (j & 1 ? 1 : -1) * (0.78 + azar() * 0.1);
  const esquinaZ = (j & 2 ? 1 : -1) * (0.78 + azar() * 0.1);
  const fase = azar() * 9;
  const color = PLUMAS[(bandada * 2 + ((azar() * 2) | 0)) % PLUMAS.length];
  return {
    esquinaX,
    esquinaZ,
    fase,
    color,
    colorAla: masClaro(color),
    lugar: { ...percha },
    giro: azar() * 6
  };
}

/** Hasta tres bandadas, cada una en su pilar */
export function poblarCielo(pilares: V3[], sorteo: Sorteo): Cielo {
  const perchas = pilares.map(punto => ({ ...punto }));
  const bandadas: Bandada[] = [];
  const cuantas = min(3, pilares.length >> 1);
  for (let i = 0; i < cuantas; i++) {
    const percha = perchas[(i * 3 + 1) % perchas.length];
    const espera = 2 + sorteo.azar() * 8;
    const loritos = Array.from({ length: 3 + (i % 2) }, (_, j) => nuevoLorito(j, i, percha, sorteo));
    bandadas.push({ desde: percha, hasta: percha, avance: 1, dura: 1, espera, loritos });
  }

  return { perchas, bandadas };
}

function despegar(bandada: Bandada, { perchas, bandadas }: Cielo) {
  const libres = perchas.filter(
    punto => punto !== bandada.hasta && !bandadas.some(otra => otra !== bandada && otra.hasta === punto)
  );
  bandada.desde = bandada.hasta;
  if (!libres.length) {
    bandada.espera = 5;
    return;
  }

  const { desde } = bandada;
  const hasta = libres[(Math.random() * libres.length) | 0];
  bandada.hasta = hasta;
  bandada.dura = 2.6 + Math.hypot(hasta.x - desde.x, hasta.z - desde.z) * 0.11;
  bandada.avance = 0;
}

/** Un cuadro de vuelo o de descanso */
export function actualizarBandada(bandada: Bandada, cielo: Cielo, tropa: Tropa, cuadro: Cuadro) {
  if (bandada.avance < 1) {
    bandada.avance = min(1, bandada.avance + cuadro.dt / bandada.dura);
    if (bandada.avance === 1) {
      bandada.espera = 6 + Math.random() * 10;
    }
  } else {
    bandada.espera -= cuadro.dt;
    if (bandada.espera < 0 && cuadro.dt) {
      despegar(bandada, cielo);
    }
  }

  for (const lorito of bandada.loritos) {
    actualizarLorito(lorito, bandada, tropa, cuadro);
  }
}

function actualizarLorito(
  lorito: Lorito,
  { desde, hasta, avance }: Bandada,
  tropa: Tropa,
  { dt, reloj }: Cuadro
) {
  const { fase, lugar } = lorito;
  // salen de a uno, y cada cual va haciendo sus rulos
  const u = clamp(avance * 1.35 - fase * 0.035, 0, 1);
  const suave = u * u * (3 - 2 * u);
  const vuela = u > 0 && u < 1;
  const enElAire = sin(u * PI);
  const t = reloj + fase;
  const x = mezcla(desde.x, hasta.x, suave) + lorito.esquinaX + sin(u * 9 + fase) * 1.6 * enElAire;
  const z = mezcla(desde.z, hasta.z, suave) + lorito.esquinaZ + cos(u * 8 + fase) * 1.6 * enElAire;
  const y = mezcla(desde.y, hasta.y, suave) + enElAire * (3.6 + sin(fase) * 0.8);
  if (vuela && dt) {
    lorito.giro = giro(lorito.giro, Math.atan2(x - lugar.x, z - lugar.z), min(1, dt * 9));
  } else if (sin(t * 0.7) > 0.8) {
    lorito.giro += dt * 1.6 * sin(fase * 3);
  }

  const brinco = vuela ? 0 : max(0, sin(t * 3.1)) * max(0, sin(t * 0.43)) * 0.14;
  const picotea = max(0, sin(t * 0.37 + 2) - 0.86) * 6 * (1 + sin(t * 11) * 0.3);
  const sube = y >= lugar.y;
  lugar.x = x;
  lugar.y = y;
  lugar.z = z;
  tropa.ubicar(cuerpo, MUNDO, {
    x,
    y: y + brinco,
    z,
    rx: vuela ? 0.5 * min(1, enElAire * 3) : picotea,
    ry: lorito.giro,
    rz: vuela ? sin(u * 9) * 0.3 : 0,
    tamano: 1.25
  });
  tropa.poner('loro', cuerpo, {}, lorito.color);
  tropa.poner('loroDet', cuerpo);
  const aleteo = sin(t * (sube ? 24 : 11)) * 0.85 + 0.1;
  const abierta = vuela ? aleteo : -0.5;
  const pegada = vuela ? 0 : 1.3;
  tropa.poner('ala', cuerpo, { x: 0.125, y: 0.25, ry: pegada, rz: abierta }, lorito.colorAla);
  tropa.poner('ala', cuerpo, { x: -0.125, y: 0.25, ry: -pegada, rz: PI - abierta }, lorito.colorAla);
}
