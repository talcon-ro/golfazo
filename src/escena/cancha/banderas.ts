/* Las banderas con el número de cada hoyo: miran a la cámara y suben cuando la pelota se acerca */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { TAU } from '../../comun/numeros';
import type { V3 } from '../../comun/tipos';
import type { Tema } from '../../configuracion/colores/tema';
import type { Copa } from '../../mundo/tipos';
import { banderas as numerosDeVidrio } from '../bahia/numeros';
import { matColor } from '../comun/colores';
import { fundir } from '../comun/piezas';
import { copasDe } from './piso';
import type { Lugar } from './repartir';

/** Banderas por fila en la textura */
const POR_FILA = 6;
const ANCHO_TELA = 1.34;
const ALTO_TELA = 0.96;

interface Bandera {
  dibujo: THREE.Group;
  hoyo: number;
  indice: number;
  copa: Copa;
  origen: V3;
}

/** La textura con los números: círculo blanco sobre el color de la cancha */
function numeros(color: string, lista: number[], filas: number): THREE.CanvasTexture {
  const alto = Math.min(192, Math.floor(4096 / filas));
  const lienzo = document.createElement('canvas');
  lienzo.width = 1536;
  lienzo.height = alto * filas;
  const pincel = lienzo.getContext('2d')!;
  lista.forEach((numero, i) => {
    const izquierda = (i % POR_FILA) * 256;
    pincel.setTransform(1, 0, 0, alto / 192, 0, Math.floor(i / POR_FILA) * alto);
    pincel.fillStyle = '#ffffff';
    pincel.fillRect(izquierda, 0, 256, 192);
    pincel.fillStyle = color;
    pincel.fillRect(izquierda + 13, 13, 240, 166);
    pincel.beginPath();
    pincel.arc(izquierda + 100, 96, 62, 0, TAU);
    pincel.fillStyle = '#ffffff';
    pincel.fill();
    pincel.fillStyle = '#1b1430';
    pincel.font = '900 96px Bungee, Rubik, sans-serif';
    pincel.textAlign = 'center';
    pincel.textBaseline = 'middle';
    pincel.fillText(String(numero), izquierda + 100, 102);
  });
  const t = new THREE.CanvasTexture(lienzo);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** El corte de la tela: con cola de golondrina o, en los mundos de vidrio, con las puntas redondas */
export function corte(aero: boolean) {
  const forma = new THREE.Shape();
  forma.moveTo(0, 0);
  if (aero) {
    forma.lineTo(1.08, 0);
    forma.quadraticCurveTo(1.28, 0, 1.28, 0.2);
    forma.lineTo(1.28, 0.76);
    forma.quadraticCurveTo(1.28, 0.96, 1.08, 0.96);
  } else {
    forma.lineTo(1.28, 0);
    forma.lineTo(1.02, 0.48);
    forma.lineTo(1.28, 0.96);
  }

  forma.lineTo(0, 0.96);
  return forma;
}

const adentro = (x: number) => Math.min(0.995, Math.max(0.005, x));

/** Le pega a la tela el cuadro de su número; del otro lado va espejado para que también se lea */
function gTela(forma: THREE.Shape, numero: number, filas: number) {
  const g = new THREE.ExtrudeGeometry(forma, { depth: 0.07, bevelEnabled: false });
  const columna = numero % POR_FILA;
  const fila = filas - 1 - Math.floor(numero / POR_FILA);
  const { uv, position } = g.attributes;
  for (let i = 0; i < uv.count; i++) {
    const x = position.getX(i) / ANCHO_TELA;
    const atras = position.getZ(i) < 0.035;
    uv.setXY(
      i,
      (columna + adentro(atras ? 0.78 - x : x)) / POR_FILA,
      (fila + adentro(position.getY(i) / ALTO_TELA)) / filas
    );
  }

  return g;
}

export const gPalo = (punta: string) =>
  fundir(
    [
      { forma: new RoundedBoxGeometry(0.13, 3.2, 0.13, 2, 0.04), color: '#ffffff', lugar: [0, 1.6, 0] },
      { forma: new THREE.SphereGeometry(0.13, 14, 10), color: punta, lugar: [0, 3.26, 0] }
    ],
    true
  );

export class Banderas {
  private lista: Bandera[];

  /** nombres: el número que lleva cada una */
  constructor(lugares: Lugar[], tema: Tema, nombres: number[], padre: THREE.Group) {
    const aero = !!tema.aero;
    const filas = Math.ceil(lugares.length / POR_FILA);
    const textura = (aero ? numerosDeVidrio : numeros)(tema.bandera, nombres, filas);
    const tela = new THREE.MeshStandardMaterial({
      map: textura,
      roughness: 0.5,
      emissive: '#ffffff',
      emissiveMap: textura,
      emissiveIntensity: 0.12
    });
    const palo = gPalo(tema.bandera);
    const matPalo = matColor({ roughness: 0.32 });
    const forma = corte(aero);
    this.lista = lugares.flatMap(({ mundo, origen }, hoyo) =>
      copasDe(mundo).flatMap((copa, indice) => {
        // si las copas dan distinto puntaje, solo llevan bandera las mejores
        if (copa.suma > mundo.hoyos[0].suma) {
          return [];
        }

        const dibujo = new THREE.Group();
        const mastil = new THREE.Mesh(palo, matPalo);
        const pano = new THREE.Mesh(gTela(forma, hoyo, filas), tela);
        pano.position.set(0.05, 2.16, -0.035);
        mastil.castShadow = pano.castShadow = true;
        dibujo.add(mastil, pano);
        dibujo.position.set(copa.x + origen.x, copa.y + origen.y, copa.z + origen.z);
        padre.add(dibujo);
        return [{ dibujo, hoyo, indice, copa, origen }];
      })
    );
  }

  ocultar() {
    for (const { dibujo } of this.lista) {
      dibujo.visible = false;
    }
  }

  /** alzada: cuánto hay que subir cada una. ojo: dónde está la cámara, en las medidas de la cancha */
  actualizar(dt: number, reloj: number, ojo: V3, alzada: (hoyo: number, indice: number) => number) {
    for (const { dibujo, hoyo, indice, copa, origen } of this.lista) {
      const altura = copa.y + origen.y + alzada(hoyo, indice);
      dibujo.position.y += (altura - dibujo.position.y) * Math.min(1, dt * 6);
      const haciaCamara = Math.atan2(ojo.x - copa.x - origen.x, ojo.z - copa.z - origen.z);
      dibujo.rotation.y = haciaCamara + Math.sin(reloj * 1.7 + hoyo) * 0.16;
    }
  }
}
