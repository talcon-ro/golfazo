/* El camino del tiro: derecho por el piso, con una punta por cada escalón de fuerza, o por el aire con Chip Shot */
import * as THREE from 'three';
import { clamp } from '../../../comun/numeros';
import type { V3 } from '../../../comun/tipos';
import { alturaCerca, esMismoPiso, type Cuadro } from './cuadro';
import { PUNTAS } from './fuerza';
import type { Marcas } from './marcas';

const { sin, cos, min, max, hypot, exp } = Math;
const ENTRE_PUNTAS = 0.53;
/** Donde no hay piso, la punta se dibuja en el aire a esta altura */
const EN_EL_AIRE = 0.5;

const blanco = new THREE.Color('#ffffff');
const tenido = new THREE.Color();

/** Cada punta que se completa pega un saltito: va de 1 a 0 */
export class Saltitos {
  private altos = new Float32Array(PUNTAS);
  private hechas = 0;

  actualizar(enteras: number, dt: number) {
    for (let i = 0; i < PUNTAS; i++) {
      const recienHecha = i < enteras && i >= this.hechas;
      this.altos[i] = recienHecha ? 1 : this.altos[i] * exp(-dt * 9);
    }

    this.hechas = enteras;
  }

  de(i: number) {
    return this.altos[i];
  }
}

/** La punta que está creciendo es gris y chica; al completarse salta y queda blanca */
export function caminoDerecho(cuadro: Cuadro, dir: number, marcas: Marcas, saltitos: Saltitos) {
  const { p: punto, radio, fuerza, escala, enteras } = cuadro;
  const dx = cos(dir);
  const dz = -sin(dir);
  const alMaximo = enteras === PUNTAS;
  const cuantas = fuerza * PUNTAS;
  for (let i = 0; i < PUNTAS && i < cuantas; i++) {
    const lejos = radio + 0.3 + i * ENTRE_PUNTAS * escala;
    const x = punto.x + dx * lejos;
    const z = punto.z + dz * lejos;
    const y = alturaOAire(cuadro, x, z);
    const pendiente = (alturaOAire(cuadro, x + dx * 0.2, z + dz * 0.2) - y) / 0.2;
    const salto = saltitos.de(i);
    let tamano: number;
    let luz: number;
    if (i < enteras) {
      tamano = 1 + salto * 0.55 + (alMaximo ? 0.12 : 0);
      luz = 1 + (alMaximo ? 0.25 : salto * 0.3);
    } else {
      const crece = min(1, cuantas - i);
      tamano = 0.3 + crece * 0.45;
      luz = 0.52 + crece * 0.16;
    }

    marcas.punta(
      { x, y: y + 0.1 + salto * 0.12, z },
      { x: dx, y: clamp(pendiente, -1, 1), z: dz },
      tamano * escala * 0.96,
      luz,
      y + 0.018
    );
  }
}

function alturaOAire(cuadro: Cuadro, x: number, z: number) {
  return Number.isNaN(cuadro.altura(x, z)) ? cuadro.base + EN_EL_AIRE : alturaCerca(cuadro, x, z);
}

const distancia = (a: V3, b: V3) => hypot(b.x - a.x, b.y - a.y, b.z - a.z);

/** Puntos del arco separados por `paso`, el primero a `desde` del comienzo */
function* repartir(arco: V3[], desde: number, paso: number) {
  let recorrido = 0;
  let sigue = desde;
  for (let i = 1; i < arco.length; i++) {
    const a = arco[i - 1];
    const b = arco[i];
    const largo = distancia(a, b);
    while (sigue <= recorrido + largo && largo > 0) {
      const u = (sigue - recorrido) / largo;
      yield {
        lugar: { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, z: a.z + (b.z - a.z) * u },
        recorrido: sigue
      };
      sigue += paso;
    }

    recorrido += largo;
  }
}

/** Bolitas que avanzan por el arco y un aro donde cae */
export function caminoPorElAire(cuadro: Cuadro, arco: V3[], marcas: Marcas) {
  const { radio, t, tira, altura, escala, color } = cuadro;
  let total = 0;
  for (let i = 1; i < arco.length; i++) {
    total += distancia(arco[i - 1], arco[i]);
  }

  const paso = max(0.55, total / 24);
  const avance = (t * 1.5) % 1;
  let primera = true;
  for (const { lugar, recorrido } of repartir(arco, radio + 0.3 + avance * paso, paso)) {
    const tamano = 0.72 + 0.3 * min(1, recorrido / total) + total * 0.012;
    // la primera aparece de a poco y la última desaparece de a poco
    const aparece = primera ? min(1, avance * 1.4) : 1;
    const desaparece = min(1, (total - recorrido) / paso + 0.3);
    marcas.bolita(lugar, tamano * escala * aparece * desaparece, 0.97, altura(lugar.x, lugar.z));
    primera = false;
  }

  const cae = arco.at(-1)!;
  const y = altura(cae.x, cae.z);
  if (Number.isNaN(y)) {
    return;
  }

  marcas.bolita({ x: cae.x, y: y + 0.09, z: cae.z }, 1.5 * escala, 1, NaN);
  if (cae.y - y < 1) {
    const tamanoAro = (0.52 + sin(t * 5) * 0.05) * min(1.7, 1 + total * 0.03);
    const pintura = tira ? tenido.copy(color).multiplyScalar(1.1) : blanco;
    marcas.aro({ x: cae.x, y: y + 0.04, z: cae.z }, tamanoAro, t * 0.9, pintura);
  }
}

/** El tirador entra ahí sin tocar una pared ni salirse */
export const hayLugar = ({ altura, base }: Cuadro, x: number, z: number, dx: number, dz: number) =>
  [0, 0.4, -0.4].every(d => esMismoPiso(altura(x + dx * d, z + dz * d), base));
