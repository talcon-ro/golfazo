/* Una bandada de grullas de papel plegado cruza el cielo en V. Al tocar una, dan una vuelta y sueltan pétalos */
import * as THREE from 'three';
import { entre, uno } from '../../comun/azar';
import { suave } from '../../comun/numeros';
import { matColor } from '../comun/colores';
import { aLosLados, fundir } from '../comun/piezas';
import { soltar } from '../comun/soltar';
import type { Sorpresas } from './sorpresas';
import type { Sorpresa } from './tipos';

const PAPELES = ['#f3ede2', '#e8a9b9', '#8fa9d0', '#d9836c', '#e6c679'];
const PETALOS = ['#f3bccb', '#e597ae', '#fbe6ea'];
const CUANTAS = 7;
/** Metros entre una y la que sigue, hacia atrás y hacia el costado */
const ATRAS = 1.9;
const COSTADO = 1.7;
/** Segundos que dura la vuelta que dan cuando las tocan */
const VUELTA = 1.6;

type Vertice = [x: number, y: number, z: number];

/** Un pliegue: un triángulo de papel */
function pliegue(...vertices: [Vertice, Vertice, Vertice]) {
  const forma = new THREE.BufferGeometry();
  forma.setAttribute('position', new THREE.Float32BufferAttribute(vertices.flat(), 3));
  forma.computeVertexNormals();
  return forma;
}

/** El cuerpo, mirando a +x: la panza en punta, el cuello con el pico doblado y la cola */
const cuerpo = (color: string) => {
  const sombra = `#${new THREE.Color(color).multiplyScalar(0.72).getHexString()}`;
  return fundir(
    aLosLados(lado => [
      { forma: pliegue([0.5, 0.1, 0], [-0.5, 0.1, 0], [0, -0.32, 0]), color: sombra },
      { forma: pliegue([0.42, 0.12, 0], [0, 0.34, 0], [0, -0.1, lado * 0.2]), color },
      { forma: pliegue([-0.42, 0.12, 0], [0, 0.34, 0], [0, -0.1, lado * 0.2]), color: sombra },
      { forma: pliegue([0.22, -0.06, lado * 0.07], [0.5, 0.12, 0], [1.02, 0.74, 0]), color },
      { forma: pliegue([1.02, 0.74, 0], [0.92, 0.6, lado * 0.03], [1.3, 0.56, 0]), color: sombra },
      { forma: pliegue([-0.22, -0.06, lado * 0.07], [-0.5, 0.12, 0], [-1.15, 0.62, 0]), color }
    ])
  );
};

/** Un ala. El cero es la bisagra con el cuerpo */
const ala = (color: string, lado: number) => {
  const sombra = `#${new THREE.Color(color).multiplyScalar(0.84).getHexString()}`;
  return fundir([
    { forma: pliegue([0.36, 0, 0], [0, 0.04, 0], [-0.1, 0.06, lado * 1.35]), color },
    { forma: pliegue([-0.36, 0, 0], [0, 0.04, 0], [-0.1, 0.06, lado * 1.35]), color: sombra }
  ]);
};

/** Una grulla con las dos alas sueltas, para que pueda aletear */
function nuevaGrulla(i: number) {
  const color = PAPELES[i % PAPELES.length];
  const material = matColor({ roughness: 0.8, side: THREE.DoubleSide });
  const grulla = new THREE.Group();
  const alas = [-1, 1].map(lado => new THREE.Mesh(ala(color, lado), material));
  for (const parte of alas) {
    parte.position.y = 0.14;
  }

  grulla.add(new THREE.Mesh(cuerpo(color), material), ...alas);
  // la primera va adelante; las demás se abren en V, una para cada lado
  const fila = Math.ceil(i / 2);
  grulla.position.set(-fila * ATRAS, 0, (i % 2 ? 1 : -1) * fila * COSTADO);
  return { grulla, alas, fase: i * 0.7 };
}

export function grullas(sorpresas: Sorpresas): Sorpresa {
  const { marco } = sorpresas;
  const tamano = sorpresas.tamano * 0.95;
  const sentido = uno([1, -1]);
  const bandada = new THREE.Group();
  const todas = Array.from({ length: CUANTAS }, (_, i) => nuevaGrulla(i));
  bandada.add(...todas.map(({ grulla }) => grulla));
  bandada.scale.setScalar(tamano);
  sorpresas.raiz.add(bandada);

  const altura = entre(7, 10) + tamano * 1.5;
  const [desde, hasta] = marco
    ? [-1, 1].map(lado =>
        sorpresas.enPlano(lado * sentido * (marco.proporcion + 0.5), marco.fila.y + 0.05 * lado, marco)
      )
    : [-1, 1].map(lado => sorpresas.alCostado(lado * sentido * 2 + 0.4, 0.1, altura + lado));
  const rumbo = hasta.clone().sub(desde);
  const giro = Math.atan2(-rumbo.z, rumbo.x);
  const dura = 14;
  let desdeElToque = -1;
  const tocar = () => {
    if (desdeElToque >= 0) {
      return;
    }

    desdeElToque = 0;
    sorpresas.chispas.emitir(44, {
      p: bandada.position,
      colores: PETALOS,
      velocidad: 4 * tamano,
      sube: 2 * tamano,
      vida: 2.2,
      gravedad: 2.5 * tamano,
      tamano: 0.26 * tamano,
      papel: true,
      luz: 1
    });
    sorpresas.alTocar('grullas', bandada.position);
  };

  return {
    dura,
    paso: (dt, t) => {
      bandada.position.lerpVectors(desde, hasta, t / dura);
      bandada.position.y += Math.sin(t * 0.9) * 0.4 * tamano;
      bandada.rotation.set(0, giro, Math.cos(t * 0.9) * 0.05, 'YXZ');
      if (desdeElToque >= 0) {
        desdeElToque += dt;
      }

      const vuelta = suave(Math.min(1, Math.max(0, desdeElToque) / VUELTA)) * Math.PI * 2;
      todas.forEach(({ grulla, alas, fase }) => {
        const aleteo = Math.sin(t * 5.2 - fase);
        grulla.position.y = -aleteo * 0.12;
        grulla.rotation.x = vuelta;
        alas.forEach((parte, i) => (parte.rotation.x = (i ? -1 : 1) * (0.12 + aleteo * 0.55)));
      });
    },
    toca: () => [{ p: bandada.position, radio: 4 * tamano, alTocar: tocar }],
    fin: () => soltar(bandada)
  };
}
