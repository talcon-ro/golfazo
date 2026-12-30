/* Los hoyuelos de la pelota de golf, repartidos con la espiral de Fibonacci */
import type * as THREE from 'three';
import type { Direccion } from './dibujo';
import { texturaDeEsfera } from './textura';

const CUANTOS = 330;
const RADIO = 0.098;
const HONDO = 0.62;
/** el ángulo de oro, en radianes */
const GIRO = 2.399963;

const CENTROS: Direccion[] = Array.from({ length: CUANTOS }, (_, i) => {
  const y = 1 - (2 * (i + 0.5)) / CUANTOS;
  const r = Math.sqrt(1 - y * y);
  return [Math.cos(i * GIRO) * r, y, Math.sin(i * GIRO) * r];
});

/* Para no mirar los 330 en cada punto, se guardan por franja de altura */
const FRANJAS = 24;
const franjaDe = (y: number) => Math.min(FRANJAS - 1, ((Math.acos(y) / Math.PI) * FRANJAS) | 0);
const porFranja: Direccion[][] = Array.from({ length: FRANJAS }, () => []);
for (const centro of CENTROS) {
  const franja = franjaDe(centro[1]);
  for (const vecina of [franja - 1, franja, franja + 1]) {
    porFranja[vecina]?.push(centro);
  }
}

function masCercano(x: number, y: number, z: number) {
  let lejos = 9;
  let centro: Direccion | null = null;
  for (const este of porFranja[franjaDe(y)]) {
    const d = (este[0] - x) ** 2 + (este[1] - y) ** 2 + (este[2] - z) ** 2;
    if (d < lejos) {
      lejos = d;
      centro = este;
    }
  }

  return { centro, lejos: Math.sqrt(lejos) };
}

/** Hacia dónde se inclina la superficie en un punto: a lo largo de la vuelta y de polo a polo */
function inclinacion(x: number, y: number, z: number, vuelta: number): [number, number] {
  const { centro, lejos } = masCercano(x, y, z);
  if (!centro || lejos >= RADIO) {
    return [0, 0];
  }

  const cuanto = Math.sin((lejos / RADIO) * Math.PI) * HONDO;
  const [dx, dy, dz] = [centro[0] - x, centro[1] - y, centro[2] - z];
  const [seno, coseno] = [Math.sin(vuelta), Math.cos(vuelta)];
  const radio = Math.sin(Math.acos(y));
  const largo = lejos || 1;
  return [
    ((dx * seno + dz * coseno) / largo) * cuanto,
    ((dx * coseno * y + dy * radio + dz * -seno * y) / largo) * cuanto
  ];
}

let guardada: THREE.DataTexture | null = null;
export function normalesGolf(): THREE.DataTexture {
  guardada ??= texturaDeEsfera((x, y, z, vuelta) => {
    const [nx, ny] = inclinacion(x, y, z, vuelta);
    const k = 1 / Math.hypot(nx, ny, 1);
    return [(nx * k * 0.5 + 0.5) * 255, (ny * k * 0.5 + 0.5) * 255, (k * 0.5 + 0.5) * 255];
  });
  return guardada;
}
