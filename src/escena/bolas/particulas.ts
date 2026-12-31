/* Lo que van soltando las pelotas */
import type { V3 } from '../../comun/tipos';
import type { Chispas } from '../efectos/chispas';

/** Unlovaball: corazones que se alejan */
export function soltarCorazon(corazones: Chispas, punto: V3, radio: number) {
  const angulo = Math.random() * 6.283;
  const lejos = radio + 0.15 + Math.random() * 0.75;
  corazones.emitir(1, {
    p: {
      x: punto.x + Math.cos(angulo) * lejos,
      y: punto.y - radio + 0.1 + Math.random() * 0.3,
      z: punto.z + Math.sin(angulo) * lejos
    },
    colores: ['#d46b7d', '#e17ea2', '#d16865', '#ea8eb5'],
    velocidad: 0.15,
    sube: 1.15,
    vida: 1.5,
    gravedad: -0.25,
    tamano: 0.27,
    dir: { x: Math.cos(angulo) * 0.75, y: 0, z: Math.sin(angulo) * 0.75 }
  });
}

/** Gas: nubecitas verdes */
export const soltarGas = (chispas: Chispas, punto: V3) =>
  chispas.emitir(1, {
    p: { x: punto.x, y: punto.y - 0.05, z: punto.z },
    colores: ['#a1cb70', '#7faf5b', '#c5e285'],
    velocidad: 0.5,
    sube: 0.7,
    vida: 1.1,
    gravedad: -0.4,
    tamano: 0.13,
    radio: 0.2
  });

/** La pelota va muy rápido: chispas de su color por atrás */
export const soltarRapidez = (chispas: Chispas, atras: V3, color: string) =>
  chispas.emitir(2, {
    p: atras,
    colores: [color, '#ffffff'],
    velocidad: 0.7,
    sube: 0.6,
    vida: 0.35,
    gravedad: 0,
    tamano: 0.08,
    luz: 2
  });

/** Chip Shot: una estela blanca en el aire */
export const soltarVuelo = (chispas: Chispas, punto: V3) =>
  chispas.emitir(1, {
    p: punto,
    colores: ['#ffffff'],
    velocidad: 0.2,
    sube: 0.1,
    vida: 0.5,
    gravedad: 0,
    tamano: 0.1,
    luz: 1.4
  });
