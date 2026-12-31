/* Una avioneta con un cartel. Al tocarla hace un rulo y cambia el mensaje */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { entre, uno } from '../../comun/azar';
import { TAU } from '../../comun/numeros';
import { DE_FIESTA } from '../../configuracion/colores/jugadores';
import { matColor } from '../comun/colores';
import { bola, cilindro, fundir, type Pieza } from '../comun/piezas';
import { soltar } from '../comun/soltar';
import type { Sorpresas } from './sorpresas';
import type { Sorpresa } from './tipos';

/** Mensajes que valen en cualquier momento */
const CARTELES = [
  '¡HOYO EN UNO O NADA!',
  'SE BUSCA PELOTA ROJA',
  'VENDO PALO CASI SIN USO',
  'MAMÁ, SALÍ EN EL MENÚ',
  'NO MIRES PARA ABAJO',
  'AFLOJALE A LA FUERZA',
  'HOY: VIENTO GRATIS',
  'EL BUMPER NO PERDONA',
  '¿QUIÉN PUSO ESE TORNADO?',
  'ACÁ ABAJO HAY SECRETOS'
];
/** Los que solo tienen sentido en el menú */
const SOLO_MENU = /MENÚ|ACÁ ABAJO/;
/** Cuánto se separa el rulo */
const RULO = 2.6;

const gAvion = (color: string) => {
  const oscuro = new THREE.Color(color).multiplyScalar(0.6);
  return fundir(
    [
      { forma: new RoundedBoxGeometry(2.5, 0.72, 0.72, 3, 0.26), color },
      {
        forma: cilindro(0.38, 0.38, 0.2, 18),
        color: '#ffffff',
        lugar: [1.24, 0, 0],
        giro: [0, 0, Math.PI / 2]
      },
      { forma: new RoundedBoxGeometry(0.72, 0.09, 3.9, 2, 0.04), color: '#ffffff', lugar: [0.36, 0.52, 0] },
      { forma: new RoundedBoxGeometry(0.72, 0.09, 3.6, 2, 0.04), color: oscuro, lugar: [0.36, -0.3, 0] },
      ...[-1.3, 1.3].map((z): Pieza => ({
        forma: cilindro(0.035, 0.035, 0.84, 6),
        color: '#ffffff',
        lugar: [0.36, 0.1, z]
      })),
      { forma: new RoundedBoxGeometry(0.42, 0.07, 1.3, 2, 0.03), color: '#ffffff', lugar: [-1.12, 0.16, 0] },
      { forma: new RoundedBoxGeometry(0.4, 0.66, 0.08, 2, 0.03), color: oscuro, lugar: [-1.14, 0.46, 0] },
      { forma: bola(0.27, 2), color: '#cc9060', lugar: [-0.28, 0.52, 0], escala: [1.15, 1, 0.9] },
      { forma: bola(0.09, 1), color: '#1c1626', lugar: [-0.03, 0.6, 0.12] },
      { forma: bola(0.09, 1), color: '#1c1626', lugar: [-0.03, 0.6, -0.12] },
      { forma: bola(0.13, 1), color: '#e29552', lugar: [-0.3, 0.84, 0] }
    ],
    true
  );
};

const gHelice = () =>
  fundir(
    [
      { forma: new RoundedBoxGeometry(0.06, 1.5, 0.17, 2, 0.02), color: '#2a2440' },
      { forma: bola(0.12, 1), color: '#ecca68' }
    ],
    true
  );

/** El cartel que lleva a la rastra: una tela que flamea */
class Cartel {
  malla: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>;
  ancho = 1;
  private alto: number;
  private lienzo = document.createElement('canvas');
  private quieta: Float32Array;

  constructor(
    private color: string,
    private tamano: number,
    private enPartida: boolean
  ) {
    this.alto = 1.75 * tamano;
    const tela = new THREE.PlaneGeometry(1, 1, 40, 1);
    this.quieta = Float32Array.from(tela.attributes.position.array);
    this.malla = new THREE.Mesh(
      tela,
      new THREE.MeshStandardMaterial({
        side: THREE.DoubleSide,
        roughness: 0.7,
        emissive: '#ffffff',
        emissiveIntensity: 0.35
      })
    );
    this.escribir();
  }

  /** Elige un mensaje y lo pinta */
  escribir() {
    const texto = uno(this.enPartida ? CARTELES.filter(q => !SOLO_MENU.test(q)) : CARTELES);
    const pincel = this.lienzo.getContext('2d')!;
    const letra = '900 76px Bungee, Rubik, sans-serif';
    const alto = 128;
    pincel.font = letra;
    const ancho = Math.ceil(pincel.measureText(texto).width) + 90;
    this.lienzo.width = ancho;
    this.lienzo.height = alto;
    pincel.fillStyle = '#ffffff';
    pincel.fillRect(0, 0, ancho, alto);
    pincel.fillStyle = this.color;
    pincel.fillRect(0, 0, ancho, 10);
    pincel.fillRect(0, alto - 10, ancho, 10);
    pincel.fillStyle = '#1b1430';
    pincel.font = letra;
    pincel.textBaseline = 'middle';
    pincel.fillText(texto, 45, alto / 2 + 5);
    this.ancho = (ancho / alto) * this.alto;
    const { material } = this.malla;
    material.map?.dispose();
    const textura = new THREE.CanvasTexture(this.lienzo);
    textura.colorSpace = THREE.SRGBColorSpace;
    textura.anisotropy = 8;
    material.map = material.emissiveMap = textura;
    material.needsUpdate = true;
  }

  flamear(t: number) {
    const tela = this.malla.geometry;
    const puntos = tela.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < puntos.count; i++) {
      const u = this.quieta[i * 3];
      puntos.setXYZ(
        i,
        u * this.ancho,
        this.quieta[i * 3 + 1] * this.alto + Math.sin(u * 7 + t * 4) * 0.1 * this.tamano,
        Math.sin(u * 9 + t * 5) * 0.2 * this.tamano
      );
    }

    puntos.needsUpdate = true;
    tela.computeVertexNormals();
  }

  soltar() {
    const { material } = this.malla;
    material.map?.dispose();
    material.map = null;
    soltar(this.malla);
  }
}

export function avioneta(sorpresas: Sorpresas): Sorpresa {
  const { marco, tamano } = sorpresas;
  const color = uno(DE_FIESTA.slice(0, 7));
  const avion = new THREE.Group();
  const helice = new THREE.Mesh(gHelice(), matColor());
  helice.position.x = 1.42;
  avion.add(new THREE.Mesh(gAvion(color), matColor({ roughness: 0.35 })), helice);
  avion.scale.setScalar(1.2 * tamano);
  const cartel = new Cartel(color, tamano, !!marco);
  sorpresas.raiz.add(avion, cartel.malla);
  const altura = entre(5.5, 8) + tamano * 1.5;
  const desde = marco
    ? sorpresas.enPlano(-marco.proporcion - 0.2, marco.fila.y - 0.02)
    : sorpresas.alCostado(-1.7, 0.05, altura);
  const hasta = marco
    ? sorpresas.enPlano(
        marco.proporcion + 0.3 + (cartel.ancho + 4 * tamano) / marco.media,
        marco.fila.y + 0.03
      )
    : sorpresas.alCostado(3, 0.05, altura + 1);
  const rumbo = hasta.clone().sub(desde).normalize();
  const giro = Math.atan2(-rumbo.z, rumbo.x);
  const dura = marco ? Math.max(13, desde.distanceTo(hasta) / marco.media / 0.21) : 21;
  const vaiven = marco ? 0.3 * tamano : 0.35;
  const p = new THREE.Vector3();
  /** cuánto le falta del rulo: de 1 a 0 */
  let rulo = 0;
  const hacerRulo = () => {
    if (!rulo) {
      rulo = 1;
      cartel.escribir();
      sorpresas.alTocar('avioneta', avion.position);
    }
  };

  return {
    dura,
    paso: (dt, t) => {
      p.lerpVectors(desde, hasta, t / dura);
      rulo = Math.max(0, rulo - dt * 0.62);
      const vuelta = rulo ? (1 - rulo) * TAU : 0;
      avion.position.copy(p).addScaledVector(rumbo, Math.sin(vuelta) * RULO * tamano);
      avion.position.y += Math.sin(t * 1.3) * vaiven + (1 - Math.cos(vuelta)) * RULO * tamano;
      avion.rotation.set(Math.sin(t * 1.1) * 0.1, giro, vuelta + Math.cos(t * 1.3) * 0.06, 'YXZ');
      helice.rotation.x = t * 34;
      cartel.flamear(t);
      cartel.malla.position.copy(p).addScaledVector(rumbo, -cartel.ancho / 2 - 2.2 * tamano);
      cartel.malla.position.y += Math.sin(t * 1.3 - 0.6) * vaiven;
      cartel.malla.rotation.y = giro;
      if (Math.random() < dt * 12) {
        sorpresas.chispas.emitir(1, {
          p: avion.position,
          colores: ['#ffffff', '#e6e9f5'],
          velocidad: 0.3,
          sube: 0.2,
          vida: 1.1,
          gravedad: 0,
          tamano: 0.2 * tamano
        });
      }
    },
    toca: () => [
      { p: avion.position, radio: 1.8 * tamano, alTocar: hacerRulo },
      { p: cartel.malla.position, radio: 1.2 * tamano, alTocar: hacerRulo }
    ],
    fin: () => {
      soltar(avion);
      cartel.soltar();
    }
  };
}
