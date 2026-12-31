/* Lluvia y, cuando para, un arcoíris */
import * as THREE from 'three';
import { entre, uno } from '../../comun/azar';
import { sueloALaVista } from '../../mundo/suelo';
import { caja } from '../comun/piezas';
import { soltar } from '../comun/soltar';
import type { Sorpresas } from './sorpresas';
import type { Sorpresa } from './tipos';

const GOTAS = 360;
/** Las gotas caen en una columna de esta altura y vuelven a empezar arriba */
const ALTO = 36;
const PISO = -10;
/* Segundos de cada parte */
const PARA = 9;
const DESPEJA = 8.6;
const SALE_ARCO = 9.4;
const SE_VA_ARCO = 16.5;

function armarArco() {
  const arco = new THREE.Mesh(
    new THREE.RingGeometry(0.8, 1, 90, 1, 0, Math.PI),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: false,
      uniforms: { k: { value: 0 } },
      vertexShader:
        'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader:
        'uniform float k; varying vec2 p; vec3 hsv(float h){ return clamp(abs(fract(h + vec3(0., .667, .333)) * 6. - 3.) - 1., 0., 1.); } void main(){ float r = (length(p) - .8) / .2, a = atan(p.y, p.x) / 3.14159; float v = step(1. - a, k * 1.05); gl_FragColor = vec4(mix(vec3(1.), hsv((1. - floor(r * 7.) / 7.) * .8), .88), .8 * v * smoothstep(0., .06, r) * smoothstep(1., .94, r) * min(1., k * 4.)); }'
    })
  );
  arco.renderOrder = 2;
  return arco;
}

/** Cuánto arcoíris se ve, de 0 a 1 */
function cuantoArco(t: number) {
  if (t < SALE_ARCO) {
    return 0;
  }

  return t < SE_VA_ARCO ? Math.min(1, (t - SALE_ARCO) * 0.5) : Math.max(0, 1 - (t - SE_VA_ARCO) * 0.45);
}

export function lluvia(sorpresas: Sorpresas): Sorpresa {
  const { escena, tamano } = sorpresas;
  const { campo } = escena;
  const malla = sorpresas.copias(
    caja(0.026 * tamano, 1.1 * tamano, 0.026 * tamano),
    new THREE.MeshBasicMaterial({ color: '#dcebff', transparent: true, opacity: 0.55, depthWrite: false }),
    GOTAS,
    false
  );
  const centro = campo.centro;
  const radio = campo.radio * 1.25;
  const gotas = Array.from({ length: GOTAS }, () => ({
    x: centro.x + entre(-radio, radio),
    y: entre(0, ALTO),
    z: centro.z + entre(-radio, radio),
    cae: entre(26, 36)
  }));
  const antes = escena.cielo.climaActual;
  escena.cielo.clima('nublado');
  const arco = armarArco();
  sorpresas.raiz.add(arco);
  let despejo = false;
  const despejar = () => {
    if (!despejo) {
      despejo = true;
      escena.cielo.clima(antes === 'nublado' ? 'dia' : antes);
    }
  };

  /** Una gota que salpica en algún lugar del piso */
  const salpicar = () => {
    const { mundo, origen } = uno(campo.lugares);
    const x = entre(mundo.caja.x0, mundo.caja.x1);
    const z = entre(mundo.caja.z0, mundo.caja.z1);
    const y = sueloALaVista(mundo, x, z);
    if (!Number.isNaN(y)) {
      sorpresas.chispas.emitir(3, {
        p: { x: x + origen.x, y: y + origen.y + 0.05, z: z + origen.z },
        colores: ['#dcebff', '#ffffff'],
        velocidad: 0.9,
        sube: 1.5,
        vida: 0.3,
        gravedad: 9,
        tamano: 0.07
      });
    }
  };

  return {
    dura: 19,
    paso: (dt, t) => {
      if (t > DESPEJA) {
        despejar();
      }

      const cuanta = t < PARA ? Math.min(1, t) : Math.max(0, 1 - (t - PARA) * 0.8);
      malla.visible = cuanta > 0;
      if (malla.visible) {
        gotas.forEach((q, i) => {
          const y = ((((q.y - t * q.cae) % ALTO) + ALTO) % ALTO) + PISO;
          sorpresas.ponerCopia(malla, i, { x: q.x, y, z: q.z, tamano: [1, cuanta, 1] });
        });
      }

      if (t < PARA && Math.random() < dt * 26) {
        salpicar();
      }

      arco.material.uniforms.k.value = cuantoArco(t);
      arco.position.copy(sorpresas.alCostado(0.42, 0.95, -15 * sorpresas.tamano));
      arco.scale.setScalar(campo.radio * 0.95);
      arco.rotation.y = escena.cam.yaw - Math.PI / 2;
    },
    fin: () => {
      despejar();
      soltar(malla);
      soltar(arco);
    }
  };
}
