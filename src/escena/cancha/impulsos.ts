/* Los aceleradores: alfombras con flechas que corren, acostadas sobre el piso que tienen debajo */
import * as THREE from 'three';
import type { Tema } from '../../configuracion/colores/tema';
import { AI as PASOS_ANCHO, LI as PASOS_LARGO } from '../../mundo/impulsos';
import type { Impulso } from '../../mundo/tipos';
import { brillo } from '../comun/colores';
import { UNIFORMES } from '../materiales/uniformes';
import type { Lugar } from './repartir';
import { deTodos, type Repetido } from './repetidos';

/** Todas en una sola malla. En piso llano alcanza con un cuadrado; en una rampa se divide para seguir la forma */
function geometria(impulsos: Repetido<Impulso>[]) {
  const puntos: number[] = [];
  const uv: number[] = [];
  const indices: number[] = [];
  for (const { dato: d, origen: o } of impulsos) {
    const llano = d.alturas.every(y => y === d.y);
    const n = llano ? 1 : PASOS_LARGO;
    const a = llano ? 1 : PASOS_ANCHO;
    const base = puntos.length / 3;
    for (let i = 0; i <= n; i++) {
      for (let k = 0; k <= a; k++) {
        const l = (i / n - 0.5) * d.largo;
        const w = (k / a - 0.5) * d.ancho;
        puntos.push(
          d.x + o.x + d.dx * l + d.dz * w,
          (llano ? d.y : d.alturas[i * (a + 1) + k]) + o.y + 0.02,
          d.z + o.z + d.dz * l - d.dx * w
        );
        uv.push(i / n, k / a);
      }
    }

    for (let i = 0; i < n; i++) {
      for (let k = 0; k < a; k++) {
        const q = base + i * (a + 1) + k;
        const r = q + a + 1;
        indices.push(q, r, q + 1, q + 1, r, r + 1);
      }
    }
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(puntos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  return g;
}

function colorDeFlecha({ mecanismos: mec, aero, pleno }: Tema) {
  const claro = aero ? '#fff6d8' : '#ffe04a';
  return brillo(mec[1] === '#ffffff' ? claro : mec[1], pleno ? 1.9 : 1.15);
}

function material(tema: Tema) {
  const { aero, pleno } = tema;
  return new THREE.ShaderMaterial({
    uniforms: {
      uT: UNIFORMES.uT,
      a: { value: new THREE.Color(tema.mecanismos[0]) },
      b: { value: colorDeFlecha(tema) }
    },
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4,
    vertexShader:
      'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float uT; uniform vec3 a, b; varying vec2 vUv; void main(){ vec2 p = vUv - .5; float bor = max(abs(p.x), abs(p.y)); float s = fract((p.x + abs(p.y) * .55) * 2.6 - uT * ${pleno ? '2.2' : '1.1'}); float q = smoothstep(.36, .4, s) * (1. - smoothstep(.74, .78, s)) * step(abs(p.y), .38) * step(abs(p.x), .43); vec3 c = mix(a * ${aero ? 'mix(1.15, .8, smoothstep(-.5, .5, p.y))' : '.55'}, b, q); ${aero ? 'c = mix(c, vec3(1.), .3 * smoothstep(-.02, .02, p.y - .06 - p.x * p.x * .5) * step(q, .5));' : ''} c = mix(c, vec3(${pleno ? '1.' : '.9'}), smoothstep(.465, .47, bor)); gl_FragColor = vec4(c, 1.); }`
  });
}

export function ponerImpulsos(lugares: Lugar[], tema: Tema, padre: THREE.Group) {
  const impulsos = deTodos(lugares, m => m.impulsos);
  if (!impulsos.length) {
    return;
  }

  const malla = new THREE.Mesh(geometria(impulsos), material(tema));
  malla.frustumCulled = false;
  padre.add(malla);
}
