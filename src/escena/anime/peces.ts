/* Las carpas del estanque: cada una nada en una vuelta alargada alrededor de su lugar, y mueve la cola.
   Son un adorno: no chocan con la pelota ni la tapan */
import type * as THREE from 'three';
import { TAU } from '../../comun/numeros';
import { matColor } from '../comun/colores';
import { UNIFORMES } from '../materiales/uniformes';

/** La vuelta que da una carpa de tamaño 1: cuánto se aleja para adelante y para los costados, y cuánto tarda en segundos */
const VUELTA = { largo: 1.25, ancho: 0.75, segundos: 11 };

/** Dónde está y hacia dónde mira en un momento. El tamaño y la variante la hacen salir de otro lado y a otro ritmo */
export function nadar(
  { x, z, giro, variante, tamano }: { x: number; z: number; giro: number; variante: number; tamano: number },
  t: number
) {
  const suerte = x * 1.7 + z * 2.3 + variante * 2.1 + tamano * 11;
  const sentido = Math.sin(suerte * 9) > 0 ? 1 : -1;
  const avance = (t / VUELTA.segundos) * TAU + suerte;
  // a veces se apura y a veces se queda
  const a = sentido * (avance + 0.4 * Math.sin(avance * 1.7));
  const [largo, ancho] = [VUELTA.largo * tamano, VUELTA.ancho * tamano];
  const [adelante, costado] = [Math.cos(a) * largo, Math.sin(a) * ancho];
  const [vaAdelante, vaCostado] = [-Math.sin(a) * largo * sentido, Math.cos(a) * ancho * sentido];
  const [c, s] = [Math.cos(giro), Math.sin(giro)];
  return {
    x: x + adelante * c + costado * s,
    z: z - adelante * s + costado * c,
    giro: giro + Math.atan2(-vaCostado, vaAdelante)
  };
}

/** Dobla el cuerpo en una onda que crece hacia la cola */
const COLEAR = `
  float fase = instanceMatrix[ 3 ].x * .8 + instanceMatrix[ 3 ].z * .8, cola = smoothstep( .45, -.8, position.x );
  transformed.z += sin( uT * 5.5 + position.x * 4.2 + fase ) * .15 * cola;`;

/** opciones: las de un adorno que va pintado en el piso */
export function matPez(opciones: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial {
  const material = matColor(opciones);
  material.onBeforeCompile = shader => {
    shader.uniforms.uT = UNIFORMES.uT;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uT;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>${COLEAR}`);
  };
  material.customProgramCacheKey = () => 'pez';
  return material;
}
