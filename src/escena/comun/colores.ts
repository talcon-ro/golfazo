/* Materiales y cuentas de color que se usan en toda la escena */

import * as THREE from 'three';
import { PISO } from '../../configuracion/graficos';

/** Material que toma el color de cada vértice */
export const matColor = (opciones: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, ...opciones });

/** Color HDR: con k > 1 lo levanta el resplandor (bloom) */
export const brillo = (color: THREE.ColorRepresentation, k: number) =>
  new THREE.Color(color).multiplyScalar(k);

/* Las dos matrices del mapeo de tonos ACES, iguales a las de three */
const ENTRADA = [
  [0.59719, 0.35458, 0.04823],
  [0.076, 0.90834, 0.01566],
  [0.0284, 0.13383, 0.83777]
];
const SALIDA = [
  [1.60475, -0.53108, -0.07367],
  [-0.10208, 1.10813, -0.00605],
  [-0.00327, -0.07276, 1.07602]
];

const multiplicar = (matriz: number[][], [r, g, b]: number[]) =>
  matriz.map(fila => fila[0] * r + fila[1] * g + fila[2] * b);

/** Cómo queda en pantalla un color de la escena */
const aces = (color: number[], exposicion: number) =>
  multiplicar(
    SALIDA,
    multiplicar(
      ENTRADA,
      color.map(x => (x * exposicion) / 0.6)
    ).map(x => (x * (x + 0.0245786) - 0.000090537) / (x * (0.983729 * x + 0.432951) + 0.238081))
  );

/** Color lineal que, después del mapeo ACES, queda igual al pedido. Sirve para que el vacío tenga el color elegido */
export function sinACES(hex: string, exposicion: number): THREE.Color {
  const pedido = new THREE.Color(hex);
  const meta = [pedido.r, pedido.g, pedido.b].map(x => Math.max(0.002, Math.min(0.84, x)));
  let color = meta;
  // no hay una cuenta directa: se va acercando de a poco
  for (let i = 0; i < 60; i++) {
    const queda = aces(color, exposicion);
    color = color.map((x, k) =>
      Math.max(1e-4, Math.min(1.1, x * Math.pow(meta[k] / Math.max(1e-4, queda[k]), 0.7)))
    );
  }

  return new THREE.Color().setRGB(color[0], color[1], color[2], THREE.LinearSRGBColorSpace);
}

/** Cómo se ve un piso: si es claro, se oscurece. La misma cuenta que PISO_PROFUNDO, de materiales/cancha.ts */
export function pisoProfundo(piso: THREE.Color): THREE.Color {
  const { r, g, b } = piso;
  const claridad = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const lleno = piso.clone().multiplyScalar(1 / Math.max(r, g, b, 0.001));
  const calidez = Math.max(0, lleno.r - Math.max(lleno.g, lleno.b));
  const limite = PISO.claridad * (1 - PISO.calidos * calidez);
  const queda = Math.min(1, limite / Math.max(0.001, claridad));
  const tinte = new THREE.Color(1, 1, 1).lerp(lleno, (1 - queda) * PISO.llenar);
  return piso.clone().multiply(tinte).multiplyScalar(queda);
}
