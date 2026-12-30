/* Los portales de la bahía: un remolino de agua */

import * as THREE from 'three';
import { TAU } from '../../comun/numeros';
import { fundir, type Pieza } from '../comun/piezas';

/** Portal: remolino de agua con espuma en espiral */
export const VORTICE = `vec2 p = vUv * 2. - 1.; float r = length(p), a = atan(p.y, p.x), w = uT * .9; float n = ruido(vec2(a * 1.6 + r * 3. - w, r * 6. + w * 1.5)); float s = .5 + .5 * sin(a * 3. - log(r + .06) * 5. - w * 3.6 + n * 1.6);
  vec3 c = mix(vC * .5, vC * 1.1 + .06, smoothstep(.1, 1., r)); c = mix(c, vec3(.92, 1., 1.), pow(s, 5.) * smoothstep(.12, .5, r) * .8); c = mix(c, vC * .12, smoothstep(.34, .0, r)); c += vec3(.8) * smoothstep(.9, 1., r) * .5; gl_FragColor = vec4(c, 1.);`;
/** Y la columna de agua que sube, con gotas */
export const CHORRO = `float y = vUv.y, x = vUv.x * 9.; vec2 q = vec2(x, y * 3.4 - uT * .8), c = floor(q), d = fract(q) - .5 - (vec2(h2(c), h2(c + 4.)) - .5) * .5; float r = .1 + .16 * h2(c + 8.), l = length(d * vec2(1., 1.25)) / r, g = step(.45, h2(c + 2.)) * smoothstep(1., .82, l); float luz = smoothstep(.5, .2, length(d / r - vec2(-.3, .35)));
  float vel = pow(1. - y, 2.2) * (.34 + .2 * sin(vUv.x * 37.7 + y * 6. - uT * 2.4)); gl_FragColor = vec4(mix(vC * 1.15 + .1, vec3(1.), g * .45 + luz * g), clamp(vel + g * (1. - y) * .62, 0., .9));`;
/** Aro de vidrio con gotas alrededor */
export const gAroPortal = (): THREE.BufferGeometry =>
  fundir(
    [
      {
        forma: new THREE.TorusGeometry(0.73, 0.085, 14, 52),
        color: '#ffffff',
        giro: [Math.PI / 2, 0, 0],
        lugar: [0, 0.045, 0]
      },
      ...[0, 1, 2, 3, 4, 5, 6].map((i): Pieza => {
        const a = (i * TAU) / 7;
        const r = 0.07 + (i % 3) * 0.035;
        return {
          forma: new THREE.SphereGeometry(r, 14, 10),
          color: '#ffffff',
          lugar: [Math.cos(a) * 0.9, r * 0.5, Math.sin(a) * 0.9],
          escala: [1, 0.7, 1]
        };
      })
    ],
    true
  );
