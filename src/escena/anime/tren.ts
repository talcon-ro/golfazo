/* El tren que cruza el valle por un viaducto de piedra, detrás de la cancha. Pasa cada tanto, una vez para cada lado */
import * as THREE from 'three';
import { TAU } from '../../comun/numeros';
import { ADORNOS } from '../adornos/adornos';
import type { Obra } from '../cancha/obra';
import { aLosLados, caja, fundir, type Pieza } from '../comun/piezas';
import { FONDO_PINTADO } from '../imagen/tinta';
import { RUIDO } from '../materiales/ruido';
import { CIELO } from '../materiales/uniformes';
import { LAMINAS, pedirLaminas } from './laminas';
import { matSinContorno } from './matHojas';
import { PINTURA } from './pintura';
import { VALLE } from './terreno';

/** Medidas del viaducto, en metros. alto: el de la vía, contado desde el fondo del valle */
const VIADUCTO = { tramo: 11, alto: 12, ancho: 4.4, arco: 4.1, hondo: 26 };
/** A qué distancia del borde de la cancha pasa la vía, como poco y como mucho */
const DISTANCIA = { desde: 16, hasta: 70 };
/** Cuánto se aparta la vía de una recta, y cada cuántos metros va y vuelve */
const CURVA = { ancho: 7, largo: 260 };
/** Aire entre la vía y las torres del fondo */
const AIRE = 4;
/** Los vagones son el adorno "Tren", agrandado. cada: metros de uno al otro. rapidez: metros por segundo */
const TREN = { vagones: 4, tamano: 2.5, cada: 11.6, rapidez: 19 };
/** Segundos sin tren entre una pasada y la otra */
const PAUSA = 9;

/** Una ventana del vagón encendida, en las medidas del adorno */
const VENTANA = { ancho: 0.62, alto: 0.44, y: 1.1, z: 0.83, cada: 1.44, luz: '#ffe3a6' };

const PIEDRA = '#c3baad';
const HIERRO = '#565263';

/** Un tramo del viaducto: un arco, la vía con sus barandas y, a un costado, el poste de los cables */
function tramo(): THREE.BufferGeometry {
  const { tramo: largo, ancho, arco, hondo } = VIADUCTO;
  const medio = largo / 2;
  const frente = new THREE.Shape();
  frente.moveTo(-medio, 0);
  frente.lineTo(-medio, -hondo);
  frente.lineTo(-arco, -hondo);
  frente.lineTo(-arco, -arco - 1.6);
  frente.absarc(0, -arco - 1.6, arco, Math.PI, 0, true);
  frente.lineTo(arco, -hondo);
  frente.lineTo(medio, -hondo);
  frente.lineTo(medio, 0);
  const pared = new THREE.ExtrudeGeometry(frente, { depth: ancho, bevelEnabled: false, curveSegments: 12 });
  return fundir([
    { forma: pared, color: PIEDRA, lugar: [0, 0, -ancho / 2] },
    ...aLosLados((lado): Pieza[] => [
      { forma: caja(largo + 0.1, 0.3, 0.7), color: PIEDRA, lugar: [0, -0.5, (lado * ancho) / 2] },
      { forma: caja(largo + 0.1, 0.55, 0.3), color: PIEDRA, lugar: [0, 0.27, (lado * ancho) / 2] }
    ])
  ]);
}
/** Un poste cada dos tramos, con el brazo que sostiene los cables */
const poste = () =>
  fundir([
    { forma: caja(0.22, 6, 0.22), color: HIERRO, lugar: [0, 3, -VIADUCTO.ancho / 2] },
    { forma: caja(0.14, 0.14, 2.8), color: HIERRO, lugar: [0, 5.5, -VIADUCTO.ancho / 2 + 1.3] }
  ]);

/** Las ventanas de un vagón, de los dos lados: de noche van iluminadas */
const ventanas = () =>
  fundir(
    [-1, 0, 1].flatMap(i =>
      aLosLados(lado => ({
        forma: caja(VENTANA.ancho, VENTANA.alto, 0.02),
        color: VENTANA.luz,
        lugar: [i * VENTANA.cada, VENTANA.y, lado * VENTANA.z]
      }))
    )
  );

/** Las mismas piedras pintadas que las torres */
function matViaducto(): THREE.MeshStandardMaterial {
  void pedirLaminas();
  const material = new THREE.MeshStandardMaterial({ roughness: 1 });
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, LAMINAS);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vPiedra;')
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvPiedra = vec2( position.x + position.z + instanceMatrix[ 3 ].x, - position.y );'
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec2 vPiedra; ${RUIDO} ${PINTURA}`)
      .replace('#include <color_fragment>', 'diffuseColor.rgb = muro( vPiedra );')
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>\n${FONDO_PINTADO}`);
  };
  material.customProgramCacheKey = () => 'viaducto';
  return material;
}

/** El recorrido de la vía, contado desde el centro de la cancha. Va de lado a lado, detrás de los hoyos */
class Via {
  constructor(private atras: number) {}

  z = (x: number) => -this.atras - CURVA.ancho * Math.sin((x / CURVA.largo) * TAU);

  /** Deja algo apoyado en la vía y mirando para donde va */
  poner(cosa: THREE.Object3D, x: number) {
    const [antes, despues] = [this.z(x - 1), this.z(x + 1)];
    cosa.position.set(x, VIADUCTO.alto, this.z(x));
    cosa.rotation.y = Math.atan2(antes - despues, 2);
    cosa.updateMatrix();
  }
}

/** Lo más cerca que se puede pasar sin chocar con ninguna torre */
function trazarVia({ centro, radio, ocupado }: Obra): Via {
  let via = new Via(radio + DISTANCIA.desde);
  const choca = () => ocupado.some(({ x, z, r }) => Math.abs(centro.z + via.z(x - centro.x) - z) < r + AIRE);
  for (let lejos: number = DISTANCIA.desde; lejos < DISTANCIA.hasta && choca(); lejos += 2) {
    via = new Via(radio + lejos);
  }

  return via;
}

export class Tren {
  readonly raiz = new THREE.Group();
  private via: Via;
  private vagones: THREE.InstancedMesh;
  private luces = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true });
  private ayuda = new THREE.Object3D();
  /** hasta dónde llega la vía, para cada lado */
  private punta: number;

  /** nivel: la altura del fondo del valle. Hay que armarlo antes que las plantas: reserva el lugar de los pilares */
  constructor(obra: Obra, nivel: number) {
    this.via = trazarVia(obra);
    const cuantos = Math.floor(VALLE.borde / VIADUCTO.tramo) * 2;
    this.punta = (cuantos / 2) * VIADUCTO.tramo;
    const lugares = Array.from({ length: cuantos }, (_, i) => (i + 0.5) * VIADUCTO.tramo - this.punta);
    this.raiz.position.set(obra.centro.x, nivel, obra.centro.z);
    this.raiz.add(
      this.repetir(tramo(), matViaducto(), lugares),
      this.repetir(
        poste(),
        matSinContorno(),
        lugares.filter((_, i) => i % 2)
      )
    );
    this.vagones = new THREE.InstancedMesh(
      fundir(ADORNOS.tren.armar(1), true).scale(TREN.tamano, TREN.tamano, TREN.tamano),
      matSinContorno(),
      TREN.vagones
    );
    this.vagones.frustumCulled = false;
    const encendidas = new THREE.InstancedMesh(
      ventanas().scale(TREN.tamano, TREN.tamano, TREN.tamano),
      this.luces,
      TREN.vagones
    );
    // van pegadas a los vagones: usan los mismos lugares
    encendidas.instanceMatrix = this.vagones.instanceMatrix;
    encendidas.frustumCulled = false;
    this.vagones.add(encendidas);
    this.raiz.add(this.vagones);
    for (const x of lugares) {
      if (Math.abs(x) < obra.radio + VALLE.cimas / 2) {
        obra.ocupado.push({ x: obra.centro.x + x, z: obra.centro.z + this.via.z(x), r: VIADUCTO.ancho });
      }
    }
  }

  private repetir(geometria: THREE.BufferGeometry, material: THREE.Material, lugares: number[]) {
    const malla = new THREE.InstancedMesh(geometria, material, lugares.length);
    lugares.forEach((x, i) => {
      this.via.poner(this.ayuda, x);
      malla.setMatrixAt(i, this.ayuda.matrix);
    });
    malla.frustumCulled = false;
    return malla;
  }

  actualizar(reloj: number) {
    const { vagones, luces, via, ayuda, punta } = this;
    const pasada = (punta * 2) / TREN.rapidez + PAUSA;
    const sentido = Math.floor(reloj / pasada) % 2 ? -1 : 1;
    // ya está por la mitad al empezar: así se lo ve enseguida
    const cabeza = ((reloj + pasada * 0.4) % pasada) * TREN.rapidez - punta;
    vagones.visible = cabeza < punta;
    for (let i = 0; i < TREN.vagones; i++) {
      via.poner(ayuda, sentido * (cabeza - i * TREN.cada));
      vagones.setMatrixAt(i, ayuda.matrix);
    }

    vagones.instanceMatrix.needsUpdate = true;
    luces.opacity = CIELO.e.value;
  }
}
