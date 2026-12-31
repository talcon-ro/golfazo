/* El arco del fondo: dos pilares, un travesaño con luces, el cartel del hoyo 19 y los reflectores que siguen a quien va a caer */
import * as THREE from 'three';
import { mezcla } from '../../comun/numeros';
import type { V3 } from '../../comun/tipos';
import { cilindro, fundir, type Pieza } from '../comun/piezas';
import { BLANCO, bloque, borde, dePista, LADOS, malla, TINTA, type Taller } from './piezas';
import { relieve } from './relieve';

const { sin, cos, floor, min, PI } = Math;
const Z = -2.95;
const ALTO = 6.75;
/** A qué distancia del centro está cada pilar */
const PILAR = 6.05;
const LUCES_POR_LADO = 9;
const REFLECTORES = [-4.1, -1.9, 1.9, 4.1];
const ARRIBA = new THREE.Vector3(0, 1, 0);

/** Arma el arco y lo cuelga de `raiz` */
export function ponerArco(raiz: THREE.Object3D, taller: Taller) {
  const { tema, claro, pared, liso } = taller;
  const estructura: Pieza[] = [
    ...LADOS.map((lado): Pieza => ({
      forma: bloque(1.15, ALTO + 0.1, 1.15, 0.07),
      color: tema.pared,
      lugar: [lado * PILAR, ALTO / 2, Z]
    })),
    { forma: bloque(PILAR * 2 + 1.7, 1.05, 1.3, 0.08), color: tema.pared, lugar: [0, ALTO + 0.5, Z] }
  ];
  malla(raiz, dePista(fundir(estructura, true)), pared);

  const bordeDeArriba = borde(PILAR * 2 + 1.9, 1.5, ALTO + 1.08, claro, { grosor: 0.3, alto: 0.22 });
  const decoracion: Pieza[] = [
    ...bordeDeArriba.map((pieza): Pieza => {
      const [x, y, z] = pieza.lugar!;
      return { ...pieza, lugar: [x, y, z + Z] };
    }),
    { forma: bloque(PILAR * 2 + 1.5, 0.08, 1.1, 0.03), color: tema.piso, lugar: [0, ALTO + 1.04, Z] },
    ...LADOS.flatMap((lado): Pieza[] => [
      { forma: bloque(1.55, 0.3, 1.55, 0.08), color: claro, lugar: [lado * PILAR, 0.17, Z] },
      { forma: bloque(1.42, 0.22, 1.42, 0.07), color: claro, lugar: [lado * PILAR, ALTO - 0.12, Z] },
      {
        forma: new THREE.SphereGeometry(0.52, 28, 18),
        color: BLANCO,
        lugar: [lado * (PILAR + 0.1), ALTO + 1.6, Z]
      }
    ]),
    ...cartel(tema.bandera)
  ];
  malla(raiz, fundir(decoracion, true), liso);
}

/** Letras claras sobre fondo oscuro, para que se lean en cualquier cancha. El color de cada una va solo en el marco */
const cartel = (marco: string): Pieza[] => {
  const y = ALTO + 0.5;
  return [
    { forma: bloque(6.3, 1.76, 0.5, 0.12), color: marco, lugar: [0, y, Z + 0.74] },
    { forma: bloque(6, 1.46, 0.5, 0.1), color: TINTA, lugar: [0, y, Z + 0.8] },
    ...relieve('HOYO 19', { alto: 0.9, hondo: 0.1, bisel: 0.02, aire: 0.06 }).map((letra): Pieza => ({
      forma: letra,
      color: '#fff6dc',
      lugar: [0, y, Z + 1.05]
    }))
  ];
};

/** Dónde va cada lamparita: primero las del travesaño y después las de los pilares */
function lugaresDeLuces(): V3[] {
  const luces: V3[] = [];
  for (let i = 1; i < LUCES_POR_LADO; i++) {
    luces.push(...LADOS.map(lado => ({ x: lado * (3.1 + i * 0.42), y: ALTO + 0.5, z: Z + 0.7 })));
  }

  for (let i = 0; i < LUCES_POR_LADO; i++) {
    luces.push(...LADOS.map(lado => ({ x: lado * PILAR, y: 0.85 + i * 0.68, z: Z + 0.62 })));
  }

  return luces;
}

/** Las lámparas del travesaño, que se prenden en ola */
export class Luces {
  private lamparas: THREE.InstancedMesh;
  private color = new THREE.Color();

  constructor(
    raiz: THREE.Object3D,
    private colores: readonly string[]
  ) {
    const lugares = lugaresDeLuces();
    this.lamparas = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.13, 12, 8),
      new THREE.MeshStandardMaterial({ roughness: 0.3, emissive: '#ffffff', emissiveIntensity: 0.12 }),
      lugares.length
    );
    const matriz = new THREE.Matrix4();
    lugares.forEach(({ x, y, z }, i) => {
      this.lamparas.setMatrixAt(i, matriz.makeTranslation(x, y, z));
      this.lamparas.setColorAt(i, this.color.set('#ffffff'));
    });
    raiz.add(this.lamparas);
  }

  /** Corren antes, y titilan todas cuando ya hay ganador */
  actualizar(t: number, hayGanador: boolean) {
    for (let i = 0; i < this.lamparas.count; i++) {
      const par = i >> 1;
      const prendida = hayGanador ? (floor(t * 5) + par) % 2 === 0 : (par - floor(t * 14)) % 6 === 0;
      const apagada = i % 4 < 2 ? this.colores[0] : '#ffffff';
      this.color.set(prendida ? '#ffe9a0' : apagada).multiplyScalar(prendida ? 2.3 : 0.82);
      this.lamparas.setColorAt(i, this.color);
    }

    this.lamparas.instanceColor!.needsUpdate = true;
  }
}

/** Haz de luz: nace en la punta y se abre hacia -y. Se apaga hacia los bordes y hacia abajo */
const matHaz = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    // solo la cara de atrás: la de adelante cortaría en dos a la pelota que está adentro del haz
    side: THREE.BackSide,
    uniforms: { uC: { value: new THREE.Color('#fff3c4') }, uK: { value: 0 } },
    vertexShader: `
      varying float vA;
      varying vec3 vN, vV;
      void main() {
        vA = uv.y;
        vec4 p = modelViewMatrix * vec4( position, 1. );
        vN = normalize( normalMatrix * normal );
        vV = normalize( -p.xyz );
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: `
      uniform vec3 uC;
      uniform float uK;
      varying float vA;
      varying vec3 vN, vV;
      void main() {
        float b = pow( abs( dot( normalize( vN ), normalize( vV ) ) ), 1.6 );
        gl_FragColor = vec4( uC, b * ( .16 + .8 * vA * vA ) * smoothstep( 0., .18, vA ) * uK );
      }`
  });

const gReflector = (claro: string) =>
  fundir(
    [
      { forma: cilindro(0.2, 0.34, 0.5, 18), color: TINTA, lugar: [0, 0.1, 0] },
      {
        forma: new THREE.TorusGeometry(0.33, 0.05, 8, 22),
        color: claro,
        lugar: [0, -0.15, 0],
        giro: [PI / 2, 0, 0]
      },
      {
        forma: new THREE.CircleGeometry(0.31, 20),
        color: '#fff6cf',
        lugar: [0, -0.14, 0],
        giro: [PI / 2, 0, 0]
      },
      { forma: bloque(0.12, 0.4, 0.12, 0.03), color: TINTA, lugar: [0, 0.42, 0] }
    ],
    true
  );

interface Reflector {
  x: number;
  grupo: THREE.Group;
  haz: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
}

/** Cuelgan del travesaño */
export class Reflectores {
  private lista: Reflector[];
  private primera = true;
  private hacia = new THREE.Vector3();
  private rotacion = new THREE.Quaternion();

  constructor(raiz: THREE.Object3D, { claro, liso }: Taller) {
    const cono = new THREE.ConeGeometry(0.17, 1, 28, 1, true).translate(0, -0.5, 0);
    const lampara = gReflector(claro);
    this.lista = REFLECTORES.map(x => {
      const grupo = new THREE.Group();
      const cuerpo = new THREE.Mesh(lampara, liso);
      const haz = new THREE.Mesh(cono, matHaz());
      cuerpo.castShadow = true;
      haz.position.y = -0.1;
      grupo.position.set(x, ALTO - 0.42, Z + 0.3);
      grupo.add(cuerpo, haz);
      raiz.add(grupo);
      return { x, grupo, haz };
    });
  }

  /** `blancoDe`: a qué punto apunta cada reflector. Sin blanco, pasea la luz por el escenario */
  actualizar(dt: number, t: number, brillo: number, blancoDe: (x: number) => V3 | null) {
    for (const { x, grupo, haz } of this.lista) {
      const blanco = blancoDe(x) ?? {
        x: sin(t * 1.9 + x) * 4.6,
        y: 1,
        z: 0.6 + cos(t * 1.3 + x * 2) * 1.5
      };
      this.hacia.set(blanco.x, blanco.y, blanco.z).sub(grupo.position);
      const largo = this.hacia.length();
      this.rotacion.setFromUnitVectors(ARRIBA, this.hacia.divideScalar(-largo));
      if (this.primera) {
        grupo.quaternion.copy(this.rotacion);
      } else {
        grupo.quaternion.slerp(this.rotacion, min(1, dt * 7));
      }

      haz.scale.set(6.4, largo + 1.1, 6.4);
      const { uK } = haz.material.uniforms;
      uK.value = mezcla(uK.value, brillo, min(1, dt * 3));
    }

    this.primera = false;
  }
}
