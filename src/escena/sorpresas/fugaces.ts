/* Estrellas fugaces */
import * as THREE from 'three';
import { entre, uno } from '../../comun/azar';
import { brillo } from '../comun/colores';
import { bola } from '../comun/piezas';
import { soltar } from '../comun/soltar';
import type { Sorpresas } from './sorpresas';
import type { Sorpresa } from './tipos';

const CUANTAS = 9;
/** Segundos que dura cada una */
const VIDA = 1.25;
const ARRIBA = new THREE.Vector3(0, 1, 0);

const matCola = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
    vertexShader:
      'varying float k; void main(){ k = 1. - uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying float k; void main(){ gl_FragColor = vec4(vec3(1.6, 1.5, 1.15) * k * k, 1.); }'
  });

export function fugaces(sorpresas: Sorpresas): Sorpresa {
  const { marco, tamano } = sorpresas;
  const gCola = new THREE.CylinderGeometry(0, 0.17 * tamano, 1, 10, 1, true).translate(0, 0.5, 0);
  const gPunta = bola(0.2 * tamano, 2);
  const cola = matCola();
  const punta = new THREE.MeshBasicMaterial({ color: brillo('#fff3c4', 2.2), fog: false });
  const estrellas = Array.from({ length: CUANTAS }, () => {
    const grupo = new THREE.Group();
    const estela = new THREE.Mesh(gCola, cola);
    const cabeza = new THREE.Mesh(gPunta, punta);
    grupo.add(estela, cabeza);
    grupo.visible = false;
    sorpresas.raiz.add(grupo);
    return { grupo, estela, cabeza, rumbo: new THREE.Vector3(), edad: 9 };
  });
  /** De dónde sale una estrella y hacia dónde va */
  const ubicar = ({ grupo, rumbo }: (typeof estrellas)[number]) => {
    if (marco) {
      const hueco = uno(marco.libres);
      const a = entre(0.35, 0.75);
      const lejos = entre(0.45, 0.7);
      grupo.position.copy(sorpresas.enPlano(hueco.x + Math.cos(a) * lejos, hueco.y + Math.sin(a) * lejos));
      rumbo.copy(sorpresas.enPlano(hueco.x, hueco.y));
    } else {
      grupo.position.copy(sorpresas.alCostado(entre(0.2, 1.7), entre(0.7, 1.3), entre(3.5, 9) * tamano));
      rumbo.copy(sorpresas.alCostado(entre(-1, -0.3), entre(-0.2, 0.3), -6 * tamano));
    }

    rumbo.sub(grupo.position).normalize();
    grupo.quaternion.setFromUnitVectors(ARRIBA, rumbo.clone().negate());
  };

  let falta = 0;
  return {
    dura: 10,
    paso: (dt, t) => {
      falta -= dt;
      if (falta <= 0 && t < 8.6) {
        falta = entre(0.2, 0.75) * (marco ? 1.5 : 1);
        const libre = estrellas.find(e => !e.grupo.visible);
        if (libre) {
          ubicar(libre);
          libre.grupo.visible = true;
          libre.edad = 0;
        }
      }

      for (const e of estrellas.filter(q => q.grupo.visible)) {
        e.edad += dt;
        e.grupo.position.addScaledVector(e.rumbo, 20 * tamano * dt);
        const brilla = Math.min(1, e.edad * 4) * Math.min(1, (VIDA - e.edad) * 3);
        e.estela.scale.set(
          Math.max(0.01, brilla),
          Math.max(0.01, 8 * tamano * brilla),
          Math.max(0.01, brilla)
        );
        e.cabeza.scale.setScalar(Math.max(0.01, brilla));
        if (e.edad >= VIDA) {
          e.grupo.visible = false;
        }
      }
    },
    fin: () => estrellas.forEach(e => soltar(e.grupo))
  };
}
